import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Mockup from "./Mockup";
import { shots } from "../data/shots";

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

export default function WorkRail({ projects, reduced, isMobile }) {
  const scrollerRef = useRef(null);
  const [pos, setPos] = useState({ current: 1, atStart: true, atEnd: false });
  const total = projects.length;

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
  const step = () => {
    const el = scrollerRef.current;
    const card = el?.querySelector("[data-wk-card]");
    if (!card) return 320;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return card.offsetWidth + gap;
  };
  const wrapRef = useRef(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const live = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? live.add(en.target) : live.delete(en.target)));
      document.body.classList.toggle("in-work", live.size > 0);
    }, { threshold: 0.15 });
    io.observe(el);
    const snap = document.querySelector(".snap");
    if (snap) io.observe(snap);
    return () => { io.disconnect(); document.body.classList.remove("in-work"); };
  }, []);
  const go = (dir) => scrollerRef.current?.scrollBy({ left: dir * step(), behavior });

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
        <p className="wk-status" aria-live="polite">
          Project {pos.current} of {total}
          <span className="wk-hint"> · {isMobile ? "swipe sideways" : "scroll sideways or use the arrows"}</span>
        </p>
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
          {projects.map((p, i) => {
            const shot = shots[p.slug] || {};
            const to = p.href ?? `/projects/${p.slug}`;
            const titleId = `wk-t-${p.slug}`;
            const metaId = `wk-m-${p.slug}`;
            return (
              <li className="wk-card" key={p.slug} data-wk-card>
                <Link to={to} className="wk-link" draggable={false} aria-labelledby={titleId} aria-describedby={metaId}>
                  <span className="wk-stage">
                    <Mockup slug={p.slug} height={isMobile ? 250 : 290} decorative eager={i < 2} />
                  </span>
                  <span className="wk-body">
                    <h3 className="wk-title" id={titleId}>{p.title}</h3>
                    <p className="wk-meta" id={metaId}>{p.role} · {p.timeline}</p>
                    <p className="wk-line">{p.oneLiner ?? p.desc}</p>
                    {shot.result && <p className="wk-result">{shot.result}</p>}
                    <p className="wk-tools">
                      {shot.tools?.length
                        ? <><b>Built with</b> {shot.tools.join(", ")}</>
                        : <><b>Focus</b> {p.tags.slice(0, 3).join(", ")}</>}
                    </p>
                    <span className="wk-cta" aria-hidden="true">Open case study</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
