// Pure display formatters — NO filesystem imports, so this module is safe to import
// from client components (the digest-detail drawer uses it). lib/digests.ts re-exports
// these for server code that already imports them from there.

/** 398800 -> "398.8K", 1500 -> "1.5K", 980 -> "980" */
export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return `${n}`;
}

/** 21.34 -> "21×", 1.8 -> "1.8×" */
export function formatRatio(n: number): string {
  return n >= 10 ? `${Math.round(n)}×` : `${n.toFixed(1)}×`;
}
