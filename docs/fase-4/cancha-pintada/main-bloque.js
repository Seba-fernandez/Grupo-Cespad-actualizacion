/* ------------------------------------------------------------
   06b. CANCHA PINTADA — la mitad de la cancha del deporte activo, vista
   desde arriba, en el fondo de Deportes (§2.21). Medidas en metros
   (fuentes en docs/fase-4/firma/firma.md): x a lo ancho de la cancha, y
   desde la línea de fondo (arriba) hasta la mitad o la red (abajo).
   Sumar un deporte = sumar su entrada acá y su tab. Cada trazo es
   [d, y0, y1, tipo]: y0/y1 ordenan el pintado de arriba hacia abajo;
   tipo 'pt' = punto y 'ra' = rayado (aparecen por opacidad).
   ------------------------------------------------------------ */
const CANCHAS = (() => {
  const f = (n) => +n.toFixed(3);
  const H = (a, y, x1 = 0, x2 = a) => [`M${x1} ${y}H${x2}`, y, y];
  const V = (x, y1, y2) => [`M${x} ${y1}V${y2}`, y1, y2];
  // Fondo + laterales en tres trazos finos: cada uno repinta sólo su franja, no toda la cancha.
  const U = (a, h) => [H(a, 0), V(0, 0, h), V(a, 0, h)];
  // Arco de centro (cx,cy) y radio r entre dos ángulos (grados, y hacia abajo).
  const P = (cx, cy, r, g) => `${f(cx + r * Math.cos(g * Math.PI / 180))} ${f(cy + r * Math.sin(g * Math.PI / 180))}`;
  const arco = (cx, cy, r, g1, g2) => `M${P(cx, cy, r, g1)}A${r} ${r} 0 0 ${g2 > g1 ? 1 : 0} ${P(cx, cy, r, g2)}`;
  const punto = (x, y) => [`M${x} ${y}h.001`, y, y, 'pt'];
  return {
    // FIP: 20 × 10 m; servicio a 6,95 m de la red; la central pasa 0,20 m la línea.
    padel: { a: 10, h: 10, d: [...U(10, 10), H(10, 3.05), V(5, 2.85, 10), H(10, 10)] },
    // ITF: 10,97 m (individual 8,23); media cancha 11,885 m; servicio a 6,40 m de la red.
    tenis: { a: 10.97, h: 11.885, d: [...U(10.97, 11.885), V(1.37, 0, 11.885), V(9.6, 0, 11.885),
      H(10.97, 5.485, 1.37, 9.6), V(5.485, 5.485, 11.885), V(5.485, 0, 0.1), H(10.97, 11.885)] },
    // IFAB: 68 × 52,5 m (media cancha); áreas 16,5 y 5,5 m; punto a 11 m; arco y círculo de 9,15 m.
    futbol: { a: 68, h: 52.5, d: [...U(68, 52.5),
      ['M13.84 0V16.5H54.16V0', 0, 16.5], ['M24.84 0V5.5H43.16V0', 0, 5.5],
      ['M26.69 16.5A9.15 9.15 0 0 0 41.31 16.5', 16.5, 20.15],
      [arco(0, 0, 1, 0, 90), 0, 1], [arco(68, 0, 1, 180, 90), 0, 1],
      ['M24.85 52.5A9.15 9.15 0 0 1 43.15 52.5', 43.35, 52.5],
      H(68, 52.5), punto(34, 11), punto(34, 52.5)] },
    // World Rugby: in-goal de 10 m; 22 m desde la línea de try; 10 m cortada; mitad a 60 m.
    rugby: { a: 70, h: 60, d: [...U(70, 60), H(70, 10), H(70, 32),
      [Array.from({ length: 7 }, (_, i) => `M${2.5 + i * 10} 50h5`).join(''), 50, 50, 'ra'], H(70, 60)] },
    // FIH: 55 × 45,7 m (media cancha); línea de 22,9 m; área de 14,63 m; punto a 6,475 m.
    hockey: { a: 55, h: 45.7, d: [...U(55, 45.7), H(55, 22.9),
      ['M11.04 0A14.63 14.63 0 0 0 25.67 14.63H29.33A14.63 14.63 0 0 0 43.96 0', 0, 14.63],
      ['M6.04 0A19.63 19.63 0 0 0 25.67 19.63H29.33A19.63 19.63 0 0 0 48.96 0', 0, 19.63, 'ra', '.3 3'],
      punto(27.5, 6.475), H(55, 45.7)] },
  };
})();

function initCancha(section) {
  const capa = $('.deportes-cancha', section);
  if (!capa) return null;
  const NS = 'http://www.w3.org/2000/svg';
  const f4 = (n) => +n.toFixed(4);
  let visto = false, actual = 'padel', ancho = 0;

  // Un <div><svg> por deporte (el div se desvanece: opacity la hace el compositor). Pádel ya viene en el HTML; los demás se arman acá.
  for (const [id, c] of Object.entries(CANCHAS)) {
    if ($(`[data-cancha="${id}"]`, capa)) continue;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('preserveAspectRatio', 'xMinYMin slice');
    c.d.forEach(([d, , , tipo, trazos]) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      if (tipo) p.setAttribute('class', tipo);
      if (trazos) p.setAttribute('stroke-dasharray', trazos);
      else p.setAttribute('pathLength', '1');
      svg.append(p);
    });
    const div = document.createElement('div');
    div.dataset.cancha = id;
    div.append(svg);
    capa.append(div);
  }

  // Escala: el ancho de la sección = el ancho de la cancha; trazo de 3 px en celu y 4 en compu.
  function medir() {
    const w = section.clientWidth;
    if (!w || w === ancho) return;
    ancho = w;
    const px = w < 768 ? 3 : 4, m = px + 1;
    for (const [id, c] of Object.entries(CANCHAS)) {
      const k = (w - 2 * m) / c.a, svg = $(`[data-cancha="${id}"] svg`, capa);   // k: px por metro
      svg.style.setProperty('--sw', f4(px / k));
      svg.setAttribute('viewBox', `${f4(-m / k)} ${f4(-m / k)} ${f4(w / k)} ${f4(8 * c.a)}`);
    }
  }
  new ResizeObserver(medir).observe(section);

  // De arriba hacia abajo: cada trazo arranca con un retardo según su altura.
  function pintar() {
    if (REDUCED_MOTION) return;
    const { h, d } = CANCHAS[actual];
    $$(`[data-cancha="${actual}"] path`, capa).forEach((el, i) => {
      const [, y0, y1] = d[i], retardo = (y0 / h) * 520, dur = 380 + ((y1 - y0) / h) * 420;
      el.animate(
        el.classList.contains('pt') || el.classList.contains('ra')
          ? [{ opacity: 0 }, { opacity: 1 }]
          : [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }],
        { duration: dur, delay: retardo, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)', fill: 'backwards' });
    });
  }

  function mostrar(sport) {
    if (!CANCHAS[sport] || sport === actual) return;
    actual = sport;
    $$('[data-cancha]', capa).forEach((s) => s.classList.toggle('is-on', s.dataset.cancha === sport));
    if (visto) pintar();
  }

  medir();
  // Primera vez: se pinta al entrar la sección en pantalla.
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect(); visto = true; pintar();
  }, { threshold: 0.3 }).observe(section);
  return { mostrar };
}

