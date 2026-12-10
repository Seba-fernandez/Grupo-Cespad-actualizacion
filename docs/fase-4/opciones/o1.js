// O1 · Sólo reordenar: la Comparativa pasa justo antes del cierre (después de Proceso).
(() => {
  document.querySelector('.cierre').before(document.querySelector('.comparativa'));
})()
