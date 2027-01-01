// Glyphe astral — la rune gravée dans un monolithe se rallume trait après trait, puis sa lame de lumière se détache de la pierre et s'enchante.
// Scène peinte : la lumière de la rune a été séparée de la pierre, morceau par morceau ; éclats de roche, pilier et falaise flottent à part.
import decor from '../../../assets/anims/runeMysterieuse/decor.webp';
import calques from '../../../assets/anims/runeMysterieuse/calques.webp';
import cartes from '../../../assets/anims/runeMysterieuse/cartes.png';
import plan from '../../../assets/anims/runeMysterieuse/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, courant, poussiere } from '../effets.js';
import { TAU, halo, eclair, flash, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('runeMysterieuse', { decor, calques, cartes, plan });
const CX = 320.9; const CY = 229.3; const PI = Math.PI; // centre de la rune
const FIN = 2.1; const CYCLE = 6.4; const ENVOL = 0.45; const ENCHANTE = 1.75; const RETOUR = 4.1; const RENTRE = 5.1; // rune complète ; puis, dans chaque cycle, la lame s'envole, s'enchante, rentre
// l'ordre du tracé : [calque, début, fin, genre de tracé, rayon de la lumière]
const TRACE = [['axe', 0.3, 1.1, 'descend', 0], ['haut', 0.45, 0.85, 'tour', 32], ['croissants', 0.65, 1.0, 'ecarte', 55], ['cercle', 0.8, 1.35, 'tour', 52], ['etoile', 1.15, 1.5, 'ouvre', 40], ['arcs', 1.1, 1.6, 'tour', 73], ['grands', 1.3, 1.85, 'tour', 120], ['noeuds', 1.5, 1.95, 'fondu', 113], ['traits', 1.65, FIN, 'fondu', 150]];
const NOEUDS = [[207.5, 235], [432, 235], [238, 173], [402, 173], [321, 115]];
const FLAMMES = [[165, 105, '#c56bff'], [470, 145, '#3fc4ff'], [497, 240, '#ff6be8'], [465, 380, '#48b8ff'], [150, 325, '#35a8ff']];

// dessine un morceau de rune, entier ou en train de se graver ; renvoie les têtes du tracé
function morceau(c, [nom, d, f, genre], t, o) {
  const k = ease.inOut(inv(d, f, t)); if (k <= 0) return [];
  if (k >= 1 || genre === 'fondu') { P.pose(c, nom, { ...o, a: o.a * k }); return []; }
  let tetes = []; const cy = nom === 'haut' ? 115 : CY; c.save(); c.beginPath();
  if (genre === 'descend') { const y = lerp(48, 408, k); c.rect(0, 0, 640, y); tetes = [[CX, y]]; }
  else if (genre === 'ecarte') { const l = 8 + 54 * k; c.rect(CX - l, 0, l * 2, 480); tetes = [[CX - l, 160 - 12 * k], [CX + l, 160 - 12 * k]]; }
  else if (genre === 'ouvre') c.arc(CX, CY, 4 + 44 * k, 0, TAU);
  else { const a = k * PI; c.moveTo(CX, cy); c.arc(CX, cy, 400, -PI / 2 - a, -PI / 2 + a); c.closePath(); const r = TRACE.find((q) => q[0] === nom)[4]; tetes = [-1, 1].map((s) => [CX + s * Math.sin(a) * r, cy - Math.cos(a) * r]); }
  c.clip(); P.pose(c, nom, o); c.restore();
  return tetes;
}

export default {
  peinte: true, charger: P.charger, lueur: 0.27, pose: 2.5,
  dessine(c, t) {
    const trace = inv(0.3, FIN, t); const u = t > FIN ? boucle(t - FIN, CYCLE) : -1; const feu = t > FIN ? t - FIN : -1; const allume = feu >= 0 ? Math.exp(-feu * 2.6) : 0;
    const env = u < 0 ? 0 : ease.inOut(inv(ENVOL, ENCHANTE, u)) * (1 - ease.inOut(inv(RETOUR, RENTRE, u))); const e = u - ENCHANTE; const choc = u >= 0 && e > 0 ? Math.exp(-e * 2.6) : 0; const ench = u < 0 ? 0 : inv(ENCHANTE - 0.1, ENCHANTE + 0.25, u) * (1 - inv(RENTRE - 0.25, RENTRE, u));
    const rentre = u > RENTRE ? Math.exp(-(u - RENTRE) * 4) : 0;
    const [sx, sy] = secousse(t, 3 * allume + 4 * choc + 1.5 * rentre);
    const cam = { zoom: 1.05 + 0.014 * Math.sin(t * 0.33) + 0.014 * env, dx: Math.sin(t * 0.22) * 5 + sx, dy: Math.cos(t * 0.18) * 4 + sy };
    const fl = (i) => 0.72 + 0.3 * trace + 0.28 * bruit(t * 7, 10 + i) + 0.5 * allume + 0.3 * choc;
    P.decor(c, t, { ...cam, vie: 0.9, lumiere: 1 + 0.1 * allume, zones: { 1: fl(0), 2: fl(1), 3: fl(2), 4: fl(3), 5: fl(4), 6: 1 + 0.18 * Math.sin(t * 1.3), 7: 1 + 0.2 * Math.sin(t * 1.1 + 2) }, frissons: { 1: 1.5, 2: 1.5, 3: 1.6, 4: 0.9, 5: 0.9 },
      tourbillon: { x: 86.7, y: 149, r: 15, angle: 1.5, aspire: 0.02, periode: 7, aplat: 0.56, incl: 0.49 }, ondes: [...(feu >= 0 && feu < 1.1 ? [[CX, CY, 60 + 420 * ease.out(feu / 1.1), 13 * (1 - feu / 1.1)]] : []), ...(u >= 0 && e > 0 && e < 1 ? [[CX, CY, 30 + 380 * e, 11 * (1 - e)]] : [])] });

    const roche = (i, prof, amp) => { const [x, y] = P.centre(`eclat${i}`); const d = Math.hypot(x - CX, y - CY); const p = 7 * (allume + choc); c.save(); cadrer(c, cam, prof); P.pose(c, `eclat${i}`, { dx: ((x - CX) / d) * p + Math.sin(t * 0.37 + i * 1.7) * amp, dy: ((y - CY) / d) * p + Math.cos(t * 0.45 + i * 2.3) * amp, ang: Math.sin(t * 0.24 + i * 1.3) * 0.16, reflet: ['#a88bff', 0.3 * (allume + choc)] }); c.restore(); };
    for (const i of [0, 1, 9, 10, 12, 13, 14, 15, 16]) roche(i, 0.9, 3);

    // — le monolithe et sa rune, portés par la même houle —
    c.save(); cadrer(c, cam, 1.12); const by = Math.sin(t * 0.9) * 3.5; c.translate(CX, CY + by); c.rotate(Math.sin(t * 0.5) * 0.008); c.translate(-CX, -CY);
    grain(c, (x) => halo(x, CX, CY, 290, '#6a2bd6', 0.1 + 0.16 * trace + 0.25 * allume));
    P.pose(c, 'monolithe', { reflet: ['#9a78ff', 0.03 * trace + 0.24 * allume + 0.16 * choc + 0.16 * rentre] });
    const vague = u < 0 ? -1 : (u < ENCHANTE ? 1 - inv(0, ENVOL + 0.5, u) : u > RENTRE ? (u - RENTRE) / 0.9 : -1); // la lumière reflue vers le cœur, puis repart du cœur
    const tetes = [];
    for (const m of TRACE) {
      const b = vague >= 0 ? cloche(clamp((vague * 170 - m[4] + 40) / 80)) : 0; const souffle = 0.86 + 0.1 * Math.sin(t * 2.4 - m[4] * 0.03) + 0.06 * bruit(t * 9, m[4]);
      const partie = m[0] === 'axe' || m[0] === 'etoile' || m[0] === 'haut' ? 1 - 0.9 * Math.min(1, env * 4) : 1 - 0.52 * env; // la lame quitte la pierre ; le reste baisse d'un ton
      tetes.push(...morceau(c, m, t, { a: (souffle + 0.5 * b + 0.45 * allume) * partie }));
    }
    grain(c, (x) => {
      // têtes de tracé : la gravure s'enflamme
      tetes.forEach(([hx, hy], j) => { halo(x, hx, hy, 26, '#a06bff', 0.4); scintille(x, hx, hy, 8, 0.75, '#f0e6ff', t * 3); for (let i = 0; i < 16; i++) { const q = boucle(t * (2 + hash(i, 1)) + hash(i, 2 + j), 1); const a = hash(i, 3 + j + Math.floor(t * 2)) * TAU; pixel(x, hx + Math.cos(a) * 34 * q, hy + Math.sin(a) * 34 * q + 16 * q * q, rgba(i % 3 ? '#b48bff' : '#ffffff', 1 - q), i % 4 ? 1 : 2); } });
      NOEUDS.forEach(([x0, y0], i) => { const k = inv(i === 4 ? 0.8 : 1.7, i === 4 ? 1 : 2, t); halo(x, x0, y0, 24, '#5cb8ff', k * (0.3 + 0.2 * Math.sin(t * 3.2 + i * 1.7) + 0.4 * allume)); });
      if (feu > 0) gerbe(x, feu, { x: CX, y: CY, n: 110, rayon: [90, 270], duree: 1.2, depart: 30, couleurs: ['#c9a8ff', '#8fd0ff', '#ffffff'], graine: 4 });
      // arcs électriques qui lèchent le bord du rocher
      for (let i = 0; i < 5; i++) { const g = Math.floor(t * 9 + i * 0.37) * 7 + i; if (hash(g, 2) < 0.5 - 0.3 * trace) continue; const [fx, fy, coul] = FLAMMES[i]; const a = Math.atan2(fy - CY, fx - CX) + (hash(g, 3) - 0.5) * 0.7; const l = 34 + 46 * hash(g, 4); const x1 = fx - Math.cos(a) * 16; const y1 = fy - Math.sin(a) * 16; eclair(x, x1, y1, x1 + Math.cos(a - 0.5) * l, y1 + Math.sin(a - 0.5) * l - 14, g, { couleur: coul, ep: 1.4, profondeur: 4, branches: 0.5, a: 0.35 + 0.35 * trace }); }
    });

    // — la lame de lumière : elle sort de la pierre, pivote pointe en l'air, boit l'énergie des nœuds et s'embrase —
    if (env > 0.001) {
      const ang = lerp(0, PI + 0.5, ease.inOut(inv(ENVOL + 0.1, ENCHANTE, u))) * (u > RETOUR ? 1 - ease.inOut(inv(RETOUR, RENTRE, u)) : 1) + Math.sin(t * 1.1) * 0.03 * env; const s = 1 + 0.06 * env + 0.06 * choc; const x0 = CX + 8 * env; const y0 = CY + Math.sin(t * 1.5) * 4 * env; const ca = Math.cos(ang + PI / 2); const sa = Math.sin(ang + PI / 2);
      const boit = cloche(inv(ENVOL + 0.25, ENCHANTE + 0.35, u));
      grain(c, (x) => {
        for (let i = -3; i <= 3; i++) halo(x, x0 + ca * i * 44 * s, y0 + sa * i * 44 * s, 58, '#7a3dff', (0.12 + 0.12 * ench) * env);
        if (boit > 0) NOEUDS.forEach(([nx, ny], i) => { const k = ease.out(inv(ENVOL + 0.2 + i * 0.06, ENVOL + 0.7 + i * 0.06, u)); const a = i * 2.4 + t * 0.8; courant(x, t, [[nx, ny], [(nx + x0) / 2 + Math.cos(a) * 46, (ny + y0) / 2 + Math.sin(a) * 46], [x0, y0]], { couleur: i % 2 ? '#4fa8ff' : '#a05cff', coeur: '#f0e6ff', a: boit * 0.8, ep: 2, ampl: 5, n: 18, k, graine: i * 5 }); });
      });
      const o = { px: CX, py: CY, x: x0, y: y0, s, ang }; const a = Math.min(1, env * 5) * (1 + 0.22 * ench + 0.1 * Math.sin(t * 5) + 0.5 * choc);
      P.pose(c, 'axe', { ...o, a }); P.pose(c, 'haut', { ...o, a }); P.pose(c, 'etoile', { ...o, a });
      grain(c, (x) => {
        if (ench > 0) {
          for (let i = 0; i < 46; i++) { const q = boucle(t * (0.5 + 0.5 * hash(i, 31)) + hash(i, 32), 1); const d = (hash(i, 33) - 0.48) * 340 * s; const l = (hash(i, 34) - 0.5) * 16; pixel(x, x0 + ca * d - sa * l + Math.sin(t * 2 + i) * 5 * q, y0 + sa * d + ca * l - 46 * q, rgba(i % 3 ? '#c49bff' : '#ffffff', ench * Math.sin(q * PI)), i % 4 ? 1 : 2); }
          const g = boucle(t * 0.7, 1); const d = lerp(-150, 170, g) * s; scintille(x, x0 + ca * d, y0 + sa * d, 17 * Math.sin(g * PI), ench * 0.9, '#ffffff', t); // un éclat court le long de la lame
          halo(x, x0, y0, 60, '#5aa8ff', 0.1 * ench);
        }
        if (e > 0) { gerbe(x, e, { x: x0, y: y0, n: 130, rayon: [60, 250], duree: 1.1, depart: 20, couleurs: ['#d8b8ff', '#9ad4ff', '#ffffff', '#ff9df0'], graine: 9 }); halo(x, x0, y0, 190, '#9a6bff', 0.4 * choc); }
      });
    }
    c.restore();

    for (const i of [2, 3, 4, 5, 6, 7, 8, 11]) roche(i, 1.45, 5);
    c.save(); cadrer(c, cam, 1.9); const r2 = ['#8a7bff', 0.1 * trace + 0.4 * allume + 0.3 * choc]; P.pose(c, 'pilier', { dx: -3 + Math.sin(t * 0.3) * 2, dy: 5 + Math.cos(t * 0.26) * 3, reflet: r2 }); P.pose(c, 'falaise', { dx: 4 + Math.sin(t * 0.27 + 2) * 2, dy: 5 + Math.cos(t * 0.31) * 2, reflet: r2 }); c.restore();
    grain(c, (x) => poussiere(x, t, { x: 320, y: 250, l: 620, h: 420, n: 34, couleurs: ['#b48bff', '#7fd0ff'], vy: -12, a: 0.55 * (0.4 + 0.6 * trace) }));
    flash(c, 0.16 * allume + 0.14 * choc, '#a98bff');
  },
};
