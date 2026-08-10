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

// ======================== THÈME ========================
window.__theme = document.documentElement.getAttribute('data-theme') || 'light';

function updateThemeUI() {
  const isDark = window.__theme === 'dark';
  const label = document.getElementById('themeLabel');
  const icon = document.getElementById('themeIcon');
  if (label) label.textContent = isDark ? 'Mode clair' : 'Mode sombre';
  if (icon) {
    icon.innerHTML = isDark
      ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }
}

window.toggleTheme = function() {
  window.__theme = window.__theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', window.__theme);
  localStorage.setItem('theme', window.__theme);
  updateThemeUI();
};

document.addEventListener('DOMContentLoaded', async () => {
  // Restauration de session
  const loggedIn = await window.Auth.restore();

  updateThemeUI();

  document.getElementById('modalOverlay')?.addEventListener('click', e => {
    if (e.target === e.currentTarget) window.UI.modal.close();
  });

  if (loggedIn) {
    window.UI.motion.init();
    window.Router.init();
  } else {
    window.Router.hideApp();
    window.Auth.guard();
  }
});
