/* The Boardroom offline cache. VERSION changes whenever any game file changes. */
const VERSION='br-a1c0967766';
const FILES=["./", "index.html", "manifest.webmanifest", "fonts.css", "levels.js", "menu.css", "theme.css", "city.js", "city.css", "three.min.js", "rooms.js", "chars.js", "cover-wide.jpg", "cover-tall.jpg", "cover-wide-night.jpg", "cover-tall-night.jpg", "share.jpg", "share-night.jpg", "fonts/inter-latin-400-normal.woff2", "fonts/inter-latin-500-normal.woff2", "fonts/inter-latin-600-normal.woff2", "fonts/inter-latin-700-normal.woff2", "fonts/inter-latin-ext-400-normal.woff2", "fonts/inter-latin-ext-500-normal.woff2", "fonts/inter-latin-ext-600-normal.woff2", "fonts/inter-latin-ext-700-normal.woff2", "fonts/manrope-latin-600-normal.woff2", "fonts/manrope-latin-800-normal.woff2", "fonts/manrope-latin-ext-600-normal.woff2", "fonts/manrope-latin-ext-800-normal.woff2", "icons/apple-touch-icon.png", "icons/favicon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  const fresh=r.mode==='navigate'||/\.(html|js|css|webmanifest)$/.test(new URL(r.url).pathname);
  if(fresh){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(VERSION).then(k=>k.put(r,c));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./'))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
