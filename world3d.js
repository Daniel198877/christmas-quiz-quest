/* Christmas Quiz Quest 3D: the world, the hero figures and their animations (Three.js r147). */
(function(){
const T = window.THREE;
if (T && T.ColorManagement) T.ColorManagement.legacyMode = false;
const RQ3D = window.RQ3D = { ok:false };
if (!T) return;
try { const c = document.createElement('canvas'); RQ3D.ok = !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) {}
if (!RQ3D.ok) return;

/* ---------- small builders ---------- */
const matCache = {}, geoCache = {};
const cleanOpt = o => { if (!o) return o; const r = Object.assign({}, o); delete r.shininess; delete r.specular; return r; };
const M = (c, o) => { const k = c + (o ? JSON.stringify(o) : ''); return matCache[k] || (matCache[k] = new T.MeshStandardMaterial(Object.assign({color:c, roughness:0.64, metalness:0.02}, cleanOpt(o)))); };
const geo = (k, f) => geoCache[k] || (geoCache[k] = f());
const mesh = (g, c, o) => { const m = new T.Mesh(g, (c && c.isMaterial) ? c : M(c, o)); m.castShadow = true; return m; };
function roundedBox(w, h, d){
  const r = Math.min(0.03, Math.min(w, h, d) * 0.28), g = new T.BoxGeometry(w, h, d, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, hs = [w / 2, h / 2, d / 2];
  const rm = (v, hh) => { const a = Math.abs(v) / hh, m = a <= 0.5 ? a * 2 * (hh - r) : (hh - r) + (a - 0.5) * 2 * r; return Math.sign(v) * m; };
  for (let i = 0; i < p.count; i++) {
    const q = [rm(p.getX(i), hs[0]), rm(p.getY(i), hs[1]), rm(p.getZ(i), hs[2])], inn = q.map((v, k) => Math.max(-(hs[k] - r), Math.min(hs[k] - r, v))), dv = q.map((v, k) => v - inn[k]), l = Math.hypot(dv[0], dv[1], dv[2]);
    if (l > 1e-6) { p.setXYZ(i, inn[0] + dv[0] / l * r, inn[1] + dv[1] / l * r, inn[2] + dv[2] / l * r); n.setXYZ(i, dv[0] / l, dv[1] / l, dv[2] / l); } else p.setXYZ(i, q[0], q[1], q[2]);
  }
  return g;
}
const box = (w, h, d, c, o) => mesh(geo(`b${w},${h},${d}`, () => roundedBox(w, h, d)), c, o);
const cyl = (rt, rb, h, c, seg = 10, o) => mesh(geo(`c${rt},${rb},${h},${seg}`, () => new T.CylinderGeometry(rt, rb, h, seg)), c, seg <= 7 ? Object.assign({flatShading:true}, o) : o);
const cone = (r, h, c, seg = 10, o) => cyl(0.001, r, h, c, seg, o);
const sph = (r, c, det = 1, o) => mesh(geo(`s${r},${det}`, () => new T.IcosahedronGeometry(r, det + 1)), c, o);
const hemi = (r, c, o) => mesh(geo(`h${r}`, () => new T.SphereGeometry(r, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2)), c, o);
const tor = (r, t, c, arc = Math.PI * 2, o) => mesh(geo(`t${r},${t},${arc}`, () => new T.TorusGeometry(r, t, 8, 24, arc)), c, o);
const cap = (r, len, c, o) => mesh(geo(`cp${r},${len}`, () => new T.CapsuleGeometry(r, len, 4, 10)), c, o);
const cTex = c => { const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
function setupR(R){ R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 0.92; }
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
  return geo('wing', () => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.46, 0.28); s.lineTo(0.4, 0.08); s.lineTo(0.46, -0.06); s.lineTo(0.28, -0.02); s.lineTo(0.24, -0.18); s.lineTo(0.12, -0.06); s.lineTo(0, -0.08); return new T.ShapeGeometry(s); });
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
      put(P.body, box(0.23, 0.32, 0.02, '#e8e1d0'), 0, 0.4, 0.15);
      put(P.body, box(0.2, 0.26, 0.1, '#6b4426'), 0, 0.42, -0.18);
      [['#ff7ad9', -0.05], ['#7dffd0', 0.0], ['#ffd166', 0.05]].forEach(([c, x]) => put(P.body, sph(0.035, c, 1, GLOW(c)), x, 0.6, -0.18));
      put(P.handR, sph(0.065, '#7dff9a', 1, GLOW('#3fe07a')), 0, 0.09, 0.02); put(P.handR, cyl(0.02, 0.02, 0.08, '#d0e8f0', 6), 0, 0.17, 0.02); put(P.handR, cyl(0.024, 0.024, 0.03, '#8a5a2b', 6), 0, 0.22, 0.02);
    }},
  santa:{skin:'#f2c9a5', robe:'#d8232f', sleeve:'#c01c28', pants:'#8a1620', boots:'#1e1a1a', scale:1.04,
    build(P){
      const hat = put(P.head, cone(0.13, 0.3, '#d8232f', 10), 0, 0.2, -0.02, -0.4); put(hat, sph(0.04, '#ffffff', 1), 0, 0.16, 0); put(P.head, tor(0.125, 0.032, '#ffffff'), 0, 0.09, 0, Math.PI / 2);
      const b = put(P.head, sph(0.1, '#ffffff', 2), 0, -0.1, 0.07); b.scale.set(1, 1.25, 0.7);
      [-1, 1].forEach(s => { put(P.head, sph(0.04, '#ffffff', 1), s * 0.04, -0.035, 0.11); put(P.head, box(0.05, 0.015, 0.02, '#ffffff'), s * 0.045, 0.045, 0.105); });
      put(P.body, cyl(0.232, 0.232, 0.06, '#1e1a1a', 14), 0, 0.28, 0); put(P.body, box(0.07, 0.065, 0.03, '#e9c34a'), 0, 0.28, 0.235);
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
      put(P.head, sph(0.128, '#e2b02a', 1), 0, 0.01, 0);
      put(P.head, box(0.16, 0.025, 0.03, '#2a1a10'), 0, 0.0, 0.118);
      put(P.head, box(0.025, 0.09, 0.03, '#2a1a10'), 0, -0.04, 0.118);
      put(P.head, box(0.03, 0.12, 0.2, '#fff8e6'), 0, 0.15, -0.02);
      [-1, 1].forEach(s => put(P.body, sph(0.07, '#e2b02a', 1), s * 0.17, 0.56, 0));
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
      put(P.body, tor(0.17, 0.025, '#2a92b8'), 0, 0.31, 0, Math.PI / 2);
      put(P.body, box(0.06, 0.4, 0.02, '#2a92b8'), 0, 0.27, 0.15, -0.2);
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
      [-1, 1].forEach(s => put(P.body, sph(0.075, '#c9d1dc', 1), s * 0.17, 0.56, 0));
      const sh = new T.Group(); put(P.handL, sh, 0.05, 0.08, 0.05, 0, 0.35, 0);
      put(sh, box(0.03, 0.3, 0.22, '#2f4fa8'), 0, 0, 0);
      put(sh, box(0.01, 0.24, 0.04, '#ffd166'), 0.018, 0, 0);
      put(sh, box(0.01, 0.04, 0.17, '#ffd166'), 0.018, 0.03, 0);
      put(P.handR, box(0.036, 0.44, 0.012, '#e9eef4'), 0, 0.28, 0);
      put(P.handR, box(0.15, 0.026, 0.035, '#6b4426'), 0, 0.055, 0);
    }}
};

