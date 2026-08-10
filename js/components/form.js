// ============================================================
// HEALTH - Composant Formulaire (rendu + erreurs)
// ============================================================

window.UI = window.UI || {};

window.UI.form = (function() {
  const esc = window.Utils.esc;

  // fields = [{ name, label, type, value, required, options?, fullWidth? }]
  function renderFields(fields) {
    return '<div class="form-grid">' + fields.map(f => {
      const required = f.required ? ' *' : '';
      let control = '';
      if (f.type === 'select') {
        control = '<select id="' + f.name + '" data-required="' + (f.required ? 1 : 0) + '"><option value="">-- ' + (f.placeholder || 'Sélectionner') + ' --</option>' +
          (f.options || []).map(o => {
            const val = typeof o === 'object' ? o.value : o;
            const label = typeof o === 'object' ? o.label : o;
            return '<option value="' + esc(val) + '" ' + (String(f.value) === String(val) ? 'selected' : '') + '>' + esc(label) + '</option>';
          }).join('') + '</select>';
      } else if (f.type === 'textarea') {
        control = '<textarea id="' + f.name + '" rows="' + (f.rows || 2) + '" placeholder="' + esc(f.placeholder || '') + '">' + esc(f.value) + '</textarea>';
      } else {
        control = '<input id="' + f.name + '" type="' + (f.type || 'text') + '" value="' + esc(f.value) + '" placeholder="' + esc(f.placeholder || '') + '"' + (f.type === 'number' ? ' step="0.01"' : '') + '>';
      }
      return '<div class="form-group' + (f.fullWidth ? ' full-width' : '') + '" data-field="' + f.name + '">' +
        '<label>' + f.label + required + '</label>' + control + '<small class="field-error" style="display:none;color:var(--danger);font-size:12px"></small></div>';
    }).join('') + '</div>';
  }

  // Affiche les erreurs de validation sur les champs
  function showErrors(errors) {
    Object.keys(errors).forEach(field => {
      const group = document.querySelector('[data-field="' + field + '"]');
      if (!group) return;
      const input = group.querySelector('input, select, textarea');
      const errEl = group.querySelector('.field-error');
      if (input) { input.style.borderColor = 'var(--danger)'; }
      if (errEl) { errEl.textContent = errors[field]; errEl.style.display = 'block'; }
    });
  }

  function clearErrors(container) {
    (container || document).querySelectorAll('[data-field]').forEach(group => {
      const input = group.querySelector('input, select, textarea');
      const errEl = group.querySelector('.field-error');
      if (input) input.style.borderColor = '';
      if (errEl) { errEl.textContent = ''; errEl.style.display = 'none'; }
    });
  }

  return { renderFields, showErrors, clearErrors };
})();
