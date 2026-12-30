/* LES ICÔNES : les silhouettes que tout le monde reconnaît de loin, par le masque, la tenue et l'accessoire. Aucun visage : un masque, un chapeau, une capuche, des cheveux.
   Chaque figure part du petit personnage commun (pieds à y = 0, tête à y = 0,705 à l'échelle 1 ; assis, le buste descend de 0,18) et reçoit sa panoplie dans le même repère.
   Pour rire : le grand au masque de hockey fait griller une guimauve, le gant à lames tient une tasse, l'ombre de la douche brandit une brosse (motel.js). */
import { mobile, gens, perche, barre, ancre, PI, TAU, sin, cos, mix, lisse, sqrt, max } from './communs.js';
const T = .705, EP = [.098, .535, 0];
const POSES = { bas: [[.14, .4, .01], [.13, .28, .05]], leve: [[.18, .6, .02], [.16, .78, .04]], photo: [[.15, .46, .1], [.045, .63, .17]], pousse: [[.13, .43, .1], [.09, .4, .24]] };
const main = (n, v = 1) => { const f = POSES[n][1]; return [f[0] * v, f[1], f[2]]; };
const rT = y => y < .38 ? mix(.094, .1, (y - .3) / .08) : y < .5 ? mix(.1, .108, (y - .38) / .12) : mix(.108, .078, (y - .5) / .075); // rayon du buste
const anneau = (k, c, y, h = .034, e = .005) => k.cyl('tissu', c, rT(y + h) + e, rT(y) + e, h, 9, 0, y, 0, { sz: .8 });
/* bandes de couleur autour des deux bras (d, g = poses) : L = couleurs qui alternent */
function bandes(k, d, g, L, ep = .06) { let n = 0; for (const [v, p] of [[1, d], [-1, g]]) { const [m, f] = POSES[p].map(q => [q[0] * v, q[1], q[2]]), E = [v * EP[0], EP[1], 0]; for (const [a, b, e] of [[E, m, ep], [m, f, ep - .012]]) for (const t of [.3, .72]) barre(k, 'tissu', L[n++ % L.length], a.map((q, i) => mix(q, b[i], t - .12)), a.map((q, i) => mix(q, b[i], t + .12)), e); } }

/* ---------- Le masque de hockey : blanc cassé, trois chevrons rouges, des trous ---------- */
const zM = (x, dy) => .05 + .062 * sqrt(max(0, 1 - (x / .098) ** 2 - (dy / .12) ** 2));
export function masqueHockey(k) {
  k.boule('lisse', '#f6f0e0', .098, 0, T - .005, .05, { n: 14, sy: 1.22, sz: .63 });
  for (const v of [-1, 1]) { k.boule('lisse', '#191420', .023, v * .037, T + .016, zM(.037, .02) - .002, { n: 8, sy: 1.2, sz: .45 }); k.plaque('lisse', '#d0202e', [[-.016, .03], [.016, .03], [0, -.024]], .012, v * .054, T - .052, zM(.054, -.047) + .002, { rz: v * .45 }); }
  k.plaque('lisse', '#d0202e', [[-.02, .036], [.02, .036], [0, -.03]], .012, 0, T + .07, zM(0, .07) + .004, { rx: -.35 });
  for (const [a, b] of [[-.022, -.04], [.022, -.04], [0, -.062], [-.03, -.082], [.03, -.082], [0, -.098], [-.03, .058], [.03, .058]]) k.boule('lisse', '#191420', .0075, a, T + b, zM(a, b), { n: 4 });
  for (const v of [-1, 1]) k.boite('lisse', '#3a3038', .012, .02, .12, v * .096, T, -.02); // la sangle
}
/* Le grand : veste kaki, carrure, coutelas levé… où grille une guimauve */
export function hockey(k, s = 1.5) {
  const V = '#566349'; gens(k, 0, 0, 0, 0, { s, p: 4, ch: 3, c: V, bas: '#37333f', long: true, d: 'leve', g: 'bas' });
  k.dans(0, 0, 0, 0, s, () => {
    k.tour('tissu', V, [[.126, .26], [.124, .4], [.14, .52], [.1, .59]], 10, 0, 0, 0, { sz: .82 }); masqueHockey(k);
    const f = main('leve'); k.pousse(f[0], f[1] - .01, f[2] + .01, 0, 1, .12, -.32); k.cyl('lisse', '#3a2a22', .017, .017, .09, 6, 0, -.04, 0); k.boite('metal', '#e1e6f0', .056, .3, .012, .014, .05, 0); k.boite('lisse', '#fffaf2', .075, .065, .075, .014, .33, 0); k.boite('lisse', '#d9a560', .078, .016, .078, .014, .39, 0); k.tire();
  });
}
/* Il sort du lac, derrière les campeurs, redescend jusqu'aux yeux, et remonte */
export function sortDuLac(k, x, z, ry = 0, s = 1.5, eau = -.12) {
  const g = ancre(k, x, 0, z, ry), q = mobile(17); hockey(q, s); const o = q.groupe(); g.add(o); const bas = eau - .665 * s, haut = eau - .27 * s;
  return { groupe: g, maj: t => { const u = t * .075 % 1, a = lisse(0, .16, u) * (1 - lisse(.72, .88, u)); o.position.y = mix(bas, haut, a) + .012 * sin(t * 2.3); o.rotation.y = .18 * sin(t * .4); } };
}

