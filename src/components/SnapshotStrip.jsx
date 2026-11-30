import { useRef } from "react";
import { Link } from "react-router-dom";

/*
 * "Work first": a draggable, sideways strip of the featured projects sits
 * right under the hero, so a recruiter sees what is in the portfolio without
 * scrolling. Each card carries the quick context a case study opens with:
 * role, timeline, one result. Native overflow-x scroll, plus mouse drag.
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

export default function SnapshotStrip({ projects }) {
  const ref = useRef(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  const onDown = (e) => {
    if (e.pointerType !== "mouse") return;
    drag.current = { down: true, x: e.clientX, left: ref.current.scrollLeft, moved: false };
  };
  const onMove = (e) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (Math.abs(dx) > 4) d.moved = true;
    ref.current.scrollLeft = d.left - dx;
  };
  const end = () => { drag.current.down = false; };
  const onClickCapture = (e) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; } };

  return (
    <section className="snap" aria-label="Selected projects at a glance">
      <div className="snap-head">
        <span className="snap-hand">the quick look</span>
        <span className="snap-hint">drag or swipe sideways</span>
      </div>
      <div ref={ref} className="snap-strip" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={end} onPointerLeave={end} onClickCapture={onClickCapture} tabIndex={0} role="list">
        {projects.map((p, i) => (
          <Link key={p.slug} role="listitem" to={p.href ?? `/projects/${p.slug}`} className="snap-card" draggable={false}>
            <Doodle kind={["leaf", "star", "whisk"][i % 3]} size={22} className="snap-doodle" />
            <span className="snap-no">{String(i + 1).padStart(2, "0")}</span>
            <strong className="snap-title">{p.title}</strong>
            <span className="snap-role">{p.role}</span>
            <span className="snap-meta">{p.timeline}</span>
            {p.impact && <span className="snap-impact">{p.impact}</span>}
          </Link>
        ))}
      </div>
    </section>
  );
}
