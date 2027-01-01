// Propulseur de secours — une capsule en panne dérive, le module de secours s'arrime, toussote, s'allume : elle file en trois élans.
// Scène peinte : capsule et module sont découpés éteints, leurs lumières (hublot, reflets, anneau, flamme) s'ajoutent quand le réacteur prend.
import decor from '../../../assets/anims/coupDePouce/decor.webp';
import calques from '../../../assets/anims/coupDePouce/calques.webp';
import cartes from '../../../assets/anims/coupDePouce/cartes.png';
import plan from '../../../assets/anims/coupDePouce/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, gerbe } from '../effets.js';
import { W, halo, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, parcours, secousse, rgba } from '../kit.js';

const P = creerPeinture('coupDePouce', { decor, calques, cartes, plan });
const DOCK = 0.55; const IGN = 1.05; const POSE = 2.6;
const POULS = { debut: IGN + 2.9, periode: 3.8, duree: 1.3, ampli: 260 };
const VITESSE = [[0, 14], [IGN, 14], [IGN + 0.45, 330]];
const GX = 250; const GY = 254; const TX = 447; const TY = 270; const AX = 354; const AY = 265; // centre de la capsule ; tuyère ; anneau d'arrimage
const DP = parcours(POSE, VITESSE, POULS).d; // à l'instant POSE, chaque astéroïde est à sa place dans la peinture
// [calque, proximité, devant le vaisseau]
const ROCHES = [[0, 0.62, 1], [1, 0.34], [2, 0.26], [3, 0.16], [4, 0.2], [5, 0.14], [6, 0.22], [7, 0.24], [8, 0.42, 1], [9, 0.27], [10, 0.2], [11, 0.17], [12, 0.12], [13, 0.12]];
const PAS = [0.35, 0.72, 1.09]; // les trois élans (trois cases), secondes après l'allumage

