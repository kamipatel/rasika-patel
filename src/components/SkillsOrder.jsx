import { useState } from "react";
import { Link } from "react-router-dom";
import { skillProof, skillHow, skillClass } from "../data/skills";
import { projects } from "../data/projects";

/* Home order: marketing and PM tools first, trimmed for screeners. The full
   list stays on /resume. */
const HOME_GROUPS = [
  { label: "Analytics", items: ["PostHog", "SQL", "Excel", "Qualtrics"] },
  { label: "Design", items: ["Figma", "Canva", "Illustrator", "Photoshop"] },
  { label: "AI", items: ["Claude", "Claude Code", "MCP", "ChatGPT", "Gemini", "Perplexity"] },
  { label: "Build", items: ["React", "Next.js", "JavaScript", "HTML/CSS", "Python", "Supabase", "Vercel", "Airtable"] },
];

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
.so-hint { font-family: var(--mono); font-size: 13px; line-height: 1.5; color: var(--text-light); opacity: .8; margin: 0 0 22px; }
.so-pill[aria-pressed="true"] .so-dot { background: #fff; }
.so-dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--accent); vertical-align: middle; margin-left: 8px; }
.so-slip { margin-top: 26px; padding: 18px 20px 16px; border: 2px dashed var(--text-light); border-radius: 18px; background: #fff; font-family: var(--mono); color: var(--text-light); transform-origin: top center; animation: so-print 320ms cubic-bezier(0.23,1,0.32,1); }
@keyframes so-print { from { opacity: 0; transform: translateY(-8px) scaleY(.92); } to { opacity: 1; transform: none; } }
.so-slip-top { display: flex; justify-content: space-between; align-items: center; gap: 12px; font-size: 12.5px; opacity: .75; margin-bottom: 10px; }
.so-slip-item { font-family: var(--display); font-weight: 800; font-size: clamp(22px, 2.4vw, 28px); letter-spacing: -0.02em; line-height: 1.1; }
.so-slip-where { margin-top: 8px; font-family: var(--body); font-size: 17px; line-height: 1.5; }
.so-slip-where a { color: var(--text-light); font-weight: 600; text-decoration: underline; text-decoration-color: var(--accent); text-decoration-thickness: 2px; text-underline-offset: 4px; }
.so-slip-where a:hover { text-decoration-thickness: 3px; }
.so-clear { font-family: var(--mono); font-size: 12px; min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1.5px solid var(--text-light); background: transparent; color: var(--text-light); cursor: pointer; }
.so-clear:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }
@media (max-width: 720px) { .so-panel { padding: 22px 18px; border-radius: 24px; } .so-row { grid-template-columns: 1fr; gap: 8px; } .so-group { padding-top: 0; } }
@media (prefers-reduced-motion: reduce) { .so-pill, .so-slip { transition: none; animation: none; } }
`;

const join = (slugs) => slugs.map((slug, i) => (
  <span key={slug}>
    {i > 0 && (i === slugs.length - 1 ? " and " : ", ")}
    <Link to={hrefOf(slug)}>{titleOf(slug)}</Link>
  </span>
));

export default function SkillsOrder() {
  // one skill at a time: tapping another swaps it, tapping the same one clears it
  const [picked, setPicked] = useState(null);
  const toggle = (name) => setPicked((prev) => (prev === name ? null : name));
  const where = picked ? skillProof[picked] : null;
  return (
    <div>
      <style>{CSS}</style>
      <div className="so-panel">
        <p className="so-hint">Tap a skill to see where I used it. <span className="so-dot" aria-hidden="true" style={{ marginLeft: 4 }} /> = shipped in real work</p>
        {HOME_GROUPS.map((g) => (
          <div className="so-row" key={g.label}>
            <div className="so-group">{g.label}</div>
            <div className="so-pills">
              {g.items.map((it) => (
                <button key={it} type="button" className="so-pill" aria-pressed={picked === it} onClick={() => toggle(it)}>
                  {it}{skillProof[it] && <><span className="so-dot" aria-hidden="true" /><span className="sr-only"> (used in real work)</span></>}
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
              {/* every skill leads somewhere: its projects, or the resume where it is listed */}
              <p className="so-slip-where" style={{ margin: "8px 0 0" }}>
                {where
                  ? <>Used at {join(where)}{skillHow[picked] ? ` for ${skillHow[picked]}` : ""}.</>
                  : skillClass[picked]
                    ? <>{skillClass[picked]} It's on my <Link to="/resume#tools">resume</Link>.</>
                    : <>On my resume, under <Link to="/resume#tools">Tools</Link>.</>}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
