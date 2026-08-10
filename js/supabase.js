// ============================================================
// HEALTH - Client Supabase officiel (@supabase/supabase-js v2)
// ============================================================

window.SB = (function() {
  let _client = null;

  function get() {
    if (_client) return _client;
    if (typeof supabase === 'undefined') {
      throw new Error('SDK Supabase manquant — vérifiez le CDN dans index.html');
    }
    _client = supabase.createClient(
      window.CONFIG.SUPABASE_URL,
      window.CONFIG.SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
    return _client;
  }

  return { get };
})();
