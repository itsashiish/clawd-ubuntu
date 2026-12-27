#!/usr/bin/python3 -I
"""Tells Clawd where the message box is and what kind of thing Claude is doing.

It reads the Claude window the way a screen reader does, looks at it a few times a second, and prints one line of
JSON whenever something changed: places, sizes, kinds of work and yes or no. Never any words. What it reads is matched
against rules.json in memory and dropped. It writes no files and opens no network connection. It ends with the
program that started it.

Lines it takes on stdin:  pid <n>   pace <milliseconds>   look   again (says it once more, also if nothing changed)
"""
import json, os, re, select, sys, time, warnings
from collections import Counter

warnings.simplefilter("ignore", DeprecationWarning)
import gi
gi.require_version("Atspi", "2.0")
from gi.repository import Atspi

HERE = os.path.dirname(os.path.realpath(__file__))
R, S = Atspi.Role, Atspi.StateType
NEWEST = 70        # how many of the newest buttons are looked at
GROWS_FOR = 1.6    # seconds that an answer still counts as being written after its last new letter
SETTLED = 0.7      # seconds without a stop button before an answer counts as over
LEAST_FOR_BOX = 200
EVERY = 6.0        # seconds between two looks at the conversation while nothing is going on


def compile_rules(path=os.path.join(HERE, "rules.json")):
    with open(path, encoding="utf-8") as f:
        raw = json.load(f)
    rx = lambda s: re.compile(s, re.I)
    p, t = raw["place"], raw["turn"]
    return {
        "not_chat": rx(p["not_chat_address"]), "tabs": rx(p["tabs"]), "chat_tab": rx(p["chat_tab"]), "box": rx(p["box"]),
        "pad": p["pad"], "covers": p["covers_him"], "stop": rx(t["stop"]), "live": rx(t["live"]), "not_steps": rx(raw["not_steps"]),
        "steps": [(k, rx(v)) for k, v in raw["steps"]], "trouble": [(k, rx(v)) for k, v in raw["trouble"]],
        "topics": [(k, rx(r"\b(" + v + r")\b")) for k, v in raw["topics"].items() if not k.startswith("_")],
    }


# ---- What is on the screen ----

def quiet(work, other=None):
    """The window changes while it is being read, so anything may be gone by the time it is asked for."""
    try:
        return work()
    except Exception:
        return other


def words(node):
    return " ".join((quiet(node.get_name) or "").split())


def rect(node):
    e = quiet(lambda: node.get_component_iface().get_extents(Atspi.CoordType.WINDOW))
    return None if e is None else (e.x, e.y, e.width, e.height)


def is_on(node, *states):
    s = quiet(node.get_state_set)
    return s is not None and all(s.contains(x) for x in states)


def find(node, roles, most=0, newest=False):
    rule = Atspi.MatchRule.new(Atspi.StateSet.new([]), Atspi.CollectionMatchType.ALL, {}, Atspi.CollectionMatchType.ALL,
                               list(roles), Atspi.CollectionMatchType.ANY, [], Atspi.CollectionMatchType.ALL, False)
    order = Atspi.CollectionSortOrder.REVERSE_CANONICAL if newest else Atspi.CollectionSortOrder.CANONICAL
    return [n for n in quiet(lambda: node.get_collection_iface().get_matches(rule, order, most, True), []) or [] if n is not None]


