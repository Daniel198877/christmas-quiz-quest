/* Christmas Quiz Quest: the light engine for phones. Light, shadows and lantern glow are painted into the ground once,
   while loading; everything else is lit per corner point with one small shader, so a frame costs very little. */
(function(){
const T = window.THREE, G = window.RQGFX; if (!T || !G) return;
const N = 12, V3 = () => new T.Vector3(), arr = n => Array.from({length:n}, V3);
const L = G.L = {uS:{value:arr(N)}, uA:{value:arr(N)}, uZr:{value:new T.Vector2(1, 0)}, uL:{value:Array.from({length:4}, () => new T.Vector4(0, -99, 0, 1))}, uLc:{value:arr(4)}, uFlash:{value:0}, uFog:{value:new T.Color('#889')}, uFr:{value:new T.Vector2(8, 34)}, uWarm:{value:1}, uTile:{value:0.1}, uHide:{value:0}, uHero:G.U.hero, uTime:G.U.time};
const f3 = v => `vec3(${v.toArray().map(x => x.toFixed(4)).join(',')})`, SUN = f3(G.SUN), SKYS = f3(new T.Vector3(G.SKYSUN.x, G.SKYSUN.y * 0.35, G.SKYSUN.z).normalize());
const once = (() => { const c = {}; return (k, f) => c[k] || (c[k] = f()); })();
const NOISE = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`;
const LIGHT = `uniform vec3 uS[${N}], uA[${N}]; uniform vec2 uZr;
void sunAt(float z, out vec3 S, out vec3 A){ float q = clamp((uZr.x - z) * uZr.y, 0., 1.) * ${N - 1}.; int i = int(min(q, ${N - 2}.)); float k = q - float(i); S = mix(uS[i], uS[i + 1], k); A = mix(uA[i], uA[i + 1], k); }
vec3 lit(vec3 n, vec3 S, vec3 A, float sh){ return A * (.6 + .4 * n.y) + S * max(dot(n, ${SUN}) * .88 + .12, 0.) * sh; }`;
const canvas = (n, f) => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
const grain = () => once('grain', () => canvas(128, (g, n) => { const d = g.createImageData(n, n), r = G.rnd(4), a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = r(); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) s += a[((y + j) % n) * n + (x + i) % n]; const v = 255 * Math.max(0, Math.min(1, (s / 9 - 0.5) * 2.2 + 0.5)); d.data.set([v, v, v, 255], (y * n + x) * 4); } g.putImageData(d, 0, 0); }));
const matcap = () => once('matcap', () => { const t = canvas(128, (g, n) => { const l = g.createLinearGradient(0, 0, 0, n); [[0, '#c9d4ea'], [0.3, '#8c97b4'], [0.48, '#4c5266'], [0.56, '#23222c'], [0.72, '#6d6470'], [1, '#a99a96']].forEach(([a, c]) => l.addColorStop(a, c)); g.fillStyle = l; g.fillRect(0, 0, n, n); const s = (x, y, r, c) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,240,220,0)'); g.fillStyle = q; g.fillRect(0, 0, n, n); }; s(38, 34, 30, 'rgba(255,250,240,1)'); s(98, 74, 24, 'rgba(255,190,130,.7)'); }); return t; });

/* the one shader. o: map, rep, fir, tri, snow:[lo,hi], hide, kd (per-point material attributes), gloss, sway, tile, uvm */
const VS = `
#ifdef KD
attribute vec3 kd; varying vec3 vQ;
#else
uniform vec3 uKd;
#endif
uniform vec4 uL[4]; uniform vec3 uLc[4], uHero, uFog; uniform vec2 uFr; uniform float uTime, uWarm, uFlash, uHide;
varying vec3 vL, vF, vKd; varying float vFk; varying vec2 vR;
#ifdef VC
varying vec3 vC;
#endif
#if defined(MAP) || defined(TRI)
varying vec2 vU; uniform vec2 uRep;
#endif
#ifdef SNOW
varying float vSn; varying vec2 vW;
#endif
#ifdef HIDE
varying float vK;
#endif
${LIGHT}
void main(){ vec3 p = position, n = normal; mat4 M = modelMatrix;
#ifdef USE_INSTANCING
 M = modelMatrix * instanceMatrix;
#ifdef SWAY
 float sp = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; p.x += sin(uTime * 1.3 + sp) * .02 * p.y * p.y;
#endif
#endif
 vec4 w = M * vec4(p, 1.); n = normalize(mat3(M) * n); vec3 V = cameraPosition - w.xyz; float D = length(V); V /= D;
#ifdef TWO
 if (dot(n, V) < 0.) n = -n;
#endif
 vec3 S, A; sunAt(w.z, S, A); vec3 l = lit(n, S, A, 1.);
#ifdef KD
 vKd = kd; vQ = p;
#else
 vKd = uKd;
#endif
 float nv = clamp(dot(n, V), 0., 1.); l += A * (.35 * nv + .8 * uFlash); l += (A + S * .35) * pow(1. - nv, 3.) * vKd.y;
 for (int i = 0; i < 4; i++) { vec3 d = uL[i].xyz - w.xyz; float r = dot(d, d) * uL[i].w; if (r < 1.) l += uLc[i] * (1. - r) * (1. - r) * (.45 + .55 * max(dot(n, normalize(d)), 0.)); }
 vL = l; vec3 vnm = normalize((viewMatrix * vec4(n, 0.)).xyz); vR = vnm.xy * .48 + .5;
#ifdef VC
 vC = color;
#ifdef USE_INSTANCING_COLOR
 vC *= instanceColor;
#endif
#endif
#ifdef MAP
 vU = uv * uRep;
#endif
#ifdef TRI
 vU = vec2(w.x * .8 + w.z * .6, w.y + (w.z * .8 - w.x * .6) * .4) * uRep.x;
#endif
#ifdef SNOW
 vSn = n.y; vW = w.xz;
#endif
#ifdef HIDE
 { vec3 d = uHero - cameraPosition; float LL = length(d); d /= LL; vec3 a = w.xyz - cameraPosition; float t = dot(a, d), r = length(a - d * t), R = mix(.22, 1.4, clamp(t / LL, 0., 1.)); vK = uHide < .5 ? 1. : min(mix(smoothstep(R * .7, R, r), 1., smoothstep(LL - .6, LL - .3, t)), smoothstep(.5, 1.1, D)); }
#endif
 float fk = smoothstep(uFr.x, uFr.y, D); vFk = fk * (.62 + .31 * fk); vF = uFog + vec3(1., .5, .2) * pow(max(dot(-V, ${SKYS}), 0.), 5.) * .5 * uWarm;
 gl_Position = projectionMatrix * viewMatrix * w; }`;
const FS = `
uniform vec3 color, emissive; uniform float emI, op, uTile; uniform sampler2D map, tSnow, tCap, tGr;
varying vec3 vL, vF, vKd; varying float vFk; varying vec2 vR;
#ifdef KD
varying vec3 vQ;
#endif
#ifdef VC
varying vec3 vC;
#endif
#if defined(MAP) || defined(TRI)
varying vec2 vU;
#endif
#ifdef SNOW
varying float vSn; varying vec2 vW;
#endif
#ifdef HIDE
varying float vK;
#endif
void main(){
#ifdef HIDE
 if (vK < .99 && vK <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard;
#endif
 vec3 c = color; float sn = 0.;
#ifdef VC
 c *= vC;
#endif
#ifdef MAP
 vec4 m = texture2D(map, vU);
#ifdef FIR
 if (m.a < .34) discard; float wh = smoothstep(.07, .3, min(m.r, m.b)); c = mix(m.rgb * vec3(.5, .8, .62) * c, vec3(.62, .68, .77) * c.g, wh * .85);
#else
 c *= m.rgb;
#endif
#endif
#ifdef TRI
 vec3 rk = texture2D(map, vU).rgb; float rl = dot(rk, vec3(.33)); c *= mix(vec3(rl), rk, .3) * vec3(1.38, 1.45, 1.68);
#endif
#ifdef SNOW
 float g = texture2D(tSnow, vW * .5).g;
#ifdef TRI
 sn = smoothstep(SLO, SHI, vSn + (rl - .22) * .9 + (g - .5) * .3);
#else
 sn = smoothstep(SLO, SHI, vSn + (g - .5) * .5);
#endif
 c = mix(c, vec3(.8, .84, .9) * (.84 + .3 * g), sn);
#endif
#ifdef KD
 float gr = texture2D(tGr, vQ.xy * 5. + vQ.z * vec2(3.7, 4.3)).g; c *= .76 + .44 * gr;
#endif
 vec3 o = c * vL;
#if defined(KD) || defined(GLOSS)
 vec3 cap = texture2D(tCap, vR).rgb; o = mix(o, c * cap * (vL + .25) * 2.3, vKd.x * (1. - sn));
#ifdef GLOSS
 o += cap * cap * vL * GLOSS;
#endif
#endif
 o += c * vKd.z + emissive * emI;
#ifdef TILE
 o += c * uTile;
#endif
 gl_FragColor = vec4(mix(o, vF, vFk), op);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`;
const make = (c, o) => {
  o = o || {}; const D = {}; if (o.map) D.MAP = ''; if (o.fir) D.FIR = ''; if (o.tri) { D.TRI = ''; } if (o.snow) { D.SNOW = ''; D.SLO = o.snow[0].toFixed(3); D.SHI = o.snow[1].toFixed(3); } if (o.hide) D.HIDE = ''; if (o.kd) D.KD = ''; if (o.vc) D.VC = ''; if (o.gloss) D.GLOSS = o.gloss.toFixed(2); if (o.sway) D.SWAY = ''; if (o.tile) D.TILE = ''; if (o.side === T.DoubleSide) D.TWO = '';
  const u = Object.assign({}, L, {color:{value:new T.Color(c)}, emissive:{value:new T.Color(o.emissive || '#000')}, emI:{value:o.emissiveIntensity == null ? 1 : o.emissiveIntensity}, op:{value:o.opacity == null ? 1 : o.opacity}, uKd:{value:new T.Vector3(...(o.k || [0, 0.1, 0]))}, uRep:{value:new T.Vector2(...(o.rep || [1, 1]))}, map:{value:o.map || (o.tri ? G.tex.rock : null)}, tSnow:{value:G.tex.snow}, tCap:{value:matcap()}, tGr:{value:grain()}});
  const m = new T.ShaderMaterial({vertexShader:VS, fragmentShader:FS, uniforms:u, defines:D, side:o.side || T.FrontSide, transparent:!!o.transparent, vertexColors:!!o.vc, depthWrite:o.depthWrite !== false});
  m.color = u.color.value; m.emissive = u.emissive.value; Object.defineProperty(m, 'emissiveIntensity', {get:() => u.emI.value, set:v => { u.emI.value = v; }}); Object.defineProperty(m, 'opacity', {get:() => u.op.value, set:v => { u.op.value = v; }});
  Object.assign(m.userData, o.ud); return m;
};
G.lite = make;
const FK = {cloth:[0, 0.45, 0], leather:[0.08, 0.15, 0], steel:[1, 0, 0], gold:[1, 0, 0], skin:[0, 0.28, 0], hair:[0.12, 0.2, 0], fur:[0, 0.55, 0], coat:[0, 0.4, 0], wood:[0, 0.05, 0], plain:[0.06, 0.1, 0], gloss:[0.22, 0.35, 0]};
G.fig = (c, kind, o) => { o = o || {}; const k = (FK[kind] || FK.plain).slice(), glow = o.emissive && o.emissive !== '#000'; if (glow) k[2] = 0; const mv = !o.transparent; return make(c, Object.assign({}, o, {vc:o.vertexColors, k, gloss:k[0] ? 0.02 : 0, ud:{fk:glow ? [k[0], k[1], 1] : k, mk:mv && !glow ? 'fig' : null, any:mv}})); };
/* the shared material for everything that was merged */
G.merged = mk => once('mk' + mk, () => mk === 'fig' ? make('#fff', {kd:1, vc:1, side:T.DoubleSide}) : make('#fff', {map:G.tex[mk], vc:1, snow:mk === 'roof' ? [0.28, 0.62] : mk === 'wall' ? [0.6, 0.9] : [0.72, 0.95], hide:1}));
const tex = (mk, c, rep, snow) => once(mk + c + rep, () => make(c, {map:G.tex[mk], rep, snow, hide:1, ud:{mk, rep}}));
G.woodTex = (sx, sy, c) => tex('wood', new T.Color(c || '#fff').getHex(), [sx, sy], [0.72, 0.95]);
G.stoneTex = (sx, sy, c) => tex('wall', new T.Color(c || '#e6e2ea').multiplyScalar(1.5).getHex(), [sx, sy], [0.6, 0.9]);
G.roofTex = c => tex('roof', new T.Color(c).getHex(), [3, 2], [0.28, 0.62]);
G.std = (k, o, p) => once('std' + k, () => make(o.color || '#fff', {map:o.map && !p.tri ? o.map : null, tri:p.tri, rep:[p.rs || 1, 1], snow:p.snow && p.snow[0] < 1 ? p.snow : null, hide:p.hide !== false, side:o.side, gloss:0}));
const tri = (k, snow, rs, hide, vc) => once(k, () => make('#fff', {tri:1, snow, rep:[rs, rs], hide:hide !== false, vc}));
G.terrain = () => tri('terrain', [0.42, 0.66], 0.55, false, 1); G.cliff = () => tri('cliff', [0.5, 0.78], 0.8); G.drift = () => tri('drift', [-2, -1], 0.55); G.boulder = () => tri('boulder', [0.55, 0.8], 1.6);
G.bark = () => once('bark', () => make('#b9a596', {map:G.tex.bark, snow:[0.25, 0.7], hide:1})); G.bareMat = () => once('bare', () => make('#8d7a70', {map:G.tex.bark, snow:[0.15, 0.6], hide:1}));
G.firMat = () => once('fir', () => make('#cfe0d2', {map:G.tex.fir, fir:1, vc:1, sway:1, hide:1, side:T.DoubleSide}));
G.crystal = () => once('crystal', () => make('#8fd2ee', {k:[0.35, 1.1, 0.12], gloss:0.35, transparent:true, opacity:0.88, hide:1}));
G.caneMat = () => once('cane', () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#f7f3ee'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c3141f'; for (let k = -1; k < 2; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64 + 34, 0); g.lineTo(k * 64 + 98, 64); g.lineTo(k * 64 + 64, 64); g.fill(); } const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; return make('#fff', {map:t, rep:[9, 1], gloss:0.18, hide:1}); });
G.bulb = () => once('bulb', () => new T.ShaderMaterial({uniforms:{uTime:G.U.time}, vertexShader:'varying vec3 c; uniform float uTime; void main(){ c = instanceColor * (1.7 + .9 * sin(uTime * 2.2 + instanceColor.r * 9. + instanceColor.b * 5.)); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader:'varying vec3 c; void main(){ gl_FragColor = vec4(c, 1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}'}));
G.tile = tx => { tx.updateMatrix(); const m = make('#fff', {map:tx, gloss:0.12, tile:1}); m.vertexShader = m.vertexShader.replace('vU = uv * uRep;', 'vU = vec2(1. - uv.y, uv.x);'); return m; };
G.shiny = c => make(c, {k:[0.1, 0.2, 0], gloss:0.22});

/* water and ice */
const EDGE = 'attribute float edge; varying float vE; varying vec3 vWP, vVw; varying vec3 vL, vF; varying float vFk; uniform vec3 uFog; uniform vec2 uFr; uniform float uWarm;';
G.water = kind => once('water' + kind, () => new T.ShaderMaterial({transparent:true, side:T.DoubleSide, uniforms:Object.assign({}, L, {tW:{value:G.tex.waterN}, tSnow:{value:G.tex.snow}}),
  vertexShader:`${EDGE}${LIGHT} void main(){ vec4 w = modelMatrix * vec4(position, 1.); vWP = w.xyz; vE = edge; vec3 S, A; sunAt(w.z, S, A); vL = lit(vec3(0., 1., 0.), S, A, 1.); vVw = cameraPosition - w.xyz; float D = length(vVw), fk = smoothstep(uFr.x, uFr.y, D); vFk = fk * (.62 + .31 * fk); vF = uFog; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader:`varying float vE, vFk; varying vec3 vWP, vVw, vL, vF; uniform float uTime; uniform sampler2D tW, tSnow;
void main(){ float e = 1. - abs(vE); vec2 p = vWP.xz; vec3 a = texture2D(tW, p * .5${kind === 'ice' ? '' : ' - vec2(uTime * .16, 0.)'}).xyz, b = texture2D(tW, p * 1.2${kind === 'ice' ? ' + .3' : ' - vec2(uTime * .24, uTime * .03)'}).xyz; float n = a.x * .6 + b.y * .4;
 vec2 w = ${kind === 'ice' ? '(a.xy * 2. - 1.) * .1' : '(a.xy + b.xy - 1.) * .55'}; vec3 N = normalize(vec3(w.x, 1., w.y)), V = normalize(vVw); float F = .05 + .8 * pow(1. - max(dot(N, V), 0.), 4.);
 vec3 c = ${kind === 'ice' ? 'mix(vec3(.07, .2, .27), vec3(.3, .52, .6), smoothstep(.35, .65, n)) + vec3(.35) * smoothstep(.02, 0., abs(b.x - .5)) * step(.5, a.y)' : 'mix(vec3(.02, .1, .14), vec3(.08, .27, .32), smoothstep(.3, .7, n))'};
 c = c * vL + (vL * .5 + vF * .4) * F; vec3 R = reflect(-V, N); c += vL * pow(max(dot(R, ${SKYS}), 0.), 60.) * 1.5;
 float s = clamp(smoothstep(.42, .12, e + (n - .5) * .7) ${kind === 'ice' ? '+ smoothstep(.56, .7, n) * .6' : '+ smoothstep(.6, .72, b.x) * .3'}, 0., 1.); c = mix(c, vec3(.78, .84, .92) * vL, s);
 gl_FragColor = vec4(mix(c, vF, vFk), smoothstep(0., .1, e));
#include <tonemapping_fragment>
#include <encodings_fragment>
}`}));

/* ---------- painting the ground once ---------- */
const BVS = 'varying vec3 vP, vN; varying float vE; attribute float edge; void main(){ vP = position; vN = normal; vE = edge; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }';
const BHEAD = NL => `varying vec3 vP, vN; varying float vE; uniform sampler2D tSnow, tSnowN, tRock, tRockN, tA, tAN; uniform highp sampler2D tD; uniform mat4 uSM; uniform vec4 uBL[${NL}]; uniform vec3 uBC[${NL}]; uniform float uXm;
${NOISE}${LIGHT}
float shade(vec3 p){ vec4 q = uSM * vec4(p, 1.); vec3 s = q.xyz * .5 + .5; float r = 0.; for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) r += step(s.z - .0012, texture2D(tD, s.xy + vec2(float(i), float(j)) * .0007).r); return r / 25.; }
vec3 finish(vec3 c, vec3 n){ float ed = smoothstep(uXm, uXm - 1.2, abs(vP.x)); vec3 S, A; sunAt(vP.z, S, A); vec3 l = lit(normalize(mix(vN, n, ed)), S, A, mix(1., shade(vP), ed)); for (int i = 0; i < ${NL}; i++) { vec3 d = uBL[i].xyz - vP; float r = dot(d, d) * uBL[i].w; if (r < 1.) l += uBC[i] * (1. - r) * (1. - r) * (.35 + .65 * max(dot(n, normalize(d)), 0.)); } return sqrt(clamp(c * l * .4, 0., 1.)); }
vec3 snowC(){ return vec3(.8, .84, .9) * (.8 + .32 * texture2D(tSnow, vP.xz * .5).g + .1 * vn(vP.xz * .8)); }
vec3 snowN(vec3 n){ vec2 a = texture2D(tSnowN, vP.xz * .5).xy * 2. - 1., b = texture2D(tSnowN, vP.xz * 2.1 + .3).xy * 2. - 1.; return normalize(n + vec3(a.x + b.x * .4, 0., -a.y - b.y * .4) * .8); }`;
const GROUND = `void main(){ vec3 n = normalize(vN), bw = pow(abs(n), vec3(5.)); bw /= bw.x + bw.y + bw.z; float rs = .55;
 vec3 rk = texture2D(tRock, vP.zy * rs).rgb * bw.x + texture2D(tRock, vP.xz * rs).rgb * bw.y + texture2D(tRock, vP.xy * rs).rgb * bw.z; float rl = dot(rk, vec3(.33)); rk = mix(vec3(rl), rk, .3) * vec3(1.38, 1.45, 1.68);
 float s = smoothstep(.42, .66, n.y + (rl - .22) * .9 + (vn(vP.xz * 2.2) - .5) * .22); vec2 ry = texture2D(tRockN, vP.xz * rs).xy * 2. - 1.; vec3 rn = normalize(n + vec3(ry.x, 0., ry.y) * 1.1);
 gl_FragColor = vec4(finish(mix(rk, snowC(), s), mix(rn, snowN(n), s)), 1.); }`;
const PATH = kind => `void main(){ vec2 q = vP.xz * ${kind === 'mine' ? '.9' : '.95'}; vec3 a = texture2D(tA, q).rgb; float al = dot(a, vec3(.33)); a = mix(vec3(al), a, .45) * vec3(1.0, .93, .88) * ${kind === 'mine' ? '1.2' : '1.45'};
 float n = vn(vP.xz * 1.6) * .6 + vn(vP.xz * 5.) * .4, e = 1. - abs(vE); float p = clamp(smoothstep(.5, .16, e + (n - .5) * .5) + smoothstep(.64, .8, n) * .7 + smoothstep(.16, .05, al) * .6, 0., 1.); ${kind === 'trail' ? 'p = clamp(p + .5, 0., .93);' : ''}
 vec2 c = texture2D(tAN, q).xy * 2. - 1.; vec3 nn = normalize(mix(vec3(c.x * 1.3, 1., -c.y * 1.3), snowN(vec3(0., 1., 0.)), p)); gl_FragColor = vec4(finish(mix(a, snowC(), p), nn), smoothstep(0., .3, e + (n - .5) * .25)); }`;
const NLB = 20;
G.path = kind => once('path' + kind, () => ({bake:kind}));
G.paint = (R, scene, ground, roads, o) => { // returns a texture of the lit ground for one stretch of the valley
  const cx = 0, [z0, z1] = o.z, sm = o.shadow, cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 60), c = new T.Vector3(cx, 0, (z0 + z1) / 2); cam.position.copy(c).addScaledVector(G.SUN, 30); cam.up.set(0, 1, 0); cam.lookAt(c); cam.updateMatrixWorld(true);
  const b = new T.Box3(), v = V3(); [-o.x, o.x].forEach(x => [0, 3].forEach(y => [z0, z1].forEach(z => b.expandByPoint(v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse))))); Object.assign(cam, {left:b.min.x, right:b.max.x, bottom:b.min.y, top:b.max.y}); cam.updateProjectionMatrix();
  const dt = new T.DepthTexture(sm, sm, T.UnsignedIntType), dr = new T.WebGLRenderTarget(sm, sm, {depthTexture:dt, minFilter:T.NearestFilter, magFilter:T.NearestFilter}); R.setRenderTarget(dr); R.clear(); R.render(scene, cam);
  const lamps = o.lamps.slice().sort((p, q) => Math.abs(p.p.z - c.z) - Math.abs(q.p.z - c.z)).slice(0, NLB), bl = Array.from({length:NLB}, () => new T.Vector4(0, -99, 0, 1)), bc = arr(NLB); lamps.forEach((l, i) => { bl[i].set(l.p.x, l.p.y, l.p.z, 1 / (l.dist * l.dist * 0.62)); bc[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.power * (0.5 + 0.55 * o.night(l.p.z))); });
  const u = k => Object.assign({}, L, {tSnow:{value:G.tex.snow}, tSnowN:{value:G.tex.snowN}, tRock:{value:G.tex.rock}, tRockN:{value:G.tex.rockN}, tA:{value:k === 'mine' ? G.tex.rock : G.tex.cob}, tAN:{value:k === 'mine' ? G.tex.rockN : G.tex.cobN}, tD:{value:dt}, uSM:{value:new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)}, uBL:{value:bl}, uBC:{value:bc}, uXm:{value:o.x}});
  const sc = new T.Scene(), mats = []; const add = (g, fs, k, ro) => { const m = new T.ShaderMaterial({vertexShader:BVS, fragmentShader:BHEAD(NLB) + fs, uniforms:u(k), transparent:!!k, depthWrite:!k, depthTest:false, side:T.DoubleSide, toneMapped:false}); mats.push(m); const q = new T.Mesh(g, m); q.frustumCulled = false; q.renderOrder = ro; sc.add(q); };
  add(ground, GROUND, '', 0); roads.forEach((r, i) => add(r.g, PATH(r.kind), r.kind, r.kind === 'road' ? 9 : 1 + i));
  const rt = new T.WebGLRenderTarget(o.w, o.h, {generateMipmaps:true, minFilter:T.LinearMipmapLinearFilter, magFilter:T.LinearFilter, depthBuffer:false}); rt.texture.anisotropy = 4;
  const tc = new T.OrthographicCamera(-o.x, o.x, (z1 - z0) / 2, -(z1 - z0) / 2, 0.1, 100); tc.position.set(0, 50, c.z); tc.up.set(0, 0, -1); tc.lookAt(0, 0, c.z); R.setRenderTarget(rt); R.clear(); R.render(sc, tc); R.setRenderTarget(null);
  dt.dispose(); dr.dispose(); mats.forEach(m => m.dispose()); return rt;
};
G.painted = (tx, x, z0, z1) => new T.ShaderMaterial({uniforms:Object.assign({}, L, {tB:{value:tx}, tSnow:{value:grain()}, uB:{value:new T.Vector4(x, z0, z1, 0)}}),
  vertexShader:`varying vec2 vU, vW; varying vec3 vF, vA; varying float vFk; uniform vec4 uB, uL[4]; uniform vec3 uFog, uLc[4]; uniform vec2 uFr; uniform float uWarm, uFlash;
void main(){ vec3 w = position; vW = w.xz; vU = vec2(w.x / uB.x * .5 + .5, 1. - (w.z - uB.y) / (uB.z - uB.y)); vec3 V = w - cameraPosition; float D = length(V), fk = smoothstep(uFr.x, uFr.y, D); vFk = fk * (.62 + .31 * fk); vF = uFog + vec3(1., .5, .2) * pow(max(dot(V / D, ${SKYS}), 0.), 5.) * .5 * uWarm;
 vec3 d = uL[3].xyz - w; float r = dot(d, d) * uL[3].w; vA = (r < 1. ? uLc[3] * (1. - r) * (1. - r) : vec3(0.)) + uFlash * .7; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
  fragmentShader:`varying vec2 vU, vW; varying vec3 vF, vA; varying float vFk; uniform sampler2D tB, tSnow;
void main(){ vec3 c = texture2D(tB, vU).rgb; c = c * c * 2.5; float g = texture2D(tSnow, vW * 2.3).g; c *= .87 + .26 * g; c += c * vA * .8; gl_FragColor = vec4(mix(c, vF, vFk), 1.);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});

/* same join as before, but colour, picture scale and material travel along with the points */
const mergeOld = G.merge;
G.merge = (list, inv) => { const g = mergeOld(list, inv), n = g.attributes.position.count, kd = new Float32Array(n * 3), u = g.attributes.uv; let o = 0; list.forEach(m => { const c = m.geometry.attributes.position.count, k = m.material.userData.fk || [0, 0, 0], r = m.material.userData.rep; for (let i = o; i < o + c; i++) { kd.set(k, i * 3); if (r) u.setXY(i, u.getX(i) * r[0], u.getY(i) * r[1]); } o += c; }); g.setAttribute('kd', new T.BufferAttribute(kd, 3)); return g; };

/* sky: the same picture, night and stars, drawn last so hidden parts cost nothing */
const skyOld = G.sky; G.sky = () => { const m = skyOld(); m.renderOrder = 50; m.material.vertexShader = m.material.vertexShader.replace('gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);', 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position.z = gl_Position.w * .99999;'); return m; };
/* scanned models keep their picture, not their expensive material */
G.liteModels = () => { for (const k in G.glb) G.glb[k].traverse(o => { if (o.isMesh && o.material.isMeshStandardMaterial) { const m = o.material; o.material = make('#fff', {map:m.map, hide:1, k:[0, 0.1, 0]}); o.material.color.copy(m.color); } }); };
G.studio = () => { for (let i = 0; i < N; i++) { L.uS.value[i].set(0.4, 0.34, 0.3); L.uA.value[i].set(0.2, 0.2, 0.29); } L.uFr.value.set(90, 100); L.uFlash.value = 0; for (let i = 0; i < 4; i++) L.uL.value[i].set(0, -99, 0, 1); L.uL.value[0].set(-1.4, 1.1, -0.9, 0.12); L.uLc.value[0].set(0.7, 1, 2); L.uL.value[1].set(2.8, 2.1, 0.9, 0.03); L.uLc.value[1].set(2.1, 1.75, 1.35); L.uHide.value = 0; };
})();
