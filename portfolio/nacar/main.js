/* Nácar Odontologia · site conceito v2 (09/12/2026). JS puro, sem dependências.
   Movimento: seção presa "Primeira consulta" (o scroll vira progresso 0 a 1, suavizado com lerp a cada quadro),
   protagonista em SVG que vai de balão de mensagem a pérola em camadas (o símbolo da marca),
   títulos com palavras que sobem de dentro da linha, cartões em sequência, números que contam
   e menu em pílula sólido que some ao descer e volta ao subir.
   ?movimento na URL força a animação mesmo com "reduzir movimento" ligado no sistema. */
(function () {
  'use strict';
  var doc = document.documentElement;
  var reduz = doc.classList.contains('rm');
  var temIO = 'IntersectionObserver' in window;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var easeOut = function (t) { return 1 - Math.pow(1 - t, 4); };
  var win = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var f2 = function (v) { return (Math.round(v * 100) / 100).toString(); };

  /* ---------- menu em pílula: some ao descer, volta ao subir, fundo sempre sólido ---------- */
  var topo = $('#topo'), burger = $('#burger'), fixo = $('.fixo-wa');
  var emHistoria = false, lastY = window.scrollY, acum = 0;
  function aoRolar() {
    var y = window.scrollY, d = y - lastY;
    if (fixo) fixo.classList.toggle('on', y > 560 && !emHistoria);
    if (topo.classList.contains('aberto')) { lastY = y; return; }
    if (d !== 0) {
      acum = (d * acum > 0) ? acum + d : d;
      lastY = y;
      if (y <= 60) topo.classList.remove('esconde');
      else if (acum > 10) topo.classList.add('esconde');
      else if (acum < -10) topo.classList.remove('esconde');
    }
  }
  aoRolar();
  window.addEventListener('scroll', aoRolar, { passive: true });
  topo.addEventListener('focusin', function () { topo.classList.remove('esconde'); });
  function menu(abrir) {
    topo.classList.toggle('aberto', abrir);
    if (abrir) topo.classList.remove('esconde');
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  }
  burger.addEventListener('click', function () { menu(!topo.classList.contains('aberto')); });
  $$('#painel a').forEach(function (a) { a.addEventListener('click', function () { menu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && topo.classList.contains('aberto')) { menu(false); burger.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (topo.classList.contains('aberto') && !topo.contains(e.target)) menu(false);
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1040) menu(false); });

  /* item ativo no menu */
  var links = $$('.menu a'), mapa = {};
  links.forEach(function (a) { mapa[a.getAttribute('href').slice(1)] = a; });
  if (temIO) {
    var obsMenu = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var a = mapa[e.target.id];
        if (!a) return;
        if (e.isIntersecting) {
          links.forEach(function (l) { l.classList.remove('ativo'); l.removeAttribute('aria-current'); });
          a.classList.add('ativo'); a.setAttribute('aria-current', 'true');
        } else if (a.classList.contains('ativo')) { a.classList.remove('ativo'); a.removeAttribute('aria-current'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(mapa).forEach(function (id) { var s = document.getElementById(id); if (s) obsMenu.observe(s); });
  }

  /* ---------- entradas simples ---------- */
  function aoVer(el, fn, opt) {
    if (reduz || !temIO) { fn(); return; }
    var io = new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { io.disconnect(); fn(); }
    }, opt || { threshold: .15, rootMargin: '0px 0px -40px 0px' });
    io.observe(el);
  }
  $$('.rv').forEach(function (el) { aoVer(el, function () { el.classList.add('v'); }); });

  /* ---------- títulos: palavras sobem de dentro da linha ---------- */
  function quebrar(el, cls) {
    var out = [], k = 0;
    (function walk(node, em) {
      [].slice.call(node.childNodes).forEach(function (ch) {
        if (ch.nodeType === 3) {
          ch.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (/^\s+$/.test(tok)) { out.push(document.createTextNode(' ')); return; }
            var o = document.createElement('span'); o.className = cls;
            var i = document.createElement(em ? 'em' : 'span'); i.textContent = tok; i.style.setProperty('--k', k++);
            o.appendChild(i); out.push(o);
          });
        } else if (ch.nodeType === 1) walk(ch, em || ch.tagName === 'EM');
      });
    })(el, false);
    var rotulo = el.textContent.replace(/\s+/g, ' ').trim();
    el.textContent = '';
    out.forEach(function (n) { el.appendChild(n); });
    el.setAttribute('aria-label', rotulo);
    [].forEach.call(el.children, function (c) { c.setAttribute('aria-hidden', 'true'); });
  }
  $$('[data-titulo]').forEach(function (h) {
    quebrar(h, 'tw');
    if (reduz || !temIO) return;
    h.classList.add('espera');
    aoVer(h, function () {
      requestAnimationFrame(function () { h.classList.add('vai'); h.classList.remove('espera'); });
    }, { threshold: .4 });
  });

  /* ---------- números que contam ---------- */
  $$('[data-conta]').forEach(function (el) {
    var alvo = +el.getAttribute('data-conta');
    if (reduz) return;
    el.textContent = '0';
    aoVer(el, function () {
      var t0 = performance.now(), dur = 1500 + alvo * 4;
      (function passo(t) {
        var k = clamp((t - t0) / dur);
        el.textContent = Math.round(alvo * easeOut(k));
        if (k < 1) requestAnimationFrame(passo);
      })(t0);
    }, { threshold: .6 });
  });

  /* ---------- topo: camadas nascem do ponto de cima; luz de nácar acompanha o ponteiro ---------- */
  var hero = $('#inicio'), arte = $('#heroArte'), gradH = $('#hNacar'), brilhoH = $('#hBrilho');
  if (hero) {
    if (reduz) hero.classList.add('pronto');
    else requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('pronto'); }); });
  }
  if (hero && arte && gradH && !reduz) {
    var alvoA = 0, curA = 0, alvoX = 200, alvoY = 200, curX = 200, curY = 200, alvoO = 0, curO = 0, heroVis = false, heroLoop = false, tH = performance.now();
    arte.addEventListener('pointermove', function (e) {
      var r = arte.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      alvoX = x * 560; alvoY = y * 640; alvoO = .9;
      alvoA = (x - .5) * 70 + (y - .5) * 40;
    });
    arte.addEventListener('pointerleave', function () { alvoO = 0; alvoA = 0; });
    var loopH = function (now) {
      if (!heroVis) { heroLoop = false; return; }
      var dt = Math.min(50, now - tH); tH = now;
      var k = 1 - Math.exp(-dt / 160);
      var rolagem = clamp(window.scrollY / Math.max(1, hero.offsetHeight)) * 90;
      curA += (alvoA + rolagem - curA) * k; curX += (alvoX - curX) * k; curY += (alvoY - curY) * k; curO += (alvoO - curO) * k;
      var deriva = Math.sin(now * .00035) * 18;
      gradH.setAttribute('gradientTransform', 'rotate(' + f2(curA + deriva) + ' 280 300)');
      brilhoH.setAttribute('cx', f2(curX)); brilhoH.setAttribute('cy', f2(curY)); brilhoH.setAttribute('opacity', f2(curO * .8));
      requestAnimationFrame(loopH);
    };
    if (temIO) new IntersectionObserver(function (es) {
      heroVis = es[0].isIntersecting;
      if (heroVis && !heroLoop) { heroLoop = true; tH = performance.now(); requestAnimationFrame(loopH); }
    }).observe(hero);
  }

  /* ---------- tratamentos: cartões em sequência + reflexo perolado no ponteiro ---------- */
  var grade = $('#grade');
  if (grade) {
    aoVer(grade, function () {
      grade.classList.add('in');
      setTimeout(function () { grade.classList.add('pronto'); }, 1900);
    }, { threshold: .12 });
    $$('.trat', grade).forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }

  /* ---------- dúvidas: um aberto por vez ---------- */
  var botoes = $$('.acc-b');
  botoes.forEach(function (b) {
    b.addEventListener('click', function () {
      var abre = b.getAttribute('aria-expanded') !== 'true';
      botoes.forEach(function (o) { o.setAttribute('aria-expanded', 'false'); o.closest('.acc-i').classList.remove('aberto'); });
      b.setAttribute('aria-expanded', String(abre));
      b.closest('.acc-i').classList.toggle('aberto', abre);
    });
  });

  /* ---------- conversa simulada ---------- */
  var chat = $('#msgs');
  if (chat) {
    if (reduz) chat.classList.add('todas');
    var msgs = $$('.m', chat);
    aoVer(chat, function () {
      msgs.forEach(function (m, i) { setTimeout(function () { m.classList.add('v'); }, reduz ? 0 : 500 + i * 950); });
    }, { threshold: .35 });
  }

  /* =====================================================================
     SEÇÃO PRESA "Primeira consulta" (460vh)
     Etapa 1 · mensagem: um balão de conversa se desenha, duas linhas são "digitadas" e chegam os dois vistos.
     Etapa 2 · conversa e exame: o balão recolhe a ponta e vira a pérola; uma luz de exame passa por dentro
               e revela as camadas, desenhadas a partir do mesmo ponto no alto.
     Etapa 3 · plano por escrito: as camadas ganham cor e se separam em pilha (vista explodida),
               cada uma com o nome de uma etapa do tratamento.
     Etapa 4 · você decide: as camadas voltam, se fundem no símbolo da Nácar e um reflexo de nácar atravessa.
     ===================================================================== */
  var story = $('#consulta'), stage = $('#stage'), cena = $('#cena');
  if (story && stage && cena) historia();

  function historia() {
    var NS = 'http://www.w3.org/2000/svg';
    var mk = function (n, at, pai) {
      var e = document.createElementNS(NS, n);
      for (var k in at) e.setAttribute(k, at[k]);
      if (pai) pai.appendChild(e);
      return e;
    };

    /* painéis: títulos em palavras com máscara */
    $$('.panel [data-split]').forEach(function (el) { quebrar(el, 'w'); });
    var panels = $$('.panel').map(function (el) {
      return { el: el, w: $$('.w > *', el), f: $$('[data-fade]', el), r: el.getAttribute('data-r').split(',').map(Number) };
    });
    var trilho = $('#trilho'), trilhoItens = $$('#trilho li'), fio = $('#trilhoFio'), dica = $('#dica');

    /* ---------- camadas (mesma geometria do símbolo: círculos tangentes no alto) ---------- */
    var R = [46, 38.5, 34, 28.5, 25], TOPO = 14, CX = 80;
    var NOMES = ['Limpeza e gengiva', 'Restaurações', 'Alinhamento', 'Estética, se quiser', 'Revisões'];
    var gCam = $('#camadas'), gRot = $('#rotulos');
    var camadas = R.map(function (r, k) {
      var g = mk('g', {}, gCam);
      var escura = k % 2 === 0;
      var borda = mk('circle', { r: r, cx: 0, cy: 0, fill: escura ? '#0E1A21' : 'url(#gBorda)', opacity: 0 }, g);
      var face = mk('circle', { r: r, cx: 0, cy: 0, fill: escura ? '#1B2B36' : 'url(#gNacar)', 'fill-opacity': 0 }, g);
      var traco = mk('path', {
        d: 'M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 1 1 0 ' + r + 'A' + r + ' ' + r + ' 0 1 1 0 ' + (-r),
        fill: 'none', 'stroke-width': .5, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1
      }, g);
      return { g: g, r: r, borda: borda, face: face, traco: traco };
    });
    var rotulos = NOMES.map(function (nome, k) {
      var g = mk('g', { opacity: 0 }, gRot);
      var linha = mk('path', { fill: 'none', 'stroke-width': .3, pathLength: 1, 'stroke-dasharray': 1, 'stroke-dashoffset': 1 }, g);
      var ponto = mk('circle', { r: .9 }, g);
      var t = mk('text', { class: 'lbl' }, g);
      var n = mk('tspan', { class: 'lbl-n' }, t); n.textContent = '0' + (k + 1) + '  ';
      var s = mk('tspan', {}, t); s.textContent = nome;
      return { g: g, linha: linha, ponto: ponto, t: t, n: n };
    });

    var bolha = $('#bolha'), digita = $$('#digita path'), vistos = $$('#vistos path');
    var gDig = $('#digita'), gVis = $('#vistos');
    var luz = $('#luz'), feixe = $('#feixe'), halo = $('#halo'), gradN = $('#gNacar');

    /* balão de conversa: círculo com uma ponta embaixo à esquerda; t=0 vira círculo perfeito */
    function bolhaD(cx, cy, r, t) {
      var th = 124 * Math.PI / 180, sp = 15 * Math.PI / 180 * t;
      var P = function (a, rr) { rr = rr || r; return f2(cx + rr * Math.cos(a)) + ' ' + f2(cy + rr * Math.sin(a)); };
      var a1 = th - sp, a2 = th + sp;
      var tip = P(th + 9 * Math.PI / 180 * t, r + 11 * t);
      return 'M' + P(a2) + 'A' + r + ' ' + r + ' 0 0 1 ' + P(a2 + Math.PI) + 'A' + r + ' ' + r + ' 0 0 1 ' + P(a1 + 2 * Math.PI) +
        'Q' + P(a1 + 2 * Math.PI, r + 4 * t) + ' ' + tip + 'Q' + P(a2, r + 2 * t) + ' ' + P(a2) + 'Z';
    }

    /* cores de fundo por etapa: Maré profunda, Maré média, Concha, Madrepérola */
    var stops = [
      [0, [18, 30, 38], 0], [.19, [18, 30, 38], 0], [.23, [42, 63, 76], 0], [.5, [42, 63, 76], 0],
      [.545, [237, 229, 220], 1], [.77, [237, 229, 220], 1], [.81, [247, 243, 238], 1], [1, [247, 243, 238], 1]
    ];
    var mix = function (A, B, t) { return [Math.round(lerp(A[0], B[0], t)), Math.round(lerp(A[1], B[1], t)), Math.round(lerp(A[2], B[2], t))]; };
    var rgb = function (c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; };
    function bgAt(p) {
      for (var i = 1; i < stops.length; i++) {
        if (p <= stops[i][0]) {
          var a = stops[i - 1], b = stops[i], t = (p - a[0]) / (b[0] - a[0]);
          return { c: mix(a[1], b[1], t), lt: lerp(a[2], b[2], t) };
        }
      }
      return { c: stops[stops.length - 1][1], lt: 1 };
    }
    var PER = [247, 243, 238], MAR = [27, 43, 54], NVC = [174, 187, 194], NVO = [86, 99, 109], ROS = [231, 185, 168], ROP = [155, 75, 63];
    var lastBg = '', cores = { fg: 'rgb(247,243,238)', ac: 'rgb(231,185,168)' };
    function aplicarBg(bg) {
      var s = rgb(bg.c);
      if (s === lastBg) return;
      lastBg = s;
      var st = stage.style, lt = bg.lt;
      cores.fg = rgb(mix(PER, MAR, lt)); cores.ac = rgb(mix(ROS, ROP, lt));
      st.setProperty('--bg', s); st.setProperty('--fg', cores.fg);
      st.setProperty('--mu', rgb(mix(NVC, NVO, lt))); st.setProperty('--ac', cores.ac);
    }

    /* layout da vista explodida (celular tem menos largura para os nomes) */
    var mq = window.matchMedia('(max-width: 760px)');
    var Y_EXP = [88, 72, 58, 45, 33];

    /* ---------- um quadro da cena ---------- */
    /* traço que se desenha; escondido de vez quando ainda não começou (evita o ponto da ponta redonda) */
    function dash(el, v) { el.setAttribute('stroke-dashoffset', f2(v)); el.style.visibility = v > .995 ? 'hidden' : ''; }

    function draw(p, time, intro) {
      var cel = mq.matches, cxE = cel ? 44 : 52, xL = cel ? 88 : 102;
      var fg = cores.fg, ac = cores.ac;

      /* etapa 1: balão, digitação, vistos */
      var tail = 1 - ease(win(p, .2, .3));
      var rB = lerp(30, 46, ease(win(p, .21, .36)));
      var flut = Math.sin(time * .0014) * .9 * tail;
      var desenho = ease(clamp(.8 * (intro === undefined ? 1 : intro) + .2 * win(p, 0, .03)));
      bolha.setAttribute('d', bolhaD(CX, 60 + flut, rB, tail));
      bolha.setAttribute('stroke', fg);
      dash(bolha, 1 - desenho);
      bolha.setAttribute('opacity', p < .37 ? 1 : 0);
      var saiTexto = 1 - win(p, .18, .23);
      gDig.setAttribute('stroke', fg); gDig.setAttribute('opacity', f2(saiTexto * .9));
      gDig.setAttribute('transform', 'translate(0 ' + f2(flut) + ')');
      dash(digita[0], 1 - ease(win(p, .03, .09)));
      dash(digita[1], 1 - ease(win(p, .07, .12)));
      gVis.setAttribute('stroke', ac); gVis.setAttribute('opacity', f2(saiTexto));
      gVis.setAttribute('transform', 'translate(0 ' + f2(flut) + ')');
      dash(vistos[0], 1 - ease(win(p, .12, .15)));
      dash(vistos[1], 1 - ease(win(p, .14, .17)));

      /* etapa 2: luz de exame atravessa a pérola */
      var lz = win(p, .3, .5);
      luz.setAttribute('opacity', f2(Math.sin(Math.PI * lz) * .9));
      luz.setAttribute('cx', f2(lerp(36, 126, ease(lz)))); luz.setAttribute('cy', f2(lerp(30, 58, lz)));

      /* etapas 3 e 4: cor, vista explodida e fusão no símbolo */
      var F = ease(win(p, .5, .6));
      var E = ease(win(p, .55, .68)) * (1 - ease(win(p, .79, .89)));
      var limpa = win(p, .87, .93);
      var sx = lerp(1, .74, E), sy = lerp(1, .74 * .36, E);
      camadas.forEach(function (c, k) {
        var cyF = TOPO + c.r, cx = lerp(CX, cxE, E), cy = lerp(cyF, Y_EXP[k], E);
        c.g.setAttribute('transform', 'translate(' + f2(cx) + ' ' + f2(cy) + ') scale(' + sx.toFixed(4) + ' ' + sy.toFixed(4) + ')');
        c.borda.setAttribute('cy', f2(E * 2.6 / sy));
        c.borda.setAttribute('opacity', f2(E * F));
        c.face.setAttribute('fill-opacity', f2(F));
        var dsh = k === 0 ? (p >= .365 ? 0 : 1) : 1 - ease(win(p, .32 + (k - 1) * .035, .42 + (k - 1) * .035));
        dash(c.traco, dsh);
        c.traco.setAttribute('stroke', k % 2 === 0 && F > .5 ? 'rgb(247,243,238)' : fg);
        c.traco.setAttribute('opacity', f2(lerp(1, .32, F) * (1 - limpa)));
      });
      /* nomes das etapas do plano */
      rotulos.forEach(function (o, k) {
        var a = ease(win(p, .6 + k * .022, .67 + k * .022)) * (1 - win(p, .75, .79));
        if (a <= .001) { o.g.setAttribute('opacity', 0); return; }
        var y = Y_EXP[k], x0 = cxE + R[k] * .74 + 1.5;
        o.g.setAttribute('opacity', f2(a));
        o.linha.setAttribute('d', 'M' + f2(x0) + ' ' + y + 'H' + (xL - 2));
        o.linha.setAttribute('stroke', fg); o.linha.setAttribute('stroke-opacity', .35);
        dash(o.linha, 1 - a);
        o.ponto.setAttribute('cx', f2(x0)); o.ponto.setAttribute('cy', y); o.ponto.setAttribute('fill', ac);
        o.t.setAttribute('x', f2(xL + (1 - a) * 3)); o.t.setAttribute('y', f2(y + 1.5));
        o.t.setAttribute('fill', fg); o.n.setAttribute('fill', ac);
      });

      /* iridescência: o reflexo gira com o scroll e com o tempo */
      gradN.setAttribute('gradientTransform', 'rotate(' + f2(p * 240 + Math.sin(time * .0004) * 14) + ' 80 60)');
      /* etapa 4: reflexo atravessa uma vez, halo respira */
      var b = win(p, .9, .985), on = b > 0 && b < 1;
      feixe.setAttribute('opacity', on ? f2(Math.sin(Math.PI * b)) : 0);
      if (on) feixe.setAttribute('transform', 'translate(' + f2(lerp(30, 150, ease(b))) + ' 0) rotate(18 -7 60)');
      halo.setAttribute('opacity', f2(win(p, .88, .97) * (.75 + .25 * Math.sin(time * .0013))));
    }

    /* painéis: palavras sobem de dentro da linha; ao sair, seguem para cima */
    function renderPanels(p, intro) {
      panels.forEach(function (P) {
        var r = P.r[0] < 0 ? intro : win(p, P.r[0], P.r[1]), o = win(p, P.r[2], P.r[3]);
        var vis = r > .001 && o < .999;
        P.el.style.visibility = vis ? 'visible' : 'hidden';
        P.el.classList.toggle('on', vis && r > .7 && o < .3);
        if (!vis) return;
        var n = P.w.length;
        P.w.forEach(function (s, i) {
          var wp = easeOut(clamp((r - i / n * .5) / .5)), oo = ease(clamp((o - i / n * .3) / .7));
          s.style.transform = 'translate3d(0,' + ((1 - wp) * 108 - oo * 108).toFixed(1) + '%,0)';
          s.style.opacity = (Math.min(wp, 1 - oo) * .7 + .3 * (wp > .02 && oo < .98 ? 1 : 0)).toFixed(3);
        });
        P.f.forEach(function (e, j) {
          var k = j === 0 ? 0 : .32 + (j - 1) * .1;
          var fp = easeOut(clamp((r - k) / .4));
          e.style.opacity = (fp * (1 - o)).toFixed(3);
          e.style.transform = 'translate3d(0,' + ((1 - fp) * 18 - o * 16).toFixed(1) + 'px,0)';
        });
      });
    }

    /* versão parada: quadro final (símbolo completo), painéis todos visíveis */
    if (reduz) { aplicarBg({ c: [237, 229, 220], lt: 1 }); draw(1, 0); return; }

    aplicarBg(bgAt(0)); draw(0, 0, 0); renderPanels(0, 0);
    var cur = 0, intro = 0, last = 0, rodando = false, visivel = false, primeira = true;
    var lastP = -1, lastIntro = -1, lastIdx = -1;

    function loop(now) {
      if (!visivel) { rodando = false; return; }
      var dt = Math.min(50, now - last); last = now;
      /* uma leitura de layout por quadro, depois só escrita */
      var r = story.getBoundingClientRect(), vh = window.innerHeight, total = r.height - vh;
      var alvo = clamp(-r.top / total);
      var entra = win(clamp((vh - r.top) / vh), .45, .95);
      cur += (alvo - cur) * (1 - Math.exp(-dt / 120));
      if (Math.abs(alvo - cur) < .00005) cur = alvo;
      intro += (entra - intro) * (1 - Math.exp(-dt / 200));
      if (Math.abs(entra - intro) < .001) intro = entra;

      aplicarBg(bgAt(cur));
      draw(cur, now, intro);
      if (Math.abs(cur - lastP) > .0003 || intro !== lastIntro) { renderPanels(cur, intro); lastP = cur; lastIntro = intro; }
      var idx = cur < .21 ? 0 : cur < .515 ? 1 : cur < .795 ? 2 : 3;
      if (idx !== lastIdx) { trilhoItens.forEach(function (e, i) { e.classList.toggle('on', i === idx); }); lastIdx = idx; }
      fio.style.transform = 'scaleX(' + cur.toFixed(4) + ')';
      trilho.style.opacity = (1 - win(cur, .965, 1)).toFixed(3);
      dica.style.opacity = ((1 - clamp(cur / .04)) * intro).toFixed(2);
      requestAnimationFrame(loop);
    }

    /* o laço só roda com a seção na tela */
    new IntersectionObserver(function (es) {
      visivel = es[0].isIntersecting;
      emHistoria = visivel; aoRolar();
      if (visivel && !rodando) {
        if (primeira) {
          var r0 = story.getBoundingClientRect();
          cur = clamp(-r0.top / (r0.height - window.innerHeight)); primeira = false;
        }
        rodando = true; last = performance.now(); requestAnimationFrame(loop);
      }
    }, { rootMargin: '100px 0px' }).observe(story);
  }
})();
