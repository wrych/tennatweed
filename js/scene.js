/* Das Motiv im Kopfbereich: ein Berg mit zwei Spitzen, ein Hang, ein Schaf */
{
  const SHEEP = new Path2D('M605.06 416.21l-24.61-20.36c-1.12-.93-2.38-1.57-3.7-1.95-.8-.39-1.69-.61-2.63-.61h-39.79c-3.35 0-6.1 2.74-6.1 6.1v.65c0 3.35 2.74 6.1 6.1 6.1h12.82l-22.29 19.06h-104.3c-16.9 0-30.72 13.83-30.72 30.72v32.28l8.31-5.63c0 1.11.02 2.22.06 3.31l-.24 22.11-13.83 12.43-.16 43.5h9.48l5.75-34.18 27.56-15.64c23.54.91 68.37.89 84.78.86l13.66 48.91h9.5l-4.14-49.68c11.18-.89 18.7-13.29 24.2-26.7l18.3-43.29-13.73-6.34-.04-3.08h39.82c1.44 0 2.77-.51 3.82-1.35 1.3-.62 2.5-1.52 3.48-2.7 3.62-4.37 3.01-10.91-1.36-14.52zM495.51 564.06l13.22-41.43-17.58-.09-4.9 41.52zM428.77 563.54l-16.97-31.47 12.89-7.46 14.2 38.93z');

  // t: 0 = Schuss, 1 = Zettel
  window.TT_valley = (g, w, h, t) => {
    const fill = (weft, warp) => (g.fillStyle = t ? warp : weft);
    const poly = pts => { g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.fill(); };
    const narrow = w < h * 1.05;
    fill('#C2906A', '#C99A75'); g.fillRect(0, 0, w, h);

    const S = h * (narrow ? .5 : .8), px = w * (narrow ? .8 : .73), py = h * (narrow ? .54 : .24);
    const M = (x, y) => [px + x * S, py + y * S];
    // die zwei Spitzen aus dem Logo
    if (!narrow) { fill('#DCCDBA', '#E6DACA'); poly([M(-.5, .5), M(.1, 1.5), M(-1.1, 1.5)]); }
    fill('#F1EBE0', '#FAF8F3'); poly([M(0, 0), M(.78, 1.3), M(-.78, 1.3)]);
    fill('#DCCDBA', '#E6DACA'); poly([M(0, 0), M(.78, 1.3), M(.12, 1.3), M(.17, .62), M(.03, .34)]);

    const hill = x => h * (.93 - (narrow ? .1 : .17) * (x / w) ** 1.4);
    fill('#4A3D30', '#574939');
    g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x++) g.lineTo(x, hill(x)); g.lineTo(w, h); g.fill();

    const s = (narrow ? w * .2 : h * .15) / 236, x = w * (narrow ? .2 : .29);
    g.save(); g.translate(x, hill(x) + 1); g.rotate(narrow ? -.08 : -.1); g.scale(s, s); g.translate(-490, -564);
    fill('#F8F7F3', '#FFFFFF'); g.fill(SHEEP); g.restore();
  };
}
