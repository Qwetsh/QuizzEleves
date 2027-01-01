// Boss : le Prof — un boss barre la route ; on choisit son mini-jeu pour l'affronter (victoire : pièces + objet, défaite : gros recul).
// Le Prof surgit derrière son bureau-forteresse devant un tableau lumineux, lunettes qui étincellent, et bombarde de symboles le petit vaisseau challenger.
import {
  W, H, TAU, fond, nebuleuse, creerEtoiles, etoiles, halo, particules, scintille, ondeChoc, flash, vaisseau, texte, anneau,
  inv, ease, clamp, lerp, rgba, melange, boucle, hash, cloche, onde,
} from '../kit.js';

const BX = 384; const TETE = 150; // centre de la tête du Prof (position finale)
const MONTE = [0.45, 1.3]; const ECLAT = 1.4; // il surgit, puis ses lunettes étincellent
const T0 = 2.4; const P = 4.6; // boucle : salve de symboles, riposte du vaisseau, éclat des lunettes
const SALVE = [0.55, 0.8, 1.05]; const VOL = 0.8; // départs des symboles (dans le cycle), durée de vol
const RIPOSTE = [2.1, 2.35]; const VOL_TIR = 0.4;
const SYMBOLES = ['π', 'Σ', '√', '×', '÷', '∞'];
const EPAULE = [278, 258];

// Pose du bras à la règle : 0 = règle dressée, 1 = pointée sur le vaisseau.
function visee(t) {
  if (t < T0) return ease.inOut(inv(1.55, 1.85, t)) * (1 - ease.inOut(inv(2.1, 2.4, t)));
  const u = boucle(t - T0, P);
  return ease.outBack(inv(0.3, 0.55, u)) * (1 - ease.inOut(inv(1.5, 1.9, u)));
}
function bras(t, dy) {
  const k = visee(t);
  const aB = lerp(-2.25, -2.6, k); const hx = EPAULE[0] + Math.cos(aB) * 78; const hy = EPAULE[1] + dy + Math.sin(aB) * 78;
  const aR = lerp(-1.72, -4.22, k);
  return { hx, hy, aR, px: hx + Math.cos(aR) * 122, py: hy + Math.sin(aR) * 122, k };
}
// Le vaisseau challenger zigzague en bas à gauche
function vaisseauPos(t) {
  return [128 + Math.sin(t * 1.7) * 30 + Math.sin(t * 3.1) * 8, 384 + Math.sin(t * 2.3 + 1) * 18];
}

