// Fase 4 · impacto: la Comparativa como versus. Maqueta inyectable (capturas.py --js).
// Arma la sección con los textos que YA están en la página (no reescribe ninguna afirmación).
// window.__versus('v1' | 'v2'): reemplaza el contenido de .comparativa.
// window.__vsAntesDelCierre(): la mueve después de Proceso, pegada al cierre.
// En producción: el HTML va escrito en index.html y el toggle de V2 en main.js.
window.__versus = (variante) => {
  const sec = document.querySelector('.comparativa');
  const txt = (sel) => [...sec.querySelectorAll(sel)].map((el) => el.innerHTML.trim());
  const E = txt('.comparativa-col--estandar li');
  const C = txt('.comparativa-col--premium li');
  const titulo = sec.querySelector('.section-title').textContent.trim(); // "Cancha estándar vs cancha CESPAD"
  const bajada = sec.querySelector('.section-desc').innerHTML.trim();
  const pie = sec.querySelector('.comparativa-footer').innerHTML.trim();
  const [tE, tC] = titulo.split(/\s+vs\s+/i);

  // Dos íconos que faltan en el sprite (los mismos que ya vio Sebas en la maqueta O2).
  const sprite = document.querySelector('#i-escudo').parentNode;
  if (!document.querySelector('#i-estructura')) {
    sprite.insertAdjacentHTML('beforeend',
      '<symbol id="i-estructura" viewBox="0 0 24 24"><path d="M3 5h18M3 19h18M5 5v14M19 5v14M5 19 19 5"/></symbol>' +
      '<symbol id="i-luz" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></symbol>');
  }
  // [COPY] rótulos cortos nuevos, uno por fila (el resto es texto existente).
  const filas = [['Estructura', 'i-estructura'], ['Instalación', 'i-herramienta'], ['Iluminación', 'i-luz'], ['Postventa', 'i-chat']];
  const ico = (id) => `<svg class="icon" aria-hidden="true"><use href="#${id}"/></svg>`;
  const lista = (textos) => '<ul class="vs-lista" role="list">' + filas.map(([rot, id], i) =>
    `<li class="vs-item"><span class="vs-ico">${ico(id)}</span><span class="vs-rot">${rot}</span><p class="vs-txt">${textos[i]}</p></li>`).join('') + '</ul>';

  sec.className = `comparativa vs vs--${variante}`;
  sec.setAttribute('aria-labelledby', 'vs-titulo');
  sec.removeAttribute('aria-label');

  const fondo = '<div class="vs-fondo" aria-hidden="true"><i class="vs-f vs-f--e"></i><i class="vs-f vs-f--c"></i></div>';
  if (variante === 'v1') {
    sec.innerHTML = fondo +
      '<div class="vs-cancha">' +
        `<h2 class="vs-titulo" id="vs-titulo"><span class="vs-t vs-t--e">${tE}</span> <span class="vs-x">vs</span> <span class="vs-t vs-t--c">${tC}</span></h2>` +
        `<p class="vs-bajada">${bajada}</p>` +
        `<div class="vs-lado vs-lado--e comparativa-col"><h3 class="vs-sr">${tE}</h3>${lista(E)}</div>` +
        `<div class="vs-lado vs-lado--c comparativa-col"><h3 class="vs-sr">${tC.replace(/^c/, 'C')}</h3>${lista(C)}</div>` +
        `<p class="vs-pie">${pie}</p>` +
      '</div>';
    return;
  }

  // V2: un solo campo que se da vuelta. Por defecto, CESPAD.
  sec.innerHTML = fondo +
    '<div class="vs-cancha">' +
      `<h2 class="vs-titulo" id="vs-titulo"><span class="vs-t vs-t--e">${tE}</span> <span class="vs-x">vs</span> <span class="vs-t vs-t--c">${tC}</span></h2>` +
      `<p class="vs-bajada">${bajada}</p>` +
      '<div class="vs-toggle" role="group" aria-label="Elegí qué cancha ver">' +
        `<button type="button" class="vs-btn" data-lado="c" aria-pressed="true" aria-controls="vs-panel">${tC.replace(/^c/, 'C')}</button>` +
        `<button type="button" class="vs-btn" data-lado="e" aria-pressed="false" aria-controls="vs-panel">${tE}<span class="vs-btn-ico">${ico('i-flecha-der')}</span></button>` +
      '</div>' +
      '<div class="vs-panel comparativa-col" id="vs-panel" aria-live="polite">' +
        `<div class="vs-cara vs-cara--c">${lista(C)}</div>` +
        `<div class="vs-cara vs-cara--e" hidden>${lista(E)}</div>` +
      '</div>' +
      `<p class="vs-pie">${pie}</p>` +
    '</div>';
  sec.dataset.lado = 'c';
  const btns = [...sec.querySelectorAll('.vs-btn')];
  const caras = { c: sec.querySelector('.vs-cara--c'), e: sec.querySelector('.vs-cara--e') };
  const mostrar = (lado) => {
    if (sec.dataset.lado === lado) return;
    sec.dataset.lado = lado;
    sec.classList.add('vs-visto'); // el primer gesto apaga la invitación
    btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lado === lado)));
    caras.c.hidden = lado !== 'c';
    caras.e.hidden = lado !== 'e';
  };
  btns.forEach((b) => b.addEventListener('click', () => mostrar(b.dataset.lado)));
  window.__vsLado = mostrar; // para capturar el estado "Estándar"
};

window.__vsAntesDelCierre = () => document.querySelector('.cierre').before(document.querySelector('.comparativa'));
null;
