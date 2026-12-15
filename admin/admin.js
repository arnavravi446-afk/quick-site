(function(){
'use strict';
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.hasAttribute('data-hide-broken'))t.style.visibility='hidden'},true);
const Q = window.QD;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = new Intl.NumberFormat('en-AE');
const nf2 = new Intl.NumberFormat('en-AE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const aed = (v, d = 2) => 'AED ' + (d ? nf2 : nf).format(d ? v : Math.round(v));
const short = v => v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : String(Math.round(v));
const MIN = 6e4, DAY = 864e5;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- icons (drawn for this panel, one stroke style) ---------- */
const P = {
  flyer: '<path d="M12 6.6C10 5.1 7.1 4.6 3.5 5v13.2c3.6-.4 6.5.1 8.5 1.6 2-1.5 4.9-2 8.5-1.6V5c-3.6-.4-6.5.1-8.5 1.6Z"/><path d="M12 6.6v13.2"/>',
  upload: '<path d="M12 15.5V4.5m0 0-4 4m4-4 4 4"/><path d="M4.5 15v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>',
  eye: '<path d="M2.8 12s3.4-6.5 9.2-6.5 9.2 6.5 9.2 6.5-3.4 6.5-9.2 6.5S2.8 12 2.8 12Z"/><circle cx="12" cy="12" r="2.8"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  cursor: '<path d="M5 3.5 18.5 10l-6 1.6-2.4 6.4Z"/>',
  overview: '<rect x="3.5" y="3.5" width="7" height="8" rx="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="14.5" width="7" height="6" rx="2"/>',
  orders: '<path d="M5 8h14l-1.2 10.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8Z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
  payments: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h3"/>',
  products: '<path d="M12 3.5 20 7.5v9L12 20.5 4 16.5v-9Z"/><path d="m4 7.5 8 4 8-4M12 11.5v9"/>',
  categories: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4z"/><circle cx="16.5" cy="16.5" r="3.5"/>',
  appHome: '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M9 6.5h6M9 9.5h6v4.5H9zM11 18h2"/>',
  offers: '<path d="M10.6 3.6a2 2 0 0 1 2.8 0l1.2 1.2 1.7-.2a2 2 0 0 1 2.2 2.2l-.2 1.7 1.2 1.2a2 2 0 0 1 0 2.8l-1.2 1.2.2 1.7a2 2 0 0 1-2.2 2.2l-1.7-.2-1.2 1.2a2 2 0 0 1-2.8 0l-1.2-1.2-1.7.2a2 2 0 0 1-2.2-2.2l.2-1.7-1.2-1.2a2 2 0 0 1 0-2.8l1.2-1.2-.2-1.7a2 2 0 0 1 2.2-2.2l1.7.2Z"/><path d="m9.5 14.5 5-5M9.6 9.6h.01M14.4 14.4h.01"/>',
  customers: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19.5c.8-3.2 3.2-5 6-5s5.2 1.8 6 5"/><path d="M15.5 5.2a3.3 3.3 0 0 1 0 6.6M17.5 14.8c1.8.6 3 2.2 3.5 4.7"/>',
  riders: '<circle cx="6" cy="17" r="2.8"/><circle cx="18" cy="17" r="2.8"/><path d="M6 17h6l3-7h3M13.5 6.5h3l1.5 3.5M9 10.5h4"/>',
  staff: '<rect x="4.5" y="3.5" width="15" height="17" rx="3"/><circle cx="12" cy="10" r="2.6"/><path d="M8 17c.7-1.9 2.2-3 4-3s3.3 1.1 4 3"/>',
  reports: '<path d="M6 3.5h8l4 4v13H6Z"/><path d="M14 3.5v4h4M9 17v-3M12 17v-6M15 17v-2"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  arrow: '<path d="M5 12h13M13 7l5 5-5 5"/>',
  up: '<path d="M7 14l5-5 5 5"/>', down: '<path d="M7 10l5 5 5-5"/>',
  sort: '<path d="M8 10l4-4 4 4M8 14l4 4 4-4"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 4 21 19.5H3Z"/><path d="M12 10v4M12 17h.01"/>',
  refund: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4.5V9h4.5"/><path d="M12 8v8M9.5 10.5c0-1 1-1.6 2.5-1.6s2.5.6 2.5 1.6-1 1.5-2.5 1.5-2.5.6-2.5 1.6 1 1.6 2.5 1.6 2.5-.6 2.5-1.6"/>',
  ban: '<circle cx="12" cy="12" r="8.5"/><path d="m6 6 12 12"/>',
  box: '<path d="M4 8.5 12 4l8 4.5v7L12 20l-8-4.5Z"/><path d="M12 12v8M4 8.5l8 3.5 8-3.5"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M3 10h18"/><path d="m14 15 4-4M18 15l-4-4" />',
  board: '<rect x="3.5" y="4" width="5" height="16" rx="1.6"/><rect x="10" y="4" width="5" height="11" rx="1.6"/><rect x="16.5" y="4" width="4" height="7" rx="1.6"/>',
  table: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9 9.5v10"/>',
  download: '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
  phone: '<path d="M7 3.5h4l1.5 4-2.5 1.5a11 11 0 0 0 5 5l1.5-2.5 4 1.5v4a2 2 0 0 1-2 2A16 16 0 0 1 5 5.5a2 2 0 0 1 2-2Z"/>',
  pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  stores: '<path d="M4 9.5 5.5 4.5h13L20 9.5"/><path d="M4 9.5h16v1a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0Z"/><path d="M5.5 12.5v7h13v-7M10 19.5v-4h4v4"/>',
  inventory: '<path d="M3.5 20.5h17M5 20.5v-12h14v12"/><path d="M8 8.5v-4h8v4M8.5 12.5h3v3h-3zM12.5 15.5h3"/>',
  support: '<path d="M4.5 13v-1a7.5 7.5 0 0 1 15 0v1"/><rect x="3.5" y="12.5" width="4" height="6" rx="1.6"/><rect x="16.5" y="12.5" width="4" height="6" rx="1.6"/><path d="M18.5 18.5c0 1.4-1.6 2-4 2h-2"/>',
  campaigns: '<path d="M4 10v4l3 .5V9.5Z"/><path d="M7 9.5 18 5v14L7 14.5"/><path d="M8.5 14.8 10 19.5h2.5l-1-4.3M20.5 10v4"/>',
  route: '<circle cx="6" cy="18" r="2.3"/><circle cx="18" cy="6" r="2.3"/><path d="M8.3 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.7"/>',
  swap: '<path d="M7 4.5 3.5 8 7 11.5M3.5 8h13M17 12.5l3.5 3.5-3.5 3.5M20.5 16h-13"/>',
  send: '<path d="M20.5 3.5 10 14M20.5 3.5l-6.5 17-4-6.5-6.5-4Z"/>',
  layers: '<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1-3.6 3.9-5.5 7.5-5.5s6.5 1.9 7.5 5.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', more: '<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'
};
const I = (n, sw = 1.8) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

/* ---------- derived numbers: store scope and the 15-minute clock ---------- */
const now = () => Date.now();
const ctx = Q.ctx;
const inStore = o => ctx.store === 'all' || o.store === ctx.store;
const inScope = sid => ctx.store === 'all' || sid === ctx.store;
const S = () => ctx.store === 'all' ? Q.orders : Q.orders.filter(inStore);
const scopedStores = () => Q.stores.filter(s => inScope(s.id));
const isActive = o => o.status === 'new' || o.status === 'accepted' || o.status === 'packing' || o.status === 'out';
const STAGES = ['new', 'accepted', 'packing', 'out'];
const elapsed = o => (now() - o.t) / MIN;
const stageStart = o => ({ new: o.t, accepted: o.ts.acc, packing: o.ts.pack, out: o.ts.out }[o.status] || o.t);
const inStage = o => Math.max(0, (now() - stageStart(o)) / MIN);
const rideStd = o => 3.6 + o.dist * 2.1;
const stdOf = (o, k) => k === 'out' ? rideStd(o) : Q.stageStd[k];
const delMin = o => (o.ts.del - o.t) / MIN;
function eta(o) {
  if (o.status === 'delivered') return delMin(o);
  if (!isActive(o)) return 0;
  const i = STAGES.indexOf(o.status);
  let rem = Math.max(.5, stdOf(o, o.status) - inStage(o));
  for (let j = i + 1; j < 4; j++) rem += stdOf(o, STAGES[j]);
  return elapsed(o) + rem;
}
const isLate = o => isActive(o) && elapsed(o) > Q.TARGET;
const isRisk = o => isActive(o) && !isLate(o) && eta(o) > Q.TARGET;
function activeOrders() { const a = [], lim = now() - 3 * 36e5; for (const o of Q.orders) { if (o.t < lim) break; if (isActive(o)) a.push(o); } return a; }
const scopedActive = () => activeOrders().filter(inStore);
const today = () => S().filter(o => o.t >= Q.today0);
const lastWeekSameTime = () => S().filter(o => o.t >= Q.today0 - 7 * DAY && o.t <= now() - 7 * DAY);
const gmv = list => list.reduce((a, o) => a + (o.status === 'cancelled' ? 0 : o.total), 0);
let _sold = null, _soldKey = '';
function soldMap() { const k = ctx.store + ':' + Q.orders.length; if (k !== _soldKey) { _soldKey = k; _sold = new Map(); for (const o of today()) if (o.status !== 'cancelled') for (const it of o.items) _sold.set(it.p, (_sold.get(it.p) || 0) + it.q); } return _sold; }
const storeName = id => Q.storeById[id].name;
const scopeName = () => ctx.store === 'all' ? 'All stores' : Q.storeById[ctx.store].full;
const fmtMS = m => { const s = Math.max(0, Math.round(m * 60)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmtMin = m => m < 1 ? 'under 1 min' : Math.floor(m) + ' min';
const pct = (a, b) => b ? a / b * 100 : 0;
const storeKm = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) * 1.15;
/* store load and riders */
const storeActive = sid => activeOrders().filter(o => o.store === sid);
const load = s => Math.round(storeActive(s.id).length / s.cap * 100);
function riderState(r) { if (!r.onShift) return 'off'; if (r.brk) return 'break'; const a = activeOrders().find(o => o.rid === r.id); if (!a) return 'free'; return a.status === 'out' ? 'delivering' : 'assigned'; }
const RSTATE = { free: ['Free', 'delivered'], assigned: ['Heading to store', 'packing'], delivering: ['On delivery', 'out'], break: ['On break', 'refunded'], off: ['Off shift', 'mute'] };
function autoAssign(o) { const r = Q.riders.filter(x => x.store === o.store && riderState(x) === 'free').sort((a, b) => a.km - b.km)[0]; if (r) { o.rid = r.id; o.rider = r.name; } return r; }
/* shelf slotting: the fastest movers sit closest to the packing bench */
const velocity = (() => { const m = new Map(); Q.live().forEach(p => m.set(p.id, 0)); for (const o of Q.orders) for (const it of o.items) m.set(it.p, m.get(it.p) + it.q); return m; })();
const SHELF = (() => { const r = [...velocity].sort((a, b) => b[1] - a[1]); const m = new Map(); r.forEach(([id], i) => { const z = i < 10 ? 'A' : i < 24 ? 'B' : 'C'; const n = i < 10 ? i + 1 : i < 24 ? i - 9 : i - 23; m.set(id, { z, code: z + n, rank: i + 1 }); }); return m; })();
const shelfOf = id => { if (!SHELF.has(id)) { const n = SHELF.size; SHELF.set(id, { z: 'C', code: 'C' + (n - 23), rank: n + 1 }); velocity.set(id, velocity.get(id) || 0); } return SHELF.get(id); };   /* products added later go to the back, zone C */
function stockOuts() { const r = []; for (const p of Q.live()) if (p.on) for (const s of scopedStores()) if (p.st[s.id] === 0) r.push({ p, s }); return r; }

function ago(t) {
  const m = Math.floor((now() - t) / MIN);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const d = new Date(t);
  const hm = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (t >= Q.today0) return hm;
  if (t >= Q.today0 - DAY) return 'Yesterday ' + hm;
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ', ' + hm;
}
const mins = t => Math.floor((now() - t) / MIN);

/* ---------- menu ---------- */
const NAV = [
  ['Today', [['overview', 'Home'], ['orders', 'Orders'], ['payments', 'Payments']]],
  ['Products', [['products', 'Products and prices'], ['categories', 'Categories'], ['inventory', 'Stock']]],
  ['Marketing', [['appHome', 'App home screen'], ['offers', 'Offers'], ['flyer', 'Weekly flyer'], ['campaigns', 'Campaigns']]],
  ['Customers', [['customers', 'Customers'], ['support', 'Support']]],
  ['Delivery', [['stores', 'Stores and zones'], ['riders', 'Riders'], ['staff', 'Store staff']]],
  ['Setup', [['settings', 'Delivery rules']]]
];
/* one line per page: shown in the guide and as the menu hover hint */
const DESC = {
  overview: 'What needs you right now, and how sales are going',
  orders: 'Every order: accept, follow, refund or move it',
  payments: 'Money in, refunds, and cash still with riders',
  products: 'Add products, set prices, show or hide them in the app',
  categories: 'The aisles in the app and their order',
  inventory: 'Stock on the shelves, reorders and expiry dates',
  appHome: 'Banners, the flash sale and the product bands customers see first',
  offers: 'Discounts and flash sales shown in the app',
  flyer: 'The weekly printed flyer customers can flip and tap',
  campaigns: 'Push messages and coupons to groups of customers',
  customers: 'Who buys, how often, and who has stopped',
  support: 'Complaints and refund requests, linked to orders',
  stores: 'The dark stores, the areas each one serves, and their load',
  riders: 'Who is on shift, where they are, and what they earn',
  staff: 'Pickers and packers, shifts and speed',
  settings: 'Delivery targets and how orders are handed out'
};
const GROUP = Object.fromEntries(NAV.flatMap(([g, items]) => items.map(([k]) => [k, g])));
const LABEL = Object.fromEntries(NAV.flatMap(g => g[1]));
const nav = $('#nav'), pill = $('#pill');
nav.insertAdjacentHTML('beforeend', NAV.map(([g, items]) => `<div class="nav-group">${g}</div>` + items.map(([k, l]) => `<a href="#${k}" data-k="${k}" data-tip="${l}" title="${DESC[k] || ''}">${I(k)}<span>${l}</span>${k === 'orders' ? '<b class="count" id="navCount"></b>' : ''}</a>`).join('')).join(''));
$('#tabbar').innerHTML = [['overview', 'Home'], ['orders', 'Orders'], ['products', 'Products'], ['customers', 'Customers']].map(([k, l]) => `<a href="#${k}" data-k="${k}">${I(k)}${l}</a>`).join('') + `<a href="#" id="tbSearch">${I('search')}Search</a>`;

function movePill(k) {
  const a = $(`a[data-k="${k}"]`, nav);
  $$('a', nav).forEach(x => x.removeAttribute('aria-current'));
  $$('a', $('#tabbar')).forEach(x => x.dataset.k === k ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  if (!a) { pill.style.opacity = 0; return; }
  a.setAttribute('aria-current', 'page');
  pill.style.opacity = 1;
  pill.style.transform = `translateY(${a.offsetTop}px)`;
}
// tooltips when the menu is folded
const tip = $('#tip');
nav.addEventListener('mouseover', e => {
  const a = e.target.closest('a'); if (!a || getComputedStyle(a.querySelector('span')).display !== 'none') return tip.classList.remove('on');
  const r = a.getBoundingClientRect(); tip.textContent = a.dataset.tip; tip.style.left = r.right + 10 + 'px'; tip.style.top = r.top + r.height / 2 - 15 + 'px'; tip.classList.add('on');
});
nav.addEventListener('mouseleave', () => tip.classList.remove('on'));
function fold() {
  const html = document.documentElement; const v = html.dataset.rail === 'icons' ? 'full' : 'icons';
  const go = () => { html.dataset.rail = v; try { localStorage.setItem('qa-rail', v); } catch (e) {} setTimeout(() => movePill(route.k), 30); };
  go();
}
$('#fold').addEventListener('click', fold);

/* live toggle */
const liveSw = $('#liveSw');
const syncLive = () => { const on = ctx.store === 'all' ? $('#live').dataset.on === '1' : Q.storeById[ctx.store].open; liveSw.setAttribute('aria-checked', on); $('#live').dataset.on = on ? 1 : 0; $('#live .lbl').textContent = on ? 'Accepting orders' : ctx.store === 'all' ? 'All stores paused' : 'Store paused'; };
liveSw.addEventListener('click', () => { const on = liveSw.getAttribute('aria-checked') !== 'true'; if (ctx.store === 'all') Q.stores.forEach(s => { s.open = on; }); else Q.storeById[ctx.store].open = on; $('#live').dataset.on = on ? 1 : 0; syncLive(); if (ovLive) ovLive(); });

/* store switcher: every screen reads the chosen store */
const sw = $('#storeSw'), swMenu = $('#storeMenu');
try { const s = localStorage.getItem('qa-store'); if (s && (s === 'all' || Q.storeById[s])) ctx.store = s; } catch (e) {}
function drawStoreSw() {
  $('#storeName').textContent = ctx.store === 'all' ? 'All stores' : Q.storeById[ctx.store].name;
  swMenu.innerHTML = [['all', 'All stores', `${Q.stores.length} dark stores, Sharjah`]].concat(Q.stores.map(s => [s.id, s.full, `${s.zone.length} areas · ${load(s)}% load`])).map(([id, n, sub]) => `<button role="option" data-s="${id}" aria-selected="${ctx.store === id}">${I(id === 'all' ? 'layers' : 'stores')}<span><b>${n}</b><span>${sub}</span></span>${ctx.store === id ? I('check', 2.2) : ''}</button>`).join('');
}
const closeSw = () => { swMenu.classList.remove('on'); sw.setAttribute('aria-expanded', 'false'); };
sw.addEventListener('click', e => { e.stopPropagation(); const on = !swMenu.classList.contains('on'); if (on) drawStoreSw(); swMenu.classList.toggle('on', on); sw.setAttribute('aria-expanded', on); });
swMenu.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; ctx.store = b.dataset.s; try { localStorage.setItem('qa-store', ctx.store); } catch (er) {} closeSw(); drawStoreSw(); syncLive(); closeSheet(); render(true); updateCounts(); });
document.addEventListener('click', e => { if (!e.target.closest('.store-sw')) closeSw(); });

/* ---------- notifications: the bell lists what needs someone now, each line opens the right page ---------- */
const bell = $('[aria-label="Notifications"]');
const notifBox = document.createElement('div'); notifBox.className = 'notif'; notifBox.id = 'notif'; notifBox.setAttribute('role', 'dialog'); notifBox.setAttribute('aria-label', 'Notifications'); document.body.append(notifBox);
function notifItems() {
  const act = scopedActive(), late = act.filter(isLate), risk = act.filter(isRisk), outs = stockOuts();
  const tk = Q.tickets.filter(t => t.status === 'open' && (ctx.store === 'all' || (byId(t.oid) || {}).store === ctx.store));
  const over = scopedStores().filter(x => load(x) >= Q.overload);
  const L = [];
  late.slice(0, 3).forEach(o => L.push(['bad', `#orders?f=late`, `${o.id} is late`, `${o.cust} · ${fmtMin(elapsed(o))} since it was placed`, o.id]));
  if (late.length > 3) L.push(['bad', '#orders?f=late', `${late.length - 3} more late orders`, 'Open the late list']);
  if (risk.length) L.push(['warn', '#orders?f=late', `${risk.length} order${risk.length > 1 ? 's' : ''} at risk`, 'Likely to go past 15 minutes']);
  over.forEach(x => L.push(['warn', '#stores', `${x.name} is overloaded`, `${load(x)}% load. Reroute or call in a picker`]));
  if (outs.length) L.push(['warn', '#inventory?f=out', `${outs.length} item${outs.length > 1 ? 's' : ''} out of stock`, `${outs.slice(0, 2).map(x => x.p.name).join(', ')}${outs.length > 2 ? '…' : ''}`]);
  if (tk.length) L.push(['info', '#support', `${tk.length} open support ticket${tk.length > 1 ? 's' : ''}`, 'Refunds and complaints waiting for a reply']);
  return L;
}
function drawNotif() {
  const L = notifItems();
  notifBox.innerHTML = `<div class="notif-h"><b>Needs attention</b><span>${L.length ? L.length + ' item' + (L.length > 1 ? 's' : '') : ''}</span></div>${L.length ? `<div class="notif-l">${L.map(([t, href, h, sub, oid]) => `<a href="${href}" class="n-${t}"${oid ? ` data-oid="${oid}"` : ''}><i></i><span><b>${esc(h)}</b><small>${esc(sub)}</small></span></a>`).join('')}</div>` : `<p class="notif-e">All clear. Nothing needs you right now.</p>`}`;
}
const closeNotif = () => { notifBox.classList.remove('on'); bell.setAttribute('aria-expanded', 'false'); };
bell.setAttribute('aria-expanded', 'false'); bell.setAttribute('aria-haspopup', 'dialog');
bell.addEventListener('click', e => { e.stopPropagation(); const on = !notifBox.classList.contains('on'); if (on) { drawNotif(); const r = bell.getBoundingClientRect(); notifBox.style.top = r.bottom + 8 + 'px'; notifBox.style.right = Math.max(10, innerWidth - r.right) + 'px'; } notifBox.classList.toggle('on', on); bell.setAttribute('aria-expanded', on); });
notifBox.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; closeNotif(); if (a.dataset.oid) { e.preventDefault(); location.hash = '#orders?f=late'; setTimeout(() => openOrder(a.dataset.oid), 350); } });
document.addEventListener('click', e => { if (!e.target.closest('#notif')) closeNotif(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeNotif(); });
const syncBell = () => { const n = notifItems().filter(x => x[0] === 'bad').length; const b = $('.badge', bell); if (b) b.hidden = !notifItems().length; bell.setAttribute('aria-label', `Notifications${n ? ', ' + n + ' urgent' : ''}`); };

/* ---------- router ---------- */
let route = { k: 'overview', q: {} };
function parse() { const [k, qs] = (location.hash.slice(1) || 'overview').split('?'); return { k: LABEL[k] ? k : 'overview', q: Object.fromEntries(new URLSearchParams(qs || '')) }; }
function render() {
  route = parse();
  const draw = () => { cleanup(); $('#view').innerHTML = ''; delete $('#view').dataset.ov; (VIEWS[route.k] || placeholder)($('#view'), route.q); eyebrow(); $('#main').scrollTop = 0; movePill(route.k); document.title = LABEL[route.k] + ', Quick admin'; };
  if (document.startViewTransition && !reduce && !document.hidden && window.innerWidth > 760 && !first) {
    /* the fade only runs once this frame is drawing; while the page (or a demo frame) is still starting up it can wait for
       seconds, so if the swap has not happened in 300 ms, do it straight away without the fade */
    let done = false; const go = () => { if (done) return; done = true; draw(); };
    const vt = document.startViewTransition(go);
    setTimeout(() => { if (!done) { try { vt.skipTransition(); } catch (e) { } go(); } }, 300);
  }
  else { pill.style.transition = 'none'; draw(); requestAnimationFrame(() => requestAnimationFrame(() => { pill.style.transition = ''; })); }
  first = false;
}
let first = true;
new MutationObserver(() => eyebrow()).observe(document.getElementById('view'), { childList: true });
/* the guide: how an order moves through the panel, and what each menu item is for */
const FLOW = [
  ['orders', 'An order comes in', 'It appears in Orders and on Home. Accept it, or turn on auto-accept.'],
  ['orders', 'The store picks and packs', 'The picker follows the shelf-order list. Each step runs on the 15-minute clock.'],
  ['riders', 'A rider takes it', 'The nearest free rider gets it and the customer sees them on the map.'],
  ['payments', 'The customer pays', 'Card is paid in the app. Cash and any tip are collected at the door.'],
  ['customers', 'They rate and come back', 'Ratings, repeat orders and who has stopped ordering show in Customers.']
];
function openGuide() {
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>How this admin works</h3><p>Follow one order from the app to the door, then find any page.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b guide"><p class="sec-t">An order, step by step</p><ol class="g-flow">${FLOW.map(([k, t, d], i) => `<li><a href="#${k}"><i>${i + 1}</i><span><b>${t}</b><small>${d}</small></span></a></li>`).join('')}</ol>
  <p class="sec-t" style="margin-top:22px">Where things are</p>${NAV.map(([g, items]) => `<div class="g-grp"><h4>${g}</h4>${items.map(([k, l]) => `<a href="#${k}">${I(k)}<span><b>${l}</b><small>${DESC[k] || ''}</small></span></a>`).join('')}</div>`).join('')}
  <p class="g-tip">Tip: press Ctrl K anywhere to jump to an order, customer, product or page.</p></div>`, () => { $('.guide').addEventListener('click', e => { if (e.target.closest('a')) closeSheet(); }); });
}
$('#guideBtn').addEventListener('click', openGuide);
function eyebrow() { const h = $('#view .head h1'); if (h && !h.parentNode.querySelector('.eyebrow')) h.insertAdjacentHTML('beforebegin', `<span class="eyebrow">${route.k === 'overview' ? 'Home' : GROUP[route.k] + ' · ' + LABEL[route.k]}</span>`); }
let cleanups = [];
const cleanup = () => { cleanups.forEach(f => f()); cleanups = []; if (window.QA) QA.onChange = null; };
addEventListener('hashchange', render);
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { if (route.k === 'overview' || route.k === 'payments') { cleanup(); $('#view').innerHTML = ''; VIEWS[route.k]($('#view'), route.q); eyebrow(); } movePill(route.k); }, 200); });

/* ---------- small parts ---------- */
const chip = s => `<span class="chip ${s}"><i></i>${{ new: 'Placed', accepted: 'Picking', packing: 'Packed', out: 'Out for delivery', delivered: 'Delivered', cancelled: 'Cancelled', captured: 'Paid', pending: 'Collect on delivery', refunded: 'Refunded', partial: 'Part refunded', failed: 'Failed' }[s]}</span>`;
const tag = (cls, label) => `<span class="chip ${cls}"><i></i>${label}</span>`;
const payTag = m => `<span class="pay" style="--c:${Q.methodColor[m]}"><i></i>${Q.methodName[m]}</span>`;
const delta = (a, b) => { const d = b ? (a - b) / b * 100 : 0; const up = d >= 0; return `<span class="delta ${up ? 'up' : 'down'}">${I(up ? 'up' : 'down', 2.4)}${Math.abs(d).toFixed(1)}%</span>`; };
function countUp(el) {
  const to = +el.dataset.to, fmt = el.dataset.f; const f = v => fmt === 'aed' ? nf.format(Math.round(v)) : fmt === 'aed2' ? nf2.format(v) : fmt === 'pct' ? v.toFixed(1) : nf.format(Math.round(v));
  if (reduce) { el.textContent = f(to); return; }
  const t0 = performance.now(), d = 1100;
  const step = t => { const p = Math.min(1, (t - t0) / d); el.textContent = f(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const niceMax = v => { const e = Math.pow(10, Math.floor(Math.log10(v || 1))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };

function spark(vals, color = 'var(--g)') {
  const w = 96, h = 32, mx = Math.max(...vals), mn = Math.min(...vals);
  const pts = vals.map((v, i) => [i / (vals.length - 1) * w, h - 3 - (v - mn) / (mx - mn || 1) * (h - 6)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="draw" style="--len:200"/><circle cx="${last[0]}" cy="${last[1]}" r="3" fill="${color}" stroke="#fff" stroke-width="1.5"/></svg>`;
}

/* line chart with crosshair */
function lineChart(el, { series, labels, fmt, h = 240 }) {
  const W = Math.max(280, el.clientWidth), L = 40, R = 8, T = 10, B = 26, pw = W - L - R, ph = h - T - B;
  const raw = Math.max(...series.flatMap(s => s.values.filter(v => v != null))) * 1.08;
  const stp = niceMax(raw / 4) < raw / 4 ? niceMax(raw / 4) * 2 : niceMax(raw / 4);
  const mx = Math.ceil(raw / stp) * stp;
  const x = i => L + i / (labels.length - 1) * pw, y = v => T + ph - v / mx * ph;
  const ticks = []; for (let t = 0; t <= mx + 1e-9; t += stp) ticks.push(t);
  let svg = `<svg viewBox="0 0 ${W} ${h}" height="${h}" role="img" aria-label="${esc(series.map(s => s.name).join(' vs '))}"><g class="axis">`;
  ticks.forEach(t => { svg += `<line class="${t ? 'gridl' : 'base'}" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${short(t)}</text>`; });
  labels.forEach((l, i) => { if (l) svg += `<text x="${x(i)}" y="${h - 6}" text-anchor="middle">${l}</text>`; });
  svg += '</g>';
  series.forEach((s, si) => {
    const pts = s.values.map((v, i) => v == null ? null : [x(i), y(v)]).filter(Boolean);
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
    if (!pts.length) return;
    if (s.area) svg += `<path d="${d}L${pts[pts.length - 1][0]} ${y(0)}L${pts[0][0]} ${y(0)}Z" fill="${s.color}" fill-opacity=".1" class="fadein"/>`;
    svg += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${s.dashed ? 'stroke-dasharray="5 5"' : `class="draw" style="--len:${Math.ceil(pw * 2.4)}"`}/>`;
    if (s.end) { const p = pts[pts.length - 1]; svg += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${s.color}" stroke="#fff" stroke-width="2" class="fadein"/>`; }
  });
  svg += `<line class="cross" x1="0" x2="0" y1="${T}" y2="${T + ph}"/>` + series.map((s, i) => `<circle class="cdot" data-i="${i}" r="4.5" fill="${s.color}" stroke="#fff" stroke-width="2" style="opacity:0"/>`).join('') + `<rect class="hit" x="${L}" y="${T}" width="${pw}" height="${ph}"/></svg><div class="ttip"></div>`;
  el.innerHTML = svg;
  const cross = $('.cross', el), tt = $('.ttip', el), dots = $$('.cdot', el);
  $('.hit', el).addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect(); const sx = (e.clientX - r.left) * (W / r.width);
    const i = Math.max(0, Math.min(labels.length - 1, Math.round((sx - L) / pw * (labels.length - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.style.opacity = 1;
    series.forEach((s, si) => { const v = s.values[i]; const dt = dots[si]; if (v == null) { dt.style.opacity = 0; return; } dt.setAttribute('cx', x(i)); dt.setAttribute('cy', y(v)); dt.style.opacity = 1; });
    tt.innerHTML = `<div class="tt">${s0(i)}</div>` + series.map(s => s.values[i] == null ? '' : `<div class="row" style="--c:${s.color}"><i></i>${s.name}<b>${fmt(s.values[i])}</b></div>`).join('');
    const px = x(i) / W * r.width; tt.style.left = Math.min(r.width - 170, px + 14) + 'px'; tt.style.top = '8px'; tt.classList.add('on');
  });
  $('.hit', el).addEventListener('mouseleave', () => { cross.style.opacity = 0; dots.forEach(d => d.style.opacity = 0); tt.classList.remove('on'); });
  function s0(i) { return series.tip ? series.tip(i) : labels.full ? labels.full[i] : labels[i]; }
}

/* bar chart, single hue, 4px rounded data end */
function barChart(el, { values, labels, full, fmt, h = 220, color = 'var(--g)', hiLast = true, colors = null, name = 'Revenue', mark = null }) {
  const W = Math.max(280, el.clientWidth), L = 40, R = 4, T = 10, B = 26, pw = W - L - R, ph = h - T - B;
  const mx = niceMax(Math.max(...values) * 1.08), n = values.length, slot = pw / n, bw = Math.max(6, slot - Math.max(2, slot * .28));
  const y = v => T + ph - v / mx * ph;
  let svg = `<svg viewBox="0 0 ${W} ${h}" height="${h}" role="img" aria-label="bar chart"><g class="axis">`;
  [0, .5, 1].forEach(f => { const t = f * mx; svg += `<line class="${t ? 'gridl' : 'base'}" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${short(t)}</text>`; });
  labels.forEach((l, i) => { if (l) svg += `<text x="${L + slot * i + slot / 2}" y="${h - 6}" text-anchor="middle">${l}</text>`; });
  svg += '</g><g class="bars">';
  values.forEach((v, i) => {
    const x0 = L + slot * i + (slot - bw) / 2, y0 = y(v), b = y(0), r = Math.min(4, bw / 2, b - y0);
    const d = `M${x0} ${b}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}H${x0 + bw - r}Q${x0 + bw} ${y0} ${x0 + bw} ${y0 + r}V${b}Z`;
    const c = colors ? colors[i] : hiLast && i === n - 1 ? 'var(--g-dd)' : color;
    svg += `<path class="bar-r" data-i="${i}" d="${d}" fill="${c}" style="transform-origin:0 ${b}px;animation:barup .8s var(--spring-soft) ${i * 25}ms both"/>`;
    svg += `<rect data-i="${i}" x="${L + slot * i}" y="${T}" width="${slot}" height="${ph}" fill="transparent"/>`;
  });
  svg += '</g>';
  if (mark) { const mx0 = L + slot * mark.i; svg += `<line x1="${mx0}" x2="${mx0}" y1="${T - 2}" y2="${T + ph}" stroke="var(--ink-2)" stroke-width="1.5" stroke-dasharray="3 3"/><text x="${mx0 + 5}" y="${T + 10}" class="mark-t">${mark.label}</text>`; }
  svg += '</svg><div class="ttip"></div>';
  el.innerHTML = svg;
  const tt = $('.ttip', el);
  $('.bars', el).addEventListener('mousemove', e => {
    const i = e.target.dataset.i; if (i == null) return;
    const r = el.getBoundingClientRect(); const px = (L + slot * i + slot / 2) / W * r.width;
    tt.innerHTML = `<div class="tt">${full[i]}</div><div class="row" style="--c:${colors ? colors[i] : color}"><i></i>${name}<b>${fmt(values[i])}</b></div>`;
    tt.style.left = Math.min(r.width - 170, Math.max(0, px - 75)) + 'px'; tt.style.top = Math.max(0, y(values[i]) / h * r.height - 70) + 'px'; tt.classList.add('on');
    $$('.bar-r', el).forEach(p => p.style.opacity = p.dataset.i === i ? 1 : '');
  });
  $('.bars', el).addEventListener('mouseleave', () => tt.classList.remove('on'));
}
const st = document.createElement('style'); st.textContent = '@keyframes barup{from{transform:scaleY(0)}}'; document.head.append(st);

/* ---------- LIVE OPERATIONS ---------- */
let ovLive = null;
function storeCard(s) {
  const a = storeActive(s.id), L = Math.round(a.length / s.cap * 100);
  const rs = Q.riders.filter(r => r.store === s.id), free = rs.filter(r => riderState(r) === 'free').length, on = rs.filter(r => r.onShift && !r.brk).length;
  const pk = Q.staff.filter(e => e.store === s.id && e.role === 'Picker' && e.onShift).length;
  const d = []; for (const o of Q.orders) { if (o.t < Q.today0) break; if (o.store === s.id && o.status === 'delivered') d.push(o); }
  const avg = d.length ? d.reduce((x, o) => x + delMin(o), 0) / d.length : 0;
  const state = !s.open ? 'paused' : L >= Q.overload ? 'over' : L >= 60 ? 'busy' : 'ok';
  const lab = { paused: ['Paused', 'mute'], over: ['Overloaded', 'cancelled'], busy: ['Busy', 'packing'], ok: ['Normal', 'delivered'] }[state];
  const alt = state === 'over' && !s.reroute ? Q.stores.filter(x => x.id !== s.id && x.open).map(x => ({ x, km: storeKm(s, x), L: load(x) })).filter(y => y.L < 60).sort((p, q) => p.km - q.km)[0] : null;
  return `<div class="card scard s-${state}" data-s="${s.id}">
    <div class="sh"><span class="ic">${I('stores')}</span><div class="nm"><b>${s.name}</b><span>${s.zone.length} areas · ${s.hours}</span></div>${tag(lab[1], lab[0])}</div>
    <div class="ld"><b class="num">${L}%</b><span>load, ${a.length} open of ${s.cap}</span></div>
    <div class="lbar"><b style="width:${Math.min(100, L)}%"></b><i style="left:${Q.overload}%"></i></div>
    <dl class="mini"><div><dt>Pickers</dt><dd class="num">${pk}</dd></div><div><dt>Riders free</dt><dd class="num">${free} of ${on}</dd></div><div><dt>Avg today</dt><dd class="num">${fmtMS(avg)}</dd></div></dl>
    ${s.reroute ? `<div class="alert-in ok">${I('route')}<span>New orders for ${s.name} now go to ${storeName(s.reroute)}</span><button class="btn btn-sm btn-ghost" data-unroute="${s.id}">Stop</button></div>`
      : alt ? `<div class="alert-in">${I('alert')}<span>Over capacity. ${alt.x.name} is ${alt.km.toFixed(1)} km away at ${alt.L}% load.</span><button class="btn btn-sm btn-pri" data-reroute="${s.id}" data-to="${alt.x.id}">Reroute to ${alt.x.name}</button></div>`
      : state === 'over' ? `<div class="alert-in">${I('alert')}<span>Over capacity and every nearby store is busy. Call in a picker.</span></div>` : ''}
  </div>`;
}
function bindStores(host, redraw) {
  host.addEventListener('click', e => {
    const b = e.target.closest('[data-reroute]'); if (b) { Q.storeById[b.dataset.reroute].reroute = b.dataset.to; redraw(); return; }
    const u = e.target.closest('[data-unroute]'); if (u) { Q.storeById[u.dataset.unroute].reroute = null; redraw(); }
  });
}
function overview(v, q) {
  const tab = q && q.tab === 'trends' ? 'trends' : 'now'; v.dataset.ov = tab;
  const T = today(), LW = lastWeekSameTime();
  const tG = gmv(T), lG = gmv(LW), tN = T.length, lN = LW.length;
  const tA = tG / Math.max(1, T.filter(o => o.status !== 'cancelled').length), lA = lG / Math.max(1, LW.filter(o => o.status !== 'cancelled').length);
  const SS = S();
  const days = [...Array(8)].map((_, i) => SS.filter(o => o.t >= Q.today0 - (7 - i) * DAY && o.t < Q.today0 - (6 - i) * DAY));
  const onT = list => { const d = list.filter(o => o.status === 'delivered'); return pct(d.filter(o => delMin(o) <= Q.TARGET).length, d.length); };
  const hello = new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const dateStr = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  v.innerHTML = `
  <div class="head rise"><div><h1>${hello}${ctx.store === 'all' ? '' : ', ' + storeName(ctx.store) + ' team'}</h1><p>${dateStr} · ${scopeName()} · <b class="num" style="color:var(--ink)">${nf.format(tN)}</b> orders so far</p></div><div class="sp"></div>
    <button class="btn btn-ghost" id="ovExp">${I('download')}Export today's orders</button></div>
  <div class="tabs ov-tabs rise" style="--i:1" role="tablist"><button class="tab" role="tab" data-ovt="now" aria-selected="${tab === 'now'}">Right now</button><button class="tab" role="tab" data-ovt="trends" aria-selected="${tab === 'trends'}">Sales and trends</button></div>
  <section data-ov="now" class="attn rise" style="--i:1" aria-label="Needs attention" id="attn"></section>
  <div data-ov="now" class="card-h mt rise" style="--i:2;margin-bottom:10px"><h2>Orders by status</h2><span class="sub">Live. Every order runs on a 15-minute clock</span><span class="sp"></span><a class="link" href="#orders?view=board">Open board ${I('arrow')}</a></div>
  <section data-ov="now" class="pipe rise" style="--i:2" id="pipe">${['new', 'accepted', 'packing', 'out', 'delivered'].map(s => `<a class="stage" href="#orders?stage=${s}" style="--c:${Q.stageColor[s]}" data-stage="${s}"><span class="l"><i></i>${Q.stageName[s]}${s !== 'delivered' ? `<span class="tgt" title="Target">${Q.stageStd[s]} min</span>` : ''}</span><div class="v num" data-st="${s}">0</div><div class="m"></div><div class="bar"><b style="--w:4%"></b></div></a>`).join('')}</section>
  <div data-ov="now" class="card-h mt rise" style="--i:3;margin-bottom:10px"><h2>15-minute promise</h2><span class="sub">Placed to doorstep</span><span class="sp"></span><a class="link" href="#settings">Targets per step ${I('arrow')}</a></div>
  <section data-ov="now" class="grid g-chart rise" style="--i:3">
    <div class="card"><div class="pk" id="pk"></div>
      <div class="card-h" style="margin-top:16px"><h2 class="h-s">Delivery times today</h2><span class="sp"></span><div class="legend"><span style="--c:var(--g)"><i></i>Within 15 min</span><span style="--c:var(--s2)"><i></i>Over 15 min</span></div></div>
      <div class="chart" id="cDist"></div><div class="steps" id="steps"></div></div>
    <div class="card"><div class="card-h"><h2>At risk right now</h2><span class="sp"></span><span class="sub" id="riskN"></span></div><div class="list" id="riskL"></div></div>
  </section>
  <div data-ov="now" class="card-h mt rise" style="--i:4;margin-bottom:10px"><h2>Dark stores right now</h2><span class="sub">Load is open orders against what the pickers on shift can handle</span><span class="sp"></span><a class="link" href="#stores">Manage stores ${I('arrow')}</a></div>
  <section data-ov="now" class="grid g4 rise" style="--i:4" id="storesRow"></section>
  <section data-ov="now" class="grid g-half mt">
      <div class="card rise" style="--i:6"><div class="card-h"><h2>Rider availability</h2><span class="sp"></span><a class="link" href="#riders">Riders ${I('arrow')}</a></div><div id="ravail"></div></div>
      <div class="card rise" style="--i:7"><div class="card-h"><h2>Stock-outs</h2><span class="sub" id="outsN"></span><span class="sp"></span><a class="link" href="#inventory?f=out">Inventory ${I('arrow')}</a></div><div class="list" id="outs"></div></div>
  </section>
  <section data-ov="trends" class="grid g4 mt">
    ${[['Revenue today', tG, lG, 'aed', days.map(gmv), 'AED'], ['Orders today', tN, lN, 'n', days.map(d => d.length), ''], ['Average basket', tA, lA, 'aed2', days.map(d => gmv(d) / Math.max(1, d.length)), 'AED'], ['Delivered within 15 min', onT(T), onT(LW), 'pct', days.map(onT), '']]
      .map(([l, a, b, f, sp, pre], i) => `<div class="card kpi rise" style="--i:${8 + i}"><div class="top-l">${l}${delta(a, b)}</div><div class="big num">${pre ? `<small>${pre}</small>` : ''}<span data-to="${a}" data-f="${f}">0</span>${f === 'pct' ? '<small style="margin-left:2px">%</small>' : ''}</div><div class="cap"><span>vs last ${new Date(now() - 7 * DAY).toLocaleDateString('en-GB', { weekday: 'long' })}</span>${spark(sp)}</div></div>`).join('')}
  </section>
  <section data-ov="trends" class="grid g-chart mt">
    <div class="card rise" style="--i:12"><div class="card-h"><h2>Orders by hour</h2><span class="sp"></span><div class="legend"><span style="--c:var(--g)"><i></i>Today</span><span style="--c:var(--s-muted)"><i class="dash"></i>Same day last week</span></div></div><div class="chart" id="cHour"></div></div>
    <div class="card rise" style="--i:13"><div class="card-h"><h2>Payment mix</h2><span class="sub">today</span></div><div id="mix"></div></div>
  </section>
  <section data-ov="trends" class="grid g-chart mt">
    <div class="card rise" style="--i:14"><div class="card-h"><h2>Revenue, last 15 days</h2><span class="sp"></span><span class="sub">Today in dark green</span></div><div class="chart" id="cRev"></div></div>
    <div class="card rise" style="--i:15"><div class="card-h"><h2>Top categories</h2><span class="sub">revenue today</span></div><div class="hbars" id="cats"></div></div>
  </section>
  <section data-ov="trends" class="mt">
    <div class="card rise" style="--i:5"><div class="card-h"><h2>Demand by area</h2><span class="sub" id="heatSub"></span><span class="sp"></span><div class="seg" id="heatSeg"><span class="seg-pill"></span><button aria-pressed="true" data-v="hour">Last hour</button><button aria-pressed="false" data-v="today">Today</button></div></div><div id="heat"></div></div>
  </section>
  <div data-ov="now" class="card mt rise" style="--i:16;padding:0"><div class="card-h" style="padding:16px 18px 0"><h2>Latest orders</h2><span class="sp"></span><a class="link" href="#orders">All orders ${I('arrow')}</a></div>
    <div style="padding:0 6px 6px;overflow-x:auto"><table class="tbl"><thead><tr><th>Order</th><th>Customer</th><th class="hide-m">Store</th><th class="right">Total</th><th>Status</th><th class="hide-m">Placed</th></tr></thead><tbody id="latest"></tbody></table></div></div>`;

  $$('[data-to]', v).forEach(countUp);
  $$('[data-ovt]', v).forEach(b => b.addEventListener('click', () => { if (b.dataset.ovt !== tab) location.hash = b.dataset.ovt === 'now' ? '#overview' : '#overview?tab=trends'; }));
  $('#ovExp').addEventListener('click', () => downloadCSV(`quick-orders-${new Date().toISOString().slice(0, 10)}.csv`, [['Order', 'Placed', 'Store', 'Area', 'Customer', 'Items', 'Total AED', 'Payment', 'Status']].concat(today().map(o => [o.id, new Date(o.t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), storeName(o.store), o.area, o.cust, o.items.reduce((a, i) => a + i.q, 0), (+o.total || 0).toFixed(2), Q.methodName[o.method] || '', Q.stageName[o.status] || o.status]))));

  const drawAttn = () => {
    const act = scopedActive(), late = act.filter(isLate).length, risk = act.filter(isRisk).length;
    const over = scopedStores().filter(s => s.open && load(s) >= Q.overload).length;
    const outs = stockOuts().length;
    const rs = Q.riders.filter(r => inScope(r.store)), free = rs.filter(r => riderState(r) === 'free').length, on = rs.filter(r => r.onShift && !r.brk).length;
    const tk = Q.tickets.filter(t => t.status === 'open' && (ctx.store === 'all' || (byId(t.oid) || {}).store === ctx.store)).length;
    $('#attn').innerHTML = [
      ['#orders?f=late', late + risk ? 't-bad' : 't-ok', 'clock', 'Late or at risk', late + risk, `${late} late, ${risk} at risk`],
      ['#stores', over ? 't-bad' : 't-ok', 'stores', 'Stores overloaded', over, over ? 'reroute suggested' : 'all within capacity'],
      ['#inventory?f=out', outs ? 't-warn' : 't-ok', 'box', 'Stock-outs', outs, 'listed items at zero'],
      ['#riders', free ? 't-info' : 't-bad', 'riders', 'Riders free', free, `of ${on} on shift`],
      ['#support', tk ? 't-warn' : 't-ok', 'support', 'Open tickets', tk, 'refunds and complaints']
    ].map(([h, c, ic, t, n, sub]) => `<a href="${h}"><span class="ic ${c}">${I(ic)}</span><span><span class="t">${t}</span><br><span class="v num">${n}</span><span class="t2">${sub}</span></span><span class="go">${I('arrow')}</span></a>`).join('');
  };
  const updPipe = () => {
    const act = scopedActive();
    const mx = Math.max(1, ...STAGES.map(s => act.filter(o => o.status === s).length));
    $$('#pipe .stage').forEach(a => {
      const s = a.dataset.stage, vEl = $('.v', a), m = $('.m', a), b = $('.bar b', a);
      if (s === 'delivered') { rollTo(vEl, nf.format(today().filter(o => o.status === 'delivered').length)); m.textContent = 'today'; b.style.setProperty('--w', '100%'); return; }
      const l = act.filter(o => o.status === s), old = l.length ? Math.max(...l.map(inStage)) : 0, std = stdOf(l[0] || { dist: 1.5 }, s);
      const rk = l.filter(o => isLate(o) || isRisk(o)).length;
      rollTo(vEl, String(l.length));
      m.className = 'm' + (old > std + .5 || rk ? ' late' : '');
      m.textContent = l.length ? `longest ${fmtMin(old)}${rk ? `, ${rk} at risk` : ''}` : 'all clear';
      b.style.setProperty('--w', Math.max(4, l.length / mx * 100) + '%');
    });
  };
  const d = () => today().filter(o => o.status === 'delivered');
  const drawPk = () => {
    const dl = d(), act = scopedActive();
    const avg = dl.length ? dl.reduce((a, o) => a + delMin(o), 0) / dl.length : 0;
    const within = pct(dl.filter(o => delMin(o) <= Q.TARGET).length, dl.length);
    const late = act.filter(isLate).length, risk = act.filter(isRisk).length;
    $('#pk').innerHTML = [['Average time', fmtMS(avg), 'minutes, placed to door', ''], ['Within 15 min', within.toFixed(1) + '%', nf.format(dl.length) + ' delivered today', ''], ['Late now', late, 'past 15 minutes', late ? 'bad' : ''], ['At risk now', risk, 'expected past 15 minutes', risk ? 'warn' : '']]
      .map(([l, val, s, c]) => `<div class="pkx ${c}"><span class="l">${l}</span><b class="num">${val}</b><span class="s">${s}</span></div>`).join('');
  };
  const drawDist = () => {
    const dl = d(); const lo = 7, hi = 19;
    const bins = []; for (let m = lo; m <= hi; m++) bins.push(m);
    const vals = bins.map(m => dl.filter(o => { const x = delMin(o); return m === lo ? x < lo + 1 : m === hi ? x >= hi : x >= m && x < m + 1; }).length);
    const labels = bins.map(m => m === lo ? '<8' : m === hi ? '19+' : m % 2 === 0 ? String(m) : '');
    const full = bins.map(m => m === lo ? 'Under 8 minutes' : m === hi ? '19 minutes or more' : `${m} to ${m + 1} minutes`);
    barChart($('#cDist'), { values: vals, labels, full, fmt: x => nf.format(x) + ' orders', h: 170, colors: bins.map(m => m < 15 ? 'var(--g)' : 'var(--s2)'), name: 'Orders', hiLast: false, mark: { i: 15 - lo, label: '15 min' } });
    const avgS = f => dl.length ? dl.reduce((a, o) => a + f(o), 0) / dl.length : 0;
    const steps = [['Waiting for a picker', avgS(o => (o.ts.acc - o.t) / MIN), Q.stageStd.new], ['Picking', avgS(o => (o.ts.pack - o.ts.acc) / MIN), Q.stageStd.accepted], ['Packed, waiting for rider', avgS(o => (o.ts.out - o.ts.pack) / MIN), Q.stageStd.packing], ['Ride to the door', avgS(o => (o.ts.del - o.ts.out) / MIN), Q.stageStd.out]];
    const smax = Math.max(...steps.map(x => Math.max(x[1], x[2]))) * 1.12;
    $('#steps').innerHTML = `<div class="steps-h"><span>Average time per step</span><span>Target</span></div>` + steps.map(([n, a, t]) => `<div class="stp ${a > t ? 'over' : ''}"><span class="n">${n}</span><span class="track"><b style="--w:${a / smax * 100}%"></b><i style="left:${t / smax * 100}%"></i></span><span class="v num">${fmtMS(a)}</span><span class="t num">${t}:00</span></div>`).join('');
  };
  const whyRisk = o => o.status === 'new' ? 'no picker has started' : o.status === 'accepted' ? `picking for ${fmtMin(inStage(o))}, target ${Q.stageStd.accepted}` : o.status === 'packing' ? (o.rid ? 'rider heading to the store' : 'no rider free yet') : `${o.dist} km ride running long`;
  const drawRisk = () => {
    const l = scopedActive().filter(o => isLate(o) || isRisk(o)).sort((a, b) => eta(b) - eta(a));
    $('#riskN').textContent = l.length ? l.length + ' orders' : '';
    $('#riskL').innerHTML = l.length ? l.slice(0, 7).map(o => `<button class="li li-btn" data-id="${o.id}"><span class="dot ${isLate(o) ? 'bad' : 'warn'}"></span><div class="main-t"><b>${o.id} · ${storeName(o.store)}</b><span>${Q.stageName[o.status]} · ${whyRisk(o)}</span></div><div class="end"><b class="num ${isLate(o) ? 'c-bad' : 'c-warn'}">${Math.floor(elapsed(o))} min</b><span class="s">${isLate(o) ? 'late' : 'expected ' + Math.round(eta(o))}</span></div></button>`).join('') : `<div class="empty">${I('check')}Every open order is on track.</div>`;
  };
  $('#riskL').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (b) openOrder(b.dataset.id); });
  const drawStoresRow = () => { $('#storesRow').innerHTML = scopedStores().map(storeCard).join(''); };
  bindStores($('#storesRow'), () => { drawStoresRow(); drawAttn(); });
  let heatMode = 'hour';
  const RAMP = ['#E8F3EA', '#C6E6CF', '#93CDA5', '#5DB17A', '#14873A', '#0C6A2C'];
  const drawHeat = () => {
    const since = heatMode === 'hour' ? now() - 36e5 : Q.today0;
    const cnt = new Map(Q.areas.map(a => [a, 0]));
    for (const o of Q.orders) { if (o.t < since) break; if (o.status !== 'cancelled' && inStore(o)) cnt.set(o.area, cnt.get(o.area) + 1); }
    const mx = Math.max(1, ...cnt.values());
    const lvl = n => n === 0 ? 0 : Math.min(5, 1 + Math.floor(n / mx * 4.999));
    $('#heatSub').textContent = heatMode === 'hour' ? 'orders in the last hour' : 'orders today';
    $('#heat').innerHTML = `<div class="heat">${Q.areas.map(a => { const p = Q.pos[a], n = cnt.get(a), l = lvl(n), st = Q.stores.find(s => s.area === a); return `<button class="tile l${l}" style="grid-column:${p.c + 1};grid-row:${p.r + 1};--hb:${RAMP[l]}" data-a="${esc(a)}" data-n="${n}"><span class="an">${a}</span><b class="num">${n}</b>${st ? `<span class="pin">${I('stores')}${st.name} store</span>` : ''}</button>`; }).join('')}</div>
      <div class="heat-f"><div class="heat-leg"><span>Fewer</span>${RAMP.map(c => `<i style="background:${c}"></i>`).join('')}<span>More orders</span></div><div class="heat-cap" id="heatCap">Point at an area for detail</div></div>`;
  };
  $('#heat').addEventListener('mouseover', e => { const t = e.target.closest('.tile'); if (!t) return; const a = t.dataset.a, s = Q.storeById[Q.pos[a].store]; $('#heatCap').innerHTML = `<b>${esc(a)}</b>: ${t.dataset.n} orders · served by ${s.name}, ${Q.areaKm(a, s).toFixed(1)} km · ${Q.riders.filter(r => r.store === s.id && riderState(r) === 'free').length} riders free there`; });
  segPill($('#heatSeg')); $('#heatSeg').addEventListener('seg', e => { heatMode = e.detail; drawHeat(); });
  const RK = [['free', 'Free', 'var(--g)'], ['assigned', 'Heading to store', '#D08A00'], ['delivering', 'On delivery', '#0F8C84'], ['break', 'On break', '#B3BCB5']];
  const drawRiders = () => {
    $('#ravail').innerHTML = scopedStores().map(s => { const c = { free: 0, assigned: 0, delivering: 0, break: 0, off: 0 }; Q.riders.filter(r => r.store === s.id).forEach(r => c[riderState(r)]++); return `<div class="ra"><span class="n">${s.name}</span><span class="rbar">${RK.map(([k, , col]) => c[k] ? `<i style="flex:${c[k]};background:${col}" title="${c[k]} ${k}"></i>` : '').join('')}</span><span class="v num ${c.free ? '' : 'c-bad'}">${c.free} free</span></div>`; }).join('')
      + `<div class="legend ra-leg">${RK.map(([, l, col]) => `<span style="--c:${col}"><i></i>${l}</span>`).join('')}</div>`;
  };
  const drawOuts = () => {
    const l = stockOuts(); $('#outsN').textContent = l.length ? l.length + ' items' : '';
    $('#outs').innerHTML = l.length ? l.slice(0, 4).map(({ p, s }) => { const donor = Q.stores.filter(x => x.id !== s.id && p.st[x.id] > p.rop + 10).sort((a, b) => p.st[b.id] - p.st[a.id])[0]; const bk = p.onOrder[s.id]; return `<div class="li"><img src="${p.img}" alt="" width="40" height="40" loading="lazy" decoding="async" style="background:${p.bg}" data-hide-broken><div class="main-t"><b>${p.name}</b><span>Out at ${s.name}${bk ? ' · ' + bk : ''}</span></div><div class="end">${bk ? tag('delivered', 'Booked') : donor ? `<button class="btn btn-ghost btn-sm" data-xfer="${p.id}" data-s="${s.id}" data-from="${donor.id}">Move 12 from ${donor.name}</button>` : `<button class="btn btn-ghost btn-sm" data-po="${p.id}" data-s="${s.id}">Reorder</button>`}</div></div>`; }).join('') : `<div class="empty">${I('check')}Nothing listed is out of stock.</div>`;
  };
  $('#outs').addEventListener('click', e => { const b = e.target.closest('[data-xfer],[data-po]'); if (!b) return; const p = Q.products[b.dataset.xfer || b.dataset.po]; p.onOrder[b.dataset.s] = b.dataset.xfer ? `12 coming from ${storeName(b.dataset.from)} by 20 min` : `supplier delivery booked for 06:00`; drawOuts(); });

  drawAttn(); updPipe(); drawPk(); drawDist(); drawRisk(); drawStoresRow(); drawHeat(); drawRiders(); drawOuts();
  ovLive = () => { drawAttn(); updPipe(); drawPk(); drawRisk(); drawStoresRow(); drawRiders(); };
  cleanups.push(() => { ovLive = null; });

  // orders by hour
  const H = new Date().getHours();
  const hrs = [...Array(24)].map((_, i) => i);
  const byHour = (list, base) => hrs.map(h => list.filter(o => o.t >= base + h * 36e5 && o.t < base + (h + 1) * 36e5).length);
  const lw = SS.filter(o => o.t >= Q.today0 - 7 * DAY && o.t < Q.today0 - 6 * DAY);
  const tv = byHour(T, Q.today0).map((c, i) => hrs[i] <= H ? c : null);
  const lbl = hrs.map(h => h % 3 === 0 ? (h > 12 ? h - 12 + 'pm' : h === 12 ? '12pm' : h === 0 ? '12am' : h + 'am') : '');
  lbl.full = hrs.map(h => `${String(h).padStart(2, '0')}:00 to ${String(h + 1).padStart(2, '0')}:00`);
  lineChart($('#cHour'), { series: [{ name: 'Same day last week', color: 'var(--s-muted)', values: byHour(lw, Q.today0 - 7 * DAY), dashed: true }, { name: 'Today', color: 'var(--g)', values: tv, area: true, end: true }], labels: lbl, fmt: x => nf.format(x) + ' orders' });
  const ord = ['card', 'cod', 'apple', 'wallet'];
  const live = T.filter(o => o.status !== 'cancelled');
  const mixes = ord.map(m => { const l = live.filter(o => o.method === m); return { m, n: l.length, a: gmv(l) }; });
  const tot = Math.max(1, mixes.reduce((a, b) => a + b.n, 0));
  $('#mix').innerHTML = `<div class="mixbar">${mixes.map((x, i) => `<i style="--c:${Q.methodColor[x.m]};width:${x.n / tot * 100}%;animation-delay:${i * 80}ms"></i>`).join('')}</div><div class="mixlist">${mixes.map(x => `<div class="mixrow"><i style="--c:${Q.methodColor[x.m]}"></i><span class="n">${Q.methodName[x.m]}</span><span class="p num">${(x.n / tot * 100).toFixed(1)}%</span><span class="a num">${aed(x.a, 0)}</span></div>`).join('')}</div>`;
  const d15 = [...Array(15)].map((_, i) => Q.today0 - (14 - i) * DAY);
  barChart($('#cRev'), { values: d15.map(x => gmv(SS.filter(o => o.t >= x && o.t < x + DAY))), labels: d15.map((x, i) => i % 2 === 0 || i === 14 ? (i === 14 ? 'Today' : new Date(x).getDate()) : ''), full: d15.map((x, i) => i === 14 ? 'Today so far' : new Date(x).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })), fmt: x => aed(x, 0) });
  const cm = new Map(); for (const o of live) for (const it of o.items) { const p = Q.products[it.p]; cm.set(p.cat, (cm.get(p.cat) || 0) + Q.priceAt(p, o.store) * it.q); }
  const cs = [...cm].sort((a, b) => b[1] - a[1]); const cmax = cs.length ? cs[0][1] : 1;
  $('#cats').innerHTML = cs.map(([n, a], i) => `<div class="hb"><span class="n">${n}</span><span class="track"><b style="--w:${a / cmax * 100}%;animation-delay:${i * 70}ms"></b></span><span class="v num">${short(a)}</span></div>`).join('');
  $('#latest').innerHTML = SS.slice(0, 7).map(rowLatest).join('');
  $('#latest').addEventListener('click', e => { const r = e.target.closest('tr'); if (r) openOrder(r.dataset.id); });
}
const rowLatest = o => `<tr class="r" data-id="${o.id}"><td class="strong">${o.id}</td><td><div class="who"><span class="ini">${o.ini}</span>${o.cust}</div></td><td class="hide-m">${storeName(o.store)}</td><td class="right strong num">${aed(o.total)}</td><td>${chip(o.status)}</td><td class="hide-m">${ago(o.t)}</td></tr>`;

