/* Flyers made in the admin: uploaded pages + tap zones.
   The small details (dates, prices, zones) sit in localStorage so the app and the flipbook know the current
   flyer straight away; page images sit in IndexedDB. There is no server yet, so this lives in this browser.
   Load right after flyer-data.js. Without a stored flyer, flyer-data.js stays as it is. */
(function () {
  const KEY = 'quick.flyers.v1', DB = 'quick-flyer', ST = 'pages';
  const read = () => { try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a.filter(f => f && f.id && Array.isArray(f.pages) && Array.isArray(f.items)) : [] } catch (e) { return [] } };
  let bc; try { bc = new BroadcastChannel('quick-flyer') } catch (e) { }
  const write = a => { localStorage.setItem(KEY, JSON.stringify(a)); try { bc && bc.postMessage({ type: 'flyers' }) } catch (e) { } };
  let dbp;
  const db = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error) }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction(ST, mode), r = fn(t.objectStore(ST)); t.oncomplete = () => res(r && r.result); t.onerror = () => rej(t.error) }));
  const T = s => new Date(s).getTime();

  /* a ?preview=<id> link wins; otherwise the newest published flyer that has started (an ended one still shows, with its ended banner) */
  function pick(list) {
    const pv = new URLSearchParams(location.search).get('preview');
    if (pv) { const f = list.find(x => x.id === pv); if (f && f.pages.length) return f }
    const live = list.filter(f => f.status === 'live' && f.pages.length && T(f.validFrom) <= Date.now()).sort((a, b) => T(b.validFrom) - T(a.validFrom));
    return live.find(f => T(f.validTo) > Date.now()) || live[0] || null;
  }
  const status = f => f.status !== 'live' ? 'Draft' : T(f.validFrom) > Date.now() ? 'Scheduled' : T(f.validTo) <= Date.now() ? 'Ended' : 'Live';

  const api = {
    KEY, list: read, status, get: id => read().find(f => f.id === id) || null,
    save(f) { const a = read(), i = a.findIndex(x => x.id === f.id); f.updatedAt = Date.now(); i < 0 ? a.unshift(f) : a[i] = f; write(a); return f },
    remove(id) { const f = api.get(id); write(read().filter(x => x.id !== id)); if (f) f.pages.forEach(p => p.key && api.delBlob(p.key)) },
    putBlob: (k, b) => tx('readwrite', s => s.put(b, k)),
    getBlob: k => tx('readonly', s => s.get(k)),
    delBlob: k => tx('readwrite', s => s.delete(k)).catch(() => { }),
    async url(p) { if (p.src) return p.src; const b = await api.getBlob(p.key); if (!b) throw new Error('page image missing'); return URL.createObjectURL(b) },
    on(fn) { bc && bc.addEventListener('message', e => fn(e.data)); addEventListener('storage', e => { if (e.key === KEY) fn({ type: 'flyers' }) }) },
    active: () => pick(read())
  };
  window.QuickFlyer = api;

  /* point window.FLYER at the stored flyer, keeping branches and WhatsApp from flyer-data.js */
  const B = window.FLYER; window.FLYER_BASE = B;
  const f = B && pick(read());
  if (!f) return;
  try {
    const day = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', day: 'numeric' }), mon = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', month: 'short' });
    const days = []; for (let t = T(f.validFrom); t <= T(f.validTo) && days.length < 14; t += 864e5) days.push(day.format(t));
    if (!days.length) days.push(day.format(T(f.validFrom)));
    window.FLYER = Object.assign({}, B, {
      id: f.id, title: f.title || 'Weekly flyer', validFrom: f.validFrom, validTo: f.validTo, days, month: mon.format(T(f.validFrom)),
      sections: [], pages: f.pages, items: f.items.filter(it => it.id && it.n).map(it => Object.assign({}, it))
    });
  } catch (e) { window.FLYER = B }
})();
