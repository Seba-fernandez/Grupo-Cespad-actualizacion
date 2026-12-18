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

  // Ruteo opcional por tipo de consulta (value exacto de las opciones de #deporte en el formulario).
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
// Equipo modesto o ahorro de datos: se guardan los efectos caros (filtros SVG,
// chispas, desenfoques de fondo). El diseño y las animaciones baratas quedan.
const LIVIANO = (() => {
  const nucleos = navigator.hardwareConcurrency || 4;
  const memoria = navigator.deviceMemory || 4;
  const ahorro = !!(navigator.connection && navigator.connection.saveData);
  return ahorro || nucleos <= 2 || memoria <= 2 || (nucleos <= 4 && memoria <= 3);
})();
if (LIVIANO) document.documentElement.classList.add('liviano');
// Apariciones con GSAP (vendor/gsap, defer antes de main.js). Sin GSAP o con
// "reducir movimiento" no se oculta ni se anima nada: todo queda visible.
const GSAP_OK = !REDUCED_MOTION && !!(window.gsap && window.SplitText);
if (GSAP_OK) gsap.registerPlugin(SplitText);
// Ronda 8: con "reducir movimiento" las apariciones eran un fundido corto.
// Desde §2.57 con esa preferencia todo se muestra de entrada (ver
// initScrollEffects); FUNDIDO queda por si otra pieza lo usa.
const FUNDIDO = REDUCED_MOTION && !!window.gsap;
// §2.57 · Lo que mide al cambiar de tamaño corre en el cuadro siguiente.
// Si cambia el tamaño de algo dentro del mismo aviso del ResizeObserver,
// Safari lo marca como error ("ResizeObserver loop…"). Un cuadro después no
// se nota y el aviso no aparece. Junta varios avisos seguidos en uno.
const alCuadro = (fn) => {
  let pedido = 0;
  return () => {
    if (pedido) return;
    pedido = requestAnimationFrame(() => { pedido = 0; fn(); });
  };
};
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

  // §2.50 · Partir un título (SplitText con máscara por renglón) obliga a
  // medir el texto. Antes se partían todos al cargar y otra vez cuando
  // llegaban las fuentes: dos tareas largas que en un celu lento sumaban
  // bloqueo. Ahora cada título se parte recién cuando le falta una
  // pantalla para entrar; hasta ahí sólo queda transparente.
  let cerca = null;
  const partirTitulo = (el) => {
    const estado = titulos.get(el);
    if (!estado || estado.partido) return;
    estado.partido = true;
    cerca?.unobserve(el);
    el.style.opacity = '';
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
  };

  const esconder = (el) => {
    pendientes.add(el);
    if (titulos.has(el)) {
      el.style.opacity = '0';
      if (cerca) cerca.observe(el);
      else partirTitulo(el);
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
      if (!estado.partido) {
        // Llegó sin partirse (salto o bajada muy rápida).
        if (animado) partirTitulo(el);
        else { estado.partido = true; cerca?.unobserve(el); el.style.opacity = ''; }
      } else if (estado.tw) animado ? estado.tw.play() : estado.tw.progress(1);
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

  // §2.57 · Con "reducir movimiento" no se esconde nada: todo queda visible
  // desde el principio, sin depender de que el navegador avise al bajar. En
  // WebKit (Safari) con esa preferencia, Parquización y Por qué elegirnos
  // quedaban transparentes porque el aviso no llegaba. Antes había un fundido
  // de 0,3 s (§2.33): lo que se pierde es ese fundido, nada más.
  if (REDUCED_MOTION) {
    targets.forEach((el) => {
      if ('reveal' in el.dataset) el.classList.add('is-visible');
      if ('count' in el.dataset) countUp(el);
    });
    return;
  }

  // Fallback: sin IntersectionObserver mostramos todo de una.
  if (!('IntersectionObserver' in window)) {
    targets.forEach((el) => activar(el, false));
    return;
  }

  cerca = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) partirTitulo(entry.target);
  }, { rootMargin: '0px 0px 100% 0px' });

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
  // §2.61 · Deportes en celu mide el alto de pantalla sin barras (100lvh):
  // con la barra del navegador a la vista es un poco más alto que lo que se
  // ve. Al llegar desde el menú o el hero se baja lo justo para que los tabs
  // queden a la vista, sin esconder el título debajo del menú fijo.
  const celu = window.matchMedia('(max-width: 767px)');
  const destinoY = (el) => {
    const margen = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    const max = raiz.scrollHeight - window.innerHeight;
    let y = topeDe(el) - margen;
    if (el.id === 'deportes' && celu.matches) {
      const tabs = el.querySelector('[role="tablist"]');
      const cabeza = el.querySelector('.section-header');
      if (tabs && cabeza) {
        const verTabs = topeDe(tabs) + tabs.offsetHeight + 16 - window.innerHeight;
        const verTitulo = topeDe(cabeza) - margen - 8;
        y = Math.max(y, Math.min(verTabs, verTitulo));
      }
    }
    return Math.max(0, Math.min(max, y));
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
  if ('ResizeObserver' in window) new ResizeObserver(alCuadro(medir)).observe(document.body);
  if (document.readyState === 'complete') medir();
  else window.addEventListener('load', medir, { once: true });
  medir();
})();

/* ------------------------------------------------------------
   04. CINTA — ronda 9: ya no hay JS. La copia para el loop está en el
   HTML (aria-hidden) y la animación arranca desde el CSS, sin botón de
   pausa ni freno con el mouse (pedido de Sebas, DECISIONES §2.39).
   ------------------------------------------------------------ */

/* ------------------------------------------------------------
   05. MENÚ MOBILE
   ------------------------------------------------------------ */
/* Brillo holográfico (integración, 2026-12-16): una banda con el degradé
   del título (violeta, rosa, durazno y un celeste) cruza el botón en
   diagonal, de la esquina de abajo a la derecha a la de arriba a la
   izquierda, con un rebote al final. Una sola vez por botón, después de
   que aparece. Sólo transform; la capa se borra al terminar. */
function brilloHolo(el) {
  if (REDUCED_MOTION || !el || el.querySelector(':scope > .holo')) return;
  const banda = document.createElement('span');
  banda.className = 'holo';
  banda.setAttribute('aria-hidden', 'true');
  banda.addEventListener('animationend', () => banda.remove(), { once: true });
  el.append(banda);
}

(function initMobileMenu() {
  const toggle = $('#nav-toggle');
  const nav = $('#primary-nav');
  if (!toggle || !nav) return;
  const celu = window.matchMedia('(max-width: 991px)');
  const items = () => $$('.nav-link:not([hidden]), .nav-cta', nav);

  // Al abrir en celu y tablet: cada botón aparece con el barrido del título
  // del hero (DiaTextReveal), más corto y de a uno; al terminar Contacto, el
  // brillo holográfico. Al cerrar, todo vuelve a texto plano.
  const restaurar = () => {
    nav.classList.remove('con-barrido');
    items().forEach((a) => {
      if (a.dataset.texto && a.firstElementChild?.classList.contains('dia')) a.textContent = a.dataset.texto;
    });
  };
  const revelar = () => {
    if (REDUCED_MOTION || !celu.matches) return;
    nav.classList.add('con-barrido');
    items().forEach((a, i) => {
      const texto = a.dataset.texto || (a.dataset.texto = a.textContent.trim());
      const color = document.createElement('span');
      color.className = 'dia-c';
      color.setAttribute('aria-hidden', 'true');
      color.textContent = texto;
      const real = document.createElement('span');
      real.className = 'dia-v';
      const letras = document.createElement('span');
      letras.textContent = texto;
      real.append(letras);
      const dia = document.createElement('span');
      dia.className = 'dia';
      dia.style.setProperty("--retardo", `${i * 65}ms`);
      dia.append(color, real);
      real.addEventListener('animationend', function fin(e) {
        if (e.target !== real) return;
        real.removeEventListener('animationend', fin);
        if (a.firstElementChild === dia) a.textContent = texto;
        if (a.classList.contains('nav-cta') && nav.classList.contains('is-open')) brilloHolo(a);
      });
      a.replaceChildren(dia);
    });
  };

  const setOpen = (open) => {
    toggle.classList.toggle('is-open', open);
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    if (open) revelar();
    else restaurar();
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

  // Si se pasa a compu con el menú abierto, se cierra (si no, queda el estado colgado).
  celu.addEventListener?.('change', (e) => { if (!e.matches && nav.classList.contains('is-open')) setOpen(false); });
})();

/* Brillo en los botones de la página: una vez, cuando el botón aparece
   entero en pantalla (después de su reveal). En compu, Contacto del menú
   brilla cuando termina la aparición del hero. */
(function initBrillos() {
  if (REDUCED_MOTION) return;
  const cta = $('#primary-nav .nav-cta');
  const compu = window.matchMedia('(min-width: 992px)');
  document.addEventListener('cespad:hero', (e) => {
    if (compu.matches) setTimeout(() => brilloHolo(cta), e.detail.animado ? 2300 : 400);
  }, { once: true });
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    setTimeout(() => brilloHolo(e.target), e.target.closest('#hero') ? 2000 : 550);
  }), { threshold: 0.9 });
  $$('.btn').forEach((b) => io.observe(b));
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
    rugby: { a: 70, h: 60, d: [...U(70, 60), H(70, 10), punto(32.2, 10), punto(37.8, 10),
      [Array.from({ length: 7 }, (_, i) => `M${2.5 + i * 10} 15h5`).join(''), 15, 15, 'ra'], H(70, 32),
      [Array.from({ length: 7 }, (_, i) => `M${2.5 + i * 10} 50h5`).join(''), 50, 50, 'ra'], H(70, 60)] },
    // FIH: 55 × 45,7 m (media cancha); línea de 22,9 m; área de 14,63 m; punto a 6,475 m.
    hockey: { a: 55, h: 45.7, d: [...U(55, 45.7), H(55, 22.9),
      ['M11.04 0A14.63 14.63 0 0 0 25.67 14.63H29.33A14.63 14.63 0 0 0 43.96 0', 0, 14.63],
      ['M6.04 0A19.63 19.63 0 0 0 25.67 19.63H29.33A19.63 19.63 0 0 0 48.96 0', 0, 19.63, 'ra', '.3 3'],
      punto(27.5, 6.475), H(55, 45.7)] },
  };
})();

