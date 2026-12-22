{
  const SHOP = 'https://tennatweed.ch';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const chf = r => `CHF ${(r / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '’')}`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CLOTHS = window.TT_CLOTHS, items = window.TT_PRODUCTS;
  const clothOf = n => CLOTHS.find(c => c.name === n);
  const img = f => `assets/produkte/${f}`;
  const CROSS = '<button class="x" data-close aria-label="Schliessen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18"/></svg></button>';
  const dot = c => `<span class="dot" style="--a:${c.warp};--b:${c.weft}"></span>`;
  const sellable = p => p.variants.some(v => v.stock);
  items.forEach((p, i) => { p.key = i; });

  // Reihenfolge: Kategorien abwechseln, damit nicht zwölf Taschen nacheinander kommen
  const order = (() => {
    const by = {}; items.forEach(p => (by[p.cat] ??= []).push(p));
    const lanes = ['taschen', 'huete', 'guertel', 'wohnen', 'taschen', 'kleines', 'stoff'].map(k => by[k]).filter(Boolean), out = [];
    // innerhalb der Taschen: Modelle mischen
    by.taschen?.sort((a, b) => rank(a) - rank(b));
    while (lanes.some(l => l.length)) lanes.forEach(l => l.length && out.push(l.shift()));
    return [...out.filter(sellable), ...out.filter(p => !sellable(p))];
    function rank(p) { const same = items.filter(x => x.name === p.name); return same.indexOf(p) * 10 + 'SBH'.indexOf(p.name[0]); }
  })();

  /* ---------- Stoffe ---------- */
  let cloth = clothOf('Winterwald');
  const valley = $('#valley'), wish = $('#wishCloth');
  const cell = () => (innerWidth < 640 ? 3 : 4);
  const countIn = name => items.filter(p => p.color === name && sellable(p)).length;

  function note() {
    const n = countIn(cloth.name);
    $('#clothNote').innerHTML = `<strong>${esc(cloth.name)}</strong><span>${esc(cloth.plant)}</span>${n ? `<button>${n === 1 ? 'Ein Stück' : n + ' Stücke'} ansehen</button>` : ''}`;
  }
  $('#clothNote').onclick = e => {
    if (e.target.tagName !== 'BUTTON') return;
    state.color = cloth.name; state.cat = 'alle'; render(); $('#laden').scrollIntoView();
  };
  $('#bolts').innerHTML = CLOTHS.map(c => `<button aria-label="${esc(c.name)}" title="${esc(c.name)}" aria-pressed="${c === cloth}"><canvas></canvas></button>`).join('');
  $('#bolts').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    pickCloth(CLOTHS[[...b.parentNode.children].indexOf(b)]);
  };
  function pickCloth(c) {
    if (c === cloth) return;
    cloth = c; note();
    [...$('#bolts').children].forEach((b, i) => b.setAttribute('aria-pressed', CLOTHS[i] === c));
    Weave.paint(valley, TT_valley(c), { cell: cell(), animate: !calm });
    Weave.paint(wish, TT_plain(c), { cell: 6 });
  }
  function drawAll(fresh) {
    Weave.paint(valley, TT_valley(cloth), { cell: cell(), animate: fresh && !calm, fresh });
    Weave.paint(wish, TT_plain(cloth), { cell: 6 });
    if (fresh) document.querySelectorAll('#bolts canvas').forEach((c, i) => Weave.paint(c, TT_plain(CLOTHS[i]), { cell: 4 }));
  }
  let lastW = innerWidth, lastH = innerHeight, timer;
  addEventListener('resize', () => {
    // die Adressleiste auf dem Handy soll das Tal nicht neu weben
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 140) return;
    clearTimeout(timer); timer = setTimeout(() => { lastW = innerWidth; lastH = innerHeight; drawAll(false); }, 150);
  });

  /* ---------- Laden ---------- */
  const CATS = { alle: 'Alles', taschen: 'Taschen', guertel: 'Gurte', huete: 'Hüte und Stirnband', wohnen: 'Wohnen', kleines: 'Kleines', stoff: 'Garn und Stoff' };
  const FIRST = 10;
  const state = { cat: 'alle', color: null, all: false };
  $('#cats').innerHTML = Object.entries(CATS).map(([k, l]) => `<button data-cat="${k}">${l}</button>`).join('');
  $('#dots').innerHTML = CLOTHS.map(c => `<button data-color="${esc(c.name)}" aria-label="${esc(c.name)}" title="${esc(c.name)}">${dot(c)}</button>`).join('');

  const priceOf = p => {
    const v = p.variants.find(v => v.price > 0);
    return v ? chf(v.price) : 'Preis auf Anfrage';
  };
  const tag = p => !sellable(p) ? 'Zurzeit ausverkauft' : p.variants.every(v => v.max === 1) ? (p.variants.length > 1 ? 'Je 1 Stück an Lager' : '1 Stück an Lager') : '';
  function subline(p) {
    if (p.color) { const c = clothOf(p.color); return `<p class="sub">${c ? dot(c) : ''}${esc(p.color)}</p>`; }
    return '';
  }
  function action(p) {
    const v = p.variants.filter(v => v.buy && v.stock);
    if (!v.length) return `<button data-open="${p.key}">Ansehen</button>`;
    if (p.variants.length > 1) return `<button data-open="${p.key}">Grösse wählen</button>`;
    return `<button data-add="${v[0].id}" aria-label="${esc(p.name)} ${esc(p.color)} in den Warenkorb">In den Warenkorb</button>`;
  }
  const card = p => `<li><button class="pic" data-open="${p.key}" aria-label="${esc(p.name)} ${esc(p.color)} ansehen">
      ${p.images.slice(0, 2).map(f => `<img src="${img(f)}" alt="" loading="lazy">`).join('')}${tag(p) ? `<span class="tag">${tag(p)}</span>` : ''}</button>
      <h3><button data-open="${p.key}">${esc(p.name)}</button></h3>${subline(p)}
      <div class="buy"><span class="price">${priceOf(p)}</span>${action(p)}</div></li>`;

  function render() {
    const list = order.filter(p => (state.cat === 'alle' || p.cat === state.cat) && (!state.color || p.color === state.color));
    const plain = state.cat === 'alle' && !state.color, short = plain && !state.all;
    const html = (short ? list.slice(0, FIRST) : list).map(card);
    const star = items.find(p => p.name.startsWith('Shopper') && p.color === 'Novemberwald');
    if (plain && star) html.splice(5, 0, `<li class="wide"><button data-open="${star.key}"><img src="assets/img/w262.webp" alt="Ein Schaf beschnuppert den Shopper Wali" loading="lazy"><span>Die Lieferantin prüft den Shopper „Wali“</span></button></li>`);
    $('#grid').innerHTML = html.join('');
    document.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
    document.querySelectorAll('[data-color]').forEach(b => b.setAttribute('aria-pressed', b.dataset.color === state.color));
    const what = [state.cat !== 'alle' && CATS[state.cat], state.color].filter(Boolean).join(' in ');
    $('#result').innerHTML = plain ? '' : list.length
      ? `${list.length === 1 ? 'Ein Stück' : list.length + ' Stücke'}: ${esc(what)}<button data-reset>Alles zeigen</button>`
      : `${esc(what)} ist gerade nicht an Lager.<button data-reset>Alles zeigen</button>`;
    $('#more').hidden = !short || list.length <= FIRST;
    $('#more').textContent = `Alle ${list.length} Stücke zeigen`;
  }
  $('#laden').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.cat) { state.cat = d.cat; render(); }
    else if (d.color) { state.color = state.color === d.color ? null : d.color; if (state.color) pickCloth(clothOf(d.color)); render(); }
    else if ('reset' in d) { state.cat = 'alle'; state.color = null; render(); }
    else if (b.id === 'more') { state.all = true; render(); $('#grid').children[FIRST + 1]?.querySelector('button').focus({ preventScroll: true }); }
    else if (d.open) openProduct(items[d.open]);
    else if (d.add) add(+d.add);
  };

  /* ---------- Produkt ---------- */
  const pd = $('#product'), cartEl = $('#cart');
  const paras = t => t.split('\n').map(l => `<p>${esc(l)}</p>`).join('');
  const lock = () => document.body.classList.toggle('locked', pd.open || cartEl.open);
  for (const d of [pd, cartEl]) {
    d.addEventListener('close', lock);
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  }
  function openProduct(p) {
    const [lead, ...rest] = p.text.length && !p.text[0][0] ? p.text : [['', p.short], ...p.text];
    const fieldAt = rest.findIndex(([, b]) => b.includes('Flurnamen'));
    const field = fieldAt >= 0 ? rest.splice(fieldAt, 1)[0] : null;
    const open = p.variants.filter(v => v.buy && v.stock), inquiry = p.variants.every(v => !v.buy);
    const btn = open.length ? '<button class="btn" id="pAdd">In den Warenkorb</button>'
      : inquiry ? (/Muntagnina/.test(p.name) ? `<a class="btn" href="${esc(p.url)}">Zur Bestellung</a>` : `<a class="btn" href="mailto:silvie@tennatweed.ch?subject=${encodeURIComponent(p.name)}">Anfrage schicken</a>`)
      : '<button class="btn" disabled>Zurzeit ausverkauft</button>';
    pd.innerHTML = `${CROSS}<div class="pd"><div class="gal"><img id="pMain" src="${img(p.images[0])}" alt="${esc(p.name)} ${esc(p.color)}">
      ${p.images.length > 1 ? `<div class="thumbs">${p.images.map((f, i) => `<button data-img="${f}" aria-label="Bild ${i + 1}" aria-pressed="${!i}"><img src="${img(f)}" alt=""></button>`).join('')}</div>` : ''}</div>
      <div class="info"><h2 id="pName">${esc(p.name)}</h2>${subline(p)}<span class="price">${priceOf(p)}</span>
      ${p.variants.length > 1 ? `<fieldset class="sizes"><legend>Länge</legend>${p.variants.map(v => `<label><input type="radio" name="size" id="s${v.id}" value="${v.id}" ${v === open[0] ? 'checked' : ''} ${v.buy && v.stock ? '' : 'disabled'}><span>${esc(v.size.replace('cm', ' cm'))}</span></label>`).join('')}</fieldset>`
        : p.variants[0].size ? `<p class="hint" style="margin:-8px 0 16px">Länge ${esc(p.variants[0].size.replace('cm', ' cm'))}</p>` : ''}
      ${btn}<p class="hint" id="pHint">${sellable(p) && !inquiry ? tag(p) : ''}</p>
      <div class="lead">${paras(lead[1])}</div>
      ${field ? `<div class="field"><h3>${esc(field[0])}</h3>${paras(field[1].replace(/^Alle unsere Produkte.*?Schafweiden\.\s*/s, ''))}</div>` : ''}
      ${rest.map(([t, b], i) => `<details ${i < 1 ? 'open' : ''}><summary>${esc(t || 'Details')}</summary>${paras(b)}</details>`).join('')}</div></div>`;
    const go = $('#pAdd');
    if (go) go.onclick = () => add(+(pd.querySelector('[name=size]:checked')?.value ?? open[0].id));
    pd.querySelector('.thumbs')?.addEventListener('click', e => {
      const b = e.target.closest('[data-img]'); if (!b) return;
      $('#pMain').src = img(b.dataset.img);
      pd.querySelectorAll('[data-img]').forEach(x => x.setAttribute('aria-pressed', x === b));
    });
    pd.showModal(); pd.scrollTop = 0; lock();
  }

  /* ---------- Warenkorb ---------- */
  const KEY = 'tt-warenkorb';
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* privater Modus */ }
  const find = id => { for (const p of items) { const v = p.variants.find(v => v.id === +id); if (v) return { p, v }; } };
  function tidy() {
    for (const id in cart) {
      const f = find(id);
      if (!f || !f.v.buy || !f.v.stock || !(cart[id] > 0)) delete cart[id]; else cart[id] = Math.min(cart[id], f.v.max);
    }
  }
  function save() {
    tidy();
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* privater Modus */ }
    const n = Object.values(cart).reduce((a, b) => a + b, 0);
    $('#count').textContent = n; $('#count').hidden = !n;
    $('#openCart').setAttribute('aria-label', `Warenkorb, ${n} Stück`);
    drawCart();
  }
  function add(id) {
    const { v } = find(id), had = cart[id] || 0;
    cart[id] = Math.min(had + 1, v.max); save();
    if (pd.open) pd.close();
    openCart(had >= v.max ? 'Mehr ist davon im Moment nicht an Lager.' : '');
  }
  function openCart(msg = '') { drawCart(msg); if (!cartEl.open) cartEl.showModal(); lock(); }
  function drawCart(msg = '') {
    const rows = Object.entries(cart).map(([id, q]) => ({ id, q, ...find(id) }));
    const total = rows.reduce((s, r) => s + r.q * r.v.price, 0);
    cartEl.innerHTML = `${CROSS}<h2 id="cartTitle">Warenkorb</h2>` + (rows.length ? `<ul>${rows.map(({ id, q, p, v }) => `<li>
        <img src="${img(p.images[0])}" alt=""><div><h3>${esc(p.name)}</h3><small>${esc([p.color, v.size?.replace('cm', ' cm')].filter(Boolean).join(', '))}</small></div><b>${chf(v.price * q)}</b>
        <div class="qty"><button data-q="-1" data-id="${id}" aria-label="Eins weniger" ${q <= 1 ? 'disabled' : ''}>−</button><output>${q}</output><button data-q="1" data-id="${id}" aria-label="Eins mehr" ${q >= v.max ? 'disabled' : ''}>+</button><button class="rm" data-q="0" data-id="${id}">Entfernen</button></div></li>`).join('')}</ul>
      <div class="sum"><p role="status">${esc(msg)}</p><dl><dt>Total</dt><dd>${chf(total)}</dd></dl>
        <p>Versand kommt an der Kasse dazu. Abholen in Tenna ist kostenlos. Kopfgrösse oder Gurtlänge schreibst du dort in die Bestellnotiz.</p>
        <a class="btn" id="checkout" href="${SHOP}/checkout-link/?products=${rows.map(r => `${r.id}:${r.q}`).join(',')}" ${window.top !== window ? 'target="_blank" rel="noopener"' : ''}>Zur Kasse</a></div>`
      : `<div class="empty"><p>Noch nichts drin.</p><button class="btn" data-close data-shop>Im Laden stöbern</button></div>`);
  }
  cartEl.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if ('shop' in b.dataset) return void $('#laden').scrollIntoView();
    if (!b.dataset.id) return;
    const { id, q } = b.dataset;
    cart[id] = +q ? cart[id] + +q : 0; save();
    (cartEl.querySelector(`[data-id="${id}"][data-q="${q}"]:not([disabled])`) || cartEl.querySelector('.x')).focus();
  });
  $('#openCart').onclick = () => openCart();

  /* Auf tennatweed.ch selbst: Preis und Bestand direkt aus WooCommerce nachführen */
  if (/(^|\.)tennatweed\.ch$/.test(location.hostname)) fetch('/wp-json/wc/store/v1/products?per_page=100')
    .then(r => r.ok ? r.json() : Promise.reject(r.status)).then(live => {
      const m = new Map(live.map(p => [p.id, p]));
      items.forEach(p => p.variants.forEach(v => {
        const l = m.get(v.id);
        if (!l) { v.stock = false; return; }
        v.price = +l.prices.price; v.stock = l.is_in_stock; v.max = Math.min(l.add_to_cart.maximum, 20);
      }));
      note(); render(); save();
    }).catch(() => { /* gespeicherter Stand bleibt */ });

  /* ---------- Start ---------- */
  const solid = () => $('#top').classList.toggle('solid', scrollY > $('.hero').offsetHeight - 190);
  addEventListener('scroll', solid, { passive: true });
  note(); render(); save(); solid(); drawAll(true);
}
