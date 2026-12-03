import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import "./kit.css";

/* A small hand icon so "tap" reads without a sentence. */
function TapIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 11V5a2 2 0 1 1 4 0v6" /><path d="M13 10a2 2 0 1 1 4 0v2" /><path d="M17 12a2 2 0 1 1 4 0v3a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3.4L5 14a2 2 0 0 1 3.4-2L9 13" />
    </svg>
  );
}
export function Hint({ children = "Tap" }) {
  return <span className="kit-hint"><TapIcon />{children}</span>;
}

/* Chips above, one line below. */
export function PickOne({ items, label, initial = 0, renderButton, renderPanel }) {
  const [i, setI] = useState(initial);
  const it = items[i];
  return (
    <div className="kit">
      <div className="kit-pick-row" role="group" aria-label={label}>
        {items.map((x, k) => (
          <button key={x.title || x.label || k} type="button" className="kit-pick-btn" aria-pressed={k === i} onClick={() => setI(k)}>
            {renderButton ? renderButton(x) : (x.title || x.label)}
          </button>
        ))}
      </div>
      <div className="kit-pick-panel" aria-live="polite">
        {renderPanel ? renderPanel(it) : <p>{it.text}</p>}
      </div>
    </div>
  );
}

/* Numbered steps on a line; arrows and dots both move it. */
export function Steps({ items, label, dotLabel }) {
  const [i, setI] = useState(0);
  const it = items[i];
  return (
    <div className="kit">
      <div className="kit-steps" role="group" aria-label={label}>
        {items.map((s, k) => (
          <button key={s.title || s.date} type="button" className={`kit-step${k < i ? " is-done" : ""}`} aria-pressed={k === i} aria-label={`Step ${k + 1}: ${s.title || s.date}`} onClick={() => setI(k)}>
            <span className="kit-step-dot" aria-hidden="true">{k + 1}</span>
            <span className="kit-step-label" aria-hidden="true">{dotLabel ? dotLabel(s) : s.title}</span>
          </button>
        ))}
      </div>
      <div className="kit-steps-panel" aria-live="polite">
        <h4>{it.title || it.date}</h4>
        <p>{it.text}</p>
      </div>
      <div className="kit-steps-nav">
        <button type="button" className="kit-arrow" aria-label="Previous step" disabled={i === 0} onClick={() => setI(i - 1)}>←</button>
        <button type="button" className="kit-arrow" aria-label="Next step" disabled={i === items.length - 1} onClick={() => setI(i + 1)}>→</button>
      </div>
    </div>
  );
}

/* Cards that turn over. front: { big?, title?, sub? }  back: { label?, text } */
export function Flips({ items, tone, hint = "Tap" }) {
  const [open, setOpen] = useState(() => new Set());
  const toggle = (k) => setOpen((prev) => { const n = new Set(prev); n.has(k) ? n.delete(k) : n.add(k); return n; });
  return (
    <div className="kit kit-flips" style={tone ? { "--tone": tone } : undefined}>
      {items.map((c, k) => (
        <button key={k} type="button" className="kit-flip" aria-pressed={open.has(k)} onClick={() => toggle(k)}>
          <span className="kit-flip-front">
            {c.big && <span className="kit-flip-big">{c.big}</span>}
            {c.title && <span className="kit-flip-title">{c.title}</span>}
            {c.sub && <span className="kit-flip-sub">{c.sub}</span>}
            <Hint>{c.hint || hint}</Hint>
          </span>
          <span className="kit-flip-back">
            {c.backLabel && <b>{c.backLabel}</b>}
            <em>{c.back}</em>
          </span>
        </button>
      ))}
    </div>
  );
}

/* Two states, one switch. options: [{ label, display, value, note }] */
export function BeforeAfter({ title, options, takeaway, initial = 0 }) {
  const [i, setI] = useState(initial);
  const max = Math.max(...options.map((o) => o.value));
  const o = options[i];
  return (
    <div className="kit kit-ba">
      <div className="kit-ba-top">
        <span className="kit-hint" style={{ textTransform: "none", letterSpacing: "0.02em" }}>{title}</span>
        <div className="kit-seg" role="group" aria-label={title}>
          {options.map((x, k) => (
            <button key={x.label} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.label}</button>
          ))}
        </div>
      </div>
      <div className="kit-ba-num" aria-live="polite">{o.display}</div>
      <div className="kit-ba-track" aria-hidden="true">
        <div className="kit-ba-fill" style={{ transform: `scaleX(${Math.max(0.03, o.value / max)})` }} />
      </div>
      {o.note && <p className="kit-ba-note">{o.note}</p>}
      {takeaway && i === options.length - 1 && <p className="kit-ba-take">{takeaway}</p>}
    </div>
  );
}

