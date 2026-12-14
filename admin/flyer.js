// Weekly flyer: upload the printed flyer (PDF or page photos), mark the products customers can tap, pick the dates, publish.
// Storage is flyer/live.js (window.QuickFlyer). No server yet, so a flyer lives in this browser.
(function () {
'use strict';
const A = window.QA, F = window.QuickFlyer;
if (!A || !F) return;
const { $, $$, esc, I, tag } = A;
const STAGE = !!(window.QuickOrders && QuickOrders.STAGE);
const ymd = t => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Dubai' }).format(t);
const iso = (d, end) => `${d}T${end ? '23:59:59' : '00:00:00'}+04:00`;
const fmt = s => new Date(s).toLocaleDateString('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric', month: 'short' });
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const num = v => { const n = parseFloat(String(v).replace(/[^\d.]/g, '')); return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null; };
const MAXP = 24, MAXMB = 40;

let editing = null, sel = null, pageI = 0;
const urls = new Map();
const pageUrl = async p => { if (p.src) return p.src; if (!urls.has(p.key)) urls.set(p.key, await F.url(p)); return urls.get(p.key); };
const setImg = (img, p) => pageUrl(p).then(u => { img.src = u; }).catch(() => img.closest('[data-miss]')?.classList.add('miss'));

/* the printed flyer that is in the app today becomes the first entry, so the screen is never empty */
async function seed() {
  const ex = F.get('printed-budget-saver');
  if (ex) {
    /* demo only: an untouched sample that has run out rolls on to this week, so the pitch never shows "ended" */
    if (STAGE && ex.seed && new Date(ex.validTo) < Date.now()) { ex.validFrom = iso(ymd(Date.now())); ex.validTo = iso(ymd(Date.now() + 6 * 864e5), 1); F.save(ex); }
    return;
  }
  if (F.list().length) return;
  const P = await fetch('/flyer/printed.json').then(r => r.json()), B = window.FLYER_BASE || window.FLYER;
  const items = P.zones.map(z => { const it = B.items.find(i => i.id === z.id); return it && Object.assign({ n: it.n, q: it.q || '', p: it.p == null ? null : it.p, o: it.o || null, tag: it.tag || '', img: '/flyer/img/' + z.id + '.webp' }, z); }).filter(Boolean);
  const from = STAGE ? ymd(Date.now()) : B.validFrom.slice(0, 10), to = STAGE ? ymd(Date.now() + 6 * 864e5) : B.validTo.slice(0, 10);
  F.save({ id: 'printed-budget-saver', seed: true, title: B.title || 'Budget Saver', validFrom: iso(from), validTo: iso(to, 1), status: 'live', pages: P.pages, items });
}

/* status as the manager reads it: the one the app shows is "In the app now" */
function state(f) {
  const s = F.status(f), act = F.active();
  if (s === 'Live') return act && act.id === f.id ? ['In the app now', 'delivered'] : ['Replaced by a newer flyer', 'refunded'];
  return { Scheduled: ['Starts ' + fmt(f.validFrom), 'new'], Ended: ['Ended', 'refunded'], Draft: ['Draft', 'pending'] }[s];
}

/* ---------- reading uploads: PDF pages and photos become ~1800px webp pages ---------- */
let pdfLib;
const pdfjs = async () => { if (!pdfLib) { pdfLib = await import('/admin/vendor/pdf.min.mjs'); pdfLib.GlobalWorkerOptions.workerSrc = '/admin/vendor/pdf.worker.min.mjs'; } return pdfLib; };
const blobOf = c => new Promise(r => c.toBlob(b => b && b.type === 'image/webp' ? r(b) : c.toBlob(r, 'image/jpeg', .86), 'image/webp', .86));
async function keep(c) { const key = uid('pg'); await F.putBlob(key, await blobOf(c)); return { key, w: c.width, h: c.height, label: '' }; }
function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return [c, x]; }

