---
okf_version: "0.3"
title: Oriz guides umbrella knowledge
description: Layout, scripts and rules for the oriz-guides umbrella that holds the 16 Oriz blog hubs and the shared blog code.
license: "AGPL-3.0-or-later"
---

# Oriz guides umbrella knowledge

- [serving.md](serving.md): how `/blog/` and `/blog/rss.xml` are built and served through oriz-in, the post
  snapshot, and the redirect list for old URLs.
- [blog-rules.md](blog-rules.md): frontmatter, links, YMYL sourcing, hub boundaries and old-content migration.
- [taxonomy.md](taxonomy.md): the 16 hubs with their categories and subcategories.
- [pillar-plan.md](pillar-plan.md): pillar and supporting post targets, and the counts per category today.

## Layout

- Hubs live at `hubs/oriz-blog-<slug>/`, one Git submodule per hub. The folder name is the repository name.
  Each hub keeps its own `AGENTS.md`, `okf/`, build and deploy.
- `site/`: the `/blog/` index page, `/blog/rss.xml`, and the `/notes/` blog with `/notes/rss.xml` (Astro 7 static build, no base; assets in `/guides/_astro/`). Notes live in `site/content/notes/*.md` (frontmatter: title, description, kind essay|take|note, published, optional updated, tags, draft).
- `scripts/`: feed snapshot, redirect list builder, cross-hub checks, migration report, new-hub template.
- `data/blog-feed.json`: committed post snapshot. `vendor/`: `@chirag127/*` kit tarballs.
- This repo is the `guides/` submodule of the top umbrella `chirag127/oriz-root`.

## Rules

- Bump a hub pointer here only after the hub commit is pushed.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- No new Cloudflare Workers, routes, cron jobs or billable services.
