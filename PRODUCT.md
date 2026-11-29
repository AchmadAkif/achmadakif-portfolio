# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Hiring managers & engineering recruiters**: Evaluating Achmad Akif for software engineering roles by reviewing shipped software and technical depth.
- **Fellow developers & technical peers**: Discovering open-source tools (such as React Map) and reading implementation and evaluation **Notes**.
- **Potential freelance or consulting clients**: Assessing engineering capability and reliability for web software engagements.
- **Achmad Akif (author)**: Maintaining a durable personal engineering log in Git alongside public-facing work.

## Product Purpose

A personal software engineering portfolio that showcases shipped **Projects** alongside the **Notes** documenting how they were built and evaluated. Success means a visitor can quickly verify real engineering work, inspect the underlying technical decisions and evidence, and reach out or follow the work via external links or RSS.

## Positioning

**Proof-through-process**: pairing shipped, usable software **Projects** with deep technical **Notes** that explain architecture, tradeoffs, and real evaluation data—rather than presenting a generic resume or surface-level project gallery.

## Operating Context

- Content is authored locally as Git-versioned Markdown/MDX files (`src/content/projects/`, `src/content/notes/`) and compiled into a static site via Astro (`npm run dev`, `npm run build`, `npm run check`).
- **Draft** Notes (`draft: true`) are visible during local development for writing and review, and automatically excluded from production builds.
- Visitors consume the site on the web across desktop and mobile browsers, or subscribe to **Notes** via `/rss.xml`.
- External discovery flows between the portfolio, GitHub repositories, published distribution listings (e.g., Chrome Web Store), LinkedIn, and email.

## Capabilities and Constraints

- **Static, zero-JS-by-default architecture** (ADR 0001, `docs/adr/0001-astro-static-markdown-stack.md`): Astro 5 static generation with Tailwind CSS v4 and Git-based Markdown/MDX content collections; no React meta-framework or external headless CMS. Client-side JavaScript is limited to minimal utility behavior (such as theme persistence).
- **Content model (`src/content.config.ts`)**:
  - **Projects** with `title`, `summary`, `status` (`active` | `completed` | `archived`), `year`, `stack`, optional `repoUrl`, `liveUrl`, and `screenshots`.
  - **Notes** with `title`, `publishedAt`, optional `summary`, optional `project` cross-reference to a single **Project**, and `draft` flag.
- **Routes**: Home index (`/`), individual Project pages (`/projects/[slug]`), individual Note pages (`/notes/[slug]`), RSS feed (`/rss.xml`), and generated sitemap.
- **Domain terminology (`GLOSSARY.md`)**: Strictly use **Project**, **Project Status** (`active`, `completed`, `archived`), **Note**, and **Draft**. Avoid *Work*, *portfolio item*, *case study*, *Stage*, *phase*, *Blog*, *post*, *article*, *devlog*, *WIP*, or *unpublished post*.
- **Open decisions**:
  - Adding an About, Resume/CV, or dedicated Contact section is planned for later consideration and is not yet scoped or built.
  - Live deployment status of `https://achmadakif.dev` and `hello@achmadakif.dev` (configured in `src/config/site.ts`) is not yet confirmed as active production endpoints.

## Brand Commitments

- **Name**: Achmad Akif.
- **Voice**: Concise, focused, technical, and evidence-grounded—documented through real engineering mechanics and tradeoffs rather than marketing hype.
- **Configured identity & links (`src/config/site.ts`)**: GitHub (`https://github.com/AchmadAkif`), LinkedIn (`https://linkedin.com/in/achmadakif`), Email (`mailto:hello@achmadakif.dev`), site URL (`https://achmadakif.dev`), and `public/favicon.svg`.

## Evidence on Hand

- **Project — React Map** (`src/content/projects/react-map.md`): Active 2026 Manifest V3 Chrome DevTools extension visualizing live React component hierarchies with real-time props/state inspection; adapted from Achmad Akif's 2026 bachelor's thesis in Informatics at UIN Sunan Kalijaga Yogyakarta.
  - Source repo: `https://github.com/AchmadAkif/react-map`
  - Live listing: `https://chromewebstore.google.com/detail/react-map/oeainfdgfdepkmpelemllinkpfiohglo`
  - Screenshot asset: `src/assets/screenshots/react-map.png`
- **Note 01** (`src/content/notes/01-crawling-react-fiber-via-devtools-hook.md`): Technical deep dive on intercepting `window.__REACT_DEVTOOLS_GLOBAL_HOOK__`, crossing the MV3 isolated world boundary, and split-mode Fiber crawling.
- **Note 02** (`src/content/notes/02-building-and-evaluating-react-map.md`): Background, design tradeoffs, and evaluation of React Map including a 63-developer UEQ-S study.
- **Absences (must not be fabricated)**: No additional projects, client testimonials, press mentions, benchmarks beyond the documented UEQ-S study, resume/work history entries, or portrait/headshot assets exist in the repository.

## Product Principles

1. **Show the work and the reasoning together**: Every major Project should be backed by concrete technical artifacts—live links, source code, screenshots, or linked Notes—so credibility comes from verifiable depth.
2. **Preserve the zero-JS, Git-first foundation**: Keep the site fast, static, and dependency-light, with all content versioned as Markdown/MDX in the repository.
3. **Never fabricate evidence**: Only represent real Projects, Notes, metrics, and credentials present in the repo; treat missing sections (like About/Resume) as explicitly unbuilt rather than filling them with placeholder claims.
4. **Keep domain language exact**: Use **Projects**, **Notes**, **Project Status**, and **Draft** consistently across UI copy, code, and documentation.
