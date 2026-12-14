-- Quantidade por carta (permite repetidas). Seguro para rodar varias vezes.
-- Regra: quantidade 0 = falta, 1 = tenho, 2+ = tenho com repetidas (quantidade - 1).

ALTER TABLE public.pokemon_cards
  ADD COLUMN IF NOT EXISTS quantidade INTEGER NOT NULL DEFAULT 0;

ALTER TABLE public.pokemon_cards DROP CONSTRAINT IF EXISTS pokemon_cards_quantidade_check;
ALTER TABLE public.pokemon_cards
  ADD CONSTRAINT pokemon_cards_quantidade_check CHECK (quantidade BETWEEN 0 AND 99);

-- Migra o que ja estava marcado como "tenho"
UPDATE public.pokemon_cards SET quantidade = 1 WHERE status = 'possue' AND quantidade = 0;

-- Mantem `status` coerente com `quantidade` (compatibilidade)
CREATE OR REPLACE FUNCTION public.sync_status_from_quantidade() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.status := CASE WHEN NEW.quantidade > 0 THEN 'possue' ELSE 'falta' END;
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_sync_status ON public.pokemon_cards;
CREATE TRIGGER trg_sync_status
  BEFORE INSERT OR UPDATE OF quantidade ON public.pokemon_cards
  FOR EACH ROW EXECUTE FUNCTION public.sync_status_from_quantidade();

-- Permissao: usuario logado altera somente a quantidade (nao mais o status diretamente)
REVOKE UPDATE ON public.pokemon_cards FROM anon, authenticated;
GRANT UPDATE (quantidade) ON public.pokemon_cards TO authenticated;

DROP POLICY IF EXISTS "Usuario logado altera status" ON public.pokemon_cards;
DROP POLICY IF EXISTS "Usuario logado altera quantidade" ON public.pokemon_cards;
CREATE POLICY "Usuario logado altera quantidade"
  ON public.pokemon_cards FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (quantidade BETWEEN 0 AND 99);
