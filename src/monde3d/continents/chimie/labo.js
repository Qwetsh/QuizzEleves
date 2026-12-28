/* LE LABORATOIRE ET SON GRAND MONTAGE DE DISTILLATION (monument phare).
   Une solution bleue bout dans le ballon ; la vapeur monte dans la colonne, passe la tête (thermomètre à hauteur du départ), se condense dans le réfrigérant incliné et tombe, incolore, dans l'erlenmeyer.
   L'eau froide entre dans le manchon par le bas (tuyau bleu) et ressort par le haut (tuyau rouge). */
import { fumee } from '../../socle/index.js';
import { THREE, C, Kit, PI, sin, cos, hypot, atan2, corps, fenetre, porte, toit, cheminee, balustrade, escalier, barre, tore, anneau, perso, roc, caisse, tuyau } from './communs.js';
import { PROFIL, piece, erlen, ballon, eprouvette, statif, bec, flamme, bouchon, goutte, flacon } from './verrerie.js';
import { L } from './plan.js';
import { respire } from '../../socle/respire.js';
const [LX, LZ] = L.labo, H = 1.2, T = 2.85; // H : hauteur du perron ; T : terrasse du toit au-dessus du perron
/* Tronc de pyramide à base rectangulaire (brisis d'ardoise) */
function brisis(k, m, c, l0, p0, y0, l1, p1, y1, x = 0, z = 0) { const A = [[-l0 / 2, y0, p0 / 2], [l0 / 2, y0, p0 / 2], [l0 / 2, y0, -p0 / 2], [-l0 / 2, y0, -p0 / 2]], B = [[-l1 / 2, y1, p1 / 2], [l1 / 2, y1, p1 / 2], [l1 / 2, y1, -p1 / 2], [-l1 / 2, y1, -p1 / 2]], P = []; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(...A[i], ...A[j], ...B[j], ...A[i], ...B[j], ...B[i]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); k.add(m, g, c, { x, z }); }
export async function laboratoire(k, sol) {
  await respire(); k.dans(LX, 0, LZ, 0, 1, () => {
    /* perron de pierre */
    k.boite('pierre', C.pierreF, 12.2, H + .7, 5.2, 0, -.7, 0); k.boite('platre', C.creme2, 12.5, .12, 5.5, 0, H - .1, 0); k.boite('platre', C.creme, 11.9, .05, 4.9, 0, H, 0);
    for (let i = 0; i < 7; i++) if (i !== 2) k.boite('pierre', C.pierre, .42, H + .5, .3, -5.7 + i * 1.9, -.5, 2.65);
    balustrade(k, [-6.05, H + .02, 2.55], [-3.65, H + .02, 2.55]); balustrade(k, [-1.55, H + .02, 2.55], [6.05, H + .02, 2.55]); balustrade(k, [-6.05, H + .02, 2.55], [-6.05, H + .02, -2.5]); balustrade(k, [6.05, H + .02, 2.55], [6.05, H + .02, -2.5]);
    escalier(k, -2.6, 0, 2.62, 1.9, H, 5, .27);
    k.pousse(0, H, 0);
    /* corps principal, brisis d'ardoise, terrasse */
    corps(k, 6.4, 2.25, 4, { x: -1.2, z: -.2 }); brisis(k, 'ardoise', C.ardoise, 6.75, 4.35, 2.24, 5.7, 3.3, T, -1.2, -.2); k.boite('platre', C.blanc, 5.86, .1, 3.46, -1.2, T - .06, -.2); k.boite('lisse', C.carreau, 5.6, .03, 3.2, -1.2, T + .03, -.2);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) k.boite('lisse', '#c3cfdc', .68, .012, .62, -1.2 - 2.43 + i * .695, T + .055, -.2 - 1.27 + j * .635);
    for (const [a, b] of [[[-4.05, -1.85], [1.65, -1.85]], [[-4.05, 1.45], [-3.6, 1.45]], [[-1.35, 1.45], [1.65, 1.45]], [[-4.05, -1.85], [-4.05, 1.45]], [[1.65, -1.85], [1.65, 1.45]]]) { const n = Math.max(1, Math.round(hypot(b[0] - a[0], b[1] - a[1]) / .7)); for (const y of [.2, .38]) barre(k, 'metal', C.cuivre, [a[0], T + y, a[1]], [b[0], T + y, b[1]], .04, 6); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; barre(k, 'metal', C.cuivre, [x, T, z], [x, T + .4, z], .045, 6); k.boule('metal', C.cuivreC, .045, x, T + .42, z, { n: 7 }); } }
    /* avant-corps, porte, fenêtres */
    corps(k, 2.1, 1.75, 1, { x: -2.6, z: 1.9, corniche: false }); toit(k, 2.5, 1.35, 1.35, -2.6, 1.7, 1.95); porte(k, -2.6, .02, 2.42, .8, 1.3); k.cyl('lumineux', C.lueur, .2, .2, .04, 16, -2.6, 2.22, 2.62, { rx: PI / 2 }); tore(k, 'platre', C.blanc, .24, .05, -2.6, 2.22, 2.62, { n: 18 });
    for (const x of [-4.02, -.75, .35, 1.45]) fenetre(k, x, .62, 1.8, .52, 1.12, { croix: 2 }); for (const x of [-.2, .95]) { k.pousse(x, 2.28, 1.72); corps(k, .62, .52, .6, { base: .02, chaines: false, corniche: false }); toit(k, .84, .38, .78, 0, .5, .02); fenetre(k, 0, .1, .3, .3, .38, { arc: false }); k.tire(); }
    for (const z of [-1.2, .1]) { k.pousse(-4.4, .62, z, -PI / 2); fenetre(k, 0, 0, 0, .5, 1.1); k.tire(); }
    /* tour d'escalier et son cône d'ardoise */
    k.pousse(-4.75, 0, .55); k.cyl('platre', C.creme, .88, .92, 3.7, 24); k.cyl('pierre', C.pierreF, 1, 1.04, .42, 24, 0, -.1); for (const y of [.42, 2.05, 3.5]) anneau(k, 'platre', y > 3 ? C.blanc : C.creme2, .92, .06, y, { n: 28 }); k.cone('ardoise', C.ardoise, 1.2, 2.15, 28, 0, 3.62, 0); k.cyl('platre', C.blanc, 1.16, 1.0, .12, 28, 0, 3.54, 0); k.cone('metal', C.cuivre, .16, .5, 10, 0, 5.5, 0); k.boule('metal', C.cuivreC, .11, 0, 6.02, 0);
    for (const [a, y] of [[.1, .8], [.75, 1.5], [.1, 2.35], [-.75, 2.8], [.85, 2.75]]) { k.pousse(sin(a) * .87, y, cos(a) * .87, a); fenetre(k, 0, 0, 0, .3, .62, { croix: 1 }); k.tire(); } k.tire();
    /* aile droite : terrasse de l'erlenmeyer */
    corps(k, 3.1, 1.75, 3, { x: 3.55, z: 0 }); k.boite('lisse', C.carreau, 2.9, .04, 2.8, 3.55, 1.78, 0); balustrade(k, [2.15, 1.8, 1.42], [5.02, 1.8, 1.42], .36); balustrade(k, [5.02, 1.8, 1.42], [5.02, 1.8, -1.42], .36); for (const x of [2.75, 3.6, 4.45]) fenetre(k, x, .5, 1.5, .48, .95); k.pousse(5.1, .5, .1, PI / 2); fenetre(k, 0, 0, 0, .48, .95); k.tire();
    /* perron vivant : grosses pièces de verre, bacs, caisses */
    tore(k, 'metal', C.cuivre, .3, .04, -5.45, .42, 1.95, { rx: PI / 2 }); for (let i = 0; i < 3; i++) barre(k, 'metal', C.cuivre, [-5.45 + cos(i * 2.1) * .3, .42, 1.95 + sin(i * 2.1) * .3], [-5.45 + cos(i * 2.1) * .42, 0, 1.95 + sin(i * 2.1) * .42], .05, 6); ballon(k, -5.45, .3, 1.95, .6, { c: '#8a2fe0', niveau: .6, hc: .5, bouchon: true });
    erlen(k, 2.0, 0, 2.12, .4, 1.15, { c: C.orange, niveau: .5, grad: -.1 }); eprouvette(k, 1.25, 0, 2.2, .17, 1.2, { c: C.vert, niveau: .68 }); erlen(k, 5.35, 0, 1.75, .48, 1.25, { c: C.vert, niveau: .45, grad: -.1 }); caisse(k, 3.7, 0, 2.05, .5, .3, .36, .2); for (const [x, c] of [[3.56, C.turquoise], [3.82, C.violet]]) flacon(k, x, .28, 2.05, .1, .36, { c });
    perso(k, .3, 0, 2.15, .2, { peau: '#8a5a3c', cheveux: '#1f1a22', long: true, bras: [.4, 1.3], tient: q => erlen(q, 0, -.02, 0, .1, .26, { c: C.vert, n: 12, levre: .01 }) });
    k.tire();
  });
}
/* --- Montage de verre : toutes les cotes dans le repère du laboratoire, perron compris --- */
const Y = H + T + .07, F = [-1.75, Y + 2.44, -.15], R = 1.46, col = .38, hautCol = F[1] + R + .42, TETE = hautCol + 1.52, DEP = TETE + .42, S = [F[0] + .28, DEP - .02], E = [2.62, H + 1.78 + 3.12], ER = [3.3, H + 1.82, F[2]];
export const FLACONS = { F, R };
export function montage(k, G, sol) {
  const bouge = [], z = F[2]; k.pousse(LX, 0, LZ); const g = new THREE.Group(); g.position.set(LX, 0, LZ); G.add(g);
  /* trépied, toile métallique, bec */
  for (let i = 0; i < 3; i++) { const a = i * TAU3 + .5; barre(k, 'metal', C.fer, [F[0] + cos(a) * .72, Y + 1.02, z + sin(a) * .72], [F[0] + cos(a) * .92, Y - .02, z + sin(a) * .92], .08, 8); } anneau(k, 'metal', C.fer, .74, .05, Y + 1.03, { x: F[0], z, n: 28 }); k.cyl('metal', C.acier, .7, .7, .03, 24, F[0], Y + 1.02, z);
  const yf = bec(k, F[0], Y, z, .85); bouge.push(flamme(Kit, g, F[0], yf, z, { h: .5, r: .17 }));
  tuyau(k, 'lisse', '#d98b3a', [[F[0] - .3, Y + .14, z], [F[0] - .8, Y + .07, z + .3], [F[0] - 1.4, Y + .05, z + .9], [F[0] - 2.0, Y + .05, z + .5]], .045, 20);
  /* ballon et colonne : la solution bleue bout */
  piece(k, PROFIL.ballon(R, col, .42), { x: F[0], y: F[1], z, c: '#006fae', haut: .24, bulles: true, n: 44, levre: .05 });
  { const P = [[col * .62, -.35], [col * .74, -.12], [col * 1.0, .02], [col * 1.12, .1]]; for (let i = 0; i <= 24; i++) P.push([col * (1.12 + .13 * cos(i / 24 * TAU * 5)), .16 + 1.12 * i / 24]); P.push([col * .95, 1.36], [col * .72, 1.5], [col * .72, 1.62]); k.pousse(F[0], hautCol, z); k.tour('vitre', '#d2f3ff', P, 28); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const a = j * TAU3 + i * 1.05, y = .28 + i * .224; barre(k, 'vitre', '#eafcff', [cos(a) * col * 1.02, y + .06, sin(a) * col * 1.02], [cos(a) * .05, y - .05, sin(a) * .05], .07, 6); } anneau(k, 'metal', C.laiton, col * 1.06, .045, .02, { n: 22 }); k.tire(); }
  /* tête de colonne, bouchon, thermomètre : son réservoir est à la hauteur du départ de vapeur */
  k.pousse(F[0], TETE, z); k.tour('vitre', C.verre, [[.24, -.02], [.27, .06], [.27, .82]], 22); anneau(k, 'metal', C.laiton, .28, .04, .02, { n: 20 }); anneau(k, 'vitre', '#f4fdff', .27, .03, .82); bouchon(k, .26, 0, .84, 0, '#c4553c', .24); k.cyl('vitre', '#f2fbff', .055, .055, .95, 10, 0, .5, 0); k.cyl('lisse', '#e23b2e', .024, .024, .72, 8, 0, .42, 0); k.boule('lisse', '#e23b2e', .07, 0, .42, 0, { n: 12, sy: 1.4 }); k.boule('vitre', '#f2fbff', .06, 0, 1.45, 0, { n: 10 }); for (let i = 0; i < 6; i++) k.boite('lisse', C.encre, .05, .01, .01, .01, .98 + i * .075, .056); k.tire();
  /* réfrigérant droit incliné */
  const dx = E[0] - S[0], dy = E[1] - S[1], l = hypot(dx, dy), a = atan2(dx, -dy), pt = (t, e = 0) => [S[0] + dx * t - dy / l * e, S[1] + dy * t + dx / l * e, z];
  barre(k, 'vitre', '#eefcff', [F[0] + .2, DEP + .02, z], pt(.02), .26, 14); k.boule('vitre', '#eefcff', .13, ...pt(.01), { n: 12 }); barre(k, 'vitre', '#ffffff', pt(0), pt(1), .24, 14); barre(k, 'lisse', '#e9f6fa', pt(.135), pt(.865), .15, 12); /* tube intérieur, vu à travers l'eau */
  k.pousse(S[0], S[1], z, 0, 1, 0, a); { const m = t => t * l; k.tour('vitre', '#5fcdfa', [[.13, m(.13)], [.2, m(.14)], [.4, m(.175)], [.43, m(.2)], [.43, m(.8)], [.4, m(.825)], [.2, m(.86)], [.13, m(.87)]].map(([r, y]) => [r, -y]).reverse(), 24); for (const t of [.135, .865]) k.cyl('lisse', C.liege, .2, .2, .12, 14, 0, -m(t) - .06, 0); for (const t of [.2, .8]) anneau(k, 'metal', C.laiton, .435, .035, -m(t), { n: 22 }); } k.tire();
  /* tubulures : l'eau froide entre en bas (bleu), sort tiédie en haut (rouge) */
  const bas = pt(.77, -.4), bas2 = pt(.77, -.7), ht = pt(.23, .4), ht2 = pt(.23, .7); barre(k, 'vitre', '#eefcff', bas, bas2, .15, 10); barre(k, 'vitre', '#eefcff', ht, ht2, .15, 10);
  const YT = Y - .02; tuyau(k, 'lisse', '#2b6fe0', [bas2, [bas2[0] - .12, bas2[1] - .4, z + .12], [bas2[0] - .3, bas2[1] - 1.2, z + .45], [1.0, YT + .95, .75], [1.0, YT + .62, .9]], .07, 34, 8); tuyau(k, 'lisse', '#e2543c', [ht2, [ht2[0] + .16, ht2[1] + .3, z - .02], [ht2[0] + .62, ht2[1] + .1, z - .25], [ht2[0] + .95, ht2[1] - 1.4, z - .8], [.35, YT + 1.6, -1.25], [.3, YT + .5, -1.35]], .07, 44, 8);
  k.tour('metal', C.laiton, [[.12, 0], [.12, .06], [.05, .1], [.05, .55], [.08, .6], [.001, .66]], 12, 1.0, YT, .9); k.boite('metal', C.cuivre, .26, .05, .05, 1.0, YT + .46, .99); k.cyl('metal', C.cuivre, .3, .22, .4, 18, .3, YT, -1.35, { ouvert: true }); k.cyl('metal', C.cuivreF, .22, .22, .05, 16, .3, YT, -1.35); anneau(k, 'metal', C.cuivreC, .3, .03, YT + .4, { x: .3, z: -1.35, n: 20 });
  /* allonge coudée puis erlenmeyer */
  k.tube('vitre', '#eefcff', [pt(.97), pt(1.03), [E[0] + .42, E[1] - .3, z], [ER[0] - .04, E[1] - .62, z], [ER[0], E[1] - 1.12, z]], .12, 20, 12); anneau(k, 'metal', C.laiton, .14, .03, E[1] - .72, { x: ER[0] - .01, z, n: 16 });
  erlen(k, ...ER, 1.12, 2.35, { c: '#7fd6f2', haut: .82, n: 40, col: .38, grad: .25 }); k.cyl('bois', C.boisC, 1.16, 1.2, .07, 28, ER[0], ER[1] - .06, z);
  bouge.push(goutte(Kit, g, ER[0], E[1] - 1.2, ER[1] + .84, z, { r: .075, T: 1.9 }));
  /* deux statifs */
  statif(k, F[0] - 1.35, Y - .02, z - 1.0, TETE + .4 - Y, [{ y: hautCol - .22 - Y, x: 1.35, z: 1.0, r: col + .02 }, { y: hautCol + 1.38 - Y, x: 1.35, z: 1.0, r: .33 }], { l: 1.1, p: .6, e: .1 });
  { const p = pt(.5); statif(k, p[0], Y - .02, z - .95, p[1] + .35 - Y, [], { l: 1.1, p: .6, e: .1 }); k.boite('metal', C.laiton, .22, .22, .22, p[0], p[1] - .1, z - .95); barre(k, 'metal', C.acier, [p[0], p[1], z - .95], [p[0], p[1], z - .45], .08, 8); k.pousse(p[0], p[1], z, 0, 1, 0, a); tore(k, 'metal', C.laiton, .46, .05, 0, 0, 0, { rx: PI / 2, n: 24 }); k.tire(); }
  /* deux chimistes au travail */
  perso(k, -.35, Y - .02, .95, -.9, { cheveux: '#c98a3c', bras: [.3, 1.9], peau: '#f0c39a' }); perso(k, 4.55, H + 1.8, .85, -.7, { cheveux: '#2a2230', bras: [1.2, 1.2], peau: '#c48858', tient: q => q.boite('lisse', C.blanc, .2, .26, .02, -.12, -.02, .03, 0, -.6) });
  k.tire();
  /* perles d'eau dans le manchon : du bas vers le haut */
  const kp = new Kit(5); kp.varie = 0; kp.boule('lumineux', '#8fd4ff', .042, 0, 0, 0, { n: 8 }); const mod = kp.groupe({ ombre: false }).children[0], N = 12, perles = new THREE.InstancedMesh(mod.geometry, mod.material, N), M = new THREE.Matrix4(); perles.frustumCulled = false; perles.name = 'perles'; g.add(perles);
  bouge.push(t => { for (let i = 0; i < N; i++) { const q = (t * .09 + i / N) % 1, u = .77 - .54 * q, b = i * 2.4 + t * .8, p = pt(u, .3 * cos(b)), s = Math.min(1, 8 * q, 8 * (1 - q)); M.makeScale(s, s, s).setPosition(p[0], p[1], p[2] + .3 * sin(b)); perles.setMatrixAt(i, M); } perles.instanceMatrix.needsUpdate = true; });
  return t => { for (const f of bouge) f(t); };
}
const TAU = PI * 2, TAU3 = TAU / 3;
export async function fumeesLabo(k, G) { k.pousse(LX, H, LZ); await respire(); const a = cheminee(k, -3.5, 2.2, -1.75, 1.25), b = cheminee(k, 4.6, 1.7, -1.2, .95); k.tire(); await respire(); for (const p of [a, b]) fumee(G, LX + p[0], H + p[1], LZ + p[2], { couleur: '#e6e2f2', taille: .8, monte: 2.6, n: 9 }); }
export async function rochersLabo(k, sol) { await respire(); for (const [x, z, r, q, sy] of [[-8.3, -6.2, .8, 1, 1], [-8.35, -7.4, .95, 4, 1.1], [4.6, -6.4, .7, 2, .9], [4.9, -7.7, .9, 6, 1], [4.7, -9.2, .8, 3, .9], [-8.3, -10.2, .9, 7, 1]]) roc(k, C.pierreF, r, x, sol(x, z) + r * .25, z, q, { sy }); }
