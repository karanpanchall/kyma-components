#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────────────────────
//  Generate one animated SVG per variant for the README gallery.
//  Each SVG uses SMIL `<animate>` so it plays inline on GitHub.
//
//  Usage:
//    node scripts/generate-previews.mjs
//
//  Outputs:
//    previews/<slug>.svg   (one per variant)
// ─────────────────────────────────────────────────────────────────────────────

import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { variants, slug, BLOOM_KEYFRAME, N, DIM } from '../src/variants.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTDIR = join(__dirname, '..', 'previews');
mkdirSync(OUTDIR, { recursive: true });

// SVG layout constants
const VIEW = 100;
const PAD = 10;
const DOT_D = 12;
const GAP = 5;
const CENTERS = Array.from({ length: N }, (_, i) => PAD + DOT_D / 2 + i * (DOT_D + GAP));

const CYCLE_SEC = 2.0;
const CYCLE_DUR = `${CYCLE_SEC}s`;
const CONTINUOUS_SAMPLES = 60;

function fmt(n) {
  // Trim trailing zeros for compact SVGs.
  return Number.isFinite(n) ? Number(n.toFixed(3)).toString() : '0';
}

function dotCircle(r, c, animateBlock) {
  const cx = CENTERS[c];
  const cy = CENTERS[r];
  return `<circle cx="${cx}" cy="${cy}" r="${DOT_D / 2}" fill="white" opacity="${DIM}">${animateBlock}</circle>`;
}

function delayDots(variant) {
  const out = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const begin = variant.delay(r, c, CYCLE_SEC);
      const animate = `<animate attributeName="opacity" begin="${fmt(begin)}s" dur="${CYCLE_DUR}" repeatCount="indefinite" values="${BLOOM_KEYFRAME.values.join(';')}" keyTimes="${BLOOM_KEYFRAME.keyTimes.join(';')}"/>`;
      out.push(dotCircle(r, c, animate));
    }
  }
  return out.join('');
}

function maskDots(variant) {
  const out = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      if (variant.mask(r, c)) {
        const animate = `<animate attributeName="opacity" begin="0s" dur="${CYCLE_DUR}" repeatCount="indefinite" values="${BLOOM_KEYFRAME.values.join(';')}" keyTimes="${BLOOM_KEYFRAME.keyTimes.join(';')}"/>`;
        out.push(dotCircle(r, c, animate));
      } else {
        out.push(dotCircle(r, c, ''));
      }
    }
  }
  return out.join('');
}

function continuousDots(variant) {
  const out = [];
  // Sample t = 0..CYCLE_SEC at CONTINUOUS_SAMPLES points (last point = first to loop cleanly).
  const keyTimes = [];
  const times = [];
  for (let i = 0; i < CONTINUOUS_SAMPLES; i++) {
    const kt = i / (CONTINUOUS_SAMPLES - 1);
    keyTimes.push(fmt(kt));
    times.push(kt * CYCLE_SEC);
  }
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const values = times.map((t) => fmt(variant.opacity(r, c, t, CYCLE_SEC)));
      const animate = `<animate attributeName="opacity" begin="0s" dur="${CYCLE_DUR}" repeatCount="indefinite" values="${values.join(';')}" keyTimes="${keyTimes.join(';')}"/>`;
      out.push(dotCircle(r, c, animate));
    }
  }
  return out.join('');
}

function buildSvg(variant) {
  let dots;
  if (variant.engine === 'delay') dots = delayDots(variant);
  else if (variant.engine === 'mask') dots = maskDots(variant);
  else if (variant.engine === 'continuous') dots = continuousDots(variant);
  else throw new Error(`unknown engine: ${variant.engine}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}" width="${VIEW}" height="${VIEW}" role="img" aria-label="${variant.name} bloom">
<rect width="${VIEW}" height="${VIEW}" fill="#0a0a0c" rx="8"/>
<title>${variant.name} — ${variant.formula}</title>
${dots}
</svg>
`;
}

console.log(`Generating ${variants.length} SVGs into ${OUTDIR}…`);
let totalBytes = 0;
for (const v of variants) {
  const svg = buildSvg(v);
  const file = join(OUTDIR, `${slug(v.name)}.svg`);
  writeFileSync(file, svg);
  totalBytes += svg.length;
  console.log(`  ${slug(v.name).padEnd(28)} ${(svg.length / 1024).toFixed(1)} KB`);
}
console.log(`\nDone. ${variants.length} files, ${(totalBytes / 1024).toFixed(0)} KB total.`);
