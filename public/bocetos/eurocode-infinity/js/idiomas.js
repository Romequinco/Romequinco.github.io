// Eurocode Infinity · selector de idioma desplegable.
// Mejora progresiva: sin JS, <nav class="idiomas"> se ve como enlaces ES · EN · PT · FR.
(() => {
  'use strict';
  const nav = document.querySelector('.idiomas');
  if (!nav) return;
  const enlaces = [...nav.querySelectorAll('a[hreflang]')];
  if (enlaces.length < 2) return;
  const actual = enlaces.find((a) => a.hasAttribute('aria-current')) || enlaces[0];

  const boton = document.createElement('button');
  boton.type = 'button';
  boton.className = 'idiomas-boton';
  boton.textContent = actual.textContent.trim();
  boton.setAttribute('aria-expanded', 'false');
  boton.setAttribute('aria-controls', 'idiomas-lista');
  boton.setAttribute('aria-label', `${nav.getAttribute('aria-label') || 'Idioma'}: ${actual.title || actual.textContent}`);

  const lista = document.createElement('ul');
  lista.className = 'idiomas-lista';
  lista.id = 'idiomas-lista';
  lista.hidden = true;
  enlaces.forEach((a) => {
    const codigo = a.textContent.trim();
    const li = document.createElement('li');
    const b = document.createElement('b');
    b.textContent = codigo;
    const nombre = document.createElement('span');
    nombre.textContent = a.title || codigo;
    a.replaceChildren(b, nombre);
    li.append(a);
    lista.append(li);
  });
  nav.replaceChildren(boton, lista);
  nav.classList.add('desplegable');

  const abrir = (v) => {
    lista.hidden = !v;
    boton.setAttribute('aria-expanded', String(v));
    nav.classList.toggle('abierto', v);
  };
  boton.addEventListener('click', () => {
    const v = lista.hidden;
    abrir(v);
    if (v) lista.querySelector('[aria-current]')?.focus();
  });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target)) abrir(false); });
  nav.addEventListener('keydown', (e) => {
    const items = [...lista.querySelectorAll('a')];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape' && !lista.hidden) { e.preventDefault(); abrir(false); boton.focus(); } // preventDefault: el menú (main.js) no se cierra a la vez
    else if (e.key === 'ArrowDown' && !lista.hidden) { e.preventDefault(); items[(i + 1) % items.length]?.focus(); }
    else if (e.key === 'ArrowUp' && !lista.hidden) { e.preventDefault(); items[(i - 1 + items.length) % items.length]?.focus(); }
  });
  nav.addEventListener('focusout', (e) => { if (!nav.contains(e.relatedTarget)) abrir(false); });
})();
