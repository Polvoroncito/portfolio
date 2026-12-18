/* Personalización de estilo: colores, tipografías, sonido, cursor y
   la revisión de detalles que pueden verse a "slop". Se guarda en
   localStorage y se aplica en <html>/<body>, así "Copiar página" la
   lleva incluida. */

// En el sitio público (plvrn.space o GitHub Pages) no hay editor y no se aplica
// nada guardado en el navegador: todos ven la versión publicada. Con ?editar se
// puede forzar.
window.LIBRETA_PUBLICA = /(^|\.)plvrn\.space$|\.github\.io$/i.test(location.hostname) &&
  !new URLSearchParams(location.search).has('editar');

(() => {
  const KEY = 'libreta-estilo-v1';
  const root = document.documentElement;
  const body = document.body;
  const $ = (s) => document.querySelector(s);

  /* ---------- catálogos ---------- */
  const COLORS = {
    '--paper': 'Papel',
    '--ink': 'Tinta',
    '--red': 'Acento',
    '--blue': 'Manuscrito azul',
    '--deep': 'Barra y botones',
    '--bg': 'Fondo liso',
  };
  const PALETTES = {
    'Collage (actual)': { '--paper': '#fbf8f1', '--ink': '#1c1b18', '--red': '#e5533d', '--blue': '#17808a', '--deep': '#1c1b18', '--bg': '#e6dccb' },
    'Acuarela': { '--paper': '#fbf8f1', '--ink': '#1e1e22', '--red': '#e5533d', '--blue': '#3e6fd8', '--deep': '#123a2e', '--bg': '#cfe7d6' },
    'Cereza vintage': { '--paper': '#fbf3ea', '--ink': '#2a1a17', '--red': '#b8322a', '--blue': '#2f5d50', '--deep': '#4a1712', '--bg': '#f1d9d2' },
    'Oliva y crema': { '--paper': '#f7f3e3', '--ink': '#24261c', '--red': '#c2562b', '--blue': '#5b6b2f', '--deep': '#2e3a1c', '--bg': '#dfe3c6' },
    'Tinta azul': { '--paper': '#f9f9f6', '--ink': '#1b2340', '--red': '#d9483b', '--blue': '#2b50c8', '--deep': '#1b2340', '--bg': '#d7def0' },
    'Kraft': { '--paper': '#eadfc8', '--ink': '#2b2117', '--red': '#b5452a', '--blue': '#35577d', '--deep': '#3b2a1a', '--bg': '#cdb892' },
  };
  // [nombre en pantalla, familia CSS, consulta de Google Fonts (null = archivo propio o ya cargada)]
  const FONTS = {
    '--hand': { label: 'Manuscrita', opts: [
      ['Gate Street (tuya)', '"Gate Street"', null],
      ['Caveat', '"Caveat"', 'Caveat:wght@400;700'],
      ['Patrick Hand', '"Patrick Hand"', 'Patrick+Hand'],
      ['Kalam', '"Kalam"', 'Kalam:wght@400;700'],
      ['Reenie Beanie', '"Reenie Beanie"', 'Reenie+Beanie'],
    ] },
    '--display': { label: 'Títulos', opts: [
      ['DM Sans', '"DM Sans"', null],
      ['Fraunces', '"Fraunces"', 'Fraunces:opsz,wght@9..144,600;9..144,800'],
      ['Instrument Serif', '"Instrument Serif"', 'Instrument+Serif'],
      ['Space Grotesk', '"Space Grotesk"', 'Space+Grotesk:wght@500;700'],
      ['Syne', '"Syne"', 'Syne:wght@600;800'],
    ] },
    '--sans': { label: 'Texto', opts: [
      ['DM Sans', '"DM Sans"', null],
      ['Work Sans', '"Work Sans"', 'Work+Sans:wght@400;600;800'],
      ['Karla', '"Karla"', 'Karla:wght@400;600;800'],
      ['IBM Plex Sans', '"IBM Plex Sans"', 'IBM+Plex+Sans:wght@400;600;700'],
    ] },
    '--mono': { label: 'Etiquetas', opts: [
      ['Space Mono', '"Space Mono"', null],
      ['DM Mono', '"DM Mono"', 'DM+Mono:wght@400;500'],
      ['IBM Plex Mono', '"IBM Plex Mono"', 'IBM+Plex+Mono:wght@400;700'],
      ['Courier Prime', '"Courier Prime"', 'Courier+Prime:wght@400;700'],
    ] },
  };
  const FALLBACK = { '--hand': 'cursive', '--display': 'system-ui, sans-serif', '--sans': 'system-ui, sans-serif', '--mono': 'ui-monospace, monospace' };

  // Detalles que pueden leerse como "slop" (decoración genérica de plantilla o IA).
  // rec: lo que yo haría con cada uno.
  const SLOP = [
    ['inclinacion', 'Todo inclinado', 'Piezas, notas, insignias y chips torcidos al azar. Es la seña más repetida del estilo scrapbook generado; si todo está chueco, nada destaca.', 'Dejar: es parte de la libreta, pero se puede bajar más adelante.'],
    ['cinta', 'Cinta en cada pieza', 'Un pedazo de cinta sobre cada foto se vuelve patrón de plantilla.', 'Dejar: sostiene la idea de collage.'],
    ['libreta3d', 'Libreta inclinada en 3D', 'La inclinación hacia atrás luce en una demo pero deforma un poco el texto.', 'Quitar si cuesta leer en tu pantalla.'],
    ['etiquetas', 'Etiquetas en máquina y mayúsculas', 'Encabezados tipo "PÁG. 3 · DIC \'26" en monoespaciada. Muy común en diseños "editoriales" de IA.', 'Dejar: viene de tu referencia del diario.'],
    ['notas', 'Frases manuscritas de adorno', '"pasa la página →" y "código + marketing = automation ✶" no dan información nueva.', 'Quitar.'],
    ['vinetas', 'Viñetas de estrellita ✶', 'Adorno típico de plantilla en listas.', 'Quitar: un punto simple se lee mejor.'],
    ['hover', 'Crecer al pasar el cursor', 'Piezas que se enderezan y crecen, enlaces que se mueven.', 'Dejar: ayuda a saber qué se puede tocar.'],
    ['sombras', 'Sombras dobles', 'Stickers y piezas con sombra marcada para parecer "reales".', 'Dejar, son sutiles.'],
    ['stats', 'Cifras grandes en notas de color', 'El bloque +50 / +10 / 1M es una fórmula muy vista. Tus cifras son reales, así que aquí sí suma.', 'Dejar.'],
    ['cursor', 'Cursor personalizado', 'Un cursor de lápiz es simpático, pero algunos lo sienten como truco.', 'Tu gusto. Solo aparece en computadora.'],
    ['pixel', 'Título de píxeles animado', 'Tu nombre hecho de cuadritos que brillan y siguen al cursor. Llama la atención, pero es un efecto que hoy se ve en muchos portafolios.', 'Dejar: es lo primero que se ve y está hecho con tu letra y colores.'],
    ['sonido', 'Sonido al pasar página', 'Hay quien navega con audio y se sorprende.', 'Dejar con volumen bajo: son grabaciones reales y discretas.'],
  ];

  const DEFAULT = { vars: {}, fonts: {}, fondo: 'collage', sonido: 'hoja', tapa: true, volumen: 45, cursor: 'lapiz', pager: 'lados', forma: 'redondos', off: [] };
  let st = { ...DEFAULT };
  // estilo publicado con la página (lo que se guardó desde el editor) + lo de este navegador
  let base = {};
  try { base = JSON.parse(document.getElementById('estilo-base')?.textContent || '{}') || {}; } catch (e) {}
  st = { ...DEFAULT, ...base };
  if (!window.LIBRETA_PUBLICA) {
    try { st = { ...st, ...(JSON.parse(localStorage.getItem(KEY) || 'null') || {}) }; } catch (e) {}
  }
  // los sonidos sintéticos de antes se cambian por la grabación de hoja
  if (['suave', 'papel', 'pluma'].includes(st.sonido)) st.sonido = 'hoja';
  // antes era un interruptor de acuarela sí/no
  if (st.acuarela === false && !st.fondo_v2) st.fondo = 'liso';
  delete st.acuarela;
  st.fondo_v2 = 1;
  // estilo elegido para el paso de página: flechas a los lados
  if (!st.pager_v2) { st.pager = 'lados'; st.pager_v2 = 1; }

  /* ---------- aplicar ---------- */
  function loadFont(q) {
    if (!q) return;
    const id = `gf-${q.split(':')[0]}`;
    if (document.getElementById(id)) return;
    const l = document.createElement('link');
    l.id = id;
    l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${q}&display=swap`;
    document.head.append(l);
  }
  function apply() {
    Object.keys(COLORS).forEach((k) => root.style.removeProperty(k));
    Object.entries(st.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    Object.entries(st.fonts).forEach(([k, name]) => {
      const opt = FONTS[k]?.opts.find((o) => o[0] === name);
      if (!opt) return;
      loadFont(opt[2]);
      root.style.setProperty(k, `${opt[1]}, ${FALLBACK[k]}`);
    });
    body.classList.remove('fondo-liso', 'fondo-acuarela', 'fondo-collage');
    body.classList.add(`fondo-${st.fondo}`);
    body.classList.remove('pager-barra', 'pager-cinta', 'pager-lados', 'pager-progreso');
    body.classList.add(`pager-${st.pager}`);
    body.classList.remove('btn-redondos', 'btn-suaves', 'btn-rectos');
    body.classList.add(`btn-${st.forma}`);
    body.classList.remove('cur-lapiz', 'cur-tinta');
    const offCursor = st.off.includes('cursor');
    if (!offCursor && st.cursor !== 'normal') body.classList.add(`cur-${st.cursor}`);
    SLOP.forEach(([id]) => body.classList.toggle(`x-${id}`, st.off.includes(id)));
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
  }
  apply();

  // main.js lee esto para el sonido
  window.libretaEstilo = {
    get sonido() { return st.off.includes('sonido') ? 'off' : st.sonido; },
    get volumen() { return st.volumen / 100; },
    get tapa() { return st.tapa; },
    reset() { try { localStorage.removeItem(KEY); } catch (e) {} },
  };

  /* ---------- panel ---------- */
  const current = (k) => getComputedStyle(root).getPropertyValue(k).trim();

  $('#pals').innerHTML = Object.entries(PALETTES).map(([name, p]) =>
    `<button type="button" data-pal="${name}"><i style="background:linear-gradient(135deg,${p['--paper']} 0 33%,${p['--red']} 33% 66%,${p['--deep']} 66%)"></i>${name}</button>`
  ).join('');
  const drawSw = () => {
    $('#sws').innerHTML = Object.entries(COLORS).map(([k, label]) =>
      `<label class="sw"><input type="color" data-v="${k}" value="${(current(k) || '#000000').slice(0, 7)}">${label}</label>`
    ).join('');
  };
  drawSw();
  $('#pals').addEventListener('click', (e) => {
    const name = e.target.closest('[data-pal]')?.dataset.pal;
    if (!name) return;
    st.vars = { ...PALETTES[name] };
    apply(); drawSw(); save();
  });
  $('#sws').addEventListener('input', (e) => {
    const k = e.target.dataset.v;
    if (!k) return;
    st.vars[k] = e.target.value;
    root.style.setProperty(k, e.target.value);
  });
  $('#sws').addEventListener('change', save);

  // tipografías
  $('#fonts').innerHTML = Object.entries(FONTS).map(([k, f]) =>
    `<label><span>${f.label}</span><select data-f="${k}">${f.opts.map((o) =>
      `<option${(st.fonts[k] || f.opts[0][0]) === o[0] ? ' selected' : ''}>${o[0]}</option>`).join('')}</select></label>`
  ).join('');
  $('#fonts').addEventListener('change', (e) => {
    const k = e.target.dataset.f;
    if (!k) return;
    st.fonts[k] = e.target.value;
    apply(); save();
  });

  // botones de opción (sonido, cursor)
  function seg(sel, key) {
    const box = $(sel);
    const paint = () => box.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === st[key]));
    paint();
    box.addEventListener('click', (e) => {
      const v = e.target.closest('[data-v]')?.dataset.v;
      if (!v) return;
      st[key] = v;
      if (key === 'cursor') st.off = st.off.filter((x) => x !== 'cursor');
      if (key === 'sonido') st.off = st.off.filter((x) => x !== 'sonido');
      paint(); apply(); save(); drawSlop();
      if (key === 'sonido' && v !== 'off') window.libreta?.pageSound?.();
    });
  }
  seg('#stSonido', 'sonido');
  seg('#stCursor', 'cursor');
  seg('#stForma', 'forma');
  seg('#stFondo', 'fondo');
  seg('#stPager', 'pager');
  $('#stTapa').checked = st.tapa;
  $('#stTapa').addEventListener('change', (e) => { st.tapa = e.target.checked; save(); });
  $('#stVol').value = st.volumen;
  $('#stVol').addEventListener('input', (e) => { st.volumen = +e.target.value; });
  $('#stVol').addEventListener('change', () => { save(); window.libreta?.pageSound?.(); });
  $('#stProbar').addEventListener('click', () => window.libreta?.pageSound?.());

  // revisión de slop
  function drawSlop() {
    $('#slop').innerHTML = SLOP.map(([id, name, why, rec]) => {
      const on = !st.off.includes(id);
      return `<li><label><input type="checkbox" data-slop="${id}"${on ? ' checked' : ''}><b>${name}</b></label><p>${why}</p><p class="rec">Mi recomendación: ${rec}</p></li>`;
    }).join('');
  }
  drawSlop();
  $('#slop').addEventListener('change', (e) => {
    const id = e.target.dataset.slop;
    if (!id) return;
    st.off = e.target.checked ? st.off.filter((x) => x !== id) : [...new Set([...st.off, id])];
    apply(); save();
  });
})();
