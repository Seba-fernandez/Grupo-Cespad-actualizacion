/* ============================================================
   NUBES — cielo animado de Parquización (Bloque 24, ronda 6)
   ------------------------------------------------------------
   Cielo de hora azul con nubes claras que pasan lento: la vibra de
   relax que pidió Sebas para Parquización, con el texto flotando
   encima sin tarjeta. Look tomado del Cloud Shader de Aceternity UI;
   la técnica es la de NEXUS (06-motion/fondos-shaders/nubes-suaves),
   shader propio en WebGL1, sin dependencias ni código de terceros.

   Cómo se arma el cuadro:
   - Degradé de cielo: --cielo-abajo (horizonte) a --cielo-arriba.
   - fbm de 5 capas con domain warp: la forma de cada nube cambia
     mientras avanza y no parece una textura corrida.
   - Un ruido grande agrupa las nubes: quedan nubes sueltas con cielo
     limpio entre medio (no un manto ni humo).
   - Volumen: se mira cuánta nube hay arriba de cada punto; donde hay,
     el punto queda en sombra. Copete claro, base gris azulada.
   - Arriba y abajo se funde al verde noche (--color-bg), así no corta
     contra las secciones de pasto vecinas.
   Los colores salen de los tokens de styles.css (--cielo-*), los mismos
   que pinta el degradé de respaldo. Se puede ajustar con
   data-velocidad y data-cobertura (0 a 1) en la sección.

   Cuidados de rendimiento (como cancha-viva.js):
   - Lo carga main.js recién cuando la sección se acerca.
   - Dibuja a media resolución, con devicePixelRatio tope 1,5 (las
     nubes son borrosas: el navegador las agranda sin que se note) y
     a 30 cuadros por segundo.
   - Sólo mientras la sección está en pantalla y la pestaña visible.
   - Guardián: si el equipo no llega a 24 cuadros, congela la imagen.
   - Equipos de 2 núcleos o 2 GB, o "reducir movimiento": dibuja un
     solo cuadro y queda quieto (una imagen fija del cielo).
   - Sin WebGL, o si el primer cuadro sale negro, queda el degradé
     de cielo del CSS.
   Contraste: detrás del texto las nubes se abren a la mitad, y el CSS
   suma un velo radial (--cielo-velo) y sombra. Contra la nube más clara
   posible sobre el horizonte: cuerpo en tiza 4,6:1, título 3,4:1.
   En 96 cuadros simulados el peor fue 5,2:1 y 4:1.
   ============================================================ */