def overlap(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def inside(a, b, slack=2):
    return a[0] >= b[0] - slack and a[1] >= b[1] - slack and a[0] + a[2] <= b[0] + b[2] + slack and a[1] + a[3] <= b[1] + b[3] + slack


class Screen:
    """One Claude window with a message box in it."""

    def __init__(self, rules):
        self.rules = rules
        self.app = self.frame = self.page = self.entry = None

    def forget(self):
        self.app = self.frame = self.page = self.entry = None

    def find_app(self, pid):
        desk = Atspi.get_desktop(0)
        for i in range(quiet(desk.get_child_count, 0)):
            app = quiet(lambda: desk.get_child_at_index(i))
            if app is not None and quiet(app.get_process_id) == pid:
                return app
        return None

    def find_entry(self):
        """The widest message box that shows, and the lowest of those."""
        best = None
        for i in range(quiet(self.app.get_child_count, 0)):
            frame = quiet(lambda: self.app.get_child_at_index(i))
            if frame is None:
                continue
            for page in find(frame, [R.DOCUMENT_WEB]):
                if not quiet(page.get_child_count, 0):
                    continue
                for entry in find(page, [R.ENTRY]):
                    if not is_on(entry, S.SHOWING, S.EDITABLE):
                        continue
                    at = rect(entry)
                    name = words(entry)
                    if at is None or at[2] < LEAST_FOR_BOX or (name and not self.rules["box"].search(name)):
                        continue
                    score = (at[1], at[2])
                    if best is None or score > best[0]:
                        best = (score, frame, page, entry)
        if best is None:
            return False
        _, self.frame, self.page, self.entry = best
        return True

    def wake(self):
        """The app only describes its page once someone asks about it the way a screen reader does."""
        left, nodes = 80, [self.app]
        while nodes and left:
            node, left = nodes.pop(0), left - 1
            quiet(node.get_attributes)
            rect(node)
            for i in range(quiet(node.get_child_count, 0)):
                child = quiet(lambda: node.get_child_at_index(i))
                if child is not None:
                    nodes.append(child)

    def main(self):
        """The part of the page that holds the conversation."""
        node = self.entry
        for _ in range(40):
            node = quiet(node.get_parent)
            if node is None or quiet(node.get_role) == R.DOCUMENT_WEB:
                return self.page
            if (quiet(node.get_attributes, {}) or {}).get("xml-roles") == "main":
                return node
        return self.page

    def box(self, high):
        """The whole message box: what is drawn around the entry and its buttons."""
        at = rect(self.entry)
        if at is None or at[2] < LEAST_FOR_BOX:
            return None, None
        node, found, chrome = self.entry, None, self.entry
        for _ in range(12):
            node = quiet(node.get_parent)
            if node is None:
                break
            r = rect(node)
            if r is None or r[2] <= 0 or r[3] <= 0:
                continue
            if r[2] > at[2] * 1.12 + 90 or r[3] > max(high * 0.6, at[3] + 40):
                break
            chrome = node
            # Round the entry, and with a row of buttons in it.
            if r[3] >= at[3] + 16 and found is None and find(node, [R.BUTTON, R.TOGGLE_BUTTON], 1):
                found = r
        if found is None:
            left, top, right, low = self.rules["pad"]
            x, y, x2, y2 = at[0], at[1], at[0] + at[2], at[1] + at[3]
            for b in find(self.page, [R.BUTTON, R.TOGGLE_BUTTON], 25, True):
                r = rect(b)
                if r and r[2] and at[1] <= r[1] <= y2 + 70 and at[0] - 80 <= r[0] and r[0] + r[2] <= at[0] + at[2] + 180:
                    x, x2, y2 = min(x, r[0]), max(x2, r[0] + r[2]), max(y2, r[1] + r[3])
            found = (x - left, y - top, x2 - x + left + right, y2 - y + top + low)
        return found, chrome


# ---- What it means ----

class Look:
    __slots__ = ("size", "page", "box", "chat", "covered", "stop", "steps", "letters", "is_code", "trouble", "place")


def kind_of(name, rules):
    if len(name) < 4 or len(name) > 400 or rules["not_steps"].search(name):
        return None
    return next((k for k, r in rules["steps"] if r.search(name)), None)


def look(screen, pid, is_full=True):
    """
    One look at the window, or None while there is no message box in it. A quick one only sees where the box is and
    whether Claude is answering, and leaves the conversation alone.
    """
    rules = screen.rules
    if screen.app is None or quiet(screen.app.get_child_count, -1) < 1:
        screen.forget()
        screen.app = screen.find_app(pid)
        if screen.app is None:
            return None
    screen.app.clear_cache()
    if screen.entry is None or not is_on(screen.entry, S.SHOWING):
        if not screen.find_entry():
            screen.wake()
            return None
    size = rect(screen.frame)
    if size is None:
        return None
    out = Look()
    out.size = size[2:]
    box, chrome = screen.box(size[3])
    if box is None:
        screen.entry = None
        return None
    page = rect(screen.page) or (0, 0, 0, 0)
    out.page = (page[0] - size[0], page[1] - size[1], page[2], page[3])
    # On a screen that is shown larger, the page counts in the screen's own pixels, though the window doesn't.
    larger = max(1.0, (out.page[0] + page[2]) / max(1, size[2]))
    out.box = (box[0] - size[0], box[1] - size[1], box[2], box[3])

    # Which section this is. Only whether the address matches counts, and that it is another than before.
    about = quiet(lambda: screen.page.get_document_iface().get_document_attributes(), {}) or {}
    where = about.get("URI") or about.get("DocURL") or ""
    out.place = hash(where)
    out.chat = not rules["not_chat"].search(where)
    for tab in find(screen.frame, [R.RADIO_BUTTON, R.PAGE_TAB]):
        name = words(tab)
        if rules["tabs"].search(name) and (is_on(tab, S.CHECKED) or is_on(tab, S.SELECTED)):
            out.chat = bool(rules["chat_tab"].search(name))

    # Anything that opens over the place he stands in.
    his = (box[0] + box[2] - 240 * larger, box[1] - 110 * larger, 240 * larger, 110 * larger)
    covers = {"menu": R.MENU, "list box": R.LIST_BOX, "dialog": R.DIALOG, "alert dialog": R.ALERT}
    out.covered = any(overlap(r, his) for n in find(screen.page, [covers[c] for c in rules["covers"] if c in covers], 12)
                      if is_on(n, S.SHOWING) and quiet(n.get_role) != R.ALERT and (r := rect(n)) and r[2])

    out.stop, out.steps, out.trouble, out.letters, out.is_code = False, None, None, None, False
    if not is_full:
        near = find(chrome, [R.BUTTON, R.TOGGLE_BUTTON], 30) if chrome is not screen.entry else find(screen.page, [R.BUTTON, R.TOGGLE_BUTTON], 25, True)
        out.stop = any(rules["stop"].search(words(b)) and (r := rect(b)) and inside(r, box, 30 * larger) for b in near)
        return out

    # The buttons, newest first: those of the message box, and what Claude has been doing.
    main, steps, is_past = screen.main(), [], False
    is_boxed = lambda r: r is None or inside(r, box, 10 * larger) or 0 <= r[1] - box[1] - box[3] < 40 * larger
    for b in find(main, [R.BUTTON, R.TOGGLE_BUTTON], NEWEST, True):
        name = words(b)
        if not name:
            continue
        if rules["stop"].search(name):
            r = rect(b)
            if r and inside(r, box, 30 * larger):
                out.stop = True
            continue
        kind = kind_of(name, rules)
        if kind is not None:
            # The newest are those of the message box itself, and of the line under it. All before them belong to the conversation, scrolled out of sight or not.
            is_past = is_past or not is_boxed(rect(b))
            if is_past:
                first = name.split(" ")[0].lower().rstrip(".,:…")
                steps.append((kind, first.endswith("ing"), hash(name), next((t for t, x in rules["topics"] if x.search(name)), None) if kind == "think" else None))
    out.steps = steps[::-1]

    # What is said in the places for short notices, and right around the message box.
    live = [n for n in find(screen.page, [R.STATUS_BAR, R.NOTIFICATION, R.ALERT], 20)]
    said, troubles = [], [99]
    for n in live:
        said += [words(n)] + [words(k) for k in find(n, [R.STATIC, R.LABEL, R.PARAGRAPH], 6)]
    above = quiet(chrome.get_parent) if chrome is not None else None
    for k in range(quiet(above.get_child_count, 0) if above is not None else 0):
        near = quiet(lambda: above.get_child_at_index(k))
        r = near and rect(near)
        # Only a line or two just over or under the box, never the conversation.
        if r and 0 < r[3] < 90 * larger and (0 <= box[1] - (r[1] + r[3]) < 60 * larger or 0 <= r[1] - (box[1] + box[3]) < 60 * larger):
            said += [words(near)] + [words(k2) for k2 in find(near, [R.STATIC, R.LABEL, R.PARAGRAPH], 6)]
    for text in said:
        if not text or len(text) > 300:
            continue
        if rules["live"].search(text):
            out.stop = True
        troubles.append(next((i for i, (_, r) in enumerate(rules["trouble"]) if r.search(text)), 99))
    if min(troubles) < 99:
        out.trouble = rules["trouble"][min(troubles)][0]

    # How long the newest lines are, never what they say, so that he sees an answer being written.
    out.letters, out.is_code, seen, is_past = 0, False, 0, False
    for n in find(main, [R.STATIC], 24, True):
        is_past = is_past or not is_boxed(rect(n))
        if not is_past:
            continue
        long = quiet(lambda: n.get_text_iface().get_character_count(), 0)
        parent = quiet(n.get_parent)
        if parent is None or quiet(parent.get_role) in (R.BUTTON, R.TOGGLE_BUTTON, R.STATUS_BAR, R.LINK):
            continue
        if seen == 0:
            up = [parent, quiet(parent.get_parent)]
            out.is_code = any((quiet(p.get_attributes, {}) or {}).get("tag") in ("code", "pre") for p in up if p is not None)
        out.letters += long
        seen += 1
        if seen >= 8:
            break
    out.letters = (out.letters, seen)
    return out


class Turn:
    """Follows one answer from its first moment to its last, from one look to the next."""

    def __init__(self):
        self.is_on = False
        self.place = None
        self.before = Counter()
        self.steps = []
        self.letters = None
        self.grew = self.gone = -1e9
        self.last = "think"
        self.wrote = False
        self.topic = None
        self.number = 0
        self.has_seen = False
        self.trouble = None

    def begin(self, seen, is_partway):
        self.is_on, self.steps, self.last, self.wrote, self.topic = True, [], "think", False, None
        self.number += 1
        self.letters, self.grew = seen.letters, -1e9
        if is_partway:
            self.before = Counter(h for _, _, h, _ in seen.steps)

    def hear(self, seen, now):
        if seen.steps is None:
            # A quick look, which only counts while nothing is going on.
            moved = self.place is not None and seen.place != self.place
            self.place = seen.place
            return moved
        self.trouble = seen.trouble
        moved = self.place is not None and seen.place != self.place and not (seen.stop or self.is_on)
        self.place = seen.place
        if seen.stop:
            self.gone = -1e9
            if not self.is_on:
                self.begin(seen, not self.has_seen)
        elif self.is_on:
            if self.gone < 0:
                self.gone = now
            elif now - self.gone >= SETTLED:
                self.is_on = False
        if not self.is_on:
            self.before = Counter(h for _, _, h, _ in seen.steps)
        else:
            self.work(seen, now)
        self.has_seen = True
        return moved

    def work(self, seen, now):
        left = Counter(self.before)
        new = []
        for kind, runs, h, topic in seen.steps:
            if left[h] > 0:
                left[h] -= 1
                continue
            new.append([kind, runs])
            # The first one there is, so that he doesn't change his clothes all the time.
            self.topic = self.topic or topic
        # Steps that fold away once they are over were still there.
        was = self.steps
        for i, step in enumerate(new):
            if i >= len(was):
                was.append(step)
                self.last = step[0]
            elif was[i] != step:
                if was[i][0] != step[0] and i == len(new) - 1:
                    self.last = step[0]
                was[i] = step
        for i in range(len(new), len(was)):
            was[i][1] = False
        # Only the last one can still be going on, unless several say so themselves.
        if seen.letters != self.letters:
            grew = self.letters is not None and seen.letters[0] != self.letters[0]
            self.letters = seen.letters
            self.wrote = self.wrote or grew
            if grew and len(new) == len(was):
                self.grew = now
                self.last = "code" if seen.is_code else "reply"

    def act(self, now):
        if not self.is_on:
            return None
        if self.steps and self.steps[-1][1] and now - self.grew > GROWS_FOR:
            return self.steps[-1][0]
        if self.last in ("reply", "code") and self.wrote and now - self.grew > GROWS_FOR * 2:
            return "think"
        return self.last


def news(seen, turn, moved, now):
    if seen is None:
        return {"box": None}
    return {
        "size": list(seen.size), "page": list(seen.page), "box": list(seen.box), "chat": seen.chat, "covered": seen.covered,
        "turn": turn.is_on, "n": turn.number, "act": turn.act(now), "wrote": turn.wrote,
        "steps": [{"kind": k, "on": bool(r)} for k, r in turn.steps[-12:]] if turn.is_on else [], "all": len(turn.steps) if turn.is_on else 0,
        "trouble": turn.trouble, "topic": turn.topic if turn.is_on else None, "moved": moved,
    }


def main():
    rules = compile_rules()
    Atspi.init()
    Atspi.set_timeout(800, 4000)
    screen, turn = Screen(rules), Turn()
    pid, pace, told, full_at = None, 1.0, None, -1e9
    buffer = b""
    while True:
        started = time.monotonic()
        if pid is not None:
            # While nothing is going on, the conversation itself is only looked at now and then.
            is_full = turn.is_on or not turn.has_seen or started - full_at > EVERY
            seen = quiet(lambda: look(screen, pid, is_full))
            if seen is not None and (seen.stop or seen.place != turn.place) and not is_full:
                is_full, seen = True, quiet(lambda: look(screen, pid, True))
            if is_full:
                full_at = started
            if seen is None:
                screen.forget()
            now = time.monotonic()
            moved = turn.hear(seen, now) if seen is not None else False
            line = json.dumps(news(seen, turn, moved, now), separators=(",", ":"))
            if line != told:
                told = line
                try:
                    print(line, flush=True)
                except BrokenPipeError:
                    return
        # Never more than a fifth of the time spent looking, however slow the window is to answer.
        took = time.monotonic() - started
        wait = max(pace, took * 4)
        if select.select([0], [], [], wait)[0]:
            got = os.read(0, 4096)
            if not got:
                return
            buffer += got
            *lines, buffer = buffer.split(b"\n")
            for one in lines:
                word, _, rest = one.decode("ascii", "ignore").partition(" ")
                if word == "pid" and rest.isdigit():
                    if int(rest) != pid:
                        screen.forget()
                    pid, told = int(rest), None
                elif word == "again":
                    told = None
                elif word == "pace" and rest.isdigit():
                    pace = max(0.15, int(rest) / 1000)


if __name__ == "__main__":
    main()
