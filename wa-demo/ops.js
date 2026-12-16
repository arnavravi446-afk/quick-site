/* Slim store admin for WhatsApp orders: Orders, Stores and areas, Printers.
   No riders in the system: the store packs and sends with its own staff and taps the next step here. */
(function () {
  const W = window.WA, esc = W.esc;
  const ST = { new: ['New, printed', 'wait'], packing: ['Packing', 'acc'], out: ['Out for delivery', 'way'], delivered: ['Delivered', 'ok'], cancelled: ['Cancelled', 'off'] };
  const NEXT = { new: 'Start packing', packing: 'Out for delivery', out: 'Mark delivered' };
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

  function mount(el) {
    let tab = 'orders', filt = 'all', openId = null;
    el.innerHTML =
      '<aside class="nav"><div class="lg"><img src="/img/logo.jpg" alt=""><span><b>Quick</b><small>WhatsApp orders</small></span></div>' +
      '<button type="button" data-tab="orders">Orders<i class="ct"></i></button><button type="button" data-tab="areas">Stores and areas</button><button type="button" data-tab="printers">Printers</button>' +
      '<p class="nf">Orders from the WhatsApp link land here, go to the store that covers the area, and print there by themselves.</p></aside>' +
      '<section class="main"></section>';
    const main = el.querySelector('.main');

    function orders() {
      const S = W.S, all = S.orders, list = all.filter(o => filt === 'all' || o.store === filt);
      const k = s => all.filter(o => o.status === s).length;
      const cash = all.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total, 0);
      let h = '<div class="top"><h1>Orders</h1><span class="live"><i></i>Live</span></div>' +
        '<div class="kpis"><div><small>Today</small><b>' + all.length + '</b></div><div class="' + (k('new') ? 'hot' : '') + '"><small>New, not packed</small><b>' + k('new') + '</b></div><div><small>Packing</small><b>' + k('packing') + '</b></div><div><small>Out for delivery</small><b>' + k('out') + '</b></div><div><small>Cash collected</small><b>' + W.aed(cash) + '</b></div></div>';
      h += '<div class="fl">' + [['all', 'All stores']].concat(W.STORES.map(s => [s.id, s.name])).map(([id, n]) => '<button type="button" data-f="' + id + '" class="' + (filt === id ? 'on' : '') + '">' + esc(n) + '</button>').join('') + '</div>';
      if (!list.length) return h + '<div class="emp"><b>No orders yet</b><p>On the customer phone, send Hi, tap Order now and place an order. It shows up here and prints at the store straight away.</p></div>';
      h += '<div class="tbl"><div class="tr th"><span>Order</span><span>Customer</span><span>Area → store</span><span>Items</span><span>Total</span><span>Status</span><span>Next step</span></div>';
      list.forEach(o => {
        const st = ST[o.status], sto = W.store(o.store);
        h += '<div class="tr row' + (openId === o.id ? ' open' : '') + '" data-o="' + o.id + '"><span><b>#' + o.id + '</b><small>' + hm(o.at) + (o.prints ? ' · printed' : ' · <em class="warn">not printed</em>') + '</small></span><span>' + esc(o.cust) + '<small>' + esc(o.phone) + '</small></span><span>' + esc(o.area) + '<small>' + esc(sto.name) + '</small></span><span>' + W.qty(o) + '</span><span>' + W.aed(o.total) + '<small>COD</small></span><span><i class="pill ' + st[1] + '">' + st[0] + '</i></span><span>' + (NEXT[o.status] ? '<button type="button" class="nx" data-next="' + o.id + '">' + NEXT[o.status] + '</button>' : '<em>—</em>') + '</span></div>';
        if (openId === o.id) h += detail(o);
      });
      return h + '</div>';
    }
    function detail(o) {
      return '<div class="det"><div><h3>Items</h3>' + o.items.map(i => '<p>' + i.qty + ' × ' + esc(i.name) + '<span>' + (i.price == null ? 'in store' : W.aed(i.price * i.qty)) + '</span></p>').join('') +
        '<p class="tt">Delivery<span>' + (o.fee ? 'AED 5.00' : 'Free') + '</span></p><p class="tt"><b>Total, cash</b><span><b>' + W.aed(o.total) + '</b></span></p></div>' +
        '<div><h3>Deliver to</h3><p>' + esc(W.addr(o)) + (o.pin ? ' · location pinned' : '') + '</p>' + (o.note ? '<p class="mu">Note: ' + esc(o.note) + '</p>' : '') +
        '<h3>Timeline</h3><ol>' + o.log.map(l => '<li><small>' + hm(l.at) + '</small>' + esc(l.text) + '</li>').join('') + '</ol></div>' +
        '<div><h3>Actions</h3><button type="button" class="sec2" data-reprint="' + o.id + '">Print again</button>' +
        (o.status !== 'delivered' && o.status !== 'cancelled' ? '<button type="button" class="cx" data-cancel="' + o.id + '">Cancel order</button>' : '') +
        '<p class="mu">Each step sends the customer a WhatsApp message.</p></div></div>';
    }
    function areas() {
      const S = W.S, names = Object.keys(S.areas).sort();
      return '<div class="top"><h1>Stores and areas</h1></div><p class="lead">Each area belongs to one store. The customer picks their area at checkout, and the order goes to that store and prints on its printer.</p>' +
        '<div class="stores">' + W.STORES.map(s => { const a = names.filter(n => S.areas[n] === s.id); return '<div class="sc"><b>' + esc(s.full) + '</b><small>' + a.length + ' areas · ' + S.orders.filter(o => o.store === s.id).length + ' orders today</small><p>' + a.map(esc).join(', ') + '</p></div>' }).join('') + '</div>' +
        '<div class="tbl ar"><div class="tr th"><span>Area</span><span>Delivered from</span></div>' + names.map(n => '<div class="tr"><span>' + esc(n) + '</span><span><select data-area="' + esc(n) + '">' + W.STORES.map(s => '<option value="' + s.id + '"' + (S.areas[n] === s.id ? ' selected' : '') + '>' + esc(s.full) + '</option>').join('') + '</select></span></div>').join('') + '</div>';
    }
    function printers() {
      const S = W.S;
      return '<div class="top"><h1>Printers</h1></div><p class="lead">Each store has a thermal receipt printer at the counter. With auto print on, a new order prints the moment it is placed: no one has to watch the screen.</p>' +
        '<div class="tbl pr2"><div class="tr th"><span>Store</span><span>Printer</span><span>Status</span><span>Auto print</span><span></span></div>' +
        W.STORES.map(s => { const p = S.printers[s.id]; return '<div class="tr"><span><b>' + esc(s.full) + '</b></span><span>' + esc(s.printer) + '<small>80 mm roll</small></span><span><button type="button" class="sw' + (p.on ? ' on' : '') + '" data-pon="' + s.id + '" aria-pressed="' + p.on + '"><i></i>' + (p.on ? 'Connected' : 'Offline') + '</button></span><span><button type="button" class="sw' + (p.auto ? ' on' : '') + '" data-pauto="' + s.id + '" aria-pressed="' + p.auto + '"><i></i>' + (p.auto ? 'On' : 'Off') + '</button></span><span><button type="button" class="sec2" data-test="' + s.id + '">Test print</button></span></div>' }).join('') + '</div>' +
        '<div class="how"><b>How it connects</b><p>The store keeps this admin open on its counter PC or tablet, with the receipt printer set as the default printer. New orders print straight away, with no print window.</p></div>';
    }

    let sig = '';
    function draw(force) {
      const S = W.S, s = tab + filt + openId + JSON.stringify([S.orders.map(o => [o.status, o.prints, o.log.length]), S.areas, S.printers]);
      el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
      const w = S.orders.filter(o => o.status === 'new').length, ct = el.querySelector('.ct'); ct.textContent = w || ''; ct.hidden = !w;
      if (s === sig && !force) return; sig = s;
      const top = main.scrollTop;
      main.innerHTML = tab === 'orders' ? orders() : tab === 'areas' ? areas() : printers();
      main.scrollTop = top;
    }
    el.addEventListener('click', e => {
      const t = e.target.closest('button,[data-o]'); if (!t) return;
      if (t.dataset.tab) { tab = t.dataset.tab; main.scrollTop = 0; draw(true) }
      else if (t.dataset.f) { filt = t.dataset.f; draw(true) }
      else if (t.dataset.next) W.advance(t.dataset.next);
      else if (t.dataset.reprint) W.print(t.dataset.reprint, false);
      else if (t.dataset.cancel) { if (confirm('Cancel order #' + t.dataset.cancel + '? The customer gets a WhatsApp message.')) W.cancel(t.dataset.cancel) }
      else if (t.dataset.pon) W.setPrinter(t.dataset.pon, 'on', !W.S.printers[t.dataset.pon].on);
      else if (t.dataset.pauto) W.setPrinter(t.dataset.pauto, 'auto', !W.S.printers[t.dataset.pauto].auto);
      else if (t.dataset.test) window.dispatchEvent(new CustomEvent('wa-test-print', { detail: t.dataset.test }));
      else if (t.dataset.o) { openId = openId === t.dataset.o ? null : t.dataset.o; draw(true) }
    });
    el.addEventListener('change', e => { const t = e.target; if (t.dataset.area) W.setArea(t.dataset.area, t.value) });
    W.on(() => draw()); draw(true);
  }
  window.WAOps = { mount };
})();
