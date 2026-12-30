/* LE CIEL DE L'ÎLE : la toute petite planète du garçon blond à l'écharpe (sa rose sous cloche, son renard, ses volcans qu'il ramone),
   et le ballon du tour du monde, « 80 » peint en grand, le gentleman en haut-de-forme qui regarde sa montre. */
import { THREE, PI, TAU, sin, cos, mobile, tuyau, perche, eclat, ecrire, quidam, goupil, hautDeForme, MAT } from './outils.js';
const un = (f, o = {}) => mobile(f, { ombre: true, fondre: MAT, ...o });
export function planete() {
  const R = 1.15, g = un(k => {
    k.boule('roche', '#cdbb9a', R, 0, 0, 0, { n: 22 }); const sur = (rx, rz, f, h = R - .02) => k.penche(0, 0, 0, rx, 0, rz, () => k.dans(0, h, 0, 0, 1, f));
    for (const [a, b, r] of [[1.75, .6, .2], [2.2, -.9, .17], [-1.5, -.4, .22], [1.3, 2.4, .15], [-2.4, 1.2, .2], [3, .2, .2], [1.7, -2.2, .16]]) sur(a, b, () => { k.cyl('roche', '#b3a184', r, r * .9, .03, 10, 0, -.012, 0); k.tore('roche', '#dccbaa', r, .03, 0, .012, 0, { rx: PI / 2, n: 10 }); });
    /* le petit prince, debout au sommet, l'écharpe au vent */
    quidam(k, 0, R - .03, 0, .2, { s: 1.4, enfant: true, ch: 4, coif: 'pics', humeur: 'content', haut: { t: 'manteau', c: '#8fd6b4', c2: '#f0bf3e' }, bas: { c: '#8fd6b4' }, pieds: '#6a4430', ceinture: '#6a4430', d: 'hanche', g: 'bas', hoche: -.15 });
    const yc = R - .03 + .745 * 1.4 * .74; k.tore('tissu', '#ffd23a', .06, .028, 0, yc, 0, { rx: PI / 2, n: 10 }); k.add('tissu', tuyau([[-.03, yc, -.05], [-.35, yc + .12, -.12], [-.7, yc + .02, -.1], [-1.05, yc + .16, -.14]], u => .045 - .012 * u, { n: 12, rad: 4 }), '#ffd23a'); k.add('tissu', tuyau([[-.03, yc, -.05], [-.2, yc - .12, -.1], [-.36, yc - .3, -.08]], .04, { n: 6, rad: 4 }), '#ffd23a');
    /* la rose sous sa cloche de verre */
    sur(.55, -.55, () => { k.cyl('bois', '#8a5a34', .2, .22, .04, 12, 0, 0, 0); perche(k, '#3f8a3a', [0, .04, 0], [.01, .28, 0], .012, .01, 'lisse', 4); for (const v of [-1, 1]) k.boule('lisse', '#3f8a3a', 1, v * .05, .15 + v * .03, 0, { n: 5, sx: .05, sy: .012, sz: .025 }); k.boule('lisse', '#e0243c', .07, .01, .32, 0, { n: 8 }); for (let i = 0; i < 5; i++) k.boule('lisse', '#c81c34', .04, .01 + sin(i * TAU / 5) * .05, .3, cos(i * TAU / 5) * .05, { n: 5 }); k.dome('verre', '#dff6ff', .19, 0, .04, 0, { n: 14, sy: 2.2 }); k.boule('metal', '#f0bf3e', .03, 0, .47, 0, { n: 5 }); });
    /* le renard apprivoisé */
    sur(.62, .62, () => k.dans(0, 0, 0, -.5, .95, () => goupil(k, { c: '#f0a04a', oreille: .2 })));
    /* deux volcans en activité, un éteint */
    for (const [a, b, s, feu] of [[1.05, .05, 1.15, 1], [.2, -1.15, .9, 1], [-.9, .7, .7, 0]]) sur(a, b, () => { k.tour('roche', '#8a6a52', [[.24 * s, 0], [.14 * s, .15 * s], [.08 * s, .22 * s], [.055 * s, .2 * s]], 10); if (feu) eclat(k, 2.2, () => k.cyl('lumineux', '#ff8a3a', .055 * s, .055 * s, .01, 8, 0, .2 * s, 0)); }, R - .03);
    /* un réverbère, des pousses de baobab */
    sur(.1, 1.1, () => { perche(k, '#3a3040', [0, 0, 0], [0, .5, 0], .016, .012, 'metal', 5); eclat(k, 2.4, () => k.boule('lumineux', '#ffe28a', .055, 0, .55, 0, { n: 6 })); k.cone('metal', '#3a3040', .07, .05, 5, 0, .59, 0); }); for (const [a, b] of [[1.1, -.3], [-.3, 1.6], [1.6, .9]]) sur(a, b, () => { perche(k, '#6a4430', [0, 0, 0], [0, .1, 0], .014, .01, 'lisse', 4); k.boule('feuille', '#4f9a44', .05, 0, .13, 0, { n: 5 }); });
    eclat(k, 2.4, () => { for (let i = 0; i < 7; i++) { const a = i * 2.4, r = 1.75 + .25 * sin(i * 3.1); k.boule('lumineux', '#fff3a8', .045 + .02 * (i % 2), sin(a) * r, .9 * cos(i * 1.7), cos(a) * r, { n: 4 }); } });
  }), G = new THREE.Group(); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { g.rotation.y = .5 * sin(t * .16); g.rotation.z = .07 * sin(t * .23); g.position.y = .25 * sin(t * .4); } };
}
export function ballon() {
  const PROF = [[.28, 0], [.6, .28], [.98, .62], [1.3, 1.02], [1.5, 1.5], [1.56, 1.95], [1.48, 2.4], [1.25, 2.85], [.9, 3.2], [.45, 3.42], [0, 3.48]], coupe = (a, b) => { const r = y => { for (let i = 0; i + 1 < PROF.length; i++) { const [r0, y0] = PROF[i], [r1, y1] = PROF[i + 1]; if (y >= y0 && y <= y1) return r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return 0; }; return [[r(a), a], ...PROF.filter(p => p[1] > a && p[1] < b), [r(b), b]]; },
    g = un(k => {
      k.tour('tissu', '#d8343c', coupe(0, 1.42), 20); k.tour('tissu', '#fff3dc', coupe(1.42, 2.44), 20); k.tour('tissu', '#d8343c', coupe(2.44, 3.48), 20); for (const [y, r] of [[1.42, 1.475], [2.44, 1.47]]) k.tore('tissu', '#f0bf3e', r, .04, 0, y, 0, { rx: PI / 2, n: 24 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.add('tissu', tuyau(coupe(2.44, 3.44).map(([r, y]) => [sin(a) * (r + .01), y, cos(a) * (r + .01)]), .025, { n: 8, rad: 4 }), '#f0bf3e'); k.plaque('tissu', i % 2 ? '#f0bf3e' : '#3f6fb0', [[-.14, 0], [.14, 0], [0, -.3]], .012, sin(a) * 1.0, .62, cos(a) * 1.0, { ry: a }); }
      for (const f of [0, PI]) k.penche(0, 0, 0, 0, f, 0, () => ecrire(k, '80', -.56, 1.58, 1.57, .72, '#d8343c', { e: .2, p: .05 }));
      /* la nacelle, ses suspentes, ses sacs de lest */
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .2; perche(k, '#8a6a44', [sin(a) * .98, .62, cos(a) * .98], [sin(a) * .5, -.72, cos(a) * .5], .012, .012, 'lisse', 4); } k.tore('bois', '#6a4430', .5, .03, 0, -.72, 0, { rx: PI / 2, n: 14 }); k.cyl('chaume', '#b98742', .5, .42, .5, 12, 0, -1.22, 0, { ouvert: true }); k.cyl('chaume', '#8a6238', .42, .42, .03, 12, 0, -1.22, 0); k.tore('chaume', '#8a6238', .5, .035, 0, -.74, 0, { rx: PI / 2, n: 14 }); for (const a of [.5, 2.2, 3.9, 5.3]) { k.boule('tissu', '#d9c8a4', .09, sin(a) * .53, -1.0, cos(a) * .53, { n: 6, sy: 1.3 }); perche(k, '#8a6a44', [sin(a) * .5, -.74, cos(a) * .5], [sin(a) * .53, -.9, cos(a) * .53], .008, .008, 'lisse', 3); }
      k.add('lisse', tuyau([[-.3, -1.2, .3], [-.5, -1.7, .4], [-.42, -2.1, .42]], .012, { n: 6, rad: 4 }), '#8a6a44'); k.tore('metal', '#5d5870', .1, .02, -.42, -2.2, .42, { arc: PI, rz: PI, n: 8 }); perche(k, '#5d5870', [-.42, -2.1, .42], [-.42, -2.32, .42], .018, .018, 'metal', 4);
      quidam(k, .12, -1.2, .1, .15, { s: 1.0, ch: 1, coif: 'raie', moustache: true, barbe: true, humeur: 'neutre', haut: { t: 'costume', c: '#8a8f9c', c2: '#fffaf0' }, bas: { c: '#5a5f6c' }, chapeau: hautDeForme('#2a2630', '#8a8f9c'), d: [.14, .72, .28], g: 'hanche', tient: q => { q.cyl('metal', '#f0bf3e', .07, .07, .02, 12, 0, .05, .02, { rx: PI / 2 }); q.cyl('lisse', '#fffdf6', .056, .056, .024, 12, 0, .05, .022, { rx: PI / 2 }); } });
      quidam(k, -.2, -1.2, -.06, -.3, { s: .92, ch: 3, coif: 'meche', humeur: 'rire', haut: { t: 'veste', c: '#c8642c', dessous: '#fffaf0' }, bas: { c: '#5a4a3a' }, d: 'salut', g: 'bas' });
    }), G = new THREE.Group(); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { g.position.set(.5 * sin(t * .17), .4 * sin(t * .4), .4 * cos(t * .13)); g.rotation.set(.03 * sin(t * .5), .35 * sin(t * .11), .035 * sin(t * .43)); } };
}
