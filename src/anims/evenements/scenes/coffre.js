// Capsule au trésor — une capsule arrive, se déverrouille (voyants cyan → or), s'ouvre dans un flot de lumière et livre sa relique.
// Scène peinte : couvercle, cuve, relique et astéroïdes sont découpés dans l'image ; la capsule fermée est tirée de son couvercle.
import decor from '../../../assets/anims/coffre/decor.webp';
import calques from '../../../assets/anims/coffre/calques.webp';
import plan from '../../../assets/anims/coffre/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { TAU, halo, ondeChoc, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba, melange } from '../kit.js';

const P = creerPeinture('coffre', { decor, calques, plan });
const ARRIVE = 1.1; const DEVERROU = 1.9; const OUVRE = 2.5; const SORT = 2.75;
const GX = 308; const GY = 284; // centre de la capsule (jointure)
const VOYANTS = [[255, 348, 20], [255, 386, 20], [184, 302, 9], [413, 311, 14], [269, 269, 22]]; // les bandes lumineuses peintes ; la dernière est sur le couvercle fermé
const OR = '#ffb52e';

// lumière qui filtre par la jointure, côté face
function jointure(x, a, ep) {
  for (const [l, coul, al] of [[ep * 5, OR, 0.16], [ep * 2.2, '#ffcf5a', 0.5], [ep, '#fff6d8', 0.95]]) { x.strokeStyle = rgba(coul, al * a); x.lineWidth = l; x.beginPath(); x.ellipse(GX, GY + 1, 123, 42, 0, 0.06, Math.PI - 0.06); x.stroke(); }
}
function rayons(x, t, a) {
  for (let i = 0; i < 9; i++) {
    const ang = -Math.PI / 2 + (i - 4) * 0.23 + Math.sin(t * 0.5 + i * 1.9) * 0.07; const larg = 0.035 + 0.045 * hash(i, 3); const L = 300 + 90 * hash(i, 4); const al = a * (0.16 + 0.15 * Math.sin(t * (0.8 + hash(i, 5)) + i * 2.1));
    if (al <= 0) continue;
    const g = x.createRadialGradient(GX, GY - 6, 30, GX, GY - 6, L); g.addColorStop(0, rgba('#ffe79a', al)); g.addColorStop(0.45, rgba('#ffb63a', al * 0.5)); g.addColorStop(1, rgba('#ff9a1e', 0));
    x.fillStyle = g; x.beginPath(); x.moveTo(GX + Math.cos(ang) * 20 - 30 * larg * 8, GY); x.lineTo(GX + Math.cos(ang - larg) * L, GY + Math.sin(ang - larg) * L); x.lineTo(GX + Math.cos(ang + larg) * L, GY + Math.sin(ang + larg) * L); x.lineTo(GX + Math.cos(ang) * 20 + 30 * larg * 8, GY); x.fill();
  }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.42, pose: 4,
  dessine(c, t) {
    const arr = ease.outCube(inv(0, ARRIVE, t)); const ver = inv(ARRIVE, DEVERROU, t); const pression = inv(DEVERROU, OUVRE, t); const ouvert = t >= OUVRE; const o = t - OUVRE; const choc = ouvert ? Math.exp(-o * 3.4) : 0;
    const ouv = ouvert ? ease.outBack(clamp(o / 0.75)) : 0; const lum = ouvert ? clamp(o / 0.35) : 0; const souffle = 1 + 0.08 * Math.sin(t * 2.1) + 0.05 * bruit(t * 5, 2);
    const [sx, sy] = secousse(t, 8 * choc + 2.2 * pression * (ouvert ? 0 : 1) + (t > ARRIVE ? 5 * Math.exp(-(t - ARRIVE) * 9) : 0));
    const cam = { zoom: 1.05 + 0.03 * (1 - arr) - 0.02 * lum + 0.012 * Math.sin(t * 0.35), dx: Math.sin(t * 0.21) * 5 + sx, dy: Math.cos(t * 0.17) * 4 + sy };
    const arrivee = t - ARRIVE * 0.8;
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.15 + 0.25 * choc, teinte: [1 + 0.35 * lum, 1 + 0.12 * lum, 1], ondes: [...(ouvert && o < 1.3 ? [[GX, GY - 30, 30 + 480 * ease.out(o / 1.3), 24 * (1 - o / 1.3)]] : []), ...(arrivee > 0 && arrivee < 0.7 ? [[GX, GY, 40 + 260 * arrivee, 9 * (1 - arrivee / 0.7)]] : [])] });

    // astéroïdes : ils dérivent, les plus proches bougent davantage ; l'ouverture les repousse un peu
    for (let i = 0; i < 6; i++) {
      const [x, y] = P.centre(`roche${i}`); const pousse = 9 * ease.outCube(clamp(o / 1.4)) * (ouvert ? 1 : 0); const d = Math.hypot(x - GX, y - GY);
      c.save(); cadrer(c, cam, 1.1 + 0.35 * (i % 3)); P.pose(c, `roche${i}`, { dx: ((x - GX) / d) * pousse + Math.sin(t * 0.33 + i * 1.3) * 6, dy: ((y - GY) / d) * pousse + Math.cos(t * 0.41 + i * 2.2) * 5, ang: Math.sin(t * 0.22 + i * 1.7) * 0.28, reflet: ['#ffb040', 0.16 * lum * souffle + 0.35 * choc] }); c.restore();
    }

    c.save(); cadrer(c, cam, 1.15);
    // le groupe capsule : arrive en tournoyant depuis le bas gauche, centré tant qu'il est fermé
    const flotte = Math.sin(t * 1.3) * 3; const k = 1 - arr;
    c.translate(GX - 350 * k, GY + 250 * k + flotte + (ouvert ? 12 * ease.inOut(clamp(o / 0.6)) : 0) - 42 * (1 - ease.inOut(clamp(o / 0.6 + (ouvert ? 0 : -9))))); c.rotate(-1.5 * k + bruit(t * 30, 1) * 0.012 * (ver * 0.5 + pression) * (ouvert ? 0 : 1)); const ech = lerp(0.25, 1, arr) * (1 + 0.02 * pression * (ouvert ? 0 : 1)); c.scale(ech, ech); c.translate(-GX, -GY);

    if (ouvert) grain(c, (x) => { rayons(x, t, lum * souffle); halo(x, GX, GY - 20, 210, '#ff9a1e', 0.35 * lum * souffle); ondeChoc(x, GX, GY - 20, 340, o / 1.1, '#ff9a1e', 7); });
    if (!ouvert) {
      P.pose(c, 'cuve'); P.pose(c, 'ferme', { dy: -7 * ease.in(pression) });
      const v = melange('#35e6ff', OR, ver);
      grain(c, (x) => {
        // voyants : ils clignotent, virent à l'or un par un
        VOYANTS.forEach(([vx, vy, r], i) => { const q = clamp(ver * 5 - i); const cl = ver > 0 && q < 1 ? 0.5 + 0.5 * Math.sin(t * 40) : 1; halo(x, vx, vy, r * 1.9, melange('#35e6ff', OR, q), (0.3 + 0.45 * q) * cl); });
        if (ver > 0) jointure(x, 0.25 * ver * (0.6 + 0.4 * bruit(t * 14, 6)) + ease.in(pression), 1.5 + 4.5 * pression);
        if (pression > 0) { halo(x, GX, GY + 40, 190 * pression, OR, 0.7 * pression); for (let i = 0; i < 40; i++) { const a = 0.1 + hash(i, 2) * 2.95; const q = boucle(t * (1.5 + hash(i, 3)) + hash(i, 4), 1); pixel(x, GX + Math.cos(a) * (123 + 60 * q), GY + Math.sin(a) * (42 + 50 * q), rgba(i % 3 ? '#ffd46a' : '#fff4cf', (1 - q) * pression), i % 4 ? 1 : 2); } }
        if (arr < 1) halo(x, GX, GY, 150, v, 0.3 * k);
      });
      // vapeur du déverrouillage
      if (ver > 0.05) grain(c, (x) => { for (let i = 0; i < 34; i++) { const cote = i % 2 ? 1 : -1; const q = boucle(t * (0.9 + hash(i, 7) * 0.6) + hash(i, 8), 1); const px = GX + cote * (122 + 95 * ease.out(q)); const py = GY + 6 + (hash(i, 9) - 0.5) * 26 * (0.4 + q) - 14 * q * q; x.fillStyle = rgba('#b8c8e6', 0.2 * (1 - q) * ver); x.beginPath(); x.arc(px, py, 4 + 15 * q, 0, TAU); x.fill(); } }, 'source-over');
    } else {
      // le couvercle se soulève, bascule en arrière et reste en lévitation
      P.pose(c, 'couvercle', { dx: lerp(-24, 0, ouv) + Math.sin(t * 0.9) * 1.5, dy: lerp(78, 0, ouv) + Math.sin(t * 1.1 + 1) * 3, ang: lerp(-0.35, 0, ouv) + Math.sin(t * 0.8) * 0.015, reflet: ['#ffc860', choc * 0.55] });
      P.pose(c, 'rayons', { a: lum * souffle * 1.1 });
      P.pose(c, 'cuve', { reflet: ['#ffc860', choc * 0.45] });
      const s = clamp((t - SORT) / 0.85); const sort = ease.outBack(s); const fl = Math.sin(t * 1.7) * 4; const [rx, ry] = P.centre('relique'); const y = lerp(34, -7, sort) + fl;
      grain(c, (x) => { halo(x, GX, GY - 10, 120, '#ffc24a', 0.34 * lum * souffle); halo(x, rx, ry + y, 105, '#ffdf8a', 0.38 * clamp(s * 2) * souffle); });
      P.pose(c, 'relique', { dy: y, s: lerp(0.2, 1, sort), ang: Math.sin(t * 0.9) * 0.06 + (1 - s) * 1.4, a: clamp(s * 5), reflet: ['#fff3c4', (1 - s) * 0.9 + choc * 0.3] });
      grain(c, (x) => {
        // poussière d'or qui monte de la cuve, éclats de la gemme
        for (let i = 0; i < 80; i++) { const v = 0.16 + 0.22 * hash(i, 12); const q = boucle(t * v + hash(i, 13), 1); if (o < q / v) continue; const a = (hash(i, 14) - 0.5) * 2; pixel(x, GX + a * 92 * (1 + q * 0.7) + Math.sin(t * 1.4 + i) * 6, GY - 4 - 265 * q, rgba(i % 3 ? '#ffce55' : '#fff6d0', Math.sin(q * Math.PI) * (0.5 + 0.5 * Math.sin(t * 7 + i * 3))), i % 6 ? 1 : 2); }
        const e = s * (0.55 + 0.45 * Math.sin(t * 2.6)); halo(x, rx - 12, ry - 9 + y, 34, '#4fe9ff', 0.5 * e); scintille(x, rx - 12, ry - 9 + y, 12 + 16 * e, e, '#e8fdff', t * 0.15);
        [[-46, 20, 0], [44, -30, 1.9], [30, 44, 3.4]].forEach(([dx, dy, ph]) => { const q = Math.max(0, Math.sin(t * 1.9 + ph)) ** 6 * s; scintille(x, rx + dx, ry + dy + y, 15 * q, q, '#fff3b8'); });
        if (o < 1.3) { for (let i = 0; i < 80; i++) { const d = ease.outCube(clamp(o / (0.6 + 0.7 * hash(i, 31)))); const a = -Math.PI / 2 + (hash(i, 32) - 0.5) * 3.6; const r = 30 + d * (110 + 210 * hash(i, 33)); pixel(x, GX + Math.cos(a) * r, GY + Math.sin(a) * r + 50 * d * d, rgba(i % 3 ? '#ffd35c' : '#fffbe6', 1 - d), i % 3 ? 1 : 2); } }
      });
    }
    c.restore();
    flash(c, choc * 0.34, '#ffb648');
  },
};
