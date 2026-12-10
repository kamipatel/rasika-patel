import { useState } from "react";
import { useReducedMotion } from "framer-motion";

/*
 * "The calls I made": seven tap-to-flip cards, each tagged with its source. Front = the number I saw.
 * Back = what I did about it. Every figure here is already on the site,
 * in the Xplore and ServiceNow case studies or on the project pages.
 * Each card is a real <button> (aria-pressed), so it works with a tap, a
 * click, Enter or Space. Reduced motion swaps faces with no 3D turn.
 */
const CARDS = [
  {
    id: "events",
    num: "6x",
    front: "Events got 6x the taps of weekly specials (28.6% vs 4.7%).",
    back: "So I automated the event supply. 73 events a month by hand became 222 a month with an AI pipeline.",
    tag: "Xplore",
  },
  {
    id: "format",
    num: "18x",
    front: "Same matcha ranking, two formats. 6,407 views vs 119,185.",
    back: "The full ranking goes on slide one now. That post hit 100K+ views and 3.7K+ shares, $0 in ads.",
    tag: "Xplore, Instagram",
  },
  {
    id: "carrot",
    num: "+121%",
    front: "sales after my rebrand, with 200+ repeat customers.",
    back: "I rebranded the packaging, posters and social visuals, and ran the stall at 3 farmers market locations.",
    tag: "The Cultured Carrot",
  },
  {
    id: "momentum",
    num: "100K+",
    front: "organic views on Texas Momentum content.",
    back: "I led design and marketing for 40+ student interns across two program cycles.",
    tag: "Texas Momentum",
  },
  {
    id: "return",
    num: "2.5x",
    front: "as likely to come back if new people open something on day one (20% vs 8%).",
    back: "So I rebuilt Home to lead with live deals and events starting soon.",
    tag: "Xplore",
  },
  {
    id: "servicenow",
    num: "90–95%",
    front: "of ~450 ServiceNow speaker profiles were dormant. Found in 15+ interviews.",
    back: "So I moved the Speakers Bureau from open nomination to an application. ~10 directors endorsed it.",
    tag: "ServiceNow",
  },
  {
    id: "login",
    num: "43%",
    front: "of new people left at the login wall. That was the leak.",
    back: "So I made Xplore guest-first. Browse freely, sign in only to save or review.",
    tag: "Xplore, PostHog",
  },
];

const CSS = `
.dc-grid { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 40px 0 0; }
@media (max-width: 560px) { .dc-grid { grid-template-columns: minmax(0, 1fr); } }
@media (min-width: 1100px) { .dc-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); } }
.dc-card { all: unset; box-sizing: border-box; position: relative; display: block; width: 100%; min-height: 236px; perspective: 1100px; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.dc-card:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 4px; border-radius: 26px; }
/* Two layers so the two motions never share a curve: .dc-tilt takes the 200ms hover lean, .dc-inner takes the 480ms flip. */
.dc-tilt { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform 200ms var(--mx-ease-out); }
.dc-inner { position: absolute; inset: 0; transform-style: preserve-3d; transition: transform 480ms cubic-bezier(0.34, 1.15, 0.64, 1); }
.dc-card[aria-pressed="false"] .dc-back .dc-text { visibility: hidden; transition: visibility 0s linear 240ms; }
.dc-card[aria-pressed="true"] .dc-inner { transform: rotateY(180deg); }
.dc-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 2px solid var(--mx-ink); border-radius: 26px; padding: 24px 24px 20px; display: flex; flex-direction: column; color: var(--mx-ink); }
.dc-front { background: var(--mx-foam); box-shadow: 6px 6px 0 var(--mx-leaf); }
.dc-back { background: var(--mx-ink); color: var(--mx-foam); transform: rotateY(180deg); box-shadow: 6px 6px 0 #B7D46F; }
.dc-num { font-family: var(--display); font-weight: 800; white-space: nowrap; font-size: clamp(34px, 3.2vw, 56px); line-height: 0.9; letter-spacing: -0.04em; }
.dc-text { font-family: var(--body); font-size: 17px; line-height: 1.4; margin-top: 14px; }
.dc-back .dc-text { font-size: 18px; margin-top: 0; }
.dc-foot { margin-top: auto; padding-top: 14px; display: flex; justify-content: space-between; align-items: center; gap: 8px; font-family: var(--mono); font-size: 15px; opacity: 0.8; }
.dc-flip { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; white-space: nowrap; }
.dc-flip svg { transition: transform 200ms var(--mx-ease-out); }
@media (hover: hover) and (pointer: fine) {
  .dc-card:hover .dc-tilt { transform: rotateY(-8deg) rotateX(3deg); }
  .dc-card:hover .dc-flip svg { transform: rotate(-30deg); }
}
.dc-reduced .dc-tilt, .dc-reduced .dc-inner { transition: none; transform: none !important; }
.dc-reduced .dc-back .dc-text { transition: none; }
.dc-reduced .dc-face { backface-visibility: visible; transform: none; }
.dc-reduced .dc-back { display: none; }
.dc-reduced[aria-pressed="true"] .dc-back { display: flex; }
.dc-reduced[aria-pressed="true"] .dc-front { display: none; }
`;

const Flip = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 6.5A5.5 5.5 0 0 0 3.2 4.6M3 9.5a5.5 5.5 0 0 0 9.8 1.9" /><path d="M3 2v3h3M13 14v-3h-3" />
  </svg>
);

export default function Decisions() {
  const reduced = !!useReducedMotion();
  const [open, setOpen] = useState({});
  const toggle = (id) => setOpen((o) => ({ ...o, [id]: !o[id] }));

  return (
    <div>
      <style>{CSS}</style>
      <ul className="dc-grid" role="list">
        {CARDS.map((c) => {
          const on = !!open[c.id];
          return (
            <li key={c.id}>
              <button
                type="button"
                className={`dc-card${reduced ? " dc-reduced" : ""}`}
                aria-pressed={on}
                onClick={() => toggle(c.id)}
              >
                <span className="dc-tilt"><span className="dc-inner">
                  <span className="dc-face dc-front" aria-hidden={on}>
                    <span className="dc-num">{c.num}</span>
                    <span className="dc-text">{c.front}</span>
                    <span className="dc-foot"><span>{c.tag}</span><span className="dc-flip"><Flip /> What I did</span></span>
                  </span>
                  <span className="dc-face dc-back" aria-hidden={!on}>
                    <span className="dc-text">{c.back}</span>
                    <span className="dc-foot"><span>{c.tag}</span><span className="dc-flip"><Flip /> Back</span></span>
                  </span>
                </span></span>
              </button>
            </li>
          );
        })}
      </ul>

    </div>
  );
}