// un élan : montée vive, retombée douce
const elan = (x) => (x < 0 || x > 0.5 ? 0 : Math.sin(Math.PI * Math.sqrt(x / 0.5)));

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: POSE,
  dessine(c, t) {
    const { d, v } = parcours(t, VITESSE, POULS); const feu = t - IGN; const allume = ease.outCube(inv(0, 0.4, feu)); const choc = feu > 0 ? Math.exp(-feu * 3.4) : 0;
    const cyc = t < POULS.debut ? feu : boucle(t - POULS.debut, POULS.periode) + 0.1; const pas = PAS.map((p) => elan(cyc - p)); const surge = Math.max(...pas, 0) * (feu > 0 ? 1 : 0);
    const tousse = t > DOCK && t < IGN ? (bruit(t * 13, 9) > 0.05 ? 0.35 + 0.5 * hash(Math.floor(t * 22), 2) : 0.04) : 0; const arrime = t > DOCK ? Math.exp(-(t - DOCK) * 9) : 0;
    const gaz = Math.max(tousse, allume * (0.92 + 0.12 * bruit(t * 21, 4) + 0.22 * surge)); const vif = Math.max(tousse * 0.75, allume);
    const [sx, sy] = secousse(t, 6 * choc + 0.7 * allume + 1.3 * surge + 2.5 * arrime);
    const cam = { zoom: 1.045 + 0.03 * (1 - allume) + 0.008 * Math.sin(t * 0.5), dx: Math.sin(t * 0.3) * 4 + sx, dy: Math.cos(t * 0.24) * 4 + sy };
    P.decor(c, t, { ...cam, vie: 0.7, lumiere: 1.12, teinte: [1 + 0.04 * vif, 1, 1], coulee: 0.1 + 0.5 * allume, periode: 1.15, zones: { 1: 1.1 + 0.12 * Math.sin(t * 0.8) }, ondes: feu > 0 && feu < 1 ? [[TX, TY, 20 + 380 * feu, 16 * (1 - feu)]] : [] });

    // astéroïdes : ils défilent vers l'arrière, d'autant plus vite qu'ils sont proches ; la flamme les éclaire
    const roche = ([i, z]) => {
      const nom = `roche${i}`; const [x0, y0] = P.centre(nom); const l = plan.calques[nom].l / 2.25 / 2 + 30; const x = boucle(x0 + (d - DP) * z * (1 + z) + l, W + 2 * l) - l;
      c.save(); cadrer(c, cam, 1 + z); P.pose(c, nom, { dx: x - x0, dy: i === 0 || i === 8 ? 2 + 2 * Math.sin(t * 0.5 + i) : Math.sin(t * 0.6 + i * 1.9) * 3, ang: i === 0 || i === 8 ? 0 : Math.sin(t * 0.35 + i) * 0.3, reflet: ['#ff9a3c', vif * 0.42 * clamp(1 - Math.hypot(x - TX - 60, y0 - TY) / 330) + 0.3 * choc] }); c.restore();
    };
    for (const r of ROCHES) if (!r[2]) roche(r);

    // étoiles filées par la vitesse
    c.save(); cadrer(c, cam, 1.1);
    grain(c, (x) => {
      for (let i = 0; i < 64; i++) { const z = 0.35 + hash(i, 5) * 0.65; const y = Math.round((hash(i, 6) * 480) / 2) * 2; const px = boucle(hash(i, 7) * W + d * z * 1.5, W + 120) - 60; const L = 2 + v * z * (0.13 + 0.05 * surge); x.fillStyle = rgba(i % 5 ? '#7fd8e6' : '#ffffff', (0.1 + 0.3 * z) * (0.35 + 0.5 * allume + 0.15 * surge)); x.fillRect(px - L, y, L, 2); }
    });

    // le vaisseau : à la dérive, puis ramené d'un bond à sa place peinte
    const bond = ease.outBack(inv(0, 0.6, feu)); const mou = 1 - allume;
    c.save(); c.translate(GX + 24 * (1 - bond) - 7 * surge + bruit(t * 26, 1) * 0.9 * vif - 4 * arrime, GY + Math.sin(t * 1.3) * (2.5 + 4 * mou) + bruit(t * 26, 2) * 0.7 * vif); c.rotate(-0.1 * mou * Math.cos(t * 0.9) + 0.012 * Math.sin(t * 1.1) - 0.01 * surge); c.translate(-GX, -GY);
    const ecart = t < DOCK ? 74 * (1 - ease.in(inv(0, DOCK, t))) : 3 * arrime * Math.cos((t - DOCK) * 40); const m = { dx: ecart, dy: t < DOCK ? -7 * (1 - t / DOCK) : 0 };
    P.pose(c, 'aura', { px: TX, py: TY, ...m, a: vif * (0.95 + 0.25 * surge) * (0.9 + 0.15 * bruit(t * 17, 3)) });
    if (gaz > 0.02) {
      const L = lerp(0.12, 1, clamp(gaz)) + 0.22 * surge; P.pose(c, 'flamme', { px: TX - 1, py: TY, ...m, sx: L * (1 + 0.05 * bruit(t * 33, 8)), sy: lerp(0.45, 1, clamp(gaz * 1.1)) * (1 + 0.045 * bruit(t * 27, 7)), a: clamp(gaz * 2, 0, 1) * (0.94 + 0.12 * bruit(t * 40, 5)) + 0.25 * surge });
      P.pose(c, 'flamme', { px: TX - 1, py: TY, ...m, sx: L * 0.6, sy: 0.5, a: 0.16 * clamp(gaz) * (0.7 + 0.5 * bruit(t * 31, 15)) }); // second cœur, plus court, qui bat à contretemps
    }
    P.pose(c, 'module', { ...m, reflet: ['#ffb04a', 0.3 * arrime + 0.25 * choc] }); P.pose(c, 'chaudM', { ...m, a: vif * (0.92 + 0.12 * Math.sin(t * 11)) + 0.7 * arrime });
    P.pose(c, 'capsule', { reflet: ['#ffb04a', 0.1 * choc] }); P.pose(c, 'chaudC', { a: vif * (0.95 + 0.1 * bruit(t * 15, 12)) + 0.5 * arrime });
    // le hublot : il grésille en panne, puis le courant revient
    const courant = t < DOCK ? (bruit(t * 16, 21) > 0.35 ? 0.35 : 0.06) : clamp(0.3 + 0.7 * inv(DOCK, IGN, t)) * (t < IGN && hash(Math.floor(t * 18), 7) > 0.7 ? 0.4 : 1);
    P.pose(c, 'hublot', { a: courant * (0.94 + 0.08 * Math.sin(t * 2.7)) + 0.25 * surge });

    grain(c, (x) => {
      halo(x, 196, 250, 46, '#2fe0ff', 0.2 * courant * (0.8 + 0.2 * Math.sin(t * 2.7)));
      const clign = Math.sin(t * 9) > 0 ? 1 : 0; halo(x, 247, 184, 15, t < IGN ? '#ff3a2a' : '#4dffa6', t < IGN ? 0.9 * clign : 0.5); // voyant de détresse
      // étincelles soufflées par la tuyère
      if (gaz > 0.05) for (let i = 0; i < 70; i++) { const s = 1.3 + 1.5 * hash(i, 31); const q = boucle(t * s + hash(i, 32), 1); if (feu < q / s && hash(i, 33) > gaz) continue; const o = (hash(i, 34) - 0.5) * 2; const X = TX + ecart + 6 + q * (90 + 150 * hash(i, 35)) * (0.35 + 0.75 * clamp(gaz)); pixel(x, X, TY + o * (14 + 66 * q) + 10 * q * q, rgba(['#fff4c8', '#ffb02e', '#ff6a1e'][i % 3], (1 - q) * Math.min(1, gaz + 0.2)), i % 5 ? 1 : 2); }
      halo(x, TX + 14 + ecart, TY, 46, '#ffd88a', 0.14 * gaz + 0.4 * choc);
      if (t > DOCK) gerbe(x, t - DOCK, { x: AX, y: AY, n: 36, rayon: [14, 62], couleurs: ['#ffd36a', '#ffffff', '#ff8a2a'], duree: 0.55, chute: 24, aplat: 1, graine: 5, depart: 20 });
      if (feu > 0) { gerbe(x, feu, { x: TX, y: TY, n: 90, rayon: [70, 260], angle: 0, ecart: 1.5, couleurs: ['#fff4c8', '#ffb02e', '#ff6a1e'], graine: 8, duree: 1.1, gros: 3 }); x.save(); x.translate(TX, TY); x.scale(0.42, 1); anneauSol(x, feu / 0.9, { x: 0, y: 0, r: 200, aplat: 1, couleur: '#ffb34a', a: 0.35 }); x.restore(); }
    });
    c.restore();

    c.restore();
    for (const r of ROCHES) if (r[2]) roche(r);
    flash(c, 0.02 * choc * cloche(clamp(feu / 0.1, 0, 0.5)), '#ffc98a');
  },
};
