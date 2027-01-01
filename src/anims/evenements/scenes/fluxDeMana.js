// Flux de mana — une vague d'énergie traverse le plateau : +25 magie pour toi.
// Une grande vague de mana bleu-violet balaie l'écran comme une aurore, illumine les cases du plateau et remplit la fiole de magie.
import {
  W, H, TAU, fond, nebuleuse, creerEtoiles, etoiles, halo, particules, scintille, flash, ondeChoc,
  inv, ease, clamp, rgba, boucle, hash, cloche, lerp, bruit,
} from '../kit.js';

const VAGUE0 = 0.15; const VAGUE1 = 1.9;   // la première vague traverse l'écran
const PLEIN = 2.45;                        // la fiole est pleine
const P = 4.6; const BOUCLE = 2.9;         // ensuite : une nouvelle crête toutes les 4,6 s
const FX = 320; const FY = 238; const FR = 74; // fiole : centre et rayon de la panse
const HORIZON = 318;

// Base et hauteur du rideau d'aurore à l'abscisse x.
const base = (x, t) => 238 + 26 * Math.sin(x * 0.011 + t * 0.9) + 12 * Math.sin(x * 0.027 - t * 1.3);
const haut = (x, t) => 150 + 46 * Math.sin(x * 0.008 + t * 0.5 + 1) + 20 * Math.sin(x * 0.021 - t * 0.8);

/* ───── Le plateau : un chemin de cases qui serpente au premier plan, de gauche à droite ───── */
const CASES = Array.from({ length: 9 }, (_, i) => ({
  x: 34 + i * 72, y: 414 + 24 * Math.cos(i * 0.8 + 0.4), r: 27, coul: ['#4a8bff', '#3ad0a0', '#ffb84a', '#c45bff', '#ff6a8a'][i % 5],
}));
function plateau(c, t, eclaire) {
  // sol du plateau (grille qui s'efface vers l'horizon)
  const g = c.createLinearGradient(0, HORIZON, 0, H); g.addColorStop(0, 'rgba(40,30,90,0)'); g.addColorStop(1, 'rgba(40,30,100,0.55)');
  c.fillStyle = g; c.fillRect(-2, HORIZON, W + 4, H - HORIZON + 2);
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#5a6bff', 0.12); c.lineWidth = 1;
  for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(FX + i * 20, HORIZON); c.lineTo(FX + i * 140, H + 10); c.stroke(); }
  for (let j = 1; j < 8; j++) { const y = HORIZON + (H - HORIZON) * (j / 8) ** 1.8; c.beginPath(); c.moveTo(-2, y); c.lineTo(W + 2, y); c.stroke(); }
  c.restore();
  // liaisons entre cases
  c.save(); c.strokeStyle = rgba('#8a9bff', 0.4); c.lineWidth = 3; c.setLineDash([5, 7]);
  c.beginPath(); CASES.forEach((k, i) => (i ? c.lineTo(k.x, k.y) : c.moveTo(k.x, k.y))); c.stroke(); c.setLineDash([]); c.restore();
  for (const k of CASES) {
    const e = eclaire(k.x);
    c.fillStyle = '#0a0820'; c.beginPath(); c.ellipse(k.x, k.y + 6, k.r, k.r * 0.45, 0, 0, TAU); c.fill();
    const cg = c.createLinearGradient(0, k.y - k.r * 0.45, 0, k.y + k.r * 0.45); cg.addColorStop(0, '#3e3870'); cg.addColorStop(1, '#1c1838');
    c.fillStyle = cg; c.beginPath(); c.ellipse(k.x, k.y, k.r, k.r * 0.45, 0, 0, TAU); c.fill();
    c.strokeStyle = rgba(k.coul, 0.6 + 0.4 * e); c.lineWidth = 3; c.stroke();
    c.fillStyle = rgba(k.coul, 0.35 + 0.5 * e); c.beginPath(); c.ellipse(k.x, k.y, k.r * 0.35, k.r * 0.16, 0, 0, TAU); c.fill();
    if (e > 0.02) { halo(c, k.x, k.y, k.r * 2.6, '#6ab8ff', 0.75 * e); halo(c, k.x, k.y - 4, k.r * 1.1, '#e0f4ff', 0.6 * e, 'net'); }
  }
}

