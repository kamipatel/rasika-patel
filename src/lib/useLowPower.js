import { useEffect, useState } from "react";

/*
 * True on devices that should get stills instead of animation: data saver on,
 * very little memory or CPU, or a measured frame rate well under 60 fps.
 * The frame check runs once per visit (about a second) and is remembered.
 */
const KEY = "rk-low-power";

function staticHint() {
  if (typeof navigator === "undefined") return false;
  const c = navigator.connection;
  if (c && c.saveData) return true;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return true;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return true;
  return false;
}

export function readLowPower() {
  if (typeof window === "undefined") return false;
  try {
    const forced = new URLSearchParams(window.location.search).get("still");
    if (forced === "1") return true;
    if (forced === "0") return false;
    const saved = sessionStorage.getItem(KEY);
    if (saved) return saved === "1";
  } catch { /* private mode */ }
  return staticHint();
}

export default function useLowPower() {
  const [low, setLow] = useState(readLowPower);

  useEffect(() => {
    if (low) return undefined;
    try { if (sessionStorage.getItem(KEY)) return undefined; } catch { /* ignore */ }
    let raf = 0;
    let last = 0;
    let frames = 0;
    let slow = 0;
    let start = 0;
    const tick = (t) => {
      if (!start) { start = t; last = t; raf = requestAnimationFrame(tick); return; }
      const dt = t - last;
      last = t;
      // skip frames from a hidden tab or a long task at load
      if (dt < 250) { frames += 1; if (dt > 34) slow += 1; }
      if (t - start < 1400 || frames < 30) { raf = requestAnimationFrame(tick); return; }
      const isSlow = slow / frames > 0.4; // more than 40% of frames under 30 fps
      try { sessionStorage.setItem(KEY, isSlow ? "1" : "0"); } catch { /* ignore */ }
      if (isSlow) setLow(true);
    };
    const begin = () => { raf = requestAnimationFrame(tick); };
    // wait for the page to settle so loading work is not counted
    const timer = setTimeout(begin, 1800);
    return () => { clearTimeout(timer); cancelAnimationFrame(raf); };
  }, [low]);

  return low;
}
