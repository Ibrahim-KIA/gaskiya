// Keeps the checker working with no internet after the first visit.
const CACHE = 'gaskiya-v0.1.0';
const FILES = ['./', 'index.html', 'app.js', 'styles.css', 'icon.svg', 'manifest.webmanifest',
  'src/analyze.js', 'src/rules.js', 'src/domains.js', 'src/registry.js', 'src/bayes.js', 'src/redact.js', 'src/messages.js', 'src/model.js', 'src/report.js'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))));
self.addEventListener('fetch', (e) => e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request))));