/* ───── L'aurore ───── */
// Peint le rideau entre x0 et x1 ; intensite(x) donne l'éclat local (0..1+).
// Le voile est peint par bandes de 16 px cisaillées pour suivre la base ondulante : un seul dégradé suffit.
function aurore(c, t, x0, x1, intensite, dy, coulBas, coulHaut, aFond) {
  if (x1 <= x0) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(0, -250, 0, 18);
  g.addColorStop(0, rgba(coulHaut, 0)); g.addColorStop(0.42, rgba(coulHaut, 0.3 * aFond)); g.addColorStop(0.8, rgba(coulBas, 0.5 * aFond));
  g.addColorStop(0.93, rgba('#cfefff', 0.6 * aFond)); g.addColorStop(1, rgba(coulBas, 0));
  c.fillStyle = g;
  const pas = 16;
  for (let x = x0; x < x1; x += pas) {
    const xb = Math.min(x + pas, x1); const b1 = base(x, t) + dy; const b2 = base(xb, t) + dy;
    const a = clamp(intensite((x + xb) / 2), 0, 1.6); if (a < 0.01) continue;
    c.save();
    c.translate(x, b1); c.transform(1, (b2 - b1) / (xb - x), 0, 1, 0, 0);
    c.globalAlpha = Math.min(1, a);
    c.fillRect(0, -250, xb - x + 0.6, 268);
    c.restore();
  }
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter';
  // rayons verticaux qui ondulent (la texture du rideau)
  c.lineCap = 'round';
  for (let x = x0, i = 0; x <= x1; x += 6, i++) {
    const b = base(x, t) + dy; const h = haut(x, t) * (0.55 + 0.45 * hash(Math.round(x), 4));
    const a = clamp(0.08 + 0.26 * (0.5 + 0.5 * bruit(x * 0.04 + t * 0.9, 2))) * intensite(x);
    if (a < 0.01) continue;
    if (i % 2) { c.strokeStyle = rgba(coulBas, a * 0.8); c.lineWidth = 3; c.beginPath(); c.moveTo(x, b + 6); c.lineTo(x, b - h * 0.55); c.stroke(); }
    else { c.strokeStyle = rgba(coulHaut, a * 0.55); c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, b); c.lineTo(x, b - h); c.stroke(); }
  }
  c.restore();
}

