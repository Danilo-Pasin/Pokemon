import type { PokemonCard } from '@/lib/types'

export type FxRates = { usd: number; eur: number }

// Valores de reserva caso a API de cambio esteja fora do ar
const FALLBACK: FxRates = { usd: 5.5, eur: 6.4 }

/** Cotacao USD/EUR -> BRL (AwesomeAPI, gratis e sem chave), em cache por 1 hora. */
export async function getFxRates(): Promise<FxRates> {
  try {
    const res = await fetch('https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL', {
      next: { revalidate: 3600 },
    })
    if (!res.ok) return FALLBACK
    const data = await res.json()
    const usd = Number(data?.USDBRL?.bid)
    const eur = Number(data?.EURBRL?.bid)
    return { usd: usd > 0 ? usd : FALLBACK.usd, eur: eur > 0 ? eur : FALLBACK.eur }
  } catch {
    return FALLBACK
  }
}

/** Preco da carta em reais: usa TCGplayer (US$) e, se nao houver, Cardmarket (€). */
export function priceBRL(card: Pick<PokemonCard, 'price_usd' | 'price_eur'>, fx: FxRates): number | null {
  if (card.price_usd != null) return card.price_usd * fx.usd
  if (card.price_eur != null) return card.price_eur * fx.eur
  return null
}

export const formatBRL = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