function segPill(seg) {
  const p = $('.seg-pill', seg);
  const set = b => { $$('button', seg).forEach(x => x.setAttribute('aria-pressed', x === b)); p.style.width = b.offsetWidth + 'px'; p.style.transform = `translateX(${b.offsetLeft - 3}px)`; };
  seg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { set(b); seg.dispatchEvent(new CustomEvent('seg', { detail: b.dataset.v || b.textContent })); } });
  requestAnimationFrame(() => set($('[aria-pressed="true"]', seg)));
}

/* ---------- virtual table ---------- */
function vtable(host, { cols, rows, row, rowH = 52, onRow, sel }) {
  host.innerHTML = `<div class="vwrap"><div class="vscroll"><table class="tbl"><thead><tr>${cols.map(c => `<th class="${c.cls || ''}" style="${c.w ? 'width:' + c.w : ''}">${c.sort ? `<button data-s="${c.sort}">${c.label}${I('sort', 2)}</button>` : c.label}</th>`).join('')}</tr></thead><tbody></tbody></table></div><div class="vfoot"><span class="vc num"></span><span style="margin-left:auto">Scroll to load more, rows render as you go</span></div></div>`;
  const sc = $('.vscroll', host), tb = $('tbody', host);
  let data = rows, raf = 0, sortK = null, dir = -1, win = '';
  const draw = force => {
    raf = 0; const top = sc.scrollTop, hh = sc.clientHeight;
    const s = Math.max(0, Math.floor(top / rowH / 6) * 6 - 12), e = Math.min(data.length, s + Math.ceil(hh / rowH) + 24);
    if (force !== true && win === s + ':' + e + ':' + data.length) return; win = s + ':' + e + ':' + data.length;
    let html = `<tr style="height:${s * rowH}px"></tr>`;
    for (let i = s; i < e; i++) html += row(data[i], i);
    html += `<tr style="height:${(data.length - e) * rowH}px"></tr>`;
    tb.innerHTML = html;
    $('.vc', host).textContent = data.length ? `Showing ${nf.format(s + 1)} to ${nf.format(Math.min(e, data.length))} of ${nf.format(data.length)}` : 'No matches';
  };
  sc.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => draw()); }, { passive: true });
  tb.addEventListener('click', e => { const r = e.target.closest('tr[data-id]'); if (r) onRow(r.dataset.id, e); });
  $('thead', host).addEventListener('click', e => {
    const b = e.target.closest('[data-s]'); if (!b) return; const k = b.dataset.s;
    dir = sortK === k ? -dir : -1; sortK = k; data = [...data].sort((a, b2) => (a[k] > b2[k] ? 1 : a[k] < b2[k] ? -1 : 0) * dir); draw(true);
  });
  draw(true);
  return { set(d) { data = d; sc.scrollTop = 0; draw(true); }, draw: () => draw(true), get data() { return data; }, el: sc };
}

