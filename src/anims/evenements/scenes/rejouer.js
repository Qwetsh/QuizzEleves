// Relance orbitale — on relance le dé et on avance du résultat.
// Scène peinte : le dé culbute le long de l'orbite (ses faces peintes, en vrai volume), se pose, compte ses points, puis s'élance sur ses jets d'or.
import decor from '../../../assets/anims/rejouer/decor.webp';
import calques from '../../../assets/anims/rejouer/calques.webp';
import cartes from '../../../assets/anims/rejouer/cartes.png';
import plan from '../../../assets/anims/rejouer/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, anneauSol, poussiere } from '../effets.js';
import { halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, rgba } from '../kit.js';

const P = creerPeinture('rejouer', { decor, calques, cartes, plan });
const CYCLE = 6.4; const LANCE = 0.1; const POSE = 1.85; const ELAN = 2.35; const FUITE = 5.6;
const DX = 411.6; const DY = 143.3; const COTE = 104.9; // centre et arête du dé peint
const LX = 284; const LY = 311; const LOIN = Math.hypot(DX - LX, DY - LY); const DIR = Math.atan2(DY - LY, DX - LX); // le limbe d'où partent les jets
const POINTS = [[360.9, 127.5], [351.5, 162.2], [389.8, 157.8], [378.7, 187.5]]; const ETOILE = [433.8, 104.4];

// l'orbite peinte (px de travail) : [x, y, taille du dé]
const TRAJET = [[728, 822, 0.1], [800, 900, 0.34], [735, 1000, 0.48], [560, 1005, 0.56], [400, 945, 0.58], [250, 850, 0.54], [142, 710, 0.45], [122, 600, 0.38], [180, 495, 0.35], [300, 390, 0.37], [450, 325, 0.44], [600, 292, 0.54], [750, 300, 0.72], [884, 378, 0.94]];
const ANNEAU = [[700, 292], [870, 306], [1060, 400], [1185, 488], [1242, 600], [1248, 680], [1222, 760], [1150, 850], [1000, 950], [850, 1002], [700, 1033], [520, 1037]];
function courbe(pts, q) { // Catmull-Rom, en unités de scène
  const n = pts.length - 1; const f = clamp(q) * n; const i = Math.min(n - 1, Math.floor(f)); const u = f - i; const p = (j) => pts[clamp(j, 0, n)];
  return p(0).map((_, d) => { const a = p(i - 1)[d]; const b = p(i)[d]; const c = p(i + 1)[d]; const e = p(i + 2)[d]; return (0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u * u * u)) / (d < 2 ? 2.25 : 1); });
}
const avance = (u) => ease.outCube(inv(LANCE, POSE, u)); // part du trajet déjà parcourue

