// ============================================================
// HEALTH - Client Supabase REST (sans CDN)
// ============================================================

window.DB = (function() {
  const URL = window.CONFIG.SUPABASE_URL;
  const KEY = window.CONFIG.SUPABASE_ANON_KEY;
  const API = URL + '/rest/v1';
  const AUTH_API = URL + '/auth/v1';

  let _token = null; // access_token de l'utilisateur connecté

  function getHeaders(extra) {
    return Object.assign({
      'apikey': KEY,
      'Authorization': 'Bearer ' + (_token || KEY),
      'Content-Type': 'application/json',
    }, extra || {});
  }

  async function req(url, opts) {
    const res = await fetch(url, Object.assign({}, opts, { headers: getHeaders(opts?.headers) }));
    if (!res.ok) {
      let txt = '';
      try { txt = (await res.text()).slice(0, 200); } catch (e) {}
      throw new Error(res.status + ' ' + txt);
    }
    if (res.status === 204 || res.headers.get('content-length') === '0') return null;
    return res.json();
  }

  // Associe automatiquement les lignes écrites à l'utilisateur connecté
  // (RLS : WITH CHECK user_id = auth.uid()).
  function owned(data) {
    if (!data) return data;
    const user = window.Auth && window.Auth.getUser && window.Auth.getUser();
    if (user && user.id) {
      const d = Object.assign({}, data);
      d.user_id = user.id;
      return d;
    }
    return data;
  }

  function table(name) {
    return {
      get(path, headers) { return req(API + '/' + name + (path || ''), { headers }); },
      select(path) { return req(API + '/' + name + '?select=*' + (path || '')); },
      insert(data, headers) {
        return req(API + '/' + name, { method: 'POST', body: JSON.stringify(owned(data)), headers: Object.assign({ Prefer: 'return=representation' }, headers) });
      },
      update(id, data, headers) {
        return req(API + '/' + name + '?id=eq.' + id, { method: 'PATCH', body: JSON.stringify(owned(data)), headers: Object.assign({ Prefer: 'return=representation' }, headers) }).then(r => r?.[0]);
      },
      updateWhere(q, data, headers) {
        return req(API + '/' + name + q, { method: 'PATCH', body: JSON.stringify(owned(data)), headers: Object.assign({ Prefer: 'return=representation' }, headers) }).then(r => r?.[0]);
      },
      remove(id) { return req(API + '/' + name + '?id=eq.' + id, { method: 'DELETE' }); },
    };
  }

  return {
    url: URL,
    api: API,
    authApi: AUTH_API,
    anonKey: KEY,
    getHeaders,
    req,
    table,
    setToken(t) { _token = t; },
    getToken() { return _token; },
  };
})();
