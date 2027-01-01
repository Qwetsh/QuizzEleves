// Aura solaire — un soleil s'éveille, sa colonne d'or tombe sur le vaisseau, le dôme se referme et l'aura pousse le vaisseau vers l'avant.
// Scène peinte : le décor et le vaisseau sont éteints, la lumière dorée de la peinture est rendue par quatre calques (soleil, colonne, dôme, vaisseau).
import decor from '../../../assets/anims/benediction/decor.webp';
import calques from '../../../assets/anims/benediction/calques.webp';
import cartes from '../../../assets/anims/benediction/cartes.png';
import plan from '../../../assets/anims/benediction/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere } from '../effets.js';
import { W, H, TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('benediction', { decor, calques, cartes, plan });
const SX = 320; const SY = 103; const VX = 320; const VY = 343; const SOL = 405; // soleil, cœur du vaisseau, margelle dorée
const EVEIL = 0.9; const TOMBE = 0.75; const IMPACT = 1.35; const DOME = 2.1; const POUSSE = 2; const CYCLE = 3.2; // une poussée toutes les 3,2 s
const ETOILES = [[211, 272, 11], [187, 305, 11], [167, 336, 12], [153, 314, 7], [426, 272, 11], [453, 307, 12], [476, 342, 12], [488, 313, 7], [124, 357, 7], [515, 357, 7]]; // les éclats peints sous le dôme

// la lumière peinte, visible seulement entre deux hauteurs
function bande(c, nom, y0, y1, a) { if (a <= 0.01 || y1 <= y0) return; c.save(); c.beginPath(); c.rect(-40, y0, W + 80, y1 - y0); c.clip(); P.pose(c, nom, { a }); c.restore(); }
// la même, d'une force à l'autre sur la hauteur h : le front de lumière n'a pas de bord
function fondu(c, nom, y, h, de, vers) { for (let i = 0; i < 15; i++) bande(c, nom, y + (h * i) / 15, y + (h * (i + 1)) / 15, lerp(de, vers, ease.inOut((i + 0.5) / 15))); }

/** Poussières d'or aspirées vers le soleil le long de la coque ; f : la poussée en cours les accélère et les étire. */
function poudre(x, t, f, a, n, graine) {
  for (let i = 0; i < n; i++) {
    const q = boucle(t * (0.16 + 0.14 * hash(i, graine)) + 0.35 * f + hash(i, graine + 1), 1); const cote = (hash(i, graine + 2) - 0.5) * 2; const px = VX + cote * lerp(150, 34, ease.in(q)) + Math.sin(t * 1.3 + i) * 4; const py = lerp(408, 176, q); const al = a * Math.sin(q * Math.PI) ** 0.7 * (0.55 + 0.45 * Math.sin(t * 4 + i * 2.1)); const long = 1 + Math.round(5 * f * hash(i, graine + 3));
    for (let j = 0; j < long; j++) pixel(x, px, py + j * 2, rgba(i % 3 ? '#ffd35c' : '#fff6d0', al * (1 - j / long)), i % 7 ? 1 : 2);
  }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.16, pose: 2.75,
  dessine(c, t) {
    const jour = ease.inOut(inv(0.05, EVEIL, t)); const chute = ease.in(inv(TOMBE, IMPACT, t)); const o = t - IMPACT; const choc = o > 0 ? Math.exp(-o * 3.2) : 0; const beni = clamp(o / 0.35); const dome = ease.inOut(inv(IMPACT, DOME, t));
    const u = t < POUSSE ? -1 : boucle(t - POUSSE, CYCLE); const elan = u < 0 ? 0 : cloche(inv(0, 1.5, u)) ** 1.5; // la poussée en cours
    const souffle = 1 + 0.05 * Math.sin(t * 1.9) + 0.03 * bruit(t * 6, 2);
    const [sx, sy] = secousse(t, 5 * choc);
    const cam = { zoom: 1.04 + 0.012 * Math.sin(t * 0.33) + 0.014 * elan, dx: Math.sin(t * 0.21) * 4 + sx, dy: 2 + Math.cos(t * 0.17) * 3 + sy };
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1 + 0.1 * elan, tourbillon: { x: 561, y: 110.5, r: 14, angle: 0.9, aspire: 0.02, aplat: 0.55, incl: -0.66, periode: 9 }, frissons: { 4: 1.3 },
      zones: { 1: 0.9 + 0.35 * Math.sin(t * 2.1) + 0.5 * elan, 2: 0.9 + 0.5 * Math.sin(t * 1.7) + 0.9 * beni * (0.5 + 0.5 * Math.sin(t * 2.6)), 3: 1 + 0.3 * Math.sin(t * 2.7), 4: 1 },
      ondes: o > 0 && o < 1.2 ? [[VX, VY + 30, 30 + 420 * ease.out(o / 1.2), 4 * (1 - o / 1.2)]] : [] });

    // la lumière de la peinture revient, calée sur le décor : soleil, puis colonne qui tombe, puis dôme qui monte de ses pieds
    c.save(); cadrer(c, cam);
    const feu = (0.5 + 0.32 * jour) * souffle; const veille = 0.5 + 0.04 * Math.sin(t * 5); // au départ, tout luit déjà à mi-force
    P.pose(c, 'soleil', { a: feu }); P.pose(c, 'soleil', { px: SX, py: SY, ang: 0.05 * Math.sin(t * 0.7), s: 1.012 + 0.014 * Math.sin(t * 1.9), a: 0.07 * jour + 0.07 * elan });
    // colonne : le plein jour descend du soleil, en fondu sur la lumière de veille ; dôme : il remonte des pieds
    const plein = lerp(feu, 0.8 * souffle, clamp(chute * 6));
    if (chute < 1) { const bas = lerp(125, 432, chute); bande(c, 'colonne', -40, bas, plein); fondu(c, 'colonne', bas, 120, plein, veille); bande(c, 'colonne', bas + 120, H + 40, veille); } else bande(c, 'colonne', -40, H + 40, plein);
    const garde = (0.86 + 0.1 * elan) * souffle;
    if (dome < 1) { const haut = lerp(500, 222, dome); bande(c, 'dome', -40, haut - 90, veille); fondu(c, 'dome', haut - 90, 90, veille, garde); bande(c, 'dome', haut, H + 40, garde); } else bande(c, 'dome', -40, H + 40, garde);
    // des nappes plus vives descendent sans fin le long de la colonne
    if (o > 0) for (let i = 0; i < 2; i++) { const y = lerp(120, 430, boucle(t * 0.42 + i / 2, 1)); for (const k of [14, 26, 40]) bande(c, 'colonne', y - k, y + k, 0.05 * inv(0, 0.5, o)); }
    grain(c, (x) => {
      rais(x, t, { x: SX, y: SY, L: 300, n: 16, ouverture: TAU, couleur: '#ff9a2e', coeur: '#ffd98a', a: 0.1 * jour + 0.14 * elan, base: 44, large: 0.045 });
      // ruissellement de lumière dans la colonne, étincelles qui montent sous le dôme
      if (chute > 0) for (let i = 0; i < 90; i++) { const q = boucle(t * (0.5 + 0.5 * hash(i, 11)) + hash(i, 12), 1); if (q > chute) continue; const e = (hash(i, 13) - 0.5) * 2; pixel(x, SX + e * lerp(22, 118, q), lerp(150, 400, q), rgba(i % 3 ? '#fff3b8' : '#ffffff', 0.4 * Math.sin(q * Math.PI)), i % 4 ? 1 : 2); }
      if (beni > 0) poussiere(x, t, { x: VX, y: 345, l: 400, h: 150, n: 70, couleurs: ['#ffd35c', '#fff3c0', '#ffae3a'], vy: -26, a: 0.9 * beni, graine: 8 });
      ETOILES.forEach(([ex, ey, r], i) => { const q = dome * (0.35 + 0.65 * Math.max(0, Math.sin(t * 2.1 + i * 1.7)) ** 3); scintille(x, ex, ey, r * q, 0.55 * q, '#ffd978'); });
      // onde dorée à plat sur la margelle : à l'impact, puis à chaque poussée
      for (const [d, a] of [[o, 0.9], [o - 0.18, 0.6], [u, 0.6]]) anneauSol(x, d / 1.1, { x: VX, y: SOL, r: 225, aplat: 0.17, couleur: '#ffe08a', a });
    });
    c.restore();

    // le vaisseau : terne, puis baigné d'or ; chaque poussée le soulève
    c.save(); cadrer(c, cam, 1.1);
    const vy = 3 * (1 - beni) + Math.sin(t * 1.4) * 2.4 - 11 * elan + 4 * choc * Math.cos(o * 14); const or = { px: VX, py: VY, dy: vy, ang: Math.sin(t * 0.9) * 0.006, s: 1 + 0.018 * elan };
    grain(c, (x) => poudre(x, t, elan, 0.5 + 0.5 * beni, 60, 31)); // derrière la coque
    P.pose(c, 'vaisseau', { ...or, reflet: ['#ffd27a', 0.45 * choc] }); P.pose(c, 'feuVaisseau', { ...or, a: 0.36 + 0.52 * beni * souffle + 0.15 * elan });
    grain(c, (x) => poudre(x, t, elan, 0.35 + 0.5 * beni + 0.3 * elan, 34, 47)); // et devant
    grain(c, (x) => {
      const q = beni * (0.3 + 0.25 * Math.sin(t * 3.1)) + 0.3 * elan; halo(x, VX, VY + vy, 34, '#ffb02e', 0.25 * q); scintille(x, VX, VY + vy, 8 + 14 * q, 0.5 * q, '#ffe9a8');
      if (o > 0) gerbe(x, o, { x: VX, y: VY - 20, n: 120, rayon: [60, 230], couleurs: ['#ffd35c', '#fffbe6', '#ffae3a'], duree: 1.3, chute: 40 });
      // sous la quille, la poussée : des grains d'or chassés vers le bas
      if (elan > 0) for (let i = 0; i < 46; i++) { const k = boucle(t * (1.4 + hash(i, 21)) + hash(i, 22), 1); pixel(x, VX + (hash(i, 23) - 0.5) * (30 + 70 * k), 398 + vy + 22 * k, rgba('#fff0b0', elan * (1 - k)), i % 3 ? 1 : 2); }
    });
    c.restore();
    flash(c, 0.07 * choc * inv(0, 0.04, o), '#ffc860');
  },
};
