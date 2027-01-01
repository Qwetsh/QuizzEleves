// Poussée inverse — recule de 2 cases : le cuirassé force contre la nappe d'énergie, un front d'onde le frappe de face et le refoule.
// Scène peinte : la nappe bleue coule vraiment depuis son foyer, les débris filent avec elle ; vaisseaux et rochers sont découpés dans l'image.
import decor from '../../../assets/anims/recul/decor.webp';
import calques from '../../../assets/anims/recul/calques.webp';
import cartes from '../../../assets/anims/recul/cartes.png';
import plan from '../../../assets/anims/recul/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe } from '../effets.js';
import { halo, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, parcours, rgba } from '../kit.js';

const P = creerPeinture('recul', { decor, calques, cartes, plan });
const CYCLE = 4.6; const TIR = 1.5; // l'onde frappe à 1,5 s, puis toutes les 4,6 s
const FX = 543; const FY = 216.5; // foyer de l'onde
const AX = 0.978; const AY = -0.208; // axe du cuirassé, proue vers le haut à droite
const NEZ = [446, 216]; const [CX, CY] = P.centre('cuirasse');

// le vaisseau gagne du terrain, encaisse, recule d'un coup, puis se remet à pousser
function decalage(u) {
  if (u < TIR) return lerp(-30, 16, ease.inOut(u / TIR));
  if (u < TIR + 0.75) return lerp(16, -64, ease.outCube(inv(TIR, TIR + 0.75, u)));
  return lerp(-64, -30, ease.inOut(inv(TIR + 0.75, CYCLE, u)));
}

// débris emportés par la nappe : chacun est à sa place peinte à t = 0, puis file en grossissant ; il renaît près du foyer
const FILENT = [6, 7, 9, 10, 12, 13, 14, 15, 16, 17, 18, 19].map((n, i) => {
  const [x, y] = P.centre(`roche${n}`); const r = Math.hypot(x - FX, y - FY); return { nom: `roche${n}`, r, a: Math.atan2(y - FY, x - FX), age0: ((r - 50) / 590) ** (1 / 1.5), v: 0.055 + 0.035 * hash(i, 2), i };
});
const DERIVENT = [[0, 1], [1, 0.9], [2, 0.5], [3, 0.8], [4, 0.9], [11, 0.5]]; // gros rochers, sensibles au souffle
const LOIN = [5, 8, 20]; // hors de la nappe

