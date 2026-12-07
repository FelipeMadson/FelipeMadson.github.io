# Portfólio — Felipe Madison

Site de portfólio de Felipe Madison, desenvolvedor full-stack em Brasília (Python, TypeScript, React, PostgreSQL e IA aplicada). Apresenta os projetos organizados em pastas por área, a stack e os contatos.

**Site publicado:** https://felipemadson.github.io/

## Stack

- React 19 + TypeScript (Vite 8)
- Tailwind CSS 4
- Motion (animações) e Lenis (rolagem suave)
- Fontes Geist e Geist Mono (`@fontsource-variable`)
- Oxlint para lint

## Como rodar

Requer Node.js 22 (versão usada no deploy).

```bash
npm ci          # instala as dependências
npm run dev     # servidor de desenvolvimento (Vite)
npm run lint    # oxlint
npm run build   # tsc -b + vite build, gera ./dist
npm run preview # serve o build local
```

## Deploy

O deploy é automático no GitHub Pages por `.github/workflows/deploy.yml`: a cada push na branch `main` (ou manualmente, via `workflow_dispatch`) o fluxo instala as dependências com `npm ci`, roda `npm run lint` e `npm run build` e publica a pasta `dist`.

## Estrutura

```text
index.html            metadados, Open Graph, JSON-LD e fallback <noscript>
public/               favicon, imagem de capa, robots.txt, sitemap.xml e capturas dos projetos
src/
  main.tsx, App.tsx   ponto de entrada e composição da página
  components/         seções (Hero, Sobre, Projetos, Stack, Contato), Header e Footer
  data/profile.ts     conteúdo: perfil, navegação, categorias e projetos
  hooks/, lib/        rolagem suave e constantes de movimento
  index.css           estilos globais e tokens de design
docs/                 referências de design
```

Para incluir um projeto, edite `src/data/profile.ts` (`PROJECT_CATEGORIES`). A imagem do projeto é opcional.
