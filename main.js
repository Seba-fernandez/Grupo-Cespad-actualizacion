/* ============================================================
   GRUPO CESPAD — main.js
   ------------------------------------------------------------
   Módulos IIFE independientes. Cada uno hace un early-return si
   su markup no existe, así se puede borrar una sección del HTML
   sin romper nada.

   01. CONFIG + helpers
   02. Header (scroll)
   03. Scroll effects (reveal + contadores) — un solo observer
   03b. Llegada a un ancla (fotos del destino) + esqueletos de foto
   03c. Navegación suave a un ancla (llega exacto) + link marcado
   03d. Cartas: la sección siguiente se apoya sobre la anterior
   04. Marquee (duplica el track)
   05. Menú mobile
   06. Deportes (tabs + swatches + deep-link desde el hero)
   07. Formulario → WhatsApp
   08. WhatsApp global (FAB, teléfono) + año
   09. Carrusel de parquización (flechas en desktop, swipe en mobile)
   10. Insumos — la lista marcada arma el mensaje de WhatsApp
   11. Movimiento del Bloque 13 (títulos, imán, luz de cursor)
   12. Cancha viva: carga diferida del fondo animado (Bloque 14)
   ============================================================ */

'use strict';

/* ------------------------------------------------------------
   00. COLA DE VERCEL ANALYTICS
   Estaba como <script> inline en el HTML. Se mudó acá para que el
   CSP del Bloque 5 pueda ser script-src 'self' a secas, sin hash ni
   'unsafe-inline'. Un hash se rompe con sólo cambiar un fin de línea;
   un archivo propio no.
   El orden se mantiene: main.js y el script de insights son los dos
   defer, y los defer corren en el orden en que aparecen en el HTML.
   ------------------------------------------------------------ */
window.va = window.va || function () {
  (window.vaq = window.vaq || []).push(arguments);
};

/* Microsoft Clarity (mapas de calor). Mismo motivo que la cola de arriba:
   el snippet oficial es inline y el CSP lo bloqueaba. Los dominios de
   clarity.ms están habilitados en vercel.json. */
(function initClarity() {
  window.clarity = window.clarity || function () {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.clarity.ms/tag/z0vjqekl33';
  document.head.appendChild(s);
})();

/* ------------------------------------------------------------
   01. CONFIG + helpers
   Único lugar donde se toca el número de WhatsApp.
   ------------------------------------------------------------ */
const CONFIG = {
  // Número principal (Marcelo). Recibe TODO: FAB, formulario y botones de cada deporte.
  whatsapp: '5491131496374',
  whatsappDisplay: '+54 9 11 3149-6374',
  whatsappSaludo: 'Hola Grupo CESPAD, quiero consultar por una cancha.',

  // Segundo asesor. Se muestra como canal alternativo en Contacto.
  // Dejalo en '' y la línea no aparece en la web.
  whatsappSecundario: '',
  whatsappSecundarioDisplay: '',

  // Ruteo opcional por tipo de consulta (value exacto del <select id="deporte">).
  // Vacío = todo va al número principal. Descomentá sólo lo que quieras derivar.
  // Sirve para repartir por especialidad SIN que compitan por el mismo lead.
  ruteo: {
    // 'Parquización / Espacios verdes': '54911XXXXXXXX',
  },
};

// Va directo a api.whatsapp.com y no a wa.me: el redirect de wa.me cambia
// los emojis del mensaje por "�" (probado con curl, la ¡ y la • sí pasan).
const waUrl = (numero, texto) =>
  `https://api.whatsapp.com/send?phone=${numero}&text=${encodeURIComponent(texto)}`;

/* Medición de clics a WhatsApp (única conversión del sitio).
   Vercel Analytics: los eventos propios requieren plan Pro; con Hobby la
   llamada no hace nada. Clarity los muestra igual (filtro por evento
   "whatsapp_<origen>"). Nunca rompe ni demora la apertura de WhatsApp:
   try/catch y sin await. */
const medirWhatsapp = (origen) => {
  try { window.va('event', { name: 'whatsapp', data: { origen } }); } catch (_) { /* sin medición */ }
  try { window.clarity('event', 'whatsapp_' + origen); } catch (_) { /* sin medición */ }
};

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCROLL_BEHAVIOR = REDUCED_MOTION ? 'auto' : 'smooth';
// Apariciones con GSAP (vendor/gsap, defer antes de main.js). Sin GSAP o con
// "reducir movimiento" no se oculta ni se anima nada: todo queda visible.
const GSAP_OK = !REDUCED_MOTION && !!(window.gsap && window.SplitText);
if (GSAP_OK) gsap.registerPlugin(SplitText);
// Ronda 8: con "reducir movimiento" las apariciones son sólo un fundido
// corto (sin subir ni correrse, sin partir títulos). Sin GSAP, nada.
const FUNDIDO = REDUCED_MOTION && !!window.gsap;
// Las piezas con transition en CSS pelean con GSAP cuadro a cuadro: se apaga
// mientras corre y se devuelve al terminar (clearProps deja el CSS original).
const sinTransicion = (els) => els.forEach((e) => { e.style.transition = 'none'; });
const conTransicion = (els) => els.forEach((e) => { e.style.transition = ''; });

/* ------------------------------------------------------------
   02. HEADER — fondo al scrollear
   El listener sólo agenda un frame: el trabajo real corre como
   máximo 1 vez por repintado, no 1 vez por evento de scroll.
   ------------------------------------------------------------ */
(function initHeader() {
  const header = $('#site-header');
  if (!header) return;

  let queued = false;

  const paint = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
    queued = false;
  };

  window.addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(paint);
  }, { passive: true });

  requestAnimationFrame(paint);
})();

/* ------------------------------------------------------------
   03. SCROLL EFFECTS — reveal + contadores en un solo observer
   Ronda 7 (esqueletos, DECISIONES §2.26): nada se esconde de entrada.
   Se esconde sólo lo que está por DEBAJO de la pantalla, y recién
   cuando el navegador terminó de ubicar la página (ancla, recarga,
   atrás/adelante): así lo que se ve al cargar nunca desaparece para
   volver a entrar. Lo que aparece de golpe (salto con el menú, scroll
   muy rápido, subir) se muestra directo; sólo lo que entra desde
   abajo al scrollear se anima.
   ------------------------------------------------------------ */
