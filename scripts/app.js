/**
 * FlirtCity Photography — Phone-First Interactive Application
 * Optical Future / Luxury Darkroom Experience
 */

import { initHeroStage } from './hero-stage.js';

const BEHOLD_FEED_URL = ''; // Paste Behold.so JSON feed URL here to render live @shot_by_flirt posts

const PORTFOLIO_ITEMS = [
  {
    thumb: 'portrait1-480.webp',
    medium: 'portrait1-960.webp',
    full: 'portrait1.jpg',
    title: 'NOCTURNE I',
    optics: '85MM · ƒ/1.4',
    alt: 'Editorial evening portrait in white gown by FlirtCity Photography',
  },
  {
    thumb: 'portrait2-480.webp',
    medium: 'portrait2-960.webp',
    full: 'portrait2.jpg',
    title: 'GRADUATION MILESTONE',
    optics: '50MM · ƒ/2.0',
    alt: 'Graduation portrait with floral bouquet by FlirtCity Photography',
  },
  {
    thumb: 'portrait3-480.webp',
    medium: 'portrait3-960.webp',
    full: 'portrait3.jpg',
    title: 'MARBLE ASCENT',
    optics: '85MM · ƒ/1.8',
    alt: 'Evening portrait on black marble staircase by FlirtCity Photography',
  },
  {
    thumb: 'portrait4-480.webp',
    medium: 'portrait4-960.webp',
    full: 'portrait4.jpg',
    title: 'MIDNIGHT TAILOR',
    optics: '50MM · ƒ/1.4',
    alt: 'Night fashion portrait in structured black dress by FlirtCity Photography',
  },
  {
    thumb: 'portrait5-480.webp',
    medium: 'portrait5-960.webp',
    full: 'portrait5.jpg',
    title: 'GOLDEN SUITE',
    optics: '50MM · ƒ/1.8',
    alt: 'Intimate architectural portrait in warm wood suite by FlirtCity Photography',
  },
  {
    thumb: 'portrait6-480.webp',
    medium: 'portrait6-960.webp',
    full: 'portrait6.jpg',
    title: 'VELVET LOUNGE',
    optics: '85MM · ƒ/1.4',
    alt: 'Editorial lounge portrait in espresso fur coat by FlirtCity Photography',
  },
];

const PACKAGE_TIERS = [
  {
    name: '1 Hour Session',
    indexLabel: 'TIER 01 / 04',
    tagline: 'Quick & focused shoot',
    featured: false,
    desc: 'A focused shoot packed into one golden hour. Perfect for portraits, headshots, or a quick content refresh. Includes 8 beautifully edited photos of your choice.',
    photos: '8 edited photos of your choice',
    scope: '1-hour session · 1 location',
    editing: 'Professional editing & digital delivery',
    thumb: 'portrait1-480.webp',
    medium: 'portrait1-960.webp',
  },
  {
    name: '2 Hour Session',
    indexLabel: 'TIER 02 / 04',
    tagline: 'More looks, more magic',
    featured: true,
    desc: 'More time, more looks, more magic. Ideal for multiple outfits, birthdays, dinner, or a relaxed creative shoot. Includes 8 beautifully edited photos of your choice.',
    photos: '8 edited photos of your choice',
    scope: '2-hour session · Multiple outfits / birthdays / dinner',
    editing: 'Professional editing & digital delivery',
    thumb: 'portrait3-480.webp',
    medium: 'portrait3-960.webp',
  },
  {
    name: 'Premium 10 Photos',
    indexLabel: 'TIER 03 / 04',
    tagline: 'Bigger gallery, bolder you',
    featured: false,
    desc: 'Step it up with 10 premium edited photos. More variety, more expression — ideal for models, brands, and creatives who want a fuller gallery.',
    photos: '10 edited photos of your choice',
    scope: 'Flexible locations · Models & brands',
    editing: 'Premium editing & digital delivery',
    thumb: 'portrait4-480.webp',
    medium: 'portrait4-960.webp',
  },
  {
    name: 'Premium 15 Photos',
    indexLabel: 'TIER 04 / 04',
    tagline: 'The ultimate collection',
    featured: false,
    desc: 'The ultimate collection — 15 premium edited photos for maximum versatility. Best for influencers, brands, and anyone showing every side of themselves.',
    photos: '15 edited photos of your choice',
    scope: 'Flexible locations · Influencers & full versatility',
    editing: 'Premium editing & digital delivery',
    thumb: 'portrait6-480.webp',
    medium: 'portrait6-960.webp',
  },
];

const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
const coarsePointerQuery = window.matchMedia('(pointer: coarse)');

function pad2(n) {
  return String(n).padStart(2, '0');
}

/* ==========================================================================
   HEADER & FULL-SCREEN MOBILE DRAWER
   ========================================================================== */

function initNavigation(lightboxDialog) {
  const header = document.getElementById('site-header');
  const toggleBtn = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-menu');
  const desktopQuery = window.matchMedia('(min-width: 821px)');

  function syncHeaderScroll() {
    header?.classList.toggle('is-scrolled', window.scrollY > 24);
  }

  window.addEventListener('scroll', syncHeaderScroll, { passive: true });
  syncHeaderScroll();

  if (!toggleBtn || !drawer) return;

  function setDrawerOpen(open) {
    drawer.hidden = !open;
    document.body.classList.toggle('is-menu-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    toggleBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  toggleBtn.addEventListener('click', () => setDrawerOpen(drawer.hidden));

  drawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setDrawerOpen(false));
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !drawer.hidden && (!lightboxDialog || !lightboxDialog.open)) {
      setDrawerOpen(false);
      toggleBtn.focus();
    }
  });

  desktopQuery.addEventListener('change', (e) => {
    if (e.matches && !drawer.hidden) setDrawerOpen(false);
  });
}

/* ==========================================================================
   OPTICAL MAGNETIC CURSOR & SPOTLIGHT SPECULAR BORDERS
   Strictly desktop fine-pointer only — zero listeners initialized on touch devices
   ========================================================================== */

