'use client'

import { useState } from 'react'

export type Achievement = { id: string; title: string; description: string; current: number; target: number }

/** Painel de conquistas (estilo da referencia): proxima conquista + lista completa. */
export function Achievements({ items }: { items: Achievement[] }) {
  const [open, setOpen] = useState(false)
  const unlocked = items.filter((a) => a.current >= a.target)
  const next = items.filter((a) => a.current < a.target).sort((a, b) => b.current / b.target - a.current / a.target)[0]

  return (
    <section aria-label="Conquistas" className="mb-6 rounded-3xl border border-border bg-surface/80 p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-widest text-accent-2">Conquistas</h2>
        <button
          id="btn-conquistas"
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="rounded-full border border-border bg-surface-2 px-3 py-1 text-xs text-muted transition-colors hover:text-foreground"
        >
          {unlocked.length} de {items.length} desbloqueadas {open ? '▴' : '▾'}
        </button>
      </div>

      {next ? (
        <div className="mt-4 rounded-2xl border border-border bg-surface-2 p-4">
          <p className="text-xs uppercase tracking-wider text-muted">Próxima conquista</p>
          <p className="mt-1 font-semibold">{next.title}</p>
          <p className="text-sm text-muted">{next.description}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-accent-strong" style={{ width: `${Math.min(100, (next.current / next.target) * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs tabular-nums text-muted">
            {next.current} / {next.target}
          </p>
        </div>
      ) : (
        <p className="mt-4 rounded-2xl border border-success/40 bg-success/10 p-4 text-success">Todas as conquistas desbloqueadas!</p>
      )}

      {open && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {items.map((a) => {
            const done = a.current >= a.target
            return (
              <li key={a.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${done ? 'border-success/40 bg-success/10' : 'border-border bg-surface-2'}`}>
                <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-success text-black' : 'bg-border text-muted'}`}>
                  {done ? '✓' : '•'}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{a.title}</p>
                  <p className="truncate text-xs text-muted">
                    {done ? a.description : `${a.description} (${a.current}/${a.target})`}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
