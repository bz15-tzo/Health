// ============================================================
// HEALTH - Service IA (OpenAI, configurable)
// ============================================================

window.Services = window.Services || {};

window.Services.ai = (function() {
  const CFG = window.CONFIG.AI;
  const LS_KEY = 'ai_key';
  const LS_URL = 'ai_url';
  const LS_MODEL = 'ai_model';
  const LS_PROXY = 'ai_proxy';

  let _key = localStorage.getItem(LS_KEY) || '';
  let _url = localStorage.getItem(LS_URL) || CFG.DEFAULT_URL;
  let _model = localStorage.getItem(LS_MODEL) || CFG.DEFAULT_MODEL;
  let _proxy = localStorage.getItem(LS_PROXY) || (location.protocol === 'file:' ? CFG.CORS_PROXY : '');

  function getKey() { return _key; }
  function setKey(k) { _key = k; localStorage.setItem(LS_KEY, k); }
  function getUrl() { return _url; }
  function setUrl(u) { _url = u; localStorage.setItem(LS_URL, u); }
  function getModel() { return _model; }
  function setModel(m) { _model = m; localStorage.setItem(LS_MODEL, m); }
  function getProxy() { return _proxy; }
  function setProxy(p) { _proxy = p; localStorage.setItem(LS_PROXY, p); }

  async function _call(messages, opts) {
    if (!_key) throw new window.Errors.AppError('Clé API OpenAI non configurée. Allez dans ⚙️ Configuration IA', window.Errors.CODES.VALIDATION);
    const url = _proxy ? _proxy + _url : _url;
    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Authorization': 'Bearer ' + _key, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: opts?.model || _model,
          messages,
          temperature: opts?.temp ?? 0.3,
          max_tokens: opts?.maxTokens || 1024,
        }),
      });
    } catch (e) {
      throw new window.Errors.AppError('Impossible de joindre l\'API IA (CORS/réseau). Utilisez un serveur local (npx serve .) ou vérifiez la config.', window.Errors.CODES.NETWORK);
    }
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new window.Errors.AppError(err.error?.message || 'Erreur API IA (' + res.status + ')', window.Errors.CODES.UNKNOWN);
    }
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new window.Errors.AppError('Réponse API vide. Vérifiez le modèle (' + _model + ')', window.Errors.CODES.UNKNOWN);
    return content;
  }

  async function analyzeDocument(type, description) {
    const prompt = [
      { role: 'system', content: 'Tu es un assistant médical. Analyse le document suivant et réponds en JSON strict : { "resume": "...", "motsCles": ["..."], "recommandations": ["..."] }. Sois précis et professionnel.' },
      { role: 'user', content: 'Type: ' + type + '\nDescription: ' + (description || 'Non spécifié') },
    ];
    const text = await _call(prompt, { temp: 0.2, maxTokens: 800 });
    try {
      return JSON.parse(text.replace(/```json|```/g, '').trim());
    } catch (e) {
      return { resume: text.slice(0, 200), motsCles: [], recommandations: ['Revoir le document'] };
    }
  }

  async function chat(messages) {
    const systemMsg = { role: 'system', content: 'Tu es un assistant médical expert. Réponds en français de manière claire et professionnelle. Tu aides un médecin dans son cabinet. Sois concis (max 150 mots).' };
    return _call([systemMsg].concat(messages.slice(-10)), { temp: 0.5, maxTokens: 1024 });
  }

  return { getKey, setKey, getUrl, setUrl, getModel, setModel, getProxy, setProxy, analyzeDocument, chat };
})();
