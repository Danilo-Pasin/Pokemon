// Baixa o catalogo completo em portugues do TCGdex para scripts/.cache (nao vai pro Git).
// Retomavel: reexecute o script e ele continua de onde parou.
//   node scripts/fetch-catalog.mjs
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const API = 'https://api.tcgdex.net/v2/pt'
const DIR = 'scripts/.cache'
const CARDS_FILE = `${DIR}/cards.jsonl`
const SETS_FILE = `${DIR}/sets.json`
mkdirSync(DIR, { recursive: true })

async function getJson(url, tries = 6) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url)
      if (r.ok) return await r.json()
      if (r.status === 404) return null
    } catch {}
    await new Promise((r) => setTimeout(r, 700 * (i + 1)))
  }
  throw new Error('falhou: ' + url)
}

function pickPrices(p) {
  const eur = p?.cardmarket?.trend ?? p?.cardmarket?.avg ?? null
  let usd = null
  for (const k of ['holofoil', 'normal', 'reverse-holofoil']) {
    const e = p?.tcgplayer?.[k]
    if (e && typeof e === 'object' && e.marketPrice != null) { usd = e.marketPrice; break }
  }
  return { eur, usd }
}

// 1) sets
const setList = await getJson(`${API}/sets`)
const sets = []
for (const s of setList) {
  const d = await getJson(`${API}/sets/${s.id}`)
  sets.push({
    id: d.id,
    nome: d.name,
    serie: d.serie?.name ?? null,
    lancamento: d.releaseDate ?? null,
    total: d.cardCount?.total ?? null,
    logo: d.logo ?? null,
    symbol: d.symbol ?? null,
  })
}
writeFileSync(SETS_FILE, JSON.stringify(sets))
console.log(sets.length, 'sets')

// 2) cartas (retomavel)
const all = await getJson(`${API}/cards`)
const done = new Set()
if (existsSync(CARDS_FILE)) {
  for (const line of readFileSync(CARDS_FILE, 'utf8').split('\n')) {
    if (line) done.add(JSON.parse(line).id)
  }
}
const queue = all.filter((c) => !done.has(c.id))
console.log(`${all.length} cartas no total, ${done.size} ja baixadas, ${queue.length} faltam`)

let n = 0
const started = Date.now()
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const c = queue.shift()
      const d = await getJson(`${API}/cards/${c.id}`)
      if (!d) continue
      const { eur, usd } = pickPrices(d.pricing)
      appendFileSync(
        CARDS_FILE,
        JSON.stringify({
          id: d.id,
          localId: d.localId,
          name: d.name,
          category: d.category ?? null,
          rarity: d.rarity ?? null,
          image: d.image ?? null,
          setId: d.set?.id ?? null,
          dexId: d.dexId ?? [],
          eur,
          usd,
        }) + '\n'
      )
      if (++n % 500 === 0) console.log(n, 'baixadas,', Math.round((Date.now() - started) / 1000), 's')
    }
  })
)
console.log('ok', n, 'novas')
