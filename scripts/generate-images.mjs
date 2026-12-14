// Gera supabase/imagens.sql com imagens para as cartas sem image_url do TCGdex.
// Cartas: imagem de produto do TCGplayer (id vem do TCGdex). Energias: pokemontcg.io (sve).
import { writeFileSync } from 'node:fs'

const ids = ['30th-B', '30th-G', '30th-R', ...Array.from({ length: 30 }, (_, i) => `30th-c-${String(i + 1).padStart(3, '0')}`)]
const energies = { fire: 2, water: 3, grass: 1, lightning: 4, psychic: 5, fighting: 6, darkness: 7, metal: 8 }

async function getJson(url) {
  for (let i = 0; i < 5; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return await r.json()
    } catch {}
    await new Promise((r) => setTimeout(r, 500 * (i + 1)))
  }
  return null
}

const lines = []
for (const id of ids) {
  const c = await getJson(`https://api.tcgdex.net/v2/en/cards/${id}`)
  const pid = c?.variants_detailed?.map((v) => v.thirdParty?.tcgplayer).find(Boolean)
  if (!pid) { console.warn('sem produto TCGplayer:', id); continue }
  lines.push(`update pokemon_cards set image_url = 'https://product-images.tcgplayer.com/${pid}.jpg' where tcgdex_id = '${id}' and image_url is null;`)
}
for (const [type, n] of Object.entries(energies)) {
  lines.push(`update pokemon_cards set image_url = 'https://images.pokemontcg.io/sve/${n}_hires.png' where tcgdex_id = 'energy-${type}' and image_url is null;`)
}
writeFileSync('supabase/imagens.sql', lines.join('\n') + '\n')
console.log(lines.length, 'updates gerados')