function initCancha(section) {
  /* Ronda 8 (DECISIONES §2.34), boceto de Sebas: la cancha cuelga del borde
     de arriba de la sección, como si la línea de fondo fuera ese borde, y
     vive sólo en el aire que queda arriba del título. Nunca pasa por el
     título ni por detrás de la tarjeta, en ningún ancho. Se pinta con tiza
     a medida que se baja (atada al scroll, suavizada) y, al cambiar de
     deporte, la nueva se dibuja sola desde el borde.
     - Escala: la cancha llena el ancho de la sección (con aire a los
       costados) mientras su profundidad entre en la zona; si no entra, se
       angosta y queda centrada. La profundidad puede acortarse hasta 0,75
       del ancho (un escorzo leve, como una foto aérea apenas inclinada);
       más que eso no, para que los círculos sigan leyéndose como círculos.
     - Textura de cal: el trazo animado destapa una máscara con la cancha ya
       pasada por ruido (borde corrido y grano), como las tiras del cierre.
       La máscara se rasteriza una vez por tamaño, no en cada cuadro. */
  const capa = $('.deportes-cancha', section);
  const cabeza = $('.section-header', section);
  if (!capa || !cabeza) return null;
  const NS = 'http://www.w3.org/2000/svg';
  const f2 = (n) => +n.toFixed(2);
  // Profundidad que se muestra de cada cancha (metros desde la línea de fondo).
  const HONDO = { padel: 5.2, tenis: 8, futbol: 21.6, rugby: 16.5, hockey: 21.4 };
  // Escorzo máximo: con círculos (fútbol, hockey) casi nada; con sólo
  // rectas se puede aplanar más y la cancha toma más ancho.
  const ESCORZO = { padel: 0.5, tenis: 0.45, futbol: 0.75, rugby: 0.6, hockey: 0.75 };
  let actual = 'padel', clave = '', objetivo = 0, corriendo = false;
  const svgs = {};
  const dibujo = {};   // por deporte: cuánto está pintado (0 a 1)

  // Los caminos de CANCHAS (en metros) pasados a píxeles, sin la línea de
  // fondo: esa línea es el borde de arriba de la sección.
  function trazos(id, W, Z, px) {
    const c = CANCHAS[id], m = Math.max(12, Math.round(W * 0.025));
    let xs = (W - 2 * m) / c.a;
    const ys = Math.min(xs, (Z - px) / HONDO[id]);
    if (ys / xs < ESCORZO[id]) xs = ys / ESCORZO[id];
    const x0 = (W - c.a * xs) / 2;
    const tx = (x) => f2(x0 + x * xs), ty = (y) => f2(y * ys);
    const convertir = (d) => d.replace(/([MHVAh])([^MHVAh]*)/g, (_, cmd, args) => {
      const n = args.trim().split(/[\s,]+/).filter(Boolean).map(Number);
      if (cmd === 'M') return `M${tx(n[0])} ${ty(n[1])}`;
      if (cmd === 'H') return `H${tx(n[0])}`;
      if (cmd === 'V') return `V${ty(n[0])}`;
      if (cmd === 'h') return `h${f2(n[0] * xs)}`;
      return `A${f2(n[0] * xs)} ${f2(n[1] * ys)} ${n[2]} ${n[3]} ${n[4]} ${tx(n[5])} ${ty(n[6])}`;
    });
    return c.d
      .filter(([d, y0]) => y0 < HONDO[id] && !/^M0 0H/.test(d))
      .map(([d, y0, y1, tipo, guion]) => ({
        d: convertir(d), a: y0 / HONDO[id], b: Math.min(1, y1 / HONDO[id]), tipo,
        guion: guion ? guion.trim().split(/\s+/).map((g) => f2(+g * xs)).join(' ') : '',
      }));
  }

  function mascara(lista, W, Z, px) {
    const paths = lista.map((t) => `<path d="${t.d}"${t.tipo === 'pt'
      ? ` stroke-width="${f2(px * 1.8)}" stroke-linecap="round"` : ''}${
      t.guion ? ` stroke-dasharray="${t.guion}"` : ''}/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Z}">`
      + `<filter id="t" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${Z}" color-interpolation-filters="sRGB">`
      + '<feTurbulence type="fractalNoise" baseFrequency=".32" numOctaves="2" seed="7" result="r"/>'
      + '<feDisplacementMap in="SourceGraphic" in2="r" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="b"/>'
      + '<feColorMatrix in="r" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -2.6 2.4" result="g"/>'
      + '<feComposite in="b" in2="g" operator="in"/></filter>'
      + `<g filter="url(#t)" fill="none" stroke="#fff" stroke-width="${px}">${paths}</g></svg>`;
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  }

  function armar() {
    const W = section.clientWidth;
    const Z = Math.round(cabeza.getBoundingClientRect().top - section.getBoundingClientRect().top - 12);
    // §2.55: en celus bajos el aire de arriba no alcanza y no hay cancha.
    if (!W || Z < 40) { capa.style.height = '0px'; clave = ''; return; }
    const k = `${W}x${Z}`;
    if (k === clave) return;
    clave = k;
    const px = W < 600 ? 3.5 : 5;
    capa.style.height = `${Z}px`;
    for (const id of Object.keys(CANCHAS)) {
      const lista = trazos(id, W, Z, px);
      let svg = svgs[id];
      if (!svg) {
        const div = document.createElement('div');
        div.dataset.cancha = id;
        if (id === actual) div.className = 'is-on';
        svg = svgs[id] = document.createElementNS(NS, 'svg');
        svg.setAttribute('focusable', 'false');
        div.append(svg);
        capa.append(div);
      }
      svg.setAttribute('viewBox', `0 0 ${W} ${Z}`);
      svg.style.setProperty('--sw', `${px + 2.5}px`);
      const m = mascara(lista, W, Z, px);
      svg.style.setProperty('-webkit-mask-image', m);
      svg.style.setProperty('mask-image', m);
      svg.replaceChildren(...lista.map((t) => {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', t.d);
        if (t.tipo) p.setAttribute('class', t.tipo);
        if (t.guion) p.setAttribute('stroke-dasharray', t.guion);
        else p.setAttribute('pathLength', '1');
        p.dataset.a = t.a;
        p.dataset.b = t.b;
        return p;
      }));
    }
    pintar(true);
  }

  // Cada trazo tiene su tramo del progreso: lo que baja desde el borde
  // arranca primero; las líneas de más abajo, los arcos y los puntos, después.
  function pintar(todos) {
    for (const id of todos ? Object.keys(svgs) : [actual]) {
      if (!svgs[id]) continue;   // todavía sin armar (sin aire para la cancha)
      const q = dibujo[id] || 0;
      svgs[id].querySelectorAll('path').forEach((p) => {
        const a = +p.dataset.a * 0.7;
        const b = Math.min(1, a + 0.3 + (+p.dataset.b - +p.dataset.a) * 0.4);
        const t = Math.min(1, Math.max(0, (q - a) / (b - a)));
        if (p.classList.contains('pt') || p.classList.contains('ra')) p.style.opacity = t;
        else p.style.strokeDashoffset = 1 - t;
      });
    }
  }

  // El trazo sigue al scroll con un poco de retraso (12 % por cuadro): se
  // siente como una mano que pinta, y un salto (un ancla, un cambio de
  // deporte) se dibuja en vez de aparecer de golpe.
  function paso() {
    const q = dibujo[actual] || 0;
    const nq = Math.abs(objetivo - q) < 0.002 ? objetivo : q + (objetivo - q) * 0.12;
    dibujo[actual] = nq;
    pintar(false);
    if (nq !== objetivo) requestAnimationFrame(paso);
    else corriendo = false;
  }
  const mover = () => {
    if (corriendo) return;
    corriendo = true;
    requestAnimationFrame(paso);
  };

  // 0 cuando el borde de arriba de la sección entra por abajo de la
  // pantalla; 1 cuando ya subió dos tercios de pantalla.
  function medirScroll() {
    const vh = window.innerHeight;
    const p = (vh - section.getBoundingClientRect().top) / (vh * 0.67);
    objetivo = Math.min(1, Math.max(0, p));
    mover();
  }

  function elegir(sport) {
    $$('[data-cancha]', capa).forEach((s) => s.classList.toggle('is-on', s.dataset.cancha === sport));
  }

  capa.replaceChildren();
  armar();
  new ResizeObserver(alCuadro(armar)).observe(section);

  if (REDUCED_MOTION) {
    // Sin movimiento: cada cancha ya está pintada, sólo cambia cuál se ve.
    Object.keys(CANCHAS).forEach((id) => { dibujo[id] = 1; });
    pintar(true);
    return {
      mostrar(sport) {
        if (!CANCHAS[sport]) return;
        actual = sport;
        elegir(sport);
      },
    };
  }

  let tic = false;
  window.addEventListener('scroll', () => {
    if (tic) return;
    tic = true;
    requestAnimationFrame(() => { tic = false; medirScroll(); });
  }, { passive: true });
  medirScroll();

  return {
    mostrar(sport) {
      if (!CANCHAS[sport] || sport === actual) return;
      dibujo[actual] = 0;
      pintar(false);
      actual = sport;
      dibujo[actual] = 0;
      elegir(sport);
      mover();
    },
  };
}

/* ------------------------------------------------------------
   06. DEPORTES — pista de fotos, tabs, swatches y deep-link desde el hero
   Ronda 8 (§2.32): los cinco deportes van uno al lado del otro en una
   pista con scroll-snap nativo. En táctil se pasa de deporte deslizando
   la foto con el dedo (el navegador separa solo el gesto horizontal del
   vertical: la página sigue scrolleando normal); en compu, el trackpad
   de costado, la rueda con Shift y arrastrar con el mouse. Los tabs, el
   indicador, la cancha pintada y el color del campo siguen a la pista.
   Sin JS queda pádel solo, como antes (los demás paneles con hidden).
   Agregar un deporte no requiere tocar este archivo.
   ------------------------------------------------------------ */
(function initDeportes() {
  const section = $('#deportes');
  if (!section) return;

  const tablist = $('.deportes-tabs', section);
  const tabs = $$('.deportes-tab[data-sport]', section);
  const pista = $('.deportes-card', section);
  const details = tabs.map((t) => $(`.deporte-detail[data-detail="${t.dataset.sport}"]`, section));
  if (!tabs.length || !pista || details.some((d) => !d)) return;

  const cancha = initCancha(section);
  const n = tabs.length;

  // §2.59 · El color del campo va en capas fijas, una por color, que se
  // funden con opacidad (el navegador lo hace sin repintar la sección). Antes
  // se cambiaba el background-color de toda la sección con :has(): en el
  // celu repintaba la sección entera en cada cuadro y trababa el toque.
  // Verde es el pasto de siempre (.bg-pasto): ninguna capa encendida.
  const campo = document.createElement('div');
  campo.className = 'deportes-campo';
  campo.setAttribute('aria-hidden', 'true');
  ['Azul', 'Rojo', 'Terracota', 'Negro'].forEach((c) => {
    const capa = document.createElement('i');
    capa.dataset.c = c;
    campo.append(capa);
  });
  section.prepend(campo);
  const ponerCampo = (detail) => {
    const c = $('.color-swatch.is-active', detail)?.dataset.color || 'Verde';
    campo.querySelectorAll('i').forEach((capa) => capa.classList.toggle('is-on', capa.dataset.c === c));
  };
  const fotoDe = (i) => $('.deporte-detail-img', details[i]);

  // Todos los paneles a la pista; los que no se ven quedan inert (ni foco
  // ni lector de pantalla, como el hidden de antes) pero se pueden deslizar.
  details.forEach((d) => { d.hidden = false; });
  section.classList.add('con-pista');

  let actual = Math.max(0, tabs.findIndex((t) => t.classList.contains('is-active')));

  /** Fotos: la del deporte y sus vecinas antes de que el dedo llegue a ellas. */
  const pedir = (i) => {
    const img = details[i] && fotoDe(i);
    if (img && img.loading === 'lazy') img.loading = 'eager';
  };
  const precargar = (i) => { pedir(i); pedir(i - 1); pedir(i + 1); };
  const precargarTodo = () => details.forEach((_, i) => pedir(i));

  /** Sólo el tab encendido (para el deslice). */
  let tabEncendido = -1;
  function marcarTab(i) {
    if (i === tabEncendido) return;
    tabEncendido = i;
    tabs.forEach((tab, k) => tab.classList.toggle('is-active', k === i));
  }

  /** Estado del deporte elegido: tabs, paneles, cancha y color del campo. */
  function marcar(i, forzar = false) {
    tabEncendido = i;
    if (i === actual && !forzar && !restoRaf) return;
    marcarTabs(i);
    if (restoRaf) { cancelAnimationFrame(restoRaf); restoRaf = 0; }
    marcarResto(i);
  }
  /** El tab elegido (barato): estado, ARIA y orden de tabulación. */
  function marcarTabs(i) {
    tabEncendido = i;
    actual = i;
    tabs.forEach((tab, k) => {
      const on = k === i;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1; // roving tabindex: el tablist es 1 sola parada de tabulación
    });
  }
  /** Lo pesado: paneles, cancha pintada, color del campo y fotos. */
  let restoRaf = 0, restoPara = 0;
  function marcarRestoLuego(i) {
    restoPara = i;
    if (!restoRaf) restoRaf = requestAnimationFrame(() => { restoRaf = 0; marcarResto(restoPara); });
  }
  function marcarResto(i) {
    details.forEach((d, k) => {
      d.classList.toggle('is-current', k === i);
      d.inert = k !== i;
    });
    cancha?.mostrar(tabs[i].dataset.sport);
    ponerCampo(details[i]);
    precargar(i);
  }

  // --- Geometría: dónde frena la pista en cada deporte -----------------
  // El último no siempre puede quedar alineado al inicio (con el asomo del
  // celu la pista termina antes): su parada es el final de la pista.
  let paradas = [], anchoMedido = 0;
  function medirPista() {
    anchoMedido = pista.clientWidth;
    const max = pista.scrollWidth - pista.clientWidth;
    const base = details[0].offsetLeft;
    paradas = details.map((d) => Math.min(d.offsetLeft - base, max));
  }
  /** Progreso continuo (0 a n-1) a partir del scroll. */
  function progreso() {
    const s = pista.scrollLeft;
    if (s <= paradas[0]) return 0;
    for (let k = 0; k < n - 1; k++) {
      const a = paradas[k], b = paradas[k + 1];
      if (s <= b) return b > a ? k + (s - a) / (b - a) : k + 1;
    }
    return n - 1;
  }

  // --- Indicador: una sola pieza que viaja con el dedo ------------------
  // Se mide con offset* (relativo al tablist) y por cuadro sólo cambia el
  // transform. Si algo falla acá, el .is-active del CSS sigue marcando.
  let indicador = null, geo = [];
  function medirTabs() {
    geo = tabs.map((t) => [t.offsetLeft, t.offsetTop, t.offsetWidth, t.offsetHeight]);
    if (!indicador || !geo[0][2]) return;
    indicador.style.setProperty('--ind-w', `${geo[actual][2]}px`);
    indicador.style.setProperty('--ind-h', `${geo[actual][3]}px`);
  }
  function moverIndicador(p) {
    if (!indicador || !geo.length || !geo[0][2]) return;
    const k = Math.min(Math.floor(p), n - 2), t = p - k;
    const a = geo[Math.max(k, 0)], b = geo[Math.max(k, 0) + 1] || a;
    indicador.style.setProperty('--ind-x', `${(a[0] + (b[0] - a[0]) * t).toFixed(2)}px`);
    indicador.style.setProperty('--ind-y', `${(a[1] + (b[1] - a[1]) * t).toFixed(2)}px`);
  }
  if (tablist) {
    indicador = document.createElement('span');
    indicador.className = 'deportes-tabs-indicator';
    indicador.setAttribute('aria-hidden', 'true');
    tablist.prepend(indicador);
    tablist.classList.add('has-indicator');
  }

  // --- La pista manda: scroll -> estado --------------------------------
  // destino >= 0 mientras corre un scroll pedido por un tab: el estado ya
  // es el del destino y no se pisa con los deportes por los que pasa.
  let destino = -1, destinoHasta = 0, cuadro = 0, quieto = 0;
  function alScroll() {
    cuadro = 0;
    // Cambió el ancho (rotar, cruzar 992 px) y todavía no se volvió a medir:
    // el scroll de este cuadro es el reacomodo del navegador, no un gesto.
    if (pista.clientWidth !== anchoMedido) return;
    const p = progreso();
    moverIndicador(p);
    // §2.60 · Mientras el dedo desliza sólo se mueve el indicador y cambia el
    // tab encendido (barato). Lo pesado (paneles inert, cancha pintada, color
    // del campo, fotos) espera a que la pista frene: antes pasaba en la mitad
    // del deslice y ese cuadro se trababa, también en un iPhone.
    if (destino < 0) marcarTab(Math.round(p));
    clearTimeout(quieto);
    quieto = setTimeout(asentar, 140); // respaldo de scrollend (Safari)
  }
  function asentar() {
    clearTimeout(quieto);
    if (pista.clientWidth !== anchoMedido) return;
    // Integración (2026-12-16): con flechas rápidas, el scroll suave anterior
    // termina (o se corta) a mitad de camino y este asentar marcaba el deporte
    // intermedio: el tab elegido volvía atrás (prueba de teclado en 1440 px).
    // Mientras el scroll pedido no llegó, se espera; a los 900 ms se suelta.
    if (destino >= 0 && Math.abs(pista.scrollLeft - paradas[destino]) >= 2 &&
        performance.now() < destinoHasta && !pista.classList.contains('arrastrando')) {
      quieto = setTimeout(asentar, 120);
      return;
    }
    destino = -1;
    pista.classList.remove('arrastrando');
    const p = progreso();
    moverIndicador(p);
    marcar(Math.round(p));
  }
  pista.addEventListener('scroll', () => { if (!cuadro) cuadro = requestAnimationFrame(alScroll); }, { passive: true });
  pista.addEventListener('scrollend', asentar);

  /** Ir a un deporte desde un tab, el teclado o el hero. */
  function ir(i, suave = true) {
    i = Math.max(0, Math.min(n - 1, i));
    const salto = Math.abs(i - actual);
    const lado = Math.sign(i - actual) || 1;
    if (salto === 0 || Math.abs(pista.scrollLeft - paradas[i]) < 1) { marcar(i); return; }
    // §2.60 · Al tocar un tab primero arranca el movimiento y se enciende el
    // tab; el resto del estado (paneles, cancha, campo) va en el cuadro
    // siguiente, así el toque responde en el mismo cuadro. asentar() lo
    // vuelve a confirmar al llegar.
    marcarTabs(i);
    marcarRestoLuego(i);
    destino = i;
    destinoHasta = performance.now() + 900;
    if (suave && salto === 1 && !REDUCED_MOTION) {
      pista.scrollTo({ left: paradas[i], behavior: 'smooth' });
      return;
    }
    // Lejos (o sin movimiento): sin barrer las fotos del medio. El panel
    // llega con un fundido corto desde su lado y el indicador viaja solo.
    indicador?.classList.add('viaja');
    pista.scrollTo({ left: paradas[i], behavior: 'instant' });
    if (!REDUCED_MOTION) {
      // Toques seguidos en varios tabs: se cancelan los fundidos anteriores
      // para que ninguno quede a medias encima de otro (bug de §2.49). Las
      // animaciones del CSS (CSSAnimation) no se tocan.
      details.forEach((d) => d.getAnimations().forEach((a) => {
        if (!(window.CSSAnimation && a instanceof CSSAnimation)) a.cancel();
      }));
      details[i].animate(
        [{ opacity: 0, transform: `translate3d(${lado * 24}px, 0, 0)` }, { opacity: 1, transform: 'none' }],
        { duration: 450, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      setTimeout(() => indicador?.classList.remove('viaja'), 500);
    } else indicador?.classList.remove('viaja');
  }

  // Medir y ubicar: al cargar, al rotar el celu, al cruzar 992 px, al llegar la fuente.
  function ubicar() {
    medirPista();
    medirTabs();
    if (Math.abs(pista.scrollLeft - paradas[actual]) >= 1) {
      destino = actual; // el reacomodo no cambia de deporte
      pista.scrollTo({ left: paradas[actual], behavior: 'instant' });
    }
    moverIndicador(actual);
  }
  marcar(actual, true);
  ubicar();
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(alCuadro(() => ubicar()));
    ro.observe(pista);
    if (tablist) ro.observe(tablist);
  }

  // Fotos: la del deporte y sus vecinas cuando la sección se acerca; todas
  // al primer toque de la pista (el dedo puede ir lejos).
  new IntersectionObserver((es, io) => {
    if (!es[0].isIntersecting) return;
    io.disconnect();
    precargar(actual);
  }, { rootMargin: '50% 0px' }).observe(section);
  pista.addEventListener('pointerdown', precargarTodo, { once: true, passive: true });
  pista.addEventListener('wheel', precargarTodo, { once: true, passive: true });

  // --- Resistencia en los extremos (regla de Sebas, §2.60) ---------------
  // Al llegar a la primera o la última foto y seguir tirando, la pista se
  // corre cada vez menos (la curva de goma de iOS: 1 - 1/(x·0,55/ancho + 1)) y
  // al soltar vuelve con un resorte corto. Si llega de un envión, rebota
  // apenas. Sólo transform en la pista: lo mueve el compositor.
  const goma = (x, ancho) => (1 - 1 / ((Math.abs(x) * 0.55) / ancho + 1)) * ancho * Math.sign(x);
  let rb = null, rbAnim = null;
  const ponerGoma = (px) => { pista.style.transform = px ? `translate3d(${px.toFixed(1)}px, 0, 0)` : ''; };
  const soltarGoma = () => {
    if (!rb || !rb.px) { rb = null; return; }
    const desde = rb.px;
    rb = null;
    ponerGoma(0);
    if (REDUCED_MOTION || !pista.animate) return;
    rbAnim = pista.animate([{ transform: `translate3d(${desde.toFixed(1)}px, 0, 0)` }, { transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  };
  pista.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    rbAnim?.cancel();
    rb = { x0: e.touches[0].clientX, y0: e.touches[0].clientY, eje: '', origen: null, px: 0 };
  }, { passive: true });
  pista.addEventListener('touchmove', (e) => {
    if (!rb || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (!rb.eje) {
      const dx = t.clientX - rb.x0, dy = t.clientY - rb.y0;
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      rb.eje = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    }
    if (rb.eje !== 'x') return;
    const max = pista.scrollWidth - pista.clientWidth;
    const alInicio = pista.scrollLeft <= 0.5, alFin = pista.scrollLeft >= max - 0.5;
    if (rb.origen === null) {
      if (!alInicio && !alFin) return;
      rb.origen = t.clientX;
    }
    let d = t.clientX - rb.origen;
    if ((alInicio && d < 0) || (alFin && d > 0) || (!alInicio && !alFin)) d = 0;
    if (!d && rb.px) { rb.px = 0; ponerGoma(0); rb.origen = null; return; }
    rb.px = goma(d, pista.clientWidth);
    ponerGoma(rb.px);
  }, { passive: true });
  pista.addEventListener('touchend', soltarGoma, { passive: true });
  pista.addEventListener('touchcancel', soltarGoma, { passive: true });
  // Envión que termina en un extremo: un rebote chico hacia afuera y vuelta.
  let velPista = 0, xPrev = pista.scrollLeft, tPrev = 0;
  pista.addEventListener('scroll', () => {
    const t = performance.now();
    if (tPrev) velPista = (pista.scrollLeft - xPrev) / Math.max(1, t - tPrev);
    xPrev = pista.scrollLeft; tPrev = t;
  }, { passive: true });
  pista.addEventListener('scrollend', () => {
    const max = pista.scrollWidth - pista.clientWidth;
    const v = velPista; velPista = 0; tPrev = 0;
    if (rb || REDUCED_MOTION || !pista.animate || Math.abs(v) < 0.6) return;
    const enBorde = (v < 0 && pista.scrollLeft <= 0.5) || (v > 0 && pista.scrollLeft >= max - 0.5);
    if (!enBorde) return;
    const px = -Math.sign(v) * Math.min(18, Math.abs(v) * 10);
    rbAnim = pista.animate([{ transform: 'none' }, { transform: `translate3d(${px.toFixed(1)}px, 0, 0)`, offset: 0.35 }, { transform: 'none' }],
      { duration: 460, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
  });

  // --- Arrastre con el mouse (compu) ------------------------------------
  // El dedo y el trackpad ya los resuelve el navegador. El mouse arrastra
  // recién pasados 6 px (un clic en un color o en el botón no se toca) y al
  // soltar frena en el deporte más cercano, o en el siguiente si hubo envión.
  let arr = null;
  pista.addEventListener('dragstart', (e) => e.preventDefault());
  pista.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    if (e.target.closest('a, button, input, select, textarea')) return;
    arr = { id: e.pointerId, x0: e.clientX, s0: pista.scrollLeft, i0: actual, x: e.clientX, t: e.timeStamp, v: 0, movio: false };
  });
  pista.addEventListener('pointermove', (e) => {
    if (!arr || e.pointerId !== arr.id) return;
    const dx = e.clientX - arr.x0;
    if (!arr.movio) {
      if (Math.abs(dx) < 6) return;
      arr.movio = true;
      pista.setPointerCapture(e.pointerId);
      pista.classList.add('arrastrando');
    }
    const dt = e.timeStamp - arr.t;
    if (dt > 0) arr.v = (e.clientX - arr.x) / dt; // px/ms, positivo hacia la derecha
    arr.x = e.clientX; arr.t = e.timeStamp;
    pista.scrollLeft = arr.s0 - dx;
  });
  const soltar = (e) => {
    if (!arr || e.pointerId !== arr.id) return;
    const a = arr; arr = null;
    if (!a.movio) return;
    // Que el clic que sigue al arrastre no abra nada.
    pista.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, once: true });
    setTimeout(() => pista.classList.remove('arrastrando'), 700);
    let i = Math.round(progreso());
    if (i === a.i0 && Math.abs(a.v) > 0.35) i = a.i0 - Math.sign(a.v);
    i = Math.max(0, Math.min(n - 1, i));
    marcar(i);
    destino = i;
    pista.scrollTo({ left: paradas[i], behavior: REDUCED_MOTION ? 'instant' : 'smooth' });
  };
  pista.addEventListener('pointerup', soltar);
  pista.addEventListener('pointercancel', soltar);

  // --- Clics: tabs, colores y la foto que asoma -------------------------
  section.addEventListener('click', (e) => {
    const tab = e.target.closest('.deportes-tab[data-sport]');
    if (tab) { ir(tabs.indexOf(tab)); return; }

    const swatch = e.target.closest('.color-swatch');
    if (swatch) { selectColor(swatch); return; }

    // La foto vecina que asoma es inert: el toque cae en la pista y se
    // resuelve por posición. Tocarla lleva a ese deporte.
    if (e.target === pista) {
      const r = details[actual].getBoundingClientRect();
      if (e.clientX > r.right) ir(actual + 1);
      else if (e.clientX < r.left) ir(actual - 1);
    }
  });

  // Navegación por teclado del tablist (patrón ARIA de tabs).
  tablist?.addEventListener('keydown', (e) => {
    const paso = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const fin = { Home: 0, End: n - 1 }[e.key];
    if (!paso && fin === undefined) return;
    e.preventDefault();
    const i = fin !== undefined ? fin : (actual + paso + n) % n;
    ir(i, Math.abs(i - actual) === 1);
    tabs[i].focus({ preventScroll: true });
  });

  // Grupo de colores (patrón ARIA de radio): un solo Tab, las flechas mueven
  // y seleccionan, como un radio nativo.
  section.addEventListener('keydown', (e) => {
    const grupo = e.target.closest?.('.deporte-colores-swatches');
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!grupo || !step) return;
    e.preventDefault();
    const radios = $$('.color-swatch', grupo);
    const pos = radios.indexOf(e.target.closest('.color-swatch'));
    const proximo = radios[(pos + step + radios.length) % radios.length];
    selectColor(proximo);
    proximo.focus();
  });

  /* Ronda 9 (§2.38): cambio de color sin espera. Antes se cambiaba el src y
     la foto nueva tardaba lo que tardaba en bajar. Ahora:
     - las fotos de los colores se piden antes (al acercar el dedo o el mouse
       a los colores, al tomar foco y al entrar la sección), así el cambio
       no espera la red;
     - la foto nueva entra encima de la vieja con un velo curvo en diagonal
       (un círculo enorme que crece desde la esquina de abajo a la izquierda,
       con borde difuso): se ve como un telón que se corre en curva. 420 ms,
       una sola capa, sin tocar el layout. Al terminar, la foto de abajo pasa
       a ser la nueva y el velo se va: nada se reacomoda.
     - Con "reducir movimiento", cambio directo. */
  const fotosPedidas = new Set();
  const pedirFotos = (grupo) => {
    $$('.color-swatch[data-image]', grupo).forEach((s) => {
      const src = s.dataset.image;
      if (fotosPedidas.has(src)) return;
      fotosPedidas.add(src);
      const im = new Image();
      im.decoding = 'async';
      im.src = src;
    });
  };
  ['pointerenter', 'touchstart', 'focusin'].forEach((ev) => {
    section.addEventListener(ev, (e) => {
      const grupo = e.target.closest?.('.deporte-colores');
      if (grupo) { pedirFotos(grupo); campo.classList.add('con-textura'); }
    }, { passive: true, capture: true });
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const pide = () => {
        $$('.deporte-detail.is-current .deporte-colores', section).forEach(pedirFotos);
        campo.classList.add('con-textura');
      };
      if ('requestIdleCallback' in window) requestIdleCallback(pide, { timeout: 2000 });
      else setTimeout(pide, 600);
    }, { rootMargin: '50% 0px' });
    io.observe(section);
  }

  // §2.59 · Foto y campo en un solo movimiento: la foto nueva entra encima
  // de la vieja con un fundido y el color del campo cambia en el mismo
  // cuadro, con la misma duración y curva. Sólo opacidad: lo hace el
  // compositor, sin repintar. Antes la foto entraba con una máscara curva
  // que crecía (§2.38), que se repintaba en cada cuadro y en el celu
  // congelaba la pantalla 250 a 430 ms en cada toque.
  const FUNDIDO_MS = 260;
  const velos = new WeakMap();
  function cambiarFoto(img, src, alEmpezar) {
    if (img.getAttribute('src') === src) { alEmpezar(); return; }
    const anterior = velos.get(img);
    if (anterior) { anterior.cancel(); }
    if (REDUCED_MOTION || !img.offsetWidth || !('animate' in img)) {
      img.src = src;
      alEmpezar();
      return;
    }
    const velo = img.cloneNode(false);
    velo.removeAttribute('id');
    velo.removeAttribute('loading');
    velo.alt = '';
    velo.setAttribute('aria-hidden', 'true');
    velo.classList.add('foto-velo');
    Object.assign(velo.style, {
      left: `${img.offsetLeft}px`,
      top: `${img.offsetTop}px`,
      width: `${img.offsetWidth}px`,
      height: `${img.offsetHeight}px`,
    });
    velo.src = src;
    const correr = () => {
      img.after(velo);
      const a = velo.animate([{ opacity: 0 }, { opacity: 1 }],
        { duration: FUNDIDO_MS, easing: 'cubic-bezier(0.33, 0, 0.2, 1)', fill: 'forwards' });
      alEmpezar();
      const limpiar = () => { velo.remove(); velos.delete(img); };
      velos.set(img, { cancel() { a.cancel(); img.src = src; limpiar(); } });
      a.onfinish = () => {
        img.src = src;
        // La de abajo ya está decodificada (es la misma): se saca el velo
        // en el cuadro siguiente, sin parpadeo.
        (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(() => requestAnimationFrame(limpiar));
      };
    };
    // Espera a que la foto nueva esté lista para que foto y campo arranquen juntos.
    (velo.decode ? velo.decode() : Promise.resolve()).then(correr, () => { img.src = src; alEmpezar(); });
  }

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
    const esActual = detail.classList.contains('is-current');
    const alEmpezar = () => { if (esActual) ponerCampo(detail); };
    if (!img || !swatch.dataset.image) alEmpezar();
    if (img && swatch.dataset.image) {
      cambiarFoto(img, swatch.dataset.image, alEmpezar);
      // El alt sigue al color elegido: antes quedaba "Cancha de pádel" con césped azul.
      const deporte = $('.deporte-detail-title', detail)?.textContent.trim().toLowerCase();
      if (deporte && swatch.dataset.color) img.alt = `Cancha de ${deporte} con césped ${swatch.dataset.color.toLowerCase()}`;
    }

    const salida = $('[data-color-out]', grupo);
    if (salida && swatch.dataset.color) salida.textContent = swatch.dataset.color;
  }

  // Deep-link: los íconos del hero eligen el deporte y bajan a la sección.
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-sport-goto]');
    if (!btn) return;
    const i = tabs.findIndex((t) => t.dataset.sport === btn.dataset.sportGoto);
    if (i < 0) return;
    pedir(i);
    ir(i, false);
    irA(section); // 03c: el mismo viaje que los links del menú
  });

  // Prefetch al pasar el mouse por un tab o por un ícono del hero.
  const onHover = (e) => {
    const el = e.target.closest('[data-sport], [data-sport-goto]');
    const i = el ? tabs.findIndex((t) => t.dataset.sport === (el.dataset.sport || el.dataset.sportGoto)) : -1;
    if (i >= 0) pedir(i);
  };
  tablist?.addEventListener('pointerenter', onHover, { capture: true });
  $('#hero')?.addEventListener('pointerover', onHover, { passive: true });

  // §2.60 · Sin la demostración al entrar (pedido de Sebas): las fotos ya
  // no se corren solas. El asomo de las vecinas a los costados alcanza para
  // ver que hay más.
})();

