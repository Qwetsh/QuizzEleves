// Marché orbital clandestin — dans le noir, les néons grésillent et s'allument un à un, l'orbe à plasma s'éveille et des silhouettes encapuchonnées passent.
// Scène peinte : personnages, caisses, navette, lanternes et spécimen sont découpés ; les étals s'allument par les zones du décor, l'anneau et le plasma par leur lumière.
import decor from '../../../assets/anims/marcheNoir/decor.webp';
import calques from '../../../assets/anims/marcheNoir/calques.webp';
import cartes from '../../../assets/anims/marcheNoir/cartes.png';
import plan from '../../../assets/anims/marcheNoir/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, gerbe, poussiere } from '../effets.js';
import { TAU, halo, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, rgba } from '../kit.js';

const P = creerPeinture('marcheNoir', { decor, calques, cartes, plan });
const ORBE = 1.35; const [PX, PY] = P.centre('plasma'); const [EX, EY] = [460 / 2.25, 200 / 2.25]; // l'enseigne
const OFFRE = 2.1; const TROC = 7; // le marchand sort une merveille, puis une autre toutes les 7 s
const VENTE = [204, 246]; // au-dessus du comptoir, entre le marchand et l'acheteur
const PASSAGE = [[652, 446, 1.3], [520, 412, 1.2], [428, 380, 1.1], [376, 352, 1.02], [318, 332, 0.95], [292, 314, 0.86]]; // passerelle → pont → ombre entre deux étals
const MARCHE = 8.5; const RONDE = 12;