// Le Prof (repère écran, décalé de dy pendant qu'il surgit)
function prof(c, t, dy, o) {
  const { sourcil, reflet, rire, k: viseK } = o;
  c.save(); c.translate(0, dy);
  const b = Math.sin(t * 1.6) * 2 + rire * Math.abs(Math.sin(t * 22)) * 3; // respiration, secousses de rire
  c.translate(0, b);
  // toge : larges épaules
  const tg = c.createLinearGradient(0, 220, 0, 330); tg.addColorStop(0, '#3a2468'); tg.addColorStop(1, '#170c30');
  c.fillStyle = tg;
  c.beginPath(); c.moveTo(BX - 26, 206); c.quadraticCurveTo(BX - 120, 214, BX - 134, 262); c.lineTo(BX - 146, 340); c.lineTo(BX + 146, 340); c.lineTo(BX + 134, 262); c.quadraticCurveTo(BX + 120, 214, BX + 26, 206); c.closePath(); c.fill();
  // liseré magenta (contre-jour) et étole dorée
  c.strokeStyle = rgba('#ff5ad8', 0.6); c.lineWidth = 2.5; c.beginPath(); c.moveTo(BX - 134, 262); c.quadraticCurveTo(BX - 120, 214, BX - 26, 206); c.stroke();
  c.beginPath(); c.moveTo(BX + 134, 262); c.quadraticCurveTo(BX + 120, 214, BX + 26, 206); c.stroke();
  for (const sg of [-1, 1]) {
    c.fillStyle = '#e0a83a'; c.beginPath(); c.moveTo(BX + sg * 22, 208); c.lineTo(BX + sg * 46, 214); c.lineTo(BX + sg * 40, 340); c.lineTo(BX + sg * 18, 340); c.closePath(); c.fill();
    c.fillStyle = '#9a6a1a'; c.fillRect(BX + sg * 30 - 3, 250, 6, 6); c.fillRect(BX + sg * 29 - 3, 290, 6, 6);
  }
  // chemise et nœud papillon rouge
  c.fillStyle = '#e8e4f4'; c.beginPath(); c.moveTo(BX - 22, 206); c.lineTo(BX + 22, 206); c.lineTo(BX + 14, 340); c.lineTo(BX - 14, 340); c.closePath(); c.fill();
  c.fillStyle = '#e8304a'; c.beginPath(); c.moveTo(BX, 222); c.lineTo(BX - 22, 212); c.lineTo(BX - 22, 234); c.closePath(); c.moveTo(BX, 222); c.lineTo(BX + 22, 212); c.lineTo(BX + 22, 234); c.closePath(); c.fill();
  c.fillStyle = '#a01a30'; c.beginPath(); c.arc(BX, 222, 5, 0, TAU); c.fill();
  // cou et tête
  c.fillStyle = '#9a86c8'; c.fillRect(BX - 16, 192, 32, 18);
  const sk = c.createRadialGradient(BX - 18, TETE - 20, 6, BX, TETE, 70); sk.addColorStop(0, '#e4d6ff'); sk.addColorStop(0.6, '#b8a2e6'); sk.addColorStop(1, '#6a58a0');
  // oreilles
  c.fillStyle = '#a892d8'; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(BX + sg * 52, TETE + 6, 10, 15, 0, 0, TAU); c.fill(); }
  c.fillStyle = sk; c.beginPath(); c.ellipse(BX, TETE, 52, 62, 0, 0, TAU); c.fill();
  // cheveux blancs ébouriffés sur les côtés
  c.fillStyle = '#f4f0ff';
  for (const sg of [-1, 1]) {
    c.beginPath(); c.moveTo(BX + sg * 40, TETE - 36);
    for (let i = 0; i <= 6; i++) { const a = -0.9 + i * 0.32; const r = i % 2 ? 22 : 36 + Math.sin(t * 3 + i) * 2; c.lineTo(BX + sg * (46 + Math.cos(a) * r), TETE - 8 + Math.sin(a) * r * 1.2); }
    c.lineTo(BX + sg * 44, TETE + 24); c.closePath(); c.fill();
  }
  // sourcils menaçants (ils se froncent à l'éclat)
  c.strokeStyle = '#f4f0ff'; c.lineWidth = 9; c.lineCap = 'round';
  for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(BX + sg * 44, TETE - 30 - sourcil * 4); c.lineTo(BX + sg * 10, TETE - 18 + sourcil * 5); c.stroke(); }
  // nez
  c.fillStyle = '#9a84cc'; c.beginPath(); c.moveTo(BX, TETE - 8); c.quadraticCurveTo(BX + 14, TETE + 18, BX + 4, TETE + 24); c.quadraticCurveTo(BX - 10, TETE + 26, BX - 8, TETE + 16); c.closePath(); c.fill();
  // lunettes rondes qui luisent
  for (const sg of [-1, 1]) {
    const lx = BX + sg * 24; const ly = TETE - 4;
    const lg = c.createRadialGradient(lx - 5, ly - 6, 1, lx, ly, 18); lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.5, '#c8fbff'); lg.addColorStop(1, '#5ad8ff');
    c.fillStyle = lg; c.beginPath(); c.arc(lx, ly, 17, 0, TAU); c.fill();
    c.strokeStyle = '#1a1030'; c.lineWidth = 5; c.stroke();
    // reflet qui balaie les verres
    if (reflet > 0 && reflet < 1) {
      c.save(); c.beginPath(); c.arc(lx, ly, 15, 0, TAU); c.clip();
      const xx = lerp(-30, 30, reflet); c.fillStyle = 'rgba(255,255,255,0.95)';
      c.beginPath(); c.moveTo(lx + xx - 6, ly - 20); c.lineTo(lx + xx + 4, ly - 20); c.lineTo(lx + xx - 6, ly + 20); c.lineTo(lx + xx - 16, ly + 20); c.closePath(); c.fill();
      c.restore();
    }
  }
  c.strokeStyle = '#1a1030'; c.lineWidth = 4; c.beginPath(); c.moveTo(BX - 8, TETE - 6); c.quadraticCurveTo(BX, TETE - 12, BX + 8, TETE - 6); c.stroke();
  // sourire carnassier sous la moustache
  const ouv = 8 + rire * 10 * Math.abs(Math.sin(t * 18));
  c.fillStyle = '#2a0a2a'; c.beginPath(); c.moveTo(BX - 26, TETE + 40); c.quadraticCurveTo(BX, TETE + 46 + ouv, BX + 28, TETE + 36); c.quadraticCurveTo(BX, TETE + 44, BX - 26, TETE + 40); c.closePath(); c.fill();
  c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(BX - 22, TETE + 41); c.quadraticCurveTo(BX, TETE + 46, BX + 24, TETE + 37); c.lineTo(BX + 22, TETE + 41); c.quadraticCurveTo(BX, TETE + 49, BX - 20, TETE + 44); c.closePath(); c.fill();
  c.fillStyle = '#ff6a9a'; c.beginPath(); c.ellipse(BX + 2, TETE + 46 + ouv * 0.5, 9, 3 + ouv * 0.2, 0, 0, TAU); c.fill();
  // moustache en guidon
  c.fillStyle = '#f4f0ff';
  for (const sg of [-1, 1]) {
    c.beginPath(); c.moveTo(BX, TETE + 22);
    c.quadraticCurveTo(BX + sg * 26, TETE + 18, BX + sg * 40, TETE + 28);
    c.quadraticCurveTo(BX + sg * 52, TETE + 34, BX + sg * 54, TETE + 20 + Math.sin(t * 2) * 1.5);
    c.quadraticCurveTo(BX + sg * 50, TETE + 40, BX + sg * 32, TETE + 38);
    c.quadraticCurveTo(BX + sg * 14, TETE + 36, BX, TETE + 32); c.closePath(); c.fill();
  }
  // toque de diplômé
  c.fillStyle = '#1a1030'; c.beginPath(); c.moveTo(BX - 46, TETE - 46); c.quadraticCurveTo(BX, TETE - 60, BX + 46, TETE - 46); c.lineTo(BX + 42, TETE - 66); c.lineTo(BX - 42, TETE - 66); c.closePath(); c.fill();
  const pl = c.createLinearGradient(0, TETE - 100, 0, TETE - 60); pl.addColorStop(0, '#3a2a5a'); pl.addColorStop(1, '#120a22');
  c.fillStyle = pl; c.beginPath(); c.moveTo(BX - 92, TETE - 74); c.lineTo(BX + 4, TETE - 100); c.lineTo(BX + 92, TETE - 72); c.lineTo(BX - 4, TETE - 50); c.closePath(); c.fill();
  c.strokeStyle = rgba('#ff5ad8', 0.55); c.lineWidth = 2; c.stroke();
  // gland doré qui se balance
  const sw = Math.sin(t * 2.4) * 0.25 + rire * Math.sin(t * 20) * 0.15;
  c.strokeStyle = '#ffcf4a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(BX, TETE - 75); c.lineTo(BX + 72, TETE - 76); c.stroke();
  const gx = BX + 72 + Math.sin(sw) * 40; const gy = TETE - 76 + Math.cos(sw) * 40;
  c.beginPath(); c.moveTo(BX + 72, TETE - 76); c.lineTo(gx, gy); c.stroke();
  c.fillStyle = '#ffcf4a'; c.beginPath(); c.moveTo(gx - 5, gy); c.lineTo(gx + 5, gy); c.lineTo(gx + 8, gy + 16); c.lineTo(gx - 8, gy + 16); c.closePath(); c.fill();
  c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(BX, TETE - 75, 5, 0, TAU); c.fill();
  // bras gauche du Prof (à droite de l'écran) : poing posé sur le bureau
  c.fillStyle = '#2c1a54'; c.beginPath(); c.moveTo(BX + 110, 238); c.quadraticCurveTo(BX + 150, 270, BX + 128, 318); c.lineTo(BX + 92, 318); c.quadraticCurveTo(BX + 100, 280, BX + 84, 250); c.closePath(); c.fill();
  c.fillStyle = '#b8a2e6'; c.beginPath(); c.ellipse(BX + 110, 316, 20, 14, 0, 0, TAU); c.fill();
  c.strokeStyle = '#7a66b0'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(BX + 98 + i * 9, 306); c.lineTo(BX + 98 + i * 9, 316); c.stroke(); }
  c.restore();
  return viseK;
}

