// Grava a foto de hoje do valor da colecao em colecao_historico (mesma conta do cron).
// Uso: node scripts/snapshot-collection.mjs   (precisa de SUPABASE_SERVICE_ROLE_KEY no .env.local)
import { readFileSync } from 'node:fs'

const env = {}
for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
  if (m) env[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
}
const base = env.NEXT_PUBLIC_SUPABASE_URL
const key = env.SUPABASE_SERVICE_ROLE_KEY
if (!base || !key) throw new Error('Faltam NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY no .env.local')
const h = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }

const fxRes = await (await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL')).json()
const usd = Number(fxRes.USDBRL.bid)
const eur = Number(fxRes.EURBRL.bid)

const res = await fetch(`${base}/rest/v1/pokemon_cards?select=quantidade,price_usd,price_eur&quantidade=gt.0&limit=1000`, { headers: h })
if (!res.ok) throw new Error(await res.text())
const rows = await res.json()
const valor = rows.reduce((s, c) => s + (c.price_usd != null ? c.price_usd * usd : c.price_eur != null ? c.price_eur * eur : 0) * c.quantidade, 0)
const dia = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())

const up = await fetch(`${base}/rest/v1/colecao_historico?on_conflict=dia`, {
  method: 'POST',
  headers: { ...h, Prefer: 'resolution=merge-duplicates,return=minimal' },
  body: JSON.stringify({
    dia,
    valor_brl: Math.round(valor * 100) / 100,
    cartas: rows.length,
    copias: rows.reduce((s, c) => s + c.quantidade, 0),
    cambio_usd_brl: usd,
  }),
})
if (!up.ok) throw new Error(await up.text())
console.log(`registro de ${dia}: R$ ${valor.toFixed(2)} (${rows.length} cartas)`)
