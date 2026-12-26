/* ================================================================
   core.js — Algebra definitions, global state, canvas utilities, WPicker
   ================================================================ */
'use strict';

// ================================================================
// ALGEBRA DEFINITIONS
// ================================================================
function themeColor(varName, fallback) {
  return window.HyperTheme ? window.HyperTheme.get(varName, fallback) : fallback;
}
function themeRgba(varName, alpha, fallback) {
  return window.HyperTheme ? window.HyperTheme.rgba(varName, alpha, fallback) : fallback;
}

const ALGEBRAS = {
  hyperbolic: {
    name: 'Hyperbolic', unit: 'j', lambda: 1,
    mul(ax, ay, bx, by) { return [ax*bx + ay*by, ax*by + ay*bx]; },
    norm(x, y) { return x*x - y*y; },
    exp(x, y) { const e = Math.exp(x); return [e*Math.cosh(y), e*Math.sinh(y)]; },
    get col() {
      return {
        a: themeColor('--math-hyperbolic', '#4dffc3'),
        b: themeColor('--math-null', '#fbbf24'),
        null: themeRgba('--math-null', 0.45, 'rgba(251,191,36,0.45)')
      };
    },
    unitLabel: 'x²−y²=1',
    infoPlane(wr, wi) {
      const n = wr*wr - wi*wi;
      const t = Math.abs(n)<1e-4 ? 'null/light-like' : n>0 ? 'timelike (+)' : 'spacelike (−)';
      return `norm = ${n.toFixed(3)} — ${t}`;
    },
    infoField: 'w=j gives saddle dynamics: ẋ=y, ẏ=x. Particles rush along the null lines y=±x.',
    formulaExp(wr, wi) {
      if (Math.abs(wr)<0.01 && Math.abs(wi-1)<0.01)
        return 'exp(t·j) = cosh(t) + j·sinh(t)\nTraces the unit hyperbola x²−y²=1';
      if (Math.abs(wi)<0.01)
        return `exp(${wr.toFixed(2)}·t) = real exponential growth`;
      return `exp(t·(${wr.toFixed(2)}+${wi.toFixed(2)}j))\n= e^(${wr.toFixed(2)}t)·[cosh(${wi.toFixed(2)}t) + j·sinh(${wi.toFixed(2)}t)]`;
    },
  },
  complex: {
    name: 'Complex', unit: 'i', lambda: -1,
    mul(ax, ay, bx, by) { return [ax*bx - ay*by, ax*by + ay*bx]; },
    norm(x, y) { return x*x + y*y; },
    exp(x, y) { const e = Math.exp(x); return [e*Math.cos(y), e*Math.sin(y)]; },
    get col() {
      return {
        a: themeColor('--math-complex', '#c084fc'),
        b: themeColor('--math-vec-v', '#f472b6'),
        null: themeRgba('--math-vec-v', 0.4, 'rgba(244,114,182,0.4)')
      };
    },
    unitLabel: 'x²+y²=1',
    infoPlane(wr, wi) {
      const r = Math.sqrt(wr*wr+wi*wi), th = Math.atan2(wi,wr)*180/Math.PI;
      return `|w| = ${r.toFixed(3)}, arg = ${th.toFixed(1)}°`;
    },
    infoField: 'Complex mult = rotate+scale. |w|=1 → pure rotation, no sources or sinks.',
    formulaExp(wr, wi) {
      if (Math.abs(wr)<0.01)
        return `exp(i·${wi.toFixed(2)}t) = cos(${wi.toFixed(2)}t) + i·sin(${wi.toFixed(2)}t)\nTraces the unit circle`;
      return `exp(t·(${wr.toFixed(2)}+${wi.toFixed(2)}i))\n= e^(${wr.toFixed(2)}t)·[cos(${wi.toFixed(2)}t) + i·sin(${wi.toFixed(2)}t)]`;
    },
  },
  dual: {
    name: 'Dual', unit: 'ε', lambda: 0,
    mul(ax, ay, bx, by) { return [ax*bx, ax*by + ay*bx]; },
    norm(x, y) { return x*x; },
    exp(x, y) { const e = Math.exp(x); return [e, y*e]; },
    get col() {
      return {
        a: themeColor('--math-dual', '#4ade80'),
        b: themeColor('--math-euclidean', '#38bdf8'),
        null: themeRgba('--math-euclidean', 0.4, 'rgba(56,189,248,0.4)')
      };
    },
    unitLabel: 'x=±1',
    infoPlane(wr, wi) {
      return `Re(w) = ${wr.toFixed(3)}, inf. part = ${wi.toFixed(3)}`;
    },
    infoField: 'Dual mult shears the plane. Real axis invariant. ε-direction is nilpotent.',
    formulaExp(wr, wi) {
      if (Math.abs(wr)<0.01)
        return `exp(ε·${wi.toFixed(2)}t) = 1 + ε·${wi.toFixed(2)}t\nStraight line — no curvature!`;
      return `exp(t·(${wr.toFixed(2)}+${wi.toFixed(2)}ε))\n= e^(${wr.toFixed(2)}t)·(1 + ε·${wi.toFixed(2)}t)`;
    },
  },
};

