// Atelier orbital — fais fondre 2 consommables pour forger 1 équipement aléatoire.
// Scène peinte : deux fioles quittent la caisse et fondent sur le plateau ; les deux bras tirent leurs faisceaux et la pièce d'armure monte du métal en fusion, chauffée à blanc, puis refroidit.
import decor from '../../../assets/anims/forge/decor.webp';
import calques from '../../../assets/anims/forge/calques.webp';
import cartes from '../../../assets/anims/forge/cartes.png';
import plan from '../../../assets/anims/forge/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('forge', { decor, calques, cartes, plan });
const OR = '#ffb048'; const FEU = '#ff7a1e'; const BLANC = '#fff2cc'; const CYAN = '#48e6ff';
const BAIN = [333, 307]; // le métal en fusion, au centre du plateau
const FIOLES = [{ nom: 'fiole1', c: [124, 360], v: [0.15, 0.95], haut: 90 }, { nom: 'fiole2', c: [150, 339], v: [0.4, 1.2], haut: 60 }];
const TIR = 1.55; const MONTE = [1.7, 2.95]; const FROID = [3.0, 4.1]; // allumage des faisceaux, montée de la pièce, refroidissement
const DEBUT = 5.2; const CYCLE = 6.4; // ensuite : les bras se relèvent, la pièce brille, puis une nouvelle passe de soudure
// bras : pivot, buse, point d'impact peint
const GAUCHE = { p: [156.5, 156.5], b: [270, 226], i: [285, 266] }; const DROITE = { p: [472, 196.5], b: [413.5, 245], i: [383.5, 291] };
// contour de la pièce selon la hauteur : où les faisceaux la touchent pendant qu'elle monte
const BORDS = [[310, 300, 372], [300, 287, 376], [285, 284, 386], [265, 285, 394], [245, 292, 392], [225, 309, 390], [212, 345, 392], [200, 362, 384]];
function bord(y) { for (let i = 1; i < BORDS.length; i++) if (y >= BORDS[i][0]) { const k = clamp((BORDS[i - 1][0] - y) / (BORDS[i - 1][0] - BORDS[i][0])); return [lerp(BORDS[i - 1][1], BORDS[i][1], k), lerp(BORDS[i - 1][2], BORDS[i][2], k)]; } return [BORDS[7][1], BORDS[7][2]]; }
const tourne = ([px, py], [x, y], a) => [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)];

