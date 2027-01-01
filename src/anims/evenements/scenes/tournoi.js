// Tournoi photonique — trois feux rouges, un vert, et les quatre bolides foncent sur la piste ; la capsule d'or se lève entre ses lauriers.
// Scène peinte : la piste défile sous les bolides découpés, leurs traînées s'allument au départ, les éclairs violets crépitent, l'arbitre vole.
import decor from '../../../assets/anims/tournoi/decor.webp';
import calques from '../../../assets/anims/tournoi/calques.webp';
import cartes from '../../../assets/anims/tournoi/cartes.png';
import plan from '../../../assets/anims/tournoi/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere, anneauSol } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, cloche, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('tournoi', { decor, calques, cartes, plan });
const FEUX = [0.25, 0.6, 0.95]; const GO = 1.3; const TROPHEE = 1.7; // compte à rebours, départ, trophée
const BOUCLE = 4.2; const PER = 4.6; // ensuite, le trophée s'embrase et un bolide attaque toutes les 4,6 s
const u = (x, y) => [x / 2.25, y / 2.25];
const BOLIDES = [
  { nom: 'vert', buse: u(178, 608), nez: u(322, 600), cap: [0.99, -0.04], recul: 24, L: 46, e: 6, f: 1.1, coul: '#2cf0b0', clair: '#dcfff2' },
  { nom: 'jaune', buse: u(1121, 529), nez: u(972, 545), cap: [-0.99, 0.1], recul: 24, L: 50, e: 7, f: 0.93, coul: '#ffb02a', clair: '#fff2c8' },
  { nom: 'bleu', buse: u(146, 826), nez: u(497, 934), cap: [0.955, 0.295], recul: 46, L: 78, e: 15, f: 0.8, coul: '#2aa8ff', clair: '#dcf6ff' },
  { nom: 'violet', buse: u(1260, 822), nez: u(957, 922), cap: [-0.95, 0.31], recul: 46, L: 78, e: 14, f: 0.7, coul: '#b04aff', clair: '#ffe0ff' },
];
const CENTRE = u(719, 576); const CAPS = P.centre('capsule');
const PANNEAUX = [u(228, 970), u(420, 1030), u(1293, 960)]; // les feux de départ sont les dalles lumineuses du bord de piste
const TORCHES = [u(62, 130), u(283, 245), u(1016, 122), u(1323, 72)];
// un point de la piste : ro = rayon de l'anneau (px de la peinture), phi = angle
const surPiste = (ro, phi) => u(719 + ro * Math.cos(phi), 668 + (ro - 295) * 0.16 + (92 + (ro - 295) * 0.36) * Math.sin(phi));

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 3.4,
  dessine(c, t) {
    const s = t - GO; const parti = ease.out(clamp(s / 0.5)); const choc = s > 0 ? Math.exp(-s * 2.6) : 0;
    const n = t < BOUCLE ? -1 : Math.floor((t - BOUCLE) / PER); const loc = n < 0 ? -1 : t - BOUCLE - n * PER; const fete = n < 0 ? 0 : loc < 0.18 ? loc / 0.18 : Math.exp(-(loc - 0.18) * 1.7);
    const feu = FEUX.filter((f) => t >= f).length; const coup = s > 0 ? 0 : FEUX.reduce((m, f) => Math.max(m, t >= f ? Math.exp(-(t - f) * 5) : 0), 0);
    const [qx, qy] = secousse(t, 4 * choc ** 2 + 0.5 * parti); const cam = { zoom: 1.045 + 0.045 * (1 - ease.inOut(inv(0, GO, t))) + 0.03 * choc + 0.008 * Math.sin(t * 0.37), dx: Math.sin(t * 0.26) * 5 + qx, dy: Math.cos(t * 0.2) * 3 + qy };
    const tro = clamp((t - TROPHEE) / 0.8); const leve = ease.outBack(tro); const moteur = (i) => 0.1 + 0.92 * parti + 0.09 * bruit(t * 11, i) + 0.35 * choc;
    const dalles = s < 0 ? (feu ? [1.1 + 1.2 * coup, 0.12, 0.14] : 0.25) : s < 0.9 ? [lerp(0.3, 1, inv(0.4, 0.9, s)), 1.1 + 0.9 * choc, lerp(0.4, 1, inv(0.4, 0.9, s))] : 1 + 0.15 * Math.sin(t * 5);
    P.decor(c, t, { ...cam, vie: 1, coulee: parti, periode: 0.5, tourbillon: { x: 255.5, y: 66.7, r: 38, angle: 0.26, aspire: 0.03, aplat: 0.56, incl: -0.56 },
      zones: { 1: moteur(1), 2: moteur(2), 3: moteur(3), 4: moteur(4), 5: 0.38 + 0.6 * ease.out(tro) + 0.5 * cloche(tro) + 0.04 * Math.sin(t * 3) + 0.35 * fete, 6: dalles, 7: 0.9 + 0.12 * Math.sin(t * 2.3) + 0.3 * choc + 0.25 * fete, 8: 1 + 0.16 * bruit(t * 7, 6), 9: 1 + 0.14 * bruit(t * 5, 8) + 0.25 * choc, 10: 0.55 + 0.45 * parti + 0.18 * Math.sin(t * 4.4) + 0.3 * fete },
      frissons: { 1: parti, 2: parti, 3: parti, 5: 0.6, 7: 1 + 1.4 * Math.max(choc, fete), 8: 1.6, 9: 0.7 }, ondes: s > 0 && s < 0.9 ? [[CENTRE[0], CENTRE[1] + 30, 30 + 360 * s, 7 * (1 - s / 0.9)]] : [] });

    c.save(); cadrer(c, cam);
    grain(c, (g) => {
      // torches, appareils photo de la foule
      TORCHES.forEach(([x, y], k) => { halo(g, x, y - 4, 26, '#ffa030', 0.3 + 0.08 * bruit(t * 8, k)); for (let i = 0; i < 12; i++) { const v = boucle(t * (1 + 0.6 * hash(i, k)) + hash(i, k + 5), 1); pixel(g, x + (hash(i, k + 9) - 0.5) * 9 * (1 - v) + Math.sin(t * 5 + i + k) * 2 * v, y - 26 * v, rgba(i % 3 ? '#ffb43a' : '#fff0c0', 1 - v), i % 3 ? 1 : 2); } });
      for (let i = 0; i < 22; i++) { const per = 1.3 + 2.4 * hash(i, 61); const q = boucle(t + per * hash(i, 62), per); if (q > 0.16) continue; const z = i % 3; const x = z === 0 ? 450 + 185 * hash(i, 63) : z === 1 ? 5 + 36 * hash(i, 64) : 92 + 145 * hash(i, 65); const y = z === 2 ? 208 + 10 * hash(i, 66) : 156 + 30 * hash(i, 67); scintille(g, x, y, 7, (1 - q / 0.16) * (0.5 + 0.5 * parti), '#eaf6ff'); }
      // la piste file : traits de lumière au ras du sol, de part et d'autre
      if (parti > 0) for (let i = 0; i < 74; i++) {
        const v = boucle(t * (0.8 + 0.7 * hash(i, 71)) + hash(i, 72), 1); const gauche = i % 2; const avant = i % 5 < 4; const ro = 345 + 330 * hash(i, 73); const q = avant ? lerp(0.42, 0.04, v) : lerp(1.66, 1.94, v); const phi = Math.PI * (gauche ? 1 - q : q); const a = parti * Math.sin(v * Math.PI) * 0.85;
        for (let j = 0; j < 5; j++) { const d = j * 0.014 * (avant ? 1 : -1) * (gauche ? -1 : 1); const [x, y] = surPiste(ro, phi + d); pixel(g, x, y, rgba(gauche ? (i % 3 ? '#3ab4ff' : '#c8f4ff') : (i % 3 ? '#b85aff' : '#ffc86a'), a * (1 - j / 5)), 1); }
      }
      // les feux de départ : trois rouges, puis le vert
      const vf = s < 0 ? 0 : 1 - inv(0.5, 1, s); PANNEAUX.forEach(([x, y], k) => { if (s < 0 && feu > k) halo(g, x, y, 34 + 22 * coup, '#ff2a3a', 0.42 + 0.3 * coup); if (vf > 0) halo(g, x, y, 62, '#4aff8a', 0.55 * vf); });
      halo(g, 319.5, 303, 26, s < 0 ? '#ff3a4a' : '#4aff9a', s < 0 ? (feu ? 0.3 + 0.5 * coup : 0) : 0.6 * vf);
      if (s > 0) anneauSol(g, s / 0.95, { x: 319.5, y: 303, r: 330, aplat: 0.37, couleur: '#8affc0', ep: 1.6 });
      // le socle du trophée
      halo(g, CENTRE[0], CENTRE[1] - 6, 74, '#ffb84a', 0.12 + 0.16 * tro + 0.2 * fete); if (t > TROPHEE) gerbe(g, t - TROPHEE, { x: CENTRE[0], y: CENTRE[1] - 4, n: 70, rayon: [30, 150], couleurs: ['#fff0b8', '#ffc23a', '#7ad8ff', '#ff8aff'], angle: -Math.PI / 2, ecart: 1.7, duree: 1.2, chute: 46, graine: 5 });
      for (let i = 0; i < 46; i++) { const v = boucle(t * (0.35 + 0.35 * hash(i, 81)) + hash(i, 82), 1); const k = (hash(i, 83) - 0.5) * 2; pixel(g, CENTRE[0] + k * (46 + 22 * v), CENTRE[1] - 4 - 150 * v, rgba(['#fff0b8', '#7ad8ff', '#ff9aff'][i % 3], (0.25 + 0.7 * tro) * Math.sin(v * Math.PI)), i % 4 ? 1 : 2); }
    });

    // les lauriers s'ouvrent, la capsule monte et flotte
    if (tro > 0) {
      const a = clamp(tro * 3); const o = (1 - leve) * 1.1; const bal = 0.035 * Math.sin(t * 1.5) + 0.05 * fete; const or = ['#ffc23a', 0.05 + 0.25 * fete + 0.35 * cloche(tro)];
      P.pose(c, 'laurierG', { px: 290, py: 238, dx: 16 * (1 - leve), dy: 18 * (1 - leve) + Math.sin(t * 1.5) * 2, ang: o - bal, s: lerp(0.5, 1, leve), a, reflet: or }); P.pose(c, 'laurierD', { px: 349, py: 238, dx: -16 * (1 - leve), dy: 18 * (1 - leve) + Math.sin(t * 1.5) * 2, ang: -o + bal, s: lerp(0.5, 1, leve), a, reflet: or });
      const y = lerp(CENTRE[1] - 14, CAPS[1], leve) + Math.sin(t * 1.7) * 4 * tro - 5 * fete; const ang = 0.12 * Math.sin(t * 0.95) + (1 - leve) * 2.4; const pt = (dx, dy) => [CAPS[0] + dx * Math.cos(ang) - dy * Math.sin(ang), y + dx * Math.sin(ang) + dy * Math.cos(ang)];
      grain(c, (g) => halo(g, CAPS[0], y, 62, '#3a9aff', 0.26 * a + 0.25 * fete));
      P.pose(c, 'capsule', { y, ang, s: lerp(0.35, 1, leve) * (1 + 0.05 * fete), a, reflet: ['#ffc86a', 0.04 + 0.2 * fete + 0.5 * cloche(tro)] });
      grain(c, (g) => { halo(g, ...pt(-2, 4), 24, '#c05aff', (0.24 + 0.14 * Math.sin(t * 3.2) + 0.5 * fete) * a); for (let i = 0; i < 5; i++) { const e = Math.max(0, Math.sin(t * 1.9 + i * 1.7)) ** 9 * a; if (e > 0.05) { const [x, yy] = [[-62, -54], [62, -38], [18, -48], [-70, -4], [66, 20]][i]; scintille(g, CAPS[0] + x, CAPS[1] + yy, 12 * e, e, '#fff2c0'); } } if (n >= 0) gerbe(g, loc, { x: CAPS[0], y, n: 56, rayon: [40, 130], couleurs: ['#fff0b8', '#ffc23a', '#ff8aff', '#7ad8ff'], duree: 1.2, chute: 52, graine: 90 + n }); });
    }

    // l'arbitre volant : il hoche la tête à chaque feu, puis suit la course
    const ax = Math.sin(t * 0.8) * 9 * parti; const ay = Math.sin(t * 1.9) * 3 + 6 * coup - 12 * cloche(clamp(s / 0.8)); const [dx0, dy0] = P.centre('drone');
    P.pose(c, 'drone', { dx: ax, dy: ay, ang: 0.08 * Math.sin(t * 0.8 + 1.2) + 0.1 * coup });
    grain(c, (g) => { halo(g, dx0 + ax - 17, dy0 + ay - 1, 15, '#2cffb0', 0.5 + 0.2 * Math.sin(t * 5)); for (let i = 0; i < 12; i++) { const v = boucle(t * 2.4 + hash(i, 91), 1); pixel(g, dx0 + ax - 13 + (hash(i, 92) - 0.5) * 5 - 5 * v, dy0 + ay + 26 + 20 * v, rgba(i % 3 ? '#3ad8ff' : '#e0ffff', 1 - v), i % 3 ? 1 : 2); } for (let i = 0; i < 9; i++) { const b = t * 2.2 + (i * TAU) / 9; pixel(g, dx0 + ax + 3 + Math.cos(b) * 22, dy0 + ay - 29 + Math.sin(b) * 5, rgba('#4affb8', 0.85), i % 3 ? 1 : 2); } });

    // les bolides
    BOLIDES.forEach((b, i) => {
      const k = clamp((s - i * 0.04) / 0.75); const course = clamp((s - 1) / 2); const attaque = n >= 0 && n % 4 === (i * 3 + 2) % 4 ? 15 * cloche(inv(0.3, 2.6, loc)) : 0;
      const av = -b.recul * (1 - ease.outBack(k)) * 1 + course * (6 * Math.sin(t * b.f + i * 2) + attaque) * (b.L / 78); const tr = s < 0 ? (0.25 + 0.5 * (feu / 3)) * Math.sin(t * 52 + i) * 0.7 : 0.5 * bruit(t * 16, i);
      const dx = b.cap[0] * av; const dy = b.cap[1] * av + tr + Math.sin(t * 2.4 + i * 1.6) * 1.2; const gaz = s < 0 ? 0.14 + 0.2 * coup : 0.75 + 0.9 * choc + 0.03 * attaque + 0.1 * bruit(t * 13, i + 3); const [bx, by] = [b.buse[0] + dx, b.buse[1] + dy]; const [nx, ny] = [b.nez[0] + dx, b.nez[1] + dy];
      // l'ombre au sol, le souffle du réacteur
      grain(c, (g) => { const mx = (b.buse[0] + b.nez[0]) / 2 + dx; g.fillStyle = 'rgba(2,3,12,0.42)'; g.beginPath(); g.ellipse(mx, Math.max(b.buse[1], b.nez[1]) + b.cap[1] * av + b.e * 0.1, Math.abs(b.nez[0] - b.buse[0]) * 0.46, b.e * 0.5, Math.atan2(b.cap[1], b.cap[0]) * (b.cap[0] < 0 ? -1 : 1) * (b.cap[0] < 0 ? -1 : 1) + (b.cap[0] < 0 ? Math.PI : 0), 0, TAU); g.fill(); }, 'source-over');
      const souffle = (g, m, serre) => { for (let j = 0; j < m; j++) { const v = boucle(t * (3.2 + 1.6 * hash(j, i + 20)) + hash(j, i + 30), 1); const l = v * b.L * Math.min(1.5, gaz) * (0.6 + 0.5 * hash(j, i + 40)); const e = (hash(j, i + 50) - 0.5) * 2 * b.e * (serre + 0.8 * v); for (let q = 0; q < 3; q++) pixel(g, bx - b.cap[0] * (l + q * 2.2) - b.cap[1] * e, by - b.cap[1] * (l + q * 2.2) + b.cap[0] * e, rgba(v < 0.3 ? b.clair : b.coul, (1 - v) * Math.min(1, gaz * 1.3) * (1 - q * 0.28)), q || j % 4 ? 1 : 2); } };
      grain(c, (g) => { halo(g, bx - b.cap[0] * 4, by - b.cap[1] * 4, b.e * 3, b.coul, Math.min(0.75, 0.55 * gaz)); souffle(g, b.L > 60 ? 70 : 34, 0.35); });
      P.pose(c, b.nom, { dx, dy, ang: 0.018 * Math.sin(t * 1.7 + i * 2) - 0.05 * Math.sign(b.cap[0]) * choc, reflet: [b.coul, 0.03 + 0.12 * choc] });
      grain(c, (g) => {
        halo(g, bx, by, b.e * 1.1, b.clair, Math.min(0.7, 0.55 * gaz)); halo(g, nx, ny, b.e * 1.5, b.coul, 0.5 * parti);
        // étincelles au nez, rabattues par la vitesse
        for (let j = 0; j < (b.L > 60 ? 20 : 7); j++) { const v = boucle(t * (2.6 + hash(j, i + 70)) + hash(j, i + 80), 1); const e = (j % 2 ? 1 : -1) * (2 + b.e * 1.5 * v * (0.3 + hash(j, i + 90))); pixel(g, nx - b.cap[0] * v * 62 * (b.L / 78) - b.cap[1] * e, ny - b.cap[1] * v * 62 * (b.L / 78) + b.cap[0] * e, rgba(j % 3 ? b.coul : b.clair, parti * (1 - v)), j % 3 ? 1 : 2); }
      });
      // les éclairs peints crépitent autour du violet
      if (b.nom === 'violet' && s > 0) for (let j = 0; j < 4; j++) { const h = hash(Math.floor(t * 12 + j * 0.37), j + 3); P.pose(c, `foudre${j}`, { dx, dy, a: parti * (h > 0.35 ? 0.55 + 0.45 * h : 0.12) }); }
    });

    grain(c, (g) => { if (tro > 0) poussiere(g, t, { x: 320, y: 220, l: 560, h: 340, n: 46, couleurs: ['#ffd36a', '#ff7ad8', '#6ae8ff', '#fff6dc'], vy: 22, a: 0.75 * tro, graine: 33 }); });
    c.restore();
    flash(c, 0.13 * (s > 0 ? Math.exp(-s * 7) : 0), '#b8ffd8');
  },
};
