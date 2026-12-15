import { createServerClient } from '@supabase/ssr'
import { fetchCardPrice } from '@/lib/tcgdex'

// Atualiza os precos das cartas a partir do TCGdex. Chamada pelo Vercel Cron.
export const maxDuration = 60

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return Response.json({ error: 'unauthorized' }, { status: 401 })
  }

  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!serviceKey) {
    return Response.json({ error: 'SUPABASE_SERVICE_ROLE_KEY nao configurada' }, { status: 500 })
  }

  // Cliente com service role: ignora RLS. Usado so no servidor, nunca exposto ao navegador.
  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, {
    cookies: { getAll: () => [], setAll: () => {} },
  })

  // Com ~14 mil cartas nao cabe tudo em 60 s: atualiza sempre as cartas que eu tenho
  // e, em rodizio, um lote das demais (as com preco mais antigo primeiro).
  const ROTATION_BATCH = 150
  const [owned, rotation] = await Promise.all([
    supabase
      .from('pokemon_cards')
      .select('id, tcgdex_id')
      .gt('quantidade', 0)
      .not('tcgdex_id', 'like', 'energy-%'),
    supabase
      .from('pokemon_cards')
      .select('id, tcgdex_id')
      .eq('quantidade', 0)
      .not('tcgdex_id', 'is', null)
      .not('tcgdex_id', 'like', 'energy-%')
      .order('prices_updated_at', { ascending: true, nullsFirst: true })
      .limit(ROTATION_BATCH),
  ])
  const error = owned.error ?? rotation.error
  const cards = [...(owned.data ?? []), ...(rotation.data ?? [])]

  if (error) {
    return Response.json({ error: error.message }, { status: 500 })
  }

  let updated = 0
  let failed = 0
  const queue = [...cards]
  const now = new Date().toISOString()

  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (queue.length) {
        const card = queue.shift()!
        try {
          const price = await fetchCardPrice(card.tcgdex_id)
          if (!price) {
            // Sem preco na API: marca a data para a carta nao ficar presa no inicio do rodizio
            await supabase.from('pokemon_cards').update({ prices_updated_at: now }).eq('id', card.id)
            continue
          }
          const { error: upErr } = await supabase
            .from('pokemon_cards')
            .update({ price_eur: price.eur, price_usd: price.usd, prices_updated_at: now })
            .eq('id', card.id)
          if (upErr) throw upErr
          updated++
        } catch {
          failed++
        }
      }
    })
  )

  return Response.json({ total: cards.length, updated, failed })
}
