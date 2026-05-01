// ─────────────────────────────────────────────────────────────────────────────
//  Kyma Components — 50 variants of a 5×5 dot-grid wave
//
//  Each variant declares ONE of three engines:
//    "delay"      — CSS keyframe + per-dot animation-delay (static formula)
//    "continuous" — JS rAF (or SMIL sampling) — opacity = f(r, c, t)
//    "mask"       — only mask cells animate, all in sync
//
//  Position helpers used in every formula:
//    r, c        — 0..4
//    dr = r − 2  — signed row distance from center (−2..2)
//    dc = c − 2  — signed col distance from center
// ─────────────────────────────────────────────────────────────────────────────

export const N = 5;
export const CENTER = (N - 1) / 2;
export const DIM = 0.18;
export const ON = 1.0;

// Bloom keyframe shared by all "delay" and "mask" variants.
//   0%    → dim
//   20%   → on
//   60%   → on (held)
//   75%   → dim
//   100%  → dim (rest)
export const BLOOM_KEYFRAME = {
  values: [DIM, ON, ON, DIM, DIM],
  keyTimes: [0, 0.2, 0.6, 0.75, 1.0],
};

// Build a delay function from an "order" function over the grid.
// The output delay is normalized so the slowest cell starts at
// `prebloomFraction * duration` seconds.
export function normalizeOrder(orderFn, prebloomFraction = 0.30) {
  const values = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      values.push({ r, c, v: orderFn(r, c) });
    }
  }
  const minV = Math.min(...values.map((x) => x.v));
  const maxV = Math.max(...values.map((x) => x.v));
  const span = maxV - minV || 1;
  return (r, c, durationSec) => {
    const v = orderFn(r, c);
    const t = (v - minV) / span;
    return t * prebloomFraction * durationSec;
  };
}

