/* Die Stoffe und das Safiental als Webmotiv */
window.TT_CLOTHS = [
  // warp = Zettel, weft = Schuss, plant = Herkunft der Farbe laut Produktbeschrieb
  { name: 'Eingeschneit', warp: '#F6F2E8', weft: '#DDD4C2', deep: '#8F8371', plant: 'Ungefärbt, rohweisse Wolle vom Spiegelschaf' },
  { name: 'Nebel', warp: '#EFEADF', weft: '#A5A297', deep: '#62615C', plant: 'Mit Lärchennadeln gefärbt' },
  { name: 'Winterwald', warp: '#F1ECE1', weft: '#5E5145', deep: '#362B20', plant: 'Ungefärbt, Spiegelschaf und Engadiner Schaf' },
  { name: 'Wintertannenwald', warp: '#ECE7DA', weft: '#767862', deep: '#3D4032', plant: 'Mit Lärchennadeln gefärbt' },
  { name: 'Frühlingsschnee', warp: '#F1EEDF', weft: '#A3B073', deep: '#5D6B39', plant: 'Mit Besenheide gefärbt' },
  { name: 'Sommerwald', warp: '#85765F', weft: '#8D9651', deep: '#474E24', plant: 'Besenheide auf naturbrauner Engadiner Wolle' },
  { name: 'Sommertannenwald', warp: '#75675A', weft: '#7B8447', deep: '#39401F', plant: 'Besenheide auf naturbrauner Engadiner Wolle' },
  { name: 'Herbstfreude', warp: '#D3C36B', weft: '#949358', deep: '#5C5A2C', plant: 'Mit Besenheide und Lärchennadeln gefärbt' },
  { name: 'Verschneite Herbstlärchen', warp: '#F4F0DE', weft: '#DCC73F', deep: '#8A7420', plant: 'Mit Besenheide gefärbt' },
  { name: 'Novemberwald', warp: '#ECEAE0', weft: '#94A29B', deep: '#4C5852', plant: 'Mit Besenheide gefärbt' },
];
{
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // Schaf aus dem Logo
  const SHEEP = new Path2D('M605.06 416.21l-24.61-20.36c-1.12-.93-2.38-1.57-3.7-1.95-.8-.39-1.69-.61-2.63-.61h-39.79c-3.35 0-6.1 2.74-6.1 6.1v.65c0 3.35 2.74 6.1 6.1 6.1h12.82l-22.29 19.06h-104.3c-16.9 0-30.72 13.83-30.72 30.72v32.28l8.31-5.63c0 1.11.02 2.22.06 3.31l-.24 22.11-13.83 12.43-.16 43.5h9.48l5.75-34.18 27.56-15.64c23.54.91 68.37.89 84.78.86l13.66 48.91h9.5l-4.14-49.68c11.18-.89 18.7-13.29 24.2-26.7l18.3-43.29-13.73-6.34-.04-3.08h39.82c1.44 0 2.77-.51 3.82-1.35 1.3-.62 2.5-1.52 3.48-2.7 3.62-4.37 3.01-10.91-1.36-14.52zM495.51 564.06l13.22-41.43-17.58-.09-4.9 41.52zM428.77 563.54l-16.97-31.47 12.89-7.46 14.2 38.93z');

  window.TT_plain = c => (g, w, h, t) => { g.fillStyle = t ? c.warp : c.weft; g.fillRect(0, 0, w, h); };

  window.TT_valley = c => (g, w, h, t) => {
    const r = Weave.rng(7), S = Math.max(w * .62, h * .9), pick = (weft, warp) => (t ? warp : weft);
    const fill = (weft, warp) => (g.fillStyle = pick(weft, warp));
    const poly = pts => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
    const narrow = w < h * 1.05;

    const sky = g.createLinearGradient(0, 0, 0, h * .7);
    sky.addColorStop(0, pick('#B9835A', '#C8976F')); sky.addColorStop(1, pick('#E2BC98', '#EFD3B6'));
    g.fillStyle = sky; g.fillRect(0, 0, w, h);

    const px = w * (narrow ? .66 : .7), py = h * (narrow ? .42 : .2); // Gipfel
    fill('#FA6048', '#FF7F63'); g.beginPath(); narrow ? g.arc(px + S * .14, py + S * .03, S * .08, 0, 7) : g.arc(px - S * .235, py + S * .17, S * .085, 0, 7); g.fill();

    // ferne Kette
    fill('#B79A80', '#CBB096');
    const far = [[0, h]]; for (let i = 0; i <= 14; i++) far.push([w * i / 14, h * (.53 + .055 * Math.sin(i * 1.7) + .03 * (i % 2) + r() * .03)]);
    poly([...far, [w, h]]);

    // Hauptberg: Lichtseite links, Schattenseite rechts
    const M = (x, y) => [px + x * S, py + y * S];
    fill('#EDE6DA', '#FBF9F4');
    poly([M(-.62, .62), M(-.4, .33), M(-.33, .35), M(-.18, .15), M(-.13, .16), M(0, 0), M(.09, .1), M(.15, .1), M(.27, .27), M(.35, .28), M(.62, .62), M(.62, 1.3), M(-.62, 1.3)]);
    fill('#A1907D', '#C3B3A0');
    poly([M(0, 0), M(.09, .1), M(.15, .1), M(.27, .27), M(.35, .28), M(.62, .62), M(.62, 1.3), M(.02, 1.3), M(.13, .42), M(.05, .33), M(.07, .21), M(-.01, .13)]);
    fill('#7F7163', '#A1907D');
    poly([M(-.4, .33), M(-.33, .35), M(-.3, .45), M(-.36, .5), M(-.33, 1.3), M(-.62, 1.3), M(-.62, .62)]);
    poly([M(-.13, .16), M(-.1, .27), M(-.16, .36), M(-.1, .48), M(-.14, 1.3), M(-.24, 1.3), M(-.22, .42), M(-.25, .33), M(-.17, .24)]);

    // Tannenreihen
    const fir = (x, base, H) => {
      const b = H * .2;
      for (let k = 0; k < 4; k++) { const y = base - H + k * H * .2, s = b * (.42 + k * .2); poly([[x, y - H * .02], [x + s, y + H * .36], [x - s, y + H * .36]]); }
    };
    const ridge = (y0, y1, size, gap) => {
      const at = x => h * (y0 + (y1 - y0) * (x / w)) + Math.sin(x / w * 9) * h * .012;
      g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, at(x)); g.lineTo(w, h); g.fill();
      for (let x = -gap; x < w + gap; x += gap * (.65 + r() * .7)) fir(x, at(x) + size * .2, size * (.65 + r() * .6));
    };
    const haze = mix(c.deep, '#B79A80', .5);
    fill(haze, mix(haze, c.warp, .25)); ridge(.77, .54, h * .075, h * .03);
    const mid = mix(c.deep, c.weft, .4);
    fill(mid, mix(mid, c.warp, .22)); ridge(.82, .63, h * .14, h * .055);
    fill(c.deep, mix(c.deep, '#1E1810', .25)); ridge(.87, .75, h * .19, h * .085);

    // Weide
    const hill = x => h * ((narrow ? .85 : .93) - (narrow ? .1 : .17) * (x / w) ** 1.25 - .02 * Math.sin(x / w * 5));
    fill(c.weft, c.warp); g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 2) g.lineTo(x, hill(x)); g.lineTo(w, h); g.fill();

    // Schafe ziehen den Hang hinauf
    const flock = narrow ? [[.3, .2], [.56, .24], [.84, .19]] : [[.485, .07], [.545, .085], [.625, .115], [.73, .1], [.815, .085]];
    for (const [fx, fw] of flock) {
      const s = fw * w / 236, x = fx * w, y = hill(x) + 2;
      for (const [d, a, b] of [[Math.max(1.2, 5 * s), '#1E1810', '#362B20'], [0, '#F8F7F3', '#FFFFFF']]) {
        g.save(); g.translate(x + d, y + d * .4); g.rotate(-.12); g.scale(s, s); g.translate(-490, -564); fill(a, b); g.fill(SHEEP); g.restore();
      }
    }
    // Rahmentanne vorne
    fill('#1E1810', '#3A3024');
    if (!narrow) { fir(w * .985, h * 1.1, h * .72); fir(w * .925, h * 1.12, h * .5); }
  };
}
