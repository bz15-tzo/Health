// ============================================================
// HEALTH - Composant Onglets
// ============================================================

window.UI = window.UI || {};

window.UI.tabs = (function() {
  function switchTab(el, tab) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    const pane = document.getElementById('tab-' + tab);
    if (pane) pane.classList.add('active');
  }

  window.switchTab = switchTab;

  return { switchTab };
})();
