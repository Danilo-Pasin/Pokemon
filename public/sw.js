/* Service worker do Catalogo Pokemon. Estrategias:
 * - navegacao: rede primeiro, cai para o cache e depois para /offline
 * - /_next/static: cache primeiro (arquivos imutaveis)
 * - imagens das cartas (TCGdex): stale-while-revalidate
 * - Supabase, /api e metodos != GET: nunca interceptados
 */
const VERSION = 'v1'
const STATIC_CACHE = `static-${VERSION}`
const PAGES_CACHE = `pages-${VERSION}`
const IMAGES_CACHE = `images-${VERSION}`
const KEEP = [STATIC_CACHE, PAGES_CACHE, IMAGES_CACHE]
const MAX_IMAGES = 400

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES_CACHE)
      .then((cache) => cache.addAll(['/offline']))
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  )
})

// A pagina pede para guardar as rotas principais (a 1a visita nao passa pelo SW)
self.addEventListener('message', (event) => {
  if (event.data?.type !== 'CACHE_URLS') return
  const urls = (event.data.urls || []).filter((u) => typeof u === 'string' && u.startsWith('/'))
  event.waitUntil(
    caches.open(PAGES_CACHE).then((cache) =>
      Promise.all(
        urls.map((u) =>
          fetch(u)
            .then((res) => (res.ok ? cache.put(u, res) : undefined))
            .catch(() => {})
        )
      )
    )
  )
})

async function trimCache(name, max) {
  const cache = await caches.open(name)
  const keys = await cache.keys()
  if (keys.length > max) await Promise.all(keys.slice(0, keys.length - max).map((k) => cache.delete(k)))
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (url.hostname.endsWith('supabase.co') || url.pathname.startsWith('/api/')) return

  // Paginas: rede primeiro
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(PAGES_CACHE).then((c) => c.put(request, copy))
          }
          return response
        })
        .catch(async () => (await caches.match(request)) || (await caches.match('/offline')))
    )
    return
  }

  // Arquivos estaticos imutaveis do Next
  if (url.origin === self.location.origin && url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone()
              caches.open(STATIC_CACHE).then((c) => c.put(request, copy))
            }
            return response
          })
      )
    )
    return
  }

  // Icones e demais arquivos do proprio site
  if (url.origin === self.location.origin && (url.pathname.startsWith('/icons/') || url.pathname === '/manifest.webmanifest')) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request)))
    return
  }

  // Imagens das cartas
  if (['assets.tcgdex.net', 'product-images.tcgplayer.com', 'images.pokemontcg.io', 'raw.githubusercontent.com'].includes(url.hostname)) {
    event.respondWith(
      caches.open(IMAGES_CACHE).then(async (cache) => {
        const hit = await cache.match(request)
        const network = fetch(request)
          .then((response) => {
            if (response.ok || response.type === 'opaque') {
              cache.put(request, response.clone()).then(() => trimCache(IMAGES_CACHE, MAX_IMAGES))
            }
            return response
          })
          .catch(() => hit)
        return hit || network
      })
    )
  }
})
