/* LES SORTILÈGES posés à côté d'un médaillon : sablier (cassé ou remonté), questions qui se multiplient, sceau d'une malédiction ou d'un bonus,
   et les pièces d'or qui traversent l'écran. Joués une fois depuis leur arrivée ; la fenêtre HTML décide de leur place et de leur départ. */
import { THREE, Kit, borne, lisse, coul } from '../../socle/index.js';
import { finir, corne, gemme, etoile } from '../../plateau/pieces/formes.js';
import { gerbe, lueur, dessin } from '../../menus/commun/objets.js';
import { voleePieces } from '../../menus/boutique/pieces.js';

const OR = '#ffc552'; const V = (x, y, z) => new THREE.Vector3(x, y, z);
const rebond = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2);

/* --- sablier --- v : { remonte } */
const sablier = {
  cle: (v) => (v.remonte ? 'r' : 'c'),
  faire(v, O) {
    const G = new THREE.Group(); const T = new THREE.Group(); T.position.y = 1.15; G.add(T); const k = new Kit(9); k.varie = 0.03;
    for (const s of [-1, 1]) { k.pousse(0, s * 0.98, 0, 0, 1, s > 0 ? 0 : Math.PI); k.tour('bois', '#6b3a1c', [[0.001, -0.12], [0.6, -0.12], [0.66, -0.07], [0.62, 0], [0.7, 0.05], [0.7, 0.12], [0.5, 0.16], [0.001, 0.17]], 40); k.tore('metal', OR, 0.68, 0.035, 0, 0.03, 0, { rx: Math.PI / 2, n: 44 }); gemme(k, v.remonte ? '#46e08a' : '#ff5a8a', 0.14, 0.12, 0, 0.16, 0, { n: 8 }); k.tire(); }
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const x = Math.cos(a) * 0.57; const z = Math.sin(a) * 0.57; k.tour('metal', '#d9942f', [[0.035, 0], [0.06, 0.1], [0.035, 0.24], [0.05, 0.86], [0.08, 0.9], [0.05, 0.94], [0.035, 1.56], [0.06, 1.7], [0.035, 1.8]], 12, x, -0.9, z); }
    T.add(finir(k)); const verre = new Kit(2); const profil = [[0.05, 0], [0.09, 0.1], [0.3, 0.28], [0.45, 0.52], [0.45, 0.72], [0.36, 0.85]]; verre.tour('verre', '#cfeaff', [...profil.map(([x, y]) => [x, -y]).reverse(), ...profil], 32); const B = verre.groupe(); T.add(B);
    const grain = coul(v.remonte ? '#ffd35a' : '#ffb84a'); const mS = new THREE.MeshStandardMaterial({ color: grain, roughness: 0.8, emissive: grain, emissiveIntensity: 0.25 });
    const haut = new THREE.Mesh(new THREE.LatheGeometry([[0.001, 0.08], [0.08, 0.1], [0.27, 0.28], [0.4, 0.5], [0.4, 0.62], [0.001, 0.56]].map(([x, y]) => new THREE.Vector2(x, y)), 28), mS); const bas = new THREE.Mesh(new THREE.LatheGeometry([[0.34, -0.84], [0.4, -0.72], [0.3, -0.55], [0.001, -0.36]].map(([x, y]) => new THREE.Vector2(x, y)), 28), mS); mS.side = THREE.DoubleSide; const fil = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.62, 8).translate(0, -0.3, 0), mS); T.add(haut, bas, fil);
    const n = 26; const eclats = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.15).scale(1, 1, 0.22), new THREE.MeshStandardMaterial({ color: '#dff2ff', roughness: 0.05, metalness: 0.2, emissive: '#7fb8ff', emissiveIntensity: 0.55 }), n); eclats.frustumCulled = false; eclats.visible = false; G.add(eclats); const D = Array.from({ length: n }, (_, i) => { const a = i * 2.4; const r = 0.4 + 0.6 * ((i * 7) % 10) / 10; return { v: V(Math.cos(a) * r * 3, 1.2 + (i % 5) * 0.55, Math.sin(a) * r * 2.2 + 0.8), y: 0.7 + (i % 7) * 0.15, w: 3 + (i % 4) * 2 }; }); const P = new THREE.Object3D();
    const g = gerbe(130, true); G.add(g); const l = lueur(3.6, v.remonte ? '#5affa0' : '#ff6a9a', 0); l.position.set(0, 1.15, -0.9); G.add(l); let c = 0; let etape = 0;
    const o = { groupe: G, haut: 2.5, large: 2.1, pente: 0.12, feu: { couleur: v.remonte ? '#6affb0' : '#ff8ab0', force: 3, y: 1.2, z: 1.6 } };
    o.arrive = () => { c = 0; etape = 0; B.visible = true; eclats.visible = false; haut.scale.setScalar(1); bas.scale.set(1, 0.4, 1); T.rotation.set(0, 0, 0); };
    o.maj = (t, dt, w) => {
      c += dt; g.maj(dt); const calme = O.calme;
      if (w.remonte) { // deux tours sur lui-même, le sable remonte, il se remplit de lumière
        const q = lisse(0.15, 1.15, c); T.rotation.z = calme ? 0 : -q * Math.PI * 4; T.rotation.y = 0.35 + 0.3 * Math.sin(c * 2); haut.scale.set(1, 0.25 + 0.75 * q, 1); haut.scale.x = haut.scale.z = 0.5 + 0.5 * q; bas.scale.y = 1 - 0.8 * q; fil.visible = c < 1.2; l.material.uniforms.f.value = 0.25 + 1.1 * Math.exp(-(((c - 1.25) * 3) ** 2)); if (etape === 0 && c > 1.15) { etape = 1; g.lance({ x: 0, y: 1.2, z: 0.6 }, '#7dffb0', { n: 60, force: 3.6, etale: 1, vie: 0.8, poids: 0.5, taille: 0.24, haut: 0 }); }
        if (!calme && Math.random() < dt * 40) { const a = Math.random() * 6.28; g.lance({ x: Math.cos(a) * 0.8, y: 0.1, z: Math.sin(a) * 0.8 }, '#8affc0', { n: 1, force: 2.4, etale: 0.05, vie: 0.8, poids: -0.6, taille: 0.2, rayon: 0 }); }
      } else { // il s'emballe, tremble, puis le verre éclate et le sable se répand
        const f = lisse(0.1, 1, c); const vif = c < 1.08; T.rotation.y = 0.4 + (calme ? 0 : f * f * 7); T.rotation.z = calme ? 0 : vif ? Math.sin(c * 46) * 0.16 * f : 0.34 * Math.exp(-(c - 1.08) * 1.5) * Math.cos((c - 1.08) * 9) - 0.12; haut.scale.set(1 - 0.45 * f, Math.max(0.08, 1 - f), 1 - 0.45 * f); bas.scale.y = 0.4 + 0.6 * f; fil.visible = vif;
        if (etape === 0 && c > 1.08) { etape = 1; B.visible = false; eclats.visible = true; g.lance({ x: 0, y: 1.25, z: 0.3 }, '#ffc25a', { n: 80, force: 4, etale: 1, vie: 1, poids: 6, taille: 0.2, haut: 0.7 }); g.lance({ x: 0, y: 1.2, z: 0.6 }, '#d8efff', { n: 24, force: 4.5, etale: 1, vie: 0.5, poids: 1, taille: 0.3, haut: 0 }); } haut.visible = vif; bas.visible = c < 1.7; if (!vif) bas.scale.y = Math.max(0.05, 1 - (c - 1.08) * 1.6);
        const s = Math.max(0, c - 1.08); if (eclats.visible) { D.forEach((d, i) => { P.position.set(d.v.x * s * 0.8, d.y + d.v.y * s - 3.4 * s * s, d.v.z * s * 0.7); P.rotation.set(s * d.w, s * d.w * 1.3, i); P.scale.setScalar(Math.max(0.001, 1 - s * 0.8)); P.updateMatrix(); eclats.setMatrixAt(i, P.matrix); }); eclats.instanceMatrix.needsUpdate = true; } l.material.uniforms.f.value = vif ? 0.2 + 0.5 * f : 1.3 * Math.exp(-s * 4);
      }
    };
    return o;
  },
};

