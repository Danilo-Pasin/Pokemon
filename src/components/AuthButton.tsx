'use client'

import { useState } from 'react'
import { getBrowserClient } from '@/lib/supabase-browser'

type Props = {
  loggedIn: boolean
  onSignedOut: () => void
}

export function AuthButton({ loggedIn, onSignedOut }: Props) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function signIn(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const { error } = await getBrowserClient().auth.signInWithPassword({ email, password })
    setBusy(false)
    if (error) {
      setError('E-mail ou senha incorretos.')
      return
    }
    setPassword('')
    setOpen(false)
  }

  async function signOut() {
    await getBrowserClient().auth.signOut()
    onSignedOut()
  }

  if (loggedIn) {
    return (
      <button
        id="btn-sair"
        onClick={signOut}
        className="rounded-full border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-foreground"
      >
        Sair do modo edição
      </button>
    )
  }

  return (
    <>
      <button
        id="btn-entrar"
        onClick={() => setOpen(true)}
        className="rounded-full border border-border px-4 py-2 text-sm text-muted transition-colors hover:border-accent hover:text-foreground"
      >
        Entrar
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        >
          <form
            onSubmit={signIn}
            onClick={(e) => e.stopPropagation()}
            className="fade-up w-full max-w-sm rounded-3xl border border-border bg-surface p-6"
          >
            <h2 id="login-title" className="text-xl font-semibold">
              Entrar
            </h2>
            <p className="mt-1 text-sm text-muted">Só o dono da coleção pode marcar as cartas.</p>

            <label className="mt-5 block text-sm">
              E-mail
              <input
                id="login-email"
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </label>
            <label className="mt-3 block text-sm">
              Senha
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border bg-surface-2 px-4 py-2.5 focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
              />
            </label>

            {error && (
              <p role="alert" className="mt-3 text-sm text-accent">
                {error}
              </p>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full border border-border py-2.5 text-sm text-muted hover:text-foreground"
              >
                Cancelar
              </button>
              <button
                id="login-submit"
                type="submit"
                disabled={busy}
                className="flex-1 rounded-full bg-accent-strong py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {busy ? 'Entrando...' : 'Entrar'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  )
}