/* ---------- LIVE ORDERS ---------- */
const sel = new Set();
let ordersApi = null, boardOn = false;
function orders(v, q) {
  const view = q.view === 'board' ? 'board' : 'table';
  boardOn = view === 'board';
  let stage = q.stage || 'all', method = null, text = '', lateOnly = q.f === 'late';
  const SS = S(), T = today();
  const cnt = s => s === 'all' ? SS.length : SS.filter(o => o.status === s).length;
  const stages = ['all', 'new', 'accepted', 'packing', 'out', 'delivered', 'cancelled'];
  const act = scopedActive();
  v.innerHTML = `
  <div class="head rise"><div><h1>Orders</h1><p>${scopeName()} · ${nf.format(T.length)} today, ${act.length} on the 15-minute clock now. Click any order for details.</p></div><div class="sp"></div>
    <div class="seg" id="vt"><span class="seg-pill"></span><button data-v="table" aria-pressed="${view === 'table'}">Table</button><button data-v="board" aria-pressed="${view === 'board'}">Board</button></div>
    <button class="btn btn-ghost" id="ordExp">${I('download')}Export CSV</button></div>
  <div class="toolbar rise" style="--i:1">
    <div class="tabs" role="tablist" id="stTabs">${stages.map(s => `<button class="tab" role="tab" data-s="${s}" aria-selected="${s === stage}">${s === 'all' ? 'All' : Q.stageName[s]}<span class="c num">${short(cnt(s))}</span></button>`).join('')}</div>
  </div>
  <div class="toolbar rise" style="--i:2">
    <label class="field">${I('search')}<input id="oq" placeholder="Order number, customer or area"></label>
    <button class="fchip" id="lateF" aria-pressed="${lateOnly}">${I('clock', 2)}Late or at risk<span class="fc num">${act.filter(o => isLate(o) || isRisk(o)).length}</span></button>
    ${['card', 'apple', 'cod', 'wallet'].map(m => `<button class="fchip" data-m="${m}" aria-pressed="false">${Q.methodName[m]}</button>`).join('')}
  </div>
  <div id="ohost" class="rise" style="--i:3"></div>
  <div class="bulk" id="bulk"><span id="bulkN"></span><button class="btn b-light" data-b="pick">${I('check', 2)}Start picking</button><button class="btn b-light" data-b="rider">${I('riders')}Auto-assign riders</button><button class="btn b-acc" data-b="clear">Clear</button></div>`;
  segPill($('#vt'));
  $('#vt').addEventListener('seg', e => { location.hash = '#orders' + (e.detail === 'board' ? '?view=board' : ''); });

  const ordCSV = list => downloadCSV(`quick-orders-${new Date().toISOString().slice(0, 10)}.csv`, [['Order', 'Placed', 'Store', 'Area', 'Customer', 'Items', 'Total AED', 'Payment', 'Status']].concat(list.map(o => [o.id, new Date(o.t).toLocaleString('en-GB'), storeName(o.store), o.area, o.cust, o.items.reduce((a, i) => a + i.q, 0), (+o.total || 0).toFixed(2), Q.methodName[o.method] || '', Q.stageName[o.status] || o.status])));
  const filtered = () => S().filter(o => (stage === 'all' || o.status === stage) && (!method || o.method === method) && (!lateOnly || isLate(o) || isRisk(o)) && (!text || (o.id + ' ' + o.cust + ' ' + o.area).toLowerCase().includes(text)));
  const host = $('#ohost');
  if (view === 'table') {
    ordersApi = vtable(host, {
      cols: [{ label: `<span class="cb" role="checkbox" aria-checked="false" id="cbAll" aria-label="Select all">${I('check', 3)}</span>`, w: '44px' }, { label: 'Order', sort: 'id' }, { label: 'Customer', sort: 'cust' }, { label: 'Store', sort: 'store', cls: 'hide-m' }, { label: 'Area', sort: 'area', cls: 'hide-m' }, { label: 'Total', sort: 'total', cls: 'right' }, { label: 'Payment', sort: 'method', cls: 'hide-m' }, { label: 'Status', sort: 'status' }, { label: 'Clock', sort: 't' }, { label: 'Rider', cls: 'hide-m' }],
      rows: filtered(),
      row: o => `<tr class="r ${sel.has(o.id) ? 'sel' : ''} ${o._new ? 'r-in' : ''}" data-id="${o.id}"><td><span class="cb" role="checkbox" aria-checked="${sel.has(o.id)}" aria-label="Select ${o.id}">${I('check', 3)}</span></td><td class="strong">${o.id}</td><td><div class="who"><span class="ini">${o.ini}</span>${o.cust}</div></td><td class="hide-m">${storeName(o.store)}</td><td class="hide-m">${o.area}</td><td class="right strong num">${aed(o.total)}</td><td class="hide-m">${payTag(o.method)}</td><td>${chip(o.status)}</td><td>${clockCell(o)}</td><td class="hide-m">${o.rider || '<span style="color:var(--ink-3)">Not assigned</span>'}</td></tr>`,
      onRow: (id, e) => { if (e.target.closest('.cb')) { sel.has(id) ? sel.delete(id) : sel.add(id); ordersApi.draw(); bulk(); return; } openOrder(id); }
    });
    $('#cbAll').addEventListener('click', e => { e.stopPropagation(); const all = $('#cbAll').getAttribute('aria-checked') !== 'true'; $('#cbAll').setAttribute('aria-checked', all); if (all) ordersApi.data.slice(0, 200).forEach(o => sel.add(o.id)); else sel.clear(); ordersApi.draw(); bulk(); });
  } else drawBoard(host, filtered);
  const refresh = () => { if (view === 'table') ordersApi.set(filtered()); else drawBoard(host, filtered); };
  $('#ordExp').addEventListener('click', () => ordCSV(filtered()));
  ordersRefresh = fresh => { if (view === 'table') { if (fresh && ordersApi.el.scrollTop < 10) ordersApi.set(filtered()); else ordersApi.draw(); } else drawBoard(host, filtered); };
  $('#stTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; stage = b.dataset.s; $$('.tab', v).forEach(x => x.setAttribute('aria-selected', x === b)); refresh(); });
  let tq; $('#oq').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { text = e.target.value.trim().toLowerCase(); refresh(); }, 120); });
  $('#lateF').addEventListener('click', e => { lateOnly = !lateOnly; e.currentTarget.setAttribute('aria-pressed', lateOnly); refresh(); });
  $$('[data-m]', v).forEach(b => b.addEventListener('click', () => { method = method === b.dataset.m ? null : b.dataset.m; $$('[data-m]', v).forEach(x => x.setAttribute('aria-pressed', x.dataset.m === method)); refresh(); }));
  $('#bulk').addEventListener('click', e => {
    const b = e.target.closest('[data-b]'); if (!b) return;
    for (const id of sel) { const o = byId(id); if (!o) continue; if (b.dataset.b === 'pick' && o.status === 'new') advance(o, 'accepted'); if (b.dataset.b === 'rider' && isActive(o) && !o.rid) autoAssign(o); }
    sel.clear(); bulk(); refresh(); updateCounts();
  });
  bulk();
  cleanups.push(() => { ordersApi = null; boardOn = false; ordersRefresh = null; });
}
let ordersRefresh = null;
const clockCell = o => isActive(o) ? `<span class="clk ${isLate(o) ? 'bad' : isRisk(o) ? 'warn' : ''}">${fmtMS(elapsed(o))}${isLate(o) ? ' late' : isRisk(o) ? ' at risk' : ''}</span>` : o.status === 'delivered' ? `<span class="clk done ${delMin(o) > Q.TARGET ? 'over' : ''}">${fmtMS(delMin(o))}</span>` : ago(o.t);
function bulk() { const b = $('#bulk'); if (!b) return; b.classList.toggle('on', sel.size > 0); $('#bulkN').textContent = sel.size + ' selected'; }
const byId = id => Q.orders.find(o => o.id === id);
// move an order on by hand: the timestamps follow so the clock stays honest
function advance(o, to) {
  const t = now(), k = { accepted: 'acc', packing: 'pack', out: 'out', delivered: 'del' };
  const order = ['accepted', 'packing', 'out', 'delivered'];
  o.hold = false;
  for (const s of order) { const key = k[s]; if (order.indexOf(s) <= order.indexOf(to)) { if (o.ts[key] > t) o.ts[key] = t; } else if (o.ts[key] <= t) o.ts[key] = t + 60 * MIN; }
  // keep the rest of the plan ahead of now
  let base = t; for (const s of order.slice(order.indexOf(to) + 1)) { const key = k[s]; base += (s === 'out' ? Q.stageStd.packing : s === 'delivered' ? rideStd(o) : Q.stageStd.accepted) * MIN; o.ts[key] = base; }
  o.status = to;
  if ((to === 'packing' || to === 'out') && !o.rid) autoAssign(o) || forceAssign(o);
  if (to === 'delivered' && o.pay === 'pending') o.pay = 'captured';
}
function forceAssign(o) { const r = Q.riders.filter(x => x.store === o.store && x.onShift).sort((a, b) => a.km - b.km)[0]; if (r) { o.rid = r.id; o.rider = r.name; } }

