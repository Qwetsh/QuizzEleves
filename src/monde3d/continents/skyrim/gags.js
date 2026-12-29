/* LES CLINS D'ŒIL : petites scènes drôles que reconnaîtront les joueurs du genre (situations seulement, tout est dessiné pour l'île).
   Le géant et l'aventurier volant, le porteur surchargé, la poule sacrée, la charrette du réveil, « c'était sûrement le vent », la brioche volée, le messager. */
import { THREE, Kit, PI, TAU, sin, cos, abs, max, min, mix, lisse, borne, coul, allege, N, barre, perche, tronc, rev, memoireNord } from './outils.js';
import { nordique, epee, hache, fourche, balai, torche, lance, arc, carquois, fleche, bouclier, tore } from './gens.js';
import { sculpter, ell, seg3, chaine, boule, poser } from '../corps_humain_sante/sculpt.js';
import { fromage } from './clins.js'; import { poule } from './village.js';
import { respire } from '../../socle/respire.js';
const roue = (k, x, y, z, r) => { tore(k, 'bois', '#5a3a24', r, .035, x, y, z, { n: 18 }); k.cyl('bois', '#6d4630', .06, .06, .09, 8, x, y, z - .045, { rx: PI / 2 }); for (let i = 0; i < 4; i++) k.boite('bois', '#6d4630', .035, r * 2 - .04, .03, x, y - r + .02, z, 0, 0, i * PI / 4 + .2); };
const corde = (k, x, y, z, r, t = {}) => tore(k, 'tissu', '#c9ab74', r, .011, x, y, z, { n: 9, ...t });
export const parchemin = (k, c = '#efe0b8') => { k.boite('tissu', c, .17, .2, .008, -.09, -.02, .035, 0, -.45); for (let i = 0; i < 4; i++) k.boite('lisse', '#5a4632', .11, .008, .004, -.09, .025 + i * .038, .037 - i * .017, 0, -.45); };

/* --- « Vous ne pouvez plus courir » : un aventurier plié sous tout ce qu'il a ramassé --- */
export function surcharge(k) {
  nordique(k, 0, 0, 0, 0, { tenue: 'fourrure', p: 0, ch: 1, barbe: 'courte', casque: 'cornes', jambes: 'ferme', penche: .62, hoche: -.5, d: 'charge', g: 'charge', s: 1.12 });
  const f = k.fins || k; if (f !== k) k.boule('lisse', '#5a4632', .3, 0, .98, -.06, { n: 7 }); // l'ombre du sac
  f.dans(0, .98, -.06, .1, 1, () => {
    f.boule('tissu', '#a5845a', .36, 0, 0, 0, { n: 13, sy: .92, sx: 1.15 }); for (const a of [0, 1.1]) tore(f, 'tissu', '#5a3f2a', .375, .016, 0, 0, 0, { ry: a, n: 18, sy: .92 }); tore(f, 'tissu', '#5a3f2a', .4, .016, 0, .02, 0, { rx: PI / 2, n: 18 });
    for (const [x, y, z, a, b] of [[-.3, .12, .06, .75, .1], [-.2, .2, -.12, .42, -.25], [.32, .1, -.05, -.8, .1]]) f.penche(x, y, z, b, 0, a, () => { f.pousse(0, .12, 0); epee(f, .44); f.tire(); }); f.penche(.18, .2, -.1, -.2, .5, -.38, () => hache(f, .62, true)); f.penche(.05, .2, -.22, -.5, 0, .1, () => balai(f, .72)); f.penche(-.05, .15, -.2, -.2, 0, .55, () => lance(f, 1.0));
    f.penche(.36, -.02, .16, 0, 1.0, 0, () => bouclier(f, '#7a4a34', '#caa66a', .19)); f.penche(-.37, -.06, .14, 0, -1.0, .3, () => bouclier(f, '#4f6478', '#8f99a5', .18)); fromage(f, .02, .3, .02, .22, .5); fromage(f, .04, .41, .0, .18, 2.2); fromage(f, .0, .5, .02, .13, 4);
    for (const [x, y, z, r] of [[.24, -.3, .2, .3], [-.22, -.32, .18, -.4], [0, -.34, .27, 0]]) f.penche(x, y, z, .2, 0, r, () => { f.cyl('planches', '#a8713f', .085, .068, .13, 9, 0, -.06, 0); tore(f, 'metal', '#4a4f5e', .083, .008, 0, .05, 0, { rx: PI / 2, n: 9 }); }); // les seaux qui pendent
    f.boule('os', '#efe4ca', .075, .25, .26, .16, { n: 9 }); f.boite('os', '#efe4ca', .07, .05, .06, .25, .17, .2); for (const v of [-1, 1]) f.boule('lisse', '#2a201c', .017, .25 + v * .028, .265, .226, { n: 5 }); // un crâne, « au cas où »
    f.boite('tissu', '#7a2f3a', .2, .06, .15, -.24, .26, .1, .4, 0, .2); f.boite('tissu', '#3f5a4a', .18, .05, .14, -.25, .32, .09, .1, 0, .2); f.boule('lisse', '#8fae54', .08, -.1, .3, .24, { n: 8, sy: .85 }); });
  fromage(f, .52, .02, -.62, .13, 1); f.penche(-.42, .03, -.55, PI / 2, 0, .8, () => epee(f, .4)); f.boule('lisse', '#8fae54', .07, .1, .07, -.85, { n: 7 }); // ce qui tombe derrière lui
}

