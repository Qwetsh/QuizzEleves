// Cache d'astéroïde — un gros rocher dérive, l'or perce entre ses blocs, puis sa croûte éclate : un trésor apparaît et les pièces s'envolent.
// Scène peinte : le rocher ouvert est celui de l'image ; les blocs qui le ferment sont les astéroïdes peints, posés sur la cavité.
import decor from '../../../assets/anims/tresor/decor.webp';
import calques from '../../../assets/anims/tresor/calques.webp';
import cartes from '../../../assets/anims/tresor/cartes.png';
import plan from '../../../assets/anims/tresor/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, poussiere, fumee } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('tresor', { decor, calques, cartes, plan });
const ARRIVE = 1.1; const FISSURE = 0.95; const ECLATE = 2.3; const PER = 4.4;
const CX = 294; const CY = 251; const VX = 318; const VY = 262; // centre du rocher ; cœur de la cavité
const NB = Object.keys(plan.calques).filter((k) => k.startsWith('bloc')).length; const NR = Object.keys(plan.calques).filter((k) => k.startsWith('roche')).length;
// les gros blocs posés sur la cavité : [calque, x, y (px de travail), taille, angle]
const BLOCS = [['roche3', 800, 775, 0.82, -0.35], ['roche9', 925, 625, 1.2, 0.5], ['roche5', 528, 560, 1.15, 0.4], ['roche1', 690, 250, 1.1, 1.25], ['roche0', 862, 430, 0.98, 1.1], ['roche3', 606, 682, 0.95, 0.3], ['roche0', 628, 385, 1.04, 0.25], ['roche8', 765, 340, 1.25, 0.7], ['roche2', 735, 560, 0.98, -0.12], ['roche12', 690, 805, 1.3, 0.4]]
  .map(([nom, x, y, s, ang], i) => { const bx = x / 2.25; const by = y / 2.25; const d = Math.hypot(bx - VX, by - VY) || 1; const a = Math.atan2(by - VY, bx - VX) + (i === 8 ? 0.9 : 0); return { nom, x: bx, y: by, s, ang, a, v: 300 + 190 * hash(i, 1), tour: (hash(i, 2) - 0.5) * 5, retard: 0.06 * hash(i, 3), d }; });
const ETOILES = [[309, 262, 0], [356, 286, 1.7], [288, 291, 2.9], [375, 252, 4], [322, 320, 5.1], [316, 238, 0.8]]; // points du trésor qui scintillent

