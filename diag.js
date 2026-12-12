/* Diagnóstico temporal de la ronda 8 (inmersión). Sólo carga con ?diag.
   Se borra antes de terminar la ronda. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:99999;max-width:46vw;max-height:60vh;overflow:auto;background:rgba(0,0,0,.85);color:#0f0;font:11px/1.35 monospace;padding:6px;white-space:pre-wrap;';
  const out = document.createElement('pre');
  out.id = 'diag-out';
  const log = (t) => { out.textContent += t + '\n'; };
  const mk = (txt, fn) => {
    const b = document.createElement('button');
    b.textContent = txt;
    b.style.cssText = 'font:11px monospace;margin:2px;padding:2px 4px;';
    b.addEventListener('click', (e) => { e.stopPropagation(); fn(); });
    panel.append(b);
  };
  if (q.has('limpio')) panel.style.opacity = '0';
  document.body.append(panel);
  panel.append(out);

  const H = () => parseFloat(getComputedStyle(document.querySelector('.site-header')).height);
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const quieto = async () => {
    let y = scrollY, igual = 0;
    while (igual < 12) { await espera(25); if (Math.abs(scrollY - y) < 0.1) igual++; else { igual = 0; y = scrollY; } }
  };
  const medirViaje = async (accion) => {
    const marcas = [];
    let corre = true;
    const rf = (t) => { marcas.push(t); if (corre) requestAnimationFrame(rf); };
    requestAnimationFrame(rf);
    const t0 = performance.now();
    accion();
    await quieto();
    corre = false;
    let gap = 0;
    for (let i = 1; i < marcas.length; i++) gap = Math.max(gap, marcas[i] - marcas[i - 1]);
    return { dur: Math.round(performance.now() - t0 - 300), gap: Math.round(gap) };
  };
  const ir0 = (y) => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, y); document.documentElement.style.scrollBehavior = ''; };
  const max = () => document.documentElement.scrollHeight - innerHeight;

  const anclas = async () => {
    out.textContent = 'H=' + H() + ' vh=' + innerHeight + '\n';
    const links = [...document.querySelectorAll('a[href^="#"]')].filter((a) => a.offsetParent && !a.classList.contains('skip-link'));
    const casos = [['#nosotros', 'nav'], ['#deportes', 'nav'], ['#parquizacion', 'nav'], ['#contacto', 'nav'], ['#hero', 'logo']];
    for (const [href] of casos) {
      for (const desde of ['arriba', 'abajo']) {
        ir0(desde === 'arriba' ? 0 : max());
        await espera(400);
        const a = links.find((l) => l.getAttribute('href') === href);
        const el = document.querySelector(href);
        const r = await medirViaje(() => a.click());
        const top = el.getBoundingClientRect().top;
        const esperado = href === '#hero' ? 0 : H();
        log(`${href} desde ${desde}: top=${top.toFixed(1)} (esp ${esperado}) err=${(top - esperado).toFixed(1)} dur=${r.dur} gapMax=${r.gap} foco=${document.activeElement === el}`);
      }
    }
    // íconos del hero
    ir0(0); await espera(400);
    const ico = document.querySelector('[data-sport-goto="tenis"]');
    const dep = document.querySelector('#deportes');
    const r = await medirViaje(() => ico.click());
    log(`icono tenis: top=${dep.getBoundingClientRect().top.toFixed(1)} err=${(dep.getBoundingClientRect().top - H()).toFixed(1)} dur=${r.dur} gap=${r.gap} tab=${document.querySelector('#tab-tenis').getAttribute('aria-selected')}`);
    // CTA del cierre y de parquización
    for (const sel of ['.cierre .btn', '.parquizacion .btn', '.hero-content .btn', '.vs-pie a', '.scroll-arrow']) {
      const a = document.querySelector(sel);
      if (!a) continue;
      const el = document.querySelector(a.getAttribute('href'));
      ir0(Math.max(0, a.getBoundingClientRect().top + scrollY - innerHeight / 2));
      await espera(400);
      const rr = await medirViaje(() => a.click());
      log(`${sel} -> ${a.getAttribute('href')}: err=${(el.getBoundingClientRect().top - H()).toFixed(1)} dur=${rr.dur} gap=${rr.gap}`);
    }
    log('FIN-ANCLAS');
  };
  mk('anclas', anclas);

  const cartas = () => {
    out.textContent = 'y=' + Math.round(scrollY) + ' vh=' + innerHeight + '\n';
    document.querySelectorAll('main > *:not([hidden])').forEach((s) => {
      const r = s.getBoundingClientRect();
      if (r.bottom < -innerHeight || r.top > 2 * innerHeight) return;
      const v = s.querySelector(':scope > .carta-velo');
      log(`${s.className.split(' ')[0]}: top=${Math.round(r.top)} h=${Math.round(s.offsetHeight)} tf=${getComputedStyle(s).transform.replace('matrix', 'm')} velo=${v ? (+getComputedStyle(v).opacity).toFixed(2) : '-'}`);
    });
    log('hdr=' + getComputedStyle(document.querySelector('.site-header')).backgroundColor + ' cls=' + document.querySelector('.site-header').className);
    log('FIN-CARTAS');
  };
  mk('cartas', cartas);

  // Ubicar el borde de arriba de una sección en una fracción de la pantalla.
  const ubicar = (sel, f) => {
    const s = document.querySelector(sel);
    let y = 0; for (let n = s; n; n = n.offsetParent) y += n.offsetTop;
    ir0(y - innerHeight * f);
  };
  [['.marquee-specs', 0.5], ['.deportes', 0.5], ['.parquizacion', 0.5], ['.por-que', 0.5], ['.comparativa', 0.5], ['.proceso', 0.5], ['.cierre', 0.5], ['.contacto', 0.5], ['.deportes', 0.25], ['.contacto', 0.25]].forEach(([s, f]) => {
    mk(`${s.slice(1, 6)}@${f}`, () => ubicar(s, f));
  });
  if (q.get('ubicar')) {
    const [s, f] = q.get('ubicar').split(':');
    const correr = () => setTimeout(() => { ubicar('.' + s, parseFloat(f)); setTimeout(cartas, 400); }, 600);
    if (document.readyState === 'complete') correr(); else window.addEventListener('load', correr);
  }
  if (q.get('correr') === 'anclas') {
    const go = () => setTimeout(anclas, 1500);
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  }
  mk('tope', () => ir0(0));
  mk('fin', () => ir0(max()));
})();
