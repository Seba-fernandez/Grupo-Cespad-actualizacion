// Temporal (ronda 9): mide los saltos de diseño (CLS) de la portada en un
// iframe del mismo origen, al cargar y bajando hasta el final. Se borra
// antes de pasar la rama.
(function () {
  const q = new URLSearchParams(location.search);
  const w = +(q.get('w') || 390), h = +(q.get('h') || 844);
  const f = document.createElement('iframe');
  f.style.cssText = `width:${w}px;height:${h}px;border:0;display:block`;
  f.src = '/?m=' + Date.now();
  document.body.prepend(f);
  const out = document.getElementById('out');
  const desc = (n) => {
    if (!n || !n.tagName) return '?';
    let s = n.tagName.toLowerCase();
    if (n.id) s += '#' + n.id;
    if (n.className && typeof n.className === 'string') s += '.' + n.className.trim().split(/\s+/).slice(0, 3).join('.');
    const p = n.parentElement;
    if (p) s = (p.className && typeof p.className === 'string' ? p.tagName.toLowerCase() + '.' + p.className.trim().split(/\s+/)[0] + ' > ' : '') + s;
    return s;
  };
  const leer = (etapa) => {
    const W = f.contentWindow;
    const lista = [];
    new W.PerformanceObserver(() => {}).observe({ type: 'layout-shift', buffered: true });
    const ent = W.performance.getEntriesByType('layout-shift');
    let total = 0;
    ent.forEach((e) => {
      if (e.hadRecentInput) return;
      total += e.value;
      lista.push(`${(e.startTime / 1000).toFixed(2)}s  ${e.value.toFixed(4)}  ` + (e.sources || []).map((s) => desc(s.node)).join(' | '));
    });
    return `${etapa}: CLS total ${total.toFixed(4)} (${lista.length} saltos)\n` + lista.join('\n');
  };
  let txt = `ancho ${w} x ${h}\n`;
  setTimeout(() => {
    txt += leer('al cargar (6 s)') + '\n\n';
    out.textContent = txt;
    const W = f.contentWindow;
    const fin = W.document.documentElement.scrollHeight;
    let y = 0;
    const paso = () => {
      y += h * 0.35;
      W.scrollTo(0, y);
      if (y < fin) setTimeout(paso, 140);
      else setTimeout(() => { out.textContent = txt + leer('después de bajar hasta el final'); }, 1500);
    };
    paso();
  }, 6000);
})();
