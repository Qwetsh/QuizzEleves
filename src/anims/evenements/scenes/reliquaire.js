// Relique stellaire — la relique éteinte descend en tournant dans le faisceau ; la gemme qui lui manquait la rejoint et tout le set s'illumine.
// Scène peinte : relique éteinte, gemme et lumières (or, soleil, gemmes, aura, faisceau) viennent de l'image ; cristaux et rochers flottent à part.
import decor from '../../../assets/anims/reliquaire/decor.webp';
import calques from '../../../assets/anims/reliquaire/calques.webp';
import cartes from '../../../assets/anims/reliquaire/cartes.png';
import plan from '../../../assets/anims/reliquaire/calques.json';
import { creerPeinture, cadrer, grain } from '../peinture.js';
import { anneauSol, converge, gerbe, poussiere, rais } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('reliquaire', { decor, calques, cartes, plan });
const POSEE = 1.5; const CHUTE = 1.62; const SET = 2.2; const PERIODE = 8; // pendant la boucle : une pirouette toutes les 8 s
const [RX, RY] = P.centre('relique'); const [GX, GY] = P.centre('gemme');
const GEMMES = ['gemme', 'droite', 'bas', 'gauche'];

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3,
  dessine(c, t) {
    const kD = ease.outCube(inv(0.1, POSEE, t)); const d = t - SET; const choc = d >= 0 ? Math.exp(-d * 2.6) : 0; const set = d >= 0 ? ease.out(inv(0, 0.5, d)) : 0;
    const fa = ease.out(inv(0, 0.5, t)); const vif = fa * (0.9 + 0.1 * Math.sin(t * 2.1) + 0.5 * cloche(inv(CHUTE - 0.1, SET + 0.2, t)));
    const u = d > 3 ? boucle(d - 3, PERIODE) : -1; const tour = u >= 0 && u < 1.9 ? ease.inOut(u / 1.9) * TAU : 0; const vire = tour ? Math.sin(tour / 2) : 0;
    const [sx, sy] = secousse(t, 6 * choc + 2 * cloche(inv(POSEE - 0.1, POSEE + 0.25, t)));
    const cam = { zoom: 1.04 + 0.03 * set - 0.02 * cloche(inv(0, 1.4, d)) + 0.006 * Math.sin(t * 0.4), dx: Math.sin(t * 0.27) * 5 + sx, dy: Math.cos(t * 0.22) * 4 + sy };
    const onde = (q) => 0.5 + 0.5 * Math.sin(t * 1.7 - q);
    P.decor(c, t, {
      ...cam, vie: 0.8, lumiere: 0.86 + 0.16 * set + 0.02 * choc, teinte: [1 + 0.1 * choc, 1 + 0.04 * choc, 1],
      zones: { 1: 0.35 + 0.65 * vif + 0.25 * choc, 2: 0.5 + 0.35 * fa + 0.5 * onde(0) * set + 0.4 * choc, 3: 0.75 + 0.3 * set + 0.35 * choc, 4: 0.9 + 0.4 * Math.sin(t * 1.9), 5: 0.95 + 0.35 * Math.sin(t * 1.4 + 2), 6: 0.5 + 0.35 * fa + 0.5 * onde(1.6) * set + 0.4 * choc },
      ondes: d > 0 && d < 1.3 ? [[RX, RY, 30 + 430 * ease.out(d / 1.3), 20 * (1 - d / 1.3)]] : [],
    });
    const bob = Math.sin(d * 1.15) * 6 * clamp(d - 0.4); const ry = lerp(-190, RY, kD) + bob;
    const angle = (1 - kD) * 11 + tour; const large = Math.cos(angle); const w = Math.max(0.1, Math.abs(large)); const face = large >= 0 ? 1 : -1;

    // rochers et petits cristaux du fond
    for (let i = 0; i < 6; i++) { c.save(); cadrer(c, cam, 1.08 + 0.3 * hash(i, 4)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.33 + i * 1.7) * 6, dy: Math.cos(t * 0.4 + i * 2.3) * 6, ang: Math.sin(t * 0.24 + i) * 0.3 }); c.restore(); }

    c.save(); cadrer(c, cam, 1.1);
    // le faisceau monte du socle jusqu'au ciel
    c.save(); if (fa < 1) { c.beginPath(); c.rect(0, lerp(395, -20, fa), 640, 500); c.clip(); }
    P.pose(c, 'faisceau', { a: 0.92 * vif });
    c.restore();
    grain(c, (x) => {
      if (set > 0) rais(x, t, { x: RX, y: ry, L: 330, n: 11, couleur: '#ffcf6a', a: 0.13 * set + 0.12 * choc });
      // filets qui montent dans le faisceau
      for (let i = 0; i < 26; i++) { const k = boucle(t * (0.35 + 0.5 * hash(i, 2)) + hash(i, 3), 1); const px = RX + (hash(i, 1) - 0.5) * 92; const y = lerp(385, -20, k); if (y < lerp(395, -20, fa)) continue; x.fillStyle = rgba(i % 3 ? '#7fe6ff' : '#eaffff', 0.55 * (1 - k * 0.7) * fa); x.fillRect(Math.round(px), Math.round(y), i % 4 ? 1 : 2, 8 + 16 * hash(i, 5)); }
      halo(x, RX, 392, 90, '#5ae8ff', 0.3 * vif);
    });

    // la relique, d'un bloc : elle tourne sur elle-même comme une pièce, ses lumières la suivent
    const bloc = (dessin) => { c.save(); c.translate(RX, ry); c.scale(w * face * (1 + 0.03 * choc), 1 + 0.03 * choc); c.translate(-RX, -RY); dessin(); c.restore(); };
    const bat = d >= 0 ? boucle(d, 3.4) : -1; const feu = (i) => (d >= i * 0.07 ? 0.82 + 0.1 * Math.sin(t * 2 + i) + 0.2 * cloche(inv(i * 0.2, i * 0.2 + 0.7, bat)) : 0) * set;
    const veille = (0.14 + 0.05 * Math.sin(t * 5)) * (1 - set); // avant le set, un reste de feu couve
    bloc(() => {
      P.pose(c, 'aura', { a: set * (0.85 + 0.12 * Math.sin(t * 1.9) + 0.25 * choc) });
      P.pose(c, 'relique', { reflet: w < 0.97 ? ['#04060f', 0.5 * (1 - w)] : ['#8fe8ff', 0.3 * cloche(inv(SET - 0.3, SET + 0.1, t))] });
      P.pose(c, 'or', { a: set * (0.92 + 0.08 * Math.sin(t * 1.9)) + 0.1 * choc });
      P.pose(c, 'soleil', { a: veille * 1.6 + set * (0.9 + 0.12 * Math.sin(t * 2.6)) + 0.04 * choc });
      for (const [i, n] of [[1, 'droite'], [2, 'bas'], [3, 'gauche']]) P.pose(c, n, { a: veille + feu(i) });
      if (d >= 0) P.pose(c, 'gemme', { reflet: ['#eaffff', clamp(0.08 * choc + 0.12 * cloche(inv(0, 0.7, bat)))] });
    });

    // la gemme manquante : elle tombe dans le faisceau et s'enclenche dans l'alvéole du haut
    if (t > CHUTE && d < 0) {
      const k = ease.in(inv(CHUTE, SET, t)); const gy = lerp(-50, GY, k); const s = lerp(1.35, 1, k);
      grain(c, (x) => { for (let j = 1; j < 12; j++) { const q = ease.in(clamp(inv(CHUTE, SET, t) - j * 0.028)); halo(x, GX, lerp(-50, GY, q), 26 - j * 1.6, '#3aa8ff', 0.13 * (1 - j / 12)); } });
      P.pose(c, 'gemme', { dx: 0, dy: gy - GY, s, ang: (1 - k) * 2.6, reflet: ['#9fe8ff', 0.1] });
      grain(c, (x) => { halo(x, GX, gy, 60, '#3aa8ff', 0.16); scintille(x, GX + 7, gy - 9, 12, 0.5, '#dff6ff'); });
    }
    grain(c, (x) => {
      if (t > SET - 0.55 && d < 0.05) converge(x, t, { x: GX, y: GY, n: 40, rayon: [45, 120], couleurs: ['#8ff0ff', '#ffffff'], a: 0.7 * inv(SET - 0.55, SET, t) });
      if (d >= 0) {
        halo(x, RX, ry, 230, '#ffc24a', 0.2 * choc); halo(x, GX, GY, 46, '#5ad8ff', 0.3 * Math.exp(-d * 7));
        anneauSol(x, d / 1.1, { x: RX, y: ry, r: 330, aplat: 0.96, couleur: '#ffd98a', a: 0.7, ep: 1.6 });
        gerbe(x, d, { x: GX, y: GY, n: 60, rayon: [20, 150], couleurs: ['#ffffff', '#8ff0ff', '#4ab8ff'], graine: 5, chute: 20, duree: 0.9 });
        gerbe(x, d - 0.08, { x: RX, y: ry, n: 120, rayon: [90, 300], couleurs: ['#fff2b0', '#ffd36a', '#ff9f3a', '#8ff0ff'], graine: 17, chute: 30, duree: 1.5 });
        // chaque gemme jette son éclat à son tour
        for (let i = 0; i < 4; i++) { const e = cloche(inv(i * 0.2, i * 0.2 + 0.6, bat)); if (e < 0.03 || w < 0.9) continue; const [px, py] = P.centre(GEMMES[i]); scintille(x, px, py + ry - RY, 18 * e, 0.38 * e, '#dffcff'); }
        if (vire) halo(x, RX, ry, 120, '#ffe6a0', 0.25 * Math.abs(vire));
      }
      const pied = d >= 0 ? inv(0, 1.4, boucle(d, 3.4)) : t / 1.4; if (pied < 1) anneauSol(x, pied, { x: RX, y: 396, r: 210, aplat: 0.24, couleur: '#5ae8ff', a: 0.55, ep: 1.4 });
      poussiere(x, t, { n: 46, x: 130, y: 60, l: 380, h: 350, vx: 0, vy: -16, couleurs: ['#ffd98a'], a: 0.15 + 0.45 * set });
    });
    c.restore();

    // les six cristaux gravitent autour d'elle, devant le reste ; le set complet les fait vibrer
    for (let i = 0; i < 6; i++) {
      const n = `cristal${i}`; const [x0, y0] = P.centre(n); const a = t * (0.5 + 0.12 * hash(i, 1)) + i * 1.9; const r = Math.hypot(x0 - RX, y0 - RY); const f = 20 * choc * (1 - Math.exp(-d * 9));
      c.save(); cadrer(c, cam, 1.25 + 0.3 * hash(i, 8));
      P.pose(c, n, { dx: Math.cos(a) * 9 + ((x0 - RX) / r) * f, dy: Math.sin(a) * 7 + ((y0 - RY) / r) * f, ang: Math.sin(a * 0.8) * 0.16, reflet: ['#8ff0ff', clamp(0.3 * choc + 0.16 * set * cloche(inv(0.7, 1.5, boucle(d + i * 0.15, 3.4))) + 0.04 * bruit(t * 3, i))] });
      c.restore();
    }
    flash(c, 0.06 * choc * choc, '#ffe9b8');
  },
};
