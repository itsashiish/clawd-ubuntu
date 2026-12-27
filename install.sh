#!/bin/bash
# Puts Clawd on the Chat box of the Claude desktop app. No sudo, no downloads. uninstall.sh takes everything back.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
UUID=clawd-chat@itsashiish
TO="$HOME/.local/share/gnome-shell/extensions/$UUID"
KEEP="${XDG_CONFIG_HOME:-$HOME/.config}/clawd-chat"
STEPS=5; DONE=0
bar() { DONE=$((DONE + 1)); local full=$((DONE * 30 / STEPS)); printf '\r[%s%s] %d/%d %-46s' "$(printf '#%.0s' $(seq 1 $full))" "$(printf '.%.0s' $(seq 1 $((31 - full))) | cut -c2-)" "$DONE" "$STEPS" "$1"; sleep 0.15; }
stop() { printf '\n\n%s\n' "$1"; exit 1; }

V="$(gnome-shell --version 2>/dev/null | grep -oE '[0-9]+' | head -1 || true)"
[ "$V" = 50 ] || stop "This is made for GNOME 50, and you have ${V:-none}. Nothing was changed. Please open an issue with that number."
bar "GNOME $V"
/usr/bin/python3 -I -c "import gi; gi.require_version('Atspi','2.0'); from gi.repository import Atspi" 2>/dev/null || stop "A part is missing. Run: sudo apt install -y python3-gi gir1.2-atspi-2.0   and then this again. Nothing was changed."
command -v gjs >/dev/null || stop "A part is missing. Run: sudo apt install -y gjs   and then this again. Nothing was changed."
bar "Everything it needs is there"

mkdir -p "$KEEP" "$(dirname "$TO")"
# Copied beside it first, so that a copy that fails leaves the old one as it was.
NEW="$TO.new"; mkdir -p "$NEW"; cp "$HERE"/extension/* "$HERE/uninstall.sh" "$NEW/"
IS_UPDATE=; if [ -d "$TO" ]; then IS_UPDATE=1; mv "$TO" "$KEEP/previous-version-$(date +%s)"; fi
# GNOME reads each file once until the next restart, so every version of him gets a folder of its own.
PART="$NEW/version-$(date +%s)"; mkdir -p "$PART"; cp "$NEW"/{main,clawd,settings}.js "$PART/"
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
if [ -e "${XDG_RUNTIME_DIR:-/run/user/$(id -u)}/clawd-chat-loader" ]; then
  gnome-extensions disable "$UUID"; sleep 1; gnome-extensions enable "$UUID"
  printf '\n\nDone, no restart needed. The new Clawd turns up on the message box within a few seconds.\n'
elif [ -n "$IS_UPDATE" ]; then
  printf '\n\nDone. Restart the laptop once, then open Claude. His outfits and settings are kept. Later updates need no restart.\n'
else
  printf '\n\nDone. Restart the laptop, then open Claude. Clawd turns up on the message box within a few seconds.\n'
fi
[ "$(gsettings get org.gnome.shell disable-user-extensions)" = false ] || echo "Your extensions are all switched off in the Extensions app. Switch them on there, or he won't show."
