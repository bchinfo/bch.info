#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
# Loopback only; use a separate port for each concurrently running worktree.
exec sh scripts/hugo.sh server --bind 127.0.0.1 --port "${PORT:-1313}" --baseURL "http://localhost:${PORT:-1313}/" "$@"
