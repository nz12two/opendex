# OpenDex

Catálogo e documentação do ecossistema **OpenCode** — plugins, scripts, MCPs, agentes, modelos de IA e recursos da comunidade, tudo em um só lugar.

Site: https://nz12two.github.io/opendex

## Destaques

- **Catálogo real, nada de fake**: dados vêm de coletores (npm, GitHub, OpenRouter, RSS/MCP). Se não há fonte, a UI mostra empty state honesto.
- **Ranking** de projetos por score (estrelas, atividade, comunidade).
- **Documentação** completa (Starlight): quickstart, instalação, configuração, modelos, plugins, MCP, agentes, workflows e API.
- **Blog** com posts e conteúdo da comunidade.
- **OG images** geradas automaticamente no build (satori + resvg).
- **Busca** full-text com Pagefind.

## Rodando localmente

```bash
npm install
npm run dev        # dev server em http://localhost:4321
npm run build      # build estático + gera OG images
npm run preview    # preview do build
```

## Stack

- [Astro](https://astro.build) (static output)
- [React](https://react.dev) 19
- [Tailwind CSS](https://tailwindcss.com) 3
- [Starlight](https://starlight.astro.build) (docs)
- [Pagefind](https://pagefind.app) (busca)
- [satori](https://github.com/vercel/satori) + [resvg](https://github.com/yisibl/resvg-js) (OG images)

## Estrutura

```
src/
  components/   # UI components (cards, badges, ranking, etc.)
  data/         # dados do catálogo (npm, github, openrouter, mcp, news...)
  layouts/      # MainLayout, BaseLayout
  pages/        # rotas (plugins, scripts, mcps, agents, blog, docs, ranking)
  styles/       # CSS / tema
scripts/        # coletores de dados + gerador de OG
public/         # estáticos + og images
```

## Atualizar dados

Os dados do catálogo vêm de coletores em `scripts/collectors/` (orquestrados por `scripts/update-ecosystem-data.mjs`):

```bash
node scripts/update-ecosystem-data.mjs   # pipeline completo (npm, GitHub, RSS, OpenRouter, MCP)
```

> Coletas do GitHub podem sofrer rate-limit sem `GITHUB_TOKEN`.

## Licença

MIT — veja [LICENSE](LICENSE).
