// Banque stellaire — la station s'illumine, le volant de sa porte tourne, les battants s'effacent : les pièces jaillissent et s'empilent sur les rampes, par vagues.
// Scène peinte : la station est un calque peint « éteint », rallumé lumière par lumière ; porte, bannières, pièces et astéroïdes sont ceux de l'image.
import decor from '../../../assets/anims/banquier/decor.webp';
import calques from '../../../assets/anims/banquier/calques.webp';
import cartes from '../../../assets/anims/banquier/cartes.png';
import plan from '../../../assets/anims/banquier/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, rgba } from '../kit.js';

const P = creerPeinture('banquier', { decor, calques, cartes, plan });
const CX = 320.4; const CY = 250; const VX = 320.2; const VY = 312; // centre de la station, porte de la chambre forte
const TOURNE = 1; const OUVRE = 1.6; const JET = 1.85; const ECART = 0.13; const VOL = 1; const NB = 12; const VAGUE0 = 5.6; const VAGUE = 4; const NV = 8;
const PORTE = [[302.2, 328], [302.2, 302.7], [309.3, 295.6], [330.7, 295.6], [337.8, 302.7], [337.8, 328]];
const OR = '#ffb52e'; const CLAIR = '#fff3c0';
// piles de pièces au bord des trois rampes : [x, y du pied, hauteur maximale], de l'arrière vers l'avant
const PILES = [[252, 350, 9], [389, 350, 9], [226, 357, 6], [415, 357, 6], [278, 358, 5], [363, 358, 5], [240, 361, 11], [401, 361, 11], [266, 363, 3], [375, 363, 3]];
const EP = 3.5; const ORDRE = []; const NIVEAU = [];
{ const h = PILES.map(() => 0); const n = PILES.reduce((s, p) => s + p[2], 0); for (let i = 0; i < n; i++) { let m = -1; let bv = 9; PILES.forEach((p, j) => { const v = h[j] / p[2] + 0.01 * hash(i, j); if (h[j] < p[2] && v < bv) { bv = v; m = j; } }); ORDRE.push(m); NIVEAU.push(h[m]++); } }
const CAP = ORDRE.length;
const cible = (n) => { const j = ORDRE[n % CAP]; const niv = n < CAP ? NIVEAU[n] : PILES[j][2] - 1; return [PILES[j][0], PILES[j][1] - niv * EP]; };
const depart = (n) => (n < NB ? JET + n * ECART : VAGUE0 + Math.floor((n - NB) / NV) * VAGUE + 0.2 + ((n - NB) % NV) * 0.17);
// pièces peintes qui filent autour de la station : calque, rayon, profondeur
const LIBRES = [['piece2', 5.8, 0.8], ['piece4', 5.6, 0.8], ['piece1', 9, 1], ['piece3', 8.6, 1.1], ['piece5', 10, 1.2], ['piece6', 11.5, 1.35], ['piece0', 21.5, 1.7]];
const DIR = [0.81, -0.59];
const ROCHES = [['roche7', 0.8], ['roche4', 0.9], ['roche5', 1], ['roche3', 1.1], ['roche6', 1.3], ['roche1', 1.4], ['roche0', 1.5], ['roche2', 1.7]];

// un tour sur elle-même de temps en temps, sinon de face
const tourneSur = (t, p, ph) => Math.max(0.1, Math.abs(Math.cos(Math.PI * ease.inOut(inv(0.72, 1, boucle(t / p + ph, 1))))));
function sillage(x, px, py, r, L, a) { const g = x.createLinearGradient(px, py, px - DIR[0] * L, py - DIR[1] * L); g.addColorStop(0, rgba('#2f9fc4', a)); g.addColorStop(1, rgba('#2f9fc4', 0)); x.strokeStyle = g; x.lineWidth = r * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px - DIR[0] * L, py - DIR[1] * L); x.stroke(); }

