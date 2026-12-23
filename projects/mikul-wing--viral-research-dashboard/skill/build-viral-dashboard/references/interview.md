# Interview script

Ask these grouped, a few at a time. Skip any the user already answered. Draft
suggestions rather than leaving them with a blank page — especially for lanes.

**Express option:** offer up front — "answer a few questions, or I pick sensible
defaults and you tweak after?" If they want express, ask only **brand name**,
**niche**, and **primary platform**, then draft everything else (tagline, audience,
lanes, a fitting preset) from the niche, scaffold, and let them adjust. Full
interview below for everyone else.

## Group 1 — What & who

1. **Project / brand name?** (becomes the header wordmark and the folder name)
2. **One-line tagline** for the header. (e.g. "Trend intel — internal")
3. **What subject or niche are you researching?** One or two sentences.
4. **Who is the audience** for that niche? One sentence. (Used to focus lanes and
   the sample copy; this maps to the research tool's "audience" if they use one.)

## Group 2 — Where & how

5. **Which platforms** do you watch? (Instagram / TikTok / YouTube / X / LinkedIn
   / Threads / Reddit — allow several.) **Which is primary?** The primary sets the
   base URL for `@handle` links on the site (instagram.com, tiktok.com/@,
   youtube.com/@, x.com, linkedin.com/in, threads.net/@, reddit.com/user).
6. **How will you get the numbers each week?** This is the important one — see the
   companion `gather-research` skill and `references/data-sources.md` for the full
   menu. In short:
   - **Free, official:** YouTube Data API (public stats + comments), Reddit (public
     JSON) — the easiest no-cost paths.
   - **A research tool:** vidiq (best for Instagram/TikTok outliers) or another.
   - **Your own analytics:** IG Insights / TikTok Analytics / YouTube Studio (your
     account only).
   - **Manual / agent-browsing:** always works; best for small batches on IG/TikTok/
     X/Threads/LinkedIn where there's no free API.
   Record the chosen source's name for the digest's "source" label. The dashboard
   itself reads JSON and never calls an API.
7. **How often** will you publish a digest? (weekly default)
8. **Feature your own channel? (optional)** The dashboard has an "OUR CHANNEL"
   snapshot — a read-out of one account *you own* (followers, top posts, what's
   working), shown above the weekly digests. If they want it, record the **handle +
   platform**; the `gather-research` skill fills `data/channel.json` on each sweep
   using the same source chosen in Q6 (e.g. YouTube Data API for a YT channel,
   vidiq `vidiq_ig_profile` for an IG handle, or their own analytics export). If
   they don't want it, skip it — the panel simply doesn't render when
   `data/channel.json` is absent.

## Group 3 — Lanes

9. **What are your lanes** — the recurring angles you want a table for each week?
   Aim for 3–8. Each lane becomes a titled section of ranked items.

   Offer drafts based on their niche. Patterns that generalize well:
   - a **core topic** lane ("emotional / melodic house")
   - a **format** lane ("track-ID / listicle reels", "before-after", "POV skits")
   - a **live / in-the-wild** lane ("festival crowd moments", "store hauls")
   - a **discovery** lane ("what song is this", "underrated finds")
   - a **relatable / meme** lane for the niche's in-jokes

   Example lane sets:
   - *House music:* Emotional/melodic house · Afterhours sets · Track-ID reels ·
     Live crowd moments · Relatable DJ memes
   - *Skincare:* Routine reveals · Ingredient explainers · Before/after · Derm
     myth-busting · Shelfie/haul
   - *Mechanical keyboards:* Build timelapses · Sound tests · Desk setups ·
     Group-buy hype · "Which switch" debates

## Group 4 — Hosting, look & privacy

10. **How do you want to host it?** The dashboard is a plain Next.js app with no
   Vercel lock-in, so this is a free choice — record it; it decides which publish
   steps you hand them at the end (Phase 5).
   - **On your own computer** — `npm run serve` builds it and serves it at
     `http://localhost:3000`. No account, nothing leaves their machine. Best for
     solo / fully-private use.
   - **Vercel** — free, gives a public URL in ~2 min (`npm run deploy`). Best for
     sharing a link with a team.
   - **Another host** — any Node-capable host (a VPS, Docker, Render, Railway, Fly,
     Netlify). Same `npm run build`; they point the output wherever they like.
   Default to asking, not assuming — plenty of people want this to stay on their
   own machine.
11. **Private or public?** A username + password gate (via `middleware.ts`) can lock
    the whole site. It works the same whether they self-host, use Vercel, or another
    Node host — set `DASHBOARD_USER` + `DASHBOARD_PASS` and it's on; leave them unset
    and the site is open (fine for a local-only solo setup). **Caveat:** a *pure
    static-file* host (GitHub Pages, plain S3/nginx) can't run the gate — if they
    pick one, tell them the password won't apply there.
12. **Look:** pick a **preset** (show the names from `theme-presets.md`) **or**
    say you'll provide a **brand book** (PDF / logo / screenshots) to theme it.

## Confirm

Play back a one-paragraph summary: brand, subject, platforms, the lane list,
cadence, source label, any **own-channel** feature, **how they're hosting it**,
privacy, and chosen look. Get a yes before scaffolding.