/* ---------- Le pull rayé rouge et vert, le chapeau mou, le gant à lames ---------- */
export function pullRaye(k, x, y, z, ry = 0, { s = 1.2, assis = false } = {}) {
  const R = '#bb2530', V = '#2f6e3d', B = '#5b3d27'; gens(k, x, y, z, ry, { s, assis, p: 2, ch: 1, c: R, bas: '#4a3a34', long: true, d: 'leve', g: 'pousse' });
  k.dans(x, y, z, ry, s, () => { k.pousse(0, assis ? -.18 : 0, 0);
    for (const yy of [.325, .4, .475]) anneau(k, V, yy); bandes(k, 'leve', 'pousse', [V]);
    k.cyl('tissu', B, .17, .178, .018, 12, 0, T + .05, 0, { rz: .07 }); k.cyl('tissu', B, .084, .102, .1, 10, 0, T + .06, 0); k.cyl('tissu', '#35241a', .103, .104, .026, 10, 0, T + .064, 0);
    const f = main('leve'); k.boule('lisse', '#6b4a2e', .037, f[0], f[1], f[2], { n: 7 }); for (let i = 0; i < 4; i++) { const a = -.5 + i * .33; perche(k, '#dfe4ee', [f[0] + sin(a) * .02, f[1] + .02, f[2] + .01], [f[0] + sin(a) * .12, f[1] + .23 - .025 * Math.abs(i - 1.5), f[2] + .04], .01, .003, 'metal', 4); }
    k.tire(); });
}

/* ---------- Le masque blanc allongé sous sa capuche noire, le téléphone à l'oreille ---------- */
export function masqueBlanc(k, x, y, z, ry = 0, { s = 1.2, assis = false } = {}) {
  const N = '#18141f', n = '#110d17'; gens(k, x, y, z, ry, { s, assis, p: 0, ch: 3, c: N, bas: N, long: true, d: 'leve', g: 'pousse' });
  k.dans(x, y, z, ry, s, () => { k.pousse(0, assis ? -.18 : 0, 0);
    k.tour('tissu', N, assis ? [[.15, .27], [.122, .4], [.112, .5]] : [[.2, .03], [.14, .3], [.112, .5]], 10, 0, 0, 0, { sz: .85 });
    k.boule('tissu', N, .12, 0, T + .012, -.02, { n: 12, sy: 1.12 }); k.cone('tissu', N, .075, .16, 7, 0, T - .02, -.15, { rx: -2.2 }); // la capuche et sa pointe qui retombe
    k.boule('lisse', '#fdfaf4', .079, 0, T - .036, .058, { n: 14, sy: 1.78, sz: .68 });
    for (const v of [-1, 1]) { k.boule('lisse', n, .025, v * .034, T + .012, .104, { n: 8, sy: 1.8, sz: .4, rz: v * .45 }); k.boule('lisse', n, .006, v * .011, T - .035, .112, { n: 4, sy: 1.8 }); }
    k.boule('lisse', n, .021, 0, T - .105, .1, { n: 8, sy: 2.5, sz: .4 });
    for (const v of [-1, 1]) for (let i = 0; i < 3; i++) { const m = POSES[v > 0 ? 'leve' : 'pousse'][0]; k.cone('tissu', N, .022, .1, 4, v * m[0] + (i - 1) * .02, m[1] - .07, m[2] + (i - 1) * .015, { rx: PI }); } // manches en lambeaux
    const f = main('leve'); k.pousse(f[0] - .045, f[1] - .1, f[2] + .03, 0, 1, 0, .3); k.boite('lisse', '#f3ead4', .045, .16, .04); k.boite('lisse', '#3a3446', .03, .07, .008, 0, .05, .02); k.cyl('metal', '#3a3446', .006, .006, .1, 4, .012, .16, 0); k.tire();
    k.tire(); });
}