// un faisceau vivant, au grain : cœur blanc, gaine de couleur, étincelles à l'impact
function faisceau(x, t, [bx, by], [ix, iy], coul, a, g) {
  if (a < 0.02) return; const n = Math.round(Math.hypot(ix - bx, iy - by) / 1.3); const nx = -(iy - by) / (n * 1.3); const ny = (ix - bx) / (n * 1.3);
  for (let j = 0; j <= n; j++) { const q = j / n; const d = (hash(j, Math.floor(t * 30) + g) - 0.5) * 2.4; const px = lerp(bx, ix, q); const py = lerp(by, iy, q); pixel(x, px + nx * d, py + ny * d, rgba(coul, a * 0.8), 2); pixel(x, px, py, rgba('#ffffff', a), 1); }
  halo(x, bx, by, 13, coul, 0.5 * a); halo(x, ix, iy, 30, coul, 0.5 * a); halo(x, ix, iy, 9, '#ffffff', 0.7 * a);
  for (let j = 0; j < 42; j++) { const vie = 0.28 + 0.4 * hash(j, g + 1); const k = boucle(t / vie + hash(j, g + 2), 1); const tour = Math.floor(t / vie + hash(j, g + 2)); const an = hash(j + tour * 7, g + 3) * TAU; const v = 26 + 62 * hash(j + tour * 3, g + 4); pixel(x, ix + Math.cos(an) * v * k, iy + Math.sin(an) * v * k * 0.9 + 46 * k * k, rgba(j % 4 ? coul : BLANC, a * (1 - k)), j % 3 ? 1 : 2); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 4.4,
  dessine(c, t) {
    const cyc = t > DEBUT ? boucle(t - DEBUT, CYCLE) : -1; const monte = ease.inOut(inv(MONTE[0], MONTE[1], t)); const ligne = lerp(313, 199, monte); const fini = t - MONTE[1]; const eclat = fini > 0 ? Math.exp(-fini * 3.2) : 0;
    // reprise de soudure dans la boucle : les bras s'écartent (0,2 à 1,9 s) puis reviennent
    const ecarte = cyc >= 0 ? ease.inOut(inv(0.2, 0.9, cyc)) * (1 - ease.inOut(inv(1.6, 2.3, cyc))) : 0;
    const tir = (t < DEBUT ? inv(TIR, TIR + 0.12, t) : cyc < 0.15 ? 1 - inv(0, 0.15, cyc) : inv(2.45, 2.6, cyc)) * (0.86 + 0.14 * hash(Math.floor(t * 24), 1));
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.1); const soude = cyc >= 2.45 ? cloche(inv(2.45, 5.6, cyc)) : 0;
    const chaleur = clamp(monte > 0 ? 1 - ease.inOut(inv(FROID[0], FROID[1], t)) : 0); const chute = [0, 1].map((i) => inv(FIOLES[i].v[1] - 0.02, FIOLES[i].v[1] + 0.25, t)); const bain = clamp(0.5 * chute[0] + 0.5 * chute[1]) * (1 - ease.in(inv(2.6, 3.9, t))); const plouf = FIOLES.map((f) => (t > f.v[1] ? Math.exp(-(t - f.v[1]) * 5) : 0));
    const [sx, sy] = secousse(t, 1.6 * (plouf[0] + plouf[1]) + 3.2 * eclat + 0.5 * tir * (t < MONTE[1] ? 1 : 0)); const cam = { zoom: 1.035 + 0.016 * ease.inOut(inv(3.2, 1, t)) + 0.006 * Math.sin(t * 0.29), dx: Math.sin(t * 0.22) * 3.2 + sx, dy: 1 + Math.cos(t * 0.18) * 1.6 + sy };
    const vacille = 0.92 + 0.16 * Math.sin(t * 7.3) * Math.sin(t * 3.1) + 0.12 * (hash(Math.floor(t * 11), 2) - 0.5); const feuSol = 0.42 + 0.34 * bain + 0.5 * tir + 0.25 * eclat; const cyanSol = 0.36 + 0.62 * tir;
    P.decor(c, t, { ...cam, vie: 0.9, periode: 13, coulee: 1, zones: { 1: feuSol, 2: [cyanSol + 0.35 * bain, cyanSol + 0.15 * bain, cyanSol], 3: vacille, 4: 0.95 + 0.22 * Math.sin(t * 5.1) * Math.sin(t * 2.3), 7: 0.95 + 0.25 * Math.sin(t * 2.7) + (hash(Math.floor(t * 8), 5) > 0.93 ? -0.4 : 0), 8: 1 + 0.3 * Math.sin(t * 1.9), 9: 0.95 + 0.3 * Math.sin(t * 1.3 + 1) }, frissons: { 3: 2.6, 4: 1.3 }, lumiere: 1 + 0.12 * eclat,
      ondes: fini > 0 && fini < 0.8 ? [[335, 262, 40 + 300 * ease.out(fini / 0.8), 10 * (1 - fini / 0.8)]] : [] });

    // — vaisseaux qui croisent derrière la verrière —
    c.save(); cadrer(c, cam, 0.92);
    P.pose(c, 'nef0', { dx: Math.sin(t * 0.17) * 14, dy: Math.sin(t * 0.17) * -4.5 + Math.sin(t * 0.7) }); P.pose(c, 'nef1', { dx: -Math.sin(t * 0.13 + 0.4) * 16 + 6, dy: Math.sin(t * 0.13 + 0.4) * 4 - 1.6 });
    c.restore();

    c.save(); cadrer(c, cam, 1);
    // — le bain de métal —
    if (bain > 0.01) {
      const rx = 12 + 50 * ease.out(bain); const ry = rx * 0.27;
      grain(c, (x) => { x.save(); x.translate(BAIN[0], BAIN[1]); x.scale(1, 0.27); const g = x.createRadialGradient(0, 0, 1, 0, 0, rx); const v = 0.85 + 0.15 * Math.sin(t * 6); g.addColorStop(0, rgba('#fff3c0', v)); g.addColorStop(0.45, rgba('#ffb030', v)); g.addColorStop(0.85, rgba('#c23c06', 0.95)); g.addColorStop(1, rgba('#4a0c02', 0)); x.fillStyle = g; x.globalAlpha = Math.min(1, bain * 1.6); x.beginPath(); x.arc(0, 0, rx, 0, TAU); x.fill(); x.restore();
        for (let i = 0; i < 40; i++) { const a = hash(i, 11) * TAU + t * (0.5 + hash(i, 12)); const r = Math.sqrt(hash(i, 13)) * 0.9; pixel(x, BAIN[0] + Math.cos(a) * rx * r, BAIN[1] + Math.sin(a) * ry * r, rgba(i % 3 ? '#ffd880' : '#8a2404', 0.7 * bain), i % 4 ? 1 : 2); } }, 'source-over');
      grain(c, (x) => { halo(x, BAIN[0], BAIN[1] - 6, 90, FEU, 0.45 * bain); for (let i = 0; i < 24; i++) { const q = boucle(t * (0.5 + 0.5 * hash(i, 21)) + hash(i, 22), 1); pixel(x, BAIN[0] + (hash(i, 23) - 0.5) * 1.7 * rx + Math.sin(t * 2 + i) * 3, BAIN[1] - q * 62, rgba(i % 3 ? OR : BLANC, bain * (1 - q)), i % 4 ? 1 : 2); } });
    }

    // — la pièce d'armure : elle monte du bain, chauffée à blanc, puis refroidit —
    const bas = 1 - monte; const oA = { dy: bas * 6, px: 335, py: 312 };
    if (monte > 0) {
      c.save(); if (monte < 1) { c.beginPath(); c.moveTo(250, 330); for (let i = 0; i <= 34; i++) c.lineTo(250 + i * 5, ligne + (hash(i, Math.floor(t * 14)) - 0.5) * 5); c.lineTo(420, 330); c.clip(); }
      P.pose(c, 'armure', { ...oA, reflet: [tir > 0.1 ? OR : CYAN, 0.1 * soude + 0.2 * eclat] }); const voile = Math.max(chaleur, 0.3 * soude * (0.75 + 0.25 * pulse)); if (voile > 0.01) P.pose(c, 'braise', { ...oA, a: voile });
      c.restore();
    }
    grain(c, (x) => {
      if (monte > 0 && monte < 1) { const [g, d] = bord(ligne); for (let i = 0; i < 46; i++) { const px = lerp(g, d, i / 45); pixel(x, px, ligne + (hash(i, Math.floor(t * 14)) - 0.5) * 5, rgba(i % 3 ? BLANC : OR, 0.9 * (1 - inv(0.82, 0.97, monte))), 2); } halo(x, 335, ligne, 56, OR, 0.42 * (1 - inv(0.85, 1, monte))); }
      if (monte > 0) halo(x, 335, 265, 105, FEU, 0.36 * chaleur + 0.22 * eclat + 0.1 * soude);
      halo(x, 331, 262, 30, OR, monte * (1 - chaleur) * (0.16 + 0.14 * pulse)); halo(x, 309, 289, 15, CYAN, monte * (1 - chaleur) * (0.3 + 0.2 * Math.sin(t * 3))); halo(x, 371, 212, 15, CYAN, monte * (1 - chaleur) * (0.3 + 0.2 * Math.sin(t * 3 + 1.4)));
    });

    // — les fioles : elles quittent la caisse, tournoient, fondent —
    FIOLES.forEach((f, i) => {
      const k = inv(f.v[0], f.v[1], t); if (k <= 0 || k >= 1) return; const q = ease.inOut(k) * 0.55 + k * k * 0.45; const x = lerp(f.c[0], BAIN[0], q); const y = lerp(f.c[1], BAIN[1] - 4, q) - f.haut * 4 * q * (1 - q) * 0.9;
      grain(c, (z) => { halo(z, x, y, 34, CYAN, 0.5); for (let j = 1; j < 22; j++) { const kj = clamp(k - j * 0.012); const qj = ease.inOut(kj) * 0.55 + kj * kj * 0.45; pixel(z, lerp(f.c[0], BAIN[0], qj) + (hash(j, i) - 0.5) * 18, lerp(f.c[1], BAIN[1] - 4, qj) - f.haut * 3.6 * qj * (1 - qj) + (hash(j, i + 4) - 0.5) * 18, rgba(CYAN, 0.8 * (1 - j / 22)), 2); } });
      P.pose(c, f.nom, { px: f.c[0], py: f.c[1], dx: x - f.c[0], dy: y - f.c[1], s: lerp(1, 0.72, q), ang: (i ? -1 : 1) * TAU * ease.in(k) * 0.9, reflet: [OR, 0.4 * ease.in(k)] });
    });
    grain(c, (x) => FIOLES.forEach((f, i) => { const d = t - f.v[1]; if (d > 0 && d < 1.3) { gerbe(x, d, { x: BAIN[0], y: BAIN[1] - 2, n: 60, rayon: [26, 105], duree: 0.8, chute: 70, couleurs: [CYAN, '#d8fbff', OR, FEU], graine: 30 + i }); halo(x, BAIN[0], BAIN[1] - 6, 70, i ? OR : CYAN, 0.55 * plouf[i]); } }));

    // — les bras : au repos ils pointent haut, puis visent et suivent la couture —
    const suivi = t < 3.6 ? ease.inOut(inv(1.15, 1.6, t)) : 1 - ecarte; const cible = t < MONTE[1] + 0.5 ? lerp(Math.max(ligne, 236), 266, ease.inOut(inv(MONTE[1], MONTE[1] + 0.5, t))) : 266; const [bg, bd] = bord(clamp(cible, 200, 308)); const vis = ease.inOut(inv(MONTE[1], MONTE[1] + 0.5, t));
    const fremit = (i) => Math.sin(t * 0.9 + i) * 0.006 + tir * (hash(Math.floor(t * 20), i + 8) - 0.5) * 0.005;
    const aG = lerp(-0.22 + Math.sin(t * 0.8) * 0.015, (cible - 266) * -0.0022 * (t < 3.6 ? -1 : 1) * 0.9, suivi) + fremit(1); const aD = lerp(0.24 + Math.sin(t * 0.7 + 1) * 0.015, (cible - 266) * -0.0024, suivi) + fremit(2);
    const nG = tourne(GAUCHE.p, GAUCHE.b, aG); const nD = tourne(DROITE.p, DROITE.b, aD); const iG = [lerp(bg, GAUCHE.i[0], vis), lerp(cible, GAUCHE.i[1], vis)]; const iD = [lerp(bd, DROITE.i[0], vis), lerp(cible + 4, DROITE.i[1], vis)];
    P.pose(c, 'brasD', { px: DROITE.p[0], py: DROITE.p[1], ang: aD, reflet: [CYAN, 0.1 + 0.16 * tir + 0.1 * eclat] }); P.pose(c, 'brasG', { px: GAUCHE.p[0], py: GAUCHE.p[1], ang: aG, reflet: [OR, 0.06 + 0.16 * tir + 0.14 * eclat + 0.14 * bain] });
    if (vis > 0.5 && ecarte < 0.05) { const a = tir * (vis - 0.5) * 2; P.pose(c, 'feuG', { a: a * (0.75 + 0.35 * hash(Math.floor(t * 18), 3)) }); P.pose(c, 'feuD', { a: a * (0.7 + 0.3 * hash(Math.floor(t * 18), 4)) }); }
    const arme = t < TIR ? inv(1.2, TIR, t) : cyc >= 1.9 && cyc < 2.45 ? inv(1.9, 2.45, cyc) : 0;
    grain(c, (x) => {
      faisceau(x, t, nG, iG, FEU, tir * (1 - 0.3 * vis), 50); faisceau(x, t, nD, iD, CYAN, tir * (1 - 0.35 * vis), 90); if (arme > 0) { halo(x, nG[0], nG[1], 26, OR, 0.7 * arme); halo(x, nD[0], nD[1], 24, CYAN, 0.7 * arme); }
      if (fini > 0 && fini < 1.5) gerbe(x, fini, { x: 335, y: 258, n: 120, rayon: [70, 240], duree: 1.3, chute: 60, depart: 30, couleurs: [BLANC, OR, CYAN, FEU], graine: 60 });
    });
    if (monte >= 1) { const sc = cyc >= 0 ? cyc : t - 3.6; grain(c, (x) => { scintille(x, 373, 209, 10, cloche(inv(0.3, 0.75, sc)), '#dffcff'); scintille(x, 308, 288, 9, cloche(inv(0.6, 1.05, sc)), '#dffcff'); scintille(x, 338, 244, 10, cloche(inv(0.95, 1.45, sc)), '#fff0c0'); }); }
    c.restore();

    // — premier plan : la caisse de minerais (fioles parties) et l'établi —
    c.save(); cadrer(c, cam, 1.22); P.pose(c, 'caisse', { reflet: [OR, 0.1 * tir + 0.12 * eclat + 0.08 * bain] }); FIOLES.slice().reverse().forEach((f) => { if (t <= f.v[0]) P.pose(c, f.nom, { dy: -1.5 * cloche(inv(f.v[0] - 0.15, f.v[0], t)) }); });
    P.pose(c, 'etabli', { reflet: [CYAN, 0.05 + 0.08 * tir] });
    grain(c, (x) => { halo(x, 42, 332, 34, CYAN, 0.2 + 0.1 * Math.sin(t * 1.5)); halo(x, 76, 352, 28, '#c05bff', 0.2 + 0.1 * Math.sin(t * 1.8 + 1)); halo(x, 90, 425, 26, OR, 0.22 + 0.08 * Math.sin(t * 2.2)); halo(x, 561, 436, 18, CYAN, 0.35 + 0.2 * Math.sin(t * 2.6)); poussiere(x, t, { x: 320, y: 260, l: 600, h: 400, n: 34, couleurs: [OR, '#7ac8e8'], vy: -7, a: 0.4 }); });
    c.restore();
    flash(c, 0.12 * eclat, '#ffd08a');
  },
};
