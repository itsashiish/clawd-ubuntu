#!/usr/bin/python3 -I
"""Tells Clawd where the message box is and what kind of thing Claude is doing.

It reads the Claude window the way a screen reader does, looks at it a few times a second, and prints one line of
JSON whenever something changed: places, sizes, kinds of work and yes or no. Never any words. What it reads is matched
against rules.json in memory and dropped. It writes no files and opens no network connection. It ends with the
program that started it.

Lines it takes on stdin:  pid <n>   pace <milliseconds>   fine <milliseconds, or 0>   look   again (says it once more,
also if nothing changed). Between two looks, "fine" only follows the place of the message box, and says {"at": ...}.
"""
import json, os, re, select, sys, time, warnings
from collections import Counter

warnings.simplefilter("ignore", DeprecationWarning)
import gi
gi.require_version("Atspi", "2.0")
from gi.repository import Atspi

HERE = os.path.dirname(os.path.realpath(__file__))
R, S = Atspi.Role, Atspi.StateType
NEWEST = 110       # how many of the newest buttons are looked at
GROWS_FOR = 1.6    # seconds that an answer still counts as being written after its last new letter
SETTLED = 0.7      # seconds without a stop button before an answer counts as over
BETWEEN = 1.8      # the same without a status line, which comes and goes
STOPPED = 3.0      # seconds after which a clock that stands still is no longer running
STALE = 900.0      # seconds after which a status line that never changed is taken for part of a message
LEAST_FOR_BOX = 200
LINES_UP = 420     # how far over the message box a status line can be
EVERY = 6.0        # seconds between two looks at the conversation while nothing is going on


