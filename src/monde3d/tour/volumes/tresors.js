/* LES TRÉSORS : coffre de départ, objet gagné, piles de pièces, gemmes de pouvoir. */
import { THREE, Kit, coul, borne } from '../../socle/index.js';
import { finir, etoile } from '../../plateau/pieces/formes.js';
import { coffre as fabriquerCoffre } from '../../plateau/pieces/coffre.js';
import { gerbe, lueur, soleil } from '../../menus/commun/objets.js';
import { gemmePouvoir } from '../../menus/boutique/pieces.js';

const piece = (k, r = 0.13) => { k.varie = 0; k.tour('metal', '#f5b63c', [[0.001, 0], [r * 0.9, 0], [r, 0.01], [r, 0.034], [r * 0.9, 0.044], [r * 0.8, 0.036], [0.001, 0.036]], 26); k.plaque('metal', '#ffe69a', etoile(r * 0.56, r * 0.22, 5), 0.012, 0, 0.038, 0, { rx: -Math.PI / 2 }); };
const pieces = (n) => { const k = new Kit(3); piece(k); const s = k.groupe().children[0]; const m = new THREE.InstancedMesh(s.geometry, s.material, n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; };

/* v.etat : 'ferme' (il gigote), 'charge' (il tremble), 'ouvert' (les pièces jaillissent) */
const coffre = {
  faire(v, O) {
    const G = new THREE.Group(); const C = fabriquerCoffre(false); const T = new THREE.Group(); T.add(C.groupe); const k = new Kit(9); k.varie = 0.04; k.cyl('platre', '#8f7f78', 0.86, 0.94, 0.1, 44, 0, 0, 0, { sz: 0.8 }); k.cyl('platre', '#d6c7ae', 0.76, 0.8, 0.09, 44, 0, 0.1, 0, { sz: 0.8 }); k.varie = 0; k.tore('metal', '#ffc552', 0.81, 0.018, 0, 0.1, 0, { rx: Math.PI / 2, n: 54, sy: 0.8 });
    T.position.y = 0.19; G.add(finir(k), T); const s = soleil(3.6, '#ffcf6a'); s.position.set(0, 0.75, -0.8); const h = lueur(2.6, '#5ac8ff', 0.5); h.position.set(0, 0.5, -0.6); G.add(s, h); const n = 34; const vol = pieces(n); vol.visible = false; G.add(vol); const q = new THREE.Object3D(); const D = Array.from({ length: n }, () => [Math.random() * 6.283, 0.5 + Math.random(), 1.5 + Math.random() * 1.1, Math.random() * 0.35, 4 + Math.random() * 9]); const e = gerbe(120, true); G.add(e);
    const o = { groupe: G, haut: 1.86, bas: 0.18, large: 2.1, pente: 0.22, feu: { couleur: '#ffd27a', force: 0, y: 1.2, z: 1.5 } }; let c = 0; let etat = '';
    o.arrive = () => { etat = ''; c = 0; C.groupe.userData.ouvert = false; C.maj(0, 9); vol.visible = false; };
    o.maj = (t, dt, w, p) => {
      if (w.etat !== etat) { etat = w.etat; c = 0; if (etat === 'ouvert') { C.groupe.userData.ouvert = true; e.lance({ x: 0, y: 0.7, z: 0.1 }, '#ffe08a', { n: 80, force: 4.4, etale: 0.7, vie: 1.1, poids: 4, taille: 0.22 }); vol.visible = true; } } c += dt;
      const f = etat === 'ferme'; const g = etat === 'charge'; const a = p?.age ?? 9; const chute = O.calme ? 0 : Math.max(0, 1 - a / 0.42); T.position.y = 0.19 + chute * 1.4 + (f && !O.calme ? 0.045 * Math.abs(Math.sin(t * 5.6)) * (Math.sin(t * 1.4) > 0.2 ? 1 : 0) : 0);
      const tr = g ? 0.35 + c : 0; T.rotation.z = f && !O.calme ? 0.045 * Math.sin(t * 11.2) * (Math.sin(t * 1.4) > 0.2 ? 1 : 0) : 0.045 * tr * Math.sin(t * 47); T.position.x = 0.022 * tr * Math.sin(t * 61); T.scale.setScalar(1 + (g ? 0.1 * borne(c) : etat === 'ouvert' ? 0.14 * Math.exp(-c * 7) : w.survol ? 0.04 : 0)); T.rotation.y = f ? 0.22 * Math.sin(t * 0.7) : T.rotation.y * 0.9;
      C.maj(t, dt * (etat === 'ouvert' ? 2.2 : 1)); s.material.uniforms.f.value = etat === 'ouvert' ? 0.7 : g ? 0.7 * borne(c) : 0.12; h.material.uniforms.f.value = f ? 0.32 + 0.14 * Math.sin(t * 3) + (w.survol ? 0.25 : 0) : g ? 0.5 + c * 0.8 : 0.12; o.feu.couleur = etat === 'ouvert' ? '#ffc35a' : '#6fd0ff'; o.feu.force = etat === 'ouvert' ? 1.2 + 6 * Math.exp(-c * 4) : g ? 4 + 9 * c : 2.5;
      if (vol.visible) { D.forEach(([b, r, z, d, w2], i) => { const u = (c - d) / 1.25; const y = 0.75 + z * 2.9 * u - 4.2 * u * u; const x = u > 0 && u < 1.3; q.position.set(Math.cos(b) * r * 1.25 * u, y, Math.sin(b) * r * 0.7 * u + 0.1); q.rotation.set(u * w2, b, u * w2 * 0.7); q.scale.setScalar(x ? 0.85 : 0.0001); q.updateMatrix(); vol.setMatrixAt(i, q.matrix); }); vol.instanceMatrix.needsUpdate = true; if (c > 2.2) vol.visible = false; } e.maj(dt);
    };
    return o;
  },
};

/* Un objet du jeu qui tourne doucement dans ses rayons : l'image peinte prend de l'épaisseur. v : { cle, couleur, simple (sans rayons), survol } */
const objet = {
  cle: (v) => `${v.cle}|${v.couleur}|${v.simple ? 1 : 0}`,
  faire(v, O) {
    const G = new THREE.Group(); const T = new THREE.Group(); const map = O.texture(v.cle); const g = new THREE.PlaneGeometry(1.3, 1.3); const N = 14;
    for (let i = 0; i < N; i++) { const bout = i === N - 1 || i === 0; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, color: new THREE.Color().setScalar(bout ? 1.25 : 0.42) })); m.position.z = (i - (N - 1) / 2) * 0.008; if (i === N - 1) m.castShadow = true; T.add(m); }
    T.position.y = 0.95; G.add(T); const l = lueur(2.9, v.couleur, 0.6); l.position.set(0, 0.95, -0.6); G.add(l); let s = null; let e = null; if (!v.simple) { s = soleil(4.6, coul(v.couleur).clone().lerp(new THREE.Color('#ffe2a0'), 0.35)); s.position.set(0, 0.95, -0.9); e = gerbe(90, true); G.add(s, e); }
    const o = { groupe: G, haut: 1.9, large: 1.7, pente: 0, feu: { couleur: v.couleur, force: v.simple ? 0 : 3, y: 1, z: 1.4 } }; let lance = false; let vif = 0; o.arrive = () => { lance = false; vif = 0; };
    o.maj = (t, dt, w, p) => { const a = p?.age ?? 9; vif += ((w.survol ? 1 : 0) - vif) * Math.min(1, dt * 9); const tour = O.calme ? 0 : Math.exp(-a * 2.2) * 9; T.rotation.y = tour + 0.24 * Math.sin(t * 1.1 + (w.rang || 0)) * (1 - 0.7 * vif); T.position.y = 0.95 + 0.045 * Math.sin(t * 1.8 + (w.rang || 0)); T.scale.setScalar(1 + 0.12 * vif); l.material.uniforms.f.value = 0.45 + 0.4 * vif; if (s) { s.material.uniforms.f.value = 0.85 * borne(a * 2); if (!lance && a > 0.2) { lance = true; e.lance({ x: 0, y: 0.95, z: 0.1 }, v.couleur, { n: 60, force: 3.6, etale: 1, vie: 1.1, poids: 2.4, taille: 0.24, haut: 0 }); } e.maj(dt); } };
    return o;
  },
};

