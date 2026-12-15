// App home screen: the top banner, the sliding banners, the flash sale and the product bands customers see first.
// Storage is home/home-data.js (window.QuickHome). The app and the preview phone redraw on every save.
(function () {
'use strict';
const A = window.QA, HS = window.QuickHome;
if (!A || !HS) return;
const { Q, $, $$, esc, I, openSheet, closeSheet, fieldErr, shrinkPhoto } = A;
const STAGE = !!(window.QuickOrders && QuickOrders.STAGE);
const SEC = [
  ['fish', 'Freshness Everyday', 'Fish sold by weight. Customers pick the cut.'],
  ['crazy', 'Crazy Deals', 'Big discounts, shown with the old price crossed out'],
  ['dairy', 'Chilled and Dairy', 'The cold aisle, with its own picture cover'],
  ['ready', 'Ready to Eat', 'Hot food and ready meals']
];
const PEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4"/></svg>';
const BIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>';
const UP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
const DN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
const src = u => /^img\//.test(u) ? '/' + u : u;   /* the app's own photos sit at the site root */
const money = x => 'AED ' + (+x).toFixed(2);
const off = x => x.o ? Math.round((1 - x.p / x.o) * 100) : 0;
let h = HS.get(), view = null, savedT;

function save(redraw) {
  const ok = HS.save(h);
  const el = $('#hsSaved');
  if (el) { el.textContent = ok ? (STAGE ? 'Saved. Mariam\'s phone has it.' : 'Saved. The app has it.') : 'Not saved: this browser is full. Use smaller photos.'; el.className = 'hs-saved on' + (ok ? '' : ' bad'); clearTimeout(savedT); savedT = setTimeout(() => el.classList.remove('on'), 2600); }
  if (redraw) draw();
}

/* every product the bands can show: the app's own catalogue, then products added in the admin that are shown in the app */
function pool() {
  const seen = new Set(), out = [], D = HS.defaults();
  const add = (x, from) => { const k = x.n.toLowerCase(); if (seen.has(k)) return; seen.add(k); out.push(Object.assign({}, x, { from })); };
  [D.flash.items, ...Object.values(D.sec).map(s => s.items)].flat().forEach(x => add(x, 'app'));
  Q.live().filter(p => p.on && p.img).forEach(p => add({ n: p.name, q: '', p: p.base, i: p.img.replace('-Small.png', '-Medium.png'), photo: 0 }, 'admin'));
  return out;
}
const listOf = k => k === 'flash' ? h.flash.items : h.sec[k].items;
const nameOf = k => k === 'flash' ? 'Flash sale' : SEC.find(s => s[0] === k)[1];

function strip(k) {
  const L = listOf(k);
  return `<div class="hs-strip" data-s="${k}">${L.map((x, i) => `<div class="hs-it" data-i="${i}">
    <button class="hs-im" type="button" data-ied title="Change the price" aria-label="Change the price of ${esc(x.n)}">${off(x) ? `<em>${off(x)}%</em>` : ''}<img src="${esc(src(x.i))}" alt="" loading="lazy"></button>
    <b title="${esc(x.n)}">${esc(x.n)}</b><span class="num">${money(x.p)}${x.o ? ` <s>${(+x.o).toFixed(2)}</s>` : ''}</span>
    <div class="hs-ia"><button type="button" data-il aria-label="Move ${esc(x.n)} left" ${i ? '' : 'disabled'}>‹</button><button type="button" data-ir aria-label="Move ${esc(x.n)} right" ${i < L.length - 1 ? '' : 'disabled'}>›</button><button type="button" data-ix aria-label="Take ${esc(x.n)} off">×</button></div></div>`).join('')}
    ${L.length < 24 ? `<button class="hs-add" type="button" data-iadd>${I('plus', 2)}<span>Add products</span></button>` : ''}</div>
    ${L.length ? '' : `<p class="hs-empty">No products, so this band is hidden in the app.</p>`}`;
}

function endsText() {
  const f = h.flash;
  if (!f.on) return 'Off. The app does not show the flash sale.';
  if (!f.items.length) return 'Hidden in the app until it has products.';
  if (!f.ends) return 'The timer counts down an hour and starts again.';
  const l = f.ends - Date.now(), at = new Date(f.ends).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  if (l <= 0) return `Ended ${at}. It is hidden in the app.`;
  return `Ends ${at}, in ${l >= 864e5 ? Math.floor(l / 864e5) + 'd ' : ''}${Math.floor(l % 864e5 / 36e5)}h ${Math.floor(l % 36e5 / 6e4)}m.`;
}
const ENDS = [['keep', 'Keep this end time'], ['0', 'Never, an hour on repeat'], ['1', 'In 1 hour'], ['3', 'In 3 hours'], ['6', 'In 6 hours'], ['12', 'In 12 hours'], ['mid', 'Tonight at midnight'], ['mid2', 'Tomorrow at midnight']];

function bannerRow(b, i) {
  const c = HS.PAL[b.pal] || HS.PAL[0], go = HS.LINKS.find(l => l[0] === b.go);
  return `<div class="hs-bn ${b.on ? '' : 'off'}" data-i="${i}">
    <div class="hs-bthumb" style="background:${c[0]};color:${c[1]}"><b>${esc(b.t)}</b><img src="${esc(src(b.img))}" alt=""></div>
    <div class="hs-bt"><b>${esc(b.t)}</b><span>${esc(b.s) || '<i>No line</i>'}</span><small>${b.go ? 'Tap opens ' + esc(go[1]) : 'Tap does nothing'}</small></div>
    <button class="tog" role="switch" type="button" aria-checked="${b.on}" data-bon aria-label="Show ${esc(b.t)} in the app"></button>
    <div class="row-acts"><button class="icon-btn" type="button" data-bup aria-label="Move up" ${i ? '' : 'disabled'}>${UP}</button><button class="icon-btn" type="button" data-bdn aria-label="Move down" ${i < h.banners.length - 1 ? '' : 'disabled'}>${DN}</button><button class="icon-btn" type="button" data-bed aria-label="Edit ${esc(b.t)}">${PEN}</button><button class="icon-btn rm-p" type="button" data-brm aria-label="Remove ${esc(b.t)}">${BIN}</button></div></div>`;
}

function draw() {
  const v = view; if (!v || !v.isConnected) return;
  const flyerOn = window.FLYER && Date.now() < new Date(FLYER.validTo).getTime();
  const keepY = $('#main') ? $('#main').scrollTop : 0;
  if (!$('#hsEd', v)) v.innerHTML = `<div class="head rise"><div><h1>App home screen</h1><p>What customers see first when they open the app. Each change shows on ${STAGE ? 'Mariam\'s phone' : 'the phone on the right'} straight away.</p></div><div class="sp"></div>
    <span class="hs-saved" id="hsSaved" role="status" aria-live="polite"></span>
    <button class="btn btn-ghost" id="hsReset" type="button">Undo all changes</button>
    <a class="btn btn-ghost" href="/" target="_blank" rel="noopener">Open the app</a></div>
  <div class="hs-wrap ${STAGE ? 'stage' : ''}"><div class="hs-ed" id="hsEd"></div>
  ${STAGE ? '' : `<aside class="hs-pv rise" style="--i:2"><div class="hs-phone"><div class="hs-scr"><iframe src="/?preview=home" title="The app home screen, live"></iframe></div></div><p>Live preview. Scroll it like a phone.</p></aside>`}</div>`;
  $('#hsReset', v).hidden = !HS.edited();
  $('#hsEd', v).innerHTML = `
    <section class="card hs-c rise" style="--i:1"><div class="card-h"><h2>Top banner</h2><span class="sub">The big green block at the top</span></div>
      <div class="form np hs-hero"><label><span>Big text</span><input data-h="big" maxlength="8" value="${esc(h.hero.big)}"></label><label><span>Tag</span><input data-h="tag" maxlength="18" value="${esc(h.hero.tag)}" placeholder="Leave empty to hide"></label>
      <label class="w"><span>Line under it</span><input data-h="line" maxlength="60" value="${esc(h.hero.line)}"></label></div></section>

    <section class="card hs-c rise" style="--i:2"><div class="card-h"><h2>Sliding banners</h2><span class="sub">${h.banners.filter(b => b.on).length} showing, in this order</span><span class="sp"></span>${h.banners.length < 8 ? `<button class="btn btn-ghost btn-sm" id="hsAddB" type="button">${I('plus', 2)} Add banner</button>` : ''}</div>
      ${flyerOn ? `<p class="hs-note">The weekly flyer banner goes first while a flyer is live. Change it in <a href="#flyer">Weekly flyer</a>.</p>` : ''}
      <div class="hs-bl" id="hsBl">${h.banners.map(bannerRow).join('') || '<p class="hs-empty">No banners, so the slider is hidden in the app.</p>'}</div></section>

    <section class="card hs-c rise" style="--i:3"><div class="card-h"><h2>Flash sale</h2><span class="sub">${h.flash.items.length} products</span><span class="sp"></span><button class="tog" role="switch" type="button" aria-checked="${h.flash.on}" id="hsFon" aria-label="Show the flash sale in the app"></button></div>
      <div class="form np hs-ends"><label><span>Ends</span><select id="hsEnds">${ENDS.filter(e => e[0] !== 'keep' || h.flash.ends).map(e => `<option value="${e[0]}">${e[1]}</option>`).join('')}<option value="at">On a date and time…</option></select></label>
      <label id="hsAtW" hidden><span>Date and time</span><input type="datetime-local" id="hsAt"></label><p class="hs-st ${h.flash.on && (!h.flash.ends || h.flash.ends > Date.now()) && h.flash.items.length ? '' : 'warn'}">${endsText()}</p></div>
      ${strip('flash')}</section>

    ${SEC.map(([k, label, hint], n) => { const s = h.sec[k]; return `<section class="card hs-c rise" style="--i:${4 + n}"><div class="card-h"><h2>${label}</h2><span class="sub">${s.items.length} products</span><span class="sp"></span><button class="tog" role="switch" type="button" aria-checked="${s.on}" data-son="${k}" aria-label="Show ${label} in the app"></button></div>
      <p class="hs-hint">${hint}</p>
      <div class="form np hs-hero ${'s' in s ? '' : 'one-f'}"><label><span>Heading</span><input data-st="${k}" maxlength="30" value="${esc(s.t)}"></label>${'s' in s ? `<label><span>Line</span><input data-ss="${k}" maxlength="40" value="${esc(s.s)}"></label>` : ''}</div>
      ${strip(k)}</section>`; }).join('')}`;
  if ($('#main')) $('#main').scrollTop = keepY;
}

function bind(v) {
  let typeT;
  v.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.h) h.hero[t.dataset.h] = t.value;
    else if (t.dataset.st) h.sec[t.dataset.st].t = t.value;
    else if (t.dataset.ss) h.sec[t.dataset.ss].s = t.value;
    else return;
    clearTimeout(typeT); typeT = setTimeout(() => save(false), 350);
  });
  v.addEventListener('change', e => {
    if (e.target.id === 'hsEnds') {
      const k = e.target.value, d = new Date();
      if (k === 'at') { $('#hsAtW').hidden = false; const x = new Date(Date.now() + 864e5); x.setMinutes(0, 0, 0); $('#hsAt').value = new Date(x - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); $('#hsAt').focus(); return; }
      if (k === 'keep') return;
      h.flash.ends = k === '0' ? 0 : k === 'mid' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime() : k === 'mid2' ? new Date(d.getFullYear(), d.getMonth(), d.getDate() + 2).getTime() : Date.now() + (+k) * 36e5;
      save(true);
    }
    if (e.target.id === 'hsAt') { const t = new Date(e.target.value).getTime(); if (!(t > Date.now())) { fieldErr(e.target, 'Pick a time in the future'); return; } h.flash.ends = t; save(true); }
  });
  v.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('#hsReset')) return resetSheet();
    if (t.closest('#hsAddB')) return bannerSheet(-1);
    if (t.closest('#hsFon')) { h.flash.on = !h.flash.on; return save(true); }
    const so = t.closest('[data-son]'); if (so) { const s = h.sec[so.dataset.son]; s.on = !s.on; return save(true); }
    const bn = t.closest('.hs-bn');
    if (bn) {
      const i = +bn.dataset.i, B = h.banners;
      if (t.closest('[data-bon]')) { B[i].on = !B[i].on; return save(true); }
      if (t.closest('[data-bup]') && i > 0) { [B[i - 1], B[i]] = [B[i], B[i - 1]]; return save(true); }
      if (t.closest('[data-bdn]') && i < B.length - 1) { [B[i + 1], B[i]] = [B[i], B[i + 1]]; return save(true); }
      if (t.closest('[data-bed]')) return bannerSheet(i);
      if (t.closest('[data-brm]')) { B.splice(i, 1); return save(true); }
      return;
    }
    const st = t.closest('.hs-strip'); if (!st) return;
    const k = st.dataset.s, L = listOf(k);
    if (t.closest('[data-iadd]')) return pickSheet(k);
    const it = t.closest('.hs-it'); if (!it) return;
    const i = +it.dataset.i;
    if (t.closest('[data-il]') && i > 0) { [L[i - 1], L[i]] = [L[i], L[i - 1]]; return save(true); }
    if (t.closest('[data-ir]') && i < L.length - 1) { [L[i + 1], L[i]] = [L[i], L[i + 1]]; return save(true); }
    if (t.closest('[data-ix]')) { L.splice(i, 1); return save(true); }
    if (t.closest('[data-ied]')) return priceSheet(k, i);
  });
}