/* --- La poule sacrée : elle porte plainte, tout le hameau a sorti les fourches ; le coupable est sur le toit du puits --- */
export async function plainte(k, p) {
  const [cx, cy, cz] = p(-11.9, 8.5); await respire(); nordique(k, cx - .05, cy + 1.6, cz + .02, .55, { tenue: 'fer', p: 4, ch: 0, casque: 'cornes', jambes: 'accroupi', d: 'haut', g: 'haut', s: 1.0 });
  const vers = (x, z) => Math.atan2(cx - x, cz - z), poste = (x, z, o) => nordique(k, ...p(x, z), vers(x, z), o);
  await respire(); poste(-13.05, 8.75, { c: '#8f7a56', gilet: '#6d4a3a', robe: true, tresse: true, ch: 4, casque: 'fichu', bonnet: '#8a5a48', d: 'haut', tient: fourche, g: 'poing' });
  await respire(); poste(-12.75, 7.55, { c: '#6f6a52', gilet: '#54432f', barbe: 'longue', ch: 5, bonnet: '#5f4a38', p: 1, d: 'haut', tient: torche, g: 'hanche' });
  await respire(); poste(-11.35, 7.35, { tenue: 'garde', c: '#a3803f', d: 'arme', tient: lance, g: 'montre' }); await respire(); poste(-10.7, 8.35, { tenue: 'forgeron', c: '#7d6a4e', p: 1, ch: 2, barbe: 'fourche', coif: 'crete', d: 'haut', tient: q => fourche(q, .7) }); await respire(); poste(-10.85, 9.35, { c: '#5f7452', enfant: true, ch: 2, d: 'haut', tient: q => balai(q, .8) });
  await respire(); k.dans(...p(-12.0, 9.75), .25, 1.75, () => { poule(k, 0, 0, 0, 0, '#c8743f', 1); for (const a of [-.6, .6]) k.boite('tissu', '#fffdf6', .055, .016, .012, .012, .305, .152, .2, 0, a); tore(k, 'tissu', '#fffdf6', .06, .016, 0, .2, .085, { rx: PI / 2 - .5, n: 10 }); for (const v of [-1, 1]) barre(k, 'lisse', '#3a2418', [v * .018, .312, .152], [v * .042, .328, .135], .008); }); // pansement, écharpe et sourcils froncés
}

