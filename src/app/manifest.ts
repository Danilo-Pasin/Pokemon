import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Coleção Pokémon TCG 30º Aniversário',
    short_name: 'Catálogo Pokémon',
    description: 'Catálogo da minha coleção Pokémon TCG 30º Aniversário: progresso, repetidas e preços.',
    lang: 'pt-BR',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#0b0b0f',
    theme_color: '#0b0b0f',
    categories: ['games', 'lifestyle'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'Pokédex', short_name: 'Pokédex', url: '/pokedex' },
      { name: 'Repetidos', short_name: 'Repetidos', url: '/?aba=repetidos' },
    ],
  }
}
