import { useEffect, useRef, useState } from "react";

/*
 * The one cup the whole page pours. Pinned beside the content on desktop:
 * About lands the matcha base, Work pours oat milk, honey and foam, skills
 * taps drop pearls, and Contact seals it with a lid and sleeve. The site's
 * four numbers are measuring marks on the glass and count up as the fill
 * passes them. Mobile gets a mini level-only cup; reduced motion steps the
 * layers with opacity instead of pouring.
 */

const INK = "#17301F";
const CREAM = "#FBFDF4";

const CLIP = "M14 18 H136 L122 178 H28 Z";

const LAYERS = [
  { key: "base", color: "#4A6B2F", from: 178, to: 116 },   // matcha base (About)
  { key: "oat", color: "#EFE3C2", from: 116, to: 80 },     // oat milk (Work)
  { key: "honey", color: "#D9A441", from: 80, to: 52 },    // honey (Work)
  { key: "foam", color: "#FAF6E9", from: 52, to: 30 },     // foam (Work)
];

// measuring marks: physical fill height where each number sits (layer boundaries)
const MARKS = [
  { at: 0.42, pos: 0.30, val: 700, suffix: "+", label: "downloads" },
  { at: 0.66, pos: 0.52, val: 100, suffix: "K+", label: "views" },
  { at: 0.85, pos: 0.74, val: 3.7, suffix: "K+", label: "shares", decimals: 1 },
  { at: 0.97, pos: 0.96, val: 1.3, suffix: "K+", label: "followers", decimals: 1 },
];

// layer heights sum to 148: base 62, oat 36, honey 28, foam 22
const fillHeight = (lv) => (62 * lv.base + 36 * lv.oat + 28 * lv.honey + 22 * lv.foam) / 148;

const PEARL_SLOTS = [
  [38, 168], [58, 170], [78, 170], [98, 168],
  [46, 156], [66, 158], [86, 156],
  [54, 144], [74, 146],
  [62, 132], [80, 134],
  [70, 120],
];

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function CountUp({ val, suffix = "", decimals = 0, on }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!on) return undefined;
    let raf; const t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / 750);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(val * eased);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [on, val]);
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{shown.toFixed(decimals)}{suffix}</span>;
}

