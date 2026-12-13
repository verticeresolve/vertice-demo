// Hero presa: o scroll vira progresso (0→1) com suavização (lerp).
// A linha da trajetória se desenha, os marcos acendem, o título troca e o retrato se aproxima.
(() => {
  const root = document.documentElement;
  const hero = document.getElementById('hero');
  const menu = document.querySelector('.menu');
  const linha = document.getElementById('linha');
  const marcos = [...document.querySelectorAll('.marcos g')];
  const titulos = [...document.querySelectorAll('.t')];
  const forcar = location.search.includes('movimento');
  if (location.search.includes('estatico')) root.classList.add('estatico');
  if (forcar) root.classList.add('movimento');
  // comparação da foto do topo: ?foto=real | recorte | ia
  const modo = (new URLSearchParams(location.search).get('foto') || 'ia');
  const foto = document.querySelector('.arco .foto');
  const fig = document.querySelector('.figura');
  const selo = document.getElementById('selo-foto') || {};
  if (modo === 'ia') { foto.src = 'img/hero-ia.jpg'; selo.textContent = 'imagem gerada por IA (Gemini), ilustrativa'; }
  if (modo === 'real') { foto.src = 'img/hero-provisoria.jpg'; selo.textContent = 'foto real provisória'; }
  if (modo === 'recorte') { root.classList.add('foto-recorte'); fig.hidden = false; selo.textContent = 'foto real recortada e ampliada'; }
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches && !forcar;
  const qs = new URLSearchParams(location.search), capP = qs.has('p') ? parseFloat(qs.get('p')) : null;

  const L = linha.getTotalLength();
  linha.style.strokeDasharray = L;

  // entrada do retrato (arco abre de baixo para cima)
  let entrada = parado ? 1 : 0;
  const t0 = performance.now();

  let alvo = 0, atual = 0, mx = 0, my = 0, tmx = 0, tmy = 0;

  let ultimoY = scrollY;
  function lerScroll() {
    const r = hero.getBoundingClientRect();
    const total = hero.offsetHeight - innerHeight;
    alvo = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    menu.classList.toggle('solido', scrollY > 40);
    // menu some ao descer e volta ao subir
    const y = scrollY, d = y - ultimoY;
    if (y < 120 || menu.matches(':focus-within')) menu.classList.remove('escondido');
    else if (d > 6) menu.classList.add('escondido');
    else if (d < -6) menu.classList.remove('escondido');
    if (Math.abs(d) > 6 || y < 120) ultimoY = y;
  }

  addEventListener('scroll', lerScroll, { passive: true });
  addEventListener('resize', lerScroll);

  // tela mais quadrada: a cena é cortada dos lados e o rótulo da direita sairia pela borda; ele passa para a esquerda do ponto
  const rotulo = document.querySelector('.marcos text.ini'), trilha = document.querySelector('.trilha');
  function encaixarRotulo() {
    if (!rotulo || !trilha) return;
    const vb = trilha.viewBox.baseVal, r = trilha.getBoundingClientRect();
    if (!r.width) return;
    const k = Math.max(r.width / vb.width, r.height / vb.height);   // escala do 'slice'
    const borda = vb.width / 2 + r.width / k / 2;                    // x da borda direita visível
    const larg = Math.max(...[...rotulo.querySelectorAll('tspan')].map(t => t.getComputedTextLength()));
    const esq = 1195 + larg + 16 > borda;
    rotulo.style.textAnchor = esq ? 'end' : '';
    rotulo.querySelectorAll('tspan').forEach(t => t.setAttribute('x', esq ? 1158 : 1195));
  }
  encaixarRotulo();
  addEventListener('resize', encaixarRotulo);
  document.fonts && document.fonts.ready.then(encaixarRotulo);
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tmx = e.clientX / innerWidth - .5;
    tmy = e.clientY / innerHeight - .5;
  });

  function quadro(agora) {
    if (!parado) {
      entrada = capP !== null ? 1 : Math.min(1, (agora - t0) / 1400);
      atual = capP !== null ? capP : atual + (alvo - atual) * 0.09;
      mx += (tmx - mx) * 0.06; my += (tmy - my) * 0.06;
    } else {
      atual = 1;
    }
    const ease = 1 - Math.pow(1 - entrada, 3);
    root.style.setProperty('--in', ease.toFixed(4));
    root.style.setProperty('--p', atual.toFixed(4));
    root.style.setProperty('--mx', mx.toFixed(3));
    root.style.setProperty('--my', my.toFixed(3));

    // a linha começa um pouco desenhada (convite) e completa até 85% do scroll
    const d = Math.min(1, 0.12 + atual / 0.85 * 0.88);
    linha.style.strokeDashoffset = (L * (1 - d * ease)).toFixed(1);
    marcos.forEach(m => m.classList.toggle('on', d * ease >= parseFloat(m.dataset.at)));

    // troca de título em 3 tempos
    const i = parado ? 0 : atual < 0.33 ? 0 : atual < 0.66 ? 1 : 2;
    titulos.forEach((t, k) => t.classList.toggle('ativo', k === i && ease > 0.3));

    if (!parado) requestAnimationFrame(quadro);
  }

  lerScroll();
  requestAnimationFrame(quadro);
})();

