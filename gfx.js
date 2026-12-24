/* Christmas Quiz Quest: the realistic look. Scanned materials, sky, foliage, ice, light and camera effects.
   Photo materials, sky and scanned models: Poly Haven (CC0). */
(function(){
const T = window.THREE; if (!T) return;
const G = window.RQGFX = {tex:{}, glb:{}, ok:false};
const SUN = G.SUN = new T.Vector3(-0.5, 0.52, -0.72).normalize();
const SKYSUN = G.SKYSUN = new T.Vector3(-0.17, 0.4, -0.97);
const U = G.U = {hero:{value:new T.Vector3(0, -99, 0)}, time:{value:0}, night:{value:0}, sparkle:{value:1}};
G.mats = new Set();

/* ---------- loading ---------- */
const flat = (r, g, b) => { const t = new T.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); t.needsUpdate = true; return t; };
const TEX = {snow:[215, 220, 228], rock:[120, 110, 104], bark:[80, 62, 48], wood:[120, 84, 56], wall:[110, 108, 110], roof:[105, 96, 88], cob:[140, 130, 118]};
for (const k in TEX) { G.tex[k] = flat(...TEX[k]); G.tex[k + 'N'] = flat(128, 128, 255); } G.tex.waterN = flat(128, 128, 255); G.tex.fir = flat(60, 90, 60); G.tex.sky = flat(170, 160, 195);
G.load = () => G.ready || (G.ready = (async () => {
  const L = new T.TextureLoader(), jobs = [];
  const one = (name, url, srgb, fb) => jobs.push(new Promise(res => L.load(url, t => { t.wrapS = t.wrapT = T.RepeatWrapping; if (name === 'sky') { t.wrapT = T.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = T.LinearFilter; } if (srgb) t.encoding = T.sRGBEncoding; t.anisotropy = 4; G.tex[name] = t; res(); }, undefined, () => { G.tex[name] = fb; G.missing = true; res(); })));
  for (const k in TEX) { one(k, `assets/${k}_d.jpg`, true, flat(...TEX[k])); one(k + 'N', `assets/${k}_n.jpg`, false, flat(128, 128, 255)); }
  one('waterN', 'assets/water_n.jpg', false, flat(128, 128, 255)); one('fir', 'assets/fir.webp', true, flat(60, 90, 60)); one('sky', 'assets/sky.jpg', true, flat(170, 160, 195));
  jobs.push(fetch('assets/env.bin').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { G.env = new Uint16Array(b); }).catch(() => {}));
  if (T.GLTFLoader) { const gl = new T.GLTFLoader(); [['lantern', 'wooden_lantern_01'], ['chest', 'treasure_chest'], ['rock', 'rock_09'], ['pit', 'stone_fire_pit']].forEach(([k, f]) => jobs.push(new Promise(res => gl.load(`assets/${f}.glb`, g => { G.glb[k] = g.scene; res(); }, undefined, () => res())))); }
  await Promise.all(jobs); G.ok = true;
})());
G.makeEnv = R => {
  if (!G.env) return null;
  const t = new T.DataTexture(G.env, 128, 64, T.RGBAFormat, T.HalfFloatType); t.mapping = T.EquirectangularReflectionMapping; t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true;
  const pm = new T.PMREMGenerator(R), o = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return o;
};

/* ---------- fog that glows towards the sun ---------- */
const C = T.ShaderChunk, S3 = `vec3(${SKYSUN.toArray().map(v => v.toFixed(4)).join(',')})`;
C.fog_pars_vertex = '#ifdef USE_FOG\n varying float vFogDepth; varying vec3 vFogV;\n#endif';
C.fog_vertex = '#ifdef USE_FOG\n vFogDepth = -mvPosition.z; vFogV = mvPosition.xyz;\n#endif';
C.fog_pars_fragment = '#ifdef USE_FOG\n uniform vec3 fogColor; varying float vFogDepth; varying vec3 vFogV;\n #ifdef FOG_EXP2\n uniform float fogDensity;\n #else\n uniform float fogNear; uniform float fogFar;\n #endif\n#endif';
C.fog_fragment = `#ifdef USE_FOG
 #ifdef FOG_EXP2
 float fogFactor = 1. - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
 #else
 float fogFactor = smoothstep(fogNear, fogFar, vFogDepth); fogFactor *= (fogFactor * .35 + .65) * .93;
 #endif
 float fSun = pow(max(dot(normalize(vFogV), normalize((viewMatrix * vec4(${S3} * vec3(1., .35, 1.), 0.)).xyz)), 0.), 5.);
 float fWarm = clamp((fogColor.r - fogColor.b) * 4. + .75, 0., 1.);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor + vec3(1.0, .5, .2) * fSun * .5 * fWarm, fogFactor);
#endif`;

/* ---------- shared shader pieces ---------- */
const NOISE = `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }`;
const VARY = 'varying vec3 vWP; varying vec3 vWN;';
/* things between the camera and the hero dissolve, so the hero is always in view */
const DISSOLVE = `
 { vec3 aa = cameraPosition, dd = uHero - aa; float LL = length(dd); dd /= LL; float tt = dot(vWP - aa, dd), rr = length(vWP - aa - dd * tt), RR = mix(.22, 1.45, clamp(tt / LL, 0., 1.));
   float keep = tt < LL - .45 ? smoothstep(RR * .72, RR, rr) : 1.; keep = min(keep, smoothstep(.5, 1.1, length(vWP - aa)));
   if (keep < .99 && keep <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard; }`;
