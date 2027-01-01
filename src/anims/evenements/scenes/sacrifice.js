// Manœuvre risquée — ma cannonière recule à toute allure sur une grande courbe, percute le chasseur rouge et l'envoie bien plus loin en arrière.
// Scène peinte : les deux vaisseaux (réacteurs coupés), leurs flammes, la courbe de lumière et les débris sont découpés dans l'image.
import decor from '../../../assets/anims/sacrifice/decor.webp';
import calques from '../../../assets/anims/sacrifice/calques.webp';
import cartes from '../../../assets/anims/sacrifice/cartes.png';
import plan from '../../../assets/anims/sacrifice/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, fumee, gerbe } from '../effets.js';
import { halo, flash, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('sacrifice', { decor, calques, cartes, plan });
const CYCLE = 7; const RETRO = 0.9; const CHOC = 1.8; const REGROUPE = 4.8; const PRET = 6.5;
const [BX, BY] = P.centre('bleu'); const [RX, RY] = P.centre('rouge');
const C = [404, 322]; const VIA = [532, 322]; const REPLI = [455, 246]; // ma course : contact, point de contrôle de la courbe, place gardée après le choc (2 cases)
const LOIN = [106, 410]; const K = [318, 352]; // l'adversaire projeté (4 cases) ; point d'impact
const AXE_B = 2.46; const AXE_R = 2.55; // direction des flammes
const COURBE = [[330, 245], [400, 247], [444, 256], [478, 278], [495, 308], [490, 343], [462, 370], [420, 392], [372, 407], [340, 418]];
const surCourbe = (q) => { const f = clamp(q, 0, 0.9999) * (COURBE.length - 1); const i = Math.floor(f); return [lerp(COURBE[i][0], COURBE[i + 1][0], f - i), lerp(COURBE[i][1], COURBE[i + 1][1], f - i)]; };

// ma cannonière : x, y, échelle, angle
function moi(u) {
  if (u < RETRO) return [BX, BY, 1, 0];
  if (u < CHOC) { const k = ease.inOut(inv(RETRO, CHOC, u)) * 0.35 + 0.65 * ease.in(inv(RETRO, CHOC, u)); const q = 1 - k; return [q * q * BX + 2 * q * k * VIA[0] + k * k * C[0], q * q * BY + 2 * q * k * VIA[1] + k * k * C[1], lerp(1, 0.84, k), -0.34 * Math.sin(Math.min(1, k * 1.5) * Math.PI) + 0.26 * ease.inOut(k)]; }
  if (u < REGROUPE) { const k = ease.outCube(inv(CHOC, CHOC + 0.9, u)); return [lerp(C[0], REPLI[0], k), lerp(C[1], REPLI[1], k), lerp(0.84, 0.94, k), 0.26 * (1 - k) + 0.1 * Math.sin((u - CHOC) * 9) * (1 - k)]; }
  const k = ease.inOut(inv(REGROUPE, PRET, u)); return [lerp(REPLI[0], BX, k), lerp(REPLI[1], BY, k), lerp(0.94, 1, k), -0.06 * Math.sin(k * Math.PI)];
}
// l'adversaire : projeté en vrille, puis il revient en ligne
function lui(u) {
  if (u < CHOC) return [RX, RY, 1, 0];
  if (u < REGROUPE) { const k = ease.outCube(inv(CHOC, CHOC + 1.3, u)); const d = u - CHOC; return [lerp(RX, LOIN[0], k), lerp(RY, LOIN[1], k), lerp(1, 0.8, k), 0.75 * Math.exp(-d * 1.1) * Math.sin(d * 4.2)]; }
  const k = ease.inOut(inv(REGROUPE, PRET, u)); return [lerp(LOIN[0], RX, k), lerp(LOIN[1], RY, k), lerp(0.8, 1, k), 0];
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 0.7,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const n = Math.floor(t / CYCLE); const d = u - CHOC; const choc = d >= 0 ? Math.exp(-d * 3.2) : 0;
    const recule = u >= RETRO && u < CHOC ? 1 : 0; const kr = inv(RETRO, CHOC, u); const regroupe = u >= REGROUPE && u < PRET ? Math.sin(inv(REGROUPE, PRET, u) * Math.PI) : 0;
    const [sx, sy] = secousse(t, 11 * choc + 1.2 * recule + 0.8 * regroupe);
    const cam = { zoom: 1.05 + 0.03 * recule * kr + 0.03 * choc + 0.008 * Math.sin(t * 0.4), dx: Math.sin(t * 0.26) * 5 + sx - 6 * ease.inOut(kr) * (u < REGROUPE ? 1 : 0), dy: Math.cos(t * 0.21) * 4 + sy };
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.06 + 0.02 * choc, teinte: [1 + 0.03 * choc, 1, 1], zones: { 1: 0.9 + 0.5 * bruit(t * 3.2, 4) + 1.1 * choc, 2: 1.05 + 0.1 * Math.sin(t * 0.9) }, ondes: d > 0 && d < 1.2 ? [[K[0], K[1], 20 + 420 * ease.out(d / 1.2), 24 * (1 - d / 1.2)]] : [] });

    // la courbe de lumière : le sillage de ma marche arrière ; elle s'embrase derrière le vaisseau puis s'éteint peu à peu
    const [mx, my, ms, ma0] = moi(u); const ma = ma0 + Math.sin(t * 1.2) * 0.018; const [lx, ly, ls, la0] = lui(u); const la = la0 + Math.sin(t * 1.05 + 1) * 0.02;
    const vif = recule ? 1 : d >= 0 ? Math.exp(-Math.max(0, d - 0.5) * 1.3) : 0; const part = recule ? lerp(0.1, 1, ease.in(kr)) : 1; const repos = u < RETRO ? 0.85 - 0.5 * inv(0.5, RETRO, u) : lerp(0.3, 0.85, inv(REGROUPE, CYCLE, u));
    c.save(); cadrer(c, cam, 1.05);
    P.pose(c, 'courbe', { a: repos * (0.9 + 0.1 * Math.sin(t * 2)) });
    if (vif > 0.02) { c.save(); c.beginPath(); c.moveTo(380, 322); c.arc(380, 322, 320, -2.2, -2.2 + 5.1 * part); c.closePath(); c.clip(); P.pose(c, 'courbe', { a: vif * (0.85 + 0.15 * bruit(t * 20, 2)) }); c.restore(); }
    grain(c, (x) => { for (let i = 0; i < 54; i++) { const q = boucle(t * (0.16 + 0.5 * vif) * (0.7 + 0.6 * hash(i, 1)) + hash(i, 2), 1); if (q > part && vif > 0.5) continue; const [px, py] = surCourbe(q); const e = (hash(i, 3) - 0.5) * (14 + 30 * q); pixel(x, px + e, py + e * 0.7, rgba(i % 3 ? '#5fc8ff' : '#e6fbff', Math.sin(q * Math.PI) * (0.35 + 0.6 * vif)), i % 5 ? 1 : 2); } });
    c.restore();

    // débris : ils dérivent, l'impact les repousse
    for (let i = 0; i < 12; i++) {
      const nom = `debris${i}`; const [x0, y0] = P.centre(nom); const r = Math.hypot(x0 - K[0], y0 - K[1]); const f = d >= 0 ? (34 * Math.exp(-r / 220)) * (1 - Math.exp(-d * 4)) * (1 - ease.inOut(inv(2, CYCLE - CHOC, d))) : 0;
      c.save(); cadrer(c, cam, 1.15 + 0.35 * hash(i, 5)); P.pose(c, nom, { dx: ((x0 - K[0]) / r) * f + Math.sin(t * 0.37 + i * 1.4) * 5, dy: ((y0 - K[1]) / r) * f + Math.cos(t * 0.43 + i * 2.1) * 4, ang: Math.sin(t * 0.26 + i) * 0.22 + f * 0.03 * (hash(i, 6) - 0.5), reflet: ['#ffb070', 0.55 * choc * Math.exp(-r / 260)] }); c.restore();
    }

    c.save(); cadrer(c, cam, 1.12);
    // un vaisseau : groupe déplacé d'un bloc ; sa flamme s'étire le long de son axe
    const groupe = (x, y, s, ang, gx, gy, dessin) => { c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.translate(-gx, -gy); dessin(); c.restore(); };
    const souffle = (nom, px, py, axe, f, a) => { if (a <= 0.02) return; c.save(); c.translate(px, py); c.rotate(axe); c.scale(f, 1); c.rotate(-axe); c.translate(-px, -py); P.pose(c, nom, { a }); c.restore(); };
    const fy = Math.sin(t * 1.25) * 3; const fx = Math.cos(t * 0.9) * 2; const gy = Math.sin(t * 1.4 + 2) * 3;

    // le chasseur rouge
    const panne = d >= 0 && u < REGROUPE ? 1 : 0; const rate = panne ? (bruit(t * 15, 7) > 0.15 - 0.3 * inv(0.8, 2.6, d) ? 0.35 + 0.4 * inv(0.5, 2.8, d) : 0.05) : 1;
    groupe(lx + fx, ly + gy, ls, la, RX, RY, () => {
      souffle('feuRouge', 178, 373, AXE_R, 1 + 0.05 * bruit(t * 23, 3) + 0.12 * regroupe, rate * (0.95 + 0.14 * bruit(t * 30, 4)) + 0.3 * regroupe);
      P.pose(c, 'rouge', { reflet: ['#ffc48a', 0.45 * choc] });
    });
    if (panne) grain(c, (x) => fumee(x, t, { x: lx + 8, y: ly - 4, n: 34, l: 60, h: 74, couleur: '#4a4452', a: 0.2 * (1 - inv(1.4, 2.9, d)) * clamp(d * 4), r: [3, 12], vitesse: 0.6, vent: 26 }), 'source-over');

    // ma cannonière : réacteurs coupés pendant la marche arrière, rétrofusées allumées au nez
    const gaz = u < RETRO ? 1 - 0.95 * ease.in(inv(RETRO - 0.25, RETRO, u)) : recule ? 0.05 : u < REGROUPE ? 0.05 + 0.6 * inv(0.3, 1, d) : lerp(0.65, 1, inv(REGROUPE, REGROUPE + 0.35, u)) + 0.3 * regroupe;
    const retro = recule * clamp(kr * 8) * (1 - inv(0.88, 1, kr));
    groupe(mx - fx, my + fy, ms, ma, BX, BY, () => {
      souffle('feuBleu', 462, 196, AXE_B, 1 + 0.05 * bruit(t * 25, 5) + 0.12 * regroupe, gaz * (0.95 + 0.12 * bruit(t * 32, 6)));
      if (retro > 0) for (const [nx, ny, s] of [[578, 72, 0.3], [600, 104, 0.34]]) P.pose(c, 'feuBleu', { px: 462, py: 196, x: nx, y: ny, ang: Math.PI - 0.05, s: s * (0.9 + 0.2 * bruit(t * 28, nx)), a: 1.2 * retro });
      P.pose(c, 'bleu', { reflet: [choc > 0.05 ? '#ffc48a' : '#7fd0ff', Math.max(0.4 * choc, 0.22 * retro)] });
    });

    grain(c, (x) => {
      if (recule) for (let i = 0; i < 30; i++) { const q = boucle(t * 2.4 + hash(i, 11), 1); pixel(x, mx + 66 * ms + q * 46 + (hash(i, 12) - 0.5) * 50, my - 62 * ms - q * 30 + (hash(i, 13) - 0.5) * 50, rgba(i % 2 ? '#8fdcff' : '#ffffff', (1 - q) * 0.9), i % 4 ? 1 : 2); }
      // le chasseur projeté sème des braises tout le long de sa chute : c'est elle qui dit combien il recule
      if (d > 0 && d < 3.2) for (let i = 0; i < 90; i++) { const q = hash(i, 41); const ne = -Math.log(1 - q * 0.97) / 2.6; if (d < ne) continue; const age = d - ne; const vie = 0.7 + 1.5 * hash(i, 42); if (age > vie) continue; pixel(x, lerp(RX + 40, LOIN[0] + 36, q) + (hash(i, 43) - 0.5) * 74 - age * 8, lerp(RY - 14, LOIN[1] - 12, q) + (hash(i, 44) - 0.5) * 46 + age * 9, rgba(['#ffe2a8', '#ff8a3a', '#ff4a1e'][i % 3], (1 - age / vie) * 0.9), i % 4 ? 1 : 2); }
      if (d >= 0) {
        halo(x, K[0], K[1], 120, '#ff9a4a', 0.5 * choc); halo(x, K[0], K[1], 46, '#fff0d0', 0.85 * Math.exp(-d * 6));
        anneauSol(x, d / 0.9, { x: K[0], y: K[1], r: 230, aplat: 0.8, couleur: '#ffd0a0', a: 0.35, ep: 1.2 });
        gerbe(x, d, { x: K[0], y: K[1], n: 110, rayon: [40, 250], couleurs: ['#ffe2b0', '#ff8a3a', '#9ad8ff', '#ffffff'], graine: 11 + n, chute: 26, duree: 1.3 });
        gerbe(x, d - 0.03, { x: K[0] - 10, y: K[1] + 6, n: 50, rayon: [60, 230], couleurs: ['#ff8a3a', '#ffd08a'], angle: 2.55, ecart: 1.1, graine: 31 + n, duree: 1.2, gros: 3 });
      }
    });
    c.restore();
    flash(c, 0.04 * choc * choc, '#ffb070');
  },
};
