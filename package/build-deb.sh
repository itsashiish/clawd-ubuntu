#!/bin/bash
# Makes clawd-ubuntu.deb next to this folder: the files, and the Clawd app that puts him on. It changes nothing by itself.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"; ROOT="$HERE/.."; T="$(mktemp -d)"; chmod 755 "$T"
V="$(python3 -c "import json;print(json.load(open('$ROOT/extension/metadata.json'))['version-name'])")"
D="$T/usr/share/clawd-ubuntu"; mkdir -p "$D/extension" "$T/DEBIAN" "$T/usr/share/applications" "$T/usr/share/icons/hicolor/scalable/apps" "$T/usr/share/doc/clawd-ubuntu"
find "$ROOT/extension" -maxdepth 1 -type f -exec install -m644 -t "$D/extension" {} +
mkdir -p "$D/extension/words"; install -m644 -t "$D/extension/words" "$ROOT"/extension/words/*.json
install -m755 "$ROOT/install.sh" "$ROOT/uninstall.sh" "$D/"; install -m644 "$HERE/setup.js" "$D/"
install -m644 "$HERE/io.github.itsashiish.ClawdSetup.desktop" "$T/usr/share/applications/"
install -m644 "$HERE/clawd-ubuntu.svg" "$T/usr/share/icons/hicolor/scalable/apps/"
install -m644 "$ROOT/LICENSE" "$T/usr/share/doc/clawd-ubuntu/copyright"
cat > "$T/DEBIAN/control" <<C
Package: clawd-ubuntu
Version: $V
Architecture: all
Maintainer: itsashiish <itsashiish@users.noreply.github.com>
Depends: gnome-shell (>= 50~), gjs, python3, python3-gi, gir1.2-atspi-2.0, gir1.2-gtk-4.0, gir1.2-adw-1
Section: gnome
Priority: optional
Homepage: https://github.com/itsashiish/clawd-ubuntu
Description: Clawd on the Claude desktop app's message box
 A small Clawd who stands on the message box in Chat and Duet and acts out
 what Claude is doing. Open the Clawd app after installing to put him on.
 Based on busy-clawd by samyin999 (MIT). Fan-made, not by Anthropic.
C
dpkg-deb --root-owner-group --build "$T" "$ROOT/clawd-ubuntu.deb"