// Resto da página: o fio da trajetória desce pela lateral, cada seção acende o seu marco
// e os blocos entram com um fade curto. Nada disso roda com movimento reduzido.
(() => {
  const root = document.documentElement;
  const resto = document.querySelector('.resto');
  const fio = document.getElementById('fio');
  const marcos = [...document.querySelectorAll('.marco-sec')];
  const parado = (matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('movimento')) || root.classList.contains('estatico');

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('.revela, .etapas').forEach(el => parado ? el.classList.add('visto') : io.observe(el));

  let q = 0, alvo = 0;
  function medir() {
    const r = resto.getBoundingClientRect();
    resto.style.setProperty('--fl', r.height + 'px');
    // a ponta do fio acompanha 65% da altura da tela
    alvo = parado ? 1 : Math.min(1, Math.max(0, (innerHeight * .65 - r.top) / r.height));
  }
  function quadro() {
    q = parado ? alvo : q + (alvo - q) * .12; // parado (reduzir movimento ou ?estatico): fio inteiro na hora
    resto.style.setProperty('--q', q.toFixed(4));
    const ponta = resto.getBoundingClientRect().top + q * resto.offsetHeight;
    marcos.forEach(m => m.classList.toggle('on', m.getBoundingClientRect().top + 6 <= ponta));
    if (Math.abs(alvo - q) > .0005) requestAnimationFrame(quadro); else rodando = false;
  }
  let rodando = false;
  function pedir() { medir(); if (!rodando) { rodando = true; requestAnimationFrame(quadro); } }
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);
  // fontes e imagens que chegam depois mudam a altura: o fio é medido de novo
  if ('ResizeObserver' in window) new ResizeObserver(pedir).observe(resto);
  pedir();
})();

