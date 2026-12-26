/* ================================================================
   plane.js — Plane Transform visualization module
   ================================================================ */
'use strict';

const Plane = {
  canvas: null, ctx: null, picker: null,

  init() {
    this.canvas = document.getElementById('canvas-plane');
    this.ctx    = this.canvas.getContext('2d');
    this.picker = new WPicker('picker-plane', 'plane', [-3, 3], () => this.onWChange());
    this._bindControls();
    this._bindHover();
    this._bindScroll();
  },

  _bindControls() {
    const link = (id, prop) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        S.plane[prop] = parseFloat(el.value);
        document.getElementById(id + '-v').textContent = parseFloat(el.value).toFixed(2);
        this.picker.wr = S.plane.wr; this.picker.wi = S.plane.wi;
        this.picker.render(); this.onWChange();
      });
    };
    link('plane-wr', 'wr'); link('plane-wi', 'wi');
  },

  _bindHover() {},

  _bindScroll() {
    // Listen on the wrap div for reliable cross-browser scroll detection
    const wrap = document.getElementById('wrap-plane');
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const f = e.deltaY < 0 ? 1.12 : 0.88;
      S.plane.scale = Math.max(20, Math.min(500, S.plane.scale * f));
    }, { passive: false });
  },

  onWChange() {
    const alg = ALGEBRAS[ALG]; const { wr, wi } = S.plane;
    const sign = wi < 0 ? '−' : '+';
    document.getElementById('plane-w-readout').textContent =
      `w = ${wr.toFixed(2)} ${sign} ${Math.abs(wi).toFixed(2)}${alg.unit}`;
    document.getElementById('plane-wr').value = wr; document.getElementById('plane-wr-v').textContent = wr.toFixed(2);
    document.getElementById('plane-wi').value = wi; document.getElementById('plane-wi-v').textContent = wi.toFixed(2);
  },

  render() {
    const canvas = this.canvas, ctx = this.ctx;
    resizeCanvas(canvas);
    const { width: W, height: H } = canvas;
    const sc = S.plane.scale;
    const alg = ALGEBRAS[ALG];
    const { wr, wi, opts } = S.plane;

    ctx.fillStyle = themeColor('--bg-stage-edge', '#050814'); ctx.fillRect(0, 0, W, H);
    drawBgGrid(ctx, W, H, sc);
    drawAxes(ctx, W, H, sc);

    if (ALG === 'hyperbolic' && opts.null) drawNullLines(ctx, W, H, alg.col.null);

    const N = 6;

    // Collect grid lines: horizontal y=k and vertical x=k
    const lines = [];
    for (let k = -N; k <= N; k++) {
      lines.push({ p0: [-N, k], p1: [N, k], horiz: true, k });
      lines.push({ p0: [k, -N], p1: [k, N], horiz: false, k });
    }

    // Original ghost grid
    if (opts.orig) {
      ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
      lines.forEach(({ p0, p1 }) => {
        const [ax,ay] = toCv(p0[0], p0[1], W, H, sc);
        const [bx,by] = toCv(p1[0], p1[1], W, H, sc);
        ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke();
      });
    }

    // Transformed grid
    if (opts.grid) {
      // Colored cell fills first
      if (opts.colors) {
        for (let row = -N; row < N; row++) {
          for (let col = -N; col < N; col++) {
            const corners = [[col,row],[col+1,row],[col+1,row+1],[col,row+1]].map(([x,y]) => {
              const [tx,ty] = alg.mul(wr, wi, x, y);
              return toCv(tx, ty, W, H, sc);
            });
            const hue = ((col+N) / (2*N)) * 240 + 60;
            ctx.fillStyle = `hsla(${hue},60%,50%,0.09)`;
            ctx.beginPath();
            ctx.moveTo(corners[0][0], corners[0][1]);
            for (let i = 1; i < 4; i++) ctx.lineTo(corners[i][0], corners[i][1]);
            ctx.closePath(); ctx.fill();
          }
        }
      }

      // Then grid lines
      lines.forEach(({ p0, p1, horiz, k }) => {
        const [tp0x,tp0y] = alg.mul(wr, wi, p0[0], p0[1]);
        const [tp1x,tp1y] = alg.mul(wr, wi, p1[0], p1[1]);
        const [ax,ay] = toCv(tp0x, tp0y, W, H, sc);
        const [bx,by] = toCv(tp1x, tp1y, W, H, sc);
        const hue = horiz ? (k+N)/(2*N)*200+160 : (k+N)/(2*N)*200-40;
        ctx.strokeStyle = `hsla(${hue},70%,55%,${opts.colors ? 0.7 : 0.35})`;
        ctx.lineWidth = k === 0 ? 2 : 1;
        ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke();
      });
    }

    // Unit curve
    if (opts.unit) {
      drawUnitCurve(ctx, W, H, sc, alg.lambda, alg.col.a + 'cc', 2);
      if (opts.orig) {
        ctx.save(); ctx.globalAlpha = 0.22;
        drawUnitCurve(ctx, W, H, sc, alg.lambda, '#ffffff', 1);
        ctx.restore();
      }
    }

    // w vector arrow
    const [opx,opy] = toCv(0, 0, W, H, sc);
    const [wpx,wpy] = toCv(wr, wi, W, H, sc);
    ctx.save();
    ctx.shadowBlur = 10; ctx.shadowColor = alg.col.a;
    drawArrow(ctx, opx, opy, wpx, wpy, alg.col.a, 2);
    glowDot(ctx, wpx, wpy, 5, alg.col.a, 16);
    ctx.restore();

    // Axis tick labels
    ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.font = '11px JetBrains Mono,monospace';
    for (let i = -4; i <= 4; i++) {
      if (i === 0) continue;
      const [px] = toCv(i, 0, W, H, sc);
      const [,py] = toCv(0, i, W, H, sc);
      if (px > 10 && px < W-10) ctx.fillText(i, px-6, H/2+14);
      if (py > 10 && py < H-10) ctx.fillText(i, W/2+4, py+4);
    }
  },
};
