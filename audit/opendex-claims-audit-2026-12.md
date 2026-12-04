# Auditoria de claims/conteúdo — OpenDex vs OpenCode atual

- **Data:** 2026-12-04
- **Repo auditado:** `C:\Users\Lucas\Documents\A_Nzfiles\Projetos\web\opendex`
- **Baseline OpenCode (fornecido):** `anomalyco/opencode` ~230.893★, 31.5k forks, pushed 2026-12-04, release `v2.4.4` (2026-12-03), npm `opencode-ai@1.19.6`, default branch `dev`.
- **Fonte de verdade local consultada:** clone `C:\Users\Lucas\.local\share\opencode\repos\github.com\anomalyco\opencode` (HEAD `e0bf30832b`, README.md; `packages/core/src/plugin/agent.ts`; `packages/core/src/plugin/plan.ts`; `packages/schema/src/config/agent.ts`; `packages/schema/src/config.ts`; `packages/sdk/package.json`).
- **Escopo:** `src/pages`, `src/components`, `src/content/docs/docs/*`, `src/content/blog/*`, `src/data` manuais (não-coletores). Não editei código-fonte do site; não rodei build.

## Contagem por prioridade

| Prioridade | Qtde | Critério |
|---|---:|---|
| P0 | 2 | Ensina configuração/uso errado que quebra ou leva a API inexistente |
| P1 | 7 | Claim desatualizado/enganoso relevante (instalação, agentes, SDK, exemplos) |
| P2 | 4 | Inconsistência/risco de drift/artefato residual |
| **Total** | **13** | |

## Achados

### P0 — quebram/enganam uso real

1. **Blog ensina formato de agente inexistente (JSON errado + caminho errado + comando errado)**
   - **Arquivo:** `src/content/blog/tutorial-criar-primeiro-agente.mdx:23,29,31,33,40,49`
   - **Evidência:** instrui criar `.opencode/agentes/revisor-typescript.json` com schema `name/description/model/temperature/systemPrompt/tools/maxTokens` e executar `opencode run revisor-typescript`; sugere `claude-3-5-sonnet-20241022` e `gpt-4o`.
   - **Real (OpenCode atual):** agentes são definidos em `opencode.json` (`agent.*`) ou markdown em `.opencode/agents/<nome>.md`/`~/.config/opencode/agents/` com campos como `description/mode/model/prompt/permission/temperature/...` (ver `src/content/docs/docs/agentes.mdx:33-104` no próprio site e schema em `packages/schema/src/config/agent.ts`). Não existe diretório `agentes/` nem `systemPrompt/maxTokens/tools` nesse formato.
   - **Correção sugerida:** reescrever o tutorial para o formato real (markdown ou `opencode.json`), corrigir caminho para `.opencode/agents/`, atualizar modelos para exemplos atuais e mostrar invocação real (`@agente`/modo/agent config), não `opencode run <agente-json>`.

2. **Setup guides ensinam `opencode.json` com schema inválido (`providers` + `apiKey/model`) e comandos suspeitos**
   - **Arquivo:** `src/data/setup-guides/index.ts:49-58,99-108,144-153,191-200,237-251,296-306,349-358` (manual, não coletor).
   - **Evidência:** exemplos usam `"providers": { "openrouter": { "apiKey": "...", "model": "..." } } }`, `"providers.gemini/apiKey"`, `"github-copilot.auth"`, etc.; passos usam `opencode --model ... --prompt '...'`. Também recomenda `gpt-4o` (`:196,:242`) e nomes ambíguos (`claude-sonnet-4`, `GPT-5.5` texto em `:45`).
   - **Real (OpenCode atual):** config usa `provider` (singular) com estrutura de provider do schema (`options/apiKey` etc.) e auth real via `/connect` + armazenamento de credenciais; docs do próprio site já documentam `provider`/`model` no formato `provider/model` (`src/content/docs/docs/configuracao.mdx:40-48`, `modelos.mdx:40-74`). O README atual não documenta `--model ... --prompt ...` como fluxo principal.
   - **Correção sugerida:** alinhar setup guides ao schema real do `opencode.json`/`/connect`; remover `providers` inventado; substituir modelos por exemplos genéricos atuais ou puxados de fonte confiável; validar comandos CLI antes de publicar.

