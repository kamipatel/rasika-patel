import { useEffect, useRef } from "react";

/*
 * Pour scroll: in the first stretch of scrolling, solid matcha rises from the
 * bottom of the screen, waves on top, and leaves the page in dark mode behind
 * it. Everything after that is just the dark page.
 *
 * Three scroll-linked phases, fully reversible on the way back up:
 *   1. RISE  the liquid climbs until it covers the screen
 *   2. flip  under full cover, <html> gets the `poured` class (dark tokens)
 *   3. CLEAR the liquid fades out over the dark page
 * Only transform and opacity change per frame.
 *
 * `still` (reduced motion, data saver, slow phones): no liquid at all. The
 * page simply switches to dark once you are past the same point.
 */

const WAVE_H = 64;
const RISE = 0.5;   // screens of scrolling for the liquid to reach the top
const CLEAR = 0.22; // screens of scrolling for it to fade out afterwards

const wave = (fill, crest) => {
  const d = "M0 30 C 75 6, 150 6, 300 30 S 525 54, 600 30 V64 H0 Z";
  const line = "M0 30 C 75 6, 150 6, 300 30 S 525 54, 600 30";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 64' preserveAspectRatio='none'><path d='${d}' fill='${fill}'/>${crest ? `<path d='${line}' fill='none' stroke='${crest}' stroke-width='3'/>` : ""}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const CSS = `
.pour { position: fixed; inset: 0; z-index: 45; pointer-events: none; overflow: hidden; contain: strict; will-change: opacity; }
.pour-body { position: absolute; left: 0; right: 0; top: 0; height: calc(100% + ${WAVE_H * 2}px); transform: translate3d(0, 110vh, 0); will-change: transform; background: linear-gradient(to bottom, #6F9440 0, #4A6B2F 22vh, #2A4424 48vh, var(--mx-night) 78vh); }
.pour-waves { position: absolute; left: 0; right: 0; bottom: 100%; height: ${WAVE_H}px; transform-origin: 50% 100%; will-change: transform; }
.pour-wave { position: absolute; left: 0; bottom: -1px; width: calc(100% + 600px); height: 100%; background-repeat: repeat-x; background-size: 600px 100%; will-change: transform; }
.pour-wave.back { animation: pour-drift 13s linear infinite reverse; bottom: 6px; }
.pour-wave.front { animation: pour-drift 8s linear infinite; }
@keyframes pour-drift { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-600px, 0, 0); } }
@media (prefers-reduced-motion: reduce) { .pour-wave { animation: none; } }
`;

export default function PourScroll({ still = false }) {
  const rootRef = useRef(null);
  const bodyRef = useRef(null);
  const wavesRef = useRef(null);

  useEffect(() => {
    const html = document.documentElement;
    const progress = () => window.scrollY / Math.max(1, window.innerHeight);

    if (still) {
      const onScroll = () => html.classList.toggle("poured", progress() >= RISE);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => { window.removeEventListener("scroll", onScroll); html.classList.remove("poured"); };
    }

    const root = rootRef.current;
    const body = bodyRef.current;
    const waves = wavesRef.current;
    if (!root || !body || !waves) return undefined;

    let raf = 0;
    let slosh = 0;
    let lastY = window.scrollY;
    let lastT = performance.now();

    const frame = (t) => {
      const dt = Math.min(64, t - lastT) || 16;
      const y = window.scrollY;
      const speed = Math.abs(y - lastY) / dt;
      lastY = y;
      lastT = t;
      slosh += (Math.min(1, speed / 3) - slosh) * Math.min(1, dt / 180);

      const p = progress();
      const rise = Math.min(1, p / RISE);
      const clear = Math.min(1, Math.max(0, (p - RISE) / CLEAR));
      const vh = window.innerHeight;
      // 0: just below the screen. 1: surface and waves are past the top edge.
      const top = vh - rise * (vh + WAVE_H * 2);
      body.style.transform = `translate3d(0, ${top.toFixed(1)}px, 0)`;
      waves.style.transform = `scale3d(1, ${(1 + slosh * 0.8).toFixed(3)}, 1)`;
      root.style.opacity = (1 - clear).toFixed(3);
      root.style.visibility = clear >= 1 || rise <= 0 ? "hidden" : "visible";
      html.classList.toggle("poured", rise >= 1);

      raf = slosh < 0.01 ? 0 : requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); }
    };

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
      html.classList.remove("poured");
    };
  }, [still]);

  if (still) return null;

  return (
    <div className="pour" ref={rootRef} aria-hidden="true" style={{ visibility: "hidden" }}>
      <style>{CSS}</style>
      <div className="pour-body" ref={bodyRef}>
        <div className="pour-waves" ref={wavesRef}>
          <div className="pour-wave back" style={{ backgroundImage: wave("#9DBF63") }} />
          <div className="pour-wave front" style={{ backgroundImage: wave("#6F9440", "#EEF2DE") }} />
        </div>
      </div>
    </div>
  );
}
