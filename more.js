/* Category tabs, and the Categories / Buy Again / Account tabs in the bottom bar.
   Before this they only moved the highlight. Runs on the live site and inside the laptop demo. */
(function () {
  const Q = window.QuickOrders, STAGE = !!(Q && Q.STAGE);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sov = $('sov'), sin = sov.querySelector('input'), sfield = $('sfield');

  /* ---------- a category opens its products (in the search screen, like a filtered aisle) ---------- */
  const CATQ = [null,
    /fish|tuna|salmon|prawn|bass|mackerel|hamour|shrimp|squid|crab|sardine|kingfish|tilapia|pomfret|ruhu|mullan|kalanji|marthal|seer/i,
    /mango|banana|apple|orange|tomato|onion|potato|lemon|lime|carrot|cucumber|grape|berr|melon|veg|fruit|garlic|ginger|chilli|capsicum|lettuce|spinach|avocado|cabbage|broccoli|corn|eggplant|beetroot|okra|kiwi|pear|peach|date/i,
    /milk|yog|butter|cheese|egg|labneh|cream|laban/i,
    /chicken|lamb|beef|mutton|meat|mince|kebab|sausage|burger/i,
    /bread|bun|croissant|cake|bakery|cookie|biscuit|rusk|paratha|khubz|muffin|wafer/i,
    /rice|oil|ghee|atta|flour|dal|lentil|sugar|salt|oats|noodle/i];
  const row = (k, i) => { const p = prod[k], on = cart[k]; return `<div class="ri" style="animation-delay:${Math.min(i, 12) * 30}ms"><div class="th"><img class="${p.photo ? 'photo' : ''}" src="${p.img}" alt="" loading="lazy"></div><div class="tx"><b>${esc(p.n)}</b><span>${esc(p.q)} · 20 mins</span><em>${p.pr == null ? 'Price in store' : 'AED ' + p.pr.toFixed(2)}</em></div>${p.pr == null ? '' : `<button class="add${on ? ' on' : ''}" data-k="${k}">ADD<span class="st"><i data-a="-">−</i><span class="num"><span>${on || 1}</span></span><i data-a="+">+</i></span></button>`}</div>` };
  const uniq = keys => { const seen = new Set(); return keys.filter(k => { const n = prod[k].n; if (seen.has(n)) return false; seen.add(n); return true }) };

  let catOpen = false, navOpen = false;
  function showCat(i) {
    const name = cats[i][0], keys = uniq(Object.keys(prod).filter(k => CATQ[i] && CATQ[i].test(prod[k].n)));
    sin.value = name; sfield.classList.add('has');
    $('sbody').innerHTML = keys.length ? `<h4>${esc(name)} · ${keys.length} item${keys.length > 1 ? 's' : ''}</h4><div class="res">${keys.map(row).join('')}</div>` : `<div class="empty">${esc(name)} is coming soon.<br>Ask us on WhatsApp for today's stock.</div>`;
    sov.classList.add('show'); document.body.classList.add('lock'); sov.scrollTop = 0; catOpen = true;
  }
  const basePick = pickCat;
  pickCat = function (i) { basePick(i); if (i > 0 && !catOpen) showCat(i) };   /* the tab bars call pickCat by name */
  sin.addEventListener('input', () => { catOpen = false });
  $('sback').addEventListener('click', () => {
    if (catOpen) { catOpen = false; basePick(0) }
    if (navOpen) { navOpen = false; home0() }
  });

  /* ---------- bottom bar ---------- */
  const navBtns = [...$('nav').querySelectorAll('button')];
  const home0 = () => setTimeout(() => navBtns[0].click(), 60);   /* slide the highlight back to Home */
  $('nav').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.textContent.trim();
    if (t === 'Categories') { openSearch(); navOpen = true }
    else if (t === 'Buy Again') openMore(buyAgain());
    else if (t === 'Account') openMore(account());
  });

  const ms = document.createElement('div');
  ms.className = 'sheet more'; ms.id = 'msheet';
  ms.innerHTML = `<div class="grab"></div><button class="x" aria-label="Close"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.6"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div id="mbody"></div>`;
  document.body.append(ms);
  function openMore(html) { $('mbody').innerHTML = html; ms.classList.add('show'); $('scrim').classList.add('show'); document.body.classList.add('lock'); ms.scrollTop = 0 }
  function closeMore() { if (!ms.classList.contains('show')) return; ms.classList.remove('show'); $('scrim').classList.remove('show'); document.body.classList.remove('lock'); home0() }
  ms.querySelector('.x').onclick = closeMore;
  $('scrim').addEventListener('click', closeMore);

  const past = () => (STAGE ? Q.list() : []).slice(0, 5);
  const keyOf = n => Object.keys(prod).find(k => prod[k].n === n);
  function buyAgain() {
    const list = past();
    const picks = uniq(['Basmati Rice', 'Full Cream Fresh Milk', 'Sunflower Oil', 'Natural Set Yogurt', 'Salted Butter', 'Ruhu Fish'].map(keyOf).filter(Boolean));
    const orders = list.map(o => `<div class="mo"><div class="mo-h"><b>${new Date(o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${o.items.reduce((a, i) => a + i.c, 0)} items</b><span>AED ${o.total.toFixed(2)}</span></div>
      <div class="mo-its">${o.items.map(i => `<span>${i.c} × ${esc(i.n)}</span>`).join('')}</div>
      <button class="mo-go" data-again="${esc(o.id)}">Add all to cart</button></div>`).join('');
    return `<div class="ch"><h3>Buy again</h3><span>${list.length ? 'From your last orders' : 'Your past orders will show here'}</span></div>
      <div class="mpad">${orders}${list.length ? '' : '<p class="mnote">Popular in Al Nahda this week</p>'}${list.length ? '' : `<div class="res">${picks.map(row).join('')}</div>`}</div>`;
  }
  ms.addEventListener('click', e => {
    const b = e.target.closest('[data-again]'); if (!b) return;
    const o = Q && Q.get(b.dataset.again); if (!o) return;
    o.items.forEach(it => { const k = keyOf(it.n); if (!k) return; if (!cart[k]) { cart[k] = 0; order = order.filter(x => x !== k).concat(k) } cart[k] += it.c; syncCards(k) });
    upd(true); closeMore(); setTimeout(openCart, 380);
  });
  ms.addEventListener('click', e => { const b = e.target.closest('[data-track]'); if (b && window.openTrack) { closeMore(); setTimeout(() => window.openTrack(b.dataset.track), 300) } });

  function account() {
    const last = past()[0];
    const who = STAGE ? ['MA', 'Mariam Al Ali', '+971 50 418 2290'] : ['Hi', 'Welcome to Quick', 'Order on WhatsApp in one tap'];
    return `<div class="acc-h"><span class="acc-av">${who[0]}</span><div><b>${who[1]}</b><span>${who[2]}</span></div></div>
      <div class="mpad">
      ${last ? `<button class="acc-r" data-track="${esc(last.id)}"><span>My orders<small>Last: #${esc(last.id)} · ${last.status === 'delivered' ? 'Delivered' : 'On its way'}</small></span><i>›</i></button>` : ''}
      <div class="acc-r"><span>Delivery address<small>${STAGE ? 'Flat 1204, Al Safa Building, Al Nahda' : 'Al Safa Building, Sharjah'}</small></span></div>
      <div class="acc-r"><span>Payment<small>Cash or card on delivery</small></span></div>
      <a class="acc-r" href="https://wa.me/971529625566" target="_blank" rel="noopener"><span>Help on WhatsApp<small>052 962 5566</small></span><i>›</i></a>
      <a class="acc-r" href="tel:+97165549959"><span>Call the store<small>06 554 9959 · Branch 3, Al Safa Building</small></span><i>›</i></a>
      </div>`;
  }
})();
