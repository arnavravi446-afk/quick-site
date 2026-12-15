// App home screen editor.
// Left: everything on the home screen (top parts, then blocks you can drag). Middle: the phone, showing the draft;
// tap anything on it to edit it, tap text again to type in place. Right: settings for what is picked.
// Changes go to a draft; Publish (now or at a time) sends them to the app. Storage: home/home-data.js (window.QuickHome).
(function () {
'use strict';
const A = window.QA, HS = window.QuickHome;
if (!A || !HS) return;
const { Q, $, $$, esc, I, openSheet, closeSheet, fieldErr, shrinkPhoto } = A;
const STAGE = !!(window.QuickOrders && QuickOrders.STAGE);
const sv = (p, sw = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const IC = {
  band: 'M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z', flash: 'M13 2 4 14h7l-1 8 9-12h-7z', slider: 'M3 5h18v11H3zM9 20h.01M12 20h.01M15 20h.01',
  tiles: 'M4 4h4v4H4zM10 4h4v4h-4zM16 4h4v4h-4zM4 12h4v4H4zM10 12h4v4h-4zM16 12h4v4h-4z', promo: 'M3 6h18v12H3zM7 10h7M7 14h4',
  ann: 'M3 10v4h3l5 4V6L6 10H3zM15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12', eta: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', hero: 'M3 4h18v10H3zM6 18h12M9 21h6',
  cats: 'M3 8h6v8H3zM11 8h4v8h-4zM17 8h4v8h-4z', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', look: 'M12 3a9 9 0 0 0 0 18c1.1 0 2-.9 2-2 0-.6-.3-1-.6-1.4-.3-.4-.4-.8-.4-1.1 0-1 .8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8zM7.5 11h.01M10 7.5h.01M14.5 7.5h.01',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', eyeOff: 'M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2',
  grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01', up: 'm6 15 6-6 6 6', dn: 'm6 9 6 6 6-6', undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-2', redo: 'm15 14 5-5-5-5M20 9H9a5 5 0 0 0 0 10h2',
  pen: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4', bin: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3', copy: 'M8 8h12v12H8zM4 16V4h12',
  clock: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', hist: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 8v4l3 2', spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01', phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2',
  check: 'M5 12l5 5L20 7', warn: 'M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z', plus: 'M12 5v14M5 12h14'
};
const TOP = [['ann', 'Announcement strip'], ['eta', 'Delivery line'], ['hero', 'Top banner'], ['cats', 'Category row'], ['tiles', 'Shortcut tiles'], ['search', 'Search words'], ['look', 'Colours']];
const TYPE = { band: 'Product band', flash: 'Flash sale', slider: 'Banner slider', tiles: 'Picture tiles', promo: 'Promo card' };
const MODE = [['pick', 'I pick'], ['best', 'Best sellers'], ['deals', 'Biggest discounts'], ['new', 'Newest'], ['cat', 'A category']];
const WHEN = [['', 'All day'], ['6-11', 'Morning, 6 to 11'], ['11-17', 'Afternoon, 11 to 5'], ['17-23', 'Evening, 5 to 11'], ['22-6', 'Late night, 10 to 6'], ['custom', 'Pick the hours…']];
const MAXLEN = { t: 30, s: 40, p: 70, btn: 18, big: 8, tag: 18, line: 60, eta: 16 };
const src = u => /^img\//.test(u) ? '/' + u : u;
const money = x => 'AED ' + (+x).toFixed(2);
const off = x => x.o ? Math.round((1 - x.p / x.o) * 100) : 0;
const hr = n => { n %= 24; return n === 0 ? '12 am' : n < 12 ? n + ' am' : n === 12 ? '12 pm' : (n - 12) + ' pm'; };
const when = d => new Date(d).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const nid = () => 'x' + Date.now().toString(36).slice(-6) + Math.floor(Math.random() * 36).toString(36);

let h, sel = 'top:hero', view, past = [], future = [], lastSnap = '', lastType = 0, phoneDoc = null;

/* ---------- what is picked */
const blk = id => h.blocks.find(b => b.id === id);
const selBlock = () => sel.startsWith('blk:') ? blk(sel.slice(4)) : null;
const titleOf = b => b.type === 'flash' ? 'Flash sale' : b.type === 'slider' ? (b.id === 'banners' ? 'Banners' : 'Banner slider') : b.t;
const objOf = key => { if (key.startsWith('blk:')) return blk(key.slice(4)); const k = key.slice(4); return k === 'eta' || k === 'look' ? h : h[k]; };

/* ---------- products: the app's own catalogue plus admin products shown in the app */
function adminItems() { return Q.live().filter(p => p.on && p.img).map(p => ({ n: p.name, q: '', p: p.base, i: p.img.replace('-Small.png', '-Medium.png'), photo: 0, _p: p })); }
function pool() {
  const seen = new Set(), out = [], D = HS.defaults();
  const add = (x, from) => { const k = x.n.toLowerCase(); if (seen.has(k)) return; seen.add(k); const y = Object.assign({}, x, { from }); delete y._p; out.push(y); };
  adminItems().forEach(x => add(x, 'admin'));
  D.blocks.filter(b => b.items && b.type !== 'slider' && b.type !== 'tiles').forEach(b => b.items.forEach(x => add(x, 'app')));
  return out;
}
/* bands that fill themselves: worked out here, where the sales and stock are, and kept with the draft */
function ruleItems(b) {
  const n = b.count, strip = x => { const y = Object.assign({}, x); delete y._p; delete y.from; return y; };
  if (b.mode === 'best') { const v = A.velocity; return adminItems().filter(x => x._p.stock > 0).sort((a, c) => (v.get(c._p.id) || 0) - (v.get(a._p.id) || 0)).slice(0, n).map(strip); }
  if (b.mode === 'new') return adminItems().filter(x => x._p.stock > 0).sort((a, c) => c._p.id - a._p.id).slice(0, n).map(strip);
  if (b.mode === 'cat') return adminItems().filter(x => x._p.cat === b.cat && x._p.stock > 0).slice(0, n).map(strip);
  if (b.mode === 'deals') {
    const L = adminItems().map(x => { const pr = A.promoFor(x._p), m = pr && /(\d+)% off/.exec(pr.disc); return m ? Object.assign(x, { o: x.p, p: Math.round(x.p * (100 - m[1])) / 100 }) : null; }).filter(Boolean);
    pool().filter(x => x.o).forEach(x => L.push(x));
    return L.sort((a, c) => off(c) - off(a)).slice(0, n).map(strip);
  }
  return b.items;
}
const resolve = () => h.blocks.forEach(b => { if ((b.type === 'band' || b.type === 'flash') && b.mode !== 'pick') b.items = ruleItems(b); });

/* ---------- saving, undo, state line */
function commit(o = {}) {
  if (o.rules) resolve();
  const snap = JSON.stringify(h);
  if (snap === lastSnap) return;
  if (!o.type || Date.now() - lastType > 1400) { past.push(lastSnap); if (past.length > 80) past.shift(); future = []; }
  lastType = o.type ? Date.now() : 0;
  lastSnap = snap;
  if (!HS.saveDraft(h, o.silent)) note('Not saved: this browser is full. Use smaller photos.', true); else savedTick();
  if (o.list !== false) drawList();
  if (o.set) drawSet();
  stateLine();
}
function jump(dir) {
  const from = dir < 0 ? past : future, to = dir < 0 ? future : past;
  if (!from.length) return;
  to.push(lastSnap); lastSnap = from.pop(); h = JSON.parse(lastSnap);
  if (!objOf(sel)) sel = 'top:hero';
  HS.saveDraft(h); drawAll(); savedTick(); note(dir < 0 ? 'Undone' : 'Redone');
}
const sameAs = v => JSON.stringify(HS.clean(JSON.parse(JSON.stringify(h)))) === JSON.stringify(v);
const sameAsLive = () => sameAs(HS.get());
/* how many parts differ from what customers see: each top part, each block, and the block order count once */
function changes() {
  const J = JSON.stringify, a = HS.clean(JSON.parse(J(h))), b = HS.get();
  let n = ['look', 'ann', 'eta', 'hero', 'cats', 'tiles', 'search'].filter(k => J(a[k]) !== J(b[k])).length;
  const bm = new Map(b.blocks.map(x => [x.id, J(x)])), am = new Set(a.blocks.map(x => x.id));
  a.blocks.forEach(x => { if (bm.get(x.id) !== J(x)) n++; });
  b.blocks.forEach(x => { if (!am.has(x.id)) n++; });
  const ord = L => L.map(x => x.id).filter(id => am.has(id) && bm.has(id)).join();
  if (ord(a.blocks) !== ord(b.blocks)) n++;
  return n;
}
let savedT;
function savedTick() { const el = $('#heSaved'); if (!el) return; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); clearTimeout(savedT); savedT = setTimeout(() => el.classList.remove('on'), 1800); }
function pubBtn() {
  const b = $('#hePub'); if (!b) return;
  const n = changes();
  b.disabled = !n; b.classList.toggle('he-pubd', !n);
  b.innerHTML = n ? `Publish ${n} change${n > 1 ? 's' : ''}` : `${sv(IC.check, 2.4)} Published`;
  b.title = n ? 'Send your changes to the app' : 'Customers already see everything on the phone';
}
function stateLine() {
  const el = $('#heState'); if (!el) return;
  const sc = HS.sched(), same = sc ? sameAs(sc.data) : sameAsLive();
  el.className = 'he-state ' + (sc ? 'sch' : same ? 'ok' : 'dr');
  el.innerHTML = sc ? `${sv(IC.clock)}<span>A version goes live <b>${when(sc.at)}</b>.${same ? '' : ' You also have changes not in it.'}</span><button type="button" data-cs>Cancel it</button>`
    : same ? `${sv(IC.check, 2.2)}<span>Published. Customers see what the phone shows.</span>`
    : `<i></i><span>Draft. Customers see the last published version until you publish.</span><button type="button" data-discard>Discard changes</button>`;
  $('#heUndo').disabled = !past.length; $('#heRedo').disabled = !future.length;
  pubBtn();
}
let noteT;
function note(t, bad) { const el = $('#heNote'); if (!el) return; el.textContent = t; el.className = 'he-note on' + (bad ? ' bad' : ''); clearTimeout(noteT); noteT = setTimeout(() => el.classList.remove('on'), 2800); }

/* ---------- left: the list */
function rowSub(b) {
  const n = b.items ? b.items.length : 0, t = b.when ? ` · ${hr(b.when.from)} to ${hr(b.when.to)}` : '';
  const s = b.type === 'band' || b.type === 'flash' ? (b.mode === 'pick' ? `${n} products` : MODE.find(m => m[0] === b.mode)[1] + (b.mode === 'cat' && b.cat ? ': ' + b.cat : '')) : b.type === 'slider' ? `${b.items.filter(x => x.on).length} banners` : b.type === 'tiles' ? `${n} tiles` : 'Card';
  return esc(s + t);
}
function topSub(k) {
  if (k === 'ann') return h.ann.on ? esc(h.ann.t) : 'Off';
  if (k === 'eta') return 'in ' + esc(h.eta);
  if (k === 'hero') return esc(h.hero.big + (h.hero.tag ? ' · ' + h.hero.tag : ''));
  if (k === 'cats') return `${h.cats.filter(c => c.on).length} showing`;
  if (k === 'tiles') return h.tiles.on ? `${h.tiles.items.length} tiles` : 'Off';
  if (k === 'search') return `${h.search.hints.length} hints, ${h.search.trend.length} trending`;
  return esc(HS.LOOKS[h.look].n);
}
function drawList() {
  const el = $('#heList'); if (!el) return;
  const keepMenu = $('#heMenu') && !$('#heMenu').hidden;
  el.innerHTML = `<p class="he-lh">Top of the screen</p>${TOP.map(([k, l]) => `<button type="button" class="he-row top ${sel === 'top:' + k ? 'sel' : ''}" data-sel="top:${k}"><span class="he-ic">${sv(IC[k])}</span><span class="he-rt"><b>${l}</b><small>${topSub(k)}</small></span></button>`).join('')}
  <div class="he-lh2"><p class="he-lh">Home blocks</p><span>Drag to reorder</span></div>
  <div id="heBlocks">${h.blocks.map((b, i) => `<div class="he-row blk ${sel === 'blk:' + b.id ? 'sel' : ''} ${b.on ? '' : 'off'}" draggable="true" data-sel="blk:${b.id}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(titleOf(b))}, ${TYPE[b.type]}. Alt and arrow keys move it.">
    <span class="he-grip" aria-hidden="true">${sv(IC.grip, 3)}</span><span class="he-ic t-${b.type}">${sv(IC[b.type])}</span><span class="he-rt"><b>${esc(titleOf(b))}</b><small>${rowSub(b)}</small></span>
    <button type="button" class="he-eye" data-eye aria-label="${b.on ? 'Hide' : 'Show'} ${esc(titleOf(b))}" title="${b.on ? 'Showing. Click to hide' : 'Hidden. Click to show'}">${sv(b.on ? IC.eye : IC.eyeOff)}</button></div>`).join('')}</div>
  <div class="he-addw"><button type="button" class="he-add" id="heAdd" aria-expanded="${keepMenu}">${sv(IC.plus, 2.2)} Add a block</button>
  <div class="he-menu" id="heMenu" ${keepMenu ? '' : 'hidden'}>${Object.entries({ band: 'A row of products with a heading', slider: 'Pictures that slide sideways', promo: 'One big card with a button, like Quick Kitchen', tiles: 'Small tiles, each a word and a picture' }).map(([t, d]) => `<button type="button" data-new="${t}"><span class="he-ic t-${t}">${sv(IC[t])}</span><span><b>${TYPE[t]}</b><small>${d}</small></span></button>`).join('')}</div></div>`;
}

/* ---------- right: settings for what is picked */
const fld = (label, inner, cls = '') => `<label class="${cls}"><span>${label}</span>${inner}</label>`;
const inp = (f, v, max, ph = '') => `<input data-f="${f}" maxlength="${max}" value="${esc(v)}" placeholder="${esc(ph)}" autocomplete="off">`;
const tog = (f, on, label, sub) => `<div class="set-r he-tog"><div><b>${label}</b>${sub ? `<span>${sub}</span>` : ''}</div><button class="tog" role="switch" type="button" aria-checked="${!!on}" data-tg="${f}" aria-label="${esc(label)}"></button></div>`;
const chips = (f, list, cur, kind) => `<div class="he-chips" data-chips="${f}">${list.map((c, j) => `<button type="button" data-v="${j}" class="${j === cur ? 'on' : ''}" aria-pressed="${j === cur}" style="background:${c[0]};color:${c[1]}" aria-label="${kind} ${j + 1}">Aa</button>`).join('')}</div>`;
const links = () => [['', 'Nothing, it only shows'], ['/flyer/', 'The weekly flyer']].concat(h.blocks.filter(b => b.id !== 'banners').map(b => [b.id === 'flash' ? '#flashsec' : HS.ANCHOR[b.id] || '#blk-' + b.id, titleOf(b)]));
const linkSel = (f, cur) => `<select data-f="${f}">${links().map(l => `<option value="${esc(l[0])}" ${l[0] === cur ? 'selected' : ''}>${esc(l[1])}</option>`).join('')}</select>`;
function whenSel(b) {
  const k = !b.when ? '' : WHEN.some(w => w[0] === b.when.from + '-' + b.when.to) ? b.when.from + '-' + b.when.to : 'custom';
  const hs = (f, v) => `<select data-wh="${f}">${Array.from({ length: 24 }, (_, i) => f === 'to' ? i + 1 : i).map(i => `<option value="${i}" ${i === v ? 'selected' : ''}>${hr(i)}</option>`).join('')}</select>`;
  return `<div class="he-sec"><p class="he-st">${sv(IC.clock)} When it shows</p><div class="form np"><label><span>Time of day</span><select data-when>${WHEN.map(w => `<option value="${w[0]}" ${w[0] === k ? 'selected' : ''}>${w[1]}</option>`).join('')}</select></label>
    ${k === 'custom' ? `<div class="np-2"><label><span>From</span>${hs('from', b.when.from)}</label><label><span>Until</span>${hs('to', b.when.to)}</label></div>` : ''}
    ${b.when ? `<p class="he-tip">Outside these hours the block is hidden in the app. The phone here shows it faded.</p>` : ''}</div></div>`;
}
function prodGrid(b) {
  const pick = b.mode === 'pick', L = b.items;
  return `<div class="he-sec"><p class="he-st">Products</p>
    <div class="he-seg" role="radiogroup" aria-label="How the band fills">${MODE.map(([m, l]) => `<button type="button" role="radio" aria-checked="${b.mode === m}" data-mode="${m}" class="${b.mode === m ? 'on' : ''}">${l}</button>`).join('')}</div>
    ${pick ? '' : `<div class="form np he-rule">${b.mode === 'cat' ? fld('Category', `<select data-rc>${A.catNames().map(c => `<option ${c === b.cat ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>`) : ''}${fld('How many', `<select data-rn>${[4, 6, 8, 10, 12].map(n => `<option ${n === b.count ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}</div>
      <p class="he-tip">${sv(IC.spark)} Fills itself from ${b.mode === 'deals' ? 'running offers and marked-down prices' : b.mode === 'best' ? 'what sells most' : b.mode === 'new' ? 'the newest products' : 'that category'}, skipping anything out of stock. It refreshes when you publish.</p>`}
    <div class="he-pg">${L.map((x, i) => `<div class="he-it ${pick ? '' : 'ro'}" data-i="${i}">
      <button type="button" class="he-im" ${pick ? 'data-price' : 'disabled'} title="${pick ? 'Change the price' : ''}" aria-label="${esc(x.n)}${pick ? ', change the price' : ''}">${off(x) ? `<em>${off(x)}%</em>` : ''}<img src="${esc(src(x.i))}" alt="" loading="lazy"></button>
      <b title="${esc(x.n)}">${esc(x.n)}</b><span class="num">${money(x.p)}${x.o ? ` <s>${(+x.o).toFixed(2)}</s>` : ''}</span>
      ${pick ? `<div class="he-ia"><button type="button" data-mv="-1" aria-label="Move ${esc(x.n)} earlier" ${i ? '' : 'disabled'}>‹</button><button type="button" data-mv="1" aria-label="Move ${esc(x.n)} later" ${i < L.length - 1 ? '' : 'disabled'}>›</button><button type="button" data-rm aria-label="Take ${esc(x.n)} off">×</button></div>` : ''}</div>`).join('')}
      ${pick && L.length < 24 ? `<button type="button" class="he-addp" data-addp>${sv(IC.plus, 2.2)}<span>Add products</span></button>` : ''}</div>
    ${L.length ? '' : `<p class="he-empty">${pick ? 'No products yet, so the band is hidden in the app.' : 'Nothing matches right now, so the band is hidden in the app.'}</p>`}</div>`;
}
function picList(path, list, max, label) {
  return `<div class="he-pl" data-pl="${path}">${list.map((x, i) => `<div class="he-pr" data-i="${i}"><button type="button" class="he-pi" data-pic title="Change the picture" aria-label="Change the picture for ${esc(x.n)}"><img src="${esc(src(x.img))}" alt=""></button>
    <input value="${esc(x.n)}" maxlength="18" data-pn aria-label="${label} ${i + 1}"><span class="he-pa"><button type="button" data-mv="-1" aria-label="Move up" ${i ? '' : 'disabled'}>${sv(IC.up, 2.2)}</button><button type="button" data-mv="1" aria-label="Move down" ${i < list.length - 1 ? '' : 'disabled'}>${sv(IC.dn, 2.2)}</button><button type="button" data-rm aria-label="Remove ${esc(x.n)}">×</button></span></div>`).join('')}
    ${list.length < max ? `<button type="button" class="he-addl" data-addl>${sv(IC.plus, 2.2)} Add ${label.toLowerCase()}</button>` : ''}</div>`;
}
function bannerList(b) {
  return `<div class="he-sec"><p class="he-st">Banners, in the order they slide</p>${b.id === 'banners' && window.FLYER && Date.now() < new Date(FLYER.validTo).getTime() ? `<p class="he-tip">The weekly flyer banner goes first while a flyer is live.</p>` : ''}
    <div class="he-bl">${b.items.map((x, i) => { const c = HS.PAL[x.pal]; return `<div class="he-bn ${x.on ? '' : 'off'}" data-i="${i}"><div class="he-bth" style="background:${c[0]};color:${c[1]}"><b>${esc(x.t)}</b><img src="${esc(src(x.img))}" alt=""></div>
      <span class="he-bt"><b>${esc(x.t)}</b><small>${esc(x.s) || 'No line'}</small></span>
      <span class="he-ba"><button type="button" data-bon aria-label="${x.on ? 'Hide' : 'Show'} ${esc(x.t)}" title="${x.on ? 'Showing' : 'Hidden'}">${sv(x.on ? IC.eye : IC.eyeOff)}</button><button type="button" data-mv="-1" aria-label="Move up" ${i ? '' : 'disabled'}>${sv(IC.up, 2.2)}</button><button type="button" data-mv="1" aria-label="Move down" ${i < b.items.length - 1 ? '' : 'disabled'}>${sv(IC.dn, 2.2)}</button><button type="button" data-bed aria-label="Edit ${esc(x.t)}">${sv(IC.pen)}</button><button type="button" data-rm aria-label="Remove ${esc(x.t)}">${sv(IC.bin)}</button></span></div>`; }).join('')}</div>
    ${b.items.length < 8 ? `<button type="button" class="he-addl" data-addb>${sv(IC.plus, 2.2)} Add a banner</button>` : ''}</div>`;
}
function flashEnds(b) {
  const l = b.ends - Date.now();
  const st = !b.ends ? 'The timer counts down an hour and starts again.' : l <= 0 ? `Ended ${when(b.ends)}. It is hidden in the app.` : `Ends ${when(b.ends)}, in ${l >= 864e5 ? Math.floor(l / 864e5) + 'd ' : ''}${Math.floor(l % 864e5 / 36e5)}h ${Math.floor(l % 36e5 / 6e4)}m.`;
  return `<div class="form np"><label><span>Ends</span><select data-ends>${[['keep', 'Keep this end time'], ['0', 'Never, an hour on repeat'], ['1', 'In 1 hour'], ['3', 'In 3 hours'], ['6', 'In 6 hours'], ['12', 'In 12 hours'], ['mid', 'Tonight at midnight'], ['mid2', 'Tomorrow at midnight'], ['at', 'On a date and time…']].filter(e => e[0] !== 'keep' || b.ends).map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}</select></label>
    <label hidden data-atw><span>Date and time</span><input type="datetime-local" data-at><em class="err"></em></label><p class="he-tip ${b.ends && l <= 0 ? 'warn' : ''}">${st}</p></div>`;
}

function drawSet() {
  const el = $('#heSet'); if (!el) return;
  const k = sel.slice(4), b = selBlock();
  let head, body;
  if (b) {
    const built = !!HS.BUILT[b.id], i = h.blocks.indexOf(b);
    head = `<span class="he-ic big t-${b.type}">${sv(IC[b.type])}</span><div class="he-sh"><h2>${esc(titleOf(b))}</h2><small>${TYPE[b.type]}${built ? ' · built in' : ''}</small></div>
      <div class="he-hb"><button type="button" class="icon-btn" data-bmv="-1" aria-label="Move up the screen" title="Move up the screen" ${i ? '' : 'disabled'}>${sv(IC.up, 2.2)}</button><button type="button" class="icon-btn" data-bmv="1" aria-label="Move down the screen" title="Move down the screen" ${i < h.blocks.length - 1 ? '' : 'disabled'}>${sv(IC.dn, 2.2)}</button>
      ${built ? '' : `<button type="button" class="icon-btn" data-dup aria-label="Duplicate" title="Duplicate">${sv(IC.copy)}</button><button type="button" class="icon-btn rm-p" data-del aria-label="Delete this block" title="Delete this block">${sv(IC.bin)}</button>`}</div>`;
    body = tog('on', b.on, 'Show in the app', b.on ? 'Customers see this block' : 'Hidden from customers');
    if (b.type === 'band') body += `<div class="form np he-f">${fld('Heading', inp('t', b.t, 30))}${fld('Line under it', inp('s', b.s, 40, 'Optional'))}</div>` + prodGrid(b);
    else if (b.type === 'flash') body += `<div class="he-sec">${flashEnds(b)}</div>` + prodGrid(b);
    else if (b.type === 'slider') body += bannerList(b);
    else if (b.type === 'tiles') body += `<div class="form np he-f">${fld('Heading', inp('t', b.t, 30))}</div><div class="he-sec"><p class="he-st">Tiles</p>${picList('items', b.items, 16, 'Tile')}</div>`;
    else body += `<div class="form np he-f">${fld('Title', inp('t', b.t, 28))}<p class="he-tip">The last word is coloured.</p>${fld('Line', inp('p', b.p, 70))}${fld('Button', inp('btn', b.btn, 18, 'Leave empty for no button'))}${fld('When tapped, go to', linkSel('go', b.go))}</div>
      <div class="he-sec"><p class="he-st">Colour</p>${chips('pal', HS.PROMO, b.pal, 'Colour')}</div>
      <div class="he-sec"><p class="he-st">Picture</p><div class="he-img"><img src="${esc(src(b.img))}" alt=""><button type="button" class="btn btn-ghost btn-sm" data-img>Change picture</button></div></div>`;
    body += whenSel(b);
    if (built) body += `<p class="he-foot">Built-in blocks can be hidden but not deleted.</p>`;
  } else {
    const l = TOP.find(t => t[0] === k)[1];
    head = `<span class="he-ic big">${sv(IC[k])}</span><div class="he-sh"><h2>${l}</h2><small>Top of the screen</small></div>`;
    if (k === 'ann') body = tog('on', h.ann.on, 'Show the strip', 'A thin line of news at the top of the green header') + `<div class="form np he-f">${fld('Message', inp('t', h.ann.t, 60))}</div><div class="he-sec"><p class="he-st">Colour</p>${chips('pal', HS.ANN, h.ann.pal, 'Colour')}</div>`;
    else if (k === 'eta') body = `<div class="form np he-f">${fld('Delivery time', inp('eta', h.eta, 16))}</div><p class="he-tip">The header reads “in ${esc(h.eta)}”. Keep it to a promise the stores can keep.</p>`;
    else if (k === 'hero') body = `<div class="form np he-f">${fld('Big text', inp('big', h.hero.big, 8))}${fld('Tag', inp('tag', h.hero.tag, 18, 'Leave empty to hide'))}${fld('Line under it', inp('line', h.hero.line, 60))}</div><p class="he-tip">The Shop deals button jumps to the first deal block on the screen.</p>`;
    else if (k === 'cats') body = `<p class="he-tip">The row of aisles under the search box. All always shows first.</p><div class="he-pl">${h.cats.map((c, i) => `<div class="he-pr cat ${c.on ? '' : 'off'}" data-i="${i}"><span class="he-cn">${i + 1}</span><input value="${esc(c.n)}" maxlength="16" data-cn aria-label="Name of category ${i + 1}">
      <span class="he-pa">${c.k ? `<button type="button" data-cmv="-1" aria-label="Move up" ${i > 1 ? '' : 'disabled'}>${sv(IC.up, 2.2)}</button><button type="button" data-cmv="1" aria-label="Move down" ${i < h.cats.length - 1 ? '' : 'disabled'}>${sv(IC.dn, 2.2)}</button><button type="button" data-con aria-label="${c.on ? 'Hide' : 'Show'} ${esc(c.n)}" title="${c.on ? 'Showing' : 'Hidden'}">${sv(c.on ? IC.eye : IC.eyeOff)}</button>` : '<i>Always first</i>'}</span></div>`).join('')}</div>`;
    else if (k === 'tiles') body = tog('on', h.tiles.on, 'Show the tiles', 'The small coloured tiles that slide on their own') + `<div class="form np he-f">${fld('First tile: Everything under AED', `<input type="number" min="1" max="999" step="1" data-f="under" value="${h.tiles.under}">`)}</div><div class="he-sec"><p class="he-st">Tiles</p>${picList('items', h.tiles.items, 12, 'Tile')}</div>`;
    else if (k === 'search') body = `<div class="he-sec"><p class="he-st">Words that roll in the search box</p>${picList('hints', h.search.hints, 10, 'Word')}</div><div class="he-sec"><p class="he-st">Trending, shown when search opens</p>${picList('trend', h.search.trend, 12, 'Search')}</div>`;
    else body = `<p class="he-tip">Changes the green, the dark green and the yellow across the whole app.</p><div class="he-looks">${Object.entries(HS.LOOKS).map(([id, L]) => `<button type="button" class="he-look ${h.look === id ? 'on' : ''}" data-look="${id}" aria-pressed="${h.look === id}"><span class="he-sw">${L.c.map(c => `<i style="background:${c}"></i>`).join('')}</span><b>${L.n}</b>${h.look === id ? sv(IC.check, 2.4) : ''}</button>`).join('')}</div>`;
  }
  el.innerHTML = `<div class="he-shd">${head}</div><div class="he-sb">${body}</div>`;
  markPhone(true);
}
function drawAll() { drawList(); drawSet(); stateLine(); }

/* ---------- settings: what each control changes */
function picPath(t) { const p = t.closest('[data-pl]').dataset.pl; const b = selBlock(); if (b) return b.items; return sel === 'top:tiles' ? h.tiles.items : h.search[p]; }
function swap(L, i, d) { const j = i + d; if (j < 0 || j >= L.length) return false; [L[i], L[j]] = [L[j], L[i]]; return true; }
function bindSet(el) {
  el.addEventListener('input', e => {
    const t = e.target, o = objOf(sel);
    if (t.dataset.f && t.tagName === 'INPUT') {
      const f = t.dataset.f;
      if (f === 'under') { const n = Math.round(+t.value); if (n >= 1 && n <= 999) h.tiles.under = n; else return; }
      else if (f === 'eta') h.eta = t.value; else o[f] = t.value;
      return commit({ type: true });
    }
    if (t.dataset.pn != null) { picPath(t)[+t.closest('.he-pr').dataset.i].n = t.value; return commit({ type: true }); }
    if (t.dataset.cn != null) { h.cats[+t.closest('.he-pr').dataset.i].n = t.value; commit({ type: true }); }
  });
  el.addEventListener('change', e => {
    const t = e.target, b = selBlock();
    if (t.tagName === 'SELECT' && t.dataset.f) { objOf(sel)[t.dataset.f] = t.value; return commit(); }
    if (t.dataset.rc != null) { b.cat = t.value; return commit({ rules: true, set: true }); }
    if (t.dataset.rn != null) { b.count = +t.value; return commit({ rules: true, set: true }); }
    if (t.dataset.when != null) { const v = t.value; b.when = v === '' ? null : v === 'custom' ? { from: 8, to: 12 } : { from: +v.split('-')[0], to: +v.split('-')[1] }; return commit({ set: true }); }
    if (t.dataset.wh) { const w = Object.assign({}, b.when); w[t.dataset.wh] = +t.value; if (w.from === w.to % 24) { note('Pick different start and end hours', true); return drawSet(); } b.when = w; return commit({ set: true }); }
    if (t.dataset.ends != null) {
      const v = t.value, d = new Date();
      if (v === 'at') { $('[data-atw]', el).hidden = false; const x = new Date(Date.now() + 864e5); x.setMinutes(0, 0, 0); const at = $('[data-at]', el); at.value = new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); at.focus(); return; }
      if (v === 'keep') return;
      b.ends = v === '0' ? 0 : v === 'mid' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() : v === 'mid2' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2).getTime() : Date.now() + (+v) * 36e5;
      return commit({ set: true });
    }
    if (t.dataset.at != null) { const v = new Date(t.value).getTime(); if (!(v > Date.now())) return fieldErr(t, 'Pick a time in the future'); b.ends = v; commit({ set: true }); }
  });
  el.addEventListener('click', e => {
    const t = e.target, b = selBlock(), o = objOf(sel);
    const tg = t.closest('[data-tg]'); if (tg) { o[tg.dataset.tg] = !o[tg.dataset.tg]; return commit({ set: true }); }
    const ch = t.closest('[data-chips] [data-v]'); if (ch) { o[ch.closest('[data-chips]').dataset.chips] = +ch.dataset.v; return commit({ set: true }); }
    const lk = t.closest('[data-look]'); if (lk) { h.look = lk.dataset.look; return commit({ set: true }); }
    const mv = t.closest('[data-bmv]'); if (mv) return moveBlock(h.blocks.indexOf(b), +mv.dataset.bmv);
    if (t.closest('[data-dup]')) { const c = JSON.parse(JSON.stringify(b)); c.id = nid(); if (c.t) c.t = (c.t + ' copy').slice(0, 28); h.blocks.splice(h.blocks.indexOf(b) + 1, 0, c); sel = 'blk:' + c.id; commit({ set: true }); scrollSoon(); return note('Copied. The copy is right below.'); }
    if (t.closest('[data-del]')) return delSheet(b);
    if (t.closest('[data-img]')) return picSheet(u => { b.img = u; commit({ set: true }); });
    const md = t.closest('[data-mode]'); if (md) { b.mode = md.dataset.mode; if (b.mode === 'cat' && !b.cat) b.cat = A.catNames()[0]; return commit({ rules: true, set: true }); }
    if (t.closest('[data-addp]')) return pickSheet(b);
    const it = t.closest('.he-it');
    if (it && b) {
      const i = +it.dataset.i, L = b.items;
      if (t.closest('[data-mv]')) return swap(L, i, +t.closest('[data-mv]').dataset.mv) && commit({ set: true });
      if (t.closest('[data-rm]')) { L.splice(i, 1); return commit({ set: true }); }
      if (t.closest('[data-price]')) return priceSheet(L[i]);
    }
    if (t.closest('[data-addb]')) return bannerSheet(b, -1);
    const bn = t.closest('.he-bn');
    if (bn) {
      const i = +bn.dataset.i, L = b.items;
      if (t.closest('[data-bon]')) { L[i].on = !L[i].on; return commit({ set: true }); }
      if (t.closest('[data-mv]')) return swap(L, i, +t.closest('[data-mv]').dataset.mv) && commit({ set: true });
      if (t.closest('[data-bed]')) return bannerSheet(b, i);
      if (t.closest('[data-rm]')) { L.splice(i, 1); return commit({ set: true }); }
    }
    const pl = t.closest('[data-pl]');
    if (pl) {
      const L = picPath(t), pr = t.closest('.he-pr'), path = pl.dataset.pl;
      if (t.closest('[data-addl]')) { L.push({ n: 'New', img: HS.M('Bread') }); commit({ set: true }); const last = $$(`[data-pl="${path}"] [data-pn]`, el).pop(); if (last) { last.focus(); last.select(); } return; }
      if (pr) {
        const i = +pr.dataset.i;
        if (t.closest('[data-pic]')) return picSheet(u => { L[i].img = u; commit({ set: true }); });
        if (t.closest('[data-mv]')) return swap(L, i, +t.closest('[data-mv]').dataset.mv) && commit({ set: true });
        if (t.closest('[data-rm]')) { L.splice(i, 1); return commit({ set: true }); }
      }
    }
    const cp = t.closest('.he-pr.cat');
    if (cp) {
      const i = +cp.dataset.i;
      if (t.closest('[data-cmv]')) { const j = i + +t.closest('[data-cmv]').dataset.cmv; if (j < 1 || j >= h.cats.length) return; [h.cats[i], h.cats[j]] = [h.cats[j], h.cats[i]]; return commit({ set: true }); }
      if (t.closest('[data-con]')) { if (h.cats[i].on && h.cats.filter(c => c.on).length <= 2) return note('Keep at least one category besides All', true); h.cats[i].on = !h.cats[i].on; return commit({ set: true }); }
    }
  });
}
function moveBlock(i, d) { if (!swap(h.blocks, i, d)) return; commit({ set: true }); scrollSoon(); }

/* ---------- left list: pick, show/hide, drag, add */
function bindList(el) {
  el.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('#heAdd')) { const m = $('#heMenu'); m.hidden = !m.hidden; t.closest('#heAdd').setAttribute('aria-expanded', !m.hidden); if (!m.hidden) { const L = $('#heList'), d = m.getBoundingClientRect().bottom - L.getBoundingClientRect().bottom + 12; if (d > 0) L.scrollBy({ top: d, behavior: 'smooth' }); } return; }
    const nw = t.closest('[data-new]'); if (nw) { $('#heMenu').hidden = true; return addBlock(nw.dataset.new); }
    const row = t.closest('[data-sel]'); if (!row) return;
    if (t.closest('[data-eye]')) { const b = blk(row.dataset.sel.slice(4)); b.on = !b.on; commit({ set: sel === row.dataset.sel }); return note(b.on ? 'Showing in the app' : 'Hidden from the app'); }
    select(row.dataset.sel, true);
  });
  el.addEventListener('keydown', e => {
    const row = e.target.closest('.he-row.blk'); if (!row || e.target !== row) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return select(row.dataset.sel, true); }
    if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); moveBlock(+row.dataset.i, e.key === 'ArrowUp' ? -1 : 1); const r = $(`#heBlocks [data-sel="${row.dataset.sel}"]`); if (r) r.focus(); }
  });
  let drag = null;
  el.addEventListener('dragstart', e => { const r = e.target.closest('.he-row.blk'); if (!r) return; drag = +r.dataset.i; r.classList.add('drag'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', r.dataset.sel); } catch (_) { } });
  el.addEventListener('dragend', () => { drag = null; $$('.he-row.blk', el).forEach(r => r.classList.remove('drag', 'ins-a', 'ins-b')); });
  el.addEventListener('dragover', e => {
    if (drag == null) return; const r = e.target.closest('.he-row.blk'); if (!r) return; e.preventDefault();
    const box = r.getBoundingClientRect(), after = e.clientY > box.top + box.height / 2;
    $$('.he-row.blk', el).forEach(x => x.classList.remove('ins-a', 'ins-b')); r.classList.add(after ? 'ins-a' : 'ins-b');
  });
  el.addEventListener('drop', e => {
    const r = e.target.closest('.he-row.blk'); if (drag == null || !r) return; e.preventDefault();
    let to = +r.dataset.i + (r.classList.contains('ins-a') ? 1 : 0); const [b] = h.blocks.splice(drag, 1); if (drag < to) to--; h.blocks.splice(to, 0, b);
    drag = null; commit({ set: true }); scrollSoon(); note('Moved');
  });
}
function closeMenu(e) { const m = $('#heMenu'); if (m && !m.hidden && !e.target.closest('.he-addw')) { m.hidden = true; const b = $('#heAdd'); if (b) b.setAttribute('aria-expanded', 'false'); } }
function addBlock(type) {
  const id = nid(), M = HS.M;
  const b = { band: { t: 'New band', s: '', mode: 'deals', cat: '', count: 8, items: [] }, slider: { items: [{ id: 'b' + id, t: 'New banner', s: 'Tap the pencil to change it', img: M('Strawberries'), pal: 5, go: '', on: true }] },
    promo: { t: 'Fresh Bakery', p: 'Bread baked every morning, delivered warm.', btn: 'Shop bakery', img: M('Bread'), pal: 1, go: '' }, tiles: { t: 'SHOP BY NEED', items: ['Milk', 'Eggs', 'Bread', 'Rice', 'Water', 'Tea'].map(n => ({ n, img: M(n) })) } }[type];
  Object.assign(b, { id, type, on: true, when: null });
  const at = selBlock() ? h.blocks.indexOf(selBlock()) + 1 : h.blocks.length;
  h.blocks.splice(at, 0, b); sel = 'blk:' + id;
  commit({ rules: true, set: true });
  scrollSoon();
  note(`${TYPE[type]} added`);
}
function select(key, fromList) { sel = key; drawList(); drawSet(); if (fromList) markPhone(); }

/* ---------- the phone: shows the draft; tap to pick, tap text again to type */
const PHONE_CSS = `[data-block],[data-top]{cursor:pointer}
[data-block]:hover,[data-top]:hover{outline:2px dashed rgba(20,135,58,.55);outline-offset:-3px}
.he-sel,.he-sel:hover{outline:3px solid #14873A!important;outline-offset:-3px}
.he-sel [data-edit]:hover,[data-edit].he-sel:hover{background:rgba(245,217,10,.4);border-radius:4px;cursor:text}
[contenteditable=true]{outline:2px solid #F5D90A!important;outline-offset:2px;border-radius:3px;cursor:text;background:rgba(255,255,255,.18)}`;
function hookPhone() {
  const f = $('#hePhone'); if (!f) return;
  f.addEventListener('load', () => {
    let d; try { d = f.contentDocument; } catch (e) { return; }
    if (!d) return;
    phoneDoc = d;
    const st = d.createElement('style'); st.textContent = PHONE_CSS; d.head.appendChild(st);
    d.addEventListener('click', onPhone, true);
    f.contentWindow.onHomeDrawn = () => { const w = wantScroll; wantScroll = false; clearTimeout(wsT); markPhone(!w); };
    markPhone();
  });
}
function phoneEls(key) { if (!phoneDoc) return []; const k = key.slice(4); return key.startsWith('blk:') ? $$(`[data-block="${k}"]`, phoneDoc) : $$(`[data-top="${k}"]`, phoneDoc); }
let wantScroll = false, wsT;
/* after a change: scroll the phone to the picked block once the phone has redrawn (or after a short wait if nothing redraws) */
function scrollSoon() { wantScroll = true; clearTimeout(wsT); wsT = setTimeout(() => { if (wantScroll) { wantScroll = false; markPhone(); } }, 600); }
function markPhone(noScroll) {
  if (!phoneDoc || !phoneDoc.defaultView) return;
  $$('.he-sel', phoneDoc).forEach(x => x.classList.remove('he-sel'));
  const els = phoneEls(sel); els.forEach(x => x.classList.add('he-sel'));
  if (noScroll) return;
  /* scroll only the phone; scrollIntoView would move the admin page too */
  const se = phoneDoc.scrollingElement, vh = phoneDoc.defaultView.innerHeight;
  if (sel.startsWith('blk:') && els[0] && els[0].style.display !== 'none') { const r = els[0].getBoundingClientRect(); se.scrollTo({ top: Math.max(0, se.scrollTop + r.top - Math.max(80, (vh - r.height) / 2)), behavior: 'smooth' }); }
  else if (sel.startsWith('top:') && sel !== 'top:look') se.scrollTo({ top: 0, behavior: 'smooth' });
}
function onPhone(e) {
  if (e.target.closest('[contenteditable=true]')) return;
  e.preventDefault(); e.stopPropagation();
  const b = e.target.closest('[data-block]'), t = e.target.closest('[data-top]');
  const key = b ? 'blk:' + b.dataset.block : t ? 'top:' + t.dataset.top : null;
  if (!key || !objOf(key)) return;
  const ed = e.target.closest('[data-edit]');
  if (ed && sel === key && canType(key, ed.dataset.edit)) return typeHere(ed, key);
  select(key); markPhone(true);
  if (ed && canType(key, ed.dataset.edit) && !localStorage.getItem('quick.home.typed')) note('Tap the text again to type straight on the phone');
}
function canType(key, f) { const o = objOf(key); return !!o && (f === 'eta' || typeof o[f] === 'string'); }
function typeHere(el, key) {
  const f = el.dataset.edit, o = objOf(key), before = f === 'eta' ? h.eta : o[f], max = MAXLEN[f] || 30;
  try { localStorage.setItem('quick.home.typed', '1'); } catch (_) { }
  if (el.children.length) el.textContent = before;   /* plain text while typing */
  el.contentEditable = 'true'; el.focus();
  const r = phoneDoc.createRange(); r.selectNodeContents(el); const s = phoneDoc.defaultView.getSelection(); s.removeAllRanges(); s.addRange(r);
  const val = () => el.innerText.replace(/\s+/g, ' ').trim().slice(0, max);
  const put = v => { if (f === 'eta') h.eta = v; else o[f] = v; const fi = $(`#heSet [data-f="${f}"]`); if (fi) fi.value = v; };
  const onIn = () => { put(val()); HS.saveDraft(h, true); };
  /* Enter keeps, Esc puts the old text back; both finish straight away (blur does not always fire) */
  const onKey = ev => { if (ev.key === 'Enter') { ev.preventDefault(); done(); el.blur(); } if (ev.key === 'Escape') { ev.preventDefault(); el.textContent = before; put(before); done(); el.blur(); } };
  let over = false;
  const done = () => {
    if (over) return; over = true;
    el.removeEventListener('input', onIn); el.removeEventListener('keydown', onKey); el.removeEventListener('blur', done);
    el.contentEditable = 'false';
    if (!val() && !['tag', 's', 'btn', 'p'].includes(f)) put(before);
    lastType = 0; commit({});
    const pw = $('#hePhone') && $('#hePhone').contentWindow; if (pw && pw.homeForget) pw.homeForget(key.startsWith('blk:') ? key.slice(4) : null);
    HS.saveDraft(h);   /* redraws the phone with the final text */
  };
  el.addEventListener('input', onIn); el.addEventListener('keydown', onKey); el.addEventListener('blur', done);
}

/* ---------- sheets */
function picSheet(cb) {
  const appPics = [...new Set(pool().filter(x => x.photo).map(x => x.i))];
  let q = '';
  const grid = () => { const L = HS.PICS.filter(n => !q || n.toLowerCase().includes(q)); return (L.map(n => `<button type="button" data-u="${esc(HS.M(n))}" title="${esc(n)}"><img src="${esc(HS.M(n))}" alt="${esc(n)}" loading="lazy"></button>`).join('') + (q ? '' : appPics.map(u => `<button type="button" data-u="${esc(u)}"><img src="${esc(src(u))}" alt="" loading="lazy"></button>`).join(''))) || `<p class="he-empty">No picture called “${esc(q)}”. Upload your own instead.</p>`; };
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Choose a picture</h3><p>Pick one, or upload a photo of your own.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np"><label><span>Search pictures</span><input id="psQ" placeholder="For example, milk" autocomplete="off"></label></div>
    <label class="he-up">${sv(IC.plus, 2.2)}<span><b>Upload a photo</b><small>JPG, PNG or WebP. A square photo on white looks best.</small></span><input type="file" accept="image/png,image/jpeg,image/webp" id="psUp"></label><em class="err" id="psE"></em>
    <div class="he-pics" id="psG">${grid()}</div></div>`, () => {
    $('#psQ').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); $('#psG').innerHTML = grid(); });
    $('#psG').addEventListener('click', e => { const b = e.target.closest('[data-u]'); if (!b) return; closeSheet(); cb(b.dataset.u); });
    $('#psUp').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { const u = await shrinkPhoto(f, 320); closeSheet(); cb(u); } catch (err) { $('#psE').textContent = err.message; } });
    setTimeout(() => $('#psQ').focus(), 250);
  });
}
function priceSheet(x) {
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Price on the home screen</h3><p>${esc(x.n)}${x.q ? ' · ' + esc(x.q) : ''}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np">
      <div class="hs-pp"><img src="${esc(src(x.i))}" alt=""><div><b id="ppNow" class="num">${money(x.p)}</b><s id="ppWas" class="num">${x.o ? money(x.o) : ''}</s><em id="ppOff">${off(x) ? off(x) + '% OFF' : ''}</em></div></div>
      <div class="np-2"><label><span>Price, AED</span><input id="ppP" type="number" min="0.01" step="0.05" inputmode="decimal" value="${x.p}"><em class="err"></em></label>
      <label><span>Old price, AED</span><input id="ppO" type="number" min="0" step="0.05" inputmode="decimal" value="${x.o || ''}" placeholder="None"><em class="err"></em></label></div>
      <p class="muted np-note">With an old price, the app crosses it out and shows the % off on the photo. Leave it empty for no discount.</p></div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="ppX" type="button">Cancel</button><button class="btn btn-pri" id="ppGo" type="button">Save price</button></div>`, () => {
    const P = $('#ppP'), O = $('#ppO');
    $('#ppX').addEventListener('click', closeSheet);
    const sync = () => { const p = +P.value, o = +O.value; $('#ppNow').textContent = p > 0 ? money(p) : '—'; $('#ppWas').textContent = o > p && p > 0 ? money(o) : ''; $('#ppOff').textContent = o > p && p > 0 ? Math.round((1 - p / o) * 100) + '% OFF' : ''; fieldErr(P, ''); fieldErr(O, ''); };
    P.addEventListener('input', sync); O.addEventListener('input', sync);
    setTimeout(() => { P.focus(); P.select(); }, 250);
    const go = () => {
      const p = Math.round(+P.value * 100) / 100, o = O.value === '' ? 0 : Math.round(+O.value * 100) / 100;
      if (!fieldErr(P, !(p > 0) || p > 99999 ? 'Enter a price above 0' : '')) return P.focus();
      if (!fieldErr(O, O.value !== '' && !(o > p) ? 'The old price must be higher than the price' : '')) return O.focus();
      x.p = p; if (o) x.o = o; else delete x.o;
      closeSheet(); commit({ set: true });
    };
    $('#ppGo').addEventListener('click', go); [P, O].forEach(f => f.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
  });
}
function pickSheet(b) {
  const L = b.items, have = new Set(L.map(x => x.n.toLowerCase())), all = pool(), room = 24 - L.length, pick = new Set();
  let q = '';
  const row = (x, j) => { const inIt = have.has(x.n.toLowerCase()); return `<label class="hs-pk ${inIt ? 'in' : ''}"><input type="checkbox" data-j="${j}" ${inIt ? 'checked disabled' : pick.has(j) ? 'checked' : ''}><img src="${esc(src(x.i))}" alt="" loading="lazy"><span><b>${esc(x.n)}</b><small>${x.q ? esc(x.q) + ' · ' : ''}${money(x.p)}${x.o ? ' · was ' + (+x.o).toFixed(2) : ''}</small></span>${inIt ? '<i>Already in</i>' : ''}</label>`; };
  const list = () => {
    const m = all.map((x, j) => [x, j]).filter(([x]) => !q || x.n.toLowerCase().includes(q));
    const grp = (f, t) => { const g = m.filter(([x]) => x.from === f); return g.length ? `<p class="hs-pg">${t}</p>` + g.map(([x, j]) => row(x, j)).join('') : ''; };
    return (grp('admin', 'Your products') + grp('app', 'From the app')) || `<p class="he-empty">Nothing matches “${esc(q)}”.</p>`;
  };
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Add to ${esc(titleOf(b))}</h3><p>Room for ${room} more. Tap a photo after to change its price.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np"><label><span>Search</span><input id="pkQ" placeholder="Product name" autocomplete="off"></label></div><div class="hs-pl" id="pkL">${list()}</div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="pkX" type="button">Cancel</button><button class="btn btn-pri" id="pkGo" type="button" disabled>Pick products</button></div>`, () => {
    $('#pkX').addEventListener('click', closeSheet);
    const btn = () => { $('#pkGo').disabled = !pick.size; $('#pkGo').textContent = pick.size ? `Add ${pick.size} product${pick.size > 1 ? 's' : ''}` : 'Pick products'; };
    $('#pkQ').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); $('#pkL').innerHTML = list(); });
    $('#pkL').addEventListener('change', e => { if (e.target.dataset.j == null) return; const j = +e.target.dataset.j; if (e.target.checked) { if (pick.size >= room) { e.target.checked = false; return; } pick.add(j); } else pick.delete(j); btn(); });
    setTimeout(() => $('#pkQ').focus(), 250);
    $('#pkGo').addEventListener('click', () => { [...pick].forEach(j => { const x = Object.assign({}, all[j]); delete x.from; L.push(x); }); closeSheet(); commit({ set: true }); });
  });
}
function bannerSheet(blkB, i, keep) {
  const isNew = i < 0, b = keep || (isNew ? { id: 'b' + nid(), t: '', s: '', img: '', pal: blkB.items.length % HS.PAL.length, go: '', on: true } : Object.assign({}, blkB.items[i]));
  const pics = [...new Set(pool().filter(x => x.from === 'app' && !x.photo).map(x => x.i))].slice(0, 13);
  if (b.img && !pics.includes(b.img)) pics.unshift(b.img);
  const prev = () => { const c = HS.PAL[b.pal]; return `<div class="hs-bprev" style="background:${c[0]};color:${c[1]}"><div><h4>${esc(b.t) || 'Banner title'}</h4><p>${esc(b.s)}</p><span style="background:${c[1]};color:${c[0]}">SHOP NOW</span></div>${b.img ? `<img src="${esc(src(b.img))}" alt="">` : ''}</div>`; };
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>${isNew ? 'Add a banner' : 'Edit banner'}</h3><p>${esc(titleOf(blkB))}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div id="bpv">${prev()}</div><div class="form one np">
      <label><span>Title</span><input id="bT" maxlength="28" value="${esc(b.t)}" placeholder="For example, Mango Week" autocomplete="off"><em class="err"></em></label>
      <label><span>Line under it</span><input id="bS" maxlength="40" value="${esc(b.s)}" placeholder="For example, 20% off all mangoes" autocomplete="off"></label>
      <fieldset><span>Colour</span><div class="hs-pal">${HS.PAL.map((c, j) => `<button type="button" class="${j === b.pal ? 'on' : ''}" data-pal="${j}" style="background:${c[0]};color:${c[1]}" aria-label="Colour ${j + 1}" aria-pressed="${j === b.pal}">Aa</button>`).join('')}</div></fieldset>
      <fieldset><span>Picture</span><div class="hs-pics" id="bPics">${pics.map(u => `<button type="button" data-pic="${esc(u)}" class="${u === b.img ? 'on' : ''}" aria-label="Use this picture"><img src="${esc(src(u))}" alt="" loading="lazy"></button>`).join('')}<button type="button" class="hs-up" id="bMore" title="More pictures, or upload one" aria-label="More pictures, or upload one">${sv(IC.plus, 2.2)}</button></div><em class="err" id="bPicE"></em></fieldset>
      <label><span>When tapped, go to</span><select id="bGo">${links().map(l => `<option value="${esc(l[0])}" ${l[0] === b.go ? 'selected' : ''}>${esc(l[1])}</option>`).join('')}</select></label>
    </div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="bX" type="button">Cancel</button><button class="btn btn-pri" id="bGo2" type="button">${isNew ? 'Add banner' : 'Save banner'}</button></div>`, () => {
    const re = () => { $('#bpv').innerHTML = prev(); };
    $('#bX').addEventListener('click', closeSheet);
    $('#bT').addEventListener('input', e => { b.t = e.target.value; fieldErr(e.target, ''); re(); });
    $('#bS').addEventListener('input', e => { b.s = e.target.value; re(); });
    $('#bGo').addEventListener('change', e => { b.go = e.target.value; });
    $('.hs-pal', sheet).addEventListener('click', e => { const p = e.target.closest('[data-pal]'); if (!p) return; b.pal = +p.dataset.pal; $$('.hs-pal button', sheet).forEach(x => { x.classList.toggle('on', x === p); x.setAttribute('aria-pressed', x === p); }); re(); });
    $('#bPics').addEventListener('click', e => { const p = e.target.closest('[data-pic]'); if (!p) return; b.img = p.dataset.pic; $$('#bPics [data-pic]').forEach(x => x.classList.toggle('on', x === p)); $('#bPicE').textContent = ''; re(); });
    $('#bMore').addEventListener('click', () => picSheet(u => { b.img = u; bannerSheet(blkB, i, b); }));
    setTimeout(() => $('#bT').focus(), 250);
    $('#bGo2').addEventListener('click', () => {
      const t = Q.cleanName(b.t).slice(0, 28);
      if (!fieldErr($('#bT'), t ? '' : 'Give the banner a title')) return $('#bT').focus();
      if (!b.img) { $('#bPicE').textContent = 'Pick a picture or upload one'; return; }
      b.t = t; b.s = Q.cleanName(b.s).slice(0, 40);
      if (isNew) blkB.items.push(b); else blkB.items[i] = b;
      closeSheet(); commit({ set: true });
    });
  });
}
function delSheet(b) {
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Delete “${esc(titleOf(b))}”?</h3><p>${TYPE[b.type]}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><p class="muted">It leaves the draft now. Undo brings it back, and nothing changes in the app until you publish.</p></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="dlX" type="button">Keep it</button><button class="btn btn-pri btn-bad" id="dlGo" type="button">Delete block</button></div>`, () => {
    $('#dlX').addEventListener('click', closeSheet);
    $('#dlGo').addEventListener('click', () => { const i = h.blocks.indexOf(b); h.blocks.splice(i, 1); const nb = h.blocks[Math.max(0, i - 1)]; sel = nb ? 'blk:' + nb.id : 'top:hero'; closeSheet(); commit({ set: true }); note('Deleted. Undo brings it back.'); });
  });
}

/* ---------- checks before publishing */
function checks() {
  const out = [], byName = new Map(Q.products.map(p => [p.name.toLowerCase(), p]));
  if (!h.blocks.some(b => b.on)) out.push(['warn', 'Every block is hidden, so the home screen is nearly empty.', null]);
  h.blocks.forEach(b => {
    const key = 'blk:' + b.id, nm = esc(titleOf(b));
    if (!b.on) return;
    if ((b.type === 'band' || b.type === 'flash') && !b.items.length) out.push(['warn', `<b>${nm}</b> has no products, so it is hidden.`, key]);
    if (b.type === 'flash' && b.ends && b.ends <= Date.now()) out.push(['warn', 'The <b>flash sale</b> has ended, so it is hidden. Set a new end time.', key]);
    if (b.type === 'flash' && b.ends > Date.now() && b.ends - Date.now() < 36e5) out.push(['info', 'The <b>flash sale</b> ends within the hour.', key]);
    if (b.type === 'band' || b.type === 'flash') b.items.forEach(x => { const p = byName.get(x.n.toLowerCase()); if (!p) return;
      if (p.gone) out.push(['warn', `<b>${esc(x.n)}</b> in ${nm} was removed from your products.`, key]);
      else if (!p.on) out.push(['warn', `<b>${esc(x.n)}</b> in ${nm} is hidden in Products and prices.`, key]);
      else if (p.stock === 0) out.push(['warn', `<b>${esc(x.n)}</b> in ${nm} is out of stock in every store.`, key]); });
    if (b.type === 'slider') b.items.filter(x => x.on && x.t.length > 20).forEach(x => out.push(['info', `Banner <b>${esc(x.t)}</b> has a long title and may take three lines.`, key]));
    if (b.type === 'promo' && b.t.length > 18) out.push(['info', `<b>${nm}</b> has a long title and may wrap.`, key]);
    if (b.type === 'promo' && b.btn && !b.go) out.push(['info', `<b>${nm}</b> has a button but goes nowhere when tapped.`, key]);
  });
  if (h.ann.on && h.ann.t.length > 44) out.push(['info', 'The <b>announcement</b> is long and may take two lines.', 'top:ann']);
  return out;
}
function publishSheet(mode) {
  resolve(); commit();
  const cs = checks(), sc = HS.sched(), warns = cs.filter(c => c[0] === 'warn').length;
  const d = new Date(), at = (dd, hh) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + dd, hh);
  const fri = (5 - d.getDay() + 7) % 7 || 7;
  const quick = [[d.getHours() < 18 ? 'Tonight 6 pm' : 'Tomorrow 6 pm', at(d.getHours() < 18 ? 0 : 1, 18)], ['Tomorrow 7 am', at(1, 7)], ['Friday 6 pm', at(fri, 18)]];
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Publish to the app</h3><p>${STAGE ? 'Mariam\'s phone shows it as soon as it goes live.' : 'Every customer sees it once it is live.'}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b">
      <p class="he-st">Checks</p>
      ${cs.length ? `<ul class="he-ck">${cs.map(c => `<li class="${c[0]}">${sv(c[0] === 'warn' ? IC.warn : IC.help)}<span>${c[1]}</span>${c[2] ? `<button type="button" data-go="${c[2]}">Show me</button>` : ''}</li>`).join('')}</ul>` : `<p class="he-ok">${sv(IC.check, 2.4)} Everything looks right.</p>`}
      <p class="he-st" style="margin-top:18px">When</p>
      <div class="he-when"><label class="rc-opt"><input type="radio" name="pw" value="now" ${mode !== 'later' ? 'checked' : ''}><span><b>Now</b><small>Customers see it straight away</small></span></label>
      <label class="rc-opt"><input type="radio" name="pw" value="later" ${mode === 'later' ? 'checked' : ''}><span><b>At a time</b><small>For a sale or season that starts later</small></span></label></div>
      <div class="form one np" id="pwAtW" ${mode === 'later' ? '' : 'hidden'}><div class="he-qt">${quick.map(([l, x]) => `<button type="button" data-qt="${+x}">${l}</button>`).join('')}</div><label><span>Date and time</span><input type="datetime-local" id="pwAt"><em class="err"></em></label></div>
      ${sc ? `<p class="he-tip">${sv(IC.clock)} A version is already set for ${when(sc.at)}. Publishing replaces it.</p>` : ''}
    </div>
    <div class="sheet-f"><button class="btn btn-ghost" id="pwX" type="button">Not yet</button><button class="btn btn-pri" id="pwGo" type="button">${mode === 'later' ? 'Schedule' : warns ? 'Publish anyway' : 'Publish now'}</button></div>`, () => {
    const atI = $('#pwAt'), setAt = x => { atI.value = new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); fieldErr(atI, ''); };
    setAt(quick[0][1]);
    const later = () => $('input[name="pw"]:checked', sheet).value === 'later';
    const sync = () => { $('#pwAtW').hidden = !later(); $('#pwGo').textContent = later() ? 'Schedule' : warns ? 'Publish anyway' : 'Publish now'; };
    $$('input[name="pw"]', sheet).forEach(r => r.addEventListener('change', sync));
    $('#pwX').addEventListener('click', closeSheet);
    $('.he-qt', sheet).addEventListener('click', e => { const b = e.target.closest('[data-qt]'); if (b) setAt(new Date(+b.dataset.qt)); });
    const ck = $('.he-ck', sheet); if (ck) ck.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { closeSheet(); select(b.dataset.go, true); } });
    $('#pwGo').addEventListener('click', () => {
      if (later()) {
        const t = new Date(atI.value).getTime();
        if (!fieldErr(atI, t > Date.now() + 6e4 ? '' : 'Pick a time in the future')) return atI.focus();
        if (!HS.schedule(h, t)) return note('Not saved: this browser is full', true);
        closeSheet(); stateLine(); note(`Set to go live ${when(t)}`);
      } else {
        if (!HS.publish(h)) return note('Not published: this browser is full. Use smaller photos.', true);
        h = HS.draft(); lastSnap = JSON.stringify(h); closeSheet(); stateLine(); note(STAGE ? 'Published. Mariam\'s phone has it.' : 'Published. Customers see it now.');
      }
    });
  });
}
function historySheet() {
  const hs = HS.history(), same = sameAsLive();
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>History</h3><p>Load an earlier version into the draft, check it on the phone, then publish it.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b">${same ? '' : `<div class="he-hrow dr"><span><b>Your draft</b><small>Changes not published yet</small></span><button type="button" class="btn btn-ghost btn-sm" id="hsDis">Discard changes</button></div>`}
    ${hs.map((x, i) => `<div class="he-hrow"><span><b>${i ? 'Published' : 'Live now'}</b><small>${when(x.at)} · ${esc(x.note)}</small></span>${i || !same ? `<button type="button" class="btn btn-ghost btn-sm" data-load="${i}">Load into draft</button>` : ''}</div>`).join('') || '<p class="he-empty">Nothing published from here yet.</p>'}
    <div class="he-hrow"><span><b>First layout</b><small>The home screen as it was built</small></span><button type="button" class="btn btn-ghost btn-sm" data-load="orig">Load into draft</button></div></div>`, () => {
    sheet.onclick = e => {
      const b = e.target.closest('[data-load]');
      if (b) { const v = b.dataset.load === 'orig' ? HS.defaults() : hs[+b.dataset.load].data; h = JSON.parse(JSON.stringify(v)); commit({ rules: true }); closeSheet(); drawAll(); note('Loaded into the draft. Publish it to make it live.'); return; }
      if (e.target.closest('#hsDis')) { past.push(lastSnap); HS.discard(); h = HS.draft(); lastSnap = JSON.stringify(h); closeSheet(); drawAll(); note('Changes discarded. Undo brings them back.'); }
    };
  });
}
/* season looks: a whole set of changes at once */
function addBanner(h0, x) { const s = h0.blocks.find(b => b.id === 'banners'); if (!s || s.items.some(y => y.t === x.t)) return; s.items.unshift(Object.assign({ id: 'b' + nid(), go: '', on: true }, x)); s.on = true; }
const toTop = (h0, id) => { const i = h0.blocks.findIndex(b => b.id === id); if (i > 0) h0.blocks.unshift(h0.blocks.splice(i, 1)[0]); if (i >= 0) h0.blocks[0].on = true; };
const SEASONS = [
  ['everyday', 'Everyday', 'quick', 'Quick green, no announcement, the usual top banner', h0 => { h0.look = 'quick'; h0.ann.on = false; h0.hero = HS.defaults().hero; }],
  ['ramadan', 'Ramadan Kareem', 'ramadan', 'Night green and gold, an iftar announcement, a banner, and an Iftar essentials band from noon until iftar', h0 => {
    h0.look = 'ramadan'; Object.assign(h0.ann, { on: true, t: 'Order by 5 pm for delivery before iftar', pal: 3 }); h0.hero = { big: 'IFTAR', tag: 'RAMADAN KAREEM', line: 'Dates, juices and everything for iftar, delivered fast' };
    if (!h0.blocks.some(b => b.t === 'Iftar essentials')) h0.blocks.splice(1, 0, { id: nid(), type: 'band', on: true, when: { from: 12, to: 19 }, t: 'Iftar essentials', s: 'Everything for the iftar table', mode: 'cat', cat: A.catNames().includes('Pantry') ? 'Pantry' : A.catNames()[0], count: 8, items: [] });
    addBanner(h0, { t: 'Ramadan Kareem', s: 'Iftar boxes and nuts up to 30% off', img: HS.M('Nuts'), pal: 0 });
  }],
  ['national', 'UAE National Day', 'national', 'Flag green, a red free-delivery strip and a celebration banner', h0 => {
    h0.look = 'national'; Object.assign(h0.ann, { on: true, t: 'Happy National Day! Free delivery all weekend', pal: 2 }); h0.hero = { big: '2 DEC', tag: 'NATIONAL DAY', line: 'Celebrate with up to 50% off family favourites' };
    addBanner(h0, { t: 'Eid Al Etihad', s: 'Up to 50% off, all weekend', img: HS.M('Pineapple'), pal: 3 });
  }],
  ['fish', 'Weekend Fish Market', 'fresh', 'Fresh mint, the fish band moved to the top, a Friday announcement', h0 => {
    h0.look = 'fresh'; Object.assign(h0.ann, { on: true, t: 'Fresh catch from the port every Friday morning', pal: 1 }); h0.hero = { big: 'FRIDAY', tag: 'FISH MARKET', line: 'Fresh from the port, cleaned and cut free' }; toTop(h0, 'fish');
  }],
  ['summer', 'Summer Fruit Fest', 'fresh', 'Fresh mint, a fruit banner and the biggest discounts at the top', h0 => {
    h0.look = 'fresh'; Object.assign(h0.ann, { on: true, t: 'Cold fruit delivered in 20 minutes', pal: 0 }); h0.hero = { big: 'SUMMER', tag: 'FRUIT FEST', line: 'Mangoes, berries and melons, up to 35% off' };
    addBanner(h0, { t: 'Summer Fruit Fest', s: 'Up to 35% off fruit', img: HS.M('Strawberries'), pal: 2 }); const c = h0.blocks.find(b => b.id === 'crazy'); if (c) c.mode = 'deals'; toTop(h0, 'crazy');
  }]
];
function seasonSheet() {
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Season looks</h3><p>One tap sets the colours, the announcement, the top banner and blocks for a season. It goes into the draft, so you can change anything before publishing.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b he-seasons">${SEASONS.map(([id, n, look, d]) => { const L = HS.LOOKS[look]; return `<div class="he-season"><div class="he-sp" style="background:${L.c[0]}"><b style="color:${L.c[3]}">${esc(n)}</b><span>${L.c.map(c => `<i style="background:${c}"></i>`).join('')}</span></div>
      <p>${d}</p><div class="he-sa"><button type="button" class="btn btn-ghost btn-sm" data-apply="${id}">Use it now</button><button type="button" class="btn btn-ghost btn-sm" data-sched="${id}">Set it for later…</button></div></div>`; }).join('')}</div>`, () => {
    sheet.onclick = e => {
      const b = e.target.closest('[data-apply],[data-sched]'); if (!b) return;
      const s = SEASONS.find(x => x[0] === (b.dataset.apply || b.dataset.sched));
      s[4](h); commit({ rules: true }); closeSheet(); drawAll(); scrollSoon();
      if (b.dataset.sched) setTimeout(() => publishSheet('later'), 320); else note(`${s[1]} is in the draft. Check the phone, then publish.`);
    };
  });
}

