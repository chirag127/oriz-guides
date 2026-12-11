# oriz-guides

Umbrella repository for the 16 Oriz blog hubs (`oriz.in/blog/`).

Each hub is its own Git repository. This repository holds all 16 hubs as Git submodules, plus shared blog tooling, taxonomy, cross-hub checks, redirect list builder, `/blog/` index page, `/blog/rss.xml`, and the new-hub template.

## Layout

| Path | What it is |
| --- | --- |
| `hubs/oriz-blog-<slug>/` | One blog hub. The folder name is the repository name. |
| `okf/` | Shared knowledge, taxonomy and blog rules (OKF v0.3). |

Hubs: `oriz-blog-ai`, `oriz-blog-banking`, `oriz-blog-business`, `oriz-blog-careers`,
`oriz-blog-family`, `oriz-blog-food`, `oriz-blog-gov`, `oriz-blog-health`,
`oriz-blog-home`, `oriz-blog-invest`, `oriz-blog-learn`, `oriz-blog-leisure`,
`oriz-blog-style`, `oriz-blog-tax`, `oriz-blog-tech`, `oriz-blog-travel`.

Each hub has its own build and deploy. See the `AGENTS.md` and `okf/index.md`
inside each hub.

## Clone

```sh
git clone --recurse-submodules https://github.com/chirag127/oriz-guides.git
```

To fetch one hub only:

```sh
git submodule update --init hubs/oriz-blog-tech
```

## Update a hub pointer

Commit and push inside the hub first. Then in this repository:

```sh
git add hubs/oriz-blog-<slug>
git commit -m "chore(hubs): bump oriz-blog-<slug>"
```

## Free tier rule

Nothing here may use up a free-tier limit: no new Cloudflare Workers, routes or
cron jobs, and no service that can bill.

## License

MIT
