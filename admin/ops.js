// Stores, inventory, team, promotions and dispatch screens. Shares helpers with admin.js through window.QA.
(function(){
'use strict';
const A = window.QA, Q = A.Q;
const { catNames, fieldErr, downloadCSV, openSheet, closeSheet, $, $$, esc, nf, nf2, aed, short, MIN, DAY, I, chip, tag, segPill, vtable, ago, now, ctx, inScope, scopedStores, scopeName, storeName, riderState, RSTATE, load, storeCard, bindStores, fmtMS, pct, gmv, shelfOf, velocity } = A;

const head = (h, p, act = '') => `<div class="head rise"><div><h1>${h}</h1><p>${p}</p></div><div class="sp"></div>${act}</div>`;
const tabs = (id, items, cur) => `<div class="toolbar rise" style="--i:1"><div class="tabs" role="tablist" id="${id}">${items.map(([k, l, c]) => `<button class="tab" role="tab" data-k="${k}" aria-selected="${k === cur}">${l}${c != null ? `<span class="c num">${c}</span>` : ''}</button>`).join('')}</div></div>`;
const kpis = (list, i0 = 1) => `<section class="grid g4">${list.map(([l, v, s, c], i) => `<div class="card kpi rise" style="--i:${i0 + i};padding:16px"><div class="top-l">${l}</div><div class="big num" style="font-size:26px${c ? ';color:var(--' + c + ')' : ''}">${v}</div><div class="cap"><span>${s}</span></div></div>`).join('')}</section>`;
const onTabs = (id, fn) => $('#' + id).addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; $$('#' + id + ' .tab').forEach(x => x.setAttribute('aria-selected', x === b)); fn(b.dataset.k); });
const hourNow = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
const H0 = 6, H1 = 30;
const hx = h => { if (h < H0) h += 24; return (Math.min(H1, h) - H0) / (H1 - H0) * 100; };
const inSh = (sh, h) => (h >= sh[0] && h < sh[1]) || (h + 24 >= sh[0] && h + 24 < sh[1]);
const hl = h => { const x = h % 24; return (x === 0 ? 12 : x > 12 ? x - 12 : x) + (x < 12 ? 'am' : 'pm'); };
const sid = () => ctx.store === 'all' ? null : ctx.store;
const todayOrders = () => { const r = []; for (const o of Q.orders) { if (o.t < Q.today0) break; r.push(o); } return r; };
const sales7 = (() => { const m = new Map(), lim = Q.now - 7 * DAY; for (const o of Q.orders) { if (o.t < lim) break; if (o.status === 'cancelled') continue; for (const it of o.items) { const k = it.p + ':' + o.store; m.set(k, (m.get(k) || 0) + it.q); } } return m; })();
const daily = (p, s) => (sales7.get(p + ':' + s) || 0) / 7;
const cover = (p, s) => { const d = daily(p.id, s); return d ? p.st[s] / d : 99; };
const saved = el => { el.classList.add('on'); setTimeout(() => el.classList.remove('on'), 1400); };
const SCOL = { s1: 'var(--s1)', s2: 'var(--s3)', s3: 'var(--s2)', s4: 'var(--s4)' };

/* ---------- DARK STORES ---------- */
function stores(v) {
  const T = todayOrders();
  v.innerHTML = head('Stores and zones', `${Q.stores.length} dark stores in Sharjah. Each serves the areas closest to it, and an order goes to the nearest store that has every item in stock.`)
  + `<section class="grid g4 rise" style="--i:1" id="stCards"></section>
  <section class="grid g-chart mt">
    <div class="card rise" style="--i:2"><div class="card-h"><h2>Delivery zones</h2><span class="sub">which store serves each area, and how far it is</span></div><div id="zmap"></div></div>
    <div class="card rise" style="--i:3"><div class="card-h"><h2>Load through the day</h2><span class="sub">open orders against capacity</span></div><div id="ldH"></div></div>
  </section>
  <div class="vwrap mt rise" style="--i:4"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Store</th><th class="hide-m">Areas</th><th class="hide-m">Hours</th><th class="right">Orders today</th><th class="right">Avg time</th><th class="right">Within 15 min</th><th class="right hide-m">Capacity</th><th>Taking orders</th></tr></thead><tbody id="stT"></tbody></table></div></div>`;
  const cards = () => { $('#stCards').innerHTML = Q.stores.map(storeCard).join(''); };
  bindStores($('#stCards'), cards); cards();
  // zone map
  const z = Q.areas.map(a => { const p = Q.pos[a], s = Q.storeById[p.store]; return `<div class="tile zt" style="grid-column:${p.c + 1};grid-row:${p.r + 1};--zc:${SCOL[s.id]}"><span class="an">${a}</span><b class="num">${Q.areaKm(a, s).toFixed(1)} km</b>${s.area === a ? `<span class="pin">${I('stores')}${s.name} store</span>` : `<span class="zs">${s.name}</span>`}</div>`; }).join('');
  $('#zmap').innerHTML = `<div class="heat">${z}</div><div class="legend" style="margin-top:12px">${Q.stores.map(s => `<span style="--c:${SCOL[s.id]}"><i class="sq"></i>${s.name}, ${s.zone.length} areas</span>`).join('')}</div>`;
  // load by hour, one line per store
  const hrs = []; for (let h = 6; h <= new Date().getHours(); h++) hrs.push(h);
  const ser = Q.stores.map(s => ({ name: s.name, color: SCOL[s.id], values: hrs.map(h => { const n = T.filter(o => o.store === s.id && o.t >= Q.today0 + h * 36e5 && o.t < Q.today0 + (h + 1) * 36e5).length; return Math.round(n * 6 / 60 / s.cap * 100); }) }));
  const lb = hrs.map(h => h % 3 === 0 ? hl(h) : ''); lb.full = hrs.map(h => `${String(h).padStart(2, '0')}:00 to ${String(h + 1).padStart(2, '0')}:00`);
  if (hrs.length > 1) A.lineChart($('#ldH'), { series: ser, labels: lb, fmt: x => x + '% load', h: 220 });
  $('#ldH').insertAdjacentHTML('beforeend', `<div class="legend" style="margin-top:10px">${Q.stores.map(s => `<span style="--c:${SCOL[s.id]}"><i></i>${s.name}</span>`).join('')}</div>`);
  const tbl = () => { $('#stT').innerHTML = Q.stores.map(s => { const l = T.filter(o => o.store === s.id), d = l.filter(o => o.status === 'delivered'); const avg = d.length ? d.reduce((a, o) => a + A.delMin(o), 0) / d.length : 0; const w = pct(d.filter(o => A.delMin(o) <= Q.TARGET).length, d.length); return `<tr data-s="${s.id}"><td><div class="who"><span class="ini">${I('stores')}</span><span><b style="color:var(--ink)">${s.full}</b></span></div></td><td class="hide-m">${s.zone.join(', ')}</td><td class="hide-m">${s.hours}</td><td class="right num strong">${nf.format(l.length)}</td><td class="right num">${fmtMS(avg)}</td><td class="right num ${w < 85 ? 'c-bad' : ''}">${w.toFixed(1)}%</td><td class="right hide-m num">${s.cap} open, ${s.pickers} pickers</td><td><button class="tog" role="switch" aria-checked="${s.open}" aria-label="${s.name} taking orders"></button></td></tr>`; }).join(''); };
  tbl();
  $('#stT').addEventListener('click', e => { const t = e.target.closest('.tog'); if (!t) return; const s = Q.storeById[t.closest('tr').dataset.s]; s.open = !s.open; t.setAttribute('aria-checked', s.open); cards(); });
  A.onChange = cards;
}

