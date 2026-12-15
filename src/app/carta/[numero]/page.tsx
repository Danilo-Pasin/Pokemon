import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getCardByNumber, getSets } from '@/lib/cards'
import { formatBRL, getFxRates, priceBRL } from '@/lib/fx'

export const metadata: Metadata = { title: 'Carta' }

async function Detail({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params
  const n = Number(numero)
  if (!Number.isInteger(n)) notFound()

  const [{ card, prev, next, error }, fx, sets] = await Promise.all([getCardByNumber(n), getFxRates(), getSets()])
  if (error) {
    return <p className="rounded-2xl border border-accent/40 bg-accent/10 p-6 text-accent">Erro ao carregar a carta.</p>
  }
  if (!card) notFound()

  const name = card.nome_pt_br || card.nome_original
  const extras = Math.max(card.quantidade - 1, 0)
  const brl = priceBRL(card, fx)
  const updated = card.prices_updated_at
    ? new Date(card.prices_updated_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
    : null

  return (
    <article className="fade-up grid gap-8 md:grid-cols-[minmax(0,360px)_1fr]">
      <div
        className={`overflow-hidden rounded-3xl border bg-surface ${card.quantidade > 0 ? 'border-success/40' : 'border-border'}`}
      >
        <div className={`aspect-[5/7] bg-surface-2 ${card.quantidade > 0 ? '' : 'opacity-60 grayscale'}`}>
          {card.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={card.image_url} alt={name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center p-6 text-center text-2xl font-semibold text-white/30">
              {name}
            </div>
          )}
        </div>
      </div>

      <div>
        <p className="text-sm uppercase tracking-widest text-accent">
          {card.local_id && !/^\d+$/.test(card.local_id) ? card.local_id.toUpperCase() : card.numero_sequencial >= 1000 && card.local_id ? `#${card.local_id}` : `#${card.numero_sequencial}`} ·{' '}
          {sets.get(card.set_id ?? '')?.nome ?? (card.set_origem === 'classic_collection' ? 'Classic Collection' : card.set_origem === 'energy' ? 'Energias' : '30th Celebration')}
        </p>
        <h1 className="mt-1 text-4xl font-semibold tracking-tight">{name}</h1>
        {card.nome_pt_br && card.nome_pt_br !== card.nome_original && <p className="mt-1 text-muted">{card.nome_original}</p>}

        <dl className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-surface p-4">
            <dt className="text-xs uppercase tracking-wider text-muted">Raridade</dt>
            <dd className="mt-1 text-lg font-medium">{card.raridade}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4">
            <dt className="text-xs uppercase tracking-wider text-muted">Na minha coleção</dt>
            <dd className="mt-1 text-lg font-medium">
              {card.quantidade === 0 ? 'Falta' : `${card.quantidade} ${card.quantidade === 1 ? 'cópia' : 'cópias'}`}
              {extras > 0 && <span className="ml-2 text-sm text-accent-2">({extras} repetida{extras > 1 ? 's' : ''})</span>}
            </dd>
          </div>
          <div className="col-span-2 rounded-2xl border border-border bg-surface p-4">
            <dt className="text-xs uppercase tracking-wider text-muted">Preço (R$)</dt>
            <dd className="mt-1 text-3xl font-semibold tabular-nums text-success">{brl != null ? formatBRL(brl) : '—'}</dd>
            {brl != null && card.quantidade > 1 && (
              <p className="mt-1 text-xs text-muted">{card.quantidade} cópias: {formatBRL(brl * card.quantidade)}</p>
            )}
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4">
            <dt className="text-xs uppercase tracking-wider text-muted">Preço (US$)</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">
              {card.price_usd != null ? `US$ ${card.price_usd.toFixed(2)}` : '—'}
            </dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-4">
            <dt className="text-xs uppercase tracking-wider text-muted">Preço (€)</dt>
            <dd className="mt-1 text-2xl font-semibold tabular-nums">
              {card.price_eur != null ? `€ ${card.price_eur.toFixed(2)}` : '—'}
            </dd>
          </div>
        </dl>
        {updated && <p className="mt-2 text-xs text-muted">Preços atualizados em {updated} (TCGplayer / Cardmarket). Conversão para R$ com US$ 1 = {formatBRL(fx.usd)}.</p>}
        {card.dex_id && (
          <p className="mt-4 text-sm text-muted">
            Pokédex nacional: <span className="text-foreground">#{card.dex_id}</span>
            {' · '}
            <Link href={`/pokedex/${card.dex_id}`} className="text-accent underline-offset-4 hover:underline">
              Ver todas as cartas deste Pokémon
            </Link>
          </p>
        )}

        <nav aria-label="Navegar entre cartas" className="mt-8 flex flex-wrap items-center gap-3">
          {prev && (
            <Link href={`/carta/${prev.numero_sequencial}`} className="rounded-full border border-border px-4 py-2 text-sm text-muted hover:text-foreground">
              ← Anterior
            </Link>
          )}
          <Link href="/" className="rounded-full border border-border px-4 py-2 text-sm text-muted hover:text-foreground">
            Voltar à coleção
          </Link>
          {next && (
            <Link href={`/carta/${next.numero_sequencial}`} className="rounded-full bg-accent-strong px-4 py-2 text-sm font-medium text-white hover:opacity-90">
              Próxima →
            </Link>
          )}
        </nav>
      </div>
    </article>
  )
}

export default function CardPage({ params }: { params: Promise<{ numero: string }> }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 md:px-8 md:py-12">
      <Suspense fallback={<div aria-busy="true" className="aspect-[5/7] max-w-sm animate-pulse rounded-3xl bg-surface" />}>
        <Detail params={params} />
      </Suspense>
    </main>
  )
}
