import { useState, useRef, useLayoutEffect } from "react";
import { Link } from "react-router-dom";
import Mockup from "./Mockup";

const TABS = [
  {
    id: "marketing",
    label: "Marketing",
    proof: [
      { to: "/projects/harkey", img: "/projects/harkey/card.webp", big: "Now", label: "Social for the Harkey Institute" },
      { to: "/work/servicenow", mock: "servicenow", big: "~10", label: "directors endorsed my Speakers Bureau model" },
      { to: "/projects/texas-momentum", img: "/projects/texas-momentum/card.webp", big: "150K+", label: "organic views for Texas Momentum" },
    ],
    body: (
      <>
        I run social for the Harkey Institute at McCombs. Last summer I rebuilt ServiceNow's Speakers Bureau in New York. Before that, my Texas Momentum content hit 150K+ organic views.
      </>
    ),
  },
  {
    id: "product",
    label: "Product",
    proof: [
      { to: "/work/xplore", img: "/projects/xplore-austin/screens/app-home.jpg", top: true, big: "700+", label: "downloads on the App Store" },
      { to: "/work/xplore", img: "/projects/xplore-austin/screens/app-list.jpg", top: true, big: "100K+", label: "views on one post" },
      { to: "/work/xplore", img: "/projects/xplore-austin/screens/app-map.jpg", top: true, big: "$0", label: "spent on ads" },
    ],
    body: (
      <>
        I took <Link to="/work/xplore" className="about-link">Xplore Austin</Link> from a SELL Fellowship idea to the App Store, solo, with Claude Code. I let the numbers in PostHog make the calls.
      </>
    ),
  },
  {
    id: "off",
    label: "Off the clock",
    proof: [
      { to: "/work/xplore", img: "/projects/xplore-austin/carousel/matcha-1.webp", big: "Matcha", label: "I ranked the best spots in Austin" },
      { to: "/work/xplore", img: "/projects/xplore-austin/carousel/matcha-2.webp", big: "#1", label: "Matchara, my top pick" },
      { to: "/work/xplore", img: "/projects/xplore-austin/carousel/popups-1.webp", big: "Pop-ups", label: "what's on near campus" },
    ],
    body: (
      <>
        When I'm not in Figma, I'm making playlists, trying food around Austin, or hunting for the best matcha in the city. Always happy to share my recs.
      </>
    ),
  },
];

