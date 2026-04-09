/**
 * Service Worker für Offline-Fähigkeit (GitHub Pages kompatibel).
 * WARUM Network-First? Vermeidet hardcoded Pfade die auf GitHub Pages
 * unter /repo-name/ liegen. Cacht dynamisch was geladen wird.
 */

const CACHE_NAME = 'tamagotchi-ai-v2';

self.addEventListener('install', () => {
  // Sofort aktivieren — kein Warten auf vorherigen SW
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  // Alte Caches aufräumen
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = event.request.url;

  // API-Calls NIEMALS cachen (DeepSeek, Anthropic etc.)
  if (url.includes('api.deepseek') || url.includes('api.anthropic')) {
    return;
  }

  // Google Fonts: Cache-First (ändert sich selten)
  if (url.includes('fonts.googleapis.com') || url.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(event.request).then((cached) =>
        cached || fetch(event.request).then((response) => {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
          return response;
        })
      )
    );
    return;
  }

  /**
   * Network-First für alles andere:
   * 1. Versuche Netzwerk → speichere Kopie im Cache
   * 2. Bei Fehler (offline) → nutze Cache-Version
   */
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (event.request.method === 'GET' && response.status === 200) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
