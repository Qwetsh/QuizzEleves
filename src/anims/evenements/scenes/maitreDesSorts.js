// Maître des sorts errant — un vieux mage t'enseigne un SORT complet (runes comprises).
// Le vieux mage des étoiles (longue cape, bâton à cristal) trace un grand cercle de sort : ses anneaux de runes s'emboîtent puis tournent.
import {
  TAU, fond, nebuleuse, creerEtoiles, etoiles, halo, particules, scintille, flash, ondeChoc, planete,
  inv, ease, clamp, rgba, boucle, hash, cloche, lerp,
} from '../kit.js';

const MX = 164; const MY = 282; const ME = 0.86;   // le mage : taille réduite autour de sa taille
const CX = 436; const CY = 236; const R = 152;    // le cercle de sort
const TRACE0 = 0.55; const TRACE1 = 1.65;         // le grand cercle se trace
const ANN2 = 1.45; const ANN3 = 1.75; const COEUR = 2.05; const VERROU = 2.35;
const P = 4.2;                                     // ensuite : une impulsion du mage toutes les 4,2 s
const OR = '#ffcf6a'; const CYAN = '#6ae8ff';

/* ───── Glyphes du cercle (unités -1..1) ───── */
const rond = (cx, cy, r, a0 = 0, a1 = TAU, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n); return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const GLYPHES = [
  [rond(0, -0.25, 0.55), [[0, 0.3], [0, 1]], [[-0.5, 0.65], [0, 0.45], [0.5, 0.65]]],
  [[[-0.85, 0.7], [0, -0.85], [0.85, 0.7], [-0.85, 0.7]], rond(0, 0.15, 0.2, 0, TAU, 6)],
  [[[0, -1], [0.8, 0], [0, 1], [-0.8, 0], [0, -1]], [[0, -0.4], [0, 0.4]]],
  [rond(0, 0, 0.75, -0.6, Math.PI + 0.6), [[-0.9, 0.35], [0.9, 0.35]]],
  [[[0, -0.6], [0, 0.6]], rond(0, -0.8, 0.22, 0, TAU, 6), rond(0, 0.8, 0.22, 0, TAU, 6)],
  [[[-0.7, -0.9], [0.7, -0.9], [-0.7, 0.9], [0.7, 0.9], [-0.7, -0.9]]],
  [[[-0.8, 0], [0, -0.8], [0.8, 0], [0, 0.8], [-0.8, 0]], [[0, -0.8], [0, 0.8]], [[-0.8, 0], [0.8, 0]]],
  [[[-0.75, 0.1], [0, -0.65], [0.75, 0.1]], [[-0.75, 0.85], [0, 0.1], [0.75, 0.85]]],
];

