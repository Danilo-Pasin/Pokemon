CREATE TABLE IF NOT EXISTS public.pokemon_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  numero_sequencial INTEGER NOT NULL UNIQUE,
  nome_original TEXT NOT NULL,
  nome_pt_br TEXT,
  raridade TEXT NOT NULL DEFAULT 'common',
  set_origem TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'falta',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster lookups by rarity
CREATE INDEX IF NOT EXISTS idx_pokemon_cards_raridade ON public.pokemon_cards (raridade);

-- Create index for faster lookups by set origin
CREATE INDEX IF NOT EXISTS idx_pokemon_cards_set_origem ON public.pokemon_cards (set_origem);

-- Create index for faster lookups by status
CREATE INDEX IF NOT EXISTS idx_pokemon_cards_status ON public.pokemon_cards (status);

-- Comment on table
COMMENT ON TABLE public.pokemon_cards IS 'Tabela de cartas da colecao Pokemon TCG 30ª Aniversario (versao inglesa/International)';

-- Leitura publica (chave anon); escrita apenas via service role / painel
ALTER TABLE public.pokemon_cards ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura publica das cartas" ON public.pokemon_cards;
CREATE POLICY "Leitura publica das cartas"
  ON public.pokemon_cards FOR SELECT
  TO anon, authenticated
  USING (true);