function initPointerSystems() {
  if (!finePointerQuery.matches) return;

  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--spot-x', `${(e.clientX - rect.left).toFixed(1)}px`);
      card.style.setProperty('--spot-y', `${(e.clientY - rect.top).toFixed(1)}px`);
    }, { passive: true });
  });

  if (reducedMotionQuery.matches) return;

  const cursorRoot = document.getElementById('optical-cursor');
  const dot = cursorRoot?.querySelector('.optical-cursor__dot');
  const ring = cursorRoot?.querySelector('.optical-cursor__ring');
  const labelEl = document.getElementById('cursor-label');

  if (!cursorRoot || !dot || !ring) return;

  document.documentElement.dataset.cursor = 'active';

  let mx = -100;
  let my = -100;
  let rx = -100;
  let ry = -100;
  let visible = false;
  let rafId = 0;

  function renderCursor() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    dot.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
    ring.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;

    if (Math.abs(mx - rx) > 0.25 || Math.abs(my - ry) > 0.25) {
      rafId = requestAnimationFrame(renderCursor);
    } else {
      rafId = 0;
    }
  }

  function kickCursor() {
    if (!rafId) rafId = requestAnimationFrame(renderCursor);
  }

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX;
    my = e.clientY;
    if (!visible) {
      visible = true;
      rx = mx;
      ry = my;
      cursorRoot.classList.add('is-visible');
    }
    kickCursor();
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    visible = false;
    cursorRoot.classList.remove('is-visible');
  });

  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest('[data-cursor-hover], a, button');
    if (!target) {
      cursorRoot.classList.remove('is-hover', 'has-label');
      if (labelEl) labelEl.textContent = '';
      return;
    }
    const label = target.dataset?.cursorHover || '';
    cursorRoot.classList.add('is-hover');
    if (label && labelEl) {
      labelEl.textContent = label;
      cursorRoot.classList.add('has-label');
    } else {
      cursorRoot.classList.remove('has-label');
      if (labelEl) labelEl.textContent = '';
    }
  });

  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || reducedMotionQuery.matches) return;
      const rect = el.getBoundingClientRect();
      const ox = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
      const oy = (e.clientY - (rect.top + rect.height / 2)) * 0.18;
      el.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0)`;
    }, { passive: true });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    if (e.matches) {
      delete document.documentElement.dataset.cursor;
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });
}

/* ==========================================================================
   NATIVE-FEELING FULL-SCREEN LIGHTBOX DIALOG
   Horizontal swipe between photos + swipe-down-to-close + pinch-zoom safe
   ========================================================================== */

function initLightbox() {
  const dialog = document.getElementById('lightbox');
  const stage = document.getElementById('lightbox-stage');
  const figure = document.getElementById('lightbox-figure');
  const imgEl = document.getElementById('lightbox-img');
  const counterEl = document.getElementById('lightbox-counter');
  const titleEl = document.getElementById('lightbox-title');
  const resEl = document.getElementById('lightbox-res');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  const closeBtn = document.getElementById('gallery-close');

  if (!dialog || !imgEl) {
    return { open: () => {}, dialog: null };
  }

  let activeIndex = 0;
  let loadToken = 0;

  function resetPullVisuals() {
    if (figure) {
      figure.style.transform = '';
      figure.style.transition = '';
    }
    dialog.style.background = '';
  }

  function show(index) {
    activeIndex = ((index % PORTFOLIO_ITEMS.length) + PORTFOLIO_ITEMS.length) % PORTFOLIO_ITEMS.length;
    const item = PORTFOLIO_ITEMS[activeIndex];
    const token = ++loadToken;

    if (counterEl) counterEl.textContent = `${pad2(activeIndex + 1)} / ${pad2(PORTFOLIO_ITEMS.length)}`;
    if (titleEl) titleEl.textContent = `${item.title} · ${item.optics}`;
    if (resEl) resEl.textContent = 'LOADING FULL RES';

    imgEl.alt = item.alt;
    imgEl.src = item.medium;

    const hiRes = new Image();
    hiRes.decoding = 'async';
    hiRes.src = item.full;
    hiRes.addEventListener('load', () => {
      if (token === loadToken) {
        imgEl.src = item.full;
        if (resEl) resEl.textContent = `RAW ${hiRes.naturalWidth}×${hiRes.naturalHeight}`;
      }
    });
  }

  function open(index) {
    resetPullVisuals();
    show(index);
    if (!dialog.open) dialog.showModal();
  }

  function close() {
    resetPullVisuals();
    if (dialog.open) dialog.close();
  }

  prevBtn?.addEventListener('click', () => show(activeIndex - 1));
  nextBtn?.addEventListener('click', () => show(activeIndex + 1));
  closeBtn?.addEventListener('click', close);

  stage?.addEventListener('click', (e) => {
    if (e.target === stage || e.target === figure) {
      close();
    }
  });

  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      show(activeIndex - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      show(activeIndex + 1);
    }
  });

  // Touch gestures: pinch-zoom safe (multi-touch cancels), horizontal swipe navigates, swipe-down closes
  let tStartX = 0;
  let tStartY = 0;
  let tLastX = 0;
  let tLastY = 0;
  let tAxis = null; // 'x' | 'y' | null
  let tActive = false;

  stage?.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1 || e.target.closest('button')) {
      tActive = false;
      resetPullVisuals();
      return;
    }
    tActive = true;
    tStartX = e.touches[0].clientX;
    tStartY = e.touches[0].clientY;
    tLastX = tStartX;
    tLastY = tStartY;
    tAxis = null;
  }, { passive: true });

  stage?.addEventListener('touchmove', (e) => {
    if (!tActive) return;
    // Immediately yield to native pinch-to-zoom on multi-touch
    if (e.touches.length > 1) {
      tActive = false;
      tAxis = null;
      resetPullVisuals();
      return;
    }

    tLastX = e.touches[0].clientX;
    tLastY = e.touches[0].clientY;
    const dx = tLastX - tStartX;
    const dy = tLastY - tStartY;

    if (!tAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      if (Math.abs(dx) > Math.abs(dy) * 1.35) tAxis = 'x';
      else if (dy > 10 && Math.abs(dy) > Math.abs(dx) * 1.35) tAxis = 'y';
    }

    if (tAxis === 'y' && dy > 0 && figure) {
      const pull = Math.min(260, dy);
      const scale = Math.max(0.84, 1 - pull / 950);
      const alpha = Math.max(0.32, 0.96 - pull / 320);
      figure.style.transition = 'none';
      figure.style.transform = `translate3d(0, ${pull}px, 0) scale(${scale.toFixed(3)})`;
      dialog.style.background = `rgba(6, 6, 8, ${alpha.toFixed(2)})`;
    }
  }, { passive: true });

  stage?.addEventListener('touchend', () => {
    if (!tActive) return;
    tActive = false;
    const dx = tStartX - tLastX;
    const dy = tLastY - tStartY;

    if (tAxis === 'x' && Math.abs(dx) > 46) {
      show(activeIndex + Math.sign(dx));
    } else if (tAxis === 'y' && dy > 92) {
      close();
    } else if (tAxis === 'y' && figure) {
      figure.style.transition = 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)';
      figure.style.transform = '';
      dialog.style.background = '';
    }
    tAxis = null;
  }, { passive: true });

  stage?.addEventListener('touchcancel', () => {
    tActive = false;
    tAxis = null;
    resetPullVisuals();
  }, { passive: true });

  return { open, dialog };
}

/* ==========================================================================
   02 · THUMB-NATIVE 3D COVERFLOW RUNWAY + ASYMMETRIC CONTACT SHEET
   Zero scroll-jacking on mobile; silky horizontal swipe with |dx| > |dy| * 1.4
   ========================================================================== */

function initPortfolio(openLightbox) {
  const runwayTrack = document.getElementById('gallery-runway');
  const runwayViewport = document.getElementById('runway-viewport');
  const runwayStage = document.getElementById('runway-stage');
  const runwayProgress = document.getElementById('runway-progress');
  const runwayCount = document.getElementById('runway-count');
  const runwayCaption = document.getElementById('runway-caption');
  const prevBtn = document.getElementById('runway-prev');
  const nextBtn = document.getElementById('runway-next');
  const inspectBtn = document.getElementById('runway-inspect');

  const sheetGrid = document.getElementById('gallery-sheet');
  const sheetCards = [...document.querySelectorAll('.sheet-card')];
  const btnRunway = document.getElementById('view-runway');
  const btnSheet = document.getElementById('view-sheet');

  sheetCards.forEach((card, index) => {
    card.addEventListener('click', () => openLightbox(index));
  });

  if (!runwayTrack || !runwayStage || !runwayProgress) return;

  const lastIndex = PORTFOLIO_ITEMS.length - 1;
  let targetPos = 0;
  let smoothPos = 0;
  let activeIndex = -1;
  let lastScrollProgress = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartPos = 0;
  let dragMoved = 0;
  let touchDragging = false;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchStartPos = 0;
  let touchAxis = null;
  let rafId = 0;

  const ticks = PORTFOLIO_ITEMS.map((item, i) => {
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.className = 'runway-progress__tick';
    tick.setAttribute('role', 'tab');
    tick.setAttribute('aria-selected', String(i === 0));
    tick.setAttribute('aria-label', `Jump to photograph ${i + 1}: ${item.title}`);
    tick.addEventListener('click', () => goToFrame(i));
    runwayProgress.append(tick);
    return tick;
  });

  const frames = PORTFOLIO_ITEMS.map((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'runway-frame';
    btn.setAttribute('aria-label', `Inspect ${item.title}, photograph ${i + 1}`);
    btn.innerHTML = `
      <img src="${item.thumb}" srcset="${item.thumb} 480w, ${item.medium} 960w" sizes="(max-width: 820px) 78vw, 38vw" width="960" height="1280" alt="" loading="lazy" decoding="async">
      <span class="focus-brackets" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="runway-frame__stamp">${pad2(i + 1)} · ${item.title}</span>
    `;
    btn.addEventListener('click', () => {
      if (dragMoved > 10) return;
      if (i === activeIndex) {
        openLightbox(i);
      } else {
        goToFrame(i);
      }
    });
    runwayStage.append(btn);
    return btn;
  });

  function clampPos(val) {
    return Math.min(lastIndex, Math.max(0, val));
  }

  function isDesktopScrollRunway() {
    return window.innerWidth > 820 && !coarsePointerQuery.matches;
  }

  function computeScrollProgress() {
    if (!isDesktopScrollRunway()) return null;
    const sticky = runwayTrack.querySelector('.runway-sticky');
    const stickyTop = sticky ? parseFloat(getComputedStyle(sticky).top) || 84 : 84;
    const travel = Math.max(1, runwayTrack.offsetHeight - (sticky ? sticky.offsetHeight : window.innerHeight));
    const rectTop = runwayTrack.getBoundingClientRect().top;
    return clampPos(((stickyTop - rectTop) / travel) * lastIndex);
  }

  function paint(pos) {
    const nearest = Math.round(pos);
    const changed = nearest !== activeIndex;
    const isNarrow = window.innerWidth <= 820;

    frames.forEach((frame, i) => {
      const delta = i - pos;
      const dist = Math.abs(delta);
      const isCurrent = i === nearest;
      const inRange = reducedMotionQuery.matches ? isCurrent : dist < (isNarrow ? 1.85 : 2.25);

      frame.dataset.inRange = String(inRange);
      if (changed) frame.dataset.current = String(isCurrent);

      if (inRange) {
        const spread = isNarrow ? 76 : 58;
        const zBase = isNarrow ? 50 : 120;
        const zStep = isNarrow ? 175 : 215;
        const yaw = (isNarrow ? -22 : -24) * delta;
        const scale = Math.max(0.72, 1 - dist * (isNarrow ? 0.13 : 0.11));
        // Skip expensive per-frame CSS blur on mobile touch devices for locked 60fps coverflow
        const blur = isNarrow || dist < 0.08 ? 0 : Math.min(5.0, dist * 2.4);
        const bright = Math.max(0.32, 1.03 - dist * 0.36);
        const opacity = Math.min(1, Math.max(0, ((isNarrow ? 1.85 : 2.25) - dist) / 0.85));

        frame.style.setProperty('--rx', `${(delta * spread).toFixed(2)}%`);
        frame.style.setProperty('--rz', `${(zBase - dist * zStep).toFixed(1)}px`);
        frame.style.setProperty('--ry', `${yaw.toFixed(2)}deg`);
        frame.style.setProperty('--rs', scale.toFixed(3));
        frame.style.setProperty('--rblur', `${blur.toFixed(2)}px`);
        frame.style.setProperty('--rbright', bright.toFixed(3));
        frame.style.setProperty('--ro', opacity.toFixed(3));
        frame.style.zIndex = String(10 - Math.round(dist * 3));
      }
    });

    if (!changed) return;
    activeIndex = nearest;
    const item = PORTFOLIO_ITEMS[activeIndex];
    if (runwayCount) runwayCount.textContent = `${pad2(activeIndex + 1)} / ${pad2(PORTFOLIO_ITEMS.length)}`;
    if (runwayCaption) {
      runwayCaption.textContent = isNarrow ? item.title : `${item.title} · ${item.optics}`;
    }
    prevBtn?.setAttribute('aria-disabled', String(activeIndex === 0));
    nextBtn?.setAttribute('aria-disabled', String(activeIndex === lastIndex));

    ticks.forEach((tick, i) => {
      tick.setAttribute('aria-selected', String(i === activeIndex));
      tick.dataset.reached = String(i <= activeIndex);
    });
  }

  function tickAnimation() {
    rafId = 0;
    if (runwayTrack.hidden) return;

    if (reducedMotionQuery.matches) {
      smoothPos = Math.round(targetPos);
      paint(smoothPos);
      return;
    }

    const diff = targetPos - smoothPos;
    smoothPos += diff * (isDragging || (touchDragging && touchAxis === 'x') ? 0.34 : 0.22);
    if (Math.abs(diff) < 0.002 && !isDragging && !touchDragging) {
      smoothPos = targetPos;
      paint(smoothPos);
      return;
    }

    paint(smoothPos);
    rafId = requestAnimationFrame(tickAnimation);
  }

  function kickAnimation() {
    if (!runwayTrack.hidden && !rafId) {
      rafId = requestAnimationFrame(tickAnimation);
    }
  }

  function goToFrame(index) {
    targetPos = clampPos(Math.round(index));
    kickAnimation();
  }

  function stepFrame(dir) {
    goToFrame((activeIndex < 0 ? 0 : activeIndex) + dir);
  }

  function setView(mode) {
    const showRunway = mode === 'runway';
    runwayTrack.hidden = !showRunway;
    if (sheetGrid) sheetGrid.hidden = showRunway;
    btnRunway?.setAttribute('aria-pressed', String(showRunway));
    btnSheet?.setAttribute('aria-pressed', String(!showRunway));
    if (showRunway) {
      const sp = computeScrollProgress();
      if (sp !== null) lastScrollProgress = sp;
      paint(smoothPos);
    }
  }

  // Desktop-only incremental scroll sync (completely disabled on mobile/touch)
  window.addEventListener('scroll', () => {
    if (runwayTrack.hidden || !isDesktopScrollRunway()) return;
    const sp = computeScrollProgress();
    if (sp === null) return;
    const delta = sp - lastScrollProgress;
    lastScrollProgress = sp;
    if (Math.abs(delta) > 0.0005 && !isDragging && !touchDragging) {
      targetPos = clampPos(targetPos + delta);
      kickAnimation();
    }
  }, { passive: true });

  // Desktop horizontal mouse drag
  runwayStage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    isDragging = true;
    dragStartX = e.clientX;
    dragStartPos = targetPos;
    dragMoved = 0;
    runwayStage.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging || e.pointerType !== 'mouse') return;
    const dx = dragStartX - e.clientX;
    dragMoved = Math.abs(dx);
    const scale = Math.max(220, runwayStage.clientWidth * 0.28);
    targetPos = clampPos(dragStartPos + dx / scale);
    kickAnimation();
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    runwayStage.classList.remove('is-dragging');
    targetPos = clampPos(Math.round(targetPos));
    kickAnimation();
  });

  // Mobile touch coverflow swipe: strict horizontal lock (|dx| > |dy| * 1.4)
  runwayStage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    touchDragging = true;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchStartPos = targetPos;
    touchAxis = null;
    dragMoved = 0;
  }, { passive: true });

  runwayStage.addEventListener('touchmove', (e) => {
    if (!touchDragging || e.touches.length !== 1) return;
    const dx = touchStartX - e.touches[0].clientX;
    const dy = touchStartY - e.touches[0].clientY;

    if (!touchAxis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        touchAxis = 'x';
      } else if (Math.abs(dy) > 8) {
        touchAxis = 'y';
      } else {
        return;
      }
    }

    if (touchAxis === 'x') {
      dragMoved = Math.abs(dx);
      const scale = Math.max(185, runwayStage.clientWidth * 0.56);
      targetPos = clampPos(touchStartPos + dx / scale);
      kickAnimation();
    }
  }, { passive: true });

  runwayStage.addEventListener('touchend', () => {
    if (!touchDragging) return;
    touchDragging = false;
    if (touchAxis === 'x') {
      const diff = targetPos - touchStartPos;
      if (Math.abs(diff) > 0.14) {
        targetPos = clampPos(Math.round(touchStartPos + Math.sign(diff)));
      } else {
        targetPos = clampPos(Math.round(targetPos));
      }
      kickAnimation();
    }
    touchAxis = null;
  }, { passive: true });

  runwayStage.addEventListener('touchcancel', () => {
    touchDragging = false;
    touchAxis = null;
    targetPos = clampPos(Math.round(targetPos));
    kickAnimation();
  }, { passive: true });

  // Horizontal trackpad wheel glide
  runwayViewport?.addEventListener('wheel', (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.3 && Math.abs(e.deltaX) > 4) {
      e.preventDefault();
      targetPos = clampPos(targetPos + e.deltaX * 0.003);
      kickAnimation();
    }
  }, { passive: false });

  btnRunway?.addEventListener('click', () => setView('runway'));
  btnSheet?.addEventListener('click', () => setView('sheet'));
  prevBtn?.addEventListener('click', () => stepFrame(-1));
  nextBtn?.addEventListener('click', () => stepFrame(1));
  inspectBtn?.addEventListener('click', () => openLightbox(Math.max(0, activeIndex)));

  runwayViewport?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepFrame(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepFrame(1);
    } else if ((e.key === 'Enter' || e.key === ' ') && e.target === runwayViewport) {
      e.preventDefault();
      openLightbox(Math.max(0, activeIndex));
    }
  });

  window.addEventListener('resize', () => {
    const sp = computeScrollProgress();
    if (sp !== null) lastScrollProgress = sp;
    if (activeIndex >= 0 && runwayCaption) {
      const item = PORTFOLIO_ITEMS[activeIndex];
      runwayCaption.textContent = window.innerWidth <= 820 ? item.title : `${item.title} · ${item.optics}`;
    }
    paint(smoothPos);
  });

  reducedMotionQuery.addEventListener('change', () => paint(Math.round(smoothPos)));

  const initialSp = computeScrollProgress();
  if (initialSp !== null) lastScrollProgress = initialSp;
  setView(reducedMotionQuery.matches ? 'sheet' : 'runway');
}

/* ==========================================================================
   03 · UNIFIED INTERACTIVE SESSIONS & PACKAGES
   Desktop: Split selector + sticky live dossier
   Mobile (<= 820px): Segmented pill tab bar + single swipeable live glass card
   ========================================================================== */

function initPackages(onSelectPackage) {
  const cards = [...document.querySelectorAll('.tier-card')];
  const tabs = [...document.querySelectorAll('[data-tier-tab]')];
  const dossier = document.getElementById('package-dossier');
  const dossierBody = dossier?.querySelector('.package-dossier__body');
  const imgEl = document.getElementById('dossier-img');
  const indexEl = document.getElementById('dossier-index');
  const priceEl = document.getElementById('dossier-price');
  const badgeEl = document.getElementById('dossier-badge');
  const titleEl = document.getElementById('dossier-title');
  const taglineEl = document.getElementById('dossier-tagline');
  const descEl = document.getElementById('dossier-desc');
  const photosEl = document.getElementById('dossier-photos');
  const scopeEl = document.getElementById('dossier-scope');
  const editingEl = document.getElementById('dossier-editing');
  const ctaEl = document.getElementById('dossier-cta');
  const ctaLabelEl = document.getElementById('dossier-cta-label');

  let activeTier = 1; // 2 Hour Session featured by default
  let swapTimeout = 0;

  function formatCtaLabel(tierName) {
    return window.innerWidth <= 820 ? 'Book This Package' : `Select & Book ${tierName}`;
  }

  function setTier(index) {
    const wrapped = ((index % PACKAGE_TIERS.length) + PACKAGE_TIERS.length) % PACKAGE_TIERS.length;
    const tier = PACKAGE_TIERS[wrapped];
    if (!tier || wrapped === activeTier) return;
    activeTier = wrapped;

    cards.forEach((card, i) => {
      card.classList.toggle('is-active', i === activeTier);
    });

    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === activeTier));
    });

    if (dossierBody && !reducedMotionQuery.matches) {
      dossierBody.classList.add('is-morphing');
    }

    clearTimeout(swapTimeout);
    if (imgEl) imgEl.classList.add('is-swapping');

    swapTimeout = window.setTimeout(() => {
      if (indexEl) indexEl.textContent = tier.indexLabel;
      if (priceEl) priceEl.classList.toggle('price-badge--accent', tier.featured);
      if (badgeEl) badgeEl.hidden = !tier.featured;
      if (titleEl) titleEl.textContent = tier.name;
      if (taglineEl) taglineEl.textContent = tier.tagline;
      if (descEl) descEl.textContent = tier.desc;
      if (photosEl) photosEl.textContent = tier.photos;
      if (scopeEl) scopeEl.textContent = tier.scope;
      if (editingEl) editingEl.textContent = tier.editing;
      if (ctaEl) ctaEl.dataset.package = tier.name;
      if (ctaLabelEl) ctaLabelEl.textContent = formatCtaLabel(tier.name);

      if (imgEl) {
        imgEl.src = tier.thumb;
        imgEl.srcset = `${tier.thumb} 480w, ${tier.medium} 960w`;
        imgEl.classList.remove('is-swapping');
      }
      dossierBody?.classList.remove('is-morphing');
    }, reducedMotionQuery.matches ? 0 : 110);
  }

  // Sync CTA wording across viewport resizes
  function syncCtaLabel() {
    if (ctaLabelEl && PACKAGE_TIERS[activeTier]) {
      ctaLabelEl.textContent = formatCtaLabel(PACKAGE_TIERS[activeTier].name);
    }
  }
  window.addEventListener('resize', syncCtaLabel);
  syncCtaLabel();

  // Desktop tier selector events
  cards.forEach((card, i) => {
    card.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') setTier(i);
    });
    card.addEventListener('focus', () => setTier(i));
    card.addEventListener('click', (e) => {
      if (e.target.closest('a[data-package]')) return;
      setTier(i);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.target === card) {
        onSelectPackage(card.dataset.package, true);
      }
    });
  });

  // Mobile segmented pill tab bar events
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.tierTab);
      if (!Number.isNaN(idx)) setTier(idx);
    });
  });

  // Horizontal swipe directly on the live glass package card (mobile)
  if (dossier) {
    let pStartX = 0;
    let pStartY = 0;
    let pAxis = null;
    let pActive = false;
    let pDx = 0;

    dossier.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 1 || e.target.closest('a, button')) return;
      pActive = true;
      pStartX = e.touches[0].clientX;
      pStartY = e.touches[0].clientY;
      pAxis = null;
      pDx = 0;
    }, { passive: true });

    dossier.addEventListener('touchmove', (e) => {
      if (!pActive || e.touches.length !== 1) return;
      const dx = pStartX - e.touches[0].clientX;
      const dy = pStartY - e.touches[0].clientY;
      if (!pAxis) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) pAxis = 'x';
        else if (Math.abs(dy) > 8) pAxis = 'y';
      }
      if (pAxis === 'x') pDx = dx;
    }, { passive: true });

    dossier.addEventListener('touchend', () => {
      if (!pActive) return;
      pActive = false;
      if (pAxis === 'x' && Math.abs(pDx) > 42) {
        setTier(activeTier + Math.sign(pDx));
      }
      pAxis = null;
    }, { passive: true });
  }

  document.querySelectorAll('a[data-package]').forEach((cta) => {
    cta.addEventListener('click', (e) => {
      e.preventDefault();
      onSelectPackage(cta.dataset.package, true);
    });
  });
}

/* ==========================================================================
   04 · EDITORIAL KINETIC REVIEWS (LIVE DRAG + TACTILE TOUCH SWIPE QUOTE DECK)
   ========================================================================== */

function initReviewsDeck() {
  const deck = document.getElementById('reviews-deck');
  const stage = document.getElementById('reviews-stage');
  const slides = [...document.querySelectorAll('.quote-slide')];
  const tabs = [...document.querySelectorAll('[data-review-target]')];
  const counterEl = document.getElementById('review-counter');
  const prevBtn = document.getElementById('review-prev');
  const nextBtn = document.getElementById('review-next');

  if (!deck || !stage || !slides.length) return;

  const total = slides.length;
  let active = 0;

  function render(index, { syncRailScroll = false } = {}) {
    active = ((index % total) + total) % total;

    if (counterEl) counterEl.textContent = `${pad2(active + 1)} / ${pad2(total)}`;

    slides.forEach((slide, i) => {
      let delta = (i - active) % total;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;

      let state = 'hidden';
      if (delta === 0) state = 'active';
      else if (delta === -1) state = 'prev';
      else if (delta === 1) state = 'next';
      else if (Math.abs(delta) === 2) state = 'far';

      slide.dataset.state = state;
      slide.style.setProperty('--drag-x', '0px');
      slide.setAttribute('aria-hidden', String(delta !== 0));
    });

    tabs.forEach((tab, i) => {
      const selected = i === active;
      tab.setAttribute('aria-selected', String(selected));
      if (selected && syncRailScroll) {
        tab.scrollIntoView({ behavior: reducedMotionQuery.matches ? 'instant' : 'smooth', inline: 'center', block: 'nearest' });
      }
    });
  }

  prevBtn?.addEventListener('click', () => render(active - 1, { syncRailScroll: true }));
  nextBtn?.addEventListener('click', () => render(active + 1, { syncRailScroll: true }));

  slides.forEach((slide, i) => {
    slide.addEventListener('click', () => {
      if (i !== active) render(i, { syncRailScroll: true });
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const idx = Number(tab.dataset.reviewTarget);
      if (!Number.isNaN(idx)) render(idx);
    });
  });

  deck.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      render(active - 1, { syncRailScroll: true });
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      render(active + 1, { syncRailScroll: true });
    }
  });

  // Desktop mouse drag
  let dragging = false;
  let dragStartX = 0;
  let dragOffset = 0;

  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('button, a')) return;
    dragging = true;
    dragStartX = e.clientX;
    dragOffset = 0;
    stage.classList.add('is-dragging');
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerType !== 'mouse') return;
    dragOffset = e.clientX - dragStartX;
    const clamped = Math.max(-140, Math.min(140, dragOffset * 0.65));
    slides[active]?.style.setProperty('--drag-x', `${clamped.toFixed(1)}px`);
  }, { passive: true });

  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    if (Math.abs(dragOffset) > 54) {
      render(active + (dragOffset < 0 ? 1 : -1), { syncRailScroll: true });
    } else {
      slides[active]?.style.setProperty('--drag-x', '0px');
    }
  });

  // Mobile tactile touch swipe (strict horizontal lock |dx| > |dy| * 1.4, live follow)
  let tActive = false;
  let tStartX = 0;
  let tStartY = 0;
  let tAxis = null;
  let tOffset = 0;

  stage.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    tActive = true;
    tStartX = e.touches[0].clientX;
    tStartY = e.touches[0].clientY;
    tAxis = null;
    tOffset = 0;
  }, { passive: true });

  stage.addEventListener('touchmove', (e) => {
    if (!tActive || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - tStartX;
    const dy = e.touches[0].clientY - tStartY;
    if (!tAxis) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        tAxis = 'x';
        stage.classList.add('is-dragging');
      } else if (Math.abs(dy) > 8) {
        tAxis = 'y';
      }
    }
    if (tAxis === 'x') {
      tOffset = dx;
      const clamped = Math.max(-130, Math.min(130, dx * 0.72));
      slides[active]?.style.setProperty('--drag-x', `${clamped.toFixed(1)}px`);
    }
  }, { passive: true });

  stage.addEventListener('touchend', () => {
    if (!tActive) return;
    tActive = false;
    stage.classList.remove('is-dragging');
    if (tAxis === 'x' && Math.abs(tOffset) > 42) {
      render(active + (tOffset < 0 ? 1 : -1), { syncRailScroll: true });
    } else {
      slides[active]?.style.setProperty('--drag-x', '0px');
    }
    tAxis = null;
  }, { passive: true });

  stage.addEventListener('touchcancel', () => {
    tActive = false;
    tAxis = null;
    stage.classList.remove('is-dragging');
    slides[active]?.style.setProperty('--drag-x', '0px');
  }, { passive: true });

  render(0);
}

/* ==========================================================================
   05 · PRECISION BOOKING & MOBILE COVERAGE (CYPRUS DATE + WHATSAPP HANDOFF)
   ========================================================================== */

function initBookingForm() {
  const form = document.getElementById('booking-form');
  const serviceSelect = document.getElementById('inp-service');
  const nameInput = document.getElementById('inp-first');
  const locationInput = document.getElementById('inp-location');
  const dateInput = document.getElementById('inp-date');
  const timeSelect = document.getElementById('inp-time');
  const summaryBox = document.getElementById('console-summary');
  const summaryText = document.getElementById('console-summary-text');
  const statusEl = document.getElementById('form-status');
  const pills = [...document.querySelectorAll('[data-pill-package]')];
  const bookingSection = document.getElementById('booking');

  if (!form || !serviceSelect || !dateInput) {
    return { selectPackage: () => {} };
  }

  const dateInCyprus = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Nicosia',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  function todayInCyprus() {
    const parts = Object.fromEntries(
      dateInCyprus.formatToParts(new Date()).map(({ type, value }) => [type, value])
    );
    return `${parts.year}-${parts.month}-${parts.day}`;
  }

  function formatDisplayDate(rawDate) {
    if (!rawDate) return '';
    const d = new Date(`${rawDate}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('en', {
      dateStyle: 'long',
      timeZone: 'UTC',
    }).format(d);
  }

  function syncLiveBrief() {
    if (!summaryText || !summaryBox) return;
    const pkg = serviceSelect.value;
    const loc = locationInput?.value.trim() || '';
    const dateStr = formatDisplayDate(dateInput.value);
    const timeStr = timeSelect?.value || '';
    const parts = [pkg, loc, dateStr, timeStr].filter(Boolean);

    if (!parts.length) {
      summaryText.textContent = 'Select a session, location, date & time to prepare your WhatsApp brief';
      summaryBox.classList.remove('is-ready');
    } else {
      summaryText.textContent = parts.join(' · ');
      summaryBox.classList.toggle('is-ready', Boolean(pkg && loc && dateStr && timeStr));
    }
  }

  function syncPillsWithSelect() {
    const currentVal = serviceSelect.value;
    pills.forEach((pill) => {
      pill.setAttribute('aria-checked', String(pill.dataset.pillPackage === currentVal));
    });
    syncLiveBrief();
  }

  dateInput.min = todayInCyprus();
  dateInput.addEventListener('focus', () => {
    dateInput.min = todayInCyprus();
  });

  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      serviceSelect.value = pill.dataset.pillPackage;
      syncPillsWithSelect();
    });
  });

  serviceSelect.addEventListener('change', syncPillsWithSelect);
  locationInput?.addEventListener('input', syncLiveBrief);
  dateInput.addEventListener('change', syncLiveBrief);
  timeSelect?.addEventListener('change', syncLiveBrief);

  let highlightTimer = 0;
  function selectPackage(pkgName, scrollToForm = false) {
    if (!pkgName) return;
    serviceSelect.value = pkgName;
    syncPillsWithSelect();

    if (scrollToForm && bookingSection) {
      const targetEl = window.innerWidth <= 820 ? form : bookingSection;
      targetEl.scrollIntoView({
        behavior: reducedMotionQuery.matches ? 'instant' : 'smooth',
        block: 'start',
      });
      form.classList.add('is-highlighted');
      clearTimeout(highlightTimer);
      highlightTimer = window.setTimeout(() => form.classList.remove('is-highlighted'), 1600);
      if (statusEl) {
        statusEl.textContent = `Selected: ${pkgName}. Complete your details to open WhatsApp.`;
      }
      if (nameInput && !nameInput.value.trim() && !coarsePointerQuery.matches) {
        window.setTimeout(() => nameInput.focus({ preventScroll: true }), 420);
      }
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fields = new FormData(form);
    const name = String(fields.get('name') || '').trim();
    if (!name) {
      if (statusEl) statusEl.textContent = 'Enter your name to continue.';
      nameInput?.focus();
      return;
    }

    const location = String(fields.get('location') || '').trim();
    if (!location) {
      if (statusEl) statusEl.textContent = 'Enter your shoot location / city to continue.';
      locationInput?.focus();
      return;
    }

    dateInput.min = todayInCyprus();
    if (!form.reportValidity()) return;

    const rawDate = String(fields.get('date') || '');
    const formattedDate = formatDisplayDate(rawDate);
    const notes = String(fields.get('notes') || '').trim();

    // WhatsApp pre-filled booking handoff message
    const text = [
      'Hi love 💕 thank you for reaching out!',
      'We offer luxury photoshoot sessions tailored to make you feel confident and beautiful ✨',
      '',
      'Booking details:',
      '👤 Name: ' + name,
      '🎯 Session: ' + fields.get('session'),
      '📍 Location: ' + location,
      '📅 Date: ' + formattedDate,
      '⏰ Time: ' + fields.get('time'),
      ...(notes ? ['', '💬 Notes: ' + notes] : []),
      '',
      "I'll send you the full package details 💌",
    ].join('\n');

    const waButton = document.querySelector('.wa-float');
    const url = new URL(waButton ? waButton.href : 'https://wa.me/905338473380');
    url.searchParams.set('text', text);
    window.open(url.href, '_blank', 'noopener');

    if (statusEl) {
      statusEl.textContent = 'Review and send your request in WhatsApp.';
    }
  });

  syncPillsWithSelect();
  return { selectPackage };
}

