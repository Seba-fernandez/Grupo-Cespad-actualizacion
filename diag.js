/* DIAGNÓSTICO TEMPORAL (ronda 7, esqueletos). Se borra antes del commit final.
   Sólo actúa con ?diag en la dirección. Registra cuadro a cuadro durante 4 s
   lo que se ve en pantalla al cargar en un ancla o al saltar con el menú. */
(function () {
  if (!/[?&]diag/.test(location.search)) return;
  const T0 = performance.now();
  const t = () => Math.round(performance.now() - T0);
  const log = [];
  const add = (s) => log.push(t() + ' ' + s);
  const modo = (location.search.match(/diag=([a-z0-9-]+)/) || [])[1] || 'carga';
  add('modo ' + modo + ' hash ' + location.hash);

  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => add('paint ' + e.name)))
      .observe({ type: 'paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => add('lcp ' + (e.element && (e.element.className || e.element.tagName)) + ' ' + Math.round(e.startTime))))
      .observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => {
      const src = (e.sources || []).map((s) => {
        const n = s.node; if (!n) return '?';
        const el = n.nodeType === 1 ? n : n.parentElement;
        return (el && (el.id || el.className || el.tagName)).toString().slice(0, 40) + ' dy' + Math.round(s.currentRect.y - s.previousRect.y) + ' dh' + Math.round(s.currentRect.height - s.previousRect.height);
      }).join(' | ');
      add('shift ' + e.value.toFixed(4) + (e.hadRecentInput ? ' (input)' : '') + ' ' + src);
    })).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver((l) => l.getEntries().forEach((e) => {
      const n = e.name.split('/').pop();
      if (/styles\.css|main\.js|nubes|cancha-viva|textura|nosotros|padel-verde|parquizacion|aereo|woff2/.test(n))
        add('res ' + n + ' fin ' + Math.round(e.responseEnd));
    })).observe({ type: 'resource', buffered: true });
  } catch (_) { /* sin PO */ }

  const vh = () => innerHeight;
  const enPantalla = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < vh() && r.width > 0; };
  let prev = '';
  const muestra = () => {
    const sec = document.querySelector('.nosotros');
    const css = sec ? getComputedStyle(sec).paddingTop : '-';
    const partes = ['y' + Math.round(scrollY), 'css' + (css === '0px' ? 'NO' : 'si')];
    const h = location.hash && document.querySelector(location.hash);
    if (h) partes.push('obj' + Math.round(h.getBoundingClientRect().top));
    const ocultos = [...document.querySelectorAll('[data-reveal]')].filter((el) => enPantalla(el) && +getComputedStyle(el).opacity < 0.98);
    partes.push('reveal0:' + ocultos.length + (ocultos.length ? '(' + ocultos.map((e) => (e.className || e.tagName).toString().split(' ')[0].slice(0, 18)).join(',') + ')' : ''));
    const lineas = [...document.querySelectorAll('.sp-mask > *')].filter((el) => enPantalla(el.parentElement) && /matrix/.test(getComputedStyle(el).transform) && getComputedStyle(el).transform !== 'matrix(1, 0, 0, 1, 0, 0)');
    partes.push('titulosOcultos:' + lineas.length);
    const imgs = [...document.querySelectorAll('main img')].filter((i) => enPantalla(i) && !(i.complete && i.naturalWidth));
    partes.push('imgSinCargar:' + imgs.length + (imgs.length ? '(' + imgs.map((i) => i.src.split('/').pop()).join(',') + ')' : ''));
    const cv = [...document.querySelectorAll('.cv-auto:not([hidden])')].map((s) => (s.firstElementChild && s.firstElementChild.checkVisibility && !s.firstElementChild.checkVisibility({ contentVisibilityAuto: true })) ? 'x' : 'r').join('');
    partes.push('cv:' + cv);
    partes.push('canvas:' + [...document.querySelectorAll('canvas')].map((c) => c.className.split(' ')[0] + (enPantalla(c) ? '*' : '')).join(','));
    const s = partes.join(' ');
    if (s !== prev) { add(s); prev = s; }
  };

  const fin = () => {
    const pre = document.createElement('pre');
    pre.id = 'diag-out';
    pre.setAttribute('aria-label', 'diag');
    const alturas = [...document.querySelectorAll('main > section:not([hidden]), main > .marquee-specs')].map((x) => (x.id || x.className.split(' ')[0]) + ':' + Math.round(x.getBoundingClientRect().height)).join(' ');
    pre.textContent = 'DIAG\n' + log.join('\n') + '\nALTURAS ' + innerWidth + ' ' + alturas;
    pre.style.cssText = 'position:fixed;inset:auto 0 0 auto;max-width:40vw;max-height:30vh;overflow:auto;font:10px monospace;background:#000;color:#0f0;z-index:99999;margin:0;white-space:pre-wrap';
    document.body.appendChild(pre);
    document.title = 'DIAG LISTO';
  };

  let corriendo = true;
  const loop = () => { if (!corriendo) return; try { muestra(); } catch (e) { add('err ' + e.message); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  document.addEventListener('DOMContentLoaded', () => add('DOMContentLoaded'));
  addEventListener('load', () => {
    add('load');
    // Vista de prueba: placas de esqueleto forzadas (nunca se van).
    if (/esq=ver/.test(location.search)) document.querySelectorAll('[data-esq]').forEach((m) => {
      const p = document.createElement('span'); p.className = 'esq'; m.querySelector('img').after(p);
    });
    // Modo salto: simula un clic en el menú / scroll rápido a una sección lejana.
    const k = modo.match(/^menu-(.+)$/);
    if (k) setTimeout(() => { add('CLIC menú ' + k[1]); document.querySelector('a[href="#' + k[1] + '"]').click(); }, 400);
    if (modo === 'paso') setTimeout(() => {
      add('PASO: 30 px por cuadro');
      let n = 0; const paso = () => { scrollBy(0, 30); if (++n < 90) requestAnimationFrame(paso); }; requestAnimationFrame(paso);
    }, 400);
    const m = modo.match(/^salto-(.+)$/);
    if (m) setTimeout(() => {
      const dest = document.getElementById(m[1]) || document.querySelector('.' + m[1]);
      add('SALTO a ' + m[1]);
      scrollTo({ top: dest.getBoundingClientRect().top + scrollY - 80, behavior: 'instant' });
    }, 400);
  });
  setTimeout(() => { corriendo = false; fin(); }, /salto|menu|paso/.test(modo) ? 4000 : 3000);
})();
