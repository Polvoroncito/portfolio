/* Editor tipo CMS de la libreta.
   Guarda los cambios en localStorage de este navegador y permite copiar
   la página completa para subirla al sitio. Se carga antes que main.js para
   que la libreta guardada esté lista cuando se arman las hojas. */
(() => {
  // sitio público: fuera el editor (ver estilo.js)
  if (window.LIBRETA_PUBLICA) {
    ['#edbtn', '#ed', '#edfile'].forEach((s) => document.querySelector(s)?.remove());
    return;
  }
  const KEY = 'libreta-cms-v1';
  const STICKERS = ['sol', 'ojo', 'estrella', 'fresas', 'catarina', 'pez', 'sardinas',
    'lucky', 'peace', 'pinguino', 'sirenas', 'dino', 'solar', 'brazil', 'panam',
    'hotel-paris', 'ambos-mundos', 'sf-nube', 'sf-letrero', 'sf-astro', 'sf-codey'];
  // stickers de la primera tanda -> su reemplazo (para libretas ya guardadas)
  const OLD = { corazon: 'sol', disco: 'ojo', gatos: 'fresas', martini: 'sf-codey', flor: 'estrella',
    refrescos: 'catarina', aceitunas: 'pez', 'timbre-charm': 'lucky', 'timbre-vino': 'panam', tomates: 'hotel-paris' };
  const TEXT = [
    '.page__head span', '.page__body h2', '.page__body h3', '.page__body p',
    '.page__body li:not(:has(p, h3, a))', '.page__body dt', '.page__body dd',
    '.toc span', '.cats span', '.page__body .btn', '.contact__list li > *',
    '.piece figcaption', '.jn', '.jlabel', '.channels span', '.stats b', '.stats span',
    '.tool', '.chips span', '.cover__label strong', '.cover__label span', '.cover--back p',
  ].join(',');

  const $ = (s) => document.querySelector(s);
  const book = $('#book');
  const ed = $('#ed');
  const edbtn = $('#edbtn');
  const fileInput = $('#edfile');
  const selbox = $('#selbox');

  /* ---------- restaurar lo guardado ---------- */
  // huella del orden de páginas: si la libreta cambió de estructura (páginas
  // nuevas), lo guardado con la versión anterior no se aplica encima, sino que
  // se aparta para no perderlo y se incluye en "Descargar cambios".
  const layoutOf = (root) => [...root.querySelectorAll('.face')].map((f) => f.dataset.section || f.id || 'c').join(',');
  const LAYOUT = layoutOf(book);
  const OLD_KEY = 'libreta-cms-anterior';
  let anterior = null;
  try { anterior = JSON.parse(localStorage.getItem(OLD_KEY) || 'null'); } catch (e) {}
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved?.book && saved.layout === LAYOUT) book.innerHTML = saved.book;
    else if (saved?.book) {
      anterior = saved;
      localStorage.setItem(OLD_KEY, JSON.stringify(saved));
      localStorage.removeItem(KEY);
    }
  } catch (e) { /* nada guardado */ }
  book.querySelectorAll('img.stk').forEach((img) => {
    const m = img.getAttribute('src').match(/stickers\/([\w-]+)\.webp/);
    if (m && OLD[m[1]]) img.src = `assets/stickers/${OLD[m[1]]}.webp`;
  });
  const label = book.querySelector('.cover__label');
  if (label && !label.style.getPropertyValue('--x')) label.style.cssText += ';--x:50%;--y:85%;--r:-2deg';

  const isEditing = () => document.body.classList.contains('editing');
  const msg = (t) => {
    $('#edmsg').textContent = t;
    clearTimeout(msg.t);
    msg.t = setTimeout(() => { $('#edmsg').textContent = ''; }, 2800);
  };

  /* ---------- panel ---------- */
  if (anterior) {
    const note = document.createElement('p');
    note.className = 'ed-note';
    note.textContent = 'La libreta tiene páginas nuevas. Tus cambios anteriores están a salvo: toca "Descargar cambios" y mándame el archivo para integrarlos.';
    ed.querySelector('p')?.after(note);
  }
  edbtn.addEventListener('click', () => {
    const open = !ed.classList.contains('open');
    ed.classList.toggle('open', open);
    edbtn.setAttribute('aria-expanded', open);
  });

  $('#tray').innerHTML = STICKERS.map((s) =>
    `<button type="button" data-stk="${s}" title="${s.replace('-', ' ')}"><img src="assets/stickers/${s}.webp" alt="Sticker ${s.replace('-', ' ')}"></button>`
  ).join('');

  /* ---------- modo edición ---------- */
  function setEditing(on) {
    if (on) window.libretaIdioma?.set('es'); // se edita el texto original, en español
    document.body.classList.toggle('editing', on);
    $('#edhint').hidden = !on;
    $('#edon').checked = on;
    book.querySelectorAll(TEXT).forEach((el) => {
      if (on) el.setAttribute('contenteditable', 'true');
      else el.removeAttribute('contenteditable');
    });
    book.querySelectorAll('.ed-add, .ed-del, .ed-grip').forEach((el) => el.remove());
    if (on) {
      book.querySelectorAll('.pieces').forEach((p) => p.append(addButton()));
      book.querySelectorAll('.piece').forEach((p) => p.append(delButton()));
      book.querySelector('.cover__label')?.append(gripButton());
    } else {
      select(null);
    }
  }
  function addButton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ed-add';
    b.textContent = '+ Agregar pieza';
    return b;
  }
  function gripButton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ed-grip';
    b.setAttribute('aria-label', 'Mover etiqueta de la portada');
    b.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="4" cy="3" r="1.3"/><circle cx="10" cy="3" r="1.3"/><circle cx="4" cy="7" r="1.3"/><circle cx="10" cy="7" r="1.3"/><circle cx="4" cy="11" r="1.3"/><circle cx="10" cy="11" r="1.3"/></svg>';
    return b;
  }
  function delButton() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ed-del';
    b.setAttribute('aria-label', 'Quitar pieza');
    b.textContent = '×';
    return b;
  }
  $('#edon').addEventListener('change', (e) => {
    setEditing(e.target.checked);
    if (!e.target.checked) save(true);
  });

  /* ---------- selección de stickers ---------- */
  let selected = null;
  function select(el) {
    if (selected) selected.classList.remove('is-sel');
    selected = el;
    selbox.hidden = !el;
    if (el) el.classList.add('is-sel');
    const isLabel = !!el?.classList.contains('cover__label');
    $('#selname').textContent = isLabel ? 'Etiqueta de la portada' : 'Sticker seleccionado';
    selbox.querySelectorAll('[data-act="del"], [data-act="front"]').forEach((b) => { b.hidden = isLabel; });
  }
  const num = (el, v, d) => parseFloat(el.style.getPropertyValue(v)) || d;

  selbox.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (!act || !selected) return;
    const s = selected;
    if (act === 'rotl') s.style.setProperty('--r', `${num(s, '--r', 0) - 10}deg`);
    if (act === 'rotr') s.style.setProperty('--r', `${num(s, '--r', 0) + 10}deg`);
    const isLabel = s.classList.contains('cover__label');
    if (act === 'big') {
      if (isLabel) s.style.setProperty('--s', Math.min(2, num(s, '--s', 1) + 0.1).toFixed(2));
      else s.style.setProperty('--w', `${Math.min(70, num(s, '--w', 20) + 3)}%`);
    }
    if (act === 'small') {
      if (isLabel) s.style.setProperty('--s', Math.max(0.6, num(s, '--s', 1) - 0.1).toFixed(2));
      else s.style.setProperty('--w', `${Math.max(5, num(s, '--w', 20) - 3)}%`);
    }
    if (act === 'front') {
      const max = Math.max(4, ...[...s.parentElement.querySelectorAll('.stk')].map((x) => +x.style.zIndex || 4));
      s.style.zIndex = max + 1;
    }
    if (act === 'del') { s.remove(); select(null); }
    save(false);
  });

  // pegar un sticker nuevo en la página visible
  $('#tray').addEventListener('click', (e) => {
    const name = e.target.closest('[data-stk]')?.dataset.stk;
    if (!name) return;
    if (!isEditing()) setEditing(true);
    const page = window.libreta?.visiblePages()[0];
    if (!page) { msg('Abre la libreta primero'); return; }
    const img = document.createElement('img');
    img.className = 'stk';
    img.src = `assets/stickers/${name}.webp`;
    img.alt = '';
    img.style.cssText = `--x:${40 + Math.random() * 20}%;--y:${40 + Math.random() * 20}%;--w:22%;--r:${Math.round(Math.random() * 30 - 15)}deg`;
    page.append(img);
    select(img);
    save(false);
    msg('Sticker pegado. Arrástralo a donde quieras.');
  });

  // arrastrar stickers
  book.addEventListener('pointerdown', (e) => {
    const grip = e.target.closest('.ed-grip');
    const stk = e.target.closest('.stk') || (grip && grip.closest('.cover__label'));
    if (!isEditing() || !stk) return;
    e.preventDefault();
    select(stk);
    const face = stk.closest('.face');
    const r = face.getBoundingClientRect();
    stk.setPointerCapture(e.pointerId);
    stk.classList.add('is-drag');
    const move = (ev) => {
      const x = Math.max(0, Math.min(100, ((ev.clientX - r.left) / r.width) * 100));
      const y = Math.max(0, Math.min(100, ((ev.clientY - r.top) / r.height) * 100));
      stk.style.setProperty('--x', `${x.toFixed(1)}%`);
      stk.style.setProperty('--y', `${y.toFixed(1)}%`);
    };
    const up = () => {
      stk.classList.remove('is-drag');
      stk.removeEventListener('pointermove', move);
      stk.removeEventListener('pointerup', up);
      save(false);
    };
    stk.addEventListener('pointermove', move);
    stk.addEventListener('pointerup', up);
  });

  /* ---------- clics en modo edición: fotos, piezas, enlaces ---------- */
  let target = null;
  let pendingPieces = null;
  document.addEventListener('click', (e) => {
    if (!isEditing() || !book.contains(e.target)) return;
    const add = e.target.closest('.ed-add');
    const del = e.target.closest('.ed-del');
    const img = e.target.closest('img:not(.stk)');
    if (add) {
      pendingPieces = add.closest('.pieces');
      target = null;
      fileInput.value = '';
      fileInput.click();
    } else if (del) {
      del.closest('.piece').remove();
      save(false);
    } else if (img) {
      target = img;
      pendingPieces = null;
      fileInput.value = '';
      fileInput.click();
    } else if (e.target.closest('.ed-grip') || (e.target.classList.contains('cover__label'))) {
      select(e.target.closest('.cover__label'));
    } else if (!e.target.closest('.stk, .cover__label')) {
      select(null);
    }
    // en edición los enlaces y botones de la libreta no navegan
    if (e.target.closest('a, button, img')) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  fileInput.addEventListener('change', () => {
    const f = fileInput.files[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/webp', 0.82);
      URL.revokeObjectURL(url);
      if (target) {
        target.src = data;
      } else if (pendingPieces) {
        const fig = document.createElement('figure');
        fig.className = 'piece';
        fig.innerHTML = `<span class="tape${Math.random() > 0.5 ? ' tape--pink' : ''}"></span><img alt=""><figcaption contenteditable="true">Nueva pieza</figcaption>`;
        fig.querySelector('img').src = data;
        fig.append(delButton());
        pendingPieces.insertBefore(fig, pendingPieces.querySelector('.ed-add'));
      }
      save(true);
    };
    im.src = url;
  });

  /* ---------- guardar / copiar / restablecer ---------- */
  function cleanBook() {
    window.libretaIdioma?.set('es');
    const c = book.cloneNode(true);
    c.querySelectorAll('[contenteditable]').forEach((x) => x.removeAttribute('contenteditable'));
    c.querySelectorAll('.ed-add, .ed-del, .ed-grip').forEach((x) => x.remove());
    c.querySelectorAll('.is-sel, .is-drag').forEach((x) => x.classList.remove('is-sel', 'is-drag'));
    c.querySelectorAll('.leaf').forEach((x) => { x.classList.remove('is-flipped'); x.style.zIndex = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); });
    return c;
  }
  function save(show) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ v: 1, layout: LAYOUT, book: cleanBook().innerHTML }));
      if (show) msg('Guardado en este navegador');
    } catch (err) {
      msg('No se pudo guardar aquí (sin espacio o sin permiso). Usa "Copiar página".');
    }
  }
  let typing = 0;
  document.addEventListener('input', (e) => {
    if (e.target.isContentEditable) {
      clearTimeout(typing);
      typing = setTimeout(() => save(false), 700);
    }
  });

  /* ---------- publicar: deja los cambios en la página para todos los dispositivos ---------- */
  // En la vista de Claude la libreta puede volver a publicarse a sí misma (solo su dueño).
  let art = null;
  try {
    window.claude?.use?.('artifact').then((a) => {
      art = a;
      if (a) $('#edsave').textContent = 'Guardar y publicar';
    }).catch(() => {});
  } catch (e) {}

  function bookForPage() {
    const c = cleanBook();
    c.setAttribute('data-spread', '0');
    c.classList.remove('is-open', 'is-end');
    c.removeAttribute('style');
    c.querySelectorAll('.leaf').forEach((x) => x.removeAttribute('style'));
    return c.outerHTML;
  }
  function estiloForPage() {
    try { return JSON.parse(localStorage.getItem('libreta-estilo-v1') || 'null') || {}; } catch (e) { return {}; }
  }
  async function pageSource() {
    try {
      const r = await fetch(location.href.split('#')[0], { cache: 'no-store' });
      if (r.ok) {
        const t = await r.text();
        if (t.includes('<!-- LIBRO:INICIO -->')) return t;
      }
    } catch (e) {}
    // respaldo: la página tal como se cargó, sin lo que agrega el JavaScript
    const d = document.documentElement.cloneNode(true);
    d.removeAttribute('style');
    d.querySelector('body').className = '';
    d.querySelectorAll('.px-title, .visor, .ed-note').forEach((x) => x.remove());
    d.querySelector('.toolbar__title h1')?.classList.remove('px-on');
    d.querySelector('#ed')?.classList.remove('open');
    d.querySelector('#edbtn')?.setAttribute('aria-expanded', 'false');
    d.querySelectorAll('#tray, #pals, #sws, #fonts, #slop').forEach((x) => { x.innerHTML = ''; });
    const t = `<!DOCTYPE html>\n${d.outerHTML}`;
    return t.includes('<!-- LIBRO:INICIO -->') ? t : null;
  }
  async function publish() {
    if (!art) return false;
    let src = await pageSource();
    if (!src) { msg('No pude preparar la página para publicar. Usa "Descargar cambios".'); return false; }
    const bookHtml = bookForPage();
    const est = JSON.stringify(estiloForPage()).replace(/</g, '\\u003c');
    src = src.replace(/<!-- LIBRO:INICIO -->[\s\S]*<!-- LIBRO:FIN -->/, () => `<!-- LIBRO:INICIO -->\n    ${bookHtml}\n    <!-- LIBRO:FIN -->`);
    src = src.replace(/(<script type="application\/json" id="estilo-base">)[\s\S]*?(<\/script>)/, (m, a, b) => a + est + b);
    try {
      msg('Publicando…');
      await art.publish(src);
      clearTimeout(typing);
      try { localStorage.removeItem(KEY); localStorage.removeItem('libreta-estilo-v1'); } catch (e) {}
      return true;
    } catch (err) {
      const why = String(err?.code || err?.message || err);
      if (/conflict/i.test(why)) msg('Alguien publicó al mismo tiempo; la página se recargó. Vuelve a guardar.');
      else if (/not_writer|not_granted/i.test(why)) msg('Solo el dueño puede publicar. Tus cambios quedan en este navegador.');
      else msg('No se pudo publicar. Tus cambios quedan en este navegador.');
      return false;
    }
  }

  $('#edsave').addEventListener('click', async () => {
    save(!art);
    if (art && await publish()) msg('Publicado: ya se ve en todos tus dispositivos.');
  });

  $('#edreset').addEventListener('click', (e) => {
    const b = e.currentTarget;
    if (b.dataset.c) {
      try { localStorage.removeItem(KEY); } catch (err) {}
      window.libretaEstilo?.reset();
      location.reload();
    } else {
      b.dataset.c = 1;
      b.textContent = '¿Seguro? Toca otra vez';
      setTimeout(() => { delete b.dataset.c; b.textContent = 'Restablecer todo'; }, 3500);
    }
  });

  // un archivo con todo lo editado (contenido + estilo) para integrarlo al sitio
  $('#edexport').addEventListener('click', async () => {
    save(false);
    let estilo = null;
    try { estilo = JSON.parse(localStorage.getItem('libreta-estilo-v1') || 'null'); } catch (err) {}
    const data = JSON.stringify({ v: 1, fecha: new Date().toISOString(), layout: LAYOUT, book: cleanBook().innerHTML, estilo, anterior });
    const blob = new Blob([data], { type: 'application/json' });
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'libreta-cambios.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      msg('Listo: libreta-cambios.json. Súbelo al chat.');
    } catch (err) {
      try { await navigator.clipboard.writeText(data); msg('Copiado. Pégalo en un archivo .json y súbelo al chat.'); }
      catch (e2) { msg('Tu navegador no permitió descargar ni copiar.'); }
    }
  });

  $('#edcopy').addEventListener('click', async () => {
    const d = document.documentElement.cloneNode(true);
    d.querySelector('#book').replaceWith(cleanBook());
    d.querySelector('body').classList.remove('editing');
    d.querySelector('#ed').classList.remove('open');
    d.querySelector('#edbtn').setAttribute('aria-expanded', 'false');
    const html = `<!DOCTYPE html>\n${d.outerHTML}`;
    try {
      await navigator.clipboard.writeText(html);
      msg('Página copiada. Pégala en el chat o en index.html.');
    } catch (err) {
      msg('Tu navegador no permitió copiar.');
    }
  });
})();
