import { createSupabaseClient } from '@/lib/supabase'
import type { PokemonCard } from '@/lib/types'

// Compatibilidade: antes da coluna `quantidade`, usava-se apenas `status`.
const normalize = (c: PokemonCard): PokemonCard => ({
  ...c,
  quantidade: c.quantidade ?? (c.status === 'possue' ? 1 : 0),
})

export async function getCards(): Promise<{ cards: PokemonCard[]; error: string | null }> {
  const { data, error } = await createSupabaseClient()
    .from('pokemon_cards')
    .select('*')
    .order('numero_sequencial', { ascending: true })
  if (error) {
    // O Next interrompe o fetch ao fim do pre-render (PPR): esperado, nao e um erro real
    if (!error.message.includes('During prerendering')) console.error('Error fetching cards:', error)
    return { cards: [], error: error.message }
  }
  return { cards: ((data ?? []) as PokemonCard[]).map(normalize), error: null }
}

export async function getCardByNumber(numero: number) {
  const { cards, error } = await getCards()
  if (error) return { card: null, prev: null, next: null, error }
  const i = cards.findIndex((c) => c.numero_sequencial === numero)
  if (i === -1) return { card: null, prev: null, next: null, error: null }
  return { card: cards[i], prev: cards[i - 1] ?? null, next: cards[i + 1] ?? null, error: null }
}
