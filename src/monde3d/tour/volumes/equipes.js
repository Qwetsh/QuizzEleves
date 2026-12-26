/* LES ÉQUIPES : un pion sur sa stèle, les épées du duel, le podium de l'arrivée et ses confettis. */
import { THREE, Kit, U, borne, coul } from '../../socle/index.js';
import { bloc, cercle, etoile, finir, corne, gemme } from '../../plateau/pieces/formes.js';
import { soleil, lueur } from '../../menus/commun/objets.js';
import { heros } from '../../page/heros.js';

const OR = '#ffc552'; const PIERRE = '#cbbca6';
/* Stèle ronde : deux marches de pierre, un jonc d'or, un anneau à la couleur de l'équipe */
function stele(k, couleur, r = 0.62, h = 0.3) {
  k.varie = 0.04; k.cyl('platre', '#8f7f78', r * 1.08, r * 1.16, h * 0.42, 40, 0, 0, 0); k.cyl('platre', PIERRE, r * 0.96, r * 1.02, h * 0.5, 40, 0, h * 0.42, 0); k.varie = 0;
  k.tore('metal', OR, r * 1.0, 0.022, 0, h * 0.44, 0, { rx: Math.PI / 2, n: 48 }); k.cyl('platre', '#e2d6c0', r * 0.9, r * 0.94, h * 0.12, 40, 0, h * 0.88, 0);
  k.eclat = 1.5; k.tore('lumineux', couleur, r * 0.84, 0.02, 0, h * 1.0, 0, { rx: Math.PI / 2, n: 48 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.39; k.pousse(Math.sin(a) * r * 0.985, h * 0.66, Math.cos(a) * r * 0.985, a); k.plaque('metal', i % 2 ? OR : couleur, etoile(0.055, 0.024, 4), 0.02, 0, 0, 0, { bord: 0.004 }); k.tire(); }
}
/* Bulle de protection : une équipe que l'on ne peut pas viser */
function bulle(couleur = '#7fd0ff') {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.86, 40, 28), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: coul(couleur) }, uT: U.t }, vertexShader: 'varying vec3 n,w,p;void main(){p=position;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;w=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c;uniform float uT;varying vec3 n,w,p;void main(){float f=1.-abs(dot(normalize(n),normalize(w)));vec2 h=vec2(atan(p.x,p.z)*5.,p.y*7.);float g=smoothstep(.86,1.,max(abs(sin(h.x*1.6)),abs(sin(h.y+uT))));gl_FragColor=vec4(c*(pow(f,2.4)*1.25+g*.12*f+.03),1.);}' }));
  m.position.y = 0.92; m.renderOrder = 8; return m;
}
const TOURNER = (g, a, dt) => { g.rotation.y += (a - g.rotation.y) * Math.min(1, dt * 6); };

/* v : { perso, couleur, emoji, etat: '' | 'immune', survol, choisi, regarde (angle), sans (pas de stèle) } */
const pion = {
  cle: (v) => `${v.perso?.id}|${v.couleur}`,
  faire(v, O) {
    const G = new THREE.Group(); const h = heros(v.perso, v.couleur, v.emoji, O.camera); const k = new Kit(11); stele(k, v.couleur); const s = finir(k); const b = bulle(); const l = lueur(2.4, v.couleur, 0.5); l.position.set(0, 0.95, -0.7);
    h.groupe.position.y = 0.3; h.groupe.scale.setScalar(1.12); G.add(s, h.groupe, b, l); let saut = 0; let etait = false; let vif = 0; const o = { groupe: G, haut: 1.92, bas: 0.13, large: 1.5, feu: { couleur: v.couleur, force: 0, y: 1, z: 1.4 } };
    o.arrive = (w) => { saut = 0; etait = false; vif = 0; h.groupe.rotation.y = w.regarde || 0; };
    o.maj = (t, dt, w) => {
      const actif = !!(w.survol || w.choisi); if (actif && !etait) saut = 1; etait = actif; saut = Math.max(0, saut - dt * 2.4); vif += ((actif ? 1 : 0) - vif) * Math.min(1, dt * 9);
      h.groupe.position.y = 0.3 + 0.24 * Math.sin(Math.PI * saut) * (saut > 0 ? 1 : 0); h.groupe.scale.setScalar(1.12 + 0.07 * vif); TOURNER(h.groupe, (w.regarde || 0) * (1 - 0.6 * vif), dt); h.maj(t, dt);
      b.visible = w.etat === 'immune'; l.material.uniforms.f.value = 0.25 + 0.6 * vif; o.feu.force = 2.5 * vif;
    };
    return o;
  },
};

