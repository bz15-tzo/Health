// ============================================================
// HEALTH - Page Facturation
// ============================================================

window.Pages = window.Pages || {};

window.Pages.billing = (function() {
  const esc = window.Utils.esc;
  const { formatDate, formatMoney, today } = window.Utils;
  const modal = window.UI.modal;
  const toast = window.UI.toast;
  const table = window.UI.table;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const statusFilter = document.getElementById('filterBillStatus')?.value || '';
      const filters = statusFilter ? { status: statusFilter } : {};
      const [bills, patients] = await Promise.all([
        window.Services.billing.getBills(filters),
        window.Services.patients.getPatients(),
      ]);
      window.Store.set('bills', bills);
      window.Store.set('patients', patients);

      const total = bills.filter(b => b.status === 'paye').reduce((s, b) => s + (b.montant || 0), 0);
      const totalAll = bills.reduce((s, b) => s + (b.montant || 0), 0);
      const pending = bills.filter(b => b.status !== 'paye').reduce((s, b) => s + (b.montant || 0), 0);

      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Facturation</h1><p>Suivi des paiements</p></div><button class="btn btn-primary" onclick="showBillForm()">${window.UI.icon('plus', 14)} Nouvelle Facture</button></div>
        <div class="stats-grid">
          <div class="stat-card teal"><div class="stat-icon">${window.UI.icon('wallet', 20)}</div><span class="stat-num">${formatMoney(total)}</span><span class="stat-label">Encaissé</span></div>
          <div class="stat-card orange"><div class="stat-icon">${window.UI.icon('clock', 20)}</div><span class="stat-num">${formatMoney(pending)}</span><span class="stat-label">En attente</span></div>
          <div class="stat-card blue"><div class="stat-icon">${window.UI.icon('activity', 20)}</div><span class="stat-num">${formatMoney(totalAll)}</span><span class="stat-label">Total</span></div>
        </div>
        <div class="search-bar">
          <label>Statut: <select id="filterBillStatus" onchange="renderBills()">
            <option value="">Tous</option><option value="impaye" ${statusFilter==='impaye'?'selected':''}>Impayé</option>
            <option value="partiel" ${statusFilter==='partiel'?'selected':''}>Partiel</option>
            <option value="paye" ${statusFilter==='paye'?'selected':''}>Payé</option>
          </select></label>
        </div>
        ${table.render([
          { label: 'Date', render: b => formatDate(b.date) },
          { label: 'Patient', render: b => '<strong>' + esc(b.pLastName) + ' ' + esc(b.pFirstName) + '</strong>' },
          { label: 'Libellé', key: 'label', render: b => esc(b.label) || '-' },
          { label: 'Montant', render: b => formatMoney(b.montant) },
          { label: 'Payé', render: b => formatMoney(b.montantPaye || 0) },
          { label: 'Statut', render: b => '<span class="badge ' + esc(b.status) + '">' + esc(b.status) + '</span>' },
          { label: 'Actions', render: b => `
            <div class="actions-cell">
              ${b.status !== 'paye' ? `<button class="btn-sm btn-success" onclick="payBill(${b.id})">${window.UI.icon('wallet', 14)} Encaisser</button>` : ''}
              <button class="btn-sm btn-outline icon-btn" onclick="showBillForm(${b.id})" title="Modifier">${window.UI.icon('pencil', 14)}</button>
              <button class="btn-sm btn-danger icon-btn" onclick="deleteBill(${b.id})" title="Supprimer">${window.UI.icon('trash', 14)}</button>
            </div>` },
        ], bills, { emptyMessage: 'Aucune facture' })}
      `;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur</div>';
    }
  }

  function showBillForm(id) {
    const bills = window.Store.get('bills');
    const patients = window.Store.get('patients');
    const b = id ? bills.find(x => x.id === id) : null;
    modal.show(id ? 'Modifier Facture' : 'Nouvelle Facture', `
      <div class="form-grid">
        <div class="form-group"><label>Patient *</label><select id="bPatientId"><option value="">--</option>
          ${patients.map(p => `<option value="${p.id}" ${b?.patientId===p.id?'selected':''}>${esc(p.lastName)} ${esc(p.firstName)}</option>`).join('')}</select></div>
        <div class="form-group"><label>Libellé</label><input id="bLabel" value="${esc(b?.label)}" placeholder="Consultation"></div>
        <div class="form-group"><label>Montant *</label><input id="bMontant" type="number" step="0.01" min="0" value="${b?.montant ?? ''}" placeholder="0.00"></div>
        <div class="form-group"><label>Date</label><input id="bDate" type="date" value="${b?.date || today()}"></div>
      </div>
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-primary" onclick="saveBill(${id||'null'})">Enregistrer</button></div>
    `);
  }

  async function saveBill(id) {
    const values = {
      patientId: parseInt(document.getElementById('bPatientId')?.value),
      label: document.getElementById('bLabel')?.value.trim(),
      montant: parseFloat(document.getElementById('bMontant')?.value) || 0,
      date: document.getElementById('bDate')?.value,
    };
    if (!values.patientId || values.montant <= 0) { toast.show('Patient et montant valide requis', 'error'); return; }
    try {
      if (id) { await window.Services.billing.updateBill(id, values); toast.show('Facture modifiée', 'success'); }
      else {
        values.status = 'impaye';
        values.montantPaye = 0;
        await window.Services.billing.createBill(values);
        toast.show('Facture créée', 'success');
      }
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function payBill(id) {
    const b = window.Store.get('bills').find(x => x.id === id);
    if (!b) return;
    modal.show('Encaisser', `
      <div class="form-group"><label>Montant reçu (facture: ${formatMoney(b.montant)})</label>
      <input id="payAmount" type="number" step="0.01" min="0" value="${b.montant - (b.montantPaye||0)}"></div>
      <div class="modal-actions"><button class="btn btn-secondary" onclick="closeModal()">Annuler</button><button class="btn btn-success" onclick="confirmPayment(${id})">Valider le paiement</button></div>
    `);
  }

  async function confirmPayment(id) {
    const b = window.Store.get('bills').find(x => x.id === id);
    const amount = parseFloat(document.getElementById('payAmount')?.value) || 0;
    if (amount <= 0) { toast.show('Montant invalide', 'error'); return; }
    const total = b.montant;
    const paid = Math.min(total, (b.montantPaye||0) + amount);
    try {
      await window.Services.billing.payBill(id, { montantPaye: paid, status: paid >= total ? 'paye' : 'partiel' });
      toast.show('Paiement enregistré', 'success');
      modal.close(); render();
    } catch (e) { window.Errors.handleError(e); }
  }

  async function deleteBill(id) {
    if (!confirm('Supprimer cette facture ?')) return;
    try { await window.Services.billing.deleteBill(id); toast.show('Facture supprimée'); render(); }
    catch (e) { window.Errors.handleError(e); }
  }

  window.renderBills = render;
  window.showBillForm = showBillForm;
  window.saveBill = saveBill;
  window.payBill = payBill;
  window.confirmPayment = confirmPayment;
  window.deleteBill = deleteBill;

  return { render, showBillForm, saveBill, payBill, confirmPayment, deleteBill };
})();
