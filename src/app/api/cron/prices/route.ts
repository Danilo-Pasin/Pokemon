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

  const { data: cards, error } = await supabase
    .from('pokemon_cards')
    .select('id, tcgdex_id')
    .not('tcgdex_id', 'like', 'energy-%')

  if (error || !cards) {
    return Response.json({ error: error?.message ?? 'sem dados' }, { status: 500 })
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
          if (!price) continue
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
