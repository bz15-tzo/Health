// ============================================================
// HEALTH - Page Médecins
// ============================================================

window.Pages = window.Pages || {};

window.Pages.doctors = (function() {
  const esc = window.Utils.esc;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const form = window.UI.form;
  const table = window.UI.table;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const doctors = await window.Services.doctors.getDoctors();
      window.Store.set('doctors', doctors);
      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Médecins</h1><p>Gestion des praticiens</p></div><button class="btn btn-primary" onclick="showDoctorForm()">${window.UI.icon('plus', 14)} Nouveau Médecin</button></div>
        ${table.render([
          { label: 'Nom', render: d => '<strong>Dr. ' + esc(d.lastName) + '</strong>' },
          { label: 'Prénom', key: 'firstName' },
          { label: 'Spécialité', render: d => '<span class="badge specialite">' + esc(d.specialite || 'Généraliste') + '</span>' },
          { label: 'Téléphone', key: 'telephone', render: d => d.telephone || '-' },
          { label: 'Email', key: 'email', render: d => d.email || '-' },
          { label: 'Actions', render: d => `
            <div class="actions-cell">
              <button class="btn-sm btn-outline icon-btn" onclick="showDoctorForm(${d.id})" title="Modifier">${window.UI.icon('pencil', 14)}</button>
              <button class="btn-sm btn-danger icon-btn" onclick="deleteDoctor(${d.id})" title="Supprimer">${window.UI.icon('trash', 14)}</button>
            </div>` },
        ], doctors, { emptyMessage: 'Aucun médecin' })}
      `;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur</div>';
    }
  }

  function showDoctorForm(id) {
    const d = id ? window.Store.get('doctors').find(x => x.id === id) : null;
    modal.show(id ? 'Modifier Médecin' : 'Nouveau Médecin', `
      ${form.renderFields([
        { name: 'dFirstName', label: 'Prénom', required: true, value: d?.firstName },
        { name: 'dLastName', label: 'Nom', required: true, value: d?.lastName },
        { name: 'dSpecialite', label: 'Spécialité', value: d?.specialite, placeholder: 'Généraliste, Cardiologue...' },
        { name: 'dTelephone', label: 'Téléphone', value: d?.telephone },
        { name: 'dEmail', label: 'Email', type: 'email', value: d?.email },
      ])}
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-primary" onclick="saveDoctor(${id || 'null'})">Enregistrer</button></div>
    `);
  }

  async function saveDoctor(id) {
    const values = {
      firstName: document.getElementById('dFirstName')?.value.trim(),
      lastName: document.getElementById('dLastName')?.value.trim(),
      specialite: document.getElementById('dSpecialite')?.value.trim(),
      telephone: document.getElementById('dTelephone')?.value.trim(),
      email: document.getElementById('dEmail')?.value.trim(),
    };
    const res = window.Validators.validateForm(values, {
      firstName: { label: 'Prénom', required: true },
      lastName: { label: 'Nom', required: true },
      email: { label: 'Email', email: true },
      telephone: { label: 'Téléphone', phone: true },
    });
    if (!res.valid) { form.showErrors(res.errors); return; }
    try {
      if (id) { await window.Services.doctors.updateDoctor(id, values); toast.show('Médecin modifié', 'success'); }
      else { await window.Services.doctors.createDoctor(values); toast.show('Médecin créé', 'success'); }
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function deleteDoctor(id) {
    if (!confirm('Supprimer ce médecin ?')) return;
    try { await window.Services.doctors.deleteDoctor(id); toast.show('Médecin supprimé'); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  window.renderDoctors = render;
  window.showDoctorForm = showDoctorForm;
  window.saveDoctor = saveDoctor;
  window.deleteDoctor = deleteDoctor;

  return { render, showDoctorForm, saveDoctor, deleteDoctor };
})();
