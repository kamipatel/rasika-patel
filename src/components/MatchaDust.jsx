/*
 * Matcha dust: a single layer of tiny specks that twinkle at different
 * speeds. (The old three-layer pointer parallax was cut for restraint.)
 */

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

const LAYER = { n: 34, r: [1.2, 4.2], dur: 4.6, color: "#3F6B21", op: 0.45, seed: 43 };

function build(layer) {
  const rand = rng(layer.seed);
  return Array.from({ length: layer.n }, (_, i) => ({
    x: rand() * 100, y: rand() * 100,
    r: layer.r[0] + rand() * (layer.r[1] - layer.r[0]),
    delay: rand() * layer.dur,
    key: i,
  }));
}

const CSS = `
@keyframes md-twinkle { 0%, 100% { opacity: .15; } 50% { opacity: 1; } }
.md-speck { animation: md-twinkle var(--d) ease-in-out var(--delay) infinite; }
@media (prefers-reduced-motion: reduce) { .md-speck { animation: none; opacity: .6; } }
`;

export default function MatchaDust() {
  return (
    <div aria-hidden="true" style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none", overflow: "hidden" }}>
      <style>{CSS}</style>
      <svg width="100%" height="100%" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
        {build(LAYER).map((p) => (
          <circle key={p.key} className="md-speck" cx={`${p.x}%`} cy={`${p.y}%`} r={p.r} fill={LAYER.color} opacity={LAYER.op}
            style={{ "--d": `${LAYER.dur}s`, "--delay": `${p.delay}s` }} />
        ))}
      </svg>
    </div>
  );
}
