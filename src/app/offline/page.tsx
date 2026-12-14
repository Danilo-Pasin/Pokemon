import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sem conexão',
  robots: { index: false },
}

export default function OfflinePage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <p aria-hidden className="text-6xl">📡</p>
      <h1 className="mt-4 text-3xl font-semibold">Você está sem conexão</h1>
      <p className="mt-2 text-muted">
        As páginas que você já abriu continuam disponíveis. Reconecte-se para carregar dados novos.
      </p>
      <Link href="/" className="mt-6 rounded-full bg-accent-strong px-6 py-2.5 text-sm font-medium text-white hover:opacity-90">
        Tentar novamente
      </Link>
    </main>
  )
}
