# Clawd for Ubuntu

A small Clawd who stands on the message box in the Claude desktop app on Ubuntu and acts out what Claude is doing, in Chat and in Duet.

![Clawd on the message box, thinking, working and celebrating](docs/in-action.gif)

> ### This is samyin999's Clawd
> All of his drawing, movement, idles, arrivals and outfits come from **[busy-clawd](https://github.com/samyin999/busy-clawd) by [samyin999](https://github.com/samyin999)**, used unchanged under the MIT licence. The original lives in the Code section of the Claude app. This version puts him on Chat and Duet, on Ubuntu. If you like him, star [the original](https://github.com/samyin999/busy-clawd).
>
> Fan-made. Not made, endorsed or supported by Anthropic or by samyin999. Clawd and the Claude logo belong to Anthropic.

## What you need

- Ubuntu 26.04 with GNOME 50 on Wayland
- The Claude desktop app

## Install

```
git clone https://github.com/itsashiish/clawd-ubuntu.git && cd clawd-ubuntu && bash install.sh
```

Then **restart the laptop**. Logging out is not enough the first time. No sudo and no downloads.

- **Update:** `git pull && bash install.sh`, with no restart
- **Remove:** `bash uninstall.sh`

## What he does

| Claude | Clawd |
| --- | --- |
| Thinks | Thinks on his feet, or at his desk once work has begun |
| Searches, reads, writes code, runs a command | Has that on his screen |
| Does several steps at once | Brings a mini for each, up to five. A failed one shows a red cross |
| Researches | Brings all five minis and watches their progress |
| Writes the answer | Types a page |
| Finishes | Hops twice |
| Is stopped, offline or out of messages | Waits, keeps trying, or puts on a nightcap |
| Does nothing | Has 24 things to pass the time with, then falls asleep |

In Duet he follows the status line, such as *Thinking it through*, *Reading your memory* or *Working on your tasks*.

![Minis in Chat, and Clawd following Duet's status line](docs/chat-and-duet.png)

**Click him** and he waves. **Right-click him** for his wardrobe: hats, clothes, accessories, sets and teams, for him and all five minis. The gear there has his size and switches.

![The wardrobe window](docs/wardrobe.png)

<sub>These pictures were taken on a test copy of the app's layout.</sub>

## Privacy

To know what Claude is doing, he reads the Claude window through GNOME's accessibility service, as a screen reader does. Everything stays on your computer. He uses no network, and saves none of your chats. The only things he keeps are your outfits and switches, in `~/.config/clawd-chat/`.

`install.sh` changes two things: it adds the extension, and it turns on GNOME's `toolkit-accessibility` setting. `uninstall.sh` puts both back.

## If something is off

```
python3 -I ~/.local/share/gnome-shell/extensions/clawd-chat@itsashiish/check.py
```

It writes `clawd-check.txt` to your Desktop, which says what he can and can't see. Read it through before you share it in an issue.

An update to the Claude app can change its wording or layout. The words he goes by are all in `extension/rules.json`.

## How it's made

| Path | What's in it |
| --- | --- |
| `busy-clawd/` | samyin999's original files, unchanged |
| `src/` | `brain.ts` turns what Claude is doing into a scene, `engine.ts` and `figures.ts` run the original drawing code |
| `extension/watch.py` | Finds the message box and what Claude is doing |
| `extension/main.js` | Draws him as part of Claude's own window |
| `extension/wardrobe.js` | The wardrobe window |
| `extension/clawd.js` | Built from `busy-clawd/` and `src/`. Rebuild it with `src/build.sh`, which needs esbuild |

## Licence

[MIT](LICENSE), like the original. That doesn't cover the Clawd character or the Claude logo, which are Anthropic's.
