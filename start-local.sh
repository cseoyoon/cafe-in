#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
(cd server && npm ci)
(cd client && npm ci && npm run build)
(cd server && npm start) &
server_pid=$!
trap 'kill "$server_pid" 2>/dev/null || true' EXIT
(cd client && npm run dev)
