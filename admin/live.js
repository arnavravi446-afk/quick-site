/* Live orders from the customer app (laptop demo only).
   Reads the shared order bus (/rider/orders.js): an order placed on the customer phone lands here,
   the store accepts it, and only then does the rider phone ring. Every rider step updates the card. */
(function () {
  const Q = window.QuickOrders;
  if (!Q || !Q.STAGE) return;
  document.documentElement.classList.add('stage');

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const ago = t => { const s = Math.max(0, Math.round((Date.now() - t) / 1000)); return s < 60 ? s + 's ago' : Math.floor(s / 60) + ' min ago' };
  const mmss = ms => { const a = Math.abs(Math.round(ms / 1000)); return (ms < 0 ? '+' : '') + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0') };

  const dock = document.createElement('section');
  dock.className = 'qlv'; dock.setAttribute('aria-label', 'Live orders from the app');
  dock.innerHTML = `<header class="qlv-h"><span class="qlv-dot"></span><b>Live from the app</b><span class="qlv-n" id="ldN">0</span><span class="qlv-sp"></span>
    <button class="qlv-reset" id="ldReset" type="button">Reset demo</button>
    <button class="qlv-fold" id="ldFold" type="button" aria-label="Fold live orders"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg></button></header>
    <div class="qlv-auto"><button class="switch" id="ldAuto" role="switch" aria-checked="false" aria-label="Auto-accept orders"></button><span><b>Auto-accept orders</b><small id="ldAutoT"></small></span></div>
    <div class="qlv-riders" id="ldRiders"></div><div class="qlv-list" id="ldList"></div>`;
  document.body.append(dock);
  const list = dock.querySelector('#ldList');

  const autoSw = dock.querySelector('#ldAuto');
  autoSw.onclick = () => Q.setAuto(autoSw.getAttribute('aria-checked') !== 'true');
  let touched = false;   /* once the presenter folds or opens it, leave it as they set it */
  dock.querySelector('#ldFold').onclick = () => { touched = true; dock.classList.toggle('fold') };
  dock.querySelector('#ldReset').onclick = () => { if (confirm('Clear all demo orders on this laptop?')) Q.reset() };
  list.addEventListener('click', async e => {
    const b = e.target.closest('[data-do]'); if (!b) return;
    b.disabled = true;
    if (b.dataset.do === 'accept') await Q.accept(b.dataset.id);
    else if (b.dataset.do === 'assign') { const r = Q.riders().find(x => x.id === b.dataset.r); if (r) await Q.claim(b.dataset.id, r) }
    Q.dispatchTick(); draw();
  });

  const STEP = { placed: 0, assigned: 2, at_store: 2, picked_up: 3, delivered: 4 };
  function chip(o) {
    const r = o.rider ? esc(o.rider.name.split(' ')[0]) : '';
    if (o.status === 'placed') return o.adminOk ? ['t-warn', 'Finding a rider'] : o.heldBig ? ['t-bad', 'Big order · check it'] : ['t-bad', 'Needs accepting'];
    return { assigned: ['t-info', r + ' heading to store'], at_store: ['t-info', r + ' at the counter'], picked_up: ['t-info', 'Out for delivery'], delivered: ['t-ok', 'Delivered'] }[o.status] || ['', o.status];
  }
  function card(o, fresh) {
    const [cls, txt] = chip(o), s = o.status === 'placed' ? (o.adminOk ? 1 : 0) : STEP[o.status], n = o.items.reduce((a, i) => a + i.c, 0);
    const left = o.createdAt + Q.RULES.SLA_MIN * 60000 - Date.now(), done = o.status === 'delivered';
    const online = Q.riders().filter(r => r.online && !r.busy);
    let act = '';
    if (o.status === 'placed' && !o.adminOk) act = `<button class="btn btn-pri qlv-go" data-do="accept" data-id="${o.id}"><span class="shine"></span>Accept and send to riders</button>`;
    else if (o.status === 'placed') {
      const off = o.offer && o.offer.riderIds.length ? Q.riders().filter(r => o.offer.riderIds.includes(r.id)).map(r => esc(r.name.split(' ')[0])).join(', ') : '';
      act = `<div class="qlv-wait">${off ? `Ringing ${off}'s phone` : online.length ? 'Looking for the nearest rider' : 'No rider online. Go online on the rider phone.'}</div>`
        + online.map(r => `<button class="btn qlv-as" data-do="assign" data-id="${o.id}" data-r="${esc(r.id)}">Assign ${esc(r.name)}</button>`).join('');
    } else if (o.rider) act = `<div class="qlv-rd"><span class="qlv-av">${esc(o.rider.name.split(' ').map(w => w[0]).join('').slice(0, 2))}</span><span><b>${esc(o.rider.name)}</b><small>${esc(o.rider.vehicle || 'Bike')} · ${o.distanceKm} km drop · pays AED ${o.payout.toFixed(2)}</small></span></div>`;
    return `<article class="qlv-c${fresh ? ' qlv-new' : ''}${done ? ' qlv-done' : ''}" data-id="${o.id}">
      <div class="qlv-r1"><b>#${esc(o.id)}</b><span class="tag ${cls}">${esc(txt)}</span><span class="qlv-sla ${done ? '' : left < 0 ? 'c-bad' : left < 5 * 60000 ? 'c-warn' : ''}" data-sla="${o.id}">${done ? 'in ' + Math.max(1, Math.round(((o.history.find(h => h.s === 'delivered') || {}).t - o.createdAt) / 60000)) + ' min' : mmss(left)}</span></div>
      <div class="qlv-seg">${[0, 1, 2, 3, 4].map(i => `<i class="${i <= s ? 'on' : i === s + 1 ? 'now' : ''}"></i>`).join('')}</div>
      <div class="qlv-cu"><b>${esc(o.customer.name)}</b> · ${esc(o.customer.address)}</div>
      <div class="qlv-its">${o.items.map(i => `<span>${i.c} × ${esc(i.n)}</span>`).join('')}</div>
      <div class="qlv-r2"><span>${n} item${n > 1 ? 's' : ''} · ${esc(o.payment)}</span><b>AED ${o.total.toFixed(2)}</b></div>
      ${o.tip || o.rating ? `<div class="qlv-r3">${o.tip ? `<span class="qlv-tip">+ AED ${(+o.tip).toFixed(2)} tip for the rider</span>` : ''}${o.rating ? `<span class="qlv-rt">${'★'.repeat(o.rating.stars)}<i>${'★'.repeat(5 - o.rating.stars)}</i>${o.rating.tags && o.rating.tags.length ? ' ' + esc(o.rating.tags.slice(0, 2).join(', ')) : ''}</span>` : ''}</div>` : ''}
      ${act}<div class="qlv-t">${o.autoAccepted ? '<span class="qlv-aa">Auto-accepted</span>' : o.heldBig ? `<span class="qlv-aa hold">Held: over AED ${Q.auto().limit}</span>` : ''}Placed ${hm(o.createdAt)} · <span data-ago="${o.createdAt}">${ago(o.createdAt)}</span></div></article>`;
  }

  /* chime for a new order: only when the admin is its own window (the demo page rings for it when framed) */
  let actx; addEventListener('pointerdown', () => { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume() } catch (e) { } }, { passive: true });
  function chime() {
    if (!actx || self !== top) return;
    [0, .16].forEach((d, i) => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = [988, 1319][i]; g.gain.setValueAtTime(.0001, actx.currentTime + d); g.gain.exponentialRampToValueAtTime(.2, actx.currentTime + d + .02); g.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d + .5); o.connect(g).connect(actx.destination); o.start(actx.currentTime + d); o.stop(actx.currentTime + d + .55) });
  }

  let lastR = '', lastL = '';
  let seen = new Set(Q.list().map(o => o.id));
  function draw() {
    const all = Q.list().filter(o => Date.now() - o.createdAt < 6 * 3600e3);
    const fresh = all.filter(o => !seen.has(o.id));
    fresh.forEach(o => seen.add(o.id));
    if (fresh.length) { chime(); dock.classList.remove('fold'); dock.classList.add('ping'); setTimeout(() => dock.classList.remove('ping'), 1200) }
    if (!touched) dock.classList.toggle('fold', !all.length);   /* stay out of the way until an order lands */
    dock.querySelector('#ldN').textContent = all.filter(o => o.status !== 'delivered').length;
    const au = Q.auto(); autoSw.setAttribute('aria-checked', au.on); dock.querySelector('#ldAutoT').textContent = au.on ? `On · orders over AED ${au.limit} still wait for you` : 'Off · you accept every order';
    const rs = Q.riders();
    const rh = rs.length ? rs.map(r => `<span class="qlv-pr ${r.online ? (r.busy ? 'busy' : 'on') : ''}"><i></i>${esc(r.name)} · ${r.online ? (r.busy ? 'on a trip' : 'online') : 'offline'}</span>`).join('') : '<span class="qlv-pr"><i></i>Rider app closed</span>';
    if (rh !== lastR) { dock.querySelector('#ldRiders').innerHTML = rh; lastR = rh }
    const lh = all.length ? all.map(o => card(o, fresh.includes(o))).join('') : `<div class="qlv-empty"><b>No app orders yet</b>Place an order on the customer phone. It lands here first, then you accept it and the rider's phone rings.</div>`;
    if (lh !== lastL) { list.innerHTML = lh; lastL = lh }   /* redraw only when something changed */
  }
  setInterval(() => {
    document.querySelectorAll('[data-sla]').forEach(el => { const o = Q.get(el.dataset.sla); if (!o || o.status === 'delivered') return; const l = o.createdAt + Q.RULES.SLA_MIN * 60000 - Date.now(); el.textContent = mmss(l); el.className = 'qlv-sla ' + (l < 0 ? 'c-bad' : l < 5 * 60000 ? 'c-warn' : '') });
    document.querySelectorAll('[data-ago]').forEach(el => { el.textContent = ago(+el.dataset.ago) });
  }, 1000);
  setInterval(draw, 5000);   /* rider online / offline changes */
  Q.on(m => { if (m.type === 'reset') { seen = new Set(); touched = false } draw() });
  draw();
})();
