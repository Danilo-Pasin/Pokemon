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
  price_eur?: number | null
  price_usd?: number | null
  prices_updated_at?: string | null
}
