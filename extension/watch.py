#!/usr/bin/python3 -I
"""Tells Clawd where the message box is and what kind of thing Claude is doing.

It reads the Claude window the way a screen reader does, looks at it a few times a second, and prints one line of
JSON whenever something changed: places, sizes, kinds of work and yes or no. Never any words. What it reads is matched
against rules.json in memory and dropped. It writes no files and opens no network connection. It ends with the
program that started it.

Lines it takes on stdin:  pid <n>   pace <milliseconds>   fine <milliseconds, or 0>   topics <0 or 1>
stand <left, centre or right>   arrow <0 or 1, whether he could be in its way>   look   again (says it once more, also if nothing changed). Between two looks, "fine" only follows the place of the message box, and says
{"at": ...}.
"""
import datetime, json, os, re, select, sys, time, warnings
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
HIS = 56           # how far over the message box he is in the way of something
ASKS_AGAIN = 0.45  # seconds between two questions about the arrow, when it should be coming or going
LINES_UP = 420     # how far over the message box a status line can be
EVERY = 6.0        # seconds between two looks at the conversation while nothing is going on
TITLE_AT = (0.0, 4.0, 10.0, 25.0)   # seconds into an answer at which the chat's title is read, until it says something
SLOW = 0.006       # seconds a search may take before its place counts as a heavy one
LONG = 8           # more parts than this make a list, such as a conversation
WHOLE = 12.0       # seconds between two searches of everything while there is a heavy place, and once it is quiet
WHOLE_QUIET = 25.0
QUIET = 60.0       # seconds without any change after which he looks less often
QUIETLY = 3        # how many times less often that is


def compile_rules(path=os.path.join(HERE, "rules.json")):
    with open(path, encoding="utf-8") as f:
        raw = json.load(f)
    rx = lambda s: re.compile(s, re.I)
    p, t, l, st, o = raw["place"], raw["turn"], raw["lines"], raw["status"], raw["topics"]
    word = lambda w: re.escape(w[:-1]) + r"[\w-]*" if w.endswith("*") else re.escape(w)
    any_of = lambda words: rx(r"(?<![\w-])(?:" + "|".join(word(w) for w in sorted(words, key=len, reverse=True)) + r")(?![\w-])")
    return {
        "not_chat": rx(p["not_chat_address"]), "tabs": rx(p["tabs"]), "chat_tab": rx(p["chat_tab"]), "box": rx(p["box"]),
        "not_box": rx(p["not_box"]), "not_in_box": rx(p["not_in_box"]), "queued": rx(p["queued"]), "takes_out": rx(p["takes_out"]), "arrow": rx(p["arrow"]),
        "time": rx(l["time"]), "count": rx(l["count"]), "actions": rx(l["actions"]), "more": rx(l["more"]), "failed": rx(l["failed"]),
        "status": [(k, rx(v)) for k, v in st["kinds"]], "status_at": rx(st["address"]), "status_box": rx(st["box"]), "status_words": st["words"],
        "pad": p["pad"], "covers": p["covers_him"], "stop": rx(t["stop"]), "live": rx(t["live"]), "not_steps": rx(raw["not_steps"]),
        "steps": [(k, rx(v)) for k, v in raw["steps"]], "trouble": [(k, rx(v)) for k, v in raw["trouble"]],
        "again": rx(raw["again"]["when"]),
        "waits": next(rx(v) for k, v in st["kinds"] if k == "wait"), "short": [(k, rx(v)) for k, v in st["short"]["always"]], "announced": [(k, rx(v)) for k, v in st["short"]["announced"]],
        "yes": rx(raw["asks"]["yes"]), "no": rx(raw["asks"]["no"]), "drop": rx(raw["title"]["drop"]), "untitled": rx(raw["title"]["none"]),
        "plain": any_of(o["plain"]), "never": any_of(o["never"]),
        "subjects": [(k, any_of(v["sure"]), any_of(v["maybe"])) for k, v in o["subjects"].items()], "heard": {},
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


PLACES = None         # during one look, where everything asked about so far is, by path, so that nothing is asked twice


def rect(node):
    if PLACES is not None and (path := node.path) in PLACES:
        return PLACES[path]
    e = quiet(lambda: node.get_component_iface().get_extents(Atspi.CoordType.WINDOW))
    r = None if e is None else (e.x, e.y, e.width, e.height)
    if PLACES is not None:
        PLACES[path] = r
    return r


def is_on(node, *states):
    s = quiet(node.get_state_set)
    return s is not None and all(s.contains(x) for x in states)


def rule_for(roles):
    return Atspi.MatchRule.new(Atspi.StateSet.new([]), Atspi.CollectionMatchType.ALL, {}, Atspi.CollectionMatchType.ALL,
                               list(roles), Atspi.CollectionMatchType.ANY, [], Atspi.CollectionMatchType.ALL, False)


def find(node, roles, most=0, newest=False):
    """What is in a node, first or newest first. The newest are looked for from the end, so a long page costs no more."""
    if newest and most:
        found = before(last_in(node), roles, most, node)
        if found is not None:
            return found
    found = quiet(lambda: node.get_collection_iface().get_matches(rule_for(roles), Atspi.CollectionSortOrder.CANONICAL, 0 if newest else most, True), []) or []
    if newest:
        # With a limit that would count from the top, also when it is asked for the reverse order.
        found = found[::-1][:most or None]
    return [n for n in found if n is not None]


def last_in(node):
    """The very last thing in a node, or the node itself if it is empty."""
    for _ in range(80):
        count = quiet(node.get_child_count, 0)
        child = quiet(lambda: node.get_child_at_index(count - 1)) if count > 0 else None
        if child is None:
            break
        node = child
    return node


def before(end, roles, most, within):
    """What comes before `end` in a node, newest first, with `end` itself. None if the service can't tell."""
    found = quiet(lambda: within.get_collection_iface().get_matches_to(
        end, rule_for(roles), Atspi.CollectionSortOrder.CANONICAL, Atspi.CollectionTreeTraversalType.INORDER, False, most, True))
    if found is None:
        return None
    return (([end] if end != within and quiet(end.get_role) in roles else []) + [n for n in found if n is not None])[:most]


def overlap(a, b):
    return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]


