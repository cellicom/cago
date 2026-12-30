// Offline: prima la rete (così gli aggiornamenti arrivano subito), poi la copia salvata.
// Le immagini di carte e ritratti si salvano su richiesta dalle Impostazioni (js/immagini.js).
const CACHE = 'villa-pennichella';
const FILE = [
  './', 'index.html', 'manifest.webmanifest', 'css/app.css',
  'js/app.js', 'js/conferma.js', 'js/generatori.js', 'js/icona.js', 'js/immagini.js', 'js/impostazioni.js', 'js/mazzo.js', 'js/pagine.js', 'js/prova.js', 'js/regole.js', 'js/stato.js', 'js/tema.js', 'js/versione.js',
  'data/descrittori.json', 'data/eventi.json', 'data/faq.json', 'data/opzionali.json',
  'data/personaggi.json', 'data/pettegolezzi.json', 'data/ricovero.json', 'data/temi.json',
  'img/icone/favicon-32.png', 'img/icone/apple-touch-icon.png', 'img/icone/icona-192.png', 'img/icone/icona-512.png', 'img/icone/maskable-512.png',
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