/* --- double : un point d'interrogation d'or qui se dédouble encore et encore --- */
const double = {
  faire(v, O) {
    const G = new THREE.Group(); const f = (c, c2) => { const k = new Kit(4); k.varie = 0; corne(k, 'metal', c, [[-0.36, 0.42, 0], [-0.32, 0.72, 0], [0, 0.9, 0], [0.34, 0.7, 0], [0.3, 0.36, 0], [0.02, 0.12, 0], [0, -0.16, 0]], 0.15, 0.13, 34, 12, { bouts: true }); k.boule('metal', c, 0.17, 0, -0.5, 0, { n: 20 }); corne(k, 'metal', c2, [[-0.3, 0.5, 0.13], [-0.26, 0.7, 0.13], [0, 0.82, 0.13], [0.24, 0.68, 0.13]], 0.03, 0.012, 16, 6); return finir(k); };
    const S = [['#ffb52e', '#fff0c0'], ['#c06bff', '#f2d8ff'], ['#4ab8ff', '#dcf2ff'], ['#ff6aa8', '#ffdcea'], ['#5fd97a', '#e0ffe4']].map(([a, b]) => { const m = f(a, b); G.add(m); return m; }); const g = gerbe(110, true); G.add(g); const l = lueur(3.4, '#c98a2a', 0); l.position.set(0, 1.2, -1.2); G.add(l); let c = 0; let e = 0;
    const PL = [[[0, 0, 0]], [[-0.62, 0, 0], [0.62, 0, 0]], [[0, 0.1, 0.3], [-1.0, 0.25, -0.2], [1.0, 0.25, -0.2], [-0.62, -0.42, 0.1], [0.62, -0.42, 0.1]]]; const T = [0, 0.42, 0.86];
    return { groupe: G, haut: 2.5, large: 2.9, pente: 0.06, feu: { couleur: '#ffcf7a', force: 3, y: 1.4, z: 1.6 }, arrive() { c = 0; e = 0; }, maj(t, dt) {
      c += dt; g.maj(dt); const q = c >= T[2] ? 2 : c >= T[1] ? 1 : 0; if (q > e) { e = q; g.lance({ x: 0, y: 1.2, z: 0.5 }, q === 1 ? '#e0a8ff' : '#ffe08a', { n: 16 + q * 6, force: 5, etale: 1, vie: 0.55, poids: 1, taille: 0.15, haut: 0, rayon: 0.6 }); } const k = O.calme ? 1 : rebond((c - T[q]) / 0.32); const avant = q ? PL[q - 1] : [[0, 0, 0]];
      S.forEach((m, i) => { const b = PL[q][i]; m.visible = !!b; if (!b) return; const a = avant[i] || avant[i % avant.length]; m.position.set(a[0] + (b[0] - a[0]) * k, 1.2 + a[1] + (b[1] - a[1]) * k + 0.05 * Math.sin(t * 4 + i * 2), a[2] + (b[2] - a[2]) * k); m.scale.setScalar([1.12, 0.92, i ? 0.66 : 0.98][q] * (O.calme ? 1 : 0.75 + 0.25 * k)); m.rotation.y = O.calme ? 0 : (1 - k) * (i % 2 ? -3.1 : 3.1) + 0.25 * Math.sin(t * 3 + i); m.rotation.z = 0.1 * Math.sin(t * 5 + i * 3) + (b[0] || 0) * -0.18; }); l.material.uniforms.f.value = 0.12 + 0.3 * Math.exp(-(c - T[q]) * 4);
    } };
  },
};

