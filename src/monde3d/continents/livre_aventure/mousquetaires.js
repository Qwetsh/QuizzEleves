/* LES TROIS MOUSQUETAIRES (qui sont quatre) : sur la place pavée, tous pour un, les quatre lames se croisent haut dans une gerbe d'étincelles ; les gardes du Cardinal, en rouge, finissent l'un dans le tonneau, l'autre à quatre pattes ; le cheval jaune de d'Artagnan attend. */
import { etincelles } from '../../socle/index.js';
import { THREE, A, PI, TAU, sin, cos, mix, lisse, allege, nappe, perche, rev, tore, mobile, ancre, acteur, COIFFES, epee, tonneau } from './base.js';
import { cheval } from './betes.js';
/* Casaque : quatre pans, croix d'argent */
const casaque = (c, croix = '#f4f1ff') => q => { rev(q, 'tissu', c, [[.225, -.16], [.165, .02], [.15, .14], [.148, .2], [.12, .262], [.07, .29]], 13, 0, 0, 0, { sz: .86 }); for (const v of [1, -1]) { q.pousse(0, 0, 0, v > 0 ? 0 : PI); q.boite('lisse', croix, .035, .2, .014, 0, .02, .138); q.boite('lisse', croix, .13, .035, .014, 0, .12, .138); q.tire(); } rev(q, 'lisse', A.blanc, [[.12, .25], [.13, .275], [.055, .31]], 12, 0, 0, 0, { sz: .9 }); };
const BL = '#2f62b8', BASE = { manche: 'longue', cm: '#f6ead0', bas: '#5a4438', long: 1, pieds: '#5a3826', gants: '#d9b27c' };
const LAME = q => epee(q, .82);
export const QUATRE = [
  { ...BASE, p: 0, cv: 'brun', coif: 'long', femme: 0, barbe: 'bacchantes', surtete: COIFFES.plume('#3a2c34', '#ffffff'), dos: casaque(BL), bouche: 'serre', sourcils: -.4 }, // Athos
  { ...BASE, p: 1, cv: 'noir', coif: 'boucles', barbe: 'courte', ventre: 1.45, surtete: COIFFES.plume('#6a2a34', '#ffd24a'), dos: q => { casaque(BL)(q); q.boite('lisse', A.or, .055, .36, .02, .0, .0, .152, 0, -.05, .7); }, bouche: 'rit' }, // Porthos et son baudrier d'or
  { ...BASE, p: 5, cv: 'blond', coif: 'long', femme: 0, barbe: 'moustache', surtete: COIFFES.plume('#4a4a68', '#ffb3c8'), dos: casaque(BL), bouche: 'sourire' }, // Aramis
  { ...BASE, p: 1, cv: 'chatain', coif: 'court', surtete: COIFFES.plume('#7a5a34', '#e8342e'), dos: casaque('#8a6a3c'), bouche: 'crie', sourcils: -.6 } // d'Artagnan, encore en gascon
];
export function mousquetaires(k) {
  const G = ancre(k); tore(k, 'pierre', '#cdb48a', 1.72, .09, 0, .04, 0, { rx: PI / 2, n: 34 }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.boite('lisse', '#a8854f', .1, .02, 1.3, sin(a) * .9, .03, cos(a) * .9, a); }
  const P = QUATRE.map((o, i) => { const a = acteur({ ...o, tient: LAME }, { s: i === 1 ? 1.24 : i === 3 ? 1.1 : 1.16 }), b = i / 4 * TAU + PI / 4; a.g.position.set(sin(b) * .8, .03, cos(b) * .8); a.g.rotation.y = b + PI; G.add(a.g); return a; });
  etincelles(G, 0, 1.5, 0, { n: allege() ? 10 : 22, couleur: '#ffe28a', taille: .13, monte: .8, rayon: .16 });
  /* la taverne renversée et les gardes du Cardinal */
  tonneau(k, 2.3, 0, .55, .34, .86); const garde1 = mobile(q => { for (const v of [-1, 1]) { perche(q, '#f0e4cc', [v * .09, 0, 0], [v * .16, .32, .05], .062, .055, 'lisse', 7); perche(q, '#4a2c22', [v * .16, .32, .05], [v * .13, .56, -.06], .075, .055, 'lisse', 7); q.boule('lisse', '#4a2c22', .06, v * .13, .6, 0, { n: 8, sz: 1.8 }); } }, { ombre: true }); garde1.position.set(2.3, .8, .55); G.add(garde1);
  const g2 = acteur({ p: 0, cv: 'noir', coif: 'court', barbe: 'bacchantes', c: '#c42a34', dos: casaque('#c42a34'), manche: 'longue', cm: '#8f1f2c', bas: '#3a2c34', long: 1, pieds: A.noir, bouche: 'oh', yeux: 'ronds', sourcils: .9 }, { s: 1.12 }); g2.g.position.set(1.95, .02, 1.75); g2.g.rotation.y = .9; G.add(g2.g);
  k.pousse(1.2, -.03, 1.95, .8, .14); COIFFES.plume('#5a1a24', '#ffffff')(k); k.tire(); // le chapeau tombé
  k.fins.pousse(1.55, .06, 1.25, 1.1, 1, PI / 2); epee(k.fins, .8); k.fins.tire();
  k.boite('planches', A.bois, .95, .07, .7, -2.25, .55, 1.0); for (const [x, z] of [[-.4, -.27], [.4, -.27], [-.4, .27], [.4, .27]]) k.boite('lisse', A.boisF, .07, .56, .07, -2.25 + x, 0, 1.0 + z); for (const [x, z] of [[-2.5, .95], [-2.2, 1.15], [-2.0, .85], [-2.35, .8]]) { rev(k.fins, 'metal', '#c9cdd6', [[.05, 0], [.015, .02], [.015, .08], [.055, .11], [.06, .18]], 9, x, .62, z); } rev(k, 'lisse', '#4a6a3a', [[.075, 0], [.08, .16], [.03, .24], [.03, .34]], 10, -2.0, .62, 1.12); // quatre gobelets et une bouteille
  const ch = mobile(cheval, { ombre: true }); ch.position.set(-2.15, .0, -.55); ch.rotation.y = .75; G.add(ch); k.dans(-2.15, 0, -.55, .75, 1, () => { k.add('tissu', nappe((u, v) => { const a = (u - .5) * 2.9; return [sin(a) * .345, .99 + cos(a) * .35, mix(-.28, .28, v)]; }, 12, 3), BL); k.boule('lisse', '#7a4326', .2, 0, 1.36, 0, { n: 10, sy: .4, sz: 1.35 }); });
  return { groupe: G, maj(t) {
    const e = lisse(.0, .25, (t / 5) % 1) * (1 - lisse(.75, 1, (t / 5) % 1)); for (const [i, a] of P.entries()) { const s = [1.16, 1.24, 1.16, 1.1][i], cr = [.03 * sin(i * PI / 2 + .6), (1.5 + .08 * e) / s, .8 / s], main = [-.09, .8 + .05 * e, .2], d = new THREE.Vector3(cr[0] - main[0], cr[1] - main[1], cr[2] - main[2]).normalize(); a.place({ libre: 1, h: .345 + .008 * sin(t * 2 + i), md: main, od: { d: d.toArray(), n: [1, 0, 0] }, mg: i % 2 ? [.13, .37, .05] : [.22, .42, -.1], coude: [[-1, .1, -.1], [1, 0, -.3]], pd: [-.1, .045, .08, 0, .2], pg: [.1, .045, -.08, 0, .5], t: [0, -.22 - .1 * e] }); }
    garde1.rotation.set(.12 * sin(t * 6), 0, .16 * sin(t * 7.3)); const w = t * 5; g2.place({ h: .2, pen: 1.3, pd: [-.07, .045, -.2 + .05 * sin(w), 1.3], pg: [.07, .045, -.2 - .05 * sin(w), 1.3], md: [-.1, .05, .3 + .05 * sin(w + PI)], mg: [.1, .05, .3 + .05 * sin(w)], t: [.3 * sin(t * 1.4), -1.1] }); g2.g.position.x = 1.95 + .12 * sin(t * .5); ch.rotation.set(.012 * sin(t * 1.2), .75, 0);
  } };
}
