/* ============================================================
   CANCHA VIVA — fondo animado de fibras de césped (Bloque 14)
   ------------------------------------------------------------
   Una pared de fibras chiquitas (píldoras de 4x14 px) que se
   leen como una cancha de césped vista en perspectiva. Por arriba
   pasan olas de viento: donde hay cresta, la fibra se alarga, se
   inclina y se prende en verde lima. El cursor (sólo con mouse)
   levanta las fibras que tiene cerca.

   Va sólo en la franja de cierre. Se mueve 6 s al entrar en pantalla
   (y 2,5 s cada vez que pasa el mouse) y después frena hasta quedarse
   quieta: ahí deja de dibujar y no gasta nada.

   Idea tomada de "Micro Slats" de React Bits (reactbits.dev,
   David Haz, MIT + Commons Clause). Este archivo es una versión
   propia: WebGL1 en dos pasadas, sin dependencias y sin la
   simulación de fluidos del original.

   Cuidados de rendimiento (ver docs/ANIMACION-Y-VELOCIDAD.md):
   - Lo carga main.js recién cuando la sección se acerca.
   - Dibuja sólo mientras la sección está en pantalla y la
     pestaña está visible; si no, el loop se corta.
   - Dos pasadas: el viento se calcula una vez por fibra (textura
     chica) y la pantalla sólo dibuja las píldoras.
   - Resolución tope dpr 1 en celu y 1.5 en compu; celu a 30 fps.
   - Un guardián mide el ritmo: si el equipo no llega, baja la
     resolución y, si sigue sin llegar, apaga la cancha.
   - Equipos de 2 núcleos o 2 GB no la arrancan.
   - Sin WebGL, con movimiento reducido o con ahorro de datos no
     arranca: queda el fondo de siempre.
   ============================================================ */
