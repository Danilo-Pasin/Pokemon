import { Suspense } from 'react'
import { getCards, getValueHistory } from '@/lib/cards'
import { getFxRates } from '@/lib/fx'
import { CardBrowser } from '@/components/CardBrowser'
import { ValueChart } from '@/components/ValueChart'

async function Cards() {
  const [{ cards, error }, fx, history] = await Promise.all([getCards(), getFxRates(), getValueHistory()])

  if (error) {
    return (
      <p className="rounded-2xl border border-accent/40 bg-accent/10 p-6 text-accent">
        Erro ao carregar cartas. Verifique a conexão com o Supabase e execute as migrações.
      </p>
    )
  }

  if (cards.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-border p-10 text-center text-muted">
        Nenhuma carta encontrada. Execute a migração SQL primeiro.
      </p>
    )
  }

  return (
    <>
      <CardBrowser cards={cards} fx={fx} />
      <ValueChart points={history} />
    </>
  )
}

function CardsSkeleton() {
  return (
    <div aria-busy="true" className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="aspect-[5/7] animate-pulse rounded-2xl bg-surface" />
      ))}
    </div>
  )
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8 md:py-12">
      <header className="mb-8 md:mb-10">
        <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent">Pokémon TCG</p>
        <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Coleção 30º Aniversário</h1>
        <p className="mt-2 text-muted">30th Celebration + Classic Collection + energias • versão inglesa/internacional</p>
      </header>

      <Suspense fallback={<CardsSkeleton />}>
        <Cards />
      </Suspense>
    </main>
  )
}