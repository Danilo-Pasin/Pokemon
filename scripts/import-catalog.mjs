// Importa o catalogo (scripts/.cache, gerado por fetch-catalog.mjs) para o Supabase via REST.
// Usa a SUPABASE_SERVICE_ROLE_KEY do .env.local (nunca commitada).
//   node scripts/import-catalog.mjs            -> importa de verdade
//   node scripts/import-catalog.mjs --dry-run  -> so mostra o que faria
//
// Regras de seguranca:
//  - cartas que ja existem (casadas por tcgdex_id) so recebem set_id, categoria, dex_ids
//    e raridade traduzida; NUNCA quantidade, status, numero_sequencial ou image_url;
//  - cartas novas entram com quantidade 0 e numero_sequencial a partir de 1000.
import { readFileSync } from 'node:fs'

const DRY = process.argv.includes('--dry-run')

function loadEnv() {
  const env = {}
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
  }
  return env
}
const env = loadEnv()
const URL_BASE = env.NEXT_PUBLIC_SUPABASE_URL
const KEY = env.SUPABASE_SERVICE_ROLE_KEY || (DRY ? env.NEXT_PUBLIC_SUPABASE_ANON_KEY : undefined)
if (!URL_BASE || !KEY) {
  console.error('Faltam NEXT_PUBLIC_SUPABASE_URL e/ou SUPABASE_SERVICE_ROLE_KEY no .env.local')
  process.exit(1)
}
const headers = { apikey: KEY, Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' }

async function rest(path, { method = 'GET', body, prefer, retries = 4 } = {}) {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(`${URL_BASE}/rest/v1/${path}`, {
        method,
        headers: { ...headers, ...(prefer ? { Prefer: prefer } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      })
      if (res.ok) return method === 'GET' ? await res.json() : null
      const text = await res.text()
      if (res.status < 500 && res.status !== 429) throw new Error(`${res.status} ${path}: ${text}`)
    } catch (e) {
      if (i === retries - 1 || String(e.message).startsWith('4')) throw e
    }
    await new Promise((r) => setTimeout(r, 800 * (i + 1)))
  }
}

const sets = JSON.parse(readFileSync('scripts/.cache/sets.json', 'utf8'))
const cards = readFileSync('scripts/.cache/cards.jsonl', 'utf8')
  .split('\n')
  .filter(Boolean)
  .map((l) => JSON.parse(l))
console.log(`${sets.length} sets, ${cards.length} cartas no cache`)

const normRarity = (r) => (!r || r === 'None' ? null : r)
const imageOf = (c) => (c.image ? `${c.image}/high.webp` : null)

// 1) sets
if (!DRY) {
  for (let i = 0; i < sets.length; i += 100) {
    await rest('sets?on_conflict=id', {
      method: 'POST',
      prefer: 'resolution=merge-duplicates,return=minimal',
      body: sets.slice(i, i + 100).map((s) => ({
        id: s.id,
        nome: s.nome,
        serie: s.serie,
        lancamento: s.lancamento,
        total: s.total,
        logo_url: s.logo ? `${s.logo}.webp` : null,
        symbol_url: s.symbol ? `${s.symbol}.webp` : null,
      })),
    })
  }
  console.log('sets ok')
}

// 2) cartas ja existentes
const existing = []
for (let from = 0; ; from += 1000) {
  const page = await rest(`pokemon_cards?select=tcgdex_id,numero_sequencial&order=numero_sequencial&offset=${from}&limit=1000`)
  existing.push(...page)
  if (page.length < 1000) break
}
const existingIds = new Set(existing.map((e) => e.tcgdex_id))
const maxSeq = Math.max(0, ...existing.map((e) => e.numero_sequencial))
console.log(`${existing.length} cartas ja no banco (maior numero ${maxSeq})`)

const byId = new Map(cards.map((c) => [c.id, c]))
const toUpdate = existing.map((e) => byId.get(e.tcgdex_id)).filter(Boolean)
console.log(`${toUpdate.length} cartas existentes serao complementadas`)
if (!DRY) {
  const queue = [...toUpdate]
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (queue.length) {
        const c = queue.shift()
        const patch = { set_id: c.setId, categoria: c.category, dex_ids: c.dexId.length ? c.dexId : null }
        const r = normRarity(c.rarity)
        if (r) patch.raridade = r
        await rest(`pokemon_cards?tcgdex_id=eq.${encodeURIComponent(c.id)}`, { method: 'PATCH', body: patch, prefer: 'return=minimal' })
      }
    })
  )
  console.log('existentes ok')
}

// 3) cartas novas
const startSeq = Math.max(1000, maxSeq + 1)
const fresh = cards.filter((c) => !existingIds.has(c.id))
const now = new Date().toISOString()
const rows = fresh.map((c, i) => ({
  numero_sequencial: startSeq + i,
  tcgdex_id: c.id,
  local_id: c.localId,
  nome_original: c.name,
  nome_pt_br: c.name,
  raridade: normRarity(c.rarity) ?? 'Sem raridade',
  set_origem: c.setId ?? 'desconhecido',
  set_id: c.setId,
  categoria: c.category,
  image_url: imageOf(c),
  dex_id: c.dexId[0] ?? null,
  dex_ids: c.dexId.length ? c.dexId : null,
  price_eur: c.eur,
  price_usd: c.usd,
  prices_updated_at: c.eur != null || c.usd != null ? now : null,
  idioma: 'pt',
}))
console.log(`${rows.length} cartas novas (numeros ${startSeq}..${startSeq + rows.length - 1})`)
if (!DRY) {
  for (let i = 0; i < rows.length; i += 500) {
    await rest('pokemon_cards?on_conflict=tcgdex_id', {
      method: 'POST',
      prefer: 'resolution=ignore-duplicates,return=minimal',
      body: rows.slice(i, i + 500),
    })
    console.log(`  ${Math.min(i + 500, rows.length)}/${rows.length}`)
  }
  console.log('novas ok')
}
console.log(DRY ? 'dry-run concluido (nada foi gravado)' : 'importacao concluida')
