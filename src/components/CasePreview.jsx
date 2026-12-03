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
.cp-nums { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin: 18px 24px 0; padding: 0; list-style: none; }
.cp-nums li { border: 2px solid var(--mx-ink); border-radius: 14px; padding: 10px 12px; background: #fff; }
.cp-nums b { display: block; font-family: var(--display); font-size: 26px; line-height: 1.05; font-variant-numeric: tabular-nums; }
.cp-nums span { display: block; font-size: 13.5px; line-height: 1.3; margin-top: 3px; }
/* Samples with hand-drawn arrows. Notes sit above each image; the arrow is
   drawn in the image's own aspect ratio so it lands where it points. */
.cp-shots { display: flex; gap: 32px; align-items: flex-end; justify-content: safe center; overflow-x: auto; scroll-snap-type: x mandatory; padding: 58px 24px 8px; }
.cp-shot { position: relative; flex: none; margin: 0; scroll-snap-align: start; }
.cp-shot img { display: block; height: 320px; width: auto; border-radius: 14px; border: 2px solid var(--mx-ink); background: #fff; }
.cp-shot.is-wide img { height: 140px; }
.cp-shot.is-square img { height: 200px; }
.cp-arrow { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.cp-note { position: absolute; bottom: 100%; transform: translate(-50%, -14px) rotate(-2deg); background: var(--mx-lime); border: 1.5px solid var(--mx-ink); border-radius: 9px; padding: 4px 9px; font-size: 13px; font-weight: 700; line-height: 1.2; white-space: nowrap; box-shadow: 2px 2px 0 var(--mx-ink); }
.cp-gist { margin: 10px 24px 20px; font-size: 16px; line-height: 1.45; font-weight: 600; }
/* ServiceNow has no screens, so the before and after is drawn. */
.cp-diag { display: grid; grid-template-columns: 1fr auto 1fr; align-items: stretch; gap: 14px; margin: 58px 24px 8px; }
.cp-panel { position: relative; border: 2px solid var(--mx-ink); border-radius: 14px; background: #fff; padding: 14px; }
.cp-panel h4 { margin: 0 0 10px; font-family: var(--display); font-size: 15px; font-weight: 800; }
.cp-grid { display: grid; grid-template-columns: repeat(15, 1fr); gap: 3px; }
.cp-grid i { aspect-ratio: 1; border-radius: 2px; background: #C9CFC0; }
.cp-grid i.on { background: var(--mx-leaf); }
.cp-steps { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; }
.cp-steps li { aspect-ratio: 1; border-radius: 999px; background: var(--mx-leaf); color: var(--mx-lime); display: grid; place-items: center; font-family: var(--display); font-weight: 800; font-size: 13px; }
.cp-panel small { display: block; margin-top: 10px; font-size: 13.5px; }
.cp-to { width: 44px; height: 24px; color: var(--mx-ink); align-self: center; }
.cp-panel .cp-note { left: 50%; }
.cp-actions { display: flex; flex-wrap: wrap; gap: 10px; padding: 16px 24px 24px; border-top: 2px solid var(--mx-ink); position: sticky; bottom: 0; background: var(--mx-foam); }
.cp-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; padding: 0 18px; border-radius: 999px; border: 2px solid var(--mx-ink); color: var(--mx-ink); text-decoration: none; font-weight: 700; font-size: 15px; transition: background-color 150ms ease, transform 160ms var(--mx-ease-out); }
.cp-btn:hover { background: var(--mx-lime); }
.cp-btn:active { transform: scale(0.97); }
.cp-btn--solid { background: var(--mx-ink); color: var(--mx-lime); }
.cp-btn--solid:hover { background: var(--mx-leaf-deep); }
.cp-x:focus-visible, .cp-btn:focus-visible { outline: 3px solid var(--mx-leaf); outline-offset: 3px; }
@media (max-width: 640px) {
  .cp-head { padding: 18px 18px 0; }
  .cp-nums { margin: 14px 18px 0; grid-template-columns: repeat(auto-fit, minmax(90px, 1fr)); gap: 8px; }
  .cp-nums li { padding: 8px 9px; }
  .cp-nums b { font-size: 19px; }
  .cp-nums span { font-size: 12px; }
  .cp-shots { padding: 54px 18px 8px; }
  .cp-shot img { height: 240px; }
  .cp-shot.is-wide img { height: 120px; }
  .cp-shot.is-square img { height: 160px; }
  .cp-gist { margin: 8px 18px 16px; }
  .cp-diag { grid-template-columns: 1fr; margin: 54px 18px 8px; }
  .cp-to { transform: rotate(90deg); justify-self: center; }
  .cp-panel + .cp-to + .cp-panel { margin-top: 44px; }
  .cp-actions { padding: 14px 18px 18px; }
  .cp-actions .cp-btn { flex: 1 1 auto; }
}
@media (prefers-reduced-motion: reduce) {
  .cp-x, .cp-btn { transition: none; }
}
`;

/* A curved, hand-drawn arrow from the note (above the image) to the spot it names. */
function Arrow({ pin, at, w, h }) {
  const H = (100 * h) / w;
  const sx = pin, sy = -2;
  const tx = at[0], ty = (at[1] / 100) * H;
  const bend = tx > sx ? -22 : 22;
  const cx = sx + (tx - sx) * 0.2 + bend, cy = sy + (ty - sy) * 0.4;
  const ang = Math.atan2(ty - cy, tx - cx);
  const L = 6;
  const h1 = [tx - L * Math.cos(ang - 0.5), ty - L * Math.sin(ang - 0.5)];
  const h2 = [tx - L * Math.cos(ang + 0.5), ty - L * Math.sin(ang + 0.5)];
  return (
    <svg className="cp-arrow" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {/* Ink outline with a lime core reads on both light and dark screenshots. */}
      <path d={`M${sx} ${sy} Q${cx} ${cy} ${tx} ${ty} M${h1[0]} ${h1[1]} L${tx} ${ty} L${h2[0]} ${h2[1]}`} fill="none" stroke="#17301F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={`M${sx} ${sy} Q${cx} ${cy} ${tx} ${ty} M${h1[0]} ${h1[1]} L${tx} ${ty} L${h2[0]} ${h2[1]}`} fill="none" stroke="#CBD981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Shot({ shot }) {
  const r = shot.w / shot.h;
  const kind = r > 1.2 ? " is-wide" : r > 0.8 ? " is-square" : "";
  return (
    <figure className={`cp-shot${kind}`}>
      <img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} loading="lazy" decoding="async" />
      <Arrow pin={shot.note.pin} at={shot.note.at} w={shot.w} h={shot.h} />
      <span className="cp-note" style={{ left: `${shot.note.pin}%` }}>{shot.note.text}</span>
    </figure>
  );
}

function SnDiagram() {
  /* 45 squares stand for ~450 profiles; 4 lit = roughly the 5 to 10% in use. */
  return (
    <div className="cp-diag">
      <div className="cp-panel">
        <span className="cp-note">Mostly dormant</span>
        <h4>Before</h4>
        <div className="cp-grid" aria-hidden="true">{Array.from({ length: 45 }, (_, i) => <i key={i} className={i % 12 === 3 ? "on" : ""} />)}</div>
        <small>~450 expert profiles, 90 to 95% dormant</small>
      </div>
      <svg className="cp-to" viewBox="0 0 44 24" aria-hidden="true"><path d="M2 12 Q22 2 40 12 M33 6 L40 12 L33 17" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <div className="cp-panel">
        <span className="cp-note">Membership you earn</span>
        <h4>After</h4>
        <ol className="cp-steps" aria-hidden="true">{Array.from({ length: 8 }, (_, i) => <li key={i}>{i + 1}</li>)}</ol>
        <small>8-step self-serve onboarding, endorsed by ~10 directors</small>
      </div>
    </div>
  );
}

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
                <p className="cp-kicker">Case preview for {roleLabel === "AI" ? "AI" : roleLabel.toLowerCase()} roles</p>
                <h2 className="cp-title" id="cp-title">{data.title}</h2>
                <p className="cp-meta">{data.role}{data.when ? `, ${data.when}` : ""}</p>
              </div>
              <button ref={closeRef} type="button" className="cp-x" onClick={onClose} aria-label="Close the case preview">×</button>
            </div>

            {data.nums?.length > 0 && (
              <ul className="cp-nums">
                {data.nums.map((n) => <li key={n.l}><b>{n.v}</b><span>{n.l}</span></li>)}
              </ul>
            )}

            {data.diagram === "servicenow" ? <SnDiagram /> : (
              <div className="cp-shots">
                {data.shots?.map((s) => <Shot key={s.src + s.note.text} shot={s} />)}
              </div>
            )}

            <p className="cp-gist">{data.gist}</p>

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
