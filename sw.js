// Offline: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata.
const CACHE = 'villa-pennichella';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/conferma.js', 'js/generatori.js', 'js/impostazioni.js', 'js/mazzo.js', 'js/pagine.js', 'js/prova.js', 'js/regole.js', 'js/stato.js', 'js/versione.js',
  'data/descrittori.json', 'data/eventi.json', 'data/faq.json', 'data/opzionali.json',
  'data/personaggi.json', 'data/pettegolezzi.json', 'data/ricovero.json', 'data/temi.json',
  'img/icona.svg', 'img/icona-192.png', 'img/icona-512.png',
  'img/carta-0.jpg', 'img/carta-1.jpg', 'img/carta-2.jpg', 'img/carta-3.jpg', 'img/carta-4.jpg', 'img/carta-5.jpg', 'img/carta-6.jpg', 'img/carta-7.jpg', 'img/carta-8.jpg', 'img/carta-9.jpg',
  'img/carta-10.jpg', 'img/carta-11.jpg', 'img/carta-12.jpg', 'img/carta-13.jpg', 'img/carta-14.jpg', 'img/carta-15.jpg', 'img/carta-16.jpg', 'img/carta-17.jpg', 'img/carta-18.jpg', 'img/carta-19.jpg',
  'img/carta-20.jpg', 'img/carta-21.jpg', 'img/carta-22.jpg', 'img/carta-23.jpg', 'img/carta-24.jpg', 'img/carta-25.jpg', 'img/carta-26.jpg', 'img/carta-27.jpg', 'img/carta-28.jpg', 'img/carta-29.jpg',
  'img/carta-30.jpg', 'img/carta-31.jpg', 'img/carta-32.jpg', 'img/carta-33.jpg', 'img/carta-34.jpg', 'img/carta-35.jpg', 'img/carta-36.jpg', 'img/carta-37.jpg', 'img/carta-38.jpg', 'img/carta-39.jpg',
  'img/seme-denari.png', 'img/seme-coppe.png', 'img/seme-bastoni.png', 'img/seme-spade.png',
  'img/avatar-1.jpg', 'img/avatar-2.jpg', 'img/avatar-3.jpg', 'img/avatar-4.jpg', 'img/avatar-5.jpg', 'img/avatar-6.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const risposta = await fetch(request);
      if (risposta.ok) e.waitUntil(cache.put(request, risposta.clone()));
      return risposta;
    } catch (errore) {
      const salvata = await cache.match(request, { ignoreSearch: true });
      if (salvata) return salvata;
      throw errore;
    }
  })());
});
