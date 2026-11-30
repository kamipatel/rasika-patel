import { shots } from "../data/shots";

/*
 * Frames a project's real screenshot the way the work is actually seen: app
 * screens sit in phones, websites in browser windows, flyers and posts flat.
 * Pure CSS (see "mockup frames" in index.css). Images are decorative where a
 * visible title already names the project, so callers pass `decorative`.
 */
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