// ================================================================
// GLOBAL STATE
// ================================================================
let ALG = 'hyperbolic';
let TAB = 'plane';

const S = {
  plane : { wr:1.2, wi:0.5, scale:80,
            opts:{grid:true, unit:true, null:true, orig:true, colors:true} },
  field : { wr:0, wi:1, scale:80,
            particleCount:3000, speed:0.6, fade:0.01,
            arrows:true, null:true, unit:true,
            particles:[], needsReset:true, fieldClear:true },
  exp   : { wr:0, wi:1, scale:80, tmax:5, speed:1, t:0, playing:true }
};

// ================================================================
// CANVAS UTILITIES
// ================================================================
const TAU = Math.PI * 2;

/** Math coords → canvas pixel coords */
function toCv(mx, my, cw, ch, scale) {
  return [cw/2 + mx*scale, ch/2 - my*scale];
}

/** Canvas pixel coords → math coords */
function fromCv(px, py, cw, ch, scale) {
  return [(px - cw/2)/scale, (ch/2 - py)/scale];
}

/** Resize canvas to match its container. Returns true if resized. */
function resizeCanvas(canvas) {
  const p = canvas.parentElement;
  const W = p.clientWidth, H = p.clientHeight;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W; canvas.height = H;
    return true;
  }
  return false;
}

function drawAxes(ctx, cw, ch, col = 'rgba(255,255,255,0.14)') {
  ctx.save();
  ctx.strokeStyle = col; ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, ch/2); ctx.lineTo(cw, ch/2);
  ctx.moveTo(cw/2, 0); ctx.lineTo(cw/2, ch);
  ctx.stroke();
  ctx.restore();
}

function drawBgGrid(ctx, cw, ch, scale, col = 'rgba(255,255,255,0.04)') {
  ctx.save();
  ctx.strokeStyle = col; ctx.lineWidth = 0.5;
  const cx = cw/2, cy = ch/2;
  for (let x = cx%scale; x < cw; x += scale) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,ch); ctx.stroke(); }
  for (let y = cy%scale; y < ch; y += scale) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(cw,y); ctx.stroke(); }
  ctx.restore();
}

function drawArrow(ctx, x1, y1, x2, y2, col, lw = 1) {
  const dx = x2-x1, dy = y2-y1, len = Math.sqrt(dx*dx+dy*dy);
  if (len < 1) return;
  ctx.strokeStyle = col; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  const ang = Math.atan2(dy, dx), al = Math.min(len*0.45, 7);
  ctx.beginPath();
  ctx.moveTo(x2,y2);
  ctx.lineTo(x2-al*Math.cos(ang-0.5), y2-al*Math.sin(ang-0.5));
  ctx.moveTo(x2,y2);
  ctx.lineTo(x2-al*Math.cos(ang+0.5), y2-al*Math.sin(ang+0.5));
  ctx.stroke();
}

function glowDot(ctx, px, py, r, col, glow = 12) {
  ctx.save();
  ctx.shadowBlur = glow; ctx.shadowColor = col;
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
  ctx.restore();
}

/**
 * Draw the algebraic unit curve: x² - λy² = 1
 * λ=-1: circle | λ=0: vertical lines x=±1 | λ=+1: hyperbola
 */
function drawUnitCurve(ctx, cw, ch, scale, lambda, col, lw = 1.5) {
  ctx.save();
  ctx.strokeStyle = col; ctx.lineWidth = lw;
  ctx.shadowBlur = 8; ctx.shadowColor = col;

  if (Math.abs(lambda) < 0.002) {
    // Dual: vertical lines x = ±1
    const [px1] = toCv(1, 0, cw, ch, scale);
    const [px2] = toCv(-1, 0, cw, ch, scale);
    ctx.beginPath(); ctx.moveTo(px1, 0); ctx.lineTo(px1, ch); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px2, 0); ctx.lineTo(px2, ch); ctx.stroke();
    ctx.restore(); return;
  }

  const maxY = ch/scale + 1;
  // Right branch
  ctx.beginPath();
  let first = true;
  for (let y = -maxY; y <= maxY; y += 0.025) {
    const x2 = 1 + lambda*y*y;
    if (x2 <= 0) { first = true; continue; }
    const [px,py] = toCv(Math.sqrt(x2), y, cw, ch, scale);
    if (first) { ctx.moveTo(px,py); first=false; } else ctx.lineTo(px,py);
  }
  ctx.stroke();
  // Left branch
  ctx.beginPath(); first = true;
  for (let y = -maxY; y <= maxY; y += 0.025) {
    const x2 = 1 + lambda*y*y;
    if (x2 <= 0) { first = true; continue; }
    const [px,py] = toCv(-Math.sqrt(x2), y, cw, ch, scale);
    if (first) { ctx.moveTo(px,py); first=false; } else ctx.lineTo(px,py);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Draw the null lines y = x and y = -x through the mathematical origin.
 *
 * Since canvas y is flipped relative to math y:
 *   y = x  → canvas slope = -1 (bottom-left to top-right)
 *   y = -x → canvas slope = +1 (top-left to bottom-right)
 *
 * We extend well past the canvas edges (canvas clips automatically).
 */
function drawNullLines(ctx, cw, ch, col = 'rgba(6,182,212,0.45)') {
  const cx = cw/2, cy = ch/2;
  const ext = Math.max(cw, ch) + 100; // extend beyond canvas — clipped automatically

  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);

  // y = x  →  canvas slope -1  (runs from bottom-left to top-right)
  ctx.beginPath();
  ctx.moveTo(cx - ext, cy + ext);
  ctx.lineTo(cx + ext, cy - ext);
  ctx.stroke();

  // y = -x →  canvas slope +1  (runs from top-left to bottom-right)
  ctx.beginPath();
  ctx.moveTo(cx - ext, cy - ext);
  ctx.lineTo(cx + ext, cy + ext);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.restore();
}

