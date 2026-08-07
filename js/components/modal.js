// ============================================================
// HEALTH - Composant Modal
// ============================================================

window.UI = window.UI || {};

window.UI.modal = (function() {
  function show(title, content) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = content;
    document.getElementById('modalOverlay').style.display = 'flex';
  }

  function close() {
    document.getElementById('modalOverlay').style.display = 'none';
  }

  window.closeModal = close;

  return { show, close };
})();
