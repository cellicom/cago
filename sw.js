// Offline: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata.
const CACHE = 'villa-pennichella';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/generatori.js', 'js/mazzo.js', 'js/pagine.js', 'js/prova.js', 'js/regole.js', 'js/stato.js', 'js/versione.js',
  'data/descrittori.json', 'data/eventi.json', 'data/faq.json', 'data/opzionali.json',
  'data/personaggi.json', 'data/pettegolezzi.json', 'data/ricovero.json', 'data/temi.json',
  'img/icona.svg', 'img/icona-192.png', 'img/icona-512.png',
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