/* add a rider or a store team member: they start in Onboarding (documents, training) before their first shift */
const UAE_PHONE = v => /^(?:\+?971|0)?5[024568]\d{7}$/.test(v.replace(/[\s-]/g, ''));
function personSheet(kind, done) {
  const rider = kind === 'rider', sid = ctx.store === 'all' ? Q.stores[0].id : ctx.store;
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>${rider ? 'Add a rider' : 'Add a team member'}</h3><p>They start in Onboarding. Move them along as their documents and training are done.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b"><div class="form one np">
    <label><span>Full name</span><input id="psN" maxlength="40" autocomplete="off" placeholder="For example, Arif Khan"><em class="err"></em></label>
    <label><span>Mobile number</span><input id="psP" inputmode="tel" maxlength="16" autocomplete="off" placeholder="05X XXX XXXX"><em class="err"></em></label>
    <div class="np-2"><label><span>Store</span><select id="psS">${Q.stores.map(x => `<option value="${x.id}"${x.id === sid ? ' selected' : ''}>${x.name}</option>`).join('')}</select></label>
    <label><span>${rider ? 'Vehicle' : 'Role'}</span><select id="psR">${(rider ? ['Motorbike', 'E-bike', 'Car'] : ['Picker', 'Packer', 'Store lead']).map(x => `<option>${x}</option>`).join('')}</select></label></div>
  </div></div>
  <div class="sheet-f"><button class="btn btn-ghost" id="psX" type="button">Cancel</button><button class="btn btn-pri" id="psGo" type="button">${rider ? 'Add rider' : 'Add team member'}</button></div>`, () => {
    $('#psX').addEventListener('click', closeSheet); setTimeout(() => $('#psN').focus(), 250);
    $$('#psN,#psP').forEach(i => i.addEventListener('input', () => fieldErr(i, '')));
    $('#psGo').addEventListener('click', () => {
      const n = $('#psN').value.trim().replace(/\s+/g, ' '), ph = $('#psP').value.trim();
      let ok = fieldErr($('#psN'), n.length < 2 ? 'Enter their name' : '');
      ok = fieldErr($('#psP'), !ph ? 'Enter their mobile number' : !UAE_PHONE(ph) ? 'Use a UAE mobile number, like 050 123 4567' : '') && ok;
      if (!ok) return;
      const short = n.split(' ').length > 1 ? n.split(' ')[0] + ' ' + n.split(' ').slice(-1)[0][0] + '.' : n;
      if (rider) { const id = 'A' + (301 + Q.applicants.length); Q.applicants.unshift({ id, name: short, ini: short.split(' ').map(x => x[0]).join(''), store: $('#psS').value, step: 0, days: 0, vehicle: $('#psR').value, note: '', phone: ph, fresh: true }); }
      else { const id = 'SA' + (11 + Q.staffApplicants.length); Q.staffApplicants.unshift({ id, name: short, store: $('#psS').value, role: $('#psR').value, step: 0, phone: ph, fresh: true }); }
      closeSheet(); done();
    });
  });
}

/* ---------- INVENTORY ---------- */
function inventory(v, q) {
  let tab = q.f === 'out' ? 'stock' : q.tab || 'stock', f = q.f || '', text = '';
  const S1 = scopedStores();
  const lowList = () => { const r = []; for (const p of Q.live()) for (const s of S1) if (p.st[s.id] <= p.rop) r.push({ p, s }); return r; };
  const batches = () => { const r = []; for (const p of Q.live()) if (p.per) for (const s of S1) for (const b of p.exp[s.id] || []) if (b.q > 0) r.push({ p, s, b }); return r.sort((a, b) => a.b.d - b.b.d); };
  const soon = batches().filter(x => x.b.d <= 1);
  v.innerHTML = head('Stock', `${scopeName()} · live stock on the shelves, what to reorder, what expires soon and where things sit`, `<button class="btn btn-ghost" id="cntSheet">${I('download')}Stock count sheet</button>`)
  + kpis([['Items out of stock', A.stockOuts().length, 'listed in the app at zero', A.stockOuts().length ? 'bad' : ''], ['Below reorder point', lowList().length, 'need a purchase order', ''], ['Expiring by tomorrow', soon.length, nf.format(soon.reduce((a, x) => a + x.b.q, 0)) + ' units to clear', soon.length ? 'warn' : ''], ['Stock value', 'AED ' + short(Q.live().reduce((a, p) => a + S1.reduce((b, s) => b + p.st[s.id], 0) * p.base * .72, 0)), 'at cost, on the shelves', '']])
  + `<div class="mt"></div>` + tabs('invTabs', [['stock', 'Live stock'], ['reorder', 'Reorder', lowList().length], ['expiry', 'Expiry', soon.length], ['shelf', 'Shelf layout']], tab)
  + `<div id="inv" class="rise" style="--i:6"></div>`;
  const host = $('#inv');
  $('#cntSheet').addEventListener('click', () => { const S1 = scopedStores(); downloadCSV(`quick-stock-count-${ctx.store === 'all' ? 'all-stores' : storeName(ctx.store).toLowerCase().replace(/\s+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`, [['Shelf', 'Product', 'SKU', 'Category'].concat(S1.flatMap(x => [x.name + ' system', x.name + ' counted']))].concat(Q.live().slice().sort((a, b) => shelfOf(a.id).rank - shelfOf(b.id).rank).map(p => [shelfOf(p.id).code, p.name, p.sku, p.cat].concat(S1.flatMap(x => [p.st[x.id], '']))))); });
  const draw = () => {
    if (tab === 'stock') {
      host.innerHTML = `<div class="toolbar"><label class="field">${I('search')}<input id="ivq" placeholder="Product or SKU" value="${esc(text)}"></label><button class="fchip" data-f="out" aria-pressed="${f === 'out'}">Out of stock</button><button class="fchip" data-f="low" aria-pressed="${f === 'low'}">Below reorder point</button><button class="fchip" data-f="per" aria-pressed="${f === 'per'}">Fresh only</button><span class="sp"></span><span class="sub-t">Days of cover uses the last 7 days of sales</span></div>
      <div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Product</th>${S1.map(s => `<th class="right">${S1.length > 1 ? s.name : 'On shelf'}</th>`).join('')}<th class="right hide-m">Reorder at</th><th class="right hide-m">Days of cover</th><th class="hide-m">Supplier</th><th></th></tr></thead><tbody id="ivT"></tbody></table></div></div>`;
      const list = () => Q.live().filter(p => (!text || (p.name + ' ' + p.sku).toLowerCase().includes(text)) && (f !== 'out' || S1.some(s => p.st[s.id] === 0)) && (f !== 'low' || S1.some(s => p.st[s.id] <= p.rop)) && (f !== 'per' || p.per));
      const rows = () => { $('#ivT').innerHTML = list().map(p => { const cv = Math.min(...S1.map(s => cover(p, s.id))); const worst = S1.slice().sort((a, b) => p.st[a.id] - p.st[b.id])[0]; const donor = Q.stores.filter(x => x.id !== worst.id && p.st[x.id] > p.rop + 15).sort((a, b) => p.st[b.id] - p.st[a.id])[0]; const bk = p.onOrder[worst.id]; return `<tr data-p="${p.id}"><td><div class="prod"><img src="${p.img}" alt="" width="40" height="40" loading="lazy" decoding="async" style="--pb:${p.bg}" data-hide-broken><div><div class="nm">${p.name}</div><div class="sku">${p.sku} · shelf ${shelfOf(p.id).code}</div></div></div></td>${S1.map(s => { const n = p.st[s.id]; return `<td class="right"><span class="cell ${n === 0 ? 'bad' : n <= p.rop ? 'warn' : ''}">${n === 0 ? 'Out' : n}</span></td>`; }).join('')}<td class="right hide-m num"><span class="edit" data-e="rop" tabindex="0"><b class="num">${p.rop}</b></span><span class="saved">Saved</span></td><td class="right hide-m num ${cv < 1.5 ? 'c-bad' : cv < 3 ? 'c-warn' : ''}">${cv >= 99 ? 'No sales' : cv.toFixed(1) + ' days'}</td><td class="hide-m">${p.supplier}</td><td class="right"><div class="row-acts">${bk ? tag('delivered', 'Booked') : worst.id && p.st[worst.id] <= p.rop && donor ? `<button class="btn btn-ghost btn-sm" data-xfer="${p.id}" data-s="${worst.id}" data-from="${donor.id}">Move 15 from ${donor.name}</button>` : ''}<button class="btn btn-ghost btn-sm" data-adds="${p.id}">Add stock</button></div></td></tr>`; }).join(''); };
      rows();
      let tq; $('#ivq').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { text = e.target.value.trim().toLowerCase(); rows(); }, 100); });
      $$('[data-f]', host).forEach(b => b.addEventListener('click', () => { f = f === b.dataset.f ? '' : b.dataset.f; $$('[data-f]', host).forEach(x => x.setAttribute('aria-pressed', x.dataset.f === f)); rows(); }));
      $('#ivT').addEventListener('click', e => {
        const ad = e.target.closest('[data-adds]'); if (ad) { A.stockSheet(Q.products[ad.dataset.adds], () => rows()); return; }
        const x = e.target.closest('[data-xfer]'); if (x) { const p = Q.products[x.dataset.xfer]; p.st[x.dataset.from] -= 15; p.st[x.dataset.s] += 15; p.onOrder[x.dataset.s] = `15 moved from ${storeName(x.dataset.from)}`; rows(); return; }
        const ed = e.target.closest('.edit'); if (!ed || ed.querySelector('input')) return;
        const p = Q.products[ed.closest('tr').dataset.p];
        ed.innerHTML = `<input type="number" min="0" step="1" value="${p.rop}" aria-label="Reorder point for ${esc(p.name)}">`; const inp = $('input', ed); inp.focus(); inp.select();
        const done = sv => { if (sv) p.rop = Math.max(0, Math.round(+inp.value || 0)); rows(); if (sv) saved($(`tr[data-p="${p.id}"] .saved`)); };
        inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') done(true); if (ev.key === 'Escape') done(false); }); inp.addEventListener('blur', () => done(true), { once: true });
      });
    } else if (tab === 'reorder') {
      const l = lowList(); const bySup = {}; l.forEach(x => (bySup[x.p.supplier] = bySup[x.p.supplier] || []).push(x));
      host.innerHTML = `<div class="rule-bar">${I('clock')}<span><b>Reorder rule</b> When a product drops to its reorder point at a store, a purchase order is drafted to bring it back to its par level. Fresh items reorder at 18, dry goods at 12. Change a single item on the Live stock tab.</span><button class="tog" role="switch" aria-checked="true" aria-label="Draft purchase orders automatically"></button></div>
      ${Object.keys(bySup).length ? Object.entries(bySup).map(([sup, xs]) => { const val = xs.reduce((a, x) => a + (x.p.par - x.p.st[x.s.id]) * x.p.base * .72, 0); const raised = xs.every(x => x.p.onOrder[x.s.id]); return `<div class="card po mt" data-sup="${esc(sup)}"><div class="card-h"><h2>${sup}</h2><span class="sub">${xs.length} lines · about AED ${nf.format(Math.round(val))} at cost</span><span class="sp"></span>${raised ? tag('delivered', 'Order sent, arrives 06:00') : `<button class="btn btn-pri btn-sm" data-po><span class="shine"></span>${I('send', 2)}Send purchase order</button>`}</div><table class="tbl"><thead><tr><th>Product</th><th>Store</th><th class="right">On shelf</th><th class="right">Reorder at</th><th class="right">Order</th></tr></thead><tbody>${xs.map(x => `<tr><td><div class="prod"><img src="${x.p.img}" alt="" width="40" height="40" loading="lazy" style="--pb:${x.p.bg}" data-hide-broken><div class="nm">${x.p.name}</div></div></td><td>${x.s.name}</td><td class="right num ${x.p.st[x.s.id] === 0 ? 'c-bad' : 'c-warn'}">${x.p.st[x.s.id]}</td><td class="right num">${x.p.rop}</td><td class="right num strong">${x.p.par - x.p.st[x.s.id]}</td></tr>`).join('')}</tbody></table></div>`; }).join('') : `<div class="card empty mt">${I('check')}Nothing is below its reorder point.</div>`}`;
      host.onclick = e => { const b = e.target.closest('[data-po]'); if (!b) return; const sup = b.closest('[data-sup]').dataset.sup; l.filter(x => x.p.supplier === sup).forEach(x => { x.p.onOrder[x.s.id] = 'supplier delivery booked for 06:00'; }); draw(); };
    } else if (tab === 'expiry') {
      const l = batches().slice(0, 60);
      const dl = d => d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : d + ' days';
      host.innerHTML = `<div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Product</th><th>Store</th><th class="hide-m">Batch</th><th class="right">Units</th><th>Expires</th><th class="right">Action</th></tr></thead><tbody>${l.map((x, i) => `<tr data-i="${i}"><td><div class="prod"><img src="${x.p.img}" alt="" width="40" height="40" loading="lazy" style="--pb:${x.p.bg}" data-hide-broken><div><div class="nm">${x.p.name}</div><div class="sku">${x.p.cat}</div></div></div></td><td>${x.s.name}</td><td class="hide-m num">${x.b.b}</td><td class="right num strong">${x.b.q}</td><td>${x.b.d <= 0 ? tag('cancelled', dl(x.b.d)) : x.b.d === 1 ? tag('packing', dl(x.b.d)) : x.b.d <= 3 ? tag('pending', dl(x.b.d)) : tag('delivered', dl(x.b.d))}</td><td class="right">${x.b.act ? tag('mute', x.b.act) : x.b.d <= 2 ? `<button class="btn btn-ghost btn-sm" data-md>30% off</button> <button class="btn btn-danger btn-sm" data-wo>Write off</button>` : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
      host.onclick = e => { const r = e.target.closest('tr[data-i]'); if (!r) return; const x = l[+r.dataset.i]; if (e.target.closest('[data-md]')) { x.b.act = 'Marked down 30%'; draw(); } if (e.target.closest('[data-wo]')) { x.p.st[x.s.id] = Math.max(0, x.p.st[x.s.id] - x.b.q); x.b.act = `Written off, ${x.b.q} units`; draw(); } };
    } else {
      // shelf layout: fastest movers closest to the packing bench
      const by = { A: [], B: [], C: [] }; Q.live().forEach(p => by[shelfOf(p.id).z].push(p));
      Object.values(by).forEach(a => a.sort((x, y) => shelfOf(x.id).rank - shelfOf(y.id).rank));
      const r7 = Q.live().map(p => ({ p, n: S1.reduce((a, s) => a + (sales7.get(p.id + ':' + s.id) || 0), 0) })).sort((a, b) => b.n - a.n);
      const zoneAt = i => i < 10 ? 'A' : i < 24 ? 'B' : 'C';
      const moves = r7.map((x, i) => ({ ...x, now: shelfOf(x.p.id), want: zoneAt(i), rank: i + 1 })).filter(x => x.want !== x.now.z && Math.abs(x.rank - x.now.rank) > 3).slice(0, 6);
      const T = todayOrders().filter(o => o.status === 'delivered' && inScope(o.store));
      const avgPick = T.length ? T.reduce((a, o) => a + (o.ts.pack - o.ts.acc) / MIN, 0) / T.length : 0;
      const aShare = pct(T.reduce((a, o) => a + o.items.filter(it => shelfOf(it.p).z === 'A').length, 0), T.reduce((a, o) => a + o.items.length, 0));
      host.innerHTML = `<section class="grid g-chart"><div class="card"><div class="card-h"><h2>Shelf map</h2><span class="sub">zone A is next to the packing bench, so the items ordered most often are picked first</span></div>
        ${['A', 'B', 'C'].map(zn => `<div class="shelf-row"><div class="zl"><b>Zone ${zn}</b><span>${zn === 'A' ? 'Top 10 sellers, 0 to 4 m' : zn === 'B' ? 'Next 14, 4 to 9 m' : 'Slow movers, back wall'}</span></div><div class="slots">${by[zn].map(p => `<div class="slot z${zn}" title="${esc(p.name)}, ranked ${shelfOf(p.id).rank}"><img src="${p.img}" alt="" width="30" height="30" loading="lazy" style="background:${p.bg}" data-hide-broken><span>${shelfOf(p.id).code}</span></div>`).join('')}</div></div>`).join('')}
        <div class="bench">${I('box')}Packing bench and rider hand-off</div></div>
        <div class="stack"><div class="card"><div class="card-h"><h2>Picking today</h2></div><div class="pk two"><div class="pkx"><span class="l">Average pick</span><b class="num">${fmtMS(avgPick)}</b><span class="s">target ${Q.stageStd.accepted}:00</span></div><div class="pkx"><span class="l">Picks from zone A</span><b class="num">${aShare.toFixed(0)}%</b><span class="s">of all items picked</span></div></div><p class="muted" style="margin:12px 0 0">Each pick list is printed in shelf order, A to C, so a picker walks the store once.</p></div>
        <div class="card"><div class="card-h"><h2>Move these shelves</h2><span class="sub">based on the last 7 days</span></div><div class="list">${moves.length ? moves.map(x => `<div class="li"><img src="${x.p.img}" alt="" width="40" height="40" loading="lazy" style="background:${x.p.bg}" data-hide-broken><div class="main-t"><b>${x.p.name}</b><span>Now ${x.now.code}, ranked ${x.rank} this week, move to zone ${x.want}</span></div><div class="end">${x.p.moved ? tag('delivered', 'Moved') : `<button class="btn btn-ghost btn-sm" data-mv="${x.p.id}">Done</button>`}</div></div>`).join('') : `<div class="empty">${I('check')}Every shelf matches this week's sales.</div>`}</div></div></div></section>`;
      host.onclick = e => { const b = e.target.closest('[data-mv]'); if (b) { Q.products[b.dataset.mv].moved = true; draw(); } };
    }
  };
  draw();
  onTabs('invTabs', k => { tab = k; f = ''; draw(); });
}

/* ---------- shift timeline, shared by riders and staff ---------- */
function shiftChart(people, extra) {
  const hn = hourNow(), ticks = []; for (let h = H0; h <= H1; h += 3) ticks.push(h);
  return `<div class="shifts"><div class="sh-axis"><span></span><div>${ticks.map(h => `<i style="left:${hx(h)}%">${hl(h)}</i>`).join('')}</div></div>
  ${people.map(p => `<div class="sh-row"><span class="sh-n"><span class="ini sm">${p.ini}</span>${esc(p.name)}<em>${extra(p)}</em></span><div class="sh-t"><b class="${p.onShift ? (p.brk ? 'brk' : 'on') : ''}" style="left:${hx(p.shift[0])}%;width:${Math.max(2, (Math.min(H1, p.shift[1] < H0 ? p.shift[1] + 24 : p.shift[1]) - Math.max(H0, p.shift[0] < H0 ? p.shift[0] + 24 : p.shift[0])) / (H1 - H0) * 100)}%">${hl(p.shift[0])} to ${hl(p.shift[1])}</b></div></div>`).join('')}
  <div class="sh-now" style="left:calc(190px + (100% - 190px) * ${hx(hn) / 100})"><span>now</span></div></div>`;
}

/* ---------- RIDERS ---------- */
function riders(v, q) {
  let tab = q.tab || 'live';
  const R = () => Q.riders.filter(r => inScope(r.store));
  const T = todayOrders();
  const tripsOf = r => T.filter(o => o.rid === r.id && o.status === 'delivered');
  const cnt = k => R().filter(r => riderState(r) === k).length;
  const delivered = T.filter(o => o.status === 'delivered' && inScope(o.store));
  const rideAvg = delivered.length ? delivered.reduce((a, o) => a + (o.ts.del - o.ts.out) / MIN, 0) / delivered.length : 0;
  v.innerHTML = head('Riders', `${scopeName()} · ${R().length} riders. Dispatch gives each packed order to the closest free rider at that store.`, `<button class="btn btn-pri" id="addRider"><span class="shine"></span>${I('plus', 2)}Add rider</button>`)
  + kpis([['Free now', cnt('free'), 'waiting at a store', cnt('free') ? '' : 'bad'], ['On delivery', cnt('delivering') + cnt('assigned'), cnt('assigned') + ' heading to a store', ''], ['On break or off', cnt('break') + cnt('off'), cnt('break') + ' on break', ''], ['Average ride', fmtMS(rideAvg), 'store to door, today', '']])
  + `<div class="mt"></div>` + tabs('rTabs', [['live', 'Live'], ['shifts', 'Shifts'], ['zones', 'Zones'], ['onboarding', 'Onboarding', Q.applicants.filter(a => inScope(a.store) && a.step < 4).length], ['payouts', 'Payouts']], tab)
  + `<div id="rh" class="rise" style="--i:6"></div>`;
  const host = $('#rh');
  $('#addRider').addEventListener('click', () => personSheet('rider', () => { location.hash = '#riders?tab=onboarding&n=' + Date.now(); }));
  const draw = () => {
    if (tab === 'live') {
      host.innerHTML = `<div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Rider</th><th>Status</th><th>Now carrying</th><th class="hide-m">Store</th><th class="right hide-m">Trips today</th><th class="right hide-m">Within 15 min</th><th class="right hide-m">Rating</th><th class="hide-m">Vehicle</th></tr></thead><tbody>${R().sort((a, b) => ['free', 'assigned', 'delivering', 'break', 'off'].indexOf(riderState(a)) - ['free', 'assigned', 'delivering', 'break', 'off'].indexOf(riderState(b))).map(r => { const s = riderState(r), o = A.activeOrders().find(x => x.rid === r.id), tr = tripsOf(r); return `<tr class="${o ? 'r' : ''}" data-id="${o ? o.id : ''}"><td><div class="who"><span class="ini">${r.ini}</span><span><b style="color:var(--ink)">${r.name}</b></span></div></td><td>${tag(RSTATE[s][1], RSTATE[s][0])}</td><td>${o ? `${o.id} to ${o.area} · ${A.clockCell(o)}` : s === 'free' ? `${r.km} km from the store` : '<span class="muted">None</span>'}</td><td class="hide-m">${storeName(r.store)}</td><td class="right hide-m num">${tr.length}</td><td class="right hide-m num">${tr.length ? pct(tr.filter(o => A.delMin(o) <= Q.TARGET).length, tr.length).toFixed(0) + '%' : 'None yet'}</td><td class="right hide-m num">${r.rating}</td><td class="hide-m">${r.vehicle}</td></tr>`; }).join('')}</tbody></table></div></div>`;
      host.onclick = e => { const r = e.target.closest('tr[data-id]'); if (r && r.dataset.id) A.openOrder(r.dataset.id); };
    } else if (tab === 'shifts') {
      const hrs = []; for (let h = 7; h < 25; h++) hrs.push(h);
      const lw = Q.orders.filter(o => o.t >= Q.today0 - 7 * DAY && o.t < Q.today0 - 6 * DAY && inScope(o.store));
      const need = hrs.map(h => Math.ceil(lw.filter(o => new Date(o.t).getHours() === h % 24).length / 3.2));
      const have = hrs.map(h => R().filter(r => inSh(r.shift, h % 24)).length);
      host.innerHTML = `<div class="card">${shiftChart(R().sort((a, b) => a.shift[0] - b.shift[0]), r => storeName(r.store))}</div>
      <div class="card mt"><div class="card-h"><h2>Riders on shift against demand</h2><span class="sub">demand is last week's orders for the same hour, about 3 trips per rider per hour</span></div>
      <div class="cov">${hrs.map((h, i) => `<div class="cv ${have[i] < need[i] ? 'gap' : ''}" title="${hl(h)}: ${have[i]} riders, ${need[i]} needed"><b style="height:${Math.min(100, need[i] / Math.max(...need, 1) * 100)}%"></b><i style="height:${Math.min(100, have[i] / Math.max(...need, 1) * 100)}%"></i><span>${i % 2 === 0 ? hl(h) : ''}</span></div>`).join('')}</div>
      <div class="legend" style="margin-top:10px"><span style="--c:var(--g)"><i class="sq"></i>Riders on shift</span><span style="--c:#C9D2CB"><i class="sq"></i>Riders needed</span><span style="--c:var(--bad)"><i class="sq"></i>Short</span></div></div>`;
    } else if (tab === 'zones') {
      host.innerHTML = `<p class="muted" style="margin:0 0 12px">Click an area to add it to a rider's zone or take it away. Dispatch prefers riders whose zone covers the drop-off.</p><section class="grid g-split">${scopedStores().map(s => `<div class="card"><div class="card-h"><h2>${s.name} store</h2><span class="sub">${s.zone.length} areas</span></div>${Q.riders.filter(r => r.store === s.id).map(r => `<div class="zr" data-r="${r.id}"><span class="who"><span class="ini sm">${r.ini}</span>${r.name}</span><div class="zchips">${s.zone.map(a => `<button class="zc" aria-pressed="${r.zone.includes(a)}" data-a="${esc(a)}">${a}</button>`).join('')}</div></div>`).join('')}</div>`).join('')}</section>`;
      host.onclick = e => { const b = e.target.closest('.zc'); if (!b) return; const r = Q.riders.find(x => x.id === b.closest('[data-r]').dataset.r), a = b.dataset.a; r.zone = r.zone.includes(a) ? r.zone.filter(x => x !== a) : [...r.zone, a]; b.setAttribute('aria-pressed', r.zone.includes(a)); };
    } else if (tab === 'onboarding') {
      const st = ['Applied', 'Documents', 'Background check', 'Training', 'Ready to ride'];
      host.innerHTML = `<div class="board onb">${st.map((s, i) => { const l = Q.applicants.filter(a => a.step === i && inScope(a.store)); return `<div class="col"><div class="col-h" style="--c:${['#2E79C7', '#3F6A78', '#D08A00', '#0F8C84', '#14873A'][i]}"><i></i>${s}<span class="c num">${l.length}</span></div>${l.map(a => `<div class="ocard static"><div class="a"><b>${a.name}</b><span class="t">${a.days} days</span></div><div class="d">${storeName(a.store)} store · ${a.vehicle}</div>${a.note ? `<div class="warn-t">${esc(a.note)}</div>` : ''}<div class="f">${i < 4 ? `<button class="btn btn-ghost btn-sm" data-adv="${a.id}">Move to ${st[i + 1].toLowerCase()}${I('arrow')}</button>` : `<button class="btn btn-pri btn-sm" data-go="${a.id}"><span class="shine"></span>Add to shifts</button>`}</div></div>`).join('')}</div>`; }).join('')}</div>`;
      host.onclick = e => { const b = e.target.closest('[data-adv]'); if (b) { const a = Q.applicants.find(x => x.id === b.dataset.adv); a.step++; a.note = ''; a.days = 0; draw(); } const g = e.target.closest('[data-go]'); if (g) { const a = Q.applicants.find(x => x.id === g.dataset.go); Q.applicants.splice(Q.applicants.indexOf(a), 1); Q.riders.push({ id: 'R' + (Q.riders.length + 1), name: a.name, ini: a.ini, store: a.store, shift: [17, 25], onShift: false, brk: false, vehicle: a.vehicle, km: .5, rating: 5, joined: now(), zone: Q.storeById[a.store].zone.slice(0, 2) }); draw(); } };
    } else {
      const wk = Q.orders.filter(o => o.t >= Q.today0 - 6 * DAY && o.status === 'delivered' && o.rid);
      const rows = R().map(r => { const t = wk.filter(o => o.rid === r.id); const km = t.reduce((a, o) => a + o.dist * 2, 0); const ontime = t.filter(o => A.delMin(o) <= Q.TARGET).length; const cash = A.activeOrders().filter(o => o.rid === r.id && o.pay === 'pending').reduce((a, o) => a + o.total, 0) + (r.id.charCodeAt(1) % 3) * 41.5; const base = t.length * 7.5, dist = km * .8, bonus = ontime * 1, tips = t.length * .62; return { r, n: t.length, base, dist, bonus, tips, cash, net: base + dist + bonus + tips }; });
      const tot = rows.reduce((a, x) => a + x.net, 0);
      host.innerHTML = `<div class="rule-bar">${I('payments')}<span><b>This week, ${new Date(Q.today0 - 6 * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} to today.</b> AED 7.50 a trip, AED 0.80 a km, AED 1 for each delivery inside 15 minutes, plus tips. Cash a rider still holds is settled at the store, not taken from pay.</span>${Q.ridersPaid ? tag('delivered', 'Approved') : `<button class="btn btn-pri btn-sm" id="payGo"><span class="shine"></span>Approve AED ${nf.format(Math.round(tot))}</button>`}</div>
      <div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Rider</th><th class="right">Trips</th><th class="right hide-m">Per trip</th><th class="right hide-m">Distance</th><th class="right hide-m">On-time bonus</th><th class="right hide-m">Tips</th><th class="right">Pay</th><th class="right">Cash to settle</th></tr></thead><tbody>${rows.map(x => `<tr><td><div class="who"><span class="ini">${x.r.ini}</span>${x.r.name}</div></td><td class="right num">${x.n}</td><td class="right hide-m num">${aed(x.base)}</td><td class="right hide-m num">${aed(x.dist)}</td><td class="right hide-m num">${aed(x.bonus)}</td><td class="right hide-m num">${aed(x.tips)}</td><td class="right num strong">${aed(x.net)}</td><td class="right num ${x.cash ? 'c-warn' : ''}">${x.cash ? aed(x.cash) : 'None'}</td></tr>`).join('')}</tbody></table></div></div>`;
      const pg = $('#payGo'); if (pg) pg.addEventListener('click', () => { Q.ridersPaid = true; draw(); });
    }
  };
  draw();
  onTabs('rTabs', k => { tab = k; draw(); });
  A.onChange = () => { if (tab === 'live') draw(); };
}

/* ---------- STORE STAFF ---------- */
function staff(v, q) {
  let tab = q.tab || 'team';
  const E = () => Q.staff.filter(e => inScope(e.store));
  const pk = E().filter(e => e.role === 'Picker');
  v.innerHTML = head('Store staff', `${scopeName()} · pickers, packers and store leads. Pick speed is measured per item from the scanner.`, `<button class="btn btn-pri" id="addStaff"><span class="shine"></span>${I('plus', 2)}Add team member</button>`)
  + kpis([['On shift now', E().filter(e => e.onShift).length, `of ${E().length} staff`, ''], ['Pick speed', (pk.reduce((a, e) => a + e.secItem, 0) / Math.max(1, pk.length)).toFixed(0) + ' sec', 'per item, average picker', ''], ['Pick accuracy', (E().reduce((a, e) => a + e.accuracy, 0) / Math.max(1, E().length)).toFixed(1) + '%', 'right item, right quantity', ''], ['Overtime this month', E().reduce((a, e) => a + e.ot, 0) + ' h', 'across the team', '']])
  + `<div class="mt"></div>` + tabs('eTabs', [['team', 'Team'], ['shifts', 'Shifts'], ['onboarding', 'Onboarding', Q.staffApplicants.filter(a => inScope(a.store)).length], ['payroll', 'Payroll']], tab)
  + `<div id="eh" class="rise" style="--i:6"></div>`;
  const host = $('#eh');
  $('#addStaff').addEventListener('click', () => personSheet('staff', () => { location.hash = '#staff?tab=onboarding&n=' + Date.now(); }));
  const draw = () => {
    if (tab === 'team') host.innerHTML = `<div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th class="hide-m">Store</th><th>Status</th><th class="right">Pick speed</th><th class="right hide-m">Accuracy</th><th class="hide-m">Shift</th></tr></thead><tbody>${E().map(e => `<tr><td><div class="who"><span class="ini">${e.ini}</span><b style="color:var(--ink)">${e.name}</b></div></td><td>${e.role}</td><td class="hide-m">${storeName(e.store)}</td><td>${e.onShift ? tag('delivered', 'On shift') : tag('mute', 'Off')}</td><td class="right num ${e.secItem > 28 ? 'c-warn' : ''}">${e.secItem ? e.secItem + ' sec / item' : '<span class="muted">Not picking</span>'}</td><td class="right hide-m num">${e.accuracy}%</td><td class="hide-m">${hl(e.shift[0])} to ${hl(e.shift[1])}</td></tr>`).join('')}</tbody></table></div></div>`;
    else if (tab === 'shifts') host.innerHTML = `<div class="card">${shiftChart(E().sort((a, b) => a.shift[0] - b.shift[0]), e => e.role + ', ' + storeName(e.store))}</div>`;
    else if (tab === 'onboarding') {
      const st = ['Applied', 'Interview', 'Trial shift', 'Ready'];
      host.innerHTML = `<div class="card"><div class="list">${Q.staffApplicants.filter(a => inScope(a.store)).map(a => `<div class="li"><span class="ini">${a.name.slice(0, 2).toUpperCase()}</span><div class="main-t"><b>${a.name}, ${a.role.toLowerCase()}</b><span>${storeName(a.store)} store</span></div><div class="steps-i">${st.map((s, i) => `<span class="${i < a.step ? 'done' : i === a.step ? 'now' : ''}">${s}</span>`).join('')}</div><div class="end">${a.step < 3 ? `<button class="btn btn-ghost btn-sm" data-adv="${a.id}">Next step</button>` : tag('delivered', 'Starts Monday')}</div></div>`).join('') || `<div class="empty">${I('check')}No one in onboarding.</div>`}</div></div>`;
      host.onclick = e => { const b = e.target.closest('[data-adv]'); if (b) { Q.staffApplicants.find(x => x.id === b.dataset.adv).step++; draw(); } };
    } else {
      const rows = E().map(e => ({ e, ot: e.ot * 25, net: e.rate + e.ot * 25 })), tot = rows.reduce((a, x) => a + x.net, 0);
      host.innerHTML = `<div class="rule-bar">${I('payments')}<span><b>${new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} payroll.</b> Monthly salary plus overtime at AED 25 an hour, paid through WPS on the 28th.</span>${Q.staffPaid ? tag('delivered', 'Approved') : `<button class="btn btn-pri btn-sm" id="prGo"><span class="shine"></span>Approve AED ${nf.format(tot)}</button>`}</div>
      <div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Name</th><th>Role</th><th class="hide-m">Store</th><th class="right">Salary</th><th class="right">Overtime</th><th class="right">Total</th></tr></thead><tbody>${rows.map(x => `<tr><td><div class="who"><span class="ini">${x.e.ini}</span>${x.e.name}</div></td><td>${x.e.role}</td><td class="hide-m">${storeName(x.e.store)}</td><td class="right num">${aed(x.e.rate, 0)}</td><td class="right num">${x.e.ot ? x.e.ot + ' h · ' + aed(x.ot, 0) : 'None'}</td><td class="right num strong">${aed(x.net, 0)}</td></tr>`).join('')}</tbody></table></div></div>`;
      const pg = $('#prGo'); if (pg) pg.addEventListener('click', () => { Q.staffPaid = true; draw(); });
    }
  };
  draw();
  onTabs('eTabs', k => { tab = k; draw(); });
}

/* ---------- CATEGORIES ---------- */
function categories(v) {
  if (!Q.catOrder) Q.catOrder = catNames().map(n => ({ n, on: true }));
  const T = todayOrders().filter(o => o.status !== 'cancelled' && inScope(o.store));
  const rev = new Map(); for (const o of T) for (const it of o.items) { const p = Q.products[it.p]; rev.set(p.cat, (rev.get(p.cat) || 0) + Q.priceAt(p, o.store) * it.q); }
  const totR = [...rev.values()].reduce((a, b) => a + b, 0) || 1;
  v.innerHTML = head('Categories', `${scopeName()} · the order here is the order in the app. Move a category up to put it higher on the home screen.`, `<button class="btn btn-pri" id="addCat"><span class="shine"></span>${I('plus', 2)}Add category</button>`) + `<div class="card rise" style="--i:1;padding:6px 6px 0"><div id="catL"></div></div>`;
  const draw = () => { $('#catL').innerHTML = `<table class="tbl"><thead><tr><th style="width:60px">Order</th><th>Category</th><th class="right">Products</th><th class="right hide-m">Out somewhere</th><th class="right">Revenue today</th><th class="hide-m">Share</th><th>In app</th><th class="right"><span class="sr">Remove</span></th></tr></thead><tbody>${Q.catOrder.map((c, i) => { const ps = Q.live().filter(p => p.cat === c.n), r = rev.get(c.n) || 0; const imgs = ps.slice(0, 3).map(p => `<img src="${p.img}" alt="" width="26" height="26" loading="lazy" style="background:${p.bg}" data-hide-broken>`).join(''); return `<tr data-i="${i}"><td><div class="ord"><button class="mini-b" data-up ${i ? '' : 'disabled'} aria-label="Move ${c.n} up">${I('up', 2.2)}</button><button class="mini-b" data-dn ${i < Q.catOrder.length - 1 ? '' : 'disabled'} aria-label="Move ${c.n} down">${I('down', 2.2)}</button></div></td><td><div class="who"><span class="imgs">${imgs}</span><b style="color:var(--ink)">${c.n}</b></div></td><td class="right num">${ps.length}</td><td class="right hide-m num ${ps.filter(p => scopedStores().some(s => p.st[s.id] === 0)).length ? 'c-bad' : ''}">${ps.filter(p => scopedStores().some(s => p.st[s.id] === 0)).length}</td><td class="right num strong">${aed(r, 0)}</td><td class="hide-m"><div class="share"><b style="width:${r / totR * 100}%"></b></div><span class="sub-t">${(r / totR * 100).toFixed(1)}%</span></td><td><button class="tog" role="switch" aria-checked="${c.on}" aria-label="Show ${c.n} in app"></button></td><td class="right"><div class="row-acts"><button class="icon-btn" type="button" data-edc title="Edit category" aria-label="Edit ${c.n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4"/></svg></button><button class="icon-btn rm-p" type="button" data-rmc title="Remove category" aria-label="Remove ${c.n}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div></td></tr>`; }).join('')}</tbody></table>`; };
  const editCat = i => {
    const c = Q.catOrder[i], n = Q.live().filter(p => p.cat === c.n).length;
    openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Edit category</h3><p>${n} product${n === 1 ? '' : 's'} in it</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
      <div class="sheet-b"><div class="form one np"><label><span>Category name</span><input id="ecN" maxlength="30" autocomplete="off" value="${esc(c.n)}"><em class="err"></em></label>
      <div class="set-r np-on"><div><b>Show in the app</b><span>Off hides the whole aisle from customers</span></div><button class="tog" role="switch" aria-checked="${c.on}" id="ecOn" type="button" aria-label="Show in the app"></button></div>
      <p class="muted np-note">To change its place in the app, use the arrows on the left of the list.</p></div></div>
      <div class="sheet-f"><button class="btn btn-ghost" id="ecX" type="button">Cancel</button><button class="btn btn-pri" id="ecGo" type="button">Save changes</button></div>`, () => {
      const inp = $('#ecN'); setTimeout(() => { inp.focus(); inp.select(); }, 250);
      $('#ecX').addEventListener('click', closeSheet);
      $('#ecOn').addEventListener('click', e => { const t = e.currentTarget; t.setAttribute('aria-checked', t.getAttribute('aria-checked') !== 'true'); });
      inp.addEventListener('input', () => fieldErr(inp, ''));
      const go = () => {
        const name = Q.cleanName(inp.value);
        if (!fieldErr(inp, !name ? 'Give the category a name' : Q.catOrder.some(x => x !== c && x.n.toLowerCase() === name.toLowerCase()) ? 'Another category has this name' : '')) return inp.focus();
        let sv = true; if (name !== c.n) { sv = Q.renameCategory(c.n, name); if (rev.has(c.n)) rev.set(name, rev.get(c.n)); c.n = name; }
        c.on = $('#ecOn').getAttribute('aria-checked') === 'true';
        closeSheet(); draw(); const r = $(`#catL tr[data-i="${i}"]`); if (r) r.classList.add('fresh');
        if (!sv) alert('Saved, but this browser is full, so the change will be gone after a reload.');
      };
      $('#ecGo').addEventListener('click', go); inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    });
  };
  const removeCat = i => {
    const c = Q.catOrder[i], n = Q.live().filter(p => p.cat === c.n).length, others = Q.catOrder.filter(x => x !== c).map(x => x.n);
    openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Remove ${c.n}?</h3><p>${n ? `${n} product${n > 1 ? 's' : ''} in it` : 'No products in it'}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
      <div class="sheet-b"><p>The category leaves the app and the admin.</p>
      ${n ? `<fieldset class="rc-opt"><legend class="sr">What happens to its products</legend>
        <label class="set-r"><input type="radio" name="rcw" value="move" checked><div><b>Move the products to another category</b><span>They stay on sale with the same price and stock</span></div></label>
        <label class="form one" id="rcToW"><span>Move them to</span><select id="rcTo">${others.map(o => `<option>${o}</option>`).join('')}</select></label>
        <label class="set-r"><input type="radio" name="rcw" value="drop"><div><b>Remove the products too</b><span>They leave the app. Past orders keep them</span></div></label></fieldset>` : ''}</div>
      <div class="sheet-f"><button class="btn btn-ghost" id="rcX" type="button">Cancel</button><button class="btn btn-danger" id="rcGo" type="button">Remove category</button></div>`, () => {
      $('#rcX').addEventListener('click', closeSheet);
      const sync = () => { const drop = n && $('input[name=rcw]:checked').value === 'drop'; if (n) $('#rcToW').hidden = drop; $('#rcGo').textContent = drop ? `Remove category and ${n} product${n > 1 ? 's' : ''}` : 'Remove category'; };
      if (n) $$('input[name=rcw]').forEach(r => r.addEventListener('change', sync));
      $('#rcGo').addEventListener('click', () => {
        const drop = n && $('input[name=rcw]:checked').value === 'drop', to = n && !drop ? $('#rcTo').value : null;
        if (n && !drop && !to) return;
        const saved = Q.removeCategory(c.n, to); Q.catOrder.splice(Q.catOrder.indexOf(c), 1);
        closeSheet(); draw();
        if (to) { const r = [...$$('#catL tr[data-i]')].find(x => Q.catOrder[+x.dataset.i].n === to); if (r) r.classList.add('fresh'); }
        if (!saved) alert('Removed, but this browser is full, so it will come back after a reload.');
      });
      sync();
    });
  };
  draw();
  let fresh = -1;
  $('#addCat').addEventListener('click', () => openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Add a category</h3><p>It goes at the bottom of the list. Move it up to show it higher in the app.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np"><label><span>Category name</span><input id="ncN" maxlength="30" autocomplete="off" placeholder="For example, Frozen food"><em class="err"></em></label>
    <div class="set-r np-on"><div><b>Show in the app</b><span>An empty category stays hidden in the app until it has products</span></div><button class="tog" role="switch" aria-checked="true" id="ncOn" type="button" aria-label="Show in the app"></button></div></div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="ncX" type="button">Cancel</button><button class="btn btn-pri" id="ncGo" type="button">Add category</button></div>`, () => {
    const n = $('#ncN'); setTimeout(() => n.focus(), 250);
    $('#ncX').addEventListener('click', closeSheet);
    $('#ncOn').addEventListener('click', e => { const t = e.currentTarget; t.setAttribute('aria-checked', t.getAttribute('aria-checked') !== 'true'); });
    n.addEventListener('input', () => fieldErr(n, ''));
    const go = () => {
      const name = Q.cleanName(n.value);
      if (!fieldErr(n, !name ? 'Give the category a name' : Q.catOrder.some(c => c.n.toLowerCase() === name.toLowerCase()) ? 'This category already exists' : '')) return n.focus();
      const saved = Q.addCategory(name); Q.catOrder.push({ n: name, on: $('#ncOn').getAttribute('aria-checked') === 'true' }); fresh = Q.catOrder.length - 1;
      closeSheet(); draw(); const r = $(`#catL tr[data-i="${fresh}"]`); if (r) { r.classList.add('fresh'); r.scrollIntoView({ block: 'center' }); }
      if (!saved) alert('Added, but this browser is full, so it will be gone after a reload.');
    };
    $('#ncGo').addEventListener('click', go); n.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  }));
  $('#catL').addEventListener('click', e => { const r = e.target.closest('tr[data-i]'); if (!r) return; const i = +r.dataset.i, L = Q.catOrder; if (e.target.closest('[data-rmc]')) return removeCat(i); if (e.target.closest('[data-edc]')) return editCat(i); if (e.target.closest('[data-up]') && i) { [L[i - 1], L[i]] = [L[i], L[i - 1]]; draw(); } if (e.target.closest('[data-dn]') && i < L.length - 1) { [L[i + 1], L[i]] = [L[i], L[i + 1]]; draw(); } const t = e.target.closest('.tog'); if (t) { L[i].on = !L[i].on; t.setAttribute('aria-checked', L[i].on); } });
}

