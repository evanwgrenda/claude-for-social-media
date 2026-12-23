# Data contract

Two kinds of JSON drive the app. `data/site.json` holds brand text (one file).
`data/digests/<YYYY-MM-DD>.json` holds one week each. Both are plain JSON read at
build time. The authoritative TypeScript types live in `lib/digests.ts` and
`lib/site.ts` in the template — keep these in sync with that.

## `data/site.json`

```jsonc
{
  "brand": "ACME",                 // header wordmark (short, often uppercase)
  "dot": ".",                      // accent char after the wordmark; "" to omit
  "subtitle": "Trend intel — internal",
  "heroTitle": "Viral Research",
  "heroBlurb": "One-paragraph description of what this dashboard tracks.",
  "sourceLabel": "data via <your source> · generated manually",  // footer line
  "platform": "instagram",         // instagram | tiktok | youtube | x | linkedin | threads | reddit  (link base for @handles)
  "emptyHint": "Drop a dated JSON in data/digests/ to publish a week.",
  "soundsLabel": "Tracks & sounds to watch",  // the tracks section heading — rename for non-music niches
  "soundsNoun": "tracks"           // the noun on home cards ("3 tracks"); e.g. "products", "tools"
}
```

Every field is optional; the loader falls back to sensible defaults. Fill as many
as the interview covered.

## `data/digests/<YYYY-MM-DD>.json`

The filename date must equal the `date` field. One file = one weekly digest.

```jsonc
{
  "date": "2026-01-15",            // YYYY-MM-DD, also the route + sort key (newest first)
  "title": "Weekly sweep",         // optional subtitle
  "source": "vidiq · outlier search",
  "window": "~7d (2026-01-08 →)",
  "rankBy": "views + breakout (views ÷ followers) + repeatable formats",
  "note": "Optional caveat line. Mark sample data here.",
  "soundNote": "Optional note shown under the Tracks heading.",

  "lanes": [                       // one per interview lane; reels sorted by views
    {
      "label": "Core topic lane",
      "reels": [
        {
          "rank": 1,
          "views": 398800,
          "creator": "handle",      // no leading @
          "followers": 3500,
          "breakout": 113.9,        // views ÷ followers; 0 renders "—"
          "outlier": 11.4,          // views ÷ the account's OWN median recent views — "unusually good FOR THEM". gather fills this every sweep; "—" when baseline unknown
          "outlierMedian": 34900,   // optional: the median used for `outlier`, so the panel's info popover can show the exact math (views ÷ median ≈ outlier)
          "hook": "the opening line / premise",
          "format": "track-ID list reel",   // optional
          "track": "Artist — Title (Remix)", // optional
          "url": "https://www.instagram.com/reel/XXXX/",
          "offBrand": false,         // optional flag
          "metric": "26.4K likes",   // optional: overrides the reach cell when views are hidden

          // ---- Per-post breakdown (opens the slide-out panel) ----
          // A row with ANY of these (breakdown/why/transcript/frames/likes/comments)
          // becomes clickable → a side panel with the full breakdown. All optional;
          // gather's enrichment pass fills them for the top picks.
          "breakdown": "1–3 sentences: what the post actually IS — the walkthrough / mechanic", // optional
          "why": "one line: why it worked (hook mechanic, format, timing)", // optional
          "transcript": "spoken transcript (free local Whisper) for fast rewriting", // optional — collapsed in the panel, with a Copy button
          "frames": ["/frames/2026-01-15/handle-1.png", "/frames/2026-01-15/handle-2.png"], // optional — screenshots served from public/ (or absolute URLs)
          "likes": 48900,            // optional extra stats shown in the panel's stat row
          "comments": 1230,          // optional
          "posted": "Jan 11, 2026"   // optional human date for the panel
        }
      ]
    }
  ],

  "tracks": [                       // songs/sounds worth watching
    { "title": "Song", "artist": "Artist", "kind": "remix",
      "appearances": 2, "exampleUrl": "https://...",
      "soundType": "shared", "soundReels": 69 },
    // unnamed/original audio — song name not surfaced:
    { "title": "Original audio — pitched-up vocal loop", "kind": "reused-audio",
      "needsId": true, "appearances": 3, "note": "open in-app to identify",
      "examples": ["https://...", "https://..."] }
  ],

  "formats": [                      // templates that recur across the top items
    { "template": "before / after reveal", "count": 4,
      "medianViews": 90500, "example": "a representative hook" }
  ],

  "breakoutAccounts": [             // only 20K–200K-follower accounts render
    { "handle": "handle", "followers": 48000, "topViews": 410000,
      "breakout": 8.5, "note": "what they do" }
  ],

  "trendRead": [                    // optional 1–3 synthesis takeaways
    { "heading": "Short claim", "body": "One or two sentences to act on." }
  ],

  "excluded": "Optional one-line note on what was filtered out."
}
```

### Rendering rules baked into the app (don't fight them)

- **Reel tables show only items with ≥ 100,000 views.** Keep lower numbers in the
  file for formats/accounts analysis; they just won't appear in the lane tables.
- **"Accounts to watch" shows only 20K–200K-follower handles.**
- **`outlier`** (views ÷ the account's own median) and **`breakout`** (views ÷
  followers) are two different signals and render in separate columns. Outlier =
  "unusually good for this account"; breakout = "punching above audience size". A
  missing value in either renders "—".
- **Per-post breakdown panel.** A reel with any of `breakdown` / `why` /
  `transcript` / `frames` / `likes` / `comments` becomes a **clickable row** (shows
  "Breakdown →") that opens a **slide-out side panel**: stat row, hook, format,
  breakdown, a screenshots grid (`frames`), a collapsible transcript with a Copy
  button, and why-it-worked. Rows with none of these stay a plain row that links
  straight to the post ("watch ↗"). The panel is the template's one client-JS island
  (Esc / click-away / close button); everything else is server-rendered.
- **`frames`** are screenshot paths served from the project's `public/` dir
  (e.g. `/frames/<date>/<handle>-1.png`) or absolute URLs. gather's enrichment pass
  writes a few per top pick; drop files under `public/frames/` so they deploy.
- `breakout` of `0` (or missing) renders as "—".
- Tracks split automatically into "named" vs "reused/original audio" based on
  `needsId` / `kind` (`original-audio`, `reused-audio`).

If a user's niche doesn't use "followers" or "views", keep the field names — they
are generic counters. `views` = reach, `followers` = source size, `breakout` =
reach ÷ source size. Adjust only the labels in the components if the user insists.

## Optional: `data/channel.json` (your own account)

If present, the home page shows a snapshot of the user's OWN account (handle,
followers, top posts, "what's working"). Omit the file to hide the section. Shape
is the `Channel` type in `lib/digests.ts`. This is for the user's own analytics,
entered or fetched by them — not part of the weekly competitor digests.
