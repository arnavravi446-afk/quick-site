/* The chatbot's understanding. No AI service and no server: word matching that knows
   - the words customers really use here (English, Arabic, Hindi/Urdu, Malayalam, Tagalog), e.g. samak / meen / machli = fish
   - spelling slips (tomatos, chiken, bannana)
   - quantities: "2 kg tomatoes and 1 milk"
   - the usual questions: delivery fee, hours, minimum order, payment, where is my order
   The order page's search uses the same matching, so "samak" finds fish there too. */
(function () {
  const W = window.WA;

  /* word -> what it means. A meaning is a category (cat:) or plain search words. */
  const SYN = {
    fish: 'cat:Fish', samak: 'cat:Fish', samaka: 'cat:Fish', meen: 'cat:Fish', machli: 'cat:Fish', machhi: 'cat:Fish', isda: 'cat:Fish', seafood: 'cat:Fish', 'sea food': 'cat:Fish',
    prawn: 'prawns', prawns: 'prawns', shrimp: 'prawns', rubyan: 'prawns', rubian: 'prawns', chemmeen: 'prawns', chemmen: 'prawns', jhinga: 'prawns', hipon: 'prawns',
    hamour: 'hammour', hammour: 'hammour', salmon: 'salmon', tuna: 'tuna', choora: 'tuna', tilapia: 'tilapia', rohu: 'rohu', ruhu: 'rohu', kalanji: 'kalanji', manthal: 'manthal', mullan: 'mullan',
    meat: 'cat:Meat & chicken', lahm: 'cat:Meat & chicken', gosht: 'cat:Meat & chicken', erachi: 'cat:Meat & chicken', irachi: 'cat:Meat & chicken', karne: 'cat:Meat & chicken',
    chicken: 'chicken', dajaj: 'chicken', djaj: 'chicken', kozhi: 'chicken', murgi: 'chicken', murghi: 'chicken', manok: 'chicken',
    mutton: 'mutton lamb', lamb: 'lamb mutton', kharoof: 'lamb mutton', aadu: 'mutton', beef: 'beef', baqar: 'beef', mince: 'mince', keema: 'mince', kheema: 'mince',
    milk: 'milk', haleeb: 'milk', halib: 'milk', paal: 'milk', doodh: 'milk', gatas: 'milk', laban: 'yogurt labneh', yogurt: 'yogurt', yoghurt: 'yogurt', curd: 'yogurt', thayir: 'yogurt', dahi: 'yogurt', zabadi: 'yogurt',
    dairy: 'cat:Dairy & eggs', egg: 'eggs', eggs: 'eggs', bayd: 'eggs', baid: 'eggs', mutta: 'eggs', anda: 'eggs', itlog: 'eggs',
    cheese: 'cheddar mozzarella feta labneh', jibna: 'cheddar mozzarella feta', jubna: 'cheddar mozzarella feta', paneer: 'cheese', butter: 'butter', zibda: 'butter', makhan: 'butter', venna: 'butter', cream: 'cream', ghee: 'butter',
    veg: 'cat:Fruit & veg', vegetable: 'cat:Fruit & veg', vegetables: 'cat:Fruit & veg', khudar: 'cat:Fruit & veg', khudra: 'cat:Fruit & veg', sabzi: 'cat:Fruit & veg', sabji: 'cat:Fruit & veg', pachakkari: 'cat:Fruit & veg', gulay: 'cat:Fruit & veg',
    fruit: 'cat:Fruit & veg', fruits: 'cat:Fruit & veg', fawakih: 'cat:Fruit & veg', phal: 'cat:Fruit & veg', pazhangal: 'cat:Fruit & veg', prutas: 'cat:Fruit & veg',
    tomato: 'tomatoes', tamatim: 'tomatoes', banadora: 'tomatoes', thakkali: 'tomatoes', tamatar: 'tomatoes', kamatis: 'tomatoes',
    potato: 'potatoes', batata: 'potatoes', aloo: 'potatoes', alu: 'potatoes', urulakizhangu: 'potatoes', patatas: 'potatoes',
    onion: 'onion', basal: 'onion', ulli: 'onion', savala: 'onion', pyaz: 'onion', pyaaz: 'onion', sibuyas: 'onion',
    garlic: 'garlic', thoom: 'garlic', thum: 'garlic', veluthulli: 'garlic', lehsun: 'garlic', bawang: 'garlic',
    ginger: 'ginger', zanjabil: 'ginger', inji: 'ginger', adrak: 'ginger', luya: 'ginger',
    lemon: 'lemons', laimoon: 'lemons', limon: 'lemons', naranga: 'lemons', nimbu: 'lemons', lime: 'limes',
    banana: 'bananas', mouz: 'bananas', moz: 'bananas', pazham: 'bananas', kela: 'bananas', saging: 'bananas',
    orange: 'oranges', burtuqal: 'oranges', mango: 'mango', manga: 'mango', aam: 'mango', strawberry: 'strawberries', avocado: 'avocado',
    carrot: 'carrots', jazar: 'carrots', gajar: 'carrots', cucumber: 'cucumber', khiyar: 'cucumber', kheera: 'cucumber', vellarikka: 'cucumber',
    spinach: 'spinach', palak: 'spinach', sabanekh: 'spinach', chilli: 'chilli', chili: 'chilli', mulaku: 'chilli', mirchi: 'chilli', filfil: 'chilli pepper',
    coriander: 'coriander', kuzbara: 'coriander', dhaniya: 'coriander', malli: 'coriander', mint: 'mint', naana: 'mint', pudina: 'mint',
    rice: 'rice basmati', ruz: 'rice', aruz: 'rice', ari: 'rice', chawal: 'rice', kanin: 'rice', bigas: 'rice', basmati: 'basmati',
    flour: 'flour', taheen: 'flour', atta: 'flour', maida: 'flour', sugar: 'sugar', sukkar: 'sugar', cheeni: 'sugar', panchasara: 'sugar', asukal: 'sugar',
    oil: 'oil', zait: 'oil', zeit: 'oil', enna: 'oil', tel: 'oil', mantika: 'oil', salt: 'salt', milh: 'salt', uppu: 'salt', namak: 'salt', asin: 'salt',
    dal: 'lentils', daal: 'lentils', parippu: 'lentils', adas: 'lentils', lentil: 'lentils', chana: 'chickpeas', hummus: 'chickpeas', kadala: 'chickpeas',
    pasta: 'spaghetti', spaghetti: 'spaghetti', macaroni: 'spaghetti', oats: 'oats',
    bread: 'bread', khubz: 'bread', khubus: 'bread', kuboos: 'bread', roti: 'bread', tinapay: 'bread', croissant: 'croissants',
    spice: 'cat:Spices', spices: 'cat:Spices', masala: 'cat:Spices', bahar: 'cat:Spices', jeera: 'cumin', kammun: 'cumin', haldi: 'turmeric', manjal: 'turmeric', kurkum: 'turmeric',
    elaichi: 'cardamom', hail: 'cardamom', elakka: 'cardamom', dalchini: 'cinnamon', qirfa: 'cinnamon', pepper: 'pepper', kurumulaku: 'pepper', saffron: 'saffron', zafaran: 'saffron', kesar: 'saffron',
    water: 'water', maa: 'water', moya: 'water', pani: 'water', vellam: 'water', tubig: 'water',
    coffee: 'coffee', qahwa: 'coffee', kahwa: 'coffee', kape: 'coffee', tea: 'tea', chai: 'tea', shai: 'tea', chaya: 'tea',
    dates: 'dates', tamr: 'dates', tamar: 'dates', khajoor: 'dates', eethapazham: 'dates', nuts: 'nuts cashew', cashew: 'cashew', kaju: 'cashew', almond: 'nuts', badam: 'nuts',
    chocolate: 'chocolate', choco: 'chocolate', honey: 'honey', asal: 'honey', shahad: 'honey',
    snacks: 'cat:Snacks & drinks', drinks: 'cat:Snacks & drinks', juice: 'cat:Snacks & drinks', bakery: 'cat:Bakery'
  };
  /* where a plain word usually belongs: "milk" means fresh milk before coconut milk */
  const HOME = { milk: 'Dairy & eggs', yogurt: 'Dairy & eggs', butter: 'Dairy & eggs', cream: 'Dairy & eggs', egg: 'Dairy & eggs', tomato: 'Fruit & veg', potato: 'Fruit & veg', onion: 'Fruit & veg', garlic: 'Fruit & veg', chicken: 'Meat & chicken', lamb: 'Meat & chicken', mutton: 'Meat & chicken', beef: 'Meat & chicken', bread: 'Bakery', rice: 'Rice & oils', oil: 'Rice & oils', flour: 'Rice & oils', sugar: 'Rice & oils', water: 'Snacks & drinks', pepper: 'Spices', salt: 'Spices' };
  const STOP = new Set('i im want need would like to please pls plz send get give me some a an the of and with for my also can you have do any some kilo kg g gm gram grams l ltr litre liter pcs pc piece pieces packet packets pack x bottle bottles dozen half quarter one two three four five six seven eight nine ten fresh want order buy show anything need hi hello please wanted is are there thanks thank'.split(' '));
  const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, half: 0.5, quarter: 0.25, dozen: 12, wahid: 1, ithnain: 2, thalatha: 3, ek: 1, onnu: 1, randu: 2, moonnu: 3, isa: 1, dalawa: 2, tatlo: 3 };

  const norm = t => String(t || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9؀-ۿ\s.]/g, ' ').replace(/\s+/g, ' ').trim();
  const stem = w => w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + 'y' : w.length > 4 && /oes$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w;
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  /* every word the catalog knows, for "did you mean" and spelling slips */
  function vocab() {
    const v = new Set(Object.keys(SYN));
    W.products().forEach(p => norm(p.name + ' ' + p.cat).split(' ').forEach(w => { if (w.length > 2) v.add(stem(w)) }));
    return [...v];
  }
  function fix(w) {
    if (SYN[w] || SYN[stem(w)] || w.length < 4) return w;
    let best = null, bd = 9;
    vocab().forEach(v => { const d = lev(w, v); if (d < bd) { bd = d; best = v } });
    return bd <= (w.length > 6 ? 2 : 1) ? best : w;
  }

  /* what a piece of text is about: categories and search words */
  function meaning(text) {
    const words = norm(text).split(' ').filter(w => w && !STOP.has(w) && !/^\d/.test(w));
    const cats = new Set(), terms = new Set(), raw = [];
    for (let i = 0; i < words.length; i++) {
      const two = words[i] + ' ' + (words[i + 1] || '');
      let w = SYN[two] ? two : fix(words[i]); if (SYN[two]) i++;
      raw.push(w);
      const m = SYN[w] || SYN[stem(w)];
      if (m && m.startsWith('cat:')) cats.add(m.slice(4));
      else (m || stem(w)).split(' ').forEach(t => terms.add(stem(t)));
    }
    return { cats: [...cats], terms: [...terms], raw };
  }
  /* products ranked: name hits first, then the asked-for category; out-of-stock last */
  function search(text, limit) {
    const m = meaning(text); if (!m.cats.length && !m.terms.length) return { m, list: [] };
    const scored = [];
    W.products().forEach(p => {
      const name = norm(p.name + ' ' + (p.size || '')).split(' ').map(stem), cat = p.cat;
      let s = 0;
      const bare = norm(p.name).split(' ').map(stem);
      m.terms.forEach(t => {
        if (name.includes(t)) s += 10; else if (name.some(n => n.startsWith(t) && t.length > 2)) s += 6; else if (norm(cat).includes(t) && t.length > 3) s += 3;
        if (bare.length === 1 && bare[0] === t) s += 4;           /* "Tomatoes" before "Chopped tomatoes" */
        if (HOME[t] && HOME[t] === cat && name.includes(t)) s += 4;
      });
      if (m.cats.includes(cat)) s += 5;
      if (s > 0) scored.push({ p, s: s - (p.off ? 20 : 0) });
    });
    scored.sort((a, b) => b.s - a.s || a.p.price - b.p.price);
    return { m, list: scored.map(x => x.p).slice(0, limit || 200) };
  }

  /* "2 kg tomatoes, 1 milk and 3 bread" -> lines */
  function lines(text) {
    /* split on commas, new lines, "and"/"with"/"+", and before a new number ("2 kg tomatoes 1 milk") */
    const parts = String(text || '').toLowerCase().replace(/[&+]/g, ' and ').split(/[,;\n]+/).map(norm)
      .flatMap(x => x.split(/\s+(?:and|with|plus|w|&|\+)\s+/))
      .flatMap(x => x.split(/\s+(?=\d+(?:\.\d+)?\s*(?:kg|kilo|kilos|g|gm|gram|grams|l|ltr|litre|liter|ml|x)?\s+[a-z\u0600-\u06ff])/))
      .map(x => x.trim()).filter(Boolean);
    const out = [];
    parts.forEach(part => {
      let q = 1, amt = null;
      /* "2 kg" or "500g" is an amount, "3 bread" is a count */
      const u = part.match(/(\d+(?:\.\d+)?)\s*(kg|kilo|kilos|g|gm|gram|grams|l|ltr|litre|liter|ml)\b/);
      const n = part.match(/(\d+(?:\.\d+)?)/);
      if (u) amt = toBase(parseFloat(u[1]), u[2]); else if (n) q = parseFloat(n[1]);
      if (/\bdozen\b/.test(part)) { amt = { v: 12 * (n ? parseFloat(n[1]) : 1), u: 'pcs' }; q = 1 }
      Object.keys(NUM).forEach(k => { if (k !== 'dozen' && new RegExp('\\b' + k + '\\b').test(part)) { const v = NUM[k] * (/\bdozen\b/.test(part) && k !== 'dozen' ? 12 : 1); if (!amt && /\b(kg|kilo|kilos)\b/.test(part)) amt = toBase(v, 'kg'); else q = v } });
      const r = search(part.replace(/\d+(\.\d+)?\s*(kg|kilo|kilos|g|gm|gram|grams|l|ltr|litre|liter|ml)?\b/g, ' '), 3);
      if (!r.list.length) { if (r.m.raw.length) out.push({ miss: r.m.raw.join(' ') }); return }
      const top = r.list[0];
      /* a whole category ("fish") is a browse, not one item */
      const generic = r.m.cats.length && !r.m.terms.length;
      if (amt) { const per = sizeOf(top.size); q = per && per.u === amt.u ? Math.ceil(amt.v / per.v - 0.01) : 1 }
      out.push({ p: top, qty: Math.max(1, Math.round(q)), generic, part, m: r.m, alts: r.list });
    });
    return out;
  }

  function toBase(v, unit) { return /^(kg|kilo|kilos)$/.test(unit) ? { v: v * 1000, u: 'g' } : /^(g|gm|gram|grams)$/.test(unit) ? { v, u: 'g' } : /^(l|ltr|litre|liter)$/.test(unit) ? { v: v * 1000, u: 'ml' } : { v, u: 'ml' } }
  function sizeOf(size) { const m = norm(size).match(/^(\d+(?:\.\d+)?)\s*(kg|g|l|ml|pcs|pc)$/); return !m ? null : /^pc/.test(m[2]) ? { v: parseFloat(m[1]), u: 'pcs' } : toBase(parseFloat(m[1]), m[2]) }
  const has = (t, re) => re.test(t);
  /* the reply to one customer message */
  function reply(text) {
    const t = norm(text), st = W.S.settings;
    if (!t) return null;
    if (has(t, /^(hi|hello|hey|hii+|salam|assalam|salaam|marhaba|ahlan|namaste|hai|good (morning|evening|afternoon)|start|menu)\b/) && t.split(' ').length <= 4) return { kind: 'welcome' };
    if (has(t, /\b(where|status|track|when will|how long|late|not (come|arrived|received)|kab|evide)\b/) && has(t, /\b(order|delivery|it|my)\b/)) return { kind: 'status' };
    if (has(t, /\b(delivery (fee|charge|cost)|charges?|how much.*deliver|free delivery)\b/)) return { kind: 'text', text: 'Delivery is ' + W.aed(st.fee) + ', and free on orders over ' + W.aed(st.freeOver) + '. We deliver in about ' + st.eta + ' minutes.' };
    if (has(t, /\b(open|close|closing|timing|hours|time)\b/) && !has(t, /\bkg\b/)) return { kind: 'text', text: 'We are open ' + st.hours + ', every day.' };
    if (has(t, /\b(minimum|min order)\b/)) return { kind: 'text', text: st.minOrder ? 'The minimum order is ' + W.aed(st.minOrder) + '.' : 'There is no minimum order.' };
    if (has(t, /\b(card|pay|payment|cash|apple pay|online)\b/)) return { kind: 'text', text: 'Payment is cash on delivery for now. Please keep the amount ready for our delivery staff.' };
    if (has(t, /\b(thanks|thank you|shukran|ok|okay|done|great)\b/) && t.split(' ').length <= 3) return { kind: 'text', text: 'You are welcome. Send what you need any time, or tap Order now.' };
    const ls = lines(text), found = ls.filter(l => l.p), miss = ls.filter(l => l.miss);
    if (!found.length) {
      const guess = miss.length ? suggestFor(miss[0].miss) : [];
      return { kind: 'none', miss: miss.map(l => l.miss).join(', ') || text.slice(0, 40), guess };
    }
    /* one thing asked, or a category: show everything related, best match first */
    if (found.length === 1 && (found[0].generic || found[0].alts.length > 1 && !/\d|\b(one|two|three|half|dozen)\b/.test(t))) {
      const l = found[0], all = search(l.part).list;
      return { kind: 'browse', label: l.m.cats[0] || l.m.raw.join(' '), q: l.m.raw.join(' '), list: all.slice(0, 10), total: all.length, miss: miss.map(m => m.miss) };
    }
    return { kind: 'items', lines: found.map(l => ({ id: l.p.id, qty: l.qty, alts: l.alts.slice(1, 4).map(a => a.id) })), miss: miss.map(m => m.miss) };
  }
  function suggestFor(w) {
    const v = vocab().map(x => [x, lev(norm(w), x)]).filter(x => x[1] <= 2).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]);
    return v;
  }
  window.WABrain = { reply, search, meaning, lines, norm };
})();
