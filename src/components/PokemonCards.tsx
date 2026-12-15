'use client'

import { useMemo, useState } from 'react'
import type { CardSet, PokemonCard } from '@/lib/types'
import { formatBRL, priceBRL, type FxRates } from '@/lib/fx'
import { useCardEditing } from '@/lib/use-card-editing'
import { AuthButton } from './AuthButton'
import { CardTile } from './CardTile'
import { ProgressRing } from './ProgressRing'
import { ActiveChips, SortSelect, type Chip, type SortOption } from './controls'

type Tab = 'all' | 'owned' | 'missing'
type Sort = 'data' | 'preco' | 'raridade' | 'set'

const SORTS: SortOption<Sort>[] = [
  { id: 'data', label: 'Mais antigas' },
  { id: 'preco', label: 'Preço (maior)' },
  { id: 'raridade', label: 'Raridade' },
  { id: 'set', label: 'Set (A-Z)' },
]

type Props = {
  cards: PokemonCard[]
  sets: [string, CardSet][]
  fx: FxRates
}

/** Todas as cartas de um Pokemon (de todos os sets), com progresso, valor e edicao de quantidade. */
export function PokemonCards({ cards: initialCards, sets: setEntries, fx }: Props) {
  const [cards, setCards] = useState(initialCards)
  const [tab, setTab] = useState<Tab>('all')
  const [sort, setSort] = useState<Sort>('data')
  const [setFilter, setSetFilter] = useState('')
  const [rarity, setRarity] = useState('')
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
  const setName = (c: PokemonCard) => sets.get(c.set_id ?? '')?.nome ?? ''
  const visible = useMemo(() => {
    const list = cards.filter(
      (c) =>
        (tab === 'owned' ? c.quantidade > 0 : tab === 'missing' ? c.quantidade === 0 : true) &&
        (!setFilter || c.set_id === setFilter) &&
        (!rarity || c.raridade === rarity)
    )
    // "data" mantem a ordem recebida do servidor (set mais antigo primeiro)
    if (sort === 'preco') list.sort((a, b) => (priceBRL(b, fx) ?? -1) - (priceBRL(a, fx) ?? -1))
    else if (sort === 'raridade') list.sort((a, b) => a.raridade.localeCompare(b.raridade, 'pt-BR'))
    else if (sort === 'set') list.sort((a, b) => setName(a).localeCompare(setName(b), 'pt-BR'))
    return list
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards, tab, setFilter, rarity, sort, fx, sets])

  const setOptions = useMemo(() => {
    const ids = [...new Set(cards.map((c) => c.set_id).filter((x): x is string => !!x))]
    return ids.map((id) => ({ id, nome: sets.get(id)?.nome ?? id })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }, [cards, sets])
  const rarityOptions = useMemo(() => [...new Set(cards.map((c) => c.raridade))].sort((a, b) => a.localeCompare(b, 'pt-BR')), [cards])

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'Todas', count: stats.total },
    { id: 'owned', label: 'Tenho', count: stats.owned },
    { id: 'missing', label: 'Faltam', count: stats.total - stats.owned },
  ]

  const chips: Chip[] = []
  if (tab !== 'all') chips.push({ key: 'tab', label: tabs.find((t) => t.id === tab)?.label ?? '', onRemove: () => setTab('all') })
  if (setFilter) chips.push({ key: 'set', label: sets.get(setFilter)?.nome ?? setFilter, onRemove: () => setSetFilter('') })
  if (rarity) chips.push({ key: 'rarity', label: rarity, onRemove: () => setRarity('') })
  const clearAll = () => {
    setTab('all')
    setSetFilter('')
    setRarity('')
  }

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
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <label className="block">
            <span className="sr-only">Filtrar por set</span>
            <select
              id="filter-set"
              value={setFilter}
              onChange={(e) => setSetFilter(e.target.value)}
              className="w-full rounded-full border border-border bg-surface px-4 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 sm:w-auto sm:max-w-56"
            >
              <option value="">Todos os sets</option>
              {setOptions.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.nome}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="sr-only">Filtrar por raridade</span>
            <select
              id="filter-rarity-pokemon"
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
              className="w-full rounded-full border border-border bg-surface px-4 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 sm:w-auto"
            >
              <option value="">Todas as raridades</option>
              {rarityOptions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <SortSelect id="sort-pokemon" value={sort} options={SORTS} onChange={setSort} />
          <AuthButton loggedIn={loggedIn} onSignedOut={() => setLoggedIn(false)} />
        </div>
      </div>

      <ActiveChips chips={chips} onClear={clearAll} />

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
