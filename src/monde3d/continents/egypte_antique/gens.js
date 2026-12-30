/* LES GENS DU NIL. Le corps vient de « Tennis et raquettes » (treize pièces posées par leurs mains et leurs pieds) ; ici, on l'habille : pagne de lin plissé, torse nu et brun, large collier de perles, perruque noire ou crâne rasé des prêtres, yeux au khôl ; robe fourreau à bretelles, lotus au front.
   homme(o) et femme(o) rendent une tenue pour quidam (immobile) ou acteur (animé). */
import { E, PI, TAU, sin, cos, rev, tore, barre, perche, fonce, ancre } from './base.js';
import { quidam as q0, acteur as a0, pose, squelette } from '../tennis_raquettes/gens.js';
export { pose, squelette }; export const quidam = q0, acteur = a0;
export const PEAUX = ['#a9693c', '#8e5230', '#bf8050', '#74432a', '#cc9262', '#9b5c36'];
/* Large collier de perles, rang par rang */
export const collier = (q, C = [E.turq, E.or, E.rouge, E.lapis]) => { C.forEach((c, i) => rev(q, 'lisse', c, [[.137 - .021 * i, .2 + .021 * i], [.13 - .021 * i, .226 + .021 * i], [.113 - .02 * i, .24 + .019 * i]], 14, 0, 0, 0, { sz: .86 })); };
/* Coiffes, en rayons de tête (tête à l'origine, visage vers +z) */
export const khol = (q, c = E.noir) => { for (const v of [-1, 1]) { barre(q, 'lisse', c, [v * .46, .08, .74], [v * .82, .12, .42], .05, .07); barre(q, 'lisse', c, [v * .14, .2, .86], [v * .48, .2, .76], .05, .05); } };
export const bandeau = (q, c = E.rouge, lotus = false) => { rev(q, 'lisse', c, [[1.05, .3], [1.09, .4], [1.05, .5]], 16, 0, 0, -.08); if (lotus) for (let i = -1; i < 2; i++) q.cone('lisse', i ? E.turq : E.lapis, .13, .5, 6, i * .14, .5, 1.02, { rz: -i * .45, rx: .35 }); };
/* Némès rayé : or et lapis, ou lin uni pour les contremaîtres */
export const nemes = (q, c1 = E.or, c2 = E.lapis, { cobra = true, n = 11 } = {}) => {
  const Y = [1.3, 1.24, 1.1, .85, .5, .1, -.3, -.7, -1.05, -1.4], R = [.02, .5, .85, 1.08, 1.2, 1.32, 1.4, 1.38, 1.26, 1.08], at = v => { const u = v * 9, i = Math.min(8, u | 0), f = u - i; return [R[i] + (R[i + 1] - R[i]) * f, Y[i] + (Y[i + 1] - Y[i]) * f]; };
  for (let i = 0; i < n * 2; i++) { const a = at(i / n / 2), b = at((i + 1) / n / 2), o = b[1] < .42 ? .92 : 0; rev(q, 'lisse', i % 2 ? c2 : c1, [b, a], 18, 0, 0, -.12, { a0: o, a1: TAU - o }); }
  rev(q, 'lisse', c1, [[1.13, .3], [1.17, .4], [1.12, .5]], 16, 0, 0, -.1); if (cobra) { q.tube('lisse', c1, [[0, .42, 1.05], [0, .7, 1.22], [0, .95, 1.08], [0, 1.12, 1.22]], .08, 10, 5); q.boule('lisse', c1, .13, 0, .8, 1.14, { n: 7, sz: .5 }); }
};
export const barbiche = q => { q.cyl('lisse', E.lapis, .11, .17, .62, 7, 0, -1.42, .62, { rx: -.12 }); };
export const fouta = (q, c = E.lin, c2 = E.rouge) => { q.dome('lisse', c, 1.24, 0, .2, -.12, { n: 14, sy: .95 }); rev(q, 'lisse', c2, [[1.2, .2], [1.28, .34], [1.2, .48]], 14, 0, 0, -.1); q.boite('lisse', c, .5, .7, .14, 0, -.5, -1.2, 0, .15); };
export const paille = q => { rev(q, 'lisse', E.roseau, [[1.9, .3], [1.0, .55], [.8, 1.0], [0, 1.1]], 14, 0, 0, -.08); };
/* Couronne bleue de guerre, double couronne */
export const bleue = q => { rev(q, 'lisse', E.or, [[1.07, .24], [1.12, .36], [1.08, .48]], 16, 0, 0, -.08); rev(q, 'lisse', E.lapis, [[1.06, .42], [1.3, .95], [1.14, 1.45], [.6, 1.72], [0, 1.78]], 16, 0, 0, -.2, { sz: 1.08 }); };
export const double = q => { rev(q, 'lisse', E.rouge, [[1.08, .26], [1.16, .8], [1.22, 1.12]], 16, 0, 0, -.08); rev(q, 'lisse', E.lin, [[1.0, .8], [.86, 1.4], [.5, 2.0], [.36, 2.2], [.44, 2.4], [.2, 2.6], [0, 2.62]], 14, 0, 0, -.08); perche(q, E.rouge, [0, .9, -1.2], [0, 2.4, -1.25], .16, .1, 'lisse', 7); };
/* c = pagne (blanc), g = ceinture, col = large collier, p = teinte de peau, tete(q) coiffe, enfant, long : grand pagne aux chevilles */
export function homme({ p = 0, c = E.lin, g = E.rouge, col = null, tete = null, plus = null, tunique = null, sandales = false, long = false, ...o } = {}) {
  const peau = PEAUX[p % 6], kh = !o.enfant; return { peau, c: tunique || peau, bas: c, jupe: long ? null : c, robe: null, manche: tunique ? 'courte' : 'sans', chaussettes: null, pieds: sandales ? E.boisC : peau, cv: 'noir', coif: o.enfant ? 'chauve' : 'carre', bouche: 'sourire', ...o, dos: q => { tore(q, 'lisse', g, .121, .014, 0, .02, 0, { rx: PI / 2, n: 14, sy: .84, f: 4 }); if (long) rev(q, 'lisse', c, [[.215, -.27], [.18, -.1], [.12, .025]], 14, 0, 0, 0, { sz: .88 }); if (!long && !o.enfant) q.boite('lisse', fonce(c, .93), .07, .14, .02, 0, -.115, .148, 0, -.22); if (col) collier(q, col === true ? undefined : col); if (plus) plus(q); }, surtete: q => { if (kh) khol(q); if (o.enfant) { perche(q, '#231d26', [.86, .55, -.1], [1.02, -.2, .05], .2, .16, 'lisse', 7); perche(q, '#231d26', [1.02, -.2, .05], [.9, -.8, .15], .16, .05, 'lisse', 7); } if (tete) tete(q); } };
}
/* c = fourreau, col = large collier, lotus au front, coif 'long' ou 'carre' */
export function femme({ p = 2, c = E.lin, g = E.turq, col = true, lotus = false, tete = null, plus = null, ...o } = {}) {
  const peau = PEAUX[p % 6]; return { peau, femme: true, robe: c, robeL: 1, manche: 'sans', bas: c, chaussettes: null, pieds: peau, cv: 'noir', coif: 'long', ...o, dos: q => { rev(q, 'lisse', peau, [[.137, .17], [.137, .187], [.128, .23], [.098, .265], [.05, .287]], 13, 0, 0, 0, { sz: .82 }); for (const v of [-1, 1]) q.boite('lisse', c, .036, .1, .014, v * .062, .165, .102, 0, -.28); tore(q, 'lisse', g, .122, .013, 0, .03, 0, { rx: PI / 2, n: 14, sy: .84, f: 4 }); tore(q, 'lisse', g, .232, .012, 0, -.23, 0, { rx: PI / 2, n: 16, sy: .86, f: 4 }); if (col) collier(q, col === true ? undefined : col); if (plus) plus(q); }, surtete: q => { khol(q); if (lotus) bandeau(q, E.or, true); if (tete) tete(q); } };
}
/* Outils en main : l'axe +y prolonge le poing */
export const T = {
  maillet: q => { q.cyl('lisse', E.boisC, .014, .014, .12, 6, 0, -.05, 0); q.cyl('lisse', E.bois, .055, .045, .16, 9, 0, .06, 0); }, ciseau: q => { q.cyl('lisse', '#d9824a', .012, .02, .22, 6, 0, -.09, 0); }, baton: q => { q.cyl('lisse', E.boisC, .014, .017, 1.05, 6, 0, -.45, 0); }, pinceau: q => { q.cyl('lisse', E.boisC, .01, .012, .24, 5, 0, -.06, 0); q.cone('lisse', E.lapis, .022, .07, 6, 0, .17, 0); },
  palme: q => { q.cyl('lisse', E.boisC, .014, .014, .9, 6, 0, -.3, 0); q.plaque('lisse', E.or, [[-.05, 0], [.05, 0], [.2, .22], [.12, .4], [0, .46], [-.12, .4], [-.2, .22]], .03, 0, .6, 0); for (let i = -2; i < 3; i++) q.plaque('lisse', i % 2 ? E.lapis : E.turq, [[-.02, 0], [.02, 0], [.045, .3], [0, .36], [-.045, .3]], .036, i * .035, .66, 0, { rz: -i * .24 }); },
  cruche: q => { q.pousse(0, -.12, .05, 0, .55); rev(q, 'lisse', E.cuite, [[0, 0], [.1, .02], [.17, .18], [.1, .34], [.08, .42], [.12, .46], [0, .42]], 10); q.tire(); }, rouleau: q => { q.cyl('lisse', E.papyrus, .028, .028, .3, 8, 0, -.13, 0); tore(q, 'lisse', E.rouge, .03, .008, 0, .02, 0, { rx: PI / 2, n: 8, f: 3 }); }, pain: q => { q.cone('lisse', '#d8974a', .07, .2, 9, 0, -.02, .02); }
};
/* Une petite troupe animée à l'endroit courant : L = [[x, y, z, ry, tenue, f(t, g) → pose, échelle]] ; f peut aussi déplacer son groupe g */
export function scene(k, L, plus = null) { const G = ancre(k), A = L.map(([x, y, z, ry, o, f, s = 1]) => { const a = a0(o, { s }); a.g.position.set(x, y, z); a.g.rotation.y = ry; G.add(a.g); return [a, f]; }), p = plus && plus(G, A.map(a => a[0])); return { groupe: G, maj(t) { for (const [a, f] of A) a.place(f(t, a.g)); if (p) p(t); } }; }
export const respiration = (n, o = {}, ph = 0) => t => pose(n, { ...o, t: [(o.t?.[0] || 0) + .18 * sin(t * .5 + ph), (o.t?.[1] || 0) + .06 * sin(t * 1.1 + ph)] });
/* le pas : m = phase, a = amplitude */
export const pas = (m, a = .13, o = {}) => ({ h: .345, pen: .06, pd: [-.07, .045 + .05 * Math.max(0, cos(m)), a * sin(m)], pg: [.07, .045 + .05 * Math.max(0, -cos(m)), -a * sin(m)], md: [-.18, .02, -.1 * sin(m)], mg: [.18, .02, .1 * sin(m)], ...o });
