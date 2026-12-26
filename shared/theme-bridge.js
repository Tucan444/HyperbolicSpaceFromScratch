/**
 * HyperSeries Live Theme Bridge (shared/theme-bridge.js)
 * - Reads live CSS custom properties and listens for Style Studio postMessage updates.
 * - Adapts surface glass, borders, Canvas 2D inks/grids, and Three.js materials
 *   across both dark and light themes seamlessly.
 */
(function () {
  const STORAGE_KEY = 'hyperseries_theme_tokens_v3';

  const DEFAULT_TOKENS = {
    '--bg-outer': '#050814',
    '--bg-stage-center': '#0d152e',
    '--bg-stage-edge': '#050814',
    '--surface-glass': 'rgba(10, 16, 34, 0.88)',
    '--surface-glass-strong': 'rgba(10, 16, 34, 0.96)',
    '--surface-card': 'rgba(255, 255, 255, 0.04)',
    '--surface-card-hover': 'rgba(255, 255, 255, 0.08)',
    '--border-subtle': 'rgba(255, 255, 255, 0.10)',
    '--border-default': 'rgba(255, 255, 255, 0.18)',
    '--border-strong': 'rgba(255, 255, 255, 0.34)',
    '--stage-border': 'rgba(255, 255, 255, 0.14)',
    '--glass-blur': '16px',
    '--font-sans': "'Inter', system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
    '--font-mono': "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
    '--text-primary': '#f8fafc',
    '--text-secondary': '#cbd5e1',
    '--text-muted': '#94a3b8',
    '--text-dim': '#64748b',
    '--radius-xs': '0px',
    '--radius-sm': '0px',
    '--radius-md': '0px',
    '--radius-lg': '0px',
    '--radius-pill': '0px',
    '--glow-enabled': '1',
    '--glow-rings': '3',
    '--glow-stroke': '1px',
    '--glow-gap-base': '3px',
    '--glow-gap-growth': '2.2',
    '--glow-gap-1': '3px',
    '--glow-gap-2': '7px',
    '--glow-gap-3': '15px',
    '--accent-primary': '#38bdf8',
    '--accent-secondary': '#4dffc3',
    '--accent-warm': '#fbbf24',
    '--accent-danger': '#f43f5e',
    '--math-hyperbolic': '#4dffc3',
    '--math-euclidean': '#38bdf8',
    '--math-complex': '#c084fc',
    '--math-dual': '#4ade80',
    '--math-null': '#fbbf24',
    '--math-spacelike': '#f43f5e',
    '--math-vec-u': '#38bdf8',
    '--math-vec-v': '#f472b6',
    '--math-result': '#fbbf24',
    '--math-grid': '#334155',
    '--math-axis': '#94a3b8'
  };

  const CANONICAL_HEX_TO_VAR = {
    '#4dffc3': '--math-hyperbolic',
    '#38bdf8': '--math-euclidean',
    '#00f0ff': '--math-euclidean',
    '#c084fc': '--math-complex',
    '#4ade80': '--math-dual',
    '#fbbf24': '--math-null',
    '#f43f5e': '--math-spacelike',
    '#f472b6': '--math-vec-v',
    '#050814': '--bg-stage-edge',
    '#050914': '--bg-stage-edge',
    '#050711': '--bg-stage-edge',
    '#05070f': '--bg-stage-edge',
    '#020617': '--bg-stage-edge',
    '#060913': '--bg-stage-edge',
    '#060914': '--bg-stage-edge',
    '#030712': '--bg-stage-edge',
    '#080b1a': '--bg-stage-edge',
    '#090d1a': '--bg-stage-edge',
    '#0a1024': '--bg-stage-edge',
    '#070b18': '--bg-stage-edge',
    '#070d1a': '--bg-stage-edge',
    '#0c1125': '--bg-stage-center',
    '#0c1529': '--bg-stage-center',
    '#0d152c': '--bg-stage-center'
  };

  const LIGHT_INK_HEX_TO_VAR = {
    '#ffffff': '--text-primary',
    '#fff': '--text-primary',
    '#f8fafc': '--text-primary',
    '#f1f5f9': '--text-primary',
    '#e2e8f0': '--text-secondary',
    '#cbd5e1': '--text-secondary',
    '#94a3b8': '--text-muted',
    '#64748b': '--text-dim'
  };

  let activeOverrides = {};
  const listeners = new Set();

  function get(varName, fallback) {
    if (activeOverrides[varName]) return activeOverrides[varName];
    const val = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    return val || fallback || DEFAULT_TOKENS[varName] || '';
  }

  function parseHex(hex) {
    const clean = (hex || '').trim().replace('#', '');
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
      ];
    }
    return null;
  }

  function luminanceFromHex(hex) {
    const rgb = parseHex(hex);
    if (!rgb) return 0;
    return (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
  }

  function isLightTheme() {
    return luminanceFromHex(get('--bg-stage-edge', '#050814')) > 0.52;
  }

  function rgba(varName, alpha, fallback) {
    const raw = get(varName, fallback);
    const rgb = parseHex(raw);
    if (rgb) return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
    if (raw.startsWith('rgb(')) {
      return raw.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
    }
    return raw;
  }

  function toRgbaWithAlpha(colorStr, alpha) {
    const rgb = parseHex(colorStr);
    if (rgb) return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
    return colorStr;
  }

  function resolveMappedColor(val, gradOffset) {
    if (typeof val !== 'string') return val;
    const trimmed = val.trim();
    const light = isLightTheme();

    // 1. Hex string
    if (trimmed[0] === '#') {
      const key = trimmed.toLowerCase();
      if (CANONICAL_HEX_TO_VAR[key]) {
        return get(CANONICAL_HEX_TO_VAR[key], trimmed);
      }
      if (light) {
        if (LIGHT_INK_HEX_TO_VAR[key]) {
          return get(LIGHT_INK_HEX_TO_VAR[key], '#141824');
        }
        const rgb = parseHex(key);
        if (rgb && rgb[0] < 40 && rgb[1] < 50 && rgb[2] < 90) {
          return get(gradOffset === 0 ? '--bg-stage-center' : '--bg-stage-edge');
        }
      }
      return val;
    }

    // 2. rgb(...) / rgba(...) string
    const m = trimmed.match(/^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i);
    if (m) {
      const r = Math.round(parseFloat(m[1]));
      const g = Math.round(parseFloat(m[2]));
      const b = Math.round(parseFloat(m[3]));
      const a = m[4] !== undefined ? parseFloat(m[4]) : 1;

      const hexKey = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
      if (CANONICAL_HEX_TO_VAR[hexKey]) {
        const mapped = get(CANONICAL_HEX_TO_VAR[hexKey]);
        return a < 1 ? toRgbaWithAlpha(mapped, a) : mapped;
      }

      if (light) {
        // Dark navy/slate canvas backgrounds & cards -> light paper/glass
        if (r < 42 && g < 55 && b < 95 && !(r === 0 && g === 0 && b === 0 && a <= 0.65)) {
          if (a >= 0.99) {
            return get(gradOffset === 0 ? '--bg-stage-center' : '--bg-stage-edge');
          }
          if (a >= 0.35) {
            return `rgba(255, 255, 255, ${Math.min(0.95, a + 0.06).toFixed(3)})`;
          }
          return `rgba(15, 23, 42, ${(a * 0.45).toFixed(3)})`;
        }

        // Dark/muddy blue-cyan disk gradient tints -> subtle theme accent tint
        if (r < 60 && g < 135 && b > r + 25 && a <= 0.32) {
          const accRgb = parseHex(get('--accent-primary', '#dc2626')) || [220, 38, 38];
          return `rgba(${accRgb[0]}, ${accRgb[1]}, ${accRgb[2]}, ${(a * 0.45).toFixed(3)})`;
        }

        // Light-theme ink/grid adaptation for white / ice-blue / light-slate strokes
        // Never treat pure white (255,255,255) as a background fade; only preserve
        // non-pure-white low-alpha canvas trail fades matching --bg-stage-edge.
        if (r > 130 && g > 140 && b > 160) {
          const isPureWhite = (r === 255 && g === 255 && b === 255);
          if (!isPureWhite && a <= 0.15) {
            const bgEdge = parseHex(get('--bg-stage-edge', '#050814'));
            if (bgEdge && Math.abs(r - bgEdge[0]) <= 4 && Math.abs(g - bgEdge[1]) <= 4 && Math.abs(b - bgEdge[2]) <= 4) {
              return val;
            }
          }
          const inkRgb = parseHex(get('--text-primary', '#141824')) || [20, 24, 36];
          const adjA = a <= 0.14 ? Math.min(0.22, a * 2.0) : Math.min(0.95, Math.max(a, 0.55));
          return `rgba(${inkRgb[0]}, ${inkRgb[1]}, ${inkRgb[2]}, ${adjA.toFixed(3)})`;
        }
      }
    }

    return val;
  }

  function patchCanvas2D() {
    if (typeof CanvasRenderingContext2D === 'undefined') return;
    const proto = CanvasRenderingContext2D.prototype;
    if (proto.__hyperColorPatched) return;
    proto.__hyperColorPatched = true;

    ['fillStyle', 'strokeStyle', 'shadowColor'].forEach(prop => {
      try {
        const desc = Object.getOwnPropertyDescriptor(proto, prop);
        if (!desc || !desc.set || !desc.get || !desc.configurable) return;
        const origSet = desc.set;
        const origGet = desc.get;
        Object.defineProperty(proto, prop, {
          configurable: true,
          enumerable: true,
          get() { return origGet.call(this); },
          set(v) { return origSet.call(this, resolveMappedColor(v)); }
        });
      } catch (_) {}
    });

    if (typeof CanvasGradient !== 'undefined' && CanvasGradient.prototype.addColorStop) {
      const origStop = CanvasGradient.prototype.addColorStop;
      CanvasGradient.prototype.addColorStop = function (offset, color) {
        return origStop.call(this, offset, resolveMappedColor(color, offset));
      };
    }
  }

  // ===== THREE.JS COLOR, MATERIAL & LIGHT PATCH =====
  const trackedThreeColors = [];
  const trackedThreeRenderers = [];

  function mixHexInts(hexA, hexB, t) {
    const ar = (hexA >> 16) & 255, ag = (hexA >> 8) & 255, ab = hexA & 255;
    const br = (hexB >> 16) & 255, bg = (hexB >> 8) & 255, bb = hexB & 255;
    const r = Math.round(ar * (1 - t) + br * t);
    const g = Math.round(ag * (1 - t) + bg * t);
    const b = Math.round(ab * (1 - t) + bb * t);
    return (r << 16) | (g << 8) | b;
  }

  function cssVarToInt(varName, fallbackInt) {
    const rgb = parseHex(get(varName));
    return rgb ? ((rgb[0] << 16) | (rgb[1] << 8) | rgb[2]) : fallbackInt;
  }

  function resolveThreeColorForRole(origHex, role) {
    const hexStr = '#' + (origHex >>> 0).toString(16).padStart(6, '0').toLowerCase();
    const light = isLightTheme();
    const r = (origHex >> 16) & 255;
    const g = (origHex >> 8) & 255;
    const b = origHex & 255;

    // 1. Lights: NEVER darken white lights; soften colored rim lights in light mode
    if (role === 'light') {
      if (!light) return origHex;
      if (origHex === 0xffffff) return 0xffffff;
      return mixHexInts(0xffffff, origHex, 0.25);
    }

    // 2. Emissive: remove dark muddy blue/shadow emissives in light mode
    if (role === 'emissive') {
      if (light && r < 95 && g < 75 && b < 130) return 0x000000;
      if (CANONICAL_HEX_TO_VAR[hexStr]) return resolveThreeInt(origHex);
      return origHex;
    }

    // 3. Specular: neutral clean highlight in light mode
    if (role === 'specular') {
      if (light && CANONICAL_HEX_TO_VAR[hexStr]) return 0xffffff;
      if (CANONICAL_HEX_TO_VAR[hexStr]) return resolveThreeInt(origHex);
      return origHex;
    }

    // 4. 3D Surfaces: keep white white, map canonical accents, lift dark navy surfaces to soft pastel stone
    if (role === 'surface') {
      if (CANONICAL_HEX_TO_VAR[hexStr]) {
        // Avoid turning dark stage-bg colors on meshes invisible; lift them gently
        if (light && r < 40 && g < 50 && b < 90) {
          const base = cssVarToInt('--bg-stage-center', 0xffffff);
          const acc = cssVarToInt('--accent-primary', 0xdc2626);
          return mixHexInts(base, acc, 0.14);
        }
        return resolveThreeInt(origHex);
      }
      if (light && r < 75 && g < 105 && b < 170) {
        const base = cssVarToInt('--bg-stage-center', 0xffffff);
        const acc = cssVarToInt('--accent-primary', 0xdc2626);
        return mixHexInts(base, acc, 0.16);
      }
      return origHex;
    }

    // 5. Lines / Fog / GridHelper / Unlit Markers
    if (light && !CANONICAL_HEX_TO_VAR[hexStr] && r >= 24 && r <= 75 && g >= 30 && g <= 90 && b >= 45 && b <= 120) {
      return cssVarToInt('--math-grid', 0xcbd5e1);
    }
    return resolveThreeInt(origHex);
  }

  function resolveThreeInt(intHex) {
    const hex = '#' + (intHex >>> 0).toString(16).padStart(6, '0').toLowerCase();
    const mapped = resolveMappedColor(hex);
    const rgb = parseHex(mapped);
    if (!rgb) return intHex;
    return (rgb[0] << 16) | (rgb[1] << 8) | rgb[2];
  }

  function trackThreeColor(c, role) {
    if (!c || !c.isColor) return;
    if (typeof c.__hyperOrigHex !== 'number') {
      c.__hyperOrigHex = c.getHex();
    }
    if (role) c.__hyperRole = role;
    if (!c.__hyperTracked) {
      c.__hyperTracked = true;
      trackedThreeColors.push(c);
    }
  }

  function patchThreeJS() {
    if (typeof window.THREE === 'undefined' || !window.THREE.Color) return;
    const T = window.THREE;
    if (T.__hyperPatched) return;
    T.__hyperPatched = true;

    const origSetHex = T.Color.prototype.setHex;
    let inSetHex = false;
    T.Color.prototype.setHex = function (hex) {
      if (!inSetHex && typeof hex === 'number') {
        this.__hyperOrigHex = hex;
        if (!this.__hyperTracked) {
          this.__hyperTracked = true;
          trackedThreeColors.push(this);
        }
        hex = resolveThreeColorForRole(hex, this.__hyperRole || 'line');
      }
      inSetHex = true;
      try {
        return origSetHex.call(this, hex);
      } finally {
        inSetHex = false;
      }
    };

    // Tag material color roles (surface vs line vs emissive vs specular)
    if (T.Material && T.Material.prototype.setValues) {
      const origSetValues = T.Material.prototype.setValues;
      T.Material.prototype.setValues = function (values) {
        const res = origSetValues.call(this, values);
        const isLine = !this.vertexColors && (
          this.isLineBasicMaterial || this.isLineDashedMaterial || this.isPointsMaterial ||
          (this.isMeshBasicMaterial && !this.map && !this.transparent)
        );
        const role = isLine ? 'line' : 'surface';
        if (this.color && this.color.isColor) {
          trackThreeColor(this.color, role);
          this.color.setHex(this.color.__hyperOrigHex);
        }
        if (this.emissive && this.emissive.isColor) {
          trackThreeColor(this.emissive, 'emissive');
          this.emissive.setHex(this.emissive.__hyperOrigHex);
        }
        if (this.specular && this.specular.isColor) {
          trackThreeColor(this.specular, 'specular');
          this.specular.setHex(this.specular.__hyperOrigHex);
        }
        return res;
      };
    }

    // Tag Light constructors so lights never get darkened in Light Mode
    ['AmbientLight', 'DirectionalLight', 'PointLight', 'SpotLight', 'HemisphereLight'].forEach(name => {
      const Orig = T[name];
      if (typeof Orig !== 'function') return;
      T[name] = function () {
        const inst = Reflect.construct(Orig, arguments, new.target || Orig);
        if (inst.color && inst.color.isColor) {
          trackThreeColor(inst.color, 'light');
          inst.color.setHex(inst.color.__hyperOrigHex);
        }
        if (inst.groundColor && inst.groundColor.isColor) {
          trackThreeColor(inst.groundColor, 'light');
          inst.groundColor.setHex(inst.groundColor.__hyperOrigHex);
        }
        return inst;
      };
      T[name].prototype = Orig.prototype;
    });

    if (T.WebGLRenderer && T.WebGLRenderer.prototype.setClearColor) {
      const origClear = T.WebGLRenderer.prototype.setClearColor;
      T.WebGLRenderer.prototype.setClearColor = function (color, alpha) {
        if (!this.__hyperTracked) {
          this.__hyperTracked = true;
          trackedThreeRenderers.push({ renderer: this, alpha });
        }
        if (typeof color === 'number') {
          color = resolveThreeInt(color);
        }
        return origClear.call(this, color, alpha);
      };
    }
  }

  function refreshThreeJS() {
    if (typeof window.THREE === 'undefined') return;
    for (let i = 0; i < trackedThreeColors.length; i++) {
      const c = trackedThreeColors[i];
      if (c && typeof c.__hyperOrigHex === 'number') {
        c.setHex(c.__hyperOrigHex);
      }
    }
    for (let i = 0; i < trackedThreeRenderers.length; i++) {
      const entry = trackedThreeRenderers[i];
      if (entry && entry.renderer) {
        const bgInt = resolveThreeInt(0x050814);
        entry.renderer.setClearColor(bgInt, entry.alpha);
      }
    }
  }

  patchCanvas2D();
  patchThreeJS();

  // ===== KATEX LIVE COLOR PATCH =====
  const trackedKatex = new Map();

  function remapTexColors(tex) {
    if (typeof tex !== 'string') return tex;
    return tex.replace(/#[0-9a-fA-F]{3,6}\b/g, (hex) => resolveMappedColor(hex));
  }

  function patchKatex() {
    if (typeof window.katex === 'undefined' || !window.katex.render) return;
    if (window.katex.__hyperPatched) return;
    window.katex.__hyperPatched = true;
    const origRender = window.katex.render.bind(window.katex);
    window.katex.render = function (tex, element, options) {
      if (element) {
        trackedKatex.set(element, { tex, options });
      }
      return origRender(remapTexColors(tex), element, options);
    };
    window.katex.__hyperOrigRender = origRender;
  }

  function refreshKatex() {
    if (typeof window.katex === 'undefined' || !window.katex.__hyperOrigRender) return;
    const origRender = window.katex.__hyperOrigRender;
    trackedKatex.forEach((entry, el) => {
      if (!el.isConnected) {
        trackedKatex.delete(el);
        return;
      }
      try {
        origRender(remapTexColors(entry.tex), el, entry.options);
      } catch (_) {}
    });
  }

  patchKatex();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', patchKatex);
  }

  function recomputeDerivedTokens(tokens) {
    const enabled = tokens['--glow-enabled'] !== '0';
    const base = Math.max(1, parseFloat(tokens['--glow-gap-base'] ?? get('--glow-gap-base', '3')) || 3);
    const growth = Math.max(1.1, parseFloat(tokens['--glow-gap-growth'] ?? get('--glow-gap-growth', '2.2')) || 2.2);
    tokens['--glow-gap-1'] = enabled ? `${Math.round(base)}px` : '0px';
    tokens['--glow-gap-2'] = enabled ? `${Math.round(base * growth)}px` : '0px';
    tokens['--glow-gap-3'] = enabled ? `${Math.round(base * growth * growth)}px` : '0px';

    // Auto-adapt surface glass & borders to stage brightness unless explicitly supplied
    const edge = tokens['--bg-stage-edge'] ?? get('--bg-stage-edge', '#050814');
    const light = luminanceFromHex(edge) > 0.52;
    if (light) {
      if (!tokens['--surface-glass']) tokens['--surface-glass'] = 'rgba(255, 255, 255, 0.86)';
      if (!tokens['--surface-glass-strong']) tokens['--surface-glass-strong'] = 'rgba(255, 255, 255, 0.96)';
      if (!tokens['--surface-card']) tokens['--surface-card'] = 'rgba(15, 23, 42, 0.045)';
      if (!tokens['--surface-card-hover']) tokens['--surface-card-hover'] = 'rgba(15, 23, 42, 0.09)';
      if (!tokens['--border-subtle']) tokens['--border-subtle'] = 'rgba(15, 23, 42, 0.11)';
      if (!tokens['--border-default']) tokens['--border-default'] = 'rgba(15, 23, 42, 0.20)';
      if (!tokens['--border-strong']) tokens['--border-strong'] = 'rgba(15, 23, 42, 0.36)';
      if (!tokens['--stage-border']) tokens['--stage-border'] = 'rgba(15, 23, 42, 0.22)';
    } else {
      if (!tokens['--surface-glass']) tokens['--surface-glass'] = DEFAULT_TOKENS['--surface-glass'];
      if (!tokens['--surface-glass-strong']) tokens['--surface-glass-strong'] = DEFAULT_TOKENS['--surface-glass-strong'];
      if (!tokens['--surface-card']) tokens['--surface-card'] = DEFAULT_TOKENS['--surface-card'];
      if (!tokens['--surface-card-hover']) tokens['--surface-card-hover'] = DEFAULT_TOKENS['--surface-card-hover'];
      if (!tokens['--border-subtle']) tokens['--border-subtle'] = DEFAULT_TOKENS['--border-subtle'];
      if (!tokens['--border-default']) tokens['--border-default'] = DEFAULT_TOKENS['--border-default'];
      if (!tokens['--border-strong']) tokens['--border-strong'] = DEFAULT_TOKENS['--border-strong'];
      if (!tokens['--stage-border']) tokens['--stage-border'] = DEFAULT_TOKENS['--stage-border'];
    }
  }

  function applyTokens(tokens, persist = false) {
    if (!tokens || typeof tokens !== 'object') return;
    const copy = { ...tokens };
    recomputeDerivedTokens(copy);
    if (copy['--glow-enabled'] === '0') {
      copy['--glow-stroke'] = '0px';
    }
    const root = document.documentElement;
    activeOverrides = { ...activeOverrides };
    Object.entries(copy).forEach(([k, v]) => {
      if (k.startsWith('--') && v != null) {
        const str = String(v);
        root.style.setProperty(k, str);
        activeOverrides[k] = str;
      }
    });
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(copy));
      } catch (_) {}
    }
    refreshThreeJS();
    refreshKatex();
    listeners.forEach(fn => {
      try { fn(copy); } catch (_) {}
    });
    try { window.dispatchEvent(new Event('resize')); } catch (_) {}
  }

  function clearSavedTokens() {
    const root = document.documentElement;
    activeOverrides = {};
    Object.keys(DEFAULT_TOKENS).forEach(k => root.style.removeProperty(k));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
    refreshThreeJS();
    refreshKatex();
    listeners.forEach(fn => {
      try { fn(DEFAULT_TOKENS); } catch (_) {}
    });
    try { window.dispatchEvent(new Event('resize')); } catch (_) {}
  }

  function loadSavedTokens() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        applyTokens(parsed, false);
        return parsed;
      }
    } catch (_) {}
    return null;
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.add(fn);
    return () => listeners.delete(fn);
  }

  window.addEventListener('message', (e) => {
    const data = e.data;
    if (!data || typeof data !== 'object') return;
    if (data.type === 'HYPER_THEME_UPDATE') {
      applyTokens(data.tokens, false);
    } else if (data.type === 'HYPER_THEME_RESET') {
      clearSavedTokens();
    }
  });

  loadSavedTokens();

  window.HyperTheme = {
    STORAGE_KEY,
    DEFAULT_TOKENS,
    get,
    rgba,
    isLightTheme,
    applyTokens,
    clearSavedTokens,
    loadSavedTokens,
    onChange
  };
})();
