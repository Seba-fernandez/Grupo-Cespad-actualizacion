// Temporal (ronda 9): mide los saltos de diseño (CLS) de la portada al cargar
// y bajando hasta el final. Lo carga main.js sólo con ?medir-cls en la URL.
// Se borra antes de pasar la rama.
(function () {
  const h = innerHeight;
  const out = document.createElement('pre');
  out.style.cssText = 'position:fixed;left:0;right:0;bottom:0;max-height:55%;overflow:auto;margin:0;padding:10px;z-index:99999;background:rgba(0,0,0,.92);color:#0f0;font:12px/1.4 monospace;white-space:pre-wrap';
  const desc = (n) => {
    if (!n || !n.tagName) return '?';
    let s = n.tagName.toLowerCase();
    if (n.className && typeof n.className === 'string') s += '.' + n.className.trim().split(/\s+/).slice(0, 2).join('.');
    const p = n.parentElement;
    if (p && p.className && typeof p.className === 'string') s = p.tagName.toLowerCase() + '.' + p.className.trim().split(/\s+/)[0] + ' > ' + s;
    return s;
  };
  const ent = [];
  new PerformanceObserver((l) => l.getEntries().forEach((e) => ent.push(e))).observe({ type: 'layout-shift', buffered: true });
  const leer = (etapa, desde) => {
    let total = 0;
    const lista = [];
    ent.filter((e) => e.startTime >= desde && !e.hadRecentInput).forEach((e) => {
      total += e.value;
      lista.push(`${(e.startTime / 1000).toFixed(2)}s ${e.value.toFixed(4)} ` + (e.sources || []).map((s) => desc(s.node)).join(' | '));
    });
    return `${etapa}: CLS ${total.toFixed(4)} (${lista.length})\n` + lista.slice(0, 12).join('\n');
  };
  let txt = `ancho ${innerWidth} x ${h}\n`;
  setTimeout(() => {
    txt += leer('carga 0-6 s', 0) + '\n';
    document.body.append(out);
    out.textContent = txt;
    const t0 = performance.now();
    const fin = document.documentElement.scrollHeight;
    let y = 0;
    const paso = () => {
      y += h * 0.35;
      scrollTo({ top: y, behavior: 'instant' });
      if (y < fin) setTimeout(paso, 160);
      else setTimeout(() => { out.textContent = txt + leer('bajando', t0); scrollTo({ top: 0, behavior: 'instant' }); }, 1500);
    };
    paso();
  }, 6000);
})();
