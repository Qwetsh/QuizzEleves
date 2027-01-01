// Saut hyperspatial — le vaisseau charge ses moteurs, plonge au cœur du tunnel et ressort au-dessus de la prochaine jonction.
// Scène peinte : le tunnel de l'image file vraiment vers nous ; le vaisseau, ses jets et la jonction d'arrivée sont des calques.
import decor from '../../../assets/anims/teleport/decor.webp';
import calques from '../../../assets/anims/teleport/calques.webp';
import cartes from '../../../assets/anims/teleport/cartes.png';
import plan from '../../../assets/anims/teleport/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, converge, anneauSol, poussiere } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, parcours, rgba } from '../kit.js';

const P = creerPeinture('teleport', { decor, calques, cartes, plan });
const CX = 320; const CY = 237.8; // cœur du tunnel
const CYCLE = 7.2; const MONTE = 0.9; const CHARGE = 1.9; const SAUT = 2.6; const FIN = 6; // un saut complet toutes les 7,2 s
const VX = 320; const VY = 331; // le vaisseau, à sa place dans la peinture
const PY = 246; const PS = 0.46; // en vol stationnaire au-dessus de la jonction
const VOIES = [[137, 329, '#7dff5a'], [505, 329, '#c77bff'], [174, 457, '#3dffa0'], [464, 457, '#ffb83a']];
// vitesse de la traversée au fil d'un cycle : elle s'emballe au plongeon puis retombe
const ALLURE = [[0, 0.3], [MONTE, 0.35], [CHARGE, 0.6], [SAUT, 2], [SAUT + 0.9, 0.12], [FIN, 0.12], [CYCLE, 0.3]];
const TOUR = parcours(CYCLE, ALLURE).d;