function makeFigure(id){
  const D = DESIGNS[id] || DESIGNS.knight;
  const root = new T.Group(), body = new T.Group(); root.add(body);
  const s = D.scale || 1; body.scale.setScalar(s);
  const P = {id, root, body, legs:[], wings:[], spin:[], t:Math.random() * 10, walk:0, walking:false, emote:null, s, D};
  const skin = D.skin;
  // soft contact shadow
  const blob = new T.Mesh(geo('blob', () => new T.CircleGeometry(0.2, 18)), new T.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.28, depthWrite:false}));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.012; root.add(blob); P.blob = blob;
  [-1, 1].forEach(side => {
    const g = new T.Group(); g.position.set(side * 0.065, 0.27, 0); body.add(g);
    put(g, cap(0.05, 0.1, D.pants), 0, -0.1, 0);
    put(g, box(0.1, 0.07, 0.15, D.boots), 0, -0.235, 0.02);
    P.legs.push(g);
  });
  if (D.robe) put(body, cyl(0.12, 0.23, 0.46, D.robe, 24), 0, 0.26, 0);
  else {
    const [rt, rb] = D.torso || [0.13, 0.15];
    put(body, cyl(rt, rb, 0.3, D.top, 24), 0, 0.42, 0);
    put(body, cyl(rb + 0.005, rb + 0.005, 0.05, D.belt || '#4a2e1a', 12), 0, 0.29, 0);
  }
  put(body, cyl(0.045, 0.05, 0.06, skin, 8), 0, 0.575, 0);
  const head = new T.Group(); head.position.set(0, 0.67, 0); body.add(head); P.head = head;
  put(head, sph(0.115, skin, 2), 0, 0, 0);
  [-1, 1].forEach(s2 => put(head, sph(0.017, '#1b1020', 1), s2 * 0.042, 0.015, 0.103));
  put(head, sph(0.021, skin, 1), 0, -0.022, 0.113);
  [-1, 1].forEach(s2 => { put(head, sph(0.011, '#ffffff', 1), s2 * 0.042 + s2 * 0.004, 0.019, 0.113); put(head, box(0.05, 0.009, 0.012, '#5a3a22'), s2 * 0.045, 0.055, 0.103, 0, 0, s2 * -0.18); const ch = put(head, sph(0.022, '#ff9a9a', 1, {transparent:true, opacity:0.35}), s2 * 0.07, -0.025, 0.088); ch.scale.set(1, 0.7, 0.4); });
  put(head, box(0.036, 0.008, 0.01, '#a05a50'), 0, -0.058, 0.108);
  [-1, 1].forEach(side => {
    const g = new T.Group(); g.position.set(side * 0.175, 0.55, 0); body.add(g);
    put(g, cap(0.042, 0.15, D.sleeve || D.top || D.robe), 0, -0.11, 0);
    put(g, sph(0.042, skin, 1), 0, -0.245, 0);
    const hand = new T.Group(); hand.position.set(0, -0.25, 0); g.add(hand);
    if (side < 0) { P.armR = g; P.handR = hand; } else { P.armL = g; P.handL = hand; }
  });
  P.baseR = D.poseR || 0; P.baseL = D.poseL || 0;
  D.build(P);
  if (!['rogue', 'santa', 'queen'].includes(id)) { put(body, tor(0.1, 0.035, '#d8232f'), 0, 0.57, 0, Math.PI / 2); put(body, box(0.06, 0.2, 0.025, '#ffffff'), 0.06, 0.47, 0.11, 0.1); put(body, box(0.06, 0.04, 0.026, '#d8232f'), 0.06, 0.5, 0.11, 0.1); }
  if (id === 'elf' || id === 'bard') { const hat = put(head, cone(0.13, 0.3, '#d8232f', 10), 0, 0.2, -0.02, -0.32); put(head, tor(0.125, 0.03, '#ffffff'), 0, 0.1, 0, Math.PI / 2); put(hat, sph(0.04, '#ffffff', 1), 0, 0.16, 0); }
  return P;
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
  scene.add(new T.HemisphereLight('#fff6e6', '#4a3358', 0.35));
  const d = new T.DirectionalLight('#fff0d8', 1.1); d.position.set(2, 4, 3); scene.add(d);
  const r = new T.DirectionalLight('#b9a8ff', 0.35); r.position.set(-3, 2, -2); scene.add(r);
}

/* ---------- portraits (rendered once, used as images) ---------- */
RQ3D.portraits = function(ids){
  const out = {};
  const R = new T.WebGLRenderer({antialias:true, alpha:true, preserveDrawingBuffer:true});
  R.setPixelRatio(1); R.setSize(240, 240); R.setClearColor(0x000000, 0); setupR(R);
  const scene = new T.Scene(); lightRig(scene); scene.environment = makeEnv(R);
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
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2)); R.setClearColor(0x000000, 0); setupR(R);
    el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%';
    this.scene = new T.Scene(); lightRig(this.scene); this.scene.environment = makeEnv(R);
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
    this.R.render(this.scene, this.cam);
  }
  dispose(){ cancelAnimationFrame(this.raf); this.ro.disconnect(); this.R.dispose(); try { this.R.forceContextLoss(); } catch (e) {} this.R.domElement.remove(); }
}
RQ3D.Preview = Preview;