function drawBoard(host, filtered) {
  const list = filtered().filter(isActive);
  host.innerHTML = `<div class="board">${STAGES.map(s => { const l = list.filter(o => o.status === s).sort((a, b) => a.t - b.t); return `<div class="col" data-col="${s}"><div class="col-h" style="--c:${Q.stageColor[s]}"><i></i>${Q.stageName[s]}<span class="c num">${l.length}</span></div>${l.slice(0, 14).map(o => ocard(o, o._new ? 'enter' : '')).join('')}</div>`; }).join('')}
  <div class="col" data-col="delivered"><div class="col-h" style="--c:${Q.stageColor.delivered}"><i></i>Delivered<span class="c">last hour</span></div>${filtered().filter(o => o.status === 'delivered' && o.ts.del > now() - 36e5).slice(0, 8).map(o => ocard(o)).join('')}</div></div>`;
  host.onclick = e => { const c = e.target.closest('.ocard'); if (c) openOrder(c.dataset.id); };
}
const ocard = (o, cls = '') => `<button class="ocard ${cls} ${isLate(o) ? 'is-late' : isRisk(o) ? 'is-risk' : ''}" data-id="${o.id}"><div class="a"><b>${o.id}</b>${clockCell(o)}</div><div class="n">${o.cust}</div><div class="d">${storeName(o.store)} to ${o.area}, ${o.dist} km · ${o.count} item${o.count > 1 ? 's' : ''}</div>${isActive(o) ? `<div class="pbar"><b style="width:${Math.min(100, elapsed(o) / Q.TARGET * 100)}%"></b></div>` : ''}<div class="f"><b class="num">${aed(o.total)}</b><span class="pay" style="--c:${Q.methodColor[o.method]}"><i></i>${o.rider || { card: 'Card', apple: 'Apple Pay', cod: 'COD', wallet: 'Wallet' }[o.method]}</span></div></button>`;

