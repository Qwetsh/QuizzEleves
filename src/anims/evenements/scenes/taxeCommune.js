// Taxe galactique — dans la file du guichet fiscal, chaque client voit une pièce lui échapper ; le percepteur les range une à une et le trésor s'embrase.
// Scène peinte : percepteur, quatre clients, navette, caisse pendue et grosse pièce du trésor sont découpés ; enseigne, guichet et cuve s'animent par la lumière.
import decor from '../../../assets/anims/taxeCommune/decor.webp';
import calques from '../../../assets/anims/taxeCommune/calques.webp';
import cartes from '../../../assets/anims/taxeCommune/cartes.png';
import plan from '../../../assets/anims/taxeCommune/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, gerbe, poussiere } from '../effets.js';
import { halo, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, rgba } from '../kit.js';

const P = creerPeinture('taxeCommune', { decor, calques, cartes, plan });
const CYCLE = 6.4; const VOL = 0.75; const PAIE = [0.3, 0.8, 1.3, 1.8]; const RANGE = 3.0; const TRESOR = 3.75;
const PIEDS = [[305, 310], [267, 327], [226, 331], [180, 338]]; // du plus proche du guichet au dernier de la file
const MAINS = [[314, 264], [276, 262], [238, 272], [192, 282]]; // d'où la pièce s'échappe
const [OX, OY] = P.centre('piece'); const poste = (i) => [345 + i * 13, 222]; // places au-dessus du comptoir

