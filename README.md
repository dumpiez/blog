# dumpiez's blog

A quiet, paper-like blog built with [Astro](https://astro.build/), inspired by
[astro-daybook](https://github.com/God-2077/astro-daybook). It has two kinds of
content:

- **Diary** — short, date-based entries (one page per day, optional title).
- **Articles** — longer posts with a short description.

The site is English-only, has light/dark themes, and intentionally ships without
RSS, search, comments, a friends page or an about page.

## Requirements

- Node.js 20+
- [pnpm](https://pnpm.io/) (the lockfile is pnpm-based; npm works too)

## Getting started

```bash
pnpm install
pnpm dev
```

The dev server runs at <http://localhost:4321>.

```bash
pnpm build     # static build into dist/
pnpm preview   # preview the production build
```

## Writing

### Add a diary entry

```bash
pnpm add_diary
pnpm add_diary "A title for today"
```

Creates `src/content/daily/YYYY-MM-DD-slug.md` with the current date and opens it
in `$VISUAL` / `$EDITOR` (or VS Code when available). Press Enter at the prompt to
skip the title.

### Add an article

```bash
pnpm add_article "My article title"
```

Creates `src/content/posts/slug.md`, asks for an optional description, then
opens the file.

> Both scripts also work through npm: `npm run add_diary`, `npm run add_article "Title"`.

### Writing manually

Create a file in `src/content/daily/` or `src/content/posts/` with frontmatter:

```yaml
---
# Diary
title: "Optional title"
date: 2026-12-13T21:30:00
pinned: false
draft: false
---
```

```yaml
---
# Article
title: "Article title"
date: 2026-12-13T10:00:00
updated: 2026-12-14T09:00:00   # optional
description: "Short summary shown in listings and meta tags."
draft: false
---
```

Notes:

- `date` is required for both collections; `title` is optional for diary entries.
- `pinned: true` keeps a diary entry at the top of the first page (it is excluded
  from the normal paginated stream so it never appears twice).
- `draft: true` hides an entry from production builds. Drafts stay visible in
  `pnpm dev` so you can preview them.
- Dates are wall-clock times: `2026-12-13T21:30:00` is displayed as 21:30, and the
  same file renders identically on any machine.

## Project structure

```
src/
├── components/
│   ├── common/      Header, Footer, ThemeToggle, Pagination
│   ├── diary/       DiaryCard, DiaryList
│   └── post/        PostCard, PostList, TableOfContents
├── config/site.ts   Site name, description, URL, navigation, page sizes
├── content/
│   ├── daily/       Diary entries (Markdown)
│   └── posts/       Articles (Markdown / MDX)
├── layouts/         BaseLayout, DiaryLayout, PostLayout
├── pages/
│   ├── [...page].astro       Diary home (paginated)
│   ├── daily/[slug].astro    Diary entry page
│   ├── posts/[...page].astro Articles listing (paginated)
│   ├── posts/[slug].astro    Article page
│   └── 404.astro
├── styles/global.css  Design tokens, light/dark themes, typography
└── utils/             Date formatting, sorting/grouping, excerpts
```

## Configuration

Edit `src/config/site.ts` to change:

- `name`, `title`, `subtitle`, `description`, `author`
- `url` (currently `https://blog.dumpiez.com`) — used for canonical URLs, the
  sitemap and Open Graph tags
- `pagination.diaryPerPage` / `pagination.postsPerPage`
- `navigation` links

The accent colour and light/dark palettes live in `src/styles/global.css` as CSS
custom properties.

## Features

- Paginated diary home with pinned entries and month grouping
- Outlined, fully-clickable cards in the diary and article listings
- Individual entry/article pages with prose styling and syntax-highlighted code
- Article pages with a sticky outline (table of contents) in the right gutter
  on wide screens; the reading column stays centred. Diary pages have no outline.
- ChillRoundF subset (Latin & symbols, 46 KB WOFF2, OFL-1.1) — see `public/fonts/`
- Light/dark theme (system preference, remembered via `localStorage`)
- Sitemap (`/sitemap-index.xml`) and `robots.txt`
- Responsive layout, accessible focus states, reduced-motion support

## Deployment

`pnpm build` produces a fully static site in `dist/`. Upload it to any static
host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, nginx, …).

If the site is served from a subpath, set `site` and `base` in `astro.config.mjs`.