/* Deux épées croisées qui se heurtent de temps en temps */
const epees = {
  faire() {
    const G = new THREE.Group(); const lames = [-1, 1].map((s) => {
      const k = new Kit(5); k.varie = 0.01; const P = [[-0.085, 0], [0.085, 0], [0.075, 1.18], [0, 1.4], [-0.075, 1.18]]; k.plaque('metal', '#dfe6f5', P, 0.035, 0, 0.42, 0, { bord: 0.014 }); k.plaque('metal', '#8f9cc0', [[-0.02, 0.04], [0.02, 0.04], [0.012, 1.1], [-0.012, 1.1]], 0.05, 0, 0.42, 0, { bord: 0.004 });
      corne(k, 'metal', OR, [[-0.3, 0.5, 0], [-0.2, 0.41, 0], [0, 0.4, 0], [0.2, 0.41, 0], [0.3, 0.5, 0]], 0.045, 0.045, 18, 9, { bouts: true }); k.boule('metal', '#fff0c0', 0.05, -0.3, 0.51, 0); k.boule('metal', '#fff0c0', 0.05, 0.3, 0.51, 0);
      k.cyl('tissu', s < 0 ? '#a3262e' : '#2a4fae', 0.045, 0.05, 0.3, 12, 0, 0.08, 0); for (let i = 0; i < 4; i++) k.tore('metal', OR, 0.05, 0.009, 0, 0.12 + i * 0.075, 0, { rx: 1.35, n: 18 }); k.boule('metal', OR, 0.075, 0, 0.045, 0); gemme(k, s < 0 ? '#ff5a5a' : '#5aa8ff', 0.05, 0.05, 0, 0.42, 0.05, { rx: Math.PI / 2 });
      const g = finir(k); g.position.set(-s * 0.52, 0.12, s * 0.05); G.add(g); return [g, s];
    });
    const e = lueur(1.1, '#ffe7a0', 0); e.position.set(0, 1.0, 0.2); G.add(e); const o = { groupe: G, haut: 1.7, large: 1.7, pente: 0, feu: { couleur: '#ffd27a', force: 0, y: 1, z: 1 } };
    o.maj = (t, dt, v, p) => { const c = (p?.age ?? 0) % 2.6; const q = c < 0.22 ? 1 - c / 0.22 : borne((c - 0.3) / 2) * 0.35 * (c > 2.3 ? 1 : 1); const coup = Math.exp(-Math.max(0, c - 0.22) * 9) * (c >= 0.22 ? 1 : 0); for (const [g, s] of lames) g.rotation.z = -s * (0.52 + 0.3 * q * 0.6); e.material.uniforms.f.value = coup * 0.9; o.feu.force = coup * 4; };
    return o;
  },
};