(function initScrollEffects() {
  // Títulos de sección: GSAP los parte en renglones con máscara y suben al entrar.
  const titulos = new Map();
  if (GSAP_OK) {
    $$('.section-title').filter((t) =>
      !t.closest('[hidden]') && t.children.length === 0 && t.textContent.trim())
      .forEach((t) => titulos.set(t, { entro: false, tw: null }));
  }
  const targets = [...new Set([...$$('[data-reveal], [data-count]'), ...titulos.keys()])];
  if (!targets.length) return;

  // Texto y tarjetas: 10 px de subida y fundido; izq/der entran desde su lado.
  const DESDE = { izq: { x: -14 }, der: { x: 14 } };
  const conGsap = (el) => (GSAP_OK || FUNDIDO) && 'reveal' in el.dataset && !titulos.has(el);
  const pendientes = new Set(); // escondidos, esperando entrar

  const esconder = (el) => {
    pendientes.add(el);
    if (titulos.has(el)) {
      const estado = titulos.get(el);
      SplitText.create(el, {
        type: 'lines', mask: 'lines', autoSplit: true, maskClass: 'sp-mask',
        onSplit(self) {
          // Si el título todavía no entró queda en pausa: se oculta en el primer cuadro.
          estado.tw = gsap.from(self.lines, {
            yPercent: 110, duration: 0.6, ease: 'power3.out', stagger: 0.08,
            paused: !estado.entro,
            onComplete: () => self.revert(),
          });
          return estado.tw;
        },
      });
    } else if (conGsap(el)) {
      sinTransicion([el]);
      gsap.set(el, { opacity: 0, ...(FUNDIDO ? {} : DESDE[el.dataset.reveal] || { y: 10 }) });
    }
  };

  const countUp = (el) => {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) return;

    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const render = (n) => { el.textContent = `${prefix}${n}${suffix}`; };

    if (REDUCED_MOTION) { render(target); return; }

    const duration = 1600;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cúbico
      render(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  // Entra animado (scroll normal, desde abajo) o directo (llegó de golpe).
  const activar = (el, animado) => {
    pendientes.delete(el);
    if ('reveal' in el.dataset) el.classList.add('is-visible');
    if ('count' in el.dataset) countUp(el);
    const estado = titulos.get(el);
    if (estado) {
      estado.entro = true;
      if (estado.tw) animado ? estado.tw.play() : estado.tw.progress(1);
    } else if (conGsap(el)) {
      gsap.killTweensOf(el);
      if (animado) {
        gsap.to(el, {
          opacity: 1, x: 0, y: 0, duration: FUNDIDO ? 0.3 : 0.7, ease: 'power2.out',
          delay: FUNDIDO ? 0 : Number(el.dataset.revealDelay || 0) * 0.08,
          clearProps: 'transform,opacity',
          onComplete: () => conTransicion([el]),
        });
      } else {
        gsap.set(el, { clearProps: 'transform,opacity' });
        conTransicion([el]);
      }
    }
  };

  // Fallback: sin IntersectionObserver mostramos todo de una.
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => activar(el, false));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target); // cada elemento se anima una sola vez
      if (!pendientes.has(entry.target)) continue;
      // Si cuando se lo detecta ya está bien adentro de la pantalla (o arriba)
      // es que se llegó de golpe: aparece sin animación.
      const r = entry.boundingClientRect;
      activar(entry.target, r.top > window.innerHeight * 0.7);
    }
  // threshold 0: se activa apenas asoma. Con 0.2 un bloque alto (el panel
  // de Deportes con la letra agrandada del celular) tardaba en aparecer al
  // bajar rápido, y si medía más de 5 pantallas no aparecía nunca.
  }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });

  // Reparto: lo que está en pantalla o ya quedó arriba se queda como está
  // (visible); lo de abajo se esconde y espera. Lo que no ocupa lugar
  // (secciones ocultas) no se toca.
  const repartir = () => {
    const vh = window.innerHeight;
    targets.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) return;
      if (r.top < vh) { activar(el, false); return; }
      esconder(el);
      io.observe(el);
    });
  };

  // Con ancla, recarga o atrás/adelante el navegador mueve la página
  // después de este script: se reparte recién con la página ubicada.
  const nav = performance.getEntriesByType?.('navigation')[0];
  const seMueve = !!location.hash || (nav && nav.type !== 'navigate');
  if (seMueve && document.readyState !== 'complete') {
    window.addEventListener('load', () => requestAnimationFrame(repartir), { once: true });
  } else {
    repartir();
  }

  // Salto (arrastrar la barra, Inicio/Fin, rueda muy rápida): lo que quedó en
  // pantalla se muestra en el mismo cuadro, antes de pintarse vacío.
  let ultimoY = window.scrollY;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const salto = Math.abs(y - ultimoY) > window.innerHeight * 0.5;
    ultimoY = y;
    if (!salto || !pendientes.size) return;
    const vh = window.innerHeight;
    pendientes.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) activar(el, false);
    });
  }, { passive: true });

  // Navegación a un ancla (menú, botones, íconos del hero): todo lo que hay
  // hasta el destino y su vecina queda listo antes de que llegue el scroll.
  document.addEventListener('cespad:destino', (e) => {
    const fin = e.detail.fin;
    pendientes.forEach((el) => {
      if (fin.contains(el) || (el.compareDocumentPosition(fin) & Node.DOCUMENT_POSITION_FOLLOWING)) {
        activar(el, false);
      }
    });
  });
})();

/* ------------------------------------------------------------
   03b. LLEGADA A UN ANCLA Y ESQUELETOS (Ronda 7, DECISIONES §2.26)
   - Al cargar en un ancla el CSS salta directo (sin deslizar por toda
     la página); después de la carga, html.scroll-suave devuelve el
     deslizamiento a los clics del menú.
   - La sección destino y sus vecinas piden sus fotos ya (eager), al
     cargar con ancla y al tocar un link interno.
   - Esqueleto de foto: mientras una foto no llegó, una placa del color
     de superficie con el mismo marco y un brillo lento la reemplaza; al
     llegar se funde. Sólo existe con JS y sólo si la foto falta: sin JS
     no hay placa, y si la foto ya estaba no se ve nada.
   ------------------------------------------------------------ */
(function initLlegada() {
  const raiz = document.documentElement;
  const suave = () => raiz.classList.add('scroll-suave');
  if (document.readyState === 'complete') suave();
  else window.addEventListener('load', suave, { once: true });

  // La sección del destino y sus vecinas. fin = la última de las tres.
  const zonaDe = (destino) => {
    const sec = destino.closest('main > *, footer') || destino;
    const zona = [sec.previousElementSibling, sec, sec.nextElementSibling]
      .filter((s) => s && !s.hidden && s.tagName !== 'SCRIPT');
    return { zona, fin: zona[zona.length - 1] || sec };
  };
  const pedirFotos = (zona) => zona.forEach((s) => {
    // Sólo las que se van a ver: las de tabs ocultos siguen esperando su turno.
    $$('img[loading="lazy"]', s).filter((img) => !img.closest('[hidden]'))
      .forEach((img) => { img.loading = 'eager'; });
  });
  const preparar = (destino) => {
    if (!destino) return;
    const { zona, fin } = zonaDe(destino);
    pedirFotos(zona);
    document.dispatchEvent(new CustomEvent('cespad:destino', { detail: { fin } }));
  };

  // Al cargar con ancla: las fotos del destino salen ya, sin esperar al lazy.
  if (location.hash.length > 1) {
    try { preparar(document.getElementById(decodeURIComponent(location.hash.slice(1)))); } catch (_) { /* ancla rara */ }
  }

  // Al tocar un link interno o un ícono del hero (lleva a Deportes). En captura:
  // corre antes de que el navegador o el módulo de Deportes empiecen a scrollear.
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-sport-goto]')) { preparar($('#deportes')); return; }
    const a = e.target.closest('a[href^="#"]');
    const id = a && a.getAttribute('href').slice(1);
    if (id) preparar(document.getElementById(id));
  }, { capture: true });

  // --- Esqueletos de foto ---
  const fotos = $$('[data-esq]').map((marco) => [marco, $('img', marco)]).filter(([, img]) => img);
  fotos.forEach(([marco, img]) => {
    if (img.complete && img.naturalWidth) return; // ya está: no hay placa
    const placa = document.createElement('span');
    placa.className = 'esq';
    placa.setAttribute('aria-hidden', 'true');
    img.after(placa); // antes del texto que va encima de la foto: el texto queda arriba
    const listo = () => {
      img.removeEventListener('load', listo);
      img.removeEventListener('error', listo);
      // decode(): la foto se pinta entera antes de que la placa se vaya.
      const decodificada = img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      decodificada.then(() => {
        placa.classList.add('is-lista');
        placa.addEventListener('transitionend', () => placa.remove(), { once: true });
        setTimeout(() => placa.remove(), 1000); // por si no hubo transición
      });
    };
    // Una foto lazy que todavía no se pidió puede figurar como "complete"
    // sin tamaño: se espera su load. Una eager rota ya no avisa: se cierra acá.
    if (img.complete && img.loading !== 'lazy') listo();
    else {
      img.addEventListener('load', listo);
      img.addEventListener('error', listo);
    }
  });
})();

/* ------------------------------------------------------------
   03c. NAVEGACIÓN SUAVE A UN ANCLA (ronda 8, DECISIONES §2.33)
   Cualquier link interno (menú, botones, flecha del hero, footer) y los
   íconos del hero bajan con un solo deslizamiento propio en vez del
   smooth del navegador. Por qué: el del navegador calcula el final una
   sola vez al arrancar; si en el camino algo cambia de alto (una foto,
   un título que se parte) frena antes o se pasa. Acá el final se vuelve
   a medir en cada cuadro, con la posición de layout (offsetTop, que no
   ve los transform de las cartas que se hunden), así que llega exacto.
   - Duración según la distancia (de 0,45 s a 1,3 s) con la curva del
     sistema para recorridos (--ir-curva, ease-in-out cúbica).
   - La rueda, el dedo o una tecla cortan el viaje: nunca pelea con la mano.
   - Con "reducir movimiento" salta directo.
   - Al llegar, el foco va al destino (para teclado y lector de pantalla).
   - Sin JS queda el smooth de CSS de siempre.
   ------------------------------------------------------------ */