/* ── Le dé en volume : un cube vu sans perspective, exactement dans la pose peinte quand la culbute s'éteint ── */
const mul = (A, B) => { const R = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j]; return R; };
const rx = (a) => { const c = Math.cos(a); const s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
const ry = (a) => { const c = Math.cos(a); const s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
const M0 = [-0.627, 0.729, -0.246, -0.607, -0.251, 0.754, -0.488, -0.637, -0.595];
// origine, axe u, axe v (repère du cube), normale, texture
const FACES = [
  [[0.5, -0.5, -0.5], [-1, 0, 0], [0, 0, 1], [0, -1, 0], 'face4'], [[0.5, -0.5, -0.5], [0, 1, 0], [-1, 0, 0], [0, 0, -1], 'face1'], [[-0.5, -0.5, -0.5], [0, 1, 0], [0, 0, 1], [-1, 0, 0], 'face5'],
  [[-0.5, 0.5, -0.5], [1, 0, 0], [0, 0, 1], [0, 1, 0], 'face5'], [[-0.5, -0.5, 0.5], [1, 0, 0], [0, 1, 0], [0, 0, 1], 'face4'], [[0.5, 0.5, -0.5], [0, -1, 0], [0, 0, 1], [1, 0, 0], 'face1']];
const app = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];
function cube(c, x, y, s, r, a) {
  const M = mul(rx(r * 15.2), mul(ry(-r * 9.5), M0)); const k = plan.calques; const S = COTE * s;
  for (const [o, u, v, n, nom] of FACES) {
    const N = app(M, n); if (N[2] <= 0.02) continue;
    const O = app(M, o); const U = app(M, u); const V = app(M, v); const q = k[nom]; const l = q.l / 2.25; const e = S / l;
    c.save(); c.globalAlpha *= a; c.transform(U[0] * e, U[1] * e, V[0] * e, V[1] * e, x + O[0] * S, y + O[1] * S);
    c.fillStyle = '#0a1a20'; c.fillRect(l * 0.03, l * 0.03, l * 0.94, l * 0.94);
    P.pose(c, nom, { px: q.x, py: q.y, x: 0, y: 0, reflet: ['#ffc45a', 0.3 * clamp(N[1]) * clamp(r * 6)] });
    const ombre = clamp(0.62 - 0.75 * (-0.45 * N[0] - 0.62 * N[1] + 0.64 * N[2])) * clamp(r * 8); // le flanc opposé à la lumière s'assombrit
    if (ombre > 0.02) { c.fillStyle = rgba('#01070b', ombre); c.fillRect(l * 0.02, l * 0.02, l * 0.96, l * 0.96); }
    c.restore();
  }
}

// traînée d'or : des brins fins qui suivent l'orbite, comme les jets de la peinture
function trainee(x, u, a) {
  const pas = 0.016; const pts = []; for (let j = 0; j < 26; j++) { const v = u - j * pas; if (v < LANCE) break; pts.push(courbe(TRAJET, avance(v))); }
  if (pts.length < 3) return;
  halo(x, pts[0][0], pts[0][1], 75 * pts[0][2] + 20, '#ffae2e', 0.6 * a);
  for (let b = 0; b < 9; b++) {
    const e = (b - 4) / 4; const coul = b === 4 ? '#fff0b8' : b % 2 ? '#ffb52e' : '#ff8a14'; x.lineWidth = b === 4 ? 4 : 2 + 2 * hash(b, 7);
    for (let j = 1; j < pts.length; j++) {
      const k = j / 26; if (hash(b * 31 + Math.floor((u - j * pas) * 40), 5) < k * 0.5) continue;
      const [x0, y0, s0] = pts[j - 1]; const [x1, y1, s1] = pts[j]; const L = Math.hypot(x1 - x0, y1 - y0) || 1; const nx = -(y1 - y0) / L; const ny = (x1 - x0) / L; const d0 = e * 40 * s0 * (1 - k * 0.7); const d1 = e * 40 * s1 * (1 - k * 0.7);
      x.strokeStyle = rgba(coul, a * (1 - k) ** 1.5 * (b === 4 ? 1 : 0.85)); x.beginPath(); x.moveTo(x0 + nx * d0, y0 + ny * d0); x.lineTo(x1 + nx * d1, y1 + ny * d1); x.stroke();
    }
  }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.36, pose: 3,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const impact = u - POSE; const choc = impact > 0 ? Math.exp(-impact * 4.5) : 0; const jet = u - ELAN; const coup = jet > 0 ? Math.exp(-jet * 3) : 0;
    const fuite = inv(FUITE, FUITE + 0.62, u); const gaz = jet > 0 ? ease.out(inv(0, 0.28, jet)) * (1 - inv(0.75, 1, fuite)) : 0; const r = 1 - avance(u);
    // où est le dé : sur l'orbite, posé, ramassé vers le limbe, puis lancé jusqu'à sa place peinte ; enfin il file
    let [x, y, s] = courbe(TRAJET, avance(u)); let d = 0; // d = écart à la place peinte, le long des jets
    const [rx0, ry0] = courbe(TRAJET, 1);
    if (u >= POSE) { const k = jet > 0 ? ease.outBack(inv(0, 0.5, jet)) : -0.22 * ease.inOut(inv(ELAN - 0.28, ELAN, u)); d = ease.in(fuite) * 560; x = lerp(rx0, DX, k) + Math.cos(DIR) * d; y = lerp(ry0, DY, k) + Math.sin(DIR) * d; s = lerp(0.94, 1, clamp(k)) * (1 + 0.1 * cloche(inv(0, 0.3, impact))) * (1 - 0.35 * fuite); }
    const pos = inv(0, 0.5, jet); const vol = Math.sin(t * 1.9) * 2.2 * pos; x += vol * 0.6 + bruit(t * 26, 3) * 0.9 * gaz; y += vol + bruit(t * 26, 4) * 0.9 * gaz;
    const [sx, sy] = secousse(t, 5 * choc + 4.5 * coup + 3 * fuite * (1 - fuite));
    const cam = { zoom: 1.05 + 0.012 * Math.sin(t * 0.4) + 0.02 * coup, dx: Math.sin(t * 0.23) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    const flamb = 0.88 + 0.16 * bruit(t * 17, 9) + 0.08 * Math.sin(t * 5.3); const limbe = 0.16 + 0.05 * Math.sin(t * 2.2) + 0.5 * Math.exp(-u * 5) + gaz * (0.8 * flamb + 0.12 * coup);

    P.decor(c, t, { ...cam, vie: 0.9, periode: 9, lumiere: 1 + 0.14 * choc + 0.16 * coup, teinte: [1 + 0.25 * gaz * 0.3, 1, 1], zones: { 1: 0.95 + 0.3 * Math.sin(t * 0.9), 2: 0.95 + 0.3 * Math.sin(t * 0.8 + 2), 3: 1.1 + 0.15 * Math.sin(t * 0.6) }, frissons: { 1: 1.2, 2: 1.2 },
      ondes: [...(impact > 0 && impact < 0.8 ? [[rx0, ry0, 30 + 300 * impact, 11 * (1 - impact / 0.8)]] : []), ...(jet > 0 && jet < 0.9 ? [[LX, LY, 30 + 400 * jet, 15 * (1 - jet / 0.9)]] : [])] });

    // comète : elle repasse régulièrement, le long de sa traîne peinte
    const km = boucle(t - 2, 5.3) / 1.9; if (km < 1) { c.save(); cadrer(c, cam); P.pose(c, 'comete', { dx: lerp(95, -95, km) * 0.913, dy: lerp(95, -95, km) * -0.408, a: 1.25 * cloche(km) }); c.restore(); }
    for (let i = 0; i < 12; i++) { c.save(); cadrer(c, cam, 1.1 + 0.3 * (i % 4)); P.pose(c, `roche${i}`, { dx: Math.sin(t * 0.3 + i * 1.7) * 4 + 5 * coup, dy: Math.cos(t * 0.26 + i * 2.3) * 5 - 2 * coup, ang: Math.sin(t * 0.21 + i) * 0.3, reflet: ['#ffb040', 0.12 * gaz + 0.3 * coup + 0.25 * choc] }); c.restore(); }

    c.save(); cadrer(c, cam);
    P.pose(c, 'eclat', { a: limbe });
    grain(c, (g) => {
      // perles de lumière qui courent sur l'orbite
      for (let i = 0; i < 7; i++) { const or = i % 2 === 0; const q = boucle(t * (or ? 0.09 : 0.075) + i / 7, 1); for (let j = 0; j < 9; j++) { const [px, py] = courbe(or ? TRAJET : ANNEAU, q - j * 0.006); pixel(g, px, py, rgba(or ? '#ffc860' : '#a8fff0', 0.9 * (1 - j / 9) * cloche(q) ** 0.5), j ? 1 : 2); } }
      if (jet > 0) { gerbe(g, jet, { x: LX, y: LY, n: 70, angle: DIR, ecart: 2.6, rayon: [50, 230], couleurs: ['#ffd36a', '#fff2c0', '#ff9a2a'], duree: 1.2 }); }
      if (u < 0.9) gerbe(g, u - 0.02, { x: 323, y: 366, n: 34, angle: -0.5, ecart: 2.4, rayon: [20, 110], couleurs: ['#ffd36a', '#fff2c0'], duree: 0.8 });
    });
    if (gaz > 0) {
      // les jets s'étirent du limbe jusqu'au dé, où qu'il soit
      const loin = Math.hypot(x - LX, y - LY) / LOIN; const ax = Math.atan2(y - LY, x - LX);
      P.pose(c, 'jets', { px: LX, py: LY, etire: [ax, clamp(loin * (0.5 + 0.5 * inv(0, 0.28, jet)) * (1 + 0.025 * bruit(t * 21, 2)), 0.2, 4.5)], a: gaz * (1.05 * flamb + 0.12 * coup) });
      grain(c, (g) => { for (let i = 0; i < 44; i++) { const q = boucle(t * (0.9 + 0.9 * hash(i, 1)) + hash(i, 2), 1); const e = (hash(i, 3) - 0.5) * 84; const px = lerp(x - Math.cos(ax) * 46, LX, q) - Math.sin(ax) * e * (1 - 0.5 * q); const py = lerp(y - Math.sin(ax) * 46, LY, q) + Math.cos(ax) * e * (1 - 0.5 * q); pixel(g, px, py, rgba(i % 3 ? '#ffd36a' : '#fff6d8', gaz * cloche(q)), i % 5 ? 1 : 2); } });
    }
    if (u > LANCE && u < POSE + 0.35) grain(c, (g) => trainee(g, u, clamp(r * 5 + 0.1) * inv(LANCE, LANCE + 0.15, u)));

    if (fuite < 1 && s > 0.02 && u > LANCE) {
      const peint = clamp(1 - (r - 0.0015) / 0.008); // la culbute s'éteint : le dé peint prend le relais
      grain(c, (g) => { halo(g, x, y, 105 * s, '#ffb22a', 0.16 + 0.22 * gaz + 0.4 * choc); if (impact > 0) { anneauSol(g, inv(0, 0.8, impact), { x, y, r: 175, aplat: 0.55, couleur: '#ffd98a', a: 0.7 }); gerbe(g, impact, { x, y, n: 50, rayon: [55, 190], couleurs: ['#ffd36a', '#fff6d0', '#7fe8dc'], duree: 0.9, depart: 30 }); } });
      if (peint < 1) { if (r > 0.02) { const [qx, qy, qs] = courbe(TRAJET, avance(u - 0.03)); cube(c, qx, qy, qs, 1 - avance(u - 0.03), 0.3); } cube(c, x, y, s, r, 1); }
      if (peint > 0) {
        const ang = Math.sin(t * 1.3) * 0.02 * pos + bruit(t * 9, 5) * 0.012 * gaz + 0.05 * Math.sin(impact * 16) * Math.exp(-impact * 6);
        const o = { px: DX, py: DY, x, y, s, ang };
        P.pose(c, 'aura', { ...o, a: peint * (0.5 + 0.5 * pos) * (1 - fuite) }); P.pose(c, 'de', { ...o, a: peint, reflet: ['#ffcf70', 0.4 * choc + 0.28 * coup + 0.3 * fuite + 0.06 * gaz] });
        // les points s'allument un par un, puis l'étoile
        const place = (px, py) => { const q = Math.cos(ang); const w = Math.sin(ang); const e = (px - DX) * s; const f = (py - DY) * s; return [x + e * q - f * w, y + e * w + f * q]; };
        if (fuite < 0.9) grain(c, (g) => {
          POINTS.forEach(([px, py], i) => { const q = impact - 0.06 - i * 0.1; if (q <= 0) return; const [hx, hy] = place(px, py); const e = Math.exp(-q * 7); halo(g, hx, hy, (16 + 14 * e) * s, '#ffb62e', (0.28 + 0.06 * Math.sin(t * 4 + i) + 0.7 * e) * (1 - fuite), 'net'); });
          const q = impact - 0.5; if (q > 0) { const [hx, hy] = place(...ETOILE); const e = Math.exp(-q * 4); const v = 0.55 + 0.25 * Math.sin(t * 2.7); halo(g, hx, hy, 40 * s, '#ffa51e', (0.16 * v + 0.35 * e) * (1 - fuite)); scintille(g, hx, hy, (12 + 20 * e + 4 * v) * s, (0.12 * v + 0.5 * e) * (1 - fuite), '#ffdf9a', 0.12); }
        });
      }
    }
    grain(c, (g) => { scintille(g, LX, LY, 12 + 8 * gaz + 22 * coup, 0.22 * limbe + 0.3 * coup, '#ffd98a', 0.3); poussiere(g, t, { x: 350, y: 250, l: 420, h: 300, n: 26, couleurs: ['#ffcf70', '#7fe0d4'], vy: -9, vx: 8, a: 0.35 + 0.35 * gaz }); });
    c.restore();
    flash(c, 0.1 * choc + 0.16 * coup, '#ffcf80');
  },
};
