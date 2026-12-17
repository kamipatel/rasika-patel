import { Link } from "react-router-dom";
import Mockup from "./Mockup";
import Testimonials from "./Testimonials";
import { shots } from "../data/shots";
import CylinderCarousel from "./CylinderCarousel";

/*
 * "The menu": three deep dives get big tilting cards, everything else gets a
 * smaller card with its own cover (shots.js `card`, made from the project's
 * own images). Harkey, the most recent role, spans two columns on desktop so the
 * grid fills evenly (2+1+1, then 4). Every card is a plain link, so Tab,
 * Enter, middle-click and screen readers all work. Reduced motion: no tilt,
 * no lift.
 */

const FEATURED = [
  { slug: "xplore-austin", kicker: "Founder: product, design, growth", result: "1,136 people used it. 1 in 3 came back. 100K+ views on one post, $0 in ads.", cta: "Read the case study" },
  { slug: "servicenow", kicker: "Marketing intern in New York", result: "Open nomination became an application. ~10 directors endorsed it.", cta: "Read the case study" },
  { slug: "harkey", kicker: "Communications intern at McCombs", result: "I designed the flyers, stickers, posters, and merch for UT's entrepreneurship institute, and ran its content calendar.", cta: "See the designs" },
];

/* One line per project in my words. Every number is already on the site. */
const ROW_COPY = {
  foundry: "2 client sites live: Mithas and Kake N Kream.",
  "texas-momentum": "Design and marketing for 40+ interns. 100K+ views.",
  "sell-fellowship": "I mentor fellows through build and launch.",
  "center-for-integrated-design": "Event assets in Figma and Canva. Registration up ~35%.",
  "texas-convergent": "UX for two clients. Saved $9,000 per drill test.",
  ama: "SEO, a content roadmap, and a dashboard for a chip company.",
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
.wm-card { position: relative; display: flex; flex-direction: column; height: 100%; text-decoration: none; color: var(--mx-ink); background: var(--mx-foam); border: 2px solid var(--mx-ink); border-radius: 28px; overflow: hidden; box-shadow: 6px 6px 0 var(--mx-leaf); transition: transform var(--mx-t-press) var(--mx-ease-out), box-shadow var(--mx-t-press) var(--mx-ease-out); -webkit-tap-highlight-color: transparent; }
.wc-cover > * { transition: transform 600ms var(--mx-ease-out); }
@media (hover: hover) and (pointer: fine) {
  .wm-card:hover { transform: translate(-2px, -2px); box-shadow: 8px 8px 0 var(--mx-leaf); }
  .wc-card:hover .wc-cover > * { transform: scale(1.025); }
  .wm-card:hover .wm-cta b, .wc-card:hover .wc-title { background-size: 100% 2px; }
}
.wm-card:active { transform: translate(2px, 2px); box-shadow: 2px 2px 0 var(--mx-leaf); }
.wm-card:focus-visible { outline: 3px solid var(--mx-ink); outline-offset: 4px; }
.wm-card .mk { border-bottom: 2px solid var(--mx-ink); }
.wm-body { padding: 20px 22px 22px; display: flex; flex-direction: column; gap: 8px; flex: 1; }
.wm-kicker { font-family: var(--body); font-size: 15px; line-height: 1.4; opacity: .8; }
.wm-title { font-family: var(--display); font-weight: 800; font-size: clamp(28px, 3.2vw, 40px); line-height: 1; letter-spacing: -0.03em; margin: 0; }
.wm-result { font-family: var(--body); font-size: 18px; line-height: 1.4; margin: 0; }
.wm-cta { margin-top: auto; padding-top: 8px; font-family: var(--body); font-size: 16px; }
.wm-cta b, .wc-title { background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat; transition: background-size 300ms var(--mx-ease-out); }
.wm-more { margin-top: 56px; }
.wm-cyl { width: 100vw; margin-left: calc(50% - 50vw); }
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
.wc-title { align-self: flex-start; font-family: var(--display); font-weight: 800; font-size: clamp(20px, 1.7vw, 24px); line-height: 1.1; letter-spacing: -0.02em; margin: 0; }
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
@media (prefers-reduced-motion: reduce) { .wc-card, .wm-card, .wc-cover > * { transition: none; } .wc-card:hover, .wc-card:active, .wm-card:hover, .wm-card:active, .wc-card:hover .wc-cover > * { transform: none; } }
@media (max-width: 860px) {
  .wm-feat { grid-template-columns: minmax(0, 1fr); }
  .wm-feat > li:first-child { grid-column: auto; }
  .wm-feat > li:first-child .wm-card { flex-direction: column; }
  .wm-feat > li:first-child .wm-card .mk { width: 100%; border-right: 0; border-bottom: 2px solid var(--mx-ink); }
}
`;

function FeatureCard({ project, item, eager }) {
  const big = project.slug === "xplore-austin";
  return (
    <Link to={project.href ?? `/projects/${project.slug}`} className="wm-card">
      {shots[project.slug]?.cover ? (
        <span className="mk mk--cover" style={{ "--mk-h": `${big ? 360 : 230}px` }}>
          <img src={shots[project.slug].cover.src} alt="" width={shots[project.slug].cover.w} height={shots[project.slug].cover.h} loading={eager ? "eager" : "lazy"} decoding="async" draggable={false} />
        </span>
      ) : (
        <Mockup slug={project.slug} height={big ? 360 : 230} decorative eager={eager} />
      )}
      <span className="wm-body">
        <span className="wm-kicker">{item.kicker}<br />{project.timeline}</span>
        <h3 className="wm-title">{project.title}</h3>
        <p className="wm-result">{item.result}</p>
        <span className="wm-cta"><b>{item.cta}</b></span>
      </span>
    </Link>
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
              <img src={card.src} alt="" loading="lazy" decoding="async" width="1280" height="800" />
            </picture>
          ) : (
            <img src={card.src} alt="" loading="lazy" decoding="async" width="1280" height="800" />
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

export default function WorkMenu({ projects, still = false }) {

  const bySlug = (s) => projects.find((p) => p.slug === s);
  const featured = FEATURED.map((f) => ({ item: f, project: bySlug(f.slug) })).filter((f) => f.project);
  const rest = projects.filter((p) => !FEATURED.some((f) => f.slug === p.slug));

  return (
    <div className="wm" data-cup-avoid>
      <style>{CSS}</style>
      <ul className="wm-feat" role="list">
        {featured.map(({ item, project }, i) => (
          <li key={project.slug}><FeatureCard project={project} item={item} eager={i === 0} /></li>
        ))}
      </ul>

      <div className="wm-more">
        <h3>More on the menu</h3>
        {still ? (
          /* reduced motion and slow phones: the same cards as a flat grid */
          <ul className="wc-grid" role="list">
            {rest.map((p, i) => (
              <li key={p.slug} className={i === 0 ? "wc-wide" : undefined}>
                <SmallCard project={p} wide={i === 0} />
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {!still && (
        <div className="wm-cyl">
          <CylinderCarousel items={rest} label="More on the menu" renderItem={(p) => <SmallCard project={p} />} />
        </div>
      )}
      <Testimonials />
    </div>
  );
}
