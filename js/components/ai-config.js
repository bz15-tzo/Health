// ============================================================
// HEALTH - Composant Configuration IA
// ============================================================

window.UI = window.UI || {};

window.UI.aiConfig = (function() {
  const esc = window.Utils.esc;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const ai = () => window.Services.ai;

  function show() {
    const key = ai().getKey();
    modal.show(window.UI.icon('settings', 16) + ' Configuration IA', `
      <div class="form-group">
        <label>Clé API OpenAI</label>
        <input id="aiApiKey" type="password" value="${esc(key)}" placeholder="sk-..." style="width:100%;padding:11px 14px;border:1.5px solid var(--border);border-radius:var(--radius-xs);font-size:14px;outline:none;margin-bottom:8px">
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" onclick="closeModal()">Annuler</button>
        <button class="btn btn-primary" onclick="saveApiConfig()">${window.UI.icon('save', 14)} Enregistrer</button>
      </div>
    `);
  }

  function save() {
    const key = document.getElementById('aiApiKey').value.trim();
    if (!key) { toast.show('Entrez une clé valide', 'error'); return; }
    ai().setKey(key);
    toast.show('Clé API enregistrée', 'success');
    modal.close();
  }

  window.saveApiConfig = save;

  return { show, save };
})();
