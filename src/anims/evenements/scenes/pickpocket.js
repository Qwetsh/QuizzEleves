// Larcin orbital — dans le dos du garde, un voleur encapuchonné plonge la main dans ta caisse et en tire un objet lumineux, qui file sous sa cape.
// Scène peinte : corps, casque, avant-bras, main et butin sont des calques articulés ; le chargement de la caisse passe devant la main qui fouille.
import decor from '../../../assets/anims/pickpocket/decor.webp';
import calques from '../../../assets/anims/pickpocket/calques.webp';
import cartes from '../../../assets/anims/pickpocket/cartes.png';
import plan from '../../../assets/anims/pickpocket/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere, rais, converge } from '../effets.js';
import { TAU, halo, flash, scintille, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, rgba } from '../kit.js';

const P = creerPeinture('pickpocket', { decor, calques, cartes, plan });
const CYCLE = 6.8; const AVANCE = 2.25;                                        // un larcin toutes les 6,8 s ; la scène s'ouvre juste avant que la main plonge
const CACHE = [0.1, 0.85]; const GARDE = [0.75, 2.55]; const PLONGE = [2.6, 3.15]; const TIRE = [4.05, 4.6]; // dans le cycle
const COUDE = [133.3, 266.7]; const POIGNET = [253.3, 240]; const OBJET = [332.4, 289]; const CAPE = [292, 218]; const FOND = [318, 348];
const COULEURS = ['#b45cff', '#3ad2ff', '#ffb638', '#5aff8a'];
const tourne = ([x, y], [px, py], a) => [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)];
const pivote = (c, [x, y], a) => { c.translate(x, y); c.rotate(a); c.translate(-x, -y); };

