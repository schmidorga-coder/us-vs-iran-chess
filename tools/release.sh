#!/bin/bash
# usage: tools/release.sh <version> "<commit message>"  (changelog entry already added)
set -e;V=$1;cd "$(dirname "$0")/.."
# refuse to release over an existing tag, or with untracked files outside the known source paths
git rev-parse -q --verify "refs/tags/v$V" >/dev/null && { echo "tag v$V already exists"; exit 1; }
STRAY=$(git ls-files --others --exclude-standard | grep -Ev '^(src/|tools/|server/|assets/|test-[^/]*\.mjs$)' || true)
[ -n "$STRAY" ] && { echo "untracked files would be released; move them to scratch/ (ignored) or add them yourself:"; echo "$STRAY"; exit 1; }
node build-game.mjs >/dev/null
bash tools/build-installer.sh >/tmp/inst.log 2>&1 || { tail -5 /tmp/inst.log; exit 1; }
test -f dist/US-Iran-Chess-Setup-$V.exe
# earlier installers are kept in dist/ (set PRUNE=1 to delete them when disk is tight)
[ -n "$PRUNE" ] && for f in dist/US-Iran-Chess-Setup-*.exe; do [ "$f" = "dist/US-Iran-Chess-Setup-$V.exe" ] || rm -f "$f"; done
sed -i "0,/\"version\": *\"[^\"]*\"/s//\"version\": \"$V\"/" package.json server/package.json
python3 tools/pack-server.py >/dev/null 2>&1 || true
git add -u && git add src tools server $(git ls-files --others --exclude-standard -- 'test-*.mjs')
PRUNE=$PRUNE python3 tools/zip.py $V >/dev/null
git commit -qm "$2" && git tag v$V >/dev/null && ls -la dist | tail -3
