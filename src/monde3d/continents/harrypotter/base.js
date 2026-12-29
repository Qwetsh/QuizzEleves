/* Outils de l'île : ceux des autres îles, la palette, les toits-chapeaux, les fenêtres et les petits groupes mobiles. */
export * from '../villes_monuments/communs.js';
import { THREE, Kit, PI, TAU, sin, cos, abs, max, min, mix, lisse, coul, allege, rev, vitre, archivolte, barre, perche, nappe, tronc, ancre } from '../villes_monuments/communs.js';
import { memoire } from '../../socle/memoire.js';
export { sculpter, ell, seg3, chaine, boule, libre, poser, tuyau } from '../corps_humain_sante/sculpt.js';
export { sansOmbre } from '../skyrim/gens.js';
const S = memoire({}); export const garde = (cle, f) => S[cle + (allege() ? 'a' : '')] ||= f();
export const M = { miel: '#ecc98a', miel2: '#cfa465', miel3: '#f8e6b8', ombre: '#a98a68', ardoise: '#3d4d85', ardoise2: '#5a6cab', nuit: '#2b3463', or: '#ffc04d', cuivre: '#dd7d3f', cuivre2: '#a8522a', violet: '#8a55c8', lilas: '#cdb0f5', rouge: '#d5463a', sarcelle: '#1f8a94', menthe: '#7fd6b4', bois: '#8a5a38', boisC: '#b98250', boisF: '#54351f', vitre: '#ffc766', lin: '#fbf1dc', ocre: '#e59a35', vert: '#3f8a4a', noir: '#241c2c' };
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
/* Groupe mobile : tout fondu en une matière (un seul maillage), marqué « vif » pour que le jeu ne le soude pas au décor */
const FONDU = { tissu: 'lisse', bois: 'lisse', planches: 'lisse', metal: 'lisse', platre: 'lisse', pierre: 'lisse', ecorce: 'lisse', chaume: 'lisse', os: 'lisse', roche: 'lisse', ardoise: 'lisse', tuile: 'lisse', feuille: 'lisse', cristal: 'lisse' };
export function mobile(f, { ombre = true, graine = 3, garder = {} } = {}) { const k = new Kit(graine); k.eclat = 1.35; k.fondre({ ...FONDU, ...garder }); f(k); const g = k.groupe({ ombre }); g.userData.vif = true; return g; }
export const sous = (parent, x = 0, y = 0, z = 0, ...enfants) => { const g = new THREE.Group(); g.position.set(x, y, z); g.userData.vif = true; for (const e of enfants) g.add(e); parent?.add(g); return g; };
/* Toit-chapeau : un cône large au bord, creusé, dont la pointe se courbe (dx, dz) ; rend la position de la pointe */
export function chapeau(k, c, r, h, dx = 0, dz = 0, { m = 'ardoise', bord = .22, n = 20, nu = 12, y = 0, creux = .72, tombe = 0 } = {}) {
  const f = (u, v) => { const a = v * TAU, q = u < .1 ? mix(r + bord, r * .97, u / .1) : r * .97 * (1 - (u - .1) / .9) ** (creux < 1 ? 1 / creux : 1) + .012, t = max(0, u - .25) / .75, yy = u < .1 ? mix(-.12, .1, u / .1) : .1 + h * (u - .1) / .9 - tombe * t ** 3; return [cos(a) * q + dx * t ** 2.1, y + yy, sin(a) * q + dz * t ** 2.1]; };
  k.add(m, nappe(f, allege() ? 7 : nu, allege() ? 10 : n), c); k.cyl('planches', M.boisF, r * .99, r + bord - .02, .05, n, 0, y - .16, 0); return [dx, y + .1 + h - tombe, dz];
}
/* Fenêtre allumée à encadrement ; repère : façade z = 0 */
export function fenetre(k, lo, hs, x = 0, y = 0, z = 0, { type = 'plein', c = M.vitre, cadre = M.miel3, croix = true, appui = true, e = 1.15 } = {}) {
  k.pousse(x, y, z); const E = k.eclat; k.eclat = e; vitre(k, 'lumineux', c, lo, hs, type, 0, 0, .015); k.eclat = E; archivolte(k, 'platre', cadre, lo, hs, type, .06, .06);
  if (croix) { k.boite('bois', M.boisF, .025, hs + lo * .45, .025, 0, 0, .025); k.boite('bois', M.boisF, lo, .025, .025, 0, hs * .62, .025); } if (appui) k.boite('platre', cadre, lo + .2, .055, .12, 0, -.055, .04); k.tire();
}
/* Porte de bois à ferrures, dans son arche */
export function porte(k, lo, hs, x = 0, y = 0, z = 0, { c = M.rouge, cadre = M.miel3, type = 'plein' } = {}) { k.pousse(x, y, z); vitre(k, 'planches', c, lo, hs, type, 0, 0, .02); archivolte(k, 'platre', cadre, lo, hs, type, .08, .09); for (const h of [.25, .72]) k.boite('metal', '#3d3a4a', lo * .72, .03, .02, -lo * .08, hs * h, .03); k.boule('metal', M.or, .032, lo * .32, hs * .55, .05, { n: 6 }); k.boite('pierre', M.miel2, lo + .34, .08, .3, 0, -.08, .12); k.tire(); }
/* Lanterne suspendue */
export function lanterne(k, x, y, z, s = 1, c = '#ffd27a') { k.dans(x, y, z, 0, s, () => { k.cyl('metal', '#3d3a4a', .03, .09, .05, 6, 0, .16, 0); k.cyl('lumineux', c, .07, .055, .15, 6, 0, .01, 0); k.cyl('metal', '#3d3a4a', .07, .05, .025, 6, 0, -.015, 0); k.tore('metal', '#3d3a4a', .03, .008, 0, .235, 0, { n: 8 }); }); }
export const anneauF = (k, m, c, R, r, x = 0, y = 0, z = 0, t = {}) => { const n = max(6, Math.round((t.n || 14) * (allege() ? .7 : 1))), q = (r / R).toFixed(2); return k.add(m, garde(`an${q}|${n}`, () => new THREE.TorusGeometry(1, +q, 5, n)), c, { ...t, x, y, z, sx: R, sy: R, sz: R }); };
/* Étoile à cinq branches, plate, face vers +z */
export const etoile = (k, m, c, R, x, y, z, e = .04, t = {}) => k.plaque(m, c, Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + i * PI / 5, r = i % 2 ? R * .46 : R; return [cos(a) * r, sin(a) * r]; }), e, x, y, z, t);
/* Croissant de lune plat et bombé, ouvert vers le haut */
/* Groupe mobile posé au repère courant du kit, rotation et échelle comprises */
export const ancrer = (k, x = 0, y = 0, z = 0) => { const g = ancre(k, x, y, z); g.userData.vif = true; return g; };