export default function MatchaCup({ reduced, isMobile, pearls = 0, registerTick }) {
  const [levels, setLevels] = useState({ base: 0, oat: 0, honey: 0, foam: 0 });
  const [sealed, setSealed] = useState(false);
  const poured = useRef(false);

  // The hero pour: once per visit the base pours on load, then scroll takes over.
  useEffect(() => {
    if (reduced) return undefined;
    let first = false;
    try { first = !sessionStorage.getItem("rk-cup-poured"); } catch { first = true; }
    if (first) {
      poured.current = true;
      try { sessionStorage.setItem("rk-cup-poured", "1"); } catch { /* private mode */ }
      const t = setTimeout(() => setLevels((l) => ({ ...l, base: 0.45 })), 350);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [reduced]);

  useEffect(() => {
    const measure = () => {
      const vh = window.innerHeight;
      const prog = (id) => {
        const el = document.getElementById(id);
        if (!el) return 0;
        const r = el.getBoundingClientRect();
        return clamp((vh * 0.8 - r.top) / Math.max(1, r.height));
      };
      const aboutP = prog("about");
      const workP = prog("work");
      const contactEl = document.getElementById("contact");
      const isSealed = contactEl ? contactEl.getBoundingClientRect().top < vh * 0.55 : false;
      setLevels((prev) => {
        const next = {
          base: Math.max(prev.base, poured.current ? 0.45 : 0, aboutP),
          oat: clamp(workP * 3),
          honey: clamp(workP * 3 - 1),
          foam: clamp(workP * 3 - 2),
        };
        return (next.base === prev.base && next.oat === prev.oat && next.honey === prev.honey && next.foam === prev.foam) ? prev : next;
      });
      setSealed((s) => s || isSealed);
    };
    measure();
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, []);

  const fill = fillHeight(levels);
  const pearlCount = Math.min(pearls, PEARL_SLOTS.length);

  const svg = (w, h, showMarks) => (
    <svg width={w} height={h} viewBox="0 0 150 190" aria-hidden={!showMarks} role={showMarks ? "img" : undefined} aria-label={showMarks ? "A matcha latte that fills as you scroll" : undefined}>
      <defs>
        <clipPath id="rk-cup-clip"><path d={CLIP} /></clipPath>
      </defs>
      <g clipPath="url(#rk-cup-clip)">
        <rect x="0" y="0" width="150" height="190" fill={CREAM} />
        {LAYERS.map((l) => {
          const p = reduced ? (levels[l.key] > 0.02 ? 1 : 0) : levels[l.key];
          return (
            <rect
              key={l.key}
              x="0" y={l.to} width="150" height={l.from - l.to}
              fill={l.color}
              style={reduced
                ? { transition: "opacity .15s ease", opacity: p ? 1 : 0 }
                : { transform: `scaleY(${p})`, transformBox: "fill-box", transformOrigin: "50% 100%", transition: "transform .6s cubic-bezier(0.34,1.4,0.64,1)" }
              }
            />
          );
        })}
        {/* pearls */}
        {PEARL_SLOTS.slice(0, pearlCount).map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r="6.5" fill="#241A12"
            style={reduced ? {} : { animation: "rk-pearl-drop .55s cubic-bezier(0.34,1.56,0.64,1) both" }} />
        ))}
        {/* sleeve */}
        <g style={reduced
          ? { opacity: sealed ? 1 : 0, transition: "opacity .15s ease" }
          : { transform: sealed ? "translateY(0)" : "translateY(-175px)", transition: "transform .5s cubic-bezier(0.34,1.56,0.64,1)" }}>
          <rect x="20" y="86" width="110" height="46" fill="#E8E1C3" stroke={INK} strokeWidth="2" rx="6" />
          <text x="75" y="107" textAnchor="middle" fill={INK} fontSize="11" fontWeight="700" fontFamily="'IBM Plex Mono', monospace" letterSpacing="1.5">RASIKA'S</text>
          <text x="75" y="122" textAnchor="middle" fill={INK} fontSize="9" fontFamily="'IBM Plex Mono', monospace" letterSpacing="2">MATCHA</text>
        </g>
      </g>
      <path d={CLIP} fill="none" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      {/* straw */}
      <path d="M98 2 L86 60" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      {/* lid */}
      <g style={reduced
        ? { opacity: sealed ? 1 : 0, transition: "opacity .15s ease" }
        : { transform: sealed ? "translateY(0)" : "translateY(-40px)", opacity: sealed ? 1 : 0, transition: "transform .45s cubic-bezier(0.34,1.56,0.64,1), opacity .2s ease" }}>
        <path d="M8 18 H142 L136 30 H14 Z" fill={INK} />
        <rect x="60" y="8" width="30" height="8" rx="4" fill={INK} />
      </g>
    </svg>
  );

  if (isMobile) {
    return (
      <div className="float-deco" aria-hidden="true" style={{
        position: "fixed", right: 12, bottom: 76, zIndex: 40,
        background: "rgba(251,253,244,0.92)", border: `2px solid ${INK}`, borderRadius: 14,
        padding: "6px 6px 2px", boxShadow: "3px 3px 0 rgba(23,48,31,0.35)",
      }}>
        <svg width="34" height="46" viewBox="0 0 44 56">
          <defs><clipPath id="rk-mini-clip"><path d="M6 6 H38 L34 52 H10 Z" /></clipPath></defs>
          <g clipPath="url(#rk-mini-clip)">
            <rect x="0" y="0" width="44" height="56" fill={CREAM} />
            <rect x="0" y={52 - 46 * fill} width="44" height={46 * fill} fill="#4A6B2F" style={reduced ? {} : { transition: "y .4s ease, height .4s ease" }} />
            {PEARL_SLOTS.slice(0, Math.min(pearlCount, 6)).map((_, i) => (
              <circle key={i} cx={12 + (i % 3) * 10} cy={48 - Math.floor(i / 3) * 8} r="3" fill="#241A12" />
            ))}
          </g>
          <path d="M6 6 H38 L34 52 H10 Z" fill="none" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <div style={{
      position: "fixed", right: "clamp(14px, 2.5vw, 40px)", top: "50%", transform: "translateY(-50%)",
      zIndex: 40, display: "flex", alignItems: "center", gap: 10,
      background: "rgba(251,253,244,0.88)", border: `2px solid ${INK}`, borderRadius: 22,
      padding: "14px 12px", boxShadow: "5px 5px 0 rgba(23,48,31,0.3)",
      backdropFilter: "blur(3px)",
    }}>
      <style>{`
        @keyframes rk-pearl-drop { 0% { transform: translateY(-150px); opacity: 0; } 60% { opacity: 1; } 100% { transform: translateY(0); opacity: 1; } }
      `}</style>
      {svg(130, 165, true)}
      {/* measuring marks */}
      <div style={{ position: "relative", width: 86, height: 165, fontFamily: "var(--mono)", color: INK }} aria-hidden="true">
        {MARKS.map((m) => {
          const on = fill >= m.at;
          return (
            <div key={m.label} style={{
              position: "absolute", left: 0, top: `${(1 - m.pos) * 100}%`, transform: "translateY(-50%)",
              opacity: on ? 1 : 0.28, transition: "opacity .4s ease",
              borderTop: `2px solid ${INK}`, paddingLeft: 8, paddingTop: 2, minWidth: 78,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, lineHeight: 1 }}>
                {on ? <CountUp val={m.val} suffix={m.suffix} decimals={m.decimals || 0} on={on} /> : `${m.val}${m.suffix}`}
              </div>
              <div style={{ fontSize: 9, letterSpacing: "1px", textTransform: "uppercase", opacity: 0.7 }}>{m.label}</div>
            </div>
          );
        })}
      </div>
      {pearls > 0 && (
        <div style={{
          position: "absolute", bottom: -14, left: "50%", transform: "translateX(-50%)",
          background: INK, color: CREAM, fontFamily: "var(--mono)", fontSize: 10, fontWeight: 700,
          letterSpacing: "1px", textTransform: "uppercase", borderRadius: 999, padding: "4px 10px",
          whiteSpace: "nowrap",
        }}>
          {pearls} {pearls === 1 ? "pearl" : "pearls"} in
        </div>
      )}
    </div>
  );
}
