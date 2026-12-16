// Service worker: تثبيت كتطبيق + الإشعارات + تخزين ملفات الواجهة (JS/CSS/صور/خطوط) عشان التطبيق يفتح أسرع.
// بيانات الطلبات والأرقام (Supabase) عمرها ما بتتخزن. لو عايز تفرض تحديث الكل دلوقتي: غيّر VER (مثلا v2).
const VER = 'v1';
const CACHE = 'cf-static-' + VER;
const MAXN = 250;
let lastMsg = 0;

self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  try {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith('cf-static-') && k !== CACHE).map(k => caches.delete(k)));
  } catch (_) {}
  await self.clients.claim();
})()));

const sig = r => (r.headers.get('etag') || '') + '|' + (r.headers.get('last-modified') || '') + '|' + (r.headers.get('content-length') || '');

async function trim(cache) {
  try {
    const ks = await cache.keys();
    for (let i = 0; i < ks.length - MAXN; i++) await cache.delete(ks[i]);
  } catch (_) {}
}

function revalidate(req, cache, hit, cors) {
  const r2 = cors ? new Request(req.url, { mode: 'cors', credentials: 'omit' }) : new Request(req, { cache: 'no-cache' });
  return fetch(r2).then(async res => {
    if (res && res.status === 200) {
      if (hit && !cors) {
        const a = sig(hit), b = sig(res);
        if (a !== b && b !== '||' && Date.now() - lastMsg > 20000) {
          lastMsg = Date.now();
          const cs = await self.clients.matchAll({ type: 'window' });
          cs.forEach(c => c.postMessage({ t: 'cf-upd' }));
        }
      }
      await cache.put(req, res.clone());
      trim(cache);
    }
    return res;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const u = new URL(req.url);
  let mode = null;
  if (u.origin === self.location.origin) {
    if (u.pathname.startsWith('/api/')) return;
    if (['script', 'style', 'image', 'font'].includes(req.destination)) mode = 'swr';
  } else if (u.hostname === 'cdn.jsdelivr.net' && /@\d/.test(u.pathname)) mode = 'cors-first';
  else if (u.hostname === 'fonts.gstatic.com') mode = 'cors-first';
  else if (u.hostname === 'fonts.googleapis.com') mode = 'cors-swr';
  if (!mode) return;

  let done;
  e.waitUntil(new Promise(r => { done = r; }));
  e.respondWith((async () => {
    let bg = null;
    try {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req);
      const cors = mode !== 'swr';
      if (hit && mode === 'cors-first') return hit;
      if (hit) { bg = revalidate(req, cache, hit, cors).catch(() => {}); return hit; }
      return await revalidate(req, cache, null, cors);
    } catch (err) {
      return fetch(req);
    } finally {
      Promise.resolve(bg).then(done, done);
    }
  })());
});

// استقبال الإشعارات (Web Push) وعرضها بصوت الإشعارات الافتراضي للموبايل
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'CosmoFast', {
    body: d.body || '',
    icon: '/icon-192.png',
    tag: d.tag || 'kivra',
    renotify: true,
    vibrate: [200, 100, 200],
    data: { url: d.url || '/' }
  }));
});

// الضغط على الإشعار يفتح التطبيق
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
// فتح القسم الخاص بالإشعار
self.addEventListener('notificationclick', e => {
  const text = e.notification.title + ' ' + (e.notification.body || '');
  e.waitUntil((async () => {
    const box = await caches.open('cf-open');
    await box.put('/cf-open', new Response(JSON.stringify({ text, at: Date.now() })));
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    list.forEach(c => c.postMessage({ t: 'cf-open' }));
  })());
});