// ================================================================
// W-PICKER WIDGET
// ================================================================
class WPicker {
  constructor(canvasId, tabKey, range, onUpdate) {
    this.canvas   = document.getElementById(canvasId);
    this.ctx      = this.canvas?.getContext('2d');
    this.tabKey   = tabKey;
    this.range    = range; // [min, max] symmetric
    this.onUpdate = onUpdate;
    this.dragging = false;
    if (!this.canvas) return;
    this._bind();
    this.render();
  }

  get wr() { return S[this.tabKey].wr; }
  get wi() { return S[this.tabKey].wi; }
  set wr(v) { S[this.tabKey].wr = v; }
  set wi(v) { S[this.tabKey].wi = v; }

  _pxToMath(px, py) {
    const w = this.canvas.width, h = this.canvas.height;
    const sc = w / (this.range[1] - this.range[0]) * 0.88;
    const nr = Math.max(this.range[0], Math.min(this.range[1], (px - w/2) / sc));
    const ni = Math.max(this.range[0], Math.min(this.range[1], (h/2 - py) / sc));
    return [nr, ni];
  }

  _fromEvt(e) {
    const r = this.canvas.getBoundingClientRect();
    const sx = this.canvas.width / r.width, sy = this.canvas.height / r.height;
    const src = e.touches ? e.touches[0] : e;
    return [(src.clientX - r.left) * sx, (src.clientY - r.top) * sy];
  }

  _applyAt(px, py) {
    const [nr, ni] = this._pxToMath(px, py);
    this.wr = nr; this.wi = ni;
    this.onUpdate();
    this.render();
  }

  _bind() {
    const down = e => { e.preventDefault(); this.dragging = true; this._applyAt(...this._fromEvt(e)); };
    const move = e => { if (!this.dragging) return; e.preventDefault(); this._applyAt(...this._fromEvt(e)); };
    const up   = () => { this.dragging = false; };
    this.canvas.addEventListener('mousedown', down);
    this.canvas.addEventListener('touchstart', down, {passive: false});
    window.addEventListener('mousemove', move);
    window.addEventListener('touchmove', move, {passive: false});
    window.addEventListener('mouseup', up);
    window.addEventListener('touchend', up);
  }

  render() {
    if (!this.ctx) return;
    const ctx = this.ctx, c = this.canvas;
    const w = c.width, h = c.height, cx = w/2, cy = h/2;
    const sc = w / (this.range[1] - this.range[0]) * 0.88;
    const alg = ALGEBRAS[ALG];

    // Background
    ctx.fillStyle = themeColor('--bg-stage-edge', '#050814'); ctx.fillRect(0, 0, w, h);

    // Grid
    ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 0.5;
    for (let x = cx%sc; x < w; x += sc) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
    for (let y = cy%sc; y < h; y += sc) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }

    // Null lines (hyperbolic only) — correct slopes through center
    if (ALG === 'hyperbolic') {
      ctx.strokeStyle = themeRgba('--math-null', 0.28, 'rgba(251,191,36,0.28)'); ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      const ext = Math.max(w, h) + 10;
      ctx.beginPath(); ctx.moveTo(cx-ext, cy+ext); ctx.lineTo(cx+ext, cy-ext); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx-ext, cy-ext); ctx.lineTo(cx+ext, cy+ext); ctx.stroke();
      ctx.setLineDash([]);
    }

    // Axes
    ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0,cy); ctx.lineTo(w,cy); ctx.moveTo(cx,0); ctx.lineTo(cx,h); ctx.stroke();

    // Line from origin → w
    const px = cx + this.wr*sc, py = cy - this.wi*sc;
    ctx.strokeStyle = alg.col.a + '60'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(px,py); ctx.stroke();

    // w dot
    glowDot(ctx, px, py, 5, alg.col.a, 14);

    // Origin
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(cx, cy, 2, 0, TAU); ctx.fill();

    // Axis labels
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.font = '10px JetBrains Mono,monospace';
    ctx.fillText('Re', w-20, cy-4);
    ctx.fillText('Im', cx+4, 12);
  }
}
