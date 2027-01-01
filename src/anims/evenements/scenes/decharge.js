// Surcharge ionique — la tour aspire l'énergie, son dôme s'embrase, puis la foudre jaillit de partout et projette les débris.
// Scène peinte : chaque gerbe d'éclairs de l'image est un calque de lumière qui frappe à son tour ; la tour éteinte est découpée.
import decor from '../../../assets/anims/decharge/decor.webp';
import calques from '../../../assets/anims/decharge/calques.webp';
import cartes from '../../../assets/anims/decharge/cartes.png';
import plan from '../../../assets/anims/decharge/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, converge, gerbe } from '../effets.js';
import { halo, eclair, flash, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('decharge', { decor, calques, cartes, plan });
const CHARGE = 2; const PERIODE = 3.9; // première décharge à 2 s, puis une toutes les 3,9 s
const SX = 319; const SY = 139; const DX = 312; const DY = 268; // bouche du canon ionique ; cœur du dôme
// les gerbes peintes : [calque, point d'attache sur la tour, retard à la décharge]
const GERBES = [['f1', 307, 149, 0.05], ['f2', 338, 146, 0.02], ['f3', 351, 222, 0.12], ['f5', 268, 226, 0.1], ['f4', 222, 270, 0.16], ['f9', 372, 268, 0.2], ['f6', 166, 336, 0.24], ['f7', 444, 326, 0.22], ['f8', 346, 300, 0.3]];
const ROCHES = Array.from({ length: 12 }, (_, i) => { const [x, y] = P.centre(`roche${i}`); const d = Math.hypot(x - DX, y - DY); return { nom: `roche${i}`, ux: (x - DX) / d, uy: (y - DY) / d, d, i }; });

// force d'une gerbe, d secondes après la décharge : pleine lumière, puis des reprises de plus en plus rares
function force(j, d, t) {
  if (d < 0) return 0; const cran = Math.floor(t * 15); const h = hash(cran, j + 3);
  if (d < 0.5) return 0.86 + 0.3 * h; const k = Math.exp(-(d - 0.5) * 1.5); return h > 0.25 + 0.55 * inv(0.5, 1.9, d) ? k * (0.7 + 0.5 * h) : k * 0.16;
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 2.34,
  dessine(c, t) {
    const n = t < CHARGE ? -1 : Math.floor((t - CHARGE) / PERIODE); const d = n < 0 ? t - CHARGE : t - CHARGE - n * PERIODE; // secondes depuis la dernière décharge (< 0 avant la première)
    const charge = n < 0 ? ease.in(inv(0.1, CHARGE, t)) : ease.in(inv(1.7, PERIODE, d)); const choc = d >= 0 ? Math.exp(-d * 3) : 0; const jet = d >= 0 ? clamp(d / 0.06) * (d < 1 ? 1 : Math.max(0, 1 - (d - 1) / 0.28)) : 0;
    const [sx, sy] = secousse(t, 8 * choc + 1.6 * charge * charge);
    const cam = { zoom: 1.05 + 0.035 * charge * (d < 0 || d > 1.5 ? 1 : 0) + 0.03 * choc + 0.008 * Math.sin(t * 0.4), dx: Math.sin(t * 0.22) * 4 + sx, dy: Math.cos(t * 0.18) * 3 + sy };
    const orage = (hash(Math.floor(t * 9), 2) > 0.8 ? 0.16 : 0) * (1 - choc);
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1 + orage + 0.3 * choc, teinte: [1 + 0.15 * choc, 1, 1 + 0.12 * charge + 0.25 * choc], zones: { 1: 1 + 0.15 * choc + 0.06 * Math.sin(t * 1.3) }, ondes: d > 0 && d < 1.2 ? [[DX, DY, 30 + 460 * ease.out(d / 1.2), 20 * (1 - d / 1.2)]] : [] });

    // les débris dérivent vers la tour pendant la charge ; la décharge les chasse et les éclaire
    const pousse = d >= 0 ? 1 - Math.exp(-d * 5) : 0; const revient = d >= 0 ? 1 - ease.inOut(inv(1, PERIODE, d)) : 0;
    for (const r of ROCHES) {
      const e = 26 * pousse * revient * (0.7 + 0.6 * hash(r.i, 1)) - 7 * charge; c.save(); cadrer(c, cam, 1.1 + 0.4 * hash(r.i, 2));
      P.pose(c, r.nom, { dx: r.ux * e + Math.sin(t * 0.4 + r.i) * 4, dy: r.uy * e + Math.cos(t * 0.5 + r.i * 2.1) * 4, ang: Math.sin(t * 0.3 + r.i * 1.7) * 0.3 + pousse * revient * (hash(r.i, 3) - 0.5) * 2.4, reflet: ['#8f9bff', 0.5 * choc + 0.12 * charge] }); c.restore();
    }

    c.save(); cadrer(c, cam, 1.08);
    const tremble = charge * charge * (d < 0 || d > 1.7 ? 1 : 0); const ty = 5 * choc * Math.cos(d * 24) + Math.sin(t * 0.9) * 1.2; const tx = bruit(t * 34, 4) * 1.3 * tremble; const tour = { dx: tx, dy: ty };
    // l'énergie converge vers la bouche ; l'onde passe derrière la tour
    grain(c, (x) => {
      converge(x, t, { x: SX, y: SY - 4, n: 90, rayon: [50, 210], couleurs: ['#7b8cff', '#c79bff', '#e9f2ff'], vitesse: 0.9, a: charge * (jet > 0 ? 0 : 1), tourne: 1.2, graine: 3 });
      if (charge > 0.02) halo(x, SX, SY - 6, 20 + 70 * charge, '#7a6bff', 0.6 * charge * (0.85 + 0.15 * Math.sin(t * 30)));
      if (d > 0) { anneauSol(x, d / 1, { x: DX, y: 332, r: 340, aplat: 0.3, couleur: '#a79bff', a: 0.5, ep: 1.5 }); anneauSol(x, (d - 0.15) / 1.1, { x: DX, y: 332, r: 280, aplat: 0.3, couleur: '#5aa0ff', a: 0.45, ep: 1.5 }); }
    });
    // la foudre peinte : d'abord le ciel, puis la tour, puis la façade par-dessus
    const frappe = (nom, ax, ay, a, j) => {
      if (a <= 0.02) return; const cran = Math.floor(t * 15); const v = d >= 0 && d < 0.5 ? 0 : 1; // à la décharge : la foudre telle qu'elle est peinte ; ensuite chaque reprise diffère un peu
      P.pose(c, nom, { px: ax, py: ay, ...tour, ang: v * (hash(cran, j + 31) - 0.5) * 0.13, s: 1 + v * (hash(cran, j + 47) - 0.5) * 0.14, a });
    };
    const ambiance = (j) => { const cran = Math.floor(t * 11); return (d < 0 || d > 1.6) && hash(cran, j + 71) < 0.05 + 0.3 * charge ? (0.5 + 0.5 * charge) * (0.6 + 0.4 * hash(cran, j)) : 0; };
    GERBES.forEach(([nom, ax, ay, retard], j) => { if (nom !== 'f8') frappe(nom, ax, ay, Math.max(force(j, d - retard, t), ambiance(j)), j); });
    if (jet > 0) { const v = 1.14 + 0.14 * bruit(t * 30, 5); P.pose(c, 'jet', { px: SX, py: 148, ...tour, sy: lerp(0.35, 1, ease.out(clamp(d / 0.12))), sx: (0.94 + 0.16 * bruit(t * 24, 6)) * (d > 1 ? jet : 1) * (hash(Math.floor(t * 12), 8) > 0.5 && d > 0.45 ? -1 : 1), a: jet * v }); }

    P.pose(c, 'tour', { ...tour, reflet: ['#8d86ff', 0.5 * choc + 0.12 * charge] });
    const coeur = 0.16 + 0.1 * Math.sin(t * 2.3) + 0.72 * charge + (d >= 0 ? 0.85 * Math.exp(-Math.max(0, d - 0.7) * 1.6) : 0); const gresille = 1 + 0.16 * bruit(t * 19, 9) * (0.4 + charge);
    P.pose(c, 'dome', { ...tour, a: clamp(coeur * gresille, 0, 1.12) });
    // le tube se remplit de bas en haut
    const plein = d >= 0 ? Math.max(clamp(1 - (d - 0.9) / 0.6), charge) : charge; if (plein > 0.02) { c.save(); c.beginPath(); c.rect(300, 189 - 41 * plein + ty, 40, 41 * plein + 4); c.clip(); P.pose(c, 'tube', { ...tour, a: 0.85 + 0.3 * Math.sin(t * 9) + 0.3 * choc }); c.restore(); }
    frappe('f8', 346, 300, Math.max(force(8, d - 0.3, t), ambiance(8)), 8);

    // pendant la charge, de petites pousses de la même foudre crépitent à la bouche et sur le dôme
    if (jet <= 0 && charge > 0.06) for (let i = 0; i < 4; i++) {
      const g = Math.floor(t * 12 + i * 0.4) * 5 + i; if (hash(g, 5) > 0.35 + 0.55 * charge) continue; const [nom, ax, ay] = GERBES[i % 2 ? 1 : 0]; const haut = i < 2; const a = Math.PI * (hash(g, 6) - 0.5);
      P.pose(c, nom, { px: ax, py: ay, x: (haut ? SX : DX + Math.sin(a) * 72) + tx, y: (haut ? SY + 2 : DY - Math.cos(a) * 42) + ty, s: (0.16 + 0.34 * charge * hash(g, 7)) * (haut ? 1 : 0.7), ang: (i % 2 ? -0.5 : 0.5) + a * (haut ? 0.8 : 1), a: 0.6 + 0.5 * charge });
    }
    grain(c, (x) => {
      // petits arcs qui courent sur les nervures pendant la charge
      const cran = Math.floor(t * 13);
      for (let i = 0; i < Math.floor(charge * 2.6); i++) { const g = cran * 7 + i; const a = -Math.PI * (0.08 + 0.84 * hash(g, 3)); const r = 26 + 60 * hash(g, 4); eclair(x, DX + Math.cos(a) * r + tx, DY + Math.sin(a) * r * 0.7, DX + Math.cos(a + 0.35) * (r + 50), DY + Math.sin(a + 0.35) * (r + 50) * 0.8, g, { couleur: '#8b6bff', ep: 0.6, profondeur: 5, branches: 0.3, a: 0.4 * charge }); }
      if (jet > 0) { halo(x, SX, SY, 62, '#8fd0ff', 0.45 * jet * (0.85 + 0.15 * Math.sin(t * 40))); for (let i = 0; i < 44; i++) { const q = boucle(t * (1.5 + 1.4 * hash(i, 11)) + hash(i, 12), 1); pixel(x, SX + (hash(i, 13) - 0.5) * (18 + 90 * q) + 22 * q, SY - 2 - 150 * q, rgba(i % 3 ? '#a9c8ff' : '#ffffff', jet * (1 - q)), i % 4 ? 1 : 2); } }
      if (d >= 0) { gerbe(x, d, { x: SX, y: SY, n: 70, rayon: [50, 230], couleurs: ['#ffffff', '#a9b8ff', '#c79bff'], graine: 11 + n, chute: 60, duree: 1.2 }); gerbe(x, d - 0.2, { x: DX, y: 340, n: 60, rayon: [150, 330], couleurs: ['#8fa8ff', '#d9c8ff'], graine: 23 + n, aplat: 0.35, duree: 1.3 }); }
      // hublots orangés qui vacillent
      for (const [hx, hy, i] of [[168, 337, 0], [277, 413, 1], [241, 405, 2], [322, 365, 3], [207, 395, 4]]) halo(x, hx + tx, hy + ty, 13, '#ff7a2a', 0.45 * (hash(Math.floor(t * 8), i) > 0.18 + 0.4 * tremble ? 1 : 0.15));
      for (let i = 0; i < 3; i++) { const g = Math.floor(t * 1.3 + i * 0.37); if (hash(g, 90 + i) > 0.72 && boucle(t * 1.3 + i * 0.37, 1) < 0.16) { const px = [60, 585, 520][i] + 50 * hash(g, 91); eclair(x, px, 20 + 200 * hash(g, 92), px + 60 * (hash(g, 93) - 0.5), 110 + 200 * hash(g, 92), g, { couleur: '#6a5aff', ep: 1, a: 0.35 }); } }
    });
    c.restore();
    flash(c, 0.24 * choc * choc, '#b3a8ff');
  },
};
