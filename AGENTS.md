# opendex - OpenCode Community Index

Site Astro 7 + React 19 + Tailwind. Base path `/opendex`, publicado em GitHub Pages (https://nz12two.github.io/opendex).

## Project overview

- Astro 7 + React 19 + Tailwind. Node + npm. Entrada `src/`, scripts `scripts/`.
- Dados: `src/data/npm/packages.json` (247 pacotes) e `src/data/github/ecosystem-repos.json` (122 repos).
- Giscus desativado (enabled:false, repoId vazio) - dono preenche em giscus.app.

## Dev environment tips

- Instale com `npm install`.
- Dev: `npm run dev`. Build: `npm run build` (= `astro build && node scripts/generate-og.mjs`).
- Não edite `dist/` à mão.

## Build and test commands

- Build: `npm run build`
- Após o build SEMPRE conferir `public/og/` (home.png + {slug}.png): o script de OG tem try/catch, então build passa mesmo se a OG quebrar. Rodar `node scripts/generate-og.mjs` manualmente pra ver o erro.
- Fontes OG: `scripts/fonts/inter-400.woff` e `inter-700.woff`.

## Code style guidelines

- Coletores em `scripts/`: `update-ecosystem-data.mjs`, `update-github-data.mjs` (pode dar 403 rate-limit sem token), `update-openrouter-data.mjs`.
- Showcase deriva de ecosystem-repos.json (lookup por full_name; se sumir do coletor, pula).
- Community/contributors podem estar vazios de propósito (sem fonte real ainda).
- Regra do dono: **tudo real, nada de dados fake.** Se não tem fonte, mostra empty state honesto, não inventa.

## Testing instructions

- Verifique OG images manualmente após build.
- Links oficiais: `opencode.ai` e `github.com/anomalyco/opencode` (opencode.dev NÃO existe).
- Feed (`feed` v6): usar `Item.category`, `date=updated??published`, NÃO tem `Item.modified`.
- BlogCard: usar `post.id.replace(/^blog\//, '')` - `post.slug` é undefined no glob loader do Astro 7.
- OG images: MainLayout/BaseLayout recebem prop `image` com `/opendex/og/...`.

## Security considerations

- Não commite segredos.

## PR instructions

- Commits conventional. Rode build antes de PR.
- Atualize OG images se mudou layout.

## Ponteiros

- `src/data/`, `scripts/`, `src/`.

## Notas
- Atualize OG images se mudou layout.
