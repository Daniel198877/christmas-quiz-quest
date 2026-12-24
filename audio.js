/* Christmas Quiz Quest audio: a generated winter folk-fantasy score with sleigh bells and sound effects, all synthesized with Web Audio. */
(function(){
const A = window.RQAudio = {};
const pref = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v === '1'; } catch (e) { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v ? '1' : '0'); } catch (e) {} };
try { if (localStorage.getItem('rq-audio-v') !== '2') { localStorage.setItem('rq-music', '1'); localStorage.setItem('rq-sfx', '1'); localStorage.setItem('rq-audio-v', '2'); } } catch (e) {} // earlier builds could leave music switched off
let ctx = null, master, musicBus, sfxBus, revIn;
let musicOn = pref('rq-music', true), sfxOn = pref('rq-sfx', true);
let mood = 'calm', timer = null, step = 0, nextT = 0, wanted = false, epoch = 0; // epoch: shared wall-clock start (ms) so every phone plays the same bar at the same time
A.musicOn = () => musicOn; A.sfxOn = () => sfxOn;

function build(){
  master = ctx.createGain(); master.gain.value = 0.85; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.connect(master);
  // reverb from generated impulse
  const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  const conv = ctx.createConvolver(); conv.buffer = ir;
  revIn = ctx.createGain(); revIn.gain.value = 0.55; revIn.connect(conv); conv.connect(comp);
  musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? 0.3 : 0; musicBus.connect(comp);
  sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 0.75 : 0; sfxBus.connect(comp);
}
A.state = () => ctx ? ctx.state : 'none';
A.unlock = () => {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    build();
  }
  if (ctx.state !== 'running') { try { ctx.resume(); } catch (e) {} }
  try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) {} // iOS needs a sound started inside the tap
  if (wanted) startMusic();
};
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });

/* ---------- instruments ---------- */
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
function voice(type, f, t, {v = 0.2, a = 0.005, d = 1.2, bus, rev = 0.3, lp = 0, detune = 0} = {}){
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  let n = o; if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); n = fl; }
  n.connect(g); g.connect(bus || sfxBus); if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(revIn); }
  o.start(t); o.stop(t + a + d + 0.05);
  return o;
}
function noise(t, {dur = 0.3, v = 0.3, type = 'lowpass', f = 1000, q = 1, f2 = 0, bus, rev = 0.2, a = 0.005} = {}){
  const len = Math.ceil(ctx.sampleRate * (dur + 0.05)), b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = b;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q; if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(g); g.connect(bus || sfxBus); if (rev) { const r = ctx.createGain(); r.gain.value = rev; g.connect(r); r.connect(revIn); }
  s.start(t); s.stop(t + dur + 0.05);
}
const harp = (m, t, v = 0.16) => { voice('triangle', mtof(m), t, {v, d:1.6, bus:musicBus, rev:0.45, lp:3200}); voice('sine', mtof(m + 12), t, {v:v * 0.25, d:0.8, bus:musicBus, rev:0.4}); };
function flute(m, t, dur, v = 0.075){
  const f = mtof(m), o = ctx.createOscillator(), o2 = ctx.createOscillator(); o.type = 'sine'; o2.type = 'triangle';
  o.frequency.value = f; o2.frequency.value = f;
  const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.2; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + Math.min(0.35, dur * 0.6));
  lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
  const g = ctx.createGain(), g2 = ctx.createGain(); g2.gain.value = 0.25;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.07); g.gain.setValueAtTime(v * 0.85, t + Math.max(0.08, dur - 0.12)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.18);
  o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musicBus); const r = ctx.createGain(); r.gain.value = 0.55; g.connect(r); r.connect(revIn);
  [o, o2, lfo].forEach(x => { x.start(t); x.stop(t + dur + 0.25); });
}
function pad(ms, t, dur, v = 0.035){ ms.forEach(m => [-6, 6].forEach(dt => voice('sawtooth', mtof(m), t, {v, a:0.6, d:dur + 0.6, bus:musicBus, rev:0.5, lp:800, detune:dt}))); }
function drum(t, v = 0.22){
  const o = ctx.createOscillator(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.18);
  const g = ctx.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(g); g.connect(musicBus); o.start(t); o.stop(t + 0.32);
  noise(t, {dur:0.07, v:v * 0.35, f:700, bus:musicBus, rev:0.1});
}
const shaker = (t, v = 0.05) => noise(t, {dur:0.05, v, type:'highpass', f:6000, bus:musicBus, rev:0});