/* Tas de pièces qui grandit et fond. v.n : pièces montrées (0 à 60) */
const MAXI = 60; const TAS = [[0, 0], [-0.3, 0.1], [0.3, 0.08], [-0.15, -0.24], [0.17, -0.25], [0.02, 0.32]];
const piles = {
  faire() {
    const G = new THREE.Group(); const k = new Kit(8); k.varie = 0.03; k.cyl('bois', '#6b3a1c', 0.72, 0.78, 0.09, 44, 0, 0, 0, { sz: 0.82 }); k.varie = 0; k.tore('metal', '#ffc552', 0.74, 0.02, 0, 0.09, 0, { rx: Math.PI / 2, n: 50, sy: 0.82 }); G.add(finir(k)); const m = pieces(MAXI); G.add(m); const l = lueur(2.2, '#ffc552', 0.4); l.position.set(0, 0.25, -0.5); G.add(l);
    const q = new THREE.Object3D(); const D = Array.from({ length: MAXI }, (_, i) => [Math.sin(i * 7.3) * 0.018, Math.cos(i * 5.1) * 0.018, i * 1.7]); let vu = 0; const o = { groupe: G, haut: 1.02, bas: 0.24, large: 1.62, pente: 0.36, feu: { couleur: '#ffc552', force: 1.5, y: 1, z: 1 } }; o.arrive = () => { vu = 0; };
    o.maj = (t, dt, v) => { const n = borne(v.n || 0, 0, MAXI); vu += Math.sign(n - vu) * Math.min(Math.abs(n - vu), dt * 90); const N = 6; for (let i = 0; i < MAXI; i++) { const [x, z, a] = D[i]; const c = TAS[i % N]; const p = borne(vu - i); q.position.set(c[0] + x, 0.1 + Math.floor(i / N) * 0.045 + (1 - p) * 0.8, c[1] + z); q.rotation.set(0, a, 0); q.scale.setScalar(p > 0 ? 1 : 0.0001); q.updateMatrix(); m.setMatrixAt(i, q.matrix); } m.instanceMatrix.needsUpdate = true; l.material.uniforms.f.value = 0.05 + 0.3 * (vu / MAXI); o.feu.force = 1 + 2.5 * (vu / MAXI); };
    return o;
  },
};

