// Mock data for the design. Seeded so every reload shows the same business.
// Four dark stores in Sharjah, ~900 customers, 15 days of orders on a 15-minute delivery promise.
(function(){
  let s = 20261211;
  const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const pick = a => a[Math.floor(rnd() * a.length)];
  const wpick = (a, w) => { let r = rnd() * w.reduce((x, y) => x + y, 0); for (let i = 0; i < a.length; i++) { r -= w[i]; if (r <= 0) return a[i]; } return a[a.length - 1]; };
  const IMG = n => (window.qPix || (u => u))('https://www.themealdb.com/images/ingredients/' + encodeURIComponent(n) + '-Small.png', 128);
  const MIN = 6e4, DAY = 864e5;
  const ctx = { store: 'all' };

  /* ---------- areas on a tile grid (1 tile is about 1.4 km) and the dark stores that serve them ---------- */
  const AREA = [['Al Ghubaiba', 1, 0], ['Al Mujarrah', 2, 0], ['Rolla', 3, 0], ['Abu Shagara', 4, 0], ['Al Khan', 0, 1], ['Al Majaz 1', 1, 1], ['Al Majaz 2', 2, 1], ['Al Qasimia', 3, 1], ['Al Butina', 4, 1], ['Al Taawun', 0, 2], ['Al Nahda', 1, 2], ['Al Safa', 2, 2], ['Al Yarmook', 3, 2], ['Muwaileh', 4, 2]];
  const areas = AREA.map(a => a[0]);
  const pos = Object.fromEntries(AREA.map(([n, c, r]) => [n, { c, r, x: c * 1.4 + (rnd() - .5) * .5, y: r * 1.4 + (rnd() - .5) * .5 }]));
  const stores = [
    { id: 's1', name: 'Al Safa', full: 'Quick Al Safa, Branch 3', area: 'Al Safa', pickers: 5, cap: 16, hours: '24 hours' },
    { id: 's2', name: 'Al Khan', full: 'Quick Al Khan', area: 'Al Khan', pickers: 5, cap: 16, hours: '07:00 to 02:00' },
    { id: 's3', name: 'Rolla', full: 'Quick Rolla', area: 'Rolla', pickers: 3, cap: 8, hours: '24 hours' },
    { id: 's4', name: 'Muwaileh', full: 'Quick Muwaileh', area: 'Muwaileh', pickers: 4, cap: 12, hours: '07:00 to 01:00' }
  ];
  stores.forEach(st => { st.x = pos[st.area].x; st.y = pos[st.area].y; st.open = true; st.reroute = null; });
  const storeById = Object.fromEntries(stores.map(st => [st.id, st]));
  const areaKm = (area, st) => Math.max(.4, Math.hypot(pos[area].x - st.x, pos[area].y - st.y) * 1.15);
  areas.forEach(a => { pos[a].store = stores.slice().sort((p, q) => areaKm(a, p) - areaKm(a, q))[0].id; });
  stores.forEach(st => { st.zone = areas.filter(a => pos[a].store === st.id); });

  /* ---------- catalog: base price, per-store price and stock, reorder point, expiry batches ---------- */
  // [name, category, price AED, image name, pastel]
  const P = [
    ['Fresh milk 1L','Dairy and eggs',6.5,'Milk','#D9EEFC'],['Greek yogurt 500g','Dairy and eggs',11.25,'Yogurt','#D9EEFC'],['Salted butter 200g','Dairy and eggs',13.5,'Butter','#FFF1BF'],
    ['Free range eggs x30','Dairy and eggs',24,'Eggs','#FFF1BF'],['Cheddar block 400g','Dairy and eggs',21.75,'Cheddar Cheese','#FFF1BF'],['Labneh 400g','Dairy and eggs',9.5,'Cream Cheese','#D9EEFC'],
    ['Whole chicken 1kg','Meat and fish',19.5,'Chicken','#FFE1CC'],['Lamb chops 500g','Meat and fish',42,'Lamb','#FFDDE8'],['Beef mince 500g','Meat and fish',27.5,'Beef','#FFDDE8'],
    ['Norwegian salmon 500g','Meat and fish',49,'Salmon','#FFE1CC'],['Tiger prawns 500g','Meat and fish',39,'Prawns','#FFE1CC'],['Hammour fillet 1kg','Meat and fish',58,'White Fish','#D9EEFC'],
    ['Tomatoes 1kg','Fruit and veg',5.25,'Tomatoes','#FFDDE8'],['Red onion 1kg','Fruit and veg',4.5,'Red Onions','#E7E0FF'],['Potatoes 2kg','Fruit and veg',8.75,'Potatoes','#FFF1BF'],
    ['Carrots 1kg','Fruit and veg',4.95,'Carrots','#FFE1CC'],['Cucumber 1kg','Fruit and veg',5.5,'Cucumber','#D9F3E1'],['Lemons 500g','Fruit and veg',4.25,'Lemon','#FFF1BF'],
    ['Limes 250g','Fruit and veg',3.5,'Lime','#D9F3E1'],['Bananas 1kg','Fruit and veg',6.25,'Banana','#FFF1BF'],['Avocado x2','Fruit and veg',12.5,'Avocado','#D9F3E1'],
    ['Spinach bunch','Fruit and veg',3.75,'Spinach','#D9F3E1'],['Garlic 250g','Fruit and veg',4.75,'Garlic','#F1ECE4'],['Ginger 250g','Fruit and veg',3.95,'Ginger','#F1ECE4'],
    ['Basmati rice 5kg','Pantry',42.5,'Basmati Rice','#F1ECE4'],['Plain flour 2kg','Pantry',9.25,'Plain Flour','#F1ECE4'],['White sugar 2kg','Pantry',8.5,'Sugar','#D9EEFC'],
    ['Olive oil 1L','Pantry',32,'Olive Oil','#D9F3E1'],['Sunflower oil 1.8L','Pantry',18.75,'Sunflower Oil','#FFF1BF'],['Honey 500g','Pantry',26.5,'Honey','#FFF1BF'],
    ['Red lentils 1kg','Pantry',8.25,'Red Lentils','#FFE1CC'],['Chickpeas 1kg','Pantry',7.75,'Chickpeas','#F1ECE4'],['Pasta 500g','Pantry',4.5,'Spaghetti','#FFF1BF'],
    ['Brown bread','Bakery',5.5,'Bread','#F1ECE4'],['Arabic bread x6','Bakery',2.5,'Flour Tortilla','#F1ECE4'],['Croissants x4','Bakery',9.75,'Puff Pastry','#FFF1BF'],
    ['Ground coffee 250g','Drinks',28,'Coffee','#F1ECE4'],['Orange juice 1.5L','Drinks',12.25,'Orange','#FFE1CC'],['Mineral water x12','Drinks',9.5,'Water','#D9EEFC'],
    ['Dark chocolate 100g','Snacks',8.75,'Dark Chocolate','#FFDDE8'],['Mixed nuts 400g','Snacks',22,'Almonds','#F1ECE4'],['Dates 1kg','Snacks',29.5,'Dates','#FFE1CC']
  ];
  const perishable = new Set(['Dairy and eggs', 'Meat and fish', 'Fruit and veg', 'Bakery']);
  const suppliers = { 'Dairy and eggs': 'Al Rawabi', 'Meat and fish': 'Emirates Fresh Meat', 'Fruit and veg': 'Al Aweer Market', 'Pantry': 'Gulf Dry Goods', 'Bakery': 'Modern Bakery', 'Drinks': 'Masafi Trading', 'Snacks': 'Gulf Dry Goods' };
  const products = P.map((p, i) => {
    const st = {}; stores.forEach((x, k) => { st[x.id] = 16 + Math.floor(rnd() * 96) - (x.id === 's3' ? 8 : 0); });
    const per = perishable.has(p[1]);
    const exp = {};
    if (per) stores.forEach(x => { const lifeMax = p[1] === 'Meat and fish' ? 5 : p[1] === 'Bakery' ? 4 : 8; exp[x.id] = [{ b: 'B' + (4100 + i * 13 + x.id.charCodeAt(1)), q: Math.max(2, Math.round(st[x.id] * (.08 + rnd() * .14))), d: Math.floor(rnd() * (lifeMax + 3)) }, { b: 'B' + (4200 + i * 13 + x.id.charCodeAt(1)), q: Math.round(st[x.id] * .5), d: lifeMax + 1 + Math.floor(rnd() * 5) }]; });
    return { id: i, name: p[0], cat: p[1], base: p[2], img: IMG(p[3]), bg: p[4], sku: 'QK' + String(10300 + i * 7), st, px: {}, rop: per ? 18 : 12, par: per ? 60 : 90, on: !(i % 17 === 11), per, exp, supplier: suppliers[p[1]], onOrder: {} };
  });
  // a few stock-outs at single stores, so routing has to skip stores
  products[13].st.s1 = 0; products[5].st.s1 = 0; products[30].st.s3 = 0; products[9].st.s3 = 2; products[38].st.s2 = 0; products[20].st.s4 = 0; products[35].st.s3 = 0;
  products[1].st.s2 = 9; products[24].st.s4 = 7; products[19].st.s3 = 6; products[33].st.s1 = 11;
  // store price overrides
  products[9].px.s4 = 47; products[24].px.s3 = 39.5; products[38].px.s2 = 8.75; products[41].px.s1 = 27.5;
  const liveProd = p => {
    Object.defineProperty(p, 'stock', { enumerable: true, get() { return ctx.store === 'all' ? stores.reduce((a, x) => a + p.st[x.id], 0) : p.st[ctx.store]; }, set(v) { if (ctx.store !== 'all') p.st[ctx.store] = v; } });
    Object.defineProperty(p, 'price', { enumerable: true, get() { const o = ctx.store !== 'all' ? p.px[ctx.store] : null; return o != null ? o : p.base; }, set(v) { if (ctx.store === 'all') p.base = v; else p.px[ctx.store] = v; } });
    return p;
  };
  products.forEach(liveProd);

  /* products and categories added in the admin: kept in this browser so they survive a reload */
  const AKEY = 'quick.admin.added.v1';
  const added = (() => { try { const a = JSON.parse(localStorage.getItem(AKEY)); return a && Array.isArray(a.products) ? a : { products: [], cats: [] } } catch (e) { return { products: [], cats: [] } } })();
  const saveAdded = () => { try { localStorage.setItem(AKEY, JSON.stringify(added)); return true } catch (e) { return false } };
  const clean = t => String(t == null ? '' : t).replace(/[<>"'&`]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  const safeImg = u => typeof u === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u) ? u : '';
  const mkProd = d => {
    const per = perishable.has(d.cat), st = {};
    stores.forEach(x => { st[x.id] = d.only && d.only !== x.id ? 0 : Math.max(0, Math.round(+d.stock || 0)); });
    const exp = {}; if (per) stores.forEach(x => { exp[x.id] = [] });
    d = Object.assign({}, d, { name: clean(d.name), cat: clean(d.cat) || 'Other', sku: d.sku ? clean(d.sku) : '' });
    return liveProd({ id: products.length, name: d.name, cat: d.cat, base: +d.base || 0, img: safeImg(d.img), bg: d.bg || '#E9F4EC', sku: d.sku || 'QK' + String(10300 + products.length * 7), st, px: {}, rop: per ? 18 : 12, par: per ? 60 : 90, on: d.on !== false, per, exp, supplier: suppliers[d.cat] || 'Not set', onOrder: {}, added: true });
  };
  const addProduct = d => { const p = mkProd(d); products.push(p); added.products.push({ name: p.name, cat: p.cat, base: p.base, img: p.img, sku: p.sku, stock: d.stock, only: d.only || null, on: p.on }); return { p, saved: saveAdded() }; };
  if (!Array.isArray(added.removed)) added.removed = [];
  if (!added.catMoves || typeof added.catMoves !== 'object') added.catMoves = {};
  if (!added.edits || typeof added.edits !== 'object') added.edits = {};          /* sku -> edited name, category, price, photo, in app */
  if (!added.stockAdd || typeof added.stockAdd !== 'object') added.stockAdd = {};  /* sku -> units added per store */
  const entryOf = p => p.id >= SAMPLE_N ? added.products.find(a => a.sku === p.sku) : null;
  const editProduct = (id, e) => {
    const p = products[id]; if (!p) return false;
    const name = clean(e.name) || p.name, cat = clean(e.cat) || p.cat, base = Math.round((+e.base || p.base) * 100) / 100, img = safeImg(e.img);
    p.name = name; p.cat = cat; p.base = base; p.on = !!e.on; if (img) p.img = img;
    const x = entryOf(p);
    if (x) Object.assign(x, { name, cat, base, on: p.on }, img ? { img } : {});
    else { added.edits[p.sku] = Object.assign(added.edits[p.sku] || {}, { name, cat, base, on: p.on }, img ? { img } : {}); delete added.catMoves[id]; }
    return saveAdded();
  };
  const addStock = (id, per) => {
    const p = products[id]; if (!p) return false;
    const rec = added.stockAdd[p.sku] = added.stockAdd[p.sku] || {};
    Object.entries(per).forEach(([sid, n]) => { n = Math.max(0, Math.round(+n || 0)); if (!n || p.st[sid] == null) return; p.st[sid] += n; rec[sid] = (rec[sid] || 0) + n; });
    return saveAdded();
  };
  const renameCategory = (old, nw) => {
    nw = clean(nw); if (!nw) return false;
    products.filter(p => !p.gone && p.cat === old).forEach(p => {
      p.cat = nw; const x = entryOf(p);
      if (x) x.cat = nw; else if (added.edits[p.sku]) added.edits[p.sku].cat = nw; else added.catMoves[p.id] = nw;
    });
    added.cats = added.cats.map(c => c === old ? nw : c);
    return saveAdded();
  };   /* sample product position -> new category */
  const removeProduct = id => {
    const p = products[id]; if (!p || p.gone) return false;
    p.gone = true; p.on = false;
    if (id < SAMPLE_N) added.removed.push(id);                      /* sample products: remember the position */
    else { const i = added.products.findIndex(x => x.name === p.name); if (i > -1) added.products.splice(i, 1); }
    return saveAdded();
  };
  /* remove a category: its products move to another one, or are removed too */
  const removeCategory = (name, moveTo) => {
    products.filter(p => !p.gone && p.cat === name).forEach(p => {
      if (!moveTo) return removeProduct(p.id);
      p.cat = moveTo;
      if (p.id < SAMPLE_N) added.catMoves[p.id] = moveTo;
      else { const x = added.products.find(a => a.name === p.name); if (x) x.cat = moveTo; }
    });
    added.cats = added.cats.filter(c => c !== name);
    return saveAdded();
  };
  const addCategory = n => { n = clean(n); if (n && !added.cats.includes(n)) added.cats.push(n); return saveAdded(); };
  added.cats = added.cats.map(clean).filter(Boolean);
  const priceAt = (p, sid) => p.px[sid] != null ? p.px[sid] : p.base;

  /* ---------- people ---------- */
  const first = ['Ahmed','Fatima','Rahul','Maria','Omar','Aisha','John','Priya','Yusuf','Sara','Khalid','Mariam','Arjun','Noor','Hassan','Leila','Vikram','Grace','Imran','Huda','Sanjay','Rania','Tariq','Anjali','Faisal','Zainab','Kevin','Meera','Saeed','Hiba','Ali','Reem','Joseph','Latifa','Nikhil','Salma'];
  const last = ['Al Mansoori','Khan','Nair','Santos','Haddad','Rahman','Mathew','Menon','Ali','Ibrahim','Al Qasimi','Siddiqui','Pillai','Hussain','Fernandes','Saleh','Thomas','Kapoor','Al Shamsi','Joseph','Varghese','Al Hammadi'];
  const methods = ['card', 'apple', 'cod', 'wallet'];
  const mW = [46, 22, 24, 8];
  const PREFS = ['Leave at the door', 'Call on arrival', 'No substitutions', 'Same brand substitutes only', 'Paper bags', 'Ring the bell', 'Extra ripe bananas'];
  const now = Date.now();
  const D = new Date(now); D.setHours(0, 0, 0, 0);
  const today0 = D.getTime();

  const NC = 2400;
  const customers = [...Array(NC)].map((_, i) => {
    const f = pick(first), l = pick(last), area = pick(areas);
    const prefs = []; const k = rnd() < .7 ? 1 + Math.floor(rnd() * 2) : 0; for (let j = 0; j < k; j++) { const x = pick(PREFS); if (!prefs.includes(x)) prefs.push(x); }
    return { id: 'C' + (10421 + i), name: f + ' ' + l, ini: f[0] + l.replace('Al ', '')[0], area, work: rnd() < .3 ? pick(areas) : null, phone: '+971 5' + pick(['0', '2', '5', '6']) + ' ' + (100 + Math.floor(rnd() * 900)) + ' ' + (1000 + Math.floor(rnd() * 9000)), joined: now - Math.floor(35 + rnd() * rnd() * 760) * DAY, pref: wpick(methods, mW), prefs, past: Math.floor(rnd() * rnd() * 70), pastSpend: 0, orders: [], tickets: [], notes: [] };
  });
  customers.forEach(c => { c.pastSpend = Math.round(c.past * (55 + rnd() * 50)); });
  // a share of customers is brand new, a share has gone quiet (last order before the 15-day window)
  customers.forEach((c, i) => { if (i % 11 === 3) { c.joined = now - Math.floor(2 + rnd() * 26) * DAY; c.past = 0; c.pastSpend = 0; } });
  const custById = Object.fromEntries(customers.map(c => [c.id, c]));
  // reorder frequency is skewed: a few loyal households order most days
  const cw = customers.map((c, i) => c.past === 0 && i % 11 === 3 ? .012 : (i % 7 === 5 ? 0 : 1 / Math.pow(i % 700 + 14, .9)));
  const cdf = []; cw.reduce((a, w, i) => (cdf[i] = a + w), 0);
  const pickCust = () => { const r = rnd() * cdf[cdf.length - 1]; let lo = 0, hi = cdf.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (cdf[m] < r) lo = m + 1; else hi = m; } return customers[lo]; };
  const zoneCust = sid => { const z = stores.find(x => x.id === sid).zone; let c; for (let k = 0; k < 40; k++) { c = pickCust(); if (z.includes(c.area)) return c; } return customers.find(x => z.includes(x.area)); };

  const RN = ['Anwar K.','Bilal S.','Rafeek M.','Jomon P.','Shakeel A.','Naveed R.','Sabu T.','Irfan H.','Dinesh V.','Asif N.','Manoj K.','Zubair A.','Prakash L.','Hamza Y.','Sajid P.','Faizal C.','Ramesh B.','Kabir D.','Yaseen M.'];
  const SHIFTS = [[7, 15], [11, 19], [15, 23], [17, 25]];
  const hourNow = new Date(now).getHours() + new Date(now).getMinutes() / 60;
  const per = { s1: 5, s2: 5, s3: 4, s4: 5 };
  const inShift = (sh, h) => (h >= sh[0] && h < sh[1]) || (h + 24 >= sh[0] && h + 24 < sh[1]);
  // the first people at each store work a shift that covers right now, so the panel is never empty at night
  const nowShift = k => { let s = Math.floor(hourNow) - 1 - k * 2; if (s < 6) s += 24; return [s, s + 8]; };
  let ri = 0;
  const riders = [];
  stores.forEach(st => { for (let k = 0; k < per[st.id]; k++) { const n = RN[ri]; const sh = k < 3 ? nowShift(k) : SHIFTS[(ri + k) % SHIFTS.length]; riders.push({ id: 'R' + (ri + 1), name: n, ini: n.split(' ').map(x => x[0]).join(''), store: st.id, shift: sh, onShift: inShift(sh, hourNow), brk: k === 3 && st.id !== 's3', vehicle: ri % 4 === 2 ? 'E-bike' : 'Motorbike', km: +(0.1 + rnd() * 1.9).toFixed(1), rating: +(4.5 + rnd() * .5).toFixed(1), joined: now - Math.floor(30 + rnd() * 600) * DAY, zone: st.zone.slice(0, 2 + (k % 2)) }); ri++; } });
  // Rolla is short of riders today
  riders.filter(r => r.store === 's3').slice(2).forEach(r => { r.brk = r.id === 'R13'; });

  const applicants = [['Shibu R.', 's3', 0, 2, 'Motorbike'], ['Arif K.', 's1', 0, 1, 'Motorbike'], ['Nadeem S.', 's3', 1, 4, 'Motorbike', 'Emirates ID copy missing'], ['Ravi P.', 's2', 1, 3, 'E-bike'], ['Junaid T.', 's4', 2, 6, 'Motorbike'], ['Hussain A.', 's1', 2, 5, 'Motorbike', 'Waiting on police clearance'], ['Vinod M.', 's3', 3, 8, 'Motorbike'], ['Akbar Z.', 's2', 3, 9, 'E-bike'], ['Fawaz N.', 's4', 4, 11, 'Motorbike']]
    .map(([n, st, step, days, v, note], i) => ({ id: 'A' + (301 + i), name: n, ini: n.split(' ').map(x => x[0]).join(''), store: st, step, days, vehicle: v, note: note || '' }));

  const SN = ['Leena', 'Gopal', 'Rashid', 'Mercy', 'Abdul', 'Shanti', 'Pradeep', 'Noura', 'Biju', 'Ayesha', 'Ronald', 'Fahad', 'Lakshmi', 'Sameer', 'Divya', 'Hamid', 'Joy', 'Rukhsar'];
  const staff = []; let si = 0;
  stores.forEach(st => { const n = st.pickers + 1; for (let k = 0; k < n; k++) { const role = k === 0 ? 'Store lead' : k <= st.pickers - 1 ? 'Picker' : 'Packer'; const sh = k < n - 1 ? nowShift(k % 3) : SHIFTS[(si + k) % 3]; staff.push({ id: 'E' + (501 + si), name: SN[si % SN.length], ini: SN[si % SN.length].slice(0, 2).toUpperCase(), store: st.id, role, shift: sh, onShift: inShift(sh, hourNow), secItem: role === 'Picker' ? Math.round(14 + rnd() * 12 + (st.id === 's3' ? 6 : 0)) : 0, accuracy: +(98 + rnd() * 1.9).toFixed(1), rate: role === 'Store lead' ? 5200 : 3100, ot: Math.floor(rnd() * 9) }); si++; } });
  const staffApplicants = [['Mini J.', 's3', 'Picker', 1], ['Usman F.', 's3', 'Picker', 2], ['Teresa K.', 's4', 'Packer', 0]].map(([n, st, role, step], i) => ({ id: 'SA' + (11 + i), name: n, store: st, role, step }));

  /* ---------- orders on a 15-minute promise ---------- */
  const hourW = [1, .4, .2, .1, .1, .3, 1.2, 2.6, 3.8, 4.4, 5.2, 6.4, 6.8, 5.6, 4.6, 4.3, 4.9, 6.1, 7.4, 8.2, 7.6, 6.1, 4.2, 2.4];
  const orders = [];
  let no = 48211;
  function mkOrder(t, status, o2 = {}) {
    const c = o2.c || pickCust();
    const n = 1 + Math.floor(rnd() * rnd() * 9);
    const items = []; const used = new Set();
    for (let k = 0; k < n; k++) { let p = Math.floor(rnd() * products.length); if (used.has(p)) continue; used.add(p); items.push({ p, q: 1 + (rnd() < .25 ? Math.floor(rnd() * 3) + 1 : 0) }); }
    const area = c.work && rnd() < .3 ? c.work : c.area;
    // route: nearest store that has every item and is not rerouting away
    const near = stores.slice().sort((a, b) => areaKm(area, a) - areaKm(area, b));
    const skipped = []; let st = null;
    for (const x of near) {
      const miss = items.find(it => products[it.p].st[x.id] === 0);
      if (miss) { skipped.push({ id: x.id, km: +areaKm(area, x).toFixed(1), why: products[miss.p].name + ' out of stock' }); continue; }
      if (o2.live && (x.reroute || !x.open)) { skipped.push({ id: x.id, km: +areaKm(area, x).toFixed(1), why: x.open ? 'Rerouting while the store is overloaded' : 'Store paused' }); continue; }
      st = x; break;
    }
    if (!st) st = near[0];
    if (o2.store) { st = storeById[o2.store]; }
    const sub = items.reduce((a, it) => a + priceAt(products[it.p], st.id) * it.q, 0);
    const fee = sub >= 50 ? 0 : 7;
    const method = rnd() < .7 ? c.pref : wpick(methods, mW);
    let pay = 'captured';
    if (status === 'cancelled') pay = method === 'cod' ? 'cancelled' : 'refunded';
    else if (method === 'cod' && status !== 'delivered') pay = 'pending';
    else if (rnd() < .012) pay = 'failed';
    const dist = +areaKm(area, st).toFixed(1);
    // planned minutes per stage; about 1 in 10 hits a delay
    const wait = .3 + rnd() * .8, pk = 1.2 + n * .22 + rnd() * 1.4 + (st.id === 's3' ? .6 : 0), pack = .3 + rnd() * .9;
    let ride = 2.6 + dist * 2.1 + rnd() * 2;
    const slow = rnd(); if (slow < .05) ride += 3 + rnd() * 5; else if (slow < .09) ride += 1.5 + rnd() * 2.5;
    const ts = { acc: t + wait * MIN, pack: t + (wait + pk) * MIN, out: t + (wait + pk + pack) * MIN };
    ts.del = ts.out + ride * MIN;
    const rs = riders.filter(r => r.store === st.id);
    const rider = status === 'out' || status === 'delivered' || (status === 'packing' && rnd() < .6) ? pick(rs) : null;
    return { id: 'QK-' + (no++), t, cid: c.id, cust: c.name, ini: c.ini, area, store: st.id, dist, skipped, items, count: items.reduce((a, b) => a + b.q, 0), sub, fee, total: Math.round((sub + fee) * 100) / 100, method, status, pay, rider: rider ? rider.name : '', rid: rider ? rider.id : null, ts, hold: false };
  }
  const statusAt = (o, t) => o.status === 'cancelled' || o.hold ? o.status : t < o.ts.acc ? 'new' : t < o.ts.pack ? 'accepted' : t < o.ts.out ? 'packing' : t < o.ts.del ? 'out' : 'delivered';

  const nowH = hourNow;
  const wSum = hourW.reduce((a, b) => a + b, 0);
  const wNow = hourW.reduce((a, w, h) => a + (h < Math.floor(nowH) ? w : h === Math.floor(nowH) ? w * (nowH % 1) : 0), 0);
  const LIVE = Math.max(10, Math.round(4 + 14 * hourW[Math.floor(nowH)] / 8.2)), STUCK = 6;
  const todayVol = Math.max(LIVE + STUCK + 4, Math.round(352 * 1.06 * wNow / wSum));
  const dayW = [...Array(14)].map((_, i) => { const wk = new Date(today0 - (14 - i) * DAY).getDay(); return (0.9 + rnd() * .2) * (wk === 5 || wk === 6 ? 1.18 : 1); });
  const dwSum = dayW.reduce((a, b) => a + b, 0);
  const pastTotal = 5000 - todayVol - STUCK;
  for (let d = 14; d >= 1; d--) {
    const day0 = today0 - d * DAY;
    const vol = Math.round(pastTotal * dayW[14 - d] / dwSum);
    for (let k = 0; k < vol; k++) {
      const h = wpick([...Array(24).keys()], hourW);
      orders.push(mkOrder(day0 + h * 36e5 + Math.floor(rnd() * 36e5), rnd() < .035 ? 'cancelled' : 'delivered'));
    }
  }
  const target = 5000 - STUCK - orders.length;
  const hrs = [...Array(24).keys()].filter(h => h < Math.max(nowH - .5, 1));
  for (let k = 0; k < target - LIVE; k++) {
    const h = wpick(hrs, hrs.map(x => hourW[x]));
    let t = today0 + h * 36e5 + Math.floor(rnd() * 36e5);
    if (t > now - 32 * MIN) t = now - 32 * MIN - Math.floor(rnd() * 36e5);
    if (t < today0) t = today0 + Math.floor(rnd() * 6e5);
    orders.push(mkOrder(t, rnd() < .03 ? 'cancelled' : 'delivered'));
  }
  // live window: the last half hour; Rolla gets a rush so it runs hot
  for (let k = 0; k < LIVE; k++) {
    const age = (k * 1.6 + rnd()) * MIN;
    const o = mkOrder(now - age, 'out', { c: k % 2 === 0 ? zoneCust('s3') : pickCust() });
    o.status = statusAt(o, now);
    if (o.status === 'delivered' && o.method === 'cod') o.pay = 'captured';
    if (o.status === 'packing' || o.status === 'out' || o.status === 'delivered') { if (!o.rid) { const r = riders.find(x => x.store === o.store); o.rid = r.id; o.rider = r.name; } } else { o.rid = null; o.rider = ''; }
    orders.push(o);
  }
  // stuck orders: they feed the late and at-risk alerts
  const stuck = [['s3', 9.5, 'accepted'], ['s3', 7, 'accepted'], ['s3', 4.2, 'new'], ['s1', 18.5, 'out'], ['s2', 16.2, 'out'], ['s3', 12.5, 'packing']];
  stuck.forEach(([sid, m, stt]) => {
    const o = mkOrder(now - m * MIN, stt, { c: zoneCust(sid), store: sid });
    o.hold = true; o.status = stt;
    const T = now - m * MIN;
    o.ts.acc = stt === 'new' ? now + 9e9 : T + .8 * MIN; o.ts.pack = stt === 'accepted' || stt === 'new' ? now + 9e9 : T + 4 * MIN; o.ts.out = stt === 'out' ? T + 5.5 * MIN : now + 9e9; o.ts.del = now + 9e9;
    if (stt === 'out' || stt === 'packing') { const r = riders.filter(x => x.store === sid)[stt === 'out' ? 1 : 0]; o.rid = stt === 'out' ? r.id : null; o.rider = stt === 'out' ? r.name : ''; } else { o.rid = null; o.rider = ''; }
    if (o.method === 'cod') o.pay = 'pending';
    orders.push(o);
  });

  orders.sort((a, b) => b.t - a.t);
  let n2 = 48211 + orders.length - 1; orders.forEach(o => { o.id = 'QK-' + (n2--); });
  let rr = 0; for (const o of orders) { if (o.status === 'delivered' && o.t > now - 6 * 36e5 && rnd() < .03 && rr < 6) { o.refundReq = true; rr++; } }
  orders.forEach(o => { const c = custById[o.cid]; c.orders.push(o); });
  customers.forEach(c => { if (c.orders.length) { const f = c.orders[c.orders.length - 1].t; if (c.joined > f) c.joined = f - Math.floor(rnd() * 20) * DAY; } c.lastPast = c.orders.length ? null : now - Math.floor(16 + rnd() * 80) * DAY; });

  /* ---------- support tickets ---------- */
  const TT = [['Missing item', 30], ['Damaged item', 16], ['Late delivery', 18], ['Wrong item', 12], ['Refund request', 10], ['Payment issue', 8], ['Rider conduct', 6]];
  const tickets = [];
  const recent = orders.filter(o => o.status === 'delivered' && o.t > now - 3 * DAY);
  for (let k = 0; k < 46; k++) {
    const o = recent[Math.floor(rnd() * recent.length)];
    const type = o.refundReq ? 'Refund request' : wpick(TT.map(x => x[0]), TT.map(x => x[1]));
    const t = Math.min(now - 3 * MIN, o.ts.del + (5 + rnd() * 300) * MIN);
    const age = (now - t) / 36e5;
    const status = age < 2 ? (rnd() < .7 ? 'open' : 'waiting') : age < 20 ? (rnd() < .3 ? 'open' : rnd() < .5 ? 'waiting' : 'resolved') : 'resolved';
    const it = Q_item(o);
    tickets.push({ id: 'T-' + (7310 + k), oid: o.id, cid: o.cid, type, t, status, channel: wpick(['App chat', 'WhatsApp', 'Phone call'], [55, 35, 10]), pri: type === 'Late delivery' || type === 'Payment issue' || type === 'Rider conduct' ? 'High' : 'Normal', item: it, agent: status === 'open' ? '' : pick(['Divya', 'Hamid', 'Noura']) });
  }
  function Q_item(o) { return products[o.items[0].p].name; }
  orders.filter(o => o.refundReq).forEach((o, k) => { if (!tickets.some(t => t.oid === o.id)) tickets.push({ id: 'T-' + (7400 + k), oid: o.id, cid: o.cid, type: 'Refund request', t: Math.min(now - 4 * MIN, o.ts.del + 20 * MIN), status: 'open', channel: 'App chat', pri: 'Normal', item: products[o.items[0].p].name, agent: '' }); });
  tickets.sort((a, b) => b.t - a.t);
  tickets.forEach(t => custById[t.cid].tickets.push(t));

  /* ---------- promotions, campaigns, coupons ---------- */
  const promos = [
    { id: 'PR1', name: 'Fresh fish 30% off', type: 'Flash sale', scope: 'Meat and fish', disc: '30% off', stores: ['s1', 's2', 's3', 's4'], from: today0 + 17 * 36e5, to: today0 + 21 * 36e5, on: true, orders: 212, uplift: 38 },
    { id: 'PR2', name: 'Weekend fruit box', type: 'Bundle', scope: '6 fruits for AED 29', disc: 'AED 29 bundle', stores: ['s1', 's4'], from: today0 - 2 * DAY, to: today0 + 2 * DAY, on: true, orders: 96, uplift: 21 },
    { id: 'PR3', name: 'Free delivery over AED 35', type: 'Free delivery', scope: 'All products', disc: 'Free delivery', stores: ['s3'], from: today0 - 5 * DAY, to: today0 + 9 * DAY, on: true, orders: 344, uplift: 12 },
    { id: 'PR4', name: 'Dairy 2 for 1', type: 'Multi-buy', scope: 'Dairy and eggs', disc: 'Buy 2, pay 1', stores: ['s2'], from: today0 + 2 * DAY, to: today0 + 4 * DAY, on: true, orders: 0, uplift: 0 },
    { id: 'PR5', name: 'Breakfast basics 15% off', type: 'Category discount', scope: 'Bakery', disc: '15% off', stores: ['s1', 's2', 's3', 's4'], from: today0 - 9 * DAY, to: today0 - 2 * DAY, on: false, orders: 518, uplift: 17 }
  ];
  const campaigns = [
    { id: 'CA1', name: 'We miss you, 20% off', kind: 'Win-back offer', seg: 'At risk', channel: 'Push + coupon', status: 'Live', sent: 1240, open: 31.4, redeem: 9.8, rev: 18420, code: 'BACK20' },
    { id: 'CA2', name: 'Fish Friday is on', kind: 'Push notification', seg: 'All customers', channel: 'Push', status: 'Ended', sent: 8410, open: 18.2, redeem: 0, rev: 9310 },
    { id: 'CA3', name: 'Welcome, AED 15 off your second order', kind: 'Coupon', seg: 'New', channel: 'Push + coupon', status: 'Live', sent: 312, open: 46.1, redeem: 22.4, rev: 6120, code: 'HELLO15' },
    { id: 'CA4', name: 'Ramadan pantry preview', kind: 'Push notification', seg: 'Regulars', channel: 'Push', status: 'Scheduled', sent: 0, open: 0, redeem: 0, rev: 0, when: today0 + 3 * DAY + 10 * 36e5 },
    { id: 'CA5', name: 'VIP early access, dates and nuts', kind: 'Coupon', seg: 'VIP', channel: 'Push + coupon', status: 'Draft', sent: 0, open: 0, redeem: 0, rev: 0, code: 'VIPDATES' }
  ];
  const coupons = [
    { code: 'BACK20', disc: '20% off, up to AED 25', min: 40, used: 121, limit: 1500, until: today0 + 10 * DAY, stores: 'All stores', on: true },
    { code: 'HELLO15', disc: 'AED 15 off', min: 60, used: 70, limit: 1000, until: today0 + 30 * DAY, stores: 'All stores', on: true },
    { code: 'ROLLA10', disc: '10% off', min: 30, used: 44, limit: 300, until: today0 + 4 * DAY, stores: 'Rolla', on: true },
    { code: 'SORRY10', disc: 'AED 10 off', min: 0, used: 38, limit: 0, until: today0 + 60 * DAY, stores: 'All stores', on: true },
    { code: 'FISH30', disc: '30% off fish', min: 50, used: 212, limit: 500, until: today0 + 21 * 36e5, stores: 'All stores', on: true }
  ];
  const automations = [
    { name: 'Win-back after 21 days without an order', seg: 'At risk', offer: 'BACK20 by push', on: true, last: 64 },
    { name: 'Second-order nudge, 3 days after the first', seg: 'New', offer: 'HELLO15 by push', on: true, last: 18 },
    { name: 'Sorry coupon after a late delivery', seg: 'Late order', offer: 'SORRY10 sent automatically', on: true, last: 11 },
    { name: 'Restock alert for saved items', seg: 'Item back in stock', offer: 'Push, no coupon', on: false, last: 0 }
  ];

  const SAMPLE_N = products.length;
  Object.keys(added.catMoves).forEach(i => { if (products[i]) products[i].cat = clean(added.catMoves[i]) || products[i].cat; });
  added.removed.forEach(i => { if (products[i]) { products[i].gone = true; products[i].on = false; } });
  added.products.forEach(d => products.push(mkProd(d)));
  products.forEach(p => {
    const e = p.id < SAMPLE_N && added.edits[p.sku];
    if (e) { if (e.name) p.name = clean(e.name); if (e.cat) p.cat = clean(e.cat); if (+e.base > 0) p.base = +e.base; if (safeImg(e.img)) p.img = e.img; if (typeof e.on === 'boolean' && !p.gone) p.on = e.on; }
    const a = added.stockAdd[p.sku]; if (a) Object.entries(a).forEach(([sid, n]) => { if (p.st[sid] != null) p.st[sid] += Math.max(0, +n || 0); });
  });   /* after the sample orders, so they stay the same */
  window.QD = { products, orders, riders, applicants, staff, staffApplicants, customers, custById, tickets, promos, campaigns, coupons, automations,
    stores, storeById, areas, pos, areaKm, priceAt, ctx, addProduct, addCategory, removeProduct, removeCategory, editProduct, addStock, renameCategory, live: () => products.filter(p => !p.gone), cleanName: clean, get addedCats() { return added.cats }, methods, now, today0, rnd, pick, statusAt, zoneCust,
    mkOrder: (t, st, o2) => { const o = mkOrder(t, st, Object.assign({ live: true }, o2 || {})); custById[o.cid].orders.unshift(o); return o; },
    TARGET: 15, stageStd: { new: 1, accepted: 3, packing: 1, out: 10 }, overload: 85,
    methodName: { card: 'Card', apple: 'Apple Pay', cod: 'Cash on delivery', wallet: 'Quick wallet' },
    methodColor: { card: 'var(--s1)', apple: 'var(--s3)', cod: 'var(--s2)', wallet: 'var(--s4)' },
    stageName: { new: 'Placed', accepted: 'Picking', packing: 'Packed', out: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled' },
    stageColor: { new: '#2E79C7', accepted: '#3F6A78', packing: '#D08A00', out: '#0F8C84', delivered: '#14873A' }
  };
})();
