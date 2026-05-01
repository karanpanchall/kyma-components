# Kyma Components &nbsp;κῦμα

> One grid. Fifty waves. <br>50 mathematical loaders on the same 5×5 dot grid.

**Kyma** (κῦμα, Greek for *wave*) is a study of how distance metrics, sweeps, parametric curves, cellular automata, masks, and chaos all paint different pictures on the same tiny canvas. Every variant is built from one keyframe (`bloom-pulse`) plus a per-dot timing function — change the math, change the wave.

Inspired by [muload.dev](https://muload.dev) and the AI-loading "flower bloom" pattern. Open-source, no dependencies, vanilla DOM.

---

## Gallery

Hover the gallery on GitHub — each preview is a self-contained animated SVG (~5 KB for keyframe variants, ~20 KB for continuous tracers) that loops infinitely via SMIL.

### Distance metrics — concentric expansion

<table>
<tr>
<td align="center"><img src="previews/chebyshev.svg" width="96"/><br><sub><b>Chebyshev</b><br><code>max(|Δr|,|Δc|)</code></sub></td>
<td align="center"><img src="previews/manhattan.svg" width="96"/><br><sub><b>Manhattan</b><br><code>|Δr|+|Δc|</code></sub></td>
<td align="center"><img src="previews/euclidean.svg" width="96"/><br><sub><b>Euclidean</b><br><code>√(Δr²+Δc²)</code></sub></td>
<td align="center"><img src="previews/minkowski-p-4.svg" width="96"/><br><sub><b>Minkowski p=4</b><br><code>(|Δr|⁴+|Δc|⁴)^¼</code></sub></td>
</tr>
<tr>
<td align="center"><img src="previews/inverse-chebyshev.svg" width="96"/><br><sub><b>Inverse Chebyshev</b><br>outer-first</sub></td>
<td align="center"><img src="previews/hyperbolic.svg" width="96"/><br><sub><b>Hyperbolic</b><br><code>|Δr|·|Δc|</code></sub></td>
</tr>
</table>

### Cartesian sweeps

<table>
<tr>
<td align="center"><img src="previews/row-sweep.svg" width="96"/><br><sub><b>Row sweep</b><br>top→bottom</sub></td>
<td align="center"><img src="previews/column-sweep.svg" width="96"/><br><sub><b>Column sweep</b><br>left→right</sub></td>
<td align="center"><img src="previews/diagonal-sweep.svg" width="96"/><br><sub><b>Diagonal</b><br><code>r+c</code></sub></td>
<td align="center"><img src="previews/anti-diagonal.svg" width="96"/><br><sub><b>Anti-diagonal</b><br><code>(4−r)+c</code></sub></td>
</tr>
</table>

### Polar / angular

<table>
<tr>
<td align="center"><img src="previews/clock.svg" width="96"/><br><sub><b>Clock</b><br><code>atan2(Δr,Δc)</code></sub></td>
<td align="center"><img src="previews/spiral.svg" width="96"/><br><sub><b>Spiral</b><br>radial + angular</sub></td>
</tr>
</table>

### Discrete index orderings

<table>
<tr>
<td align="center"><img src="previews/snake.svg" width="96"/><br><sub><b>Snake</b><br>boustrophedon</sub></td>
<td align="center"><img src="previews/random.svg" width="96"/><br><sub><b>Random</b><br>shuffled at load</sub></td>
<td align="center"><img src="previews/fibonacci-order.svg" width="96"/><br><sub><b>Fibonacci</b><br><code>fib(idx)%25</code></sub></td>
<td align="center"><img src="previews/phyllotaxis.svg" width="96"/><br><sub><b>Phyllotaxis</b><br>golden angle</sub></td>
</tr>
<tr>
<td align="center"><img src="previews/pi-digits.svg" width="96"/><br><sub><b>π digits</b><br>by 25 digits of π</sub></td>
<td align="center"><img src="previews/popcount.svg" width="96"/><br><sub><b>Popcount</b><br>1-bits of idx</sub></td>
</tr>
</table>

### Parametric curve tracers

<table>
<tr>
<td align="center"><img src="previews/heart-curve.svg" width="96"/><br><sub><b>Heart curve</b><br>16sin³t, 13cos t…</sub></td>
<td align="center"><img src="previews/cardioid.svg" width="96"/><br><sub><b>Cardioid</b><br><code>r=a(1−cos θ)</code></sub></td>
<td align="center"><img src="previews/rose-r-cos-3theta.svg" width="96"/><br><sub><b>Rose</b><br><code>r=cos(3θ)</code></sub></td>
<td align="center"><img src="previews/lemniscate-infinity.svg" width="96"/><br><sub><b>Lemniscate ∞</b><br>figure-8</sub></td>
</tr>
<tr>
<td align="center"><img src="previews/astroid.svg" width="96"/><br><sub><b>Astroid</b><br>4-cusp star</sub></td>
<td align="center"><img src="previews/butterfly.svg" width="96"/><br><sub><b>Butterfly</b><br>Fay's curve</sub></td>
<td align="center"><img src="previews/lissajous.svg" width="96"/><br><sub><b>Lissajous</b><br>3:2 ratio</sub></td>
<td align="center"><img src="previews/lima-on.svg" width="96"/><br><sub><b>Limaçon</b><br><code>r=a+b·cos θ</code></sub></td>
</tr>
<tr>
<td align="center"><img src="previews/logarithmic-spiral.svg" width="96"/><br><sub><b>Log spiral</b><br><code>r=a·θ</code></sub></td>
<td align="center"><img src="previews/hypocycloid-5-cusps.svg" width="96"/><br><sub><b>Hypocycloid</b><br>5-cusp star</sub></td>
</tr>
</table>

### Wave physics

<table>
<tr>
<td align="center"><img src="previews/sine-ripple.svg" width="96"/><br><sub><b>Sine ripple</b><br><code>sin(ωt − k·d)</code></sub></td>
<td align="center"><img src="previews/standing-wave.svg" width="96"/><br><sub><b>Standing wave</b><br><code>sin(ωt)·cos(k·d)</code></sub></td>
<td align="center"><img src="previews/two-source-interference.svg" width="96"/><br><sub><b>Interference</b><br>two sources</sub></td>
<td align="center"><img src="previews/plasma.svg" width="96"/><br><sub><b>Plasma</b><br>sum of sines</sub></td>
</tr>
<tr>
<td align="center"><img src="previews/drum-mode-1-1.svg" width="96"/><br><sub><b>Drum mode (1,1)</b><br>square membrane</sub></td>
<td align="center"><img src="previews/pulsar.svg" width="96"/><br><sub><b>Pulsar</b><br>cross oscillator</sub></td>
<td align="center"><img src="previews/voronoi-3-seeds.svg" width="96"/><br><sub><b>Voronoi</b><br>3 seed points</sub></td>
<td align="center"><img src="previews/checkerboard.svg" width="96"/><br><sub><b>Checkerboard</b><br>two-phase</sub></td>
</tr>
</table>

### Cellular automata

<table>
<tr>
<td align="center"><img src="previews/conway-blinker.svg" width="96"/><br><sub><b>Conway blinker</b><br>period-2 oscillator</sub></td>
<td align="center"><img src="previews/sierpinski-rule-90.svg" width="96"/><br><sub><b>Sierpinski</b><br>Rule 90 row by row</sub></td>
</tr>
</table>

### Heartbeats / rhythm

<table>
<tr>
<td align="center"><img src="previews/heartbeat.svg" width="96"/><br><sub><b>Heartbeat</b><br>lub-dub double pulse</sub></td>
<td align="center"><img src="previews/4-4-metronome.svg" width="96"/><br><sub><b>4/4 Metronome</b><br>4 quarter beats</sub></td>
</tr>
</table>

### Shape masks (only mask cells animate, in sync)

<table>
<tr>
<td align="center"><img src="previews/heart-mask.svg" width="96"/><br><sub><b>Heart mask</b></sub></td>
<td align="center"><img src="previews/plus-mask.svg" width="96"/><br><sub><b>Plus mask</b></sub></td>
<td align="center"><img src="previews/x-mask.svg" width="96"/><br><sub><b>X mask</b></sub></td>
<td align="center"><img src="previews/frame-mask.svg" width="96"/><br><sub><b>Frame mask</b><br>outer ring</sub></td>
</tr>
<tr>
<td align="center"><img src="previews/primes-only.svg" width="96"/><br><sub><b>Primes only</b><br>idx∈primes</sub></td>
</tr>
</table>

### Chaos

<table>
<tr>
<td align="center"><img src="previews/twinkle.svg" width="96"/><br><sub><b>Twinkle</b><br>per-dot random</sub></td>
<td align="center"><img src="previews/brownian-walker.svg" width="96"/><br><sub><b>Brownian walker</b><br>random walk</sub></td>
<td align="center"><img src="previews/lorenz-attractor.svg" width="96"/><br><sub><b>Lorenz attractor</b><br>σ=10, ρ=28, β=8/3</sub></td>
</tr>
</table>

### Game-inspired tracers

<table>
<tr>
<td align="center"><img src="previews/snake-tail.svg" width="96"/><br><sub><b>Snake tail</b><br>head + 6-cell tail</sub></td>
<td align="center"><img src="previews/pac-man.svg" width="96"/><br><sub><b>Pac-Man</b><br>eats the dots</sub></td>
</tr>
</table>

---

## Quick start

The library has zero dependencies. Drop the `src/` folder into any project and import the engine.

```html
<link rel="stylesheet" href="kyma-components/src/styles.css" />
<main class="grid" id="grid"></main>
<div class="controls">
  <button data-duration="2" class="active">default</button>
</div>
<script type="module">
  import { init } from './kyma-components/src/bloom.js';
  init();
</script>
```

Or run the demo locally:

```bash
git clone https://github.com/karanpanchall/kyma-components
cd kyma-components
python3 -m http.server 8000   # any static server works
open http://localhost:8000
```

---

## Architecture

Every variant is a JavaScript object with three required fields and one of three engine-specific fields:

```js
{
  name: 'Chebyshev',
  tag: 'distance · L∞',
  formula: 'd = max(|Δr|, |Δc|)',
  engine: 'delay',           // 'delay' | 'continuous' | 'mask'
  delay: (r, c, durSec) => /* seconds */,
}
```

### Engines

| Engine | How it animates | Use when |
|---|---|---|
| **`delay`** | Single CSS keyframe `bloom-pulse`, each dot's `animation-delay = f(r, c)` | Static formula — distance, sweep, ordering |
| **`continuous`** | `requestAnimationFrame` loop sets `dot.style.opacity = f(r, c, t)` every frame | Time-modulated waves, parametric tracers, chaos |
| **`mask`** | Same keyframe as `delay`, but only animates cells where `mask(r, c) === true` | Shape silhouettes (heart, plus, X, prime indices…) |

### The `bloom-pulse` keyframe

```css
@keyframes bloom-pulse {
  0%   { opacity: 0.18; }   /* dim */
  20%  { opacity: 1;    }   /* bloomed */
  60%  { opacity: 1;    }   /* held */
  75%  { opacity: 0.18; }   /* fade back */
  100% { opacity: 0.18; }   /* rest */
}
```

A 25% rest tail at the end of each cycle gives a clean pause before the wave starts again.

---

## Adding a variant

Edit `src/variants.js` and append to the `variants` array:

```js
{
  name: 'My bloom',
  tag: 'category · subcategory',
  formula: 'human-readable',
  engine: 'delay',
  delay: normalizeOrder((r, c) => /* any number */),
}
```

`normalizeOrder` rescales your output so the slowest-cell delay is `0.30 × duration`, regardless of what range your formula returns.

To regenerate the README previews after adding variants:

```bash
node scripts/generate-previews.mjs
```

---

## How the previews work

`scripts/generate-previews.mjs` imports every variant in pure Node (no DOM), then writes one animated SVG per variant into `previews/`:

- **delay / mask** variants emit one `<animate>` per dot with `values="0.18;1;1;0.18;0.18"` and a per-dot `begin` offset (~5 KB total).
- **continuous** variants sample the opacity function at 60 evenly-spaced time points across the cycle and bake the values into a SMIL `<animate values="…" keyTimes="…">` tag (~20 KB total).

GitHub renders animated SMIL inline, so the gallery on this page plays without any client-side JavaScript.

---

## File structure

```
kyma-components/
├── README.md                  ← you are here
├── LICENSE                    ← MIT
├── package.json
├── index.html                 ← live demo (loads src/ via ES modules)
├── src/
│   ├── variants.js            ← all 50 variant definitions (DOM-free)
│   ├── bloom.js               ← browser engine (renders + rAF loop)
│   └── styles.css             ← demo page styles
├── scripts/
│   └── generate-previews.mjs  ← Node SVG generator
└── previews/
    └── <slug>.svg             ← 50 animated SVGs, ~5–21 KB each
```

---

## License

MIT © 2026 Kyma contributors — see [LICENSE](LICENSE).

If you use one of these blooms in a UI, a credit / link back is appreciated but not required.
