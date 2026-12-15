-- Fase 1 do catalogo completo: colunas, tabela de sets, indices e resumo da Pokedex.
-- Seguro para rodar varias vezes. NAO altera quantidade, status nem as policies existentes.

ALTER TABLE public.pokemon_cards
  ADD COLUMN IF NOT EXISTS set_id TEXT,
  ADD COLUMN IF NOT EXISTS categoria TEXT,
  ADD COLUMN IF NOT EXISTS dex_ids INTEGER[],
  ADD COLUMN IF NOT EXISTS idioma TEXT NOT NULL DEFAULT 'pt',
  ADD COLUMN IF NOT EXISTS image_url_en TEXT;

-- Cartas ja existentes: o Pokemon principal vira a lista de Pokemon da carta
UPDATE public.pokemon_cards
  SET dex_ids = ARRAY[dex_id]
  WHERE dex_ids IS NULL AND dex_id IS NOT NULL;

-- As 199 cartas atuais pertencem aos sets 30th (celebration) e 30th-c (classic_collection)
UPDATE public.pokemon_cards SET set_id = '30th' WHERE set_origem = 'celebration' AND set_id IS NULL;
UPDATE public.pokemon_cards SET set_id = '30th-c' WHERE set_origem = 'classic_collection' AND set_id IS NULL;

CREATE TABLE IF NOT EXISTS public.sets (
  id TEXT PRIMARY KEY,
  nome TEXT NOT NULL,
  serie TEXT,
  lancamento DATE,
  total INTEGER,
  logo_url TEXT,
  symbol_url TEXT
);

ALTER TABLE public.sets ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Leitura publica dos sets" ON public.sets;
CREATE POLICY "Leitura publica dos sets"
  ON public.sets FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_pokemon_cards_set_id ON public.pokemon_cards (set_id);
CREATE INDEX IF NOT EXISTS idx_pokemon_cards_dex_ids ON public.pokemon_cards USING GIN (dex_ids);
CREATE INDEX IF NOT EXISTS idx_pokemon_cards_quantidade ON public.pokemon_cards (quantidade) WHERE quantidade > 0;

-- Resumo por Pokemon (usado pela Pokedex): total de cartas e quantas voce tem
CREATE OR REPLACE VIEW public.pokedex_resumo
WITH (security_invoker = true) AS
SELECT
  d AS dex_id,
  COUNT(*)::int AS total_cartas,
  COUNT(*) FILTER (WHERE c.quantidade > 0)::int AS cartas_tenho,
  COALESCE(SUM(c.quantidade), 0)::int AS copias,
  COUNT(DISTINCT c.set_id)::int AS total_sets
FROM public.pokemon_cards c
CROSS JOIN LATERAL UNNEST(c.dex_ids) AS d
GROUP BY d;

GRANT SELECT ON public.pokedex_resumo TO anon, authenticated;