/* ---------- order sheet ---------- */
const sheet = $('#sheet'), scrim = $('#scrim');
function openSheet(html, bind, oid = null) {
  sheetOid = oid;
  sheet.innerHTML = html;
  sheet.classList.add('on'); scrim.classList.add('on');
  const x = $('#shX'); if (x) x.addEventListener('click', closeSheet);
  if (bind) bind();
}
let sheetOid = null, sheetPanel = null, sheetNote = '';
const hm = t => new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
function promise(o) {
  if (o.status === 'cancelled') return '';
  if (o.status === 'delivered') { const d = delMin(o), ok = d <= Q.TARGET; return `<div class="prom ${ok ? 'ok' : 'bad'}"><div class="prom-t"><b>Delivered in ${fmtMS(d)}</b><span>${ok ? 'Inside the 15-minute promise' : `${fmtMS(d - Q.TARGET)} over the promise`}</span></div><div class="prom-b"><b style="width:${Math.min(100, d / 20 * 100)}%"></b><i style="left:75%"></i></div></div>`; }
  const e = elapsed(o), p = eta(o), cls = isLate(o) ? 'bad' : isRisk(o) ? 'warn' : 'ok';
  return `<div class="prom ${cls}"><div class="prom-t"><b>${fmtMS(e)} on the clock</b><span>${isLate(o) ? 'Past 15 minutes. Call the customer with an update.' : `Expected at the door in about ${Math.max(1, Math.round(p - e))} min, ${isRisk(o) ? 'past the promise' : 'inside the promise'}`}</span></div><div class="prom-b"><b style="width:${Math.min(100, e / 20 * 100)}%"></b><s style="left:${Math.min(100, e / 20 * 100)}%;width:${Math.max(0, Math.min(100, p / 20 * 100) - Math.min(100, e / 20 * 100))}%"></s><i style="left:75%"></i></div><div class="prom-s"><span>0</span><span style="left:75%">15 min</span><span style="left:100%">20</span></div></div>`;
}
function openOrder(id, keep) {
  const o = byId(id); if (!o) return;
  if (!keep || sheetOid !== id) { sheetPanel = null; sheetNote = ''; }
  sheetOid = id;
  const c = Q.custById[o.cid], st = Q.storeById[o.store];
  const canEdit = o.status === 'new' || o.status === 'accepted';
  const next = { new: ['Start picking', 'accepted'], accepted: ['Mark packed', 'packing'], packing: ['Hand to rider', 'out'], out: ['Mark delivered', 'delivered'] }[o.status];
  const items = o.items.map((it, ix) => ({ it, ix, p: Q.products[it.p], sh: shelfOf(it.p) })).sort((a, b) => a.sh.rank - b.sh.rank);
  const picker = Q.staff.find(e => e.store === o.store && e.role === 'Picker') || { secItem: 18 };
  const pickSec = items.reduce((a, x) => a + x.it.q, 0) * picker.secItem;
  const rider = o.rid ? Q.riders.find(r => r.id === o.rid) : null;
  const tgt = [0, Q.stageStd.new, Q.stageStd.new + Q.stageStd.accepted, Q.stageStd.new + Q.stageStd.accepted + Q.stageStd.packing, Q.TARGET];
  const tsl = [o.t, o.ts.acc, o.ts.pack, o.ts.out, o.ts.del];
  const idx = { new: 0, accepted: 1, packing: 2, out: 3, delivered: 4 }[o.status];
  const steps = ['Placed', 'Picker started', 'Packed', 'Rider left the store', 'Delivered'];
  const refundable = o.status === 'delivered' && o.pay !== 'refunded' && o.pay !== 'partial';
  const sub = (x) => Q.live().filter(p => p.cat === x.p.cat && p.id !== x.p.id && p.on && p.st[o.store] > 0 && !o.items.some(y => y.p === p.id)).sort((a, b) => Math.abs(Q.priceAt(a, o.store) - Q.priceAt(x.p, o.store)) - Math.abs(Q.priceAt(b, o.store) - Q.priceAt(x.p, o.store))).slice(0, 3);
  const moveTo = Q.stores.filter(s => s.id !== o.store && s.open).map(s => ({ s, km: Q.areaKm(o.area, s), L: load(s), miss: o.items.filter(it => Q.products[it.p].st[s.id] === 0).length })).sort((a, b) => a.km - b.km);
  const riderOpts = Q.riders.filter(r => r.store === o.store && r.onShift && !r.brk && r.id !== o.rid).map(r => ({ r, s: riderState(r) })).sort((a, b) => (a.s === 'free' ? 0 : 1) - (b.s === 'free' ? 0 : 1) || a.r.km - b.r.km);

  openSheet(`
  <div class="sheet-h"><div style="flex:1"><h3>${o.id}</h3><p>${ago(o.t)} · ${st.name} store to ${o.area}, ${o.dist} km</p><div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">${chip(o.status)}${chip(o.pay)}${o.refundReq ? tag('pending', 'Refund requested') : ''}${isLate(o) ? tag('cancelled', 'Late') : isRisk(o) ? tag('packing', 'At risk') : ''}</div></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b">
    ${promise(o)}
    ${sheetNote ? `<div class="note-ok">${I('check', 2.2)}<span>${sheetNote}</span></div>` : ''}
    <dl class="kv"><dt>Customer</dt><dd><button class="lnk" id="shCust">${esc(o.cust)}</button> · ${c.orders.length + c.past} orders</dd><dt>Phone</dt><dd>${c.phone}</dd><dt>Payment</dt><dd>${payTag(o.method)}</dd>${c.prefs.length ? `<dt>Notes</dt><dd>${c.prefs.join(', ')}</dd>` : ''}</dl>

    <div class="sec"><div class="sec-h"><p class="sec-t">${I('route')}Routing</p>${canEdit ? `<button class="btn btn-ghost btn-sm" data-panel="move">Move to another store</button>` : ''}</div>
      <div class="route"><div class="rt on"><span class="dot ok"></span><b>${st.name}</b><span>${o.dist} km · picked here</span></div>${o.skipped.map(x => `<div class="rt"><span class="dot"></span><b>${storeName(x.id)}</b><span>${x.km} km · skipped, ${x.why.toLowerCase()}</span></div>`).join('')}</div>
      ${sheetPanel === 'move' ? `<div class="alt">${moveTo.map(m => `<button class="alt-i" data-move="${m.s.id}" ${m.miss ? 'disabled' : ''}><b>${m.s.name}</b><span>${m.km.toFixed(1)} km · ${m.L}% load${m.miss ? ` · ${m.miss} item${m.miss > 1 ? 's' : ''} out of stock` : ''}</span>${m.miss ? '' : I('arrow')}</button>`).join('')}</div>` : ''}
    </div>

    <div class="sec"><div class="sec-h"><p class="sec-t">${I('inventory')}Pick list, shelf order</p><span class="sub">about ${fmtMS(pickSec / 60)} to pick</span></div>
    <div class="items">${items.map(x => { const outHere = x.p.st[o.store] === 0; return `<div class="${outHere ? 'oos' : ''}"><span class="shelf z${x.sh.z}">${x.sh.code}</span><img src="${x.p.img}" alt="" width="40" height="40" loading="lazy" decoding="async" style="background:${x.p.bg}" data-hide-broken><span class="q num">${x.it.q}x</span><span class="nm">${x.p.name}${x.it.was ? `<em>replaces ${esc(x.it.was)}</em>` : ''}${outHere ? '<em class="bad">none left on the shelf</em>' : ''}</span>${canEdit ? `<button class="mini-b" data-panel="sub${x.ix}" aria-label="Substitute ${esc(x.p.name)}">${I('swap')}</button>` : ''}<span class="p num">${aed(Q.priceAt(x.p, o.store) * x.it.q)}</span></div>${sheetPanel === 'sub' + x.ix ? `<div class="alt in-items">${sub(x).length ? sub(x).map(p => `<button class="alt-i" data-sub="${x.ix}" data-p="${p.id}"><img src="${p.img}" alt="" width="28" height="28" style="background:${p.bg}" data-hide-broken><b>${p.name}</b><span>${aed(Q.priceAt(p, o.store))} · ${p.st[o.store]} on shelf</span>${I('arrow')}</button>`).join('') : '<p class="muted">Nothing similar in stock at this store.</p>'}${c.prefs.includes('No substitutions') ? '<p class="warn-t">This customer asked for no substitutions. Call before swapping.</p>' : ''}</div>` : ''}`; }).join('')}
      <div><span>Delivery</span><span class="p num">${o.fee ? aed(o.fee) : 'Free'}</span></div><div class="tot"><span>Total</span><span class="p num">${aed(o.total)}</span></div>${o.refunded ? `<div><span>Refunded</span><span class="p num c-bad">${aed(o.refunded)}</span></div>` : ''}</div></div>

    ${o.status !== 'cancelled' ? `<div class="sec"><div class="sec-h"><p class="sec-t">${I('riders')}Rider</p>${isActive(o) && o.status !== 'out' ? `<button class="btn btn-ghost btn-sm" data-panel="rider">${o.rid ? 'Reassign' : 'Assign'}</button>` : ''}</div>
      ${rider ? `<div class="li" style="padding-top:0"><span class="ini">${rider.ini}</span><div class="main-t"><b>${rider.name}</b><span>${rider.vehicle} · ${rider.rating} rating · ${rider.km} km from the store when assigned</span></div><div class="end">${tag(RSTATE[riderState(rider)][1], RSTATE[riderState(rider)][0])}</div></div>` : `<p class="muted">${isActive(o) ? 'The dispatch engine assigns the closest free rider when the order is packed.' : 'No rider recorded.'}</p>`}
      ${sheetPanel === 'rider' ? `<div class="alt">${!o.rid ? `<button class="alt-i pri" data-auto>${I('route')}<b>Auto-assign closest free rider</b><span>what dispatch would pick</span></button>` : ''}${riderOpts.map(({ r, s }) => `<button class="alt-i" data-rider="${r.id}"><span class="ini sm">${r.ini}</span><b>${r.name}</b><span>${RSTATE[s][0]} · ${r.km} km · back in ${s === 'free' ? 'now' : Math.round(2 + r.km * 3) + ' min'}</span>${I('arrow')}</button>`).join('') || '<p class="muted">No other riders on shift at this store.</p>'}</div>` : ''}
    </div>` : ''}

    <div class="sec"><p class="sec-t">${I('clock')}Timeline against the 15-minute plan</p>
    <ul class="tl">${o.status === 'cancelled' ? `<li class="done"><i></i>Placed<span>${hm(o.t)}</span></li><li class="now bad"><i></i>Cancelled${o.cancelWhy ? ', ' + esc(o.cancelWhy) : ''}<span>${o.cancelAt ? hm(o.cancelAt) : hm(o.t + 2 * MIN)}</span></li>` : steps.map((s, k) => { const done = k < idx || (k === idx) || o.status === 'delivered'; const at = (tsl[k] - o.t) / MIN; const over = done && k > 0 && at > tgt[k] + .2; return `<li class="${done && (k < idx || o.status === 'delivered') ? 'done' : k === idx ? 'now' : ''}"><i></i>${s}<span>${done ? `${hm(tsl[k])} · ${k ? 'at ' + fmtMS(at) : 'start'}${k ? `, plan ${tgt[k]}:00` : ''}${over ? ' · slow' : ''}` : `Plan by ${tgt[k]}:00`}</span></li>`; }).join('')}</ul></div>

    ${sheetPanel === 'refund' ? `<div class="sec confirm"><p class="sec-t">Refund</p><div class="refund-l">${o.items.map((it, ix) => { const p = Q.products[it.p]; return `<label><input type="checkbox" data-rf="${ix}" checked><span>${it.q}x ${p.name}</span><b class="num">${aed(Q.priceAt(p, o.store) * it.q)}</b></label>`; }).join('')}${o.fee ? `<label><input type="checkbox" data-rf="fee" checked><span>Delivery fee</span><b class="num">${aed(o.fee)}</b></label>` : ''}</div><div class="confirm-f"><span>Refund <b class="num" id="rfAmt">${aed(o.total)}</b> to ${o.method === 'cod' ? 'Quick wallet' : Q.methodName[o.method]}</span><button class="btn btn-ghost btn-sm" data-panel="">Back</button><button class="btn btn-danger btn-sm" id="rfGo">Refund</button></div></div>` : ''}
    ${sheetPanel === 'cancel' ? `<div class="sec confirm"><p class="sec-t">Cancel ${o.id}?</p><div class="reasons">${['Customer asked', 'Items out of stock', 'Store overloaded', 'Address not reachable'].map((r, i) => `<label><input type="radio" name="cr" value="${r}" ${i ? '' : 'checked'}><span>${r}</span></label>`).join('')}</div><div class="confirm-f"><span>${o.method === 'cod' ? 'Cash order, nothing to refund.' : `${aed(o.total)} goes back to the ${Q.methodName[o.method].toLowerCase()}.`}</span><button class="btn btn-ghost btn-sm" data-panel="">Keep order</button><button class="btn btn-danger btn-sm" id="cxGo">Cancel order</button></div></div>` : ''}
  </div>
  <div class="sheet-f">${next ? `<button class="btn btn-pri" id="shNext"><span class="shine"></span>${I('check', 2)}${next[0]}</button>` : ''}<a class="btn btn-ghost" href="tel:${String(c.phone).replace(/[^\d+]/g, '')}">${I('phone')}Call</a>${refundable ? `<button class="btn btn-danger" data-panel="refund">${I('refund')}Refund</button>` : isActive(o) ? `<button class="btn btn-danger" data-panel="cancel">${I('ban')}Cancel</button>` : ''}</div>`, () => {
    const redo = note => { if (note) sheetNote = note; openOrder(o.id, true); rerenderLight(); };
    sheet.onclick = e => {
      const pb = e.target.closest('[data-panel]'); if (pb) { const p = pb.dataset.panel; sheetPanel = sheetPanel === p ? null : p || null; openOrder(o.id, true); return; }
      const mv = e.target.closest('[data-move]'); if (mv) { const to = Q.storeById[mv.dataset.move], from = o.store; o.skipped.unshift({ id: from, km: o.dist, why: 'Moved by hand from ' + storeName(from) }); o.store = to.id; o.dist = +Q.areaKm(o.area, to).toFixed(1); o.rid = null; o.rider = ''; sheetPanel = null; redo(`Moved to ${to.name}. The pickers there have it now.`); return; }
      const sb = e.target.closest('[data-sub]'); if (sb) { const it = o.items[+sb.dataset.sub], was = Q.products[it.p].name, np = Q.products[+sb.dataset.p]; it.was = was; it.p = np.id; o.sub = o.items.reduce((a, x) => a + Q.priceAt(Q.products[x.p], o.store) * x.q, 0); o.total = Math.round((o.sub + o.fee) * 100) / 100; sheetPanel = null; redo(`${was} swapped for ${np.name}. The customer sees it in the app.`); return; }
      const rb = e.target.closest('[data-rider]'); if (rb) { const r = Q.riders.find(x => x.id === rb.dataset.rider); o.rid = r.id; o.rider = r.name; sheetPanel = null; redo(`${r.name} has the order now.`); return; }
      if (e.target.closest('[data-auto]')) { const r = autoAssign(o); sheetPanel = null; redo(r ? `Dispatch picked ${r.name}, ${r.km} km away.` : 'No rider is free at this store yet. Dispatch will retry.'); return; }
      if (e.target.closest('#rfGo')) { const ch = $$('[data-rf]', sheet).filter(x => x.checked); const amt = refundAmt(o, ch); if (!amt) return; o.refunded = amt; o.pay = amt >= o.total - .01 ? 'refunded' : 'partial'; o.refundReq = false; sheetPanel = null; redo(`${aed(amt)} refunded.`); return; }
      if (e.target.closest('#cxGo')) { const r = $('[name="cr"]:checked', sheet); o.status = 'cancelled'; o.hold = false; o.cancelWhy = r ? r.value.toLowerCase() : ''; o.cancelAt = now(); o.pay = o.method === 'cod' ? 'cancelled' : 'refunded'; sheetPanel = null; redo('Order cancelled. The customer was told in the app.'); return; }
      if (e.target.closest('#shCust') && window.QA && QA.openCustomer) QA.openCustomer(o.cid);
    };
    sheet.onchange = e => { if (e.target.matches('[data-rf]')) $('#rfAmt').textContent = aed(refundAmt(o, $$('[data-rf]', sheet).filter(x => x.checked))); };
    const nb = $('#shNext'); if (nb) nb.addEventListener('click', () => { advance(o, next[1]); redo(); });
  }, id);
}
const refundAmt = (o, checked) => checked.reduce((a, x) => a + (x.dataset.rf === 'fee' ? o.fee : Q.priceAt(Q.products[o.items[+x.dataset.rf].p], o.store) * o.items[+x.dataset.rf].q), 0);
function closeSheet() { sheet.classList.remove('on'); scrim.classList.remove('on'); sheetOid = null; sheet.onclick = null; sheet.onchange = null; }
scrim.addEventListener('click', closeSheet);
function rerenderLight() { updateCounts(); if (ordersRefresh) ordersRefresh(); if (ovLive) ovLive(); if (window.QA && QA.onChange) QA.onChange(); }

