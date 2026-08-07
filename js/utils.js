// ============================================================
// HEALTH - Utilitaires
// ============================================================

window.Utils = (function() {
  function esc(s) {
    return s != null ? String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;') : '';
  }

  function today() {
    return new Date().toISOString().slice(0, 10);
  }

  function formatDate(d) {
    if (!d) return '';
    const p = d.split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : d;
  }

  function formatMoney(n) {
    return (parseFloat(n) || 0).toLocaleString('fr-DZ', { maximumFractionDigits: 2 }) + ' DA';
  }

  function debounce(fn, wait) {
    let t;
    return function() {
      const ctx = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), wait || 300);
    };
  }

  function nowLocale() {
    return new Date().toLocaleString('fr-FR');
  }

  return { esc, today, formatDate, formatMoney, debounce, nowLocale };
})();
