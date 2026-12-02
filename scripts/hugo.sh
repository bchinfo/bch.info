#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
version=$(sed -n 's/.*HUGO_VERSION = "\([^"]*\)".*/\1/p' netlify.toml)
if [ -x .tools/hugo ]; then
  binary=./.tools/hugo
elif command -v hugo >/dev/null 2>&1; then
  binary=hugo
else
  echo "Hugo $version is required. On macOS, run: sh scripts/setup-hugo.sh" >&2
  exit 1
fi
case "$($binary version)" in
  *"v$version "*|*"v$version+"*|*"v$version-"*) ;;
  *) echo "Use Hugo $version to match netlify.toml." >&2; exit 1 ;;
esac
exec "$binary" "$@"