/* ---------- PAYMENTS ---------- */
function payments(v, q) {
  const SS = S();
  const T = today(), live = T.filter(o => o.status !== 'cancelled');
  const online = live.filter(o => o.method !== 'cod' && o.pay === 'captured');
  const collected = gmv(live.filter(o => o.pay === 'captured'));
  const codPending = gmv(SS.filter(o => o.pay === 'pending'));
  const wk = SS.filter(o => o.t >= Q.today0 - 6 * DAY);
  const refunds = wk.filter(o => o.pay === 'refunded').reduce((a, o) => a + o.total, 0);
  const failed = T.filter(o => o.pay === 'failed');
  const y0 = Q.today0 - DAY, yOnline = SS.filter(o => o.t >= y0 && o.t < Q.today0 && o.method !== 'cod' && o.pay === 'captured');
  const payout = gmv(yOnline) * (1 - .024);
  let f = q.f === 'failed' ? 'failed' : q.f === 'refund' ? 'refunded' : 'all';
  v.innerHTML = `
  <div class="head rise"><div><h1>Payments</h1><p>${scopeName()} · money in, money out, and what is still on the road as cash</p></div><div class="sp"></div><button class="btn btn-ghost" id="payStm">${I('download')}Statement</button></div>
  <section class="grid g-split">
    <div class="payout rise" style="--i:1"><svg class="wave" viewBox="0 0 180 120" fill="none" stroke="#F5D90A" stroke-width="2"><path d="M0 90 C40 60 60 110 100 70 S160 40 180 50"/><path d="M0 110 C40 80 60 130 100 90 S160 60 180 70"/></svg>
      <div class="l">Next payout, tomorrow 10:00 to the store account ending 4417${Q.bankChange ? ` · change to ${esc(Q.bankChange.bank)} ending ${Q.bankChange.last4} waiting for the owner's approval` : ''}</div><div class="v num">AED <span data-to="${payout}" data-f="aed2">0</span></div><div class="m">From ${nf.format(yOnline.length)} online orders yesterday, after 2.4% card fees</div>
      <div class="row"><button class="btn btn-y" id="payDet">Payout details</button><button class="btn btn-w" id="payBank">Change bank</button></div>
      <div class="hist">${[1, 2, 3].map(d => { const t0 = Q.today0 - (d + 1) * DAY; const a = gmv(SS.filter(o => o.t >= t0 && o.t < t0 + DAY && o.method !== 'cod' && o.pay === 'captured')) * .976; return `<div><span>${new Date(t0 + DAY).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span><b class="num">${aed(a)}</b><span class="ok">Paid</span></div>`; }).join('')}</div></div>
    <div class="grid g-split">
      ${[['Collected today', collected, 'ok'], ['Cash still with riders', codPending, 'warn'], ['Refunds, 7 days', refunds, 'bad'], ['Failed today', failed.reduce((a, o) => a + o.total, 0), 'bad']].map(([l, a, t], i) => `<div class="card kpi rise" style="--i:${2 + i};padding:16px"><div class="top-l">${l}</div><div class="big num" style="font-size:24px"><small>AED</small><span data-to="${a}" data-f="aed">0</span></div><div class="cap"><span>${i === 1 ? SS.filter(o => o.pay === 'pending').length + ' orders on the way' : i === 3 ? failed.length + ' orders, customer asked to retry' : i === 2 ? wk.filter(o => o.pay === 'refunded').length + ' orders' : live.filter(o => o.pay === 'captured').length + ' paid orders'}</span></div></div>`).join('')}
    </div>
  </section>
  <section class="grid g-chart mt">
    <div class="card rise" style="--i:6"><div class="card-h"><h2>Collected, last 15 days</h2><span class="sp"></span><span class="sub">All methods</span></div><div class="chart" id="pRev"></div></div>
    <div class="card rise" style="--i:7"><div class="card-h"><h2>By method</h2><span class="sub">today</span></div><div id="pMix"></div></div>
  </section>
  <div class="card-h mt rise" style="--i:8;margin-bottom:10px"><h2>Transactions</h2><span class="sub num">${nf.format(SS.length)} in 15 days</span></div>
  <div class="toolbar rise" style="--i:8"><div class="tabs" id="pTabs">${[['all', 'All'], ['captured', 'Paid'], ['pending', 'Cash on delivery'], ['refunded', 'Refunded'], ['failed', 'Failed']].map(([k, l]) => `<button class="tab" data-k="${k}" aria-selected="${k === f}">${l}<span class="c num">${short(k === 'all' ? SS.length : SS.filter(o => o.pay === k).length)}</span></button>`).join('')}</div><span style="flex:1"></span><label class="field">${I('search')}<input id="pq" placeholder="Order or customer"></label></div>
  <div id="phost" class="rise" style="--i:9"></div>`;
  $$('[data-to]', v).forEach(countUp);
  const d15 = [...Array(15)].map((_, i) => Q.today0 - (14 - i) * DAY);
  barChart($('#pRev'), { values: d15.map(d => gmv(SS.filter(o => o.t >= d && o.t < d + DAY && o.pay === 'captured'))), labels: d15.map((d, i) => i % 2 === 0 || i === 14 ? (i === 14 ? 'Today' : new Date(d).getDate()) : ''), full: d15.map((d, i) => i === 14 ? 'Today so far' : new Date(d).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })), fmt: v => aed(v, 0) });
  const ord = ['card', 'cod', 'apple', 'wallet'];
  const mixes = ord.map(m => { const l = live.filter(o => o.method === m); return { m, n: l.length, a: gmv(l) }; }); const tot = mixes.reduce((a, b) => a + b.a, 0);
  $('#pMix').innerHTML = `<div class="mixbar">${mixes.map((x, i) => `<i style="--c:${Q.methodColor[x.m]};width:${x.a / tot * 100}%;animation-delay:${i * 80}ms"></i>`).join('')}</div><div class="mixlist">${mixes.map(x => `<div class="mixrow"><i style="--c:${Q.methodColor[x.m]}"></i><span class="n">${Q.methodName[x.m]}</span><span class="p num">${(x.a / tot * 100).toFixed(1)}%</span><span class="a num">${aed(x.a, 0)}</span></div>`).join('')}</div>`;
  let text = '';
  const rows = () => SS.filter(o => (f === 'all' || o.pay === f) && (!text || (o.id + ' ' + o.cust).toLowerCase().includes(text))).map(o => ({ ...o, tx: 'TX' + o.id.slice(3) + '7', feeAmt: o.method === 'cod' ? 0 : o.total * .024, net: o.method === 'cod' ? o.total : o.total * .976 }));
  const api = vtable($('#phost'), {
    cols: [{ label: 'Transaction', sort: 'tx' }, { label: 'Order', sort: 'id', cls: 'hide-m' }, { label: 'Customer', sort: 'cust' }, { label: 'Method', sort: 'method', cls: 'hide-m' }, { label: 'Amount', sort: 'total', cls: 'right' }, { label: 'Fee', sort: 'feeAmt', cls: 'right hide-m' }, { label: 'Net', sort: 'net', cls: 'right hide-m' }, { label: 'Status', sort: 'pay' }, { label: 'Time', sort: 't' }],
    rows: rows(),
    row: o => `<tr class="r" data-id="${o.id}"><td class="strong">${o.tx}</td><td class="hide-m">${o.id}</td><td>${o.cust}</td><td class="hide-m">${payTag(o.method)}</td><td class="right strong num">${aed(o.total)}</td><td class="right hide-m num">${o.feeAmt ? aed(o.feeAmt) : 'None'}</td><td class="right hide-m num">${aed(o.net)}</td><td>${chip(o.pay)}</td><td>${ago(o.t)}</td></tr>`,
    onRow: id => openOrder(id)
  });
  const PAYW = { captured: 'Paid', pending: 'Collect on delivery', refunded: 'Refunded', partial: 'Part refunded', failed: 'Failed' };
  $('#payStm').addEventListener('click', () => downloadCSV(`quick-statement-${new Date().toISOString().slice(0, 10)}.csv`, [['Date', 'Order', 'Store', 'Customer', 'Method', 'Amount AED', 'Payment']].concat(SS.filter(o => o.t >= Q.today0 - 14 * DAY).sort((a, b) => b.t - a.t).map(o => [new Date(o.t).toLocaleString('en-GB'), o.id, storeName(o.store), o.cust, Q.methodName[o.method] || '', (+o.total || 0).toFixed(2), PAYW[o.pay] || o.pay]))));
  $('#payDet').addEventListener('click', () => {
    const gross = gmv(yOnline), fee = gross * .024;
    openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Next payout</h3><p>Tomorrow at 10:00, to the store account ending 4417</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><dl class="kv"><dt>Online orders yesterday</dt><dd>${nf.format(yOnline.length)}</dd><dt>Paid by card, Apple Pay and wallet</dt><dd>${aed(gross)}</dd><dt>Card fees, 2.4%</dt><dd>− ${aed(fee)}</dd><dt><b>You receive</b></dt><dd><b>${aed(gross - fee)}</b></dd></dl>
    <p class="muted" style="margin-top:16px;font-size:13px;line-height:1.5">Cash orders are not in the payout. Riders hand that cash in at the store at the end of their shift.</p>
    <div class="sec"><p class="sec-t">Last payouts</p><div class="list">${[1, 2, 3].map(dd => { const t0 = Q.today0 - (dd + 1) * DAY; const a = gmv(SS.filter(o => o.t >= t0 && o.t < t0 + DAY && o.method !== 'cod' && o.pay === 'captured')) * .976; return `<div class="li"><div class="main-t"><b>${new Date(t0 + DAY).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })}</b><span>Account ending 4417 · paid</span></div><b class="num">${aed(a)}</b></div>`; }).join('')}</div></div></div>`);
  });
  $('#payBank').addEventListener('click', () => {
    const BANKS = ['Emirates NBD', 'First Abu Dhabi Bank', 'Abu Dhabi Commercial Bank', 'Dubai Islamic Bank', 'Mashreq', 'Abu Dhabi Islamic Bank', 'Commercial Bank of Dubai', 'RAKBANK', 'Sharjah Islamic Bank'];
    openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Change the payout bank</h3><p>Payouts keep going to the account ending 4417 until the owner approves the new one.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np">
      <label><span>Account holder</span><input id="bkH" maxlength="60" autocomplete="off" placeholder="As it appears on the account"><em class="err"></em></label>
      <label><span>Bank</span><select id="bkB">${BANKS.map(b => `<option>${b}</option>`).join('')}</select></label>
      <label><span>IBAN</span><input id="bkI" maxlength="34" autocomplete="off" spellcheck="false" placeholder="AE07 0331 2345 6789 0123 456" style="font-variant-numeric:tabular-nums;letter-spacing:.02em"><em class="err"></em></label>
    </div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="bkX" type="button">Cancel</button><button class="btn btn-pri" id="bkGo" type="button">Send for approval</button></div>`, () => {
      $('#bkX').addEventListener('click', closeSheet);
      $$('#bkH,#bkI').forEach(i => i.addEventListener('input', () => fieldErr(i, '')));
      $('#bkI').addEventListener('input', e => { const c = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 23); e.target.value = c.replace(/(.{4})/g, '$1 ').trim(); });
      $('#bkGo').addEventListener('click', () => {
        const h = $('#bkH').value.trim(), iban = $('#bkI').value.replace(/\s/g, '');
        let ok = fieldErr($('#bkH'), h.length < 3 ? 'Enter the name on the account' : '');
        ok = fieldErr($('#bkI'), !iban ? 'Enter the IBAN' : !/^AE\d{21}$/.test(iban) ? 'A UAE IBAN is AE followed by 21 numbers' : '') && ok;
        if (!ok) return;
        Q.bankChange = { bank: $('#bkB').value, last4: iban.slice(-4), t: Date.now() };
        $('.sheet-b').innerHTML = `<div class="done-msg">${I('check', 2.4)}<b>Sent to the owner</b><span>${esc($('#bkB').value)}, account ending ${iban.slice(-4)}. Payouts switch over once it is approved.</span></div>`;
        $('.sheet-f').innerHTML = `<button class="btn btn-pri" id="bkOk" type="button">Done</button>`; $('#bkOk').addEventListener('click', () => { closeSheet(); render(); });
      });
    });
  });
  $('#pTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; f = b.dataset.k; $$('#pTabs .tab').forEach(x => x.setAttribute('aria-selected', x === b)); api.set(rows()); });
  let tq; $('#pq').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { text = e.target.value.trim().toLowerCase(); api.set(rows()); }, 120); });
}

/* ---------- CATALOG AND PRICING ---------- */
const promoFor = p => Q.promos.find(x => x.on && x.scope === p.cat && x.from <= now() && x.to > now() && (ctx.store === 'all' ? true : x.stores.includes(ctx.store)));
/* a CSV file the browser downloads; opens in Excel or Google Sheets */
function downloadCSV(name, rows) {
  const cell = v => { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
  const blob = new Blob(['\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = name; document.body.append(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}
/* every category name: the app order first, then any found on products, then ones added with no products yet */
function catNames() {
  const s = new Set(Q.catOrder ? Q.catOrder.map(c => c.n) : []);
  Q.live().forEach(p => s.add(p.cat)); Q.addedCats.forEach(c => s.add(c));
  return [...s];
}
/* a photo picked in a form, shrunk to a small square so it can be kept in the browser */
function shrinkPhoto(file, size = 240) {
  return new Promise((ok, no) => {
    if (!file || !/^image\//.test(file.type)) return no(new Error('Pick a JPG, PNG or WebP photo'));
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = size; const k = Math.max(size / img.width, size / img.height), w = img.width * k, h = img.height * k; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, size, size); g.drawImage(img, (size - w) / 2, (size - h) / 2, w, h); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', .82)); };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('That file could not be read as a photo')); };
    img.src = url;
  });
}
const fieldErr = (inp, msg) => { const f = inp.closest('label'); f.classList.toggle('bad', !!msg); const e = $('.err', f); if (e) e.textContent = msg || ''; return !msg; };
/* import many products from a sheet saved as CSV: name, category, price, stock */
function parseCSV(text) {
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"') q = true; else if (c === ',' || c === ';') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(x => x.trim())).filter(r => r.some(Boolean));
}
function importSheet(done) {
  const all = ctx.store === 'all';
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Import products from a sheet</h3><p>Add many products at once from Excel or Google Sheets.</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b"><ol class="imp-steps"><li>Make a sheet with four columns: <b>Name</b>, <b>Category</b>, <b>Price</b>, <b>Stock</b>.</li><li>Save it as CSV (File, Download, CSV in Google Sheets; Save As, CSV in Excel).</li><li>Pick the file below. You see every row before anything is added.</li></ol>
  <button class="btn btn-ghost btn-sm" id="impTpl" type="button">${I('download')}Download an example sheet</button>
  <label class="np-drop" style="margin-top:14px"><input type="file" accept=".csv,text/csv" id="impF"><span class="np-hint">${I('plus', 2)}<b>Pick the CSV file</b><small>Stock is ${all ? 'per store' : 'for this store'}.</small></span></label>
  <div id="impOut"></div></div>
  <div class="sheet-f"><button class="btn btn-ghost" id="impX" type="button">Cancel</button><button class="btn btn-pri" id="impGo" type="button" disabled>Add products</button></div>`, () => {
    $('#impX').addEventListener('click', closeSheet);
    $('#impTpl').addEventListener('click', () => downloadCSV('quick-products-example.csv', [['Name', 'Category', 'Price', 'Stock'], ['Frozen peas 1kg', 'Frozen food', '7.50', '30'], ['Dish soap 750ml', 'Household', '9.25', '24']]));
    let good = [];
    $('#impF').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      const rows = parseCSV(await f.text()); if (rows.length && /name/i.test(rows[0][0])) rows.shift();
      const seen = new Set(Q.live().map(p => p.name.toLowerCase()));
      const res = rows.map(r => { const name = Q.cleanName(r[0]), cat = Q.cleanName(r[1]), pr = r[2], stk = r[3], price = +String(pr || '').replace(/[^\d.]/g, ''), stock = stk === undefined || stk === '' ? 0 : +stk;
        const why = !name ? 'no name' : seen.has(name.toLowerCase()) ? 'already in the catalog' : !cat ? 'no category' : !(price > 0) ? 'no price' : !(stock >= 0) || !Number.isInteger(stock) ? 'stock is not a whole number' : '';
        if (!why) seen.add(name.toLowerCase()); return { name, cat, price, stock, why }; });
      good = res.filter(r => !r.why);
      $('#impOut').innerHTML = `<div class="sec"><p class="sec-t">${good.length} ready to add${res.length - good.length ? `, ${res.length - good.length} skipped` : ''}</p><div class="list imp-list">${res.slice(0, 60).map(r => `<div class="li"><div class="main-t"><b>${esc(r.name || 'Row with no name')}</b><span>${r.why ? `<span class="c-bad">Skipped: ${r.why}</span>` : `${esc(r.cat)} · ${aed(r.price)} · stock ${r.stock}`}</span></div></div>`).join('')}</div></div>`;
      $('#impGo').disabled = !good.length; $('#impGo').textContent = good.length ? `Add ${good.length} product${good.length > 1 ? 's' : ''}` : 'Add products';
    });
    $('#impGo').addEventListener('click', () => {
      let saved = true;
      good.forEach(r => { const hit = catNames().find(c => c.toLowerCase() === r.cat.toLowerCase()); const cat = hit || r.cat; if (!hit) { Q.addCategory(cat); if (Q.catOrder) Q.catOrder.push({ n: cat, on: true }); } const x = Q.addProduct({ name: r.name, cat, base: Math.round(r.price * 100) / 100, stock: r.stock, only: all ? null : ctx.store }); shelfOf(x.p.id); saved = saved && x.saved; });
      closeSheet(); done(); if (!saved) alert('Added, but this browser is full, so they will be gone after a reload.');
    });
  });
}
function productSheet(done, ep) {
  const all = ctx.store === 'all', cats = catNames();
  let photo = '';
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>${ep ? 'Edit product' : 'Add a product'}</h3><p>${ep ? esc(ep.sku) + ' · changes show in the app straight away' : (all ? 'It goes on sale at every store' : 'It goes on sale at ' + storeName(ctx.store) + ' only') + ', as soon as you add it.'}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
  <div class="sheet-b"><div class="form one np">
    <label class="np-drop" id="npDrop"><input type="file" accept="image/png,image/jpeg,image/webp" id="npImg"><img id="npPrev" alt="" ${ep && ep.img ? `src="${ep.img}"` : 'hidden'}><span class="np-hint" id="npHint">${I('plus', 2)}<b>${ep ? 'Change the photo' : 'Add a photo'}</b><small>${ep ? 'Leave it to keep the current one.' : 'Optional. A square photo on white looks best.'}</small></span><em class="err"></em></label>
    <label><span>Product name</span><input id="npN" placeholder="For example, Fresh milk 1L" maxlength="60" autocomplete="off" value="${ep ? esc(ep.name) : ''}"><em class="err"></em></label>
    <label><span>Category</span><select id="npC">${cats.map(c => `<option ${ep && ep.cat === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="__new">New category…</option></select></label>
    <label id="npCnW" hidden><span>New category name</span><input id="npCn" maxlength="30" autocomplete="off" placeholder="For example, Frozen"><em class="err"></em></label>
    <div class="np-2"><label><span>${ep ? 'Base price, AED' : 'Price, AED'}</span><input id="npP" type="number" min="0" step="0.25" inputmode="decimal" placeholder="0.00" value="${ep ? ep.base : ''}"><em class="err"></em></label>
    <label ${ep ? 'hidden' : ''}><span>Stock ${all ? 'at each store' : 'at this store'}</span><input id="npS" type="number" min="0" step="1" inputmode="numeric" value="20"><em class="err"></em></label></div>
    <div class="set-r np-on"><div><b>Show in the app</b><span>Turn off to add it now and sell it later</span></div><button class="tog" role="switch" aria-checked="${ep ? !!ep.on : true}" id="npOn" type="button" aria-label="Show in the app"></button></div>
    ${ep ? `<p class="muted np-note">Stock is added with <b>Add stock</b> on the product row. Store prices are set by picking a store at the top.</p>` : ''}
  </div></div>
  <div class="sheet-f"><button class="btn btn-ghost" id="npX" type="button">Cancel</button><button class="btn btn-pri" id="npGo" type="button">${ep ? 'Save changes' : 'Add product'}</button></div>`, () => {
    if (ep && ep.img) $('#npDrop').classList.add('has');
    $('#npX').addEventListener('click', closeSheet);
    setTimeout(() => $('#npN').focus(), 250);
    $('#npOn').addEventListener('click', e => { const t = e.currentTarget; t.setAttribute('aria-checked', t.getAttribute('aria-checked') !== 'true'); });
    $('#npC').addEventListener('change', e => { const nw = e.target.value === '__new'; $('#npCnW').hidden = !nw; if (nw) $('#npCn').focus(); });
    $('#npImg').addEventListener('change', async e => {
      const f = e.target.files[0]; if (!f) return;
      try { photo = await shrinkPhoto(f); $('#npPrev').src = photo; $('#npPrev').hidden = false; $('#npDrop').classList.add('has'); fieldErr(e.target, ''); }
      catch (er) { photo = ''; fieldErr(e.target, er.message); }
    });
    $$('#npN,#npP,#npS,#npCn').forEach(i => i.addEventListener('input', () => fieldErr(i, '')));
    $('#npGo').addEventListener('click', () => {
      const name = Q.cleanName($('#npN').value), price = +$('#npP').value, stock = $('#npS').value === '' ? 0 : +$('#npS').value;
      let cat = $('#npC').value; const nw = cat === '__new'; if (nw) cat = Q.cleanName($('#npCn').value);
      let ok = fieldErr($('#npN'), !name ? 'Give the product a name' : Q.live().some(p => p !== ep && p.name.toLowerCase() === name.toLowerCase()) ? 'A product with this name already exists' : '');
      if (nw) ok = fieldErr($('#npCn'), !cat ? 'Name the new category' : '') && ok;
      ok = fieldErr($('#npP'), !$('#npP').value ? 'Enter a price' : !(price > 0) ? 'The price must be more than 0' : price > 10000 ? 'That price looks too high' : '') && ok;
      ok = fieldErr($('#npS'), !(stock >= 0) || !Number.isInteger(stock) ? 'Stock is a whole number, 0 or more' : '') && ok;
      if (!ok) { const b = $('.np .bad input'); if (b) b.focus(); return; }
      if (nw) { const hit = catNames().find(c => c.toLowerCase() === cat.toLowerCase()); if (hit) cat = hit; else { Q.addCategory(cat); if (Q.catOrder) Q.catOrder.push({ n: cat, on: true }); } }
      if (ep) { const sv = Q.editProduct(ep.id, { name, cat, base: price, img: photo, on: $('#npOn').getAttribute('aria-checked') === 'true' }); closeSheet(); done(ep); if (!sv) alert('Saved, but this browser is full, so the change will be gone after a reload.'); return; }
      const r = Q.addProduct({ name, cat, base: Math.round(price * 100) / 100, img: photo, stock, only: all ? null : ctx.store, on: $('#npOn').getAttribute('aria-checked') === 'true' });
      shelfOf(r.p.id); closeSheet(); done(r.p);
      if (!r.saved) alert('Added, but this browser is full, so it will be gone after a reload.');
    });
    $('#npN').addEventListener('keydown', e => { if (e.key === 'Enter') $('#npGo').click(); });
  });
}

function stockSheet(p, done) {
  const SS = scopedStores();
  openSheet(`<div class="sheet-h"><div style="flex:1"><h3>Add stock</h3><p>${esc(p.name)} · ${esc(p.sku)}</p></div><button class="icon-btn" id="shX" aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><div class="form one np">
      <label><span>Why</span><select id="asWhy"><option>Supplier delivery</option><option>Found in a stock count</option><option>Returned to shelf</option></select></label>
      ${SS.length > 1 ? `<label><span>Same amount at every store</span><input id="asAll" type="number" min="0" step="1" inputmode="numeric" placeholder="0"></label>` : ''}
      <div class="as-l">${SS.map(x => `<div class="as-r" data-s="${x.id}"><div><b>${esc(x.name)}</b><span>On the shelf now <b class="num">${p.st[x.id]}</b></span></div>
        <div class="as-q"><button type="button" class="mini-b" data-d="-1" aria-label="Less at ${esc(x.name)}">−</button><input type="number" min="0" max="9999" step="1" inputmode="numeric" value="0" aria-label="Units to add at ${esc(x.name)}"><button type="button" class="mini-b" data-d="1" aria-label="More at ${esc(x.name)}">+</button></div>
        <span class="as-n">= <b class="num">${p.st[x.id]}</b></span></div>`).join('')}</div>
      <em class="err" id="asErr"></em>
    </div></div>
    <div class="sheet-f"><button class="btn btn-ghost" id="asX" type="button">Cancel</button><button class="btn btn-pri" id="asGo" type="button">Add stock</button></div>`, () => {
    $('#asX').addEventListener('click', closeSheet);
    const rowsEl = () => $$('.as-r', sheet);
    const sync = () => { let tot = 0; rowsEl().forEach(r => { const i = $('input', r), n = Math.max(0, Math.min(9999, Math.round(+i.value || 0))); tot += n; $('.as-n b', r).textContent = p.st[r.dataset.s] + n; }); $('#asGo').textContent = tot ? `Add ${nf.format(tot)} units` : 'Add stock'; $('#asErr').textContent = ''; };
    $('.sheet-b', sheet).addEventListener('input', e => { if (e.target.id === 'asAll') rowsEl().forEach(r => { $('input', r).value = e.target.value; }); sync(); });
    sheet.onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; const i = $('input', b.closest('.as-r')); i.value = Math.max(0, (+i.value || 0) + (+b.dataset.d) * (p.per ? 6 : 12)); sync(); };
    setTimeout(() => { const f = $('#asAll') || $('.as-r input', sheet); f.focus(); f.select(); }, 250);
    $('#asGo').addEventListener('click', () => {
      const per = {}; let bad = false, tot = 0;
      rowsEl().forEach(r => { const v = +$('input', r).value; if (!(v >= 0) || !Number.isInteger(v) || v > 9999) bad = true; else if (v) { per[r.dataset.s] = v; tot += v; } });
      if (bad) { $('#asErr').textContent = 'Use whole numbers from 0 to 9,999'; return; }
      if (!tot) { $('#asErr').textContent = 'Enter how many units arrived'; return; }
      const sv = Q.addStock(p.id, per); Object.keys(per).forEach(sid => { if (p.onOrder) delete p.onOrder[sid]; });
      closeSheet(); done(p); if (!sv) alert('Added, but this browser is full, so it will be gone after a reload.');
    });
    sync();
  });
}
function removeSheet(p, done) {
  const sold = soldMap().get(p.id) || 0;
  openSheet(`<div class="sheet-h"><div><h3>Remove ${esc(p.name)}?</h3><p>${esc(p.cat)} · ${esc(p.sku)}</p></div><span class="sp"></span><button class="icon-btn" data-x aria-label="Close">${I('x')}</button></div>
    <div class="sheet-b"><p>It leaves the app and the product list at every store. Past orders and receipts keep it.</p>
    ${sold ? `<p class="muted">${sold} sold today. Customers who have it in their basket can still check out.</p>` : ''}
    <p class="muted">To stop selling it for a while, switch off <b>In app</b> instead. That keeps its price and stock.</p></div>
    <div class="sheet-f"><button class="btn btn-ghost" data-x>Cancel</button><button class="btn btn-danger" id="rmGo">Remove product</button></div>`, () => {
    sheet.onclick = e => {
      if (e.target.closest('[data-x]')) return closeSheet();
      if (e.target.closest('#rmGo')) { const ok = Q.removeProduct(p.id); closeSheet(); done(ok); }
    };
  });
}
function products(v, q) {
  let cat = 'All', f = q.f || '', text = '';
  const cats = ['All', ...catNames().filter(c => Q.live().some(p => p.cat === c))];
  const all = ctx.store === 'all';
  const low = p => all ? Q.stores.some(s => p.st[s.id] <= p.rop) : p.stock <= p.rop;
  v.innerHTML = `
  <div class="head rise"><div><h1>Products and prices</h1><p>${scopeName()} · ${Q.live().length} products · ${all ? 'base prices and stock across all stores. Pick a store at the top to set its own prices.' : 'prices and stock for this store. A price set here overrides the base price for this store only.'}</p></div><div class="sp"></div><button class="btn btn-ghost" id="impProd">${I('download')}Import sheet</button><button class="btn btn-pri" id="addProd"><span class="shine"></span>${I('plus', 2)}Add product</button></div>
  <div class="toolbar rise" style="--i:1"><div class="tabs" id="cTabs">${cats.map(c => `<button class="tab" data-c="${c}" aria-selected="${c === cat}">${c}</button>`).join('')}</div></div>
  <div class="toolbar rise" style="--i:2"><label class="field">${I('search')}<input id="prq" placeholder="Product name or SKU"></label><button class="fchip" data-f="low" aria-pressed="${f === 'low'}">Below reorder point</button><button class="fchip" data-f="out" aria-pressed="${f === 'out'}">Out of stock</button><button class="fchip" data-f="override" aria-pressed="false">Store prices set</button><button class="fchip" data-f="hidden" aria-pressed="false">Hidden from app</button></div>
  <div class="vwrap rise" style="--i:3"><div style="overflow:auto"><table class="tbl"><thead><tr><th>Product</th><th class="hide-m">Category</th><th>${all ? 'Base price' : 'Price here'}</th><th class="hide-m">Price by store</th><th>${all ? 'Stock, all stores' : 'Stock here'}</th><th class="hide-m">Promotion</th><th class="right hide-m">Sold today</th><th>In app</th><th class="right"><span class="sr">Remove</span></th></tr></thead><tbody id="ptb"></tbody></table></div></div>`;
  const list = () => Q.live().filter(p => (cat === 'All' || p.cat === cat) && (f !== 'low' || low(p)) && (f !== 'out' || (all ? Q.stores.some(s => p.st[s.id] === 0) : p.stock === 0)) && (f !== 'override' || Object.keys(p.px).length) && (f !== 'hidden' || !p.on) && (!text || (p.name + ' ' + p.sku).toLowerCase().includes(text)));
  const draw = () => {
    const sold = soldMap();
    $('#ptb').innerHTML = list().map(p => {
      const cap = all ? p.par * Q.stores.length : p.par, w = Math.min(100, p.stock / cap * 100);
      const out = all ? Q.stores.filter(s => p.st[s.id] === 0).length : p.stock === 0 ? 1 : 0;
      const c = out ? 'var(--bad)' : low(p) ? 'var(--s2)' : 'var(--g)';
      const pr = promoFor(p);
      const ov = !all && p.px[ctx.store] != null;
      return `<tr data-p="${p.id}"><td><div class="prod">${p.img ? `<img src="${p.img}" alt="" width="40" height="40" loading="lazy" decoding="async" style="--pb:${p.bg}" data-hide-broken>` : `<span class="pimg-ph" aria-hidden="true">${esc(p.name[0])}</span>`}<div><div class="nm">${p.name}</div><div class="sku">${p.sku}</div></div></div></td><td class="hide-m">${p.cat}</td>
      <td><span class="edit" data-e="price" tabindex="0"><b class="num" style="color:var(--ink)">${aed(p.price)}</b></span>${ov ? `<button class="reset" data-reset title="Go back to the base price">base ${aed(p.base)}</button>` : ''}<span class="saved">Saved</span></td>
      <td class="hide-m"><div class="pxs">${Q.stores.map(s => `<span class="${p.px[s.id] != null ? 'ov' : ''} ${inScope(s.id) && !all ? 'cur' : ''}" title="${s.name}">${s.name.split(' ').pop().slice(0, 4)} ${nf2.format(Q.priceAt(p, s.id))}</span>`).join('')}</div></td>
      <td><div class="stock">${all ? `<b class="num" style="color:${out ? 'var(--bad)' : 'var(--ink)'}">${nf.format(p.stock)}</b>` : `<span class="edit" data-e="stock" tabindex="0"><b class="num" style="color:${p.stock <= p.rop ? (p.stock ? 'var(--warn)' : 'var(--bad)') : 'var(--ink)'}">${p.stock ? p.stock : 'Out'}</b></span>`}<button class="add-st" type="button" data-adds title="Add stock" aria-label="Add stock for ${esc(p.name)}">+</button><span class="track hide-m"><b style="--w:${w}%;--c:${c}"></b></span>${all && out ? `<span class="sub-t c-bad">out at ${out}</span>` : ''}<span class="saved">Saved</span></div></td>
      <td class="hide-m">${pr ? `<a class="promo-t" href="#offers">${I('offers')}${pr.disc}</a>` : '<span class="muted">None</span>'}</td>
      <td class="right hide-m num">${sold.get(p.id) || 0}</td><td><button class="tog" role="switch" aria-checked="${p.on}" aria-label="Show ${esc(p.name)} in app"></button></td><td class="right"><div class="row-acts"><button class="icon-btn" type="button" data-edp title="Edit product" aria-label="Edit ${esc(p.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4zM13.5 6.5l4 4"/></svg></button><button class="icon-btn rm-p" type="button" data-rm title="Remove product" aria-label="Remove ${esc(p.name)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div></td></tr>`;
    }).join('');
  };
  draw();
  $('#cTabs').addEventListener('click', e => { const b = e.target.closest('.tab'); if (!b) return; cat = b.dataset.c; $$('#cTabs .tab').forEach(x => x.setAttribute('aria-selected', x === b)); draw(); });
  $$('[data-f]', v).forEach(b => b.addEventListener('click', () => { f = f === b.dataset.f ? '' : b.dataset.f; $$('[data-f]', v).forEach(x => x.setAttribute('aria-pressed', x.dataset.f === f)); draw(); }));
  let tq; $('#prq').addEventListener('input', e => { clearTimeout(tq); tq = setTimeout(() => { text = e.target.value.trim().toLowerCase(); draw(); }, 100); });
  $('#impProd').addEventListener('click', () => importSheet(() => { location.hash = '#products?n=' + Date.now(); }));
  $('#addProd').addEventListener('click', () => productSheet(p => { location.hash = '#products?new=' + p.id; }));
  if (q && q.new != null) { const r = $(`tr[data-p="${q.new}"]`); if (r) { r.classList.add('fresh'); r.scrollIntoView({ block: 'center' }); } }
  $('#ptb').addEventListener('click', e => {
    const t = e.target.closest('.tog'); if (t) { const p = Q.products[t.closest('tr').dataset.p]; p.on = !p.on; t.setAttribute('aria-checked', p.on); return; }
    const ep = e.target.closest('[data-edp]'); if (ep) { productSheet(p => { location.hash = '#products?new=' + p.id + '&t=' + Date.now(); }, Q.products[ep.closest('tr').dataset.p]); return; }
    const as = e.target.closest('[data-adds]'); if (as) { stockSheet(Q.products[as.closest('tr').dataset.p], p => { location.hash = '#products?new=' + p.id + '&t=' + Date.now(); }); return; }
    const rm = e.target.closest('[data-rm]'); if (rm) { removeSheet(Q.products[rm.closest('tr').dataset.p], () => { location.hash = '#products?n=' + Date.now(); }); return; }
    const rs = e.target.closest('[data-reset]'); if (rs) { delete Q.products[rs.closest('tr').dataset.p].px[ctx.store]; draw(); return; }
    const ed = e.target.closest('.edit'); if (!ed || ed.querySelector('input')) return;
    const p = Q.products[ed.closest('tr').dataset.p], k = ed.dataset.e;
    ed.innerHTML = `<input type="number" step="${k === 'price' ? '0.25' : '1'}" min="0" value="${p[k]}" aria-label="${k === 'price' ? 'Price' : 'Stock'} for ${esc(p.name)}">`;
    const inp = $('input', ed); inp.focus(); inp.select();
    const done = save => { if (save) { const n = Math.max(0, +inp.value || 0); p[k] = k === 'price' ? Math.round(n * 100) / 100 : Math.round(n); } draw(); if (save) { const s = $(`tr[data-p="${p.id}"] [data-e="${k}"]`).closest('td').querySelector('.saved'); s.classList.add('on'); setTimeout(() => s.classList.remove('on'), 1400); } };
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') done(true); if (ev.key === 'Escape') done(false); });
    inp.addEventListener('blur', () => done(true), { once: true });
  });
}

