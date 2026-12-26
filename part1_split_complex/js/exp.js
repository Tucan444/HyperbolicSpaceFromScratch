/* ================================================================
   exp.js — Exponential Function visualization module
   ================================================================ */
'use strict';

const Exp = {
  canvas: null, ctx: null, picker: null,
  path: [],

  init() {
    this.canvas = document.getElementById('canvas-exp');
    this.ctx    = this.canvas.getContext('2d');
    this.picker = new WPicker('picker-exp', 'exp', [-1, 1], () => this.onWChange());
    this._bindControls();
    this._bindScroll();
  },

  _bindControls() {
    const link = (id, prop) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        S.exp[prop] = parseFloat(el.value);
        document.getElementById(id + '-v').textContent = parseFloat(el.value).toFixed(2);
        if (prop === 'wr' || prop === 'wi') { this.picker.render(); this.onWChange(); }
        if (prop === 'tmax') { S.exp.t = 0; this.path = []; }
      });
    };
    link('exp-wr', 'wr'); link('exp-wi', 'wi');
  },

  _bindScroll() {
    const wrap = document.getElementById('wrap-exp');
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const f = e.deltaY < 0 ? 1.12 : 0.88;
      S.exp.scale = Math.max(20, Math.min(500, S.exp.scale * f));
    }, { passive: false });
  },

  onWChange() {
    const alg = ALGEBRAS[ALG]; const { wr, wi } = S.exp;
    const sign = wi < 0 ? '−' : '+';
    document.getElementById('exp-w-readout').textContent =
      `w = ${wr.toFixed(2)} ${sign} ${Math.abs(wi).toFixed(2)}${alg.unit}`;
    document.getElementById('exp-wr').value = wr; document.getElementById('exp-wr-v').textContent = wr.toFixed(2);
    document.getElementById('exp-wi').value = wi; document.getElementById('exp-wi-v').textContent = wi.toFixed(2);
    S.exp.t = 0; this.path = [];
  },

  update(dt) {
    if (!S.exp.playing) return;
    const alg = ALGEBRAS[ALG];
    const { wr, wi, tmax, speed } = S.exp;
    S.exp.t += dt * speed;
    if (S.exp.t > tmax) { S.exp.t = 0; this.path = []; }
    const [x,y] = alg.exp(wr * S.exp.t, wi * S.exp.t);
    this.path.push([x, y]);
    if (this.path.length > 2000) this.path.shift();
  },

  render() {
    const canvas = this.canvas, ctx = this.ctx;
    resizeCanvas(canvas);
    const { width: W, height: H } = canvas;
    const sc = S.exp.scale;
    const alg = ALGEBRAS[ALG];
    const { wr, wi, tmax } = S.exp;

    ctx.fillStyle = themeColor('--bg-stage-edge', '#050814'); ctx.fillRect(0, 0, W, H);
    drawBgGrid(ctx, W, H, sc);
    drawAxes(ctx, W, H, sc);

    if (ALG === 'hyperbolic') drawNullLines(ctx, W, H, alg.col.null);

    // Ghost unit curve
    ctx.save(); ctx.globalAlpha = 0.22;
    drawUnitCurve(ctx, W, H, sc, alg.lambda, '#ffffff', 1);
    ctx.restore();

    // Full path outline (subtle guide behind traced path)
    const light = !!(window.HyperTheme && window.HyperTheme.isLightTheme());
    if (tmax > 0) {
      ctx.save();
      ctx.strokeStyle = alg.col.a;
      ctx.globalAlpha = light ? 0.30 : 0.20;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      let fst = true;
      const steps = Math.ceil(tmax / 0.05);
      for (let i = 0; i <= steps; i++) {
        const t = i/steps * tmax;
        const [x,y] = alg.exp(wr*t, wi*t);
        const [px,py] = toCv(x, y, W, H, sc);
        if (fst) { ctx.moveTo(px,py); fst=false; } else ctx.lineTo(px,py);
      }
      ctx.stroke(); ctx.restore();
    }

    // Traced path (rainbow with high visibility across light and dark themes)
    if (this.path.length > 1) {
      const rLight = light ? 42 : 60;
      const rSat = light ? 92 : 85;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 1; i < this.path.length; i++) {
        const frac = i / this.path.length;
        const hue = frac * 220 + 20;
        const [ax,ay] = toCv(this.path[i-1][0], this.path[i-1][1], W, H, sc);
        const [bx,by] = toCv(this.path[i][0],   this.path[i][1],   W, H, sc);
        ctx.strokeStyle = `hsla(${hue},${rSat}%,${rLight}%,${(0.55+frac*0.45).toFixed(2)})`;
        ctx.lineWidth = 2.2 + frac * 1.4;
        if (!light) {
          ctx.shadowBlur = frac * 10; ctx.shadowColor = `hsla(${hue},85%,60%,1)`;
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.beginPath(); ctx.moveTo(ax,ay); ctx.lineTo(bx,by); ctx.stroke();
      }
      ctx.restore();

      // Current position dot
      const cur = this.path[this.path.length-1];
      const [cpx,cpy] = toCv(cur[0], cur[1], W, H, sc);
      glowDot(ctx, cpx, cpy, 7, alg.col.a, 20);
      glowDot(ctx, cpx, cpy, 3, '#ffffff', 0);
    }

    // t=1 marker
    const [t1x,t1y] = alg.exp(wr, wi);
    const [t1px,t1py] = toCv(t1x, t1y, W, H, sc);
    const [ox,oy] = toCv(0, 0, W, H, sc);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.setLineDash([4,4]);
    ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(t1px,t1py); ctx.stroke();
    ctx.setLineDash([]);
    glowDot(ctx, t1px, t1py, 3, alg.col.b, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.font = '11px JetBrains Mono,monospace';
    ctx.fillText('t=1', t1px+6, t1py-4);
    ctx.restore();

    // Origin
    glowDot(ctx, ox, oy, 4, 'rgba(255,255,255,0.5)', 0);
  },
};
