/* Título de píxeles: el nombre del encabezado se dibuja con cuadritos que
   respiran con una ola suave y se encienden al pasar el cursor.

   Adaptado del efecto "humandelta <3" de Vault (https://design.how/vault),
   de Arlan Marat, publicado bajo licencia MIT:
   Copyright (c) Arlan Marat. Se permite usar, copiar, modificar y distribuir
   este software, siempre que se incluya este aviso. Se entrega "tal cual",
   sin garantía de ningún tipo.

   Cambios: usa la letra y los colores de la libreta (variables CSS), se
   adapta al tamaño del título y respeta "menos movimiento" y el panel de
   estilo (body.x-pixel lo apaga). */
(() => {
  const h1 = document.querySelector('.toolbar__title h1');
  if (!h1 || !window.CanvasRenderingContext2D) return;

  const TAU = Math.PI * 2;
  const PAD = 14; // margen para que la estela no se corte
  const STEPS = 6;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const smooth = (v, a, b) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hash = (x, y) => { const v = 43758.5453 * Math.sin(127.1 * x + 311.7 * y); return v - Math.floor(v); };
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const canvas = document.createElement('canvas');
  canvas.className = 'px-title';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  h1.appendChild(canvas);

  let W = 0, H = 0, cell = 2, dpr = 1, n = 0, time = 0, raf = 0, visible = true;
  let px, py, spark, seed, lit, phase;
  let rim = null; // borde blanco tipo sticker, dibujado una vez
  let ink = '#1d1d1b', hot = '#d9442e', glow = '29,78,216';
  let pointer = false, rawX = 0, rawY = 0, lx = 0, ly = 0, speed = 0;

  const off = () => document.body.classList.contains('x-pixel');
  const rgb = (c) => {
    const m = getComputedStyle(document.documentElement).getPropertyValue(c).trim();
    const t = document.createElement('span');
    t.style.color = m || '#000';
    document.body.appendChild(t);
    const v = getComputedStyle(t).color.match(/\d+(\.\d+)?/g)?.slice(0, 3).join(',') || '0,0,0';
    t.remove();
    return v;
  };

  function build() {
    const r = h1.getBoundingClientRect();
    if (!r.width) return;
    W = r.width + PAD * 2;
    H = r.height + PAD * 2;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    canvas.width = Math.ceil(W * dpr);
    canvas.height = Math.ceil(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cs = getComputedStyle(h1);
    const size = parseFloat(cs.fontSize);
    cell = Math.max(1.5, size / 19);
    ink = `rgba(${rgb('--ink')},`;
    hot = rgb('--red');
    glow = rgb('--blue');

    // escribe el nombre en un canvas oculto y toma un cuadrito donde hay tinta
    const S = 2; // muestreo a doble resolución para no perder trazos finos
    const tmp = document.createElement('canvas');
    tmp.width = Math.ceil(W * S);
    tmp.height = Math.ceil(H * S);
    const t = tmp.getContext('2d');
    t.scale(S, S);
    t.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    t.textAlign = 'center';
    t.textBaseline = 'middle';
    t.fillStyle = t.strokeStyle = '#000';
    t.lineWidth = size * 0.045; // engrosa un poco las letras a mano
    t.lineJoin = 'round';
    const text = h1.textContent.trim();
    t.fillText(text, W / 2, H / 2 + size * 0.04);
    t.strokeText(text, W / 2, H / 2 + size * 0.04);
    const data = t.getImageData(0, 0, tmp.width, tmp.height).data;

    const X = [], Y = [], SP = [], SE = [], PH = [];
    for (let y = cell / 2; y < H; y += cell) {
      for (let x = cell / 2; x < W; x += cell) {
        const ix = Math.floor(x * S), iy = Math.floor(y * S);
        if (data[(iy * tmp.width + ix) * 4 + 3] / 255 <= 0.45) continue;
        X.push(x); Y.push(y);
        SP.push(hash(x + 7, y - 3) > 0.84 ? 1 : 0);
        SE.push(hash(x * 1.3, y * 0.7));
        PH.push(hash(x * 0.7 + 11, y * 1.9 - 5));
      }
    }
    n = X.length;
    px = new Float32Array(X); py = new Float32Array(Y);
    spark = new Uint8Array(SP); seed = new Float32Array(SE); phase = new Float32Array(PH);
    lit = new Float32Array(n);
    // borde blanco de sticker: cada cuadrito agrandado, con sombra suave
    rim = document.createElement('canvas');
    rim.width = canvas.width; rim.height = canvas.height;
    const rc = rim.getContext('2d');
    rc.setTransform(dpr, 0, 0, dpr, 0, 0);
    const path = new Path2D();
    const big = cell * 2.6;
    for (let i = 0; i < n; i++) path.rect(px[i] - big / 2, py[i] - big / 2, big, big);
    rc.shadowColor = 'rgba(0,0,0,0.35)'; rc.shadowBlur = 6; rc.shadowOffsetY = 2;
    rc.fillStyle = '#f7f4ec';
    rc.fill(path);
    h1.classList.add('px-on');
    if (reduced.matches || off()) still();
  }

  function distSegSq(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay;
    if (!dx && !dy) return (x - ax) ** 2 + (y - ay) ** 2;
    const k = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return (x - (ax + dx * k)) ** 2 + (y - (ay + dy * k)) ** 2;
  }

  function frame(now) {
    ctx.clearRect(0, 0, W, H);
    if (rim) ctx.drawImage(rim, 0, 0, W, H);
    time += 0.02;
    const T = time;
    const ox = lx, oy = ly;
    if (pointer) { lx += (rawX - lx) * 0.5; ly += (rawY - ly) * 0.5; }
    speed = speed * 0.9 + Math.hypot(lx - ox, ly - oy) * 0.1;
    const R = clamp(H * 0.32 + speed * 0.9, H * 0.26, H * 0.6);
    const R2 = (R * 1.5) ** 2;

    const base = new Path2D();
    const steps = Array.from({ length: STEPS }, () => new Path2D());
    const trail = [];
    for (let i = 0; i < n; i++) {
      const x = px[i], y = py[i];
      let hit = 0;
      if (pointer) {
        const d = distSegSq(x, y, ox, oy, lx, ly);
        if (d <= R2) {
          const a = Math.atan2(y - ly, x - lx);
          const edge = R * (1 + 0.3 * Math.sin(3 * a + 1.6 * T) + 0.16 * Math.sin(5 * a - 1.1 * T + 1.3));
          const v = clamp(1 - Math.sqrt(d) / edge, 0, 1);
          hit = v * v * (3 - 2 * v);
        }
      }
      lit[i] += (hit - lit[i]) * (hit > lit[i] ? 0.24 : 0.02); // se enciende rápido, se apaga lento
      const u = x / W, v = y / H;
      const wave = Math.sin((1.6 * u + 0.4 * Math.sin(0.3 * T)) * TAU + 0.8 * T)
        + 0.7 * Math.sin((2.1 * v - 0.9 * u) * TAU - 0.6 * T + 1.7)
        + 0.5 * Math.sin((3.3 * u + 2.7 * v) * TAU + 0.4 * T + 4.2)
        + 0.4 * Math.cos((1.3 * v - 1.1 * Math.sin(0.2 * T)) * TAU - 0.5 * T);
      const e = Math.max(smooth(wave, 0.1, 1.6), lit[i]);
      const rest = 0.72 + 0.12 * (0.5 + 0.5 * Math.sin(phase[i] * TAU + 1.3 * T));
      const s = cell * (rest + (1 - rest) * e);
      base.rect(x - s / 2, y - s / 2, s, s);
      if (e > 0.04) steps[Math.min(STEPS - 1, Math.floor(e * STEPS))].rect(x - s / 2, y - s / 2, s, s);
      if (lit[i] > 0.02) trail.push(i);
    }
    ctx.fillStyle = `${ink}0.9)`;
    ctx.fill(base);
    steps.forEach((p, k) => {
      ctx.fillStyle = `rgba(${hot},${((k + 1) / STEPS).toFixed(3)})`;
      ctx.fill(p);
    });
    for (const i of trail) {
      const l = lit[i], s = cell * (0.85 + 0.2 * l), h = s / 2;
      if (spark[i]) {
        const t2 = now * 0.00025, d = seed[i];
        const f = (0.45 + d) * cell * 0.5;
        const x = px[i] + Math.sin(0.05 * px[i] + 1.3 * t2 + d * TAU) * f;
        const y = py[i] + Math.cos(0.04 * py[i] - 0.9 * t2 + d * TAU) * f;
        ctx.fillStyle = `rgba(${glow},${(0.14 * l).toFixed(3)})`;
        ctx.fillRect(x - s, y - s, s * 2, s * 2);
        ctx.fillStyle = `rgba(${glow},${(0.7 * l).toFixed(3)})`;
        ctx.fillRect(x - h, y - h, s, s);
      } else {
        ctx.fillStyle = `${ink}${(0.9 * l).toFixed(3)})`;
        ctx.fillRect(px[i] - h, py[i] - h, s, s);
      }
    }
    raf = requestAnimationFrame(frame);
  }

  function still() {
    stop();
    ctx.clearRect(0, 0, W, H);
    if (rim) ctx.drawImage(rim, 0, 0, W, H);
    const p = new Path2D();
    const s = cell * 0.78;
    for (let i = 0; i < n; i++) p.rect(px[i] - s / 2, py[i] - s / 2, s, s);
    ctx.fillStyle = `${ink}0.9)`;
    ctx.fill(p);
  }
  function start() { if (!raf && visible && !document.hidden && !reduced.matches && !off()) raf = requestAnimationFrame(frame); }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  function sync() {
    h1.classList.toggle('px-on', !off());
    if (off()) { stop(); return; }
    if (reduced.matches) still(); else start();
  }

  window.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (x >= -40 && y >= -40 && x <= r.width + 40 && y <= r.height + 40) {
      if (!pointer) { pointer = true; lx = x; ly = y; speed = 0; }
      rawX = x; rawY = y;
    } else pointer = false;
  }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer = false; });
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener?.('change', sync);
  new IntersectionObserver((es) => { visible = es.some((x) => x.isIntersecting); visible ? sync() : stop(); }).observe(h1);

  // se vuelve a dibujar si cambia la letra, el color o el tamaño
  let tm = 0;
  const rebuild = () => { clearTimeout(tm); tm = setTimeout(() => { build(); sync(); }, 120); };
  new ResizeObserver(rebuild).observe(h1);
  new MutationObserver(rebuild).observe(document.documentElement, { attributes: true, attributeFilter: ['style'] });
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  (document.fonts?.ready || Promise.resolve()).then(() => { build(); sync(); });
  document.fonts?.addEventListener?.('loadingdone', rebuild);
})();