function priceSheet(k, i) {
  const x = listOf(k)[i];
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Price in ${esc(nameOf(k))}</h3><p>${esc(x.n)}${x.q ? ' · ' + esc(x.q) : ''}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np">
      <div class="hs-pp"><img src="${esc(src(x.i))}" alt=""><div><b id="ppNow" class="num">${money(x.p)}</b><s id="ppWas" class="num">${x.o ? money(x.o) : ''}</s><em id="ppOff">${off(x) ? off(x) + '% OFF' : ''}</em></div></div>
      <div class="np-2"><label><span>Price, AED</span><input id="ppP" type="number" min="0.01" step="0.05" inputmode="decimal" value="${x.p}"><em class="err"></em></label>
      <label><span>Old price, AED</span><input id="ppO" type="number" min="0" step="0.05" inputmode="decimal" value="${x.o || ''}" placeholder="None"><em class="err"></em></label></div>
      <p class="muted np-note">With an old price, the app crosses it out and shows the % off on the photo. Leave it empty for no discount.</p>
    </div></div>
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
      closeSheet(); save(true);
    };
    $('#ppGo').addEventListener('click', go); [P, O].forEach(f => f.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
  });
}

function pickSheet(k) {
  const L = listOf(k), have = new Set(L.map(x => x.n.toLowerCase())), all = pool(), room = 24 - L.length, pick = new Set();
  let q = '';
  const row = (x, j) => { const inIt = have.has(x.n.toLowerCase()); return `<label class="hs-pk ${inIt ? 'in' : ''}"><input type="checkbox" data-j="${j}" ${inIt ? 'checked disabled' : pick.has(j) ? 'checked' : ''}><img src="${esc(src(x.i))}" alt="" loading="lazy"><span><b>${esc(x.n)}</b><small>${x.q ? esc(x.q) + ' · ' : ''}${money(x.p)}${x.o ? ' · was ' + (+x.o).toFixed(2) : ''}</small></span>${inIt ? '<i>Already in</i>' : ''}</label>`; };
  const list = () => {
    const m = all.map((x, j) => [x, j]).filter(([x]) => !q || x.n.toLowerCase().includes(q));
    const grp = (f, t) => { const g = m.filter(([x]) => x.from === f); return g.length ? `<p class="hs-pg">${t}</p>` + g.map(([x, j]) => row(x, j)).join('') : ''; };
    return (grp('admin', 'Your products') + grp('app', 'From the app')) || `<p class="hs-empty">Nothing matches “${esc(q)}”.</p>`;
  };
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Add to ${esc(nameOf(k))}</h3><p>Room for ${room} more. Prices can be changed after, by tapping a photo.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np"><label><span>Search</span><input id="pkQ" placeholder="Product name" autocomplete="off"></label></div><div class="hs-pl" id="pkL">${list()}</div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="pkX" type="button">Cancel</button><button class="btn btn-pri" id="pkGo" type="button" disabled>Pick products</button></div>`, () => {
    $('#pkX').addEventListener('click', closeSheet);
    const btn = () => { $('#pkGo').disabled = !pick.size; $('#pkGo').textContent = pick.size ? `Add ${pick.size} product${pick.size > 1 ? 's' : ''}` : 'Pick products'; };
    $('#pkQ').addEventListener('input', e => { q = e.target.value.trim().toLowerCase(); $('#pkL').innerHTML = list(); });
    $('#pkL').addEventListener('change', e => {
      const j = +e.target.dataset.j; if (!e.target.dataset.j) return;
      if (e.target.checked) { if (pick.size >= room) { e.target.checked = false; return; } pick.add(j); } else pick.delete(j);
      btn();
    });
    setTimeout(() => $('#pkQ').focus(), 250);
    $('#pkGo').addEventListener('click', () => { [...pick].forEach(j => { const x = Object.assign({}, all[j]); delete x.from; L.push(x); }); closeSheet(); save(true); });
  });
}

