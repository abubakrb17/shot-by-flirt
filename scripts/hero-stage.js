/**
 * FlirtCity Photography — Phone-First 3D Kinetic Portrait Stage
 * Three.js WebGL optical darkroom stage with mobile-budget GLSL shader,
 * 65-75% vertical portrait dominance on phones, zero vertical scroll hijacking,
 * true IntersectionObserver rAF pause/resume, and instant CSS 3D fallback.
 */

const THREE_CDN_URLS = [
  'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js',
  'https://unpkg.com/three@0.170.0/build/three.module.min.js',
];

const PLATE_VERTEX_SHADER = /* glsl */ `
  uniform float uCurve;
  uniform float uVelocity;
  uniform float uFocus;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Subtle cylindrical optical lens curvature
    float bend = -uCurve * (pos.x * pos.x) * (0.42 + 0.58 * uFocus);
    pos.z += bend;

    // Fluid swipe & scroll velocity shear
    float clampedVel = clamp(uVelocity, -1.8, 1.8);
    pos.z += clampedVel * (uv.x - 0.5) * 0.22;
    pos.y += clampedVel * (uv.x - 0.5) * 0.05;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const PLATE_FRAGMENT_SHADER_DESKTOP = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uFocus;
  uniform float uVelocity;
  uniform float uPulse;
  uniform float uSweep;
  uniform float uOpacity;
  uniform float uHover;
  uniform vec2 uPointer;

  varying vec2 vUv;

  vec3 sampleOptical(vec2 uv, vec2 caOffset, float blurRadius) {
    if (blurRadius < 0.0005) {
      float r = texture2D(uTexture, clamp(uv + caOffset, 0.001, 0.999)).r;
      float g = texture2D(uTexture, uv).g;
      float b = texture2D(uTexture, clamp(uv - caOffset, 0.001, 0.999)).b;
      return vec3(r, g, b);
    }

    // 9-tap circular optical depth-of-field bokeh kernel for recessed desktop plates
    vec3 sum = texture2D(uTexture, uv).rgb * 0.24;
    vec2 aspect = vec2(1.0, 0.75) * blurRadius;
    sum += texture2D(uTexture, clamp(uv + vec2( 1.0,  0.0) * aspect, 0.001, 0.999)).rgb * 0.105;
    sum += texture2D(uTexture, clamp(uv + vec2(-1.0,  0.0) * aspect, 0.001, 0.999)).rgb * 0.105;
    sum += texture2D(uTexture, clamp(uv + vec2( 0.0,  1.0) * aspect, 0.001, 0.999)).rgb * 0.105;
    sum += texture2D(uTexture, clamp(uv + vec2( 0.0, -1.0) * aspect, 0.001, 0.999)).rgb * 0.105;
    sum += texture2D(uTexture, clamp(uv + vec2( 0.707,  0.707) * aspect, 0.001, 0.999)).rgb * 0.085;
    sum += texture2D(uTexture, clamp(uv + vec2(-0.707,  0.707) * aspect, 0.001, 0.999)).rgb * 0.085;
    sum += texture2D(uTexture, clamp(uv + vec2( 0.707, -0.707) * aspect, 0.001, 0.999)).rgb * 0.085;
    sum += texture2D(uTexture, clamp(uv + vec2(-0.707, -0.707) * aspect, 0.001, 0.999)).rgb * 0.085;
    return sum;
  }

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;
    float dist = length(centered);
    vec2 dir = dist > 0.0001 ? normalize(centered) : vec2(0.0);

    float caAmount = (0.0014 + abs(uVelocity) * 0.0075 + uPulse * 0.0068) * smoothstep(0.14, 0.78, dist);
    float blurRadius = pow(max(0.0, 1.0 - uFocus), 1.35) * 0.0075;
    vec3 color = sampleOptical(uv, dir * caAmount, blurRadius);

    float brightness = mix(0.36, 1.03, smoothstep(0.0, 1.0, uFocus));
    color *= brightness;

    float vig = 1.0 - smoothstep(0.45, 0.92, dist) * mix(0.46, 0.13, uFocus);
    color *= vig;

    float diag = (uv.x * 0.74 + uv.y * 0.66) - (uSweep * 1.65 - 0.25) - (uPointer.x * 0.16 + uPointer.y * 0.09);
    float glintBand = exp(-pow(diag * 5.0, 2.0));
    float sheenStrength = (0.07 + uPulse * 0.15 + uHover * 0.06) * (0.35 + 0.65 * uFocus);
    color += vec3(0.98, 0.95, 0.98) * glintBand * sheenStrength;

    float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float rim = 1.0 - smoothstep(0.002, 0.010, edgeDist);
    vec3 silverRim = vec3(0.76, 0.76, 0.84);
    vec3 safelightRim = vec3(1.0, 0.20, 0.40);
    vec3 rimColor = mix(silverRim, safelightRim, clamp(uFocus * 0.85 + uHover * 0.4, 0.0, 1.0));
    color = mix(color, rimColor, rim * mix(0.26, 0.74, uFocus));

    float alphaEdge = smoothstep(0.0, 0.004, edgeDist);
    gl_FragColor = vec4(color, uOpacity * alphaEdge);
  }
`;