/* ───── Le mage ───── */
function mage(c, t, lueur, geste) {
  const vent = (k) => Math.sin(t * 1.6 + k) * 6;
  // cape qui flotte derrière
  c.beginPath(); c.moveTo(-34, -96);
  c.bezierCurveTo(-80, -40, -110, 80, -118 + vent(0), 196);
  for (let i = 0; i <= 6; i++) { const x = lerp(-118, 104, i / 6) + vent(i) * 0.6; const y = 196 + (i % 2 ? 14 : 0) + vent(i + 2) * 0.8; c.lineTo(x, y); }
  c.bezierCurveTo(96, 80, 70, -40, 34, -96); c.closePath();
  const cg = c.createLinearGradient(-110, -90, 100, 200); cg.addColorStop(0, '#3a2a90'); cg.addColorStop(0.5, '#241a68'); cg.addColorStop(1, '#100a34');
  c.fillStyle = cg; c.fill();
  c.save(); c.clip();
  // étoiles brodées sur la cape
  for (let i = 0; i < 26; i++) { const x = -110 + hash(i, 1) * 210; const y = -60 + hash(i, 2) * 250; c.fillStyle = rgba(i % 4 ? '#e8e0ff' : OR, 0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))); c.fillRect(x, y, 2.2, 2.2); }
  c.restore();
  c.strokeStyle = rgba('#8a6aff', 0.45); c.lineWidth = 2; c.stroke();
  // robe
  c.beginPath(); c.moveTo(-30, -92); c.quadraticCurveTo(-52, -40, -62, 186); c.lineTo(62, 186); c.quadraticCurveTo(52, -40, 30, -92); c.closePath();
  const rg = c.createLinearGradient(-60, 0, 60, 0); rg.addColorStop(0, '#16205a'); rg.addColorStop(0.45, '#2e3c8e'); rg.addColorStop(1, '#121a48');
  c.fillStyle = rg; c.fill();
  c.strokeStyle = rgba(OR, 0.9); c.lineWidth = 3; c.beginPath(); c.moveTo(-62, 184); c.lineTo(62, 184); c.stroke();
  c.strokeStyle = rgba(OR, 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 184); c.stroke();
  // ceinture et boucle
  c.fillStyle = '#6a4a20'; c.fillRect(-44, -6, 88, 12);
  c.fillStyle = OR; c.beginPath(); c.roundRect(-11, -9, 22, 18, 4); c.fill();
  c.fillStyle = CYAN; c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill(); halo(c, 0, 0, 14, CYAN, 0.6);
  // bras gauche (côté écran gauche) qui tient le bâton
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#2a3480'; c.lineWidth = 24; c.beginPath(); c.moveTo(-32, -82); c.quadraticCurveTo(-74, -54, -84, -26); c.stroke();
  // bâton (bois noueux, bagues d'or, griffe et cristal)
  const sx = -88;
  c.strokeStyle = '#5a3a1e'; c.lineWidth = 9; c.beginPath(); c.moveTo(sx + 2, 196); c.quadraticCurveTo(sx - 6, 40, sx, -190); c.stroke();
  c.strokeStyle = '#8a5a2e'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(sx - 1, 190); c.quadraticCurveTo(sx - 8, 40, sx - 2, -186); c.stroke();
  for (const y of [-150, -60, 60]) { c.fillStyle = OR; c.fillRect(sx - 7, y, 14, 6); }
  c.strokeStyle = OR; c.lineWidth = 4;
  for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sx, -188); c.quadraticCurveTo(sx + sg * 22, -204, sx + sg * 10, -232); c.stroke(); }
  // main gauche sur le bâton
  c.fillStyle = '#e8c09a'; c.beginPath(); c.arc(sx + 2, -26, 9, 0, TAU); c.fill();
  // tête : visage, sourcils, longue barbe
  c.fillStyle = '#e8c09a'; c.beginPath(); c.ellipse(4, -124, 22, 26, 0, 0, TAU); c.fill();
  c.fillStyle = '#c89a78'; c.beginPath(); c.ellipse(10, -118, 6, 9, 0.2, 0, TAU); c.fill(); // nez
  const yeux = 0.4 + 0.6 * lueur;
  for (const ex of [-6, 14]) { c.fillStyle = rgba(CYAN, yeux); c.beginPath(); c.ellipse(ex, -130, 3.5, 2, 0, 0, TAU); c.fill(); halo(c, ex, -130, 10, CYAN, yeux * 0.8, 'net'); }
  c.fillStyle = '#f2f0ff';
  for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(4 + sg * 2, -138); c.quadraticCurveTo(4 + sg * 18, -146, 4 + sg * 28, -136); c.quadraticCurveTo(4 + sg * 16, -138, 4 + sg * 2, -134); c.fill(); }
  // barbe qui ondule
  const b = Math.sin(t * 1.3) * 6;
  c.beginPath(); c.moveTo(-20, -122);
  c.quadraticCurveTo(-30, -70, -10 + b * 0.5, -20); c.quadraticCurveTo(-2 + b, 10, 6 + b, 22);
  c.quadraticCurveTo(10 + b, -4, 20 + b * 0.5, -24); c.quadraticCurveTo(38, -70, 28, -122);
  c.quadraticCurveTo(18, -108, 4, -106); c.quadraticCurveTo(-10, -108, -20, -122); c.closePath();
  const bg = c.createLinearGradient(0, -120, 0, 20); bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#b8b8d0');
  c.fillStyle = bg; c.fill();
  c.strokeStyle = 'rgba(140,140,170,0.6)'; c.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-10 + i * 9, -100); c.quadraticCurveTo(-6 + i * 7 + b * 0.5, -50, b * 0.8 + (i - 1.5) * 4, -10); c.stroke(); }
  // moustache
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(4, -112); c.quadraticCurveTo(-14, -112, -22, -100); c.quadraticCurveTo(-8, -106, 4, -104); c.quadraticCurveTo(16, -106, 30, -100); c.quadraticCurveTo(22, -112, 4, -112); c.fill();
  // chapeau pointu (pointe pliée qui se balance)
  const pli = Math.sin(t * 1.1) * 0.12;
  c.beginPath(); c.moveTo(-34, -146); c.quadraticCurveTo(-6, -200, 6, -236);
  c.quadraticCurveTo(26 + pli * 60, -270, 62 + pli * 80, -262);
  c.quadraticCurveTo(30, -246, 22, -224); c.quadraticCurveTo(30, -190, 44, -146); c.closePath();
  const hg = c.createLinearGradient(-30, -260, 40, -150); hg.addColorStop(0, '#4a3ab8'); hg.addColorStop(0.6, '#2a2478'); hg.addColorStop(1, '#16124a');
  c.fillStyle = hg; c.fill();
  c.fillStyle = OR; c.beginPath(); c.moveTo(-30, -158); c.lineTo(40, -158); c.lineTo(42, -148); c.lineTo(-32, -148); c.closePath(); c.fill();
  // croissant de lune brodé
  c.fillStyle = OR; c.beginPath(); c.arc(8, -190, 9, 0, TAU); c.fill();
  c.fillStyle = '#2e2880'; c.beginPath(); c.arc(12, -192, 8, 0, TAU); c.fill();
  // bord du chapeau
  c.fillStyle = '#1e1a5a'; c.beginPath(); c.ellipse(4, -148, 66, 12, -0.05, 0, TAU); c.fill();
  c.strokeStyle = rgba('#8a7aff', 0.5); c.lineWidth = 1.5; c.beginPath(); c.ellipse(4, -148, 66, 12, -0.05, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
  // bras droit tendu vers le cercle, paume ouverte
  const k = ease.inOut(clamp(geste));
  const hx = lerp(40, 118, k); const hy = lerp(-30, -84, k);
  c.strokeStyle = '#2a3480'; c.lineWidth = 24; c.beginPath(); c.moveTo(32, -84); c.quadraticCurveTo(lerp(52, 82, k), lerp(-50, -72, k), hx - 10, hy + 2); c.stroke();
  c.strokeStyle = rgba(OR, 0.9); c.lineWidth = 4; c.beginPath(); c.moveTo(hx - 16, hy - 10); c.lineTo(hx - 12, hy + 12); c.stroke();
  c.fillStyle = '#e8c09a'; c.beginPath(); c.ellipse(hx + 4, hy, 10, 8, -0.3, 0, TAU); c.fill();
  c.strokeStyle = '#e8c09a'; c.lineWidth = 4;
  for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.35; c.beginPath(); c.moveTo(hx + 6, hy); c.lineTo(hx + 6 + Math.cos(a) * 13, hy + Math.sin(a) * 13); c.stroke(); }
  return { main: [hx + 12, hy - 4], cristal: [sx, -214] };
}

