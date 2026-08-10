// ============================================================
// HEALTH - Page Analyses IA (Documents médicaux)
// ============================================================

window.Pages = window.Pages || {};

window.Pages.analyses = (function() {
  const esc = window.Utils.esc;
  const { formatDate, today } = window.Utils;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const table = window.UI.table;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const [records, patients] = await Promise.all([
        window.Services.records.getRecords(),
        window.Services.patients.getPatients(),
      ]);
      window.Store.set('records', records);
      window.Store.set('patients', patients);

      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Analyses IA</h1><p>Analyse des documents médicaux</p></div><button class="btn btn-primary" onclick="showRecordForm()">${window.UI.icon('plus', 14)} Nouveau Document</button></div>
        ${table.render([
          { label: 'Date', render: r => formatDate(r.date) },
          { label: 'Patient', render: r => '<strong>' + esc(r.pLastName) + ' ' + esc(r.pFirstName) + '</strong>' },
          { label: 'Type', render: r => '<span class="badge">' + esc(r.type) + '</span>' },
          { label: 'Description', render: r => esc((r.description || '').slice(0, 60)) },
          { label: 'Analyse IA', render: r => r.analyse_resultat ? `<span class="badge success">${window.UI.icon('check', 12)} Analysé</span>` : '<span class="badge muted">—</span>' },
          { label: 'Actions', render: r => `
            <div class="actions-cell">
              ${r.analyse_resultat ? `<button class="btn-sm btn-outline" onclick="showAnalysis(${r.id})">${window.UI.icon('bot', 14)} Voir</button>` : `<button class="btn-sm btn-success" onclick="runAnalysis(${r.id})">${window.UI.icon('bot', 14)} Analyser</button>`}
              <button class="btn-sm btn-danger icon-btn" onclick="deleteRecord(${r.id})" title="Supprimer">${window.UI.icon('trash', 14)}</button>
            </div>` },
        ], records, { emptyMessage: 'Aucun document' })}
      `;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur</div>';
    }
  }

  function showRecordForm() {
    const patients = window.Store.get('patients');
    modal.show('Nouveau Document', `
      <div class="form-grid">
        <div class="form-group"><label>Patient *</label><select id="rPatientId"><option value="">--</option>
          ${patients.map(p => `<option value="${p.id}">${esc(p.lastName)} ${esc(p.firstName)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Type</label><select id="rType">
          <option>Ordonnance</option><option>Résultat</option><option>Radiologie</option>
          <option>Biologie</option><option>Compte-rendu</option><option>Autre</option>
        </select></div>
        <div class="form-group"><label>Date</label><input id="rDate" type="date" value="${today()}"></div>
        <div class="form-group full-width"><label>Description</label><textarea id="rDescription" rows="3" placeholder="Décrivez le document à analyser"></textarea></div>
      </div>
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-primary" onclick="saveRecord()">Enregistrer</button></div>
    `);
  }

  async function saveRecord() {
    const values = {
      patientId: parseInt(document.getElementById('rPatientId')?.value),
      type: document.getElementById('rType')?.value,
      date: document.getElementById('rDate')?.value,
      description: document.getElementById('rDescription')?.value.trim(),
    };
    if (!values.patientId || !values.description) { toast.show('Patient et description requis', 'error'); return; }
    try {
      await window.Services.records.createRecord(values);
      toast.show('Document ajouté', 'success');
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function runAnalysis(id) {
    if (!window.Services.ai.getKey()) { toast.show('Configurez d’abord votre clé IA (Configuration IA)', 'error'); return; }
    toast.show('Analyse IA en cours…');
    try {
      const { analyse } = await window.Services.records.analyzeRecord(id);
      toast.show('Analyse terminée', 'success');
      showAnalysisResult(analyse);
      render();
    } catch (e) {
      window.Errors.handleError(e);
      render();
    }
  }

  function showAnalysis(id) {
    const r = window.Store.get('records').find(x => x.id === id);
    if (!r?.analyse_resultat) return;
    showAnalysisResult(r.analyse_resultat);
  }

  function showAnalysisResult(analyse) {
    const txt = typeof analyse === 'string' ? analyse : (analyse?.content || JSON.stringify(analyse, null, 2));
    modal.show(window.UI.icon('bot', 16) + ' Analyse IA', `<div class="ai-result"><pre>${esc(txt)}</pre></div>
      <div class="modal-actions"><button class="btn btn-primary" onclick="closeModal()">Fermer</button></div>`);
  }

  async function deleteRecord(id) {
    if (!confirm('Supprimer ce document ?')) return;
    try { await window.Services.records.deleteRecord(id); toast.show('Document supprimé'); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  window.renderAnalyses = render;
  window.showRecordForm = showRecordForm;
  window.saveRecord = saveRecord;
  window.runAnalysis = runAnalysis;
  window.showAnalysis = showAnalysis;
  window.deleteRecord = deleteRecord;

  return { render, showRecordForm, saveRecord, runAnalysis, showAnalysis, deleteRecord };
})();
