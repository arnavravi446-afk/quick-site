/* Chat screens for the two phones. A plain messenger look (no WhatsApp marks): this is a pitch mock. */
(function () {
  const W = window.WA;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  const TICK = '<svg class="tk" viewBox="0 0 18 11" aria-hidden="true"><path d="M1 6l3 3 6-7M7 9l1 1 7-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const SEND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2-7z" fill="currentColor"/></svg>';

  function btnState(chat, m, b) {
    const o = W.order(m.order); if (!o) return { off: true };
    if (b === 'accept') {
      if (o.rider === chat) return { off: true, done: true, label: 'Accepted' };
      return { off: o.status !== 'new' || m.tapped };
    }
    if (o.rider !== chat || o.status === 'cancelled') return { off: true };
    if (b === 'picked') return o.status === 'accepted' ? {} : { off: true, done: o.status === 'picked' || o.status === 'delivered' };
    if (b === 'delivered') return o.status === 'picked' ? {} : { off: true, done: o.status === 'delivered' };
    return {};
  }

  function bubble(chat, m) {
    if (m.typing) return '<div class="msg bot typing" aria-label="typing"><i></i><i></i><i></i></div>';
    let h = '<div class="msg ' + (m.from === 'me' ? 'me' : 'bot') + (m.confirm ? ' confirm' : '') + '">';
    if (m.link) h += '<div class="lk"><img src="/img/logo.jpg" alt=""><span><b>' + esc(m.link.title) + '</b><small>' + esc(m.link.sub) + '</small></span></div>';
    h += '<p>' + esc(m.text).replace(/\n/g, '<br>') + '</p>';
    if (m.map) h += '<a class="map" href="' + esc(m.map) + '" target="_blank" rel="noopener">Open location in Maps</a>';
    h += '<span class="t">' + hm(m.at) + (m.from === 'me' ? TICK : '') + '</span></div>';
    if (m.link) h += '<button class="cta" type="button" data-link="' + esc(m.id) + '">Order now</button>';
    if (m.btns) {
      h += '<div class="acts">' + m.btns.map(([b, label]) => {
        const st = btnState(chat, m, b);
        return '<button type="button" data-msg="' + esc(m.id) + '" data-btn="' + b + '"' + (st.off ? ' disabled' : '') + (st.done ? ' class="done"' : '') + '>' + esc(st.label || label) + '</button>';
      }).join('') + '</div>';
    }
    return h;
  }

  /* mount a chat into el. opts: who ('cust' or a rider id getter), title, sub, chips, onSend, onLink */
  function mount(el, opts) {
    el.innerHTML =
      '<header class="ch"><span class="av"><img src="/img/logo.jpg" alt=""></span><span class="nm"><b>' + esc(opts.title) + '</b><small>' + esc(opts.sub) + '</small></span></header>' +
      '<div class="log" role="log" aria-live="polite"></div>' +
      '<div class="chips"></div>' +
      '<form class="comp"><input type="text" autocomplete="off" placeholder="Message" aria-label="Message"><button type="submit" aria-label="Send">' + SEND + '</button></form>';
    const log = el.querySelector('.log'), input = el.querySelector('input'), chips = el.querySelector('.chips');
    let sig = '';
    function draw() {
      const key = opts.key(), list = W.S.chats[key] || [];
      const s = key + '|' + list.map(m => m.id + (m.tapped || '')).join(',') + '|' + W.S.orders.map(o => o.id + o.status + o.rider).join(',');
      chips.innerHTML = (opts.chips() || []).map(c => '<button type="button" data-chip="' + esc(c) + '">' + esc(c) + '</button>').join('');
      if (s === sig) return; sig = s;
      const near = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
      log.innerHTML = list.length ? '<div class="day">Today</div>' + list.map(m => bubble(key, m)).join('') : '<div class="empty">' + esc(opts.empty) + '</div>';
      log.scrollTop = log.scrollHeight;
    }
    el.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const t = input.value.trim(); if (!t) return; input.value = ''; opts.onSend(t) });
    chips.addEventListener('click', e => { const b = e.target.closest('[data-chip]'); if (b) opts.onSend(b.dataset.chip) });
    log.addEventListener('click', e => {
      const l = e.target.closest('[data-link]');
      if (l) { const m = (W.S.chats[opts.key()] || []).find(x => x.id === l.dataset.link); opts.onLink && opts.onLink(m); return }
      const b = e.target.closest('[data-btn]');
      if (b && !b.disabled) W.tapButton(opts.key(), b.dataset.msg, b.dataset.btn);
    });
    W.on(draw); draw();
    return { draw, setDraft: t => { input.value = t; input.focus() }, sig: () => { sig = '' } };
  }
  window.WAChat = { mount, esc };
})();
