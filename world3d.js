/* Christmas Quiz Quest 3D: the world, the hero figures and their animations (Three.js r147). */
(function(){
const T = window.THREE;
if (T && T.ColorManagement) T.ColorManagement.legacyMode = false;
const RQ3D = window.RQ3D = { ok:false };
if (!T) return;
try { const c = document.createElement('canvas'); RQ3D.ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
if (!RQ3D.ok) return;
const GX = window.RQGFX, _o = {}, once = (k, f) => _o[k] || (_o[k] = f());

/* ---------- small builders ---------- */
const matCache = {}, geoCache = {};
const cleanOpt = o => { if (!o) return o; const r = Object.assign({}, o); delete r.shininess; delete r.specular; return r; };
let MODE = '', SKIN = '';
const KINDS = {steel:'#c9d0da #7d858f #9aa3b0 #6b737e #c9d1dc #8d97a5 #dfe5ec #e9eef4 #b8c2cf #a6b0bd #5d6573 #cfd8e8 #444', gold:'#d9a64a #ffd166 #c9a24a #caa24a #e2b02a #e9c34a #f2c14e #e5c26a #d29a1c #c08b14 #e9a826', hair:'#f2d77a #d9772b #c4651f #eef6ff #f4f4f4 #6b3a1c #f6f6f6', fur:'#ffffff #e8dcc0', wood:'#6b4426 #8a5a2b #7a4e2a #5a3a1f #3a2a1a #b86a2e #8a5531 #b07a45 #5a3a22 #9a6236', leather:'#2a1a12 #1e1a1a #2a1a10 #3a2616 #3a2414 #2a1a40 #17191d #4a3018 #1d1424 #5a3a1f #4a2e1a #17161a #121417'};
const KMAP = {}; Object.entries(KINDS).forEach(([k, v]) => v.split(' ').forEach(c => { KMAP[c] = k; }));
const kindOf = c => MODE === 'animal' ? 'coat' : MODE === 'dragon' ? (KMAP[c] === 'gold' ? 'gold' : 'leather') : (c === SKIN && MODE ? 'skin' : KMAP[c] || (MODE ? 'cloth' : 'plain'));
const M = (c, o) => { const kd = o && (o.emissive || o.transparent) ? 'plain' : kindOf(c), k = kd + c + (o ? JSON.stringify(o) : ''); return matCache[k] || (matCache[k] = GX.fig(kd === 'skin' ? '#' + new T.Color(c).offsetHSL(-0.008, 0.14, -0.075).getHexString() : kd === 'cloth' ? '#' + new T.Color(c).offsetHSL(0, -0.05, -0.05).getHexString() : c, kd, cleanOpt(o))); };
const geo = (k, f) => geoCache[k] || (geoCache[k] = f());
const mesh = (g, c, o) => { const m = new T.Mesh(g, (c && c.isMaterial) ? c : M(c, o)); m.castShadow = true; return m; };
function roundedBox(w, h, d){
  const r = Math.min(0.035, Math.min(w, h, d) * 0.42), B = Math.max(w, h, d) < 0.05 ? 1 : 3, g = new T.BoxGeometry(w, h, d, B, B, B), p = g.attributes.position, n = g.attributes.normal, hs = [w / 2, h / 2, d / 2];
  if (B === 1) return g; const rm = (v, hh) => Math.sign(v) * (Math.abs(v) > hh * 0.9 ? hh : hh - r);
  for (let i = 0; i < p.count; i++) {
    const q = [rm(p.getX(i), hs[0]), rm(p.getY(i), hs[1]), rm(p.getZ(i), hs[2])], inn = q.map((v, k) => Math.max(-(hs[k] - r), Math.min(hs[k] - r, v))), dv = q.map((v, k) => v - inn[k]), l = Math.hypot(dv[0], dv[1], dv[2]);
    if (l > 1e-6) { p.setXYZ(i, inn[0] + dv[0] / l * r, inn[1] + dv[1] / l * r, inn[2] + dv[2] / l * r); n.setXYZ(i, dv[0] / l, dv[1] / l, dv[2] / l); } else p.setXYZ(i, q[0], q[1], q[2]);
  }
  return g;
}
/* a cloak: falls from the shoulders in folds */
const capeGeo = (w, h) => geo(`cape${w},${h}`, () => { const g = new T.PlaneGeometry(1, 1, 14, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, t = 0.5 - p.getY(i), W = w * (0.42 + 0.34 * Math.sqrt(t) + 0.1 * t), a = u * 1.15; p.setXYZ(i, Math.sin(a) * W * 1.05, h / 2 + 0.03 - t * (h + 0.1), (1 - Math.cos(a)) * 0.13 - 0.02 - t * t * 0.05 + Math.sin(u * 11) * 0.016 * t); } g.computeVertexNormals(); return g; });
const box = (w, h, d, c, o) => MODE === 'figure' && d <= 0.02 && w >= 0.25 && h >= 0.38 ? mesh(capeGeo(w, h), c, Object.assign({side:T.DoubleSide}, o)) : mesh(geo(`b${w},${h},${d}`, () => roundedBox(w, h, d)), c, o);
const cyl = (rt, rb, h, c, seg = 10, o) => (MODE && seg > 4 && !(o && o.emissive) && (seg = Math.max(Math.min(seg, 14), 10)), mesh(geo(`c${rt},${rb},${h},${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)), c, MODE ? o : seg <= 7 ? Object.assign({flatShading:true}, o) : o));
const cone = (r, h, c, seg = 10, o) => cyl(0.001, r, h, c, seg, o);
const sph = (r, c, det = 1, o) => mesh(geo(`s${r},${det}`, () => new T.IcosahedronGeometry(r, r < 0.02 ? 1 : r < 0.05 ? Math.min(2, det + 1) : Math.min(3, det + 1))), c, o);
const hemi = (r, c, o) => mesh(geo(`h${r}`, () => new T.SphereGeometry(r, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2)), c, o);
const tor = (r, t, c, arc = Math.PI * 2, o) => mesh(geo(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, t < 0.02 ? 4 : 6, 20, arc)), c, o);
const cap = (r, len, c, o) => mesh(geo(`cp${r},${len}`, () => new T.CapsuleGeometry(r, len, 4, 10)), c, o);
const cTex = c => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
function setupR(R){ R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1; }
function makeEnv(R){
  const sc = new T.Scene(), g = new T.SphereGeometry(10, 24, 14), p = g.attributes.position, col = new Float32Array(p.count * 3), c = new T.Color(), top = new T.Color('#5f88c8'), mid = new T.Color('#b9c9e2'), bot = new T.Color('#8f9db8');
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 10; c.copy(y > 0 ? mid.clone().lerp(top, Math.pow(y, 0.7)) : mid.clone().lerp(bot, Math.pow(-y, 0.6))); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); sc.add(new T.Mesh(g, new T.MeshBasicMaterial({vertexColors:true, side:T.BackSide})));
  const sun = new T.Mesh(new T.CircleGeometry(1.8, 16), new T.MeshBasicMaterial({color:new T.Color('#fff0d0').multiplyScalar(7)})); sun.position.set(4, 6, 5); sun.lookAt(0, 0, 0); sc.add(sun);
  const pm = new T.PMREMGenerator(R), tx = pm.fromScene(sc, 0.03).texture; pm.dispose(); return tx;
}
function put(parent, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0){ m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m; }
const GLOW = c => ({emissive:c, emissiveIntensity:1});
function wingGeo(){
  return geo('wing', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.46, 0.28); s.quadraticCurveTo(0.38, 0.1, 0.46, -0.06); s.quadraticCurveTo(0.32, -0.02, 0.24, -0.18); s.quadraticCurveTo(0.14, -0.06, 0, -0.1); return new T.ShapeGeometry(s); });
}

/* ---------- hero designs ---------- */
const DESIGNS = {
  elf:{skin:'#f3d6b8', top:'#2f9e6e', sleeve:'#26805a', pants:'#3d5a2a', boots:'#5a3a1f', belt:'#7a4e2a', poseL:-0.35,
    build(P){
      put(P.head, box(0.21, 0.24, 0.07, '#f2d77a'), 0, -0.05, -0.085);
      put(P.head, hemi(0.122, '#f2d77a'), 0, 0.012, -0.008, -0.25);
      [-1, 1].forEach(s => put(P.head, cone(0.026, 0.11, '#f3d6b8', 6), s * 0.12, 0.03, -0.01, 0, 0, -s * 1.15));
      put(P.body, box(0.27, 0.4, 0.02, '#1d5c3e'), 0, 0.36, -0.15, 0.12);
      const q = put(P.body, cyl(0.04, 0.04, 0.28, '#6b4426', 8), 0.07, 0.47, -0.17, 0, 0, 0.35);
      [-0.02, 0.02].forEach(d => put(q, cone(0.022, 0.06, '#d6453a', 4), d, 0.17, 0));
      const bow = put(P.handL, tor(0.21, 0.013, '#8a5a2b', Math.PI), 0, 0.02, 0.03, 0, Math.PI / 2, -Math.PI / 2);
      put(P.handL, cyl(0.003, 0.003, 0.42, '#f6f1e0', 4), 0, 0.02, -0.03);
      bow.castShadow = true;
    }},
  dwarf:{skin:'#e9b48e', top:'#a8572c', sleeve:'#8f4824', pants:'#5a4632', boots:'#3a2616', belt:'#d9a64a', scale:0.86, torso:[0.16, 0.19], poseR:-0.25,
    build(P){
      put(P.head, cone(0.11, 0.26, '#d9772b', 8), 0, -0.14, 0.07, Math.PI + 0.25, 0, 0);
      put(P.head, box(0.13, 0.03, 0.03, '#c4651f'), 0, -0.035, 0.11);
      put(P.head, hemi(0.126, '#9aa3b0'), 0, 0.02, 0);
      put(P.head, cyl(0.128, 0.128, 0.025, '#d9a64a', 12), 0, 0.02, 0);
      [-1, 1].forEach(s => put(P.head, cone(0.03, 0.15, '#f3ecd8', 6), s * 0.14, 0.08, 0, 0, 0, -s * 0.95));
      put(P.handR, cyl(0.016, 0.016, 0.46, '#6b4426', 6), 0, 0.1, 0);
      put(P.handR, box(0.025, 0.14, 0.17, '#c9d0da'), 0, 0.27, 0.07);
      put(P.handR, box(0.03, 0.08, 0.05, '#7d858f'), 0, 0.27, -0.01);
    }},
  queen:{skin:'#f3dccd', robe:'#8fd0ee', sleeve:'#79bde0', pants:'#5aa0cc', boots:'#e8f6ff', poseR:-0.3,
    build(P){
      put(P.head, hemi(0.126, '#eef6ff'), 0, 0.012, -0.01, -0.2);
      put(P.head, box(0.22, 0.36, 0.07, '#eef6ff'), 0, -0.15, -0.09);
      [-1, 1].forEach(s => put(P.head, box(0.04, 0.22, 0.05, '#eef6ff'), s * 0.115, -0.09, 0.0));
      for (let k = 0; k < 5; k++) { const a = (k - 2) * 0.55; put(P.head, cone(0.022, 0.1 + (k === 2 ? 0.06 : 0), '#bff2ff', 5, GLOW('#7fe0ff')), Math.sin(a) * 0.11, 0.15 + Math.cos(a) * 0.02, Math.cos(a) * 0.05 - 0.01); }
      put(P.head, tor(0.115, 0.012, '#d7f6ff', Math.PI * 2, GLOW('#7fe0ff')), 0, 0.11, 0, Math.PI / 2);
      put(P.body, box(0.3, 0.5, 0.02, '#d8f2ff', {transparent:true, opacity:0.85}), 0, 0.3, -0.15, 0.1);
      put(P.handR, cyl(0.012, 0.014, 0.55, '#cfefff', 6), 0, 0.15, 0);
      put(P.handR, mesh(geo('oct2', () => new T.OctahedronGeometry(0.07)), '#9ff3ff', GLOW('#3fd8ff')), 0, 0.48, 0);
      put(P.handR, tor(0.09, 0.008, '#d7f6ff'), 0, 0.48, 0, Math.PI / 2);
    }},
  viking:{skin:'#e9b890', top:'#7a4a2a', sleeve:'#5a3a22', pants:'#4a3a30', boots:'#2a1a10', belt:'#d9a64a', scale:1.06, torso:[0.15, 0.17], poseR:-0.25,
    build(P){
      put(P.head, hemi(0.13, '#9aa3b0'), 0, 0.02, 0); put(P.head, cyl(0.131, 0.131, 0.025, '#6b737e', 12), 0, 0.02, 0);
      [-1, 1].forEach(s => { put(P.head, cone(0.032, 0.2, '#f1e7cf', 6), s * 0.14, 0.11, 0, 0, 0, -s * 0.9); put(P.head, cone(0.024, 0.12, '#f1e7cf', 6), s * 0.215, 0.21, 0, 0, 0, -s * 0.2); });
      put(P.head, box(0.17, 0.14, 0.07, '#c4651f'), 0, -0.12, 0.085); put(P.head, box(0.19, 0.03, 0.05, '#d9772b'), 0, -0.04, 0.1);
      [-0.045, 0.045].forEach(x => { put(P.head, cyl(0.016, 0.012, 0.16, '#c4651f', 6), x, -0.25, 0.1); put(P.head, sph(0.02, '#d9a64a', 1), x, -0.34, 0.1); });
      put(P.handL, cyl(0.17, 0.17, 0.03, '#a8572c', 18), 0, 0.02, 0.1, Math.PI / 2); put(P.handL, tor(0.17, 0.014, '#6b737e'), 0, 0.02, 0.118); put(P.handL, sph(0.045, '#d9a64a', 1), 0, 0.02, 0.13);
      put(P.handR, cyl(0.016, 0.016, 0.5, '#6b4426', 6), 0, 0.1, 0); put(P.handR, box(0.03, 0.16, 0.2, '#c9d0da'), 0, 0.3, 0.09); put(P.handR, box(0.035, 0.08, 0.05, '#7d858f'), 0, 0.3, -0.01);
      put(P.body, tor(0.12, 0.045, '#e8dcc0'), 0, 0.57, 0, Math.PI / 2);
    }},
  alchemist:{skin:'#f0cfb0', top:'#6a8f3a', sleeve:'#587a30', pants:'#3a3a50', boots:'#5a3a1f', belt:'#8a5a2b', scale:0.92, torso:[0.14, 0.17], poseR:-0.4,
    build(P){
      put(P.head, hemi(0.127, '#c4651f'), 0, 0.015, -0.005);
      [[-0.06, 0.12, 0], [0.04, 0.14, -0.02], [0.09, 0.1, 0.02]].forEach(([x, y, z], i) => put(P.head, cone(0.04, 0.1, '#c4651f', 5), x, y, z, 0, 0, (i - 1) * 0.4));
      put(P.head, tor(0.118, 0.012, '#5a3a1f'), 0, 0.07, 0, Math.PI / 2);
      [-1, 1].forEach(s => { put(P.head, tor(0.038, 0.012, '#caa24a'), s * 0.052, 0.075, 0.108); put(P.head, sph(0.032, '#7dffd0', 1, GLOW('#3fe0a0')), s * 0.052, 0.075, 0.112); });
      put(P.body, mesh(geo('apron', () => new T.CylinderGeometry(0.15, 0.2, 0.36, 24, 1, true, -0.62, 1.24)), '#cfc4aa', {side:T.DoubleSide}), 0, 0.36, 0.002);
      put(P.body, box(0.2, 0.26, 0.1, '#6b4426'), 0, 0.42, -0.18);
      [['#ff7ad9', -0.05], ['#7dffd0', 0.0], ['#ffd166', 0.05]].forEach(([c, x]) => put(P.body, sph(0.035, c, 1, GLOW(c)), x, 0.6, -0.18));
      put(P.handR, sph(0.065, '#7dff9a', 1, GLOW('#3fe07a')), 0, 0.09, 0.02); put(P.handR, cyl(0.02, 0.02, 0.08, '#d0e8f0', 6), 0, 0.17, 0.02); put(P.handR, cyl(0.024, 0.024, 0.03, '#8a5a2b', 6), 0, 0.22, 0.02);
    }},
  santa:{skin:'#f2c9a5', robe:'#d8232f', sleeve:'#c01c28', pants:'#8a1620', boots:'#1e1a1a', scale:1.04,
    build(P){
      const hat = put(P.head, cone(0.13, 0.3, '#d8232f', 10), 0, 0.2, -0.02, -0.4); put(hat, sph(0.04, '#ffffff', 1), 0, 0.16, 0); put(P.head, tor(0.125, 0.032, '#ffffff'), 0, 0.09, 0, Math.PI / 2);
      const b = put(P.head, sph(0.1, '#ffffff', 2), 0, -0.1, 0.07); b.scale.set(1, 1.25, 0.7);
      [-1, 1].forEach(s => { put(P.head, sph(0.04, '#ffffff', 1), s * 0.04, -0.035, 0.11); put(P.head, box(0.05, 0.015, 0.02, '#ffffff'), s * 0.045, 0.045, 0.105); });
      put(P.body, cyl(0.151, 0.16, 0.055, '#1e1a1a', 28), 0, 0.29, 0).scale.z = 0.93; put(P.body, box(0.062, 0.06, 0.02, '#e9c34a'), 0, 0.29, 0.148);
      put(P.body, tor(0.225, 0.028, '#ffffff'), 0, 0.04, 0, Math.PI / 2);
      const sack = put(P.body, sph(0.17, '#8a5a2b', 2), 0, 0.38, -0.22); sack.scale.set(1, 1.15, 0.9); put(P.body, tor(0.07, 0.015, '#d8232f'), 0, 0.52, -0.2, Math.PI / 2);
      put(P.handL, box(0.1, 0.1, 0.1, '#2a9a5c'), 0, 0.02, 0.05); put(P.handL, box(0.11, 0.025, 0.03, '#ffd166'), 0, 0.02, 0.05);
    }},
  mage:{skin:'#f0cfb0', robe:'#4d5bd6', sleeve:'#3e4bc0', pants:'#2a2f70', boots:'#2a1a40', poseR:-0.3,
    build(P){
      put(P.head, cone(0.095, 0.34, '#f4f4f4', 8), 0, -0.2, 0.06, Math.PI + 0.12, 0, 0);
      put(P.head, cyl(0.21, 0.21, 0.016, '#3a46b5', 16), 0, 0.085, 0);
      const h = put(P.head, cone(0.12, 0.3, '#4552cc', 10), 0, 0.235, -0.01, -0.12);
      put(h, cone(0.05, 0.16, '#4552cc', 8), 0, 0.2, -0.04, -0.5);
      put(P.head, sph(0.022, '#ffd166', 0, GLOW('#ffb000')), 0.07, 0.19, 0.07);
      put(P.handR, cyl(0.017, 0.02, 0.92, '#7a4e2a', 6), 0, 0.2, 0);
      put(P.handR, sph(0.055, '#9ff6ff', 1, GLOW('#3fe0ff')), 0, 0.68, 0);
      put(P.handR, tor(0.06, 0.008, '#c9a24a'), 0, 0.68, 0, Math.PI / 2);
    }},
  paladin:{skin:'#f1c9a5', top:'#d29a1c', sleeve:'#c08b14', pants:'#efe8d4', boots:'#8a6a1c', belt:'#7a1f2a', poseR:-0.2,
    build(P){
      put(P.head, sph(0.128, '#e2b02a', 3), 0, 0.01, 0);
      put(P.head, box(0.16, 0.025, 0.03, '#2a1a10'), 0, 0.0, 0.118);
      put(P.head, box(0.025, 0.09, 0.03, '#2a1a10'), 0, -0.04, 0.118);
      put(P.head, box(0.03, 0.12, 0.2, '#fff8e6'), 0, 0.15, -0.02);
      [-1, 1].forEach(s => put(P.body, sph(0.066, '#e2b02a', 3), s * 0.155, 0.545, 0));
      put(P.body, box(0.28, 0.44, 0.02, '#fff8e6'), 0, 0.34, -0.15, 0.1);
      put(P.handR, box(0.036, 0.44, 0.012, '#e9eef4', GLOW('#2a2a30')), 0, 0.28, 0);
      put(P.handR, box(0.15, 0.026, 0.035, '#e2b02a'), 0, 0.055, 0);
      put(P.handR, sph(0.022, '#e2b02a', 0), 0, -0.04, 0);
    }},
  rogue:{skin:'#e7c09c', top:'#3b4048', sleeve:'#30353c', pants:'#262a30', boots:'#17191d', belt:'#5a3a22', poseR:-0.4, poseL:-0.4,
    build(P){
      put(P.head, cone(0.16, 0.24, '#2c3036', 10), 0, 0.07, -0.025, -0.15);
      put(P.head, hemi(0.13, '#2c3036'), 0, 0.0, -0.025, -0.5);
      put(P.head, box(0.21, 0.065, 0.06, '#121417'), 0, -0.05, 0.085);
      put(P.body, tor(0.1, 0.03, '#b8323a'), 0, 0.565, 0, Math.PI / 2);
      put(P.body, box(0.05, 0.16, 0.02, '#b8323a'), 0.05, 0.47, -0.13, 0.3);
      [P.handR, P.handL].forEach(h => { put(h, box(0.026, 0.17, 0.008, '#dfe5ec'), 0, 0.1, 0.03, 0.3); put(h, box(0.07, 0.016, 0.02, '#6b4426'), 0, 0.02, 0.01); });
    }},
  bard:{skin:'#f3d0b0', top:'#c4417e', sleeve:'#f2c14e', pants:'#4b2d6b', boots:'#5a3a1f', belt:'#f2c14e', poseL:-0.7,
    build(P){
      put(P.head, box(0.22, 0.12, 0.08, '#6b3a1c'), 0, -0.01, -0.075);
      put(P.head, cyl(0.14, 0.15, 0.05, '#7a1f4a', 14), 0.01, 0.1, 0, 0, 0, 0.22);
      put(P.head, cone(0.03, 0.32, '#fff3d6', 6), 0.08, 0.24, -0.05, -0.35, 0, -0.55);
      const lute = new T.Group(); put(P.handL, lute, 0.04, 0.02, 0.1, 0.2, 0, -0.9);
      const b = put(lute, sph(0.1, '#b86a2e', 1), 0, 0, 0); b.scale.set(1, 1.25, 0.45);
      put(lute, sph(0.025, '#3a1d10', 0), 0, 0.02, 0.045);
      put(lute, box(0.035, 0.24, 0.02, '#6b3a1c'), 0, 0.22, 0);
    }},
  druid:{skin:'#e6b892', robe:'#5d7a2a', sleeve:'#4e6a22', pants:'#3a4a1a', boots:'#4a3018', poseR:-0.3,
    build(P){
      put(P.head, cone(0.1, 0.2, '#6b4426', 8), 0, -0.13, 0.07, Math.PI + 0.25, 0, 0);
      put(P.head, hemi(0.122, '#6b4426'), 0, 0.015, -0.01, -0.2);
      [-1, 1].forEach(s => {
        put(P.head, cyl(0.012, 0.014, 0.2, '#e3d4ac', 5), s * 0.07, 0.16, 0, 0, 0, -s * 0.45);
        put(P.head, cyl(0.01, 0.011, 0.09, '#e3d4ac', 5), s * 0.13, 0.22, 0, 0, 0, -s * 1.2);
        put(P.head, cyl(0.009, 0.01, 0.08, '#e3d4ac', 5), s * 0.085, 0.27, 0, 0, 0, s * 0.3);
      });
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; put(P.head, sph(0.024, i % 2 ? '#6fbf3a' : '#4f9a2a', 0), Math.sin(a) * 0.118, 0.06, Math.cos(a) * 0.118); }
      put(P.handR, cyl(0.02, 0.024, 0.9, '#5a3a1f', 6), 0, 0.2, 0, 0, 0, 0.04);
      [[0, 0.66, 0], [0.05, 0.62, 0.03], [-0.04, 0.6, -0.02]].forEach(([x, y, z]) => put(P.handR, sph(0.045, '#58b03a', 0), x, y, z));
    }},
  rider:{skin:'#e9bd97', top:'#d0452f', sleeve:'#a8331f', pants:'#5a2a1a', boots:'#2a1a12', belt:'#ffd166',
    build(P){
      put(P.head, box(0.2, 0.18, 0.06, '#2a1a12'), 0, -0.04, -0.085);
      put(P.head, hemi(0.13, '#8a1f14'), 0, 0.02, 0, -0.15);
      put(P.head, box(0.02, 0.1, 0.22, '#ffd166'), 0, 0.15, -0.02);
      [-1, 1].forEach(s => {
        const g = new T.Group(); g.position.set(s * 0.05, 0.5, -0.14); g.rotation.y = s > 0 ? -0.5 : Math.PI + 0.5; P.body.add(g);
        const w = mesh(wingGeo(), '#ff7a45', {side:T.DoubleSide}); g.add(w);
        const bone = put(g, cyl(0.01, 0.01, 0.5, '#7a1f14', 4), 0.22, 0.13, 0, 0, 0, -1.03);
        P.wings.push(g);
      });
    }},
  cleric:{skin:'#c98d65', robe:'#eef2f7', sleeve:'#dfe6ee', pants:'#c9d3de', boots:'#6b4426', poseR:-0.45,
    build(P){
      put(P.body, tor(0.142, 0.02, '#2a92b8'), 0, 0.31, 0, Math.PI / 2).scale.y = 0.92;
      put(P.body, mesh(geo('stole', () => new T.CylinderGeometry(0.135, 0.235, 0.46, 8, 1, true, -0.16, 0.32)), '#2a92b8', {side:T.DoubleSide}), 0, 0.23, 0.0);
      put(P.head, tor(0.1, 0.013, '#ffd166', Math.PI * 2, GLOW('#ffb000')), 0, 0.2, 0, Math.PI / 2);
      put(P.head, box(0.12, 0.02, 0.03, '#8a5a3a'), 0, 0.075, 0.1);
      put(P.handR, cyl(0.055, 0.025, 0.08, '#e2b02a', 10), 0, 0.12, 0.02);
      put(P.handR, cyl(0.012, 0.012, 0.06, '#e2b02a', 6), 0, 0.06, 0.02);
      put(P.handR, cyl(0.04, 0.04, 0.012, '#e2b02a', 10), 0, 0.03, 0.02);
    }},
  witch:{skin:'#e8d4e6', robe:'#7a3fb0', sleeve:'#5e2f8a', pants:'#2a1640', boots:'#1d1424', poseR:-0.3,
    build(P){
      put(P.head, box(0.23, 0.3, 0.08, '#1d1424'), 0, -0.08, -0.07);
      [-1, 1].forEach(s => put(P.head, box(0.04, 0.22, 0.1, '#1d1424'), s * 0.11, -0.07, 0.0));
      put(P.head, cyl(0.24, 0.24, 0.016, '#1d1424', 18), 0, 0.075, 0);
      const h = put(P.head, cone(0.13, 0.26, '#241a2c', 12), 0, 0.2, 0, -0.05);
      put(h, cone(0.065, 0.2, '#241a2c', 10), 0.02, 0.2, -0.04, -0.55, 0, -0.2);
      put(P.head, cyl(0.125, 0.13, 0.04, '#b07ae0', 12), 0, 0.1, 0);
      put(P.handR, cyl(0.016, 0.02, 0.86, '#3a2a1a', 6), 0, 0.2, 0);
      put(P.handR, tor(0.08, 0.018, '#e7d6ff', Math.PI * 1.3, GLOW('#b48cff')), 0, 0.68, 0, 0, 0, 2.2);
    }},
  gnome:{skin:'#f3c8a8', top:'#c46b1c', sleeve:'#a85a14', pants:'#3a5a9a', boots:'#3a2414', belt:'#4a2e1a', scale:0.7, torso:[0.15, 0.18], poseR:-0.35,
    build(P){
      put(P.head, cone(0.115, 0.28, '#f6f6f6', 8), 0, -0.15, 0.065, Math.PI + 0.25, 0, 0);
      put(P.head, sph(0.038, '#f29a8a', 1), 0, -0.02, 0.12);
      const h = put(P.head, cone(0.135, 0.44, '#d8332c', 12), 0, 0.24, -0.01, -0.1);
      [-1, 1].forEach(s => { put(P.head, tor(0.032, 0.01, '#c9a24a'), s * 0.045, 0.085, 0.11); put(P.head, cyl(0.026, 0.026, 0.01, '#9ff6ff', 10, GLOW('#2a9fb8')), s * 0.045, 0.085, 0.11, Math.PI / 2); });
      const gear = put(P.body, tor(0.09, 0.022, '#8d97a5'), 0, 0.45, -0.17);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; put(gear, box(0.04, 0.04, 0.03, '#8d97a5'), Math.cos(a) * 0.115, Math.sin(a) * 0.115, 0, 0, 0, a); }
      P.spin.push(gear);
      put(P.handR, cyl(0.015, 0.015, 0.22, '#7d858f', 6), 0, 0.06, 0);
      put(P.handR, box(0.08, 0.05, 0.025, '#9aa3b0'), 0, 0.18, 0);
    }},
  knight:{skin:'#efc6a0', top:'#b8c2cf', sleeve:'#a6b0bd', pants:'#8d97a5', boots:'#5d6573', belt:'#5a3a22', poseR:-0.2, poseL:-0.5,
    build(P){
      put(P.head, cyl(0.125, 0.125, 0.23, '#c9d1dc', 12), 0, 0.01, 0);
      put(P.head, cyl(0.127, 0.127, 0.02, '#8d97a5', 12), 0, 0.125, 0);
      put(P.head, box(0.17, 0.02, 0.03, '#141820'), 0, 0.02, 0.12);
      put(P.head, box(0.02, 0.09, 0.02, '#141820'), 0, -0.04, 0.125);
      put(P.head, cone(0.05, 0.22, '#c9374f', 8), 0, 0.22, -0.03, -0.5);
      [-1, 1].forEach(s => put(P.body, sph(0.07, '#c9d1dc', 3), s * 0.155, 0.545, 0));
      const sh = new T.Group(); put(P.handL, sh, 0.05, 0.08, 0.05, 0, 0.35, 0);
      put(sh, box(0.03, 0.3, 0.22, '#2f4fa8'), 0, 0, 0);
      put(sh, box(0.01, 0.24, 0.04, '#ffd166'), 0.018, 0, 0);
      put(sh, box(0.01, 0.04, 0.17, '#ffd166'), 0.018, 0.03, 0);
      put(P.handR, box(0.036, 0.44, 0.012, '#e9eef4'), 0, 0.28, 0);
      put(P.handR, box(0.15, 0.026, 0.035, '#6b4426'), 0, 0.055, 0);
    }}
};

const lathe = (k, pts, c, o, fold, flat) => mesh(geo(k, () => { const g = new T.LatheGeometry(new T.SplineCurve(pts.map(p => new T.Vector2(p[0], p[1]))).getPoints(12), 26), p = g.attributes.position, y0 = pts[0][1], y1 = pts[pts.length - 1][1]; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = Math.max(0, (y1 - y) / (y1 - y0)), a = Math.atan2(z, x), f = 1 + (fold || 0) * t * t * (Math.sin(a * 9) + 0.5 * Math.sin(a * 15 + 1)); p.setXYZ(i, x * f, y, z * f * (flat || 1)); } g.computeVertexNormals(); const n = g.attributes.normal, S = 13; for (let i = 0; i < S; i++) { const a = i, b = 26 * S + i, nx = n.getX(a) + n.getX(b), ny = n.getY(a) + n.getY(b), nz = n.getZ(a) + n.getZ(b), l = Math.hypot(nx, ny, nz) || 1; [a, b].forEach(q => n.setXYZ(q, nx / l, ny / l, nz / l)); } return g; }), c, Object.assign({side:T.DoubleSide}, o));
/* a sculpted face: brow, eye sockets, nose, cheeks and chin */
const headGeo = () => geo('headS', () => { const g = new T.SphereGeometry(0.115, 28, 20), p = g.attributes.position, CC = [], G = (n, x, y, z, w) => Math.exp(-((n.x - x) ** 2 + (n.y - y) ** 2 + (n.z - z) ** 2) / (w * w)), n = new T.Vector3(); g.rotateY(Math.PI / 2);
  for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(p, i).normalize(); let r = 0.115; const f = Math.max(0, n.z); r += -0.0125 * (G(n, 0.36, 0.13, 0.92, 0.2) + G(n, -0.36, 0.13, 0.92, 0.2)) + 0.006 * (G(n, 0.32, 0.36, 0.87, 0.2) + G(n, -0.32, 0.36, 0.87, 0.2)) + 0.007 * (G(n, 0.48, -0.17, 0.85, 0.25) + G(n, -0.48, -0.17, 0.85, 0.25)) + 0.009 * G(n, 0, 0.05, 1, 0.1) + 0.014 * G(n, 0, -0.08, 1, 0.09) + 0.009 * G(n, 0, -0.75, 0.66, 0.24) + 0.004 * G(n, 0, -0.44, 0.9, 0.16); const jaw = n.y < 0 ? 1 - 0.2 * Math.pow(-n.y, 1.4) : 1; p.setXYZ(i, n.x * r * jaw * 0.95, n.y * r * 1.06, n.z * r * (n.z < 0 ? 1.02 : 1)); const bl = 0.3 * (G(n, 0.52, -0.16, 0.83, 0.22) + G(n, -0.52, -0.16, 0.83, 0.22)) + 0.28 * G(n, 0, -0.1, 1, 0.1), dk = 0.22 * (G(n, 0.36, 0.16, 0.92, 0.2) + G(n, -0.36, 0.16, 0.92, 0.2)) + 0.15 * Math.max(0, -n.y); CC.push((1 - dk) * 1, (1 - dk) * (1 - bl), (1 - dk) * (1 - bl * 0.9)); } g.setAttribute('color', new T.Float32BufferAttribute(CC, 3)); g.computeVertexNormals(); return g; });
const EYES = {elf:'#3f8a4a', dwarf:'#5a4632', queen:'#3f9fd8', viking:'#3a6ea8', alchemist:'#7a5a2a', santa:'#3a6ea8', mage:'#4a78c8', rogue:'#5a5a48', bard:'#5a3a1f', druid:'#5a7a2a', rider:'#8a4a1a', cleric:'#4a2e1a', witch:'#7a4ab0', gnome:'#3a7a8a'};
const LIFT = 0.09;
/* one mesh per material and joint instead of a hundred little ones */
function slim(root, skip){
  root.updateMatrixWorld(true); const groups = []; root.traverse(o => { if (!o.isMesh) groups.push(o); });
  groups.forEach(G => { const by = {}, walk = o => o.children.forEach(c => { if (skip.includes(c) || !c.isMesh) return; const m = c.material, k = m.userData.any ? 'fig' : m.userData.mk; const id = k || m.uuid; (by[id] = by[id] || {k, m, L:[]}).L.push(c); walk(c); }); walk(G); const inv = G.matrixWorld.clone().invert(), all = Object.values(by); if (!all.some(b => b.L.length > 1) && all.length < 2) return;
    const geos = all.map(b => GX.merge(b.L, inv)); all.forEach(b => b.L.forEach(m => m.parent === G && G.remove(m)));
    all.forEach((b, i) => { const q = new T.Mesh(geos[i], b.k ? GX.merged(b.k) : b.m); q.castShadow = q.receiveShadow = true; G.add(q); }); });
}
function makeFigure(id){
  const D = DESIGNS[id] || DESIGNS.knight; MODE = 'figure'; SKIN = D.skin;
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const s = (D.scale || 1) * 0.95; body.scale.setScalar(s);
  const P = {id, root, body, legs:[], wings:[], spin:[], t:Math.random() * 10, walk:0, walking:false, emote:null, s, D}, skin = D.skin, lady = ['queen', 'witch', 'cleric', 'elf'].includes(id);
  // soft contact shadow
  const blob = new T.Mesh(geo('blob', () => new T.PlaneGeometry(0.62, 0.62)), new T.MeshBasicMaterial({map:dotTex(), color:0x05060c, transparent:true, opacity:0.5, depthWrite:false}));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; root.add(blob); P.blob = blob;
  [-1, 1].forEach(side => {
    const g = new T.Group(); g.position.set(side * 0.068, 0.27, 0); body.add(g);
    put(g, cyl(0.06, 0.046, 0.2, D.pants, 16), 0, -0.09, 0); put(g, sph(0.047, D.pants, 2), 0, -0.18, 0.004);
    put(g, cyl(0.054, 0.045, 0.13, D.boots, 16), 0, -0.25, 0); put(g, tor(0.05, 0.013, D.robe ? D.boots : '#e8dcc0'), 0, -0.19, 0, Math.PI / 2);
    const ft = put(g, sph(0.052, D.boots, 2), 0, -0.325, 0.03); ft.scale.set(0.92, 0.72, 1.65); put(g, box(0.092, 0.018, 0.17, '#1e1a1a'), 0, -0.352, 0.028);
    P.legs.push(g);
  });
  if (D.robe) { put(body, lathe('robeL', [[0.262, -0.07], [0.215, 0.06], [0.175, 0.2], [0.135, 0.33], [0.13, 0.43], [0.128, 0.5], [0.05, 0.575]], D.robe, null, 0.075, 0.9), 0, 0, 0); if (id !== 'santa') put(body, tor(0.139, 0.014, D.belt || '#c9a24a'), 0, 0.33, 0, Math.PI / 2).scale.y = 0.9; }
  else {
    const [rt, rb] = D.torso || [0.13, 0.15];
    put(body, lathe('tor' + rt + rb, [[rb * 0.96, 0.26], [rb * 0.88, 0.34], [rt * 1.06, 0.45], [rt * 0.94, 0.52], [rt * 0.6, 0.565], [0.045, 0.6]], D.top, null, 0, 0.86), 0, 0, 0);
    put(body, lathe('skirt' + rb, [[rb * 1.24, 0.15], [rb * 1.12, 0.22], [rb * 0.96, 0.31]], D.top, null, 0.06, 0.88), 0, 0, 0);
    const bt = put(body, cyl(rb * 0.99, rb * 1.01, 0.045, D.belt || '#4a2e1a', 32), 0, 0.3, 0); bt.scale.z = 0.88; put(body, box(0.05, 0.05, 0.02, '#c9a24a'), 0, 0.3, rb * 0.89);
  }
  put(body, cyl(0.04, 0.05, 0.09, skin, 14), 0, 0.575, 0);
  const head = new T.Group(); head.position.set(0, 0.665, 0); head.scale.setScalar(0.9); body.add(head); P.head = head;
  put(head, mesh(headGeo(), skin), 0, 0, 0).scale.set(lady ? 0.95 : 1, 1, 1);
  [-1, 1].forEach(q => {
    put(head, sph(0.0185, '#f6f0ea', 2, {roughness:0.15}), q * 0.041, 0.015, 0.0868); const ir = put(head, sph(0.0105, EYES[id] || '#4a5a7a', 2, {roughness:0.1}), q * 0.0415, 0.0145, 0.0995); ir.scale.z = 0.62; put(head, sph(0.0056, '#0b0a0c', 1, {roughness:0.08}), q * 0.0415, 0.0145, 0.1043).scale.z = 0.5; put(head, sph(0.0023, '#ffffff', 1, {emissive:'#ffffff'}), q * 0.0415 + 0.004, 0.0195, 0.1062);
    const lid = put(head, hemi(0.0202, skin), q * 0.041, 0.0195, 0.0865, 0.24); lid.scale.y = 0.98; if (lady) put(head, tor(0.0195, 0.0026, '#1d1424', Math.PI), q * 0.041, 0.0215, 0.0955, 0.12).scale.y = 0.55;
    const br = put(head, cap(0.0058, 0.034, '#4a3020'), q * 0.044, 0.049, 0.102, 0, q * 0.35, Math.PI / 2 - q * 0.16); br.scale.z = 0.7;
    const er = put(head, sph(0.026, skin, 2), q * 0.11, 0.0, -0.004); er.scale.set(0.4, 1.1, 0.75);
    put(head, sph(0.0085, skin, 1), q * 0.0115, -0.026, 0.119);
  });
  put(head, sph(0.014, skin, 2), 0, -0.02, 0.124); const lip = lady ? '#a8413f' : '#9c5f52'; put(head, sph(0.02, lip, 2), 0, -0.0535, 0.103).scale.set(1.05, 0.22, 0.45); put(head, sph(0.018, lip, 2), 0, -0.0605, 0.1015).scale.set(0.9, 0.28, 0.45);
  [-1, 1].forEach(side => {
    const g = new T.Group(), sl = D.sleeve || D.top || D.robe; g.position.set(side * 0.15, 0.525, 0); g.rotation.order = 'ZXY'; body.add(g);
    put(g, sph(0.045, sl, 2), 0, -0.004, 0); put(g, cyl(0.044, 0.036, 0.13, sl, 16), 0, -0.065, 0); put(g, sph(0.036, sl, 2), 0, -0.13, 0); put(g, cyl(0.036, D.robe ? 0.056 : 0.034, 0.1, sl, 16), 0, -0.18, 0); put(g, tor(D.robe ? 0.052 : 0.036, 0.011, D.robe ? '#c9a24a' : '#e8dcc0'), 0, -0.228, 0, Math.PI / 2);
    const hd = put(g, sph(0.034, skin, 2), 0, -0.262, 0.004); hd.scale.set(0.8, 1.05, 1); put(g, cap(0.0105, 0.022, skin), -side * 0.024, -0.255, 0.018, 0.5, 0, -side * 0.5); for (let q = 0; q < 4; q++) put(g, cap(0.0098, 0.018, skin), 0, -0.28 + (q % 2) * 0.002, 0.026 - q * 0.0165, 0.7);
    const hand = new T.Group(); hand.position.set(0, -0.25, 0.01); g.add(hand);
    if (side < 0) { P.armR = g; P.handR = hand; } else { P.armL = g; P.handL = hand; }
  });
  P.baseR = D.poseR || 0; P.baseL = D.poseL || 0;
  D.build(P);
  const red = '#a8141f';
  if (!['rogue', 'santa', 'queen'].includes(id)) { const sc = MODE = 'figure'; const wool = once('wool', () => GX.fig(red, 'coat')); put(body, tor(0.088, 0.031, wool), 0, 0.565, 0.004, Math.PI / 2 - 0.1); put(body, tor(0.08, 0.026, wool), 0, 0.592, 0.008, Math.PI / 2 + 0.12); put(body, box(0.062, 0.2, 0.024, wool), 0.05, 0.465, 0.128, -0.06, 0, 0.1); [0.4, 0.43].forEach(y => put(body, box(0.064, 0.013, 0.026, '#f3ecd8'), 0.042 + (y - 0.4) * 0.1, y, 0.13, -0.06, 0, 0.1)); }
  if (id === 'elf' || id === 'bard') { const hat = put(head, cone(0.13, 0.3, red, 20), 0, 0.2, -0.02, -0.32); put(head, tor(0.12, 0.03, '#ffffff'), 0, 0.09, 0, Math.PI / 2 - 0.12); put(hat, sph(0.04, '#ffffff', 2), 0, 0.16, 0); }
  body.children.forEach(o => { o.position.y += LIFT; });
  root.traverse(o => { if (o.isMesh && o !== blob) o.receiveShadow = true; });
  slim(root, [blob, ...P.spin]); MODE = ''; return P;
}

function animateFigure(P, dt){
  P.t += dt;
  P.walk += ((P.walking ? 1 : 0) - P.walk) * Math.min(1, dt * 12);
  const ph = P.t * 12, w = P.walk;
  const sw = Math.sin(ph) * 0.75 * w;
  P.legs[0].rotation.x = sw; P.legs[1].rotation.x = -sw;
  let aR = P.baseR - sw * 0.7, aL = P.baseL + sw * 0.7, zR = 0, zL = 0, y = Math.abs(Math.sin(ph)) * 0.04 * w + Math.sin(P.t * 2.2) * 0.005;
  let hx = 0, hy = 0, hz = 0, by = 0;
  const e = P.emote;
  if (e) {
    e.t += dt; const k = e.t;
    if (e.kind === 'cheer') { zR = -2.5; zL = 2.5; aR = aL = 0; y += Math.abs(Math.sin(k * 8)) * 0.16; }
    else if (e.kind === 'sad') { hx = 0.4; hy = Math.sin(k * 9) * 0.35 * Math.max(0, 1 - k / 1.4); aR = aL = 0.1; }
    else if (e.kind === 'wave') { zR = -2.6 + Math.sin(k * 10) * 0.35; aR = 0; }
    else if (e.kind === 'clap') { aR = aL = -1.25; zR = 0.35 + Math.sin(k * 18) * 0.3; zL = -zR; y += Math.abs(Math.sin(k * 9)) * 0.03; }
    else if (e.kind === 'think') { aR = -2.0; zR = 0.75; aL = 0.25; hz = 0.22; hx = -0.15; hy = Math.sin(k * 1.3) * 0.25; }
    else if (e.kind === 'look') { hy = Math.sin(k * 3) * 0.8; hx = -0.1; }
    else if (e.kind === 'cast') { aR = aL = -2.3; zR = -0.3 + Math.sin(k * 20) * 0.08; zL = 0.3; y += Math.min(k, 0.4) * 0.15; }
    else if (e.kind === 'dance') { const s = Math.sin(k * 7); zR = s > 0 ? -2.6 : -0.4; zL = s > 0 ? 0.4 : 2.6; aR = aL = 0; by = Math.sin(k * 3.5) * 0.6; y += Math.abs(Math.sin(k * 7)) * 0.08; }
    else if (e.kind === 'shiver') { aR = aL = -0.6; zR = 0.5; zL = -0.5; by = Math.sin(k * 40) * 0.06; hx = 0.2; }
    if (k > e.dur) P.emote = null;
  }
  const lerp = (a, b) => a + (b - a) * Math.min(1, dt * 14);
  P.armR.rotation.x = lerp(P.armR.rotation.x, aR); P.armL.rotation.x = lerp(P.armL.rotation.x, aL);
  P.armR.rotation.z = lerp(P.armR.rotation.z, zR); P.armL.rotation.z = lerp(P.armL.rotation.z, zL);
  P.head.rotation.x = lerp(P.head.rotation.x, hx); P.head.rotation.y = lerp(P.head.rotation.y, hy); P.head.rotation.z = lerp(P.head.rotation.z, hz);
  P.body.position.y = y; P.body.rotation.y = lerp(P.body.rotation.y, by);
  P.wings.forEach((g, i) => { g.rotation.z = Math.sin(P.t * (P.walking ? 14 : 3)) * (P.walking ? 0.45 : 0.15) * (i ? 1 : -1); });
  P.spin.forEach(g => g.rotation.z += dt * (P.walking ? 6 : 1.5));
}
const emote = (P, kind, dur) => { P.emote = {kind, t:0, dur:dur || (kind === 'wave' ? 1.6 : 1.6)}; };

function lightRig(scene){
  scene.add(new T.HemisphereLight('#dfe6ff', '#6a4a58', 0.08));
  const d = new T.DirectionalLight('#ffe0bd', 0.95); d.position.set(2.2, 3.4, 3); scene.add(d);
  const r = new T.DirectionalLight('#8fb0ff', 1.0); r.position.set(-3, 2.5, -2.4); scene.add(r); const w = new T.DirectionalLight('#ff9a50', 0.7); w.position.set(3, 1, -3); scene.add(w);
}

/* ---------- portraits (rendered once, used as images) ---------- */
RQ3D.portraits = function(ids){
  const out = {};
  const R = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true});
  R.setPixelRatio(1); R.setSize(240, 240); R.setClearColor(0x000000, 0); setupR(R);
  const scene = new T.Scene();  GX.studio();
  const cam = new T.PerspectiveCamera(28, 1, 0.05, 20);
  ids.forEach(id => {
    const P = makeFigure(id); P.root.rotation.y = 0.45; scene.add(P.root);
    P.armR.rotation.x = P.baseR; P.armL.rotation.x = P.baseL;
    P.blob.visible = false;
    P.root.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(P.root), top = bb.max.y;
    // full body
    R.setSize(200, 260); cam.aspect = 200 / 260; cam.updateProjectionMatrix();
    const fy = (top + 0) / 2, dist = top * 2.35;
    cam.position.set(0.2, fy + top * 0.18, dist); cam.lookAt(0, fy, 0);
    R.render(scene, cam); const full = R.domElement.toDataURL('image/png');
    // bust
    R.setSize(200, 200); cam.aspect = 1; cam.updateProjectionMatrix();
    const hy = P.head.getWorldPosition(new T.Vector3()).y, extra = Math.max(0, top - hy - 0.12 * P.s);
    const viewH = 0.42 * P.s + extra * 0.55, d = viewH / 0.5;
    const by = hy - 0.07 * P.s + extra * 0.3;
    cam.position.set(0.08, by + 0.04, d); cam.lookAt(0, by, 0);
    R.render(scene, cam); const bust = R.domElement.toDataURL('image/png');
    out[id] = {full, bust};
    scene.remove(P.root);
  });
  R.dispose(); try { R.forceContextLoss(); } catch (e) {}
  return out;
};

/* ---------- preview: one hero on a pedestal ---------- */
class Preview {
  constructor(el){
    this.el = el;
    const R = this.R = new T.WebGLRenderer({antialias:true, alpha:true});
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); R.setClearColor(0x000000, 0); setupR(R);
    el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%';
    this.scene = new T.Scene();  GX.studio();
    this.cam = new T.PerspectiveCamera(30, 1, 0.05, 20);
    const ped = put(this.scene, cyl(0.42, 0.46, 0.1, '#5a3a6e', 24), 0, -0.05, 0); ped.receiveShadow = true;
    put(this.scene, tor(0.44, 0.015, '#ffd166', Math.PI * 2, GLOW('#ffb000')), 0, 0.0, 0, Math.PI / 2);
    this.fig = null; this.clock = new T.Clock(); this.mode = 'walk';
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.resize();
    const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
  }
  resize(){ const w = this.el.clientWidth || 200, h = this.el.clientHeight || 200; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  setChar(id, mode){
    if (this.fig) this.scene.remove(this.fig.root);
    this.fig = id ? makeFigure(id) : null; this.mode = mode || 'walk'; this.tt = 0;
    if (this.fig) { this.scene.add(this.fig.root); emote(this.fig, this.mode === 'cheer' ? 'cheer' : 'wave', this.mode === 'cheer' ? 999 : 1.6); }
  }
  frame(){
    const dt = Math.min(0.05, this.clock.getDelta());
    if (document.hidden) return;
    if (this.fig) {
      this.tt += dt;
      const f = this.fig;
      if (this.mode === 'walk') { f.walking = this.tt > 1.8 && (this.tt % 6) < 3.6; f.root.rotation.y = Math.sin(this.tt * 0.5) * 0.9; }
      else f.root.rotation.y = Math.sin(this.tt * 0.8) * 0.5;
      animateFigure(f, dt);
    }
    this.cam.position.set(0, 0.62, 2.45); this.cam.lookAt(0, 0.38, 0);
    GX.studio(); this.R.render(this.scene, this.cam);
  }
  dispose(){ cancelAnimationFrame(this.raf); this.ro.disconnect(); this.R.dispose(); try { this.R.forceContextLoss(); } catch (e) {} this.R.domElement.remove(); }
}
RQ3D.Preview = Preview;

/* ---------- the world ---------- */
const SKY = ['#b9a3a8'], c1v = new T.Vector3();
const LOOK = {
  night:[0, 0.06, 0.2, 0.42, 0.74, 1], fog:['#c9a494', '#a894a6', '#8789b0', '#606a9c', '#303b70', '#131d42'],
  sun:[1.95, 1.7, 1.45, 0.9, 0.42, 0.26], sunC:['#ffc48e', '#ffc896', '#ffc4a0', '#e8b4b8', '#b0b8f0', '#a4bcff'], amb:[[0.5, 0.52, 0.72], [0.46, 0.52, 0.76], [0.42, 0.48, 0.76], [0.3, 0.37, 0.66], [0.17, 0.23, 0.5], [0.12, 0.18, 0.44]]
};
function iconTexture(color, svgInner){
  const c = document.createElement('canvas'), N = 256; c.width = c.height = N;
  const g = c.getContext('2d'), k = new T.Color(color).offsetHSL(0, 0.04, -0.06), st = (l) => { const q = k.clone().offsetHSL(0, 0, l); return '#' + q.getHexString(); };
  const bg = g.createRadialGradient(108, 100, 10, 128, 128, 140); bg.addColorStop(0, st(0.07)); bg.addColorStop(0.6, st(0)); bg.addColorStop(1, st(-0.13)); g.fillStyle = bg; g.fillRect(0, 0, N, N);
  g.lineWidth = 3; for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; g.strokeStyle = i % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.06)'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 128, 128 + Math.sin(a) * 128); g.stroke(); }
  const gold = g.createLinearGradient(40, 20, 210, 240); gold.addColorStop(0, '#fff0bd'); gold.addColorStop(0.45, '#d9a94e'); gold.addColorStop(0.6, '#fbe09a'); gold.addColorStop(1, '#a8742a');
  g.strokeStyle = gold; g.lineWidth = 6; g.beginPath(); g.arc(128, 128, 106, 0, Math.PI * 2); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(128, 128, 97, 0, Math.PI * 2); g.stroke(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.fillStyle = gold; g.beginPath(); g.arc(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116, 2.6, 0, 7); g.fill(); }
  const tex = cTex(c); tex.anisotropy = 8; tex.center.set(0.5, 0.5); tex.rotation = Math.PI / 2;
  [['rgba(0,0,0,.45)', 3, 5], ['#fff6df', 0, 0]].reduce((p, [col, dx, dy]) => p.then(() => new Promise(res => { const img = new Image(); img.onload = () => { g.drawImage(img, 62 + dx, 62 + dy, 132, 132); tex.needsUpdate = true; res(); }; img.onerror = res; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="132" height="132" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" color="${col}">${svgInner}</svg>`); })), Promise.resolve());
  return tex;
}
let TR = s => s;
function labelSprite(text){
  text = TR(text);
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const g = c.getContext('2d');
  const draw = () => {
    g.clearRect(0, 0, 512, 96);
    g.font = '800 46px Cinzel, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 10; g.strokeStyle = 'rgba(26,11,32,.85)'; g.strokeText(text, 256, 50);
    g.fillStyle = '#fff6dc'; g.fillText(text, 256, 50); tex.needsUpdate = true;
  };
  const tex = cTex(c); draw();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  const s = new T.Sprite(new T.SpriteMaterial({map:tex, transparent:true, depthWrite:false, fog:true}));
  s.scale.set(3.4, 0.64, 1);
  return s;
}