### P1 — desatualizado/enganoso

3. **Instalação: script e comandos de package manager desatualizados vs README atual**
   - **Arquivo:** `src/content/docs/docs/instalacao.mdx:26,35-48,56,66,75-79,87`; espelhado em `src/content/docs/docs/quickstart.mdx:22,27,32,37,42`; `src/content/docs/docs/faq.mdx:45`.
   - **Evidência:** docs usam `curl -fsSL https://opencode.ai/install | bash`; `npm/bun/pnpm/yarn` com `opencode-ai`; `brew install anomalyco/tap/opencode`; `paru -S opencode-bin`; `mise use -g github:anomalyco/opencode`; `choco install opencode`/`scoop install opencode`.
   - **Real (README OpenCode, HEAD local):** `curl -fsSL https://opencode.ai/v2/install | bash`; `npm i -g @opencode/cli@latest` (ou bun/pnpm/yarn); `brew install anomalyco/tap/opencode-v2` (recomendado) / `brew install opencode`; `paru -S opencode-beta`; `mise use -g opencode`; desktop via `opencode.ai/download`/cask. (README: linhas ~50-79).
   - **Correção sugerida:** atualizar todos os comandos de instalação para o v2/CLI atual; manter npm `opencode-ai` só se confirmado como pacote suportado (contexto informa `opencode-ai@1.19.6`, mas README atual destaca `@opencode/cli`) — explicitar a diferença.

4. **Agente built-in `scout` documentado, mas não existe no código atual**
   - **Arquivo:** `src/content/docs/docs/agentes.mdx:23`
   - **Evidência:** tabela lista `scout | subagent | Read-only para docs externas...`.
   - **Real (fonte):** `packages/core/src/plugin/agent.ts` registra apenas `build` (default/primary), `general` (subagent), `explore` (subagent), `compaction/title/summary` (primary hidden). `rg "scout" packages --glob "*.ts"` não mostra agente built-in (apenas llama4-scout model e texto codemode). `plan` existe como plugin separado (`packages/core/src/plugin/plan.ts`).
   - **Correção sugerida:** remover `scout` da tabela ou marcar como não built-in/externo; documentar apenas agentes built-in reais.

5. **Comportamento do agente `plan` descrito de forma imprecisa**
   - **Arquivo:** `src/content/docs/docs/agentes.mdx:20`
   - **Evidência:** diz "`file edits` e `bash` = `ask` por padrão".
   - **Real:** README atual diz "Denies file edits by default / Asks permission before running bash commands" (README:89-94). Código (`packages/core/src/plugin/plan.ts`) define deny para edit (com exceção só no diretório de plano `~/.opencode/plan/*`) e instrução de read-only/sem modificar arquivos.
   - **Correção sugerida:** trocar para "nega edição de arquivos por padrão; pede permissão antes de rodar bash" (ou texto equivalente alinhado ao comportamento atual).

