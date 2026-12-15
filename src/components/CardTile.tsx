import Link from 'next/link'
import type { PokemonCard } from '@/lib/types'
import { thumbUrl } from '@/lib/images'

// Cor de fundo por palavra-chave da raridade (raridades vem em ingles da API)
function gradientFor(rarity: string) {
  const r = rarity.toLowerCase()
  if (r.includes('rgb') || r.includes('futuristic') || r.includes('futurista')) return 'from-pink-500/30 via-emerald-500/20 to-blue-600/30'
  if (
    r.includes('special illustration') || r.includes('ilustração especial') || r.includes('secret') || r.includes('secreta') ||
    r.includes('hyper') || r.includes('hiper') || r.includes('ultra')
  )
    return 'from-fuchsia-500/35 to-indigo-900/50'
  if (r.includes('illustration') || r.includes('ilustra') || r.includes('double') || r.includes('dupla'))
    return 'from-violet-500/30 to-slate-900/50'
  if (r.includes('rare') || r.includes('rara') || r.includes('holo')) return 'from-amber-400/30 to-orange-900/40'
  if (r.includes('uncommon') || r.includes('incomum')) return 'from-sky-500/30 to-slate-800/40'
  if (r.includes('energy') || r.includes('energia')) return 'from-emerald-500/30 to-teal-900/40'
  if (r.includes('classic') || r.includes('clássica')) return 'from-yellow-500/25 to-red-900/40'
  return 'from-slate-500/30 to-slate-800/40'
}

type Props = {
  card: PokemonCard
  /** Quando definido (modo edicao), mostra os botoes - e + */
  onChangeQty?: (delta: 1 | -1) => void
  /** Preco ja formatado em reais */
  price?: string | null
  /** Nome do set (usado na pagina do Pokemon, onde ha cartas de varios sets) */
  setName?: string | null
}

export function CardTile({ card, onChangeQty, price, setName }: Props) {
  const name = card.nome_pt_br || card.nome_original
  const qty = card.quantidade
  const owned = qty > 0
  const extras = Math.max(qty - 1, 0)
  const gradient = gradientFor(card.raridade)
  // Cartas do catalogo (numero >= 1000) mostram o numero dentro do set; as do set de 30 anos mantem o numero da colecao
  const label =
    card.local_id && !/^\d+$/.test(card.local_id)
      ? card.local_id.toUpperCase()
      : card.numero_sequencial >= 1000 && card.local_id
        ? `#${card.local_id}`
        : `#${card.numero_sequencial}`

  return (
    <article
      className={`group relative overflow-hidden rounded-2xl border bg-surface transition duration-200 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_8px_30px_rgba(255,77,61,0.18)] ${
        owned ? 'border-success/40' : 'border-border'
      }`}
    >
      <Link
        href={`/carta/${card.numero_sequencial}`}
        className={`relative flex aspect-[5/7] items-center justify-center bg-gradient-to-br ${gradient}`}
      >
        {card.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumbUrl(card.image_url) ?? card.image_url} alt={name} loading="lazy" className={`h-full w-full object-cover ${owned ? '' : 'opacity-50 grayscale'}`} />
        ) : (
          <span className="select-none px-3 text-center text-lg font-semibold text-muted">{name}</span>
        )}
        <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-medium text-white/90">
          {label}
        </span>
        {owned && (
          <span
            aria-label={`${qty} ${qty === 1 ? 'cópia' : 'cópias'}`}
            className="absolute right-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-success px-1.5 text-xs font-bold text-black"
          >
            {qty > 1 ? `×${qty}` : '✓'}
          </span>
        )}
      </Link>

      <div className="p-3">
        <h2 className="truncate text-sm font-semibold">{name}</h2>
        {setName && <p className="truncate text-xs text-accent-2">{setName}</p>}
        <div className="mt-0.5 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="truncate">{card.raridade}</span>
          {price && <span className="shrink-0 text-foreground/80">{price}</span>}
        </div>
        {extras > 0 && (
          <p className="mt-1 text-xs font-medium text-accent-2">
            {extras} {extras === 1 ? 'repetida' : 'repetidas'}
          </p>
        )}

        {onChangeQty && (
          <div className="mt-3 flex items-center justify-between rounded-full border border-border bg-surface-2 p-1">
            <button
              type="button"
              onClick={() => onChangeQty(-1)}
              disabled={qty <= 0}
              aria-label={`Remover uma cópia de ${name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-colors hover:bg-border disabled:opacity-30 disabled:hover:bg-transparent"
            >
              −
            </button>
            <span className="min-w-8 text-center text-sm font-semibold tabular-nums" aria-live="polite">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => onChangeQty(1)}
              disabled={qty >= 99}
              aria-label={`Adicionar uma cópia de ${name}`}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-strong text-lg text-white transition-opacity hover:opacity-90 disabled:opacity-30"
            >
              +
            </button>
          </div>
        )}
      </div>
    </article>
  )
}
