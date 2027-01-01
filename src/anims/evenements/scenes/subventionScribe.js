// Bourse de l'Archiviste — le bras mécanique de la guilde s'avance et déverse pièces et dés dans les mains de l'archiviste ; quand elles débordent, une étoile d'or s'en élève.
// Scène peinte : chaque pièce du flot est découpée dans l'image et retombe en boucle en passant exactement par sa place peinte ; l'auréole tourne derrière la capuche.
import decor from '../../../assets/anims/subventionScribe/decor.webp';
import calques from '../../../assets/anims/subventionScribe/calques.webp';
import cartes from '../../../assets/anims/subventionScribe/cartes.png';
import plan from '../../../assets/anims/subventionScribe/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, rgba } from '../kit.js';

const P = creerPeinture('subventionScribe', { decor, calques, cartes, plan });
const VERSE = 0.95; const PLEINE = 3; const SURGE0 = PLEINE + 2.4; const SURGE = 5; const POSE = 2.55;
const MX = 192; const MY = 160; const HX = 252; const HY = 289; // bouche du bras, creux des mains
const OR = '#ffb040'; const CLAIR = '#fff3c0'; const VIOLET = '#b06bff';
// le flot : chaque objet peint a sa courbe, de la bouche aux mains, réglée pour passer par sa place dans l'image à l'instant de la pose
const PER = 1.15;
const FLOT = ['p9', 'd0', 'p5', 'p0', 'p10', 'p4', 'p1', 'p6', 'p2', 'p3', 'd1', 'p7', 'p8', 'd2'].map((nom, i) => {
  const [x, y] = P.centre(nom); const u = clamp((y - MY + 8) / (HY - MY + 8), 0.04, 0.95); const k = -0.35 + Math.sqrt(0.1225 + 1.3 * u) ; // chute : u = (0,7 k + k²) / 1,7 environ
  const k0 = clamp(k / 0.99, 0.05, 0.96); const hx = clamp(x, 226, 290) * 0.5 + HX * 0.5; const q = 2 * k0 * (1 - k0); return { nom, k0, hx, cx: (x - (1 - k0) ** 2 * MX - k0 * k0 * hx) / q, cy: (y - (1 - k0) ** 2 * MY - k0 * k0 * HY) / q, de: nom[0] === 'd', i };
});
const sur = (f, k) => { const u = 1 - k; return [u * u * MX + 2 * u * k * f.cx + k * k * f.hx, u * u * MY + 2 * u * k * f.cy + k * k * HY]; };
// ce qui déborde des mains tombe sur le tas du bureau
const DEBORDE = [[206, 362, 'p4'], [300, 356, 'p2'], [238, 352, 'p10'], [322, 363, 'p7'], [262, 346, 'd1'], [282, 360, 'p3'], [222, 356, 'p8']];
const ASTRES = [['planete1', 0.55], ['planete2', 0.6], ['planete3', 0.75], ['planete0', 0.85]];

function etoile(x, X, Y, r, ang, a) {
  const g = x.createRadialGradient(X - r * 0.2, Y - r * 0.25, 1, X, Y, r); g.addColorStop(0, rgba('#fffbe0', a)); g.addColorStop(0.45, rgba('#ffd24a', a)); g.addColorStop(1, rgba('#c8780e', a)); x.fillStyle = g; x.beginPath();
  for (let i = 0; i < 16; i++) { const b = (i / 16) * TAU - Math.PI / 2 + ang; const q = i % 2 ? r * 0.2 : i % 4 ? r * 0.46 : r; x.lineTo(X + Math.cos(b) * q, Y + Math.sin(b) * q); } x.fill();
}