export const variants = [
  // ── Distance metrics (concentric expansion) ──
  {
    name: 'Chebyshev',
    tag: 'distance · L∞',
    formula: 'd = max(|Δr|, |Δc|)',
    engine: 'delay',
    delay: normalizeOrder((r, c) => Math.max(Math.abs(r - CENTER), Math.abs(c - CENTER))),
  },
  {
    name: 'Manhattan',
    tag: 'distance · L¹',
    formula: 'd = |Δr| + |Δc|',
    engine: 'delay',
    delay: normalizeOrder((r, c) => Math.abs(r - CENTER) + Math.abs(c - CENTER)),
  },
  {
    name: 'Euclidean',
    tag: 'distance · L²',
    formula: 'd = √(Δr² + Δc²)',
    engine: 'delay',
    delay: normalizeOrder((r, c) => Math.hypot(r - CENTER, c - CENTER)),
  },
  {
    name: 'Minkowski p=4',
    tag: 'distance · L⁴',
    formula: 'd = (|Δr|⁴ + |Δc|⁴)^¼',
    engine: 'delay',
    delay: normalizeOrder((r, c) =>
      Math.pow(Math.pow(Math.abs(r - CENTER), 4) + Math.pow(Math.abs(c - CENTER), 4), 0.25)
    ),
  },
  {
    name: 'Inverse Chebyshev',
    tag: 'distance · outward-flipped',
    formula: 'd = 2 − max(|Δr|, |Δc|)',
    engine: 'delay',
    delay: normalizeOrder((r, c) => 2 - Math.max(Math.abs(r - CENTER), Math.abs(c - CENTER))),
  },
  {
    name: 'Hyperbolic',
    tag: 'distance · product',
    formula: 'd = |Δr| · |Δc|',
    engine: 'delay',
    delay: normalizeOrder((r, c) => Math.abs(r - CENTER) * Math.abs(c - CENTER)),
  },

  // ── Cartesian sweeps ──
  { name: 'Row sweep', tag: 'sweep · vertical', formula: 'd = r', engine: 'delay',
    delay: normalizeOrder((r) => r) },
  { name: 'Column sweep', tag: 'sweep · horizontal', formula: 'd = c', engine: 'delay',
    delay: normalizeOrder((_r, c) => c) },
  { name: 'Diagonal sweep', tag: 'sweep · diagonal', formula: 'd = r + c', engine: 'delay',
    delay: normalizeOrder((r, c) => r + c) },
  { name: 'Anti-diagonal', tag: 'sweep · anti-diagonal', formula: 'd = (4 − r) + c', engine: 'delay',
    delay: normalizeOrder((r, c) => (4 - r) + c) },

  // ── Polar / angular ──
  {
    name: 'Clock',
    tag: 'polar · angular',
    formula: 'θ = atan2(Δr, Δc), normalized to [0, 1)',
    engine: 'delay',
    delay: normalizeOrder((r, c) => {
      const dr = r - CENTER, dc = c - CENTER;
      if (dr === 0 && dc === 0) return -1;
      return (Math.atan2(dr, dc) + Math.PI) / (2 * Math.PI);
    }),
  },
  {
    name: 'Spiral',
    tag: 'polar · galactic',
    formula: 'd = √(Δr²+Δc²) + θ/(2π) · 1.2',
    engine: 'delay',
    delay: normalizeOrder((r, c) => {
      const dr = r - CENTER, dc = c - CENTER;
      const radial = Math.hypot(dr, dc);
      const angular = (Math.atan2(dr, dc) + Math.PI) / (2 * Math.PI);
      return radial + angular * 1.2;
    }),
  },

  // ── Discrete index orderings ──
  {
    name: 'Snake',
    tag: 'order · boustrophedon',
    formula: 'idx = r·5 + (r even ? c : 4−c)',
    engine: 'delay',
    delay: normalizeOrder((r, c) => r * N + (r % 2 === 0 ? c : N - 1 - c)),
  },
  {
    name: 'Random',
    tag: 'order · shuffled',
    formula: 'idx = shuffle(0..24)',
    engine: 'delay',
    delay: (() => {
      const idx = Array.from({ length: N * N }, (_, i) => i);
      for (let i = idx.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [idx[i], idx[j]] = [idx[j], idx[i]];
      }
      const orderMap = new Map();
      idx.forEach((cell, order) => orderMap.set(cell, order));
      return normalizeOrder((r, c) => orderMap.get(r * N + c));
    })(),
  },

  // ── Continuous time-domain ──
  {
    name: 'Sine ripple',
    tag: 'continuous · wave',
    formula: 'a = sin(ωt − k·d)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const d = Math.hypot(r - CENTER, c - CENTER);
      const omega = (2 * Math.PI) / dur;
      const k = 1.4;
      const v = Math.sin(omega * t - k * d);
      return DIM + (ON - DIM) * Math.max(0, (v + 1) / 2);
    },
  },
  {
    name: 'Plasma',
    tag: 'continuous · interference',
    formula: 'a = (sin(r+t) + sin(c+t) + sin(d+t)) / 3',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const d = Math.hypot(r - CENTER, c - CENTER);
      const v =
        (Math.sin(r * 0.9 + omega * t) +
          Math.sin(c * 0.9 + omega * t * 1.3) +
          Math.sin(d * 1.2 + omega * t * 0.7)) /
        3;
      return DIM + (ON - DIM) * (v + 1) / 2;
    },
  },
  {
    name: 'Lissajous',
    tag: 'continuous · parametric tracer',
    formula: 'tracer at (sin(at), cos(bt)) — a:b = 3:2',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const a = 3, b = 2;
      const tx = CENTER + 2 * Math.sin(a * omega * t);
      const ty = CENTER + 2 * Math.cos(b * omega * t);
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Heart curve',
    tag: 'continuous · parametric tracer',
    formula: '(16sin³t, 13cos t − 5cos 2t − 2cos 3t − cos 4t)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const hx = 16 * Math.pow(Math.sin(u), 3);
      const hy = 13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u);
      const tx = CENTER + (hx / 17) * 2;
      const ty = CENTER + (-hy / 17) * 2;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.85;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },

  // ── Heartbeats / pulses ──
  {
    name: 'Heartbeat',
    tag: 'continuous · double-pulse',
    formula: 'lub + dub: two staggered Gaussians per cycle',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const cyc = ((t % dur) + dur) % dur;
      const d = Math.hypot(r - CENTER, c - CENTER);
      const sigma = 0.10 * dur;
      const lubT = 0.18 * dur + d * 0.04 * dur;
      const dubT = 0.32 * dur + d * 0.04 * dur;
      const lub = Math.exp(-((cyc - lubT) ** 2) / (2 * sigma * sigma));
      const dub = Math.exp(-((cyc - dubT) ** 2) / (2 * sigma * sigma));
      return DIM + (ON - DIM) * Math.min(1, Math.max(lub, dub * 0.85));
    },
  },
  {
    name: 'Cardioid',
    tag: 'continuous · parametric tracer',
    formula: 'r = a(1 − cos θ)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const a = 1.1;
      const rad = a * (1 - Math.cos(u));
      const tx = CENTER + rad * Math.cos(u) * 1.6;
      const ty = CENTER - rad * Math.sin(u) * 1.6;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.8;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Rose r=cos(3θ)',
    tag: 'continuous · parametric tracer',
    formula: 'three-petaled rose curve',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const rad = Math.cos(3 * u);
      const tx = CENTER + rad * Math.cos(u) * 2.0;
      const ty = CENTER + rad * Math.sin(u) * 2.0;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Lemniscate ∞',
    tag: 'continuous · parametric tracer',
    formula: 'figure-8: x = sin t / (1+cos²t), y = sin t·cos t / (1+cos²t)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const denom = 1 + Math.cos(u) * Math.cos(u);
      const tx = CENTER + (Math.sin(u) / denom) * 2.0;
      const ty = CENTER + ((Math.sin(u) * Math.cos(u)) / denom) * 2.0;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Astroid',
    tag: 'continuous · parametric tracer',
    formula: '4-cusp star: x = cos³t, y = sin³t',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const tx = CENTER + Math.pow(Math.cos(u), 3) * 2.0;
      const ty = CENTER + Math.pow(Math.sin(u), 3) * 2.0;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Butterfly',
    tag: 'continuous · parametric tracer',
    formula: 'x = sin t · (e^cos t − 2cos 4t − sin⁵(t/12))',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const u = (t / dur) * 2 * Math.PI;
      const k = Math.exp(Math.cos(u)) - 2 * Math.cos(4 * u) - Math.pow(Math.sin(u / 12), 5);
      const bx = Math.sin(u) * k;
      const by = Math.cos(u) * k;
      const tx = CENTER + (bx / 5) * 2.0;
      const ty = CENTER - (by / 5) * 2.0;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.75;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },

  // ── Wave physics ──
  {
    name: 'Standing wave',
    tag: 'continuous · wave',
    formula: 'a = sin(ωt) · cos(k · d)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const k = 1.2;
      const d = Math.hypot(r - CENTER, c - CENTER);
      const v = Math.sin(omega * t) * Math.cos(k * d);
      return DIM + (ON - DIM) * (v + 1) / 2;
    },
  },
  {
    name: 'Two-source interference',
    tag: 'continuous · wave',
    formula: 'a = ½(sin(ωt − kd₁) + sin(ωt − kd₂))',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const k = 1.4;
      const d1 = Math.hypot(r - 0, c - 0);
      const d2 = Math.hypot(r - 4, c - 4);
      const v = (Math.sin(omega * t - k * d1) + Math.sin(omega * t - k * d2)) / 2;
      return DIM + (ON - DIM) * Math.max(0, (v + 1) / 2);
    },
  },
  {
    name: 'Pulsar',
    tag: 'continuous · oscillator',
    formula: 'col 2 ↔ row 2 (alternating cross)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const v = Math.sin(omega * t);
      const inV = c === 2;
      const inH = r === 2;
      const vert = inV ? Math.max(0, v) : 0;
      const horz = inH ? Math.max(0, -v) : 0;
      return DIM + (ON - DIM) * Math.max(vert, horz);
    },
  },
  {
    name: 'Voronoi (3 seeds)',
    tag: 'continuous · multi-source',
    formula: 'each cell pulses with nearest of 3 seeds',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const seeds = [[0, 0], [0, 4], [4, 2]];
      let bestD = Infinity, bestI = 0;
      for (let i = 0; i < seeds.length; i++) {
        const d = Math.hypot(r - seeds[i][0], c - seeds[i][1]);
        if (d < bestD) { bestD = d; bestI = i; }
      }
      const seedPhase = bestI / seeds.length;
      const cyc = (((t / dur) - seedPhase) % 1 + 1) % 1;
      const phase = cyc - bestD * 0.10;
      const v = Math.sin(2 * Math.PI * phase);
      return DIM + (ON - DIM) * Math.max(0, v);
    },
  },

  // ── Shape masks ──
  {
    name: 'Heart mask',
    tag: 'mask · synced pulse',
    formula: 'only cells in the heart silhouette',
    engine: 'mask',
    mask: (r, c) => {
      const heart = [
        [0, 1, 0, 1, 0],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [0, 1, 1, 1, 0],
        [0, 0, 1, 0, 0],
      ];
      return heart[r][c] === 1;
    },
  },
  { name: 'Plus mask', tag: 'mask · synced pulse', formula: 'r === 2 || c === 2',
    engine: 'mask', mask: (r, c) => r === 2 || c === 2 },
  { name: 'X mask', tag: 'mask · synced pulse', formula: 'r === c || r + c === 4',
    engine: 'mask', mask: (r, c) => r === c || r + c === 4 },

  // ── Random / chaos ──
  {
    name: 'Twinkle',
    tag: 'continuous · stochastic',
    formula: 'each dot has its own random period and phase',
    engine: 'continuous',
    opacity: (() => {
      const params = Array.from({ length: N * N }, () => ({
        period: 1.4 + Math.random() * 1.8,
        phase: Math.random() * 2 * Math.PI,
      }));
      return (r, c, t, dur) => {
        const p = params[r * N + c];
        const omega = (2 * Math.PI) / (dur * p.period);
        const v = Math.sin(omega * t + p.phase);
        return DIM + (ON - DIM) * Math.max(0, v);
      };
    })(),
  },

  // ── Number-theoretic ──
  {
    name: 'Fibonacci order',
    tag: 'order · number-theoretic',
    formula: 'order = fib(idx) mod 25',
    engine: 'delay',
    delay: (() => {
      const fibs = [0, 1];
      for (let i = 2; i < N * N; i++) fibs.push(fibs[i - 1] + fibs[i - 2]);
      const orderMap = new Map();
      const cells = Array.from({ length: N * N }, (_, i) => ({ i, v: fibs[i] % (N * N) }));
      cells.sort((a, b) => a.v - b.v).forEach((cell, order) => orderMap.set(cell.i, order));
      return normalizeOrder((r, c) => orderMap.get(r * N + c));
    })(),
  },
  {
    name: 'Phyllotaxis',
    tag: 'order · golden angle',
    formula: 'order = (idx · 137.5°) mod 360°',
    engine: 'delay',
    delay: (() => {
      const golden = 137.50776;
      const cells = Array.from({ length: N * N }, (_, i) => ({ i, v: (i * golden) % 360 }));
      const orderMap = new Map();
      cells.sort((a, b) => a.v - b.v).forEach((cell, order) => orderMap.set(cell.i, order));
      return normalizeOrder((r, c) => orderMap.get(r * N + c));
    })(),
  },
  {
    name: 'π digits',
    tag: 'order · transcendental',
    formula: 'order by 25 digits of π',
    engine: 'delay',
    delay: (() => {
      const piDigits = '3141592653589793238462643';
      const cells = Array.from({ length: N * N }, (_, i) => ({ i, d: parseInt(piDigits[i], 10) }));
      const orderMap = new Map();
      cells.sort((a, b) => a.d - b.d || a.i - b.i).forEach((cell, order) => orderMap.set(cell.i, order));
      return normalizeOrder((r, c) => orderMap.get(r * N + c));
    })(),
  },
  {
    name: 'Popcount',
    tag: 'order · binary',
    formula: 'order by 1-bit count of cell index',
    engine: 'delay',
    delay: (() => {
      const popcount = (n) => { let p = 0; while (n) { p += n & 1; n >>= 1; } return p; };
      const cells = Array.from({ length: N * N }, (_, i) => ({ i, p: popcount(i) }));
      const orderMap = new Map();
      cells.sort((a, b) => a.p - b.p || a.i - b.i).forEach((cell, order) => orderMap.set(cell.i, order));
      return normalizeOrder((r, c) => orderMap.get(r * N + c));
    })(),
  },

  // ── More tracers ──
  {
    name: 'Logarithmic spiral',
    tag: 'continuous · parametric tracer',
    formula: 'r = a·θ, two rotations per cycle',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const u = (t / dur) % 1;
      const theta = u * 4 * Math.PI;
      const radius = 0.2 + u * 1.8;
      const tx = CENTER + radius * Math.cos(theta);
      const ty = CENTER + radius * Math.sin(theta);
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Limaçon',
    tag: 'continuous · parametric tracer',
    formula: 'r = a + b·cos θ (pinched cardioid)',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const a = 0.5, b = 1.0;
      const rad = a + b * Math.cos(u);
      const tx = CENTER + rad * Math.cos(u) * 1.4;
      const ty = CENTER + rad * Math.sin(u) * 1.4;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },
  {
    name: 'Hypocycloid (5 cusps)',
    tag: 'continuous · parametric tracer',
    formula: '5-cusp star: x = 4cos t + cos 4t, y = 4sin t − sin 4t',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const u = omega * t;
      const hx = 4 * Math.cos(u) + Math.cos(4 * u);
      const hy = 4 * Math.sin(u) - Math.sin(4 * u);
      const tx = CENTER + (hx / 5) * 2.0;
      const ty = CENTER + (hy / 5) * 2.0;
      const dist = Math.hypot(r - ty, c - tx);
      const sigma = 0.7;
      return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
    },
  },

  // ── Cellular automata ──
  {
    name: 'Conway blinker',
    tag: 'cellular · period-2 oscillator',
    formula: 'horizontal 3-cell ↔ vertical 3-cell',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const v = Math.sin(omega * t);
      const inHoriz = r === 2 && c >= 1 && c <= 3;
      const inVert = c === 2 && r >= 1 && r <= 3;
      const horizI = inHoriz ? Math.max(0, v) : 0;
      const vertI = inVert ? Math.max(0, -v) : 0;
      return DIM + (ON - DIM) * Math.max(horizI, vertI);
    },
  },
  {
    name: 'Sierpinski (Rule 90)',
    tag: 'cellular · 1D automaton',
    formula: 'next[i] = prev[i−1] ⊕ prev[i+1], row by row',
    engine: 'continuous',
    opacity: (() => {
      const rows = [[0, 0, 1, 0, 0]];
      for (let r = 1; r < N; r++) {
        const prev = rows[r - 1];
        const next = [];
        for (let c = 0; c < N; c++) {
          const left = c > 0 ? prev[c - 1] : 0;
          const right = c < N - 1 ? prev[c + 1] : 0;
          next.push(left ^ right);
        }
        rows.push(next);
      }
      return (r, c, t, dur) => {
        const cyc = (t / dur) % 1;
        const phaseIdx = Math.floor(cyc * (N + 1));
        const phaseFrac = cyc * (N + 1) - phaseIdx;
        if (r > phaseIdx) return DIM;
        if (r === phaseIdx && phaseIdx < N) {
          return DIM + (ON - DIM) * rows[r][c] * phaseFrac;
        }
        return DIM + (ON - DIM) * rows[r][c];
      };
    })(),
  },

  // ── Rhythm ──
  {
    name: '4/4 Metronome',
    tag: 'continuous · rhythmic',
    formula: '4 quarter-beats sweep across row 2 with decay',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const cyc = (t / dur) % 1;
      const beat = cyc * 4;
      const beatCol = Math.floor(beat) % 4 + 0.5;
      const beatFrac = beat - Math.floor(beat);
      const intensity = (1 - beatFrac);
      if (r === 2) {
        const colDist = Math.abs(c - beatCol);
        return DIM + (ON - DIM) * intensity * Math.exp(-colDist * colDist / 0.4);
      }
      if (r === 1 || r === 3) {
        const colDist = Math.abs(c - beatCol);
        return DIM + (ON - DIM) * intensity * 0.25 * Math.exp(-colDist * colDist / 0.6);
      }
      return DIM;
    },
  },

  // ── More physics ──
  {
    name: 'Drum mode (1,1)',
    tag: 'continuous · membrane eigenfunction',
    formula: 'u = sin(π·r̂)·sin(π·ĉ)·|sin ωt|',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const spatial = Math.sin(Math.PI * (r + 0.5) / N) * Math.sin(Math.PI * (c + 0.5) / N);
      const temporal = Math.abs(Math.sin(omega * t));
      return DIM + (ON - DIM) * spatial * temporal;
    },
  },
  {
    name: 'Checkerboard',
    tag: 'continuous · two-phase',
    formula: 'even (r+c) ↔ odd (r+c) alternating',
    engine: 'continuous',
    opacity: (r, c, t, dur) => {
      const omega = (2 * Math.PI) / dur;
      const v = Math.sin(omega * t);
      const isEven = ((r + c) % 2) === 0;
      const intensity = isEven ? Math.max(0, v) : Math.max(0, -v);
      return DIM + (ON - DIM) * intensity;
    },
  },

  // ── Chaos ──
  {
    name: 'Brownian walker',
    tag: 'continuous · random walk',
    formula: 'random walk pre-computed at page-load',
    engine: 'continuous',
    opacity: (() => {
      const STEPS = 32;
      const walk = [];
      let r = 2, c = 2;
      walk.push([r, c]);
      for (let i = 0; i < STEPS - 1; i++) {
        const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
        const valid = dirs.filter(([dr, dc]) => {
          const nr = r + dr, nc = c + dc;
          return nr >= 0 && nr < N && nc >= 0 && nc < N;
        });
        const [dr, dc] = valid[Math.floor(Math.random() * valid.length)];
        r += dr; c += dc;
        walk.push([r, c]);
      }
      return (rr, cc, t, dur) => {
        const cyc = (t / dur) % 1;
        const stepF = cyc * walk.length;
        const i = Math.floor(stepF) % walk.length;
        const next = (i + 1) % walk.length;
        const frac = stepF - Math.floor(stepF);
        const tx = walk[i][1] + frac * (walk[next][1] - walk[i][1]);
        const ty = walk[i][0] + frac * (walk[next][0] - walk[i][0]);
        const dist = Math.hypot(rr - ty, cc - tx);
        const sigma = 0.6;
        return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
      };
    })(),
  },
  {
    name: 'Lorenz attractor',
    tag: 'continuous · chaotic system',
    formula: 'σ=10, ρ=28, β=8/3 — projection onto grid',
    engine: 'continuous',
    opacity: (() => {
      const dt = 0.008;
      const SIGMA = 10, RHO = 28, BETA = 8 / 3;
      let lx = 1, ly = 1, lz = 1;
      const points = [];
      for (let i = 0; i < 6000; i++) {
        const dxdt = SIGMA * (ly - lx);
        const dydt = lx * (RHO - lz) - ly;
        const dzdt = lx * ly - BETA * lz;
        lx += dxdt * dt; ly += dydt * dt; lz += dzdt * dt;
        if (i > 1000) points.push([lx, ly]);
      }
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const [x, y] of points) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      const sx = (maxX - minX), sy = (maxY - minY);
      return (r, c, t, dur) => {
        const cyc = (t / dur) % 1;
        const idx = Math.floor(cyc * points.length) % points.length;
        const [px, py] = points[idx];
        const tx = ((px - minX) / sx) * 4;
        const ty = ((py - minY) / sy) * 4;
        const dist = Math.hypot(r - ty, c - tx);
        const sigma = 0.6;
        return DIM + (ON - DIM) * Math.exp(-(dist * dist) / (2 * sigma * sigma));
      };
    })(),
  },

  // ── More masks ──
  { name: 'Frame mask', tag: 'mask · synced pulse', formula: 'outer ring incl. corners',
    engine: 'mask', mask: (r, c) => Math.max(Math.abs(r - 2), Math.abs(c - 2)) === 2 },
  {
    name: 'Primes only',
    tag: 'mask · number-theoretic',
    formula: 'cells where idx ∈ {2,3,5,7,11,13,17,19,23}',
    engine: 'mask',
    mask: (() => {
      const isPrime = (n) => {
        if (n < 2) return false;
        for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
        return true;
      };
      return (r, c) => isPrime(r * N + c);
    })(),
  },

  // ── Game-inspired tracers ──
  {
    name: 'Snake tail',
    tag: 'continuous · game tracer',
    formula: 'head + 6-cell fading tail, boustrophedon path',
    engine: 'continuous',
    opacity: (() => {
      const PATH = [];
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          PATH.push([r, r % 2 === 0 ? c : N - 1 - c]);
        }
      }
      const cellIndex = new Map();
      PATH.forEach(([pr, pc], i) => cellIndex.set(pr * N + pc, i));
      const SNAKE_LEN = 7;
      return (r, c, t, dur) => {
        const cyc = (t / dur) % 1;
        const headIdx = Math.floor(cyc * PATH.length);
        const myIdx = cellIndex.get(r * N + c);
        if (myIdx === undefined) return DIM;
        const dist = (headIdx - myIdx + PATH.length) % PATH.length;
        if (dist >= SNAKE_LEN) return DIM;
        const intensity = 1 - dist / SNAKE_LEN;
        return DIM + (ON - DIM) * intensity;
      };
    })(),
  },
  {
    name: 'Pac-Man',
    tag: 'continuous · game tracer',
    formula: 'eats dots along path; behind = eaten, ahead = pellet',
    engine: 'continuous',
    opacity: (() => {
      const PATH = [];
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          PATH.push([r, r % 2 === 0 ? c : N - 1 - c]);
        }
      }
      const cellIndex = new Map();
      PATH.forEach(([pr, pc], i) => cellIndex.set(pr * N + pc, i));
      return (r, c, t, dur) => {
        const cyc = (t / dur) % 1;
        const headIdx = Math.floor(cyc * PATH.length);
        const myIdx = cellIndex.get(r * N + c);
        if (myIdx === undefined) return DIM;
        if (myIdx === headIdx) {
          const chomp = 0.6 + 0.4 * Math.abs(Math.sin(cyc * Math.PI * 12));
          return DIM + (ON - DIM) * chomp;
        }
        if (myIdx < headIdx) return DIM;
        return DIM + (ON - DIM) * 0.35;
      };
    })(),
  },
];

// Slugify a variant name for filenames / anchors.
export function slug(name) {
  return name
    .toLowerCase()
    .replace(/[θπρσβ∞]/g, (m) => ({ θ: 'theta', π: 'pi', ρ: 'rho', σ: 'sigma', β: 'beta', '∞': 'infinity' }[m]))
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
