# Catálogo Pokémon TCG — 30º Aniversário

PWA em Next.js (App Router) + Supabase para acompanhar a coleção do set **30th Celebration** (+ Classic Collection e energias): progresso, cartas repetidas, Pokédex e preços.

Site: https://www.catalogopokemon.site

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # preencha com as chaves do seu projeto Supabase
npm run dev
```

Variáveis de ambiente:

| Variável | Onde | Para quê |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | local + Vercel | URL do projeto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | local + Vercel | Chave pública (somente leitura via RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | **só Vercel** (nunca `NEXT_PUBLIC_`) | Atualização de preços (cron) |
| `CRON_SECRET` | só Vercel | Protege `/api/cron/prices` |

## Banco de dados (Supabase → SQL Editor, nesta ordem)

1. `supabase/migrations/20241001_001_pokemon_cards.sql` — tabela e leitura pública (RLS)
2. `supabase/setup_v2.sql` — 199 cartas reais (gerado do TCGdex), imagens, Pokédex e preços
3. `supabase/quantidade.sql` — coluna `quantidade` (repetidas) e permissões de escrita

Depois crie seu usuário em **Authentication → Users** e **desative novos cadastros**
(Sign In / Providers → "Allow new users to sign up"). Só o usuário logado altera a quantidade.

Para regenerar os dados das cartas: `node scripts/generate-seed.mjs` e cole o novo `supabase/setup_v2.sql`
(não apaga a sua quantidade de cartas).

## Recursos

- Coleção com abas Todas / Tenho / Faltam / Repetidos, busca e progresso
- Modo edição (login): `−` / `+` por carta, com quantidade
- Página de detalhe da carta e Pokédex do set
- Preços (US$ / €) atualizados 1x/dia via Vercel Cron (`vercel.json`)
- PWA: instalável, funciona offline nas páginas já visitadas (`public/sw.js`)

## Deploy

Vercel, com deploy automático a cada push na `main`. Node 22.x recomendado.
