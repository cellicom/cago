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

let lentaFino = 0;

self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // Si chiede sempre al server se il file è cambiato: la cache del browser da sola tiene i vecchi.
    const rete = fetch(request, { cache: 'no-cache' });
    e.waitUntil(rete.then((r) => r.ok && cache.put(request, r.clone())).catch(() => {}));
    const salvata = await cache.match(request, { ignoreSearch: true });
    if (!salvata) return rete;
    // Con la rete lenta non si resta ad aspettare: dopo 3 secondi va la copia salvata.
    // I file seguenti, per mezzo minuto, non aspettano più: i 3 secondi non si sommano.
    const paziente = Date.now() > lentaFino;
    const attesa = new Promise((risolvi) => {
      const timer = setTimeout(() => {
        if (paziente) lentaFino = Date.now() + 30000;
        risolvi(salvata);
      }, paziente ? 3000 : 0);
      const ferma = () => clearTimeout(timer);
      rete.then(ferma, ferma);
    });
    return Promise.race([rete, attesa]).catch(() => salvata);
  })());
});
