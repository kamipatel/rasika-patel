import { useState } from "react";
import { Link } from "react-router-dom";
import { skillProof, skillHow, skillClass } from "../data/skills";
import { projects } from "../data/projects";
import { shots } from "../data/shots";
import { ArrowUpRight, GraduationCap } from "lucide-react";

/* Home shows only tools with work behind them, each leading to that work.
   Class-only skills sit on one line under the chips; the full list stays on
   /resume. */
const HOME_GROUPS = [
  { label: "Analytics", items: ["PostHog", "SQL", "Qualtrics", "Airtable"] },
  { label: "Design", items: ["Figma", "Canva", "Illustrator", "Photoshop"] },
  { label: "AI", items: ["Claude Code", "Claude", "MCP", "Perplexity"] },
  { label: "Build", items: ["Next.js", "React", "Supabase", "Vercel"] },
];

/* Where a tool's evidence lives inside a case study, deeper than the project
   page: the AI chapter for the AI tools, the decisions chapter for analytics. */
const DEEP_LINKS = {
  "xplore-austin": {
    "Claude Code": "/work/xplore#ai",
    Claude: "/work/xplore#ai",
    MCP: "/work/xplore#ai",
    PostHog: "/work/xplore#decisions",
    SQL: "/work/xplore#decisions",
  },
};

const titleOf = (slug) => projects.find((p) => p.slug === slug)?.title ?? slug;
const hrefOf = (slug) => {
  const p = projects.find((x) => x.slug === slug);
  return p?.href ?? `/projects/${slug}`;
};

const CSS = `
.so-panel { background: var(--foam); border: 2px solid var(--text-light); border-radius: 32px; padding: 40px; box-shadow: 8px 8px 0 var(--accent); }
.so-row { display: grid; grid-template-columns: 150px minmax(0,1fr); gap: 16px; padding: 18px 0; border-top: 1.5px dashed rgba(20,41,27,0.25); align-items: start; }
.so-row:first-of-type { border-top: 0; padding-top: 0; }
.so-group { font-family: var(--body); font-weight: 700; font-size: 19px; color: var(--text-light); padding-top: 9px; }
.so-classline { margin: 18px 0 0; font-family: var(--body); font-size: 16px; line-height: 1.5; color: var(--text-light); }
.so-pills { display: flex; flex-wrap: wrap; gap: 10px; }
.so-pill { font-family: var(--mono); font-size: 14px; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 1.5px solid var(--text-light); background: transparent; color: var(--text-light); cursor: pointer; transition: transform 160ms cubic-bezier(0.23,1,0.32,1), background-color 160ms cubic-bezier(0.23,1,0.32,1), color 160ms; }
.so-pill[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: #fff; }
.so-pill:active { transform: scale(0.96); }
.so-pill:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.so-foot { margin-top: 24px; padding-top: 18px; border-top: 2px solid var(--text-light); display: flex; align-items: center; justify-content: space-between; gap: 16px; font-family: var(--mono); font-size: 14px; color: var(--text-light); flex-wrap: wrap;
}
.so-cup { display: flex; align-items: center; gap: 14px; }
.so-pill[aria-pressed="true"] { animation: so-plop 280ms cubic-bezier(0.23,1,0.32,1); }
@keyframes so-plop { 0% { transform: translateY(-6px) scale(1.06); } 100% { transform: none; } }
.so-hint { font-family: var(--mono); font-size: 15px; line-height: 1.5; color: var(--text-light); opacity: .8; margin: 0 0 22px; }
.so-pill[aria-pressed="true"] .so-dot { background: #fff; }
.so-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); vertical-align: middle; margin-left: 8px; }
.so-slip { margin-top: 26px; padding: 18px 20px 16px; border: 2px dashed var(--text-light); border-radius: 18px; background: #fff; font-family: var(--mono); color: var(--text-light); transform-origin: top center; animation: so-print 320ms cubic-bezier(0.23,1,0.32,1); }
@keyframes so-print { from { opacity: 0; transform: translateY(-8px) scaleY(.92); } to { opacity: 1; transform: none; } }
.so-slip-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 15px; opacity: .75; margin-bottom: 10px; }
.so-slip-item { font-family: var(--display); font-weight: 800; font-size: clamp(22px, 2.4vw, 28px); letter-spacing: -0.02em; line-height: 1.1; }
.so-slip-where { margin-top: 8px; font-family: var(--body); font-size: 17px; line-height: 1.5; }
.so-slip-where a { color: var(--text-light); font-weight: 600; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 4px; }
.so-slip-where a:hover { text-decoration-thickness: 3px; }
.so-used-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; }
.so-used { display: flex; align-items: center; gap: 12px; flex: 1 1 260px; max-width: 380px; min-height: 76px; box-sizing: border-box; padding: 8px 14px 8px 8px; border: 2px solid var(--text-light); border-radius: 16px; background: var(--foam); color: var(--text-light); text-decoration: none; transition: transform 160ms cubic-bezier(0.23,1,0.32,1), box-shadow 160ms cubic-bezier(0.23,1,0.32,1); }
.so-used-pic { flex: none; width: 88px; height: 56px; border-radius: 10px; overflow: hidden; border: 1.5px solid var(--text-light); background: var(--accent-bg, rgba(127,163,74,.18)); display: flex; align-items: center; justify-content: center; }
.so-used-pic img { width: 100%; height: 100%; object-fit: cover; object-position: top; display: block; }
.so-used-txt { display: flex; flex-direction: column; gap: 5px; min-width: 0; flex: 1; }
.so-used-txt strong { font-family: var(--display); font-weight: 800; font-size: 17px; line-height: 1.15; letter-spacing: -0.01em; }
.so-used-tag { align-self: flex-start; font-family: var(--mono); font-size: 15px; line-height: 1; padding: 5px 9px; border-radius: 999px; background: var(--accent); color: #fff; }
html.poured .so-used-tag { color: #14201A; }
.so-used-go { flex: none; opacity: .7; }
.so-used:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
.so-used:active { transform: scale(0.98); }
@media (hover: hover) and (pointer: fine) { .so-used:hover { transform: translateY(-2px); box-shadow: 0 3px 0 var(--accent); } }
@media (prefers-reduced-motion: reduce) { .so-used { transition: none; } .so-used:hover, .so-used:active { transform: none; } }
.so-clear { font-family: var(--mono); font-size: 15px; min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1.5px solid var(--text-light); background: transparent; color: var(--text-light); cursor: pointer; }
.so-clear:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
@media (max-width: 720px) { .so-panel { padding: 22px 18px; border-radius: 24px; } .so-row { grid-template-columns: 1fr; gap: 8px; } .so-group { padding-top: 0; } }
@media (prefers-reduced-motion: reduce) { .so-pill, .so-slip { transition: none; animation: none; } }
`;