/* --- La charrette : « Hé, toi ! Tu es enfin réveillé ? » Avance vers +x --- */
function poney(k) {
  const F = k.fins || k, S = coul('#6f4a32'), V = coul('#94694a'), B = coul('#3a271c'); poser(F, 'lisse', memoireNord('poney' + allege(), () => { const L = [ell(0, .78, 0, .45, .24, .2, { k: .1 }), ell(.36, .8, 0, .18, .25, .18, { k: .1 }), ell(-.36, .83, 0, .22, .24, .2, { k: .1 }), ...chaine([[.42, .92, 0, .17], [.62, 1.1, 0, .13], [.74, 1.2, 0, .11]], { k: .08 }), ...chaine([[.78, 1.2, 0, .115], [.98, 1.05, 0, .08], [1.06, .98, 0, .07]], { k: .06 })]; for (const v of [-1, 1]) L.push(...chaine([[.36, .62, v * .1, .1], [.36, .34, v * .1, .06], [.36, .06, v * .1, .065]], { k: .06 }), ...chaine([[-.38, .64, v * .11, .13], [-.42, .36, v * .11, .065], [-.38, .06, v * .11, .065]], { k: .06 }), ...chaine([[.7, 1.28, v * .06, .035], [.71, 1.42, v * .07, .015]], { k: .03 }));
    const t = new THREE.Color(); return sculpter({ min: [-.66, -.03, -.3], max: [1.2, 1.48, .3], pas: .07, F: L, leger: 1.4, teinte: (x, y, z, n) => t.copy(S).lerp(V, .6 * lisse(0, .9, n[1])).lerp(B, .85 * lisse(.3, .14, y) + .5 * lisse(.95, 1.05, x)) }); }));
  if (F !== k) { k.boule('lisse', '#3a271c', .19, 0, .78, 0, { n: 6, sx: 2.6 }); barre(k, 'lisse', '#3a271c', [.4, .9, 0], [.75, 1.18, 0], .12); for (const x of [.36, -.4]) for (const v of [-1, 1]) k.boite('lisse', '#3a271c', .07, .55, .07, x, .02, v * .1); }
  for (let i = 0; i < 7; i++) { const u = i / 6; F.boite('lisse', '#33231a', .11, .14, .05, mix(.4, .74, u), mix(1.02, 1.28, u), 0, 0, 0, .6); } tronc(F, '#33231a', [[-.56, .9, 0], [-.7, .72, 0], [-.68, .36, 0]], .06, .025, { n: 6, cotes: 6, matiere: 'lisse' }); for (const v of [-1, 1]) F.boule('lisse', '#120d0b', .02, .84, 1.2, v * .092, { n: 5 }); F.tore('lisse', '#4a2f1e', .19, .03, .5, .95, 0, { ry: PI / 2, rx: 0, rz: .6, n: 12 });
}
export function charrette(k) {
  k.boite('planches', '#8a6240', 1.5, .06, .84, 0, .46, 0); for (const x of [-.42, .42]) k.boite('bois', '#5a3a24', .07, .07, .95, x, .38, 0); for (const v of [-1, 1]) { for (const x of [-.5, .48]) roue(k, x, .32, v * .5, .3); for (const x of [-.72, -.25, .25, .72]) k.boite('bois', '#5a3a24', .05, v < 0 ? .42 : .2, .05, x, .5, v * .4); k.boite('planches', '#7a5434', 1.52, .08, .035, 0, v < 0 ? .84 : .62, v * .42); if (v < 0) k.boite('planches', '#7a5434', 1.52, .08, .035, 0, .68, v * .42); perche(k, '#6d4630', [.7, .46, v * .3], [2.1, .66, v * .24], .025, .02, 'bois', 6); }
  k.boite('planches', '#7a5434', 1.4, .13, .26, 0, .52, -.24); k.boite('planches', '#7a5434', .26, .24, .8, .66, .52, 0);
  k.dans(1.45, 0, 0, 0, .92, () => poney(k)); nordique(k, .66, .64, .02, PI / 2, { tenue: 'legion', c: '#7f3a2c', p: 1, jambes: 'assis', d: 'pousse', g: 'pousse', s: 1.0 }); for (const v of [-1, 1]) perche(k, '#3a261a', [.92, 1.04, v * .1], [2.35, 1.0, v * .09], .008, .008, 'lisse', 3);
  /* sur le banc : le dormeur, son voisin bavard, le chef bâillonné */
  const lie = { jambes: 'assis', d: 'lie', g: 'lie', s: 1.0 }, noeud = q => corde(q, -.028, 0, 0, .04, { ry: PI / 2 });
  nordique(k, -.5, .5, -.2, .1, { ...lie, c: '#8d7f64', pieds: true, bas: '#6a5c48', p: 0, ch: 1, coif: 'court', dort: true, hoche: .36, penche: .16, tient: noeud }); nordique(k, -.06, .5, -.2, -.45, { ...lie, tenue: 'rebelle', c: '#46617c', p: 4, ch: 4, coif: 'long', barbe: 'fourche', regard: -.5, tient: noeud });
  nordique(k, .37, .5, -.2, .1, { ...lie, tenue: 'fourrure', manche: 'longue', c: '#4a4038', manteau: 2, fourrure: '#8d7358', p: 0, ch: 2, coif: 'long', barbe: 'courte', tient: noeud, surtete: (q, f) => tore(f, 'lisse', '#a89878', .083, .017, 0, -.044, .004, { rx: PI / 2 + .1, n: 14 }) });
  const e = k.eclat; k.eclat = 1.1; for (const [x, y, s, a] of [[-.52, 1.42, .13, .15], [-.68, 1.62, .18, -.1], [-.9, 1.87, .25, .12]]) k.plaque('lumineux', '#eaf6ff', [[0, 1], [1, 1], [1, .76], [.36, .22], [1, .22], [1, 0], [0, 0], [0, .24], [.64, .78], [0, .78]].map(([u, v]) => [(u - .5) * s, v * s]), .03, x, y, 0, { rz: a }); k.eclat = e;
}

