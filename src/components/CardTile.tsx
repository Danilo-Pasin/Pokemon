import type { PokemonCard } from '@/lib/types'

const RARITY: Record<string, { label: string; gradient: string }> = {
  common: { label: 'Comum', gradient: 'from-slate-500/30 to-slate-800/40' },
  uncommon: { label: 'Incomum', gradient: 'from-sky-500/30 to-slate-800/40' },
  rare: { label: 'Rara', gradient: 'from-amber-400/30 to-orange-900/40' },
  secret_rare: { label: 'Secreta', gradient: 'from-fuchsia-500/35 to-indigo-900/50' },
  rgb_mew: { label: 'RGB Mew', gradient: 'from-pink-500/30 via-emerald-500/20 to-blue-600/30' },
  energy: { label: 'Energia', gradient: 'from-emerald-500/30 to-teal-900/40' },
}

export function CardTile({ card, owned }: { card: PokemonCard; owned: boolean }) {
  const rarity = RARITY[card.raridade] ?? { label: card.raridade, gradient: 'from-slate-500/30 to-slate-800/40' }
  const name = card.nome_pt_br || card.nome_original

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-surface transition duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_8px_30px_rgba(255,77,61,0.18)] ${
        owned ? 'border-success/40' : 'border-border'
      }`}
    >
      <div
        className={`relative flex aspect-[5/7] items-center justify-center bg-gradient-to-br ${rarity.gradient} ${
          owned ? '' : 'opacity-50 grayscale'
        }`}
      >
        {card.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={card.image_url} alt={name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <span className="select-none text-6xl font-bold text-white/15">{card.numero_sequencial}</span>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white/90">
          #{card.numero_sequencial}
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
        <p className="mt-0.5 text-xs text-muted">{rarity.label}</p>
      </div>
    </article>
  )
}
