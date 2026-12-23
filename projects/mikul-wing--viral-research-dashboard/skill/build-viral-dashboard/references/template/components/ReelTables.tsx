"use client";

// Per-lane reel tables + a slide-out breakdown panel.
// A row with any breakdown content (breakdown / why / transcript / frames, or extra
// stats) is clickable → the panel slides in from the right with the full post
// breakdown: hook, format, breakdown, screenshots, a collapsible transcript, and
// why-it-worked. Rows with no breakdown just link straight out to the post.
//
// This is the one client component in the template. Everything else renders on the
// server; the panel needs client state (open/close, Esc, copy), so it lives here.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lane, Reel } from "@/lib/digests";
import { formatCount, formatRatio } from "@/lib/format";

function hasBreakdown(r: Reel): boolean {
  return Boolean(
    r.breakdown ||
      r.why ||
      r.transcript ||
      (r.frames && r.frames.length > 0) ||
      r.likes ||
      r.comments
  );
}

// Build the official platform embed URL from a reel link, so the panel can show the
// actual reel inline (Instagram card / playable TikTok). Returns null if unknown.
function embedSrc(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname.includes("instagram.com")) {
      const m = u.pathname.match(/\/(reel|reels|p|tv)\/([^/]+)/);
      if (m) return `https://www.instagram.com/${m[1] === "reels" ? "reel" : m[1]}/${m[2]}/embed`;
    }
    if (u.hostname.includes("tiktok.com")) {
      const m = u.pathname.match(/\/video\/(\d+)/);
      if (m) return `https://www.tiktok.com/embed/v2/${m[1]}`;
    }
  } catch {
    /* bad URL */
  }
  return null;
}

