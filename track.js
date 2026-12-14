/* Place order + live tracking, for the laptop demo (/demo/) only.
   Orders go on the shared order bus (rider/orders.js): the admin accepts them, the rider app rings,
   and every step the rider takes shows up here. Outside the demo the cart keeps its WhatsApp button. */
(function () {
  const Q = window.QuickOrders;
  if (!Q || !Q.STAGE) return;
  document.documentElement.classList.add('stage');

  const TKEY = 'quick.track.v1';
  const CUST = { name: 'Mariam Al Ali', phone: '+971 50 418 2290', address: 'Flat 1204, Al Safa Building, Al Nahda, Sharjah' };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  let tid = null; try { tid = localStorage.getItem(TKEY) } catch (e) { }

  /* cart button: renderCart() asks for this in place of the WhatsApp link */
  window.placeBtn = (c, tot) => `<button class="waorder placeit" type="button"><span><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><path d="M5 12l5 5L20 7"/></svg><span>Place order<small>${c} item${c > 1 ? 's' : ''} · Cash on delivery</small></span></span><span>AED ${tot.toFixed(2)} ›</span></button>`;

  document.addEventListener('click', async e => {
    const b = e.target.closest('.placeit'); if (!b || b.disabled) return;
    const keys = order.filter(k => cart[k]); if (!keys.length) return;
    b.disabled = true; b.classList.add('busy');
    const items = keys.map(k => { const p = prod[k]; return { n: p.n, q: p.q + (p.cut ? ' · ' + p.cut : ''), c: cart[k], p: +(p.pr * cart[k]).toFixed(2) } });
    const itemsTotal = +items.reduce((a, i) => a + i.p, 0).toFixed(2), fee = itemsTotal >= FREE ? 0 : FEE;
    const o = await Q.place({ hold: true, items, itemsTotal, fee, total: +(itemsTotal + fee).toFixed(2), name: CUST.name, phone: CUST.phone, address: CUST.address, payment: 'Cash on delivery' });
    keys.forEach(k => { delete cart[k] }); order = []; keys.forEach(syncCards); upd(false);
    closeCart();
    tid = o.id; try { localStorage.setItem(TKEY, tid) } catch (er) { }
    setTimeout(() => open(true), 260);
  });

  /* ---------- tracking screen ---------- */
  const STEPS = [
    ['Order placed', o => o.createdAt],
    ['Store accepted', o => o.adminOk ? (o.acceptedByStoreAt || o.createdAt) : 0],
    ['Rider assigned', o => o.acceptedAt || 0],
    ['Picked up', o => o.pickedAt || hist(o, 'picked_up')],
    ['Delivered', o => o.deliveredAt || hist(o, 'delivered')]
  ];
  const hist = (o, s) => { const h = (o.history || []).find(x => x.s === s); return h ? h.t : 0 };
  function stage(o) {
    if (o.status === 'delivered') return 4;
    if (o.status === 'picked_up') return 3;
    if (o.status === 'assigned' || o.status === 'at_store') return 2;
    return o.adminOk ? 1 : 0;
  }
  function words(o) {
    const r = o.rider ? esc(o.rider.name.split(' ')[0]) : 'Your rider';
    switch (o.status) {
      case 'delivered': { const m = Math.max(1, Math.round((hist(o, 'delivered') - o.createdAt) / 60000)); return ['Delivered', `Enjoy your groceries. That took ${m} min.`] }
      case 'picked_up': return ['On the way to you', `${r} has your bag. Keep your code ready.`];
      case 'at_store': return [`${r} is at the store`, 'Collecting your bag from the counter'];
      case 'assigned': return [`${r} is heading to the store`, 'Your bag is packed and waiting'];
      default: return o.adminOk ? ['Packing your order', 'Finding the nearest rider for you'] : ['Order sent to the store', 'Quick Branch 3 is checking your items'];
    }
  }

  /* ---------- rider tip and rating (the way Zomato and Swiggy do it) ----------
     Tip: offered on the tracking screen while the order is on its way. Preset amounts with a
     "Most tipped" tag, an Other amount, and the promise that 100% goes to the rider. Orders here
     are cash on delivery, so the tip is paid at the door with the order and shows on the rider's app.
     Rating: once delivered, 5 stars, then tags that match the stars (what went well or wrong),
     an optional note, and a submit. Until it is rated, the pill on the home screen asks for it. */
  const TIPS = [3, 5, 10], TOP_TIP = 5, TIP_MAX = 50;
  const RATE_LBL = ['', 'Terrible', 'Bad', 'Okay', 'Good', 'Loved it!'];
  const GOOD = ['On time', 'Polite', 'Handled with care', 'Followed instructions', 'Kept cold items cold', 'Easy to reach'];
  const BAD = ['Late delivery', 'Rude behaviour', 'Items damaged', "Didn't follow instructions", 'Hard to reach', 'Asked for extra money'];
  const OPEN = ['placed', 'assigned', 'at_store', 'picked_up'];
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z"/></svg>';
  const HEART = '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"/></svg>';
  let ui = { id: null };
  const uiFor = o => { if (ui.id !== o.id) ui = { id: o.id, tip: null, other: false, edit: false, stars: 0, tags: [], note: '', busy: false }; return ui };
  const first = o => o.rider ? o.rider.name.split(' ')[0] : '';
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
  const tipOk = v => Number.isInteger(v) && v >= 1 && v <= TIP_MAX;
  const tipLbl = (v, cur) => tipOk(v) ? (cur ? (v === cur ? `Keep AED ${v} tip` : `Change tip to AED ${v}`) : `Add AED ${v} tip`) : v > TIP_MAX ? `Up to AED ${TIP_MAX}` : 'Enter an amount';

  function tipCard(o) {
    const u = uiFor(o), tip = +o.tip || 0, rn = first(o), who = rn ? esc(rn) : 'your rider';
    if (tip && !u.edit) return `<div class="tk-card tk-tip tk-tipped"><span class="tk-tipic">${HEART}</span><div><b>AED ${tip} tip added for ${who}</b><span>Pay it with your order. 100% goes to ${who}.</span></div><button class="tk-link" type="button" data-tk="tipedit">Change</button></div>`;
    const sel = u.tip, ok = tipOk(sel);
    return `<div class="tk-card tk-tip"><div class="tk-tiph"><div><b>${tip ? 'Change your tip' : 'Tip your delivery partner'}</b><span>${rn ? `Say thanks to ${who} for the ride over.` : 'Say thanks to your rider.'} 100% of the tip goes to them.</span></div><span class="tk-tipic">${HEART}</span></div>
      <div class="tk-chips">${TIPS.map(a => `<button type="button" class="tk-chip${!u.other && sel === a ? ' on' : ''}" data-tip="${a}" aria-pressed="${!u.other && sel === a}">${a === TOP_TIP ? '<small>Most tipped</small>' : ''}AED ${a}</button>`).join('')}<button type="button" class="tk-chip${u.other ? ' on' : ''}" data-tip="other" aria-pressed="${u.other}">Other</button></div>
      ${u.other ? `<label class="tk-other"><span>AED</span><input id="tkTipIn" type="text" inputmode="numeric" maxlength="2" placeholder="Enter amount" autocomplete="off" value="${sel || ''}" aria-label="Tip amount in AED"><small>Up to AED ${TIP_MAX}</small></label>` : ''}
      ${sel != null || u.other ? `<button type="button" class="tk-tipgo" data-tk="tipadd"${ok ? '' : ' disabled'}>${tipLbl(sel, tip)}</button>` : ''}
      ${tip ? `<div class="tk-tipfoot"><button class="tk-link" type="button" data-tk="tipcancel">Cancel</button><button class="tk-link red" type="button" data-tk="tipremove">Remove tip</button></div>` : ''}</div>`;
  }

  const starsRow = (n, cls) => `<span class="${cls}" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
  function rateCard(o) {
    if (!o.rider) return '';
    const u = uiFor(o), rn = esc(first(o)), r = o.rating;
    if (r) return `<div class="tk-card tk-rated"><div class="tk-av">${esc(initials(o.rider.name))}</div><div><b>You rated ${rn}</b>${starsRow(r.stars, 'tk-mini')}${r.tags && r.tags.length ? `<span class="tk-said">${r.tags.map(esc).join(' · ')}</span>` : ''}</div><span class="tk-thx">Thank you</span></div>`;
    const n = u.stars, list = n >= 4 ? GOOD : BAD;
    return `<div class="tk-card tk-rate"><div class="tk-rh"><div class="tk-av">${esc(initials(o.rider.name))}</div><div><b>How was your delivery?</b><span>Rate ${rn} · ${esc(o.rider.vehicle || 'Bike')} · Quick rider</span></div></div>
      <div class="tk-stars" role="radiogroup" aria-label="Rate ${rn}">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" class="${i <= n ? 'on' : ''}" data-star="${i}" aria-checked="${i === n}" aria-label="${i} star${i > 1 ? 's' : ''}">${STAR}</button>`).join('')}</div>
      <p class="tk-rlbl s${n}">${n ? RATE_LBL[n] : 'Tap a star to rate'}</p>
      ${n ? `<h6>${n >= 4 ? 'What went well?' : 'What went wrong?'}</h6><div class="tk-tags">${list.map((t, i) => `<button type="button" class="tk-tag${u.tags.includes(t) ? ' on' : ''}" data-tag="${i}" aria-pressed="${u.tags.includes(t)}">${esc(t)}</button>`).join('')}</div>
      <textarea id="tkNote" rows="2" maxlength="140" placeholder="Add a note for ${rn} (optional)" aria-label="Note for ${rn}">${esc(u.note)}</textarea>
      <button type="button" class="tk-send" data-tk="rate"${u.busy ? ' disabled' : ''}>Submit rating</button>` : ''}</div>`;
  }
  const redraw = () => { const o = tid && Q.get(tid); if (o && el.classList.contains('show')) draw(o) };

  const el = document.createElement('div');
  el.className = 'trk'; el.id = 'trk'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Order tracking');
  const pill = document.createElement('button');
  pill.className = 'trkpill'; pill.type = 'button';
  document.body.append(el, pill);
  pill.addEventListener('click', () => open(true));
  el.addEventListener('click', async e => {
    const o = tid && Q.get(tid), t = e.target;
    if (o) {
      const u = uiFor(o), b = t.closest('[data-tip],[data-star],[data-tag],[data-tk]');
      if (b && b.dataset.tip) {
        if (b.dataset.tip === 'other') { u.other = true; u.tip = null; redraw(); const f = $('tkTipIn'); f && f.focus() }
        else { u.other = false; u.tip = +b.dataset.tip; redraw() }
        return;
      }
      if (b && b.dataset.star) { const n = +b.dataset.star, l = n >= 4 ? GOOD : BAD; u.stars = n; u.tags = u.tags.filter(x => l.includes(x)); redraw(); if (navigator.vibrate) navigator.vibrate(15); return }
      if (b && b.dataset.tag) { const l = u.stars >= 4 ? GOOD : BAD, x = l[+b.dataset.tag]; u.tags = u.tags.includes(x) ? u.tags.filter(y => y !== x) : u.tags.concat(x); redraw(); return }
      const k = b && b.dataset.tk;
      if (k === 'tipedit') { u.edit = true; u.other = false; u.tip = +o.tip || null; if (u.tip && !TIPS.includes(u.tip)) u.other = true; redraw(); return }
      if (k === 'tipcancel') { u.edit = false; u.other = false; u.tip = null; redraw(); return }
      if (k === 'tipadd' || k === 'tipremove') {
        const v = k === 'tipadd' ? u.tip : 0; if (k === 'tipadd' && !tipOk(v)) return;
        b.disabled = true;
        const r = await Q.update(o.id, { tip: v }, OPEN);
        u.edit = false; u.other = false; u.tip = null;
        if (!r) redraw();   /* delivered in the meantime: the card goes away */
        return;
      }
      if (k === 'rate') {
        if (!u.stars || u.busy) return;
        u.busy = true; b.disabled = true;
        await Q.update(o.id, { rating: { stars: u.stars, tags: u.tags.slice(), note: u.note.trim(), t: Date.now() } });
        u.busy = false; if (navigator.vibrate) navigator.vibrate(30);
        return;
      }
    }
    if (t.closest('[data-tk=close]')) close();
    else if (t.closest('[data-tk=again]')) { tid = null; try { localStorage.removeItem(TKEY) } catch (er) { } close(); sync() }
  });

  el.addEventListener('input', e => {
    const o = tid && Q.get(tid); if (!o) return;
    const u = uiFor(o);
    if (e.target.id === 'tkNote') u.note = e.target.value.slice(0, 140);
    if (e.target.id === 'tkTipIn') {
      const v = e.target.value = e.target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, 2);
      u.tip = v ? +v : null;
      const go = el.querySelector('[data-tk=tipadd]'), ok = tipOk(u.tip);   /* update in place so the keyboard stays open */
      if (go) { go.disabled = !ok; go.textContent = tipLbl(u.tip, +o.tip || 0) }
    }
  });
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'tkTipIn') { e.preventDefault(); const go = el.querySelector('[data-tk=tipadd]'); if (go && !go.disabled) go.click() } });

  let lastSt = -1, lastH = '', lastBody = '';
  function draw(o, fresh) {
    const s = stage(o), [h, p] = words(o), n = o.items.reduce((a, i) => a + i.c, 0), done = s === 4;
    const eta = o.createdAt + 20 * 60000;
    if (fresh || !el.firstChild) {
      el.innerHTML = `<div class="tk-in">
        <div class="tk-top"><div class="tk-bar"><button class="tk-x" data-tk="close" aria-label="Close tracking"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6"><path d="M15 6l-6 6 6 6"/></svg></button><span>Order #${esc(o.id)}</span><span class="tk-eta" id="tkEta"></span></div>
          <div class="tk-h"><h2 id="tkH"></h2></div><p id="tkP"></p>
          <div class="tk-seg">${STEPS.map(() => '<i><b></b></i>').join('')}</div></div>
        <div class="tk-body" id="tkBody"></div></div>`;
      lastSt = -1; lastH = ''; lastBody = '';
    }
    el.classList.toggle('done', done);
    $('tkEta').textContent = done ? 'Delivered ' + hm(hist(o, 'delivered')) : 'Arrives by ' + hm(eta);
    if (h !== lastH) {
      const H = $('tkH');
      if (lastH) { H.classList.remove('in'); void H.offsetWidth; H.classList.add('in') }
      H.textContent = h; $('tkP').textContent = p; lastH = h;
    }
    el.querySelectorAll('.tk-seg i').forEach((x, i) => { x.classList.toggle('on', i <= s); x.classList.toggle('now', i === s + 1) });

    const rider = o.rider ? `<div class="tk-card tk-rider"><div class="tk-av">${esc(o.rider.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</div><div><b>${esc(o.rider.name)}</b><span>${esc(o.rider.vehicle || 'Bike')} · Quick rider</span></div><button class="tk-call" aria-label="Call rider" disabled><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg></button></div>` : '';
    const code = done ? '' : `<div class="tk-card tk-code"><div><b>Delivery code</b><span>Tell ${o.rider ? esc(o.rider.name.split(' ')[0]) : 'your rider'} this code at the door</span></div><div class="tk-digits">${o.otp.split('').map(d => `<i>${d}</i>`).join('')}</div></div>`;
    const steps = `<div class="tk-card"><h5>Order status</h5><ol class="tk-steps">${STEPS.map(([label, at], i) => { const t = at(o); return `<li class="${i <= s ? 'ok' : i === s + 1 ? 'now' : ''}"><span class="d"></span><b>${label}</b><em>${i <= s && t ? hm(t) : ''}</em></li>` }).join('')}</ol></div>`;
    const tip = +o.tip || 0;
    const items = `<div class="tk-card"><h5>${n} item${n > 1 ? 's' : ''} · AED ${(o.total + tip).toFixed(2)}</h5>${o.items.map(i => `<div class="tk-it"><span>${i.c} × ${esc(i.n)}</span><span>AED ${i.p.toFixed(2)}</span></div>`).join('')}${tip ? `<div class="tk-it tk-tipline"><span>Tip for ${o.rider ? esc(first(o)) : 'your rider'}</span><span>AED ${tip.toFixed(2)}</span></div>` : ''}<div class="tk-it tk-sub"><span>${esc(o.payment)}</span><span>${o.fee ? 'Delivery AED ' + o.fee.toFixed(2) : 'Free delivery'}</span></div></div>`;
    const top = done ? `<div class="tk-card tk-done"><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><div><b>Thanks for ordering with Quick</b><span>Delivered to ${esc(o.customer.address)}</span></div></div>` : '';
    const html = top + (done ? rateCard(o) : rider) + code + (done ? '' : tipCard(o)) + steps + items + (done ? '<button class="waorder tk-again" data-tk="again" type="button"><span>Back to shopping</span><span>›</span></button>' : '');
    const body = $('tkBody');
    if (html !== lastBody) {
      const a = document.activeElement, fid = a && body.contains(a) ? a.id : '';
      body.classList.toggle('settled', lastBody !== ''); body.classList.toggle('ticked', lastBody.includes('tk-done')); body.innerHTML = html; lastBody = html;
      const f = fid && $(fid);   /* keep typing in the tip or note box when the order moves on */
      if (f) { f.focus({ preventScroll: true }); const L = f.value.length; f.setSelectionRange(L, L) }
    }   /* redraw only when the order changed */
    if (s !== lastSt && lastSt >= 0 && navigator.vibrate) navigator.vibrate(40);
    lastSt = s;
  }

  const wantsRating = o => o.status === 'delivered' && o.rider && !o.rating;
  function pillText(o) {
    const rate = wantsRating(o), [h] = words(o);
    pill.classList.toggle('rate', rate);
    pill.innerHTML = `<span class="tp-dot">${rate ? STAR : ''}</span><span><b>${rate ? 'How was your delivery?' : esc(h)}</b><small>${rate ? `Tap to rate ${esc(first(o))}` : `Order #${esc(o.id)} · tap to track`}</small></span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M9 6l6 6-6 6"/></svg>`;
  }
  window.openTrack = id => { if (!Q.get(id)) return; tid = id; try { localStorage.setItem(TKEY, tid) } catch (e) { } open(true) };
  function open(fresh) { const o = tid && Q.get(tid); if (!o) return; draw(o, fresh); el.classList.add('show'); document.body.classList.add('lock'); pill.classList.remove('show') }
  function close() { el.classList.remove('show'); document.body.classList.remove('lock'); sync() }
  function sync() {
    const o = tid && Q.get(tid);
    if (!o) { tid = null; el.classList.remove('show'); pill.classList.remove('show'); return }
    if (el.classList.contains('show')) draw(o);
    else { pillText(o); pill.classList.toggle('show', o.status !== 'delivered' || wantsRating(o)); pill.classList.toggle('up', $('cartpill').classList.contains('show')) }
  }
  Q.on(m => { if (m.type === 'reset') { try { localStorage.removeItem(TKEY) } catch (e) { } tid = null; document.body.classList.remove('lock') } if (m.type !== 'rider') sync() });
  new MutationObserver(sync).observe($('cartpill'), { attributes: true, attributeFilter: ['class'] });
  sync();
})();
