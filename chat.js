/* Chat de demonstração da IA da Vértice (VRT-11).
   Origem: projetos/vertice-atendimento/chat-site-demo/widget.html (Atendimento). Cores adaptadas à paleta do site (limão/preto).
   Substitui a bolinha do WhatsApp quando carrega; se o CDN falhar, a bolinha do WhatsApp continua. @n8n/chat fixado em 2.6.4. */
import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat@2.6.4/dist/chat.bundle.es.js';

var CDN = 'https://cdn.jsdelivr.net/npm/@n8n/chat@2.6.4/dist/style.css';
var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CDN; document.head.appendChild(l);
var s = document.createElement('style');
s.textContent = ':root{' +
  '--chat--color-primary:#B8FF3C;--chat--color-primary-shade-50:#9BE01F;--chat--color-primary-shade-100:#9BE01F;' +
  '--chat--color-secondary:#07090A;--chat--color-dark:#07090A;--chat--color-light:#F4F5F2;--chat--color-white:#FFFFFF;' +
  '--chat--font-family:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;' +
  '--chat--toggle--background:#B8FF3C;--chat--toggle--hover--background:#9BE01F;--chat--toggle--color:#07090A;' +
  '--chat--header--background:#07090A;--chat--header--color:#F2F5F3;--chat--header--padding:14px 18px;' +
  '--chat--heading--font-size:1.05rem;--chat--subtitle--font-size:.8rem;--chat--subtitle--line-height:1.3;' +
  '--chat--message--bot--background:#FFFFFF;--chat--message--bot--color:#07090A;--chat--message--bot--border:1px solid #E4E7E2;' +
  '--chat--message--user--background:#B8FF3C;--chat--message--user--color:#07090A;--chat--message--border-radius:16px;' +
  '--chat--message--padding:10px 14px;--chat--message--font-size:15px;--chat--message-line-height:1.45;' +
  '--chat--window--width:372px;--chat--window--height:min(560px,calc(100vh - 120px));--chat--window--border-radius:20px;' +
  '--chat--toggle--size:60px;--chat--body--background:#F4F5F2;--chat--footer--background:#FFFFFF;' +
  '--chat--input--font-size:15px;--chat--input--padding:0 14px;--chat--input--border-radius:14px;' +
  '--chat--textarea--height:50px;--chat--input--send--button--background:#07090A;--chat--input--send--button--color:#B8FF3C}' +
  '.chat-window-toggle{border:3px solid #07090A!important;box-shadow:0 10px 26px -8px rgba(7,9,10,.55)}' +
  '.chat-window .chat-wrapper,.chat-window-wrapper .chat-window{border-radius:20px;overflow:hidden;border:1px solid rgba(7,9,10,.18);box-shadow:0 0 0 1px rgba(255,255,255,.28),0 24px 60px -18px rgba(7,9,10,.45),0 4px 14px rgba(7,9,10,.12)}' +
  '.chat-layout .chat-header{min-height:0;height:auto;gap:2px;padding:14px 18px}' +
  '.chat-layout .chat-header h1{font-size:1.05rem;line-height:1.2;margin:0}' +
  '.chat-layout .chat-header p{font-size:.8rem;line-height:1.3;margin:2px 0 0;opacity:.75}' +
  '.chat-layout .chat-body{scrollbar-width:thin;scrollbar-color:rgba(7,9,10,.25) transparent;padding:16px 14px;background:#F4F5F2}' +
  '.chat-layout .chat-messages-list{padding:0;margin:0}' +
  '.chat-layout .chat-body::-webkit-scrollbar{width:6px}.chat-layout .chat-body::-webkit-scrollbar-thumb{background:rgba(7,9,10,.25);border-radius:6px}' +
  '.chat-layout .chat-message{border-radius:16px;box-shadow:none;margin-bottom:10px;font-size:15px;line-height:1.45}' +
  '.chat-layout .chat-message.chat-message-from-bot{border:1px solid #E4E7E2;border-bottom-left-radius:6px}' +
  '.chat-layout .chat-message.chat-message-from-user{border-bottom-right-radius:6px}' +
  '.chat-layout .chat-message a{color:#07090A;text-decoration:underline;text-underline-offset:2px}' +
  '.chat-layout .chat-footer{border-top:1px solid #E4E7E2;background:#fff;padding:10px 12px}' +
  '.chat-layout .chat-inputs{align-items:center;gap:8px}' +
  '.chat-layout .chat-inputs textarea{height:50px;min-height:50px;max-height:50px;padding:14px 14px;line-height:22px;box-sizing:border-box;border-radius:14px;resize:none;display:block}' +
  '.chat-layout .chat-inputs-controls{display:flex;align-items:center}' +
  '.chat-layout .chat-input-send-button{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;padding:0}' +
  '.chat-layout .vchat-wa{display:block;text-align:center;font:500 12.5px/1 Inter,system-ui,sans-serif;color:#5F6B65;text-decoration:underline;text-underline-offset:2px;padding:8px 0 2px}.chat-layout .vchat-wa:hover{color:#07090A}' +
  '.chat-on .fab{display:none}' +
  '.vchat-dica{position:fixed;right:16px;bottom:88px;z-index:2147482000;display:none;align-items:center;gap:6px;max-width:min(260px,calc(100vw - 32px));' +
  'background:#07090A;color:#F2F5F3;border-radius:16px 16px 4px 16px;padding:10px 8px 10px 14px;font:600 14px/1.3 Inter,system-ui,sans-serif;box-shadow:0 12px 30px -10px rgba(7,9,10,.55);cursor:pointer;border:1px solid rgba(255,255,255,.14)}' +
  '.vchat-dica.on{display:flex;animation:vchat-dica-in .35s ease-out both}' +
  '.vchat-dica button{all:unset;cursor:pointer;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:#9AA59F;font-size:18px;line-height:1;flex:none}' +
  '.vchat-dica button:hover,.vchat-dica button:focus-visible{background:rgba(255,255,255,.14);color:#fff}' +
  '@keyframes vchat-dica-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
  '@media (prefers-reduced-motion:reduce){.vchat-dica.on{animation:none}}';
