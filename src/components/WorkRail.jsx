import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Mockup from "./Mockup";
import Testimonials from "./Testimonials";
import { shots } from "../data/shots";
import { caseFacts, FEATURED_CASES } from "../data/caseFacts";

/*
 * "The menu": selected work on one native sideways scroller, the same on
 * desktop, phones and reduced motion.
 *   - Nothing converts vertical scrolling into sideways movement. Wheel and
 *     page scroll behave normally; the strip only moves when you scroll it
 *     sideways (trackpad, swipe, shift+wheel, the scrollbar), press Prev/Next,
 *     or use the arrow keys / Home / End while it or a card has focus.
 *   - Every card is a real link, so Tab walks the projects in order and the
 *     browser scrolls the focused card into view.
 *   - Reduced motion only changes how buttons and keys scroll (instant, not
 *     smooth) and turns off hover motion. The scroller itself stays.
 */

const Chevron = ({ dir }) => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {dir === "left" ? <path d="M11 3 5 9l6 6" /> : <path d="m7 3 6 6-6 6" />}
  </svg>
);

/* Card shapes cycle so the rail is not a row of identical rounded rectangles. */
const FEATURE_SHAPES = ["round", "ticket", "round", "ticket"];
const SHORT_SHAPES = ["tilt", "stamp", "round", "ticket", "tilt", "stamp"];