const irA = (() => {
  const raiz = document.documentElement;
  let viaje = null;
  // Posición de layout: suma offsetTop sin mirar transform.
  const topeDe = (el) => {
    let y = 0;
    for (let n = el; n; n = n.offsetParent) y += n.offsetTop;
    return y;
  };
  const destinoY = (el) => {
    const margen = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const max = raiz.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(max, topeDe(el) - margen));
  };
  // easeInOutCubic: la misma forma que --ir-curva (cubic-bezier(0.65, 0, 0.35, 1)).
  const curva = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const CORTAN = ['wheel', 'touchstart', 'keydown'];
  const cortar = () => {
    if (!viaje) return;
    cancelAnimationFrame(viaje.raf);
    CORTAN.forEach((ev) => window.removeEventListener(ev, cortar, { passive: true }));
    viaje = null;
    raiz.style.scrollBehavior = '';
  };
  // Si el foco ya está adentro (los íconos del hero lo dejan en el tab), no se toca.
  const enfocar = (el) => {
    if (el.contains(document.activeElement)) return;
    if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };

  return (el) => {
    if (!el) return;
    cortar();
    const y0 = window.scrollY;
    const d = Math.abs(destinoY(el) - y0);
    if (REDUCED_MOTION || d < 2) {
      raiz.style.scrollBehavior = 'auto';
      window.scrollTo(0, destinoY(el));
      raiz.style.scrollBehavior = '';
      enfocar(el);
      return;
    }
    const dur = Math.min(1300, 450 + 260 * Math.sqrt(d / window.innerHeight));
    // El smooth de CSS convertiría cada scrollTo en otro deslizamiento.
    raiz.style.scrollBehavior = 'auto';
    CORTAN.forEach((ev) => window.addEventListener(ev, cortar, { passive: true }));
    const paso = (ahora) => {
      if (!viaje) return;
      if (viaje.t0 === null) viaje.t0 = ahora;
      const t = Math.min(1, (ahora - viaje.t0) / dur);
      window.scrollTo(0, y0 + (destinoY(el) - y0) * curva(t));
      if (t < 1) { viaje.raf = requestAnimationFrame(paso); return; }
      cortar();
      enfocar(el);
    };
    viaje = { t0: null, raf: requestAnimationFrame(paso) };
  };
})();

(function initNavegacion() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip-link')) return;
    const id = a.getAttribute('href').slice(1);
    let destino = null;
    try { destino = id && document.getElementById(decodeURIComponent(id)); } catch (_) { /* ancla rara */ }
    if (!destino || destino.closest('[hidden]')) return;
    e.preventDefault();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    irA(destino);
  });

  // El link del menú de la sección que ocupa el medio de la pantalla queda
  // marcado (raya lima debajo). Un solo observador, sin cálculos al scrollear.
  const links = $$('.nav-link[href^="#"]');
  const secciones = links.map((a) => document.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
  if (!secciones.length || !('IntersectionObserver' in window)) return;
  // Mientras una carta tapa a otra pueden cruzar las dos la línea del medio
  // (la de abajo se hunde con transform): manda la que viene después.
  const enLinea = new Set();
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((en) => (en.isIntersecting ? enLinea.add(en.target) : enLinea.delete(en.target)));
    const actual = secciones.filter((s) => enLinea.has(s)).pop();
    links.forEach((a) => a.classList.toggle('is-actual', !!actual && a.getAttribute('href') === '#' + actual.id));
  }, { rootMargin: '-50% 0px -49% 0px' });
  secciones.forEach((s) => io.observe(s));
})();

/* ------------------------------------------------------------
   03d. CARTAS (ronda 8, DECISIONES §2.33)
   Cada sección es una carta: la siguiente sube por encima con sus
   esquinas redondeadas y su sombra, y la anterior se hunde (baja un poco
   más lento, se achica apenas y se apaga). Todo lo hace el CSS con
   animation-timeline: view() (bloque 23 de styles.css), en el hilo del
   compositor. Acá sólo se agrega el velo que apaga cada carta y, donde el
   navegador no tiene animation-timeline (Firefox, Safari < 26), se hace lo
   mismo a mano: un cálculo por cuadro con alturas medidas de antemano
   (sólo escribe transform y opacity, nunca lee layout al scrollear).
   Con "reducir movimiento" no se hunde nada.
   ------------------------------------------------------------ */
