// ============================================================
// HEALTH - Authentification (SDK officiel @supabase/supabase-js)
// ============================================================

window.Auth = (function() {
  // Clés legacy (ancien flux REST) — nettoyées au restore
  const LS_TOKEN = 'sb_token';
  const LS_USER = 'sb_user';

  let _session = null; // { token, user }

  function sb() { return window.SB.get(); }

  function _applySession(session) {
    _session = session ? { token: session.access_token, user: session.user } : null;
    window.DB.setToken(session ? session.access_token : null);
  }

  async function restore() {
    try { localStorage.removeItem(LS_TOKEN); localStorage.removeItem(LS_USER); } catch (e) {}
    try {
      const { data } = await sb().auth.getSession();
      _applySession(data.session);
    } catch (e) {
      _applySession(null);
    }
    // Maintient le token REST (db.js) synchronisé (refresh automatique du SDK)
    sb().auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'INITIAL_SESSION') {
        _applySession(session);
      } else if (event === 'SIGNED_OUT') {
        _applySession(null);
      }
    });
    return isAuthenticated();
  }

  function isAuthenticated() { return !!_session?.token; }
  function getUser() { return _session?.user || null; }

  async function signIn(email, password) {
    const { data, error } = await sb().auth.signInWithPassword({ email, password });
    if (error) throw new window.Errors.AppError(error.message, window.Errors.CODES.AUTH);
    _applySession(data.session);
    return data;
  }

  async function signUp(email, password) {
    const { data, error } = await sb().auth.signUp({ email, password });
    if (error) throw new window.Errors.AppError(error.message, window.Errors.CODES.AUTH);
    if (data.session) _applySession(data.session);
    return data;
  }

  async function signOut() {
    try { await sb().auth.signOut(); } catch (e) { /* ignore */ }
    _applySession(null);
  }

  // Affiche l'écran de connexion (ou redirige vers la page demandée)
  function guard() {
    if (isAuthenticated()) { if (window.Router) window.Router.showApp(); return; }
    window.Router.hideApp();
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
      <div class="auth-screen" data-auth-theme="2">
        <div class="auth-bg theme-ecg" aria-hidden="true">
          <div class="auth-ecg-wrap">
            <svg class="auth-ecg-line" viewBox="0 0 1440 120" preserveAspectRatio="none">
              <g class="auth-ecg-beat">
                <polyline points="0,72 110,72 140,60 165,72 195,72 207,10 219,72 233,72 240,80 247,72 290,72 318,54 346,72 720,72"/>
                <polyline points="720,72 830,72 860,60 885,72 915,72 927,10 939,72 953,72 960,80 967,72 1010,72 1038,54 1066,72 1440,72"/>
              </g>
            </svg>
            <span class="auth-ecg-dot"></span>
          </div>
        </div>
        <div class="auth-bg theme-radar" aria-hidden="true">
          <span class="auth-pulse-ring r1"></span><span class="auth-pulse-ring r2"></span><span class="auth-pulse-ring r3"></span><span class="auth-pulse-ring r4"></span>
        </div>
        <div class="auth-bg theme-aurora" aria-hidden="true">
          <span class="auth-aurora-blob b1"></span><span class="auth-aurora-blob b2"></span><span class="auth-aurora-blob b3"></span>
          <span class="auth-bubble"></span><span class="auth-bubble"></span><span class="auth-bubble"></span><span class="auth-bubble"></span><span class="auth-bubble"></span>
        </div>
        <div class="auth-bg theme-network" aria-hidden="true">
          <svg class="auth-network" viewBox="0 0 1440 900" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <g class="auth-network-lines" stroke="rgba(5,96,227,.18)" stroke-width="1.5" fill="none">
              <path d="M180,150 L360,320 L240,560"/><path d="M360,320 L720,200 L900,420"/><path d="M240,560 L720,200 L620,760"/><path d="M900,420 L1120,640 L1380,300"/><path d="M720,200 L980,140"/><path d="M620,760 L900,420 L1180,820"/><path d="M980,140 L1380,300"/><path d="M180,150 L520,90"/><path d="M520,90 L720,200"/><path d="M1180,820 L1380,300"/><path d="M1120,640 L1180,820"/><path d="M1380,300 L1420,700"/><path d="M1420,700 L1120,640"/>
            </g>
            <g class="auth-network-nodes">
              <circle cx="180" cy="150" r="4"/><circle cx="360" cy="320" r="4"/><circle cx="240" cy="560" r="4"/><circle cx="720" cy="200" r="4"/><circle cx="900" cy="420" r="4"/><circle cx="620" cy="760" r="4"/><circle cx="1120" cy="640" r="4"/><circle cx="1380" cy="300" r="4"/><circle cx="520" cy="90" r="3"/><circle cx="980" cy="140" r="3"/><circle cx="1180" cy="820" r="3"/><circle cx="1420" cy="700" r="3"/>
            </g>
          </svg>
        </div>
        <div class="auth-bg theme-breathe" aria-hidden="true">
          <span class="auth-breathe-ring r1"></span><span class="auth-breathe-ring r2"></span><span class="auth-breathe-ring r3"></span>
        </div>
        <div class="auth-bg theme-stars" aria-hidden="true">
          <span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span><span class="auth-star"></span>
        </div>
        <div class="auth-bg theme-waves" aria-hidden="true">
          <svg class="auth-wave" viewBox="0 0 2880 320" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
            <g class="auth-wave-group g1">
              <path class="auth-wave-path w1" d="M0,170 C160,90 320,250 480,170 C640,90 800,250 960,170 C1120,90 1280,250 1440,170 L1440,320 L0,320 Z"/>
              <path class="auth-wave-path w1" d="M1440,170 C1600,90 1760,250 1920,170 C2080,90 2240,250 2400,170 C2560,90 2720,250 2880,170 L2880,320 L1440,320 Z"/>
            </g>
            <g class="auth-wave-group g2">
              <path class="auth-wave-path w2" d="M0,210 C160,130 320,290 480,210 C640,130 800,290 960,210 C1120,130 1280,290 1440,210 L1440,320 L0,320 Z"/>
              <path class="auth-wave-path w2" d="M1440,210 C1600,130 1760,290 1920,210 C2080,130 2240,290 2400,210 C2560,130 2720,290 2880,210 L2880,320 L1440,320 Z"/>
            </g>
          </svg>
        </div>
        <div class="auth-card">
          <div class="auth-logo">
            <svg class="auth-logo-svg logo-heart" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M50 88 C18 62 6 40 6 26 C6 14 15 6 26 6 C35 6 44 12 50 20 C56 12 65 6 74 6 C85 6 94 14 94 26 C94 40 82 62 50 88 Z" fill="#fff"/><path class="auth-heart-pulse" d="M14 50 L30 50 L34 50 L40 34 L46 50 L50 50 L54 42 L58 50 L64 50 L68 50 L74 34 L80 50 L86 50" fill="none" stroke="#4ECCEC" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <svg class="auth-logo-svg logo-steth" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M50 73 L50 56"/><path d="M50 56 C48 48 42 46 38 40"/><path d="M50 56 C52 48 58 46 62 40"/><path d="M38 40 L35 26"/><path d="M62 40 L65 26"/><circle cx="50" cy="84" r="11"/><circle cx="35" cy="24" r="4"/><circle cx="65" cy="24" r="4"/></g><circle cx="50" cy="84" r="5" fill="#4ECCEC" stroke="none"/></svg>
            <svg class="auth-logo-svg logo-monogram" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M28 20 L28 80"/><path d="M72 20 L72 80"/></g><polyline class="auth-mono-pulse" points="28,50 34,50 37,50 40,38 43,50 46,50 50,50 53,44 56,50 60,50 63,50 66,38 69,50 72,50" fill="none" stroke="#4ECCEC" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <svg class="auth-logo-svg logo-cross" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M35 18 h30 v17 h17 v30 h-17 v17 h-30 v-17 h-17 v-30 h17 Z" fill="#fff"/></svg>
            <svg class="auth-logo-svg logo-caduceus" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M50 14 L50 88"/><path d="M30 22 C22 18 22 12 30 10"/><path d="M70 22 C78 18 78 12 70 10"/><path d="M50 22 C40 28 60 34 50 40 C40 46 60 52 50 58 C40 64 60 70 50 76"/></g></svg>
            <svg class="auth-logo-svg logo-ringpulse" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="#fff" stroke-width="7"/><polyline class="auth-ring-pulse" points="20,50 34,50 38,50 44,36 50,50 56,50 62,50 66,36 72,50 80,50" fill="none" stroke="#4ECCEC" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>
            <svg class="auth-logo-svg logo-heartbeat" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M50 88 C18 62 6 40 6 26 C6 14 15 6 26 6 C35 6 44 12 50 20 C56 12 65 6 74 6 C85 6 94 14 94 26 C94 40 82 62 50 88 Z" fill="#fff"/></svg>
          </div>
          <h1 class="auth-title">Health</h1>
          <p class="auth-sub">Cabinet médical — accès sécurisé</p>
          <div class="form-group">
            <label>Email</label>
            <div class="auth-field">
              <svg class="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
              <input id="authEmail" type="email" placeholder="medecin@cabinet.com" autocomplete="email">
            </div>
          </div>
          <div class="form-group">
            <label>Mot de passe</label>
            <div class="auth-field">
              <svg class="auth-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
              <input id="authPassword" type="password" placeholder="••••••••" autocomplete="current-password">
            </div>
          </div>
          <button class="btn btn-primary auth-btn" onclick="authLogin()">Se connecter</button>
          <button class="btn-link" onclick="toggleAuthMode()">Pas de compte ? S'inscrire</button>
          <div id="authError"></div>
          <div class="auth-theme-switch" role="group" aria-label="Choisir le thème de la page de connexion">
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="1" title="Thème 1 — Ligne de pouls + cœur" aria-label="Thème 1 : ligne de pouls et cœur" onclick="setLoginTheme(1)"><svg viewBox="0 0 16 16" aria-hidden="true"><path fill="#4ECCEC" d="M8 13.5C3.6 10.2 2.5 7.6 2.5 5.9 2.5 4.3 3.6 3 5 3c1.3 0 2.2.8 3 1.9C8.8 3.8 9.7 3 11 3c1.4 0 2.5 1.3 2.5 2.9 0 1.7-1.1 4.3-5.5 7.6z"/></svg></button>
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="2" title="Thème 2 — Ondes de battement + stéthoscope" aria-label="Thème 2 : ondes de battement et stéthoscope" onclick="setLoginTheme(2)"><svg viewBox="0 0 16 16" fill="none" stroke="#0560E3" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 11.8V9"/><path d="M8 9c-.5-1-1.6-1.3-2.1-2.3L5.5 4.4"/><path d="M8 9c.5-1 1.6-1.3 2.1-2.3l.4-2.3"/><circle cx="8" cy="13.3" r="1.9"/></svg></button>
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="3" title="Thème 3 — Aurore + monogramme" aria-label="Thème 3 : aurore et monogramme" onclick="setLoginTheme(3)"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path stroke="#0560E3" stroke-width="1.7" stroke-linecap="round" d="M4.2 3v10"/><path stroke="#0560E3" stroke-width="1.7" stroke-linecap="round" d="M11.8 3v10"/><path stroke="#23E294" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" d="M4.2 8h1.2l.6-1.4.9 2.6.9-2.2.6 1h3.4"/></svg></button>
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="4" title="Thème 4 — Réseau de points + croix médicale" aria-label="Thème 4 : réseau et croix médicale" onclick="setLoginTheme(4)"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path stroke="#0560E3" stroke-width="1.9" stroke-linecap="round" d="M8 3v10M3 8h10"/></svg></button>
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="5" title="Thème 5 — Respiration + caducée" aria-label="Thème 5 : respiration et caducée" onclick="setLoginTheme(5)"><svg viewBox="0 0 16 16" fill="none" stroke="#23E294" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v12"/><path d="M8 4.2c-2 .4-2 2.2 0 2.6 2 .4 2 2.2 0 2.6-2 .4-2 2.2 0 2.6"/></svg></button>
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="6" title="Thème 6 — Poussière d'étoiles + pouls en cercle" aria-label="Thème 6 : étoiles et pouls en cercle" onclick="setLoginTheme(6)"><svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="#4ECCEC" stroke-width="1.6"/><path stroke="#0560E3" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" d="M3 8h1.6l.6-1.1.9 2.2.8-2 .5 1H13"/></svg></button>
            <button type="button" class="auth-theme-btn" data-auth-theme-btn="7" title="Thème 7 — Vagues aquatiques + cœur battant" aria-label="Thème 7 : vagues et cœur battant" onclick="setLoginTheme(7)"><svg viewBox="0 0 16 16" fill="none" stroke="#0560E3" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M0 6 C2.5 3.5 5 3.5 7.5 6 C10 8.5 12.5 8.5 15 6"/><path d="M0 10.5 C2.5 8 5 8 7.5 10.5 C10 13 12.5 13 15 10.5" opacity=".5"/></svg></button>
          </div>
        </div>
      </div>
    `;
    window.__authMode = 'login';
    _applyLoginTheme();
  }

  const AUTH_THEMES = ['1', '2', '3', '4', '5', '6', '7'];
  function _applyLoginTheme(theme) {
    const screen = document.querySelector('.auth-screen');
    if (!screen) return;
    const value = theme || localStorage.getItem('sb_login_theme') || '2';
    const finalTheme = AUTH_THEMES.indexOf(value) !== -1 ? value : '2';
    screen.setAttribute('data-auth-theme', finalTheme);
    screen.querySelectorAll('.auth-theme-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.getAttribute('data-auth-theme-btn') === finalTheme);
    });
  }
  function setLoginTheme(n) {
    localStorage.setItem('sb_login_theme', String(n));
    _applyLoginTheme(String(n));
  }

  async function authLogin() {
    const email = document.getElementById('authEmail').value.trim();
    const password = document.getElementById('authPassword').value;
    const errBox = document.getElementById('authError');
    if (!email || !password) { errBox.textContent = 'Email et mot de passe requis'; return; }
    errBox.textContent = 'Connexion...';
    try {
      if (window.__authMode === 'signup') {
        const res = await signUp(email, password);
        if (!res?.session) {
          errBox.textContent = 'Compte créé. Vérifie ta boîte mail puis connecte-toi.';
          window.__authMode = 'login';
          _setAuthModeLabels();
          return;
        }
      } else {
        await signIn(email, password);
      }
      location.hash = '#/dashboard';
      location.reload();
    } catch (e) {
      errBox.textContent = e.message || 'Erreur de connexion';
    }
  }

  function _setAuthModeLabels() {
    const btn = document.querySelector('.auth-card .btn-primary');
    const link = document.querySelector('.auth-card .btn-link');
    if (btn) btn.textContent = window.__authMode === 'login' ? 'Se connecter' : 'Créer le compte';
    if (link) link.textContent = window.__authMode === 'login' ? 'Pas de compte ? S\'inscrire' : 'Déjà un compte ? Se connecter';
  }

  function toggleAuthMode() {
    window.__authMode = window.__authMode === 'login' ? 'signup' : 'login';
    _setAuthModeLabels();
  }

  // Force l'affichage du login (session invalide/expirée)
  async function forceLogin() {
    try { await sb().auth.signOut(); } catch (e) { /* ignore */ }
    _applySession(null);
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
  window.setLoginTheme = setLoginTheme;

  return { restore, isAuthenticated, getUser, signIn, signUp, signOut, guard, forceLogin, authLogin, authLogout };
})();
