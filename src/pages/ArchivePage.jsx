import { useEffect } from "react";
import { Link } from "react-router-dom";
import Seo from "../components/Seo";
import { archiveMeta } from "../lib/routeMeta";
import { versions } from "../data/archive";
import "../styles/archive.css";

/*
 * /archive: previous versions of the site, from its git history.
 * Linked quietly from the Contact area, not from the main nav.
 * Dates are the first and last commit of each version (see src/data/archive.js).
 */

const SHAPES = ["round", "ticket", "leaf", "stamp"];

/* Dates are stored as YYYY-MM-DD. Format in UTC so no time zone shifts the day. */
const fmt = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });

function Range({ v }) {
  return (
    <p className="ar-dates">
      <time dateTime={v.from}>{fmt(v.from)}</time>
      {" to "}
      {v.to ? <time dateTime={v.to}>{fmt(v.to)}</time> : "now"}
    </p>
  );
}

export default function ArchivePage() {

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const past = versions.filter((v) => !v.current);
  const current = versions.find((v) => v.current);

  return (
    <div className="ar-page">
      <Seo {...archiveMeta()} />
      <main id="main" className="ar">
        <Link to="/" className="ar-back">← Back</Link>

        <header className="ar-head">
          <h1 className="ar-title">Previous versions</h1>
          <p className="ar-intro">
            This site has changed a lot. These are its earlier versions, taken from the git history.
            Dates are the first and last commit of each one.
          </p>
        </header>

        <ol className="ar-shelf" role="list">
          {current && (
            <li className="ar-card ar-card--type" data-shape="ticket">
              <div className="ar-body">
                <h2 className="ar-label">{current.label}</h2>
                <Range v={current} />
                <dl className="ar-facts">
                  <div><dt>Default theme</dt><dd>{current.theme}</dd></div>
                  <div><dt>Starts at</dt><dd><code>{current.firstCommit}</code></dd></div>
                </dl>
                <ul className="ar-commits" aria-label="Commit messages from this version">

                  {current.messages.map((m) => <li key={m}>{m}</li>)}
                </ul>
                <Link to="/" className="ar-cta">See the current site</Link>
              </div>
            </li>
          )}

          {[...past].reverse().map((v, i) => (
            <li className={`ar-card${v.image ? "" : " ar-card--type"}`} data-shape={SHAPES[i % SHAPES.length]} key={v.id}>
              {v.image && (
                <figure className="ar-shot">
                  <img
                    src={v.image}
                    alt={`Home page of ${v.label}, rendered from commit ${v.lastCommit}`}
                    width="1200"
                    height="750"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption className="ar-cap">Home page at commit <code>{v.lastCommit}</code></figcaption>
                </figure>
              )}
              <div className="ar-body">
                <h2 className="ar-label">{v.label}</h2>
                <Range v={v} />
                <dl className="ar-facts">
                  <div><dt>Commits</dt><dd>{v.commits}</dd></div>
                  <div><dt>Default theme</dt><dd>{v.theme}</dd></div>
                  <div><dt>Range</dt><dd><code>{v.firstCommit}</code> to <code>{v.lastCommit}</code></dd></div>
                </dl>
                <ul className="ar-commits" aria-label="Commit messages from this version">
                  {v.messages.map((m) => <li key={m}>{m}</li>)}

                </ul>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </div>
  );
}
