-- Permissoes de escrita: somente usuario autenticado, e somente a coluna "status".
-- Rode no SQL Editor do Supabase. Seguro para rodar varias vezes.

REVOKE UPDATE ON public.pokemon_cards FROM anon, authenticated;
GRANT UPDATE (status) ON public.pokemon_cards TO authenticated;

DROP POLICY IF EXISTS "Usuario logado altera status" ON public.pokemon_cards;
CREATE POLICY "Usuario logado altera status"
  ON public.pokemon_cards FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (status IN ('possue', 'falta'));
