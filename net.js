/* Online play for the standalone version.
   No phone is in charge. Every phone keeps a full copy of the game and passes changes on through several public
   message relays (MQTT over secure WebSocket) at the same time, so one relay or one phone dropping out does no harm.
   The newest version of the game always wins; phones that missed something are brought up to date within seconds.
   Messages are encrypted with a key made from the game code, so the relays only see scrambled text. */
window.makeNet = function (Local, {myId, note, onClock}) {
  const RELAYS = window.__NET || [
    {url:'wss://broker.hivemq.com:8884/mqtt'},
    {url:'wss://broker.emqx.io:8084/mqtt'},
    {url:'wss://public.cloud.shiftr.io', user:'public', pass:'public'}
  ];
  const enc = new TextEncoder(), dec = new TextDecoder(), copy = v => JSON.parse(JSON.stringify(v));
  const codeOf = p => p.split('/')[1], sleep = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- one relay: a very small MQTT 3.1.1 client that never gives up ---------- */
  function link(relay, topic, onMsg, onState) {
    const L = {up:false, upAt:0, tried:false, dead:false};
    let ws = null, buf = new Uint8Array(0), heard = 0, wait = 800, timer = 0, openedAt = 0;
    const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const packet = (type, body) => { const out = [type]; let n = body.length; do { let d = n % 128; n = n >> 7; out.push(n ? d | 128 : d); } while (n); const a = new Uint8Array(out.length + body.length); a.set(out); a.set(body, out.length); return a; };
    const send = a => { try { if (ws && ws.readyState === 1) { ws.send(a); return true; } } catch (e) { console.warn(e); } return false; };
    const down = () => {
      if (ws) { ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null; try { ws.close(); } catch {} ws = null; }
      L.tried = true; const was = L.up; L.up = false; clearTimeout(timer);
      if (!L.dead) { timer = setTimeout(open, wait + Math.random() * 400); wait = Math.min(wait * 1.7, 8000); }
      if (was) onState();
    };
    const handle = (type, body) => {
      const kind = type >> 4;
      if (kind === 2) { if (body[1] !== 0) return down(); send(packet(0x82, [0, 1, ...str(topic + '/#'), 0])); }
      else if (kind === 9) { if (body[2] > 2) return down(); L.up = L.tried = true; L.upAt = Date.now(); wait = 800; onState(L); }
      else if (kind === 3) { const n = body[0] << 8 | body[1]; onMsg(dec.decode(body.subarray(2, 2 + n)), body.slice(2 + n + ((type & 6) ? 2 : 0))); }
    };
    function open() {
      clearTimeout(timer); if (L.dead) return;
      buf = new Uint8Array(0); openedAt = heard = Date.now();
      try { ws = new WebSocket(relay.url, 'mqtt'); } catch (e) { return down(); }
      ws.binaryType = 'arraybuffer';
      ws.onopen = () => send(packet(0x10, [...str('MQTT'), 4, 2 | (relay.user ? 0xC0 : 0), 0, 40, ...str('q' + Math.random().toString(36).slice(2, 12)), ...(relay.user ? [...str(relay.user), ...str(relay.pass)] : [])]));
      ws.onclose = ws.onerror = down;
      ws.onmessage = e => {
        heard = Date.now(); const d = new Uint8Array(e.data), b = new Uint8Array(buf.length + d.length); b.set(buf); b.set(d, buf.length); buf = b;
        while (buf.length > 1) {
          let n = 0, i = 1, k = 1, c; do { if (i >= buf.length) return; c = buf[i++]; n += (c & 127) * k; k *= 128; } while (c & 128);
          if (buf.length < i + n) return;
          const type = buf[0], body = buf.slice(i, i + n); buf = buf.slice(i + n); handle(type, body);
          if (!ws) return;
        }
      };
    }
    const beat = setInterval(() => { if (!ws) return; const quiet = Date.now() - heard; if (L.up ? quiet > 20000 : Date.now() - openedAt > 9000) down(); else if (L.up && quiet > 7000) send(packet(0xC0, [])); }, 2500);
    L.pub = (name, bytes, keep) => { if (!L.up) return; const t = str(topic + '/' + name), b = new Uint8Array(t.length + bytes.length); b.set(t); b.set(bytes, t.length); send(packet(0x30 | (keep ? 1 : 0), b)); };
    // back from the lock screen or another app: a socket can look open and be dead, so test it or start again at once
    L.check = () => { if (L.dead) return; wait = 800; if (!ws) return open(); if (!L.up) { if (Date.now() - openedAt > 3000) { down(); open(); } return; } const at = Date.now(); send(packet(0xC0, [])); setTimeout(() => { if (ws && L.up && heard < at) { down(); open(); } }, 2500); };
    L.stop = () => { L.dead = true; clearInterval(beat); send(packet(0xE0, [])); down(); };
    open();
    return L;
  }

  /* ---------- a room: everything about one game ---------- */
  let R = null;
  const gp = code => 'games/' + code, pp = (code, u) => `games/${code}/players/${u}`;
  const newer = (a, b) => { // is a newer than b? every phone must answer the same
    if (!b) return true;
    if ((a.rev || 0) !== (b.rev || 0)) return (a.rev || 0) > (b.rev || 0);
    if ((a.ts || 0) !== (b.ts || 0)) return (a.ts || 0) > (b.ts || 0);
    return JSON.stringify(a) > JSON.stringify(b);
  };
  function room(code) {
    if (R && R.code === code) return R;
    if (R) R.stop();
    const r = R = {code, links:[], seen:{}, subs:0, idleAt:Date.now(), at:Date.now(), upAt:0, dead:false, off:0, best:null};
    let key = null, topic = '';
    const up = () => r.links.some(l => l.up);
    r.up = up;
    const seal = async o => { const iv = crypto.getRandomValues(new Uint8Array(12)), ct = new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, enc.encode(JSON.stringify(o)))), b = new Uint8Array(12 + ct.length); b.set(iv); b.set(ct, 12); return b; };
    const pub = async (name, o, keep) => { if (!key || !up()) return; try { const b = await seal(o); r.links.forEach(l => l.pub(name, b, keep)); } catch (e) { console.warn(e); } };
    const players = () => { const pre = gp(code) + '/players/'; return Local.keys().filter(k => k.startsWith(pre)).map(k => Local.read(k)).filter(Boolean); };
    r.players = players;
    r.sendGame = () => { const g = Local.read(gp(code)); if (g) pub('g', g, true); };
    r.sendPlayer = u => { const p = Local.read(pp(code, u)); if (p) pub('p/' + u, p, true); };
    const digest = () => { const g = Local.read(gp(code)), v = {}; players().forEach(p => { v[p.uid] = p.v || 0; }); return {u:myId, rev:g ? g.rev || 0 : -1, ts:g ? g.ts || 0 : 0, v}; };
    r.hi = () => pub('h', digest());
    // someone is behind: pass on what they miss, unless another phone does it first
    const help = {}; const later = (k, f) => { if (!help[k]) help[k] = setTimeout(() => { delete help[k]; f(); }, 60 + Math.random() * 350); };
    const heardOf = k => { if (help[k]) { clearTimeout(help[k]); delete help[k]; } };
    let hiAt = 0;
    const onHi = m => {
      if (m.u === myId) return;
      r.seen[m.u] = Date.now();
      if (m.ask && isRef()) pub('h', {u:myId, to:m.u, ask:m.ask, now:Date.now()});
      if (m.to) { if (m.to === myId) measure(m); return; }
      if (m.rev == null) return;
      const me = digest();
      if (me.rev > m.rev || (me.rev === m.rev && me.ts > m.ts)) later('g', r.sendGame);
      for (const u in me.v) if (me.v[u] > ((m.v || {})[u] || 0)) later('p' + u, () => r.sendPlayer(u));
      const behind = m.rev > me.rev || Object.keys(m.v || {}).some(u => m.v[u] > (me.v[u] || 0));
      if (behind && Date.now() - hiAt > 700) { hiAt = Date.now(); r.hi(); }
    };
    const onMsg = async (t, bytes) => {
      if (!bytes.length || r.dead) return;
      let o; try { o = JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM', iv:bytes.subarray(0, 12)}, key, bytes.subarray(12))).replace(/</g, '‹')); } catch (e) { return; }
      if (r.dead || !o || typeof o !== 'object') return;
      const name = t.slice(topic.length + 1);
      if (name === 'h') return onHi(o);
      r.got = Date.now();
      if (name === 'g') {
        if (o.code !== code) return; const mine = Local.read(gp(code));
        if (newer(o, mine)) { heardOf('g'); Local.write(gp(code), o); } else if (!newer(mine, o)) heardOf('g'); else later('g', r.sendGame);
      } else if (name.startsWith('p/')) {
        const u = name.slice(2); if (o.uid !== u || !/^[a-z0-9]{2,40}$/i.test(u)) return; const mine = Local.read(pp(code, u));
        if (!mine || (o.v || 0) > (mine.v || 0)) { heardOf('p' + u); Local.write(pp(code, u), o); } else if ((o.v || 0) === (mine.v || 0)) heardOf('p' + u); else later('p' + u, () => r.sendPlayer(u));
      }
    };
    /* music in step: everyone follows the clock of the phone that created the game (NTP style, fastest answer counts) */
    const isRef = () => { const g = Local.read(gp(code)); return !!g && g.host === myId; };
    const asks = {}; let samples = [];
    const ask = () => { if (!up() || isRef()) return; const id = Math.random().toString(36).slice(2, 9); asks[id] = Date.now(); pub('h', {u:myId, ask:id}); };
    const measure = m => { const at = asks[m.ask]; if (!at || !Number.isFinite(m.now)) return; delete asks[m.ask]; const t = Date.now(), rtt = t - at; if (rtt < 0 || rtt > 4000) return; samples = [...samples, {rtt, off:m.now + rtt / 2 - t}].slice(-14); const b = samples.reduce((a, c) => c.rtt < a.rtt ? c : a).off, first = r.best == null || Math.abs(b - r.off) > 60; r.best = r.off = b; if (first && samples.length > 2 && onClock) onClock(); };
    r.burst = () => { samples = []; [200, 500, 800, 1200, 1700, 2300].forEach(d => setTimeout(ask, d)); };
    let noteOn = false, downAt = Date.now();
    const status = () => {
      if (up()) { if (noteOn) { noteOn = false; note(null); } downAt = 0; }
      else { downAt = downAt || Date.now(); if (Date.now() - downAt > 5000 && r.subs && !noteOn) { noteOn = true; note('Connection lost. Reconnecting… You keep your place in the game.'); } }
    };
    const onState = l => {
      if (l) { // a relay just came up: tell everyone where we are, and store our copy there for phones that come later
        if (r.links.filter(x => x.up).length === 1) { r.upAt = Date.now(); r.burst(); }
        r.hi(); setTimeout(() => { if (!r.dead) { r.sendGame(); if (Local.read(pp(code, myId))) r.sendPlayer(myId); } }, 700);
      }
      status();
    };
    const beat = setInterval(() => { r.hi(); status(); if (!r.subs && Date.now() - r.idleAt > 25000) r.stop(); }, 4000), slow = setInterval(ask, 20000);
    r.away = u => u !== myId && up() && Date.now() - r.upAt > 15000 && Date.now() - (r.seen[u] || 0) > 20000;
    r.fresh = () => up() && Date.now() - r.upAt > 1800;
    r.check = () => { r.links.forEach(l => l.check()); if (up()) { r.upAt = Date.now(); r.hi(); } };
    r.stop = () => {
      if (r.dead) return;
      const g = Local.read(gp(code)); // a finished game that everybody has seen: leave nothing behind on the relays
      if (g && g.status === 'finished' && up() && g.order.every(u => !r.away(u))) r.links.forEach(l => { l.pub('g', new Uint8Array(0), true); players().forEach(p => l.pub('p/' + p.uid, new Uint8Array(0), true)); });
      r.dead = true; clearInterval(beat); clearInterval(slow); r.links.forEach(l => l.stop()); if (noteOn) note(null); if (R === r) R = null;
    };
    r.ready = (async () => {
      const base = await crypto.subtle.importKey('raw', enc.encode(code), 'PBKDF2', false, ['deriveBits']);
      const bits = new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2', hash:'SHA-256', salt:enc.encode('christmas-quiz-quest-2'), iterations:150000}, base, 384));
      key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
      topic = 'xqq2/' + [...bits.slice(32)].map(b => b.toString(16).padStart(2, '0')).join('');
      if (!r.dead) r.links = RELAYS.map(x => link(x, topic, onMsg, onState));
    })();
    return r;
  }

  const wake = () => { if (document.visibilityState === 'visible' && R) R.check(); };
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake); addEventListener('pageshow', e => { if (e.persisted) wake(); });
  // keep the screen on during a game
  let lock = null;
  const awake = async () => { try { if (R && R.subs && document.visibilityState === 'visible' && navigator.wakeLock && (!lock || lock.released)) lock = await navigator.wakeLock.request('screen'); } catch {} };
  document.addEventListener('visibilitychange', awake); setInterval(awake, 5000);
  // forget games of days ago
  try { Local.keys().filter(k => /^games\/[A-Z]{4}$/.test(k)).forEach(k => { const g = Local.read(k); if (g && Date.now() - (g.ts || g.created || 0) > 3 * 864e5) Local.keys().filter(x => x === k || x.startsWith(k + '/')).forEach(x => Local.write(x, null)); }); } catch (e) { console.warn(e); }

  const hold = r => { r.subs++; return () => { r.subs--; r.idleAt = Date.now(); }; };
  return {
    now:() => Date.now() + (R ? R.off : 0),
    away:u => !!R && R.away(u),
    fresh:() => !R || R.fresh(),
    // look a game up; quick = only checking whether a new code is free
    async get(p, quick) {
      const r = room(codeOf(p)), t0 = Date.now(), have = () => Local.read(p);
      await r.ready;
      while (Date.now() - t0 < 14000) {
        if (r.dead) throw new Error('left');
        if (have() && r.up()) return copy(have());
        const ups = r.links.filter(l => l.up), last = Math.max(0, ...ups.map(l => l.upAt)), quiet = Date.now() - last;
        if (ups.length && quiet > (quick ? 1200 : 3000) && (quick || r.links.every(l => l.tried) || Date.now() - t0 > 9000)) return have();
        await sleep(80);
      }
      if (r.up()) return have();
      note('No connection. Check the internet on this phone and try again.', 6000); throw new Error('offline');
    },
    async set(p, v) {
      const code = codeOf(p), r = room(code), u = p.split('/')[3];
      if (u) { const old = Local.read(p); Local.write(p, {...v, v:Math.max((old && old.v || 0) + 1, Date.now())}); await r.ready; r.sendPlayer(u); }
      else { Local.write(p, v); await r.ready; r.sendGame(); }
    },
    async del(p) { return this.set(p, {uid:p.split('/')[3], gone:true}); },
    watchDoc(p, cb) { const r = room(codeOf(p)), free = hold(r), off = Local.watchDoc(p, v => { if (v) cb(v); }); return () => { off(); free(); }; },
    watchCol(c, cb) { const r = room(codeOf(c)), free = hold(r), off = Local.watchCol(c, ps => cb(ps.filter(p => !p.gone))); return () => { off(); free(); }; },
    _dbg:() => R
  };
};
