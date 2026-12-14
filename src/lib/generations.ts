export type Generation = {
  id: number
  label: string
  region: string
  from: number
  to: number
  /** Pokemon usado como icone do cartao (inicial da geracao) */
  icon: number
}

export const GENERATIONS: Generation[] = [
  { id: 1, label: 'Geração 1', region: 'Kanto', from: 1, to: 151, icon: 1 },
  { id: 2, label: 'Geração 2', region: 'Johto', from: 152, to: 251, icon: 152 },
  { id: 3, label: 'Geração 3', region: 'Hoenn', from: 252, to: 386, icon: 252 },
  { id: 4, label: 'Geração 4', region: 'Sinnoh', from: 387, to: 493, icon: 387 },
  { id: 5, label: 'Geração 5', region: 'Unova', from: 494, to: 649, icon: 495 },
  { id: 6, label: 'Geração 6', region: 'Kalos', from: 650, to: 721, icon: 650 },
  { id: 7, label: 'Geração 7', region: 'Alola', from: 722, to: 809, icon: 722 },
  { id: 8, label: 'Geração 8', region: 'Galar e Hisui', from: 810, to: 905, icon: 810 },
  { id: 9, label: 'Geração 9', region: 'Paldea', from: 906, to: 1025, icon: 906 },
]

export const artworkUrl = (dex: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${dex}.png`

export const spriteUrl = (dex: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${dex}.png`
