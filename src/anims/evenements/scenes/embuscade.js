// Interception pirate — le vaisseau quitte la jonction, un galion surgit, le harponne au rayon tracteur et le ramène à la jonction.
// Scène peinte : vaisseaux et bulle découpés dans l'image ; la station, ses voyants et son jet d'énergie vivent dans le décor.
import decor from '../../../assets/anims/embuscade/decor.webp';
import calques from '../../../assets/anims/embuscade/calques.webp';
import cartes from '../../../assets/anims/embuscade/cartes.png';
import plan from '../../../assets/anims/embuscade/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { TAU, halo, ondeChoc, flash, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('embuscade', { decor, calques, cartes, plan });
const CYCLE = 6.2; const DEPART = 0.25; const LOIN = 1.3; const RAYON = 1.5; const RETOUR = 2.85; const POSE = 4;
const [JX, JY] = P.centre('joueur'); const [GX, GY] = P.centre('galion'); const TX = 322; const TY = 238; // le vaisseau au large ; la jonction
const CANON = [341, 196]; const PETIT = 0.6;
const VIOLET = '#b45cff';
const PIRATES = [['gauche', 'feuGauche', 1, 1.65, -210, -120], ['milieu', 'feuMilieu', 1.15, 1.75, 190, -110], ['droite1', 'feuDroite1', 1.3, 1.9, 170, -70], ['droite2', 'feuDroite2', 1.2, 1.85, 210, -80]];

function joueur(u) {
  if (u < DEPART) return { x: TX, y: TY, s: PETIT, gaz: 0.4 + 0.6 * inv(0, DEPART, u) };
  if (u < LOIN) { const k = ease.inOut(inv(DEPART, LOIN, u)); return { x: lerp(TX, JX, k), y: lerp(TY, JY, k) - 16 * Math.sin(k * Math.PI), s: lerp(PETIT, 1, k), gaz: 1.25 }; }
  if (u < RETOUR) { const k = inv(RAYON, RETOUR, u); return { x: JX + 9 * k, y: JY - 3 * k, s: 1, gaz: 1 + 0.5 * k, lutte: k }; }
  if (u < POSE) { const k = ease.in(inv(RETOUR, POSE, u)); const q = 1 - k; const cx = 262; const cy = 128; return { x: q * q * (JX + 9) + 2 * q * k * cx + k * k * TX, y: q * q * (JY - 3) + 2 * q * k * cy + k * k * TY, s: lerp(1, PETIT, k), gaz: 0.9 * (1 - k), ang: 0.5 * Math.sin(k * Math.PI), lutte: 1 - k * 0.5 }; }
  const k = u - POSE; return { x: TX, y: TY + 7 * Math.exp(-k * 5) * Math.sin(k * 22), s: PETIT, gaz: 0.12 };
}