6. **Exemplos de modelo desatualizados/inconsistentes na doc de agentes/config/modelos**
   - **Arquivo:** `src/content/docs/docs/agentes.mdx:39,45,51,67` (`claude-sonnet-4-20250514`, `claude-haiku-4-20250514`); `src/content/docs/docs/configuracao.mdx:15,43,56` (`claude-sonnet-4-5`, `claude-haiku-4-5`); `src/content/docs/docs/modelos.mdx:16-31,41,55,65,94` (recomenda "GPT 5.2, GPT 5.1 Codex, Claude Opus 4.5, Claude Sonnet 4.5, Minimax M2.1, Gemini 3 Pro" e usa `gpt-5`, `claude-sonnet-4-5-20250929`); `src/content/docs/docs/faq.mdx:73` (`openai/gpt-4.1`).
   - **Evidência:** mistura de IDs antigos/formatos diferentes; lista "recomendada" fixa sem data/fonte dinâmica.
   - **Real:** OpenCode usa models.dev/providers e catálogo muda; baseline atual do projeto já indica ecossistema em 2026-12. Não verifiquei a lista "recomendada" oficial atual no site da OpenCode por fetch externo, mas os IDs 2024/4.1/gpt-4o e a lista fixa são claramente de drift alto.
   - **Correção sugerida:** substituir por exemplos rotulados como "exemplo" com data, ou gerar a partir de fonte atual (models.dev/OpenCode docs). Remover `gpt-4.1`/IDs 20250514 dos exemplos principais; padronizar formato `provider/model`.

7. **SDK/API doc referencia pacote antigo `@opencode-ai/sdk` e API antiga**
   - **Arquivo:** `src/content/docs/docs/api.mdx:3,9,31,41,45,54,63,118-124`
   - **Evidência:** manda instalar `npm install @opencode-ai/sdk` e importar de `@opencode-ai/sdk`; exemplos com `createOpencode`/`createOpencodeClient`.
   - **Real (repo local):** `packages/sdk/package.json` declara `"name": "@opencode/sdk"`, `"version": "2.4.1"` e exports `./effect`, `./workerd` etc. O nome/import do doc está defasado.
   - **Correção sugerida:** atualizar pacote para `@opencode/sdk` e revisar exemplos de API contra a v2 atual (não assumi forma final de `createOpencode*` sem confirmar docs oficiais v2).

8. **Componentes interativos com modelos hardcoded antigos (UI manual)**
   - **Arquivo:** `src/components/ConfigBuilder.tsx:30-31`; `src/components/ContextCalculator.tsx:12-13`; `src/components/CostCalculator.tsx:14-15`; `src/components/playground/WorkflowCanvas.tsx:461`; `src/data/setup-guides/index.ts:196,242`; `src/data/models/index.ts:175` (slug gpt-4o-mini manual).
   - **Evidência:** opções padrão incluem `gpt-4o`/`gpt-4o-mini` como escolhas centrais; setup guides e workflow canvas também.
   - **Real:** contexto atual indica OpenCode v2.4.x e catálogo OpenRouter/modelos atualizado (470 modelos coletados). Hardcodes viram drift rápido.
   - **Correção sugerida:** trocar defaults para modelos neutros/atuais configuráveis, ou derivar de `src/data/openrouter/models.json`/config de catálogo; evitar preço/contexto fixo manual sem fonte/data.

9. **Claim "Bun no Windows ainda em progresso" / WSL recomendado sem nuance atual**
   - **Arquivo:** `src/content/docs/docs/instalacao.mdx:94`; `src/content/docs/docs/faq.mdx:39`.
   - **Evidência:** afirma "O suporte a Bun no Windows ainda está em progresso" e recomenda WSL.
   - **Real:** README atual não traz esse aviso; destaca install script v2, `@opencode/cli`, desktop beta e múltiplos canais. O projeto evoluiu muito desde ago/2026.
   - **Correção sugerida:** revalidar com docs oficiais atuais do OpenCode/instalação Windows; se mantiver WSL, justificar com fonte/data; remover claim de "Bun em progresso" se não for mais oficial.

### P2 — drift/consistência/resíduo

10. **Links/branding externos potencialmente frágeis ou sem verificação**
    - **Arquivo:** `src/data/links.ts:8-17`, `src/data/navigation.ts:28-44`
    - **Evidência:** aponta para `https://opencode.ai/docs`, `https://discord.gg/opencode`, `https://x.com/opencode`, `https://opencode.ai/changelog`. Não verifiquei HTTP externo.
    - **Correção sugerida:** validar links externos no CI (link checker) e registrar data de verificação.

