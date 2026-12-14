import { caseFacts } from "../data/caseFacts";
import { shots } from "../data/shots";
import Mockup from "./Mockup";
import { BeforeAfter as Switch, PickOne, Steps } from "./kit";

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
          {shot.images?.[0]?.alt && <figcaption className="cs-cap">{shot.images[0].alt}</figcaption>}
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
            <h2 className="cs-h">What I did</h2>
            {facts.decisions.length > 1 ? (
              <Steps
                label="What I did"
                dotLabel={() => ""}
                items={facts.decisions.map((d, i) => ({ title: `${i + 1} of ${facts.decisions.length}`, text: d }))}
              />
            ) : (
              <p className="cs-problem">{facts.decisions[0]}</p>
            )}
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
            {facts.beforeAfter?.map((it) => (
              <div key={it.label} className="cs-switch">
                <Switch
                  title={it.label}
                  initial={1}
                  options={[
                    { label: "Before", display: it.before, value: it.beforeN ?? 0, note: it.note },
                    { label: "After", display: it.after, value: it.afterN ?? 1, note: it.note },
                  ]}
                />
              </div>
            ))}
          </div>
        )}
        {facts.structure?.length > 0 && (
          <div className="cs-block">
            <h2 className="cs-h">Case summary</h2>
            <PickOne label="Case summary" items={facts.structure.map((r) => ({ title: r.label, text: r.text }))} />
          </div>
        )}
      </div>
    </section>
  );
}