// Mobile 60fps shader: single-fetch texture read (no 9-tap bokeh loop) + clean depth fog attenuation
const PLATE_FRAGMENT_SHADER_MOBILE = /* glsl */ `
  uniform sampler2D uTexture;
  uniform float uFocus;
  uniform float uPulse;
  uniform float uSweep;
  uniform float uOpacity;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    vec2 centered = uv - 0.5;
    float dist = length(centered);

    vec3 color = texture2D(uTexture, uv).rgb;

    // Clean depth-fog darkening toward darkroom obsidian on flanking plates
    vec3 darkroomFog = vec3(0.024, 0.024, 0.032);
    float depthFactor = smoothstep(0.0, 1.0, uFocus);
    color = mix(darkroomFog, color * mix(0.44, 1.02, depthFactor), mix(0.42, 1.0, depthFactor));

    // Soft optical vignette
    float vig = 1.0 - smoothstep(0.46, 0.94, dist) * mix(0.42, 0.14, uFocus);
    color *= vig;

    // Lightweight specular sweep on transitions
    float diag = (uv.x * 0.74 + uv.y * 0.66) - (uSweep * 1.65 - 0.25);
    float glint = exp(-pow(diag * 4.8, 2.0)) * (0.045 + uPulse * 0.13) * depthFactor;
    color += vec3(0.98, 0.95, 0.98) * glint;

    // Razor-thin safelight / silver glass bezel rim
    float edgeDist = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
    float rim = 1.0 - smoothstep(0.002, 0.009, edgeDist);
    vec3 rimColor = mix(vec3(0.72, 0.72, 0.80), vec3(1.0, 0.20, 0.40), depthFactor * 0.85);
    color = mix(color, rimColor, rim * mix(0.24, 0.68, depthFactor));

    float alphaEdge = smoothstep(0.0, 0.004, edgeDist);
    gl_FragColor = vec4(color, uOpacity * alphaEdge);
  }
`;

