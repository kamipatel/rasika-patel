import { useEffect, useRef } from "react";

/*
 * Pour scroll: the page fills with matcha as you scroll. One fixed layer
 * slides up (transform only), with two wave strips riding its surface. Fast
 * scrolling makes the waves taller for a moment. Purely decorative: it never
 * takes clicks and is hidden from screen readers.
 *
 * `still` (reduced motion, data saver, slow phones) swaps all of that for one
 * unmoving wave along the bottom edge.
 */

const WAVE_H = 56;

// One wave tile, 600 wide. Drawn twice per strip so the loop is seamless.
const wave = (fill, crest) => {
  const d = "M0 30 C 75 6, 150 6, 300 30 S 525 54, 600 30 V56 H0 Z";
  const line = "M0 30 C 75 6, 150 6, 300 30 S 525 54, 600 30";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 56' preserveAspectRatio='none'><path d='${d}' fill='${fill}'/>${crest ? `<path d='${line}' fill='none' stroke='${crest}' stroke-width='2.5'/>` : ""}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const CSS = `
.pour { position: fixed; inset: 0; z-index: 45; pointer-events: none; overflow: hidden; contain: strict; }
.pour-body { position: absolute; left: 0; right: 0; top: 0; height: 100%; transform: translate3d(0, 100%, 0); will-change: transform; background: linear-gradient(to bottom, var(--pour-a), var(--pour-b)); }
.pour-waves { position: absolute; left: 0; right: 0; bottom: 100%; height: ${WAVE_H}px; transform-origin: 50% 100%; will-change: transform; }
.pour-wave { position: absolute; left: 0; bottom: -1px; width: calc(100% + 600px); height: 100%; background-repeat: repeat-x; background-size: 600px 100%; will-change: transform; }
.pour-wave.back { animation: pour-drift 13s linear infinite reverse; opacity: .7; }
.pour-wave.front { animation: pour-drift 8s linear infinite; }
@keyframes pour-drift { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-600px, 0, 0); } }
.pour.still .pour-body { transform: translate3d(0, calc(100% - 22px), 0); }
.pour.still .pour-wave { animation: none; }
@media (prefers-reduced-motion: reduce) { .pour-wave { animation: none; } }
`;

export default function PourScroll({ still = false }) {
  const bodyRef = useRef(null);
  const wavesRef = useRef(null);

  useEffect(() => {
    if (still) return undefined;
    const body = bodyRef.current;
    const waves = wavesRef.current;
    if (!body || !waves) return undefined;

    let raf = 0;
    let target = 0;   // where scroll says the level should be, 0..1
    let level = 0;    // eased level actually drawn
    let slosh = 0;    // extra wave height from scroll speed
    let lastY = window.scrollY;
    let lastT = performance.now();

    const read = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      target = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const frame = (t) => {
      const dt = Math.min(64, t - lastT) || 16;
      const y = window.scrollY;
      const speed = Math.abs(y - lastY) / dt; // px per ms
      lastY = y;
      lastT = t;
      level += (target - level) * Math.min(1, dt / 140);
      slosh += (Math.min(1, speed / 3) - slosh) * Math.min(1, dt / 180);
      const vh = window.innerHeight;
      // full means the surface has passed the top edge, waves and all
      const top = (1 - level) * (vh + WAVE_H) - WAVE_H * level;
      body.style.transform = `translate3d(0, ${top.toFixed(1)}px, 0)`;
      waves.style.transform = `scale3d(1, ${(1 + slosh * 0.9).toFixed(3)}, 1)`;
      const settled = Math.abs(target - level) < 0.0005 && slosh < 0.01;
      raf = settled ? 0 : requestAnimationFrame(frame);
    };

    const kick = () => {
      read();
      if (!raf) { lastT = performance.now(); lastY = window.scrollY; raf = requestAnimationFrame(frame); }
    };

    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
      cancelAnimationFrame(raf);
    };
  }, [still]);

  return (
    <div
      className={still ? "pour still" : "pour"}
      aria-hidden="true"
      style={{ "--pour-a": "rgba(122, 158, 62, 0.15)", "--pour-b": "rgba(74, 107, 47, 0.21)" }}
    >
      <style>{CSS}</style>
      <div className="pour-body" ref={bodyRef}>
        <div className="pour-waves" ref={wavesRef}>
          <div className="pour-wave back" style={{ backgroundImage: wave("rgba(122,158,62,0.13)") }} />
          <div className="pour-wave front" style={{ backgroundImage: wave("rgba(122,158,62,0.15)", "rgba(251,253,244,0.8)") }} />
        </div>
      </div>
    </div>
  );
}