/* ---------- the world ---------- */
const SKY = ['#cfe2f1', '#b3c9d8', '#d4e6f3', '#c5c9e6', '#e7d6e6', '#2b3260'];
function iconTexture(color, svgInner, ring){
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,248,230,.95)'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 56, 0, Math.PI * 2); g.stroke();
  const tex = cTex(c); tex.anisotropy = 4;
  tex.center.set(0.5, 0.5); tex.rotation = Math.PI / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="128" height="128" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" color="#fff">${svgInner}</svg>`;
  const img = new Image();
  img.onload = () => { g.drawImage(img, 30, 30, 68, 68); tex.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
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

class World {
  constructor(el, bd, cfg){
    TR = cfg.tr || (s => s); this.el = el; this.bd = bd; this.cfg = cfg; this.tokens = {}; this.cur = null; this.anims = []; this.fxs = []; this.flash = 0; this.fin = bd.len != null ? bd.len - 1 : bd.tiles.length - 1;
    const R = this.R = new T.WebGLRenderer({antialias:true, powerPreference:'high-performance'});
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); setupR(R);
    R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    el.appendChild(R.domElement); R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    const S = this.scene = new T.Scene();
    this.sky = new T.Color(SKY[0]); S.background = this.sky.clone(); S.fog = new T.Fog(this.sky.clone(), 10, 27);
    this.cam = new T.PerspectiveCamera(42, 1, 0.1, 90);
    S.add(this.hemi = new T.HemisphereLight('#f2f6ff', '#5a5d86', 0.3)); S.environment = makeEnv(R);
    const sun = this.sun = new T.DirectionalLight('#fff1d6', 1.5); sun.castShadow = true;
    { const mob = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent); sun.shadow.mapSize.set(mob ? 1024 : 2048, mob ? 1024 : 2048); } Object.assign(sun.shadow.camera, {left:-7, right:7, top:7, bottom:-7, near:0.5, far:30}); sun.shadow.bias = -0.0006;
    S.add(sun); S.add(sun.target);
    this.X = x => (x - 200) / 40; this.Z = y => (y - bd.H / 2) / 40;
    this.prepRoad(); this.buildGround(); this.buildRoad(); this.buildTiles(); this.buildDecor(cfg.decor); this.buildCastle(); this.buildLabels(); try { this.buildChristmas(); } catch (e) { console.warn(e); }
    try { this.buildWater(); this.buildShortcuts(); this.buildAmbience(); } catch (e) { console.warn(e); }
    try { this.buildMagic(); } catch (e) { console.warn(e); this.sp = null; }
    // ring under the active hero
    this.ring = new T.Mesh(new T.TorusGeometry(0.27, 0.025, 6, 32), new T.MeshBasicMaterial({color:'#ffd166'}));
    this.ring.rotation.x = Math.PI / 2; S.add(this.ring); this.ring.visible = false;
    // camera + controls
    const t0 = this.tilePos(0);
    this.focus = new T.Vector3(t0.x, 0.4, t0.z);
    this.offset = new T.Vector3(0, 4.2, 5.4);
    this.cam.position.copy(this.focus).add(this.offset); this.cam.lookAt(this.focus);
    if (T.OrbitControls && !cfg.demo) {
      const C = this.controls = new T.OrbitControls(this.cam, R.domElement);
      C.enablePan = false; C.enableDamping = true; C.dampingFactor = 0.12; C.minDistance = 2.4; C.maxDistance = 16; C.maxPolarAngle = 1.32; C.minPolarAngle = 0.25;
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
    const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); }; loop();
  }
  degrade(l){
    if (l === 1) { this.R.setPixelRatio(1); this.resize(); }
    else if (l === 2) { this.sun.castShadow = false; }
    else if (l === 3) { (this.herds || []).forEach(h => { h.G.visible = false; h.off = true; }); this.aurora && this.aurora.forEach(a => { a.m.visible = false; }); this.scene.environment = null; }
  }
  resize(){ const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300; this.R.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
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
  hAt(x, z){
    const d = this.roadDist(x, z), f = Math.min(1, Math.max(0, (d - 0.75) / 1.6));
    const reg = this.regionAt(z), amp = [0.35, 0.4, 0.12, 1.1, 0.45, 0.7][reg];
    const n = Math.sin(x * 1.3 + z * 0.7) * 0.5 + Math.sin(x * 0.6 - z * 1.1 + 1.7) * 0.35 + Math.sin(x * 2.3 + z * 1.9) * 0.15;
    let h = (n * 0.5 + 0.5) * amp * f;
    const e = Math.min(1, Math.max(0, (Math.abs(x) - 5.3) / 2.2));
    h += e * e * (reg === 2 ? 0.8 : 2.2) * (0.75 + 0.25 * n);
    return h;
  }
  buildGround(){
    const bd = this.bd, L = bd.H / 40 + 14, W = 20;
    const g = new T.PlaneGeometry(W, L, 50, Math.ceil(L * 2.2)); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new T.Color(), c2 = new T.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), h = this.hAt(x, z); pos.setY(i, h);
      const j = this.regionAt(z), REG = this.cfg.REG;
      const n = (Math.sin(x * 3.1 + z * 2.3) + Math.sin(x * 1.7 - z * 3.7)) * 0.25 + 0.5;
      c.set(REG[j].a).lerp(c2.set(REG[j].b), n);
      // blend toward neighbour regions near a border
      const b = this.bz, top = b[j + 1], bot = b[j];
      if (j < 5 && z - top < 1.2) c.lerp(c2.set(REG[j + 1].a), 0.5 * (1 - (z - top) / 1.2));
      if (j > 0 && bot - z < 1.2) c.lerp(c2.set(REG[j - 1].b), 0.5 * (1 - (bot - z) / 1.2));
      if (j === 3 && h > 0.75) c.lerp(c2.set('#f4f1ff'), Math.min(1, (h - 0.75) * 1.6));
      c.multiplyScalar(0.8 + Math.min(h, 1.2) * 0.1);
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new T.BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshStandardMaterial({vertexColors:true, roughness:0.92, metalness:0, bumpMap:(() => { const b = snowBump().clone(); b.repeat.set(36, 90); b.needsUpdate = true; return b; })(), bumpScale:0.22}));
    m.receiveShadow = true; this.scene.add(m);
  }
  ribbon(width, y, color, pts, opt){
    pts = pts || this.road; opt = opt || {};
    const n = pts.length, v = new Float32Array(n * 6), idx = [];
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const nx = -tz * width / 2, nz = tx * width / 2;
      const ya = opt.follow ? this.hAt(pts[i][0] + nx, pts[i][1] + nz) + y : y, yb = opt.follow ? this.hAt(pts[i][0] - nx, pts[i][1] - nz) + y : y;
      v.set([pts[i][0] + nx, ya, pts[i][1] + nz, pts[i][0] - nx, yb, pts[i][1] - nz], i * 6);
      if (i < n - 1) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(v, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, opt.mat || new T.MeshStandardMaterial({color, side:T.DoubleSide, roughness:0.95})); m.receiveShadow = true; this.scene.add(m);
    if (opt.nocap) return m;
    // caps
    [pts[0], pts[n - 1]].forEach(p => { const d = new T.Mesh(new T.CircleGeometry(width / 2, 16), m.material); d.rotation.x = -Math.PI / 2; d.position.set(p[0], y, p[1]); d.receiveShadow = true; this.scene.add(d); });
  }
  buildRoad(){ this.ribbon(0.78, 0.012, '#7a5a3a'); this.ribbon(0.6, 0.022, '#e8c98f'); }
  buildTiles(){
    const {CATS, SPECIAL, ICON} = this.cfg, tex = {};
    const texFor = (k, color) => tex[k] || (tex[k] = iconTexture(color, ICON[k]));
    this.tileMeshes = [];
    this.bd.tiles.forEach((t, i) => {
      const p = this.tilePos(i);
      let g, color, key, big = 1;
      if (t.t === 'start' || t.t === 'finish') { color = SPECIAL[t.t].c; key = t.t; big = 1.4; g = geo('tileBig', () => new T.CylinderGeometry(0.5, 0.54, 0.14, 28)); }
      else if (t.t === 'q' || t.t === 'portal') { color = CATS[t.cat].c; key = t.cat; g = geo('tile', () => new T.CylinderGeometry(0.34, 0.37, 0.13, 24)); }
      else { color = SPECIAL[t.t].c; key = t.t; g = geo('tileD', () => new T.CylinderGeometry(0.42, 0.45, 0.15, 4)); }
      const side = new T.MeshStandardMaterial({color:new T.Color(color).multiplyScalar(0.62), roughness:0.5, metalness:0.1});
      const top = new T.MeshStandardMaterial({map:texFor(key, color), roughness:0.42, metalness:0.05});
      const m = new T.Mesh(g, [side, top, side]);
      m.position.set(p.x, 0.075, p.z); m.castShadow = true; m.receiveShadow = true; m.userData.i = i;
      if (g === geoCache.tileD) m.rotation.y = 0;
      this.scene.add(m); this.tileMeshes.push(m);
      if (t.sc >= 0) {
        const kind = this.bd.scs[t.sc].kind, col = {trail:'#7dff9b', mine:'#ffb347', lava:'#ff5a3c'}[kind];
        const r = new T.Mesh(geo('scRing', () => new T.TorusGeometry(0.42, 0.03, 6, 28)), new T.MeshBasicMaterial({color:col}));
        r.position.set(p.x, 0.15, p.z); r.rotation.x = Math.PI / 2; this.scene.add(r);
        const hard = bubbleSprite('HARD', {plain:true, color:col}); hard.material.depthTest = true; hard.renderOrder = 0; hard.scale.set(0.75, 0.26, 1); hard.position.set(p.x, 0.5, p.z); this.scene.add(hard);
        this.anims.push(tt => { hard.position.y = 0.5 + Math.sin(tt * 2 + i) * 0.04; });
      }
      if (t.fork) this.signpost(i);
      if (t.t === 'portal') {
        const r = new T.Mesh(geo('portalRing', () => new T.TorusGeometry(0.45, 0.035, 6, 30)), new T.MeshBasicMaterial({color:'#7df3ff'}));
        r.position.set(p.x, 0.2, p.z); r.rotation.x = Math.PI / 2; this.scene.add(r);
        this.anims.push(tt => { r.position.y = 0.2 + Math.sin(tt * 3 + i) * 0.06; r.rotation.z = tt; });
      }
      if (t.t === 'treasure') {
        const ch = new T.Group(); ch.position.set(p.x + 0.0, 0.15, p.z - 0.05); this.scene.add(ch);
        put(ch, box(0.24, 0.14, 0.16, '#8a5531'), 0, 0.07, 0); put(ch, box(0.25, 0.06, 0.17, '#e9a826'), 0, 0.16, 0);
        put(ch, sph(0.05, '#ffd166', 0, GLOW('#a06a00')), 0, 0.2, 0);
        ch.scale.setScalar(0.8); ch.position.x += 0.0; ch.visible = false; // kept subtle: the tile icon says it
      }
      if (t.t === 'start') {
        put(this.scene, cyl(0.02, 0.02, 0.9, '#6b4426', 6), p.x + 0.42, 0.45, p.z - 0.1);
        const flag = put(this.scene, box(0.32, 0.2, 0.01, '#ff8456'), p.x + 0.59, 0.8, p.z - 0.1);
        this.anims.push(tt => { flag.rotation.y = Math.sin(tt * 3) * 0.25; });
      }
    });
  }
  buildDecor(list){
    const parts = {};
    const add = (key, mk, x, y, z, s, ry, sy) => { (parts[key] = parts[key] || {mk, m:[]}).m.push([x, y, z, s, ry, sy == null ? s : sy]); };
    const Pine = () => [geo('pineM', pineGeo), M('#ffffff', {vertexColors:true, roughness:0.85})];
    const Trunk = () => [geo('trunk', () => new T.CylinderGeometry(0.045, 0.06, 0.24, 8)), M('#5b3a22')];
    const Oak = () => [geo('oak', () => new T.IcosahedronGeometry(0.3, 2)), M('#d3e0ee')];
    const Oak2 = () => [geo('oak2', () => new T.IcosahedronGeometry(0.18, 2)), M('#bccfe2')];
    const Hill = () => [geo('hill', () => new T.SphereGeometry(0.6, 20, 10)), M('#f4f9ff')];
    const Wall = () => [geo('cwall', () => new T.BoxGeometry(0.4, 0.3, 0.34)), M('#f2e2bf')];
    const Roof = () => [geo('croof', () => new T.ConeGeometry(0.34, 0.26, 4)), M('#b5462f')];
    const Mtn = () => [geo('mtnM', mountainGeo), M('#ffffff', {vertexColors:true, roughness:0.9})];
    const Rock = () => [geo('rockM', rockGeo), M('#ffffff', {vertexColors:true, roughness:0.92, flatShading:true})];
    const Dune = () => [geo('dune', () => new T.SphereGeometry(0.8, 20, 10)), M('#f6f9ff')];
    const Cact = () => [geo('cact', () => new T.CylinderGeometry(0.05, 0.05, 0.5, 8)), M('#d9363e')];
    const CArm = () => [geo('carm', () => new T.CylinderGeometry(0.04, 0.04, 0.2, 6)), M('#ffffff')];
    const Spike = () => [geo('spike', () => new T.ConeGeometry(0.2, 0.75, 4)), M('#9fd8ff', {transparent:true, opacity:0.85})];
    const Reed = () => [geo('reed', () => new T.CylinderGeometry(0.012, 0.012, 0.32, 4)), M('#2f5d3a')];
    const Flw = c => () => [geo('flw', () => new T.IcosahedronGeometry(0.035, 0)), M(c)];
    const Crack = () => [geo('crack', () => new T.BoxGeometry(0.55, 0.012, 0.05)), new T.MeshBasicMaterial({color:'#e6f5ff'})];
    const Lava = () => [geo('lava', () => new T.CircleGeometry(0.5, 16)), new T.MeshBasicMaterial({color:'#bfe6fb'})];
    const Lava2 = () => [geo('lava2', () => new T.CircleGeometry(0.28, 14)), new T.MeshBasicMaterial({color:'#eaf8ff'})];
    const lakes = [];
    list.forEach(d => {
      const x = this.X(d.x), z = this.Z(d.y), s = d.s, y = this.hAt(x, z), ry = (d.x * 13.7 + d.y * 7.3) % 6.28;
      switch (d.k) {
        case 'pine': add('pn', Pine, x, y, z, s * 1.1, ry); break;
        case 'oak': add('t', Trunk, x, y + 0.12 * s, z, s, ry); add('o1', Oak, x, y + 0.42 * s, z, s, ry); add('o2', Oak2, x + 0.08 * s, y + 0.55 * s, z + 0.08 * s, s, ry); break;
        case 'flowers': ['#ffe36b', '#ff8ab8', '#ffffff', '#ffb347'].forEach((c, k) => add('f' + k, Flw(c), x + Math.cos(k * 1.7 + ry) * 0.12, y + 0.04, z + Math.sin(k * 1.7 + ry) * 0.12, 1, 0)); break;
        case 'hill': add('h', Hill, x, y - 0.05, z, s * 1.1, ry, s * 0.32); break;
        case 'cottage': add('cw', Wall, x, y + 0.15, z, 1, ry); add('cr', Roof, x, y + 0.43, z, 1, ry + Math.PI / 4); break;
        case 'lake': lakes.push([x, z, s]); break;
        case 'reeds': for (let k = 0; k < 3; k++) add('r', Reed, x + (k - 1) * 0.05, y + 0.16, z + (k % 2) * 0.04, 1, 0); break;
        case 'mountain': add('m', Mtn, x, y + 0.6 * s, z, s, ry); break;
        case 'rock': add('rk', Rock, x, y + 0.08 * s, z, s, ry); break;
        case 'dune': add('d', Dune, x, y - 0.05, z, s, ry, s * 0.28); break;
        case 'cactus': add('ca', Cact, x, y + 0.22, z, 1, ry); add('cb', CArm, x + 0.09, y + 0.3, z, 1, 0); add('cb', CArm, x - 0.09, y + 0.24, z, 1, 0); break;
        case 'crack': add('ck', Crack, x, y + 0.02, z, s, ry, 1); break;
        case 'spike': add('sp', Spike, x, y + 0.35 * s, z, s, ry); break;
        case 'lavapool': add('lv', Lava, x, y + 0.03, z, s, 0, 1); add('lv2', Lava2, x, y + 0.035, z, s, 0, 1); break;
      }
    });
    const mtx = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), sc = new T.Vector3();
    Object.entries(parts).forEach(([key, {mk, m}]) => {
      const [g, mat] = mk();
      const im = new T.InstancedMesh(g, mat, m.length);
      const flat = key === 'lv' || key === 'lv2';
      m.forEach(([x, y, z, s, ry, sy], i) => {
        e.set(flat ? -Math.PI / 2 : 0, flat ? 0 : ry, flat ? ry : 0); q.setFromEuler(e);
        mtx.compose(v.set(x, y, z), q, flat ? sc.set(s, s, 1) : sc.set(key === 'h' || key === 'd' ? s : s, sy, key === 'h' || key === 'd' ? s * 0.8 : s));
        im.setMatrixAt(i, mtx);
      });
      im.castShadow = !['f0','f1','f2','f3','lv','lv2','ck','h','d','r'].includes(key); im.receiveShadow = true;
      this.scene.add(im);
    });
    lakes.forEach(([x, z, s]) => {
      const rim = new T.Mesh(geo('lakeRim', () => new T.CircleGeometry(1, 24)), M('#ffffff', {flatShading:false}));
      rim.rotation.x = -Math.PI / 2; rim.scale.set(1.05 * s, 0.55 * s, 1); rim.position.set(x, this.hAt(x, z) + 0.02, z); rim.receiveShadow = true; this.scene.add(rim);
      const w = new T.Mesh(geo('lakeW', () => new T.CircleGeometry(1, 24)), new T.MeshStandardMaterial({color:'#b9e4f7', roughness:0.08, metalness:0.2}));
      w.rotation.x = -Math.PI / 2; w.scale.set(0.95 * s, 0.47 * s, 1); w.position.set(x, this.hAt(x, z) + 0.03, z); w.receiveShadow = true; this.scene.add(w);
    });
  }
  buildChristmas(){
    const sc = this.scene, bd = this.bd, cols = ['#ff3b4a', '#ffd166', '#4ade80', '#5ec8ff', '#ff8ad8'];
    const mats = cols.map(c => new T.MeshBasicMaterial({color:c}));
    // fairy lights strung along both edges of the road
    const dense = this.road, bulbs = [];
    for (let i = 3; i < dense.length - 3; i += 5) {
      const a = dense[i - 1], b = dense[i + 1]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      [-1, 1].forEach(sd => bulbs.push([dense[i][0] - tz * sd * 0.5, dense[i][1] + tx * sd * 0.5, (i / 5 + (sd > 0 ? 2 : 0)) | 0]));
    }
    const bg = geo('bulb', () => new T.SphereGeometry(0.045, 6, 5)), groups = cols.map(() => []);
    bulbs.forEach(([x, z, k]) => groups[k % cols.length].push([x, z]));
    const mtx = new T.Matrix4();
    groups.forEach((g, j) => { const im = new T.InstancedMesh(bg, mats[j], g.length); g.forEach(([x, z], i) => { mtx.makeTranslation(x, this.hAt(x, z) + 0.1, z); im.setMatrixAt(i, mtx); }); sc.add(im); });
    this.anims.push(tt => mats.forEach((m, j) => { const k = 0.55 + 0.45 * Math.sin(tt * 3 + j * 1.3); m.color.set(cols[j]).multiplyScalar(0.5 + k * 0.7); }));
    // decorated trees, presents, candy canes and snowmen along the way
    const r = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(this.bd.seed % 2147483646 + 1);
    const T0 = bd.tiles, len = bd.len || T0.length;
    for (let i = 2; i < len - 1; i++) {
      if (r() > 0.34) continue;
      const p = this.tilePos(i), side = r() < 0.5 ? -1 : 1, nx = this.tilePos(Math.min(len - 1, i + 1)), tx = nx.x - p.x, tz = nx.z - p.z, l = Math.hypot(tx, tz) || 1;
      const ox = p.x - tz / l * side * (0.85 + r() * 0.2), oz = p.z + tx / l * side * (0.85 + r() * 0.2), y = this.hAt(ox, oz), k = (r() * 4) | 0;
      const G = new T.Group(); G.position.set(ox, y, oz); G.rotation.y = r() * 6.28; sc.add(G);
      if (k === 0) { // present
        const c = cols[(r() * cols.length) | 0]; put(G, box(0.2, 0.17, 0.2, c), 0, 0.085, 0); put(G, box(0.21, 0.04, 0.05, '#ffffff'), 0, 0.17, 0); put(G, box(0.05, 0.18, 0.21, '#ffffff'), 0, 0.09, 0); put(G, sph(0.035, '#ffffff', 0), 0, 0.2, 0);
      } else if (k === 1) { // candy cane
        put(G, cyl(0.022, 0.022, 0.5, '#ffffff', 8), 0, 0.25, 0); [0.08, 0.2, 0.32, 0.44].forEach(h => put(G, cyl(0.025, 0.025, 0.06, '#e0303a', 8), 0, h, 0)); put(G, tor(0.07, 0.022, '#e0303a', Math.PI), 0.07, 0.5, 0);
      } else if (k === 2) { // snowman
        put(G, sph(0.15, '#ffffff', 1), 0, 0.15, 0); put(G, sph(0.11, '#ffffff', 1), 0, 0.34, 0); put(G, sph(0.08, '#ffffff', 1), 0, 0.5, 0);
        put(G, cone(0.02, 0.12, '#ff8a2a', 6), 0, 0.5, 0.1, Math.PI / 2); [-1, 1].forEach(e => put(G, sph(0.012, '#222', 0), e * 0.03, 0.53, 0.07));
        put(G, cyl(0.07, 0.07, 0.07, '#222', 8), 0, 0.6, 0); put(G, cyl(0.1, 0.1, 0.015, '#222', 10), 0, 0.57, 0); put(G, tor(0.075, 0.025, '#d8232f'), 0, 0.42, 0, Math.PI / 2);
      } else { // little lit tree
        put(G, cyl(0.03, 0.04, 0.12, '#5b3a22', 6), 0, 0.06, 0); put(G, cone(0.2, 0.34, '#1c6a45', 8), 0, 0.28, 0); put(G, cone(0.15, 0.28, '#23804f', 8), 0, 0.46, 0); put(G, cone(0.11, 0.2, '#2a9a5c', 8), 0, 0.62, 0);
        put(G, sph(0.045, '#ffd166', 0, GLOW('#ffb000')), 0, 0.76, 0); [[0.1, 0.22, 0.08], [-0.08, 0.34, 0.08], [0.05, 0.5, -0.08], [-0.05, 0.4, -0.1]].forEach(([a, b, c], j) => put(G, sph(0.025, cols[j % 5], 0, GLOW(cols[j % 5])), a, b, c));
      }
    }
  }
  buildCastle(){
    const f = this.tilePos(this.fin); this.castleAt = f;
    const C = new T.Group(); C.position.set(f.x, 0, f.z - 1.5); this.scene.add(C);
    const stone = '#aab6d6', dark = '#8795bd', roof = '#d8283c';
    put(C, box(2.4, 1.0, 0.4, stone), 0, 0.5, 0);
    for (let i = -5; i <= 5; i++) put(C, box(0.14, 0.14, 0.42, stone), i * 0.22, 1.07, 0);
    [-1.3, 1.3].forEach(x => { put(C, cyl(0.34, 0.38, 1.8, dark, 10), x, 0.9, 0); put(C, cone(0.46, 0.75, roof, 10), x, 2.17, 0); put(C, box(0.12, 0.2, 0.05, '#ffd166', GLOW('#c07000')), x, 1.3, 0.37); put(C, cyl(0.012, 0.012, 0.35, '#2a1a30', 4), x, 2.7, 0); put(C, box(0.22, 0.12, 0.01, '#ffd166'), x + 0.11, 2.8, 0); });
    put(C, box(1.0, 1.9, 0.8, stone), 0, 0.95, -0.55);
    put(C, cone(0.8, 1.1, roof, 4), 0, 2.45, -0.55, 0, Math.PI / 4, 0);
    put(C, box(0.18, 0.3, 0.05, '#ffd166', GLOW('#c07000')), 0, 1.45, -0.13);
    put(C, box(0.6, 0.75, 0.1, '#2a1630'), 0, 0.37, 0.18);
    put(C, cyl(0.3, 0.3, 0.1, '#2a1630', 12, null), 0, 0.75, 0.18, Math.PI / 2);
    put(C, cyl(0.015, 0.015, 0.5, '#2a1a30', 4), 0, 3.2, -0.55);
    put(C, box(0.34, 0.18, 0.01, '#ffd166'), 0.17, 3.35, -0.55);
    C.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    const glow = new T.PointLight('#ffb35a', 1.2, 6); glow.position.set(f.x, 1.5, f.z - 0.6); this.scene.add(glow);
    // the dragon
    const Dg = new T.Group(); this.scene.add(Dg);
    const red = '#7a1f2e', belly = '#d9773a';
    const b = put(Dg, sph(0.32, red, 1), 0, 0, 0); b.scale.set(0.75, 0.7, 1.7);
    put(Dg, sph(0.22, belly, 1), 0, -0.1, 0.1).scale.set(0.8, 0.6, 1.4);
    put(Dg, cyl(0.1, 0.16, 0.5, red, 7), 0, 0.15, 0.6, 1.0);
    const hd = put(Dg, box(0.2, 0.18, 0.34, red), 0, 0.3, 0.88);
    [-1, 1].forEach(s => { put(hd, cone(0.035, 0.16, '#f3ecd8', 5), s * 0.07, 0.13, -0.08, -0.6); put(hd, sph(0.025, '#ffd166', 0, GLOW('#ff9b00')), s * 0.09, 0.04, 0.08); });
    put(Dg, cone(0.12, 0.9, red, 7), 0, 0, -0.85, -Math.PI / 2);
    const wings = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * 0.15, 0.12, 0.1); Dg.add(g); const w = mesh(wingGeo(), '#a8323f', {side:T.DoubleSide}); w.scale.set(2.6, 2.6, 2.6); w.rotation.set(-Math.PI / 2, 0, 0); g.add(w); g.scale.x = s; return g; });
    this.anims.push(tt => {
      const a = tt * 0.35, r = 2.8;
      Dg.position.set(f.x + Math.cos(a) * r, 3.6 + Math.sin(tt * 1.3) * 0.25, f.z - 1.6 + Math.sin(a) * r * 0.8);
      Dg.rotation.y = -a; Dg.rotation.z = 0.25;
      wings.forEach(g => { g.rotation.z = Math.sin(tt * 5) * 0.6; });
    });
  }
  buildLabels(){
    const {REG} = this.cfg, b = this.bz;
    for (let j = 0; j < 6; j++) {
      const mid = (b[j] + b[j + 1]) / 2;
      let best = null; this.road.forEach(p => { if (Math.abs(p[1] - mid) < Math.abs(b[j] - b[j + 1]) / 2.5) { if (!best || Math.abs(p[0]) > Math.abs(best[0])) best = p; } });
      const side = best ? -Math.sign(best[0]) || 1 : 1;
      const s = labelSprite(REG[j].n); s.position.set(side * 3.4, 1.15 + this.hAt(side * 3.4, mid), best ? best[1] : mid); this.scene.add(s);
    }
  }
  /* ---------- crossroads, rivers, shortcuts ---------- */
  signpost(i){
    const T0 = this.bd.tiles, t = T0[i], sc = this.bd.scs[t.fork - 1];
    const p = this.tilePos(i), a = this.tilePos(t.next[0]), b = this.tilePos(sc.nodes[0]);
    const dA = Math.atan2(a.x - p.x, a.z - p.z), dB = Math.atan2(b.x - p.x, b.z - p.z);
    let mid = (dA + dB) / 2; if (Math.abs(dA - dB) > Math.PI) mid += Math.PI;
    const px = p.x - Math.sin(mid) * 0.55, pz = p.z - Math.cos(mid) * 0.55, G = new T.Group(); G.position.set(px, 0, pz); this.scene.add(G);
    put(G, cyl(0.035, 0.045, 1.0, '#6b4426', 6), 0, 0.5, 0);
    [[dA, '#e8c98f', 0.78], [dB, SC_COL[sc.kind], 0.6]].forEach(([d, c, h]) => {
      const arm = new T.Group(); arm.position.y = h; arm.rotation.y = d - Math.PI / 2; G.add(arm);
      put(arm, box(0.42, 0.11, 0.025, c), 0.2, 0, 0); put(arm, cone(0.075, 0.12, c, 3), 0.46, 0, 0, 0, 0, -Math.PI / 2);
    });
    G.traverse(o => { if (o.isMesh) o.castShadow = true; });
    const s = labelSprite(sc.name); s.scale.set(2.1, 0.4, 1); s.position.set(px, 1.35, pz); this.scene.add(s);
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
  bridge(x, z, ang, len, wood, stone){
    const G = new T.Group(); G.position.set(x, 0, z); G.rotation.y = ang; this.scene.add(G);
    const n = Math.round(len / 0.13);
    for (let k = 0; k < n; k++) { const f = k / (n - 1) - 0.5, h = 0.06 + Math.cos(f * Math.PI) * 0.12; put(G, box(0.7, 0.04, 0.11, stone ? (k % 2 ? '#8e8799' : '#a49db0') : (k % 2 ? '#8a5a2b' : '#a06a36')), 0, h, f * len); }
    [-1, 1].forEach(s => {
      for (let k = 0; k <= 4; k++) { const f = k / 4 - 0.5; put(G, cyl(0.025, 0.025, 0.3, wood || '#6b4426', 5), s * 0.34, 0.2 + Math.cos(f * Math.PI) * 0.12, f * len); }
      put(G, box(0.03, 0.03, len * 0.98, wood || '#6b4426'), s * 0.34, 0.37, 0);
    });
    G.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return G;
  }
  buildWater(){
    const bd = this.bd;
    if (bd.river) {
      const pts = this.bandPts(bd.riverY, -160, 560);
      this.ribbon(1.25, 0.02, '#f2f8fd', pts, {follow:true, nocap:true});
      const wm = new T.MeshStandardMaterial({color:'#9fd6f0', roughness:0.08, metalness:0.2, transparent:true, opacity:0.95, side:T.DoubleSide});
      this.ribbon(0.92, 0.04, null, pts, {follow:true, nocap:true, mat:wm});
      // sparkles drifting downstream
      const n = 40, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), ph = [];
      for (let k = 0; k < n; k++) ph.push(Math.random() * 720 - 160);
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      const sp = new T.Points(g, new T.PointsMaterial({map:dotTex(), color:'#ffffff', size:0.12, transparent:true, opacity:0.8, depthWrite:false})); this.scene.add(sp);
      this.anims.push(tt => { for (let k = 0; k < n; k++) { const sx = ((ph[k] + tt * 25) % 720) - 160, off = Math.sin(k * 7.1) * 10; const x = this.X(sx), z = this.Z(bd.riverY(sx) + off); pos.set([x, this.hAt(x, z) + 0.06, z], k * 3); } g.attributes.position.needsUpdate = true; wm.color.setHSL(0.56, 0.6, 0.45 + Math.sin(tt * 1.5) * 0.03); });
      this.crossings(pts).forEach(c => this.bridge(c.x, c.z, c.ang, 1.25));
    }
    if (bd.lava) {
      const L = bd.lava, f = x => L.y + 10 * Math.sin(x / 30);
      const pts = this.bandPts(f, L.x0, L.x1 + 160);
      this.ribbon(1.0, 0.02, '#e8f3fb', pts, {follow:true, nocap:true});
      const lm = new T.MeshBasicMaterial({color:'#8fd0f2', side:T.DoubleSide});
      this.ribbon(0.7, 0.035, null, pts, {follow:true, nocap:true, mat:lm});
      const head = pts[0]; const cap = new T.Mesh(new T.CircleGeometry(0.35, 16), lm); cap.rotation.x = -Math.PI / 2; cap.position.set(head[0], this.hAt(head[0], head[1]) + 0.035, head[1]); this.scene.add(cap);
      const glow = new T.PointLight('#8fd0ff', 0.9, 4); const mid = pts[Math.floor(pts.length / 4)]; glow.position.set(mid[0], 0.6, mid[1]); this.scene.add(glow);
      // embers bubbling from the lava
      const n = 30, g = new T.BufferGeometry(), pos = new Float32Array(n * 3), seeds = [];
      for (let k = 0; k < n; k++) seeds.push([Math.random(), Math.random() * 3]);
      g.setAttribute('position', new T.BufferAttribute(pos, 3));
      this.scene.add(new T.Points(g, new T.PointsMaterial({map:dotTex(), color:'#d6f0ff', size:0.1, transparent:true, blending:T.AdditiveBlending, depthWrite:false})));
      this.anims.push(tt => {
        lm.color.setHSL(0.55 + Math.sin(tt * 2) * 0.015, 0.8, 0.72 + Math.sin(tt * 3.3) * 0.05); glow.intensity = 0.8 + Math.sin(tt * 5) * 0.2;
        for (let k = 0; k < n; k++) { const [u, o] = seeds[k], q = pts[Math.floor(u * (pts.length - 1))], life = (tt * 0.6 + o) % 1.6; pos.set([q[0] + Math.sin(k) * 0.2, 0.05 + life * 0.9, q[1] + Math.cos(k * 3) * 0.2], k * 3); }
        g.attributes.position.needsUpdate = true;
      });
      this.crossings(pts).forEach(c => this.bridge(c.x, c.z, c.ang, 1.4, '#6b4426', false));
    }
  }
  buildShortcuts(){
    (this.bd.scs || []).forEach(sc => {
      const pts = sc.dense.map(p => [this.X(p[0]), this.Z(p[1])]), A = pts[0], B = pts[pts.length - 1];
      const ang = Math.atan2(B[0] - A[0], B[1] - A[1]), len = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const nx = Math.cos(ang), nz = -Math.sin(ang); // sideways
      const along = (f, side, d) => [A[0] + (B[0] - A[0]) * f + nx * side * d, A[1] + (B[1] - A[1]) * f + nz * side * d];
      if (sc.kind === 'trail') {
        this.ribbon(0.62, 0.01, '#3e6b2a', pts); this.ribbon(0.44, 0.02, '#8fbf5a', pts);
        const caps = [M('#4ff0ff', GLOW('#2bc8ff')), M('#ff7ad9', GLOW('#e04fc0'))];
        const n = Math.max(4, Math.round(len / 0.45));
        for (let k = 0; k <= n; k++) [-1, 1].forEach(s => {
          const [x, z] = along(k / n, s, 0.45 + ((k * 7) % 3) * 0.06); const g = new T.Group(); g.position.set(x, this.hAt(x, z), z); this.scene.add(g);
          const sz = 0.7 + ((k * 13 + s) % 5) * 0.12; g.scale.setScalar(sz);
          put(g, cyl(0.02, 0.025, 0.1, '#f2ead0', 6), 0, 0.05, 0); put(g, hemi(0.06, caps[(k + (s > 0 ? 1 : 0)) % 2]), 0, 0.09, 0);
        });
        this.anims.push(tt => { caps.forEach((m, j) => m.emissiveIntensity = 0.6 + Math.sin(tt * 2.2 + j * 2) * 0.4); });
        // leafy arch at the entrance
        [A, B].forEach(P0 => { const G = new T.Group(); G.position.set(P0[0], 0, P0[1]); G.rotation.y = ang; this.scene.add(G); put(G, tor(0.45, 0.07, '#2f7a3a', Math.PI), 0, 0.12, 0, 0, 0, 0); [-0.45, 0.45].forEach(x => put(G, sph(0.1, '#ff9ad5', 0), x, 0.25, 0)); });
      } else if (sc.kind === 'mine') {
        this.ribbon(0.66, 0.01, '#3b3542', pts); this.ribbon(0.48, 0.02, '#6e6878', pts);
        // rails
        [-0.12, 0.12].forEach(o => this.ribbon(0.03, 0.03, '#9aa3b0', pts.map(p => [p[0] + nx * o, p[1] + nz * o]), {nocap:true}));
        [A, B].forEach(P0 => {
          const G = new T.Group(); G.position.set(P0[0], 0, P0[1]); G.rotation.y = ang; this.scene.add(G);
          [-0.42, 0.42].forEach(x => put(G, box(0.14, 0.7, 0.16, '#5a3a22'), x, 0.35, 0)); put(G, box(1.0, 0.12, 0.18, '#5a3a22'), 0, 0.72, 0);
          put(G, sph(0.42, '#625d7a', 0), -0.75, 0.2, 0).scale.set(1, 1.2, 0.8); put(G, sph(0.42, '#625d7a', 0), 0.75, 0.2, 0).scale.set(1, 1.2, 0.8);
          G.traverse(o => { if (o.isMesh) o.castShadow = true; });
        });
        const flames = [], n = Math.max(2, Math.round(len / 0.9));
        for (let k = 1; k < n; k++) { const s = k % 2 ? 1 : -1, [x, z] = along(k / n, s, 0.42), y0 = this.hAt(x, z); put(this.scene, cyl(0.02, 0.025, 0.42, '#4a2e1a', 5), x, y0 + 0.21, z); flames.push(put(this.scene, cone(0.045, 0.12, '#ffb347', 6, GLOW('#ff7a00')), x, y0 + 0.48, z)); put(this.scene, sph(0.11 + (k % 3) * 0.03, '#77718c', 0), x - nx * s * 0.2, y0 + 0.06, z - nz * s * 0.2); }
        const tl = new T.PointLight('#ffa040', 0.7, 3.2); const mm = along(0.5, 0, 0); tl.position.set(mm[0], 0.8, mm[1]); this.scene.add(tl);
        this.anims.push(tt => { flames.forEach((f, j) => { const k = 0.85 + Math.sin(tt * 13 + j * 2.1) * 0.15 + Math.sin(tt * 23 + j) * 0.08; f.scale.set(k, 1.1 * k + 0.1, k); }); tl.intensity = 0.6 + Math.sin(tt * 11) * 0.12; });
      } else {
        // rope bridge
        const n = Math.round(len / 0.14);
        for (let k = 0; k <= n; k++) { const f = k / n, [x, z] = along(f, 0, 0), sag = Math.sin(f * Math.PI) * -0.06; const pl = put(this.scene, box(0.56, 0.03, 0.09, k % 3 ? '#8a5a2b' : '#6f4520'), x, 0.16 + sag, z, 0, ang, 0); pl.receiveShadow = true; }
        [-1, 1].forEach(s => {
          const rp = []; for (let k = 0; k <= 24; k++) { const f = k / 24, [x, z] = along(f, s, 0.3); rp.push([x, z, 0.4 + Math.sin(f * Math.PI) * -0.08]); }
          for (let k = 0; k < rp.length - 1; k++) { const a = rp[k], b = rp[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const r = put(this.scene, box(0.022, 0.022, l, '#c9a26a'), (a[0] + b[0]) / 2, (a[2] + b[2]) / 2, (a[1] + b[1]) / 2, 0, ang, 0); r.rotation.x = Math.atan2(a[2] - b[2], l); }
          [0, 1].forEach(f => { const [x, z] = along(f, s, 0.3); put(this.scene, cyl(0.04, 0.05, 0.55, '#5a3a22', 6), x, 0.27, z); });
        });
      }
    });
  }
  buildAmbience(){
    // a little life in the air of each region
    const MODES = [
      {c:'#ffffff', n:110, size:0.07, mode:'snow'},
      {c:'#ffffff', n:130, size:0.08, mode:'snow'},
      {c:'#ffffff', n:100, size:0.07, mode:'snow'},
      {c:'#ffffff', n:150, size:0.08, mode:'snow'},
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
        pos[k * 3] = px; pos[k * 3 + 1] = py + this.hAt(px, pz); pos[k * 3 + 2] = pz;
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
    this.fireLight = new T.PointLight('#ff8a2a', 0, 7); this.scene.add(this.fireLight);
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
    const D = new T.Group(), red = '#b5302b', dark = '#6e1b1d', belly = '#f2c97d', gold = '#ffd166';
    const body = put(D, sph(0.34, red, 1), 0, 0, 0); body.scale.set(0.95, 0.85, 1.7);
    put(D, sph(0.26, belly, 1), 0, -0.1, 0.05).scale.set(0.9, 0.7, 1.5);
    const neck = [], tail = [];
    for (let k = 0; k < 3; k++) neck.push(put(D, sph(0.2 - k * 0.025, red, 1), 0, 0.12 + k * 0.1, 0.5 + k * 0.22));
    const head = new T.Group(); head.position.set(0, 0.46, 1.2); D.add(head);
    put(head, sph(0.19, red, 1), 0, 0, 0).scale.set(1, 0.85, 1.25);
    put(head, cone(0.12, 0.32, red, 8), 0, -0.03, 0.3, Math.PI / 2);
    put(head, box(0.17, 0.04, 0.26, dark), 0, -0.1, 0.2);
    [-1, 1].forEach(s => { put(head, sph(0.04, '#ffe27a', 0, GLOW('#ffb000')), s * 0.13, 0.08, 0.1); put(head, cone(0.04, 0.26, gold, 6), s * 0.1, 0.17, -0.08, -0.7, 0, s * 0.25); });
    for (let k = 0; k < 6; k++) tail.push(put(D, sph(0.2 - k * 0.028, k % 2 ? dark : red, 1), 0, 0, -0.55 - k * 0.27));
    const tip = put(D, cone(0.1, 0.24, gold, 6), 0, 0, -2.25, -Math.PI / 2);
    for (let k = 0; k < 6; k++) put(D, cone(0.05, 0.14, gold, 5), 0, 0.2 - k * 0.012, 0.2 - k * 0.38);
    const wings = [-1, 1].map(s => {
      const W = new T.Group(); W.position.set(s * 0.22, 0.22, 0.25); D.add(W);
      const m = new T.Mesh(wingGeo(), new T.MeshPhongMaterial({color:dark, side:T.DoubleSide, flatShading:true, emissive:'#3a0a0c'})); m.rotation.x = -Math.PI / 2; m.scale.set(s * 2.9, 2.9, 2.9); W.add(m);
      return W;
    });
    return {D, wings, neck, tail, head};
  }
  dragon(){
    if (this.dragonFly || this.dead) return;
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
    d.tail.forEach((m, i) => { m.position.x = Math.sin(tt * 4 - i * 0.7) * 0.05 * (i + 1); });
    d.neck.forEach((m, i) => { m.position.y = 0.12 + i * 0.1 + Math.sin(tt * 3) * 0.015 * i; });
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
      if (Math.random() < 0.5) { const gx = m.x + f.side * (0.8 + Math.random() * 1.6), gz = m.z + (Math.random() - 0.5) * 0.7; this.spark(gx, this.hAt(gx, gz) + 0.05, gz, (Math.random() - 0.5) * 0.4, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 0.4, 0.9, '#ff7a22', -0.3); }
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
    const br = o.br || 0.12, ln = o.len || 1.6, H = o.leg || 0.26, hy = H + br * 0.45, fz = br * ln * 0.62;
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
    return {G, body, legs, knees, head, N, nang, ears, tl, hb:-nang + 0.18, br, hop:!!o.hop, wag:o.tail === 'bush'};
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
      h.G.visible = near && this.q.lvl < 3; if (!h.G.visible) continue;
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
        const y = this.hAt(c.x, c.z), moving = c.v > 0.1;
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
      const geoP = new T.PlaneGeometry(16, 3.2, 24, 1), m = new T.Mesh(geoP, new T.MeshBasicMaterial({map:tex, transparent:true, opacity:0.4, side:T.DoubleSide, depthWrite:false, blending:T.AdditiveBlending, fog:false}));
      m.renderOrder = -1; m.castShadow = false; this.scene.add(m); return {m, i, base:Array.from(geoP.attributes.position.array)};
    });
  }
  updateAurora(tt){
    if (!this.aurora) return;
    this.aurora.forEach(({m, i, base}) => {
      const p = m.geometry.attributes.position;
      for (let k = 0; k < p.count; k++) p.setY(k, base[k * 3 + 1] + Math.sin(tt * 0.7 + base[k * 3] * 0.45 + i * 2) * 0.35 * (base[k * 3 + 1] > 0 ? 1 : 0.2));
      p.needsUpdate = true;
      m.position.set(this.focus.x + (i - 1) * 9, 6.2 + i * 0.4, this.focus.z - 15 - i * 1.5); m.rotation.y = (i - 1) * 0.35;
      m.material.opacity = 0.28 + Math.sin(tt * 0.5 + i) * 0.12;
    });
  }
  /* --- traps --- */
  setTraps(list){
    this.trapObjs = this.trapObjs || {};
    const want = {}; (list || []).forEach(t => { want[t.sq] = t; });
    Object.keys(this.trapObjs).forEach(k => { if (!want[k]) { const o = this.trapObjs[k]; this.poof(o.g.position, ['#ffffff', '#a9d8ff']); this.scene.remove(o.g); delete this.trapObjs[k]; } });
    Object.values(want).forEach(t => {
      if (this.trapObjs[t.sq]) return;
      const G = new T.Group(), p = this.tilePos(t.sq); G.position.set(p.x, 0.07, p.z); this.scene.add(G);
      put(G, hemi(0.2, '#f4f9ff'), 0, 0, 0).scale.set(1, 0.55, 1);
      const ring = put(G, new T.Mesh(new T.TorusGeometry(0.24, 0.022, 6, 28), new T.MeshBasicMaterial({color:t.col, transparent:true})), 0, 0.03, 0, Math.PI / 2);
      const gem = put(G, mesh(geo('oct', () => new T.OctahedronGeometry(0.075)), t.col, GLOW(t.col)), 0, 0.3, 0);
      [0, 1, 2, 3, 4].forEach(i => { const a = i / 5 * 6.28; put(G, cone(0.025, 0.12, '#cfd8e8', 5), Math.cos(a) * 0.16, 0.05, Math.sin(a) * 0.16, Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5); });
      G.scale.setScalar(0.01); this.trapObjs[t.sq] = {g:G, ring, gem, t0:this.clock.elapsedTime, sq:t.sq};
    });
  }
  updateTraps(tt){
    if (this.pvw && this.pvw.visible) { this.pvw.scale.setScalar(1 + Math.sin(tt * 6) * 0.12); this.pvw.material.opacity = 0.6 + Math.sin(tt * 6) * 0.3; }
    if (!this.trapObjs) return;
    Object.values(this.trapObjs).forEach(o => {
      const k = Math.min(1, (tt - o.t0) * 3); o.g.scale.setScalar(Math.max(0.01, k * (1 + (1 - k) * 0.4)));
      o.gem.position.y = 0.3 + Math.sin(tt * 2.5 + o.sq) * 0.04; o.gem.rotation.y = tt * 2; o.ring.material.opacity = 0.55 + Math.sin(tt * 3 + o.sq) * 0.35;
    });
  }
  previewTrap(sq){
    if (sq == null) { if (this.pvw) this.pvw.visible = false; return; }
    if (!this.pvw) { this.pvw = new T.Mesh(new T.TorusGeometry(0.3, 0.035, 6, 30), new T.MeshBasicMaterial({color:'#ffd166', transparent:true})); this.pvw.rotation.x = Math.PI / 2; this.scene.add(this.pvw); }
    const p = this.tilePos(sq); this.pvw.position.set(p.x, 0.2, p.z); this.pvw.visible = true; this.pvw.userData.t0 = this.clock.elapsedTime;
  }
  poof(pos, cols){ for (let k = 0; k < 18; k++) this.spark(pos.x, pos.y + 0.1, pos.z, (Math.random() - 0.5) * 1.6, 0.6 + Math.random() * 1.1, (Math.random() - 0.5) * 1.6, 0.9, cols[k % cols.length], 1.4); }
  trapFx(uid, type, by){
    const t = this.tokens[uid]; if (!t) return;
    const p = t.fig.root.position.clone(), o = by && this.tokens[by];
    this.flash = Math.max(this.flash, 0.5);
    if (type === 'snare') {
      const net = new T.Mesh(new T.CircleGeometry(0.5, 12, 0, Math.PI * 2), new T.MeshBasicMaterial({color:'#f1e2b8', wireframe:true, transparent:true})); net.rotation.x = -Math.PI / 2; this.scene.add(net); let life = 0;
      this.addFx(dt => { life += dt; const k = Math.min(1, life * 3); net.position.set(t.fig.root.position.x, 1.4 - k * 1.3, t.fig.root.position.z); net.scale.setScalar(0.5 + k * 0.7); if (life > 2.6) net.material.opacity = Math.max(0, 1 - (life - 2.6) * 3); if (life > 3) { this.scene.remove(net); return false; } return true; });
      this.poof(p, ['#cfe9ff', '#ffffff']); emote(t.fig, 'shiver', 2.2); this.say(uid, 'Stuck in a net!', {dur:2});
    } else if (type === 'bog') {
      for (let k = 0; k < 30; k++) this.spark(p.x, p.y + 0.1, p.z, (Math.random() - 0.5) * 1.8, 1 + Math.random() * 1.8, (Math.random() - 0.5) * 1.8, 1.3, ['#8a5a2c', '#5a3a1a', '#b88a50'][k % 3], 4);
      emote(t.fig, 'sad', 1.8); this.say(uid, 'Splat! Mud!', {dur:2});
    } else {
      const G = new T.Group(); G.position.set(p.x + 0.35, 0, p.z); this.scene.add(G);
      put(G, sph(0.1, '#58a63a', 1), 0, 0.28, 0); put(G, box(0.16, 0.18, 0.1, '#6b3a1f'), 0, 0.14, 0); put(G, cone(0.08, 0.16, '#c42a2a', 6), 0, 0.42, 0);
      [-1, 1].forEach(s => put(G, cone(0.025, 0.12, '#58a63a', 4), s * 0.12, 0.3, 0, 0, 0, s * -1.2));
      put(G, sph(0.05, '#ffd166', 0, GLOW('#a06a00')), 0.1, 0.2, 0.08); let life = 0;
      this.addFx(dt => { life += dt; G.position.x = p.x + 0.35 + Math.max(0, life - 0.6) * 1.8; G.position.y = Math.abs(Math.sin(life * 9)) * 0.12 + Math.min(life, 0.2) * 0.1; G.rotation.y = 1.2; if (life > 2.4) G.scale.setScalar(Math.max(0.01, 1 - (life - 2.4) * 3)); if (life > 2.7) { this.scene.remove(G); return false; } return true; });
      for (let k = 0; k < 14; k++) this.spark(p.x, p.y + 0.9, p.z, (Math.random() - 0.5) * 1.2, 0.8 + Math.random(), (Math.random() - 0.5) * 1.2, 1, '#ffd166', 3);
      emote(t.fig, 'sad', 1.8); this.say(uid, 'My gold!', {dur:2});
    }
    if (o) { setTimeout(() => { if (!this.dead && !o.mv) { emote(o.fig, 'cheer', 1.6); this.say(by, 'Gotcha!', {dur:1.8}); } }, 500); }
  }
  /* ---------- world events: volcano, flood, avalanche, blizzard, gifts ---------- */
  setHazards(list, first){
    this.hz = this.hz || {};
    const want = {}; (list || []).forEach(h => { want[h.id] = h; });
    Object.keys(this.hz).forEach(id => { if (!want[id]) { const o = this.hz[id]; o.pts.forEach(p => this.poof(p, ['#ffffff', '#cfe9ff', '#ffd9a0'])); this.scene.remove(o.G); delete this.hz[id]; } });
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
      put(V, cone(0.9, 1.35, '#4a3b3a', 9), 0, 0.67, 0); put(V, cone(0.55, 0.5, '#5b4a47', 9), 0, 1.35, 0);
      const cr = put(V, cyl(0.2, 0.3, 0.06, '#ff5a14', 12, GLOW('#ff3c00')), 0, 1.5, 0); o.mats.push(cr.material);
      [-0.28, 0, 0.3].forEach((dx, k) => { const s = put(V, box(0.15, 0.04, 0.95, '#ff6a1a', GLOW('#ff4a00')), dx, 0.78 - Math.abs(dx) * 0.4, 0.46 + k * 0.01, 1.0, dx * 0.4); o.mats.push(s.material); });
      o.crater = new T.Vector3(); V.updateMatrixWorld(true); V.localToWorld(o.crater.set(0, 1.55, 0));
      pts.forEach((p, k) => {
        const s = put(G, cyl(0.48, 0.52, 0.09, '#ff5214', 14, GLOW('#ff3a00')), p.x, 0.15, p.z); o.mats.push(s.material);
        for (let j = 0; j < 2; j++) put(G, sph(0.13 + j * 0.03, '#2c1d1b', 1), p.x + (j ? 0.18 : -0.15), 0.24, p.z + (j ? -0.1 : 0.12)).scale.set(1, 0.5, 1);
      });
    } else if (h.kind === 'flood') {
      pts.forEach((p, k) => {
        const w = put(G, box(1.0, 0.1, 1.0, '#2f86c8', {transparent:true, opacity:0.82, roughness:0.12, metalness:0.25}), p.x, 0.17, p.z); o.bob.push(w);
        put(G, cyl(0.9, 0.9, 0.04, '#3f9bd8', 20, {transparent:true, opacity:0.7, roughness:0.15}), p.x, this.hAt(p.x, p.z) + 0.05, p.z);
      });
      const bf = this.tilePos(h.before == null ? h.sqs[0] : h.before), B = new T.Group(); B.position.set(bf.x + px * 0.6, 0.2, bf.z + pz * 0.6); B.rotation.y = Math.atan2(tx, tz) + 0.5; G.add(B); o.bob.push(B);
      put(B, box(0.22, 0.09, 0.55, '#8a5531'), 0, 0.03, 0); put(B, cone(0.11, 0.2, '#8a5531', 4), 0, 0.03, 0.36, Math.PI / 2, Math.PI / 4); put(B, box(0.24, 0.025, 0.08, '#b07a45'), 0, 0.09, 0); put(B, cyl(0.012, 0.012, 0.5, '#6b4426', 5), 0.14, 0.14, 0, 0.4, 0, 1.2); put(B, sph(0.03, '#ffd166', 0, GLOW('#ffb000')), 0, 0.28, -0.2); put(B, cyl(0.008, 0.008, 0.2, '#444', 4), 0, 0.18, -0.2);
    } else {
      pts.forEach((p, k) => {
        const pile = put(G, sph(0.34 + (k % 2) * 0.06, '#f6faff', 2), p.x, 0.1, p.z); pile.scale.set(1.15, 0.75, 1.15);
        for (let j = 0; j < 3; j++) { const r = put(G, sph(0.1 + j * 0.03, '#6f7a88', 1), p.x + Math.cos(k * 2 + j * 2.2) * 0.3, 0.2 + j * 0.05, p.z + Math.sin(k * 2 + j * 2.2) * 0.3); r.rotation.set(j, k, 0); }
        put(G, cone(0.05, 0.25, '#bfe6fb', 5, {transparent:true, opacity:0.85}), p.x + 0.2, 0.42, p.z - 0.1, 0.2, 0, 0.3);
      });
    }
    if (h.before != null) {
      const sp = this.tilePos(h.before), S = new T.Group(); S.position.set(sp.x + px * 0.45, 0.07, sp.z + pz * 0.45); S.rotation.y = Math.atan2(tx, tz) + Math.PI; G.add(S);
      put(S, cyl(0.02, 0.025, 0.55, '#6b4426', 6), 0, 0.27, 0); put(S, box(0.3, 0.22, 0.03, '#d8402e'), 0, 0.5, 0.02); put(S, box(0.045, 0.1, 0.04, '#ffffff'), 0, 0.53, 0.025); put(S, box(0.045, 0.04, 0.04, '#ffffff'), 0, 0.44, 0.025);
    }
    return o;
  }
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
      put(G, box(0.22, 0.18, 0.22, c), 0, 0.09, 0); put(G, box(0.235, 0.04, 0.06, '#ffd166'), 0, 0.1, 0); put(G, box(0.06, 0.19, 0.235, '#ffd166'), 0, 0.1, 0); put(G, tor(0.04, 0.012, '#ffd166'), 0, 0.2, 0, 0, 0.8);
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
    if (K < 0.01 && !this.blzT) { if (this.blzOn) { this.blzOn = false; this.scene.fog.near = 10; this.scene.fog.far = 27; this.amb && this.amb.forEach(a => { a.mat.size = a.m.size; }); } return; }
    this.blzOn = true; this.scene.fog.near = 10 - 6 * K; this.scene.fog.far = 27 - 12 * K;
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
    else if (kind === 'trapset') { emote(t.fig, 'cast', 1.0); const p = this.tilePos(opt.sq); this.swirl(p, opt.color || '#ff9a3c'); this.say(uid, 'Heh heh...', {dur:1.6}); }
    else if (kind === 'trap') this.whenIdle(uid, () => this.trapFx(uid, opt.type, opt.by));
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
    // adaptive quality: step down on slow devices
    const q = this.q || (this.q = {n:0, s:0, lvl:0, skip:2}); if (!q.init) { q.init = 1; if (/lowfx/.test(location.search)) { q.lvl = 3; [1, 2, 3].forEach(l => this.degrade(l)); } }
    q.n++; q.s += rawdt;
    if (q.n >= 60) { const avg = q.s / q.n; q.n = 0; q.s = 0; if (q.skip > 0) q.skip--; else if (avg > 0.05 && q.lvl < 3) { q.lvl++; this.degrade(q.lvl); } }
    this.anims.forEach(f => f(tt));
    this.updateAmbience(tt);
    this.sp && this.updateMagic(dt, tt);
    this.fxs = this.fxs.filter(f => f(dt));
    if (this.flash > 0) { this.flash = Math.max(0, this.flash - dt * 3); this.hemi.intensity = 0.3 + this.flash * 2.2; }
    // where idle heroes stand (share a square nicely)
    const at = {};
    Object.entries(this.tokens).forEach(([u, t]) => { if (!t.mv && !t.queue.length) (at[t.disp] = at[t.disp] || []).push(u); });
    Object.entries(this.tokens).forEach(([u, t]) => {
      const f = t.fig;
      if (!t.mv && t.queue.length) { const to = t.queue.shift(); t.mv = {from:t.disp, to, k:0, a:f.root.position.clone(), b:this.tilePos(to)}; }
      if (t.mv) {
        const m = t.mv; m.k = Math.min(1, m.k + dt / 0.36);
        const p = m.a.clone().lerp(m.b, m.k); p.y = Math.sin(Math.PI * m.k) * 0.1;
        f.root.position.copy(p); f.walking = true;
        t.face = Math.atan2(m.b.x - m.a.x, m.b.z - m.a.z);
        if (m.k >= 1) {
          t.disp = m.to; t.mv = null; this.cfg.onStep && this.cfg.onStep(u);
          // heroes standing on the square you pass wave hello
          Object.entries(this.tokens).forEach(([u2, o]) => { if (u2 !== u && !o.mv && !o.queue.length && o.disp === m.to && !o.fig.emote && !o.thinking) emote(o.fig, 'wave', 1.2); });
          if (!t.queue.length && t.after) { const a = t.after; t.after = null; a.forEach(fn => fn(t)); }
        }
      } else {
        f.walking = false;
        const grp = at[t.disp] || [u], i = grp.indexOf(u), n = grp.length;
        const base = this.tilePos(t.disp), off = new T.Vector3();
        if (n > 1) { const a = i / n * Math.PI * 2; off.set(Math.cos(a) * 0.22, 0, Math.sin(a) * 0.22); }
        const want = base.add(off); want.y = 0.07;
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
        const want = (this.fo && tt < this.fo.until) ? new T.Vector3(this.fo.pos.x, 0.4, this.fo.pos.z) : new T.Vector3(ct.fig.root.position.x, 0.4, ct.fig.root.position.z).addScaledVector(fw, -1.9 * this.shiftK);
        this.focus.lerp(want, Math.min(1, dt * 3));
      }
    } else this.ring.visible = false;
    if (this.cfg.demo) {
      const lead = Object.values(this.tokens)[0];
      if (lead) this.focus.lerp(new T.Vector3(lead.fig.root.position.x, 0.5, lead.fig.root.position.z), Math.min(1, dt * 1.5));
      const a = Math.sin(tt * 0.15) * 0.6;
      this.cam.position.set(this.focus.x + Math.sin(a) * 4.6, this.focus.y + 2.6, this.focus.z + Math.cos(a) * 4.6);
      this.cam.lookAt(this.focus.x, this.focus.y + 0.3, this.focus.z - 1.2);
    } else if (this.controls) {
      const C = this.controls, d = this.focus.clone().sub(C.target);
      C.target.add(d); this.cam.position.add(d); C.update();
    }
    if (this.shake > 0) { this.shake = Math.max(0, this.shake - dt * 1.2); this.cam.position.x += (Math.random() - 0.5) * 0.12 * this.shake; this.cam.position.y += (Math.random() - 0.5) * 0.12 * this.shake; }
    // sky follows the region you are looking at
    const reg = this.regionAt(this.focus.z);
    this.sky.lerp(new T.Color(SKY[reg]), Math.min(1, dt * 1.5));
    this.scene.background.copy(this.sky); this.scene.fog.color.copy(this.sky);
    this.sun.position.set(this.focus.x + 3, 7, this.focus.z + 3); this.sun.target.position.copy(this.focus);
    this.R.render(this.scene, this.cam);
  }
  dispose(){ this.dead = true; cancelAnimationFrame(this.raf); this.ro.disconnect(); this.controls && this.controls.dispose(); this.R.dispose(); try { this.R.forceContextLoss(); } catch (e) {} this.R.domElement.remove(); }
}
RQ3D.World = World;
})();
