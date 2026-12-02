import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useSpring, useReducedMotion } from "framer-motion";
import Mockup from "./Mockup";
import Testimonials from "./Testimonials";
import { shots } from "../data/shots";

/*
 * "The menu": three deep dives get big tilting cards, everything else gets a
 * smaller card with its own cover (shots.js `card`, made from the project's
 * own images). Harkey, the current role, spans two columns on desktop so the
 * grid fills evenly (2+1+1, then 4). Every card is a plain link, so Tab,
 * Enter, middle-click and screen readers all work. Reduced motion: no tilt,
 * no lift.
 */

const FEATURED = [
  { slug: "xplore-austin", kicker: "Founder: product, design, growth", result: "700+ downloads. 100K+ views on one post. $0 in ads.", cta: "Read the case study" },
  { slug: "servicenow", kicker: "Marketing intern in New York", result: "Open nomination became an application. ~10 directors endorsed it.", cta: "Read the case study" },
  { slug: "foundry", kicker: "My web design business", result: "2 client sites live: Mithas and Kake N Kream.", cta: "See the sites" },
];

/* One line per project in my words. Every number is already on the site. */
const ROW_COPY = {
  harkey: "Social, the content calendar and Claude analytics workflows.",
  "texas-momentum": "Design and marketing for 40+ interns. 150K+ views.",
  "sell-fellowship": "I mentor fellows through build and launch.",
  "center-for-integrated-design": "Event assets in Figma and Canva. Registration up ~35%.",
  "texas-convergent": "UX for two clients. Saved $9,000 per drill test.",
  ama: "SEO for Baya Systems. Organic traffic up 40%.",
  "cultured-carrot": "Rebranded a market stall. Sales up 121%, 200+ repeat customers.",
};

const CSS = `
.wm { padding: 0 var(--mx-gutter); max-width: var(--mx-max); margin: 0 auto; }
.wm-feat { display: grid; grid-template-columns: 1fr 1fr; gap: 22px; }
.wm-feat > li:first-child { grid-column: span 2; }
.wm-feat > li:first-child .wm-card { flex-direction: row; }
.wm-feat > li:first-child .wm-card .mk { width: 54%; flex: none; border-bottom: 0; border-right: 2px solid var(--mx-ink); }
.wm-feat > li:first-child .wm-body { justify-content: center; padding: 28px 30px; }
.wm-feat > li:first-child .wm-title { font-size: clamp(36px, 4.4vw, 56px); }
.wm-feat > li:first-child .wm-cta { margin-top: 10px; }
.wm-card { position: relative; display: flex; flex-direction: column; height: 100%; text-decoration: none; color: var(--mx-ink); background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 28px; overflow: hidden; box-shadow: 6px 6px 0 var(--mx-leaf); transform-style: preserve-3d; will-change: transform; }
.wm-card:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 4px; }
.wm-card .mk { border-bottom: 2px solid var(--mx-ink); }
.wm-glare { position: absolute; inset: 0; pointer-events: none; background: radial-gradient(420px circle at var(--gx, 50%) var(--gy, 0%), rgba(255,255,255,.35), transparent 60%); opacity: 0; transition: opacity 200ms ease; z-index: 3; }
.wm-card:hover .wm-glare { opacity: 1; }
.wm-body { padding: 20px 22px 22px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.wm-kicker { font-family: var(--body); font-size: 15px; line-height: 1.4; opacity: .8; }
.wm-title { font-family: var(--display); font-weight: 800; font-size: clamp(28px, 3.2vw, 40px); line-height: 1; letter-spacing: -0.03em; margin: 0; }
.wm-result { font-family: var(--body); font-size: 18px; line-height: 1.4; margin: 0; }
.wm-cta { margin-top: auto; padding-top: 8px; font-family: var(--mono); font-size: 14px; font-weight: 700; display: inline-flex; align-items: center; gap: 8px; }
.wm-cta span { transition: transform 200ms var(--mx-ease-out); }
.wm-card:hover .wm-cta span { transform: translateX(5px); }
.wm-more { margin-top: 56px; }
.wm-more h3 { font-family: var(--display); font-weight: 800; font-size: clamp(24px, 2.6vw, 32px); letter-spacing: -0.02em; margin: 0 0 8px; color: var(--mx-ink); }
.wc-grid { list-style: none; margin: 20px 0 0; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 20px; }
.wc-grid > li.wc-wide { grid-column: span 2; }
.wc-card { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; overflow: hidden; text-decoration: none; color: var(--mx-ink); background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 22px; box-shadow: 5px 5px 0 var(--mx-leaf); transition: transform var(--mx-t-press) var(--mx-ease-out), box-shadow var(--mx-t-press) var(--mx-ease-out); -webkit-tap-highlight-color: transparent; }
.wc-card:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 4px; }
@media (hover: hover) and (pointer: fine) { .wc-card:hover { transform: translate(-2px, -2px); box-shadow: 7px 7px 0 var(--mx-leaf); } }
.wc-card:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--mx-leaf); }
.wc-cover { display: block; flex: none; aspect-ratio: 16 / 10; border-bottom: 2px solid var(--mx-ink); overflow: hidden; background: var(--mx-lime-soft); }
.wc-cover img { display: block; width: 100%; height: 100%; object-fit: cover; }
.wc-cover .mk { height: 100%; }
.wc-cover .mk-search { gap: 8px; transform: scale(.84); }
.wc-cover .mk-miss { display: none; }
.wc-wide .wc-cover { aspect-ratio: auto; height: 0; padding-bottom: calc((100% - 24px) * 5 / 16 - 2px); position: relative; }
.wc-wide .wc-cover > * { position: absolute; inset: 0; }
.wc-body { display: flex; flex-direction: column; gap: 6px; padding: 16px 18px 18px; flex: 1; }
.wc-title { font-family: var(--display); font-weight: 800; font-size: clamp(20px, 1.7vw, 24px); line-height: 1.1; letter-spacing: -0.02em; margin: 0; }
.wc-role { font-family: var(--body); font-size: 15px; line-height: 1.35; opacity: .8; }
.wc-line { font-family: var(--body); font-size: 16px; line-height: 1.4; margin: 4px 0 0; }
.wc-when { margin-top: auto; padding-top: 8px; font-family: var(--body); font-size: 14px; opacity: .7; }
/* Two columns: shorter 2:1 covers keep these clearly smaller than the big cards. */
@media (max-width: 1099px) {
  .wc-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .wc-cover { aspect-ratio: 2 / 1; }
  .wc-wide .wc-cover { padding-bottom: calc((100% - 24px) / 4 - 2px); }
}
@media (max-width: 560px) {
  .wc-grid { grid-template-columns: minmax(0, 1fr); }
  .wc-grid > li.wc-wide { grid-column: auto; }
  .wc-cover { aspect-ratio: 16 / 10; }
  .wc-wide .wc-cover { aspect-ratio: 16 / 10; height: auto; padding-bottom: 0; }
  .wc-wide .wc-cover > * { position: static; }
}
@media (prefers-reduced-motion: reduce) { .wc-card { transition: none; } .wc-card:hover, .wc-card:active { transform: none; } }
@media (max-width: 860px) {
  .wm-feat { grid-template-columns: minmax(0, 1fr); }
  .wm-feat > li:first-child { grid-column: auto; }
  .wm-feat > li:first-child .wm-card { flex-direction: column; }
  .wm-feat > li:first-child .wm-card .mk { width: 100%; border-right: 0; border-bottom: 2px solid var(--mx-ink); }
}
`;