const SC_COL = {trail:'#8fbf5a', mine:'#9aa3b0', lava:'#ff8a4a'};
const LINES = {
  elf:{ok:['Swift as an arrow!', 'Elven wisdom!', 'Bullseye!'], bad:['My aim was off...', 'Even elves err.', 'Not my century.']},
  dwarf:{ok:['By my beard, yes!', 'Solid as stone!', 'Ha! Struck gold!'], bad:['Bah! Rubbish!', 'Grumble grumble...', 'Me axe slipped!']},
  mage:{ok:['As foreseen!', 'Elementary magic.', 'Knowledge is power!'], bad:['A minor miscast...', 'My scrolls lied!', 'Hmm, curious.']},
  paladin:{ok:['For the light!', 'Justice prevails!', 'Righteous!'], bad:['I must atone...', 'A test of faith.', 'Not today.']},
  rogue:{ok:['Too easy.', 'Stole that one!', 'Smooth.'], bad:['Tch. Unlucky.', 'Nobody saw that.', 'Next time...']},
  bard:{ok:['That deserves a song!', 'Bravo, me!', 'Encore!'], bad:['A sour note...', 'Off key!', 'Even legends stumble.']},
  druid:{ok:['Nature knows!', 'The roots agree!', 'In bloom!'], bad:['The winds misled me.', 'Wilted...', 'Back to the soil.']},
  rider:{ok:['Sky high!', 'Soaring!', 'Wings of glory!'], bad:['Turbulence!', 'Grounded...', 'Crash landing!']},
  cleric:{ok:['Blessed be!', 'Heavens smile!', 'Divine!'], bad:['Forgive me...', 'A trial of patience.', 'Oh dear.']},
  witch:{ok:['Hehehe, correct!', 'Brewed to perfection!', 'Wicked smart!'], bad:['Curses!', 'My cauldron fizzled!', 'Hex it all!']},
  gnome:{ok:['Calculated!', 'Gears turning!', 'Eureka!'], bad:['Sprocket slipped!', 'Recalibrating...', 'Bolts!']},
  queen:{ok:['As cold as ice!', 'Flawless!', 'Frozen in time.'], bad:['My heart melts...', 'A crack in the ice.', 'Hmph.']},
  viking:{ok:['Valhalla awaits!', 'By Odin!', 'Skål!'], bad:['Thor, why?!', 'A wound, no more!', 'Rrrgh!']},
  alchemist:{ok:['Eureka, it bubbles!', 'Formula confirmed!', 'Pure gold!'], bad:['Slight explosion...', 'Wrong flask!', 'Back to the lab.']},
  santa:{ok:['Ho ho ho!', 'Merry and bright!', 'On the nice list!'], bad:['Oh, bells!', 'Coal for me...', 'Ho ho no.']},
  knight:{ok:['Huzzah!', 'For the realm!', 'Victory!'], bad:['A scratch, nothing more.', 'I yield... this once.', 'Regroup!']}
};
function bubbleSprite(text, opt){
  opt = opt || {}; text = TR(text);
  const c = document.createElement('canvas'); c.width = 512; c.height = 176;
  const g = c.getContext('2d');
  g.font = `800 ${opt.big ? 64 : 44}px Nunito, system-ui, sans-serif`;
  const tw = Math.min(480, g.measureText(text).width + 56), x0 = 256 - tw / 2;
  if (!opt.plain) {
    g.fillStyle = opt.bg || '#fffaf0'; g.strokeStyle = 'rgba(40,20,50,.85)'; g.lineWidth = 6;
    g.beginPath(); g.roundRect ? g.roundRect(x0, 14, tw, 112, 40) : g.rect(x0, 14, tw, 112);
    g.moveTo(236, 124); g.lineTo(256, 166); g.lineTo(280, 124); g.fill(); g.stroke();
    g.fillRect(232, 110, 52, 20);
  }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (opt.plain) { g.lineWidth = 12; g.strokeStyle = 'rgba(30,12,36,.9)'; g.strokeText(text, 256, 72); }
  g.fillStyle = opt.color || '#2a1630'; g.fillText(text, 256, 72, 460);
  const s = new T.Sprite(new T.SpriteMaterial({map:cTex(c), transparent:true, depthTest:false, depthWrite:false}));
  s.renderOrder = 20; s.scale.set(1.5, 0.52, 1);
  return s;
}
const nz = (x, y, z) => Math.sin(x * 1.7 + y * 2.3 + z * 0.7) * 0.5 + Math.sin(x * 3.1 - y * 1.3 + z * 2.9) * 0.3 + Math.sin(x * 5.3 + y * 4.1 - z * 3.7) * 0.2;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function colorize(g, fn){ const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), c = new T.Color(); for (let i = 0; i < p.count; i++) { fn(c, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i)); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); return g; }
function mergeGeos(list){
  let n = 0; list.forEach(g => { n += g.attributes.position.count; });
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  list.forEach(g => { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; });
  const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(P, 3)); m.setAttribute('normal', new T.BufferAttribute(N, 3)); m.setAttribute('color', new T.BufferAttribute(C, 3)); return m;
}
function pineGeo(){
  const parts = [], gc = new T.Color(), tiers = [[0.38, 0.3, 0.16], [0.31, 0.28, 0.33], [0.24, 0.26, 0.5], [0.16, 0.24, 0.66]];
  tiers.forEach(([r, h, y0], k) => {
    const g = new T.ConeGeometry(r, h, 16, 3, true), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), base = (yy + h / 2) / h, a = Math.atan2(z, x);
      const j = 1 + (Math.sin(a * 7 + k * 2) * 0.1 + Math.sin(a * 13 + k) * 0.05) * (1 - base), droop = (1 - base) * Math.abs(Math.sin(a * 7 + k)) * 0.06;
      p.setXYZ(i, x * j, yy - droop + y0 + h / 2, z * j);
    }
    g.computeVertexNormals(); const ng = g.toNonIndexed();
    colorize(ng, (c, x, y, z, nx, ny) => { const rad = Math.hypot(x, z) / r, inner = 1 - rad, sn = sstep(0.28, 0.75, ny * 0.7 + inner * 0.75 + nz(x * 4, y * 4, z * 4) * 0.2); c.set('#1d4a38').lerp(gc.set('#2d6a4b'), 0.5 + nz(x * 6, y * 3, z * 6) * 0.4).lerp(gc.set('#f4f9ff'), sn * 0.96); c.multiplyScalar(0.72 + 0.28 * Math.min(1, (y - y0) / h + inner * 0.6)); });
    parts.push(ng);
  });
  const tr = new T.CylinderGeometry(0.045, 0.07, 0.3, 8); tr.translate(0, 0.15, 0); const nt = tr.toNonIndexed(); colorize(nt, c => c.set('#4a3020')); parts.push(nt);
  return mergeGeos(parts);
}
function mountainGeo(){
  const g = new T.ConeGeometry(0.85, 1.4, 24, 14, true), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 0.7) / 1.4, a = Math.atan2(z, x);
    const rj = 1 + 0.2 * Math.sin(a * 3 + 1.3) + 0.12 * Math.sin(a * 5 + 0.4) + 0.12 * nz(x * 3, y * 3, z * 3) * (1 - t * 0.5);
    p.setXYZ(i, x * rj, y + 0.1 * Math.sin(a * 9 + 2) * t * (1 - t) * 4, z * rj);
  }
  g.computeVertexNormals(); const gc = new T.Color();
  return colorize(g, (c, x, y, z, nx, ny) => { const t = (y + 0.7) / 1.4, sn = sstep(0.42, 0.62, t + nz(x * 5, y * 5, z * 5) * 0.12 + ny * 0.12); c.set('#5c6684').lerp(gc.set('#8d97b6'), 0.5 + nz(x * 8, y * 8, z * 8) * 0.5).lerp(gc.set('#f6f9ff'), sn); if (t < 0.2) c.lerp(gc.set('#e8f1fa'), 0.35 * (1 - t / 0.2)); });
}
function rockGeo(){
  const g = new T.IcosahedronGeometry(0.17, 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = 1 + 0.3 * nz(x * 9, y * 9, z * 9); p.setXYZ(i, x * f, y * f * 0.75, z * f); }
  g.computeVertexNormals(); const gc = new T.Color();
  return colorize(g, (c, x, y, z, nx, ny) => { c.set('#6f7a8e').lerp(gc.set('#9aa4b8'), 0.5 + nz(x * 20, y * 20, z * 20) * 0.5).lerp(gc.set('#f6f9ff'), sstep(0.45, 0.75, ny)); });
}
const snowBump = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), d = g.createImageData(256, 256); for (let i = 0; i < d.data.length; i += 4) { const v = 120 + Math.random() * 90; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); g.globalAlpha = 0.5; g.filter = 'blur(2px)'; g.drawImage(c, 0, 0); t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(10, 10); return t; }; })();
const dotTex = (() => { let t; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return t = cTex(c); }; })();