// traits de lumière qui jaillissent du cœur et filent vers nous
function traits(x, d, vit, a) {
  for (let i = 0; i < 120; i++) {
    const q = boucle(d * (0.55 + 0.7 * hash(i, 1)) + hash(i, 2), 1); const b = hash(i, 3) * TAU; const r = 26 + 430 * q ** 2.2; const L = (5 + 120 * vit * q) * (0.4 + hash(i, 4));
    const al = a * Math.min(1, q * 5) * (0.35 + 0.65 * hash(i, 5)); const co = Math.cos(b); const si = Math.sin(b);
    x.strokeStyle = rgba(['#58c8ff', '#9a7bff', '#dff2ff', '#3a7bff', '#e08bff'][i % 5], al); x.lineWidth = i % 7 ? 2 : 3; x.setLineDash(i % 3 ? [] : [6, 4]);
    x.beginPath(); x.moveTo(CX + co * r, CY + si * r); x.lineTo(CX + co * (r + L), CY + si * (r + L)); x.stroke();
  }
  x.setLineDash([]);
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 1.3,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const n = Math.floor(t / CYCLE); const fin = ease.inOut(inv(FIN, CYCLE, u)); const arrive = u - SAUT;
    const charge = u < SAUT ? inv(MONTE, CHARGE, u) : 0; const plonge = u < SAUT ? ease.inCube(inv(CHARGE, SAUT, u)) : 0; const choc = arrive > 0 ? Math.exp(-arrive * 3.4) : 0;
    const la = arrive > 0 ? ease.outCube(inv(0.1, 1, arrive)) * (1 - fin) : 0; // présence de la jonction
    const { d, v } = parcours(u, ALLURE); const dist = n * TOUR + d;
    const [sx, sy] = secousse(t, 1.2 * charge + 3.5 * plonge + 7 * choc);
    const cam = { zoom: 1.05 + 0.02 * charge + 0.1 * plonge + 0.05 * choc + 0.008 * Math.sin(t * 0.5), dx: Math.sin(t * 0.31) * 4 + sx, dy: Math.cos(t * 0.27) * 3 + sy };
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1 + 0.06 * Math.sin(t * 3) + 0.14 * charge + 0.14 * plonge + 0.25 * choc - 0.34 * la, teinte: [1 - 0.12 * la, 1, 1],
      tourbillon: { x: CX, y: CY, r: 20, angle: 1.6, aspire: -(0.2 + 0.3 * charge + 0.75 * plonge + 0.5 * choc - 0.08 * la), periode: 2.6 },
      ondes: arrive > 0 && arrive < 1.1 ? [[CX, CY, 20 + 430 * ease.out(arrive / 1.1), 24 * (1 - arrive / 1.1)]] : [] });

    c.save(); cadrer(c, cam, 1);
    grain(c, (x) => {
      traits(x, dist, clamp(v / 2), clamp(0.3 + 0.28 * v) * (1 - 0.55 * la));
      halo(x, CX, CY, 70 + 26 * charge + 120 * plonge + 60 * choc, '#8fc4ff', 0.12 + 0.18 * charge + 0.25 * plonge + 0.3 * choc); halo(x, CX, CY, 20 + 14 * plonge, '#ffffff', 0.2 + 0.3 * charge);
      if (charge > 0 && plonge < 0.9) converge(x, t, { x: CX, y: CY, n: 60, rayon: [70, 210], couleurs: ['#bfe6ff', '#8a7bff', '#5ac8ff'], vitesse: 1, a: 0.8 * charge * (1 - plonge), tourne: 1.4 });
      if (arrive > 0) { anneauSol(x, arrive / 0.8, { x: CX, y: CY, r: 250, aplat: 1, couleur: '#9fd0ff', a: 0.7 }); }
    });
    c.restore();

    // la jonction monte du bas de l'écran pendant que l'on freine, puis passe sous nous quand on repart
    if (arrive > 0) {
      const k = ease.outCube(inv(0.05, 1.05, arrive)); const s = 0.84 + 0.5 * (1 - k) + 0.75 * fin; const y = 488 + 420 * (1 - k) + 560 * fin + Math.sin(t * 0.8) * 1.5;
      c.save(); cadrer(c, cam, 1.15); c.translate(320, y); c.scale(s, s); c.translate(-320, -480);
      const reste = 1 - fin; const clair = 0.5 * (1 - k) + 0.25 * choc;
      P.pose(c, 'jet', { a: 0.9 + 0.3 * bruit(t * 14, 4) }); P.pose(c, 'station', { reflet: ['#7fb4ff', 0.06 + clair] });
      P.pose(c, 'phare', { a: (0.75 + 0.35 * Math.sin(t * 4)) * k * reste, px: 320, py: 245, sy: 0.9 + 0.12 * Math.sin(t * 2.3) });
      grain(c, (x) => {
        VOIES.forEach(([vx, vy, coul], i) => {
          const on = inv(0.75 + i * 0.16, 0.95 + i * 0.16, arrive); const p = 0.6 + 0.4 * Math.sin(t * 3 - i * 1.5); halo(x, vx, vy, 52, coul, 0.5 * on * p); halo(x, vx, vy, 20, '#ffffff', 0.25 * on * p);
          if (on > 0 && arrive < 2.6) anneauSol(x, inv(0.75 + i * 0.16, 1.9 + i * 0.16, arrive), { x: vx, y: vy, r: 78, aplat: 0.46, couleur: coul, a: 0.9 });
          poussiere(x, t, { x: vx, y: vy - 22, l: 56, h: 60, n: 9, couleurs: [coul, '#ffffff'], vy: -18, a: 0.8 * on, graine: 10 + i });
        });
        halo(x, 320, 280, 46, '#3dffd0', 0.35 * k);
        if (arrive > 0.7) anneauSol(x, inv(0.7, 1.7, arrive), { x: 320, y: 287, r: 130, aplat: 0.4, couleur: '#5dffd6', a: 0.9 });
      });
      c.restore();
    }

    // le vaisseau : il monte du bas, charge, plonge dans le cœur ; puis ressort devant la jonction, et l'on revient à sa hauteur
    let y = VY; let s = 1; let gaz = 1; let et = 1; let a = 1; let ang = Math.sin(t * 1.1) * 0.022;
    if (u < SAUT) {
      const k = n ? 1 : ease.outCube(inv(0, MONTE, u)); const recule = ease.inOut(charge) * (1 - ease.out(inv(CHARGE, CHARGE + 0.2, u)));
      y = lerp(VY + 230, VY, k) + 9 * recule; s = lerp(1.5, 1, k) * (1 + 0.035 * recule); y = lerp(y, CY, plonge); s *= 1 - plonge * 0.99; et = 1 + 0.9 * plonge; gaz = 1 + 0.45 * charge + 0.5 * plonge + 0.3 * (1 - k); a = clamp((1 - plonge) * 30);
    } else {
      const k = ease.outBack(inv(0.12, 0.95, arrive)); y = lerp(lerp(CY, PY, k), VY, fin); s = lerp(Math.max(0, PS * k), 1, fin); gaz = lerp(0.45, 1, fin) + 0.8 * choc; a = clamp(arrive * 8 - 1);
    }
    const dx = Math.sin(t * 0.9) * 3 * s + bruit(t * 26, 1) * 1.3 * charge * (1 - plonge); const dy = Math.sin(t * 1.5) * 3 * s;
    if (a > 0 && s > 0.01) {
      c.save(); cadrer(c, cam, 1.25); c.translate(VX + dx, y + dy); c.rotate(ang); c.scale(s / Math.sqrt(et), s * et); c.translate(-VX, -VY);
      const feu = gaz * (0.92 + 0.16 * bruit(t * 26, 3));
      P.pose(c, 'jets', { px: 320, py: 372, sy: 0.55 + 0.45 * feu, sx: 0.94 + 0.06 * feu, a: a * clamp(0.5 + 0.55 * feu, 0, 1.4) });
      P.pose(c, 'vaisseau', { a, reflet: ['#7fbcff', 0.1 * charge + 0.25 * plonge + 0.3 * choc + 0.08 * la] });
      grain(c, (x) => {
        for (const [ex, ey, r] of [[320, 374, 30], [283, 376, 20], [357, 376, 20]]) { halo(x, ex, ey, r * (0.9 + 0.5 * feu), '#3a8bff', 0.35 * a * clamp(feu)); halo(x, ex, ey, r * 0.45, '#eaf7ff', 0.4 * a * clamp(feu)); }
        for (let i = 0; i < 40; i++) { const q = boucle(t * (1.1 + hash(i, 8)) * (0.8 + 0.6 * charge) + hash(i, 9), 1); const e = [320, 283, 357][i % 3]; pixel(x, e + (hash(i, 10) - 0.5) * 20 + (e - 320) * 0.9 * q, 384 + 120 * q * (0.6 + 0.5 * feu), rgba(i % 2 ? '#7fd0ff' : '#e6f6ff', (1 - q) * 0.8 * a * clamp(feu)), i % 5 ? 1 : 2); }
        const cl = boucle(t, 1.2) < 0.18 ? 1 : 0.15; halo(x, 238, 353, 13, '#ff9a4a', 0.9 * cl * a); halo(x, 402, 353, 13, '#ff9a4a', 0.9 * cl * a);
      });
      c.restore();
    }

    c.save(); cadrer(c, cam, 1);
    if (arrive > 0 && arrive < 1.6) grain(c, (x) => { gerbe(x, arrive, { x: CX, y: CY, n: 90, rayon: [60, 300], couleurs: ['#bfe6ff', '#7f8bff', '#ffffff', '#d59bff'], duree: 1.1, gros: 3 }); scintille(x, CX, CY, 90 * choc, choc, '#e6f4ff', 0.2); });
    c.restore();
    flash(c, 0.34 * choc, '#9fc8ff');
  },
};
