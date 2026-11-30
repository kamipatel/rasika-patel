import { Link } from "react-router-dom";
import { shots } from "../data/shots";

/*
 * "Work first": a sideways strip right under the hero shows what is in the
 * portfolio before any scrolling. Each card is a real screenshot thumbnail
 * plus the role and dates, the context a case study opens with. Native
 * overflow scroll (touch, trackpad, scrollbar) with focusable link cards, so
 * there is no drag handler to fight with and keyboard Tab works.
 */
export function Doodle({ kind = "star", size = 28, style, className }) {
  const common = { width: size, height: size, viewBox: "0 0 32 32", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true, className, style };
  if (kind === "leaf")
    return (<svg {...common}><path d="M5 27C5 13 14 5 27 5c0 13-8 22-20 22Z" /><path d="M5 27 19 13" /></svg>);
  if (kind === "whisk")
    return (<svg {...common}><path d="M16 3v10M12 5c-4 6-4 14 4 20M20 5c4 6 4 14-4 20M16 13v12M10 27h12" /></svg>);
  if (kind === "squiggle")
    return (<svg {...common} viewBox="0 0 64 16" width={size * 2}><path d="M2 9c6-8 10 6 16-1s10 6 16-1 10 6 16-1 8 4 12 0" /></svg>);
  return (<svg {...common}><path d="M16 3c1 7 3 10 13 13-10 3-12 6-13 13-1-7-3-10-13-13 10-3 12-6 13-13Z" /></svg>);
}

function Thumb({ slug }) {
  const shot = shots[slug];
  if (!shot) return <span className="snap-thumb" />;
  if (shot.kind === "plate") return <span className="snap-thumb snap-thumb--plate">{shot.plate.top}</span>;
  const im = shot.images[0];
  return (
    <span className={`snap-thumb${shot.kind === "dark" ? " snap-thumb--dark" : ""}`}>
      <img src={im.src} alt="" loading="lazy" decoding="async" draggable={false} />
    </span>
  );
}

export default function SnapshotStrip({ projects }) {
  return (
    <section className="snap" aria-label="Selected projects at a glance">
      <div className="snap-head">
        <span className="snap-hand">the quick look</span>
        <span className="snap-hint">swipe or scroll sideways</span>
      </div>
      <ul className="snap-strip" data-lenis-prevent-horizontal role="list" aria-label="Projects at a glance">
        {projects.map((p) => (
          <li className="snap-item" key={p.slug}>
            <Link to={p.href ?? `/projects/${p.slug}`} className="snap-card" draggable={false}>
              <Thumb slug={p.slug} />
              <span className="snap-body">
                <strong className="snap-title">{p.title}</strong>
                <span className="snap-role">{p.role}</span>
                <span className="snap-meta">{p.timeline}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