/* ---------- the score: traditional carols (Deck the Halls, Jingle Bells) in G major, 4/4, with sleigh bells ---------- */
const CH = {G:[43, 47, 50], C:[48, 52, 55], D:[50, 54, 57], Em:[40, 43, 47], Am:[45, 48, 52]};
const DECK = [ // [chord, [[step, length, midi]...]] one bar = 8 eighth-note steps
  ['G', [[0, 3, 86], [3, 1, 84], [4, 2, 83], [6, 2, 81]]],
  ['G', [[0, 2, 79], [2, 2, 81], [4, 2, 83], [6, 2, 79]]],
  ['D', [[0, 1, 81], [1, 1, 83], [2, 1, 84], [3, 1, 81], [4, 3, 83], [7, 1, 81]]],
  ['D', [[0, 2, 79], [2, 2, 78], [4, 4, 79]]],
  ['G', [[0, 3, 86], [3, 1, 84], [4, 2, 83], [6, 2, 81]]],
  ['G', [[0, 2, 79], [2, 2, 81], [4, 2, 83], [6, 2, 79]]],
  ['D', [[0, 2, 83], [2, 2, 81], [4, 2, 79], [6, 2, 78]]],
  ['G', [[0, 6, 79], [6, 2, 0]]]
];
const JINGLE = [
  ['G', [[0, 2, 83], [2, 2, 83], [4, 4, 83]]],
  ['G', [[0, 2, 83], [2, 2, 83], [4, 4, 83]]],
  ['G', [[0, 2, 83], [2, 2, 86], [4, 3, 79], [7, 1, 81]]],
  ['G', [[0, 8, 83]]],
  ['C', [[0, 2, 84], [2, 2, 84], [4, 3, 84], [7, 1, 84]]],
  ['C', [[0, 2, 84], [2, 2, 83], [4, 2, 83], [6, 1, 83], [7, 1, 83]]],
  ['D', [[0, 2, 81], [2, 2, 81], [4, 2, 83], [6, 2, 81]]],
  ['D', [[0, 6, 86], [6, 2, 0]]]
];
const JINGLE2 = [
  ['G', [[0, 2, 83], [2, 2, 83], [4, 4, 83]]],
  ['G', [[0, 2, 83], [2, 2, 83], [4, 4, 83]]],
  ['G', [[0, 2, 83], [2, 2, 86], [4, 3, 79], [7, 1, 81]]],
  ['G', [[0, 8, 83]]],
  ['C', [[0, 2, 84], [2, 2, 84], [4, 3, 84], [7, 1, 84]]],
  ['C', [[0, 2, 84], [2, 2, 83], [4, 2, 83], [6, 1, 83], [7, 1, 83]]],
  ['D', [[0, 2, 86], [2, 2, 84], [4, 2, 81], [6, 2, 78]]],
  ['G', [[0, 8, 79]]]
];
const SONGS = {
  calm:{bpm:104, bars:[...DECK, ...JINGLE], drums:0.1, hard:false},
  final:{bpm:132, bars:[...JINGLE, ...DECK, ...JINGLE2], drums:0.2, hard:true}
};
/* a glockenspiel: bright sine with an inharmonic overtone */
function glock(m, t, len, v = 0.11){
  const f = mtof(m);
  voice('sine', f, t, {v, a:0.004, d:0.55 + len * 0.12, bus:musicBus, rev:0.5});
  voice('sine', f * 2.76, t, {v:v * 0.22, a:0.002, d:0.25, bus:musicBus, rev:0.5});
  voice('triangle', f, t, {v:v * 0.35, a:0.004, d:0.35, bus:musicBus, rev:0.3, lp:3500});
}
const bellJingle = (t, v) => [0, 0.025, 0.05].forEach((d, k) => noise(t + d, {dur:0.07, v:(v - k * 0.008), type:'highpass', f:6500 + k * 1200, q:2, bus:musicBus, rev:0.35}));
function tick(){
  if (!ctx) return;
  const song = SONGS[mood] || SONGS.calm, e = 60 / song.bpm / 2; // one eighth note
  while (nextT < ctx.currentTime + 0.25) {
    if (epoch && step % 8 === 0) { // once a bar: stay on the shared clock
      const err = elapsed() + (nextT - ctx.currentTime) - step * e;
      if (Math.abs(err) > 0.3) { align(); continue; }
      if (Math.abs(err) > 0.012) nextT = Math.max(ctx.currentTime + 0.005, nextT - err);
    }
    const bar = Math.floor(step / 8) % song.bars.length, s = step % 8, [chn, mel] = song.bars[bar], ch = CH[chn];
    // oom-pah bass and chord stabs
    if (s === 0 || s === 4) { voice('triangle', mtof(ch[s === 0 ? 0 : 2] - 12 + 12), nextT, {v:0.2, a:0.01, d:0.4, bus:musicBus, rev:0.15, lp:700}); drum(nextT, s === 0 ? song.drums * 1.2 : song.drums * 0.8); }
    if (s === 2 || s === 6) ch.forEach(m => voice('triangle', mtof(m + 12), nextT, {v:0.06, a:0.008, d:0.22, bus:musicBus, rev:0.25, lp:1800}));
    if (song.hard && (s === 2 || s === 6)) noise(nextT, {dur:0.1, v:0.07, type:'bandpass', f:2500, q:1, bus:musicBus, rev:0.2});
    // sleigh bells: steady jingle with accents
    bellJingle(nextT, s % 2 === 0 ? 0.045 : 0.03);
    if (song.hard) shaker(nextT + e / 2, 0.025);
    // the tune, plus a quiet harp arpeggio underneath
    mel.forEach(([p, l, m]) => { if (p === s && m) { glock(m, nextT, l * e); if (song.hard || bar >= 8) glock(m - 12, nextT, l * e, 0.04); } });
    if (s === 1 || s === 5) voice('sine', mtof(ch[1] + 24), nextT, {v:0.035, d:0.5, bus:musicBus, rev:0.6});
    step++; nextT += e;
  }
}
function startMusic(){
  wanted = true; if (!ctx || timer) return;
  align(); timer = setInterval(() => { if (ctx.state !== 'running') { asleep = true; return; } if (asleep) { asleep = false; align(); } tick(); }, 60);
}
A.music = on => { wanted = on; if (on) startMusic(); else if (timer) { clearInterval(timer); timer = null; } };
/* seconds since the shared start, as heard: speakers lag behind the audio clock by a different amount on each phone */
A.clock = () => Date.now();
let asleep = false;
const elapsed = () => (A.clock() - epoch) / 1000 + (ctx.outputLatency || ctx.baseLatency || 0);
A.resync = () => { if (epoch && timer) align(); };
function align(){
  if (!ctx) return;
  if (!epoch) { step = 0; nextT = ctx.currentTime + 0.1; return; }
  const e = 60 / (SONGS[mood] || SONGS.calm).bpm / 2, el = elapsed();
  let n = Math.ceil(el / e); if (n * e - el < 0.03) n++; n = Math.max(0, n);
  step = n; nextT = ctx.currentTime + (n * e - el);
}
A._dbg = () => ({step, nextT, now:ctx && ctx.currentTime, epoch, mood, lat:ctx && (ctx.outputLatency || ctx.baseLatency || 0), e:60 / SONGS[mood].bpm / 2});
A.setMood = (m, ep) => { if (!SONGS[m] || (m === mood && (!ep || ep === epoch))) return; mood = m; if (ep) epoch = ep; if (timer) align(); else step = 0; };
A.toggleMusic = () => { musicOn = !musicOn; save('rq-music', musicOn); if (ctx) musicBus.gain.setTargetAtTime(musicOn ? 0.3 : 0, ctx.currentTime, 0.2); return musicOn; };
A.toggleSfx = () => { sfxOn = !sfxOn; save('rq-sfx', sfxOn); if (ctx) sfxBus.gain.setTargetAtTime(sfxOn ? 0.75 : 0, ctx.currentTime, 0.05); return sfxOn; };