/* patch a standard material. o: {tri, snow:[lo,hi], hide, sway, ground} */
function patch(m, o){
  o = o || {}; G.mats.add(m); m.addEventListener('dispose', () => G.mats.delete(m));
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {uHero:U.hero, uTime:U.time, uSpark:U.sparkle, tSnow:{value:G.tex.snow}, tSnowN:{value:G.tex.snowN}, tRock:{value:G.tex.rock}, tRockN:{value:G.tex.rockN}});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VARY + '\nuniform float uTime;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.sway ? `
#ifdef USE_INSTANCING
 float swp = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z; transformed.x += sin(uTime * 1.3 + swp) * .02 * position.y * position.y; transformed.z += cos(uTime * 1.1 + swp + position.x * 3.) * .012 * position.y;
#endif` : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
 { vec4 wp = vec4(transformed, 1.); vec3 wn = objectNormal;
 #ifdef USE_INSTANCING
  wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
 #endif
 vWP = (modelMatrix * wp).xyz; vWN = normalize(mat3(modelMatrix) * wn); }`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
${VARY} uniform vec3 uHero; uniform float uTime, uSpark; uniform sampler2D tSnow, tSnowN, tRock, tRockN; float gSnow;${NOISE}`);
    if (o.hide !== false) f = f.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + DISSOLVE);
    const lo = (o.snow || [9, 10])[0].toFixed(2), hi = (o.snow || [9, 10])[1].toFixed(2);
    const snowCol = `vec3 snc = texture2D(tSnow, vWP.xz * .5).rgb; snc = vec3(.8, .84, .9) * (.8 + .32 * snc.g + .12 * vn(vWP.xz * .8));`;
    if (o.tri) f = f.replace('#include <map_fragment>', `
 vec3 bw = pow(abs(vWN), vec3(5.)); bw /= bw.x + bw.y + bw.z; float rs = ${(o.rs || 0.55).toFixed(2)};
 vec3 rk = texture2D(tRock, vWP.zy * rs).rgb * bw.x + texture2D(tRock, vWP.xz * rs).rgb * bw.y + texture2D(tRock, vWP.xy * rs).rgb * bw.z;
 float rl = dot(rk, vec3(.33)); rk = mix(vec3(rl), rk, .3) * vec3(.92, .97, 1.12) * 1.5;
 ${snowCol}
 gSnow = smoothstep(${lo}, ${hi}, vWN.y + (rl - .22) * .9 + (vn(vWP.xz * 2.2 + vWP.y) - .5) * .22);
 diffuseColor.rgb = mix(rk, snc, gSnow);`);
    else f = f.replace('#include <map_fragment>', `#include <map_fragment>
 ${o.snow ? snowCol + `gSnow = smoothstep(${lo}, ${hi}, vWN.y + (vn(vWP.xz * 9. + vWP.y * 5.) - .5) * .5);` : 'gSnow = 0.;'}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${o.snow ? 'diffuseColor.rgb = mix(diffuseColor.rgb, snc, gSnow);' : ''}`);
    f = f.replace('#include <normal_fragment_maps>', (o.tri ? '' : '#include <normal_fragment_maps>\n') + ((o.tri || o.snow) ? `
 { vec3 nw = normalize(vWN) * (gl_FrontFacing ? 1. : 1.); vec2 s1 = texture2D(tSnowN, vWP.xz * .5).xy * 2. - 1., s2 = texture2D(tSnowN, vWP.xz * 2.1 + .3).xy * 2. - 1.;
   vec3 sn = normalize(nw + vec3(s1.x + s2.x * .35, 0., -s1.y - s2.y * .35) * ${(o.sn || 0.85).toFixed(2)});
   ${o.tri ? `vec2 rx = texture2D(tRockN, vWP.zy * rs).xy * 2. - 1., ry = texture2D(tRockN, vWP.xz * rs).xy * 2. - 1., rz = texture2D(tRockN, vWP.xy * rs).xy * 2. - 1.;
   vec3 rn = normalize(nw + (vec3(0., rx.y, rx.x) * bw.x + vec3(ry.x, 0., ry.y) * bw.y + vec3(rz.x, rz.y, 0.) * bw.z) * 1.25);
   normal = normalize((viewMatrix * vec4(mix(rn, sn, gSnow), 0.)).xyz);` : `normal = normalize(mix(normal, (viewMatrix * vec4(sn, 0.)).xyz, gSnow));`} }` : ''));
    if (o.tri || o.snow) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, .82, gSnow);').replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= 1. - gSnow;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 totalEmissiveRadiance *= 1. - gSnow;
 { vec3 V = normalize(cameraPosition - vWP); vec2 c = floor(vWP.xz * 70.); float h = h21(c), g = fract(h * 91.7 + dot(V, vec3(h, 1. - h, fract(h * 7.))) * 5.); float dist = length(cameraPosition - vWP);
   totalEmissiveRadiance += vec3(1., .93, .85) * step(.965, h) * smoothstep(.93, 1., g) * gSnow * uSpark * 2.6 * smoothstep(11., 3., dist); }`);
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => JSON.stringify([o.tri, o.snow, o.hide, o.sway, o.sn, o.rs]);
  return m;
}
G.patch = patch;
const cache = {}; const once = (k, f) => cache[k] || (cache[k] = f());
G.std = (k, o, p) => once(k, () => patch(new T.MeshStandardMaterial(o), p));
G.terrain = () => G.std('terrain', {vertexColors:true, roughness:0.9}, {tri:true, snow:[0.42, 0.66], hide:false, sn:0.7});
G.cliff = () => G.std('cliff', {roughness:0.92}, {tri:true, snow:[0.5, 0.78], rs:0.8});
G.drift = () => G.std('drift', {roughness:0.9}, {tri:true, snow:[-2, -1], sn:0.7});
G.boulder = () => G.std('boulder', {roughness:0.92}, {tri:true, snow:[0.55, 0.8], rs:1.6});
G.bark = () => G.std('bark', {map:G.tex.bark, normalMap:G.tex.barkN, roughness:0.95, color:'#b9a596'}, {snow:[0.25, 0.7], sway:false});
G.woodTex = (sx, sy, c) => once('wood' + sx + sy + c, () => { const a = G.tex.wood.clone(), b = G.tex.woodN.clone(); [a, b].forEach(t => { t.repeat.set(sx, sy); t.needsUpdate = true; }); return patch(new T.MeshStandardMaterial({map:a, normalMap:b, color:c || '#ffffff', roughness:0.8}), {snow:[0.72, 0.95]}); });
G.stoneTex = (sx, sy, c) => once('stone' + sx + sy + c, () => { const a = G.tex.wall.clone(), b = G.tex.wallN.clone(); [a, b].forEach(t => { t.repeat.set(sx, sy); t.needsUpdate = true; }); return patch(new T.MeshStandardMaterial({map:a, normalMap:b, normalScale:new T.Vector2(1.3, 1.3), color:new T.Color(c || '#e6e2ea').multiplyScalar(1.5), roughness:0.88}), {snow:[0.6, 0.9]}); });
G.roofTex = c => once('roof' + c, () => { const a = G.tex.roof.clone(), b = G.tex.roofN.clone(); [a, b].forEach(t => { t.repeat.set(3, 2); t.needsUpdate = true; }); return patch(new T.MeshStandardMaterial({map:a, normalMap:b, color:c, roughness:0.75}), {snow:[0.28, 0.62]}); });

/* figures: cloth, leather, metal, skin, hair and fur, with detail that needs no texture coordinates */
const KIND = {
  cloth:{r:0.86, h:'vn3(q * vec3(260., 300., 260.)) * .05 + (vn3(q * vec3(20., 7., 20.)) + vn3(q * vec3(46., 20., 46.)) * .4) * .95', b:'.016', f:.5},
  leather:{r:0.5, h:'vn3(q * 90.) * .5 + vn3(q * 22.) * .5', b:'.008', f:.15},
  steel:{r:0.26, m:1, h:'vn3(q * 28.) * .6 + vn3(q * vec3(300., 20., 300.)) * .12', b:'.004', f:0},
  gold:{r:0.24, m:1, h:'vn3(q * 34.) * .6', b:'.004', f:0},
  skin:{r:0.52, h:'vn3(q * 120.) * .3', b:'.002', f:.3},
  hair:{r:0.48, h:'vn3(q * vec3(210., 14., 210.)) + vn3(q * vec3(80., 8., 80.)) * .8', b:'.012', f:.25},
  fur:{r:0.95, h:'vn3(q * vec3(95., 60., 95.)) * .8 + vn3(q * 34.) * .6', b:'.012', f:.55},
  coat:{r:0.9, h:'vn3(q * vec3(190., 60., 110.)) + vn3(q * 26.) * .5', b:'.008', f:.45},
  wood:{r:0.7, h:'vn3(q * vec3(110., 9., 110.))', b:'.008', f:0},
  plain:{r:0.45, h:'0.', b:'0.', f:.1}
};
G.fig = (c, kind, o) => {
  const k = KIND[kind] || KIND.plain, m = new T.MeshStandardMaterial(Object.assign({color:c, roughness:k.r, metalness:k.m || 0}, o)); G.mats.add(m); m.envMapIntensity = 0.42 * (k.m ? 1.6 : 1); if (!o || !Object.keys(o).some(q => q !== 'side')) m.userData.kind = kind + (o && o.side ? 2 : ''); if (k.m) m.userData.env = 1.5;
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vQ = position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vQ; ${NOISE}
float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float vn3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0, 1);
 return mix(mix(mix(h31(i), h31(i + e.yxx), f.x), mix(h31(i + e.xyx), h31(i + e.yyx), f.x), f.y), mix(mix(h31(i + e.xxy), h31(i + e.yxy), f.x), mix(h31(i + e.xyy), h31(i + e.yyy), f.x), f.y), f.z); }
float figH(vec3 q){ return ${k.h}; }`)
     .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 float fh = figH(vQ);
 { vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); float px = length(sx) + length(sy); vec2 dH = vec2(dFdx(fh), dFdy(fh)) * ${k.b} * smoothstep(.03, .004, px); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1);
   if (abs(det) > 1e-12) normal = normalize(abs(det) * normal - sign(det) * (dH.x * R1 + dH.y * R2)); }
 diffuseColor.rgb *= .74 + .3 * clamp(fh, 0., 1.4);`)
     .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n { float fr = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); totalEmissiveRadiance += (diffuseColor.rgb * .5 + .04) * fr * ${k.f.toFixed(2)}; }`);
  };
  m.customProgramCacheKey = () => 'fig' + kind; return m;
};