function leaveSheet(n, to) {
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>${n} change${n > 1 ? 's' : ''} not published</h3><p>App home screen</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><p class="muted">They stay saved as a draft, so nothing is lost. ${STAGE ? 'Mariam' : 'Customers'} won't see them until you publish.</p></div>
    <div class="sheet-f he-lv"><button class="btn btn-ghost" id="lvStay" type="button">Stay here</button><button class="btn btn-ghost" id="lvGo" type="button">Leave, keep the draft</button><button class="btn btn-pri" id="lvPub" type="button">Publish and leave</button></div>`, () => {
    $('#lvStay').addEventListener('click', closeSheet);
    $('#lvGo').addEventListener('click', () => { closeSheet(); location.hash = to; });
    $('#lvPub').addEventListener('click', () => {
      resolve(); commit();
      if (checks().some(c => c[0] === 'warn')) { closeSheet(); setTimeout(() => publishSheet(), 320); return note('Check these before publishing', true); }
      if (!HS.publish(h)) return note('Not published: this browser is full. Use smaller photos.', true);
      closeSheet(); location.hash = to;
    });
  });
}

/* ---------- first-time guide */
const TOUR = [
  ['#heList', 'Everything on the home screen', 'The top parts first, then the blocks. Click one to edit it, drag a block to move it, and the eye hides it.'],
  ['.he-stage', 'The phone shows your draft', 'Tap anything on it to edit it. Tap a heading again to type straight on the phone.'],
  ['#hePub', 'Nothing changes until you publish', 'Publish now, or set a time for a sale or season. History brings back an earlier version.']
];
function tour(n = 0) {
  $$('.he-tour').forEach(x => x.remove()); $$('.he-focus').forEach(x => x.classList.remove('he-focus'));
  if (n >= TOUR.length) { try { localStorage.setItem('quick.home.tour', '1'); } catch (_) { } return; }
  const [q, t, d] = TOUR[n], el = view && $(q, view);
  if (!el || !el.offsetParent) return tour(n + 1);
  el.classList.add('he-focus');
  const c = document.createElement('div'); c.className = 'he-tour'; c.setAttribute('role', 'dialog'); c.setAttribute('aria-label', t);
  c.innerHTML = `<small>${n + 1} of ${TOUR.length}</small><b>${t}</b><p>${d}</p><div><button type="button" class="btn btn-ghost btn-sm" data-skip>Skip</button><button type="button" class="btn btn-pri btn-sm" data-next>${n === TOUR.length - 1 ? 'Got it' : 'Next'}</button></div>`;
  document.body.appendChild(c);
  const r = el.getBoundingClientRect(), w = 290;
  let x = r.right + 14, y = r.top + 24;
  if (x + w > innerWidth - 12) x = Math.max(12, r.left - w - 14);
  if (q === '#hePub') { x = Math.min(innerWidth - w - 12, r.right - w); y = r.bottom + 12; }
  c.style.left = x + 'px'; c.style.top = Math.max(12, Math.min(y, innerHeight - 210)) + 'px';
  c.addEventListener('click', e => { if (e.target.closest('[data-next]')) tour(n + 1); if (e.target.closest('[data-skip]')) tour(TOUR.length); });
  $('[data-next]', c).focus();
}

/* ---------- page */
function page(v) {
  v.innerHTML = `<div class="he ${STAGE ? 'stage' : ''}" id="hsRoot">
    <div class="head he-head rise"><div><div class="he-t"><h1>App home screen</h1><span class="he-saved" id="heSaved" aria-hidden="true">${sv(IC.check, 2.6)} Saved</span></div><div class="he-state" id="heState"></div></div><div class="sp"></div>
      <span class="he-note" id="heNote" role="status" aria-live="polite"></span>
      <div class="he-tools"><button type="button" class="icon-btn" id="heUndo" aria-label="Undo" title="Undo (Ctrl Z)">${sv(IC.undo, 2)}</button><button type="button" class="icon-btn" id="heRedo" aria-label="Redo" title="Redo (Ctrl Y)">${sv(IC.redo, 2)}</button>
      <button type="button" class="icon-btn" id="heHelp" aria-label="Show the guide" title="Show the guide">${sv(IC.help)}</button><button type="button" class="icon-btn he-phbtn" id="hePhBtn" aria-label="Show the phone" title="Show the phone">${sv(IC.phone)}</button>
      <button type="button" class="btn btn-ghost" id="heHist">${sv(IC.hist)} History</button><button type="button" class="btn btn-ghost" id="heSeason">${sv(IC.spark)} Season looks</button>
      <button type="button" class="btn btn-pri" id="hePub">Publish</button></div></div>
    <div class="he-grid rise" style="--i:1"><aside class="he-list card" id="heList" aria-label="Home screen parts"></aside>
      <div class="he-stage"><div class="hs-phone"><div class="hs-scr"><iframe id="hePhone" src="/?preview=home" title="The app home screen, showing your draft"></iframe></div></div><p>Your draft. Tap anything to edit it.</p></div>
      <section class="he-set card" id="heSet" aria-label="Settings"></section></div></div>`;
  view = $('#hsRoot', v);
  bindList($('#heList', v)); bindSet($('#heSet', v)); hookPhone();
  $('#heUndo').onclick = () => jump(-1); $('#heRedo').onclick = () => jump(1);
  $('#hePub').onclick = () => publishSheet(); $('#heHist').onclick = historySheet; $('#heSeason').onclick = seasonSheet; $('#heHelp').onclick = () => tour(0);
  $('#hePhBtn').onclick = () => view.classList.toggle('phone-on');
  $('#heState').addEventListener('click', e => {
    if (e.target.closest('[data-cs]')) { HS.cancelSched(); stateLine(); note('The scheduled version was cancelled'); }
    if (e.target.closest('[data-discard]')) { past.push(lastSnap); HS.discard(); h = HS.draft(); lastSnap = JSON.stringify(h); drawAll(); note('Changes discarded. Undo brings them back.'); }
  });
  const keys = e => {
    if (!view.isConnected || document.querySelector('.sheet.on')) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); jump(e.shiftKey ? 1 : -1); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); jump(1); }
  };
  document.addEventListener('keydown', keys); document.addEventListener('click', closeMenu);
  /* leaving with changes not yet published: the draft is kept, but say so and offer to publish */
  const onUnload = e => { if (view.isConnected && HS.hasDraft() && changes()) { e.preventDefault(); e.returnValue = ''; } };
  const onNav = e => {
    const a = e.target.closest('a[href^="#"]'); if (!a || !view.isConnected) return;
    const to = a.getAttribute('href'); if (to === '#' || to === '#appHome' || a.closest('#hsRoot')) return;
    const n = changes(); if (!n || !HS.hasDraft()) return;
    e.preventDefault(); e.stopPropagation(); leaveSheet(n, to);
  };
  if (!STAGE) addEventListener('beforeunload', onUnload);
  window.heLeave = to => { if (!view.isConnected) return false; const n = changes(); if (!n || !HS.hasDraft()) return false; leaveSheet(n, to); return true; };
  document.addEventListener('click', onNav, true);
  const tick = setInterval(() => { if (!view.isConnected) return; if (HS.promote()) note('A scheduled version just went live'); stateLine(); }, 30000);
  A.onCleanup(() => { delete window.heLeave; removeEventListener('beforeunload', onUnload); document.removeEventListener('click', onNav, true); document.removeEventListener('keydown', keys); document.removeEventListener('click', closeMenu); clearInterval(tick); $$('.he-tour').forEach(x => x.remove()); phoneDoc = null; });
}

A.VIEWS.appHome = v => {
  HS.promote();
  h = HS.draft(); lastSnap = JSON.stringify(h); past = []; future = [];   /* self-filling bands refresh when changed and on publish, not on open, so sales moving on never shows as an edit */
  if (!objOf(sel)) sel = 'top:hero';
  page(v); drawAll();
  setTimeout(() => { if (view && view.isConnected) view.classList.add('hs-done'); }, 900);
  if (!localStorage.getItem('quick.home.tour')) setTimeout(() => { if (view && view.isConnected) tour(0); }, 1200);
};
})();
