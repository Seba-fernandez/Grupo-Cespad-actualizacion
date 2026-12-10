/* Maqueta S1 · la cancha del deporte activo se dibuja en el fondo de Deportes.
   Se inyecta con capturas.py --js (no toca main.js): observa aria-selected
   de los tabs. Medidas en metros, con fuente en firma.md. */
(() => {
  const sec = document.querySelector('#deportes');
  if (!sec || sec.querySelector('.s1-cancha')) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';

  // Primitivas en metros: x a lo largo, y a lo ancho.
  const L = (x1, y1, x2, y2) => `M${x1} ${y1}L${x2} ${y2}`;
  const R = (x, y, w, h) => `M${x} ${y}L${+(x + w).toFixed(3)} ${y}L${+(x + w).toFixed(3)} ${+(y + h).toFixed(3)}L${x} ${+(y + h).toFixed(3)}Z`;
  const A = (cx, cy, r, a1, a2) => {            // arco de a1 a a2 (grados, sentido horario)
    const p = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)].map(v => +v.toFixed(3));
    const [x1, y1] = p(a1), [x2, y2] = p(a2);
    return `M${x1} ${y1}A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const C = (cx, cy, r) => A(cx, cy, r, -90, 89.99) + A(cx, cy, r, 90, 269.99).replace('M', 'L');
  const espejo = (Lc, d) => d.replace(/([ML])(-?[\d.]+) /g, (m, c, x) => `${c}${(Lc - x).toFixed(3)} `)
                             .replace(/A([\d.]+) ([\d.]+) 0 (\d) 1 (-?[\d.]+) /g, (m, r, r2, big, x) => `A${r} ${r2} 0 ${big} 0 ${(Lc - x).toFixed(3)} `);
  const ambos = (Lc, ds) => ds.flatMap(d => [d, espejo(Lc, d)]);
  const punto = 'punto';                         // marca: radio en px fijo

  const CANCHAS = {
    // FIP: 20 × 10 m interior; servicio a 6,95 m de la red; central +0,20 m.
    padel: { l: 20, a: 10, d: [
      R(0, 0, 20, 10), L(10, 0, 10, 10),
      ...ambos(20, [L(3.05, 0, 3.05, 10), L(2.85, 5, 10, 5)]),
    ] },
    // ITF: 23,77 × 10,97 m (individual 8,23); servicio a 6,40 m; marca central 10 cm.
    tenis: { l: 23.77, a: 10.97, d: [
      R(0, 0, 23.77, 10.97), L(11.885, 0, 11.885, 10.97),
      L(0, 1.37, 23.77, 1.37), L(0, 9.6, 23.77, 9.6), L(5.485, 5.485, 18.285, 5.485),
      ...ambos(23.77, [L(5.485, 1.37, 5.485, 9.6), L(0, 5.485, 0.1, 5.485)]),
    ] },
    // IFAB Ley 1: 105 × 68 m (dentro del rango internacional 100–110 × 64–75).
    futbol: { l: 105, a: 68, d: [
      R(0, 0, 105, 68), L(52.5, 0, 52.5, 68), C(52.5, 34, 9.15), [punto, 52.5, 34],
      ...ambos(105, [
        R(0, 13.84, 16.5, 40.32), R(0, 24.84, 5.5, 18.32),
        A(11, 34, 9.15, -53.06, 53.06), A(0, 0, 1, 0, 90), A(0, 68, 1, -90, 0),
      ]),
      [punto, 11, 34], [punto, 94, 34],
    ] },
    // World Rugby Ley 1: juego 100 × 70 m; in-goal 10 m (rango 6–22 m).
    rugby: { l: 120, a: 70, d: [
      R(0, 0, 120, 70), L(60, 0, 60, 70), L(59.75, 35, 60.25, 35),
      ...ambos(120, [L(10, 0, 10, 70), L(32, 0, 32, 70)]),
      ...[50, 70].flatMap(x => Array.from({ length: 7 }, (_, i) => L(x, 2.5 + i * 10, x, 7.5 + i * 10))),
    ] },
    // FIH Rules of Hockey 2026: 91,40 × 55,00 m; línea de 22,90 m; área 14,63 m; punto 6,475 m.
    hockey: { l: 91.4, a: 55, d: [
      R(0, 0, 91.4, 55), L(45.7, 0, 45.7, 55), [punto, 45.7, 27.5],
      ...ambos(91.4, [
        L(22.9, 0, 22.9, 55),
        A(0, 25.67, 14.63, -90, 0).replace(/^M[^A]+/, 'M0 11.04') + `L14.63 29.33` + A(0, 29.33, 14.63, 0, 90).replace(/^M[^A]+/, ''),
        ...rayado(19.63),
      ]),
      [punto, 6.475, 27.5], [punto, 84.925, 27.5],
    ] },
  };

  // Línea cortada de hockey: 300 mm de trazo, 3 m de hueco, desde el centro del área.
  function rayado(r) {
    const y1 = 25.67, y2 = 29.33, recta = y2 - y1, arco = Math.PI * r / 2;
    const en = s => {                             // s: metros desde el centro, + hacia y mayor
      const t = Math.abs(s), sg = Math.sign(s) || 1;
      if (t <= recta / 2) return [r, 27.5 + s];
      const ang = (t - recta / 2) / r;            // radianes recorridos sobre el cuarto de círculo
      return [r * Math.cos(ang), (sg > 0 ? y2 : y1) + sg * r * Math.sin(ang)];
    };
    const out = [], max = recta / 2 + arco;
    for (let c = 0; c + 0.15 <= max; c += 3.3) {
      for (const sg of c ? [1, -1] : [1]) {
        const a = en(sg * (c - 0.15)), b = en(sg * (c + 0.15));
        if (a[0] < 0.05 || b[0] < 0.05) continue;
        out.push(L(+a[0].toFixed(3), +a[1].toFixed(3), +b[0].toFixed(3), +b[1].toFixed(3)));
      }
    }
    return out;
  }

  // Tres capas con el mismo dibujo y las mismas coordenadas (las de la sección):
  // detrás del panel (márgenes), sobre el vidrio del panel y sobre el fondo de la
  // card, siempre debajo de tabs, foto y textos. Juntas se leen como una sola cancha.
  const panel = sec.querySelector('.deportes-panel'), card = sec.querySelector('.deportes-card');
  const padres = [sec, panel, card];
  const capas = padres.map(padre => {
    const c = document.createElement('div');
    c.className = 's1-cancha';
    c.setAttribute('aria-hidden', 'true');
    padre.prepend(c);
    return c;
  });
  let svgs = {};

  function armar() {
    const sr = sec.getBoundingClientRect(), pr = panel.getBoundingClientRect();
    const hd = sec.querySelector('.section-header').getBoundingClientRect();
    const cw = sr.width, ch = sr.height;
    const vertical = ch > cw * 1.15;
    // La cancha enmarca el panel: una línea en el aire entre la bajada y el panel,
    // la otra debajo del panel. El título queda limpio.
    const m = vertical ? 12 : 24;
    const top = (hd.bottom + pr.top) / 2 - sr.top, bot = pr.bottom - sr.top + 0.4 * (sr.bottom - pr.bottom);
    // La capa de atrás no se pinta debajo del panel: así el vidrio (backdrop-filter)
    // no se recalcula en cada cuadro de la animación.
    const [l, t, r, b] = [pr.left - sr.left, pr.top - sr.top, pr.right - sr.left, pr.bottom - sr.top].map(Math.round);
    capas[0].style.clipPath = `polygon(evenodd, 0 0, ${cw}px 0, ${cw}px ${ch}px, 0 ${ch}px, 0 0, ${l}px ${t}px, ${l}px ${b}px, ${r}px ${b}px, ${r}px ${t}px, ${l}px ${t}px)`;
    // Si el panel no recorta (compu), su capa ya cubre toda la sección y la de atrás sobra.
    capas[0].hidden = getComputedStyle(panel).overflow === 'visible';
    capas.forEach((c, i) => {
      if (!i) return;
      const r = padres[i].getBoundingClientRect();
      Object.assign(c.style, { inset: 'auto', left: `${sr.left - r.left}px`, top: `${sr.top - r.top}px`, width: `${cw}px`, height: `${ch}px` });
    });
    svgs = {};
    for (const capa of capas) {
      capa.textContent = '';
      for (const [id, c] of Object.entries(CANCHAS)) {
        const w = vertical ? c.a : c.l, h = vertical ? c.l : c.a;
        const k = Math.min((cw - 2 * m) / w, (bot - top) / h); // px por metro
        const ox = (cw - w * k) / 2, oy = top + (bot - top - h * k) / 2;
        const svg = document.createElementNS(NS, 'svg');
        svg.setAttribute('viewBox', `${-ox / k} ${-oy / k} ${cw / k} ${ch / k}`);
        const g = document.createElementNS(NS, 'g');
        if (vertical) g.setAttribute('transform', 'matrix(0 1 1 0 0 0)');
        g.setAttribute('stroke-width', (1.6 / k).toFixed(4));
        for (const d of c.d) {
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', Array.isArray(d) ? C(d[1], d[2], 1.8 / k) : d);
          if (Array.isArray(d)) p.classList.add('es-punto');
          p.setAttribute('pathLength', '1');
          g.append(p);
        }
        svg.append(g);
        capa.append(svg);
        (svgs[id] ||= []).push(svg);
      }
    }
  }

  let medida = '';
  function mostrar(id, animar) {
    // Se arma recién al usarse: el CSS de la maqueta puede llegar después de este JS.
    const m = `${sec.offsetWidth}x${sec.offsetHeight}`;
    if (m !== medida && capas[0].clientWidth) { medida = m; armar(); }
    if (!svgs[id]) return;
    for (const [k, lista] of Object.entries(svgs)) lista.forEach(s => s.classList.toggle('is-on', k === id));
    actual = id;
    if (!animar || quieto) return;
    for (const p of svgs[id].filter(s => !s.parentElement.hidden).flatMap(s => [...s.querySelectorAll('path')])) {
      p.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: 1000, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'backwards' });
    }
  }
  const activo = () => document.querySelector('.deportes-tab[aria-selected="true"]')?.dataset.sport || 'padel';

  new MutationObserver(() => { const id = activo(); if (visto && id !== actual) mostrar(id, true); })
    .observe(sec.querySelector('.deportes-tabs'), { subtree: true, attributes: true, attributeFilter: ['aria-selected'] });
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect(); visto = true; mostrar(activo(), true);
  }, { threshold: 0.35 }).observe(sec);
  let rz;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (actual) mostrar(actual, false); }, 200); });
  window.__s1 = { mostrar, svgs };
})();