export default {
  peinte: true, charger: P.charger, lueur: 0.38, pose: 3.3,
  dessine(c, t) {
    const arr = ease.outCube(inv(0, 1, t)); const tourne = ease.inOut(inv(TOURNE, OUVRE, t)); const ouvre = ease.inOut(inv(OUVRE, OUVRE + 0.5, t)); const eclatO = t > OUVRE ? Math.exp(-(t - OUVRE) * 2.6) : 0;
    const tv = t > VAGUE0 ? boucle(t - VAGUE0, VAGUE) : 99; const poussee = tv < 99 ? cloche(inv(0, 1.1, tv)) : 0; const or = ouvre * (0.86 + 0.1 * Math.sin(t * 2.4) + 0.05 * bruit(t * 7, 3)) + 0.3 * poussee;
    const cam = { zoom: 1.05 + 0.02 * (1 - arr) + 0.01 * Math.sin(t * 0.3), dx: Math.sin(t * 0.21) * 5, dy: Math.cos(t * 0.17) * 3.5 };
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1.08 + 0.1 * eclatO, teinte: [1 + 0.1 * or, 1 + 0.04 * or, 1], coulee: 0.8, zones: { 1: 1.05 + 0.12 * Math.sin(t * 0.8), 2: 1 + 0.3 * Math.sin(t * 1.7) }, tourbillon: { x: 599, y: 114, r: 30, angle: 0.55, aspire: 0, aplat: 0.72, incl: -0.35, rigide: true } });

    ROCHES.forEach(([nom, z], i) => { c.save(); cadrer(c, cam, z); P.pose(c, nom, { dx: Math.sin(t * 0.3 + i * 1.7) * 4 * z, dy: Math.cos(t * 0.36 + i * 2.3) * 3 * z, ang: Math.sin(t * 0.2 + i) * 0.2, reflet: [OR, 0.12 * or] }); c.restore(); });
    // pièces peintes : elles arrivent sur leur sillage puis planent
    const libre = ([nom, r, z], i) => {
      const k = ease.outCube(inv(0.05 + 0.09 * i, 0.95 + 0.09 * i, t)); const av = Math.sin(t * 0.7 + i * 1.9) * 5 * z - (1 - k) * 260; const [x0, y0] = P.centre(nom); const x = x0 + DIR[0] * av; const y = y0 + DIR[1] * av + Math.sin(t * 1.1 + i * 2.4) * 2;
      c.save(); cadrer(c, cam, z); grain(c, (g) => { sillage(g, x, y, r, r * 6.5 + 60 * (1 - k), 0.36 + 0.3 * (1 - k)); halo(g, x, y, r * 2.1, OR, 0.22); });
      const tr = tourneSur(t, 3.4 + 0.4 * i, hash(i, 5)); P.pose(c, nom, { x, y, sx: tr, reflet: [CLAIR, 0.45 * (1 - tr)] });
      grain(c, (g) => { const e = Math.max(0, Math.sin(t * 1.6 + i * 2.7)) ** 8; scintille(g, x - r * 0.3, y - r * 0.4, 3 + r * 0.45, 0.8 * e, CLAIR); for (let j = 0; j < 5; j++) { const q = boucle(t * 0.6 + hash(j, i), 1); pixel(g, x - DIR[0] * r * 6 * q + (hash(j, i + 9) - 0.5) * r * 1.6, y - DIR[1] * r * 6 * q + (hash(j, i + 19) - 0.5) * r * 1.6, rgba(OR, 0.8 * (1 - q)), 1); } }); c.restore();
    };
    LIBRES.slice(0, 4).forEach(libre);

    // ── la station ──
    c.save(); cadrer(c, cam, 1.14);
    grain(c, (x) => { halo(x, CX, 235, 290, '#ff9a2a', 0.1 * inv(0.3, 1.2, t) + 0.08 * or); });
    const flotte = 7 * (1 - arr) + Math.sin(t * 0.7) * 2.6 * arr; c.translate(CX, CY + 3 + flotte); c.scale(lerp(0.915, 0.965, arr), lerp(0.915, 0.965, arr)); c.rotate(Math.sin(t * 0.43) * 0.004); c.translate(-CX, -CY);
    const allume = (t0, g) => { const k = inv(t0, t0 + 0.35, t); return k < 1 ? k * (hash(Math.floor(t * 24), g) > 0.35 ? 1 : 0.35) : 1; };
    P.pose(c, 'station', { reflet: [OR, 0.1 * eclatO + 0.05 * poussee] });
    P.pose(c, 'banG', { py: 166, ang: Math.sin(t * 1.3) * 0.012, sy: 1 + 0.008 * Math.sin(t * 1.7), reflet: [OR, 0.08 * or] }); P.pose(c, 'banD', { py: 166, ang: Math.sin(t * 1.3 + 1.2) * 0.012, sy: 1 + 0.008 * Math.sin(t * 1.7 + 1), reflet: [OR, 0.08 * or] });
    P.pose(c, 'feux0', { a: allume(0.2, 1) * (1.05 + 0.06 * Math.sin(t * 3)) }); P.pose(c, 'feux1', { a: allume(0.38, 2) * (1.03 + 0.08 * bruit(t * 2, 5)) }); P.pose(c, 'feux2', { a: allume(0.56, 3) * (1.03 + 0.08 * bruit(t * 2, 6)) });
    P.pose(c, 'cyan', { a: allume(0.1, 4) * (1 + 0.25 * Math.sin(t * 2.2)) }); P.pose(c, 'rondes', { a: allume(0.66, 5) * (1.02 + 0.14 * Math.sin(t * 1.9)) }); P.pose(c, 'medaille', { a: allume(0.8, 6) * (1.02 + 0.1 * Math.sin(t * 1.4)) }); P.pose(c, 'verriere', { a: ease.inOut(inv(0.45, 1.15, t)) * (0.98 + 0.07 * Math.sin(t * 2.1)) + 0.16 * eclatO + 0.12 * poussee });
    P.pose(c, 'seuil', { a: 0.45 * allume(0.5, 7) + 0.7 * or });

    // la porte : le volant étoilé fait un tour, puis les deux battants s'effacent dans le mur
    const clarte = inv(0.5, 0.9, t); c.save(); c.beginPath(); PORTE.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
    if (ouvre > 0) grain(c, (x) => { const g = x.createRadialGradient(VX, VY + 5, 2, VX, VY + 2, 27); g.addColorStop(0, '#fffbe2'); g.addColorStop(0.42, '#ffdc6e'); g.addColorStop(1, '#d07a16'); x.fillStyle = g; x.fillRect(295, 290, 52, 42); for (let i = 0; i < 9; i++) { x.fillStyle = i % 2 ? '#fff0a8' : '#ffc540'; const q = i % 3; x.fillRect(304 + i * 3.7, 325 - q * 3 - (4 - Math.abs(4 - i)) * 1.6, 3.2, 12); } }, 'source-over');
    if (ouvre < 1) { for (const [nom, d] of [['porteG', -1], ['porteD', 1]]) P.pose(c, nom, { dx: d * 18.5 * ouvre, a: ouvre > 0 ? 1 : 0.2 + 0.8 * clarte, reflet: [CLAIR, 0.5 * ouvre] }); if (tourne > 0 && tourne < 1) P.pose(c, 'volant', { px: 320.3, py: 312, ang: tourne * TAU, reflet: [CLAIR, 0.35 * cloche(tourne)] }); }
    c.restore();
    grain(c, (x) => {
      // l'or coule à flots de lumière sur le tapis
      if (or > 0) { rais(x, t, { x: VX, y: VY + 4, L: 104, n: 8, ang: Math.PI / 2, ouverture: 2.5, couleur: OR, coeur: '#ffe9a0', a: 0.6 * or, base: 17, large: 0.1 }); halo(x, VX, VY + 4, 62, OR, 0.5 * or); halo(x, VX, VY + 30, 120, '#ff8a1e', 0.16 * or); }
      if (ouvre < 1 && tourne > 0) for (let i = 0; i < 14; i++) { const q = boucle(t * 2.4 + hash(i, 1), 1); const b = hash(i, 2) * TAU + t * 5; pixel(x, VX + Math.cos(b) * (11 + 16 * q), VY + Math.sin(b) * (11 + 16 * q), rgba('#ffe79a', (1 - q) * cloche(tourne)), 1); }
      halo(x, CX, 222, 74, OR, 0.16 * inv(0.5, 1.2, t) + 0.14 * eclatO); for (const [px, py, r] of [[120.5, 244, 22], [179.5, 247, 18], [463, 247, 18], [521, 243, 24]]) halo(x, px, py, r, OR, 0.3 * inv(0.7, 1.1, t) * (0.8 + 0.3 * Math.sin(t * 1.9 + px)));
      // réacteurs sous la quille
      halo(x, CX, 381, 26, '#1450ff', 0.45 + 0.12 * Math.sin(t * 5)); halo(x, CX, 419, 40, '#0f5cff', 0.42 + 0.14 * Math.sin(t * 4.1)); halo(x, CX, 458, 22, OR, 0.4 + 0.2 * Math.sin(t * 3)); for (let i = 0; i < 26; i++) { const q = boucle(t * (0.5 + 0.4 * hash(i, 41)) + hash(i, 42), 1); const px = [CX, 175, 465][i % 3]; const py = [466, 430, 430][i % 3]; pixel(x, px + (hash(i, 43) - 0.5) * 20 * (1 - 0.6 * q), py + 46 * q, rgba(i % 2 ? '#4fd8ff' : '#ffc45a', 0.85 * (1 - q)), 1); }
      // étoile du médaillon, éclats dans la verrière
      const e = inv(0.9, 1.3, t); const m = Math.max(0, Math.sin(t * 1.4)) ** 6 * e; halo(x, CX, 123.6, 40, OR, 0.22 * e); scintille(x, CX, 122.6, 12 + 14 * m, 0.15 * e + 0.55 * m, CLAIR); for (let i = 0; i < 7; i++) { const q = Math.max(0, Math.sin(t * (1.3 + 0.2 * i) + i * 2.1)) ** 10 * e; scintille(x, 278 + 84 * hash(i, 21), 232 + 24 * hash(i, 22), 8 * q, q, CLAIR); }
    });

    // ── l'or ── piles posées, puis pièces en vol, puis celles qui filent vers les joueurs
    const total = t < VAGUE0 ? NB : NB + NV * (Math.floor((t - VAGUE0) / VAGUE) + 1); let poses = 0; for (let n = Math.max(0, total - NV - NB); n < total; n++) if (t >= depart(n) + VOL) poses = n + 1; if (!poses && total > NB + NV) poses = total - NV - NB;
    const haut = PILES.map(() => 0); for (let n = 0; n < Math.min(CAP, poses); n++) haut[ORDRE[n]]++;
    if (poses) grain(c, (x) => PILES.forEach(([px, py], j) => { if (haut[j]) { x.fillStyle = 'rgba(0,0,0,0.5)'; x.beginPath(); x.ellipse(px + 2, py + 4.5, 15, 5, 0, 0, TAU); x.fill(); } }), 'source-over');
    PILES.forEach(([px, py], j) => { for (let k = 0; k < haut[j]; k++) P.pose(c, 'jeton', { x: px + (hash(j, k + 50) - 0.5) * 2.2, y: py - k * EP, reflet: k === haut[j] - 1 ? [CLAIR, 0.12 + 0.1 * Math.sin(t * 2 + j)] : undefined }); });
    for (let n = Math.max(0, total - NV - NB); n < total; n++) {
      const t0 = depart(n); const k = inv(t0, t0 + VOL, t); const age = t - t0 - VOL; const [tx, ty] = cible(n);
      if (k > 0 && k < 1) {
        const u = 1 - k; const x = lerp(VX, tx, ease.inOut(k)); const y = u * u * VY + 2 * u * k * (VY - 120 - 30 * hash(n, 7)) + k * k * ty; const s = lerp(0.2, 0.62, k); const fin = ease.in(clamp((k - 0.72) / 0.28)); const sp = Math.max(0.12, Math.abs(Math.cos(t * 9 + n)));
        grain(c, (g) => { halo(g, x, y, 34 * s + 8, OR, 0.5); for (let j = 1; j < 7; j++) { const kj = Math.max(0, k - j * 0.028); const uj = 1 - kj; pixel(g, lerp(VX, tx, ease.inOut(kj)) + (hash(n, j) - 0.5) * 5, uj * uj * VY + 2 * uj * kj * (VY - 120 - 30 * hash(n, 7)) + kj * kj * ty, rgba(j % 2 ? '#ffd35c' : CLAIR, 1 - j / 7), j < 3 ? 2 : 1); } });
        P.pose(c, 'piece0', { x, y, s, sx: lerp(sp, 1, fin), sy: lerp(1, 0.4, fin), reflet: [CLAIR, 0.5 * (1 - sp) * (1 - fin)] });
      } else if (age >= 0 && age < 0.55) grain(c, (g) => { const q = age / 0.55; halo(g, tx, ty, 26, OR, 0.4 * (1 - q)); scintille(g, tx, ty - 3, 4 + 8 * cloche(q), 0.85 * cloche(q), CLAIR, q * 1.5); gerbe(g, age, { x: tx, y: ty, n: 12, rayon: [8, 26], duree: 0.5, couleurs: ['#ffd35c', CLAIR], graine: n }); });
    }
    c.restore();
    flash(c, 0.12 * eclatO * inv(OUVRE, OUVRE + 0.1, t), '#ffd27a');

    LIBRES.slice(4).forEach((p, i) => libre(p, i + 4));
    // quelques pièces passent devant la caméra, vers les joueurs
    c.save(); cadrer(c, cam, 1.3); const base = t < VAGUE0 ? JET + 0.1 : VAGUE0 + Math.floor((t - VAGUE0) / VAGUE) * VAGUE + 0.25; const nv = Math.floor((base - JET) / VAGUE);
    for (let i = 0; i < 4; i++) {
      const k = inv(base + i * 0.3, base + i * 0.3 + 1.5, t); if (k <= 0 || k >= 1) continue; const cote = (i + nv) % 2 ? 1 : -1; const bx = VX + cote * (150 + 230 * hash(i, nv + 3)); const e = k * k; const x = lerp(VX, bx, lerp(k, e, 0.5)); const y = VY - 150 * cloche(k * 0.9) * (0.7 + 0.5 * hash(i, nv + 8)) + 290 * e; const s = lerp(0.16, 2, e); const sp = Math.max(0.12, Math.abs(Math.cos(t * 5.5 + i * 1.3)));
      grain(c, (g) => { halo(g, x, y, 36 * s + 10, OR, 0.34); for (let j = 1; j < 9; j++) { const kj = Math.max(0, k - j * 0.02); const ej = kj * kj; pixel(g, lerp(VX, bx, lerp(kj, ej, 0.5)) + (hash(i, j) - 0.5) * 22 * s, VY - 150 * cloche(kj * 0.9) * (0.7 + 0.5 * hash(i, nv + 8)) + 290 * ej + (hash(i, j + 9) - 0.5) * 22 * s, rgba(j % 2 ? '#ffd35c' : CLAIR, 1 - j / 9), 1 + (s > 0.8 ? 1 : 0)); } });
      P.pose(c, 'piece0', { x, y, s, sx: sp, ang: 0.3 * Math.sin(t * 3 + i), reflet: [CLAIR, 0.5 * (1 - sp)] });
    }
    c.restore();
  },
};
