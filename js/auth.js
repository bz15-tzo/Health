// ============================================================
// HEALTH - Authentification (Supabase)
// ============================================================

window.Auth = (function() {
  const LS_TOKEN = 'sb_token';
  const LS_USER = 'sb_user';

  let _session = null;

  function _save(token, user) {
    _session = { token, user };
    localStorage.setItem(LS_TOKEN, token);
    if (user) localStorage.setItem(LS_USER, JSON.stringify(user));
    window.DB.setToken(token);
  }

  function restore() {
    const token = localStorage.getItem(LS_TOKEN);
    if (token) {
      try { _session = { token, user: JSON.parse(localStorage.getItem(LS_USER) || 'null') }; }
      catch (e) { _session = { token, user: null }; }
      window.DB.setToken(token);
    }
    return !!token;
  }

  function isAuthenticated() { return !!_session?.token; }
  function getUser() { return _session?.user || null; }

  async function _post(path, body) {
    const res = await fetch(window.DB.authApi + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': window.DB.anonKey },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new window.Errors.AppError(err.error_description || err.error || 'Erreur d\'authentification', window.Errors.CODES.AUTH);
    }
    return res.json();
  }

  async function signIn(email, password) {
    const data = await _post('/token?grant_type=password', { email, password });
    _save(data.access_token, data.user);
    return data;
  }

  async function signUp(email, password) {
    const data = await _post('/signup', { email, password });
    _save(data.access_token, data.user);
    return data;
  }

  async function signOut() {
    try {
      await fetch(window.DB.authApi + '/logout', {
        method: 'POST',
        headers: {
          'apikey': window.DB.anonKey,
          'Authorization': 'Bearer ' + (_session?.token || window.DB.anonKey),
        },
      });
    } catch (e) { /* ignore */ }
    _session = null;
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_USER);
    window.DB.setToken(null);
  }

  // Affiche l'écran de connexion (ou redirige vers la page demandée)
  function guard() {
    if (isAuthenticated()) { if (window.Router) window.Router.showApp(); return; }
    window.Router.hideApp();
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
      <div class="auth-screen">
        <div class="auth-card">
          <div class="auth-brand"><div class="brand-icon">❤️</div><span>Health</span></div>
          <h2>Connexion</h2>
          <p class="auth-sub">Cabinet médical — accès sécurisé</p>
          <div class="form-group"><label>Email</label><input id="authEmail" type="email" placeholder="medecin@cabinet.com" autocomplete="email"></div>
          <div class="form-group"><label>Mot de passe</label><input id="authPassword" type="password" placeholder="••••••••" autocomplete="current-password"></div>
          <div class="form-group auth-actions">
            <button class="btn btn-primary" onclick="authLogin()">Se connecter</button>
          </div>
          <div class="form-group"><button class="btn-link" onclick="toggleAuthMode()">Pas de compte ? S'inscrire</button></div>
          <div id="authError"></div>
        </div>
      </div>
    `;
    window.__authMode = 'login';
  }

  async function authLogin() {
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    const errBox = document.getElementById('authError');
    if (!email || !password) { errBox.textContent = 'Email et mot de passe requis'; return; }
    errBox.textContent = 'Connexion...';
    try {
      if (window.__authMode === 'signup') await signUp(email, password);
      else await signIn(email, password);
      location.hash = '#/dashboard';
      location.reload();
    } catch (e) {
      errBox.textContent = e.message || 'Erreur de connexion';
    }
  }

  function toggleAuthMode() {
    window.__authMode = window.__authMode === 'login' ? 'signup' : 'login';
    const btn = document.querySelector('.auth-card .btn-primary');
    const link = document.querySelector('.auth-card .btn-link');
    if (btn) btn.textContent = window.__authMode === 'login' ? 'Se connecter' : 'Créer le compte';
    if (link) link.textContent = window.__authMode === 'login' ? 'Pas de compte ? S\'inscrire' : 'Déjà un compte ? Se connecter';
  }

  // Force l'affichage du login (session invalide/expirée)
  function forceLogin() {
    _session = null;
    localStorage.removeItem(LS_TOKEN);
    localStorage.removeItem(LS_USER);
    window.DB.setToken(null);
    guard();
  }

  async function authLogout() {
    await signOut();
    location.hash = '#/dashboard';
    location.reload();
  }

  window.authLogin = authLogin;
  window.toggleAuthMode = toggleAuthMode;
  window.authLogout = authLogout;

  return { restore, isAuthenticated, getUser, signIn, signUp, signOut, guard, forceLogin, authLogin, authLogout };
})();