11. **Artefato residual: diretório `src/pages/docs/` vazio**
    - **Arquivo:** `src/pages/docs/` (diretório existe, sem arquivos; confirmado por `Test-Path src/pages/docs` = True e `Get-ChildItem` vazio).
    - **Evidência:** Starlight já serve docs via `src/content/docs/docs/*` -> `dist/docs/*`.
    - **Correção sugerida:** remover diretório vazio para evitar colisão de rota/ruído de build.

12. **Estrutura de conteúdo Starlight "double docs" (funciona, mas confusa)**
    - **Arquivo:** `src/content/docs/docs/*.mdx` + `astro.config.mts:22-36` (slugs `docs/...`)
    - **Evidência:** conteúdo real está aninhado em `src/content/docs/docs/`; slugs no sidebar incluem prefixo `docs/`. Isso produz URLs `/opendex/docs/...` corretamente, mas foge do layout padrão Starlight (`src/content/docs/*` com slug sem prefixo).
    - **Correção sugerida:** documentar convenção no repo ou normalizar estrutura; evitar novo conteúdo no nível errado.

13. **Pequenas inconsistências editoriais/encoding e afirmações absolutas**
    - **Arquivo:** `src/content/docs/docs/index.mdx:11` ("Disponível como interface de terminal, app desktop ou extensão de IDE") vs README atual ("Desktop App (BETA)..." e sem ênfase em extensão IDE no trecho de instalação). Vários arquivos com mojibake (`Configura��o`, etc.) no source.
    - **Evidência:** claim de IDE extension não confirmada no README; mojibake visível nos `.mdx`.
    - **Correção sugerida:** revisar claim de IDE extension com fonte oficial; normalizar encoding UTF-8 dos docs.

## Warning de build: `Entry docs → 404 was not found.`

- **Sintoma reportado:** warning residual no build: `Entry docs → 404 was not found.` (docs existem em `dist/`).
- **Evidência observada:**
  - `src/pages/docs/` existe porém está vazio (sem `index.astro`). (`Test-Path src/pages/docs` = True; listagem vazia).
  - Starlight gera docs por content collection: `src/content/docs/docs/index.mdx` existe e `dist/docs/index.html` existe; também existem `dist/docs/quickstart/index.html` etc.
  - Sidebar Starlight (`astro.config.mts:22-36`) referencia slugs `docs/quickstart`, ..., `docs/faq` mas **não** referencia slug `docs` (index). A página index existe no conteúdo (`slug` efetivo `docs` pela estrutura aninhada).
  - Há links de navegação para `/opendex/docs/` (`src/data/navigation.ts:11,25`), que é válido porque `dist/docs/index.html` existe.
- **Causa provável (com evidência):** colisão/resíduo de rota: o diretório vazio `src/pages/docs/` cria uma entrada de rota `docs` sem página, enquanto o conteúdo real de docs é servido pelo Starlight sob `/docs/*`. O warning "Entry docs -> 404" é consistente com uma entrada `docs` sem página resolvida. A estrutura aninhada `content/docs/docs/*` e a ausência do index na sidebar aumentam a ambiguidade, mas o artefato vazio em `src/pages/docs/` é o suspeito mais concreto.
- **Correção sugerida:** remover `src/pages/docs/` (vazio). Se o warning persistir, adicionar entrada explícita do index no sidebar (`{ label: 'Visão geral', slug: 'docs' }` ou conforme convenção Starlight) e/ou normalizar para estrutura padrão `src/content/docs/<slug>.mdx`.

## Não verificado

- Links externos HTTP (Discord/X/opencode.ai/download/changelog) — não fiz fetch.
- Comandos `choco/scoop/docker`/`opencode serve/web/attach` no estado exato atual — README local não os lista, mas ausência no README não prova remoção.
- Lista "recomendada" de modelos em `modelos.mdx` contra fonte oficial atual — marcada como drift provável por conter nomes/IDs antigos e por ser lista fixa.
- Reprodução do warning por build ao vivo — não rodei build (já reportado pelo contexto; dist existente confirma docs geradas).
