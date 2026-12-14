'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { PokemonCard } from '@/lib/types'
import { GENERATIONS, artworkUrl, spriteUrl } from '@/lib/generations'
import dexData from '@/data/pokedex.json'
import { ProgressRing } from './ProgressRing'

type Entry = { id: number; name: string }
type Species = { dex: number; name: string; cards: PokemonCard[]; owned: number }
type Tab = 'all' | 'caught' | 'missing'

const DEX = dexData as Entry[]

export function PokedexBrowser({ cards }: { cards: PokemonCard[] }) {
  const [tab, setTab] = useState<Tab>('all')
  const [query, setQuery] = useState('')
  const [gen, setGen] = useState<number>(0) // 0 = nacional
  const [panelOpen, setPanelOpen] = useState(false)

  // Todos os Pokemon da Pokedex nacional, cruzados com as cartas da colecao por dex_id
  const species = useMemo(() => {
    const byDex = new Map<number, PokemonCard[]>()
    for (const c of cards) {
      if (!c.dex_id) continue
      byDex.set(c.dex_id, [...(byDex.get(c.dex_id) ?? []), c])
    }
    return DEX.map((e): Species => {
      const own = byDex.get(e.id) ?? []
      return { dex: e.id, name: e.name, cards: own, owned: own.filter((c) => c.quantidade > 0).length }
    })
  }, [cards])

  const genStats = useMemo(
    () =>
      GENERATIONS.map((g) => {
        const list = species.filter((s) => s.dex >= g.from && s.dex <= g.to)
        return { ...g, total: list.length, caught: list.filter((s) => s.owned > 0).length }
      }),
    [species]
  )
  const nationalCaught = species.filter((s) => s.owned > 0).length

  const current = gen === 0 ? null : genStats.find((g) => g.id === gen)!
  const scoped = current ? species.filter((s) => s.dex >= current.from && s.dex <= current.to) : species
  const caught = current ? current.caught : nationalCaught
  const percent = scoped.length ? Math.round((caught / scoped.length) * 100) : 0

  const q = query.trim().toLowerCase()
  const visible = scoped.filter((s) => {
    if (tab === 'caught' && s.owned === 0) return false
    if (tab === 'missing' && s.owned > 0) return false
    return !q || s.name.toLowerCase().includes(q) || String(s.dex) === q.replace('#', '')
  })

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'all', label: 'Todos', count: scoped.length },
    { id: 'caught', label: 'Capturados', count: caught },
    { id: 'missing', label: 'Faltam', count: scoped.length - caught },
  ]

  const title = current ? `${current.label} · ${current.region}` : 'Pokédex Nacional'

  return (
    <>
      <section className="fade-up mb-6 rounded-3xl border border-border bg-surface/80 p-5 backdrop-blur sm:mb-8 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4 sm:flex-nowrap">
          <ProgressRing percent={percent} size={96} />
          <div className="min-w-0 flex-1">
            <p className="text-xs uppercase tracking-widest text-accent sm:text-sm">{title}</p>
            <p className="mt-1 text-3xl font-semibold sm:text-4xl">
              {caught}
              <span className="text-muted"> / {scoped.length}</span>
            </p>
            <p className="mt-1 text-sm text-muted sm:text-base">
              {scoped.length - caught} {scoped.length - caught === 1 ? 'Pokémon falta' : 'Pokémon faltam'} na sua coleção de cartas
            </p>
          </div>
          <button
            id="btn-geracoes"
            type="button"
            aria-expanded={panelOpen}
            aria-controls="painel-geracoes"
            onClick={() => setPanelOpen((v) => !v)}
            className="w-full rounded-full border border-border bg-surface-2 px-5 py-2.5 text-sm font-medium transition-colors hover:border-accent/60 sm:w-auto"
          >
            {current ? `${current.label} · ${current.region}` : 'Todas as gerações'} {panelOpen ? '▴' : '▾'}
          </button>
        </div>

        {panelOpen && (
          <div id="painel-geracoes" role="group" aria-label="Escolher geração" className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-5 sm:grid-cols-3 lg:grid-cols-5">
            {[{ id: 0, label: 'Nacional', region: 'Todas', icon: 25, total: species.length, caught: nationalCaught }, ...genStats].map((g) => {
              const active = gen === g.id
              const pct = g.total ? (g.caught / g.total) * 100 : 0
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setGen(g.id)
                    setPanelOpen(false)
                  }}
                  className={`rounded-2xl border p-3 text-left transition-colors hover:border-accent/60 ${
                    active ? 'border-accent bg-accent/10' : 'border-border bg-surface-2'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={spriteUrl(g.icon)} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 [image-rendering:pixelated]" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{g.label}</p>
                      <p className="truncate text-xs text-muted">{g.region}</p>
                    </div>
                  </div>
                  <p className="mt-2 text-xs tabular-nums text-muted">
                    {g.caught} / {g.total}
                  </p>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-border">
                    <div className="h-full rounded-full bg-accent-strong" style={{ width: `${pct}%` }} />
                  </div>
                </button>
              )
            })}
          </div>
        )}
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
            const body = (
              <>
                <div className="relative flex aspect-square items-center justify-center bg-surface-2 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={artworkUrl(s.dex)}
                    alt={s.name}
                    width={475}
                    height={475}
                    loading="lazy"
                    decoding="async"
                    className={`h-full w-full object-contain ${has ? '' : 'opacity-40 brightness-75 grayscale'}`}
                  />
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
                    {has ? `${s.owned}/${s.cards.length} ${s.cards.length === 1 ? 'carta' : 'cartas'}` : s.cards.length > 0 ? `0/${s.cards.length} cartas` : 'Sem carta no set'}
                  </p>
                </div>
              </>
            )
            const cls = `group block overflow-hidden rounded-2xl border bg-surface transition duration-200 ${
              has ? 'border-success/40' : 'border-border'
            }`
            return (
              <li key={s.dex} style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto 260px' }}>
                {s.cards.length > 0 ? (
                  <Link href={`/carta/${s.cards[0].numero_sequencial}`} className={`${cls} hover:-translate-y-1 hover:border-accent/60`}>
                    {body}
                  </Link>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