/* Gemme d'un pouvoir, posée sur un petit coussin de lumière. v : { cle, couleur, survol, eteint } */
const gemme = {
  cle: (v) => v.cle,
  faire(v) {
    const G = new THREE.Group(); const g = gemmePouvoir(v.cle, v.couleur); const T = new THREE.Group(); T.add(g.groupe); T.position.y = 0.85; const k = new Kit(4); k.varie = 0.03; k.cyl('platre', '#8f7f78', 0.42, 0.48, 0.09, 36, 0, 0, 0); k.cyl('platre', '#d6c7ae', 0.36, 0.39, 0.08, 36, 0, 0.09, 0); k.varie = 0; k.tore('metal', '#ffc552', 0.39, 0.016, 0, 0.09, 0, { rx: Math.PI / 2, n: 40 }); k.eclat = 1.3; k.tore('lumineux', v.couleur, 0.28, 0.014, 0, 0.175, 0, { rx: Math.PI / 2, n: 36 }); const l = lueur(1.9, v.couleur, 0.6); l.position.set(0, 0.85, -0.5); G.add(finir(k), T, l);
    let vif = 0; const o = { groupe: G, haut: 1.62, bas: 0.07, large: 1.25, pente: 0.12, feu: { couleur: v.couleur, force: 0, y: 0.9, z: 1 } }; o.arrive = () => { vif = 0; };
    o.maj = (t, dt, w) => { vif += ((w.survol ? 1 : 0) - vif) * Math.min(1, dt * 9); T.rotation.y = 0.5 * Math.sin(t * 0.9 + (w.rang || 0)) + vif * 0.4 * Math.sin(t * 5); T.position.y = 0.85 + 0.05 * Math.sin(t * 1.7 + (w.rang || 0) * 1.3) + 0.06 * vif; T.scale.setScalar(1 + 0.16 * vif); g.force.value = 0.8 + 0.9 * vif; l.material.uniforms.f.value = 0.4 + 0.6 * vif; o.feu.force = 1 + 3 * vif; };
    return o;
  },
};
export default { coffre, objet, piles, gemme };
