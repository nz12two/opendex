# OpenDex — Auditoria Fase 0 (reforma)

Data: 2026-12-04
Escopo: auditoria inicial estática + build + drift de dados/ecossistema. Sem smoke visual em browser (próximo passo).

## Resumo executivo

- Build passa: `npm run build` (Astro static) => 382 páginas, 0 erros, OG gerada. Isso não prova runtime/UX.
- O projeto está abandonado em dados: snapshots principais são de ago-set/2026, enquanto o OpenCode mudou forte (v2.4.x, 231k★, npm `opencode-ai@1.19.6`).
- Há WIP não integrado no working tree (`premium`, `mcp`, `public/api`) e um P0 de conteúdo fake/comercial (links Stripe `test_*`).
- Identidade/deploy está inconsistente: config aponta para `nz12two.github.io/opendex`, mas navegação/OG/schema/AGENTS ainda apontam para `opencode-community.github.io/opendex`.
- Pipeline de dados está quebrado por desenho: workflow roda só o orquestrador (npm/github/rss/openrouter); MCP e scripts raiz legados ficam fora.

## Evidências medidas

### Build
- `npm run build` (2026-12-04): 382 page(s) built, 0 erros, OG: `home, og, modelos, ferramentas, ecossistema, docs, blog, playground, analise-performance, comparacao-opencode-vs-claude, tutorial-criar-primeiro-agente`.
- Avisos de build capturados: 3x `[WARN] [vite]` genéricos (sem detalhe útil no log filtrado). "2 invalid links" não foi confirmado nesta passada; reproduzir com log completo.

### Drift OpenCode (fonte externa, 2026-12-04)
- GitHub `anomalyco/opencode`: 230.893 stars, 31.543 forks, pushed `2026-12-04T02:02:23Z`, default branch `dev`, archived=false. Fonte: GitHub API.
- Releases recentes: `v2.4.4` (2026-12-03), `v2.4.3` (2026-11-29), `v2.4.2` (2026-11-26), `v2.4.1` (2026-11-23), `v2.4.0` (2026-11-23).
- npm `opencode-ai` latest: `1.19.6`.
- Snapshot local (`src/data/github/main-repo.json`): 197.515 stars, pushed `2026-08-15T01:02:01Z` (stale).

### Drift dados locais
- `src/data/npm/packages.json`: 249 itens; datas min `2025-11-01`, max `2026-08-15` (stale).
- `src/data/openrouter/models.json`: 410 itens (snapshot local; precisa refresh/validação).
- `src/data/github/ecosystem-repos.json`: 122 repos (AGENTS/README), atualizado em ago/2026.
- `src/data/github/main-repo.json`, `stats.json`, `community/community-posts.json`: ago/2026.

### Working tree (WIP/abandonado)
- Modificado: `AGENTS.md`.
- Untracked: `.claudeignore`, `.cursorignore`, `public/api/mcp.json`, `scripts/collectors/mcp.mjs`, `scripts/update-mcp-data.mjs`, `src/data/mcp/`, `src/pages/premium/`.

## Matriz fonte -> script -> dado -> pipeline

| Fonte | Script real | Dado | No workflow update-data? | Observação |
|---|---|---|---:|---|
| npm registry | `scripts/collectors/npm.mjs` (via orquestrador) | `src/data/npm/packages.json` | sim | caminho OK |
| GitHub ecosystem/main | `scripts/collectors/github.mjs` (via orquestrador) | `src/data/github/*` | sim | depende token/rate-limit |
| RSS/blog/community | `scripts/collectors/rss.mjs` (via orquestrador) | `src/data/community/*` (confirmar) | sim | — |
| OpenRouter models | `scripts/collectors/openrouter.mjs` (via orquestrador) | `src/data/openrouter/models.json` | sim | — |
| MCP npm | `scripts/collectors/mcp.mjs` **e** `scripts/update-mcp-data.mjs` (duplicado) | `src/data/mcp/packages.json` | **não** | WIP desconectado; orquestrador não chama MCP |
| GitHub repos (legado) | `scripts/update-github-data.mjs` | `src/data/github/repos.yaml` (não existe) | **não** | legado morto (owner "OpenCode" hardcoded, lista fixa) |
| Orquestrador | `scripts/collectors/index.mjs` | `src/data/ecosystem/stats.json` + coordena | sim (via `update-ecosystem-data.mjs`) | não inclui MCP |

