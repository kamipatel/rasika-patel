import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import RotatingText from "./bits/RotatingText";
import { HERO_MENU } from "../data/heroMenu";

/*
 * Home hero, "build your order" (canvas option 7b).
 * The visitor picks the role they're hiring for and a size; the order card
 * pours the matching proof. "Order up" hands over the right case study and
 * drops a pearl into the pinned cup.
 *
 * Motion (Emil Kowalski's rules): one orchestrated moment, the headline
 * pour on first load. Everything else is short ease-out feedback: 160ms
 * presses, a 200ms proof swap, a spring-driven size thumb that can be
 * interrupted, a 520ms cup fill on transform only. The "Now serving" chip
 * rotates drink names (React Bits RotatingText) only until someone picks.
 * Reduced motion: solid headline, no rotation, no transitions.
 * Keyboard: every control is a real button with aria-pressed; the order
 * card announces changes politely.
 */

const INK = "#17301F";
const EASE = [0.23, 1, 0.32, 1];

/* The pour: outlined headline fills with matcha from the bottom. */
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

const CSS = `
@keyframes oh-pour {
  0%   { clip-path: ${wave(118, 0)}; }
  55%  { clip-path: ${wave(52, Math.PI)}; }
  100% { clip-path: ${wave(-20, Math.PI * 2, 0)}; }
}
@keyframes oh-solid { to { color: ${INK}; -webkit-text-stroke-width: 0; } }
@keyframes oh-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.oh { position: relative; z-index: 11; background: var(--mx-lime); color: var(--mx-ink); font-family: var(--body); overflow: hidden; }
.oh-wrap { box-sizing: border-box; max-width: 1400px; margin: 0 auto; min-height: min(100dvh, 880px); padding: 104px clamp(24px, 4.5vw, 64px) 56px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(300px, 360px) minmax(320px, 380px); gap: clamp(28px, 3vw, 44px); align-items: center; }
.oh-copy { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.oh-hi { margin: 0; font-size: 20px; font-weight: 600; }
.oh-h1 { margin: 0; font-family: var(--display); font-weight: 800; font-size: clamp(56px, 6vw, 88px); line-height: 0.94; letter-spacing: -0.045em; }
.oh-h1 small { display: block; font-family: var(--body); font-weight: 600; font-size: 20px; letter-spacing: 0; line-height: 1.3; margin-bottom: 14px; }
.oh-line { position: relative; display: block; }
.oh-ink { color: ${INK}; }
.oh-pour { display: none; }
.oh-sub { margin: 0; font-size: 20px; line-height: 1.4; max-width: 30ch; }
.oh-label { font-size: 14px; font-weight: 700; margin-bottom: 8px; }
.oh-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.oh-pill { font: 700 16px var(--body); min-height: 46px; padding: 0 18px; border-radius: 999px; border: 2px solid var(--mx-ink); background: var(--mx-foam); color: var(--mx-ink); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 160ms var(--mx-ease-out), color 160ms var(--mx-ease-out), transform 160ms var(--mx-ease-out); }
.oh-pill[aria-pressed="true"] { background: var(--mx-ink); color: var(--mx-lime); }
.oh-pill:active { transform: scale(0.97); }
@media (hover: hover) and (pointer: fine) { .oh-pill[aria-pressed="false"]:hover { background: var(--mx-lime-soft); } }
.oh-size { position: relative; display: inline-flex; border: 2px solid var(--mx-ink); border-radius: 999px; padding: 4px; background: var(--mx-foam); }
.oh-size button { position: relative; z-index: 1; font: 700 15px var(--body); min-height: 40px; padding: 0 18px; border: 0; border-radius: 999px; background: transparent; color: var(--mx-ink); cursor: pointer; transition: color 160ms var(--mx-ease-out); }
.oh-size button[aria-pressed="true"] { color: var(--mx-lime); }
.oh-thumb { position: absolute; inset: 0; z-index: -1; border-radius: 999px; background: var(--mx-ink); }
.oh-links { display: flex; flex-wrap: wrap; gap: 6px 20px; font-size: 16px; font-weight: 600; }
.oh-links a { color: var(--mx-ink); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; padding: 10px 0; }
.oh-photo { position: relative; height: clamp(520px, 66vh, 640px); }
.oh-arch { position: absolute; inset: 0; border: 2px solid var(--mx-ink); border-radius: 999px 999px 28px 28px; overflow: hidden; background: var(--mx-lime-soft); box-shadow: 8px 8px 0 var(--mx-leaf); }
.oh-arch img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: 50% 38%; transition: transform 600ms var(--mx-ease-out); }
@media (hover: hover) and (pointer: fine) { .oh-photo:hover .oh-arch img { transform: scale(1.03); } }
.oh-chip { position: absolute; right: -22px; top: 96px; display: flex; align-items: center; gap: 0.3em; background: var(--mx-ink); color: var(--mx-lime); border-radius: 999px; padding: 10px 18px; font-size: 15px; font-weight: 700; box-shadow: 4px 4px 0 var(--mx-leaf); white-space: nowrap; }
.oh-chip .text-rotate { display: inline-flex; overflow: hidden; }
.oh-chip .text-rotate-word { gap: 0.25em; }
.oh-card { background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 22px; box-shadow: 6px 6px 0 var(--mx-leaf); padding: 22px 24px; display: flex; flex-direction: column; gap: 12px; }
.oh-card-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.oh-order { font-size: 14px; font-weight: 600; }
.oh-title { font-family: var(--display); font-weight: 800; font-size: 30px; line-height: 1.05; letter-spacing: -0.02em; margin: 2px 0 0; }
.oh-cup { position: relative; width: 46px; height: 64px; border: 3px solid var(--mx-ink); border-top-width: 0; border-radius: 3px 3px 14px 14px; overflow: hidden; flex: none; }
.oh-fill { position: absolute; inset: 0; transform-origin: bottom; transition: transform 520ms var(--mx-ease-out), background-color 300ms ease; }
.oh-proofs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.oh-proofs li { border-top: 1.5px dashed rgba(23,48,31,.4); padding-top: 10px; }
.oh-proofs b { display: block; font-family: var(--display); font-weight: 800; font-size: 23px; line-height: 1.05; }
.oh-proofs span { display: block; font-size: 15px; line-height: 1.4; margin-top: 3px; }
.oh-up { min-height: 52px; border-radius: 999px; border: 0; background: var(--mx-ink); color: var(--mx-lime); font: 700 17px var(--body); cursor: pointer; transition: transform 160ms var(--mx-ease-out); }
.oh-up:active { transform: scale(0.97); }
.oh-ready { background: var(--mx-lime); border: 2px solid var(--mx-ink); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; transform-origin: top center; }
.oh-ready p { margin: 0; font-weight: 700; font-size: 16px; }
.oh-ready div { display: flex; gap: 8px; flex-wrap: wrap; }
.oh-btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; font-weight: 700; font-size: 15px; text-decoration: none; color: var(--mx-ink); border: 2px solid var(--mx-ink); transition: transform 160ms var(--mx-ease-out); }
.oh-btn--solid { background: var(--mx-ink); color: var(--mx-lime); }
.oh-btn:active { transform: scale(0.97); }
.oh-foot { font-size: 14px; }
.oh-pill:focus-visible, .oh-size button:focus-visible, .oh-up:focus-visible, .oh-btn:focus-visible, .oh-links a:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 3px; }
.oh-enter { animation: oh-in 0.45s var(--mx-ease-out) both; }
@media (prefers-reduced-motion: no-preference) {
  .oh-ink { color: transparent; -webkit-text-stroke: 1.5px ${INK}; animation: oh-solid 0s linear var(--solid-at) forwards; }
  .oh-pour { display: block; position: absolute; inset: 0; color: ${INK}; clip-path: ${wave(118, 0)}; animation: oh-pour 1.15s cubic-bezier(0.77, 0, 0.175, 1) var(--pour-at) forwards; }
}
@media (prefers-reduced-motion: reduce) {
  .oh-enter { animation: none; }
  .oh-pill, .oh-size button, .oh-fill, .oh-up, .oh-btn, .oh-arch img { transition: none; }
  .oh-pill:active, .oh-up:active, .oh-btn:active { transform: none; }
}
@media (max-width: 1099px) {
  .oh-wrap { grid-template-columns: minmax(0, 1fr) minmax(260px, 340px); }
  .oh-card { grid-column: 1 / -1; }
}
@media (max-width: 760px) {
  .oh-wrap { grid-template-columns: minmax(0, 1fr); padding: 92px 20px 40px; gap: 24px; min-height: 0; }
  .oh-h1 { font-size: clamp(48px, 14vw, 64px); }
  .oh-card { order: 2; }
  .oh-photo { order: 3; height: min(120vw, 480px); max-width: 340px; width: 100%; justify-self: center; }
  .oh-chip { left: 50%; right: auto; transform: translateX(-50%); width: max-content; top: auto; bottom: -18px; }
}
`;

