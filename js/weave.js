/* Webt jedes Bild als Fischgrat: Schuss und Zettel werden als zwei kleine Bilder
   gezeichnet (1 Pixel = 1 Fadenkreuzung) und nach der Köperbindung gemischt. */
window.Weave = (() => {
  const SOFT = .5; // Stärke von Licht und Schatten
  const K = 9; // Breite eines Grats in Fäden
  const warpUp = (i, j) => {
    const k = i % (2 * K), d = k < K ? k : 2 * K - 1 - k;
    return (d + j) % 4 < 2;
  };
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const tiles = {};
  function relief(p) { // Licht und Schatten der einzelnen Fäden, als Kachel
    if (tiles[p]) return tiles[p];
    const c = canvas(2 * K * p, 4 * p), g = c.getContext('2d'), e = Math.max(1, p / 5);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2 * K; i++) {
      const x = i * p, y = j * p, up = warpUp(i, j);
      const dark = a => (g.fillStyle = `rgba(30,24,16,${a * SOFT})`), light = a => (g.fillStyle = `rgba(255,255,255,${a * SOFT})`);
      if (up) {
        light(.2); g.fillRect(x + e, y, e, p);
        dark(.26); g.fillRect(x + p - e, y, e, p);
        dark(.1); g.fillRect(x + p - 2 * e, y, e, p);
        if (!warpUp(i, (j + 3) % 4)) { dark(.24); g.fillRect(x, y, p, e); }
      } else {
        light(.17); g.fillRect(x, y + e, p, e);
        dark(.28); g.fillRect(x, y + p - e, p, e);
        dark(.1); g.fillRect(x, y + p - 2 * e, p, e);
        if (warpUp((i + 1) % (2 * K), j)) { dark(.2); g.fillRect(x + p - e, y, e, p); }
      }
    }
    return (tiles[p] = c);
  }

  /* scene(ctx, w, h, thread) zeichnet das Motiv; thread 0 = Schuss, 1 = Zettel */
  function cloth(cols, rows, p, scene) {
    const layers = [0, 1].map(t => {
      const g = canvas(cols, rows).getContext('2d', { willReadFrequently: true });
      scene(g, cols, rows, t);
      return g.getImageData(0, 0, cols, rows).data;
    });
    const small = canvas(cols, rows), sg = small.getContext('2d'), img = sg.createImageData(cols, rows);
    const r = rng(41), rowTone = Array.from({ length: rows }, () => (r() - .5) * 5);
    for (let j = 0, n = 0; j < rows; j++) for (let i = 0; i < cols; i++, n += 4) {
      const up = warpUp(i, j), src = layers[up ? 1 : 0];
      const v = (r() - .5) * 7 + (up ? 0 : rowTone[j]);
      img.data[n] = src[n] + v; img.data[n + 1] = src[n + 1] + v; img.data[n + 2] = src[n + 2] + v; img.data[n + 3] = 255;
    }
    sg.putImageData(img, 0, 0);
    const out = canvas(cols * p, rows * p), g = out.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(small, 0, 0, out.width, out.height);
    g.fillStyle = g.createPattern(relief(p), 'repeat');
    g.fillRect(0, 0, out.width, out.height);
    return out;
  }

  function warpOnly(cols, rows, p, scene) { // der leere Webstuhl vor dem ersten Schuss
    const s = canvas(cols, rows); scene(s.getContext('2d'), cols, rows, 1);
    const out = canvas(cols * p, rows * p), g = out.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(s, 0, 0, out.width, out.height);
    g.fillStyle = 'rgba(30,24,16,.1)';
    for (let i = 0; i < cols; i++) g.fillRect(i * p + p - Math.max(1, p / 3), 0, Math.max(1, p / 3), out.height);
    return out;
  }

  function paint(el, scene, { cell = 4, animate = false, fresh = false } = {}) {
    cancelAnimationFrame(el._raf);
    const dpr = Math.min(window.devicePixelRatio || 1, 2), p = Math.round(cell * dpr);
    const cols = Math.ceil(el.clientWidth * dpr / p), rows = Math.ceil(el.clientHeight * dpr / p);
    if (!cols || !rows) return;
    const g = el.getContext('2d'), W = cols * p, H = rows * p;
    const c = cloth(cols, rows, p, scene);
    if (el.width !== W || el.height !== H) { el.width = W; el.height = H; }
    if (!animate) return void g.drawImage(c, 0, 0);
    if (fresh) g.drawImage(warpOnly(cols, rows, p, scene), 0, 0);
    let t0, done = H;
    const step = t => {
      t0 ??= t;
      const q = Math.min(1, (t - t0) / (fresh ? 2600 : 1500)), e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
      const y = Math.round(H * (1 - e) / p) * p;
      if (y < done) { g.drawImage(c, 0, y, W, done - y, 0, y, W, done - y); done = y; }
      if (q < 1) {
        const pick = ((t - t0) / 260) % 2, x = W * (pick < 1 ? pick : 2 - pick);
        // das Schiffchen läuft eine Reihe voraus und wird vom nächsten Streifen überwoben
        g.fillStyle = '#F8F7F3'; g.fillRect(0, y - p, x, p);
        el._raf = requestAnimationFrame(step);
      } else g.drawImage(c, 0, 0);
    };
    el._raf = requestAnimationFrame(step);
  }
  return { paint, rng };
})();
