/* Quick order bus: the one place the rider app (and later the customer site and admin panel)
   read and write orders and riders.

   DEMO MODE (this file): orders and riders live in this browser's localStorage and move between
   tabs with BroadcastChannel, so the whole flow works on one device with no server.
   To go live across phones, keep the same API (place / update / claim / list / get / on /
   heartbeat / riders) and back it with a shared database plus realtime (Supabase Realtime,
   Neon, Firebase...). planOffer() is a pure function so the server can run the same dispatch rules. */
(function () {
  const OKEY = 'quick.orders.v1', RKEY = 'quick.riders.v1', AKEY = 'quick.autoaccept.v1';
  /* STAGE: the laptop demo at /demo/, where the customer and rider apps sit in phone frames beside the admin.
     There the store must accept an order before riders hear it, and offers wait longer while the presenter talks. */
  const STAGE = (() => { try { return self !== top || /[?&]demo\b/.test(location.search) } catch (e) { return true } })();
  const STORE = {
    id: 'qs3', name: 'Quick Supermarket · Branch 3',
    addr: 'Near Nahda Park, Al Safa Tower, Al Nahda, Sharjah',
    lat: 25.3019232, lng: 55.3798582, phone: '+97165549959'
  };
  /* dispatch rules: wave 1 offers the order to the nearest free rider, wave 2 to the 3 nearest,
     wave 3+ to everyone in range. Each wave lasts OFFER_MS. */
  const RULES = { OFFER_MS: STAGE ? 120000 : 25000, WAVES: [{ n: 1, km: 3 }, { n: 3, km: 5 }, { n: 99, km: 8 }], STALE_MS: 45000, SLA_MIN: 15 };
  const PAY = { base: 7, perKm: 1 };   /* rider payout per trip, AED */
  const STEPS = ['placed', 'assigned', 'at_store', 'picked_up', 'delivered'];

  const ch = 'BroadcastChannel' in self ? new BroadcastChannel('quick-orders') : null;
  const subs = new Set();
  const read = k => { try { return JSON.parse(localStorage.getItem(k) || '{}') } catch (e) { return {} } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } };
  const emit = msg => { subs.forEach(f => f(msg)); ch && ch.postMessage(msg) };
  ch && ch.addEventListener('message', e => subs.forEach(f => f(e.data)));
  addEventListener('storage', e => { if (e.key === OKEY || e.key === RKEY) subs.forEach(f => f({ type: 'sync' })) });

  /* one writer at a time across tabs, so two riders can't accept the same order */
  const lock = fn => navigator.locks ? navigator.locks.request('quick-orders-write', () => fn()) : Promise.resolve(fn());

  function km(a, b) {
    const R = 6371, r = x => x * Math.PI / 180, dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  const uid = p => p + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
  const code4 = () => String(Math.floor(1000 + Math.random() * 9000));

  /* demo drop point: the customer site has no address picker yet, so place the drop
     0.8 to 2.4 km from the store in a random direction */
  function demoDrop() {
    const d = 0.8 + Math.random() * 1.6, t = Math.random() * Math.PI * 2;
    return { lat: STORE.lat + (d / 111) * Math.cos(t), lng: STORE.lng + (d / (111 * Math.cos(STORE.lat * Math.PI / 180))) * Math.sin(t) };
  }

  const api = {
    STORE, RULES, PAY, STEPS, km, STAGE,
    /* store rule: accept orders automatically, but hold big ones (over limit AED) for a manager */
    auto() { const a = read(AKEY); return { on: !!a.on, limit: +a.limit || 200 } },
    setAuto(on) { write(AKEY, Object.assign(api.auto(), { on: !!on })); emit({ type: 'auto' }) },
    list() { return Object.values(read(OKEY)).sort((a, b) => b.createdAt - a.createdAt) },
    get(id) { return read(OKEY)[id] || null },
    on(fn) { subs.add(fn); return () => subs.delete(fn) },

    /* customer places an order */
    place(o) {
      return lock(() => {
        const all = read(OKEY), id = uid('Q');
        const drop = o.drop && o.drop.lat ? o.drop : Object.assign({ demo: true }, demoDrop());
        const dist = km(STORE, drop);
        const rule = api.auto(), big = (+o.total || 0) > rule.limit;
        const held = !!o.hold && !(rule.on && !big);
        const order = {
          autoAccepted: !!o.hold && !held, heldBig: held && rule.on && big, acceptedByStoreAt: !!o.hold && !held ? Date.now() : undefined,
          id, status: 'placed', createdAt: Date.now(), store: STORE,
          items: o.items || [], itemsTotal: +o.itemsTotal || 0, fee: +o.fee || 0, total: +o.total || 0,
          payment: o.payment || 'Cash on delivery',
          customer: { name: o.name || 'Customer', phone: o.phone || '', address: o.address || 'Sharjah', drop },
          distanceKm: +dist.toFixed(2), payout: +(PAY.base + PAY.perKm * dist).toFixed(2),
          adminOk: !held, otp: code4(), declined: [], offer: null, riderId: null, history: [{ s: 'placed', t: Date.now() }]
        };
        all[id] = order; write(OKEY, all); emit({ type: 'order', id, order });
        return order;
      });
    },

    /* change an order only if it is still in the status we expect (compare and set) */
    update(id, patch, expect) {
      return lock(() => {
        const all = read(OKEY), o = all[id];
        if (!o) return null;
        if (expect && ![].concat(expect).includes(o.status)) return null;
        if (patch.status && patch.status !== o.status) o.history = (o.history || []).concat({ s: patch.status, t: Date.now() });
        Object.assign(o, patch); all[id] = o; write(OKEY, all); emit({ type: 'order', id, order: o });
        return o;
      });
    },

    /* the store accepts a held order: from now on riders are offered it */
    accept(id) { return api.update(id, { adminOk: true, acceptedByStoreAt: Date.now() }, 'placed') },
    /* wipe demo orders and riders (the admin's Reset demo button) */
    reset() { try { localStorage.removeItem(OKEY); localStorage.removeItem(RKEY) } catch (e) { } emit({ type: 'reset' }) },

    /* a rider accepts: only the first one wins */
    claim(id, rider) {
      return api.update(id, { status: 'assigned', riderId: rider.id, rider: { id: rider.id, name: rider.name, phone: rider.phone, vehicle: rider.vehicle }, offer: null, acceptedAt: Date.now() }, 'placed');
    },
    decline(id, riderId) {
      return lock(() => {
        const all = read(OKEY), o = all[id];
        if (!o || o.status !== 'placed') return null;
        o.declined = [...new Set((o.declined || []).concat(riderId))];
        if (o.offer) o.offer.riderIds = o.offer.riderIds.filter(r => r !== riderId);
        if (o.offer && !o.offer.riderIds.length) o.offer.expiresAt = 0;   /* move to the next wave now */
        all[id] = o; write(OKEY, all); emit({ type: 'order', id, order: o });
        return o;
      });
    },

    /* front-end demo: a random basket from the Quick catalogue, as if a customer just ordered */
    demoOrder() {
      const cat = [['Basmati Rice', '5 kg', 32.95], ['Sunflower Oil', '1.8 L', 14.95], ['Fresh Milk', '1 L', 6.5], ['Eggs', '30 pcs', 17.95],
        ['Banana', '1 kg', 5.95], ['Tomato', '1 kg', 4.5], ['Onion', '1 kg', 3.95], ['Chicken', '1 kg', 18.95], ['Tilapia', '1 kg', 14.5],
        ['Yoghurt', '1 kg', 7.95], ['Dark Chocolate', '100 g', 6.95], ['Nescafe', '200 g', 24.95], ['Tissue', '10 rolls', 12.5], ['Apple Gala', '1 kg', 8.95]];
      const names = ['Ayesha', 'Rahul', 'Fatima', 'Omar', 'Priya', 'Hassan', 'Meera', 'Yousef'];
      const pick = cat.sort(() => Math.random() - .5).slice(0, 2 + Math.floor(Math.random() * 4));
      const items = pick.map(([n, q, p]) => { const c = 1 + Math.floor(Math.random() * 3); return { n, q, c, p: +(p * c).toFixed(2) } });
      const itemsTotal = +items.reduce((a, i) => a + i.p, 0).toFixed(2), fee = itemsTotal >= 50 ? 0 : 7;
      const bldg = ['Al Safa Tower', 'Nahda Tower 2', 'Al Majaz Residence', 'Taawun Mall Apartments', 'Lulu Tower', 'Al Qasba Heights'];
      return api.place({ items, itemsTotal, fee, total: +(itemsTotal + fee).toFixed(2), name: names[Math.floor(Math.random() * names.length)],
        phone: '+9715' + Math.floor(10000000 + Math.random() * 89999999), address: 'Flat ' + (100 + Math.floor(Math.random() * 1500)) + ', ' + bldg[Math.floor(Math.random() * bldg.length)] + ', Sharjah' });
    },

    /* riders: each rider app sends its position every few seconds */
    riders() { const now = Date.now(); return Object.values(read(RKEY)).filter(r => now - r.ts < RULES.STALE_MS) },
    heartbeat(r) {
      const all = read(RKEY); all[r.id] = Object.assign({}, all[r.id], r, { ts: Date.now() });
      write(RKEY, all); emit({ type: 'rider', id: r.id });
    },
    offline(id) { const all = read(RKEY); if (all[id]) { all[id].online = false; all[id].ts = Date.now(); write(RKEY, all); emit({ type: 'rider', id }) } },

    /* pure dispatch rule: which riders should see this order now */
    planOffer(order, riders, now) {
      if (order.status !== 'placed' || order.adminOk === false) return null;
      const cur = order.offer;
      if (cur && !cur.searching && cur.expiresAt > now && cur.riderIds.length) return cur;
      /* while nobody is free, keep looking every tick in the same wave until it times out */
      const wave = !cur ? 1 : (cur.searching && cur.expiresAt > now ? cur.wave : cur.wave + 1);
      const rule = RULES.WAVES[Math.min(wave, RULES.WAVES.length) - 1];
      const free = riders.filter(r => r.online && !r.busy && !(order.declined || []).includes(r.id) && r.lat)
        .map(r => ({ id: r.id, d: km(order.store, r) })).filter(r => r.d <= rule.km).sort((a, b) => a.d - b.d).slice(0, rule.n);
      const keepClock = cur && cur.searching && cur.wave === wave;
      return { wave, riderIds: free.map(r => r.id), expiresAt: keepClock ? cur.expiresAt : now + RULES.OFFER_MS, searching: !free.length };
    },

    /* run by exactly one open rider tab (see startDispatcher) */
    dispatchTick() {
      const now = Date.now(), riders = api.riders();
      api.list().filter(o => o.status === 'placed').forEach(o => {
        const next = api.planOffer(o, riders, now);
        const cur = o.offer, same = cur && next && cur.wave === next.wave && cur.expiresAt === next.expiresAt && cur.riderIds.join() === next.riderIds.join();
        if (next && !same) api.update(o.id, { offer: next }, 'placed');
      });
    },
    startDispatcher() {
      const run = () => { const t = setInterval(api.dispatchTick, 2000); api.dispatchTick(); return new Promise(() => t) };
      if (navigator.locks) navigator.locks.request('quick-dispatcher', run); else run();
    }
  };
  self.QuickOrders = api;
})();
