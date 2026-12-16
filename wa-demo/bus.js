/* WhatsApp ordering demo: one shared store for the customer phone, the store printers and the admin.
   No server: state lives in this browser (localStorage key quick.wa.v2). Anything old or broken just resets the demo.
   Riders are not in the system: the store prints each order, packs it and sends it with its own staff,
   then marks it in the admin, and each step tells the customer on WhatsApp. */
(function () {
  const KEY = 'quick.wa.v3';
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

  const MSGS = {
    welcome: 'Welcome to Quick Supermarket, {name}. Tap below to shop 2,000+ products. Cash on delivery, at your door in about 35 minutes.',
    confirm: 'Thank you {name}. We will message you when it is on the way.',
    packing: 'Your order #{order} is being packed at {store}.',
    out: 'Order #{order} is on the way. Please keep {total} cash ready.',
    delivered: 'Order #{order} delivered. Thank you for shopping with Quick.',
    cancelled: 'Sorry, order #{order} was cancelled by the store. Reply here if you need help.'
  };
  const SETTINGS = { fee: 5, freeOver: 50, minOrder: 20, hours: '7:00 am to 2:00 am', eta: 35, msgs: MSGS };
  const fresh = () => ({
    v: 3, seq: 1041,
    settings: JSON.parse(JSON.stringify(SETTINGS)),
    prod: {}, added: [],
    areas: Object.assign({}, AREAS),
    printers: Object.fromEntries(STORES.map(s => [s.id, { auto: true, on: true }])),
    orders: [], prints: [], chats: { cust: [] }
  });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); if (!S || S.v !== 3 || !S.settings || !Array.isArray(S.orders) || !S.chats || !S.printers) S = fresh() } catch (e) { S = fresh() }

  const subs = new Set(), printSubs = new Set();
  let queued = false;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch (e) { } };
  const emit = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; save(); subs.forEach(f => f(S)) }) };

  /* another tab on this device (the admin, or the phone page) changed something: pick it up */
  addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const n = JSON.parse(e.newValue); if (n && n.v === 3) { S = n; subs.forEach(f => f(S)) } } catch (x) { } });
  const now = () => Date.now();
  const fill = (t, v) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);
  const vars = o => ({ name: CUSTOMER.name, order: o ? o.id : '', total: o ? aed(o.total) : '', store: o ? store(o.store).full : '', hours: S.settings.hours });

  /* products: the catalog file plus the admin's changes (price, out of stock) and products added in the admin */
  function products() {
    const base = (window.WACAT ? window.WACAT.products : []).map(p => Object.assign({}, p, S.prod[p.id] || {}));
    return base.concat(S.added.map(p => Object.assign({}, p, S.prod[p.id] || {})));
  }
  const product = id => products().find(p => String(p.id) === String(id));
  const cleanT = (t, n) => String(t == null ? '' : t).replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, n || 60);
  function setProduct(id, patch) {
    const p = product(id); if (!p) return;
    const o = S.prod[id] = S.prod[id] || {};
    if (patch.price != null) { const v = Math.round(parseFloat(patch.price) * 100) / 100; if (v >= 0 && v < 100000) o.price = v }
    if (patch.off != null) o.off = !!patch.off;
    emit();
  }
  function addProduct(d) {
    const name = cleanT(d.name), price = Math.round(parseFloat(d.price) * 100) / 100;
    if (!name || !(price >= 0)) return null;
    const cat = cleanT(d.cat, 30) || 'Other';
    const p = { id: 'a' + (S.added.length + 1) + Date.now().toString(36).slice(-3), name, size: cleanT(d.size, 20), cat, price, img: '', bg: '#E9F4EC', added: true };
    S.added.push(p); emit(); return p;
  }
  /* spreadsheet import: name, size, category, price per line; a name that already exists gets its price updated */
  function importRows(rows) {
    let add = 0, upd = 0, bad = 0; const all = products();
    rows.forEach(r => {
      const [name, size, cat, price] = r.map(x => cleanT(x));
      if (!name || !(parseFloat(price) >= 0)) { bad++; return }
      const hit = all.find(p => p.name.toLowerCase() === name.toLowerCase() && (!size || (p.size || '').toLowerCase() === size.toLowerCase()));
      if (hit) { (S.prod[hit.id] = S.prod[hit.id] || {}).price = Math.round(parseFloat(price) * 100) / 100; upd++ }
      else if (addProduct({ name, size, cat, price })) add++;
    });
    emit(); return { add, upd, bad };
  }
  function setSetting(k, v) {
    const st = S.settings;
    if (k in MSGS) { st.msgs[k] = cleanT(v, 400) || MSGS[k] }
    else if (k === 'hours') st.hours = cleanT(v, 60);
    else if (['fee', 'freeOver', 'minOrder', 'eta'].includes(k)) { const n = parseFloat(v); if (n >= 0 && n < 10000) st[k] = n }
    emit();
  }
  function customers() {
    const m = {};
    S.orders.forEach(o => { const c = m[o.phone] = m[o.phone] || { name: o.cust, phone: o.phone, orders: 0, spent: 0, last: 0, area: o.area }; c.orders++; if (o.status !== 'cancelled') c.spent += o.total; if (o.at > c.last) { c.last = o.at; c.area = o.area } });
    return Object.values(m).sort((a, b) => b.last - a.last);
  }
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
  const LINK = extra => Object.assign({ title: 'Quick Supermarket · Order', sub: 'quick-site-one.vercel.app/order' }, extra || {});
  const pname = p => (p.name + ' ' + (p.size || '')).trim();
  const line = (p, q) => q + ' × ' + pname(p) + ' · ' + aed(p.price * q);

  /* the chat cart: what the customer picked inside the chat. The order page takes it over when opened. */
  function cartInfo() {
    let n = 0, t = 0;
    Object.entries(S.ccart || {}).forEach(([id, q]) => { const p = products().find(x => String(x.id) === id); if (p) { n += q; t += p.price * q } });
    return { n, t };
  }
  function cartLine() { const c = cartInfo(); return 'Your cart: ' + c.n + ' item' + (c.n === 1 ? '' : 's') + ' · ' + aed(c.t) }
  function chatAdd(id, q) {
    const p = products().find(x => String(x.id) === String(id)); if (!p || p.off) return null;
    S.ccart = S.ccart || {}; S.ccart[p.id] = (S.ccart[p.id] || 0) + (q || 1); return p;
  }
  function takeCart() { const c = S.ccart || {}; S.ccart = {}; emit(); return c }

  function customerSends(text, flyer) {
    say({ from: 'me', text });
    if (flyer) return botSay({ text: 'Got it. ' + flyer.n + ' is already in your cart. Add anything else you need.', link: LINK({ flyer }) });
    const r = window.WABrain ? window.WABrain.reply(text) : null;
    if (!r || r.kind === 'welcome') return botSay({ text: fill(S.settings.msgs.welcome, vars()) + '\n\nOr just tell me what you need, like "fish" or "2 kg tomatoes and 1 milk".', link: LINK() });
    if (r.kind === 'text') return botSay({ text: r.text, acts: [{ label: 'Order now', a: 'shop' }] });
    if (r.kind === 'status') {
      const o = S.orders.find(x => x.phone === CUSTOMER.phone);
      const SAY = { new: 'has been received and printed at ' , packing: 'is being packed at ', out: 'is on the way from ', delivered: 'was delivered. It came from ', cancelled: 'was cancelled. It was from ' };
      return botSay({ text: o ? 'Your order #' + o.id + ' ' + SAY[o.status] + store(o.store).full + '.' + (o.status === 'out' ? ' Please keep ' + aed(o.total) + ' cash ready.' : '') : 'I can\'t see an order from you yet. Tell me what you need, or tap Order now.', acts: o ? [] : [{ label: 'Order now', a: 'shop' }] });
    }
    if (r.kind === 'none') {
      return botSay({ text: 'Sorry, I couldn\'t find "' + r.miss + '".' + (r.guess.length ? ' Did you mean one of these?' : ' Try another word, or browse everything in the shop.'), acts: r.guess.slice(0, 2).map(g => ({ label: g.charAt(0).toUpperCase() + g.slice(1), a: 'say', text: g })).concat([{ label: 'Browse the shop', a: 'shop' }]) });
    }
    if (r.kind === 'browse') {
      const label = r.label.toLowerCase();
      return botSay({
        text: 'Here ' + (r.total === 1 ? 'is' : 'are') + ' ' + r.total + ' ' + (r.total === 1 ? 'match' : 'matches') + ' for ' + label + ', best first:\n' + r.list.slice(0, 3).map(p => '• ' + pname(p) + ' · ' + aed(p.price) + (p.off ? ' (out of stock)' : '')).join('\n') + (r.miss.length ? '\n\nI couldn\'t find: ' + r.miss.join(', ') : ''),
        list: { button: 'Choose ' + label, title: 'Tap to add to your cart', rows: r.list.map(p => ({ id: p.id, title: pname(p), desc: p.off ? 'Out of stock' : aed(p.price), off: !!p.off })) },
        acts: [{ label: r.total > 10 ? 'See all ' + r.total + ' in the shop' : 'Open in the shop', a: 'shop', q: r.q }]
      });
    }
    if (r.kind === 'items') {
      const ls = r.lines.map(l => ({ p: products().find(x => String(x.id) === String(l.id)), q: l.qty })).filter(l => l.p);
      const ok = ls.filter(l => !l.p.off), off = ls.filter(l => l.p.off);
      const tot = ok.reduce((a, l) => a + l.p.price * l.q, 0);
      return botSay({
        text: (ok.length ? 'I found ' + (ok.length === 1 ? 'this' : 'these') + ':\n' + ok.map(l => line(l.p, l.q)).join('\n') + '\n\nTotal ' + aed(tot) : '') +
          (off.length ? '\n\nOut of stock right now: ' + off.map(l => pname(l.p)).join(', ') : '') + (r.miss.length ? '\n\nI couldn\'t find: ' + r.miss.join(', ') : ''),
        acts: (ok.length ? [{ label: 'Add to cart', a: 'addall', lines: ok.map(l => [l.p.id, l.q]) }] : []).concat([{ label: 'Change in the shop', a: 'shop', q: ok.length === 1 ? ok[0].p.name : '' }])
      });
    }
  }
  /* buttons under bot messages and rows of the product list */
  function chatAction(msgId, i) {
    const m = S.chats.cust.find(x => x.id === msgId), a = m && m.acts && m.acts[i]; if (!a) return null;
    if (a.a === 'say') { customerSends(a.text); return null }
    if (a.a === 'addall') {
      if (m.done) return null; m.done = true;
      say({ from: 'me', text: 'Add to cart' });
      a.lines.forEach(([id, q]) => chatAdd(id, q));
      botSay({ text: 'Added. ' + cartLine() + '.\nSend more items, or check out when you are ready.', acts: [{ label: 'Check out', a: 'shop', cart: true }] });
      return null;
    }
    return a;   /* 'shop': the page opens the order page */
  }
  function chatPick(msgId, id) {
    const p = chatAdd(id, 1); if (!p) return;
    say({ from: 'me', text: pname(p) });
    botSay({ text: 'Added ' + pname(p) + ' · ' + aed(p.price) + '.\n' + cartLine() + '. Pick more, or check out.', acts: [{ label: 'Check out', a: 'shop', cart: true }] }, 600);
  }

  function placeOrder(d) {
    const sid = S.areas[d.area];
    if (!sid || !d.items.length) return null;
    const sub = d.items.reduce((a, i) => a + (i.price || 0) * i.qty, 0);
    const st0 = S.settings;
    if (sub < st0.minOrder) return null;
    const fee = sub >= st0.freeOver ? 0 : st0.fee;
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
      text: '✅ Order #' + o.id + ' confirmed\n' + o.items.map(i => i.qty + ' × ' + i.name).join('\n') + '\n\nTotal ' + aed(o.total) + (o.ask ? ' + items priced in store' : '') + ', cash on delivery\nFrom ' + store(sid).full + ', about ' + S.settings.eta + ' min\nDeliver to ' + addr(o) + '\n\n' + fill(S.settings.msgs.confirm, vars(o))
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
    const m = S.settings.msgs, v = vars(o);
    if (o.status === 'packing') { log(o, 'Packing started'); say({ from: 'bot', text: fill(m.packing, v) }) }
    if (o.status === 'out') { log(o, 'Out for delivery'); say({ from: 'bot', text: fill(m.out, v) }) }
    if (o.status === 'delivered') { o.doneAt = now(); log(o, 'Delivered, ' + aed(o.total) + ' cash collected'); say({ from: 'bot', text: fill(m.delivered, v) }) }
    emit();
  }
  function cancel(oid) {
    const o = order(oid); if (!o || o.status === 'delivered' || o.status === 'cancelled') return;
    o.status = 'cancelled'; log(o, 'Cancelled by the store');
    say({ from: 'bot', text: fill(S.settings.msgs.cancelled, vars(o)) });
    emit();
  }

  function setArea(area, sid) { if (S.areas[area] && store(sid)) { S.areas[area] = sid; emit() } }
  function setPrinter(sid, k, v) { if (S.printers[sid] && (k === 'auto' || k === 'on')) { S.printers[sid][k] = !!v; emit() } }
  function reset() { S = fresh(); emit() }

  window.WA = {
    get S() { return S }, STORES, CUSTOMER, MSGS, store, order, aed, addr, qty, esc, receipt, fill, vars,
    products, product, setProduct, addProduct, importRows, setSetting, customers,
    on: f => { subs.add(f); return () => subs.delete(f) },
    onPrint: f => { printSubs.add(f); return () => printSubs.delete(f) },
    customerSends, chatAction, chatPick, takeCart, placeOrder, print, advance, cancel, setArea, setPrinter, reset
  };
})();
