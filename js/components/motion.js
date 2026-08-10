// ============================================================
// HEALTH - Composant Motion (variantes d'animation UI)
// A: Minimal Reveal | B: Brand Pulse | C: Premium Calm
// ============================================================

window.UI = window.UI || {};

window.UI.motion = (function() {
  const VARIANTS = ['A', 'B', 'C'];
  const LS_KEY = 'healthMotionVariant';
  let variant = 'B';

  function load() {
    try {
      const v = localStorage.getItem(LS_KEY);
      if (VARIANTS.includes(v)) variant = v;
    } catch (e) { /* ignore */ }
  }
  function save() {
    try { localStorage.setItem(LS_KEY, variant); } catch (e) { /* ignore */ }
  }

  // Marque les blocs de page avec data-motion + index de stagger
  function markStage(container) {
    const els = container.querySelectorAll('.page-header, .search-bar, .stat-card, .card, .table-container');
    els.forEach((el, i) => {
      el.setAttribute('data-motion', '');
      el.style.setProperty('--i', i);
    });
  }

  // Variante B : ligne ECG au-dessus des stat-cards
  // Variante C : halo de fond (glow) animé
  function injectOverlays(container) {
    container.querySelectorAll('.motion-ecg').forEach(el => el.remove());
    container.querySelectorAll('.motion-glow').forEach(el => el.remove());
    if (variant === 'B') {
      const grid = container.querySelector('.stats-grid');
      if (grid) {
        const ecg = document.createElement('div');
        ecg.className = 'motion-ecg';
        ecg.innerHTML = '<svg viewBox="0 0 640 52" preserveAspectRatio="none"><polyline points="0,22 60,22 80,22 95,8 115,22 140,22 165,22 185,22 200,14 220,22 245,22 270,22 300,4 330,22 380,22 420,22 470,22 500,10 540,22 640,22"/></svg>';
        grid.insertBefore(ecg, grid.firstChild);
      }
    }
    if (variant === 'C') {
      const glow = document.createElement('div');
      glow.className = 'motion-glow';
      container.insertBefore(glow, container.firstChild);
    }
  }

  // Relance l'animation de la page courante
  function play(container) {
    if (!container) return;
    markStage(container);
    injectOverlays(container);
    container.classList.remove('m-play');
    void container.offsetWidth; // reflow : relance les animations CSS
    container.classList.add('m-play');
  }

  function replay() {
    const main = document.getElementById('mainContent');
    if (!main) return;
    main.setAttribute('data-motion-variant', variant);
    play(main);
  }

  function setVariant(v) {
    if (!VARIANTS.includes(v)) return;
    variant = v;
    save();
    updateToggle();
    closeMenu();
    replay();
  }

  function getVariant() { return variant; }

  function updateToggle() {
    document.querySelectorAll('[data-motion-var]').forEach(btn =>
      btn.classList.toggle('active', btn.dataset.motionVar === variant));
  }

  function toggleMenu(open) {
    const wrap = document.querySelector('.sidebar-motion');
    if (!wrap) return;
    wrap.classList.toggle('open', open);
    const wand = wrap.querySelector('.motion-wand');
    if (wand) wand.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function closeMenu() { toggleMenu(false); }

  function init() {
    load();
    updateToggle();
    const main = document.getElementById('mainContent');
    if (!main) return;
    main.classList.add('m-stage');
    main.setAttribute('data-motion-variant', variant);

    // Anime lors d'un changement de page (routeur), détecté via le placeholder
    // de chargement. Les re-rendus de recherche/CRUD restent calmes.
    let pending = false;
    const obs = new MutationObserver((records) => {
      if (main.querySelector('.loading')) { pending = true; return; }
      const sawLoading = records.some(r =>
        Array.from(r.addedNodes).some(n => n.nodeType === 1 && n.classList && n.classList.contains('loading')));
      if (!pending && !sawLoading) return;
      pending = false;
      main.setAttribute('data-motion-variant', variant);
      play(main);
    });
    obs.observe(main, { childList: true, subtree: false });

    // Baguette magique : ouvre/ferme le menu des variantes
    const wand = document.querySelector('.motion-wand');
    if (wand) {
      wand.addEventListener('click', e => {
        e.stopPropagation();
        const wrap = document.querySelector('.sidebar-motion');
        toggleMenu(!wrap.classList.contains('open'));
      });
      document.addEventListener('click', e => {
        const wrap = document.querySelector('.sidebar-motion');
        if (wrap && !wrap.contains(e.target)) closeMenu();
      });
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeMenu();
      });
    }

    document.querySelectorAll('[data-motion-var]').forEach(btn =>
      btn.addEventListener('click', () => setVariant(btn.dataset.motionVar)));
  }

  return { init, play, replay, setVariant, getVariant, markStage };
})();
