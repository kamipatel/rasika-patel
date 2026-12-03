import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

/*
 * "Full cup" case preview. A recruiter gets the case in one screen:
 * the problem, what I did, the numbers, and three ways forward
 * (full case, resume, email). Esc, the close button and the scrim close it;
 * focus is trapped inside and goes back to the button that opened it.
 */
const EASE = [0.23, 1, 0.32, 1];

const CSS = `
.cp-scrim { position: fixed; inset: 0; z-index: 200; background: rgba(23, 48, 31, 0.55); display: grid; place-items: center; padding: 20px; }
.cp { position: relative; width: min(760px, 100%); max-height: min(88vh, 820px); overflow: auto; overscroll-behavior: contain; background: var(--mx-foam); color: var(--mx-ink); border: 2px solid var(--mx-ink); border-radius: 22px; box-shadow: 8px 8px 0 var(--mx-leaf); }
.cp-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 24px 24px 0; }
.cp-kicker { font-size: 14px; font-weight: 600; opacity: 0.75; margin: 0 0 4px; }
.cp-title { font-family: var(--display); font-weight: 800; font-size: clamp(28px, 4vw, 38px); line-height: 1; margin: 0; }
.cp-meta { margin: 8px 0 0; font-size: 15px; }
.cp-x { flex: none; width: 44px; height: 44px; border-radius: 999px; border: 2px solid var(--mx-ink); background: transparent; color: inherit; font-size: 22px; line-height: 1; cursor: pointer; transition: background-color 150ms ease, transform 160ms var(--mx-ease-out); }
.cp-x:hover { background: var(--mx-lime); }
.cp-x:active { transform: scale(0.96); }
.cp-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px; padding: 20px 24px 24px; }
.cp-body.has-media { grid-template-columns: 200px minmax(0, 1fr); }
.cp-media { margin: 0; }
.cp-media img { display: block; width: 100%; height: auto; border-radius: 14px; border: 2px solid var(--mx-ink); background: #fff; }
.cp-media.is-phone img { border-radius: 24px; }
.cp h3 { font-family: var(--display); font-size: 17px; font-weight: 800; margin: 0 0 6px; }
.cp p, .cp li { font-size: 15.5px; line-height: 1.5; }
.cp-sec + .cp-sec { margin-top: 18px; }
.cp-sec p { margin: 0; }
.cp-did { margin: 0; padding-left: 1.2em; list-style: disc; }
.cp-did li::marker { color: var(--mx-leaf); }
.cp-did li + li { margin-top: 6px; }
.cp-nums { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin: 0; padding: 0; list-style: none; }
.cp-nums li { border: 2px solid var(--mx-ink); border-radius: 14px; padding: 10px 12px; background: #fff; }
.cp-nums b { display: block; font-family: var(--display); font-size: 24px; line-height: 1.05; font-variant-numeric: tabular-nums; }
.cp-nums span { display: block; font-size: 13.5px; line-height: 1.35; margin-top: 4px; }
.cp-also { margin: 0; padding: 0; list-style: none; }
.cp-also li { padding: 8px 0; border-top: 1px dashed rgba(23, 48, 31, 0.35); }
.cp-also b { font-weight: 800; }
.cp-actions { display: flex; flex-wrap: wrap; gap: 10px; padding: 16px 24px 24px; border-top: 2px solid var(--mx-ink); position: sticky; bottom: 0; background: var(--mx-foam); }
.cp-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 2px solid var(--mx-ink); color: var(--mx-ink); text-decoration: none; font-weight: 700; font-size: 15px; transition: background-color 150ms ease, transform 160ms var(--mx-ease-out); }
.cp-btn:hover { background: var(--mx-lime); }
.cp-btn:active { transform: scale(0.97); }
.cp-btn--solid { background: var(--mx-ink); color: var(--mx-lime); }
.cp-btn--solid:hover { background: var(--mx-leaf-deep); }
.cp-x:focus-visible, .cp-btn:focus-visible { outline: 3px solid var(--mx-leaf); outline-offset: 3px; }
@media (max-width: 640px) {
  .cp-body.has-media { grid-template-columns: minmax(0, 1fr); }
  .cp-media { order: 2; max-width: 150px; }
  .cp-head { padding: 18px 18px 0; }
  .cp-body { padding: 16px 18px 18px; }
  .cp-actions { padding: 14px 18px 18px; }
  .cp-actions .cp-btn { flex: 1 1 auto; }
}
@media (prefers-reduced-motion: reduce) {
  .cp-x, .cp-btn { transition: none; }
}
`;

export default function CasePreview({ open, onClose, data, roleLabel }) {
  const reduced = !!useReducedMotion();
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const returnTo = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    returnTo.current = document.activeElement;
    const lenis = typeof window !== "undefined" ? window.__lenis : null;
    lenis?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab" || !panelRef.current) return;
      const f = panelRef.current.querySelectorAll('a[href], button:not([disabled])');
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      lenis?.start?.();
      returnTo.current?.focus?.();
    };
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && data && (
        <motion.div
          className="cp-scrim"
          onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.18, ease: EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE } }}
        >
          <style>{CSS}</style>
          <motion.div
            ref={panelRef}
            className="cp"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cp-title"
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.26, ease: EASE } }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.16, ease: EASE } }}
          >
            <div className="cp-head">
              <div>
                <p className="cp-kicker">Case preview for {roleLabel.toLowerCase()} roles</p>
                <h2 className="cp-title" id="cp-title">{data.title}</h2>
                <p className="cp-meta">{data.role}{data.when ? `, ${data.when}` : ""}</p>
              </div>
              <button ref={closeRef} type="button" className="cp-x" onClick={onClose} aria-label="Close the case preview">×</button>
            </div>

            <div className={`cp-body${data.media ? " has-media" : ""}`}>
              {data.media && (
                <figure className={`cp-media${data.media.phone ? " is-phone" : ""}`}>
                  <img src={data.media.src} alt={data.media.alt} loading="lazy" decoding="async" />
                </figure>
              )}
              <div>
                <div className="cp-sec">
                  <h3>{data.problemLabel}</h3>
                  <p>{data.problem}</p>
                </div>
                {data.did?.length > 0 && (
                  <div className="cp-sec">
                    <h3>What I did</h3>
                    <ul className="cp-did">{data.did.map((d) => <li key={d}>{d}</li>)}</ul>
                  </div>
                )}
                {data.results?.length > 0 && (
                  <div className="cp-sec">
                    <h3>Results</h3>
                    <ul className="cp-nums">
                      {data.results.map((r) => <li key={r.label}><b>{r.value}</b><span>{r.label}</span></li>)}
                    </ul>
                  </div>
                )}
                {data.also?.length > 0 && (
                  <div className="cp-sec">
                    <h3>More {roleLabel.toLowerCase()} proof</h3>
                    <ul className="cp-also">{data.also.map((a) => <li key={a.value}><b>{a.value}</b> {a.label}.</li>)}</ul>
                  </div>
                )}
              </div>
            </div>

            <div className="cp-actions">
              <Link className="cp-btn cp-btn--solid" to={data.to} onClick={onClose}>Read the full case</Link>
              <a className="cp-btn" href="/RasikaPatelResume.pdf" target="_blank" rel="noopener noreferrer">Resume (PDF)</a>
              <a className="cp-btn" href="mailto:rasikap@utexas.edu">Email me</a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
