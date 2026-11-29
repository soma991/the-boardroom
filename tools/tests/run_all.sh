#!/bin/sh
# Serve the live files and run the main checks. Needs: pip install playwright (Chrome at /usr/bin/google-chrome).
# Screenshots go to /home/claude/tests (created if missing).
LIVE=${1:-/home/claude/live}
mkdir -p /home/claude/tests /home/claude/shots
cd "$LIVE" && (python3 -m http.server 8765 >/dev/null 2>&1 &) ; sleep 1
cd "$(dirname "$0")"
for t in reg mp ic share menu; do echo "== $t"; python3 $t.py 2>&1 | grep -v "agent-proxy\|google.com\|Allowed domains\|Use the Read\|While this"; done
