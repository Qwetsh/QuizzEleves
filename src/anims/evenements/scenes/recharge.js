// Recharge de noyau — gagne 1 charge d'un de tes pouvoirs : l'énergie court dans les câbles, quatre canons foudroient le cristal, il se remplit et éclate de lumière.
// Scène peinte : la salle a été peinte éteinte, et chaque lumière de l'image (émetteur, arcs, cristal, jauge, halo) se rallume à son tour.
import decor from '../../../assets/anims/recharge/decor.webp';
import calques from '../../../assets/anims/recharge/calques.webp';
import cartes from '../../../assets/anims/recharge/cartes.png';
import plan from '../../../assets/anims/recharge/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, poussiere } from '../effets.js';
import { TAU, halo, eclair, flash, inv, ease, clamp, lerp, boucle, hash, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('recharge', { decor, calques, cartes, plan });
const VERT = '#1fff8e'; const CLAIR = '#c8ffe2'; const CYAN = '#2ee0ff';
const CX = 320; const CY = 262; const HAUT = 201; const BAS = 335; // le cristal
const REMPLI = [1.15, 2.25]; const PLEIN = 2.3; const CYCLE = 4.4; // remplissage, éclat, puis une surtension par cycle
// canons : câble (Bézier, du mur au culot), bouche, point frappé sur la cage, instant d'allumage, recul
const CANONS = [
  { c: [[75, -5], [4, 15], [18, 126], [93, 141]], b: [193, 191], v: [287, 256], t0: 0.3, r: [-0.86, -0.5] }, { c: [[565, -5], [636, 15], [622, 126], [547, 141]], b: [447, 191], v: [353, 256], t0: 0.45, r: [0.86, -0.5] },
  { c: [[44, 486], [-4, 422], [38, 392], [98, 384]], b: [197, 336], v: [254, 300], t0: 0.6, r: [-0.84, 0.54] }, { c: [[596, 486], [644, 422], [602, 392], [542, 384]], b: [443, 336], v: [386, 300], t0: 0.75, r: [0.84, 0.54] }];
const bez = (p, u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * p[0][i] + 3 * v * v * u * p[1][i] + 3 * v * u * u * p[2][i] + u * u * u * p[3][i]); };
// découpe rectangulaire d'un calque de lumière (remplissage du cristal, segments de la jauge)
function fenetre(c, x, y, l, h, nom, o) { c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip(); P.pose(c, nom, o); c.restore(); }

