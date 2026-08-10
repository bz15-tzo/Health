// ============================================================
// HEALTH - Composant Assistant IA (chat)
// ============================================================

window.UI = window.UI || {};

window.UI.aiChat = (function() {
  const esc = window.Utils.esc;
  const modal = window.UI.modal;
  const toast = window.UI.toast;

  function show() {
    modal.show(window.UI.icon('message', 16) + ' Assistant IA', `
      <div id="chatMessages" style="max-height:320px;overflow-y:auto;margin-bottom:14px;padding:10px;background:var(--bg);border-radius:10px">
        <div class="chat-msg assistant">Bonjour ! Je suis votre assistant médical. Posez-moi une question sur les diagnostics, traitements ou statistiques.</div>
      </div>
      <div style="display:flex;gap:10px">
        <input id="chatInput" placeholder="Posez votre question..." style="flex:1;padding:11px 14px;border:1.5px solid var(--border);border-radius:var(--radius-xs);font-size:14px;outline:none" onkeypress="if(event.key==='Enter')sendChat()">
        <button class="btn btn-primary" onclick="sendChat()">Envoyer</button>
      </div>
    `);
  }

  async function sendChat() {
    const input = document.getElementById('chatInput');
    const container = document.getElementById('chatMessages');
    if (!input || !container) return;
    const msg = input.value.trim();
    if (!msg) return;

    container.innerHTML += '<div class="chat-msg user">' + esc(msg) + '</div>';
    input.value = '';
    container.innerHTML += '<div class="chat-msg assistant" style="opacity:.6">Réflexion...</div>';
    container.scrollTop = container.scrollHeight;

    try {
      if (!window.Services.ai.getKey()) throw new Error('Clé API non configurée');
      const conv = Array.from(container.querySelectorAll('.chat-msg')).map(el => ({
        role: el.classList.contains('user') ? 'user' : 'assistant',
        content: el.textContent === 'Réflexion...' ? '' : el.textContent,
      })).filter(m => m.content);
      const response = await window.Services.ai.chat(conv);
      const thinking = container.querySelector('.chat-msg:last-child');
      if (thinking && thinking.textContent === 'Réflexion...') thinking.remove();
      container.innerHTML += '<div class="chat-msg assistant">' + esc(response) + '</div>';
      container.scrollTop = container.scrollHeight;
    } catch (e) {
      const thinking = container.querySelector('.chat-msg:last-child');
      if (thinking && thinking.textContent === 'Réflexion...') {
        thinking.textContent = '';
        thinking.innerHTML = '<span class="text-muted">' + window.UI.icon('alert', 14) + ' ' + esc(e.message) + '</span>';
      }
    }
  }

  window.sendChat = sendChat;
  window.showAiChat = show;

  return { show, sendChat };
})();
