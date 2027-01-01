// Permutation quantique — deux vaisseaux plongent dans les courbes de lumière, se croisent au centre et ressortent à la place l'un de l'autre.
// Scène peinte : les quatre vaisseaux (avant / après) et leurs flammes sont découpés ; anneaux et courbes vivent dans le décor.
import decor from '../../../assets/anims/echange/decor.webp';
import calques from '../../../assets/anims/echange/calques.webp';
import cartes from '../../../assets/anims/echange/cartes.png';
import plan from '../../../assets/anims/echange/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, converge, anneauSol, poussiere } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, rgba } from '../kit.js';

const P = creerPeinture('echange', { decor, calques, cartes, plan });
const CYCLE = 4.4; const CHARGE = 0.95; const ARRIVEE = 2.35; const MILIEU = (CHARGE + ARRIVEE) / 2; // une permutation toutes les 4,4 s
const CX = 318.7; const CY = 229.8; // le croisement
const CYAN = '#3fe9ff'; const VIOLET = '#b65cff';
// les quatre anneaux : centre (px de travail / 2,25), et les deux trajets peints, d'un vaisseau à l'autre
const ANNEAU = { hg: [149.8, 149.8, 1], hd: [488, 149.8, 2], bg: [149.3, 330.7, 3], bd: [488.9, 330.7, 4] };
const chemin = (pts) => {
  const q = pts.map(([x, y]) => [x / 2.25, y / 2.25]); const liste = []; let L = 0;
  for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < 8; j++) {
    const [a, b, d, e] = [q[Math.max(0, i - 1)], q[i], q[i + 1], q[Math.min(q.length - 1, i + 2)]]; const u = j / 8;
    const f = (n) => 0.5 * (2 * b[n] + (d[n] - a[n]) * u + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * u * u + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * u ** 3);
    const pt = [f(0), f(1)]; if (liste.length) { const pr = liste[liste.length - 1]; L += Math.hypot(pt[0] - pr[0], pt[1] - pr[1]); } liste.push([pt[0], pt[1], L]);
  }
  const fin = q[q.length - 1]; const pr = liste[liste.length - 1]; liste.push([fin[0], fin[1], L + Math.hypot(fin[0] - pr[0], fin[1] - pr[1])]);
  const total = liste[liste.length - 1][2];
  return (k) => { const d = clamp(k) * total; let i = 1; while (i < liste.length - 1 && liste[i][2] < d) i++; const a = liste[i - 1]; const b = liste[i]; const u = (d - a[2]) / (b[2] - a[2] || 1); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
};
const NAVIRES = [
  { de: 'hd', vers: 'bg', coul: VIOLET, voie: chemin([[1054, 342], [1000, 348], [950, 362], [900, 380], [850, 405], [800, 443], [750, 490], [717, 517], [690, 548], [650, 592], [600, 640], [550, 680], [500, 703], [440, 728], [388, 744]]) },
  { de: 'hg', vers: 'bd', coul: CYAN, voie: chemin([[379, 342], [440, 350], [500, 362], [560, 383], [600, 412], [650, 452], [700, 500], [717, 517], [750, 552], [800, 603], [850, 653], [900, 690], [950, 715], [1000, 732], [1048, 744]]) },
];
const sens = (nom) => (nom[1] === 'g' ? 1 : -1); // à gauche le nez pointe à droite, et inversement
const avance = (u) => ease.inOut(inv(CHARGE, ARRIVEE, u));

// un vaisseau et sa flamme, solidaires
function navire(c, t, nom, o, gaz, reflet) {
  const [px, py] = P.centre(nom);
  P.pose(c, `feu_${nom}`, { px, py, ...o, a: (o.a ?? 1) * gaz * (0.88 + 0.22 * bruit(t * 26, nom.charCodeAt(0) + nom.charCodeAt(1))) });
  P.pose(c, nom, { px, py, ...o, reflet });
}