(function initCartas() {
  if (REDUCED_MOTION) return;
  const cartas = $$('.hero, .nosotros, .deportes, .parquizacion, .por-que, .comparativa, .proceso, .insumos, .proyectos, .testimonios, .cierre');
  if (!cartas.length) return;
  const velos = cartas.map((c) => {
    const v = document.createElement('span');
    v.className = 'carta-velo';
    v.setAttribute('aria-hidden', 'true');
    c.append(v);
    return v;
  });
  if (window.CSS && CSS.supports('animation-timeline: view()')) return;

  // Respaldo a mano, con los mismos tokens que el CSS.
  const raiz = document.documentElement;
  let datos = [];
  let hundir = 0, escala = 1, velo = 0, vh = window.innerHeight;
  const topeDe = (el) => { let y = 0; for (let n = el; n; n = n.offsetParent) y += n.offsetTop; return y; };
  const medir = () => {
    const cs = getComputedStyle(raiz);
    vh = window.innerHeight;
    hundir = parseFloat(cs.getPropertyValue('--carta-hundir')) / 100 * vh || 0;
    escala = parseFloat(cs.getPropertyValue('--carta-escala')) || 1;
    velo = parseFloat(cs.getPropertyValue('--carta-velo')) || 0;
    datos = cartas.map((el, i) => ({ el, v: velos[i], fin: topeDe(el) + el.offsetHeight, alto: el.offsetHeight, p: -1 }));
    dibujar();
  };
  const dibujar = () => {
    const y = window.scrollY;
    datos.forEach((d) => {
      if (!d.alto) return;
      const p = Math.max(0, Math.min(1, (y + vh - d.fin) / vh));
      const q = Math.round(p * 1000) / 1000;
      if (q === d.p) return;
      d.p = q;
      d.el.style.transform = q ? `translate3d(0, ${(q * hundir).toFixed(1)}px, 0) scale(${(1 - q * (1 - escala)).toFixed(4)})` : '';
      d.v.style.opacity = String(q * velo);
    });
  };
  let pedido = false;
  window.addEventListener('scroll', () => {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(() => { pedido = false; dibujar(); });
  }, { passive: true });
  window.addEventListener('resize', medir, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(document.body);
  if (document.readyState === 'complete') medir();
  else window.addEventListener('load', medir, { once: true });
  medir();
})();

/* ------------------------------------------------------------
   04. CINTA — la copia para el loop ya está en el HTML (aria-hidden)
   El JS sólo la pone en marcha y activa el botón de pausa (WCAG 2.2.2).
   Sin JS queda quieta y legible, sin botón que no funcione.
   ------------------------------------------------------------ */
(function initMarquee() {
  const sec = $('.marquee-specs');
  const track = sec && $('.marquee-track', sec);
  const btn = sec && $('.cinta-pausa', sec);
  if (!track || !btn) return;

  btn.hidden = false;
  btn.addEventListener('click', () => {
    const pausada = sec.classList.toggle('is-paused');
    btn.setAttribute('aria-label', pausada ? 'Reanudar cinta' : 'Pausar cinta');
  });
  track.classList.add('is-ready'); // recién ahora arranca la animación
})();

/* ------------------------------------------------------------
   05. MENÚ MOBILE
   ------------------------------------------------------------ */
(function initMobileMenu() {
  const toggle = $('#nav-toggle');
  const nav = $('#primary-nav');
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));

  // Un solo listener en el documento cubre: click en un link, click afuera y Escape.
  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('is-open')) return;
    const dentroDelToggle = toggle.contains(e.target);
    const esLink = e.target.closest('.nav-link, .nav-cta');
    if (dentroDelToggle) return;
    if (esLink || !nav.contains(e.target)) setOpen(false);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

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

  // Textura de cal, como las tiras webp del cierre: la cancha entera dibujada en un SVG-imagen
  // con ruido (borde corrido hasta 1,25 px y grano en la opacidad) que hace de máscara fija del
  // trazo animado. El navegador la rasteriza una vez por ancho, no en cada cuadro del dibujado.
  const tizaMascara = (c, k, m, px, w) => {
    const alto = Math.ceil(c.h * k + 2 * m);
    const trazos = c.d.map(([d, , , tipo, guion]) => `<path d="${d}"${
      tipo === 'pt' ? ` stroke-width="${f4(px * 1.75 / k)}" stroke-linecap="round"` : ''}${
      guion ? ` stroke-dasharray="${guion}"` : ''}/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${alto}">`
      + `<filter id="t" filterUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${alto}" color-interpolation-filters="sRGB">`
      + '<feTurbulence type="fractalNoise" baseFrequency=".3" numOctaves="2" seed="7" result="r"/>'
      + '<feDisplacementMap in="SourceGraphic" in2="r" scale="2.5" xChannelSelector="R" yChannelSelector="G" result="b"/>'
      + '<feColorMatrix in="r" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.4 2.3" result="g"/>'
      + '<feComposite in="b" in2="g" operator="in"/></filter>'
      + `<g filter="url(#t)"><g transform="matrix(${f4(k)} 0 0 ${f4(k)} ${m} ${m})" fill="none" stroke="#fff" `
      + `stroke-width="${f4(px / k)}" stroke-linecap="square">${trazos}</g></g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  };

  // Escala: el ancho de la sección = el ancho de la cancha; trazo de 6 px, el ancho de las tiras de cal del cierre.
  // Las líneas esquivan el texto: la cancha arranca debajo del título y la bajada.
  const cabeza = $('.section-header', section);
  function medir() {
    if (cabeza) {
      const top = cabeza.getBoundingClientRect().bottom - section.getBoundingClientRect().top;
      capa.style.setProperty('--cancha-top', `${Math.round(top + 16)}px`);
    }
    const w = section.clientWidth;
    if (!w || w === ancho) return;
    ancho = w;
    const px = 6, m = px + 2;
    for (const [id, c] of Object.entries(CANCHAS)) {
      const k = (w - 2 * m) / c.a, svg = $(`[data-cancha="${id}"] svg`, capa);   // k: px por metro
      const mascara = tizaMascara(c, k, m, px, w);
      svg.style.setProperty('-webkit-mask-image', mascara);
      svg.style.setProperty('mask-image', mascara);
      svg.style.setProperty('--sw', f4((px + 3) / k));   // 3 px de más: la máscara define el borde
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

/* ------------------------------------------------------------
   06. DEPORTES — tabs, swatches y deep-link desde el hero
   3 listeners delegados en lugar de ~17 individuales.
   Agregar un deporte no requiere tocar este archivo.
   ------------------------------------------------------------ */
(function initDeportes() {
  const section = $('#deportes');
  if (!section) return;

  const tablist = $('.deportes-tabs', section);
  const tabs = $$('.deportes-tab[data-sport]', section);
  const details = $$('.deporte-detail[data-detail]', section);
  if (!tabs.length || !details.length) return;

  const precargadas = new Set();
  const cancha = initCancha(section);

  /** Calienta la caché de la foto de un deporte antes de que se muestre. */
  const prefetch = (sport) => {
    const detail = details.find((d) => d.dataset.detail === sport);
    const img = detail && $('.deporte-detail-img', detail);
    if (!img || precargadas.has(img.src)) return;
    precargadas.add(img.src);
    new Image().src = img.src;
  };

  const activate = (sport) => {
    if (!tabs.some((t) => t.dataset.sport === sport)) return false;

    tabs.forEach((tab) => {
      const on = tab.dataset.sport === sport;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1; // roving tabindex: el tablist es 1 sola parada de tabulación
    });

    details.forEach((d) => { d.hidden = d.dataset.detail !== sport; });
    cancha?.mostrar(sport);
    moverIndicador();
    return true;
  };

  // Indicador deslizante (Bloque 12): una sola pieza que viaja al tab
  // activo. Se mide con offset* (relativo al tablist) y se mueve sólo con
  // transform. Si algo falla acá, el .is-active del CSS sigue marcando.
  let indicador = null;
  function moverIndicador(instantaneo = false) {
    if (!indicador) return;
    const tab = tabs.find((t) => t.classList.contains('is-active'));
    if (!tab || !tab.offsetWidth) return;
    indicador.classList.toggle('is-instant', instantaneo);
    const st = indicador.style;
    st.setProperty('--ind-x', `${tab.offsetLeft}px`);
    st.setProperty('--ind-y', `${tab.offsetTop}px`);
    st.setProperty('--ind-w', `${tab.offsetWidth}px`);
    st.setProperty('--ind-h', `${tab.offsetHeight}px`);
  }

  if (tablist) {
    indicador = document.createElement('span');
    indicador.className = 'deportes-tabs-indicator';
    indicador.setAttribute('aria-hidden', 'true');
    tablist.prepend(indicador);
    tablist.classList.add('has-indicator');
    moverIndicador(true);
    // Cambia el layout (rotar el celular, cruzar 992px, cargar la fuente):
    // se reubica sin animar para que no "viaje" desde la posición vieja.
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => moverIndicador(true)).observe(tablist);
    }
  }

  // Clicks dentro de la sección: tabs y swatches.
  section.addEventListener('click', (e) => {
    const tab = e.target.closest('.deportes-tab[data-sport]');
    if (tab) { activate(tab.dataset.sport); return; }

    const swatch = e.target.closest('.color-swatch');
    if (swatch) selectColor(swatch);
  });

  // Navegación por teclado del tablist (patrón ARIA de tabs).
  tablist?.addEventListener('keydown', (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const actual = tabs.findIndex((t) => t.classList.contains('is-active'));
    const proximo = tabs[(actual + step + tabs.length) % tabs.length];
    activate(proximo.dataset.sport);
    proximo.focus();
  });

  // Grupo de colores (patrón ARIA de radio): un solo Tab, las flechas mueven
  // y seleccionan, como un radio nativo.
  section.addEventListener('keydown', (e) => {
    const grupo = e.target.closest?.('.deporte-colores-swatches');
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!grupo || !step) return;
    e.preventDefault();
    const radios = $$('.color-swatch', grupo);
    const actual = radios.indexOf(e.target.closest('.color-swatch'));
    const proximo = radios[(actual + step + radios.length) % radios.length];
    selectColor(proximo);
    proximo.focus();
  });

  function selectColor(swatch) {
    const grupo = swatch.closest('.deporte-colores');
    const detail = swatch.closest('.deporte-detail');
    if (!grupo || !detail) return;

    $$('.color-swatch', grupo).forEach((s) => {
      const on = s === swatch;
      s.classList.toggle('is-active', on);
      s.setAttribute('aria-checked', String(on));
      s.tabIndex = on ? 0 : -1;
    });

    const img = $('.deporte-detail-img', detail);
    if (img && swatch.dataset.image) {
      img.src = swatch.dataset.image;
      // El alt sigue al color elegido: antes quedaba "Cancha de pádel" con césped azul.
      const deporte = $('.deporte-detail-title', detail)?.textContent.trim().toLowerCase();
      if (deporte && swatch.dataset.color) img.alt = `Cancha de ${deporte} con césped ${swatch.dataset.color.toLowerCase()}`;
    }

    const salida = $('[data-color-out]', grupo);
    if (salida && swatch.dataset.color) salida.textContent = swatch.dataset.color;
  }

  // Deep-link: los íconos del hero activan el tab y bajan a la sección.
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sport-goto]');
    if (!btn) return;
    if (activate(btn.dataset.sportGoto)) {
      irA(section); // 03c: el mismo viaje que los links del menú
    }
  });

  // Prefetch al pasar el mouse por un tab o por un ícono del hero.
  const onHover = (e) => {
    const el = e.target.closest('[data-sport], [data-sport-goto]');
    if (el) prefetch(el.dataset.sport || el.dataset.sportGoto);
  };
  tablist?.addEventListener('pointerenter', onHover, { capture: true });
  $('#hero')?.addEventListener('pointerover', onHover, { passive: true });
})();

/* ------------------------------------------------------------
   07. FORMULARIO → WhatsApp
   En el celu (hasta 767 px) va de a un paso por vez: barra de
   progreso, Atrás / Siguiente, validación por paso con los mismos
   mensajes y foco al primer campo del paso nuevo. Sin JS, en tablet
   y en compu se ven los tres pasos juntos. Los campos, la validación
   del envío y el mensaje de WhatsApp son los mismos en los dos modos.
   ------------------------------------------------------------ */
(function initForm() {
  const form = $('#contact-form');
  if (!form) return;

  const REQUERIDOS = [
    { id: 'nombre', label: 'Nombre completo' },
    { id: 'ciudad', label: 'Ciudad / Localidad' },
    { id: 'deporte', label: 'Tipo de cancha' },
    { id: 'proyecto', label: 'Tipo de proyecto' },
  ];

  const valor = (id) => ($(`#${id}`)?.value || '').trim();

  const setError = (input, mensaje) => {
    const box = $(`#err-${input.id}`);
    if (box) box.textContent = mensaje;
    input.classList.toggle('is-invalid', Boolean(mensaje));
    if (mensaje) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  };

  // Marca los requeridos vacíos de la lista y devuelve el primero.
  const validar = (campos) => {
    let primerInvalido = null;
    for (const campo of campos) {
      const input = $(`#${campo.id}`);
      if (!input) continue;
      const vacio = !input.value.trim();
      setError(input, vacio ? `${campo.label} es obligatorio.` : '');
      if (vacio && !primerInvalido) primerInvalido = input;
    }
    return primerInvalido;
  };

  // Delegación: input y change burbujean hasta el form.
  const limpiar = (e) => {
    if (e.target.id && e.target.classList.contains('is-invalid')) setError(e.target, '');
  };
  form.addEventListener('input', limpiar);
  form.addEventListener('change', limpiar);

  const pasos = initPasos();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // En modo pasos, Enter o el botón antes del último paso sólo avanzan.
    if (pasos && pasos.activo() && !pasos.esUltimo()) {
      pasos.avanzar();
      return;
    }

    const primerInvalido = validar(REQUERIDOS);

    if (primerInvalido) {
      if (pasos) pasos.mostrarCampo(primerInvalido);
      primerInvalido.scrollIntoView({ behavior: SCROLL_BEHAVIOR, block: 'center' });
      setTimeout(() => primerInvalido.focus({ preventScroll: true }), 350);
      return;
    }

    const lineas = [
      '¡Hola Grupo CESPAD! 👋',
      '',
      `👤 *Nombre:* ${valor('nombre')}`,
      `📍 *Ciudad:* ${valor('ciudad')}`,
      `⚽ *Tipo de cancha:* ${valor('deporte')}`,
      `🏗️ *Tipo de proyecto:* ${valor('proyecto')}`,
    ];

    // Opcionales: sólo entran si tienen contenido.
    const opcionales = [
      ['📊 *Etapa:*', valor('etapa')],
      ['📐 *Espacio disponible:*', valor('espacio')],
      ['💬 *Comentario:*', valor('mensaje')],
    ];
    for (const [etiqueta, texto] of opcionales) {
      if (texto) lineas.push(`${etiqueta} ${texto}`);
    }
    lineas.push('', 'Quedo a la espera de su respuesta. ¡Gracias!');

    // Si el tipo de cancha tiene un número asignado en CONFIG.ruteo, va ahí.
    const destino = CONFIG.ruteo[valor('deporte')] || CONFIG.whatsapp;
    const url = waUrl(destino, lineas.join('\n'));
    // Sin 'noopener' en los features: con él window.open devuelve null
    // siempre, el fallback corría igual y WhatsApp se abría dos veces.
    medirWhatsapp('formulario');
    const ventana = window.open(url, '_blank');
    if (ventana) ventana.opener = null;
    else window.location.href = url; // fallback si el navegador bloquea el popup
  });

  /* --- Pasos en el celu ---------------------------------------------
     Un solo paso visible (los otros con hidden: no se tabulan ni los
     alcanza el teclado del celu). Al cambiar: el paso nuevo entra con un
     corrimiento corto (con "reducir movimiento", sólo fundido), la
     tarjeta se alinea debajo del header, el foco va al primer campo y
     "Paso n de 3" se anuncia (aria-live). Si el teclado tapa el campo
     activo, se corre lo justo (visualViewport). */
  function initPasos() {
    const fieldsets = $$('.form-paso', form);
    const progreso = $('[data-form-progreso]', form);
    const estado = $('[data-form-estado]', form);
    const atras = $('[data-form-atras]', form);
    const siguiente = $('[data-form-siguiente]', form);
    const enviar = $('button[type="submit"]', form);
    const acciones = $('.form-acciones', form);
    const tramos = progreso ? $$('.form-progreso-barra span', progreso) : [];
    if (fieldsets.length < 2 || !progreso || !estado || !atras || !siguiente || !enviar) return null;

    const mq = window.matchMedia('(max-width: 767px)');
    const CAMPOS = 'input, select, textarea';
    let activo = false;
    let actual = 0;

    const camposDe = (fs) => $$(CAMPOS, fs);
    const requeridosDe = (fs) => REQUERIDOS.filter((c) => fs.contains($(`#${c.id}`)));
    const headerH = () => $('#site-header')?.offsetHeight || 0;

    const pintar = () => {
      fieldsets.forEach((fs, i) => { fs.hidden = i !== actual; });
      tramos.forEach((t, i) => t.classList.toggle('is-hecho', i <= actual));
      form.dataset.paso = String(actual + 1);
      const ultimo = actual === fieldsets.length - 1;
      siguiente.hidden = ultimo;
      enviar.hidden = !ultimo;
      atras.disabled = actual === 0;
    };

    // Alinea la tarjeta debajo del header si no lo está. Mientras dura ese
    // scroll suave no se corrige nada por el teclado (cortaría el scroll a
    // mitad de camino); al terminar se revisa una vez el campo con foco.
    let quietoHasta = 0;
    let revision = 0;
    const alinear = () => {
      const objetivo = headerH() + 12;
      const delta = form.getBoundingClientRect().top - objetivo;
      if (Math.abs(delta) <= 2) return;
      window.scrollBy({ top: delta, behavior: SCROLL_BEHAVIOR });
      quietoHasta = performance.now() + 600;
      clearTimeout(revision);
      revision = setTimeout(() => asegurarVisible(document.activeElement), 650);
    };

    const ir = (i, { foco = true } = {}) => {
      if (i === actual || i < 0 || i >= fieldsets.length) return;
      form.dataset.dir = i > actual ? 'adelante' : 'atras';
      actual = i;
      pintar();
      const fs = fieldsets[actual];
      fs.classList.remove('is-entrando');
      void fs.offsetWidth; // reinicia la animación si se vuelve rápido
      fs.classList.add('is-entrando');
      // El nombre del paso lo dice el lector al entrar el foco al fieldset.
      estado.textContent = `Paso ${actual + 1} de ${fieldsets.length}`;
      alinear();
      if (foco) camposDe(fs)[0]?.focus({ preventScroll: true });
    };

    const avanzar = () => {
      const invalido = validar(requeridosDe(fieldsets[actual]));
      if (invalido) {
        // La tarjeta mide una pantalla: alineada, se ven el campo y su mensaje.
        alinear();
        invalido.focus({ preventScroll: true });
        return;
      }
      ir(actual + 1);
    };

    fieldsets.forEach((fs) => {
      fs.addEventListener('animationend', () => fs.classList.remove('is-entrando'));
    });
    siguiente.addEventListener('click', avanzar);
    atras.addEventListener('click', () => ir(actual - 1));

    // Enter en un campo de texto: pasa al campo siguiente del paso o, en
    // el último, avanza. En el comentario Enter sigue siendo renglón nuevo.
    form.addEventListener('keydown', (e) => {
      if (!activo || e.key !== 'Enter' || e.isComposing) return;
      const t = e.target;
      if (!(t instanceof HTMLInputElement)) return;
      e.preventDefault();
      const campos = camposDe(fieldsets[actual]);
      const prox = campos[campos.indexOf(t) + 1];
      if (prox) prox.focus();
      else if (actual < fieldsets.length - 1) avanzar();
    });

    // El teclado del celu no tiene que tapar el campo activo ni quedar
    // debajo del pie con el botón. Sólo se mueve si hace falta.
    const vv = window.visualViewport;
    function asegurarVisible(el) {
      if (!activo || !el || !form.contains(el) || !el.matches(CAMPOS) || performance.now() < quietoHasta) return;
      // El grupo entero: rótulo, campo y mensaje de error.
      const r = (el.closest('.form-group') || el).getBoundingClientRect();
      const arriba = (vv ? vv.offsetTop : 0) + headerH() + 8;
      let abajo = vv ? vv.offsetTop + vv.height : innerHeight;
      const pie = acciones?.getBoundingClientRect();
      if (pie && pie.top < abajo && pie.bottom > r.bottom) abajo = Math.min(abajo, pie.top);
      abajo -= 12;
      const delta = r.bottom > abajo ? r.bottom - abajo : r.top < arriba ? r.top - arriba : 0;
      if (delta) window.scrollBy({ top: delta, behavior: 'auto' });
    }
    const alFoco = () => {
      const el = document.activeElement;
      if (el && form.contains(el) && el.matches(CAMPOS)) requestAnimationFrame(() => asegurarVisible(el));
    };
    form.addEventListener('focusin', alFoco);
    if (vv) vv.addEventListener('resize', alFoco);

    // Tecla Enter del teclado del celu: dice "siguiente" donde Enter avanza.
    // Fuera del modo pasos Enter envía, así que la pista se saca.
    const conPista = ['nombre', 'ciudad', 'espacio'].map((id) => $(`#${id}`, form)).filter(Boolean);

    const modo = () => {
      activo = mq.matches;
      form.classList.toggle('form--pasos', activo);
      progreso.hidden = !activo;
      conPista.forEach((el) => {
        if (activo) el.setAttribute('enterkeyhint', 'next');
        else el.removeAttribute('enterkeyhint');
      });
      if (activo) {
        pintar();
      } else {
        fieldsets.forEach((fs) => { fs.hidden = false; fs.classList.remove('is-entrando'); });
        siguiente.hidden = true;
        enviar.hidden = false;
        delete form.dataset.paso;
        delete form.dataset.dir;
      }
    };
    modo();
    mq.addEventListener?.('change', modo);

    return {
      activo: () => activo,
      esUltimo: () => actual === fieldsets.length - 1,
      avanzar,
      // Si el envío encuentra un campo vacío en otro paso, se va a ese paso.
      mostrarCampo: (el) => {
        if (!activo) return;
        const i = fieldsets.findIndex((fs) => fs.contains(el));
        if (i >= 0 && i !== actual) ir(i, { foco: false });
      },
    };
  }
})();