export default {
  peinte: true, charger: P.charger, lueur: 0.26, pose: 2.95,
  dessine(c, t) {
    const plein = ease.inOut(inv(REMPLI[0], REMPLI[1], t)); const apres = t - PLEIN; const cyc = apres > 0 ? boucle(apres, CYCLE) : -1;
    const surt = apres > 1 ? cloche(inv(1.5, 2.5, cyc)) : 0; const pouls = apres > 0 ? 0.5 + 0.5 * Math.sin(t * 5.2) : 0; const eclat = apres > 0 ? Math.exp(-apres * 3) : 0; const coup = apres > 2 ? Math.exp(-Math.abs(cyc - 2) * 5) : 0;
    const charges = CANONS.map((p) => inv(p.t0 + 0.35, p.t0 + 0.6, t)); const feu = inv(REMPLI[0] - 0.1, REMPLI[0], t);
    // chaque arc crépite à son rythme ; plein feu pendant le remplissage et les surtensions
    const crepite = CANONS.map((p, i) => { const g = Math.floor(t * 17 + i * 0.37); const h = hash(g, i + 3); const fort = t < PLEIN + 0.15 ? 1 : Math.max(surt, hash(Math.floor(t * 3.1 + i * 0.27), i + 9) > 0.35 ? 0.85 : 0.3); return feu * charges[i] * fort * (h > 0.16 ? 0.75 + 0.35 * h : 0.25); });
    const moyen = (crepite[0] + crepite[1] + crepite[2] + crepite[3]) / 4;
    const [sx, sy] = secousse(t, 5 * eclat + 2.2 * coup + 1.1 * feu * (t < PLEIN ? 1 : 0));
    const cam = { zoom: 1.038 + 0.008 * Math.sin(t * 0.31) + 0.012 * (1 - plein), dx: Math.sin(t * 0.23) * 3 + sx, dy: 5.2 + Math.cos(t * 0.19) * 1.6 + sy };
    const amb = 0.1 + 0.3 * plein + 0.1 * eclat + 0.08 * surt;
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1 + amb * 0.6, teinte: [1, 1 + 0.16 * plein, 1 + 0.05 * plein], zones: { 1: t < PLEIN ? 0.5 + 0.9 * (boucle(t * 2.4, 1) < 0.5 ? 1 : 0) : 0.9 + 0.2 * Math.sin(t * 2), 2: 0.95 + 0.35 * Math.sin(t * 2.3) },
      tourbillon: { x: 123.5, y: 242, r: 16, angle: 1.3, aspire: 0.02, periode: 8, aplat: 0.5, incl: 0.55 }, ondes: [...(apres > 0 && apres < 1.1 ? [[CX, CY, 50 + 480 * ease.out(apres / 1.1), 19 * (1 - apres / 1.1)]] : []), ...(apres > 2 && cyc > 2 && cyc < 2.8 ? [[CX, CY, 50 + 300 * (cyc - 2), 8 * (1 - (cyc - 2) / 0.8)]] : [])] });

    c.save(); cadrer(c, cam, 1);
    // lumière générale de la salle, puis câbles où courent les impulsions
    P.pose(c, 'halo', { a: 0.12 + plein * (0.66 + 0.1 * pouls) + 0.12 * moyen + 0.08 * eclat + 0.08 * surt });
    const trains = CANONS.map((p, i) => [inv(p.t0 - 0.28, p.t0 + 0.4, t), apres > 1 ? inv(0.75 + i * 0.1, 1.6 + i * 0.1, cyc) : 0]);
    CANONS.forEach((p, i) => { const passe = Math.max(...trains[i].map((u) => cloche(u))); P.pose(c, `cable${i}`, { a: 0.18 + 0.5 * charges[i] * (0.8 + 0.2 * Math.sin(t * 3 + i)) + 0.9 * passe }); });
    P.pose(c, 'emetteur', { a: 0.14 + plein * (0.72 + 0.12 * pouls) + 0.6 * eclat + 0.3 * surt }); P.pose(c, 'socle', { a: 0.14 + plein * (0.74 + 0.14 * pouls) + 0.6 * eclat + 0.3 * surt });
    P.pose(c, 'foudre', { a: inv(REMPLI[0] - 0.35, REMPLI[0], t) * (0.65 + 0.4 * hash(Math.floor(t * 19), 2)), sx: hash(Math.floor(t * 9), 5) > 0.5 ? 1 : -1, px: CX });
    P.pose(c, 'cage', { a: 0.08 + 0.18 * moyen + plein * (0.66 + 0.14 * pouls) + 0.3 * eclat + 0.25 * surt });
    // la jauge du socle : neuf voyants, un à un ; puis un balayage
    const voyants = plein * 9; for (let i = 0; i < 9; i++) { const on = clamp(voyants - i); const scan = apres > 0 ? cloche(clamp((boucle(t * 0.55, 1) * 13 - i) / 2)) : 0; if (on > 0) fenetre(c, 297.6 + i * 4.95, 455, 4.95, 26, 'jauge', { a: on * (0.85 + 0.9 * scan + 0.5 * eclat * (boucle(t * 9, 1) < 0.5 ? 1 : 0)) }); }

    // — le cristal se remplit par le bas —
    const niveau = lerp(BAS, HAUT, plein); const lum = 0.6 + 0.07 * pouls + 0.14 * eclat + 0.03 * surt; P.pose(c, 'cristal', { a: 0.07 + 0.12 * moyen * (1 - plein) });
    if (plein > 0) fenetre(c, 270, niveau, 100, 480, 'cristal', { a: lum });
    grain(c, (x) => {
      if (plein > 0 && plein < 1) { halo(x, CX, niveau, 42, CLAIR, 0.5); for (let i = -14; i <= 14; i++) { const l = 32 * clamp(Math.min(niveau - HAUT + 12, BAS - niveau + 12) / 32); const px = CX + (i / 14) * l; if (niveau < 266 || niveau > 294) pixel(x, px, niveau + Math.sin(t * 11 + i * 0.9) * 2.4, rgba(i % 3 ? CLAIR : '#ffffff', 0.85), 1); } }
      for (let i = 0; i < 20; i++) { const q = boucle(t * (0.35 + 0.4 * hash(i, 41)) + hash(i, 42), 1); const y = BAS - 8 - q * (BAS - HAUT - 14); if (y < niveau || (y > 264 && y < 296)) continue; pixel(x, CX + (hash(i, 43) - 0.5) * 46 * Math.min(1, (BAS - y) / 30), y, rgba(CLAIR, 0.75 * Math.sin(q * Math.PI)), 1); } // bulles de lumière dans le cristal
      halo(x, CX, CY, 150, VERT, 0.03 + plein * 0.03 + 0.08 * eclat + 0.05 * surt);
      // colonne d'énergie : grains qui montent du socle
      for (let i = 0; i < 26; i++) { const q = boucle(t * (0.6 + 0.6 * hash(i, 51)) + hash(i, 52), 1); pixel(x, CX + (hash(i, 53) - 0.5) * 50 * (1 - 0.5 * q), 402 - q * 44, rgba(i % 3 ? VERT : CLAIR, (0.25 + 0.7 * plein) * Math.sin(q * Math.PI)), i % 5 ? 1 : 2); }
    });

    // — les arcs : ceux de la peinture, doublés d'éclairs changeants —
    CANONS.forEach((p, i) => { if (crepite[i] > 0.02) P.pose(c, `arc${i}`, { a: crepite[i] * 1.05 }); });
    grain(c, (x) => CANONS.forEach((p, i) => {
      const a = crepite[i]; if (a < 0.03) return; const g = Math.floor(t * 17 + i * 0.37) * 5 + i; const vx = p.v[0] + (hash(g, 2) - 0.5) * 12; const vy = p.v[1] + (hash(g, 3) - 0.5) * 16;
      eclair(x, p.b[0], p.b[1], vx, vy, g, { couleur: hash(g, 7) > 0.72 ? CYAN : VERT, ep: 1.5, ecart: 0.34, profondeur: 5, branches: 0.5, a: a * 0.7 }); halo(x, vx, vy, 22, CLAIR, a * 0.5);
      for (let j = 0; j < 7; j++) { const q = boucle(t * (2.2 + hash(j, 61)) + hash(j, 62 + i), 1); const b = hash(j, 63 + i + Math.floor(t * 2)) * TAU; pixel(x, vx + Math.cos(b) * 26 * q, vy + Math.sin(b) * 26 * q + 12 * q * q, rgba(j % 2 ? CLAIR : VERT, a * (1 - q)), 1); }
    }));

    // — les canons : ils reculent à chaque décharge —
    CANONS.forEach((p, i) => {
      const k = 0.6 * crepite[i] * hash(Math.floor(t * 17 + i * 0.37), i + 20) + 1.6 * surt + 3.2 * Math.exp(-Math.max(0, t - REMPLI[0]) * 7) * feu; const o = { dx: p.r[0] * k, dy: p.r[1] * k };
      P.pose(c, `fut${i}`, { ...o, reflet: [VERT, 0.1 * charges[i] + 0.12 * plein + 0.35 * eclat] }); P.pose(c, `canon${i}`, { ...o, a: 0.1 + charges[i] * (0.72 + 0.14 * Math.sin(t * 4.2 + i * 1.4)) + 0.3 * crepite[i] + 0.3 * surt });
    });
    grain(c, (x) => {
      CANONS.forEach((p, i) => {
        if (crepite[i] > 0.03) halo(x, p.b[0], p.b[1], 24, CLAIR, 0.4 * crepite[i]);
        for (const u of trains[i]) { if (u <= 0 || u >= 1) continue; for (let j = 0; j < 15; j++) { const [px, py] = bez(p.c, clamp(u - j * 0.016)); pixel(x, px, py, rgba(j < 3 ? '#ffffff' : VERT, 1 - j / 15), j < 7 ? 2 : 1); if (j % 4 === 0) halo(x, px, py, 20 - j, VERT, 0.6 * (1 - j / 15)); } }
      });
      // éclat du plein
      if (apres > 0) { gerbe(x, apres, { x: CX, y: CY, n: 130, rayon: [80, 300], duree: 1.2, depart: 30, couleurs: [CLAIR, VERT, '#ffffff', CYAN], graine: 7 }); halo(x, CX, CY, 120, VERT, 0.12 * eclat); }
      if (apres > 2) gerbe(x, cyc - 2, { x: CX, y: CY, n: 50, rayon: [60, 170], duree: 0.9, depart: 34, couleurs: [CLAIR, VERT], graine: 17 });
      // petits cubes de lumière en orbite, comme ceux de la peinture
      for (let i = 0; i < 18; i++) { const b = hash(i, 71) * TAU + t * (0.16 + 0.25 * hash(i, 72)); const r = 104 + 72 * hash(i, 73); pixel(x, CX + Math.cos(b) * r, CY - 4 + Math.sin(b) * r * 0.86, rgba(i % 3 ? VERT : CLAIR, plein * (0.35 + 0.5 * Math.sin(t * (1.5 + 2 * hash(i, 74)) + i) ** 2)), i % 3 ? 1 : 2); }
      poussiere(x, t, { x: 320, y: 300, l: 560, h: 300, n: 26, couleurs: ['#2fbf7a', '#3fd0d8'], vy: -9, a: 0.35 });
    });
    c.restore();
    flash(c, 0.06 * eclat + 0.02 * coup, '#7dffc0');
  },
};