function PourLine({ text, at }) {
  return (
    <span className="oh-line" style={{ "--pour-at": `${at}s`, "--solid-at": `${at + 1.15}s` }}>
      <span className="oh-ink">{text}</span>
      <span className="oh-pour" aria-hidden="true">{text}</span>
    </span>
  );
}

export default function OrderHero({ onPearl }) {
  const reduced = !!useReducedMotion();
  const [roleId, setRoleId] = useState("marketing");
  const [size, setSize] = useState("full");
  const [ordered, setOrdered] = useState(false);
  const [picked, setPicked] = useState(false);
  const rotRef = useRef(null);

  const idx = HERO_MENU.findIndex((m) => m.id === roleId);
  const cur = HERO_MENU[idx];
  const proofs = size === "quick" ? cur.quick : cur.full;
  const level = size === "quick" ? cur.level * 0.55 : cur.level;
  const enter = (d) => (reduced ? undefined : { animationDelay: `${d}s` });

  const pickRole = (id, i) => {
    setRoleId(id);
    setOrdered(false);
    setPicked(true);
    rotRef.current?.jumpTo(i);
  };
  const orderUp = () => { setOrdered(true); onPearl?.(); };

  return (
    <section id="hero" className="oh" aria-label="Hero section">
      <style>{CSS}</style>
      <div className="oh-wrap">
        <div className="oh-copy">
          <h1 className="oh-h1">
            <small className="oh-enter" style={enter(0)}>Hi, I'm Rasika Patel.</small>
            <PourLine text="What can I" at={0.1} />
            <PourLine text="make you?" at={0.28} />
          </h1>
          <p className="oh-sub oh-enter" style={enter(0.2)}>I build apps, then I get people to use them. Pick a role and a size.</p>

          <div className="oh-enter" style={enter(0.26)}>
            <div className="oh-label" id="oh-role-label">Role you're hiring for</div>
            <div className="oh-pills" role="group" aria-labelledby="oh-role-label">
              {HERO_MENU.map((m, i) => (
                <button key={m.id} type="button" className="oh-pill" aria-pressed={m.id === roleId} onClick={() => pickRole(m.id, i)}>{m.label}</button>
              ))}
            </div>
          </div>

          <div className="oh-enter" style={enter(0.3)}>
            <div className="oh-label" id="oh-size-label">Size</div>
            <div className="oh-size" role="group" aria-labelledby="oh-size-label">
              {[{ id: "quick", label: "Quick sip" }, { id: "full", label: "Full cup" }].map((s) => (
                <button key={s.id} type="button" aria-pressed={size === s.id} onClick={() => setSize(s.id)}>
                  {size === s.id && (
                    <motion.span layoutId="oh-thumb" className="oh-thumb" transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }} />
                  )}
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="oh-links oh-enter" style={enter(0.34)}>
            <a href="#work">See all my work</a>
            <a href="/RasikaPatelResume.pdf" target="_blank" rel="noopener noreferrer">Resume (PDF)</a>
          </div>
        </div>

        <div className="oh-photo oh-enter" style={enter(0.12)}>
          <div className="oh-arch">
            <img src="/hero-sip.webp" srcSet="/hero-sip-560.webp 560w, /hero-sip.webp 688w" sizes="(max-width: 760px) 360px, 360px"
              alt="Rasika holding a big iced matcha toward the camera against a lime wall" width="688" height="1024" fetchpriority="high" decoding="async" />
          </div>
          <div className="oh-chip" aria-hidden="true">
            <span>Now serving</span>
            <RotatingText
              ref={rotRef}
              texts={HERO_MENU.map((m) => m.drink)}
              auto={!reduced && !picked}
              rotationInterval={2600}
              splitBy="words"
              effect="slide"
              transition={{ type: "spring", damping: 30, stiffness: 400 }}
            />
          </div>
        </div>

        <div className="oh-card oh-enter" style={enter(0.38)}>
          <div className="oh-card-top">
            <div aria-live="polite">
              <div className="oh-order">Order #2027{size === "quick" ? ", quick sip" : ", full cup"}</div>
              <p className="oh-title">{cur.label} intern</p>
            </div>
            <div className="oh-cup" aria-hidden="true">
              <div className="oh-fill" style={{ background: cur.fill, transform: `scaleY(${level})` }} />
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={`${roleId}-${size}`}
              className="oh-proofs"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE } }}
              exit={reduced ? undefined : { opacity: 0, y: -4, transition: { duration: 0.12, ease: EASE } }}
            >
              {proofs.map((p) => (
                <li key={p.big}><b>{p.big}</b><span>{p.small}</span></li>
              ))}
            </motion.ul>
          </AnimatePresence>
          {!ordered ? (
            <button type="button" className="oh-up" onClick={orderUp}>Order up</button>
          ) : (
            <motion.div className="oh-ready" role="status"
              initial={reduced ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.24, ease: EASE } }}>
              <p>Your order's ready! Pick it up:</p>
              <div>
                <Link className="oh-btn oh-btn--solid" to={cur.cta.to}>{cur.cta.label}</Link>
                <a className="oh-btn" href="/RasikaPatelResume.pdf" target="_blank" rel="noopener noreferrer">Resume</a>
              </div>
            </motion.div>
          )}
          <div className="oh-foot">Summer 2027 intern. <a href="mailto:rasikap@utexas.edu" style={{ color: "inherit" }}>rasikap@utexas.edu</a></div>
        </div>
      </div>
    </section>
  );
}
