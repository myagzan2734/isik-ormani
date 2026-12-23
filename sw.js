// Pıtı'nın Işık Ormanı — çevrimdışı çalışma için service worker.
// Oyunu güncellediğinizde aşağıdaki sürüm numarasını bir artırın (v3 -> v4),
// böylece telefonlar yeni sürümü indirir.
const CACHE = 'isik-ormani-v10';

const CORE = [
  './', './index.html', './manifest.webmanifest', './css/style.css', './fonts/fonts.css',
  './fonts/baloo2-latin.woff2', './fonts/baloo2-latin-ext.woff2', './fonts/nunito-latin.woff2', './fonts/nunito-latin-ext.woff2',
  './js/content.js', './js/art.js', './js/game.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './icons/favicon-32.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Sayfanın kendisi: önce ağ (güncel sürüm), internet yoksa önbellek.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Diğer dosyalar: önce önbellek, yoksa ağdan alıp sakla.
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
