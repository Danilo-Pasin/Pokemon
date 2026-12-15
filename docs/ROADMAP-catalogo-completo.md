# Marco: Catálogo completo + Pokédex por Pokémon (roadmap)

> Documento de retomada. Escrito em 2026-12-14. Quem for implementar (humano ou agente) deve ler a seção **1. Contexto** antes de tocar no código.

## STATUS DE EXECUÇÃO (atualizado em 2026-12-15)

| Fase | Estado |
|---|---|
| Decisões (seção 3) | Resolvidas |
| 1 Catálogo completo | **Feita.** 14.204 cartas e 126 sets no banco; as 199 originais com quantidades idênticas (80 cópias antes e depois). Rodar de novo `node scripts/fetch-catalog.mjs` e `node scripts/import-catalog.mjs` atualiza o catálogo sem mexer em quantidades. |
| 2 Página do Pokémon | **Feita** (`/pokedex/[dex]`, com −/+ quando logado). |
| 3 Set / Master Set | **Feita** na Pokédex (toggle Set / Master Set) e na página do Pokémon (progresso do Master Set + sets com carta sua). |
| 4 Ordenação, filtros, chips | **Feita** (ordenar na coleção, na Pokédex e na página do Pokémon; filtros por set e raridade; chips removíveis). **Pendente:** visualização em lista e busca global. |
| 5 Conquistas e extras | **Feita em parte:** 19 conquistas na Pokédex e botão Compartilhar na página do Pokémon. **Pendente:** histórico de preços (tabela `price_history` + gráfico, exige SQL novo) e alternar pt/EN. |

Notas da execução:
- Raridades ficaram em português (as 199 originais foram traduzidas no banco).
- O cron de preços atualiza as cartas que você tem + 150 em rodízio por dia.
- A home mostra só a coleção (set de 30 anos + cartas com quantidade > 0).

## 0. Objetivo do marco

Hoje o site cataloga só as 199 cartas do set **30th Celebration + Classic Collection + energias**. O objetivo é evoluir para algo como o app de referência do Danilo:

- Uma **Pokédex nacional** (já existe, 1025 Pokémon) em que cada Pokémon abre uma **página própria com todas as cartas daquele Pokémon, de todos os sets**.
- Progresso **Set** (tenho ao menos 1 carta do Pokémon) e **Master Set** (tenho todas as cartas dele), **valor total em R$**, ordenação/filtros ricos e **conquistas**.
- A coleção real do Danilo é **pt-BR**, então a base é o catálogo em **português**.

Referências visuais (screenshots do app de referência, enviadas pelo Danilo na conversa):
1. Tela de uma geração: seletor de geração no topo, caught/missing, barra de progresso, painel "Achievements (0 of 19)", chip do filtro ativo, botão de ordenação, grade de ~9 colunas com status "Missing".
2. Tela do Pokémon (Froakie): título com `#656 · Generation 6 · 24 cards · 20 sets · EN`, toggle **Set / Master Set** (`0/24`, `0/41`), **Total value R$**, grade com todas as cartas, botões de visualização (grade/lista), idioma, compartilhar e busca.

## 1. Contexto do projeto (estado em 2026-12-14)

### Pessoas e regras
- Usuário: Danilo (pt-BR). **Responder em português, conciso**, com links `file://` para arquivos.
- Regra do workspace ([AGENTS.md](../AGENTS.md)): o Next.js é a v16 com mudanças incompatíveis. **Ler `node_modules/next/dist/docs/` antes de escrever código Next.**
- Ele executa os SQLs no **SQL Editor do Supabase** dele. O MCP do Supabase do ambiente do agente aponta para **outro projeto**, então **não usar o MCP para escrever**. O agente gera o `.sql` (e pode copiar com `pbcopy`) e ele roda.
- Nunca expor ou commitar segredos. A `SUPABASE_SERVICE_ROLE_KEY` e o `CRON_SECRET` existem **só nas variáveis de ambiente da Vercel**.
- Preservar comentários existentes que não tenham a ver com a mudança.

### Infra
| Item | Valor |
|---|---|
| Repositório | https://github.com/Danilo-Pasin/Pokemon (branch `main`) |
| Deploy | Vercel, automático a cada push na `main` |
| Site | https://www.catalogopokemon.site (o domínio raiz redireciona para `www`) |
| Supabase (projeto do app) | ref `rwsqhevqgkffruzxewbw` |
| Cron | `vercel.json`: `0 9 * * *` (1x/dia, limite do plano Hobby), rota `/api/cron/prices` |
| Node local | 20 (o Supabase avisa que está obsoleto; recomendado 22 na Vercel) |

### Stack
Next.js 16.5.1 (Turbopack, `cacheComponents` e `partialPrefetching` ligados), React 19, Tailwind 4, Supabase (`@supabase/ssr`), PWA com service worker próprio.

