// ============================================================
// HEALTH - Service Statistiques
// ============================================================

window.Services = window.Services || {};

window.Services.stats = (function() {
  async function getStats() {
    const todayStr = window.Utils.today();
    const api = window.DB.api;
    const [patients, doctors, appsToday, consults, pending, billsPay, unpaid, todayApps, recentPats] = await Promise.all([
      window.DB.req(api + '/patients?select=id'),
      window.DB.req(api + '/doctors?select=id'),
      window.DB.req(api + '/appointments?select=id&date=eq.' + todayStr),
      window.DB.req(api + '/consultations?select=id'),
      window.DB.req(api + '/appointments?select=id&status=eq.programme'),
      window.DB.req(api + '/billing?select=montantPaye'),
      window.DB.req(api + '/billing?select=id&status=eq.impaye'),
      window.DB.req(api + '/appointments?select=*,patients(firstName,lastName),doctors(firstName,lastName)&date=eq.' + todayStr + '&order=time.asc'),
      window.DB.req(api + '/patients?order=createdAt.desc&limit=5'),
    ]).catch(() => [[], [], [], [], [], [], [], [], []]);

    return {
      totalPatients: patients?.length || 0,
      totalDoctors: doctors?.length || 0,
      todayAppointments: appsToday?.length || 0,
      totalConsultations: consults?.length || 0,
      pendingAppointments: pending?.length || 0,
      totalRevenue: (billsPay || []).reduce((s, b) => s + (b.montantPaye || 0), 0),
      unpaidBills: unpaid?.length || 0,
      appointmentsToday: (todayApps || []).map(a => ({
        ...a,
        pFirstName: a.patients?.firstName || '',
        pLastName: a.patients?.lastName || '',
        dFirstName: a.doctors?.firstName || '',
        dLastName: a.doctors?.lastName || '',
      })),
      recentPatients: recentPats || [],
    };
  }

  // Revenus encaissés par mois (6 derniers mois)
  async function getMonthlyRevenue() {
    const api = window.DB.api;
    const rows = await window.DB.req(api + '/billing?select=date,montantPaye') || [];
    const byMonth = {};
    rows.forEach(b => {
      const m = (b.date || '').slice(0, 7); // YYYY-MM
      if (m) byMonth[m] = (byMonth[m] || 0) + (b.montantPaye || 0);
    });
    const months = Object.keys(byMonth).sort().slice(-6);
    const max = months.reduce((mx, m) => Math.max(mx, byMonth[m]), 1);
    return months.map(m => {
      const value = byMonth[m];
      const label = m.slice(5) + '/' + m.slice(2, 4);
      return { month: m, label, value, pct: Math.max(4, Math.round((value / max) * 100)) };
    });
  }

  return { getStats, getMonthlyRevenue };
})();
