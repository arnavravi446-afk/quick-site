/* The app's home screen, built from blocks.
   The admin's "App home screen" editor works on a draft; the app shows what was last published.
   Storage (no server yet, so this browser only; the live demo shares it between the admin and the phones):
     quick.home.v1        what the app shows
     quick.home.draft.v1  the admin's unpublished changes (the preview phone shows these)
     quick.home.sched.v1  a version set to go live at a time
     quick.home.hist.v1   the last published versions, newest first
   Everything read back is cleaned first, so a bad or old value can never break the app. */
(function () {
  const K = { live: 'quick.home.v1', draft: 'quick.home.draft.v1', sched: 'quick.home.sched.v1', hist: 'quick.home.hist.v1' };
  /* product pictures: on the live site Vercel resizes them and sends small WebP files from its CDN
     (a full PNG is 60-190 KB; the resized one is a few KB). On a local preview the original is used. */
  const OPT = location.protocol === 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const RAW = /^https:\/\/www\.themealdb\.com\/images\/ingredients\/[^?#\s"'<>]+\.png$/;
  const pix = (u, w) => OPT && typeof u === 'string' && RAW.test(u) ? `/_vercel/image?url=${encodeURIComponent(u)}&w=${w || 256}&q=75` : u;
  window.qPix = pix;
  const M = n => pix(`https://www.themealdb.com/images/ingredients/${encodeURIComponent(n)}-Medium.png`);
  /* banner colours: background, text */
  const PAL = [['#FFE9A8', '#5C4000'], ['#CDEBFA', '#0B4F78'], ['#FFD8C2', '#7A2806'], ['#D7F0DC', '#0E5A2A'], ['#F3DDF5', '#5B1E66'], ['#FFE0E3', '#7D1426']];
  /* promo card colours: background, highlight */
  const PROMO = [['#2B1608', '#F5D90A'], ['#063B18', '#F5D90A'], ['#0B3A5C', '#8FD8FF'], ['#4A0E2E', '#FFB8D0'], ['#1A1A1A', '#FFD43B'], ['#4527A0', '#FFE066']];
  /* announcement strip: background, text */
  const ANN = [['#F5D90A', '#1A1512'], ['#FFFFFF', '#0C6A2C'], ['#E3161B', '#FFFFFF'], ['#063B18', '#F5D90A']];
  /* colour looks for the whole app: main, darker, darkest, accent */
  const LOOKS = {
    quick: { n: 'Quick green', c: ['#14873A', '#0C6A2C', '#063B18', '#F5D90A'] },
    fresh: { n: 'Fresh mint', c: ['#1E9E52', '#157A3E', '#0A4020', '#FFE066'] },
    ramadan: { n: 'Ramadan night', c: ['#0F5E4A', '#0A4537', '#05261E', '#E8C46A'] },
    national: { n: 'National Day', c: ['#00843D', '#006A31', '#003B1B', '#FFFFFF'] },
    night: { n: 'Night market', c: ['#134E3A', '#0E3B2C', '#072219', '#7CF0B5'] }
  };
  const PICS = ['Salmon', 'Sea Bass', 'Tuna', 'Prawns', 'Chicken', 'Lamb', 'Beef', 'Eggs', 'Milk', 'Yogurt', 'Butter', 'Cheddar Cheese', 'Ice Cream', 'Mango', 'Apple', 'Banana', 'Strawberries', 'Pineapple', 'Lemon', 'Avocado', 'Tomatoes', 'Potatoes', 'Onion', 'Carrots', 'Cucumber', 'Spinach', 'Cabbage', 'Broccoli', 'Mushrooms', 'Garlic', 'Chilli', 'Bread', 'Flour', 'Oats', 'Rice', 'Basmati Rice', 'Lentils', 'Chickpeas', 'Sugar', 'Honey', 'Tea', 'Coffee', 'Water', 'Sunflower Oil', 'Olive Oil', 'Ghee', 'Coconut Milk', 'Almonds', 'Nuts', 'Peanuts', 'Dark Chocolate'];
  const CAT0 = ['All', 'Fresh Fish', 'Fruits & Veg', 'Dairy', 'Meat', 'Bakery', 'Rice & Oils'];
  /* where a tap can go: the built-in blocks; added blocks can be linked too (#blk-<id>) */
  const ANCHOR = { flash: '#flashsec', crazy: '#crazy', fish: '#fish', dairy: '#dairy', ready: '#ready', ess: '#ess', banners: '#banners', kitchen: '#secKitchen' };
  const BUILT = { fish: 'band', crazy: 'band', flash: 'flash', banners: 'slider', dairy: 'band', ess: 'tiles', kitchen: 'promo', ready: 'band' };
  const TYPES = ['band', 'slider', 'tiles', 'promo'];
  const MODES = ['pick', 'best', 'deals', 'new', 'cat'];
  const pic = (n, p) => ({ n, img: M(p || n) });

  const DEF = () => ({
    v: 2, look: 'quick',
    ann: { on: false, t: 'Free delivery on orders over AED 50', pal: 0 },
    eta: '20 minutes',
    hero: { big: '12.12', tag: 'FRESH DEALS', line: 'Up to 60% off pantry, dairy and the daily catch' },
    cats: CAT0.map((n, k) => ({ k, n, on: true })),
    tiles: { on: true, under: 12, items: [['Fish & More', 'Salmon'], ['Fresh Fruits', 'Mango'], ['Dairy & Eggs', 'Eggs'], ['Rice & Atta', 'Basmati Rice'], ['Oils & Ghee', 'Sunflower Oil'], ['Tea & Coffee', 'Tea'], ['Nuts & Dates', 'Almonds'], ['Bakery', 'Bread'], ['Spices', 'Chilli']].map(x => pic(x[0], x[1])) },
    search: {
      hints: [['fresh fish', 'Salmon'], ['mangoes', 'Mango'], ['milk', 'Milk'], ['basmati rice', 'Basmati Rice'], ['prawns', 'Prawns'], ['eggs', 'Eggs']].map(x => pic(x[0], x[1])),
      trend: [['Ruhu fish', 'Sea Bass'], ['Mango', 'Mango'], ['Milk', 'Milk'], ['Prawns', 'Prawns'], ['Eggs', 'Eggs'], ['Rice', 'Basmati Rice'], ['Chicken', 'Chicken'], ['Butter', 'Butter']].map(x => pic(x[0], x[1]))
    },
    blocks: [
      { id: 'fish', type: 'band', on: true, when: null, t: 'Freshness Everyday', s: 'Priced per kg · cleaned free', mode: 'pick', cat: '', count: 8, items: [{n:"Ruhu Fish",q:"1 kg",p:18.95,i:"img/ruhu.jpg",photo:1},{n:"CD Mullan Fish",q:"1 kg",p:17.95,i:"img/mullan.jpg",photo:1},{n:"Yellow Fin Tuna",q:"1 kg",p:25.50,i:"img/tuna.jpg",photo:1},{n:"Kalanji Fish",q:"1 kg",p:29.95,i:"img/kalanji.jpg",photo:1},{n:"Manthal Fish",q:"1 kg",p:12.95,i:"img/manthal.jpg",photo:1},{n:"Tilapia Fish",q:"1 kg",p:11.95,i:"img/tilapia.jpg",photo:1}] },
      { id: 'crazy', type: 'band', on: true, when: null, t: 'Crazy Deals', s: '', mode: 'pick', cat: '', count: 8, items: [{n:"Basmati Rice",q:"5 kg",p:32.95,o:49.00,i:M("Basmati Rice")},{n:"Sunflower Oil",q:"1.8 L",p:14.95,o:21.50,i:M("Sunflower Oil")},{n:"Dark Chocolate",q:"100 g",p:6.95,o:11.25,i:M("Dark Chocolate")},{n:"Extra Virgin Olive Oil",q:"500 ml",p:24.50,o:36.00,i:M("Olive Oil")},{n:"Roasted Peanuts",q:"400 g",p:7.25,o:10.50,i:M("Peanuts")},{n:"Kabuli Chickpeas",q:"1 kg",p:8.95,o:12.90,i:M("Chickpeas")}] },
      { id: 'flash', type: 'flash', on: true, when: null, ends: 0, mode: 'pick', cat: '', count: 6, items: [{n:"Fresh Salmon Fillet",q:"500 g",p:34.95,o:58.00,i:M("Salmon")},{n:"Whole Fresh Chicken",q:"1 kg",p:13.50,o:19.75,i:M("Chicken")},{n:"Jumbo Prawns",q:"500 g",p:29.90,o:45.00,i:M("Prawns")},{n:"Farm Eggs",q:"30 pcs",p:17.95,o:24.00,i:M("Eggs")},{n:"Alphonso Mango",q:"1 kg",p:15.50,o:22.00,i:M("Mango")},{n:"Fresh Lemons",q:"1 kg",p:5.95,o:8.50,i:M("Lemon")}] },
      { id: 'banners', type: 'slider', on: true, when: null, items: [
        { id: 'b1', t: 'Butter Week', s: '4 – 10 Dec · extra 20% off', img: M('Butter'), pal: 0, go: '', on: true },
        { id: 'b2', t: 'Weekend Fish Market', s: 'Fri – Sun · fresh from the port', img: M('Tuna'), pal: 1, go: '', on: true },
        { id: 'b3', t: 'Winter Fruit Fest', s: 'Up to 35% off fruit', img: M('Mango'), pal: 2, go: '', on: true }] },
      { id: 'dairy', type: 'band', on: true, when: null, t: 'Chilled & Dairy', s: 'Kept cold all the way to you', mode: 'pick', cat: '', count: 8, items: [{n:"Full Cream Fresh Milk",q:"2 L",p:11.90,o:13.50,i:M("Milk")},{n:"Natural Set Yogurt",q:"1 kg",p:6.50,o:7.95,i:M("Yogurt")},{n:"Salted Butter",q:"400 g",p:17.50,o:19.95,i:M("Butter")},{n:"Fresh Mozzarella",q:"200 g",p:11.20,o:14.95,i:M("Mozzarella")},{n:"Cream Cheese Spread",q:"300 g",p:13.25,i:M("Cream Cheese")},{n:"Cheddar Block",q:"400 g",p:18.90,o:23.00,i:M("Cheddar Cheese")}] },
      { id: 'ess', type: 'tiles', on: true, when: null, t: 'EVERYDAY ESSENTIALS', items: [['Rice', 'Basmati Rice'], ['Flour'], ['Sugar'], ['Oil', 'Sunflower Oil'], ['Tea'], ['Coffee'], ['Honey'], ['Lentils'], ['Ghee'], ['Coconut Milk'], ['Spices', 'Chilli'], ['Nuts', 'Almonds']].map(x => pic(x[0], x[1])) },
      { id: 'kitchen', type: 'promo', on: true, when: null, t: 'Quick Kitchen', p: 'Hot grills and curries, packed and delivered in minutes.', btn: 'Order hot food', img: M('Chicken'), pal: 0, go: '#ready' },
      { id: 'ready', type: 'band', on: true, when: null, t: 'Ready to Eat', s: '', mode: 'pick', cat: '', count: 8, items: [{n:"Grilled Chicken Lemon & Herb",q:"1 pc",p:18.90,i:M("Chicken")},{n:"Spiced Chickpea Salad",q:"200 g",p:4.90,i:M("Chickpeas")},{n:"Masala Peanuts",q:"1 pkt",p:8.00,i:M("Peanuts")},{n:"Fresh Garlic Paste",q:"300 g",p:8.25,i:M("Garlic")},{n:"Garlic Bread Loaf",q:"1 pc",p:6.50,i:M("Bread")}] }
    ]
  });

  const str = (v, max) => String(v == null ? '' : v).replace(/[<>"`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  const img = v => (v = pix(v), typeof v === 'string' && v.length < 200000 && /^(https:\/\/[^\s"'<>()\\]+|\/[^\s"'<>()\\]*|img\/[^\s"'<>()\\]+|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/.test(v) ? v : '');
  const num = (v, lo, hi) => { v = Math.round(+v * 100) / 100; return isFinite(v) && v >= lo && v <= hi ? v : null; };
  const int = (v, lo, hi, dflt) => Number.isInteger(+v) && +v >= lo && +v <= hi ? +v : dflt;
  const yes = (v, dflt) => typeof v === 'boolean' ? v : dflt;
  const idOk = v => typeof v === 'string' && /^[a-z0-9]{1,16}$/.test(v);
  const go = v => v === '' || v === '/flyer/' || (typeof v === 'string' && /^#[a-zA-Z0-9-]{1,30}$/.test(v)) ? v : '';
  const item = x => {
    if (!x || typeof x !== 'object') return null;
    const n = str(x.n, 50), i = img(x.i), p = num(x.p, 0.01, 99999);
    if (!n || !i || p == null) return null;
    const o = num(x.o, 0, 99999);
    return Object.assign({ n, q: str(x.q, 16), p, i, photo: x.photo ? 1 : 0 }, o && o > p ? { o } : {});
  };
  const items = (a, dflt, max = 24) => Array.isArray(a) ? a.map(item).filter(Boolean).slice(0, max) : dflt;
  const pics = (a, dflt, max) => Array.isArray(a) ? a.map(x => x && { n: str(x.n, 18), img: img(x.img) }).filter(x => x && x.n && x.img).slice(0, max) : dflt;
  const banner = (b, i) => b && typeof b === 'object' ? { id: str(b.id, 12) || 'b' + i, t: str(b.t, 28), s: str(b.s, 40), img: img(b.img), pal: int(b.pal, 0, PAL.length - 1, 0), go: go(b.go), on: yes(b.on, true) } : null;
  const when = w => { if (!w || typeof w !== 'object') return null; const f = int(w.from, 0, 23, -1), t = int(w.to, 1, 24, -1); return f < 0 || t < 0 || f === t ? null : { from: f, to: t }; };

  function block(b, dflt) {
    const type = dflt ? dflt.type : TYPES.includes(b.type) ? b.type : null;
    if (!type) return null;
    const o = Object.assign({}, dflt || {}), x = { id: o.id || b.id, type, on: yes(b.on, true), when: when(b.when) };
    if (type === 'band' || type === 'flash') {
      Object.assign(x, { mode: MODES.includes(b.mode) ? b.mode : 'pick', cat: str(b.cat, 30), count: int(b.count, 3, 12, type === 'flash' ? 6 : 8), items: items(b.items, o.items || []) });
      if (type === 'band') { x.t = str(b.t, 30) || o.t || 'New band'; x.s = str(b.s == null ? o.s : b.s, 40); }
      else x.ends = num(b.ends, 0, 9e15) || 0;
    } else if (type === 'slider') x.items = Array.isArray(b.items) ? b.items.slice(0, 8).map(banner).filter(y => y && y.t && y.img) : (o.items || []);
    else if (type === 'tiles') { x.t = str(b.t, 30) || o.t || 'Shop by need'; x.items = pics(b.items, o.items || [], 16); }
    else { x.t = str(b.t, 28) || o.t || 'New card'; x.p = str(b.p, 70); x.btn = str(b.btn, 18); x.img = img(b.img) || o.img || ''; x.pal = int(b.pal, 0, PROMO.length - 1, 0); x.go = go(b.go); }
    return x;
  }

  /* first version (one fixed page) -> blocks */
  function migrate(s) {
    const d = DEF(), b = id => d.blocks.find(x => x.id === id);
    if (s.hero) d.hero = s.hero;
    if (Array.isArray(s.banners)) b('banners').items = s.banners;
    if (s.flash) Object.assign(b('flash'), s.flash);
    if (s.sec) Object.keys(s.sec).forEach(k => { if (b(k)) Object.assign(b(k), s.sec[k]); });
    return d;
  }

  function clean(s) {
    const d = DEF();
    if (!s || typeof s !== 'object') s = DEF();   /* run the defaults through too, so saved and unsaved compare alike */
    if (s.v !== 2) s = migrate(s);
    d.look = LOOKS[s.look] ? s.look : 'quick';
    const a = s.ann || {}; d.ann = { on: yes(a.on, false), t: str(a.t, 60) || d.ann.t, pal: int(a.pal, 0, ANN.length - 1, 0) };
    d.eta = str(s.eta, 16) || d.eta;
    const h = s.hero || {}; d.hero = { big: str(h.big, 8) || d.hero.big, tag: str(h.tag, 18), line: str(h.line, 60) };
    if (Array.isArray(s.cats)) {
      const seen = new Set(), c = [];
      s.cats.forEach(x => { if (x && Number.isInteger(x.k) && CAT0[x.k] && !seen.has(x.k)) { seen.add(x.k); c.push({ k: x.k, n: str(x.n, 16) || CAT0[x.k], on: x.k === 0 ? true : yes(x.on, true) }); } });
      CAT0.forEach((n, k) => { if (!seen.has(k)) c.push({ k, n, on: true }); });
      d.cats = c;
    }
    const t = s.tiles || {}; d.tiles = { on: yes(t.on, true), under: int(t.under, 1, 999, 12), items: pics(t.items, d.tiles.items, 12) };
    const q = s.search || {}; d.search = { hints: pics(q.hints, d.search.hints, 10), trend: pics(q.trend, d.search.trend, 12) };
    if (Array.isArray(s.blocks)) {
      const seen = new Set(), out = [];
      s.blocks.slice(0, 30).forEach(b => {
        if (!b || typeof b !== 'object' || !idOk(b.id) || seen.has(b.id)) return;
        const x = block(b, BUILT[b.id] ? d.blocks.find(y => y.id === b.id) : null);
        if (x) { seen.add(x.id); out.push(x); }
      });
      d.blocks.forEach(b => { if (!seen.has(b.id)) out.push(b); });   /* a built-in block can be hidden, never lost */
      d.blocks = out;
    }
    return d;
  }

  const rd = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const wr = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const copy = h => JSON.parse(JSON.stringify(h));
  const due = () => { const sc = rd(K.sched); return sc && +sc.at <= Date.now() && sc.data ? sc : null; };
  const live = () => { const sc = due(); return clean(sc ? sc.data : rd(K.live)); };
  const draft = () => { const x = rd(K.draft); return x ? clean(x) : live(); };

  const subs = [];
  let bc; try { bc = new BroadcastChannel('quick-home'); bc.onmessage = e => subs.forEach(f => f(e.data)); } catch (e) { }
  if (!bc) addEventListener('storage', e => { if (Object.values(K).includes(e.key)) subs.forEach(f => f(e.key === K.draft ? 'draft' : 'live')); });
  const post = kind => { try { bc && bc.postMessage(kind); } catch (e) { } };

  function addHist(data, note) {
    const hs = (rd(K.hist) || []).filter(x => x && x.data);
    hs.unshift({ at: Date.now(), note: str(note, 40), data });
    for (let n = Math.min(hs.length, 8); n > 0; n--) if (wr(K.hist, hs.slice(0, n))) return;
  }

  window.QuickHome = {
    K, M, PAL, PROMO, ANN, LOOKS, PICS, CAT0, ANCHOR, BUILT, MODES, defaults: DEF, clean,
    get: live, draft,
    saveDraft(h, silent) { const ok = wr(K.draft, clean(copy(h))); if (!silent) post('draft'); return ok; },
    hasDraft: () => !!rd(K.draft),
    discard() { wr(K.draft, null); post('draft'); },
    publish(h, note) { const c = clean(copy(h)); if (!wr(K.live, c)) return false; wr(K.draft, null); wr(K.sched, null); addHist(c, note || 'Published'); post('live'); return true; },
    schedule(h, at) { const ok = wr(K.sched, { at: +at, data: clean(copy(h)) }); post('live'); return ok; },
    sched: () => { const sc = rd(K.sched); return sc && sc.data ? { at: +sc.at, data: clean(sc.data) } : null; },
    cancelSched() { wr(K.sched, null); post('live'); },
    /* a scheduled version whose time has come becomes the published one (the admin calls this when it opens) */
    promote() { const sc = due(); if (sc) this.publish(sc.data, 'Went live on schedule'); return !!sc; },
    history: () => (rd(K.hist) || []).filter(x => x && x.data).map(x => ({ at: +x.at, note: str(x.note, 40), data: clean(x.data) })),
    edited: () => !!(rd(K.live) || rd(K.draft) || rd(K.sched)),
    reset() { Object.values(K).forEach(k => wr(k, null)); post('live'); post('draft'); },
    onChange: f => subs.push(f),
    flashLive: b => !!b && b.on && b.items.length > 0 && (!b.ends || b.ends > Date.now()),
    /* is a block meant to show at this hour (0-23)? */
    inTime: (b, hr = new Date().getHours()) => !b.when || (b.when.from < b.when.to ? hr >= b.when.from && hr < b.when.to : hr >= b.when.from || hr < b.when.to)
  };
})();
