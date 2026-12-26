/* ================================================================
   main.js — App initialization, tab/algebra switching, preset buttons,
             animation loop
   ================================================================ */
'use strict';

// ================================================================
// PRESET BUTTONS
// ================================================================
function initPresets() {
  document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      const wr  = parseFloat(btn.dataset.wr);
      const wi  = parseFloat(btn.dataset.wi);
      S[tab].wr = wr; S[tab].wi = wi;

      // Sync sliders
      const rEl = document.getElementById(`${tab}-wr`);
      const iEl = document.getElementById(`${tab}-wi`);
      if (rEl) { rEl.value = wr; document.getElementById(`${tab}-wr-v`).textContent = wr.toFixed(2); }
      if (iEl) { iEl.value = wi; document.getElementById(`${tab}-wi-v`).textContent = wi.toFixed(2); }

      // Trigger callbacks
      if (tab === 'plane') { Plane.picker.wr=wr; Plane.picker.wi=wi; Plane.picker.render(); Plane.onWChange(); }
      if (tab === 'field') { Field.picker.wr=wr; Field.picker.wi=wi; Field.picker.render(); Field.onWChange(); }
      if (tab === 'exp')   { Exp.picker.wr=wr;   Exp.picker.wi=wi;   Exp.picker.render();   Exp.onWChange(); }
    });
  });
}

// ================================================================
// ALGEBRA SWITCHER
// ================================================================
function switchAlgebra(alg) {
  ALG = alg;
  document.body.dataset.algebra = alg;

  // Update header buttons
  document.querySelectorAll('.alg-btn').forEach(b => b.classList.toggle('active', b.dataset.algebra === alg));

  // Update logo gradient
  const algData = ALGEBRAS[alg];
  const logo = document.querySelector('.logo-glyph');
  logo.style.background = `linear-gradient(135deg,${algData.col.a},${algData.col.b})`;
  logo.style.webkitBackgroundClip = 'text';
  logo.style.backgroundClip = 'text';

  // Re-render all pickers
  Plane.picker?.render();
  Field.picker?.render();
  Exp.picker?.render();

  // Update readouts
  Plane.onWChange();
  Field.onWChange();
  Exp.onWChange();

  // Reset animated state
  Field.resetParticles();
  S.exp.t = 0; Exp.path = [];
}

// ================================================================
// TAB SWITCHER
// ================================================================
function switchTab(tab) {
  TAB = tab;

  // Update tab nav & panes
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === `pane-${tab}`));

  // Particles need first reset when first shown
  if (tab === 'field' && S.field.needsReset) {
    S.field.needsReset = false;
    Field.resetParticles();
  }
}

// ================================================================
// ANIMATION LOOP
// ================================================================
let lastTs = 0;
function loop(ts) {
  const dt = Math.min((ts - lastTs) / 1000, 0.05);
  lastTs = ts;

  switch (TAB) {
    case 'plane':   Plane.render();                    break;
    case 'field':   Field.update(dt); Field.render();  break;
    case 'exp':     Exp.update(dt);   Exp.render();    break;
  }

  requestAnimationFrame(loop);
}

// ================================================================
// INIT
// ================================================================
function init() {
  document.body.dataset.algebra = 'hyperbolic';

  // Init modules
  Plane.init();
  Field.init();
  Exp.init();
  initPresets();

  // Wire tab nav
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // Wire algebra switcher
  document.querySelectorAll('.alg-btn').forEach(btn => {
    btn.addEventListener('click', () => switchAlgebra(btn.dataset.algebra));
  });

  // Initial display sync
  Plane.onWChange();
  Field.onWChange();
  Exp.onWChange();

  // Handle window resize
  window.addEventListener('resize', () => {
    Plane.picker?.render();
    Field.picker?.render();
    Exp.picker?.render();
  });

  // Re-render canvases when Style Studio updates theme tokens live
  if (window.HyperTheme) {
    window.HyperTheme.onChange(() => {
      const algData = ALGEBRAS[ALG];
      const logo = document.querySelector('.logo-glyph');
      if (logo) {
        logo.style.background = `linear-gradient(135deg,${algData.col.a},${algData.col.b})`;
        logo.style.webkitBackgroundClip = 'text';
        logo.style.backgroundClip = 'text';
      }
      Plane.picker?.render();
      Field.picker?.render();
      Exp.picker?.render();
      S.field.fieldClear = true;
    });
  }

  // Start animation loop
  requestAnimationFrame(loop);
}

document.addEventListener('DOMContentLoaded', init);
