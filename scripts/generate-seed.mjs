// Gera supabase/setup_v2.sql a partir da API gratuita TCGdex (https://tcgdex.dev).
// Uso: node scripts/generate-seed.mjs
// Preserva a coluna `status` ao reexecutar o SQL (ON CONFLICT nao a atualiza).
import { writeFileSync } from 'node:fs'

const API = 'https://api.tcgdex.net/v2'
const SETS = [
  { id: '30th', origem: 'celebration' },
  { id: '30th-c', origem: 'classic_collection' },
]
const ENERGIES = [
  ['fire', 'Basic Fire Energy', 'Energia Básica de Fogo'],
  ['water', 'Basic Water Energy', 'Energia Básica de Água'],
  ['grass', 'Basic Grass Energy', 'Energia Básica de Grama'],
  ['lightning', 'Basic Lightning Energy', 'Energia Básica de Raio'],
  ['psychic', 'Basic Psychic Energy', 'Energia Básica Psíquica'],
  ['fighting', 'Basic Fighting Energy', 'Energia Básica de Luta'],
  ['darkness', 'Basic Darkness Energy', 'Energia Básica das Trevas'],
  ['metal', 'Basic Metal Energy', 'Energia Básica de Metal'],
]

// fetch com tentativas: a API as vezes derruba conexoes (ECONNRESET)
const fetchRetry = async (url, options, tries = 5) => {
  for (let n = 1; ; n++) {
    try {
      return await fetch(url, options)
    } catch (err) {
      if (n >= tries) throw err
      await new Promise((r) => setTimeout(r, 400 * n))
    }
  }
}

const getJson = async (url) => {
  const res = await fetchRetry(url)
  if (!res.ok) return null
  return res.json()
}

const sqlStr = (v) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`)
const sqlNum = (v) => (typeof v === 'number' && Number.isFinite(v) ? String(v) : 'NULL')

// Executa tarefas com concorrencia limitada
async function pool(items, limit, fn) {
  const out = new Array(items.length)
  let i = 0
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (i < items.length) {
        const idx = i++
        out[idx] = await fn(items[idx], idx)
      }
    })
  )
  return out
}

const sortLocal = (a, b) => {
  const na = /^\d+$/.test(a.localId)
  const nb = /^\d+$/.test(b.localId)
  if (na && nb) return Number(a.localId) - Number(b.localId)
  if (na) return -1
  if (nb) return 1
  return a.localId.localeCompare(b.localId)
}

function pickPrices(pricing) {
  const eur = pricing?.cardmarket?.trend ?? pricing?.cardmarket?.avg ?? null
  const tp = pricing?.tcgplayer
  let usd = null
  if (tp) {
    for (const k of ['holofoil', 'normal', 'reverse-holofoil']) {
      if (tp[k]?.marketPrice != null) {
        usd = tp[k].marketPrice
        break
      }
    }
  }
  return { eur, usd }
}

async function imageIfExists(base) {
  if (!base) return null
  const url = `${base}/high.webp`
  const res = await fetchRetry(url, { method: 'HEAD' })
  return res.ok ? url : null
}

const rows = []

for (const set of SETS) {
  const listing = await getJson(`${API}/en/sets/${set.id}`)
  const cards = [...listing.cards].sort(sortLocal)
  console.log(`${set.id}: ${cards.length} cartas`)
  const detailed = await pool(cards, 3, async (c) => {
    const [en, pt] = await Promise.all([
      getJson(`${API}/en/cards/${c.id}`),
      getJson(`${API}/pt/cards/${c.id}`),
    ])
    const image = await imageIfExists(en?.image ?? c.image)
    return { c, en, pt, image }
  })
  for (const { c, en, pt, image } of detailed) {
    const { eur, usd } = pickPrices(en?.pricing)
    const rarity = en?.rarity && en.rarity !== 'None' ? en.rarity : set.origem === 'classic_collection' ? 'Classic' : 'Unknown'
    rows.push({
      tcgdex_id: c.id,
      local_id: c.localId,
      nome_original: en?.name ?? c.name,
      nome_pt_br: pt?.name ?? null,
      raridade: rarity,
      set_origem: set.origem,
      image_url: image,
      dex_id: en?.dexId?.[0] ?? null,
      price_eur: eur,
      price_usd: usd,
    })
  }
}

for (const [slug, en, pt] of ENERGIES) {
  rows.push({
    tcgdex_id: `energy-${slug}`,
    local_id: slug,
    nome_original: en,
    nome_pt_br: pt,
    raridade: 'Energy',
    set_origem: 'energy',
    image_url: null,
    dex_id: null,
    price_eur: null,
    price_usd: null,
  })
}

const values = rows
  .map(
    (r, i) =>
      `(${i + 1}, ${sqlStr(r.tcgdex_id)}, ${sqlStr(r.local_id)}, ${sqlStr(r.nome_original)}, ${sqlStr(r.nome_pt_br)}, ${sqlStr(r.raridade)}, ${sqlStr(r.set_origem)}, ${sqlStr(r.image_url)}, ${sqlNum(r.dex_id)}, ${sqlNum(r.price_eur)}, ${sqlNum(r.price_usd)})`
  )
  .join(',\n')

const sql = `-- GERADO por scripts/generate-seed.mjs (fonte: TCGdex). Nao edite a mao.
-- Seguro para rodar varias vezes: nao altera a coluna "status".

ALTER TABLE public.pokemon_cards
  ADD COLUMN IF NOT EXISTS tcgdex_id TEXT,
  ADD COLUMN IF NOT EXISTS local_id TEXT,
  ADD COLUMN IF NOT EXISTS image_url TEXT,
  ADD COLUMN IF NOT EXISTS dex_id INTEGER,
  ADD COLUMN IF NOT EXISTS price_eur NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS price_usd NUMERIC(10,2),
  ADD COLUMN IF NOT EXISTS prices_updated_at TIMESTAMPTZ;

CREATE UNIQUE INDEX IF NOT EXISTS idx_pokemon_cards_tcgdex_id ON public.pokemon_cards (tcgdex_id);
CREATE INDEX IF NOT EXISTS idx_pokemon_cards_dex_id ON public.pokemon_cards (dex_id);

-- Remove as cartas de exemplo antigas (inventadas), que nao vieram da API
DELETE FROM public.pokemon_cards WHERE tcgdex_id IS NULL;

INSERT INTO public.pokemon_cards
  (numero_sequencial, tcgdex_id, local_id, nome_original, nome_pt_br, raridade, set_origem, image_url, dex_id, price_eur, price_usd)
VALUES
${values}
ON CONFLICT (tcgdex_id) DO UPDATE SET
  numero_sequencial = EXCLUDED.numero_sequencial,
  local_id = EXCLUDED.local_id,
  nome_original = EXCLUDED.nome_original,
  nome_pt_br = EXCLUDED.nome_pt_br,
  raridade = EXCLUDED.raridade,
  set_origem = EXCLUDED.set_origem,
  image_url = EXCLUDED.image_url,
  dex_id = EXCLUDED.dex_id,
  price_eur = EXCLUDED.price_eur,
  price_usd = EXCLUDED.price_usd,
  prices_updated_at = NOW(),
  updated_at = NOW();
`

writeFileSync('supabase/setup_v2.sql', sql)
console.log(`OK: ${rows.length} cartas -> supabase/setup_v2.sql`)
console.log(`Com imagem: ${rows.filter((r) => r.image_url).length}; com preco: ${rows.filter((r) => r.price_usd != null || r.price_eur != null).length}`)
