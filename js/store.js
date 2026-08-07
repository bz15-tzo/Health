// ============================================================
// HEALTH - État centralisé (Store + Observer)
// ============================================================

window.Store = (function() {
  const state = {
    currentPage: 'dashboard',
    patients: [],
    doctors: [],
    appointments: [],
    consultations: [],
    bills: [],
    records: [],
    analyses: [],
    filters: { appointment: {}, bill: {}, patient: {} },
    user: null,
  };

  const listeners = {};

  function get(key) { return state[key]; }
  function set(key, value) {
    state[key] = value;
    emit(key);
  }
  function on(key, fn) {
    (listeners[key] = listeners[key] || []).push(fn);
  }
  function emit(key) {
    (listeners[key] || []).forEach(fn => fn(state[key]));
  }
  function reset() {
    Object.keys(state).forEach(k => {
      if (k === 'filters') state[k] = { appointment: {}, bill: {}, patient: {} };
      else state[k] = k === 'currentPage' ? 'dashboard' : (Array.isArray(state[k]) ? [] : null);
    });
  }

  return { get, set, on, emit, reset, state };
})();