/* ---------- PROMOTIONS ---------- */
function offers(v) {
  const status = p => !p.on ? 'Paused' : p.to < now() ? 'Ended' : p.from > now() ? 'Scheduled' : 'Live';
  const SC = { Live: 'delivered', Scheduled: 'new', Ended: 'mute', Paused: 'refunded' };
  const when = p => { const f = d => new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); return `${f(p.from)} to ${f(p.to)}`; };
  const L = () => Q.promos.filter(p => ctx.store === 'all' || p.stores.includes(ctx.store));
  let composing = false;
  const cats = catNames();
  const draw = () => {
    const live = L().filter(p => status(p) === 'Live');
    v.innerHTML = head('Offers', `${scopeName()} · discounts run per store. An offer only shows in the app for customers served by the stores it is on.`, `<button class="btn btn-pri" id="newP"><span class="shine"></span>${I('plus', 2)}New offer</button>`)
    + kpis([['Live now', live.length, 'running in the app', ''], ['Orders with a promotion', nf.format(L().reduce((a, p) => a + p.orders, 0)), 'over their whole run', ''], ['Average uplift', (live.reduce((a, p) => a + p.uplift, 0) / Math.max(1, live.length)).toFixed(0) + '%', 'more units than the week before', ''], ['Scheduled', L().filter(p => status(p) === 'Scheduled').length, 'starting later', '']])
    + (composing ? `<div class="card mt compose rise"><div class="card-h"><h2>New offer</h2></div><div class="form">
      <label><span>Name</span><input id="pN" value="Weekend dairy deal"></label>
      <label><span>Type</span><select id="pT">${['Category discount', 'Flash sale', 'Multi-buy', 'Bundle', 'Free delivery'].map(x => `<option>${x}</option>`).join('')}</select></label>
      <label><span>Applies to</span><select id="pC">${cats.map(x => `<option>${x}</option>`).join('')}</select></label>
      <label><span>Discount</span><input id="pD" value="15% off"></label>
      <label><span>Starts</span><input id="pF" type="datetime-local" value="${new Date(Q.today0 + DAY + 8 * 36e5 + 4 * 36e5).toISOString().slice(0, 16)}"></label>
      <label><span>Ends</span><input id="pE" type="datetime-local" value="${new Date(Q.today0 + 3 * DAY + 4 * 36e5).toISOString().slice(0, 16)}"></label>
      <fieldset><span>Stores</span><div class="zchips">${Q.stores.map(s => `<button class="zc" aria-pressed="${inScope(s.id)}" data-s="${s.id}">${s.name}</button>`).join('')}</div></fieldset></div>
      <div class="confirm-f"><span class="muted">Shows in the app from the start time, for customers of the stores picked.</span><button class="btn btn-ghost btn-sm" id="pX">Cancel</button><button class="btn btn-pri btn-sm" id="pGo"><span class="shine"></span>Schedule offer</button></div></div>` : '')
    + `<div class="vwrap mt rise" style="--i:6"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Promotion</th><th>Status</th><th class="hide-m">When</th><th>Stores</th><th class="right hide-m">Orders</th><th class="right hide-m">Uplift</th><th>On</th></tr></thead><tbody>${L().map(p => `<tr data-id="${p.id}"><td><div><b style="color:var(--ink)">${esc(p.name)}</b><div class="sku">${p.type} · ${esc(p.scope)} · ${esc(p.disc)}</div></div></td><td>${tag(SC[status(p)], status(p))}</td><td class="hide-m">${when(p)}</td><td><div class="pxs">${p.stores.map(s => `<span class="${inScope(s) && ctx.store !== 'all' ? 'cur' : ''}">${storeName(s)}</span>`).join('')}</div></td><td class="right hide-m num">${nf.format(p.orders)}</td><td class="right hide-m num">${p.uplift ? '+' + p.uplift + '%' : 'None yet'}</td><td><button class="tog" role="switch" aria-checked="${p.on}" aria-label="${esc(p.name)} on"></button></td></tr>`).join('')}</tbody></table></div></div>`;
    $('#newP').addEventListener('click', () => { composing = true; draw(); });
    if (composing) {
      $$('.zc', v).forEach(b => b.addEventListener('click', () => b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true')));
      $('#pX').addEventListener('click', () => { composing = false; draw(); });
      $('#pGo').addEventListener('click', () => { const st = $$('.zc[aria-pressed="true"]', v).map(b => b.dataset.s), f0 = +new Date($('#pF').value), e0 = +new Date($('#pE').value), say = $('.confirm-f .muted', v);
        const bad = !$('#pD').value.trim() ? 'Enter the discount, for example 15% off' : !st.length ? 'Pick at least one store' : !(f0 && e0) ? 'Pick a start and an end time' : e0 <= f0 ? 'The end must be after the start' : '';
        if (bad) { say.textContent = bad; say.classList.add('c-bad'); return; }
        Q.promos.unshift({ id: 'PR' + (Q.promos.length + 1), name: $('#pN').value.trim() || 'New offer', type: $('#pT').value, scope: $('#pC').value, disc: $('#pD').value.trim(), stores: st, from: +new Date($('#pF').value), to: +new Date($('#pE').value), on: true, orders: 0, uplift: 0 }); composing = false; draw(); });
    }
    $('tbody', v).addEventListener('click', e => { const t = e.target.closest('.tog'); if (!t) return; const p = Q.promos.find(x => x.id === t.closest('tr').dataset.id); p.on = !p.on; draw(); });
  };
  draw();
}

/* ---------- DISPATCH AND SETTINGS ---------- */
function settings(v) {
  const T = todayOrders().filter(o => inScope(o.store));
  const D = T.filter(o => o.status === 'delivered');
  const avg = f => D.length ? D.reduce((a, o) => a + f(o), 0) / D.length : 0;
  const nearest = pct(T.filter(o => !o.skipped.length).length, T.length);
  const rerouted = T.filter(o => o.skipped.length).length;
  const aShare = pct(D.reduce((a, o) => a + o.items.filter(it => shelfOf(it.p).z === 'A').length, 0), D.reduce((a, o) => a + o.items.length, 0));
  const act = A.scopedActive();
  if (!Q.rules) Q.rules = { auto: true, reroute: true, batch: false, risk: true, radius: 3.5 };
  const R = Q.rules;
  const num = (k, l, val, unit, min, max, step, hint) => `<div class="set-r"><div><b>${l}</b><span>${hint}</span></div><div class="stepper" data-k="${k}"><button data-d="-1" aria-label="Less">${I('down', 2.2)}</button><span class="num"><b>${val}</b> ${unit}</span><button data-d="1" aria-label="More">${I('up', 2.2)}</button></div><span class="saved">Saved</span></div>`;
  const tg = (k, l, hint) => `<div class="set-r"><div><b>${l}</b><span>${hint}</span></div><button class="tog" role="switch" data-t="${k}" aria-checked="${R[k]}" aria-label="${l}"></button><span class="saved">Saved</span></div>`;
  v.innerHTML = '<div id="setW">' + head('Delivery rules', `${scopeName()} · the rules that keep every order inside ${Q.TARGET} minutes. Changes apply to the whole panel straight away.`)
  + `<div class="card-h rise" style="--i:1;margin-bottom:10px"><h2>How we hit ${Q.TARGET} minutes</h2><span class="sub">live numbers for today</span></div>
  <section class="how rise" style="--i:1">
    <div class="card hw"><span class="n">1</span><h3>Nearest store with stock</h3><p>The order goes to the closest dark store that has every item. A store out of an item, overloaded or paused is skipped.</p><div class="hw-m"><b class="num">${nearest.toFixed(0)}%</b><span>went to the nearest store · ${rerouted} skipped one</span></div></div>
    <div class="card hw"><span class="n">2</span><h3>Short pick path</h3><p>Best sellers sit in zone A next to the packing bench and every pick list prints in shelf order.</p><div class="hw-m"><b class="num">${fmtMS(avg(o => (o.ts.pack - o.ts.acc) / MIN))}</b><span>average pick · ${aShare.toFixed(0)}% of picks from zone A</span></div></div>
    <div class="card hw"><span class="n">3</span><h3>Closest free rider</h3><p>When an order is packed, dispatch hands it to the nearest free rider at that store, without anyone choosing.</p><div class="hw-m"><b class="num">${fmtMS(avg(o => (o.ts.out - o.ts.pack) / MIN))}</b><span>average wait for a rider</span></div></div>
    <div class="card hw"><span class="n">4</span><h3>Tracked live, flagged early</h3><p>Every order has a predicted arrival. If it goes past ${Q.TARGET} minutes the order is flagged before it is late.</p><div class="hw-m"><b class="num">${act.filter(A.isRisk).length + act.filter(A.isLate).length}</b><span>flagged right now · <a class="link" href="#orders?f=late">see them</a></span></div></div>
  </section>
  <section class="grid g-split mt">
    <div class="card rise" style="--i:3"><div class="card-h"><h2>Promise and step targets</h2></div>
      ${num('TARGET', 'Delivery promise', Q.TARGET, 'min', 10, 30, 1, 'shown to customers at checkout')}
      ${num('new', 'Placed to picking', Q.stageStd.new, 'min', 1, 5, 1, 'a picker opens the order')}
      ${num('accepted', 'Picking', Q.stageStd.accepted, 'min', 1, 8, 1, 'all items in the bag')}
      ${num('packing', 'Packed to rider', Q.stageStd.packing, 'min', 1, 5, 1, 'rider leaves the store')}
      ${num('out', 'Ride', Q.stageStd.out, 'min', 5, 20, 1, 'store to door, the longest step')}
    </div>
    <div class="card rise" style="--i:4"><div class="card-h"><h2>Dispatch rules</h2></div>
      ${tg('auto', 'Assign riders automatically', 'closest free rider at the store, as soon as the order is packed')}
      ${tg('reroute', 'Suggest a reroute when a store is overloaded', 'shows a one-tap reroute on Live operations')}
      ${num('overload', 'Overloaded at', Q.overload, '% load', 60, 120, 5, 'open orders against what the pickers can handle')}
      ${num('radius', 'Delivery radius', R.radius, 'km', 2, 6, .5, 'addresses further out are not offered 15 minutes')}
      ${tg('batch', 'Batch two orders on one ride', 'only when both stay inside the promise')}
      ${tg('risk', 'Flag orders at risk', 'predicted arrival past the promise')}
    </div>
  </section></div>`;
  $('#setW').addEventListener('click', e => {
    const b = e.target.closest('.stepper button'); if (b) { const s = b.closest('.stepper'), k = s.dataset.k, d = +b.dataset.d; const lim = { TARGET: [10, 30, 1], new: [1, 5, 1], accepted: [1, 8, 1], packing: [1, 5, 1], out: [5, 20, 1], overload: [60, 120, 5], radius: [2, 6, .5] }[k]; let val = k === 'TARGET' ? Q.TARGET : k === 'overload' ? Q.overload : k === 'radius' ? R.radius : Q.stageStd[k]; val = Math.max(lim[0], Math.min(lim[1], val + d * lim[2])); if (k === 'TARGET') Q.TARGET = val; else if (k === 'overload') Q.overload = val; else if (k === 'radius') R.radius = val; else Q.stageStd[k] = val; $('b', s).textContent = val; saved(s.parentElement.querySelector('.saved')); return; }
    const t = e.target.closest('.tog[data-t]'); if (t) { R[t.dataset.t] = !R[t.dataset.t]; t.setAttribute('aria-checked', R[t.dataset.t]); saved(t.parentElement.querySelector('.saved')); }
  });
}

Object.assign(A.VIEWS, { stores, inventory, riders, staff, categories, offers, settings });
})();
