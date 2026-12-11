import { useState, useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import Mockup from "./Mockup";

/*
 * About: an order ticket on the left, proof on the right.
 *
 * Hierarchy, in the order the eye should travel:
 *   1. the lead sentence for the picked topic (one accent phrase in it)
 *   2. one large feature tile: a real image with its number set big
 *   3. two small tiles that back it up
 *   4. the ticket: quiet reference facts, with the one thing a recruiter
 *      needs (open for Summer 2027) on its tear-off stub
 * Everything sits on an 8px rhythm; radii are 28 (ticket), 20 (tiles), 12
 * (thumbnails). Every number is one already on the site.
 */

const TABS = [
  {
    id: "marketing",
    label: "Marketing",
    body: (
      <>
        I run social for the Harkey Institute at McCombs. Last summer I rebuilt ServiceNow's Speakers Bureau in New York. Before that, my Texas Momentum content hit <strong>100K+ organic views</strong>.
      </>
    ),
    feature: { to: "/projects/texas-momentum", img: "/projects/texas-momentum/cover.webp", big: "100K+", label: "organic views for Texas Momentum", cta: "See the work" },
    side: [
      { to: "/projects/harkey", img: "/projects/harkey/cover.webp", big: "Now", label: "Design and social for the Harkey Institute" },
      { to: "/work/servicenow", big: "~10", label: "directors endorsed my Speakers Bureau model at ServiceNow" },
    ],
  },
  {
    id: "product",
    label: "Product",
    body: (
      <>
        I took <Link to="/work/xplore" className="about-link">Xplore Austin</Link> from a SELL Fellowship idea to the App Store, <strong>solo, with Claude Code</strong>. I let the numbers in PostHog make the calls.
      </>
    ),
    feature: { to: "/work/xplore", img: "/projects/xplore-austin/screens/app-list.jpg", top: true, big: "700+", label: "downloads on the App Store", cta: "Read the case study" },
    side: [
      { to: "/work/xplore", img: "/projects/xplore-austin/screens/app-home.jpg", top: true, big: "100K+", label: "views on one post" },
      { to: "/work/xplore", img: "/projects/xplore-austin/screens/app-map.jpg", top: true, big: "$0", label: "spent on ads" },
    ],
  },
  {
    id: "off",
    label: "Off the clock",
    body: (
      <>
        When I'm not in Figma, I'm making playlists, trying food around Austin, or <strong>hunting for the best matcha in the city</strong>. Always happy to share my recs.
      </>
    ),
    feature: { to: "/work/xplore", img: "/projects/xplore-austin/carousel/matcha-2.webp", big: "#1", label: "Matchara, my top matcha pick", cta: "See the ranking" },
    side: [
      { to: "/work/xplore", img: "/projects/xplore-austin/carousel/matcha-1.webp", big: "Matcha", label: "I ranked the best spots in Austin" },
      { to: "/work/xplore", img: "/projects/xplore-austin/carousel/popups-1.webp", big: "Pop-ups", label: "what's on near campus" },
    ],
  },
];

const FACTS = [
  ["for", "Rasika Patel"],
  ["studying", "UT Austin, McCombs"],
  ["founder of", "Xplore Austin"],
  ["currently", "Communications at the Harkey Institute"],
  ["looking for", "Marketing, PM, communications, innovation and AI internships"],
];

const EASE = "cubic-bezier(0.23,1,0.32,1)";

const CSS = `
.about-wrap { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 40px; align-items: stretch; }

/* the ticket */
.about-label { grid-column: 1 / span 4; position: relative; display: flex; flex-direction: column; background: var(--foam); color: var(--text-light); border: 2px solid var(--text-light); border-radius: 28px; box-shadow: 6px 6px 0 var(--accent); }
.about-label dl { margin: 0; padding: 24px 24px 8px; font-family: var(--mono); flex: 1; }
.about-row { padding: 12px 0; border-bottom: 1px dashed var(--border); }
.about-row:first-child { padding-top: 0; }
.about-row:last-child { border-bottom: 0; }
.about-label dt { color: var(--text-dim); font-size: 15px; line-height: 1.4; }
.about-label dd { margin: 2px 0 0; color: var(--text-light); font-size: 15px; font-weight: 600; line-height: 1.45; }
/* tear-off stub: the perforation carries the notches */
.about-stub { position: relative; margin-top: auto; padding: 20px 24px 22px; border-top: 2px dashed var(--text-light); border-radius: 0 0 26px 26px; background: var(--accent); color: var(--bg); }
.about-stub::before, .about-stub::after { content: ""; position: absolute; top: -9px; width: 16px; height: 16px; border-radius: 50%; background: var(--bg); border: 2px solid var(--text-light); }
.about-stub::before { left: -10px; } .about-stub::after { right: -10px; }
.about-stub small { display: block; font-family: var(--mono); font-size: 15px; line-height: 1.4; opacity: .8; }
.about-stub b { display: block; margin-top: 2px; font-family: var(--display); font-weight: 800; font-size: clamp(24px, 2.4vw, 32px); line-height: 1.05; letter-spacing: -0.02em; }

/* the proof side */
.about-copy { grid-column: 5 / span 8; display: flex; flex-direction: column; min-width: 0; }
.about-chips { position: relative; display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: nowrap; }
.about-ind { position: absolute; left: 0; top: 0; height: 44px; border-radius: 999px; background: var(--text-light); transition: transform 220ms cubic-bezier(0.77,0,0.175,1), width 220ms cubic-bezier(0.77,0,0.175,1); pointer-events: none; }
.about-chip { position: relative; z-index: 1; font-family: var(--body); font-size: 16px; font-weight: 600; min-height: 44px; padding: 0 20px; border-radius: 999px; border: 1.5px solid var(--border); background: transparent; color: var(--text-mid); cursor: pointer; transition: transform 160ms ${EASE}, color 160ms ${EASE}, border-color 160ms ${EASE}; }
@media (hover: hover) and (pointer: fine) { .about-chip[aria-pressed="false"]:hover { color: var(--text-light); border-color: var(--text-mid); } }
.about-chip[aria-pressed="true"] { color: var(--bg); border-color: transparent; }
.about-chip:active { transform: scale(0.97); }
.about-chip:focus-visible, .about-link:focus-visible, .about-tile:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.about-body { font-family: var(--body); font-size: clamp(20px, 2.1vw, 26px); line-height: 1.45; letter-spacing: -0.01em; max-width: 34em; color: var(--text-mid); margin: 0; text-wrap: pretty; animation: aboutIn 220ms ${EASE}; }
.about-body strong { color: var(--text-light); font-weight: 600; }
.about-link { color: var(--accent); font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 5px; }

/* one big tile, two small ones */
.about-proof { list-style: none; margin: 32px 0 0; padding: 0; flex: 1; display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); grid-template-rows: repeat(2, minmax(0, 1fr)); gap: 16px; min-height: 304px; }
.about-proof > li { min-width: 0; animation: aboutIn 320ms ${EASE} both; }
.about-proof > li:nth-child(1) { grid-row: 1 / span 2; }
.about-proof > li:nth-child(2) { animation-delay: 50ms; }
.about-proof > li:nth-child(3) { animation-delay: 100ms; }
.about-tile { position: relative; display: flex; height: 100%; text-decoration: none; color: var(--text-light); background: var(--foam); border: 1.5px solid var(--border); border-radius: 20px; overflow: hidden; transition: transform 200ms ${EASE}, border-color 200ms ${EASE}, box-shadow 200ms ${EASE}; -webkit-tap-highlight-color: transparent; }
@media (hover: hover) and (pointer: fine) {
  .about-tile:hover { transform: translateY(-3px); border-color: var(--accent); box-shadow: 0 14px 28px -18px var(--accent-glow), 0 0 0 1px var(--accent-dim); }
  .about-tile:hover .about-shot > * { transform: scale(1.04); }
  .about-tile:hover .about-cta { background-size: 100% 2px; }
}
.about-tile:active { transform: scale(0.985); }
.about-shot { display: block; overflow: hidden; background: var(--mx-lime-soft); }
.about-shot > * { transition: transform 500ms ${EASE}; }
.about-shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.about-shot img.top { object-position: 50% 0; }
.about-shot .mk { height: 100%; }
.about-big { font-family: var(--display); font-weight: 800; line-height: 0.95; letter-spacing: -0.03em; color: var(--accent); font-variant-numeric: tabular-nums; }
.about-lab { font-family: var(--body); line-height: 1.35; color: var(--text-mid); }

/* feature: image on top, then the number set big beside its label */
.about-tile.feature { flex-direction: column; border-width: 2px; border-color: var(--text-light); box-shadow: 6px 6px 0 var(--accent); }
@media (hover: hover) and (pointer: fine) { .about-tile.feature:hover { transform: translate(-2px, -2px); border-color: var(--text-light); box-shadow: 8px 8px 0 var(--accent); } }
.about-tile.feature .about-shot { position: relative; flex: 1; min-height: 150px; border-bottom: 2px solid var(--text-light); }
.about-tile.feature .about-shot img { position: absolute; inset: 0; }
.about-tile.feature .about-cap { display: flex; align-items: center; gap: 20px; padding: 18px 24px 20px; }
.about-tile.feature .about-big { flex: none; font-size: clamp(48px, 5.2vw, 72px); }
.about-tile.feature .about-txt { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.about-tile.feature .about-lab { font-size: 17px; color: var(--text-light); }
.about-cta { align-self: flex-start; font-family: var(--body); font-size: 15px; font-weight: 700; color: var(--accent); background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat; padding-bottom: 2px; transition: background-size 300ms ${EASE}; }

/* small: thumbnail left, number right */
.about-tile.small { align-items: stretch; }
.about-tile.small .about-shot { position: relative; flex: none; width: 38%; border-right: 1.5px solid var(--border); }
.about-tile.small .about-shot img { position: absolute; inset: 0; }
.about-tile.small .about-shot .mk { position: absolute; inset: 0; }
.about-tile.small .about-cap { display: flex; flex-direction: column; justify-content: center; gap: 6px; padding: 16px 18px; min-width: 0; }
.about-tile.small .about-big { font-size: clamp(24px, 2.3vw, 32px); white-space: nowrap; }
.about-tile.small .about-lab { font-size: 15px; }

@keyframes aboutIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
@keyframes aboutFade { from { opacity: 0; } to { opacity: 1; } }

@media (max-width: 1020px) {
  .about-wrap { gap: 32px; }
  .about-label { grid-column: 1 / span 5; } .about-copy { grid-column: 6 / span 7; }
  .about-proof { grid-template-columns: minmax(0, 1fr); grid-template-rows: none; min-height: 0; }
  .about-proof > li:nth-child(1) { grid-row: auto; }
  .about-tile.feature .about-shot { min-height: 200px; }
  .about-tile.small { min-height: 104px; }
}
@media (max-width: 820px) {
  .about-wrap { gap: 28px; } .about-label, .about-copy { grid-column: 1 / -1; }
  .about-label dl { padding: 20px 20px 4px; } .about-stub { padding: 16px 20px 18px; }
  .about-chips { overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; margin-bottom: 18px; } .about-chip { scroll-snap-align: start; flex: none; }
  .about-proof { margin-top: 24px; gap: 12px; }
  .about-tile.feature .about-shot { min-height: 190px; }
  .about-tile.feature .about-cap { padding: 16px 18px 18px; gap: 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .about-body, .about-proof > li { animation: aboutFade 120ms linear both; animation-delay: 0s !important; }
  .about-chip, .about-ind, .about-tile, .about-shot > *, .about-cta { transition: none; }
  .about-tile:hover, .about-tile:active, .about-tile:hover .about-shot > * { transform: none; }
}
`;

function Shot({ item }) {
  return (
    <span className="about-shot">
      {item.img
        ? <img src={item.img} alt="" className={item.top ? "top" : undefined} loading="lazy" decoding="async" />
        : <Mockup slug={item.mock} decorative />}
    </span>
  );
}

export default function AboutLabel() {
  const [tab, setTab] = useState("marketing");
  const current = TABS.find((t) => t.id === tab);
  const btns = useRef({});
  const [ind, setInd] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const el = btns.current[tab];
    if (el) setInd({ x: el.offsetLeft, w: el.offsetWidth });
  }, [tab]);
  const f = current.feature;
  return (
    <div className="about-wrap">
      <style>{CSS}</style>
      <div className="about-label" aria-label="Name label">
        <dl>
          {FACTS.map(([k, v]) => (
            <div className="about-row" key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <p className="about-stub"><small>open for</small><b>Summer 2027</b></p>
      </div>
      <div className="about-copy">
        <div className="about-chips" role="group" aria-label="Pick a topic">
          <span className="about-ind" aria-hidden="true" style={{ width: ind.w, transform: `translateX(${ind.x}px)` }} />
          {TABS.map((t) => (
            <button key={t.id} ref={(el) => (btns.current[t.id] = el)} type="button" className="about-chip" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>{t.label}</button>
          ))}
        </div>
        <p className="about-body" key={tab} aria-live="polite">{current.body}</p>
        <ul className="about-proof" key={`proof-${tab}`} role="list">
          <li>
            <Link to={f.to} className="about-tile feature">
              <Shot item={f} />
              <span className="about-cap">
                <span className="about-big">{f.big}</span>
                <span className="about-txt">
                  <span className="about-lab">{f.label}</span>
                  <span className="about-cta">{f.cta}</span>
                </span>
              </span>
            </Link>
          </li>
          {current.side.map((p) => (
            <li key={p.label}>
              <Link to={p.to} className="about-tile small">
                {(p.img || p.mock) && <Shot item={p} />}
                <span className="about-cap">
                  <span className="about-big">{p.big}</span>
                  <span className="about-lab">{p.label}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
