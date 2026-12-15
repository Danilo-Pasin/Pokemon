'use client'

import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'
import { getBrowserClient } from '@/lib/supabase-browser'
import type { PokemonCard } from '@/lib/types'

/** Login do dono + ajuste de quantidade (otimista) compartilhado pelas telas com cartas. */
export function useCardEditing(setCards: Dispatch<SetStateAction<PokemonCard[]>>) {
  const [loggedIn, setLoggedIn] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = getBrowserClient()
    supabase.auth.getSession().then(({ data }) => setLoggedIn(!!data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setLoggedIn(!!session))
    return () => data.subscription.unsubscribe()
  }, [])

  async function changeQty(card: PokemonCard, delta: 1 | -1) {
    const previous = card.quantidade
    const next = Math.min(99, Math.max(0, previous + delta))
    if (next === previous) return
    setSaveError(null)
    // atualizacao otimista; desfaz se o banco recusar
    setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, quantidade: next } : c)))
    const { error } = await getBrowserClient().from('pokemon_cards').update({ quantidade: next }).eq('id', card.id)
    if (error) {
      setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, quantidade: previous } : c)))
      setSaveError('Não foi possível salvar. Verifique se você está logado.')
    }
  }

  return { loggedIn, setLoggedIn, saveError, changeQty }
}
