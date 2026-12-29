// This site has no service worker. The website builder used before it left one in some visitors' browsers, which kept showing a saved copy of the old site.
// Browsers with that old one check this address for a newer version. This one deletes the saved copy, removes itself and opens the real page.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) await caches.delete(k);
  await self.clients.claim();
  const open = await self.clients.matchAll({ type: 'window' });
  await self.registration.unregister();
  await Promise.all(open.map(c => c.navigate(c.url).catch(() => {})));
})()));
