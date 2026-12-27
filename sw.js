// Garde tout le site sur l'appareil pour qu'il s'ouvre sans réseau. Changer VERSION à chaque mise à jour.
const VERSION = 'qg-7';
const FILES = ['./', 'index.html', 'style.css', 'manifest.webmanifest', 'ciqual.tsv', 'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
  ...['main', 'core', 'doux', 'nouveaux', 'echauffement', 'data', 'draw', 'ean', 'mots', 'store', 'ui', 'accueil', 'sport', 'player', 'repas', 'idees', 'questions', 'plan', 'pretes', 'niveau', 'plats', 'poids', 'profil'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith('qg-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