/* ------------------------------------------------------------
   08. WhatsApp global + año
   Un solo número en CONFIG alimenta el FAB y el teléfono visible.
   ------------------------------------------------------------ */
(function initGlobales() {
  // Un solo recorrido cubre el FAB, el teléfono de contacto y los botones
  // de cada deporte. data-wa-msg define el contexto del mensaje.
  $$('[data-wa-link]').forEach((a) => {
    const msg = a.dataset.waMsg
      ? `Hola Grupo CESPAD, quiero consultar por ${a.dataset.waMsg}.`
      : CONFIG.whatsappSaludo;
    a.href = waUrl(CONFIG.whatsapp, msg);
  });
  $$('[data-wa-display]').forEach((el) => { el.textContent = CONFIG.whatsappDisplay; });

  // Segundo asesor: sólo aparece si está cargado en CONFIG.
  if (CONFIG.whatsappSecundario) {
    $$('[data-wa-link-2]').forEach((a) => { a.href = waUrl(CONFIG.whatsappSecundario, CONFIG.whatsappSaludo); });
    $$('[data-wa-display-2]').forEach((el) => { el.textContent = CONFIG.whatsappSecundarioDisplay; });
    $$('[data-wa-secundario]').forEach((el) => { el.hidden = false; });
  }

  // Un solo oyente delegado para todo enlace a WhatsApp. El origen sale de
  // data-origen, del botón flotante, del panel de deporte o de la sección.
  document.addEventListener('click', (e) => {
    // Paso previo del embudo: botones que llevan al formulario (no abren WhatsApp).
    const alForm = e.target.closest('a[href="#contacto"]');
    if (alForm) {
      const sec = alForm.closest('section');
      const desde = sec?.id || sec?.classList[0] || (alForm.closest('header') ? 'menu' : 'otro');
      try { window.va('event', { name: 'ir_a_formulario', data: { origen: desde } }); } catch (_) { /* sin medición */ }
      try { window.clarity('event', 'formulario_' + desde); } catch (_) { /* sin medición */ }
      return;
    }
    const a = e.target.closest('a[href*="api.whatsapp.com"], a[href*="wa.me"]');
    if (!a) return;
    const deporte = a.closest('[data-detail]');
    const origen = a.closest('[data-origen]')?.dataset.origen
      || (a.classList.contains('whatsapp-fab') ? 'flotante'
        : deporte ? 'deporte-' + deporte.dataset.detail
        : a.closest('section[id]')?.id || 'otro');
    medirWhatsapp(origen);
  });

  const anio = $('#year');
  if (anio) anio.textContent = String(new Date().getFullYear());
})();

