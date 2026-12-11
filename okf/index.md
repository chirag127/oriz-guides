---
okf_version: "0.3"
title: Oriz guides umbrella knowledge
description: Layout and rules for the oriz-guides umbrella repository that holds the 16 Oriz blog hubs as submodules and shared blog assets.
license: "MIT"
---

# Oriz guides umbrella knowledge

## Layout

- Hubs live at `hubs/oriz-blog-<slug>/`, one Git submodule per hub. The folder name is the repository name.
- Each hub keeps its own `okf/index.md` with its rules and commands.
- Hubs: `oriz-blog-ai`, `oriz-blog-banking`, `oriz-blog-business`, `oriz-blog-careers`,
  `oriz-blog-family`, `oriz-blog-food`, `oriz-blog-gov`, `oriz-blog-health`,
  `oriz-blog-home`, `oriz-blog-invest`, `oriz-blog-learn`, `oriz-blog-leisure`,
  `oriz-blog-style`, `oriz-blog-tax`, `oriz-blog-tech`, `oriz-blog-travel`.
- Shared blog items belong in this umbrella: `/blog/` index page, `/blog/rss.xml`, redirect list builder, cross-hub checks, migration report, taxonomy and blog rules, and the new-hub template.

## Rules

- Bump a hub pointer here only after the hub commit is pushed.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- No new Cloudflare Workers, routes, cron jobs or billable services.