export default function WorkRail({ projects, reduced, isMobile }) {
  const scrollerRef = useRef(null);

  const fillRef = useRef(null);

  /* Deep case studies lead and get big cards; the rest are shorter. */
  const ordered = [
    ...FEATURED_CASES.map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean),
    ...projects.filter((p) => !FEATURED_CASES.includes(p.slug)),
  ];
  const [pos, setPos] = useState({ current: 1, atStart: true, atEnd: false });
  const total = ordered.length;

  const measure = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const cards = el.querySelectorAll("[data-wk-card]");
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    let current = 1;
    for (let i = 0; i < cards.length; i += 1) {
      if (cards[i].offsetLeft - pad - el.scrollLeft < cards[i].offsetWidth * 0.5) current = i + 1;
    }
    const max = el.scrollWidth - el.clientWidth;
    if (el.scrollLeft >= max - 2 && max > 0) current = cards.length;
    /* The straw shows how much of the menu you have seen. It is written to the
       fill element directly (not through a CSS variable on a parent) so only
       that one element restyles while you swipe. */
    if (fillRef.current) {
      const seen = el.scrollWidth > 0 ? Math.min(1, (el.scrollLeft + el.clientWidth) / el.scrollWidth) : 1;
      fillRef.current.style.transform = `scaleX(${seen.toFixed(4)})`;
    }
    setPos({ current, atStart: el.scrollLeft <= 2, atEnd: el.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {

    measure();
    const el = scrollerRef.current;
    if (!el) return undefined;
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(measure); };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);

      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [measure, projects.length]);

  const behavior = reduced ? "auto" : "smooth";
  const wrapRef = useRef(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([en]) => document.body.classList.toggle("in-work", en.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => { io.disconnect(); document.body.classList.remove("in-work"); };
  }, []);
  /* Cards have different widths, so move to the next or previous card's left
     edge instead of a fixed distance. */
  const go = (dir) => {
    const el = scrollerRef.current;
    if (!el) return;
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const lefts = [...el.querySelectorAll("[data-wk-card]")].map((c) => c.offsetLeft - pad);
    const here = el.scrollLeft;

    const target = dir > 0 ? lefts.find((l) => l > here + 8) : [...lefts].reverse().find((l) => l < here - 8);
    el.scrollTo({ left: target ?? (dir > 0 ? el.scrollWidth : 0), behavior });
  };

  const onKeyDown = (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const el = scrollerRef.current;
    if (!el) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }

    else if (e.key === "Home") { e.preventDefault(); el.scrollTo({ left: 0, behavior }); }
    else if (e.key === "End") { e.preventDefault(); el.scrollTo({ left: el.scrollWidth, behavior }); }
  };

  return (
    <div className="wk" ref={wrapRef}>
      <div className="wk-bar">
        <div className="wk-where">
          <p className="wk-status" aria-live="polite">
            Project {pos.current} of {total}{" "}
            <span className="wk-hint">{isMobile ? "Swipe sideways" : "Scroll sideways or use the arrows"}</span>
          </p>
          <span className="wk-straw" aria-hidden="true"><span className="wk-fill" ref={fillRef} /></span>
        </div>
        <div className="wk-ctrls">
          <button type="button" className="wk-btn" aria-label="Previous project" disabled={pos.atStart} onClick={() => go(-1)}><Chevron dir="left" /></button>
          <button type="button" className="wk-btn" aria-label="Next project" disabled={pos.atEnd} onClick={() => go(1)}><Chevron dir="right" /></button>
        </div>
      </div>

      <div className="wk-frame">

        <ul
          ref={scrollerRef}
          className="wk-scroller"
          data-lenis-prevent-horizontal
          role="list"
          tabIndex={0}
          aria-label="Selected work. Scroll sideways, or use the left and right arrow keys."
          onKeyDown={onKeyDown}
        >
          {ordered.map((p, i) => {
            const shot = shots[p.slug] || {};
            const facts = caseFacts[p.slug] || {};
            const feature = FEATURED_CASES.includes(p.slug);
            const shape = feature ? FEATURE_SHAPES[i % FEATURE_SHAPES.length] : SHORT_SHAPES[(i - FEATURED_CASES.length) % SHORT_SHAPES.length];

            const stageH = feature ? (isMobile ? 250 : 300) : (isMobile ? 190 : 200);
            const to = p.href ?? `/projects/${p.slug}`;
            const titleId = `wk-t-${p.slug}`;
            const metaId = `wk-m-${p.slug}`;
            const pair = facts.beforeAfter?.[0];
            return (
              <li className={`wk-card ${feature ? "wk-card--feature" : "wk-card--short"}`} data-shape={shape} data-current={pos.current === i + 1 ? "true" : undefined} style={{ "--wk-stage-h": `${stageH}px` }} key={p.slug} data-wk-card>
                <Link to={to} className="wk-link" draggable={false} aria-labelledby={titleId} aria-describedby={metaId}>
                  {feature && <span className="wk-stamp" aria-hidden="true">Case study</span>}
                  <span className="wk-stage">
                    <Mockup slug={p.slug} height={stageH} decorative eager={i < 2} />
                  </span>
                  <span className="wk-body">
                    <h3 className="wk-title" id={titleId}>{p.title}</h3>
                    <p className="wk-meta" id={metaId}><span>{p.role}</span>{" "}<span className="wk-when">{p.timeline}</span></p>
                    {feature ? (
                      <>

                        {facts.structure?.length > 0 && (
                          <dl className="wk-case">
                            {facts.structure.map((row) => (
                              <div key={row.label}><dt>{row.label}</dt><dd>{row.text}</dd></div>
                            ))}
                          </dl>
                        )}
                        {pair && (
                          <p className="wk-ba">
                            <span>{pair.label}</span>
                            <span><span className="mx-sr">from </span>{pair.before}<span aria-hidden="true"> → </span><span className="mx-sr"> to </span>{pair.after}</span>
                          </p>
                        )}
                      </>
                    ) : (

                      <>
                        <p className="wk-line">{p.oneLiner ?? p.desc}</p>
                        {shot.result && <p className="wk-result">{shot.result}</p>}
                        <p className="wk-tools">
                          {shot.tools?.length
                            ? <><b>Built with</b> {shot.tools.join(", ")}</>
                            : <><b>Focus</b> {p.tags.slice(0, 3).join(", ")}</>}
                        </p>
                      </>
                    )}
                    <span className="wk-cta" aria-hidden="true">Open case study</span>
                  </span>
                </Link>
              </li>
            );
          })}

        </ul>
      </div>
      <Testimonials />
    </div>
  );
}
