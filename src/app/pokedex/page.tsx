import type { Metadata } from 'next'
import { Suspense } from 'react'
import { getDexSummary } from '@/lib/cards'
import { PokedexBrowser } from '@/components/PokedexBrowser'

export const metadata: Metadata = {
  title: 'Pokédex',
  description: 'Pokédex nacional com os 1025 Pokémon e quais já estão na minha coleção de cartas.',
}

async function Species() {
  const { summary, error } = await getDexSummary()
  if (error) {
    return <p className="rounded-2xl border border-accent/40 bg-accent/10 p-6 text-accent">Erro ao carregar a Pokédex.</p>
  }
  return <PokedexBrowser summary={summary} />
}

export default function PokedexPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <header className="mb-8 md:mb-10">
        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">Pokémon TCG</p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Pokédex</h1>
        <p className="mt-2 text-muted">Todos os Pokémon, por geração, e quais você já capturou em carta.</p>
      </header>
      <Suspense fallback={<div aria-busy="true" className="h-64 animate-pulse rounded-3xl bg-surface" />}>
        <Species />
      </Suspense>
    </main>
  )
}
