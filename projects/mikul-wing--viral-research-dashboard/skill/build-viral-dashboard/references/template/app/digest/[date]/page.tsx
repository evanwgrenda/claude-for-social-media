import { notFound } from "next/navigation";
import {
  getDigest,
  getDigests,
  formatCount,
  formatRatio,
  isUnnamedAudio,
} from "@/lib/digests";
import { getSite, profileUrl } from "@/lib/site";
import ReelTables from "@/components/ReelTables";

export function generateStaticParams() {
  return getDigests().map((d) => ({ date: d.date }));
}

export default async function DigestPage({
  params,
}: {
  params: Promise<{ date: string }>;
}) {
  const { date } = await params;
  const digest = getDigest(date);
  if (!digest) notFound();

  const site = getSite();
  const namedTracks = digest.tracks.filter((t) => !isUnnamedAudio(t));
  const reusedAudio = digest.tracks.filter(isUnnamedAudio);

  // Standing rule: reel tables show only items with ≥100K views.
  const MIN_VIEWS = 100_000;
  // Accounts to watch are gated to mid-tier creators (20K–200K followers).
  const accountsToWatch = digest.breakoutAccounts.filter(
    (a) => a.followers >= 20_000 && a.followers <= 200_000
  );
  const shownReels = digest.lanes.reduce(
    (n, l) => n + l.reels.filter((r) => r.views >= MIN_VIEWS).length,
    0
  );

  return (
    <>
      <a href="/" className="backlink">
        ← all digests
      </a>

      <section className="hero" style={{ paddingTop: 8 }}>
        <h1>
          {digest.date}
          {digest.title ? (
            <span style={{ color: "var(--text-faint)", fontWeight: 400 }}>
              {"  ·  "}
              {digest.title}
            </span>
          ) : null}
        </h1>
      </section>

      <div className="metastrip">
        <span className="pill">
          Source <b>{digest.source}</b>
        </span>
        <span className="pill">
          Window <b>{digest.window}</b>
        </span>
        <span className="pill">
          Ranked by <b>{digest.rankBy}</b>
        </span>
      </div>

      {digest.note ? <p className="note">{digest.note}</p> : null}

      {/* ---- Tracks & sounds ---- */}
      {digest.tracks.length > 0 ? (
        <section className="section">
          <h2>{site.soundsLabel}</h2>
          {digest.soundNote ? (
            <p className="note note-sound">{digest.soundNote}</p>
          ) : null}

          {namedTracks.length > 0 ? (
            <div className="tracklist">
              {namedTracks.map((t, i) => (
                <a
                  key={i}
                  className="track"
                  href={t.exampleUrl ?? t.examples?.[0]}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="track-main">
                    <span className="track-title">{t.title}</span>
                    {t.artist ? (
                      <span className="track-artist"> — {t.artist}</span>
                    ) : null}
                  </span>
                  <span className="track-tags">
                    {t.kind ? <span className="tag">{t.kind}</span> : null}
                    {t.appearances > 1 ? (
                      <span className="tag tag-hot">×{t.appearances} in sweep</span>
                    ) : null}
                    {t.soundType === "shared" ? (
                      <span className="tag tag-sound">
                        {t.soundReels} reel{t.soundReels === 1 ? "" : "s"}
                      </span>
                    ) : t.soundType === "original" ? (
                      <span className="tag tag-muted">original audio</span>
                    ) : null}
                  </span>
                </a>
              ))}
            </div>
          ) : null}

          {reusedAudio.length > 0 ? (
            <div className="subsection">
              <h3 className="subhead">
                Reused / original audio{" "}
                <span className="subhead-hint">
                  — name not surfaced; open in-app to identify &amp; see who else
                  used the sound
                </span>
              </h3>
              <div className="tracklist">
                {reusedAudio.map((t, i) => {
                  const links = t.examples ?? (t.exampleUrl ? [t.exampleUrl] : []);
                  return (
                    <div className="track track-reused" key={i}>
                      <div className="track-reused-top">
                        <span className="track-title">{t.title}</span>
                        <span className="track-tags">
                          <span className="tag tag-id">needs ID</span>
                          {t.appearances > 1 ? (
                            <span className="tag tag-hot">
                              ×{t.appearances} items
                            </span>
                          ) : null}
                        </span>
                      </div>
                      {t.note ? <p className="track-note">{t.note}</p> : null}
                      {links.length > 0 ? (
                        <div className="track-links">
                          {links.map((l, j) => (
                            <a
                              key={j}
                              href={l}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="watch"
                            >
                              link {links.length > 1 ? j + 1 : ""}↗
                            </a>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : null}
        </section>
      ) : null}

      {/* ---- Formats that repeat ---- */}
      {digest.formats.length > 0 ? (
        <section className="section">
          <h2>Formats that repeat</h2>
          <div className="blocks">
            {digest.formats.map((f, i) => (
              <div className="block format" key={i}>
                <div className="format-head">
                  <h3>{f.template}</h3>
                  <span className="format-stats">
                    {f.count}× · {formatCount(f.medianViews)} median
                  </span>
                </div>
                {f.example ? <p>{f.example}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* ---- Accounts to watch (20K–200K followers) ---- */}
      {accountsToWatch.length > 0 ? (
        <section className="section">
          <h2>Accounts to watch — breaking out</h2>
          <p className="note">Creators with 20K–200K followers.</p>
          <div className="blocks">
            {accountsToWatch.map((a, i) => (
              <a
                key={i}
                className="block account"
                href={profileUrl(a.handle, site.platform)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="format-head">
                  <h3>@{a.handle}</h3>
                  <span className="breakout-badge">
                    {formatRatio(a.breakout)}
                  </span>
                </div>
                <p>
                  {formatCount(a.followers)} followers ·{" "}
                  {formatCount(a.topViews)} top views
                </p>
                {a.note ? <p className="account-note">{a.note}</p> : null}
              </a>
            ))}
          </div>
        </section>
      ) : null}

      {/* ---- Items by views (per lane) ---- */}
      {digest.lanes.length > 0 && shownReels === 0 ? (
        <p className="note">
          Nothing cleared the 100K-view display floor this week — the formats and
          accounts above still reflect the full sweep.
        </p>
      ) : null}
      {/* Tables + slide-out breakdown panel (the one client island). Lanes are
          filtered to the 100K display floor here on the server; empty lanes drop. */}
      <ReelTables
        lanes={digest.lanes
          .map((lane) => ({
            label: lane.label,
            reels: lane.reels.filter((r) => r.views >= MIN_VIEWS),
          }))
          .filter((lane) => lane.reels.length > 0)}
      />

      {/* ---- The read ---- */}
      {digest.trendRead && digest.trendRead.length > 0 ? (
        <section className="section">
          <h2>The read</h2>
          <div className="blocks">
            {digest.trendRead.map((t, i) => (
              <div className="block" key={i}>
                <h3>{t.heading}</h3>
                <p>{t.body}</p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {digest.excluded ? (
        <p className="excluded">Excluded: {digest.excluded}</p>
      ) : null}
    </>
  );
}
