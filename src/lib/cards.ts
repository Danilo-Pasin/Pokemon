import { createSupabaseClient } from '@/lib/supabase'
import type { CardSet, DexSummary, PokemonCard } from '@/lib/types'

// Compatibilidade: antes da coluna `quantidade`, usava-se apenas `status`.
const normalize = (c: PokemonCard): PokemonCard => ({
  ...c,
  quantidade: c.quantidade ?? (c.status === 'possue' ? 1 : 0),
})

// O PostgREST devolve no maximo 1000 linhas por pedido: busca em paginas.
const PAGE = 1000
async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>) {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build(from, from + PAGE - 1)
    if (error) return { rows: [] as T[], error: error.message }
    rows.push(...(data ?? []))
    if (!data || data.length < PAGE) break
  }
  return { rows, error: null as string | null }
}

// O Next interrompe o fetch ao fim do pre-render (PPR): esperado, nao e um erro real
const logError = (what: string, message: string) => {
  if (!message.includes('During prerendering')) console.error(`Error fetching ${what}:`, message)
}

/**
 * Cartas da "minha colecao": o set de 30 anos (+ Classic Collection e energias)
 * e qualquer carta de que eu tenha ao menos uma copia.
 */
export async function getCards(): Promise<{ cards: PokemonCard[]; error: string | null }> {
  const db = createSupabaseClient()
  const { rows, error } = await fetchAll<PokemonCard>((from, to) =>
    db
      .from('pokemon_cards')
      .select('*')
      .or('set_origem.in.(celebration,classic_collection,energy),quantidade.gt.0')
      .order('numero_sequencial', { ascending: true })
      .range(from, to)
  )
  if (error) {
    logError('cards', error)
    return { cards: [], error }
  }
  return { cards: rows.map(normalize), error: null }
}

/** Carta pelo numero_sequencial, com a anterior e a proxima no catalogo. */
export async function getCardByNumber(numero: number) {
  const db = createSupabaseClient()
  const { data, error } = await db.from('pokemon_cards').select('*').eq('numero_sequencial', numero).maybeSingle()
  if (error) {
    logError('card', error.message)
    return { card: null, prev: null, next: null, error: error.message }
  }
  if (!data) return { card: null, prev: null, next: null, error: null }

  const [prev, next] = await Promise.all([
    db.from('pokemon_cards').select('numero_sequencial').lt('numero_sequencial', numero).order('numero_sequencial', { ascending: false }).limit(1),
    db.from('pokemon_cards').select('numero_sequencial').gt('numero_sequencial', numero).order('numero_sequencial', { ascending: true }).limit(1),
  ])
  return {
    card: normalize(data as PokemonCard),
    prev: (prev.data?.[0] as { numero_sequencial: number } | undefined) ?? null,
    next: (next.data?.[0] as { numero_sequencial: number } | undefined) ?? null,
    error: null,
  }
}

/** Todos os sets (nome, serie, data de lancamento). */
export async function getSets(): Promise<Map<string, CardSet>> {
  const { rows, error } = await fetchAll<CardSet>((from, to) => createSupabaseClient().from('sets').select('*').range(from, to))
  if (error) logError('sets', error)
  return new Map(rows.map((s) => [s.id, s]))
}

/** Total de cartas e quantas tenho de cada Pokemon (view pokedex_resumo). */
export async function getDexSummary(): Promise<{ summary: DexSummary[]; error: string | null }> {
  const { rows, error } = await fetchAll<DexSummary>((from, to) =>
    createSupabaseClient().from('pokedex_resumo').select('*').order('dex_id').range(from, to)
  )
  if (error) logError('pokedex_resumo', error)
  return { summary: rows, error }
}

/** Todas as cartas de um Pokemon, de todos os sets (mais antigas primeiro). */
export async function getCardsByDex(dex: number) {
  const db = createSupabaseClient()
  const [{ rows, error }, sets] = await Promise.all([
    fetchAll<PokemonCard>((from, to) =>
      db.from('pokemon_cards').select('*').contains('dex_ids', [dex]).order('numero_sequencial').range(from, to)
    ),
    getSets(),
  ])
  if (error) {
    logError('cards by dex', error)
    return { cards: [] as PokemonCard[], sets, error }
  }
  const date = (c: PokemonCard) => sets.get(c.set_id ?? '')?.lancamento ?? '9999'
  const num = (c: PokemonCard) => parseInt(c.local_id ?? '', 10) || 0
  const cards = rows.map(normalize).sort((a, b) => date(a).localeCompare(date(b)) || num(a) - num(b))
  return { cards, sets, error: null as string | null }
}

export type HistoryPoint = { dia: string; valor_brl: number; copias: number; cartas: number }

/** Historico diario do valor da colecao. Vazio se a tabela ainda nao existe. */
export async function getValueHistory(): Promise<HistoryPoint[]> {
  const { data, error } = await createSupabaseClient()
    .from('colecao_historico')
    .select('dia, valor_brl, copias, cartas')
    .order('dia', { ascending: true })
    .limit(730)
  if (error) return []
  return (data ?? []).map((r) => ({ ...r, valor_brl: Number(r.valor_brl) })) as HistoryPoint[]
}