// Le bras à la règle laser (dessiné à part : il passe devant le tableau et la toge)
function brasRegle(c, t, br, dy, charge) {
  const sx = EPAULE[0]; const sy = EPAULE[1] + dy;
  // manche
  const ang = Math.atan2(br.hy - sy, br.hx - sx); const L = Math.hypot(br.hx - sx, br.hy - sy);
  c.save(); c.translate(sx, sy); c.rotate(ang);
  c.fillStyle = '#2c1a54'; c.beginPath(); c.moveTo(-6, -26); c.lineTo(L - 6, -20); c.lineTo(L + 4, -24); c.lineTo(L + 4, 24); c.lineTo(L - 6, 20); c.lineTo(-6, 26); c.closePath(); c.fill();
  c.fillStyle = '#e0a83a'; c.fillRect(L - 8, -22, 7, 44);
  c.strokeStyle = rgba('#ff5ad8', 0.5); c.lineWidth = 2; c.beginPath(); c.moveTo(0, -26); c.lineTo(L - 6, -20); c.stroke();
  c.restore();
  // règle laser (règle graduée lumineuse)
  c.save(); c.translate(br.hx, br.hy); c.rotate(br.aR);
  c.fillStyle = '#2a1a3a'; c.beginPath(); c.roundRect(-14, -8, 136, 16, 3); c.fill();
  c.fillStyle = rgba('#ff4a8a', 0.85); c.fillRect(-10, -5, 128, 10);
  c.fillStyle = '#ffd0e8'; c.fillRect(-10, -1.5, 128, 3);
  c.strokeStyle = '#2a0a1a'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 10, -5); c.lineTo(i * 10, i % 5 ? -1 : 2); c.stroke(); }
  c.restore();
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#ff4a8a', 0.25); c.lineWidth = 16; c.lineCap = 'round';
  c.beginPath(); c.moveTo(br.hx, br.hy); c.lineTo(br.px, br.py); c.stroke(); c.restore();
  // main qui serre la règle
  c.fillStyle = '#b8a2e6'; c.beginPath(); c.arc(br.hx, br.hy, 15, 0, TAU); c.fill();
  c.strokeStyle = '#7a66b0'; c.lineWidth = 2; c.beginPath(); c.arc(br.hx, br.hy, 15, 0.3, 2.2); c.stroke();
  halo(c, br.px, br.py, 34 + 26 * charge, '#ff4a8a', 0.7 + 0.3 * charge);
  halo(c, br.px, br.py, 12 + 8 * charge, '#ffffff', 0.9, 'net');
}

