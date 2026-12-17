(() => {
  const book = document.getElementById('book');
  const leaves = [...book.querySelectorAll('.leaf')];
  const N = leaves.length;
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const label = document.getElementById('pagerLabel');
  const mobile = window.matchMedia('(max-width: 760px)');
  const STAGGER = 140;
  const NAMES = {
    inicio: 'Inicio', 'sobre-mi': 'Sobre mí', proyectos: 'Proyectos',
    experiencia: 'Experiencia', certificaciones: 'Certificaciones', contacto: 'Contacto',
  };

  let spread = 0;      // número de hojas volteadas (0 = libreta cerrada)
  let timers = [];

  // A qué "spread" pertenece cada sección:
  //   cara frontal de la hoja i -> spread i  (página derecha)
  //   cara trasera de la hoja i -> spread i+1 (página izquierda)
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

  // --- eventos ---
  prevBtn.addEventListener('click', () => goTo(spread - 1));
  nextBtn.addEventListener('click', () => goTo(spread + 1));
  document.getElementById('btnClose').addEventListener('click', () => {
    if (mobile.matches) window.scrollTo({ top: 0, behavior: 'smooth' });
    else goTo(0);
  });
  document.getElementById('btnIndex').addEventListener('click', () => goToSection('indice'));
  document.getElementById('cover').addEventListener('click', () => {
    if (mobile.matches) goToSection('inicio');
    else goTo(1);
  });

  document.querySelectorAll('[data-go]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      goToSection(el.dataset.go);
    });
  });

  // clic en el borde exterior de una página para pasarla
  book.addEventListener('click', (e) => {
    if (mobile.matches || e.target.closest('a, button, .card')) return;
    const page = e.target.closest('.page');
    if (!page) return;
    const r = page.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (page.classList.contains('page--right') && x > 0.8) goTo(spread + 1);
    if (page.classList.contains('page--left') && x < 0.2) goTo(spread - 1);
  });

  document.addEventListener('keydown', (e) => {
    if (mobile.matches) return;
    if (e.key === 'ArrowRight') goTo(spread + 1);
    if (e.key === 'ArrowLeft') goTo(spread - 1);
    if (e.key === 'Escape') goTo(0);
  });

  // gesto de deslizar (tablets)
  let sx = null;
  book.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', (e) => {
    if (sx === null || mobile.matches) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) goTo(spread + (dx < 0 ? 1 : -1));
    sx = null;
  });

  stackOrder();
  bookState();

  const hash = location.hash.slice(1);
  if (hash) setTimeout(() => goToSection(hash), 400);
})();
