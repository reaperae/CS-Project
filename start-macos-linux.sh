#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"
echo "Control Lab is starting at http://localhost:8000"
echo "Keep this terminal open. Press Ctrl+C to stop the server."
python3 -m http.server 8000 --bind 127.0.0.1
