/* ============================================================
   GRUPO CESPAD — main.js
   ------------------------------------------------------------
   Módulos IIFE independientes. Cada uno hace un early-return si
   su markup no existe, así se puede borrar una sección del HTML
   sin romper nada.

   01. CONFIG + helpers
   02. Header (scroll)
   03. Scroll effects (reveal + contadores) — un solo observer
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
const waUrl = (numero, texto) => {
  const origen = origenVisita();
  const conOrigen = origen ? `${texto}\n\nLos encontré por: ${origen}` : texto;
  return `https://api.whatsapp.com/send?phone=${numero}&text=${encodeURIComponent(conOrigen)}`;
};

/* Origen de la visita: de dónde llegó la persona a la web.
   Sale de utm_source (links etiquetados de Instagram, Perfil de Google,
   Facebook, anuncios) o, si no hay, del sitio que la mandó. Se guarda la
   primera vez de cada visita para que no se pierda al navegar por anclas.
   Va al final del mensaje de WhatsApp para que Marcelo vea el origen en el
   chat, y a Clarity como etiqueta para filtrar grabaciones. Si la visita es
   directa (link guardado, escrito a mano, compartido por WhatsApp) no se
   agrega nada al mensaje. */
const ORIGENES_UTM = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  google: 'Google',
  meta: 'Instagram / Facebook',
  tiktok: 'TikTok',
};
const ORIGENES_REFERRER = [
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)facebook\.com$/, 'Facebook'],
  [/(^|\.)google\.[a-z.]+$/, 'Google'],
  [/(^|\.)bing\.com$/, 'Bing'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
];
function origenVisita() {
  try {
    const guardado = sessionStorage.getItem('cespad_origen');
    if (guardado !== null) return guardado;
  } catch (_) { /* sin sessionStorage: se calcula cada vez */ }

  let origen = '';
  const params = new URLSearchParams(location.search);
  // Al mensaje sólo van nombres de la lista: un utm_source desconocido se
  // muestra como "Otro link", para que nadie meta texto armado en el chat.
  const utm = (params.get('utm_source') || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  if (utm) {
    origen = utm === 'google' && params.get('utm_medium') === 'perfil'
      ? 'Google Maps'
      : ORIGENES_UTM[utm] || 'Otro link';
  } else if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host !== location.hostname) {
        const par = ORIGENES_REFERRER.find(([re]) => re.test(host));
        origen = par ? par[1] : host.replace(/^www\./, '');
      }
    } catch (_) { /* referrer ilegible */ }
  }

  try { sessionStorage.setItem('cespad_origen', origen); } catch (_) { /* sin sessionStorage */ }
  return origen;
}

try { window.clarity('set', 'origen_visita', origenVisita() || 'directo'); } catch (_) { /* sin medición */ }

/* Medición de clics a WhatsApp (única conversión del sitio).
   Vercel Analytics: los eventos propios requieren plan Pro; con Hobby la
   llamada no hace nada. Clarity los muestra igual (filtro por evento
   "whatsapp_<origen>"). Nunca rompe ni demora la apertura de WhatsApp:
   try/catch y sin await. */
const medirWhatsapp = (origen) => {
  try { window.va('event', { name: 'whatsapp', data: { origen, visita: origenVisita() || 'directo' } }); } catch (_) { /* sin medición */ }
  try { window.clarity('event', 'whatsapp_' + origen); } catch (_) { /* sin medición */ }
};

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCROLL_BEHAVIOR = REDUCED_MOTION ? 'auto' : 'smooth';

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
   Antes había 2 IntersectionObserver recorriendo el DOM por
   separado. Ahora hay 1 con delegación por dataset.
   ------------------------------------------------------------ */
(function initScrollEffects() {
  const targets = $$('[data-reveal], [data-count]');
  if (!targets.length) return;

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

  const activate = (el) => {
    if ('reveal' in el.dataset) el.classList.add('is-visible');
    if ('count' in el.dataset) countUp(el);
  };

  // Fallback: sin IntersectionObserver mostramos todo de una.
  if (!('IntersectionObserver' in window)) {
    targets.forEach(activate);
    return;
  }

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      activate(entry.target);
      io.unobserve(entry.target); // cada elemento se anima una sola vez
    }
  // threshold 0: se activa apenas asoma. Con 0.2 un bloque alto (el panel
  // de Deportes con la letra agrandada del celular) tardaba en aparecer al
  // bajar rápido, y si medía más de 5 pantallas no aparecía nunca.
  }, { threshold: 0, rootMargin: '0px 0px -40px 0px' });

  targets.forEach((el) => io.observe(el));
})();

/* ------------------------------------------------------------
   04. MARQUEE — la copia para el loop la genera el JS
   Evita mantener el mismo listado duplicado a mano en el HTML.
   ------------------------------------------------------------ */
