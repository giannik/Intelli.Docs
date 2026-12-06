# Intelli Docs

The public site of the modules' manuals, in Greek: <https://giannik.github.io/Intelli.Docs/>

Built with [Docusaurus](https://docusaurus.io/) and published on GitHub Pages by a GitHub Action, as the CrestApps Orchard Core
modules publish theirs.

| Module | User guide | Technical guide |
| --- | --- | --- |
| Κονσόλα λογιστικού γραφείου (Accountants) | [docs/accountants/user-guide.mdx](docs/accountants/user-guide.mdx) | [docs/accountants/technical-guide.mdx](docs/accountants/technical-guide.mdx) |
| Εργασίες πεδίου (Field Service) | [docs/field-service/user-guide.mdx](docs/field-service/user-guide.mdx) | later |

The manuals are written in English in a private repository and translated here. **[PUBLISHING.md](PUBLISHING.md)** says what is
published, what never is, and how a change in the source becomes a pull request here. **[SYNC.md](SYNC.md)** is the runbook of the
weekly sync that does it.

## Run it locally

Node 20 or later (CI uses 24).

```bash
npm ci
npm start              # http://localhost:3000/Intelli.Docs/ (live reload; search works only in a build)
npm run check          # the public check, then a production build that fails on a broken link or anchor
npm run serve          # serve the build, with search
```

## Layout

```
docs/<module>/            the pages, one sidebar per module (sidebars.js)
docs/<module>/videos/     generated: a page per shown video (chapters, transcript) and the module's video library
src/data/videos.json      every video slug, its Greek title and, once public, its YouTube id
src/data/video-chapters.json  generated: each shown video's chapters and page, listed under its embeds
src/components/Video/     <Video slug="…" />, usable in any page
i18n/el/code.json         the theme's own words in Greek (Docusaurus ships no Greek)
scripts/check-public.mjs  the guard that fails the build on anything private (PUBLISHING.md §3)
scripts/denylist.sha256   hashes of private names the guard refuses
scripts/sync-status.mjs   what the site is behind on: pages, new manuals, videos (SYNC.md)
scripts/video-pages.mjs   writes the video pages and video-chapters.json from the videos' metadata and captions (SYNC.md §5)
.github/workflows/        validate.yml (every branch and pull request), deploy.yml (main → GitHub Pages)
```

## Publishing

`deploy.yml` builds and publishes on every push to `main`, once:

1. the repository is **public** (while it is private the deploy is skipped), and
2. **Settings › Pages › Source** is **GitHub Actions** (the workflow refuses to deploy otherwise, so that a branch build cannot race
   it).

After the first deploy, the workflow checks that the live site serves the build it just made.

A custom domain later: add `static/CNAME` with the domain, set `url` to it and `baseUrl` to `/` in `docusaurus.config.js`, and point
the domain's DNS at GitHub Pages.
