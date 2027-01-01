// Pactole stellaire — la grande étoile d'or surgit d'un point de lumière, ses ampoules s'allument en ronde comme une machine à sous,
// sa gemme tourne comme un rouleau, s'arrête net, et le cœur s'embrase : fontaine de pièces. Scène peinte : l'étoile-coffre, sa gemme et les pièces sont découpées.
import decor from '../../../assets/anims/jackpot/decor.webp';
import calques from '../../../assets/anims/jackpot/calques.webp';
import cartes from '../../../assets/anims/jackpot/cartes.png';
import plan from '../../../assets/anims/jackpot/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere, converge } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('jackpot', { decor, calques, cartes, plan });
const MONTE = 0.9; const RONDE = 1; const GAGNE = 2.15; const RELANCE0 = GAGNE + 4.2; const RELANCE = 4.6; const ARRET = 1.05; // la relance : la gemme retourne, puis nouveau gain
const u = (v) => v / 2.25; const SX = u(721); const SY = u(491); // cœur de l'étoile
const PILE = 385; // hauteur où les pièces retombent sur le tas
// le contour peint de l'étoile, et les ampoules réparties dessus
const CONTOUR = [[721, 96], [787, 190], [846, 250], [930, 226], [932, 316], [975, 327], [976, 380], [1080, 491], [976, 598], [973, 632], [845, 600], [725, 684], [602, 600], [472, 632], [468, 598], [364, 491], [468, 380], [470, 327], [512, 316], [512, 226], [597, 250], [656, 190]].map(([x, y]) => [u(x), u(y)]);
const AMPOULES = (() => {
  const n = CONTOUR.length; const seg = CONTOUR.map((p, i) => { const q = CONTOUR[(i + 1) % n]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])]; }); const L = seg.reduce((s, x) => s + x[2], 0); const out = [];
  for (let j = 0; j < 64; j++) { let d = (j / 64) * L; for (const [p, q, l] of seg) { if (d <= l) { out.push([lerp(p[0], q[0], d / l), lerp(p[1], q[1], d / l)]); break; } d -= l; } }
  return out;
})();
const VOL = [['piece0', 1.5], ['piece1', 1.1], ['piece2', 0.9], ['piece3', 1.4], ['piece4', 1.3], ['piece5', 1], ['piece6', 1.5], ['piece7', 0.9], ['gemme0', 1], ['gemme1', 1.2], ['roche0', 0.8], ['roche1', 0.7], ['roche2', 0.8], ['roche3', 0.7]];

// une pièce (ou une gemme) lancée par l'étoile : cloche, tournoiement, puis elle rejoint le tas
function jet(c, age, i, vie, force) {
  if (age <= 0 || age >= vie) return null;
  const a = -Math.PI / 2 + (hash(i, 61) - 0.5) * 2; const v = lerp(250, 400, hash(i, 62)) * force; const x = SX + Math.cos(a) * v * age * 0.95; const y = SY - 8 + Math.sin(a) * v * age + 285 * age * age; const sol = PILE + 40 * hash(i, 64);
  if (y > sol && age > 0.4) return null;
  const nom = hash(i, 63) > 0.88 ? 'gemme0' : `piece${[0, 1, 3, 4, 6, 7][i % 6]}`; const tour = age * (6 + 5 * hash(i, 65)) + i; const [px, py] = P.centre(nom); const pres = lerp(0.35, 0.72 + 0.4 * hash(i, 66), ease.out(clamp(age / 0.8)));
  P.pose(c, nom, { px, py, x, y, s: pres, sx: nom === 'gemme0' ? 1 : 0.22 + 0.78 * Math.abs(Math.cos(tour)), ang: tour * 0.25 * (hash(i, 67) > 0.5 ? 1 : -1), a: clamp(age * 10) * (1 - inv(sol - 22, sol, y) * (age > 0.4 ? 1 : 0)), reflet: ['#ffe08a', 0.06 + 0.4 * Math.max(0, Math.cos(tour)) ** 10] });
  return null;
}

