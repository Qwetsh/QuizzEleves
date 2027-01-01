// Grimoire à la dérive — un grimoire flotte dans le vide : une nouvelle RUNE s'inscrit à ton codex.
// Un vieux grimoire relié dérive parmi les étoiles, ses pages tournent seules ; une rune s'allume, se détache de la page et file vers nous.
import {
  TAU, fond, nebuleuse, creerEtoiles, etoiles, halo, particules, scintille, flash, ondeChoc, faisceau, planete,
  inv, ease, clamp, rgba, boucle, hash, cloche, lerp,
} from '../kit.js';

const P = 6;                       // un cycle : pages qui tournent → rune qui s'allume → s'envole → plane → file vers nous
const ALLUME = 1.45; const ENVOL = 1.95; const ARRIVE = 2.9; const PART = 5.3;
const HX = 320; const HY = 138;    // où la rune plane devant nous
const APLAT = 0.6;                 // le livre est vu un peu par-dessus
const RUNE_P = [104, -6];          // emplacement de la rune sur la page de droite (repère du livre)
const CUIR = '#5a1a2c'; const OR = '#d8a548';

/* ───── Runes inventées (unités : -1..1) ───── */
const cercle = (cx, cy, r, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const RUNES = [
  [[[0, 1], [0, -1]], [[0, -0.15], [-0.62, -0.8]], [[0, -0.15], [0.62, -0.8]], cercle(0, 0.5, 0.16, 10)],
  [[[0, -1], [0.55, -0.25], [0, 0.5], [-0.55, -0.25], [0, -1]], [[0, 0.5], [0, 1]], [[-0.4, 0.78], [0.4, 0.78]], [[-0.55, -0.25], [-0.85, -0.6]], [[0.55, -0.25], [0.85, -0.6]]],
  [[[-0.62, -0.9], [0, -0.3], [0.62, -0.9]], [[0, -0.3], [0, 1]], [[-0.5, 0.35], [0, 0.75], [0.5, 0.35]]],
  [cercle(0, -0.32, 0.48), cercle(0, -0.32, 0.12, 8), [[-0.32, 0.22], [-0.6, 1]], [[0, 0.18], [0, 1]], [[0.32, 0.22], [0.6, 1]]],
];
function dessineRune(c, traits, x, y, s, sy, a, coeur = '#f0ffff') {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
  for (const [w, coul, al] of [[s * 0.42, '#6a3aff', 0.22], [s * 0.17, '#5ad8ff', 0.75], [s * 0.06, coeur, 1]]) {
    c.strokeStyle = rgba(coul, al * a); c.lineWidth = Math.max(1, w); c.beginPath();
    for (const tr of traits) tr.forEach(([u, v], i) => (i ? c.lineTo(x + u * s, y + v * s * sy) : c.moveTo(x + u * s, y + v * s * sy)));
    c.stroke();
  }
  c.restore();
}

/* ───── Le grimoire ───── */
// Repère du livre : origine au milieu du dos, x vers la droite, y vers le bas (aplati de APLAT).
function versEcran(b, lx, ly) {
  const y = ly * APLAT; const co = Math.cos(b.rot); const si = Math.sin(b.rot);
  return [b.x + (lx * co - y * si) * b.s, b.y + (lx * si + y * co) * b.s];
}
// Contour d'une page (côté sg = ±1) déformée par la reliure ; tourne : angle 0 (à droite) → π (à gauche).
function pageForme(c, sg, ang = 0) {
  const N = 10; const haut = []; const bas = [];
  // une page qui tourne se courbe : son bord libre traîne derrière la reliure
  let px = 6; let pz = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    if (i > 0) { const a = ang - Math.sin(ang) * 0.55 * u; px += Math.cos(a) * 18.2; pz += Math.sin(a) * 18.2; }
    const creux = (1 - u) ** 3 * 14;
    const x = ang === 0 ? sg * (6 + u * 182) : px;
    const lift = ang === 0 ? 0 : pz * 0.55;
    haut.push([x, -120 - creux * 0.2 - lift]); bas.push([x, 120 - creux * 1.0 - lift]);
  }
  c.beginPath(); haut.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  for (let i = N; i >= 0; i--) c.lineTo(bas[i][0], bas[i][1]);
  c.closePath();
}
function lignesTexte(c, sg, graine, a) {
  c.strokeStyle = rgba('#5a3418', 0.4 * a); c.lineWidth = 2;
  for (let r = 0; r < 11; r++) {
    const y = -92 + r * 17; let x = 24;
    while (x < 168) {
      const l = 8 + hash(r * 13 + x, graine) * 22; const mx = sg * (x + l / 2);
      // la page de droite garde une place vide pour la rune
      if (!(sg > 0 && ((mx - RUNE_P[0]) / 56) ** 2 + ((y - RUNE_P[1]) / 60) ** 2 < 1)) { c.beginPath(); c.moveTo(sg * x, y); c.lineTo(sg * Math.min(168, x + l), y); c.stroke(); }
      x += l + 5;
    }
  }
}
function grimoire(c, t, b, e, tourne, revele, runeIdx, empreinte) {
  c.save(); c.translate(b.x, b.y); c.rotate(b.rot); c.scale(b.s, b.s * APLAT);
  // couverture de cuir
  c.fillStyle = '#1a0810'; c.beginPath(); c.roundRect(-214, -132, 428, 276, 14); c.fill();
  const cg = c.createLinearGradient(-210, -130, 210, 130); cg.addColorStop(0, '#7a2a3a'); cg.addColorStop(0.5, CUIR); cg.addColorStop(1, '#2a0a14');
  c.fillStyle = cg; c.beginPath(); c.roundRect(-210, -138, 420, 272, 14); c.fill();
  c.strokeStyle = rgba(OR, 0.5); c.lineWidth = 2; c.setLineDash([6, 5]); c.beginPath(); c.roundRect(-200, -128, 400, 252, 10); c.stroke(); c.setLineDash([]);
  // coins dorés
  c.fillStyle = OR;
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.moveTo(sx * 210, sy * 136); c.lineTo(sx * 176, sy * 136); c.lineTo(sx * 210, sy * 104); c.closePath(); c.fill(); }
  // tranche des pages (épaisseur)
  for (const sg of [-1, 1]) {
    c.fillStyle = '#c8b088'; c.beginPath(); c.moveTo(sg * 8, 124); c.lineTo(sg * 190, 120); c.lineTo(sg * 190, 132); c.lineTo(sg * 8, 136); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(90,60,30,0.5)'; c.lineWidth = 1; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(sg * 10, 126 + i * 2.6); c.lineTo(sg * 190, 122 + i * 2.6); c.stroke(); }
  }
  // pages fixes
  for (const sg of [-1, 1]) {
    pageForme(c, sg);
    const g = c.createLinearGradient(sg * 6, 0, sg * 190, 0);
    g.addColorStop(0, '#9a7a4a'); g.addColorStop(0.12, '#e6cf9c'); g.addColorStop(0.7, '#f6e6bc'); g.addColorStop(1, '#e2c890');
    c.fillStyle = g; c.fill();
  }
  // épaisseur des cahiers, visible sur les bords extérieurs
  c.strokeStyle = 'rgba(120,90,50,0.55)'; c.lineWidth = 1.2;
  for (const sg of [-1, 1]) for (let i = 0; i < 4; i++) { const x = sg * (189 + i * 2.2); c.beginPath(); c.moveTo(x, -118 + i * 2); c.lineTo(x, 120 + i * 3); c.stroke(); }
  // page de gauche : texte et schéma enluminé
  lignesTexte(c, -1, 3, 1);
  c.strokeStyle = rgba('#8a5a1a', 0.55); c.lineWidth = 2.5;
  c.beginPath(); c.arc(-96, -10, 40, 0, TAU); c.stroke();
  c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.moveTo(-96, -10); c.lineTo(-96 + Math.cos(a) * 40, -10 + Math.sin(a) * 40); } c.stroke();
  // page de droite : texte et, quand elle est révélée, la rune à l'encre
  lignesTexte(c, 1, 5 + runeIdx, 1);
  if (revele > 0) {
    c.save(); c.globalAlpha = revele; c.strokeStyle = '#4a2a12'; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); for (const tr of RUNES[runeIdx]) tr.forEach(([u, v], i) => (i ? c.lineTo(RUNE_P[0] + u * 34, RUNE_P[1] + v * 34) : c.moveTo(RUNE_P[0] + u * 34, RUNE_P[1] + v * 34))); c.stroke();
    c.strokeStyle = rgba('#8a5a1a', 0.6); c.lineWidth = 2; c.beginPath(); c.arc(RUNE_P[0], RUNE_P[1], 46, 0, TAU); c.stroke();
    c.restore();
  }
  if (empreinte > 0) {
    c.fillStyle = rgba('#7a5aa0', 0.18 * empreinte); c.beginPath(); c.arc(RUNE_P[0], RUNE_P[1], 40, 0, TAU); c.fill();
    c.save(); c.globalAlpha = 0.25 * empreinte; c.strokeStyle = '#6a4a8a'; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath(); for (const tr of RUNES[runeIdx]) tr.forEach(([u, v], i) => (i ? c.lineTo(RUNE_P[0] + u * 34, RUNE_P[1] + v * 34) : c.moveTo(RUNE_P[0] + u * 34, RUNE_P[1] + v * 34))); c.stroke();
    c.restore();
  }
  // ombre du dos
  const og = c.createLinearGradient(-30, 0, 30, 0); og.addColorStop(0, 'rgba(60,30,10,0)'); og.addColorStop(0.5, 'rgba(60,30,10,0.45)'); og.addColorStop(1, 'rgba(60,30,10,0)');
  c.fillStyle = og; c.fillRect(-30, -126, 60, 252);
  // page qui tourne
  for (const ang of tourne) {
    pageForme(c, 1, ang);
    const dos = ang > Math.PI / 2;
    const g = c.createLinearGradient(0, 0, 190 * Math.cos(ang), 0);
    g.addColorStop(0, dos ? '#b89a68' : '#d8bf8a'); g.addColorStop(1, dos ? '#e8d2a0' : '#f8ecc8');
    c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(110,80,40,0.45)'; c.lineWidth = 1.5; c.stroke();
    c.save(); c.clip(); c.globalAlpha = 0.5;
    c.strokeStyle = 'rgba(90,52,24,0.45)'; c.lineWidth = 2;
    for (let r = 0; r < 9; r++) { const y = -84 + r * 19; c.beginPath(); c.moveTo(30 * Math.cos(ang), y - Math.sin(ang) * 16); c.lineTo(150 * Math.cos(ang), y - Math.sin(ang) * 83); c.stroke(); }
    c.restore();
  }
  // signet de soie qui pend sous le dos
  c.restore();
  const [sx, sy] = versEcran(b, 4, 128);
  c.save(); c.strokeStyle = '#a01a2a'; c.lineWidth = 7; c.lineCap = 'butt'; c.beginPath(); c.moveTo(sx, sy);
  c.quadraticCurveTo(sx + Math.sin(t * 1.3) * 14, sy + 30, sx + 6 + Math.sin(t * 1.3 + 1) * 10, sy + 62); c.stroke(); c.restore();
}