document.head.appendChild(s);

var h = Number(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hour12: false })) % 24;
var saudacao = h >= 5 && h < 12 ? 'bom dia' : (h >= 12 && h < 18 ? 'boa tarde' : 'boa noite');
try {
  createChat({
    webhookUrl: 'https://diurnaltapir-n8n.cloudfy.live/webhook/a2f37c2f-e265-46bb-9e04-1a56255c0d6b/chat',
    mode: 'window',
    showWelcomeScreen: false,
    loadPreviousSession: false,
    chatInputKey: 'chatInput',
    chatSessionKey: 'sessionId',
    defaultLanguage: 'en',
    initialMessages: [
      'Ei, ' + saudacao + ', tudo bem? Este é um chat de demonstração: é assim que a IA da Vértice conversa com os clientes da sua empresa.',
      'Como posso te ajudar?'
    ],
    i18n: { en: {
      title: 'IA da Vértice', subtitle: 'Chat de demonstração', footer: '', getStarted: 'Começar',
      inputPlaceholder: 'Escreva a sua pergunta', closeButtonTooltip: 'Fechar'
    } }
  });
  document.documentElement.classList.add('chat-on');
  ligar();
} catch (e) { /* sem chat: fica a bolinha do WhatsApp */ }

/* recado acima do botão; erro em português */
function ligar() {
  var CH = 'vchat-dica', fechado = false;
  try { fechado = sessionStorage.getItem(CH) === '1'; } catch (e) {}
  var d = document.createElement('div'); d.className = 'vchat-dica'; d.setAttribute('role', 'note');
  d.innerHTML = '<span>Teste a nossa IA aqui</span><button type="button" aria-label="Fechar o recado">&times;</button>';
  document.body.appendChild(d);
  function aberto() { var w = document.querySelector('.chat-window'); return !!w && getComputedStyle(w).display !== 'none'; }
  function sumir(lembrar) { d.classList.remove('on'); if (lembrar) { try { sessionStorage.setItem(CH, '1'); } catch (e) {} fechado = true; } }
  d.querySelector('button').addEventListener('click', function (ev) { ev.stopPropagation(); sumir(true); });
  d.addEventListener('click', function () { sumir(true); var t = document.querySelector('.chat-window-toggle'); if (t) t.click(); });
  if (!fechado) setTimeout(function () { if (!fechado && !aberto()) d.classList.add('on'); }, 3500);
  document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('.chat-window-toggle')) sumir(true); }, true);
  var MSG = 'Não consegui responder agora. <a href="https://wa.me/5527996304297" target="_blank" rel="noopener">Fale com a gente no WhatsApp</a>.';
  new MutationObserver(function () {
    var f = document.querySelector('.chat-layout .chat-footer');
    if (f && !f.querySelector('.vchat-wa')) { var a = document.createElement('a'); a.className = 'vchat-wa'; a.href = 'https://wa.me/5527996304297'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'ou fale no WhatsApp'; f.appendChild(a); }
    document.querySelectorAll('.chat-message-from-bot:not([data-vtraduzido])').forEach(function (m) {
      var tx = (m.textContent || '').trim();
      if (/Failed to receive|^Error/i.test(tx) && tx.length < 120) { m.setAttribute('data-vtraduzido', '1'); var md = m.querySelector('.chat-message-markdown') || m; md.innerHTML = '<p>' + MSG + '</p>'; }
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
