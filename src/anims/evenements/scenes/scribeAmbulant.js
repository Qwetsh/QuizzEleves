// Archiviste itinérant — le chariot du robot scribe se pose, ses tablettes s'envolent, et un parchemin s'élève de sa paume et rayonne.
// Scène peinte : chariot, tête, main, tablettes, rouleau et parchemin sont découpés ; phares, lanterne et yeux sont des calques de lumière.
import decor from '../../../assets/anims/scribeAmbulant/decor.webp';
import calques from '../../../assets/anims/scribeAmbulant/calques.webp';
import cartes from '../../../assets/anims/scribeAmbulant/cartes.png';
import plan from '../../../assets/anims/scribeAmbulant/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere, fumee } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('scribeAmbulant', { decor, calques, cartes, plan });
const POSE = 0.9; const EVEIL = 1.0;                       // le chariot touche le sol, le scribe ouvre les yeux
const TEND = 1.55; const FINI = 2.45; const CYCLE = 5;     // la main tend le parchemin, il est en place ; puis un reflet toutes les 5 s
const SOL = [296, 468]; const PAUME = [418, 212]; const OFFRE = [524, 158];
const OR = '#ffd27a'; const CYAN = '#5fe0ff';
// ce qui s'envole de la cabine : calque, retard, amplitude, rythme, phase
const VOLANTS = [['tab2', 0.12, 4, 0.62, 0], ['tab1', 0, 5, 0.75, 1.4], ['livre', 0.08, 6, 0.95, 3.1], ['petit', 0.26, 5, 0.66, 4.4], ['tab3', 0.16, 4, 0.58, 2.2]];

