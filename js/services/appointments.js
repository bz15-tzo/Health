// ============================================================
// HEALTH - Service Rendez-vous
// ============================================================

window.Services = window.Services || {};

window.Services.appointments = (function() {
  const t = () => window.DB.table('appointments');

  async function getAppointments(filters) {
    let url = window.DB.api + '/appointments?select=*,patients(firstName,lastName),doctors(firstName,lastName,specialite)&order=date.desc,time.asc';
    if (filters?.date) url += '&date=eq.' + filters.date;
    if (filters?.doctorId) url += '&doctorId=eq.' + filters.doctorId;
    if (filters?.status) url += '&status=eq.' + filters.status;
    const rows = await window.DB.req(url) || [];
    return rows.map(a => ({
      ...a,
      pFirstName: a.patients?.firstName || '',
      pLastName: a.patients?.lastName || '',
      dFirstName: a.doctors?.firstName || '',
      dLastName: a.doctors?.lastName || '',
      specialite: a.doctors?.specialite || '',
    }));
  }

  async function getAppointment(id) {
    const rows = await window.DB.req(window.DB.api + '/appointments?id=eq.' + id + '&select=*,patients(firstName,lastName),doctors(firstName,lastName,specialite)');
    const a = rows?.[0];
    if (a) {
      a.pFirstName = a.patients?.firstName;
      a.pLastName = a.patients?.lastName;
      a.dFirstName = a.doctors?.firstName;
      a.dLastName = a.doctors?.lastName;
    }
    return a;
  }

  function createAppointment(d) { return t().insert(d); }
  function updateAppointment(id, d) { return t().update(id, d); }
  function updateAppointmentStatus(id, status) { return t().update(id, { status }); }
  function deleteAppointment(id) { return t().remove(id); }

  return { getAppointments, getAppointment, createAppointment, updateAppointment, updateAppointmentStatus, deleteAppointment };
})();
