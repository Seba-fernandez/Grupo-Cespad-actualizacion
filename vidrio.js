/* ============================================================
   vidrio.js — Vidrio flotante y lente del canto (Bloque 24)

   Port en JS plano de dos piezas de Bagués (src/lib/flotante.js y
   src/lib/vidrioLiquido.js), adaptadas a CESPAD:

   Ronda 6: sólo las flechas del carrusel de Parquización (.parq-nav).
   Los íconos del hero salieron: Sebas los quería quietos, como antes
   del rediseño, y su hover vive entero en CSS.

   1. FLOTANTE. Las flechas del carrusel (.parq-nav)
      se inclinan hacia el cursor cuando se acerca, suben y abren su
      sombra al pasar por encima, y un brillo sigue la luz. Escribe las
      variables --fx/--fy (px, van a `translate`), --el (sombra abierta),
      --gl (brillo) y --gx/--gy (posición del brillo). Sólo transform y
      opacity: nada se repinta. Sólo con mouse y sin "reducir movimiento".
      El resorte es propio (rigidez 180, amortiguación 24, masa 1, los
      mismos números de Bagués) en vez de la librería `motion`: la web no
      tiene build y son 30 líneas.

   2. LENTE. El vidrio de verdad desvía la luz en el canto: un filtro SVG
      (feImage con un mapa de desplazamiento + feDisplacementMap) que
      backdrop-filter usa por la variable --lente. Para piezas chicas suma
      una aberración cromática suave: tres desplazamientos, uno por canal.
      Sólo Chromium de escritorio (el único motor que acepta url() dentro
      de backdrop-filter) y sin "reducir transparencia". En el resto queda
      el vidrio de CSS, que se ve bien por su cuenta.

   Sin JS: todo queda en reposo y el vidrio de CSS se ve igual.
   ============================================================ */
