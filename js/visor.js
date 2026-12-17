/* Visor: al tocar una pieza de proyecto se abre en grande.
   Flechas o deslizar para pasar entre las piezas de la misma página;
   Esc, la ×, o tocar fuera para cerrar. No actúa en modo edición. */
(() => {
  const book = document.getElementById('book');
  const box = document.createElement('div');
  box.className = 'visor';
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'Pieza en grande');
  box.innerHTML = `
    <button class="visor__x round" type="button" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
    <button class="visor__nav visor__prev round" type="button" aria-label="Anterior"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg></button>
    <figure class="visor__fig"><div class="visor__scroll"><img alt=""></div><figcaption></figcaption></figure>
    <button class="visor__nav visor__next round" type="button" aria-label="Siguiente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>`;
  document.body.appendChild(box);
  const img = box.querySelector('img');
  const cap = box.querySelector('figcaption');
  const scroller = box.querySelector('.visor__scroll');
  let list = [];
  let at = 0;
  let back = null;

  const editing = () => document.body.classList.contains('editing');

  function show(i) {
    at = (i + list.length) % list.length;
    const el = list[at];
    box.classList.remove('is-tall');
    img.removeAttribute('src');
    img.onload = () => box.classList.toggle('is-tall', img.naturalHeight / img.naturalWidth > 1.5);
    img.src = el.currentSrc || el.src;
    img.alt = el.alt || '';
    cap.textContent = el.closest('figure')?.querySelector('figcaption')?.textContent.trim() || el.alt || '';
    scroller.scrollTop = 0;
    box.querySelectorAll('.visor__nav').forEach((b) => { b.hidden = list.length < 2; });
  }

  function open(el) {
    const face = el.closest('.face');
    list = [...face.querySelectorAll('.piece:not(.piece--reel):not([data-href]) img')];
    back = document.activeElement;
    box.hidden = false;
    document.body.classList.add('visor-open');
    show(list.indexOf(el));
    requestAnimationFrame(() => box.classList.add('is-on'));
    box.querySelector('.visor__x').focus({ preventScroll: true });
  }

  function close() {
    box.classList.remove('is-on');
    document.body.classList.remove('visor-open');
    setTimeout(() => { box.hidden = true; img.removeAttribute('src'); }, 200);
    back?.focus?.({ preventScroll: true });
  }

  book.addEventListener('click', (e) => {
    const el = e.target.closest('.piece img');
    if (!el || editing()) return;
    e.preventDefault();
    e.stopPropagation();
    // piezas con enlace (el demo reel): abren su página en otra pestaña
    const href = el.closest('[data-href]')?.dataset.href || (el.closest('.piece--reel') ? 'https://vimeo.com/893856786' : '');
    if (/^https:\/\//.test(href)) {
      const a = document.createElement('a');
      a.href = href; a.target = '_blank'; a.rel = 'noopener';
      document.body.appendChild(a); a.click(); a.remove();
      return;
    }
    open(el);
  });

  box.addEventListener('click', (e) => {
    if (e.target.closest('.visor__x')) return close();
    if (e.target.closest('.visor__prev')) return show(at - 1);
    if (e.target.closest('.visor__next')) return show(at + 1);
    if (!e.target.closest('img, figcaption')) close();
  });

  document.addEventListener('keydown', (e) => {
    if (box.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowRight') show(at + 1);
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'Tab') { // mantiene el foco dentro del visor
      const f = [...box.querySelectorAll('button:not([hidden])')];
      const i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  });

  let sx = null;
  box.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    sx = null;
    if (Math.abs(dx) > 50 && list.length > 1) show(at + (dx < 0 ? 1 : -1));
  });
})();