/* ==========================================================================
   06 · LIVE INSTAGRAM FEED (@SHOT_BY_FLIRT VIA BEHOLD JSON OR <BEHOLD-WIDGET>)
   ========================================================================== */

function safeHttpUrl(raw) {
  if (typeof raw !== 'string' || !raw.trim()) return null;
  try {
    const u = new URL(raw, document.baseURI);
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : null;
  } catch {
    return null;
  }
}

function createMediaBadge(mediaType) {
  if (mediaType !== 'VIDEO' && mediaType !== 'CAROUSEL_ALBUM') return null;
  const badge = document.createElement('span');
  badge.className = 'ig-tile__badge';
  badge.setAttribute('aria-label', mediaType === 'VIDEO' ? 'Reel or video' : 'Carousel post');

  if (mediaType === 'VIDEO') {
    badge.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5L8 5.5z"/></svg>';
  } else {
    badge.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="7" width="12" height="12" rx="2"/><path d="M9 4h10a2 2 0 012 2v10"/></svg>';
  }
  return badge;
}

async function initInstagramFeed() {
  const container = document.getElementById('ig-live-grid');
  const fallback = document.getElementById('ig-fallback');
  if (!container) return;

  // Support dropping in a <behold-widget> embed directly inside #ig-live-grid
  if (container.querySelector('behold-widget')) {
    if (fallback) fallback.hidden = true;
    return;
  }

  const feedUrl = typeof BEHOLD_FEED_URL === 'string' ? BEHOLD_FEED_URL.trim() : '';
  if (!feedUrl) return;

  try {
    const res = await fetch(feedUrl, { headers: { Accept: 'application/json' } });
    if (!res.ok) return;
    const payload = await res.json();
    const rawPosts = Array.isArray(payload)
      ? payload
      : (Array.isArray(payload?.posts) ? payload.posts : []);

    const validPosts = rawPosts
      .map((post) => {
        const mediaType = String(post?.mediaType || 'IMAGE').toUpperCase();
        const imgSrc = safeHttpUrl(
          mediaType === 'VIDEO'
            ? (post?.thumbnailUrl || post?.sizes?.medium?.mediaUrl || post?.mediaUrl)
            : (post?.sizes?.medium?.mediaUrl || post?.thumbnailUrl || post?.mediaUrl)
        );
        const permalink = safeHttpUrl(post?.permalink) || 'https://instagram.com/shot_by_flirt';
        const caption = String(post?.prunedCaption || post?.caption || '').trim();
        return imgSrc ? { imgSrc, permalink, mediaType, caption } : null;
      })
      .filter(Boolean);

    if (!validPosts.length) return;

    const count = validPosts.length >= 9 ? 9 : Math.min(6, validPosts.length);
    const grid = document.createElement('div');
    grid.className = 'ig-grid';

    validPosts.slice(0, count).forEach((post, idx) => {
      const link = document.createElement('a');
      link.className = 'ig-tile';
      link.href = post.permalink;
      link.target = '_blank';
      link.rel = 'noopener';
      link.setAttribute('data-cursor-hover', 'IG ↗');
      link.setAttribute(
        'aria-label',
        post.caption ? `Instagram post: ${post.caption.slice(0, 90)}` : `View @shot_by_flirt Instagram post ${idx + 1}`
      );

      const img = document.createElement('img');
      img.src = post.imgSrc;
      img.alt = post.caption ? post.caption.slice(0, 120) : `@shot_by_flirt Instagram post ${idx + 1}`;
      img.loading = 'lazy';
      img.decoding = 'async';
      link.append(img);

      const badge = createMediaBadge(post.mediaType);
      if (badge) link.append(badge);

      if (post.caption) {
        const capWrap = document.createElement('span');
        capWrap.className = 'ig-tile__caption';
        const capText = document.createElement('span');
        capText.textContent = post.caption;
        capWrap.append(capText);
        link.append(capWrap);
      }

      grid.append(link);
    });

    if (fallback) fallback.hidden = true;
    container.append(grid);
  } catch {
    // Keep sleek profile fallback cleanly visible on network or CORS errors
  }
}

