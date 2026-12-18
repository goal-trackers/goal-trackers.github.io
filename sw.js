/* Goal Trackers — service worker: membuat aplikasi bisa di-install & tampilan dasar tetap terbuka saat offline.
   Data (API Google Apps Script) TIDAK di-cache di sini; aplikasi sudah menyimpan snapshot data sendiri. */
const CACHE = 'gt-shell-v1.10.432';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
const IMG_CACHE = 'gt-img-v9';   // gambar jarang berubah: disimpan permanen, dibuka dari cache (instan)
const IMGS = ["img/ph/bonus.webp", "img/ph/dinar.webp", "img/ph/emas2.webp", "img/ph/furniture.webp", "img/ph/insta360.webp", "img/ph/kendaraan.webp", "img/ph/motor.webp", "img/ph/utang.webp", "img/ph/piutang.webp", "img/ph/liburan.webp", "img/ph/darurat3.webp", "img/ph/mobil.webp", "img/ph/inv-sr.webp?v=4", "img/ph/inv-st.webp?v=4", "img/ph/kopi.webp", "img/ph/liburan-des.webp", "img/ph/luar-negeri.webp", "img/ph/qurban.webp", "img/ph/sekolah2.webp", "img/ph/tanah.webp", "img/ph/umroh.webp"];
self.addEventListener('install', e => { e.waitUntil(Promise.all([caches.open(CACHE).then(c => c.addAll(SHELL)), caches.open(IMG_CACHE).then(c => c.addAll(IMGS).catch(() => {}))]).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== IMG_CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;   // API GAS & CDN: langsung ke jaringan
  // Gambar: cache dulu, jaringan bila belum ada
  if (/\/img\//.test(url.pathname)) { e.respondWith(caches.open(IMG_CACHE).then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) c.put(req, res.clone()); return res; })))); return; }
  // Halaman & penanda versi selalu diambil segar (lewati cache browser) supaya pembaruan langsung terasa
  const fresh = req.mode === 'navigate' || /\/(index\.html|version\.json)?$/.test(url.pathname) || url.pathname.endsWith('.html') || url.pathname.endsWith('version.json');
  e.respondWith(fetch(req, fresh ? { cache: 'no-store' } : undefined).then(res => {                                 // utamakan versi terbaru
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
});