/* ---------- La poupée rousse en salopette, tricot rayé de toutes les couleurs ---------- */
export function poupee(k, x, y, z, ry = 0, { s = .62, assis = true } = {}) {
  const B = '#3f6fd0', RX = '#ea5318', L = ['#d8303f', '#2f8f5a', '#ffb52e', '#3f6fd0']; gens(k, x, y, z, ry, { s, assis, p: 0, ch: 2, c: '#f6eeda', bas: B, long: true, d: 'leve', g: 'bas' });
  k.dans(x, y, z, ry, s, () => { if (assis) for (const v of [-1, 1]) k.boite('lisse', '#d8303f', .075, .055, .14, v * .055, -.095, .235); else for (const v of [-1, 1]) k.boite('lisse', '#d8303f', .075, .06, .145, v * .053, 0, .02);
    k.pousse(0, assis ? -.18 : 0, 0); bandes(k, 'leve', 'bas', L, .062); anneau(k, L[0], .53, .03); anneau(k, L[1], .49, .03);
    k.cyl('tissu', B, .109, .1, .13, 9, 0, .29, 0, { sz: .82 }); k.boite('tissu', B, .12, .13, .02, 0, .39, .086); for (const v of [-1, 1]) { barre(k, 'tissu', B, [v * .05, .5, .09], [v * .06, .59, .0], .03, .02); barre(k, 'tissu', B, [v * .06, .59, .0], [v * .05, .42, -.09], .03, .02); k.boule('metal', '#ffd23a', .014, v * .045, .5, .1, { n: 5 }); }
    k.boule('lisse', RX, .124, 0, T + .028, -.02, { n: 11, sy: .96 }); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; if (cos(a) > .55) continue; k.cone('lisse', RX, .042, .12, 5, sin(a) * .105, T - .07, cos(a) * .09 - .03, { rx: PI + cos(a) * .45, rz: sin(a) * .45 }); } for (const v of [-1, 0, 1]) k.cone('lisse', RX, .03, .06, 4, v * .05, T + .02, .095, { rx: PI + .5, rz: v * .3 });
    k.tire(); });
}
/* sa boîte de jouet, sans un mot : cadre criard, fenêtre vide */
export function boiteJouet(k, x, y, z, ry = 0, s = 1) { k.dans(x, y, z, ry, s, () => { k.boite('lisse', '#2f6fd0', .3, .44, .13); k.boite('lisse', '#1b2a52', .2, .28, .01, 0, .06, .066); for (const v of [-1, 1]) k.boite('lisse', '#ffd23a', .03, .3, .012, v * .115, .05, .068); k.boite('lisse', '#d8303f', .3, .08, .014, 0, .35, .066); k.boite('lisse', '#d8303f', .26, .03, .014, 0, .02, .066); for (let i = 0; i < 4; i++) k.boule('lisse', ['#ffd23a', '#2f8f5a', '#ffffff', '#ff8a1f'][i], .017, -.09 + i * .06, .39, .075, { n: 6, sz: .4 }); }); }

