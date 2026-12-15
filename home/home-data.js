/* The app's home screen: the top banner, the sliding banners, the flash sale and the product bands.
   The admin's "App home screen" page saves changes here and the app redraws as soon as they change.
   There is no server yet, so changes live in this browser (the live demo shares it between the admin and the phone).
   Everything read back is cleaned first, so a bad or old value can never break the app. */
(function () {
  const KEY = 'quick.home.v1';
  const M = n => `https://www.themealdb.com/images/ingredients/${encodeURIComponent(n)}-Medium.png`;
  /* banner colours: background, text */
  const PAL = [['#FFE9A8', '#5C4000'], ['#CDEBFA', '#0B4F78'], ['#FFD8C2', '#7A2806'], ['#D7F0DC', '#0E5A2A'], ['#F3DDF5', '#5B1E66'], ['#FFE0E3', '#7D1426']];
  const LINKS = [['', 'Nothing, it only shows'], ['#flashsec', 'The flash sale'], ['#crazy', 'Crazy Deals'], ['#fish', 'Freshness Everyday'], ['#dairy', 'Chilled and Dairy'], ['#ready', 'Ready to Eat']];
  const DEF = () => ({
    hero: { big: '12.12', tag: 'FRESH DEALS', line: 'Up to 60% off pantry, dairy and the daily catch' },
    banners: [
      { id: 'b1', t: 'Butter Week', s: '4 – 10 Dec · extra 20% off', img: M('Butter'), pal: 0, go: '', on: true },
      { id: 'b2', t: 'Weekend Fish Market', s: 'Fri – Sun · fresh from the port', img: M('Tuna'), pal: 1, go: '', on: true },
      { id: 'b3', t: 'Winter Fruit Fest', s: 'Up to 35% off fruit', img: M('Mango'), pal: 2, go: '', on: true }
    ],
    flash: { on: true, ends: 0, items: [{n:"Fresh Salmon Fillet",q:"500 g",p:34.95,o:58.00,i:M("Salmon")},{n:"Whole Fresh Chicken",q:"1 kg",p:13.50,o:19.75,i:M("Chicken")},{n:"Jumbo Prawns",q:"500 g",p:29.90,o:45.00,i:M("Prawns")},{n:"Farm Eggs",q:"30 pcs",p:17.95,o:24.00,i:M("Eggs")},{n:"Alphonso Mango",q:"1 kg",p:15.50,o:22.00,i:M("Mango")},{n:"Fresh Lemons",q:"1 kg",p:5.95,o:8.50,i:M("Lemon")}] },
    sec: {
      fish: { on: true, t: 'Freshness Everyday', s: 'Priced per kg · cleaned free', items: [{n:"Ruhu Fish",q:"1 kg",p:18.95,i:"img/ruhu.jpg",photo:1},{n:"CD Mullan Fish",q:"1 kg",p:17.95,i:"img/mullan.jpg",photo:1},{n:"Yellow Fin Tuna",q:"1 kg",p:25.50,i:"img/tuna.jpg",photo:1},{n:"Kalanji Fish",q:"1 kg",p:29.95,i:"img/kalanji.jpg",photo:1},{n:"Manthal Fish",q:"1 kg",p:12.95,i:"img/manthal.jpg",photo:1},{n:"Tilapia Fish",q:"1 kg",p:11.95,i:"img/tilapia.jpg",photo:1}] },
      crazy: { on: true, t: 'Crazy Deals', items: [{n:"Basmati Rice",q:"5 kg",p:32.95,o:49.00,i:M("Basmati Rice")},{n:"Sunflower Oil",q:"1.8 L",p:14.95,o:21.50,i:M("Sunflower Oil")},{n:"Dark Chocolate",q:"100 g",p:6.95,o:11.25,i:M("Dark Chocolate")},{n:"Extra Virgin Olive Oil",q:"500 ml",p:24.50,o:36.00,i:M("Olive Oil")},{n:"Roasted Peanuts",q:"400 g",p:7.25,o:10.50,i:M("Peanuts")},{n:"Kabuli Chickpeas",q:"1 kg",p:8.95,o:12.90,i:M("Chickpeas")}] },
      dairy: { on: true, t: 'Chilled & Dairy', s: 'Kept cold all the way to you', items: [{n:"Full Cream Fresh Milk",q:"2 L",p:11.90,o:13.50,i:M("Milk")},{n:"Natural Set Yogurt",q:"1 kg",p:6.50,o:7.95,i:M("Yogurt")},{n:"Salted Butter",q:"400 g",p:17.50,o:19.95,i:M("Butter")},{n:"Fresh Mozzarella",q:"200 g",p:11.20,o:14.95,i:M("Mozzarella")},{n:"Cream Cheese Spread",q:"300 g",p:13.25,i:M("Cream Cheese")},{n:"Cheddar Block",q:"400 g",p:18.90,o:23.00,i:M("Cheddar Cheese")}] },
      ready: { on: true, t: 'Ready to Eat', items: [{n:"Grilled Chicken Lemon & Herb",q:"1 pc",p:18.90,i:M("Chicken")},{n:"Spiced Chickpea Salad",q:"200 g",p:4.90,i:M("Chickpeas")},{n:"Masala Peanuts",q:"1 pkt",p:8.00,i:M("Peanuts")},{n:"Fresh Garlic Paste",q:"300 g",p:8.25,i:M("Garlic")},{n:"Garlic Bread Loaf",q:"1 pc",p:6.50,i:M("Bread")}] }
    }
  });

  const str = (v, max) => String(v == null ? '' : v).replace(/[<>"`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, max);
  const img = v => typeof v === 'string' && v.length < 200000 && /^(https:\/\/[^\s"'<>()\\]+|\/[^\s"'<>()\\]*|img\/[^\s"'<>()\\]+|data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/.test(v) ? v : '';
  const num = (v, lo, hi) => { v = Math.round(+v * 100) / 100; return isFinite(v) && v >= lo && v <= hi ? v : null; };
  const item = x => {
    if (!x || typeof x !== 'object') return null;
    const n = str(x.n, 50), i = img(x.i), p = num(x.p, 0.01, 99999);
    if (!n || !i || p == null) return null;
    const o = num(x.o, 0, 99999);
    return Object.assign({ n, q: str(x.q, 16), p, i, photo: x.photo ? 1 : 0 }, o && o > p ? { o } : {});
  };
  const items = (a, d) => Array.isArray(a) ? a.map(item).filter(Boolean).slice(0, 24) : d;
  const yes = (v, d) => typeof v === 'boolean' ? v : d;
  function clean(s, d) {
    const h = s.hero || {};
    d.hero = { big: str(h.big, 8) || d.hero.big, tag: str(h.tag, 18), line: str(h.line, 60) };
    if (Array.isArray(s.banners)) d.banners = s.banners.slice(0, 8).map((b, i) => b && typeof b === 'object' ? {
      id: str(b.id, 12) || 'b' + i, t: str(b.t, 28), s: str(b.s, 40), img: img(b.img),
      pal: Number.isInteger(b.pal) && PAL[b.pal] ? b.pal : 0, go: LINKS.some(l => l[0] === b.go) ? b.go : '', on: yes(b.on, true)
    } : null).filter(b => b && b.t && b.img);
    const f = s.flash || {};
    d.flash = { on: yes(f.on, true), ends: num(f.ends, 0, 9e15) || 0, items: items(f.items, d.flash.items) };
    Object.keys(d.sec).forEach(k => {
      const x = (s.sec || {})[k] || {}, o = d.sec[k];
      d.sec[k] = Object.assign({}, o, { on: yes(x.on, true), t: str(x.t, 30) || o.t, items: items(x.items, o.items) }, 's' in o ? { s: str(x.s == null ? o.s : x.s, 40) } : {});
    });
    return d;
  }
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } };
  const get = () => { const s = read(); return s && typeof s === 'object' ? clean(s, DEF()) : DEF(); };

  const subs = [];
  let bc; try { bc = new BroadcastChannel('quick-home'); bc.onmessage = () => { const h = get(); subs.forEach(f => f(h)); }; } catch (e) { }
  if (!bc) addEventListener('storage', e => { if (e.key === KEY) { const h = get(); subs.forEach(f => f(h)); } });
  const post = () => { try { bc && bc.postMessage('home'); } catch (e) { } };

  window.QuickHome = {
    KEY, PAL, LINKS, M, get, defaults: DEF,
    edited: () => !!read(),
    save(h) { try { localStorage.setItem(KEY, JSON.stringify(clean(JSON.parse(JSON.stringify(h)), DEF()))); } catch (e) { return false; } post(); return true; },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { } post(); },
    onChange: f => subs.push(f),
    /* the flash sale shows when it is on, has products, and has not ended */
    flashLive: h => h.flash.on && h.flash.items.length > 0 && (!h.flash.ends || h.flash.ends > Date.now())
  };
})();