/* ---------- the heroes' own traps: colours, props, lay and spring effects ---------- */
const TCOL = {elf:['#7dffb0', '#2f9e6e'], dwarf:['#ffb36b', '#c9b8a8'], mage:['#8fa0ff', '#d5b8ff'], paladin:['#ffce7a', '#ffb52e'], rogue:['#aeb8d0', '#5a6478'], bard:['#ff8ad0', '#ffd166'], druid:['#b6ff6a', '#5d8f22'], rider:['#ff8a2a', '#ffd15a'], cleric:['#8fe8ff', '#ffe9a0'], witch:['#c77dff', '#7dff9a'], gnome:['#ffc46a', '#ff8a3a'], queen:['#bff4ff', '#ffffff'], viking:['#9fd0ff', '#ffffff'], alchemist:['#a6ff5a', '#ff6ad5'], santa:['#ff5a6e', '#6ae89a'], knight:['#e4ecf8', '#ffd166']};
const SAY = {elf:'Arrows! Duck!', dwarf:'Rockslide!', mage:"I'm spinning!", paladin:'Let me out!', rogue:'Hey, my purse!', bard:"I can't stop dancing!", druid:'Roots! Help!', rider:'Hot! Hot! Hot!', cleric:'DOOONG!', witch:'Ribbit!', gnome:'Wheeee!', queen:"I'm fr-freezing!", viking:'Thunder!', alchemist:'What a stink!', santa:"That's no present!", knight:'A toll? Really?'};
const addMat = (c, op, map) => new T.MeshBasicMaterial(Object.assign({color:c, transparent:true, opacity:op, depthWrite:false, blending:T.AdditiveBlending, side:T.DoubleSide}, map ? {map} : {}));
const inkMat = (c, op, map) => { const m = addMat(c, op, map); m.blending = T.NormalBlending; m.color.offsetHSL(0, 0.15, -0.1); return m; }; // colours that still show on bright snow
const cvs = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return new T.CanvasTexture(c); };
const runeTex = () => once('runeT', () => cvs(256, 256, g => {
  g.translate(128, 128); g.strokeStyle = '#fff'; g.shadowColor = '#fff'; g.shadowBlur = 8; const circ = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
  circ(116, 4); circ(92, 2.5); circ(44, 2); g.lineWidth = 2.5; for (let q = 0; q < 2; q++) { g.beginPath(); for (let i = 0; i <= 3; i++) { const a = (i * 2 / 3 + q / 3) * Math.PI; g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 90, Math.sin(a) * 90); } g.stroke(); }
  for (let i = 0; i < 16; i++) { g.save(); g.rotate(i / 16 * Math.PI * 2); g.translate(0, -104); g.beginPath(); g.moveTo(-4, 6); g.lineTo(i % 3 ? 4 : -4, -6); if (i % 2) { g.lineTo(5, 4); } else { g.moveTo(-5, 0); g.lineTo(5, 0); } g.stroke(); g.restore(); }
}));
const beamTex = () => once('beamT', () => cvs(64, 128, g => { const l = g.createLinearGradient(0, 128, 0, 0); l.addColorStop(0, 'rgba(255,255,255,.9)'); l.addColorStop(0.5, 'rgba(255,255,255,.35)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 64, 128); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 64; i += 8) { g.fillStyle = `rgba(0,0,0,${0.15 + (i % 24) / 60})`; g.fillRect(i, 0, 4, 128); } }));
const puffTex = () => once('puffT', () => cvs(128, 128, g => { for (let i = 0; i < 22; i++) { const a = i * 2.4, r = Math.sqrt(i / 22) * 34, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r, R = 26, l = g.createRadialGradient(x, y - 4, 0, x, y, R), s = 255 - (i % 5) * 16; l.addColorStop(0, `rgba(${s},${s},${s},.42)`); l.addColorStop(1, `rgba(${s},${s},${s},0)`); g.fillStyle = l; g.fillRect(0, 0, 128, 128); } }));
const swirlTex = () => once('swirlT', () => { const t = cvs(128, 128, g => { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = -2; i < 6; i++) { g.globalAlpha = 0.35 + (i & 1) * 0.5; g.lineWidth = 6 + (i & 1) * 8; g.beginPath(); g.moveTo(i * 32 - 10, 138); g.lineTo(i * 32 + 54, -10); g.stroke(); } }); t.wrapS = T.RepeatWrapping; t.repeat.x = 4; return t; });
function arrowM(){ const G = new T.Group(); put(G, cyl(0.011, 0.011, 0.46, '#8a5a2b', 6), 0, 0.27, 0); put(G, cone(0.028, 0.09, '#cfd8e8', 6), 0, 0.03, 0, Math.PI); [0, 1].forEach(i => put(G, box(0.075, 0.11, 0.008, '#2f9e6e'), 0, 0.45, 0, 0, i * Math.PI / 2)); return G; }
function rockM(s, k){ const m = new T.Mesh(geo('trapRock', () => { const g = new T.IcosahedronGeometry(0.27, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + Math.sin(x * 19 + y * 7) * 0.13 + Math.sin(z * 23 - y * 11) * 0.11; p.setXYZ(i, x * q * 1.1, y * q * 0.85, z * q); } g.computeVertexNormals(); return g; }), M(['#8d8078', '#7a7078', '#9a8672'][k % 3])); m.scale.setScalar(s); m.rotation.set(k, k * 2, k * 3); m.castShadow = true; return m; }
function bladeM(L, w){ const G = new T.Group(); put(G, box(w, L, 0.018, '#dfe5ec'), 0, L / 2, 0); put(G, box(w * 3.4, 0.035, 0.035, '#d9a64a'), 0, L + 0.015, 0); put(G, cyl(0.017, 0.017, 0.11, '#6b4426', 8), 0, L + 0.08, 0); put(G, sph(0.025, '#d9a64a', 1), 0, L + 0.145, 0); return G; }
function noteM(c){ const G = new T.Group(), o = GLOW(c); put(G, sph(0.05, c, 1, o), -0.05, 0.05, 0).scale.set(1.2, 0.85, 0.7); put(G, sph(0.05, c, 1, o), 0.09, 0.08, 0).scale.set(1.2, 0.85, 0.7); put(G, box(0.014, 0.24, 0.014, c, o), 0.0, 0.17, 0); put(G, box(0.014, 0.24, 0.014, c, o), 0.14, 0.2, 0); put(G, box(0.16, 0.045, 0.016, c, o), 0.07, 0.31, 0, 0, 0, 0.2); return G; }
function bellM(){ const G = new T.Group(), m = once('bellMt', () => GX.fig('#e2b02a', 'gold', {side:T.DoubleSide})); const b = new T.Mesh(geo('bellG', () => new T.LatheGeometry([[0, 0.42], [0.06, 0.42], [0.12, 0.39], [0.155, 0.32], [0.17, 0.2], [0.2, 0.09], [0.26, 0.02], [0.27, 0], [0.24, 0], [0.18, 0.09]].map(q => new T.Vector2(q[0], q[1])), 26)), m); b.castShadow = true; G.add(b); put(G, tor(0.04, 0.012, '#d9a64a'), 0, 0.45, 0); put(G, tor(0.205, 0.012, '#b87a1a'), 0, 0.09, 0, Math.PI / 2); put(G, sph(0.045, '#6b4426', 1), 0, 0.03, 0); return G; }
function gearM(R, c){ const G = new T.Group(); put(G, cyl(R * 0.8, R * 0.8, R * 0.28, c || '#d9a64a', 16), 0, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; put(G, box(R * 0.32, R * 0.34, R * 0.26, c || '#d9a64a'), Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, 0, 0, 0, a - Math.PI / 2); } put(G, cyl(R * 0.25, R * 0.25, R * 0.34, '#5a3a22', 10), 0, 0, 0, Math.PI / 2); return G; }
const iceMat = op => new T.MeshPhongMaterial({color:'#e6faff', transparent:true, opacity:op, shininess:90, specular:'#ffffff', flatShading:true, emissive:'#5fb4d8'});
function iceM(h, m){ const c = new T.Mesh(geo('iceO', () => { const g = new T.OctahedronGeometry(1); g.translate(0, 0.7, 0); return g; }), m || once('iceP', () => iceMat(0.85))); c.scale.set(h * 0.2, h * 0.6, h * 0.2); return c; }
function hammerM(){ const G = new T.Group(); put(G, box(0.2, 0.15, 0.32, '#9aa3b0'), 0, 0.075, 0); [-1, 1].forEach(s => put(G, box(0.215, 0.165, 0.035, '#d9a64a'), 0, 0.075, s * 0.12)); put(G, cyl(0.024, 0.024, 0.4, '#6b4426', 8), 0, 0.34, 0); put(G, sph(0.03, '#d9a64a', 1), 0, 0.55, 0); return G; }
function flaskM(){ const G = new T.Group(); put(G, sph(0.12, '#7dff3a', 2, {emissive:'#4ac81a', emissiveIntensity:1, transparent:true, opacity:0.85}), 0, 0.12, 0); put(G, cyl(0.04, 0.05, 0.14, '#d5f0ff', 10, {transparent:true, opacity:0.7}), 0, 0.27, 0); put(G, cyl(0.045, 0.04, 0.05, '#8a5a2b', 8), 0, 0.36, 0); return G; }
function giftM(s){ const G = new T.Group(), B = put(G, box(0.3, 0.24, 0.3, '#d8232f'), 0, 0.12, 0); put(G, box(0.05, 0.245, 0.306, '#ffd166'), 0, 0.12, 0); put(G, box(0.306, 0.245, 0.05, '#ffd166'), 0, 0.12, 0); const L = new T.Group(); L.position.set(0, 0.24, -0.16); G.add(L); put(L, box(0.33, 0.06, 0.33, '#b81a26'), 0, 0.03, 0.16); put(L, box(0.052, 0.065, 0.335, '#ffd166'), 0, 0.03, 0.16); [-1, 1].forEach(q => put(L, tor(0.05, 0.016, '#ffd166'), q * 0.05, 0.1, 0.16, 0, 0, q * 0.6)); G.lid = L; G.scale.setScalar(s || 1); return G; }
function shieldM(){ const G = new T.Group(), sh = k => geo('shG' + k, () => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.2 * k, 0.12, 0.17 * k, 0.4); s.lineTo(-0.17 * k, 0.4); s.quadraticCurveTo(-0.2 * k, 0.12, 0, 0); return new T.ExtrudeGeometry(s, {depth:0.03, bevelEnabled:true, bevelSize:0.012, bevelThickness:0.01, bevelSegments:2}); }); put(G, mesh(sh(1), '#9aa3b0'), 0, 0, 0); put(G, box(0.045, 0.32, 0.07, '#d8232f'), 0, 0.23, 0.015); put(G, box(0.24, 0.045, 0.07, '#d8232f'), 0, 0.27, 0.015); return G; }
function cauldronM(){ const G = new T.Group(); put(G, sph(0.16, '#2a2433', 2), 0, 0.15, 0).scale.set(1, 0.85, 1); put(G, tor(0.14, 0.022, '#3a3346'), 0, 0.25, 0, Math.PI / 2); put(G, cyl(0.125, 0.125, 0.01, '#8dff5a', 16, GLOW('#5ad82a')), 0, 0.255, 0); [[0.05, 0.02], [-0.04, 0.05], [0, -0.06]].forEach(([x, z], i) => put(G, sph(0.03 - i * 0.005, '#b6ff8a', 1, GLOW('#7dff3a')), x, 0.28 + i * 0.02, z)); return G; }
function flameM(){ const G = new T.Group(); [[0, 0, 0.36, '#ff5a1a'], [0.09, 0.05, 0.24, '#ff8a2a'], [-0.08, 0.04, 0.22, '#ffb03a'], [0, 0.02, 0.22, '#fff0a0']].forEach(([x, z, h, c], i) => put(G, cone(h * 0.28, h, c, 8, GLOW(c)), x, h / 2, z + (i === 3 ? 0.07 : 0))); return G; }
const rootGeo = i => geo('root' + i, () => { const pts = []; for (let k = 0; k <= 12; k++) { const q = k / 12, a = i * 1.257 + q * 4.6, r = 0.62 - q * 0.36 + Math.sin(q * 9 + i) * 0.03; pts.push(new T.Vector3(Math.cos(a) * r, q * q * 0.95 + (k ? 0.02 : -0.1), Math.sin(a) * r)); } const g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 36, 0.05, 6), p = g.attributes.position, ro = 7; for (let k = 0; k <= 36; k++) { const f = 1 - k / 38, c = new T.Vector3(); for (let j = 0; j < 6; j++) c.add(new T.Vector3().fromBufferAttribute(p, k * ro + j)); c.multiplyScalar(1 / 6); for (let j = 0; j < ro; j++) { const v = new T.Vector3().fromBufferAttribute(p, k * ro + j).sub(c).multiplyScalar(f).add(c); p.setXYZ(k * ro + j, v.x, v.y, v.z); } } return g; });
function trapProp(type){
  const G = new T.Group(), add = (o, x, y, z, rx, ry, rz) => put(G, o, x, y, z, rx, ry, rz);
  switch (type) {
    case 'elf': add(arrowM(), 0, 0, 0, 0.25, 0, 0.15); add(arrowM(), 0.09, 0, 0.05, -0.2, 1, -0.25); break;
    case 'dwarf': add(rockM(0.5, 1), -0.09, 0.06, 0.03); add(rockM(0.42, 2), 0.1, 0.05, 0); add(rockM(0.42, 3), 0.01, 0.17, 0.02); break;
    case 'mage': add(sph(0.09, '#8fa0ff', 2, GLOW('#4d5bff')), 0, 0.2, 0); add(tor(0.16, 0.012, '#d5b8ff', Math.PI * 2, GLOW('#a07aff')), 0, 0.2, 0, 1.1); add(tor(0.13, 0.01, '#d5b8ff', Math.PI * 2, GLOW('#a07aff')), 0, 0.2, 0, 0.4, 1); break;
    case 'paladin': add(bladeM(0.34, 0.05), 0, -0.04, 0); break;
    case 'rogue': add(bladeM(0.2, 0.04), -0.05, -0.02, 0, 0, 0, 0.35); add(bladeM(0.2, 0.04), 0.05, -0.02, 0.02, 0, 0, -0.35); break;
    case 'bard': add(noteM('#ff8ad0'), -0.04, 0.05, 0); break;
    case 'druid': [0, 1, 2, 3].forEach(i => { const a = i * 1.57; add(cone(0.035, 0.34, '#6b4a26', 7), Math.cos(a) * 0.1, 0.14, Math.sin(a) * 0.1, Math.sin(a) * -0.5, 0, Math.cos(a) * 0.5); }); add(sph(0.05, '#8fd84a', 1), 0, 0.3, 0).scale.set(1, 0.4, 1.8); break;
    case 'rider': G.add(flameM()); break;
    case 'cleric': add(bellM(), 0, 0.02, 0).scale.setScalar(0.72); break;
    case 'witch': G.add(cauldronM()); break;
    case 'gnome': add(gearM(0.14), -0.05, 0.17, 0); add(gearM(0.09, '#c9d0da'), 0.13, 0.1, 0.02); break;
    case 'queen': [[0, 0, 0.5, 0], [0.09, 0.03, 0.34, -0.4], [-0.09, 0.02, 0.36, 0.4], [0, 0.09, 0.26, 0]].forEach(([x, z, h, r]) => add(iceM(h), x, 0, z, z * 4, 0, r)); break;
    case 'viking': add(hammerM(), 0, 0, 0, 0, 0, 0.12).scale.setScalar(0.8); break;
    case 'alchemist': G.add(flaskM()); break;
    case 'santa': G.add(giftM(0.95)); break;
    default: add(shieldM(), 0, 0.02, 0);
  }
  return G;
}
const rnd1 = n => (Math.random() - 0.5) * 2 * n;
/* landing of a freshly laid trap: W world, p square, C colours */
const LAY = {
  elf(W, p){ for (let i = 0; i < 6; i++) { const a = arrowM(), q = {x:p.x + Math.cos(i * 1.05) * 0.42, z:p.z + Math.sin(i * 1.05) * 0.42, y:0.14}; W.later(i * 0.07, () => W.drop(a, q, 2.6, 0.2, 0.9, () => W.spray(q, ['#7dffb0'], 4, 0.4, 0.8))); } },
  dwarf(W, p){ W.shake = 0.5; W.smoke(p, '#b8a898', 9, {r:0.8, up:0.3}); for (let i = 0; i < 5; i++) { const q = {x:p.x + Math.cos(i * 1.26) * 0.36, z:p.z + Math.sin(i * 1.26) * 0.36, y:0.18}; W.drop(rockM(0.55, i), q, 1.8, 0.25 + i * 0.05, 1.1); } },
  mage(W, p, C){ W.anim(1.4, (k, l) => { for (let i = 0; i < 3; i++) { const a = l * 9 + i * 2.1, r = 0.75 * (1 - k); W.spark(p.x + Math.cos(a) * r, 0.2 + k * 0.7, p.z + Math.sin(a) * r, 0, 0.1, 0, 0.7, C[i % 2], 0); } }); W.beam(p, C[0], 0.3, 1.4, 1.4); },
  paladin(W, p, C){ W.beam(p, C[0], 0.42, 3.6, 1.8); const s = bladeM(0.8, 0.1); W.drop(s, p, 2.6, 0.3, 1.1, () => { W.shock(p, C[0], 1.5, 0.7); W.spray(p, C, 24, 1.3, 1.6); }); },
  rogue(W, p){ W.smoke(p, '#4a5060', 14, {r:0.7, up:0.6, size:0.6}); W.smoke(p, '#8a93a8', 6, {r:0.4, up:0.9}); for (let i = 0; i < 3; i++) { const q = {x:p.x + (i - 1) * 0.28, z:p.z + (i % 2) * 0.2, y:0.12}; W.later(i * 0.12, () => W.drop(bladeM(0.24, 0.045), q, 2, 0.16, 0.9)); } },
  bard(W, p, C){ ['#ff8ad0', '#ffd166', '#7df3ff', '#a6ff7a'].forEach((c, i) => { const n = noteM(c); W.temp(n, 1.8, (k, l) => { const a = l * 4 + i * 1.57, r = 0.6 * (1 - k * 0.7); n.position.set(p.x + Math.cos(a) * r, 1.5 - k * 1.3, p.z + Math.sin(a) * r); n.rotation.y = l * 3; n.scale.setScalar(Math.min(1, (1 - k) * 4 + 0.01)); }); }); W.later(0.4, () => W.shock(p, C[1], 1.1, 0.7)); },
  druid(W, p, C){ const m = once('rootMt', () => GX.fig('#5a3d20', 'wood')); for (let i = 0; i < 5; i++) { const g = rootGeo(i).clone(), n = g.index.count, r = new T.Mesh(g, m); r.position.set(p.x, 0.12, p.z); W.temp(r, 1.9, k => { g.setDrawRange(0, Math.floor(n * Math.min(1, Math.sin(k * Math.PI) * 1.25) / 3) * 3); }, g); } W.spray(p, ['#8fd84a', '#5d8f22', '#d8ff9a'], 24, 0.7, 1.6, 1.5, 1.4); },
  rider(W, p, C){ W.shock(p, '#ff6a1a', 1.4, 0.7); W.anim(1.4, k => { for (let i = 0; i < 5; i++) { const a = Math.random() * 6.28, r = 0.55 - k * 0.2; W.spark(p.x + Math.cos(a) * r, 0.18, p.z + Math.sin(a) * r, 0, 0.9 + Math.random() * 0.9, 0, 0.6, ['#fff1a0', '#ffb830', '#ff6a1a', '#ff3b12'][i % 4], -0.3); } }); W.smoke(p, '#5a4a46', 5, {up:1.1, op:0.5}); },
  cleric(W, p, C){ const b = bellM(); b.scale.setScalar(1.7); W.temp(b, 1.8, (k, l) => { b.position.set(p.x, 0.95 - k * 0.3, p.z); b.rotation.z = Math.sin(l * 9) * 0.45 * (1 - k); b.scale.setScalar(1.7 * Math.min(1, (1 - k) * 4 + 0.01)); }); [0, 0.35, 0.7].forEach((d, i) => W.later(d, () => W.shock(p, C[i % 2], 1.3, 0.8, 0.9 - i * 0.2))); W.beam(p, C[0], 0.4, 2.4, 1.6); },
  witch(W, p, C){ W.smoke(p, '#6a2fa0', 10, {r:0.6, up:0.9}); W.smoke(p, '#4ac86a', 5, {r:0.4, up:1.2, op:0.6}); bats(W, p, 6, 1.9); W.beam(p, C[1], 0.25, 1.3, 1.5); },
  gnome(W, p){ [['#d9a64a', 0.3], ['#c9d0da', 0.2], ['#b87a1a', 0.24]].forEach(([c, R], i) => { const g = gearM(R, c); W.temp(g, 1.8, (k, l) => { g.position.set(p.x + (i - 1) * 0.36, 0.2 + Math.sin(Math.min(1, k * 1.6) * Math.PI) * 0.75, p.z + (i % 2) * 0.12); g.rotation.z = l * (i % 2 ? -7 : 7); g.scale.setScalar(Math.max(0.01, Math.min(1, (1 - k) * 3))); }); }); W.spray(p, ['#ffd166', '#ffffff', '#ff8a3a'], 24, 1.2, 1.8); },
  queen(W, p, C){ const m = iceMat(0.9); for (let i = 0; i < 9; i++) { const a = i * 0.7, r = i ? 0.42 : 0, h = i ? 0.55 + (i % 3) * 0.15 : 1.05, c = iceM(h, m); c.position.set(p.x + Math.cos(a) * r, 0.1, p.z + Math.sin(a) * r); c.rotation.set(Math.sin(a) * 0.4 * (r ? 1 : 0), a, -Math.cos(a) * 0.4 * (r ? 1 : 0)); const s = c.scale.clone(); W.temp(c, 1.8, (k, l) => { const q = Math.min(1, Math.max(0, l - i * 0.03) * 7) * Math.min(1, (1 - k) * 4); c.scale.copy(s).multiplyScalar(Math.max(0.01, q)); }); } W.later(1.9, () => m.dispose()); W.spray(p, C, 30, 1, 1.3, 0.8, 1.6); W.shock(p, '#dffaff', 1.4, 0.9); },
  viking(W, p, C){ W.bolt(p, '#6ab0ff', 5); W.shake = 0.7; W.shock(p, C[0], 1.8, 0.7); W.spray(p, C, 30, 1.8, 2, 4); const h = hammerM(); h.scale.setScalar(2); W.drop(h, p, 2.8, 0.14, 1.1, () => W.later(0.2, () => W.bolt(p, '#6ab0ff', 5))); },
  alchemist(W, p, C){ W.smoke(p, '#7ad83a', 9, {r:0.6, up:0.8}); W.smoke(p, '#e05ab8', 5, {r:0.5, up:1.1, op:0.65}); bubbles(W, p, 14); W.spray(p, C, 26, 1.1, 2); },
  santa(W, p, C){ const g = giftM(2); W.drop(g, p, 2.8, 0.35, 1.2, () => { W.spray(p, ['#ff5a6e', '#6ae89a', '#ffd166', '#ffffff'], 34, 1.4, 2.2); W.shock(p, '#ffd166', 1.4, 0.7); }, l => { g.scale.set(2 * (1 + Math.sin(l * 16) * 0.12 * Math.exp(-l * 4)), 2 * (1 - Math.sin(l * 16) * 0.2 * Math.exp(-l * 4)), 2); }); },
  knight(W, p, C){ const g = gate(); g.scale.setScalar(0.8); W.drop(g, p, 2.4, 0.22, 1.2, () => { W.shake = 0.5; W.shock(p, C[0], 1.5, 0.6); W.spray(p, C, 26, 1.5, 1.5, 4); W.smoke(p, '#c8d0dc', 6, {r:0.7, up:0.2}); }); }
};
function bats(W, p, n, dur){ const m = once('batM', () => new T.MeshBasicMaterial({color:'#1a1024', side:T.DoubleSide})), wg = geo('batW', () => { const s = new T.Shape(); s.moveTo(0, 0.03); s.lineTo(0.17, 0.09); s.lineTo(0.15, -0.02); s.lineTo(0.09, 0.0); s.lineTo(0.05, -0.05); s.lineTo(0, -0.03); return new T.ShapeGeometry(s); }); for (let i = 0; i < n; i++) { const B = new T.Group(), L = new T.Mesh(wg, m), R = new T.Mesh(wg, m); R.scale.x = -1; B.add(L, R); W.temp(B, dur, (k, l) => { const a = l * 4.5 + i * 6.28 / n, r = 0.3 + k * 1.1; B.position.set(p.x + Math.cos(a) * r, 0.4 + k * 1.5 + Math.sin(l * 6 + i) * 0.12, p.z + Math.sin(a) * r); B.rotation.y = -a; L.rotation.y = Math.sin(l * 26 + i) * 0.9; R.rotation.y = -L.rotation.y; B.scale.setScalar(1.3 * Math.min(1, k * 8, (1 - k) * 5) + 0.01); }); } }
function bubbles(W, p, n){ const m = M('#c8ff8a', {emissive:'#4ac81a', emissiveIntensity:0.7, transparent:true, opacity:0.55}); for (let i = 0; i < n; i++) { const b = new T.Mesh(geo('bub', () => new T.IcosahedronGeometry(0.07, 2)), m), x = rnd1(0.45), z = rnd1(0.45), d = Math.random() * 0.6, s = 0.5 + Math.random(); W.temp(b, 1.9, (k, l) => { const q = Math.max(0, l - d); b.position.set(p.x + x + Math.sin(l * 5 + i) * 0.05, 0.15 + q * 0.95, p.z + z); b.scale.setScalar(s * Math.min(1, q * 5) * (k > 0.93 ? 1.4 : 1) + 0.01); }); } }
function gate(){ const G = new T.Group(); for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.17; put(G, box(0.05, 1.25, 0.05, '#7d858f'), x, 0.72, 0); put(G, cone(0.04, 0.12, '#c9d0da', 4), x, 0.06, 0, Math.PI); } [0.35, 0.75, 1.15].forEach(y => put(G, box(1.14, 0.055, 0.06, '#6b737e'), 0, y, 0)); put(G, box(1.26, 0.13, 0.12, '#5a3a22'), 0, 1.4, 0); return G; }
/* what holds a hero who misses a turn */
const HELD = {
  paladin(G){ const m = inkMat('#ffc65a', 0.95), b = inkMat('#ffc86a', 0.35, beamTex()), bars = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283; bars.push(put(G, new T.Mesh(geo('ltBar', () => { const g = new T.CylinderGeometry(0.016, 0.016, 1.45, 6); g.translate(0, 0.725, 0); return g; }), m), Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4)); } const rs = [0.03, 0.72, 1.45].map(y => put(G, new T.Mesh(geo('ltRing', () => new T.TorusGeometry(0.4, 0.02, 6, 32)), m), 0, y, 0, Math.PI / 2)), c = put(G, new T.Mesh(geo('unitC', () => { const g = new T.CylinderGeometry(1, 1, 1, 24, 1, true); g.translate(0, 0.5, 0); return g; }), b), 0, 0, 0); c.scale.set(0.38, 1.4, 0.38); return {em:'look', mats:[m, b], tick(k, tt){ bars.forEach(x => { x.scale.y = Math.max(0.01, k); }); rs[1].position.y = 0.72 * k; rs[2].position.y = 1.45 * k; G.rotation.y = tt * 0.3; m.opacity = 0.75 + Math.sin(tt * 5) * 0.2; }}; },
  druid(G){ const m = once('rootMt', () => GX.fig('#5a3d20', 'wood')), gs = []; for (let i = 0; i < 5; i++) { const g = rootGeo(i).clone(); gs.push(g); G.add(Object.assign(new T.Mesh(g, m), {castShadow:true})); } for (let i = 0; i < 7; i++) put(G, sph(0.05, i % 2 ? '#8fd84a' : '#5d9f2a', 1), Math.cos(i * 1.9) * 0.36, 0.2 + i * 0.09, Math.sin(i * 1.9) * 0.36, 0, i, 0.4).scale.set(1, 0.35, 1.7); const lv = G.children.slice(5); return {em:'sad', mats:gs, tick(k){ gs.forEach(g => g.setDrawRange(0, Math.floor(g.index.count * k / 3) * 3)); lv.forEach((l, i) => { l.visible = k > 0.3 + i * 0.08; }); }}; },
  queen(G){ const m = iceMat(0.42), m2 = iceMat(0.8), b = put(G, new T.Mesh(geo('iceB', () => { const g = new T.IcosahedronGeometry(0.5, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + Math.sin(x * 17 + z * 11) * 0.06; p.setXYZ(i, x * 0.86 * q, Math.max(-0.42, y * 1.45) + 0.55, z * 0.86 * q); } g.computeVertexNormals(); return g; }), m), 0, 0, 0), cs = []; for (let i = 0; i < 7; i++) { const a = i * 0.9, c = iceM(0.5 + (i % 3) * 0.14, m2); put(G, c, Math.cos(a) * 0.4, -0.03, Math.sin(a) * 0.4, Math.sin(a) * 0.45, a, -Math.cos(a) * 0.45); cs.push([c, c.scale.clone()]); } return {em:'shiver', mats:[m, m2], tick(k, tt){ b.scale.setScalar(Math.max(0.01, k)); cs.forEach(([c, s]) => c.scale.copy(s).multiplyScalar(Math.max(0.01, k))); m.opacity = 0.42 + Math.sin(tt * 2) * 0.05; }}; },
  cleric(G){ const b = bellM(); b.scale.setScalar(2.1); G.add(b); return {em:'shiver', tick(k, tt){ b.position.y = 0.42; b.rotation.z = Math.sin(tt * 5) * 0.09; b.rotation.x = Math.cos(tt * 4) * 0.05; }}; },
  bard(G){ const N = ['#ff8ad0', '#ffd166', '#7df3ff', '#a6ff7a', '#c9a0ff'].map(c => { const n = noteM(c); G.add(n); return n; }), m = inkMat('#ff8ad0', 0.9, runeTex()), d = put(G, new T.Mesh(geo('unitP', () => new T.PlaneGeometry(1, 1)), m), 0, 0.03, 0, -Math.PI / 2); d.scale.setScalar(1.2); return {em:'dance', mats:[m], tick(k, tt){ N.forEach((n, i) => { const a = tt * 1.8 + i * 1.257; n.position.set(Math.cos(a) * 0.5, 0.45 + Math.sin(tt * 3 + i * 2) * 0.3, Math.sin(a) * 0.5); n.scale.setScalar(k * 1.15 + 0.01); n.rotation.y = tt * 2; }); d.rotation.z = tt; m.color.setHSL((tt * 0.25) % 1, 0.9, 0.7); }}; }
};
/* someone fell for it. k: when the hero is thrown or robbed, d: when it is over (seconds) */
const SPRING = {
  elf:{k:1.35, d:3, f(W, {p, C, t, knock}){ emote(t.fig, 'shiver', 1.6); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.22 + (i % 4) * 0.15, q = {x:p.x + Math.cos(a) * r, z:p.z + Math.sin(a) * r, y:0.1}; W.later(0.08 + i * 0.075, () => { const m = arrowM(); m.rotation.set(rnd1(0.2), a, rnd1(0.2)); W.drop(m, q, 3.4, 0.22, 1.5, () => W.spray(q, C, 5, 0.6, 1.1)); }); } W.lightAt(p, C[0], 2, 1.5); W.later(1.35, () => { W.shock(p, C[0], 1.3, 0.6); knock(0.8); }); }},
  dwarf:{k:1.0, d:3, f(W, {p, t, knock}){ W.shake = 1; for (let i = 0; i < 9; i++) { const a = i * 2.2, r = 0.25 + (i % 3) * 0.2, q = {x:p.x + Math.cos(a) * r, z:p.z + Math.sin(a) * r, y:0.2}, m = rockM(0.6 + (i % 3) * 0.28, i); W.later(i * 0.1, () => W.drop(m, q, 3.6, 0.32, 1.3, () => { W.shake = Math.max(W.shake || 0, 0.7); W.smoke(q, '#b8a898', 3, {r:0.4, up:0.25, dur:1.2}); W.spray(q, ['#ffcf9a', '#d8c8b8'], 5, 1, 1.4, 5); }, l => { m.rotation.x += 0.02 / (l + 0.2); })); } emote(t.fig, 'shiver', 1.4); W.later(1.0, () => { W.smoke(p, '#a89888', 9, {r:0.9, up:0.5}); knock(0.9); }); }},
  mage:{k:1.35, d:3.4, f(W, {p, C, t, knock}){ const mat = inkMat(C[0], 0, swirlTex().clone()); mat.map.needsUpdate = true; const f = new T.Mesh(geo('funnel', () => { const g = new T.CylinderGeometry(0.85, 0.12, 1.7, 32, 1, true); g.translate(0, 0.85, 0); return g; }), mat), s0 = t.fig.s, B = t.fig.body; f.position.set(p.x, 0.12, p.z); W.lightAt(p, C[0], 2.6, 2); W.temp(f, 1.9, (k, l, dt) => { mat.map.offset.x -= dt * 2.2; f.rotation.y = l * 5; mat.opacity = 0.9 * Math.min(1, l * 4) * Math.min(1, (1 - k) * 4); for (let i = 0; i < 2; i++) { const a = l * 11 + i * 3.14, y = Math.random(); W.spark(p.x + Math.cos(a) * (0.15 + y * 0.75), 0.15 + y * 1.6, p.z + Math.sin(a) * (0.15 + y * 0.75), 0, -0.6, 0, 0.6, C[i], 0); } }, mat); W.anim(1.3, k => { t.fig.root.rotation.y += 0.45 * k; B.scale.setScalar(s0 * Math.max(0.03, 1 - k * k)); }, () => { W.shock(p, C[1], 1.4, 0.6); t.nospin = 1; knock(0.35); W.later(1.15, () => { const q = t.fig.root.position; W.beam(q, C[0], 0.4, 2, 1); W.spray(q, C, 30, 1.1, 1.8, 1); W.anim(0.4, k => B.scale.setScalar(s0 * Math.max(0.03, k * (1.3 - 0.3 * k))), () => B.scale.setScalar(s0)); }); }); }},
  paladin:{k:1.2, d:2.8, f(W, {p, C, t, uid}){ W.beam(p, C[0], 0.6, 5, 2); W.lightAt(p, C[0], 3, 1.8); W.flash = 0.8; [0, 0.25, 0.5].forEach(d => W.later(d, () => W.shock(p, C[1], 1.5, 0.8))); W.later(0.35, () => { W.hold(uid, 'paladin'); W.spray(p, C, 30, 0.8, 2.4, 1, 1.4); emote(t.fig, 'look', 2); }); }},
  rogue:{k:1.3, d:3, f(W, {p, t}){ W.smoke(p, '#3a404e', 18, {r:0.8, up:0.9, dur:2.2, size:0.7}); W.smoke(p, '#7a8398', 8, {r:0.6, up:1.2, dur:2}); emote(t.fig, 'look', 1.4); for (let i = 0; i < 4; i++) W.later(0.35 + i * 0.2, () => { const m = addMat('#ffffff', 1), s = new T.Mesh(geo('slash', () => new T.RingGeometry(0.62, 0.7, 24, 1, 0, 1.9)), m); s.position.set(p.x, 0.75 + rnd1(0.2), p.z); s.lookAt(W.cam.position); s.rotateZ(i * 1.9); W.temp(s, 0.24, k => { m.opacity = 1 - k; s.rotateZ(0.2); }, m); }); W.later(1.3, () => emote(t.fig, 'sad', 1.6)); }},
  bard:{k:1.2, d:3, f(W, {p, C, t, uid}){ W.hold(uid, 'bard'); emote(t.fig, 'dance', 6); ['#ff8ad0', '#7df3ff', '#ffd166', '#a6ff7a'].forEach((c, i) => W.later(i * 0.35, () => { W.shock(p, c, 1.5, 0.8); W.lightAt(p, c, 2.2, 0.6); W.spray(p, [c, '#ffffff'], 14, 1, 2.2, 2, 1.2, 0.8); })); }},
  druid:{k:1.2, d:3, f(W, {p, C, t, uid}){ W.shake = 0.4; W.smoke(p, '#7a6248', 7, {r:0.7, up:0.2}); W.hold(uid, 'druid'); emote(t.fig, 'shiver', 1.6); W.anim(1.6, () => { if (Math.random() < 0.6) { const a = Math.random() * 6.28; W.spark(p.x + Math.cos(a) * 0.45, 0.2, p.z + Math.sin(a) * 0.45, 0, 0.9, 0, 1.2, ['#b6ff6a', '#5d9f2a', '#e8ffb0'][W.cn % 3], 0.2); } }); }},
  rider:{k:1.7, d:3.4, f(W, {p, C, t, knock}){
    if (!W.dr) { W.dr = W.makeDragon(); W.dr.D.scale.setScalar(0.7); } W.dragonFly = null; W.trDragon = true; W.nextDragon = Math.max(W.nextDragon, 15); const d = W.dr, D = d.D, cx = W.cam.position.x - p.x, cz = W.cam.position.z - p.z, l0 = Math.hypot(cx, cz) || 1, sx = cz / l0, sz = -cx / l0; W.scene.add(D); W.cfg.onDragon && W.cfg.onDragon();
    W.anim(3, (k, l) => { const inn = Math.min(1, l / 0.55), out = Math.max(0, (l - 2) / 1), e = 1 - (1 - inn) * (1 - inn), R = 6 - e * 4.35 + out * out * 7, y = 3.4 - e * 1.7 + out * out * 3; D.position.set(p.x + sx * R - cx / l0 * 0.5, y + Math.sin(l * 6) * 0.05, p.z + sz * R - cz / l0 * 0.5); D.rotation.set(out ? -0.4 : 0.45, Math.atan2(p.x - D.position.x, p.z - D.position.z) + (out ? 2.4 * Math.min(1, out * 3) : 0), 0);
      d.wings.forEach((q, i) => { q.rotation.z = (i ? 1 : -1) * Math.sin(l * 11) * 0.7; }); d.head.rotation.x = 0.2;
      if (l > 0.55 && l < 1.75) { const m = d.head.localToWorld(new T.Vector3(0, -0.05, 0.42)), dx = p.x - m.x, dy = 0.4 - m.y, dz = p.z - m.z; for (let j = 0; j < 14; j++) { const s = 1.6 + Math.random() * 0.8; W.spark(m.x, m.y, m.z, dx * s + rnd1(0.35), dy * s + rnd1(0.3), dz * s + rnd1(0.35), 0.5 + Math.random() * 0.4, ['#fff1a0', '#ffb830', '#ff6a1a', '#ff3b12'][j % 4], -0.4); } for (let j = 0; j < 3; j++) { const a = Math.random() * 6.28; W.spark(p.x + Math.cos(a) * 0.4, 0.2, p.z + Math.sin(a) * 0.4, 0, 1.2, 0, 0.7, '#ff7a22', -0.4); } } }, () => { W.scene.remove(D); W.trDragon = false; });
    W.later(0.6, () => { W.lightAt(p, '#ff7a22', 3.4, 1.6); emote(t.fig, 'shiver', 1.2); }); W.later(1.7, () => { W.shock(p, '#ff6a1a', 1.8, 0.7); W.smoke(p, '#4a403c', 8, {r:0.6, up:1.2}); W.shake = 0.6; knock(1.3); }); }},
  cleric:{k:1.1, d:2.9, f(W, {p, C, t, uid}){ const b = bellM(); b.scale.setScalar(2.1); const q = {x:p.x, y:0.55, z:p.z}; W.beam(p, C[0], 0.55, 4.5, 1.6); W.temp(b, 0.42, k => { b.position.set(p.x, 0.55 + 3.6 * (1 - k * k), p.z); }); W.later(0.42, () => { W.hold(uid, 'cleric'); W.shake = 0.9; W.smoke(p, '#e8eef6', 6, {r:0.8, up:0.2}); [0, 0.3, 0.6, 0.9].forEach((d, i) => W.later(d, () => { W.shock(p, C[i % 2], 1.9, 0.9, 0.35 + i * 0.2); W.shake = Math.max(W.shake || 0, 0.35); })); W.spray(p, C, 24, 1.4, 1.6); emote(t.fig, 'shiver', 2); }); }},
  witch:{k:1.2, d:3.6, f(W, {p, C, t, knock}){ W.smoke(p, '#6a2fa0', 14, {r:0.7, up:0.9, size:0.65}); bats(W, p, 9, 2.4); W.lightAt(p, '#b04cff', 2.6, 1.8); W.later(0.55, () => { const td = toadM(); t.fig.root.add(td); t.fig.body.visible = false; W.shock(p, C[1], 1.2, 0.6); W.smoke(p, '#4ac86a', 6, {r:0.4, up:0.8, op:0.65}); W.anim(3, (k, l) => { td.position.y = t.mv ? Math.sin(t.mv.k * Math.PI) * 0.32 : Math.max(0, Math.sin(l * 7)) * 0.07; td.children[0].scale.y = 0.75 + Math.sin(l * 9) * 0.06; }, () => { t.fig.root.remove(td); t.fig.body.visible = true; const q = t.fig.root.position; W.poof(q, C); W.smoke(q, '#8a4fc0', 6, {r:0.4, up:0.7, dur:1.1}); }); }); W.later(1.3, () => knock(0)); }},
  gnome:{k:0.75, d:2.9, f(W, {p, C, t, knock}){ const G = new T.Group(), pl = put(G, cyl(0.36, 0.36, 0.06, '#8a5531', 20), 0, 0.05, 0), sp = put(G, new T.Mesh(geo('spring', () => { const v = []; for (let i = 0; i <= 80; i++) { const a = i / 80 * 6.283 * 6; v.push(new T.Vector3(Math.cos(a) * 0.2, i / 80, Math.sin(a) * 0.2)); } return new T.TubeGeometry(new T.CatmullRomCurve3(v), 150, 0.026, 6); }), M('#c9d0da')), 0, 0, 0); G.position.set(p.x, 0.12, p.z); emote(t.fig, 'look', 0.7); [-1, 1].forEach((s, i) => { const g = gearM(0.24, i ? '#c9d0da' : '#d9a64a'); put(G, g, s * 0.55, 0.25, 0.1); }); W.temp(G, 2.4, (k, l) => { const q = l < 0.7 ? 0.12 - Math.min(0.06, l * 0.1) : 0.12 + 0.75 * Math.min(1, (l - 0.7) * 14) * (1 + Math.sin((l - 0.7) * 30) * 0.3 * Math.exp(-(l - 0.7) * 5)); sp.scale.set(1, q, 1); pl.position.y = q + 0.02; G.children[2].rotation.z = l * 9; G.children[3].rotation.z = -l * 9; const e = Math.min(1, l * 6, (1 - k) * 6); G.scale.setScalar(Math.max(0.01, e)); }); W.later(0.75, () => { W.spray(p, ['#ffd166', '#ffffff', '#ff8a3a'], 34, 1.6, 2.6, 4); W.shock(p, C[0], 1.4, 0.5); W.shake = 0.5; for (let i = 0; i < 5; i++) { const g = gearM(0.09, i % 2 ? '#c9d0da' : '#d9a64a'), vx = rnd1(1.6), vz = rnd1(1.6); W.temp(g, 1.2, (k, l) => { g.position.set(p.x + vx * l, Math.max(0.2, 0.4 + 3.4 * l - 4.5 * l * l), p.z + vz * l); g.rotation.set(l * 8, l * 6, 0); }); } knock(2.6); }); }},
  queen:{k:1.2, d:2.9, f(W, {p, C, t, uid}){ W.shock(p, '#dffaff', 1.8, 1); W.lightAt(p, '#8fe0ff', 2.6, 1.8); W.smoke(p, '#dff4ff', 10, {r:1, up:0.3, dur:2.2}); W.spray(p, C, 40, 1.4, 1.8, 0.8, 1.6); emote(t.fig, 'shiver', 3); W.later(0.3, () => { W.hold(uid, 'queen'); W.flash = 0.7; }); W.anim(2, () => { W.spark(p.x + rnd1(0.7), 1.7, p.z + rnd1(0.7), rnd1(0.2), -0.5, rnd1(0.2), 1.5, '#ffffff', 0.2); }); }},
  viking:{k:1.15, d:3.1, f(W, {p, C, t, knock}){ W.smoke({x:p.x, y:2.5, z:p.z}, '#4a5268', 10, {r:0.8, up:0.1, dur:2, size:0.9}); emote(t.fig, 'shiver', 1); [0.25, 0.5, 0.75].forEach(d => W.later(d, () => { W.bolt({x:p.x + rnd1(0.5), z:p.z + rnd1(0.4)}, '#6ab0ff', 3); W.lightAt(p, '#9fd0ff', 3.4, 0.4); })); const h = hammerM(); h.scale.setScalar(3); W.later(0.85, () => W.drop(h, {x:p.x + 0.05, y:0.14, z:p.z - 0.35}, 3.6, 0.28, 1.2, () => { W.bolt(p, '#9fd0ff', 3.2); W.shake = 1.2; [0, 0.12, 0.24].forEach((d, i) => W.later(d, () => W.shock(p, C[i % 2], 2.4, 0.8))); W.spray(p, C, 40, 2.4, 2.4, 5); W.smoke(p, '#c8d4e4', 7, {r:1.1, up:0.2}); knock(1.5); })); }},
  alchemist:{k:1.1, d:3.2, f(W, {p, C, t, knock}){ const b = flaskM(); W.drop(b, p, 2.6, 0.4, 0.05); bubbles(W, p, 16); W.later(0.4, () => { W.smoke(p, '#7ad83a', 6, {r:0.5, up:0.4}); W.lightAt(p, '#8dff3a', 2.6, 0.7); emote(t.fig, 'shiver', 0.8); }); W.later(1.1, () => { W.flash = 0.9; W.shake = 1; W.lightAt(p, '#c8ff5a', 3.6, 1); W.shock(p, C[0], 2, 0.6); W.shock(p, C[1], 1.4, 0.8); W.spray(p, ['#a6ff5a', '#ff6ad5', '#fff6a0', '#7df3ff'], 50, 2, 3, 3.5); W.smoke(p, '#6ac82a', 12, {r:0.5, up:2, dur:2.4, size:0.8}); W.smoke({x:p.x, y:1.5, z:p.z}, '#e05ab8', 9, {r:0.9, up:0.7, dur:2.4, size:0.8}); knock(1.9); }); }},
  santa:{k:1.45, d:3.3, f(W, {p, C, t}){ const g = giftM(2.4), q = {x:p.x, y:0.14, z:p.z + 0.05}, J = new T.Group(); q.x += (W.cam.position.x - p.x) * 0.12; q.z += (W.cam.position.z - p.z) * 0.12; put(J, sph(0.13, '#f3ecd8', 2), 0, 0.3, 0); put(J, cone(0.12, 0.24, '#2a9a5c', 10), 0, 0.5, 0); put(J, sph(0.035, '#ffd166', 1), 0, 0.63, 0); put(J, sph(0.035, '#d8232f', 1), 0, 0.29, 0.13); [-1, 1].forEach(s => put(J, sph(0.02, '#1a1a1a', 1), s * 0.05, 0.34, 0.12)); put(J, box(0.09, 0.015, 0.02, '#1a1a1a'), 0, 0.235, 0.12); put(J, tor(0.09, 0.02, '#ffd166'), 0, 0.17, 0, 1.57); put(J, tor(0.09, 0.02, '#d8232f'), 0, 0.12, 0, 1.57); put(J, tor(0.09, 0.02, '#ffd166'), 0, 0.07, 0, 1.57); J.scale.setScalar(0.01); g.add(J); emote(t.fig, 'cheer', 0.9);
    W.drop(g, q, 2.6, 0.35, 2.4, () => W.spray(q, ['#ffffff', '#ffd166'], 14, 0.9, 1.2), l => { if (l > 0.55) { const o = Math.min(1, (l - 0.55) * 9); g.lid.rotation.x = -2 * o; J.scale.set(0.9, 0.9 * (o + Math.sin((l - 0.55) * 18) * 0.35 * Math.exp(-(l - 0.55) * 3)) + 0.01, 0.9); J.position.y = 0.1 * o; J.rotation.z = Math.sin(l * 10) * 0.2; } g.rotation.y = Math.atan2(W.cam.position.x - q.x, W.cam.position.z - q.z); });
    W.later(0.92, () => { W.spray(q, ['#ff5a6e', '#6ae89a', '#ffd166', '#ffffff', '#7df3ff'], 50, 1.6, 2.8, 3, 1.4, 0.7); W.shock(p, C[0], 1.5, 0.6); W.shake = 0.5; emote(t.fig, 'sad', 1.8); }); }},
  knight:{k:1.2, d:3, f(W, {p, C, t}){ const ang = Math.atan2(W.cam.position.x - p.x, W.cam.position.z - p.z); emote(t.fig, 'shiver', 1.2); [[0, 0.42], [1.571, 0.55], [-1.571, 0.55], [3.142, 0.42]].forEach(([a, r], i) => { const g = gate(); g.scale.set(0.8, 1, 0.8); g.rotation.y = ang + a; const q = {x:p.x + Math.sin(ang + a) * r, z:p.z + Math.cos(ang + a) * r, y:0.12}; W.later(i * 0.12, () => W.drop(g, q, 3, 0.25, 1.7, () => { W.shake = 0.8; W.spray(q, C, 12, 1.1, 1.3, 5); W.smoke(q, '#c8d0dc', 3, {r:0.4, up:0.2}); })); }); W.later(0.5, () => W.shock(p, C[0], 1.8, 0.7)); W.later(1.2, () => emote(t.fig, 'sad', 1.6)); }}
};
function toadM(){ const G = new T.Group(); put(G, sph(0.2, '#4f9a3a', 2), 0, 0.15, 0).scale.set(1.05, 0.75, 1.1); put(G, sph(0.15, '#c8d88a', 2), 0, 0.12, 0.08).scale.set(0.95, 0.65, 0.9); [-1, 1].forEach(s => { put(G, sph(0.055, '#5aa83f', 1), s * 0.1, 0.3, 0.09); put(G, sph(0.036, '#ffe27a', 1), s * 0.105, 0.315, 0.13); put(G, sph(0.018, '#111111', 1), s * 0.108, 0.318, 0.162); put(G, sph(0.09, '#468a33', 1), s * 0.19, 0.09, -0.05).scale.set(0.7, 0.8, 1.3); put(G, sph(0.05, '#468a33', 1), s * 0.14, 0.03, 0.17).scale.set(1, 0.5, 1.3); }); put(G, box(0.17, 0.012, 0.02, '#2a4a20'), 0, 0.17, 0.23); [[0.08, 0.27, -0.05], [-0.1, 0.24, -0.08], [0, 0.29, -0.06]].forEach(q => put(G, sph(0.025, '#3f7a2c', 1), ...q)); return G; }

