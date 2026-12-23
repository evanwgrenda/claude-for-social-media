# Viral Research Dashboard

A static dashboard that renders weekly social-media research as clean, shareable
pages. Built with **Next.js 15** (App Router) + plain CSS. **No database, no live
API calls, no keys in the app** — it reads JSON files at build time.

## How it works

- **Brand text** lives in `data/site.json` (header, hero, footer, primary
  platform).
- **Each week** is one file: `data/digests/<YYYY-MM-DD>.json`. The site lists them
  newest-first and renders one page each.
- **Look** is set by the CSS variables at the top of `app/globals.css`.
- **Your own account** (optional): add `data/channel.json` to show a snapshot on
  the home page; omit it to hide that section.

The full JSON shapes are documented in the data contract that came with the
builder, and the authoritative types are in `lib/digests.ts` and `lib/site.ts`.

## Run it locally

```bash
npm install
npm run dev          # http://localhost:3000  (open, no auth locally)
```

## Add a week

1. Create `data/digests/2026-01-22.json` (filename date must match the `date`
   inside).
2. Fill it following the data contract — or paste your raw numbers to Claude and
   ask it to format a digest.
3. `npm run validate` to check it, then refresh.

Reel tables only show items with **100K+ views**; "accounts to watch" shows only
**20K–200K-follower** handles. Keep smaller numbers in the file — they still feed
the formats/accounts analysis.

## Gather data (optional, free)

Bundled fetch scripts pull candidates you can curate into a digest — no paid service:

```bash
npm run gather:youtube -- --handle @somechannel --max 25   # free YouTube Data API
npm run gather:reddit  -- --subreddit espresso --time week  # free Reddit app
npm run gather:channel -- --handle @yourchannel             # your own channel → data/channel.json
```

Put keys in `.env.local` (copy `.env.local.example`) — the scripts auto-load it.
For Instagram/TikTok (no free API), use vidiq if you have it, or ask Claude to read
public posts in its browser. The `gather-research` skill runs this whole flow and
writes the digest for you.

## Test

```bash
npm test     # validates the data contract + checks the gather scripts (no deps)
```

## Change the look

Replace the `:root { ... }` block at the top of `app/globals.css` with a different
theme preset (or ask Claude to re-theme it from your brand book). Everything is
token-driven, so swapping those variables restyles the whole site.

## Host it — your choice

This is a plain Next.js app with **no Vercel lock-in**. Pick whichever fits.

### A. On your own computer (no account, nothing leaves your machine)

```bash
npm run serve        # validates digests, builds, serves at http://localhost:3000
```

Keep that terminal open; the site stays up. Re-run after you add a week. To reach
it from other devices on your network, start it with `npm run serve -- -H 0.0.0.0`
and visit `http://<your-computer-ip>:3000`.

### B. Deploy to Vercel (free public URL, ~2 min)

```bash
npm i -g vercel        # once
vercel login           # once
vercel link            # once — set Root Directory to this folder

# Private site (recommended): set a username + password
vercel env add DASHBOARD_USER production
vercel env add DASHBOARD_PASS production

npm run deploy         # validates all digests, then deploys to production
```

`npm run deploy` runs `vercel --prod --yes` for you after validating. Re-run it any
time you add a week.

### C. Host it anywhere else (VPS, Docker, Render, Railway, Fly, Netlify…)

```bash
npm run build
npm start              # production server on http://localhost:3000 — put it behind
                       # your host's process manager / reverse proxy / container
```

Any **Node-capable** host works unchanged. Set `PORT` to change the port.

> **Static-only hosts (GitHub Pages, plain S3/nginx):** the app renders, but the
> password gate below **won't run** — it needs a Node runtime. Use A, B, or C if
> you want the login gate.

## Access control (works on A, B, and C)

`middleware.ts` password-gates the whole site when `DASHBOARD_USER` and
`DASHBOARD_PASS` are set. Set them wherever the app runs:

- **Own computer:** copy `.env.local.example` → `.env.local` and fill both in.
- **Vercel / other host:** set them as environment variables in that host's settings.

If unset, the site is open — fine for a local, solo setup; set them for anything
shared.
