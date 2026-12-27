#!/usr/bin/python3
"""Read-only look at how the Claude desktop app describes itself to screen readers.

Writes ~/Desktop/clawd-check.txt. It holds the kinds and places of things in the window and
the labels of plain buttons. For everything else (messages, links, list items, what is typed) it writes
only how long it is, except that a line starting with a word like "Searching" or "Thought" keeps that one
word. It skips the sidebar. If Claude isn't found it lists the names of the running apps instead. A button
that shows the open chat's title would be written, so run it on a new, empty chat. No network.
"""
import json, os, re, sys, time
HERE = os.path.dirname(os.path.realpath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
import watch
import gi
gi.require_version("Atspi", "2.0")
from gi.repository import Atspi

RULES = watch.compile_rules()
SECONDS = int(sys.argv[1]) if len(sys.argv) > 1 else 75
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(
    os.popen("xdg-user-dir DESKTOP 2>/dev/null").read().strip() or os.path.expanduser("~"), "clawd-check.txt")
LABELLED = {"button", "push button", "toggle button", "status bar", "progress bar", "entry",
            "landmark", "radio button", "tab", "page tab", "combo box",
            "notification", "animation"}
SKIP = {"navigation", "complementary"}
Atspi.init()
Atspi.set_timeout(1500, 5000)


def attrs(node):
    try:
        return dict(node.get_attributes() or {})
    except Exception:
        return {}


def size(node):
    for kind in (Atspi.CoordType.WINDOW, Atspi.CoordType.SCREEN):
        try:
            e = node.get_component_iface().get_extents(kind)
            return f"{e.x},{e.y} {e.width}x{e.height}"
        except Exception:
            continue
    return "?"


DOING = re.compile(r"[A-Z][a-z]+(?:ing|ed|ought|ran|rote|ead)$")


def label(node, role, is_item):
    name = " ".join((node.get_name() or "").split())
    if not name:
        return ""
    if role in LABELLED and not is_item and len(name) <= 40 and not DOING.match(name.split(" ")[0].rstrip(".,:\u2026")):
        return '"' + re.split(r" for | options|:", name)[0] + '"'
    first = name.split(" ")[0].rstrip(".,:\u2026")
    if DOING.match(first) and len(name) <= 120:
        return f'"{first}" [{len(name)} letters, {watch.kind_of(name, RULES)}]'
    return f"[{len(name)} letters]"


def walk(node, depth, out, is_item=False):
    if depth > 70 or len(out) > 6000:
        return
    try:
        role, a = node.get_role_name(), attrs(node)
        states = node.get_state_set()
        shows = states.contains(Atspi.StateType.SHOWING)
        n = node.get_child_count()
    except Exception:
        return
    xml = a.get("xml-roles", "")
    is_item = is_item or role in ("list item", "link", "article", "tree item") or a.get("tag") in ("li", "a", "article")
    more = " ".join(f"{k}={a[k]}" for k in ("tag", "xml-roles", "live", "container-live", "busy", "container-busy") if k in a)
    is_side = any(s in xml for s in SKIP) or a.get("tag") in ("nav", "aside")
    line = f"{'  ' * depth}{role} {label(node, role, is_item)} {{{more}}} @{size(node)}{'' if shows else ' hidden'}"
    out.append(line + (f" ({n} inside, left out)" if is_side else ""))
    if is_side:
        return
    # A long conversation needs no more than its newest part.
    first = max(0, n - 40)
    for i in range(first, n):
        try:
            child = node.get_child_at_index(i)
        except Exception:
            continue
        if child is not None:
            walk(child, depth + 1, out, is_item)


def claude():
    desktop = Atspi.get_desktop(0)
    found = []
    for i in range(desktop.get_child_count()):
        try:
            app = desktop.get_child_at_index(i)
            if app is None:
                continue
            words = app.get_name() or ""
            try:
                words += " " + open(f"/proc/{app.get_process_id()}/cmdline").read().split("\0")[0]
            except Exception:
                pass
            if "claude" in words.lower() and app.get_name() != "gnome-shell":
                found.append(app)
        except Exception:
            continue
    return found


def bar(done, total, words):
    full = int(30 * done / total)
    print(f"\r[{'#' * full}{'.' * (30 - full)}] {words:<44}", end="", flush=True)


def main():
    ask = lambda c: os.popen(c + " 2>/dev/null").read().strip()
    print("1. In Claude, open a NEW, empty chat and keep its window in view.")
    input("2. Come back here and press Enter. ")
    lines = [ask("gnome-shell --version"), "claude " + ask("dpkg-query -W -f='${Version}' claude-desktop"),
             ask("gsettings get org.gnome.desktop.interface toolkit-accessibility")]
    lines += [f"session {os.environ.get('XDG_SESSION_TYPE')}, desktop {os.environ.get('XDG_CURRENT_DESKTOP')}"]
    if lines[2] != "true":
        print("\nGNOME's accessibility switch is off, so Claude can't be read. Run install.sh, then restart the laptop.")
        sys.exit(1)
    apps, t0 = [], time.time()
    while time.time() - t0 < 30:
        apps = claude()
        if apps:
            probe = []
            for app in apps:
                walk(app, 0, probe)
            if any("entry" in l or "tag=button" in l for l in probe):
                break
        bar(time.time() - t0, 30, "Waiting for Claude's window")
        time.sleep(1)
    print()
    if not apps:
        names = [d.get_child_at_index(i) for d in [Atspi.get_desktop(0)] for i in range(d.get_child_count())]
        lines.append("Claude never showed up. Running: " + ", ".join(sorted({(n.get_name() or "?") for n in names if n})))
        print("I couldn't see Claude's window, but the file still helps.")
    else:
        print("3. Now send this in that chat:  search the web for one fun crab fact")
        print("4. While it answers, write a few lines in the message box and add a picture to it, without sending.")
    before, start, took = set(), time.time(), []
    # What Clawd himself makes of it, which is only kinds and numbers.
    rules, turn, clawd = watch.compile_rules(), watch.Turn(), None
    screens = {app.get_process_id(): watch.Screen(rules) for app in apps}
    while apps and time.time() - start < SECONDS:
        t, now = time.time(), []
        for app in claude():
            app.clear_cache()
            walk(app, 0, now)
        for pid, screen in screens.items():
            seen = watch.quiet(lambda: watch.look(screen, pid))
            if seen is not None:
                moved = turn.hear(seen, t)
                heard = json.dumps(watch.news(seen, turn, moved, t))
                if heard != clawd:
                    lines.append(f"=== {t - start:5.1f}s Clawd sees {heard}")
                    clawd = heard
                break
        took.append(time.time() - t)
        at = f"--- {time.time() - start:5.1f}s"
        if not before:
            lines += [at + " everything"] + now
        else:
            new = [l for l in now if l not in before]
            gone = [l for l in before if l not in set(now)]
            if new or gone:
                lines += [at + " changed"] + ["+ " + l.strip() for l in new[:60]] + ["- " + l.strip() for l in gone[:60]]
        before = set(now)
        bar(time.time() - start, SECONDS, "Watching, send your message now")
        time.sleep(0.7)
    if took:
        lines.append(f"looks {len(took)}, average {sum(took) / len(took):.2f}s, slowest {max(took):.2f}s")
    with open(OUT, "w") as f:
        f.write("\n".join(lines) + "\n")
    print(f"\nDone. Attach this file in the chat: {OUT}")


main()
