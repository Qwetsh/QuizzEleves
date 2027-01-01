// Explosion du synthétiseur — la machine du labo surchauffe, son couvercle saute dans un souffle vert, tout le contenu est projeté et une fleur d'alchimie part en fumée.
// Scène peinte : couvercle, tôles, fioles, cristaux et plantes sont découpés dans l'image ; le nuage vert peint se déverse vers l'extérieur.
import decor from '../../../assets/anims/explosionChaudron/decor.webp';
import calques from '../../../assets/anims/explosionChaudron/calques.webp';
import cartes from '../../../assets/anims/explosionChaudron/cartes.png';
import plan from '../../../assets/anims/explosionChaudron/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, fumee, rais, poussiere, anneauSol } from '../effets.js';
import { TAU, halo, flash, inv, ease, clamp, lerp, boucle, hash, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('explosionChaudron', { decor, calques, cartes, plan });
const X = 316; const Y = 266; // la gueule de la machine
const BOUM = 1.55; const PERIODE = 3.6; const HOQUET = BOUM + 2.9; // la machine recrache ensuite toutes les 3,6 s
const VERT = '#9aff3a'; const CLAIR = '#eaffb0'; const MENTHE = '#4affa0';
const ETINCELLES = [CLAIR, VERT, MENTHE, '#ffe08a'];
// tout ce que l'explosion projette, du plus lointain au plus proche ; la fleur mauve (fleur1) a son propre destin
const VOL = ['roche0', 'roche1', 'roche2', 'roche3', 'tube2', 'tube3', 'debris0', 'debris1', 'debris2', 'debris3', 'debris4', 'goutte', 'braise', 'ambre', 'fiole2', 'fleur2', 'fleur4', 'cristal', 'flacon', 'fleur3', 'amethyste', 'bloc', 'champignon', 'fiole1', 'tube', 'topaze', 'coque']
  .map((nom, i) => { const [x, y] = P.centre(nom); const d = Math.hypot(x - X, y - Y); return { nom, i, x, y, ux: (x - X) / d, uy: (y - Y) / d, d, tour: (hash(i, 3) - 0.5) * 9, v: 0.75 + 0.5 * hash(i, 4) }; });
const [CX, CY] = P.centre('couvercle'); const [FX, FY] = P.centre('fleur1');

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3.1,
  dessine(c, t) {
    const b = t - BOUM; const avant = b < 0; const chauffe = avant ? ease.in(inv(0.05, BOUM, t)) : 0; const choc = avant ? 0 : Math.exp(-b * 3);
    const hn = t < HOQUET ? -1 : Math.floor((t - HOQUET) / PERIODE); const hu = hn < 0 ? -1 : t - HOQUET - hn * PERIODE; const hoq = hu < 0 ? 0 : hu < 0.1 ? hu / 0.1 : Math.exp(-(hu - 0.1) * 2.1); const gronde = t > HOQUET - 1 ? ease.in(inv(PERIODE - 0.9, PERIODE, boucle(t - HOQUET, PERIODE))) : 0;
    const [sx, sy] = secousse(t, 9 * choc + 1.2 * chauffe ** 2 + 3 * hoq ** 2); const cam = { zoom: 1.05 + 0.02 * chauffe + 0.035 * choc + 0.01 * Math.sin(t * 0.34), dx: Math.sin(t * 0.22) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    const nuage = avant ? 0.1 + 0.1 * chauffe * (0.7 + 0.3 * bruit(t * 12, 2)) : 0.76 + 0.06 * Math.sin(t * 2.2) + 0.4 * choc + 0.26 * hoq;
    P.decor(c, t, { ...cam, vie: 0.7, coulee: 1, periode: 0.95, zones: { 1: [nuage * (1 + 0.2 * choc), nuage, nuage], 2: 1 + 0.2 * Math.sin(t * 1.1), 3: 1 + 0.25 * Math.sin(t * 1.3 + 1), 4: avant ? 0.6 + 1.1 * chauffe : 1.15 + 0.9 * choc + 0.7 * hoq, 5: 1 + 0.35 * Math.sin(t * 2.6) }, frissons: { 1: avant ? 0 : 1.1 + 2 * hoq, 2: 0.9, 3: 0.9 },
      ondes: [...(!avant && b < 1.1 ? [[X, Y, 20 + 470 * ease.out(b / 1.1), 26 * (1 - b / 1.1)]] : []), ...(hu >= 0 && hu < 0.8 ? [[X, Y, 20 + 260 * hu, 9 * (1 - hu / 0.8)]] : [])] });

    c.save(); cadrer(c, cam, 1.1);
    const tremble = (1.9 * chauffe ** 2 + 1.1 * gronde + 1.6 * hoq) * (avant || gronde || hoq > 0.02 ? 1 : 0); const mx = bruit(t * 34, 1) * tremble; const my = bruit(t * 34, 2) * tremble;
    if (!avant) grain(c, (x) => { rais(x, t, { x: X, y: Y, L: 300, n: 11, ouverture: 2.7, couleur: VERT, coeur: CLAIR, a: 0.35 + 0.9 * choc + 0.6 * hoq, base: 22, large: 0.06 }); halo(x, X, Y - 20, 210, VERT, 0.06 + 0.3 * choc + 0.18 * hoq); });

    // les projectiles : jetés d'un coup jusqu'à leur place dans la peinture, puis suspendus dans le souffle ; chaque hoquet les repousse
    const pousse = (o) => 13 * hoq * o + 2.5 * Math.sin(t * 1.3 + o * 9);
    if (!avant) for (const q of VOL) {
      const k = ease.outCube(clamp(b / (0.85 / q.v))); const r = q.d * k + pousse(q.v) * k; const px = X + q.ux * r + Math.sin(t * 1.1 + q.i * 1.7) * 2.5 * k; const py = Y + q.uy * r - 30 * Math.sin(k * Math.PI) * (1 - k) + Math.cos(t * 1.4 + q.i * 2.3) * 3 * k;
      P.pose(c, q.nom, { x: px, y: py, s: lerp(0.3, 1, k), ang: (1 - k) * q.tour + Math.sin(t * 0.8 + q.i * 1.3) * 0.14 * k + 0.1 * hoq * Math.sign(q.tour), a: clamp(b * 14), reflet: [VERT, 0.6 * choc + 0.22 * hoq] });
    }
    // la fleur d'alchimie : crachée par chaque bouffée, elle s'enflamme et se consume
    const fu = avant ? -1 : hu >= 0 ? hu : b;
    if (fu >= 0) {
      const k = ease.outCube(clamp(fu / 0.8)); const feu = inv(1.55, 2, fu); const brule = inv(2.15, 2.88, fu); const px = lerp(X, FX, k) + Math.sin(t * 1.2) * 2; const py = lerp(Y, FY, k) + Math.cos(t * 1.5) * 2.5 - 6 * brule;
      P.pose(c, 'fleur1', { x: px, y: py, s: lerp(0.3, 1, k) * (1 - 0.25 * brule), ang: (1 - k) * 4 + Math.sin(t * 0.9) * 0.1, a: clamp(fu * 12) * (1 - ease.in(brule)), reflet: ['#ff6a1a', 0.2 * feu + 0.45 * brule + 0.4 * (1 - k)] });
      if (feu > 0 && fu < 2.9) {
        const vif = feu * (1 - inv(2.3, 2.88, fu));
        grain(c, (x) => { halo(x, px, py, 50, '#ff7a20', 0.4 * vif * (0.85 + 0.15 * bruit(t * 14, 3))); // des flammèches courent sur le bord des pétales et de la tige : la fleur reste lisible dessous
          for (let i = 0; i < 40; i++) { const q = boucle(t * (1 + 0.7 * hash(i, 61)) + hash(i, 62), 1); const l = hash(i, 63); const bord = i % 3 ? [-22 + 34 * l, -30 + 10 * Math.abs(l - 0.5)] : [-4 + 40 * l, -4 + 38 * l]; pixel(x, px + bord[0] + Math.sin(t * 6 + i) * 1.5, py + bord[1] - q * 24, rgba(q < 0.35 ? '#ffc04a' : q < 0.65 ? '#ff8420' : '#e8401a', 0.85 * vif * (1 - q)), i % 6 ? 1 : 2); } });
        grain(c, (x) => fumee(x, t, { x: px, y: py - 6, n: 34, l: 56, h: 92, couleur: '#6a6678', a: 0.22 * Math.sin(inv(1.7, 2.9, fu) * Math.PI), r: [3, 11], vitesse: 0.7 }), 'source-over');
      }
    }

    // le couvercle : posé sur la machine, il saute, puis reste ballotté par le jet
    const kc = avant ? 0 : ease.outBack(clamp(b / 0.62)); const saut = avant ? 3.5 * chauffe * Math.abs(Math.sin(t * 31)) : 0; const jet = Math.sin(t * 1.9) * 4 - 15 * hoq;
    P.pose(c, 'couvercle', { x: lerp(X - 2 + mx, CX + Math.sin(t * 1.3) * 3, kc), y: lerp(250 - saut + my, CY + jet, kc), s: lerp(1.42, 1, clamp(kc)), ang: lerp(-0.56 + 0.2 * chauffe + 0.02 * mx, Math.sin(t * 1.05) * 0.07 + 0.08 * hoq, kc), reflet: [VERT, 0.25 * chauffe + 0.5 * choc + 0.2 * hoq] });
    if (!avant) { const k = ease.outBack(clamp(b / 0.3)); P.pose(c, 'toleG', { px: 270, py: 274, x: 270 + mx, y: 274 + my, s: k, ang: 0.05 * Math.sin(t * 9) * hoq - 0.5 * (1 - k), reflet: [VERT, 0.2 + 0.4 * choc + 0.3 * hoq] }); P.pose(c, 'toleD', { px: 380, py: 276, x: 380 + mx, y: 276 + my, s: k, ang: 0.5 * (1 - k) - 0.05 * Math.sin(t * 9) * hoq, reflet: [VERT, 0.15 + 0.4 * choc + 0.3 * hoq] }); }
    P.pose(c, 'machine', { dx: mx, dy: my, sy: 1 + 0.012 * chauffe * Math.sin(t * 18), px: X, py: 430, reflet: [avant ? '#ffd24a' : VERT, 0.3 * chauffe + 0.35 * choc + 0.12 * hoq] });

    grain(c, (x) => {
      // hublots : ils passent du vert au jaune quand la pression monte
      const p = 0.5 + 0.5 * Math.sin(t * (avant ? 6 + 26 * chauffe : 3)); const k = avant ? chauffe : 0.25 + hoq + gronde * 0.6;
      for (const [hx, hy, r] of [[311, 357, 30], [274, 357, 18], [350, 357, 18], [311, 294, 15]]) halo(x, hx + mx, hy + my, r * (1 + 0.5 * k), avant && chauffe > 0.45 ? '#ffe04a' : '#4affa0', (0.12 + 0.5 * k) * (0.6 + 0.4 * p));
      if (avant) {
        // la jointure rougeoie, des filets de gaz et des étincelles s'échappent
        for (let i = 0; i < 40; i++) { const q = boucle(t * (1.6 + hash(i, 5)) + hash(i, 6), 1); const a = Math.PI * hash(i, 7); pixel(x, X + Math.cos(a) * (76 + 46 * q) + mx, 268 + Math.sin(a) * (12 + 14 * q) - 24 * q + my, rgba(i % 3 ? VERT : CLAIR, chauffe * (1 - q)), i % 4 ? 1 : 2); }
        halo(x, X, 268, 120, VERT, 0.35 * chauffe * (0.8 + 0.2 * bruit(t * 20, 4)));
      } else {
        halo(x, X, Y - 4, 60, VERT, 0.14 + 0.25 * choc + 0.25 * hoq);
        poussiere(x, t, { x: X, y: 150, l: 330, h: 250, n: 70, couleurs: ETINCELLES, vy: -46, a: 0.85, graine: 8 });
        gerbe(x, b, { x: X, y: Y, n: 130, rayon: [60, 330], couleurs: ETINCELLES, angle: -Math.PI / 2, ecart: 3.3, duree: 1.3, chute: 70, graine: 3 }); anneauSol(x, b / 1.1, { x: X, y: 408, r: 250, aplat: 0.2, couleur: VERT, ep: 1.2 });
        gerbe(x, hu, { x: X, y: Y, n: 60, rayon: [40, 190], couleurs: ETINCELLES, angle: -Math.PI / 2, ecart: 2.4, duree: 1, chute: 60, graine: 40 + hn }); if (hu >= 0) anneauSol(x, hu / 1, { x: X, y: 408, r: 170, aplat: 0.2, couleur: VERT, a: 0.5, ep: 1.1 });
        // gouttes vives crachées en continu par la gueule
        for (let i = 0; i < 34; i++) { const q = boucle(t * (0.75 + 0.5 * hash(i, 31)) + hash(i, 32), 1); const a = -Math.PI / 2 + (hash(i, 33) - 0.5) * 1.9; const r = 16 + 150 * ease.out(q); if (b < q * 0.9) continue; pixel(x, X + Math.cos(a) * r, Y + Math.sin(a) * r + 70 * q * q, rgba(i % 3 ? VERT : CLAIR, (1 - q) * (0.7 + 0.3 * hoq)), i % 3 ? 2 : 3); }
      }
    });
    // vapeur avant l'explosion, fumée verte ensuite
    if (avant) grain(c, (x) => { for (let i = 0; i < 60; i++) { const s = i % 2 ? 1 : -1; const q = boucle(t * (1 + 0.6 * hash(i, 11)) + hash(i, 12), 1); x.fillStyle = rgba('#a8c8b0', 0.13 * (1 - q) * chauffe); x.beginPath(); x.arc(X + s * (80 + 78 * ease.out(q)), 272 - 26 * q * q + (hash(i, 13) - 0.5) * 12, 2 + 9 * q, 0, TAU); x.fill(); } }, 'source-over');
    else grain(c, (x) => fumee(x, t, { x: X + 6, y: Y - 2, n: 16, l: 90, h: 190, couleur: '#2f5a1c', a: 0.2 * clamp(b * 1.2) + 0.1 * hoq, r: [8, 30], vitesse: 0.26, vent: 26 }), 'source-over');
    c.restore();
    flash(c, avant ? 0 : 0.34 * Math.exp(-b * 5) + 0.07 * hoq, '#c8ff8a');
  },
};
