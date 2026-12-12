# oriz-guides: agent instructions

Umbrella repository for the 16 Oriz blog hubs (`https://oriz.in/blog/`) and the shared blog code.
It is the `guides/` submodule of `chirag127/oriz-root`. Read `okf/index.md` first.

## Layout

- `hubs/oriz-blog-<slug>/` holds each blog hub as a Git submodule. The folder name is the repository name.
- Each hub keeps its own `AGENTS.md`, `okf/`, build and deploy. Work inside the hub for hub-only changes.
- `site/`: `/blog/` index and `/blog/rss.xml` (Astro 7 static build, `base: '/blog'`). oriz-in copies
  `site/out/` into its `out/blog/`; there is no Worker or route for it.
- `site/lib/hubs.ts`: the 16 hubs. Keep it in step with `HUBS` in oriz-in `lib/site.ts`.
- `data/blog-feed.json`: committed post snapshot (`pnpm feed`). oriz-in's home page reads it too.
- `scripts/`: `build-feed.ts`, `build-redirects.ts`, `check-hubs.ts`, `migration-report.ts`, `new-hub.ts`,
  shared code in `scripts/lib/`. Node runs them directly (type stripping), so no
  parameter properties or enums, and imports use `.ts` extensions.
- `site/lib/areas.ts`: the 12 guide areas (every hub in exactly one). `data/guides.json` (`pnpm guides`): key points, checklist, level per guide. Pages: `/blog/areas/<area>/` (learning path), `/blog/study/<hub>/<slug>/` (key points, checklist, 5-question quiz, books), `/blog/progress/` (export and import). Post URLs `/blog/<hub>/<slug>/` do not change. Progress is local-first in `localStorage`.
- `okf/`: `serving.md`, `blog-rules.md`, `taxonomy.md`, `pillar-plan.md`.

## Commands

| Job | Command | Healthy output (tail) |
| --- | --- | --- |
| Install | `pnpm install --frozen-lockfile` | `Done in ...` |
| Typecheck | `pnpm typecheck` | no output, exit 0 |
| Lint | `pnpm lint` | `Checked N files ... No fixes applied.` |
| Unit tests | `pnpm test` | `Test Files  3 passed (3)` |
| Build | `pnpm build` | `1 page(s) built` |
| Guide data | `pnpm guides` (`--check` to verify) | `build-guides: wrote N guides to data/guides.json ...` |
| Feed snapshot | `pnpm feed` | `build-feed: wrote N posts from 16 hubs to data/blog-feed.json` |
| Redirect list | `pnpm redirects` (dry run) | `Dry run: nothing uploaded. ...` |
| Cross-hub checks | `pnpm check:hubs` | `check-hubs: N posts in 16 hubs, 0 errors, M warnings.` |
| Migration report | `pnpm migration:report` | `Missing targets: none.` |
| New hub | `pnpm new-hub <slug>` (dry run) | `Dry run: nothing written. ...` |

## Rules

- Commit and push inside a hub before you bump its pointer here.
- Commit identity: `76880977+chirag127@users.noreply.github.com`.
- Never force-push or rewrite history.
- Do not add anything that uses up free-tier limits: no new Cloudflare Worker, no new route,
  no cron job, nothing that can bill. CI runs on push and pull request only.
- `pnpm redirects --apply` changes the live redirect list. Run the dry run first and read the diff.
  Tests mock `fetch` and never call Cloudflare.
- Never print Cloudflare tokens. Read them from the environment or `ORIZ_ENV_FILE` by name.
- New hubs go in `hubs/oriz-blog-<slug>/` and follow the same layout as the existing hubs.