const PARTICLE_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aTone;
  uniform float uPixelRatio;
  uniform float uTime;

  varying float vTone;
  varying float vAlpha;

  void main() {
    vTone = aTone;
    vec3 pos = position;
    pos.y += sin(uTime * 0.35 + position.x * 1.7 + position.z) * 0.14;
    pos.x += cos(uTime * 0.24 + position.y * 1.3) * 0.10;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = aScale * uPixelRatio * (18.0 / max(1.5, -mvPos.z));
    vAlpha = smoothstep(-9.0, -2.0, mvPos.z) * 0.42;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PARTICLE_FRAGMENT_SHADER = /* glsl */ `
  varying float vTone;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float soft = pow(1.0 - d * 2.0, 2.2);
    vec3 bone = vec3(0.957, 0.945, 0.925);
    vec3 safelight = vec3(1.0, 0.20, 0.40);
    vec3 col = mix(bone, safelight, step(0.72, vTone));
    gl_FragColor = vec4(col, soft * vAlpha);
  }
`;

function hasWebGLSupport() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

async function loadThreeModule() {
  for (const url of THREE_CDN_URLS) {
    try {
      const mod = await import(url);
      if (mod && mod.WebGLRenderer) return mod;
    } catch {
      // Fallback cleanly to next mirror or CSS 3D stage
    }
  }
  return null;
}

function shortestCyclicDelta(index, target, count) {
  let delta = (index - target) % count;
  if (delta > count / 2) delta -= count;
  if (delta < -count / 2) delta += count;
  return delta;
}

/**
 * Initialize the Hero 3D Kinetic Portrait Stage (Three.js WebGL + CSS 3D fallback).
 * @param {object} config
 * @param {Array<{thumb: string, medium: string, full: string, title: string, optics: string}>} config.items
 * @param {(index: number) => void} config.onInspect
 */
export function initHeroStage({ items, onInspect }) {
  const stageEl = document.getElementById('hero-stage');
  const webglHost = document.getElementById('hero-webgl');
  const fallbackOrbit = document.getElementById('hero-fallback-orbit');
  const fallbackPlates = [...document.querySelectorAll('[data-hero-plate]')];
  const counterEl = document.getElementById('hero-counter');
  const titleEl = document.getElementById('hero-plate-title');
  const opticsEl = document.getElementById('hero-plate-optics');
  const modeEl = document.getElementById('hero-render-mode');
  const ticks = [...document.querySelectorAll('[data-hero-index]')];
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const inspectBtn = document.getElementById('hero-inspect');

  if (!stageEl || !items.length) return;

  const count = items.length;
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointerQuery = window.matchMedia('(pointer: coarse)');

  let activeIndex = 0;
  let targetPos = 0;
  let smoothPos = 0;
  let orbitVelocity = 0;
  let transitionPulse = 0;
  let sweepPhase = 0.25;
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;
  let heroVisible = true;
  let webglActive = false;
  let autoTimer = 0;
  let pointerHoveringStage = false;

  // Mouse drag state (desktop)
  let isDragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragMoved = 0;

  // Touch swipe state (strict horizontal axis lock so vertical scrolling is NEVER hijacked)
  let touchActive = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartPos = 0;
  let touchAxis = null; // 'x' | 'y' | null
  let touchVelocity = 0;
  let lastTouchX = 0;

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  function formatIndex(i) {
    return `${String(i + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;
  }

  function syncFallbackPlates() {
    stageEl.dataset.active = String(activeIndex);
    fallbackPlates.forEach((plate, idx) => {
      const delta = shortestCyclicDelta(idx, activeIndex, count);
      let state = 'hidden';
      if (delta === 0) state = 'active';
      else if (delta === 1) state = 'next';
      else if (delta === -1) state = 'prev';
      else if (delta === 2) state = 'far-next';
      else if (delta === -2) state = 'far-prev';
      plate.dataset.state = state;
    });
  }

  function syncHud() {
    const item = items[activeIndex];
    if (counterEl) counterEl.textContent = formatIndex(activeIndex);
    if (titleEl) titleEl.textContent = item.title;
    if (opticsEl) opticsEl.textContent = `${item.optics} · ISO 100`;
    ticks.forEach((btn, i) => {
      btn.setAttribute('aria-selected', String(i === activeIndex));
    });
    syncFallbackPlates();
  }

  function goToIndex(nextIdx, { triggerPulse = true } = {}) {
    const wrapped = ((nextIdx % count) + count) % count;
    const step = shortestCyclicDelta(wrapped, activeIndex, count);
    activeIndex = wrapped;
    targetPos = Math.round(targetPos) + step;
    if (triggerPulse && step !== 0) {
      transitionPulse = 1.0;
      sweepPhase = 0.0;
    }
    syncHud();
  }

  function stepBy(dir) {
    goToIndex(activeIndex + dir);
    restartAutoAdvance();
  }

  function restartAutoAdvance() {
    clearInterval(autoTimer);
    if (reducedMotionQuery.matches) return;
    autoTimer = window.setInterval(() => {
      if (!heroVisible || document.hidden || pointerHoveringStage || isDragging || touchActive || reducedMotionQuery.matches) {
        return;
      }
      goToIndex(activeIndex + 1);
    }, 8500);
  }

  // Bind HUD controls
  prevBtn?.addEventListener('click', () => stepBy(-1));
  nextBtn?.addEventListener('click', () => stepBy(1));
  inspectBtn?.addEventListener('click', () => onInspect?.(activeIndex));
  ticks.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.heroIndex);
      if (!Number.isNaN(idx)) {
        goToIndex(idx);
        restartAutoAdvance();
      }
    });
  });

  // Fallback plate clicks
  fallbackPlates.forEach((plate, idx) => {
    plate.addEventListener('click', () => {
      if (webglActive || dragMoved > 10) return;
      if (idx === activeIndex) {
        onInspect?.(activeIndex);
      } else {
        goToIndex(idx);
        restartAutoAdvance();
      }
    });
  });

  // Desktop mouse drag-to-orbit
  stageEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || reducedMotionQuery.matches) return;
    if (e.target.closest('a, button')) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartPos = targetPos;
    dragMoved = 0;
    stageEl.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (isDragging && e.pointerType === 'mouse') {
      const dx = dragStartX - e.clientX;
      dragMoved = Math.abs(dx);
      const sensitivity = Math.max(240, window.innerWidth * 0.24);
      const nextTarget = dragStartPos + dx / sensitivity;
      orbitVelocity = (nextTarget - targetPos) * 14;
      targetPos = nextTarget;

      const snapped = ((Math.round(targetPos) % count) + count) % count;
      if (snapped !== activeIndex) {
        activeIndex = snapped;
        syncHud();
      }
    }

    if (!heroVisible || reducedMotionQuery.matches || e.pointerType !== 'mouse') return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    pointer.tx = nx;
    pointer.ty = ny;

    if (!webglActive && fallbackOrbit) {
      fallbackOrbit.style.setProperty('--hero-tilt-y', `${(nx * 4.5).toFixed(2)}deg`);
      fallbackOrbit.style.setProperty('--hero-tilt-x', `${(-ny * 3.5).toFixed(2)}deg`);
    }
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    stageEl.classList.remove('is-dragging');
    const inertiaSnap = Math.round(targetPos + Math.max(-0.45, Math.min(0.45, orbitVelocity * 0.08)));
    targetPos = inertiaSnap;
    const wrapped = ((inertiaSnap % count) + count) % count;
    if (wrapped !== activeIndex) {
      activeIndex = wrapped;
      transitionPulse = 0.7;
      sweepPhase = 0.0;
      syncHud();
    }
    restartAutoAdvance();
  });

  // Mobile touch swipe: strict horizontal axis lock (|dx| > |dy| * 1.4) so vertical scroll NEVER stalls
  stageEl.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('a, button')) return;
    touchActive = true;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    lastTouchX = touchStartX;
    touchStartPos = targetPos;
    touchAxis = null;
    touchVelocity = 0;
    dragMoved = 0;
  }, { passive: true });

  stageEl.addEventListener('touchmove', (e) => {
    if (!touchActive || e.touches.length !== 1) return;
    const x = e.touches[0].clientX;
    const y = e.touches[0].clientY;
    const dx = touchStartX - x;
    const dy = touchStartY - y;

    if (!touchAxis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        touchAxis = 'x';
      } else if (Math.abs(dy) > 8) {
        touchAxis = 'y';
      } else {
        return;
      }
    }

    if (touchAxis !== 'x') return;

    dragMoved = Math.abs(dx);
    const sensitivity = Math.max(200, window.innerWidth * 0.62);
    const stepDelta = (lastTouchX - x) / sensitivity;
    lastTouchX = x;
    touchVelocity = stepDelta * 26;
    targetPos = touchStartPos + dx / sensitivity;

    const snapped = ((Math.round(targetPos) % count) + count) % count;
    if (snapped !== activeIndex) {
      activeIndex = snapped;
      syncHud();
    }
  }, { passive: true });

  stageEl.addEventListener('touchend', () => {
    if (!touchActive) return;
    touchActive = false;
    if (touchAxis === 'x') {
      const diff = targetPos - touchStartPos;
      let snappedTarget = Math.round(targetPos);
      if (Math.abs(diff) > 0.14 || Math.abs(touchVelocity) > 0.55) {
        const dir = Math.sign(diff || touchVelocity);
        snappedTarget = Math.round(touchStartPos) + dir;
      }
      targetPos = snappedTarget;
      const wrapped = ((snappedTarget % count) + count) % count;
      if (wrapped !== activeIndex) {
        activeIndex = wrapped;
        transitionPulse = 0.8;
        sweepPhase = 0.0;
        syncHud();
      }
      restartAutoAdvance();
    }
    touchAxis = null;
  }, { passive: true });

  stageEl.addEventListener('touchcancel', () => {
    touchActive = false;
    touchAxis = null;
    targetPos = Math.round(targetPos);
  }, { passive: true });

  const heroSection = document.getElementById('home');
  heroSection?.addEventListener('pointerenter', (e) => {
    if (e.pointerType === 'mouse') pointerHoveringStage = true;
  });
  heroSection?.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointerHoveringStage = false;
    pointer.tx = 0;
    pointer.ty = 0;
    if (!webglActive && fallbackOrbit) {
      fallbackOrbit.style.setProperty('--hero-tilt-y', '0deg');
      fallbackOrbit.style.setProperty('--hero-tilt-x', '0deg');
    }
  });

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const delta = y - lastScrollY;
    lastScrollY = y;
    scrollVelocity = Math.max(-1.6, Math.min(1.6, scrollVelocity + delta * 0.008));
  }, { passive: true });

  syncHud();
  restartAutoAdvance();

  let loopController = { sync: () => {} };

  if ('IntersectionObserver' in window && heroSection) {
    new IntersectionObserver(([entry]) => {
      heroVisible = entry.isIntersecting;
      loopController.sync();
    }, { rootMargin: '-72px 0px 0px 0px', threshold: 0.05 }).observe(heroSection);
  }

  document.addEventListener('visibilitychange', () => loopController.sync());

  if (reducedMotionQuery.matches || !hasWebGLSupport() || !webglHost) {
    if (modeEl) modeEl.textContent = reducedMotionQuery.matches ? 'STATIC ARCHIVE' : 'OPTICAL 3D';
    stageEl.dataset.loop = 'static';
    return;
  }

  // Boot Three.js WebGL 3D Kinetic Portrait Stage asynchronously
  (async () => {
    const THREE = await loadThreeModule();
    if (!THREE || reducedMotionQuery.matches) {
      if (modeEl) modeEl.textContent = 'OPTICAL 3D';
      return;
    }

    const isTouchOrMobile = coarsePointerQuery.matches || window.innerWidth <= 820;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isTouchOrMobile,
        alpha: true,
        powerPreference: isTouchOrMobile ? 'default' : 'high-performance',
      });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, isTouchOrMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(stageEl.clientWidth || window.innerWidth, stageEl.clientHeight || window.innerHeight, false);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.touchAction = 'pan-y';

    webglHost.innerHTML = '';
    webglHost.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      isTouchOrMobile ? 42 : 40,
      (stageEl.clientWidth || window.innerWidth) / Math.max(1, stageEl.clientHeight || window.innerHeight),
      0.1,
      40
    );
    camera.position.set(0, 0, isTouchOrMobile ? 5.35 : 5.35);

    // 1. Precision calibrated optical lens rings
    const opticsGroup = new THREE.Group();
    scene.add(opticsGroup);

    function createHairlineArc(radius, segments, color, opacity, arcRatio = 1) {
      const pts = [];
      const total = Math.max(12, Math.floor(segments * arcRatio));
      for (let i = 0; i <= total; i++) {
        const a = (i / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0));
      }
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      return arcRatio >= 1 ? new THREE.LineLoop(geom, mat) : new THREE.Line(geom, mat);
    }

    function createCalibratedTicks(radius, tickCount, color, opacity) {
      const pts = [];
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2;
        const len = i % 6 === 0 ? 0.14 : 0.06;
        pts.push(
          new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius, 0),
          new THREE.Vector3(Math.cos(a) * (radius + len), Math.sin(a) * (radius + len), 0)
        );
      }
      const geom = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
      return new THREE.LineSegments(geom, mat);
    }

    const ringSegs = isTouchOrMobile ? 56 : 96;
    const outerRing = createHairlineArc(3.45, ringSegs, 0xf4f1ec, 0.14, 1);
    const innerRing = createHairlineArc(2.75, isTouchOrMobile ? 48 : 72, 0xf4f1ec, 0.08, 1);
    const degreeTicks = createCalibratedTicks(3.45, isTouchOrMobile ? 24 : 36, 0xf4f1ec, 0.18);
    const safelightArc = createHairlineArc(3.49, ringSegs, 0xff3366, 0.65, 0.18);

    const reticleRig = new THREE.Group();
    reticleRig.add(outerRing, innerRing, degreeTicks, safelightArc);
    reticleRig.rotation.set(0.92, 0.24, 0.08);
    reticleRig.position.set(isTouchOrMobile ? 0 : 1.48, isTouchOrMobile ? 0.48 : 0, -2.15);
    opticsGroup.add(reticleRig);

    // 2. Volumetric darkroom bokeh particles (70%+ reduced on mobile: 14 vs 48)
    const particleCount = isTouchOrMobile ? 14 : 48;
    const pPositions = new Float32Array(particleCount * 3);
    const pScales = new Float32Array(particleCount);
    const pTones = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * (isTouchOrMobile ? 6.5 : 10.5);
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      pPositions[i * 3 + 2] = -0.6 - Math.random() * 6.2;
      pScales[i] = 0.8 + Math.random() * 2.0;
      pTones[i] = Math.random();
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('aScale', new THREE.BufferAttribute(pScales, 1));
    particleGeo.setAttribute('aTone', new THREE.BufferAttribute(pTones, 1));

    const particleMat = new THREE.ShaderMaterial({
      vertexShader: PARTICLE_VERTEX_SHADER,
      fragmentShader: PARTICLE_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uPixelRatio: { value: dpr },
        uTime: { value: 0 },
      },
    });
    scene.add(new THREE.Points(particleGeo, particleMat));

    // 3. Curved 3:4 glass-edged photographic plates
    const loader = new THREE.TextureLoader();
    const isWebGL2 = renderer.capabilities.isWebGL2;
    const maxAniso = isTouchOrMobile ? 2 : Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const segW = isTouchOrMobile ? 12 : 28;
    const segH = isTouchOrMobile ? 14 : 36;
    const planeGeo = new THREE.PlaneGeometry(2.16, 2.88, segW, segH);

    const platesGroup = new THREE.Group();
    scene.add(platesGroup);

    const fragmentShader = isTouchOrMobile
      ? PLATE_FRAGMENT_SHADER_MOBILE
      : PLATE_FRAGMENT_SHADER_DESKTOP;

    let firstLoaded = false;

    const meshes = items.map((item, index) => {
      // Load crisp 960w for lead plate & desktop, fast 480w for off-axis mobile plates
      const chosenSrc = isTouchOrMobile && index > 0 ? item.thumb : item.medium;
      const texUrl = new URL(chosenSrc, document.baseURI).href;
      const texture = loader.load(
        texUrl,
        () => {
          if (index === 0 && !firstLoaded) {
            firstLoaded = true;
            webglActive = true;
            stageEl.dataset.webgl = 'ready';
            if (modeEl) modeEl.textContent = 'WEBGL 3D · 60FPS';
          }
        },
        undefined,
        () => {
          if (index === 0 && !firstLoaded) {
            webglActive = false;
            delete stageEl.dataset.webgl;
          }
        }
      );

      if (isWebGL2) {
        texture.generateMipmaps = true;
        texture.minFilter = THREE.LinearMipmapLinearFilter;
        texture.anisotropy = maxAniso;
      } else {
        texture.generateMipmaps = false;
        texture.minFilter = THREE.LinearFilter;
      }
      texture.magFilter = THREE.LinearFilter;

      const uniforms = {
        uTexture: { value: texture },
        uCurve: { value: isTouchOrMobile ? 0.12 : 0.16 },
        uVelocity: { value: 0 },
        uFocus: { value: index === 0 ? 1 : 0 },
        uPulse: { value: 0 },
        uSweep: { value: 0.25 },
        uOpacity: { value: 1 },
      };

      if (!isTouchOrMobile) {
        uniforms.uHover = { value: 0 };
        uniforms.uPointer = { value: new THREE.Vector2(0, 0) };
      }

      const material = new THREE.ShaderMaterial({
        vertexShader: PLATE_VERTEX_SHADER,
        fragmentShader,
        transparent: true,
        depthWrite: true,
        uniforms,
      });

      const mesh = new THREE.Mesh(planeGeo, material);
      mesh.userData.plateIndex = index;
      platesGroup.add(mesh);
      return mesh;
    });

    // Raycasting for direct 3D plate clicks (and hover on desktop fine pointers only)
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoveredIndex = -1;

    function pickPlate(clientX, clientY) {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return -1;
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (!hits.length) return -1;
      return hits[0].object.userData.plateIndex;
    }

    if (!isTouchOrMobile) {
      stageEl.addEventListener('pointermove', (e) => {
        if (!webglActive || e.pointerType !== 'mouse' || isDragging) return;
        hoveredIndex = pickPlate(e.clientX, e.clientY);
      }, { passive: true });
    }

    renderer.domElement.addEventListener('click', (e) => {
      if (!webglActive || dragMoved > 10) return;
      const hitIdx = pickPlate(e.clientX, e.clientY);
      if (hitIdx === -1) return;
      if (hitIdx === activeIndex) {
        onInspect?.(activeIndex);
      } else {
        goToIndex(hitIdx);
        restartAutoAdvance();
      }
    });

    // Responsive camera & vertical portrait dominance calculation
    let layoutMobile = window.innerWidth <= 820;
    let mobileCamZ = 5.45;
    let mobilePlateScale = 0.96;

    function handleResize() {
      const w = stageEl.clientWidth || window.innerWidth;
      const h = stageEl.clientHeight || window.innerHeight;
      layoutMobile = w <= 820;
      const aspect = w / Math.max(1, h);
      const nextDpr = Math.min(window.devicePixelRatio || 1, (layoutMobile || coarsePointerQuery.matches) ? 1.5 : 2);

      camera.fov = layoutMobile ? 42 : 40;
      camera.aspect = aspect;

      if (layoutMobile) {
        // Guarantee active vertical portrait fills ~68-72% of mobile viewport height
        const targetHeightFraction = h <= 700 ? 0.67 : 0.70;
        const tanHalf = Math.tan((camera.fov * Math.PI) / 360);
        const desiredDist = 2.88 / (targetHeightFraction * 2 * tanHalf);
        mobileCamZ = desiredDist + 0.36;
        // Gently adapt scale on ultra-narrow aspect ratios so edges stay bold & balanced
        mobilePlateScale = aspect < 0.48 ? 0.95 : 0.98;
        camera.position.z = mobileCamZ;
      } else {
        camera.position.z = w < 1100 ? 5.9 : 5.35;
      }

      camera.updateProjectionMatrix();
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      particleMat.uniforms.uPixelRatio.value = nextDpr;
      reticleRig.position.set(layoutMobile ? 0 : 1.48, layoutMobile ? 0.42 : 0, -2.15);
    }

    window.addEventListener('resize', handleResize);
    handleResize();

    // True rAF pause/resume loop controller
    let rafId = 0;
    const clock = new THREE.Clock();
    let elapsedTotal = 0;

    function shouldRun() {
      return heroVisible && !document.hidden && !reducedMotionQuery.matches;
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      stageEl.dataset.loop = 'paused';
    }

    function startLoop() {
      if (rafId || !shouldRun()) return;
      clock.getDelta(); // Reset delta so resuming never skips
      stageEl.dataset.loop = 'running';
      rafId = requestAnimationFrame(animate);
    }

    loopController = {
      sync() {
        if (shouldRun()) startLoop();
        else stopLoop();
      },
    };

    renderer.domElement.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      webglActive = false;
      stopLoop();
      delete stageEl.dataset.webgl;
      if (modeEl) modeEl.textContent = 'OPTICAL 3D';
    });

    reducedMotionQuery.addEventListener('change', (e) => {
      if (e.matches) {
        webglActive = false;
        stopLoop();
        delete stageEl.dataset.webgl;
        clearInterval(autoTimer);
        if (modeEl) modeEl.textContent = 'STATIC ARCHIVE';
      }
    });

    function animate() {
      if (!shouldRun()) {
        rafId = 0;
        stageEl.dataset.loop = 'paused';
        return;
      }
      rafId = requestAnimationFrame(animate);

      const dt = Math.min(clock.getDelta(), 0.05);
      elapsedTotal += dt;
      const elapsed = elapsedTotal;

      const posDiff = targetPos - smoothPos;
      const followRate = (isDragging || (touchActive && touchAxis === 'x')) ? 16 : 7.5;
      smoothPos += posDiff * Math.min(1, dt * followRate);
      orbitVelocity *= Math.pow(0.05, dt);
      touchVelocity *= Math.pow(0.05, dt);
      pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 5.2);
      pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 5.2);

      scrollVelocity *= Math.pow(0.06, dt);
      transitionPulse = Math.max(0, transitionPulse - dt * 1.7);
      sweepPhase = Math.min(1.4, sweepPhase + dt * 0.92);

      const totalVel = scrollVelocity + posDiff * 1.15;

      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
      const baseCamZ = layoutMobile ? mobileCamZ : (window.innerWidth < 1100 ? 5.9 : 5.35);

      // Subtle autonomous floating camera motion on mobile, pointer parallax on desktop
      if (layoutMobile) {
        camera.position.x = Math.sin(elapsed * 0.42) * 0.05;
        camera.position.y = Math.cos(elapsed * 0.55) * 0.04 - scrollRatio * 0.25;
        camera.position.z = baseCamZ + scrollRatio * 0.55;
        camera.lookAt(0, 0.16, -0.35);
      } else {
        camera.position.x = pointer.x * 0.34;
        camera.position.y = -pointer.y * 0.22 - scrollRatio * 0.42;
        camera.position.z = baseCamZ + scrollRatio * 0.9;
        camera.lookAt(0.78, 0, -0.4);
      }

      outerRing.rotation.z = elapsed * 0.05 + pointer.x * 0.12;
      degreeTicks.rotation.z = elapsed * 0.05 + pointer.x * 0.12;
      innerRing.rotation.z = -elapsed * 0.035;
      safelightArc.rotation.z = -elapsed * 0.11 + smoothPos * 0.48;
      particleMat.uniforms.uTime.value = elapsed;

      const stageCenterX = layoutMobile ? 0 : (window.innerWidth < 1100 ? 1.15 : 1.48);
      const stageCenterY = layoutMobile ? 0.38 : 0.02;
      const radiusX = layoutMobile ? 2.45 : 3.05;
      const depthZ = layoutMobile ? 2.45 : 3.25;

      meshes.forEach((mesh, i) => {
        const delta = shortestCyclicDelta(i, smoothPos, count);
        const absDelta = Math.abs(delta);
        const theta = delta * (layoutMobile ? 0.62 : 0.56);
        const focus = Math.max(0, 1 - absDelta * 0.88);
        const isHovered = hoveredIndex === i ? 1 : 0;

        mesh.position.x = stageCenterX + Math.sin(theta) * radiusX;
        mesh.position.z = (Math.cos(theta) - 1) * depthZ + focus * 0.36 - scrollRatio * 0.35;
        mesh.position.y =
          stageCenterY -
          absDelta * 0.06 +
          Math.sin(elapsed * 0.72 + i * 1.15) * (layoutMobile ? 0.045 : 0.04);

        mesh.rotation.y = -theta * (layoutMobile ? 0.54 : 0.62) - (layoutMobile ? 0 : 0.14) + pointer.x * 0.05;
        mesh.rotation.x = pointer.y * 0.04 - scrollVelocity * 0.045;
        mesh.rotation.z =
          -delta * 0.022 +
          (layoutMobile ? Math.sin(elapsed * 0.48 + i) * 0.009 : 0) +
          Math.max(-0.07, Math.min(0.07, scrollVelocity * 0.03));

        const baseScale = layoutMobile ? mobilePlateScale : 0.96;
        const scale = baseScale * (0.78 + focus * 0.22);
        mesh.scale.setScalar(scale);

        const opacity = Math.max(0, Math.min(1, 1.32 - absDelta * 0.52));
        mesh.visible = opacity > 0.02;

        const u = mesh.material.uniforms;
        u.uFocus.value = focus;
        u.uVelocity.value = totalVel;
        u.uPulse.value = transitionPulse * focus;
        u.uSweep.value = sweepPhase;
        u.uOpacity.value = opacity;
        if (u.uHover) {
          u.uHover.value += (isHovered - u.uHover.value) * Math.min(1, dt * 8);
        }
        if (u.uPointer) {
          u.uPointer.value.set(pointer.x, pointer.y);
        }
      });

      renderer.render(scene, camera);
    }

    loopController.sync();

    window.addEventListener('pagehide', () => {
      stopLoop();
      clearInterval(autoTimer);
      renderer.dispose();
    });
  })();
}