function rayon(x, t, x0, y0, x1, y1, a, large) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1; x.save(); x.translate(x0, y0); x.rotate(Math.atan2(y1 - y0, x1 - x0));
  const cone = (k, coul, al) => { const g = x.createLinearGradient(0, 0, L, 0); g.addColorStop(0, rgba(coul, al)); g.addColorStop(0.7, rgba(coul, al * 0.55)); g.addColorStop(1, rgba(coul, al * 0.1)); x.fillStyle = g; x.beginPath(); x.moveTo(0, -4 * k); x.lineTo(L, -large * k); x.lineTo(L, large * k); x.lineTo(0, 4 * k); x.fill(); };
  cone(1.25, VIOLET, 0.16 * a); cone(0.8, '#8a3dff', 0.22 * a); cone(0.25, '#e0b0ff', 0.4 * a);
  // anneaux qui remontent vers le canon : on voit dans quel sens ça tire
  for (let i = 0; i < 7; i++) { const k = 1 - boucle(t * 0.9 + i / 7, 1); const l = lerp(4, large, k); x.strokeStyle = rgba(i % 2 ? '#f6c8ff' : '#c07bff', 0.85 * a * Math.sin(k * Math.PI) ** 0.5); x.lineWidth = 2; x.beginPath(); x.ellipse(k * L, 0, l * 0.34, l, 0, 0, TAU); x.stroke(); }
  for (const [ph, coul] of [[0, '#ffe3ff'], [Math.PI, '#9f7bff']]) { x.strokeStyle = rgba(coul, 0.8 * a); x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40; const y = Math.sin(k * 13 + t * 16 + ph) * lerp(3, large * 0.75, k); if (i) x.lineTo(k * L, y); else x.moveTo(0, y); } x.stroke(); }
  for (let i = 0; i < 30; i++) { const k = 1 - boucle(t * (0.8 + hash(i, 1)) + hash(i, 2), 1); pixel(x, k * L, (hash(i, 3) - 0.5) * 2 * lerp(4, large, k), rgba('#ffe9ff', 0.9 * a), i % 4 ? 1 : 2); }
  x.restore();
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 2.4,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const premier = t < CYCLE; const j = joueur(u);
    const surgit = premier ? inv(0.75, 1.35, t) : 1; const arrive = t - 1.2; const impact = u - POSE; const choc = impact > 0 ? Math.exp(-impact * 2.6) : 0; const coup = premier && arrive > 0 ? Math.exp(-arrive * 4) : 0;
    const tire = inv(RAYON, RAYON + 0.25, u) * (1 - inv(POSE - 0.05, POSE + 0.2, u));
    const [sx, sy] = secousse(t, 6 * coup + 5 * choc + 0.8 * tire);
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.33), dx: Math.sin(t * 0.25) * 5 + sx, dy: Math.cos(t * 0.21) * 3 + sy };
    const pouls = (i) => 0.95 + 0.3 * Math.sin(t * 2.4 - i * 1.5); const v = 1 + 1.3 * choc;
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1 + 0.35 * coup, coulee: 1, periode: 0.9, zones: { 1: pouls(0) * v, 2: pouls(1) * v, 3: pouls(3) * v, 4: pouls(2) * v, 5: 0.95 + 0.2 * Math.sin(t * 3.1) + 1.1 * choc, 6: 0.55 + 0.9 * Math.max(0, Math.sin(t * 5)) ** 2, 7: 1.05 + 0.25 * bruit(t * 9, 3) },
      ondes: [...(premier && arrive > 0 && arrive < 1 ? [[GX, GY, 40 + 420 * arrive, 20 * (1 - arrive)]] : []), ...(impact > 0 && impact < 1 ? [[TX, TY + 30, 30 + 330 * impact, 15 * (1 - impact)]] : [])] });
    c.save(); cadrer(c, cam, 1.12);

    // petits pirates : ils débarquent derrière le galion, puis tournent autour de la scène
    PIRATES.forEach(([nom, feu, a, b, ex, ey], i) => {
      const k = premier ? inv(a, b, t) : 1; if (k <= 0) return; const q = 1 - ease.outCube(k); const [px, py] = P.centre(nom);
      const o = { px, py, x: px + ex * q + Math.sin(t * 0.7 + i * 1.8) * 4, y: py + ey * q + Math.sin(t * 1.1 + i * 1.3) * 4, ang: Math.sin(t * 0.8 + i) * 0.035 };
      P.pose(c, feu, { ...o, a: (0.9 + 0.35 * bruit(t * 24, 20 + i)) * (1 + q) }); P.pose(c, nom, { ...o, a: clamp(k * 6), reflet: [VIOLET, 0.12 * tire] });
    });

    // le galion surgit de l'hyperespace : étiré, puis il freine net
    const gx = GX + Math.sin(t * 0.6) * 3; const gy = GY + Math.sin(t * 0.9) * 4; const recul = tire * bruit(t * 30, 7) * 0.8;
    if (surgit > 0) {
      const q = 1 - ease.outCube(surgit); const o = { px: GX, py: GY, x: gx + 420 * q + recul, y: gy - 210 * q + recul, ang: Math.sin(t * 0.7) * 0.018 - 0.05 * coup, etire: [-0.46, 1 + 2.6 * q] };
      P.pose(c, 'feuGalion', { ...o, a: 1 + 0.35 * bruit(t * 22, 11) + q }); P.pose(c, 'galion', { ...o, a: clamp(surgit * 4), reflet: ['#d8a0ff', 0.9 * q + 0.35 * coup + 0.07 * tire] });
    }

    // le rayon tracteur passe derrière le vaisseau du joueur, qu'il enveloppe
    const jx = j.x + Math.sin(t * 1.6) * 2 * j.s + bruit(t * 28, 1) * 2.4 * (j.lutte || 0); const jy = j.y + Math.sin(t * 1.9) * 2.5 * j.s + bruit(t * 28, 2) * 2.4 * (j.lutte || 0); const cx = CANON[0] + gx - GX + recul; const cy = CANON[1] + gy - GY + recul;
    if (tire > 0) grain(c, (x) => { const k = ease.outCube(inv(RAYON, RAYON + 0.25, u)); rayon(x, t, cx, cy, lerp(cx, jx + 12 * j.s, k), lerp(cy, jy, k), tire, 44 * j.s); halo(x, jx, jy, 95 * j.s, VIOLET, 0.55 * tire); });
    const o = { px: JX, py: JY, x: jx, y: jy, s: j.s, ang: (j.ang || 0) + bruit(t * 8, 5) * 0.05 * (j.lutte || 0) };
    P.pose(c, 'feuJoueur', { ...o, a: j.gaz * (0.9 + 0.25 * bruit(t * 26, 9)) }); P.pose(c, 'joueur', { ...o, reflet: [choc > 0.02 ? '#7dffb8' : '#c98bff', Math.max(0.28 * tire * (0.7 + 0.3 * Math.sin(t * 18)), choc * 0.45)] });
    const bu = ease.outBack(inv(1.3, 1.55, u)) * (1 - inv(RETOUR, RETOUR + 0.2, u));
    if (bu > 0) { const [, by] = P.centre('bulle'); P.pose(c, 'bulle', { px: 166, py: 134, s: bu, dx: jx - JX, dy: jy - JY + Math.sin(t * 9) * 1.2, ang: Math.sin(t * 11) * 0.03 * (by ? 1 : 0) }); }

    grain(c, (x) => {
      if (tire > 0) { halo(x, cx, cy, 26, '#e2b0ff', 0.8 * tire * (0.8 + 0.2 * Math.sin(t * 30))); halo(x, cx, cy, 70, VIOLET, 0.35 * tire); }
      if (premier && surgit > 0 && arrive < 0.35) for (let i = 0; i < 46; i++) { const k = boucle(t * 2.4 + hash(i, 41), 1); const d = (hash(i, 42) - 0.5) * 210; const px = GX + 330 - 470 * k + d * 0.44; const py = GY - 165 + 232 * k + d * 0.9; x.strokeStyle = rgba(i % 3 ? '#c48bff' : '#ffffff', 0.7 * (1 - k) * Math.min(1, surgit * 3)); x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + 62, py - 31); x.stroke(); }
      if (premier && arrive > 0) ondeChoc(x, GX, GY, 260, arrive / 0.9, '#c98bff', 14);
      // plaqué sur la jonction : onde verte à plat sur la station
      if (impact > 0 && impact < 1.4) {
        for (const d of [0, 0.16, 0.34]) { const k = (impact - d) / 0.95; if (k <= 0 || k >= 1) continue; const r = 235 * ease.outCube(k); x.strokeStyle = rgba(d ? '#1fd98a' : '#6dffb9', 0.8 * (1 - k) ** 1.3); x.lineWidth = 2 + 2 * (1 - k); x.setLineDash([10 + 30 * k, 4 + 16 * k]); x.lineDashOffset = d * 300 + k * 60; x.beginPath(); x.ellipse(TX, TY + 36, r, r * 0.42, 0, 0, TAU); x.stroke(); }
        x.setLineDash([]); halo(x, TX, TY + 22, 130, '#2fe090', 0.5 * choc);
        for (let i = 0; i < 46; i++) { const d = ease.outCube(clamp(impact / (0.5 + 0.7 * hash(i, 51)))); const a = hash(i, 52) * TAU; const r = 14 + d * (50 + 110 * hash(i, 53)); pixel(x, TX + Math.cos(a) * r, TY + 28 + Math.sin(a) * r * 0.45 - 34 * Math.sin(d * Math.PI) * hash(i, 54), rgba(i % 3 ? '#7dffc0' : '#f2fff8', 1 - d), i % 4 ? 1 : 2); }
      }
    });
    c.restore();
    flash(c, coup * 0.4, '#c9a0ff'); flash(c, choc * 0.12, '#7dffc0');
  },
};
