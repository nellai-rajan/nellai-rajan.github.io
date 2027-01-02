// keeps a copy of the game so it opens without the internet; when online the newest files are always used
const NAME = 'tapspin-1';
const FILES = ['./', 'index.html', 'farm.html', 'games.html', 'rice.html', 'book.html', 'how-to-play.html', 'tips.html', 'about.html', 'privacy.html',
  'anim.css', 'day.js', 'extras.js', 'prize.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...['', 'farm-', 'games-', 'rice-'].flatMap(p => ['english', 'tamil', 'hindi'].map(l => p + l + '.json'))];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)));
});
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(names => Promise.all(names.filter(n => n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // ads and other sites are left alone
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(response => {
    if (response.ok) { const copy = response.clone(); caches.open(NAME).then(c => c.put(url.pathname, copy)); }
    return response;
  }).catch(() => caches.match(url.pathname, { ignoreSearch: true }).then(kept => kept || Response.error())));
});
