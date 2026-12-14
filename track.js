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

  /* ---------- rider tip and rating, laid out the way Zomato and Swiggy do it ----------
     Tip: offered while the order is on its way. Preset amounts, one marked "Most tipped", an Other amount,
     and the promise that 100% goes to the rider. Orders are cash on delivery, so the tip is paid at the door
     and shows on the rider's app. Rating: once delivered, 5 stars coloured by the score, tags that match it,
     an optional note, submit. Flat cards, one accent colour, short motion only where something changed. */
  const TIPS = [3, 5, 10], TOP_TIP = 5, TIP_MAX = 50;
  const RATE_LBL = ['', 'Terrible', 'Bad', 'Okay', 'Good', 'Excellent'];
  const GOOD = ['On time', 'Polite', 'Handled with care', 'Followed instructions', 'Kept cold items cold', 'Easy to reach'];
  const BAD = ['Late delivery', 'Rude behaviour', 'Items damaged', "Didn't follow instructions", 'Hard to reach', 'Asked for extra money'];
  const OPEN = ['placed', 'assigned', 'at_store', 'picked_up'];
  const STAR_D = 'M12 2.8l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.6l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z';
  const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}"/></svg>`;
  const TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7"/></svg>';
  const DEFS = '';

  /* one-shot motion: kept in the markup only for its own duration, so a redraw in the middle does not replay it */
  const fxSet = (u, k, ms, data) => { u.fx[k] = Object.assign({ until: Date.now() + ms }, data) };
  const fxOn = (u, k) => { const f = u.fx[k]; return f && f.until > Date.now() ? f : null };

  let ui = { id: null };
  const uiFor = o => { if (ui.id !== o.id) ui = { id: o.id, tip: null, other: false, edit: false, stars: 0, tags: [], note: '', busy: false, fx: {} }; return ui };
  const first = o => o.rider ? o.rider.name.split(' ')[0] : '';
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
  const tipOk = v => Number.isInteger(v) && v >= 1 && v <= TIP_MAX;
  const tipLbl = (v, cur) => tipOk(v) ? (cur ? (v === cur ? `Keep AED ${v} tip` : `Change tip to AED ${v}`) : `Add AED ${v} tip`) : v > TIP_MAX ? `Up to AED ${TIP_MAX}` : 'Enter an amount';

  function tipCard(o) {
    const u = uiFor(o), tip = +o.tip || 0, rn = first(o), who = rn ? esc(rn) : 'your rider';
    if (tip && !u.edit) return `<div class="tk-card tk-tipped${fxOn(u, 'added') ? ' new' : ''}"><span class="tk-ok">${TICK}</span><div><b>You tipped AED ${tip}</b><span>${rn ? who : 'Your rider'} gets all of it, paid with your order</span></div><button class="tk-link" type="button" data-tk="tipedit">Edit</button></div>`;
    const sel = u.tip, ok = tipOk(sel), show = sel != null || u.other, rv = fxOn(u, 'reveal');
    const chip = a => { const on = !u.other && sel === a; return `<button type="button" role="radio" class="tk-chip${on ? ' on' : ''}${a === TOP_TIP ? ' top' : ''}" data-tip="${a}" aria-checked="${on}"><b>AED ${a}</b>${a === TOP_TIP ? '<em>Most tipped</em>' : ''}</button>` };
    return `<div class="tk-card tk-tip"><div class="tk-th"><div><b>${tip ? 'Change your tip' : `Tip ${who}`}</b><span>Your kindness means a lot. 100% of the tip goes to ${who}.</span></div>${o.rider ? `<span class="tk-tav">${esc(initials(o.rider.name))}</span>` : ''}</div>
      <div class="tk-chips" role="radiogroup" aria-label="Tip amount">${TIPS.map(chip).join('')}<button type="button" role="radio" class="tk-chip${u.other ? ' on' : ''}" data-tip="other" aria-checked="${u.other}"><b>Other</b></button></div>
      ${u.other ? `<label class="tk-other${rv && rv.other ? ' in' : ''}"><span>AED</span><input id="tkTipIn" type="text" inputmode="numeric" maxlength="2" placeholder="Enter amount" autocomplete="off" value="${sel || ''}" aria-label="Tip amount in AED"><small>Max ${TIP_MAX}</small></label>` : ''}
      ${show ? `<button type="button" class="tk-cta${rv && rv.go ? ' in' : ''}" data-tk="tipadd"${ok ? '' : ' disabled'}>${tipLbl(sel, tip)}</button>` : ''}
      ${tip ? `<div class="tk-tipfoot"><button class="tk-link" type="button" data-tk="tipcancel">Cancel</button><button class="tk-link red" type="button" data-tk="tipremove">Remove tip</button></div>` : ''}</div>`;
  }

  const starsRow = (n, cls) => `<span class="${cls} r${n}" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
  function rateCard(o) {
    if (!o.rider) return '';
    const u = uiFor(o), rn = esc(first(o)), r = o.rating;
    if (r) return `<div class="tk-card tk-rated${fxOn(u, 'rated') ? ' new' : ''}"><div class="tk-av">${esc(initials(o.rider.name))}</div><div><b>You rated ${rn}</b>${starsRow(r.stars, 'tk-mini')}${r.tags && r.tags.length ? `<span class="tk-said">${r.tags.map(esc).join(' · ')}</span>` : ''}</div><span class="tk-thx">${TICK}Sent</span></div>`;
    const n = u.stars, list = n >= 4 ? GOOD : BAD, sf = fxOn(u, 'star'), tf = fxOn(u, 'tags');
    const star = i => `<button type="button" role="radio" class="${i <= n ? 'on' : ''}${sf && i === n ? ' pop' : ''}" data-star="${i}" aria-checked="${i === n}" aria-label="${i} star${i > 1 ? 's' : ''}">${STAR}</button>`;
    const tag = (t, i) => { const on = u.tags.includes(t); return `<button type="button" class="tk-tag${on ? ' on' : ''}" style="--i:${i}" data-tag="${i}" aria-pressed="${on}">${on ? TICK : ''}${esc(t)}</button>` };
    return `<div class="tk-card tk-rate"><div class="tk-rh"><div class="tk-av">${esc(initials(o.rider.name))}</div><div><b>How was your delivery?</b><span>${esc(o.rider.name)} · ${esc(o.rider.vehicle || 'Bike')}</span></div></div>
      <div class="tk-stars r${n}" role="radiogroup" aria-label="Rate ${rn}">${[1, 2, 3, 4, 5].map(star).join('')}</div>
      <p class="tk-rlbl r${n}">${n ? RATE_LBL[n] : 'Tap a star to rate'}</p>
      ${n ? `<div class="tk-more${tf ? ' in' : ''}"><h6>${n >= 4 ? 'What did you like?' : 'What went wrong?'}</h6><div class="tk-tags">${list.map(tag).join('')}</div>
      <textarea id="tkNote" rows="2" maxlength="140" placeholder="Anything else for ${rn}? (optional)" aria-label="Note for ${rn}">${esc(u.note)}</textarea>
      <button type="button" class="tk-cta" data-tk="rate"${u.busy ? ' disabled' : ''}>Submit rating</button></div>` : ''}</div>`;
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
        const hadGo = u.tip != null || u.other, hadOther = u.other;
        if (b.dataset.tip === 'other') { u.other = true; u.tip = null } else { u.other = false; u.tip = +b.dataset.tip }
        if (!hadGo || (u.other && !hadOther)) fxSet(u, 'reveal', 400, { go: !hadGo, other: u.other && !hadOther });
        redraw();
        if (u.other) { const f = $('tkTipIn'); f && f.focus() }
        return;
      }
      if (b && b.dataset.star) {
        const n = +b.dataset.star, l = n >= 4 ? GOOD : BAD, was = u.stars;
        if (n === was) return;
        u.stars = n; u.tags = u.tags.filter(x => l.includes(x));
        fxSet(u, 'star', 400);
        if (!was || (was >= 4) !== (n >= 4)) fxSet(u, 'tags', 500);
        redraw(); if (navigator.vibrate) navigator.vibrate(10);
        return;
      }
      if (b && b.dataset.tag) {
        const l = u.stars >= 4 ? GOOD : BAD, x = l[+b.dataset.tag];
        u.tags = u.tags.includes(x) ? u.tags.filter(y => y !== x) : u.tags.concat(x);
        redraw(); return;
      }
      const k = b && b.dataset.tk;
      if (k === 'tipedit') { u.edit = true; u.other = false; u.tip = +o.tip || null; if (u.tip && !TIPS.includes(u.tip)) u.other = true; redraw(); return }
      if (k === 'tipcancel') { u.edit = false; u.other = false; u.tip = null; redraw(); return }
      if (k === 'tipadd' || k === 'tipremove') {
        const v = k === 'tipadd' ? u.tip : 0; if (k === 'tipadd' && !tipOk(v)) return;
        b.disabled = true;
        const r = await Q.update(o.id, { tip: v }, OPEN);
        u.edit = false; u.other = false; u.tip = null; u.fx = {};
        if (v && r) fxSet(u, 'added', 600);
        redraw();   /* also when delivered in the meantime: the card goes away */
        return;
      }
      if (k === 'rate') {
        if (!u.stars || u.busy) return;
        u.busy = true; b.disabled = true;
        await Q.update(o.id, { rating: { stars: u.stars, tags: u.tags.slice(), note: u.note.trim(), t: Date.now() } });
        u.busy = false; fxSet(u, 'rated', 600); redraw(); if (navigator.vibrate) navigator.vibrate(20);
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
      el.innerHTML = DEFS + `<div class="tk-in">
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