/* Where a skill was used, shown as the project itself: its picture, its
   name and one short tag. No sentences. */
const thumbOf = (slug) => slug === "xplore-austin"
  ? "/projects/xplore-austin/screens/app-home.jpg"
  : shots[slug]?.card?.src ?? shots[slug]?.images?.[0]?.src ?? null;

function UsedTile({ slug, tag, skill }) {
  const src = thumbOf(slug);
  return (
    <Link to={DEEP_LINKS[slug]?.[skill] ?? hrefOf(slug)} className="so-used">
      <span className="so-used-pic">{src && <img src={src} alt="" loading="lazy" decoding="async" />}</span>
      <span className="so-used-txt">
        <strong>{titleOf(slug)}</strong>
        {tag && <span className="so-used-tag">{tag}</span>}
      </span>
      <ArrowUpRight size={18} aria-hidden="true" className="so-used-go" />
    </Link>
  );
}

function ClassTile({ title, tag }) {
  return (
    <Link to="/resume#tools" className="so-used">
      <span className="so-used-pic so-used-pic--class"><GraduationCap size={30} aria-hidden="true" /></span>
      <span className="so-used-txt">
        <strong>{title}</strong>
        <span className="so-used-tag">{tag}</span>
      </span>
      <ArrowUpRight size={18} aria-hidden="true" className="so-used-go" />
    </Link>
  );
}

export default function SkillsOrder() {
  // one skill at a time: tapping another swaps it, tapping the same one clears it
  const [picked, setPicked] = useState(null);
  const toggle = (name) => setPicked((prev) => (prev === name ? null : name));
  const where = picked ? skillProof[picked] : null;
  return (
    <div>
      <style>{CSS}</style>
      <div className="so-panel">
        <p className="so-hint">Tap a tool to open the work it's in.</p>
        {HOME_GROUPS.map((g) => (
          <div className="so-row" key={g.label}>
            <div className="so-group">{g.label}</div>
            <div className="so-pills">
              {g.items.map((it) => (
                <button key={it} type="button" className="so-pill" aria-pressed={picked === it} onClick={() => toggle(it)}>
                  {it}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div aria-live="polite">
          {picked && (
            <div className="so-slip" key={picked}>
              <div className="so-slip-top">
                <span>Your order</span>
                <button type="button" className="so-clear" onClick={() => setPicked(null)}>Clear</button>
              </div>
              <div className="so-slip-item">1 x {picked}</div>
              {/* every skill leads somewhere: the projects it was used on, or the class */}
              <div className="so-used-row">
                {where
                  ? where.map((slug) => <UsedTile key={slug} slug={slug} skill={picked} tag={skillHow[picked]} />)
                  : skillClass[picked]
                    ? <ClassTile {...skillClass[picked]} />
                    : <Link to="/resume#tools" className="so-used"><span className="so-used-txt"><strong>Resume</strong></span><ArrowUpRight size={18} aria-hidden="true" className="so-used-go" /></Link>}
              </div>
            </div>
          )}
        </div>
        <p className="so-classline">From class, not yet in shipped work: Excel (MIS) and Python (4 semesters of CS).</p>
      </div>
    </div>
  );
}