/* ------------------------------------------------------------
   06b. DEPORTES — barrido al deslizar (§2.54, propio, desde cero)
   Mientras la pista de tarjetas se mueve, cada tarjeta se inclina y se
   estira hacia el lado contrario al movimiento, la foto se estira un poco
   más adentro de su marco (como una toma con barrido) y aparece un filo
   rosa y celeste en los bordes. Todo sale de la velocidad del scroll de la
   pista: JS escribe transform y opacity en cada tarjeta, su foto y su filo
   (nada que obligue a recalcular el resto), y eso lo pinta el compositor. Al frenar vuelve a cero
   con un resorte corto. Sólo hasta 991 px y sin "reducir movimiento".
   ------------------------------------------------------------ */
(function initBarridoDeportes() {
  const pista = $('#deportes .deportes-card');
  if (!pista || REDUCED_MOTION) return;
  const celu = window.matchMedia('(max-width: 991px)');
  const VEL_MAX = 1.6;   // px/ms que cuentan como barrido completo (un deslice rápido del dedo)
  // §2.55 · Más liviano (en el celu de Sebas daba tirones): sólo se mueve la
  // tarjeta, ya no su foto por separado, y las capas del compositor existen
  // únicamente mientras dura el gesto y en las tarjetas que se ven. Antes
  // quedaban 15 capas fijas con fotos grandes (5 tarjetas x tarjeta, foto y
  // filo), que en un Android son memoria de GPU todo el rato.
  const piezas = $$('.deporte-detail', pista).map((d) => {
    const filo = document.createElement('span');
    filo.className = 'barrido-filo';
    filo.setAttribute('aria-hidden', 'true');
    d.append(filo);
    return { d, filo, puesto: false };
  });
  const liviano = () => document.documentElement.classList.contains('liviano');
  let ultimoX = pista.scrollLeft, ultimoT = 0, valor = 0, objetivo = 0, cuadro = 0, quieto = 0;
  let paso = 0;
  const medir = () => {
    paso = piezas.length > 1 ? piezas[1].d.offsetLeft - piezas[0].d.offsetLeft : pista.clientWidth;
  };

  const reposo = (p) => {
    p.puesto = false;
    p.filo.style.opacity = ''; p.filo.style.willChange = '';
  };
  const limpiar = () => { piezas.forEach((p) => { if (p.puesto) reposo(p); }); pista.classList.remove('barriendo'); };

  const poner = (v) => {
    const a = Math.min(1, Math.abs(v));
    // §2.60 · La tarjeta ya no se inclina ni se estira (pedido de Sebas: que
    // se mantenga centrada). Al correr sólo aparece el filo de vidrio con la
    // aberración de color en el borde, según la velocidad.
    const filo = liviano() ? '0' : (a * 0.95).toFixed(3);
    if (!paso) medir();
    const actual = Math.round(pista.scrollLeft / (paso || 1));
    piezas.forEach((p, i) => {
      if (Math.abs(i - actual) > 1) { if (p.puesto) reposo(p); return; }
      if (!p.puesto) { p.puesto = true; p.filo.style.willChange = 'opacity'; }
      p.filo.style.opacity = filo;
    });
  };

  const cuadroSig = (t) => {
    cuadro = 0;
    const dt = Math.max(1, t - (ultimoT || t - 16));
    const x = pista.scrollLeft;
    const vel = (x - ultimoX) / dt;
    ultimoX = x; ultimoT = t;
    if (Math.abs(vel) > 0.02) { objetivo = Math.max(-1, Math.min(1, vel / VEL_MAX)); quieto = 0; }
    else { quieto += dt; objetivo = 0; }
    // Sube rápido y baja un poco más lento: el barrido se nota al soltar.
    valor += (objetivo - valor) * (Math.abs(objetivo) > Math.abs(valor) ? 0.45 : 0.18);
    if (Math.abs(valor) < 0.004 && quieto > 80) { valor = 0; limpiar(); ultimoT = 0; return; }
    poner(valor);
    cuadro = requestAnimationFrame(cuadroSig);
  };

  pista.addEventListener('scroll', () => {
    if (!celu.matches) return;
    if (!cuadro) {
      if (!ultimoT) ultimoX = pista.scrollLeft;
      pista.classList.add('barriendo');
      cuadro = requestAnimationFrame(cuadroSig);
    }
  }, { passive: true });
  window.addEventListener('resize', () => { paso = 0; }, { passive: true });
  celu.addEventListener?.('change', () => {
    if (!celu.matches) { cancelAnimationFrame(cuadro); cuadro = 0; valor = 0; ultimoT = 0; limpiar(); }
  });
})();

