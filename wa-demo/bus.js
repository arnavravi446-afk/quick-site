/* WhatsApp ordering demo: one shared store for the customer phone, the store printers and the admin.
   No server: state lives in this browser (localStorage key quick.wa.v2). Anything old or broken just resets the demo.
   Riders are not in the system: the store prints each order, packs it and sends it with its own staff,
   then marks it in the admin, and each step tells the customer on WhatsApp. */
(function () {
  const KEY = 'quick.wa.v2';
  const STORES = [
    { id: 's1', name: 'Al Safa', full: 'Quick Al Safa, Branch 3', tel: '052 962 5566', printer: 'Epson TM-T20III · USB' },
    { id: 's2', name: 'Al Khan', full: 'Quick Al Khan', tel: '06 555 0142', printer: 'Xprinter XP-80 · LAN' },
    { id: 's3', name: 'Rolla', full: 'Quick Rolla', tel: '06 555 0187', printer: 'Epson TM-T20III · USB' },
    { id: 's4', name: 'Muwaileh', full: 'Quick Muwaileh', tel: '06 555 0219', printer: 'Star TSP143 · USB' }
  ];
  const AREAS = {
    'Al Safa': 's1', 'Al Nahda': 's1', 'Al Taawun': 's1', 'Al Yarmook': 's1',
    'Al Khan': 's2', 'Al Majaz 1': 's2', 'Al Majaz 2': 's2', 'Al Qasimia': 's2',
    'Rolla': 's3', 'Al Ghubaiba': 's3', 'Al Mujarrah': 's3', 'Abu Shagara': 's3',
    'Muwaileh': 's4', 'Al Butina': 's4', 'University City': 's4'
  };
  const CUSTOMER = { name: 'Mariam', phone: '+971 50 123 4567' };

  const fresh = () => ({
    v: 2, seq: 1041,
    areas: Object.assign({}, AREAS),
    printers: Object.fromEntries(STORES.map(s => [s.id, { auto: true, on: true }])),
    orders: [], prints: [], chats: { cust: [] }
  });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); if (!S || S.v !== 2 || !Array.isArray(S.orders) || !S.chats || !S.printers) S = fresh() } catch (e) { S = fresh() }

  const subs = new Set(), printSubs = new Set();
  let queued = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } };
  const emit = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; save(); subs.forEach(f => f(S)) }) };

  const now = () => Date.now();
  const store = id => STORES.find(s => s.id === id);
  const order = id => S.orders.find(o => o.id === id);
  const aed = n => 'AED ' + (Math.round(n * 100) / 100).toFixed(2);
  const addr = o => [o.flat && 'Flat ' + o.flat, o.bld, o.area].filter(Boolean).join(', ');
  const qty = o => o.items.reduce((a, i) => a + i.qty, 0);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function say(m) { S.chats.cust.push(Object.assign({ id: Math.random().toString(36).slice(2, 9), at: now() }, m)); emit() }
  /* bot replies after a short "typing" pause, like a real webhook round trip */
  function botSay(m, delay) {
    S.chats.cust = S.chats.cust.filter(x => !x.typing).concat({ id: 'typing', typing: true, from: 'bot', at: now() }); emit();
    setTimeout(() => { S.chats.cust = S.chats.cust.filter(x => !x.typing); say(Object.assign({ from: 'bot' }, m)) }, delay || 900);
  }
  const log = (o, text) => o.log.push({ at: now(), text });

  /* ---------- customer ---------- */
  /* flyer: a product from the weekly flyer the customer tapped, carried on the link so it lands in the cart */
  function customerSends(text, flyer) {
    say({ from: 'me', text });
    const greet = flyer ? 'Got it. ' + flyer.n + ' is already in your cart. Add anything else you need.'
      : 'Welcome to Quick Supermarket, ' + CUSTOMER.name + '. Tap below to shop 2,000+ products. Cash on delivery, at your door in about 35 minutes.';
    botSay({ text: greet, link: { title: 'Quick Supermarket · Order', sub: 'quick-site-one.vercel.app/order', flyer: flyer || null } });
  }

  function placeOrder(d) {
    const sid = S.areas[d.area];
    if (!sid || !d.items.length) return null;
    const sub = d.items.reduce((a, i) => a + (i.price || 0) * i.qty, 0);
    const fee = sub >= 50 ? 0 : 5;
    const o = {
      id: 'Q' + (++S.seq), at: now(), cust: CUSTOMER.name, phone: CUSTOMER.phone,
      area: d.area, bld: d.bld, flat: d.flat, note: d.note, pin: !!d.pin, store: sid,
      items: d.items, sub, fee, total: sub + fee, ask: d.items.some(i => i.price == null), pay: 'Cash on delivery',
      status: 'new', prints: 0, log: []
    };
    S.orders.unshift(o);
    log(o, 'Placed from the WhatsApp link');
    say({
      from: 'bot', confirm: true,
      text: '✅ Order #' + o.id + ' confirmed\n' + o.items.map(i => i.qty + ' × ' + i.name).join('\n') + '\n\nTotal ' + aed(o.total) + (o.ask ? ' + items priced in store' : '') + ', cash on delivery\nFrom ' + store(sid).full + ', about 35 min\nDeliver to ' + addr(o)
    });
    if (S.printers[sid].auto && S.printers[sid].on) setTimeout(() => print(o.id, true), 900);
    else log(o, 'Waiting to be printed (auto print is off at ' + store(sid).name + ')');
    emit();
    return o;
  }

  /* ---------- store printer: every new order prints by itself at its store ---------- */
  function print(oid, auto) {
    const o = order(oid); if (!o) return;
    const p = S.printers[o.store];
    if (!p.on) { log(o, 'Printer at ' + store(o.store).name + ' is offline, not printed'); emit(); return }
    o.prints++;
    S.prints.unshift({ id: Math.random().toString(36).slice(2, 9), order: oid, store: o.store, at: now(), copy: o.prints > 1 });
    S.prints = S.prints.slice(0, 40);
    log(o, (auto ? 'Printed automatically' : 'Printed again') + ' at ' + store(o.store).name);
    emit();
    printSubs.forEach(f => f(o, auto));
  }

  /* the slip, 80 mm roll: used on screen and for the real printer */
  function receipt(o, copy) {
    const st = store(o.store), d = new Date(o.at);
    const row = (a, b, cls) => '<div class="rr' + (cls ? ' ' + cls : '') + '"><span>' + a + '</span><span>' + b + '</span></div>';
    return '<div class="rc">' +
      '<div class="rh"><b>QUICK SUPERMARKET</b><span>' + esc(st.full) + '</span><span>Tel ' + esc(st.tel) + '</span></div>' +
      (copy ? '<div class="rcopy">COPY</div>' : '') +
      '<div class="rno">ORDER #' + esc(o.id) + '</div>' +
      '<div class="rc2">' + d.toLocaleDateString('en-GB') + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + ' · WhatsApp</div>' +
      '<div class="rpay">CASH ON DELIVERY</div>' +
      '<div class="rdash"></div>' +
      '<div class="rcust"><b>' + esc(o.cust) + '</b><span>' + esc(o.phone) + '</span><span>' + esc(addr(o)) + '</span>' + (o.pin ? '<span>Location pin shared</span>' : '') + (o.note ? '<span>Note: ' + esc(o.note) + '</span>' : '') + '</div>' +
      '<div class="rdash"></div>' +
      o.items.map(i => row(i.qty + ' x ' + esc(i.name), i.price == null ? 'in store' : (i.price * i.qty).toFixed(2))).join('') +
      '<div class="rdash"></div>' +
      row('Items (' + qty(o) + ')', o.sub.toFixed(2)) + row('Delivery', o.fee ? o.fee.toFixed(2) : 'FREE') +
      row('<b>TOTAL AED</b>', '<b>' + o.total.toFixed(2) + '</b>', 'rtot') +
      (o.ask ? '<div class="rc2">+ price of items marked "in store"</div>' : '') +
      '<div class="rdash"></div>' +
      '<div class="rbox">Packed by ________</div><div class="rbox">Delivered by ________</div>' +
      '<div class="rbar" aria-hidden="true"></div><div class="rc2">Thank you for shopping with Quick</div></div>';
  }

  /* ---------- store moves the order along; each step tells the customer ---------- */
  const NEXT = { new: 'packing', packing: 'out', out: 'delivered' };
  function advance(oid) {
    const o = order(oid); if (!o || !NEXT[o.status]) return;
    o.status = NEXT[o.status]; const st = store(o.store);
    if (o.status === 'packing') { log(o, 'Packing started'); say({ from: 'bot', text: 'Your order #' + oid + ' is being packed at ' + st.full + '.' }) }
    if (o.status === 'out') { log(o, 'Out for delivery'); say({ from: 'bot', text: 'Order #' + oid + ' is on the way. Please keep ' + aed(o.total) + ' cash ready.' }) }
    if (o.status === 'delivered') { o.doneAt = now(); log(o, 'Delivered, ' + aed(o.total) + ' cash collected'); say({ from: 'bot', text: 'Order #' + oid + ' delivered. Thank you for shopping with Quick.' }) }
    emit();
  }
  function cancel(oid) {
    const o = order(oid); if (!o || o.status === 'delivered' || o.status === 'cancelled') return;
    o.status = 'cancelled'; log(o, 'Cancelled by the store');
    say({ from: 'bot', text: 'Sorry, order #' + oid + ' was cancelled by the store. Reply here if you need help.' });
    emit();
  }

  function setArea(area, sid) { if (S.areas[area] && store(sid)) { S.areas[area] = sid; emit() } }
  function setPrinter(sid, k, v) { if (S.printers[sid] && (k === 'auto' || k === 'on')) { S.printers[sid][k] = !!v; emit() } }
  function reset() { S = fresh(); emit() }

  window.WA = {
    get S() { return S }, STORES, CUSTOMER, store, order, aed, addr, qty, esc, receipt,
    on: f => { subs.add(f); return () => subs.delete(f) },
    onPrint: f => { printSubs.add(f); return () => printSubs.delete(f) },
    customerSends, placeOrder, print, advance, cancel, setArea, setPrinter, reset
  };
})();
