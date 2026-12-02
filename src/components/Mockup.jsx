import { shots } from "../data/shots";

/*
 * Frames a project's real screenshot the way the work is actually seen: app
 * screens sit in phones, websites in browser windows, flyers and posts flat.
 * Pure CSS (see "mockup frames" in index.css). Images are decorative where a
 * visible title already names the project, so callers pass `decorative`.
 */
/* Seven channels converging on one box, drawn in the page's own colours. */
function Fan({ from, to }) {
  const W = 760, H = 340, pillW = 268, pillH = 34, gap = 8;
  const top = (H - (from.length * pillH + (from.length - 1) * gap)) / 2;
  const box = { x: 470, y: 112, w: 270, h: 116 };
  const tx = box.x, ty = box.y + box.h / 2;
  return (
    <svg className="mk-fan" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {from.map((label, i) => {
        const y = top + i * (pillH + gap), cy = y + pillH / 2;
        return (
          <g key={label}>
            <path d={`M${20 + pillW} ${cy} C ${380} ${cy}, ${400} ${ty}, ${tx} ${ty}`} fill="none" stroke="var(--mx-leaf)" strokeWidth="2.5" />
            <rect x="20" y={y} width={pillW} height={pillH} rx={pillH / 2} fill="var(--mx-foam)" stroke="var(--mx-ink)" strokeWidth="2" />
            <text x="40" y={cy + 6} className="mk-fan-t">{label}</text>
          </g>
        );
      })}
      <rect x={box.x + 6} y={box.y + 6} width={box.w} height={box.h} rx="18" fill="var(--mx-leaf)" />
      <rect x={box.x} y={box.y} width={box.w} height={box.h} rx="18" fill="var(--mx-ink)" />
      {to.map((line, i) => (
        <text key={line} x={box.x + box.w / 2} y={ty - 6 + i * 30} textAnchor="middle" className="mk-fan-b">{line}</text>
      ))}
    </svg>
  );
}

export default function Mockup({ slug, height = 290, decorative = false, eager = false }) {
  const shot = shots[slug];
  if (!shot) return null;
  const imgProps = (im) => ({
    src: im.src,
    alt: decorative ? "" : im.alt,
    loading: eager ? "eager" : "lazy",
    decoding: "async",
    draggable: false,
  });

  let body = null;
  if (shot.kind === "phones") {
    body = (
      <div className="mk-phones">
        {shot.images.map((im) => (
          <span className="mk-phone" key={im.src}><img {...imgProps(im)} /></span>
        ))}
      </div>
    );
  } else if (shot.kind === "browsers") {
    body = (
      <div className="mk-browsers">
        {shot.images.map((im) => (
          <span className="mk-browser" key={im.src}>
            <span className="mk-bar" aria-hidden="true">
              <i className="mk-dot" /><i className="mk-dot" /><i className="mk-dot" />
              <span className="mk-url">{im.url}</span>
            </span>
            <img {...imgProps(im)} />
          </span>
        ))}
      </div>
    );
  } else if (shot.kind === "poster") {
    body = <img className={`mk-poster${shot.square ? " mk-poster--sq" : ""}`} {...imgProps(shot.images[0])} />;
  } else if (shot.kind === "dark") {
    body = <img className="mk-dark-img" {...imgProps(shot.images[0])} />;
  } else if (shot.kind === "fan") {
    body = <Fan {...shot.fan} />;
  } else if (shot.kind === "search") {
    const q = shot.search;
    body = (
      <div className="mk-search">
        <div className="mk-q"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>{q.query}</div>
        <div className="mk-hit"><b>{q.site}</b><span className="mk-tag">{q.tag}</span><i /><i /></div>
        <div className="mk-miss"><i /><i /></div>
      </div>
    );
  } else if (shot.kind === "plate") {
    body = (
      <div className="mk-plate">
        <b>{shot.plate.top}</b>
        <i>{shot.plate.mid}</i>
        <b>{shot.plate.bottom}</b>
        {shot.note && <small>{shot.note}</small>}
      </div>
    );
  }

  return (
    <div className={`mk mk--${shot.kind}`} style={{ "--mk-h": `${height}px` }}>
      {body}
    </div>
  );
}