/* §2.55 · Las fotos de Deportes se piden antes de que se vean. Con
   loading="lazy" dentro de la pista horizontal el navegador recién pedía la
   de fútbol cuando la tarjeta ya estaba en pantalla, y en el celu se veía
   el hueco un buen rato. Ahora, cuando la sección está a una pantalla y
   media, las cinco pasan a eager (pádel y tenis ya venían cargadas). */
(function initFotosDeportes() {
  const seccion = $('#deportes');
  if (!seccion) return;
  const fotos = $$('.deporte-detail-img', seccion);
  // decode(): la foto queda decodificada antes de entrar, así el primer cuadro
  // en que aparece no tiene que hacerlo en medio del deslice.
  const pedir = () => fotos.forEach((img) => {
    if (img.loading !== 'eager') img.loading = 'eager';
    if (img.decode) img.decode().catch(() => {});
  });
  if (!('IntersectionObserver' in window)) { pedir(); return; }
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { io.disconnect(); pedir(); }
  }, { rootMargin: '150% 0px' });
  io.observe(seccion);
})();

/* ------------------------------------------------------------
   06c. FOTOS LISTAS ANTES DE LLEGAR (§2.59)
   Pedido de Sebas: que las fotos no aparezcan "de golpe" al bajar.
   - Con la página cargada (y el navegador libre) se piden todas las fotos
     de las secciones visibles que todavía esperaban (loading="lazy"): son
     pocas y livianas, y así ya están cuando la persona llega.
   - Cada foto se decodifica una pantalla y media antes de entrar, para que
     el primer cuadro en que aparece no tenga que hacerlo en pleno scroll.
   - Si aun así una foto no llegó cuando entra (red lenta), no aparece a
     medio cargar: entra con un fundido corto cuando ya está entera.
   El hero y las fotos de Deportes ya van por su lado (eager e initFotosDeportes).
   ------------------------------------------------------------ */
