'use client'

import { useEffect } from 'react'

export function RegisterSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker
      .register('/sw.js', { scope: '/', updateViaCache: 'none' })
      .then(() => navigator.serviceWorker.ready)
      .then((reg) => {
        // Guarda as paginas principais para funcionar offline ja na primeira visita
        const here = window.location.pathname + window.location.search
        reg.active?.postMessage({ type: 'CACHE_URLS', urls: [...new Set(['/', '/pokedex', here])] })
      })
      .catch(() => {})
  }, [])
  return null
}
