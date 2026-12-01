import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";
import Mockup from "./Mockup";
import Testimonials from "./Testimonials";
import { shots } from "../data/shots";

/*
 * "The menu": three deep dives get big tilting cards, everything else is a
 * compact list. On desktop, hovering a list row floats that project's real
 * screenshot next to the cursor. Every card and row is a plain link, so Tab,
 * Enter, middle-click and screen readers all work. Reduced motion: no tilt,
 * no floating preview.
 */

const FEATURED = [
  { slug: "xplore-austin", kicker: "Founder · product, design, growth", result: "700+ downloads. 100K+ views on one post. $0 in ads.", cta: "Read the case study" },
  { slug: "servicenow", kicker: "Marketing intern · New York", result: "Open nomination became an application. ~10 directors endorsed it.", cta: "Read the case study" },
  { slug: "foundry", kicker: "My web design business", result: "2 client sites live: Mithas and Kake N Kream.", cta: "See the sites" },
];

/* One line per project in my words. Every number is already on the site. */
const ROW_COPY = {
  harkey: "I run social and the content calendar. I built Claude workflows that read our Meta analytics.",
  "texas-momentum": "Led design and marketing for 40+ interns. Our content hit 150K+ organic views.",
  "sell-fellowship": "I mentor fellows through the build-and-launch phase. Xplore started here.",
  "center-for-integrated-design": "Figma and Canva assets for CID events. Registration up ~35% over 2 semesters.",
  "texas-convergent": "UX for two clients. One clearer flow saved $9,000 per drill test.",
  ama: "SEO and a content roadmap for Baya Systems. Organic traffic up 40%.",
  "cultured-carrot": "Rebranded a farmers market stall. Sales up 121%, 200+ repeat customers.",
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
.wm-kicker { font-family: var(--mono); font-size: 13px; opacity: .75; }
.wm-title { font-family: var(--display); font-weight: 800; font-size: clamp(28px, 3.2vw, 40px); line-height: 1; letter-spacing: -0.03em; margin: 0; }
.wm-result { font-family: var(--body); font-size: 18px; line-height: 1.4; margin: 0; }
.wm-cta { margin-top: auto; padding-top: 8px; font-family: var(--mono); font-size: 14px; font-weight: 700; display: inline-flex; align-items: center; gap: 8px; }
.wm-cta span { transition: transform 200ms var(--mx-ease-out); }
.wm-card:hover .wm-cta span { transform: translateX(5px); }
.wm-more { margin-top: 56px; }
.wm-more h3 { font-family: var(--display); font-weight: 800; font-size: clamp(24px, 2.6vw, 32px); letter-spacing: -0.02em; margin: 0 0 8px; color: var(--mx-ink); }
.wm-list { list-style: none; margin: 0; padding: 0; border-top: 2px solid var(--mx-ink); }
.wm-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.25fr) 200px; gap: 18px; align-items: baseline; padding: 18px 4px; border-bottom: 1.5px dashed rgba(23,48,31,.45); text-decoration: none; color: var(--mx-ink); transition: background-color 160ms ease, padding 200ms var(--mx-ease-out); }
.wm-row:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 2px; }
@media (hover: hover) and (pointer: fine) { .wm-row:hover { background: rgba(203,217,129,.45); padding-left: 14px; padding-right: 14px; } }
.wm-row-title { font-family: var(--display); font-weight: 800; font-size: clamp(20px, 2vw, 26px); letter-spacing: -0.02em; line-height: 1.1; }
.wm-row-role { display: block; font-family: var(--mono); font-size: 12.5px; font-weight: 500; letter-spacing: 0; margin-top: 4px; opacity: .75; }
.wm-row-line { font-family: var(--body); font-size: 16.5px; line-height: 1.4; }
.wm-row-when { font-family: var(--mono); font-size: 12.5px; text-align: right; opacity: .75; }
.wm-peek { position: fixed; left: 0; top: 0; z-index: 60; width: 240px; height: 170px; pointer-events: none; border: 2px solid var(--mx-ink); border-radius: 16px; overflow: hidden; background: #DCE6AE; box-shadow: 6px 6px 0 var(--mx-leaf); }
.wm-peek img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
.wm-peek--plate { display: grid; place-items: center; text-align: center; font-family: var(--display); font-weight: 800; font-size: 22px; color: var(--mx-ink); padding: 16px; background: #CBD981; }
@media (max-width: 860px) {
  .wm-feat { grid-template-columns: minmax(0, 1fr); }
  .wm-feat > li:first-child { grid-column: auto; }
  .wm-feat > li:first-child .wm-card { flex-direction: column; }
  .wm-feat > li:first-child .wm-card .mk { width: 100%; border-right: 0; border-bottom: 2px solid var(--mx-ink); }
  .wm-row { grid-template-columns: minmax(0, 1fr); gap: 6px; }
  .wm-row-when { text-align: left; }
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
            <span className="wm-kicker">{item.kicker} · {project.timeline}</span>
            <h3 className="wm-title">{project.title}</h3>
            <p className="wm-result">{item.result}</p>
            <span className="wm-cta">{item.cta} <span aria-hidden="true">→</span></span>
          </span>
        </Link>
      </motion.div>
    </motion.div>
  );
}

function Peek({ slug, x, y }) {
  const shot = shots[slug];
  if (!shot) return null;
  const img = shot.images?.[0];
  return (
    <motion.div className={`wm-peek${img ? "" : " wm-peek--plate"}`} aria-hidden="true"
      style={{ x, y }}
      initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
      animate={{ opacity: 1, scale: 1, rotate: 3 }}
      exit={{ opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}>
      {img ? <img src={img.src} alt="" /> : <span>{shot.plate?.top}</span>}
    </motion.div>
  );
}

export default function WorkMenu({ projects }) {
  const reduced = !!useReducedMotion();
  const [peek, setPeek] = useState(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 420, damping: 34 });
  const y = useSpring(my, { stiffness: 420, damping: 34 });

  const bySlug = (s) => projects.find((p) => p.slug === s);
  const featured = FEATURED.map((f) => ({ item: f, project: bySlug(f.slug) })).filter((f) => f.project);
  const rest = projects.filter((p) => !FEATURED.some((f) => f.slug === p.slug));

  const onRowMove = (e, slug) => {
    if (reduced || e.pointerType !== "mouse") return;
    mx.set(e.clientX + 24);
    my.set(e.clientY - 85);
    if (peek !== slug) setPeek(slug);
  };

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
        <ul className="wm-list" role="list" onPointerLeave={() => setPeek(null)}>
          {rest.map((p) => (
            <li key={p.slug}>
              <Link to={p.href ?? `/projects/${p.slug}`} className="wm-row" onPointerMove={(e) => onRowMove(e, p.slug)}>
                <span className="wm-row-title">{p.title}<span className="wm-row-role">{p.role}</span></span>
                <span className="wm-row-line">{ROW_COPY[p.slug] ?? p.oneLiner ?? p.desc}</span>
                <span className="wm-row-when">{p.timeline}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
      {peek && !reduced && <Peek key={peek} slug={peek} x={x} y={y} />}
      <Testimonials />
    </div>
  );
}