// Poeira de luz: partículas quentes flutuam devagar e, conforme a linha da trajetória se desenha,
// pousam sobre ela (cada dia de trabalho vira parte do caminho). Contido: sem rede, sem piscar.
(() => {
  const root = document.documentElement;
  const palco = document.querySelector('.palco');
  const linha = document.getElementById('linha');
  if (!palco || !linha) return;
  const cv = document.createElement('canvas');
  cv.className = 'poeira'; cv.setAttribute('aria-hidden', 'true');
  palco.prepend(cv);
  const cx = cv.getContext('2d');
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('movimento');
  const L = linha.getTotalLength();
  let W, H, parts = [], vivo = true, mx = 0, my = 0, tmx = 0, tmy = 0, celular;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  function pontoNaLinha(f) {
    const p = linha.getPointAtLength(f * L);
    const m = linha.getScreenCTM(), r = cv.getBoundingClientRect();
    return { x: p.x * m.a + p.y * m.c + m.e - r.left, y: p.x * m.b + p.y * m.d + m.f - r.top };
  }
  const qs = new URLSearchParams(location.search), capT = qs.has('t') ? parseFloat(qs.get('t')) : null;
  let semente = 7;
  const rnd = capT !== null ? () => ((semente = (semente * 16807) % 2147483647) / 2147483647) : Math.random;
  function montar() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    celular = W < 860;
    semente = 7;
    const N = celular ? 46 : Math.round(clamp(W * H / 11000, 80, 140));
    parts = [];
    for (let i = 0; i < N; i++) {
      const z = rnd(), f = rnd(), alvo = pontoNaLinha(f);
      parts.push({
        x0: rnd() * W, y0: rnd() * H, z, f, ax: alvo.x, ay: alvo.y,
        vx: (rnd() - .5) * .12, vy: -(.05 + rnd() * .16),
        r: .6 + z * 1.6, ph: rnd() * 6.283,
        claro: rnd() < .35, pousa: rnd() < (celular ? .5 : .62)
      });
    }
  }
  function recalcularAlvos() { parts.forEach(q => { const a = pontoNaLinha(q.f); q.ax = a.x; q.ay = a.y; }); }

  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tmx = e.clientX / innerWidth - .5; tmy = e.clientY / innerHeight - .5;
  });
  new IntersectionObserver(es => { vivo = es[0].isIntersecting; if (vivo && !reduzido) requestAnimationFrame(quadro); })
    .observe(palco);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && vivo && !reduzido) requestAnimationFrame(quadro); });
  let cont = 0;
  addEventListener('resize', () => { montar(); });

  const t0p = performance.now();
  const mod = (v, m) => ((v % m) + m) % m;
  function quadro(agoraReal) {
    const agora = capT !== null ? capT : agoraReal - t0p;
    const cs = getComputedStyle(root);
    const p = parseFloat(cs.getPropertyValue('--p')) || 0;
    const ent = parseFloat(cs.getPropertyValue('--in')) || 0;
    const d = reduzido ? 1 : Math.min(1, .12 + p / .85 * .88) * ent;   // quanto da linha já foi desenhado
    if (++cont % 30 === 0) recalcularAlvos();                          // a linha acompanha o layout
    mx += (tmx - mx) * .04; my += (tmy - my) * .04;
    cx.clearRect(0, 0, W, H);
    for (const q of parts) {
      // deriva lenta para cima, como poeira na luz (posição em função do tempo)
      q.x = mod(q.x0 + q.vx * .06 * agora + Math.sin(agora * .0004 + q.ph) * 14 + 10, W + 20) - 10;
      q.y = mod(q.y0 + q.vy * .06 * (.5 + q.z) * agora + 10, H + 20) - 10;
      // pousa na linha quando o desenho passa pelo lugar dele
      const k = q.pousa ? ease(clamp((d - q.f) * 6)) : 0;
      const jx = Math.sin(agora * .0011 + q.ph) * 2.2, jy = Math.cos(agora * .0009 + q.ph) * 2.2;
      const px = q.x + (q.ax + jx - q.x) * k + mx * (6 + q.z * 18) * (1 - k);
      const py = q.y + (q.ay + jy - q.y) * k + my * (4 + q.z * 12) * (1 - k) - p * q.z * 60 * (1 - k);
      const a = (.18 + q.z * .42) * (1 - k * .15) * (.6 + .4 * Math.sin(agora * .0006 + q.ph) ** 2) * ent + k * .35;
      cx.globalAlpha = Math.min(.9, a);
      cx.fillStyle = q.claro ? '#E8C9A5' : '#A8703F';
      cx.beginPath(); cx.arc(px, py, q.r * (1 + k * .25), 0, 6.283); cx.fill();
      if (q.claro && q.z > .62) {                                      // brilho suave nas mais próximas
        cx.globalAlpha = Math.min(.9, a) * .18;
        cx.beginPath(); cx.arc(px, py, q.r * 3.2, 0, 6.283); cx.fill();
      }
    }
    if (!reduzido && vivo && !document.hidden) requestAnimationFrame(quadro);
  }
  montar();
  requestAnimationFrame(quadro);
})();

// Profundidade leve no resto da página: fotos e cartões andam um pouco mais devagar que o texto.
(() => {
  const root = document.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches && !root.classList.contains('movimento')) return;
  if (root.classList.contains('estatico')) return;
  const els = [...document.querySelectorAll('[data-prof]')];
  let pend = false;
  function aplicar() {
    pend = false;
    const h = innerHeight;
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > h + 200) return;
      const c = (r.top + r.height / 2 - h / 2) / h;     // -1 em cima, +1 embaixo
      el.style.setProperty('--py', (c * parseFloat(el.dataset.prof)).toFixed(1) + 'px');
    });
  }
  addEventListener('scroll', () => { if (!pend) { pend = true; requestAnimationFrame(aplicar); } }, { passive: true });
  aplicar();
})();

// Captura (só para gravar a prévia): ?yf=0.5 rola até a fração da página.
(() => {
  const yf = new URLSearchParams(location.search).get('yf');
  if (yf === null) return;
  addEventListener('load', () => {
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * parseFloat(yf));
  });
})();