## Backlog priorizado

### P0 — confiança/dado errado/publicação

1. **Premium com links Stripe de teste no ar (fake/comercial)**
   - Evidência: `src/pages/premium/index.astro:35` (`buy.stripe.com/test_api29`), `:47` (`test_destaque79`), `:51` (`test_combo99`), `:52-53` promete "custo fixo R$0"/API demo.
   - Risco: quebra regra "tudo real, nada fake"; induz compra/fluxo inexistente.
   - Ação: parkear/remover rota do build público até produto real (ou mover para rascunho fora de `src/pages`).

2. **Identidade de domínio partida (nz12two vs opencode-community)**
   - Evidência: `astro.config.mts:8` usa `https://nz12two.github.io/opendex` (correto para repo atual). Mas `src/data/navigation.ts:27` usa `https://opencode-community.github.io/opendex`; `scripts/generate-og.mjs:27` footer `opencode-community.github.io/opendex`; `public/opencode-schema.json:3` `$id` opencode-community; `AGENTS.md:3` cita opencode-community.
   - Risco: OG/schema/canonical/social/SEO apontam para domínio errado; confunde deploy real.
   - Ação: definir domínio canônico (default: `nz12two.github.io/opendex`) e unificar.

3. **Dados do ecossistema OpenCode stale (núcleo da reclamação)**
   - Evidência: main-repo snapshot ago/2026; packages max 2026-08-15; OpenCode já em v2.4.4 (2026-12-03). 
   - Risco: site "abandonado" factual.
   - Ação: Fase 3 — refresh completo com fontes reais + `updatedAt` visível.

### P1 — qualidade/consistência/manutenção

4. **WIP MCP incompleto e fora do pipeline**
   - Evidência: `scripts/collectors/mcp.mjs`, `scripts/update-mcp-data.mjs` (duplicado), `src/data/mcp/index.ts`+`packages.json`, `public/api/mcp.json`, rota `src/pages/mcps/`. Orquestrador `scripts/collectors/index.mjs` não chama MCP.
   - Risco: feature meia-boca, sem atualização no CI, drift de schema.
   - Ação: triagem. Se ficar: integrar coletor ao pipeline, validar schema, documentar; se não: parkear.

5. **Workflow de update incompleto / identidade do bot errada**
   - Evidência: `.github/workflows/update-data.yml:31-36` roda só `node scripts/update-ecosystem-data.mjs`; não atualiza MCP. `:54-58` commita como `bot@opendex.dev` (domínio inexistente). Encoding mojibake nos nomes de step.
   - Risco: dados nunca ficam realmente atualizados; autoria confusa.
   - Ação: ampliar pipeline, corrigir identidade do bot, usar token/secrets corretos.

6. **README/AGENTS com drift e encoding quebrado**
   - Evidência: `README.md` hardcoda "247 pacotes / 122 repos" e tem mojibake; `AGENTS.md` mudou para formato novo mas cita domínio opencode-community e está uncommitted.
   - Risco: onboarding/operação enganosa.
   - Ação: atualizar README/AGENTS pós-reforma com fatos reais.

7. **Encoding/mojibake em arquivos de fonte**
   - Evidência: `astro.config.mts` (`Documenta��o`, `In�cio`, `Configura��o`), `src/data/navigation.ts` (`Documenta��o`, `Configura��o`, `coment�rios`, `l�`), `public/opencode-schema.json` (`Vers�o sem�ntica`, `Descri��o`), `README.md`, `update-data.yml`.
   - Risco: texto quebrado em UI/SEO/schema.
   - Ação: normalizar para UTF-8 e corrigir strings.

8. **Aviso de build: 2 invalid links (não detalhado)**
   - Evidência: saída do build mencionou "Found 2 invalid links".
   - Risco: link quebrado em docs/nav.
   - Ação: reproduzir build e capturar lista; corrigir.

