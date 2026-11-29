# Checks for The Boardroom

Headless Chrome (Playwright) against the live files served on http://localhost:8765, with WebGL via
SwiftShader (`--use-angle=swiftshader --enable-unsafe-swiftshader`). Screenshots go to /home/claude/tests.

- `run_all.sh [live_dir]` — starts the server and runs the main checks below.
- `reg.py` — night flyover → level starts, mini-map, back to map, list view, flyover off, reduced motion,
  3D blocked → list fallback, new strings in all five languages. ("mp pass screen: False" there is expected:
  its test data is not a real setup; `mp.py` is the real pass-and-play check.)
- `mp.py` — add a player, play, flyover, pass screen.  `ic.py` — mini-map icon and title open the city map.
- `share.py` — plays a level to the debrief, makes a challenge link, opens it as a friend.
- `menu.py` — compact map menu on phone, desktop and dark mode.  `rooms.py` — all eight rooms, both lights.
- `fly.py`, `det.py` — flyover frames and city detail.  `chars.py`, `av.py` — City/Classic characters, avatar creator.
- `shots.py` + `poses.json` — renders stills of the city with `City.shot()` (used for the icon and covers), to /home/claude/shots.

The local server can stop between turns; start it again inside the same command as the test.
