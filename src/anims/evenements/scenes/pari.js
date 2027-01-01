// Pari orbital — autour de la roulette d'un casino spatial, les convives poussent leurs jetons ; deux dés tournoient, et l'un d'eux rafle la mise.
// Scène peinte : convives, jetons et vaisseau sont découpés ; les dés sont remontés en vraie 3D, le tapis de la roulette tourne dans le décor.
import decor from '../../../assets/anims/pari/decor.webp';
import calques from '../../../assets/anims/pari/calques.webp';
import cartes from '../../../assets/anims/pari/cartes.png';
import plan from '../../../assets/anims/pari/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, anneauSol, poussiere, converge } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, parcours, rgba } from '../kit.js';

const P = creerPeinture('pari', { decor, calques, cartes, plan });
const T0 = 0.75; const CYCLE = 6.4; // une mise toutes les 6,4 s
const LANCE = 1.05; const TOMBE = 2.75; const RAFLE = 3.45; const REMISE = 4.9; // dans le cycle : les dés partent, s'arrêtent, le gagnant rafle, les piles reviennent
const EX = 321; const EY = 298; // émetteur au centre de la roulette
const BLEU = '#4aa8ff'; const VIOLET = '#b45cff'; const OR = '#ffc24a';
// convives : calque, pivot au bord de la table, sens du centre, yeux, leur pile
const GENS = [['guetteur', 524, 292, -1, [[507, 242], [512, 242]], '#7fe8ff', -1], ['robot', 196, 284, 1, [[198.7, 237], [205.8, 237]], BLEU, 1], ['poulpe', 250, 275, 1, [[249, 232.3], [259.5, 232.3]], '#ffffff', 3], ['casque', 386, 274, -1, [[377, 239], [385, 239]], BLEU, 4], ['capuche', 134, 320, 1, [[156, 258]], '#5affd8', 0], ['lezard', 503, 318, -1, [[465, 252]], '#e8fff0', 5]];
const MISES = [[0, [295, 315], VIOLET], [1, [310, 320], '#4fe6ff'], [3, [322, 317], OR], [4, [335, 321], BLEU], [5, [349, 315], '#5affa0']]; // pile, place dans le pot, couleur
const GAGNE = [4, 1, 2, 3, 5]; // pour chaque pile du pot, le convive à qui elle appartient (rang dans GENS)
const FACES = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 3], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 4], [[1, 0, 0], [0, 0, -1], [0, 1, 0], 2], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 5], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 1], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 6]];

