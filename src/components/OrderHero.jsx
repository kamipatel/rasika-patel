import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import RotatingText from "./bits/RotatingText";
import { HERO_MENU } from "../data/heroMenu";
import { HERO_CASES } from "../data/heroCases";
import CasePreview from "./CasePreview";

/*
 * Home hero, "build your order" (canvas option 7b).
 * The visitor picks the role they're hiring for and a size; the order card
 * pours the matching proof. "Order up" hands over the right case study and
 * drops a pearl into the pinned cup. The drawn cup is the main visual.
 *
 * Motion (Emil Kowalski's rules): one orchestrated moment, the headline
 * pour on first load. Everything else is short ease-out feedback: 160ms
 * presses, a 200ms proof swap, a spring-driven size thumb that can be
 * interrupted, a 520ms cup fill on transform only. The "Now serving" chip
 * under the cup names the drink for the role you picked; React Bits RotatingText slides
 * the new name in, so the chip and the order card always agree.
 * Reduced motion: solid headline, no rotation, no transitions.
 * Keyboard: every control is a real button with aria-pressed; the order
 * card announces changes politely.
 */

const INK = "#17301F";
/* Rasika's full-body cutout (transparent webp), same height as the cup. Set once the photo is made. */
const HERO_ME = "/hero-sip.webp";
const HERO_ME_SRCSET = "/hero-sip-560.webp 560w, /hero-sip.webp 900w";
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
@keyframes oh-solid { to { color: var(--mx-ink); -webkit-text-stroke-width: 0; } }
@keyframes oh-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.oh { position: relative; z-index: 11; background: var(--mx-lime); color: var(--mx-ink); font-family: var(--body); overflow: hidden; }
.oh-wrap { box-sizing: border-box; max-width: 1400px; margin: 0 auto; min-height: min(100dvh, 880px); padding: 104px clamp(24px, 4.5vw, 64px) 56px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(340px, 400px) minmax(300px, 340px); gap: clamp(28px, 3vw, 44px); align-items: center; }
.oh-copy { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.oh-hi { margin: 0; font-size: 20px; font-weight: 600; }
.oh-h1 { margin: 0; font-family: var(--display); font-weight: 800; font-size: clamp(52px, 5.2vw, 80px); line-height: 0.94; letter-spacing: -0.045em; }
.oh-h1 small { display: block; font-family: var(--body); font-weight: 600; font-size: 20px; letter-spacing: 0; line-height: 1.3; margin-bottom: 14px; }
.oh-line { position: relative; display: block; }
.oh-ink { color: var(--mx-ink); }
.oh-pour { display: none; }
.oh-sub { margin: 0; font-size: 20px; line-height: 1.4; max-width: 30ch; }
.oh-label { font-size: 14px; font-weight: 700; margin-bottom: 8px; }
.oh-pills { display: flex; flex-wrap: wrap; gap: 8px; }
.oh-pill { font: 700 16px var(--body); min-height: 46px; padding: 0 18px; border-radius: 999px; border: 2px solid var(--mx-ink); background: var(--mx-foam); color: var(--mx-ink); cursor: pointer; -webkit-tap-highlight-color: transparent; transition: background-color 160ms var(--mx-ease-out), color 160ms var(--mx-ease-out), transform 160ms var(--mx-ease-out); }
.oh-pill[aria-pressed="true"] { background: var(--mx-ink); color: var(--mx-lime); }
.oh-pill:active { transform: scale(0.97); }
@media (hover: hover) and (pointer: fine) { .oh-pill[aria-pressed="false"]:hover { background: var(--mx-lime-soft); } }
/* marketing and product lead; the other three are a quieter second row */
.oh-pills::after { content: ""; order: 1; flex-basis: 100%; height: 0; }
.oh-pill--also { order: 2; font-size: 14px; min-height: 44px; padding: 0 14px; border-width: 1.5px; background: transparent; }
.oh-nums { display: none; }
.oh-size { position: relative; display: inline-flex; border: 2px solid var(--mx-ink); border-radius: 999px; padding: 4px; background: var(--mx-foam); }
.oh-size button { position: relative; z-index: 1; font: 700 15px var(--body); min-height: 40px; padding: 0 18px; border: 0; border-radius: 999px; background: transparent; color: var(--mx-ink); cursor: pointer; transition: color 160ms var(--mx-ease-out); }
.oh-size button[aria-pressed="true"] { color: var(--mx-lime); }
.oh-thumb { position: absolute; inset: 0; z-index: -1; border-radius: 999px; background: var(--mx-ink); }
.oh-proof-link { color: var(--mx-ink); font-weight: 700; text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 3px; white-space: nowrap; }
.oh-proof-link:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 2px; border-radius: 4px; }
.oh-links { display: flex; flex-wrap: wrap; gap: 6px 20px; font-size: 16px; font-weight: 600; }
.oh-links a { color: var(--mx-ink); text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; padding: 10px 0; }
/* The drawn cup is the hero's main element (canvas option 7). Its matcha
   rises to the role's level on transform only; the straw bends toward the
   slot where Rasika's full-body photo goes (HERO_ME, same height as the cup). */