/* the paved road: worn stones, drifted over with snow at the edges */
G.path = (kind) => once('path' + kind, () => {
  const m = new T.MeshStandardMaterial({roughness:0.8, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2, side:T.DoubleSide}); G.mats.add(m);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {tA:{value:kind === 'mine' ? G.tex.rock : G.tex.cob}, tAN:{value:kind === 'mine' ? G.tex.rockN : G.tex.cobN}, tSnow:{value:G.tex.snow}, tSnowN:{value:G.tex.snowN}});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; attribute float edge; varying float vE;').replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.)).xyz; vE = edge;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vE; uniform sampler2D tA, tAN, tSnow, tSnowN; float pS;' + NOISE)
      .replace('#include <map_fragment>', `
 vec2 q = vWP.xz * ${kind === 'mine' ? '.9' : '.95'}; vec3 a = texture2D(tA, q).rgb; float al = dot(a, vec3(.33)); a = mix(vec3(al), a, .45) * vec3(1.0, .93, .88) * ${kind === 'mine' ? '1.1' : '1.25'};
 float n = vn(vWP.xz * 1.6) * .6 + vn(vWP.xz * 5.) * .4, e = 1. - abs(vE);
 pS = clamp(smoothstep(.5, .16, e + (n - .5) * .5) + smoothstep(.64, .8, n) * .7 + smoothstep(.16, .05, al) * .6, 0., 1.);
 ${kind === 'trail' ? 'pS = clamp(pS + .55, 0., .93);' : ''}
 vec3 snc = vec3(.72, .77, .85) * (.8 + .35 * texture2D(tSnow, vWP.xz * .5).g);
 diffuseColor.rgb = mix(a, snc, pS); diffuseColor.a = smoothstep(0., .3, e + (n - .5) * .25);`)
      .replace('#include <normal_fragment_maps>', `
 { vec2 c = texture2D(tAN, q).xy * 2. - 1., d = texture2D(tSnowN, vWP.xz * .5).xy * 2. - 1.; c = mix(c * 1.3, d * .8, pS); normal = normalize((viewMatrix * vec4(normalize(vec3(c.x, 1., -c.y)), 0.)).xyz); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.5, .85, pS);');
  };
  m.customProgramCacheKey = () => 'path' + kind; return m;
});

/* ice and running water */
G.water = (kind) => once('water' + kind, () => {
  const m = new T.MeshStandardMaterial({color:kind === 'ice' ? '#7fb2c8' : '#1d5570', roughness:0.06, metalness:0, transparent:true, side:T.DoubleSide, envMapIntensity:1.4}); G.mats.add(m); m.userData.env = 1.5;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {uTime:U.time, tW:{value:G.tex.waterN}, tSnow:{value:G.tex.snow}});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; attribute float edge; varying float vE;').replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * vec4(transformed, 1.)).xyz; vE = edge;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying float vE; uniform float uTime; uniform sampler2D tW, tSnow; float wS;' + NOISE)
      .replace('#include <map_fragment>', `
 float e = 1. - abs(vE), n = vn(vWP.xz * 1.8) * .6 + vn(vWP.xz * 6.) * .4;
 ${kind === 'ice' ? `
 float cr = 0.; vec2 p = vWP.xz * 1.5; for (int k = 0; k < 3; k++) { float w = vn(p + 7. * float(k)); cr = max(cr, smoothstep(.035, 0., abs(w - .5)) * (1. - .3 * float(k))); p = p * 1.9 + 3.; }
 wS = clamp(smoothstep(.45, .1, e + (n - .5) * .5) + smoothstep(.62, .8, n) * .55, 0., 1.);
 diffuseColor.rgb = mix(mix(vec3(.05, .16, .22), vec3(.25, .45, .52), n), vec3(.75, .9, .97), cr * .55);`
 : `vec2 fl = vWP.xz * 1.1; float fm = smoothstep(.62, .8, vn(vWP.xz * vec2(2.2, 7.) - vec2(uTime * 1.3, 0.)));
 wS = clamp(smoothstep(.4, .12, e + (n - .5) * .4) + fm * .3 * step(.2, e), 0., 1.);
 diffuseColor.rgb = mix(vec3(.02, .09, .12), vec3(.06, .22, .26), n);`}
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.78, .84, .92), wS); diffuseColor.a = smoothstep(0., .1, e);`)
      .replace('#include <normal_fragment_maps>', `
 { vec2 w = ${kind === 'ice' ? '(texture2D(tW, vWP.xz * .35).xy * 2. - 1.) * .12' : '(texture2D(tW, vWP.xz * .55 - vec2(uTime * .16, 0.)).xy + texture2D(tW, vWP.xz * 1.2 - vec2(uTime * .24, uTime * .03)).xy - 1.) * .55'}; normal = normalize((viewMatrix * vec4(normalize(vec3(w.x, 1., w.y)), 0.)).xyz); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(roughness, .85, wS);');
  };
  m.customProgramCacheKey = () => 'water' + kind; return m;
});
G.crystal = () => once('crystal', () => { const m = patch(new T.MeshStandardMaterial({color:'#8fd2ee', roughness:0.08, metalness:0.05, transparent:true, opacity:0.86, flatShading:true, emissive:'#1a6fa0', emissiveIntensity:0.35, envMapIntensity:1.8}), {snow:[0.8, 1.0]}); m.userData.env = 1.8; return m; });

