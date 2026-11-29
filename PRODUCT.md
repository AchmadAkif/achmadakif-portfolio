# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Hiring managers & engineering leads**: Evaluating Achmad Akif's engineering depth, code craft, and technical judgment to decide whether to reach out about roles.
- **Fellow engineers**: Discovering shipped developer tools (such as `React Map`), inspecting how they work, and reading technical **Notes** on implementation details and learnings.

## Product Purpose

A personal software engineering portfolio and living engineering notebook at `https://achmadakif.dev`. It showcases shipped **Projects** alongside **Notes** documenting technical decisions, build processes, and standalone learnings. Success means a visitor can quickly verify real engineering craft—by trying or inspecting shipped tools and reading the technical reasoning behind them—and reach out or follow along via GitHub, LinkedIn, Email, or RSS.

## Positioning

A living engineering notebook where shipped **Projects** and standalone or project-linked technical **Notes** carry equal weight. Rather than acting as a static resume or marketing brochure, it proves engineering capability directly through working software and transparent technical writing.

## Operating Context

- **Visitor workflows**: Landing on the index to scan **Projects** and **Notes**, opening a **Project** page to inspect its summary, stack, screenshots, live/source links, and linked **Notes**, reading a **Note** and navigating back to its parent **Project**, switching between light and dark themes, or subscribing via `/rss.xml`.
- **Authoring workflow**: Single-author publishing via local Markdown/MDX files version-controlled in Git (`src/content/projects/`, `src/content/notes/`), with **Draft** Notes visible in local development (`npm run dev`) and automatically excluded from production builds (`npm run build`).

## Capabilities and Constraints

- **Architecture**: Statically generated Astro 5 site with TypeScript, Tailwind CSS v4, Git-based Markdown/MDX content collections, Shiki syntax highlighting, RSS feed (`/rss.xml`), sitemap, and a light/dark theme toggle persisted in `localStorage` (see `docs/adr/0001-astro-static-markdown-stack.md`).
- **Strict static & zero-JS default**: Keep the site statically generated and zero-JS by default. Do not introduce heavy client-side frameworks, external headless CMSes, or backend services.
- **Focused personal scope**: Single-author personal site with light/dark mode and RSS only. Do not add comments, newsletter signups, or analytics/tracking bloat.
- **Strict domain terminology** (from `GLOSSARY.md`):
  - **Project** (avoid: *work*, *portfolio item*, *case study*)
  - **Project Status**: `active`, `completed`, `archived` (avoid: *stage*, *phase*)
  - **Note** (avoid: *blog*, *post*, *article*, *devlog*)
  - **Draft** (avoid: *WIP*, *unpublished post*)
- **Evidence-grounded copy**: Keep all claims strictly grounded in shipped work. Never fabricate testimonials, usage metrics, benchmarks, press mentions, or client/employer logos.

## Brand Commitments

- **Identity**: Achmad Akif (`https://achmadakif.dev`)
- **Channels**: GitHub (`https://github.com/AchmadAkif`), LinkedIn (`https://linkedin.com/in/achmadakif`), Email (`mailto:achmadakif7@gmail.com`), RSS (`/rss.xml`)
- **Confirmed copy**: Bio and site metadata in `src/config/site.ts` ("Software engineer crafting fast, focused web software and writing notes on how each project is built.")

## Evidence on Hand

- **Projects** (`src/content/projects/`):
  - `react-map.md` — `React Map` (2026, `active`): Chrome DevTools extension visualizing live React component hierarchies, published on the Chrome Web Store, with source repo (`https://github.com/AchmadAkif/react-map`) and screenshot (`src/assets/screenshots/react-map.png`).
- **Notes** (`src/content/notes/`):
  - `01-crawling-react-fiber-via-devtools-hook.md` (linked to `react-map`)
  - `02-building-and-evaluating-react-map.md` (linked to `react-map`)
- **Absences**: No third-party testimonials, user/download metrics, press quotes, or client/employer logos are on hand; future work must not invent them.

## Product Principles

1. **Equal weight for building and writing**: Treat **Projects** and **Notes** as first-class peers—both shipped software and standalone technical learnings belong front and center.
2. **Proof over pitch**: Let working software, source code, screenshots, and concrete technical reasoning speak for themselves rather than relying on self-promotional copy.
3. **Zero-bloat static craft**: Preserve fast, zero-JS-by-default static delivery and Git-native Markdown/MDX authoring without CMS, backend, or tracking overhead.
4. **Terminology and factual discipline**: Use the exact domain vocabulary (`Project`, `Note`, `Draft`, `Project Status`) and never fabricate metrics, testimonials, or unverified claims.
