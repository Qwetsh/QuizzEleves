/* LE GARAGE DE VERRE au bord du ravin : un pavillon d'acier noir et de vitres, perché sur pilotis. Dedans, la décapotable rouge du père, sur cales, moteur hurlant en marche arrière pour effacer les kilomètres.
   Un coup de pied, elle tombe des cales, recule, traverse la vitre et plonge dans le vide… puis tout se rembobine, la vitre se recolle, et ça recommence. Le garçon au maillot rouge se prend la tête. Repère : le milieu du garage, la vitre qui casse vers +z. */
import { THREE, PI, sin, cos, bx, barre, perle, acteur, equipier, phase, lisse, decapotable, magneto, eclat, frise, Kit, CHROME } from './communs.js';
const ACIER = '#1e1d24', BLANC = '#f2f0ec', ROUGE = '#d8141e';
export function ferris(k, T, G) {
  const n = T.ici(k), W = 3.0, D = 2.8, H = 1.45;
  /* dalle, pilotis, cadre d'acier, vitres, toit plat débordant */
  k.boite('lisse', '#d8d4cc', W + .3, .2, D + .3, 0, -.2, 0); for (const x of [-1.2, 0, 1.2]) for (const z of [-.9, .4, 1.3]) k.cyl('lisse', '#c8c4bc', .1, .12, 3.2, 8, x, -3.4, z);
  for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, 0, D / 2]) if (x !== 0 || z !== 0) bx(k, 'metal', ACIER, .07, H, .07, x, 0, z); for (const v of [-1, 1]) { bx(k, 'metal', ACIER, W + .07, .07, .07, 0, H - .07, v * D / 2); bx(k, 'metal', ACIER, .07, .07, D, v * W / 2, H - .07, 0); }
  bx(k, 'verre', '#d8f0ff', W, .03, D, 0, H - .02, 0); for (const v of [-1, 1]) { bx(k, 'lisse', BLANC, W + .5, .1, .2, 0, H, v * (D / 2 + .1)); bx(k, 'lisse', BLANC, .2, .1, D + .6, v * (W / 2 + .15), H, 0); } for (const v of [-1, 1]) bx(k, 'verre', '#bfe4ff', .02, H - .08, D - .08, v * W / 2, .02, 0); bx(k, 'verre', '#bfe4ff', W - .08, H - .08, .02, 0, .02, -D / 2); bx(k, 'metal', '#8a8a96', .04, .02, D, 0, .0, 0);
  for (let i = 0; i < 4; i++) bx(k, 'lisse', '#c8c4bc', .5, .05, .25, 1.1 - i * .12, -.4 - i * .13, -D / 2 - .4 - i * .25);
  /* cales, outils au mur */
  for (const z of [-.95, .75]) for (const v of [-1, 1]) bx(k, 'lisse', '#8a6a3a', .2, .17, .2, .35 + v * .42, 0, z); bx(k, 'lisse', '#c84a2a', .5, .7, .25, -1.25, 0, -1.15); bx(k, 'lisse', '#e8e0d0', .6, .03, .5, -1.1, .62, -1.2);
  /* les trois amis : le garçon au maillot rouge, désespéré ; le malin au blouson ; la fille à la veste blanche à franges */
  const C = acteur(T, n, { x: -.75, y: 0, z: .1, ry: PI / 2 + .2, s: .95 }, { haut: ROUGE, bas: '#4a5a7a', p: 2, ch: 0 }, 'gd');
  equipier(k, -1.15, 0, .75, 1.2, { haut: '#e8e4d8', veste: '#3a2a26', bas: '#2a2a34', p: 2, ch: 1, s: .95, g: 'hanche', d: 'bouche' }); equipier(k, -1.2, 0, -.45, 1.7, { haut: '#e8d0d8', veste: BLANC, bas: '#e8e4dc', p: 2, ch: 2, coupe: 'long', s: .95, d: 'bouche', g: 'bas', plus: (q) => { for (let i = 0; i < 6; i++) bx(q, 'lisse', BLANC, .015, .1, .015, -.15 + i * .06, .38, .1); } });
  /* la décapotable rouge, nez vers le fond, et la vitre de devant en morceaux */
  const kv = new Kit(3); bx(kv, 'verre', '#bfe4ff', W - .08, H - .08, .02, 0, .02, D / 2); const VI = kv.groupe(); k.M.at(-1).decompose(VI.position, VI.quaternion, VI.scale); G.add(VI);
  const V = T.piece(n, q => decapotable(q, ROUGE, { long: .98, interieur: '#d8c8a8', capot: .52 }), { x: .35, ry: PI / 2 }), E = frise(12, i => [T.piece(n, q => eclat(q, 2.4 + (i % 3) * .5), { graine: i }), -1.1 + (i % 4) * .73, .25 + (i >> 2) * .42]);
  T.anime(t => { const [p, etat] = magneto(phase(t, 14), { lecture: .58, pause: .14 }), z = p < .25 ? 0 : p < .45 ? 1.05 * ((p - .25) / .2) ** 2 : 1.05 + 2.4 * (p - .45) / .55, chute = Math.max(0, (p - .52) / .48), vib = p < .25 ? .012 * sin(t * 70) : 0;
    V.position.set(.35 + vib, (p < .25 ? .17 : .0) - 5.5 * chute * chute, -.1 + z); V.rotation.set(vib * 2 + (etat === 'retour' ? .03 * sin(t * 40) : 0), PI / 2, 1.1 * lisse(.5, .8, p)); V.scale.setScalar(p > .98 && etat !== 'lecture' ? .001 : 1);
    const b = Math.max(0, (p - .4) / .6); E.forEach(([e, x, y], i) => { e.position.set(x + b * (x - .2) * .8, y + b * (1.2 - 6 * b) * (1 + .3 * (i % 2)), D / 2 + .01 + b * (1.6 + .4 * (i % 3))); e.rotation.set(b * (5 + i), b * (3 + i % 4), b * 2); e.scale.setScalar(b > 0 && b < .9 ? 1 : .001); }); VI.visible = p < .41;
    const f = lisse(.38, .45, p); C.g.rotation.set(-2.6 * f, 0, -.3); C.d.rotation.set(-2.6 * f, 0, .3); C.corps.position.y = p < .25 ? .03 * Math.max(0, sin(t * 3)) : 0; });
}
