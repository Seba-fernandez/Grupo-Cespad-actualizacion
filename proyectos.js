/* ============================================================
   proyectos.js — Proyectos: tiras de fotos que corren + visor

   Port a JS sin librerías del Simple Marquee de Fancy Components
   (fancycomponents.dev/docs/components/blocks/simple-marquee),
   de Daniel Petho. Licencia MIT, Copyright (c) 2024 Daniel Petho:
   github.com/danielpetho/fancy (LICENSE), componente original en
   src/fancy/components/blocks/simple-marquee.tsx y ajustes del demo
   en src/fancy/examples/blocks/simple-marquee-demo.tsx.
   Se reescribió el mismo modelo, cuadro por cuadro, sin React ni Motion:
     - la posición base de cada tira se mide en % del ancho de UN grupo
       de fotos y se envuelve entre 0 y -100 (wrap), con el grupo repetido
       4 veces para que nunca se vea el salto;
     - por cuadro: mover = dirección * velocidadBase * (delta / 1000) * hover;
       después mover += dirección * mover * factorScroll;
     - hover: resorte real (rigidez 300, amortiguación 60) hacia 0,1;
     - scroll: velocidad de scrollY suavizada con otro resorte (400, 50)
       y llevada de [0, 1000] px/s a [0, 5] sin tope; la dirección de
       todas las tiras sigue al sentido del scroll;
     - táctil: arrastre con sensibilidad 0,2 y caída 0,96 al soltar.
   Diferencias con el original, a propósito:
     - los decaimientos por cuadro (0,9 y 0,96) se corrigen por el tiempo
       real del cuadro: a 120 Hz el arrastre se siente igual que a 60 Hz;
     - con el foco de teclado o el botón de pausa, la tira frena a 0 con el
       mismo resorte del hover (WCAG 2.2.2: lo que se mueve solo se puede
       parar);
     - el arrastre es sólo táctil: con mouse queda el freno del hover y el
       clic abre la foto, como en el demo.

   Costo por cuadro: una lectura de scrollY, dos resortes chicos por tira y
   un transform por tira (3 escrituras de estilo, sólo si cambió). Nada de
   layout: las medidas se leen al enfocar o al abrir el visor, nunca en el
   bucle. El bucle corre sólo con las tiras en pantalla.
   ============================================================ */
