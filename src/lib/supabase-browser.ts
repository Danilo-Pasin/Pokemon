import { createBrowserClient } from '@supabase/ssr'

// Cliente do navegador: usado para login e para marcar "tenho/falta".
// A seguranca real fica no banco (RLS): so usuario autenticado altera `status`.
const create = () =>
  createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

let client: ReturnType<typeof create> | undefined

export const getBrowserClient = () => (client ??= create())
