'use client'

import { useMemo, useState } from 'react'
import type { CardSet, PokemonCard } from '@/lib/types'
import { formatBRL, priceBRL, type FxRates } from '@/lib/fx'
import { useCardEditing } from '@/lib/use-card-editing'
import { AuthButton } from './AuthButton'
import { CardTile } from './CardTile'
import { ProgressRing } from './ProgressRing'

type Tab = 'all' | 'owned' | 'missing'

type Props = {
  cards: PokemonCard[]
  sets: [string, CardSet][]
  fx: FxRates
}

/** Todas as cartas de um Pokemon (de todos os sets), com progresso, valor e edicao de quantidade. */
export function PokemonCards({ cards: initialCards, sets: setEntries, fx }: Props) {
  const [cards, setCards] = useState(initialCards)
  const [tab, setTab] = useState<Tab>('all')
  const { loggedIn, setLoggedIn, saveError, changeQty } = useCardEditing(setCards)
  const sets = useMemo(() => new Map(setEntries), [setEntries])

  const stats = useMemo(() => {
    const owned = cards.filter((c) => c.quantidade > 0)
    const setsAll = new Set(cards.map((c) => c.set_id))
    const setsOwned = new Set(owned.map((c) => c.set_id))
    const value = cards.reduce((sum, c) => sum + (priceBRL(c, fx) ?? 0) * c.quantidade, 0)
    return {
      total: cards.length,
      owned: owned.length,
      copies: cards.reduce((sum, c) => sum + c.quantidade, 0),
      sets: setsAll.size,
      setsOwned: setsOwned.size,
      value,
    }
  }, [cards, fx])

  const percent = stats.total ? Math.round((stats.owned / stats.total) * 100) : 0
  const visible = cards.filter((c) => (tab === 'owned' ? c.quantidade > 0 : tab === 'missing' ? c.quantidade === 0 : true))
  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'Todas', count: stats.total },
    { id: 'owned', label: 'Tenho', count: stats.owned },
    { id: 'missing', label: 'Faltam', count: stats.total - stats.owned },
  ]

  return (
    <>
      <section aria-label="Progresso do Pokémon" className="fade-up mb-6 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-3xl border border-border bg-surface/80 p-5 sm:flex-nowrap sm:p-8">
        <ProgressRing percent={percent} size={96} />
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-widest text-accent sm:text-sm">Master Set</p>
          <p className="mt-1 text-3xl font-semibold sm:text-4xl">
            {stats.owned}
            <span className="text-muted"> / {stats.total}</span>
          </p>
          <p className="mt-1 text-sm text-muted">
            {stats.setsOwned} de {stats.sets} {stats.sets === 1 ? 'set' : 'sets'} com carta sua
          </p>
        </div>
        <dl className="grid w-full grid-cols-2 gap-3 text-center sm:w-auto">
          <div className="rounded-2xl border border-border bg-surface-2 px-3 py-2 sm:px-5 sm:py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Cópias</dt>
            <dd className="text-2xl font-semibold tabular-nums">{stats.copies}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface-2 px-3 py-2 sm:px-5 sm:py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Valor</dt>
            <dd className="text-2xl font-semibold tabular-nums text-success">{formatBRL(stats.value)}</dd>
          </div>
        </dl>
      </section>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filtrar cartas" className="flex w-full gap-0.5 overflow-x-auto rounded-full border border-border bg-surface p-1 lg:w-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-1 shrink-0 items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-[13px] font-medium transition-colors sm:px-4 sm:text-sm ${
                tab === t.id ? 'bg-accent-strong text-white' : 'text-muted hover:text-foreground'
              }`}
            >
              {t.label}
              <span className={`text-xs tabular-nums ${tab === t.id ? 'text-white' : 'text-muted'}`}>{t.count}</span>
            </button>
          ))}
        </div>
        <AuthButton loggedIn={loggedIn} onSignedOut={() => setLoggedIn(false)} />
      </div>

      {loggedIn && (
        <p className="mb-4 rounded-xl border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">
          Modo edição: use − e + em cada carta para ajustar a quantidade.
        </p>
      )}
      {saveError && (
        <p role="alert" className="mb-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm text-accent">
          {saveError}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">Nenhuma carta nesta aba.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {visible.map((card) => {
            const p = priceBRL(card, fx)
            return (
              <li key={card.id} style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 420px' }}>
                <CardTile
                  card={card}
                  setName={sets.get(card.set_id ?? '')?.nome ?? null}
                  price={p != null ? formatBRL(p) : null}
                  onChangeQty={loggedIn ? (d) => changeQty(card, d) : undefined}
                />
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
