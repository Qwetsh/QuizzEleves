/* LE MERCENAIRE QUI PARLE À LA CAMÉRA : assis au bord de l'île, jambes dans le vide, le héros en rouge aux grands yeux blancs, deux sabres croisés dans le dos,
   salue le joueur de la main ; l'autre main tient sa galette roulée. Il est le seul à savoir qu'on le regarde. */
import { PI, sin, bx, barre, perle, acteur } from './communs.js';
export function mercenaire(T, ile) {
  const a = PI / 2 + .09, p = ile.bord(a), x = p.x * .985, z = p.z * .985, n = T.noeud(); n.position.set(x, ile.hauteur(x, z) - .02, z); n.rotation.y = Math.atan2(p.x, p.z * .9);
  const D = acteur(T, n, { y: -.3, z: -.2, s: 1.35 }, { assis: true, haut: '#c8202a', bas: '#c8202a', peau: '#c8202a', coupe: 'aucun', pieds: '#2a2a30', g: 'devant', plus: (q, b) => {
    for (const v of [-1, 1]) { perle(q, 'lisse', '#15151c', 1, v * .05, b.T + .015, .108, { sx: .055, sy: .05, sz: .02 }); perle(q, 'lisse', '#ffffff', 1, v * .05, b.T + .015, .118, { sx: .028, sy: .02, sz: .012 }); barre(q, 'metal', '#c8ccd6', [v * .08, .3, -.14], [-v * .2, 1.05, -.16], .025, 4); perle(q, 'lisse', '#2a2a30', .03, -v * .2, 1.06, -.16); }
    bx(q, 'lisse', '#2a2a30', .3, .05, .2, 0, .34, 0); q.boule('lisse', '#e8c070', 1, b.mg[0], b.mg[1] + .03, b.mg[2] + .04, { sx: .05, sy: .04, sz: .1, n: 8 }); } }, 'd');
  T.anime(t => { D.d.rotation.set(-2.7, 0, .35 + .35 * sin(t * 6)); D.corps.rotation.y = .12 * sin(t * .7); });
}
