import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/*
 * Cards on the outside of a big cylinder. The middle card faces you and the
 * ones at the edges bend back and away, like a drum. Drag it, swipe it, use a
 * trackpad sideways, the arrow keys or the two buttons. Tab moves card to
 * card and the wall turns to follow focus. Until you touch it, it also turns
 * a little as the page scrolls past.
 *
 * Only one transform changes per frame (the ring), so it stays on the
 * compositor. CURVE is -1 (edges bend away). Set it to 1 for the opposite bend.
 */

const CURVE = -1;
const GAP = 28;

const CSS = `
.cy { position: relative; margin-top: 20px; }
.cy-stage { position: relative; perspective: 1500px; perspective-origin: 50% 46%; overflow: hidden; padding: 46px 0 54px; cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; -webkit-mask-image: linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%); mask-image: linear-gradient(to right, transparent 0, #000 7%, #000 93%, transparent 100%); }
.cy-stage.drag { cursor: grabbing; }
.cy-ring { position: relative; list-style: none; margin: 0 auto; padding: 0; transform-style: preserve-3d; will-change: transform; pointer-events: none; }
.cy-item { pointer-events: auto; position: absolute; top: 0; left: 0; width: 100%; height: 100%; backface-visibility: hidden; }
.cy-item .wc-card { height: 100%; }
.cy-item img { -webkit-user-drag: none; pointer-events: none; }
.cy-ctl { display: flex; align-items: center; justify-content: center; gap: 14px; margin-top: 6px; font-family: var(--body); font-size: 15px; color: var(--mx-ink); font-variant-numeric: tabular-nums; }
.cy-btn { display: inline-flex; align-items: center; justify-content: center; width: 46px; height: 46px; border-radius: 999px; border: 2px solid var(--mx-ink); background: var(--mx-foam); color: var(--mx-ink); box-shadow: 3px 3px 0 var(--mx-leaf); cursor: pointer; transition: transform var(--mx-t-press) var(--mx-ease-out), box-shadow var(--mx-t-press) var(--mx-ease-out), opacity var(--mx-t-press) var(--mx-ease-out); }
.cy-btn:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--mx-leaf); }
.cy-btn:disabled { opacity: .35; cursor: default; }
.cy-btn:focus-visible, .cy-stage:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 3px; }
.cy-index { list-style: none; margin: 0 auto 4px; padding: 0 var(--mx-gutter, 20px); max-width: var(--mx-max, 1200px); box-sizing: border-box; display: flex; flex-wrap: wrap; gap: 8px; }
.cy-chip { min-height: 44px; padding: 0 16px; border-radius: 999px; border: 2px solid var(--mx-ink); background: transparent; color: var(--mx-ink); font: 600 15px var(--body); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 160ms var(--mx-ease-out), color 160ms var(--mx-ease-out), transform 160ms var(--mx-ease-out); }
.cy-chip[aria-current="true"] { background: var(--mx-ink); color: var(--mx-lime); }
.cy-chip:active { transform: scale(0.97); }
.cy-chip:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 3px; }
@media (hover: hover) and (pointer: fine) { .cy-chip:not([aria-current]):hover { background: var(--mx-lime-soft); } }
@media (prefers-reduced-motion: reduce) { .cy-chip { transition: none; } .cy-chip:active { transform: none; } }
.cy-hint { text-align: center; margin: 10px 0 0; font-family: var(--body); font-size: 14px; color: var(--mx-ink); opacity: .7; }
`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function CylinderCarousel({ items, renderItem, label = "More work" }) {
  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const [dims, setDims] = useState({ w: 300, h: 404, step: 22, r: 860 });
  const n = items.length;
  const [index, setIndex] = useState(Math.floor((n - 1) / 2));

  // animation state lives in refs so frames never re-render React
  const mid = Math.floor((n - 1) / 2); // start in the middle so both sides are full
  const pos = useRef(mid);     // fractional index of the card facing you
  const goal = useRef(mid);
  const vel = useRef(0);
  const raf = useRef(0);
  const touched = useRef(false);
  const dragging = useRef(null);
  const moved = useRef(0);
  const dimsRef = useRef(dims);
  dimsRef.current = dims;

  const paint = useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    const { step, r } = dimsRef.current;
    ring.style.transform = `translateZ(${CURVE * r}px) rotateY(${(CURVE * pos.current * step).toFixed(3)}deg)`;
  }, []);

  const run = useCallback(() => {
    if (raf.current) return;
    const tick = () => {
      if (dragging.current) { raf.current = 0; return; }
      if (Math.abs(vel.current) > 0.002) {
        // coast after a flick, then hand over to the snap
        pos.current = clamp(pos.current + vel.current, -0.35, n - 0.65);
        vel.current *= 0.93;
        goal.current = clamp(Math.round(pos.current + vel.current * 6), 0, n - 1);
      } else {
        vel.current = 0;
        pos.current += (goal.current - pos.current) * 0.16;
      }
      paint();
      const near = Math.round(clamp(pos.current, 0, n - 1));
      setIndex((i) => (i === near ? i : near));
      if (vel.current === 0 && Math.abs(goal.current - pos.current) < 0.001) {
        pos.current = goal.current;
        paint();
        raf.current = 0;
        return;
      }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  }, [n, paint]);

  const goTo = useCallback((i) => {
    touched.current = true;
    vel.current = 0;
    goal.current = clamp(i, 0, n - 1);
    run();
  }, [n, run]);

  // size the cards and the cylinder from the space available
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const measure = () => {
      const sw = stage.clientWidth;
      const w = Math.round(clamp(sw * 0.74, 230, 320));
      const r = Math.round(clamp(sw * 0.72, 760, 980));
      const step = (2 * Math.atan((w + GAP) / 2 / r) * 180) / Math.PI;
      setDims({ w, h: w < 280 ? 420 : 404, step, r });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { paint(); }, [dims, paint]);

  // before the first touch, the wall turns a little as the page scrolls past
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    let f = 0;
    const onScroll = () => {
      if (touched.current || f) return;
      f = requestAnimationFrame(() => {
        f = 0;
        if (touched.current) return;
        const r = stage.getBoundingClientRect();
        const vh = window.innerHeight;
        if (r.bottom < 0 || r.top > vh) return;
        const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
        goal.current = clamp(mid + (p - 0.5) * 2.2, 0, n - 1);
        run();
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(f); };
  }, [n, mid, run]);

  // sideways trackpad or shift+wheel turns it; plain vertical wheel still scrolls the page
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const onWheel = (e) => {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return;
      e.preventDefault();
      touched.current = true;
      const per = dimsRef.current.w + GAP;
      vel.current = 0;
      goal.current = clamp(goal.current + dx / per, 0, n - 1);
      clearTimeout(onWheel.t);
      onWheel.t = setTimeout(() => { goal.current = Math.round(goal.current); run(); }, 140);
      run();
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => { stage.removeEventListener("wheel", onWheel); clearTimeout(onWheel.t); };
  }, [n, run]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    touched.current = true;
    cancelAnimationFrame(raf.current);
    raf.current = 0;
    dragging.current = { x: e.clientX, t: performance.now(), start: pos.current, v: 0 };
    moved.current = 0;
  };
  const onPointerMove = (e) => {
    const d = dragging.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    moved.current = Math.max(moved.current, Math.abs(dx));
    if (moved.current > 6 && !d.captured) {
      d.captured = true;
      try { stageRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      stageRef.current.classList.add("drag");
    }
    if (!d.captured) return;
    const per = dimsRef.current.w + GAP;
    const next = clamp(d.start - dx / per, -0.35, n - 0.65);
    const now = performance.now();
    d.v = (next - pos.current) / Math.max(1, now - d.t) * 16;
    d.t = now;
    pos.current = next;
    paint();
  };
  const onPointerUp = () => {
    const d = dragging.current;
    if (!d) return;
    dragging.current = null;
    stageRef.current?.classList.remove("drag");
    if (!d.captured) return;
    vel.current = clamp(d.v, -0.6, 0.6);
    goal.current = clamp(Math.round(pos.current + vel.current * 6), 0, n - 1);
    run();
  };
  // a drag must not open the card it started on
  const onClickCapture = (e) => {
    if (moved.current > 6) { e.preventDefault(); e.stopPropagation(); moved.current = 0; }
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(goal.current + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); goTo(goal.current - 1); }
    else if (e.key === "Home") { e.preventDefault(); goTo(0); }
    else if (e.key === "End") { e.preventDefault(); goTo(n - 1); }
  };

  const { w, h, step, r } = dims;

  return (
    <div className="cy" role="group" aria-roledescription="carousel" aria-label={label}>
      <style>{CSS}</style>
      {/* every project by name, so the whole set reads at a glance */}
      <ul className="cy-index" role="list">
        {items.map((item, i) => (
          <li key={item.slug ?? i}>
            <button type="button" className="cy-chip" aria-current={index === i ? "true" : undefined} onClick={() => goTo(i)}>
              {item.title}
            </button>
          </li>
        ))}
      </ul>
      <div
        ref={stageRef}
        className="cy-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
        onKeyDown={onKeyDown}
      >
        <ul ref={ringRef} className="cy-ring" style={{ width: w, height: h }}>
          {items.map((item, i) => (
            <li
              key={item.slug ?? i}
              className="cy-item"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}`}
              onFocus={() => { if (Math.round(goal.current) !== i) goTo(i); }}
              style={{ transform: `rotateY(${(-CURVE * i * step).toFixed(3)}deg) translateZ(${-CURVE * r}px)` }}
            >
              {renderItem(item, i)}
            </li>
          ))}
        </ul>
      </div>
      <div className="cy-ctl">
        <button type="button" className="cy-btn" aria-label="Previous project" disabled={index === 0} onClick={() => goTo(Math.round(goal.current) - 1)}>
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <span aria-live="polite">{index + 1} of {n}</span>
        <button type="button" className="cy-btn" aria-label="Next project" disabled={index === n - 1} onClick={() => goTo(Math.round(goal.current) + 1)}>
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>
      <p className="cy-hint">Drag to turn it.</p>
    </div>
  );
}
