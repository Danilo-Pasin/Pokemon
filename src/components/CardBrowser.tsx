'use client'

import { useEffect, useMemo, useState } from 'react'
import type { PokemonCard } from '@/lib/types'
import { getBrowserClient } from '@/lib/supabase-browser'
import { AuthButton } from './AuthButton'
import { CardTile } from './CardTile'
import { ProgressRing } from './ProgressRing'

type Tab = 'all' | 'owned' | 'missing'

const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'owned', label: 'Tenho' },
  { id: 'missing', label: 'Faltam' },
]

const isOwned = (c: PokemonCard) => c.status === 'possue'

export function CardBrowser({ cards: initialCards }: { cards: PokemonCard[] }) {
  const [cards, setCards] = useState(initialCards)
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = getBrowserClient()
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setLoggedIn(!!session))
    return () => data.subscription.unsubscribe()
  }, [])

  async function toggle(card: PokemonCard) {
    const next = isOwned(card) ? 'falta' : 'possue'
    setSaveError(null)
    // atualizacao otimista; desfaz se o banco recusar
    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, status: next } : c)))
    const { error } = await getBrowserClient().from('pokemon_cards').update({ status: next }).eq('id', card.id)
    if (error) {
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, status: card.status } : c)))
      setSaveError('Não foi possível salvar. Verifique se você está logado.')
    }
  }

  const owned = cards.filter(isOwned).length
  const total = cards.length
  const percent = total ? Math.round((owned / total) * 100) : 0

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cards.filter((c) => {
      if (tab === 'owned' && !isOwned(c)) return false
      if (tab === 'missing' && isOwned(c)) return false
      if (!q) return true
      return (
        c.nome_original.toLowerCase().includes(q) ||
        (c.nome_pt_br ?? '').toLowerCase().includes(q) ||
        String(c.numero_sequencial) === q
      )
    })
  }, [cards, tab, query])

  return (
    <>
      <section
        aria-label="Progresso da coleção"
        className="fade-up mb-8 flex flex-col items-center gap-6 rounded-3xl border border-border bg-surface/80 p-6 backdrop-blur sm:flex-row sm:p-8"
      >
        <ProgressRing percent={percent} />
        <div className="text-center sm:text-left">
          <p className="text-sm uppercase tracking-widest text-accent">Progresso do set</p>
          <p className="mt-1 text-4xl font-semibold">
            {owned}
            <span className="text-muted"> / {total}</span>
          </p>
          <p className="mt-1 text-muted">
            {total - owned} {total - owned === 1 ? 'carta falta' : 'cartas faltam'} para completar
          </p>
        </div>
      </section>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filtrar cartas" className="inline-flex rounded-full border border-border bg-surface p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`tab-${t.id}`}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                tab === t.id ? 'bg-accent text-white' : 'text-muted hover:text-foreground'
              }`}
            >
              {t.label}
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
          <AuthButton loggedIn={loggedIn} onSignedOut={() => setLoggedIn(false)} />
        </div>
      </div>

      {loggedIn && (
        <p className="mb-4 rounded-xl border border-success/30 bg-success/10 px-4 py-2 text-sm text-success">
          Modo edição: toque em uma carta para marcar como &ldquo;tenho&rdquo; ou &ldquo;falta&rdquo;.
        </p>
      )}
      {saveError && (
        <p role="alert" className="mb-4 rounded-xl border border-accent/40 bg-accent/10 px-4 py-2 text-sm text-accent">
          {saveError}
        </p>
      )}

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
          Nenhuma carta encontrada.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {visible.map((card) => (
            <li key={card.id}>
              {loggedIn ? (
                <button
                  type="button"
                  onClick={() => toggle(card)}
                  aria-pressed={isOwned(card)}
                  aria-label={`${card.nome_pt_br || card.nome_original}: ${isOwned(card) ? 'tenho' : 'falta'}`}
                  className="block w-full cursor-pointer text-left"
                >
                  <CardTile card={card} owned={isOwned(card)} />
                </button>
              ) : (
                <CardTile card={card} owned={isOwned(card)} />
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
