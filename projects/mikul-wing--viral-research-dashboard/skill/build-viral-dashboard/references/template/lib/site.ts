import fs from "node:fs";
import path from "node:path";

export type Platform =
  | "instagram"
  | "tiktok"
  | "youtube"
  | "x"
  | "linkedin"
  | "threads"
  | "reddit";

export type Site = {
  brand: string;
  dot: string;
  subtitle: string;
  heroTitle: string;
  heroBlurb: string;
  sourceLabel: string;
  platform: Platform;
  emptyHint: string;
  // Label for the tracks/sounds section + the noun on the home cards. Rename these
  // for non-music niches (e.g. "Products to watch" / "products", "Tools" / "tools").
  // Leave default for music/audio niches; the section hides entirely when a digest
  // has no tracks, so non-audio niches can just omit tracks and never see it.
  soundsLabel: string;
  soundsNoun: string;
};

const DEFAULTS: Site = {
  brand: "RESEARCH",
  dot: ".",
  subtitle: "Trend intel — internal",
  heroTitle: "Viral Research",
  heroBlurb:
    "A weekly look at what's getting real reach in our niche — the posts, the formats that repeat, the accounts breaking out, and the sounds worth watching.",
  sourceLabel: "static data · generated manually",
  platform: "instagram",
  emptyHint: "Drop a dated JSON in data/digests/ to publish a week.",
  soundsLabel: "Tracks & sounds to watch",
  soundsNoun: "tracks",
};

const SITE_FILE = path.join(process.cwd(), "data", "site.json");

export function getSite(): Site {
  if (!fs.existsSync(SITE_FILE)) return DEFAULTS;
  try {
    const raw = JSON.parse(fs.readFileSync(SITE_FILE, "utf-8")) as Partial<Site>;
    return { ...DEFAULTS, ...raw };
  } catch {
    return DEFAULTS;
  }
}

/** Build a profile URL for an @handle on the site's primary platform. */
export function profileUrl(handle: string, platform: Platform): string {
  const h = handle.replace(/^@/, "").trim();
  switch (platform) {
    case "tiktok":
      return `https://www.tiktok.com/@${h}`;
    case "youtube":
      return `https://www.youtube.com/@${h}`;
    case "x":
      return `https://x.com/${h}`;
    case "linkedin":
      // Personal profiles live at /in/<handle>; company pages at /company/<handle>.
      // Default to personal; pass a handle like "company/acme" to target a company page.
      return h.includes("/")
        ? `https://www.linkedin.com/${h}`
        : `https://www.linkedin.com/in/${h}`;
    case "threads":
      return `https://www.threads.net/@${h}`;
    case "reddit": {
      // Accept a subreddit ("r/foo") or a user; default to a user profile.
      const r = h.replace(/^u\//, "");
      return r.startsWith("r/")
        ? `https://www.reddit.com/${r}`
        : `https://www.reddit.com/user/${r}`;
    }
    case "instagram":
    default:
      return `https://www.instagram.com/${h}/`;
  }
}
