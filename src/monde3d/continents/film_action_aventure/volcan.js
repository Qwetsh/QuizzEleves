/* LE VOLCAN CREUX DU MÉCHANT, pièce maîtresse : son cratère est un faux lac dont les deux moitiés glissent pour laisser monter la fusée blanche. Le flanc avant est ouvert comme un décor en coupe :
   on voit la rampe de lancement, la passerelle et ses hommes en combinaison orange, le chef chauve au chat blanc devant ses écrans, et les ninjas qui descendent le long des cordes. L'agent en smoking guette sur la crête.
   Repère : le centre du volcan, l'ouverture vers +z. */
import { THREE, PI, TAU, sin, cos, bx, barre, perle, lum, acteur, equipier, phase, lisse, allege, feuillage, smoking, fumee, ENCRE, BLANC, GRISF, ORANGE, JAUNE, ROUGE } from './communs.js';
const A = .8, ROC2 = '#4a3c3e', COUPE = '#b09a86', BAS = [[4.7, -.35], [4.45, 0], [4.0, .35], [3.5, .8], [3.05, 1.4], [2.75, 2.0], [2.55, 2.7], [2.44, 3.3]], HAUT = [[2.44, 3.3], [2.3, 3.7], [2.1, 4.3], [1.95, 4.9], [1.88, 5.3], [1.8, 5.5], [1.66, 5.57], [1.5, 5.45], [1.48, 5.1], [1.6, 4.4], [1.82, 3.7], [1.98, 3.3]], DEDANS = [[1.98, 3.3], [2.2, 2.8], [2.6, 2.05], [3.0, 1.25], [3.32, .55], [3.48, .12]];
const MOUSSE = new THREE.Color('#3f7a2a'), ROCHE = new THREE.Color('#4a4244'), SOMBRE = new THREE.Color('#2e2a2e'), BRULE = new THREE.Color('#6a3e34'), t = new THREE.Color();
/* Profil tourné ; nerfs : ravines et nervures sur le flanc (jamais au bord de l'ouverture), puis mousse en bas, roche sombre en haut, crête brûlée */
function tour(k, c, P, a0 = 0, l = TAU, nerfs = false) {
  const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), allege() ? 40 : 72, a0, l); if (!nerfs) return k.add('roche', g, c);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), m = Math.max(lisse(A, A + .45, Math.abs(a)), lisse(3.3, 3.9, y)) * lisse(5.5, 4.7, y), d = 1 + m * (.08 * sin(a * 9 + y * 1.3) + .05 * sin(a * 19 - y * 2.1) + .035 * sin(a * 4 + 1.7)); p.setXYZ(i, x * d, y, z * d); } g.computeVertexNormals(); k.add('roche', g, '#ffffff');
  const C = k.lots.roche?.c; if (!C) return; const q = g.toNonIndexed().attributes.position, o = C.length - q.count * 3; for (let i = 0; i < q.count; i++) { const y = q.getY(i), a = Math.atan2(q.getX(i), q.getZ(i)), v = .5 + .5 * sin(a * 5 + y * 1.1) * sin(a * 3 - y * 1.7); t.copy(MOUSSE).lerp(ROCHE, lisse(.6, 1.6 + 2.2 * v, y)).lerp(SOMBRE, lisse(2.6, 4.7, y)).lerp(BRULE, lisse(4.95, 5.5, y) * .75); C[o + i * 3] *= t.r; C[o + i * 3 + 1] *= t.g; C[o + i * 3 + 2] *= t.b; }
}
const yDe = r => { for (let i = 1; i < BAS.length; i++) if (BAS[i][0] <= r) { const [a, b] = BAS[i - 1], [c, d] = BAS[i]; return b + (d - b) * (a - r) / (a - c); } return 3.3; };
/* Fusée blanche à bandes rouges, base à y = 0 */
function fusee(q) { q.cyl('metal', '#4a4a56', .2, .3, .28, 14, 0, -.2, 0); q.cyl('lisse', BLANC, .34, .34, 2.0, 18, 0, .08, 0); for (const y of [.5, 1.4]) q.cyl('lisse', ROUGE, .345, .345, .12, 18, 0, y, 0); q.tour('lisse', ROUGE, [[.34, 0], [.3, .3], [.2, .55], [.08, .72], [0, .78]], 18, 0, 2.08, 0); for (let i = 0; i < 4; i++) { q.pousse(0, 0, 0, i * PI / 2 + PI / 4); q.plaque('lisse', ROUGE, [[.3, .05], [.62, -.18], [.62, .1], [.3, .8]], .05, 0, 0, 0, { ry: PI / 2 }); q.tire(); } for (const a of [0, 2.1, 4.2]) perle(q, 'lisse', '#3a8fd0', .07, sin(a) * .33, 1.75, cos(a) * .33, { sz: .5 }); }
export function volcan(k, T) {
  const n = T.ici(k);
  /* le cône : en bas, ouvert sur l'avant ; en haut, l'anneau du cratère entier ; les deux tranches de la coupe en roche claire */
  tour(k, 0, BAS, A, TAU - 2 * A, true); tour(k, ROC2, DEDANS, A, TAU - 2 * A); tour(k, 0, HAUT, 0, TAU, true); tour(k, ROC2, [[1.98, 3.3], [2.44, 3.3]], -A, 2 * A);
  for (const f of [A, TAU - A]) k.plaque('roche', COUPE, [...BAS, ...DEDANS], .05, 0, 0, 0, { ry: f - PI / 2 });
  /* coulées figées et touffes vertes sur les flancs */
  for (let i = 0; i < 14; i++) { const a = A + .3 + i * (TAU - 2 * A - .6) / 13, r = 4.15 - (i % 3) * .55; k.roc('roche', i % 2 ? '#5a4a46' : '#76665a', .42 - (i % 3) * .08, sin(a) * r, yDe(r) + .05, cos(a) * r, i, { sy: .6 }); }
  for (let i = 0; i < 30; i++) { const a = A + .2 + i * (TAU - 2 * A - .4) / 29 + .1 * sin(i * 3), r = 4.4 - 1.5 * ((i * 7) % 4) / 3; feuillage(k, i % 3 ? '#4f8a34' : '#6a9a3a', .32 + .1 * (i % 2), sin(a) * r, yDe(r) + .05, cos(a) * r, i, { leger: true }); }
  /* le sol du repaire : dalle d'acier, cercle de danger jaune et noir, rampe de lancement */
  k.cyl('metal', '#8a909c', 3.4, 3.4, .06, 40, 0, .1, 0); for (let i = 0; i < 24; i++) { k.pousse(0, .16, 0, i * TAU / 24); bx(k, 'lisse', i % 2 ? JAUNE : ENCRE, .32, .015, .16, 0, 0, 1.25); k.tire(); }
  k.cyl('metal', GRISF, .95, 1.05, .25, 24, 0, .14, 0); k.cyl('lisse', '#3a3a44', .5, .5, .03, 18, 0, .39, 0);
  /* tour de lancement rouge en treillis, derrière la fusée */
  k.dans(0, .14, -.95, 0, 1, () => { for (const [a, b] of [[-.22, -.2], [.22, -.2], [-.22, .2], [.22, .2]]) barre(k, 'metal', ROUGE, [a, 0, b], [a, 3.6, b], .06); for (let j = 0; j < 9; j++) { const y = .4 * j; barre(k, 'metal', ROUGE, [-.22, y, .2], [.22, y + .4, .2], .03); barre(k, 'metal', ROUGE, [-.22, y, -.2], [.22, y + .4, -.2], .03); barre(k, 'metal', ROUGE, [.22, y, -.2], [.22, y + .4, .2], .03); barre(k, 'metal', ROUGE, [-.22, y, .2], [-.22, y + .4, -.2], .03); } for (const y of [1.3, 2.4]) barre(k, 'metal', ROUGE, [0, y, .2], [0, y, .62], .07); });
  /* passerelle circulaire à mi-hauteur, garde-corps jaunes, escalier ; console et écrans au fond */
  const P = 2.25, Y = 1.72; for (let i = 0; i <= 30; i++) { const a = A + .15 + i * (TAU - 2 * A - .3) / 30, b = A + .15 + (i + 1) * (TAU - 2 * A - .3) / 30, m = (a + b) / 2; if (i < 30) { k.pousse(sin(m) * (P + .25), Y, cos(m) * (P + .25), m); bx(k, 'metal', '#6a707c', (b - a) * (P + .25) + .02, .06, .5, 0, 0, 0); k.tire(); barre(k, 'lisse', JAUNE, [sin(a) * P, Y + .36, cos(a) * P], [sin(b) * P, Y + .36, cos(b) * P], .03); } barre(k, 'lisse', JAUNE, [sin(a) * P, Y, cos(a) * P], [sin(a) * P, Y + .38, cos(a) * P], .025); if (i % 5 === 0) barre(k, 'metal', GRISF, [sin(a) * P, .14, cos(a) * P], [sin(a) * P, Y, cos(a) * P], .06); }
  for (let i = 0; i < 9; i++) { const a = A + .35 + i * .055, r = P + .25; bx(k, 'metal', '#6a707c', .4, .05, .16, sin(a) * r, .14 + i * Y / 9, cos(a) * r, a + PI / 2); }
  k.dans(0, .14, -2.3, 0, 1, () => { k.boite('metal', '#4a5060', 2.2, .5, .4, 0, 0, 0); for (let i = 0; i < 12; i++) lum(k, 1.8, q => bx(q, 'lumineux', ['#ff4a3a', '#5aff7a', '#ffd24a'][i % 3], .07, .05, .02, -.9 + (i % 6) * .36, .3 + (i >> 1 & 1) * .1, .21)); k.boite('metal', '#3a404c', 1.8, .9, .1, 0, .75, -.15, 0, -.12); lum(k, 1.3, q => { bx(q, 'lumineux', '#2a6ad8', 1.6, .72, .02, 0, .84, -.08, 0, -.12); for (const [x, y, s] of [[-.4, 1.25, .2], [.15, 1.1, .26], [.5, 1.3, .14]]) q.boule('lumineux', '#5aff9a', s, x, y, -.06, { sy: .6, sz: .1, n: 8 }); }); });
  /* le chef chauve, costume gris à col droit, son chat blanc sur les bras, sur une estrade devant les écrans */
  k.dans(.95, .14, -1.95, -.35, 1, () => { k.cyl('metal', '#3a404c', .45, .5, .3, 16, 0, 0, 0); k.cyl('lisse', '#2a2a30', .2, .2, .45, 10, -.25, .3, -.18); equipier(k, 0, .3, 0, 0, { haut: '#55575f', bas: '#55575f', coupe: 'aucun', p: 2, pieds: ENCRE, g: [[.2, .52, .12], [.06, .55, .22]], d: [[.2, .52, .12], [.06, .58, .2]], plus: (q, a) => { bx(q, 'lisse', '#b06050', .012, .1, .01, -.05, a.T - .06, .124); q.boule('lisse', BLANC, .11, 0, .6, .2, { sx: 1.4, n: 10 }); perle(q, 'lisse', BLANC, .07, .1, .69, .22); for (const v of [-1, 1]) q.cone('lisse', BLANC, .025, .05, 4, .1 + v * .035, .73, .22); q.boule('lisse', BLANC, .04, -.14, .58, .2, { sx: 2.2 }); } }); });
  /* hommes de main en combinaison orange et casque */
  const homme = (x, z, ry, o = {}) => equipier(k, x, .14, z, ry, { haut: ORANGE, bas: ORANGE, ch: 3, p: (x * 7 | 0) & 5, pieds: ENCRE, coiffe: 'casquette', cc: '#e8e4dc', ...o });
  homme(-.6, -2.35, PI, { g: 'devant', d: 'devant' }); homme(1.2, .9, .4, { d: 'montre' }); homme(-1.1, .55, -.6, { g: 'hanche', d: 'hanche' });
  const M = [0, 1, 2, 3].map(i => acteur(T, n, { y: Y + .03 }, { haut: ORANGE, bas: ORANGE, ch: 3, p: i, pieds: ENCRE, coiffe: 'casquette', cc: '#e8e4dc', g: i % 2 ? 'devant' : 'bas', d: 'bas' }).corps);
  /* la fusée, le feu de ses tuyères, les deux moitiés du faux lac */
  const F = T.piece(n, fusee, { y: .4 }), flamme = T.piece(F, q => { lum(q, 2.4, () => q.cone('lumineux', '#ffe27a', .26, 1.1, 12, 0, -1.3, 0, { rx: PI })); lum(q, 1.6, () => q.cone('lumineux', '#ff7a1e', .36, 1.7, 12, 0, -1.75, 0, { rx: PI })); }, { y: -.15 });
  const lac = [-1, 1].map(v => T.piece(n, q => { const D = Array.from({ length: 17 }, (_, i) => { const a = i / 16 * PI; return [v * sin(a) * 1.58, cos(a) * 1.58]; }); q.plaque('lisse', '#2f86c8', D, .08, 0, 0, 0, { rx: -PI / 2 }); for (const r of [.5, 1.0]) q.tore('lisse', '#7cc8f0', r, .02, 0, .045, 0, { rx: PI / 2, arc: PI, rz: v > 0 ? -PI / 2 : PI / 2 }); perle(q, 'lisse', '#f4f1ea', .06, v * .9, .08, .3, { sy: .5 }); }, { y: 5.34 }));
  /* ninjas qui descendent par trois cordes depuis le linteau de l'ouverture */
  const C = [[-.9, 2.0], [0, 2.1], [.9, 2.0]]; for (const [x, z] of C) barre(k, 'lisse', '#e8dcc0', [x, 3.28, z], [x, .2, z + .15], .018, 4);
  const N = C.map(([x, z], i) => [acteur(T, n, { x, z }, { haut: '#1a1a22', bas: '#1a1a22', peau: '#1a1a22', chev: '#1a1a22', coupe: 'court', pieds: ENCRE, g: 'leve', d: [[.2, .78, .06], [.12, .9, .08]], plus: (q, a) => bx(q, 'lisse', '#e8c8a0', .12, .03, .02, 0, a.T + .015, .12) }).corps, x, z, i]);
  /* l'agent en smoking sur la crête, pistolet levé */
  k.dans(sin(.35) * 1.78, 5.5, cos(.35) * 1.78, .35, 1, () => equipier(k, 0, 0, 0, 0, smoking({ d: [[.18, .62, .1], [.12, .82, .2]], arme: true })));
  fumee(n, .6, .5, .5, { couleur: '#f0ece8', taille: .8, monte: 1.2, n: 6, opacite: .22 });
  T.anime(t => {
    const u = phase(t, 26), ouvre = lisse(.08, .18, u) * (1 - lisse(.86, .95, u)), monte = u < .22 ? 0 : u < .52 ? ((u - .22) / .3) ** 1.6 : u < .58 ? 1 : u < .84 ? 1 - lisse(.58, .84, u) : 0;
    lac.forEach((o, i) => { const v = i ? 1 : -1; o.position.set(v * 1.75 * ouvre, 5.34 + .2 * Math.min(1, ouvre * 3), 0); }); F.position.y = .4 + 6.4 * monte; F.rotation.y = t * .3; const f = u > .2 && u < .86; flamme.scale.set(1, f ? (u < .56 ? 1 : .45) * (.85 + .15 * sin(t * 31)) : .001, 1);
    M.forEach((o, i) => { const a = A + .4 + ((t * .045 + i * .25) % 1) * (TAU - 2 * A - .8), w = i % 2 ? 1 : -1, b = w > 0 ? a : TAU - a; o.position.set(sin(b) * (P + .25), Y + .03, cos(b) * (P + .25)); o.rotation.y = b + w * PI / 2; });
    N.forEach(([o, x, z, i]) => { const v = phase(t, 6, i * .31), y = v < .7 ? 2.55 - 2.4 * lisse(0, .7, v) : .15; o.position.set(x, y, z + .15 * (1 - y / 2.6)); o.scale.setScalar(v > .9 ? .001 : 1); });
  });
}