/* ------------------------------------------------------------
   09. CARRUSEL DE PARQUIZACIÓN
   Flechas en desktop, swipe en mobile/tablet, dots en los dos.
   La cantidad de slides la define el HTML: sumar un <li> alcanza.
   ------------------------------------------------------------ */
(function initCarruselParquizacion() {
  const carrusel = $('[data-carrusel]');
  if (!carrusel) return;

  const track = $('[data-carrusel-track]', carrusel);
  const slides = $$('.parq-slide', carrusel);
  // Con una sola foto no hay nada que recorrer: se deja como foto fija.
  if (!track || slides.length < 2) return;

  const prev = $('[data-carrusel-prev]', carrusel);
  const next = $('[data-carrusel-next]', carrusel);
  const dotsBox = $('[data-carrusel-dots]', carrusel);
  const viewport = $('.parq-viewport', carrusel);

  let indice = 0;
  let arrastre = 0;

  // Los dots se arman acá para que el HTML no tenga que repetir la cantidad.
  const dots = slides.map((_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'parq-dot';
    b.setAttribute('aria-label', `Ver foto ${i + 1} de ${slides.length}`);
    dotsBox?.appendChild(b);
    return b;
  });

  const render = () => {
    track.style.translate = `${-indice * viewport.clientWidth + arrastre}px`;
    if (arrastre) return; // mientras el dedo arrastra no se tocan los controles

    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === indice)));
    // Sin loop: en las puntas la flecha se apaga en vez de dar la vuelta.
    if (prev) prev.disabled = indice === 0;
    if (next) next.disabled = indice === slides.length - 1;
  };

  const ir = (i) => {
    indice = Math.max(0, Math.min(slides.length - 1, i));
    render();
  };

  if (prev) prev.hidden = false;
  if (next) next.hidden = false;
  prev?.addEventListener('click', () => ir(indice - 1));
  next?.addEventListener('click', () => ir(indice + 1));
  dotsBox?.addEventListener('click', (e) => {
    const i = dots.indexOf(e.target.closest('.parq-dot'));
    if (i >= 0) ir(i);
  });

  // Flechas del teclado cuando el foco está adentro del carrusel.
  carrusel.addEventListener('keydown', (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    ir(indice + paso);
  });

  /* Swipe. Sólo para dedo y lápiz: con mouse ya están las flechas, y
     escuchar el mouse acá pelearía con el arrastre nativo de la imagen. */
  let inicioX = 0;
  let siguiendo = false;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    siguiendo = true;
    inicioX = e.clientX;
    track.classList.add('is-dragging');
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!siguiendo) return;
    // Resistencia en las puntas: se mueve un tercio y se nota que no hay más.
    const d = e.clientX - inicioX;
    const enPunta = (d > 0 && indice === 0) || (d < 0 && indice === slides.length - 1);
    arrastre = enPunta ? d / 3 : d;
    render();
  });

  const soltar = () => {
    if (!siguiendo) return;
    siguiendo = false;
    track.classList.remove('is-dragging');
    // Umbral: 15% del ancho visible o 60px, lo que sea más chico.
    const umbral = Math.min(viewport.clientWidth * 0.15, 60);
    const salto = arrastre <= -umbral ? 1 : arrastre >= umbral ? -1 : 0;
    arrastre = 0;
    ir(indice + salto);
  };

  viewport.addEventListener('pointerup', soltar);
  viewport.addEventListener('pointercancel', soltar);
  viewport.addEventListener('pointerleave', soltar);

  // El translate va en px, así que hay que recalcularlo si cambia el ancho.
  window.addEventListener('resize', render, { passive: true });

  render();
})();