/* ───── Le cercle de sort ───── */
function trait(c, pts, x, y, s, ang) {
  const co = Math.cos(ang); const si = Math.sin(ang);
  pts.forEach(([u, v], i) => { const px = x + (u * co - v * si) * s; const py = y + (u * si + v * co) * s; i ? c.lineTo(px, py) : c.moveTo(px, py); });
}
function polygone(c, n, r, rot, saut = 1) {
  for (let i = 0; i <= n; i++) { const a = rot + ((i * saut) / n) * TAU; const x = CX + Math.cos(a) * r; const y = CY + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); }
}

export default {
  pose: 3.2,
  prepare(r) {
    return { etoiles: creerEtoiles(r, 190) };
  },
  dessine(c, t, e) {
    fond(c, '#050418', '#0c0828');
    nebuleuse(c, 120, 90, 260, '#3a2ab0', 0.5); nebuleuse(c, 470, 230, 300, '#2a1a8a', 0.45); nebuleuse(c, 600, 420, 220, '#5a2aa0', 0.35);
    nebuleuse(c, 40, 380, 220, '#1a3a8a', 0.4); nebuleuse(c, 330, 30, 200, '#2a2a9a', 0.3);
    etoiles(c, t, e.etoiles, { vx: -2 });
    planete(c, 586, 64, 26, { base: '#c87a4a', ombre: '#2a0a10', atmo: '#ffb07a', anneau: '#e8c09a', rot: t * 0.2 });

    const n = t < VERROU + 0.3 ? -1 : Math.floor((t - VERROU - 0.3) / P);
    const q = n < 0 ? -1 : boucle(t - VERROU - 0.3, P);
    const impulsion = q >= 0 ? cloche(inv(0, 1.1, q)) : 0; // le mage relance l'énergie dans le cercle
    const trace = ease.inOut(inv(TRACE0, TRACE1, t));
    const k2 = ease.outCube(inv(ANN2, ANN2 + 0.6, t)); const k3 = ease.outBack(inv(ANN3, ANN3 + 0.55, t)); const k4 = ease.outBack(inv(COEUR, COEUR + 0.4, t));
    const clic = (d) => cloche(inv(d, d + 0.3, t)); // éclat d'emboîtement
    const verrou = cloche(inv(VERROU - 0.05, VERROU + 0.4, t));
    const vivant = clamp(t - VERROU); // les anneaux tournent une fois le sort complet
    const eclat = 0.75 + 0.25 * Math.sin(t * 2.4) + 0.5 * impulsion + 0.8 * verrou;

    // ── le mage
    const bob = Math.sin(t * 1.2) * 6;
    const geste = inv(0.2, TRACE0, t);
    const lueur = clamp(trace * (1 - inv(TRACE1, TRACE1 + 1, t)) + impulsion + verrou);
    halo(c, MX, MY - 40, 200, '#3a3ab0', 0.3, 'doux');
    c.save(); c.translate(MX, MY + bob); c.scale(ME, ME);
    const pos = mage(c, t, lueur, geste);
    c.restore();
    const main = [MX + pos.main[0] * ME, MY + bob + pos.main[1] * ME];
    const cristal = [MX + pos.cristal[0] * ME, MY + bob + pos.cristal[1] * ME];
    // cristal du bâton
    const cr = 0.7 + 0.3 * Math.sin(t * 3) + 0.6 * lueur;
    halo(c, cristal[0], cristal[1], 60 * cr, CYAN, 0.6);
    c.save(); c.translate(cristal[0], cristal[1]); c.rotate(Math.sin(t) * 0.05);
    const gg = c.createLinearGradient(-10, -22, 10, 22); gg.addColorStop(0, '#f0ffff'); gg.addColorStop(0.45, '#4ad8ff'); gg.addColorStop(1, '#1a3a9a');
    c.fillStyle = gg; c.beginPath(); c.moveTo(0, -24); c.lineTo(11, -4); c.lineTo(6, 18); c.lineTo(-6, 18); c.lineTo(-11, -4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, -24); c.lineTo(0, 18); c.stroke();
    c.restore();
    halo(c, cristal[0], cristal[1], 16, '#ffffff', 0.8, 'net');
    particules(c, t, { n: 14, graine: 4, x: cristal[0], y: cristal[1], vitesse: [8, 30], vie: [0.8, 1.8], taille: [0.8, 1.8], couleurs: [CYAN, '#ffffff'], angle: -Math.PI / 2, ecart: 2 });

    // ── le cercle de sort
    halo(c, CX, CY, R * 1.8, '#c88a2a', 0.12 + 0.22 * trace * eclat, 'doux');
    const rot1 = vivant * t * 0.18; const rot2 = -vivant * t * 0.32 + (1 - k2) * 2.4; const rot3 = vivant * t * 0.55 - (1 - k3) * 1.6; const rot4 = -t * 0.8;
    const passes = [[14, '#c8781a', 0.18], [6, OR, 0.6], [2, '#fff6dc', 0.95]];
    c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.lineJoin = 'round';
    let tete = null;
    for (const [w, coul, al] of passes) {
      // anneau extérieur tracé par le mage + encoches
      if (trace > 0) {
        c.strokeStyle = rgba(coul, al * eclat); c.lineWidth = w;
        const a0 = -Math.PI / 2 + rot1; const a1 = a0 + trace * TAU;
        c.beginPath(); c.arc(CX, CY, R, a0, a1); c.stroke();
        c.lineWidth = w * 0.7; c.beginPath(); c.arc(CX, CY, R - 30, a0, a0 + trace * TAU); c.stroke();
        tete = [CX + Math.cos(a1) * R, CY + Math.sin(a1) * R];
        c.lineWidth = w * 0.5; c.beginPath();
        for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; if (a > trace * TAU) break; const aa = a0 + a; c.moveTo(CX + Math.cos(aa) * (R + 6), CY + Math.sin(aa) * (R + 6)); c.lineTo(CX + Math.cos(aa) * (R + (i % 4 ? 11 : 18)), CY + Math.sin(aa) * (R + (i % 4 ? 11 : 18))); }
        c.stroke();
      }
      // deuxième anneau + hexagramme : il arrive de plus grand en tournant et s'emboîte
      if (k2 > 0) {
        const s = lerp(1.7, 1, k2); const a = k2 * (1 + clic(ANN2 + 0.5) * 0.6);
        c.strokeStyle = rgba(coul, al * a * eclat); c.lineWidth = w * 0.8;
        c.beginPath(); c.arc(CX, CY, 104 * s, 0, TAU); c.stroke();
        c.beginPath(); polygone(c, 3, 104 * s, rot2); polygone(c, 3, 104 * s, rot2 + Math.PI); c.stroke();
      }
      // troisième anneau : carré tournant et nœuds
      if (k3 > 0) {
        const s = Math.max(0.01, k3); const a = clamp(k3) * (1 + clic(ANN3 + 0.45) * 0.6);
        c.strokeStyle = rgba(coul, al * a * eclat); c.lineWidth = w * 0.7;
        c.beginPath(); c.arc(CX, CY, 62 * s, 0, TAU); c.stroke();
        c.beginPath(); polygone(c, 4, 62 * s, rot3); c.stroke();
        c.beginPath(); for (let i = 0; i < 4; i++) { const an = rot3 + (i / 4) * TAU + Math.PI / 4; const x = CX + Math.cos(an) * 62 * s; const y = CY + Math.sin(an) * 62 * s; c.moveTo(x + 7 * s, y); c.arc(x, y, 7 * s, 0, TAU); } c.stroke();
      }
      // cœur : étoile à huit branches
      if (k4 > 0) {
        const s = Math.max(0.01, k4);
        c.strokeStyle = rgba(coul, al * clamp(k4) * eclat); c.lineWidth = w * 0.6;
        c.beginPath(); polygone(c, 8, 28 * s, rot4, 3); c.stroke();
        c.beginPath(); c.arc(CX, CY, 34 * s, 0, TAU); c.stroke();
      }
    }
    // runes de la couronne : elles s'allument au passage du tracé, puis une lueur court de l'une à l'autre
    for (const [w, coul, al] of [[9, '#2a8bd0', 0.25], [3.6, CYAN, 0.85], [1.3, '#f0ffff', 1]]) {
      c.lineWidth = w;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * TAU; if (a > trace * TAU + 0.05) break;
        const aa = -Math.PI / 2 + rot1 + a + TAU / 32; const x = CX + Math.cos(aa) * (R - 15); const y = CY + Math.sin(aa) * (R - 15);
        const course = vivant > 0 ? cloche(clamp(boucle(t * 0.5 - i / 16, 1) * 4)) : 0;
        c.strokeStyle = rgba(coul, al * (0.65 + 0.35 * course + 0.4 * impulsion) * clamp((trace * TAU - a) * 3));
        c.beginPath(); trait(c, GLYPHES[i % GLYPHES.length][0], x, y, 9, aa + Math.PI / 2); for (const tr of GLYPHES[i % GLYPHES.length].slice(1)) trait(c, tr, x, y, 9, aa + Math.PI / 2); c.stroke();
      }
    }
    c.restore();
    // nœuds lumineux aux pointes de l'hexagramme
    if (k2 > 0.9) for (let i = 0; i < 6; i++) { const a = rot2 + (i / 6) * TAU; halo(c, CX + Math.cos(a) * 104, CY + Math.sin(a) * 104, 14, CYAN, 0.7 * eclat, 'net'); }
    if (k4 > 0) halo(c, CX, CY, 46 * clamp(k4) * (1 + 0.2 * Math.sin(t * 3) + 0.5 * impulsion), '#fff0c0', 0.85, 'net');

    // rayon du mage : de sa paume vers la tête du tracé (puis à chaque impulsion)
    const bras = (cible, a) => {
      if (a <= 0) return;
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      const g = Math.floor(t * 20);
      for (const [w, coul, al] of [[16, '#2a8bd0', 0.2], [6, CYAN, 0.55], [2, '#ffffff', 0.9]]) {
        c.strokeStyle = rgba(coul, al * a); c.lineWidth = w; c.beginPath(); c.moveTo(main[0], main[1]);
        for (let i = 1; i <= 8; i++) { const u = i / 8; const j = i < 8 ? (hash(i, g) - 0.5) * 10 : 0; c.lineTo(lerp(main[0], cible[0], u) + j, lerp(main[1], cible[1], u) + j); }
        c.stroke();
      }
      c.restore();
      halo(c, main[0], main[1], 34, CYAN, 0.8 * a, 'net');
    };
    if (tete && trace < 1) {
      bras(tete, clamp(inv(TRACE0 - 0.1, TRACE0 + 0.1, t)));
      halo(c, tete[0], tete[1], 36, OR, 0.9, 'net'); scintille(c, tete[0], tete[1], 14, 1, '#ffffff', t * 4);
      particules(c, t, { n: 22, graine: 7, source: () => tete, vitesse: [20, 80], vie: [0.3, 0.8], taille: [1, 2.2], couleurs: [OR, '#ffffff'] });
    }
    // impulsions de la boucle : le mage relance le sort (rayon vers le bord le plus proche)
    if (q >= 0) bras([CX - R, CY], cloche(inv(0, 0.7, q)));
    halo(c, main[0], main[1], 24, CYAN, 0.35 + 0.4 * lueur);

    // particules d'or qui montent du cercle une fois le sort complet
    if (t > VERROU) particules(c, t, { n: 34, graine: 9, source: (i, h) => { const a = h * TAU; return [CX + Math.cos(a) * R, CY + Math.sin(a) * R]; }, angle: -Math.PI / 2, ecart: 0.6, vitesse: [10, 40], vie: [1, 2.2], taille: [1, 2.2], couleurs: [OR, '#fff2c8', CYAN], depuis: VERROU });
    // le sort se verrouille : onde dorée et éclat ; à chaque impulsion une onde plus douce
    ondeChoc(c, CX, CY, 230, inv(VERROU, VERROU + 0.9, t), '#ffe2a0', 16);
    if (q >= 0) ondeChoc(c, CX, CY, 200, inv(0.35, 1.3, q), '#bfe6ff', 8);
    flash(c, 0.15 * verrou, '#fff0c8');
    if (t > VERROU - 0.05) particules(c, t, { n: 30, graine: 11, x: CX, y: CY, rafale: VERROU, vitesse: [90, 260], vie: [0.5, 1.1], frein: 2.2, taille: [1, 2.6], couleurs: [OR, '#ffffff', CYAN], forme: 'etincelle' });
  },
};
