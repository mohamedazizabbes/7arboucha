/*
 * Service worker: makes Harboucha installable on a phone and lets it open without a connection.
 * It caches only the app's own code, icons and fonts. Never patient data, and never the speech
 * (/asr) or record OCR (/ocr) requests: those always go to the network.
 */
const CACHE = 'harboucha-v2'
const SHELL = ['/', '/manifest.webmanifest', '/favicon.svg', '/icons/icon-192.png', '/icons/icon-512.png']
const FONTS = ['https://fonts.googleapis.com', 'https://fonts.gstatic.com']

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function cacheFirst(req) {
  const hit = await caches.match(req)
  if (hit) return hit
  const res = await fetch(req)
  if (res.ok || res.type === 'opaque') (await caches.open(CACHE)).put(req, res.clone())
  return res
}

async function networkFirst(req) {
  try {
    const res = await fetch(req, { cache: 'no-store' })
    if (res.ok) (await caches.open(CACHE)).put('/', res.clone())
    return res
  } catch {
    return (await caches.match('/')) ?? Response.error()
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  const own = url.origin === self.location.origin
  if (own && (url.pathname.startsWith('/asr') || url.pathname.startsWith('/ocr'))) return
  // The pitch deck and its PDF are separate documents: never cache them as the app shell.
  if (own && (url.pathname === '/pitch.html' || url.pathname.endsWith('.pdf'))) return
  if (req.mode === 'navigate') return e.respondWith(networkFirst(req))
  if ((own && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/icons/'))) || FONTS.includes(url.origin))
    return e.respondWith(cacheFirst(req))
})

// A tap on a reminder opens the app, or brings it to the front.
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((all) => (all[0] ? all[0].focus() : self.clients.openWindow('/'))),
  )
})