async function readFiles(files, prog) {
  const ok = [...files].filter(f => /^(application\/pdf|image\/(jpeg|png|webp))$/.test(f.type));
  if (!ok.length) throw new Error('Use a PDF, or JPG or PNG photos of the pages.');
  if (ok.some(f => f.size > MAXMB * 1e6)) throw new Error(`Each file must be under ${MAXMB} MB.`);
  const pages = [];
  for (const file of ok) {
    if (pages.length >= MAXP) break;
    if (file.type === 'application/pdf') {
      prog(pages.length, 'Opening the PDF');
      const doc = await (await pdfjs()).getDocument({ data: await file.arrayBuffer() }).promise;
      for (let n = 1; n <= doc.numPages && pages.length < MAXP; n++) {
        prog(pages.length, `Page ${n} of ${doc.numPages}`);
        const pg = await doc.getPage(n), v1 = pg.getViewport({ scale: 1 }), vp = pg.getViewport({ scale: Math.min(4, 1800 / Math.max(v1.width, v1.height)) });
        const [c, x] = canvas(vp.width, vp.height);
        await pg.render({ canvasContext: x, viewport: vp }).promise;
        pages.push(await keep(c));
      }
    } else {
      prog(pages.length, `Photo ${pages.length + 1}`);
      const bmp = await createImageBitmap(file), s = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
      const [c, x] = canvas(bmp.width * s, bmp.height * s);
      x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close && bmp.close();
      pages.push(await keep(c));
    }
  }
  return pages;
}

/* ---------- list ---------- */
function list(v) {
  const order = { 'In the app now': 0, Draft: 1 };
  const L = F.list().sort((a, b) => (order[state(a)[0]] ?? 2) - (order[state(b)[0]] ?? 2) || b.updatedAt - a.updatedAt);
  v.innerHTML = `<div class="head rise"><div><h1>Weekly flyer</h1><p>Upload the printed flyer, mark the products customers can tap, and pick the dates. The app and the flipbook switch to it the moment you publish.</p></div><div class="sp"></div>
    <label class="btn btn-pri" tabindex="0"><span class="shine"></span>${I('upload', 2)}Upload flyer<input type="file" class="fy-file" accept="application/pdf,image/jpeg,image/png,image/webp" multiple hidden></label></div>
  <div class="card fy-drop rise" style="--i:1"><div class="fy-dz">${I('flyer', 1.6)}<div><b>Drop the new flyer here</b><span>A PDF from the designer, or a photo of each page. Up to ${MAXP} pages.</span></div></div>
    <div class="fy-prog" hidden><div class="fy-bar"><i></i></div><span>Reading the flyer</span></div></div>
  <section class="fy-grid">${L.map((f, i) => {
    const [st, cls] = state(f), n = f.items.length, miss = f.items.filter(z => !z.n).length;
    return `<article class="card fy-card rise" style="--i:${i + 2}" data-id="${esc(f.id)}">
      <button class="fy-cv" data-ed data-miss aria-label="Edit ${esc(f.title)}"><img alt="">${f.pages.length > 1 ? `<span class="fy-np">${f.pages.length} pages</span>` : ''}</button>
      <div class="fy-tx"><div class="fy-t"><b>${esc(f.title)}</b>${tag(cls, esc(st))}</div>
        <span class="muted">${fmt(f.validFrom)} to ${fmt(f.validTo)} · ${n} product${n === 1 ? '' : 's'} to tap${miss ? ` · <b class="c-warn">${miss} need a name</b>` : ''}</span>
        <div class="fy-act"><button class="btn btn-pri btn-sm" data-ed><span class="shine"></span>Edit</button><button class="btn btn-ghost btn-sm" data-pv>${I('eye', 2)}Preview on phone</button><span class="sp"></span><button class="btn btn-ghost btn-sm fy-del" data-del>Delete</button></div></div></article>`;
  }).join('')}</section>`;
  $$('.fy-card', v).forEach(el => { const f = F.get(el.dataset.id); if (f && f.pages[0]) setImg($('.fy-cv img', el), f.pages[0]); });
  bindUpload(v, files => upload(v, files));
  $('.fy-grid', v).addEventListener('click', e => {
    const card = e.target.closest('.fy-card'); if (!card) return; const id = card.dataset.id;
    if (e.target.closest('[data-ed]')) { editing = id; sel = null; pageI = 0; draw(v); }
    else if (e.target.closest('[data-pv]')) preview(id);
    else if (e.target.closest('[data-del]')) {
      const b = e.target.closest('[data-del]');
      if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = 'Tap again to delete'; setTimeout(() => { if (b.isConnected) { b.classList.remove('arm'); b.textContent = 'Delete'; } }, 3000); return; }
      card.classList.add('gone'); setTimeout(() => { F.remove(id); draw(v); }, 260);
    }
  });
}

