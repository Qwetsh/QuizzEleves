// Poseur de mines orbitales — place un piège sur une case : qui marche dessus recule de 2 cases.
// Scène peinte : le vaisseau surgit du lointain en semant ses mines, la plus grosse plonge vers nous, se cale au-dessus de la case, sort ses tiges et s'arme.
import decor from '../../../assets/anims/poseurPiege/decor.webp';
import calques from '../../../assets/anims/poseurPiege/calques.webp';
import cartes from '../../../assets/anims/poseurPiege/cartes.png';
import plan from '../../../assets/anims/poseurPiege/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere } from '../effets.js';
import { TAU, halo, flash, inv, ease, clamp, lerp, boucle, hash, cloche, secousse, rgba, melange } from '../kit.js';

const P = creerPeinture('poseurPiege', { decor, calques, cartes, plan });
const CYAN = '#3fe6e0'; const ROUGE = '#ff4a26'; const AMBRE = '#ffb45a';
const ARRIVEE = 1.75; // le vaisseau rejoint sa place
const PIEGE = [1.15, 2.3]; // la grosse mine : largage, puis pose sur la case
const ARME = PIEGE[1] + 0.3; // ses tiges sont sorties, le cœur s'allume
const DEBUT = 3.7; const CYCLE = 4.6; // ensuite, une mine de plus toutes les 4,6 s
const SOUTE = [251, 162]; const CASE = [486, 443];
// centres peints et rayons des mines, de la plus lointaine à la plus proche
const MINES = [[536, 137.3, 4], [532.9, 148.4, 5], [524.4, 160.4, 6], [511.6, 176, 8.5], [487.6, 195.6, 12.5], [446.7, 226.2, 20], [364, 260.9, 25.8], [277.3, 231.5, 18.5], [294.2, 312.9, 30], [486.2, 355.5, 76]];
const TIGES = [[1108, 575], [1275, 672], [1323, 810], [1252, 957], [1098, 1019], [945, 970], [863, 794], [962, 622]].map(([x, y]) => { const n = Math.hypot(x - 1094, y - 800); return [(x - 1094) / n, (y - 800) / n]; });

// trajet de la soute du vaisseau : du lointain (en haut à droite) jusqu'à sa place peinte
function route(t) {
  const u = ease.out(inv(0, ARRIVEE, t)); const v = 1 - u; const R = [[536, 137], [500, 186], [385, 214], SOUTE];
  const [x, y] = [0, 1].map((i) => v * v * v * R[0][i] + 3 * v * v * u * R[1][i] + 3 * v * u * u * R[2][i] + u * u * u * R[3][i]);
  const pose = ease.inOut(inv(ARRIVEE - 0.3, ARRIVEE + 1, t)); return { x: x + Math.sin(t * 0.62) * 2.4 * pose, y: y + Math.sin(t * 0.94) * 2 * pose, s: lerp(0.035, 1, u ** 2.1), ang: lerp(0.16, 0, ease.inOut(u)) + Math.sin(t * 0.7) * 0.008 * pose };
}
// instant où le vaisseau passe au-dessus de chaque mine semée (les sept premières), puis largages dans le faisceau
const LACHERS = MINES.map(([x], i) => { if (i === 8) return 1.5; if (i === 7) return 1.98; if (i === 9) return PIEGE[0]; let t = 0; while (t < 1.4 && route(t).x > x + 2) t += 0.01; return t; });

