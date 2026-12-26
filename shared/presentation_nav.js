/**
 * Unified Presentation Navigation Controller (shared/presentation_nav.js)
 * Connects Part 0, Part 1 (H¹), Split-Complex Explorer, and Part 2 (H²)
 * with consistent side chevrons, bottom status pill, importance badge, and Studio/Hub link.
 */
(function () {
  const SLIDES = window.HYPER_SLIDES || [];
  if (!SLIDES.length) return;

  function resolveCurrentIndex() {
    const path = window.location.pathname.replace(/\\/g, '/');
    const parts = path.split('/').filter(Boolean);
    const file = parts[parts.length - 1] || 'opening.html';
    const folder = parts[parts.length - 2] || '';

    let idx = SLIDES.findIndex(s => s.folder === folder && s.file === file);
    if (idx !== -1) return idx;

    // Fallback: match filename only if opened from unusual directory alias
    idx = SLIDES.findIndex(s => s.file === file);
    return idx !== -1 ? idx : 0;
  }

  const currentIndex = resolveCurrentIndex();
  const currentSlide = SLIDES[currentIndex];
  const isFirstSlide = currentIndex === 0;
  const isLastSlide = currentIndex === SLIDES.length - 1;

  function hrefFor(slide) {
    if (!slide) return '../index.html';
    if (slide.folder === currentSlide.folder) return slide.file;
    return `../${slide.folder}/${slide.file}`;
  }

  function goToSlide(index) {
    if (index < 0) return;
    if (index >= SLIDES.length) {
      window.location.href = '../index.html';
      return;
    }
    window.location.href = hrefFor(SLIDES[index]);
  }

  function goPrev() {
    if (!isFirstSlide) goToSlide(currentIndex - 1);
  }

  function goNext() {
    if (!isLastSlide) {
      goToSlide(currentIndex + 1);
    } else {
      goToSlide(0);
    }
  }

  function createControls() {
    if (document.getElementById('pres-nav-prev')) return;

    // Left Prev Chevron
    const prevBtn = document.createElement('button');
    prevBtn.id = 'pres-nav-prev';
    prevBtn.className = `pres-nav-btn pres-nav-left ${isFirstSlide ? 'pres-disabled' : ''}`;
    const prevSlide = !isFirstSlide ? SLIDES[currentIndex - 1] : null;
    const prevLabel = prevSlide ? `${prevSlide.chapter}: ${prevSlide.title}` : 'Start of Series';
    prevBtn.setAttribute('aria-label', `Previous: ${prevLabel}`);
    prevBtn.innerHTML = `
      <span class="pres-nav-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg></span>
      <span class="pres-nav-tooltip">&lsaquo; ${prevLabel}</span>
    `;
    if (!isFirstSlide) {
      prevBtn.addEventListener('click', (e) => { e.stopPropagation(); goPrev(); });
    }

    // Right Next Chevron
    const nextBtn = document.createElement('button');
    nextBtn.id = 'pres-nav-next';
    nextBtn.className = 'pres-nav-btn pres-nav-right';
    const nextSlide = !isLastSlide ? SLIDES[currentIndex + 1] : SLIDES[0];
    const nextLabel = isLastSlide
      ? 'Restart at Part 0: Overview'
      : `${nextSlide.chapter}: ${nextSlide.title}`;
    nextBtn.setAttribute('aria-label', `Next: ${nextLabel}`);
    nextBtn.innerHTML = `
      <span class="pres-nav-icon"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg></span>
      <span class="pres-nav-tooltip">${nextLabel} &rsaquo;</span>
    `;
    nextBtn.addEventListener('click', (e) => { e.stopPropagation(); goNext(); });

    // Unified Bottom Status Pill
    const indicator = document.createElement('div');
    indicator.id = 'pres-nav-indicator';
    indicator.className = 'pres-nav-indicator';

    const inIframe = window.self !== window.top;
    const hubHtml = inIframe
      ? ''
      : `<button type="button" id="pres-theme-toggle" class="pres-hub-link" style="cursor:pointer; font:inherit;" title="Toggle Dark / Light Theme">Dark</button><a href="../part0_intro/viz6_table_of_contents.html" class="pres-hub-link" title="Open Table of Contents">TOC</a>`;

    indicator.innerHTML = `
      ${hubHtml}
      <span class="pres-ch-pill">${currentSlide.chapter}</span>
      <span class="pres-title">${currentSlide.title}</span>
      <span class="pres-counter">${currentSlide.chapterIndex} / ${currentSlide.chapterTotal}</span>
    `;

    document.body.appendChild(prevBtn);
    document.body.appendChild(nextBtn);
    document.body.appendChild(indicator);

    // Wire up Dark / Light Theme Toggle (replaces Studio button)
    const themeBtn = document.getElementById('pres-theme-toggle');
    if (themeBtn && window.HyperTheme) {
      const LIGHT_THEME_TOKENS = {
        '--bg-outer': '#ece8e1',
        '--bg-stage-center': '#ffffff',
        '--bg-stage-edge': '#f7f4ee',
        '--text-primary': '#151821',
        '--text-secondary': '#334155',
        '--text-muted': '#5b667a',
        '--text-dim': '#8894a6',
        '--accent-primary': '#dc2626',
        '--accent-secondary': '#e11d48',
        '--math-hyperbolic': '#d91c45',
        '--math-euclidean': '#2d649e',
        '--math-complex': '#6d44b8',
        '--math-dual': '#117854',
        '--math-null': '#a65f06',
        '--math-spacelike': '#c2413b',
        '--math-vec-v': '#a33b84'
      };
      const syncThemeBtn = () => {
        const isLight = window.HyperTheme.isLightTheme();
        themeBtn.textContent = isLight ? 'Dark' : 'Light';
        themeBtn.title = isLight ? 'Switch to Dark Theme' : 'Switch to Light Theme';
      };
      syncThemeBtn();
      window.HyperTheme.onChange(syncThemeBtn);
      themeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.HyperTheme.isLightTheme()) {
          window.HyperTheme.clearSavedTokens();
        } else {
          window.HyperTheme.applyTokens(LIGHT_THEME_TOKENS, true);
        }
        syncThemeBtn();
      });
    }

    // Curriculum Importance Pill (Top-Left)
    if (currentSlide.importance) {
      const impPill = document.createElement('div');
      impPill.id = 'pres-importance-pill';
      impPill.className = `pres-importance-pill imp-level-${currentSlide.importance}`;
      impPill.title = `Curriculum Importance: ${currentSlide.importance}/5`;
      impPill.innerHTML = `
        <span class="pres-imp-dot"></span>
        <span class="pres-imp-lbl">IMP</span>
        <span class="pres-imp-val">${currentSlide.importance}/5</span>
      `;
      document.body.appendChild(impPill);
    }

    // Notify Style Studio parent if embedded in preview iframe
    if (inIframe) {
      try {
        window.parent.postMessage({
          type: 'HYPER_SLIDE_LOADED',
          id: currentSlide.id,
          title: currentSlide.title,
          chapter: currentSlide.chapter
        }, '*');
      } catch (_) {}
    }
  }

  function attachListeners() {
    window.addEventListener('keydown', (e) => {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 3) {
        e.preventDefault();
        goPrev();
      } else if (e.button === 4) {
        e.preventDefault();
        goNext();
      }
    });

    window.addEventListener('click', (e) => {
      const clickedBtn = e.target.closest('button');
      if (clickedBtn) {
        // Prevent focused buttons from hijacking/double-firing Spacebar play/pause
        try { clickedBtn.blur(); } catch (_) {}
        return;
      }
      if (e.target.closest('input, canvas, #ui, #controls, #controls-panel, #canvas-wrapper, #board-wrapper, a, select, [role="button"], .image-frame')) {
        return;
      }
      const x = e.clientX;
      const w = window.innerWidth;
      const margin = Math.max(64, w * 0.12);
      if (x < margin) goPrev();
      else if (x > w - margin) goNext();
    });

    // Global Spacebar play/pause fallback (registered on load so slide-specific handlers run first)
    const PLAY_SELECTORS = [
      '#btn-play', '#btn-anim', '#btn-animate', '#btn-mid-motion',
      '#btn-noise-drift', '#btn-h3-spin', '#btn-wander', '#btn-toggle-drift'
    ];
    window.addEventListener('load', () => {
      window.addEventListener('keydown', (e) => {
        if (e.defaultPrevented) return;
        if (e.code !== 'Space' && e.key !== ' ') return;
        const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
        if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;
        for (const sel of PLAY_SELECTORS) {
          const el = document.querySelector(sel);
          if (el && el.offsetParent !== null) {
            e.preventDefault();
            el.click();
            return;
          }
        }
      });
    });
  }

  function init() {
    createControls();
    attachListeners();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.PresentationNav = {
    slides: SLIDES,
    currentIndex,
    currentSlide,
    goPrev,
    goNext,
    goToSlide
  };
})();