(function initFotosListas() {
  const fotos = $$('main img').filter((img) =>
    !img.closest('#hero, #deportes, [hidden]') && !img.classList.contains('foto-velo'));
  if (!fotos.length) return;

  fotos.forEach((img) => {
    if (img.complete && img.naturalWidth) return;
    img.classList.add('foto-espera');
    const mostrar = () => {
      if (!img.classList.contains('foto-espera')) return;
      img.classList.remove('foto-espera');
      if (!REDUCED_MOTION && img.animate && img.getBoundingClientRect().bottom > 0) {
        img.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'cubic-bezier(0.33, 0, 0.2, 1)' });
      }
    };
    img.addEventListener('load', () => {
      (img.decode ? img.decode() : Promise.resolve()).catch(() => {}).then(mostrar);
    }, { once: true });
    img.addEventListener('error', mostrar, { once: true });
  });

  const pedirTodas = () => fotos.forEach((img) => { if (img.loading === 'lazy') img.loading = 'eager'; });
  const libre = (fn) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 800));
  if (document.readyState === 'complete') libre(pedirTodas);
  else window.addEventListener('load', () => libre(pedirTodas), { once: true });

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const img = e.target;
        if (img.loading === 'lazy') img.loading = 'eager';
        if (img.decode) img.decode().catch(() => {});
      });
    }, { rootMargin: '150% 0px' });
    fotos.forEach((img) => io.observe(img));
  }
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
    { id: 'deporte', label: 'Tipo de cancha', msg: 'Elegí al menos una cancha.' },
    { id: 'proyecto', label: 'Tipo de proyecto' },
  ];

  // Texto o grupo de opciones: form.elements da el valor del radio marcado;
  // en un grupo de casillas (§2.60, canchas) se juntan las marcadas.
  const valor = (id) => {
    const el = form.elements.namedItem(id);
    if (el && el.length && el[0].type === 'checkbox') {
      return Array.from(el).filter((c) => c.checked).map((c) => c.value).join(', ');
    }
    return (el && typeof el.value === 'string' ? el.value : '').trim();
  };
  const GRUPO = '[role="radiogroup"], [role="group"]';
  // Donde va el foco: en un grupo de opciones, la marcada o la primera.
  const focoDe = (el) => (el?.matches?.(GRUPO)
    ? el.querySelector('input:checked') || el.querySelector('input') : el);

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
      const vacio = !valor(campo.id);
      setError(input, vacio ? (campo.msg || `${campo.label} es obligatorio.`) : '');
      if (vacio && !primerInvalido) primerInvalido = input;
    }
    return primerInvalido;
  };

  // Delegación: input y change burbujean hasta el form.
  const limpiar = (e) => {
    const campo = e.target.closest(GRUPO) || e.target;
    if (campo.id && campo.classList.contains('is-invalid')) setError(campo, '');
  };
  form.addEventListener('input', limpiar);
  form.addEventListener('change', limpiar);

  // Destildar (2026-12-17, pedido de Sebas): tocar de nuevo la opción elegida
  // la saca, como esperan quienes vienen de casillas. Sólo con puntero: con
  // teclado las flechas cambian de opción como en cualquier radio. Si la
  // pregunta es obligatoria, el aviso aparece al avanzar, como siempre.
  let estabaMarcado = null;
  form.addEventListener('pointerdown', (e) => {
    const opcion = e.target.closest('.form-opcion');
    const radio = opcion && $('input[type="radio"]', opcion);
    estabaMarcado = radio && radio.checked ? radio : null;
  });
  form.addEventListener('click', (e) => {
    // El clic en el texto de la opción llega dos veces (rótulo y radio):
    // se actúa sólo en el del radio. Con teclado no hay pointerdown, así
    // que estabaMarcado queda en null y no se destilda nada.
    const radio = e.target;
    if (!estabaMarcado || radio !== estabaMarcado) return;
    estabaMarcado = null;
    radio.checked = false;
    radio.dispatchEvent(new Event('change', { bubbles: true }));
  });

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
      setTimeout(() => focoDe(primerInvalido)?.focus({ preventScroll: true }), 350);
      return;
    }

    const lineas = [
      '¡Hola Grupo CESPAD! 👋',
      '',
      `👤 *Nombre:* ${valor('nombre')}`,
      `📍 *Ciudad:* ${valor('ciudad')}`,
      `⚽ *Canchas:* ${valor('deporte')}`,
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
    // Con varias canchas marcadas, la primera que tenga número asignado.
    const marcadas = valor('deporte').split(', ');
    const destino = marcadas.map((d) => CONFIG.ruteo[d]).find(Boolean) || CONFIG.whatsapp;
    const url = waUrl(destino, lineas.join('\n'));
    // Sin 'noopener' en los features: con él window.open devuelve null
    // siempre, el fallback corría igual y WhatsApp se abría dos veces.
    medirWhatsapp('formulario');
    form.dispatchEvent(new CustomEvent('cespad:enviando'));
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
  // §2.50 · Con una sola columna (menos de 992 px) el botón "Pedí tu
  // presupuesto" caía en el título y la lista de contacto empujaba el
  // formulario una pantalla más abajo. Ahí la lista va después del
  // formulario; en compu vuelve a su columna. Se mueve el nodo para que
  // teclado y lector sigan el orden que se ve.
  (function ordenarContacto() {
    const lista = $('#contacto .contact-info');
    const casa = lista?.parentElement;
    if (!lista || !casa) return;
    const una = window.matchMedia('(max-width: 991px)');
    const aplicar = () => {
      if (una.matches) form.after(lista);
      else casa.append(lista);
      lista.classList.toggle('contact-info--abajo', una.matches);
    };
    aplicar();
    una.addEventListener?.('change', aplicar);
  })();

  function initPasos() {
    let fieldsets = $$('.form-paso', form);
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

    // Orden en el celu (revisión integral, §2.48): primero lo que se toca
    // (tipo de cancha y de proyecto), después lo opcional y al final nombre y
    // ciudad, con el botón de enviar. Empezar por lo fácil y pedir los datos
    // personales al final (Venture Harbour, formularios por pasos). En tablet
    // y compu queda el orden de siempre, con "Tus datos" arriba. Se mueve el
    // nodo (no CSS order) para que el orden del teclado y del lector sea el
    // mismo que se ve.
    const datos = fieldsets[0];
    const ordenar = (celu) => {
      if (!datos || !acciones) return;
      if (celu) acciones.before(datos);
      else progreso.after(datos);
      fieldsets = $$('.form-paso', form);
      fieldsets.forEach((fs, i) => {
        const num = $('.form-paso-num', fs);
        if (num) num.textContent = String(i + 1);
      });
    };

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
        focoDe(invalido)?.focus({ preventScroll: true });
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
      // Un grupo de opciones cuenta como un solo campo.
      const campos = camposDe(fieldsets[actual])
        .filter((c, i, todos) => c.type !== 'radio' || todos.findIndex((o) => o.name === c.name) === i);
      const i = campos.findIndex((c) => c === t || (t.type === 'radio' && c.name === t.name));
      const prox = campos[i + 1];
      if (prox) focoDe(prox.closest(GRUPO) || prox).focus();
      else if (actual < fieldsets.length - 1) avanzar();
      else form.requestSubmit?.();
    });

    // El teclado del celu no tiene que tapar el campo activo ni quedar
    // debajo del pie con el botón. Sólo se mueve si hace falta.
    const vv = window.visualViewport;
    function asegurarVisible(el) {
      if (!activo || !el || !form.contains(el) || !el.matches(CAMPOS) || performance.now() < quietoHasta) return;
      // Las opciones no abren teclado: moverlas al tocarlas haría perder el toque.
      if (el.type === 'radio') return;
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
      ordenar(activo);
      form.classList.toggle('form--pasos', activo);
      progreso.hidden = !activo;
      conPista.forEach((el) => {
        if (activo) el.setAttribute('enterkeyhint', el.id === 'ciudad' ? 'send' : 'next');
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
   09b. COMPARADOR — una sola tabla con franja que se arrastra
   (integración, 2026-12-16). Motor del comparador elástico de NEXUS
   (06-motion/micro/comparador-elastico): resorte, línea que se curva con
   la velocidad, desenfoque con separación de color en la capa que entra
   y chispas desde la línea. Arranca a la mitad (revisión integral,
   §2.48): estándar a la izquierda, CESPAD a la derecha. Al entrar en
   pantalla hace una pasada sola (enseña que se mueve) y el círculo
   late dos veces. Arrastrada cerca de un margen se engancha ahí como un telón (nunca pegada al borde: los
   gestos de volver del celu viven en los bordes). En el celu se arrastra
   de cualquier lado de la tabla con un gesto horizontal (el vertical
   sigue bajando la página); con mouse, un clic lleva la franja ahí.
   Círculo: role="slider", flechas 5 % (10 % con Shift), Inicio/Fin.
   Con "reducir movimiento": sin curva, sin filtro, sin chispas, sin vaivén.
   ------------------------------------------------------------ */
(function initComparador() {
  const comp = $('[data-cmp]');
  if (!comp) return;
  const capaE = $('.cmp-capa--e', comp);
  const capaC = $('.cmp-capa--c', comp);
  const riel = $('.cmp-riel', comp);
  const tirador = $('.cmp-tirador', comp);
  const lienzo = $('.cmp-chispas', comp);
  const velo = $('.cmp-velo', comp);
  const ctx = lienzo?.getContext('2d');
  if (!capaE || !capaC || !riel || !tirador || !ctx) return;

  // §2.59 · --cmp-pos va sólo en las piezas que lo leen (títulos de cada
  // lado y el velo de las filas), no en toda la tabla: puesto en la raíz,
  // cada cuadro obligaba a recalcular el estilo de toda la comparativa y
  // al entrar (la pasada sola) el celu se trababa. Mismo valor, mismo efecto.
  const conPos = $$('.cmp-capa--e :is(.cmp-cab, .cmp-t--e), .cmp-capa--c :is(.cmp-cab, .cmp-t--c), .cmp-capa--c .cmp-filas', comp);
  let posEscrita = '';

  const fino = window.matchMedia('(pointer: fine)');
  // Resorte suelto (teclado, enganche, vaivén) y firme mientras el dedo arrastra: sin retraso.
  const K = 0.16, AMORT = 0.74, K_DEDO = 0.38, AMORT_DEDO = 0.62;
  const CURVA_MAX = 0.09;
  const UMBRAL = 0.35;
  const IMAN = 0.18; // a menos de 18 % de un margen, se engancha

  let W = 0, H = 0, MIN = 0.1, MAX = 0.9;
  let objetivo = 0.5, pos = 0.5, vel = 0, curva = 0;
  let arrastrando = false, raf = 0, ultimo = 0, intro = true;
  let valorAria = -1;
  const chispas = [];

  const limitar = (v) => Math.min(MAX, Math.max(MIN, v));
  // §2.60 · Regla de Sebas: al llegar al tope y seguir tirando hay
  // resistencia. Mientras el dedo arrastra, la franja pasa el tope cada vez
  // menos (curva de goma, hasta 6 % del ancho) y al soltar vuelve sola.
  const goma6 = (x) => (1 - 1 / ((x * 0.55) / 0.06 + 1)) * 0.06;
  const blando = (v) => (v < MIN ? MIN - goma6(MIN - v) : v > MAX ? MAX + goma6(v - MAX) : v);
  // Safari viejo y algunos navegadores de TV no aceptan path(): ahí el corte
  // va recto con inset(), sin la curva.
  const conCurva = window.CSS && CSS.supports && CSS.supports('clip-path', "path('M 0 0 L 1 0 L 1 1 Z')");

  function medir() {
    W = comp.clientWidth;
    H = comp.clientHeight;
    if (!W || !H) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const seguro = (parseFloat(getComputedStyle(comp).getPropertyValue('--cmp-seguro')) || 3.5) * rem;
    MIN = Math.min(0.45, seguro / W);
    MAX = 1 - MIN;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(W * dpr);
    lienzo.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    objetivo = limitar(objetivo);
    pos = limitar(pos);
    riel.style.left = '0';
    pintar();
    ctx.clearRect(0, 0, W, H);
    dibujarLinea();
  }

  function pintar(yTirador) {
    if (!Number.isFinite(pos)) pos = limitar(objetivo);
    if (!Number.isFinite(curva)) curva = 0;
    const x = pos * W;
    const c = REDUCED_MOTION ? 0 : curva;
    const my = H / 2;
    const cx = (x + c).toFixed(1);
    const xs = x.toFixed(1);
    capaC.style.clipPath = conCurva
      ? `path('M ${W} 0 L ${xs} 0 Q ${cx} ${my} ${xs} ${H} L ${W} ${H} Z')`
      : `inset(0 0 0 ${xs}px)`;
    riel.style.transform = `translate3d(${xs}px, 0, 0)`;
    if (velo) velo.style.transform = `translate3d(${xs}px, 0, 0)`;
    // El CSS esconde el texto CESPAD mientras sólo asoma una franja (no se
    // ven palabras cortadas) y lo va mostrando a medida que se abre.
    const ps = pos.toFixed(3);
    if (ps !== posEscrita) {
      posEscrita = ps;
      conPos.forEach((el) => el.style.setProperty('--cmp-pos', ps));
    }
    // El círculo va sobre la curva: en una cuadrática con el control al medio, y = t·H.
    const t = yTirador == null ? 0.5 : Math.min(1, Math.max(0, yTirador / H));
    tirador.style.translate = c ? `${(2 * t * (1 - t) * c).toFixed(1)}px 0` : '';
    comp.classList.toggle('is-enganchado', pos <= MIN + 0.004);
    const v = Math.round(pos * 100);
    if (v !== valorAria) {
      valorAria = v;
      tirador.setAttribute('aria-valuenow', String(v));
      tirador.setAttribute('aria-valuetext',
        pos <= MIN + 0.01 ? 'Franja a la izquierda: se ve la cancha CESPAD entera'
          : pos >= MAX - 0.01 ? 'Franja a la derecha: se ve la cancha estándar entera'
            : `Franja al ${v} %: a la izquierda la cancha estándar, a la derecha la CESPAD`);
    }
  }

  // Ronda 2026-12-16 (§2.49): el desenfoque ya no va sobre toda la capa CESPAD
  // (se distorsionaba la sección entera al agarrar el tirador). Ahora es una
  // franja angosta pegada a la línea (.cmp-velo, backdrop-filter) que sólo
  // se enciende con la velocidad, más los filos de color dibujados en el
  // lienzo junto a la línea. Fuera de la franja, el texto queda quieto y nítido.
  let veloNivel = -1;
  function efectos(vx) {
    const activo = !REDUCED_MOTION && !LIVIANO && velo && Math.abs(vx) > UMBRAL;
    const nivel = activo ? Math.min(6, Math.ceil(Math.abs(vx) / 5)) : 0;
    if (nivel === veloNivel) return;
    veloNivel = nivel;
    if (velo) velo.style.opacity = (nivel / 6).toFixed(2);
  }
  function soltarChispas(vx, yMedio) {
    if (REDUCED_MOTION || LIVIANO || Math.abs(vx) < 2) return;
    const n = Math.min(fino.matches ? 6 : 3, Math.floor(Math.abs(vx) / 3));
    const x = pos * W;
    for (let i = 0; i < n; i++) {
      const t = Math.random();
      const px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * (x + curva) + t * t * x;
      const py = t * H;
      chispas.push({
        x: px, y: py,
        vx: Math.sign(vx) * (1.5 + Math.random() * Math.abs(vx) * 0.25),
        vy: (py - yMedio) / H * 2 + (Math.random() - 0.5) * 1.2,
        vida: 1, dec: 0.022 + Math.random() * 0.02, r: 0.8 + Math.random() * 1.6,
      });
    }
  }

  // La línea de tiza va en el mismo lienzo que las chispas. Con velocidad,
  // dos filos de color a los lados de la línea (aberración sutil, sólo ahí).
  let velLinea = 0;
  function dibujarLinea() {
    const x = pos * W;
    const c = REDUCED_MOTION ? 0 : curva;
    const f = REDUCED_MOTION || LIVIANO ? 0 : Math.min(1, Math.abs(velLinea) / 24);
    if (f > 0.05) {
      const d = 2 + 4 * f;
      ctx.save();
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.55 * f;
      ctx.strokeStyle = 'rgb(255, 70, 150)';
      ctx.beginPath(); ctx.moveTo(x - d, 0); ctx.quadraticCurveTo(x - d + c, H / 2, x - d, H); ctx.stroke();
      ctx.strokeStyle = 'rgb(70, 210, 255)';
      ctx.beginPath(); ctx.moveTo(x + d, 0); ctx.quadraticCurveTo(x + d + c, H / 2, x + d, H); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.strokeStyle = 'rgba(235, 235, 229, 0.92)';
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x + c, H / 2, x, H);
    ctx.stroke();
    ctx.restore();
  }

  function pintarChispas(dt) {
    ctx.clearRect(0, 0, W, H);
    dibujarLinea();
    const x = pos * W;
    for (let i = chispas.length - 1; i >= 0; i--) {
      const p = chispas[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.vx *= Math.pow(0.94, dt); p.vy = p.vy * Math.pow(0.96, dt) + 0.03 * dt;
      p.vida -= p.dec * dt;
      if (p.vida <= 0) { chispas.splice(i, 1); continue; }
      ctx.globalAlpha = p.vida * 0.9;
      ctx.fillStyle = p.x > x ? '#c8f135' : '#ebebe5'; // lima del lado CESPAD, tiza del lado estándar
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (0.6 + p.vida * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function cuadro(ahora) {
    if (!W || !H) { raf = 0; ultimo = 0; return; } // sin medidas todavía: sin cuentas que den NaN
    // Lecturas primero (una por cuadro), escrituras después.
    const rc = comp.getBoundingClientRect();
    const rt = tirador.getBoundingClientRect();
    const yTirador = rt.top + rt.height / 2 - rc.top;
    // Dos cuadros con la misma marca de tiempo darían dt = 0 y una curva NaN
    // (la línea y el recorte dejaban de dibujarse): dt nunca baja de 1/4 de cuadro.
    const dt = Math.max(0.25, Math.min(3, ultimo ? (ahora - ultimo) / 16.667 : 1));
    ultimo = ahora;
    const antes = pos * W;
    if (REDUCED_MOTION) { pos = objetivo; vel = 0; }
    else {
      const k = arrastrando ? K_DEDO : K, a = arrastrando ? AMORT_DEDO : AMORT;
      vel = (vel + (objetivo - pos) * W * k * dt) * Math.pow(a, dt);
      pos = arrastrando ? blando(pos + (vel * dt) / W) : limitar(pos + (vel * dt) / W);
    }
    const vx = (pos * W - antes) / dt;
    velLinea = vx;
    const curvaObj = Math.max(-1, Math.min(1, -vx / 30)) * CURVA_MAX * W;
    curva += (curvaObj - curva) * Math.min(1, 0.35 * dt);
    if (!Number.isFinite(curva) || !Number.isFinite(pos)) { curva = 0; vel = 0; pos = limitar(objetivo); }
    pintar(yTirador);
    efectos(vx);
    soltarChispas(vx, H / 2);
    pintarChispas(dt);
    const quieto = Math.abs(objetivo - pos) * W < 0.3 && Math.abs(vel) < 0.05 && Math.abs(curva) < 0.3 && !chispas.length;
    if (quieto && !arrastrando) {
      pos = objetivo; curva = 0; velLinea = 0; pintar(yTirador); efectos(0); ctx.clearRect(0, 0, W, H); dibujarLinea();
      raf = 0; ultimo = 0;
      return;
    }
    raf = requestAnimationFrame(cuadro);
  }
  const despertar = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(cuadro); };

  // ---- Arrastre ----
  let puntero = null, tipo = '', x0 = 0, y0 = 0, pos0 = 0;
  const irA = (clientX) => {
    objetivo = limitar((clientX - comp.getBoundingClientRect().left) / W);
    despertar();
  };
  const empezar = (e) => {
    arrastrando = true; intro = false;
    comp.classList.add('is-arrastrando');
    try { comp.setPointerCapture(e.pointerId); } catch (_) { /* puntero ya suelto */ }
    x0 = e.clientX; pos0 = objetivo;
    despertar();
  };
  comp.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 || puntero !== null) return;
    if (e.target.closest('a')) return;
    puntero = e.pointerId; tipo = e.pointerType; x0 = e.clientX; y0 = e.clientY;
    const enTirador = tirador.contains(e.target);
    if (tipo === 'mouse') {
      e.preventDefault(); // sin selección de texto al arrastrar
      empezar(e);
      if (!enTirador) irA(e.clientX);
      else tirador.focus({ preventScroll: true });
    } else if (enTirador) {
      empezar(e);
    }
    // Dedo sobre la tabla: se decide en el primer movimiento (horizontal = arrastre).
  });
  comp.addEventListener('pointermove', (e) => {
    if (e.pointerId !== puntero) return;
    if (!arrastrando) {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.2) empezar(e);
      else if (Math.abs(dy) > 10) puntero = null; // es scroll: no se toca la franja
      return;
    }
    if (tipo === 'mouse') irA(e.clientX);
    else { objetivo = blando(pos0 + (e.clientX - x0) / W); despertar(); }
  });
  const fin = (e) => {
    if (e.pointerId !== puntero) return;
    puntero = null;
    if (!arrastrando) return;
    arrastrando = false;
    comp.classList.remove('is-arrastrando');
    // Telón: cerca del margen izquierdo se engancha; cerca del derecho, también.
    // En compu (§2.50) siempre va a un extremo: CESPAD entera o estándar entera.
    if (window.matchMedia('(min-width: 992px)').matches) objetivo = objetivo < 0.5 ? MIN : MAX;
    else if (objetivo - MIN < IMAN) objetivo = MIN;
    else if (MAX - objetivo < IMAN) objetivo = MAX;
    despertar();
  };
  comp.addEventListener('pointerup', fin);
  comp.addEventListener('pointercancel', fin);
  comp.addEventListener('lostpointercapture', fin);

  tirador.addEventListener('keydown', (e) => {
    const paso = e.shiftKey ? 0.1 : 0.05;
    const mapa = { ArrowLeft: -paso, ArrowDown: -paso, ArrowRight: paso, ArrowUp: paso, PageDown: -0.25, PageUp: 0.25 };
    if (e.key in mapa) objetivo = limitar(objetivo + mapa[e.key]);
    else if (e.key === 'Home') objetivo = MIN;
    else if (e.key === 'End') objetivo = MAX;
    else return;
    e.preventDefault(); intro = false; despertar();
  });

  // Compu (§2.50, elegido por Sebas): antes y después en el mismo lugar.
  // Arranca con el telón a la izquierda (se ve la CESPAD entera); al tirar
  // del telón hacia la derecha aparece la estándar en el mismo renglón.
  // Celu y tablet: dos columnas desde la mitad (§2.48).
  const compu = window.matchMedia('(min-width: 992px)');
  const reposo = () => (compu.matches ? MIN : 0.5);
  new ResizeObserver(alCuadro(() => { medir(); })).observe(comp);
  medir();
  objetivo = pos = reposo();
  pintar();
  compu.addEventListener?.('change', () => { medir(); objetivo = reposo(); despertar(); });

  // Pasada de presentación, una vez, al entrar: la franja va hacia la
  // estándar, cruza hacia la CESPAD y vuelve al medio. Muestra que se mueve
  // sin una palabra. Al terminar, el círculo late dos veces. Si la persona
  // toca antes, se corta (intro = false).
  // §2.59 · La pasada arranca cuando la persona deja de bajar (200 ms sin
  // scroll) con la tabla a la vista: antes arrancaba en plena bajada y las
  // dos cosas juntas cortaban el scroll en el celu.
  if (!REDUCED_MOTION && 'IntersectionObserver' in window) {
    let enVista = false, hecha = false, espera = 0;
    const pasar = () => {
      if (hecha || !enVista) return;
      hecha = true;
      io.disconnect();
      window.removeEventListener('scroll', alBajar);
      const pasada = compu.matches ? [[MAX, 300], [MIN, 1900]] : [[0.66, 250], [0.34, 950], [0.5, 1650]];
      pasada.forEach(([p, t]) => setTimeout(() => {
        if (intro) { objetivo = limitar(p); despertar(); }
      }, t));
      setTimeout(() => {
        if (!intro) return;
        comp.classList.add('is-pista');
        setTimeout(() => comp.classList.remove('is-pista'), 2400);
      }, 2300);
    };
    const alBajar = () => { clearTimeout(espera); if (enVista) espera = setTimeout(pasar, 200); };
    window.addEventListener('scroll', alBajar, { passive: true });
    const io = new IntersectionObserver((es) => {
      enVista = es[0].isIntersecting;
      clearTimeout(espera);
      if (enVista) espera = setTimeout(pasar, 200);
    }, { threshold: 0.45 });
    io.observe(comp);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; ultimo = 0; }
    else despertar();
  });
  // Mientras se baja la página el círculo se corre por sticky: la curva sigue en 0 quieta.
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
    // §2.60 · Misma curva de goma que la pista de Deportes (cada vez cuesta más).
    const ancho = viewport.clientWidth || 1;
    arrastre = enPunta ? Math.sign(d) * (1 - 1 / ((Math.abs(d) * 0.55) / ancho + 1)) * ancho : d;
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
  // §2.51 · Antes: SplitText + un tween de GSAP por letra (unas 50). En un
  // celu lento eso eran dos tareas largas (~290 ms) justo al cargar, casi
  // todo el bloqueo que medía Lighthouse. Ahora se parte a mano (sólo crear
  // spans) y cada pieza anima con una animación CSS de transform y opacity,
  // que corre en el compositor sin pasar por JS en cada cuadro. Misma
  // partitura: desplazamiento, demora, escalonado, duración y la curva de
  // expo.out (cubic-bezier(0.16, 1, 0.3, 1)). Al terminar vuelve a texto plano.
  const partir = (el, porLetra, dx, delay, stagger, duration) => {
    if (!el) return;
    const texto = el.textContent;
    const leido = document.createElement('span');
    leido.className = 'hero-leido';
    leido.textContent = texto.trim();
    const visto = document.createElement('span');
    visto.setAttribute('aria-hidden', 'true');
    let i = 0;
    const pieza = (txt) => {
      const s = document.createElement('span');
      s.className = 'hero-pz';
      s.textContent = txt;
      s.style.setProperty('--d', `${(delay + i * stagger).toFixed(3)}s`);
      i += 1;
      return s;
    };
    // Palabras separadas por espacios comunes; el &nbsp; queda dentro de la
    // palabra, así no se corta el renglón donde no se cortaba.
    texto.trim().split(/[ \t\n\r]+/).forEach((palabra, n, todas) => {
      if (porLetra) {
        const w = document.createElement('span');
        w.className = 'hero-pal';
        for (const letra of palabra) w.append(pieza(letra));
        visto.append(w);
      } else {
        visto.append(pieza(palabra));
      }
      if (n < todas.length - 1) visto.append(' ');
    });
    el.style.setProperty('--hero-dx', `${dx}px`);
    el.style.setProperty('--hero-dur', `${duration}s`);
    el.replaceChildren(leido, visto);
    el.classList.add('hero-partido');
    const fin = (delay + (i - 1) * stagger + duration) * 1000 + 100;
    setTimeout(() => {
      el.replaceChildren(texto);
      el.classList.remove('hero-partido');
      el.style.removeProperty('--hero-dx');
      el.style.removeProperty('--hero-dur');
    }, fin);
  };

  document.addEventListener('cespad:hero', (e) => {
    if (!e.detail.animado || !GSAP_OK) { listo(); return; }
    partir($('.hero-kicker', hero), true, -28, 0.35, 0.012, 0.8);
    partir($('.hero-subtitle', hero), false, 36, 0.7, 0.06, 0.8);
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
  // Sin barrido: el hero entra igual en orden, con el fundido escalonado del CSS
  // crítico (.hero-suave). Con "reducir movimiento" ese CSS no aplica.
  const mostrar = () => {
    marca.classList.add('dia-listo');
    marca.closest('.hero')?.classList.add('hero-suave');
    avisar(false);
  };
  // Sin "scripting" el CSS no la ocultó: no hay aparición que hacer.
  if (REDUCED_MOTION || !document.fonts ||
      !window.matchMedia('(scripting: enabled)').matches) { mostrar(); return; }

  // El CSS la muestra solo a los --dia-espera (5 s, §2.55: con 3 s un 4G lento
  // ya la había mostrado quieta cuando llegaba main.js) si esto no llegó:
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
   12b. CIELO DE PARQUIZACIÓN (ronda 8, DECISIONES §2.31)
   Un video corto en loop (20 s, sin costura) del cielo de hora azul,
   renderizado offline a 1920 x 1080 (y 1080 x 1920 para celu) desde el
   mismo cielo del shader de la ronda 6: nubes con perspectiva hasta el
   horizonte, nítidas a resolución completa, sin el cuadriculado ni el
   aspecto de 3D que daba el shader dibujado a media resolución.
   - Se crea cuando Parquización está a pantalla y media de entrar.
   - AV1 10 bits en webm (sin bandas en el degradé) y H.264 en mp4 para
     el resto (Safari sin AV1 por hardware). Desde §2.58 el AV1 va primero
     sólo si el equipo lo decodifica por hardware. Mudo, en línea, sin controles.
   - Corre sólo con la sección en pantalla y la pestaña visible.
   - "Reducir movimiento" o ahorro de datos: la imagen fija (poster, el
     primer cuadro del video), sin descargar el video.
   - Vertical (celu) o apaisado según la forma de la sección.
   Sin JS queda el degradé de cielo del CSS.
   ------------------------------------------------------------ */
(function initCielo() {
  const seccion = $('#parquizacion');
  if (!seccion || !('IntersectionObserver' in window)) return;
  const ahorro = !!(navigator.connection && navigator.connection.saveData);
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)');
  const quieto = () => ahorro || reducir.matches;

  // vertical si la sección es más alta que ancha (celu y tablet parada)
  const forma = () => (seccion.clientWidth / Math.max(1, seccion.clientHeight) < 0.8 ? 'v' : 'h');

  let video = null;
  let actual = '';
  let visible = false;

  // §2.58 · AV1 de 10 bits sólo donde el equipo lo decodifica por hardware.
  // En la mayoría de los Android el AV1 se decodifica por software: a
  // 1080 x 1920 eso ocupa el procesador mientras se baja por Parquización y
  // se siente como lag. Ahí va primero el H.264, que todo celu decodifica
  // por hardware. Sin MediaCapabilities queda el orden de antes.
  const AV1 = 'video/webm; codecs="av01.0.08M.10"';
  const H264 = 'video/mp4; codecs="avc1.640028"';
  let primeroAv1 = null;
  const elegirCodec = (f) => {
    if (primeroAv1 !== null) return Promise.resolve(primeroAv1);
    const mc = navigator.mediaCapabilities;
    if (!mc || !mc.decodingInfo) return Promise.resolve((primeroAv1 = true));
    const [w, h] = f === 'v' ? [1080, 1920] : [1920, 1080];
    return mc.decodingInfo({ type: 'file', video: { contentType: AV1, width: w, height: h, bitrate: 150000, framerate: 24 } })
      .then((r) => (primeroAv1 = !!(r.supported && r.powerEfficient)))
      .catch(() => (primeroAv1 = true));
  };

  const fuentes = (f) => {
    actual = f;
    video.pause();
    video.poster = 'img/cielo/cielo-' + f + '.webp';
    video.replaceChildren();
    if (!quieto()) {
      elegirCodec(f).then((av1) => {
        if (actual !== f || quieto()) return;
        const lista = [['av1.webm', AV1], ['h264.mp4', H264]];
        if (!av1) lista.reverse();
        lista.forEach(([arch, tipo]) => {
          const s = document.createElement('source');
          s.src = 'img/cielo/cielo-' + f + '-' + arch;
          s.type = tipo;
          video.append(s);
        });
        video.load();
        mover();
      });
    }
    video.load();
    // El poster es el primer cuadro: el cielo aparece apenas llega la
    // imagen y el video arranca encima sin cambio visible.
    const img = new Image();
    img.onload = () => {
      seccion.classList.add('con-cielo');
      video.classList.add('is-lista');
    };
    img.src = video.poster;
    mover();
  };

  function mover() {
    if (!video) return;
    if (visible && !document.hidden && !quieto() && video.firstChild) {
      const p = video.play();
      if (p && p.catch) p.catch(() => { /* sin autoplay (ahorro de batería): queda el poster */ });
    } else {
      video.pause();
    }
  }

  const crear = () => {
    video = document.createElement('video');
    video.className = 'cielo';
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.disablePictureInPicture = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('tabindex', '-1');
    video.setAttribute('disableremoteplayback', '');
    seccion.prepend(video);
    // §2.58 · El fundido de arriba y abajo va en una capa encima y no como
    // máscara del video: una máscara se vuelve a aplicar en cada cuadro del
    // video y en el celu es trabajo de la placa mientras se baja. Mismo
    // resultado: el video se funde al mismo color del fondo de la sección.
    const fundido = document.createElement('div');
    fundido.className = 'cielo-fundido';
    fundido.setAttribute('aria-hidden', 'true');
    video.after(fundido);
    fuentes(forma());

    new IntersectionObserver((es) => {
      visible = es[0].isIntersecting;
      mover();
    }).observe(seccion);
    document.addEventListener('visibilitychange', mover);
    // al sacar o poner "reducir movimiento" se vuelve a armar (con o sin video)
    if (reducir.addEventListener) reducir.addEventListener('change', () => fuentes(actual));
    // celu que se gira, ventana que cambia mucho de forma: otra versión
    if (window.ResizeObserver) {
      let espera = 0;
      new ResizeObserver(() => {
        clearTimeout(espera);
        espera = setTimeout(() => { if (forma() !== actual) fuentes(forma()); }, 300);
      }).observe(seccion);
    }
  };

  const io = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    io.disconnect();
    crear();
  }, { rootMargin: '150% 0px' }); // pantalla y media antes, como antes nubes.js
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

  // §2.60 · Se prepara a tres pantallas (antes a pantalla y media): llega
  // compilada y con un cuadro de calentamiento hecho antes de verse, sin
  // cargarle la cancha a quien nunca baja hasta el cierre.
  const creadas = new Set();
  const iniciar = (el) => {
    if (creadas.has(el)) return;
    creadas.add(el);
    io.unobserve(el);
    cargar()
      .then(() => window.CanchaViva && window.CanchaViva.crear(el, el.dataset.cancha))
      .catch(() => {});
  };
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) iniciar(entry.target);
  }, { rootMargin: '300% 0px' });

  objetivos.forEach(([el, nombre]) => {
    el.dataset.cancha = nombre;
    io.observe(el);
  });

})();