**Regras do Cache Components (já causaram erro):** acesso a dados e `usePathname` precisam estar dentro de `<Suspense>`. Seguir o padrão atual: página síncrona com `<Suspense fallback>` envolvendo um componente `async`.

### Banco hoje (`pokemon_cards`)
Colunas: `id`, `numero_sequencial`, `nome_original`, `nome_pt_br`, `raridade`, `set_origem`, `status`, `quantidade` (0–99; um trigger mantém `status` sincronizado), `image_url`, `local_id`, `tcgdex_id`, `dex_id`, `price_eur`, `price_usd`, `prices_updated_at`.
Pendente na conta do Danilo: `supabase/imagens_pt.sql` adiciona `image_url_en` e troca as imagens para pt (158 de 199 cartas).

- **RLS:** leitura pública. `UPDATE` de `quantidade` só para o role `authenticated` (grant de coluna + policy). Só o dono edita. Há login pelo Supabase Auth (cadastro público deve estar desligado).
- Arquivos SQL em [supabase/](../supabase): `migrations/20241001_001_pokemon_cards.sql`, `setup_v2.sql` (199 cartas), `quantidade.sql`, `imagens.sql`, `imagens_pt.sql`.

### Código relevante
| Arquivo | Papel |
|---|---|
| `src/lib/cards.ts` | `getCards()` / `getCardByNumber()` (lê tudo de `pokemon_cards`) |
| `src/lib/fx.ts` | câmbio USD/EUR→BRL (AwesomeAPI, revalida 1h) e `priceBRL`/`formatBRL` |
| `src/lib/generations.ts` | 9 gerações (faixas de dex), URLs de arte/sprite |
| `src/data/pokedex.json` | 1025 Pokémon `{id, name}` (gerado por `scripts/generate-pokedex.mjs`) |
| `src/components/CardBrowser.tsx` | home: abas Todas/Tenho/Faltam/Repetidos, busca, filtro de raridade, login, −/+ |
| `src/components/PokedexBrowser.tsx` | Pokédex nacional, painel de gerações, abas, busca |
| `src/app/carta/[numero]/page.tsx` | detalhe da carta (preços BRL/USD/EUR) |
| `public/sw.js` | service worker (offline, cache de imagens de 4 hosts, máx. 400) |
| `scripts/` | `generate-seed.mjs`, `generate-images.mjs`, `generate-images-pt.mjs`, `generate-pokedex.mjs` |

Qualidade já conquistada e que **não pode regredir**: Lighthouse mobile 100/100/100/100 em `/`, `/pokedex` e `/carta/6`; offline funcional; `npm run lint` e `npm run build` limpos.

## 2. Dados: o que sabemos do TCGdex (medido em 2026-12-14)

API: `https://api.tcgdex.net/v2/{lang}/...` (gratuita, sem chave). Idioma `pt` (o `pt-br` não existe).