/* ---------- sound effects ---------- */
const now = () => ctx.currentTime + 0.01;
const FX = {
  click(){ voice('sine', 900, now(), {v:0.05, d:0.06, rev:0}); },
  dice(){ const t = now(); for (let i = 0; i < 9; i++) { const tt = t + i * 0.085 + Math.random() * 0.03; noise(tt, {dur:0.04, v:0.25 - i * 0.015, type:'bandpass', f:1800 + Math.random() * 1500, q:4, rev:0.1}); voice('square', 300 + Math.random() * 200, tt, {v:0.02, d:0.03, rev:0}); } },
  step(){ const t = now(); voice('sine', 140, t, {v:0.09, d:0.08, rev:0}); noise(t, {dur:0.05, v:0.05, f:500, rev:0}); },
  correct(){ const t = now(); [72, 76, 79, 84].forEach((m, i) => { voice('triangle', mtof(m), t + i * 0.09, {v:0.18, d:0.9, rev:0.5}); voice('sine', mtof(m + 12), t + i * 0.09, {v:0.08, d:0.6, rev:0.5}); }); for (let i = 0; i < 8; i++) voice('sine', 2000 + Math.random() * 2500, t + 0.35 + i * 0.05, {v:0.03, d:0.25, rev:0.6}); },
  wrong(){ const t = now(); voice('sawtooth', mtof(55), t, {v:0.12, d:0.35, lp:900, rev:0.2}); voice('sawtooth', mtof(50), t + 0.3, {v:0.12, d:0.7, lp:700, rev:0.3}); voice('sine', 70, t + 0.3, {v:0.2, d:0.5, rev:0}); },
  tick(){ const t = now(); voice('square', 1300, t, {v:0.04, d:0.04, rev:0, lp:3000}); },
  timeout(){ const t = now(); [0, 0.18, 0.36].forEach((d, i) => voice('square', 520 - i * 60, t + d, {v:0.06, d:0.15, lp:1800, rev:0.1})); },
  treasure(){ const t = now(); [0, 0.12, 0.22, 0.3].forEach((d, i) => { voice('square', 1900 + i * 300, t + d, {v:0.05, d:0.18, lp:6000, rev:0.4}); voice('sine', 2600 + i * 400, t + d + 0.02, {v:0.06, d:0.3, rev:0.5}); }); },
  dragon(){ const t = now(); noise(t, {dur:1.8, v:0.32, f:700, f2:140, rev:0.5, a:0.15}); voice('sawtooth', 70, t, {v:0.16, d:1.4, rev:0.4, lp:420}); voice('sawtooth', 52, t + 0.2, {v:0.14, d:1.2, rev:0.4, lp:300}); noise(t + 0.7, {dur:1.1, v:0.3, type:'bandpass', f:1500, q:0.6, rev:0.3, a:0.1}); },
  eruption(){ const t = now(); voice('sine', 38, t, {v:0.5, d:1.8, rev:0.3}).frequency.exponentialRampToValueAtTime(24, t + 1.6); noise(t + 0.15, {dur:2.8, v:0.6, f:500, f2:50, rev:0.6, a:0.03}); noise(t + 0.2, {dur:0.5, v:0.5, type:'bandpass', f:2200, f2:300, q:0.7, rev:0.4}); for (let i = 0; i < 14; i++) noise(t + 0.5 + Math.random() * 1.8, {dur:0.08, v:0.18, type:'bandpass', f:1500 + Math.random() * 2500, q:6, rev:0.2}); voice('sawtooth', 95, t + 0.1, {v:0.14, d:1.6, lp:300, rev:0.3}); },
  flood(){ const t = now(); noise(t, {dur:3, v:0.4, type:'bandpass', f:350, f2:1600, q:0.5, rev:0.5, a:0.7}); for (let i = 0; i < 9; i++) { const tt = t + 0.4 + i * 0.22 + Math.random() * 0.1; const o = voice('sine', 300 + Math.random() * 300, tt, {v:0.07, d:0.14, rev:0.5}); o.frequency.exponentialRampToValueAtTime(900 + Math.random() * 500, tt + 0.1); } voice('sine', 70, t + 0.2, {v:0.2, d:2, rev:0.4}); },
  avalanche(){ const t = now(); noise(t, {dur:0.25, v:0.45, type:'highpass', f:1800, rev:0.3}); noise(t + 0.15, {dur:3, v:0.55, f:700, f2:60, rev:0.6, a:0.3}); voice('sine', 48, t + 0.3, {v:0.3, d:2, rev:0.3}); for (let i = 0; i < 18; i++) { const tt = t + 0.4 + i * 0.1 + Math.random() * 0.15; voice('square', 90 + Math.random() * 120, tt, {v:0.07, d:0.07, lp:700, rev:0.2}); noise(tt, {dur:0.06, v:0.12, f:600, rev:0.1}); } },
  blizzard(){ const t = now(); noise(t, {dur:4, v:0.32, type:'bandpass', f:600, f2:2600, q:1.2, rev:0.6, a:1}); noise(t + 1.2, {dur:3, v:0.26, type:'bandpass', f:2400, f2:700, q:1.4, rev:0.6, a:0.8}); [0, 0.8, 1.7, 2.6].forEach((d, i) => voice('sine', mtof([88, 91, 86, 93][i]), t + d, {v:0.035, d:1.4, rev:0.8})); },
  sleigh(){ const t = now(); for (let i = 0; i < 16; i++) { const tt = t + i * 0.085; noise(tt, {dur:0.08, v:0.1 + (i % 2) * 0.04, type:'highpass', f:6500, rev:0.4}); voice('triangle', [2093, 2637, 2349, 3136][i % 4], tt, {v:0.05, d:0.35, rev:0.5}); } [60, 64, 67, 72].forEach((m, i) => voice('triangle', mtof(m + 12), t + 1.4 + i * 0.12, {v:0.08, d:0.8, rev:0.6})); },
  gift(){ const t = now(); noise(t, {dur:0.12, v:0.2, type:'highpass', f:3500, rev:0.2}); [784, 988, 1175, 1568, 1976].forEach((f, i) => { voice('triangle', f, t + 0.08 + i * 0.07, {v:0.1, d:0.6, rev:0.5}); voice('sine', f * 2, t + 0.08 + i * 0.07, {v:0.03, d:0.4, rev:0.6}); }); },
  clear(){ const t = now(); [523, 659, 784, 1047].forEach((f, i) => voice('sine', f, t + i * 0.11, {v:0.1, d:0.9, rev:0.6})); noise(t, {dur:0.6, v:0.1, type:'bandpass', f:400, f2:2500, rev:0.5, a:0.2}); },
  blocked(){ const t = now(); voice('square', 150, t, {v:0.14, d:0.08, lp:900}); voice('square', 120, t + 0.12, {v:0.14, d:0.16, lp:700}); noise(t, {dur:0.12, v:0.2, f:500}); },
  dash_volcano(){ const t = now(); noise(t, {dur:0.9, v:0.3, type:'bandpass', f:3000, f2:800, q:0.8, rev:0.2}); for (let i = 0; i < 8; i++) noise(t + i * 0.1, {dur:0.05, v:0.2, type:'highpass', f:4500, rev:0.1}); [0, 0.14, 0.28, 0.42].forEach(d => voice('sine', 160, t + d, {v:0.12, d:0.1, rev:0})); },
  dash_flood(){ const t = now(); [0, 0.2, 0.4, 0.6].forEach(d => noise(t + d, {dur:0.25, v:0.3, type:'bandpass', f:900, f2:2500, q:1, rev:0.4, a:0.03})); voice('sine', 200, t + 0.7, {v:0.15, d:0.5, rev:0.5}).frequency.exponentialRampToValueAtTime(80, t + 1); },
  dash_avalanche(){ const t = now(); for (let i = 0; i < 9; i++) { noise(t + i * 0.11, {dur:0.07, v:0.22, type:'bandpass', f:1500, q:3, rev:0.1}); voice('sine', 130 + i * 8, t + i * 0.11 + 0.03, {v:0.08, d:0.07, rev:0}); } },
  det_volcano(){ const t = now(); [0, 0.25, 0.5, 0.75].forEach((d, i) => { noise(t + d, {dur:0.14, v:0.22, f:900, rev:0.2}); voice('triangle', 220 + i * 40, t + d, {v:0.08, d:0.25, rev:0.3}); }); },
  det_flood(){ const t = now(); voice('sawtooth', 110, t, {v:0.2, a:0.1, d:1.1, lp:500, rev:0.5}); voice('sawtooth', 165, t, {v:0.14, a:0.1, d:1.1, lp:500, rev:0.5}); noise(t + 0.3, {dur:1.8, v:0.18, type:'bandpass', f:500, f2:1200, rev:0.5, a:0.4}); },
  det_avalanche(){ const t = now(); for (let i = 0; i < 6; i++) { noise(t + i * 0.2, {dur:0.18, v:0.25, type:'bandpass', f:2000, f2:500, q:1.5, rev:0.2}); voice('triangle', 300, t + i * 0.2 + 0.1, {v:0.05, d:0.1, rev:0.1}); } },
  p_fifty(){ const t = now(); [0, 0.1].forEach(d => { voice('square', 1800, t + d, {v:0.06, d:0.05, rev:0.2}); noise(t + d, {dur:0.12, v:0.2, type:'highpass', f:3000, f2:6000, rev:0.2}); }); },
  p_shield(){ const t = now(); voice('square', 400, t, {v:0.14, d:0.12, lp:2000, rev:0.4}); voice('triangle', 800, t, {v:0.1, d:0.7, rev:0.5}); noise(t, {dur:0.1, v:0.3, type:'highpass', f:1500}); },
  p_reroll(){ const t = now(); const o = voice('sine', 300, t, {v:0.1, d:0.5, rev:0.5}); o.frequency.exponentialRampToValueAtTime(1400, t + 0.4); FX.dice(); },
  p_bless(){ const t = now(); [60, 64, 67, 72].forEach(m => [0, 0.01].forEach(d => voice('sine', mtof(m + 12), t + d, {v:0.07, a:0.25, d:1.4, rev:0.8}))); },
  p_steal(){ FX.steal(); },
  p_tune(){ const t = now(); [74, 78, 81, 86, 81, 78].forEach((m, i) => voice('triangle', mtof(m), t + i * 0.09, {v:0.1, d:0.5, rev:0.6})); },
  p_grow(){ const t = now(); const o = voice('sine', 180, t, {v:0.12, a:0.2, d:0.9, rev:0.4}); o.frequency.exponentialRampToValueAtTime(700, t + 0.8); for (let i = 0; i < 6; i++) voice('triangle', 700 + i * 150, t + 0.3 + i * 0.08, {v:0.04, d:0.3, rev:0.6}); },
  p_wings(){ const t = now(); [0, 0.22, 0.44].forEach(d => noise(t + d, {dur:0.3, v:0.35, type:'bandpass', f:300, f2:1400, q:0.7, rev:0.3, a:0.1})); voice('sawtooth', 80, t + 0.5, {v:0.1, d:0.7, lp:250, rev:0.4}); },
  p_prayer(){ const t = now(); [57, 64, 69, 76].forEach((m, i) => voice('sine', mtof(m), t + i * 0.12, {v:0.08, a:0.2, d:1.5, rev:0.9})); },
  p_hex(){ FX.hex(); },
  p_clock(){ const t = now(); for (let i = 0; i < 10; i++) voice('square', 1500 + (i % 2) * 300, t + i * 0.06, {v:0.04, d:0.03, rev:0, lp:4000}); voice('triangle', 1760, t + 0.7, {v:0.12, d:0.6, rev:0.5}); },
  p_freeze(){ const t = now(); noise(t, {dur:0.6, v:0.3, type:'highpass', f:3000, f2:9000, rev:0.5}); [96, 100, 103, 108].forEach((m, i) => voice('sine', mtof(m), t + 0.05 + i * 0.06, {v:0.06, d:0.9, rev:0.8})); voice('sine', 60, t, {v:0.1, d:0.6}); },
  p_trail(){ const t = now(); [0, 0.28].forEach(d => { noise(t + d, {dur:0.12, v:0.45, type:'bandpass', f:700, q:2, rev:0.2}); voice('sine', 90, t + d, {v:0.3, d:0.18, rev:0}); }); voice('sawtooth', 130, t + 0.6, {v:0.08, d:0.7, lp:600, rev:0.5}); voice('sawtooth', 196, t + 0.6, {v:0.07, d:0.7, lp:600, rev:0.5}); },
  p_swap(){ const t = now(); for (let i = 0; i < 7; i++) voice('sine', 400 + Math.random() * 500, t + i * 0.06, {v:0.07, d:0.15, rev:0.3}); const o = voice('triangle', 300, t + 0.4, {v:0.1, d:0.35, rev:0.4}); o.frequency.exponentialRampToValueAtTime(1500, t + 0.65); noise(t + 0.6, {dur:0.2, v:0.2, type:'highpass', f:2500}); },
  p_gift(){ FX.gift(); FX.sleigh && setTimeout(() => {}, 0); },
  p_extra(){ const t = now(); [67, 72, 76, 79].forEach((m, i) => voice('sawtooth', mtof(m), t + i * 0.07, {v:0.07, d:0.4, lp:2200, rev:0.4})); drumFx(t); drumFx(t + 0.14); },
  trapset(){ const t = now(); voice('square', 190, t, {v:0.1, d:0.08}); voice('square', 140, t + 0.1, {v:0.1, d:0.1}); noise(t + 0.05, {dur:0.2, v:0.12, f:900, rev:0.1}); voice('triangle', 880, t + 0.22, {v:0.07, d:0.4, rev:0.5}); },
  trap(){ const t = now(); noise(t, {dur:0.12, v:0.4, type:'highpass', f:2500, rev:0.2}); voice('sawtooth', 330, t, {v:0.16, d:0.5, lp:900}); voice('sawtooth', 247, t + 0.15, {v:0.16, d:0.5, lp:800}); voice('sawtooth', 165, t + 0.3, {v:0.18, d:0.7, lp:700}); },
  storm(){ const t = now(); noise(t, {dur:2.2, v:0.5, f:400, f2:80, rev:0.6, a:0.02}); noise(t, {dur:0.25, v:0.35, type:'highpass', f:2000, rev:0.4}); voice('sine', 50, t, {v:0.3, d:1.6, rev:0.2}); },
  fortune(){ const t = now(); for (let i = 0; i < 10; i++) voice('sine', mtof(74 + [0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i]), t + i * 0.06, {v:0.06, d:0.7, rev:0.7}); },
  portal(){ const t = now(); noise(t, {dur:0.9, v:0.3, type:'bandpass', f:300, f2:4000, q:3, rev:0.5, a:0.2}); voice('sine', 300, t, {v:0.08, d:0.9, rev:0.6}).frequency.exponentialRampToValueAtTime(1500, t + 0.8); },
  power(){ const t = now(); [62, 69, 74, 78].forEach((m, i) => voice('sine', mtof(m), t + i * 0.04, {v:0.07, a:0.25, d:0.9, rev:0.7})); for (let i = 0; i < 10; i++) voice('triangle', 1500 + Math.random() * 3000, t + 0.2 + i * 0.04, {v:0.025, d:0.2, rev:0.6}); },
  hex(){ const t = now(); const o = voice('sawtooth', 220, t, {v:0.12, d:0.6, lp:1200, rev:0.5}); o.frequency.exponentialRampToValueAtTime(55, t + 0.6); noise(t + 0.45, {dur:0.4, v:0.25, f:900, rev:0.4}); },
  steal(){ const t = now(); voice('square', 2400, t, {v:0.05, d:0.12, rev:0.3}); voice('square', 3200, t + 0.25, {v:0.05, d:0.2, rev:0.3}); noise(t, {dur:0.25, v:0.1, type:'bandpass', f:3000, f2:1200, rev:0.2}); },
  yourTurn(){ const t = now(); voice('sine', mtof(81), t, {v:0.12, d:1.2, rev:0.6}); voice('sine', mtof(88), t + 0.12, {v:0.1, d:1.4, rev:0.6}); },
  fanfare(){ const t = now(); [[67, 0, 0.15], [72, 0.15, 0.15], [76, 0.3, 0.15], [79, 0.45, 0.5], [76, 0.95, 0.15], [79, 1.1, 0.8]].forEach(([m, d, l]) => { voice('sawtooth', mtof(m), t + d, {v:0.09, a:0.02, d:l + 0.2, lp:2200, rev:0.4}); voice('square', mtof(m - 12), t + d, {v:0.03, a:0.02, d:l + 0.2, lp:1500, rev:0.3}); }); drumFx(t); drumFx(t + 0.45); drumFx(t + 1.1); },
  victory(){ FX.fanfare(); const t = now() + 1.9; [[72, 76, 79], [74, 77, 81], [76, 79, 84]].forEach((c, i) => c.forEach(m => voice('sawtooth', mtof(m), t + i * 0.5, {v:0.06, a:0.03, d:i === 2 ? 1.6 : 0.5, lp:2400, rev:0.5}))); },
  cheer(){ const t = now(); for (let i = 0; i < 5; i++) voice('triangle', 500 + Math.random() * 400, t + i * 0.05, {v:0.02, d:0.15, rev:0.3}); },
  firework(){ const t = now(); const o = voice('sine', 400, t, {v:0.04, d:0.5, rev:0.3}); o.frequency.exponentialRampToValueAtTime(1800, t + 0.45); noise(t + 0.5, {dur:0.6, v:0.25, f:2500, rev:0.6}); }
};
function drumFx(t){ const o = ctx.createOscillator(); o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.2); const g = ctx.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(sfxBus); o.start(t); o.stop(t + 0.4); }
A.play = name => { if (!ctx || !sfxOn || ctx.state !== 'running' || !FX[name]) return; try { FX[name](); } catch (e) {} };
})();
