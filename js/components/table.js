// ============================================================
// HEALTH - Composant Table (rendu + pagination)
// ============================================================

window.UI = window.UI || {};

window.UI.table = (function() {
  const esc = window.Utils.esc;

  // columns = [{ label, key, render(row)?, class? }]
  // rows = tableau d'objets
  function render(columns, rows, opts) {
    opts = opts || {};
    const head = '<thead><tr>' + columns.map(c => '<th>' + c.label + '</th>').join('') + '</tr></thead>';
    const body = rows.length === 0
      ? '<tr><td colspan="' + columns.length + '" class="text-center text-muted">' + (opts.emptyMessage || 'Aucun élément') + '</td></tr>'
      : rows.map(r => '<tr>' + columns.map(c => {
          const val = c.render ? c.render(r) : r[c.key];
          return '<td>' + (val == null ? '-' : val) + '</td>';
        }).join('') + '</tr>').join('');
    return '<div class="table-container"><table class="table">' + head + '<tbody>' + body + '</tbody></table></div>' +
      renderPagination(opts.total || rows.length, opts.page || 1, opts.perPage || window.CONFIG.PAGE_SIZE, opts.onPage);
  }

  // Découpe une liste + rendu des boutons de pagination
  function paginate(rows, page, perPage) {
    perPage = perPage || window.CONFIG.PAGE_SIZE;
    page = page || 1;
    const total = rows.length;
    const pages = Math.max(1, Math.ceil(total / perPage));
    const current = Math.min(page, pages);
    const start = (current - 1) * perPage;
    const items = rows.slice(start, start + perPage);
    return { items, total, pages, current };
  }

  function renderPagination(total, page, perPage, onPage) {
    perPage = perPage || window.CONFIG.PAGE_SIZE;
    const pages = Math.max(1, Math.ceil(total / perPage));
    if (pages <= 1) return '';
    let btns = '';
    for (let i = 1; i <= pages; i++) {
      btns += '<button class="btn-sm ' + (i === page ? 'btn-primary' : 'btn-outline') + '" style="margin:4px 2px" onclick="' + (onPage ? onPage + '(' + i + ')' : '') + '">' + i + '</button>';
    }
    return '<div class="text-center" style="padding:10px">' + btns + '</div>';
  }

  return { render, paginate, renderPagination };
})();