9. **Scripts legados/mortos geram confusão**
   - Evidência: `scripts/update-github-data.mjs` (owner "OpenCode" hardcoded, salva `repos.yaml` inexistente) legado; `update-openrouter-data.mjs` raiz duplica collector; `update-mcp-data.mjs` duplica collector mcp.
   - Risco: manutenção aplica no script errado.
   - Ação: consolidar em `scripts/collectors/*` + 1 entrypoint claro.

10. **Estado do vault desatualizado**
    - Evidência: `03-Projetos/OpenDex/Estado.md` diz "aguardando ativar Pages" (2026-08-05).
    - Risco: memória do projeto mente sobre o estado real.
    - Ação: atualizar no fechamento (Fase 4).

### P2 — produto/UX/operação

11. **Smoke visual/browser não executado**
    - Falta: navegação real, console errors, hidratação React, busca Pagefind, filtros, mobile, dark mode, links externos.
    - Ação: rodar dev server + smoke manual/Playwright.

12. **Conteúdo/claims sobre OpenCode potencialmente desatualizados**
    - Não auditado página a página nesta passada.
    - Ação: auditoria de conteúdo na Fase 0.2, cruzando com docs/releases atuais do OpenCode.

13. **Premium/API como produto não validado**
    - Há página premium e `public/api/mcp.json` estático; sem backend real evidente.
    - Ação: decisão do dono — produto real ou remoção.

## Decisões pendentes (dono)

- Premium entra como produto real agora? (default: parkear)
- Domínio canônico: `nz12two.github.io/opendex` ou `opencode-community.github.io/opendex`?
- MCP/API entra na reforma ou sai do escopo?
- Tem bug específico que te irrita no uso (página/fluxo)?

## Próximos passos (Fase 0 continuação)

- [ ] Reproduzir build e capturar os "2 invalid links".
- [ ] Smoke local (dev server) nas rotas principais + console.
- [ ] Auditar claims de conteúdo contra OpenCode v2.4.x.
- [ ] Consolidar backlog em P0/P1/P2 com dono.

## Status (2026-12-04, pós-execução)

### Feito
- P0 domínio: unificado para https://nz12two.github.io/opendex (astro.config, navigation, OG footer, schema $id, AGENTS).
- P0 premium fake: src/pages/premium/index.astro reescrito para early access honesto (sem buy.stripe.com/test_*, sem custo fixo R/API demo). CTAs reais -> GitHub Issues.
- P0/P1 dados: refresh real rodado (node scripts/update-ecosystem-data.mjs) - npm 249, GitHub 127 repos, OpenRouter 470 modelos, MCP 250 pacotes, blog 30 posts. Hashnode falhou (HTML/JSON inválido) sem bloquear.
- MCP pipeline: scripts/collectors/mcp.mjs alinhado ao schema de src/data/mcp/index.ts; integrado em scripts/collectors/index.mjs; scripts/update-mcp-data.mjs virou wrapper legado; public/api/mcp.json sincronizado.
- Workflow: .github/workflows/update-data.yml limpo (encoding, bot github-actions, sync/commit de public/api/mcp.json).
- Legado: scripts/update-github-data.mjs marcado DEPRECATED.
- Bug de build: colisão de slug opencode-pty (@opencode/pty + opencode-pty) corrigida com dedupe estável por downloads em src/data/scripts/index.ts.
- README reescrito; mojibake corrigido em config/navigation/schema/README/workflow/generate-og.
- Build: npm run build passou (382 páginas, 0 erros). Smoke estático: rotas principais presentes em dist/ (home, ecossistema, plugins, scripts, mcps, modelos, ranking, docs, blog, premium, busca, api/mcp.json).

### Restante (real)
- Smoke visual/browser (hidratação React, console, filtros, mobile, dark mode, busca Pagefind em runtime) - não executado.
- Auditoria conteúdo/claims profunda vs OpenCode v2.4.x (página a página) - scan rápido sem claims hardcoded de stars/stripe test; falta revisão editorial.
- Warning residual do build: Entry docs -> 404 was not found. (Starlight; docs existem em dist). Investigar se virar link quebrado real.
- Warnings vite de fontes (resolução em runtime) - benignos.
- Confirmar GitHub Pages ativo no repo remoto (depende do dono).
- Checkout automático Premium/API depende de Stripe/chaves do dono.
- Encoding/mojibake pode restar em conteúdo/dados gerados antigos (não varrido exaustivamente).