export default {
  peinte: true, charger: P.charger, lueur: 0.42, pose: 2.5,
  dessine(c, t) {
    const n = Math.floor(t / CYCLE); const u = t - n * CYCLE; const aller = n % 2 === 0; const k = avance(u); const vole = u > CHARGE && u < ARRIVEE;
    const charge = u < CHARGE ? ease.in(inv(0.1, CHARGE, u)) : vole ? 1 : 1 - ease.out(inv(ARRIVEE, ARRIVEE + 1, u));
    const choc = u > MILIEU ? Math.exp(-(u - MILIEU) * 4) : 0; const pose = u > ARRIVEE ? Math.exp(-(u - ARRIVEE) * 3.2) : 0; const croise = cloche(inv(MILIEU - 0.25, MILIEU + 0.25, u));
    const [sx, sy] = secousse(t, 5 * choc + 2 * pose + 0.6 * charge);
    const cam = { zoom: 1.04 + 0.01 * Math.sin(t * 0.37) + 0.02 * croise, dx: Math.sin(t * 0.23) * 4 + sx, dy: 6 + Math.cos(t * 0.19) * 3 + sy };
    const departs = NAVIRES.map((v) => (aller ? v.de : v.vers)); const zones = {};
    for (const [nom, [, , i]] of Object.entries(ANNEAU)) { const part = departs.includes(nom); zones[i] = 0.86 + 0.1 * Math.sin(t * 2.2 + i * 1.7) + (part ? 0.55 * charge * (1 - k) : 0.45 * charge * k + 0.7 * pose); }
    const flot = 0.9 + 0.1 * Math.sin(t * 3) + 0.45 * charge; zones[5] = flot; zones[6] = flot; zones[7] = 0.9 + 0.1 * Math.sin(t * 5) + 0.1 * croise;
    P.decor(c, t, { ...cam, vie: 0.9, zones, periode: 1.1, coulee: (aller ? 1 : -1) * ease.inOut(clamp(u / 0.5)) * ease.inOut(clamp((CYCLE - u) / 0.5)),
      ondes: [...(u > MILIEU && u < MILIEU + 1.1 ? [[CX, CY, 20 + 400 * ease.out((u - MILIEU) / 1.1), 8 * (1 - (u - MILIEU) / 1.1)]] : [])] });
    c.save(); cadrer(c, cam, 1.08);

    // l'énergie qui court : sur les anneaux, puis le long des courbes dans le sens de l'échange
    grain(c, (x) => {
      for (const [nom, [ax, ay, i]] of Object.entries(ANNEAU)) {
        const coul = nom === 'hg' || nom === 'bd' ? CYAN : VIOLET; const actif = departs.includes(nom) ? charge * (1 - k) : Math.max(charge * k, pose);
        for (let j = 0; j < 34; j++) { const a = hash(j, i) * TAU + t * (0.5 + 0.5 * hash(j, i + 9)) * sens(nom) * (1 + 0.15 * (j % 3)); const e = 0.97 + 0.16 * hash(j, i + 4) * (j % 2 ? 1 : 1.4); pixel(x, ax + Math.cos(a) * 28.6 * (1 + (e - 1) * 2), ay + Math.sin(a) * 64.5 * e, rgba(j % 4 ? coul : '#f2fbff', (0.25 + 0.55 * actif) * (0.6 + 0.4 * Math.sin(t * 7 + j))), j % 7 ? 1 : 2); }
        if (departs.includes(nom) && u < CHARGE + 0.2) converge(x, t, { x: ax, y: ay, n: 26, rayon: [40, 90], aplat: 1.5, couleurs: [coul, '#ffffff'], vitesse: 1.1, a: 0.75 * charge, graine: i * 7 });
        if (pose > 0.02 && !departs.includes(nom)) { halo(x, ax, ay, 110, coul, 0.5 * pose); for (const d of [0, 0.14]) anneauSol(x, (u - ARRIVEE - d) / 0.9, { x: ax, y: ay, r: 62, aplat: 2.1, couleur: coul, a: 0.9, ep: 2 }); gerbe(x, u - ARRIVEE, { x: ax, y: ay, n: 46, rayon: [30, 115], couleurs: [coul, coul, '#ffffff'], duree: 0.9, graine: i * 11 }); }
      }
      for (const { voie, coul } of NAVIRES) for (let j = 0; j < 30; j++) { const q = boucle((aller ? 1 : -1) * t * (0.16 + 0.1 * hash(j, 61)) + hash(j, 62), 1); const [qx, qy] = voie(0.08 + 0.84 * q); pixel(x, qx + (hash(j, 63) - 0.5) * 16, qy + (hash(j, 64) - 0.5) * 16, rgba(j % 3 ? coul : '#ffffff', (0.35 + 0.5 * charge) * cloche(q)), j % 5 ? 1 : 2); }
      poussiere(x, t, { x: 320, y: 240, l: 620, h: 460, n: 34, couleurs: ['#7fd8ff', '#c79bff'], vy: -5, a: 0.5, graine: 5 });
    });

    // au départ, l'empreinte du vaisseau se dissipe ; l'anneau d'en face reste vide jusqu'à l'arrivée
    NAVIRES.forEach((v, i) => {
      const part = aller ? v.de : v.vers; const va = aller ? v.vers : v.de; const tr = (h) => (bruit(t * 9, h) > 0.72 ? 3 * bruit(t * 40, h + 1) : 0);
      const reste = 0.6 * (1 - ease.out(inv(CHARGE, CHARGE + 0.35, u)));
      if (u >= CHARGE && reste > 0.01) navire(c, t, part, { a: reste, dx: tr(i), dy: Math.sin(t * 1.3 + i) * 1.5 }, 0.55, [v.coul, 0.3]);
      if (u >= ARRIVEE) navire(c, t, va, { dy: Math.sin(t * 1.3 + i) * 1.5, dx: -sens(va) * 7 * pose * Math.cos((u - ARRIVEE) * 9), s: 1 + 0.08 * pose }, 0.95 + 0.6 * pose, [v.coul, 0.08 + 0.2 * pose]);
      if (u < CHARGE) { const q = bruit(t * 34, 30 + i) * charge; navire(c, t, part, { dy: Math.sin(t * 1.3 + i) * 1.5 + q * 1.6, dx: -sens(part) * 9 * charge + q * 1.2 }, 0.95 + 0.6 * charge, [v.coul, 0.08 + 0.12 * charge]); }
    });

    // le vol : traînée de lumière, puis le vaisseau, qui se retourne en entrant dans l'anneau d'en face
    if (u > CHARGE) grain(c, (x) => {
      for (const { voie, coul } of NAVIRES) for (let j = 0; j < 40; j++) {
        const ka = avance(u - j * 0.016); const kb = avance(u - (j + 1) * 0.016); if (ka - kb < 1e-4 || ka > 0.999) continue; const f = 1 - j / 40; const [ax, ay] = voie(aller ? ka : 1 - ka); const [bx, by] = voie(aller ? kb : 1 - kb);
        x.lineCap = 'butt'; for (const [l, al, co] of [[22, 0.14, coul], [10, 0.3, coul], [3, 0.7, '#ffffff']]) { x.strokeStyle = rgba(co, al * f * f); x.lineWidth = l * (0.4 + 0.6 * f) * (1 - 0.35 * croise); x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); }
        if (j % 2) pixel(x, bx + (hash(j, n + 71) - 0.5) * 34 * (1 - f * 0.6), by + (hash(j, n + 72) - 0.5) * 34 * (1 - f * 0.6), rgba(j % 3 ? coul : '#ffffff', f));
      }
    });
    if (vole) NAVIRES.forEach((v, i) => {
      const part = aller ? v.de : v.vers; const s0 = sens(part); const [vx, vy, th] = v.voie(aller ? k : 1 - k); const dir = aller ? th : th + Math.PI;
      const pique = clamp(Math.min(k, 1 - k) * 7); const a0 = s0 > 0 ? dir : dir + Math.PI; const ang = Math.atan2(Math.sin(a0), Math.cos(a0)) * pique; const vite = cloche(k);
      const demi = Math.cos(Math.PI * ease.inOut(inv(0.9, 1, k)));
      grain(c, (x) => halo(x, vx, vy, 52, v.coul, 0.22 + 0.12 * vite));
      navire(c, t, part, { x: vx, y: vy, ang, sx: demi, s: 1.12 + (i ? 0.22 : 0.04) * cloche(k), etire: [dir, 1 + 0.16 * vite] }, 1.2, [v.coul, 0.1]);
    });

    grain(c, (x) => {
      halo(x, CX, CY, 20 + 50 * croise, '#9fb4ff', 0.1 + 0.08 * croise); if (croise > 0) scintille(x, CX, CY, 22 * croise, 0.3 * croise, '#dfe6ff', 0);
      if (u > MILIEU) { for (const d of [0, 0.1]) anneauSol(x, (u - MILIEU - d) / 0.7, { x: CX, y: CY, r: 120, aplat: 1, couleur: d ? VIOLET : CYAN, a: 0.55 }); gerbe(x, u - MILIEU, { x: CX, y: CY, n: 90, rayon: [40, 190], couleurs: [CYAN, VIOLET, '#ffffff'], duree: 1, graine: 3 + n }); }
    });
    c.restore();
    flash(c, 0.06 * choc, '#b9c6ff');
  },
};
