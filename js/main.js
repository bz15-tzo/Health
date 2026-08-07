// ============================================================
// HEALTH - Point d'entrée
// ============================================================

window.toggleSidebar = function() {
  document.getElementById('sidebar')?.classList.toggle('open');
  document.getElementById('sidebarOverlay')?.classList.toggle('show');
};
window.closeSidebar = function() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('show');
};
window.showConfig = function() { window.UI.aiConfig.show(); };
window.showChat = function() { window.UI.aiChat.show(); };

document.addEventListener('DOMContentLoaded', () => {
  // Restauration de session
  const loggedIn = window.Auth.restore();

  document.getElementById('modalOverlay')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) window.UI.modal.close();
  });

  document.getElementById('hamburgerBtn')?.addEventListener('click', window.toggleSidebar);
  document.getElementById('sidebarOverlay')?.addEventListener('click', window.closeSidebar);

  if (loggedIn) {
    window.Router.init();
  } else {
    window.Router.hideApp();
    window.Auth.guard();
  }
});
