import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import "./kit/kit.css";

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
/* The stage: one sample at a time. Dots are tappable; the note above points at
   the dot you picked. Thumbnails switch the sample. */
.cp-stage { display: grid; grid-template-columns: minmax(0, auto) 140px; justify-content: center; gap: 28px; align-items: center; padding: 60px 24px 8px; }
.cp-shot { position: relative; justify-self: center; width: fit-content; margin: 0; line-height: 0; }
.cp-shot img { display: block; height: 320px; width: auto; max-width: 100%; border-radius: 14px; border: 2px solid var(--mx-ink); background: #fff; }
.cp-shot.is-wide { width: min(100%, 460px); }
.cp-shot.is-wide img { height: auto; width: 100%; }
.cp-shot.is-square img { height: 280px; }
.cp-arrow { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.cp-note { position: absolute; bottom: 100%; transform: translate(-50%, -14px) rotate(-2deg); background: var(--mx-lime); border: 1.5px solid var(--mx-ink); border-radius: 9px; padding: 4px 9px; font-size: 13px; font-weight: 700; line-height: 1.2; white-space: nowrap; box-shadow: 2px 2px 0 var(--mx-ink); }
.cp-thumbs { display: grid; gap: 8px; }
.cp-thumb { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 52px; padding: 5px 8px 5px 5px; border-radius: 12px; border: 2px solid transparent; background: #fff; box-shadow: inset 0 0 0 1px rgba(23, 48, 31, 0.25); cursor: pointer; font: 700 13px var(--body); color: var(--mx-ink); text-align: left; transition: transform 160ms var(--mx-ease-out), border-color 150ms ease; }
.cp-thumb img { flex: none; width: 40px; height: 40px; border-radius: 8px; object-fit: cover; object-position: top; }
.cp-thumb[aria-pressed="true"] { border-color: var(--mx-ink); background: var(--mx-lime); }
.cp-thumb:active { transform: scale(0.97); }
.cp-thumb:focus-visible, .cp-seg button:focus-visible, .cp-stepdot:focus-visible { outline: 3px solid var(--mx-leaf); outline-offset: 2px; }
.cp-gist { margin: 10px 24px 20px; font-size: 16px; line-height: 1.45; font-weight: 600; }
/* ServiceNow has no screens, so the before and after is a switch. */
.cp-diag { margin: 18px 24px 8px; border: 2px solid var(--mx-ink); border-radius: 14px; background: #fff; padding: 14px 16px 16px; }
.cp-diag-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.cp-diag h4 { margin: 0; font-family: var(--display); font-size: 17px; font-weight: 800; }
.cp-seg { display: inline-flex; padding: 3px; border-radius: 999px; border: 2px solid var(--mx-ink); }
.cp-seg button { min-height: 36px; padding: 0 14px; border: 0; border-radius: 999px; background: none; cursor: pointer; font: 700 14px var(--body); color: var(--mx-ink); transition: background-color 150ms ease, color 150ms ease; }
.cp-seg button[aria-pressed="true"] { background: var(--mx-ink); color: var(--mx-lime); }
.cp-grid { display: grid; grid-template-columns: repeat(15, 1fr); gap: 4px; max-width: 420px; }
.cp-grid i { aspect-ratio: 1; border-radius: 3px; background: #C9CFC0; }
.cp-grid i.on { background: var(--mx-leaf); }
.cp-stepsrow { display: flex; flex-wrap: wrap; gap: 8px; }
.cp-stepdot { width: 44px; height: 44px; border-radius: 999px; border: 2px solid var(--mx-leaf); background: #fff; color: var(--mx-ink); font: 800 15px var(--display); cursor: pointer; transition: transform 160ms var(--mx-ease-out), background-color 150ms ease, color 150ms ease; }
.cp-stepdot[aria-pressed="true"] { background: var(--mx-leaf); color: var(--mx-lime); }
.cp-stepdot:active { transform: scale(0.94); }
.cp-diag p { margin: 12px 0 0; font-size: 15px; line-height: 1.4; min-height: 2.8em; }
.cp-diag p b { font-family: var(--display); font-size: 17px; }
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
  .cp-stage { grid-template-columns: minmax(0, 1fr); gap: 0; padding: 14px 18px 8px; }
  .cp-thumbs { order: -1; }
  .cp-shot { margin-top: 52px; }
  .cp-shot img { height: 260px; }
  .cp-shot.is-square img { height: 220px; }
  .cp-thumbs { grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
  .cp-thumb { min-height: 44px; font-size: 12px; }
  .cp-thumb img { width: 30px; height: 30px; }
  .cp-gist { margin: 8px 18px 16px; }
  .cp-diag { margin: 14px 18px 8px; }
  .cp-actions { padding: 14px 18px 18px; }
  .cp-actions .cp-btn { flex: 1 1 auto; }
}
@media (prefers-reduced-motion: reduce) {
  .cp-x, .cp-btn { transition: none; }
}
`;

/* A curved, hand-drawn arrow from the note (above the image) to the spot it names. */
function Arrow({ pin, at, w, h }) {
  const r = w / h;
  const H = 100 / r;
  /* Rough on-screen width, to keep the head and the gap to the dot a steady size. */
  const px = r > 1.2 ? 460 : r > 0.8 ? 280 * r : 320 * r;
  const u = 100 / px;
  const sx = pin, sy = -2;
  const dx0 = at[0], dy0 = (at[1] / 100) * H;
  const bend = dx0 > sx ? -14 : 14;
  const cx = sx + (dx0 - sx) * 0.25 + bend, cy = sy + (dy0 - sy) * 0.45;
  const ang = Math.atan2(dy0 - cy, dx0 - cx);
  const gap = 19 * u;
  const tx = dx0 - gap * Math.cos(ang), ty = dy0 - gap * Math.sin(ang);
  if (ty <= sy + 2 * u) return null;
  const L = 9 * u;
  const h1 = [tx - L * Math.cos(ang - 0.5), ty - L * Math.sin(ang - 0.5)];
  const h2 = [tx - L * Math.cos(ang + 0.5), ty - L * Math.sin(ang + 0.5)];
  const d = `M${sx} ${sy} Q${cx} ${cy} ${tx} ${ty} M${h1[0]} ${h1[1]} L${tx} ${ty} L${h2[0]} ${h2[1]}`;
  return (
    <svg className="cp-arrow" viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {/* Ink outline with a lime core reads on both light and dark screenshots. */}
      <path d={d} fill="none" stroke="#17301F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      <path d={d} fill="none" stroke="#CBD981" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* Numbers count up when the preview opens. Only a plain leading figure animates. */
function Num({ v, reduced }) {
  const m = /^([~$]?)(\d[\d,]*)(\D.*)?$/.exec(v);
  const ref = useRef(null);
  useEffect(() => {
    if (!m || reduced || v.includes(" to ")) return undefined;
    const target = Number(m[2].replace(/,/g, ""));
    const c = animate(0, target, {
      duration: 0.7, ease: EASE,
      onUpdate: (x) => { if (ref.current) ref.current.textContent = `${m[1]}${Math.round(x).toLocaleString()}${m[3] || ""}`; },
    });
    return () => c.stop();
  }, [v, reduced]); // eslint-disable-line react-hooks/exhaustive-deps
  return <b ref={ref}>{v}</b>;
}

function Stage({ shots }) {
  const [si, setSi] = useState(0);
  const [ni, setNi] = useState(0);
  const shot = shots[si];
  const spot = shot.spots[ni];
  const r = shot.w / shot.h;
  const kind = r > 1.2 ? " is-wide" : r > 0.8 ? " is-square" : "";
  /* The note sits above the image, nudged toward the middle so it never clips. */
  const pin = Math.min(72, Math.max(28, spot.at[0] + (spot.at[0] > 50 ? -18 : 18)));
  return (
    <>
      <div className="cp-stage">
        <figure className={`cp-shot kit${kind}`}>
          <img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} decoding="async" />
          <Arrow pin={pin} at={spot.at} w={shot.w} h={shot.h} />
          <span className="cp-note" style={{ left: `${pin}%` }} aria-live="polite">{spot.text}</span>
          {shot.spots.map((s, k) => (
            <button key={s.text} type="button" className="kit-dot" style={{ left: `${s.at[0]}%`, top: `${s.at[1]}%` }} aria-pressed={k === ni} aria-label={`Note ${k + 1}: ${s.text}`} onClick={() => setNi(k)}>
              <i>{k + 1}</i>
            </button>
          ))}
        </figure>
        <div className="cp-thumbs" role="group" aria-label="Samples">
          {shots.map((s, k) => (
            <button key={s.label} type="button" className="cp-thumb" aria-pressed={k === si} onClick={() => { setSi(k); setNi(0); }}>
              <img src={s.src} alt="" width="40" height="40" loading="lazy" decoding="async" />
              {s.label}
            </button>
          ))}
        </div>
      </div>
      
    </>
  );
}

function SnDiagram({ steps }) {
  const [after, setAfter] = useState(false);
  const [i, setI] = useState(0);
  return (
    <div className="cp-diag">
      <div className="cp-diag-top">
        <h4>{after ? "After: a path you earn" : "Before: open nomination"}</h4>
        <div className="cp-seg" role="group" aria-label="Before or after">
          <button type="button" aria-pressed={!after} onClick={() => setAfter(false)}>Before</button>
          <button type="button" aria-pressed={after} onClick={() => setAfter(true)}>After</button>
        </div>
      </div>
      {!after ? (
        <>
          {/* 45 squares stand for ~450 profiles; 4 lit = roughly the 5 to 10% in use. */}
          <div className="cp-grid" aria-hidden="true">{Array.from({ length: 45 }, (_, k) => <i key={k} className={k % 12 === 3 ? "on" : ""} />)}</div>
          <p><b>~450 profiles.</b> 90 to 95% dormant.</p>
        </>
      ) : (
        <>
          <div className="cp-stepsrow" role="group" aria-label="The 8 steps">
            {steps.map((s, k) => (
              <button key={s.label} type="button" className="cp-stepdot" aria-pressed={k === i} aria-label={`Step ${k + 1}: ${s.label}`} onClick={() => setI(k)}>{k + 1}</button>
            ))}
          </div>
          <p aria-live="polite"><b>{steps[i].label}.</b> {steps[i].by}.</p>
        </>
      )}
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
                {data.nums.map((n) => <li key={n.l}><Num v={n.v} reduced={reduced} /><span>{n.l}</span></li>)}
              </ul>
            )}

            {data.diagram === "servicenow" ? <SnDiagram steps={data.steps} /> : <Stage key={data.title + data.gist} shots={data.shots} />}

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
