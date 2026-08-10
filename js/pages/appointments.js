// ============================================================
// HEALTH - Page Rendez-vous
// ============================================================

window.Pages = window.Pages || {};

window.Pages.appointments = (function() {
  const esc = window.Utils.esc;
  const { formatDate, today } = window.Utils;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const table = window.UI.table;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const dateFilter = document.getElementById('filterDate')?.value || '';
      const statusFilter = document.getElementById('filterStatus')?.value || '';
      const filters = {};
      if (dateFilter) filters.date = dateFilter;
      if (statusFilter) filters.status = statusFilter;

      const [apps, doctors, patients] = await Promise.all([
        window.Services.appointments.getAppointments(filters),
        window.Services.doctors.getDoctors(),
        window.Services.patients.getPatients(),
      ]);
      window.Store.set('appointments', apps);
      window.Store.set('doctors', doctors);
      window.Store.set('patients', patients);

      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Rendez-vous</h1><p>Planning des consultations</p></div><button class="btn btn-primary" onclick="showAppointmentForm()">${window.UI.icon('plus', 14)} Nouveau RDV</button></div>
        <div class="search-bar">
          <label>Date: <input type="date" id="filterDate" value="${esc(dateFilter)}" onchange="renderAppointments()"></label>
          <label>Statut: <select id="filterStatus" onchange="renderAppointments()">
            <option value="">Tous</option><option value="programme" ${statusFilter==='programme'?'selected':''}>Programmé</option>
            <option value="confirme" ${statusFilter==='confirme'?'selected':''}>Confirmé</option>
            <option value="termine" ${statusFilter==='termine'?'selected':''}>Terminé</option>
            <option value="annule" ${statusFilter==='annule'?'selected':''}>Annulé</option>
          </select></label>
        </div>
        ${table.render([
          { label: 'Date', render: a => formatDate(a.date) },
          { label: 'Heure', key: 'time', render: a => a.time || '--:--' },
          { label: 'Patient', render: a => '<strong>' + esc(a.pFirstName) + ' ' + esc(a.pLastName) + '</strong>' },
          { label: 'Médecin', render: a => 'Dr. ' + esc(a.dLastName) },
          { label: 'Motif', key: 'motif', render: a => esc(a.motif) || '-' },
          { label: 'Statut', render: a => '<span class="badge ' + esc(a.status) + '">' + esc(a.status) + '</span>' },
          { label: 'Actions', render: a => `
            <div class="actions-cell">
              <button class="btn-sm btn-outline icon-btn" onclick="showAppointmentForm(${a.id})" title="Modifier">${window.UI.icon('pencil', 14)}</button>
              ${a.status==='programme' ? `<button class="btn-sm btn-success icon-btn" onclick="updateApptStatus(${a.id},'confirme')" title="Confirmer">${window.UI.icon('check', 14)}</button>` : ''}
              ${a.status==='confirme' ? `<button class="btn-sm btn-success icon-btn" onclick="updateApptStatus(${a.id},'termine')" title="Terminer">${window.UI.icon('check', 14)}</button>` : ''}
              <button class="btn-sm btn-danger icon-btn" onclick="deleteAppointment(${a.id})" title="Supprimer">${window.UI.icon('trash', 14)}</button>
            </div>` },
        ], apps, { emptyMessage: 'Aucun rendez-vous' })}
      `;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur</div>';
    }
  }

  function showAppointmentForm(id) {
    if (id) { window.Services.appointments.getAppointment(id).then(a => renderApptForm(a)); return; }
    renderApptForm(null);
  }

  function renderApptForm(a) {
    const patients = window.Store.get('patients');
    const doctors = window.Store.get('doctors');
    modal.show(a ? 'Modifier RDV' : 'Nouveau RDV', `
      <div class="form-grid">
        <div class="form-group"><label>Patient *</label><select id="aPatientId"><option value="">-- Sélectionner --</option>
          ${patients.map(p => `<option value="${p.id}" ${a?.patientId===p.id?'selected':''}>${esc(p.firstName)} ${esc(p.lastName)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Médecin *</label><select id="aDoctorId"><option value="">-- Sélectionner --</option>
          ${doctors.map(d => `<option value="${d.id}" ${a?.doctorId===d.id?'selected':''}>Dr. ${esc(d.lastName)} ${esc(d.firstName)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Date *</label><input id="aDate" type="date" value="${a?.date || today()}"></div>
        <div class="form-group"><label>Heure *</label><input id="aTime" type="time" value="${a?.time || ''}"></div>
        <div class="form-group full-width"><label>Motif</label><input id="aMotif" value="${esc(a?.motif)}" placeholder="Ex: Consultation de routine"></div>
        <div class="form-group full-width"><label>Notes</label><textarea id="aNotes" rows="2">${esc(a?.notes)}</textarea></div>
      </div>
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-primary" onclick="saveAppointment(${a?.id||'null'})">Enregistrer</button></div>
    `);
  }

  async function saveAppointment(id) {
    const values = {
      patientId: parseInt(document.getElementById('aPatientId')?.value),
      doctorId: parseInt(document.getElementById('aDoctorId')?.value),
      date: document.getElementById('aDate')?.value,
      time: document.getElementById('aTime')?.value,
      motif: document.getElementById('aMotif')?.value.trim(),
      notes: document.getElementById('aNotes')?.value.trim(),
    };
    const res = window.Validators.validateForm(values, {
      patientId: { label: 'Patient', required: true },
      doctorId: { label: 'Médecin', required: true },
      date: { label: 'Date', required: true, date: true },
      time: { label: 'Heure', required: true },
    });
    if (!res.valid) { window.UI.toast.show('Patient, médecin, date et heure requis', 'error'); return; }
    try {
      if (id) { await window.Services.appointments.updateAppointment(id, values); toast.show('RDV modifié', 'success'); }
      else { await window.Services.appointments.createAppointment(values); toast.show('RDV créé', 'success'); }
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function updateApptStatus(id, status) {
    try { await window.Services.appointments.updateAppointmentStatus(id, status); toast.show('RDV ' + status); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  async function deleteAppointment(id) {
    if (!confirm('Supprimer ce rendez-vous ?')) return;
    try { await window.Services.appointments.deleteAppointment(id); toast.show('RDV supprimé'); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  window.renderAppointments = render;
  window.showAppointmentForm = showAppointmentForm;
  window.saveAppointment = saveAppointment;
  window.updateApptStatus = updateApptStatus;
  window.deleteAppointment = deleteAppointment;

  return { render, showAppointmentForm, saveAppointment, updateApptStatus, deleteAppointment };
})();