// une mine : corps éteint puis feux additifs ; (x, y) son centre, s son échelle
function mine(c, i, x, y, s, ang, feu, a = 1, reflet = 0) {
  const [cx, cy] = MINES[i]; const o = { px: cx, py: cy, dx: x - cx, dy: y - cy, s, ang };
  P.pose(c, `mine${i}`, { ...o, a, reflet: reflet > 0 ? [CYAN, reflet] : undefined }); if (i > 1 && feu > 0.01) P.pose(c, `feu${i}`, { ...o, a: feu * a });
}
// la case visée : une lueur diffuse à plat sous la mine, d'où sautent quelques étincelles
function caseLumiere(x, t, k, piege, force) {
  const coul = melange(CYAN, ROUGE, piege); x.save(); x.translate(CASE[0], CASE[1]); x.scale(1, 0.2); halo(x, 0, 0, 120, coul, (0.3 + 0.05 * Math.sin(t * 2.3)) * k + force); x.restore();
  for (let i = 0; i < 20; i++) { const vie = 0.5 + 0.7 * hash(i, 31); const b0 = t / vie + hash(i, 32); const q = boucle(b0, 1); const g = Math.floor(b0); const b = hash(i + g * 5, 33) * TAU; const d = 20 + 62 * hash(i + g * 3, 34); pixel(x, CASE[0] + Math.cos(b) * d * (1 + 0.25 * q), CASE[1] + Math.sin(b) * d * 0.16 - 46 * q * (1.1 - q), rgba(i % 3 ? coul : piege > 0.5 ? AMBRE : '#d8ffff', k * 0.85 * (1 - q)), i % 4 ? 1 : 2); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3.3,
  dessine(c, t) {
    const nav = route(t); const pose = t - PIEGE[1]; const arme = t - ARME; const choc = pose > 0 ? Math.exp(-pose * 5) : 0; const allume = arme > 0 ? Math.exp(-arme * 3.2) : 0;
    const cyc = t > DEBUT ? boucle(t - DEBUT, CYCLE) : -1; const bip = arme > 0 ? boucle(arme, 1.15) : 9; const bat = Math.exp(-bip * 4.5);
    const [sx, sy] = secousse(t, 5 * choc + 1.5 * allume);
    const cam = { zoom: 1.04 + 0.03 * ease.inOut(inv(2.2, 0, t)) + 0.006 * Math.sin(t * 0.33), dx: Math.sin(t * 0.24) * 3.5 + sx, dy: Math.cos(t * 0.19) * 2 + sy };
    P.decor(c, t, { ...cam, vie: 1, periode: 11, coulee: 1, zones: { 1: 0.9 + 0.35 * Math.sin(t * 1.7), 2: 0.95 + 0.4 * Math.sin(t * 2.3 + 2), 3: 1.05 + 0.13 * Math.sin(t * 0.9) },
      ondes: [...(pose > 0 && pose < 0.9 ? [[486, 400, 40 + 330 * ease.out(pose / 0.9), 15 * (1 - pose / 0.9)]] : []), ...(arme > 1 && bip < 0.7 ? [[510, 364, 60 + 130 * (bip / 0.7), 4 * (1 - bip / 0.7)]] : [])] });

    // — le chapelet de mines semées, du plus loin au plus près ; un signal les parcourt —
    for (let i = 0; i < 7; i++) {
      const td = LACHERS[i]; if (t < td) continue; const [cx, cy, r] = MINES[i]; const q = ease.out(inv(td, td + 0.75, t)); const n = route(td); const s0 = Math.min(0.9, (11 * n.s) / r);
      const flotte = inv(td + 0.4, td + 1.6, t); const x = lerp(n.x, cx, q) + Math.sin(t * 0.7 + i * 1.7) * 0.07 * r * flotte; const y = lerp(n.y, cy, q) + Math.sin(t * 1.05 + i * 0.9) * 0.11 * r * flotte;
      const sig = Math.exp(-boucle(t * 0.55 + i * 0.11, 1) * 5); const feu = inv(td + 0.45, td + 0.6, t) * (0.62 + 0.75 * sig) + cloche(inv(td + 0.45, td + 0.75, t)) * 0.8;
      c.save(); cadrer(c, cam, 0.9 + i * 0.025); mine(c, i, x, y, lerp(s0, 1, q), (1 - q) * 0.9 + Math.sin(t * 0.5 + i * 2) * 0.06 * flotte, feu, 1, 0.6 * (1 - q)); grain(c, (z) => { if (r > 7) halo(z, x, y, r * 1.5, ROUGE, 0.28 * Math.min(1.3, feu)); }); c.restore();
    }

    // — le vaisseau, sa traînée, sa soute —
    const lache = Math.max(...LACHERS.map((td) => cloche(inv(td - 0.1, td + 0.22, t))), cyc >= 0 ? cloche(inv(0.72, 1.2, cyc)) : 0); const arrive = inv(1.35, 1.8, t); const oNav = { px: SOUTE[0], py: SOUTE[1], dx: nav.x - SOUTE[0], dy: nav.y - SOUTE[1], s: nav.s, ang: nav.ang };
    c.save(); cadrer(c, cam, 1.05);
    grain(c, (x) => { for (let j = 0; j < 46; j++) { const tj = t - j * 0.013; if (tj < 0 || t > ARRIVEE + 0.5) break; const b = route(tj); const f = (1 - j / 46) * (1 - arrive); pixel(x, b.x + (hash(j, 3) - 0.5) * 9 * b.s, b.y + (hash(j, 4) - 0.5) * 9 * b.s, rgba(j % 3 ? CYAN : '#d8ffff', f * 0.8), b.s > 0.35 ? 2 : 1); } });
    P.pose(c, 'navire', { ...oNav, reflet: [CYAN, 0.16 * lache + 0.25 * (1 - arrive)] });
    P.pose(c, 'feux', { ...oNav, a: 0.8 + 0.25 * Math.sin(t * 3.3) }); P.pose(c, 'soute', { ...oNav, a: 0.72 + 0.12 * Math.sin(t * 2.6) + 0.5 * lache });
    grain(c, (x) => { halo(x, nav.x, nav.y, 46 * nav.s + 6, CYAN, 0.2 + 0.34 * lache); if (t < 0.5) halo(x, nav.x, nav.y, 26, '#bffcff', 0.9 * (1 - t / 0.5)); });
    c.restore();

    // — le faisceau : la peinture, et des grains qui descendent vers les mines —
    c.save(); cadrer(c, cam, 1.08);
    P.pose(c, 'rayon', { dx: nav.x - SOUTE[0], dy: nav.y - SOUTE[1], a: arrive * (0.75 + 0.2 * Math.sin(t * 4) + 0.5 * lache) });
    grain(c, (x) => { for (let i = 0; i < 44; i++) { const q = boucle(t * (0.55 + 0.3 * hash(i, 11)) + hash(i, 12), 1); const l = 3 + q * 15; pixel(x, lerp(nav.x + 4, 293, q) + (hash(i, 13) - 0.5) * 2 * l, lerp(nav.y + 14, 292, q), rgba(i % 4 ? CYAN : '#e8ffff', arrive * Math.sin(q * Math.PI) * 0.7), i % 5 ? 1 : 2); } });
    // mines du faisceau : l'une sort de la soute, l'autre grossit ; à chaque cycle la chaîne avance d'un cran
    const [x7, y7, r7] = MINES[7]; const [x8, y8, r8] = MINES[8]; const ecart = r8 / r7; const fl = (i, k) => Math.sin(t * 0.9 + i * 2.1) * k;
    const avance = cyc >= 0 ? ease.inOut(inv(0.1, 1.15, cyc)) : 0; const neuve = cyc >= 0 ? (cyc < 0.1 ? 1 : ease.out(inv(0.8, 1.7, cyc))) : ease.out(inv(LACHERS[7], LACHERS[7] + 0.7, t));
    const feu8 = inv(2.15, 2.35, t) * (0.72 + 0.5 * Math.exp(-boucle(t * 0.55 + 0.9, 1) * 5)); const feu7 = inv(2.6, 2.8, t) * 0.8;
    if (cyc >= 0 && cyc < 1.5) { const q = ease.in(inv(0, 1.45, cyc)); mine(c, 8, x8 + q * 34 + fl(8, 1.4), y8 + q * 285, 1 + q * 1.5, q * 0.7, feu8); } // celle-ci file vers la planète, tout près de nous
    if (cyc >= 0 && cyc >= 0.1 && cyc < 1.5) { const q = avance; const fondu = inv(0.85, 1.35, cyc); if (fondu < 1) mine(c, 7, lerp(x7, x8, q) + fl(7, 1.2) * (1 - q) + fl(8, 1.4) * q, lerp(y7, y8, q), lerp(1, ecart, q), 0, feu7); if (fondu > 0) mine(c, 8, x8 + fl(8, 1.4), lerp(y7, y8, q), lerp(1 / ecart, 1, q), 0, feu8, fondu); }
    if ((cyc < 0 && t > LACHERS[8]) || cyc >= 1.5) { const q = cyc < 0 ? ease.inOut(inv(LACHERS[8], 2.15, t)) : 1; mine(c, 8, lerp(nav.x, x8, q) + fl(8, 1.4) * q, lerp(nav.y, y8, q), lerp(0.22, 1, q), (1 - q) * 0.8, feu8, 1, 0.5 * (1 - q)); }
    if ((cyc < 0 && t > LACHERS[7]) || (cyc >= 0 && (cyc < 0.1 || cyc >= 0.8))) mine(c, 7, lerp(nav.x, x7, neuve) + fl(7, 1.2) * neuve, lerp(nav.y, y7, neuve), lerp(0.3, 1, neuve), (1 - neuve) * 0.8, (cyc >= 0.8 ? inv(1.7, 1.9, cyc) * 0.8 : feu7), 1, 0.55 * (1 - neuve) + 0.06);
    c.restore();

    // — la mine piège, tout devant : elle plonge sur la case, sort ses tiges, s'allume —
    c.save(); cadrer(c, cam, 1.25);
    const kCase = inv(0.7, 1.9, t); const rougit = inv(0, 0.35, arme); grain(c, (x) => { caseLumiere(x, t, kCase, rougit, 0.25 * allume); });
    if (t > PIEGE[0]) {
      const k = inv(PIEGE[0], PIEGE[1], t); const n = route(PIEGE[0]); const q = ease.inOut(k); const [cx, cy, r] = MINES[9]; const g = ease.in(k); const s = lerp(0.05, 1, g) * (1 + 0.05 * Math.exp(-Math.max(0, pose) * 9) * (pose > 0 ? 1 : 0)); const vit = cloche(k);
      const x = lerp(n.x, cx, q); const y = lerp(n.y, cy, k * k * 0.75 + q * 0.25) - 26 * vit + (pose > 0 ? 7 * Math.exp(-pose * 6) * Math.cos(pose * 17) - 1.2 + Math.sin(t * 1.3) * 1.2 : 0); const ang = (1 - q) * -1.1 + (pose > 0 ? Math.sin(t * 0.8) * 0.008 : 0);
      grain(c, (z) => { if (k < 1) for (let j = 0; j < 40; j++) { const kj = clamp(k - j * 0.011); const gj = lerp(0.05, 1, ease.in(kj)); const qj = ease.inOut(kj); pixel(z, lerp(n.x, cx, qj) + (hash(j, 21) - 0.5) * 2 * r * gj * 0.8, lerp(n.y, cy, kj * kj * 0.75 + qj * 0.25) - 26 * cloche(kj) + (hash(j, 22) - 0.5) * 2 * r * gj * 0.8, rgba(CYAN, 0.8 * (1 - j / 40)), 2); } });
      const o = { px: cx, py: cy, dx: x - cx, dy: y - cy, s, ang };
      TIGES.forEach(([ux, uy], i) => { const d = ease.outBack(inv(0.04 + i * 0.03, 0.2 + i * 0.03, pose)); const re = (1 - d) * 26 * s; P.pose(c, `tige${i}`, { ...o, dx: o.dx - (ux * Math.cos(ang) - uy * Math.sin(ang)) * re, dy: o.dy - (ux * Math.sin(ang) + uy * Math.cos(ang)) * re }); });
      P.pose(c, 'mine9', { ...o, reflet: [pose > 0 ? '#ff8a5a' : CYAN, pose > 0 ? 0.35 * allume : 0.28 * (1 - k)] });
      const feu = arme > 0 ? 0.72 + 0.42 * bat + 0.5 * allume : pose > 0 ? 0.25 * (hash(Math.floor(t * 24), 6) > 0.5 ? 1 : 0) : 0.1 * (boucle(t * 7, 1) < 0.5 ? 1 : 0); P.pose(c, 'feu9', { ...o, a: feu });
      grain(c, (z) => {
        if (arme > 0) { halo(z, x + 24, y + 7, 62, ROUGE, 0.2 + 0.25 * bat + 0.25 * allume); if (arme > 0.5) for (let j = 0; j < 46; j++) { const b = (j / 46) * TAU; const R = 30 + 62 * ease.out(Math.min(1, bip / 0.8)); pixel(z, x + 24 + Math.cos(b) * R, y + 7 + Math.sin(b) * R, rgba(j % 3 ? ROUGE : AMBRE, 0.6 * (1 - Math.min(1, bip / 0.8)) * (hash(j, Math.floor(arme / 1.15)) > 0.35 ? 1 : 0)), 1); } }
        if (pose > 0) gerbe(z, pose, { x: CASE[0], y: CASE[1], n: 70, rayon: [60, 190], duree: 0.9, aplat: 0.3, depart: 40, couleurs: [CYAN, '#d8ffff', AMBRE], graine: 5 }); if (arme > 0) gerbe(z, arme, { x: x + 24, y: y + 7, n: 46, rayon: [40, 130], duree: 0.8, depart: 18, couleurs: [AMBRE, ROUGE, '#fff0c8'], graine: 9 });
      });
    }
    grain(c, (x) => { poussiere(x, t, { x: 320, y: 240, l: 660, h: 480, n: 30, couleurs: ['#5a8aa8', '#7a5aa8'], vy: 5, a: 0.4 }); });
    c.restore();
    flash(c, 0.1 * choc, '#9ff4ff'); flash(c, 0.06 * allume, '#ff6a3a');
  },
};