/* --- « C'était sûrement le vent » : une flèche dans le casque, et l'archer accroupi à un mètre derrière son tonneau --- */
export function vent(k) {
  nordique(k, .35, 0, .1, .1, { tenue: 'fourrure', p: 1, ch: 0, barbe: 'courte', casque: 'cuir', d: 'nuque', g: 'hanche', regard: .2, s: 1.12, surtete: q => k.penche(0, .05, -.01, .12, 0, 1.25, () => { k.pousse(0, -.15, 0); fleche(k, .44, '#d8402f'); k.cone('metal', '#c3cad6', .02, .06, 4, 0, 0, 0, { rx: PI }); k.tire(); }) });
  k.cyl('planches', '#8f5f38', .19, .19, .44, 11, -.52, 0, .16); for (const y of [.08, .33]) tore(k, 'metal', '#4a4f5e', .193, .012, -.52, y, .16, { rx: PI / 2, n: 14 });
  nordique(k, -1.0, 0, .06, PI / 2 - .25, { c: '#4d5a40', bas: '#4a4033', capuche: '#4a5a3c', p: 0, ch: 1, jambes: 'accroupi', penche: .3, hoche: -.25, d: 'arme', tient: arc, g: 'poing', dos: carquois, s: 1.05 });
  const e = k.eclat; k.eclat = 1.0; k.dans(-1.0, 1.02, .06, 0, 1, () => { const O = [], n = 10; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; O.push([u * .19, -.09 * (1 - u * u)]); } for (let i = n; i >= 0; i--) { const u = i / n * 2 - 1; O.push([u * .19, -.09 * (1 - u * u) + .035]); } k.plaque('lumineux', '#eaf6ff', O, .02); for (const a of [-.9, -.45, 0, .45, .9]) k.boite('lumineux', '#eaf6ff', .02, .055, .02, sin(a) * .15, -.115 - .045 * cos(a) + .02, 0, 0, 0, a); }); k.eclat = e; // l'œil fermé : personne ne l'a vu
}

