// ============================================================
// HEALTH - Service Documents médicaux
// ============================================================

window.Services = window.Services || {};

window.Services.records = (function() {
  const t = () => window.DB.table('medical_records');

  function getRecords(patientId) {
    if (patientId) {
      return window.DB.req(window.DB.api + '/medical_records?patientId=eq.' + patientId + '&order=date.desc') || [];
    }
    return window.DB.req(window.DB.api + '/medical_records?order=date.desc') || [];
  }

  function createRecord(d) { return t().insert(d); }
  function deleteRecord(id) { return t().remove(id); }

  // Analyse IA d'un document (sauvegarde le résultat dans analyse_resultat)
  async function analyzeRecord(id) {
    const rows = await getRecords();
    const row = rows.find(x => x.id === id);
    if (!row) throw new window.Errors.AppError('Document non trouvé', window.Errors.CODES.NOT_FOUND);
    const analyse = await window.Services.ai.analyzeDocument(row.type, row.description);
    await t().update(id, { analyse_resultat: JSON.stringify(analyse) });
    return { id, analyse };
  }

  async function getAnalyses() {
    const rows = await window.DB.req(window.DB.api + '/medical_records?not.analyse_resultat.is.null&order=date.desc') || [];
    return rows.map(r => Object.assign({}, r, {
      analyse_resultat: r.analyse_resultat ? JSON.parse(r.analyse_resultat) : null,
    }));
  }

  return { getRecords, createRecord, deleteRecord, analyzeRecord, getAnalyses };
})();
