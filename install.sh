#!/bin/bash
# Puts Clawd on the Chat box of the Claude desktop app. No sudo, no downloads. uninstall.sh takes everything back.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UUID=clawd-chat@itsashiish
TO="$HOME/.local/share/gnome-shell/extensions/$UUID"
KEEP="${XDG_CONFIG_HOME:-$HOME/.config}/clawd-chat"
SHARE="${XDG_DATA_HOME:-$HOME/.local/share}"
APP=io.github.itsashiish.ClawdSetup.desktop
RUNS="${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/clawd-chat-loader"
STEPS=5; DONE=0
bar() { DONE=$((DONE + 1)); local full=$((DONE * 30 / STEPS)); printf '\r[%s%s] %d/%d %-46s' "$(printf '#%.0s' $(seq 1 $full))" "$(printf '.%.0s' $(seq 1 $((31 - full))) | cut -c2-)" "$DONE" "$STEPS" "$1"; sleep 0.15; }
stop() { printf '\n\n%s\n' "$1"; exit 1; }

V="$(gnome-shell --version 2>/dev/null | grep -oE '[0-9]+' | head -1 || true)"
case "$V" in 50|51) ;; *) stop "This is made for GNOME 50 and 51, and you have ${V:-none}. Nothing was changed. Please open an issue with that number." ;; esac
bar "GNOME $V"
/usr/bin/python3 -I -c "import gi; gi.require_version('Atspi','2.0'); from gi.repository import Atspi" 2>/dev/null || stop "A part is missing. Run: sudo apt install -y python3-gi gir1.2-atspi-2.0   and then this again. Nothing was changed."
command -v gjs >/dev/null || stop "A part is missing. Run: sudo apt install -y gjs   and then this again. Nothing was changed."
bar "Everything it needs is there"

mkdir -p "$KEEP" "$(dirname "$TO")"
# Copied beside it first, so that a copy that fails leaves the old one as it was.
NEW="$TO.new"; mkdir -p "$NEW"; cp -r "$HERE"/extension/* "$HERE/uninstall.sh" "$NEW/"
IS_UPDATE=; if [ -d "$TO" ]; then IS_UPDATE=1; mv "$TO" "$KEEP/previous-version-$(date +%s)"; fi
# Only the version before this one is kept.
{ ls -d "$KEEP"/previous-version-[0-9]* 2>/dev/null || true; } | sort -V | head -n -1 | while IFS= read -r OLD; do rm -rf "$OLD"; done
# GNOME reads each file once until the next restart, so every version of him gets a folder of its own.
PART="$NEW/version-$(date +%s)"; mkdir -p "$PART"; cp "$NEW"/{main,clawd,settings}.js "$PART/"
# The Clawd app, also for whoever installs from a terminal. The package brings its own, and this one only stands in for one that is older.
version() { sed -n 's/.*"version-name": *"\([0-9.]*\)".*/\1/p' "$1/metadata.json" 2>/dev/null || true; }
PACKED=; if [ -f "/usr/share/applications/$APP" ]; then PACKED="$(version /usr/share/clawd-ubuntu/extension)"; fi
if [ -f "$HERE/package/setup.js" ] && [ "$(printf '%s\n' "$PACKED" "$(version "$HERE/extension")" | sort -V | tail -1)" != "$PACKED" ]; then
  cp "$HERE/package/setup.js" "$NEW/"
  mkdir -p "$SHARE/applications" "$SHARE/icons/hicolor/scalable/apps"
  cp "$HERE/package/clawd-ubuntu.svg" "$SHARE/icons/hicolor/scalable/apps/"
  sed "s|^Exec=.*|Exec=gjs -m \"$TO/setup.js\"|" "$HERE/package/$APP" > "$SHARE/applications/$APP"
elif [ -n "$PACKED" ]; then
  rm -f "$SHARE/applications/$APP" "$SHARE/icons/hicolor/scalable/apps/clawd-ubuntu.svg"
fi
mv "$NEW" "$TO"
bar "Clawd is in place"

NOW="$(gsettings get org.gnome.desktop.interface toolkit-accessibility)"
# How it was the first time, so that uninstall.sh can put it back.
[ -f "$KEEP/accessibility-before" ] || echo "$NOW" > "$KEEP/accessibility-before"
gsettings set org.gnome.desktop.interface toolkit-accessibility true
bar "He can see Claude's window"

/usr/bin/python3 -I - "$UUID" <<'P'
import sys
from gi.repository import Gio
s, me = Gio.Settings.new("org.gnome.shell"), sys.argv[1]
on, off = s.get_strv("enabled-extensions"), s.get_strv("disabled-extensions")
if me not in on: s.set_strv("enabled-extensions", on + [me])
if me in off: s.set_strv("disabled-extensions", [x for x in off if x != me])
Gio.Settings.sync()
P
bar "Switched on"
# Put back after he was taken off, he needs no restart either: he is there by himself after a moment.
IS_BACK=; if [ ! -e "$RUNS" ]; then for _ in 1 2 3 4 5 6; do sleep 0.5; if [ -e "$RUNS" ]; then IS_BACK=1; break; fi; done; fi
if [ -n "$IS_BACK" ]; then
  printf '\n\nDone, no restart needed. Clawd turns up on the message box within a few seconds.\n'
elif [ -e "$RUNS" ]; then
  gnome-extensions disable "$UUID"; sleep 1; gnome-extensions enable "$UUID"
  # Until he is back, so that the Clawd app sees him there and doesn't ask for a restart.
  for _ in 1 2 3 4 5 6 7 8 9 10; do [ -e "$RUNS" ] && break; sleep 0.3; done
  printf '\n\nDone, no restart needed. The new Clawd turns up on the message box within a few seconds.\n'
elif [ -n "$IS_UPDATE" ]; then
  printf '\n\nDone. Restart the laptop once, then open Claude. His outfits and settings are kept. Later updates need no restart.\n'
else
  printf '\n\nDone. Restart the laptop, then open Claude. Clawd turns up on the message box within a few seconds.\n'
fi
[ "$(gsettings get org.gnome.shell disable-user-extensions)" = false ] || echo "Your extensions are all switched off in the Extensions app. Switch them on there, or he won't show."
