/* ============================================================
   NUBES — fondo animado de Parquización (Bloque 24)
   ------------------------------------------------------------
   Nubes lentas en verde noche, con luz tiza muy baja: la vibra de
   relax que pidió Sebas para Parquización, con el texto flotando
   encima sin tarjeta. Idea tomada del CloudShader de Aceternity UI;
   este archivo es una versión propia en WebGL1 (ruido fbm con
   deformación de dominio), sin dependencias.

   Cuidados de rendimiento (como cancha-viva.js):
   - Lo carga main.js recién cuando la sección se acerca.
   - Dibuja a media resolución (las nubes son borrosas: el navegador
     las agranda sin que se note) y a 30 cuadros por segundo.
   - Sólo mientras la sección está en pantalla y la pestaña visible.
   - Guardián: si el equipo no llega a 24 cuadros, congela la imagen.
   - Equipos de 2 núcleos o 2 GB, o "reducir movimiento": dibuja un
     solo cuadro y queda quieto (una imagen fija de nubes).
   - Sin WebGL queda el fondo de siempre.
   Contraste: la luz más alta de las nubes ronda luminancia 0,07;
   el título tiza queda arriba de 7:1 y el texto chico lleva sombra.
   Ronda 5b: en la primera vista las nubes casi no se notaban, se
   subió el verde y la luz para que el movimiento se lea.
   ============================================================ */
(function () {
  'use strict';

  var VERT = 'attribute vec2 aPos; void main() { gl_Position = vec4(aPos, 0.0, 1.0); }';

  var FRAG = [
    'precision mediump float;',
    'uniform vec2 uRes;',
    'uniform float uT;',
    'float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float noise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);',
    '}',
    'float fbm(vec2 p) {',
    '  float v = 0.0; float a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
    '  for (int i = 0; i < 5; i++) { v += a * noise(p); p = m * p; a *= 0.5; }',
    '  return v;',
    '}',
    'void main() {',
    '  vec2 uv = gl_FragCoord.xy / uRes;',
    '  vec2 p = uv * vec2(uRes.x / uRes.y, 1.0) * 2.2;',
    '  float t = uT * 0.02;',
    '  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));',
    '  float n = fbm(p + 2.0 * q + vec2(t * 1.5, t * 0.6));',
    '  vec3 base = vec3(0.055, 0.078, 0.063);',          // verde noche #0e1410
    '  vec3 hondo = vec3(0.10, 0.32, 0.15);',            // campo #1a5226
    '  vec3 luz = vec3(0.78, 0.86, 0.72);',              // tiza verdosa
    '  vec3 col = mix(base, hondo, smoothstep(0.25, 0.8, n));',
    '  col = mix(col, luz, smoothstep(0.55, 0.95, n) * 0.16);',
    '  float v = smoothstep(1.15, 0.25, length(uv - 0.5));',
    '  col *= mix(0.72, 1.0, v);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compilar(gl, tipo, src) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
    return s;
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
    var uRes = gl.getUniformLocation(prog, 'uRes');
    var uT = gl.getUniformLocation(prog, 'uT');

    seccion.prepend(canvas);

    var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 2);

    var ESCALA = 0.5;
    var t0 = performance.now();
    var semilla = Math.random() * 200;
    function medir() {
      var w = Math.max(1, Math.round(seccion.clientWidth * ESCALA));
      var h = Math.max(1, Math.round(seccion.clientHeight * ESCALA));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w; canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(uRes, w, h);
    }
    function dibujar(ahora) {
      gl.uniform1f(uT, semilla + (ahora - t0) / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    medir();
    dibujar(t0);
    // Algunos equipos (sin GPU, o con WebGL por software roto) devuelven
    // un contexto que pinta todo negro. El canvas es opaco y taparía las
    // nubes quietas del CSS: si el primer cuadro sale negro, se saca.
    var px = new Uint8Array(4);
    gl.readPixels(Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px);
    if (gl.isContextLost() || (px[0] + px[1] + px[2]) < 6) { canvas.remove(); return; }
    requestAnimationFrame(function () { canvas.classList.add('is-lista'); });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { medir(); dibujar(performance.now()); }).observe(seccion);
    }
    if (quieto) return;

    var visible = false;
    var corriendo = 0;
    var ultimo = 0;
    var lentos = 0;
    var congelado = false;
    function cuadro(ahora) {
      corriendo = 0;
      if (!visible || document.hidden || congelado) return;
      var dt = ahora - ultimo;
      if (dt >= 33) {
        // Guardián: si los cuadros llegan cada más de 42 ms (menos de
        // 24 fps) diez veces seguidas, queda la imagen fija.
        lentos = dt > 42 && ultimo ? lentos + 1 : 0;
        if (lentos >= 10) { congelado = true; return; }
        ultimo = ahora;
        dibujar(ahora);
      }
      corriendo = requestAnimationFrame(cuadro);
    }
    function arrancar() {
      if (!corriendo && visible && !document.hidden && !congelado) {
        ultimo = 0;
        corriendo = requestAnimationFrame(cuadro);
      }
    }
    new IntersectionObserver(function (es) {
      visible = es[0].isIntersecting;
      arrancar();
    }).observe(seccion);
    document.addEventListener('visibilitychange', arrancar);
  }

  window.Nubes = { crear: crear };
})();