/* --- La brioche volée --- */
const brioche = (k, s = 1) => { tore(k, 'lisse', '#b8722f', .1 * s, .065 * s, 0, .06 * s, 0, { rx: PI / 2, n: 14 }); tore(k, 'lisse', '#fffaf0', .098 * s, .05 * s, 0, .088 * s, 0, { rx: PI / 2, n: 14 }); for (let i = 0; i < 7; i++) { const a = i * .9; k.boule('lisse', '#fffaf0', .028 * s, cos(a) * .15 * s, .06 * s, sin(a) * .15 * s, { n: 5, sy: 1.5 }); } };
export function gourmand(k) {
  nordique(k, .75, 0, .1, PI / 2 + .35, { c: '#7a5f8a', enfant: true, ch: 2, jambes: 'court', penche: .18, d: 'haut', g: 'haut', s: 1.15 }); k.dans(.79, .82, .115, 0, 1.15, () => brioche(k));
  nordique(k, -.55, 0, 0, .45, { tenue: 'garde', c: '#a3803f', d: 'porte', g: 'haut', penche: .1, hoche: .3, s: 1.08, tient: q => { q.cyl('metal', '#c3cad6', .1, .07, .018, 12, -.04, .02, .07); for (const [x, z] of [[-.07, .05], [0, .1], [-.03, .03]]) q.boule('lisse', '#d99a4f', .011, x, .045, z, { n: 4 }); } });
}

/* --- Le messager : il court depuis le bout du monde, votre lettre à la main --- */
export const messager = k => { nordique(k, 0, 0, 0, 0, { c: '#7d6a4a', gilet: '#5d4630', bonnet: '#6a4a30', p: 0, ch: 2, jambes: 'court', penche: .26, hoche: -.2, d: 'haut', g: 'montre', baudrier: true, s: 1.08, tient: q => { q.boite('tissu', '#fbf0d2', .19, .13, .012, 0, .02, 0, 0, 0, .15); q.boule('lisse', '#c0302a', .024, -.01, .085, .01, { n: 6, sz: .5 }); } }); k.dans(-.02, .3, -.16, .2, 1, () => { k.boite('lisse', '#7a5434', .2, .16, .08, 0, 0, 0); for (const x of [-.05, .02, .07]) k.boite('tissu', '#fbf0d2', .06, .07, .01, x, .13, 0, .1, 0, x * 3); }); };

