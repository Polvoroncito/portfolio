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
  };
  const editing = () => document.body.classList.contains('editing');

  let spread = 0;      // número de hojas volteadas (0 = libreta cerrada)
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

  function noiseBuffer(dur, crackles) {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // ruido café (más grave y redondo que el blanco)
      const white = Math.random() * 2 - 1;
      last = (last + 0.035 * white) / 1.035;
      const crackle = crackles && Math.random() < crackles ? (Math.random() * 2 - 1) * 0.8 : 0;
      d[i] = last * 3.2 + crackle;
    }
    return buf;
  }

  // tres variantes: suave (por defecto), papel y pluma
  function pageSound(delay = 0) {
    const est = window.libretaEstilo || { sonido: 'suave', volumen: 0.45 };
    if (!soundOn || est.sonido === 'off' || est.volumen <= 0) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      const t0 = ctx.currentTime + delay / 1000;
      const vol = est.volumen;
      const kind = est.sonido;
      const dur = kind === 'pluma' ? 0.32 : 0.55 + Math.random() * 0.08;

      const src = ctx.createBufferSource();
      src.buffer = noiseBuffer(dur, kind === 'papel' ? 0.002 : 0);
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      let peak;
      if (kind === 'papel') {
        f.type = 'bandpass'; f.Q.value = 0.7;
        f.frequency.setValueAtTime(800, t0);
        f.frequency.exponentialRampToValueAtTime(2600, t0 + dur * 0.5);
        f.frequency.exponentialRampToValueAtTime(1100, t0 + dur);
        peak = 0.22;
      } else if (kind === 'pluma') {
        f.type = 'highpass'; f.Q.value = 0.4;
        f.frequency.setValueAtTime(2200, t0);
        f.frequency.exponentialRampToValueAtTime(4200, t0 + dur);
        peak = 0.08;
      } else {
        f.type = 'lowpass'; f.Q.value = 0.3;
        f.frequency.setValueAtTime(500, t0);
        f.frequency.exponentialRampToValueAtTime(1500, t0 + dur * 0.45);
        f.frequency.exponentialRampToValueAtTime(600, t0 + dur);
        peak = 0.16;
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(peak * vol, t0 + dur * 0.35);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f).connect(g).connect(ctx.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.02);
    } catch (e) { /* sin audio, sin problema */ }
  }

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

  function bookState() {
    book.dataset.spread = spread;
    book.classList.toggle('is-open', spread > 0 && spread < N);
    book.classList.toggle('is-end', spread === N);
    prevBtn.disabled = spread === 0;
    nextBtn.disabled = spread === N;
    if (spread === 0) label.textContent = 'Portada';
    else if (spread === N) label.textContent = 'Contraportada';
    else {
      const sec = leaves[spread - 1].querySelector('.back')?.dataset.section;
      label.textContent = `${NAMES[sec] || ''} · ${spread * 2 - 1}–${spread * 2}`;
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
    steps.slice(0, 3).forEach((_, k) => pageSound(k * STAGGER * 1.6));
    spread = target;
    bookState();
  }

  function goToSection(name) {
    if (mobile.matches) {
      const el = document.getElementById(name) || document.querySelector(`[data-section="${name}"]`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (name in sectionSpread) goTo(sectionSpread[name]);
  }

  // páginas visibles ahora (para que el editor sepa dónde pegar un sticker)
  function visiblePages() {
    if (mobile.matches) {
      const faces = [...book.querySelectorAll('.face')];
      const mid = window.innerHeight / 2;
      faces.sort((a, b) => Math.abs(a.getBoundingClientRect().top + a.offsetHeight / 2 - mid)
        - Math.abs(b.getBoundingClientRect().top + b.offsetHeight / 2 - mid));
      return faces.slice(0, 1);
    }
    const out = [];
    if (spread < N) out.push(leaves[spread].querySelector('.front'));
    if (spread > 0) out.push(leaves[spread - 1].querySelector('.back'));
    return out;
  }
  window.libreta = { goTo, goToSection, visiblePages, pageSound, get spread() { return spread; } };

  /* ---------- eventos ---------- */
  prevBtn.addEventListener('click', () => goTo(spread - 1));
  nextBtn.addEventListener('click', () => goTo(spread + 1));
  soundBtn.addEventListener('click', () => { setSound(!soundOn); if (soundOn) pageSound(); });
  document.getElementById('btnClose').addEventListener('click', () => {
    if (mobile.matches) window.scrollTo({ top: 0, behavior: 'smooth' });
    else goTo(0);
  });
  document.getElementById('btnIndex').addEventListener('click', () => goToSection('indice'));
  document.getElementById('cover').addEventListener('click', () => {
    if (editing()) return;
    if (mobile.matches) goToSection('inicio');
    else goTo(1);
  });

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-go]');
    if (!el || editing()) return;
    e.preventDefault();
    e.stopPropagation();
    goToSection(el.dataset.go);
  });

  // clic en el borde exterior de una página para pasarla
  book.addEventListener('click', (e) => {
    if (mobile.matches || editing() || e.target.closest('a, button, .piece')) return;
    const page = e.target.closest('.page');
    if (!page) return;
    const r = page.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (page.classList.contains('page--right') && x > 0.8) goTo(spread + 1);
    if (page.classList.contains('page--left') && x < 0.2) goTo(spread - 1);
  });

  document.addEventListener('keydown', (e) => {
    if (mobile.matches || e.target.isContentEditable || e.target.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') goTo(spread + 1);
    if (e.key === 'ArrowLeft') goTo(spread - 1);
    if (e.key === 'Escape' && !editing()) goTo(0);
  });

  // gesto de deslizar (tablets)
  let sx = null;
  book.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', (e) => {
    if (sx === null || mobile.matches || editing()) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) goTo(spread + (dx < 0 ? 1 : -1));
    sx = null;
  });

  setSound(soundOn);
  stackOrder();
  bookState();

  const hash = location.hash.slice(1);
  if (hash) setTimeout(() => goToSection(hash), 400);
})();