/* ------------------------------------------------------------
   10. INSUMOS — la lista marcada arma el mensaje de WhatsApp
   El CTA ya trae un href valido desde el modulo 08. Este modulo
   solo lo reescribe cuando hay algo marcado, asi que sin JS la
   seccion sigue funcionando: manda la consulta generica.
   Agregar un insumo es markup: un <li> con su input y su data-insumo.
   ------------------------------------------------------------ */
(function initInsumos() {
  const seccion = $('#insumos');
  if (!seccion) return;

  const checks = $$('.insumo-check', seccion);
  const cta = $('.insumos-cta', seccion);
  const contador = $('[data-insumos-contador]', seccion);
  const estado = $('[data-insumos-estado]', seccion);
  if (!checks.length || !cta) return;

  const generico = cta.href; // el del modulo 08, con el saludo por defecto

  const actualizar = () => {
    const elegidos = checks.filter((c) => c.checked).map((c) => c.dataset.insumo);

    if (estado) {
      estado.textContent = elegidos.length
        ? `${elegidos.length} de ${checks.length} marcados`
        : 'Nada marcado';
    }

    if (contador) {
      contador.textContent = String(elegidos.length);
      contador.hidden = elegidos.length === 0;
    }

    if (!elegidos.length) {
      cta.href = generico;
      return;
    }

    const lineas = [
      'Hola Grupo CESPAD, quiero consultar por estos materiales, sin instalación:',
      '',
      ...elegidos.map((nombre) => `• ${nombre}`),
      '',
      'Quedo a la espera de su respuesta. ¡Gracias!',
    ];
    cta.href = waUrl(CONFIG.whatsapp, lineas.join('\n'));
  };

  // Un solo listener delegado: sumar un insumo no toca este archivo.
  seccion.addEventListener('change', (e) => {
    if (e.target.classList.contains('insumo-check')) actualizar();
  });

  actualizar();
})();

/* ------------------------------------------------------------
   11. MOVIMIENTO DEL BLOQUE 13
   Dos efectos de mouse, cada uno con early-return si no aplica:
   imán en los botones y luz que sigue al cursor en las tarjetas. Nada de esto se carga con movimiento
   reducido, y sin JS el sitio se ve igual que antes.
   ------------------------------------------------------------ */
(function initMovimiento() {
  if (REDUCED_MOTION) return;

  // (La marca del hero y los títulos ahora los anima GSAP: ver 11b.)

  // Lo que sigue es sólo para mouse: en el celular no hay cursor que seguir.
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // --- Imán: el botón se corre hasta 8px hacia el cursor ---
  const IMAN_MAX = 8;
  $$('.btn--primary').forEach((btn) => {
    let frame = null;
    btn.addEventListener('pointermove', (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
        const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        btn.style.setProperty('--mag-x', `${(dx * IMAN_MAX).toFixed(1)}px`);
        btn.style.setProperty('--mag-y', `${(dy * IMAN_MAX * 0.6).toFixed(1)}px`);
        frame = null;
      });
    }, { passive: true });
    btn.addEventListener('pointerleave', () => {
      if (frame) { cancelAnimationFrame(frame); frame = null; }
      btn.style.setProperty('--mag-x', '0px');
      btn.style.setProperty('--mag-y', '0px');
    });
  });

  // --- Luz que sigue al cursor en tarjetas (un solo oyente delegado) ---
  let pendiente = null;
  document.addEventListener('pointermove', (e) => {
    const card = e.target.closest?.('.por-que-item');
    if (!card || pendiente) return;
    pendiente = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
      pendiente = null;
    });
  }, { passive: true });
})();

/* ------------------------------------------------------------
   11b. HERO — aparición coordinada (ronda 8, DECISIONES §2.33)
   Todo el hero arranca en el MISMO cuadro que el barrido de la marca
   (11c avisa con el evento cespad:hero), así la secuencia es idéntica en
   cualquier equipo y red: antes la marca esperaba su fuente y el resto
   esperaba document.fonts.ready (todas las fuentes), y en un celu lento
   el kicker podía entrar medio segundo después de la marca.
   Mientras tanto el CSS crítico tiene kicker, bajada, botón, íconos y
   flecha ocultos (como la marca); si main.js no llega, aparecen solos a
   los --dia-espera. Partitura, en segundos desde que arranca la marca
   (el barrido dura 1,5 y cruza el medio del texto a los 0,75):
     0,35  kicker letra por letra desde la izquierda, detrás del barrido
     0,70  bajada palabra por palabra desde la derecha
     1,05  botón; 1,15 los cinco íconos de a 60 ms; 1,60 la flecha
   Todo termina a los 2,1 s. Sólo transform y opacity; al terminar el
   texto vuelve a ser texto plano. Si la marca no se anima (reducir
   movimiento, fuente lenta, página ya bajada) todo aparece quieto.
   ------------------------------------------------------------ */
(function initHeroAnim() {
  const seccion = $('#hero');
  const hero = $('.hero-content');
  if (!seccion || !hero) return;
  const listo = () => seccion.classList.add('hero-listo');
  const partir = (el, type, desde, delay, stagger, duration) => {
    if (!el) return;
    SplitText.create(el, {
      type, autoSplit: true,
      onSplit(self) {
        return gsap.from(type === 'words' ? self.words : self.chars, {
          ...desde, opacity: 0, duration, stagger, delay, ease: 'expo.out',
          onComplete: () => self.revert(),
        });
      },
    });
  };
  document.addEventListener('cespad:hero', (e) => {
    if (!e.detail.animado || !GSAP_OK) { listo(); return; }
    partir($('.hero-kicker', hero), 'words,chars', { x: -28 }, 0.35, 0.012, 0.8);
    partir($('.hero-subtitle', hero), 'words', { x: 36 }, 0.7, 0.06, 0.8);
    const boton = $('.btn', hero);
    const iconos = $$('.hero .sport-panel-content');
    const flecha = $('.hero .scroll-arrow');
    const todos = [boton, ...iconos].filter(Boolean);
    sinTransicion(todos);
    const desde = { opacity: 0, y: 10, duration: 0.7, ease: 'power2.out', clearProps: 'transform,opacity' };
    if (boton) gsap.from(boton, { ...desde, delay: 1.05 });
    if (iconos.length) gsap.from(iconos, { ...desde, delay: 1.15, stagger: 0.06 });
    // La flecha tiene su latido en transform: acá sólo el fundido.
    if (flecha) gsap.from($('.icon', flecha), { opacity: 0, duration: 0.6, delay: 1.6, ease: 'power1.out', clearProps: 'opacity' });
    gsap.delayedCall(2.2, () => conTransicion(todos));
    // Los estados iniciales ya están puestos: recién ahora se saca el ocultado del CSS.
    listo();
  }, { once: true });
})();

/* ------------------------------------------------------------
   11c. HERO — aparición de la marca (DiaTextReveal, rondas 6 y 8)
   "Grupo CESPAD" aparece de cero, de izquierda a derecha, detrás de una
   banda ancha con un degradé pastel (violeta, rosa, durazno), una sola
   vez al cargar. El CSS (crítico y styles.css, bloque 6) la tiene oculta
   mientras tanto y hace todo el movimiento; acá se espera la fuente de
   títulos, se arman las dos capas y al terminar se vuelve a texto plano.
   No depende de GSAP. Si no corre (reducir movimiento, pestaña oculta,
   página ya bajada, fuente lenta) se muestra quieta.
   ------------------------------------------------------------ */
