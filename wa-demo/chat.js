/* The customer's chat with the store. A plain messenger look (no WhatsApp marks): this is a pitch mock.
   Once the store has sent the order link, an Order now bar stays pinned under the header,
   so a long chat never needs scrolling back up to find it. */
(function () {
  const W = window.WA, esc = W.esc;
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const TICK = '<svg class="tk" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3 3 6-7M7 9l1 1 7-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2-7z" fill="currentColor"/></svg>';
  const BAG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';

  function bubble(m) {
    if (m.typing) return '<div class="msg bot typing" aria-label="typing"><i></i><i></i><i></i></div>';
    let h = '<div class="msg ' + (m.from === 'me' ? 'me' : 'bot') + (m.confirm ? ' confirm' : '') + '">';
    if (m.link) h += '<div class="lk"><img src="/img/logo.jpg" alt=""><span><b>' + esc(m.link.title) + '</b><small>' + esc(m.link.sub) + '</small></span></div>';
    h += '<p>' + esc(m.text).replace(/\n/g, '<br>') + '</p>';
    h += '<span class="t">' + hm(m.at) + (m.from === 'me' ? TICK : '') + '</span></div>';
    if (m.link) h += '<button class="cta" type="button" data-link="' + esc(m.id) + '">Order now</button>';
    return h;
  }

  function mount(el, opts) {
    el.innerHTML =
      '<header class="ch"><span class="av"><img src="/img/logo.jpg" alt=""></span><span class="nm"><b>' + esc(opts.title) + '</b><small>' + esc(opts.sub) + '</small></span>' + (opts.admin ? '<a class="adm" href="/wa-demo/admin/" target="_blank" rel="noopener">Admin</a>' : '') + '</header>' +
      '<button type="button" class="pinbar" hidden>' + BAG + '<span><b>Order groceries</b><small>2,000+ products · cash on delivery</small></span><i>Order now</i></button>' +
      '<div class="log" role="log" aria-live="polite"></div>' +
      '<div class="chips"></div>' +
      '<form class="comp"><button type="button" class="shopbtn" aria-label="Open the order page" hidden>' + BAG + '</button><input type="text" autocomplete="off" placeholder="Message" aria-label="Message"><button type="submit" aria-label="Send">' + SEND + '</button></form>';
    const log = el.querySelector('.log'), input = el.querySelector('input'), chips = el.querySelector('.chips'), pin = el.querySelector('.pinbar'), shop = el.querySelector('.shopbtn');
    let sig = '', flyer = null;
    const lastLink = () => (W.S.chats.cust || []).filter(m => m.link).pop();
    function draw() {
      const list = W.S.chats.cust || [];
      const s = list.map(m => m.id).join(',');
      chips.innerHTML = list.length ? '' : '<button type="button" data-chip="Hi">Hi</button>';
      pin.hidden = shop.hidden = !lastLink();
      if (s === sig) return; sig = s;
      log.innerHTML = list.length ? '<div class="day">Today</div>' + list.map(bubble).join('') : '<div class="empty">' + esc(opts.empty) + '</div>';
      log.scrollTop = log.scrollHeight;
    }
    const send = t => { const f = flyer; flyer = null; opts.onSend(t, f) };
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; send(t) });
    input.addEventListener('input', () => { if (!input.value) flyer = null });
    chips.addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (b) send(b.dataset.chip) });
    const openLast = () => opts.onLink(lastLink());
    pin.addEventListener('click', openLast); shop.addEventListener('click', openLast);
    log.addEventListener('click', e => {
      const l = e.target.closest('[data-link]');
      if (l) opts.onLink((W.S.chats.cust || []).find(x => x.id === l.dataset.link));
    });
    W.on(draw); draw();
    /* the flyer opens the chat with a message typed and waiting, like a wa.me link does */
    return { draw, setDraft: (t, f) => { input.value = t; flyer = f || null; input.focus({ preventScroll: true }) } };
  }
  window.WAChat = { mount, esc };
})();
