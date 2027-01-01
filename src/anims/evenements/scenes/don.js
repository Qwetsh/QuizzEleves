// Poussée offerte — un gros remorqueur charge son émetteur et propulse le vaisseau voisin d'un faisceau cyan : trois cases de mieux.
// Scène peinte : remorqueur, vaisseau, faisceau, sillage et astéroïdes sont découpés ; le faisceau s'allonge avec la poussée.
import decor from '../../../assets/anims/don/decor.webp';
import calques from '../../../assets/anims/don/calques.webp';
import cartes from '../../../assets/anims/don/cartes.png';
import plan from '../../../assets/anims/don/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, converge, courant } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, parcours, rgba } from '../kit.js';

const P = creerPeinture('don', { decor, calques, cartes, plan });
const CYCLE = 5.2; const TIR = 0.95; // premier tir à 0,95 s, puis une poussée toutes les 5,2 s
const EX = 203; const EY = 225; const QX = 384; const QY = 317; // gueule de l'émetteur ; tuyère du vaisseau, à sa place peinte
const AXE = Math.atan2(QY - EY, QX - EX); const AL = Math.hypot(QX - EX, QY - EY); const CO = Math.cos(AXE); const SI = Math.sin(AXE);
const ELAN = 66; // longueur de la poussée
const CYAN = '#4fe6ff';

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 2.2,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const premier = t < CYCLE; const o = u - TIR; const actif = t >= TIR;
    const choc = o > 0 ? Math.exp(-o * 2.6) : 0; const pouls = o > 0 ? cloche(inv(-0.1, 1.3, o)) : 0;
    const charge = o < 0 ? ease.in(inv(0.05, TIR, u)) : 0; const jaillit = premier ? ease.outCube(inv(0, 0.16, o)) : 1;
    // la poussée : le vaisseau part de plus près, bondit jusqu'à sa place peinte, puis la caméra le rattrape
    const bond = o > 0.06 ? ease.outBack(inv(0.06, 0.95, o)) * (1 - ease.inOut(inv(2, CYCLE - TIR, o))) : 0; const av = -ELAN * (1 - bond);
    const { d, v } = parcours(t, [[0, 0.1]], { debut: TIR, periode: CYCLE, duree: 1.5, ampli: 1.1 });
    const [sx, sy] = secousse(t, 1.1 * charge + 5.5 * choc);
    const cam = { zoom: 1.05 + 0.014 * Math.sin(t * 0.4) + 0.02 * pouls, dx: Math.sin(t * 0.27) * 3 + 1.5 * bond + sx, dy: Math.cos(t * 0.23) * 3 + 1 * bond + sy };
    const neb = (i) => 1 + 0.16 * Math.sin(t * 0.9 + i * 2) + 0.3 * pouls;
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1.05 + 0.15 * choc, zones: { 1: neb(0), 2: neb(1), 3: neb(2) }, ondes: o > 0.05 && o < 1 ? [[QX, QY, 20 + 300 * ease.out(o), 15 * (1 - o)]] : [] });

    // étoiles filées : elles glissent vers l'arrière, avec une bouffée à chaque poussée
    c.save(); cadrer(c, cam, 1.05);
    grain(c, (x) => {
      for (let i = 0; i < 70; i++) {
        const z = 0.35 + 0.65 * hash(i, 5); const q = boucle(hash(i, 6) - d * z * 0.55, 1); const l = (hash(i, 7) - 0.5) * 620; const px = 320 + CO * (q - 0.5) * 860 - SI * l; const py = 240 + SI * (q - 0.5) * 860 + CO * l; const L = 2 + 62 * v * z;
        x.strokeStyle = rgba(['#9fe8ff', '#b48bff', '#ffffff'][i % 3], (0.14 + 0.4 * z) * Math.sin(q * Math.PI) * clamp(0.5 + v)); x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px + CO * L, py + SI * L); x.stroke();
      }
    });
    c.restore();

    // astéroïdes : de plus en plus près, ils reculent quand le vaisseau file
    for (let i = 0; i < 14; i++) { c.save(); cadrer(c, cam, 1.1 + 0.3 * (i % 3)); P.pose(c, `caillou${i}`, { dx: Math.sin(t * 0.31 + i * 1.7) * 5 - CO * 16 * bond * (0.5 + hash(i, 2)), dy: Math.cos(t * 0.37 + i * 2.3) * 4 - SI * 16 * bond * (0.5 + hash(i, 2)), ang: t * 0.12 * (i % 2 ? 1 : -1) + Math.sin(t * 0.3 + i) * 0.3, reflet: [CYAN, 0.35 * choc] }); c.restore(); }

    c.save(); cadrer(c, cam, 1);
    const fl = Math.sin(t * 1.1) * 3.5; const recul = -7 * choc * (o > 0 ? 1 : 0); const rx = CO * recul + bruit(t * 30, 1) * 1.1 * charge; const ry = fl + SI * recul + bruit(t * 30, 2) * 1.1 * charge; const ra = Math.sin(t * 0.8) * 0.012 - 0.02 * choc;
    const flv = Math.sin(t * 1.4 + 1) * 4; const vx = CO * av + Math.sin(t * 0.9) * 2; const vy = SI * av + flv;
    const ex = EX + rx; const ey = EY + ry; const qx = QX + vx; const qy = QY + vy;
    // faisceau et sillage : le calque peint est étiré le long de son axe, de l'émetteur jusqu'à la tuyère
    const L = Math.hypot(qx - ex, qy - ey); const axe = Math.atan2(qy - ey, qx - ex); const force = actif ? 0.92 + 0.35 * choc + 0.1 * bruit(t * 22, 5) + 0.08 * Math.sin(t * 9) : 0;
    const lance = (nom, a, k) => { c.save(); c.translate(ex, ey); c.rotate(axe); c.scale(k, 0.94 + 0.08 * Math.sin(t * 7) + 0.14 * choc); c.rotate(-AXE); c.translate(-EX, -EY); P.pose(c, nom, { a }); c.restore(); };
    P.pose(c, 'sillage', { a: (0.25 + 0.9 * bond) * clamp(force), dx: vx * 0.6, dy: vy * 0.6 });
    P.pose(c, 'remorqueur', { dx: rx, dy: ry, px: 145, py: 200, ang: ra, reflet: [CYAN, 0.1 * charge + 0.4 * choc] });
    P.pose(c, 'repos', { dx: rx, dy: ry, px: 145, py: 200, ang: ra, a: actif ? 0 : 1 - 0.6 * charge });
    if (actif) lance('faisceau', force, (L / AL) * Math.max(0.03, jaillit));

    grain(c, (x) => {
      // charge : l'énergie converge vers la gueule de l'émetteur
      if (charge > 0) { halo(x, ex, ey, 30 + 60 * charge, CYAN, 0.75 * charge); halo(x, ex, ey, 16 + 14 * charge, '#f2ffff', charge); if (!actif) converge(x, t, { x: ex, y: ey, n: 70, rayon: [40, 130], couleurs: [CYAN, '#ffffff', '#3b8bff'], vitesse: 1.3, a: charge, tourne: 1.6 }); }
      // hublots et feux du remorqueur
      const p = 0.5 + 0.5 * Math.sin(t * 2.2); for (const [hx, hy, r, ph] of [[184, 150, 20, 0], [131, 247, 18, 1.4], [251, 217, 15, 2.2], [71, 213, 20, 3], [109, 176, 16, 4]]) halo(x, hx + rx, hy + ry, r, CYAN, 0.22 + 0.2 * Math.sin(t * 2.2 + ph) + 0.3 * charge);
      halo(x, 157 + rx, 92 + ry, 12, '#ffb04a', boucle(t, 1.3) < 0.2 ? 0.9 : 0.1); halo(x, ex, ey, 46, CYAN, actif ? 0.3 + 0.15 * p + 0.3 * choc : 0);
      if (actif) {
        const bx = lerp(ex, qx, jaillit); const by = lerp(ey, qy, jaillit);
        courant(x, t, [[ex, ey], [bx, by]], { couleur: '#35c8ff', coeur: '#f2ffff', a: 0.32 + 0.3 * pouls, ep: 2, ampl: 11 + 5 * choc, n: 60, vitesse: 1.1 + 0.9 * pouls, graine: 3 });
        // bouffées de poussée qui filent vers le vaisseau
        for (let i = 0; i < 5; i++) { const q = boucle(t * 1.25 + i / 5, 1); if (q > jaillit) continue; const r = lerp(10, 30, q); x.strokeStyle = rgba('#d8fdff', (0.25 + 0.4 * pouls) * Math.sin(q * Math.PI)); x.lineWidth = 2; x.setLineDash([7, 4]); x.beginPath(); x.ellipse(lerp(ex, qx, q), lerp(ey, qy, q), r * 0.34, r, axe, 0, TAU); x.stroke(); }
        x.setLineDash([]);
      }
    });

    P.pose(c, 'navette', { dx: vx, dy: vy, ang: Math.sin(t * 1.2) * 0.014 - 0.045 * choc, etire: [AXE, 1 + 0.07 * choc], reflet: ['#58dcff', actif ? 0.08 + 0.34 * choc + 0.05 * Math.sin(t * 9) : 0] });
    grain(c, (x) => {
      if (actif) { halo(x, qx, qy, 44 + 26 * choc, CYAN, 0.35 * jaillit + 0.25 * choc); gerbe(x, o - 0.08, { x: qx, y: qy, n: 70, rayon: [40, 150], couleurs: ['#bffcff', '#4fe6ff', '#ffffff', '#5b8bff'], angle: AXE + Math.PI, ecart: 2.6, duree: 1, gros: 3 }); }
      else for (let i = 0; i < 14; i++) { const q = boucle(t * 1.6 + hash(i, 8), 1); pixel(x, qx - CO * 30 * q + (hash(i, 9) - 0.5) * 10, qy - SI * 30 * q + (hash(i, 10) - 0.5) * 14, rgba('#6fe0ff', 0.7 * (1 - q))); }
      const e = Math.max(0, Math.sin(t * 1.7)) ** 8; scintille(x, 536 + vx, 306 + vy, 13 * e, 0.8 * e, '#d8fbff');
    });
    c.restore();

    c.save(); cadrer(c, cam, 1.55); P.pose(c, 'roc', { dx: -7 - 5 * bond, dy: 8 + Math.sin(t * 0.5) * 2, s: 1.04, reflet: [CYAN, 0.12 * choc] }); grain(c, (x) => halo(x, 58, 362, 20, CYAN, 0.25 + 0.2 * Math.sin(t * 2.6))); c.restore();
    flash(c, 0.24 * (o > 0 ? Math.exp(-o * 6) : 0), '#8ff0ff');
  },
};
