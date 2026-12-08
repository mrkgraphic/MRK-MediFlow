// ---------------------------------------------------------------------------
// MRK MediFlow — Service Worker (Phase 6: Offline PWA)
// App-shell precache + runtime caching so the pharmacy keeps working offline.
// Update strategy: skipWaiting + clients.claim; new versions take over on
// the next load. Register from src/main.tsx (production builds only).
// ---------------------------------------------------------------------------
const CACHE_PREFIX = 'mrk-mediflow'
const CACHE_VERSION = 'v1'
const APP_SHELL_CACHE = `${CACHE_PREFIX}-shell-${CACHE_VERSION}`
const RUNTIME_CACHE = `${CACHE_PREFIX}-runtime-${CACHE_VERSION}`

const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/mediflow-mark.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
]

// Install: cache the app shell so the UI loads fully offline.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(APP_SHELL_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

// Activate: remove old caches and take control of open pages.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) && k !== APP_SHELL_CACHE && k !== RUNTIME_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

// Runtime: stale-while-revalidate for assets, network-first for navigation.
async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME_CACHE)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((response) => {
      if (response && (response.ok || response.type === 'opaque')) {
        cache.put(request, response.clone())
      }
      return response
    })
    .catch(() => cached)
  return cached || network
}

async function networkFirst(request) {
  const cache = await caches.open(RUNTIME_CACHE)
  try {
    const response = await fetch(request)
    if (response && response.ok) {
      cache.put(request, response.clone())
    }
    return response
  } catch {
    const cached = await cache.match(request)
    if (cached) return cached
    // Offline fallback to the cached app shell.
    const shell = await caches.match('/index.html')
    if (shell) return shell
    return new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } })
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // App navigation requests: network-first with shell fallback.
  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request))
    return
  }

  // Same-origin static assets: stale-while-revalidate.
  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(request))
    return
  }

  // Google fonts: cache-first (opaque responses are fine).
  if (
    url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com'
  ) {
    event.respondWith(staleWhileRevalidate(request))
  }
})

// Allow the page to trigger a fast activation on update.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
