/* The order page the bot's link opens, inside the chat app's own browser sheet.
   Search, category chips, a list that loads more as you scroll (built for 2,000 products), cart, address, COD. */
(function () {
  const W = window.WA, C = window.WACAT, esc = window.WAChat.esc;
  const PAGE = 24;
  const IMGFALL = "this.onerror=null;this.replaceWith(Object.assign(document.createElement('span'),{className:'ph',textContent:this.alt.slice(0,1)}))";

  function mount(sheet, onDone, opts) {
    opts = opts || {};
    const FREE = opts.mode === 'free';
    let cart = {}, view = 'list', cat = 'All', q = '', shown = PAGE, err = '', trackId = null, lastDone = null;
    const extra = {};   /* flyer items: key 'f:<id>' -> { name, price, img } */
    const item = k => String(k).startsWith('f:') ? extra[k] : (p => p && !p.off && { name: (p.name + ' ' + (p.size || '')).trim(), price: p.price })(W.product(k));
    const form = { area: '', bld: '', flat: '', note: '', pin: false, name: '', phone: '' };
    /* free option: the page remembers the customer on this phone (the real build keeps it in the phone's browser storage) */
    const remember = () => { const p = FREE && W.S.free.profile; if (p) ['name', 'phone', 'area', 'bld', 'flat'].forEach(k => { if (!form[k]) form[k] = p[k] || '' }) };
    sheet.innerHTML =
      '<div class="br"><button type="button" class="x" aria-label="Close">' +
      '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>' +
      '<span><b>Quick Supermarket</b><small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" fill="none" stroke="currentColor" stroke-width="2"/></svg>quick-site-one.vercel.app/order</small></span></div>' +
      '<div class="pg"></div>';
    const pg = sheet.querySelector('.pg');
    sheet.querySelector('.x').onclick = () => close();

    const count = () => Object.values(cart).reduce((a, b) => a + b, 0);
    const lines = () => Object.entries(cart).filter(([k, n]) => n > 0 && item(k)).map(([k, qty]) => { const it = item(k); return { id: k, name: it.name, price: it.price, qty } });
    const sub = () => lines().reduce((a, l) => a + (l.price || 0) * l.qty, 0);
    const ST = () => W.S.settings;
    const fee = () => sub() >= ST().freeOver ? 0 : ST().fee;
    /* search understands the same words as the chatbot (samak = fish, tomatos = tomatoes), best matches first */
    const list = () => {
      let all = W.products();
      if (q) { const r = window.WABrain ? window.WABrain.search(q).list : []; all = r.length ? r : all.filter(p => (p.name + ' ' + p.cat).toLowerCase().includes(q)) }
      return all.filter(p => cat === 'All' || p.cat === cat);
    };

    function step(id, d) { cart[id] = Math.max(0, (cart[id] || 0) + d); if (!cart[id]) delete cart[id]; paintCards(); paintBar() }
    function stepper(p) {
      const n = cart[p.id] || 0;
      return n ? '<span class="stp"><button type="button" data-dec="' + esc(p.id) + '" aria-label="Remove one">−</button><b>' + n + '</b><button type="button" data-inc="' + esc(p.id) + '" aria-label="Add one">+</button></span>'
        : '<button type="button" class="add" data-inc="' + esc(p.id) + '">Add</button>';
    }
    function card(p) {
      if (p.off) return '<div class="pc off"><span class="im" style="background:' + p.bg + '"><img loading="lazy" src="' + esc(p.img) + '" alt="' + esc(p.name) + '" onerror="' + IMGFALL + '"></span><span class="pn">' + esc(p.name) + '</span><span class="sz">' + esc(p.size) + '</span><span class="pr"><b>' + W.aed(p.price).replace('AED ', 'AED&nbsp;') + '</b><span class="soldout">Out of stock</span></span></div>';
      return '<div class="pc" data-id="' + esc(p.id) + '"><span class="im" style="background:' + p.bg + '"><img loading="lazy" src="' + esc(p.img) + '" alt="' + esc(p.name) + '" onerror="' + IMGFALL + '"></span>' +
        '<span class="pn">' + esc(p.name) + '</span><span class="sz">' + esc(p.size) + '</span><span class="pr"><b>' + W.aed(p.price).replace('AED ', 'AED&nbsp;') + '</b><span class="slot">' + stepper(p) + '</span></span></div>';
    }
    function paintCards() { pg.querySelectorAll('.pc[data-id]').forEach(el => { el.querySelector('.slot').innerHTML = stepper({ id: el.dataset.id }) }) }
    function flyCard(k) {
      const it = extra[k];
      return '<div class="pc fy" data-id="' + esc(k) + '"><span class="im" style="background:#FFF1BF"><img src="' + esc(it.img || '/img/logo.jpg') + '" alt="' + esc(it.name) + '" onerror="' + IMGFALL + '"></span>' +
        '<span class="pn">' + esc(it.name) + '</span><span class="sz">Weekly flyer</span><span class="pr"><b>' + (it.price == null ? 'Price in store' : W.aed(it.price).replace('AED ', 'AED&nbsp;')) + '</b><span class="slot">' + stepper({ id: k }) + '</span></span></div>';
    }
    function paintBar() {
      const bar = pg.querySelector('.cbar'); if (!bar) return;
      const n = count();
      bar.hidden = !n;
      bar.innerHTML = '<span><b>' + n + ' item' + (n === 1 ? '' : 's') + '</b><small>' + W.aed(sub()) + (fee() ? ' · ' + W.aed(fee()) + ' delivery' : ' · free delivery') + '</small></span><span>View cart</span>';
    }

    function againCard() {
      const L = W.S.free.last, its = L.items.map(i => ({ p: W.product(i.id), qty: i.qty })).filter(x => x.p);
      if (!its.length) return '';
      const tot = its.reduce((a, x) => a + (x.p.off ? 0 : x.p.price * x.qty), 0);
      return '<div class="again"><span><b>Your last order · #' + esc(L.id) + '</b><small>' + its.map(x => x.qty + ' × ' + esc(x.p.name)).join(', ') + '</small></span><button type="button" class="go2" data-again>Order again · ' + W.aed(tot) + '</button></div>';
    }
    function drawList(keepScroll) {
      const items = list(), top = pg.scrollTop;
      pg.innerHTML =
        '<div class="hd"><div class="srch"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16 16l4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
        '<input type="search" placeholder="Search 2,000+ products" value="' + esc(q) + '" aria-label="Search products"></div>' +
        '<div class="cats">' + ['All'].concat([...new Set(W.products().map(p => p.cat))]).map(c => '<button type="button" class="' + (c === cat ? 'on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('') + '</div></div>' +
        '<div class="note">Cash on delivery · Free delivery over ' + W.aed(ST().freeOver) + (ST().minOrder ? ' · Minimum order ' + W.aed(ST().minOrder) : '') + '</div>' +
        (FREE && W.S.free.last && cat === 'All' && !q ? againCard() : '') +
        (Object.keys(extra).length && cat === 'All' && !q ? '<h3 class="fyh">From the weekly flyer</h3><div class="grid">' + Object.keys(extra).map(flyCard).join('') + '</div><h3 class="fyh">All products</h3>' : '') +
        (items.length ? '<div class="grid">' + items.slice(0, shown).map(card).join('') + '</div>' : '<p class="none">Nothing matches "' + esc(q) + '". Try another word.</p>') +
        (items.length > shown ? '<div class="more" aria-hidden="true">Loading more…</div>' : '') +
        '<button type="button" class="cbar" hidden></button>';
      paintBar();
      if (keepScroll) pg.scrollTop = top;
      const s = pg.querySelector('input[type=search]');
      s.addEventListener('input', () => { q = s.value.trim().toLowerCase(); shown = PAGE; drawList(); const n = pg.querySelector('input[type=search]'); n.focus(); n.setSelectionRange(n.value.length, n.value.length) });
      const more = pg.querySelector('.more');
      if (more) new IntersectionObserver((es, ob) => { if (es[0].isIntersecting) { ob.disconnect(); shown += PAGE; drawList(true) } }, { root: pg, rootMargin: '200px' }).observe(more);
    }

    function drawCart() {
      const ls = lines(), areas = Object.keys(W.S.areas).sort();
      const st = form.area ? W.store(W.S.areas[form.area]) : null;
      pg.innerHTML =
        '<div class="sec"><button type="button" class="back" data-view="list">← Add more items</button><h2>Your cart</h2>' +
        ls.map(l => '<div class="cl"><span><b>' + esc(l.name) + '</b><small>' + (l.price == null ? 'Price in store' : W.aed(l.price)) + '</small></span><span class="stp"><button type="button" data-dec="' + esc(l.id) + '" aria-label="Remove one">−</button><b>' + l.qty + '</b><button type="button" data-inc="' + esc(l.id) + '" aria-label="Add one">+</button></span></div>').join('') +
        '<div class="sum"><span>Items</span><span>' + W.aed(sub()) + '</span><span>Delivery</span><span>' + (fee() ? W.aed(fee()) : 'Free') + '</span><b>Total</b><b>' + W.aed(sub() + fee()) + '</b></div></div>' +
        '<div class="sec"><h2>Deliver to</h2>' +
        (FREE ? '<label>Your name<input name="name" value="' + esc(form.name) + '" placeholder="e.g. Ahmed" maxlength="40" autocomplete="name"></label>' +
          '<label>WhatsApp number<input name="phone" value="' + esc(form.phone) + '" placeholder="e.g. 055 987 6543" maxlength="20" inputmode="tel" autocomplete="tel"></label>' +
          (W.S.free.profile ? '<p class="from">Saved on this phone from your last order.</p>' : '<p class="from">Saved on this phone, so next time you only pick and order.</p>')
          : '<div class="who"><b>' + esc(W.CUSTOMER.name) + '</b><small>' + esc(W.CUSTOMER.phone) + ' · from your chat, no sign up needed</small></div>') +
        '<label>Area<select name="area"><option value="">Choose your area</option>' + areas.map(a => '<option' + (a === form.area ? ' selected' : '') + '>' + esc(a) + '</option>').join('') + '</select></label>' +
        (st ? '<p class="from">Delivered from <b>' + esc(st.full) + '</b>, about ' + ST().eta + ' min</p>' : '') +
        '<label>Building or villa<input name="bld" value="' + esc(form.bld) + '" placeholder="e.g. Al Safa Tower" maxlength="60"></label>' +
        '<label>Flat or floor<input name="flat" value="' + esc(form.flat) + '" placeholder="e.g. 1203" maxlength="20"></label>' +
        '<label>Note for the rider<input name="note" value="' + esc(form.note) + '" placeholder="Optional, e.g. call on arrival" maxlength="80"></label>' +
        '<button type="button" class="pin' + (form.pin ? ' on' : '') + '" data-pin>' + (form.pin ? 'Location pinned · rider gets a map link' : 'Share my location (optional)') + '</button></div>' +
        '<div class="sec"><h2>Payment</h2><div class="pay"><span class="rd" aria-hidden="true"></span><span><b>Cash on delivery</b><small>Pay the rider when your order arrives</small></span></div></div>' +
        (err ? '<p class="err" role="alert">' + esc(err) + '</p>' : '') +
        '<div class="place"><button type="button" class="go" data-place>Place order · ' + W.aed(sub() + fee()) + '</button></div>';
      pg.querySelectorAll('input,select').forEach(i => i.addEventListener(i.tagName === 'SELECT' ? 'change' : 'input', () => { form[i.name] = i.value; if (i.name === 'area') { err = ''; const t = pg.scrollTop; drawCart(); pg.scrollTop = t } }));
    }

    function drawDone(o) {
      if (FREE) {
        lastDone = o.id;
        pg.innerHTML = '<div class="done free"><span class="ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
          '<h2>Order #' + esc(o.id) + ' placed</h2><p>' + W.aed(o.total) + ', cash on delivery · from ' + esc(W.store(o.store).full) + ', about ' + W.S.settings.eta + ' min</p>' +
          '<div class="dbox"><b>The store already has your order.</b><small>Send it on WhatsApp too, so you have it in your chat.</small></div>' +
          '<button type="button" class="go" data-sendwa>Send order on WhatsApp</button>' +
          '<button type="button" class="go2" data-track="' + esc(o.id) + '">Track your order</button>' +
          '<div class="hs"><b>Add Quick to your home screen</b><small>Browser menu, then Add to home screen. Next time you order in one tap.</small></div></div>';
        return;
      }
      pg.innerHTML = '<div class="done"><span class="ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
        '<h2>Order #' + esc(o.id) + ' placed</h2><p>Taking you back to the chat for your confirmation…</p></div>';
      setTimeout(close, 1500);
    }

    const TSTEPS = [['new', 'Order received', 'Printed at the store'], ['packing', 'Packing', 'Your items are being packed'], ['out', 'On the way', 'Keep the cash ready'], ['delivered', 'Delivered', 'Thank you for shopping with Quick']];
    function drawTrack() {
      const o = W.order(trackId); if (!o) { pg.innerHTML = '<p class="none">Order not found.</p>'; return }
      const at = TSTEPS.findIndex(t => t[0] === o.status), when = k => { const l = o.log.find(x => k === 'new' ? /^Placed/.test(x.text) : k === 'packing' ? /^Packing/.test(x.text) : k === 'out' ? /^Out for/.test(x.text) : /^Delivered/.test(x.text)); return l ? new Date(l.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '' };
      pg.innerHTML = '<div class="sec trk"><button type="button" class="back" data-view="list">← Shop</button><h2>Order #' + esc(o.id) + '</h2><p class="from">' + W.aed(o.total) + ', cash on delivery · ' + esc(W.addr(o)) + '</p>' +
        (o.status === 'cancelled' ? '<p class="err">This order was cancelled by the store.</p>' :
          '<ol class="tl">' + TSTEPS.map((t, i) => '<li class="' + (i < at ? 'ok' : i === at ? 'now' : '') + '"><i></i><span><b>' + t[1] + '</b><small>' + (i <= at ? (when(t[0]) ? when(t[0]) + ' · ' : '') + t[2] : '') + '</small></span></li>').join('') + '</ol>') +
        '<p class="mu2">This page updates by itself. No need to wait for a message.</p>' +
        '<div class="itl">' + o.items.map(i => '<p>' + i.qty + ' × ' + esc(i.name) + '</p>').join('') + '</div></div>';
    }
    W.on(() => { if (view === 'track' && sheet.classList.contains('on')) { const t = pg.scrollTop; drawTrack(); pg.scrollTop = t } });

    function draw() { err && view !== 'cart' && (err = ''); if (view === 'list') drawList(); else if (view === 'cart') { remember(); drawCart() } else if (view === 'track') drawTrack(); pg.scrollTop = 0 }

    pg.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.inc != null) { step(t.dataset.inc, 1); if (view === 'cart') { const s = pg.scrollTop; drawCart(); pg.scrollTop = s } }
      else if (t.dataset.dec != null) { step(t.dataset.dec, -1); if (view === 'cart') { if (!count()) { view = 'list'; draw() } else { const s = pg.scrollTop; drawCart(); pg.scrollTop = s } } }
      else if (t.dataset.cat) { cat = t.dataset.cat; shown = PAGE; drawList() }
      else if (t.classList.contains('cbar')) { view = 'cart'; draw() }
      else if (t.dataset.view) { view = t.dataset.view; draw() }
      else if (t.dataset.track) { trackId = t.dataset.track; view = 'track'; draw() }
      else if (t.hasAttribute('data-sendwa')) { const o = W.order(lastDone); close(); if (o && opts.onSendOrder) setTimeout(() => opts.onSendOrder(W.orderText(o)), 350) }
      else if (t.hasAttribute('data-again')) { W.S.free.last.items.forEach(i => { const p = W.product(i.id); if (p && !p.off) cart[i.id] = (cart[i.id] || 0) + i.qty }); view = 'cart'; draw() }
      else if (t.hasAttribute('data-pin')) { form.pin = !form.pin; const s = pg.scrollTop; drawCart(); pg.scrollTop = s }
      else if (t.hasAttribute('data-place')) {
        if (sub() < ST().minOrder) err = 'The minimum order is ' + W.aed(ST().minOrder) + '. Add ' + W.aed(ST().minOrder - sub()) + ' more.';
        else if (FREE && !form.name.trim()) err = 'Add your name.';
        else if (FREE && !/^\+?[\d\s-]{9,16}$/.test(form.phone.trim())) err = 'Add your WhatsApp number so the store can reach you.';
        else if (!form.area) err = 'Choose your area so we can send it from the nearest store.';
        else if (!form.bld.trim()) err = 'Add your building or villa so the rider can find you.';
        else err = '';
        if (err) { drawCart(); pg.scrollTop = pg.scrollHeight; return }
        t.disabled = true; t.textContent = 'Placing order…';
        setTimeout(() => {
          const o = W.placeOrder({ mode: FREE ? 'free' : 'paid', name: form.name.trim(), phone: form.phone.trim(), area: form.area, bld: form.bld.trim(), flat: form.flat.trim(), note: form.note.trim(), pin: form.pin, items: lines() });
          if (!o) { err = 'Something went wrong. Please try again.'; drawCart(); return }
          cart = {}; form.note = ''; form.pin = false; if (!FREE) form.bld = form.flat = ''; view = 'done'; drawDone(o);
        }, 700);
      }
    });

    function open(link) {
      const f = link && link.flyer;
      if (f && f.id != null) { const k = 'f:' + f.id; if (!extra[k]) extra[k] = { name: String(f.n || 'Flyer item').slice(0, 60), price: typeof f.p === 'number' ? f.p : null, img: /^\/flyer\/img\/[\w-]+\.webp$/.test(f.img || '') ? f.img : '' }; cart[k] = Math.max(1, cart[k] || 0) }
      /* items picked in the chat move into the cart */
      if (!FREE) Object.entries(W.takeCart()).forEach(([k, n]) => { if (item(k)) cart[k] = (cart[k] || 0) + n });
      if (link && link.track) { trackId = link.track; view = 'track'; draw(); sheet.classList.add('on'); sheet.setAttribute('aria-hidden', 'false'); return }
      view = link && link.cart && count() && !link.q ? 'cart' : 'list'; cat = 'All'; q = link && link.q ? String(link.q).toLowerCase().slice(0, 40) : ''; shown = PAGE; draw();
      sheet.classList.add('on'); sheet.setAttribute('aria-hidden', 'false');
    }
    function close() { sheet.classList.remove('on'); sheet.setAttribute('aria-hidden', 'true'); onDone && onDone() }
    return { open, close };
  }
  window.WAShop = { mount };
})();
