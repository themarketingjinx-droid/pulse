// public/sw.js — Service Worker for push notifications

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Handle push notifications
self.addEventListener('push', e => {
  if (!e.data) return;
  let data = {};
  try { data = e.data.json(); } catch { data = { title: 'Pulse', body: e.data.text() }; }

  e.waitUntil(
    self.registration.showNotification(data.title || 'Pulse News', {
      body: data.body || '',
      icon: '/icon-192.png',
      badge: '/badge-72.png',
      tag: data.tag || 'pulse-news',
      data: { url: data.url || '/' },
      actions: [
        { action: 'open',    title: 'Read Article' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
      requireInteraction: false,
      silent: false,
    })
  );
});

// Click opens the article URL
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'dismiss') return;
  const url = e.notification.data?.url || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then(clients => {
      for (const c of clients) {
        if (c.url === url && 'focus' in c) return c.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow(url);
    })
  );
});
