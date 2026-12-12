// ===== Service Worker for Push Notifications =====

// This worker only handles push notifications. It intentionally does NOT
// intercept fetch() requests.
//
// The previous version cached the root HTML document with a cache-first
// strategy. Because that HTML embeds build-specific asset URLs
// (/_next/static/css/<hash>.css), restarting or rebuilding the app left the
// page referencing stylesheets that no longer existed — so every restart
// appeared to "lose" all styles.

self.addEventListener('install', () => {
  // Activate this worker immediately instead of waiting for all tabs to close.
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    // Purge every cache left behind by the old cache-first worker.
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// ===== Push notifications =====
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = {};
  }

  const title = data.title || 'Nlit - No mind investment tracker';
  const options = {
    body: data.body || 'You have a new notification!',
    icon: data.icon || '/icons/icon-192.png',
    badge: data.badge || '/icons/icon-192.png',
    tag: data.tag || 'default',
    data: data.data || {},
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

// ===== Handle notification click =====
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  const data = event.notification.data || {};
  const urlToOpen = data.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window' }).then((clientList) => {
      // If a client is already open, focus it and navigate
      for (const client of clientList) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      // Otherwise, open a new window
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
