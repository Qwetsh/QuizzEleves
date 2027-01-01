// Botaniste spatial — une herboriste partage sa récolte : tu reçois 2 ingrédients d'alchimie.
// Scène peinte : la serre s'allume, les plantes se redressent ; le petit robot lance sa fiole puis un bulbe éclos dans sa paume : les deux viennent flotter devant nous, et la cueillette recommence.
import decor from '../../../assets/anims/herboriste/decor.webp';
import calques from '../../../assets/anims/herboriste/calques.webp';
import cartes from '../../../assets/anims/herboriste/cartes.png';
import plan from '../../../assets/anims/herboriste/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere, rais } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, cloche, rgba } from '../kit.js';

const P = creerPeinture('herboriste', { decor, calques, cartes, plan });
const EAU = '#4ff2e0'; const MAUVE = '#d884ff'; const SEVE = '#a8f06a';
const T0 = 1.0; const CYCLE = 6.5; // première cueillette à 1 s, puis toutes les 6,5 s
const EPAULE_G = [257, 236]; const EPAULE_D = [318.7, 245]; const COU = [289, 221];
const FIOLE = [212.8, 210]; const PAUME = [362, 246]; const BULBE = [410, 369.5]; const PIED_BULBE = [410, 394]; // centres peints de la fiole et du bulbe, paume ouverte
const OFFRE = [{ de: 0.75, a: 1.75, x: 214, y: 362, s: 1.45, coul: EAU }, { de: 1.45, a: 2.4, x: 424, y: 366, s: 1.3, coul: MAUVE }]; // les deux ingrédients, arrivés au premier plan
const tourne = ([px, py], [x, y], a) => [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)];

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 4.9,
  dessine(c, t) {
    const n = t < T0 ? -1 : Math.floor((t - T0) / CYCLE); const u = t < T0 ? t - T0 : t - T0 - n * CYCLE;
    const allume = clamp(inv(0.12, 0.55, t) * (t < 0.6 ? (hash(Math.floor(t * 26), 3) > 0.4 ? 1 : 0.35) : 1)); const eveil = (d) => ease.outBack(inv(0.25 + d, 1.05 + d, t));
    const offert = inv(1.9, 2.5, u) * (1 - inv(5.3, 5.9, u)); // pendant que les ingrédients flottent devant nous, la serre s'adoucit
    const arrivees = OFFRE.map((o) => (u > o.a ? Math.exp(-(u - o.a) * 4) : 0));
    const cam = { zoom: 1.04 + 0.02 * ease.inOut(inv(2, 0, t)) + 0.006 * Math.sin(t * 0.3), dx: Math.sin(t * 0.23) * 3.4, dy: Math.cos(t * 0.19) * 2 };
    const z = (k, ph) => allume * (0.95 + k * Math.sin(t * 1.5 + ph)); const ton = 1 - 0.16 * offert;
    P.decor(c, t, { ...cam, vie: 1, lumiere: (0.5 + 0.5 * allume) * ton, zones: { 1: 0.25 + 0.82 * z(0.1, 0), 2: 0.3 + 0.75 * z(0.16, 1), 3: 0.3 + 0.75 * z(0.16, 2), 4: 0.3 + 0.75 * z(0.14, 3), 5: 0.35 + 0.7 * z(0.14, 4), 6: 0.35 + 0.72 * z(0.2, 5), 7: 0.3 + 0.75 * z(0.18, 6), 8: allume * (0.65 + 0.6 * (boucle(t * 0.8, 1) < 0.5 ? 1 : 0.2)), 9: 0.3 + 0.75 * z(0.24, 2.5), 10: 0.4 + 0.65 * z(0.12, 1.7), 12: 1.05 + 0.14 * Math.sin(t * 0.8), 13: 1 + 0.16 * Math.sin(t * 0.6) }, frissons: { 11: 1.5, 12: 0.8 } });

    // — dehors : la station flotte, des rais de soleil traversent le coin —
    c.save(); cadrer(c, cam, 0.9); P.pose(c, 'station', { dy: Math.sin(t * 0.6) * 2.6, dx: Math.sin(t * 0.21) * 4, reflet: undefined });
    grain(c, (x) => rais(x, t, { x: -10, y: -14, ang: 0.72, ouverture: 0.62, L: 210, n: 7, couleur: '#ffdba0', a: 0.12 })); c.restore();

    c.save(); cadrer(c, cam, 1);
    grain(c, (x) => { halo(x, 318, 104, 130, '#7dffc0', 0.16 * allume); for (let i = 0; i < 34; i++) { const q = boucle(t * (0.05 + 0.05 * hash(i, 5)) + hash(i, 6), 1); const px = 190 + hash(i, 7) * 210 + Math.sin(t * 0.7 + i) * 7; pixel(x, px, 285 - q * 160, rgba(i % 3 ? SEVE : EAU, allume * 0.75 * Math.sin(q * Math.PI) * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.3))), i % 6 ? 1 : 2); } }); // spores dans la serre
    // paniers suspendus : ils se balancent à leur crochet
    P.pose(c, 'panier1', { px: 177, py: 98, ang: Math.sin(t * 0.95) * 0.022 }); P.pose(c, 'panier2', { px: 434, py: 117, ang: Math.sin(t * 0.85 + 1.6) * 0.022 });

    // — le robot —
    const leve = u < 0 ? 0 : ease.inOut(inv(0, 0.5, u)) * 0.5 - cloche(inv(0.5, 0.75, u)) * 0.2 + cloche(inv(0.66, 1.15, u)) * 1.1 - 0.5 * ease.inOut(inv(0.9, 2, u)); const donne = u < 0 ? 0 : cloche(inv(0.5, 2, u)) * 0.5 + cloche(inv(1.36, 1.9, u)) * 1;
    const joie = u > 1.9 && u < 3.3 ? Math.abs(Math.sin((u - 1.9) * 6.7)) * (1 - inv(2.8, 3.3, u)) : 0;
    const regard = u < 0 ? Math.sin(t * 2) * 0.3 : u < 1.1 ? -ease.inOut(inv(0, 0.3, u)) : u < 2 ? lerp(-1, 1, ease.inOut(inv(1.05, 1.3, u))) : lerp(1, 0, ease.inOut(inv(2, 2.4, u))) - 0.8 * cloche(inv(2.9, 4.3, u));
    const souffle = Math.sin(t * 1.5) * 0.7; const aG = leve * 0.17 + souffle * 0.008 + joie * 0.03; const aD = -donne * 0.16 - souffle * 0.008 - joie * 0.04;
    const oT = { px: COU[0], py: COU[1], ang: regard * 0.05 + Math.sin(t * 0.8) * 0.012, dx: regard * 1.6, dy: souffle * 0.7 - joie * 3.2 };
    P.pose(c, 'tete', { ...oT, reflet: [EAU, 0.07 + 0.12 * arrivees[0]] });
    const cligne = boucle(t, 3.7) > 3.55 || boucle(t + 1.1, 5.3) > 5.17 ? 0.12 : 1; P.pose(c, 'yeux', { ...oT, dx: oT.dx + regard * 3.6, a: allume * (0.95 + 0.35 * joie) * (cligne < 1 ? 0.35 : 1), sy: 1 });
    P.pose(c, 'brasD', { px: EPAULE_D[0], py: EPAULE_D[1], ang: aD, reflet: [MAUVE, 0.2 * inv(0.55, 1, u) * (1 - inv(1.5, 1.9, u))] });
    // la fiole en main : lancée, puis une autre y repousse
    const main = tourne(EPAULE_G, FIOLE, aG); const neuve = u < 0 || u < OFFRE[0].de ? 1 : ease.outBack(inv(2.9, 4, u));
    const gr = u >= 0 && u >= OFFRE[0].de ? neuve : 1; if (gr > 0.01) P.pose(c, 'fiole', { px: FIOLE[0], py: 247, dx: main[0] - FIOLE[0], dy: main[1] - FIOLE[1], ang: aG * 0.5 + Math.sin(t * 1.1) * 0.01, s: gr, reflet: [EAU, 0.1 + 0.25 * cloche(inv(2.9, 4.2, u))] });
    grain(c, (x) => { halo(x, main[0], main[1] + 18, 40 * gr, EAU, allume * gr * (0.3 + 0.1 * Math.sin(t * 2.2))); if (u > 2.9 && u < 4.4) for (let i = 0; i < 26; i++) { const q = inv(2.9 + hash(i, 31) * 0.7, 3.6 + hash(i, 31) * 0.7, u); pixel(x, main[0] + (hash(i, 32) - 0.5) * 40 * (1 - q * 0.4), main[1] + 30 - q * 62, rgba(i % 2 ? SEVE : EAU, cloche(q)), i % 4 ? 1 : 2); } });
    P.pose(c, 'brasG', { px: EPAULE_G[0], py: EPAULE_G[1], ang: aG, reflet: [EAU, 0.1 * gr] });
    // le bulbe éclot dans la paume ouverte
    const pm = tourne(EPAULE_D, PAUME, aD); const eclos = u < 0.45 ? 0 : ease.outBack(inv(0.5, 1.15, u)); const poseBulbe = (x, y, s, o = {}) => P.pose(c, 'bulbe', { px: PIED_BULBE[0], py: PIED_BULBE[1], dx: x - PIED_BULBE[0], dy: y - PIED_BULBE[1], s, ...o });
    if (eclos > 0 && u < OFFRE[1].de) { poseBulbe(pm[0], pm[1] + 3, 0.62 * eclos, { ang: Math.sin(t * 2) * 0.03, reflet: ['#ffffff', 0.4 * (1 - inv(0.6, 1.2, u))] }); grain(c, (x) => { halo(x, pm[0], pm[1] - 14, 34, MAUVE, 0.5 * eclos); gerbe(x, u - 0.55, { x: pm[0], y: pm[1] - 10, n: 30, rayon: [14, 46], duree: 0.8, couleurs: [MAUVE, '#ffe0ff', SEVE], graine: 12 }); }); }

    // — les plantes du devant se redressent, puis se balancent —
    const k1 = eveil(0); const k2 = eveil(0.15); const k3 = eveil(0.25); const pl = (a0, k) => lerp(a0, 1, k);
    P.pose(c, 'lupinR', { px: 175, py: 365, sx: pl(0.8, k2), sy: pl(0.66, k2), ang: Math.sin(t * 1.2) * 0.022, reflet: [MAUVE, 0.06] }); P.pose(c, 'lupinB', { px: 219, py: 356, sx: pl(0.8, k3), sy: pl(0.66, k3), ang: Math.sin(t * 1.2 + 1.3) * 0.024 });
    P.pose(c, 'feuilles', { px: 181, py: 398, sx: pl(0.9, k1) * (1 + 0.006 * Math.sin(t * 1.1)), sy: pl(0.8, k1) * (1 + 0.01 * Math.sin(t * 1.1 + 0.6)), ang: Math.sin(t * 0.9) * 0.008 });
    P.pose(c, 'champi', { px: 581, py: 378, sx: pl(0.82, k2) * (1 - 0.012 * Math.sin(t * 1.9)), sy: pl(0.7, k2) * (1 + 0.018 * Math.sin(t * 1.9)), reflet: [EAU, 0.08 + 0.08 * Math.sin(t * 1.9)] });
    grain(c, (x) => {
      halo(x, 581, 344, 46, EAU, allume * (0.24 + 0.1 * Math.sin(t * 1.9))); halo(x, 70, 398, 36, EAU, allume * (0.24 + 0.08 * Math.sin(t * 1.5 + 1))); halo(x, 435, 266, 34, EAU, allume * (0.24 + 0.08 * Math.sin(t * 1.5 + 2))); halo(x, 411, 362, 32, MAUVE, allume * (0.18 + 0.1 * Math.sin(t * 1.5 + 5)));
      // bulles et lueurs qui montent dans les bocaux
      for (const [bx, by, l, h, coul, g] of [[71, 408, 42, 76, EAU, 1], [435, 282, 34, 46, EAU, 2], [411, 392, 48, 54, MAUVE, 3], [345, 388, 36, 40, SEVE, 4], [471, 382, 20, 46, EAU, 5], [515, 372, 22, 40, EAU, 6]]) for (let i = 0; i < 9; i++) { const q = boucle(t * (0.16 + 0.18 * hash(i, g)) + hash(i, g + 10), 1); pixel(x, bx + (hash(i, g + 20) - 0.5) * l + Math.sin(t * 1.6 + i) * 2, by - q * h, rgba(i % 3 ? coul : '#ffffff', allume * 0.85 * Math.sin(q * Math.PI)), 1); }
      for (let i = 0; i < 18; i++) { const q = boucle(t * (0.14 + 0.1 * hash(i, 51)) + hash(i, 52), 1); pixel(x, 581 + (hash(i, 53) - 0.5) * 76 + Math.sin(t + i) * 6, 352 - q * 66, rgba(EAU, allume * 0.8 * Math.sin(q * Math.PI)), i % 5 ? 1 : 2); } // spores des champignons
      poussiere(x, t, { x: 320, y: 250, l: 600, h: 400, n: 30, couleurs: [SEVE, EAU], vy: -6, a: 0.4 * allume });
    });
    c.restore();

    // — les deux ingrédients viennent vers nous —
    if (u > OFFRE[0].de) {
      c.save(); cadrer(c, cam, 1.35);
      OFFRE.forEach((o, i) => {
        if (u < o.de) return; const dep = i ? [pm[0], pm[1] - 14] : main; const sortie = ease.in(inv(5.5, 6.35, u)); const cote = i ? 1 : -1; const s0 = i ? 0.62 : 1;
        const vol = (v) => { const k = inv(o.de, o.a, v); const q = ease.inOut(k); return [lerp(dep[0], o.x, q), lerp(dep[1], o.y, k * k * (3 - 2 * k)) - 62 * 4 * k * (1 - k) * (1 - 0.4 * k), lerp(s0, o.s, ease.in(k))]; };
        const flot = inv(o.a - 0.1, o.a + 0.6, u); let [x, y, s] = vol(u); x += Math.sin(t * 1.3 + i * 2) * 4 * flot + cote * 170 * sortie; y += Math.sin(t * 1.9 + i * 2) * 4.5 * flot + 90 * sortie; s *= (1 + 1.1 * sortie) * (1 + 0.09 * arrivees[i] * Math.cos((u - o.a) * 16)); const a = 1 - inv(0.55, 1, sortie);
        grain(c, (z2) => {
          for (let j = 0; j < 60; j++) { const v = u - j * 0.012; if (v < o.de || u > o.a + 0.7) break; const [tx, ty, ts] = vol(v); pixel(z2, tx + (hash(j, 61 + i) - 0.5) * 24 * ts, ty + (hash(j, 63 + i) - 0.5) * 24 * ts, rgba(j % 3 ? o.coul : '#ffffff', 0.85 * (1 - j / 60)), j % 3 ? 2 : 1); }
          halo(z2, x, y, 62 * s, o.coul, a * (0.36 + 0.08 * Math.sin(t * 2.6 + i) + 0.3 * arrivees[i])); if (flot > 0) rais(z2, t, { x, y, ang: 0, ouverture: TAU, L: 92 * s, n: 11, couleur: o.coul, a: 0.13 * flot * a });
        });
        const ang = i ? Math.sin(t * 1.1) * 0.07 + (1 - flot) * 0.5 * cloche(inv(o.de, o.a, u)) : Math.sin(t * 1.2) * 0.07 - 0.5 * cloche(inv(o.de, o.a, u));
        if (i) P.pose(c, 'bulbe', { px: BULBE[0], py: BULBE[1], dx: x - BULBE[0], dy: y - BULBE[1], s, ang, a, reflet: ['#ffffff', 0.45 * arrivees[1]] }); else P.pose(c, 'fiole', { px: FIOLE[0], py: FIOLE[1], dx: x - FIOLE[0], dy: y - FIOLE[1], s, ang, a, reflet: ['#ffffff', 0.45 * arrivees[0]] });
        grain(c, (z2) => {
          if (u > o.a) gerbe(z2, u - o.a, { x, y, n: 60, rayon: [44, 130], duree: 1, depart: 24, couleurs: [o.coul, '#ffffff', SEVE], graine: 21 + i });
          for (let j = 0; j < 16; j++) { const b = t * 1.5 + (j / 16) * TAU + i; const av = Math.sin(b); pixel(z2, x + Math.cos(b) * 46 * s, y + av * 13 * s, rgba(j % 4 ? o.coul : '#ffffff', flot * a * (0.45 + 0.45 * av)), j % 4 ? 1 : 2); }
          for (let j = 0; j < 12; j++) { const q = boucle(t * 0.5 + hash(j, 71 + i), 1); pixel(z2, x + (hash(j, 73 + i) - 0.5) * 62 * s, y + 20 * s - q * 74 * s, rgba(j % 2 ? o.coul : '#ffffff', flot * a * cloche(q)), 2); }
          for (let j = 0; j < 2; j++) { const q = boucle(t * 0.62 + j * 0.5 + i * 0.25, 1); scintille(z2, x + (j ? 16 : -14) * s, y + (j ? -20 : 6) * s, 9, flot * a * cloche(clamp(q * 2)), '#ffffff'); }
        });
      });
      c.restore();
    }
    flash(c, 0.09 * arrivees[0], '#bafff0'); flash(c, 0.09 * arrivees[1], '#f0d0ff');
  },
};
