// ============================================================
// HEALTH - Gestion d'erreurs
// ============================================================

window.Errors = (function() {
  const CODES = {
    VALIDATION: 'VALIDATION',
    NOT_FOUND: 'NOT_FOUND',
    NETWORK: 'NETWORK',
    AUTH: 'AUTH',
    PERMISSION: 'PERMISSION',
    UNKNOWN: 'UNKNOWN',
  };

  class AppError extends Error {
    constructor(message, code) {
      super(message);
      this.name = 'AppError';
      this.code = code || CODES.UNKNOWN;
    }
  }

  const MESSAGES = {
    [CODES.VALIDATION]: 'Veuillez remplir tous les champs obligatoires',
    [CODES.NOT_FOUND]: 'Élément introuvable',
    [CODES.NETWORK]: 'Impossible de se connecter au serveur. Vérifiez votre connexion.',
    [CODES.AUTH]: 'Session expirée. Veuillez vous reconnecter.',
    [CODES.PERMISSION]: 'Vous n\'avez pas les droits pour cette action',
    [CODES.UNKNOWN]: 'Une erreur inattendue s\'est produite',
  };

  function classify(err) {
    if (err instanceof AppError) return err;
    if (!navigator.onLine) return new AppError(MESSAGES.NETWORK, CODES.NETWORK);
    const msg = err.message || '';
    if (/401|expir|token/i.test(msg)) return new AppError(MESSAGES.AUTH, CODES.AUTH);
    if (/403|row-level security|policy/i.test(msg)) return new AppError(MESSAGES.PERMISSION, CODES.PERMISSION);
    return new AppError(msg || MESSAGES.UNKNOWN, CODES.UNKNOWN);
  }

  // Affiche un toast adapté au type d'erreur
  function handleError(err) {
    const e = classify(err);
    const msg = e.code === CODES.UNKNOWN ? MESSAGES[CODES.UNKNOWN] + (e.message ? ' (' + e.message + ')' : '') : e.message;
    window.UI.toast.show(msg, 'error');
    if (e.code === CODES.AUTH && window.Auth) window.Auth.forceLogin();
    return e;
  }

  return { AppError, CODES, classify, handleError, MESSAGES };
})();