export default {
  peinte: true, charger: P.charger, lueur: 0.38, pose: 2.75,
  dessine(c, t) {
    const T = t + AVANCE; const u = boucle(T, CYCLE); const n = Math.floor((T - PLONGE[1] + 0.1) / CYCLE); const lettre = ((n % 4) + 4) % 4; const coul = COULEURS[lettre];
    const p = (f, ph = 0) => Math.sin(t * f + ph); const jour = 0.55 + 0.45 * ease.out(inv(0, 1.3, t));
    const cache = ease.inOut(inv(CACHE[0], CACHE[1], u)); const plonge = ease.inOut(inv(PLONGE[0], PLONGE[1], u)) * (1 - ease.outBack(inv(TIRE[0], TIRE[1], u)));
    const fouille = cloche(inv(PLONGE[1] - 0.1, TIRE[0] + 0.1, u)); const guet = ease.inOut(inv(GARDE[0], GARDE[0] + 0.45, u)) * (1 - ease.inOut(inv(GARDE[1] - 0.4, GARDE[1], u))) * (t < 0.4 ? 0 : 1);
    const sorti = u - TIRE[0] - 0.2; const eclat = sorti > 0 ? Math.exp(-sorti * 2.8) : 0; const vole = u - CACHE[1]; const avale = vole > -0.1 && vole < 0.8 ? Math.exp(-Math.abs(vole) * 5) : 0;
    const tient = u < CACHE[1] || u > TIRE[0] - 0.25; const leve = u < CACHE[0] ? 0 : cloche(inv(CACHE[0], CACHE[1] + 0.55, u));
    const cam = { zoom: 1.04 + 0.01 * p(0.3) + 0.018 * plonge, dx: p(0.2) * 4 + 3 * guet, dy: p(0.17, 1) * 2 + 3 * plonge };
    const nu = (v) => [parseInt(coul.slice(1, 3), 16) / 255, parseInt(coul.slice(3, 5), 16) / 255, parseInt(coul.slice(5, 7), 16) / 255].map((q) => 1 + v * (0.35 + q));
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1.1 * jour, tourbillon: { x: 164.4, y: 61.3, r: 9, angle: 1.1, aspire: 0.12, periode: 7, aplat: 0.45, incl: -0.52 },
      zones: { 1: nu(0.1 + 0.06 * p(2) + 0.85 * fouille * (0.7 + 0.3 * bruit(t * 16, 2))), 2: 1.1 + 0.15 * p(1.7, 1) + 0.3 * fouille, 3: 1.05 + 0.25 * p(2.2), 4: boucle(t * 0.8, 1) < 0.5 ? 1.25 : 0.55, 5: guet > 0.3 ? (boucle(t * 4, 1) < 0.5 ? 1.5 : 0.5) : 1 + 0.15 * p(1.5), 6: 1.05 + 0.12 * p(1.3, 2) + 0.1 * bruit(t * 5, 4), 7: 1 + 0.4 * p(2.1, 1), 8: 1.05 + 0.1 * p(0.9), 9: 1.06 + 0.08 * p(0.6), 10: 1.1 + 0.15 * p(0.7, 2) } });

    // au loin : la soucoupe de passage
    c.save(); cadrer(c, cam, 0.8); { const dx = 9 * p(0.33); const dy = 3 * p(0.7); P.pose(c, 'soucoupe', { dx, dy, ang: 0.07 * Math.cos(t * 0.33) }); grain(c, (x) => { for (let i = 0; i < 3; i++) halo(x, 440 + dx + i * 9, 187 + dy, 7, i % 2 ? '#7fd0ff' : '#ffd88a', 0.6 * Math.max(0, p(5, i * 2))); }); } c.restore();

    c.save(); cadrer(c, cam, 1);
    // le garde se retourne à demi ; son faisceau balaie le pont
    P.pose(c, 'tete', { px: 605, py: 117, dx: -4.5 * guet + 0.6 * p(0.5), dy: 0.8 * p(1.1), ang: -0.075 * guet + 0.012 * p(0.6), reflet: ['#ffc070', 0.04 + 0.1 * guet] });

    // le voleur : il respire, se tasse quand le garde se retourne ; l'objet l'éclaire de sa couleur
    const file = u > 2 ? 0 : ease.in(inv(CACHE[0] + 0.35, CACHE[1], u)); const tenu = tient ? 1 - file : 0; const eclaire = clamp(0.1 * tenu + 0.3 * eclat + 0.16 * fouille + 0.35 * avale);
    const corps = { px: 255, py: 335, sy: 1 + 0.006 * p(1.5) - 0.012 * guet, sx: 1 + 0.003 * p(1.5, 1), reflet: [coul, eclaire * 0.6] };
    P.pose(c, 'corps', corps);
    const cx = 322; const cy = 158; const tx = -2.2 * plonge + 4.2 * guet + 0.6 * p(0.8); const ty = 3.4 * plonge - 0.8 * guet + 1.2 * p(1.5) + 1.4 * fouille * p(9); const ta = 0.055 * plonge * -1 + 0.05 * guet + 0.012 * p(0.7);
    P.pose(c, 'casque', { px: cx, py: cy, dx: tx, dy: ty, ang: ta, reflet: [coul, eclaire] });
    const clin = boucle(t, 4.3) < 0.13 && guet < 0.2 ? 1 : 0; const eteint = Math.max(guet * 0.9, clin, 1 - inv(0.15, 0.5, t));
    c.save(); c.translate(cx + tx, cy + ty); c.rotate(ta); c.translate(-cx, -cy);
    if (eteint > 0.02) { c.fillStyle = `rgba(14,5,40,${0.95 * eteint})`; for (const [ex, ey, l, a] of [[306.6, 160.2, 17, 0.38], [340.2, 167.2, 14, -0.16]]) { c.save(); c.translate(ex, ey); c.rotate(a); c.beginPath(); c.ellipse(0, 0, l * 0.62, 3.4 + 1.2 * eteint, 0, 0, TAU); c.fill(); c.restore(); } }
    c.restore();
    grain(c, (x) => { for (const e of [[306.6, 160.2], [340.2, 167.2]]) { const [ex, ey] = tourne(e, [cx, cy], ta); halo(x, ex + tx, ey + ty, 17, '#9a4aff', (0.5 + 0.12 * p(3) + 0.35 * fouille) * (1 - eteint)); } halo(x, 183, 169, 15, '#c060ff', 0.35 + 0.2 * p(2.2)); halo(x, 208, 287, 9, '#c060ff', 0.4 + 0.3 * p(3.1, 1)); });

    // le bras : il tourne autour du coude, la main se redresse au poignet
    const th = 0.37 * plonge + 0.035 * fouille * p(11) - 0.17 * leve + 0.012 * p(1.5, 0.6); const main = -0.5 * th + 0.07 * fouille * p(15, 1);
    const [ox, oy] = tourne(tourne(OBJET, POIGNET, main), COUDE, th); const bx = lerp(ox, CAPE[0], file); const by = lerp(oy, CAPE[1], file);
    if (tient) grain(c, (x) => halo(x, bx, by, 80 * (1 - 0.5 * file), coul, 0.13 + 0.04 * p(3) + 0.16 * eclat));
    c.save(); pivote(c, COUDE, th);
    P.pose(c, 'avant', { reflet: [coul, eclaire * 0.7] });
    c.save(); pivote(c, POIGNET, main);
    if (tient && file < 1) { const [lx, ly] = tourne(tourne([bx, by], COUDE, -th), POIGNET, -main); P.pose(c, `butin${lettre}`, { x: lx, y: ly, s: lerp(1, 0.12, file), a: clamp((u > 3 ? inv(TIRE[0] - 0.25, TIRE[0], u) : 1) * (1 - file ** 3)), ang: 1.2 * file, reflet: [coul, 0.06 + 0.06 * p(3) + 0.35 * eclat + 0.3 * file] }); }
    P.pose(c, 'main', { px: 290, py: 238, s: 1 + 0.03 * fouille * p(13), reflet: [coul, eclaire] });
    c.restore(); c.restore();

    // le chargement repasse devant la main ; il tremble pendant la fouille
    P.pose(c, 'devant', { dx: 0.9 * fouille * bruit(t * 22, 1), dy: 0.9 * fouille * bruit(t * 22, 8), reflet: [coul, 0.3 * fouille + 0.1 * eclat] });

    grain(c, (x) => {
      // cœur de l'objet, éclats, traînée qui disparaît sous la cape
      if (tient) { const k = 1 - file; const a = (0.26 + 0.08 * p(4) + 0.25 * eclat) * (u > 3 ? inv(TIRE[0], TIRE[0] + 0.3, u) : 1); const [hx, hy] = [bx + 7 * k, by + 4 * k]; halo(x, hx, hy, 30 * (0.4 + 0.6 * k), coul, a); poussiere(x, t, { x: bx, y: by - 10, l: 80, h: 90, n: 22, couleurs: [coul, '#ffffff'], vy: -24, a: 0.8 * k * (sorti > 0 || u < 1 ? 1 : 0) }); const e = Math.max(0, p(2.6)) ** 6 * k * (fouille > 0.05 ? 0 : 1); scintille(x, hx, hy, 26 * e, 0.8 * e, '#ffffff'); }
      if (file > 0 && vole < 0.1) for (let i = 1; i < 9; i++) { const q = clamp(file - i * 0.06); halo(x, lerp(ox, CAPE[0], q), lerp(oy, CAPE[1], q), 16 - i, coul, 0.35 * (1 - i / 9)); }
      if (vole > -0.05) gerbe(x, vole + 0.05, { x: CAPE[0], y: CAPE[1], n: 46, rayon: [14, 70], couleurs: [coul, '#ffffff'], duree: 0.8, gros: 4 });
      // la fouille : la caisse s'embrase, des étincelles jaillissent
      if (fouille > 0.02) { halo(x, FOND[0], FOND[1], 110, coul, 0.34 * fouille); rais(x, t * 3, { x: FOND[0], y: FOND[1], L: 190, n: 9, couleur: coul, coeur: '#ffffff', a: 1.1 * fouille, ouverture: 2 }); for (let i = 0; i < 44; i++) { const q = boucle(t * (1 + 0.8 * hash(i, 2)) + hash(i, 3), 1); pixel(x, FOND[0] + (hash(i, 4) - 0.5) * (90 + 90 * q), FOND[1] + 8 - 95 * q + 70 * q * q, rgba(i % 3 ? coul : '#ffffff', fouille * Math.sin(q * Math.PI)), i % 4 ? 1 : 2); } }
      if (sorti > 0) gerbe(x, sorti, { x: OBJET[0], y: OBJET[1] + 30, n: 70, rayon: [30, 130], couleurs: [coul, '#ffffff'], angle: -Math.PI / 2, ecart: 2.6, duree: 1, chute: 50, gros: 3 });
      // le faisceau du garde
      if (guet > 0.01) { const a = lerp(2.25, 2.95, 0.5 - 0.5 * Math.cos(inv(GARDE[0], GARDE[1], u) * TAU)); const gx = 560; const gy = 88; for (const [o, f] of [[0.17, 0.12], [0.1, 0.14], [0.04, 0.16]]) { const g = x.createRadialGradient(gx, gy, 6, gx, gy, 430); g.addColorStop(0, rgba('#ffd090', f * guet * 1.6)); g.addColorStop(0.5, rgba('#ffb050', f * guet * 0.8)); g.addColorStop(1, rgba('#ffb050', 0)); x.fillStyle = g; x.beginPath(); x.moveTo(gx, gy); x.arc(gx, gy, 430, a - o, a + o); x.fill(); } halo(x, gx, gy, 26, '#ffd090', 0.6 * guet); for (let i = 0; i < 26; i++) { const d = 40 + 340 * hash(i, 7); const b = a + (hash(i, 8) - 0.5) * 0.26; pixel(x, gx + Math.cos(b) * d, gy + Math.sin(b) * d, rgba('#ffe8c0', 0.55 * guet * Math.max(0, p(3 + hash(i, 9) * 4, i)))); } }
      poussiere(x, t, { x: 320, y: 330, l: 620, h: 280, n: 34, couleurs: ['#8a6aff', '#6ab0ff'], vy: -8, a: 0.4, graine: 9 });
    });
    if (fouille > 0.05 && u > TIRE[0] - 0.9) grain(c, (x) => converge(x, t, { x: FOND[0], y: FOND[1] - 10, n: 36, rayon: [20, 110], couleurs: [coul, '#ffffff'], vitesse: 1.2, a: 0.6 * fouille }));
    c.restore();
    flash(c, 0.13 * eclat, coul);
  },
};