/* ---------- Les deux jumelles : robe bleu pâle, ruban rose, chaussettes blanches, main dans la main ---------- */
export function jumelles(k, x, y, z, ry = 0, s = .82) {
  k.dans(x, y, z, ry, 1, () => { for (const v of [-1, 1]) { const X = v * .152 * s; gens(k, X, 0, 0, 0, { s, p: 0, ch: 1, c: '#8fc6ee', c2: '#f5a3c0', robe: true });
    k.dans(X, 0, 0, 0, s, () => { for (const w of [-1, 1]) { k.cyl('lisse', '#ffffff', .037, .035, .14, 6, w * .052, .04, 0); k.boite('lisse', '#221a22', .07, .05, .14, w * .053, 0, .02); } k.cyl('lisse', '#ffffff', .05, .075, .03, 8, 0, .572, 0, { sz: .85 }); k.cyl('tissu', '#f5a3c0', .012, .012, .05, 5, .04, T + .09, .03, { rz: .5 }); for (const w of [-1, 1]) k.boule('tissu', '#8fc6ee', .05, w * .1, .53, 0, { n: 7 }); }); } });
}

/* ---------- L'enfant au ciré jaune, capuche relevée, penché vers la bouche d'égout ---------- */
export function cire(k, x, y, z, ry = 0, { s = .7, penche = .32 } = {}) {
  const J = '#ffd21e'; k.pousse(x, y, z, ry, 1, penche); gens(k, 0, 0, 0, 0, { s, p: 0, ch: 1, c: J, bas: '#3d5a8a', long: true, d: 'pousse', g: 'pousse' });
  k.dans(0, 0, 0, 0, s, () => { k.tour('tissu', J, [[.165, .14], [.128, .32], [.11, .5]], 10, 0, 0, 0, { sz: .86 }); k.boule('tissu', J, .127, 0, T + .012, -.046, { n: 12, sy: 1.06 }); k.cone('tissu', J, .06, .1, 6, 0, T + .09, -.1, { rx: -1.2 }); for (const v of [-1, 1]) k.boite('lisse', '#3f9a5a', .078, .12, .145, v * .053, 0, .02); });
  k.tire();
}

/* ---------- La fille du puits : robe blanche, longs cheveux noirs qui cachent tout. Elle monte, se penche sur la margelle, redescend. ---------- */
export function filleDuPuits(k, x, y, z, ry = 0, s = 1.25) {
  const g = ancre(k, x, y, z, ry), q = mobile(13), N = '#16121b', W = '#f6f3f6'; gens(q, 0, -.3 * s, 0, 0, { s, p: 0, ch: 3, c: W, bas: W, long: true, d: 'pousse', g: 'pousse' });
  q.dans(0, -.3 * s, 0, 0, s, () => { q.tour('tissu', W, [[.16, .0], [.125, .2], [.104, .34]], 9, 0, 0, 0, { sz: .85 }); for (const v of [-1, 1]) q.boule('tissu', W, .052, v * .1, .535, 0, { n: 7 });
    q.boule('lisse', N, .112, 0, T + .014, -.004, { n: 11, sy: 1.08 }); q.tour('lisse', N, [[.1, .6], [.108, .68], [.1, .76]], 10, 0, 0, .004); // la tête n'est que cheveux
    for (let i = 0; i < 7; i++) { const u = (i - 3) / 3; q.cone('lisse', N, .036, .3 + .05 * cos(i * 2.1), 4, u * .075, .4 - .03 * cos(i * 2.1), .088 - .03 * u * u, { rx: PI }); } // les mèches tombent devant le visage, jusqu'à la poitrine
    for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; q.cone('lisse', N, .04, .36, 4, u * .08, .28, -.085 + .02 * u * u, { rx: PI }); } });
  const o = q.groupe(); g.add(o); return { groupe: g, maj: t => { const u = lisse(.12, .88, .5 + .5 * sin(t * .42)); o.position.y = mix(-.46, .04, u) * s; o.rotation.x = .5 * u; o.rotation.y = .1 * sin(t * .9) * u; } };
}