def compile_rules(path=os.path.join(HERE, "rules.json")):
    with open(path, encoding="utf-8") as f:
        raw = json.load(f)
    rx = lambda s: re.compile(s, re.I)
    p, t, l, st = raw["place"], raw["turn"], raw["lines"], raw["status"]
    return {
        "not_chat": rx(p["not_chat_address"]), "tabs": rx(p["tabs"]), "chat_tab": rx(p["chat_tab"]), "box": rx(p["box"]),
        "not_box": rx(p["not_box"]), "not_in_box": rx(p["not_in_box"]),
        "time": rx(l["time"]), "count": rx(l["count"]), "actions": rx(l["actions"]), "more": rx(l["more"]), "failed": rx(l["failed"]),
        "status": [(k, rx(v)) for k, v in st["kinds"]], "status_at": rx(st["address"]), "status_box": rx(st["box"]), "status_words": st["words"],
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
    """
    What is in a node, first or newest first. With a limit the service always counts from the top, also when it is asked
    for the reverse order. So for the newest it has to name them all, and only those that are wanted are looked at.
    """
    rule = Atspi.MatchRule.new(Atspi.StateSet.new([]), Atspi.CollectionMatchType.ALL, {}, Atspi.CollectionMatchType.ALL,
                               list(roles), Atspi.CollectionMatchType.ANY, [], Atspi.CollectionMatchType.ALL, False)
    found = quiet(lambda: node.get_collection_iface().get_matches(rule, Atspi.CollectionSortOrder.CANONICAL, 0 if newest else most, True), []) or []
    if newest:
        found = found[::-1][:most or None]
    return [n for n in found if n is not None]


def overlap(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def inside(a, b, slack=2):
    return a[0] >= b[0] - slack and a[1] >= b[1] - slack and a[0] + a[2] <= b[0] + b[2] + slack and a[1] + a[3] <= b[1] + b[3] + slack


class Screen:
    """One Claude window with a message box in it."""

    def __init__(self, rules):
        self.rules = rules
        self.duets = set()   # only kept here, and never written anywhere
        self.forget()

    def forget(self):
        self.app = self.frame = self.page = self.entry = self.was = None
        self.chain, self.by = [], 1.0

    def find_app(self, pid):
        desk = Atspi.get_desktop(0)
        for i in range(quiet(desk.get_child_count, 0)):
            app = quiet(lambda: desk.get_child_at_index(i))
            if app is not None and quiet(app.get_process_id) == pid:
                return app
        return None

    def entries(self):
        """Every message box that shows, with where it is."""
        found = []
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
                    at, name = rect(entry), words(entry)
                    hint = name or (quiet(entry.get_attributes, {}) or {}).get("placeholder-text", "")
                    if at is None or at[2] < LEAST_FOR_BOX or self.rules["not_box"].search(hint) or (name and not self.rules["box"].search(name)):
                        continue
                    found.append((entry, at, frame, page))
        return found

    def find_entry(self):
        """
        The one that is being typed in. Without one he stays where he is, and at first he takes the lowest, and of those
        that are side by side the left one, where the conversation itself is.
        """
        found = self.entries()
        if not found:
            return False
        typed = [one for one in found if is_on(one[0], S.FOCUSED)]
        same = [one for one in found if one[0] == self.entry]
        if typed or same:
            entry, _, frame, page = (typed or same)[0]
        else:
            low = max(at[1] + at[3] for _, at, _, _ in found)
            entry, _, frame, page = min((one for one in found if one[1][1] + one[1][3] > low - 60), key=lambda one: one[1][0])
        if entry != self.entry:
            self.chain = []
        self.frame, self.page, self.entry = frame, page, entry
        return True

    def is_duet(self, where):
        """Whether this is Duet, told by the address or by what its empty message box says. The latter is remembered."""
        if self.rules["status_at"].search(where):
            return True
        if where not in self.duets:
            said = [words(self.entry), (quiet(self.entry.get_attributes, {}) or {}).get("placeholder-text", "")]
            said += [words(n) for n in find(self.entry, [R.STATIC, R.PARAGRAPH], 2)]
            if not any(self.rules["status_box"].search(text) for text in said):
                return False
            self.duets.add(where)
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

    def climb(self, high):
        """Everything around the entry up to the page, from the inside out, each with where it is."""
        self.chain, node = [], self.entry
        for _ in range(30):
            node = quiet(node.get_parent)
            if node is None or quiet(node.get_role) == R.DOCUMENT_WEB:
                break
            r = rect(node)
            if r is not None and r[2] > 0 and r[3] > 0:
                if r[3] > high * 0.8:
                    break
                self.chain.append((node, r))
        return self.chain

    def has_moved(self):
        """Whether anything around the entry is somewhere else than when it was last looked at."""
        return rect(self.entry) != self.was or any(rect(node) != r for node, r in self.chain)

    def box(self, high, by=1.0):
        """
        The whole message box, with its rows of files and all, and what holds it together with the lines next to it. `by` is
        how many of the page's pixels go into one of his.
        """
        at = self.was = rect(self.entry)
        if at is None or at[2] < LEAST_FOR_BOX:
            return None, None
        chain = self.climb(high)
        # A long text goes on inside the box where it can't be seen.
        x, y, x2, y2 = at[0], at[1], at[0] + at[2], at[1] + at[3]
        for _, r in chain:
            y, y2 = max(y, r[1]), min(y2, r[1] + r[3])
        # The innermost with a button in it is the box, or the row in it that the text is in.
        first = next((i for i, (node, r) in enumerate(chain) if r[2] >= at[2] and find(node, [R.BUTTON, R.TOGGLE_BUTTON], 1)), None)
        found, inner, chrome = None, None, chain[-1][0] if chain else self.entry
        if first is not None:
            inner = found = chain[first][1]
            for _, r in chain[first + 1:]:
                # The box itself may go up from that row, for files, but not down: under it are lines that aren't in it.
                if r[1] + r[3] > inner[1] + inner[3] + 24 * by or inner[0] - r[0] > 40 * by or r[0] + r[2] - inner[0] - inner[2] > 40 * by:
                    break
                found = r
        # What stands in it, above the text: files and pictures.
        left, top, right, low, inset, over = (n * by for n in self.rules["pad"])
        middle = at[0] + at[2] / 2
        mine, files = [], []
        near = find(chrome, [R.BUTTON, R.TOGGLE_BUTTON, R.IMAGE], 80, True) if chain else []
        for r in (r for n in near if (r := rect(n)) is not None and r[2] > 1 and r[3] > 1):
            if r[0] >= x - 90 * by and r[0] + r[2] <= x2 + 180 * by and r[1] >= y - 14 * by and r[1] + r[3] <= y2 + 60 * by:
                mine.append(r)
        # Where a button touches the corner, that was only what the box holds, without the edge around it.
        is_bare = found is not None and any(found[0] + found[2] - r[0] - r[2] < 5 * by and found[1] + found[3] - r[1] - r[3] < 5 * by for r in mine)
        if is_bare and found == inner:
            up = quiet(chrome.get_parent)
            near = find(up, [R.BUTTON, R.TOGGLE_BUTTON, R.IMAGE], 80, True) if up is not None else near
        for n in near:
            r = rect(n)
            if r is None or r[2] <= 1 or r[3] <= 1 or r[0] < x - 90 * by or r[0] + r[2] > x2 + 180 * by:
                continue
            if r[1] + r[3] <= y + 14 * by and abs(r[0] + r[2] / 2 - middle) > 24 * by and not self.rules["not_in_box"].search(words(n)):
                files.append(r)
        above, line = [], found[1] if found is not None else y
        for r in sorted(files, key=lambda r: -r[1] - r[3]):
            # Only what follows on from the text without a gap. A message ends further up.
            if r[1] + r[3] >= line - 32 * by and r[1] < line:
                above.append(r)
                line = min(line, r[1])
        if above and (large := [r[1] for r in above if r[3] >= 40 * by]):
            # Not the little cross on its corner.
            line = min(large)
        if found is None or found[3] > max(y2 - y, 0) + 170 * by + (y - line):
            # The app doesn't say, so it is worked out from the first line of text, or what is above it.
            text = quiet(lambda: rect(self.entry.get_child_at_index(0)))
            lead = max(0, text[1] - at[1]) if text is not None and text[3] > 0 and at[1] >= y else 0
            up = line - over if above else y - max(0, top - lead)
            row = [r for r in mine if r[1] < y2 + 44 * by]
            x, x2, y2 = min([x] + [r[0] for r in row]), max([x2] + [r[0] + r[2] for r in row]), max([y2] + [r[1] + r[3] for r in row])
            found = (x - left, up, x2 - x + left + right, y2 - up + low)
        elif above and line < found[1] - 2 * by:
            # It only said how large the part with the text is.
            edge = inset if is_bare else 0
            found = (found[0] - edge, line - over, found[2] + edge * 2, found[1] + found[3] - line + over + edge)
        elif is_bare:
            found = (found[0] - inset, found[1] - inset, found[2] + inset * 2, found[3] + inset * 2)
        return tuple(round(n) for n in found), chrome


# ---- What it means ----

class Look:
    __slots__ = ("size", "page", "box", "chat", "covered", "stop", "lines", "status", "letters", "is_code", "trouble", "place")


def kind_of(name, rules):
    if len(name) < 4 or len(name) > 400 or rules["not_steps"].search(name):
        return None
    return next((k for k, r in rules["steps"] if r.search(name)), None)


def first_of(text):
    return text.split(" ")[0].lower().rstrip(".,:\u2026")


def line_of(name, rules):
    """
    A line of steps, taken apart: what it is without its clock, each step as (kind, still going on), and how many failed.
    None if it is something else.
    """
    was, name = name, rules["time"].sub("", name).strip()
    kind = kind_of(name, rules)
    if kind is None:
        if was.strip() == name or not first_of(name).endswith("ing") or len(name) > 160 or rules["not_steps"].search(name):
            return None
        # It has a clock, so it is what Claude is at, in words of its own.
        kind = "think"
    if kind == "think":
        return name, [(kind, first_of(name).endswith("ing"))], 0
    steps, failed = [], 0
    parts = re.split(r",\s*(?:and\s+)?|\s+and\s+(?=\d+ )", name)
    for i, part in enumerate(p.strip() for p in parts):
        if not part:
            continue
        if m := rules["failed"].search(part):
            failed += int(m.group(1))
            continue
        if m := rules["more"].search(part):
            steps += [steps[-1] if steps else ("command", False)] * min(int(m.group(1)), 20)
            continue
        mine = next((k for k, r in rules["steps"] if r.search(part)), None)
        # What follows a comma may as well be more of the same, such as in: Searching for tea, coffee and milk.
        if i > 0 and mine in (None, "think"):
            continue
        many = rules["actions"].search(part) or rules["count"].search(part)
        steps += [(mine, first_of(part).endswith("ing"))] * max(1, min(int(many.group(1)) if many else 1, 20))
    return name, steps, failed


def clock_of(name, rules):
    """The seconds on the clock at the end of a line, or None."""
    m = rules["time"].search(name)
    return sum(int(n) * {"h": 3600, "m": 60, "s": 1}[u] for n, u in re.findall(r"(\d+)\s?([hms])", m.group(0).lower())) if m else None


class Line:
    """
    One line of steps in the conversation. `row` says that it is only part of a line that was opened, `gap` that Claude said
    something between the line before and this one, and `over` that Claude said something after it.
    """
    __slots__ = ("key", "name", "steps", "failed", "topic", "clock", "row", "gap", "over", "at", "is_open")


def sort_lines(lines, texts, by):
    """Finds out which lines count, and where the opened ones hide text that is none of the answer: those from ... to."""
    column = min([l.at[0] for l in lines] + [t[0] for t in texts], default=0)
    said = sorted(t[1] for t in texts if t[0] <= column + 6 * by)
    is_between = lambda a, b: any(a < y < b for y in said)
    head, opened = None, []
    for line in lines:
        top = line.at[1]
        line.over = bool(said) and said[-1] > top
        line.gap = head is None or is_between(head.at[1], top)
        aside = abs(line.at[0] - head.at[0]) if head is not None else 0
        line.row = not line.gap and (aside > 6 * by if head.steps and not head.is_open else head.is_open and (bool(head.steps) or 6 * by < aside < 40 * by))
        if line.row:
            if not opened or opened[-1][0] != head.at[1]:
                opened.append((head.at[1], next((y for y in said if y > top), 1e9)))
        else:
            head = line
            if line.is_open:
                opened.append((top, next((y for y in said if y > top), 1e9)))
    return [l for l in lines if l.steps], opened


def status_of(name, rules):
    """What a short line such as "Reading your memory" says is going on, or None if it is no such line."""
    name = rules["time"].sub("", name).strip()
    text = name.rstrip(".\u2026 ")
    many = len(text.split())
    if not 3 < len(text) <= 60 or many > rules["status_words"] or (many < 2 and text == name) or re.search(r"[.!?:;]", text):
        return None
    # A full stop makes it a sentence, and those are part of what was said.
    if not first_of(text).endswith("ing") or re.search(r"[^.]\.$", name):
        return None
    return next((k for k, r in rules["status"] if r.search(text)), None) or next((k for k, r in rules["steps"] if r.search(text)), None)


def place_of(screen, size):
    page = rect(screen.page) or (0, 0, 0, 0)
    page = (page[0] - size[0], page[1] - size[1], page[2], page[3])
    # On a screen that is shown larger, the page counts in the screen's own pixels, though the window doesn't.
    larger = (page[0] + page[2]) / max(1, size[2])
    screen.by = larger if larger > 1.1 else 1.0
    return page, screen.by


def follow(screen):
    """Only where the message box is, if it isn't where it was."""
    if screen.entry is None or not screen.has_moved():
        return None
    size = rect(screen.frame)
    if size is None:
        return None
    page, larger = place_of(screen, size)
    box, _ = screen.box(size[3] * larger, larger)
    return None if box is None else {"size": size[2:], "page": page, "box": (box[0] - size[0], box[1] - size[1], box[2], box[3])}


NOT_STATUS = (R.PARAGRAPH, R.HEADING, R.LIST_ITEM, R.LINK, R.BLOCK_QUOTE, R.TABLE_CELL, R.ENTRY, R.ARTICLE)


def statuses(screen, main, where, box, is_his):
    """The short lines that say what Claude is at, such as in Duet, each as (kind, which, topic). Never part of a message."""
    rules, by, found, seen = screen.rules, screen.by, [], 0
    is_duet = screen.is_duet(where)
    spoken = [n for live in find(screen.page, [R.STATUS_BAR, R.NOTIFICATION], 12) for n in [live] + find(live, [R.STATIC, R.LABEL], 4)]
    # Chat has a stop button, and lines of steps that look just the same, so there only what is announced counts.
    shown = find(main, [R.STATIC, R.LABEL, R.BUTTON], 120, True) if is_duet else []
    for n, is_spoken in [(n, True) for n in spoken] + [(n, False) for n in shown]:
        r = rect(n)
        if not is_spoken and is_his(r) and 0 <= r[1] + r[3] < box[1] - LINES_UP * by:
            # From here on up it is all messages, and a long conversation has a great many.
            break
        kind = status_of(words(n), rules)
        if not is_spoken:
            # Further up than the last few lines there are only messages.
            if not is_his(r) or r[1] < 0 or r[1] > box[1] + box[3] + 60 * by or inside(r, box, 0):
                continue
            seen += 1
            if seen > 24:
                break
            up = n
            for _ in range(4):
                up = quiet(up.get_parent) if kind is not None else None
                if up is None:
                    break
                role = quiet(up.get_role)
                if role in NOT_STATUS:
                    kind = None
        if kind is not None:
            name = rules["time"].sub("", words(n)).strip()
            one = (kind, hash(name), next((t for t, x in rules["topics"] if x.search(name)), None))
            if one not in found:
                found.append(one)
    return found[::-1]


def troubled(screen, chrome, box, larger, rules, out):
    """Adds what is said in the places for short notices, and right around the message box."""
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
    return out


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
    if not screen.find_entry():
        screen.wake()
        return None
    size = rect(screen.frame)
    if size is None:
        return None
    out = Look()
    out.size = size[2:]
    out.page, larger = place_of(screen, size)
    box, chrome = screen.box(size[3] * larger, larger)
    if box is None:
        screen.entry = None
        return None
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

    main = screen.main()
    # With two conversations side by side, only what is over his own message box counts.
    is_his = lambda r: r is not None and box[0] - 40 * larger <= r[0] + r[2] / 2 <= box[0] + box[2] + 40 * larger
    out.stop, out.lines, out.trouble, out.letters, out.is_code = False, None, None, None, False
    near = find(chrome, [R.BUTTON, R.TOGGLE_BUTTON], 60) if chrome is not screen.entry else find(screen.page, [R.BUTTON, R.TOGGLE_BUTTON], 40, True)
    out.stop = any(rules["stop"].search(words(b)) and (r := rect(b)) and inside(r, box, 30 * larger) for b in near)
    out.status = [] if out.stop else statuses(screen, main, where, box, is_his)
    if not is_full:
        return out
    if not out.stop and screen.is_duet(where):
        # The status line says it all there, and reading a long conversation as well would make him late.
        out.lines, out.letters = [], (0, 0)
        return troubled(screen, chrome, box, larger, rules, out)

    # The buttons, newest first: those of the message box, and what Claude has been doing.
    lines, is_past = [], False
    typed = screen.was
    is_boxed = lambda r: r is None or inside(r, box, 10 * larger) or 0 <= r[1] - box[1] - box[3] < 40 * larger or (inside(r, typed, 4) and r != typed)
    for b in find(main, [R.BUTTON, R.TOGGLE_BUTTON], NEWEST, True):
        name = words(b)
        parts = line_of(name, rules)
        is_open = is_on(b, S.EXPANDED)
        if parts is None and not is_open:
            continue
        r = rect(b)
        if not is_his(r):
            continue
        # The newest are those of the message box itself, and of the line under it. All before them belong to the conversation, scrolled out of sight or not.
        is_past = is_past or not is_boxed(r)
        if is_past:
            line = Line()
            line.key, line.at, line.is_open, line.clock = b.path, r, is_open, clock_of(name, rules)
            text, line.steps, line.failed = parts or ("", [], 0)
            line.name = hash(text)
            line.topic = next((t for t, x in rules["topics"] if x.search(text)), None) if line.steps and line.steps[0][0] == "think" else None
            lines.append(line)
    texts, is_past = [], False
    if lines:
        for n in find(main, [R.PARAGRAPH, R.HEADING], 40, True):
            r = rect(n)
            is_past = is_past or not is_boxed(r)
            if is_past and is_his(r) and r[2] > 1:
                texts.append(r)
    out.lines, opened = sort_lines(lines[::-1], texts, larger)

    troubled(screen, chrome, box, larger, rules, out)

    # How long the newest lines are, never what they say, so that he sees an answer being written.
    out.letters, out.is_code, seen, is_past = 0, False, 0, False
    said_now = {h for _, h, _ in out.status}
    for n in find(main, [R.STATIC], 120, True):
        r = rect(n)
        if not is_his(r):
            continue
        is_past = is_past or not is_boxed(r)
        if not is_past or any(a <= r[1] < b for a, b in opened) or (said_now and hash(rules["time"].sub("", words(n)).strip()) in said_now):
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
        self.before = {}     # the lines from before this answer, as key: name
        self.mine = {}       # the lines Claude is at now, as key: Line
        self.known = set()   # those from earlier in this answer
        self.steps = []
        self.earlier = 0     # how many steps are behind him
        self.clock = (None, None, -1e9)
        self.is_ticking = False
        self.sure = self.changed = self.turned = -1e9
        self.opened = set()
        self.at = None       # which of them he does
        self.letters = None
        self.grew = self.gone = -1e9
        self.ended = -1e9
        self.last = "think"
        self.wrote = self.by_status = False
        self.topic = None
        self.number = self.fails = 0
        self.has_seen = False
        self.trouble = None
        self.since = {}      # when each status line first showed

    def begin(self, seen, is_partway):
        self.is_on, self.steps, self.last, self.wrote, self.topic = True, [], "think", False, None
        self.fails, self.by_status = 0, not seen.stop
        self.mine, self.known, self.earlier, self.clock = {}, set(), 0, (None, None, -1e9)
        self.is_ticking, self.at = False, None
        self.number += 1
        self.letters, self.grew = seen.letters, -1e9
        if is_partway:
            self.before = {line.key: line.name for line in seen.lines if line.clock is None or line.over}

    def hear(self, seen, now):
        self.since = {h: self.since.get(h, now) for _, h, _ in seen.status}
        # While one line makes way for the next both can be there, and only the newest is what Claude is at.
        seen.status = [one for one in seen.status if now - self.since[one[1]] < STALE][-1:]
        if seen.lines is None:
            # A quick look, which only counts while nothing is going on.
            moved = self.place is not None and seen.place != self.place
            self.place = seen.place
            return moved
        self.trouble = seen.trouble
        is_busy = seen.stop or bool(seen.status)
        is_elsewhere = self.place is not None and seen.place != self.place
        moved = is_elsewhere and not (is_busy or self.is_on)
        self.place = seen.place
        if is_busy:
            self.gone = -1e9
            if not self.is_on or (is_elsewhere and self.is_other(seen)):
                self.begin(seen, not self.has_seen or is_elsewhere)
            elif seen.stop:
                self.by_status = False
        elif self.is_on:
            if self.gone < 0:
                self.gone = now
            elif now - self.gone >= (BETWEEN if self.by_status else SETTLED):
                self.is_on, self.ended = False, now
        if not self.is_on:
            self.before = {line.key: line.name for line in seen.lines}
        else:
            self.work(seen, now)
        self.has_seen = True
        return moved

    def is_other(self, seen):
        """Whether the lines are another conversation's. A new one only gets its address after the first message."""
        return bool(seen.lines) and not any(line.key in self.before or line.key in self.known or line.key in self.mine for line in seen.lines)

    def work(self, seen, now):
        if self.by_status:
            self.follow_status(seen)
        else:
            self.follow_lines(seen, now)
        opened = {line.key for line in seen.lines if line.is_open or line.row}
        if opened != self.opened:
            self.opened, self.turned = opened, now
        if seen.letters != self.letters:
            grew = self.letters is not None and seen.letters[0] != self.letters[0]
            self.letters = seen.letters
            # An answer grows again and again. What is opened or closed changes what there is to read too, but only then.
            grew = grew and now - self.turned > 1
            grew, self.changed = grew and now - self.changed < 1.5, now if grew else self.changed
            self.wrote = self.wrote or grew
            if grew and not self.by_status and not self.is_ticking:
                self.grew = now
                self.last = "code" if seen.is_code else "reply"

    def follow_status(self, seen):
        """Each status line is a step of its own, over once it is gone."""
        here = [h for _, h, _ in seen.status]
        for step in self.steps:
            step[1] = step[2] in here
        for kind, h, topic in seen.status:
            self.topic = self.topic or topic
            if not any(step[2] == h and step[1] for step in self.steps):
                self.steps.append([kind, True, h])
        if seen.status:
            self.last = seen.status[-1][0]

    def follow_lines(self, seen, now):
        """
        Only the line Claude is at counts, never those further up, and never the rows of one that was opened: so nothing
        changes when lines are opened, closed or scrolled past.
        """
        lines = [line for line in seen.lines if not line.row]
        # The line with the running clock is the one.
        ticking = max((l for l in seen.lines if l.clock is not None and l.key not in self.before
                       and (not l.over or (l.key == self.clock[0] and self.is_ticking and now - self.sure < 1))), key=lambda l: l.clock, default=None)
        if ticking is not None and not ticking.over:
            # While the page moves, what is above what can be wrong for a moment.
            self.sure = now
        if ticking is not None:
            if (ticking.key, ticking.clock) != self.clock[:2]:
                self.clock = (ticking.key, ticking.clock, now)
            elif now - self.clock[2] > STOPPED:
                ticking = None
        if ticking is not None:
            if ticking.key not in self.mine and not (len(self.mine) == 1 and next(iter(self.mine.values())).name == ticking.name):
                self.move_on()
            self.mine = {ticking.key: ticking}
        else:
            # Without a clock it is what came after all he knows.
            # When none of those is left, the app made the whole conversation anew, and they go by their names.
            is_anew = not any(line.key in self.before or line.key in self.known or line.key in self.mine for line in lines)
            names = Counter(self.before.values() if is_anew else ())
            last = -1
            for i, line in enumerate(lines):
                if line.key in self.before or line.key in self.known or line.key in self.mine:
                    last = i
                elif names[line.name] > 0:
                    names[line.name] -= 1
                    last = i
            if last >= 0 or not (self.before or self.known or self.mine):
                for line in lines[last + 1:]:
                    if line.over:
                        # It is behind him already.
                        self.known.add(line.key)
                        continue
                    if line.gap or not self.mine:
                        self.move_on()
                    self.mine[line.key] = line
            for line in lines:
                if line.key in self.mine:
                    self.mine[line.key] = line
        steps = []
        for line in self.mine.values():
            steps += [[kind, line is ticking or (runs and not line.over)] for kind, runs in line.steps]
            # The first one there is, so that he doesn't change his clothes all the time.
            self.topic = self.topic or line.topic
        more = Counter(step[0] for step in steps) - Counter(step[0] for step in self.steps)
        if more:
            # What was added last is what he does.
            self.last = next(kind for kind, _ in reversed(steps) if more[kind] > 0)
        elif steps and steps[-1][1] and not self.steps[-1][1]:
            self.last = steps[-1][0]
        self.at = self.last if any(on for _, on in steps) and self.last not in ("reply", "code") else steps[-1][0] if steps else None
        self.is_ticking = ticking is not None
        self.steps = steps
        self.fails = sum(line.failed for line in self.mine.values())

    def move_on(self):
        self.known.update(self.mine)
        self.earlier += len(self.steps)
        self.mine, self.steps = {}, []

    def act(self, now):
        if not self.is_on:
            return None
        if self.by_status:
            return self.last
        if any(on for _, on in self.steps) and now - self.grew > GROWS_FOR:
            return self.at
        if self.last in ("reply", "code") and self.wrote and now - self.grew > GROWS_FOR * 2:
            return "think"
        return self.last


def news(seen, turn, moved, now):
    if seen is None:
        return {"box": None}
    # A status line that is gone needs nobody to help with it.
    steps = [step for step in turn.steps if step[1]] if turn.by_status else turn.steps
    return {
        "size": list(seen.size), "page": list(seen.page), "box": list(seen.box), "chat": seen.chat, "covered": seen.covered,
        "turn": turn.is_on, "n": turn.number, "act": turn.act(now), "wrote": turn.wrote,
        "steps": [{"kind": step[0], "on": bool(step[1])} for step in steps[-12:]] if turn.is_on else [], "all": turn.earlier + len(turn.steps) if turn.is_on else 0,
        "past": turn.earlier, "fails": turn.fails, "status": turn.by_status,
        "trouble": turn.trouble, "topic": turn.topic if turn.is_on else None, "moved": moved,
    }


def main():
    rules = compile_rules()
    Atspi.init()
    Atspi.set_timeout(800, 4000)
    screen, turn = Screen(rules), Turn()
    pid, pace, fine, told, full_at = None, 1.0, 0.0, None, -1e9
    buffer = b""
    while True:
        started = time.monotonic()
        if pid is not None:
            # While nothing is going on, the conversation itself is only looked at now and then.
            is_full = turn.is_on or not turn.has_seen or started - full_at > EVERY or started - turn.ended < 3
            seen = quiet(lambda: look(screen, pid, is_full))
            if seen is not None and (seen.stop or seen.status or seen.place != turn.place) and not is_full:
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
        due = time.monotonic() + max(pace, (time.monotonic() - started) * 4)
        while (left := due - time.monotonic()) > 0:
            if select.select([0], [], [], min(left, fine) if fine and screen.entry is not None else left)[0]:
                break
            if fine and time.monotonic() < due:
                was = time.monotonic()
                at = quiet(lambda: follow(screen))
                if at is not None:
                    try:
                        print(json.dumps({"at": at}, separators=(",", ":")), flush=True)
                    except BrokenPipeError:
                        return
                took = time.monotonic() - was
                if took * 6 > fine:
                    time.sleep(min(took * 5, max(0, due - time.monotonic())))
        else:
            continue
        if True:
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
                elif word == "fine" and rest.isdigit():
                    fine = int(rest) / 1000
                elif word == "again":
                    told = None
                elif word == "pace" and rest.isdigit():
                    pace = max(0.15, int(rest) / 1000)


if __name__ == "__main__":
    main()
