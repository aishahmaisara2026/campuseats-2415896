const CACHE = 'campuseats-v1'
const APP_SHELL = ['/', '/index.html', '/manifest.webmanifest']

self.addEventListener('install', (event)=> {
    event.waitUntil(
        caches.open(CACHE).then(async (cache) => {
            await cache.addAll(APP_SHELL)
            const res = await fetch('/index.html', {cache: 'no-store'})
            const html = await res.text()
            const assets = [...new Set(html.match(/\/assets\/[^"'\s>]+/g) || [])]
            if (assets.length > 0) {
                await cache.addAll(assets)
            }
        })
    )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET, other-origin requests (cth, Firebase), and Firebase internal /__/ paths
  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/__/')
  ) {
    return
  }

  // Something that must be updated accordingly. e.g Pages(navigation): network first, fallback to cached index.html
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(CACHE).then((cache) => cache.put(request, copy))
          return response
        })
        .catch(() => caches.match('/index.html', { ignoreVary: true }))
    )
    return
  }

  // Things that rarely change: cache first, then network
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        const copy = response.clone()
        caches.open(CACHE).then((cache) => cache.put(request, copy))
        return response
      })
    })
  )
})