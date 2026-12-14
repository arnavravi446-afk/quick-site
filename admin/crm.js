// Customers, support and campaigns. Shares helpers with admin.js through window.QA.
(function(){
'use strict';
const A = window.QA, Q = A.Q;
const { $, $$, esc, nf, aed, short, DAY, I, chip, tag, payTag, vtable, ago, now, ctx, scopeName, storeName, fmtMS, pct } = A;
const head = (h, p, act = '') => `<div class="head rise"><div><h1>${h}</h1><p>${p}</p></div><div class="sp"></div>${act}</div>`;
const kpis = (list, i0 = 1) => `<section class="grid g4">${list.map(([l, v, s, c], i) => `<div class="card kpi rise" style="--i:${i0 + i};padding:16px"><div class="top-l">${l}</div><div class="big num" style="font-size:26px${c ? ';color:var(--' + c + ')' : ''}">${v}</div><div class="cap"><span>${s}</span></div></div>`).join('')}</section>`;
const tabs = (id, items, cur) => `<div class="toolbar rise" style="--i:5"><div class="tabs" role="tablist" id="${id}">${items.map(([k, l, c]) => `<button class="tab" role="tab" data-k="${k}" aria-selected="${k === cur}">${l}${c != null ? `<span class="c num">${short(c)}</span>` : ''}</button>`).join('')}</div></div>`;
const onTabs = (id, fn) => $('#' + id).addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; $$('#' + id + ' .tab').forEach(x => x.setAttribute('aria-selected', x === b)); fn(b.dataset.k); });
const fmtDay = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const daysAgo = t => { const d = Math.floor((now() - t) / DAY); return d <= 0 ? 'Today' : d === 1 ? 'Yesterday' : d + ' days ago'; };

/* ---------- segments ---------- */
const SEG = { vip: ['VIP', 'delivered'], regular: ['Regular', 'out'], occasional: ['Occasional', 'accepted'], new: ['New', 'new'], risk: ['At risk', 'packing'], lapsed: ['Lapsed', 'cancelled'], none: ['No order yet', 'mute'] };
function stats(c) {
  if (c._k === c.orders.length + ':' + Q.orders.length) return c._s;
  const live = c.orders.filter(o => o.status !== 'cancelled');
  const n15 = live.length, n = c.past + n15, ltv = c.pastSpend + live.reduce((a, o) => a + o.total, 0);
  const last = n15 ? live[0].t : c.past ? c.lastPast : null;
  const every = n15 >= 2 ? (live[0].t - live[n15 - 1].t) / DAY / (n15 - 1) : n > 1 ? (now() - c.joined) / DAY / n : null;
  const age = (now() - c.joined) / DAY;
  const seg = !n ? 'none' : age < 30 ? 'new' : ltv >= 2500 ? 'vip' : n15 === 0 ? ((now() - last) / DAY > 45 ? 'lapsed' : 'risk') : n15 >= 3 ? 'regular' : 'occasional';
  c._k = c.orders.length + ':' + Q.orders.length;
  c._s = { n, n15, ltv, last, every, seg, basket: n ? ltv / n : 0 };
  return c._s;
}
/* when they last ordered: works next to the loyalty groups above, so "VIP who ordered this week" is one click */
const LAST = [['any', 'Any time', ''], ['today', 'Today', 'Ordered today'], ['week', 'This week', 'Ordered in the last 7 days'], ['month', 'This month', 'Ordered in the last 30 days'], ['quiet30', 'Not in 30 days', 'No order for 30 days or more'], ['quiet90', 'Not in 90 days', 'No order for 90 days or more'], ['never', 'Never ordered', 'Signed up but never ordered']];
const LASTN = Object.fromEntries(LAST.map(x => [x[0], x[1]]));
const inLast = (s, w) => { if (w === 'any' || !w) return true; if (w === 'never') return !s.last; if (!s.last) return false; const d = (now() - s.last) / DAY;
  return w === 'today' ? s.last >= Q.today0 : w === 'week' ? d <= 7 : w === 'month' ? d <= 30 : w === 'quiet30' ? d >= 30 : w === 'quiet90' ? d >= 90 : true; };
const audName = (seg, w) => (seg === 'all' ? 'All customers' : SEG[seg][0]) + (w && w !== 'any' ? ' · ' + (LAST.find(x => x[0] === w) || [, , ''])[2].toLowerCase() : '');
const zoneOf = c => Q.pos[c.area].store;
const C = () => ctx.store === 'all' ? Q.customers : Q.customers.filter(c => zoneOf(c) === ctx.store);
const segTag = s => tag(SEG[s][1], SEG[s][0]);
const everyTxt = d => d == null ? 'Not yet' : d < 1.5 ? 'Every day' : 'Every ' + Math.round(d) + ' days';