/* --- sceau : un médaillon frappé de l'icône de l'effet, cerclé d'épines (malus) ou de rayons (bonus) --- v : { ton, couleur, icone } */
const peindre = (icone) => dessin(256, 256, (x) => { x.font = "168px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowColor = '#0008'; x.shadowBlur = 10; x.shadowOffsetY = 6; x.fillText(icone || '✨', 128, 140); });
const sceau = {
  cle: (v) => `${v.ton}${v.couleur}${v.icone}`,
  faire(v, O) {
    const malus = v.ton === 'malus'; const G = new THREE.Group(); const M = new THREE.Group(); M.position.y = 1.2; G.add(M); const k = new Kit(5); k.varie = 0.02; const P = Math.PI / 2; const c = coul(v.couleur || '#8745d4'); const net = c.clone(); { const h = {}; net.getHSL(h); net.setHSL(h.h, Math.max(0.45, h.s), borne(h.l, 0.3, 0.5)); }
    k.cyl('metal', malus ? '#3a2d48' : OR, 0.86, 0.86, 0.16, 56, 0, -0.08, 0, { rx: P }); k.cyl('lisse', net, 0.72, 0.72, 0.05, 56, 0, -0.025, 0.09, { rx: P }); k.tore('metal', malus ? '#8d7aa0' : '#fff0c0', 0.75, 0.045, 0, 0, 0.1, { n: 60 }); k.tore('metal', malus ? '#5a4a6c' : '#d9942f', 0.88, 0.05, 0, 0, 0, { n: 60 });
    const n = malus ? 11 : 16; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; k.pousse(Math.cos(a) * 0.88, Math.sin(a) * 0.88, 0, 0, 1, 0, a - P); if (malus) corne(k, 'metal', '#4a3a5c', [[0, 0, 0], [0.05, 0.16, 0.03], [0.16, 0.3 + 0.1 * (i % 2), 0.02]], 0.085, 0.006, 8, 7); else corne(k, 'metal', i % 2 ? OR : '#ffe28a', [[0, 0, 0], [0, 0.14, 0], [0, i % 2 ? 0.24 : 0.4, 0]], 0.09, 0.008, 6, 6); k.tire(); }
    if (!malus) for (let i = 0; i < 4; i++) { const a = i * P + P / 2; k.pousse(Math.cos(a) * 0.86, Math.sin(a) * 0.86, 0.1); k.plaque('metal', '#fff0c0', etoile(0.13, 0.055), 0.04, 0, 0, 0, { bord: 0.012 }); k.tire(); }
    M.add(finir(k)); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.12), new THREE.MeshBasicMaterial({ map: peindre(v.icone), transparent: true, depthWrite: false })); f.position.z = 0.125; f.renderOrder = 5; f.userData.menu = true; M.add(f); const lum = net.clone().lerp(new THREE.Color('#ffffff'), 0.25); const g = gerbe(110, true); G.add(g); const l = lueur(4, lum, 0.4); l.position.set(0, 1.2, -0.6); G.add(l); let q = 0; let e = 0;
    return { groupe: G, haut: 2.5, large: 2.5, pente: 0, feu: { couleur: '#' + lum.getHexString(), force: 3, y: 1.4, z: 1.8 }, arrive() { q = 0; e = 0; }, maj(t, dt) {
      q += dt; g.maj(dt); M.rotation.y = O.calme ? 0 : (1 - lisse(0, 0.75, q)) * 9.42 * (malus ? -1 : 1) + 0.16 * Math.sin(t * 3); M.rotation.z = O.calme ? 0 : malus ? Math.sin(q * 38) * 0.07 * Math.exp(-Math.max(0, q - 0.78) * 5) * (q > 0.78 ? 1 : 0) : 0; if (!O.calme && q < 0.75 && Math.random() < dt * 60) g.lance({ x: 0, y: 1.2, z: -0.2 }, lum, { n: 1, force: 1.4, etale: 1, vie: 0.6, poids: 0, taille: 0.3, haut: 0, rayon: 0.5 }); if (!e && q > 0.78) { e = 1; g.lance({ x: 0, y: 1.2, z: 0.3 }, lum, { n: 34, force: 5.4, etale: 1, vie: 0.6, poids: malus ? 4 : 0.5, taille: 0.18, haut: 0, rayon: 0.9 }); } l.material.uniforms.f.value = 0.35 + 1 * Math.exp(-Math.max(0, q - 0.78) * 4) * (q > 0.78 ? 1 : 0);
    } };
  },
};

