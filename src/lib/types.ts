export type PokemonCard = {
  id: string
  numero_sequencial: number
  nome_original: string
  nome_pt_br: string | null
  raridade: string
  set_origem: string
  status: string
  image_url?: string | null
}