/* --- Le géant garde ses mammouths : un coup de massue, et l'aventurier fait un tour dans le ciel. Deux juges notent la figure --- */
export const GEANT = [12.6, 7.4], FOIN = [15.45, 8.5], DEPART = [14.75, 9.5]; const FACE = .75, CYCLE = 15, FRAPPE = 3.0;
export async function meule(k, H) { await respire(); k.dans(FOIN[0], H(...FOIN) - .05, FOIN[1], .4, 1, () => { rev(k, 'chaume', '#dcb85c', [[.8, -.3], [.75, 0], [.66, .2], [.5, .4], [.29, .54], [.16, .47]], 15, 0, 0, 0, { sz: .92 }); for (let i = 0; i < 46; i++) { const a = i * 2.4, u = (i % 9) / 9, r = mix(.64, .24, u), y = mix(.1, .56, u); perche(k, ['#f0d488', '#c09a48', '#e0bd68'][i % 3], [r * .9 * cos(a), y, r * .85 * sin(a)], [(r + .13) * cos(a + .25), y + .05 + .1 * sin(i * 3.1), (r + .13) * sin(a + .25) * .95], .012, .005, 'tissu', 3); } }); await respire(); for (let i = 0; i < 9; i++) { await respire(); const a = i * 2.1, x = FOIN[0] + (.82 + .05 * (i % 3)) * cos(a), z = FOIN[1] + .8 * sin(a); k.boite('tissu', '#d9b85c', .2, .012, .014, x, H(x, z) + .01, z, a * 3); } }
export async function juges(k, p) { const note = (n, c) => q => { q.boite('tissu', '#fffaf0', .24, .2, .014, .0, .02, .02); for (const s of n) q.boite('lisse', c, s[2], s[3], .01, s[0], .02 + s[1], .031); }, neuf = [[0, .145, .1, .024], [0, .085, .1, .024], [0, .03, .1, .024], [-.04, .1, .024, .06], [.04, .035, .024, .13]], dix = [[-.062, .03, .026, .14], [.0, .03, .024, .14], [.07, .03, .024, .14], [.035, .146, .09, .024], [.035, .03, .09, .024]];
  await respire(); nordique(k, ...p(12.1, 10.0), .3, { tenue: 'forgeron', tablier: null, gilet: '#5d4630', c: '#7d6a4e', race: 'orque', coif: 'crete', ch: 3, d: 'haut', tient: note(neuf, '#a83226'), g: 'hanche' }); await respire(); nordique(k, ...p(12.85, 10.15), .15, { tenue: 'mage', c: '#4a5270', race: 'elfe', ch: 4, coif: 'long', d: 'haut', tient: note(dix, '#2f5a7a') }); }