/* ==========================================================================
   VISUAL-VIEWPORT SAFE FLOATING WHATSAPP (AUTO-DOCKS INSIDE #BOOKING)
   ========================================================================== */

function pinWhatsAppToVisibleViewport() {
  const button = document.querySelector('.wa-float');
  if (!button) return;

  const viewport = window.visualViewport;
  const root = document.documentElement;
  let rafId = 0;

  if (viewport) {
    function update() {
      rafId = 0;
      const bottom = Math.max(0, root.clientHeight - viewport.height - viewport.offsetTop);
      const right = Math.max(0, root.clientWidth - viewport.width - viewport.offsetLeft);
      button.style.setProperty('--wa-viewport-bottom', `${Math.round(bottom)}px`);
      button.style.setProperty('--wa-viewport-right', `${Math.round(right)}px`);
    }

    function schedule() {
      if (!rafId) rafId = requestAnimationFrame(update);
    }

    viewport.addEventListener('resize', schedule);
    viewport.addEventListener('scroll', schedule);
    window.addEventListener('resize', schedule);
    window.addEventListener('pageshow', schedule);
    update();
  }

  // Dock/hide floating WhatsApp CTA while inside #booking or typing in form inputs
  const bookingSection = document.getElementById('booking');
  const bookingForm = document.getElementById('booking-form');
  let bookingInView = false;
  let formFocused = false;

  function syncDockedState() {
    const docked = bookingInView || formFocused;
    button.classList.toggle('is-docked', docked);
    button.setAttribute('aria-hidden', String(docked));
    button.tabIndex = docked ? -1 : 0;
  }

  if (bookingSection && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      ([entry]) => {
        bookingInView = entry.isIntersecting;
        syncDockedState();
      },
      { threshold: 0.16 }
    ).observe(bookingSection);
  }

  bookingForm?.addEventListener('focusin', () => {
    formFocused = true;
    syncDockedState();
  });

  bookingForm?.addEventListener('focusout', () => {
    window.setTimeout(() => {
      formFocused = Boolean(bookingForm.contains(document.activeElement));
      syncDockedState();
    }, 60);
  });
}

function initScrollReveal() {
  const targets = [...document.querySelectorAll('[data-reveal]')];
  if (!targets.length) return;

  if (reducedMotionQuery.matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  function revealInView() {
    const vh = window.innerHeight || 800;
    targets.forEach((el) => {
      if (el.classList.contains('is-revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 90 && rect.bottom > -90) {
        el.classList.add('is-revealed');
      }
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
  window.addEventListener('hashchange', () => window.setTimeout(revealInView, 120));
  window.addEventListener('scroll', revealInView, { passive: true });
  revealInView();
}

/* ==========================================================================
   BOOTSTRAP
   ========================================================================== */

function boot() {
  const lightbox = initLightbox();
  initNavigation(lightbox.dialog);
  initPointerSystems();
  initHeroStage({
    items: PORTFOLIO_ITEMS,
    onInspect: (index) => lightbox.open(index),
  });
  initPortfolio((index) => lightbox.open(index));
  const booking = initBookingForm();
  initPackages((pkg, scroll) => booking.selectPackage(pkg, scroll));
  initReviewsDeck();
  initInstagramFeed();
  pinWhatsAppToVisibleViewport();
  initScrollReveal();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
