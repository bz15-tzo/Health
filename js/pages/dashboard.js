// ============================================================
// HEALTH - Page Tableau de bord
// ============================================================

window.Pages = window.Pages || {};

window.Pages.dashboard = (function() {
  const esc = window.Utils.esc;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const stats = await window.Services.stats.getStats();
      main.innerHTML = `
        <div class="page-header"><h1>Tableau de bord</h1><p>Aperçu de votre cabinet</p></div>
        <div class="stats-grid">
          <div class="stat-card blue"><div class="stat-num">${stats.totalPatients}</div><div class="stat-label">Patients</div></div>
          <div class="stat-card green"><div class="stat-num">${stats.totalDoctors}</div><div class="stat-label">Médecins</div></div>
          <div class="stat-card orange"><div class="stat-num">${stats.todayAppointments}</div><div class="stat-label">RDV Aujourd'hui</div></div>
          <div class="stat-card purple"><div class="stat-num">${stats.totalConsultations}</div><div class="stat-label">Consultations</div></div>
          <div class="stat-card teal"><div class="stat-num">${window.Utils.formatMoney(stats.totalRevenue)}</div><div class="stat-label">Revenus</div></div>
          <div class="stat-card red"><div class="stat-num">${stats.unpaidBills}</div><div class="stat-label">Impayés</div></div>
        </div>
        <div class="dashboard-grid">
          <div class="card"><div class="card-header"><h3>📅 RDV Aujourd'hui</h3></div>
            <div class="card-body">${stats.appointmentsToday.length === 0 ? '<p class="text-muted">Aucun rendez-vous aujourd\'hui</p>' :
              stats.appointmentsToday.map(a => `<div class="appointment-item ${a.status}">
                <span class="app-time">${a.time || '--:--'}</span>
                <span class="app-patient">${esc(a.pFirstName)} ${esc(a.pLastName)}</span>
                <span class="app-doctor">Dr. ${esc(a.dLastName)}</span>
                <span class="badge ${esc(a.status)}">${esc(a.status)}</span>
              </div>`).join('')}</div>
          </div>
          <div class="card"><div class="card-header"><h3>👤 Derniers Patients</h3></div>
            <div class="card-body">${stats.recentPatients.length === 0 ? '<p class="text-muted">Aucun patient</p>' :
              stats.recentPatients.map(p => `<div class="patient-mini" onclick="navigate('patients')">
                <span>${esc(p.firstName)} ${esc(p.lastName)}</span><small>${esc(p.dateNaissance || '')}</small>
              </div>`).join('')}</div>
          </div>
        </div>`;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">❌ Erreur de chargement</div>';
    }
  }

  return { render };
})();
