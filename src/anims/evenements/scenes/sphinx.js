// Oracle galactique — l'oracle ouvre son œil, lève la main : les orbes « ? » s'élèvent de la table et prennent leur place, la grande roue d'or s'allume derrière lui.
// Puis, à intervalles réguliers, il pose sa question. Scène peinte : l'oracle, sa main, sa roue, les orbes et leurs anneaux sont découpés ; la carte du ciel tourne sur la table.
import decor from '../../../assets/anims/sphinx/decor.webp';
import calques from '../../../assets/anims/sphinx/calques.webp';
import cartes from '../../../assets/anims/sphinx/cartes.png';
import plan from '../../../assets/anims/sphinx/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere, courant, converge } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, cloche, rgba } from '../kit.js';

const P = creerPeinture('sphinx', { decor, calques, cartes, plan });
const u = (v) => v / 2.25; const OX = u(715); const OY = u(287); const TX = u(719); const TY = u(648); const RX = u(714.5); const RY = u(258); const RR = u(134); // l'œil, la table, la roue
const OEIL = 0.3; const MAIN = 0.7; const ROUE = 1.3; const PLEIN = 2.4; const BOUCLE = 3.6; const PER = 5;
const ORBES = [{ x: 399, y: 255, d: 0, c: '#b45bff' }, { x: 340, y: 462, d: 0.24, c: '#46b8ff' }, { x: 875, y: 276, d: 0.12, c: '#46b8ff' }, { x: 936, y: 444, d: 0.36, c: '#b45bff' }];
const PERLES = 32;

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3,
  dessine(c, t) {
    const n = t < BOUCLE ? -1 : Math.floor((t - BOUCLE) / PER); const loc = n < 0 ? -1 : t - BOUCLE - n * PER; const question = n >= 0 ? cloche(inv(0, 1.9, loc)) : 0; // il pose sa question
    const oeil = ease.outBack(inv(OEIL, OEIL + 0.5, t)); const main = ease.out(inv(MAIN, MAIN + 1, t)); const roue = ease.inOut(inv(ROUE, PLEIN, t)); const eveil = ease.out(inv(0.1, 1.4, t)); const plein = t > PLEIN ? Math.exp(-(t - PLEIN) * 2.6) : 0;
    const pouls = 0.5 + 0.5 * Math.sin(t * 2.2); const clin = boucle(t * 0.21 + 0.3, 1) > 0.972 ? 0.12 : 1; const ferme = Math.max(0.03, oeil * clin); const souffle = Math.sin(t * 1.25);
    const cran = (n + 1 > 0 ? n + ease.outBack(inv(0.15, 1.15, loc)) : 0) * (TAU / 8); const ar = -1.1 * (1 - ease.outCube(inv(ROUE - 0.3, PLEIN + 0.3, t))) + cran; // à chaque question la roue avance d'un cran
    const cam = { zoom: 1.045 + 0.01 * Math.sin(t * 0.3) + 0.014 * question + 0.012 * plein, dx: Math.sin(t * 0.21) * 4, dy: -4 + Math.cos(t * 0.18) * 2 };
    const fin = (i, f = 1.9) => 0.5 + eveil * (0.45 + 0.13 * Math.sin(t * f + i * 1.7)) + 0.25 * plein; const grille = (i) => fin(i) * (hash(Math.floor(t * 8), i) > 0.93 ? 0.7 : 1);

    P.decor(c, t, { ...cam, vie: 0.9 + 0.3 * question, lumiere: 0.86 + 0.14 * eveil, tourbillon: { x: TX, y: u(652), r: 400, angle: t * 0.11 + 0.9 * cran, aplat: 0.272, incl: 0, rigide: true },
      zones: { 1: 0.45 + 0.5 * eveil + 0.3 * question + 0.15 * plein, 2: grille(1) + 0.2 * question, 3: grille(2), 4: fin(3) + 0.25 * question, 5: fin(4, 2.4) + 0.3 * question, 6: fin(5, 2.8), 7: fin(6, 1.5), 8: fin(7, 2.2) + 0.5 * question, 9: 0.6 + 0.4 * eveil + 0.3 * Math.sin(t * 2.6) * eveil + 0.35 * question, 10: 0.7 + 0.35 * eveil * (1 + 0.6 * Math.sin(t * 2.1)), 11: 1 + 0.16 * Math.sin(t * 0.9), 12: 0.8 + 0.35 * eveil * (1 + 0.5 * Math.sin(t * 1.6 + 2)) + 0.5 * question, 13: 1 + 0.18 * Math.sin(t * 0.7), 14: 1 + 0.18 * Math.sin(t * 0.6 + 2) },
      frissons: { 3: 0.35, 11: 0.7, 13: 1, 14: 0.8 }, ondes: [...(t > PLEIN && t < PLEIN + 1 ? [[OX, OY, 20 + 400 * ease.out(t - PLEIN), 14 * (1 - (t - PLEIN))]] : []), ...(loc > 0.5 && loc < 1.5 ? [[TX, TY, 10 + 300 * ease.out(loc - 0.5), 9 * (1.5 - loc)]] : [])] });

    for (let i = 0; i < 8; i++) { const nom = `planete${i}`; const pr = [1.25, 0.9, 0.7, 0.8, 0.7, 1.4, 1.3, 1.1][i]; c.save(); cadrer(c, cam, pr); P.pose(c, nom, { dx: Math.sin(t * 0.25 + i * 1.9) * 4, dy: Math.cos(t * 0.3 + i * 2.4) * 5, ang: t * 0.05 * (i % 2 ? 1 : -1), reflet: ['#9a6bff', 0.25 * plein + 0.06 * question] }); c.restore(); }

    c.save(); cadrer(c, cam, 1);
    // la grande roue d'or et ses arcs, derrière l'oracle
    grain(c, (x) => { halo(x, RX, RY, 125, '#7a3ae0', 0.1 * eveil + 0.14 * roue + 0.2 * question + 0.2 * plein); rais(x, t, { x: RX, y: RY, L: 185, n: 16, ouverture: TAU, base: 42, a: 0.28 * roue + 0.5 * question + 0.9 * plein, couleur: '#6a3ae8', coeur: '#b8a0ff', large: 0.045 }); });
    P.pose(c, 'arcs', { px: u(712), py: u(235), ang: -0.55 * ar + 0.1 * Math.sin(t * 0.25), a: 0.2 * eveil + 0.75 * roue + 0.2 * question });
    P.pose(c, 'roue', { px: RX, py: RY, ang: ar + 0.035 * Math.sin(t * 0.6), a: 0.25 * eveil + 0.8 * roue + 0.45 * question + 0.4 * plein });
    grain(c, (x) => {
      if (roue > 0) for (let i = 0; i < PERLES; i++) { // les points du cercle s'allument un à un, puis une vague les parcourt
        const q = i / PERLES; if (roue < q) continue; const an = ar - Math.PI / 2 + q * TAU; const neuf = roue < 1 ? Math.exp(-(roue - q) * 9) : 0; const vague = Math.max(0, 1 - Math.abs(boucle(q - t * 0.22, 1) - 0.5) * 9) * 0.8 + (loc > 0 ? Math.max(0, 1 - Math.abs(loc * 1.3 - q) * 7) : 0); const e = clamp(0.25 + neuf + vague);
        const X = RX + Math.cos(an) * RR; const Y = RY + Math.sin(an) * RR; pixel(x, X - 1, Y - 1, rgba(i % 4 ? '#c8a8ff' : '#8fe8ff', e), e > 0.7 ? 2 : 1); if (e > 0.5) halo(x, X, Y, 9 + 5 * neuf, '#a07bff', e * 0.7);
      }
    });
    // le cristal flotte entre ses griffes
    const fl = Math.sin(t * 1.15) * 3; grain(c, (x) => halo(x, u(1247), u(440) + fl, 44, '#3fb8ff', 0.25 * eveil + 0.1 * pouls)); P.pose(c, 'cristal', { dy: fl - 1, sx: 1 - 0.05 * (0.5 + 0.5 * Math.sin(t * 0.9)), reflet: ['#9fe8ff', 0.1 * pouls + 0.25 * question + 0.3 * plein] });
    c.restore();

    // l'oracle sort de l'ombre, respire ; son œil s'ouvre
    c.save(); cadrer(c, cam, 1.12);
    const o = { px: OX, py: u(640), sy: 1 + 0.0035 * souffle + 0.006 * question, dy: 0.4 * souffle }; const ombre = 0.62 * (1 - eveil); const am = -0.55 * (1 - main) + 0.045 * souffle * main - 0.1 * question + 0.02 * Math.sin(t * 2.7);
    P.pose(c, 'oracle', { ...o, reflet: ['#8a5bff', 0.1 * question + 0.2 * plein] }); P.pose(c, 'nuit', { ...o, a: ombre });
    P.pose(c, 'main', { px: u(470), py: u(441), ang: am, dy: 0.6 * souffle + 4 * (1 - main), reflet: ['#c08bff', 0.14 * main + 0.3 * question] });
    P.pose(c, 'joyaux', { ...o, a: 0.35 * eveil * (0.6 + 0.4 * pouls) + 0.6 * question + 0.4 * plein });
    P.pose(c, 'oeil', { px: OX, py: OY, dy: o.dy, s: 0.85 + 0.15 * oeil + 0.18 * question + 0.3 * plein, sy: ferme, a: oeil * (0.9 + 0.3 * pouls) });
    grain(c, (x) => {
      halo(x, OX, OY, 34 + 20 * question + 26 * plein, '#46d8ff', (0.22 + 0.1 * pouls + 0.4 * question + 0.4 * plein) * ferme); if (t < 1.1) converge(x, t, { x: OX, y: OY, n: 30, rayon: [6, 60], couleurs: ['#8feaff', '#b08bff'], a: cloche(inv(0.1, 1.1, t)), vitesse: 1.6 });
      // le regard descend jusqu'à la table quand il interroge
      if (question > 0.02) { rais(x, t, { x: OX, y: OY + 4, L: 176, n: 7, ang: Math.PI / 2, ouverture: 0.42, base: 5, a: 0.75 * question, couleur: '#2fb8ff', coeur: '#c8f6ff', large: 0.05 }); courant(x, t, [[OX, OY + 6], [OX, (OY + TY) / 2], [TX, TY - 6]], { couleur: '#46d8ff', coeur: '#ffffff', a: 0.8 * question, ep: 1.4, ampl: 3, n: 5, vitesse: 1.6 }); }
    });
    c.restore();

    // la table : le foyer s'embrase, des poussières montent
    c.save(); cadrer(c, cam, 1);
    P.pose(c, 'foyer', { px: TX, py: u(652), s: 0.6 + 0.4 * eveil + 0.1 * question, sy: 1 + 0.06 * Math.sin(t * 2.6) + 0.2 * question, a: eveil * (0.8 + 0.2 * pouls) + 0.3 * question + 0.3 * plein });
    grain(c, (x) => {
      poussiere(x, t, { x: TX, y: u(560), l: 200, h: 110, n: 40, couleurs: ['#8feaff', '#c8a8ff', '#ffe09a'], vy: -22, a: 0.7 * eveil + 0.3 * question }); if (loc > 0.4) anneauSol(x, inv(0.45, 1.5, loc), { x: TX, y: u(652), r: 104, aplat: 0.272, couleur: '#8fe0ff', a: 0.6, ep: 3 });
      if (t > MAIN) anneauSol(x, inv(MAIN, MAIN + 0.9, t), { x: TX, y: u(652), r: 104, aplat: 0.272, couleur: '#c8a8ff', a: 0.6, ep: 3 });
    });

    // les orbes : ils jaillissent du foyer, montent en courbe, puis flottent ; leurs anneaux tournent
    ORBES.forEach((b, i) => {
      const k = ease.inOut(inv(MAIN + b.d, MAIN + b.d + 1.15, t)); if (k <= 0) return; const q = loc > 0 ? cloche(inv(0.5 + i * 0.16, 1.5 + i * 0.16, loc)) : 0; const neuf = Math.exp(-Math.max(0, t - MAIN - b.d - 1.1) * 3.5) * (k >= 1 ? 1 : 0);
      const hx = u(b.x) + Math.sin(t * 0.6 + i * 1.7) * 4; const hy = u(b.y) + Math.sin(t * 0.95 + i * 2.1) * 5 - 7 * q; const mx = lerp(TX, hx, 0.35); const my = Math.min(hy, TY) - 30; const X = (1 - k) ** 2 * TX + 2 * k * (1 - k) * mx + k * k * hx; const Y = (1 - k) ** 2 * (TY - 8) + 2 * k * (1 - k) * my + k * k * hy;
      const s = lerp(0.12, 1, ease.out(k)) * (1 + 0.07 * q + 0.1 * neuf); const gros = i === 0 ? 1.9 : 1;
      grain(c, (x) => { halo(x, X, Y, 32 * gros * s, b.c, 0.22 + 0.12 * Math.sin(t * 2 + i) + 0.35 * q + 0.3 * neuf); if (k < 1) for (let j = 1; j < 9; j++) { const z = Math.max(0, k - j * 0.035); const px = (1 - z) ** 2 * TX + 2 * z * (1 - z) * mx + z * z * hx; const py = (1 - z) ** 2 * (TY - 8) + 2 * z * (1 - z) * my + z * z * hy; pixel(x, px + 5 * Math.sin(j * 2.3 + t * 9), py + 5 * Math.cos(j * 1.7 + t * 8), rgba(b.c, 0.9 - j * 0.1), j < 4 ? 2 : 1); } });
      P.pose(c, `orbe${i}`, { x: X, y: Y, s, ang: 0.07 * Math.sin(t * 0.8 + i), reflet: [b.c, 0.16 * (1 - k) + 0.05 + 0.3 * q + 0.3 * neuf] });
      P.pose(c, `anneau${i}`, { px: u(b.x), py: u(b.y), x: X, y: Y, s: s * (1 + 0.06 * q), ang: t * 0.35 * (i % 2 ? -1 : 1) + 2.4 * (1 - k), a: k * (0.85 + 0.2 * Math.sin(t * 2 + i)) + 0.5 * q });
    });
    grain(c, (x) => {
      // fils de lumière entre la main et le grand orbe pendant la question ; éclats
      if (question > 0.05) { const gx = u(399) + Math.sin(t * 0.6) * 4; const gy = u(335) + Math.sin(t * 0.95) * 5; for (const [hx, hy] of [[u(384), u(370)], [u(402), u(368)], [u(436), u(356)]]) courant(x, t, [[hx, hy], [(hx + gx) / 2, (hy + gy) / 2 + 3], [gx, gy]], { couleur: '#b06bff', coeur: '#f0d8ff', a: 0.4 * question, ep: 0.8, ampl: 2.5, n: 4, vitesse: 2 }); }
      if (t > PLEIN) gerbe(x, t - PLEIN, { x: RX, y: RY, n: 70, rayon: [60, 230], couleurs: ['#c8a8ff', '#8feaff', '#ffe09a'], duree: 1.2, depart: 50, graine: 5 });
      [[58, 47, 0, '#bfe6ff'], [1137, 77, 1.6, '#ffe6b0'], [343, 707, 3.3, '#bff2ff'], [187, 548, 4.4, '#ecd0ff'], [1062, 378, 5.2, '#ffd070'], [1047, 540, 0.9, '#bff2ff']].forEach(([X, Y, ph, coul]) => { const q = Math.max(0, Math.sin(t * 1.3 + ph * 1.9)) ** 12 * eveil; scintille(x, u(X), u(Y), 4 + 5 * q, 0.6 * q, coul, 0); });
    });
    c.restore();
    flash(c, 0.11 * plein, '#cdb8ff');
  },
};
