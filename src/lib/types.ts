export type PokemonCard = {
  id: string
  numero_sequencial: number
  nome_original: string
  nome_pt_br: string | null
  raridade: string
  set_origem: string
  status: string
  quantidade: number
  image_url?: string | null
  local_id?: string | null
  dex_id?: number | null
  dex_ids?: number[] | null
  set_id?: string | null
  categoria?: string | null
  price_eur?: number | null
  price_usd?: number | null
  prices_updated_at?: string | null
}

export type CardSet = {
  id: string
  nome: string
  serie: string | null
  lancamento: string | null
  total: number | null
  logo_url: string | null
  symbol_url: string | null
}

/** Resumo por Pokemon (view `pokedex_resumo`) */
export type DexSummary = {
  dex_id: number
  total_cartas: number
  cartas_tenho: number
  copias: number
  total_sets: number
}
