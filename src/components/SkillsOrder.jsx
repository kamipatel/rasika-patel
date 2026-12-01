import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { skillProof } from "../data/skills";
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
.so-note { font-family: var(--body); font-size: 16px; color: var(--text-dim); margin-top: 20px; max-width: 62ch; }
@media (max-width: 720px) { .so-panel { padding: 22px 18px; border-radius: 24px; } .so-row { grid-template-columns: 1fr; gap: 8px; } .so-group { padding-top: 0; } }
@media (prefers-reduced-motion: reduce) { .so-pill { transition: none; animation: none; } }
`;

export default function SkillsOrder({ onPearls }) {
  const [picked, setPicked] = useState(() => new Set());
  const toggle = (name) => setPicked((prev) => { const n = new Set(prev); n.has(name) ? n.delete(name) : n.add(name); return n; });
  const n = picked.size;
  // every tap drops a pearl into the one cup pinned beside the page
  useEffect(() => { onPearls?.(n); }, [n, onPearls]);
  return (
    <div>
      <style>{CSS}</style>
      <div className="so-panel">
        {HOME_GROUPS.map((g) => (
          <div className="so-row" key={g.label}>
            <div className="so-group">{g.label}</div>
            <div className="so-pills">
              {g.items.map((it) => (
                <button key={it} type="button" className="so-pill" aria-pressed={picked.has(it)} onClick={() => toggle(it)}>{it}</button>
              ))}
            </div>
          </div>
        ))}
        {n > 0 && (
          <div className="so-foot" aria-live="polite">
            <span className="so-cup"><span>{`${n} ${n === 1 ? "pearl" : "pearls"} in the cup`}</span></span>
            <button type="button" className="so-pill" style={{ minHeight: 32, padding: "0 12px", fontSize: 12 }} onClick={() => setPicked(new Set())}>Clear</button>
          </div>
        )}
      </div>
      <div className="sp">
        <h3 className="sp-title">Where I used them</h3>
        <table className="sp-table">
          <tbody>
            {Object.entries(skillProof).map(([tool, slugs]) => (
              <tr key={tool} data-picked={picked.has(tool)}>
                <th scope="row">{tool}</th>
                <td>
                  {slugs.map((slug, i) => (
                    <span key={slug}>
                      {i > 0 && <span className="sp-sep"> · </span>}
                      <Link className="sp-link" to={hrefOf(slug)}>{titleOf(slug)}</Link>
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="so-note">Relevant coursework: Software Design, Decision Science, MIS, Design Thinking, Business Stats.</p>
    </div>
  );
}
