import { useRef, useState } from "react";
import ProjectCard from "./ProjectCard";
import SelectedWorkList from "./SelectedWorkList";
import ProjectGrid from "./ProjectGrid";

/*
 * "The menu rail": on desktop the selected work sits on a counter you slide
 * sideways directly - trackpad two-finger scroll, swipe, shift+wheel, or drag.
 * No vertical-to-horizontal conversion: the page keeps scrolling normally and
 * the plates only move when you move them sideways. Mobile and reduced-motion
 * visitors keep the original grid.
 */

const RAIL_COUNT = 6;
const INK = "#17301F";

function RailCounter({ index, total, progress }) {
  return (
    <div style={{
      position: "absolute", left: "clamp(24px, 6vw, 80px)", bottom: 22, zIndex: 5,
      fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "2px", textTransform: "uppercase",
      color: INK, display: "flex", alignItems: "center", gap: 12, pointerEvents: "none",
    }}>
      <span style={{ fontWeight: 700 }}>On the counter</span>
      <span style={{ display: "inline-block", width: 90, height: 2, background: "rgba(23,48,31,0.2)", position: "relative", overflow: "hidden", borderRadius: 2 }}>
        <span style={{ position: "absolute", inset: 0, width: `${progress * 100}%`, background: INK, transition: "width .15s ease-out" }} />
      </span>
      <span>{String(index).padStart(2, "0")} / {String(total).padStart(2, "0")}</span>
    </div>
  );
}

export default function WorkRail({ projects, reduced, isMobile }) {
  const railProjects = projects.slice(0, RAIL_COUNT);
  const rest = projects.slice(RAIL_COUNT);

  const stripRef = useRef(null);
  const dragRef = useRef({ down: false, startX: 0, startLeft: 0, moved: 0 });
  const suppressClick = useRef(false);
  const [current, setCurrent] = useState(1);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);

  if (isMobile || reduced) {
    return <ProjectGrid projects={projects} reduced={reduced} isMobile={isMobile} />;
  }

  const onScroll = () => {
    const el = stripRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const f = max > 0 ? el.scrollLeft / max : 0;
    setProgress(f);
    setCurrent(1 + Math.round(f * (railProjects.length - 1)));
  };

  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = stripRef.current;
    if (!el) return;
    dragRef.current = { down: true, startX: e.clientX, startLeft: el.scrollLeft, moved: 0 };
  };

  const onPointerMove = (e) => {
    const d = dragRef.current;
    const el = stripRef.current;
    if (!d.down || !el) return;
    const dx = e.clientX - d.startX;
    d.moved = Math.max(d.moved, Math.abs(dx));
    if (d.moved > 6) {
      if (!dragging) setDragging(true);
      el.scrollLeft = d.startLeft - dx;
    }
  };

  const endDrag = () => {
    if (dragRef.current.down && dragRef.current.moved > 6) suppressClick.current = true;
    dragRef.current.down = false;
    setDragging(false);
  };

  const onClickCapture = (e) => {
    if (suppressClick.current) {
      e.preventDefault();
      e.stopPropagation();
      suppressClick.current = false;
    }
  };

  return (
    <div>
      <section
        aria-label="Selected work, sliding menu rail"
        style={{ position: "relative", height: "100dvh" }}
      >
        <div style={{
          position: "absolute", top: 84, right: "clamp(24px, 6vw, 80px)", zIndex: 5,
          fontFamily: "var(--mono)", fontSize: 12, letterSpacing: "2px", textTransform: "uppercase",
          color: INK, opacity: 0.75, pointerEvents: "none",
        }}>
          Drag or scroll sideways →
        </div>
        <div style={{
          position: "absolute", top: 84, left: "clamp(24px, 6vw, 80px)", zIndex: 5,
          fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase",
          color: INK, opacity: 0.85, pointerEvents: "none",
        }}>
          The menu · selected work
        </div>

        <div
          ref={stripRef}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onPointerLeave={endDrag}
          onClickCapture={onClickCapture}
          className="workrail-strip"
          style={{
            height: "100%", overflowX: "auto", overflowY: "hidden",
            display: "flex", alignItems: "flex-start", gap: "clamp(24px, 3vw, 44px)",
            paddingLeft: "clamp(24px, 6vw, 80px)", paddingRight: "12vw",
            paddingTop: "clamp(120px, 17dvh, 190px)",
            scrollbarWidth: "none", msOverflowStyle: "none",
            WebkitOverflowScrolling: "touch",
            overscrollBehaviorX: "contain",
            cursor: dragging ? "grabbing" : "grab",
          }}
        >
          {railProjects.map((p, i) => (
            <div
              key={p.slug}
              style={{
                flex: "0 0 auto", width: "clamp(330px, 25vw, 410px)",
                marginTop: i % 2 ? 64 : 0,
              }}
            >
              <div style={{
                fontFamily: "var(--mono)", fontSize: 12, fontWeight: 700, letterSpacing: "2.5px",
                textTransform: "uppercase", color: INK, opacity: 0.65, marginBottom: 10, paddingLeft: 4,
              }}>
                No. {String(i + 1).padStart(2, "0")}
              </div>
              <ProjectCard project={p} index={i} reduced={false} />
            </div>
          ))}

          {/* end plate */}
          <div style={{
            flex: "0 0 auto", width: "clamp(280px, 20vw, 340px)", marginTop: 20,
            border: `2px dashed ${INK}`, borderRadius: 24, padding: "34px 28px",
            fontFamily: "var(--mono)", color: INK, textAlign: "center", background: "rgba(251,253,244,0.6)",
          }}>
            <div style={{ fontSize: 34, lineHeight: 1, marginBottom: 14 }} aria-hidden="true">✦</div>
            <div style={{ fontWeight: 700, fontSize: 14, letterSpacing: "1.5px", textTransform: "uppercase" }}>That's the headliners</div>
            <div style={{ fontSize: 13, marginTop: 10, opacity: 0.75, lineHeight: 1.5 }}>
              The rest of the menu is just below, and every plate opens its own page.
            </div>
          </div>
        </div>

        <RailCounter index={current} total={railProjects.length} progress={progress} />
      </section>

      {rest.length > 0 && (
        <div style={{ marginTop: "clamp(40px, 6vw, 56px)" }}>
          <p style={{
            fontFamily: "var(--mono)", fontSize: "11px", fontWeight: 700, letterSpacing: "2.5px",
            textTransform: "uppercase", color: "var(--accent)", marginBottom: "16px",
          }}>
            More work
          </p>
          <SelectedWorkList projects={rest} reduced={reduced} isMobile={isMobile} />
        </div>
      )}
    </div>
  );
}