| Fato | Valor |
|---|---|
| Cartas em `pt` | **14.196** (13.032 com imagem) |
| Cartas em `en` | 23.919 |
| Sets em `pt` | 126 |
| Froakie (#656) | 24 cartas em `en`, 13 em `pt` |
| Filtro por Pokémon | `GET /v2/{lang}/cards?dexId=656` (retorna `id`, `localId`, `name`, `image?`) |
| Listagem de set | `GET /v2/pt/sets/{id}` com `cards[]` |
| Carta completa | `GET /v2/pt/cards/{id}` (traz `dexId[]`, `rarity`, `set`, `variants`, `variants_detailed` com `pricing`) |
| Imagem | `{image}/high.webp` (ou `/low.webp`); só existe se a carta tem o campo `image` |
| Preços | em `pricing.tcgplayer` (USD) e `pricing.cardmarket` (EUR), por carta e por variante; ids de produto em `variants_detailed[].thirdParty` |

Armadilhas já vividas:
- Sob concorrência alta vem `ECONNRESET`. Usar **concorrência 3–4 com retry e backoff**.
- Energias básicas não estão na API (ficaram com ids manuais `energy-*`).
- Cartas sem versão pt: Classic Collection (30), Mews RGB (3). Elas usam imagens do TCGplayer (`product-images.tcgplayer.com/{productId}.jpg`) ou do pokemontcg.io (energias).
- Imagens `raw.githubusercontent.com/PokeAPI/sprites/...` (arte oficial dos Pokémon) funcionam para 1–1025.
- A PokéAPI não tem nomes em pt-BR. A Pokédex usa o nome em inglês.

## 3. Decisões (RESOLVIDAS em 2026-12-15)

O Danilo pediu para executar o plano e começar pelas decisões; adotei as recomendações abaixo (ele pode reverter depois):

1. **Idioma do catálogo:** só `pt` (coluna `idioma` já criada para uma fase opcional com EN).
2. **Master Set:** 1 carta por (set, número). Variações normal/reverse/holo **não** são contadas separadamente.
3. **Quantidade:** continua 1 número por carta (`quantidade`).
4. **As 199 cartas atuais:** mantidas, com quantidades intactas. A importação casa por `tcgdex_id` e **nunca altera** `quantidade`, `status`, `numero_sequencial` nem `image_url` delas.
5. **Preços:** por carta em USD/EUR com conversão para BRL, como hoje.
6. **Como importar os dados:** script local (`scripts/import-catalog.mjs`) grava no Supabase pela API REST usando a `SUPABASE_SERVICE_ROLE_KEY`, que o Danilo coloca **só no `.env.local`** (arquivo ignorado pelo Git). Evita colar ~14 mil linhas de SQL. A migração de esquema (`supabase/catalogo_fase1.sql`) ele roda no SQL Editor.
7. **Chave de rota das cartas novas:** `numero_sequencial` das cartas novas começa em 1000 (as 199 atuais ocupam 1–199). A rota `/carta/[numero]` continua funcionando para todas.
8. **Escopo da home:** a home continua mostrando só a coleção do Danilo: `set_origem in ('celebration','classic_collection','energy')` ou `quantidade > 0`.

## 4. Plano por fases

### Fase 1 — Catálogo completo em português

**Objetivo:** ter todas as cartas pt no Supabase, sem perder o que o Danilo já marcou.

#### 4.1 Modelo de dados
Preferência: **manter a tabela `pokemon_cards` e ampliá-la**, para não quebrar `quantidade`, RLS e o app.

Colunas novas (migração `supabase/catalogo_fase1.sql`):
- `set_id text`, `set_nome text`, `set_ano int` (ou `release_date date`)
- `numero_no_set text` (o `localId`)
- `idioma text default 'pt'`
- `image_low_url text` (miniatura `low.webp` para a grade)
- `dex_ids int[]` (cartas com mais de um Pokémon, ex. tag team) **além** de `dex_id` (principal)

Tabela nova `sets` (`id`, `nome`, `serie`, `ano`, `total`, `logo_url`) para a listagem por set.

Índices: `(dex_id)`, `(set_id)`, GIN em `dex_ids`, `(raridade)`.
RLS das novas colunas: leitura pública; **não conceder UPDATE** além de `quantidade`.

`numero_sequencial` hoje é a chave de rota de `/carta/[numero]`. Para 14 mil cartas, trocar a rota por `tcgdex_id` (`/carta/[id]`) e **manter redirecionamento** das URLs antigas (`/carta/6` → id correspondente). Decidir isso aqui evita retrabalho.

#### 4.2 Script de importação
`scripts/generate-catalog.mjs` (padrão dos scripts existentes):
1. Ler `GET /v2/pt/sets`, depois cada set, e cada carta (`/v2/pt/cards/{id}`) com concorrência 3–4, retry e backoff.
2. Gravar progresso/cache em `scripts/.cache/` (gitignored) para poder **retomar** se cair no meio. São ~14 mil requisições; estimar de 20 a 40 min.
3. Gerar arquivos `supabase/catalogo_part_001.sql…` com `insert … on conflict (tcgdex_id) do update` em **lotes de ~500 linhas** (o SQL Editor tem limite de tamanho). O `do update` **não pode tocar em `quantidade`/`status`**.
4. Preencher preços (`price_usd`, `price_eur`) na importação. Cartas sem preço ficam `null`.
5. Relatório final: cartas por set, quantas sem imagem, quantas sem `dex_id`.

Cuidados:
- Escapar aspas simples nos nomes (`'` → `''`).
- Cartas de Treinador/Energia não têm `dexId`: ficam sem `dex_id` e só aparecem na listagem por set.
- Cartas das 199 atuais precisam casar por `tcgdex_id` (formato `30th-001`, `30th-c-001`). As `energy-*` ficam intocadas.

#### 4.3 Atualização de preços (cron)
O cron atual (`src/app/api/cron/prices/route.ts`, 60 s) atualiza todas as cartas com `tcgdex_id`. Com 14 mil cartas **estoura o tempo**. Mudar para:
- Atualizar **só cartas com `quantidade > 0`** a cada execução; as demais em rodízio (lotes de N por dia, por `prices_updated_at` mais antigo).
- Alternativa: uma tabela `price_history`. Ver Fase 5.

#### 4.4 App
- `getCards()` não pode mais trazer 14 mil linhas para o cliente. Criar consultas **paginadas e filtradas no servidor**: por Pokémon (`dex_id`), por set, por busca.
- A home atual (`CardBrowser`) deve continuar mostrando **a coleção do Danilo** (cartas com `quantidade > 0` + o set de 30 anos), e não o catálogo inteiro. Definir a fonte: `set_origem in ('celebration','classic_collection','energy')` ou `quantidade > 0`.
- Service worker: o cache de imagens (limite 400) precisa de política mais agressiva ou só cachear o que o usuário viu.

**Critérios de aceite da Fase 1**
- [ ] `select count(*) from pokemon_cards` ≈ 14.196 + 8 energias.
- [ ] As quantidades antigas continuam idênticas (conferir antes/depois: `select sum(quantidade)`).
- [ ] A home continua rápida e com Lighthouse 100.
- [ ] Rota antiga `/carta/6` continua abrindo.
- [ ] `npm run lint` e `npm run build` limpos.

### Fase 2 — Página do Pokémon `/pokedex/[dex]`
- Cabeçalho (como na referência): arte oficial grande, `#656`, geração, "N cartas · M sets", barra de progresso.
- Grade com **todas as cartas** daquele `dex_id` (consulta ao servidor por `dex_id`/`dex_ids`), com −/+ de quantidade quando logado.
- Valor total em R$ = soma de `priceBRL × quantidade`.
- Na Pokédex, clicar num Pokémon abre esta página (hoje só abre a carta quando ela existe no set).
- Lighthouse e acessibilidade 100 na nova rota; `generateStaticParams` para 1025 Pokémon ou renderização sob demanda (verificar o que o Cache Components do Next 16 pede, lendo `node_modules/next/dist/docs/`).

### Fase 3 — Set e Master Set
- **Set** de um Pokémon: tenho ≥1 carta dele → conta 1/1 por espécie. Na Pokédex, "capturado" passa a significar "tenho alguma carta de qualquer set".
- **Master Set** do Pokémon: tenho todas as suas cartas (`owned / total`).
- Toggle Set / Master Set no topo da página do Pokémon e na Pokédex, com contagens (`0/24` e `0/41`).
- Dependência da decisão 3.2 (variações).

### Fase 4 — Navegação, filtros e ordenação
- Ordenar por número, nome, preço, raridade, set e data de lançamento.
- Chips de filtros ativos com botão de remover (como na referência).
- Alternar grade/lista e densidade.
- Filtros por set, raridade e geração. Persistir na URL (`?ordem=`, `?set=`…).
- Busca global (Pokémon, carta e set), com debounce e consulta no servidor.

### Fase 5 — Conquistas e extras
- Tabela `achievements`/cálculo no cliente com ~19 conquistas (primeira carta, 10 Pokémon, geração completa, 100 cartas, valor ≥ R$ 1.000, etc.).
- Painel de conquistas na Pokédex.
- Compartilhar a página de um Pokémon ou da coleção (Web Share API).
- Histórico de preços (`price_history` diário) e gráfico do valor da coleção.
- Opcional: alternar cartas pt ↔ en.

## 5. Ordem e esforço

| Fase | Esforço | Depende de |
|---|---|---|
| 1 Catálogo completo | grande | decisões da seção 3 |
| 2 Página do Pokémon | médio | 1 |
| 3 Set / Master Set | pequeno–médio | 1, 2 |
| 4 Filtros e ordenação | médio | 1 |
| 5 Conquistas e extras | médio | 1–3 |

Fazer **uma fase por vez**, com commit e deploy a cada uma e o Danilo validando no site.

## 6. Riscos

- **Volume de imagens:** ~13 mil. Sempre `loading="lazy"`, usar miniatura (`low.webp`) na grade e `content-visibility`. Não regredir o Lighthouse.
- **Tamanho do SQL:** dividir em arquivos de ~500 linhas. Testar a importação num lote pequeno primeiro.
- **Limite do plano Hobby da Vercel:** função de 60 s, cron 1x/dia. Não colocar importação nem sincronização pesada em rota serverless; manter por script local.
- **Banco no plano gratuito do Supabase:** 14 mil linhas cabem folgadas (<100 MB), mas **evitar `select *` sem paginação**.
- **Dados incompletos do TCGdex:** ~1.100 cartas pt sem imagem e algumas sem preço. Exibir placeholder e "—".
- **Mudança de rota de `/carta/[numero]`:** mantém compatibilidade com redirecionamento.

## 7. Como retomar

1. Ler as seções 1 e 3 deste documento e responder as decisões em aberto com o Danilo.
2. Confirmar que `supabase/imagens_pt.sql` foi executado (`select count(*) from pokemon_cards where image_url_en is not null`).
3. Confirmar o estado do site e das chaves na Vercel (`CRON_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`).
4. Começar a Fase 1 pelo item 4.1 (migração de colunas), depois o script de importação num set pequeno de teste, e só então o catálogo inteiro.
5. A cada fase: `npm run lint`, `npm run build`, teste no navegador em viewport mobile, Lighthouse, commit e push.
