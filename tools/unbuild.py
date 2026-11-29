"""Recreate the game's live (artifact) files from this repo's app build.

The app build (tools/build_app.py) only changes index.html in three ways: it swaps the Google Fonts
link for fonts.css, adds the PWA head block (manifest, icons, install styles) and adds the service
worker script. This script reverses those, and copies the other game files unchanged.

Usage:  python3 tools/unbuild.py [target_dir]     (default /home/claude/live)
Then edit the files in target_dir, publish them to the artifact, and run tools/build_app.py.
"""
import os, shutil, sys
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/live'
FILES = ['levels.js', 'menu.css', 'theme.css', 'city.js', 'city.css', 'three.min.js', 'rooms.js', 'chars.js',
         'cover-wide.jpg', 'cover-tall.jpg', 'cover-wide-night.jpg', 'cover-tall-night.jpg', 'share.jpg', 'share-night.jpg']
os.makedirs(OUT, exist_ok=True)
for f in FILES:
    shutil.copy(os.path.join(REPO, f), os.path.join(OUT, f))
h = open(os.path.join(REPO, 'index.html'), encoding='utf-8').read()
def un(a, b):
    global h
    assert h.count(b) == 1, 'unexpected app build: ' + b[:60]
    h = h.replace(b, a)
un('<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@600;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">',
   '<link rel="stylesheet" href="fonts.css">')
s = h.index('<link rel="manifest"'); e = h.index('</style>', s) + len('</style>')
h = h[:s - 1] + h[e:]
un('</body>', """<script>if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>
</body>""")
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(h)
print('live files ->', OUT)
