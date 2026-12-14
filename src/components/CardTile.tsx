import type { PokemonCard } from '@/lib/types'

// Cor de fundo por palavra-chave da raridade (raridades vem em ingles da API)
function gradientFor(rarity: string) {
  const r = rarity.toLowerCase()
  if (r.includes('rgb') || r.includes('futuristic')) return 'from-pink-500/30 via-emerald-500/20 to-blue-600/30'
  if (r.includes('special illustration') || r.includes('secret') || r.includes('hyper') || r.includes('ultra'))
    return 'from-fuchsia-500/35 to-indigo-900/50'
  if (r.includes('illustration') || r.includes('double')) return 'from-violet-500/30 to-slate-900/50'
  if (r.includes('rare')) return 'from-amber-400/30 to-orange-900/40'
  if (r.includes('uncommon')) return 'from-sky-500/30 to-slate-800/40'
  if (r.includes('energy')) return 'from-emerald-500/30 to-teal-900/40'
  if (r.includes('classic')) return 'from-yellow-500/25 to-red-900/40'
  return 'from-slate-500/30 to-slate-800/40'
}

export function CardTile({ card, owned }: { card: PokemonCard; owned: boolean }) {
  const name = card.nome_pt_br || card.nome_original
  const gradient = gradientFor(card.raridade)
  const label = card.local_id && !/^\d+$/.test(card.local_id) ? card.local_id.toUpperCase() : `#${card.numero_sequencial}`

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-surface transition duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_8px_30px_rgba(255,77,61,0.18)] ${
        owned ? 'border-success/40' : 'border-border'
      }`}
    >
      <div
        className={`relative flex aspect-[5/7] items-center justify-center bg-gradient-to-br ${gradient} ${
          owned ? '' : 'opacity-50 grayscale'
        }`}
      >
        {card.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.image_url} alt={name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="select-none px-3 text-center text-lg font-semibold text-white/30">{name}</span>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white/90">
          {label}
        </span>
        {owned && (
          <span
            aria-label="Tenho"
            className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-success text-xs font-bold text-black"
          >
            ✓
          </span>
        )}
      </div>
      <div className="p-3">
        <h3 className="truncate text-sm font-semibold">{name}</h3>
        <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate">{card.raridade}</span>
          {card.price_usd != null && <span className="shrink-0 text-foreground/80">US$ {card.price_usd.toFixed(2)}</span>}
        </div>
      </div>
    </article>
  )
}