/* ---------- geometry ---------- */
const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
G.rnd = rnd;
/* a fir: rings of drooping branches, each a scanned snowy branch */
G.firGeo = v => once('fir' + v, () => {
  const r = rnd(77 + v * 13), P = [], N = [], UV = [], CO = [], I = [];
  const H = 1.5, tiers = [11, 9, 13][v % 3], wide = [0.52, 0.42, 0.6][v % 3];
  const card = (a, y, len, w, drop, roll) => {
    const k0 = P.length / 3, half = r() < 0.5 ? 0 : 0.5, fl = r() < 0.5, dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx, seg = 2;
    for (let i = 0; i <= seg; i++) {
      const t = i / seg, d = len * t, yy = y + 0.05 * len * Math.sin(t * 3.1) * 2 - drop * t * t;
      for (const s of [-1, 1]) {
        const ww = s * w * 0.5, ry = Math.sin(roll) * ww - Math.abs(ww) * 0.18 * t;
        P.push(dx * d + sx * ww * Math.cos(roll), yy + ry, dz * d + sz * ww * Math.cos(roll));
        const nx = dx * 0.55 + sx * s * 0.25, nz = dz * 0.55 + sz * s * 0.25, l = Math.hypot(nx, 0.8, nz); N.push(nx / l, 0.8 / l, nz / l);
        UV.push(half + ((s * (fl ? -1 : 1)) * 0.5 + 0.5) * 0.5, 0.015 + t * 0.97); const ao = 0.32 + 0.68 * Math.min(1, t * 1.25); CO.push(ao, ao, ao * 1.02);
      }
      if (i < seg) { const k = k0 + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
  };
  for (let t = 0; t < tiers; t++) {
    const f = t / tiers, y = 0.2 + f * (H - 0.32), rad = wide * Math.pow(1 - f, 0.8) + 0.07, n = Math.round(8 - f * 3.5), a0 = r() * 6.28;
    for (let k = 0; k < n; k++) { const L = rad * (0.85 + r() * 0.3); card(a0 + k / n * 6.283 + (r() - 0.5) * 0.4, y + (r() - 0.5) * 0.05, L, L * 1.02, L * (0.42 - f * 0.25), (r() - 0.5) * 0.9); }
  }
  // the leader at the top
  for (let k = 0; k < 3; k++) { const a = k / 3 * 3.1416, k0 = P.length / 3; [[-1, 0], [1, 0], [-1, 1], [1, 1]].forEach(([s, t]) => { P.push(Math.cos(a) * s * 0.11, H - 0.24 + t * 0.32, Math.sin(a) * s * 0.11); N.push(0, 1, 0); UV.push((s * 0.5 + 0.5) * 0.5, 0.015 + t * 0.97); CO.push(1, 1, 1); }); I.push(k0, k0 + 1, k0 + 2, k0 + 1, k0 + 3, k0 + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setAttribute('color', new T.Float32BufferAttribute(CO, 3)); g.setIndex(I); return g;
});
G.firMat = () => once('firMat', () => {
  const m = patch(new T.MeshStandardMaterial({map:G.tex.fir, vertexColors:true, alphaTest:0.36, side:T.DoubleSide, roughness:0.85, color:'#cfe0d2'}), {sway:true}), base = m.onBeforeCompile;
  m.onBeforeCompile = s => { base(s); // soft light from both sides, as through needles
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;').replace('#include <alphatest_fragment>', 'diffuseColor.a *= 1.25; float wht = smoothstep(.05, .2, min(diffuseColor.r, diffuseColor.b)); diffuseColor.rgb = mix(diffuseColor.rgb * vec3(.62, .86, .74), vec3(.74, .79, .86) * vColor.g, wht);\n#include <alphatest_fragment>'); };
  m.customProgramCacheKey = () => 'fir'; return m;
});
const tube = (P, N, UV, I, a, b, ra, rb, seg) => {
  const d = b.clone().sub(a).normalize(), u = Math.abs(d.y) < 0.95 ? new T.Vector3(0, 1, 0).cross(d).normalize() : new T.Vector3(1, 0, 0), v = d.clone().cross(u), k0 = P.length / 3, L = a.distanceTo(b);
  for (const [p, r, t] of [[a, ra, 0], [b, rb, 1]]) for (let i = 0; i <= seg; i++) { const q = i / seg * 6.2832, c = Math.cos(q), s = Math.sin(q), nx = u.x * c + v.x * s, ny = u.y * c + v.y * s, nz = u.z * c + v.z * s; P.push(p.x + nx * r, p.y + ny * r, p.z + nz * r); N.push(nx, ny, nz); UV.push(i / seg, t * L * 4); }
  for (let i = 0; i < seg; i++) { const k = k0 + i, m = k + seg + 1; I.push(k, k + 1, m, k + 1, m + 1, m); }
};
const fromArr = (P, N, UV, I) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2)); g.setIndex(I); return g; };
G.trunkGeo = () => once('trunk', () => { const P = [], N = [], UV = [], I = []; tube(P, N, UV, I, new T.Vector3(0, -0.15, 0), new T.Vector3(0, 0.4, 0), 0.055, 0.04, 8); tube(P, N, UV, I, new T.Vector3(0, 0.4, 0), new T.Vector3(0, 1.35, 0), 0.04, 0.008, 6); return fromArr(P, N, UV, I); });
/* a bare winter tree */
G.bareGeo = v => once('bare' + v, () => {
  const r = rnd(5 + v * 31), P = [], N = [], UV = [], I = [];
  const grow = (p, d, L, rad, lv) => {
    const bend = new T.Vector3((r() - 0.5) * 0.35, 0.12, (r() - 0.5) * 0.35), mid = p.clone().addScaledVector(d, L * 0.5), d2 = d.clone().add(bend).normalize(), e = mid.clone().addScaledVector(d2, L * 0.5), sg = lv > 2 ? 6 : 4;
    if (lv <= 0) { tube(P, N, UV, I, p, e, rad, rad * 0.5, 3); return; } tube(P, N, UV, I, p, mid, rad, rad * 0.85, sg); tube(P, N, UV, I, mid, e, rad * 0.85, rad * 0.66, sg);
    const n = lv > 2 ? 5 : 4;
    for (let k = 0; k < n; k++) { const a = r() * 6.28 + k * 2.1, sp = 0.45 + r() * 0.45, nd = d2.clone().multiplyScalar(1).add(new T.Vector3(Math.cos(a) * sp, 0.12 + r() * 0.15, Math.sin(a) * sp)).normalize(); grow(k === 0 ? e : mid.clone().lerp(e, 0.3 + r() * 0.7), nd, L * (0.62 + r() * 0.2), rad * 0.6, lv - 1); }
  };
  grow(new T.Vector3(0, -0.1, 0), new T.Vector3((r() - 0.5) * 0.15, 1, (r() - 0.5) * 0.15).normalize(), 0.58, 0.05, 3); return fromArr(P, N, UV, I);
});
G.bareMat = () => G.std('bareMat', {map:G.tex.bark, normalMap:G.tex.barkN, color:'#8d7a70', roughness:0.95}, {snow:[0.15, 0.6]});
/* ridged mountains */
const fade = t => t * t * (3 - 2 * t), hsh = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = fade(x - i), g = fade(y - j); return (hsh(i, j) * (1 - f) + hsh(i + 1, j) * f) * (1 - g) + (hsh(i, j + 1) * (1 - f) + hsh(i + 1, j + 1) * f) * g; };
const ridge = G.ridge = (x, y, o = 5) => { let a = 0.55, s = 0, w = 1; for (let k = 0; k < o; k++) { let n = 1 - Math.abs(n2(x, y) * 2 - 1); n *= n * w; w = Math.min(1, n * 1.8); s += n * a; a *= 0.5; const t = x * 1.7 + y * 1.1 + 3.1; y = y * 1.7 - x * 1.1 + 7.7; x = t; } return s; };
G.n2 = n2;
G.mountGeo = v => once('mount' + v, () => {
  const g = new T.PlaneGeometry(2.4, 2.4, 27, 27); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), d = Math.hypot(x, z) / (1.02 + 0.2 * Math.sin(a * 3 + v * 2) + 0.1 * Math.sin(a * 5 + v)), b = Math.max(0, 1 - d); const h = Math.pow(b, 1.12) * 1.45 * (0.55 + 0.8 * ridge(x * 1.7 + v * 9.3 + 20, z * 1.7 + v * 4.1 + 20)); p.setY(i, h - (d >= 1 ? 0.35 * (d - 1) + 0.03 : 0)); }
  g.computeVertexNormals(); return g;
});
G.rockLow = () => once('rockLow', () => { const g = new T.SphereGeometry(0.2, 11, 7), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 5, y = p.getY(i) * 5, z = p.getZ(i) * 5, a = 0.72 + 0.5 * n2(x * 1.6 + 9 + y, z * 1.6 + y * 1.3 + 9) + 0.18 * n2(x * 4 + 30, z * 4 + y * 4 + 30); p.setXYZ(i, x * a / 5, y * a / 5 * 0.75, z * a / 5); } g.computeVertexNormals(); return g; });
/* join many still objects into a few big ones, so that phones can draw them quickly */
G.merge = (list, inv) => { // list of meshes with up to date world matrices; inv: optional matrix to bring them into a parent's space
  let nv = 0, ni = 0; list.forEach(m => { const g = m.geometry, c = g.attributes.position.count; nv += c; ni += g.index ? g.index.count : c; });
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), UV = new Float32Array(nv * 2), CO = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), mt = new T.Matrix4(), nm = new T.Matrix3(), v = new T.Vector3(); let o = 0, q = 0;
  list.forEach(m => { const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, vc = g.attributes.color, c = p.count, col = m.material.color, flip = m.matrixWorld.determinant() < 0; mt.copy(m.matrixWorld); if (inv) mt.premultiply(inv); nm.getNormalMatrix(mt);
    for (let i = 0; i < c; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)).applyMatrix4(mt); P[(o + i) * 3] = v.x; P[(o + i) * 3 + 1] = v.y; P[(o + i) * 3 + 2] = v.z; v.set(n.getX(i), n.getY(i), n.getZ(i)).applyMatrix3(nm).normalize(); N[(o + i) * 3] = v.x; N[(o + i) * 3 + 1] = v.y; N[(o + i) * 3 + 2] = v.z; if (u) { UV[(o + i) * 2] = u.getX(i); UV[(o + i) * 2 + 1] = u.getY(i); } if (col) { CO[(o + i) * 3] = col.r; CO[(o + i) * 3 + 1] = col.g; CO[(o + i) * 3 + 2] = col.b; if (vc) { CO[(o + i) * 3] *= vc.getX(i); CO[(o + i) * 3 + 1] *= vc.getY(i); CO[(o + i) * 3 + 2] *= vc.getZ(i); } } }
    const k = g.index ? g.index.count : c, at = i => o + (g.index ? g.index.getX(i) : i); for (let i = 0; i < k; i += 3) { I[q++] = at(i); I[q++] = at(flip ? i + 2 : i + 1); I[q++] = at(flip ? i + 1 : i + 2); } o += c; });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(UV, 2)); g.setAttribute('color', new T.BufferAttribute(CO, 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
};
G.rockGeo = () => once('rockGeo', () => { let g = null; G.glb.rock && G.glb.rock.traverse(o => { if (o.isMesh && !g) { g = o.geometry.clone(); o.updateWorldMatrix(true, false); g.applyMatrix4(o.matrixWorld); } }); if (!g) g = new T.IcosahedronGeometry(1, 2); g.computeBoundingBox(); const s = g.boundingBox.getSize(new T.Vector3()), c = g.boundingBox.getCenter(new T.Vector3()); g.translate(-c.x, -c.y, -c.z); g.scale(0.4 / Math.max(s.x, s.y, s.z), 0.4 / Math.max(s.x, s.y, s.z), 0.4 / Math.max(s.x, s.y, s.z)); return g; });
G.crystalGeo = () => once('crystalGeo', () => { const r = rnd(9), L = []; for (let k = 0; k < 6; k++) { const h = k ? 0.3 + r() * 0.4 : 0.95, w = k ? 0.05 + r() * 0.05 : 0.11, g = new T.CylinderGeometry(w * 0.82, w, h, 6, 1), t = new T.ConeGeometry(w * 0.82, w * 2.2, 6); t.translate(0, h / 2 + w * 1.1, 0); [g, t].forEach(q => { q.translate(0, h / 2, 0); if (k) { const a = k / 5 * 6.28; q.rotateX(0.45 + r() * 0.0); q.rotateY(a); q.translate(Math.sin(a) * 0.08, 0, Math.cos(a) * 0.08); } L.push(q.toNonIndexed()); }); } let n = 0; L.forEach(g => n += g.attributes.position.count); const P = new Float32Array(n * 3), N = new Float32Array(n * 3); let o = 0; L.forEach(g => { P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o); o += g.attributes.position.array.length; }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); return g; });
G.caneGeo = () => once('caneGeo', () => { const c = new T.CatmullRomCurve3([[0, -0.05, 0], [0, 0.2, 0], [0, 0.45, 0], [0.02, 0.54, 0], [0.08, 0.59, 0], [0.15, 0.55, 0], [0.165, 0.46, 0]].map(p => new T.Vector3(...p))); return new T.TubeGeometry(c, 26, 0.026, 8); });
G.caneMat = () => once('caneMat', () => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#f7f3ee'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#c3141f'; for (let k = -1; k < 2; k++) { g.beginPath(); g.moveTo(k * 64, 0); g.lineTo(k * 64 + 34, 0); g.lineTo(k * 64 + 98, 64); g.lineTo(k * 64 + 64, 64); g.fill(); } const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 1); t.anisotropy = 4; return patch(new T.MeshPhysicalMaterial({map:t, roughness:0.28, clearcoat:1, clearcoatRoughness:0.12}), {snow:[0.85, 1.0]}); });
G.grassGeo = () => once('grass', () => { const r = rnd(3), P = [], N = [], I = []; for (let k = 0; k < 26; k++) { const a = r() * 6.28, d = r() * 0.08, h = 0.14 + r() * 0.2, l = 0.05 + r() * 0.09, x = Math.cos(a) * d, z = Math.sin(a) * d, w = 0.004, o = P.length / 3; P.push(x - w, 0, z, x + w, 0, z, x + Math.cos(a) * l, h, z + Math.sin(a) * l); for (let j = 0; j < 3; j++) N.push(0, 1, 0); I.push(o, o + 1, o + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; });
/* flat disc with an uneven shore, for ponds */
G.pondGeo = () => once('pond', () => { const n = 48, P = [0, 0, 0], N = [0, 1, 0], E = [0], I = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = 1 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 5); P.push(Math.cos(a) * r, 0, Math.sin(a) * r); N.push(0, 1, 0); E.push(1); I.push(0, 1 + (i + 1) % n, 1 + i); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('edge', new T.Float32BufferAttribute(E, 1)); g.setIndex(I); return g; });

/* ---------- sky ---------- */
G.sky = () => {
  const m = new T.Mesh(new T.SphereGeometry(120, 32, 20), new T.ShaderMaterial({side:T.BackSide, depthWrite:false, fog:false, uniforms:{tS:{value:G.tex.sky}, uN:U.night, uTint:{value:new T.Color('#fff')}, uFog:{value:new T.Color('#fff')}, uTime:U.time},
    vertexShader:'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader:`varying vec3 d; uniform sampler2D tS; uniform float uN, uTime; uniform vec3 uTint, uFog;${NOISE}
void main(){ vec3 v = normalize(d); vec2 uv = vec2(atan(v.z, v.x) / 6.28318 + .5, asin(clamp(v.y, -1., 1.)) / 3.14159 + .5); float t = clamp((uv.y - (1. - 560. / 1024.)) / (560. / 1024.), .1, 1.);
 vec3 c = texture2D(tS, vec2(uv.x - .0476, t), -1.).rgb; c = pow(c, vec3(1.3)) * 1.35; float s = max(dot(v, normalize(${S3} * vec3(1., .25, 1.))), 0.);
 c += vec3(1., .5, .18) * (pow(s, 6.) * .28 + pow(s, 60.) * .7);
 vec3 n = mix(vec3(.035, .06, .16), vec3(.006, .012, .05), smoothstep(0., .6, v.y)) + c * vec3(.05, .07, .13);
 vec2 g = vec2(uv.x * 420., uv.y * 210.), i = floor(g); float h = h21(i); vec2 o = fract(g) - .5 - (vec2(h21(i + 3.), h21(i + 9.)) - .5) * .6;
 n += vec3(.85, .92, 1.) * step(.93, h) * smoothstep(.16, .0, length(o)) * (h - .93) * 40. * (.7 + .3 * sin(uTime * 2. + h * 90.)) * smoothstep(.02, .2, v.y);
 vec3 mdir = normalize(vec3(.42, .42, -.8)); float md = dot(v, mdir); n += vec3(1., .97, .88) * (smoothstep(.9990, .9993, md) * 2.4 + pow(max(md, 0.), 260.) * .35);
 c = mix(c * uTint, n, uN); c = mix(uFog + vec3(1., .5, .2) * pow(s, 5.) * .6 * (1. - uN), c, smoothstep(-.01, .085, v.y));
 gl_FragColor = vec4(c, 1.);
 #include <tonemapping_fragment>
 #include <encodings_fragment>
}`})); m.frustumCulled = false; m.renderOrder = -10; return m;
};

/* ---------- camera effects: glow, soft depth, film colour ---------- */
G.Post = class {
  constructor(R){
    this.R = R; const gl = R.getContext(); this.ok = R.capabilities.isWebGL2 && !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
    if (!this.ok) return;
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new T.Scene(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2)); this.q = new T.Mesh(g); this.q.frustumCulled = false; this.sc.add(this.q);
    const vs = 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', mk = (fs, un, o) => new T.ShaderMaterial(Object.assign({vertexShader:vs, fragmentShader:'varying vec2 u;' + fs, uniforms:un, depthTest:false, depthWrite:false, toneMapped:false}, o));
    this.down = mk('uniform sampler2D t; uniform vec2 p; uniform float th; void main(){ vec3 c = texture2D(t, u).rgb * 4.; c += texture2D(t, u + p).rgb + texture2D(t, u - p).rgb + texture2D(t, u + vec2(p.x, -p.y)).rgb + texture2D(t, u + vec2(-p.x, p.y)).rgb; c = min(c / 8., vec3(24.)); float l = max(c.r, max(c.g, c.b)); c *= mix(1., smoothstep(th, th + 1.1, l), step(.001, th)); gl_FragColor = vec4(c, 1.); }', {t:{value:null}, p:{value:new T.Vector2()}, th:{value:0}});
    this.up = mk('uniform sampler2D t; uniform vec2 p; void main(){ vec3 c = texture2D(t, u + vec2(-p.x * 2., 0.)).rgb + texture2D(t, u + vec2(p.x * 2., 0.)).rgb + texture2D(t, u + vec2(0., p.y * 2.)).rgb + texture2D(t, u + vec2(0., -p.y * 2.)).rgb + 2. * (texture2D(t, u + p).rgb + texture2D(t, u - p).rgb + texture2D(t, u + vec2(p.x, -p.y)).rgb + texture2D(t, u + vec2(-p.x, p.y)).rgb); gl_FragColor = vec4(c / 12. * .85, 1.); }', {t:{value:null}, p:{value:new T.Vector2()}}, {blending:T.CustomBlending, blendSrc:T.OneFactor, blendDst:T.OneFactor, blendEquation:T.AddEquation, transparent:true});
    this.fin = mk(`uniform sampler2D t, b, d; uniform float ex, fy, tm, ts, asp;
 vec3 rrt(vec3 v){ vec3 a = v * (v + .0245786) - .000090537, b2 = v * (.983729 * v + .4329510) + .238081; return a / b2; }
 vec3 aces(vec3 c){ mat3 A = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777), B = mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602); return clamp(B * rrt(A * (c * ex / .6)), 0., 1.); }
 float n(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + tm) * 43758.5453); }
 void main(){ vec3 c = texture2D(t, u).rgb, bl = texture2D(d, u).rgb; float k = smoothstep(.2, .6, abs(u.y - fy)) * ts; c = mix(c, bl, k); c += texture2D(b, u).rgb * .16;
  c = aces(c); c = mix(c * 12.92, 1.055 * pow(max(c, vec3(0.)), vec3(1. / 2.4)) - .055, step(.0031308, c));
  float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.14); c = mix(c, c * c * (3. - 2. * c), .1); c += vec3(-.012, -.002, .018) * (1. - l) + vec3(.014, .004, -.012) * l;
  vec2 q = u - .5; q.x *= mix(1., asp, .4); c *= 1. - .34 * smoothstep(.34, .9, length(q)); c += (n(gl_FragCoord.xy) - .5) * .018; gl_FragColor = vec4(c, 1.); }`, {t:{value:null}, b:{value:null}, d:{value:null}, ex:{value:1}, fy:{value:0.42}, tm:{value:0}, ts:{value:0.75}, asp:{value:1}});
  }
  size(){
    const s = this.R.getDrawingBufferSize(new T.Vector2()), w = Math.max(8, s.x), h = Math.max(8, s.y); if (this.w === w && this.h === h) return; this.free(); this.w = w; this.h = h;
    const o = {type:T.HalfFloatType, minFilter:T.LinearFilter, magFilter:T.LinearFilter, depthBuffer:false}; this.main = new T.WebGLRenderTarget(w, h, Object.assign({}, o, {depthBuffer:true, samples:4})); this.lv = []; for (let k = 1; k <= 6; k++) this.lv.push(new T.WebGLRenderTarget(Math.max(2, w >> k), Math.max(2, h >> k), o)); this.dof = new T.WebGLRenderTarget(Math.max(2, w >> 2), Math.max(2, h >> 2), o);
  }
  free(){ [this.main, this.dof, ...(this.lv || [])].forEach(t => t && t.dispose()); this.main = null; }
  pass(m, to){ this.q.material = m; this.R.setRenderTarget(to); this.R.render(this.sc, this.cam); }
  render(scene, cam, o){
    const R = this.R, ac = R.autoClear; this.size(); R.setRenderTarget(this.main); R.render(scene, cam); const calls = R.info.render.calls, tris = R.info.render.triangles; R.autoClear = false;
    const dn = (src, dst, th) => { const u = this.down.uniforms; u.t.value = src.texture; u.p.value.set(1 / src.width, 1 / src.height); u.th.value = th; this.pass(this.down, dst); };
    dn(this.main, this.lv[0], 0); dn(this.lv[0], this.dof, 0); dn(this.lv[0], this.lv[1], 1.05); for (let k = 2; k < 6; k++) dn(this.lv[k - 1], this.lv[k], 0);
    for (let k = 5; k > 1; k--) { const u = this.up.uniforms; u.t.value = this.lv[k].texture; u.p.value.set(0.5 / this.lv[k].width, 0.5 / this.lv[k].height); this.pass(this.up, this.lv[k - 1]); }
    const f = this.fin.uniforms; f.t.value = this.main.texture; f.b.value = this.lv[1].texture; f.d.value = this.dof.texture; f.ex.value = o.exposure; f.fy.value = o.fy; f.ts.value = o.dof; f.tm.value = (o.t * 7) % 10; f.asp.value = this.w / this.h; this.pass(this.fin, null); R.autoClear = ac; this.stat = {calls, tris};
  }
  dispose(){ if (!this.ok) return; this.free(); [this.down, this.up, this.fin].forEach(m => m.dispose()); }
};
})();
