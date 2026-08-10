// ============================================================
// HEALTH - Page Tableau de bord
// ============================================================

window.Pages = window.Pages || {};

window.Pages.dashboard = (function() {
  const esc = window.Utils.esc;
  const formatMoney = window.Utils.formatMoney;

  async function render() {
    const main = document.getElementById('mainContent');
    try {
      const [stats, revenue] = await Promise.all([
        window.Services.stats.getStats(),
        window.Services.stats.getMonthlyRevenue(),
      ]);
      main.innerHTML = `
        <div class="page-header"><div class="page-title"><h1>Tableau de bord</h1><p>Aperçu de votre cabinet</p></div></div>
        <div class="stats-grid">
          <div class="stat-card blue"><div class="stat-icon">${window.UI.icon('users', 20)}</div><div class="stat-num">${stats.totalPatients}</div><div class="stat-label">Patients</div></div>
          <div class="stat-card green"><div class="stat-icon">${window.UI.icon('stethoscope', 20)}</div><div class="stat-num">${stats.totalDoctors}</div><div class="stat-label">Médecins</div></div>
          <div class="stat-card orange"><div class="stat-icon">${window.UI.icon('calendar', 20)}</div><div class="stat-num">${stats.todayAppointments}</div><div class="stat-label">RDV Aujourd'hui</div></div>
          <div class="stat-card purple"><div class="stat-icon">${window.UI.icon('clipboard', 20)}</div><div class="stat-num">${stats.totalConsultations}</div><div class="stat-label">Consultations</div></div>
          <div class="stat-card teal"><div class="stat-icon">${window.UI.icon('wallet', 20)}</div><div class="stat-num">${formatMoney(stats.totalRevenue)}</div><div class="stat-label">Revenus</div></div>
          <div class="stat-card red"><div class="stat-icon">${window.UI.icon('alert', 20)}</div><div class="stat-num">${stats.unpaidBills}</div><div class="stat-label">Impayés</div></div>
        </div>
        <div class="dashboard-grid">
          <div class="card"><div class="card-header"><h3><span class="card-icon blue">${window.UI.icon('calendar', 16)}</span> RDV Aujourd'hui</h3></div>
            <div class="card-body">${stats.appointmentsToday.length === 0 ? '<p class="text-muted">Aucun rendez-vous aujourd\'hui</p>' :
              stats.appointmentsToday.map(a => `<div class="appointment-item ${a.status}">
                <span class="app-time">${a.time || '--:--'}</span>
                <span class="app-patient">${esc(a.pFirstName)} ${esc(a.pLastName)}</span>
                <span class="app-doctor">Dr. ${esc(a.dLastName)}</span>
                <span class="badge ${esc(a.status)}">${esc(a.status)}</span>
              </div>`).join('')}</div>
          </div>
          <div class="card"><div class="card-header"><h3><span class="card-icon teal">${window.UI.icon('activity', 16)}</span> Revenus — 6 derniers mois</h3></div>
            <div class="card-body">${revenue.length === 0 ? '<p class="text-muted">Aucune facturation pour le moment</p>' :
              `<div class="bar-chart">${revenue.map(r => `
                <div class="bar-col">
                  <div class="bar-track"><div class="bar" style="height:${r.pct}%" title="${r.label} : ${formatMoney(r.value)}"></div></div>
                  <span class="bar-total">${r.label}</span>
                </div>`).join('')}</div>`}
            </div>
          </div>
        </div>
        <div class="card mt-4"><div class="card-header"><h3><span class="card-icon purple">${window.UI.icon('users', 16)}</span> Derniers Patients</h3></div>
          <div class="card-body">${stats.recentPatients.length === 0 ? '<p class="text-muted">Aucun patient</p>' :
            stats.recentPatients.map(p => `<div class="patient-mini" onclick="navigate('patients')">
              <span>${esc(p.firstName)} ${esc(p.lastName)}</span><small>${esc(p.dateNaissance || '')}</small>
            </div>`).join('')}</div>
        </div>`;
    } catch (e) {
      window.Errors.handleError(e);
      main.innerHTML = '<div class="error-state">' + window.UI.icon('alert', 20) + ' Erreur de chargement</div>';
    }
  }

  return { render };
})();
