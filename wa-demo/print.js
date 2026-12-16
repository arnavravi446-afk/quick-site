/* Printing on this computer.
   Every new print job (from this tab or another tab on this device) is reported to watch() listeners,
   and, if this computer is set as a store's counter PC, printed on its default printer as an 80 mm slip.
   Chrome started with --kiosk-printing prints with no dialog, so orders come out by themselves. */
(function () {
  const W = window.WA, KEY = 'quick.wa.thispc';
  let cfg = {};
  try { cfg = JSON.parse(localStorage.getItem(KEY)) || {} } catch (e) { }
  if (!cfg.store) cfg.store = 'all';
  let seen = new Set(W.S.prints.map(j => j.id));
  const cbs = new Set();
  const mine = st => cfg.on && (cfg.store === 'all' || cfg.store === st);

  W.on(S => {
    if (!S.prints.length) { seen = new Set(); return }
    S.prints.slice().reverse().forEach(j => {
      if (seen.has(j.id)) return; seen.add(j.id);
      const o = W.order(j.order); if (!o) return;
      cbs.forEach(f => f(j, o));
      if (mine(j.store)) realPrint(W.receipt(o, j.copy));
    });
  });

  function testOrder(sid) {
    const st = W.store(sid) || W.STORES[0];
    return { id: 'TEST', at: Date.now(), cust: 'Test print', phone: '', area: st.name, bld: '', flat: '', note: 'The printer works', store: st.id, items: [{ name: 'Test line', price: 0, qty: 1 }], sub: 0, fee: 0, total: 0, prints: 1, pin: false };
  }
  addEventListener('wa-test-print', e => { if (mine(e.detail)) realPrint(W.receipt(testOrder(e.detail))) });

  /* the slip's own styles, taken from the page so screen and paper always match */
  function slipCss() {
    const out = [];
    [...document.styleSheets].forEach(sh => { try { [...sh.cssRules].forEach(r => { if (/^\.(rc|rh|rcopy|rno|rc2|rpay|rdash|rcust|rr|rtot|rbox|rbar)\b/.test(r.selectorText || '')) out.push(r.cssText) }) } catch (e) { } });
    return out.join('\n');
  }
  function realPrint(html) {
    const f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0';
    document.body.appendChild(f);
    const d = f.contentDocument; d.open();
    d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Order</title><style>@page{size:80mm auto;margin:0}body{margin:0;width:72mm;padding:3mm 4mm}' + slipCss() + '.rbar,.rpay{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>' + html + '</body></html>');
    d.close();
    setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print() } catch (e) { } setTimeout(() => f.remove(), 60000) }, 250);
  }

  window.WAPrint = {
    watch: f => { cbs.add(f); return () => cbs.delete(f) },
    realPrint, testOrder,
    get cfg() { return Object.assign({}, cfg) },
    set(c) { cfg = Object.assign({}, cfg, c); try { localStorage.setItem(KEY, JSON.stringify(cfg)) } catch (e) { } }
  };
})();
