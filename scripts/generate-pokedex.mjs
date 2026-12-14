// Gera src/data/pokedex.json com os 1025 Pokemon (numero, nome em ingles) a partir da PokeAPI.
// A geracao e derivada do numero em src/lib/generations.ts.
import { writeFileSync } from 'node:fs'

async function getJson(url) {
  for (let i = 0; i < 6; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return await r.json()
    } catch {}
    await new Promise((r) => setTimeout(r, 600 * (i + 1)))
  }
  throw new Error('falhou: ' + url)
}

const list = await getJson('https://pokeapi.co/api/v2/pokemon-species?limit=2000')
const entries = list.results.map((r) => ({ id: Number(r.url.split('/').filter(Boolean).pop()), url: r.url }))
const out = new Array(entries.length)
let idx = 0
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (idx < entries.length) {
      const i = idx++
      const d = await getJson(entries[i].url)
      out[i] = { id: d.id, name: d.names.find((n) => n.language.name === 'en')?.name ?? d.name }
    }
  })
)
out.sort((a, b) => a.id - b.id)
writeFileSync('src/data/pokedex.json', JSON.stringify(out))
console.log(out.length, 'Pokemon', out[0], out[out.length - 1])
