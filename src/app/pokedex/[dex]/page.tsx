import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { getCardsByDex } from '@/lib/cards'
import { getFxRates } from '@/lib/fx'
import { GENERATIONS, artworkUrl } from '@/lib/generations'
import { PokemonCards } from '@/components/PokemonCards'
import { ShareButton } from '@/components/ShareButton'
import dexData from '@/data/pokedex.json'

const DEX = dexData as { id: number; name: string }[]

export async function generateMetadata({ params }: { params: Promise<{ dex: string }> }): Promise<Metadata> {
  const { dex } = await params
  const entry = DEX.find((e) => e.id === Number(dex))
  return {
    title: entry ? `${entry.name} · Pokédex` : 'Pokémon',
    description: entry
      ? `Todas as cartas de ${entry.name} (#${entry.id}) de todos os sets, com progresso do Master Set e valor em reais.`
      : 'Cartas do Pokémon.',
  }
}

async function Detail({ params }: { params: Promise<{ dex: string }> }) {
  const { dex } = await params
  const n = Number(dex)
  const entry = Number.isInteger(n) ? DEX.find((e) => e.id === n) : undefined
  if (!entry) notFound()

  const [{ cards, sets, error }, fx] = await Promise.all([getCardsByDex(n), getFxRates()])
  const gen = GENERATIONS.find((g) => n >= g.from && n <= g.to)
  const setCount = new Set(cards.map((c) => c.set_id)).size

  return (
    <>
      <header className="fade-up mb-8 flex items-center gap-5 rounded-3xl border border-border bg-surface/80 p-5 sm:p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={artworkUrl(n)} alt={entry.name} width={128} height={128} className="h-28 w-28 shrink-0 object-contain sm:h-36 sm:w-36" />
        <div className="min-w-0">
          <p className="text-sm uppercase tracking-widest text-accent">
            #{String(n).padStart(3, '0')}
            {gen ? ` · ${gen.label}` : ''}
          </p>
          <h1 className="mt-1 truncate text-4xl font-semibold tracking-tight">{entry.name}</h1>
          <p className="mt-1 text-muted">
            {cards.length} {cards.length === 1 ? 'carta' : 'cartas'} · {setCount} {setCount === 1 ? 'set' : 'sets'}
          </p>
        </div>
      </header>

      {error ? (
        <p className="rounded-2xl border border-accent/40 bg-accent/10 p-6 text-accent">Erro ao carregar as cartas.</p>
      ) : cards.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">Nenhuma carta encontrada para este Pokémon.</p>
      ) : (
        <PokemonCards cards={cards} sets={[...sets.entries()]} fx={fx} />
      )}

      <nav aria-label="Navegar entre Pokémon" className="mt-8 flex flex-wrap items-center gap-3">
        {n > 1 && (
          <Link href={`/pokedex/${n - 1}`} className="rounded-full border border-border px-4 py-2 text-sm text-muted hover:text-foreground">
            ← Anterior
          </Link>
        )}
        <Link href="/pokedex" className="rounded-full border border-border px-4 py-2 text-sm text-muted hover:text-foreground">
          Voltar à Pokédex
        </Link>
        <ShareButton title={`${entry.name} · Pokédex`} text={`Minhas cartas de ${entry.name}`} />
        {n < DEX.length && (
          <Link href={`/pokedex/${n + 1}`} className="rounded-full bg-accent-strong px-4 py-2 text-sm font-medium text-white hover:opacity-90">
            Próximo →
          </Link>
        )}
      </nav>
    </>
  )
}

export default function PokemonPage({ params }: { params: Promise<{ dex: string }> }) {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <Suspense fallback={<div aria-busy="true" className="h-64 animate-pulse rounded-3xl bg-surface" />}>
        <Detail params={params} />
      </Suspense>
    </main>
  )
}