function bindUpload(v, go) {
  const dz = $('.fy-drop', v);
  $$('.fy-file', v).forEach(inp => inp.addEventListener('change', () => { if (inp.files.length) go(inp.files); inp.value = ''; }));
  if (!dz) return;
  ['dragenter', 'dragover'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(t => dz.addEventListener(t, e => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', e => { if (e.dataTransfer.files.length) go(e.dataTransfer.files); });
  dz.addEventListener('click', () => $('.fy-file', v).click());
}

async function upload(v, files) {
  const dz = $('.fy-drop', v), pr = $('.fy-prog', dz), bar = $('.fy-bar i', pr), lab = $('span', pr);
  dz.classList.add('busy'); pr.hidden = false;
  try {
    const pages = await readFiles(files, (n, t) => { lab.textContent = t; bar.style.width = Math.min(92, 12 + n * 9) + '%'; });
    bar.style.width = '100%';
    const f = F.save({ id: uid('f'), title: 'Weekly flyer', validFrom: iso(ymd(Date.now())), validTo: iso(ymd(Date.now() + 6 * 864e5), 1), status: 'draft', pages, items: [] });
    editing = f.id; sel = null; pageI = 0; setTimeout(() => draw(v), 250);
  } catch (err) {
    dz.classList.remove('busy'); pr.hidden = true;
    const p = $('.fy-dz span', dz); p.textContent = err.message || 'That file could not be read.'; p.classList.add('c-bad');
  }
}

function preview(id) {
  const u = '/flyer/?preview=' + encodeURIComponent(id);
  try { const c = top !== self && top.document.getElementById('cust'); if (c) { c.src = u + '&demo=1'; return; } } catch (e) { }
  window.open(u, '_blank', 'noopener');
}

/* ---------- editor ---------- */
function editor(v) {
  const f = F.get(editing); if (!f) { editing = null; return list(v); }
  pageI = Math.min(pageI, f.pages.length - 1);
  const [st, cls] = state(f), live = f.status === 'live';
  v.innerHTML = `<div class="fy-ed">
  <div class="fy-top rise">
    <button class="btn btn-ghost btn-sm" id="fyBack" aria-label="All flyers">${I('back', 2)}</button>
    <input class="fy-title" id="fyTitle" value="${esc(f.title)}" aria-label="Flyer name" maxlength="40">
    <label class="fy-date"><span>Starts</span><input type="date" id="fyFrom" value="${f.validFrom.slice(0, 10)}"></label>
    <label class="fy-date"><span>Ends</span><input type="date" id="fyTo" value="${f.validTo.slice(0, 10)}"></label>
    <span id="fySt">${tag(cls, esc(st))}</span><span class="fy-saved" id="fySaved">Saved</span>
    <span class="sp"></span>
    <button class="btn btn-ghost btn-sm" id="fyPv">${I('eye', 2)}Preview on phone</button>
    <button class="btn ${live ? 'btn-ghost' : 'btn-pri'} btn-sm" id="fyPub"><span class="shine"></span>${live ? 'Unpublish' : 'Publish'}</button>
  </div>
  <div class="fy-body">
    <aside class="fy-strip rise" style="--i:1" id="fyStrip">${f.pages.map((p, k) => `<button class="fy-th${k === pageI ? ' on' : ''}" data-i="${k}" data-miss><img alt=""><span>${k === 0 ? 'Cover' : k + 1}</span><em>${f.items.filter(z => z.page === k).length}</em></button>`).join('')}
      <label class="fy-th fy-add" tabindex="0">${I('plus', 2)}<span>Add pages</span><input type="file" class="fy-more" accept="application/pdf,image/jpeg,image/png,image/webp" multiple hidden></label></aside>
    <div class="fy-stage rise" style="--i:2"><div class="fy-cv2" id="fyCv" style="aspect-ratio:${f.pages[pageI].w}/${f.pages[pageI].h}"><img id="fyImg" alt="" draggable="false"><div class="fy-zl" id="fyZl"></div></div>
      <p class="fy-hint">${I('cursor', 2)}Drag across a product to make it tappable. Drag a box to move it, its corner to resize.</p></div>
    <aside class="card fy-side rise" style="--i:3" id="fySide"></aside>
  </div></div>`;
  const img = $('#fyImg', v), zl = $('#fyZl', v);
  setImg(img, f.pages[pageI]);
  $$('.fy-th[data-i]', v).forEach(b => setImg($('img', b), f.pages[+b.dataset.i]));

  const save = (quiet) => { F.save(f); if (!quiet) { const s = $('#fySaved', v); s.classList.remove('on'); void s.offsetWidth; s.classList.add('on'); } };
  let tSave; const saveSoon = () => { clearTimeout(tSave); tSave = setTimeout(save, 350); };
  const touch = () => { if (f.seed) delete f.seed; };
  const here = () => f.items.filter(z => z.page === pageI);
  const label = z => z.n ? (z.p == null ? esc(z.n) : 'AED ' + z.p.toFixed(2)) : 'Add a name';

  function zones() {
    zl.innerHTML = here().map(z => `<div class="fz${z.id === sel ? ' on' : ''}${z.n ? '' : ' bad'}" data-z="${esc(z.id)}" style="left:${z.x * 100}%;top:${z.y * 100}%;width:${z.w * 100}%;height:${z.h * 100}%"><b>${label(z)}</b>${z.id === sel ? '<i class="fz-h" aria-hidden="true"></i>' : ''}</div>`).join('');
    const t = $(`.fy-th[data-i="${pageI}"] em`, v); if (t) t.textContent = here().length;
  }
  function side() {
    const z = sel && f.items.find(x => x.id === sel), s = $('#fySide', v);
    if (z) {
      s.innerHTML = `<div class="fy-sh"><span class="fy-zi">${z.img ? `<img src="${esc(z.img)}" alt="">` : I('flyer', 1.6)}</span><div><b>Tappable product</b><span class="muted">Opens in the app when tapped</span></div></div>
        <label class="fy-f"><span>Name</span><input data-f="n" value="${esc(z.n || '')}" placeholder="Almarai Full Fat Milk" maxlength="60"></label>
        <label class="fy-f"><span>Size</span><input data-f="q" value="${esc(z.q || '')}" placeholder="2 L, 1 kg, pack of 6" maxlength="30"></label>
        <div class="fy-2"><label class="fy-f"><span>Offer price</span><input data-f="p" inputmode="decimal" value="${z.p == null ? '' : z.p.toFixed(2)}" placeholder="AED"></label>
        <label class="fy-f"><span>Was</span><input data-f="o" inputmode="decimal" value="${z.o == null ? '' : z.o.toFixed(2)}" placeholder="optional"></label></div>
        <label class="fy-f"><span>Badge</span><input data-f="tag" value="${esc(z.tag || '')}" placeholder="Max 2 per customer" maxlength="24"></label>
        <p class="fy-note muted">No price means the app shows "Price in store".</p>
        <div class="fy-sf"><button class="btn btn-ghost btn-sm" id="fyDone">Done</button><button class="btn btn-danger btn-sm" id="fyDel">Remove</button></div>`;
      const nm = $('[data-f="n"]', s); if (!z.n) setTimeout(() => nm.focus(), 30);
    } else {
      const H = here();
      s.innerHTML = `<div class="fy-sh"><div><b>${pageI === 0 ? 'Cover' : 'Page ' + (pageI + 1)}</b><span class="muted">${H.length} tappable product${H.length === 1 ? '' : 's'}</span></div></div>
        ${pageI ? `<label class="fy-f"><span>Page name in the flipbook</span><input id="fyPL" value="${esc(f.pages[pageI].label || '')}" placeholder="Fruit, veg & fish" maxlength="28"></label>` : ''}
        <div class="fy-list">${H.length ? H.map(z => `<button class="fy-row${z.n ? '' : ' bad'}" data-z="${esc(z.id)}"><span>${esc(z.n || 'Needs a name')}</span><b>${z.p == null ? '–' : z.p.toFixed(2)}</b></button>`).join('') : '<p class="muted fy-empty">Nothing tappable on this page yet. Drag across a product on the page to start.</p>'}</div>
        ${f.pages.length > 1 ? '<div class="fy-sf"><span class="sp"></span><button class="btn btn-danger btn-sm" id="fyDelP">Remove this page</button></div>' : ''}`;
    }
  }
  const pick = id => { sel = id; zones(); side(); };
  zones(); side();

  /* crop the product out of the page for the app's product card */
  function crop(z) {
    if (z.img && !z.img.startsWith('data:')) return;
    const go = () => { try { const nw = img.naturalWidth, nh = img.naturalHeight, sw = z.w * nw, sh = z.h * nh, s = Math.min(1, 260 / Math.max(sw, sh)); const [c, x] = canvas(sw * s, sh * s); x.drawImage(img, z.x * nw, z.y * nh, sw, sh, 0, 0, c.width, c.height); let u = c.toDataURL('image/webp', .8); if (!u.startsWith('data:image/webp')) u = c.toDataURL('image/jpeg', .8); z.img = u; save(true); } catch (e) { } };
    img.complete && img.naturalWidth ? go() : img.addEventListener('load', go, { once: true });
  }

  /* draw, move, resize */
  let drag = null;
  zl.addEventListener('pointerdown', e => {
    if (e.button) return;
    const r = zl.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
    const el = e.target.closest('.fz'), z = el && f.items.find(x => x.id === el.dataset.z);
    if (e.target.classList.contains('fz-h') && z) drag = { mode: 'size', z, r };
    else if (z) { if (sel !== z.id) pick(z.id); drag = { mode: 'move', z, r, dx: px - z.x, dy: py - z.y, moved: false }; }
    else { drag = { mode: 'new', r, x0: px, y0: py, ghost: Object.assign(document.createElement('div'), { className: 'fz ghost' }) }; zl.append(drag.ghost); }
    try { zl.setPointerCapture(e.pointerId); } catch (err) { } e.preventDefault();
  });
  zl.addEventListener('pointermove', e => {
    if (!drag) return;
    const r = drag.r, cl = (a, lo, hi) => Math.max(lo, Math.min(hi, a)), px = cl((e.clientX - r.left) / r.width, 0, 1), py = cl((e.clientY - r.top) / r.height, 0, 1);
    if (drag.mode === 'new') { const g = drag.ghost.style; drag.box = { x: Math.min(px, drag.x0), y: Math.min(py, drag.y0), w: Math.abs(px - drag.x0), h: Math.abs(py - drag.y0) }; g.left = drag.box.x * 100 + '%'; g.top = drag.box.y * 100 + '%'; g.width = drag.box.w * 100 + '%'; g.height = drag.box.h * 100 + '%'; }
    else {
      const z = drag.z, el = $(`.fz[data-z="${CSS.escape(z.id)}"]`, zl);
      if (drag.mode === 'move') { z.x = cl(px - drag.dx, 0, 1 - z.w); z.y = cl(py - drag.dy, 0, 1 - z.h); drag.moved = true; }
      else { z.w = cl(px - z.x, .02, 1 - z.x); z.h = cl(py - z.y, .015, 1 - z.y); drag.moved = true; }
      el.style.left = z.x * 100 + '%'; el.style.top = z.y * 100 + '%'; el.style.width = z.w * 100 + '%'; el.style.height = z.h * 100 + '%';
    }
  });
  const end = () => {
    if (!drag) return; const d = drag; drag = null;
    if (d.mode === 'new') {
      d.ghost.remove();
      if (!d.box || d.box.w < .025 || d.box.h < .02) { if (sel) pick(null); return; }
      const r4 = n => Math.round(n * 1e4) / 1e4;
      const z = { id: uid('z'), page: pageI, x: r4(d.box.x), y: r4(d.box.y), w: r4(d.box.w), h: r4(d.box.h), n: '', q: '', p: null, o: null, tag: '', img: '' };
      f.items.push(z); touch(); crop(z); save(); pick(z.id);
    } else if (d.moved) { ['x', 'y', 'w', 'h'].forEach(k => d.z[k] = Math.round(d.z[k] * 1e4) / 1e4); touch(); crop(d.z); save(); zones(); }
  };
  zl.addEventListener('pointerup', end); zl.addEventListener('pointercancel', end);

  /* side panel */
  const sideEl = $('#fySide', v);
  sideEl.addEventListener('input', e => {
    const k = e.target.dataset.f, z = sel && f.items.find(x => x.id === sel);
    if (e.target.id === 'fyPL') { f.pages[pageI].label = e.target.value.trim(); touch(); saveSoon(); return; }
    if (!k || !z) return;
    z[k] = k === 'p' || k === 'o' ? num(e.target.value) : e.target.value.trim(); touch(); saveSoon();
    const el = $(`.fz[data-z="${CSS.escape(z.id)}"]`, zl); if (el) { el.classList.toggle('bad', !z.n); $('b', el).textContent = z.n ? (z.p == null ? z.n : 'AED ' + z.p.toFixed(2)) : 'Add a name'; }
  });
  sideEl.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); clearTimeout(tSave); save(); pick(null); } });
  sideEl.addEventListener('click', e => {
    const row = e.target.closest('.fy-row'); if (row) return pick(row.dataset.z);
    if (e.target.closest('#fyDone')) { clearTimeout(tSave); save(); pick(null); }
    if (e.target.closest('#fyDel')) { f.items = f.items.filter(x => x.id !== sel); touch(); save(); pick(null); }
    if (e.target.closest('#fyDelP')) {
      const b = e.target.closest('#fyDelP');
      if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = 'Tap again to remove'; return; }
      const p = f.pages.splice(pageI, 1)[0]; if (p.key) F.delBlob(p.key);
      f.items = f.items.filter(z => z.page !== pageI).map(z => z.page > pageI ? Object.assign(z, { page: z.page - 1 }) : z);
      pageI = Math.max(0, pageI - 1); sel = null; touch(); save(); editor(v);
    }
  });
  const onKey = e => {
    if (!v.isConnected || (e.target.matches && e.target.matches('input,textarea'))) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { f.items = f.items.filter(x => x.id !== sel); touch(); save(); pick(null); }
    if (e.key === 'Escape' && sel) pick(null);
  };
  addEventListener('keydown', onKey); A.onCleanup(() => removeEventListener('keydown', onKey));

  /* pages */
  $('#fyStrip', v).addEventListener('click', e => { const b = e.target.closest('.fy-th[data-i]'); if (!b || +b.dataset.i === pageI) return; clearTimeout(tSave); save(true); pageI = +b.dataset.i; sel = null; editor(v); });
  $('.fy-more', v).addEventListener('change', async e => {
    const inp = e.target, add = $('.fy-add span', v); if (!inp.files.length) return;
    try { add.textContent = 'Reading'; const P = await readFiles(inp.files, (n, t) => add.textContent = t); f.pages.push(...P.slice(0, MAXP - f.pages.length)); touch(); save(); pageI = f.pages.length - P.length; editor(v); }
    catch (err) { add.textContent = err.message.split('.')[0]; }
  });

  /* top bar */
  $('#fyBack', v).addEventListener('click', () => { clearTimeout(tSave); save(true); editing = null; sel = null; draw(v); });
  $('#fyTitle', v).addEventListener('input', e => { f.title = e.target.value.trim() || 'Weekly flyer'; touch(); saveSoon(); });
  const dates = () => {
    const a = $('#fyFrom', v).value, b = $('#fyTo', v).value; if (!a || !b) return;
    f.validFrom = iso(a); f.validTo = iso(b < a ? a : b, 1); if (b < a) $('#fyTo', v).value = a;
    touch(); save(); const [s2, c2] = state(f); $('#fySt', v).innerHTML = tag(c2, esc(s2));
  };
  $('#fyFrom', v).addEventListener('change', dates); $('#fyTo', v).addEventListener('change', dates);
  $('#fyPv', v).addEventListener('click', () => { clearTimeout(tSave); save(true); preview(f.id); });
  $('#fyPub', v).addEventListener('click', () => {
    clearTimeout(tSave);
    if (f.status !== 'live') {
      const miss = f.items.filter(z => !z.n);
      if (miss.length) { pageI = miss[0].page; sel = miss[0].id; editor(v); $('#fySide .fy-note', v).innerHTML = `<b class="c-bad">Give ${miss.length === 1 ? 'this product' : `these ${miss.length} products`} a name before publishing.</b>`; return; }
      f.status = 'live';
    } else f.status = 'draft';
    touch(); save(); editor(v);
  });
}

function draw(v) { editing ? editor(v) : list(v); }
A.VIEWS.flyer = v => { v.innerHTML = '<div class="head"><div><h1>Weekly flyer</h1></div></div>'; seed().catch(() => { }).then(() => { if (v.isConnected) draw(v); }); };
})();
