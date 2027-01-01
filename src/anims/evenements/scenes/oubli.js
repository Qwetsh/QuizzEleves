// Trou noir de l'oubli — un vaisseau lutte, moteurs à fond, puis se fait aspirer en spirale par le trou noir : retour au départ.
// Scène peinte : le tourbillon de l'image tourne pour de vrai, les épaves et le vaisseau sont découpés dans la peinture.
import decor from '../../../assets/anims/oubli/decor.webp';
import calques from '../../../assets/anims/oubli/calques.webp';
import cartes from '../../../assets/anims/oubli/cartes.png';
import plan from '../../../assets/anims/oubli/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { TAU, halo, eclair, ondeChoc, flash, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, rgba, melange } from '../kit.js';

const P = creerPeinture('oubli', { decor, calques, cartes, plan });
const CX = 355.7; const CY = 236.7; const RH = 55; // centre et horizon du trou noir
const CYCLE = 7; const ENTREE = 1.1; const LACHE = 2.4; const AVALE = 5.05; // un vaisseau toutes les 7 s
const [VX, VY] = P.centre('vaisseau'); const VR = Math.hypot(VX - CX, VY - CY); const VA = Math.atan2(VY - CY, VX - CX);

// épaves : les petites tombent en spirale, les trois grosses dérivent au loin
const GROSSES = ['epave0', 'epave3', 'epave5'];
const PETITES = ['epave1', 'epave2', 'epave4', 'epave6', 'epave7', 'epave8', 'epave9', 'epave10', 'epave11', 'epave12', 'epave13'].map((nom, i) => {
  const [x, y] = P.centre(nom); return { nom, r: Math.hypot(x - CX, y - CY), a: Math.atan2(y - CY, x - CX), P: 15 + hash(i, 3) * 9, i };
});

function epave(c, e, t) {
  // à t = 0 chacune est exactement à sa place dans la peinture, puis descend ; elle revient ensuite du bord
  const rMax = Math.max(e.r * 1.25, 300); const age0 = Math.sqrt(Math.max(0, 1 - e.r / rMax)); const age = boucle(t / e.P + age0, 1);
  const r = rMax * (1 - age * age); const tour = (q) => 1.5 * ((rMax / Math.max(q, 30)) ** 0.8 - 1);
  const a = e.a - (tour(r) - tour(e.r)); const k = clamp((r - 20) / 110);
  if (r < 22) return;
  P.pose(c, e.nom, { x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r, s: 0.18 + 0.82 * clamp(r / e.r, 0, 1.1), ang: (a - e.a) * 1.3 + Math.sin(t * 0.5 + e.i) * 0.12 * k, a: clamp(age * 9) * clamp((r - 24) / 26), etire: [a, 1 + 0.9 * (1 - k)], reflet: ['#c58bff', 0.5 * (1 - k)] });
}