def inside(a, b, slack=2):
    return a[0] >= b[0] - slack and a[1] >= b[1] - slack and a[0] + a[2] <= b[0] + b[2] + slack and a[1] + a[3] <= b[1] + b[3] + slack


FEW = (R.DOCUMENT_WEB, R.ENTRY, R.STATUS_BAR, R.NOTIFICATION, R.ALERT, R.MENU, R.LIST_BOX, R.DIALOG, R.RADIO_BUTTON, R.PAGE_TAB)


class Survey:
    """
    Everything there is only a few of in the app: message boxes, notices, menus, tabs. One search finds all of it at once.
    In a long conversation even that one is a lot of work for the app, so there he learns which part is the heavy one,
    searches around it, and only looks at the end of it. Now and then everything is searched after all.
    """

    def __init__(self, app):
        self.app = app
        self.heavy = set()    # paths of what took long to search
        self.roles = {}       # what is what, by path
        self.way = {}         # what the message box is in, from the outside in, as path: (path of the child, child)
        self.rest = []        # what the last search of everything found
        self.items = []       # (frame, page, role, node), in the order of the page
        self.whole_at = -1e9
        self.is_quiet = False

    def role(self, node):
        role = self.roles.get(node.path)
        if role is None:
            role = self.roles[node.path] = quiet(node.get_role)
        return role

    def search(self, node):
        started = time.monotonic()
        found = find(node, FEW)
        if time.monotonic() - started > SLOW:
            self.heavy.add(node.path)
        return found

    def around(self, node, depth=0):
        """The same as `search`, without going through all of a heavy place."""
        count, way = quiet(node.get_child_count, 0), self.way.get(node.path)
        places = range(count)
        if count > LONG:
            at = quiet(way[1].get_index_in_parent, -1) if way is not None else -1
            places = sorted({i for i in (*range(count - 4, count), *(range(at - 3, at + 4) if at >= 0 else ())) if 0 <= i < count})
        found = []
        for i in places:
            child = quiet(lambda: node.get_child_at_index(i))
            if child is None:
                continue
            if self.role(child) in FEW:
                found.append(child)
            if count == 1:
                self.heavy.add(child.path)
            # What the message box is in has to be gone through anyway, to get there.
            is_heavy = child.path in self.heavy or child.path in self.way
            found += self.around(child, depth + 1) if is_heavy and depth < 60 else self.search(child)
        return found

    def look(self, is_whole=False):
        now = time.monotonic()
        is_whole = is_whole or now - self.whole_at > (WHOLE_QUIET if self.is_quiet else WHOLE)
        if is_whole:
            self.roles.clear()
            self.whole_at = now
        self.items = []
        for i in range(quiet(self.app.get_child_count, 0)):
            frame = quiet(lambda: self.app.get_child_at_index(i))
            if frame is None:
                continue
            is_light = frame.path not in self.heavy
            page = None
            for node in self.search(frame) if is_whole or is_light else self.around(frame):
                role = self.role(node)
                if role == R.DOCUMENT_WEB:
                    # One inside another, such as a frame in the page, belongs to it.
                    if quiet(node.get_child_count, 0) and not (page is not None and self.is_in(node, page)):
                        page = node
                    continue
                self.items.append((frame, page, role, node))
        if is_whole:
            self.rest = self.items if self.heavy else []
        elif self.rest:
            known = {item[3].path for item in self.items}
            self.items += [item for item in self.rest if item[3].path not in known]
        return self

    def is_in(self, node, page):
        for _ in range(60):
            node = quiet(node.get_parent)
            if node is None:
                return False
            if node == page:
                return True
        return False

    def lead(self, entry):
        """Remembers what the message box is in."""
        self.way, child = {}, entry
        for _ in range(60):
            node = quiet(child.get_parent)
            if node is None:
                break
            self.way[node.path] = (child.path, child)
            child = node

    def of(self, page, roles, most):
        return [node for _, one, role, node in self.items if role in roles and one == page][:most]


