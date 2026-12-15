'use client'

import { useSearchParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import type { PokemonCard } from '@/lib/types'
import { formatBRL, priceBRL, type FxRates } from '@/lib/fx'
import { useCardEditing } from '@/lib/use-card-editing'
import { AuthButton } from './AuthButton'
import { CardTile } from './CardTile'
import { ProgressRing } from './ProgressRing'
import { ActiveChips, SortSelect, type Chip, type SortOption } from './controls'

type Tab = 'all' | 'owned' | 'missing' | 'duplicates'
type Sort = 'numero' | 'nome' | 'preco' | 'raridade'

const SORTS: SortOption<Sort>[] = [
  { id: 'numero', label: 'Número' },
  { id: 'nome', label: 'Nome' },
  { id: 'preco', label: 'Preço (maior)' },
  { id: 'raridade', label: 'Raridade' },
]

const isOwned = (c: PokemonCard) => c.quantidade > 0
const isDuplicate = (c: PokemonCard) => c.quantidade > 1

const TAB_PARAMS: Record<string, Tab> = { repetidos: 'duplicates', tenho: 'owned', faltam: 'missing' }

export function CardBrowser({ cards: initialCards, fx }: { cards: PokemonCard[]; fx: FxRates }) {
  const searchParams = useSearchParams()
  const [cards, setCards] = useState(initialCards)
  const [tab, setTab] = useState<Tab>(() => TAB_PARAMS[searchParams.get('aba') ?? ''] ?? 'all')
  const [query, setQuery] = useState('')
  const [rarity, setRarity] = useState('')
  const [sort, setSort] = useState<Sort>('numero')
  const { loggedIn, setLoggedIn, saveError, changeQty } = useCardEditing(setCards)

  const stats = useMemo(() => {
    const owned = cards.filter(isOwned).length
    const copies = cards.reduce((sum, c) => sum + c.quantidade, 0)
    const extras = cards.reduce((sum, c) => sum + Math.max(c.quantidade - 1, 0), 0)
    const duplicateCards = cards.filter(isDuplicate).length
    const value = cards.reduce((sum, c) => sum + (priceBRL(c, fx) ?? 0) * c.quantidade, 0)
    return { owned, total: cards.length, copies, extras, duplicateCards, value }
  }, [cards, fx])

  const rarities = useMemo(() => {
    const counts = new Map<string, number>()
    for (const c of cards) counts.set(c.raridade, (counts.get(c.raridade) ?? 0) + 1)
    return [...counts.entries()].sort((a, b) => b[1] - a[1])
  }, [cards])

  const percent = stats.total ? Math.round((stats.owned / stats.total) * 100) : 0

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'Todas', count: stats.total },
    { id: 'owned', label: 'Tenho', count: stats.owned },
    { id: 'missing', label: 'Faltam', count: stats.total - stats.owned },
    { id: 'duplicates', label: 'Repetidos', count: stats.duplicateCards },
  ]

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = cards.filter((c) => {
      if (tab === 'owned' && !isOwned(c)) return false
      if (tab === 'missing' && isOwned(c)) return false
      if (tab === 'duplicates' && !isDuplicate(c)) return false
      if (rarity && c.raridade !== rarity) return false
      if (!q) return true
      return (
        c.nome_original.toLowerCase().includes(q) ||
        (c.nome_pt_br ?? '').toLowerCase().includes(q) ||
        String(c.numero_sequencial) === q
      )
    })
    const name = (c: PokemonCard) => c.nome_pt_br || c.nome_original
    if (sort === 'nome') list.sort((a, b) => name(a).localeCompare(name(b), 'pt-BR'))
    else if (sort === 'preco') list.sort((a, b) => (priceBRL(b, fx) ?? -1) - (priceBRL(a, fx) ?? -1))
    else if (sort === 'raridade') list.sort((a, b) => a.raridade.localeCompare(b.raridade, 'pt-BR') || a.numero_sequencial - b.numero_sequencial)
    return list
  }, [cards, tab, query, rarity, sort, fx])

  const chips: Chip[] = []
  if (tab !== 'all') chips.push({ key: 'tab', label: tabs.find((t) => t.id === tab)?.label ?? '', onRemove: () => setTab('all') })
  if (rarity) chips.push({ key: 'rarity', label: rarity, onRemove: () => setRarity('') })
  if (query.trim()) chips.push({ key: 'query', label: `“${query.trim()}”`, onRemove: () => setQuery('') })
  const clearAll = () => {
    setTab('all')
    setRarity('')
    setQuery('')
  }

  return (
    <>
      <section
        aria-label="Progresso da coleção"
        className="fade-up mb-6 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-3xl border border-border bg-surface/80 p-5 backdrop-blur sm:mb-8 sm:flex-nowrap sm:p-8"
      >
        <ProgressRing percent={percent} size={96} />
        <div className="min-w-0 flex-1 sm:flex-none">
          <p className="text-xs uppercase tracking-widest text-accent sm:text-sm">Progresso do set</p>
          <p className="mt-1 text-3xl font-semibold sm:text-4xl">
            {stats.owned}
            <span className="text-muted"> / {stats.total}</span>
          </p>
          <p className="mt-1 text-sm text-muted sm:text-base">
            {stats.total - stats.owned} {stats.total - stats.owned === 1 ? 'carta falta' : 'cartas faltam'} para completar
          </p>
        </div>
        <dl className="grid w-full grid-cols-2 gap-3 text-center sm:ml-auto sm:w-auto">
          <div className="rounded-2xl border border-border bg-surface-2 px-3 py-2 sm:px-5 sm:py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Cartas no total</dt>
            <dd className="text-2xl font-semibold tabular-nums">{stats.copies}</dd>
          </div>
          <div className="rounded-2xl border border-border bg-surface-2 px-3 py-2 sm:px-5 sm:py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Repetidas</dt>
            <dd className="text-2xl font-semibold tabular-nums text-accent-2">{stats.extras}</dd>
          </div>
          <div className="col-span-2 rounded-2xl border border-border bg-surface-2 px-3 py-2 sm:px-5 sm:py-3">
            <dt className="text-xs uppercase tracking-wider text-muted">Valor estimado da coleção</dt>
            <dd className="text-2xl font-semibold tabular-nums text-success">{formatBRL(stats.value)}</dd>
          </div>
        </dl>
      </section>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filtrar cartas"
          className="flex w-full gap-0.5 overflow-x-auto rounded-full border border-border bg-surface p-1 lg:w-auto"
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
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

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block sm:w-72">
            <span className="sr-only">Buscar carta por nome ou número</span>
            <input
              id="search-cards"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar nome ou número..."
              className="w-full rounded-full border border-border bg-surface px-5 py-2.5 text-sm placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
          </label>
          <label className="block">
            <span className="sr-only">Filtrar por raridade</span>
            <select
              id="filter-rarity"
              value={rarity}
              onChange={(e) => setRarity(e.target.value)}
              className="w-full rounded-full border border-border bg-surface px-4 py-2.5 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30 sm:w-auto"
            >
              <option value="">Todas as raridades</option>
              {rarities.map(([r, n]) => (
                <option key={r} value={r}>
                  {r} ({n})
                </option>
              ))}
            </select>
          </label>
          <SortSelect id="sort-cards" value={sort} options={SORTS} onChange={setSort} />
          <AuthButton loggedIn={loggedIn} onSignedOut={() => setLoggedIn(false)} />
        </div>
      </div>

      <ActiveChips chips={chips} onClear={clearAll} />

      {loggedIn && (
        <p className="mb-4 rounded-xl border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">
          Modo edição: use − e + em cada carta para ajustar a quantidade. Acima de 1 conta como repetida.
        </p>
      )}
      {saveError && (
        <p role="alert" className="mb-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm text-accent">
          {saveError}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          {tab === 'duplicates' ? 'Você ainda não tem cartas repetidas.' : 'Nenhuma carta encontrada.'}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {visible.map((card) => (
            <li key={card.id}>
              <CardTile
                card={card}
                price={(() => {
                  const p = priceBRL(card, fx)
                  return p != null ? formatBRL(p) : null
                })()}
                onChangeQty={loggedIn ? (d) => changeQty(card, d) : undefined}
              />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
