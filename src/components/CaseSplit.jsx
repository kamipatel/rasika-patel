import { caseFacts } from "../data/caseFacts";
import { shots } from "../data/shots";
import Mockup from "./Mockup";

/*
 * Before and after, only where caseFacts gives a starting number. The bar
 * shows the starting value (dark) with the result growing out of it as the
 * row scrolls into view (CSS scroll-linked, so there is no JS and nothing is
 * hidden where that is unsupported).
 */
export function BeforeAfter({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="ba" role="list">
      {items.map((it) => {
        const ratio = it.beforeN && it.afterN ? Math.min(1, it.beforeN / it.afterN) : null;
        return (
          <li className="ba-row" key={it.label}>
            <p className="ba-label">{it.label}</p>
            <p className="ba-vals">
              <span className="ba-b"><span className="mx-sr">From </span>{it.before}</span>
              <span className="ba-arrow" aria-hidden="true">→</span>
              <span className="ba-a"><span className="mx-sr"> to </span>{it.after}</span>
            </p>
            {ratio !== null && (
              <span className="ba-track" aria-hidden="true">
                <span className="ba-bar ba-bar--after" style={{ "--from": ratio }} />
                <span className="ba-bar ba-bar--before" style={{ width: `${ratio * 100}%` }} />
              </span>
            )}
            {it.note && <p className="ba-note">{it.note}</p>}
          </li>

        );
      })}
    </ul>
  );
}

/*
 * Problem, decisions and impact for one project, next to a real screenshot of
 * the work. On desktop the screenshot is sticky while the text scrolls past;
 * on mobile it stacks above the text. Parts with no fact in caseFacts are
 * skipped, and a project with no screenshot gets the text alone.
 */
export default function CaseSplit({ slug }) {
  const facts = caseFacts[slug];
  const shot = shots[slug];
  if (!facts) return null;
  const hasStage = !!shot && shot.kind !== "plate";
  const hasDecisions = facts.decisions?.length > 0;
  const hasImpact = facts.impact?.length > 0;
  if (!facts.problem && !hasDecisions && !hasImpact) return null;

  return (
    <section className={`cs${hasStage ? " cs--split" : ""}`} aria-label="Problem, decisions and impact">
      {hasStage && (
        <figure className="cs-stage">
          <Mockup slug={slug} height={420} decorative eager />
          <figcaption className="cs-cap">{shot.images[0].alt}</figcaption>
        </figure>
      )}
      <div className="cs-text">
        {facts.problem && (
          <div className="cs-block">

            <h2 className="cs-h">Problem</h2>
            <p className="cs-problem">{facts.problem}</p>
          </div>
        )}
        {hasDecisions && (
          <div className="cs-block">
            <h2 className="cs-h">Decisions</h2>
            <ol className="cs-list" role="list">
              {facts.decisions.map((d, i) => (
                <li key={d}><span className="cs-num" aria-hidden="true">{i + 1}</span><span>{d}</span></li>
              ))}
            </ol>
          </div>
        )}
        {(hasImpact || facts.beforeAfter) && (
          <div className="cs-block">
            <h2 className="cs-h">Impact</h2>
            {hasImpact && (
              <ul className="cs-stats" role="list">
                {facts.impact.map((s) => (
                  <li key={s.label}><strong>{s.value}</strong><span>{s.label}</span></li>
                ))}
              </ul>
            )}
            {facts.impactNote && <p className="cs-note">{facts.impactNote}</p>}
            <BeforeAfter items={facts.beforeAfter} />
          </div>
        )}
        {facts.structure?.length > 0 && (
          <div className="cs-block">
            <h2 className="cs-h">Case summary</h2>
            <dl className="cs-struct">

              {facts.structure.map((row) => (
                <div key={row.label}><dt>{row.label}</dt><dd>{row.text}</dd></div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}