.oh-scene { position: relative; height: clamp(440px, 58vh, 560px); display: flex; align-items: flex-end; justify-content: center; gap: 0; padding-bottom: 44px; box-sizing: border-box; }
.oh-glass-wrap { position: relative; height: 100%; width: clamp(190px, 15vw, 236px); flex: none; }
.oh-straw { position: absolute; left: 58%; top: -78px; width: 16px; height: 150px; border: 3px solid var(--mx-ink); border-radius: 9px; background: #E8EED0; transform: rotate(9deg); transform-origin: bottom center; z-index: 0; }
.oh-glass { position: absolute; inset: 0; border: 4px solid var(--mx-ink); border-top-width: 0; border-radius: 6px 6px 52px 52px; overflow: hidden; background: rgba(251,253,244,.55); z-index: 1; }
.oh-matcha { position: absolute; inset: 0; transform-origin: bottom; transition: transform 620ms var(--mx-ease-out), background-color 300ms ease; }
.oh-milk { position: absolute; left: 0; right: 0; bottom: 0; height: 34%; background: rgba(251,253,244,.72); }
.oh-ice { position: absolute; width: 34px; height: 30px; border: 2px solid rgba(23,48,31,.35); border-radius: 8px; background: rgba(251,253,244,.35); }
.oh-drink { position: absolute; z-index: 2; left: 50%; bottom: -44px; transform: translateX(-50%); display: flex; gap: 0.25em; white-space: nowrap; font-family: var(--display); font-weight: 800; font-size: 24px; }
.oh-drink .text-rotate { display: inline-flex; flex-wrap: nowrap; white-space: nowrap; overflow: hidden; }
/* She leans in and sips from the drawn cup. Her photo had
   a real glass in front of her; that glass is cut out of the image and the
   drawn cup stands in exactly the same spot, so it covers the cut. All
   positions are percentages of the photo (1542 x 2240). */
.oh-shot { position: relative; height: 100%; aspect-ratio: 1542 / 2240; flex: none; --oh-shadow: rgba(23,48,31,0.34); }
html.poured .oh-shot, .pour-dark .oh-shot { --oh-shadow: rgba(0,0,0,0.6); }
.oh-me { position: absolute; inset: 0; display: block; width: 100%; height: 100%; z-index: 1; pointer-events: none; }
/* soft contact shadows, so she and the cup rest on one surface */
.oh-ground { position: absolute; pointer-events: none; border-radius: 50%; background: radial-gradient(ellipse at center, var(--oh-shadow) 0%, transparent 68%); }
.oh-ground.me { left: 30%; right: -6%; top: 85.5%; height: 13%; z-index: 0; }
.oh-ground.cup { left: -9%; width: 71%; top: 93.5%; height: 13%; z-index: 1; }
.oh-shot .oh-glass-wrap { position: absolute; left: 0; top: 43.7%; width: 53.05%; height: auto; bottom: 0; z-index: 2; }
/* opaque here: the same color the see-through glass makes over the hero, so nothing behind it shows */
.oh-shot .oh-glass { background: color-mix(in srgb, var(--mx-foam) 55%, var(--mx-lime)); border-radius: 6px 6px 40px 40px; }
.oh-shot .oh-drink { left: 26.5%; }
.oh-scene.has-me { --oh-sh: clamp(480px, 66vh, 640px); --oh-gap: clamp(28px, 3vw, 44px); justify-content: flex-end; align-self: end; height: var(--oh-sh); }
/* her photo is cropped at the right shoulder: it slides under the stats card, which covers the cut */
.oh-scene.has-me .oh-shot { margin-right: calc(-1 * var(--oh-gap) - 16px); }
.oh-wrap:has(.has-me) > .oh-card { position: relative; z-index: 3; align-self: end; margin-bottom: calc(44px + (var(--oh-sh, 560px) - 44px) * 0.08 - 22px); }
/* copy stays compact, the photo sits close to it, and the stats card takes the rest of the row */
.oh-wrap:has(.has-me) { --oh-sh: clamp(480px, 66vh, 640px); grid-template-columns: minmax(300px, clamp(360px, 26vw, 450px)) minmax(250px, 296px) minmax(340px, 1fr); }
.oh-card { background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 22px; box-shadow: 6px 6px 0 var(--mx-leaf); padding: 22px 24px; display: flex; flex-direction: column; gap: 12px; }
.oh-card-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.oh-order { font-size: 14px; font-weight: 600; }
.oh-title { font-family: var(--display); font-weight: 800; font-size: 30px; line-height: 1.05; letter-spacing: -0.02em; margin: 2px 0 0; }
.oh-cup { position: relative; width: 46px; height: 64px; border: 3px solid var(--mx-ink); border-top-width: 0; border-radius: 3px 3px 14px 14px; overflow: hidden; flex: none; }
.oh-fill { position: absolute; inset: 0; transform-origin: bottom; transition: transform 520ms var(--mx-ease-out), background-color 300ms ease; }
.oh-proofs { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.oh-proofs li { border-top: 1.5px dashed rgba(23,48,31,.4); padding-top: 10px; }
.oh-proofs b { display: block; font-family: var(--display); font-weight: 800; font-size: 23px; line-height: 1.05; }
.oh-proofs b { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
.oh-tag { font: 500 15px/1 var(--mono); font-style: normal; letter-spacing: 0; padding: 5px 9px; border-radius: 999px; border: 1.5px solid rgb(23 48 31 / 0.55); white-space: nowrap; }
html.poured .oh-tag, .pour-dark .oh-tag { border-color: rgb(238 242 222 / 0.55); }
.oh-specials { margin: 0; font: 700 15px/1.2 var(--mono); }
.oh-proofs span { display: block; font-size: 15px; line-height: 1.4; margin-top: 3px; }
/* Full cup: the case behind the numbers, one tap from a preview. */
.oh-case { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 10px 12px; border: 2px solid var(--mx-ink); border-radius: 14px; background: #fff; color: var(--mx-ink); font: inherit; cursor: pointer; transition: transform var(--mx-t-hover) var(--mx-ease-out), box-shadow var(--mx-t-hover) var(--mx-ease-out); }
@media (hover: hover) and (pointer: fine) { .oh-case:hover { transform: translateY(-2px); box-shadow: 0 3px 0 var(--mx-leaf); } }
.oh-case:active { transform: scale(0.98); }
.oh-case:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 3px; }
.oh-case span.oh-case-role { display: block; font-size: 15px; margin-top: 2px; }
.oh-case-thumb { flex: none; width: 44px; height: 44px; border-radius: 10px; border: 1.5px solid var(--mx-ink); object-fit: cover; object-position: top; background: var(--mx-lime-soft); }
.oh-case small { display: block; font-size: 15px; opacity: .75; }
.oh-case strong { display: block; font-family: var(--display); font-weight: 800; font-size: 17px; line-height: 1.15; }
.oh-up { min-height: 52px; border-radius: 999px; border: 0; background: var(--mx-ink); color: var(--mx-lime); font: 700 17px var(--body); cursor: pointer; transition: transform 160ms var(--mx-ease-out); }
.oh-up:active { transform: scale(0.97); }
.oh-up2 { display: flex; gap: 8px; }
.oh-up2 .oh-up { flex: 1 1 auto; }
.oh-up2 .oh-btn { min-height: 52px; }
.oh-ready { background: var(--mx-lime); border: 2px solid var(--mx-ink); border-radius: 16px; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; transform-origin: top center; }
.oh-ready p { margin: 0; font-weight: 700; font-size: 16px; }
.oh-ready div { display: flex; gap: 8px; flex-wrap: wrap; }
.oh-btn { display: inline-flex; align-items: center; min-height: 44px; padding: 0 16px; border-radius: 999px; font-weight: 700; font-size: 15px; text-decoration: none; color: var(--mx-ink); border: 2px solid var(--mx-ink); transition: transform 160ms var(--mx-ease-out); }
.oh-btn--solid { background: var(--mx-ink); color: var(--mx-lime); }
.oh-btn:active { transform: scale(0.97); }
.oh-foot { font-size: 14px; }
.oh-pill:focus-visible, .oh-size button:focus-visible, .oh-up:focus-visible, .oh-up2:focus-visible, .oh-btn:focus-visible, .oh-links a:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 3px; }
.oh-enter { animation: oh-in 0.45s var(--mx-ease-out) both; }
@media (prefers-reduced-motion: no-preference) {
  .oh-ink { color: transparent; -webkit-text-stroke: 1.5px var(--mx-ink); animation: oh-solid 0s linear var(--solid-at) forwards; }
  .oh-pour { display: block; position: absolute; inset: 0; color: var(--mx-ink); clip-path: ${wave(118, 0)}; animation: oh-pour 1.15s cubic-bezier(0.77, 0, 0.175, 1) var(--pour-at) forwards; }
}
@media (prefers-reduced-motion: reduce) {
  .oh-enter { animation: none; }
  .oh-pill, .oh-size button, .oh-fill, .oh-matcha, .oh-up, .oh-btn, .oh-case { transition: none; }
  .oh-case:hover, .oh-case:active { transform: none; }
  .oh-pill:active, .oh-up:active, .oh-btn:active { transform: none; }
}
@media (max-width: 1099px) {
  .oh-wrap { grid-template-columns: minmax(0, 1fr) minmax(260px, 340px); }
  .oh-card { grid-column: 1 / -1; }
  .oh-wrap:has(.has-me) { grid-template-columns: minmax(0, 1fr) minmax(260px, 340px); }
  /* the card sits below here, so the cropped edge runs off the right side of the screen instead */
  .oh-wrap:has(.has-me) > .oh-card { align-self: auto; margin-bottom: 0; }
  .oh-scene.has-me { align-self: center; }
  .oh-scene.has-me .oh-shot { margin-right: calc(-1 * clamp(24px, 4.5vw, 64px)); }
}
@media (max-width: 760px) {
  .oh-wrap { grid-template-columns: minmax(0, 1fr); padding: 92px 20px 40px; gap: 24px; min-height: 0; }
  .oh-wrap:has(.has-me) { grid-template-columns: minmax(0, 1fr); }
  .oh-h1 { font-size: clamp(48px, 14vw, 64px); }
  .oh-card { order: 2; }
  .oh-scene { order: 3; height: min(96vw, 400px); margin-top: 60px; }
  .oh-scene.has-me { height: min(112vw, 470px); margin-top: 28px; }
  .oh-scene.has-me .oh-shot { margin-right: -20px; }
  .oh-scene:not(.has-me) .oh-glass-wrap { width: min(42vw, 170px); }
  .oh-scene { --oh-h: calc(min(96vw, 400px) - 44px); }
  /* phone: her photo and three numbers sit right under the headline, inside the first screen */
  .oh-wrap { gap: 18px; }
  .oh-copy { display: contents; }
  .oh-h1 { order: 0; }
  .oh-scene.has-me { order: 1; height: 232px; margin-top: 0; padding-bottom: 0; justify-content: space-between; align-items: flex-end; }
  .oh-scene.has-me .oh-drink { display: none; }
  .oh-nums { display: flex; flex-direction: column; justify-content: center; gap: 10px; align-self: center; list-style: none; margin: 0; padding: 0; min-width: 0; }
  .oh-nums b { display: block; font-family: var(--display); font-weight: 800; font-size: 30px; line-height: 1; letter-spacing: -0.03em; }
  .oh-nums span { display: block; font-size: 14px; line-height: 1.3; margin-top: 2px; }
  .oh-sub { order: 2; font-size: 18px; max-width: none; }
  .oh-copy > .oh-links { order: 3; margin-top: -4px; }
  .oh-copy > div { order: 4; }
  .oh-card { order: 5; }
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
  const [preview, setPreview] = useState(false);
  const closePreview = useCallback(() => setPreview(false), []);
  const rotRef = useRef(null);

  const idx = HERO_MENU.findIndex((m) => m.id === roleId);
  const cur = HERO_MENU[idx];
  const proofs = size === "quick" ? cur.quick : cur.full;
  const kase = HERO_CASES[roleId];
  const level = size === "quick" ? cur.level * 0.55 : cur.level;
  const enter = (d) => (reduced ? undefined : { animationDelay: `${d}s` });

  const pickRole = (id, i) => {
    setRoleId(id);
    setOrdered(false);
    rotRef.current?.jumpTo(i);
  };
  const orderUp = () => { setOrdered(true); onPearl?.(); };

  return (
    <section id="hero" className="oh" aria-label="Hero section">
      <style>{CSS}</style>
      <div className="oh-wrap">
        <div className="oh-copy">
          <h1 className="oh-h1">
            <small className="oh-enter" style={enter(0)}>Hi, I’m Rasika Patel, a marketing junior at UT Austin.</small>
            <PourLine text="What can I" at={0.1} />
            <PourLine text="make you?" at={0.28} />
          </h1>
          <p className="oh-sub oh-enter" style={enter(0.2)}>I build apps, then I get people to use them. Looking for a summer 2027 internship.</p>

          {/* Plain next steps, before any controls: a recruiter should not have
              to configure the page to find the work or the résumé. */}
          <div className="oh-links oh-enter" style={enter(0.22)}>
            <a href="#work">Selected work</a>
            <Link to="/resume">Résumé</Link>
          </div>

          <div className="oh-enter" style={enter(0.26)}>
            <div className="oh-label" id="oh-role-label">Role you're hiring for</div>
            <div className="oh-pills" role="group" aria-labelledby="oh-role-label">
              {HERO_MENU.map((m, i) => (
                <button key={m.id} type="button" className={`oh-pill${i > 1 ? " oh-pill--also" : ""}`} aria-pressed={m.id === roleId} onClick={() => pickRole(m.id, i)}>{m.label}</button>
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

        </div>

        <div className={`oh-scene oh-enter${HERO_ME ? " has-me" : ""}`} style={enter(0.12)}>
          {(() => {
            const cup = (
              <div className="oh-glass-wrap" aria-hidden="true">
                {!HERO_ME && <div className="oh-straw" />}
                <div className="oh-glass">
                  <div className="oh-matcha" style={{ background: cur.fill, transform: `scaleY(${level})` }} />
                  <div className="oh-milk" />
                  <span className="oh-ice" style={{ left: "18%", top: "22%" }} />
                  <span className="oh-ice" style={{ left: "52%", top: "30%", transform: "rotate(14deg)" }} />
                  <span className="oh-ice" style={{ left: "30%", top: "44%", transform: "rotate(-10deg)" }} />
                </div>
              </div>
            );
            const drink = (
              <div className="oh-drink" aria-hidden="true">
                <RotatingText
                  ref={rotRef}
                  texts={HERO_MENU.map((m) => m.drink.replace(/^an? /, "").replace(/^./, (c) => c.toUpperCase()))}
                  auto={false}
                  splitBy="words"
                  effect="slide"
                  transition={{ type: "spring", damping: 30, stiffness: 400 }}
                />
              </div>
            );
            if (!HERO_ME) return <div style={{ position: "relative", height: "100%" }}>{cup}{drink}</div>;
            return (
              <>
              <ul className="oh-nums" role="list">
                <li><b>700+</b><span>App Store downloads</span></li>
                <li><b>200K+</b><span>organic views</span></li>
                <li><b>$0</b><span>spent on ads</span></li>
              </ul>
              <div className="oh-shot">
                <span className="oh-ground me" aria-hidden="true" />
                <img className="oh-me" src={HERO_ME} srcSet={HERO_ME_SRCSET} sizes="(max-width: 760px) 250px, 360px" width="900" height="1307" alt="Rasika in a black blazer, leaning in and sipping the matcha through a straw, looking at the camera" />
                <span className="oh-ground cup" aria-hidden="true" />
                {cup}
                {drink}
              </div>
              </>
            );
          })()}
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
          {size === "full" && cur.specials && <p className="oh-specials">{cur.specials}</p>}
          {size === "full" && kase && !cur.specials && (
            <button type="button" className="oh-case" aria-haspopup="dialog" onClick={() => setPreview(true)}>
              {kase.media && <img className="oh-case-thumb" src={kase.media.src} alt="" width="44" height="44" loading="lazy" decoding="async" />}
              <span>
                <small>Featured case</small>
                <strong>{kase.title}</strong>
                <span className="oh-case-role">{kase.role}{kase.when ? `, ${kase.when}` : ""}</span>
              </span>
            </button>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul
              key={`${roleId}-${size}`}
              className="oh-proofs"
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE } }}
              exit={reduced ? undefined : { opacity: 0, y: -4, transition: { duration: 0.12, ease: EASE } }}
            >
              {proofs.map((p) => (
                <li key={p.big}><b>{p.big}{p.tag && <em className="oh-tag">{p.tag}</em>}</b><span>{p.small}{p.to && <>{" "}<Link to={p.to} className="oh-proof-link clickable">See the case</Link></>}</span></li>
              ))}
            </motion.ul>
          </AnimatePresence>
          {size === "full" && kase ? (
            <div className="oh-up2">
              <button type="button" className="oh-up" aria-haspopup="dialog" onClick={() => { setPreview(true); onPearl?.(); }}>{cur.previewLabel ?? "Preview the case"}</button>
              <a className="oh-btn" href="/RasikaPatelResume.pdf" target="_blank" rel="noopener noreferrer">Resume</a>
            </div>
          ) : !ordered ? (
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
          <CasePreview open={preview} onClose={closePreview} data={kase} roleLabel={cur.label} />
          <div className="oh-foot">Summer 2027 intern. <a href="mailto:rasikap@utexas.edu" style={{ color: "inherit" }}>rasikap@utexas.edu</a></div>
        </div>
      </div>
    </section>
  );
}