/* ---------- CUSTOMERS ---------- */
function customers(v, q) {
  let seg = SEG[q.seg] ? q.seg : 'all', last = LASTN[q.last] ? q.last : 'any', text = '';
  const list = C(), ss = list.map(c => [c, stats(c)]);
  const cnt = k => ss.filter(x => (k === 'all' || x[1].seg === k) && inLast(x[1], last)).length;
  const cntL = w => ss.filter(x => (seg === 'all' || x[1].seg === seg) && inLast(x[1], w)).length;
  const active = ss.filter(x => x[1].n15 > 0).length;
  const repeat = pct(ss.filter(x => x[1].n >= 2).length, ss.filter(x => x[1].n >= 1).length);
  const avgL = ss.reduce((a, x) => a + x[1].ltv, 0) / Math.max(1, ss.filter(x => x[1].n).length);
  v.innerHTML = head('Customers', `${scopeName()} · profiles, order history and how often people come back`, `<button class="btn btn-ghost" id="custExp">${I('download')}Export</button><button class="btn btn-pri" id="custSend" type="button"><span class="shine"></span>${I('send', 2)}<span id="custSendT">Send a campaign</span></button>`)
  + kpis([['Customers', nf.format(list.length), `${nf.format(ss.filter(x => x[1].seg === 'new').length)} joined in the last 30 days`, ''], ['Ordered in 15 days', nf.format(active), pct(active, list.length).toFixed(0) + '% of all customers', ''], ['Come back for more', repeat.toFixed(1) + '%', 'have ordered at least twice', ''], ['Lifetime value', aed(avgL, 0), 'average per customer who ordered', '']])
  + `<div class="card-h mt rise" style="--i:5;margin-bottom:10px"><h2>Recent orders</h2><span class="sub">who ordered when. Pick a group to see the people and send them a campaign</span></div>
  <section class="grid g6" id="rCards">${LAST.slice(1).map(([k, l, d]) => `<button type="button" class="card rc rise" style="--i:5" data-last="${k}" aria-pressed="${k === last}"><span class="rc-l">${l}</span><b class="num" data-n></b><span class="rc-d">${d}</span></button>`).join('')}</section>`
  + `<section class="grid g-chart mt"><div class="card rise" style="--i:5"><div class="card-h"><h2>How often customers reorder</h2><span class="sub">customers with 2 or more orders in 15 days</span></div><div class="chart" id="cFreq"></div></div>
    <div class="card rise" style="--i:6"><div class="card-h"><h2>Value by segment</h2><span class="sub">average lifetime spend</span></div><div class="hbars" id="cSeg"></div></div></section>
  <div class="mt"></div><p class="flt-l rise" style="--i:5">Loyalty</p>` + tabs('sgTabs', [['all', 'All', cnt('all')], ['vip', 'VIP', cnt('vip')], ['regular', 'Regular', cnt('regular')], ['occasional', 'Occasional', cnt('occasional')], ['new', 'New', cnt('new')], ['risk', 'At risk', cnt('risk')], ['lapsed', 'Lapsed', cnt('lapsed')]], seg)
  + `<p class="flt-l rise" style="--i:5">Recent orders</p>` + tabs('lsTabs', LAST.map(([k, l]) => [k, l, cntL(k)]), last)
  + `<div class="toolbar rise" style="--i:6"><label class="field">${I('search')}<input id="cq" placeholder="Name, phone or area"></label><span class="sp"></span><span class="sub-t">Click a customer to open the profile</span></div><div id="chost" class="rise" style="--i:7"></div>`;
  // reorder frequency
  const b = [['Every 1 to 2 days', 0, 2.5], ['3 to 4 days', 2.5, 4.5], ['5 to 7 days', 4.5, 7.5], ['8 to 10 days', 7.5, 10.5], ['11 days or more', 10.5, 99]];
  const fr = ss.filter(x => x[1].n15 >= 2);
  A.barChart($('#cFreq'), { values: b.map(([, lo, hi]) => fr.filter(x => x[1].every >= lo && x[1].every < hi).length), labels: ['1 to 2 d', '3 to 4 d', '5 to 7 d', '8 to 10 d', '11+ d'], full: b.map(x => x[0]), fmt: x => nf.format(x) + ' customers', name: 'Customers', hiLast: false, h: 200 });
  const sv = ['vip', 'regular', 'occasional', 'new', 'risk', 'lapsed'].map(k => { const l = ss.filter(x => x[1].seg === k); return [k, l.length ? l.reduce((a, x) => a + x[1].ltv, 0) / l.length : 0, l.length]; });
  const mx = Math.max(...sv.map(x => x[1]), 1);
  $('#cSeg').innerHTML = sv.map(([k, a, n], i) => `<div class="hb"><span class="n">${SEG[k][0]} <span class="muted">${nf.format(n)}</span></span><span class="track"><b style="--w:${a / mx * 100}%;animation-delay:${i * 70}ms"></b></span><span class="v num">${short(a)}</span></div>`).join('');
  const rows = () => ss.filter(([c, s]) => (seg === 'all' || s.seg === seg) && inLast(s, last) && (!text || (c.name + ' ' + c.phone + ' ' + c.area).toLowerCase().includes(text))).map(([c, s]) => ({ id: c.id, c, name: c.name, area: c.area, seg: s.seg, n: s.n, ltv: s.ltv, basket: s.basket, every: s.every == null ? 999 : s.every, last: s.last || 0, pref: c.pref }));
  const api = vtable($('#chost'), {
    cols: [{ label: 'Customer', sort: 'name' }, { label: 'Area', sort: 'area', cls: 'hide-m' }, { label: 'Segment', sort: 'seg' }, { label: 'Orders', sort: 'n', cls: 'right' }, { label: 'Lifetime value', sort: 'ltv', cls: 'right' }, { label: 'Avg basket', sort: 'basket', cls: 'right hide-m' }, { label: 'Reorders', sort: 'every', cls: 'hide-m' }, { label: 'Last order', sort: 'last' }, { label: 'Pays with', sort: 'pref', cls: 'hide-m' }],
    rows: rows(),
    row: r => `<tr class="r" data-id="${r.id}"><td><div class="who"><span class="ini">${r.c.ini}</span><span><b style="color:var(--ink)">${esc(r.name)}</b></span></div></td><td class="hide-m">${r.area}</td><td>${segTag(r.seg)}</td><td class="right num">${r.n}</td><td class="right num strong">${aed(r.ltv, 0)}</td><td class="right num hide-m">${r.n ? aed(r.basket) : 'None'}</td><td class="hide-m">${everyTxt(r.every === 999 ? null : r.every)}</td><td>${r.last ? daysAgo(r.last) : 'Never'}</td><td class="hide-m">${payTag(r.pref)}</td></tr>`,
    onRow: id => openCustomer(id)
  });
  const counts = () => {   /* each row of tabs counts inside the other's choice */
    $$('#sgTabs .tab').forEach(b => { const c = $('.c', b); if (c) c.textContent = short(cnt(b.dataset.k)); });
    $$('#lsTabs .tab').forEach(b => { const c = $('.c', b); if (c) c.textContent = short(cntL(b.dataset.k)); });
    $$('#rCards .rc').forEach(b => { $('[data-n]', b).textContent = nf.format(cntL(b.dataset.last)); b.setAttribute('aria-pressed', b.dataset.last === last); });
    const n = rows().length; $('#custSendT').textContent = `Send a campaign to ${nf.format(n)}`; $('#custSend').disabled = !n;
    history.replaceState(null, '', `#customers${seg !== 'all' || last !== 'any' ? `?seg=${seg}&last=${last}` : ''}`);
  };
  onTabs('sgTabs', k => { seg = k; api.set(rows()); counts(); });
  onTabs('lsTabs', k => { last = k; api.set(rows()); counts(); });
  $('#rCards').addEventListener('click', e => { const b = e.target.closest('.rc'); if (!b) return;
    last = b.dataset.last === last ? 'any' : b.dataset.last;   /* a second click clears it */
    $$('#lsTabs .tab').forEach(x => x.setAttribute('aria-selected', x.dataset.k === last)); api.set(rows()); counts();
    $('#main').scrollTo({ top: $('#lsTabs').getBoundingClientRect().top - $('#main').getBoundingClientRect().top + $('#main').scrollTop - 90, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
  $('#custSend').addEventListener('click', () => { location.hash = `#campaigns?seg=${seg}&last=${last}`; });
  counts();
  $('#custExp').addEventListener('click', () => A.downloadCSV(`quick-customers-${seg}-${last}-${new Date().toISOString().slice(0, 10)}.csv`, [['Customer', 'Phone', 'Area', 'Segment', 'Orders', 'Lifetime value AED', 'Last order']].concat(rows().map(r => [r.c.name, r.c.phone, r.c.area, (SEG[r.seg] || [r.seg])[0], r.c._s.n, r.c._s.ltv.toFixed(2), r.c._s.last ? new Date(r.c._s.last).toLocaleDateString('en-GB') : '']))));
  let tq; $('#cq').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { text = e.target.value.trim().toLowerCase(); api.set(rows()); }, 120); });
}

let custPanel = null, custNote = '';
function openCustomer(id, keep) {
  const c = Q.custById[id]; if (!c) return;
  if (!keep) { custPanel = null; custNote = ''; }
  const s = stats(c), st = Q.storeById[zoneOf(c)];
  A.openSheet(`
  <div class="sheet-h"><span class="ini lg">${c.ini}</span><div style="flex:1"><h3>${esc(c.name)}</h3><p>Customer since ${fmtDay(c.joined)} · ${c.id}</p><div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${segTag(s.seg)}${c.tickets.some(t => t.status !== 'resolved') ? tag('pending', 'Open ticket') : ''}</div></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b">
    ${custNote ? `<div class="note-ok">${I('check', 2.2)}<span>${custNote}</span></div>` : ''}
    <div class="pk four"><div class="pkx"><span class="l">Orders</span><b class="num">${s.n}</b></div><div class="pkx"><span class="l">Lifetime</span><b class="num">${short(s.ltv)}</b></div><div class="pkx"><span class="l">Basket</span><b class="num">${Math.round(s.basket)}</b></div><div class="pkx"><span class="l">Reorders</span><b class="num">${s.every == null ? 'None' : Math.max(1, Math.round(s.every)) + 'd'}</b></div></div>
    <dl class="kv" style="margin-top:16px"><dt>Phone</dt><dd>${c.phone}</dd><dt>Home</dt><dd>${c.area}, Sharjah</dd>${c.work ? `<dt>Work</dt><dd>${c.work}, Sharjah</dd>` : ''}<dt>Served by</dt><dd>${st.name} store, ${Q.areaKm(c.area, st).toFixed(1)} km</dd><dt>Pays with</dt><dd>${payTag(c.pref)}</dd><dt>Last order</dt><dd>${s.last ? daysAgo(s.last) : 'Never'}</dd></dl>
    <div class="sec"><div class="sec-h"><p class="sec-t">Preferences</p></div><div class="prefs">${c.prefs.map((p, i) => `<span class="pref">${esc(p)}<button data-rmp="${i}" aria-label="Remove ${esc(p)}">${I('x', 2.4)}</button></span>`).join('')}${custPanel === 'pref' ? `<span class="pref add"><input id="prIn" placeholder="e.g. Call on arrival" maxlength="40"><button id="prGo" aria-label="Add preference">${I('check', 2.4)}</button></span>` : `<button class="pref add" data-cp="pref">${I('plus', 2.2)}Add</button>`}</div></div>
    ${c.notes.length ? `<div class="sec"><p class="sec-t">Notes</p>${c.notes.map(n => `<p class="cnote">${esc(n)}</p>`).join('')}</div>` : ''}
    <div class="sec"><div class="sec-h"><p class="sec-t">Order history</p><span class="sub">${c.orders.length} in 15 days${c.past ? `, ${c.past} before` : ''}</span></div><div class="list">${c.orders.slice(0, 8).map(o => `<button class="li li-btn" data-o="${o.id}"><div class="main-t"><b>${o.id} · ${aed(o.total)}</b><span>${ago(o.t)} · ${o.count} item${o.count > 1 ? 's' : ''} · ${storeName(o.store)}${o.status === 'delivered' ? ' · ' + fmtMS(A.delMin(o)) : ''}</span></div><div class="end">${chip(o.status)}</div></button>`).join('') || '<p class="muted">No orders in the last 15 days.</p>'}</div></div>
    ${c.tickets.length ? `<div class="sec"><p class="sec-t">Support</p><div class="list">${c.tickets.map(t => `<button class="li li-btn" data-t="${t.id}"><div class="main-t"><b>${t.type}</b><span>${t.id} · ${ago(t.t)} · ${t.oid}</span></div><div class="end">${tkTag(t.status)}</div></button>`).join('')}</div></div>` : ''}
    ${custPanel === 'coupon' ? `<div class="sec confirm"><p class="sec-t">Send a coupon by push</p><div class="alt">${Q.coupons.filter(x => x.on).map(x => `<button class="alt-i" data-cpn="${x.code}"><b>${x.code}</b><span>${x.disc}${x.min ? ', min AED ' + x.min : ''}</span>${I('send')}</button>`).join('')}</div></div>` : ''}
    ${custPanel === 'note' ? `<div class="sec confirm"><p class="sec-t">Add a note</p><textarea id="ntIn" rows="3" placeholder="Visible to the support team only"></textarea><div class="confirm-f"><span></span><button class="btn btn-ghost btn-sm" data-cp="">Cancel</button><button class="btn btn-pri btn-sm" id="ntGo">Save note</button></div></div>` : ''}
  </div>
  <div class="sheet-f"><button class="btn btn-pri" data-cp="coupon"><span class="shine"></span>${I('offers')}Send coupon</button><button class="btn btn-ghost" data-cp="note">${I('edit')}Note</button><a class="btn btn-ghost" href="tel:${String(c.phone).replace(/[^\d+]/g, '')}">${I('phone')}Call</a></div>`, () => {
    const sh = $('#sheet'), redo = n => { if (n) custNote = n; openCustomer(id, true); };
    sh.onclick = e => {
      const p = e.target.closest('[data-cp]'); if (p) { custPanel = custPanel === p.dataset.cp ? null : p.dataset.cp || null; redo(); if (custPanel === 'pref') $('#prIn').focus(); if (custPanel === 'note') $('#ntIn').focus(); return; }
      const rm = e.target.closest('[data-rmp]'); if (rm) { c.prefs.splice(+rm.dataset.rmp, 1); redo(); return; }
      if (e.target.closest('#prGo')) { const val = $('#prIn').value.trim(); if (val) c.prefs.push(val); custPanel = null; redo(); return; }
      if (e.target.closest('#ntGo')) { const val = $('#ntIn').value.trim(); if (val) c.notes.unshift(val); custPanel = null; redo(val ? 'Note saved.' : ''); return; }
      const cp = e.target.closest('[data-cpn]'); if (cp) { custPanel = null; redo(`${cp.dataset.cpn} sent to ${c.name.split(' ')[0]} by push.`); return; }
      const o = e.target.closest('[data-o]'); if (o) { A.openOrder(o.dataset.o); return; }
      const t = e.target.closest('[data-t]'); if (t) openTicket(t.dataset.t);
    };
    sh.onkeydown = e => { if (e.key === 'Enter' && e.target.id === 'prIn') $('#prGo').click(); };
  });
}

/* ---------- SUPPORT ---------- */
const TKS = { open: ['Open', 'cancelled'], waiting: ['Waiting on customer', 'packing'], resolved: ['Resolved', 'delivered'] };
const tkTag = s => tag(TKS[s][1], TKS[s][0]);
const tkOrder = t => A.byId(t.oid);
const tkStore = t => { const o = tkOrder(t); return o ? o.store : null; };
function thread(t) {
  const o = tkOrder(t), first = Q.custById[t.cid].name.split(' ')[0];
  const lines = {
    'Missing item': `Hi, the ${t.item} was not in my bag.`, 'Damaged item': `The ${t.item} arrived damaged, the pack was split.`,
    'Late delivery': `My order took ${o ? fmtMS(A.delMin(o)) : 'over 20'} minutes. The app said 15.`, 'Wrong item': `I ordered ${t.item} but got something else.`,
    'Refund request': `Can I get a refund for the ${t.item}? It was not fresh.`, 'Payment issue': `I think I was charged twice for ${t.oid}.`, 'Rider conduct': `The rider was rude at the door and did not wait.`
  };
  const m = [{ who: 'c', t: t.t, x: lines[t.type] }, { who: 'b', t: t.t + 6e4, x: `Thanks ${first}, I have passed this to the Quick team with ticket ${t.id}. Someone will reply here shortly.` }];
  if (t.agent) m.push({ who: 'a', name: t.agent, t: t.t + 1.8 * 6e4 * 3, x: `Hi ${first}, I am sorry about that. I am checking ${t.oid} with the ${o ? storeName(o.store) : ''} store now.` });
  if (t.status === 'resolved') m.push({ who: 'a', name: t.agent || 'Divya', t: t.t + 25 * 6e4, x: t.type === 'Late delivery' ? 'We have added SORRY10 to your account for next time.' : 'We have refunded the item to your original payment method.' }, { who: 'c', t: t.t + 30 * 6e4, x: 'Thank you.' });
  return m.concat(t.msgs || []);
}
function support(v, q) {
  let f = q.f || 'open', type = null;
  const L = () => Q.tickets.filter(t => ctx.store === 'all' || tkStore(t) === ctx.store);
  const resolvedToday = L().filter(t => t.status === 'resolved' && t.t >= Q.today0).length;
  const refundsToday = Q.orders.filter(o => o.refunded && o.t >= Q.today0 - DAY).reduce((a, o) => a + o.refunded, 0) + L().filter(t => t.type === 'Refund request' && t.status === 'resolved' && t.t >= Q.today0).length * 14.5;
  v.innerHTML = head('Support', `${scopeName()} · tickets from app chat, WhatsApp and calls, each linked to its order`)
  + kpis([['Open', L().filter(t => t.status === 'open').length, L().filter(t => t.status === 'open' && t.pri === 'High').length + ' high priority', L().filter(t => t.status === 'open').length ? 'bad' : ''], ['Waiting on customer', L().filter(t => t.status === 'waiting').length, 'reply sent', ''], ['Resolved today', resolvedToday, 'first reply in 1:48 on average', ''], ['Refunded today', aed(refundsToday, 0), 'items and fees', '']])
  + `<div class="mt"></div>` + tabs('tkTabs', [['open', 'Open', L().filter(t => t.status === 'open').length], ['waiting', 'Waiting', L().filter(t => t.status === 'waiting').length], ['resolved', 'Resolved', L().filter(t => t.status === 'resolved').length], ['all', 'All', L().length]], f)
  + `<div class="toolbar rise" style="--i:6">${['Missing item', 'Damaged item', 'Late delivery', 'Wrong item', 'Refund request', 'Payment issue', 'Rider conduct'].map(x => `<button class="fchip" data-ty="${x}" aria-pressed="false">${x}</button>`).join('')}</div>
  <div class="vwrap rise" style="--i:7"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Ticket</th><th>Customer</th><th>Issue</th><th class="hide-m">Order</th><th class="hide-m">Channel</th><th>Opened</th><th>Status</th></tr></thead><tbody id="tkT"></tbody></table></div></div>`;
  const draw = () => { const l = L().filter(t => (f === 'all' || t.status === f) && (!type || t.type === type)); $('#tkT').innerHTML = l.map(t => `<tr class="r" data-id="${t.id}"><td class="strong">${t.id}${t.pri === 'High' ? ' <span class="pri">High</span>' : ''}</td><td><div class="who"><span class="ini">${Q.custById[t.cid].ini}</span>${esc(Q.custById[t.cid].name)}</div></td><td>${t.type}</td><td class="hide-m">${t.oid}</td><td class="hide-m">${t.channel}</td><td>${ago(t.t)}</td><td>${tkTag(t.status)}</td></tr>`).join('') || `<tr><td colspan="7"><div class="empty">${I('check')}No tickets here.</div></td></tr>`; };
  draw();
  onTabs('tkTabs', k => { f = k; draw(); });
  $$('[data-ty]', v).forEach(b => b.addEventListener('click', () => { type = type === b.dataset.ty ? null : b.dataset.ty; $$('[data-ty]', v).forEach(x => x.setAttribute('aria-pressed', x.dataset.ty === type)); draw(); }));
  $('#tkT').addEventListener('click', e => { const r = e.target.closest('tr[data-id]'); if (r) openTicket(r.dataset.id); });
  A.onChange = null; tkRedraw = draw; A.onCleanup(() => { tkRedraw = null; });
}
let tkRedraw = null, tkNote = '';
function openTicket(id, keep) {
  const t = Q.tickets.find(x => x.id === id); if (!t) return;
  if (!keep) tkNote = '';
  const o = tkOrder(t), c = Q.custById[t.cid];
  const item = o ? o.items.find(it => Q.products[it.p].name === t.item) || o.items[0] : null;
  const itemAmt = item ? Q.priceAt(Q.products[item.p], o.store) * item.q : 0;
  const quick = { 'Missing item': 'Sorry about the missing item. I have refunded it now.', 'Damaged item': 'Sorry it arrived damaged. I have refunded it to your card.', 'Late delivery': 'Sorry we were late. I have added SORRY10 to your account.', 'Wrong item': 'Sorry for the mix-up. A rider is bringing the right item now.', 'Refund request': 'Done, the refund is on its way.', 'Payment issue': 'I can see the second charge. It is reversed and will drop off in 3 to 5 days.', 'Rider conduct': 'Thank you for telling us. I have raised it with the rider lead.' }[t.type];
  A.openSheet(`
  <div class="sheet-h"><div style="flex:1"><h3>${t.type}</h3><p>${t.id} · ${t.channel} · ${ago(t.t)}</p><div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${tkTag(t.status)}${t.pri === 'High' ? tag('cancelled', 'High priority') : ''}</div></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b">
    ${tkNote ? `<div class="note-ok">${I('check', 2.2)}<span>${tkNote}</span></div>` : ''}
    ${o ? `<button class="ord-card" data-o="${o.id}"><div><b>${o.id}</b><span>${esc(c.name)} · ${storeName(o.store)} store · ${o.count} items · ${aed(o.total)}</span></div><div class="end">${o.status === 'delivered' ? `<span class="clk done ${A.delMin(o) > Q.TARGET ? 'over' : ''}">${fmtMS(A.delMin(o))}</span>` : chip(o.status)}${chip(o.pay)}</div></button>` : ''}
    <div class="thread">${thread(t).map(m => `<div class="msg ${m.who}"><span class="by">${m.who === 'c' ? esc(c.name.split(' ')[0]) : m.who === 'b' ? 'Quick assistant' : esc(m.name || 'You')} · ${new Date(m.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span><p>${esc(m.x)}</p></div>`).join('')}</div>
    ${t.status !== 'resolved' ? `<div class="reply"><div class="quick"><button class="pref add" data-q>${I('plus', 2.2)}${esc(quick)}</button></div><textarea id="rpIn" rows="3" placeholder="Reply to ${esc(c.name.split(' ')[0])}"></textarea><div class="confirm-f"><span class="muted">Sent in ${t.channel === 'Phone call' ? 'app chat' : t.channel}</span><button class="btn btn-pri btn-sm" id="rpGo"><span class="shine"></span>${I('send', 2)}Send</button></div></div>` : ''}
  </div>
  <div class="sheet-f">${o && item && o.pay !== 'refunded' && o.pay !== 'partial' && o.method !== 'cod' ? `<button class="btn btn-danger" id="tkRf">${I('refund')}Refund ${aed(itemAmt)}</button>` : ''}<button class="btn btn-ghost" id="tkCp">${I('offers')}SORRY10</button>${t.status !== 'resolved' ? `<button class="btn btn-pri" id="tkOk"><span class="shine"></span>${I('check', 2)}Resolve</button>` : `<button class="btn btn-ghost" id="tkRe">Reopen</button>`}</div>`, () => {
    const sh = $('#sheet'), redo = n => { if (n) tkNote = n; openTicket(id, true); if (tkRedraw) tkRedraw(); };
    sh.onclick = e => {
      if (e.target.closest('[data-q]')) { $('#rpIn').value = quick; $('#rpIn').focus(); return; }
      if (e.target.closest('#rpGo')) { const x = $('#rpIn').value.trim(); if (!x) return; (t.msgs = t.msgs || []).push({ who: 'a', name: 'You', t: now(), x }); t.status = 'waiting'; t.agent = t.agent || 'You'; redo('Reply sent.'); return; }
      if (e.target.closest('#tkRf')) { o.refunded = (o.refunded || 0) + itemAmt; o.pay = o.refunded >= o.total - .01 ? 'refunded' : 'partial'; o.refundReq = false; redo(`${aed(itemAmt)} refunded to the ${Q.methodName[o.method].toLowerCase()}.`); return; }
      if (e.target.closest('#tkCp')) { redo(`SORRY10 sent to ${c.name.split(' ')[0]}.`); return; }
      if (e.target.closest('#tkOk')) { t.status = 'resolved'; t.agent = t.agent || 'You'; redo('Ticket resolved.'); return; }
      if (e.target.closest('#tkRe')) { t.status = 'open'; redo(); return; }
      const ob = e.target.closest('[data-o]'); if (ob) A.openOrder(ob.dataset.o);
    };
  });
}

/* ---------- CAMPAIGNS ---------- */
function campaigns(v, q) {
  let tab = q.tab || 'campaigns', composing = !!q.seg, preset = SEG[q.seg] || q.seg === 'all' ? q.seg : 'risk', presetL = LASTN[q.last] ? q.last : 'any', sentNote = '';
  const ss = () => C().map(c => stats(c));
  const segSize = (k, w) => ss().filter(s => (k === 'all' || s.seg === k) && inLast(s, w)).length;
  const segOpts = [['all', 'All customers'], ['vip', 'VIP'], ['regular', 'Regular'], ['occasional', 'Occasional'], ['new', 'New'], ['risk', 'At risk'], ['lapsed', 'Lapsed']];
  const draw = () => {
    const live = Q.campaigns.filter(x => x.status === 'Live' || x.status === 'Ended');
    v.innerHTML = head('Campaigns', `${scopeName()} · push notifications, coupons and win-back offers, aimed at a group of customers`, `<button class="btn btn-pri" id="newC"><span class="shine"></span>${I('plus', 2)}New campaign</button>`)
    + kpis([['Pushes sent', nf.format(Q.campaigns.reduce((a, x) => a + x.sent, 0)), 'last 30 days', ''], ['Opened', (live.reduce((a, x) => a + x.open * x.sent, 0) / Math.max(1, live.reduce((a, x) => a + x.sent, 0))).toFixed(1) + '%', 'of pushes delivered', ''], ['Coupons redeemed', nf.format(Q.coupons.reduce((a, x) => a + x.used, 0)), 'across live codes', ''], ['Revenue from campaigns', aed(Q.campaigns.reduce((a, x) => a + x.rev, 0), 0), 'orders within 48 hours of a push', '']])
    + (sentNote ? `<div class="note-ok mt">${I('check', 2.2)}<span>${sentNote}</span></div>` : '')
    + (composing ? composer() : '')
    + `<div class="mt"></div>` + tabs('caTabs', [['campaigns', 'Campaigns', Q.campaigns.length], ['coupons', 'Coupons', Q.coupons.length], ['segments', 'Segments'], ['auto', 'Automations', Q.automations.filter(x => x.on).length]], tab)
    + `<div id="cah" class="rise" style="--i:6"></div>`;
    $('#newC').addEventListener('click', () => { composing = true; sentNote = ''; draw(); $('#cTitle').focus(); });
    if (composing) bindComposer();
    onTabs('caTabs', k => { tab = k; body(); });
    body();
  };
  const SC = { Live: 'delivered', Ended: 'mute', Scheduled: 'new', Draft: 'refunded' };
  const body = () => {
    const h = $('#cah');
    if (tab === 'campaigns') h.innerHTML = `<div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Campaign</th><th>Audience</th><th>Status</th><th class="right">Sent</th><th class="right hide-m">Opened</th><th class="right hide-m">Redeemed</th><th class="right">Revenue</th></tr></thead><tbody>${Q.campaigns.map(x => `<tr><td><div><b style="color:var(--ink)">${esc(x.name)}</b><div class="sku">${x.kind} · ${x.channel}${x.code ? ' · ' + x.code : ''}</div></div></td><td>${x.seg}</td><td>${tag(SC[x.status], x.status === 'Scheduled' && x.when ? 'Scheduled ' + new Date(x.when).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : x.status)}</td><td class="right num">${x.sent ? nf.format(x.sent) : 'None'}</td><td class="right hide-m num">${x.sent ? x.open.toFixed(1) + '%' : ''}</td><td class="right hide-m num">${x.redeem ? x.redeem.toFixed(1) + '%' : ''}</td><td class="right num strong">${x.rev ? aed(x.rev, 0) : ''}</td></tr>`).join('')}</tbody></table></div></div>`;
    else if (tab === 'coupons') { h.innerHTML = `<div class="vwrap"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Code</th><th>Discount</th><th class="right hide-m">Min basket</th><th>Used</th><th class="hide-m">Valid until</th><th class="hide-m">Stores</th><th>On</th></tr></thead><tbody>${Q.coupons.map((x, i) => `<tr data-i="${i}"><td><span class="code">${x.code}</span></td><td>${x.disc}</td><td class="right hide-m num">${x.min ? aed(x.min, 0) : 'None'}</td><td><div class="use"><span class="num">${nf.format(x.used)}${x.limit ? ' of ' + nf.format(x.limit) : ''}</span>${x.limit ? `<span class="share"><b style="width:${Math.min(100, x.used / x.limit * 100)}%"></b></span>` : ''}</div></td><td class="hide-m">${new Date(x.until).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</td><td class="hide-m">${x.stores}</td><td><button class="tog" role="switch" aria-checked="${x.on}" aria-label="${x.code} on"></button></td></tr>`).join('')}</tbody></table></div></div>`; h.onclick = e => { const t = e.target.closest('.tog'); if (!t) return; const x = Q.coupons[+t.closest('tr').dataset.i]; x.on = !x.on; t.setAttribute('aria-checked', x.on); }; }
    else if (tab === 'segments') { const all = ss(); h.innerHTML = `<section class="grid g4">${['vip', 'regular', 'occasional', 'new', 'risk', 'lapsed'].map(k => { const l = all.filter(s => s.seg === k); const ltv = l.length ? l.reduce((a, s) => a + s.ltv, 0) / l.length : 0; return `<div class="card segc"><div class="card-h">${segTag(k)}<span class="sp"></span><span class="sub">${pct(l.length, all.length).toFixed(0)}%</span></div><div class="big num">${nf.format(l.length)}</div><p class="muted">${{ vip: 'Spent AED 2,500 or more with us', regular: '3 or more orders in 15 days', occasional: '1 or 2 orders in 15 days', new: 'Joined in the last 30 days', risk: 'No order for 16 to 45 days', lapsed: 'No order for over 45 days' }[k]}</p><div class="segm"><span>Avg value <b class="num">${aed(ltv, 0)}</b></span></div><button class="btn btn-ghost btn-sm" data-seg="${k}">${I('send', 2)}Message them</button></div>`; }).join('')}</section>
      <p class="muted mt">To reach people by when they last ordered (today, this week, this month), use <a href="#customers" class="lnk">Customers, Recent orders</a>.</p>`;
      h.onclick = e => { const b = e.target.closest('[data-seg]'); if (b) { composing = true; preset = b.dataset.seg; presetL = b.dataset.last || 'any'; draw(); $('#main').scrollTo({ top: 0, behavior: 'smooth' }); } }; }
    else { h.innerHTML = `<div class="card">${Q.automations.map((x, i) => `<div class="set-r" data-i="${i}"><div><b>${x.name}</b><span>${x.seg} · ${x.offer}${x.on ? ` · sent ${x.last} times in 7 days` : ''}</span></div><button class="tog" role="switch" aria-checked="${x.on}" aria-label="${esc(x.name)}"></button></div>`).join('')}</div>`; h.onclick = e => { const t = e.target.closest('.tog'); if (!t) return; const x = Q.automations[+t.closest('[data-i]').dataset.i]; x.on = !x.on; t.setAttribute('aria-checked', x.on); }; }
  };
  const composer = () => `<div class="card mt compose rise"><div class="card-h"><h2>New campaign</h2><span class="sp"></span><button class="icon-btn" id="cX" aria-label="Close composer">${I('x')}</button></div>
    <div class="comp"><div class="form one">
      <div class="np-2"><label><span>Loyalty</span><select id="cSeg">${segOpts.map(([k, l]) => `<option value="${k}" ${k === preset ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label><span>Recent orders</span><select id="cLast">${LAST.map(([k, l]) => `<option value="${k}" ${k === presetL ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
      <label><span>Title</span><input id="cTitle" maxlength="50" value="${preset === 'risk' || preset === 'lapsed' || /quiet/.test(presetL) ? 'We miss you' : 'Fresh deals just landed'}"></label>
      <label><span>Message</span><textarea id="cMsg" rows="3" maxlength="140">${preset === 'risk' || preset === 'lapsed' || /quiet/.test(presetL) ? 'Your next basket is 20% off with BACK20. Delivered in 15 minutes.' : 'Fresh fish, fruit and dairy at your nearest Quick store. Delivered in 15 minutes.'}</textarea></label>
      <label><span>Coupon</span><select id="cCode"><option value="">No coupon</option>${Q.coupons.filter(x => x.on).map(x => `<option ${x.code === 'BACK20' && (preset === 'risk' || preset === 'lapsed' || /quiet/.test(presetL)) ? 'selected' : ''}>${x.code}</option>`).join('')}</select></label>
      <fieldset><span>When</span><div class="zchips" id="cWhen"><button class="zc" aria-pressed="true" data-w="now">Send now</button><button class="zc" aria-pressed="false" data-w="later">Tomorrow 10:00</button></div></fieldset>
    </div>
    <div class="phone" aria-hidden="true"><div class="ph-time">${new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</div><div class="ph-n"><div class="ph-h"><span class="ph-ic">Q</span>QUICK<span class="sp"></span>now</div><b id="pvT"></b><p id="pvM"></p></div></div></div>
    <div class="confirm-f"><span class="muted" id="cAud"></span><button class="btn btn-pri btn-sm" id="cGo"><span class="shine"></span>${I('send', 2)}Send</button></div></div>`;
  const bindComposer = () => {
    const sync = () => { $('#pvT').textContent = $('#cTitle').value || 'Title'; $('#pvM').textContent = $('#cMsg').value || 'Message'; const later = $('#cWhen [data-w="later"]').getAttribute('aria-pressed') === 'true'; const n = segSize($('#cSeg').value, $('#cLast').value); $('#cAud').textContent = n ? `${nf.format(n)} customers get this ${later ? 'tomorrow at 10:00' : 'now'}` : 'No customers match. Pick a wider group.'; $('#cGo').disabled = !n; $('#cGo').lastChild.textContent = later ? 'Schedule' : 'Send'; };
    ['cTitle', 'cMsg', 'cSeg', 'cLast'].forEach(id => { $('#' + id).addEventListener('input', sync); $('#' + id).addEventListener('change', sync); });
    $('#cWhen').addEventListener('click', e => { const b = e.target.closest('.zc'); if (!b) return; $$('#cWhen .zc').forEach(x => x.setAttribute('aria-pressed', x === b)); sync(); });
    $('#cX').addEventListener('click', () => { composing = false; draw(); });
    $('#cGo').addEventListener('click', () => { const k = $('#cSeg').value, w = $('#cLast').value, later = $('#cWhen [data-w="later"]').getAttribute('aria-pressed') === 'true', n = segSize(k, w), code = $('#cCode').value; if (!n) return; Q.campaigns.unshift({ id: 'CA' + (Q.campaigns.length + 1), name: $('#cTitle').value.trim() || 'Campaign', kind: code ? 'Push + coupon' : 'Push notification', seg: audName(k, w), channel: code ? 'Push + coupon' : 'Push', status: later ? 'Scheduled' : 'Live', sent: later ? 0 : n, open: 0, redeem: 0, rev: 0, code, when: later ? Q.today0 + DAY + 10 * 36e5 : 0 }); composing = false; sentNote = later ? `Scheduled for tomorrow at 10:00, ${nf.format(n)} customers.` : `Sent to ${nf.format(n)} customers.` + (/[?&]demo\b/.test(location.search) ? ` Mariam's phone shows it as a sample.` : '');
      if (!later) try { const bc = new BroadcastChannel('quick-push'); bc.postMessage({ title: $('#cTitle').value.trim() || 'Quick', msg: $('#cMsg').value.trim(), code }); bc.close(); } catch (e) { } tab = 'campaigns'; draw(); });
    sync();
  };
  draw();
}

A.openCustomer = openCustomer;
Object.assign(A.VIEWS, { customers, support, campaigns });
})();