/** Néon : grésille à l'allumage, puis tient, avec de brèves coupures de temps en temps. */
function neon(t, i, debut) {
  if (t < debut) return 0; const age = t - debut;
  if (age < 0.5) return hash(Math.floor(t * 26), i) > 0.45 ? 1 : 0.12;
  if (hash(Math.floor(t * 9), i + 50) > 0.975) return 0.45;
  return 0.96 + 0.04 * Math.sin(t * 31 + i * 3);
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3.1,
  dessine(c, t) {
    const d = t - ORBE; const eveil = d >= 0 ? ease.out(inv(0, 0.5, d)) : 0; const choc = d >= 0 ? Math.exp(-d * 3) : 0;
    const anneau = neon(t, 1, 0.3); const violet = neon(t, 2, 0.55); const cyan = neon(t, 3, 0.75); const lampes = ease.out(inv(0.95, 1.5, t)) * (0.95 + 0.07 * bruit(t * 4, 5)); const cuve = neon(t, 20, 1.1);
    const jour = (k) => 0.2 + 0.85 * k; // un étal éteint reste deviné dans la pénombre
    const cam = { zoom: 1.075 - 0.035 * ease.out(inv(0, 2.6, t)) + 0.006 * Math.sin(t * 0.4), dx: Math.sin(t * 0.22) * 5, dy: Math.cos(t * 0.19) * 3.5 };
    P.decor(c, t, {
      ...cam, vie: 0.8, lumiere: 1.12 + 0.06 * choc, coulee: 0.5,
      zones: { 1: jour(violet), 2: jour(cyan), 3: jour(neon(t, 4, 0.9)), 4: jour(lampes), 5: jour(eveil) + 0.25 * choc + 0.06 * Math.sin(t * 3.1) * eveil, 6: jour(cuve) + 0.1 * Math.sin(t * 1.7) * cuve, 7: jour(ease.out(inv(1.15, 1.7, t))) + 0.06 * bruit(t * 5, 8), 8: 0.45 + 0.6 * anneau, 9: 0.55 + 0.45 * lampes + 0.2 * bruit(t * 1.5, 9), 10: 0.5 + 0.5 * cyan + 0.35 * Math.sin(t * 2.1) * cyan },
    });

    // l'espace : rochers, navette qui rejoint son mouillage
    for (let i = 0; i < 4; i++) { c.save(); cadrer(c, cam, 0.7 + 0.15 * hash(i, 3)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.28 + i * 1.6) * 4, dy: Math.cos(t * 0.25 + i * 2.2) * 4, ang: Math.sin(t * 0.17 + i) * 0.15 }); c.restore(); }
    c.save(); cadrer(c, cam, 1.3);
    const loin = 1 - ease.outCube(inv(0, 2.4, t)); const nx = -210 * loin + Math.sin(t * 0.5) * 4; const ny = 96 * loin + Math.sin(t * 1.1) * 2.6; const gaz = 0.85 + 0.2 * bruit(t * 22, 3) + 0.4 * loin;
    P.pose(c, 'jets', { dx: nx, dy: ny, a: gaz }); P.pose(c, 'navette', { dx: nx, dy: ny, ang: Math.sin(t * 0.7) * 0.01 });
    grain(c, (x) => { halo(x, 52 + nx, 438 + ny, 24, '#2a8cff', 0.34 * gaz); halo(x, 67 + nx, 446 + ny, 24, '#2a8cff', 0.34 * gaz); for (let i = 0; i < 24; i++) { const q = boucle(t * (0.8 + 0.5 * hash(i, 1)) + hash(i, 2), 1); const b = i % 2; pixel(x, (b ? 64 : 48) - q * 62 + nx, (b ? 448 : 440) + q * 31 + ny + (hash(i, 3) - 0.5) * 7, rgba(i % 3 ? '#3a9cff' : '#d8f0ff', (1 - q) * 0.8), i % 4 ? 1 : 2); } });
    c.restore();

    c.save(); cadrer(c, cam);
    P.pose(c, 'caisseG', { px: 73, py: 46, ang: Math.sin(t * 0.85) * 0.05 }); P.pose(c, 'caisseD', { px: 523, py: -14, ang: Math.sin(t * 0.72 + 2) * 0.045 });

    // l'enseigne : sa couronne de tirets tourne (dans le plan de l'ellipse), son cœur palpite
    c.save(); c.translate(EX, EY); c.scale(0.73, 1); c.rotate(t * 0.5 * clamp(t - 0.3)); c.scale(1 / 0.73, 1); c.translate(-EX, -EY); P.pose(c, 'couronne', { a: anneau }); c.restore();
    P.pose(c, 'coeur', { a: anneau * (0.9 + 0.2 * Math.sin(t * 2.4)) });

    // la cuve : le spécimen flotte, des bulles montent
    P.pose(c, 'specimen', { dy: Math.sin(t * 0.9) * 2.2, ang: Math.sin(t * 0.6) * 0.03, a: 0.15 + 0.85 * clamp(cuve) });
    // les lanternes se balancent au bout de leur fil
    for (let i = 0; i < 3; i++) { const [lx, ly] = P.centre(`lanterne${i}`); P.pose(c, `lanterne${i}`, { px: lx, py: ly - 18, ang: Math.sin(t * 1.5 + i * 1.9) * 0.16 + bruit(t * 0.5, i) * 0.05, a: 0.12 + 0.88 * clamp(lampes) }); }
    grain(c, (x) => {
      for (let i = 0; i < 12; i++) { const q = boucle(t * (0.25 + 0.2 * hash(i, 4)) + hash(i, 6), 1); pixel(x, 451 + hash(i, 5) * 24 + Math.sin(t * 2 + i) * 1.2, 276 - q * 44, rgba('#d0fff0', 0.75 * Math.sin(q * Math.PI) * cuve), i % 4 ? 1 : 2); }
      halo(x, 463, 255, 62, '#2affb0', 0.2 * cuve); for (let i = 0; i < 3; i++) { const [lx, ly] = P.centre(`lanterne${i}`); halo(x, lx, ly, 22, '#ff9a3a', 0.28 * lampes * (0.85 + 0.15 * bruit(t * 7, i))); }
    });

    // les gens du marché : ils respirent, se balancent, tournent un peu la tête
    const nuit = (k) => 0.62 * (1 - clamp(k)); const gens = (nom, px, py, i, k, plus = {}) => P.pose(c, nom, { px, py, ang: 0.008 * Math.sin(t * (0.7 + 0.1 * i) + i * 2), sy: 1 + 0.008 * Math.sin(t * (1.5 + 0.12 * i) + i * 1.7), reflet: ['#030308', nuit(k)], ...plus });
    gens('passant1', 548, 278, 1, lampes, { dx: Math.sin(t * 0.35) * 1.2 }); gens('passant0', 525, 284, 2, lampes, { ang: 0.016 * Math.sin(t * 0.8) });
    gens('garde', 340, 302, 3, lampes);

    // l'orbe à plasma s'éveille : sa lumière peinte tourne, des filaments la parcourent
    P.pose(c, 'plasma', { a: 0.1 + eveil * (0.86 + 0.14 * Math.sin(t * 3.1)) + 0.45 * choc, ang: Math.sin(t * 0.7) * 0.5, s: 1 + 0.05 * Math.sin(t * 2.2) });
    grain(c, (x) => {
      if (d < 0) return;
      halo(x, PX, PY, 90, '#5a3aff', 0.2 * eveil + 0.35 * choc);
      for (let i = 0; i < 5; i++) { // filaments : des grains qui filent du cœur vers le verre
        const g = Math.floor(t * 3 + i * 0.37); const a0 = hash(g, i + 2) * TAU; const v = boucle(t * 3 + i * 0.37, 1);
        for (let j = 0; j < 11; j++) { const r = 3 + j * 1.95; if (j / 11 > v * 1.6) break; const an = a0 + Math.sin(j * 0.9 + g) * 0.22; pixel(x, PX + Math.cos(an) * r, PY + Math.sin(an) * r * 0.95, rgba(j % 3 ? '#a88bff' : '#f0e8ff', 0.75 * (1 - v) * eveil), 1); }
      }
      anneauSol(x, d / 1.1, { x: PX, y: 312, r: 190, aplat: 0.3, couleur: '#9a80ff', a: 0.5, ep: 1.2 });
      gerbe(x, d, { x: PX, y: PY, n: 40, rayon: [14, 70], couleurs: ['#e8e0ff', '#8a6aff', '#6ab8ff'], graine: 3, chute: -10, duree: 1 });
    });

    // le marchand et son acheteur ; une merveille luit au-dessus du comptoir, s'élève, s'éteint, une autre la remplace
    const o = t - OFFRE; const u = o >= 0 ? boucle(o, TROC) : -1; const n = o >= 0 ? Math.floor(o / TROC) : 0; const montre = u >= 0 ? ease.out(inv(0, 0.8, u)) * (1 - ease.in(inv(TROC - 1, TROC - 0.25, u))) : 0;
    const teinte = ['#8a6aff', '#ff9a3a', '#3affb8', '#ff5a8a'][n % 4]; const vy = VENTE[1] + 12 * (1 - montre) + Math.sin(t * 1.9) * 1.6;
    gens('vendeur', 173, 264, 4, cyan, { ang: 0.02 * montre + 0.008 * Math.sin(t * 0.9), dy: -0.8 * montre, reflet: montre > 0.05 && t > 1.3 ? [teinte, 0.1 * montre] : ['#030308', nuit(cyan)] });
    gens('client', 231, 310, 5, cyan, { ang: -0.022 * montre + 0.007 * Math.sin(t * 0.8) });
    if (montre > 0.01) {
      grain(c, (x) => {
        halo(x, VENTE[0], vy, 30, teinte, 0.34 * montre); halo(x, VENTE[0], 262, 20, teinte, 0.25 * montre);
        for (let i = 0; i < 26; i++) { // un petit joyau de grains qui tourne sur lui-même
          const h = (i / 25) * 2 - 1; const r = (1 - Math.abs(h)) * 5.5; const an = i * 2.4 + t * 2.6; pixel(x, VENTE[0] + Math.cos(an) * r, vy + h * 8, rgba(i % 7 ? teinte : '#ffffff', (0.5 + 0.35 * Math.sin(an)) * montre), i % 3 ? 1 : 2); }
        for (let i = 0; i < 9; i++) { const q = boucle(t * 0.5 + hash(i, 31), 1); pixel(x, VENTE[0] + (hash(i, 32) - 0.5) * 24, vy + 12 - q * 30, rgba(teinte, 0.8 * Math.sin(q * Math.PI) * montre), 1); }
        scintille(x, VENTE[0], vy, 10, 0.2 * montre * (0.6 + 0.4 * Math.sin(t * 3.3)), '#ffffff');
      });
    }
    // dans l'ombre des capuches, les yeux luisent (et clignent)
    grain(c, (x) => { const cil = boucle(t, 4.3) < 0.12 ? 0 : 1; halo(x, 177, 235.5, 6, '#3ae8ff', 0.5 * cil); halo(x, 344, 239.5, 6, '#3ae8ff', 0.45 * (boucle(t + 2, 5.1) < 0.12 ? 0 : 1)); });

    // une silhouette monte la passerelle, traverse le pont et se perd dans l'ombre entre deux étals
    const m = boucle(t + 1.2, RONDE) / MARCHE;
    if (m < 1) {
      const f = m * (PASSAGE.length - 1); const i = Math.floor(f); const q = f - i; const A = PASSAGE[i]; const B = PASSAGE[i + 1]; const pas = Math.sin((t + 1.2) * 5.2);
      const x = lerp(A[0], B[0], q); const y = lerp(A[1], B[1], q); const s = lerp(A[2], B[2], q); const a = 1 - ease.in(inv(0.9, 1, m));
      c.save(); c.globalAlpha = 0.45 * a; c.fillStyle = '#000000'; c.beginPath(); c.ellipse(x, y + 1, 20 * s, 4 * s, 0, 0, TAU); c.fill(); c.restore();
      P.pose(c, 'client', { px: 231, py: 310, x, y: y - Math.abs(pas) * 1.8 * s, s, ang: pas * 0.022 - 0.015, a, reflet: ['#08060f', 0.25] });
    }

    grain(c, (x) => {
      poussiere(x, t, { n: 34, x: 90, y: 190, l: 480, h: 140, vx: 3, vy: -5, couleurs: ['#c8a8ff'], a: 0.4 * lampes });
      for (let i = 0; i < 5; i++) { const q = boucle(t * 0.35 + hash(i, 41), 1) / 0.22; if (q < 1) { const [ex, ey] = [[155, 272], [246, 245], [312, 253], [413, 232], [505, 246]][i]; scintille(x, ex, ey, 9, 0.5 * cloche(q) * lampes, i % 2 ? '#fff0d0' : '#d0f8ff'); } }
    });
    c.restore();
  },
};
