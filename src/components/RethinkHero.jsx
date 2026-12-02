import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import MatchaDust from "./MatchaDust";
import PixelTrail from "./bits/PixelTrail";
import DecryptedText from "./bits/DecryptedText";

/* PixelTrail draws on a WebGL2 canvas; skip it entirely where that is missing. */
const supportsWebGL2 = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

/* Home hero. Lime backdrop, the name set huge, a latte photographed on the same lime, one slowly turning badge. */

const INK = "#17301F";
const LIME = "#CBD981";

/*
 * The pour: on first load the name starts as an outline and fills with
 * matcha from the bottom, behind a gently sloshing surface. This is the one
 * orchestrated moment on the page. The filled copy is aria-hidden, so screen
 * readers hear the name once. Reduced motion shows the solid name straight away.
 *
 * wave(level, phase) builds a clip-path polygon whose top edge is a sine wave
 * at `level` percent from the top. Every frame has the same number of points,
 * so the browser can tween between them.
 */
const POINTS = 14;
function wave(level, phase, amp = 5) {

  const pts = [];
  for (let i = 0; i <= POINTS; i += 1) {
    const x = (i / POINTS) * 100;
    const y = level + Math.sin(phase + (i / POINTS) * Math.PI * 2) * amp;
    pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }
  return `polygon(${pts.join(", ")}, 100% 130%, 0% 130%)`;
}
const POUR_CSS = `
@keyframes rk-pour {
  0%   { clip-path: ${wave(118, 0)}; }
  55%  { clip-path: ${wave(52, Math.PI)}; }
  100% { clip-path: ${wave(-20, Math.PI * 2, 0)}; }
}
@keyframes rk-solid { to { color: ${INK}; -webkit-text-stroke-width: 0; } }
.rk-line { position: relative; display: block; }
.rk-ink { color: ${INK}; }
.rk-pour { display: none; }
@media (prefers-reduced-motion: no-preference) {
  .rk-ink { color: transparent; -webkit-text-stroke: 1.5px ${INK}; animation: rk-solid 0s linear var(--solid-at) forwards; }
  .rk-pour {
    display: block; position: absolute; inset: 0; color: ${INK};
    clip-path: ${wave(118, 0)};
    animation: rk-pour 1.15s cubic-bezier(0.77, 0, 0.175, 1) var(--pour-at) forwards;
  }
}
@keyframes rk-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
@keyframes badge-spin { to { transform: rotate(360deg); } }
.rk-proof { list-style: none; margin: 18px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px 22px; font-family: var(--body); font-size: 17px; line-height: 1.3; color: ${INK}; }
.rk-proof li { display: flex; align-items: baseline; gap: 6px; }
.rk-proof b { font-family: var(--display); font-weight: 800; font-size: 22px; letter-spacing: -0.02em; }
.rk-mail { font-family: var(--mono); font-size: 14px; font-weight: 700; color: ${INK}; text-decoration: underline; text-underline-offset: 4px; padding: 12px 4px; }
.rk-mail:focus-visible { outline: 3px solid ${INK}; outline-offset: 2px; }
.rk-glass { all: unset; position: absolute; inset: 0; display: block; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.rk-glass:focus-visible { outline: 3px solid ${INK}; outline-offset: -6px; border-radius: 12px; }
@media (max-width: 768px) { .rk-glass { position: relative; } }
.rk-drop { position: absolute; top: 18%; width: 30px; height: 30px; margin-left: -15px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #5a4433, #1c130c 70%); box-shadow: 0 2px 4px rgba(0,0,0,.3); animation: rk-drop 1.2s cubic-bezier(0.55, 0, 0.75, 0.4) forwards; z-index: 4; pointer-events: none; }
@keyframes rk-drop { 0% { transform: translateY(-40px) scale(.6); opacity: 0; } 15% { opacity: 1; } 70% { transform: translateY(46vh) scale(1); opacity: 1; } 82% { transform: translateY(44vh) scale(1.08, .92); } 100% { transform: translateY(46vh); opacity: 0; } }
@media (max-width: 768px) { @keyframes rk-drop { 0% { transform: translateY(-30px) scale(.6); opacity: 0; } 15% { opacity: 1; } 70% { transform: translateY(260px); opacity: 1; } 100% { transform: translateY(268px); opacity: 0; } } }
.rk-hint { position: absolute; left: 50%; bottom: 22px; transform: translateX(-50%) rotate(-3deg); z-index: 4; font-family: var(--mono); font-size: 13px; font-weight: 700; background: ${INK}; color: ${LIME}; border-radius: 999px; padding: 6px 14px; pointer-events: none; white-space: nowrap; }
@media (max-width: 768px) { .rk-hint { left: 24px; transform: rotate(-3deg); bottom: 26px; } }
.rk-btn {
  display: inline-flex; align-items: center; min-height: 48px; padding: 0 22px; border-radius: 10px;
  font-family: var(--mono); font-weight: 700; font-size: 14px; letter-spacing: 0; text-decoration: none;
  -webkit-tap-highlight-color: transparent;

  transition: transform 160ms cubic-bezier(0.23, 1, 0.32, 1), background-color 160ms ease, color 160ms ease;
}
.rk-btn:active { transform: scale(0.97); }
@media (hover: hover) and (pointer: fine) {
  .rk-btn--solid:hover { background: #2a4a33; }
  .rk-btn--line:hover { background: ${INK}; color: ${LIME}; }
}
.rk-btn:focus-visible { outline: 3px solid ${INK}; outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .rk-btn { transition: none; } .rk-btn:active { transform: none; } }
`;

