import { testimonials } from "../data/testimonials";

/*
 * Renders nothing until src/data/testimonials.js has an entry with
 * approved: true, a quote and a name. No placeholder text is ever shown.
 */
const SHAPES = ["round", "sharp", "leaf"];

export default function Testimonials() {
  const items = testimonials.filter((t) => t && t.approved === true && t.quote && t.name);
  if (items.length === 0) return null;
  return (
    <section className="tm" aria-labelledby="tm-title">
      <h3 className="tm-title" id="tm-title">Kind words</h3>
      <ul className="tm-list" role="list">
        {items.map((t, i) => (
          <li className="tm-card" data-shape={SHAPES[i % SHAPES.length]} key={`${t.name}-${i}`}>
            <figure>
              <blockquote className="tm-quote"><p>{t.quote}</p></blockquote>
              <figcaption className="tm-by">
                <strong>{t.name}</strong>
                {(t.role || t.org) && <span>{[t.role, t.org].filter(Boolean).join(", ")}</span>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
