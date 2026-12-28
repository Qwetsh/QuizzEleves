/* LE CIRCUIT : pile, interrupteur à couteau, lampe. La lampe ne brille que lorsque la boucle est fermée. */
import { L } from './plan.js';
import { THREE, C, Kit, rev, bloc, planRond, tige, habitant, lisse, PI, sin, cos } from './communs.js';
const SW = [-1.25, .72], LA = [1.3, .42], YT = .2;
export function circuit(k, H) {
  const [x, z, a] = L.circuit; k.pousse(x, H(x, z) + .06, z, a); k.varie = .02; bloc(k, 'planches', C.boisF, planRond(4.1, 2.4, .25), .16, 0, -.02, 0); bloc(k, 'metal', C.laiton, planRond(4.16, 2.46, .27), .05, 0, .02, 0);
  /* pile géante couchée : borne + en laiton, corps rouge et noir, signes + et − */
  k.pousse(-.1, YT + .36, -.62); for (const s of [-.6, .6]) k.boite('bois', C.bois, .16, .2, .8, s, -.44, 0); k.cyl('lisse', C.noir, .42, .42, 1.16, 30, -.28, -.58, 0, { rz: PI / 2 }); k.cyl('lisse', C.rouge, .42, .42, .66, 30, .63, -.33, 0, { rz: PI / 2 }); k.cyl('metal', C.laiton, .425, .425, .05, 30, .3, -.025, 0, { rz: PI / 2 }); k.cyl('metal', C.acierC, .36, .36, .05, 26, .98, -.025, 0, { rz: PI / 2 }); k.cyl('metal', C.laiton, .13, .13, .16, 18, 1.06, -.08, 0, { rz: PI / 2 }); k.cyl('metal', C.acierC, .36, .36, .05, 26, -.88, -.025, 0, { rz: PI / 2 });
  k.pousse(0, 0, 0, 0, 1, -.72); k.boite('lisse', C.blanc, .28, .07, .03, .66, -.035, .418); k.boite('lisse', C.blanc, .07, .28, .03, .66, -.14, .418); k.boite('lisse', C.blanc, .28, .07, .03, -.5, -.035, .418); k.tire(); k.tire();
  /* fils de cuivre : une seule boucle, coupée à l'interrupteur */
  const f = P => k.tube('metal', C.cuivre, P, .042, P.length * 5, 7), y = YT + .02, Yp = YT + .36; f([[1.04, Yp, -.62], [1.4, Yp, -.62], [1.72, y + .12, -.55], [1.78, y, -.2], [1.74, y, .3], [LA[0] + .3, y + .05, LA[1]]]); f([[LA[0] - .3, y + .05, LA[1]], [.75, y, .66], [.2, y, .74], [-.5, y, .72], [SW[0] + .42, y + .05, SW[1]]]); f([[SW[0] - .42, y + .05, SW[1]], [-1.82, y, .6], [-1.86, y, 0], [-1.8, y + .1, -.45], [-1.45, Yp, -.62], [-.98, Yp, -.62]]);
  /* interrupteur : socle de céramique, deux mâchoires de cuivre */
  k.boite('lisse', C.ceram, 1.02, .1, .42, SW[0], .14, SW[1]); k.boite('metal', C.cuivre, .1, .2, .2, SW[0] - .36, .22, SW[1]); for (const s of [-1, 1]) k.boite('metal', C.cuivre, .1, .22, .035, SW[0] + .36, .22, SW[1] + s * .06);
  /* douille */
  k.cyl('lisse', C.ceram, .34, .4, .14, 22, LA[0], .14, LA[1]); rev(k, 'metal', C.laiton, Array.from({ length: 11 }, (_, i) => [i % 2 ? .235 : .2, .27 + i * .032]), 20, LA[0], 0, LA[1]);
  habitant(k, -.35, .14, 1.02, 3.0, { p: 4, ch: 0, coif: 'afro', haut: C.jaune, bas: '#3f4d74', bras: 'devant', s: .92 }); k.tire();
}
export function lampe(ile) {
  const [x, z, a] = L.circuit, g = new THREE.Group(), base = ile.hauteur(x, z) + .06; g.position.set(x, base, z); g.rotation.y = a; ile.groupe.add(g); const neuf = () => new Kit(3).fondre({ metal: 'lisse' }), prof = [[.19, .58], [.2, .66], [.3, .84], [.4, 1.04], [.42, 1.2], [.37, 1.38], [.24, 1.52], [0, 1.58]];
  const kv = new Kit(2); rev(kv, 'verre', '#e8f4ff', prof, 26); const kf = neuf(); for (const s of [-1, 1]) tige(kf, 'lisse', C.acierC, [s * .06, .56, 0], [s * .15, 1.12, 0], .012, .012, 5); const fil = (k, m, c, r) => k.tube(m, c, Array.from({ length: 25 }, (_, i) => { const u = i / 24, w = u * 5 * 2 * PI; return [-.15 + .3 * u, 1.14 + .05 * sin(w), .05 * cos(w)]; }), r, 60, 4); fil(kf, 'lisse', '#6a5044', .012);
  const ke = new Kit(6); ke.eclat = 3; fil(ke, 'lumineux', '#ffdf9a', .022); ke.eclat = 1.25; rev(ke, 'lumineux', '#ffd873', prof.map(([r, h]) => [r * .82, 1.06 + (h - 1.06) * .84]), 22); const verre = kv.groupe({ ombre: false }), pied = kf.groupe(), feu = ke.groupe({ ombre: false }); for (const o of [verre, pied, feu]) { o.position.set(LA[0], 0, LA[1]); g.add(o); } feu.userData.vif = true;
  const kl = neuf(); kl.boite('lisse', C.cuivre, .8, .1, .045, .36, -.05, 0); kl.cyl('lisse', C.noir, .055, .07, .34, 10, .9, -.17, 0, { rz: -PI / 2 }); const lame = kl.groupe(); lame.position.set(SW[0] - .36, .36, SW[1]); lame.userData.vif = true; g.add(lame);
  return t => { const q = (t + 6) % 13, o = 1 - lisse(2.2, 3, q) + lisse(10.8, 11.6, q); lame.rotation.z = .95 * o; feu.visible = o < .02; };
}
