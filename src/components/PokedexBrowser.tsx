'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { PokemonCard } from '@/lib/types'
import { ProgressRing } from './ProgressRing'

type Species = { dex: number; name: string; image: string | null; cards: PokemonCard[]; owned: number }
type Tab = 'all' | 'caught' | 'missing'

export function PokedexBrowser({ cards }: { cards: PokemonCard[] }) {
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')

  const species = useMemo(() => {
    const map = new Map<number, Species>()
    for (const c of cards) {
      if (!c.dex_id) continue
      const s = map.get(c.dex_id) ?? { dex: c.dex_id, name: c.nome_pt_br || c.nome_original, image: null, cards: [], owned: 0 }
      s.cards.push(c)
      if (c.quantidade > 0) s.owned++
      if (!s.image && c.image_url) s.image = c.image_url
      map.set(c.dex_id, s)
    }
    return [...map.values()].sort((a, b) => a.dex - b.dex)
  }, [cards])

  const caught = species.filter((s) => s.owned > 0).length
  const percent = species.length ? Math.round((caught / species.length) * 100) : 0

  const visible = species.filter((s) => {
    if (tab === 'caught' && s.owned === 0) return false
    if (tab === 'missing' && s.owned > 0) return false
    const q = query.trim().toLowerCase()
    return !q || s.name.toLowerCase().includes(q) || String(s.dex) === q.replace('#', '')
  })

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'Todos', count: species.length },
    { id: 'caught', label: 'Capturados', count: caught },
    { id: 'missing', label: 'Faltam', count: species.length - caught },
  ]

  return (
    <>
      <section className="fade-up mb-6 flex flex-wrap items-center gap-x-5 gap-y-4 rounded-3xl border border-border bg-surface/80 p-5 backdrop-blur sm:mb-8 sm:flex-nowrap sm:p-8">
        <ProgressRing percent={percent} size={96} />
        <div className="min-w-0 flex-1 sm:flex-none">
          <p className="text-xs uppercase tracking-widest text-accent sm:text-sm">Pokédex do set</p>
          <p className="mt-1 text-3xl font-semibold sm:text-4xl">
            {caught}
            <span className="text-muted"> / {species.length}</span>
          </p>
          <p className="mt-1 text-sm text-muted sm:text-base">Pokémon diferentes que já aparecem na sua coleção</p>
        </div>
      </section>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filtrar Pokémon" className="flex w-full gap-0.5 overflow-x-auto rounded-full border border-border bg-surface p-1 lg:w-auto">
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
        <label className="block sm:w-72">
          <span className="sr-only">Buscar Pokémon por nome ou número</span>
          <input
            id="search-pokedex"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar nome ou #número..."
            className="w-full rounded-full border border-border bg-surface px-5 py-2.5 text-sm placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </label>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">Nenhum Pokémon encontrado.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {visible.map((s) => {
            const has = s.owned > 0
            const first = s.cards[0]
            return (
              <li key={s.dex}>
                <Link
                  href={`/carta/${first.numero_sequencial}`}
                  className={`group block overflow-hidden rounded-2xl border bg-surface transition duration-200 hover:-translate-y-1 hover:border-accent/60 ${
                    has ? 'border-success/40' : 'border-border'
                  }`}
                >
                  <div className={`relative flex aspect-square items-center justify-center bg-surface-2`}>
                    {s.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.image} alt={s.name} loading="lazy" className={`h-full w-full object-cover object-top ${has ? '' : 'opacity-40 grayscale'}`} />
                    ) : (
                      <span className="px-2 text-center text-sm text-muted">{s.name}</span>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-xs text-white/90">
                      #{String(s.dex).padStart(3, '0')}
                    </span>
                    {has && (
                      <span aria-label="Capturado" className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-success text-xs font-bold text-black">
                        ✓
                      </span>
                    )}
                  </div>
                  <div className="p-3">
                    <h2 className="truncate text-sm font-semibold">{s.name}</h2>
                    <p className="text-xs text-muted">
                      {s.owned}/{s.cards.length} {s.cards.length === 1 ? 'carta' : 'cartas'}
                    </p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
