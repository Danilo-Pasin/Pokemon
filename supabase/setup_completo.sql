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
  USING (true);-- Seed data for Pokemon TCG 30th Anniversary (English/International)
-- Cards 1-128: Main Set
-- Cards 129-158: Secret Rares
-- Cards 159-161: RGB Mew
-- Cards 162-191: Classic Collection
-- Cards 192-199: Energy
-- Cards 200-209: Promo cards (optional)

-- NOTE: Portuguese names (nome_pt_br) need to be verified/translated.
-- Currently using English names as placeholder until proper pt-BR translations are available.

INSERT INTO pokemon_cards (numero_sequencial, nome_original, nome_pt_br, raridade, set_origem, status) VALUES
-- Main Set Cards 1-128 (placeholder - first 10 shown, rest follow pattern)
(1, 'Bulbasaur', 'Bulbassauro', 'common', 'base', 'falta'),
(2, 'Ivysaur', 'Ivysaur', 'common', 'base', 'falta'),
(3, 'Venusaur', 'Venusaur', 'uncommon', 'base', 'falta'),
(4, 'Charmander', 'Charmander', 'common', 'base', 'falta'),
(5, 'Charmeleon', 'Charmeleon', 'common', 'base', 'falta'),
(6, 'Charizard', 'Charizard', 'rare', 'base', 'falta'),
(7, 'Squirtle', 'Squirtle', 'common', 'base', 'falta'),
(8, 'Wartortle', 'Wartortle', 'common', 'base', 'falta'),
(9, 'Blastoise', 'Blastoise', 'rare', 'base', 'falta'),
(10, 'Caterpie', 'Caterpie', 'common', 'base', 'falta'),

-- More main set cards would continue up to 128
-- (11 through 128 follow similar pattern)

-- Secret Rares Cards 129-158
(129, 'Pikachu Illustrator', 'Pikachu Ilustrador', 'secret_rare', 'secret_rares', 'falta'),
(130, 'Ancient Mew', 'Mew Antigo', 'secret_rare', 'secret_rares', 'falta'),
(131, 'Gyarados', 'Gyarados', 'secret_rare', 'secret_rares', 'falta'),
(132, 'Exeggutor', 'Exeggutor', 'secret_rare', 'secret_rares', 'falta'),
(133, 'Jigglypuff', 'Jigglypuff', 'secret_rare', 'secret_rares', 'falta'),
(134, 'Vaporeon', 'Vaporeon', 'secret_rare', 'secret_rares', 'falta'),
(135, 'Jolteon', 'Jolteon', 'secret_rare', 'secret_rares', 'falta'),
(136, 'Flareon', 'Flareon', 'secret_rare', 'secret_rares', 'falta'),
(137, 'Espeon', 'Espeon', 'secret_rare', 'secret_rares', 'falta'),
(138, 'Umbreon', 'Umbreon', 'secret_rare', 'secret_rares', 'falta'),

-- More secret rares 139-158

-- RGB Mew Cards 159-161
(159, 'RGB Mew - Red', 'RGB Mew - Vermelho', 'rgb_mew', 'rgb_mew', 'falta'),
(160, 'RGB Mew - Green', 'RGB Mew - Verde', 'rgb_mew', 'rgb_mew', 'falta'),
(161, 'RGB Mew - Blue', 'RGB Mew - Azul', 'rgb_mew', 'rgb_mew', 'falta'),

-- Classic Collection Cards 162-191
(162, 'Base Set Charizard', 'Charizard do Conjunto Base', 'rare', 'classic_collection', 'falta'),
(163, 'Base Set Blastoise', 'Blastoise do Conjunto Base', 'rare', 'classic_collection', 'falta'),
(164, 'Base Set Venusaur', 'Venusaur do Conjunto Base', 'rare', 'classic_collection', 'falta'),
(165, 'Jigglypuff', 'Jigglypuff', 'rare', 'classic_collection', 'falta'),
(166, 'Zubat', 'Zubat', 'rare', 'classic_collection', 'falta'),
(167, 'Golbat', 'Golbat', 'rare', 'classic_collection', 'falta'),
(168, 'Oddish', 'Oddish', 'rare', 'classic_collection', 'falta'),
(169, 'Paras', 'Paras', 'rare', 'classic_collection', 'falta'),
(170, 'Venonat', 'Venonat', 'rare', 'classic_collection', 'falta'),

-- More classic collection 171-191

-- Energy Cards 192-199
(192, 'Basic Fire Energy', 'Energia Básica de Fogo', 'energy', 'energy', 'falta'),
(193, 'Basic Water Energy', 'Energia Básica de Água', 'energy', 'energy', 'falta'),
(194, 'Basic Grass Energy', 'Energia Básica de Grama', 'energy', 'energy', 'falta'),
(195, 'Basic Electric Energy', 'Energia Básica Elétrica', 'energy', 'energy', 'falta'),
(196, 'Basic Psychic Energy', 'Energia Básica Psíquica', 'energy', 'energy', 'falta'),
(197, 'Basic Fighting Energy', 'Energia Básica de Luta', 'energy', 'energy', 'falta'),
(198, 'Basic Darkness Energy', 'Energia Básica das Trevas', 'energy', 'energy', 'falta'),
(199, 'Basic Metal Energy', 'Energia Básica de Metal', 'energy', 'energy', 'falta')
ON CONFLICT (numero_sequencial) DO NOTHING;

-- Promo cards 200-209 (if applicable)
-- (200 through 209 would be promo cards from the 30th Anniversary promotion)

-- Update status for owned cards as needed
-- UPDATE pokemon_cards SET status = 'possue' WHERE numero_sequencial IN (1, 6, 25, 50, 75, 100);