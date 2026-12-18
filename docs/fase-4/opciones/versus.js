// Maqueta fase 4: arma el "versus" con los textos que ya están en la página.
// window.__versus(selector): la Comparativa se coloca antes de `selector` y Por qué elegirnos desaparece.
// Las filas no llevan data-reveal: el observador ya corrió; en el HTML real sí van.
window.__versus = (antesDe) => {
  const sec = document.querySelector('.comparativa');
  const porQue = document.querySelector('.por-que');
  const items = [...porQue.querySelectorAll('.por-que-item:not([hidden])')];
  const desc = (i) => items[i].querySelector('.por-que-desc').innerHTML;
  const E = [...sec.querySelectorAll('.comparativa-col--estandar li')].map((l) => l.innerHTML);
  const P = [...sec.querySelectorAll('.comparativa-col--premium li')].map((l) => l.innerHTML);
  const headE = sec.querySelector('.comparativa-col--estandar .comparativa-heading');
  const headP = sec.querySelector('.comparativa-col--premium .comparativa-heading');
  const cont = sec.querySelector('.container');
  const pie = cont.querySelector('.comparativa-footer');

  // Dos íconos nuevos en el sprite (estructura e iluminación); los otros ya existen.
  const sprite = document.querySelector('#i-escudo').parentNode;
  sprite.insertAdjacentHTML('beforeend',
    '<symbol id="i-estructura" viewBox="0 0 24 24"><path d="M3 5h18M3 19h18M5 5v14M19 5v14M5 19 19 5"/></symbol>' +
    '<symbol id="i-luz" viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></symbol>');

  const filas = [
    { rot: 'Durabilidad', ico: 'i-escudo', e: null, p: desc(0) },
    { rot: 'Estructura', ico: 'i-estructura', e: E[0], p: P[0] },
    // El texto de Por qué elegirnos > Instalación: la 1.ª frase ya está en la fila de la Comparativa.
    { rot: 'Instalación', ico: 'i-herramienta', e: E[1], p: P[1] + ' ' + items[1].querySelector('.por-que-desc').textContent.replace(/^.*?\.\s*/, '') },
    { rot: 'Iluminación', ico: 'i-luz', e: E[2], p: P[2] },
    { rot: 'Postventa', ico: 'i-chat', e: E[3], p: P[3] },
  ];
  const lado = (cls, tag, html) =>
    `<div class="versus-lado versus-lado--${cls}${html ? '' : ' versus-lado--vacio'}"><span class="versus-tag">${tag}</span>` +
    (html ? `<p>${html}</p>` : '<p aria-label="Sin dato">—</p>') + '</div>';

  const wrap = document.createElement('div');
  wrap.className = 'versus-wrap';
  wrap.innerHTML =
    '<div class="versus-cabeza" aria-hidden="true"></div><ul class="versus" role="list">' +
    filas.map((f) =>
      '<li class="versus-fila comparativa-col">' +
        `<div class="versus-centro"><span class="versus-icono"><svg class="icon" aria-hidden="true"><use href="#${f.ico}"/></svg></span><h3 class="versus-rotulo">${f.rot}</h3></div>` +
        lado('estandar', headE.textContent, f.e) + lado('cespad', headP.textContent, f.p) +
      '</li>').join('') + '</ul>';
  const cab = wrap.querySelector('.versus-cabeza');
  cab.append(headE, document.createElement('span'), headP);

  cont.querySelector('.comparativa-grid').remove();
  cont.querySelector('.section-title').classList.remove('section-title--sm');
  const contPie = document.createElement('div');
  contPie.className = 'container versus-pie';
  contPie.append(pie);
  sec.classList.add('versus-seccion');
  sec.append(wrap, contPie);
  document.querySelector(antesDe).before(sec);
  porQue.remove();
};
// (evaluate invocaría la función si fuera el último valor)
null;
