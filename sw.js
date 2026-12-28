/* Mode hors ligne des CM' en Jeux 2027.
   En ligne : on sert toujours la dernière version publiée (sans attendre le cache du navigateur), et on en garde une copie.
   Hors ligne : on sert la dernière copie gardée. Rien à modifier ici lors d'une mise à jour. */
const CACHE = 'cmj2027';
const FICHIERS = ['./', 'index.html', 'style.css', 'donnees.js', 'brassage.js', 'app.js', 'manifest.webmanifest', 'logo.png', 'logo-lfh.png', 'logo-aefe.png', 'amphitheatre.jpg', 'regles-pri-pri.pdf', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(noms => Promise.all(noms.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(rep => {
      if (rep.ok) { const copie = rep.clone(); caches.open(CACHE).then(c => c.put(req, copie)); }
      return rep;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