export default {
  peinte: true, charger: P.charger, lueur: 0.38, pose: POSE,
  dessine(c, t) {
    const arr = ease.outBack(inv(0, 0.85, t)); const yeux = inv(0.35, 0.75, t); const tS = t > SURGE0 ? boucle(t - SURGE0, SURGE) : 99; const surge = tS < 99 ? cloche(inv(0, 2.2, tS)) : 0;
    const flot = t < VERSE ? 0 : t < PLEINE ? 1 : 0.3 + 0.7 * surge; const gonfle = ease.out(inv(VERSE + 0.7, PLEINE, t)); const age = t < PLEINE ? -1 : t < SURGE0 + 1.9 ? t - PLEINE : boucle(t - SURGE0 - 1.9, SURGE); // temps depuis la dernière étoile
    const eclat = age >= 0 ? Math.exp(-age * 1.7) : 0; const lum = 0.55 * flot + 0.45 * eclat;
    const cam = { zoom: 1.05 + 0.012 * Math.sin(t * 0.3), dx: Math.sin(t * 0.22) * 4.5, dy: Math.cos(t * 0.18) * 3 };
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1.05 + 0.1 * eclat, teinte: [1 + 0.1 * lum, 1 + 0.03 * lum, 1], coulee: 1, zones: { 1: 1.05 + 0.15 * Math.sin(t * 1.3), 2: 1.05 + 0.15 * Math.sin(t * 0.7) }, tourbillon: { x: 198.7, y: 76.4, r: 52, angle: 0.6, aspire: 0.04, periode: 9, aplat: 0.62, incl: -0.5 } });

    ASTRES.forEach(([nom, z], i) => { c.save(); cadrer(c, cam, z); P.pose(c, nom, { dx: Math.sin(t * 0.25 + i * 2) * 2, dy: Math.cos(t * 0.3 + i) * 2 }); c.restore(); });
    c.save(); cadrer(c, cam, 0.9); const fc = Math.sin(t * 0.6) * 4; P.pose(c, 'cite', { dy: fc, ang: Math.sin(t * 0.4) * 0.008, reflet: [VIOLET, 0.06 + 0.06 * Math.sin(t * 0.9)] });
    grain(c, (x) => { for (let i = 0; i < 16; i++) { const on = Math.sin(t * (0.6 + hash(i, 2)) + i * 2.3) > -0.2; if (on) pixel(x, 522 + 108 * hash(i, 3), 128 + 46 * hash(i, 4) + fc, rgba(i % 3 ? '#ffb85a' : '#c88bff', 0.75), 1); } halo(x, 541, 191 + fc, 9, '#4a6bff', 0.5 + 0.3 * Math.sin(t * 2)); halo(x, 618, 173 + fc, 20, VIOLET, 0.3 + 0.15 * Math.sin(t * 1.4)); for (let i = 0; i < 18; i++) { const q = boucle(t * (0.25 + 0.2 * hash(i, 5)) + hash(i, 6), 1); pixel(x, 540 + 76 * hash(i, 7), 205 + fc + 60 * q, rgba('#7ab8ff', 0.7 * cloche(q)), 1); } }); c.restore();

    // ── auréole et archiviste
    c.save(); cadrer(c, cam, 1.05); const souffle = Math.sin(t * 1.25); const corps = { px: 355, py: 378, sy: 1 + 0.0045 * souffle, sx: 1 - 0.0015 * souffle, dx: Math.sin(t * 0.5) * 0.7, dy: 0 };
    const ax = 384.5; const ay = 163 - 0.9 * souffle;
    P.pose(c, 'aureole', { dy: -0.9 * souffle, ang: t * 0.1, a: lerp(0.4, 1, yeux) * (0.95 + 0.07 * Math.sin(t * 1.6)) + 0.45 * eclat });
    grain(c, (x) => { halo(x, ax, ay, 150, '#ff9a2a', 0.1 * yeux + 0.16 * eclat); for (let i = 0; i < 8; i++) { const b = (i / 8) * TAU + t * 0.1; const q = Math.max(0, Math.sin(t * 1.5 + i * 2.4)) ** 6; halo(x, ax + Math.cos(b) * 107, ay + Math.sin(b) * 107, 9, OR, 0.3 * yeux + 0.5 * q); } });
    P.pose(c, 'archiviste', { ...corps, reflet: [OR, 0.1 * flot + 0.07 * eclat] });
    const cligne = boucle(t, 3.7) > 3.55 ? 0.15 : 1; P.pose(c, 'yeux', { ...corps, a: yeux * cligne * (0.95 + 0.12 * Math.sin(t * 2.6)) }); P.pose(c, 'bijoux', { ...corps, a: 0.25 + 0.25 * Math.sin(t * 1.8) + 0.6 * eclat });
    grain(c, (x) => { for (const [ex, ey] of [[346, 164.5], [369, 164]]) halo(x, ex + corps.dx, ey - 0.9 * souffle, 20, '#2f7dff', yeux * cligne * (0.5 + 0.12 * Math.sin(t * 2.6)) + 0.3 * eclat);
      halo(x, HX, HY, 74, '#ff8a1e', 0.08 + 0.2 * lum); halo(x, HX + 4, HY - 2, 28, OR, 0.12 * gonfle + 0.14 * lum);
      for (let i = 0; i < 9; i++) { const q = Math.max(0, Math.sin(t * (1.7 + 0.3 * hash(i, 8)) + i * 2.2)) ** 8; scintille(x, 240 + 46 * hash(i, 9), 276 + 18 * hash(i, 10), 6 * q, q * (0.4 + 0.6 * gonfle), CLAIR); } });
    c.restore();

    // ── bureau : lanternes de cristal, globe, tapis brodé qui s'illumine avec l'étoile
    c.save(); cadrer(c, cam, 1.12); P.pose(c, 'bureau', { dy: 0.6, reflet: [OR, 0.05 * flot + 0.07 * eclat] });
    P.pose(c, 'tapis', { dy: 0.6, a: 0.08 + 0.05 * Math.sin(t * 1.5) + 0.8 * eclat }); P.pose(c, 'cristalD', { dy: 0.6, a: 0.25 + 0.2 * Math.sin(t * 1.9) + 0.5 * eclat }); P.pose(c, 'cristalG', { dy: 0.6, a: 0.25 + 0.2 * Math.sin(t * 2.3 + 1) + 0.5 * eclat });
    grain(c, (x) => {
      halo(x, 590, 322, 44, VIOLET, 0.3 + 0.12 * Math.sin(t * 1.9) + 0.25 * eclat); halo(x, 21, 309, 28, VIOLET, 0.3 + 0.12 * Math.sin(t * 2.3 + 1) + 0.2 * eclat); halo(x, 101, 282, 44, '#7a3bff', 0.14 + 0.06 * Math.sin(t * 1.1));
      for (let i = 0; i < 12; i++) { const q = Math.max(0, Math.sin(t * 1.2 + i * 1.7)) ** 6; const b = hash(i, 11) * TAU; const r = 31 * Math.sqrt(hash(i, 12)); scintille(x, 99 + Math.cos(b) * r, 282 + Math.sin(b) * r, 5 * q, q, '#e2c8ff'); } // le ciel du globe
      halo(x, 258, 356, 96, '#ff8a1e', 0.08 + 0.12 * lum); for (let i = 0; i < 8; i++) { const q = Math.max(0, Math.sin(t * 1.5 + i * 2.6)) ** 9; scintille(x, 188 + 148 * hash(i, 13), 342 + 30 * hash(i, 14), 7 * q, q, CLAIR); }
      halo(x, 235, 446, 70, OR, 0.3 * eclat);
    });
    c.restore();

    // ── le bras mécanique : il glisse depuis le bord, puis tremble sous le poids de l'or qu'il déverse
    c.save(); cadrer(c, cam, 1.18); const br = { px: 0, py: 60, dx: -232 * (1 - arr) + Math.sin(t * 0.9) * 1.4 - 1.6 * flot * Math.abs(bruit(t * 9, 1)) - 1, dy: -138 * (1 - arr) + Math.sin(t * 1.1 + 1) * 1.2 + 0.8 * flot * bruit(t * 13, 2), ang: 0.006 * Math.sin(t * 0.8) + 0.004 * flot * bruit(t * 11, 3) };
    P.pose(c, 'bras', { ...br, reflet: [OR, 0.06 * flot] }); P.pose(c, 'oeil', { ...br, a: 0.15 + 0.5 * flot + 0.2 * Math.sin(t * 3.1) });
    grain(c, (x) => { halo(x, 143 + br.dx, 102 + br.dy, 40, VIOLET, 0.3 + 0.3 * flot + 0.08 * Math.sin(t * 3.1)); halo(x, MX - 4 + br.dx, MY - 2 + br.dy, 38, '#ff9a2a', 0.1 + 0.2 * flot); scintille(x, 143.5 + br.dx, 101 + br.dy, 10 + 6 * Math.sin(t * 1.7), 0.3 * flot, '#ecd8ff'); });
    c.restore();

    // ── le flot : halos, pièces et dés peints, paillettes
    c.save(); cadrer(c, cam, 1.1); const objets = [];
    for (const f of FLOT) { const q = f.k0 + (t - POSE) / PER; const n = Math.floor(q); const k = q - n; const ne = t - k * PER; if (ne < VERSE || (flot < 1 && hash(n, f.i + 3) > flot + 0.05)) continue; const [x, y] = sur(f, k); objets.push([f, k, n, x, y]); }
    grain(c, (x) => {
      if (flot > 0) rais(x, t, { x: MX - 4, y: MY, L: 150, n: 4, ang: 1.15, ouverture: 0.5, couleur: OR, coeur: '#ffe0a0', a: 0.28 * flot, base: 14, large: 0.1 });
      for (const [f, k, , X, Y] of objets) halo(x, X, Y, f.de ? 22 : 25, f.de ? VIOLET : OR, 0.5 * clamp(k * 8) * clamp((1 - k) * 8));
      for (let i = 0; i < 70; i++) { const q = boucle(t * (0.8 + 0.5 * hash(i, 21)) + hash(i, 22), 1); if (hash(i, 23) > flot || t - q < VERSE - 0.2) continue; const e = (hash(i, 24) - 0.5) * 2; const X = lerp(MX, HX, q ** 0.85) + e * (10 + 26 * cloche(q)); const Y = MY + (HY - MY) * (0.45 * q + 0.55 * q * q); pixel(x, X, Y, rgba(i % 4 ? '#ffc45a' : '#fff6d8', 0.9 * cloche(q) ** 0.6), i % 6 ? 1 : 2); }
    });
    for (const [f, k, n, X, Y] of objets) { const d = (k - f.k0) + (n ? n * 0.37 : 0); const fl = f.de ? 1 : Math.max(0.14, Math.abs(Math.cos(d * (5 + 3 * hash(f.i, 6))))); P.pose(c, f.nom, { x: X, y: Y, s: lerp(0.6, 1, clamp(k * 6)) * (k > 0.9 ? 1 - 2.5 * (k - 0.9) : 1), sx: fl, ang: d * (f.de ? 4 : 1.4), a: clamp(k * 12) * clamp((1 - k) * 12), reflet: [CLAIR, 0.45 * (1 - fl)] }); }
    // les mains débordent : quelques pièces rebondissent jusqu'au tas
    DEBORDE.forEach(([tx, ty, nom], i) => {
      const P2 = 1.9; const q = t / P2 + i / DEBORDE.length; const n = Math.floor(q); const k = (q - n) * (P2 / 0.75); const t0 = t - (q - n) * P2; if (t0 < VERSE + 1.05 || hash(n, i + 31) > 0.25 + 0.6 * flot) return;
      if (k < 1) { const x = lerp(HX + (tx > HX ? 14 : -10), tx, k); const y = HY + 4 - 26 * cloche(k * 0.8) * (1 - k * 0.4) + (ty - HY - 4) * k * k; const fl = Math.max(0.16, Math.abs(Math.cos(k * 7 + i))); grain(c, (g) => halo(g, x, y, 20, nom[0] === 'd' ? VIOLET : OR, 0.42)); P.pose(c, nom, { x, y, s: 0.86, sx: nom[0] === 'd' ? 1 : fl, ang: k * 3, a: clamp(k * 10) * clamp((1 - k) * 14) }); } else if (k < 1.7) { const e = (k - 1) / 0.7; grain(c, (g) => { halo(g, tx, ty, 24, OR, 0.45 * (1 - e)); scintille(g, tx, ty - 3, 4 + 7 * cloche(e), cloche(e), CLAIR, e); gerbe(g, (k - 1) * 0.75, { x: tx, y: ty - 2, n: 9, rayon: [6, 20], duree: 0.5, couleurs: ['#ffd35c', CLAIR], graine: i + n }); }); }
    });
    // l'étoile d'or monte des mains pleines
    if (age >= 0 && age < 1.9) grain(c, (x) => {
      const k = age / 1.9; const m = ease.out(k); const X = HX - 4 + 5 * Math.sin(m * 5); const Y = HY - 14 - 158 * m; const a = clamp(k * 9) * (1 - inv(0.72, 1, k)); const r = 27 * ease.outBack(clamp(k / 0.25));
      halo(x, X, Y, r * 2.6, '#ff8a1e', 0.34 * a);
      for (let i = 0; i < 46; i++) { const kj = k - 0.3 * hash(i, 41); if (kj <= 0) continue; const mj = ease.out(kj); pixel(x, HX - 4 + 5 * Math.sin(mj * 5) + (hash(i, 42) - 0.5) * 16, HY - 14 - 158 * mj + 16 * (k - kj) + (hash(i, 43) - 0.5) * 12, rgba(i % 3 ? '#ffcf5a' : CLAIR, a * (1 - (k - kj) / 0.3)), i % 5 ? 1 : 2); }
    });
    if (age >= 0 && age < 1.9) grain(c, (x) => { const k = age / 1.9; const m = ease.out(k); const a = clamp(k * 9) * (1 - inv(0.72, 1, k)); etoile(x, HX - 4 + 5 * Math.sin(m * 5), HY - 14 - 158 * m, 27 * ease.outBack(clamp(k / 0.25)), 0.25 * Math.sin(k * 5), a); }, 'source-over');
    if (age >= 0 && age < 1.1) grain(c, (x) => gerbe(x, age, { x: HX + 4, y: HY - 6, n: 46, rayon: [25, 92], duree: 1, couleurs: ['#ffd35c', CLAIR, '#d8a8ff'], graine: 7 }));
    c.restore();
    flash(c, 0.1 * eclat * clamp(age * 10), '#ffd27a');
  },
};