/* Podium : trois marches, les héros dessus, la coupe devant le vainqueur. v.equipes : du premier au troisième. */
function coupe() {
  const k = new Kit(6); k.varie = 0.02; k.cyl('lisse', '#4a2630', 0.2, 0.24, 0.12, 24, 0, 0, 0); k.cyl('metal', OR, 0.17, 0.19, 0.04, 24, 0, 0.12, 0); k.tour('metal', OR, [[0.12, 0.16], [0.045, 0.22], [0.04, 0.3], [0.075, 0.33], [0.04, 0.36], [0.16, 0.44], [0.225, 0.58], [0.24, 0.76], [0.26, 0.78], [0.225, 0.78], [0.2, 0.6], [0.001, 0.5]], 36);
  for (const s of [-1, 1]) corne(k, 'metal', '#ffd97a', [[s * 0.22, 0.72, 0], [s * 0.4, 0.74, 0], [s * 0.4, 0.55, 0], [s * 0.17, 0.46, 0]], 0.026, 0.02, 20, 8); k.eclat = 1.2; k.plaque('lumineux', '#fff2b0', etoile(0.09, 0.038), 0.02, 0, 0.63, 0.225, { bord: 0.004 }); return finir(k);
}
const PLACES = [[0, 0.95], [-1.5, 0.62], [1.5, 0.4]];
const podium = {
  cle: (v) => v.equipes.map((e) => `${e.perso?.id}|${e.couleur}`).join('/'),
  faire(v, O) {
    const G = new THREE.Group(); const k = new Kit(17); const L = [];
    v.equipes.slice(0, 3).forEach((e, i) => {
      const [x, h] = PLACES[i]; k.varie = 0.04; k.boite('platre', '#8f7f78', 1.5, 0.12, 1.36, x, 0, 0); k.boite('platre', ['#e6d7b8', '#cfc6ba', '#c4a686'][i], 1.42, h - 0.12, 1.26, x, 0.12, 0); k.varie = 0; k.boite('metal', ['#ffc552', '#d7deea', '#ff9a5c'][i], 1.48, 0.07, 1.32, x, h - 0.07, 0);
      k.pousse(x, h * 0.5 + 0.02, 0.632); k.plaque('metal', ['#ffc552', '#d7deea', '#ff9a5c'][i], cercle(0.2, 30), 0.03, 0, 0, 0, { bord: 0.01 }); k.plaque('lisse', '#4a1c10', cercle(0.155, 30), 0.012, 0, 0, 0.035); k.plaque('metal', '#fff0c0', etoile(0.12, 0.05), 0.02, 0, 0, 0.045, { bord: 0.006 }); k.tire();
      k.eclat = 1.4; k.boite('lumineux', e.couleur, 1.3, 0.022, 0.02, x, h - 0.15, 0.63);
      const q = heros(e.perso, e.couleur, e.emoji, O.camera); q.groupe.position.set(x, h, 0); q.groupe.scale.setScalar(i ? 1.02 : 1.24); q.groupe.rotation.y = x * -0.1; G.add(q.groupe); L.push([q, h, i]);
    });
    G.add(finir(k)); const c = coupe(); c.scale.setScalar(0.82); G.add(c); const s = soleil(5.2, '#ffcf6a'); s.position.set(0, 1.75, -1.4); s.material.uniforms.f.value = 0.8; G.add(s);
    const o = { groupe: G, haut: 2.62, bas: 0.08, large: 4.7, pente: 0.1, feu: { couleur: '#ffd27a', force: 7, y: 2, z: 1.8 } };
    o.maj = (t, dt, w, p) => { const a = p?.age ?? 9; for (const [q, h, i] of L) { const b = i ? 0.5 : 1; q.groupe.position.y = h + Math.abs(Math.sin(t * (i ? 2.6 : 3.6) + i)) * 0.2 * b * borne(a - 0.5); q.maj(t, dt); } c.position.set(0.52, 0.95 + 0.03 * Math.sin(t * 2), 0.46); c.rotation.y = t * 0.7; };
    return o;
  },
};
/* Confettis qui tombent sur tout l'écran (l'élément couvre la fenêtre) */
const confettis = {
  faire() {
    const n = 220; const c = ['#ffcf4a', '#ff5a6a', '#46c26a', '#4a8cff', '#a45aff', '#35c4d8']; const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.13, 0.19), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), n); const q = new THREE.Object3D(); const D = Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), Math.random() * 6.28, 2 + Math.random() * 5]);
    D.forEach((_, i) => m.setColorAt(i, coul(c[i % 6]))); m.frustumCulled = false; const G = new THREE.Group(); G.add(m); const o = { groupe: G, haut: 10, large: 0, pente: 0 };
    o.maj = (t, dt, v, p) => { const a = p?.age ?? 0; const l = O_LARGE(p); D.forEach(([x, y, z, r, w], i) => { const h = (y + a * (0.075 + 0.05 * z)) % 1; q.position.set((x - 0.5) * l + 0.35 * Math.sin(a * 1.3 + r), 10.6 - h * 11.4 - (a < 1 ? (1 - a) * -6 : 0), z * 3 - 2.2); q.rotation.set(a * w, r + a * 1.7, a * w * 0.6); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }); m.instanceMatrix.needsUpdate = true; };
    return o;
  },
};
const O_LARGE = (p) => { const r = p?.d?.el.getBoundingClientRect(); return r?.height ? (10 * r.width) / r.height + 1 : 18; };
export { stele, bloc, coupe };
export default { pion, epees, podium, confettis };
