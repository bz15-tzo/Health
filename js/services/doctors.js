// ============================================================
// HEALTH - Service Médecins
// ============================================================

window.Services = window.Services || {};

window.Services.doctors = (function() {
  const t = () => window.DB.table('doctors');

  function getDoctors() {
    return window.DB.req(window.DB.api + '/doctors?order=lastName.asc') || [];
  }

  function getDoctor(id) {
    return window.DB.req(window.DB.api + '/doctors?id=eq.' + id).then(r => r?.[0]);
  }

  function createDoctor(d) { return t().insert(d); }
  function updateDoctor(id, d) { return t().update(id, d); }
  function deleteDoctor(id) { return t().remove(id); }

  return { getDoctors, getDoctor, createDoctor, updateDoctor, deleteDoctor };
})();