export default {
  peinte: true, charger: P.charger, lueur: 0.32, pose: 3.3,
  dessine(c, t) {
    const desc = ease.outCube(inv(0, POSE, t)); const o = t - POSE; const choc = o > 0 ? Math.exp(-o * 5) : 0;
    const f = t - FINI; const eclat = f > 0 ? Math.exp(-f * 2.6) : 0; const u = f < 1.6 ? -1 : boucle(f - 1.6, CYCLE); const rappel = u < 0 ? 0 : cloche(inv(0.3, 1.5, u));
    const [sx, sy] = secousse(t, 4 * choc);
    const cam = { zoom: 1.04 + 0.03 * (1 - ease.inOut(inv(0, 1.6, t))) + 0.008 * Math.sin(t * 0.28) + 0.01 * eclat, dx: Math.sin(t * 0.18) * 4 + sx, dy: Math.cos(t * 0.22) * 3 + sy };
    P.decor(c, t, { ...cam, vie: 1, lumiere: 1 + 0.1 * eclat, frissons: { 1: 1.3, 2: 1.3, 3: 1.6 },
      zones: { 1: 1 + 0.16 * Math.sin(t * 0.6), 2: 1 + 0.16 * Math.sin(t * 0.7 + 2), 3: 1 + 0.25 * Math.sin(t * 1.3), 4: 1.1 + 0.4 * Math.sin(t * 5), 5: 1 + 0.4 * Math.sin(t * 1.8) }, ondes: o > 0 && o < 0.8 ? [[...SOL, 30 + 330 * ease.out(o / 0.8), 9 * (1 - o / 0.8)]] : [] });
    c.save(); cadrer(c, cam, 1.04);

    // le chariot descend sur ses réacteurs, touche le sol et s'écrase un peu sur ses pattes
    const haut = -330 * (1 - desc); const tasse = o > 0 ? 0.035 * Math.exp(-o * 4.5) * Math.cos(o * 13) : 0;
    const corps = { px: SOL[0], py: SOL[1], dy: haut, sy: 1 - tasse, sx: 1 + tasse * 0.5, ang: -0.03 * (1 - desc) }; const jet = clamp((1 - inv(POSE, POSE + 0.5, t)));
    grain(c, (x) => {
      if (jet > 0.01) for (const [px, py] of [[232, 448], [300, 440], [372, 444]]) { halo(x, px, py + haut, 44, '#2fc8ff', 0.75 * jet); for (let i = 0; i < 16; i++) { const k = boucle(t * 3 + hash(i, px), 1); pixel(x, px + (hash(i, 3) - 0.5) * 18 * (1 + k), py + haut + 60 * k, rgba(i % 2 ? CYAN : '#effcff', jet * (1 - k)), i % 3 ? 2 : 1); } }
    });
    if (o > -0.15 && o < 2) grain(c, (x) => { const k = clamp((o + 0.15) * 3) * (1 - inv(0.6, 2, o)); fumee(x, t, { x: 190, y: 474, n: 12, l: 90, h: 34, r: [6, 20], couleur: '#4a5a86', a: 0.5 * k, vent: -60, vitesse: 0.9 }); fumee(x, t, { x: 410, y: 474, n: 12, l: 90, h: 34, r: [6, 20], couleur: '#4a5a86', a: 0.5 * k, vent: 60, vitesse: 0.9, graine: 9 }); }, 'source-over');
    const eveil = clamp(inv(EVEIL, EVEIL + 0.12, t) - cloche(inv(EVEIL + 0.16, EVEIL + 0.3, t))); const dore = ['#ffd68a', 0.1 * inv(TEND, FINI, t) + 0.16 * eclat + 0.06 * rappel];
    P.pose(c, 'chariot', { ...corps, reflet: dore });
    const phare = 0.85 + 0.12 * Math.sin(t * 2.1) + 0.5 * jet; P.pose(c, 'feux', { ...corps, a: phare });
    const flam = 0.72 + 0.16 * bruit(t * 7, 3) + 0.08 * Math.sin(t * 2.3); P.pose(c, 'lampe', { ...corps, a: 1.05 * flam });
    const bal = Math.sin(t * 1.5) * 0.045 + 0.3 * choc * Math.sin(o * 11); P.pose(c, 'chaine', { px: 111, py: 131, dy: haut, ang: bal });
    P.pose(c, 'pendule', { px: 452, py: 72, dy: haut, ang: -Math.sin(t * 1.25 + 1) * 0.05 - 0.22 * choc * Math.sin(o * 9), reflet: ['#7fdcff', 0.1 + 0.08 * Math.sin(t * 2)] });

    // le scribe : la tête suit le parchemin, la main le présente
    const donne = ease.inOut(inv(TEND - 0.35, TEND + 0.15, t)); const tete = { px: 282, py: 220, dy: haut + 0.8 * Math.sin(t * 1.3), ang: 0.012 * Math.sin(t * 0.9) + 0.035 * donne * (1 - 0.5 * inv(FINI + 1, FINI + 2, t)) - 0.03 * (1 - donne) };
    P.pose(c, 'tete', { ...tete, reflet: dore }); const cligne = boucle(t + 1.1, 3.9) < 0.13 ? 0.12 : 1;
    P.pose(c, 'yeux', { ...tete, py: 193, dy: tete.dy, dx: 1.2 * donne - 0.9 * Math.sin(tete.ang) * 27, sy: cligne, a: eveil * (0.95 + 0.08 * Math.sin(t * 3)) });
    P.pose(c, 'main', { px: 385, py: 236, dy: haut, ang: 0.32 * (1 - donne) + 0.035 * Math.sin(t * 1.4) - 0.16 * cloche(inv(TEND, TEND + 0.5, t)), reflet: dore });

    // le long rouleau se déploie depuis la table, son écriture frémit
    const long = ease.inOut(inv(1.15, 1.95, t));
    if (long > 0) { const y0 = lerp(330, 140, long); c.save(); c.beginPath(); c.rect(300, y0, 200, 220); c.clip(); P.pose(c, 'rouleau', { px: 372, py: 316, ang: 0.018 * Math.sin(t * 0.8), sx: 1 + 0.015 * Math.sin(t * 1.1), reflet: [CYAN, 0.03 + 0.03 * Math.sin(t * 1.9) + 0.1 * cloche(long)] }); c.restore(); if (long < 1) grain(c, (x) => gerbe(x, 0.25, { x: lerp(370, 430, long), y: y0, n: 16, rayon: [4, 30], couleurs: [CYAN, '#ffffff'], duree: 0.5, graine: Math.floor(t * 20) })); }

    // tablettes, pages et livre jaillissent de la cabine puis flottent
    for (const [nom, ret, amp, r, ph] of VOLANTS) {
      const k = ease.outCube(inv(EVEIL + ret, EVEIL + ret + 0.85, t)); if (k <= 0) continue; const [ax, ay] = P.centre(nom); const arc = Math.sin(k * Math.PI);
      P.pose(c, nom, { x: lerp(290, ax, k) + amp * 0.7 * k * Math.sin(t * r + ph), y: lerp(170, ay, k) - 46 * arc + amp * k * Math.cos(t * r * 1.15 + ph), s: lerp(0.2, 1, k), ang: (ax < 290 ? 1 : -1) * 2.6 * (1 - k) + 0.05 * Math.sin(t * r * 0.8 + ph), a: clamp(k * 5), reflet: [nom === 'livre' ? OR : CYAN, 0.03 + 0.03 * Math.sin(t * 2.1 + ph) + 0.2 * (1 - k)] });
    }

    // le parchemin : il naît dans la paume, s'élève en tournoyant jusqu'à sa place, agrandi et baigné d'or
    const k = ease.inOut(inv(TEND + 0.1, FINI, t)); const nait = ease.outBack(inv(TEND - 0.15, TEND + 0.15, t)); const calme = clamp(f);
    if (nait > 0) {
      const px = lerp(PAUME[0], OFFRE[0], k) + 30 * Math.sin(k * Math.PI) + 3 * calme * Math.sin(t * 0.8); const py = lerp(PAUME[1], OFFRE[1], k) + 5 * calme * Math.sin(t * 1.2); const s = nait * lerp(0.26, 1.3, k) * (1 + 0.012 * Math.sin(t * 1.9) + 0.04 * rappel + 0.05 * eclat); const ang = -2.6 * (1 - k) + 0.04 * calme * Math.sin(t * 0.9); const gloire = k * (0.5 + 0.1 * Math.sin(t * 1.6)) + 0.6 * eclat + 0.35 * rappel;
      const feuille = { x: px, y: py, s, ang, sx: 1 - 0.55 * Math.abs(Math.sin(k * Math.PI * 2)) };
      grain(c, (x) => { halo(x, px, py, 92 * s, '#ff9a2e', 0.3 * gloire); rais(x, t, { x: px, y: py, L: 180, n: 14, ouverture: TAU, ang: t * 0.12, couleur: '#ffbe58', coeur: '#fff1c4', a: 0.85 * gloire, base: 26, large: 0.07, graine: 5 }); });
      P.pose(c, 'parch', { ...feuille, reflet: ['#ffd99a', 0.08 * k + 0.14 * eclat + 0.08 * rappel] });
      // un reflet traverse la feuille : la même image, plus claire, à travers une fente oblique
      const b = f > 0 && f < 1 ? f : u >= 0.3 && u < 1.5 ? (u - 0.3) / 1.2 : -1;
      if (b >= 0) for (const l of [20, 11]) { const m = lerp(-95, 95, b); c.save(); c.beginPath(); c.moveTo(px - 90, py + m + 40 - l); c.lineTo(px + 90, py + m - 40 - l); c.lineTo(px + 90, py + m - 40 + l); c.lineTo(px - 90, py + m + 40 + l); c.clip(); P.pose(c, 'parch', { ...feuille, a: 0.4, reflet: ['#fff3cf', 0.4] }); c.restore(); }
      grain(c, (x) => {
        for (let i = 0; i < 7; i++) { const w = boucle(t * 0.45 + i / 7, 1); const an = i * 2.4 + 0.6; scintille(x, px + Math.cos(an) * 36 * s, py + Math.sin(an) * 50 * s, (4 + 5 * hash(i, 2)) * Math.sin(w * Math.PI), 0.9 * k * Math.sin(w * Math.PI), '#fff2c8', 0); }
        poussiere(x, t, { x: px, y: py, l: 100, h: 130, n: 30, couleurs: [OR, '#fff4d4', '#ffb24a'], vy: -16, a: 0.9 * k, graine: 12 });
        // poudre d'or entre la paume et la feuille
        const fil = (1 - 0.6 * inv(FINI, FINI + 0.8, t)) * clamp(k * 3); for (let i = 0; i < 30; i++) { const q = boucle(t * 0.5 + hash(i, 61), 1); pixel(x, lerp(PAUME[0], px, q) + Math.sin(q * 9 + t * 3 + i) * 4, lerp(PAUME[1], py + 40, q) + 10 * Math.sin(q * Math.PI) + (hash(i, 62) - 0.5) * 12, rgba(i % 3 ? OR : '#ffffff', 0.9 * fil * Math.sin(q * Math.PI)), i % 5 ? 1 : 2); }
        if (f > 0) { gerbe(x, f, { x: px, y: py, n: 100, rayon: [50, 170], couleurs: ['#fff6da', OR, '#ff9f3a'], duree: 1.3, graine: 17, depart: 34 }); anneauSol(x, f / 0.9, { x: px, y: py, r: 160, aplat: 1, couleur: OR, a: 0.65 }); }
        if (u >= 0) anneauSol(x, (u - 0.9) / 1, { x: px, y: py, r: 105, aplat: 1, couleur: OR, a: 0.4 });
      });
    }

    grain(c, (x) => {
      const ly = 160 + haut; halo(x, 211, ly, 62, '#ff9a34', 0.34 * flam); poussiere(x, t, { x: 230, y: 190 + haut, l: 130, h: 110, n: 16, couleurs: ['#ffcf7a', '#ffe9b8'], vy: -7, a: 0.55, graine: 3 });
      for (const [px, py, r] of [[182, 387, 26], [294, 418, 22], [465, 391, 18]]) halo(x, px, py + haut, r, CYAN, 0.3 * phare);
      poussiere(x, t, { x: 320, y: 300, l: 640, h: 330, n: 44, couleurs: ['#8fd8ff', '#c9a2ff', '#ffffff'], vy: -5, vx: 4, a: 0.55, graine: 21 });
      if (o > 0) { gerbe(x, o, { x: SOL[0] - 60, y: SOL[1], n: 60, rayon: [60, 200], aplat: 0.16, couleurs: ['#8fb4e0', CYAN, '#54648e'], duree: 0.9, graine: 5 }); gerbe(x, o, { x: SOL[0] + 130, y: SOL[1] - 14, n: 50, rayon: [40, 150], aplat: 0.16, couleurs: ['#8fb4e0', CYAN, '#54648e'], duree: 0.9, graine: 6 }); anneauSol(x, o / 0.8, { x: SOL[0], y: SOL[1] - 6, r: 270, aplat: 0.13, couleur: CYAN, a: 0.7 }); }
    });
    c.restore();
    flash(c, 0.08 * eclat * inv(0, 0.05, f), '#ffe3a6');
  },
};
