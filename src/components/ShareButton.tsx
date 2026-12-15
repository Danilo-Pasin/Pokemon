'use client'

import { useState } from 'react'

/** Compartilha a pagina atual (Web Share API) ou copia o link como alternativa. */
export function ShareButton({ title, text }: { title: string; text?: string }) {
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // usuario cancelou o compartilhamento
    }
  }

  return (
    <button
      id="btn-compartilhar"
      type="button"
      onClick={share}
      className="rounded-full border border-border px-4 py-2 text-sm text-muted transition-colors hover:text-foreground"
    >
      {copied ? 'Link copiado!' : 'Compartilhar'}
    </button>
  )
}