function bannerSheet(i) {
  const isNew = i < 0, b = isNew ? { id: 'b' + Date.now().toString(36), t: '', s: '', img: '', pal: h.banners.length % HS.PAL.length, go: '', on: true } : Object.assign({}, h.banners[i]);
  const pics = [...new Set(pool().filter(x => x.from === 'app' && !x.photo).map(x => x.i))].slice(0, 15);
  const prev = () => { const c = HS.PAL[b.pal]; return `<div class="hs-bprev" style="background:${c[0]};color:${c[1]}"><div><h4>${esc(b.t) || 'Banner title'}</h4><p>${esc(b.s)}</p><span style="background:${c[1]};color:${c[0]}">SHOP NOW</span></div>${b.img ? `<img src="${esc(src(b.img))}" alt="">` : ''}</div>`; };
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>${isNew ? 'Add a banner' : 'Edit banner'}</h3><p>It slides on the home screen, below the flash sale.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div id="bpv">${prev()}</div><div class="form one np">
      <label><span>Title</span><input id="bT" maxlength="28" value="${esc(b.t)}" placeholder="For example, Mango Week" autocomplete="off"><em class="err"></em></label>
      <label><span>Line under it</span><input id="bS" maxlength="40" value="${esc(b.s)}" placeholder="For example, 20% off all mangoes" autocomplete="off"></label>
      <fieldset><span>Colour</span><div class="hs-pal">${HS.PAL.map((c, j) => `<button type="button" class="${j === b.pal ? 'on' : ''}" data-pal="${j}" style="background:${c[0]};color:${c[1]}" aria-label="Colour ${j + 1}" aria-pressed="${j === b.pal}">Aa</button>`).join('')}</div></fieldset>
      <fieldset><span>Picture</span><div class="hs-pics" id="bPics">${pics.map(u => `<button type="button" data-pic="${esc(u)}" class="${u === b.img ? 'on' : ''}" aria-label="Use this picture"><img src="${esc(src(u))}" alt="" loading="lazy"></button>`).join('')}<label class="hs-up" title="Upload a picture">${I('plus', 2)}<input type="file" accept="image/png,image/jpeg,image/webp" id="bUp" aria-label="Upload a picture"></label></div><em class="err" id="bPicE"></em></fieldset>
      <label><span>When tapped, open</span><select id="bGo">${HS.LINKS.map(l => `<option value="${l[0]}" ${l[0] === b.go ? 'selected' : ''}>${esc(l[1])}</option>`).join('')}</select></label>
    </div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="bX" type="button">Cancel</button><button class="btn btn-pri" id="bGo2" type="button">${isNew ? 'Add banner' : 'Save banner'}</button></div>`, () => {
    const re = () => { $('#bpv').innerHTML = prev(); };
    $('#bX').addEventListener('click', closeSheet);
    $('#bT').addEventListener('input', e => { b.t = e.target.value; fieldErr(e.target, ''); re(); });
    $('#bS').addEventListener('input', e => { b.s = e.target.value; re(); });
    $('#bGo').addEventListener('change', e => { b.go = e.target.value; });
    $('.hs-pal', sheet).addEventListener('click', e => { const p = e.target.closest('[data-pal]'); if (!p) return; b.pal = +p.dataset.pal; $$('.hs-pal button', sheet).forEach(x => { x.classList.toggle('on', x === p); x.setAttribute('aria-pressed', x === p); }); re(); });
    $('#bPics').addEventListener('click', e => { const p = e.target.closest('[data-pic]'); if (!p) return; b.img = p.dataset.pic; $$('#bPics [data-pic]').forEach(x => x.classList.toggle('on', x === p)); $('#bPicE').textContent = ''; re(); });
    $('#bUp').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try { b.img = await shrinkPhoto(f, 320); $$('#bPics [data-pic]').forEach(x => x.classList.remove('on')); $('#bPicE').textContent = ''; re(); }
      catch (err) { $('#bPicE').textContent = err.message; }
    });
    setTimeout(() => $('#bT').focus(), 250);
    $('#bGo2').addEventListener('click', () => {
      const t = Q.cleanName(b.t).slice(0, 28);
      if (!fieldErr($('#bT'), t ? '' : 'Give the banner a title')) return $('#bT').focus();
      if (!b.img) { $('#bPicE').textContent = 'Pick a picture or upload one'; return; }
      b.t = t; b.s = Q.cleanName(b.s).slice(0, 40);
      if (isNew) h.banners.push(b); else h.banners[i] = b;
      closeSheet(); save(true);
    });
  });
}

function resetSheet() {
  if (!HS.edited()) return;
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Undo all changes?</h3><p>The home screen goes back to how it was first built.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><p class="muted">Banners you added, products you picked, prices and headings you changed on this page are all removed. Products, stock and offers in the rest of the admin stay as they are.</p></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="rsX" type="button">Keep my changes</button><button class="btn btn-pri btn-bad" id="rsGo" type="button">Undo all changes</button></div>`, () => {
    $('#rsX').addEventListener('click', closeSheet);
    $('#rsGo').addEventListener('click', () => { HS.reset(); h = HS.get(); closeSheet(); draw(); });
  });
}

A.VIEWS.appHome = v => { v.innerHTML = '<div id="hsRoot"></div>'; view = v.firstChild; h = HS.get(); draw(); bind(view); setTimeout(() => view.classList.add('hs-done'), 900); };
})();
