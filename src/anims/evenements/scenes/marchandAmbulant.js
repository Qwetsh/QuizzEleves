// Marchand interstellaire — objets à prix réduit, parfois légendaires : le vaisseau-boutique freine, déroule son auvent, s'illumine, et le marchand salue.
// Scène peinte : vaisseau éteint, auvent (ondulé par lames), guirlande, robot, lanternes et trois objets découpés ; l'éclairage de l'échoppe est un calque de lumière.
import decor from '../../../assets/anims/marchandAmbulant/decor.webp';
import calques from '../../../assets/anims/marchandAmbulant/calques.webp';
import cartes from '../../../assets/anims/marchandAmbulant/cartes.png';
import plan from '../../../assets/anims/marchandAmbulant/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { gerbe, rais, anneauSol, poussiere } from '../effets.js';
import { TAU, halo, scintille, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, rgba } from '../kit.js';

const P = creerPeinture('marchandAmbulant', { decor, calques, cartes, plan });
const ARRIVE = 1.25; const AUVENT = 1.15; const LUMIERE = 1.5; const ROBOT = 1.75; const SALUT = 6.2;
const LEGENDE = 3.5; const CYCLE = 4.6;                 // éclat « légendaire », tour à tour sur trois objets
const CX = 310; const CY = 250;                         // pivot du vaisseau
// objets vedettes : calque, couleur de leur lueur, instant d'apparition
const OBJETS = [['orbe', '#ff6ae8', 1.95], ['fiole', '#6aff7a', 2.1], ['cube', '#b46aff', 2.25]];
// lanternes de l'échoppe : elles s'allument l'une après l'autre
const LAMPES = [[228, 217, 1.5], [249, 223, 1.58], [284, 200, 1.66], [362, 210, 1.74], [292, 292, 1.82], [449, 260, 1.9]];
// devant le robot : ce qui est posé sur le comptoir ne doit pas être recouvert quand il surgit
const COMPTOIR = [[271, 190], [369, 190], [369, 289], [340, 286], [321, 288], [320, 297], [297, 297], [297, 288], [293, 281], [287, 284], [283, 293], [271, 293]];

