/* Phone-to-phone play for the standalone version (not usable inside a claude.ai artifact, which blocks WebRTC).
   The host's phone keeps the game and is the only one that writes it. Guests send their changes to the host,
   which stores them and passes them on. PeerJS's public service only introduces the phones to each other. */
window.makeP2P = function (Local, {myId, note, onClock}) {
  const PRE = 'xmas-quiz-quest-', OPTS = window.__PEER || {};
  const codeOf = p => p.split('/')[1];
  const okPath = (p, code) => typeof p === 'string' && new RegExp('^games/' + code + '(/players/[a-z0-9]{2,40})?$', 'i').test(p);
  const isHost = code => { const g = Local.read('games/' + code); return !!g && g.host === myId; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let H = null, G = null; // host session, guest session

  /* ---------- host ---------- */
  function host(code) {
    if (H && H.code === code) return H.ready;
    if (H) H.stop();
    const h = H = {code, conns:new Set(), dead:false, peer:null};
    const send = (c, m) => { try { if (c.open) c.send(m); } catch (e) { console.warn(e); } };
    const docs = () => { const o = {}; Local.keys().filter(k => okPath(k, code)).forEach(k => o[k] = Local.read(k)); return o; };
    const onLocal = p => { if (okPath(p, code)) h.conns.forEach(c => send(c, {t:'doc', p, v:Local.read(p)})); };
    Local.subs.add(onLocal);
    h.stop = () => { h.dead = true; Local.subs.delete(onLocal); clearInterval(h.beat); h.peer && h.peer.destroy(); if (H === h) H = null; };
    const take = (c, m) => {
      if (!m || typeof m !== 'object') return;
      c.seen = Date.now();
      if (m.t === 'hello') return send(c, {t:'all', docs:docs()});
      if (m.t === 'ping') return send(c, {t:'pong', at:m.at, host:Date.now()});
      if (m.t !== 'set' || !okPath(m.p, code)) return;
      const now = Local.read(m.p), v = m.v ?? null, main = m.p === 'games/' + code;
      if (main) {
        if (!v || v.code !== code || v.host !== myId) return;               // a guest may play, not delete or take over the game
        const same = now && now.rev === v.rev && now.ts === v.ts;            // resent after a reconnect
        if (!same && now && (v.rev || 0) <= (now.rev || 0)) { send(c, {t:'doc', p:m.p, v:now}); return send(c, {t:'ack', id:m.id}); }
        if (!same) Local.write(m.p, v);
      } else {
        if (v && (v.uid !== m.p.split('/')[3] || typeof v.name !== 'string')) return;
        if (v) v.name = v.name.slice(0, 16);
        Local.write(m.p, v);
      }
      send(c, {t:'ack', id:m.id});
    };
    h.beat = setInterval(() => { h.conns.forEach(c => { if (Date.now() - c.seen > 20000) { h.conns.delete(c); c.close(); } }); if (h.peer && h.peer.disconnected && !h.peer.destroyed) h.peer.reconnect(); }, 4000);
    let tries = 0;
    h.ready = new Promise((res, rej) => {
      const open = () => {
        if (h.dead) return;
        const peer = h.peer = new Peer(PRE + code, OPTS);
        peer.on('open', () => { note(null); res(); });
        peer.on('connection', c => { c.seen = Date.now(); c.on('open', () => h.conns.add(c)); c.on('data', m => take(c, m)); c.on('close', () => h.conns.delete(c)); c.on('error', () => h.conns.delete(c)); });
        peer.on('error', e => {
          console.warn('host', e.type);
          if (h.dead || peer !== h.peer || !peer.destroyed) return;
          // after a reload the service can hold our name for a while: keep asking
          if (++tries > 4) { note('Could not reach the matchmaking service. Trying again…'); rej(new Error('matchmaking unavailable')); }
          setTimeout(open, 2500);
        });
      };
      open();
    });
    h.ready.catch(() => {});
    return h.ready;
  }

  /* ---------- guest ---------- */
  function guest(code) {
    if (G && G.code === code) return G;
    if (G) G.stop();
    const g = G = {code, docs:null, subs:new Set(), wait:new Map(), n:0, conn:null, peer:null, dead:false, waiters:[]};
    const settle = (ok, v) => { g.waiters.splice(0).forEach(w => ok ? w.res(v) : w.rej(v)); };
    g.stop = () => { g.dead = true; clearInterval(g.beat); g.peer && g.peer.destroy(); g.wait.forEach(w => w.rej(new Error('left the game'))); settle(false, new Error('left the game')); if (G === g) { G = null; note(null); } };
    g.loaded = () => g.docs ? Promise.resolve() : new Promise((res, rej) => g.waiters.push({res, rej}));
    const send = m => { try { if (g.conn && g.conn.open) g.conn.send(m); } catch (e) { console.warn(e); } };
    g.set = (p, v) => new Promise((res, rej) => { const id = myId + '.' + (++g.n), m = {t:'set', id, p, v}; g.wait.set(id, {m, res, rej}); send(m); });
    // the host's clock, measured like NTP: trust the reply that travelled fastest
    const ping = () => send({t:'ping', at:Date.now()});
    const measure = m => {
      const t = Date.now(), rtt = t - m.at; if (!(rtt >= 0 && rtt < 5000) || !Number.isFinite(m.host)) return;
      g.times = [...(g.times || []), {rtt, off:m.host + rtt / 2 - t}].slice(-12);
      const best = g.times.reduce((a, b) => b.rtt < a.rtt ? b : a).off, first = g.off == null; g.off = best;
      if (first) onClock && onClock();
    };
    const got = m => {
      if (!m || typeof m !== 'object') return;
      g.seen = Date.now();
      if (m.t === 'pong') return measure(m);
      if (m.t === 'all') { const old = g.docs || {}; g.docs = m.docs || {}; g.lost = false; note(null); settle(true); new Set([...Object.keys(old), ...Object.keys(g.docs)]).forEach(p => g.subs.forEach(f => f(p))); g.wait.forEach(w => send(w.m)); }
      else if (m.t === 'doc' && g.docs) { if (m.v == null) delete g.docs[m.p]; else g.docs[m.p] = m.v; g.subs.forEach(f => f(m.p)); }
      else if (m.t === 'ack') { const w = g.wait.get(m.id); if (w) { g.wait.delete(m.id); w.res(); } }
    };
    const lost = () => { if (g.dead) return; g.conn = null; if (g.docs) { g.lost = true; note('Connection to the host lost. Reconnecting…'); } };
    const dial = () => {
      if (g.dead || !g.peer || g.peer.destroyed || !g.peer.open) return;
      const c = g.conn = g.peer.connect(PRE + code, {reliable:true}); g.seen = Date.now();
      c.on('open', () => { g.seen = Date.now(); g.times = []; [0, 150, 300, 500, 800, 1200].forEach(d => setTimeout(ping, d)); c.send({t:'hello'}); });
      c.on('data', m => { if (c === g.conn) got(m); });
      c.on('close', () => { if (c === g.conn) lost(); });
      c.on('error', () => { if (c === g.conn) lost(); });
    };
    const open = () => {
      if (g.dead) return;
      const peer = g.peer = new Peer(OPTS); g.peerAt = Date.now();
      peer.on('open', dial);
      peer.on('error', e => {
        console.warn('guest', e.type); if (peer !== g.peer) return;
        lost();
        if (e.type === 'peer-unavailable') { g.missing = (g.missing || 0) + 1; settle(false, Object.assign(new Error('no such game'), {missing:true})); if (g.subs.size) note("Waiting for the host's phone…"); }
      });
    };
    g.beat = setInterval(() => {
      if (g.conn && g.conn.open) ping();
      if (g.conn && Date.now() - g.seen > 12000) { const c = g.conn; lost(); try { c.close(); } catch {} }
      if (g.conn) return;
      if (!g.peer || g.peer.destroyed || (!g.peer.open && Date.now() - g.peerAt > 10000)) { g.peer && g.peer.destroy(); open(); }
      else if (g.peer.disconnected) g.peer.reconnect();
      else dial();
    }, 3000);
    open();
    return g;
  }
  const limit = (p, ms, msg) => Promise.race([p, sleep(ms).then(() => { throw new Error(msg); })]);
  // nobody watches the guest session any more: hang up
  const idle = g => setTimeout(() => { if (G === g && !g.subs.size) g.stop(); }, 800);

  // keep the screen on during a game: a sleeping phone drops its connections
  let lock = null;
  const awake = async () => { try { if ((H || G) && document.visibilityState === 'visible' && navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch {} };
  document.addEventListener('visibilitychange', awake); setInterval(awake, 5000);

  return {
    p2p:true,
    now:() => Date.now() + (G && G.off || 0), // the host's time
    async get(p) {
      const code = codeOf(p);
      if (isHost(code)) return Local.read(p);
      const g = guest(code);
      try { await limit(g.loaded(), 15000, 'timeout'); return g.docs[p] ? JSON.parse(JSON.stringify(g.docs[p])) : null; }
      catch (e) { if (G === g) g.stop(); if (e.missing) return null; note('Could not connect. Try the same Wi-Fi on all phones.', 6000); throw e; }
    },
    async set(p, v) {
      const code = codeOf(p), main = p === 'games/' + code;
      if (isHost(code) || (main && v.host === myId && v.status === 'lobby')) {
        if (!H || H.code !== code) { if (G) G.stop(); try { await host(code); } catch (e) { H && H.stop(); note('Could not reach the matchmaking service. Check your internet connection.', 6000); throw e; } }
        return Local.write(p, v);
      }
      return guest(code).set(p, v);
    },
    async del(p) { return isHost(codeOf(p)) ? Local.write(p, null) : limit(guest(codeOf(p)).set(p, null), 3000, 'timeout'); },
    watchDoc(p, cb) {
      const code = codeOf(p);
      if (isHost(code)) { host(code); return Local.watchDoc(p, cb); }
      const g = guest(code), f = q => { if (q === p && g.docs) cb(g.docs[p] ? JSON.parse(JSON.stringify(g.docs[p])) : null); };
      g.subs.add(f); setTimeout(() => f(p)); return () => { g.subs.delete(f); idle(g); };
    },
    watchCol(c, cb) {
      const code = codeOf(c);
      if (isHost(code)) return Local.watchCol(c, cb);
      const g = guest(code), pre = c + '/', emit = () => { if (g.docs) cb(Object.keys(g.docs).filter(k => k.startsWith(pre)).map(k => JSON.parse(JSON.stringify(g.docs[k])))); };
      const f = q => { if (q.startsWith(pre)) emit(); };
      g.subs.add(f); setTimeout(emit); return () => { g.subs.delete(f); idle(g); };
    },
    _dbg:() => ({H, G})
  };
};