function Badge({ spin }) {
  const text = "Founder, Xplore Austin · McCombs · Austin, TX · ";
  return (
    <svg viewBox="0 0 200 200" width="150" height="150" aria-hidden="true"
      style={{ animation: spin ? "badge-spin 28s linear infinite" : "none" }}>
      <defs><path id="rk-circle" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs>
      <circle cx="100" cy="100" r="96" fill={INK} />
      <text fill={LIME} fontSize="14.5" fontFamily="'IBM Plex Mono', monospace" fontWeight="500" letterSpacing="0">
        <textPath href="#rk-circle" textLength="468" lengthAdjust="spacing">{text}</textPath>
      </text>
      <path d="M100 74 C108 88 118 96 128 100 C118 104 108 112 100 126 C92 112 82 104 72 100 C82 96 92 88 100 74Z" fill={LIME} />
    </svg>
  );
}

/* One line of the name: the outline underneath, the poured copy on top. */
function PourLine({ text, at }) {
  return (
    <span className="rk-line" style={{ "--pour-at": `${at}s`, "--solid-at": `${at + 1.15}s` }}>
      <span className="rk-ink">{text}</span>
      <span className="rk-pour" aria-hidden="true">{text}</span>

    </span>
  );
}

export default function RethinkHero({ isMobile, onPearl }) {
  const reduced = !!useReducedMotion();
  // Supporting lines fade in quickly while the name pours, so the buttons are usable almost at once.
  const enter = (d) => (reduced ? {} : { animation: `rk-in 0.45s cubic-bezier(0.23,1,0.32,1) ${d}s both` });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [webgl, setWebgl] = useState(false);
  const [drops, setDrops] = useState([]);
  const dropPearl = () => {
    onPearl?.();
    if (reduced) return;
    const id = Date.now() + Math.random();
    const left = 38 + Math.random() * 22;
    setDrops((d) => [...d.slice(-5), { id, left }]);
    setTimeout(() => setDrops((d) => d.filter((x) => x.id !== id)), 1300);
  };

  useEffect(() => {
    setWebgl(supportsWebGL2() && window.matchMedia("(hover: hover) and (pointer: fine)").matches);
  }, []);

  const onHeroPointer = (e) => {
    if (reduced || isMobile) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: py * -9, ry: px * 13 });
  };

  return (
    <section id="hero" aria-label="Hero section" style={{
      position: "relative", background: LIME, color: INK,
      minHeight: isMobile ? "auto" : "min(100dvh, 860px)",
      display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.08fr 0.92fr",
      overflow: "hidden", zIndex: 11,
    }}>
      <style>{POUR_CSS}</style>
      <MatchaDust reduced={reduced} />

      {!reduced && !isMobile && webgl && (
        <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 2, pointerEvents: "none" }}>
          <PixelTrail gridSize={46} trailSize={0.09} maxAge={320} color="#3F6B21" trailColor="#17301F" shape="circle" decay="fade" gooeyFilter={{ strength: 1.5 }} shine={0.35} glow={0.2} />
        </div>
      )}

      <div style={{
        padding: isMobile ? "96px 24px 28px" : "120px clamp(24px, 5vw, 72px) 56px max(clamp(24px, 6vw, 88px), calc(50vw - 700px))",
        display: "flex", flexDirection: "column", justifyContent: "center", position: "relative", zIndex: 2,
      }}>
        <h1 style={{
          fontFamily: "var(--display)", fontWeight: 800, textTransform: "none",
          fontSize: isMobile ? "clamp(76px, 23vw, 120px)" : "clamp(96px, 13.2vw, 210px)",
          lineHeight: 0.84, letterSpacing: "-0.055em", margin: 0, color: INK,
        }}>
          <PourLine text="Rasika" at={0.1} />
          <PourLine text="Patel." at={0.28} />
        </h1>

        <p style={{
          fontFamily: "var(--body)", fontWeight: 400, margin: isMobile ? "26px 0 0" : "38px 0 0",
          fontSize: isMobile ? "21px" : "clamp(22px, 2.3vw, 32px)", lineHeight: 1.22, maxWidth: "17em", ...enter(0.2),
        }}>
          {reduced ? (
            "I build apps, then I get people to use them."
          ) : (
            <DecryptedText
              text="I build apps, then I get people to use them."
              animateOn="view"
              sequential
              speed={38}
              maxIterations={14}

              characters="ABCDEFGHIJKLMNOPQRSTUVWXYZ·—*"
              useOriginalCharsOnly={false}
            />
          )}
        </p>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "24px", ...enter(0.24) }}>
          <span style={{ fontFamily: "var(--mono)", fontSize: "14px", fontWeight: 700, background: INK, color: LIME, borderRadius: "999px", padding: "9px 18px", transform: "rotate(-1.5deg)" }}>
            Summer 2027 intern: marketing, PM, comms, innovation, AI
          </span>
        </div>

        <ul className="rk-proof" aria-label="Results" style={enter(0.27)}>
          <li><b>700+</b> downloads on my app</li>
          <li><b>100K+</b> views on one post, $0 in ads</li>
          <li><b>ServiceNow</b> marketing intern</li>
        </ul>

        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", marginTop: "30px", ...enter(0.3) }}>
          <a href="#work" className="rk-btn rk-btn--solid" style={{ background: INK, color: LIME }}>See my work</a>
          <a href="/RasikaPatelResume.pdf" target="_blank" rel="noopener noreferrer" className="rk-btn rk-btn--line" style={{ border: `1.5px solid ${INK}`, color: INK }}>Resume (PDF)</a>
          <a href="mailto:rasikap@utexas.edu" className="rk-mail">rasikap@utexas.edu</a>
        </div>
      </div>

      <div
        onPointerMove={onHeroPointer}
        onPointerLeave={() => setTilt({ rx: 0, ry: 0 })}
        style={{ position: "relative", minHeight: isMobile ? "min(70vw, 440px)" : undefined, perspective: 1100 }}
      >
        <button type="button" className="rk-glass" onClick={dropPearl} aria-label="Drop a boba pearl into the cup">
        <img src="/hero-latte.webp" alt="An iced matcha latte with a green straw, photographed on a lime backdrop"
          width="1000" height="1250" fetchpriority="high"
          style={{
            position: isMobile ? "relative" : "absolute", inset: 0, width: "100%", height: isMobile ? "min(92vw, 520px)" : "100%",
            objectFit: "cover", objectPosition: "50% 60%", display: "block",

            WebkitMaskImage: isMobile ? "linear-gradient(to bottom, transparent 0, #000 14%)" : "linear-gradient(to right, transparent 0, #000 18%)",
            maskImage: isMobile ? "linear-gradient(to bottom, transparent 0, #000 14%)" : "linear-gradient(to right, transparent 0, #000 18%)",
            transform: reduced || isMobile ? "none" : `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(1.03)`,
            transition: "transform 0.35s cubic-bezier(0.22,1,0.36,1)",
          }} />
        {drops.map((d) => <span key={d.id} className="rk-drop" aria-hidden="true" style={{ left: `${d.left}%` }} />)}
        </button>
        <span className="rk-hint" aria-hidden="true">{isMobile ? "Tap the glass" : "Click the glass"}</span>
        <div style={{ position: "absolute", right: isMobile ? 14 : "8%", top: isMobile ? "auto" : "17%", bottom: isMobile ? 18 : "auto", zIndex: 3 }}>
          <Badge spin={!reduced} />
        </div>
      </div>
    </section>
  );
}
