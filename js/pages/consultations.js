// ============================================================
// HEALTH - Page Consultations + Prescriptions
// ============================================================

window.Pages = window.Pages || {};

window.Pages.consultations = (function() {
  const esc = window.Utils.esc;
  const { formatDate, today } = window.Utils;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const table = window.UI.table;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const consultations = await window.Services.consultations.getConsultations();
      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Consultations</h1><p>Suivi des consultations</p></div><button class="btn btn-primary" onclick="showConsultationForm()">${window.UI.icon('plus', 14)} Nouvelle Consultation</button></div>
        ${table.render([
          { label: 'Date', render: c => formatDate(c.date) },
          { label: 'Patient', render: c => '<strong>' + esc(c.pFirstName) + ' ' + esc(c.pLastName) + '</strong>' },
          { label: 'Médecin', render: c => 'Dr. ' + esc(c.dLastName) },
          { label: 'Diagnostic', render: c => c.diagnostic ? esc(c.diagnostic.slice(0,50) + (c.diagnostic.length > 50 ? '...' : '')) : '-' },
          { label: 'Actions', render: c => `
            <div class="actions-cell">
              <button class="btn-sm btn-outline icon-btn" onclick="showConsultationDetail(${c.id})" title="Voir">${window.UI.icon('clipboard', 14)}</button>
              <button class="btn-sm btn-outline icon-btn" onclick="showConsultationForm(${c.id})" title="Modifier">${window.UI.icon('pencil', 14)}</button>
              <button class="btn-sm btn-danger icon-btn" onclick="deleteConsultation(${c.id})" title="Supprimer">${window.UI.icon('trash', 14)}</button>
            </div>` },
        ], consultations, { emptyMessage: 'Aucune consultation' })}
      `;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur</div>';
    }
  }

  async function showConsultationForm(id) {
    const [doctors, patients] = await Promise.all([
      window.Services.doctors.getDoctors(),
      window.Services.patients.getPatients(),
    ]);
    window.Store.set('doctors', doctors);
    window.Store.set('patients', patients);

    let c = null;
    if (id) c = await window.Services.consultations.getConsultation(id);
    const prescs = c?.prescriptions || [];

    modal.show(id ? 'Modifier Consultation' : 'Nouvelle Consultation', `
      <div class="form-grid">
        <div class="form-group"><label>Patient *</label><select id="cPatientId"><option value="">--</option>
          ${patients.map(p => `<option value="${p.id}" ${c?.patientId===p.id?'selected':''}>${esc(p.firstName)} ${esc(p.lastName)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Médecin *</label><select id="cDoctorId"><option value="">--</option>
          ${doctors.map(d => `<option value="${d.id}" ${c?.doctorId===d.id?'selected':''}>Dr. ${esc(d.lastName)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Date</label><input id="cDate" type="date" value="${c?.date || today()}"></div>
        <div class="form-group full-width"><label>Symptômes</label><textarea id="cSymptomes" rows="2">${esc(c?.symptomes)}</textarea></div>
        <div class="form-group full-width"><label>Diagnostic</label><textarea id="cDiagnostic" rows="3">${esc(c?.diagnostic)}</textarea></div>
        <div class="form-group full-width"><label>Traitement prescrit</label><textarea id="cTraitement" rows="2">${esc(c?.traitement)}</textarea></div>
        <div class="form-group"><label>Tension</label><input id="cTension" value="${esc(c?.tension)}" placeholder="12/8"></div>
        <div class="form-group"><label>Température</label><input id="cTemperature" value="${esc(c?.temperature)}" placeholder="37.2"></div>
        <div class="form-group"><label>Poids (kg)</label><input id="cPoids" value="${esc(c?.poids)}" placeholder="70"></div>
        <div class="form-group full-width"><label>Notes</label><textarea id="cNotes" rows="2">${esc(c?.notes)}</textarea></div>
      </div>
      ${id ? `<div class="prescriptions-section"><h4>Prescriptions</h4><div id="prescriptionsList">${prescs.map(p => `<div class="presc-item" id="presc_${p.id}">${esc(p.medicament)} — ${esc(p.dosage||'')} (${esc(p.duree||'')}) <button class="btn-sm btn-danger icon-btn" onclick="deletePresc(${p.id})" title="Supprimer">${window.UI.icon('x', 12)}</button></div>`).join('')}</div><button class="btn-sm btn-outline mt-2" onclick="addPrescriptionInput(${id})">${window.UI.icon('plus', 14)} Ajouter médicament</button></div>` : ''}
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-primary" onclick="saveConsultation(${id||'null'})">Enregistrer</button></div>
    `);
  }

  async function saveConsultation(id) {
    const values = {
      patientId: parseInt(document.getElementById('cPatientId')?.value),
      doctorId: parseInt(document.getElementById('cDoctorId')?.value),
      date: document.getElementById('cDate')?.value,
      symptomes: document.getElementById('cSymptomes')?.value.trim(),
      diagnostic: document.getElementById('cDiagnostic')?.value.trim(),
      traitement: document.getElementById('cTraitement')?.value.trim(),
      tension: document.getElementById('cTension')?.value.trim(),
      temperature: document.getElementById('cTemperature')?.value.trim(),
      poids: document.getElementById('cPoids')?.value.trim(),
      notes: document.getElementById('cNotes')?.value.trim(),
    };
    if (!values.patientId || !values.doctorId) { toast.show('Patient et médecin requis', 'error'); return; }
    try {
      if (id) { await window.Services.consultations.updateConsultation(id, values); toast.show('Consultation modifiée', 'success'); }
      else { await window.Services.consultations.createConsultation(values); toast.show('Consultation créée', 'success'); }
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function showConsultationDetail(id) {
    const c = await window.Services.consultations.getConsultation(id);
    if (!c) return;
    modal.show(window.UI.icon('clipboard', 16) + ' Consultation du ' + formatDate(c.date), `
      <div class="detail-grid">
        <div><strong>Patient:</strong> ${esc(c.pFirstName)} ${esc(c.pLastName)}</div>
        <div><strong>Médecin:</strong> Dr. ${esc(c.dFirstName)} ${esc(c.dLastName)}</div>
        <div><strong>Date:</strong> ${esc(formatDate(c.date))}</div>
        <div class="full-width"><strong>Diagnostic:</strong><p>${esc(c.diagnostic) || 'Non renseigné'}</p></div>
        <div class="full-width"><strong>Symptômes:</strong><p>${esc(c.symptomes) || 'Non renseigné'}</p></div>
        <div class="full-width"><strong>Traitement:</strong><p>${esc(c.traitement) || 'Non renseigné'}</p></div>
        <div><strong>Tension:</strong> ${esc(c.tension) || '-'}</div>
        <div><strong>Température:</strong> ${esc(c.temperature) || '-'}</div>
        <div><strong>Poids:</strong> ${esc(c.poids) || '-'}</div>
        <div class="full-width"><strong>Notes:</strong><p>${esc(c.notes) || '-'}</p></div>
      </div>
      ${c.prescriptions?.length ? `<h4 style="margin:16px 0 8px">${window.UI.icon('pill', 15)} Prescriptions</h4>
        <div class="table-container"><table class="table"><thead><tr><th>Médicament</th><th>Dosage</th><th>Durée</th></tr></thead>
        <tbody>${c.prescriptions.map(p => `<tr><td>${esc(p.medicament)}</td><td>${esc(p.dosage||'')}</td><td>${esc(p.duree||'')}</td></tr>`).join('')}</tbody></table></div>` : ''}
    `);
  }

  async function deleteConsultation(id) {
    if (!confirm('Supprimer cette consultation ?')) return;
    try { await window.Services.consultations.deleteConsultation(id); toast.show('Consultation supprimée'); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  function addPrescriptionInput(consultationId) {
    const list = document.getElementById('prescriptionsList');
    if (!list) return;
    const idx = Date.now();
    list.innerHTML += '<div class="presc-input" id="presc_new_' + idx + '">' +
      '<input placeholder="Médicament" id="pMed_' + idx + '">' +
      '<input placeholder="Dosage" id="pDos_' + idx + '" style="width:100px">' +
      '<input placeholder="Durée" id="pDur_' + idx + '" style="width:100px">' +
      '<button class="btn-sm btn-success icon-btn" onclick="savePresc(' + consultationId + ',' + idx + ')" title="Enregistrer">' + window.UI.icon('check', 14) + '</button></div>';
  }

  async function savePresc(consultationId, idx) {
    const data = {
      consultationId,
      medicament: document.getElementById('pMed_' + idx)?.value.trim(),
      dosage: document.getElementById('pDos_' + idx)?.value.trim(),
      duree: document.getElementById('pDur_' + idx)?.value.trim(),
    };
    if (!data.medicament) { toast.show('Nom du médicament requis', 'error'); return; }
    try {
      await window.Services.consultations.createPrescription(data);
      toast.show('Prescription ajoutée', 'success');
      const el = document.getElementById('presc_new_' + idx);
      if (el) el.innerHTML = '<span style="display:inline-flex;align-items:center;gap:6px;color:var(--success)">' + window.UI.icon('check', 14) + ' Ajouté</span>';
    } catch (e) { window.Errors.handleError(e); }
  }

  async function deletePresc(id) {
    if (!confirm('Supprimer cette prescription ?')) return;
    try { await window.Services.consultations.deletePrescription(id); toast.show('Prescription supprimée'); }
    catch (e) { window.Errors.handleError(e); }
  }

  window.renderConsultations = render;
  window.showConsultationForm = showConsultationForm;
  window.saveConsultation = saveConsultation;
  window.showConsultationDetail = showConsultationDetail;
  window.deleteConsultation = deleteConsultation;
  window.addPrescriptionInput = addPrescriptionInput;
  window.savePresc = savePresc;
  window.deletePresc = deletePresc;

  return { render, showConsultationForm, saveConsultation, showConsultationDetail, deleteConsultation, addPrescriptionInput, savePresc, deletePresc };
})();
