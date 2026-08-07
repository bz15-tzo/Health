// ============================================================
// HEALTH - Service Patients
// ============================================================

window.Services = window.Services || {};

window.Services.patients = (function() {
  const t = () => window.DB.table('patients');

  async function getPatients(search) {
    let url = '?order=createdAt.desc';
    if (search) {
      url += '&or=(firstName.ilike.*' + search + '*,lastName.ilike.*' + search + '*,telephone.ilike.*' + search + '*)';
    }
    return window.DB.req(window.DB.api + '/patients' + url) || [];
  }

  function getPatient(id) {
    return window.DB.req(window.DB.api + '/patients?id=eq.' + id + '&select=*').then(r => r?.[0]);
  }

  async function createPatient(d) {
    d.createdAt = window.Utils.nowLocale();
    return t().insert(d);
  }

  async function updatePatient(id, d) {
    d.updatedAt = window.Utils.nowLocale();
    return t().update(id, d);
  }

  function deletePatient(id) { return t().remove(id); }

  return { getPatients, getPatient, createPatient, updatePatient, deletePatient };
})();
