import { useEffect, useId, useRef, useState } from "react";

/*
 * Liquid Glass surface. Sits behind its children and bends whatever scrolls
 * underneath: the rim works like the edge of a thick lens.
 *
 * How: a displacement map is drawn once for the element's size (red = sideways
 * push, green = up/down push, strongest at the rim) and fed to an SVG filter
 * used as a backdrop-filter. Only Chromium runs SVG filters on the backdrop,
 * so Safari and Firefox get frosted glass (blur + saturate) with the same
 * highlights. `still` drops the backdrop work entirely for slow phones.
 */

const canRefract = () =>
  typeof window !== "undefined" &&
  (!!window.chrome || !!navigator.userAgentData) &&
  typeof CSS !== "undefined" && CSS.supports("backdrop-filter", "blur(1px)");

function buildMap(w, h, radius, bevel) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const img = ctx.createImageData(w, h);
  const d = img.data;
  const hw = w / 2;
  const hh = h / 2;
  const rad = Math.min(radius, hw, hh);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      // signed distance to a rounded rectangle, and the direction to its edge
      const px = Math.abs(x + 0.5 - hw) - (hw - rad);
      const py = Math.abs(y + 0.5 - hh) - (hh - rad);
      const qx = Math.max(px, 0);
      const qy = Math.max(py, 0);
      const outside = Math.hypot(qx, qy);
      const dist = outside + Math.min(Math.max(px, py), 0) - rad; // negative inside
      let nx = 0;
      let ny = 0;
      if (outside > 0.0001) { nx = qx / outside; ny = qy / outside; }
      else if (px > py) nx = 1; else ny = 1;
      if (x + 0.5 < hw) nx = -nx;
      if (y + 0.5 < hh) ny = -ny;
      const t = Math.min(1, Math.max(0, 1 + dist / bevel)); // 0 in the flat middle, 1 at the rim
      const m = t * t * t;
      const i = (y * w + x) * 4;
      // pull the picture in from just outside the rim, like a thick glass edge
      d[i] = 128 + nx * m * 127;
      d[i + 1] = 128 + ny * m * 127;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c.toDataURL("image/png");
}

export default function LiquidGlass({ still = false, radius = 999, strength = 46, blur = 2.5, tint = 0.66, className = "", style }) {
  const ref = useRef(null);
  const id = `lg-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [map, setMap] = useState(null);
  const refract = !still && canRefract();

  useEffect(() => {
    if (!refract) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    let timer = 0;
    const make = () => {
      const w = Math.round(el.offsetWidth);
      const h = Math.round(el.offsetHeight);
      if (w < 8 || h < 8) return;
      setMap({ w, h, url: buildMap(w, h, radius, Math.min(h * 0.46, 30)) });
    };
    make();
    const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(make, 120); });
    ro.observe(el);
    return () => { ro.disconnect(); clearTimeout(timer); };
  }, [refract, radius]);

  const backdrop = still
    ? "none"
    : refract && map
      ? `url(#${id}) blur(${blur}px) saturate(1.7)`
      : "blur(14px) saturate(1.7)";

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className={`lg ${className}`}
      style={{
        position: "absolute", inset: 0, borderRadius: radius, pointerEvents: "none", overflow: "hidden",
        backdropFilter: backdrop, WebkitBackdropFilter: backdrop === "none" ? "none" : refract && map ? backdrop : "blur(14px) saturate(1.7)",
        background: still
          ? "var(--mx-foam)"
          : `linear-gradient(180deg in oklch, rgb(var(--lg-rgb, 251 253 244) / ${tint + 0.08}) 0%, rgb(var(--lg-rgb, 251 253 244) / ${tint - 0.06}) 55%, rgb(var(--lg-rgb, 251 253 244) / ${tint}) 100%)`,
        boxShadow: [
          "inset 0 1.5px 0 rgba(255,255,255,0.9)",          // top highlight
          "inset 0 -1.5px 1px rgba(23,48,31,0.10)",         // bottom edge
          "inset 0 0 0 1px rgba(255,255,255,0.35)",         // rim
          "inset 0 10px 18px -10px rgba(255,255,255,0.65)", // soft sheen
        ].join(", "),
        ...style,
      }}
    >
      {refract && map && (
        <svg width="0" height="0" style={{ position: "absolute" }} focusable="false">
          <filter id={id} x="0" y="0" width={map.w} height={map.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={map.url} x="0" y="0" width={map.w} height={map.h} result="map" preserveAspectRatio="none" />
            <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
    </span>
  );
}