export default {
  pose: 3.15,
  prepare(r) {
    return { etoiles: creerEtoiles(r, 120) };
  },
  dessine(c, t, e) {
    const monte = ease.outBack(inv(MONTE[0], MONTE[1], t));
    const dy = (1 - monte) * 240;
    const holo = clamp(inv(MONTE[0], MONTE[1] + 0.1, t));
    const u = t >= T0 ? boucle(t - T0, P) : -1; const n = t >= T0 ? Math.floor((t - T0) / P) : -1;
    const alarme = 1 - clamp(inv(1.2, 2.0, t));
    // éclat des lunettes : à l'apparition, puis à chaque cycle
    const dEclat = t < T0 ? t - ECLAT : u - 3.4;
    const reflet = inv(0, 0.35, dEclat) * (dEclat < 0.35 ? 1 : 0);
    const sourcil = cloche(inv(-0.1, 0.9, dEclat));
    // touches du vaisseau sur le bureau → le Prof ricane
    const dRip = u >= 0 ? u - RIPOSTE[1] - VOL_TIR : -1;
    const rire = u >= 0 ? cloche(inv(0, 1.1, dRip)) : 0;

    // ── fond : salle de la station, hublots étoilés, tableau lumineux ──
    fond(c, '#06041a', '#130828');
    nebuleuse(c, 40, 60, 160, '#6a1a9a', 0.45); nebuleuse(c, 610, 70, 170, '#1a3a9a', 0.45); nebuleuse(c, 320, 0, 220, '#3a1a7a', 0.35);
    etoiles(c, t, e.etoiles, { vx: -3 });
    // piliers de la salle
    for (const x of [6, 634]) { const g = c.createLinearGradient(x - 26, 0, x + 26, 0); g.addColorStop(0, '#0c0818'); g.addColorStop(0.5, '#2a1e48'); g.addColorStop(1, '#0c0818'); c.fillStyle = g; c.fillRect(x - 26, 0, 52, H); c.fillStyle = rgba('#ff5ad8', 0.5 + 0.3 * Math.sin(t * 2 + x)); c.fillRect(x - 2, 40, 4, 300); }
    // tableau lumineux
    const allume = t < 0.15 ? 0 : t < 0.55 ? (hash(Math.floor(t * 30), 2) > 0.35 ? 0.7 + 0.3 * inv(0.15, 0.55, t) : 0.15) : 1;
    c.fillStyle = '#2a2040'; c.beginPath(); c.roundRect(30, 30, 580, 240, 10); c.fill();
    const tb = c.createLinearGradient(0, 40, 0, 260); tb.addColorStop(0, melange('#05100a', '#0f3a26', allume)); tb.addColorStop(1, melange('#030806', '#0a2a1c', allume));
    c.fillStyle = tb; c.fillRect(42, 42, 556, 216);
    halo(c, 320, 150, 300, '#2aff9a', 0.12 * allume, 'doux');
    c.strokeStyle = rgba('#ff5ad8', 0.75 * allume); c.lineWidth = 3; c.strokeRect(36, 36, 568, 228);
    for (let i = 0; i < 9; i++) halo(c, 48 + i * 68, 33, 6, '#ff9ae8', 0.6 * allume, 'net');
    // formules à la craie qui s'écrivent toutes seules
    const craie = '#e8fff0';
    const formules = [
      ['E=mc²', 128, 74, 34], ['π', 562, 96, 50], ['√16 = 4', 132, 124, 30], ['Σ', 212, 182, 46],
      ['∞', 560, 160, 42], ['7×8 = 56', 138, 234, 30], ['2+2=5', 558, 226, 22],
    ];
    formules.forEach(([s, x, y, taille], i) => {
      const k = inv(0.35 + i * 0.14, 0.6 + i * 0.14, t); if (k <= 0) return;
      c.save(); c.beginPath(); c.rect(x - 90, y - taille, 180 * k, taille * 2); c.clip();
      texte(c, s, x, y, { taille, couleur: craie, lueur: null, a: 0.85 * allume * (0.9 + 0.1 * Math.sin(t * 3 + i)) });
      c.restore();
    });
    // « 2+2=5 » barré en rouge (la mauvaise réponse !)
    const barre = inv(1.5, 1.7, t);
    if (barre > 0) { c.strokeStyle = rgba('#ff4a6a', 0.9 * allume); c.lineWidth = 3.5; c.beginPath(); c.moveTo(522, 236); c.lineTo(522 + 72 * barre, 216); c.stroke(); c.beginPath(); c.moveTo(522, 216); c.lineTo(522 + 72 * barre, 236); c.stroke(); }
    // croquis : triangle rectangle, parabole, cercle
    const kd = inv(0.6, 1.4, t);
    c.save(); c.strokeStyle = rgba(craie, 0.7 * allume); c.lineWidth = 2.5; c.lineCap = 'round'; c.lineJoin = 'round';
    if (kd > 0) {
      c.beginPath(); c.moveTo(62, 206); c.lineTo(62, 206 - 54 * kd); c.lineTo(62 + 64 * kd, 206); c.closePath(); c.stroke();
      c.strokeRect(62, 194, 12, 12);
      c.beginPath(); c.arc(240, 92, 22, 0, TAU * kd); c.stroke(); c.beginPath(); c.moveTo(240, 92); c.lineTo(262, 92); c.stroke();
    }
    c.restore();

    // ── le Prof ──
    const br = bras(t, dy);
    c.save(); c.globalAlpha = 0.35 + 0.65 * holo;
    halo(c, BX, TETE + 60 + dy, 220, '#ff5ad8', 0.22 * holo, 'doux');
    prof(c, t, dy, { sourcil, reflet, rire, k: br.k });
    c.restore();
    // matérialisation : barre de balayage magenta et lignes d'hologramme
    if (holo < 1) {
      const yb = lerp(330, TETE - 110, ease.inOut(holo)) + dy * 0.3;
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgba('#ff5ad8', 0.5 * (1 - holo)); c.fillRect(BX - 160, yb - 2, 320, 4);
      halo(c, BX, yb, 140, '#ff5ad8', 0.5 * (1 - holo));
      c.fillStyle = rgba('#ff9ae8', 0.12 * (1 - holo)); for (let y = 40; y < 330; y += 6) c.fillRect(BX - 150, y, 300, 2);
      c.restore();
    }
    // éclat des lunettes
    if (dEclat > -0.05 && dEclat < 0.7) {
      const a = cloche(inv(0, 0.6, dEclat));
      for (const sg of [-1, 1]) { scintille(c, BX + sg * 24 + 6, TETE - 10 + dy, 46 * a, a, '#ffffff', 0.3); halo(c, BX + sg * 24, TETE - 4 + dy, 50, '#bff6ff', 0.6 * a); }
    }

    // ── le bureau-forteresse ──
    const dg = c.createLinearGradient(0, 300, 0, 420); dg.addColorStop(0, '#3a2a5e'); dg.addColorStop(1, '#120a24');
    c.fillStyle = dg; c.beginPath(); c.moveTo(198, 306); c.lineTo(546, 306); c.lineTo(566, 424); c.lineTo(178, 424); c.closePath(); c.fill();
    c.fillStyle = '#4a3a74'; c.fillRect(190, 298, 364, 12);
    c.strokeStyle = rgba('#ff5ad8', 0.8); c.lineWidth = 2.5; c.beginPath(); c.moveTo(190, 310); c.lineTo(554, 310); c.stroke();
    // blason du bureau : étoile dorée dans un hexagone
    c.save(); c.translate(BX, 366);
    c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + Math.PI / 6; i ? c.lineTo(Math.cos(a) * 34, Math.sin(a) * 34) : c.moveTo(Math.cos(a) * 34, Math.sin(a) * 34); } c.closePath();
    c.fillStyle = '#1a1030'; c.fill(); c.strokeStyle = '#e0a83a'; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#ffcf4a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * TAU; const r = i % 2 ? 9 : 22; i ? c.lineTo(Math.cos(a) * r, Math.sin(a) * r) : c.moveTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill();
    c.restore();
    halo(c, BX, 366, 50, '#ffcf4a', 0.35);
    for (let i = 0; i < 6; i++) halo(c, 214 + i * 64 + (i > 2 ? 64 : 0), 400, 7, i % 2 ? '#ff5ad8' : '#5ad8ff', 0.6 + 0.3 * Math.sin(t * 3 + i), 'net');
    // pile de livres et pomme du prof
    for (const [y, w, coul] of [[296, 60, '#3a6ad6'], [284, 54, '#d63a5a'], [272, 58, '#3ad68a']]) { c.fillStyle = coul; c.fillRect(232 - w / 2, y - 12, w, 12); c.fillStyle = '#f4f0e0'; c.fillRect(232 + w / 2 - 4, y - 10, 3, 8); }
    c.save(); c.translate(492, 284);
    const pg = c.createRadialGradient(-5, -6, 2, 0, 0, 16); pg.addColorStop(0, '#ff9a9a'); pg.addColorStop(0.5, '#e8203a'); pg.addColorStop(1, '#7a0a1a');
    c.fillStyle = pg; c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(14, -18, 22, 0, 10, 14); c.quadraticCurveTo(0, 18, -10, 14); c.bezierCurveTo(-22, 0, -14, -18, 0, -10); c.fill();
    c.strokeStyle = '#4a2a0a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, -10); c.lineTo(2, -18); c.stroke();
    c.fillStyle = '#3ad66a'; c.beginPath(); c.ellipse(8, -18, 7, 3, -0.4, 0, TAU); c.fill();
    c.restore();
    halo(c, 492, 284, 30, '#ff4a5a', 0.3);
    // bouclier hexagonal du bureau (il s'allume quand la riposte le touche)
    for (const [i, tr] of RIPOSTE.entries()) {
      const d = u - tr - VOL_TIR; if (u < 0 || d < 0 || d > 0.6) continue;
      const a = 1 - d / 0.6; const ix = 330 + i * 60; const iy = 330;
      c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = rgba('#d08bff', 0.7 * a); c.lineWidth = 2;
      for (let k = 0; k < 7; k++) { const a0 = (k / 6) * TAU; const hx = ix + Math.cos(a0) * 26 * (k ? 1 : 0); const hy = iy + Math.sin(a0) * 26 * (k ? 1 : 0); c.beginPath(); for (let j = 0; j < 6; j++) { const aj = (j / 6) * TAU; const px = hx + Math.cos(aj) * 14; const py = hy + Math.sin(aj) * 14; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); c.stroke(); }
      c.restore();
      halo(c, ix, iy, 60, '#b07bff', 0.8 * a);
      particules(c, t, { n: 16, graine: 80 + i, x: ix, y: iy, rafale: T0 + n * P + tr + VOL_TIR, vitesse: [60, 200], vie: [0.3, 0.6], taille: [1, 2.2], couleurs: ['#bfe6ff', '#d08bff'], forme: 'etincelle' });
    }

    // ── la règle laser (devant le bureau et la toge) ──
    const charge = u >= 0 ? cloche(inv(0.4, 1.3, u)) : cloche(inv(1.6, 2.2, t));
    c.save(); c.globalAlpha = 0.35 + 0.65 * holo;
    if (dy > 1) { c.beginPath(); c.rect(-10, -10, W + 20, 316); c.clip(); } // encore derrière le bureau pendant qu'il surgit
    brasRegle(c, t, br, dy, charge); c.restore();

    // ── sol ──
    const sg = c.createLinearGradient(0, 418, 0, H); sg.addColorStop(0, '#1a1030'); sg.addColorStop(1, '#07040f');
    c.fillStyle = sg; c.fillRect(-2, 420, W + 4, H - 418);
    c.strokeStyle = rgba('#ff5ad8', 0.18); c.lineWidth = 1; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(320 + i * 40, 422); c.lineTo(320 + i * 110, H); c.stroke(); }
    c.strokeStyle = rgba('#ff5ad8', 0.55); c.lineWidth = 2; c.beginPath(); c.moveTo(-2, 421); c.lineTo(W + 2, 421); c.stroke();

    // ── le vaisseau challenger ──
    const [vx, vy] = vaisseauPos(t);
    const angV = Math.atan2(TETE + 80 - vy, BX - vx) + Math.sin(t * 2) * 0.08;
    const entre = ease.outCube(inv(0.1, 0.9, t));
    const vxe = lerp(-60, vx, entre); const vye = lerp(470, vy, entre);
    // salve de symboles du Prof (première salve dans l'histoire, puis à chaque cycle)
    const salves = [];
    if (t < T0 + 0.1) for (const [j, s] of [1.75, 1.95, 2.15].entries()) salves.push([s, j]);
    if (n >= 0) for (const m of [n - 1, n]) if (m >= 0) for (const [j, s] of SALVE.entries()) salves.push([T0 + m * P + s, m * 3 + j + 3]);
    let bouclier = 0;
    const DEPARTS = [[252, 120], [196, 72], [300, 214], [150, 170], [262, 236], [214, 150]];
    for (const [ts, id] of salves) {
      const k = (t - ts) / VOL; const dep = DEPARTS[id % DEPARTS.length];
      // le symbole s'allume sur le tableau juste avant de s'en détacher
      if (k > -0.4 && k < 0.15) { const a = cloche(inv(-0.4, 0.15, k)); halo(c, dep[0], dep[1], 40, '#ff4a8a', 0.6 * a); scintille(c, dep[0], dep[1], 18 * a, a, '#ffe0f0'); }
      if (k < 0) continue;
      const brs = { px: dep[0], py: dep[1] }; const cible = vaisseauPos(ts + VOL);
      if (k < 1) {
        const q = ease.inOut(k);
        const x = lerp(brs.px, cible[0], q); const y = lerp(brs.py, cible[1], q) - Math.sin(k * Math.PI) * 50;
        const sym = SYMBOLES[id % SYMBOLES.length];
        halo(c, x, y, 44, '#ff4a8a', 0.7);
        texte(c, sym, x, y, { taille: 52, couleur: '#fff0f8', lueur: '#ff4a8a', gras: true, police: "'Segoe UI Symbol', 'Arial', sans-serif" });
        for (let j = 1; j < 6; j++) { const kj = clamp(k - j * 0.05); const qj = ease.inOut(kj); halo(c, lerp(brs.px, cible[0], qj), lerp(brs.py, cible[1], qj) - Math.sin(kj * Math.PI) * 50, 16 - j * 2, '#ff4a8a', 0.45); }
      } else if (k < 1 + 0.9 / VOL) {
        const d = t - ts - VOL; bouclier = Math.max(bouclier, 1 - d / 0.5);
        particules(c, t, { n: 22, graine: 30 + id, x: cible[0] + 24, y: cible[1] - 10, rafale: ts + VOL, vitesse: [80, 240], vie: [0.3, 0.8], frein: 2, taille: [1.2, 2.6], couleurs: ['#ffd0e8', '#ff4a8a', '#ffffff'] });
        ondeChoc(c, cible[0] + 10, cible[1], 70, inv(0, 0.4, d), '#ff9ad0', 6);
      }
    }
    // riposte du vaisseau : deux traits bleus vers le bureau
    if (u >= 0) for (const [i, tr] of RIPOSTE.entries()) {
      const k = (u - tr) / VOL_TIR; if (k < 0 || k > 1) continue;
      const [ox, oy] = vaisseauPos(T0 + n * P + tr);
      const x = lerp(ox, 330 + i * 60, k); const y = lerp(oy, 330, k); const ang = Math.atan2(330 - oy, 330 + i * 60 - ox);
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const [w, a] of [[10, 0.25], [4, 0.9]]) { c.strokeStyle = rgba(a > 0.5 ? '#e0f6ff' : '#46b8ff', a); c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x - Math.cos(ang) * 40, y - Math.sin(ang) * 40); c.stroke(); }
      c.restore(); halo(c, x, y, 20, '#46b8ff', 0.8);
    }
    vaisseau(c, vxe, vye, angV, 38, { t, coque: '#c8d4f0', sombre: '#2a3a6a', accent: '#46e6ff', couleurFlamme: '#3a9bff', coeurFlamme: '#e0f6ff', flamme: 1.1 });
    // bouclier du vaisseau qui encaisse les symboles
    if (bouclier > 0) { anneau(c, vxe, vye, 50, 50, '#ff9ad0', 2.5, bouclier * 0.8); halo(c, vxe, vye, 60, '#46e6ff', bouclier * 0.4); }

    // ── ambiance : alarme rouge à l'arrivée du boss, éclair à l'apparition ──
    for (const x of [30, 610]) halo(c, x, 30, 90, '#ff2a4a', alarme * (0.4 + 0.6 * onde(t, 2.2)));
    halo(c, W / 2, H / 2, 480, '#ff2a4a', 0.16 * alarme * onde(t, 2.2), 'doux');
    ondeChoc(c, BX, TETE, 300, inv(MONTE[1] - 0.2, MONTE[1] + 0.6, t), '#ff9ae8', 14);
    flash(c, 0.13 * cloche(inv(ECLAT - 0.05, ECLAT + 0.22, t)), '#ffe0f8');
  },
};
