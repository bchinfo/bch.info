#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
# Unique output/cache prevents concurrent worktree checks clobbering each other.
check_dir=$(mktemp -d "${TMPDIR:-/tmp}/bch-info-check.XXXXXX")
trap 'rm -rf "$check_dir"' EXIT HUP INT TERM
sh scripts/hugo.sh --gc --minify --cacheDir "$check_dir/cache" --destination "$check_dir/site"
python3 scripts/check-site.py "$check_dir/site"
node --check assets/js/wallets.js
node --check assets/js/ecosystem.js
git diff --check
