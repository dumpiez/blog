# TLDR — dumpiez's blog

A static, paper-like Astro 5 + TypeScript blog (English, author **dumpiez**,
`https://blog.dumpiez.com`), inspired by astro-daybook. Two content types: short
**diary** entries and longer **articles**. No RSS, search, archives page,
categories, tags, comments, friends or about page — by design.

## Run it

| Command | What it does |
| --- | --- |
| `pnpm install` | Install deps (pnpm; `pnpm-workspace.yaml` approves `esbuild`/`sharp` builds) |
| `pnpm dev` | Dev server at http://localhost:4321 |
| `pnpm build` | Static build into `dist/` |
| `pnpm preview` | Preview the production build |
| `pnpm astro check` | Type-check (0 errors expected) |
| `pnpm add_diary` | New diary entry for today (prompts for an optional title) |
| `pnpm add_diary "Title"` | Same, title from the argument, no prompt |
| `pnpm add_article "Title"` | New article (prompts for an optional description) |
| `npm run add_diary` / `npm run add_article "Title"` | npm equivalents — both work |

## Routes

- `/`, `/2`, … — diary home: pinned entries on page 1, then month-grouped,
  newest first, 10 per page
- `/daily/[slug]` — one diary entry (no outline/TOC here, ever)
- `/posts`, `/posts/2`, … — articles, newest first, 8 per page
- `/posts/[slug]` — one article; shows the TOC/outline if it has headings
- `404.html` — custom not-found page

## Writing content

Diary (`src/content/daily/YYYY-MM-DD-slug.md`):

```yaml
---
title: "Optional"            # optional
date: 2026-12-13T21:30:00    # required (wall-clock; formatted in UTC, tz-safe)
pinned: false                # optional — pins to top of home page 1
draft: false                 # optional — hidden in prod, visible in dev
---
```

Article (`src/content/posts/slug.md` or `.mdx`):

```yaml
---
title: "Required"
date: 2026-12-13T10:00:00
updated: 2026-12-14T09:00:00 # optional
description: "Optional summary for listings/meta"
draft: false
---
```

No categories, no tags — removed from schemas, UI and scripts.

## Scripts in detail (`scripts/`)

- `add-diary.mjs` — optional title (argument or prompt, Enter = untitled),
  filename `YYYY-MM-DD-slug.md`, frontmatter with current local date/time.
- `add-article.mjs` — title required (argument or prompt, re-asks if empty),
  one prompt for an optional description, filename slugified title.
- Both: never overwrite (duplicates get `-2`, `-3`, …), then open the file in
  `$VISUAL` → `$EDITOR` → VS Code if present; otherwise print the path.
  Frontmatter values are JSON-quoted, so titles with `:`/`#`/quotes are safe.
- `prompt.mjs` — queue-based line prompter. Needed because Node 26's
  `readline/promises` silently drops piped stdin lines; this works on TTY and pipe.

## Code map

```
astro.config.mjs        site URL, MDX + sitemap, dual-theme Shiki (github light/dark)
src/config/site.ts      name/author "dumpiez", description, url, page sizes, nav (Diary, Articles)
src/content.config.ts   daily + posts schemas (glob loader)
src/layouts/
  BaseLayout.astro      <head> SEO/OG/canonical, font preload, theme init, header/footer;
                        `wide` prop widens the container for the article gutter
  DiaryLayout.astro     diary header (title-or-date, pinned badge) + prose
  PostLayout.astro      article header + prose + right outline when headings exist
src/components/
  common/               Header (nav + active state), Footer, ThemeToggle, Pagination
  diary/                DiaryCard (whole-card link), DiaryList (month grouping)
  post/                 PostCard (whole-card link), PostList, TableOfContents (+scrollspy)
src/pages/              [...page].astro (diary home), daily/[slug].astro,
                        posts/[...page].astro, posts/[slug].astro, 404.astro
src/styles/global.css   ALL styling: @font-face, tokens, light/dark, cards, TOC, prose
src/utils/
  date.ts               UTC-getter formatters (13 Sun · 21:30, December 2026, month keys)
  content.ts            sort desc, group-by-month, excerpt(), hrefs, isVisible(draft)
public/fonts/           ChillRoundF-subset.woff2 (46 KB) + ChillRoundF-OFL.txt
public/                 favicon.svg ("d" mark), robots.txt
```

## Design notes

- **Font:** ChillRoundF （寒蝉全圆体） subset — Latin/Greek/punctuation/arrows/
  symbols, 883 codepoints, from ChillRoundF v3.0 (OFL-1.1), built with fontTools
  `pyftsubset`. First in the sans/serif stacks; system fonts cover glyphs outside
  the subset (e.g. CJK). Regenerate with roughly:
  `pyftsubset ChillRoundF.ttf --flavor=woff2 --unicodes="U+0020-007E,U+00A0-00FF,U+0100-024F,U+0370-03FF,U+2000-206F,U+2070-209C,U+20A0-20BF,U+2100-214F,U+2190-21FF,U+2200-22FF,U+2460-24FF,U+2500-25FF,U+2600-26FF,U+2700-27BF,U+FB00-FB06" --layout-features='kern,liga,tnum,onum,zero'`
- **Theme:** CSS custom properties; paper light / dark via OS preference +
  toggle button persisted in `localStorage` (set pre-paint, no FOUC). Pink accent,
  hairline borders, rounded display type.
- **Cards:** every diary/article listing item is one outlined `<a>` card — the
  entire card (date, title, excerpt/description, “Read →”) links to the entry.
- **Article outline (TOC):** articles only, in a three-part layout —
  free space | 720px reading column | free space + outline (`1fr / 720px / 1fr`
  grid, ≥1240px viewport, 1320px container). Equal side tracks keep the reading
  column centred; the outline lives in the right track and pushes nothing.
  It is *delayed-sticky* — the aside has `padding-top: 11rem` so the outline
  scrolls with the page first, then sticks at `top: 72px` once you reach it.
  <1240px: outline stacks as a block above the centred article. Scrollspy
  (IntersectionObserver) highlights the current section. No headings → no outline.
- **Prose:** headings, quotes, tables, dual-theme syntax highlighting, images,
  `scroll-margin-top` for anchor jumps. Responsive, focus-visible outlines,
  reduced-motion support.

## Deploy

`pnpm build` → upload `dist/` to any static host. `site` is already
`https://blog.dumpiez.com` in `astro.config.mjs` + `src/config/site.ts`
(canonicals, sitemap-index.xml and robots.txt derive from it). Sample entries in
`src/content/daily|posts/` are placeholders — safe to delete or replace.
