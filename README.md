# As Seen Online

Search public product review videos across TikTok, Instagram, and YouTube via the [Oriane API](https://www.oriane.xyz/api), cache results once in Postgres or SQLite, curate them in a minimal dashboard, and embed a Shadow-DOM-isolated video wall on any website.

## Features

- **Oriane Video Search** — Queries public TikTok, Instagram Reels, and YouTube videos across captions, transcripts, and hashtags with optional positive-sentiment filtering.
- **Database + Edge Caching** — Search results are stored in Neon Postgres (production) or local SQLite (dev). Visitor loads hit `/api/public/walls/[slug]` and never trigger a live Oriane API call.
- **Shadow DOM Embeddable Component** — Drop two lines of HTML (`<div data-as-seen-online="slug"></div>` + `<script src=".../embed.js" async></script>`) into Shopify, Webflow, React, or plain HTML without CSS collisions. Includes platform filter pills, Grid/Carousel/Masonry layouts, Light/Dark themes, and an interactive video lightbox.
- **Curate & Manage** — Pin top videos, hide off-topic clips, refresh the Oriane cache on demand, and switch layouts/themes live.

## Local Development

```bash
pnpm install
cp .env.example .env.local
# Add your ORIANE_API_KEY in .env.local
pnpm dev
```

Without `DATABASE_URL`, the app automatically stores data in `data/as-seen-online.db` (SQLite via `@libsql/client`).

## Deploying to Vercel + Neon Postgres

1. Import this repository in Vercel.
2. Add a free **Neon Postgres** database from Vercel Storage (sets `DATABASE_URL` / `POSTGRES_URL` automatically).
3. Add `ORIANE_API_KEY` (and optionally `AUTH_SECRET`) in Vercel Environment Variables.
4. Deploy — tables are created automatically on first request.
