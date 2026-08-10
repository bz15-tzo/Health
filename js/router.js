// ============================================================
// HEALTH - Routeur (hash)
// ============================================================

window.Router = (function() {
  const PAGES = ['dashboard', 'patients', 'doctors', 'appointments', 'consultations', 'billing', 'analyses'];
  const PAGE_TITLES = {
    dashboard: 'Tableau de bord', patients: 'Patients', doctors: 'Médecins',
    appointments: 'Rendez-vous', consultations: 'Consultations', billing: 'Facturation', analyses: 'Analyses IA',
  };

  function current() {
    const h = location.hash.replace(/^#\/?/, '');
    return PAGES.includes(h) ? h : 'dashboard';
  }

  function showApp() {
    document.body.classList.remove('auth-mode');
  }
  function hideApp() {
    document.body.classList.add('auth-mode');
  }

  function navigate(page) {
    location.hash = '#/' + page;
    render();
  }

  function render() {
    const page = current();
    window.Store.set('currentPage', page);
    document.querySelectorAll('.sidebar a[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === page));

    const main = document.getElementById('mainContent');
    if (!main) return;
    main.innerHTML = '<div class="loading">Chargement...</div>';

    const map = {
      dashboard: window.Pages.dashboard,
      patients: window.Pages.patients,
      doctors: window.Pages.doctors,
      appointments: window.Pages.appointments,
      consultations: window.Pages.consultations,
      billing: window.Pages.billing,
      analyses: window.Pages.analyses,
    };
    const pageMod = map[page];
    if (!pageMod?.render) { main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Page introuvable</div>'; return; }
    Promise.resolve(pageMod.render()).catch(e => window.Errors.handleError(e));

    // Ferme le menu mobile après navigation
    if (window.innerWidth <= 900 && typeof window.closeSidebar === 'function') window.closeSidebar();
  }

  function init() {
    window.addEventListener('hashchange', render);
    document.querySelectorAll('.sidebar a[data-page]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        location.hash = '#/' + el.dataset.page;
      });
    });
    if (location.hash === '' || location.hash === '#') location.hash = '#/dashboard';
    render();
  }

  window.navigate = navigate;

  return { init, render, navigate, current, showApp, hideApp, PAGES, PAGE_TITLES };
})();
