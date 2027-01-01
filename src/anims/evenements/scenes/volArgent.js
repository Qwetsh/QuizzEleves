// Piratage de crédits — le robot pirate s'allume, envoie son signal par la parabole : les flux de données cèdent et un torrent de pièces file dans sa bouche.
// Scène peinte : robot, visage, pièces et astéroïdes sont découpés dans l'image ; les courants cyan peints coulent vraiment vers la bouche.
import decor from '../../../assets/anims/volArgent/decor.webp';
import calques from '../../../assets/anims/volArgent/calques.webp';
import cartes from '../../../assets/anims/volArgent/cartes.png';
import plan from '../../../assets/anims/volArgent/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe } from '../effets.js';
import { W, H, TAU, halo, flash, inv, ease, clamp, lerp, boucle, cloche, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('volArgent', { decor, calques, cartes, plan });
const MX = 410; const MY = 299; // la bouche
const PX = 489; const PY = 249; // pivot du robot
const DX = 443; const DY = 18; // foyer de la parabole
const ALLUME = 0.55; const PIRATE = 0.7; const CEDE = 1.25; const GLITCH0 = 2.4; const GLITCH = 3.1; const POSE = 3.9; const TOUR = 3.6;

/** Chemin d'un objet pris dans le courant : g = 1 à sa place peinte, 0 dans la bouche ; les filets du haut plongent, ceux du bas s'aplatissent. */
function chemin(dx, dy, g) { const haut = dy < 0; const p = g > 1 ? (haut ? 0.45 : 0.75) : haut ? 0.64 : 1.35; return [MX + dx * g, MY + dy * g ** p]; }
const PIECES = Array.from({ length: 11 }, (_, i) => {
  const nom = `piece${i}`; const [x, y] = P.centre(nom); const dx = x - MX; const dy = y - MY; const g0 = Math.max(1.12, (MX + 24 + P.plan.calques[nom].l / 3.2) / -dx);
  return { nom, x, y, dx, dy, g0, q0: (1 - 1 / g0) ** (1 / 1.5), i, dec: 0 };
});
// la même file une demi-période plus tard (sans les deux géantes) : le torrent ne s'interrompt jamais
const FILE = [...PIECES, ...PIECES.filter((p) => p.i !== 0 && p.i !== 7).map((p) => ({ ...p, nom: `piece${[1, 5, 6, 9, 10][p.i % 5]}`, dec: 0.5, i: p.i + 11 }))].map((p) => { const [cx, cy] = P.centre(p.nom); return { ...p, cx, cy }; });
const phase = (p, t) => boucle(p.q0 + p.dec + (t - POSE) / TOUR, 1);

/** Décharge au grain de la peinture : un fil brisé d'un pixel, cœur clair, lueur cyan, une seule branche courte. */
function foudre(x, x1, y1, x2, y2, graine, a) {
  const L = Math.hypot(x2 - x1, y2 - y1); const nx = -(y2 - y1) / L; const ny = (x2 - x1) / L; const N = 14; const pts = [];
  for (let i = 0; i <= N; i++) { const k = i / N; const e = (hash(i, graine) - 0.5) * 17 * Math.sin(k * Math.PI) + (hash(i >> 2, graine + 7) - 0.5) * 30 * Math.sin(k * Math.PI); pts.push([lerp(x1, x2, k) + nx * e, lerp(y1, y2, k) + ny * e]); }
  const fil = (A, B, v) => { const n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 2)); for (let j = 0; j < n; j++) { const px = lerp(A[0], B[0], j / n); const py = lerp(A[1], B[1], j / n); pixel(x, px - 2, py - 2, rgba('#1a9aff', 0.16 * v), 3); pixel(x, px, py, rgba(hash(j, graine + 3) > 0.3 ? '#dcfaff' : '#5ae0ff', v), 1); } };
  for (let i = 0; i < N; i++) fil(pts[i], pts[i + 1], a * (1 - 0.45 * (i / N)));
  const m = pts[5 + (graine % 4)]; const s = hash(graine, 9) > 0.5 ? 1 : -1; const b1 = [m[0] - 15, m[1] + s * 13]; fil(m, b1, a * 0.55); fil(b1, [b1[0] - 17, b1[1] + s * 5], a * 0.35);
  halo(x, x2, y2, 15, '#2ad8ff', 0.4 * a);
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: POSE,
  dessine(c, t) {
    const allume = inv(0.15, ALLUME, t); const pirate = inv(PIRATE, CEDE, t) * (1 - inv(CEDE + 0.15, CEDE + 0.5, t)); const flot = ease.out(inv(CEDE, CEDE + 0.8, t)); const ced = t - CEDE; const choc = ced > 0 ? Math.exp(-ced * 3) : 0;
    const tg = t < GLITCH0 ? -1 : boucle(t - GLITCH0, GLITCH); const glitch = Math.max(cloche(inv(CEDE - 0.05, CEDE + 0.35, t)), tg >= 0 ? cloche(tg / 0.38) : 0);
    const [sx, sy] = secousse(t, 3.5 * choc + 1.6 * glitch); const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.31), dx: Math.sin(t * 0.23) * 5 + sx, dy: Math.cos(t * 0.2) * 3 + sy };
    const nerf = (ph) => 0.95 + 0.9 * Math.max(0, Math.sin(t * 2.3 + ph)) ** 5;
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1 + 0.15 * choc, coulee: 1, periode: 0.75, zones: { 1: lerp(0.1, 0.95, flot) + 0.1 * Math.sin(t * 3.1) * flot + 0.55 * choc, 2: nerf(0), 3: nerf(2.4) }, frissons: { 1: 0.9 * flot + 2 * glitch }, ondes: ced > 0 && ced < 1 ? [[MX, MY, 20 + 430 * ced, 14 * (1 - ced)]] : [] });

    ['roche0', 'roche1', 'roche2'].forEach((n, i) => { c.save(); cadrer(c, cam, 1.3 + 0.3 * i); P.pose(c, n, { dx: Math.sin(t * 0.3 + i * 2) * 4, dy: Math.cos(t * 0.26 + i) * 4, ang: Math.sin(t * 0.17 + i * 1.4) * 0.3 }); c.restore(); });

    c.save(); cadrer(c, cam, 1.12);
    // le robot flotte ; son visage, sa bouche et ses feux sont des lumières posées sur la carcasse éteinte
    const bx = Math.sin(t * 0.8) * 1.6 + bruit(t * 30, 3) * 0.7 * flot; const by = Math.sin(t * 1.15) * 2.6; const r = { px: PX, py: PY, x: PX + bx, y: PY + by, ang: Math.sin(t * 0.7) * 0.008 };
    const mx = MX + bx; const my = MY + by; const veille = t < 0.15 ? 0 : allume < 1 ? (hash(Math.floor(t * 26), 2) > 0.5 ? 0.35 + 0.65 * allume : 0.08) : 1;
    P.pose(c, 'robot', { ...r, reflet: ['#35d8ff', 0.1 * flot + 0.3 * choc] });
    P.pose(c, 'feux', { ...r, a: clamp(allume * 2) * (0.9 + 0.2 * bruit(t * 9, 4)) });
    P.pose(c, 'bouche', { ...r, a: Math.min(1.4, 0.1 * allume + 0.4 * pirate + flot * (0.95 + 0.15 * Math.sin(t * 7)) + 0.4 * choc) });
    // le visage : bandes décalées pendant un glitch
    c.save(); c.translate(bx, by);
    if (glitch > 0.04) for (let b = 0; b < 9; b++) { const d = (hash(b + Math.floor(t * 22) * 9, 5) - 0.5) * 26 * glitch * (hash(b + Math.floor(t * 22) * 9, 6) > 0.45 ? 1 : 0.1); c.save(); c.beginPath(); c.rect(392, 148 + b * 11.5, 110, 11.5); c.clip(); P.pose(c, 'visage', { dx: d, a: veille * (1 + 0.4 * glitch) }); c.restore(); }
    else P.pose(c, 'visage', { a: veille * (1 + 0.14 * Math.sin(t * 5) + 0.06 * bruit(t * 20, 8)), dy: 0.7 * Math.sin(t * 2.4) });
    c.restore();
    grain(c, (x) => {
      if (allume > 0 && allume < 1) for (let i = 0; i < 90; i++) { const k = i + Math.floor(t * 30) * 90; pixel(x, 396 + hash(k, 1) * 100 + bx, 154 + hash(k, 2) * 88 + by, rgba('#9ff4ff', 0.5 * hash(k, 3) * (1 - allume * 0.6)), hash(k, 4) > 0.8 ? 2 : 1); }
      const ligne = 150 + boucle(t * 34, 100); x.fillStyle = rgba('#7af2ff', 0.1 * allume); x.fillRect(396 + bx, ligne + by, 100, 4);
      halo(x, 441 + bx, 222 + by, 46, '#2ad8ff', 0.18 * veille * (1 + 0.3 * Math.sin(t * 5)));
      // antenne : voyant rouge, signal envoyé vers les flux
      halo(x, DX + bx, DY + by, 20, '#ff5a2a', 0.6 * (Math.sin(t * 8) > 0.3 ? 1 : 0.25));
      for (let i = 0; i < 4; i++) { const k = boucle(t * 0.9 + i / 4, 1); const a = (0.18 * allume + 0.75 * pirate) * (1 - k); if (a < 0.02) continue; x.save(); x.strokeStyle = rgba('#7af2ff', a); x.lineWidth = 2; x.setLineDash([9 + 10 * k, 5]); x.beginPath(); x.arc(DX + bx, DY + by, 12 + k * 86, Math.PI * 0.72, Math.PI * 1.2); x.stroke(); x.restore(); }
      // le signal : trois décharges brèves, un fil de lumière d'un pixel et son halo
      if (pirate > 0.05) { const n = Math.floor(t / 0.19); const q = boucle(t, 0.19) / 0.19; const a = pirate * (q < 0.55 ? 1 - q : 0); if (a > 0.05) { const [fx, fy] = [[130, 150], [72, 236], [150, 196]][n % 3]; foudre(x, DX + bx, DY + by, fx, fy, n, a); } }
      // propulseur
      for (let i = 0; i < 26; i++) { const q = boucle(t * (1.5 + hash(i, 1)) + hash(i, 2), 1); pixel(x, 390 + bx + (hash(i, 3) - 0.5) * 16 * (1 - q * 0.6), 460 + by + q * 26, rgba(i % 3 ? '#ff8a2a' : '#ffe2a0', 0.8 * (1 - q)), i % 4 ? 1 : 2); }
      halo(x, 394 + bx, 425 + by, 46, '#ff8a2a', 0.22 + 0.06 * bruit(t * 12, 9));
    });

    // le torrent : carrés de données et pièces aspirés, de plus en plus vite
    if (ced > 0) {
      grain(c, (x) => {
        for (let i = 0; i < 74; i++) {
          const v = 0.34 + 0.3 * hash(i, 1); const q = boucle(t * v + hash(i, 2), 1); if (ced < q / v - 0.25) continue;
          const g = 1.05 * (1 - q ** 1.5); const [px, py] = chemin(-MX, (hash(i, 3) - 0.5) * 560, Math.max(0.001, g)); const a = flot * clamp(q * 7) * clamp(g * 9); const s = (i % 5 ? 3 : 8) * (0.45 + 0.7 * g);
          if (i % 5) pixel(x, px, py, rgba(i % 4 ? '#37dcf0' : '#dffcff', a), i % 3 ? 1 : 2); else { x.strokeStyle = rgba('#8ff6ff', a); x.lineWidth = 2; x.strokeRect(Math.round(px / 2) * 2 - s / 2, Math.round(py / 2) * 2 - s / 2, s, s); }
        }
        halo(x, mx, my, 74 + 5 * Math.sin(t * 9), '#2ad8ff', 0.28 * flot + 0.3 * choc);
      });
      const vues = FILE.map((p) => { const q = phase(p, t); return { ...p, q, g: p.g0 * (1 - q ** 1.5) }; }).filter((p) => t - p.q * TOUR > 0.9 && p.g > 0.012).sort((a, b) => a.g * a.dx - b.g * b.dx).reverse();
      for (const p of vues) {
        const [x, y] = chemin(p.dx, p.dy, p.g); const s = p.g < 1 ? p.g ** 0.6 : p.g ** 0.25; const fin = 1 - clamp(p.g / 0.45);
        P.pose(c, p.nom, { px: p.cx, py: p.cy, x: x + bx * fin + Math.sin(t * 1.9 + p.i) * 2, y: y + by * fin + Math.sin(t * 2.3 + p.i * 1.7) * 2.5, s, sx: 1 - 0.13 * (1 + Math.sin(t * 2.1 + p.i * 1.9 - (POSE * 2.1 + p.i * 1.9) - Math.PI / 2)), ang: Math.sin((t - POSE) * 1.3) * 0.16 + fin * 1.1, etire: [Math.atan2(MY - y, MX - x), 1 + 0.45 * fin * fin], a: clamp(p.g / 0.08), reflet: ['#8ff6ff', 0.55 * fin + 0.07 * Math.max(0, Math.sin(t * 3 + p.i * 2))] });
      }
      grain(c, (x) => {
        // chaque pièce avalée fait vibrer la bouche
        for (const p of FILE) { const q = phase(p, t); const age = q * TOUR; if (age < 0.5 && t - age > 1.6) { halo(x, mx, my, 44, '#bffaff', 0.45 * (1 - age / 0.5)); gerbe(x, age, { x: mx - 4, y: my, n: 14, rayon: [12, 52], couleurs: ['#bffaff', '#46e6ff'], angle: Math.PI, ecart: 2.4, duree: 0.45, graine: p.i }); } }
        for (let i = 0; i < 3; i++) { const k = 1 - boucle(t * 1.3 + i / 3, 1); x.strokeStyle = rgba('#9ff6ff', 0.55 * flot * Math.sin(k * Math.PI)); x.lineWidth = 2; x.setLineDash([12 * k + 4, 7]); x.lineDashOffset = -t * 40; x.beginPath(); x.ellipse(mx, my, 30 * k + 2, 34 * k + 2, 0, 0, TAU); x.stroke(); }
        x.setLineDash([]);
      });
    }
    c.restore();
    if (glitch > 0.06) grain(c, (x) => { for (let i = 0; i < 6; i++) { const n = Math.floor(t * 22) * 6 + i; x.fillStyle = rgba(i % 2 ? '#2affff' : '#ff3aa0', 0.13 * glitch); x.fillRect(hash(n, 42) * W * 0.6, hash(n, 40) * H, W * (0.2 + 0.5 * hash(n, 43)), 2 + hash(n, 41) * 7); } });
    flash(c, 0.16 * choc, '#7af2ff');
  },
};