export default {
  peinte: true, charger: P.charger, lueur: 0.24, pose: 3.4,
  dessine(c, t) {
    const k = clamp(t / MONTE); const arr = ease.outBack(k); const gagne = t - GAGNE; const tr = t > RELANCE0 ? boucle(t - RELANCE0, RELANCE) : -1; const nR = tr >= 0 ? Math.floor((t - RELANCE0) / RELANCE) : -1;
    const coups = [gagne, tr >= 0 ? tr - ARRET : -1]; const choc = Math.max(gagne > 0 ? Math.exp(-gagne * 2.8) : 0, coups[1] > 0 ? 0.75 * Math.exp(-coups[1] * 3) : 0);
    const suspens = tr >= 0 && tr < ARRET ? cloche(tr / ARRET) ** 0.6 : 0; const plein = gagne > 0 ? clamp(gagne / 0.25) * (1 - 0.45 * suspens) : 0; // lumière du cœur
    const allume = clamp(inv(RONDE, RONDE + 1, t)); const jour = 0.68 + 0.27 * clamp(0.35 * allume + plein); const souffle = 0.9 + 0.1 * Math.sin(t * 2.3) + 0.05 * bruit(t * 7, 3);
    const [sx, sy] = secousse(t, 5.5 * choc + (k < 1 ? 1.5 * k : 0) + 3.5 * Math.exp(-Math.max(0, t - MONTE * 0.75) * 8) * (t > MONTE * 0.75 ? 1 : 0));
    const cam = { zoom: 1.045 + 0.01 * Math.sin(t * 0.34) + 0.015 * choc, dx: Math.sin(t * 0.22) * 4 + sx, dy: -5 + Math.cos(t * 0.19) * 2 + sy };
    const br = (i, f = 1.7) => jour * (1 + 0.13 * Math.sin(t * f - i * 1.3)) + 0.04 * choc;
    P.decor(c, t, { ...cam, vie: 0.9 + 0.5 * choc, lumiere: lerp(0.82, 1, plein) - 0.06 * choc, teinte: [1 + 0.05 * choc, 1, 1], tourbillon: { x: u(213), y: u(215), r: 26, angle: 1.9, aspire: 0.12, periode: 7, aplat: 0.96, incl: 0 },
      zones: { 1: br(0), 2: br(1), 3: br(2), 4: br(3, 2.1), 5: br(4, 2.1), 6: jour * (0.9 + 0.08 * Math.sin(t * 2.6)) - 0.1 * choc, 7: br(5), 8: 0.75 + 0.5 * Math.sin(t * 2.8) * plein + 0.8 * choc, 9: 0.5 + 0.55 * plein * souffle + 0.4 * choc, 10: 1 + 0.2 * Math.sin(t * 0.8), 11: 1 + 0.2 * Math.sin(t * 0.7 + 2) }, frissons: { 10: 1.2, 11: 1.2 },
      ondes: [...(t > 0.5 && t < 1.4 ? [[SX, SY, 40 + 380 * (t - 0.5), 9 * (1 - (t - 0.5) / 0.9)]] : []), ...coups.filter((o) => o > 0 && o < 1.1).map((o) => [SX, SY, 40 + 430 * ease.out(o / 1.1), 20 * (1 - o / 1.1)])] });

    // pièces, gemmes et cailloux en apesanteur : ils tournent lentement, le gain les repousse
    VOL.forEach(([nom, prof], i) => {
      const [x, y] = P.centre(nom); const d = Math.hypot(x - SX, y - SY); let pousse = 0; for (const o of coups) if (o > 0) pousse += 15 * ease.outCube(clamp(o / 0.5)) * Math.exp(-o * 0.9);
      const tour = t * (0.45 + 0.3 * hash(i, 3)) + i * 1.9; const or = nom[0] === 'p'; const face = Math.cos(tour);
      c.save(); cadrer(c, cam, prof); P.pose(c, nom, { dx: ((x - SX) / d) * pousse + Math.sin(t * 0.43 + i * 1.4) * 5, dy: ((y - SY) / d) * pousse + Math.cos(t * 0.5 + i * 2.1) * 6, ang: Math.sin(t * 0.33 + i) * 0.28, sx: or ? 0.62 + 0.38 * Math.abs(face) : 1, reflet: ['#ffc860', (or ? 0.25 * Math.max(0, face) ** 14 : 0) + 0.3 * choc] }); c.restore();
    });

    c.save(); cadrer(c, cam, 1.04);
    const ech = Math.max(0.01, arr) * (1 + 0.006 * Math.sin(t * 1.9) + 0.035 * choc - 0.02 * suspens); const ang = -2.36 * (1 - ease.outCube(k)) + bruit(t * 30, 5) * 0.006 * suspens; const o = { px: SX, py: SY, x: SX, y: SY, s: ech, ang };
    grain(c, (g) => {
      if (k < 1) { halo(g, SX, SY, 60 + 170 * k, '#ffb52e', 0.9 * (1 - k * 0.6)); rais(g, t * 3, { x: SX, y: SY, L: 320, n: 16, ouverture: TAU, base: 14, a: 2.4 * (1 - k), couleur: '#ffb52e' }); converge(g, t, { x: SX, y: SY, n: 60, rayon: [90, 260], couleurs: ['#ffd36a', '#fff6d0', '#8fe0ff'], a: 1 - k, vitesse: 1.6 }); }
      rais(g, t, { x: SX, y: SY - 10, L: 340, n: 17, ouverture: TAU, base: 60, a: (0.25 * allume + 0.75 * plein * souffle + 0.5 * choc) * clamp(k * 2 - 1), couleur: '#ff9a1e', coeur: '#ffd06a', large: 0.05 });
    });
    P.pose(c, 'aura', { ...o, a: clamp(k * 1.4 - 0.4) * (0.15 + 0.25 * allume + 0.5 * plein * souffle + 0.3 * choc) });
    P.pose(c, 'etoile', { ...o, reflet: ['#ffd06a', 0.9 * (1 - k) + 0.05 * choc] });
    P.pose(c, 'nuit', { ...o, a: 0.6 * (1 - 0.5 * allume - 0.5 * plein) * clamp(k * 3 - 1.5) });
    P.pose(c, 'nuitCoeur', { ...o, a: 0.72 * (1 - plein) });
    if (plein > 0) P.pose(c, 'coeur', { ...o, a: plein * (0.5 * Math.max(0, souffle - 0.88) + 0.18 * choc) });

    // la gemme : un rouleau de machine à sous, qui ralentit et s'arrête net au moment du gain
    const r1 = inv(MONTE * 0.8, GAGNE, t); const r2 = tr >= 0 ? clamp(tr / ARRET) : 1; const rouleau = (1 - (1 - r1) ** 2) * 7 * Math.PI + (1 - (1 - r2) ** 2) * 5 * Math.PI; const roule = (r1 < 1 ? 1 - r1 * 0.6 : 0) + (r2 < 1 ? 1 - r2 * 0.6 : 0);
    const gs = ech * (1.02 + 0.05 * Math.sin(t * 2.6) + 0.42 * choc + 0.2 * (roule > 0 ? 1 : 0));
    grain(c, (g) => { halo(g, SX, SY, 74 * ech, '#3fc8ff', (0.5 * clamp(roule) + 0.1 + 0.25 * choc) * clamp(k * 2 - 1)); });
    if (roule > 0) for (let j = 2; j >= 1; j--) P.pose(c, 'gemme', { ...o, s: gs, sx: Math.cos(rouleau - j * 0.35 * roule), a: 0.22 });
    P.pose(c, 'gemme', { ...o, s: gs, sx: roule > 0 ? Math.cos(rouleau) : 1, ang: ang + 0.05 * Math.sin(t * 0.9), reflet: ['#9fe8ff', 0.35 * clamp(roule) * Math.abs(Math.sin(rouleau)) + 0.3 * choc] });

    grain(c, (g) => {
      // ampoules : allumées une à une, puis la chenille court ; toutes ensemble au gain
      if (k >= 1) AMPOULES.forEach(([x, y], j) => {
        if (allume * 64 < j) return; const neuve = Math.exp(-(allume * 64 - j) * 0.22) * (allume < 1 ? 1 : 0); const vite = roule > 0 ? 3.4 : 1.5; const chenille = boucle(j / 8 - t * vite, 1) < 0.36 ? 1 : 0.22; const fete = gagne > 0 && gagne < 0.9 ? (Math.sin(gagne * 42) > 0 ? 1 : 0.3) : 0;
        const al = Math.max(t < GAGNE ? Math.max(0.55, neuve) : chenille, fete); const X = SX + (x - SX) * ech; const Y = SY + (y - SY) * ech;
        halo(g, X, Y, 11 + 7 * neuve, j % 2 ? '#ffb52e' : '#ffd98a', 0.9 * al); pixel(g, X - 2, Y - 2, rgba('#fff4cf', al), 2);
      });
      for (const q of coups) if (q > 0) { gerbe(g, q, { x: SX, y: SY, n: 90, rayon: [70, 300], couleurs: ['#ffd36a', '#fff6d0', '#8fe0ff'], duree: 1.2, depart: 24, chute: 30 }); anneauSol(g, inv(0, 1.1, q), { x: SX, y: u(905), r: 300, aplat: 0.22, couleur: '#ffcf6a', a: 0.6 }); }
      // éclats sur les cristaux et les trésors
      [[325, 690, 0, '#cfefff'], [1150, 640, 1.3, '#cfefff'], [1045, 820, 2.2, '#9feaff'], [386, 880, 3, '#e6c0ff'], [858, 920, 4.1, '#e6c0ff'], [905, 765, 5, '#fff0b8'], [490, 770, 5.9, '#fff0b8'], [738, 850, 0.8, '#fff6d0'], [1040, 990, 2.7, '#ffe9a8']].forEach(([x, y, ph, coul]) => { const q = Math.max(0, Math.sin(t * 1.35 + ph * 1.7)) ** 12 * jour; scintille(g, u(x), u(y), 5 + 7 * q, 0.75 * q, coul, 0); });
      poussiere(g, t, { x: SX, y: 250, l: 330, h: 330, n: 54, couleurs: ['#ffd36a', '#fff2c0', '#ff9f2e'], vy: -24, a: 0.25 + 0.65 * plein });
    });

    // la fontaine : une grande gerbe au gain, un flot régulier ensuite, et une poignée à chaque relance
    if (gagne > 0) {
      for (let i = 0; i < 26; i++) jet(c, gagne - 0.4 * hash(i, 60), i, 2, 1.06);
      for (let i = 0; i < 11; i++) { const p = 1.7 + 0.7 * hash(i, 70); const age = boucle(gagne - 0.6 + hash(i, 71) * p, p); if (gagne - 0.6 - age >= 0 && suspens < 0.9) jet(c, age, 40 + i, p, 0.82); }
      if (tr >= 0) for (let i = 0; i < 18; i++) jet(c, tr - ARRET - 0.35 * hash(i, 80), 70 + i + (nR % 5) * 18, 2, 1.02);
    }
    c.restore();
    flash(c, 0.05 * choc + 0.12 * cloche(inv(MONTE * 0.55, MONTE * 1.1, t)), '#ffcf70');
  },
};
