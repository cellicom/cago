// Offline: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata.
const CACHE = 'villa-pennichella';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/conferma.js', 'js/generatori.js', 'js/icona.js', 'js/impostazioni.js', 'js/mazzo.js', 'js/pagine.js', 'js/prova.js', 'js/regole.js', 'js/stato.js', 'js/versione.js',
  'data/descrittori.json', 'data/eventi.json', 'data/faq.json', 'data/opzionali.json',
  'data/personaggi.json', 'data/pettegolezzi.json', 'data/ricovero.json', 'data/temi.json',
  'img/icone/favicon-32.png', 'img/icone/apple-touch-icon.png', 'img/icone/icona-192.png', 'img/icone/icona-512.png', 'img/icone/maskable-512.png',
  'img/carte/carta-0.jpg', 'img/carte/carta-1.jpg', 'img/carte/carta-2.jpg', 'img/carte/carta-3.jpg', 'img/carte/carta-4.jpg', 'img/carte/carta-5.jpg', 'img/carte/carta-6.jpg', 'img/carte/carta-7.jpg', 'img/carte/carta-8.jpg', 'img/carte/carta-9.jpg',
  'img/carte/carta-10.jpg', 'img/carte/carta-11.jpg', 'img/carte/carta-12.jpg', 'img/carte/carta-13.jpg', 'img/carte/carta-14.jpg', 'img/carte/carta-15.jpg', 'img/carte/carta-16.jpg', 'img/carte/carta-17.jpg', 'img/carte/carta-18.jpg', 'img/carte/carta-19.jpg',
  'img/carte/carta-20.jpg', 'img/carte/carta-21.jpg', 'img/carte/carta-22.jpg', 'img/carte/carta-23.jpg', 'img/carte/carta-24.jpg', 'img/carte/carta-25.jpg', 'img/carte/carta-26.jpg', 'img/carte/carta-27.jpg', 'img/carte/carta-28.jpg', 'img/carte/carta-29.jpg',
  'img/carte/carta-30.jpg', 'img/carte/carta-31.jpg', 'img/carte/carta-32.jpg', 'img/carte/carta-33.jpg', 'img/carte/carta-34.jpg', 'img/carte/carta-35.jpg', 'img/carte/carta-36.jpg', 'img/carte/carta-37.jpg', 'img/carte/carta-38.jpg', 'img/carte/carta-39.jpg',
  'img/semi/seme-denari.png', 'img/semi/seme-coppe.png', 'img/semi/seme-bastoni.png', 'img/semi/seme-spade.png',
  'img/avatar/avatar-1.jpg', 'img/avatar/avatar-2.jpg', 'img/avatar/avatar-3.jpg', 'img/avatar/avatar-4.jpg', 'img/avatar/avatar-5.jpg', 'img/avatar/avatar-6.jpg',
  'img/avatar/avatar-7.jpg', 'img/avatar/avatar-8.jpg', 'img/avatar/avatar-9.jpg', 'img/avatar/avatar-10.jpg', 'img/avatar/avatar-11.jpg', 'img/avatar/avatar-12.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILE.map((f) => new Request(f, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Si chiede sempre al server se il file è cambiato: la cache del browser da sola tiene i vecchi.
      const risposta = await fetch(request, { cache: 'no-cache' });
      if (risposta.ok) e.waitUntil(cache.put(request, risposta.clone()));
      return risposta;
    } catch (errore) {
      const salvata = await cache.match(request, { ignoreSearch: true });
      if (salvata) return salvata;
      throw errore;
    }
  })());
});