export default function ReelTables({ lanes }: { lanes: Lane[] }) {
  const [open, setOpen] = useState<Reel | null>(null);

  return (
    <>
      {lanes.map((lane) => (
        <section className="section" key={lane.label}>
          <h2>{lane.label}</h2>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th className="num">#</th>
                  <th className="num">Views</th>
                  <th className="num">Outlier</th>
                  <th className="num">Breakout</th>
                  <th>Creator</th>
                  <th>Format</th>
                  <th>Hook</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {lane.reels.map((r) => {
                  const detail = hasBreakdown(r);
                  return (
                    <tr
                      key={r.rank}
                      className={detail ? "reel-row has-detail" : "reel-row"}
                      onClick={detail ? () => setOpen(r) : undefined}
                      tabIndex={detail ? 0 : undefined}
                      role={detail ? "button" : undefined}
                      aria-haspopup={detail ? "dialog" : undefined}
                      onKeyDown={
                        detail
                          ? (e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setOpen(r);
                              }
                            }
                          : undefined
                      }
                    >
                      <td className="num rank">{r.rank}</td>
                      <td className="num views">
                        {r.metric ?? formatCount(r.views)}
                        {r.posted ? (
                          <span className="posted">{r.posted}</span>
                        ) : null}
                      </td>
                      <td className="num mult">
                        {r.outlier ? (
                          <span className="outlier-badge">
                            {formatRatio(r.outlier)}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="num mult">
                        {r.breakout ? formatRatio(r.breakout) : "—"}
                      </td>
                      <td className="creator">
                        @{r.creator}
                        {r.offBrand ? <span className="flag">off-brand</span> : null}
                        <span className="followers">
                          {formatCount(r.followers)} followers
                        </span>
                      </td>
                      <td className="format-cell">{r.format ?? "—"}</td>
                      <td className="hook">
                        {r.hook}
                        {r.track ? (
                          <span className="hook-track">♪ {r.track}</span>
                        ) : null}
                      </td>
                      <td className="row-cta">
                        {detail ? (
                          <span className="breakdown-link" aria-hidden="true">
                            Breakdown →
                          </span>
                        ) : (
                          <a
                            className="watch"
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            watch ↗
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ))}

      <ReelDrawer reel={open} onClose={() => setOpen(null)} />
    </>
  );
}

function ReelDrawer({
  reel,
  onClose,
}: {
  reel: Reel | null;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [openInfo, setOpenInfo] = useState<"outlier" | "breakout" | null>(null);
  const isOpen = reel !== null;

  // Esc to close + lock background scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setCopied(false);
    setOpenInfo(null);
  }, [reel]);

  const copyTranscript = useCallback(async () => {
    if (!reel?.transcript) return;
    try {
      await navigator.clipboard.writeText(reel.transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard blocked — no-op */
    }
  }, [reel]);

  if (!reel) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-label={`Breakdown — @${reel.creator}`}
        tabIndex={-1}
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="drawer-head">
          <div className="drawer-id">
            <div className="drawer-id-top">
              <span className="drawer-creator">@{reel.creator}</span>
              {reel.offBrand ? <span className="flag">off-brand</span> : null}
            </div>
            <div className="drawer-submeta">
              <span>{formatCount(reel.followers)} followers</span>
              {reel.posted ? <span>· {reel.posted}</span> : null}
            </div>
          </div>
          <button className="drawer-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>

        <div className="drawer-body">
          {embedSrc(reel.url) ? (
            <div className="drawer-reel-col">
              <div className="drawer-embed">
                <iframe
                  src={embedSrc(reel.url) ?? undefined}
                  title={`Reel by @${reel.creator}`}
                  loading="lazy"
                  allow="autoplay; encrypted-media; clipboard-write; picture-in-picture; fullscreen"
                  allowFullScreen
                  scrolling="no"
                />
              </div>
              <a
                className="drawer-watch"
                href={reel.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Watch Full Reel ↗
              </a>
            </div>
          ) : null}

          <div className="drawer-data-col">
          {/* Row 1 — engagement */}
          <div className="drawer-stats">
            <span className="drawer-stat">
              <b>{reel.metric ?? formatCount(reel.views)}</b>Views
            </span>
            {reel.likes ? (
              <span className="drawer-stat">
                <b>{formatCount(reel.likes)}</b>Likes
              </span>
            ) : null}
            {reel.comments ? (
              <span className="drawer-stat">
                <b>{formatCount(reel.comments)}</b>Comments
              </span>
            ) : null}
          </div>

          {/* Row 2 — ratios, each with a click-to-explain info toggle */}
          {reel.outlier || reel.breakout ? (
            <div className="drawer-ratios-wrap">
              <div className="drawer-ratios">
                {reel.outlier ? (
                  <span className="drawer-stat ratio">
                    <b>{formatRatio(reel.outlier)}</b>Outlier
                    <button
                      type="button"
                      className="info-btn"
                      aria-label="How outlier is calculated"
                      aria-expanded={openInfo === "outlier"}
                      onClick={() =>
                        setOpenInfo(openInfo === "outlier" ? null : "outlier")
                      }
                    >
                      i
                    </button>
                  </span>
                ) : null}
                {reel.breakout ? (
                  <span className="drawer-stat ratio">
                    <b>{formatRatio(reel.breakout)}</b>Breakout
                    <button
                      type="button"
                      className="info-btn"
                      aria-label="How breakout is calculated"
                      aria-expanded={openInfo === "breakout"}
                      onClick={() =>
                        setOpenInfo(openInfo === "breakout" ? null : "breakout")
                      }
                    >
                      i
                    </button>
                  </span>
                ) : null}
              </div>

              {openInfo === "outlier" && reel.outlier ? (
                <div className="ratio-info">
                  <b>Outlier = views ÷ the account&apos;s own median recent reel.</b>{" "}
                  How unusual this reel was for them, regardless of audience size.
                  {reel.outlierMedian ? (
                    <>
                      {" "}
                      Here: {formatCount(reel.views)} ÷{" "}
                      {formatCount(reel.outlierMedian)} ≈{" "}
                      {formatRatio(reel.outlier)}.
                    </>
                  ) : null}
                </div>
              ) : null}
              {openInfo === "breakout" && reel.breakout ? (
                <div className="ratio-info">
                  <b>Breakout = views ÷ followers.</b> How far the reel reached
                  beyond the account&apos;s own audience size. Here:{" "}
                  {formatCount(reel.views)} ÷ {formatCount(reel.followers)} ≈{" "}
                  {formatRatio(reel.breakout)}.
                </div>
              ) : null}
            </div>
          ) : null}

          <section className="drawer-field">
            <h4>Hook</h4>
            <p className="drawer-hook">{reel.hook}</p>
            {reel.track ? <p className="drawer-track">♪ {reel.track}</p> : null}
          </section>

          {reel.format ? (
            <section className="drawer-field">
              <h4>Format</h4>
              <span className="drawer-format">{reel.format}</span>
            </section>
          ) : null}

          {reel.breakdown ? (
            <section className="drawer-field">
              <h4>Breakdown</h4>
              <p className="drawer-text">{reel.breakdown}</p>
            </section>
          ) : null}

          {reel.why ? (
            <section className="drawer-why">
              <h4>Why it worked</h4>
              <p>{reel.why}</p>
            </section>
          ) : null}

          {reel.frames && reel.frames.length > 0 ? (
            <section className="drawer-field">
              <h4>Screenshots</h4>
              <div className="drawer-frames">
                {reel.frames.map((src, i) => (
                  <a
                    key={i}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="drawer-frame"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={`Frame ${i + 1} from @${reel.creator}`} loading="lazy" />
                  </a>
                ))}
              </div>
            </section>
          ) : null}

          {reel.transcript ? (
            <section className="drawer-field">
              <details className="drawer-transcript">
                <summary>
                  <span>Transcript</span>
                  <button
                    className="copy-btn"
                    onClick={(e) => {
                      e.preventDefault();
                      copyTranscript();
                    }}
                  >
                    {copied ? "Copied ✓" : "Copy"}
                  </button>
                </summary>
                <p className="transcript">{reel.transcript}</p>
              </details>
            </section>
          ) : null}

          {!embedSrc(reel.url) ? (
            <a
              className="drawer-watch"
              href={reel.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Watch Full Reel ↗
            </a>
          ) : null}
          </div>
        </div>
      </aside>
    </div>
  );
}
