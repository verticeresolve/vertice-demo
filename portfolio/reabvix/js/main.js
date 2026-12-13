// Reabvix · protótipo. A classe html.mov (posta no <head>) liga o movimento; html.parado mostra o estado final.
// Cabeçalho FIXO: fica sempre visível (não some ao rolar). Exceção deste site, decidida pelo Carlos em 11/12/2026.
(() => {
  const root = document.documentElement;
  const mov = root.classList.contains('mov');
  const cab = document.getElementById('cabecera');
  const botao = cab.querySelector('.menu-boton');
  const texto = botao.querySelector('.menu-txt');
  const menu = document.getElementById('menu');

  /* ---------- menu do celular e do tablet: botão com a palavra "Menu" ---------- */
  function abrir(sim) {
    cab.classList.toggle('aberto', sim);
    botao.setAttribute('aria-expanded', String(sim));
    texto.textContent = sim ? 'Fechar' : 'Menu';
    document.body.style.overflow = sim ? 'hidden' : '';
  }
  botao.addEventListener('click', () => abrir(!cab.classList.contains('aberto')));
  menu.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && cab.classList.contains('aberto')) { abrir(false); botao.focus(); }
  });
  matchMedia('(min-width:1340px)').addEventListener('change', e => { if (e.matches) abrir(false); });

  /* ---------- WhatsApp: número ainda não confirmado, o link não sai da página ---------- */
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.setAttribute('title', 'Número oficial do WhatsApp a confirmar com a clínica');
    a.addEventListener('click', e => e.preventDefault());
  });

  /* ---------- entradas calmas ao rolar (uma vez) e a linha das etapas ---------- */
  const etapas = [...document.querySelectorAll('.etapa')];
  etapas.forEach((el, i) => el.style.setProperty('--d', i * 220 + 'ms'));
  if (!mov || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.rev').forEach(el => el.classList.add('vis'));
    etapas.forEach(el => el.classList.add('on'));
  } else {
    const io = new IntersectionObserver(es => {
      let k = 0;
      es.filter(e => e.isIntersecting).forEach(e => {
        const el = e.target;
        if (!el.style.getPropertyValue('--rd')) el.style.setProperty('--rd', Math.min(k++, 3) * 80 + 'ms');
        el.classList.add('vis');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.rev').forEach(el => io.observe(el));
    const lista = document.getElementById('etapas');
    if (lista) {
      const ioE = new IntersectionObserver(es => {
        if (es.some(e => e.isIntersecting)) { etapas.forEach(el => el.classList.add('on')); ioE.disconnect(); }
      }, { rootMargin: '0px 0px -15% 0px' });
      ioE.observe(lista);
    }
  }

  /* ---------- cabeçalho: só ganha o fio de baixo mais forte depois de rolar (não se mexe) ---------- */
  const fio = () => cab.classList.toggle('solido', scrollY > 8);
  addEventListener('scroll', fio, { passive: true });
  fio();

  /* ---------- só para as capturas de conferência: ?yf=0.5 rola até a fração da página ---------- */
  const yf = new URLSearchParams(location.search).get('yf');
  if (yf !== null) addEventListener('load', () => {
    root.style.scrollBehavior = 'auto';
    scrollTo(0, (root.scrollHeight - innerHeight) * parseFloat(yf));
  });
})();