(function initHeroDia() {
  const marca = $('.hero .hero-brand');
  if (!marca) return;
  const avisar = (animado) => document.dispatchEvent(new CustomEvent('cespad:hero', { detail: { animado } }));
  const mostrar = () => { marca.classList.add('dia-listo'); avisar(false); };
  // Sin "scripting" el CSS no la ocultó: no hay aparición que hacer.
  if (REDUCED_MOTION || !document.fonts ||
      !window.matchMedia('(scripting: enabled)').matches) { mostrar(); return; }

  // El CSS la muestra solo a los --dia-espera (3 s) si esto no llegó:
  // pasado ese margen ya no se arranca, para no taparla otra vez.
  const espera = parseFloat(getComputedStyle(document.documentElement)
    .getPropertyValue('--dia-espera')) * 1000 || 3000;
  const tope = espera - 400;

  const armar = () => {
    const texto = marca.textContent;
    // Copia de color: el texto mismo, transparente, con el degradé adentro.
    const color = document.createElement('span');
    color.className = 'dia-c';
    color.setAttribute('aria-hidden', 'true');
    color.textContent = texto;
    // Marca real: ventana que avanza con el texto adentro corrido al revés.
    const real = document.createElement('span');
    real.className = 'dia-v';
    const letras = document.createElement('span');
    letras.textContent = texto;
    real.append(letras);
    const dia = document.createElement('span');
    dia.className = 'dia';
    dia.append(color, real);
    real.addEventListener('animationend', function fin(e) {
      if (e.target !== real) return;
      real.removeEventListener('animationend', fin);
      marca.textContent = texto;
    });
    marca.replaceChildren(dia);
    marca.classList.add('dia-listo');
    avisar(true); // 11b arranca el resto del hero en este mismo cuadro
  };

  // Las dos fuentes del hero: la de la marca y la de kicker y bajada
  // (11b las parte en letras y palabras: con la de respaldo se correrían).
  const fuente = Promise.all([
    document.fonts.load('italic 900 1em "Sofia Sans Extra Condensed"'),
    document.fonts.load('600 1em "Sofia Sans"'),
  ]).then((caras) => caras.every((c) => c.length > 0), () => false);
  const reloj = new Promise((ok) => {
    setTimeout(() => ok(false), Math.max(0, tope - performance.now()));
  });
  Promise.race([fuente, reloj]).then((lista) => {
    if (!lista || performance.now() > tope || document.hidden ||
        window.scrollY > window.innerHeight / 2) { mostrar(); return; }
    requestAnimationFrame(armar);
  });
})();

/* ------------------------------------------------------------
   12c. PROYECTOS (oculta hasta tener fotos reales)
   Con ?ver=proyectos en la dirección, la sección y su link del menú
   se muestran sólo en esa visita: es la vista previa para Sebas.
   proyectos.js (tiras + visor) se descarga cuando la sección está
   a pantalla y media de entrar; mientras siga oculta no se descarga nada.
   ------------------------------------------------------------ */
(function initProyectos() {
  const seccion = $('#proyectos');
  if (!seccion) return;
  if (new URLSearchParams(window.location.search).get('ver') === 'proyectos') {
    seccion.hidden = false;
    const link = $('.nav-link[href="#proyectos"]');
    if (link) link.hidden = false;
  }
  if (seccion.hidden || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    const s = document.createElement('script');
    s.src = 'proyectos.js';
    s.onload = () => window.Proyectos && window.Proyectos.crear(seccion);
    document.head.append(s);
  }, { rootMargin: '150% 0px' }); // pantalla y media antes (ronda 7: antes 600 px)
  io.observe(seccion);
})();

/* ------------------------------------------------------------
   12b. NUBES DE PARQUIZACIÓN (Bloque 24)
   nubes.js se descarga cuando Parquización está a pantalla y media de entrar.
   Con ahorro de datos no se descarga y queda el fondo de siempre;
   con "reducir movimiento" o en equipos chicos dibuja una imagen fija.
   ------------------------------------------------------------ */
(function initNubes() {
  const seccion = $('#parquizacion');
  if (!seccion || !('IntersectionObserver' in window)) return;
  if (navigator.connection && navigator.connection.saveData) return;
  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    const s = document.createElement('script');
    s.src = 'nubes.js';
    s.onload = () => window.Nubes && window.Nubes.crear(seccion);
    document.head.append(s);
  }, { rootMargin: '150% 0px' }); // pantalla y media antes (ronda 7: antes 600 px)
  io.observe(seccion);
})();

/* ------------------------------------------------------------
   12. CANCHA VIVA (Bloque 14)
   El fondo animado de fibras de césped vive en cancha-viva.js y se
   descarga recién cuando la franja de cierre está a pantalla y media de
   entrar: la carga inicial no paga nada. Con movimiento reducido
   o con ahorro de datos no se descarga.
   ------------------------------------------------------------ */
(function initCanchaViva() {
  if (REDUCED_MOTION) return;
  if (navigator.connection && navigator.connection.saveData) return;
  if (!('IntersectionObserver' in window)) return;

  const objetivos = [
    [$('.cierre'), 'cierre'],
  ].filter(([el]) => el);
  if (!objetivos.length) return;

  let carga = null;
  const cargar = () => {
    if (!carga) {
      carga = new Promise((listo, fallo) => {
        const s = document.createElement('script');
        s.src = 'cancha-viva.js';
        s.onload = listo;
        s.onerror = fallo;
        document.head.append(s);
      });
    }
    return carga;
  };

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      const nombre = entry.target.dataset.cancha;
      cargar()
        .then(() => window.CanchaViva && window.CanchaViva.crear(entry.target, nombre))
        .catch(() => {});
    }
  }, { rootMargin: '150% 0px' }); // pantalla y media antes (ronda 7: antes 600 px)

  objetivos.forEach(([el, nombre]) => {
    el.dataset.cancha = nombre;
    io.observe(el);
  });
})();

/* ------------------------------------------------------------
   13. BOTÓN DE WHATSAPP QUE NO TAPA
   Se esconde mientras el hero o Contacto ocupan el medio de la
   pantalla. Se esconde mientras se ve el hero (tiene su propio botón y los
   nombres de los deportes abajo, que el círculo tapaba) y mientras se
   ve Contacto (el formulario ya manda a WhatsApp). Sin JS queda visible.
   ------------------------------------------------------------ */
(function initFab() {
  const fab = $('.whatsapp-fab');
  const zonas = [$('#hero'), $('#contacto')].filter(Boolean);
  if (!fab || !zonas.length || !('IntersectionObserver' in window)) return;

  fab.classList.add('fab-js');
  const visibles = new Set();
  // Estado inicial sin esperar al observador: si se carga arriba de todo,
  // arranca escondido y no parpadea.
  const hero = $('#hero');
  if (hero && hero.getBoundingClientRect().bottom > innerHeight / 2) visibles.add(hero);
  const actualizar = () => {
    const oculto = visibles.size > 0;
    fab.classList.toggle('is-oculto', oculto);
    if (oculto) fab.setAttribute('tabindex', '-1');
    else fab.removeAttribute('tabindex');
  };

  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) visibles.add(e.target);
      else visibles.delete(e.target);
    });
    actualizar();
  }, { rootMargin: '-40% 0px -40% 0px' }); // la franja del medio de la pantalla

  // Tampoco tapa un botón principal: si alguno pasa por la franja de abajo
  // de la pantalla (donde vive el círculo), se corre hasta que se vaya.
  const ioBotones = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) visibles.add(e.target);
      else visibles.delete(e.target);
    });
    actualizar();
  }, { rootMargin: '-85% 0px 0px 0px' });

  actualizar();
  zonas.forEach((z) => io.observe(z));
  // Lo mismo con los tabs y los colores de césped de Deportes.
  $$('.btn--primary, .deportes-tabs, .deporte-colores').forEach((b) => ioBotones.observe(b));
})();

// DIAG temporal (ronda 8): se borra antes de cerrar la rama.
if (/[?&]diag\b/.test(location.search)) {
  const s = document.createElement('script');
  s.src = 'diag.js';
  document.head.append(s);
}
