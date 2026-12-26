/* L'ARÈNE : une piste de sable au creux des gradins, une porte à deux tours, des braseros, la foule. Le soleil se couche.
   Les couleurs des deux équipes ne sont jamais gravées : tout ce qui les porte utilise quatre matières que l'on reteint à l'ouverture.
   decor(E) (génératrice) → { groupe, teindre([couleurA, couleurB]), maj(t, dt, ferveur), braseros } ; 0 = attaquant, à gauche. */
import { THREE, Kit, coul, hasard, allege as modeLeger } from '../../socle/index.js';
import { bloc, dalle, couronne, pavage, cercle, arc, corne, etoile, gemme, scintilles } from '../../plateau/pieces/formes.js'; import { ilot } from '../../plateau/pieces.js';
import { flammes, clore, lueur, allege, astre, OR } from '../commun/objets.js';
const PI = Math.PI, RAD = PI / 180, SABLE = '#d9ad6c';
/* Point de l'arène : a = degrés depuis le fond (0 = la porte, + vers la droite), r = rayon */
export const lieu = (a, r) => [Math.sin(a * RAD) * r, -Math.cos(a * RAD) * r];
export const matieres = () => { const nu = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82 }), vif = () => new THREE.MeshBasicMaterial({ vertexColors: true }); return { equipeA: nu(), equipeB: nu(), feuA: vif(), feuB: vif() }; };
export function* decor(E, M) {
  const G = new THREE.Group(), leger = modeLeger(), F = []; let k = new Kit(61); const r = k.r; k.varie = .06; const poser = () => { G.add(clore(k, { matieres: M })); k = new Kit(62); k.varie = .06; };
  /* piste : sable, anneau de dalles, rose des vents d'or au centre */
  bloc(k, 'roche', '#7a5a52', cercle(7.9, 48), [[-9, 3.6], [-4, 1.6], [-1.4, .5], [-.3, 0], [-.06, .1]]); k.cyl('terre', SABLE, 6.1, 6.1, .06, 72, 0, -.06, 0);
  couronne(k, 'platre', '#c9b59a', 6.05, 6.75, 46, -.05, .07, { joint: .04, ecart: .015, teintes: ['#c9b59a', '#b9a388', '#d6c4a8'] }); couronne(k, 'platre', '#a98f7c', 6.75, 7.7, 40, -.06, .02, { joint: .05, ecart: .02, teintes: ['#a98f7c', '#9b8272', '#b59c86'] });
  k.varie = .02; for (const [R, e] of [[6.05, .05], [2.18, .035], [1.66, .025]]) k.tore('metal', OR, R, e, 0, .02, 0, { rx: PI / 2, n: 90 });
  for (const p of pavage(4, cercle(2.14, 36), 26, .035)) dalle(k, 'platre', r.de(['#b79a86', '#a88b7a', '#c4a992']), p, -.05, .012, .015); k.pousse(0, .02, 0, 0, 1, -PI / 2); k.plaque('metal', OR, etoile(1.62, .5, 8), .02, 0, 0, 0, { bord: .008 }); k.plaque('lisse', '#6b2036', etoile(1.24, .34, 8), .02, 0, 0, .012, { bord: .006 }); k.tire(); gemme(k, '#ffb03a', .2, .16, 0, .02, 0, { n: 8 });
  yield;
  /* mur de la piste : panneaux de pierre, corniche dorée, boucliers ; à gauche la couleur A, à droite la couleur B */
  const N = 9, PAS = 11.6, L = 2 * 7.75 * Math.tan(PAS / 2 * RAD);
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) { const a = s * (17.6 + PAS * i), [x, z] = lieu(a, 7.75), q = s < 0 ? 'A' : 'B'; k.pousse(x, 0, z, -a * RAD);
    k.boite('pierre', i % 2 ? '#a8856f' : '#b79079', L + .06, 1.5, .5, 0, 0, 0); k.boite('platre', '#d9c4a4', L + .1, .18, .66, 0, 1.5, .02); k.boite('metal', OR, L + .1, .05, .7, 0, 1.46, .02); k.boite('platre', '#8d6f60', L + .1, .2, .6, 0, 0, .03);
    k.boite('platre', '#d0b896', .34, 1.5, .62, -s * L / 2, 0, .02);
    if (i % 2) { k.plaque('equipe' + q, '#ffffff', [[-.42, 1.38], [.42, 1.38], [.42, .72], [0, .42], [-.42, .72]], .03, 0, 0, .28, { bord: .01 }); k.plaque('metal', OR, etoile(.2, .085, 5), .03, 0, 1.02, .31, { bord: .006 }); corne(k, 'metal', OR, [[-.4, 1.38, .3], [-.4, .74, .3], [0, .46, .3], [.4, .74, .3], [.4, 1.38, .3]], .018, .018, 24, 5); }
    else { k.cyl('metal', '#c98a3a', .36, .4, .1, 30, 0, .87, .27, { rx: PI / 2 }); k.cyl('equipe' + q, '#ffffff', .29, .29, .04, 30, 0, .9, .36, { rx: PI / 2 }); k.tore('metal', OR, .33, .035, 0, .92, .35, { n: 32 }); k.boule('metal', OR, .1, 0, .92, .4, { n: 16, sz: .6 }); for (let j = 0; j < 8; j++) k.boule('metal', '#fff0c0', .022, Math.cos(j * PI / 4) * .33, .92 + Math.sin(j * PI / 4) * .33, .39, { n: 7 }); }
    k.tire(); }
  yield;
  /* gradins : quatre rangs de pierre claire ; les spectateurs s'y tiennent */
  const rangs = [0, 1, 2, 3].map(j => ({ r0: 8 + j * .95, r1: 8.95 + j * .95, y: 1.62 + j * .66 })), ouverture = 15.5;
  for (const { r0, r1, y } of rangs) for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const a0 = ouverture + i * 11.4, a1 = a0 + 11.25, A = s < 0 ? [-90 - a1, -90 - a0] : [-90 + a0, -90 + a1]; dalle(k, 'platre', r.de(['#c7ad92', '#bca187', '#d2ba9e']), arc(r0, r1, A[0] * RAD, A[1] * RAD, 3), y - .74, y, .04); }
  for (const s of [-1, 1]) for (const a of [38.2, 72.4]) for (let j = 0; j < 4; j++) { const [x, z] = lieu(s * a, rangs[j].r0 + .1); k.pousse(x, 0, z, -s * a * RAD); k.boite('platre', '#e6d3b4', .8, .33, .5, 0, rangs[j].y - .66, 0); k.tire(); }
  yield;
  /* arcade du haut : colonnes, arcs, corniche, vases de feu et fanions */
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const a = s * (18 + i * 12.8), [x, z] = lieu(a, 12.3), q = s < 0 ? 'A' : 'B', P = 2 * 12.3 * Math.sin(6.4 * RAD); k.pousse(x, 3.6, z, -a * RAD);
    k.tour('platre', '#dcc7a6', [[.34, 0], [.36, .2], [.24, .3], [.22, .42], [.2, 2.3], [.25, 2.36], [.23, 2.44], [.36, 2.66], [.36, 2.8]], 20); k.tore('metal', OR, .225, .03, 0, .46, 0, { rx: PI / 2, n: 20 }); k.tore('metal', OR, .215, .03, 0, 2.3, 0, { rx: PI / 2, n: 20 }); k.tire();
    if (i < 7) { const b = a + s * 6.4, [X, Z] = lieu(b, 12.25); k.pousse(X, 3.6, Z, -b * RAD); const O = Array.from({ length: 13 }, (_, j) => { const t = j / 12 * PI; return [-Math.cos(t) * (P / 2 - .24), 2.72 + Math.sin(t) * .86]; }); k.plaque('platre', '#c4a98c', [[-P / 2, 2.72], ...O, [P / 2, 2.72], [P / 2, 3.95], [-P / 2, 3.95]], .42, 0, 0, 0); corne(k, 'metal', OR, O.map(([x2, y2]) => [x2, y2, .23]), .035, .035, 26, 6);
      k.boite('platre', '#e2cfae', P + .08, .24, .66, 0, 3.95, 0); k.boite('metal', OR, P + .08, .05, .7, 0, 3.93, 0); k.boule('metal', OR, .09, 0, 3.75, .24, { n: 12 }); k.boite('bois', '#5b3822', .07, 1.5, .07, 0, 4.1, 0); k.plaque('equipe' + q, i % 2 ? '#ffffff' : '#ffe9c2', [[0, 5.55], [1.05 * s, 5.3], [0, 5.02]], .02, 0, 0, 0); k.boule('metal', OR, .07, 0, 5.62, 0, { n: 10 }); k.tire(); } }
  poser(); yield;
  /* la porte : deux tours crénelées, une herse, un fronton aux épées croisées */
  k.pousse(0, 0, -8.35);
  for (const s of [-1, 1]) { const q = s < 0 ? 'A' : 'B'; k.pousse(s * 2.12, 0, 0); k.boite('platre', '#8d6f60', 1.62, .4, 1.62, 0, 0, 0); k.boite('pierre', '#b18c76', 1.42, 5.2, 1.42, 0, .3, 0); for (const y of [1.55, 5.3]) { k.boite('platre', '#dcc7a6', 1.6, .2, 1.6, 0, y, 0); k.boite('metal', OR, 1.64, .05, 1.64, 0, y + .02, 0); }
    k.boite('platre', '#cdb594', 1.76, .3, 1.76, 0, 5.5, 0); for (const x of [-.7, 0, .7]) for (const z of [-.7, .7]) k.boite('platre', '#dcc7a6', .38, .42, .3, x, 5.8, z); for (const x of [-.72, .72]) k.boite('platre', '#dcc7a6', .3, .42, .38, x, 5.8, 0);
    k.boite('bois', '#5b3822', 1.24, .08, .08, 0, 5.02, .78); for (const x of [-.62, .62]) k.boule('metal', OR, .07, x, 5.06, .78, { n: 10 }); k.plaque('equipe' + q, '#ffffff', [[-.52, 5.02], [.52, 5.02], [.52, 2.35], [0, 1.95], [-.52, 2.35]], .05, 0, 0, .78, { bord: .015 }); corne(k, 'metal', OR, [[-.47, 4.95, .83], [-.47, 2.4, .83], [0, 2.03, .83], [.47, 2.4, .83], [.47, 4.95, .83]], .024, .024, 30, 6);
    k.plaque('metal', OR, etoile(.33, .14, 5), .04, 0, 3.7, .83, { bord: .01 }); k.tore('metal', OR, .42, .025, 0, 3.7, .83, { n: 40 }); k.tire(); }
  const O = Array.from({ length: 17 }, (_, j) => { const t = j / 16 * PI; return [-Math.cos(t) * 1.02, 2.1 + Math.sin(t) * 1.02]; });
  k.plaque('pierre', '#a8856f', [[-1.45, 0], [-1.02, 0], ...O, [1.02, 0], [1.45, 0], [1.45, 4.3], [-1.45, 4.3]], .9, 0, 0, 0); corne(k, 'platre', '#dcc7a6', [[-1.02, 0, .48], ...O.map(([x, y]) => [x, y, .48]), [1.02, 0, .48]], .12, .12, 50, 8); corne(k, 'metal', OR, O.map(([x, y]) => [x * .9, y * .985, .52]), .03, .03, 40, 6);
  k.boite('lisse', '#170a18', 2.1, 3.2, .1, 0, 0, -.3); for (let i = -3; i <= 3; i++) k.cyl('metal', '#54484a', .04, .04, 3.1, 8, i * .28, .1, -.1); for (let i = 0; i < 5; i++) k.boite('metal', '#54484a', 2, .07, .06, 0, .5 + i * .58, -.08); for (let i = -3; i <= 3; i++) k.cone('metal', '#7a6a66', .055, .16, 8, i * .28, -.05, -.1, { rx: PI });
  k.boite('platre', '#dcc7a6', 3, .24, 1.1, 0, 4.3, 0); k.boite('metal', OR, 3, .05, 1.14, 0, 4.28, 0); k.plaque('platre', '#cdb594', [[-1.4, 4.54], [1.4, 4.54], [0, 5.5]], .8, 0, 0, 0, { bord: .03 }); corne(k, 'metal', OR, [[-1.36, 4.58, .46], [0, 5.5, .46], [1.36, 4.58, .46]], .045, .045, 20, 6);
  /* écusson aux deux épées */
  k.pousse(0, 4.92, .5, 0, .8); for (const s of [-1, 1]) { k.pousse(0, 0, .04, 0, 1, 0, s * .8); k.plaque('metal', '#e6ecfa', [[-.055, -.36], [.055, -.36], [.05, .62], [0, .74], [-.05, .62]], .03, 0, 0, 0, { bord: .01 }); corne(k, 'metal', OR, [[-.17, -.34, 0], [0, -.38, 0], [.17, -.34, 0]], .032, .032, 10, 7, { bouts: true }); k.cyl('lisse', '#6b2036', .035, .035, .2, 10, 0, -.58, 0); k.boule('metal', OR, .055, 0, -.6, 0, { n: 10 }); k.tire(); } k.tire();
  k.tire(); poser(); yield;
  /* braseros : quatre grandes vasques, et des torches sur le mur */
  const vasque = (x, z, h, s) => { k.pousse(x, 0, z, 0, s); k.tour('platre', '#b79a82', [[.5, 0], [.52, .14], [.36, .24], [.2, .4], [.17, h - .5], [.26, h - .36], [.2, h - .28]], 22); k.tour('metal', '#c98a3a', [[.12, h - .3], [.3, h - .22], [.55, h], [.6, h + .1], [.55, h + .12], [.4, h + .02], [.001, h - .04]], 28); k.tore('metal', OR, .585, .03, 0, h + .1, 0, { rx: PI / 2, n: 34 }); for (let i = 0; i < 7; i++) { const a = i * .9; k.boule('lumineux', i % 2 ? '#ff7a1c' : '#ffb03a', .13, Math.cos(a) * .26, h + .06, Math.sin(a) * .26, { n: 7, sy: .6 }); } k.tire(); for (let i = 0; i < 6; i++) { const a = i * 1.05, d = i ? .22 : 0; F.push([x + Math.cos(a) * d * s, (h + .05) * s, z + Math.sin(a) * d * s, (i ? .3 : .42) * s, (i ? .95 : 1.45) * s]); } };
  const eclat = k.eclat; k.eclat = 1.4; vasque(-5.3, -2.7, 1.5, 1); vasque(5.3, -2.7, 1.5, 1); vasque(-1.95, -6.5, 1.1, .8); vasque(1.95, -6.5, 1.1, .8); k.eclat = eclat;
  for (const s of [-1, 1]) for (const i of [1, 3, 5]) { const a = s * (17.6 + PAS * i + PAS / 2), [x, z] = lieu(a, 7.42); k.pousse(x, 0, z, -a * RAD); corne(k, 'metal', '#5a4640', [[0, 1.3, .02], [0, 1.28, .2], [0, 1.5, .26]], .035, .03, 8, 6); k.cone('metal', '#c98a3a', .13, .28, 14, 0, 1.5, .26, { rx: PI }); k.tore('metal', OR, .13, .02, 0, 1.78, .26, { rx: PI / 2, n: 18 }); k.tire(); const [u, v] = lieu(a, 7.16); F.push([u, 1.74, v, .19, .72]); }
  poser(); G.add(flammes(F, { coeur: '#ffe9a0', bord: '#ff7a1a' })); yield;
  /* la foule : petits personnages ronds. Le corps porte la couleur du camp ; ils sautent quand la ferveur monte */
  const places = []; { const q = hasard(9), e = leger ? .86 : .62; for (const { r0, y } of rangs) for (const s of [-1, 1]) for (let a = ouverture + 2.2; a < 116; a += e / (r0 + .5) / RAD * q(.94, 1.12)) { if ([38.2, 72.4].some(b => Math.abs(a - b) < 3.1)) continue; const [x, z] = lieu(s * a, r0 + q(.42, .58)); places.push({ x, y, z, a: -s * a * RAD + q(-.25, .25), s, e: q(.86, 1.12), p: q(0, 6.28), v: q(.8, 1.3), c: q(), t: q() }); } }
  const forme = f => { const b = new Kit(3); b.varie = 0; f(b); return b.groupe().children[0].geometry; }, corpsG = forme(b => { b.tour('lisse', '#ffffff', [[.001, 0], [.16, 0], [.19, .06], [.2, .24], [.15, .4], [.06, .46]], leger ? 9 : 14); for (const s of [-1, 1]) corne(b, 'lisse', '#ffffff', [[s * .14, .34, 0], [s * .25, .44, .04], [s * .24, .62, .06]], .055, .05, 5, 6, { bouts: true }); }), teteG = forme(b => { b.boule('lisse', '#ffffff', .165, 0, .58, 0, { n: leger ? 10 : 16 }); }), traitsG = forme(b => { for (const s of [-1, 1]) b.boule('lisse', '#20141c', .03, s * .06, .595, .152, { n: 10, sy: 1.25, sz: .5 }); b.boule('lisse', '#8a2a30', .042, 0, .525, .148, { n: 10, sy: .62, sz: .5 }); }), cheveuxG = forme(b => { b.dome('lisse', '#ffffff', .178, 0, .6, -.012, { n: leger ? 10 : 16, rx: -.22 }); });
  const mini = new THREE.MeshStandardMaterial({ roughness: .75, vertexColors: true }), foule = [corpsG, teteG, traitsG, cheveuxG].map(g => { const m = new THREE.InstancedMesh(g, mini, places.length); m.frustumCulled = false; m.receiveShadow = true; m.userData.menu = true; G.add(m); return m; }), PEAUX = ['#f2c39c', '#e0a274', '#b97a4e', '#8a5636', '#f7d3b0', '#c98f63'], CHEVEUX = ['#2c1c18', '#5a3520', '#a8642c', '#e0b050', '#7a2f28', '#d8d0cc'], c = new THREE.Color(); places.forEach((p, i) => { foule[1].setColorAt(i, coul(PEAUX[Math.floor(p.t * 6)])); foule[3].setColorAt(i, coul(CHEVEUX[Math.floor(p.c * 5.99)])); });
  /* fanions agités par un spectateur sur six */
  const agitent = places.filter((_, i) => i % 6 === 2), fanG = forme(b => { b.cyl('lisse', '#caa070', .012, .012, .75, 5, 0, 0, 0); b.plaque('lisse', '#ffffff', [[.01, .72], [.4, .58], [.01, .44]], .012, 0, 0, 0); }), fanions = new THREE.InstancedMesh(fanG, new THREE.MeshStandardMaterial({ roughness: .8, vertexColors: true, side: THREE.DoubleSide }), agitent.length); fanions.frustumCulled = false; fanions.userData.menu = true; G.add(fanions);
  yield;
  /* le ciel du soir : soleil bas derrière l'arcade, nuages de lumière, une île au loin, la poussière dorée */
  const soleil = astre(7, '#ffd890', '#e0803a', 1.25); soleil.position.set(-17, 12.5, -78); const h1 = lueur(70, '#ff9a4a', .95), h2 = lueur(110, '#d0457a', .5), h3 = lueur(80, '#6a4ad8', .5); h1.position.set(-17, 11, -80); h2.position.set(18, 4, -90); h3.position.set(34, 26, -90); G.add(h2, h3, h1, soleil);
  const iles = [[3, -10.5, 8.6, -34, 1.1, 1], [5, 12.5, 9.8, -40, 1.3, 3]].map(([g, x, y, z, s, v]) => { const i = ilot(g, { variante: v }); i.groupe.position.set(x, y, z); i.groupe.scale.setScalar(s); i.groupe.traverse(o => { o.castShadow = false; }); G.add(i.groupe); return [i, y]; });
  G.add(scintilles(Array.from({ length: leger ? 40 : 80 }, () => [r(-6, 6), r(.2, 5), r(-5, 4)]), { couleur: '#ffcf7a', taille: .08, monte: .7 }));
  allege(G, /cire|gemme|lisse|metal/, /lumineux|gemme/); E.scene.add(G);
  const o = new THREE.Object3D(); let image = 0;
  return { groupe: G,
    teindre(C) { const q = C.map(x => coul(x).clone()); M.equipeA.color.copy(q[0]); M.equipeB.color.copy(q[1]); M.feuA.color.copy(q[0]).multiplyScalar(1.7); M.feuB.color.copy(q[1]).multiplyScalar(1.7);
      const blanc = coul('#fff2dc'); places.forEach((p, i) => { c.copy(q[p.s < 0 ? 0 : 1]); const f = p.c; if (f > .82) c.lerp(blanc, .75); else c.lerp(blanc, f * .28).multiplyScalar(.78 + .4 * p.t); foule[0].setColorAt(i, c); }); agitent.forEach((p, i) => fanions.setColorAt(i, q[p.s < 0 ? 0 : 1])); for (const m of [...foule, fanions]) if (m.instanceColor) m.instanceColor.needsUpdate = true; },
    /** ferveur : [camp gauche, camp droit], 0 calme … 1 en fête */
    maj(t, dt, ferveur) {
      image += 1; if (E.calme ? image === 1 : !leger || image % 2) { /* allégé : une image sur deux ; animations réduites : la foule se tient tranquille */
        places.forEach((p, i) => { const f = ferveur[p.s < 0 ? 0 : 1], h = Math.abs(Math.sin(t * (2.6 + 3.4 * f) * p.v + p.p)); o.position.set(p.x, p.y + h * (.03 + .3 * f), p.z); o.rotation.set(0, p.a, .07 * Math.sin(t * 1.7 * p.v + p.p) * (1 + f)); o.scale.set(p.e, p.e * (1 + .05 * h * f), p.e); o.updateMatrix(); for (const m of foule) m.setMatrixAt(i, o.matrix); }); for (const m of foule) m.instanceMatrix.needsUpdate = true;
        agitent.forEach((p, i) => { const f = ferveur[p.s < 0 ? 0 : 1]; o.position.set(p.x + Math.cos(p.a) * .24, p.y + .5 + .2 * f, p.z - Math.sin(p.a) * .24); o.rotation.set(0, p.a, Math.sin(t * (2.4 + 4 * f) + p.p) * (.25 + .35 * f)); o.scale.setScalar(1); o.updateMatrix(); fanions.setMatrixAt(i, o.matrix); }); fanions.instanceMatrix.needsUpdate = true; }
      iles.forEach(([i, y], j) => { i.maj?.(t, dt); i.groupe.position.y = y + .2 * Math.sin(t * .4 + j * 2); });
    } };
}
