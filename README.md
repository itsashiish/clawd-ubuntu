# Clawd on the Chat box

A small Clawd who stands on the message box in the Chat section of the Claude desktop app on Ubuntu (GNOME 50, Wayland) and acts out what Claude is doing.

Fan-made, for personal use. The drawing and movement are [busy-clawd](https://github.com/samyin999/busy-clawd) by samyin999, unchanged, under the MIT licence (LICENSE-busy-clawd). Clawd and the Claude logo belong to Anthropic.

- **Install:** `bash install.sh`, then log out and in.
- **Remove:** `bash ~/.local/share/gnome-shell/extensions/clawd-chat@itsashiish/uninstall.sh`
- **Wardrobe:** right-click him. The gear has the switches and his size.
- **Something is off:** `python3 -I ~/.local/share/gnome-shell/extensions/clawd-chat@itsashiish/check.py` writes `clawd-check.txt` to the Desktop.

## What he does when

| Chat shows | Clawd |
| --- | --- |
| Your message goes out, Claude thinks | Thinks on his feet, and at his desk once work has begun |
| A web search, a file, code, an app or a command | That screen |
| Two steps or more in one answer | A mini for each, up to five. Each hops and leaves when its step is over |
| Research | All five minis, while he watches a bar for each |
| The answer is written | Types a page |
| It is finished | Two hops |
| Stopped, an error, no connection, out of messages | Waits at his desk, gives up, keeps trying, nightcap and cocoa |
| A menu opens where he stands, or you are in Code or Cowork | Hides |

## How it works

- `extension.js` draws him as part of Claude's own window.
- `watch.py` reads the window through the accessibility service, as a screen reader does. It prints only places, kinds and numbers, saves nothing and uses no network.
- `rules.json` has every word he goes by. If the app changes its wording, change it there.
- `clawd.js` is built from `src/engine.ts`, `src/brain.ts`, `src/figures.ts` and busy-clawd with `src/build.sh`.
- Outfits and switches are in `~/.config/clawd-chat/wardrobe.json`.
- `install.sh` turns on GNOME's `toolkit-accessibility` switch, without which the Claude app doesn't describe its window. `uninstall.sh` puts it back.