(function () {
  'use strict';

  var VERT = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }';

  var FRAG = [
    // El hash necesita precisión alta: en mediump (celulares) se rompe
    // en cuadraditos.
    '#ifdef GL_FRAGMENT_PRECISION_HIGH',
    'precision highp float;',
    '#else',
    'precision mediump float;',
    '#endif',
    'uniform vec2 uRes;',
    'uniform float uT;',
    'uniform float uCob;',
    'uniform vec3 uArriba;',
    'uniform vec3 uAbajo;',
    'uniform vec3 uNube;',
    'uniform vec3 uSombra;',
    'uniform vec3 uFondo;',
    'uniform vec4 uTexto;',
    'float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float ruido(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float v = 0.0; float a = 0.5; mat2 giro = mat2(0.8, 0.6, -0.6, 0.8);',
    '  for (int k = 0; k < 5; k++) { v += a * ruido(p); p = giro * p * 2.02; a *= 0.5; }',
    '  return v;',
    '}',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    // Tamaño de nube atado al alto en compu y al ancho en celu; más
    // anchas que altas, como un cúmulo.
    '  float base = min(uRes.y, uRes.x * 1.3);',
    '  vec2 p = gl_FragCoord.xy / base * vec2(1.8, 3.06);',
    '  float vx = uT * 0.03;',
    '  vec2 q = vec2(fbm(p + vec2(vx, 0.0)), fbm(p + vec2(5.2 - vx * 0.6, 1.3)));',
    '  vec2 w = p + 0.6 * q + vec2(vx, 0.0);',
    '  float g = (ruido(p * 0.5 + vec2(vx * 0.8, 7.1)) - 0.5) * 0.45;',
    '  float c0 = 0.94 - uCob; float c1 = 1.16 - uCob;',
    '  float dens = smoothstep(c0, c1, fbm(w) + g);',
    '  float a1 = smoothstep(c0, c1, fbm(w + vec2(0.0, 0.12)) + g);',
    '  float a2 = smoothstep(c0, c1, fbm(w + vec2(0.0, 0.264)) + g);',
    '  float luz = 1.0 - 0.5 * (a1 * 0.55 + a2 * 0.45);',
    // Detrás del texto las nubes se abren a la mitad: el cielo sigue igual
    // y el velo del CSS puede ser suave.
    '  if (uTexto.z > 0.0) {',
    '    float r = length((gl_FragCoord.xy - uTexto.xy) / uTexto.zw);',
    '    dens *= 1.0 - 0.5 * (1.0 - smoothstep(0.55, 1.0, r));',
    '  }',
    '  vec3 cielo = mix(uAbajo, uArriba, smoothstep(0.0, 1.0, uv.y));',
    '  vec3 col = mix(cielo, mix(uSombra, uNube, luz), dens * 0.92);',
    '  float borde = smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.84, uv.y);',
    '  gl_FragColor = vec4(mix(uFondo, col, borde), 1.0);',
    '}'
  ].join('\n');

  function compilar(gl, tipo, src) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
    return s;
  }

  // '#0f2a52' -> [r, g, b] de 0 a 1; si el token falta, el valor de reserva.
  function color(estilos, nombre, reserva) {
    var h = (estilos.getPropertyValue(nombre) || '').trim();
    if (!/^#[0-9a-f]{6}$/i.test(h)) h = reserva;
    var n = parseInt(h.slice(1), 16);
    return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255];
  }

  function crear(seccion) {
    if (!seccion || seccion.querySelector('.nubes')) return;
    var canvas = document.createElement('canvas');
    canvas.className = 'nubes';
    canvas.setAttribute('aria-hidden', 'true');
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;

    var vs = compilar(gl, gl.VERTEX_SHADER, VERT);
    var fs = compilar(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    var u = function (n) { return gl.getUniformLocation(prog, n); };
    var uRes = u('uRes');
    var uT = u('uT');
    var uTexto = u('uTexto');
    var texto = seccion.querySelector('.parquizacion-text');

    var estilos = getComputedStyle(seccion);
    gl.uniform3fv(u('uArriba'), color(estilos, '--cielo-arriba', '#0f2a52'));
    gl.uniform3fv(u('uAbajo'), color(estilos, '--cielo-abajo', '#3b6fa6'));
    gl.uniform3fv(u('uNube'), color(estilos, '--cielo-nube', '#e4eaf1'));
    gl.uniform3fv(u('uSombra'), color(estilos, '--cielo-sombra', '#5f7aa0'));
    gl.uniform3fv(u('uFondo'), color(estilos, '--color-bg', '#0e1410'));
    var cob = parseFloat(seccion.dataset.cobertura);
    gl.uniform1f(u('uCob'), cob >= 0 && cob <= 1 ? cob : 0.5);
    var vel = parseFloat(seccion.dataset.velocidad);
    if (!(vel > 0)) vel = 1;

    seccion.prepend(canvas);

    var reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
    var chico = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2);

    var ESCALA = 0.5;
    var semilla = 20 + Math.random() * 200;
    var tActual = semilla;
    function medir() {
      var r = Math.min(window.devicePixelRatio || 1, 1.5) * ESCALA;
      var w = Math.max(1, Math.round(seccion.clientWidth * r));
      var h = Math.max(1, Math.round(seccion.clientHeight * r));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
      // Óvalo donde se abren las nubes: la caja del texto más 200 x 150 px.
      if (texto) {
        var sr = seccion.getBoundingClientRect();
        var tr = texto.getBoundingClientRect();
        gl.uniform4f(uTexto,
          (tr.left - sr.left + tr.width / 2) * r,
          h - (tr.top - sr.top + tr.height / 2) * r,
          (tr.width / 2 + 200) * r,
          (tr.height / 2 + 150) * r);
      }
    }
    // Pinta el cielo en el segundo t (sin t, repite el último cuadro).
    function dibujar(t) {
      if (t !== undefined) tActual = t;
      gl.uniform1f(uT, tActual);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    medir();
    dibujar();
    // Algunos equipos (sin GPU, o con WebGL por software roto) devuelven
    // un contexto que pinta todo negro. El canvas es opaco y taparía el
    // cielo del CSS: si el primer cuadro sale negro, se saca. El centro
    // siempre es cielo (el fundido al verde noche es sólo en los bordes).
    var px = new Uint8Array(4);
    gl.readPixels(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (gl.isContextLost() || (px[0] + px[1] + px[2]) < 6) { canvas.remove(); return; }
    requestAnimationFrame(function () { canvas.classList.add('is-lista'); });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { medir(); dibujar(); }).observe(seccion);
    }
    if (chico) return;

    // Reloj propio: avanza sólo mientras se anima, así al volver a la
    // sección (o al sacar "reducir movimiento") sigue donde quedó.
    var visible = false;
    var corriendo = 0;
    var ultimo = 0;
    var lentos = 0;
    var congelado = false;
    function cuadro(ahora) {
      corriendo = 0;
      if (!visible || document.hidden || congelado || reducir.matches) return;
      var dt = ahora - ultimo;
      if (dt >= 33) {
        // Guardián: si los cuadros llegan cada más de 42 ms (menos de
        // 24 fps) diez veces seguidas, queda la imagen fija.
        lentos = dt > 42 && ultimo ? lentos + 1 : 0;
        if (lentos >= 10) { congelado = true; return; }
        dibujar(tActual + (ultimo ? Math.min(dt, 100) : 0) / 1000 * vel);
        ultimo = ahora;
      }
      corriendo = requestAnimationFrame(cuadro);
    }
    function arrancar() {
      var puede = visible && !document.hidden && !congelado && !reducir.matches;
      if (puede && !corriendo) {
        ultimo = 0;
        corriendo = requestAnimationFrame(cuadro);
      } else if (!puede && corriendo) {
        cancelAnimationFrame(corriendo);
        corriendo = 0;
      }
    }
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      arrancar();
    }).observe(seccion);
    document.addEventListener('visibilitychange', arrancar);
    if (reducir.addEventListener) reducir.addEventListener('change', arrancar);
  }

  window.Nubes = { crear: crear };
})();
