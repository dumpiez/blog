# dumpiez's blog — Plan & current status

> **Status: implemented and verified.** `pnpm astro check` passes with 0 errors and
> `pnpm build` produces 9 static pages. This document describes the blog as it exists
> today (updated after the archives/font/cards/TOC revisions).

## Overview

A quiet, paper-like Astro blog inspired by
[astro-daybook](https://github.com/God-2077/astro-daybook), written in English by
**dumpiez**, deployed at <https://blog.dumpiez.com>.

Two content types:

- **Diary** — short, date-based journal entries. Optional title; shown on the
  paginated home page, grouped by month, newest first. Pinned entries appear once
  at the top of page 1.
- **Articles** — longer posts with a title, date and optional description/updated
  date. Listed on `/posts`, paginated.

Intentionally **not** included: RSS, search, friends/links page, about page,
archives page, comments, categories, tags, multi-language support.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Astro 5.18 (static output) |
| Language | TypeScript 5.9 (`@astrojs/check` for `pnpm astro check`) |
| Package manager | pnpm (lockfile committed; npm scripts also work) |
| Content | Astro Content Collections with the glob loader (Markdown/MDX) |
| Integrations | `@astrojs/mdx`, `@astrojs/sitemap` |
| Styling | Vanilla CSS custom properties — no CSS framework |
| Icons | Inline SVG |
| Runtime deps | `sharp` (Astro image service), `date-fns`, `slugify` |

Requires Node.js 20+.

## Routes

| Route | Description |
| --- | --- |
| `/` and `/2`, `/3`, … | Diary home — pinned section on page 1, month-grouped entries, pagination |
| `/daily/[slug]` | Single diary entry |
| `/posts`, `/posts/2`, … | Articles listing (paginated, newest first) |
| `/posts/[slug]` | Single article — the only pages with a table of contents |
| `404.html` | Custom not-found page |

There is no `/archives` page (removed); month grouping on the diary home covers
browsing by time.

## Content model

Diary (`src/content/daily/*.md`):

```yaml
---
title: "Optional title"        # optional
date: 2026-12-13T21:30:00      # required, wall-clock time
pinned: false                  # optional, default false
draft: false                   # optional, default false
---
```

Article (`src/content/posts/*.md` / `*.mdx`):

```yaml
---
title: "Article title"         # required
date: 2026-12-13T10:00:00      # required
updated: 2026-12-14T09:00:00   # optional
description: "Short summary"   # optional (listings + meta tags)
draft: false                   # optional, default false
---
```

There are **no categories and no tags** anywhere — not in frontmatter, schemas,
listings, detail pages, or the creation scripts.

Notes:

- Dates are wall-clock times. All formatters in `src/utils/date.ts` use UTC
  getters, so `2026-12-13T21:30:00` renders as a large `13` with `Sun · 21:30`
  beneath it, identically in dev, CI, and production builds regardless of
  machine timezone.
- `draft: true` hides an entry from production builds but keeps it visible under
  `pnpm dev` for previewing.

## Design

### Font — ChillRoundF subset

- Source: ChillRoundF v3.0 （寒蝉全圆体） from
  [Warren2060/ChillRound](https://github.com/Warren2060/ChillRound), SIL OFL 1.1
  (license kept at `public/fonts/ChillRoundF-OFL.txt`).
- Subset to Latin, Latin Extended, Greek, general punctuation, arrows, math,
  box/geometric shapes and a few symbol blocks (883 codepoints, **46 KB WOFF2**,
  vs. the 5.9 MB full TTF). Built with `fontTools`/`pyftsubset`.
- Loaded with `@font-face` (weights 400 and 700, `font-display: swap`,
  `unicode-range`) in `src/styles/global.css`, preloaded in `BaseLayout`, and
  placed first in both the sans and serif stacks. Glyphs outside the subset
  (e.g. CJK) fall back to system fonts. Code keeps the system monospace stack.

### Theme

- Paper-like light theme with a dark counterpart; CSS custom properties in
  `src/styles/global.css`. Dark mode follows the OS preference by default and a
  manual toggle (`localStorage`, applied pre-paint to avoid FOUC).
- Soft pink accent, hairline borders, serif display headings, 720px reading
  column, responsive down to mobile, `prefers-reduced-motion` respected.

### Cards

Diary and article listings render each entry as an **outlined card that is one
single link**: the whole card (date, title, excerpt/description, read hint) is an
`<a class="entry-card">`, so clicking anywhere navigates to the entry. No nested
links; the card is naturally keyboard-focusable.

### Article outline (TOC) — articles only, never diary

- Appears on `/posts/[slug]` pages whose article has headings; hidden otherwise.
  Diary pages never show an outline.
- **Centred reading column (three-part layout):** on viewports ≥1240px the page
  is a `1fr / 720px / 1fr` grid inside a 1320px container — free space, reading
  column, free space — so the text is exactly centred and the outline occupies
  the start of the right free track (with a 2rem gap); neither pushes the other.
  Below 1240px the outline stacks as a block above the still-centred article.
- **Aligned with the title, then sticky:** the aside spans the article's full
  height with `padding-top: 1.65rem`, so the outline starts level with the
  article title (below the eyebrow) and sticks (`position: sticky; top: 72px`)
  once the title scrolls past that offset.
- Scrollspy highlights the section currently being read
  (`IntersectionObserver`, `src/components/post/TableOfContents.astro`).

## Content-creation scripts

```bash
pnpm add_diary                              # prompts for an optional title
pnpm add_diary "A title for today"           # title from the argument
pnpm add_article "My article title"          # prompts for an optional description
npm run add_diary  /  npm run add_article "Title"   # npm equivalents work too
```

- Diary → `src/content/daily/YYYY-MM-DD-slug.md` with today's date.
- Article → `src/content/posts/slug.md` (slugified title).
- Existing filenames get `-2`, `-3`, … suffixes instead of being overwritten.
- The created file opens in `$VISUAL` / `$EDITOR`, or VS Code when available.
- `scripts/prompt.mjs` is a queue-based prompter: Node 26's
  `readline/promises` drops lines when stdin is piped, so prompts collect `line`
  events and work identically on a TTY and through a pipe.

Other scripts (`package.json`): `dev`, `start`, `build`, `preview`, `astro`.
Type checking is run directly: `pnpm astro check`.

## Configuration

All in `src/config/site.ts`: author/name `dumpiez`, title, subtitle, description,
site URL (`https://blog.dumpiez.com`), pagination sizes (diary 10/page, articles
8/page), and navigation (Diary `/`, Articles `/posts`). The same URL drives
canonical links, Open Graph tags, the sitemap and `robots.txt` (both generated
into `dist/` by `@astrojs/sitemap` and `public/robots.txt`).

## Project structure

```
public/            favicon.svg, robots.txt, fonts/ (ChillRoundF subset + OFL)
scripts/           add-diary.mjs, add-article.mjs, prompt.mjs
src/
├── components/
│   ├── common/    Header, Footer, ThemeToggle, Pagination
│   ├── diary/     DiaryCard, DiaryList
│   └── post/      PostCard, PostList, TableOfContents
├── config/site.ts
├── content.config.ts         daily + posts collection schemas
├── content/daily/            diary entries (Markdown)
├── content/posts/            articles (Markdown/MDX)
├── layouts/       BaseLayout (SEO/theme/wide container), DiaryLayout, PostLayout (TOC)
├── pages/         [...page].astro (diary home), daily/[slug].astro,
│                  posts/[...page].astro, posts/[slug].astro, 404.astro
├── styles/global.css         ChillRoundF @font-face, tokens, cards, TOC, prose
└── utils/         date.ts (UTC-safe formatting), content.ts (sort/group/excerpt)
```

## Acceptance criteria

- [x] `pnpm dev` serves the site; home shows paginated, month-grouped diary
      entries with a pinned section
- [x] `/posts` lists articles; individual diary/article pages render prose with
      syntax-highlighted code
- [x] Whole outlined cards link to their entries (listings, both content types)
- [x] Article outline: right gutter on wide screens, centred text column,
      sticks only after being scrolled to; absent on diary pages and on
      heading-less articles
- [x] ChillRoundF subset font is the site font (46 KB WOFF2 + preload)
- [x] No archives page, categories, or tags anywhere
- [x] Light/dark toggle persists; `pnpm astro check` → 0 errors
- [x] `pnpm add_diary` / `pnpm add_article "Title"` create files and open an
      editor (tested with both pnpm and npm)
- [x] `pnpm build` emits a static `dist/` (9 pages) with sitemap + robots.txt
