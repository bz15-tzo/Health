// ============================================================
// HEALTH - Service Facturation
// ============================================================

window.Services = window.Services || {};

window.Services.billing = (function() {
  const t = () => window.DB.table('billing');

  async function getBills(filters) {
    let url = window.DB.api + '/billing?select=*,patients(firstName,lastName)&order=date.desc';
    if (filters?.status) url += '&status=eq.' + filters.status;
    if (filters?.patientId) url += '&patientId=eq.' + filters.patientId;
    const rows = await window.DB.req(url) || [];
    return rows.map(b => ({ ...b, pFirstName: b.patients?.firstName || '', pLastName: b.patients?.lastName || '' }));
  }

  function createBill(d) { return t().insert(d); }
  function payBill(id, d) { return t().update(id, d); }
  function updateBill(id, d) { return t().update(id, d); }
  function deleteBill(id) { return t().remove(id); }

  return { getBills, createBill, payBill, updateBill, deleteBill };
})();