class World {
  constructor(el, bd, cfg){
    TR = cfg.tr || (s => s); this.el = el; this.bd = bd; this.cfg = cfg; this.tokens = {}; this.cur = null; this.anims = []; this.fxs = []; this.cull = []; this.lamps = []; this.flash = 0; this.fin = bd.len != null ? bd.len - 1 : bd.tiles.length - 1;
    const R = this.R = new T.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
    this.pr = Math.min(window.devicePixelRatio || 1, 1.5); R.setPixelRatio(this.pr); setupR(R);
    el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    const S = this.scene = new T.Scene();
    this.sky = new T.Color(SKY[0]); S.fog = new T.Fog(this.sky.clone(), 8, 38); S.add(this.dome = GX.sky());
    this.cam = new T.PerspectiveCamera(46, 1, 0.15, 260);
    const spot = () => ({position:new T.Vector3(0, -99, 0), color:new T.Color('#ff9d45'), intensity:0, distance:3.5, userData:{}}); this.pool = [spot(), spot(), spot()]; this.fireLight = spot(); this.fireLight.color.set('#ff8a2a'); this.fireLight.distance = 7; this.roads = [];
    this.lost = () => { this.repaint = true; }; R.domElement.addEventListener('webglcontextlost', e => e.preventDefault()); R.domElement.addEventListener('webglcontextrestored', this.lost);
    this.X = x => (x - 200) / 40; this.Z = y => (y - bd.H / 2) / 40;
    this.prepRoad(); this.zEnd = this.tilePos(this.fin).z - 1.75; this.zStart = this.tilePos(0).z; this.buildGround(); this.buildRoad(); this.buildTiles(); this.buildDecor(cfg.decor); this.buildCastle(); this.buildLabels(); try { this.buildChristmas(); } catch (e) { console.warn(e); }
    try { this.buildWater(); this.buildShortcuts(); this.buildAmbience(); } catch (e) { console.warn(e); }
    try { this.buildMagic(); } catch (e) { console.warn(e); this.sp = null; }
    this.makeRamp(); this.bake(); this.paint();
    // ring under the active hero
    this.ring = new T.Mesh(new T.TorusGeometry(0.27, 0.025, 6, 32), new T.MeshBasicMaterial({color:'#ffd166'}));
    this.ring.rotation.x = Math.PI / 2; S.add(this.ring); this.ring.visible = false;
    // camera + controls
    const t0 = this.tilePos(0);
    this.focus = new T.Vector3(t0.x, 0.4, t0.z);
    this.offset = new T.Vector3(0.25, 2.0, 5.1);
    this.cam.position.copy(this.focus).add(this.offset); this.cam.lookAt(this.focus);
    if (T.OrbitControls && !cfg.demo) {
      const C = this.controls = new T.OrbitControls(this.cam, R.domElement);
      C.enablePan = false; C.enableDamping = true; C.dampingFactor = 0.12; C.minDistance = 2.4; C.maxDistance = 15; C.maxPolarAngle = 1.46; C.minPolarAngle = 0.25;
      C.target.copy(this.focus); C.update();
      C.addEventListener('start', () => { this.userAt = performance.now(); this.dragging = true; });
      C.addEventListener('end', () => { this.userAt = performance.now(); this.dragging = false; });
    }
    // taps on squares
    let down = null;
    R.domElement.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY, t:performance.now()}; });
    R.domElement.addEventListener('pointerup', e => {
      if (!down || !cfg.onTileTap) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8 || performance.now() - down.t > 450) return;
      const r = R.domElement.getBoundingClientRect();
      const v = new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      const rc = new T.Raycaster(); rc.setFromCamera(v, this.cam);
      const hit = rc.intersectObjects(this.tileMeshes, false)[0];
      if (hit) cfg.onTileTap(hit.object.userData.i);
    });
    this.clock = new T.Clock();
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.resize();
    this.lastAct = performance.now(); let last = 0; // full speed while something happens, half speed while waiting: cooler phones
    const loop = t => { this.raf = requestAnimationFrame(loop); if (this.dragging || this.isMoving() || this.fxs.length || this.dragonFly || this.slFly || this.shake > 0 || (this.userAt && t - this.userAt < 2500)) this.lastAct = t; this.gap = !this.cfg.demo && t - this.lastAct < 1500 ? 13.5 : 30; if (t - last < this.gap) return; last = t; this.frame(); }; this.raf = requestAnimationFrame(loop);
  }
  degrade(l){ // a little less sharp first; the scenery only thins out at the very end
    this.R.setPixelRatio(Math.min(this.pr, [1.5, 1.25, 1, 0.85, 0.7][l])); this.resize();
    if (l === 4) { this.aurora && this.aurora.forEach(a => { a.m.visible = false; }); this.scene.fog.far = 28; }
  }
  resize(){ const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300; this.vw = w; this.vh = h; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.fov = w > h ? 40 : 46; this.cam.updateProjectionMatrix(); this.vo = null; }
  tilePos(i){ const t = this.bd.tiles[Math.max(0, Math.min(this.bd.tiles.length - 1, i))]; return new T.Vector3(this.X(t.x), 0, this.Z(t.y)); }
  regionAt(z){ const b = this.bz; for (let j = 0; j < 6; j++) if (z <= b[j] && z > b[j + 1]) return j; return z > b[0] ? 0 : 5; }
  prepRoad(){
    const bd = this.bd;
    this.road = bd.dense.map(p => [this.X(p[0]), this.Z(p[1])]);
    this.buckets = {};
    const all = this.road.slice(); (bd.scs || []).forEach(s => s.dense.forEach(p => all.push([this.X(p[0]), this.Z(p[1])])));
    all.forEach(p => { const k = Math.floor(p[1]); (this.buckets[k] = this.buckets[k] || []).push(p); });
    this.bz = bd.bounds.map(y => this.Z(y));
  }
  roadDist(x, z){
    let best = 99; const k = Math.floor(z);
    for (let j = k - 2; j <= k + 2; j++) { const b = this.buckets[j]; if (!b) continue; for (const p of b) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < best) best = d; } }
    return Math.sqrt(best);
  }
  scatter(g, mat, list, o){
    o = o || {}; const by = {}, mx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3(), c = new T.Color();
    list.forEach(a => { const k = Math.floor(a[2] / 9); (by[k] = by[k] || []).push(a); });
    Object.values(by).forEach(L => {
      const im = new T.InstancedMesh(g, mat, L.length); let zz = 0;
      L.forEach((a, i) => { const [x, y, z, s, ry, sy, rx, col] = a; zz += z / L.length; q.setFromEuler(e.set(rx || 0, ry || 0, 0, 'YXZ')); mx.compose(v.set(x, y, z), q, sc.set(s, sy == null ? s : sy, o.sz ? s * o.sz : s)); im.setMatrixAt(i, mx); if (o.vary) { const k = 1 - o.vary * ((x * 37.7 + z * 91.3) % 1 + 1) % 1; im.setColorAt(i, c.setRGB(k, k, k)); } else if (col) im.setColorAt(i, c.set(col)); });
      im.castShadow = o.cast !== false; im.receiveShadow = o.recv !== false; this.scene.add(im); this.far(im, zz, 4.5, o.extra); this.cull[this.cull.length - 1].thin = o.thin;
    });
  }
  bake(){
    const by = {}, keep = []; this.scene.updateMatrixWorld(true);
    { this.cull.forEach(c => { if (c.o.isInstancedMesh) c.n = c.o.count; }); const known = new Set(this.cull.map(c => c.o)); this.scene.children.slice().forEach(o => { if (o.isMesh && !o.isInstancedMesh && !known.has(o) && !o.userData.live && o.material.userData.mk) this.cull.push({o, z:o.matrixWorld.elements[14] || this.zEnd / 2 + this.zStart / 2, r:1}); }); }
    this.cull.forEach(c => { const o = c.o; if (o.isInstancedMesh || o.userData.live || o.isSprite || o.isPoints) return keep.push(c); let left = false; const L = []; o.traverse(m => { if (m.isMesh && !m.userData.live) L.push(m); else if (m.userData.live || m.isSprite || m.isPoints) left = true; });
      L.forEach(m => { const b = Math.floor(c.z / 9), mk = m.material.userData.mk, k = b + '|' + (mk || m.material.uuid); (by[k] = by[k] || {b, mat:mk ? GX.merged(mk) : m.material, cast:m.castShadow, L:[]}).L.push(m); });
      if (left) { L.forEach(m => m.parent && !m.children.length && m.parent.remove(m)); keep.push(c); } else o.parent && o.parent.remove(o); });
    this.cull = keep; Object.values(by).forEach(({b, mat, cast, L}) => { const m = new T.Mesh(GX.merge(L), mat); m.castShadow = cast; m.receiveShadow = !mat.isMeshBasicMaterial; m.matrixAutoUpdate = false; m.updateMatrix(); this.scene.add(m); this.far(m, b * 9 + 4.5, 5.5); });
    this.cull.forEach(c => { c.cs = c.o.castShadow && !c.o.isGroup; });
  }
  far(o, z, r, extra){ this.cull.push({o, z, r:r || 0.5, extra}); return o; }
  updateCull(){
    (this.labels || []).forEach(o => { const d = o.position.distanceTo(this.cam.position); o.material.opacity = Math.max(0, Math.min(1, (d - 4) / 2.2, (17 - d) / 3)); });
    const f = this.focus.z, cz = this.cam.position.z, dir = cz >= f ? 1 : -1, low = this.q && this.q.lvl > 3;
    for (const c of this.cull) { const d = (f - c.z) * dir; if (c.n && c.thin) c.o.count = d - c.r > 5 ? Math.ceil(c.n * c.thin) : c.n; c.o.visible = d < (low ? 19 : c.extra ? 24 : 30) + c.r && d > -7 - c.r && !(low && c.extra); }
  }
  lamp(x, y, z, color, power, dist){ this.lamps.push({p:new T.Vector3(x, y, z), color:new T.Color(color), power, dist:dist || 3.6}); }
  updateLamps(tt){
    if (!this.pool) return; const f = this.focus, nt = GX.U.night.value;
    if (!this.lampT || tt > this.lampT) { this.lampT = tt + 0.25; this.near = this.lamps.map(l => [l, (l.p.x - f.x) ** 2 + (l.p.z - f.z + 0.6) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, this.pool.length).map(a => a[0]); this.pool.forEach((L, i) => { if (L.userData.l && !this.near.includes(L.userData.l)) L.userData.l = null; }); this.near.forEach(l => { if (!this.pool.some(L => L.userData.l === l)) { const L = this.pool.find(q => !q.userData.l); if (L) { L.userData.l = l; L.userData.k = 0; L.position.copy(l.p); L.color.copy(l.color); L.distance = l.dist; } } }); }
    this.pool.forEach((L, i) => { const l = L.userData.l; L.userData.k = Math.min(1, (L.userData.k || 0) + 0.04); L.intensity = l ? l.power * L.userData.k * (0.6 + nt * 0.1) * (0.93 + Math.sin(tt * 9 + i * 2) * 0.04 + Math.sin(tt * 23 + i) * 0.03) : 0; });
  }
  model(k, size){ const s = GX.glb[k]; if (!s) return null; const o = s.clone(true), b = new T.Box3().setFromObject(o), d = b.getSize(new T.Vector3()), f = size / Math.max(d.x, d.y, d.z), G = new T.Group(); o.scale.multiplyScalar(f); o.position.set(-(b.min.x + b.max.x) / 2 * f, -b.min.y * f, -(b.min.z + b.max.z) / 2 * f); G.add(o); o.traverse(q => { if (q.isMesh) { q.castShadow = true; q.receiveShadow = true; GX.mats.add(q.material); } }); return G; }
  campfire(x, z){
    const y = this.hAt(x, z), G = this.model('pit', 0.52) || new T.Group(); G.position.set(x, y - 0.02, z); this.scene.add(G); this.far(G, z);
    [0, 1, 2].forEach(k => put(G, cyl(0.022, 0.026, 0.34, GX.woodTex(1, 2, '#a5866f'), 7), 0, 0.1, 0, 1.25, k * 2.1, 0));
    const fl = [0, 1, 2, 3, 4].map(k => { const s = new T.Sprite(new T.SpriteMaterial({map:dotTex(), color:new T.Color(['#ff7a1e', '#ffb040', '#ffd27a', '#ff5a10', '#ff9a30'][k]).multiplyScalar(1.6), blending:T.AdditiveBlending, transparent:true, depthWrite:false})); G.add(s); return s; });
    this.anims.push(tt => { if (!G.visible) return; fl.forEach((s, k) => { const u = (tt * (0.9 + k * 0.13) + k * 0.21) % 1; s.position.set(Math.sin(k * 9 + tt * 3) * 0.05, 0.1 + u * 0.36, Math.cos(k * 5 + tt * 2) * 0.05); const w = 0.3 * (1 - u) + 0.05; s.scale.set(w, w * 1.7, 1); s.material.opacity = (1 - u) * 0.9; }); if (this.sp && Math.random() < 0.12) this.spark(x, y + 0.35, z, (Math.random() - 0.5) * 0.25, 0.7, (Math.random() - 0.5) * 0.25, 1.4, '#ff9a3a', -0.1); });
    this.lamp(x, y + 0.45, z, '#ff8a3a', 1.7, 4.2);
  }
  cabin(x, z, ry){
    const y = this.hAt(x, z), G = new T.Group(), logs = GX.woodTex(2, 1, '#e6b993'), dark = GX.woodTex(1, 1, '#b58c70'); G.position.set(x, y - 0.03, z); const p0 = this.road.reduce((b, p) => ((p[0] - x) ** 2 + (p[1] - z) ** 2 < b[2] ? [p[0], p[1], (p[0] - x) ** 2 + (p[1] - z) ** 2] : b), [0, 0, 99]); G.rotation.y = Math.atan2(p0[0] - x, p0[1] - z) + (Math.sin(ry) * 0.5); G.scale.setScalar(1.15); this.scene.add(G); this.far(G, z, 1);
    for (let k = 0; k < 6; k++) { [-0.21, 0.21].forEach(s => { put(G, cyl(0.036, 0.036, 0.66, logs, 8), 0, 0.04 + k * 0.066, s, 0, 0, Math.PI / 2); put(G, cyl(0.036, 0.036, 0.5, logs, 8), s * 1.4, 0.04 + k * 0.066 + 0.02, 0, Math.PI / 2); }); }
    const gb = new T.Shape(); gb.moveTo(-0.25, 0); gb.lineTo(0.25, 0); gb.lineTo(0, 0.27); const gg = geo('gable', () => { const g = new T.ExtrudeGeometry(gb, {depth:0.56, bevelEnabled:false}); g.translate(0, 0, -0.28); g.rotateY(Math.PI / 2); return g; }); put(G, new T.Mesh(gg, dark), 0, 0.42, 0).castShadow = true;
    [-1, 1].forEach(s => { put(G, box(0.8, 0.025, 0.42, dark), 0, 0.545, s * 0.15, s * 0.82); put(G, box(0.84, 0.065, 0.44, GX.drift()), 0, 0.59, s * 0.145, s * 0.82); }); put(G, cap(0.045, 0.76, GX.drift()), 0, 0.735, 0, 0, 0, Math.PI / 2);
    put(G, box(0.13, 0.24, 0.03, dark), -0.13, 0.14, 0.24); const win = once('winM', () => new T.MeshBasicMaterial({color:new T.Color('#ffb04a').multiplyScalar(1.9)}));
    [[0.13, 0.25, 0.25, 0], [0.335, 0.25, 0, Math.PI / 2], [-0.335, 0.25, 0, Math.PI / 2]].forEach(([a, b, c, ro]) => { const w = new T.Group(); w.position.set(a, b, c); w.rotation.y = ro; G.add(w); w.add(new T.Mesh(geo('winP', () => new T.BoxGeometry(0.13, 0.12, 0.012)), win)); put(w, box(0.012, 0.13, 0.024, dark), 0, 0, 0); put(w, box(0.15, 0.012, 0.024, dark), 0, 0, 0); [-1, 1].forEach(k => { put(w, box(0.016, 0.15, 0.026, dark), k * 0.07, 0, 0); put(w, box(0.16, 0.016, 0.03, dark), 0, k * 0.066, 0); }); });
    put(G, box(0.1, 0.34, 0.1, GX.stoneTex(1, 1)), 0.2, 0.75, -0.1); put(G, box(0.12, 0.03, 0.12, GX.drift()), 0.2, 0.93, -0.1);
    put(G, tor(0.055, 0.018, GX.fig('#2f5a34', 'fur')), -0.13, 0.2, 0.262); put(G, sph(0.016, '#d8232f', 1), -0.13, 0.145, 0.275);
    G.updateMatrixWorld(true); const c = G.localToWorld(new T.Vector3(0.2, 0.96, -0.1)), w = G.localToWorld(new T.Vector3(0.1, 0.3, 0.55)); this.lamp(w.x, w.y, w.z, '#ffa04a', 1.1, 3);
    const n = 7, sm = []; for (let k = 0; k < n; k++) { const s = new T.Sprite(new T.SpriteMaterial({map:dotTex(), color:'#c9c4d2', transparent:true, opacity:0.2, depthWrite:false})); this.scene.add(s); this.far(s, z); sm.push(s); }
    this.anims.push(tt => sm.forEach((s, k) => { if (!s.visible) return; const u = (tt * 0.16 + k / n) % 1; s.position.set(c.x + u * u * 0.5 + Math.sin(tt + k) * 0.03, c.y + u * 1.3, c.z); s.scale.setScalar(0.12 + u * 0.55); s.material.opacity = 0.3 * (1 - u) * Math.min(1, u * 8); }));
  }
  hAt(x, z){
    const d = this.roadDist(x, z), f = Math.min(1, Math.max(0, (d - 0.85) / 1.6)), sf = f * f * (3 - 2 * f);
    const reg = this.regionAt(z), amp = [0.45, 0.5, 0.14, 0.9, 0.55, 0.7][reg];
    const n = Math.sin(x * 1.3 + z * 0.7) * 0.5 + Math.sin(x * 0.6 - z * 1.1 + 1.7) * 0.35 + Math.sin(x * 2.3 + z * 1.9) * 0.15;
    let h = (n * 0.5 + 0.5) * amp * sf;
    const e = Math.min(1, Math.max(0, (Math.abs(x) - 5.3) / 2.2));
    h += e * e * (reg === 2 ? 0.7 : 1.5) * (0.75 + 0.25 * n);
    // the valley walls, and the range behind the castle
    const zc = this.zEnd, w = Math.max(0, (Math.abs(x) - 7) / 13, (zc - 4.5 - z) / 32, (z - this.zStart - 5) / 16);
    if (w > 0) h += Math.pow(Math.min(w, 1.7), 1.35) * (3.2 + 11 * GX.ridge(x * 0.085 + 40, z * 0.085 + 40, 5));
    return h;
  }
  buildGround(){
    const xs = [], zs = []; for (let x = 0; x < 7; x += 0.27) xs.push(x); for (let x = 7, s = 0.4; x < 34; x += s, s *= 1.07) xs.push(x);
    const XS = xs.slice(1).reverse().map(v => -v).concat(xs), z0 = this.zEnd - 30, z1 = this.zStart + 16;
    for (let z = z0; z < z1;) { zs.push(z); z += z < this.zEnd - 6 ? 0.9 : 0.33; }
    const nx = XS.length, nz = zs.length, P = new Float32Array(nx * nz * 3), col = new Float32Array(nx * nz * 3), I = [];
    const tint = [[1, 0.99, 0.98], [0.95, 0.98, 1], [0.93, 0.98, 1.02], [0.96, 0.97, 1.02], [1, 0.96, 1], [0.92, 0.95, 1.05]];
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const k = j * nx + i, x = XS[i], z = zs[j], c = tint[this.regionAt(z)]; P[k * 3] = x; P[k * 3 + 1] = this.hAt(x, z); P[k * 3 + 2] = z; col.set(c, k * 3);
      if (i < nx - 1 && j < nz - 1) I.push(k, k + nx, k + 1, k + 1, k + nx, k + nx + 1);
    }
    const g = new T.BufferGeometry(), pa = new T.BufferAttribute(P, 3), ca = new T.BufferAttribute(col, 3); g.setAttribute('position', pa); g.setIndex(I); g.computeVertexNormals(); const na = g.attributes.normal;
    const piece = (i0, i1, j0, j1) => { const L = [], mp = new Map(), PP = [], NN = [], CC = [], id = k => { let v = mp.get(k); if (v == null) { v = mp.size; mp.set(k, v); PP.push(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); NN.push(na.getX(k), na.getY(k), na.getZ(k)); CC.push(col[k * 3], col[k * 3 + 1], col[k * 3 + 2]); } return v; }; for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) { const k = j * nx + i; L.push(id(k), id(k + nx), id(k + 1), id(k + 1), id(k + nx), id(k + nx + 1)); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(PP, 3)); q.setAttribute('normal', new T.Float32BufferAttribute(NN, 3)); q.setAttribute('color', new T.Float32BufferAttribute(CC, 3)); q.setIndex(L); return q; };
    const a = XS.findIndex(v => v > -5.6), b = nx - 1 - a, X0 = XS[b], tm = GX.terrain(), far0 = zs.findIndex(v => v > this.zEnd - 4), near1 = zs.findIndex(v => v > this.zStart + 7), step = Math.ceil((near1 - far0) / Math.max(1, Math.round((zs[near1] - zs[far0]) / 11)));
    const slope = (i0, i1, j0, j1) => { for (let j = j0; j < j1; j += 40) { const e = Math.min(j1, j + 40), m = new T.Mesh(piece(i0, i1, j, e), tm); this.scene.add(m); this.ground.push(m); } }; this.ground = []; this.plots = [];
    slope(0, a, 0, nz - 1); slope(b, nx - 1, 0, nz - 1); slope(a, b, 0, far0); slope(a, b, near1, nz - 1);
    for (let j = far0; j < near1; j += step) { const e = Math.min(near1, j + step); this.plots.push({g:piece(a, b, j, e), z:[zs[j], zs[e]], x:X0}); }
  }
  makeRamp(){ // sunset to night along the valley, for the shader
    const N = 12, L = LOOK, A = L.amb, S = [], B = [], c = new T.Color(), d = new T.Color(); this.ramp = {S, B, z:new T.Vector2(this.zStart, 1 / (this.zStart - this.zEnd))};
    for (let i = 0; i < N; i++) { const z = this.zStart + (this.zEnd - this.zStart) * i / (N - 1), [i0, i1, k] = this.lookAtZ(z); c.set(L.sunC[i0]).lerp(d.set(L.sunC[i1]), k).multiplyScalar(L.sun[i0] + (L.sun[i1] - L.sun[i0]) * k); S.push(new T.Vector3(c.r, c.g, c.b)); B.push(new T.Vector3(...[0, 1, 2].map(q => A[i0][q] + (A[i1][q] - A[i0][q]) * k))); }
  }
  lookAtZ(z){ const bz = this.bz, fp = Math.max(0, Math.min(5, this.regionAt(z))), u = Math.max(0, Math.min(1, (bz[fp] - z) / Math.max(0.1, bz[fp] - bz[fp + 1]))), pos = Math.max(0, Math.min(5, fp + u - 0.5)), i0 = Math.floor(pos); return [i0, Math.min(5, i0 + 1), pos - i0]; }
  nightAt(z){ const [a, b, k] = this.lookAtZ(z); return LOOK.night[a] + (LOOK.night[b] - LOOK.night[a]) * k; }
  useRamp(){ const G = GX.L; for (let i = 0; i < 12; i++) { G.uS.value[i].copy(this.ramp.S[i]); G.uA.value[i].copy(this.ramp.B[i]); } G.uZr.value.copy(this.ramp.z); }
  paint(){ // light, shadows, lantern glow and road, painted once into the ground
    const hid = [], live = new Set([this.dome, ...(this.herds || []).map(h => h.G), ...(this.aurora || []).map(a => a.m), ...this.ground, ...Object.values(this.tokens).map(t => t.fig.root)]); this.useRamp(); GX.L.uHide.value = 0; this.scene.updateMatrixWorld(true);
    const walk = o => { if (!o.visible) return; const m = o.material; if (live.has(o) || o.userData.nosh || o.isSprite || o.isPoints || o.isLine || (m && (m.isMeshBasicMaterial || m.depthWrite === false || m.uniforms && m.uniforms.tW))) { o.visible = false; hid.push(o); return; } o.children.forEach(walk); }; this.cull.forEach(c => { if (!c.o.visible) c.o.visible = true; }); this.scene.children.forEach(walk);
    const len = this.plots[this.plots.length - 1].z[1] - this.plots[0].z[0], X = this.plots[0].x, d = Math.min(130, Math.sqrt((this.cfg.demo ? 3.2e6 : 9e6) / (2 * X * len))); let bad = false;
    this.plots.forEach(p => { try { const rt = GX.paint(this.R, this.scene, p.g, this.roads, {z:p.z, x:X, shadow:1536, w:Math.round(2 * X * d), h:Math.round((p.z[1] - p.z[0]) * d), lamps:this.lamps, night:z => this.nightAt(z)}); if (p.m) { p.rt.dispose(); p.rt = rt; p.m.material.uniforms.tB.value = rt.texture; } else { p.rt = rt; p.m = new T.Mesh(p.g, GX.painted(rt.texture, X, p.z[0], p.z[1])); this.scene.add(p.m); this.ground.push(p.m); } } catch (e) { bad = true; console.warn('paint', e); } });
    hid.forEach(o => { o.visible = true; }); this.R.setRenderTarget(null); this.R.info.reset();
  }
  /* quick ground height for things that move */
  hF(x, z){ const C = this.hc || (this.hc = new Map()), u = x * 4, v = z * 4, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, at = (a, b) => { const k = a * 4096 + b; let h = C.get(k); if (h === undefined) C.set(k, h = this.hAt(a / 4, b / 4)); return h; }; return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g; }
  ribbon(width, y, color, pts, opt){
    pts = pts || this.road; opt = opt || {};
    const n = pts.length, cols = opt.follow ? 4 : 2, v = [], ed = [], idx = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      for (let k = 0; k <= cols; k++) { const s = 1 - k / cols * 2, x = pts[i][0] - tz * width / 2 * s, z = pts[i][1] + tx * width / 2 * s; v.push(x, (opt.follow ? this.hAt(x, z) : 0) + y, z); ed.push(s); }
      if (i < n - 1) for (let k = 0; k < cols; k++) { const q = i * (cols + 1) + k; idx.push(q, q + cols + 1, q + 1, q + 1, q + cols + 1, q + cols + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('edge', new T.Float32BufferAttribute(ed, 1)); g.setIndex(idx); g.computeVertexNormals();
    if (opt.mat && opt.mat.bake) { this.roads.push({g, kind:opt.mat.bake}); return null; }
    const m = new T.Mesh(g, opt.mat); m.receiveShadow = true; this.scene.add(m); return m;
  }
  buildRoad(){ this.ribbon(1.62, 0.02, null, null, {mat:GX.path('road')}); }
  buildTiles(){
    const {CATS, SPECIAL, ICON} = this.cfg, tops = {}, base = [], baseB = [];
    const topFor = (k, color) => tops[k] || (tops[k] = (() => { const tx = iconTexture(color, ICON[k]), m = GX.tile(tx); return m; })());
    this.tileMeshes = []; this.tileTops = tops;
    const disc = r => geo('tdisc' + r, () => { const g = new T.CylinderGeometry(r, r, 0.03, 32, 1); g.clearGroups(); const n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < u.count; i++) if (Math.abs(n.getY(i)) < 0.5) u.setXY(i, 0.5, 0.02); return g; });
    const slab = r => geo('tslab' + r, () => { const pr = [[0, 0.12], [r * 0.9, 0.12], [r * 0.985, 0.108], [r * 1.02, 0.08], [r * 1.05, -0.03]].map(p => new T.Vector2(...p)).reverse(); const g = new T.LatheGeometry(pr, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + (Math.sin(a * 7) * 0.012 + Math.sin(a * 13 + 1) * 0.01); p.setX(i, x * k); p.setZ(i, z * k); } g.computeVertexNormals(); return g; });
    this.bd.tiles.forEach((t, i) => {
      const p = this.tilePos(i), big = t.t === 'start' || t.t === 'finish', q = t.t === 'q' || t.t === 'portal';
      const color = big ? SPECIAL[t.t].c : q ? CATS[t.cat].c : SPECIAL[t.t].c, key = q ? t.cat : t.t;
      (big ? baseB : base).push([p.x, 0, p.z, 1, i * 1.7]);
      const m = new T.Mesh(disc(big ? 0.44 : 0.325), topFor(key, color)); m.position.set(p.x, 0.121, p.z); m.receiveShadow = true; m.userData.i = i; m.userData.live = 1; this.scene.add(m); this.tileMeshes.push(m); this.far(m, p.z);
      if (t.sc >= 0) {
        const kind = this.bd.scs[t.sc].kind, col = {trail:'#7dff9b', mine:'#ffb347', lava:'#ff5a3c'}[kind];
        const r = new T.Mesh(geo('scRing', () => new T.TorusGeometry(0.45, 0.018, 8, 40)), new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(1.6)}));
        r.position.set(p.x, 0.12, p.z); r.rotation.x = Math.PI / 2; this.scene.add(r); this.far(r, p.z);
        const hard = bubbleSprite('HARD', {plain:true, color:col}); hard.material.depthTest = true; hard.renderOrder = 0; hard.scale.set(0.75, 0.26, 1); hard.position.set(p.x, 0.5, p.z); this.scene.add(hard); this.far(hard, p.z);
        this.anims.push(tt => { hard.position.y = 0.5 + Math.sin(tt * 2 + i) * 0.04; });
      }
      if (t.fork) this.signpost(i);
      if (t.t === 'portal') {
        const r = new T.Mesh(geo('portalRing', () => new T.TorusGeometry(0.45, 0.022, 8, 40)), new T.MeshBasicMaterial({color:new T.Color('#7df3ff').multiplyScalar(2)}));
        r.userData.live = 1; r.position.set(p.x, 0.2, p.z); r.rotation.x = Math.PI / 2; this.scene.add(r); this.far(r, p.z);
        this.anims.push(tt => { r.position.y = 0.2 + Math.sin(tt * 3 + i) * 0.06; r.rotation.z = tt; });
      }
      if (t.t === 'treasure') { const sd = this.roadDist(p.x + 0.8, p.z) > this.roadDist(p.x - 0.8, p.z) ? 1 : -1, c = this.model('chest', 0.42); if (c) { c.position.set(p.x + sd * 0.72, this.hAt(p.x + sd * 0.72, p.z), p.z); c.rotation.y = -sd * 0.7; this.scene.add(c); this.far(c, p.z); } }
      if (t.t === 'start') {
        const pole = new T.Group(); pole.position.set(p.x + 0.62, 0, p.z - 0.15); this.scene.add(pole); this.far(pole, p.z); put(pole, cyl(0.022, 0.028, 1.25, GX.woodTex(1, 3), 8), 0, 0.62, 0); put(pole, sph(0.035, GX.fig('#e2b02a', 'gold'), 2), 0, 1.26, 0);
        const fg = new T.PlaneGeometry(0.5, 0.3, 14, 4); fg.translate(0.25, 0, 0); const bp = fg.attributes.position.array.slice(), flag = put(pole, new T.Mesh(fg, GX.fig('#c3202c', 'cloth', {side:T.DoubleSide})), 0.02, 1.05, 0); flag.castShadow = true; flag.userData.live = 1;
        this.anims.push(tt => { const a = fg.attributes.position; for (let k = 0; k < a.count; k++) { const x = bp[k * 3]; a.setZ(k, Math.sin(tt * 5 - x * 12) * 0.05 * x * 2.2); a.setY(k, bp[k * 3 + 1] - x * x * 0.15); } a.needsUpdate = true; fg.computeVertexNormals(); });
        this.campfire(p.x - 1.05, p.z + 0.35);
      }
    });
    const sm = GX.std('tileStone', {map:GX.tex.wall, normalMap:GX.tex.wallN, color:'#ffffff', roughness:0.8}, {snow:[0.8, 1.02], hide:false}), brass = once('brass', () => GX.fig('#c99a3c', 'gold'));
    this.scatter(slab(0.42), sm, base); this.scatter(slab(0.55), sm, baseB);
    const rim = r => geo('trim' + r, () => { const g = new T.TorusGeometry(r, 0.013, 4, 26); g.rotateX(Math.PI / 2); return g; });
    this.scatter(rim(0.332), brass, base.map(a => [a[0], 0.137, a[2], 1, 0]), {cast:false}); this.scatter(rim(0.45), brass, baseB.map(a => [a[0], 0.137, a[2], 1, 0]), {cast:false});
  }
  buildDecor(list){
    const A = {}, add = (k, ...a) => (A[k] = A[k] || []).push(a), r = GX.rnd(this.bd.seed + 5), lakes = [];
    const fir = (x, y, z, s, ry, ex) => { const v = (r() * 3) | 0; add((ex ? 'xf' : 'f') + v, x, y - 0.03, z, s, ry, s * (0.9 + r() * 0.35)); add(ex ? 'xt' : 't', x, y - 0.03, z, s, ry); };
    list.forEach(d => {
      const x = this.X(d.x), z = this.Z(d.y), s = d.s, y = this.hAt(x, z), ry = (d.x * 13.7 + d.y * 7.3) % 6.28;
      switch (d.k) {
        case 'pine': fir(x, y, z, s * 0.82, ry); break;
        case 'oak': r() < 0.55 ? add('b' + ((r() * 2) | 0), x, y, z, s * 1.0, ry) : fir(x, y, z, s * 0.76, ry); break;
        case 'flowers': case 'reeds': for (let k = 0; k < 3; k++) add('g', x + (r() - 0.5) * 0.4, y - 0.01, z + (r() - 0.5) * 0.4, 0.8 + r() * 0.6, r() * 6); break;
        case 'hill': case 'dune': r() < 0.5 ? add('r', x, y + 0.02, z, s * 1.3, ry) : add('g', x, y, z, 1.2, ry); if (d.k === 'hill') fir(x + 0.3, this.hAt(x + 0.3, z - 0.2), z - 0.2, s * 0.8, ry); break;
        case 'cottage': this.cabin(x, z, ry); break;
        case 'lake': lakes.push([x, z, s]); break;
        case 'mountain': add('m' + ((r() * 3) | 0), x, y - 0.12, z, s * 0.86, ry, s * (0.62 + r() * 0.3)); break;
        case 'rock': add('r', x, y + 0.05 * s, z, s * 1.1, ry); add('r', x + 0.24 * s, this.hAt(x + 0.24 * s, z) + 0.02, z + 0.1, s * 0.55, ry + 2); break;
        case 'cactus': add('ca', x, y, z, 1, ry); add('ca', x + 0.16, y - 0.02, z + 0.06, 0.72, ry + 2.4); break;
        case 'crack': add('r', x, y, z, s * 0.7, ry); break;
        case 'spike': add('sp', x, y - 0.04, z, s * 0.95, ry); break;
        case 'lavapool': lakes.push([x, z, s * 0.5]); add('sp', x + 0.5 * s, this.hAt(x + 0.5 * s, z), z - 0.1, s * 0.5, ry); break;
      }
    });
    // deep forest up the valley sides
    const dens = [16, 40, 14, 12, 13, 10];
    for (let j = 0; j < 6; j++) { const z0 = this.bz[j] + (j ? 0 : 5), z1 = j === 5 ? this.zEnd - 6 : this.bz[j + 1], n = Math.round((z0 - z1) * dens[j] / 5); for (let k = 0; k < n; k++) { const sd = r() < 0.5 ? -1 : 1, x = sd * (5.4 + Math.pow(r(), 1.4) * 9), z = z1 + r() * (z0 - z1); if (this.roadDist(x, z) < 1.5 || Math.hypot(x - this.tilePos(this.fin).x, z - this.zEnd) < 4.5 || GX.n2(x * 0.35 + 9, z * 0.35 + 9) < 0.36) continue; const y = this.hAt(x, z); if (y < 5.5) fir(x, y, z, 0.95 + r() * 0.75, r() * 6.28, k % 3 > 0); } }
    // rocks on the slopes
    for (let k = 0; k < 50; k++) { const x = (r() < 0.5 ? -1 : 1) * (3.5 + r() * 6), z = this.zEnd + r() * (this.zStart - this.zEnd); if (this.roadDist(x, z) > 1.1) add('r', x, this.hAt(x, z) + 0.02, z, 0.6 + r() * r() * 3, r() * 6.28); }
    // dry grass and pebbles poking through the snow by the road
    for (let i = 4; i < this.road.length - 4; i += 3) { if (r() > 0.6) continue; const [x0, z0] = this.road[i], sd = r() < 0.5 ? -1 : 1, x = x0 + sd * (0.75 + r() * 0.7), z = z0 + (r() - 0.5) * 0.5; if (this.roadDist(x, z) < 0.68) continue; r() < 0.65 ? add('g', x, this.hAt(x, z) - 0.01, z, 0.6 + r() * 0.7, r() * 6) : add('r', x, this.hAt(x, z), z, 0.22 + r() * 0.3, r() * 6); }
    const fm = GX.firMat(), S = (k, g, m, o) => A[k] && this.scatter(g, m, A[k], o);
    for (let v = 0; v < 3; v++) { S('f' + v, GX.firGeo(v), fm, {vary:0.25, thin:0.7}); S('xf' + v, GX.firGeo(v), fm, {vary:0.3, extra:1, thin:0.5}); S('m' + v, GX.mountGeo(v), GX.cliff()); }
    S('t', GX.trunkGeo(), GX.bark(), {thin:0.01}); S('xt', GX.trunkGeo(), GX.bark(), {extra:1, thin:0.01});
    for (let v = 0; v < 2; v++) S('b' + v, GX.bareGeo(v), GX.bareMat(), {thin:0.5});
    { const big = A.r.filter(a => a[3] > 2.3), sm = A.r.filter(a => a[3] <= 2.3); this.scatter(GX.rockGeo(), GX.boulder(), big); this.scatter(GX.rockLow(), GX.boulder(), sm, {thin:0.4}); }; S('g', GX.grassGeo(), GX.std('grassM', {color:'#a68d5c', roughness:0.9, side:T.DoubleSide}, {}), {cast:false}); S('ca', GX.caneGeo(), GX.caneMat()); S('sp', GX.crystalGeo(), GX.crystal());
    lakes.forEach(([x, z, s]) => { const w = new T.Mesh(GX.pondGeo(), GX.water('ice')); let y = 9; for (let k = 0; k < 8; k++) y = Math.min(y, this.hAt(x + Math.cos(k) * s * 0.8, z + Math.sin(k) * s * 0.5)); y = Math.max(y, this.hAt(x, z)); w.scale.set(1.1 * s, 1, 0.68 * s); w.position.set(x, y + 0.05, z); w.receiveShadow = true; w.userData.live = 1; this.scene.add(w); this.far(w, z, 1); });
  }
  buildChristmas(){
    const sc = this.scene, bd = this.bd, cols = ['#ff2a3a', '#ffb52e', '#2fe06a', '#3aa8ff', '#ff5ac8'], warm = '#ffb45a';
    const mats = cols.map(c => new T.MeshBasicMaterial({color:c})), wm = new T.MeshBasicMaterial({color:new T.Color(warm).multiplyScalar(2.6)}), bulbs = cols.map(() => []), wb = [], halo = [];
    // lantern posts with strings of lights between them
    const poles = [], dense = this.road; let last = null, side = 1;
    for (let i = 6; i < dense.length - 6; i++) {
      const [x0, z0] = dense[i]; if (last && Math.hypot(x0 - last[0], z0 - last[1]) < 2.7) continue;
      const a = dense[i - 1], b = dense[i + 1]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l; let ok = null;
      for (const s of [side, -side]) { const x = x0 - tz * 0.98 * s, z = z0 + tx * 0.98 * s; if (this.roadDist(x, z) > 0.8 && !(bd.river && Math.abs(this.Z(bd.riverY(x * 40 + 200)) - z) < 0.8)) { ok = [x, z, x0 - x, z0 - z, s]; break; } }
      if (!ok) continue; last = [x0, z0]; side = ok[4]; poles.push(ok);
    }
    const wood = GX.woodTex(1, 3, '#d9b08c'), wp = [];
    const pg = [], lan = GX.glb.lantern; let prev = null;
    poles.forEach(([x, z, dx, dz, s], i) => {
      const y = this.hAt(x, z), G = new T.Group(), an = Math.atan2(dx, dz); G.position.set(x, y, z); G.rotation.y = an; sc.add(G); this.far(G, z);
      put(G, cyl(0.03, 0.042, 1.36, wood, 8), 0, 0.66, 0); put(G, cyl(0.02, 0.022, 0.4, wood, 6), 0, 1.28, 0.16, Math.PI / 2 - 0.12); put(G, cyl(0.014, 0.014, 0.26, wood, 6), 0, 1.17, 0.09, 0.85); put(G, sph(0.05, GX.drift(), 2), 0, 1.35, 0).scale.set(1, 0.6, 1);
      const L = this.model('lantern', 0.27); if (L) { L.position.set(0, 0.99, 0.31); G.add(L); L.traverse(q => { q.castShadow = false; }); } put(G, new T.Mesh(geo('flameG', () => new T.SphereGeometry(0.026, 8, 8)), wm), 0, 1.09, 0.31).scale.y = 1.5;
      if (i % 3 === 0) { const w = put(G, tor(0.09, 0.03, GX.fig('#2f5a34', 'fur')), 0, 0.98, 0.045); put(G, box(0.07, 0.05, 0.02, GX.fig('#c3202c', 'cloth')), 0, 0.89, 0.075); }
      const q = new T.Vector3(x + Math.sin(an) * 0.31, y + 1.09, z + Math.cos(an) * 0.31); halo.push(q); this.lamp(q.x, q.y - 0.05, q.z, '#ff9d45', 1.35, 3.5);
      const top = [x, y + 1.3, z];
      if (prev && prev[3] === s && Math.hypot(prev[0] - x, prev[2] - z) < 4.2) { const n = 11; for (let k = 0; k < n; k++) { const f = k / n, g = (k + 1) / n, P = f => [prev[0] + (x - prev[0]) * f, prev[1] + (top[1] - prev[1]) * f - Math.sin(f * Math.PI) * 0.3, prev[2] + (z - prev[2]) * f], A = P(f), B = P(g); wp.push(...A, ...B); if (k) bulbs[(k + i) % 5].push([A[0], A[1] - 0.03, A[2], 1, 0]); } }
      prev = [...top, s];
    });
    if (wp.length) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(wp, 3)); sc.add(new T.LineSegments(g, new T.LineBasicMaterial({color:'#1a1614'}))); }
    // decorated trees, presents, candy canes and snowmen along the way
    const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(this.bd.seed % 2147483646 + 1), T0 = bd.tiles, len = bd.len || T0.length;
    const gift = (G, x, z, s, c, ry) => { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); G.add(g); const pm = once('gift' + c, () => { return GX.fig(c, 'gloss'); }), rb = once('ribbon', () => GX.fig('#f2d28a', 'gold')); put(g, box(0.2, 0.17, 0.2, pm), 0, 0.085, 0); put(g, box(0.206, 0.03, 0.206, pm), 0, 0.165, 0); put(g, box(0.21, 0.184, 0.035, rb), 0, 0.093, 0); put(g, box(0.035, 0.184, 0.21, rb), 0, 0.093, 0); [-1, 1].forEach(k => { const b = put(g, tor(0.03, 0.009, rb), k * 0.032, 0.2, 0, 0.3, 0.4 * k, k * 0.5); b.scale.set(1.2, 0.8, 1); }); };
    const gc = ['#b3141f', '#1d6b3c', '#23468f', '#8a2a6a', '#c98a1e'];
    for (let i = 2; i < len - 1; i++) {
      if (r() > 0.4) continue;
      const p = this.tilePos(i), side = r() < 0.5 ? -1 : 1, nx = this.tilePos(Math.min(len - 1, i + 1)), tx = nx.x - p.x, tz = nx.z - p.z, l = Math.hypot(tx, tz) || 1;
      const ox = p.x - tz / l * side * (1.05 + r() * 0.25), oz = p.z + tx / l * side * (1.05 + r() * 0.25), y = this.hAt(ox, oz), k = (r() * 4) | 0; if (this.roadDist(ox, oz) < 0.72) continue;
      const G = new T.Group(); G.position.set(ox, y, oz); G.rotation.y = r() * 6.28; sc.add(G); this.far(G, oz);
      if (k === 0) { gift(G, 0, 0, 1, gc[(r() * 5) | 0], 0); gift(G, 0.2, 0.08, 0.72, gc[(r() * 5) | 0], 0.7); if (r() < 0.5) gift(G, 0.07, -0.17, 0.85, gc[(r() * 5) | 0], 2); }
      else if (k === 1) { const m = GX.caneMat(), a = put(G, new T.Mesh(GX.caneGeo(), m), 0, 0, 0, 0, 0, 0.12), b = put(G, new T.Mesh(GX.caneGeo(), m), 0.04, 0, 0.03, 0, Math.PI, 0.12); a.castShadow = b.castShadow = true; put(G, box(0.09, 0.06, 0.03, GX.fig('#1d6b3c', 'cloth')), 0.02, 0.3, 0.03); }
      else if (k === 2) { // snowman, facing the road
        G.rotation.y = Math.atan2(p.x - ox, p.z - oz); const sn = GX.drift(), coal = once('coal', () => GX.fig('#17161a', 'leather')), tw = GX.woodTex(1, 1, '#5a4436');
        put(G, sph(0.17, sn, 3), 0, 0.13, 0).scale.y = 0.9; put(G, sph(0.125, sn, 3), 0, 0.33, 0).scale.y = 0.93; put(G, sph(0.088, sn, 3), 0, 0.5, 0);
        put(G, cone(0.017, 0.12, GX.fig('#e0701e', 'skin'), 9), 0, 0.5, 0.13, Math.PI / 2); [-1, 1].forEach(e => put(G, sph(0.012, coal, 1), e * 0.032, 0.53, 0.076)); for (let q = -2; q <= 2; q++) put(G, sph(0.007, coal, 0), q * 0.016, 0.462 + q * q * 0.0028, 0.08); [0.28, 0.34, 0.4].forEach(h => put(G, sph(0.011, coal, 1), 0, h, 0.122 - Math.abs(h - 0.34) * 0.12));
        [-1, 1].forEach(e => { put(G, cyl(0.006, 0.009, 0.24, tw, 5), e * 0.2, 0.4, 0, 0, 0, -e * 1.05); put(G, cyl(0.003, 0.005, 0.07, tw, 4), e * 0.3, 0.46, 0.01, 0.3, 0, -e * 0.3); });
        const hat = GX.fig('#1c1b20', 'cloth'); put(G, cyl(0.066, 0.07, 0.1, hat, 20), 0, 0.62, 0, -0.08); put(G, cyl(0.108, 0.108, 0.012, hat, 24), 0, 0.572, 0, -0.08); put(G, cyl(0.071, 0.071, 0.025, GX.fig('#b3141f', 'cloth'), 20), 0, 0.59, 0, -0.08); const sf = GX.fig('#b3141f', 'cloth'); put(G, tor(0.082, 0.024, sf), 0, 0.427, 0, Math.PI / 2); put(G, box(0.055, 0.15, 0.02, sf), 0.05, 0.35, 0.12, -0.12, 0, 0.12);
      } else { // a real fir, dressed for Christmas
        const s = 0.78, f = put(G, new T.Mesh(GX.firGeo((i + 1) % 3), GX.firMat()), 0, 0, 0); f.scale.setScalar(s); f.castShadow = true; const t = put(G, new T.Mesh(GX.trunkGeo(), GX.bark()), 0, 0, 0); t.scale.setScalar(s); G.rotation.y = 0;
        const wide = [0.52, 0.42, 0.6][(i + 1) % 3]; for (let q = 0; q < 30; q++) { const f = q / 30, a = q * 1.15, R = (wide * Math.pow(1 - f, 0.8) + 0.05) * s * 0.97; bulbs[q % 5].push([ox + Math.cos(a) * R, y + (0.17 + f * 1.13) * s, oz + Math.sin(a) * R, 1.0, 0]); }
        const st = once('starG', () => { const sh = new T.Shape(); for (let q = 0; q < 10; q++) { const a = q / 10 * 6.283 + Math.PI / 2, R = q % 2 ? 0.032 : 0.08; q ? sh.lineTo(Math.cos(a) * R, Math.sin(a) * R) : sh.moveTo(Math.cos(a) * R, Math.sin(a) * R); } const g = new T.ExtrudeGeometry(sh, {depth:0.012, bevelSize:0.008, bevelThickness:0.012, bevelSegments:1}); return g; }); put(G, new T.Mesh(st, wm), 0, 1.27 * s, 0); halo.push(new T.Vector3(ox, y + 1.27 * s, oz)); gift(G, 0.3, 0.2, 0.7, gc[i % 5], 0.5); gift(G, -0.22, 0.28, 0.6, gc[(i + 2) % 5], 1.2); this.lamp(ox, y + 0.6, oz + 0.35, '#ffb066', 0.8, 2.4);
      }
    }
    this.scatter(geo('bulbS', () => new T.IcosahedronGeometry(0.02, 0)), GX.bulb(), bulbs.flatMap((L, j) => L.map(b => [b[0], b[1], b[2], 1, 0, 1, 0, cols[j]])));
    const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(halo.flatMap(v => [v.x, v.y, v.z]), 3)); this.halo = new T.PointsMaterial({map:once('soft', () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let k = 0; k <= 10; k++) gr.addColorStop(k / 10, `rgba(255,255,255,${Math.pow(1 - k / 10, 3).toFixed(3)})`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return cTex(c); }), color:'#ff9a48', size:1.3, transparent:true, opacity:0.3, depthWrite:false, blending:T.AdditiveBlending}); sc.add(new T.Points(hg, this.halo));
  }
  buildCastle(){
    const f = this.tilePos(this.fin); this.castleAt = f;
    const C = new T.Group(); C.position.set(f.x, 0, f.z - 1.75); this.scene.add(C); this.far(C, f.z - 1.5, 12);
    const st = (a, b, c) => GX.stoneTex(a, b, c), roof = GX.roofTex('#6c5a78'), gold = once('brass', () => GX.fig('#c99a3c', 'gold')), win = once('winM', () => new T.MeshBasicMaterial({color:new T.Color('#ffb04a').multiplyScalar(1.9)})), wood = GX.woodTex(1, 1, '#c0906e'), sn = GX.drift(), merl = [], wins = [], red = GX.fig('#a81824', 'cloth', {side:T.DoubleSide}), flags = [];
    const wn = (x, y, z, ry, s) => wins.push([x, y, z, s || 1, ry || 0]);
    const wall = (x, z, w, h, d) => { put(C, new T.Mesh(new T.BoxGeometry(w, h, d), st(Math.max(1, Math.round(w * 1.1)), Math.max(1, Math.round(h * 1.1)))), x, h / 2 - 0.1, z); put(C, new T.Mesh(new T.BoxGeometry(w + 0.06, 0.08, d + 0.1), st(3, 1, '#cfcad6')), x, h - 0.1, z); const n = Math.round(w / 0.2); for (let i = 0; i < n; i++) [-1, 1].forEach(s => merl.push([x + (i + 0.5) / n * w - w / 2, h + 0.01, z + s * d / 2, 1, 0])); };
    const tower = (x, z, r, h, rh, wc) => {
      put(C, new T.Mesh(new T.CylinderGeometry(r, r * 1.12, h, 28), st(4, Math.round(h * 1.2))), x, h / 2 - 0.1, z); put(C, new T.Mesh(new T.CylinderGeometry(r * 1.2, r * 1.0, 0.18, 28), st(4, 1, '#cfcad6')), x, h - 0.12, z); put(C, new T.Mesh(new T.CylinderGeometry(r * 1.18, r * 1.18, 0.16, 28), st(4, 1)), x, h + 0.02, z);
      const pr = []; for (let k = 0; k <= 12; k++) { const t = k / 12; pr.push(new T.Vector2(Math.max(0.001, r * 1.34 * Math.pow(1 - t, 1.25)), h + 0.08 + rh * t)); } put(C, new T.Mesh(new T.LatheGeometry(pr, 28), roof), x, 0, z); put(C, new T.Mesh(new T.TorusGeometry(r * 1.31, 0.025, 8, 32), sn), x, h + 0.09, z, Math.PI / 2);
      put(C, cyl(0.01, 0.014, 0.34, gold, 6), x, h + rh + 0.2, z); put(C, sph(0.03, gold, 2), x, h + rh + 0.1, z);
      const fg = new T.PlaneGeometry(0.3, 0.13, 8, 1); fg.translate(0.15, 0, 0); put(C, new T.Mesh(fg, red), x, h + rh + 0.3, z).userData.live = 1; flags.push([fg, fg.attributes.position.array.slice(), x]);
      (wc || [0.45, 0.72]).forEach((u, k) => [-0.45, 0.45].forEach(a => { if ((k + (a > 0)) % 2 || h > 3) wn(x + Math.sin(a) * r * 1.05, h * u, z + Math.cos(a) * r * 1.05, a, 0.9); })); wn(x, h * 0.88, z + r * 1.04, 0, 1);
    };
    wall(-1.35, 0, 1.5, 1.05, 0.34); wall(1.35, 0, 1.5, 1.05, 0.34); wall(0, 0.05, 1.3, 1.45, 0.6);
    tower(-0.66, 0.2, 0.25, 1.95, 0.85); tower(0.66, 0.2, 0.25, 1.95, 0.85); tower(-2.15, -0.1, 0.4, 2.2, 1.15); tower(2.15, -0.1, 0.4, 2.45, 1.25);
    wall(0, -1.5, 2.3, 2.6, 1.3); tower(-1.15, -1.0, 0.33, 3.5, 1.3); tower(1.2, -1.1, 0.3, 3.1, 1.15); tower(0.1, -1.9, 0.52, 4.6, 1.75, [0.6, 0.72, 0.82]); tower(-0.6, -2.4, 0.26, 4.0, 1.1); tower(0.95, -2.3, 0.24, 3.7, 1.0);
    for (let i = -2; i <= 2; i++) [1.55, 2.05].forEach(y => wn(i * 0.38, y, -0.84, 0, 1.2));
    // the gate
    const ar = new T.Shape(); ar.moveTo(-0.27, 0); ar.lineTo(0.27, 0); ar.lineTo(0.27, 0.45); ar.absarc(0, 0.45, 0.27, 0, Math.PI); ar.lineTo(-0.27, 0); put(C, new T.Mesh(new T.ShapeGeometry(ar, 14), new T.MeshBasicMaterial({color:new T.Color('#ff8a30').multiplyScalar(1.1)})), 0, 0.02, 0.353); put(C, new T.Mesh(new T.TorusGeometry(0.29, 0.045, 8, 24, Math.PI), st(4, 1, '#cfcad6')), 0, 0.47, 0.36);
    [-1, 1].forEach(s => { put(C, new T.Mesh(new T.BoxGeometry(0.09, 0.5, 0.09), st(1, 1, '#cfcad6')), s * 0.29, 0.22, 0.36); const d = put(C, box(0.25, 0.62, 0.035, wood), s * 0.38, 0.31, 0.45, 0, s * 1.05); [0.12, 0.45].forEach(y => put(d, box(0.24, 0.03, 0.045, once('iron', () => GX.fig('#4a4650', 'steel'))), 0, y - 0.31, 0)); });
    for (let k = -3; k <= 3; k++) put(C, cyl(0.008, 0.008, 0.32, once('iron', () => GX.fig('#4a4650', 'steel')), 5), k * 0.075, 0.62, 0.362);
    [-1, 1].forEach(s => { const b = put(C, new T.Mesh(new T.PlaneGeometry(0.24, 0.7, 1, 1), red), s * 0.66, 1.15, 0.475); put(C, sph(0.05, gold, 2), s * 0.66, 1.2, 0.485).scale.z = 0.2; put(C, tor(0.15, 0.045, GX.fig('#2f5a34', 'fur')), s * 1.35, 0.72, 0.2); });
    put(C, tor(0.17, 0.055, GX.fig('#2f5a34', 'fur')), 0, 1.07, 0.38); put(C, box(0.12, 0.07, 0.03, red), 0, 0.92, 0.43);
    C.traverse(o => { if (o.isMesh) { o.castShadow = !o.material.isMeshBasicMaterial; o.receiveShadow = true; } });
    const X = C.position.x, Z = C.position.z, off = L => L.map(a => [a[0] + X, a[1], a[2] + Z, ...a.slice(3)]);
    this.scatter(geo('merl', () => new T.BoxGeometry(0.11, 0.13, 0.09)), st(1, 1), off(merl)); this.scatter(geo('cwin', () => { const s = new T.Shape(); s.moveTo(-0.04, -0.08); s.lineTo(0.04, -0.08); s.lineTo(0.04, 0.03); s.absarc(0, 0.03, 0.04, 0, Math.PI); return new T.ExtrudeGeometry(s, {depth:0.012, bevelEnabled:false}); }), win, off(wins), {cast:false, recv:false});
    this.anims.push(tt => { if (C.visible) flags.forEach(([g, b, x]) => { const a = g.attributes.position; for (let k = 0; k < a.count; k++) a.setZ(k, Math.sin(tt * 6 - b[k * 3] * 16 + x) * 0.12 * b[k * 3]); a.needsUpdate = true; }); });
    this.lamp(f.x, 0.75, f.z - 0.9, '#ff9a45', 2.4, 5.5); this.lamp(f.x - 1.5, 1.6, f.z - 0.7, '#ffa860', 1.4, 4); this.lamp(f.x + 1.5, 1.6, f.z - 0.7, '#ffa860', 1.4, 4);
    // the dragon that guards it
    const d = this.makeDragon(), Dg = d.D; Dg.scale.setScalar(0.55); Dg.userData.live = 1; Dg.userData.nosh = 1; this.scene.add(Dg); this.far(Dg, f.z - 2, -9);
    this.anims.push(tt => {
      if (!Dg.visible) return; const a = tt * 0.35, r = 3.4;
      Dg.position.set(f.x + Math.cos(a) * r, 4.6 + Math.sin(tt * 1.3) * 0.3, f.z - 3 + Math.sin(a) * r * 0.8); Dg.rotation.y = -a; Dg.rotation.z = 0.25;
      d.wings.forEach((W, i) => { W.rotation.z = (i ? 1 : -1) * Math.sin(tt * 5) * 0.6; }); d.tail.forEach((m, i) => { m.position.x = Math.sin(tt * 3 - i * 0.3) * 0.022 * (i + 1); });
    });
  }
  buildLabels(){
    const {REG} = this.cfg, b = this.bz;
    for (let j = 0; j < 6; j++) {
      const mid = (b[j] + b[j + 1]) / 2;
      let best = null; this.road.forEach(p => { if (Math.abs(p[1] - mid) < Math.abs(b[j] - b[j + 1]) / 2.5) { if (!best || Math.abs(p[0]) > Math.abs(best[0])) best = p; } });
      const side = best ? -Math.sign(best[0]) || 1 : 1;
      const s = labelSprite(REG[j].n); s.position.set(side * 3.4, 1.35 + this.hAt(side * 3.4, mid), best ? best[1] : mid); this.scene.add(s); (this.labels = this.labels || []).push(s); this.far(s, s.position.z);
    }
  }
  /* ---------- crossroads, rivers, shortcuts ---------- */
  signpost(i){
    const T0 = this.bd.tiles, t = T0[i], sc = this.bd.scs[t.fork - 1];
    const p = this.tilePos(i), a = this.tilePos(t.next[0]), b = this.tilePos(sc.nodes[0]);
    const dA = Math.atan2(a.x - p.x, a.z - p.z), dB = Math.atan2(b.x - p.x, b.z - p.z);
    let mid = (dA + dB) / 2; if (Math.abs(dA - dB) > Math.PI) mid += Math.PI;
    const px = p.x - Math.sin(mid) * 0.66, pz = p.z - Math.cos(mid) * 0.66, G = new T.Group(); G.position.set(px, 0, pz); this.scene.add(G); this.far(G, pz);
    put(G, cyl(0.03, 0.042, 1.02, GX.woodTex(1, 3, '#d9b08c'), 8), 0, 0.5, 0); put(G, sph(0.05, GX.drift(), 2), 0, 1.02, 0).scale.y = 0.6;
    [[dA, '#c9a37c', 0.78], [dB, SC_COL[sc.kind], 0.6]].forEach(([d, c, h]) => {
      const arm = new T.Group(); arm.position.y = h; arm.rotation.y = d - Math.PI / 2; G.add(arm); const m = GX.woodTex(1, 1, c);
      put(arm, new T.Mesh(geo('armG', () => { const s = new T.Shape(); s.moveTo(-0.06, -0.055); s.lineTo(0.38, -0.055); s.lineTo(0.48, 0); s.lineTo(0.38, 0.055); s.lineTo(-0.06, 0.055); const g = new T.ExtrudeGeometry(s, {depth:0.022, bevelSize:0.004, bevelThickness:0.004, bevelSegments:1}), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setXY(k, u.getX(k) * 2, u.getY(k) * 2); return g; }), m), 0, 0, 0.03); put(arm, box(0.46, 0.022, 0.04, GX.drift()), 0.18, 0.066, 0.04);
    });
    G.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const s = labelSprite(sc.name); s.scale.set(2.1, 0.4, 1); s.position.set(px, 1.35, pz); this.scene.add(s); (this.labels = this.labels || []).push(s); this.far(s, pz);
    this.anims.push(tt => { s.position.y = 1.35 + Math.sin(tt * 1.6 + i) * 0.05; });
  }
  bandPts(f, x0, x1){ const out = []; for (let x = x0; x <= x1; x += 6) out.push([this.X(x), this.Z(f(x))]); return out; }
  crossings(pts){
    // where the main road crosses a band polyline: returns [{x,z,ang}]
    const out = [], R0 = this.road;
    for (let i = 0; i < R0.length - 1; i += 1) {
      const [ax, az] = R0[i], [bx, bz] = R0[i + 1];
      for (let j = 0; j < pts.length - 1; j++) {
        const [cx, cz] = pts[j], [dx, dz] = pts[j + 1];
        const den = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx); if (Math.abs(den) < 1e-9) continue;
        const u = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / den, v = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / den;
        if (u >= 0 && u <= 1 && v >= 0 && v <= 1) { const x = ax + (bx - ax) * u, z = az + (bz - az) * u; if (!out.some(o => Math.hypot(o.x - x, o.z - z) < 1)) out.push({x, z, ang:Math.atan2(bx - ax, bz - az)}); }
      }
    }
    return out;
  }
  bridge(x, z, ang, len){
    const G = new T.Group(), pl = GX.woodTex(2, 1, '#e8c4a0'), dk = GX.woodTex(1, 1, '#c49a7a'); G.position.set(x, 0, z); G.rotation.y = ang; this.scene.add(G); this.far(G, z, 1);
    const n = Math.round(len / 0.13);
    for (let k = 0; k < n; k++) { const f = k / (n - 1) - 0.5, h = 0.05 + Math.cos(f * Math.PI) * 0.09; put(G, box(0.86, 0.035, 0.115, k % 2 ? pl : dk), Math.sin(k * 5) * 0.012, h, f * len, 0, Math.sin(k * 3) * 0.02); }
    [-1, 1].forEach(s => {
      for (let k = 0; k <= 4; k++) { const f = k / 4 - 0.5, h = Math.cos(f * Math.PI) * 0.09; put(G, cyl(0.024, 0.028, 0.36, dk, 7), s * 0.42, 0.2 + h, f * len); put(G, sph(0.034, GX.drift(), 1), s * 0.42, 0.385 + h, f * len).scale.y = 0.55; }
      put(G, box(0.032, 0.032, len * 1.0, dk), s * 0.42, 0.36, 0); put(G, box(0.04, 0.018, len * 0.98, GX.drift()), s * 0.42, 0.383, 0);
    });
    G.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return G;
  }
  buildWater(){
    const bd = this.bd;
    if (bd.river) {
      const pts = this.bandPts(bd.riverY, -160, 560);
      this.ribbon(1.5, 0.035, null, pts, {follow:true, mat:GX.water('river')});
      this.crossings(pts).forEach(c => this.bridge(c.x, c.z, c.ang, 1.35));
    }
    if (bd.lava) {
      const L = bd.lava, f = x => L.y + 10 * Math.sin(x / 30), pts = this.bandPts(f, L.x0, L.x1 + 160);
      this.ribbon(1.15, 0.035, null, pts, {follow:true, mat:GX.water('ice')});
      const mid = pts[Math.floor(pts.length / 4)]; this.lamp(mid[0], 0.6, mid[1], '#6fc4ff', 1.2, 4);
      const n = 30, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), seeds = [];
      for (let k = 0; k < n; k++) seeds.push([Math.random(), Math.random() * 3]);
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const em = new T.Points(g, new T.PointsMaterial({map:dotTex(), color:'#d6f0ff', size:0.06, transparent:true, blending:T.AdditiveBlending, depthWrite:false})); em.frustumCulled = false; this.scene.add(em); this.far(em, mid[1]);
      this.anims.push(tt => {
        if (!em.visible) return; for (let k = 0; k < n; k++) { const [u, o] = seeds[k], q = pts[Math.floor(u * (pts.length - 1))], life = (tt * 0.4 + o) % 1.6; pos.set([q[0] + Math.sin(k) * 0.3, 0.05 + life * 0.9, q[1] + Math.cos(k * 3) * 0.3], k * 3); }
        g.attributes.position.needsUpdate = true;
      });
      this.crossings(pts).forEach(c => this.bridge(c.x, c.z, c.ang, 1.4));
    }
  }
  buildShortcuts(){
    (this.bd.scs || []).forEach(sc => {
      const pts = sc.dense.map(p => [this.X(p[0]), this.Z(p[1])]), A = pts[0], B = pts[pts.length - 1];
      const ang = Math.atan2(B[0] - A[0], B[1] - A[1]), len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const nx = Math.cos(ang), nz = -Math.sin(ang); // sideways
      const along = (f, side, d) => [A[0] + (B[0] - A[0]) * f + nx * side * d, A[1] + (B[1] - A[1]) * f + nz * side * d];
      if (sc.kind === 'trail') {
        this.ribbon(1.15, 0.018, null, pts, {mat:GX.path('trail')});
        const caps = [M('#4ff0ff', GLOW('#2bc8ff')), M('#ff7ad9', GLOW('#e04fc0'))];
        const n = Math.max(4, Math.round(len / 0.45));
        for (let k = 0; k <= n; k++) [-1, 1].forEach(s => {
          const [x, z] = along(k / n, s, 0.45 + ((k * 7) % 3) * 0.06); const g = new T.Group(); g.position.set(x, this.hAt(x, z), z); this.scene.add(g); this.far(g, z);
          const sz = 0.7 + ((k * 13 + s) % 5) * 0.12; g.scale.setScalar(sz);
          put(g, cyl(0.02, 0.025, 0.1, '#f2ead0', 6), 0, 0.05, 0); put(g, hemi(0.06, caps[(k + (s > 0 ? 1 : 0)) % 2]), 0, 0.09, 0);
        });
        this.anims.push(tt => { caps.forEach((m, j) => m.emissiveIntensity = 0.6 + Math.sin(tt * 2.2 + j * 2) * 0.4); });
        // leafy arch at the entrance
        [A, B].forEach(P0 => { const G = new T.Group(); G.position.set(P0[0], 0, P0[1]); G.rotation.y = ang; this.scene.add(G); this.far(G, P0[1]); const fu = GX.fig('#2f5a34', 'fur'), wn = once('winM', () => new T.MeshBasicMaterial({color:new T.Color('#ffb04a').multiplyScalar(1.9)})); [-0.56, 0.56].forEach(x => put(G, cyl(0.03, 0.04, 0.6, GX.woodTex(1, 2, '#c49a7a'), 7), x, 0.25, 0)); put(G, tor(0.56, 0.055, fu, Math.PI), 0, 0.5, 0); for (let q = 0; q <= 10; q++) { const a = q / 10 * Math.PI; put(G, sph(0.018, wn, 1), Math.cos(a) * 0.56, 0.5 + Math.sin(a) * 0.56, 0.05); } });
      } else if (sc.kind === 'mine') {
        this.ribbon(1.2, 0.018, null, pts, {mat:GX.path('mine')});
        // rails
        [-0.12, 0.12].forEach(o => this.ribbon(0.03, 0.05, null, pts.map(p => [p[0] + nx * o, p[1] + nz * o]), {mat:once('rail', () => GX.fig('#8b929c', 'steel', {side:T.DoubleSide}))}));
        [A, B].forEach(P0 => {
          const G = new T.Group(); G.position.set(P0[0], 0, P0[1]); G.rotation.y = ang; this.scene.add(G);
          this.far(G, P0[1]); const wd = GX.woodTex(1, 1, '#c49a7a'); [-0.56, 0.56].forEach(x => put(G, box(0.13, 1.0, 0.14, wd), x, 0.45, 0)); put(G, box(1.4, 0.13, 0.17, wd), 0, 0.98, 0); put(G, box(1.42, 0.04, 0.19, GX.drift()), 0, 1.06, 0);
          [-1, 1].forEach(q => put(G, new T.Mesh(GX.rockGeo(), GX.boulder()), q * 0.95, 0.2, 0, 0, q, 0).scale.setScalar(2.1));
          G.traverse(o => { if (o.isMesh) o.castShadow = true; });
        });
        const flames = [], n = Math.max(2, Math.round(len / 0.9));
        for (let k = 1; k < n; k++) { const s = k % 2 ? 1 : -1, [x, z] = along(k / n, s, 0.42), y0 = this.hAt(x, z); put(this.scene, cyl(0.02, 0.025, 0.42, '#4a2e1a', 5), x, y0 + 0.21, z); flames.push(put(this.scene, new T.Mesh(geo('flm', () => { const g = new T.SphereGeometry(0.035, 8, 8); g.scale(1, 2, 1); return g; }), once('flmM', () => new T.MeshBasicMaterial({color:new T.Color('#ff9a30').multiplyScalar(2.6)}))), x, y0 + 0.48, z)); this.lamp(x, y0 + 0.5, z, '#ff9040', 1.0, 3); }
        
        this.anims.push(tt => { flames.forEach((f, j) => { const k = 0.85 + Math.sin(tt * 13 + j * 2.1) * 0.15 + Math.sin(tt * 23 + j) * 0.08; f.scale.set(k, 1.1 * k + 0.1, k); }); });
      } else {
        // rope bridge
        const n = Math.round(len / 0.14);
        for (let k = 0; k <= n; k++) { const f = k / n, [x, z] = along(f, 0, 0), sag = Math.sin(f * Math.PI) * -0.06; const pl = put(this.scene, box(0.8, 0.03, 0.1, GX.woodTex(1, 1, k % 3 ? '#e8c4a0' : '#c49a7a')), x, 0.16 + sag, z, 0, ang, 0); pl.receiveShadow = true; this.far(pl, z); }
        [-1, 1].forEach(s => {
          const rp = []; for (let k = 0; k <= 24; k++) { const f = k / 24, [x, z] = along(f, s, 0.41); rp.push([x, z, 0.4 + Math.sin(f * Math.PI) * -0.08]); }
          for (let k = 0; k < rp.length - 1; k++) { const a = rp[k], b = rp[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const r = put(this.scene, box(0.022, 0.022, l, once('rope', () => GX.fig('#a88758', 'hair'))), (a[0] + b[0]) / 2, (a[2] + b[2]) / 2, (a[1] + b[1]) / 2, 0, ang, 0); r.rotation.x = Math.atan2(a[2] - b[2], l); }
          [0, 1].forEach(f => { const [x, z] = along(f, s, 0.41); put(this.scene, cyl(0.035, 0.045, 0.6, GX.woodTex(1, 2, '#c49a7a'), 8), x, 0.27, z); });
        });
      }
    });
  }
  buildAmbience(){
    // a little life in the air of each region
    const MODES = [
      {c:'#ffe9d6', n:150, size:0.05, mode:'snow'},
      {c:'#fff4ea', n:170, size:0.055, mode:'snow'},
      {c:'#ffffff', n:140, size:0.05, mode:'snow'},
      {c:'#ffffff', n:180, size:0.055, mode:'snow'},
      {c:'#dff3ff', n:60, size:0.09, mode:'ember', add:true},
      {c:'#9ff7ff', n:70, size:0.1, mode:'firefly', add:true}
    ];
    this.amb = MODES.map((m, j) => {
      const z0 = this.bz[j], z1 = this.bz[j + 1], g = new T.BufferGeometry(), pos = new Float32Array(m.n * 3), seed = [];
      for (let k = 0; k < m.n; k++) seed.push([Math.random() * 12 - 6, Math.random(), z1 + Math.random() * (z0 - z1), Math.random() * 6.28]);
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const mat = new T.PointsMaterial({map:dotTex(), color:m.c, size:m.size, transparent:true, opacity:m.op || 0.9, depthWrite:false, blending:m.add ? T.AdditiveBlending : T.NormalBlending});
      const pts = new T.Points(g, mat); pts.frustumCulled = false; this.scene.add(pts);
      return {m, g, pos, seed, mat};
    });
  }
  updateAmbience(tt){
    const fz = this.focus.z;
    this.amb && this.amb.forEach(({m, g, pos, seed, mat}, j) => {
      const z0 = this.bz[j], z1 = this.bz[j + 1];
      if (fz - 9 > z0 || fz + 9 < z1) return; // not near the camera
      for (let k = 0; k < seed.length; k++) {
        const [x, u, z, ph] = seed[k]; let px = x, py, pz = z;
        if (m.mode === 'snow') { py = 3 - ((u * 3 + tt * 0.35) % 3); px += Math.sin(tt + ph) * 0.2; }
        else if (m.mode === 'ember') { py = (u * 2.2 + tt * 0.3) % 2.2; px += Math.sin(tt * 1.5 + ph) * 0.15; }
        else if (m.mode === 'firefly') { py = 0.3 + u * 0.9 + Math.sin(tt * 1.7 + ph) * 0.15; px += Math.sin(tt * 0.6 + ph) * 0.35; pz += Math.cos(tt * 0.5 + ph) * 0.35; }
        else if (m.mode === 'mist') { py = 0.15 + u * 0.25; px = ((x + 6 + tt * 0.15 * (0.5 + u)) % 12) - 6; }
        else { py = 0.25 + u * 1.2 + Math.sin(tt * 0.9 + ph) * 0.12; px = ((x + 6 + tt * 0.12) % 12) - 6; pz += Math.sin(tt * 0.4 + ph) * 0.2; }
        pos[k * 3] = px; pos[k * 3 + 1] = py + this.hF(px, pz); pos[k * 3 + 2] = pz;
      }
      g.attributes.position.needsUpdate = true;
      if (m.mode === 'firefly') mat.opacity = 0.55 + Math.sin(tt * 3) * 0.35;
    });
  }
  /* ---------- magic: dragon, creatures, aurora, sparks, traps ---------- */
  buildMagic(){
    // shared spark pool (additive points)
    const N = 900, g = new T.BufferGeometry(), pos = new Float32Array(N * 3).fill(-99), col = new Float32Array(N * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    const mat = new T.PointsMaterial({map:dotTex(), size:0.15, vertexColors:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending});
    const pts = new T.Points(g, mat); pts.frustumCulled = false; this.scene.add(pts);
    this.sp = {N, g, pos, col, i:0, life:new Float32Array(N), max:new Float32Array(N).fill(1), vel:new Float32Array(N * 3), c:new Float32Array(N * 3), grav:new Float32Array(N)};
    this.nextDragon = 14 + Math.random() * 10;
    this.buildCreatures(); this.buildAurora();
  }
  spark(x, y, z, vx, vy, vz, life, color, grav){
    const s = this.sp, k = s.i; s.i = (s.i + 1) % s.N; const c = this.tmpC || (this.tmpC = new T.Color()); c.set(color);
    s.pos[k * 3] = x; s.pos[k * 3 + 1] = y; s.pos[k * 3 + 2] = z; s.vel[k * 3] = vx; s.vel[k * 3 + 1] = vy; s.vel[k * 3 + 2] = vz;
    s.life[k] = life; s.max[k] = life; s.c[k * 3] = c.r; s.c[k * 3 + 1] = c.g; s.c[k * 3 + 2] = c.b; s.grav[k] = grav || 0;
  }
  updateMagic(dt, tt){
    const s = this.sp; if (!s) return;
    for (let k = 0; k < s.N; k++) {
      if (s.life[k] <= 0) { if (s.pos[k * 3 + 1] > -50) { s.pos[k * 3 + 1] = -99; s.col[k * 3] = s.col[k * 3 + 1] = s.col[k * 3 + 2] = 0; } continue; }
      s.life[k] -= dt; const f = Math.max(0, s.life[k] / s.max[k]);
      s.vel[k * 3 + 1] -= s.grav[k] * dt;
      s.pos[k * 3] += s.vel[k * 3] * dt; s.pos[k * 3 + 1] += s.vel[k * 3 + 1] * dt; s.pos[k * 3 + 2] += s.vel[k * 3 + 2] * dt;
      s.col[k * 3] = s.c[k * 3] * f; s.col[k * 3 + 1] = s.c[k * 3 + 1] * f; s.col[k * 3 + 2] = s.c[k * 3 + 2] * f;
    }
    s.g.attributes.position.needsUpdate = true; s.g.attributes.color.needsUpdate = true;
    this.updateCreatures(dt, tt); this.updateAurora(tt); this.updateDragon(dt, tt); this.updateTraps(tt); this.updateHazards(dt, tt); this.updateGifts(tt); this.updateSleigh(dt, tt); this.updateBlizzard(dt, tt);
    // a dragon passes by every now and then
    this.nextDragon -= dt;
    if (this.nextDragon <= 0) { this.nextDragon = 45 + Math.random() * 40; if (!this.dragonFly) this.dragon(); }
  }
  /* --- the dragon --- */
  makeDragon(){
    MODE = 'dragon'; const D = new T.Group(), red = '#8a1f1c', dark = '#4a1113', belly = '#c9964e', gold = '#c9a24a';
    const body = put(D, sph(0.34, red, 3), 0, 0, 0); body.scale.set(0.95, 0.85, 1.7);
    put(D, sph(0.26, belly, 3), 0, -0.1, 0.05).scale.set(0.9, 0.7, 1.5);
    const neck = [], tail = [];
    for (let k = 0; k < 7; k++) neck.push(put(D, sph(0.22 - k * 0.014, red, 2), 0, 0.09 + k * 0.05, 0.42 + k * 0.105));
    const head = new T.Group(); head.position.set(0, 0.46, 1.2); D.add(head);
    put(head, sph(0.17, red, 3), 0, 0, 0).scale.set(0.95, 0.85, 1.3);
    put(head, sph(0.1, red, 3), 0, -0.02, 0.26).scale.set(0.95, 0.7, 1.7); [-1, 1].forEach(q => { put(head, sph(0.025, dark, 1), q * 0.05, 0.04, 0.39); for (let t = 0; t < 4; t++) put(head, cone(0.01, 0.045, '#f3ecd8', 6), q * (0.075 - t * 0.008), -0.075, 0.2 + t * 0.06, Math.PI); });
    put(head, box(0.17, 0.04, 0.26, dark), 0, -0.1, 0.2);
    [-1, 1].forEach(s => { put(head, sph(0.04, '#ffe27a', 0, GLOW('#ffb000')), s * 0.13, 0.08, 0.1); put(head, cone(0.04, 0.26, gold, 6), s * 0.1, 0.17, -0.08, -0.7, 0, s * 0.25); });
    for (let k = 0; k < 15; k++) tail.push(put(D, sph(0.235 - k * 0.0135, red, 2), 0, 0, -0.42 - k * 0.118));
    const tip = put(D, cone(0.1, 0.24, gold, 6), 0, 0, -2.25, -Math.PI / 2);
    for (let k = 0; k < 6; k++) put(D, cone(0.05, 0.14, gold, 5), 0, 0.2 - k * 0.012, 0.2 - k * 0.38);
    const wings = [-1, 1].map(s => {
      const W = new T.Group(); W.position.set(s * 0.22, 0.22, 0.25); D.add(W);
      const m = new T.Mesh(wingGeo(), GX.fig('#7a1a1a', 'leather', {side:T.DoubleSide, emissive:'#2a0406'})); m.rotation.x = -Math.PI / 2; m.scale.set(s * 2.9, 2.9, 2.9); m.castShadow = true; W.add(m); [[0.46, 0.28], [0.46, -0.06], [0.24, -0.18]].forEach(([a, b]) => { const l = Math.hypot(a, b) * 2.9, B = put(W, cyl(0.012, 0.03, l, dark, 8), s * a * 1.45, 0.012, -b * 1.45); B.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(s * a, 0, -b).normalize()); });
      return W;
    });
    MODE = ''; slim(D, tail); return {D, wings, neck:[], tail, head};
  }
  dragon(){
    if (this.dragonFly || this.trDragon || this.dead) return;
    if (!this.dr) { this.dr = this.makeDragon(); this.dr.D.scale.setScalar(0.7); }
    const side = Math.random() < 0.5 ? -1 : 1;
    this.dragonFly = {k:0, dur:11, side, z:-2.0 - Math.random() * 1.0, breath:0.3 + Math.random() * 0.06};
    this.scene.add(this.dr.D); this.cfg.onDragon && this.cfg.onDragon();
  }
  updateDragon(dt, tt){
    const f = this.dragonFly; if (!f) return;
    f.k += dt / f.dur; const k = f.k, d = this.dr, D = d.D;
    if (k >= 1) { this.scene.remove(D); this.dragonFly = null; this.fireLight.intensity = 0; return; }
    const x = f.side * (-7.5 + 15 * k), y = 1.0 + Math.sin(k * Math.PI) * 0.5 + Math.sin(k * 9) * 0.1, z = f.z + Math.sin(k * Math.PI * 2) * 0.6;
    D.position.set(this.focus.x + x, y, this.focus.z + z);
    D.rotation.y = f.side > 0 ? Math.PI / 2 : -Math.PI / 2; D.rotation.z = Math.sin(k * 9) * 0.08; D.rotation.x = Math.cos(k * Math.PI * 2) * 0.1;
    d.wings.forEach((W, i) => { W.rotation.z = (i ? 1 : -1) * Math.sin(tt * 7.5) * 0.65; });
    d.tail.forEach((m, i) => { m.position.x = Math.sin(tt * 4 - i * 0.3) * 0.022 * (i + 1); });
    d.neck.forEach((m, i) => { m.position.y = 0.09 + i * 0.05 + Math.sin(tt * 3) * 0.007 * i; });
    d.head.rotation.x = (k > f.breath && k < f.breath + 0.26) ? 0.5 : Math.sin(tt * 2) * 0.05;
    // breathe fire: down and forward
    const breathing = k > f.breath && k < f.breath + 0.26;
    if (breathing) {
      const m = d.head.localToWorld(new T.Vector3(0, -0.05, 0.42)), dir = f.side * 2.3;
      for (let j = 0; j < 9; j++) {
        const sp = 0.7 + Math.random() * 0.7;
        this.spark(m.x, m.y, m.z, dir * sp * 0.6 + (Math.random() - 0.5) * 0.6, -1.2 * sp + (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.8, 0.9 + Math.random() * 0.7, ['#fff1a0', '#ffb830', '#ff6a1a', '#ff3b12'][j % 4], -0.2);
      }
      this.fireLight.position.copy(m).add(new T.Vector3(f.side * 0.6, -0.6, 0)); this.fireLight.intensity = 2.4 + Math.random() * 1.2;
      // flames lick the snowy ground
      if (Math.random() < 0.5) { const gx = m.x + f.side * (0.8 + Math.random() * 1.6), gz = m.z + (Math.random() - 0.5) * 0.7; this.spark(gx, this.hF(gx, gz) + 0.05, gz, (Math.random() - 0.5) * 0.4, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 0.4, 0.9, '#ff7a22', -0.3); }
    } else this.fireLight.intensity *= 0.8;
    // embers drift behind its wings
    if (Math.random() < 0.35) this.spark(D.position.x, D.position.y - 0.2, D.position.z, (Math.random() - 0.5) * 0.3, -0.3, (Math.random() - 0.5) * 0.3, 1.2, '#ffcf6a', 0.1);
  }
  /* --- magical creatures --- */
  quad(o){
    const G = new T.Group(), c = o.c, legs = [];
    put(G, box(0.2, 0.18, 0.46, c), 0, 0.26, 0);
    const head = put(G, box(0.15, 0.15, 0.18, c), 0, 0.4, 0.3);
    put(head, box(0.09, 0.07, 0.1, o.snout || c), 0, -0.04, 0.12);
    if (o.nose) put(head, sph(0.03, '#ff3030', 0, GLOW('#ff2020')), 0, -0.03, 0.19);
    [[-1, 0.18], [1, 0.18], [-1, -0.18], [1, -0.18]].forEach(([sx, sz]) => { const L = new T.Group(); L.position.set(sx * 0.07, 0.18, sz); G.add(L); put(L, box(0.05, 0.18, 0.05, o.leg || c), 0, -0.09, 0); legs.push(L); });
    const tl = put(G, o.tailBall ? sph(0.07, o.tailC || '#fff', 0) : box(0.05, 0.05, o.tailL || 0.16, o.tailC || c), 0, 0.3, -0.28);
    if (o.ears) [-1, 1].forEach(s => put(head, box(0.04, o.ears, 0.03, o.earC || c), s * 0.055, 0.1 + o.ears / 2 - 0.03, -0.02, 0, 0, s * (o.earTilt || 0.15)));
    if (o.antlers) [-1, 1].forEach(s => { put(head, cyl(0.012, 0.016, 0.22, '#d8c8a0', 5), s * 0.05, 0.17, -0.03, 0, 0, s * 0.4); put(head, cyl(0.01, 0.012, 0.12, '#d8c8a0', 5), s * 0.12, 0.2, 0.0, 0.5, 0, s * 0.9); });
    if (o.horn) { put(head, cone(0.025, 0.2, '#ffe9a0', 6, GLOW('#ffcf5a')), 0, 0.16, 0.06, 0.3); [0, 1, 2].forEach(i => put(G, box(0.05, 0.05, 0.08, ['#ff7ad9', '#7df3ff', '#a6ff7a'][i]), 0, 0.37 - i * 0.03, 0.18 - i * 0.1, 0.3)); }
    return {G, legs, head, tl};
  }
  wisp(c){ const G = new T.Group(); put(G, sph(0.07, c, 1, GLOW(c)), 0, 0.3, 0); put(G, sph(0.12, c, 1, {transparent:true, opacity:0.25, emissive:c, emissiveIntensity:1}), 0, 0.3, 0); return {G, legs:[], head:null, tl:null, wisp:true}; }
  /* a more natural animal: ellipsoid body, two-segment legs, neck and head with eyes, ears and tail */
  animal(o){
    const rr = Math.random, tint = c => new T.Color(c).offsetHSL((rr() - 0.5) * 0.015, (rr() - 0.5) * 0.06, (rr() - 0.5) * 0.07).getStyle();
    const c = tint(o.c), belly = o.belly || c, sock = o.sock || o.c, G = new T.Group(), body = new T.Group(); G.add(body);
    MODE = 'animal'; const br = o.br || 0.12, ln = o.len || 1.6, H = o.leg || 0.26, hy = H + br * 0.45, fz = br * ln * 0.62;
    const bm = put(body, sph(br, c, 2), 0, hy, 0); bm.scale.set(0.9, 0.86, ln);
    const rump = put(body, sph(br * 1.04, c, 2), 0, hy + br * 0.04, -fz * 0.8); rump.scale.set(0.92, 0.92, 1);
    const chest = put(body, sph(br * 0.98, c, 2), 0, hy, fz * 0.85); chest.scale.set(0.9, 0.98, 1);
    const bl = put(body, sph(br * 0.92, belly, 2), 0, hy - br * 0.3, 0); bl.scale.set(0.75, 0.55, ln * 0.95);
    const legs = [], knees = [], ul = H * 0.5, ll = H * 0.5;
    [[-1, fz, 0.9], [1, fz, 0.9], [-1, -fz * 0.95, 1.15], [1, -fz * 0.95, 1.15]].forEach(([sx, z, th]) => {
      const hip = new T.Group(); hip.position.set(sx * br * 0.55, H, z); body.add(hip);
      put(hip, cyl(br * 0.36 * th, br * 0.24, ul, c, 8), 0, -ul / 2, 0);
      const kn = new T.Group(); kn.position.y = -ul; hip.add(kn);
      put(kn, cyl(br * 0.2, br * 0.14, ll, sock, 8), 0, -ll / 2, 0);
      put(kn, box(br * 0.26, br * 0.18, br * 0.34, o.hoof || '#2a2420'), 0, -ll, br * 0.04);
      legs.push(hip); knees.push(kn);
    });
    // neck and head
    const nl = o.nl || 0.16, nang = o.nang || 0.9, N = new T.Group(); N.position.set(0, hy + br * 0.3, fz * 1.1); N.rotation.x = nang; body.add(N);
    put(N, cap(br * 0.42, nl, c), 0, nl / 2, 0).scale.set(0.9, 1, 1);
    const hr = o.hr || 0.062, head = new T.Group(); head.position.y = nl; N.add(head);
    const sk = put(head, sph(hr, c, 2), 0, 0, hr * 0.5); sk.scale.set(0.85, 0.9, 1.25);
    const sn = put(head, sph(hr * 0.62, o.snout || c, 2), 0, -hr * 0.28, hr * 1.55); sn.scale.set(0.8, 0.75, (o.snL || 1.35));
    put(head, sph(hr * 0.2, o.nose || '#2b2020', 1, o.noseGlow ? GLOW(o.nose) : undefined), 0, -hr * 0.12, hr * 1.55 + hr * 0.62 * (o.snL || 1.35) * 0.9);
    [-1, 1].forEach(sd => { put(head, sph(hr * 0.17, '#120d0d', 1), sd * hr * 0.62, hr * 0.22, hr * 1.0); put(head, sph(hr * 0.05, '#ffffff', 0), sd * hr * 0.66, hr * 0.28, hr * 1.12); });
    const ears = [];
    [-1, 1].forEach(sd => {
      const e = new T.Group(); e.position.set(sd * hr * 0.5, hr * 0.78, hr * 0.15); head.add(e);
      const el = o.ears || 0.07, em = put(e, o.earShape === 'cone' ? cone(hr * 0.34, el, o.earC || c, 8) : sph(hr * 0.3, o.earC || c, 1), 0, el * 0.5, 0);
      if (o.earShape !== 'cone') em.scale.set(0.55, el / (hr * 0.6), 0.3);
      e.rotation.z = -sd * (o.earTilt != null ? o.earTilt : 0.5); e.userData.base = e.rotation.z; ears.push(e);
    });
    if (o.antlers) [-1, 1].forEach(sd => { const a = new T.Group(); a.position.set(sd * hr * 0.4, hr * 0.85, -hr * 0.2); a.rotation.set(-0.3, 0, -sd * 0.35); head.add(a); put(a, cyl(0.009, 0.014, 0.2, '#cdbb92', 6), 0, 0.1, 0); [[0.07, 0.6], [0.13, 0.5], [0.18, 0.4]].forEach(([y, an]) => put(a, cyl(0.005, 0.009, 0.08, '#cdbb92', 5), sd * 0.03, y, 0.015, 0.2, 0, -sd * an)); });
    if (o.horn) { put(head, cone(0.016, 0.17, '#ffe9a0', 8, GLOW('#ffcf5a')), 0, hr * 1.35, hr * 0.7, 0.28); }
    if (o.mane) for (let k = 0; k < 6; k++) put(N, sph(0.028, o.mane[k % o.mane.length], 1), 0, nl * (0.1 + k * 0.17), -br * 0.4).scale.set(0.6, 1.1, 0.9);
    if (o.mane) { const fl = put(head, sph(0.03, o.mane[0], 1), 0, hr * 1.0, hr * 0.2); fl.scale.set(0.6, 1.2, 1); }
    // tail
    const tl = new T.Group(); tl.position.set(0, hy + br * 0.15, -fz * 1.55); body.add(tl);
    if (o.tail === 'bush') { const t1 = put(tl, cap(br * 0.42, br * 1.4, o.tailC || c), 0, -br * 0.25, -br * 0.55, 1.1); t1.scale.set(1, 1, 1); put(tl, sph(br * 0.36, '#fff4e6', 1), 0, -br * 0.65, -br * 1.35); }
    else if (o.tail === 'ball') put(tl, sph(br * 0.34, o.tailC || '#fff', 1), 0, 0, -br * 0.15);
    else if (o.tail === 'flow') { put(tl, cap(br * 0.2, br * 2.2, o.tailC || c), 0, -br * 1.0, -br * 0.4, 0.25); put(tl, sph(br * 0.3, o.tailC || c, 1), 0, -br * 2.0, -br * 0.55).scale.set(0.7, 1.4, 0.7); }
    else { put(tl, cone(br * 0.24, br * 0.6, o.tailC || c, 7), 0, 0, -br * 0.3, -1.3); }
    if (o.chestC) { const cp = put(body, sph(br * 0.6, o.chestC, 1), 0, hy - br * 0.05, fz * 1.1 + br * 0.45); cp.scale.set(0.8, 1, 0.7); }
    MODE = ''; slim(G, []); return {G, body, legs, knees, head, N, nang, ears, tl, hb:-nang + 0.18, br, hop:!!o.hop, wag:o.tail === 'bush'};
  }
  buildCreatures(){
    const types = [
      {n:'reindeer', mk:i => this.animal({c:'#8a6240', belly:'#d9c7a6', sock:'#6b4a30', snout:'#d8c7ab', antlers:1, ears:0.07, earC:'#8a6240', leg:0.27, len:1.7, nl:0.15, nang:0.85, nose:i === 0 ? '#ff3030' : '#2b2020', noseGlow:i === 0, tail:'tuft', tailC:'#f5efe6', chestC:'#efe6d6'}), sc:1.15, col:'#ffd9a0', speed:0.7, n0:2},
      {n:'bunny', mk:() => this.animal({c:'#f1ece4', belly:'#fff', sock:'#e9e2d6', snout:'#fff6f0', nose:'#e8a0a0', br:0.075, len:1.25, leg:0.07, nl:0.05, nang:0.6, hr:0.05, ears:0.15, earC:'#efe7da', earTilt:0.12, tail:'ball', snL:0.9, hop:1}), sc:1.1, col:'#ffffff', speed:1.0, hop:1, n0:2},
      {n:'fox', mk:() => this.animal({c:'#d9692a', belly:'#fff1e0', sock:'#2e1d14', snout:'#f3e3d0', ears:0.07, earShape:'cone', earC:'#2e1d14', earTilt:0.1, leg:0.15, br:0.085, len:1.9, nl:0.08, nang:0.7, hr:0.05, snL:1.7, tail:'bush', tailC:'#d9692a'}), sc:1.25, col:'#ffb070', speed:0.9, n0:1},
      {n:'unicorn', mk:() => this.animal({c:'#faf7ff', belly:'#ece4f7', sock:'#ece4f7', hoof:'#d8cce6', horn:1, ears:0.06, earTilt:0.15, leg:0.34, br:0.13, len:1.75, nl:0.22, nang:0.62, hr:0.06, snL:1.4, tail:'flow', tailC:'#ff9ae0', mane:['#ff9ae0', '#9ae8ff']}), sc:1.0, col:'#ffb0ec', speed:0.65, n0:2},
      {n:'wisp', mk:() => this.wisp('#8ff6ff'), sc:1.1, col:'#8ff6ff', speed:0.55},
      {n:'unicorn', mk:() => this.animal({c:'#f6fbff', belly:'#e3eef7', sock:'#e3eef7', hoof:'#cfdde8', horn:1, ears:0.06, earTilt:0.15, leg:0.34, br:0.13, len:1.75, nl:0.22, nang:0.62, hr:0.06, snL:1.4, tail:'flow', tailC:'#8ee9ff', mane:['#8ee9ff', '#b9a0ff']}), sc:1.0, col:'#a6fff1', speed:0.6, n0:2}
    ];
    this.ctypes = types; this.herds = [];
    const len = this.bd.tiles.length;
    for (let i = 9; i < len - 3; i += 17) {
      const p = this.tilePos(i), q = this.tilePos(Math.min(len - 1, i + 1)), tx = q.x - p.x, tz = q.z - p.z, l = Math.hypot(tx, tz) || 1;
      let cx = 0, cz = 0, ok = false;
      for (let a = 0; a < 12 && !ok; a++) { const sd = Math.random() < 0.5 ? -1 : 1, d = 2.4 + Math.random() * 2.2; cx = p.x - tz / l * d * sd; cz = p.z + tx / l * d * sd; ok = this.roadDist(cx, cz) > 1.7 && Math.abs(cx) < 5.6; }
      if (!ok) continue;
      const ty = types[this.regionAt(cz)] || types[0], n = ty.n === 'wisp' ? 4 : (ty.n0 || 2) + (Math.random() < 0.4 ? 1 : 0), G = new T.Group(); this.scene.add(G);
      const mem = []; for (let k = 0; k < n; k++) { const c = ty.mk(k); c.G.scale.setScalar(ty.sc * (0.9 + Math.random() * 0.2)); G.add(c.G); mem.push(Object.assign(c, {ph:Math.random() * 6.28, off:(Math.random() - 0.5) * 0.5, sp:0.85 + Math.random() * 0.3, gr:0, look:0, lookT:0, mode:0, blink:0})); }
      this.herds.push({G, mem, cx, cz, r:0.9 + Math.random() * 0.8, dir:1, ty, a:Math.random() * 6.28});
    }
  }
  updateCreatures(dt, tt){
    if (!this.herds) return;
    const rnd = Math.random, lerp = (a, b, k) => a + (b - a) * Math.min(1, k);
    for (const h of this.herds) {
      const dx = h.cx - this.focus.x, dz = h.cz - this.focus.z, near = dx * dx + dz * dz < 190;
      h.G.visible = near && this.q.lvl < 4; if (!h.G.visible) continue;
      for (const c of h.mem) {
        const G = c.G, ty = h.ty;
        if (!c.init) { c.init = 1; c.x = h.cx + (rnd() - 0.5) * 2.4; c.z = h.cz + (rnd() - 0.5) * 2.4; c.hd = rnd() * 6.28; c.wait = rnd() * 2; c.v = 0; c.vmax = ty.speed * (0.8 + rnd() * 0.7); c.pick = () => { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 2.6; c.tx = h.cx + Math.cos(a) * r; c.tz = h.cz + Math.sin(a) * r; }; c.pick(); }
        if (c.wait > 0) { c.wait -= dt; c.v *= 0.85; if (c.wait <= 0) { c.pick(); c.mode = 0; } else if (c.mode === 0 && c.v < 0.12) c.mode = c.hop ? 3 : (rnd() < 0.55 ? 1 : 2); } // 1 graze, 2 look around, 3 sit and twitch
        else {
          c.mode = 0;
          const want = Math.atan2(c.tx - c.x, c.tz - c.z); let d = want - c.hd; d = Math.atan2(Math.sin(d), Math.cos(d));
          c.hd += Math.max(-2.2 * dt, Math.min(2.2 * dt, d));
          c.v += (c.vmax * (Math.abs(d) > 1.0 ? 0.3 : 1) - c.v) * Math.min(1, dt * 2);
          let nx = c.x + Math.sin(c.hd) * c.v * dt, nz = c.z + Math.cos(c.hd) * c.v * dt;
          if (this.roadDist(nx, nz) < 0.95) { c.pick(); c.hd += 2.5; nx = c.x; nz = c.z; }
          c.x = nx; c.z = nz;
          if ((c.tx - c.x) ** 2 + (c.tz - c.z) ** 2 < 0.07) c.wait = (c.mode = 0, 1.5 + rnd() * 5);
        }
        const y = this.hF(c.x, c.z), moving = c.v > 0.1;
        if (c.wisp) { G.position.set(c.x, y + 0.1 + Math.sin(tt * 2 + c.ph) * 0.12, c.z); if (rnd() < 0.2) this.spark(c.x, y + 0.4, c.z, 0, 0.1, 0, 0.9, ty.col, 0); continue; }
        const hopY = moving && c.hop ? Math.abs(Math.sin(tt * 7 + c.ph)) * 0.12 : 0, ph = tt * (3 + c.v * 5) + c.ph;
        G.position.set(c.x, y + hopY, c.z); G.rotation.y = c.hd;
        c.body.scale.y = 1 + Math.sin(tt * 1.7 + c.ph) * 0.014; c.body.rotation.z = moving && !c.hop ? Math.sin(ph) * 0.025 : 0; c.body.rotation.x = c.hop ? (moving ? -0.25 + Math.sin(tt * 7 + c.ph) * 0.2 : 0) : 0;
        c.legs.forEach((L, i) => {
          const front = i < 2, side = i % 2, p = ph + (side ? Math.PI : 0) + (front ? 0 : Math.PI * 0.5);
          let sw = 0, kb = 0;
          if (moving) { if (c.hop) { sw = (front ? -0.7 : 0.9) * Math.max(0.2, Math.sin(tt * 7 + c.ph)); kb = 0.4; } else { sw = Math.sin(p) * 0.55; kb = Math.max(0, Math.cos(p)) * (front ? -0.9 : 0.9); } }
          else if (c.mode === 1 && i === 0) { sw = -0.1; }
          L.rotation.x = lerp(L.rotation.x, sw, dt * 10); c.knees[i].rotation.x = lerp(c.knees[i].rotation.x, kb, dt * 10);
        });
        // head: graze, look around, or carry it level while walking
        c.lookT -= dt; if (c.lookT <= 0) { c.lookT = 1.2 + rnd() * 3; c.look = (rnd() - 0.5) * 1.1; }
        const grz = c.mode === 1 ? 1 : 0; c.gr = lerp(c.gr, grz, dt * 1.8);
        const chew = c.mode === 1 ? Math.sin(tt * 9 + c.ph) * 0.03 : 0;
        c.N.rotation.x = c.nang + c.gr * (c.hop ? 0.5 : 1.15) + (moving ? Math.sin(ph) * 0.05 : Math.sin(tt * 1.3 + c.ph) * 0.03);
        c.head.rotation.x = c.hb - c.gr * (c.hop ? 0.3 : 0.7) + chew;
        c.head.rotation.y = lerp(c.head.rotation.y, c.mode === 2 ? c.look : (moving ? 0 : c.look * 0.3), dt * 2.5);
        c.ears.forEach((e, i) => { c.blink -= 0; const fl = Math.max(0, Math.sin(tt * (1.1 + i * 0.37) + c.ph * (i + 1))) ** 12; e.rotation.z = e.userData.base + (i ? 1 : -1) * fl * 0.5; });
        if (c.tl) { c.tl.rotation.y = Math.sin(tt * (c.wag ? 2.2 : 1.4) + c.ph) * (moving ? 0.35 : 0.2); c.tl.rotation.x = moving ? -0.15 : 0; }
        if (moving && ty.n === 'unicorn' && rnd() < 0.08) this.spark(c.x, y + 0.35, c.z, (rnd() - 0.5) * 0.3, 0.3, (rnd() - 0.5) * 0.3, 1.1, ['#ff7ad9', '#7df3ff', '#ffd166'][Math.floor(rnd() * 3)], 0.2);
      }
    }
  }
  /* --- aurora --- */
  buildAurora(){
    const c = document.createElement('canvas'); c.width = 8; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 128, 0, 0);
    gr.addColorStop(0, 'rgba(80,255,180,0)'); gr.addColorStop(0.25, 'rgba(80,255,180,.9)'); gr.addColorStop(0.6, 'rgba(90,160,255,.55)'); gr.addColorStop(1, 'rgba(190,90,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 8, 128); const tex = cTex(c);
    this.aurora = [0, 1, 2].map(i => {
      const geoP = new T.PlaneGeometry(60, 20, 40, 1), m = new T.Mesh(geoP, new T.MeshBasicMaterial({map:tex, transparent:true, opacity:0.4, side:T.DoubleSide, depthWrite:false, blending:T.AdditiveBlending, fog:false}));
      m.renderOrder = -1; m.castShadow = false; this.scene.add(m); return {m, i, base:Array.from(geoP.attributes.position.array)};
    });
  }
  updateAurora(tt){
    if (!this.aurora) return; if (GX.U.night.value < 0.31) { this.aurora.forEach(a => { a.m.visible = false; }); return; }
    this.aurora.forEach(({m, i, base}) => {
      const p = m.geometry.attributes.position;
      for (let k = 0; k < p.count; k++) p.setY(k, base[k * 3 + 1] + Math.sin(tt * 0.5 + base[k * 3] * 0.16 + i * 2) * 2.2 * (base[k * 3 + 1] > 0 ? 1 : 0.6));
      p.needsUpdate = true;
      m.position.set(this.cam.position.x + (i - 1) * 24, 30 + i * 5, this.cam.position.z - 78 - i * 6); m.rotation.y = (i - 1) * 0.3; const nt = Math.max(0, (GX.U.night.value - 0.3) / 0.7); m.visible = nt > 0.02 && !(this.q && this.q.lvl > 3);
      m.material.opacity = (0.34 + Math.sin(tt * 0.5 + i) * 0.13) * nt;
    });
  }
  /* --- traps: every hero has their own --- */
  setTraps(list, first){
    this.trapObjs = this.trapObjs || {};
    const want = {}; (list || []).forEach(t => { want[t.sq] = t; });
    Object.keys(this.trapObjs).forEach(k => { if (!want[k]) { const o = this.trapObjs[k]; this.poof(o.g.position, TCOL[o.type] || ['#ffffff', '#a9d8ff']); this.scene.remove(o.g); o.ring.material.dispose(); delete this.trapObjs[k]; } });
    Object.values(want).forEach(t => {
      if (this.trapObjs[t.sq]) return;
      const G = new T.Group(), p = this.tilePos(t.sq); G.position.set(p.x, 0.14, p.z); this.scene.add(G);
      const ring = put(G, new T.Mesh(geo('trapR', () => new T.PlaneGeometry(0.78, 0.78)), inkMat((TCOL[t.type] || [t.col])[0], 0.8, runeTex())), 0, 0.03, 0, -Math.PI / 2);
      const prop = trapProp(t.type); G.add(prop);
      G.scale.setScalar(0.01); this.trapObjs[t.sq] = {g:G, ring, prop, type:t.type, t0:this.clock.elapsedTime + (first ? 0 : 0.85), sq:t.sq};
    });
  }
  updateTraps(tt){
    if (this.pvw && this.pvw.visible) { this.pvw.scale.setScalar(1 + Math.sin(tt * 6) * 0.12); this.pvw.material.opacity = 0.6 + Math.sin(tt * 6) * 0.3; }
    Object.values(this.trapObjs || {}).forEach(o => {
      const k = Math.max(0, Math.min(1, (tt - o.t0) * 3)); o.g.scale.setScalar(Math.max(0.01, k * (1 + (1 - k) * 0.4)));
      o.prop.position.y = Math.max(0, Math.sin(tt * 2.2 + o.sq)) * 0.05; o.prop.rotation.y = tt * 0.7 + o.sq; o.ring.rotation.z = -tt * 0.5; o.ring.material.opacity = 0.6 + Math.sin(tt * 3 + o.sq) * 0.3;
    });
    Object.entries(this.heldObjs || {}).forEach(([u, h]) => { // cages, ice and roots stay with their hero
      const t = this.tokens[u]; if (!t) return; h.g.position.copy(t.fig.root.position); h.k = Math.min(1, h.k + 0.035); h.tick(h.k, tt);
      if (!t.fig.emote && !t.mv) emote(t.fig, h.em, h.type === 'bard' ? 6 : 1.6);
    });
  }
  previewTrap(sq){
    if (sq == null) { if (this.pvw) this.pvw.visible = false; return; }
    if (!this.pvw) { this.pvw = new T.Mesh(new T.TorusGeometry(0.3, 0.035, 6, 30), new T.MeshBasicMaterial({color:'#ffd166', transparent:true})); this.pvw.rotation.x = Math.PI / 2; this.scene.add(this.pvw); }
    const p = this.tilePos(sq); this.pvw.position.set(p.x, 0.2, p.z); this.pvw.visible = true; this.pvw.userData.t0 = this.clock.elapsedTime;
  }
  poof(pos, cols){ for (let k = 0; k < 18; k++) this.spark(pos.x, pos.y + 0.1, pos.z, (Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 1.1, (Math.random() - 0.5) * 1.6, 0.9, cols[k % cols.length], 1.4); }
  /* small effect helpers, all on the game clock */
  anim(dur, f, end){ let l = 0; this.addFx(dt => { l += dt; const k = Math.min(1, l / dur); f && f(k, l, dt); if (k >= 1) { end && end(); return false; } return true; }); }
  later(s, fn){ this.anim(s, null, () => { if (!this.dead) fn(); }); }
  temp(o, dur, f, mats){ this.scene.add(o); this.anim(dur, f, () => { this.scene.remove(o); [].concat(mats || []).forEach(m => m.dispose()); }); return o; }
  shock(p, c, R, dur, y){ const m = inkMat(c, 0.9), r = new T.Mesh(geo('shockR', () => new T.RingGeometry(0.87, 1, 48)), m); r.rotation.x = -Math.PI / 2; r.position.set(p.x, y || 0.19, p.z); this.temp(r, dur || 0.7, k => { r.scale.setScalar(0.1 + R * (1 - (1 - k) * (1 - k))); m.opacity = 0.85 * (1 - k); }, m); }
  runes(p, c, R, dur){ const m = inkMat(c, 0, runeTex()), r = new T.Mesh(geo('unitP', () => new T.PlaneGeometry(1, 1)), m); r.rotation.x = -Math.PI / 2; r.position.set(p.x, 0.175, p.z); this.temp(r, dur || 1.8, (k, l) => { r.rotation.z = l * 1.6; r.scale.setScalar(2 * R * Math.min(1, 0.3 + l * 2.4)); m.opacity = Math.min(1, l * 5) * Math.min(1, (1 - k) * 3); }, m); }
  beam(p, c, r, h, dur){ const m = inkMat(c, 0, beamTex()), b = new T.Mesh(geo('unitC', () => { const g = new T.CylinderGeometry(1, 1, 1, 24, 1, true); g.translate(0, 0.5, 0); return g; }), m); b.position.set(p.x, 0.14, p.z); this.temp(b, dur, (k, l) => { b.scale.set(r * (1 + Math.sin(l * 12) * 0.05), h, r * (1 + Math.sin(l * 12) * 0.05)); b.rotation.y = l; m.opacity = Math.min(1, l * 6) * Math.min(1, (1 - k) * 2.5) * 0.6; }, m); }
  smoke(p, c, n, o){
    o = o || {}; const m = new T.SpriteMaterial({map:puffTex(), color:c, transparent:true, opacity:0, depthWrite:false}), G = new T.Group(), L = [], op = o.op || 0.8, dur = o.dur || 1.8; G.position.set(p.x, p.y || 0.14, p.z);
    for (let i = 0; i < n; i++) { const s = new T.Sprite(m), a = i / n * 6.28 + Math.random(), r = (o.r || 0.5) * (0.4 + Math.random() * 0.6); G.add(s); L.push([s, Math.cos(a) * r, Math.sin(a) * r, 0.05 + Math.random() * 0.25, (o.up || 0.7) * (0.5 + Math.random()), (o.size || 0.55) * (0.7 + Math.random() * 0.6)]); }
    this.temp(G, dur, k => { const e = 1 - (1 - k) * (1 - k); L.forEach(([s, x, z, y, u, z0]) => { s.position.set(x * e, y + u * e, z * e); s.scale.setScalar(z0 * (0.4 + e)); }); m.opacity = op * Math.min(1, k * 8) * Math.min(1, (1 - k) * 1.8); }, m);
  }
  bolt(p, c, h){
    const pts = [], N = 9; for (let i = 0; i <= N; i++) pts.push([(i ? (Math.random() - 0.5) * 0.5 * (i / N + 0.2) : 0), h * i / N]);
    const G = new T.Group(), mats = [[0.05, '#ffffff', 1], [0.2, c, 0.55]].map(([w, col, op]) => { const g = new T.BufferGeometry(), v = [], ix = []; pts.forEach(([x, y], i) => { v.push(x - w / 2, y, 0, x + w / 2, y, 0); if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setIndex(ix); const m = addMat(col, op); G.add(new T.Mesh(g, m)); return m; });
    G.position.set(p.x, 0.14, p.z); G.rotation.y = Math.atan2(this.cam.position.x - p.x, this.cam.position.z - p.z);
    this.temp(G, 0.42, (k, l) => { const f = (Math.sin(l * 70) > -0.3 ? 1 : 0.25) * (1 - k * k); mats[0].opacity = f; mats[1].opacity = f * 0.6; }, mats);
    this.flash = 1;
  }
  lightAt(p, c, power, dur){ if (this.dragonFly || !this.fireLight) return; const L = this.fireLight; this.flC = this.flC || L.color.clone(); L.color.set(c); const id = this.flId = (this.flId || 0) + 1; L.position.set(p.x, 1.1, p.z + 0.4); this.anim(dur, k => { if (this.flId === id && !this.dragonFly) L.intensity = power * (1 - k) * (0.85 + Math.random() * 0.3); }, () => { if (this.flId === id) { if (!this.dragonFly) L.intensity = 0; L.color.copy(this.flC); } }); }
  spray(p, cols, n, sp, up, grav, life, y){ for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, r = sp * (0.4 + Math.random() * 0.7); this.spark(p.x, (y || 0.25), p.z, Math.cos(a) * r, up * (0.5 + Math.random() * 0.7), Math.sin(a) * r, life || 1.1, cols[k % cols.length], grav == null ? 3 : grav); } }
  /* drop something from the sky: lands after dur, then stays for a moment */
  drop(o, p, h, dur, stay, land, live){ let hit = false; const y0 = p.y || 0.14; this.temp(o, dur + stay, (k, l) => { const q = Math.min(1, l / dur); o.position.set(p.x, y0 + h * (1 - q * q), p.z); if (q >= 1 && !hit) { hit = true; land && land(); } if (hit && live) live(l - dur, o); const e = dur + stay - l; if (e < 0.3) o.scale.setScalar(Math.max(0.01, e / 0.3)); }); }
  coinsTo(from, to, n){ const a = from.clone(), m = M('#ffd166', GLOW('#a06a00')); for (let i = 0; i < n; i++) { const c = new T.Mesh(geo('coinT', () => { const g = new T.CylinderGeometry(0.06, 0.06, 0.016, 12); g.rotateX(Math.PI / 2); return g; }), m); c.visible = false; this.later(i * 0.09, () => this.temp(c, 1.0, (k, l) => { c.visible = true; const b = to.fig.root.position; c.position.set(a.x + (b.x - a.x) * k, 0.8 + (0.2) * k + Math.sin(k * Math.PI) * 1.3, a.z + (b.z - a.z) * k); c.rotation.y = l * 14; })); } }
  /* a hero lays their trap: it flies to the square and lands in its own way */
  layFx(uid, type, sq){
    const t = this.tokens[uid]; if (!t || !TCOL[type]) return; const p = this.tilePos(sq); p.y = 0.14; const C = TCOL[type], a = t.fig.root.position.clone();
    emote(t.fig, 'cast', 1.1); this.say(uid, 'Heh heh...', {dur:1.6}); this.spray(a, C, 14, 0.5, 1.2, 0.5, 0.9, 0.9);
    this.fo = {pos:p, until:this.clock.elapsedTime + 3};
    const o = trapProp(type); o.scale.setScalar(1.5);
    this.temp(o, 0.85, (k, l) => { o.position.set(a.x + (p.x - a.x) * k, 0.9 + (p.y - 0.9) * k + Math.sin(k * Math.PI) * 1.5, a.z + (p.z - a.z) * k); o.rotation.set(k * 6.28, l * 6, 0); this.spark(o.position.x, o.position.y, o.position.z, 0, 0, 0, 0.6, C[0], 0); });
    this.later(0.85, () => { this.runes(p, C[0], 0.75, 2); this.shock(p, C[0], 0.9, 0.6); this.lightAt(p, C[0], 2, 1.2); this.poof(p, C); (LAY[type] || (() => {}))(this, p, C); });
  }
  /* someone walks into a trap. cb: hit (starts), knock (the hero is thrown), done */
  trapFx(uid, type, by, cb){
    cb = cb || {}; const t = this.tokens[uid], S = SPRING[type]; if (!t || !S) { cb.hit && cb.hit(); cb.knock && cb.knock(); cb.done && cb.done(); return; }
    const p = t.fig.root.position.clone(), o = by && this.tokens[by], C = TCOL[type]; p.y = 0.14;
    cb.hit && cb.hit(); this.flash = Math.max(this.flash, 0.4); this.runes(p, C[0], 0.95, 1.8); this.say(uid, SAY[type], {dur:2.2});
    let kn = false; const knock = fling => { if (kn) return; kn = true; t.fling = fling || 0; cb.knock && cb.knock(); };
    S.f(this, {t, p, C, o, uid, knock}); this.later(S.k || 1.3, () => knock(0));
    this.later((S.k || 1.3) - 0.1, () => { const hp = this.headPos(uid); if (cb.lost) this.floatText(hp.clone().add(new T.Vector3(0.4, 0, 0)), '-' + cb.lost, '#ff8a7a'); if (o) { const op = this.headPos(by); this.floatText(op.add(new T.Vector3(0.4, 0, 0)), '+' + (1 + (cb.lost || 0)), '#ffd166'); if (cb.lost) this.coinsTo(p, o, Math.min(6, cb.lost * 3)); if (!o.mv) { emote(o.fig, 'cheer', 1.6); this.say(by, 'Gotcha!', {dur:1.8}); } } });
    this.later(S.d || 3, () => cb.done && cb.done());
  }
  /* heroes who miss a turn stay stuck until it is over: {uid:type} */
  setHeld(map){
    this.heldObjs = this.heldObjs || {};
    Object.keys(this.heldObjs).forEach(u => { if (map[u] !== this.heldObjs[u].type) this.release(u); });
    Object.keys(map).forEach(u => { if (!this.heldObjs[u]) this.hold(u, map[u]); });
  }
  hold(u, type){ this.heldObjs = this.heldObjs || {}; const t = this.tokens[u]; if (!t || !HELD[type] || this.heldObjs[u]) return; const g = new T.Group(), h = HELD[type](g); this.scene.add(g); this.heldObjs[u] = {g, type, k:0, em:h.em, tick:h.tick, mats:h.mats || []}; }
  release(u){ const h = this.heldObjs[u]; if (!h) return; delete this.heldObjs[u]; const p = h.g.position; this.scene.remove(h.g); h.mats.forEach(m => m.dispose()); this.spray(p, TCOL[h.type], 26, 1.2, 1.8, 3, 1, 0.6); this.shock(p, TCOL[h.type][0], 0.9, 0.6); const t = this.tokens[u]; if (t) emote(t.fig, 'cheer', 1); }
  /* ---------- world events: volcano, flood, avalanche, blizzard, gifts ---------- */
  setHazards(list, first){
    this.hz = this.hz || {};
    const want = {}; (list || []).forEach(h => { want[h.id] = h; });
    Object.keys(this.hz).forEach(id => { if (!want[id]) { const o = this.hz[id]; o.pts.forEach(p => this.poof(p, ['#ffffff', '#cfe9ff', '#ffd9a0'])); this.scene.remove(o.G); if (o.lamp) this.lamps = this.lamps.filter(l => l !== o.lamp); delete this.hz[id]; } });
    (list || []).forEach(h => { if (this.hz[h.id]) return; const o = this.hz[h.id] = this.makeHazard(h); o.t0 = this.clock.elapsedTime; if (!first) this.eruptFx(o); });
  }
  makeHazard(h){
    const G = new T.Group(); this.scene.add(G);
    const pts = h.sqs.map(sq => this.tilePos(sq)), a = pts[0], b = pts[pts.length - 1], mid = a.clone().add(b).multiplyScalar(0.5);
    let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    let px = -tz, pz = tx; if (this.roadDist(mid.x + px * 2, mid.z + pz * 2) < this.roadDist(mid.x - px * 2, mid.z - pz * 2)) { px = -px; pz = -pz; }
    const o = {G, pts, mid, kind:h.kind, mats:[], bob:[], px, pz, h};
    if (h.kind === 'volcano') {
      const V = new T.Group(); V.position.set(mid.x + px * 1.9, this.hAt(mid.x + px * 1.9, mid.z + pz * 1.9) - 0.05, mid.z + pz * 1.9); V.rotation.y = Math.atan2(-px, -pz); G.add(V);
      put(V, new T.Mesh(geo('volc', () => { const g = new T.CylinderGeometry(0.2, 1.05, 1.55, 48, 26, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = (y + 0.775) / 1.55, R = 0.2 + 0.85 * Math.pow(1 - t, 1.7), k = R * (1 + 0.3 * (GX.ridge(Math.cos(a) * 1.6 + 9, Math.sin(a) * 1.6 + y * 0.7 + 9, 4) - 0.45) * (1 - t * 0.5)); p.setXYZ(i, Math.cos(a) * k, y, Math.sin(a) * k); } g.computeVertexNormals(); return g; }), GX.std('basalt', {roughness:0.9}, {tri:true, snow:[1.1, 1.3], rs:1.1, hide:false})), 0, 0.76, 0).castShadow = true;
      const lava = this.lavaMat(); put(V, new T.Mesh(new T.CylinderGeometry(0.19, 0.19, 0.03, 24), lava), 0, 1.5, 0); this.lamp(V.position.x, V.position.y + 1.8, V.position.z, '#ff5a1a', 2.4, 5); o.lamp = this.lamps[this.lamps.length - 1];
      [-0.7, 0, 0.6].forEach((a0, k) => { const c = new T.CatmullRomCurve3([1.52, 1.35, 1.1, 0.8, 0.45, 0.1].map((y, q) => { const t = y / 1.55, R = 0.21 + 0.87 * Math.pow(1 - Math.min(1, t), 1.7), a = Math.PI / 2 + a0 + Math.sin(q * 1.9 + k) * 0.12; return new T.Vector3(Math.cos(a) * R, y, Math.sin(a) * R); })); put(V, new T.Mesh(new T.TubeGeometry(c, 24, 0.045 + (k === 1 ? 0.02 : 0), 7), lava), 0, 0, 0); });
      o.crater = new T.Vector3(); V.updateMatrixWorld(true); V.localToWorld(o.crater.set(0, 1.55, 0));
      pts.forEach((p, k) => {
        const s = put(G, new T.Mesh(geo('lavaP', () => { const g = GX.pondGeo().clone(); g.scale(0.56, 1, 0.56); return g; }), this.lavaMat()), p.x, 0.165, p.z, 0, k, 0);
        for (let j = 0; j < 2; j++) put(G, new T.Mesh(GX.rockGeo(), GX.std('basalt', {roughness:0.9}, {tri:true, snow:[1.1, 1.3], rs:1.1, hide:false})), p.x + (j ? 0.22 : -0.2), 0.2, p.z + (j ? -0.16 : 0.18), 0, j * 2, 0).scale.setScalar(0.75);
      });
    } else if (h.kind === 'flood') {
      pts.forEach((p, k) => {
        const w = put(G, new T.Mesh(geo('floodP', () => { const g = GX.pondGeo().clone(); g.scale(0.95, 1, 0.95); return g; }), GX.water('river')), p.x, 0.17, p.z, 0, k * 2, 0); o.bob.push(w);
        
      });
      const bf = this.tilePos(h.before == null ? h.sqs[0] : h.before), B = new T.Group(); B.position.set(bf.x + px * 0.6, 0.2, bf.z + pz * 0.6); B.rotation.y = Math.atan2(tx, tz) + 0.5; G.add(B); o.bob.push(B);
      put(B, box(0.22, 0.09, 0.55, '#8a5531'), 0, 0.03, 0); put(B, cone(0.11, 0.2, '#8a5531', 4), 0, 0.03, 0.36, Math.PI / 2, Math.PI / 4); put(B, box(0.24, 0.025, 0.08, '#b07a45'), 0, 0.09, 0); put(B, cyl(0.012, 0.012, 0.5, '#6b4426', 5), 0.14, 0.14, 0, 0.4, 0, 1.2); put(B, sph(0.03, '#ffd166', 0, GLOW('#ffb000')), 0, 0.28, -0.2); put(B, cyl(0.008, 0.008, 0.2, '#444', 4), 0, 0.18, -0.2);
    } else {
      pts.forEach((p, k) => {
        const pile = put(G, mesh(geo('pile', () => { const g = new T.SphereGeometry(0.38, 24, 14), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), f = 0.8 + 0.45 * GX.n2(x * 6 + 9, z * 6 + y * 4 + 9); a.setXYZ(i, x * f, y * f, z * f); } g.computeVertexNormals(); return g; }), GX.drift()), p.x, 0.1, p.z, 0, k * 2, 0); pile.scale.set(1.15, 0.75, 1.15);
        for (let j = 0; j < 3; j++) { const r = put(G, new T.Mesh(GX.rockGeo(), GX.boulder()), p.x + Math.cos(k * 2 + j * 2.2) * 0.32, 0.2 + j * 0.05, p.z + Math.sin(k * 2 + j * 2.2) * 0.32); r.scale.setScalar(0.55 + j * 0.15); r.castShadow = true; r.rotation.set(j, k, 0); }
        put(G, cone(0.05, 0.25, '#bfe6fb', 5, {transparent:true, opacity:0.85}), p.x + 0.2, 0.42, p.z - 0.1, 0.2, 0, 0.3);
      });
    }
    if (h.before != null) {
      const sp = this.tilePos(h.before), S = new T.Group(); S.position.set(sp.x + px * 0.45, 0.07, sp.z + pz * 0.45); S.rotation.y = Math.atan2(tx, tz) + Math.PI; G.add(S);
      put(S, cyl(0.02, 0.025, 0.55, '#6b4426', 6), 0, 0.27, 0); put(S, box(0.3, 0.22, 0.03, '#d8402e'), 0, 0.5, 0.02); put(S, box(0.045, 0.1, 0.04, '#ffffff'), 0, 0.53, 0.025); put(S, box(0.045, 0.04, 0.04, '#ffffff'), 0, 0.44, 0.025);
    }
    return o;
  }
  lavaMat(){ return once('lava', () => new T.ShaderMaterial({uniforms:{uTime:GX.U.time}, vertexShader:'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }', side:T.DoubleSide,
    fragmentShader:`varying vec3 w; uniform float uTime; float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    void main(){ vec2 p = w.xz * 5. + vec2(0., w.y * 5. + uTime * .35); float a = n(p + n(p * 1.7 - uTime * .2) * 1.4) * .65 + n(p * 2.7) * .35; float c = smoothstep(.62, .32, a); vec3 k = mix(vec3(.05, .015, .01), mix(vec3(1.1, .12, .01), vec3(3.2, 1.3, .22), smoothstep(.35, 1., c)), smoothstep(.08, .5, c)); gl_FragColor = vec4(k, 1.);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    }`})); }
  eruptFx(o){
    this.flash = 1; this.shake = 0.9; this.fo = {pos:o.mid.clone(), until:this.clock.elapsedTime + 3.6};
    if (o.kind === 'volcano') { for (let k = 0; k < 90; k++) { const a = Math.random() * 6.28, sp = 1.2 + Math.random() * 2.6; this.spark(o.crater.x, o.crater.y, o.crater.z, Math.cos(a) * sp * 0.5, 2.5 + Math.random() * 3, Math.sin(a) * sp * 0.5, 1.8, ['#fff1a0', '#ffb830', '#ff6a1a', '#ff3b12'][k % 4], 3); } }
    else o.pts.forEach(p => { for (let k = 0; k < 26; k++) this.spark(p.x, 0.2, p.z, (Math.random() - 0.5) * 2.4, 1 + Math.random() * 2.2, (Math.random() - 0.5) * 2.4, 1.4, o.kind === 'flood' ? ['#bfe6ff', '#5ec8ff', '#ffffff'][k % 3] : ['#ffffff', '#cfd8e8', '#9fb0c8'][k % 3], 3.5); });
  }
  updateHazards(dt, tt){
    if (!this.hz) return;
    for (const id in this.hz) {
      const o = this.hz[id], dx = o.mid.x - this.focus.x, dz = o.mid.z - this.focus.z; o.G.visible = dx * dx + dz * dz < 330; if (!o.G.visible) continue;
      const near = dx * dx + dz * dz < 150, k = Math.min(1, (tt - o.t0) * 2.5); o.G.scale.setScalar(Math.max(0.01, k));
      if (o.kind === 'volcano') {
        o.mats.forEach(m => { m.emissiveIntensity = 0.75 + Math.sin(tt * 4 + 1) * 0.25; });
        if (near) for (let j = 0; j < 2; j++) { const a = Math.random() * 6.28; this.spark(o.crater.x, o.crater.y, o.crater.z, Math.cos(a) * 0.5, 1.6 + Math.random() * 1.6, Math.sin(a) * 0.5, 1.5, ['#ffd166', '#ff8a2a', '#ff4a12'][j % 3], 2.6); }
        if (near && Math.random() < 0.15) { const p = o.pts[Math.floor(Math.random() * o.pts.length)]; this.spark(p.x, 0.3, p.z, 0, 0.6, 0, 0.8, '#ff9a3a', -0.2); }
      } else if (o.kind === 'flood') {
        o.bob.forEach((m, i) => { m.position.y = (m.isGroup ? 0.2 : 0.17) + Math.sin(tt * 2 + i) * 0.015; if (m.isGroup) m.rotation.z = Math.sin(tt * 1.6) * 0.06; });
        if (near && Math.random() < 0.35) { const p = o.pts[Math.floor(Math.random() * o.pts.length)]; this.spark(p.x + (Math.random() - 0.5) * 0.8, 0.26, p.z + (Math.random() - 0.5) * 0.8, 0, 0.5, 0, 0.7, '#ffffff', 1); }
      } else if (near && Math.random() < 0.25) { const p = o.pts[Math.floor(Math.random() * o.pts.length)]; this.spark(p.x + (Math.random() - 0.5), 1.1, p.z + (Math.random() - 0.5), 0.1, -0.6, 0, 1.6, '#ffffff', 0.4); }
    }
  }
  /* --- gifts on the road --- */
  setGifts(list, first){
    this.giftObjs = this.giftObjs || {};
    const want = new Set((list || []).map(String));
    Object.keys(this.giftObjs).forEach(k => { if (!want.has(k)) { const o = this.giftObjs[k]; for (let j = 0; j < 16; j++) this.spark(o.g.position.x, 0.3, o.g.position.z, (Math.random() - 0.5) * 1.6, 1 + Math.random() * 1.5, (Math.random() - 0.5) * 1.6, 1, ['#ffd166', '#ff5a6e', '#7df3ff'][j % 3], 3); this.scene.remove(o.g); delete this.giftObjs[k]; } });
    want.forEach(k => {
      if (this.giftObjs[k]) return; const p = this.tilePos(+k), G = new T.Group(), cols = ['#d8232f', '#2a9a5c', '#3b7ddd', '#c26ad8'], c = cols[(+k) % 4];
      G.position.set(p.x + 0.0, 0.2, p.z); this.scene.add(G);
      put(G, box(0.22, 0.18, 0.22, GX.fig(new T.Color(c).multiplyScalar(0.8), 'gloss')), 0, 0.09, 0); put(G, box(0.228, 0.19, 0.04, '#ffd166'), 0, 0.093, 0); put(G, box(0.04, 0.19, 0.228, '#ffd166'), 0, 0.093, 0); put(G, tor(0.04, 0.012, '#ffd166'), 0, 0.2, 0, 0, 0.8);
      put(G, sph(0.03, '#fff3b0', 1, GLOW('#ffd166')), 0, 0.3, 0);
      G.scale.setScalar(first ? 1 : 0.01); this.giftObjs[k] = {g:G, t0:this.clock.elapsedTime, sq:+k};
    });
  }
  updateGifts(tt){
    if (!this.giftObjs) return;
    Object.values(this.giftObjs).forEach(o => { const k = Math.min(1, (tt - o.t0) * 2.2); o.g.scale.setScalar(Math.max(0.01, k)); o.g.position.y = 0.2 + Math.abs(Math.sin(tt * 2 + o.sq)) * 0.05; o.g.rotation.y = tt * 0.8 + o.sq; if (Math.random() < 0.05) this.spark(o.g.position.x, 0.4, o.g.position.z, 0, 0.3, 0, 0.8, '#ffe9a0', 0); });
  }
  /* --- blizzard --- */
  blizzard(on){ this.blzT = on ? 1 : 0; }
  updateBlizzard(dt, tt){
    this.blzK = (this.blzK || 0) + ((this.blzT || 0) - (this.blzK || 0)) * Math.min(1, dt * 1.2); const K = this.blzK;
    if (K < 0.01 && !this.blzT) { if (this.blzOn) { this.blzOn = false; this.scene.fog.near = 8; this.scene.fog.far = 38; this.amb && this.amb.forEach(a => { a.mat.size = a.m.size; }); } return; }
    this.blzOn = true; this.scene.fog.near = 8 - 6 * K; this.scene.fog.far = 38 - 24 * K;
    this.amb && this.amb.forEach(a => { a.mat.size = a.m.size * (1 + K * 1.3); });
    for (let j = 0; j < 7 * K; j++) this.spark(this.focus.x + 4 + (Math.random() - 0.5) * 8, this.focus.y + Math.random() * 3.5, this.focus.z + (Math.random() - 0.5) * 8, -4.5, -0.8, 0.6, 1.4, '#ffffff', 0);
  }
  /* --- Santa's sleigh --- */
  sleigh(){
    if (this.slFly || this.dead) return;
    if (!this.sl) {
      const G = new T.Group(), run = '#e5c26a';
      put(G, box(0.5, 0.16, 0.3, '#c0262d'), 0, 0.2, 0); put(G, box(0.5, 0.2, 0.04, '#a01c24'), 0, 0.32, -0.15, -0.25); put(G, box(0.52, 0.03, 0.34, '#f3ecd8'), 0, 0.29, 0);
      [-1, 1].forEach(s => { put(G, box(0.62, 0.025, 0.03, run), 0, 0.08, s * 0.16); put(G, tor(0.06, 0.015, run, Math.PI), 0.31, 0.14, s * 0.16, 0, 0, Math.PI * 0.5); });
      [[0.1, '#d8232f'], [-0.1, '#2a9a5c']].forEach(([x, c]) => put(G, box(0.12, 0.12, 0.12, c), x, 0.34, 0.03));
      put(G, sph(0.1, '#d8232f', 2), 0, 0.42, -0.02).scale.set(1, 1.1, 1); put(G, sph(0.065, '#f2c9a5', 2), 0, 0.58, -0.02); put(G, sph(0.06, '#ffffff', 1), 0, 0.53, 0.03); put(G, cone(0.07, 0.16, '#d8232f', 8), 0, 0.68, -0.03, -0.3);
      this.sl = {G, deer:[]};
      for (let k = 0; k < 3; k++) { const d = this.quad({c:'#9b6a3f', snout:'#e8d8c0', leg:'#6b4526', antlers:1, nose:k === 2, tailC:'#fff', tailL:0.08}); d.G.scale.setScalar(0.85); d.G.rotation.y = Math.PI / 2; d.G.position.set(0.8 + k * 0.5, 0.1, 0); G.add(d.G); this.sl.deer.push(d); }
      put(G, cyl(0.004, 0.004, 1.5, '#8a6a3a', 3), 1.1, 0.4, 0, 0, 0, Math.PI / 2);
    }
    this.slFly = {k:0, dur:9, side:Math.random() < 0.5 ? -1 : 1}; this.scene.add(this.sl.G);
  }
  updateSleigh(dt, tt){
    const f = this.slFly; if (!f) return; f.k += dt / f.dur; const k = f.k, G = this.sl.G;
    if (k >= 1) { this.scene.remove(G); this.slFly = null; return; }
    G.position.set(this.focus.x + f.side * (-8 + 16 * k), 2.1 + Math.sin(k * Math.PI) * 0.5 + Math.sin(k * 8) * 0.12, this.focus.z - 1.8 + Math.sin(k * 5) * 0.5);
    G.rotation.y = f.side > 0 ? 0 : Math.PI; G.rotation.z = Math.sin(k * 8) * 0.08; G.scale.setScalar(1.15);
    this.sl.deer.forEach((d, i) => d.legs.forEach((L, j) => { L.rotation.x = Math.sin(tt * 9 + i + (j % 2) * 3) * 0.8; }));
    const tail = G.localToWorld(new T.Vector3(-0.4, 0.15, 0));
    for (let j = 0; j < 3; j++) this.spark(tail.x, tail.y, tail.z, (Math.random() - 0.5) * 0.3, -0.2 - Math.random() * 0.4, (Math.random() - 0.5) * 0.3, 1.4, ['#ffd166', '#ffffff', '#ff7a8a', '#7df3ff'][j % 4], 0.8);
    if (k > 0.35 && k < 0.65 && Math.random() < 0.5) this.spark(G.position.x, G.position.y, G.position.z, (Math.random() - 0.5) * 0.6, -1.2, (Math.random() - 0.5) * 0.6, 1.2, '#ffd166', 1.5);
  }
  eventFx(kind, sq){
    if (sq != null && (kind === 'gifts')) this.fo = {pos:this.tilePos(sq), until:this.clock.elapsedTime + 3};
    if (kind === 'gifts') this.sleigh();
    if (kind === 'blizzard') this.flash = 0.6;
  }
  /* ---------- effects ---------- */
  headPos(uid){ const t = this.tokens[uid]; if (!t) return null; const p = t.fig.root.position.clone(); p.y += 1.15 * t.fig.s + 0.25; return p; }
  addFx(f){ this.fxs.push(f); }
  burst(pos, colors, n, opt){
    opt = opt || {}; n = n || 40; colors = [].concat(colors);
    const g = new T.BufferGeometry(), p = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [], c = new T.Color();
    for (let k = 0; k < n; k++) {
      p.set([pos.x, pos.y, pos.z], k * 3); c.set(colors[k % colors.length]); col.set([c.r, c.g, c.b], k * 3);
      const a = Math.random() * 6.28, e = opt.up ? 0.5 + Math.random() * 0.5 : Math.random() * 2 - 1, sp = (opt.speed || 2.2) * (0.5 + Math.random() * 0.6);
      vel.push([Math.cos(a) * Math.sqrt(1 - e * e) * sp, (opt.up ? e * 1.4 : e) * sp + (opt.lift || 1), Math.sin(a) * Math.sqrt(1 - e * e) * sp]);
    }
    g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3));
    const mat = new T.PointsMaterial({map:dotTex(), size:opt.size || 0.14, vertexColors:true, transparent:true, depthWrite:false, blending:T.AdditiveBlending});
    const pts = new T.Points(g, mat); pts.frustumCulled = false; this.scene.add(pts);
    let life = 0; const dur = opt.dur || 1.3, grav = opt.grav == null ? 3 : opt.grav;
    this.addFx(dt => {
      life += dt;
      for (let k = 0; k < n; k++) { const v = vel[k]; v[1] -= grav * dt; v[0] *= 0.985; v[2] *= 0.985; p[k * 3] += v[0] * dt; p[k * 3 + 1] += v[1] * dt; p[k * 3 + 2] += v[2] * dt; }
      g.attributes.position.needsUpdate = true; mat.opacity = Math.max(0, 1 - life / dur);
      if (life > dur) { this.scene.remove(pts); g.dispose(); mat.dispose(); return false; }
      return true;
    });
  }
  say(uid, text, opt){
    const t = this.tokens[uid]; if (!t) return;
    if (t.bubble) { this.scene.remove(t.bubble.s); t.bubble.done = true; }
    const s = bubbleSprite(text, opt); this.scene.add(s);
    const b = t.bubble = {s, life:0, dur:(opt && opt.dur) || 2.6};
    this.addFx(dt => {
      if (b.done) return false;
      b.life += dt; const hp = this.headPos(uid); if (hp) s.position.copy(hp).add(new T.Vector3(0, 0.18 + Math.min(b.life, 0.2), 0));
      const k = Math.min(1, b.life * 6); s.scale.set(1.5 * k, 0.52 * k, 1);
      if (b.life > b.dur) { s.material.opacity = Math.max(0, 1 - (b.life - b.dur) * 4); if (b.life > b.dur + 0.25) { this.scene.remove(s); s.material.map.dispose(); s.material.dispose(); if (t.bubble === b) t.bubble = null; return false; } }
      return true;
    });
  }
  floatText(pos, text, color){
    const s = bubbleSprite(text, {plain:true, color, big:true}); s.position.copy(pos); this.scene.add(s); let life = 0;
    this.addFx(dt => { life += dt; s.position.y += dt * 0.6; s.material.opacity = Math.max(0, 1 - Math.max(0, life - 0.9) * 2); if (life > 1.5) { this.scene.remove(s); return false; } return true; });
  }
  think(uid, on){
    const t = this.tokens[uid]; if (!t) return;
    if (on && !t.thinking) { t.thinking = true; emote(t.fig, 'think', 999); this.say(uid, '?', {dur:999, big:true}); }
    else if (!on && t.thinking) { t.thinking = false; if (t.fig.emote && t.fig.emote.kind === 'think') t.fig.emote = null; if (t.bubble) t.bubble.dur = 0; }
  }
  // run fn once this hero has finished walking
  whenIdle(uid, fn){ const t = this.tokens[uid]; if (!t) return; if (!t.mv && !t.queue.length) fn(t); else (t.after = t.after || []).push(fn); }
  fx(kind, uid, opt){
    opt = opt || {};
    const t = this.tokens[uid]; if (!t) return;
    const line = (k) => { const L = LINES[t.fig.id] || LINES.knight; const a = L[k]; return a[Math.floor(Math.random() * a.length)]; };
    const others = () => Object.entries(this.tokens).filter(([u]) => u !== uid);
    if (kind === 'correct') this.whenIdle(uid, () => {
      this.think(uid, false); emote(t.fig, 'cheer', 1.8); this.say(uid, line('ok'));
      const hp = this.headPos(uid); this.burst(hp, ['#ffd166', '#ff8ab8', '#7df3ff', '#a6ff7a', '#ffffff'], 60, {up:true, speed:2.4});
      if (opt.pts) this.floatText(hp.clone().add(new T.Vector3(0.45, 0.1, 0)), '+' + opt.pts, '#ffd166');
      others().forEach(([u, o], i) => setTimeout(() => { if (!o.mv && !o.thinking) { emote(o.fig, 'clap', 1.6); o.lookAt = uid; o.lookUntil = this.clock.elapsedTime + 3; } }, 150 + i * 120));
    });
    else if (kind === 'wrong') { this.think(uid, false); emote(t.fig, 'sad', 1.8); this.say(uid, opt.timeout ? "Time's up!" : line('bad'), {dur:2}); const hp = this.headPos(uid); this.burst(hp, ['#7a7a90', '#a0a0b8'], 18, {speed:0.8, grav:-0.3, dur:1.2, size:0.2}); }
    else if (kind === 'treasure') this.whenIdle(uid, () => { this.chest(t); emote(t.fig, 'cheer', 1.6); this.say(uid, 'Treasure!'); });
    else if (kind === 'storm') this.whenIdle(uid, () => { this.storm(t); emote(t.fig, 'shiver', 2.2); this.say(uid, 'Whoa, the wind!'); });
    else if (kind === 'fortune') this.whenIdle(uid, () => { this.card(t, opt.good); this.say(uid, opt.good ? 'Lucky me!' : 'Oh no...'); });
    else if (kind === 'portal') this.whenIdle(uid, () => { this.swirl(t.fig.root.position, '#7df3ff'); this.say(uid, 'Whooosh!'); });
    else if (kind === 'power') { emote(t.fig, 'cast', 1.2); const hp = this.headPos(uid); this.swirl(t.fig.root.position, opt.color || '#ffd166'); this.burst(hp, [opt.color || '#ffd166', '#ffffff'], 50, {speed:1.8}); if (opt.name) this.say(uid, opt.name + '!'); }
    else if (kind === 'hex' || kind === 'steal') {
      const o = this.tokens[opt.to]; emote(t.fig, 'cast', 1.2);
      if (o) this.projectile(kind === 'hex' ? t : o, kind === 'hex' ? o : t, kind === 'hex' ? '#b04cff' : '#ffd166', () => {
        if (kind === 'hex') { emote(o.fig, 'sad', 1.6); this.say(opt.to, 'Hexed!', {dur:1.8}); this.burst(this.headPos(opt.to), ['#b04cff', '#5a1f8a'], 40); }
        else { emote(t.fig, 'cheer', 1.2); this.say(uid, 'Mine now!', {dur:1.8}); this.say(opt.to, 'Hey!', {dur:1.6}); this.burst(this.headPos(uid), ['#ffd166'], 25, {speed:1.2}); }
      });
    }
    else if (kind === 'arrive') this.whenIdle(uid, () => { setTimeout(() => this.dragon(), 1200); emote(t.fig, 'dance', 4); this.say(uid, 'The castle is mine!', {dur:3}); this.fireworks(); others().forEach(([u, o]) => { if (!o.mv) emote(o.fig, 'clap', 2); }); });
    else if (kind === 'trapset') this.layFx(uid, opt.type, opt.sq);
    else if (kind === 'trap') this.whenIdle(uid, () => this.trapFx(uid, opt.type, opt.by, opt));
    else if (kind === 'dragon') this.dragon();
    else if (kind === 'freeze') { const o = this.tokens[opt.to]; emote(t.fig, 'cast', 1.2); if (o) this.projectile(t, o, '#9ff3ff', () => { emote(o.fig, 'shiver', 2.4); this.say(opt.to, 'Brrr... frozen!', {dur:2}); const p = o.fig.root.position; for (let k = 0; k < 40; k++) this.spark(p.x + (Math.random() - 0.5) * 0.4, 0.1 + Math.random() * 0.9, p.z + (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.6, 0.3, (Math.random() - 0.5) * 0.6, 1.4, ['#9ff3ff', '#ffffff', '#cfefff'][k % 3], 0.5); const ice = new T.Mesh(geo('iceb', () => new T.OctahedronGeometry(0.3)), new T.MeshPhongMaterial({color:'#bfefff', transparent:true, opacity:0.5, shininess:90, flatShading:true})); ice.scale.set(0.9, 1.6, 0.9); this.scene.add(ice); let life = 0; this.addFx(dt => { life += dt; ice.position.set(o.fig.root.position.x, 0.5, o.fig.root.position.z); if (life > 2.2) ice.material.opacity = Math.max(0, 0.5 - (life - 2.2) * 1.2); if (life > 2.6) { this.scene.remove(ice); return false; } return true; }); }); }
    else if (kind === 'swap') { const o = this.tokens[opt.to]; emote(t.fig, 'cast', 1.0); this.swirl(t.fig.root.position, '#7dff9a'); if (o) { this.swirl(o.fig.root.position, '#7dff9a'); this.say(opt.to, 'Whoa! Swapped!', {dur:1.8}); } this.say(uid, 'Bottoms up!', {dur:1.6}); }
    else if (kind === 'gift') this.whenIdle(uid, () => { emote(t.fig, 'cheer', 1.4); this.say(uid, 'A present!', {dur:1.8}); const hp = this.headPos(uid); this.burst(hp, ['#ffd166', '#ff5a6e', '#7df3ff', '#ffffff'], 40, {up:true, speed:2}); this.floatText(hp.clone().add(new T.Vector3(0.45, 0.1, 0)), '+' + (opt.n || 1), '#ffd166'); });
    else if (kind === 'dashgo') { emote(t.fig, 'cast', 1.4); this.say(uid, opt.kind === 'flood' ? 'Time to swim!' : opt.kind === 'avalanche' ? 'Here we climb!' : 'Run for it!', {dur:1.8}); }
    else if (kind === 'detour') { const col = {volcano:'#ff8a3a', flood:'#5ec8ff', avalanche:'#ffffff'}[opt.kind] || '#ffd166'; this.swirl(t.fig.root.position, col); this.say(uid, opt.kind === 'flood' ? 'All aboard the ferry!' : 'The long way round...', {dur:2}); this.whenIdle(uid, () => this.swirl(t.fig.root.position, col)); }
    else if (kind === 'think') this.think(uid, true);
  }
  chest(t){
    const p = t.fig.root.position, G = new T.Group(); G.position.set(p.x + 0.35, 0.1, p.z + 0.1); this.scene.add(G);
    put(G, box(0.26, 0.16, 0.18, '#8a5531'), 0, 0.08, 0); put(G, box(0.27, 0.03, 0.19, '#e9a826'), 0, 0.06, 0);
    const lid = new T.Group(); lid.position.set(0, 0.16, -0.09); G.add(lid); put(lid, box(0.26, 0.07, 0.18, '#9a6236'), 0, 0.035, 0.09);
    const coins = []; for (let k = 0; k < 10; k++) { const c = put(this.scene, cyl(0.04, 0.04, 0.012, '#ffd166', 10, GLOW('#a06a00')), G.position.x, 0.3, G.position.z, Math.PI / 2); coins.push({c, v:[(Math.random() - 0.5) * 1.6, 1.8 + Math.random() * 1.4, (Math.random() - 0.5) * 1.6]}); }
    let life = 0; G.scale.setScalar(0.01);
    this.addFx(dt => {
      life += dt; G.scale.setScalar(Math.min(1, life * 5)); lid.rotation.x = -Math.min(1.9, Math.max(0, life - 0.25) * 6);
      coins.forEach(({c, v}) => { if (life < 0.3) return; v[1] -= 6 * dt; c.position.x += v[0] * dt; c.position.y = Math.max(0.1, c.position.y + v[1] * dt); c.position.z += v[2] * dt; c.rotation.y += dt * 10; });
      if (life > 2.4) { const k = 1 - (life - 2.4) * 3; G.scale.setScalar(Math.max(0.01, k)); coins.forEach(({c}) => c.scale.setScalar(Math.max(0.01, k))); }
      if (life > 2.75) { this.scene.remove(G); coins.forEach(({c}) => this.scene.remove(c)); return false; }
      return true;
    });
  }
  storm(t){
    const p = t.fig.root.position.clone(), G = new T.Group(); G.position.set(p.x, 1.9, p.z); this.scene.add(G);
    for (let k = 0; k < 6; k++) put(G, sph(0.22 + (k % 3) * 0.06, '#4c4f63', 1), Math.cos(k) * 0.3, Math.sin(k * 2) * 0.06, Math.sin(k) * 0.25);
    const n = 50, g = new T.BufferGeometry(), pos = new Float32Array(n * 3); for (let k = 0; k < n; k++) pos.set([(Math.random() - 0.5) * 0.8, -Math.random() * 1.8, (Math.random() - 0.5) * 0.7], k * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); const rain = new T.Points(g, new T.PointsMaterial({color:'#bfe3ff', size:0.05, transparent:true, opacity:0.8})); G.add(rain);
    let life = 0, struck = false;
    this.addFx(dt => {
      life += dt; G.position.x = t.fig.root.position.x + Math.sin(life * 3) * 0.1; G.position.z = t.fig.root.position.z;
      for (let k = 0; k < n; k++) { pos[k * 3 + 1] -= dt * 3.5; if (pos[k * 3 + 1] < -1.8) pos[k * 3 + 1] = 0; } g.attributes.position.needsUpdate = true;
      if (!struck && life > 0.5) { struck = true; this.flash = 1; this.burst(t.fig.root.position.clone().add(new T.Vector3(0, 0.3, 0)), ['#fff8b0', '#ffffff'], 30, {speed:1.6}); }
      if (life > 1.3 && life < 1.4) this.flash = 0.7;
      G.scale.setScalar(life > 2.5 ? Math.max(0.01, 1 - (life - 2.5) * 3) : Math.min(1, life * 4));
      if (life > 2.85) { this.scene.remove(G); return false; }
      return true;
    });
  }
  card(t, good){
    const c = document.createElement('canvas'); c.width = 128; c.height = 180; const g = c.getContext('2d');
    g.fillStyle = '#2a1630'; g.fillRect(0, 0, 128, 180); g.strokeStyle = '#ffd166'; g.lineWidth = 8; g.strokeRect(8, 8, 112, 164);
    g.font = '900 90px Georgia'; g.fillStyle = good ? '#ffd166' : '#ff7a8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(good ? '★' : '☾', 64, 92);
    const m = new T.Mesh(new T.PlaneGeometry(0.42, 0.6), new T.MeshBasicMaterial({map:cTex(c), side:T.DoubleSide, transparent:true}));
    this.scene.add(m); let life = 0;
    this.addFx(dt => {
      life += dt; const hp = this.headPos(this.uidOf(t)) || t.fig.root.position; m.position.set(hp.x, hp.y + 0.2 + Math.min(life, 0.6) * 0.5, hp.z); m.rotation.y = life * 5 * Math.max(0.15, 1 - life / 1.2);
      if (life > 2.2) m.material.opacity = Math.max(0, 1 - (life - 2.2) * 3);
      if (life > 2.6) { this.scene.remove(m); return false; }
      return true;
    });
    this.burst(t.fig.root.position.clone().add(new T.Vector3(0, 1.2, 0)), good ? ['#ffd166', '#fff3b0'] : ['#b04cff', '#ff7a8a'], 30, {speed:1.4});
  }
  uidOf(t){ return Object.keys(this.tokens).find(u => this.tokens[u] === t); }
  swirl(pos, color){
    const ring = new T.Mesh(new T.TorusGeometry(0.38, 0.03, 6, 30), new T.MeshBasicMaterial({color, transparent:true}));
    ring.rotation.x = Math.PI / 2; ring.position.set(pos.x, 0.1, pos.z); this.scene.add(ring); let life = 0;
    this.addFx(dt => { life += dt; ring.position.y = 0.1 + life * 0.9; ring.scale.setScalar(1 + Math.sin(life * 6) * 0.1 - life * 0.25); ring.material.opacity = Math.max(0, 1 - life / 1.2); if (life > 1.2) { this.scene.remove(ring); return false; } return true; });
    this.burst(new T.Vector3(pos.x, 0.3, pos.z), [color, '#ffffff'], 30, {up:true, speed:1.2, grav:0.5});
  }
  projectile(from, to, color, done){
    const orb = put(this.scene, sph(0.09, color, 1, GLOW(color)), 0, 0, 0); let life = 0;
    const a = from.fig.root.position.clone().add(new T.Vector3(0, 0.8, 0));
    this.addFx(dt => {
      life += dt; const k = Math.min(1, life / 0.9), b = to.fig.root.position.clone().add(new T.Vector3(0, 0.7, 0));
      orb.position.copy(a).lerp(b, k); orb.position.y += Math.sin(k * Math.PI) * 1.2;
      if (Math.random() < 0.5) this.burst(orb.position.clone(), [color], 2, {speed:0.3, dur:0.4, grav:0, lift:0, size:0.1});
      if (k >= 1) { this.scene.remove(orb); done && done(); return false; }
      return true;
    });
  }
  fireworks(){
    const c = this.castleAt, cols = [['#ff5a6e', '#ffd166'], ['#7df3ff', '#ffffff'], ['#a6ff7a', '#ffd166'], ['#ff8ab8', '#b04cff']];
    for (let k = 0; k < 7; k++) setTimeout(() => { if (this.dead) return; this.burst(new T.Vector3(c.x + (Math.random() - 0.5) * 3, 2.6 + Math.random() * 1.2, c.z - 1.2 + (Math.random() - 0.5)), cols[k % 4], 70, {speed:2, grav:1.2, dur:1.6, lift:0, size:0.16}); if (this.cfg.onFirework) this.cfg.onFirework(); }, k * 380);
  }
  /* players: [{uid, char, pos}] */
  setPlayers(list, curUid, opts){
    opts = opts || {};
    list.forEach(p => {
      let tk = this.tokens[p.uid];
      if (!tk) {
        const fig = makeFigure(p.char); this.scene.add(fig.root);
        fig.root.traverse(o => { if (o.isMesh && o.geometry !== geoCache.blob) o.castShadow = true; });
        tk = this.tokens[p.uid] = {fig, disp:p.pos, target:p.pos, queue:[], mv:null, pos:this.tilePos(p.pos), face:0};
        fig.root.position.copy(tk.pos);
      }
      if (p.pos !== tk.target) {
        const from = tk.queue.length ? tk.queue[tk.queue.length - 1] : (tk.mv ? tk.mv.to : tk.disp);
        let path = p.path && p.path.length && p.path[p.path.length - 1] === p.pos ? p.path.slice() : (this.cfg.route ? this.cfg.route(from, p.pos) : null);
        if (opts.instant || !path || path.length > 24) { tk.queue = []; tk.mv = null; tk.disp = p.pos; tk.pos = this.tilePos(p.pos); tk.fig.root.position.copy(tk.pos); }
        else tk.queue.push(...path);
        tk.target = p.pos;
      }
    });
    if (curUid !== undefined) this.cur = curUid;
  }
  isMoving(){ return Object.values(this.tokens).some(t => t.mv || t.queue.length); }
  emote(uid, kind){ const t = this.tokens[uid]; if (t) emote(t.fig, kind); }
  /* is this hero (and everyone) standing still */
  settled(){ return !this.isMoving(); }
  frame(){
    const rawdt = this.clock.getDelta(), dt = Math.min(0.05, rawdt), tt = this.clock.elapsedTime;
    if (document.hidden) return;
    const q = this.q || (this.q = {n:0, s:0, lvl:0, skip:1}); if (!q.init) { q.init = 1; if (/lowfx/.test(location.search)) { q.lvl = 4; this.degrade(4); } }
    q.n++; q.s += Math.min(rawdt, 0.25) * 1000 / (this.gap > 20 ? 33.4 : 16.7);
    if (q.n >= 30) { const slow = q.s / q.n; q.n = 0; q.s = 0; if (q.skip > 0) q.skip--; else if (slow > 1.4 && q.lvl < 4 && !window.__NOADAPT) { q.lvl++; q.skip = 1; this.degrade(q.lvl); } }
    this.anims.forEach(f => f(tt));
    this.updateAmbience(tt);
    this.sp && this.updateMagic(dt, tt);
    { const L = this.fxs; this.fxs = []; const keep = L.filter(f => f(dt)); this.fxs = keep.concat(this.fxs); } // effects may start new effects

    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 3); }
    // where idle heroes stand (share a square nicely)
    const at = {};
    Object.entries(this.tokens).forEach(([u, t]) => { if (!t.mv && !t.queue.length) (at[t.disp] = at[t.disp] || []).push(u); });
    Object.entries(this.tokens).forEach(([u, t]) => {
      const f = t.fig;
      if (!t.mv && t.queue.length) { const to = t.queue.shift(); t.mv = {from:t.disp, to, k:0, a:f.root.position.clone(), b:this.tilePos(to)}; }
      if (t.mv) {
        const m = t.mv; m.k = Math.min(1, m.k + dt / (t.fling ? 1.1 : 0.36));
        const p = m.a.clone().lerp(m.b, m.k); p.y = 0.13 + Math.sin(Math.PI * m.k) * (t.fling || 0.07); if (t.fling) { f.body.rotation.x = t.nospin ? 0 : -6.283 * m.k; if (this.cn % 2) this.spark(p.x, p.y + 0.4, p.z, 0, 0, 0, 0.6, '#ffffff', 0.4); }
        f.root.position.copy(p); f.walking = true;
        t.face = Math.atan2(m.b.x - m.a.x, m.b.z - m.a.z);
        if (m.k >= 1) {
          t.disp = m.to; t.mv = null; if (t.fling) { t.fling = 0; t.nospin = 0; f.body.rotation.x = 0; this.poof(m.b, ['#ffffff', '#cfe9ff']); this.shock(m.b, '#ffffff', 0.8, 0.5); } this.cfg.onStep && this.cfg.onStep(u);
          // heroes standing on the square you pass wave hello
          Object.entries(this.tokens).forEach(([u2, o]) => { if (u2 !== u && !o.mv && !o.queue.length && o.disp === m.to && !o.fig.emote && !o.thinking) emote(o.fig, 'wave', 1.2); });
          if (!t.queue.length && t.after) { const a = t.after; t.after = null; a.forEach(fn => fn(t)); }
        }
      } else {
        f.walking = false;
        const grp = at[t.disp] || [u], i = grp.indexOf(u), n = grp.length;
        const base = this.tilePos(t.disp), off = new T.Vector3();
        if (n > 1) { const a = i / n * Math.PI * 2; off.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22); }
        const want = base.add(off); want.y = 0.136;
        f.root.position.lerp(want, Math.min(1, dt * 8));
        const nn = this.bd.tiles[t.disp].next, cur = this.tilePos(t.disp), nx = this.tilePos(nn.length ? nn[0] : t.disp);
        const fwd = t.disp === this.fin ? Math.atan2(0, -1) : Math.atan2(nx.x - cur.x, nx.z - cur.z);
        const lk = t.lookAt && tt < t.lookUntil && this.tokens[t.lookAt];
        if (lk) { const lp = lk.fig.root.position; t.face = Math.atan2(lp.x - f.root.position.x, lp.z - f.root.position.z); }
        else if (!f.emote || f.emote.kind === 'think') t.face = fwd + (u === this.cur ? 0.6 : 0.3);
        // idle fidgets
        if (!f.emote && u !== this.cur) { t.idleAt = t.idleAt || tt + 5 + Math.random() * 8; if (tt > t.idleAt) { t.idleAt = tt + 7 + Math.random() * 10; emote(f, Math.random() < 0.5 ? 'wave' : 'look', 1.6); } }
      }
      let d = t.face - f.root.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
      f.root.rotation.y += d * Math.min(1, dt * 10);
      animateFigure(f, dt);
    });
    // ring + camera follow
    const ct = this.tokens[this.cur];
    if (ct) {
      this.ring.visible = true; this.ring.position.set(ct.fig.root.position.x, 0.16 + Math.sin(tt * 4) * 0.02, ct.fig.root.position.z);
      this.ring.scale.setScalar(1 + Math.sin(tt * 4) * 0.08);
      this.shiftK = (this.shiftK || 0) + ((this.shift ? 1 : 0) - (this.shiftK || 0)) * Math.min(1, dt * 4);
      if (!this.cfg.demo && (!this.userAt || performance.now() - this.userAt > 3500) && !this.dragging) {
        const fw = new T.Vector3().subVectors(this.focus, this.cam.position); fw.y = 0; fw.normalize();
        const want = (this.fo && tt < this.fo.until) ? new T.Vector3(this.fo.pos.x, 0.4, this.fo.pos.z) : new T.Vector3(ct.fig.root.position.x, 0.4, ct.fig.root.position.z).addScaledVector(fw, -0.5 * this.shiftK);
        this.focus.lerp(want, Math.min(1, dt * 3));
      }
    } else this.ring.visible = false;
    if (this.cfg.demo) {
      const lead = Object.values(this.tokens)[0];
      if (lead) this.focus.lerp(new T.Vector3(lead.fig.root.position.x, 0.5, lead.fig.root.position.z), Math.min(1, dt * 1.5));
      const a = Math.sin(tt * 0.15) * 0.6;
      this.cam.position.set(this.focus.x + Math.sin(a) * 4.4, this.focus.y + 1.75, this.focus.z + Math.cos(a) * 4.4);
      this.cam.lookAt(this.focus.x, this.focus.y + 0.3, this.focus.z - 1.2);
    } else if (this.controls) {
      const C = this.controls, d = this.focus.clone().sub(C.target);
      C.target.add(d); this.cam.position.add(d); C.update(); const gy = this.hF(this.cam.position.x, this.cam.position.z) + 0.5; if (this.cam.position.y < gy) { this.cam.position.y = gy; this.cam.lookAt(C.target); }
    }
    if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 1.2); this.cam.position.x += (Math.random() - 0.5) * 0.12 * this.shake; this.cam.position.y += (Math.random() - 0.5) * 0.12 * this.shake; }
    // from sunset in the meadows to a starry night at the castle
    const L = LOOK, fp = Math.max(0, Math.min(5, this.regionAt(this.focus.z))), bz = this.bz, u = Math.max(0, Math.min(1, (bz[fp] - this.focus.z) / Math.max(0.1, bz[fp] - bz[fp + 1]))), pos = Math.max(0, Math.min(5, fp + u - 0.5)), i0 = Math.floor(pos), i1 = Math.min(5, i0 + 1), k = pos - i0, mix = a => a[i0] + (a[i1] - a[i0]) * k, c1 = this.c1 || (this.c1 = new T.Color()), c2 = this.c2 || (this.c2 = new T.Color());
    const ez = this.lkInit ? Math.min(1, dt * 1.5) : 1; this.lkInit = 1; const night = GX.U.night.value += (mix(L.night) - GX.U.night.value) * ez;
    this.sky.lerp(c1.set(L.fog[i0]).lerp(c2.set(L.fog[i1]), k), ez); this.scene.fog.color.copy(this.sky); this.dome.material.uniforms.uFog.value.copy(this.sky); this.dome.position.copy(this.cam.position);
    if (this.halo) this.halo.opacity = 0.42 + night * 0.4;
    GX.U.time.value = tt; const hr = ct || Object.values(this.tokens)[0]; if (hr) GX.U.hero.value.copy(hr.fig.root.position).setY(0.55); else GX.U.hero.value.set(0, -99, 0);
    this.cn = (this.cn || 0) + 1; if (this.cn % 6 === 1) this.updateCull(); this.updateLamps(tt);
    const vo = this.cfg.demo ? 0 : -0.15 + 0.22 * (this.shiftK || 0); if (this.vo == null || Math.abs(this.vo - vo) > 0.001) { this.vo = vo; this.cam.setViewOffset(this.vw, this.vh, 0, vo * this.vh, this.vw, this.vh); }
    if (this.repaint) { this.repaint = false; this.paint(); }
    const U = GX.L, fg = this.scene.fog; this.useRamp(); U.uFog.value.copy(this.sky); U.uFr.value.set(fg.near, fg.far); U.uWarm.value = Math.max(0, Math.min(1, (this.sky.r - this.sky.b) * 4 + 0.75)); U.uFlash.value = this.flash; U.uTile.value = 0.1 + night * 0.35; U.uHide.value = 1;
    [...this.pool, this.fireLight].forEach((l, i) => { U.uL.value[i].set(l.position.x, l.intensity > 0 ? l.position.y : -99, l.position.z, 1 / (l.distance * l.distance)); U.uLc.value[i].set(l.color.r, l.color.g, l.color.b).multiplyScalar(l.intensity * 1.3); });
    this.R.toneMappingExposure = 0.95 + night * 0.25; this.R.render(this.scene, this.cam);
  }
  dispose(){ this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls && this.controls.dispose(); this.plots.forEach(p => { p.rt && p.rt.dispose(); }); this.R.domElement.removeEventListener('webglcontextrestored', this.lost); this.R.dispose(); try { this.R.forceContextLoss(); } catch (e) {} this.R.domElement.remove(); }
}
RQ3D.World = World;
})();