/* ---------- other sections: layout ready, content next ---------- */
function placeholder(v) {
  v.innerHTML = `<div class="head rise"><div><h1>${LABEL[route.k]}</h1><p>Not built yet. The layout below shows where things will sit.</p></div></div>
  <section class="grid g4">${[0, 1, 2, 3].map(i => `<div class="card rise" style="--i:${i}"><div class="sk" style="height:14px;width:50%"></div><div class="sk" style="height:30px;width:70%;margin-top:14px"></div><div class="sk" style="height:12px;width:40%;margin-top:12px"></div></div>`).join('')}</section>
  <div class="card mt rise" style="--i:4">${[...Array(7)].map(() => `<div style="display:flex;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line)"><div class="sk" style="width:34px;height:34px;border-radius:10px"></div><div class="sk" style="height:12px;flex:1"></div><div class="sk" style="height:12px;width:90px"></div><div class="sk" style="height:24px;width:80px;border-radius:8px"></div></div>`).join('')}</div>`;
}
const VIEWS = { overview, orders, payments, products };
// shared with ops.js and crm.js, which add the remaining screens
window.QA = { Q, $, $$, esc, catNames, fieldErr, downloadCSV, nf, nf2, aed, short, MIN, DAY, I, chip, tag, payTag, delta, countUp, spark, lineChart, barChart, segPill, vtable, ago, mins, now,
  S, ctx, inStore, inScope, scopedStores, scopeName, storeName, isActive, isLate, isRisk, eta, elapsed, delMin, activeOrders, scopedActive, riderState, RSTATE, autoAssign,
  shelfOf, velocity, soldMap, load, storeActive, storeCard, bindStores, fmtMS, fmtMin, pct, gmv, today, stockOuts, promoFor, rowLatest, clockCell,
  openOrder, openSheet, closeSheet, stockSheet, shrinkPhoto, byId, rerenderLight, rollTo, VIEWS, onCleanup: f => cleanups.push(f), onChange: null, openCustomer: null };