class Screen:
    """One Claude window with a message box in it."""

    def __init__(self, rules):
        self.rules = rules
        self.duets = set()   # only kept here, and never written anywhere
        self.topics = True   # whether he dresses for the subject at all
        self.stand, self.wants_arrow = "right", False
        self.forget()

    def forget(self):
        self.app = self.frame = self.page = self.entry = self.was = self.survey = None
        self.chain, self.by = [], 1.0
        self.good = None         # where the message box was when it last made sense
        self.is_typed = False
        self.felt = self.place = None
        self.waiting = 0         # how many messages are queued
        self.nearest, self.said = [], []   # what comes right before the message box, and the status lines, each with where it is
        self.last = None         # where the last paragraph of the conversation is
        self.greets, self.greets_at, self.greets_asks, self.greeted = None, None, 0, -1e9
        self.arrow, self.scrolled, self.asks_left, self.asked_at, self.asks_again = None, None, 0, -1e9, 0.0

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
        for frame, page, role, entry in self.survey.items:
            if role != R.ENTRY or page is None or not is_on(entry, S.SHOWING, S.EDITABLE):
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
        if self.survey is None:
            self.survey = Survey(self.app)
        self.survey.look()
        found = self.entries()
        if not found and self.survey.heavy:
            self.survey.look(True)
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
        is_typed = bool(typed)
        if entry != self.entry:
            self.chain, self.good = [], None
            self.survey.lead(entry)
        elif is_typed != self.is_typed:
            # Something else is being used, such as a menu or another message box, so everything is looked at once.
            self.survey.whole_at = -1e9
        self.is_typed = is_typed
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
                    # Either the page around the message box, or what holds a long text inside it, which goes on where it
                    # can't be seen. The latter is no larger than the text itself.
                    if self.chain or r[3] > self.was[3] + 80 * self.by or abs(r[1] - self.was[1]) > 60 * self.by:
                        break
                    continue
                self.chain.append((node, r))
        return self.chain

    def is_within(self, node):
        """Whether something and the text are together in one part of the message box, or of what is right around it."""
        around, node = {one.path for one, _ in self.chain}, quiet(node.get_parent)
        for _ in range(20):
            if node is None or quiet(node.get_role) == R.DOCUMENT_WEB:
                return False
            if node.path in around:
                return True
            node = quiet(node.get_parent)
        return False

    def nearby(self, y, by):
        """What comes right before the text of the message box in the page, each with where it is: only as far up as matters."""
        roles = (R.BUTTON, R.TOGGLE_BUTTON, R.IMAGE, R.STATIC, R.LABEL, R.PARAGRAPH, R.STATUS_BAR)
        for most in (10, 90):
            nodes = before(self.entry, roles, most, self.page) or []
            # From the last paragraph on up it is all conversation.
            end = next((i for i, n in enumerate(nodes) if self.survey.role(n) == R.PARAGRAPH and not self.rules["queued"].search(words(n))), None)
            found = [(n, r) for n in nodes[:end] if (r := rect(n)) is not None]
            if end is not None or len(nodes) < most or any(r[1] + r[3] < y - 260 * by for _, r in found[-4:]):
                break
        self.last = rect(nodes[end]) if end is not None else None
        return [(n, r) for n, r in found if r[2] > 1 and r[3] > 1]

    def files(self, near, line, own, by):
        """
        The files and pictures that stand in the box over its text, out of what is near. The buttons under an answer can be
        just as close to it, and so can a picture in a message. A file is a good deal larger than the box's own buttons, and
        either in the box for sure, or it has a small button on it that takes it out again.
        """
        found = []
        for node, r in near:
            if not (r[1] + r[3] >= line - 200 * by and r[1] < line):
                continue
            is_large = r[3] >= max(40 * by, own * 1.45)
            wide = (r[0] - 10 * by, r[1] - 10 * by, r[2] + 20 * by, r[3] + 20 * by)
            on_it = [(n, one) for n, one in near if one is not r and one[2] < r[2] * 0.8 and one[3] < r[3] * (0.6 if is_large else 0.85) and overlap(one, wide if is_large else r)]
            if is_large and (on_it or self.is_within(node)):
                found.append(r)
            elif not is_large and any(self.rules["takes_out"].search(words(n)) for n, _ in on_it):
                # Only its name and the little cross can be seen, not how large it is.
                found += [r] + [one for _, one in on_it]
        return found

    def queued(self, nearby, box, by):
        """
        The top of the bar that says how many messages wait to be sent, which is right over the message box, or None. It is
        told by that text with a row of buttons next to it, since a message can say the same. Counts them as well.
        """
        self.waiting = 0
        x, y, w = box[:3]
        around = [(node, r) for node, r in nearby if y - 400 * by < r[1] and r[1] + r[3] <= y + 14 * by and overlap(r, (x, y - 400 * by, w, 420 * by))]
        text = next(((node, r) for node, r in around if r[1] + r[3] > y - 70 * by and self.rules["queued"].search(words(node))), None)
        if text is None:
            return None
        beside = lambda a, b: abs(a[1] + a[3] / 2 - b[1] - b[3] / 2) < 14 * by
        presses = [r for node, r in around if r[2] < 90 * by and quiet(node.get_role) in (R.BUTTON, R.TOGGLE_BUTTON)]
        row = [r for r in presses if beside(r, text[1]) and r[0] > text[1][0]]
        if not row:
            return None
        top, right = min(r[1] for r in [text[1], *row]), max(r[0] + r[2] for r in row)
        said = re.match(r"\d{1,2}", words(text[0]))
        self.waiting = int(said.group()) if said else 1
        # More of them, one over the other, each with the same buttons.
        for r in sorted(presses, key=lambda r: -r[1]):
            if abs(r[0] + r[2] - right) < 8 * by and r[1] < top and r[1] + r[3] > top - 30 * by:
                top = r[1]
                self.waiting += not said
        # The bar itself, if the app says how large it is.
        node, bar = text[0], None
        for _ in range(8):
            node = quiet(node.get_parent)
            r = rect(node) if node is not None else None
            if r is None or r[1] + r[3] > y + 24 * by or r[1] < top - 40 * by or r[2] > w + 80 * by:
                break
            if r[1] <= top and r[2] > w * 0.6:
                bar = r
        return bar[1] if bar is not None else top - self.rules["pad"][6] * by

    def is_stirred(self):
        """Whether something was typed, or the message box was gone into or left, since this was last asked."""
        was, count = self.felt, quiet(self.entry.get_child_count, 0)
        # Each line of the text is a part of its own.
        line = quiet(lambda: self.entry.get_child_at_index(count - 1)) if count else None
        self.felt = (count, quiet(lambda: (line or self.entry).get_text_iface().get_character_count()), is_on(self.entry, S.FOCUSED))
        return was is not None and was != self.felt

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
        left, top, right, low, inset, over = (n * by for n in self.rules["pad"][:6])
        middle = at[0] + at[2] / 2
        mine = []
        kinds = [R.BUTTON, R.TOGGLE_BUTTON, R.IMAGE]
        near = [(n, r) for n in (find(chrome, kinds, 80, True) if chain else []) if (r := rect(n)) is not None and r[2] > 1 and r[3] > 1]
        for _, r in near:
            if r[0] >= x - 90 * by and r[0] + r[2] <= x2 + 180 * by and r[1] >= y - 14 * by and r[1] + r[3] <= y2 + 60 * by:
                mine.append(r)
        # Where a button touches the corner, that was only what the box holds, without the edge around it.
        is_bare = found is not None and any(found[0] + found[2] - r[0] - r[2] < 5 * by and found[1] + found[3] - r[1] - r[3] < 5 * by for r in mine)
        # Files can be next to that part instead of in it. They come right before the text.
        known, nearby = {n.path for n, _ in near}, self.nearby(y, by)
        self.nearest = nearby
        near += [(n, r) for n, r in nearby if n.path not in known and quiet(n.get_role) in kinds]
        over_it = [(n, r) for n, r in near if r[0] >= x - 90 * by and r[0] + r[2] <= x2 + 180 * by and r[1] + r[3] <= y + 14 * by
                   and abs(r[0] + r[2] / 2 - middle) > 24 * by and not self.rules["not_in_box"].search(words(n))]
        above, line = [], found[1] if found is not None else y
        own = sorted(r[3] for r in mine)[len(mine) // 2] if mine else 32 * by
        for r in sorted(self.files(over_it, line, own, by) if over_it else [], key=lambda r: -r[1] - r[3]):
            # Only what follows on from the text without a gap. A message ends further up.
            if r[1] + r[3] >= line - 32 * by and r[1] < line:
                above.append(r)
                line = min(line, r[1])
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
        found = self.sensible(found, chrome, by)
        bar = self.queued(nearby, found, by)
        if bar is not None and 0 < found[1] - bar < 400 * by:
            found = (found[0], bar, found[2], found[3] + found[1] - bar)
        return tuple(round(n) for n in found), chrome

    def sensible(self, found, chrome, by):
        """
        The message box can't begin above the window. If it seems to, a long text in it was taken for the box, and it is where
        it last was, or as far from the bottom of the window as then.
        """
        frame = rect(self.frame)
        if frame is None:
            return found
        if found[1] >= frame[1]:
            self.good = (found, frame)
            return found
        if self.good is None:
            return found
        (x, y, w, h), was = self.good
        return (x + (frame[2] - was[2]) / 2, y + frame[3] - was[3], w, h) if frame[2:] != was[2:] else (x, y, w, h)


# ---- What it means ----

NO_COSTUME = "none"


def subject_of(text, rules):
    """
    The subject a line or a title is about, or None. Where a costume would be wrong it is NO_COSTUME. What was found is kept
    for the next look, by a number that the words can't be told from.
    """
    known, key = rules["heard"], hash(text)
    if key not in known:
        if len(known) > 400:
            known.clear()
        known[key] = find_subject(text, rules)
    return known[key]


def find_subject(text, rules):
    if rules["plain"].search(text):
        return NO_COSTUME
    text, most, best = rules["never"].sub(" . ", text), 1, None
    for name, sure, maybe in rules["subjects"]:
        points = 2 * len({w.lower() for w in sure.findall(text)}) + len({w.lower() for w in maybe.findall(text)})
        if points > most:
            most, best = points, name
    return best


class Look:
    __slots__ = ("size", "page", "box", "chat", "covered", "stop", "lines", "status", "letters", "is_code", "trouble", "until", "place", "asks", "near", "greets", "queued")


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
    if kind in ("think", "wait", "compact"):
        return name, [(kind, kind == "wait" or first_of(name).endswith("ing"))], 0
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


def status_of(name, rules, is_spoken=False):
    """What a short line such as "Reading your memory" says is going on, or None if it is no such line."""
    name = rules["time"].sub("", name).strip()
    text = name.rstrip(".\u2026 ")
    if len(text) <= 60 and not re.search(r"[^.]\.$", name):
        short = rules["short"] + (rules["announced"] if is_spoken else [])
        if kind := next((k for k, r in short if r.search(text)), None) or ("wait" if rules["waits"].search(text) else None):
            return kind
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
    is_duet, screen.said = screen.is_duet(where), []
    spoken = [n for live in screen.survey.of(screen.page, (R.STATUS_BAR, R.NOTIFICATION), 12) for n in [live] + find(live, [R.STATIC, R.LABEL], 4)]
    # Chat has a stop button, and lines of steps that look just the same, so there only what is announced counts.
    shown = find(main, [R.STATIC, R.LABEL, R.BUTTON], 120, True) if is_duet else []
    for n, is_spoken in [(n, True) for n in spoken] + [(n, False) for n in shown]:
        r = rect(n)
        if not is_spoken and is_his(r) and 0 <= r[1] + r[3] < box[1] - LINES_UP * by:
            # From here on up it is all messages, and a long conversation has a great many.
            break
        kind = status_of(words(n), rules, is_spoken)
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
            one = (kind, hash(name), subject_of(name, rules) if screen.topics else None)
            if one not in found:
                found.append(one)
            if r is not None:
                screen.said.append(r)
    return found[::-1]


def arrow(screen, box, by):
    """
    The round button that goes to the end of the conversation. It comes and goes in the middle, right over the message box,
    once one has scrolled away from the end. Asking what is at a place is a lot of work for the app, so it is asked soon
    when the end is out of sight, and otherwise only now and then.
    """
    if not screen.wants_arrow:
        screen.arrow = screen.scrolled = None
        return None
    now = time.monotonic()
    ends = [r[1] + r[3] for r in (screen.last, *(r for _, r in screen.nearest[:3])) if r is not None]
    is_away, scrolled = bool(ends) and max(ends) > box[1] + 12 * by, (screen.was, screen.last, ends)
    if scrolled != screen.scrolled:
        # Once more after it, since the arrow only fades in then.
        screen.scrolled, screen.asks_left = scrolled, 2
    again = ASKS_AGAIN if is_away != (screen.arrow is not None) else max(3 * ASKS_AGAIN, screen.asks_again)
    if now - screen.asked_at < (again if screen.asks_left else 4 if screen.arrow else 12):
        return screen.arrow
    screen.asks_left, screen.asked_at = max(0, screen.asks_left - 1), now
    screen.arrow = find_arrow(screen, box, by)
    screen.asks_again = min(6, (time.monotonic() - now) * 80)
    return screen.arrow


def over_the_middle(screen, box, high):
    return quiet(lambda: screen.page.get_component_iface().get_accessible_at_point(round(box[0] + box[2] / 2), round(box[1] - high), Atspi.CoordType.WINDOW))


def find_arrow(screen, box, by):
    x, node = box[0] + box[2] / 2, over_the_middle(screen, box, 36 * by)
    for _ in range(3):
        if node is None or quiet(node.get_role) in (R.BUTTON, R.TOGGLE_BUTTON, R.DOCUMENT_WEB):
            break
        node = quiet(node.get_parent)
    if node is None or quiet(node.get_role) not in (R.BUTTON, R.TOGGLE_BUTTON):
        return None
    r = rect(node)
    if r is None or not (18 * by <= r[2] <= 72 * by and 18 * by <= r[3] <= 72 * by) or abs(r[0] + r[2] / 2 - x) > 16 * by or inside(r, box, 0):
        return None
    # Something round exactly in the middle, since it turns into three dots while Claude is at work, or else by its name.
    # A message has small buttons as well.
    is_round = abs(r[2] - r[3]) < 4 * by and abs(r[0] + r[2] / 2 - x) < 4 * by and r[1] + r[3] < box[1]
    return r if is_round or screen.rules["arrow"].search(words(node)) else None


def greeting(screen, box, by):
    """
    The words that greet one in a new chat, in the middle over the message box, as [from, how wide, how far over the box].
    Only there does the box stand free in the window, so nothing is asked in a chat that has begun.
    """
    page = rect(screen.page)
    below = page[1] + page[3] - box[1] - box[3] if page else 0
    if screen.stand == "right" or below < max(90 * by, 0.18 * page[3]):
        screen.greets = screen.greets_at = None
        return None
    now, at = time.monotonic(), (box, page)
    if at != screen.greets_at:
        # A few times soon after it came, since the words can come later than the box.
        screen.greets_at, screen.greets_asks, screen.greeted = at, 3, -1e9
    if now - screen.greeted >= (ASKS_AGAIN if screen.greets_asks else EVERY):
        screen.greets_asks, screen.greeted = max(0, screen.greets_asks - 1), now
        screen.greets = find_greeting(screen, box, by)
    return screen.greets


def find_greeting(screen, box, by):
    middle = box[0] + box[2] / 2
    for high in (36 * by, 56 * by):
        node = over_the_middle(screen, box, high)
        for _ in range(3):
            if node is None or quiet(node.get_role) == R.DOCUMENT_WEB:
                break
            text = quiet(node.get_text_iface)
            long = quiet(text.get_character_count, 0) if text is not None else 0
            # How large the words are, since what holds them can be as wide as the page. Where they are isn't asked, since
            # that counts from the page's corner in one version of the app and from the window's in another.
            e = quiet(lambda: text.get_range_extents(0, long, Atspi.CoordType.WINDOW)) if 3 < long < 120 else None
            r = rect(node) if e is not None and e.width > 0 else None
            if r is not None:
                wide, tall = min(e.width, r[2]), min(e.height, r[3])
                half, over = abs(r[0] + r[2] / 2 - middle) + wide / 2, box[1] - r[1] - (r[3] + tall) / 2
                if tall < 130 * by and -8 * by < over < HIS * by and half < box[2] * 0.6 and abs(r[0] + r[2] / 2 - middle) < 90 * by:
                    return [round(middle - half - box[0]), round(half * 2), round(over)]
                break
            node = quiet(node.get_parent)
    return None


def in_his_way(screen, box, by):
    """
    What he should not stand on, as [from, how wide] along the message box: the arrow, and at the left end the buttons under
    an answer and Duet's status line.
    """
    found = [r] if (r := arrow(screen, box, by)) is not None else []
    if screen.stand != "right":
        said = [(r[0] - 14 * by, r[1], r[2] + 28 * by, r[3]) for r in screen.said]
        presses = [r for n, r in screen.nearest if screen.survey.role(n) in (R.BUTTON, R.TOGGLE_BUTTON)]
        found += [r for r in said + presses if r[2] < 300 * by and box[1] - HIS * by < r[1] + r[3] <= box[1] + 8 * by and r[1] < box[1] and overlap(r, (box[0], r[1], box[2], r[3]))]
    spots = []
    for r in sorted(found):
        # Buttons in a row are one thing.
        if spots and r[0] - spots[-1][1] < 24 * by:
            spots[-1][1] = max(spots[-1][1], r[0] + r[2])
        else:
            spots.append([r[0], r[0] + r[2]])
    return [[round(a - box[0]), round(b - a)] for a, b in spots[:6]]


def troubled(screen, chrome, box, larger, rules, out):
    """Adds what is said in the places for short notices, and right around the message box."""
    live = screen.survey.of(screen.page, (R.STATUS_BAR, R.NOTIFICATION, R.ALERT), 20)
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
        if out.trouble == "limit":
            out.until = next((at for text in said if text and len(text) <= 300 and (at := again_at(text, rules))), None)
    return out


MONTHS = ("jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec")
DAYS = ("sun", "mon", "tue", "wed", "thu", "fri", "sat")


def again_at(text, rules, today=None):
    """The time in a notice such as "resets Thursday at 5 PM": minutes since midnight, and the day of the week from Sunday as 0, if it says one."""
    m = rules["again"].search(text)
    if m is None:
        return None
    if m["h"]:
        h, minutes = int(m["h"]), int(m["m"] or 0)
        if not 1 <= h <= 12:
            return None
        h = h % 12 + (12 if m["half"].lower() == "p" else 0)
    else:
        h, minutes = int(m["h24"]), int(m["m24"])
    if h > 23 or minutes > 59:
        return None
    today = today or datetime.date.today()
    day, date = (m["day"] or "").lower(), None
    if day in DAYS:
        return [h * 60 + minutes, DAYS.index(day)]
    if day:
        date = today + datetime.timedelta(days=day == "tomorrow")
    elif m["month"]:
        try:
            date = today.replace(month=MONTHS.index(m["month"].lower()) + 1, day=int(m["date"]))
            date = date.replace(year=date.year + (date < today))
        except ValueError:
            return None
        if (date - today).days > 6:
            # Too far off for a clock that only knows the days of a week.
            return None
    return [h * 60 + minutes, date.isoweekday() % 7 if date else None]


def look(screen, pid, is_full=True):
    global PLACES
    PLACES = {}
    try:
        return look_at(screen, pid, is_full)
    finally:
        PLACES = None


def look_at(screen, pid, is_full):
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
    out.until = None
    out.size = size[2:]
    out.page, larger = place_of(screen, size)
    box, chrome = screen.box(size[3] * larger, larger)
    if box is None:
        screen.entry = None
        return None
    out.box = (box[0] - size[0], box[1] - size[1], box[2], box[3])
    out.queued = screen.waiting

    # Which section this is. Only whether the address matches counts, and that it is another than before.
    about = quiet(lambda: screen.page.get_document_iface().get_document_attributes(), {}) or {}
    where = about.get("URI") or about.get("DocURL") or ""
    out.place = hash(where)
    if out.place != screen.place:
        # Another conversation, with heavy places of its own.
        screen.place, screen.survey.whole_at = out.place, -1e9
    out.chat = not rules["not_chat"].search(where)
    for frame, _, role, tab in screen.survey.items:
        if role not in (R.RADIO_BUTTON, R.PAGE_TAB) or frame != screen.frame:
            continue
        name = words(tab)
        if rules["tabs"].search(name) and (is_on(tab, S.CHECKED) or is_on(tab, S.SELECTED)):
            out.chat = bool(rules["chat_tab"].search(name))

    # Anything that opens over the place he stands in.
    # At the left end and in the centre he may have stepped aside, and he goes to the right of a greeting in the centre.
    out.greets = greeting(screen, box, larger)
    from_, wide = {"left": (0, 420 * larger), "centre": (box[2] / 2 - 110 * larger, 360 * larger) if out.greets is None else (box[2] / 2 - 110 * larger, box[2] / 2 + 110 * larger)}.get(screen.stand, (box[2] - 240 * larger, 240 * larger))
    his = (box[0] + from_, box[1] - 110 * larger, wide, 110 * larger)
    covers = {"menu": R.MENU, "list box": R.LIST_BOX, "dialog": R.DIALOG, "alert dialog": R.ALERT}
    out.covered = any(overlap(r, his) for n in screen.survey.of(screen.page, [covers[c] for c in rules["covers"] if c in covers], 12)
                      if is_on(n, S.SHOWING) and quiet(n.get_role) != R.ALERT and (r := rect(n)) and r[2])

    main = screen.main()
    # With two conversations side by side, only what is over his own message box counts.
    is_his = lambda r: r is not None and box[0] - 40 * larger <= r[0] + r[2] / 2 <= box[0] + box[2] + 40 * larger
    out.stop, out.lines, out.trouble, out.letters, out.is_code, out.asks = False, None, None, None, False, False
    near = find(chrome, [R.BUTTON, R.TOGGLE_BUTTON], 60) if chrome is not screen.entry else find(screen.page, [R.BUTTON, R.TOGGLE_BUTTON], 40, True)
    out.stop = any(rules["stop"].search(words(b)) and (r := rect(b)) and inside(r, box, 30 * larger) for b in near)
    out.status = [] if out.stop else statuses(screen, main, where, box, is_his)
    screen.said = [] if out.stop else screen.said
    out.near = in_his_way(screen, box, larger)
    if not is_full:
        return out
    if not out.stop and screen.is_duet(where):
        # The status line says it all there, and reading a long conversation as well would make him late.
        out.lines, out.letters = [], (0, 0)
        return troubled(screen, chrome, box, larger, rules, out)

    # The buttons, newest first: those of the message box, and what Claude has been doing.
    lines, is_past, yes, no, talked = [], False, False, False, 0
    typed = screen.was
    is_boxed = lambda r: r is None or inside(r, box, 10 * larger) or 0 <= r[1] - box[1] - box[3] < 40 * larger or (inside(r, typed, 4) and r != typed)
    for b in find(main, [R.BUTTON, R.TOGGLE_BUTTON], NEWEST, True):
        name = words(b)
        if talked < 14:
            # A question with a button for yes and one for no, at the very end.
            talked += 1
            if (is_yes := bool(rules["yes"].search(name))) or rules["no"].search(name):
                if is_on(b, S.SHOWING) and is_his(rect(b)):
                    yes, no = yes or is_yes, no or not is_yes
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
            line.topic = subject_of(text, rules) if screen.topics and line.steps else None
            if line.topic != NO_COSTUME and line.steps and line.steps[0][0] not in ("think", "web", "research"):
                # What a file or an app is called says little about the subject.
                line.topic = None
            lines.append(line)
    texts, is_past = [], False
    if lines:
        for n in find(main, [R.PARAGRAPH, R.HEADING], 40, True):
            r = rect(n)
            is_past = is_past or not is_boxed(r)
            if is_past and is_his(r) and r[2] > 1:
                texts.append(r)
    out.lines, opened = sort_lines(lines[::-1], texts, larger)
    out.asks = yes and no

    troubled(screen, chrome, box, larger, rules, out)

    # How long the newest lines are, never what they say, so that he sees an answer being written.
    out.letters, out.is_code, seen, is_past = 0, False, 0, False
    said_now = {h for _, h, _ in out.status}
    newest = find(main, [R.STATIC], 30, True)
    for i, n in enumerate(newest):
        if i == 29:
            # Seldom are so many needed.
            newest += find(main, [R.STATIC], 120, True)[30:]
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


def title_subject(screen, is_first):
    """
    What the chat's title is about. It can be the page's name, the window's, or a line at the top of the page, so all of
    them are tried. Only the subject leaves here, and the title is let go.
    """
    rules, by, page = screen.rules, screen.by, screen.page
    about = quiet(lambda: page.get_document_iface().get_document_attributes(), {}) or {}
    titles = [about.get("Title") or "", words(page), words(screen.frame)]
    top, at = rect(page), screen.was
    if top is not None and at is not None and (is_first or not screen.survey.heavy):
        for n in find(page, [R.HEADING], 2) + find(page, [R.BUTTON, R.LINK], 30):
            r = rect(n)
            if r is not None and 0 <= r[1] - top[1] < 70 * by and r[0] + r[2] > at[0] - 60 * by and r[0] < at[0] + at[2] + 60 * by:
                titles.append(words(n))
    best = None
    for title in titles:
        title = rules["drop"].sub("", title).strip()
        if len(title) < 3 or len(title) > 200 or rules["untitled"].search(title):
            continue
        subject = subject_of(title, rules)
        if subject == NO_COSTUME:
            return subject
        best = best or subject
    return best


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
        self.topic = self.title = None
        self.began, self.tries = -1e9, 0
        self.asks = False
        self.number = self.fails = 0
        self.has_seen = False
        self.trouble = self.until = None
        self.since = {}      # when each status line first showed

    def begin(self, seen, is_partway):
        self.is_on, self.steps, self.last, self.wrote, self.topic = True, [], "think", False, None
        self.title, self.tries, self.asks = None, 0, False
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
        self.trouble, self.until = seen.trouble, seen.until
        self.asks = seen.asks and self.is_on
        is_busy = seen.stop or bool(seen.status) or self.asks
        is_elsewhere = self.place is not None and seen.place != self.place
        moved = is_elsewhere and not (is_busy or self.is_on)
        self.place = seen.place
        if is_busy:
            self.gone = -1e9
            if not self.is_on or (is_elsewhere and self.is_other(seen)):
                self.begin(seen, not self.has_seen or is_elsewhere)
                self.began = now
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
            self.dress(topic)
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
            self.dress(line.topic)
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

    def dress(self, topic):
        if topic is not None and self.topic != NO_COSTUME:
            self.topic = topic if topic == NO_COSTUME else self.topic or topic

    def wants_title(self, now):
        """
        Whether it is time to read the chat's title: as an answer begins, and a few times after that as long as it says
        nothing, since a new chat only gets its title once the first answer is on its way.
        """
        due = self.is_on and self.title is None and self.tries < len(TITLE_AT) and now - self.began >= TITLE_AT[self.tries]
        self.tries += due
        return due

    def subject(self):
        """What Claude is on now comes before the title."""
        if not self.is_on:
            return None
        return NO_COSTUME if NO_COSTUME in (self.topic, self.title) else self.topic or self.title

    def act(self, now):
        if not self.is_on:
            return None
        if self.asks:
            return "wait"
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
        "trouble": turn.trouble, "until": turn.until, "queued": seen.queued, "topic": turn.subject(), "moved": moved, "near": seen.near, "greets": seen.greets,
    }


