/* Slim store admin for WhatsApp orders: Orders, Stores and areas, Riders. */
(function () {
  const W = window.WA, esc = window.WAChat.esc;
  const ST = { new: ['Waiting for rider', 'wait'], accepted: ['Rider accepted', 'acc'], picked: ['On the way', 'way'], delivered: ['Delivered', 'ok'], cancelled: ['Cancelled', 'off'] };
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const ago = t => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? s + 's ago' : Math.round(s / 60) + ' min ago' };

  function mount(el) {
    let tab = 'orders', filt = 'all', openId = null;
    el.innerHTML =
      '<aside class="nav"><div class="lg"><img src="/img/logo.jpg" alt=""><span><b>Quick</b><small>WhatsApp orders</small></span></div>' +
      '<button type="button" data-tab="orders">Orders<i class="ct"></i></button><button type="button" data-tab="areas">Stores and areas</button><button type="button" data-tab="riders">Riders</button>' +
      '<p class="nf">Every order from the WhatsApp link lands here, goes to the right store by area, and its riders get it on WhatsApp.</p></aside>' +
      '<section class="main"></section>';
    const main = el.querySelector('.main');

    function orders() {
      const S = W.S, all = S.orders, list = all.filter(o => filt === 'all' || o.store === filt);
      const k = s => all.filter(o => o.status === s).length;
      const cash = all.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total, 0);
      let h = '<div class="top"><h1>Orders</h1><span class="live"><i></i>Live</span></div>' +
        '<div class="kpis"><div><small>Today</small><b>' + all.length + '</b></div><div class="' + (k('new') ? 'hot' : '') + '"><small>Waiting for rider</small><b>' + k('new') + '</b></div><div><small>Out for delivery</small><b>' + (k('accepted') + k('picked')) + '</b></div><div><small>Delivered</small><b>' + k('delivered') + '</b></div><div><small>Cash collected</small><b>' + W.aed(cash) + '</b></div></div>';
      if (S.mgr.length) h += '<div class="alerts">' + S.mgr.slice(0, 3).map(a => '<p><b>Manager alert</b>' + esc(a.text) + '<small>' + ago(a.at) + '</small></p>').join('') + '</div>';
      h += '<div class="fl">' + [['all', 'All stores']].concat(W.STORES.map(s => [s.id, s.name])).map(([id, n]) => '<button type="button" data-f="' + id + '" class="' + (filt === id ? 'on' : '') + '">' + esc(n) + '</button>').join('') + '</div>';
      if (!list.length) return h + '<div class="emp"><b>No orders yet</b><p>On the customer phone, send Hi, tap Order now and place an order. It shows up here straight away.</p></div>';
      h += '<div class="tbl"><div class="tr th"><span>Order</span><span>Customer</span><span>Area → store</span><span>Items</span><span>Total</span><span>Rider</span><span>Status</span></div>';
      list.forEach(o => {
        const st = ST[o.status], r = W.rider(o.rider), sto = W.store(o.store);
        h += '<button type="button" class="tr' + (openId === o.id ? ' open' : '') + '" data-o="' + o.id + '"><span><b>#' + o.id + '</b><small>' + hm(o.at) + '</small></span><span>' + esc(o.cust) + '<small>' + esc(o.phone) + '</small></span><span>' + esc(o.area) + '<small>' + esc(sto.name) + '</small></span><span>' + o.items.reduce((a, i) => a + i.qty, 0) + '</span><span>' + W.aed(o.total) + '<small>COD</small></span><span>' + (r ? esc(r.name) : '<em>—</em>') + '</span><span><i class="pill ' + st[1] + '">' + st[0] + '</i>' + (o.alerted && o.status === 'new' ? '<small class="warn">Manager alerted</small>' : '') + '</span></button>';
        if (openId === o.id) h += detail(o);
      });
      return h + '</div>';
    }
    function detail(o) {
      const riders = W.S.riders.filter(r => r.store === o.store);
      return '<div class="det"><div><h3>Items</h3>' + o.items.map(i => '<p>' + i.qty + ' × ' + esc(i.name) + '<span>' + W.aed(i.price * i.qty) + '</span></p>').join('') +
        '<p class="tt">Delivery<span>' + (o.fee ? 'AED 5.00' : 'Free') + '</span></p><p class="tt"><b>Total, cash</b><span><b>' + W.aed(o.total) + '</b></span></p></div>' +
        '<div><h3>Deliver to</h3><p>' + esc(W.addr(o)) + (o.pin ? ' · location pinned' : '') + '</p>' + (o.note ? '<p class="mu">Note: ' + esc(o.note) + '</p>' : '') +
        '<h3>Timeline</h3><ol>' + o.log.map(l => '<li><small>' + hm(l.at) + '</small>' + esc(l.text) + '</li>').join('') + '</ol></div>' +
        '<div><h3>Actions</h3>' + (o.status === 'new' ? '<label>Give to a rider<select data-assign="' + o.id + '"><option value="">Choose rider</option>' + riders.map(r => '<option value="' + r.id + '">' + esc(r.name) + (r.on ? '' : ' (off duty)') + '</option>').join('') + '</select></label>' : '') +
        (o.status !== 'delivered' && o.status !== 'cancelled' ? '<button type="button" class="cx" data-cancel="' + o.id + '">Cancel order</button>' : '<p class="mu">Nothing to do.</p>') + '</div></div>';
    }
    function areas() {
      const S = W.S, names = Object.keys(S.areas).sort();
      return '<div class="top"><h1>Stores and areas</h1></div><p class="lead">Each area belongs to one store. The customer picks their area at checkout and the order goes to that store\'s riders.</p>' +
        '<div class="stores">' + W.STORES.map(s => { const a = names.filter(n => S.areas[n] === s.id), on = S.riders.filter(r => r.store === s.id && r.on).length; return '<div class="sc"><b>' + esc(s.full) + '</b><small>Manager ' + esc(s.mgr) + ' · ' + on + ' rider' + (on === 1 ? '' : 's') + ' on duty</small><p>' + a.map(esc).join(', ') + '</p></div>' }).join('') + '</div>' +
        '<div class="tbl ar"><div class="tr th"><span>Area</span><span>Delivered from</span></div>' + names.map(n => '<div class="tr"><span>' + esc(n) + '</span><span><select data-area="' + esc(n) + '">' + W.STORES.map(s => '<option value="' + s.id + '"' + (S.areas[n] === s.id ? ' selected' : '') + '>' + esc(s.full) + '</option>').join('') + '</select></span></div>').join('') + '</div>';
    }
    function riders() {
      const S = W.S;
      return '<div class="top"><h1>Riders</h1></div><p class="lead">Riders are store staff. They send <b>start</b> to the order number on WhatsApp when their shift begins and <b>stop</b> when it ends. You can switch them here too.</p>' +
        '<div class="tbl rd"><div class="tr th"><span>Rider</span><span>Store</span><span>WhatsApp</span><span>Delivered today</span><span>Duty</span></div>' +
        S.riders.map(r => '<div class="tr"><span><b>' + esc(r.name) + '</b>' + (r.demo ? '<small>on the stage phone</small>' : '') + '</span><span>' + esc(W.store(r.store).name) + '</span><span>' + esc(r.phone) + '</span><span>' + r.done + '</span><span><button type="button" class="sw' + (r.on ? ' on' : '') + '" data-duty="' + r.id + '" aria-pressed="' + r.on + '"><i></i>' + (r.on ? 'On duty' : 'Off') + '</button></span></div>').join('') + '</div>';
    }

    let sig = '';
    function draw(force) {
      const S = W.S, s = tab + filt + openId + JSON.stringify([S.orders.map(o => [o.status, o.rider, o.log.length, o.alerted]), S.areas, S.riders.map(r => [r.on, r.done]), S.mgr.length]);
      el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
      const w = S.orders.filter(o => o.status === 'new').length, ct = el.querySelector('.ct'); ct.textContent = w || ''; ct.hidden = !w;
      if (s === sig && !force) return; sig = s;
      const top = main.scrollTop;
      main.innerHTML = tab === 'orders' ? orders() : tab === 'areas' ? areas() : riders();
      main.scrollTop = top;
    }
    el.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.tab) { tab = t.dataset.tab; main.scrollTop = 0; draw(true) }
      else if (t.dataset.f) { filt = t.dataset.f; draw(true) }
      else if (t.dataset.o) { openId = openId === t.dataset.o ? null : t.dataset.o; draw(true) }
      else if (t.dataset.cancel) { if (confirm('Cancel order #' + t.dataset.cancel + '? The customer gets a WhatsApp message.')) W.cancel(t.dataset.cancel) }
      else if (t.dataset.duty) W.toggleRider(t.dataset.duty);
    });
    el.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.assign && t.value) W.assign(t.dataset.assign, t.value);
      if (t.dataset.area) W.setArea(t.dataset.area, t.value);
    });
    W.on(() => draw()); draw(true);
    setInterval(() => { if (tab === 'orders' && W.S.mgr.length) draw(true) }, 15000);
  }
  window.WAOps = { mount };
})();