/* Dots on an image. spots: [{ x, y, text }] in percent. */
export function Hotspots({ src, alt, spots, active, onPick, width, height, eager }) {
  return (
    <span className="kit kit-hot">
      <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" />
      {spots.map((s, k) => (
        <button key={s.text} type="button" className="kit-dot" style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-pressed={k === active} aria-label={`Note ${k + 1}: ${s.text}`} onClick={() => onPick(k)}>
          <i>{k + 1}</i>
        </button>
      ))}
    </span>
  );
}

/* Tabs, one phone, numbered notes that match the dots. */
export function ScreenExplorer({ screens, label }) {
  const [si, setSi] = useState(0);
  const [ni, setNi] = useState(0);
  const sc = screens[si];
  return (
    <div className="kit kit-screens">
      <div className="kit-screens-phone">
        <Hotspots src={sc.src} alt={sc.alt} spots={sc.spots} active={ni} onPick={setNi} width={750} height={1624} />
      </div>
      <div>
        <div className="kit-pick-row" role="group" aria-label={label}>
          {screens.map((s, k) => (
            <button key={s.label} type="button" className="kit-pick-btn" aria-pressed={k === si} onClick={() => { setSi(k); setNi(0); }}>{s.label}</button>
          ))}
        </div>
        <ul className="kit-notes">
          {sc.spots.map((s, k) => (
            <li key={s.text}>
              <button type="button" className="kit-note" aria-pressed={k === ni} onClick={() => setNi(k)}><b aria-hidden="true">{k + 1}</b>{s.text}</button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* Bars you can tap. bars: [{ label, value, note? }] */
export function TapBars({ title, bars, initial, unit = "" }) {
  const start = initial != null ? bars.findIndex((b) => b.label === initial) : bars.reduce((m, b, k) => (b.value > bars[m].value ? k : m), 0);
  const [i, setI] = useState(Math.max(0, start));
  const max = Math.max(...bars.map((b) => b.value));
  const b = bars[i];
  return (
    <figure className="kit" style={{ margin: 0 }}>
      <figcaption className="kit-hint" style={{ textTransform: "none", letterSpacing: "0.02em" }}>{title}</figcaption>
      <div className="kit-bars-read" aria-live="polite">
        <strong>{b.value.toLocaleString()}{unit}</strong>
        <span>{b.label}{b.note ? `: ${b.note}` : ""}</span>
      </div>
      <div className="kit-bars" role="group" aria-label={title}>
        {bars.map((x, k) => (
          <button key={x.label} type="button" className="kit-bar" aria-pressed={k === i} aria-label={`${x.label}: ${x.value.toLocaleString()}${unit}`} onClick={() => setI(k)} onMouseEnter={() => setI(k)}>
            <span className="kit-bar-fill" style={{ height: `${Math.max(4, (x.value / max) * 100)}%` }} />
            <span className="kit-bar-label" aria-hidden="true">{x.label}</span>
          </button>
        ))}
      </div>
    </figure>
  );
}

/* Full-screen image viewer with arrows and Esc. */
export function Zoom({ images, index, onClose, onIndex }) {
  const closeRef = useRef(null);
  const open = index != null;
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    const lenis = window.__lenis; lenis?.stop?.();
    const t = setTimeout(() => closeRef.current?.focus(), 0);
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % images.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + images.length) % images.length);
    };
    document.addEventListener("keydown", onKey);
    return () => { clearTimeout(t); document.removeEventListener("keydown", onKey); lenis?.start?.(); prev?.focus?.(); };
  }, [open, index, images.length, onClose, onIndex]);
  if (!open || typeof document === "undefined") return null;
  const im = images[index];
  return createPortal(
    <div className="kit-zoom" role="dialog" aria-modal="true" aria-label="Image viewer" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <img src={im.src} alt={im.alt || ""} />
      <button ref={closeRef} type="button" className="kit-zoom-x" aria-label="Close" onClick={onClose}>×</button>
      {images.length > 1 && (
        <>
          <button type="button" className="kit-zoom-nav" style={{ left: 16 }} aria-label="Previous image" onClick={() => onIndex((index - 1 + images.length) % images.length)}>←</button>
          <button type="button" className="kit-zoom-nav" style={{ right: 16 }} aria-label="Next image" onClick={() => onIndex((index + 1) % images.length)}>→</button>
        </>
      )}
    </div>,
    document.body
  );
}