class Pace:
    """
    How often to look. Once nothing has happened for a minute he looks less often, and as soon as anything does he is back.
    """

    def __init__(self):
        self.pace, self.fine, self.stirred = 1.0, 0.0, time.monotonic()

    def stir(self):
        self.stirred = time.monotonic()

    def is_quiet(self):
        return time.monotonic() - self.stirred > QUIET

    def next(self, took):
        # Never more than a tenth of the time spent looking, however slow the window is to answer.
        return max(self.pace * (QUIETLY if self.is_quiet() else 1), took * 9)


def main():
    rules = compile_rules()
    Atspi.init()
    Atspi.set_timeout(800, 4000)
    screen, turn, pace = Screen(rules), Turn(), Pace()
    screen.topics = False
    pid, told, full_at, full_took = None, None, -1e9, 0.0
    buffer = b""

    def tell(what):
        nonlocal told
        line = json.dumps(what, separators=(",", ":"))
        if line != told or "at" in what:
            told = told if "at" in what else line
            print(line, flush=True)
            return True
        return False

    while True:
        started = time.monotonic()
        if pid is not None:
            # While nothing is going on, the conversation itself is only looked at now and then.
            is_full = turn.is_on or not turn.has_seen or started - full_at > max(EVERY, full_took * 80) * (QUIETLY if pace.is_quiet() else 1) or started - turn.ended < 3
            if screen.survey is not None:
                screen.survey.is_quiet = pace.is_quiet()
            seen = quiet(lambda: look(screen, pid, is_full))
            if seen is not None and (seen.stop or seen.status or seen.place != turn.place) and not is_full:
                is_full, seen = True, quiet(lambda: look(screen, pid, True))
            if is_full:
                full_at, full_took = started, time.monotonic() - started
            if seen is None:
                screen.forget()
            now = time.monotonic()
            moved = turn.hear(seen, now) if seen is not None else False
            if seen is not None and screen.topics and turn.wants_title(now):
                turn.title = quiet(lambda: title_subject(screen, turn.tries == 1))
            try:
                if tell(news(seen, turn, moved, now)) or turn.is_on:
                    pace.stir()
            except BrokenPipeError:
                return
        due = time.monotonic() + pace.next(time.monotonic() - started)
        wakes, turns = False, 0
        while (left := due - time.monotonic()) > 0:
            fine = pace.fine * (2 if pace.is_quiet() else 1)
            if select.select([0], [], [], min(left, fine) if fine and screen.entry is not None else left)[0]:
                wakes = True
                break
            if fine and time.monotonic() < due:
                was, was_quiet, turns = time.monotonic(), pace.is_quiet(), turns + 1
                at = quiet(lambda: follow(screen))
                took = time.monotonic() - was
                if at is not None or (turns % 3 == 0 and quiet(screen.is_stirred)):
                    pace.stir()
                    if was_quiet:
                        # Something is going on again, so a whole look comes right away.
                        due = time.monotonic()
                try:
                    if at is not None:
                        tell({"at": at})
                except BrokenPipeError:
                    return
                if took * 6 > fine:
                    time.sleep(min(took * 5, max(0, due - time.monotonic())))
        if not wakes:
            continue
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
                pace.fine = int(rest) / 1000
            elif word == "topics":
                screen.topics = rest == "1"
            elif word == "stand" and rest in ("left", "centre", "right"):
                screen.stand = rest
            elif word == "arrow":
                screen.wants_arrow = rest == "1"
            elif word == "again":
                told = None
            elif word == "look":
                pace.stir()
            elif word == "pace" and rest.isdigit():
                pace.pace = max(0.15, int(rest) / 1000)


if __name__ == "__main__":
    main()