const CSS = `
.about-wrap { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 32px; align-items: start; }
.about-label { grid-column: 1 / span 5; position: relative; background: var(--foam); color: var(--text-light); border: 2px solid var(--text-light); border-radius: 28px; padding: 28px 28px 24px; box-shadow: 6px 6px 0 var(--accent); }
.about-label::before, .about-label::after { content: ""; position: absolute; top: 50%; width: 14px; height: 14px; border-radius: 50%; background: var(--bg); border: 2px solid var(--text-light); }
.about-label::before { left: -8px; } .about-label::after { right: -8px; }
.about-label dl { margin: 0; font-family: var(--mono); font-size: 14px; line-height: 1.5; }
.about-label dt { color: var(--text-dim); font-size: 12px; margin-top: 14px; }
.about-label dd { margin: 2px 0 0; color: var(--text-light); font-weight: 600; }
.about-copy { grid-column: 6 / span 7; }
.about-chips { position: relative; display: flex; gap: 10px; margin-bottom: 20px; flex-wrap: nowrap; }
.about-ind { position: absolute; left: 0; top: 0; height: 44px; border-radius: 999px; background: var(--text-light); transition: transform 220ms cubic-bezier(0.77,0,0.175,1), width 220ms cubic-bezier(0.77,0,0.175,1); pointer-events: none; }
.about-chip { position: relative; z-index: 1; font-family: var(--body); font-size: 16px; font-weight: 600; min-height: 44px; padding: 0 20px; border-radius: 999px; border: 1.5px solid var(--text-light); background: transparent; color: var(--text-light); cursor: pointer; transition: transform 160ms cubic-bezier(0.23,1,0.32,1), background-color 160ms cubic-bezier(0.23,1,0.32,1); }
.about-chip[aria-pressed="true"] { color: var(--bg); }
.about-chip:active { transform: scale(0.97); }
.about-chip:focus-visible, .about-link:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.about-body { font-family: var(--body); font-size: clamp(18px, 2vw, 21px); line-height: 1.6; max-width: 58ch; color: var(--text-light); margin: 0; animation: aboutIn 200ms cubic-bezier(0.23,1,0.32,1); }
.about-proof { list-style: none; margin: 26px 0 0; padding: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; animation: aboutIn 240ms cubic-bezier(0.23,1,0.32,1); }
.about-tile { display: flex; flex-direction: column; height: 100%; text-decoration: none; color: var(--text-light); background: var(--foam); border: 1.5px solid var(--text-light); border-radius: 20px; overflow: hidden; box-shadow: 4px 4px 0 var(--accent); transition: transform 160ms cubic-bezier(0.23,1,0.32,1), box-shadow 160ms cubic-bezier(0.23,1,0.32,1); -webkit-tap-highlight-color: transparent; }
@media (hover: hover) and (pointer: fine) { .about-tile:hover { transform: translate(-2px, -2px); box-shadow: 6px 6px 0 var(--accent); } }
.about-tile:active { transform: translate(2px, 2px); box-shadow: 1px 1px 0 var(--accent); }
.about-tile:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.about-shot { display: block; aspect-ratio: 4 / 3; overflow: hidden; background: var(--mx-lime-soft); border-bottom: 1.5px solid var(--text-light); }
.about-shot img { display: block; width: 100%; height: 100%; object-fit: cover; }
.about-shot img.top { object-position: 50% 0; }
.about-shot .mk { height: 100%; }
.about-shot .mk-search, .about-shot .mk-fan { transform: scale(.8); }
.about-cap { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px 14px; }
.about-big { font-family: var(--display); font-weight: 800; font-size: clamp(22px, 2.3vw, 30px); line-height: 1; letter-spacing: -0.02em; color: var(--accent); font-variant-numeric: tabular-nums; }
.about-lab { font-family: var(--body); font-size: 15px; line-height: 1.35; color: var(--text-mid); }
.about-link { color: var(--accent); font-weight: 700; text-decoration: underline; text-underline-offset: 4px; }
@keyframes aboutIn { from { opacity: 0; filter: blur(2px); transform: translateY(4px); } to { opacity: 1; filter: blur(0); transform: none; } }
@media (max-width: 820px) {
  .about-wrap { gap: 28px; } .about-label, .about-copy { grid-column: 1 / -1; } .about-label { padding: 20px; }
  .about-proof { grid-template-columns: minmax(0, 1fr); }
  .about-tile { flex-direction: row; align-items: stretch; }
  .about-shot { position: relative; flex: none; width: 38%; aspect-ratio: auto; min-height: 96px; border-bottom: 0; border-right: 1.5px solid var(--text-light); }
  .about-shot img { position: absolute; inset: 0; }
  .about-cap { justify-content: center; }
  .about-chips { overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 6px; } .about-chip { scroll-snap-align: start; flex: none; }
}
@media (prefers-reduced-motion: reduce) { .about-body, .about-proof { animation: aboutFade 120ms linear; } .about-chip, .about-ind, .about-tile { transition: none; } .about-tile:hover, .about-tile:active { transform: none; } }
@keyframes aboutFade { from { opacity: 0; } to { opacity: 1; } }
`;

export default function AboutLabel() {
  const [tab, setTab] = useState("marketing");
  const current = TABS.find((t) => t.id === tab);
  const btns = useRef({});
  const [ind, setInd] = useState({ x: 0, w: 0 });
  useLayoutEffect(() => {
    const el = btns.current[tab];
    if (el) setInd({ x: el.offsetLeft, w: el.offsetWidth });
  }, [tab]);
  return (
    <div className="about-wrap">
      <style>{CSS}</style>
      <div className="about-label" aria-label="Name label">
        <dl>
          <dt>for</dt><dd>Rasika Patel</dd>
          <dt>studying</dt><dd>UT Austin, McCombs</dd>
          <dt>founder of</dt><dd>Xplore Austin</dd>
          <dt>currently</dt><dd>Communications at the Harkey Institute</dd>
          <dt>looking for</dt><dd>Marketing, PM, communications, innovation and AI internships</dd>
          <dt>when</dt><dd>Summer 2027</dd>
        </dl>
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
          {current.proof.map((p) => (
            <li key={p.label}>
              <Link to={p.to} className="about-tile">
                <span className="about-shot">
                  {p.img
                    ? <img src={p.img} alt="" className={p.top ? "top" : undefined} loading="lazy" decoding="async" />
                    : <Mockup slug={p.mock} decorative />}
                </span>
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
