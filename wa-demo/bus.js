/* WhatsApp ordering demo: one shared store for the customer phone, rider phone and admin.
   No server: state lives in this browser (localStorage key quick.wa.v1). Everything read back is checked,
   so an old or broken value just resets the demo. */
(function () {
  const KEY = 'quick.wa.v1';
  const STORES = [
    { id: 's1', name: 'Al Safa', full: 'Quick Al Safa, Branch 3', mgr: 'Faisal' },
    { id: 's2', name: 'Al Khan', full: 'Quick Al Khan', mgr: 'Rashid' },
    { id: 's3', name: 'Rolla', full: 'Quick Rolla', mgr: 'Sameer' },
    { id: 's4', name: 'Muwaileh', full: 'Quick Muwaileh', mgr: 'Nabeel' }
  ];
  const AREAS = {
    'Al Safa': 's1', 'Al Nahda': 's1', 'Al Taawun': 's1', 'Al Yarmook': 's1',
    'Al Khan': 's2', 'Al Majaz 1': 's2', 'Al Majaz 2': 's2', 'Al Qasimia': 's2',
    'Rolla': 's3', 'Al Ghubaiba': 's3', 'Al Mujarrah': 's3', 'Abu Shagara': 's3',
    'Muwaileh': 's4', 'Al Butina': 's4', 'University City': 's4'
  };
  /* demo: true = this rider is on the rider phone on stage; the others are simulated */
  const RIDERS = [
    { id: 'r1', name: 'Ahmed', store: 's1', phone: '+971 55 210 4471', demo: true, on: false },
    { id: 'r2', name: 'Bilal', store: 's1', phone: '+971 55 318 9002', demo: true, on: false },
    { id: 'r3', name: 'Joseph', store: 's2', phone: '+971 50 772 1180', on: true },
    { id: 'r4', name: 'Imran', store: 's2', phone: '+971 52 904 3315', on: false },
    { id: 'r5', name: 'Yousef', store: 's3', phone: '+971 56 118 6620', on: true },
    { id: 'r6', name: 'Arjun', store: 's3', phone: '+971 54 661 0739', on: true },
    { id: 'r7', name: 'Kamal', store: 's4', phone: '+971 50 435 2287', on: true },
    { id: 'r8', name: 'Tariq', store: 's4', phone: '+971 58 220 7714', on: false }
  ];
  const CUSTOMER = { name: 'Mariam', phone: '+971 50 123 4567' };

  const fresh = () => ({
    v: 1, seq: 1041, fast: false,
    areas: Object.assign({}, AREAS),
    riders: RIDERS.map(r => Object.assign({ done: 0 }, r)),
    orders: [],
    chats: { cust: [], r1: [], r2: [] },
    mgr: []
  });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); if (!S || S.v !== 1 || !Array.isArray(S.orders) || !S.chats) S = fresh() } catch (e) { S = fresh() }

  const subs = new Set();
  let queued = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } };
  const emit = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; save(); subs.forEach(f => f(S)) }) };

  const now = () => Date.now();
  const store = id => STORES.find(s => s.id === id);
  const rider = id => S.riders.find(r => r.id === id);
  const order = id => S.orders.find(o => o.id === id);
  const aed = n => 'AED ' + (Math.round(n * 100) / 100).toFixed(2);
  const ACCEPT_MS = () => S.fast ? 20000 : 180000;

  function say(chat, m) {
    if (!S.chats[chat]) S.chats[chat] = [];
    S.chats[chat].push(Object.assign({ id: Math.random().toString(36).slice(2, 9), at: now() }, m));
    emit();
  }
  /* bot replies after a short "typing" pause, like a real webhook round trip */
  function botSay(chat, m, delay) {
    const t = { id: 'typing', typing: true, from: 'bot', at: now() };
    S.chats[chat] = (S.chats[chat] || []).filter(x => !x.typing).concat(t); emit();
    setTimeout(() => { S.chats[chat] = S.chats[chat].filter(x => !x.typing); say(chat, Object.assign({ from: 'bot' }, m)) }, delay || 900);
  }
  function log(o, text) { o.log.push({ at: now(), text }) }

  /* ---------- customer side ---------- */
  function customerSends(text) {
    say('cust', { from: 'me', text });
    const m = /#P(\d+)/.exec(text);
    const greeting = m ? 'Got it. Your item is already in the cart, add anything else you need.' : 'Welcome to Quick Supermarket, ' + CUSTOMER.name + '. Tap below to shop 2,000+ products. Cash on delivery, at your door in about 35 minutes.';
    botSay('cust', { text: greeting, link: { title: 'Quick Supermarket · Order', sub: 'quick-site-one.vercel.app/order', add: m ? +m[1] : null } });
  }

  function placeOrder(d) {
    const sid = S.areas[d.area];
    if (!sid || !d.items.length) return null;
    const sub = d.items.reduce((a, i) => a + i.price * i.qty, 0);
    const fee = sub >= 50 ? 0 : 5;
    const o = {
      id: 'Q' + (++S.seq), at: now(), cust: CUSTOMER.name, phone: CUSTOMER.phone,
      area: d.area, bld: d.bld, flat: d.flat, note: d.note, pin: !!d.pin, store: sid,
      items: d.items, sub, fee, total: sub + fee, pay: 'Cash on delivery',
      status: 'new', rider: null, offered: [], alerted: false, log: []
    };
    S.orders.unshift(o);
    log(o, 'Order placed on WhatsApp link');
    say('cust', {
      from: 'bot', confirm: true,
      text: '✅ Order #' + o.id + ' confirmed\n' + o.items.map(i => i.qty + ' × ' + i.name).join('\n') + '\n\nTotal ' + aed(o.total) + ', cash on delivery\nFrom ' + store(sid).full + ', about 35 min\nDeliver to ' + addr(o)
    });
    offer(o);
    return o;
  }
  const addr = o => [o.flat && 'Flat ' + o.flat, o.bld, o.area].filter(Boolean).join(', ');

  /* ---------- rider routing: every on-duty rider at the order's store gets an Accept button, first tap wins ---------- */
  function offer(o) {
    const list = S.riders.filter(r => r.store === o.store && r.on);
    o.offered = list.map(r => r.id);
    o.offerAt = now();
    if (!list.length) { log(o, 'No rider on duty at ' + store(o.store).name); alertMgr(o, 'no rider on duty'); emit(); return }
    log(o, 'Sent to ' + list.map(r => r.name).join(', '));
    list.forEach(r => {
      if (r.demo) say(r.id, { from: 'bot', order: o.id, kind: 'offer', text: 'New order #' + o.id + '\n' + o.area + ' · ' + o.items.reduce((a, i) => a + i.qty, 0) + ' items\nCollect ' + aed(o.total) + ' cash', btns: [['accept', 'Accept']] });
    });
    /* riders not on the stage phone answer by themselves after a few seconds */
    const sim = list.filter(r => !r.demo);
    if (sim.length && !list.some(r => r.demo)) setTimeout(() => { if (o.status === 'new') accept(o.id, sim[Math.floor(Math.random() * sim.length)].id) }, 6000 + Math.random() * 4000);
    emit();
  }

  function accept(oid, rid) {
    const o = order(oid), r = rider(rid);
    if (!o || !r) return;
    if (o.status !== 'new') { if (r.demo) say(rid, { from: 'bot', text: 'Order #' + oid + ' was already taken by ' + (rider(o.rider) || {}).name + '.' }); return }
    o.status = 'accepted'; o.rider = rid; o.acceptAt = now();
    log(o, r.name + ' accepted');
    o.offered.filter(x => x !== rid).forEach(x => { if (rider(x).demo) say(x, { from: 'bot', text: 'Order #' + oid + ' was taken by ' + r.name + '. Nothing to do.' }) });
    if (r.demo) say(rid, {
      from: 'bot', order: oid, kind: 'job',
      text: 'Order #' + oid + ' is yours\n\n' + o.cust + ' · ' + o.phone + '\n' + addr(o) + (o.note ? '\nNote: ' + o.note : '') + '\n\n' + o.items.map(i => i.qty + ' × ' + i.name).join('\n') + '\n\nCollect ' + aed(o.total) + ' cash',
      map: 'https://maps.google.com/?q=' + encodeURIComponent(addr(o) + ', Sharjah'),
      btns: [['picked', 'Picked up'], ['delivered', 'Delivered']]
    });
    else simulateRun(o);
    emit();
  }
  function simulateRun(o) {
    setTimeout(() => setStatus(o.id, 'picked'), S.fast ? 6000 : 15000);
    setTimeout(() => setStatus(o.id, 'delivered'), S.fast ? 14000 : 40000);
  }

  function setStatus(oid, st, by) {
    const o = order(oid); if (!o || o.status === 'cancelled' || o.status === 'delivered') return;
    if (st === 'picked' && o.status !== 'accepted') return;
    if (st === 'delivered' && o.status !== 'picked') return;
    o.status = st; const r = rider(o.rider);
    if (st === 'picked') { log(o, r.name + ' picked up the order'); say('cust', { from: 'bot', text: r.name + ' has picked up order #' + oid + ' and is on the way. Please keep ' + aed(o.total) + ' cash ready.' }) }
    if (st === 'delivered') { o.doneAt = now(); r.done++; log(o, 'Delivered, ' + aed(o.total) + ' cash collected'); say('cust', { from: 'bot', text: 'Order #' + oid + ' delivered. Thank you for shopping with Quick.' }) }
    emit();
  }

  function assign(oid, rid) {
    const o = order(oid), r = rider(rid); if (!o || !r || o.status !== 'new') return;
    o.offered.filter(x => x !== rid).forEach(x => { if (rider(x).demo) say(x, { from: 'bot', text: 'Order #' + oid + ' was given to ' + r.name + ' by the store.' }) });
    log(o, 'Store assigned to ' + r.name);
    if (r.demo && !o.offered.includes(rid)) o.offered.push(rid);
    accept(oid, rid);
  }
  function cancel(oid) {
    const o = order(oid); if (!o || o.status === 'delivered' || o.status === 'cancelled') return;
    o.status = 'cancelled'; log(o, 'Cancelled by the store');
    say('cust', { from: 'bot', text: 'Sorry, order #' + oid + ' was cancelled by the store. Reply here if you need help.' });
    if (o.rider && rider(o.rider).demo) say(o.rider, { from: 'bot', text: 'Order #' + oid + ' was cancelled. Do not deliver it.' });
    emit();
  }

  function alertMgr(o, why) {
    if (o.alerted) return; o.alerted = true;
    const st = store(o.store);
    S.mgr.unshift({ at: now(), order: o.id, text: 'Order #' + o.id + ' (' + o.area + '): ' + why + '. WhatsApp sent to ' + st.mgr + ', ' + st.name + ' manager.' });
    log(o, 'Manager ' + st.mgr + ' alerted: ' + why);
  }
  /* nobody accepted in time: tell the store manager */
  setInterval(() => {
    let changed = false;
    S.orders.forEach(o => { if (o.status === 'new' && !o.alerted && o.offered.length && now() - o.offerAt > ACCEPT_MS()) { alertMgr(o, 'no rider accepted in ' + (S.fast ? '20 seconds' : '3 minutes')); changed = true } });
    if (changed) emit();
  }, 1000);

  /* ---------- rider phone ---------- */
  function riderSends(rid, text) {
    const r = rider(rid); if (!r) return;
    say(rid, { from: 'me', text });
    const t = text.trim().toLowerCase();
    if (t === 'start') { r.on = true; botSay(rid, { text: 'You are on duty at ' + store(r.store).full + ', ' + r.name + '. New orders will come here. Send stop to end your shift.' }); S.orders.filter(o => o.status === 'new' && o.store === r.store && !o.offered.includes(rid)).forEach(o => { o.offered.push(rid); setTimeout(() => say(rid, { from: 'bot', order: o.id, kind: 'offer', text: 'New order #' + o.id + '\n' + o.area + ' · ' + o.items.reduce((a, i) => a + i.qty, 0) + ' items\nCollect ' + aed(o.total) + ' cash', btns: [['accept', 'Accept']] }), 1600) }) }
    else if (t === 'stop') { r.on = false; botSay(rid, { text: 'Shift ended. Send start when you are back.' }) }
    else botSay(rid, { text: 'Send start to go on duty or stop to end your shift.' });
    emit();
  }
  function tapButton(chat, msgId, btn) {
    const m = (S.chats[chat] || []).find(x => x.id === msgId); if (!m || !m.order) return;
    const o = order(m.order); if (!o) return;
    if (btn === 'accept') { m.tapped = 'accept'; accept(o.id, chat) }
    else if (o.rider === chat) {
      if (btn === 'picked' && o.status === 'accepted') { setStatus(o.id, 'picked'); say(chat, { from: 'bot', text: 'Marked picked up. The customer was told you are on the way.' }) }
      if (btn === 'delivered' && o.status === 'picked') { setStatus(o.id, 'delivered'); say(chat, { from: 'bot', text: 'Delivered. ' + aed(o.total) + ' cash noted against your name.' }) }
    }
    emit();
  }

  function setArea(area, sid) { if (S.areas[area] && store(sid)) { S.areas[area] = sid; emit() } }
  function toggleRider(rid) { const r = rider(rid); if (r) { r.on = !r.on; emit() } }
  function setFast(v) { S.fast = !!v; emit() }
  function reset() { S = fresh(); emit() }

  window.WA = {
    get S() { return S }, STORES, CUSTOMER, store, rider, order, aed, addr,
    on: f => { subs.add(f); return () => subs.delete(f) },
    customerSends, placeOrder, riderSends, tapButton, assign, cancel, setArea, toggleRider, setFast, reset
  };
})();