function FeatureCard({ project, item, reduced, eager }) {
  const ref = useRef(null);
  const rx = useSpring(0, { stiffness: 220, damping: 22 });
  const ry = useSpring(0, { stiffness: 220, damping: 22 });
  const onMove = (e) => {
    if (reduced || !ref.current || e.pointerType !== "mouse") return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    rx.set((0.5 - py) * 7);
    ry.set((px - 0.5) * 9);
    ref.current.style.setProperty("--gx", `${px * 100}%`);
    ref.current.style.setProperty("--gy", `${py * 100}%`);
  };
  const reset = () => { rx.set(0); ry.set(0); };
  const big = project.slug === "xplore-austin";
  return (
    <motion.div style={{ height: "100%", perspective: 1200 }}>
      <motion.div style={{ height: "100%", rotateX: rx, rotateY: ry }}>
        <Link ref={ref} to={project.href ?? `/projects/${project.slug}`} className="wm-card" onPointerMove={onMove} onPointerLeave={reset}>
          <span className="wm-glare" aria-hidden="true" />
          <Mockup slug={project.slug} height={big ? 360 : 230} decorative eager={eager} />
          <span className="wm-body">
            <span className="wm-kicker">{item.kicker}<br />{project.timeline}</span>
            <h3 className="wm-title">{project.title}</h3>
            <p className="wm-result">{item.result}</p>
            <span className="wm-cta">{item.cta} <span aria-hidden="true">→</span></span>
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

function SmallCard({ project, wide }) {
  const card = shots[project.slug]?.card;
  return (
    <Link to={project.href ?? `/projects/${project.slug}`} className="wc-card">
      <span className="wc-cover">
        {card ? (
          wide && card.wide ? (
            <picture>
              <source media="(min-width: 561px)" srcSet={card.wide} />
              <img src={card.src} alt="" loading="lazy" decoding="async" width="960" height="600" />
            </picture>
          ) : (
            <img src={card.src} alt="" loading="lazy" decoding="async" width="960" height="600" />
          )
        ) : (
          <Mockup slug={project.slug} decorative />
        )}
      </span>
      <span className="wc-body">
        <h4 className="wc-title">{project.title}</h4>
        <span className="wc-role">{project.role}</span>
        <p className="wc-line">{ROW_COPY[project.slug] ?? project.oneLiner ?? project.desc}</p>
        <span className="wc-when">{project.timeline}</span>
      </span>
    </Link>
  );
}

export default function WorkMenu({ projects }) {
  const reduced = !!useReducedMotion();

  const bySlug = (s) => projects.find((p) => p.slug === s);
  const featured = FEATURED.map((f) => ({ item: f, project: bySlug(f.slug) })).filter((f) => f.project);
  const rest = projects.filter((p) => !FEATURED.some((f) => f.slug === p.slug));

  return (
    <div className="wm" data-cup-avoid>
      <style>{CSS}</style>
      <ul className="wm-feat" role="list">
        {featured.map(({ item, project }, i) => (
          <li key={project.slug}><FeatureCard project={project} item={item} reduced={reduced} eager={i === 0} /></li>
        ))}
      </ul>

      <div className="wm-more">
        <h3>More on the menu</h3>
        <ul className="wc-grid" role="list">
          {rest.map((p, i) => (
            <li key={p.slug} className={i === 0 ? "wc-wide" : undefined}>
              <SmallCard project={p} wide={i === 0} />
            </li>
          ))}
        </ul>
      </div>
      <Testimonials />
    </div>
  );
}
