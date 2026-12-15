-- Historico diario do valor da colecao (alimentado pelo cron de precos).
-- Seguro para rodar varias vezes.

CREATE TABLE IF NOT EXISTS public.colecao_historico (
  dia DATE PRIMARY KEY,
  valor_brl NUMERIC(12,2) NOT NULL,
  cartas INTEGER NOT NULL,
  copias INTEGER NOT NULL,
  cambio_usd_brl NUMERIC(8,4),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.colecao_historico IS 'Foto diaria do valor da colecao em R$ (cartas com quantidade > 0).';

ALTER TABLE public.colecao_historico ENABLE ROW LEVEL SECURITY;

-- Leitura publica (como as cartas); a escrita e feita so pelo cron com a service role
DROP POLICY IF EXISTS "Leitura publica do historico" ON public.colecao_historico;
CREATE POLICY "Leitura publica do historico"
  ON public.colecao_historico FOR SELECT
  TO anon, authenticated
  USING (true);

REVOKE INSERT, UPDATE, DELETE ON public.colecao_historico FROM anon, authenticated;