export function geant(k, H) {
  const y0 = H(...GEANT) - .04, S = 2.75, o = { tenue: 'fourrure', geant: true, p: 5, peau: '#a5988a', ch: 5, coif: 'long', barbe: 'longue', brassard: '#6a4a34', cuirasse: null, baudrier: true, fourrure: '#7d6248', bas: '#a5988a', pieds: true, t: .84 };
  nordique(k, GEANT[0], y0, GEANT[1], FACE, { ...o, s: S, jambes: 'ferme', partie: 'bas' });
  const FOND = { tissu: 'lisse', metal: 'lisse', bois: 'lisse', os: 'lisse' }, seul = q => { const m = q.groupe().children[0]; m.userData.vif = true; m.frustumCulled = false; return m; };
  const a = new Kit(5).fondre(FOND); nordique(a, 0, 0, 0, 0, { ...o, s: S, partie: 'haut', d: [[.17, .45, .14], [.05, .42, .27]], g: [[.16, .43, .15], [.0, .4, .26]] });
  a.penche(.12, 1.14, .73, 1.25, .15, 0, () => { a.cyl('lisse', '#6d4a30', .085, .05, 1.35, 8, 0, -.25, 0); a.boule('lisse', '#8d929c', .24, 0, 1.18, 0, { n: 9, sy: 1.15 }); for (let i = 0; i < 7; i++) { const b = i * .9; a.penche(cos(b) * .18, 1.18 + .1 * sin(i * 2), sin(b) * .18, sin(b) * 1.4, 0, -cos(b) * 1.4, () => a.cone('lisse', '#efe2c4', .045, .16, 5, 0, 0, 0)); } tore(a, 'lisse', '#4a3324', .1, .025, 0, .92, 0, { rx: PI / 2, n: 10 }); });
  const haut = seul(a), b = new Kit(6).fondre(FOND); nordique(b, 0, -.42, 0, 0, { tenue: 'fer', p: 0, ch: 1, barbe: 'courte', casque: 'cornes', jambes: 'court', d: 'haut', tient: q => epee(q, .36), g: 'montre', s: 1.02 }); const heros = seul(b);
  const c = new Kit(7), P = []; for (let i = 0; i < 16; i++) { const q = i / 16 * TAU, r = i % 2 ? .09 : i % 4 ? .26 : .5; P.push([sin(q) * r, cos(q) * r]); } c.eclat = 2.4; c.plaque('lumineux', '#fff6d8', P, .03); const etoile = c.groupe().children[0]; etoile.frustumCulled = false; etoile.userData.vif = true;
  haut.position.set(GEANT[0], y0, GEANT[1]); const G = new THREE.Group(); G.add(haut, heros, etoile); G.userData.vif = true;
  const V = (x, z, y) => new THREE.Vector3(x, H(x, z) + y, z), dep = V(...DEPART, .42), choc = V(13.9, 8.65, .5), ciel = new THREE.Vector3(22.5, 9.2, -1), foin = V(...FOIN, .66), m = new THREE.Vector3();
  const maj = t => {
    const T = t % CYCLE, arme = lisse(1.2, 2.5, T) * (1 - lisse(FRAPPE - .3, FRAPPE + .02, T)), suit = lisse(FRAPPE - .3, FRAPPE + .12, T) * (1 - lisse(FRAPPE + .9, FRAPPE + 2.4, T)); haut.rotation.set(-.06 * arme + .1 * suit, FACE - 1.25 * arme + .5 * suit + .04 * sin(t * 1.3), .02 * sin(t * .9), 'YXZ');
    let e = 1; heros.visible = true; etoile.visible = false; heros.rotation.order = 'YXZ';
    if (T < FRAPPE) { const u = T / FRAPPE; heros.position.lerpVectors(dep, choc, u); heros.position.y = H(heros.position.x, heros.position.z) + .43 + .07 * abs(sin(T * 11)); heros.rotation.set(.05, Math.atan2(choc.x - dep.x, choc.z - dep.z), .09 * sin(T * 11)); }
    else if (T < 5.4) { const u = (T - FRAPPE) / 2.4; heros.position.lerpVectors(choc, ciel, u ** .82); heros.position.y += 1.6 * sin(u * PI); heros.rotation.set(T * 8, 1.2, T * 4.4); e = 1 - .72 * u * u; }
    else if (T < 8.2) { heros.visible = false; etoile.visible = T < 6.5; const u = borne((T - 5.4) / 1.1); etoile.position.copy(ciel); etoile.rotation.z = u * 2.2; etoile.scale.setScalar(1.5 * sin(u * PI) + .001); }
    else if (T < 9.3) { const u = (T - 8.2) / 1.1; heros.position.copy(foin); heros.position.y += 11 * (1 - u * u); heros.rotation.set(PI, 1.2 + 6 * (1 - u), 0); }
    else if (T < 12.6) { const u = T - 9.3, g = lisse(.3, .6, u) * (1 - lisse(2.8, 3.2, u)); heros.position.copy(foin); heros.position.y += -.1 + .05 * exp2(u) + .02 * g * abs(sin(t * 13)); heros.rotation.set(PI + .16 * g * sin(t * 15), 1.2 + .4 * g * sin(t * 4), .24 * g * sin(t * 12)); }
    else if (T < 13.2) { const u = (T - 12.6) / .6; m.set(14.95, 0, 9.05); m.y = H(m.x, m.z) + .43; heros.position.lerpVectors(foin, m, u); heros.position.y += .9 * sin(u * PI); heros.rotation.set(PI * (1 - u), 1.2 - 1.6 * u, 0); }
    else { const u = (T - 13.2) / (CYCLE - 13.2); heros.position.set(mix(14.95, DEPART[0], u), 0, mix(9.05, DEPART[1], u)); heros.position.y = H(heros.position.x, heros.position.z) + .43 + .05 * abs(sin(T * 10)); heros.rotation.set(.05, -.4 - 1.95 * lisse(.35, 1, u), .08 * sin(T * 10)); }
    heros.scale.setScalar(e);
  };
  return { groupe: G, maj };
}
const exp2 = u => sin(u * 24) * Math.exp(-u * 6);
