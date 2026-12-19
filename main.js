/* Vértice: site de lançamento (sem backend; todas as chamadas levam ao WhatsApp) */
(function () {
  'use strict';
  /* WhatsApp da Vértice: trocar o número SÓ aqui (DDI+DDD+número, só dígitos).
     IA_NO_NUMERO = true quando a IA própria da Vértice estiver atendendo nesse número:
     mostra a frase "Fale no WhatsApp e converse com a nossa IA..." (elementos .cta-ia). */
  var WA = '5527996304297';
  var IA_NO_NUMERO = true;
  var forceMotion = document.documentElement.classList.contains('movimento');
  var reduce = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* todos os links do WhatsApp usam o número da constante WA (o do HTML fica só de reserva, sem JS) */
  $$('a[href^="https://wa.me/"]').forEach(function (a) {
    a.href = a.href.replace(/^https:\/\/wa\.me\/\d+/, 'https://wa.me/' + WA);
  });
  /* convite da IA (.cta-ia) só com a IA no número; até lá vale a frase do NUCLEO 9 (.cta-agende) */
  if (IA_NO_NUMERO) {
    $$('.cta-ia').forEach(function (el) { el.hidden = false; });
    $$('.cta-agende').forEach(function (el) { el.hidden = true; });
  }

  /* medição: clique no WhatsApp vai ao GA4, ao Pixel e ao Google Ads só se as tags existirem (sem elas, nada) */
  $$('[data-cta="whatsapp"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var origem = a.getAttribute('data-origem') || '';
      try {
        if (typeof window.gtag === 'function') window.gtag('event', 'click_whatsapp', { origem: origem });
        if (typeof window.fbq === 'function') window.fbq('track', 'Contact', { origem: origem });
        if (typeof window.gtag === 'function' && window.ADS_CONVERSAO) window.gtag('event', 'conversion', { send_to: window.ADS_CONVERSAO });
      } catch (e) { /* medição nunca atrapalha o clique */ }
    });
  });

  /* menu: some ao rolar para baixo, volta ao rolar para cima */
  var header = $('.header');
  var burger = $('#burger'), menu = $('#mmenu');
  var lastY = window.scrollY;
  function menuOpen() { return menu.classList.contains('open'); }
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 8);
    var focoDentro = header.contains(document.activeElement);
    if (y <= 80 || menuOpen() || focoDentro) header.classList.remove('oculta');
    else if (y > lastY + 4) header.classList.add('oculta');
    else if (y < lastY - 4) header.classList.remove('oculta');
    lastY = y;
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  header.addEventListener('focusin', function () { header.classList.remove('oculta'); });

  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) header.classList.remove('oculta');
  }
  burger.addEventListener('click', function () { setMenu(burger.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menuOpen()) { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 900) setMenu(false); });

  /* logo (e qualquer link "#topo") leva ao topo de verdade: o alvo #topo é o próprio menu fixo, que já está colado no alto da tela,
     então o navegador quase não rolava (pulinhos curtos). Rolamos até scrollY = 0; com movimento reduzido, direto, sem animação. */
  $$('a[href="#topo"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: reduce ? 'instant' : 'smooth' });
      if (window.history && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
    });
  });

  /* aparecer ao rolar */
  var rev = $$('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else {
    rev.forEach(function (el) { el.classList.add('in'); });
  }

  /* simulação de conversa no celular */
  var SCRIPTS = {
    bike: { name: 'Loja de bikes', av: 'B', msgs: [
      ['in', 'Vcs tem essa aqui?', '22:47', 'foto', 'img/demo-bike.webp'],
      ['out', 'Temos sim! Na preta, na azul e na camuflada', '22:47'],
      ['in', '0:07', '22:48', 'audio'],
      ['out', 'R$ 7.490 à vista ou 10x de R$ 749 no cartão', '22:48'],
      ['out', 'Se quiser vir dar uma volta nela, amanhã tenho 10h ou 16h', '22:48'],
      ['in', '10h', '22:49'],
      ['out', 'Fechado! Te espero amanhã às 10h, vou te mandar a localização', '22:49']
    ]},
    carro: { name: 'Revenda de carros', av: 'R', msgs: [
      ['in', 'Boa noite, o Compass 2022 prata ainda tá disponível? Vcs pegam meu carro na troca?', '21:15'],
      ['out', 'Boa noite! Tá sim. Pegamos na troca, qual é o seu carro?', '21:15'],
      ['in', 'Onix 2018, 70 mil km', '21:16'],
      ['out', 'Pra avaliar a troca, você pode trazer o carro sábado de manhã? Tenho 9h ou 11h', '21:16'],
      ['in', '9h', '21:17'],
      ['out', 'Fechado, sábado às 9h! Aproveita e já faz o test drive do Compass', '21:17']
    ]},
    estetica: { name: 'Clínica de estética', av: 'E', msgs: [
      ['in', 'Oi, quanto custa a limpeza de pele?', '23:02'],
      ['out', 'Oi! A limpeza de pele completa é R$ 220, dura mais ou menos 1 hora', '23:02'],
      ['in', 'Sábado de manhã tem?', '23:03'],
      ['out', 'Tem sim, 9h ou 10h30. Qual fica melhor pra você?', '23:03'],
      ['in', '10h30', '23:03'],
      ['out', 'Pronto, tá marcado! Na sexta te mando uma mensagem pra confirmar', '23:04']
    ]},
    clinica: { name: 'Clínica médica', av: 'C', msgs: [
      ['in', 'Boa noite! Vcs têm cardiologista? Quanto é a consulta particular?', '21:38'],
      ['out', 'Boa noite! Temos sim, a consulta particular é R$ 350', '21:38'],
      ['in', 'Tem horário essa semana?', '21:39'],
      ['out', 'Tenho quinta às 14h ou sexta às 8h30', '21:39'],
      ['in', 'Sexta 8h30', '21:40'],
      ['out', 'Prontinho, sexta às 8h30 com o cardiologista. Já te mando o endereço aqui', '21:40']
    ]},
    escola: { name: 'Escola de inglês', av: 'I', msgs: [
      ['in', 'Vcs têm inglês pra adulto à noite?', '20:31'],
      ['out', 'Temos sim! Terça e quinta às 19h. Você já estudou inglês antes?', '20:31'],
      ['in', 'Estudei faz tempo, esqueci quase tudo kkk', '20:32'],
      ['out', 'Normal, acontece com todo mundo. Vem fazer uma aula experimental, é de graça e a professora vê seu nível. Quinta às 19h pode ser?', '20:32'],
      ['in', 'Pode', '20:33'],
      ['out', 'Combinado, te espero quinta! Na quarta te mando um lembrete', '20:33']
    ]}
  };

  var chat = $('#chat'), screen = $('#screen'), tabs = $$('.tab');
  if (!chat) return; /* páginas sem a simulação do topo */
  var run = 0, timer = null, visible = true;

  /* texto sem palavra nem emoji sozinho no fim da linha */
  var CURTA = /(^|[\s(])(a|o|e|é|à|às|de|da|do|na|no|em|um|se|ao|as|os|só|ou|pra|te|me|já|R\$) (?=\S)/gi;
  var EMO = /\s(?=[\u2600-\u27BF\uD83C-\uDBFF])/g;
  function cola(s) {
    s = s.replace(CURTA, '$1$2\u00a0').replace(CURTA, '$1$2\u00a0').replace(EMO, '\u00a0');
    return s.replace(/ (\S+)$/, '\u00a0$1');
  }
  function mkMsg(m) {
    var d = document.createElement('div');
    d.className = 'msg ' + m[0];
    if (m[3] === 'audio') {
      d.className += ' audio';
      d.innerHTML = '<i class="au-play" aria-hidden="true"></i><svg class="au-onda" viewBox="0 0 120 22" preserveAspectRatio="none" fill="#8696a0" aria-hidden="true"><rect x="0" y="8" width="2.4" height="6" rx="1.2"/><rect x="6" y="5" width="2.4" height="12" rx="1.2"/><rect x="12" y="2" width="2.4" height="18" rx="1.2"/><rect x="18" y="6.5" width="2.4" height="9" rx="1.2"/><rect x="24" y="1" width="2.4" height="20" rx="1.2"/><rect x="30" y="4" width="2.4" height="14" rx="1.2"/><rect x="36" y="7.5" width="2.4" height="7" rx="1.2"/><rect x="42" y="3" width="2.4" height="16" rx="1.2"/><rect x="48" y="5.5" width="2.4" height="11" rx="1.2"/><rect x="54" y="1.5" width="2.4" height="19" rx="1.2"/><rect x="60" y="7" width="2.4" height="8" rx="1.2"/><rect x="66" y="4.5" width="2.4" height="13" rx="1.2"/><rect x="72" y="2.5" width="2.4" height="17" rx="1.2"/><rect x="78" y="8" width="2.4" height="6" rx="1.2"/><rect x="84" y="6" width="2.4" height="10" rx="1.2"/><rect x="90" y="3.5" width="2.4" height="15" rx="1.2"/><rect x="96" y="6.5" width="2.4" height="9" rx="1.2"/><rect x="102" y="5" width="2.4" height="12" rx="1.2"/><rect x="108" y="8.5" width="2.4" height="5" rx="1.2"/><rect x="114" y="7" width="2.4" height="8" rx="1.2"/></svg><span class="au-t">' + m[1] + '</span>';
      d.setAttribute('aria-label', 'Áudio de ' + m[1]);
      return d;
    }
    if (m[3] === 'foto') {
      d.className += ' foto';
      var f;
      if (m[4]) { f = document.createElement('img'); f.src = m[4]; f.alt = 'Foto da bike enviada pelo cliente'; f.width = 240; f.height = 213; f.decoding = 'async'; }
      else { f = document.createElement('div'); f.className = 'foto-vazia'; f.setAttribute('role', 'img'); f.setAttribute('aria-label', 'Foto enviada pelo cliente'); }
      d.appendChild(f);
    }
    var t = document.createElement('span'); t.textContent = cola(m[1]);
    d.appendChild(t);
    return d;
  }
  function scroll() { chat.scrollTop = chat.scrollHeight; }
  function sleep(fn, ms, id) { timer = setTimeout(function () { if (id === run) fn(); }, ms); }

  function play(key) {
    var sc = SCRIPTS[key];
    run++; var id = run;
    clearTimeout(timer);
    chat.innerHTML = '';
    $('#wa-name').textContent = sc.name;
    $('#wa-av').textContent = sc.av;
    var dia = document.createElement('div'); dia.className = 'dia'; dia.textContent = 'Hoje, ' + sc.msgs[0][2];
    chat.appendChild(dia);
    if (reduce) { sc.msgs.forEach(function (m) { chat.appendChild(mkMsg(m)); }); return; }
    var i = 0;
    (function next() {
      if (id !== run) return;
      if (!visible) { sleep(next, 600, id); return; }
      if (i >= sc.msgs.length) { sleep(function () { play(key); }, 4200, id); return; }
      var m = sc.msgs[i];
      var typ = document.createElement('div');
      typ.className = 'typing' + (m[0] === 'in' ? ' l' : '');
      typ.innerHTML = '<i></i><i></i><i></i>';
      chat.appendChild(typ); scroll();
      var seguida = i > 0 && sc.msgs[i - 1][0] === m[0];
      var wait = m[0] === 'in' ? (m[3] ? 1200 : 900) : (seguida ? 900 : 1300) + Math.min(m[1].length * 8, 900);
      sleep(function () {
        typ.remove();
        chat.appendChild(mkMsg(m)); scroll();
        while (chat.scrollHeight > chat.clientHeight + 2 && chat.children.length > 2) chat.removeChild(chat.firstChild);
        i++;
        sleep(next, 700, id);
      }, wait, id);
    })();
  }

  function selectTab(btn, focus) {
    tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); t.tabIndex = -1; });
    btn.setAttribute('aria-selected', 'true'); btn.tabIndex = 0;
    screen.setAttribute('aria-labelledby', btn.id);
    if (focus) btn.focus();
    play(btn.dataset.n);
  }
  tabs.forEach(function (b, idx) {
    b.addEventListener('click', function () { selectTab(b); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(idx + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') n = tabs[(idx - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') n = tabs[0];
      else if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n, true); }
    });
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.2 }).observe($('.phone'));
  }
  play('bike');
})();

/* link para uma pergunta do FAQ (ex.: #faq-google): abre a resposta */
(function () {
  function abre() {
    var d = location.hash && document.getElementById(location.hash.slice(1));
    if (d && d.tagName === 'DETAILS') d.open = true;
  }
  window.addEventListener('hashchange', abre);
  abre();
})();
