/* ═══════════════════════════════════════════════════════════════
   PRAGMA · EXPERIENCE LAYER (JS)
   Capa aditiva, idempotente y con guards de accesibilidad.
   Convive con index.js / proyectos.js / marcas.js sin pisarlos.
   ═══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isDesktop = window.matchMedia('(min-width: 901px)').matches;

  /* ───────── 1. Reveals escalonados (stagger) ─────────
     A cada grupo de hermanos con clase reveal/fx-rise le damos un
     retardo incremental para que las grillas entren en cascada. */
  function staggerReveals() {
    if (reduceMotion) return;
    var SELECTOR = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-blur, .reveal-mask, .fx-rise';
    var parents = new Set();
    document.querySelectorAll(SELECTOR).forEach(function (el) {
      if (el.parentElement) parents.add(el.parentElement);
    });
    parents.forEach(function (parent) {
      var kids = Array.prototype.filter.call(parent.children, function (c) {
        return c.matches && c.matches(SELECTOR) && !c.hasAttribute('data-reveal-delay');
      });
      if (kids.length < 2) return;
      kids.forEach(function (kid, i) {
        // tope de 6 pasos para no eternizar grupos largos
        var step = Math.min(i, 6) * 80;
        kid.style.setProperty('--rv-delay', step + 'ms');
      });
    });
  }

  /* ───────── 2. Observer para .fx-rise ─────────
     (las clases .reveal* ya las maneja el JS de cada página) */
  function riseObserver() {
    var items = document.querySelectorAll('.fx-rise');
    if (!items.length) return;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });
    items.forEach(function (el) { obs.observe(el); });
    // Fallback de seguridad
    setTimeout(function () {
      document.querySelectorAll('.fx-rise:not(.visible)').forEach(function (el) {
        el.classList.add('visible');
      });
    }, 2800);
  }

  /* ───────── 3. Spotlight / glare siguiendo al cursor ───────── */
  function spotlightCards() {
    if (reduceMotion || !finePointer || !isDesktop) return;
    var SELECTOR = '.team-card, .project-card, .marca-card, .no-list, .projects-invite-card, .servicio-row, .web-card';
    document.querySelectorAll(SELECTOR).forEach(function (card) {
      if (card.querySelector(':scope > .fx-glow')) return; // idempotente
      card.classList.add('fx-spot');
      var glow = document.createElement('span');
      glow.className = 'fx-glow';
      glow.setAttribute('aria-hidden', 'true');
      card.insertBefore(glow, card.firstChild);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width) * 100;
        var y = ((e.clientY - r.top) / r.height) * 100;
        card.style.setProperty('--gx', x + '%');
        card.style.setProperty('--gy', y + '%');
      });
    });
  }

  /* ───────── 4. Botones magnéticos ─────────
     Tirón sutil hacia el cursor. No toca cards (evita chocar con el tilt). */
  function magneticButtons() {
    if (reduceMotion || !finePointer || !isDesktop) return;
    var btns = document.querySelectorAll('.btn-primary, .nav-cta');
    btns.forEach(function (btn) {
      if (btn.dataset.fxMagnetic) return;
      btn.dataset.fxMagnetic = '1';
      var raf = null, tx = 0, ty = 0;
      function apply() {
        btn.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
        raf = null;
      }
      btn.addEventListener('pointermove', function (e) {
        var r = btn.getBoundingClientRect();
        var mx = e.clientX - (r.left + r.width / 2);
        var my = e.clientY - (r.top + r.height / 2);
        tx = Math.max(-6, Math.min(6, mx * 0.18));
        ty = Math.max(-6, Math.min(6, my * 0.3));
        if (!raf) raf = requestAnimationFrame(apply);
      });
      btn.addEventListener('pointerleave', function () {
        tx = 0; ty = 0;
        btn.style.transform = '';
      });
    });
  }

  /* ───────── 5. Scroll cue: ocultar al pasar el hero ───────── */
  function scrollCue() {
    var hero = document.querySelector('.hero');
    if (!hero) return;
    var ticking = false;
    function update() {
      var threshold = Math.min(hero.offsetHeight * 0.45, window.innerHeight * 0.5);
      document.body.classList.toggle('scrolled-past-hero', window.scrollY > threshold);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    update();
  }

  /* ───────── Init ───────── */
  function init() {
    staggerReveals();
    riseObserver();
    spotlightCards();
    magneticButtons();
    scrollCue();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