// une pièce peinte en vol : elle tournoie (s'aplatit puis se rouvre) en montant vers nous
function volante(c, age, i, vMin, vMax, vie) {
  if (age <= 0 || age >= vie) return;
  const a = -Math.PI / 2 + (hash(i, 31) - 0.5) * 2.7; const v = lerp(vMin, vMax, hash(i, 32)); const d = (v * (1 - Math.exp(-1.4 * age))) / 1.4;
  const nom = `piece${i % 3}`; const [px, py] = P.centre(nom); const s = lerp(0.24, 0.68 + 0.2 * hash(i, 33), ease.out(Math.min(1, age / 1.4))); const tour = Math.sin(age * (4 + 3 * hash(i, 34)) + i);
  P.pose(c, nom, { px, py, x: VX + Math.cos(a) * d * 1.05 + (hash(i, 35) - 0.5) * 50, y: VY + 18 + Math.sin(a) * d * 0.9 + 26 * age * age * (1 - 0.35 * age), s, sx: 0.24 + 0.76 * Math.abs(tour), ang: age * (hash(i, 36) - 0.5) * 3, a: clamp(age * 9) * (1 - inv(vie - 0.7, vie, age)), reflet: ['#ffdf80', 0.16 * Math.max(0, tour) ** 16] });
}

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 3.6,
  dessine(c, t) {
    const arr = ease.outCube(inv(0, ARRIVE, t)); const fend = inv(FISSURE, ECLATE, t); const o = t - ECLATE; const ouvert = o >= 0; const choc = ouvert ? Math.exp(-o * 3) : 0;
    const lumi = ouvert ? clamp(o / 0.3) : 0; const souffle = 0.9 + 0.14 * Math.sin(t * 2.1) + 0.06 * bruit(t * 6, 2);
    const rebond = t - (ECLATE + 3); const ag = rebond > 0 ? boucle(rebond, PER) : 99; const pouls = Math.exp(-ag * 3.2); // de temps en temps, la cavité recrache une poignée de pièces
    const [sx, sy] = secousse(t, 2.6 * ease.in(fend) * (ouvert ? 0 : 1) + 9 * choc + 1.6 * pouls);
    const cam = { zoom: 1.05 + 0.012 * Math.sin(t * 0.33) + 0.025 * fend * (1 - lumi) + 0.02 * choc, dx: Math.sin(t * 0.22) * 5 + sx, dy: Math.cos(t * 0.18) * 4 + sy };
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1 + 0.25 * choc, teinte: [1 + 0.2 * choc, 1 + 0.06 * choc, 1], zones: { 1: 1 + 0.25 * Math.sin(t * 0.8), 2: 1 + 0.25 * Math.sin(t * 0.7 + 2) }, frissons: { 1: 1.3, 2: 1.3 },
      ondes: [...(ouvert && o < 1.2 ? [[VX, VY, 40 + 470 * ease.out(o / 1.2), 24 * (1 - o / 1.2)]] : []), ...(ag < 0.8 ? [[VX, VY, 40 + 260 * ag, 7 * (1 - ag / 0.8)]] : [])] });

    // le champ d'astéroïdes dérive ; l'éclatement les repousse et les dore
    for (let i = 0; i < NR; i++) {
      const [x, y] = P.centre(`roche${i}`); const d = Math.hypot(x - VX, y - VY); const pousse = ouvert ? 13 * ease.outCube(clamp(o / 1.5)) * clamp(300 / d, 0.5, 1.4) : 0;
      c.save(); cadrer(c, cam, i < 4 ? 1.9 : 1 + 0.35 * (i % 3)); P.pose(c, `roche${i}`, { dx: ((x - VX) / d) * pousse + Math.sin(t * 0.3 + i * 1.3) * 6, dy: ((y - VY) / d) * pousse + Math.cos(t * 0.36 + i * 2.2) * 5, ang: Math.sin(t * (i < 4 ? 0.13 : 0.28) + i * 1.7) * (i < 4 ? 0.07 : 0.35), reflet: ['#ffa53a', 0.3 * choc + 0.06 * lumi * souffle + 0.15 * pouls] }); c.restore();
    }

    c.save(); cadrer(c, cam, 1.2);
    // le rocher : il arrive du bas gauche en tournant, puis flotte
    const k = 1 - arr; const ech = lerp(0.62, 1, arr) * (1 + 0.025 * ease.in(fend) * (ouvert ? 0 : 1) - 0.02 * choc);
    c.translate(CX - 215 * k, CY + 120 * k + Math.sin(t * 0.9) * 4 * arr); c.rotate(-0.75 * k + 0.022 * Math.sin(t * 0.55)); c.scale(ech, ech); c.translate(-CX, -CY);
    if (ouvert) grain(c, (x) => halo(x, VX, VY, 300, '#ff8a1e', 0.3 * lumi * souffle + 0.3 * choc));
    P.pose(c, 'roc', { reflet: ['#ff9a2e', 0.35 * choc + 0.1 * pouls] });
    if (!ouvert) {
      // l'or perce : les blocs s'écartent d'un rien et la lumière du trésor passe entre eux
      const g = ease.in(fend); const vib = (i) => bruit(t * 34, 40 + i) * 1.5 * g;
      for (let i = 0; i < NB; i++) { const [x, y] = P.centre(`bloc${i}`); const d = Math.hypot(x - VX, y - VY) || 1; P.pose(c, `bloc${i}`, { dx: ((x - VX) / d) * 6 * g + vib(i), dy: ((y - VY) / d) * 6 * g + vib(i + 9), reflet: ['#ff9a2e', 0.5 * g] }); }
      if (fend > 0) grain(c, (x) => {
        const br = 0.75 + 0.25 * Math.sin(t * 29); halo(x, VX, VY, 60 + 190 * g, '#ff8a1e', 0.9 * g * br); rais(x, t, { x: VX, y: VY, L: 60 + 270 * g, n: 13, ouverture: TAU, base: 24, a: 2.2 * g * g, large: 0.05, couleur: '#ff9a1e' });
        // la lumière court le long des joints, entre les blocs
        for (const b of BLOCS) { const q = clamp(fend * 1.7 - (b.d / 190) * 0.7); if (q > 0) halo(x, lerp(VX, b.x, 0.55), lerp(VY, b.y, 0.55), 58 * q, '#ffb63a', 0.75 * q * br); }
      });
      BLOCS.forEach((b, i) => { const e = 7.5 * g * (0.6 + 0.6 * hash(i, 5)); const ca = Math.cos(b.a); const sa = Math.sin(b.a); P.pose(c, b.nom, { x: b.x + ca * e + vib(i + 20), y: b.y + sa * e + vib(i + 30), s: b.s, ang: b.ang + 0.06 * g * Math.sign(b.tour) + vib(i) * 0.008, reflet: ['#ffa53a', 0.22 * g * g] }); });
      if (fend > 0) grain(c, (x) => {
        const br = 0.7 + 0.3 * Math.sin(t * 29);
        for (let i = 0; i < 70; i++) { const q = boucle(t * (0.9 + hash(i, 7)) + hash(i, 8), 1); const a = hash(i, 9) * TAU; const r0 = 30 + 75 * hash(i, 10); const r = r0 + 95 * q * g; pixel(x, VX + Math.cos(a) * r, VY + Math.sin(a) * r * 1.1, rgba(i % 3 ? '#ffc04a' : '#fff2c0', g * (1 - q) * br), i % 4 ? 1 : 2); }
      });
    } else {
      P.pose(c, 'coeur', { a: lumi * (0.05 + 0.35 * Math.max(0, souffle - 0.86) + 0.4 * choc + 0.28 * pouls) });
      grain(c, (x) => {
        rais(x, t, { x: VX, y: VY - 20, L: 320, n: 12, ouverture: 2.9, base: 20, a: lumi * (0.38 * souffle + 0.7 * choc + 0.45 * pouls), couleur: '#ff9a1e', coeur: '#ffc85a', large: 0.055 });
        poussiere(x, t, { x: VX + 6, y: VY - 32, l: 165, h: 220, n: 60, couleurs: ['#ffd36a', '#fff2c0', '#ffac3a'], vy: -26, a: 0.95 * lumi });
        for (const [px, py, ph] of ETOILES) { const q = Math.max(0, Math.sin(t * 1.5 + ph * 1.3)) ** 10 * lumi; scintille(x, px, py, 4 + 6 * q, 0.65 * q, ph % 2 > 1 ? '#d9c0ff' : '#fff3c4', 0); }
        if (ag < 1) gerbe(x, ag, { x: VX, y: VY + 20, n: 40, angle: -Math.PI / 2, ecart: 2.6, rayon: [40, 150], couleurs: ['#ffd36a', '#fff6d0'], duree: 1, chute: 40 });
      });
    }
    c.restore();

    if (ouvert) {
      c.save(); cadrer(c, cam, 1.2);
      // l'éclatement : poussière de roche, puis les blocs projetés vers nous, éclairés d'or par-derrière
      if (o < 1.8) grain(c, (x) => { for (let i = 0; i < 26; i++) { const d = clamp(o / (1 + 0.8 * hash(i, 61))); if (d >= 1) continue; const a = hash(i, 62) * TAU; const r = 40 + ease.outCube(d) * (110 + 130 * hash(i, 63)); x.fillStyle = rgba(i % 2 ? '#2a1e18' : '#4a3020', 0.34 * (1 - d) ** 1.4); x.beginPath(); x.arc(VX + Math.cos(a) * r, VY + Math.sin(a) * r, 10 + 30 * d, 0, TAU); x.fill(); } }, 'source-over');
      grain(c, (x) => { gerbe(x, o, { x: VX, y: VY, n: 110, rayon: [90, 340], couleurs: ['#ffd36a', '#fff2c0', '#ff9a3a'], duree: 1.3, depart: 40 }); });
      if (o < 1.5) {
        const q = o / 1.5; const loin = 0.3 * q + 0.7 * ease.out(q);
        if (o < 0.28) for (let i = 0; i < NB; i++) { const [x, y] = P.centre(`bloc${i}`); const d = Math.hypot(x - VX, y - VY) || 1; const e = 6 + 330 * o; P.pose(c, `bloc${i}`, { dx: ((x - VX) / d) * e, dy: ((y - VY) / d) * e, ang: (hash(i, 72) - 0.5) * 3 * o, a: 1 - o / 0.28 }); }
        BLOCS.forEach((b, i) => { const d = b.v * loin * 1.15; const r = { x: b.x + Math.cos(b.a) * (d + 7), y: b.y + Math.sin(b.a) * (d + 7), s: b.s * (1 + 1.05 * ease.in(q)), ang: b.ang + b.tour * q * 0.7, a: 1 - inv(0.72, 1, q) }; P.pose(c, b.nom, { ...r, reflet: ['#ff9a2e', 0.4 * (1 - q) ** 2 + 0.06] }); });
      }
      // gravier : de petits astéroïdes peints, soufflés au loin
      if (o < 2.4) for (let i = 0; i < 16; i++) { const q = o / (1.3 + 1.1 * hash(i, 81)); if (q >= 1) continue; const a = hash(i, 82) * TAU; const d = 50 + ease.outCube(q) * (180 + 200 * hash(i, 83)); P.pose(c, `roche${10 + (i % 7)}`, { x: VX + Math.cos(a) * d, y: VY + Math.sin(a) * d * 0.9, s: 0.25 + 0.5 * hash(i, 84), ang: o * (hash(i, 85) - 0.5) * 9, a: 1 - q ** 3, reflet: ['#ffb040', 0.7 * (1 - q)] }); }
      // les pièces : une grande gerbe, puis un flot continu et des rebonds
      for (let i = 0; i < 10; i++) volante(c, o - 0.05 - 0.5 * hash(i, 30), i, 190, 400, 2.6);
      for (let i = 0; i < 5; i++) { const p = 3 + 1.6 * hash(i, 40); const age = boucle(o - 0.5 + hash(i, 41) * p, p); if (o - 0.5 - age >= 0) volante(c, age, 50 + i, 110, 230, p); }
      if (rebond > 0) { const n = Math.floor(rebond / PER); for (let i = 0; i < 6; i++) volante(c, ag - 0.3 * hash(i + n * 9, 50), 90 + i + (n % 7) * 9, 190, 340, 3); }
      if (o > 0.3) grain(c, (x) => fumee(x, t, { x: VX, y: VY + 110, n: 8, l: 150, h: 60, couleur: '#a8703a', a: 0.05 * lumi, r: [8, 22], vitesse: 0.2 }), 'source-over');
      c.restore();
    }
    flash(c, 0.05 * choc + 0.02 * cloche(inv(0, 0.5, ag)), '#ffc468');
  },
};
