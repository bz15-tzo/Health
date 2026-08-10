// ============================================================
// HEALTH - Page Patients
// ============================================================

window.Pages = window.Pages || {};

window.Pages.patients = (function() {
  const esc = window.Utils.esc;
  const { formatDate } = window.Utils;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const form = window.UI.form;
  const table = window.UI.table;

  // Recherche avec anti-rebond (300ms)
  const debouncedSearch = window.Utils.debounce(() => render(1), 300);

  async function render(page) {
    const main = document.getElementById('mainContent');
    try {
      const search = document.getElementById('patientSearch')?.value || '';
      const patients = await window.Services.patients.getPatients(search);
      window.Store.set('patients', patients);

      const paged = table.paginate(patients, page || 1);
      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Patients</h1><p>Gestion des patients</p></div><button class="btn btn-primary" onclick="showPatientForm()">${window.UI.icon('plus', 14)} Nouveau Patient</button></div>
        <div class="search-bar"><input type="text" id="patientSearch" placeholder="Rechercher par nom, prénom ou téléphone..." value="${esc(search)}" oninput="searchPatients()"></div>
        ${table.render([
          { label: 'Nom', key: 'lastName', render: p => '<strong>' + esc(p.lastName) + '</strong>' },
          { label: 'Prénom', key: 'firstName' },
          { label: 'Téléphone', key: 'telephone', render: p => p.telephone || '-' },
          { label: 'Email', key: 'email', render: p => p.email || '-' },
          { label: 'Date Naiss.', key: 'dateNaissance', render: p => formatDate(p.dateNaissance) || '-' },
          { label: 'Actions', key: 'actions', render: p => `
            <div class="actions-cell">
              <button class="btn-sm btn-outline icon-btn" onclick="showPatientForm(${p.id})" title="Modifier">${window.UI.icon('pencil', 14)}</button>
              <button class="btn-sm btn-outline icon-btn" onclick="showPatientDetail(${p.id})" title="Détails">${window.UI.icon('user', 14)}</button>
              <button class="btn-sm btn-danger icon-btn" onclick="deletePatient(${p.id})" title="Supprimer">${window.UI.icon('trash', 14)}</button>
            </div>` },
        ], paged.items, { emptyMessage: 'Aucun patient trouvé', total: paged.total, page: paged.current, perPage: window.CONFIG.PAGE_SIZE, onPage: 'renderPatients' })}
      `;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur</div>';
    }
  }

  function searchPatients() { debouncedSearch(); }

  function showPatientForm(id) {
    const p = id ? window.Store.get('patients').find(x => x.id === id) : null;
    modal.show(id ? 'Modifier Patient' : 'Nouveau Patient', `
      ${form.renderFields([
        { name: 'fFirstName', label: 'Prénom', required: true, value: p?.firstName },
        { name: 'fLastName', label: 'Nom', required: true, value: p?.lastName },
        { name: 'fDateNaissance', label: 'Date Naissance', type: 'date', value: p?.dateNaissance || '' },
        { name: 'fGenre', label: 'Genre', type: 'select', value: p?.genre, options: [{ value: 'Homme', label: 'Homme' }, { value: 'Femme', label: 'Femme' }] },
        { name: 'fTelephone', label: 'Téléphone', value: p?.telephone },
        { name: 'fEmail', label: 'Email', type: 'email', value: p?.email },
        { name: 'fAdresse', label: 'Adresse', fullWidth: true, value: p?.adresse },
        { name: 'fProfession', label: 'Profession', value: p?.profession },
        { name: 'fAssurance', label: 'Assurance', value: p?.assurance },
      ])}
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-primary" onclick="savePatient(${id || 'null'})">Enregistrer</button></div>
    `);
  }

  async function savePatient(id) {
    const values = {
      firstName: document.getElementById('fFirstName')?.value.trim(),
      lastName: document.getElementById('fLastName')?.value.trim(),
      dateNaissance: document.getElementById('fDateNaissance')?.value,
      genre: document.getElementById('fGenre')?.value,
      telephone: document.getElementById('fTelephone')?.value.trim(),
      email: document.getElementById('fEmail')?.value.trim(),
      adresse: document.getElementById('fAdresse')?.value.trim(),
      profession: document.getElementById('fProfession')?.value.trim(),
      assurance: document.getElementById('fAssurance')?.value.trim(),
    };
    const res = window.Validators.validateForm(values, {
      firstName: { label: 'Prénom', required: true },
      lastName: { label: 'Nom', required: true },
      email: { label: 'Email', email: true },
      telephone: { label: 'Téléphone', phone: true },
    });
    if (!res.valid) { form.showErrors(res.errors); return; }
    try {
      if (id) { await window.Services.patients.updatePatient(id, values); toast.show('Patient modifié', 'success'); }
      else { await window.Services.patients.createPatient(values); toast.show('Patient créé', 'success'); }
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function deletePatient(id) {
    if (!confirm('Supprimer ce patient ? Toutes ses données seront perdues.')) return;
    try { await window.Services.patients.deletePatient(id); toast.show('Patient supprimé'); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  async function showPatientDetail(id) {
    const p = await window.Services.patients.getPatient(id);
    if (!p) return;
    const consultations = await window.Services.consultations.getConsultations({ patientId: id });
    const records = await window.Services.records.getRecords(id);
    const bills = await window.Services.billing.getBills({ patientId: id });
    modal.show(window.UI.icon('user', 16) + ' ' + esc(p.firstName) + ' ' + esc(p.lastName), `
      <div class="patient-detail-tabs">
        <button class="tab-btn active" onclick="switchTab(this,'info')">Informations</button>
        <button class="tab-btn" onclick="switchTab(this,'consultations')">Consultations (${consultations.length})</button>
        <button class="tab-btn" onclick="switchTab(this,'records')">Documents (${records.length})</button>
        <button class="tab-btn" onclick="switchTab(this,'factures')">Factures (${bills.length})</button>
      </div>
      <div class="tab-pane active" id="tab-info">
        <div class="detail-grid">
          <div><strong>Nom:</strong> ${esc(p.firstName)} ${esc(p.lastName)}</div>
          <div><strong>Né(e) le:</strong> ${esc(formatDate(p.dateNaissance)) || '-'}</div>
          <div><strong>Genre:</strong> ${esc(p.genre) || '-'}</div>
          <div><strong>Téléphone:</strong> ${esc(p.telephone) || '-'}</div>
          <div><strong>Email:</strong> ${esc(p.email) || '-'}</div>
          <div><strong>Adresse:</strong> ${esc(p.adresse) || '-'}</div>
          <div><strong>Profession:</strong> ${esc(p.profession) || '-'}</div>
          <div><strong>Assurance:</strong> ${esc(p.assurance) || '-'}</div>
        </div>
        <button class="btn btn-primary mt-2" onclick="closeModal();showPatientForm(${id})">${window.UI.icon('pencil', 14)} Modifier</button>
      </div>
      <div class="tab-pane" id="tab-consultations">${consultations.length === 0 ? '<p class="text-muted">Aucune consultation</p>' :
        consultations.map(c => `<div class="consult-item"><div><strong>${esc(formatDate(c.date))}</strong> — Dr. ${esc(c.dFirstName)} ${esc(c.dLastName)}</div><p>${esc(c.diagnostic || 'Pas de diagnostic')}</p></div>`).join('')}
      </div>
      <div class="tab-pane" id="tab-records">${records.length === 0 ? '<p class="text-muted">Aucun document</p>' :
        records.map(r => `<div class="record-item"><span class="badge ${esc(r.type)}">${esc(r.type)}</span> ${esc(formatDate(r.date))} — ${esc(r.description || '')}</div>`).join('')}
      </div>
      <div class="tab-pane" id="tab-factures">${bills.length === 0 ? '<p class="text-muted">Aucune facture</p>' :
        bills.map(b => `<div class="bill-item"><span>${esc(formatDate(b.date))}</span> <strong>${esc(b.montant)} DA</strong> <span class="badge ${esc(b.status)}">${esc(b.status)}</span></div>`).join('')}
      </div>
    `);
  }

  // Exports globaux pour les handlers inline
  window.renderPatients = render;
  window.searchPatients = searchPatients;
  window.showPatientForm = showPatientForm;
  window.savePatient = savePatient;
  window.deletePatient = deletePatient;
  window.showPatientDetail = showPatientDetail;
  window.switchTab = window.UI.tabs.switchTab;

  return { render, showPatientForm, savePatient, deletePatient, showPatientDetail };
})();
