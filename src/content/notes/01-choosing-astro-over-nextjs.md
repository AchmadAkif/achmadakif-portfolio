---
title: Choosing Astro over a React meta-framework
publishedAt: 2026-11-20
summary: Why a zero-JS static build with typed content collections beat Next.js for a minimalist portfolio.
project: portfolio-site
draft: false
---

When starting this portfolio, the goal was a fast, quiet reading experience with no unnecessary runtime overhead.

Astro's Content Layer lets me define **Projects** and **Notes** with strict TypeScript schemas and typed references:

```ts
const notes = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    publishedAt: z.coerce.date(),
    project: reference('projects').optional(),
    draft: z.boolean().default(false),
  }),
});
```

If a note ever references a missing project slug, the build fails immediately instead of shipping a broken link.
