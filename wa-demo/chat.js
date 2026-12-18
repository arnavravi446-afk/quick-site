/* The customer's chat with the store. A plain messenger look (no WhatsApp marks): this is a pitch mock.
   Once the store has sent the order link, an Order now bar stays pinned under the header,
   so a long chat never needs scrolling back up to find it. */
(function () {
  const W = window.WA, esc = W.esc;
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const TICK = '<svg class="tk" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3 3 6-7M7 9l1 1 7-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2-7z" fill="currentColor"/></svg>';
  const BAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  /* WhatsApp text formatting: *bold* _italic_ ~strike~ `code`, "- " bullets, "1. " numbers, "> " quotes; links are tappable */
  function inline(x) {
    return x.replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s.,!?:;)]|$)/g, '$1<b>$2</b>')
      .replace(/(^|[\s(])_([^_\n]+?)_(?=[\s.,!?:;)]|$)/g, '$1<i>$2</i>')
      .replace(/(^|\s)~([^~\n]+?)~(?=[\s.,!?]|$)/g, '$1<s>$2</s>')
      .replace(/`([^`\n]+)`/g, '<code>$1</code>')
      .replace(/\b(quick-site-one\.vercel\.app\/[\w\/-]*)/g, '<a class="ul" data-url="$1">$1</a>');
  }
  function fmt(t) {
    return '<div class="tx">' + esc(t).split('\n').map(l => {
      if (!l.trim()) return '<div class="gp"></div>';
      let k;
      if ((k = l.match(/^[-•] (.*)/))) return '<div class="bl"><i>•</i><span>' + inline(k[1]) + '</span></div>';
      if ((k = l.match(/^(\d+)\. (.*)/))) return '<div class="bl"><i>' + k[1] + '.</i><span>' + inline(k[2]) + '</span></div>';
      if ((k = l.match(/^&gt; (.*)/))) return '<div class="qt">' + inline(k[1]) + '</div>';
      return '<div>' + inline(l) + '</div>';
    }).join('') + '</div>';
  }
  const IC = {
    url: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5h5v5M19 5l-8 8M17 14v5H5V7h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    reply: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 8L5 12l5 4M5 12h9a5 5 0 0 1 5 5v1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  const FIMG = ['/flyer/img/kasturi-rice.webp', '/flyer/img/king-cooking-oil.webp', '/flyer/img/frooto-mango.webp'];
  /* the picture a link preview or image header shows */
  function banner(kind) {
    const imgs = (kind === 'flyer' ? FIMG : W.products().filter(p => p.img).slice(0, 2).map(p => p.img));
    return '<div class="hb ' + kind + '"><span><b>' + (kind === 'flyer' ? esc((window.FLYER || {}).title || 'Weekly offers') : 'Groceries in ' + W.S.settings.eta + ' min') + '</b><small>' + (kind === 'flyer' ? 'Quick weekly flyer' : 'Quick Supermarket · Sharjah') + '</small></span>' + imgs.map(i => '<img src="' + esc(i) + '" alt="">').join('') + '</div>';
  }
  function bubble(m, free) {
    if (m.sys) return '<div class="sysn">' + esc(m.text) + '</div>';
    if (m.typing) return '<div class="msg bot typing" aria-label="typing"><i></i><i></i><i></i></div>';
    const me = m.from === 'me', L = m.link || null;
    /* buttons: a link becomes a call-to-action button (paid); reply buttons and the list button follow */
    const btns = [];
    if (!free && L) btns.push('<button class="cta" type="button" data-link="' + esc(m.id) + '">' + IC.url + (L.again ? 'Order again' : 'Order now') + '</button>');
    if (!free && m.track) btns.push('<button class="cta" type="button" data-track="' + esc(m.track) + '">' + IC.url + 'Track order</button>');
    if (m.list) btns.push('<button class="cta" type="button" data-list="' + esc(m.id) + '">' + LIST + esc(m.list.button) + '</button>');
    if (m.acts) m.acts.forEach((a, i) => { const dn = m.done && (a.a === 'addall' || a.a === 'rate'); btns.push('<button class="cta" type="button" data-act="' + esc(m.id) + '" data-i="' + i + '"' + (dn ? ' disabled' : '') + '>' + (a.a === 'shop' ? IC.url : IC.reply) + esc(a.a === 'addall' && m.done ? 'Added ✓' : a.label) + '</button>') });
    let h = '<div class="msg ' + (me ? 'me' : 'bot') + (btns.length || m.head && m.head.img || m.media || m.card || (free && L) ? ' wb' : '') + '">';
    if (m.head && m.head.img) h += banner('shop');
    if (m.media) h += '<button type="button" class="md" data-link="' + esc(m.id) + '" aria-label="Open the flyer">' + banner('flyer') + '</button>';
    else if (free && L) h += L.trackCard
      ? '<button type="button" class="pv" data-track="' + esc(L.trackCard) + '"><span class="pvi trk"><b>#' + esc(L.trackCard) + '</b><small>Live tracking</small></span><span class="pvt"><b>Order #' + esc(L.trackCard) + ' · Quick</b><small>See where your order is, live.</small><i>quick-site-one.vercel.app</i></span></button>'
      : '<button type="button" class="pv" data-link="' + esc(m.id) + '">' + banner('shop') + '<span class="pvt"><b>Quick Supermarket · Order online</b><small>2,000+ products. Cash on delivery across Sharjah.</small><i>quick-site-one.vercel.app</i></span></button>';
    if (m.auto || m.staff) h += '<span class="tag2">' + esc(m.auto ? 'Automatic · ' + m.auto : 'Sent by staff · ' + m.staff) + '</span>';
    if (m.head && m.head.t) h += '<b class="mh">' + esc(m.head.t) + '</b>';
    if (m.card) h += '<div class="oc"><span class="th3">' + m.card.imgs.map(i => '<img src="' + esc(i) + '" alt="">').join('') + '</span><span><b>Order #' + esc(m.card.id) + '</b><small>' + m.card.n + ' item' + (m.card.n === 1 ? '' : 's') + ' · ' + esc(m.card.total) + '</small></span></div>';
    h += fmt(m.text || '');
    if (m.foot) h += '<small class="ft2">' + esc(m.foot) + '</small>';
    h += '<span class="t">' + hm(m.at) + (me ? TICK : '') + '</span></div>';
    return h + (btns.length ? '<div class="btns">' + btns.join('') + '</div>' : '');
  }

  const LIST = '<svg class="li" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const EXAMPLES = ['Hi', 'I want fish', '2 kg tomatoes and 1 milk', 'samak', 'Where is my order?'];
  function mount(el, opts) {
    const TH = opts.thread || 'cust', thread = () => W.S.chats[TH] || [];
    el.innerHTML =
      '<header class="ch"><span class="av"><img src="/img/logo.jpg" alt=""></span><span class="nm"><b>' + esc(opts.title) + '</b><small>' + esc(opts.sub) + '</small></span>' + (opts.label ? '<span class="wlab" hidden></span>' : '') + (opts.admin ? '<a class="adm" href="/wa-demo/admin/" target="_blank" rel="noopener">Admin</a>' : '') + '</header>' +
      '<button type="button" class="pinbar" hidden>' + BAG + '<span><b>Order groceries</b><small>2,000+ products · cash on delivery</small></span><i>Order now</i></button>' +
      '<div class="log" role="log" aria-live="polite"></div>' +
      '<div class="chips"></div>' +
      '<div class="lsheet" hidden><div class="lpan" role="dialog" aria-modal="true" aria-label="Choose a product"><header><button type="button" class="x" data-lclose aria-label="Close">×</button><b></b></header><div class="lrows"></div><footer class="lfoot"><button type="button" class="ladd" data-ladd disabled>Pick products</button></footer></div></div>' +
      '<form class="comp"><button type="button" class="shopbtn" aria-label="Open the order page" hidden>' + BAG + '</button><input type="text" autocomplete="off" placeholder="Message" aria-label="Message"><button type="submit" aria-label="Send">' + SEND + '</button></form>';
    const sheet = el.querySelector('.lsheet'), rows = el.querySelector('.lrows');
    const log = el.querySelector('.log'), input = el.querySelector('input'), chips = el.querySelector('.chips'), pin = el.querySelector('.pinbar'), shop = el.querySelector('.shopbtn');
    let sig = '', flyer = null;
    const lastLink = () => thread().filter(m => m.link).pop();
    function draw() {
      const list = thread();
      const s = list.map(m => m.id).join(',');
      chips.innerHTML = list.length ? '' : (opts.chips || EXAMPLES).map(c => '<button type="button" data-chip="' + esc(c) + '">' + esc(c) + '</button>').join('');
      pin.hidden = shop.hidden = opts.thread ? !lastLink() : !list.some(m => m.from === 'bot' && !m.typing);
      if (opts.label) { const lb = el.querySelector('.wlab'), v = opts.label(); lb.hidden = !v; lb.textContent = v || '' }
      const s2 = s + list.map(m => m.done ? 1 : 0).join('');
      if (s2 === sig) return; sig = s2;
      log.innerHTML = list.length ? '<div class="day">Today</div>' + list.map(m => bubble(m, !!opts.thread)).join('') : '<div class="empty">' + esc(opts.empty) + '</div>';
      log.scrollTop = log.scrollHeight;
    }
    const send = t => { const f = flyer; flyer = null; opts.onSend(t, f) };
    /* a typed-in order keeps its line breaks: the one-line box shows it joined, the message goes out whole */
    let full = null, shownT = null;
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); let t = input.value.trim(); if (!t) return; if (full && t === shownT) t = full; full = shownT = null; input.value = ''; send(t) });
    input.addEventListener('input', () => { if (!input.value) flyer = null });
    chips.addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (b) send(b.dataset.chip) });
    const openLast = () => opts.onLink(lastLink() || { link: {} });
    pin.addEventListener('click', openLast); shop.addEventListener('click', openLast);
    log.addEventListener('click', e => {
      const u = e.target.closest('[data-url]');
      if (u) {
        const v = u.dataset.url, t = v.match(/\/t\/(Q\d+)/i);
        if (t) return opts.onTrack && opts.onTrack(t[1].toUpperCase());
        if (/\/flyer/.test(v)) return opts.onLink({ link: { flyerLink: true } });
        return openLast();
      }
      const l = e.target.closest('[data-link]');
      if (l) return opts.onLink(thread().find(x => x.id === l.dataset.link));
      const tr = e.target.closest('[data-track]');
      if (tr) return opts.onTrack && opts.onTrack(tr.dataset.track);
      const ls = e.target.closest('[data-list]');
      if (ls) {
        const m = thread().find(x => x.id === ls.dataset.list); if (!m) return;
        sheet.dataset.msg = m.id;
        sheet.querySelector('header b').textContent = m.list.title;
        picks = {}; drawRows(m);
        sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add('on'));
        return;
      }
      const a = e.target.closest('[data-act]');
      if (a && !a.disabled && !opts.thread) { const r = W.chatAction(a.dataset.act, +a.dataset.i); if (r && r.a === 'shop') opts.onLink({ link: { q: r.q || '', cart: true } }); if (r && r.a === 'flyer' && opts.onFlyer) opts.onFlyer() }
    });
    /* a WhatsApp Flow screen: pick as many products as you like, set each quantity, add them all at once */
    let picks = {};
    function drawRows(m) {
      m = m || thread().find(x => x.id === sheet.dataset.msg); if (!m) return;
      rows.innerHTML = m.list.rows.map(r => { const q = picks[r.id] || 0; return '<div class="lrow' + (r.off ? ' off' : '') + (q ? ' sel' : '') + '"><span><b>' + esc(r.title) + '</b><small>' + esc(r.desc) + '</small></span>' +
        (r.off ? '' : q ? '<span class="lstp"><button type="button" data-dec="' + esc(r.id) + '" aria-label="One less">−</button><b>' + q + '</b><button type="button" data-inc="' + esc(r.id) + '" aria-label="One more">+</button></span>' : '<button type="button" class="pl" data-inc="' + esc(r.id) + '" aria-label="Add ' + esc(r.title) + '">+</button>') + '</div>' }).join('');
      const ps = W.products(), n = Object.values(picks).reduce((a, q) => a + q, 0), t = Object.entries(picks).reduce((a, [id, q]) => a + ((ps.find(p => String(p.id) === id) || {}).price || 0) * q, 0);
      const b = sheet.querySelector('[data-ladd]'); b.disabled = !n; b.textContent = n ? 'Add ' + n + ' item' + (n === 1 ? '' : 's') + ' · ' + W.aed(t) : 'Pick products';
    }
    const closeSheet = () => { sheet.classList.remove('on'); setTimeout(() => { sheet.hidden = true }, 250) };
    sheet.addEventListener('click', e => {
      if (e.target === sheet || e.target.closest('[data-lclose]')) return closeSheet();
      const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
      if (inc) { picks[inc.dataset.inc] = (picks[inc.dataset.inc] || 0) + 1; return drawRows() }
      if (dec) { const k = dec.dataset.dec; picks[k] = (picks[k] || 0) - 1; if (picks[k] <= 0) delete picks[k]; return drawRows() }
      if (e.target.closest('[data-ladd]') && Object.keys(picks).length) { const p = Object.entries(picks); picks = {}; closeSheet(); W.chatPickMany(sheet.dataset.msg, p) }
    });
    W.on(draw); draw();
    /* the flyer opens the chat with a message typed and waiting, like a wa.me link does */
    return { draw, setDraft: (t, f) => { full = /\n/.test(t) ? t : null; shownT = t.replace(/\n+/g, ' · ').trim(); input.value = shownT; flyer = f || null; input.focus({ preventScroll: true }) } };
  }
  window.WAChat = { mount, esc, fmt };
})();
