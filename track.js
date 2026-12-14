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
  const STAR_D = 'M12 2.6l2.85 5.9 6.5.85-4.75 4.5 1.2 6.45L12 17.2l-5.8 3.1 1.2-6.45-4.75-4.5 6.5-.85z';
  const HEART_D = 'M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z';
  /* liquid surface: a wave with a 12px period, slid sideways forever and raised to fill a shape */
  const WAVE = 'M-24 3c3-1.6 3-1.6 6 0s3 1.6 6 0 3-1.6 6 0 3 1.6 6 0 3-1.6 6 0 3 1.6 6 0 3-1.6 6 0 3 1.6 6 0V26H-24z';
  const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_D}"/></svg>`;
  const DEFS = `<svg class="tk-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>
    <filter id="tkGoo"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8"/></filter>
    <linearGradient id="tkGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE47A"/><stop offset=".55" stop-color="#FFC21A"/><stop offset="1" stop-color="#F29A00"/></linearGradient>
    <linearGradient id="tkLove" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF8A7A"/><stop offset="1" stop-color="#E3161B"/></linearGradient>
    <clipPath id="tkStarClip"><path d="${STAR_D}"/></clipPath><clipPath id="tkHeartClip"><path d="${HEART_D}"/></clipPath></defs></svg>`;
  const liquid = (clip, grad, style, cls) => `<g clip-path="url(#${clip})"><g class="lq${cls || ''}" style="${style}"><path class="wv" d="${WAVE}" fill="url(#${grad})"/></g></g>`;

  /* one-shot effects: an effect stays in the markup only for its own duration, so a redraw
     in the middle (another order moving on) renders the same HTML and does not restart it */
  const fxSet = (u, k, ms, data) => { u.fx[k] = Object.assign({ until: Date.now() + ms }, data) };
  const fxOn = (u, k) => { const f = u.fx[k]; return f && f.until > Date.now() ? f : null };
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function burst(node, colors, n) {   /* droplets thrown out from a point, removed when they land */
    if (!node || calm() || !document.body.animate) return;
    const r = node.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    for (let i = 0; i < n; i++) {
      const d = document.createElement('i'), z = 4 + Math.random() * 5, a = i / n * Math.PI * 2 + Math.random() * .5, far = 40 + Math.random() * (30 + r.width / 2.4);
      d.className = 'tk-drop'; d.style.cssText = `left:${cx}px;top:${cy}px;width:${z}px;height:${z}px;background:${colors[i % colors.length]}`;
      document.body.append(d);
      d.animate([{ transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * far * .7}px),calc(-50% + ${Math.sin(a) * far * .7}px)) scale(1.1)`, opacity: 1, offset: .55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * far}px),calc(-50% + ${Math.sin(a) * far + 18}px)) scale(.2)`, opacity: 0 }],
        { duration: 750 + Math.random() * 450, easing: 'cubic-bezier(.16,1,.3,1)' }).onfinish = () => d.remove();
    }
  }

  let ui = { id: null };
  const uiFor = o => { if (ui.id !== o.id) ui = { id: o.id, tip: null, other: false, edit: false, stars: 0, tags: [], note: '', busy: false, fx: {} }; return ui };
  const first = o => o.rider ? o.rider.name.split(' ')[0] : '';
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2);
  const tipOk = v => Number.isInteger(v) && v >= 1 && v <= TIP_MAX;
  const tipLbl = (v, cur) => tipOk(v) ? (cur ? (v === cur ? `Keep AED ${v} tip` : `Change tip to AED ${v}`) : `Add AED ${v} tip`) : v > TIP_MAX ? `Up to AED ${TIP_MAX}` : 'Enter an amount';
  const chipIdx = u => u.other ? 3 : TIPS.indexOf(u.tip);
  const level = v => tipOk(v) ? Math.min(1, .25 + v / 13.3) : .16;   /* how full the heart is for a tip */
  const lvlY = f => (18 * (1 - f)).toFixed(1) + 'px';
  const heart = (f, from, cls) => `<span class="tk-tipic${cls || ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="h0" d="${HEART_D}"/>${liquid('tkHeartClip', 'tkLove', `--y:${lvlY(f)}` + (from != null ? `;--y0:${lvlY(from)}` : ''), from != null ? ' rise' : '')}<path class="h1" d="${HEART_D}"/></svg></span>`;

  function tipCard(o) {
    const u = uiFor(o), tip = +o.tip || 0, rn = first(o), who = rn ? esc(rn) : 'your rider';
    if (tip && !u.edit) {
      const pour = fxOn(u, 'pour');
      return `<div class="tk-card tk-tip tk-tipped${pour ? ' pour' : ''}">${heart(1, pour ? pour.from : null, ' beat')}<div><b>AED ${tip} tip added for ${who}</b><span>Pay it with your order. 100% goes to ${who}.</span></div><button class="tk-link" type="button" data-tk="tipedit">Change</button></div>`;
    }
    const sel = u.tip, ok = tipOk(sel), idx = chipIdx(u), cf = fxOn(u, 'chip'), hf = fxOn(u, 'heart'), rv = fxOn(u, 'reveal');
    const move = cf ? (cf.from < 0 ? ' pop' : ' slide') : '', st = `--to:${idx};--from:${cf ? Math.max(cf.from, 0) : idx}`;
    return `<div class="tk-card tk-tip tk-aura"><div class="tk-tiph"><div><b>${tip ? 'Change your tip' : 'Tip your delivery partner'}</b><span>${rn ? `Say thanks to ${who} for the ride over.` : 'Say thanks to your rider.'} 100% of the tip goes to them.</span></div>${heart(level(sel), hf ? hf.from : null)}</div>
      <div class="tk-chips">${idx >= 0 ? `<span class="tk-goo" aria-hidden="true"><i class="b1${move}" style="${st}"></i><i class="b2${move}" style="${st}"></i></span>` : ''}${TIPS.map(a => `<button type="button" class="tk-chip${!u.other && sel === a ? ' on' : ''}" data-tip="${a}" aria-pressed="${!u.other && sel === a}">${a === TOP_TIP ? '<small>Most tipped</small>' : ''}AED ${a}</button>`).join('')}<button type="button" class="tk-chip${u.other ? ' on' : ''}" data-tip="other" aria-pressed="${u.other}">Other</button></div>
      ${u.other ? `<label class="tk-other${rv && rv.other ? ' enter' : ''}"><span>AED</span><input id="tkTipIn" type="text" inputmode="numeric" maxlength="2" placeholder="Enter amount" autocomplete="off" value="${sel || ''}" aria-label="Tip amount in AED"><small>Up to AED ${TIP_MAX}</small></label>` : ''}
      ${sel != null || u.other ? `<button type="button" class="tk-tipgo tk-liq${rv && rv.go ? ' enter' : ''}" data-tk="tipadd"${ok ? '' : ' disabled'}>${tipLbl(sel, tip)}</button>` : ''}
      ${tip ? `<div class="tk-tipfoot"><button class="tk-link" type="button" data-tk="tipcancel">Cancel</button><button class="tk-link red" type="button" data-tk="tipremove">Remove tip</button></div>` : ''}</div>`;
  }

  const starsRow = (n, cls, pop) => `<span class="${cls}${pop ? ' pop' : ''}" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}" style="--d:${(i - 1) * 80}ms">${STAR}</i>`).join('')}</span>`;
  function rateCard(o) {
    if (!o.rider) return '';
    const u = uiFor(o), rn = esc(first(o)), r = o.rating;
    if (r) return `<div class="tk-card tk-rated${fxOn(u, 'rated') ? ' glow' : ''}"><div class="tk-av">${esc(initials(o.rider.name))}</div><div><b>You rated ${rn}</b>${starsRow(r.stars, 'tk-mini', fxOn(u, 'rated'))}${r.tags && r.tags.length ? `<span class="tk-said">${r.tags.map(esc).join(' · ')}</span>` : ''}</div><span class="tk-thx">Thank you</span></div>`;
    const n = u.stars, list = n >= 4 ? GOOD : BAD, sf = fxOn(u, 'star'), tf = fxOn(u, 'tags'), sp = fxOn(u, 'tag');
    const star = i => {
      let c = i <= n ? 'on' : '', d = 0;
      if (sf && i > sf.from && i <= n) { c += ' fill'; d = (i - sf.from - 1) * 75 }
      else if (sf && i <= sf.from && i > n) { c += ' drain'; d = (sf.from - i) * 45 }
      return `<button type="button" role="radio" class="${c}" style="--d:${d}ms" data-star="${i}" aria-checked="${i === n}" aria-label="${i} star${i > 1 ? 's' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="s0" d="${STAR_D}"/>${liquid('tkStarClip', 'tkGold', '')}</svg></button>`;
    };
    const tag = (t, i) => { const on = u.tags.includes(t), s = on && sp && sp.name === t; return `<button type="button" class="tk-tag${on ? ' on' : ''}${s ? ' splash' : ''}" style="--i:${i}${s ? `;--x:${sp.x}px;--y:${sp.y}px` : ''}" data-tag="${i}" aria-pressed="${on}"><span>${esc(t)}</span></button>` };
    return `<div class="tk-card tk-rate tk-aura${n ? ' lit' : ''}"><div class="tk-rh"><div class="tk-av">${esc(initials(o.rider.name))}</div><div><b>How was your delivery?</b><span>Rate ${rn} · ${esc(o.rider.vehicle || 'Bike')} · Quick rider</span></div></div>
      <div class="tk-stars" role="radiogroup" aria-label="Rate ${rn}">${[1, 2, 3, 4, 5].map(star).join('')}</div>
      <p class="tk-rlbl s${n}${sf ? ' morph' : ''}">${n ? RATE_LBL[n] : 'Tap a star to rate'}</p>
      ${n ? `<div class="tk-more${tf ? ' enter' : ''}"><h6>${n >= 4 ? 'What went well?' : 'What went wrong?'}</h6><div class="tk-tags">${list.map(tag).join('')}</div>
      <textarea id="tkNote" rows="2" maxlength="140" placeholder="Add a note for ${rn} (optional)" aria-label="Note for ${rn}">${esc(u.note)}</textarea>
      <button type="button" class="tk-send tk-liq" data-tk="rate"${u.busy ? ' disabled' : ''}>Submit rating</button></div>` : ''}</div>`;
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
        const was = chipIdx(u), wasLvl = level(u.tip), hadGo = u.tip != null || u.other, hadOther = u.other;
        if (b.dataset.tip === 'other') { u.other = true; u.tip = null } else { u.other = false; u.tip = +b.dataset.tip }
        if (chipIdx(u) !== was) fxSet(u, 'chip', 700, { from: was });
        if (level(u.tip) !== wasLvl) fxSet(u, 'heart', 900, { from: wasLvl });
        if (!hadGo || (u.other && !hadOther)) fxSet(u, 'reveal', 700, { go: !hadGo, other: u.other && !hadOther });
        redraw();
        if (u.other) { const f = $('tkTipIn'); f && f.focus() }
        return;
      }
      if (b && b.dataset.star) {
        const n = +b.dataset.star, l = n >= 4 ? GOOD : BAD, was = u.stars;
        if (n === was) return;
        u.stars = n; u.tags = u.tags.filter(x => l.includes(x));
        fxSet(u, 'star', 900, { from: was });
        if (!was || (was >= 4) !== (n >= 4)) fxSet(u, 'tags', 900);
        redraw(); if (navigator.vibrate) navigator.vibrate(15);
        if (n === 5) burst(el.querySelector('.tk-stars'), ['#FFC21A', '#F5D90A', '#14873A', '#FF9F1A'], 22);
        return;
      }
      if (b && b.dataset.tag) {
        const l = u.stars >= 4 ? GOOD : BAD, x = l[+b.dataset.tag], r = b.getBoundingClientRect();
        u.tags = u.tags.includes(x) ? u.tags.filter(y => y !== x) : u.tags.concat(x);
        const kb = !e.detail;   /* keyboard: fill from the middle */
        fxSet(u, 'tag', 650, { name: x, x: Math.round(kb ? r.width / 2 : e.clientX - r.left), y: Math.round(kb ? r.height / 2 : e.clientY - r.top) });
        redraw(); return;
      }
      const k = b && b.dataset.tk;
      if (k === 'tipedit') { u.edit = true; u.other = false; u.tip = +o.tip || null; if (u.tip && !TIPS.includes(u.tip)) u.other = true; redraw(); return }
      if (k === 'tipcancel') { u.edit = false; u.other = false; u.tip = null; redraw(); return }
      if (k === 'tipadd' || k === 'tipremove') {
        const v = k === 'tipadd' ? u.tip : 0; if (k === 'tipadd' && !tipOk(v)) return;
        b.disabled = true;
        if (v) fxSet(u, 'pour', 1500, { from: level(v) * .6 });
        const r = await Q.update(o.id, { tip: v }, OPEN);
        u.edit = false; u.other = false; u.tip = null; u.fx = {};
        if (v && r) fxSet(u, 'pour', 1500, { from: level(v) * .6 });
        redraw();   /* also when delivered in the meantime: the card goes away */
        if (v && r) burst(el.querySelector('.tk-tipped .tk-tipic'), ['#FF6B5E', '#E3161B', '#F5D90A', '#FFB4A8'], 16);
        return;
      }
      if (k === 'rate') {
        if (!u.stars || u.busy) return;
        u.busy = true; b.disabled = true; fxSet(u, 'rated', 1400);
        await Q.update(o.id, { rating: { stars: u.stars, tags: u.tags.slice(), note: u.note.trim(), t: Date.now() } });
        u.busy = false; redraw(); if (navigator.vibrate) navigator.vibrate(30);
        burst(el.querySelector('.tk-mini'), ['#FFC21A', '#14873A', '#F5D90A'], 14);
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
      const lq = el.querySelector('.tk-tip .tk-tipic .lq');
      if (lq) { lq.classList.remove('rise'); lq.style.setProperty('--y', lvlY(level(u.tip))) }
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
