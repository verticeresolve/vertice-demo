/* Chat de demonstração da IA da Vértice (VRT-11).
   Origem: projetos/vertice-atendimento/chat-site-demo/widget.html (Atendimento). Cores adaptadas à paleta do site (limão/preto).
   Substitui a bolinha do WhatsApp quando carrega; se o CDN falhar, a bolinha do WhatsApp continua. @n8n/chat fixado em 2.6.4. */
import { createChat } from 'https://cdn.jsdelivr.net/npm/@n8n/chat@2.6.4/dist/chat.bundle.es.js';

var CDN = 'https://cdn.jsdelivr.net/npm/@n8n/chat@2.6.4/dist/style.css';
var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CDN; document.head.appendChild(l);
var s = document.createElement('style');
s.textContent = ':root{' +
  '--chat--color-primary:#B8FF3C;--chat--color-primary-shade-50:#9BE01F;--chat--color-primary-shade-100:#9BE01F;' +
  '--chat--color-secondary:#07090A;--chat--color-dark:#07090A;--chat--color-light:#EFE7D8;--chat--color-white:#FFFFFF;' +
  '--chat--font-family:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;' +
  '--chat--toggle--background:#B8FF3C;--chat--toggle--hover--background:#9BE01F;--chat--toggle--color:#07090A;' +
  '--chat--header--background:#07090A;--chat--header--color:#F2F5F3;' +
  '--chat--message--bot--background:#FFFFFF;--chat--message--bot--color:#07090A;' +
  '--chat--message--user--background:#B8FF3C;--chat--message--user--color:#07090A;' +
  '--chat--window--width:380px;--chat--toggle--size:60px}' +
  '.chat-window-toggle{border:3px solid #07090A!important;box-shadow:0 10px 26px -8px rgba(7,9,10,.55)}' +
  '.chat-window .chat-wrapper{border-radius:18px;overflow:hidden;border:2px solid #07090A}' +
  '.chat-on .fab{display:none}';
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
      'Como posso te ajudar?\n\n[ou fale no WhatsApp](https://wa.me/5527996304297)'
    ],
    i18n: { en: {
      title: 'IA da Vértice', subtitle: 'Chat de demonstração', footer: '', getStarted: 'Começar',
      inputPlaceholder: 'Escreva a sua pergunta', closeButtonTooltip: 'Fechar'
    } }
  });
  document.documentElement.classList.add('chat-on');
} catch (e) { /* sem chat: fica a bolinha do WhatsApp */ }
