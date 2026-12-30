/* LE BOURBIER DU FESTIVAL : trois jours de pluie, de paix et de musique. Un guitariste à genoux, bandeau rouge dans les cheveux, appelle des deux mains
   les flammes de sa guitare blanche posée devant lui ; autour, on glisse dans la boue et on danse, couvert de terre. Une colombe s'est posée sur un manche.
   Repère : milieu de la mare, le joueur est en +z. */
import { THREE, Kit, M, TOUT, une, geo, mobile, perche, extrude, adouci, mat, coul, PI, TAU, sin, cos, abs, max, lisse, mix } from './communs.js';
import { perso, musicien } from './corps.js';
import { guitare } from './instruments.js';
import { tous } from './rock.js';
const BOUE = '#6f4a32', BOUE2 = '#8a5f40';
export function boue(k) {
  k.add('terre', extrude('boue1', () => adouci([[-1.5, -.2], [-1.2, .75], [-.3, 1.0], [.8, .85], [1.5, .3], [1.35, -.6], [.4, -.95], [-.8, -.85]], 4), .06, .02), BOUE, { y: .02, rx: -PI / 2 }); k.add('lisse', extrude('boue2', () => adouci([[-.9, -.1], [-.6, .45], [.3, .5], [.9, .1], [.6, -.45], [-.3, -.5]], 4), .02), BOUE2, { y: .062, x: .1, z: .2, rx: -PI / 2 }); k.add('lisse', extrude('boue3', () => adouci([[-.3, -.1], [-.1, .2], [.3, .12], [.25, -.15]], 4), .02), '#a9805a', { y: .068, x: -.6, z: -.25, rx: -PI / 2 });
  /* petite estrade de planches, la guitare blanche couchée dessus */
  k.boite('planches', '#b8743e', 1.5, .12, .8, .05, .02, -.82, .05); k.pousse(-.12, .275, -.55, 0, 1, -1.0, -PI / 2); guitare(k, 'electrique', { L: .7, c: '#f6f1e4', plaque: '#fbf7ee', manche: M.erable }); k.tire();
  /* le panneau : une colombe blanche posée sur un manche de guitare */
  k.dans(-1.55, 0, -.75, .5, 1, () => { perche(k, M.boisF, [0, 0, 0], [0, .7, 0], .03, .03, 'bois', 5); k.boite('lisse', '#d8342c', .8, .95, .06, 0, .62, 0); k.boite('lisse', '#2e7fb8', .11, .8, .02, .12, .68, .04, 0, 0, -.5); k.boite('lisse', '#3ea05a', .2, .16, .02, -.18, .82, .04, 0, 0, -.5);
    k.add('lisse', extrude('colombe', () => adouci([[-.2, .02], [-.04, .1], [.08, .2], [.2, .22], [.27, .15], [.18, .12], [.15, .02], [.02, -.07], [-.22, -.1], [-.36, -.02]], 3), .03), '#fbf7ee', { x: .04, y: 1.2, z: .045 }); k.boite('lisse', '#ffc83a', .05, .02, .02, .34, 1.345, .045); });
}
export function vie(k) {
  const L = [], G = new THREE.Group();
  /* le guitariste à genoux, les mains qui attisent */
  L.push(musicien(k, .02, .14, -.98, .25, { s: 1.3, peau: 3, coiffe: 'bandeau', couvre: '#d8342c', teinte: '#17131f', haut: '#e8642a', bas: '#c8387a', manches: true, chauss: '#fbf7ee', bassin: [0, .2, 0], cou: [0, .44, .07], pd: [-.08, .04, -.22], pg: [.08, .04, -.22], genoux: [0, -.4, 1], pointe: [0, 0, -1], md: [-.13, .5, .3], mg: [.15, .56, .29], cd: [-1, -.4, .1], cg: [1, -.4, .1],
    tient: q => { for (const v of [-1, 1]) for (let i = 0; i < 3; i++) q.boule('lisse', ['#ffc83a', '#2e9e8f', '#d8342c'][i], .016, v * (.04 + i * .014), .36 - i * .03, .085, { n: 4 }); } }, { danse: .06, vit: 2.4, saut: 0, battre: { d: [2.4, .3], g: [2.4, .3, PI] } }));
  /* les flammes */
  const fl = mobile(k, .04, .3, -.64, q => { q.varie = 0; for (const [x, z, r, h, c] of [[0, 0, .12, .62, '#ff7a1a'], [-.15, .03, .08, .4, '#ff9a2e'], [.16, -.02, .09, .46, '#ff5a1a'], [.04, .05, .065, .34, '#ffd23a'], [-.06, -.05, .06, .5, '#ffe98a']]) q.cone('lumineux', c, r, h, 7, x, 0, z); }, { vif: true, ombre: false }); G.add(fl);
  /* ceux de la boue : l'un glisse à plat ventre, deux dansent */
  const B = { chair: '#8a5f40', teinte: '#5a3c28', haut: BOUE, bas: '#5d3d28', chauss: BOUE };
  const gl = mobile(k, 0, .09, .3, q => perso(q, 0, 0, 0, 0, { ...B, s: 1.1, bassin: [0, .08, 0], cou: [0, .12, .24], face: [0, -1, .2], hautTete: [0, .5, 1], regard: [0, -.4, 1], md: [-.16, .1, .52], mg: [.16, .1, .52], cd: [-1, .3, 0], cg: [1, .3, 0], pd: [-.07, .06, -.33], pg: [.08, .09, -.33], genoux: [0, 1, -.2], pointe: [0, 0, -1] }), { ry: PI / 2, vif: true, fondre: TOUT }); G.add(gl);
  L.push(musicien(k, -.85, .07, .35, .5, { ...B, s: 1.12, coiffe: 'long', haut: '#7a5a8a', md: [-.2, .82, .05], mg: [.2, .84, .05] }, { danse: .22, vit: 2.4, saut: .03 }), musicien(k, .95, .07, -.05, -.6, { ...B, s: 1.08, coiffe: 'afro', haut: '#5d8a5a', robe: '#6f4a32', md: [-.24, .6, .1], mg: [.2, .8, .06] }, { danse: .2, vit: 2.4, ph: 1.6, saut: .03 }));
  for (const m of L) G.add(m.groupe); const p0 = gl.position.clone(), Q = new THREE.Quaternion(); k.M.at(-1).decompose(new THREE.Vector3(), Q, new THREE.Vector3()); const ax = new THREE.Vector3(1, 0, 0).applyQuaternion(Q);
  return { groupe: G, maj(t) { for (const m of L) m.maj(t); fl.scale.set(1 + .12 * sin(t * 9.1), 1 + .22 * sin(t * 7.3) + .12 * sin(t * 12.7), 1 + .12 * cos(t * 8.3)); fl.rotation.z = .08 * sin(t * 5.1); const u = (t * .22) % 1, w = lisse(.05, .55, u) - lisse(.7, .98, u); gl.position.copy(p0).addScaledVector(ax, -.55 + 1.1 * w); } };
}