// une pièce peinte qui tourne sur elle-même, avec sa lueur
function sou(c, x, y, s, t, a = 1) {
  if (a <= 0.02) return;
  c.save(); c.globalCompositeOperation = 'lighter'; halo(c, x, y, 30 * s, '#ffb43a', 0.3 * a); c.restore();
  P.pose(c, 'piece', { dx: x - OX, dy: y - OY, s, sx: Math.max(0.14, Math.abs(Math.cos(t * 7))), a, reflet: ['#ffc44a', 0.1] });
}
const arc = (A, B, k, h) => [lerp(A[0], B[0], k), lerp(A[1], B[1], k) - Math.sin(k * Math.PI) * h];

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 2.35,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const n = Math.floor(t / CYCLE); const d = u - TRESOR; const fete = d >= 0 ? Math.exp(-d * 1.7) : 0;
    const tintes = PAIE.map((p) => { const q = u - p - VOL; return q >= 0 ? Math.exp(-q * 5) : 0; }); const tinte = Math.max(...tintes);
    const cam = { zoom: 1.04 + 0.02 * ease.inOut(inv(0, 2.6, u)) * (1 - ease.inOut(inv(4.6, CYCLE, u))) + 0.008 * fete, dx: Math.sin(t * 0.24) * 5, dy: Math.cos(t * 0.2) * 3.5 };
    P.decor(c, t, {
      ...cam, vie: 0.8, lumiere: 1.1,
      zones: { 1: 0.9 + 0.1 * Math.sin(t * 2.2) + 0.35 * tinte + 0.9 * fete, 2: 1.04 + 0.05 * bruit(t * 5, 2) + 0.14 * tinte, 3: 0.95 + 0.1 * Math.sin(t * 1.7) + 0.55 * fete, 4: 0.9 + 0.16 * Math.sin(t * 1.5) + 0.8 * fete, 5: 0.9 + 0.35 * Math.sin(t * 1.3), 6: 0.95 + (Math.sin(t * 5) > 0 ? 0.15 : -0.1) + 0.5 * tinte, 7: 0.85 + 0.4 * bruit(t * 2.1, 7), 8: 0.9 + 0.35 * Math.sin(t * 1.9 + 1), 9: 0.95 + 0.25 * bruit(t * 1.6, 9) },
      coulee: 0.5,
    });

    // l'espace : rochers à la dérive, caisse qui se balance au bout de sa chaîne
    for (let i = 0; i < 8; i++) { c.save(); cadrer(c, cam, 0.7 + 0.15 * hash(i, 3)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.3 + i * 1.6) * 4, dy: Math.cos(t * 0.26 + i * 2.2) * 4, ang: Math.sin(t * 0.18 + i) * 0.16 }); c.restore(); }
    c.save(); cadrer(c, cam);
    P.pose(c, 'caisse', { px: 110, py: 42, ang: Math.sin(t * 0.95) * 0.055 });

    // la navette à quai, réacteurs au ralenti
    const ny = Math.sin(t * 1.1) * 1.8; const gaz = 0.85 + 0.2 * bruit(t * 20, 3) + 0.08 * Math.sin(t * 3);
    P.pose(c, 'jets', { dy: ny, a: gaz }); P.pose(c, 'navette', { dy: ny, ang: Math.sin(t * 0.8) * 0.006 });
    grain(c, (x) => { halo(x, 29, 306 + ny, 22, '#3ab8ff', 0.3 * gaz); halo(x, 51, 319 + ny, 24, '#3ab8ff', 0.34 * gaz); for (let i = 0; i < 22; i++) { const q = boucle(t * (0.7 + 0.5 * hash(i, 1)) + hash(i, 2), 1); const b = i % 2; pixel(x, (b ? 46 : 25) - q * 60, (b ? 321 : 308) + q * 16 + ny + (hash(i, 3) - 0.5) * 9, rgba(i % 3 ? '#4ac4ff' : '#e0f8ff', (1 - q) * 0.8), i % 4 ? 1 : 2); } });

    // le percepteur : il se penche à chaque pièce, puis se redresse, ravi
    const pince = PAIE.reduce((m, p) => Math.max(m, cloche(inv(p + VOL - 0.25, p + VOL + 0.35, u))), 0); const range = cloche(inv(RANGE - 0.3, TRESOR, u));
    P.pose(c, 'percepteur', { px: 387, py: 240, ang: -0.02 * pince + 0.022 * range + 0.005 * Math.sin(t * 0.9), dy: 0.9 * pince, sy: 1 + 0.008 * Math.sin(t * 1.9) + 0.018 * range, reflet: ['#ffcf6a', 0.16 * tinte + 0.2 * fete] });
    grain(c, (x) => { const e = 0.25 * pince + 0.7 * range + 0.4 * fete; halo(x, 370.5, 194, 5, '#ffe08a', e); halo(x, 386, 197, 5, '#ffe08a', e); });

    // les clients, du fond vers l'avant : chacun sursaute quand sa pièce s'en va
    for (let i = 0; i < 4; i++) {
      const q = u - PAIE[i]; const tire = cloche(inv(-0.15, 0.45, q)); const triste = ease.inOut(inv(0.35, 0.8, q)) * (1 - ease.inOut(inv(4.9, 5.9, u)));
      P.pose(c, `client${i}`, { px: PIEDS[i][0], py: PIEDS[i][1], ang: 0.03 * tire - 0.012 * triste + 0.007 * Math.sin(t * (0.8 + 0.1 * i) + i * 1.9), sy: 1 + 0.007 * Math.sin(t * (1.5 + 0.13 * i) + i * 2.4) - 0.016 * triste, reflet: ['#ffc24a', 0.2 * tire] });
    }

    // les pièces : elles s'échappent, volent jusqu'au comptoir, y flottent, puis filent au trésor
    for (let i = 0; i < 4; i++) {
      const q = u - PAIE[i]; if (q < 0) continue; const [px, py] = poste(i);
      if (q < VOL) {
        const k = ease.inOut(q / VOL); const h = 46 + i * 12; const [x, y] = arc(MAINS[i], [px, py], k, h);
        grain(c, (g) => { for (let j = 1; j < 9; j++) { const kj = ease.inOut(clamp((q - j * 0.022) / VOL)); const [xj, yj] = arc(MAINS[i], [px, py], kj, h); pixel(g, xj + (hash(i, j) - 0.5) * 5, yj + (hash(j, i) - 0.5) * 5, rgba(j % 2 ? '#ffb43a' : '#ffe6a0', 0.7 * (1 - j / 9)), j < 4 ? 2 : 1); } });
        sou(c, x, y, lerp(0.35, 0.72, clamp(k * 3)), t + i, clamp(q * 8));
      } else {
        const r = ease.in(inv(RANGE + i * 0.07, TRESOR - 0.12 + i * 0.07, u));
        if (r < 1) { const [x, y] = r > 0 ? arc([px, py], [OX, OY - 14], r, 62) : [px, py + Math.sin(t * 3 + i) * 1.6]; if (r > 0) grain(c, (g) => { for (let j = 1; j < 10; j++) { const [xj, yj] = arc([px, py], [OX, OY - 14], clamp(r - j * 0.022), 62); pixel(g, xj + (hash(i, j) - 0.5) * 7, yj + (hash(j, i) - 0.5) * 7, rgba(j % 2 ? '#ffb43a' : '#fff0b0', 0.75 * (1 - j / 10)), j < 5 ? 2 : 1); } }); sou(c, x, y, lerp(0.72, 0.8, r), t + i * 0.4); }
      }
    }
    // la grosse pièce du trésor : elle tourne, et bondit quand la taxe tombe dans la caisse
    const saut = d >= 0 ? Math.abs(Math.sin(Math.min(d * 4.2, Math.PI * 2))) * Math.exp(-d * 1.6) : 0; const vire = d >= 0 && d < 1.5 ? Math.cos(ease.outCube(d / 1.5) * Math.PI * 4) : Math.cos(Math.sin(t * 0.9) * 0.35);
    P.pose(c, 'piece', { dy: -16 * saut + Math.sin(t * 1.4) * 1.2 - 1, s: 1 + 0.18 * fete, sx: Math.max(0.14, Math.abs(vire)), reflet: ['#fff0b0', 0.3 * fete] });

    grain(c, (x) => {
      PAIE.forEach((p, i) => {
        const q = u - p; const [px, py] = poste(i); const [mx, my] = MAINS[i]; const e = cloche(inv(-0.05, 0.35, q)); if (e > 0) { halo(x, mx, my, 26, '#ffb43a', 0.5 * e); scintille(x, mx, my, 14, 0.5 * e, '#fff0c0'); }
        gerbe(x, q - VOL, { x: px, y: py, n: 18, rayon: [6, 34], couleurs: ['#ffe6a0', '#ffb43a'], graine: 40 + i + n * 4, chute: 20, duree: 0.6 });
      });
      if (d >= 0) {
        halo(x, OX, OY, 80, '#ffb43a', 0.42 * fete); halo(x, 371, 88, 70, '#ffb43a', 0.3 * fete);
        anneauSol(x, d / 1, { x: OX - 4, y: OY + 22, r: 110, aplat: 0.42, couleur: '#ffd27a', a: 0.7, ep: 1.4 });
        gerbe(x, d, { x: OX, y: OY, n: 70, rayon: [20, 130], couleurs: ['#fff0b0', '#ffb43a', '#b07bff', '#6ae8ff'], angle: -1.57, ecart: 2.4, graine: 7 + n, chute: 70, duree: 1.3 });
      }
      // le trésor scintille, la poussière du guichet danse sous les lampes
      for (let i = 0; i < 7; i++) { const q = boucle(t * 0.45 + hash(i, 21), 1) / 0.2; if (q < 1) { const k = Math.floor(t * 0.45 + hash(i, 21)); const [sx, sy] = [[461, 292], [481, 333], [489, 354], [512, 358], [535, 343], [501, 248], [487, 273]][(i + k) % 7]; scintille(x, sx, sy, 9, 0.6 * cloche(q), '#fff6da'); } }
      poussiere(x, t, { n: 26, x: 318, y: 145, l: 140, h: 90, vx: 4, vy: 5, couleurs: ['#ffcf7a'], a: 0.4 });
    });
    c.restore();
  },
};
