/* Self-unregistering replacement for the retired /games/ legacy service worker.
 * Deletes only legacy klg-* caches and avoids touching ngsw:* caches.
 */
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith('klg-'))
          .map((key) => caches.delete(key))
      );
    } catch {
      /* ignore cache access failures */
    }
    try {
      await self.registration.unregister();
    } catch {
      /* ignore unregister failures */
    }
    try {
      const clients = await self.clients.matchAll({ type: 'window' });
      for (const client of clients) {
        if ('navigate' in client) {
          client.navigate('/kid-Learning-games/').catch(() => {});
        }
      }
    } catch {
      /* ignore client navigation failures */
    }
  })());
});
