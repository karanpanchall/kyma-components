// ─────────────────────────────────────────────────────────────────────────────
//  Browser-side renderer for bloom variants. DOM-only — keep it out of Node.
// ─────────────────────────────────────────────────────────────────────────────

import { variants, N, DIM } from './variants.js';

const KEYFRAMES_CSS = `
@keyframes bloom-pulse {
  0%   { opacity: ${DIM}; }
  20%  { opacity: 1; }
  60%  { opacity: 1; }
  75%  { opacity: ${DIM}; }
  100% { opacity: ${DIM}; }
}
`;
const STYLE_ID = 'bloom-keyframes';

function ensureKeyframes() {
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement('style');
  el.id = STYLE_ID;
  el.textContent = KEYFRAMES_CSS;
  document.head.appendChild(el);
}

const continuousBlooms = []; // { dots, variant }
let cycleSec = 2.0;

function buildBloom(variant) {
  const wrap = document.createElement('div');
  wrap.className = 'bloom';

  const inner = document.createElement('div');
  inner.className = 'grid5';

  const dots = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      if (variant.engine === 'delay') {
        dot.classList.add('animated');
        dot.style.animationDelay = variant.delay(r, c, cycleSec) + 's';
      } else if (variant.engine === 'mask') {
        if (variant.mask(r, c)) {
          dot.classList.add('animated');
          dot.style.animationDelay = '0s';
        }
      }
      inner.appendChild(dot);
      dots.push(dot);
    }
  }
  wrap.appendChild(inner);

  if (variant.engine === 'continuous') {
    continuousBlooms.push({ dots, variant });
  }
  return wrap;
}

function buildCard(variant) {
  const card = document.createElement('article');
  card.className = 'card';

  const head = document.createElement('div');
  head.className = 'card-head';
  head.innerHTML = `
    <div class="card-title">${variant.name}</div>
    <div class="card-formula">${variant.formula}</div>
    <span class="card-tag">${variant.tag}</span>
  `;

  const body = document.createElement('div');
  body.className = 'card-body';
  body.appendChild(buildBloom(variant));

  card.appendChild(head);
  card.appendChild(body);
  return card;
}

function rebuildAll(grid) {
  grid.innerHTML = '';
  continuousBlooms.length = 0;
  document.documentElement.style.setProperty('--bloom-duration', cycleSec + 's');
  variants.forEach((v) => grid.appendChild(buildCard(v)));
  document.querySelectorAll('.bloom').forEach((b) => b.style.setProperty('--bloom-duration', cycleSec + 's'));
}

export function init({ gridSelector = '#grid', controlSelector = '.controls' } = {}) {
  ensureKeyframes();
  const grid = document.querySelector(gridSelector);
  if (!grid) throw new Error(`bloom: grid container ${gridSelector} not found`);

  rebuildAll(grid);

  const startMs = performance.now();
  function tick() {
    const t = (performance.now() - startMs) / 1000;
    for (const { dots, variant } of continuousBlooms) {
      let i = 0;
      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          dots[i].style.opacity = variant.opacity(r, c, t, cycleSec).toFixed(3);
          i++;
        }
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const controls = document.querySelector(controlSelector);
  if (controls) {
    controls.querySelectorAll('button[data-duration]').forEach((btn) => {
      btn.addEventListener('click', () => {
        controls.querySelectorAll('button[data-duration]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        cycleSec = parseFloat(btn.dataset.duration);
        rebuildAll(grid);
      });
    });
  }
}
