/* Store admin for WhatsApp ordering. Only what this setup needs:
   Orders (with printing), Products, Weekly flyer, Customers, Stores and areas, Printers, Settings.
   Riders are not in the system: the store packs and sends with its own staff and taps the next step here. */
(function () {
  const W = window.WA, esc = W.esc;
  const ST = { new: ['New, printed', 'wait'], packing: ['Packing', 'acc'], out: ['Out for delivery', 'way'], delivered: ['Delivered', 'ok'], cancelled: ['Cancelled', 'off'] };
  const NEXT = { new: 'Start packing', packing: 'Out for delivery', out: 'Mark delivered' };
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const dt = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ', ' + hm(t);
  /* [id, name, short name for the compact top bar, group] */
  const PAGES = [['orders', 'Orders', 'Orders', 'Today'], ['chats', 'Chats', 'Chats', 'Today'], ['sales', 'Daily sales', 'Sales', 'Today'],
    ['products', 'Products', 'Products', 'Shop'], ['flyer', 'Weekly flyer', 'Flyer', 'Shop'], ['customers', 'Customers', 'Customers', 'Shop'],
    ['areas', 'Stores and areas', 'Areas', 'Setup'], ['printers', 'Printers', 'Printers', 'Setup'], ['settings', 'Settings', 'Settings', 'Setup']];
  /* free option: what the store still has to send by hand for this order, as a one-click button */
  function waNext(o) {
    if (o.mode !== 'free' || o.status === 'cancelled') return null;
    const s = o.sent || {};
    if (!s.confirm) return ['confirm', 'Confirm on WhatsApp'];
    if (o.status === 'out' && !s.ontheway) return ['ontheway', 'Send "On the way"'];
    if (o.status === 'delivered' && !s.delivered) return ['delivered', 'Send thank you'];
    return null;
  }
  const modeTag = o => '<i class="mtag ' + (o.mode === 'free' ? 'fr' : 'pd') + '">' + (o.mode === 'free' ? 'Free' : 'Paid') + '</i>';
  const MSG_LABEL = { welcome: 'Reply to Hi (with the Order now link)', confirm: 'Added under the order confirmation', packing: 'Packing started', out: 'Out for delivery', delivered: 'Delivered', cancelled: 'Order cancelled' };
  const PP = 40;

  function mount(el, opt) {
    opt = opt || {};
    let tab = (location.hash.slice(1) && PAGES.some(p => p[0] === location.hash.slice(1)) && opt.hash) ? location.hash.slice(1) : 'orders';
    let filt = 'all', sfilt = 'open', openId = null, pq = '', pcat = 'All', pshow = PP, note = '';
    el.innerHTML =
      '<aside class="nav"><div class="lg"><img src="/img/logo.jpg" alt=""><span><b>Quick</b><small>WhatsApp orders</small></span></div>' +
      PAGES.map(([k, n, sh, g], i) => (i === 0 || PAGES[i - 1][3] !== g ? '<h4 class="ng">' + g + '</h4>' : '') +
        '<button type="button" data-tab="' + k + '"><span class="ln">' + n + '</span><span class="sh">' + sh + '</span>' + (k === 'chats' ? '<i class="ft">Free</i>' : '') + (k === 'orders' ? '<i class="ct"></i>' : '') + '</button>').join('') +
      '</aside>' +
      '<section class="main"></section>';
    const main = el.querySelector('.main');

    /* ---------- orders ---------- */
    function orders() {
      const S = W.S, all = S.orders;
      const open = o => o.status !== 'delivered' && o.status !== 'cancelled';
      const list = all.filter(o => (filt === 'all' || o.store === filt) && (sfilt === 'all' || (sfilt === 'open' ? open(o) : !open(o))));
      const k = s => all.filter(o => o.status === s).length;
      const cash = all.filter(o => o.status === 'delivered').reduce((a, o) => a + o.total, 0);
      let h = '<div class="top"><h1>Orders</h1><span class="live"><i></i>Live</span></div>' +
        '<div class="kpis"><div><small>Today</small><b>' + all.length + '</b></div><div class="' + (k('new') ? 'hot' : '') + '"><small>New, not packed</small><b>' + k('new') + '</b></div><div><small>Packing</small><b>' + k('packing') + '</b></div><div><small>Out for delivery</small><b>' + k('out') + '</b></div><div><small>Cash collected</small><b>' + W.aed(cash) + '</b></div></div>';
      h += '<div class="fl">' + [['open', 'To do'], ['done', 'Done'], ['all', 'All']].map(([id, n]) => '<button type="button" data-sf="' + id + '" class="' + (sfilt === id ? 'on' : '') + '">' + n + '</button>').join('') + '<span class="sp"></span>' +
        '<select class="sel2" data-fs aria-label="Store">' + [['all', 'All stores']].concat(W.STORES.map(s => [s.id, s.name])).map(([id, n]) => '<option value="' + id + '"' + (filt === id ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></div>';
      if (!list.length) return h + '<div class="emp"><b>' + (all.length ? 'Nothing here' : 'No orders yet') + '</b><p>' + (all.length ? 'Try another filter.' : 'When a customer places an order from the WhatsApp link it shows up here and prints at the store straight away.') + '</p></div>';
      h += '<div class="tbl ord"><div class="tr th"><span>Order</span><span>Customer</span><span>Area → store</span><span>Items</span><span>Total</span><span>Status</span><span>Next step</span></div>';
      list.forEach(o => {
        const st = ST[o.status], sto = W.store(o.store);
        h += '<div class="tr row' + (openId === o.id ? ' open' : '') + '" data-o="' + o.id + '"><span><b>#' + o.id + '</b><small>' + hm(o.at) + (o.prints ? ' · printed' : ' · <em class="warn">not printed</em>') + '</small></span><span>' + esc(o.cust) + modeTag(o) + '<small>' + esc(o.phone) + '</small></span><span>' + esc(o.area) + '<small>' + esc(sto.name) + '</small></span><span>' + W.qty(o) + '</span><span>' + W.aed(o.total) + '<small>Cash</small></span><span><i class="pill ' + st[1] + '">' + st[0] + '</i></span><span class="nxs">' + (NEXT[o.status] ? '<button type="button" class="nx" data-next="' + o.id + '">' + NEXT[o.status] + '</button>' : '') + (waNext(o) ? '<button type="button" class="wa1" data-wa="' + waNext(o)[0] + '" data-wo="' + o.id + '">' + waNext(o)[1] + '</button>' : '') + (!NEXT[o.status] && !waNext(o) ? '<em>—</em>' : '') + '</span></div>';
        if (openId === o.id) h += detail(o);
      });
      return h + '</div>';
    }
    function detail(o) {
      return '<div class="det"><div><h3>Items</h3>' + o.items.map(i => '<p>' + i.qty + ' × ' + esc(i.name) + '<span>' + (i.price == null ? 'in store' : W.aed(i.price * i.qty)) + '</span></p>').join('') +
        '<p class="tt">Delivery<span>' + (o.fee ? W.aed(o.fee) : 'Free') + '</span></p><p class="tt"><b>Total, cash</b><span><b>' + W.aed(o.total) + '</b></span></p></div>' +
        '<div><h3>Deliver to</h3><p>' + esc(W.addr(o)) + (o.pin ? ' · location pinned' : '') + '</p>' + (o.note ? '<p class="mu">Note: ' + esc(o.note) + '</p>' : '') +
        '<h3>Timeline</h3><ol>' + o.log.map(l => '<li><small>' + hm(l.at) + '</small>' + esc(l.text) + '</li>').join('') + '</ol></div>' +
        '<div><h3>Actions</h3><button type="button" class="sec2" data-reprint="' + o.id + '">Print again</button>' +
        (o.status !== 'delivered' && o.status !== 'cancelled' ? '<button type="button" class="cx" data-cancel="' + o.id + '">Cancel order</button>' : '') +
        (o.mode === 'free' ? '<p class="mu">Free option: nothing is sent by itself. The green WhatsApp buttons open this customer\'s chat with the message typed, and staff press Send. The customer can also follow every step on the tracking link.</p>' : '<p class="mu">Each step sends the customer a WhatsApp message.</p>') + '</div></div>';
    }

    /* ---------- chats (free option): the WhatsApp Business app on a linked computer ---------- */
    function chats() {
      const S = W.S, th = S.chats.free || [], lab = W.freeLabel(), o = S.orders.find(x => x.mode === 'free');
      const last = th.filter(m => !m.sys && !m.typing).slice(-6);
      return '<div class="top"><h1>Chats</h1><span class="cnt">Free option</span></div>' +
        '<p class="lead">No bot here. Staff reply in the WhatsApp Business app on the store phone or a linked computer.</p>' +
        '<div class="chw"><div class="chl"><div class="chh"><span class="av2">' + esc((o ? o.cust : 'C').slice(0, 1)) + '</span><span><b>' + esc(o ? o.cust : 'Customer') + '</b><small>' + esc(o ? o.phone : 'Free option phone') + '</small></span>' + (lab ? '<i class="wl">' + esc(lab) + '</i>' : '') + '</div>' +
        (last.length ? last.map(m => '<p class="cm ' + (m.from === 'me' ? 'in' : 'out') + '">' + esc(String(m.text).replace(/[*_~]/g, '')).replace(/\n/g, '<br>') + '</p>').join('') : '<p class="mu">No messages yet. Send Hi from the free option phone.</p>') + '</div>' +
        '<div class="chq"><h3>Quick replies</h3><p class="mu">Staff type / and pick one.</p>' + Object.entries(W.QUICK).map(([k, q]) => '<button type="button" class="qr" data-qr="' + k + '"' + (k !== 'order' && !o ? ' disabled' : '') + '><b>' + q.key + '</b><small>' + esc(W.fill(q.text, W.vars(o))) + '</small></button>').join('') + '</div></div>' +
        '<div class="tools2">' +
        '<div class="tc"><h3>Labels</h3><p class="mu">Each chat is tagged New order, Confirmed, On the way or Delivered, so staff can filter what still needs a reply.</p></div>' +
        '<div class="tc"><h3>Broadcast list</h3><p class="mu">Send the flyer to customers who saved the number, 256 per list.</p><button type="button" class="sec2" data-bc>Send weekly flyer</button></div>' +
        '<div class="tc"><h3>Order link QR</h3><div class="qrw"><img src="/wa-demo/order-qr.svg" alt="QR code for the order link"><p class="mu">For the till, bags, delivery slips and the flyer.</p></div></div>' +
        '<div class="tc"><h3>Demo</h3><p class="mu">The greeting only goes to customers quiet for 14 days.</p><button type="button" class="sec2" data-skip>Jump 14 days ahead</button></div>' +
        '</div>';
    }

    /* ---------- daily sales ---------- */
    function sales() {
      const rows = W.sales(), T = rows.reduce((a, r) => ({ orders: a.orders + r.orders, paid: a.paid + r.paid, free: a.free + r.free, value: a.value + r.value, cash: a.cash + r.cash, cancelled: a.cancelled + r.cancelled }), { orders: 0, paid: 0, free: 0, value: 0, cash: 0, cancelled: 0 });
      return '<div class="top"><h1>Daily sales</h1><span class="cnt">' + new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' }) + '</span><span class="sp"></span><button type="button" class="nx" data-csv2>Download Excel</button></div>' +
        '<div class="kpis"><div><small>Orders</small><b>' + T.orders + '</b></div><div><small>Order value</small><b>' + W.aed(T.value) + '</b></div><div><small>Cash collected</small><b>' + W.aed(T.cash) + '</b></div><div><small>Paid option</small><b>' + T.paid + '</b></div><div><small>Free option</small><b>' + T.free + '</b></div></div>' +
        '<div class="tbl sal"><div class="tr th"><span>Store</span><span>Orders</span><span>Paid</span><span>Free</span><span>Cancelled</span><span>Order value</span><span>Cash collected</span></div>' +
        rows.map(r => '<div class="tr"><span><b>' + esc(r.store.full) + '</b></span><span>' + r.orders + '</span><span>' + r.paid + '</span><span>' + r.free + '</span><span>' + r.cancelled + '</span><span>' + W.aed(r.value) + '</span><span>' + W.aed(r.cash) + '</span></div>').join('') +
        '<div class="tr tot"><span><b>All stores</b></span><span>' + T.orders + '</span><span>' + T.paid + '</span><span>' + T.free + '</span><span>' + T.cancelled + '</span><span><b>' + W.aed(T.value) + '</b></span><span><b>' + W.aed(T.cash) + '</b></span></div></div>' +
        '<p class="mu">Cash collected counts delivered orders. The Excel file has every order with its store, area, items and total.</p>';
    }
    function salesCsv() {
      const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const rows = [['Order', 'Time', 'Option', 'Store', 'Area', 'Customer', 'Phone', 'Items', 'Delivery', 'Total AED', 'Status']].concat(W.S.orders.map(o => [o.id, new Date(o.at).toLocaleString('en-GB'), o.mode === 'free' ? 'Free' : 'Paid', W.store(o.store).full, o.area, o.cust, o.phone, o.items.map(i => i.qty + ' x ' + i.name).join('; '), o.fee.toFixed(2), o.total.toFixed(2), o.status]));
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\ufeff' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' }));
      a.download = 'quick-sales-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 500);
    }

    /* ---------- products ---------- */
    function products() {
      const all = W.products(), cats = [...new Set(all.map(p => p.cat))];
      const q = pq.toLowerCase(), list = all.filter(p => (pcat === 'All' || p.cat === pcat) && (!q || (p.name + ' ' + p.size + ' ' + p.cat).toLowerCase().includes(q)));
      const off = all.filter(p => p.off).length;
      let h = '<div class="top"><h1>Products</h1><span class="cnt">' + all.length + ' products' + (off ? ' · ' + off + ' out of stock' : '') + '</span>' +
        '<span class="sp"></span><button type="button" class="sec2" data-pact="import">Import spreadsheet</button><button type="button" class="nx" data-pact="add">Add product</button></div>' +
        '<p class="lead">Change a price by clicking it. Switch off anything that ran out: customers see it as out of stock straight away. The real store loads its 2,000 products from a spreadsheet export.</p>' +
        (note ? '<p class="ok2" role="status">' + esc(note) + '</p>' : '') +
        '<div class="padd" hidden data-panel="add"><b>New product</b><div class="frm"><input data-n="name" placeholder="Name, e.g. Almarai milk" maxlength="60"><input data-n="size" placeholder="Size, e.g. 1 L" maxlength="20"><input data-n="cat" placeholder="Category" list="pcats" maxlength="30"><input data-n="price" placeholder="Price AED" inputmode="decimal"><button type="button" class="nx" data-pact="save">Add</button></div><datalist id="pcats">' + cats.map(c => '<option value="' + esc(c) + '">').join('') + '</datalist></div>' +
        '<div class="padd" hidden data-panel="import"><b>Import from a spreadsheet</b><p class="mu">Save it as CSV with four columns: name, size, category, price. Products that already exist get the new price.</p><div class="frm"><input type="file" accept=".csv,text/csv" data-csv><a class="lnk" href="data:text/csv;charset=utf-8,name,size,category,price%0AAlmarai%20fresh%20milk,1%20L,Dairy%20%26%20eggs,6.50%0AIndia%20Gate%20basmati,5%20kg,Rice%20%26%20oils,44.00" download="quick-products-example.csv">Download an example file</a></div></div>' +
        '<div class="fl"><label class="srch2"><input type="search" data-pq value="' + esc(pq) + '" placeholder="Search products" aria-label="Search products"></label>' +
        ['All'].concat(cats).map(c => '<button type="button" data-pc="' + esc(c) + '" class="' + (pcat === c ? 'on' : '') + '">' + esc(c) + '</button>').join('') + '</div>' +
        '<div class="tbl prd"><div class="tr th"><span>Product</span><span>Category</span><span>Price</span><span>In stock</span></div>';
      h += list.slice(0, pshow).map(p => '<div class="tr"><span class="pnm"><i class="th2" style="background:' + p.bg + '">' + (p.img ? '<img src="' + esc(p.img) + '" alt="" loading="lazy">' : '') + '</i><span><b>' + esc(p.name) + '</b><small>' + esc(p.size || '') + (p.added ? ' · added here' : '') + '</small></span></span><span>' + esc(p.cat) + '</span><span><label class="pin2">AED <input data-price="' + esc(p.id) + '" value="' + p.price.toFixed(2) + '" inputmode="decimal" aria-label="Price of ' + esc(p.name) + '"></label></span><span><button type="button" class="sw' + (p.off ? '' : ' on') + '" data-stock="' + esc(p.id) + '" aria-pressed="' + !p.off + '"><i></i>' + (p.off ? 'Out of stock' : 'In stock') + '</button></span></div>').join('');
      if (!list.length) h += '<div class="tr"><span class="mu">No products match.</span></div>';
      h += '</div>' + (list.length > pshow ? '<button type="button" class="more2" data-pmore>Show more (' + (list.length - pshow) + ' left)</button>' : '');
      return h;
    }

    /* ---------- weekly flyer ---------- */
    function flyer() {
      const F = window.FLYER || {}, n = (F.items || []).length;
      const d = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
      const link = location.origin + '/flyer/?wa=1';
      return '<div class="top"><h1>Weekly flyer</h1></div><p class="lead">Every product on the flyer is tappable. A tap opens WhatsApp with that product typed in, and the customer\'s order link opens with it already in the cart.</p>' +
        '<div class="fcard"><div class="fprev"><iframe src="/flyer/?wa=1" title="Flyer preview" loading="lazy" tabindex="-1"></iframe></div><div class="finfo">' +
        '<small>This week</small><b>' + esc(F.title || 'Weekly flyer') + '</b><p>' + esc(d(F.validFrom)) + ' to ' + esc(d(F.validTo)) + ' · ' + n + ' tappable products</p>' +
        '<label class="lbl2">Link to share (WhatsApp status, Instagram, QR on posters)<span class="cp"><input readonly value="' + esc(link) + '" data-flink><button type="button" class="sec2" data-copy>Copy</button></span></label>' +
        '<div class="row2"><a class="nx" href="/flyer/?wa=1" target="_blank" rel="noopener">Open flyer</a><a class="sec2" href="/admin/#flyer" target="_blank" rel="noopener">Upload next week\'s flyer</a></div>' +
        '<p class="mu">Upload the flyer PDF or photos and drag a box over each product. It goes live on the date you pick.</p></div></div>';
    }

    /* ---------- customers ---------- */
    function customers() {
      const list = W.customers();
      return '<div class="top"><h1>Customers</h1><span class="cnt">' + list.length + '</span></div><p class="lead">Everyone who ordered on WhatsApp. Paid option: the number comes from the chat. Free option: the customer types it once and the page remembers it.</p>' +
        (list.length ? '<div class="tbl cus"><div class="tr th"><span>Customer</span><span>Area</span><span>Orders</span><span>Spent</span><span>Last order</span></div>' +
          list.map(c => '<div class="tr"><span><b>' + esc(c.name) + '</b><small>' + esc(c.phone) + '</small></span><span>' + esc(c.area) + '</span><span>' + c.orders + '</span><span>' + W.aed(c.spent) + '</span><span>' + dt(c.last) + '</span></div>').join('') + '</div>'
          : '<div class="emp"><b>No customers yet</b><p>They appear here after their first order.</p></div>');
    }

    /* ---------- stores and areas ---------- */
    function areas() {
      const S = W.S, names = Object.keys(S.areas).sort();
      return '<div class="top"><h1>Stores and areas</h1></div><p class="lead">Each area belongs to one store. The customer picks their area at checkout, and the order goes to that store and prints on its printer.</p>' +
        '<div class="stores">' + W.STORES.map(s => { const a = names.filter(n => S.areas[n] === s.id); return '<div class="sc"><b>' + esc(s.full) + '</b><small>' + a.length + ' areas · ' + S.orders.filter(o => o.store === s.id).length + ' orders today</small><p>' + a.map(esc).join(', ') + '</p></div>' }).join('') + '</div>' +
        '<div class="tbl ar"><div class="tr th"><span>Area</span><span>Delivered from</span></div>' + names.map(n => '<div class="tr"><span>' + esc(n) + '</span><span><select data-area="' + esc(n) + '">' + W.STORES.map(s => '<option value="' + s.id + '"' + (S.areas[n] === s.id ? ' selected' : '') + '>' + esc(s.full) + '</option>').join('') + '</select></span></div>').join('') + '</div>';
    }

    /* ---------- printers ---------- */
    function printers() {
      const S = W.S;
      const pc = window.WAPrint ? window.WAPrint.cfg : null;
      return '<div class="top"><h1>Printers</h1></div><p class="lead">Each store has a thermal receipt printer at the counter. With auto print on, a new order prints the moment it is placed, so no one has to watch the screen.</p>' +
        (pc ? '<div class="thispc"><b>This computer prints orders for</b><select data-pcstore aria-label="Store this computer prints for"><option value="all"' + (pc.store === 'all' ? ' selected' : '') + '>All stores</option>' + W.STORES.map(s => '<option value="' + s.id + '"' + (pc.store === s.id ? ' selected' : '') + '>' + esc(s.full) + '</option>').join('') + '</select><button type="button" class="sw' + (pc.on ? ' on' : '') + '" data-pcon aria-pressed="' + !!pc.on + '"><i></i>' + (pc.on ? 'Printing here' : 'Off') + '</button></div>' : '') +
        '<div class="tbl pr2"><div class="tr th"><span>Store</span><span>Printer</span><span>Status</span><span>Auto print</span><span></span></div>' +
        W.STORES.map(s => { const p = S.printers[s.id]; return '<div class="tr"><span><b>' + esc(s.full) + '</b></span><span>' + esc(s.printer) + '<small>80 mm roll</small></span><span><button type="button" class="sw' + (p.on ? ' on' : '') + '" data-pon="' + s.id + '" aria-pressed="' + p.on + '"><i></i>' + (p.on ? 'Connected' : 'Offline') + '</button></span><span><button type="button" class="sw' + (p.auto ? ' on' : '') + '" data-pauto="' + s.id + '" aria-pressed="' + p.auto + '"><i></i>' + (p.auto ? 'On' : 'Off') + '</button></span><span><button type="button" class="sec2" data-test="' + s.id + '">Test print</button></span></div>' }).join('') + '</div>' +
        '<div class="how"><b>How it connects</b><p>Keep this admin open on the counter PC or tablet, with the receipt printer set as the default printer. Start Chrome with silent printing switched on, and new orders print straight away with no print window. Any 80 mm USB or network receipt printer works.</p></div>';
    }

    /* ---------- settings ---------- */
    function settings() {
      const st = W.S.settings, num = (k, l, h) => '<label>' + l + '<span class="pin2">' + (k === 'eta' ? '' : 'AED ') + '<input data-set="' + k + '" value="' + st[k] + '" inputmode="decimal">' + (k === 'eta' ? ' min' : '') + '</span>' + (h ? '<small>' + h + '</small>' : '') + '</label>';
      return '<div class="top"><h1>Settings</h1><span class="cnt" data-saved></span></div>' +
        '<div class="sets"><div class="sbox"><h2>Delivery</h2>' + num('fee', 'Delivery fee') + num('freeOver', 'Free delivery over') + num('minOrder', 'Minimum order', 'Set 0 for no minimum') + num('eta', 'Delivery time shown to customers') +
        '<label>Opening hours<input data-set="hours" value="' + esc(st.hours) + '" maxlength="60"></label><p class="mu">Payment: cash on delivery only.</p></div>' +
        '<div class="sbox"><h2>WhatsApp messages</h2><p class="mu">What customers receive. Write *bold* and _italic_ like in WhatsApp, and use {name}, {order}, {total}, {store} and {eta}.</p>' +
        Object.keys(MSG_LABEL).map(k => '<label>' + MSG_LABEL[k] + '<textarea data-set="' + k + '" rows="2" maxlength="400">' + esc(st.msgs[k]) + '</textarea></label>').join('') + '</div></div>';
    }

    let sig = '';
    function draw(force) {
      const S = W.S, s = tab + filt + sfilt + openId + pq + pcat + pshow + note + JSON.stringify([S.orders.map(o => [o.status, o.prints, o.log.length]), (S.chats.free || []).length, S.areas, S.printers, S.prod, S.added.length, tab === 'settings' ? 0 : S.settings]);
      el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
      const w = S.orders.filter(o => o.status === 'new').length, ct = el.querySelector('.ct'); ct.textContent = w || ''; ct.hidden = !w;
      if (s === sig && !force) return; sig = s;
      /* never redraw under someone who is typing */
      const a = document.activeElement;
      if (!force && a && main.contains(a) && /INPUT|TEXTAREA/.test(a.tagName)) return;
      const top = main.scrollTop;
      main.innerHTML = { orders, chats, sales, products, flyer, customers, areas, printers, settings }[tab]();
      main.scrollTop = top;
    }
    function go(t) { tab = t; note = ''; main.scrollTop = 0; if (opt.hash) history.replaceState(null, '', '#' + t); draw(true) }
    el.addEventListener('click', e => {
      const t = e.target.closest('button,[data-o]'); if (!t) return;
      if (t.dataset.tab) go(t.dataset.tab);
      else if (t.dataset.f) { filt = t.dataset.f; draw(true) }
      else if (t.dataset.sf) { sfilt = t.dataset.sf; draw(true) }
      else if (t.dataset.next) W.advance(t.dataset.next);
      else if (t.dataset.wa) W.staffSends(t.dataset.wa, t.dataset.wo);
      else if (t.dataset.qr) W.staffSends(t.dataset.qr);
      else if (t.hasAttribute('data-bc')) W.broadcastFlyer();
      else if (t.hasAttribute('data-skip')) W.skipDays();
      else if (t.hasAttribute('data-csv2')) salesCsv();
      else if (t.dataset.reprint) W.print(t.dataset.reprint, false);
      else if (t.dataset.cancel) { if (confirm('Cancel order #' + t.dataset.cancel + '? The customer gets a WhatsApp message.')) W.cancel(t.dataset.cancel) }
      else if (t.dataset.pon) W.setPrinter(t.dataset.pon, 'on', !W.S.printers[t.dataset.pon].on);
      else if (t.dataset.pauto) W.setPrinter(t.dataset.pauto, 'auto', !W.S.printers[t.dataset.pauto].auto);
      else if (t.hasAttribute('data-pcon')) { window.WAPrint.set({ on: !window.WAPrint.cfg.on }); draw(true) }
      else if (t.dataset.test) window.dispatchEvent(new CustomEvent('wa-test-print', { detail: t.dataset.test }));
      else if (t.dataset.stock) { const p = W.product(t.dataset.stock); W.setProduct(t.dataset.stock, { off: !p.off }) }
      else if (t.dataset.pc) { pcat = t.dataset.pc; pshow = PP; draw(true) }
      else if (t.hasAttribute('data-pmore')) { pshow += PP; draw(true) }
      else if (t.dataset.pact === 'add' || t.dataset.pact === 'import') { main.querySelectorAll('[data-panel]').forEach(p => p.hidden = p.dataset.panel !== t.dataset.pact || !p.hidden) }
      else if (t.dataset.pact === 'save') {
        const v = k => main.querySelector('[data-n="' + k + '"]').value;
        const p = W.addProduct({ name: v('name'), size: v('size'), cat: v('cat'), price: v('price') });
        note = p ? p.name + ' added. Customers can order it now.' : 'Add a name and a price.'; draw(true);
      }
      else if (t.hasAttribute('data-copy')) { const i = main.querySelector('[data-flink]'); i.select(); (navigator.clipboard ? navigator.clipboard.writeText(i.value) : Promise.reject()).then(() => { t.textContent = 'Copied' }, () => { document.execCommand('copy'); t.textContent = 'Copied' }) }
      else if (t.dataset.o) { openId = openId === t.dataset.o ? null : t.dataset.o; draw(true) }
    });
    el.addEventListener('change', e => {
      const t = e.target;
      if (t.hasAttribute('data-fs')) { filt = t.value; draw(true) }
      else if (t.dataset.area) W.setArea(t.dataset.area, t.value);
      else if (t.hasAttribute('data-pcstore')) { window.WAPrint.set({ store: t.value }); draw(true) }
      else if (t.dataset.price) { W.setProduct(t.dataset.price, { price: t.value }); t.blur(); draw(true) }
      else if (t.dataset.set) { W.setSetting(t.dataset.set, t.value); const s = main.querySelector('[data-saved]'); if (s) s.textContent = 'Saved' }
      else if (t.hasAttribute('data-csv') && t.files[0]) {
        const r = new FileReader();
        r.onload = () => {
          const rows = String(r.result).split(/\r?\n/).map(l => l.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"'))).filter(c => c.join('').trim());
          if (rows[0] && /name/i.test(rows[0][0])) rows.shift();
          const x = W.importRows(rows.slice(0, 5000));
          note = 'Import done: ' + x.add + ' added, ' + x.upd + ' prices updated' + (x.bad ? ', ' + x.bad + ' lines skipped (missing name or price)' : '') + '.';
          draw(true);
        };
        r.readAsText(t.files[0]);
      }
    });
    el.addEventListener('input', e => { const t = e.target; if (t.hasAttribute('data-pq')) { pq = t.value; pshow = PP; const pos = t.selectionStart; draw(true); const n = main.querySelector('[data-pq]'); n.focus(); n.setSelectionRange(pos, pos) } });
    el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.price) e.target.blur() });
    if (opt.hash) addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h !== tab && PAGES.some(p => p[0] === h)) go(h) });
    W.on(() => draw()); draw(true);
  }
  window.WAOps = { mount };
})();