// front d'onde : un rideau de filets d'un pixel qui s'ouvre depuis le foyer et s'éteint avant de quitter la nappe
const PORTEE = 340;
function front(x, k, a, graine) {
  if (k <= 0 || k >= 1 || a <= 0) return; const r = 46 + (PORTEE - 46) * k;
  for (let i = 0; i < 190; i++) {
    const v = (hash(i, graine) + hash(i, graine + 1)) - 1; const an = Math.PI + v * 1.05; const d = r - 30 * hash(i, graine + 2) ** 2 + 5 * Math.sin(v * 9 + graine); const ca = Math.cos(an); const sa = Math.sin(an); const n = 3 + Math.floor(7 * hash(i, graine + 3) * (0.5 + k));
    const f = a * (1 - v * v * 0.6) * (0.35 + 0.6 * hash(i, graine + 4)); for (let j = 0; j < n; j++) pixel(x, FX + ca * (d + j * 1.9), FY + sa * (d + j * 1.9), rgba(i % 4 ? '#35c4ff' : '#c8f6ff', f * (1 - j / n)), i % 7 || j ? 1 : 2);
  }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.25, pose: 1.05,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const o = u - TIR; const charge = cloche(inv(TIR - 0.75, TIR + 0.2, u)); const choc = o > 0 ? Math.exp(-o * 3) : 0; const off = decalage(u);
    const flux = parcours(t, [[0, 1]], { debut: TIR - 0.05, periode: CYCLE, duree: 0.9, ampli: 2.4 }); const lutte = inv(0.3, TIR, u) * (o < 0 ? 1 : 0);
    const [sx, sy] = secousse(t, 6.5 * choc + 0.7 * lutte);
    const cam = { zoom: 1.05 + 0.012 * Math.sin(t * 0.37) + 0.012 * charge, dx: Math.sin(t * 0.23) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    const kf = inv(-0.28, 0.85, o); const souffle = 1 + 0.12 * Math.sin(t * 2.6) + 0.06 * bruit(t * 8, 3);
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 0.96 + 0.1 * charge + 0.1 * choc, coulee: 1, periode: 1.15, zones: { 1: [0.66, 0.84, 0.92].map((k) => souffle * (k + 0.28 * charge)), 2: souffle + 0.45 * charge, 3: 1 + 0.25 * Math.sin(t * 1.7) },
      ondes: kf > 0 && kf < 1 ? [[FX, FY, 60 + (PORTEE - 60) * kf, 15 * (1 - kf)]] : [] });

    LOIN.forEach((n, i) => { c.save(); cadrer(c, cam, 0.9); P.pose(c, `roche${n}`, { dx: Math.sin(t * 0.3 + i * 2) * 3, dy: Math.cos(t * 0.27 + i) * 3, ang: Math.sin(t * 0.2 + i * 1.4) * 0.2 }); c.restore(); });

    c.save(); cadrer(c, cam, 1.05);
    // traits de lumière qui fusent du foyer, et le front de l'onde qui passe DERRIÈRE le vaisseau
    grain(c, (x) => {
      for (let i = 0; i < 60; i++) {
        const q = boucle(hash(i, 2) + flux.d * 0.3 * (0.7 + 0.6 * hash(i, 3)), 1); const a = Math.PI + (hash(i, 1) - 0.5) * 2; const r = 34 + 380 * q ** 1.35; const l = 6 + 24 * q * (1 + flux.v * 0.2); const ca = Math.cos(a); const sa = Math.sin(a);
        x.strokeStyle = rgba(i % 3 ? '#5cc6ff' : '#e6fbff', 0.55 * Math.sin(q * Math.PI) * (1 - 0.6 * q) * (0.6 + 0.2 * flux.v)); x.lineWidth = 1.34; x.beginPath(); x.moveTo(FX + ca * r, FY + sa * r); x.lineTo(FX + ca * (r + l), FY + sa * (r + l)); x.stroke();
      }
      halo(x, FX, FY, 60 + 50 * charge, '#5cc4ff', 0.08 + 0.3 * charge); front(x, kf, (1 - kf) ** 0.8, 1);
    });

    // débris au fil de la nappe (petits d'abord)
    for (const d of FILENT) {
      const age = boucle(d.age0 + (flux.d) * d.v, 1); const r = 50 + 590 * age ** 1.5;
      P.pose(c, d.nom, { x: FX + Math.cos(d.a) * r, y: FY + Math.sin(d.a) * r, s: clamp(0.25 + 0.75 * (r / d.r), 0.3, 1.5), ang: Math.sin(t * 0.7 + d.i) * 0.25, a: clamp(age * 9) * clamp((1 - age) * 9), reflet: ['#7fd4ff', 0.25 * choc] });
    }
    const pousse = (x, y) => { const d = Math.hypot(x - FX, y - FY); const k = o - d / 900; return k > 0 ? 26 * Math.exp(-k * 1.1) * (1 - Math.exp(-k * 7)) : 0; };
    for (const [n, k] of DERIVENT) {
      const [x, y] = P.centre(`roche${n}`); const d = Math.hypot(x - FX, y - FY) || 1; const p = pousse(x, y) * k + Math.sin(t * 0.4 + n) * 4;
      P.pose(c, `roche${n}`, { dx: ((x - FX) / d) * p, dy: ((y - FY) / d) * p + Math.cos(t * 0.5 + n * 2) * 2.5, ang: Math.sin(t * 0.25 + n) * 0.12 - p * 0.004, reflet: ['#7fd4ff', 0.35 * choc] });
    }

    // les escorteurs forcent eux aussi, et sont refoulés un peu après
    for (let i = 0; i < 3; i++) {
      const [x, y] = P.centre(`escorte${i}`); const re = 0.1 + 0.07 * (2 - i); const e = decalage(boucle(t - re, CYCLE)) * (0.7 + 0.12 * i); const sec = bruit(t * 24, 30 + i) * 2.2 * choc;
      const q = { px: x, py: y, x: x + e * 0.91 + sec, y: y - e * 0.42 + Math.sin(t * 1.5 + i * 2) * 2.5 + sec, ang: Math.sin(t * 1.1 + i * 2) * 0.03 + 0.16 * cloche(inv(re, re + 0.8, o)) * (i % 2 ? -1 : 1) };
      P.pose(c, `feu${i}`, { ...q, a: (o > re && o < re + 0.5 ? 0.35 : 1) * (0.95 + 0.3 * bruit(t * 26, 40 + i)) }); P.pose(c, `escorte${i}`, { ...q, reflet: ['#9fe0ff', 0.4 * choc] });
    }

    // le cuirassé : ses réacteurs toussent sous le choc, sa proue se cabre
    const tousse = choc > 0.25 && hash(Math.floor(t * 22), 5) > 0.5 ? 0.3 : 1; const gaz = (u < TIR ? 0.85 + 0.45 * inv(0.2, TIR, u) : 0.45 + 0.5 * inv(0.5, 1.8, o)) * tousse;
    const vx = off * AX + bruit(t * 30, 7) * (1.1 * lutte + 3 * choc); const vy = off * AY + Math.sin(t * 1.2) * 2.5 + bruit(t * 30, 8) * (1.1 * lutte + 3 * choc);
    const q = { px: CX, py: CY, x: CX + vx, y: CY + vy, ang: Math.sin(t * 0.9) * 0.01 - 0.055 * cloche(inv(0, 0.9, o)) + 0.02 * lutte };
    P.pose(c, 'feu', { ...q, a: gaz * (1 + 0.25 * bruit(t * 24, 9)) }); P.pose(c, 'cuirasse', { ...q, reflet: ['#6fd0ff', 0.32 * choc + 0.1 * charge] });
    grain(c, (x) => {
      for (const [hx, hy, r] of [[117, 266, 46], [142, 259, 40], [139, 300, 44]]) halo(x, hx + vx, hy + vy, r, '#3fb4ff', 0.34 * gaz);
      for (let i = 0; i < 46; i++) { const k = boucle(t * (1.1 + hash(i, 61)) + hash(i, 62), 1); const l = 8 + 150 * k; pixel(x, 118 + vx - l * 0.975, 268 + vy + (hash(i, 63) - 0.35) * 44 + l * 0.2 + (hash(i, 64) - 0.5) * 20 * k, rgba(i % 3 ? '#4fc0ff' : '#f0fcff', (1 - k) * gaz * 0.9), i % 4 ? 1 : 2); }
      // l'onde s'écrase sur la proue : bouclier en écailles, éclats rejetés vers l'arrière
      const nx = NEZ[0] + vx; const ny = NEZ[1] + vy;
      if (o > 0 && o < 1.2) {
        const b = Math.exp(-o * 4.2);
        // l'écran de proue se tend comme une peau sous le coup, puis éclate en filaments
        for (let i = 0; i < 70; i++) { const v = hash(i, 71) * 2 - 1; const an = v * 1.25 - 0.2; const R = 26 + 20 * ease.outCube(clamp(o / 0.5)) + 7 * hash(i, 72); const hx = nx - 16 + Math.cos(an) * R; const hy = ny + 2 + Math.sin(an) * R * 1.9; pixel(x, hx, hy, rgba(i % 3 ? '#8fdcff' : '#ffffff', b * (1 - v * v * 0.5) * (0.5 + 0.5 * hash(i, Math.floor(t * 24)))), i % 3 ? 1 : 2); }
        halo(x, nx, ny, 100, '#7fd2ff', 0.55 * b); gerbe(x, o, { x: nx, y: ny, n: 90, rayon: [50, 190], angle: Math.PI, ecart: 3.3, duree: 0.95, couleurs: ['#bfeeff', '#5ab8ff', '#ffffff', '#ffc06a'], graine: 3 });
      }
    });
    c.restore();

    c.save(); cadrer(c, cam, 1.7); P.pose(c, 'proue', { dx: 5 + Math.sin(t * 0.31) * 2, dy: 4 + Math.cos(t * 0.27) * 2, reflet: ['#7fd4ff', 0.22 * choc] }); c.restore();
    flash(c, choc * 0.08, '#4fc4ff');
  },
};