/** L'auvent se déroule de haut en bas et ondule : peint par lames verticales. */
function auvent(c, t, k) {
  if (k <= 0) return;
  for (let x = 228; x < 470; x += 8) {
    const haut = lerp(124, 145, clamp((x - 236) / 168)); const u = (x - 228) / 242;
    c.save(); c.beginPath(); c.rect(x, 100, 8.4, 120); c.clip(); P.pose(c, 'auvent', { px: x, py: haut, sy: k, dy: k * 1.5 * Math.sin(t * 2.6 - u * 9) * (0.3 + 0.7 * u) + 5 * (1 - k) * Math.sin(u * Math.PI) }); c.restore();
  }
}
function guirlande(c, t, vent) {
  for (let x = 212; x < 396; x += 6) { const u = (x - 212) / 184; c.save(); c.beginPath(); c.rect(x, 50, 6.3, 90); c.clip(); P.pose(c, 'guirlande', { dy: Math.sin(u * Math.PI) * (1.6 * Math.sin(t * 1.5) + vent * 9 * Math.sin(t * 9 - u * 4)) + 1.1 * Math.sin(t * 4.2 + u * 14) * Math.sin(u * Math.PI), dx: 0 }); c.restore(); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 3.05,
  dessine(c, t) {
    const kA = ease.outCube(inv(0, ARRIVE, t)); const vit = 1 - kA; const frein = cloche(inv(0.25, ARRIVE + 0.1, t)); const reste = clamp(t - ARRIVE + 0.4);
    const px = 620 * vit + 4 * Math.sin(t * 0.37) * reste - 7 * Math.exp(-Math.max(0, t - ARRIVE) * 3) * Math.sin(Math.max(0, t - ARRIVE) * 9); const py = 5 * Math.sin(t * 0.95) * reste; const ang = 0.05 * frein + 0.01 * Math.sin(t * 0.7) * reste;
    const allume = clamp(inv(LUMIERE, LUMIERE + 0.45, t)) * (t < LUMIERE + 0.35 ? (hash(Math.floor(t * 24), 3) > 0.4 ? 1 : 0.35) : 1); const plein = ease.inOut(inv(LUMIERE, LUMIERE + 0.9, t));
    const n = t < LEGENDE ? -1 : Math.floor((t - LEGENDE) / CYCLE); const u = n < 0 ? -1 : t - LEGENDE - n * CYCLE; const vedette = n < 0 ? -1 : n % 3; const leg = u >= 0 ? ease.inOut(inv(0, 0.45, u)) * (1 - ease.inOut(inv(1.9, 2.5, u))) : 0;
    const cam = { zoom: 1.04 + 0.025 * (1 - ease.inOut(inv(0.2, 2, t))) + 0.007 * Math.sin(t * 0.26), dx: Math.sin(t * 0.17) * 4, dy: Math.cos(t * 0.21) * 3 };
    P.decor(c, t, { ...cam, vie: 1, lumiere: 1, frissons: { 1: 1.3, 2: 1.3, 3: 1.2 }, zones: { 1: 1 + 0.15 * Math.sin(t * 0.6), 2: 1 + 0.18 * Math.sin(t * 0.7 + 2), 3: 1 + 0.15 * Math.sin(t * 0.5 + 4) } });
    c.save(); cadrer(c, cam, 1.06);

    // traînées de vitesse, puis poussière d'étoiles
    grain(c, (x) => {
      if (vit > 0.02) for (let i = 0; i < 34; i++) { const y = 60 + hash(i, 1) * 360; const L = 130 * vit * (0.4 + hash(i, 2)); const x0 = boucle(hash(i, 3) * 800 + t * 900, 800) - 80; for (let s = 0; s < L; s += 4) pixel(x, x0 + s, y, rgba(i % 3 ? '#9ad8ff' : '#ffe0b0', 0.55 * vit * (1 - s / L)), 1); }
      poussiere(x, t, { x: 320, y: 240, l: 640, h: 460, n: 36, couleurs: ['#8fc8ff', '#e0b0ff', '#ffffff'], vy: -4, vx: 5, a: 0.5, graine: 21 });
    });

    c.save(); c.translate(CX + px, CY + py); c.rotate(ang); c.translate(-CX, -CY);
    // le réacteur pousse à l'arrivée, ronronne ensuite
    const feu = 0.82 + 0.16 * bruit(t * 14, 2); P.pose(c, 'reacteur', { px: 597, py: 251, sx: 1 + 1.5 * vit + 0.1 * bruit(t * 11, 4), a: feu + 0.9 * vit });
    P.pose(c, 'vaisseau'); P.pose(c, 'feux', { a: 0.85 + 0.15 * Math.sin(t * 2.3) + 0.6 * frein });
    const chaud = allume * (1.08 + 0.05 * bruit(t * 6, 5) + 0.03 * Math.sin(t * 1.9)); P.pose(c, 'echoppe', { a: chaud });
    guirlande(c, t, vit); // fanions, chahutés par le freinage

    // pièces accrochées : elles partent en avant au freinage, puis se balancent
    const bal = (f, ph, amp) => amp * Math.sin(t * f + ph) - 0.5 * frein + 0.34 * Math.exp(-Math.max(0, t - ARRIVE) * 1.6) * Math.sin(Math.max(0, t - ARRIVE) * 6.5) * (t > ARRIVE ? 1 : 0);
    const lu = plein * (0.88 + 0.12 * bruit(t * 7, 8));
    P.pose(c, 'banniere', { px: 155, py: 266, ang: 0.3 * bal(1.1, 1, 0.07), sy: 1 + 0.012 * Math.sin(t * 2.2), sx: 1 + 0.02 * Math.sin(t * 1.6) }); P.pose(c, 'tapis', { px: 331, py: 322, ang: 0.3 * bal(1.2, 2.5, 0.06), sy: 1 + 0.015 * Math.sin(t * 2), sx: 1 + 0.01 * Math.sin(t * 1.5) });
    const af = bal(1.35, 0, 0.055); const ap = bal(1.15, 2, 0.05); const ag = 0.7 * bal(1.5, 4, 0.05);
    P.pose(c, 'plante', { px: 530, py: 314, ang: ap }); P.pose(c, 'fanal', { px: 108, py: 318, ang: af });

    // le marchand surgit de derrière le comptoir et salue
    const kr = ease.outBack(inv(ROBOT, ROBOT + 0.5, t)); const q = t < ROBOT + 0.3 ? -1 : boucle(t - ROBOT - 0.3, SALUT); const salut = q < 0 ? 0 : clamp(Math.min(q / 0.2, (2 - q) / 0.3));
    if (kr > 0) {
      c.save(); c.beginPath(); COMPTOIR.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip();
      const r = { px: 318, py: 300, dy: 92 * (1 - kr) + 0.9 * Math.sin(t * 1.7) - 1.5 * salut * Math.abs(Math.sin(t * 5.5)), ang: 0.014 * Math.sin(t * 1.1) + 0.03 * salut * Math.sin(t * 5.5) };
      P.pose(c, 'robot', { ...r, reflet: ['#ffb860', 0.04 * leg] }); P.pose(c, 'bras', { px: 336, py: 263, dy: r.dy, dx: -Math.sin(r.ang) * -37, ang: r.ang + 0.06 * Math.sin(t * 1.3) + salut * (0.06 + 0.3 * Math.sin(t * 11)), reflet: ['#ffb860', 0.04 * leg] }); c.restore();
    }
    P.pose(c, 'globe', { px: 476, py: 190, ang: ag, reflet: ['#5ab4ff', 0.1 + 0.1 * Math.sin(t * 1.9)] });
    OBJETS.forEach(([nom, coul, t0], i) => { if (i !== vedette || leg <= 0) P.pose(c, nom, { py: P.centre(nom)[1] + 14, s: ease.outBack(inv(t0, t0 + 0.35, t)), reflet: [coul, 0.06 + 0.07 * Math.sin(t * 2 + i * 2)] }); });
    const deroule = clamp(0.1 + 0.9 * ease.outBack(inv(AUVENT, AUVENT + 0.65, t)), 0, 1.07); auvent(c, t, deroule);

    grain(c, (x) => {
      // rétrofusées
      if (frein > 0.02) for (let i = 0; i < 70; i++) { const k = boucle(t * 3 + hash(i, 41), 1); const [ex, ey, d] = i % 2 ? [20, 284, 0] : [34, 312, 14]; pixel(x, ex - 95 * frein * k, ey + d * k + (hash(i, 42) - 0.5) * (6 + 20 * k), rgba(k < 0.3 ? '#ffffff' : '#7ad0ff', 0.9 * (1 - k) * frein), i % 3 ? 2 : 1); }
      if (frein > 0.02) { halo(x, 18, 286, 30, '#8ad8ff', 0.8 * frein); halo(x, 32, 312, 24, '#8ad8ff', 0.6 * frein); }
      // lanternes : elles prennent une à une, puis vacillent
      for (const [lx, ly, t0] of LAMPES) { const k = clamp(inv(t0, t0 + 0.12, t)); if (k <= 0) continue; halo(x, lx, ly, 34, '#ffa63e', k * (0.3 + 0.07 * bruit(t * 7, lx)) + 0.7 * Math.exp(-(t - t0) * 5)); gerbe(x, t - t0, { x: lx, y: ly, n: 12, rayon: [8, 30], couleurs: ['#fff2c0', '#ffb04a'], duree: 0.6, graine: Math.floor(lx) }); }
      halo(x, 108 - Math.sin(af) * 36, 318 + Math.cos(af) * 36, 46, '#ffa030', 0.24 + 0.34 * lu); halo(x, 476 - Math.sin(ag) * 42, 190 + Math.cos(ag) * 42, 32, '#3a9aff', 0.24 + 0.08 * Math.sin(t * 2.2));
      poussiere(x, t, { x: 325, y: 255, l: 300, h: 120, n: 34, couleurs: ['#ffd88a', '#fff2c8', '#ffb050'], vy: -8, a: 0.75 * plein, graine: 7 });
      OBJETS.forEach(([nom, coul, t0], i) => { const [ox, oy] = P.centre(nom); const k = inv(t0, t0 + 0.2, t); if (k > 0) { halo(x, ox, oy, 28, coul, 0.22 * k + 0.06 * Math.sin(t * 2.3 + i * 2)); gerbe(x, t - t0, { x: ox, y: oy, n: 22, rayon: [10, 44], couleurs: ['#ffffff', coul], duree: 0.7, graine: 60 + i }); } });
      for (let i = 0; i < 26; i++) { const k = boucle(t * (1.2 + hash(i, 71)) + hash(i, 72), 1); pixel(x, 598 + (50 + 130 * vit) * k, 251 + (hash(i, 73) - 0.5) * 30 * (1 - k * 0.6), rgba(i % 3 ? '#4ab4ff' : '#e8f8ff', 0.8 * (1 - k)), i % 4 ? 1 : 2); }
    });

    // l'objet légendaire quitte l'étal, grandit et rayonne
    if (leg > 0) {
      const [nom, coul] = OBJETS[vedette]; const [ax, ay] = P.centre(nom); const vx = lerp(ax, lerp(ax, 320, 0.22), leg); const vy = ay - 30 * leg + 2.5 * Math.sin(t * 2.4) * leg; const s = 1 + 0.95 * leg; const eclat = Math.exp(-Math.abs(u - 0.5) * 4);
      grain(c, (x) => { halo(x, vx, vy, 74 * leg, '#ffb43c', 0.5 * leg); rais(x, t, { x: vx, y: vy, L: 130, n: 13, ouverture: TAU, ang: t * 0.35, couleur: '#ffc04a', coeur: '#fff4cc', a: 1.9 * leg, base: 14, large: 0.085, graine: 7 }); });
      P.pose(c, nom, { x: vx, y: vy, s, ang: 0.09 * Math.sin(t * 2.1) * leg, reflet: ['#fff0c0', 0.1 * leg + 0.4 * eclat] });
      grain(c, (x) => {
        gerbe(x, u - 0.4, { x: vx, y: vy, n: 80, rayon: [30, 120], couleurs: ['#fff6da', '#ffcf5a', coul], duree: 1.1, graine: 80 + n }); anneauSol(x, (u - 0.4) / 0.9, { x: vx, y: vy, r: 110, aplat: 1, couleur: '#ffd36a', a: 0.8 });
        for (let i = 0; i < 6; i++) { const w = boucle(t * 0.9 + i / 6, 1); const b = i * 2.4; scintille(x, vx + Math.cos(b) * 36, vy + Math.sin(b) * 34, 10 * Math.sin(w * Math.PI), leg * Math.sin(w * Math.PI), '#fff2b8', 0); }
      });
    }
    c.restore(); c.restore();
  },
};