/* --- pièces en vol : le cadre couvre tout l'écran, les points sont en pixels --- v : { lots: [{ perte, points: [[x0, y0, x1, y1, retard s]] }] } */
const MAX = 48; const pieces = {
  faire() {
    const G = new THREE.Group(); const { mesh } = voleePieces(MAX); mesh.visible = true; mesh.castShadow = false; G.add(mesh); const O3 = new THREE.Object3D(); const depuis = new Map();
    return { groupe: G, haut: 10, pente: 0, arrive() { depuis.clear(); }, maj(t, dt, v) {
      let i = 0; const l = innerWidth; const h = innerHeight; const u = 10 / h; for (const id of depuis.keys()) if (!v.lots.some((x) => x.id === id)) depuis.delete(id);
      for (const lot of v.lots) { const age = (depuis.get(lot.id) ?? 0) + dt; depuis.set(lot.id, age); for (const [x0, y0, x1, y1, r] of lot.points) { if (i >= MAX) break; const k = borne((age - r) / 0.9); if (k <= 0 || k >= 1) { continue; } const q = lot.perte ? k : k * k * (3 - 2 * k); const saut = lot.perte ? 60 * Math.sin(Math.min(1, k * 2.2) * Math.PI) * (k < 0.45 ? 1 : 0) - 0 : 120 * Math.sin(k * Math.PI); const x = x0 + (x1 - x0) * q; const y = y0 + (y1 - y0) * (lot.perte ? k * k : q) - saut; const s = (lot.perte ? 1 - k * 0.35 : 0.65 + 0.9 * Math.sin(Math.min(1, k * 1.3 + 0.12) * Math.PI)) * 2.3; O3.position.set((x - l / 2) * u, (h - y) * u, 1); O3.rotation.set(age * 9 + r * 40, age * 5 + r * 60, k * 4); O3.scale.setScalar(s * Math.min(1, k * 9, (1 - k) * 6)); O3.updateMatrix(); mesh.setMatrixAt(i, O3.matrix); i += 1; } }
      mesh.count = i; mesh.instanceMatrix.needsUpdate = true;
    } };
  },
};
export default { sablier, double, sceau, pieces };
