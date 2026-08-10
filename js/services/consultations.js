// ============================================================
// HEALTH - Service Consultations + Prescriptions
// ============================================================

window.Services = window.Services || {};

window.Services.consultations = (function() {
  const t = () => window.DB.table('consultations');
  const p = () => window.DB.table('prescriptions');

  async function getConsultations(filters) {
    let url = window.DB.api + '/consultations?select=*,patients(firstName,lastName),doctors(firstName,lastName)&order=date.desc';
    if (filters?.patientId) url += '&patientId=eq.' + filters.patientId;
    if (filters?.doctorId) url += '&doctorId=eq.' + filters.doctorId;
    const rows = await window.DB.req(url) || [];
    return rows.map(c => ({
      ...c,
      pFirstName: c.patients?.firstName || '',
      pLastName: c.patients?.lastName || '',
      dFirstName: c.doctors?.firstName || '',
      dLastName: c.doctors?.lastName || '',
    }));
  }

  async function getConsultation(id) {
    const rows = await window.DB.req(window.DB.api + '/consultations?id=eq.' + id + '&select=*,patients(firstName,lastName),doctors(firstName,lastName)');
    const c = rows?.[0];
    if (c) {
      c.pFirstName = c.patients?.firstName;
      c.pLastName = c.patients?.lastName;
      c.dFirstName = c.doctors?.firstName;
      c.dLastName = c.doctors?.lastName;
    }
    const prescs = await getPrescriptions(id);
    return Object.assign({}, c, { prescriptions: prescs });
  }

  function createConsultation(d) { return t().insert(d); }
  function updateConsultation(id, d) { return t().update(id, d); }
  function deleteConsultation(id) { return t().remove(id); }

  function getPrescriptions(consultationId) {
    if (consultationId) {
      return window.DB.req(window.DB.api + '/prescriptions?consultationId=eq.' + consultationId + '&order=createdAt.desc') || [];
    }
    return window.DB.req(window.DB.api + '/prescriptions?order=createdAt.desc') || [];
  }

  function createPrescription(d) { return p().insert(d); }
  function deletePrescription(id) { return p().remove(id); }

  return {
    getConsultations, getConsultation, createConsultation, updateConsultation, deleteConsultation,
    getPrescriptions, createPrescription, deletePrescription,
  };
})();
