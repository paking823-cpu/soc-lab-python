#!/bin/bash
# Double-click to start SOC Lab on a Mac. Close this window to stop it.
cd "$(dirname "$0")" || exit 1

# Already running? Then just open it in the browser again.
for port in $(seq 8000 8019); do
  if curl -s --max-time 1 "http://127.0.0.1:$port/api/status" | grep -q '"key"'; then
    echo "SOC Lab is already running at http://127.0.0.1:$port/"
    open "http://127.0.0.1:$port/"
    exit 0
  fi
done

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 is not installed. Get it from https://www.python.org/downloads/"
  read -r -p "Press Return to close."
  exit 1
fi
exec python3 run_app.py
