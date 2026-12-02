#!/bin/sh
# Extract the pinned official macOS package locally; never run its installer.
set -eu
cd "$(dirname "$0")/.."
[ "$(uname -s)" = Darwin ] || { echo 'Install the Hugo version in netlify.toml for your OS.' >&2; exit 1; }
version=$(sed -n 's/.*HUGO_VERSION = "\([^"]*\)".*/\1/p' netlify.toml)
asset="hugo_${version}_darwin-universal.pkg"
tmpdir=$(mktemp -d)
trap 'rm -rf "$tmpdir"' EXIT HUP INT TERM
base="https://github.com/gohugoio/hugo/releases/download/v${version}"
curl -fL --retry 2 --max-time 180 "$base/$asset" -o "$tmpdir/$asset"
curl -fL --retry 2 --max-time 60 "$base/hugo_${version}_checksums.txt" -o "$tmpdir/checksums.txt"
expected=$(awk -v asset="$asset" '$2 == asset { print $1 }' "$tmpdir/checksums.txt")
actual=$(shasum -a 256 "$tmpdir/$asset" | awk '{print $1}')
[ -n "$expected" ] && [ "$actual" = "$expected" ] || { echo 'Checksum verification failed.' >&2; exit 1; }
pkgutil --expand-full "$tmpdir/$asset" "$tmpdir/expanded"
mkdir -p .tools
cp "$tmpdir/expanded/Payload/hugo" .tools/hugo
chmod +x .tools/hugo
sh scripts/hugo.sh version