function de(c, lettre, x, y, s, ax, ay, az, teinte, eclat) {
  const rot = (a, b, k) => [a * Math.cos(k) - b * Math.sin(k), a * Math.sin(k) + b * Math.cos(k)];
  const tourne = ([a, b, d]) => { [b, d] = rot(b, d, ax); [d, a] = rot(d, a, ay); [a, b] = rot(a, b, az); return [a, b, d]; };
  for (const [n, u, v, val] of FACES) {
    const N = tourne(n); if (N[2] <= 0.02) continue;
    const U = tourne(u); const V = tourne(v); const h = 84 / 2.25 / 2; const k = (s / h) * 1.015; const jour = clamp(0.45 - N[1] * 0.4 - N[0] * 0.25);
    c.save(); c.transform(U[0] * k, U[1] * k, V[0] * k, V[1] * k, x + N[0] * s, y + N[1] * s);
    P.pose(c, `${lettre}${val}`, { x: 0, y: 0, reflet: [teinte, 0.04 + 0.28 * jour + 0.3 * eclat] }); c.fillStyle = `rgba(6,2,30,${0.42 * (1 - jour)})`; c.fillRect(-h, -h, 2 * h, 2 * h); c.restore();
  }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.38, pose: 6.9,
  dessine(c, t) {
    const jour = ease.out(inv(0, 0.7, t)); const u = t < T0 ? -1 : boucle(t - T0, CYCLE); const n = t < T0 ? 0 : Math.floor((t - T0) / CYCLE);
    const gagnant = Math.floor(hash(n, 7) * 4.999); const fievre = u < 0 ? 0 : inv(LANCE - 0.2, LANCE + 0.3, u) * (1 - inv(TOMBE - 0.3, TOMBE + 0.2, u)); const chute = u - TOMBE; const choc = chute > 0 ? Math.exp(-chute * 3) : 0; const joie = chute > 0 ? cloche(inv(0, 2, chute)) : 0;
    const [sx, sy] = secousse(t, 0.5 * fievre + 2.6 * choc);
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.35) + 0.02 * fievre, dx: Math.sin(t * 0.22) * 4 + sx, dy: Math.cos(t * 0.19) * 2 + sy };
    const p = (f, ph) => Math.sin(t * f + ph); const rafale = { debut: T0 + LANCE - 0.1, periode: CYCLE, duree: TOMBE - LANCE + 0.5 };
    const roue = parcours(t, [[0, 0.22]], { ...rafale, ampli: 2.6 }).d;
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.08 + 0.1 * choc, coulee: 1, periode: 1.1, tourbillon: { x: 320, y: 301.8, r: 20, angle: roue / Math.max(t, 0.001), aplat: 0.213, rigide: true },
      zones: { 1: (0.35 + 0.65 * jour) * (1 + 0.07 * p(2, 0) + 0.12 * fievre + 0.15 * choc), 2: (0.3 + 0.7 * jour) * (1 + 0.1 * p(1.6, 1) + 0.35 * fievre), 3: 0.95 + 0.25 * p(2.2, 0) + 0.4 * fievre, 4: 0.95 + 0.12 * p(1.7, 2) + 0.35 * joie, 5: 1.05 + 0.14 * bruit(t * 5, 3), 6: 1.05 + 0.16 * bruit(t * 4, 9), 7: boucle(t, 2.7) < 0.12 ? 0.4 : 1.1 + 0.2 * p(3, 1), 8: (0.4 + 0.6 * jour) * (1 + 0.1 * p(4, 0) + 0.3 * choc) },
      ondes: chute > 0 && chute < 0.9 ? [[EX, EY - 40, 15 + 260 * ease.out(chute / 0.9), 10 * (1 - chute / 0.9)]] : [] });

    // dehors : astéroïdes, vaisseau qui croise
    for (let i = 0; i < 6; i++) { c.save(); cadrer(c, cam, 1.1 + 0.2 * (i % 2)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.28 + i * 1.8) * 4, dy: Math.cos(t * 0.33 + i * 2.3) * 4, ang: t * 0.12 * (i % 2 ? 1 : -1) }); c.restore(); }
    c.save(); cadrer(c, cam, 0.9); { const o = { px: 560, py: 428, dx: -5 + 9 * p(0.23, 0.6), dy: -3 + 4 * p(0.23, 0.6) + 1.6 * p(0.9, 0), ang: 0.02 * p(0.5, 0) }; P.pose(c, 'feu', { ...o, a: 0.95 + 0.25 * bruit(t * 20, 4) }); P.pose(c, 'navire', o); grain(c, (x) => [[579, 446], [598, 438], [608, 431]].forEach(([fx, fy], i) => halo(x, fx + o.dx, fy + o.dy, 15, BLEU, 0.28 + 0.14 * bruit(t * 18, 6 + i)))); } c.restore();

    c.save(); cadrer(c, cam, 1);
    // les convives respirent, se penchent sur leur mise, puis s'agitent quand les dés s'arrêtent
    const rang = (k) => MISES.findIndex((m) => m[0] === k);
    GENS.forEach(([nom, px, py, sens, , , pile], i) => {
      const r = rang(pile); const pousse = r >= 0 && u >= 0 ? cloche(inv(r * 0.12 - 0.1, r * 0.12 + 0.85, u)) : 0; const gagne = GAGNE[gagnant] === i ? 1 : 0; const rafle = gagne && u >= 0 ? cloche(inv(RAFLE - 0.3, RAFLE + 0.9, u)) : 0;
      P.pose(c, nom, { px, py, ang: sens * (0.055 * pousse + 0.05 * rafle + 0.014 * p(0.9, i * 1.7) + 0.02 * fievre * p(7, i)), sy: 1 + 0.01 * p(1.5, i * 1.3), dy: -Math.abs(p(8, i)) * (gagne ? 3.2 : 1) * joie, reflet: [gagne && joie > 0.02 ? OR : i % 2 ? '#c9a0ff' : '#8fc4ff', 0.06 + 0.12 * fievre * (0.6 + 0.4 * p(9, i)) + 0.3 * choc + 0.16 * joie * gagne] });
    });
    const clin = (i) => (boucle(t * 0.31 + i * 0.37, 1) < 0.035 ? 0 : 1);
    grain(c, (x) => GENS.forEach(([, , , , yeux, coul], i) => yeux.forEach(([ex, ey]) => halo(x, ex, ey, 6 + 1.5 * fievre, coul, (0.45 + 0.2 * fievre + 0.2 * choc) * clin(i)))));

    // lumière du rayon et du plafonnier
    P.pose(c, 'rayon', { a: (0.85 + 0.25 * fievre + 0.1 * p(6, 0)) * jour });
    grain(c, (x) => {
      halo(x, 322, 136, 90, OR, 0.04 + 0.08 * fievre + 0.12 * choc); halo(x, EX, EY, 58, BLEU, 0.1 + 0.18 * fievre);
      poussiere(x, t, { x: 322, y: 200, l: 86, h: 120, n: 34, couleurs: ['#ffd88a', '#fff0c0', OR], vy: 22, a: 0.85 * jour }); poussiere(x, t, { x: EX, y: 255, l: 40, h: 84, n: 28, couleurs: [BLEU, '#dff0ff', VIOLET], vy: -30, a: 0.9 * jour, graine: 5 });
      if (fievre > 0) converge(x, t, { x: 322, y: 222, n: 54, rayon: [44, 130], couleurs: [BLEU, VIOLET, '#ffffff'], vitesse: 0.9, a: 0.7 * fievre, tourne: 2.4, aplat: 0.7 });
      for (let i = 0; i < 2; i++) anneauSol(x, boucle(t * 0.4 + i / 2, 1), { x: EX, y: EY + 3, r: 84, aplat: 0.213, couleur: '#7fc4ff', a: 0.5 * jour, ep: 1.5 });
      if (chute > 0) anneauSol(x, chute / 1.1, { x: EX, y: EY + 3, r: 190, aplat: 0.22, couleur: OR, a: 0.9 });
    });

    // jetons : chaque pile glisse vers le pot ; le gagnant ramène tout devant lui, puis de nouvelles piles se posent
    for (const i of [2, 6]) P.pose(c, `jetons${i}`);
    const chez = P.centre(`jetons${MISES[gagnant][0]}`); const coulG = MISES[gagnant][2];
    MISES.forEach(([k, pot], i) => {
      const [hx, hy] = P.centre(`jetons${k}`); let x = hx; let y = hy; let a = 1; let s = 1; let sy = 1;
      if (u >= 0) {
        const va = ease.inOut(inv(i * 0.12, i * 0.12 + 0.7, u)); const rend = ease.inOut(inv(RAFLE + i * 0.07, RAFLE + 0.65 + i * 0.07, u));
        x = lerp(hx, pot[0], va); y = lerp(hy, pot[1], va) - 7 * Math.sin(va * Math.PI); s = lerp(1, 0.86, va);
        if (rend > 0) { x = lerp(pot[0], chez[0] + (i === gagnant ? 0 : (i - 2) * 6), rend); y = lerp(pot[1], chez[1] + (i === gagnant ? 0 : 3), rend) - 14 * Math.sin(rend * Math.PI); s = lerp(0.86, 1, rend); }
        if (i !== gagnant) { if (u > REMISE) { const r = inv(REMISE + i * 0.08, REMISE + 0.4 + i * 0.08, u); x = hx; y = hy - 16 * (1 - ease.out(r)); a = clamp(r * 4); s = 1; sy = 1 + 0.18 * Math.sin(r * Math.PI); } else if (u > REMISE - 0.35) a = 1 - inv(REMISE - 0.35, REMISE - 0.05, u); }
      }
      P.pose(c, `jetons${k}`, { x, y, s, sy, a, reflet: [MISES[i][2], 0.1 + 0.25 * fievre * (0.5 + 0.5 * p(8, i)) + 0.5 * choc] });
    });

    // les deux dés : en suspens à leur place peinte, puis lancés dans une ronde folle
    const spin = parcours(t, [[0, 0.55]], { ...rafale, ampli: 15 }).d; const orb = u < 0 ? 0 : ease.inOut(inv(LANCE, TOMBE, u)) * TAU * 2; const nait = ease.outBack(inv(0.15, 0.75, t));
    const des = [['b', BLEU, 299, 232, 15.6, 0, 0.6], ['v', VIOLET, 343.6, 205.8, 16.8, Math.PI, 2.1]].map(([l, coul, x0, y0, s, , ph]) => { const co = Math.cos(orb); const si = Math.sin(orb); const ax = x0 - 321.3; const ay = y0 - 218.9; return { l, coul, s, ph, z: si * (l === 'b' ? 1 : -1), x: 321.3 + ax * co * (1 + 0.5 * fievre), y: 218.9 + ay * co + si * (l === 'b' ? 11 : -11) + 2.5 * p(1.5, ph) - 6 * fievre }; }).sort((q, r) => q.z - r.z);
    for (const d of des) {
      const s = d.s * nait * (1 + 0.12 * d.z + 0.1 * choc); if (s < 0.5) continue;
      grain(c, (x) => { halo(x, d.x, d.y, s * 3, d.coul, 0.4 + 0.15 * fievre + 0.3 * choc); if (fievre > 0.05) for (let i = 1; i < 7; i++) halo(x, d.x - Math.sin(orb) * -i * 4 * (d.l === 'b' ? 1 : -1), d.y, s * 1.2, d.coul, 0.1 * fievre * (1 - i / 7)); });
      de(c, d.l, d.x, d.y, s, 0.62 + spin * 0.8 + d.ph, 0.7 + spin * 0.6 + d.ph, 0.25 * p(0.7, d.ph) + spin * 0.15, d.coul, 0.5 * choc);
    }

    grain(c, (x) => {
      if (chute > 0) { gerbe(x, chute, { x: 322, y: 219, n: 90, rayon: [40, 170], couleurs: [OR, BLEU, VIOLET, '#ffffff'], duree: 1.1, chute: 40, gros: 3 }); }
      // le gagnant : une pluie d'éclats d'or sur sa pile
      const g = u < 0 ? 0 : inv(RAFLE + 0.5, RAFLE + 0.8, u) * (1 - inv(5.2, 5.9, u)); if (g > 0) { halo(x, chez[0], chez[1], 40, coulG, 0.35 * g); for (let i = 0; i < 34; i++) { const q = boucle(t * (0.7 + 0.5 * hash(i, 3)) + hash(i, 4), 1); pixel(x, chez[0] + (hash(i, 5) - 0.5) * 54, chez[1] + 6 - 62 * q + 30 * q * q, rgba(i % 3 ? OR : '#fff6d0', g * Math.sin(q * Math.PI)), i % 4 ? 1 : 2); } const e = Math.max(0, p(5, 0)) ** 4 * g; scintille(x, chez[0], chez[1] - 8, 18 * e, e, '#fff4c8'); }
    });
    c.restore();
    flash(c, 0.06 * choc, '#ffdca0');
  },
};
