// Intrusion système — le pirate pousse la main : le crâne holographique surgit en parasites, les chaînes se referment, l'alerte clignote.
// Scène peinte : pirate, drones et hologramme (crâne, mâchoire, chaînes, alerte) sont des calques ; écrans, globe et données vivent dans le décor.
import decor from '../../../assets/anims/hacking/decor.webp';
import calques from '../../../assets/anims/hacking/calques.webp';
import cartes from '../../../assets/anims/hacking/cartes.png';
import plan from '../../../assets/anims/hacking/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, poussiere } from '../effets.js';
import { W, H, TAU, halo, flash, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('hacking', { decor, calques, cartes, plan });
const SURGIT = [0.55, 1.35]; const CHAINES = [1.2, 1.8]; const ALERTE = 1.55; // le crâne apparaît par saccades, puis les chaînes, puis l'alerte
const T0 = 2.5; const CYCLE = 5.4; const SALVE = 0.45; const RIRE = 1.35;       // une attaque toutes les 5,4 s : la main pousse, la salve part, le crâne ricane
const CX = 383; const CY = 146; const BX = 371; const BY = 246;                // crâne ; socle du projecteur
const VERT = '#3dff7e'; const ROUGE = '#ff2a3a';
const YEUX = [[363, 155.5], [390, 153.5]]; const MAIN = [336, 214];
const BRAS_G = [[362, 244], [318, 196], [293, 165]]; const BRAS_D = [[380, 244], [440, 185], [512, 98]]; // tracé des chaînes, du socle vers le haut
const long = (pts, k) => { const q = clamp(k) * (pts.length - 1); const i = Math.min(pts.length - 2, Math.floor(q)); return [lerp(pts[i][0], pts[i + 1][0], q - i), lerp(pts[i][1], pts[i + 1][1], q - i)]; };

/** Dessine l'hologramme en bandes décalées, comme un signal qui se déchire. */
function dechire(c, t, force, dessin) {
  if (force < 0.03) { dessin(0); return; }
  const g = Math.floor(t * 18); let y = 80;
  for (let k = 0; y < 300; k++) { const h = 8 + hash(g, k * 2) * 32; const d = (hash(g, k * 2 + 1) - 0.5) * 2; c.save(); c.beginPath(); c.rect(-20, y, W + 40, h); c.clip(); dessin(Math.abs(d) > 0.4 ? d * 36 * force : 0); c.restore(); y += h; }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.38, pose: 2.45,
  dessine(c, t) {
    const u = t < T0 ? -1 : boucle(t - T0, CYCLE); const kS = inv(SURGIT[0], SURGIT[1], t); const p = (f, ph = 0) => Math.sin(t * f + ph);
    const pousse = Math.max(cloche(inv(0.2, 1, t)), u < 0 ? 0 : cloche(inv(0.05, 1.05, u)));                       // la main avance
    const choc = u > SALVE ? Math.exp(-(u - SALVE) * 3.2) : t < T0 && t > SURGIT[1] ? Math.exp(-(t - SURGIT[1]) * 3.5) * 0.8 : 0;
    const casse = Math.max(t < SURGIT[1] ? (kS > 0 ? 1 - kS * 0.55 : 0) : 0, u < 0 ? 0 : cloche(inv(SALVE - 0.05, SALVE + 0.55, u)), boucle(t + 0.6, 2.3) < 0.09 && t > 2 ? 0.35 : 0);
    const present = kS <= 0 ? 0 : kS >= 1 ? 1 : hash(Math.floor(t * 22), 3) < 0.3 + kS * 0.75 ? 0.35 + 0.65 * kS : 0.12;
    const rire = u < 0 ? 0 : cloche(inv(RIRE, RIRE + 1.5, u)); const claque = rire * Math.abs(Math.sin((u - RIRE) * 13)); const alarme = t < ALERTE ? 0 : 0.5 + 0.5 * p(5.2);
    const [sx, sy] = secousse(t, 2.4 * choc); const cam = { zoom: 1.04 + 0.01 * p(0.3) + 0.022 * choc, dx: p(0.21) * 4 + sx, dy: p(0.17, 1) * 2 + sy };
    const allume = (d, n) => (t < d ? 0.15 : t < d + 0.35 ? (hash(Math.floor(t * 24), n) < 0.55 ? 1.25 : 0.3) : 1 + 0.07 * p(3, n) - (casse > 0.3 && hash(Math.floor(t * 20), n + 40) < 0.4 ? 0.5 * casse : 0));
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.1 + 0.08 * choc, coulee: 1, periode: 1.5, tourbillon: { x: 503.5, y: 277, r: 42, angle: 0.28, rigide: true },
      frissons: { 2: 0.5 + 2.4 * casse, 3: 0.7 + 2 * casse, 4: 0.6 + 2 * casse, 5: 0.6 + 2 * casse, 6: 0.4 + 1.5 * casse, 1: 0.9 },
      zones: { 1: 0.3 + 0.65 * clamp(t * 2) + 0.08 * p(9) + 0.2 * choc, 2: allume(0.35, 2) * 1.05, 3: allume(0.5, 3), 4: allume(0.7, 4), 5: allume(0.85, 5), 6: allume(0.6, 6) * 1.05, 13: allume(0.45, 13), 7: 1 + 0.1 * bruit(t * 7, 2) + 0.3 * pousse, 9: 0.75 + 0.75 * alarme, 10: bruit(t * 9, 5) > 0.82 ? 0.6 : 1.1, 11: 1.1 + 0.15 * bruit(t * 6, 8), 12: 1.08 + 0.12 * p(0.8), 14: 1.05 + 0.3 * p(3.3, 2), 15: 1.05 + 0.15 * bruit(t * 5, 11) } });

    // ce que le projecteur envoie : cône de lumière, pluie de code en points, balayage des deux radars
    c.save(); cadrer(c, cam, 1);
    grain(c, (x) => {
      halo(x, CX, CY + 20, 190, '#1aff6a', (0.06 + 0.05 * choc) * clamp(t * 2));
      for (let i = 0; i < 26; i++) { const cx = 300 + i * 7.8; const haut = 92 - (i * 7.8) * 0.17; const v = 46 + 70 * hash(i, 1); const tete = haut + boucle(t * v + hash(i, 2) * 400, 210); for (let j = 0; j < 9; j++) { const y = Math.round((tete - j * 5) / 4) * 4; if (y < haut || y > 268 || hash(i * 7 + Math.round(y / 4), Math.floor(t * 5)) < 0.3) continue; pixel(x, cx, y, rgba(j ? VERT : '#d8ffe4', (j ? 0.5 : 0.85) * (1 - j / 9) * clamp(t * 1.5) * (Math.abs(cx - CX) < 34 && Math.abs(y - CY) < 50 ? 0.4 : 1))); } }
      for (const [rx, ry, r, v] of [[319, 109, 18, 1.7], [506.5, 203.5, 16, -2.1]]) for (let k = 0; k < 9; k++) { const a = t * v - k * 0.09 * Math.sign(v); x.strokeStyle = rgba('#a8ffc4', 0.55 * (1 - k / 9) * clamp(t - 0.6)); x.lineWidth = 2; x.beginPath(); x.moveTo(rx, ry); x.lineTo(rx + Math.cos(a) * r * 0.85, ry + Math.sin(a) * r); x.stroke(); }
    });

    // l'hologramme : chaînes qui montent du socle, crâne, mâchoire ; tout se déchire par bandes pendant les parasites
    const flotte = 1.6 * p(1.1); const tire = 1 + 0.012 * p(1.7) - 0.045 * choc; const grand = 1 + 0.02 * p(1.3) + 0.13 * choc + 0.03 * claque; const monte = ease.out(inv(CHAINES[0], CHAINES[1], t));
    dechire(c, t, casse, (dx) => {
      if (monte > 0) for (const nom of ['chaineG', 'chaineD']) { c.save(); if (monte < 1) { c.beginPath(); c.arc(BX, BY, 12 + 210 * monte, 0, TAU); c.clip(); } P.pose(c, nom, { px: BX, py: BY, s: tire, dx: dx * 0.5, ang: (nom === 'chaineG' ? 1 : -1) * 0.012 * p(1.4), a: 0.95 + 0.1 * choc + 0.08 * p(8) }); c.restore(); }
      if (present > 0) {
        const o = { px: CX, py: CY, s: grand, dx, dy: flotte, ang: 0.02 * p(0.8) + 0.03 * rire * p(9) };
        if (casse > 0.05) { P.pose(c, 'rouge', { ...o, dx: dx - 7 * casse, a: 0.45 * present }); P.pose(c, 'cyan', { ...o, dx: dx + 7 * casse, a: 0.22 * present }); }
        P.pose(c, 'crane', { ...o, a: present * (0.97 - 0.22 * casse + 0.05 * p(11)) }); P.pose(c, 'dents', { ...o, dy: flotte + 9 * claque, a: present * (0.97 - 0.22 * casse) });
      }
      if (t > ALERTE) { const k = ease.outBack(inv(ALERTE, ALERTE + 0.3, t)); P.pose(c, 'alerte', { s: k * (1 + 0.05 * alarme), dx: dx * 0.6, a: 0.45 + 0.95 * alarme }); }
    });
    // la salve : le crâne se jette vers l'écran, deux fantômes qui grossissent et s'effacent
    for (const d of [0, 0.13]) { const q = u < 0 ? inv(SURGIT[1] + d, SURGIT[1] + 0.75 + d, t) : inv(SALVE + d, SALVE + 0.75 + d, u); if (q > 0 && q < 1) { const o = { px: CX, py: CY, s: 1 + 1.5 * ease.out(q), a: (d ? 0.4 : 0.22) * inv(0, 0.12, q) * (1 - q) ** 1.5 }; P.pose(c, d ? 'rouge' : 'crane', o); } }

    grain(c, (x) => {
      // yeux du crâne, alerte, impulsions le long des chaînes, éclats
      for (const [ex, ey] of YEUX) { const yx = CX + (ex - CX) * grand; const yy = CY + (ey - CY) * grand + flotte; halo(x, yx, yy, 22 + 10 * choc, ROUGE, (0.26 + 0.08 * p(4) + 0.16 * choc + 0.18 * rire) * present); }
      if (t > ALERTE) halo(x, 472, 92, 46, ROUGE, 0.32 * alarme);
      for (const [i, pts] of [BRAS_G, BRAS_D].entries()) for (let k = 0; k < 3; k++) { const q = boucle(t * 0.45 + k / 3 + i * 0.17, 1); const [hx, hy] = long(pts, q); halo(x, hx, hy, 15, '#aaffc8', 0.5 * Math.sin(q * Math.PI) * monte); }
      rais(x, t, { x: BX, y: BY + 30, n: 7, L: 230, couleur: VERT, coeur: '#a8ffc4', a: 0.5 * clamp(t * 2) + 0.3 * choc, large: 0.09 });
      poussiere(x, t, { x: BX, y: 210, l: 150, h: 150, n: 46, couleurs: [VERT, '#d8ffe4', '#1aff6a'], vy: -26, a: 0.8 * clamp(t * 2) });
      const q = u < 0 ? t - SURGIT[1] : u - SALVE; if (q > 0 && q < 1.2) gerbe(x, q, { x: CX, y: CY, n: 90, rayon: [40, 210], couleurs: [VERT, '#d8ffe4', ROUGE], duree: 1, gros: 3 });
      // barres de balayage pendant les parasites
      if (casse > 0.1) for (let k = 0; k < 5; k++) { const g = Math.floor(t * 20); x.fillStyle = rgba(k % 3 ? VERT : ROUGE, 0.16 * casse); x.fillRect(-10, hash(g, k + 20) * H, W + 20, 2 + hash(g, k + 30) * 6); }
      // gyrophare : deux pinceaux rouges qui tournent
      for (let k = 0; k < 2; k++) { const a = t * 3.4 + k * Math.PI; const l = Math.cos(a); x.fillStyle = rgba(ROUGE, 0.1 * (0.4 + 0.6 * Math.abs(l)) * clamp(t - 1)); x.beginPath(); x.moveTo(605, 314); x.lineTo(605 + l * 190, 314 - 46 + 12 * Math.sin(a)); x.lineTo(605 + l * 190, 314 + 46 + 12 * Math.sin(a)); x.fill(); }
      halo(x, 605, 316, 34, ROUGE, 0.3 + 0.3 * alarme); halo(x, 583, 383, 20, ROUGE, 0.25 + 0.3 * alarme);
    });
    c.restore();

    // les drones surveillent : ils flottent, leur œil s'embrase pendant l'attaque et balaie la salle
    [['drone0', 239, 70, 1.15, 0, 0.9, 1.1], ['drone1', 604.5, 147, 1.15, 2, 2.55, 0.9], ['drone2', 77, 238, 0.85, 4, 0.5, 0.62]].forEach(([nom, x0, y0, prof, ph, dir, taille], i) => {
      c.save(); cadrer(c, cam, prof); const dx = (i === 2 ? 5 : 1.6) * p(0.6, ph); const dy = (i === 2 ? 5 : 2.2) * p(1.2, ph); P.pose(c, nom, { dx, dy, ang: 0.07 * p(0.8, ph), reflet: [ROUGE, 0.05 + 0.12 * alarme + 0.2 * choc] });
      grain(c, (x) => {
        const a = dir + 0.45 * p(0.7, ph); const L = 120 * taille; const g = x.createRadialGradient(x0 + dx, y0 + dy, 4, x0 + dx, y0 + dy, L); g.addColorStop(0, rgba(ROUGE, 0.2 + 0.2 * choc)); g.addColorStop(1, rgba(ROUGE, 0)); x.fillStyle = g; x.beginPath(); x.moveTo(x0 + dx, y0 + dy); x.arc(x0 + dx, y0 + dy, L, a - 0.16, a + 0.16); x.fill();
        halo(x, x0 + dx, y0 + dy, (20 + 10 * choc) * taille, ROUGE, 0.5 + 0.2 * p(2.4, ph) + 0.3 * choc);
      }); c.restore();
    });

    // le pirate, au premier plan : il respire, avance la main ; le courant rouge descend dans les veines de sa cape
    c.save(); cadrer(c, cam, 1.25);
    const souffle = { px: 150, py: 480, ang: 0.005 * p(0.9) + 0.014 * pousse - 0.01 * choc, sy: 1 + 0.004 * p(1.4) };
    const verte = ['#6affa0', 0.05 + 0.05 * p(2) + 0.3 * choc];
    c.save(); c.translate(150, 480); c.rotate(souffle.ang); c.translate(-150, -480);
    P.pose(c, 'bras', { px: 222, py: 262, ang: -0.03 * pousse + 0.014 * p(1.9), dx: 4.5 * pousse, reflet: verte }); c.restore();
    P.pose(c, 'corps', { ...souffle, reflet: verte }); P.pose(c, 'veines', { ...souffle, a: 0.25 + 0.15 * p(1.6) + 0.35 * choc });
    for (let k = 0; k < 2; k++) { const y = 200 + boucle(t * 0.42 + k / 2, 1) * 330; c.save(); c.beginPath(); c.moveTo(-20, y + 40); c.lineTo(300, y - 60); c.lineTo(300, y - 20); c.lineTo(-20, y + 80); c.clip(); P.pose(c, 'veines', { ...souffle, a: 0.9 }); c.restore(); }
    grain(c, (x) => { halo(x, 227.5, 178, 13, ROUGE, 0.5 + 0.15 * p(3) + 0.3 * choc); halo(x, MAIN[0] + 4 * pousse, MAIN[1], 30, VERT, 0.1 + 0.55 * pousse); if (pousse > 0.1) for (let i = 0; i < 16; i++) { const q = boucle(t * 2.2 + hash(i, 6), 1); pixel(x, lerp(MAIN[0], CX - 14, q) + bruit(t * 6, i) * 10, lerp(MAIN[1], CY + 40, q) + bruit(t * 6, i + 30) * 10, rgba('#d8ffe4', pousse * Math.sin(q * Math.PI)), i % 3 ? 1 : 2); } });
    c.restore();
    flash(c, 0.09 * choc, '#7dffa8');
  },
};
