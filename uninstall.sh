#!/bin/bash
# Takes Clawd off again and puts the accessibility switch back as it was. Outfits stay unless you say --all.
set -euo pipefail
UUID=clawd-chat@itsashiish
TO="$HOME/.local/share/gnome-shell/extensions/$UUID"
KEEP="${XDG_CONFIG_HOME:-$HOME/.config}/clawd-chat"
gnome-extensions disable "$UUID" 2>/dev/null || true
/usr/bin/python3 -I - "$UUID" <<'P'
import sys
from gi.repository import Gio
s, me = Gio.Settings.new("org.gnome.shell"), sys.argv[1]
for key in ("enabled-extensions", "disabled-extensions"):
    s.set_strv(key, [x for x in s.get_strv(key) if x != me])
Gio.Settings.sync()
P
if [ -f "$KEEP/accessibility-before" ]; then
  gsettings set org.gnome.desktop.interface toolkit-accessibility "$(cat "$KEEP/accessibility-before")"
  rm -f "$KEEP/accessibility-before"
fi
rm -rf "$HOME/.local/share/gnome-shell/extensions/clawd-chat@itsashiish"
SHARE="${XDG_DATA_HOME:-$HOME/.local/share}"
rm -f "$SHARE/applications/io.github.itsashiish.ClawdSetup.desktop" "$SHARE/icons/hicolor/scalable/apps/clawd-ubuntu.svg"
if [ "${1:-}" = --all ]; then rm -rf "$HOME/.config/clawd-chat"; rm -f "$HOME/.cache/clawd-chat-arrival" "$HOME/.cache/clawd-chat-hello"; fi
echo "Clawd is gone, and the accessibility switch is back as it was."
