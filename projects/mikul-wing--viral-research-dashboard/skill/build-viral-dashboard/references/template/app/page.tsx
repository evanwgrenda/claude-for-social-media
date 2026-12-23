import { getDigests, getChannel, formatCount } from "@/lib/digests";
import { getSite, profileUrl } from "@/lib/site";

export default function Home() {
  const site = getSite();
  const digests = getDigests();
  const channel = getChannel();

  return (
    <>
      <section className="hero">
        <h1>{site.heroTitle}</h1>
        <p>{site.heroBlurb}</p>
      </section>

      <h2 className="digests-head">Weekly digests</h2>
      {digests.length === 0 ? (
        <p className="empty">No digests yet. {site.emptyHint}</p>
      ) : (
        <div className="cards">
          {digests.map((d) => {
            const reelCount = d.lanes.reduce((n, l) => n + l.reels.length, 0);
            const top = d.lanes
              .flatMap((l) => l.reels)
              .sort((a, b) => b.views - a.views)[0];
            return (
              <a key={d.date} href={`/digest/${d.date}`} className="card">
                <div className="card-top">
                  <span className="card-date">{d.date}</span>
                  {d.title ? (
                    <span className="card-title">{d.title}</span>
                  ) : null}
                </div>
                <div className="card-meta">
                  <span>{reelCount} items</span>
                  <span>
                    {d.tracks.length} {site.soundsNoun}
                  </span>
                  <span>{d.formats.length} formats</span>
                  <span>{d.window}</span>
                </div>
                {top ? (
                  <div className="card-top-reel">
                    Top: <b>{formatCount(top.views)} views</b> · @{top.creator} —{" "}
                    {top.hook}
                  </div>
                ) : null}
              </a>
            );
          })}
        </div>
      )}

      {channel ? (
        <section className="section channel">
          <h2>
            Our channel —{" "}
            <a
              className="accent"
              href={profileUrl(channel.handle, site.platform)}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{channel.handle}
            </a>
          </h2>
          <div className="channel-stats">
            <span>
              <b>{formatCount(channel.followers)}</b> followers
            </span>
            <span>
              <b>{channel.posts.toLocaleString()}</b> posts
            </span>
            {channel.verified ? <span className="verified">✓ verified</span> : null}
            <span className="muted">updated {channel.updated}</span>
          </div>
          <p className="channel-bio">{channel.bio}</p>
          <p className="note">{channel.summary}</p>

          <h3 className="subhead">Top posts</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th className="num">Plays</th>
                  <th className="num">Likes</th>
                  <th className="num">Comments</th>
                  <th>Post</th>
                  <th>Format</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {channel.topReels.map((r, i) => (
                  <tr key={i}>
                    <td className="num views">{formatCount(r.plays)}</td>
                    <td className="num">{formatCount(r.likes)}</td>
                    <td className="num">{formatCount(r.comments)}</td>
                    <td className="hook">
                      {r.title}
                      {r.note ? (
                        <span className="hook-track">{r.note}</span>
                      ) : null}
                    </td>
                    <td className="format-cell">{r.format ?? "—"}</td>
                    <td>
                      <a
                        className="watch"
                        href={r.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        watch ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="channel-cols">
            <div className="channel-col">
              <h3 className="subhead">What&apos;s working</h3>
              {channel.whatWorks.map((t, i) => (
                <div className="block format" key={i}>
                  <h3>{t.heading}</h3>
                  <p>{t.body}</p>
                </div>
              ))}
            </div>
            <div className="channel-col">
              <h3 className="subhead">Notes</h3>
              {channel.trialReels.map((t, i) => (
                <div className="block format" key={i}>
                  <h3>{t.heading}</h3>
                  <p>{t.body}</p>
                </div>
              ))}
            </div>
            <div className="channel-col">
              <h3 className="subhead">Do this</h3>
              {channel.recommendations.map((t, i) => (
                <div className="block format" key={i}>
                  <h3>{t.heading}</h3>
                  <p>{t.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
