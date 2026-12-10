// Fase 4 · impacto: tres cintas para el marquee. Maqueta inyectable (capturas.py --js).
// window.__cinta('a' | 'b' | 'c') rearma .marquee-specs. En producción el HTML va en index.html
// y el clon lo sigue haciendo initMarquee() de main.js (ya existe).
window.__cinta = (v) => {
  const sec = document.querySelector('.marquee-specs');
  const ico = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  let items = '';
  let etiqueta = '';
  let oculta = true; // b y c repiten contenido de la página: sólo decoran

  if (v === 'a') {
    // Medidas reglamentarias (fuentes en impacto.md). Información nueva: se lee.
    etiqueta = 'Medidas reglamentarias por deporte';
    oculta = false;
    const fichas = [
      ['i-padel', 'Pádel', '20 × 10 m', 'FIP'],
      ['i-tenis', 'Tenis', '23,77 × 10,97 m', 'ITF'],
      ['i-futbol', 'Fútbol', '105 × 68 m', 'FIFA'],
      ['i-hockey', 'Hockey', '91,40 × 55 m', 'FIH'],
      ['i-rugby', 'Rugby', '100 × 70 m', 'World Rugby'],
    ];
    items = fichas.map(([i, d, m, f]) =>
      `<li class="ct-ficha"><span class="ct-ico">${ico(i)}</span><span class="ct-dep">${d}</span>` +
      `<span class="ct-med">${m}</span><span class="ct-fuente">${f}</span></li>`).join('');
  } else if (v === 'b') {
    etiqueta = 'Colores de césped';
    const colores = ['Verde', 'Azul', 'Rojo', 'Terracota', 'Negro'];
    items = colores.map((c) =>
      `<li class="ct-pasto"><img src="img/pastos/${c.toLowerCase()}.webp" width="200" height="150" alt="" decoding="async">` +
      `<span class="ct-color">${c}</span></li>`).join('');
  } else {
    etiqueta = 'Grupo CESPAD';
    // Frases que ya están en la web (hero, Nosotros, cierre, Proyectos llave en mano).
    const frases = [
      ['i-padel', 'Grupo CESPAD'],
      ['i-futbol', 'Del club profesional al patio de tu casa'],
      ['i-tenis', 'El detalle es lo que dura'],
      ['i-hockey', 'Proyectos llave en mano'],
      ['i-rugby', 'Tu cancha, lista para jugar'],
    ];
    items = frases.map(([i, f], n) =>
      `<li class="ct-frase${n === 0 ? ' ct-frase--marca' : ''}"><span class="ct-ico">${ico(i)}</span>${f}</li>`).join('');
  }

  sec.className = `marquee-specs cinta cinta--${v}`;
  sec.setAttribute('aria-label', etiqueta);
  const track = sec.querySelector('.marquee-track');
  track.className = 'marquee-track';
  track.innerHTML = `<ul class="marquee-content" role="list"${oculta ? ' aria-hidden="true"' : ''}>${items}</ul>`;
  const lista = track.firstElementChild;
  const copia = lista.cloneNode(true);
  copia.setAttribute('aria-hidden', 'true');
  track.append(copia);
  // Velocidad constante en px/s (no en segundos por vuelta): misma calma con cualquier largo de contenido.
  const vel = { a: 38, b: 30, c: 42 }[v];
  track.style.setProperty('--dur', `${Math.round(lista.scrollWidth / vel)}s`);
  track.classList.add('is-ready');
};
null;