/* ------------------------------------------------------------
   12b. TOQUES (§2.60, pedido de Sebas)
   Nada muestra el destello del navegador al tocar (lo apaga el CSS:
   -webkit-tap-highlight-color). A cambio, cada control responde con lo suyo:
   - Tabs de Deportes, colores y menú: se hunden un poco al apretar y vuelven
     con un rebote corto (sólo scale, lo hace el compositor). Los demás
     controles ya tenían su :active en el CSS.
   - Botones que llevan a WhatsApp y el envío del formulario: desde el punto
     que tocó el dedo crece un "líquido" claro adentro del botón mientras
     está apretado. Al enviar el formulario el botón dice "Abriendo
     WhatsApp…" y vuelve a su texto cuando la persona regresa a la página.
     No se demora la apertura: los navegadores bloquean una ventana que se
     abre tarde.
   Con "reducir movimiento" no hay hundido ni líquido (el CSS de :active
   sigue marcando el toque).
   ------------------------------------------------------------ */
(function initToques() {
  if (REDUCED_MOTION) return;
  const HUNDIBLES = '.deportes-tab, .color-swatch, .nav-toggle';
  const LIQUIDOS = '#contact-form button[type="submit"], .btn[data-wa-link], .btn[href*="whatsapp"]';

  // Hundido con rebote
  let hundido = null, apriete = null;
  document.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.(HUNDIBLES);
    if (!el || !el.animate) return;
    hundido = el;
    apriete = el.animate([{ scale: 1 }, { scale: 0.94 }], { duration: 110, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' });
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, () => {
    if (!hundido) return;
    const el = hundido; hundido = null;
    apriete?.cancel(); apriete = null;
    el.animate([{ scale: 0.94 }, { scale: 1 }], { duration: 380, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)' });
  }, { passive: true }));

  // Líquido desde el punto de toque
  const liquido = (btn) => {
    let capa = btn.querySelector(':scope > .btn-liquido');
    if (!capa) {
      capa = document.createElement('span');
      capa.className = 'btn-liquido';
      capa.setAttribute('aria-hidden', 'true');
      btn.append(capa);
    }
    return capa;
  };
  let lleno = null;
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest?.(LIQUIDOS);
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const capa = liquido(btn);
    const radio = Math.hypot(Math.max(e.clientX - r.left, r.right - e.clientX), Math.max(e.clientY - r.top, r.bottom - e.clientY));
    capa.style.left = `${e.clientX - r.left - radio}px`;
    capa.style.top = `${e.clientY - r.top - radio}px`;
    capa.style.width = capa.style.height = `${radio * 2}px`;
    capa.getAnimations().forEach((a) => a.cancel());
    capa.animate([{ transform: 'scale(0)', opacity: 1 }, { transform: 'scale(1)', opacity: 1 }],
      { duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' });
    lleno = capa;
  }, { passive: true });
  const vaciar = () => {
    if (!lleno) return;
    const capa = lleno; lleno = null;
    capa.getAnimations().forEach((a) => a.cancel());
    capa.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 360, easing: 'ease-out' });
  };
  ['pointerup', 'pointercancel'].forEach((t) => document.addEventListener(t, vaciar, { passive: true }));

  // Envío del formulario: aviso en el botón mientras se abre WhatsApp
  const form = $('#contact-form');
  const enviar = form && $('button[type="submit"]', form);
  if (!enviar) return;
  const texto = enviar.innerHTML;
  let volver = 0;
  const restaurar = () => {
    clearTimeout(volver);
    enviar.classList.remove('is-enviando');
    enviar.innerHTML = texto;
  };
  // Lo dispara el submit del formulario sólo cuando pasó la validación (main.js 07).
  form.addEventListener('cespad:enviando', () => {
    enviar.style.minWidth = `${enviar.offsetWidth}px`;
    enviar.classList.add('is-enviando');
    enviar.innerHTML = '<span class="btn-envio-texto">Abriendo WhatsApp…</span>';
    volver = setTimeout(restaurar, 4000);
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && enviar.classList.contains('is-enviando')) setTimeout(restaurar, 600); });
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