/* ───── La fiole de magie ───── */
function contourFiole(c) {
  c.beginPath();
  c.moveTo(FX - 17, FY - 92); c.lineTo(FX - 17, FY - FR + 8);
  c.arc(FX, FY, FR, -Math.PI / 2 - 0.235, -Math.PI / 2 + 0.235, true);
  c.lineTo(FX + 17, FY - 92); c.closePath();
}
function fiole(c, t, niveau, eclat) {
  // ombre de lumière sur le plateau
  halo(c, FX, FY + FR + 30, 110, '#5a8bff', 0.25 + 0.25 * eclat, 'doux');
  contourFiole(c); c.fillStyle = 'rgba(16,22,60,0.6)'; c.fill();
  // mana liquide
  const yN = lerp(FY + FR - 4, FY - 70, niveau);
  c.save(); contourFiole(c); c.clip();
  if (niveau > 0.002) {
    c.beginPath(); c.moveTo(FX - 90, yN);
    for (let i = 0; i <= 12; i++) { const x = FX - 90 + i * 15; c.lineTo(x, yN + Math.sin(t * 4 + i * 0.9) * 3 * (0.4 + niveau)); }
    c.lineTo(FX + 90, FY + FR + 4); c.lineTo(FX - 90, FY + FR + 4); c.closePath();
    const lg = c.createLinearGradient(0, yN, 0, FY + FR); lg.addColorStop(0, '#8ad8ff'); lg.addColorStop(0.25, '#5a7bff'); lg.addColorStop(1, '#5a2ad0');
    c.fillStyle = lg; c.fill();
    // remous et bulles
    for (let i = 0; i < 4; i++) { const a = t * 0.9 + i * 1.6; nebuleuse(c, FX + Math.cos(a) * 30, Math.max(yN + 20, FY + Math.sin(a) * 26), 34, i % 2 ? '#b07bff' : '#6ae0ff', 0.32); }
    for (let i = 0; i < 12; i++) {
      const k = boucle(t * (0.35 + hash(i, 1) * 0.3) + hash(i, 2), 1); const y = lerp(FY + FR - 6, yN, k);
      const x = FX + (hash(i, 3) - 0.5) * 90 * Math.sqrt(1 - ((y - FY) / FR) ** 2 * 0.9) + Math.sin(t * 3 + i) * 3;
      if (y > yN + 3) { c.strokeStyle = rgba('#e8f8ff', 0.6 * (1 - k * 0.5)); c.lineWidth = 1.2; c.beginPath(); c.arc(x, y, 1.5 + hash(i, 4) * 3, 0, TAU); c.stroke(); }
    }
  }
  c.restore();
  halo(c, FX, FY + 10, 130, '#5a6bff', (0.2 + 0.35 * niveau) * (0.8 + 0.2 * Math.sin(t * 3)) + 0.25 * eclat, 'doux');
  // verre : reflets
  contourFiole(c); c.strokeStyle = 'rgba(200,225,255,0.65)'; c.lineWidth = 3; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.beginPath(); c.ellipse(FX - 38, FY - 26, 11, 26, 0.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.ellipse(FX - 44, FY - 36, 4, 9, 0.5, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.beginPath(); c.roundRect(FX - 12, FY - 88, 5, 36, 2.5); c.fill();
  // bague dorée gravée de runes, col et bouchon
  const bg = c.createLinearGradient(FX - 26, 0, FX + 26, 0); bg.addColorStop(0, '#6a4410'); bg.addColorStop(0.4, '#ffd88a'); bg.addColorStop(1, '#6a4410');
  c.fillStyle = bg; c.beginPath(); c.roundRect(FX - 24, FY - 102, 48, 12, 4); c.fill();
  c.fillStyle = bg; c.beginPath(); c.roundRect(FX - 21, FY - 56, 42, 9, 3); c.fill();
  c.strokeStyle = 'rgba(80,40,10,0.7)'; c.lineWidth = 1.2;
  for (let i = 0; i < 5; i++) { const x = FX - 14 + i * 7; c.beginPath(); c.moveTo(x, FY - 54); c.lineTo(x + 3, FY - 49); c.stroke(); }
  c.fillStyle = '#8a5a30'; c.beginPath(); c.roundRect(FX - 15, FY - 126, 30, 26, 5); c.fill();
  c.fillStyle = '#a87040'; c.fillRect(FX - 15, FY - 122, 30, 4);
  // gemme sur le bouchon
  const gg = c.createRadialGradient(FX - 2, FY - 130, 1, FX, FY - 128, 9); gg.addColorStop(0, '#f0f8ff'); gg.addColorStop(0.5, '#6ab8ff'); gg.addColorStop(1, '#2a3a9a');
  c.fillStyle = gg; c.beginPath(); c.moveTo(FX, FY - 140); c.lineTo(FX + 9, FY - 130); c.lineTo(FX, FY - 120); c.lineTo(FX - 9, FY - 130); c.closePath(); c.fill();
  halo(c, FX, FY - 130, 22, '#6ab8ff', 0.5 + 0.5 * eclat, 'net');
}

// Jauge circulaire autour de la fiole (douze crans qui s'allument).
function jauge(c, t, niveau, eclat) {
  const N = 12; const R = 112; const a0 = Math.PI * 0.75; const a1 = Math.PI * 2.25;
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < N; i++) {
    const aa = lerp(a0, a1, i / N) + 0.04; const ab = lerp(a0, a1, (i + 1) / N) - 0.04;
    const on = clamp(niveau * N - i);
    c.strokeStyle = 'rgba(20,18,50,0.85)'; c.lineWidth = 12; c.beginPath(); c.arc(FX, FY, R, aa, ab); c.stroke();
    c.strokeStyle = 'rgba(120,130,220,0.35)'; c.lineWidth = 1.5; c.beginPath(); c.arc(FX, FY, R + 6, aa, ab); c.stroke();
    if (on > 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const [w, coul, a] of [[18, '#5a5bff', 0.25], [8, '#7ab8ff', 0.8], [2.5, '#f0faff', 1]]) {
        c.strokeStyle = rgba(coul, a * on * (0.8 + 0.2 * Math.sin(t * 4 - i * 0.6) + 0.4 * eclat)); c.lineWidth = w; c.beginPath(); c.arc(FX, FY, R, aa, lerp(aa, ab, on)); c.stroke();
      }
      c.restore();
    }
  }
  c.restore();
}