/* ---------- Ctrl K ---------- */
const pal = $('#pal'), palIn = $('#palIn'), palList = $('#palList');
let palSel = 0, palItems = [];
function openPal() { pal.classList.add('on'); scrim.classList.add('on'); palIn.value = ''; drawPal(''); setTimeout(() => palIn.focus(), 30); }
function closePal() { pal.classList.remove('on'); if (!sheet.classList.contains('on')) scrim.classList.remove('on'); }
function drawPal(qs) {
  const q = qs.trim().toLowerCase();
  const pages = Object.entries(LABEL).filter(([, l]) => !q || l.toLowerCase().includes(q)).map(([k, l]) => ({ t: 'page', k, l }));
  const ords = q.length > 1 ? Q.orders.filter(o => (o.id + ' ' + o.cust).toLowerCase().includes(q)).slice(0, 6).map(o => ({ t: 'order', o })) : Q.orders.filter(isActive).slice(0, 3).map(o => ({ t: 'order', o }));
  const prods = q.length > 1 ? Q.live().filter(p => p.name.toLowerCase().includes(q)).slice(0, 4).map(p => ({ t: 'prod', p })) : [];
  palItems = [...pages, ...ords, ...prods]; palSel = 0;
  let h = '', i = 0;
  if (pages.length) h += '<div class="pal-g">Go to</div>' + pages.map(x => `<button class="pal-i" data-i="${i++}" role="option">${I(x.k)}${x.l}</button>`).join('');
  if (ords.length) h += `<div class="pal-g">${q.length > 1 ? 'Orders' : 'Orders in progress'}</div>` + ords.map(x => `<button class="pal-i" data-i="${i++}" role="option">${I('orders')}${x.o.id} · ${x.o.cust}<span class="r">${Q.stageName[x.o.status]}</span></button>`).join('');
  if (prods.length) h += '<div class="pal-g">Products</div>' + prods.map(x => `<button class="pal-i" data-i="${i++}" role="option">${I('products')}${x.p.name}<span class="r">${x.p.stock} in stock</span></button>`).join('');
  palList.innerHTML = h || `<div class="pal-g">Nothing matches "${esc(qs)}"</div>`;
  hiPal();
}
const hiPal = () => $$('.pal-i', palList).forEach(b => b.setAttribute('aria-selected', +b.dataset.i === palSel));
function goPal(i) { const x = palItems[i]; if (!x) return; closePal(); if (x.t === 'page') location.hash = '#' + x.k; else if (x.t === 'order') openOrder(x.o.id); else location.hash = '#products'; }
palIn.addEventListener('input', () => drawPal(palIn.value));
palIn.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { palSel = Math.min(palItems.length - 1, palSel + 1); hiPal(); e.preventDefault(); } if (e.key === 'ArrowUp') { palSel = Math.max(0, palSel - 1); hiPal(); e.preventDefault(); } if (e.key === 'Enter') goPal(palSel); });
palList.addEventListener('click', e => { const b = e.target.closest('.pal-i'); if (b) goPal(+b.dataset.i); });
$('#openPal').addEventListener('click', openPal);
$('#tbSearch').addEventListener('click', e => { e.preventDefault(); openPal(); });
scrim.addEventListener('click', closePal);
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'k') { e.preventDefault(); pal.classList.contains('on') ? closePal() : openPal(); }
  if ((e.ctrlKey || e.metaKey) && k === 'b') { e.preventDefault(); fold(); }
  if (k === 'escape') { closePal(); closeSheet(); }
});


/* ---------- motion: number roll, sliding tab pill, liquid light, magnetic CTA ---------- */
function rollTo(el, v) {
  v = String(v); if (el.textContent === v) return;
  el.textContent = v;
  if (!el.isConnected || !el.offsetParent) return;
  el.classList.remove('roll'); void el.offsetWidth; el.classList.add('roll');
}
const pillAt = new Map();
function syncTabs() {
  $$('.tabs').forEach(tb => {
    const sel = $('.tab[aria-selected="true"]', tb); if (!sel) return;
    let p = $(':scope > .tab-pill', tb), fresh = false;
    if (!p) { p = document.createElement('span'); p.className = 'tab-pill'; p.setAttribute('aria-hidden', 'true'); tb.prepend(p); tb.classList.add('has-pill'); fresh = true; }
    const to = { x: sel.offsetLeft, y: sel.offsetTop, w: sel.offsetWidth, h: sel.offsetHeight };
    const place = r => { p.style.width = r.w + 'px'; p.style.height = r.h + 'px'; p.style.transform = `translate(${r.x}px,${r.y}px)`; };
    const key = tb.id || tb.dataset.k;
    if (fresh) { const prev = key && pillAt.get(key); p.style.transition = 'none'; place(prev || to); void p.offsetWidth; p.style.transition = ''; if (prev) requestAnimationFrame(() => place(to)); }
    else place(to);
    if (key) pillAt.set(key, to);
  });
}
let tabRaf = 0;
new MutationObserver(recs => {
  const hit = recs.some(r => r.type === 'attributes' || [...r.addedNodes].some(n => n.nodeType === 1 && (n.matches('.tabs,.tab') || n.querySelector('.tabs'))));
  if (hit && !tabRaf) tabRaf = requestAnimationFrame(() => { tabRaf = 0; syncTabs(); });
})
  .observe($('#view'), { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected'] });
addEventListener('resize', () => requestAnimationFrame(syncTabs));
const fine = matchMedia('(hover:hover) and (pointer:fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
if (fine) {
  const LIT = '.card,.stage,.attn,.ocard,.rail-card,.vwrap,.col';
  let lit = null, px = 0, py = 0, lraf = 0;
  const paint = () => { lraf = 0; if (!lit) return; const r = lit.getBoundingClientRect(); lit.style.setProperty('--mx', (px - r.left) + 'px'); lit.style.setProperty('--my', (py - r.top) + 'px'); };
  document.addEventListener('pointermove', e => {
    px = e.clientX; py = e.clientY;
    const t = e.target.closest ? e.target.closest(LIT) : null;
    const el = t && t.matches('.col') && e.target.closest('.ocard') ? e.target.closest('.ocard') : t;
    if (el !== lit) { if (lit) lit.classList.remove('lit'); lit = el; if (lit) lit.classList.add('lit'); }
    if (!lraf) lraf = requestAnimationFrame(paint);
  }, { passive: true });
  document.addEventListener('pointerleave', () => { if (lit) lit.classList.remove('lit'); lit = null; });
  const cta = $('.top .btn-pri');
  if (cta) {
    cta.addEventListener('pointermove', e => { const r = cta.getBoundingClientRect(); const dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height; cta.style.translate = `${(dx * 8).toFixed(1)}px ${(dy * 6).toFixed(1)}px`; });
    cta.addEventListener('pointerleave', () => { cta.style.translate = ''; });
  }
}

/* ---------- live: orders move through the 15-minute plan, new ones land ---------- */
function updateCounts() {
  try { syncBell(); } catch (e) { }
  const n = scopedActive().length, c = $('#navCount');
  rollTo(c, n); c.style.display = n ? '' : 'none';
}
let tickN = 0;
setInterval(() => {
  if (document.hidden) return;
  const t = now(); let sheetMoved = false;
  for (const o of activeOrders()) {
    const s2 = Q.statusAt(o, t); if (s2 === o.status) continue;
    o.status = s2; if (o.id === sheetOid) sheetMoved = true;
    if ((s2 === 'packing' || s2 === 'out') && !o.rid) autoAssign(o) || forceAssign(o);
    if (s2 === 'delivered' && o.pay === 'pending') o.pay = 'captured';
  }
  let o = null;
  if (!(window.QuickOrders && QuickOrders.STAGE) && $('#live').dataset.on === '1' && Q.stores.some(x => x.open) && (tickN++ % 2 === 0 || Q.rnd() < .4)) {
    o = Q.mkOrder(t, 'new'); o.id = 'QK-' + (+Q.orders[0].id.slice(3) + 1); o._new = true; Q.orders.unshift(o);
    setTimeout(() => { o._new = false; }, 900);
  }
  updateCounts();
  if (ovLive) ovLive();
  if (o && inStore(o) && route.k === 'overview') { const tb = $('#latest'); if (tb) { tb.insertAdjacentHTML('afterbegin', rowLatest(o).replace('class="r"', 'class="r r-in"')); tb.lastElementChild.remove(); } }
  if (ordersRefresh) ordersRefresh(!!o);
  if (window.QA && QA.onChange) QA.onChange();
  if (sheetMoved && sheet.classList.contains('on')) openOrder(sheetOid, true);
}, 10000);

document.addEventListener('DOMContentLoaded', () => { drawStoreSw(); syncLive(); render(); updateCounts(); });
})();
