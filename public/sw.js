/*
 * Kill switch for the old Gatsby site's service worker.
 *
 * The previous version of serhatakkus.com used gatsby-plugin-offline, which
 * installed a service worker at /sw.js in every visitor's browser. That worker
 * serves its own cached copy of the old site before the network is reached, so
 * returning visitors kept seeing the old site after the redesign.
 *
 * Browsers check /sw.js for a new version on their own. When they find this
 * file, it replaces the old worker, deletes everything it cached, unregisters
 * itself and reloads any open tabs, which then load the current site from the
 * network. The new site never registers a service worker, so nothing brings it
 * back.
 *
 * Keep this file for a year or so (until the end of 2027) so that occasional
 * visitors get cleaned up too; after that it can be deleted.
 */

self.addEventListener("install", () => {
  // Take over from the old worker immediately instead of waiting for its tabs to close.
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.map((key) => caches.delete(key)));

      await self.registration.unregister();

      const windows = await self.clients.matchAll({ type: "window" });
      for (const client of windows) {
        client.navigate(client.url);
      }
    })(),
  );
});
