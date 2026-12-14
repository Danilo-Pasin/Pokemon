const API = 'https://api.tcgdex.net/v2/en'

type Pricing = {
  cardmarket?: { trend?: number | null; avg?: number | null }
  tcgplayer?: Record<string, { marketPrice?: number | null } | string | undefined>
}

export type CardPrice = { eur: number | null; usd: number | null }

/** Preco em EUR (Cardmarket, tendencia) e USD (TCGplayer, preco de mercado). */
export function pickPrices(pricing?: Pricing): CardPrice {
  const eur = pricing?.cardmarket?.trend ?? pricing?.cardmarket?.avg ?? null
  let usd: number | null = null
  for (const key of ['holofoil', 'normal', 'reverse-holofoil']) {
    const entry = pricing?.tcgplayer?.[key]
    if (entry && typeof entry === 'object' && entry.marketPrice != null) {
      usd = entry.marketPrice
      break
    }
  }
  return { eur, usd }
}

export async function fetchCardPrice(tcgdexId: string): Promise<CardPrice | null> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(`${API}/cards/${tcgdexId}`, { cache: 'no-store' })
      if (res.status === 404) return null
      if (!res.ok) throw new Error(`TCGdex ${res.status}`)
      const card = (await res.json()) as { pricing?: Pricing }
      return pickPrices(card.pricing)
    } catch (err) {
      if (attempt === 3) throw err
      await new Promise((r) => setTimeout(r, 300 * attempt))
    }
  }
  return null
}
