#!/bin/sh
#
# build the web page served by `npm start`, pack it and install it
#
# usage: scripts/publish-docs.sh [target-directory]
#
# the target directory defaults to /Users/mark/public_hml/toad and must end in
# "toad" because its contents are replaced by the installation

set -eu

TARGET="${1:-/Users/mark/public_hml/toad}"

case "$TARGET" in
    */toad) ;;
    *) echo "target directory must end in 'toad': $TARGET" >&2; exit 1 ;;
esac

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

SITE=dist/docs-site
ARCHIVE=dist/toad-web.tar.gz

echo "==> generating highlighted sources"
node docs/highlight.cjs

echo "==> building"
rm -rf "$SITE"
npx vite build --config docs/vite.config.mjs
mv "$SITE/index.html" "$SITE/index.html"
cp -R docs/static "$SITE/static"

echo "==> packing"
rm -f "$ARCHIVE"
tar -czf "$ARCHIVE" -C "$SITE" .

echo "==> installing into $TARGET"
mkdir -p "$TARGET"
find "$TARGET" ! -name '.git*' -mindepth 1 -maxdepth 1 -exec rm -rf {} +
tar -xzf "$ARCHIVE" -C "$TARGET"

echo "==> done: $(find "$TARGET" -type f | wc -l | tr -d ' ') files in $TARGET"
