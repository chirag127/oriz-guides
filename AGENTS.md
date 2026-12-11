# oriz-guides: agent instructions

Umbrella repository for the 16 Oriz blog hubs (`https://oriz.in/blog/`). Read `okf/index.md` first.

## Layout

- `hubs/oriz-blog-<slug>/` holds each blog hub as a Git submodule. The folder name is the repository name.
- Each hub keeps its own `AGENTS.md`, `okf/`, build and deploy. Work inside the hub for hub-only changes.
- Shared blog assets live in this repository: `/blog/` index page, `/blog/rss.xml`, redirect list builder, cross-hub checks, migration report, taxonomy and blog rules, and the new-hub template.

## Rules

- Commit and push inside a hub before you bump its pointer here.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- Never force-push or rewrite history.
- Do not add anything that uses up free-tier limits: no new Cloudflare Worker, no new route,
  no cron job, nothing that can bill.
- New hubs go in `hubs/oriz-blog-<slug>/` and follow the same layout as the existing hubs.
