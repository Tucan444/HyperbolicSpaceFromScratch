/* ================================================================
   field.js — Vector Field + Particle System module
   ================================================================ */
'use strict';

const Field = {
  canvas: null, ctx: null, picker: null,
  particles: [],

  init() {
    this.canvas = document.getElementById('canvas-field');
    this.ctx    = this.canvas.getContext('2d');
    this.picker = new WPicker('picker-field', 'field', [-2, 2], () => this.onWChange());
    this._bindControls();
    this._bindScroll();
    this.resetParticles();
  },

  _bindControls() {
    const sync = (id, prop) => {
      const el = document.getElementById(id);
      el.addEventListener('input', () => {
        const v = parseFloat(el.value);
        S.field[prop] = v;
        document.getElementById(id + '-v').textContent = v.toFixed(2);
        if (prop === 'wr' || prop === 'wi') { this.picker.render(); this.onWChange(); }
      });
    };
    sync('field-wr', 'wr'); sync('field-wi', 'wi');
    sync('field-speed', 'speed'); sync('field-fade', 'fade');

    const countEl = document.getElementById('field-count');
    countEl.addEventListener('input', () => {
      S.field.particleCount = parseInt(countEl.value);
      document.getElementById('field-count-v').textContent = countEl.value;
      this.resetParticles();
    });
    document.getElementById('field-reset-btn').addEventListener('click', () => this.resetParticles());
  },

  _bindScroll() {
    const wrap = document.getElementById('wrap-field');
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const f = e.deltaY < 0 ? 1.12 : 0.88;
      S.field.scale = Math.max(20, Math.min(500, S.field.scale * f));
      this.resetParticles(); // respawn for new view range
    }, { passive: false });
  },

  onWChange() {
    const alg = ALGEBRAS[ALG]; const { wr, wi } = S.field;
    const sign = wi < 0 ? '−' : '+';
    document.getElementById('field-w-readout').textContent =
      `w = ${wr.toFixed(2)} ${sign} ${Math.abs(wi).toFixed(2)}${alg.unit}`;
    document.getElementById('field-wr').value = wr; document.getElementById('field-wr-v').textContent = wr.toFixed(2);
    document.getElementById('field-wi').value = wi; document.getElementById('field-wi-v').textContent = wi.toFixed(2);
  },

  resetParticles() {
    const { canvas } = this;
    const W = canvas.width || 600, H = canvas.height || 600;
    const sc = S.field.scale;
    const rx = (W/2)/sc + 1, ry = (H/2)/sc + 1;
    this.particles = Array.from({ length: S.field.particleCount }, () => ({
      x: (Math.random()-0.5) * rx * 2.2,
      y: (Math.random()-0.5) * ry * 2.2,
      hue: Math.random() * 360,
      life: Math.random(),
    }));
    S.field.fieldClear = true;
  },

  update(dt) {
    const alg = ALGEBRAS[ALG];
    const { wr, wi, speed } = S.field;
    const { canvas } = this;
    const sc = S.field.scale;
    const rx = (canvas.width/2)/sc + 1.5, ry = (canvas.height/2)/sc + 1.5;

    for (const p of this.particles) {
      const [vx,vy] = alg.mul(wr, wi, p.x, p.y);
      const vmag = Math.sqrt(vx*vx + vy*vy) || 1;
      p.vmag = vmag;
      // Cap velocity so particles don't fly off instantly
      const norm = Math.min(vmag, 3) / vmag;
      p.x += vx * norm * dt * speed * 0.5;
      p.y += vy * norm * dt * speed * 0.5;
      p.life += dt * 0.18;
      if (Math.abs(p.x) > rx || Math.abs(p.y) > ry || p.life > 1) {
        p.x = (Math.random()-0.5) * rx * 2;
        p.y = (Math.random()-0.5) * ry * 2;
        p.hue = Math.random() * 360;
        p.life = 0;
      }
    }
  },

  render() {
    const canvas = this.canvas, ctx = this.ctx;
    const wasResized = resizeCanvas(canvas);
    const { width: W, height: H } = canvas;
    const sc = S.field.scale;
    const alg = ALGEBRAS[ALG];

    if (wasResized || S.field.fieldClear) {
      ctx.fillStyle = themeColor('--bg-stage-edge', '#050814'); ctx.fillRect(0, 0, W, H);
      S.field.fieldClear = false;
      if (wasResized) this.resetParticles();
    }

    // Fade trail toward theme stage edge color cleanly in both light & dark modes
    ctx.save();
    ctx.globalAlpha = S.field.fade;
    ctx.fillStyle = themeColor('--bg-stage-edge', '#050814');
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Arrow field overlay
    if (S.field.arrows) {
      const { wr, wi } = S.field;
      const gridStep = 58;
      ctx.save();
      for (let px = gridStep/2; px < W; px += gridStep) {
        for (let py = gridStep/2; py < H; py += gridStep) {
          const [mx,my] = fromCv(px, py, W, H, sc);
          const [vx,vy] = alg.mul(wr, wi, mx, my);
          const vmag = Math.sqrt(vx*vx + vy*vy) || 1;
          const norm = Math.min(vmag, 2) / vmag;
          const len = 22 * norm;
          const alpha = (0.15 + norm*0.2).toFixed(2);
          drawArrow(ctx, px, py, px + vx/vmag*len, py - vy/vmag*len,
            `rgba(255,255,255,${alpha})`, 0.8);
        }
      }
      ctx.restore();
    }

    // Null lines
    if (S.field.null && ALG === 'hyperbolic') drawNullLines(ctx, W, H, alg.col.null);

    // Unit curve
    if (S.field.unit) drawUnitCurve(ctx, W, H, sc, alg.lambda, alg.col.a + '55', 1.2);

    // Particles
    const light = !!(window.HyperTheme && window.HyperTheme.isLightTheme());
    const pLight = light ? 44 : 65;
    const pSat = light ? 88 : 80;
    ctx.save();
    for (const p of this.particles) {
      const [px,py] = toCv(p.x, p.y, W, H, sc);
      const alpha = (0.65 + 0.35*(1-p.life)).toFixed(2);
      
      const vmag = p.vmag || 0;
      const hue = Math.max(0, 240 - (vmag * 60)); // 0 magnitude = blue(240), higher magnitude = red/orange(0)
      
      if (!light) {
        ctx.shadowBlur = 5; ctx.shadowColor = `hsla(${hue},${pSat}%,60%,0.8)`;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fillStyle = `hsla(${hue},${pSat}%,${pLight}%,${alpha})`;
      ctx.beginPath(); ctx.arc(px, py, 1.6, 0, TAU); ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.restore();

    drawAxes(ctx, W, H, sc, 'rgba(255,255,255,0.1)');
  },
};
