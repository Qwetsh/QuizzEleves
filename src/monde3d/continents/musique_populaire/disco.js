/* LA PISTE DISCO, sous l'arceau du casque géant : carreaux lumineux qui changent de couleur en mesure, boule à facettes qui tourne.
   Au milieu, costume blanc trois pièces sur chemise noire, pattes d'éléphant, un bras pointé vers le ciel et la hanche de côté ; autour, deux danseurs des années 70.
   Repère : milieu de la piste (celui du casque), le joueur est en +z. */
import { THREE, Kit, M, TOUT, mat, coul, geo, mobile, perche, hach, PI, TAU, sin, cos, abs, max } from './communs.js';
import { musicien } from './corps.js';
import { tous } from './rock.js';
const NC = 5, C = .39, YB = 1.86;
export function piste(k) { k.boite('lisse', '#16121f', NC * C + .1, .05, NC * C + .1, 0, .07, 0); perche(k, '#d9dde8', [0, 2.06, 0], [0, YB + .2, 0], .012, .012, 'metal', 4); }
export function vie(k) {
  const g = new THREE.BoxGeometry(C * .9, .03, C * .9).toNonIndexed(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  const o = new THREE.InstancedMesh(g, mat('lumineux'), NC * NC), m = new THREE.Matrix4(), c = new THREE.Color(), P = ['#ff3ea5', '#ffd23a', '#35d6e0', '#ff7a2e', '#9a5aff', '#fff1d8'].map(q => coul(q).multiplyScalar(1.35)), sombre = coul('#3a2458');
  for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) o.setMatrixAt(i * NC + j, m.makeTranslation((i - (NC - 1) / 2) * C, .125, (j - (NC - 1) / 2) * C).premultiply(k.M.at(-1))); o.frustumCulled = false; o.userData.vif = true; o.name = 'carreaux';
  /* la boule : facettes d'argent, éclats blancs */
  const b = mobile(k, 0, YB, 0, q => { q.varie = .22; q.add('metal', new THREE.IcosahedronGeometry(.24, 1), '#e6ebf5'); q.varie = 0; for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 1 - (i + .5) / 7; q.boule('lumineux', '#ffffff', .028, cos(a) * Math.sqrt(1 - y * y) * .24, y * .24, sin(a) * Math.sqrt(1 - y * y) * .24, { n: 4 }); } }, { vif: true });
  const S = 1.22, L = [
    musicien(k, 0, .14, .1, 0, { s: S * 1.08, peau: 0, coiffe: 'banane', teinte: '#2a1c18', haut: '#fbf7ee', bas: '#fbf7ee', chauss: '#17131f', manches: true, pattes: true, cou: [.035, .575, .0], bassin: [-.03, .335, 0], pd: [-.16, .03, .03], pg: [.1, .03, -.02], genoux: [0, 0, 1], md: [-.24, .84, .03], mg: [.2, .3, .1], cg: [1, -.2, -.4],
      tient: q => { q.add('lisse', geo([-.05, .56, .088, 0, .4, .1, .05, .56, .088]), '#17131f'); for (const v of [-1, 1]) q.boite('lisse', '#17131f', .05, .02, .03, v * .05, .565, .07, 0, 0, v * .5); } }, { danse: .1, vit: 4.2, saut: .012, battre: { d: [2.1, .55] } }),
    musicien(k, -.68, .14, -.42, .5, { s: S, peau: 3, coiffe: 'afro', chev: 3, haut: '#ff7a2e', bas: '#ff7a2e', chauss: '#fbf7ee', pattes: true, col: '#ffd23a', md: [-.22, .7, .08], mg: [.22, .42, .1], pd: [-.1, .03, 0], pg: [.1, .03, .04] }, { danse: .2, vit: 4.2, ph: 1, saut: .02 }),
    musicien(k, .7, .14, -.3, -.5, { s: S, peau: 1, coiffe: 'long', teinte: '#f0d060', haut: '#35d6e0', robe: '#35d6e0', chauss: '#fbf7ee', md: [-.2, .44, .1], mg: [.22, .74, .06] }, { danse: .2, vit: 4.2, ph: 2.4, saut: .02 })];
  const G = tous(L); G.add(o, b);
  const maj = t => { const n = Math.floor(t * 2.1); for (let i = 0; i < NC; i++) for (let j = 0; j < NC; j++) { const h = hach(i * 7 + j * 13, n), f = hach(i + 3, j * 5 + n * 2) > .28 ? 1 : .12; o.setColorAt(i * NC + j, c.copy(sombre).lerp(P[Math.floor(h * 6) % 6], f)); } o.instanceColor.needsUpdate = true; b.rotation.y = t * .7; }; maj(0);
  return { groupe: G, maj(t) { maj(t); for (const q of L) q.maj(t); } };
}