(function initMarquee() {
  const track = $('.marquee-track');
  const content = track && $('.marquee-content', track);
  if (!content) return;

  const clone = content.cloneNode(true);
  clone.setAttribute('aria-hidden', 'true');
  track.appendChild(clone);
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
      section.scrollIntoView({ behavior: SCROLL_BEHAVIOR, block: 'start' });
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

  // Delegación: input y change burbujean hasta el form.
  const limpiar = (e) => {
    if (e.target.id && e.target.classList.contains('is-invalid')) setError(e.target, '');
  };
  form.addEventListener('input', limpiar);
  form.addEventListener('change', limpiar);

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let primerInvalido = null;
    for (const campo of REQUERIDOS) {
      const input = $(`#${campo.id}`);
      if (!input) continue;
      const vacio = !input.value.trim();
      setError(input, vacio ? `${campo.label} es obligatorio.` : '');
      if (vacio && !primerInvalido) primerInvalido = input;
    }

    if (primerInvalido) {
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
   Tres efectos chicos, cada uno con early-return si no aplica:
   títulos palabra por palabra, imán en los botones y luz que sigue
   al cursor en las tarjetas. Nada de esto se carga con movimiento
   reducido, y sin JS el sitio se ve igual que antes.
   ------------------------------------------------------------ */
(function initMovimiento() {
  if (REDUCED_MOTION) return;

  // --- Marca del hero: ola letra por letra ---
  // Se parte recién cuando la fuente de títulos cargó (si se parte antes, el cambio de
  // fuente mueve cada letra y eso suma CLS). Si la fuente tarda más de 4 s
  // o la persona ya bajó, no se anima. Al terminar, la marca vuelve a ser
  // texto plano: no quedan 12 spans colgando en el DOM.
  const marca = $('.hero-brand');
  if (marca && document.fonts && marca.children.length === 0) {
    // Dos frames de espera: que el cambio de fuente se pinte primero y
    // recién después aparezcan las letras, para que no caigan en el mismo
    // cuadro que el cambio de fuente.
    const despuesDelCambio = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));
    // Ojo: document.fonts.load() responde al toque si la hoja de Google
    // Fonts todavía no llegó (no hay ninguna fuente de títulos registrada). Por eso se
    // espera a que haya una fuente de títulos con estado "loaded" de verdad.
    const titulosLista = () => {
      try {
        return [...document.fonts].some((f) =>
          f.family.replace(/["']/g, '') === 'Sofia Sans Extra Condensed' && f.status === 'loaded');
      } catch { return false; }
    };
    const esperarTitulos = () => new Promise((listo) => {
      if (titulosLista()) { listo(); return; }
      const alCargar = () => {
        if (!titulosLista()) return;
        document.fonts.removeEventListener('loadingdone', alCargar);
        listo();
      };
      document.fonts.addEventListener('loadingdone', alCargar);
    });
    esperarTitulos().then(() => despuesDelCambio(() => {
      if (performance.now() > 4000 || window.scrollY > window.innerHeight / 2) return;
      const texto = marca.textContent;
      const lector = document.createElement('span');
      lector.textContent = texto;
      lector.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
      const letras = document.createElement('span');
      letras.setAttribute('aria-hidden', 'true');
      let i = 0;
      for (const ch of texto) {
        if (ch === ' ') { letras.append(' '); continue; }
        const c = document.createElement('span');
        c.className = 'hb-c';
        c.style.setProperty('--i', i++);
        c.textContent = ch;
        letras.append(c);
      }
      marca.replaceChildren(lector, letras);
      letras.lastElementChild?.addEventListener('animationend', () => {
        marca.textContent = texto;
      }, { once: true });
    })).catch(() => {});
  }

  // --- Títulos: se parten en palabras y suben al entrar en pantalla ---
  if ('IntersectionObserver' in window) {
    const titulos = $$('.section-title').filter((t) =>
      !t.closest('[hidden]') && t.children.length === 0 && t.textContent.trim());

    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    }, { threshold: 0, rootMargin: '0px 0px -60px 0px' });

    titulos.forEach((t) => {
      const palabras = t.textContent.trim().split(/\s+/);
      t.textContent = '';
      palabras.forEach((palabra, i) => {
        const caja = document.createElement('span');
        caja.className = 'tw';
        const interior = document.createElement('span');
        interior.className = 'tw-i';
        interior.style.setProperty('--wi', i);
        interior.textContent = palabra;
        caja.append(interior);
        t.append(caja, i < palabras.length - 1 ? ' ' : '');
      });
      t.classList.add('is-split');
      io.observe(t);
    });
  }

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
    const card = e.target.closest?.('.por-que-item, .comparativa-col');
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
   12. CANCHA VIVA (Bloque 14)
   El fondo animado de fibras de césped vive en cancha-viva.js y se
   descarga recién cuando la franja de cierre está a 600px de entrar
   en pantalla: la carga inicial no paga nada. Con movimiento reducido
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
  }, { rootMargin: '600px 0px' });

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