(function () {
  'use strict';

  var SELECTOR = '.parq-nav';
  var NS = 'http://www.w3.org/2000/svg';

  /* ---------------- 1. Lente del canto ---------------- */

  function lenteDisponible() {
    if (!window.CSS || !CSS.supports) return false;
    var ua = navigator.userAgent;
    if (!/Chrome\/|Edg\//.test(ua) || /Firefox|FxiOS|CriOS/.test(ua)) return false;
    if (!CSS.supports('backdrop-filter', 'url(#a)')) return false;
    if (!matchMedia('(min-width: 768px) and (pointer: fine)').matches) return false;
    if (matchMedia('(prefers-reduced-transparency: reduce)').matches) return false;
    return true;
  }

  /* Mapa de un rectángulo redondeado. R = desplazamiento en x, G = en y
     (128 = nada). El canto tira del fondo hacia adentro con un perfil
     convexo: fuerte en el filo, nulo al entrar. */
  function dibujarMapa(w, h, radio, bisel) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    var img = ctx.createImageData(w, h);
    var d = img.data;
    var hx = w / 2, hy = h / 2;
    var r = Math.min(radio, hx, hy);
    var bx = hx - r, by = hy - r;
    for (var y = 0; y < h; y++) {
      var py = y + 0.5 - hy, ay = Math.abs(py);
      for (var x = 0; x < w; x++) {
        var px = x + 0.5 - hx, ax = Math.abs(px);
        var qx = ax - bx, qy = ay - by, dist, nx, ny;
        if (qx > 0 && qy > 0) {
          var l = Math.hypot(qx, qy) || 1;
          dist = l - r; nx = qx / l; ny = qy / l;
        } else if (qx > qy) {
          dist = qx - r; nx = 1; ny = 0;
        } else {
          dist = qy - r; nx = 0; ny = 1;
        }
        nx *= Math.sign(px) || 1;
        ny *= Math.sign(py) || 1;
        var prof = -dist, m = 0;
        if (prof > 0 && prof < bisel) {
          var t = 1 - prof / bisel;
          m = t * t * (1.6 - 0.6 * t);
        }
        var i = (y * w + x) * 4;
        d[i] = 128 - nx * m * 127;
        d[i + 1] = 128 - ny * m * 127;
        d[i + 2] = 128;
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL('image/png');
  }

  function crearFiltro(defs, id, w, h, radio) {
    var corto = Math.min(w, h);
    var bisel = Math.max(8, Math.min(corto * 0.4, 32));
    // En controles chicos la lente va suave: fuerte, un círculo de 44 px
    // se vuelve una lupa de ojo de pez sobre la foto de atrás.
    var escala = corto < 60 ? bisel * 1.1 : Math.max(12, Math.min(bisel * 1.9, 60));
    var mapa = dibujarMapa(w, h, radio, bisel);
    var f = document.createElementNS(NS, 'filter');
    f.setAttribute('id', id);
    f.setAttribute('x', '0'); f.setAttribute('y', '0');
    f.setAttribute('width', String(w)); f.setAttribute('height', String(h));
    f.setAttribute('filterUnits', 'userSpaceOnUse');
    f.setAttribute('color-interpolation-filters', 'sRGB');
    // Aberración: cada canal se desplaza un poco distinto (rojo más,
    // azul menos) y se vuelven a juntar con screen. Tres pasadas sobre
    // un círculo de 64 px no se notan en el cuadro.
    var a = escala * 0.08;
    f.innerHTML =
      '<feImage href="' + mapa + '" x="0" y="0" width="' + w + '" height="' + h + '" preserveAspectRatio="none" result="mapa"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="mapa" scale="' + (escala + a) + '" xChannelSelector="R" yChannelSelector="G" result="dr"/>' +
      '<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="mapa" scale="' + escala + '" xChannelSelector="R" yChannelSelector="G" result="dg"/>' +
      '<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="mapa" scale="' + (escala - a) + '" xChannelSelector="R" yChannelSelector="G" result="db"/>' +
      '<feColorMatrix in="db" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b"/>' +
      '<feBlend in="r" in2="g" mode="screen" result="rg"/>' +
      '<feBlend in="rg" in2="b" mode="screen"/>';
    defs.appendChild(f);
  }

  function montarLente(lista) {
    if (!lenteDisponible() || !window.ResizeObserver) return;
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    var defs = document.createElementNS(NS, 'defs');
    svg.appendChild(defs);
    document.body.appendChild(svg);
    var filtros = {};
    var n = 0;
    var aplicar = function (el) {
      var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (w < 8 || h < 8) { el.style.removeProperty('--lente'); return; }
      var radio = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
      var clave = w + 'x' + h + 'x' + Math.round(radio);
      var id = filtros[clave];
      if (!id) {
        id = 'vl-' + (n++);
        crearFiltro(defs, id, w, h, radio);
        filtros[clave] = id;
      }
      el.style.setProperty('--lente', 'url(#' + id + ')');
    };
    var ro = new ResizeObserver(function (entradas) {
      entradas.forEach(function (e) { aplicar(e.target); });
    });
    lista.forEach(function (el) { ro.observe(el); });
  }

  /* ---------------- 2. Flotante ---------------- */

  var ALCANCE = 90;   // px desde el borde en que empieza a notarse
  var MAX = 6;        // px de inclinación máxima
  var ELEVA = 1.5;    // px que sube al pasar por encima
  var K = 180, C = 24, M = 1;
  var VARS = { x: '--fx', y: '--fy', e: '--el', g: '--gl', gx: '--gx', gy: '--gy' };
  var PX = { x: true, y: true, gx: true, gy: true };

  function montarFlotante(lista) {
    var mqMouse = matchMedia('(hover: hover) and (pointer: fine)');
    var mqQuieto = matchMedia('(prefers-reduced-motion: reduce)');
    if (!mqMouse.matches || mqQuieto.matches) return;

    var estado = new Map();
    var puntero = null;
    var cuadro = 0, bucle = 0, tPrev = 0;

    function de(el) {
      var st = estado.get(el);
      if (!st) {
        st = { v: {}, activo: false };
        Object.keys(VARS).forEach(function (k) { st.v[k] = { pos: 0, vel: 0, meta: 0 }; });
        estado.set(el, st);
      }
      return st;
    }

    function ir(st, k, valor) {
      st.v[k].meta = valor;
      if (!bucle) { tPrev = performance.now(); bucle = requestAnimationFrame(correr); }
    }

    // Resorte por pasos chicos (Euler semi-implícito): al cambiar de meta
    // conserva la velocidad que traía, así que no hay saltos.
    function correr(ahora) {
      bucle = 0;
      var dt = Math.min((ahora - tPrev) / 1000, 1 / 30);
      tPrev = ahora;
      var sigue = false;
      estado.forEach(function (st, el) {
        if (!el.isConnected) { estado.delete(el); return; }
        for (var k in st.v) {
          var s = st.v[k];
          var pasos = 4, h = dt / pasos;
          for (var p = 0; p < pasos; p++) {
            var a = (-K * (s.pos - s.meta) - C * s.vel) / M;
            s.vel += a * h;
            s.pos += s.vel * h;
          }
          if (Math.abs(s.pos - s.meta) < 0.01 && Math.abs(s.vel) < 0.01) {
            s.pos = s.meta; s.vel = 0;
          } else {
            sigue = true;
          }
          el.style.setProperty(VARS[k], PX[k] ? s.pos.toFixed(2) + 'px' : s.pos.toFixed(3));
        }
      });
      if (sigue) bucle = requestAnimationFrame(correr);
    }

    function reposo(st) {
      for (var k in st.v) ir(st, k, 0);
      st.activo = false;
    }

    function pasada() {
      cuadro = 0;
      var p = puntero;
      if (!p) return;
      // 1) Leer todo.
      var lecturas = lista.map(function (el) {
        var st = estado.get(el);
        var r = el.getBoundingClientRect();
        var cx = r.left + r.width / 2 - (st ? st.v.x.pos : 0);
        var cy = r.top + r.height / 2 - (st ? st.v.y.pos : 0);
        var w = el.offsetWidth || r.width, h = el.offsetHeight || r.height;
        var dx = Math.max(cx - w / 2 - p.x, 0, p.x - (cx + w / 2));
        var dy = Math.max(cy - h / 2 - p.y, 0, p.y - (cy + h / 2));
        var d = Math.hypot(dx, dy);
        var vivo = r.width > 0 && r.height > 0 && !el.disabled;
        return { el: el, st: st, cx: cx, cy: cy, w: w, h: h, d: d, ok: d < ALCANCE && vivo };
      });
      // 2) Escribir.
      lecturas.forEach(function (L) {
        if (!L.ok) { if (L.st && L.st.activo) reposo(L.st); return; }
        var st = de(L.el);
        st.activo = true;
        var fuerza = 1 - L.d / ALCANCE;
        var suave = fuerza * fuerza * (3 - 2 * fuerza);
        var vx = p.x - L.cx, vy = p.y - L.cy;
        var medio = Math.max(Math.hypot(L.w, L.h) / 2, 1);
        var norm = Math.max(Math.hypot(vx, vy), medio * 0.7);
        var adentro = L.d === 0;
        ir(st, 'x', (vx / norm) * MAX * suave);
        ir(st, 'y', (vy / norm) * MAX * suave - (adentro ? ELEVA : 0));
        ir(st, 'e', adentro ? 1 : fuerza * 0.25);
        ir(st, 'g', adentro ? 1 : 0);
        if (adentro) {
          var m = Math.min(L.w, L.h);
          var limX = Math.max(L.w / 2 - 0.35 * m, 0), limY = Math.max(L.h / 2 - 0.35 * m, 0);
          ir(st, 'gx', Math.max(-limX, Math.min(limX, vx)));
          ir(st, 'gy', Math.max(-limY, Math.min(limY, vy)));
        }
      });
    }

    function pedir() { if (!cuadro) cuadro = requestAnimationFrame(pasada); }
    function todosAlReposo() {
      puntero = null;
      estado.forEach(function (st) { reposo(st); });
    }

    addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      puntero = { x: e.clientX, y: e.clientY };
      pedir();
    }, { passive: true });
    addEventListener('scroll', function () { if (puntero) pedir(); }, { passive: true });
    document.addEventListener('mouseout', function (e) { if (!e.relatedTarget) todosAlReposo(); });
    addEventListener('blur', todosAlReposo);
  }

  function iniciar() {
    var lista = Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
    if (!lista.length) return;
    montarLente(lista);
    montarFlotante(lista);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
