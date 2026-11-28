---
title: Modeling Projects and Notes chronologically
publishedAt: 2026-11-25
summary: Keeping recent notes on top of the home page while telling each project's story from start to finish.
project: portfolio-site
draft: false
---

One subtle UX choice came up while designing the relationship between **Projects** and **Notes**:

- On the home page (`/`), visitors want to see what I wrote most recently — so **Notes** are ordered **newest-first**.
- Inside a **Project** page (`/projects/[slug]`), visitors are reading how the project evolved — so linked **Notes** are ordered **oldest-first**.

Keeping both views backed by the same `publishedAt` timestamp means zero duplicate curation.
