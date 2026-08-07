// ============================================================
// HEALTH - Validateurs d'entrées
// ============================================================

window.Validators = (function() {
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[+0-9 ()-]{8,20}$/;

  function validateRequired(value) {
    return value != null && String(value).trim() !== '';
  }

  function validateEmail(email) {
    if (!email) return true; // optionnel
    return EMAIL_RE.test(email.trim());
  }

  function validatePhone(phone) {
    if (!phone) return true; // optionnel
    return PHONE_RE.test(phone.trim());
  }

  function validateDate(date) {
    if (!date) return true; // optionnel
    return /^\d{4}-\d{2}-\d{2}$/.test(date);
  }

  function validateNumber(value, min) {
    if (value === '' || value == null) return false;
    const n = parseFloat(value);
    return !isNaN(n) && (min == null || n >= min);
  }

  function validatePassword(pw) {
    return typeof pw === 'string' && pw.length >= 6;
  }

  // Règle une règle par champ :
  // rules = { fieldName: { label, required?, email?, phone?, number?, min?, date? } }
  // Retourne { valid, errors: { fieldName: message } }
  function validateForm(values, rules) {
    const errors = {};
    let valid = true;
    Object.keys(rules).forEach(field => {
      const r = rules[field];
      const v = values[field];
      const label = r.label || field;
      if (r.required && !validateRequired(v)) {
        errors[field] = label + ' est requis';
        valid = false;
      } else if (r.email && v && !validateEmail(v)) {
        errors[field] = 'Email invalide';
        valid = false;
      } else if (r.phone && v && !validatePhone(v)) {
        errors[field] = 'Téléphone invalide';
        valid = false;
      } else if (r.date && v && !validateDate(v)) {
        errors[field] = 'Date invalide';
        valid = false;
      } else if (r.number && !validateNumber(v, r.min)) {
        errors[field] = (r.min != null ? 'Doit être ≥ ' + r.min : 'Nombre requis');
        valid = false;
      }
    });
    return { valid, errors };
  }

  return { validateRequired, validateEmail, validatePhone, validateDate, validateNumber, validatePassword, validateForm };
})();