(function () {
  'use strict';

  // Ajustes por sección. Los colores salen de la marca:
  // fibra apagada (verde césped oscuro) → cresta (acento lima).
  var PRESETS = {
    // Franja de cierre: la cancha vista en perspectiva, entera.
    cierre: {
      perspectiva: 0.7, escala: 0.6, velocidad: 0.55, direccion: 4.25,
      fibra: [4, 14], aire: [3, 5], alfa: 0.95, bruma: 0.55, tinte: 1
    }
  };

  var COLOR_FIBRA = [0.30, 0.52, 0.14];   // ≈ #4d8524
  var COLOR_CRESTA = [0.784, 0.945, 0.208]; // #c8f135

  var VERT = [
    'attribute vec2 aPos;',
    'void main() { gl_Position = vec4(aPos, 0.0, 1.0); }'
  ].join('\n');

  // Pasada 1 (campo): un píxel por fibra. Calcula el viento una sola
  // vez por fibra y lo guarda en una textura chica:
  //   r = luz, g = largo, b = tono lima, a = inclinación.
  var FRAG_CAMPO = [
    'precision highp float;',
    'uniform vec2 uRes;',
    'uniform vec2 uGrilla;',
    'uniform float uTime;',
    'uniform vec2 uCelda;',
    'uniform float uPersp;',
    'uniform float uEscala;',
    'uniform float uDir;',
    'uniform float uIntro;',
    'uniform float uBruma;',
    'uniform float uTinte;',
    'uniform vec3 uPuntero;',
    'void main() {',
    '  vec2 celda = vec2(floor(gl_FragCoord.x), uGrilla.y - 1.0 - floor(gl_FragCoord.y));',
    '  vec2 centro = (celda + 0.5) * uCelda;',
    '  float v = clamp(centro.y / uRes.y, 0.0, 1.0);',

    // Perspectiva: arriba lejos, abajo cerca.
    '  float horizonte = mix(8.0, 0.55, uPersp);',
    '  float prof = (1.0 + horizonte) / (v + horizonte);',
    '  vec2 mundo = vec2((centro.x - uRes.x * 0.5) / uRes.y * prof,',
    '                    (prof - 1.0) * horizonte * 2.2) / uEscala;',

    // Cuatro olas de viento con distinto largo y rumbo.
    '  float desvio = 0.5 * sin(dot(mundo, vec2(0.23, 0.41)) * 0.9 + uTime * 0.13);',
    '  float altura = 0.0;',
    '  float pendiente = 0.0;',
    '  for (int i = 0; i < 4; i++) {',
    '    float fi = float(i);',
    '    float ang = uDir + (fi == 1.0 ? -0.9 : fi == 2.0 ? 0.75 : fi == 3.0 ? 1.6 : 0.0);',
    '    float largo = 2.6 / (1.0 + fi * 0.55);',
    '    float peso = 1.0 / (1.0 + fi * 0.6);',
    '    vec2 rumbo = vec2(cos(ang), sin(ang));',
    '    float k = 6.2831853 / largo;',
    '    float fase = k * dot(mundo, rumbo) - sqrt(9.81 * k) * 0.35 * uTime + fi * 2.1 + desvio;',
    '    altura += peso * (cos(fase) + 0.25 * cos(2.0 * fase));',
    '    pendiente += peso * sin(fase) * rumbo.x;',
    '  }',
    '  float nivel = clamp(0.5 + 0.5 * altura / 1.7, 0.0, 1.0);',
    '  float cresta = smoothstep(0.66, 0.98, nivel);',

    // Cursor: levanta y prende las fibras cercanas.
    '  vec2 d = (centro - uPuntero.xy) / uRes.y;',
    '  float cerca = exp(-dot(d, d) / 0.01) * uPuntero.z;',

    '  float bruma = mix(1.0, 1.0 - uBruma, pow(1.0 - v, 1.5));',
    '  float luz = (0.07 + pow(nivel, 2.2) * 0.85 + cresta * 0.6 + cerca * 0.55) * bruma;',

    // Entrada: las fibras crecen de abajo hacia arriba la primera vez.
    '  float frente = uIntro * 1.3;',
    '  float aparece = 1.0 - smoothstep(frente - 0.35, frente, 1.0 - v);',
    '  luz = max(luz, 0.06) * aparece;',

    '  float largoF = clamp(mix(0.35, 1.0, nivel) + cerca * 0.3, 0.2, 1.0) * mix(0.15, 1.0, aparece);',
    '  float tono = clamp((cresta * cresta * 1.5 + cerca * 0.8) * uTinte, 0.0, 1.0);',
    '  float inclina = clamp(pendiente * 0.12 + (centro.x - uPuntero.x) / uRes.y * cerca * 0.6, -0.45, 0.45);',
    '  gl_FragColor = vec4(clamp(luz, 0.0, 1.0), largoF, tono, inclina / 0.9 + 0.5);',
    '}'
  ].join('\n');

  // Pasada 2 (fibras): para cada píxel de pantalla lee su fibra en la
  // textura del campo y dibuja la píldora. Barato: una lectura y una
  // distancia por píxel.
  var FRAG_FIBRAS = [
    'precision highp float;',
    'uniform sampler2D tCampo;',
    'uniform vec2 uRes;',
    'uniform float uDpr;',
    'uniform vec2 uGrilla;',
    'uniform vec2 uCelda;',
    'uniform vec2 uFibra;',
    'uniform float uAlfa;',
    'uniform vec3 uColor;',
    'uniform vec3 uCresta;',

    // Distancia a una píldora (rectángulo de puntas redondas).
    'float pildora(vec2 p, vec2 b, float r) {',
    '  vec2 q = abs(p) - b + r;',
    '  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;',
    '}',

    'void main() {',
    '  vec2 p = vec2(gl_FragCoord.x, uRes.y * uDpr - gl_FragCoord.y) / uDpr;',
    '  vec2 celda = floor(p / uCelda);',
    '  vec2 uv = vec2((celda.x + 0.5) / uGrilla.x, 1.0 - (celda.y + 0.5) / uGrilla.y);',
    '  vec4 campo = texture2D(tCampo, uv);',
    '  vec2 local = p - (celda + 0.5) * uCelda;',
    '  local.x += (campo.a - 0.5) * 0.9 * local.y;',
    '  vec2 media = vec2(uFibra.x * 0.5, uFibra.y * 0.5 * campo.g);',
    '  float dist = pildora(local, media, min(media.x, media.y));',
    '  float a = clamp(0.5 - dist * uDpr, 0.0, 1.0) * campo.r * uAlfa;',
    '  gl_FragColor = vec4(mix(uColor, uCresta, campo.b) * a, a);',
    '}'
  ].join('\n');

  // §2.60 · Sin preguntar el estado acá: preguntarlo obliga a compilar en el
  // momento y frena la página. Si falla, lo dice el estado del programa.
  function compilar(gl, tipo, fuente) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, fuente);
    gl.compileShader(s);
    return s;
  }

  function crear(seccion, nombre) {
    var cfg = PRESETS[nombre];
    if (!cfg) return;
    // Equipos muy justos (2 núcleos o 2 GB) se quedan con el fondo quieto.
    if ((navigator.hardwareConcurrency || 4) <= 2) return;
    if (navigator.deviceMemory && navigator.deviceMemory <= 2) return;

    var canvas = document.createElement('canvas');
    canvas.className = 'cancha-viva';
    canvas.setAttribute('aria-hidden', 'true');
    var gl = canvas.getContext('webgl', {
      alpha: true, antialias: false, depth: false, stencil: false,
      premultipliedAlpha: true, powerPreference: 'low-power'
    });
    if (!gl) return;

    function programa(fuenteFrag) {
      var vs = compilar(gl, gl.VERTEX_SHADER, VERT);
      var fs = compilar(gl, gl.FRAGMENT_SHADER, fuenteFrag);
      var pr = gl.createProgram();
      gl.attachShader(pr, vs);
      gl.attachShader(pr, fs);
      gl.bindAttribLocation(pr, 0, 'aPos');
      gl.linkProgram(pr);
      return pr;
    }
    var pCampo = programa(FRAG_CAMPO);
    var pFibras = programa(FRAG_FIBRAS);

    // §2.60 · El clavado al empezar a ver el cierre era esto: compilar los
    // dos programas de la placa de video de golpe, en el hilo de la página,
    // justo cuando la sección se acercaba. Ahora, donde el navegador lo
    // permite (KHR_parallel_shader_compile), compila aparte y se sigue
    // recién cuando terminó; y antes de mostrarse dibuja un cuadro invisible
    // para que el primer cuadro visible no tenga que preparar nada.
    var paralelo = gl.getExtension('KHR_parallel_shader_compile');
    var listos = function () {
      return !paralelo || (gl.getProgramParameter(pCampo, paralelo.COMPLETION_STATUS_KHR) &&
        gl.getProgramParameter(pFibras, paralelo.COMPLETION_STATUS_KHR));
    };
    (function esperar() {
      if (!listos()) { setTimeout(esperar, 50); return; }
      if (!gl.getProgramParameter(pCampo, gl.LINK_STATUS) || !gl.getProgramParameter(pFibras, gl.LINK_STATUS)) return;
      seguir();
    })();

    function seguir() {

    function ubicar(pr, nombres) {
      var o = {};
      nombres.forEach(function (n) { o[n] = gl.getUniformLocation(pr, n); });
      return o;
    }
    var uc = ubicar(pCampo, ['uRes', 'uGrilla', 'uTime', 'uCelda', 'uPersp', 'uEscala', 'uDir',
      'uIntro', 'uBruma', 'uTinte', 'uPuntero']);
    var uf = ubicar(pFibras, ['tCampo', 'uRes', 'uDpr', 'uGrilla', 'uCelda', 'uFibra', 'uAlfa',
      'uColor', 'uCresta']);

    // Un triángulo que tapa toda la pantalla (lo comparten las dos pasadas).
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    var celdaX = cfg.fibra[0] + cfg.aire[0];
    var celdaY = cfg.fibra[1] + cfg.aire[1];

    gl.useProgram(pCampo);
    gl.uniform2f(uc.uCelda, celdaX, celdaY);
    gl.uniform1f(uc.uPersp, cfg.perspectiva);
    gl.uniform1f(uc.uEscala, cfg.escala);
    gl.uniform1f(uc.uDir, cfg.direccion);
    gl.uniform1f(uc.uBruma, cfg.bruma);
    gl.uniform1f(uc.uTinte, cfg.tinte);

    gl.useProgram(pFibras);
    gl.uniform1i(uf.tCampo, 0);
    gl.uniform2f(uf.uCelda, celdaX, celdaY);
    gl.uniform2f(uf.uFibra, cfg.fibra[0], cfg.fibra[1]);
    gl.uniform1f(uf.uAlfa, cfg.alfa);
    gl.uniform3fv(uf.uColor, COLOR_FIBRA);
    gl.uniform3fv(uf.uCresta, COLOR_CRESTA);

    // Textura del campo: un texel por fibra, sin filtrado.
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    var fbo = gl.createFramebuffer();
    gl.clearColor(0, 0, 0, 0);

    seccion.prepend(canvas);
    seccion.classList.add('has-cancha');

    var esCelu = window.matchMedia('(hover: none), (max-width: 767px)').matches;
    var conMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    // Tope de resolución: en celu dpr 1 (fibras de 4px se ven nítidas igual),
    // en compu hasta 1.5. Si el equipo no llega, el guardián lo baja.
    var dprMax = esCelu ? 1 : 1.5;
    var ancho = 0, alto = 0, dpr = 1, gx = 1, gy = 1;

    function medir() {
      var r = seccion.getBoundingClientRect();
      ancho = Math.max(1, Math.round(r.width));
      alto = Math.max(1, Math.round(r.height));
      dpr = Math.min(window.devicePixelRatio || 1, dprMax);
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      gx = Math.ceil(ancho / celdaX);
      gy = Math.ceil(alto / celdaY);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gx, gy, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(pCampo);
      gl.uniform2f(uc.uRes, ancho, alto);
      gl.uniform2f(uc.uGrilla, gx, gy);
      gl.useProgram(pFibras);
      gl.uniform2f(uf.uRes, ancho, alto);
      gl.uniform2f(uf.uGrilla, gx, gy);
      gl.uniform1f(uf.uDpr, dpr);
    }
    medir();
    // §2.57 · Medir en el cuadro siguiente: Safari marca como error cambiar
    // el tamaño del lienzo dentro del mismo aviso del ResizeObserver.
    let pedidoRO = 0;
    if ('ResizeObserver' in window) new ResizeObserver(() => {
      if (pedidoRO) return;
      pedidoRO = requestAnimationFrame(() => { pedidoRO = 0; medir(); });
    }).observe(seccion);

    // Cursor suavizado: se acerca al puntero real y la fuerza se apaga sola.
    var puntero = { x: -9999, y: -9999, f: 0, tx: -9999, ty: -9999, tf: 0 };
    if (conMouse) {
      seccion.addEventListener('pointermove', function (e) {
        var r = seccion.getBoundingClientRect();
        puntero.tx = e.clientX - r.left;
        puntero.ty = e.clientY - r.top;
        if (puntero.f < 0.01) { puntero.x = puntero.tx; puntero.y = puntero.ty; }
        puntero.tf = 1;
        despertar(2500);
      }, { passive: true });
      seccion.addEventListener('pointerleave', function () { puntero.tf = 0; });
    }

    // Guardián: si el equipo no sostiene el ritmo (más de 34 ms por cuadro
    // en compu, 50 ms en celu, en promedio de 60 cuadros), primero baja la
    // resolución a la mitad; si igual no llega, apaga la cancha y queda el
    // fondo de siempre. Así nunca empeora el scroll de nadie.
    var LIMITE = esCelu ? 50 : 34;
    var muestras = 0, suma = 0, rebajado = false, saltar = 20;
    function vigilar(ms) {
      if (!ms || ms > 250) return;          // pestaña dormida o salto de scroll
      if (saltar > 0) { saltar--; return; } // la entrada no cuenta
      suma += ms;
      if (++muestras < 60) return;
      var promedio = suma / muestras;
      muestras = 0; suma = 0;
      if (promedio <= LIMITE) return;
      if (!rebajado) {
        rebajado = true;
        dprMax = Math.max(0.5, dpr * 0.5);
        medir();
        saltar = 10;
      } else {
        apagar();
      }
    }

    function apagar() {
      visible = false;
      apagada = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      canvas.classList.remove('is-on');
      setTimeout(function () {
        canvas.remove();
        seccion.classList.remove('has-cancha');
      }, 1300);
    }

    var apagada = false;
    var despiertaHasta = 0;
    var ritmo = 0;
    function despertar(ms) {
      despiertaHasta = Math.max(despiertaHasta, performance.now() + ms);
      arrancar();
    }

    var visible = false;
    var raf = 0;
    var tiempo = 0;
    var ultimo = 0;
    var introInicio = 0;
    var PASO_CELU = 1000 / 30;

    function cuadro(ahora) {
      raf = 0;
      if (!visible || document.hidden) return;
      if (esCelu && ahora - ultimo < PASO_CELU - 2) { raf = requestAnimationFrame(cuadro); return; }
      var crudo = ultimo ? ahora - ultimo : 0;
      var dt = Math.min(crudo / 1000, 0.05);
      ultimo = ahora;
      // Calma: a toda velocidad mientras está "despierta" (al entrar en
      // pantalla o al mover el mouse) y después frena hasta quedarse quieta.
      var objetivo = ahora < despiertaHasta ? 1 : 0;
      ritmo += (objetivo - ritmo) * (objetivo ? 0.08 : 0.03);
      tiempo += dt * cfg.velocidad * 1.6 * ritmo;
      if (!introInicio) introInicio = ahora;
      var intro = Math.min((ahora - introInicio) / 1600, 1);
      intro = 1 - Math.pow(1 - intro, 3);

      puntero.x += (puntero.tx - puntero.x) * 0.12;
      puntero.y += (puntero.ty - puntero.y) * 0.12;
      puntero.f += (puntero.tf - puntero.f) * 0.06;

      // Pasada 1: el viento, en la textura chica.
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, gx, gy);
      gl.useProgram(pCampo);
      gl.uniform1f(uc.uTime, tiempo + 20.0);
      gl.uniform1f(uc.uIntro, intro);
      gl.uniform3f(uc.uPuntero, puntero.x, puntero.y, puntero.f);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pasada 2: las fibras, en pantalla.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(pFibras);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      vigilar(crudo);
      // Quieta del todo (y con la entrada terminada): se deja de dibujar.
      // El último cuadro queda en pantalla y no gasta nada hasta despertar.
      if (objetivo === 0 && ritmo < 0.01 && intro >= 1 && puntero.f < 0.01) return;
      raf = requestAnimationFrame(cuadro);
    }

    function arrancar() {
      if (!raf && visible && !apagada && !document.hidden) {
        ultimo = 0;
        raf = requestAnimationFrame(cuadro);
      }
    }

    new IntersectionObserver(function (entries) {
      if (apagada) return;
      visible = entries[0].isIntersecting;
      if (visible) {
        canvas.classList.add('is-on');
        despertar(6000);
      }
    }, { threshold: 0 }).observe(seccion);

    document.addEventListener('visibilitychange', arrancar);

    // Si el navegador pierde el contexto de WebGL, se saca el canvas y
    // queda el fondo de siempre.
    canvas.addEventListener('webglcontextlost', function (e) {
      e.preventDefault();
      visible = false;
      canvas.remove();
      seccion.classList.remove('has-cancha');
    });

    // Cuadro invisible de calentamiento (el lienzo todavía está transparente).
    calentar();
    function calentar() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, gx, gy);
      gl.useProgram(pCampo);
      gl.uniform1f(uc.uTime, 20.0);
      gl.uniform1f(uc.uIntro, 0);
      gl.uniform3f(uc.uPuntero, -9999, -9999, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(pFibras);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    }
  }

  window.CanchaViva = { crear: crear };
})();
