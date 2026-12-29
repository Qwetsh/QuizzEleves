/* LE LAC ET LES TROIS COLLINES : le paysage que tout le monde photographie, et son monstre, toujours flou. Trois professionnels et leurs téléobjectifs n'ont que des taches ; la grand-mère, au réflexe parfait, a la seule photo nette.
   Au premier plan, un cadre vide quadrillé de trois sur trois : vu de face, il range les collines selon la règle des tiers. */
import { THREE, T, PI, TAU, sin, cos, mix, rev, tore, barre, perche, ancre, mobile, trepied, reflex, chambre, fonce, tour, fen, lisse, cadre, tirage, paysage, pastille, pave, poly, voile, poser, coul, fbm, garde } from './base.js';
import { personne, enMain } from './gens.js';
import { monstreG, monstre } from './betes.js';
import { COLLINES, LAC } from './plan.js';
import { feuillage } from '../../socle/nature.js';
import { respire } from '../../socle/respire.js';
/* Trois dômes d'herbe aux couleurs de l'image du grand appareil : vert à gauche, vert tendre au milieu, ocre à droite */
export async function collines(k, H) {
  const C = [['#6d9a3c', '#4c7a2e'], ['#a2b648', '#7f9636'], ['#e3a03c', '#c07f2c']]; await respire(); COLLINES.forEach(([x, z, h, r], i) => { const g = garde('colline' + i, () => { const q = new THREE.SphereGeometry(1, 30, 12, 0, TAU, 0, PI / 2), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const X = p.getX(j), Y = p.getY(j), Z = p.getZ(j), b = 1 + .1 * (fbm(X * 2 + i * 5, Z * 2 + 3, 2) - .5); p.setXYZ(j, X * b * r, (1 - (1 - Y) ** .9) * h * b, Z * b * r * .92); } q.deleteAttribute('uv'); q.computeVertexNormals(); return q.toNonIndexed(); }), a = coul(C[i][0]).clone(), b = coul(C[i][1]).clone(), w = new THREE.Color(); k.peindre('mousse', g, (X, Y, Z) => w.copy(b).lerp(a, lisse(.05, h * .8, Y) * (.75 + .5 * fbm(X * 3, Z * 3 + i, 2))).multiplyScalar(1.5), { x, y: H(x, z + r * .5) - .12, z }); });
}
export async function maisonEtArbre(k, H) { // exactement ceux de l'image : arbre à gauche, maison à droite
  await respire(); const [x, z, h] = COLLINES[2], y = H(x, z + .7) - .12 + h * .93; await respire(); k.dans(x + .12, y, z + .05, .1, 1, () => { k.boite('platre', '#fff3e0', .62, .5, .5, 0, -.08, 0); k.prisme('tuile', T.rouge, .82, .36, .66, 0, .41, 0, PI / 2); k.boite('bois', T.boisF, .13, .26, .03, -.12, -.06, .26); k.boite('lumineux', '#ffd488', .13, .13, .02, .15, .16, .25); k.boite('brique', '#a8503a', .1, .3, .1, .2, .5, -.1); }); await respire(); const [u, w, e] = COLLINES[0], v = H(u, w + .7) - .12 + e * .93; await respire(); k.cyl('ecorce', T.boisF, .055, .08, .5, 7, u - .1, v - .06, w); await respire(); feuillage(k, '#2f7a3f', .42, u - .1, v + .68, w, 1, { leger: 1, sy: 1.05 });
}
/* Le monstre : quatre copies décalées d'un même corps, à demi transparentes. Rien à faire, il est flou, même de près. */
export const flou = k => {
  const g = ancre(k, 0, 0, 0), c = (L, op) => voile(q => { for (const [x, y, z, s] of L) poser(q, 'lumineux', monstreG(), { x, y, z, sx: s, sy: s, sz: s }, '#c8d2d0'); }, op, { double: false }), a = c([[-.1, .04, 0, 1.04], [.13, -.03, .04, 1.0]], .34), b = c([[.02, .1, -.05, 1.09], [-.04, -.05, .06, .94]], .27), m = new THREE.Group(); m.add(a, b); m.userData.vif = true; m.scale.setScalar(1.06); g.add(m);
  const o = garde('ronds', () => new THREE.RingGeometry(.86, 1, 28).rotateX(-PI / 2)), r = [0, 1].map(() => { const w = voile(q => q.add('lumineux', o, '#e8fbff'), .34); w.userData.vif = true; g.add(w); return w; });
  return { groupe: g, maj(t) { const u = tour(t, 24, .25), h = fen(u, .08, .72, .07); m.position.set(-.1 + .5 * sin(t * .23), mix(-1.75, .02, h) + .05 * sin(t * 1.4), .1); m.rotation.y = -.18 + .22 * sin(t * .3); a.position.x = .07 * sin(t * 1.1); b.position.x = -.09 * sin(t * .9 + 1); a.position.y = .03 * sin(t * 1.7); r.forEach((w, i) => { const v = tour(t, 3.4, i / 2), s = .3 + 1.0 * v; w.position.set(m.position.x + .25, .03, .1); w.scale.set(s, 1, s * .8); w.visible = h > .1 && v < .93; }); } };
};
const tache = q => { pave(q, '#5f9fbf', -.5, -.5, .5, .5, 0); for (const [x, y, r, c] of [[0, -.05, .24, '#5a8f80'], [.1, .12, .17, '#6fa090'], [-.17, -.18, .16, '#78a8a0'], [.2, .2, .1, '#8ab8a8']]) pastille(q, c, r, x, y, .01 + r * .02, { n: 14 }); };
/* La rive des professionnels : trois téléobjectifs géants, des tirages flous plein l'herbe */
export async function rive(k, H) {
  const P = [[.75, 8.0, -1.62, { p: 0, coif: 'court', cv: 'gris', barbe: 'longue', c: '#7a8a5a', gilet: '#5a6a3a', bas: '#6a5a3a', coiffe: ['auvent', '#8a9a5a'] }], [1.0, 9.15, -1.85, { p: 4, coif: 'crepu', cv: 'noir', c: '#c8b48a', gilet: '#6a5a3a', bas: '#4a4a3a', coiffe: ['bequet', '#5a6a3a'] }], [.45, 10.2, -2.25, { p: 6, coif: 'queue', cv: 'roux', c: '#8a9a6a', gilet: '#7a6a4a', bas: '#5a5a4a', coiffe: ['bequet', '#c8b48a'] }]];
  await respire(); P.forEach(([x, z, ry, o], i) => { const y = H(x, z); k.dans(x, y, z, ry, 1, () => { trepied(k, .78, T.noir, .3, 'metal', .2); k.pousse(0, .82, .0); reflex(k.fins, 1.7, .34, T.noir, true); k.tire(); personne(k, 0, 0, -.34, 0, { ...o, d: 'photo', g: 'photo', penche: .16, bouche: i === 1 ? 'oh' : 'moue', jambes: 'ferme' }); }); });
  await respire(); [[1.75, 8.5, .4], [1.55, 9.75, -.5], [-.05, 10.75, .2], [1.95, 10.7, 1.1], [1.95, 9.2, 2.2]].forEach(([x, z, a], i) => { k.pousse(x, H(x, z) + .05 + .01 * i, z, a, 1, -PI / 2 + .06); tirage(k.fins, .5, .38, tache, { bord: .045 }); k.tire(); });
}
export async function mamie(k, H) { // pliant, tricot aux pieds, petit appareil d'une main ; à côté, la photo parfaite
  const x = -5.35, z = 8.75; await respire(); k.dans(x, H(x, z), z, 1.35, 1, () => { k.boite('tissu', T.rouge, .42, .03, .36, 0, .33, 0); k.boite('tissu', T.rouge, .42, .3, .03, 0, .44, -.19, 0, -.12); for (const v of [-1, 1]) { perche(k, T.chrome2, [v * .2, .02, .18], [v * .2, .36, -.18], .015, .015, 'metal', 4); perche(k, T.chrome2, [v * .2, .02, -.18], [v * .2, .36, .18], .015, .015, 'metal', 4); }
    personne(k, 0, .32, .0, 0, { p: 0, coif: 'chignon', cv: 'blanc', robe: '#b56ad0', c: '#b56ad0', lunettes: 'rondes', echarpe: '#ffd24a', jambes: 'assis', d: 'leve', g: 'ventre', bouche: 'rit', tient: q => { q.pousse(0, 0, .02); reflex(q, .95, .07, '#e0362e'); q.tire(); }, porte: q => { q.boule('tissu', '#ff7a9a', .07, -.02, .02, .03, { n: 8 }); perche(q, T.chrome, [-.1, .1, .03], [.05, -.03, .06], .008, .008, 'lisse', 4); } }); });
  await respire(); k.dans(-6.35, H(-6.35, 9.35), 9.35, .5, 1, () => { trepied(k, .55, T.boisC, .3); k.pousse(0, .93, .04, 0, 1, -.12); tirage(k, 1.05, .82, q => { pave(q, '#8fd0ee', -.5, -.12, .5, .5, 0); poly(q, '#a2b648', [[-.5, -.12], [-.3, .12], [0, .2], [.3, .08], [.5, -.12]], .008); pave(q, '#2f86b8', -.5, -.5, .5, -.12, .016); }); k.pousse(.02, -.22, .035); k.etire(.34, .34, .06, q => monstre(q.fins || q)); k.tire(); k.tire(); }); // le monstre, net, qui sourit
}
export function grandCadre(k) { // cadre doré sur pieds, grille de trois sur trois en fil d'or
  const l = 2.7, h = 1.8, y = 1.32; cadre(k, 'metal', T.laiton, l, h, .15, .16, 0, y, 0); cadre(k, 'metal', '#fff0c8', l - .26, h - .26, .045, .2, 0, y, 0); for (const v of [-1, 1]) for (const w of [-1, 1]) k.boule('metal', T.laiton, .13, v * (l / 2 - .06), y + w * (h / 2 - .06), .04, { n: 9 });
  const a = l - .3, b = h - .3; for (const v of [-1, 1]) { perche(k.fins, '#fff6d8', [v * a / 6, y - b / 2, 0], [v * a / 6, y + b / 2, 0], .013, .013, 'lisse', 4); perche(k.fins, '#fff6d8', [-a / 2, y + v * b / 6, 0], [a / 2, y + v * b / 6, 0], .013, .013, 'lisse', 4); k.boite('bois', T.boisF, .12, .5, .5, v * (l / 2 - .3), -.05, 0); }
}
export function directeur(k) { // il recule encore d'un pas ; son modèle pose, très fier, tout à fait hors du cadre
  personne(k, 2.05, 0, -.55, -.35, { p: 5, coif: 'afro', cv: 'noir', c: '#ff7a4a', robe: '#ff7a4a', ourlet: .1, d: 'nuque', g: 'hanche', bouche: 'rit', yeux: 'plisses' }); personne(k, -1.72, 0, .62, 2.05, { p: 2, coif: 'raie', cv: 'noir', c: '#f6efe4', gilet: '#3f5a8a', bas: '#4a4456', collier: true, d: 'montre', g: 'nuque', bouche: 'crie', sourcils: 1 });
}
void rev; void tore; void barre; void chambre; void fonce; void mobile; void LAC; void enMain; void cos; void coul;
