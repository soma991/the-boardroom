"""Build the installable (PWA) version of The Boardroom from the live artifact files.
Usage: python3 build_app.py   -> writes /home/claude/app and /home/claude/the-boardroom-app.zip
"""
import hashlib, json, os, shutil, zipfile

LIVE = '/home/claude/live'
APP = '/home/claude/app'
GAME = ['levels.js', 'menu.css', 'theme.css', 'city.js', 'city.css', 'three.min.js', 'rooms.js', 'chars.js', 'cover-wide.jpg', 'cover-tall.jpg', 'cover-wide-night.jpg', 'cover-tall-night.jpg', 'share.jpg', 'share-night.jpg']

for f in GAME:
    shutil.copy(os.path.join(LIVE, f), os.path.join(APP, f))

html = open(os.path.join(LIVE, 'index.html'), encoding='utf-8').read()

def rep(a, b):
    global html
    assert html.count(a) == 1, a
    html = html.replace(a, b)

# Local fonts instead of Google Fonts (works offline, no third-party requests)
rep('<link rel="preconnect" href="https://fonts.googleapis.com">\n', '')
rep('<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@600;800&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">',
    '<link rel="stylesheet" href="fonts.css">')
# App metadata
rep('<title>The Boardroom</title>', '''<title>The Boardroom</title>
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icons/favicon.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Boardroom">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="description" content="A business game about money, investing and negotiation, for solo play or the whole table.">
<style>body{padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}</style>''')
rep('</body>', '''<script>if('serviceWorker' in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))</script>
</body>''')
open(os.path.join(APP, 'index.html'), 'w', encoding='utf-8').write(html)

manifest = {
    "name": "The Boardroom",
    "short_name": "Boardroom",
    "description": "A business game about money, investing and negotiation, for solo play or the whole table.",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "orientation": "any",
    "background_color": "#140b2a",
    "theme_color": "#140b2a",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}
json.dump(manifest, open(os.path.join(APP, 'manifest.webmanifest'), 'w'), indent=1)

files = ['./', 'index.html', 'manifest.webmanifest', 'fonts.css'] + GAME
files += ['fonts/' + f for f in sorted(os.listdir(os.path.join(APP, 'fonts')))]
files += ['icons/' + f for f in sorted(os.listdir(os.path.join(APP, 'icons')))]
h = hashlib.sha256()
for f in files[1:]:
    h.update(open(os.path.join(APP, f), 'rb').read())
version = h.hexdigest()[:10]

sw = """/* The Boardroom offline cache. VERSION changes whenever any game file changes. */
const VERSION='br-%s';
const FILES=%s;
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const fresh=r.mode==='navigate'||/\\.(html|js|css|webmanifest)$/.test(new URL(r.url).pathname);
  if(fresh){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(k=>k.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
""" % (version, json.dumps(files))
open(os.path.join(APP, 'sw.js'), 'w').write(sw)

zp = '/home/claude/the-boardroom-app.zip'
if os.path.exists(zp):
    os.remove(zp)
with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, _, fs in os.walk(APP):
        for f in fs:
            p = os.path.join(root, f)
            z.write(p, os.path.join('the-boardroom', os.path.relpath(p, APP)))
print('built', version, len(files), 'files ->', zp)
