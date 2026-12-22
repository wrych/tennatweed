{
  const SHOP = 'https://tennatweed.ch';
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const chf = r => `CHF ${(r / 100).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, '’')}`;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = window.TT_PRODUCTS;
  const img = f => `assets/produkte/${f}`;
  const CROSS = '<button class="x" data-close aria-label="Schliessen"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2l16 16M18 2L2 18"/></svg></button>';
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

  /* ---------- Webbild ---------- */
  const draw = fresh => Weave.paint($('#valley'), TT_valley, { cell: 3, animate: fresh && !calm, fresh });
  let lastW = innerWidth, lastH = innerHeight, timer;
  addEventListener('resize', () => {
    // die Adressleiste auf dem Handy soll das Bild nicht neu weben
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 140) return;
    clearTimeout(timer); timer = setTimeout(() => { lastW = innerWidth; lastH = innerHeight; draw(false); }, 150);
  });

  /* ---------- Laden ---------- */
  const CATS = { alle: 'Alles', taschen: 'Taschen', guertel: 'Gurte', huete: 'Hüte', wohnen: 'Wohnen', kleines: 'Kleines', stoff: 'Garn und Stoff' };
  const FIRST = 6;
  const state = { cat: 'alle', color: '', all: false };
  const colors = [...new Set(items.map(p => p.color).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
  $('#cats').innerHTML = Object.entries(CATS).map(([k, l]) => `<button data-cat="${k}">${l}</button>`).join('');
  $('#color').innerHTML = '<option value="">alle</option>' + colors.map(c => `<option>${esc(c)}</option>`).join('');

  const priceOf = p => {
    const v = p.variants.find(v => v.price > 0);
    return v ? chf(v.price) : 'auf Anfrage';
  };
  const stockNote = p => p.variants.every(v => v.max === 1) ? (p.variants.length > 1 ? 'Je 1 Stück an Lager' : '1 Stück an Lager') : '';
  const card = p => `<li><button data-open="${p.key}"><span class="pic"><img src="${img(p.images[0])}" alt="" loading="lazy"></span>
      <h3>${esc(p.name)}</h3><span class="meta"><span>${sellable(p) ? priceOf(p) : 'ausverkauft'}</span><span>${esc(p.color)}</span></span></button></li>`;

  function render() {
    const list = order.filter(p => (state.cat === 'alle' || p.cat === state.cat) && (!state.color || p.color === state.color));
    const short = state.cat === 'alle' && !state.color && !state.all;
    $('#grid').innerHTML = (short ? list.slice(0, FIRST) : list).map(card).join('');
    document.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', b.dataset.cat === state.cat));
    $('#color').value = state.color;
    $('#result').textContent = `${list.length} Stücke`;
    $('#more').hidden = !short && list.length > 0;
    $('#more').textContent = list.length ? `Alle ${list.length} Stücke zeigen` : 'Gerade nichts an Lager. Alles zeigen';
  }
  $('#color').onchange = e => { state.color = e.target.value; render(); };
  $('#laden').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cat) { state.cat = b.dataset.cat; render(); }
    else if (b.dataset.open) openProduct(items[b.dataset.open]);
    else if (b.id === 'more') {
      const empty = !$('#grid').children.length;
      if (empty) { state.cat = 'alle'; state.color = ''; } else state.all = true;
      render(); $('#grid').children[empty ? 0 : FIRST]?.querySelector('button').focus({ preventScroll: true });
    }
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
      ${p.images.length > 1 ? `<div class="thumbs">${p.images.map((f, i) => `<button data-img="${f}" aria-label="Bild ${i + 1}" aria-pressed="${!i}"></button>`).join('')}</div>` : ''}</div>
      <div class="info"><h2 id="pName">${esc(p.name)}</h2><p class="price">${esc([p.color, priceOf(p)].filter(Boolean).join(', '))}</p>
      ${p.variants.length > 1 ? `<fieldset class="sizes"><legend>Länge</legend>${p.variants.map(v => `<label><input type="radio" name="size" id="s${v.id}" value="${v.id}" ${v === open[0] ? 'checked' : ''} ${v.buy && v.stock ? '' : 'disabled'}><span>${esc(v.size.replace('cm', ' cm'))}</span></label>`).join('')}</fieldset>`
        : p.variants[0].size ? `<p class="hint" style="margin:0 0 16px">Länge ${esc(p.variants[0].size.replace('cm', ' cm'))}</p>` : ''}
      ${btn}<p class="hint" id="pHint">${sellable(p) && !inquiry ? stockNote(p) : ''}</p>
      <div class="lead">${paras(lead[1])}</div>
      ${field ? `<details><summary>Der Name ${esc(field[0])}</summary>${paras(field[1].replace(/^Alle unsere Produkte.*?Schafweiden\.\s*/s, ''))}</details>` : ''}
      ${rest.map(([t, b]) => `<details><summary>${esc(t || 'Details')}</summary>${paras(b)}</details>`).join('')}</div></div>`;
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
        <img src="${img(p.images[0])}" alt=""><div><h3>${esc(p.name)}</h3><small>${esc([p.color, v.size?.replace('cm', ' cm')].filter(Boolean).join(', '))}</small></div><span>${chf(v.price * q)}</span>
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
      render(); save();
    }).catch(() => { /* gespeicherter Stand bleibt */ });

  /* ---------- Start ---------- */
  const solid = () => $('#top').classList.toggle('solid', scrollY > $('.hero').offsetHeight - 72);
  addEventListener('scroll', solid, { passive: true });
  render(); save(); solid(); draw(true);
}
