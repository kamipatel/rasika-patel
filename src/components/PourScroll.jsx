import { useEffect, useRef } from "react";

/*
 * Pour scroll: in the first stretch of scrolling a matcha surface rises up the
 * screen. The liquid is the dark page color itself, waves included. Everything below the surface is the dark page, everything above it
 * is still light, and nothing is ever covered: text changes color as the
 * liquid reaches it.
 *
 * How both themes show at once: the hero is the only light section on screen
 * during the rise (About, right under it, is dark already). A dark copy of the
 * hero is laid exactly over the real one and cut off at the surface line, so
 * the real, light hero shows above the line and the dark copy below. The copy
 * is inert and ignores the pointer, so clicks still land on the real hero.
 * Once the surface passes the top, <html> gets `poured` (dark tokens for the
 * whole page) and the copy is dropped. Scrolling back up reverses it.
 *
 * Per frame only transforms change.
 *
 * `still` (reduced motion, data saver, slow phones): no surface and no copy.
 * The page switches to dark once you are past the same point.
 */

const WAVE_H = 44;
const MATCHA = "#14201A"; // the liquid is the dark page itself: same color as every dark section
const RISE = 0.5; // screens of scrolling for the surface to reach the top

const wave = (fill, crest) => {
  const d = "M0 22 C 75 4, 150 4, 300 22 S 525 40, 600 22 V44 H0 Z";
  const line = "M0 22 C 75 4, 150 4, 300 22 S 525 40, 600 22";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 44' preserveAspectRatio='none'><path d='${d}' fill='${fill}'/>${crest ? `<path d='${line}' fill='none' stroke='${crest}' stroke-width='3'/>` : ""}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
};

const CSS = `
.pour { position: fixed; left: 0; right: 0; top: 0; height: 0; z-index: 45; pointer-events: none; will-change: transform; }
.pour-waves { position: absolute; left: 0; right: 0; bottom: 0; height: ${WAVE_H}px; overflow: hidden; transform-origin: 50% 100%; will-change: transform; }
.pour-wave { position: absolute; left: 0; bottom: 0; width: calc(100% + 600px); height: 100%; background-repeat: repeat-x; background-size: 600px 100%; will-change: transform; }
.pour-wave.back { animation: pour-drift 13s linear infinite reverse; }
.pour-wave.front { animation: pour-drift 8s linear infinite; }
@keyframes pour-drift { from { transform: translate3d(0, 0, 0); } to { transform: translate3d(-600px, 0, 0); } }
.pour-clone { position: absolute; inset: 0; z-index: 30; overflow: hidden; pointer-events: none; will-change: transform; }
.pour-clone-in { position: absolute; inset: 0; will-change: transform; }
.pour-clone-in > * { width: 100%; height: 100%; }
/* the copy must sit in its finished state, never replay an entrance */
.pour-clone *, .pour-clone *::before, .pour-clone *::after { animation-duration: 0s !important; animation-delay: 0s !important; transition: none !important; }
@media (prefers-reduced-motion: reduce) { .pour-wave { animation: none; } }
`;

export default function PourScroll({ still = false }) {
  const rootRef = useRef(null);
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
    const waves = wavesRef.current;
    const hero = document.getElementById("hero");
    if (!root || !waves || !hero) return undefined;

    // the dark copy of the hero
    const clone = document.createElement("div");
    clone.className = "pour-clone pour-dark";
    clone.setAttribute("aria-hidden", "true");
    clone.inert = true;
    const inner = document.createElement("div");
    inner.className = "pour-clone-in";
    clone.appendChild(inner);
    let mounted = false;
    let stale = true;

    const refresh = () => {
      stale = false;
      const copy = hero.cloneNode(true);
      copy.querySelectorAll(".pour-clone").forEach((n) => n.remove());
      copy.removeAttribute("id");
      copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      copy.style.position = "absolute";
      copy.style.inset = "0";
      inner.replaceChildren(copy);
    };

    // keep the copy in step when the hero changes (role picked, numbers swapped)
    let refreshTimer = 0;
    const mo = new MutationObserver((list) => {
      if (list.every((m) => clone.contains(m.target) || m.target === hero && [...m.addedNodes, ...m.removedNodes].includes(clone))) return;
      stale = true;
      if (!mounted) return;
      clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => { if (mounted) refresh(); }, 90);
    });
    mo.observe(hero, { subtree: true, childList: true, attributes: true, characterData: true });

    // flip the theme with every transition off, so nothing fades through light
    let switchRaf = 0;
    const setPoured = (on) => {
      if (html.classList.contains("poured") === on) return;
      html.classList.add("pour-switch");
      html.classList.toggle("poured", on);
      cancelAnimationFrame(switchRaf);
      switchRaf = requestAnimationFrame(() => {
        switchRaf = requestAnimationFrame(() => html.classList.remove("pour-switch"));
      });
    };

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

      const rise = Math.min(1, progress() / RISE);
      const vh = window.innerHeight;
      // the surface line, in screen pixels: bottom edge at 0, past the top at 1
      const line = vh - rise * (vh + WAVE_H + 8);
      const active = rise > 0 && rise < 1;

      root.style.transform = `translate3d(0, ${line.toFixed(1)}px, 0)`;
      root.style.visibility = active ? "visible" : "hidden";
      waves.style.transform = `scale3d(1, ${(1 + slosh * 0.7).toFixed(3)}, 1)`;
      setPoured(rise >= 1);

      if (active) {
        if (!mounted) { hero.appendChild(clone); mounted = true; }
        if (stale) refresh();
        // cut the copy off at the surface line (hero coordinates)
        const cut = Math.max(0, line - hero.getBoundingClientRect().top);
        clone.style.transform = `translate3d(0, ${cut.toFixed(1)}px, 0)`;
        inner.style.transform = `translate3d(0, ${(-cut).toFixed(1)}px, 0)`;
      } else if (mounted) {
        clone.remove();
        mounted = false;
      }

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
      clearTimeout(refreshTimer);
      mo.disconnect();
      clone.remove();
      cancelAnimationFrame(switchRaf);
      html.classList.remove("poured", "pour-switch");
    };
  }, [still]);

  if (still) return null;

  return (
    <div className="pour" ref={rootRef} aria-hidden="true" style={{ visibility: "hidden" }}>
      <style>{CSS}</style>
      <div className="pour-waves" ref={wavesRef}>
        <div className="pour-wave back" style={{ backgroundImage: wave(MATCHA) }} />
        <div className="pour-wave front" style={{ backgroundImage: wave(MATCHA) }} />
      </div>
    </div>
  );
}
