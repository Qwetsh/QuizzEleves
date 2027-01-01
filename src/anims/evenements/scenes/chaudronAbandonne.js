// Réacteur abandonné — dans une salle en ruine, la vieille cuve se rallume en vacillant et trois ingrédients oubliés sortent de l'ombre, de quoi distiller une potion.
// Scène peinte : la cuve bouillonne, les flaques luisent et la coulure coule dans le décor ; astéroïdes, câbles et ingrédients sont des calques.
import decor from '../../../assets/anims/chaudronAbandonne/decor.webp';
import calques from '../../../assets/anims/chaudronAbandonne/calques.webp';
import cartes from '../../../assets/anims/chaudronAbandonne/cartes.png';
import plan from '../../../assets/anims/chaudronAbandonne/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { courant, fumee, gerbe, poussiere, anneauSol, rais } from '../effets.js';
import { halo, scintille, flash, inv, ease, clamp, lerp, boucle, cloche, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('chaudronAbandonne', { decor, calques, cartes, plan });
const X = 307; const Y = 258; // le foyer de la cuve
const REGAIN = { debut: 3.4, periode: 5.2 }; // regains de puissance
const VERT = '#3affa0'; const PALE = '#d6ffe8';
// les trois ingrédients : x, y = en vol ; sol = où ils gisaient ; halo de leur couleur
const INGR = [
  { nom: 'fleur', x: 116, y: 262, sol: 356, t0: 1.2, s: 1.14, ang: 0.2, coul: '#b06cff', clair: '#f0dcff', rx: 34 },
  { nom: 'champignon', x: 314, y: 334, sol: 390, t0: 1.65, s: 1.6, ang: -0.25, coul: '#ff8a4a', clair: '#ffe2c0', rx: 30 },
  { nom: 'topaze', x: 520, y: 266, sol: 352, t0: 2.1, s: 1.42, ang: 0.1, coul: '#ffc23a', clair: '#fff2c0', rx: 32 },
].map((g) => { const [px, py] = P.centre(g.nom); return { ...g, px, py }; });

export default {
  peinte: true, charger: P.charger, lueur: 0.38, pose: 3.3,
  dessine(c, t) {
    // la cuve : elle hoquette, s'allume, puis vacille ; un regain de puissance toutes les 5,2 s
    const n = t < REGAIN.debut ? -1 : Math.floor((t - REGAIN.debut) / REGAIN.periode); const u = n < 0 ? -1 : t - REGAIN.debut - n * REGAIN.periode; const reg = u < 0 ? 0 : u < 0.22 ? ease.out(u / 0.22) : Math.exp(-(u - 0.22) * 1.6);
    const mise = inv(0.1, 1, t); const lum = t < 0.1 ? 0.05 : t < 1 ? (bruit(t * 17, 5) > -0.1 ? 0.25 + 0.75 * mise : 0.08) : (hash(Math.floor(t * 8), 7) > 0.95 ? 0.6 : 1) * (0.94 + 0.06 * Math.sin(t * 3.1) + 0.06 * bruit(t * 9, 2));
    const [sx, sy] = secousse(t, 2.2 * reg ** 3 + (t > 0.9 && t < 1.3 ? 1.5 : 0)); const cam = { zoom: 1.05 + 0.035 * (1 - ease.inOut(inv(0, 2.4, t))) + 0.01 * Math.sin(t * 0.33), dx: Math.sin(t * 0.21) * 6 + sx, dy: Math.cos(t * 0.18) * 3 + sy };
    const vert = (k) => [k * 0.95, k, k]; const eau = (t < 1.1 ? 0.3 + 0.7 * lum * mise : 0.92) + 0.1 * Math.sin(t * 2.2) + 0.5 * reg;
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: lerp(0.72, 1.04, mise), coulee: 1, periode: 1.15, tourbillon: { x: 570.6, y: 84.5, r: 15, angle: 0.3, aspire: 0, aplat: 0.62, incl: -0.26 },
      zones: { 1: vert(0.12 + 0.95 * lum + 0.55 * reg), 2: 0.3 + 0.75 * lum + 0.5 * reg, 3: 0.5 + 0.5 * lum * (0.85 + 0.15 * Math.sin(t * 4)) + 0.3 * reg, 4: eau, 5: 1 + 0.1 * Math.sin(t * 0.9), 6: 1 + 0.14 * Math.sin(t * 0.7 + 2) }, frissons: { 1: 1.3 + 1.6 * reg, 4: 1, 5: 0.5, 6: 1.1 }, ondes: u >= 0 && u < 1 ? [[X, Y, 20 + 330 * u, 9 * (1 - u)]] : [] });

    for (let i = 0; i < 6; i++) { c.save(); cadrer(c, cam, 0.8); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.24 + i * 1.7) * 5, dy: Math.cos(t * 0.31 + i * 2.1) * 4, ang: Math.sin(t * 0.17 + i * 1.3) * 0.45 }); c.restore(); }
    c.save(); cadrer(c, cam);
    P.pose(c, 'cables', { px: 108, py: 92, ang: 0.07 * Math.sin(t * 1.1) + 0.05 * reg * Math.sin(t * 9) }); P.pose(c, 'mat', { px: 461, py: -6, ang: 0.022 * Math.sin(t * 0.8 + 1) + 0.02 * reg * Math.sin(t * 8) });

    grain(c, (x) => {
      // la cuve rayonne, des bulles et des braises y montent
      halo(x, X, Y - 16, 96, VERT, 0.26 * lum + 0.3 * reg); halo(x, X, Y + 4, 40, PALE, 0.16 * lum + 0.35 * reg);
      for (let i = 0; i < 34; i++) { const q = boucle(t * (0.25 + 0.4 * hash(i, 2)) + hash(i, 3), 1); pixel(x, X + (hash(i, 4) - 0.5) * 54 * (1 - 0.3 * q) + Math.sin(t * 2 + i) * 3, 270 - 118 * q, rgba(i % 3 ? VERT : PALE, lum * Math.sin(q * Math.PI) * 0.9), i % 4 ? 1 : 2); }
      if (reg > 0.03) rais(x, t, { x: X, y: Y, L: 250, n: 12, ang: -Math.PI / 2, ouverture: 5.4, couleur: VERT, coeur: PALE, a: 0.9 * reg, base: 34, large: 0.07 });
      // goutte à goutte de la coulure, lucioles de la salle
      for (let i = 0; i < 9; i++) { const q = boucle(t * (0.6 + 0.3 * hash(i, 21)) + hash(i, 22), 1); pixel(x, 388 + hash(i, 23) * 32, 424 + 62 * q * q, rgba(PALE, 0.9 * (1 - q * 0.5)), 1); }
      poussiere(x, t, { x: 320, y: 330, l: 560, h: 190, n: 46, couleurs: [VERT, PALE, '#8fd8ff'], vy: -9, a: 0.55 * (0.3 + 0.7 * mise), graine: 12 });
      // câbles rompus : des étincelles par à-coups
      for (const [ex, ey, per, d] of [[461, 92, 3.3, 0.6], [109, 150, 4.1, 2.2], [462, 222, 5.3, 1.1]]) { const a = boucle(t - d, per); if (t > d) gerbe(x, a, { x: ex, y: ey, n: 22, rayon: [6, 40], couleurs: ['#fff2c0', '#ffb84a', '#9fe8ff'], angle: Math.PI / 2, ecart: 2.6, duree: 0.6, chute: 46, graine: Math.floor((t - d) / per) + ey }); }
    });
    grain(c, (x) => { fumee(x, t, { x: 312, y: 40, n: 26, l: 46, h: 74, couleur: '#5f8f80', a: 0.13 * mise + 0.12 * reg, r: [3, 13], vitesse: 0.3, vent: 20 }); fumee(x, t, { x: 190, y: 250, n: 12, l: 10, h: 46, couleur: '#6a7f8c', a: 0.1 * mise, r: [2, 9], vitesse: 0.35, vent: -14, graine: 7 }); }, 'source-over');

    // les trois ingrédients sortent de l'ombre ; chaque regain de la cuve les relie à elle
    INGR.forEach((g, i) => {
      const a = t - g.t0; if (a <= -0.35) return; const k = ease.outBack(clamp(a / 0.85)); const vu = clamp((a + 0.35) / 0.5); const fl = Math.sin(t * 1.5 + i * 2.1) * 4 * clamp(a); const y = lerp(g.sol - 10, g.y, k) + fl - 5 * reg; const s = g.s * lerp(0.55, 1, k) * (1 + 0.08 * reg);
      const bat = 0.5 + 0.5 * Math.sin(t * 2.3 + i * 2);
      // ombre et flaque de lumière sur le sol
      grain(c, (x) => { x.fillStyle = `rgba(2,4,10,${0.4 * vu})`; x.beginPath(); x.ellipse(g.x, g.sol, g.rx * (1 - 0.2 * k), 6, 0, 0, Math.PI * 2); x.fill(); }, 'source-over');
      grain(c, (x) => {
        x.save(); x.translate(g.x, g.sol); x.scale(1, 0.26); halo(x, 0, 0, 74, g.coul, (0.27 + 0.1 * bat) * vu); x.restore();
        for (let m = 0; m < 22; m++) { const q = boucle(t * (0.5 + 0.4 * hash(m, i)) + hash(m, 40 + i), 1); pixel(x, g.x + (hash(m, 50 + i) - 0.5) * 52 * (1 - 0.5 * q), g.sol - q * (g.sol - y - 16), rgba(m % 3 ? g.coul : g.clair, 0.64 * clamp(a * 1.5) * Math.sin(q * Math.PI)), m % 4 ? 1 : 2); }
        if (reg > 0.03) courant(x, t, [[X, Y], [(X + g.x) / 2, Math.min(Y, y) - 50 + (i === 1 ? 70 : 0)], [g.x, y]], { couleur: VERT, coeur: PALE, a: 0.75 * reg, ep: 1.6, ampl: 5, n: 26, k: clamp(u / 0.3), graine: 20 + i });
        halo(x, g.x, y, 52 + 5 * bat, g.coul, (0.26 + 0.08 * bat + 0.2 * reg) * vu);
        anneauSol(x, a / 0.9, { x: g.x, y: g.sol, r: 62, aplat: 0.26, couleur: g.coul, ep: 1.4 });
      });
      P.pose(c, g.nom, { px: g.px, py: g.py, x: g.x, y, s, ang: g.ang + Math.sin(t * 0.9 + i * 1.4) * 0.13 + (1 - clamp(a / 0.85)) * 1.6, a: vu, reflet: [g.nom === 'fleur' ? g.clair : g.coul, 0.03 + 0.05 * bat + 0.13 * reg + 0.34 * cloche(a / 0.8)] });
      grain(c, (x) => {
        gerbe(x, a, { x: g.x, y: g.sol - 6, n: 36, rayon: [14, 76], couleurs: [g.clair, g.coul, VERT], angle: -Math.PI / 2, ecart: 2.4, duree: 0.9, chute: 30, graine: 30 + i });
        for (let m = 0; m < 7; m++) { const b = t * (0.9 + 0.1 * m) + m * 0.9 + i; const r = g.rx * 1.25 + 5 * Math.sin(t * 1.3 + m); pixel(x, g.x + Math.cos(b) * r, y + Math.sin(b) * r * 0.5, rgba(m % 2 ? g.clair : g.coul, 0.68 * clamp(a * 2)), m % 3 ? 1 : 2); }
        for (const [dx, dy, ph] of [[-12, -14, 0], [13, 4, 2.4]]) { const q = Math.max(0, Math.sin(t * 2 + ph + i * 1.3)) ** 6 * clamp(a * 2); scintille(x, g.x + dx * g.s, y + dy, 9 * q, 0.75 * q, g.clair); }
      });
    });
    c.restore();
    flash(c, 0.09 * reg ** 2 + 0.07 * cloche(inv(0.9, 1.15, t)), '#7affc0');
  },
};
