(() => {
  const book = document.getElementById('book');
  const leaves = [...book.querySelectorAll('.leaf')];
  const N = leaves.length;
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const label = document.getElementById('pagerLabel');
  const soundBtn = document.getElementById('btnSound');
  const mobile = window.matchMedia('(max-width: 760px)');
  const STAGGER = 140;
  const NAMES = {
    inicio: 'Inicio', 'sobre-mi': 'Sobre mí', proyectos: 'Proyectos',
    carruseles: 'Carruseles', verticales: 'Verticales', experiencia: 'Experiencia',
    certificaciones: 'Certificaciones', contacto: 'Contacto',
    indice: 'Índice', habilidades: 'Habilidades', automation: 'Automation',
    posts: 'Publicaciones', ilustracion: 'Ilustración',
    correos: 'Correos HTML', pauta: 'Pauta pagada', fotografia: 'Fotografía', proceso: 'Proceso creativo',
  };
  const editing = () => document.body.classList.contains('editing');
  const nm = (s) => window.libretaIdioma?.name(s) ?? s; // inglés/español (js/idioma.js)

  let spread = 0;      // número de hojas volteadas (0 = libreta cerrada)
  // móvil: una página a la vez. página p = 2·hoja + (trasera ? 1 : 0); 0 = portada
  let mp = 0;
  const LAST = N * 2 - 1;
  const faceAt = (p) => leaves[Math.floor(p / 2)].querySelector(p % 2 ? '.back' : '.front');
  let timers = [];

  /* ---------- sonido de página (sintetizado, sin archivos) ---------- */
  let ctx = null;
  let soundOn = true;
  try { soundOn = localStorage.getItem('libreta-sonido') !== 'off'; } catch (e) {}

  function setSound(on) {
    soundOn = on;
    soundBtn.setAttribute('aria-pressed', on);
    try { localStorage.setItem('libreta-sonido', on ? 'on' : 'off'); } catch (e) {}
  }

  // Grabaciones reales de hojas: "RPG Audio" de Kenney (CC0, kenney.nl)
  const SOUNDS = ['hoja', 'hoja-rapida', 'hoja-corta', 'abrir', 'cerrar'];
  const buffers = {};
  let loading = null;
  function loadSounds() {
    if (loading) return loading;
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    loading = Promise.all(SOUNDS.map((name) => fetch(`assets/sounds/${name}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((ab) => new Promise((ok, ko) => ctx.decodeAudioData(ab, ok, ko)))
      .then((buf) => { buffers[name] = buf; })
      .catch(() => {})));
    return loading;
  }
  function play(name, delay = 0) {
    const est = window.libretaEstilo || { sonido: 'hoja', volumen: 0.45 };
    if (!soundOn || est.sonido === 'off' || est.volumen <= 0) return;
    try {
      loadSounds().then(() => {
        const buf = buffers[name];
        if (!buf) return;
        if (ctx.state === 'suspended') ctx.resume();
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = 0.94 + Math.random() * 0.12; // que no suene idéntico cada vez
        const g = ctx.createGain();
        g.gain.value = est.volumen * 0.8;
        src.connect(g).connect(ctx.destination);
        src.start(ctx.currentTime + delay / 1000);
      });
    } catch (e) { /* sin audio, sin problema */ }
  }
  function pageSound(delay = 0) {
    const est = window.libretaEstilo || { sonido: 'hoja' };
    play(SOUNDS.includes(est.sonido) ? est.sonido : 'hoja', delay);
  }
  // precarga discreta tras la primera interacción
  ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { try { loadSounds(); } catch (e) {} }, { once: true }));

  /* ---------- hojas ---------- */
  // cara frontal de la hoja i -> spread i (página derecha); trasera -> spread i+1 (izquierda)
  const sectionSpread = {};
  leaves.forEach((leaf, i) => {
    const front = leaf.querySelector('.front');
    const back = leaf.querySelector('.back');
    if (front?.dataset.section && !(front.dataset.section in sectionSpread)) sectionSpread[front.dataset.section] = i;
    if (back?.dataset.section && !(back.dataset.section in sectionSpread)) sectionSpread[back.dataset.section] = i + 1;
  });

  function stackOrder() {
    leaves.forEach((leaf, i) => {
      leaf.style.zIndex = leaf.classList.contains('is-flipped') ? i + 1 : N - i;
    });
  }

  // en móvil la libreta se desliza para centrar la página que toca (izquierda o derecha)
  function shift() {
    book.style.transform = mobile.matches ? `translateX(${mp % 2 ? 25 : -25}%)` : '';
  }

  function bookState() {
    const pager = prevBtn.parentElement;
    pager.style.setProperty('--prog', mobile.matches ? mp / LAST : spread / N);
    book.dataset.spread = spread;
    book.classList.toggle('is-open', spread > 0 && spread < N);
    book.classList.toggle('is-end', spread === N);
    if (mobile.matches) {
      prevBtn.disabled = mp === 0;
      nextBtn.disabled = mp === LAST;
      const sec = faceAt(mp).dataset.section;
      label.textContent = mp === 0 ? nm('Portada') : mp === LAST ? nm('Contraportada') : `${nm(NAMES[sec] || '')} · ${mp}`;
      shift();
      return;
    }
    shift();
    prevBtn.disabled = spread === 0;
    nextBtn.disabled = spread === N;
    if (spread === 0) label.textContent = nm('Portada');
    else if (spread === N) label.textContent = nm('Contraportada');
    else {
      const sec = leaves[spread - 1].querySelector('.back')?.dataset.section;
      label.textContent = `${nm(NAMES[sec] || '')} · ${spread * 2 - 1}–${spread * 2}`;
    }
  }

  function flipLeaf(i, forward) {
    const leaf = leaves[i];
    leaf.style.zIndex = 100;
    leaf.classList.toggle('is-flipped', forward);
    clearTimeout(leaf._t);
    leaf._t = setTimeout(stackOrder, 900);
  }

  function goTo(target) {
    target = Math.max(0, Math.min(N, target));
    timers.forEach(clearTimeout);
    timers = [];
    if (target === spread) return;
    const forward = target > spread;
    const steps = [];
    if (forward) for (let i = spread; i < target; i++) steps.push(i);
    else for (let i = spread - 1; i >= target; i--) steps.push(i);
    steps.forEach((i, k) => {
      timers.push(setTimeout(() => flipLeaf(i, forward), k * STAGGER));
    });
    // al saltar varias hojas suenan hasta 4 pasadas
    const tapa = window.libretaEstilo ? window.libretaEstilo.tapa : true;
    const from = spread;
    if (tapa && from === 0 && forward) play('abrir');
    if (tapa && target === 0 && !forward) play('cerrar', (steps.length - 1) * STAGGER + 650);
    steps.slice(0, 3).forEach((_, k) => {
      if (tapa && from === 0 && forward && k === 0) return; // la tapa ya sonó
      pageSound(k * STAGGER * 1.6);
    });
    spread = target;
    bookState();
  }

  // móvil: ir a una página concreta (voltea las hojas que hagan falta y desliza)
  function goPage(p) {
    p = Math.max(0, Math.min(LAST, p));
    if (p === mp) return;
    mp = p;
    const s = Math.ceil(p / 2);
    if (s !== spread) goTo(s);
    else { play('hoja-corta'); bookState(); } // misma doble página: solo se desliza
  }
  const step = (d) => (mobile.matches ? goPage(mp + d) : goTo(spread + d));

  function goToSection(name) {
    if (mobile.matches) {
      const face = document.getElementById(name)?.closest('.face') || book.querySelector(`.face[data-section="${name}"]`);
      if (!face) return;
      const i = leaves.indexOf(face.closest('.leaf'));
      goPage(i * 2 + (face.classList.contains('back') ? 1 : 0));
      return;
    }
    if (name in sectionSpread) goTo(sectionSpread[name]);
  }

  // páginas visibles ahora (para que el editor sepa dónde pegar un sticker)
  function visiblePages() {
    if (mobile.matches) return [faceAt(mp)];
    const out = [];
    if (spread < N) out.push(leaves[spread].querySelector('.front'));
    if (spread > 0) out.push(leaves[spread - 1].querySelector('.back'));
    return out;
  }
  const goToAny = (t) => (mobile.matches ? goPage(t <= 0 ? 0 : t * 2 - 1) : goTo(t));
  window.libreta = { goTo: goToAny, goToSection, visiblePages, pageSound, refresh: bookState, get spread() { return spread; } };

  /* ---------- eventos ---------- */
  prevBtn.addEventListener('click', () => step(-1));
  nextBtn.addEventListener('click', () => step(1));
  soundBtn.addEventListener('click', () => { setSound(!soundOn); if (soundOn) pageSound(); });
  document.getElementById('btnClose').addEventListener('click', () => {
    if (mobile.matches) goPage(0);
    else goTo(0);
  });
  document.getElementById('btnIndex').addEventListener('click', () => goToSection('indice'));
  document.getElementById('cover').addEventListener('click', () => {
    if (editing()) return;
    if (mobile.matches) goPage(1);
    else goTo(1);
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-go]');
    if (!el || editing()) return;
    e.preventDefault();
    e.stopPropagation();
    goToSection(el.dataset.go);
  });

  // clic en el borde exterior de una página para pasarla (en móvil, ambos bordes)
  book.addEventListener('click', (e) => {
    if (editing() || e.target.closest('a, button, .piece')) return;
    const page = e.target.closest('.page');
    if (!page) return;
    const r = page.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (mobile.matches) {
      if (x > 0.82) goPage(mp + 1);
      if (x < 0.18) goPage(mp - 1);
      return;
    }
    if (page.classList.contains('page--right') && x > 0.8) goTo(spread + 1);
    if (page.classList.contains('page--left') && x < 0.2) goTo(spread - 1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.target.isContentEditable || e.target.closest('input, textarea') || document.body.classList.contains('visor-open')) return;
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'Escape' && !editing()) (mobile.matches ? goPage(0) : goTo(0));
  });

  // gesto de deslizar (teléfonos y tablets)
  let sx = null;
  let sy = null;
  book.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', (e) => {
    if (sx === null || editing()) return;
    const dx = e.changedTouches[0].clientX - sx;
    const dy = e.changedTouches[0].clientY - sy;
    sx = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
  });

  // al girar el teléfono o cambiar el tamaño, conserva la página donde ibas
  mobile.addEventListener('change', () => {
    if (mobile.matches) mp = spread === 0 ? 0 : spread * 2 - 1;
    bookState();
  });

  setSound(soundOn);
  stackOrder();
  bookState();

  const hash = location.hash.slice(1);
  if (hash) setTimeout(() => goToSection(hash), 400);
})();
