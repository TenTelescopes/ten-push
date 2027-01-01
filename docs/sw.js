// Offline cache for the browser/PWA build. The native (Capacitor) apps ship these files inside the app instead.
const CACHE = 'skyward-pushto-v308';
const FILES = ['./', 'index.html', 'css/app.css', 'js/main.js', 'js/model.js', 'js/astro.js', 'js/sensors.js', 'js/tests.js', 'js/check.js', 'js/assist.js', 'js/nightlog.js', 'js/compasslearn.js', 'js/eyecam.js', 'js/eyestack.js', 'js/webcam.js', 'js/whatshere.js', 'js/hlvis.js', 'data/here-sky.js', 'data/here-obj.js', 'data/here-move.js', 'data/here/con1.js', 'data/here/con2.js', 'data/here/con3.js', 'data/here/con4.js', 'data/here/zones.js', 'data/here/points.js', 'data/here/obj1.js', 'data/here/obj2.js', 'data/here/obj3.js', 'data/here/obj4.js', 'data/here/move.js', 'data/here/con5.js', 'data/here/con6.js', 'data/here/con7.js', 'data/here/con8.js', 'data/here/extra.js', 'data/here/h400.js', 'data/here/move2.js', 'data/here/obj5.js', 'data/here/obj6.js', 'data/here/points2.js', 'data/here/stories2.js', 'data/here/stories3.js', 'data/here/stories4.js', 'data/here/zones2.js', 'data/here/tonight.js', 'js/eyeview.js', 'js/theme.js', 'js/plan.js', 'js/vis.js', 'js/globulars.js', 'js/log.js', 'js/sound.js', 'data/blurbs.js', 'js/dome.js', 'js/horizon.js', 'js/places.js', 'js/marathon.js', 'js/locate.js', 'data/bounds.js', 'js/game.js', 'js/wixscores.js', 'js/ugc.js', 'vendor/qrcode.mjs', 'vendor/jsQR.js',
  'data/catalog.js', 'vendor/astronomy.mjs', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/ten-mark.png', 'js/camera.js', 'js/skycam.js', 'js/solve.js', 'js/solve-worker.js', 'js/skyglow.js', 'data/skyglow.bin', 'js/towns.js', 'data/towns.txt', 'js/transients.js', 'js/forecast.js', 'js/rdfart.js', 'img/finder-mount.png', 'img/secondary-screws.png', 'img/primary-knobs.jpg', 'privacy.html', 'img/fist/d0.png', 'img/fist/d1.png', 'img/fist/d2.png', 'img/fist/d3.png', 'img/fist/d4.png', 'img/fist/d5.png', 'img/fist/d6.png', 'img/fist/d7.png', 'img/fist/l0.png', 'img/fist/l1.png', 'img/fist/l2.png', 'img/fist/l3.png', 'img/fist/l4.png', 'img/fist/l5.png', 'img/fist/l6.png', 'img/fist/l7.png', 'img/fist/f0.png', 'img/fist/f1.png', 'img/fist/f2.png', 'img/fist/f3.png', 'img/fist/f4.png', 'img/fist/f5.png', 'img/fist/f6.png', 'img/fist/f7.png'];
// cache:'reload' bypasses the browser's HTTP cache, so a new version is never filled with stale files.
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// Network first: with signal you always get the newest version; offline (or after 3 s of weak signal) the saved copy.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;   // Wix API calls etc. go straight to the network
  e.respondWith((async () => {
    const cached = () => caches.match(e.request, { ignoreSearch: true });
    try {
      const net = fetch(e.request, { cache: 'no-cache' });
      const timeout = new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3000));
      const r = await Promise.race([net, timeout]);
      if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return r; }
      return (await cached()) || r;
    } catch (err) { return (await cached()) || Response.error(); }
  })());
});