function matiere(x, t, appel) {
  // filaments de matière lumineuse qui s'enroulent vers l'horizon
  for (let i = 0; i < 130; i++) {
    const age = boucle(t * (0.1 + hash(i, 1) * 0.12) * (1 + appel * 0.5) + hash(i, 2), 1); const r = lerp(150 + hash(i, 4) * 170, RH - 4, age ** 1.5);
    const a = hash(i, 5) * TAU - 9 * (RH / r) ** 0.9 - t * 0.35; const chaud = clamp(1 - (r - RH) / 130); const al = clamp(age * 5) * (0.25 + 0.75 * chaud) * clamp((r - RH + 6) / 10);
    const L = 0.03 + 0.14 * chaud; x.strokeStyle = rgba(melange(i % 3 ? '#9a5bff' : '#ff9af2', '#fff2ff', chaud * 0.85), al); x.lineWidth = 2;
    x.beginPath(); x.arc(CX, CY, r, a, a + L * (1 + hash(i, 6))); x.stroke();
  }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 2.1,
  dessine(c, t) {
    const u = boucle(t, CYCLE); const chute = inv(LACHE, AVALE, u); const force = inv(ENTREE, LACHE, u) * (1 - chute); const coup = u - AVALE; const choc = coup > 0 ? Math.exp(-coup * 3.2) : 0;
    const [sx, sy] = secousse(t, 1.1 * force + 9 * choc);
    const cam = { zoom: 1.045 + 0.02 * Math.sin(t * 0.4) + 0.045 * ease.inOut(chute) * (1 - clamp(coup * 1.6)) , dx: Math.sin(t * 0.23) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    P.decor(c, t, { ...cam, vie: 0.7, lumiere: 1 + 0.3 * choc + 0.06 * Math.sin(t * 2.3), tourbillon: { x: CX, y: CY, r: RH, angle: 3.4, aspire: 0.34, periode: 4.5 }, ondes: coup > 0 && coup < 1.5 ? [[CX, CY, 40 + 520 * ease.out(coup / 1.5), 26 * (1 - coup / 1.5)]] : [] });
    c.save(); cadrer(c, cam);

    // les grosses épaves dérivent, attirées et tournant à peine
    GROSSES.forEach((nom, i) => { const [x, y] = P.centre(nom); const d = 5 * Math.sin(t * 0.31 + i * 2); P.pose(c, nom, { dx: ((CX - x) / 300) * d, dy: ((CY - y) / 300) * d + 2.5 * Math.sin(t * 0.5 + i), ang: 0.05 * Math.sin(t * 0.27 + i * 1.7), reflet: ['#d9a0ff', choc * 0.6] }); });
    for (const e of PETITES) epave(c, e, t);

    // le vaisseau : il entre, s'arc-boute, lâche, puis s'enroule autour du trou en s'étirant
    let vx = VX; let vy = VY; let ang = 0; let s = 1; let axe = VA; let et = 1; let vivant = 1; let gaz = 1;
    if (u < ENTREE) { const k = 1 - ease.outCube(u / ENTREE); vx -= 250 * k; vy += 130 * k; gaz = 1.3; }
    else if (u < LACHE) { const k = force; vx += 11 * k + bruit(t * 26, 3) * 2.2 * k; vy -= 5 * k + bruit(t * 26, 4) * 2.2 * k; ang = bruit(t * 9, 5) * 0.045 * k; gaz = 1.25 + 0.4 * k; et = 1 + 0.05 * k; }
    else if (u < AVALE) {
      const k = chute; const r = lerp(VR - 12, 20, k ** 1.55); axe = VA - 7.4 * k ** 1.9; vx = CX + Math.cos(axe) * r; vy = CY + Math.sin(axe) * r;
      ang = axe - VA + 0.5 * Math.sin(k * 9) * k; s = clamp(0.1 + 0.9 * (r / VR) ** 0.75); et = 1.05 + 1.3 * ease.inCube(k); vivant = clamp((1 - k) * 12); gaz = bruit(t * 20, 8) > -0.1 + k * 1.6 ? 1 - k : 0.1;
    } else vivant = 0;
    if (vivant > 0) {
      const o = { x: vx, y: vy, ang, s, etire: [axe, et], px: VX, py: VY };
      P.pose(c, 'feu', { ...o, a: vivant * gaz * (0.85 + 0.2 * bruit(t * 30, 6)) });
      P.pose(c, 'vaisseau', { ...o, a: vivant, reflet: ['#ff9dff', 0.55 * chute + 0.12 * force] });
    }

    grain(c, (x) => {
      matiere(x, t, chute);
      // poussière arrachée au nez du vaisseau
      if (force > 0 || (chute > 0 && chute < 0.9)) for (let i = 0; i < 46; i++) {
        const k = boucle(t * (0.7 + hash(i, 8)) + hash(i, 9), 1); const nx = vx + Math.cos(ang - 0.45) * 50 * s; const ny = vy + Math.sin(ang - 0.45) * 50 * s;
        const r0 = Math.hypot(nx - CX, ny - CY); const a0 = Math.atan2(ny - CY, nx - CX); const r = lerp(r0, RH, k ** 1.3); const a = a0 - 1.1 * k * k + (hash(i, 11) - 0.5) * 0.3 * (1 - k);
        pixel(x, CX + Math.cos(a) * r, CY + Math.sin(a) * r, rgba(i % 2 ? '#ffd6ff' : '#b18bff', (1 - k * 0.5) * Math.max(force, 1 - chute) * 0.9), i % 5 ? 1 : 2);
      }
      halo(x, CX, CY, 150, '#b06bff', 0.1 + 0.3 * choc);
      // avalé : éclair, onde, étincelles
      if (coup > 0 && coup < 1.6) {
        ondeChoc(x, CX, CY, 340, coup / 1.3, '#a86bff', 9);
        if (coup < 0.45) for (let i = 0; i < 6; i++) { const a = hash(i, Math.floor(t * 14)) * TAU; eclair(x, CX + Math.cos(a) * 40, CY + Math.sin(a) * 40, CX + Math.cos(a + 0.4) * 190, CY + Math.sin(a + 0.4) * 170, i + Math.floor(t * 14) * 7, { couleur: '#9a5bff', ep: 1.6, a: 0.85 - coup / 0.53 }); }
        for (let i = 0; i < 70; i++) { const d = ease.outCube(clamp(coup / (0.7 + hash(i, 21)))); const a = hash(i, 22) * TAU - d * 0.6; const r = 46 + d * (70 + 190 * hash(i, 23)); pixel(x, CX + Math.cos(a) * r, CY + Math.sin(a) * r, rgba(i % 3 ? '#ffc8ff' : '#8fd0ff', 1 - d), i % 4 ? 1 : 2); }
      }
    });
    // l'horizon reste d'un noir absolu, même au plus fort de l'éclair
    if (choc > 0.02) { const g = c.createRadialGradient(CX, CY, RH * 0.55, CX, CY, RH * 0.95); g.addColorStop(0, `rgba(2,0,8,${Math.min(1, choc * 2)})`); g.addColorStop(1, 'rgba(2,0,8,0)'); c.fillStyle = g; c.beginPath(); c.arc(CX, CY, RH, 0, TAU); c.fill(); }
    c.restore();

    c.save(); cadrer(c, cam, 1.5); P.pose(c, 'quai', { dy: 1.5 * Math.sin(t * 0.7), dx: 4, reflet: ['#b36bff', 0.12 * cloche(inv(0, 1.2, boucle(t, 3.1))) * 0.5 + choc * 0.5] }); c.restore();
    flash(c, choc * 0.16, '#d9a8ff');
  },
};