// Page volante (au loin).
function feuilleVolante(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  c.fillStyle = 'rgba(232,212,168,0.85)'; c.beginPath(); c.moveTo(-16, -20); c.quadraticCurveTo(0, -24, 16, -20); c.lineTo(16, 20); c.quadraticCurveTo(0, 16, -16, 20); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(90,52,24,0.4)'; c.lineWidth = 1.2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-11, -12 + i * 6); c.lineTo(11, -12 + i * 6); c.stroke(); }
  c.restore();
}

export default {
  pose: 3.4,
  prepare(r) {
    return {
      etoiles: creerEtoiles(r, 190),
      feuilles: Array.from({ length: 4 }, (_, i) => ({ x: [70, 560, 120, 600][i], y: [120, 90, 400, 380][i], s: 0.7 + r() * 0.5, ph: r() * TAU })),
    };
  },
  dessine(c, t, e) {
    fond(c, '#030616', '#0a0a24');
    nebuleuse(c, 90, 100, 280, '#1a7a9a', 0.55); nebuleuse(c, 200, 30, 200, '#2a4ab0', 0.35); nebuleuse(c, 560, 80, 260, '#5a2ab8', 0.6);
    nebuleuse(c, 520, 410, 280, '#3a1a8a', 0.5); nebuleuse(c, 40, 360, 220, '#4a1a7a', 0.45); nebuleuse(c, 330, 30, 220, '#3a3ab0', 0.3);
    nebuleuse(c, 620, 250, 160, '#1a5a9a', 0.35);
    etoiles(c, t, e.etoiles, { vx: -6 });
    planete(c, 70, 420, 44, { base: '#3a8a9a', ombre: '#06141a', atmo: '#5ad8ff', bandes: ['#2a6a7a', '#6ab8c8'], rot: t * 0.15 });
    for (const f of e.feuilles) feuilleVolante(c, f.x + Math.sin(t * 0.3 + f.ph) * 14, f.y + Math.cos(t * 0.4 + f.ph) * 10, f.s, Math.sin(t * 0.5 + f.ph) * 0.6);

    const n = Math.floor(t / P); const q = boucle(t, P); const runeIdx = ((n % RUNES.length) + RUNES.length) % RUNES.length;
    // le grimoire dérive (il arrive de loin au tout début)
    const arr = ease.outCube(inv(0, 1.2, t));
    const b = { x: lerp(170, 320, arr) + Math.sin(t * 0.4) * 12, y: lerp(260, 318, arr) + Math.sin(t * 0.7) * 8, rot: -0.07 + Math.sin(t * 0.5) * 0.04 - 0.25 * (1 - arr), s: lerp(0.55, 1, arr) };

    // pages qui tournent toutes seules : trois au tout début, deux à chaque cycle ensuite
    const tours = n === 0 ? [[0.25, 0.75], [0.55, 1.05], [0.85, 1.4]] : [[0.15, 0.8], [0.6, 1.3]];
    const tourne = [];
    for (const [d, f] of tours) { const k = inv(d, f, q); if (k > 0 && k < 1) tourne.push(ease.inOut(k) * Math.PI); }
    const revele = inv(tours[tours.length - 1][1] - 0.25, tours[tours.length - 1][1], q);
    // la rune : s'allume sur la page, se détache, vient planer devant nous, puis file vers nous
    const allume = inv(ALLUME, ENVOL, q);
    const envol = ease.inOut(inv(ENVOL, ARRIVE, q));
    const part = ease.inCube(inv(PART, P, q));
    const [rx0, ry0] = versEcran(b, RUNE_P[0], RUNE_P[1]);

    // lueur sous le livre (magie dormante)
    halo(c, b.x, b.y, 260 * b.s, '#3a8bd0', 0.22 + 0.1 * Math.sin(t * 1.2), 'doux');
    grimoire(c, t, b, e, tourne, revele * (1 - envol), runeIdx, envol > 0 ? 1 - part : 0);
    // la rune à l'encre s'embrase sur la page
    if (allume > 0 && envol < 1) {
      const a = allume * (1 - envol);
      dessineRune(c, RUNES[runeIdx], rx0, ry0, 34 * b.s, APLAT, a);
      faisceau(c, rx0, ry0 + 10, 40, 80, 200, '#5ad8ff', 0.6 * a * (1 - envol * 0.5), t);
      halo(c, rx0, ry0, 90, '#5ad8ff', 0.5 * a);
    }
    // poussière d'or autour du livre
    particules(c, t, { n: 26, graine: 3, source: (i, h) => [b.x + (h - 0.5) * 380, b.y + (hash(i, 9) - 0.5) * 120], angle: -Math.PI / 2, ecart: 1, vitesse: [6, 22], vie: [2, 4], taille: [0.8, 1.8], couleurs: ['#ffd98a', '#fff2c8'] });

    if (envol > 0) {
      // trajectoire : de la page vers le point de vol stationnaire, en grandissant et en se redressant
      const x = lerp(rx0, HX, envol) + Math.sin(envol * Math.PI) * -40; const y = lerp(ry0, HY, envol) - Math.sin(envol * Math.PI) * 30;
      const flot = clamp(q - ARRIVE) > 0 ? Math.sin((q - ARRIVE) * 1.6) * 6 : 0;
      const s = lerp(34 * b.s, 56, envol) * (1 + part * 2.4) * (1 + 0.04 * Math.sin(t * 3));
      const sy = lerp(APLAT, 1, ease.out(clamp(envol * 1.5)));
      const a = 1 - part;
      // traînée de lumière
      for (let i = 1; i < 12; i++) {
        const k = clamp(envol - i * 0.03); if (k <= 0 || envol >= 1) break;
        const tx = lerp(rx0, HX, k) + Math.sin(k * Math.PI) * -40; const ty = lerp(ry0, HY, k) - Math.sin(k * Math.PI) * 30;
        halo(c, tx, ty, 26 - i * 1.5, '#5ad8ff', 0.5 * (1 - i / 12), 'net');
      }
      // sceau du codex autour de la rune (une fois arrivée)
      const sceau = ease.outBack(inv(ARRIVE - 0.1, ARRIVE + 0.5, q)) * a;
      halo(c, x, y + flot, s * 2.6, '#4a6aff', 0.45 * a);
      if (sceau > 0) {
        c.save(); c.translate(x, y + flot); c.rotate(t * 0.4); c.globalCompositeOperation = 'lighter';
        const R = s * 1.55 * sceau;
        c.strokeStyle = rgba('#7ab8ff', 0.6 * sceau); c.lineWidth = 2; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.stroke();
        c.strokeStyle = rgba('#b48bff', 0.45 * sceau); c.lineWidth = 1.5; c.beginPath(); c.arc(0, 0, R * 1.14, 0, TAU); c.stroke();
        for (let i = 0; i < 12; i++) { const an = (i / 12) * TAU; c.strokeStyle = rgba('#d8f0ff', 0.7 * sceau); c.lineWidth = 2; c.beginPath(); c.moveTo(Math.cos(an) * R, Math.sin(an) * R); c.lineTo(Math.cos(an) * R * 1.12, Math.sin(an) * R * 1.12); c.stroke(); }
        c.restore();
        for (let i = 0; i < 6; i++) { const an = -t * 1.1 + (i / 6) * TAU; scintille(c, x + Math.cos(an) * s * 1.85, y + flot + Math.sin(an) * s * 1.85, 4 + 2 * hash(i, 2), sceau * (0.5 + 0.5 * Math.sin(t * 4 + i)), '#e8f6ff', t); }
      }
      dessineRune(c, RUNES[runeIdx], x, y + flot, s, sy, a);
      halo(c, x, y + flot, s * 0.9, '#ffffff', 0.35 * a, 'net');
    }
    // arrivée : onde et petit éclat ; départ vers le joueur : souffle lumineux
    ondeChoc(c, HX, HY, 200, inv(ARRIVE, ARRIVE + 0.8, q), '#9ad8ff', 12);
    flash(c, 0.12 * cloche(inv(ARRIVE - 0.05, ARRIVE + 0.25, q)) + 0.1 * cloche(inv(P - 0.35, P, q)), '#bfe6ff');
    if (q > ARRIVE - 0.05) particules(c, t, { n: 24, graine: 50 + n, x: HX, y: HY, rafale: n * P + ARRIVE, vitesse: [70, 200], vie: [0.4, 1], frein: 2.5, taille: [1, 2.4], couleurs: ['#e8f6ff', '#5ad8ff', '#b48bff'], forme: 'etincelle' });
  },
};