(function () {
  'use strict';

  /* Los números del demo de la doc (simple-marquee-demo.tsx). */
  var AJUSTES = {
    velocidadBase: 8,            // baseVelocity: % de un grupo por segundo
    repetir: 4,                  // repeat
    frenoHover: 0.1,             // slowDownFactor
    resorteHover: { rigidez: 300, amortiguacion: 60 },   // slowDownSpringConfig
    resorteScroll: { rigidez: 400, amortiguacion: 50 },  // scrollSpringConfig
    scrollAFactor: 5 / 1000,     // useTransform(v, [0, 1000], [0, 5], { clamp: false })
    arrastreSensibilidad: 0.2,   // dragSensitivity
    arrastreCaida: 0.96,         // dragVelocityDecay, al soltar
    arrastreCaidaSosteniendo: 0.9, // fijo en el original, mientras el dedo sigue apoyado
    ventanaVelocidad: 30         // ms: como Motion, sin cambios en 30 ms la velocidad es 0
  };
  var CUADRO_60 = 1000 / 60;

  var REDUCIDO = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* wrap() del componente: deja v entre min y max, sin saltos de signo. */
  function envolver(min, max, v) {
    var rango = max - min;
    return ((((v - min) % rango) + rango) % rango) + min;
  }

  /* Un paso de resorte amortiguado (masa 1), integrado en sub pasos de 4 ms
     para que sea estable con cualquier frecuencia de cuadro. */
  function resorte(estado, objetivo, cfg, dt) {
    var n = Math.max(1, Math.ceil(dt / 0.004));
    var h = dt / n;
    for (var i = 0; i < n; i++) {
      var a = -cfg.rigidez * (estado.x - objetivo) - cfg.amortiguacion * estado.v;
      estado.v += a * h;
      estado.x += estado.v * h;
    }
  }

  function esFocoVisible(el) {
    try { return el.matches(':focus-visible'); } catch (_) { return true; }
  }

  /* ---------------- Tira ---------------- */
  function Tira(el, control) {
    this.el = el;
    this.pista = el.querySelector('.tira-pista');
    this.grupo = this.pista.querySelector('.tira-grupo');
    this.control = control;
    this.velocidad = el.dataset.direccion === 'derecha' ? AJUSTES.velocidadBase : -AJUSTES.velocidadBase;
    this.x = 0;                    // baseX, en % de un grupo
    this.direccion = 1;            // directionFactor
    this.hover = { x: 1, v: 0 };   // smoothHoverFactor
    this.encima = false;           // mouse encima de la tira
    this.enfocada = false;         // foco de teclado adentro
    this.arrastrando = false;
    this.vArrastre = 0;
    this.ultimoX = 0;
    this.recorrido = 0;
    this.suprimirClic = 0;
    this.pintado = '';

    for (var i = 1; i < AJUSTES.repetir; i++) {
      var copia = this.grupo.cloneNode(true);
      copia.setAttribute('aria-hidden', 'true');
      var botones = copia.querySelectorAll('.tira-foto');
      for (var j = 0; j < botones.length; j++) botones[j].tabIndex = -1;
      this.pista.append(copia);
    }
    this.escuchar();
    this.pintar();
  }

  Tira.prototype.escuchar = function () {
    var t = this;
    var el = this.el;

    // Con mouse encima, manda el mouse: si quedó un foco de teclado (por
    // ejemplo al cerrar el visor con Esc), la tira deja de estar frenada.
    el.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      t.encima = true;
      t.enfocada = false;
    });
    el.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') t.encima = false; });

    // Arrastre táctil (draggable del componente). touch-action: pan-y en el
    // CSS deja el scroll vertical en manos del navegador.
    el.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' || !e.isPrimary) return;
      t.arrastrando = true;
      t.ultimoX = e.clientX;
      t.recorrido = 0;
      t.vArrastre = 0;
    });
    el.addEventListener('pointermove', function (e) {
      if (!t.arrastrando || e.pointerType === 'mouse' || !e.isPrimary) return;
      var dx = e.clientX - t.ultimoX;   // dragAngle 0: sólo cuenta lo horizontal
      t.ultimoX = e.clientX;
      t.recorrido += Math.abs(dx);
      t.vArrastre = dx * AJUSTES.arrastreSensibilidad;
    });
    var soltar = function () {
      if (!t.arrastrando) return;
      t.arrastrando = false;
      if (t.recorrido > 8) t.suprimirClic = performance.now() + 400;
    };
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);

    el.addEventListener('click', function (e) {
      var boton = e.target.closest('.tira-foto');
      if (!boton) return;
      if (performance.now() < t.suprimirClic) { e.preventDefault(); return; }
      t.control.abrir(boton, t);
    });

    // Teclado: con foco en una foto la tira frena y la foto queda a la vista.
    el.addEventListener('focusin', function (e) {
      var boton = e.target.closest('.tira-foto');
      if (!boton || !esFocoVisible(boton)) return;
      t.enfocada = true;
      // Al volver del visor la foto ya está donde el usuario la dejó: no se
      // corre la tira (sería un salto justo después de la animación).
      if (!t.control.devolviendo) t.llevarAVista(boton);
    });
    el.addEventListener('focusout', function (e) {
      if (!el.contains(e.relatedTarget)) t.enfocada = false;
    });
  };

  /* Corre la tira (sin animar) para que la foto con foco quede entera y
     fuera del fundido lateral. La original está siempre en el grupo 0, y con
     el desplazamiento entre 0 y -100 % siempre hay una posición que la muestra. */
  Tira.prototype.llevarAVista = function (boton) {
    this.el.scrollLeft = 0;
    var g = this.grupo.offsetWidth;
    if (!g) return;
    var ancho = this.el.clientWidth;
    var izq = boton.offsetLeft - this.grupo.offsetLeft;
    var w = boton.offsetWidth;
    var margen = Math.min(ancho * 0.12, (ancho - w) / 2);
    var t = envolver(0, -100, this.x) / 100 * g;
    var pos = izq + t;
    if (pos < margen) t = margen - izq;
    else if (pos + w > ancho - margen) t = ancho - margen - w - izq;
    else return;
    t = Math.min(0, Math.max(-g + 0.5, t));
    this.x = t / g * 100;
    this.pintar();
  };

  Tira.prototype.avanzar = function (dtMs, factorScroll, pausado) {
    var k = dtMs / CUADRO_60;

    if (this.arrastrando) {
      this.x += this.vArrastre * k;
      this.vArrastre *= Math.pow(AJUSTES.arrastreCaidaSosteniendo, k);
      if (Math.abs(this.vArrastre) < 0.01) this.vArrastre = 0;
      this.pintar();
      return;
    }

    var objetivo = (pausado || this.enfocada) ? 0 : (this.encima ? AJUSTES.frenoHover : 1);
    resorte(this.hover, objetivo, AJUSTES.resorteHover, dtMs / 1000);

    var mover = this.direccion * this.velocidad * (dtMs / 1000) * this.hover.x;

    // scrollAwareDirection
    if (factorScroll < 0) this.direccion = -1;
    else if (factorScroll > 0) this.direccion = 1;

    mover += this.direccion * mover * factorScroll;

    // draggable: lo que quedó del arrastre se suma y se apaga solo
    mover += this.vArrastre * k;
    if (Math.abs(this.vArrastre) > 0.01) this.vArrastre *= Math.pow(AJUSTES.arrastreCaida, k);
    else this.vArrastre = 0;

    this.x = envolver(0, -100, this.x + mover);
    this.pintar();
  };

  Tira.prototype.pintar = function () {
    // translate en % de la pista (que mide 4 grupos): x / repetir.
    var p = (envolver(0, -100, this.x) / AJUSTES.repetir).toFixed(3);
    if (p === this.pintado) return;
    this.pintado = p;
    this.pista.style.transform = 'translate3d(' + p + '%, 0, 0)';
  };

  /* ---------------- Visor ---------------- */
  function Visor(alAbrir, alCerrar) {
    this.alAbrir = alAbrir;
    this.alCerrar = alCerrar;
    this.estado = 'cerrado';
    this.anims = [];
    this.precargadas = {};

    var v = document.createElement('div');
    v.className = 'visor';
    v.hidden = true;
    v.setAttribute('role', 'dialog');
    v.setAttribute('aria-modal', 'true');
    v.setAttribute('aria-label', 'Foto ampliada');
    v.innerHTML =
      '<div class="visor-velo"></div>' +
      '<div class="visor-marco"><img class="visor-baja" alt="" decoding="async">' +
      '<img class="visor-alta" alt="" decoding="async"></div>' +
      '<button type="button" class="visor-cerrar" aria-label="Cerrar la foto">' +
      '<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-cruz"></use></svg></button>';
    document.body.append(v);

    this.el = v;
    this.velo = v.querySelector('.visor-velo');
    this.marco = v.querySelector('.visor-marco');
    this.baja = v.querySelector('.visor-baja');
    this.alta = v.querySelector('.visor-alta');
    this.cerrarBtn = v.querySelector('.visor-cerrar');

    var self = this;
    // Clic en cualquier lado (velo, foto o botón) cierra.
    v.addEventListener('click', function () { self.cerrar(); });
    document.addEventListener('keydown', function (e) {
      if (self.estado === 'cerrado') return;
      if (e.key === 'Escape') { e.preventDefault(); self.cerrar(); }
      else if (e.key === 'Tab') { e.preventDefault(); self.cerrarBtn.focus(); }  // único foco adentro
    });
    window.addEventListener('resize', function () {
      if (self.estado === 'cerrado' || self.estado === 'cerrando') return;
      self.terminarAnims();
      self.estado = 'abierto';
      self.ubicar();
      self.ponerFinal();
    });
  }

  Visor.prototype.precargar = function (url) {
    if (!url || this.precargadas[url]) return;
    this.precargadas[url] = true;
    new Image().src = url;
  };

  Visor.prototype.tiempos = function () {
    var cs = getComputedStyle(document.documentElement);
    return {
      dur: parseFloat(cs.getPropertyValue('--visor-dur')) || 500,
      curva: cs.getPropertyValue('--visor-curva').trim() || 'ease-in-out',
      fundido: parseFloat(cs.getPropertyValue('--visor-fundido')) || 180
    };
  };

  /* Tamaño final: la foto entera, centrada, hasta 92 % del ancho y 86 % del alto. */
  Visor.prototype.ubicar = function () {
    var vw = document.documentElement.clientWidth;
    var vh = window.innerHeight;
    var w = this.ancho, h = this.alto;
    var e = Math.min(Math.min(vw * 0.92, 1600) / w, vh * (vw < 600 ? 0.8 : 0.86) / h);
    var fw = Math.round(w * e), fh = Math.round(h * e);
    this.f = { x: Math.round((vw - fw) / 2), y: Math.round((vh - fh) / 2), w: fw, h: fh };
    var s = this.marco.style;
    s.left = this.f.x + 'px';
    s.top = this.f.y + 'px';
    s.width = fw + 'px';
    s.height = fh + 'px';
  };

  /* Cuadro de partida del FLIP: el marco escalado y recortado para que
     coincida con la foto de la tira (que la muestra con object-fit: cover). */
  Visor.prototype.desdeTira = function () {
    var t = this.boton.getBoundingClientRect();
    var f = this.f;
    var s = Math.max(t.width / f.w, t.height / f.h);
    var dx = t.left + t.width / 2 - (f.x + f.w / 2);
    var dy = t.top + t.height / 2 - (f.y + f.h / 2);
    var ix = Math.max(0, (f.w - t.width / s) / 2);
    var iy = Math.max(0, (f.h - t.height / s) / 2);
    var r = (parseFloat(getComputedStyle(this.boton).borderTopLeftRadius) || 0) / s;
    return {
      transform: 'translate(' + dx + 'px, ' + dy + 'px) scale(' + s + ')',
      clipPath: 'inset(' + iy + 'px ' + ix + 'px round ' + r + 'px)'
    };
  };

  Visor.prototype.final = function () {
    var r = parseFloat(getComputedStyle(this.marco).borderTopLeftRadius) || 0;
    return { transform: 'translate(0px, 0px) scale(1)', clipPath: 'inset(0px 0px round ' + r + 'px)' };
  };

  Visor.prototype.ponerFinal = function () {
    this.marco.style.transform = '';
    this.marco.style.clipPath = '';
    this.velo.style.opacity = '1';
    this.cerrarBtn.style.opacity = '1';
    this.el.style.opacity = '';
  };

  Visor.prototype.terminarAnims = function () {
    for (var i = 0; i < this.anims.length; i++) this.anims[i].cancel();
    this.anims = [];
  };

  Visor.prototype.abrir = function (boton, foco) {
    if (this.estado !== 'cerrado') return;
    var img = boton.querySelector('img');
    this.boton = boton;
    this.foco = foco;
    this.ancho = +boton.dataset.ancho || img.naturalWidth || 4;
    this.alto = +boton.dataset.alto || img.naturalHeight || 3;
    this.alAbrir();

    // La versión de la tira (ya cargada) hace de base; el original aparece
    // encima apenas está decodificado.
    var grande = boton.dataset.grande;
    var alta = this.alta;
    this.baja.src = img.currentSrc || img.src;
    alta.classList.remove('is-lista');
    alta.alt = img.alt;
    if (alta.getAttribute('src') !== grande) alta.src = grande;
    var marcar = function () { if (alta.getAttribute('src') === grande) alta.classList.add('is-lista'); };
    if (alta.complete && alta.naturalWidth) marcar();
    else if (alta.decode) alta.decode().then(marcar, marcar);
    else alta.onload = marcar;

    this.bloquearScroll();
    this.ubicar();
    this.el.hidden = false;
    this.estado = 'abriendo';

    var t = this.tiempos();
    var self = this;
    if (REDUCIDO) {
      this.ponerFinal();
      this.anims = [this.el.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: t.fundido, easing: 'ease-in-out', fill: 'both' })];
    } else {
      var op = { duration: t.dur, easing: t.curva, fill: 'both' };
      this.anims = [
        this.marco.animate([this.desdeTira(), this.final()], op),
        this.velo.animate([{ opacity: 0 }, { opacity: 1 }], op),
        this.cerrarBtn.animate([{ opacity: 0 }, { opacity: 1 }], op)
      ];
      boton.classList.add('is-afuera');
    }
    this.anims[0].finished.then(function () {
      if (self.estado === 'abriendo') self.estado = 'abierto';
    }, function () {});
    this.cerrarBtn.focus({ preventScroll: true });
  };

  Visor.prototype.cerrar = function () {
    if (this.estado === 'cerrado' || this.estado === 'cerrando') return;
    this.estado = 'cerrando';
    var self = this;

    if (this.anims.length) {
      // Mismo camino de vuelta (también si se cierra a mitad de la apertura).
      for (var i = 0; i < this.anims.length; i++) this.anims[i].reverse();
    } else {
      // Después de un resize no hay animación que invertir: se arma de nuevo.
      var t = this.tiempos();
      if (REDUCIDO) {
        this.anims = [this.el.animate([{ opacity: 1 }, { opacity: 0 }],
          { duration: t.fundido, easing: 'ease-in-out', fill: 'both' })];
      } else {
        var op = { duration: t.dur, easing: t.curva, fill: 'both' };
        this.anims = [
          this.marco.animate([this.final(), this.desdeTira()], op),
          this.velo.animate([{ opacity: 1 }, { opacity: 0 }], op),
          this.cerrarBtn.animate([{ opacity: 1 }, { opacity: 0 }], op)
        ];
      }
    }
    this.anims[0].finished.then(function () { self.terminar(); }, function () {});
  };

  Visor.prototype.terminar = function () {
    this.boton.classList.remove('is-afuera');
    this.el.hidden = true;
    this.terminarAnims();
    this.marco.style.cssText = '';
    this.velo.style.opacity = '';
    this.cerrarBtn.style.opacity = '';
    this.desbloquearScroll();
    this.estado = 'cerrado';
    this.alCerrar(this.foco);
  };

  /* Sin saltos: el hueco de la barra de scroll se conserva con
     scrollbar-gutter; donde no hay soporte, con padding. */
  Visor.prototype.bloquearScroll = function () {
    var raiz = document.documentElement;
    var barra = window.innerWidth - raiz.clientWidth;
    this.gutter = window.CSS && CSS.supports && CSS.supports('scrollbar-gutter', 'stable');
    if (barra > 0) {
      if (this.gutter) raiz.style.scrollbarGutter = 'stable';
      else document.body.style.paddingRight = barra + 'px';
    }
    raiz.style.overflow = 'hidden';
  };

  Visor.prototype.desbloquearScroll = function () {
    var raiz = document.documentElement;
    raiz.style.overflow = '';
    raiz.style.scrollbarGutter = '';
    document.body.style.paddingRight = '';
  };

  /* ---------------- Sección ---------------- */
  function crear(seccion) {
    var cont = seccion.querySelector('[data-tiras]');
    if (!cont || cont.dataset.listo) return;
    cont.dataset.listo = '1';

    var tiras = [];
    var corriendo = false;
    var visible = false;
    var pausado = false;
    var raf = 0;
    var ultimo = 0;
    var yPrevio = 0;
    var tCambio = 0;
    var vCruda = 0;
    var scroll = { x: 0, v: 0 };   // smoothVelocity

    function cuadro(ahora) {
      raf = requestAnimationFrame(cuadro);
      var dtMs = Math.min(ahora - ultimo, 64);
      ultimo = ahora;
      if (dtMs <= 0) return;

      // useVelocity(scrollY): px/s entre cuadros; quieto 30 ms -> 0.
      var y = window.scrollY;
      if (y !== yPrevio) {
        vCruda = (y - yPrevio) / (dtMs / 1000);
        yPrevio = y;
        tCambio = ahora;
      } else if (ahora - tCambio > AJUSTES.ventanaVelocidad) {
        vCruda = 0;
      }
      resorte(scroll, vCruda, AJUSTES.resorteScroll, dtMs / 1000);
      var factor = scroll.x * AJUSTES.scrollAFactor;

      for (var i = 0; i < tiras.length; i++) tiras[i].avanzar(dtMs, factor, pausado);
    }

    function arrancar() {
      if (corriendo || !visible || visor.estado !== 'cerrado') return;
      corriendo = true;
      cont.classList.add('is-corriendo');
      ultimo = performance.now();
      yPrevio = window.scrollY;
      raf = requestAnimationFrame(cuadro);
    }

    function detener() {
      if (!corriendo) return;
      corriendo = false;
      cancelAnimationFrame(raf);
      cont.classList.remove('is-corriendo');
      scroll.x = 0;
      scroll.v = 0;
    }

    var visor = new Visor(detener, function (foco) {
      // El foco vuelve a la foto original (no a una copia aria-hidden).
      control.devolviendo = true;
      foco.focus({ preventScroll: true });
      control.devolviendo = false;
      arrancar();
    });

    var control = {
      devolviendo: false,
      abrir: function (boton, tira) {
        var foco = boton;
        if (boton.tabIndex === -1 && tira) {
          foco = tira.grupo.querySelector('.tira-foto[data-i="' + boton.dataset.i + '"]') || boton;
        }
        visor.abrir(boton, foco);
      }
    };

    // Precarga del original al primer indicio de intención (hover, dedo, foco).
    var precargar = function (e) {
      var b = e.target.closest && e.target.closest('.tira-foto');
      if (b) visor.precargar(b.dataset.grande);
    };
    cont.addEventListener('pointerover', precargar);
    cont.addEventListener('pointerdown', precargar);
    cont.addEventListener('focusin', precargar);

    if (REDUCIDO) {
      // Tiras quietas: cada fila se desliza a mano (CSS), sin copias ni bucle.
      cont.addEventListener('click', function (e) {
        var b = e.target.closest('.tira-foto');
        if (b) visor.abrir(b, b);
      });
      return;
    }

    var els = cont.querySelectorAll('.tira');
    for (var i = 0; i < els.length; i++) tiras.push(new Tira(els[i], control));
    cont.classList.add('is-vivas');

    // Pausa (WCAG 2.2.2): las tiras frenan con el mismo resorte del hover.
    var pie = document.createElement('div');
    pie.className = 'container tiras-pie';
    pie.innerHTML = '<button type="button" class="tiras-pausa">' +
      '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"></svg><span></span></button>';
    cont.after(pie);
    var btn = pie.querySelector('button');
    var icono = btn.querySelector('svg');
    var texto = btn.querySelector('span');
    var rotular = function () {
      icono.innerHTML = pausado
        ? '<path d="M3 1.5v9l7.5-4.5z"/>'
        : '<path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z"/>';
      texto.textContent = pausado ? 'Mover las fotos' : 'Pausar las fotos';
    };
    rotular();
    btn.addEventListener('click', function () { pausado = !pausado; rotular(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        visible = entradas[0].isIntersecting;
        if (visible) arrancar(); else detener();
      }, { rootMargin: '100px 0px' }).observe(cont);
    } else {
      visible = true;
      arrancar();
    }
  }

  window.Proyectos = { crear: crear };
})();
