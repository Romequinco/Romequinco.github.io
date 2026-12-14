// Eurocode Infinity · menú, filtros del catálogo, pedido y formulario (sin dependencias)
// Seguridad: nunca se usa innerHTML con datos; todo se pinta con textContent / setAttribute.
(() => {
  'use strict';

  const idioma = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase(); // es, en, pt, fr
  // pt y fr parten del inglés y se sobrescriben con js/i18n-XX.js
  const base = idioma !== 'es' ? {
    add: 'Add', added: 'Added', pedido: 'My order', mas: (n) => `Show more products (${n})`,
    quitarUno: 'Remove one: ', anadirUno: 'Add one: ',
    lines: (n) => `${n} item${n === 1 ? '' : 's'}`, msgHead: 'I would like a quote for:',
    falta: (x, m) => `${x} to go to reach the ${m} minimum order (excl. VAT).`, alcanzado: 'Minimum order reached.',
    sent: 'Thank you. The online form is not connected yet: please email or call us and we will reply within 24 working hours.',
    invalid: 'Please fill in the required fields marked in the form.',
    // Mensajes de validación y envío (solo aparecen si algo falla)
    revisa: 'Please check this field.',
    largo: (n) => `This field is too long (maximum ${n} characters).`,
    email: 'Enter a valid email address, e.g. name@company.com.',
    tel: 'Enter a valid phone number (9 to 15 digits).',
    cif: 'That CIF/NIF does not look valid. Check it or leave it blank.',
    limite: 'You have already sent several requests from this page. If you need anything else, please call or email us.',
    ok: 'Thank you. We have received your request and will reply within 24 working hours.',
    error: 'We could not send your request. Please try again in a few minutes or email us.'
  } : {
    add: 'Añadir', added: 'Añadido', pedido: 'Mi pedido', mas: (n) => `Ver más productos (${n})`,
    quitarUno: 'Quitar uno: ', anadirUno: 'Añadir uno: ',
    lines: (n) => `${n} línea${n === 1 ? '' : 's'}`, msgHead: 'Quiero presupuesto para:',
    falta: (x, m) => `Faltan ${x} para el pedido mínimo de ${m} sin IVA.`, alcanzado: 'Pedido mínimo alcanzado.',
    sent: 'Gracias. El formulario todavía no está conectado: escríbenos o llámanos y te respondemos en menos de 24 horas laborables.',
    invalid: 'Revisa los campos obligatorios marcados en el formulario.',
    revisa: 'Revisa este campo.',
    largo: (n) => `Este campo es demasiado largo (máximo ${n} caracteres).`,
    email: 'Escribe un correo válido, por ejemplo nombre@empresa.es.',
    tel: 'Escribe un teléfono válido, de 9 a 15 cifras.',
    cif: 'El CIF o NIF no parece válido. Revísalo o déjalo en blanco.',
    limite: 'Ya has enviado varias solicitudes desde esta página. Si necesitas algo más, llámanos o escríbenos por correo.',
    ok: 'Gracias. Hemos recibido tu solicitud y te respondemos en menos de 24 horas laborables.',
    error: 'No hemos podido enviar tu solicitud. Inténtalo de nuevo en unos minutos o escríbenos por correo.'
  };
  // Textos de otros idiomas: js/i18n-pt.js, js/i18n-fr.js… definen window.ECI_I18N (mismas claves que arriba).
  // Solo se copian las claves que ya existen en base y del mismo tipo (texto o función); lo que devuelven
  // las funciones se convierte a texto. Así ECI_I18N no puede añadir claves ni cambiar otra cosa que textos.
  const extra = (window.ECI_I18N && typeof window.ECI_I18N === 'object') ? window.ECI_I18N : {};
  const t = { ...base };
  for (const k of Object.keys(base)) {
    if (!Object.prototype.hasOwnProperty.call(extra, k)) continue;
    const v = extra[k];
    if (typeof base[k] === 'string' && typeof v === 'string') t[k] = v;
    else if (typeof base[k] === 'function' && typeof v === 'function') t[k] = (...a) => String(v(...a));
  }
  const LOCALE = { es: 'es-ES', en: 'en-GB', pt: 'pt-PT', fr: 'fr-FR' }[idioma] || 'es-ES';
  const eur = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'EUR' });

  // ---------------------------------------------------------------------------
  // Configuración de seguridad
  // ---------------------------------------------------------------------------
  // Endpoint del formulario. Vacío = formulario sin conectar (no se envía nada).
  // En producción: '/api/contacto' (Worker en la misma ruta del dominio, así basta connect-src 'self').
  // NUNCA poner aquí claves ni secretos: el Worker es quien guarda las claves (Turnstile, correo).
  const ENDPOINT = '';
  const TIMEOUT_MS = 10000;          // corte de la petición al backend
  const TIEMPO_MINIMO_MS = 3000;     // un humano no rellena el formulario en menos de 3 s
  const MAX_ENVIOS_SESION = 3;       // envíos permitidos por pestaña/sesión
  const MAX_LINEAS = 50;             // líneas de pedido como máximo
  const MAX_CANT = 9999;             // unidades por línea como máximo
  const MAX_STORAGE = 20000;         // bytes máximos aceptados de sessionStorage

  // Límites de los campos (mismo esquema que produccion/worker-formulario.js)
  const LIM = { nombre: 100, empresa: 120, email: 254, telefono: 20, cif: 14, mensaje: 3000, web: 100 };

  const inicio = Date.now();

  // ---------------------------------------------------------------------------
  // Normalización y validación
  // ---------------------------------------------------------------------------
  // Caracteres de control y de dirección de texto (bidi) que no deben llegar al backend ni al correo
  const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F​-‏‪-‮⁠-⁤⁦-⁩﻿]/g;
  const linea = (v) => String(v ?? '').normalize('NFC').replace(CONTROL, '').replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
  const texto = (v) => String(v ?? '').normalize('NFC').replace(/\r\n?/g, '\n').replace(CONTROL, '')
    .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

  const RE_EMAIL = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
  const RE_URL = /(https?:\/\/|www\.)/i;

  const normEmail = (v) => {
    const s = linea(v).replace(/\s+/g, '');
    const at = s.lastIndexOf('@');
    return at > 0 ? s.slice(0, at) + '@' + s.slice(at + 1).toLowerCase() : s;
  };
  const emailValido = (s) => s.length <= LIM.email && RE_EMAIL.test(s) && !s.includes('..');

  // Teléfono: se admiten espacios, puntos, guiones y paréntesis al escribir; se envía solo +dígitos
  const normTel = (v) => linea(v).replace(/[\s.()-]/g, '').replace(/^00/, '+');
  const telValido = (s) => /^\+?\d{9,15}$/.test(s);

  // CIF / NIF / NIE español con dígito de control. Opcional.
  const normCif = (v) => {
    let s = linea(v).toUpperCase().replace(/[\s./-]/g, '');
    if (/^ES[0-9A-Z]{9}$/.test(s)) s = s.slice(2); // admite el prefijo de NIF-IVA
    return s;
  };
  const LETRAS_NIF = 'TRWAGMYFPDXBNJZSQVHLCKE';
  function cifValido(s) {
    // NIF-IVA de otro país de la UE (la página en inglés lo pide): solo formato, sin dígito de control
    if (/^(AT|BE|BG|CY|CZ|DE|DK|EE|EL|FI|FR|HR|HU|IE|IT|LT|LU|LV|MT|NL|PL|PT|RO|SE|SI|SK|XI)[0-9A-Z+*]{2,12}$/.test(s)) return true;
    if (/^\d{8}[A-Z]$/.test(s)) return LETRAS_NIF[Number(s.slice(0, 8)) % 23] === s[8];              // NIF
    if (/^[XYZ]\d{7}[A-Z]$/.test(s)) return LETRAS_NIF[Number('XYZ'.indexOf(s[0]) + s.slice(1, 8)) % 23] === s[8]; // NIE
    if (/^[KLM]\d{7}[A-Z]$/.test(s)) return LETRAS_NIF[Number(s.slice(1, 8)) % 23] === s[8];          // NIF especiales
    const m = /^([ABCDEFGHJNPQRSUVW])(\d{7})([0-9A-J])$/.exec(s);                                        // CIF
    if (!m) return false;
    let suma = 0;
    for (let i = 0; i < 7; i++) {
      const d = Number(m[2][i]);
      if (i % 2 === 0) { const x = d * 2; suma += Math.floor(x / 10) + (x % 10); } else suma += d;
    }
    const dig = (10 - (suma % 10)) % 10;
    const letra = 'JABCDEFGHI'[dig];
    if ('PQRSNW'.includes(m[1])) return m[3] === letra;
    if ('ABEH'.includes(m[1])) return m[3] === String(dig);
    return m[3] === String(dig) || m[3] === letra;
  }

  // ---------------------------------------------------------------------------
  // Menú móvil
  // ---------------------------------------------------------------------------
  // Se cierra con el botón, al elegir un enlace, con Escape (el foco vuelve al botón) y al pulsar fuera.
  const botonMenu = document.querySelector('.abrir-menu');
  const menu = document.getElementById('menu');
  if (botonMenu && menu) {
    const menuAbierto = () => menu.classList.contains('abierto');
    const cerrarMenu = () => { menu.classList.remove('abierto'); botonMenu.setAttribute('aria-expanded', 'false'); };
    botonMenu.addEventListener('click', () => {
      const abierto = menu.classList.toggle('abierto');
      botonMenu.setAttribute('aria-expanded', String(abierto));
    });
    menu.addEventListener('click', (e) => {
      if (e.target instanceof Element && e.target.closest('a')) cerrarMenu();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented && menuAbierto()) { cerrarMenu(); botonMenu.focus(); }
    });
    document.addEventListener('click', (e) => {
      if (menuAbierto() && e.target instanceof Node && !menu.contains(e.target) && !botonMenu.contains(e.target)) cerrarMenu();
    });
  }

  // ---------------------------------------------------------------------------
  // Animaciones de entrada: se activan solo con JS (sin JS todo se ve) y con movimiento permitido
  // ---------------------------------------------------------------------------
  const reveladas = document.querySelectorAll('.revela');
  let observador = null;
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('js');
    observador = new IntersectionObserver((entradas) => {
      entradas.forEach((en_) => { if (en_.isIntersecting) { en_.target.classList.add('visto'); observador.unobserve(en_.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveladas.forEach((el) => observador.observe(el));
  } else {
    reveladas.forEach((el) => el.classList.add('visto'));
  }

  // ---------------------------------------------------------------------------
  // Catálogo: filtro por línea, buscador y «Ver más»
  // ---------------------------------------------------------------------------
  const POR_TANDA = 12;
  const filtros = document.querySelectorAll('.filtros button');
  const productos = [...document.querySelectorAll('.cat .producto')];
  const buscador = document.getElementById('buscar');
  const verMas = document.querySelector('.ver-mas');
  const catVacio = document.querySelector('.cat-vacio');
  const sinAcentos = (v) => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  // Texto de búsqueda de cada producto (origen, nombre, formato y precio; no el botón, cuyo texto cambia):
  // se prepara la primera vez que se busca, no en la carga
  let textoProducto = null;
  const textoDe = (p) => {
    textoProducto ??= new Map(productos.map((x) => [x, sinAcentos([...x.querySelectorAll('.origen, h3, .formato, .precio')].map((n) => n.textContent).join(' '))]));
    return textoProducto.get(p);
  };
  let lineaActiva = 'todo';
  let visibles = POR_TANDA;

  function aplicarCatalogo() {
    const q = sinAcentos(linea(buscador?.value).slice(0, 60));
    let coinciden = 0;
    productos.forEach((p) => {
      const ok = (lineaActiva === 'todo' || p.dataset.linea === lineaActiva) && (!q || textoDe(p).includes(q));
      if (ok) coinciden += 1;
      p.hidden = !ok || coinciden > visibles;
    });
    if (catVacio) catVacio.hidden = coinciden > 0;
    if (verMas) {
      const quedan = coinciden - visibles;
      verMas.hidden = quedan <= 0;
      if (quedan > 0) verMas.textContent = t.mas(quedan);
    }
  }
  filtros.forEach((b) => b.addEventListener('click', () => {
    filtros.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    lineaActiva = b.dataset.linea || 'todo';
    visibles = POR_TANDA;
    aplicarCatalogo();
  }));
  buscador?.addEventListener('input', () => { visibles = POR_TANDA; aplicarCatalogo(); });
  verMas?.addEventListener('click', () => {
    const primeroNuevo = productos.filter((p) => p.hidden === false).length;
    visibles += POR_TANDA;
    aplicarCatalogo();
    // el foco pasa al primer producto nuevo, para quien navega con teclado
    productos.filter((p) => !p.hidden)[primeroNuevo]?.querySelector('button')?.focus({ preventScroll: true });
  });
  aplicarCatalogo();

  // ---------------------------------------------------------------------------
  // Pedido (se guarda solo en esta pestaña)
  // ---------------------------------------------------------------------------
  const CLAVE = 'eci-pedido';
  const RE_REF = /^[A-Z0-9][A-Z0-9-]{0,19}$/;
  const entero = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

  // Catálogo de confianza: se lee del HTML, nunca de sessionStorage
  const botonesTarifa = document.querySelectorAll('.cat button[data-ref]');
  const catalogo = new Map();
  botonesTarifa.forEach((b) => {
    const ref = b.dataset.ref || '';
    const precio = Number(b.dataset.precio);
    const min = Number(b.dataset.min);
    const nombre = linea(b.closest('.producto')?.querySelector('h3')?.textContent).slice(0, 120);
    const unidad = linea(b.dataset.unidad).slice(0, 20);
    if (RE_REF.test(ref) && Number.isFinite(precio) && precio >= 0 && entero(min, 1, MAX_CANT) && nombre && unidad) {
      catalogo.set(ref, { ref, nombre, precio, unidad, min });
    }
  });

  // Lee y valida el pedido guardado. Un valor manipulado se descarta sin romper la página.
  function leerPedido() {
    let datos;
    try {
      const crudo = sessionStorage.getItem(CLAVE);
      if (!crudo || crudo.length > MAX_STORAGE) return [];
      datos = JSON.parse(crudo);
    } catch { return []; }
    if (!Array.isArray(datos)) return [];
    const vistos = new Set();
    const limpio = [];
    for (const x of datos.slice(0, MAX_LINEAS)) {
      if (!x || typeof x !== 'object' || typeof x.ref !== 'string' || !RE_REF.test(x.ref) || vistos.has(x.ref)) continue;
      const base = catalogo.get(x.ref);
      let item;
      if (base) {
        item = { ...base }; // nombre, precio, unidad y mínimo salen siempre del HTML
      } else if (catalogo.size === 0) {
        // Página sin tarifa: se acepta solo si cumple el esquema
        const nombre = typeof x.nombre === 'string' ? linea(x.nombre).slice(0, 120) : '';
        const unidad = typeof x.unidad === 'string' ? linea(x.unidad).slice(0, 20) : '';
        if (!nombre || !unidad || typeof x.precio !== 'number' || !Number.isFinite(x.precio) || x.precio < 0 || x.precio > 100000 || !entero(x.min, 1, MAX_CANT)) continue;
        item = { ref: x.ref, nombre, precio: x.precio, unidad, min: x.min };
      } else continue; // referencia que no existe en la tarifa
      if (!entero(x.cant, item.min, MAX_CANT)) continue;
      item.cant = x.cant;
      vistos.add(x.ref);
      limpio.push(item);
    }
    return limpio;
  }

  let pedido = leerPedido();
  const panel = document.getElementById('panel-pedido');
  const lista = panel?.querySelector('ol');
  const vacio = panel?.querySelector('.vacio');
  const total = panel?.querySelector('.total output');
  const contadores = document.querySelectorAll('.btn-pedido .n');
  const falta = panel?.querySelector('.falta');
  const minimoPedido = Number(falta?.dataset.minimo);
  const pasar = panel?.querySelector('.pasar');
  const botonCerrar = panel?.querySelector('.cerrar');
  const botonesPedido = document.querySelectorAll('.btn-pedido');
  let velo = null;
  let ultimoFoco = null;

  const guardar = () => {
    try {
      sessionStorage.setItem(CLAVE, JSON.stringify(pedido.map(({ ref, nombre, precio, unidad, min, cant }) => ({ ref, nombre, precio, unidad, min, cant }))));
    } catch { /* sin almacenamiento */ }
  };

  function pintar() {
    if (!panel || !lista || !vacio || !total) return;
    contadores.forEach((c) => {
      c.textContent = String(pedido.length);
      // Nombre accesible con el número de líneas («Mi pedido: 2 líneas»); empieza por el texto visible
      c.closest('.btn-pedido')?.setAttribute('aria-label', `${t.pedido}: ${t.lines(pedido.length)}`);
    });
    lista.replaceChildren();
    vacio.hidden = pedido.length > 0;
    let suma = 0;
    pedido.forEach((p) => {
      suma += p.precio * p.cant;
      const li = document.createElement('li');
      const nombre = document.createElement('span');
      nombre.textContent = p.nombre;
      // Nombre, referencia y precio, y cantidad: el CSS coloca la cantidad a la derecha de las dos líneas
      // (y, en móvil, junto a la referencia, para ahorrar una fila por producto)
      const sub = document.createElement('small');
      sub.textContent = `${p.ref} · ${eur.format(p.precio)} / ${p.unidad}`;
      const cant = document.createElement('div');
      cant.className = 'cantidad';
      const menos = document.createElement('button');
      menos.type = 'button'; menos.textContent = '−'; menos.setAttribute('aria-label', t.quitarUno + p.nombre);
      const n = document.createElement('output'); n.textContent = String(p.cant);
      const mas = document.createElement('button');
      mas.type = 'button'; mas.textContent = '+'; mas.setAttribute('aria-label', t.anadirUno + p.nombre);
      menos.addEventListener('click', () => cambiar(p.ref, -1));
      mas.addEventListener('click', () => cambiar(p.ref, +1));
      cant.append(menos, n, mas);
      li.append(nombre, sub, cant);
      lista.append(li);
    });
    total.textContent = eur.format(suma);
    if (pasar) pasar.disabled = pedido.length === 0;
    if (falta && Number.isFinite(minimoPedido) && minimoPedido > 0) {
      falta.hidden = pedido.length === 0;
      falta.textContent = suma >= minimoPedido ? t.alcanzado : t.falta(eur.format(minimoPedido - suma), eur.format(minimoPedido).replace(/[.,]00(?=\D|$)/, ''));
    }
    botonesTarifa.forEach((b) => {
      const dentro = pedido.some((p) => p.ref === b.dataset.ref);
      b.classList.toggle('hecho', dentro);
      b.textContent = dentro ? t.added : t.add;
      const prod = catalogo.get(b.dataset.ref)?.nombre;
      if (prod) b.setAttribute('aria-label', `${b.textContent}: ${prod}`); // botones iguales: se distinguen por el producto
    });
  }

  function cambiar(ref, delta) {
    const i = pedido.findIndex((x) => x.ref === ref);
    if (i < 0) return;
    const p = pedido[i];
    p.cant = Math.min(p.cant + delta, MAX_CANT);
    if (p.cant < p.min) pedido = pedido.filter((x) => x.ref !== ref);
    guardar(); pintar();
    // pintar() rehace la lista: el foco vuelve al mismo botón o, si la línea se ha quitado, a la siguiente o a «Cerrar»
    const lis = lista ? lista.querySelectorAll('li') : [];
    const j = pedido.findIndex((x) => x.ref === ref);
    if (j >= 0) lis[j]?.querySelectorAll('button')[delta < 0 ? 0 : 1]?.focus();
    else if (lis.length) lis[Math.min(i, lis.length - 1)].querySelector('button')?.focus();
    else botonCerrar?.focus();
  }

  botonesTarifa.forEach((b) => b.addEventListener('click', () => {
    const ref = b.dataset.ref;
    if (pedido.some((p) => p.ref === ref)) { abrir(); return; }
    const base = catalogo.get(ref);
    if (!base || pedido.length >= MAX_LINEAS) return;
    pedido.push({ ...base, cant: base.min });
    guardar(); pintar();
    contadores.forEach((c) => { c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta'); });
  }));

  function abrir() {
    if (!panel || panel.classList.contains('abierto')) return; // ya abierto: no se crea otro velo
    ultimoFoco = document.activeElement;
    velo = document.createElement('div');
    velo.className = 'velo';
    velo.addEventListener('click', cerrar);
    document.body.append(velo);
    panel.classList.add('abierto');
    panel.removeAttribute('inert');
    botonesPedido.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    botonCerrar?.focus();
  }
  function cerrar() {
    if (!panel) return;
    panel.classList.remove('abierto');
    panel.setAttribute('inert', '');
    botonesPedido.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    velo?.remove(); velo = null;
    ultimoFoco?.focus?.();
  }
  botonesPedido.forEach((b) => b.addEventListener('click', abrir));
  botonCerrar?.addEventListener('click', cerrar);
  panel?.querySelector('.vacio a')?.addEventListener('click', () => { ultimoFoco = null; cerrar(); }); // el enlace lleva a la tarifa
  document.addEventListener('keydown', (e) => {
    if (!panel?.classList.contains('abierto')) return;
    if (e.key === 'Escape') { cerrar(); return; }
    // Con el panel abierto, Tab y Mayús+Tab no salen de él (la página queda tapada por el velo)
    if (e.key !== 'Tab') return;
    const focos = [...panel.querySelectorAll('button:not([disabled]), a[href]')].filter((el) => el.getClientRects().length);
    if (!focos.length) return;
    const primero = focos[0];
    const ultimo = focos[focos.length - 1];
    if (!panel.contains(document.activeElement)) { e.preventDefault(); primero.focus(); }
    else if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  });

  // Pasar el pedido al formulario
  pasar?.addEventListener('click', () => {
    const msg = document.getElementById('f-mensaje');
    if (msg && pedido.length) {
      msg.value = (`${t.msgHead}\n` + pedido.map((p) => `- ${p.ref} ${p.nombre}: ${p.cant} × ${p.unidad}`).join('\n')).slice(0, LIM.mensaje);
    }
    cerrar();
    document.getElementById('contacto')?.scrollIntoView();
    document.getElementById('f-nombre')?.focus({ preventScroll: true });
  });

  // ---------------------------------------------------------------------------
  // Formulario
  // ---------------------------------------------------------------------------
  const form = document.getElementById('formulario');
  const estado = document.getElementById('f-estado');
  const CLAVE_ENVIOS = 'eci-envios';

  const leerEnvios = () => {
    try {
      const n = Number.parseInt(sessionStorage.getItem(CLAVE_ENVIOS) || '0', 10);
      return entero(n, 0, 1000) ? n : MAX_ENVIOS_SESION; // valor manipulado = se considera agotado
    } catch { return 0; }
  };
  const sumarEnvio = () => { try { sessionStorage.setItem(CLAVE_ENVIOS, String(leerEnvios() + 1)); } catch { /* sin almacenamiento */ } };

  const campo = (nombre) => form?.elements.namedItem(nombre);
  const avisar = (el, mensaje) => { if (el && typeof el.setCustomValidity === 'function') el.setCustomValidity(mensaje); };

  // Defensa en profundidad: aplica los límites de longitud aunque el HTML aún no los tenga
  if (form) {
    for (const [nombre, max] of Object.entries(LIM)) {
      const el = campo(nombre);
      if (el && 'maxLength' in el && !el.hasAttribute('maxlength')) el.maxLength = max;
    }
    // Al escribir se borra el aviso personalizado del campo
    form.addEventListener('input', (e) => avisar(e.target, ''));
    form.addEventListener('change', (e) => avisar(e.target, ''));
  }

  // Normaliza, valida y devuelve los datos limpios (o null si hay errores, marcados en cada campo)
  function recoger() {
    const els = {
      nombre: campo('nombre'), empresa: campo('empresa'), email: campo('email'), telefono: campo('telefono'),
      tipo: campo('tipo'), cif: campo('cif'), mensaje: campo('mensaje'), privacidad: campo('privacidad')
    };
    Object.values(els).forEach((el) => avisar(el, ''));

    const d = {
      nombre: linea(els.nombre?.value), empresa: linea(els.empresa?.value),
      email: normEmail(els.email?.value), telefono: normTel(els.telefono?.value),
      tipo: linea(els.tipo?.value), cif: normCif(els.cif?.value), mensaje: texto(els.mensaje?.value),
      privacidad: Boolean(els.privacidad?.checked)
    };

    // Devuelve el valor recortado a los campos de texto para que "required" detecte los que solo tienen espacios
    for (const k of ['nombre', 'empresa', 'email', 'mensaje']) {
      const el = els[k];
      if (el && el.value.trim() !== el.value) el.value = el.value.trim();
    }

    const largo = (k) => { if (d[k].length > LIM[k]) { avisar(els[k], t.largo(LIM[k])); return true; } return false; };
    for (const k of ['nombre', 'empresa', 'mensaje']) largo(k);
    for (const k of ['nombre', 'empresa']) {
      if (d[k] && (d[k].length < 2 || !/\p{L}/u.test(d[k]) || RE_URL.test(d[k]))) avisar(els[k], t.revisa);
    }
    if (d.email && !emailValido(d.email)) avisar(els.email, t.email);
    if (d.telefono && !telValido(d.telefono)) avisar(els.telefono, t.tel);
    if (d.cif && !cifValido(d.cif)) avisar(els.cif, t.cif);
    // Tipo de negocio: solo valores que existen en el <select>
    if (d.tipo && els.tipo?.options && ![...els.tipo.options].some((o) => o.value && o.value === d.tipo)) avisar(els.tipo, t.revisa);

    return form.checkValidity() ? d : null;
  }

  // Envío al backend (preparado; inactivo mientras ENDPOINT esté vacío)
  async function enviar(datos) {
    const ctrl = new AbortController();
    const temporizador = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const r = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(datos),
        signal: ctrl.signal,
        credentials: 'omit',
        cache: 'no-store',
        redirect: 'error',
        referrerPolicy: 'strict-origin-when-cross-origin'
      });
      if (r.status === 429) return 'limite';
      if (!r.ok) return 'error';
      const tipo = r.headers.get('Content-Type') || '';
      if (!tipo.includes('application/json')) return 'error';
      const json = await r.json().catch(() => null);
      return json && json.ok === true ? 'ok' : 'error';
    } catch {
      return 'error'; // red caída, timeout (AbortError) o redirección
    } finally {
      clearTimeout(temporizador);
    }
  }

  let enviando = false;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enviando || !estado) return;
    const trampa = form.querySelector('.trampa input');
    if (trampa?.value) return;                                  // bot (honeypot)
    if (Date.now() - inicio < TIEMPO_MINIMO_MS) return;         // bot (demasiado rápido)
    if (leerEnvios() >= MAX_ENVIOS_SESION) { estado.textContent = t.limite; return; }

    const datos = recoger();
    if (!datos) { estado.textContent = t.invalid; form.reportValidity(); return; }

    if (!ENDPOINT) {                                            // sin conectar: no se envía nada
      sumarEnvio();
      estado.textContent = t.sent;
      form.reset();
      return;
    }

    // Token de Cloudflare Turnstile (lo añade el widget como campo oculto)
    const token = linea(form.querySelector('[name="cf-turnstile-response"]')?.value).slice(0, 2048);
    const boton = form.querySelector('[type="submit"]');
    enviando = true;
    if (boton) boton.disabled = true;
    const resultado = await enviar({ ...datos, idioma, web: '', turnstile: token });
    enviando = false;
    if (boton) boton.disabled = false;

    if (resultado === 'ok') {
      sumarEnvio();
      estado.textContent = t.ok;
      form.reset();
      try { sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
      pedido = []; pintar();
    } else {
      estado.textContent = resultado === 'limite' ? t.limite : t.error;
    }
    // Turnstile: cada token vale una sola vez
    try { window.turnstile?.reset(); } catch { /* sin widget */ }
  });

  pintar();
})();
