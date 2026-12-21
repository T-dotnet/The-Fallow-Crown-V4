#!/bin/bash
set -eu
cd "$(dirname "$0")/../.."
dest="$HOME/Library/Application Support/The Fallow Crown 3d"
label=local.fallowcrown.game3d
plist="$HOME/Library/LaunchAgents/$label.plist"
domain="gui/$(id -u)"
test -f dist/v3/index.html
mkdir -p "$dest/dist" "$HOME/Library/LaunchAgents"
rsync -a dist/ "$dest/dist/"
cp tools/offline/serve.py "$dest/"
/usr/bin/python3 - "$dest" "$label" "$plist" <<'PY'
import pathlib, plistlib, sys
root, label, plist = sys.argv[1:]
gallery = pathlib.Path(root, 'dist/screens/index.html')
gallery.write_text(gallery.read_text().replace('https://fallow-crown-cinema.lagpostadi.chatgpt.site/', '/screens/'))
pathlib.Path(plist).write_bytes(plistlib.dumps(dict(Label=label, RunAtLoad=True, KeepAlive=True,
    ProgramArguments=['/usr/bin/python3', '-B', root + '/serve.py'], WorkingDirectory=root)))
PY
plutil -lint "$plist"
if launchctl print "$domain/$label" >/dev/null 2>&1; then
    launchctl bootout "$domain/$label"
fi
launchctl bootstrap "$domain" "$plist"