export default {
  pose: 3.0,
  prepare(r) {
    return { etoiles: creerEtoiles(r, 200) };
  },
  dessine(c, t, e) {
    fond(c, '#030518', '#0c0828');
    nebuleuse(c, 120, 80, 240, '#2a2a9a', 0.4); nebuleuse(c, 520, 70, 240, '#3a1a8a', 0.4); nebuleuse(c, 320, 300, 300, '#1a1a6a', 0.35);
    etoiles(c, t, e.etoiles, { vx: -4 });

    // front de la première vague, puis crêtes périodiques
    const front = lerp(-160, W + 160, ease.inOut(inv(VAGUE0, VAGUE1, t)));
    const n = t < BOUCLE ? -1 : Math.floor((t - BOUCLE) / P);
    const q = n < 0 ? -1 : boucle(t - BOUCLE, P);
    const crete = q >= 0 && q < 1.8 ? lerp(-160, W + 160, ease.inOut(q / 1.8)) : null;
    const pres = (x, cx, l) => Math.exp(-(((x - cx) / l) ** 2));
    const intens = (x) => {
      let a = x < front ? 0.6 + 0.6 * pres(x, front, 110) : 0.9 * pres(x, front, 40);
      if (crete != null) a += 0.7 * pres(x, crete, 120);
      return a;
    };
    const x1 = Math.min(W + 10, front + 110);
    // aurore lointaine (violette) puis rideau principal (bleu)
    aurore(c, t * 0.8, -10, x1, (x) => intens(x) * 0.6, -60, '#7a4aff', '#d06bff', 0.55);
    aurore(c, t, -10, x1, intens, 0, '#4ab8ff', '#9a5bff', 0.85);
    // crête : bande de lumière blanche qui balaie
    for (const cx of [front < W + 120 ? front : null, crete]) {
      if (cx == null) continue;
      for (let i = 0; i < 4; i++) { const yy = base(cx, t) - i * 40; halo(c, cx - 10, yy, 70 - i * 8, i ? '#9a7bff' : '#bfe8ff', 0.35 - i * 0.06, 'doux'); }
      particules(c, t, { n: 26, graine: cx === front ? 5 : 6, source: (i, h) => [cx - h * 60, base(cx, t) - hash(i, 8) * haut(cx, t)], angle: 0, ecart: 1.2, vitesse: [30, 100], vie: [0.4, 1], taille: [1, 2.4], couleurs: ['#e8f8ff', '#9ad8ff', '#c9a8ff'] });
    }

    // le plateau s'illumine au passage de la vague
    plateau(c, t, (x) => {
      let a = 0.9 * pres(x, front, 70) + (x < front ? 0.12 : 0);
      if (crete != null) a += 0.9 * pres(x, crete, 70);
      return clamp(a);
    });

    // la fiole se remplit à mesure que la vague passe
    const niveau = ease.inOut(inv(0.7, PLEIN, t)) * (1 - 0.06 * (crete != null ? 1 - pres(FX, crete, 160) : 1) * clamp(t - PLEIN));
    const plein = cloche(inv(PLEIN - 0.05, PLEIN + 0.45, t));
    const pulse = q >= 0 ? cloche(inv(0.8, 1.8, q)) : 0;
    const eclat = plein + pulse;
    jauge(c, t, ease.inOut(inv(0.7, PLEIN, t)), eclat);
    // filets de mana aspirés par la fiole
    const aspire = cloche(inv(0.4, PLEIN + 0.3, t)) + (q >= 0 ? cloche(inv(0.2, 1.6, q)) : 0) * 0.8;
    if (aspire > 0.02) {
      for (let i = 0; i < 28; i++) {
        const u = boucle(t * 0.7 + hash(i, 1), 1); const sx = 30 + hash(i, 2) * 580; const sy = base(sx, t) - hash(i, 3) * 80;
        const cx1 = (sx + FX) / 2; const cy1 = Math.min(sy, 110) - 40;
        const x = (1 - u) ** 2 * sx + 2 * (1 - u) * u * cx1 + u * u * FX; const y = (1 - u) ** 2 * sy + 2 * (1 - u) * u * cy1 + u * u * (FY - 126);
        halo(c, x, y, 6 + 6 * hash(i, 4), i % 3 ? '#8ad0ff' : '#c9a8ff', aspire * 0.9 * Math.sin(u * Math.PI), 'net');
      }
    }
    fiole(c, t, niveau, eclat);
    // étincelles qui tournent autour de la fiole pleine
    const fini = clamp(inv(PLEIN, PLEIN + 0.6, t));
    for (let i = 0; i < 8; i++) {
      const a = t * 1.2 + (i / 8) * TAU; const rr = 100 + 8 * Math.sin(t * 2 + i);
      scintille(c, FX + Math.cos(a) * rr, FY + Math.sin(a) * rr * 0.9, 4 + 3 * hash(i, 2), fini * (0.4 + 0.6 * Math.abs(Math.sin(t * 2.5 + i))) * (0.7 + eclat), '#e8f4ff', t);
    }
    // temps forts : fiole pleine (onde + éclat), puis une onde plus douce à chaque crête
    ondeChoc(c, FX, FY, 240, t > PLEIN ? lerp(0.16, 1, inv(PLEIN, PLEIN + 0.8, t)) : 0, '#bfe6ff', 14);
    if (q >= 0 && q > 0.9) ondeChoc(c, FX, FY, 190, lerp(0.22, 1, inv(0.9, 1.8, q)), '#c9a8ff', 8);
    if (t > PLEIN - 0.05) particules(c, t, { n: 30, graine: 12, x: FX, y: FY - 40, rafale: PLEIN, vitesse: [90, 240], vie: [0.5, 1.1], frein: 2.2, taille: [1, 2.6], couleurs: ['#e8f8ff', '#6ab8ff', '#c9a8ff'], forme: 'etincelle' });
    flash(c, 0.13 * plein, '#cfe8ff');
  },
};
