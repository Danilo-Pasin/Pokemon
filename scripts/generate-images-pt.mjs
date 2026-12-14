// Gera supabase/imagens_pt.sql: troca image_url pela versao em portugues (TCGdex "pt")
// e preenche nome_pt_br. Guarda a URL anterior em image_url_en. Cartas sem versao pt ficam como estao.
import { writeFileSync } from 'node:fs'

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
async function exists(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { method: 'HEAD' })
      return r.ok
    } catch {}
  }
  return false
}
const esc = (s) => s.replace(/'/g, "''")

const set = await getJson('https://api.tcgdex.net/v2/pt/sets/30th')
if (!set) throw new Error('nao consegui ler o set pt')

const cards = set.cards.filter((c) => /^\d+$/.test(c.localId) && c.image)
const out = [
  '-- Imagens e nomes em portugues (gerado por scripts/generate-images-pt.mjs)',
  'alter table pokemon_cards add column if not exists image_url_en text;',
  'update pokemon_cards set image_url_en = image_url where image_url_en is null;',
]
let ok = 0
const queue = [...cards]
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const c = queue.shift()
      const url = `${c.image}/high.webp`
      if (!(await exists(url))) { console.warn('sem imagem pt:', c.id); continue }
      out.push(
        `update pokemon_cards set image_url = '${url}', nome_pt_br = '${esc(c.name)}' where tcgdex_id = '${c.id}';`
      )
      ok++
    }
  })
)
writeFileSync('supabase/imagens_pt.sql', out.join('\n') + '\n')
console.log(`${ok} de ${cards.length} cartas com imagem pt`)
