'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { InstallButton } from './InstallButton'

const LINKS = [
  { href: '/', label: 'Coleção' },
  { href: '/pokedex', label: 'Pokédex' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const isActive = (href: string) => (href === '/' ? pathname === '/' || pathname.startsWith('/carta') : pathname.startsWith(href))

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 pt-[env(safe-area-inset-top)] backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-4 px-4 md:px-8">
        <Link href="/" aria-label="Catálogo Pokémon, ir para a coleção" className="flex items-center gap-2 font-semibold tracking-tight">
          <span aria-hidden className="h-6 w-6 rounded-full bg-gradient-to-br from-accent to-accent-2" />
          <span className="hidden sm:inline">Catálogo Pokémon</span>
        </Link>
        <nav aria-label="Principal" className="flex gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(l.href) ? 'page' : undefined}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                isActive(l.href) ? 'bg-surface-2 text-foreground' : 'text-muted hover:text-foreground'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto">
          <InstallButton />
        </div>
      </div>
    </header>
  )
}
