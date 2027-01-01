// Tempête cosmique — lance le dé : TOUTES les équipes reculent du résultat. Le vortex s'emballe, la foudre claque, la rafale souffle le croiseur en arrière.
// Scène peinte : le tourbillon de l'image tourne, les nuages coulent avec le vent, et les éclairs peints s'allument pour de vrai ; croiseur, rochers et débris sont découpés.
import decor from '../../../assets/anims/tempete/decor.webp';
import calques from '../../../assets/anims/tempete/calques.webp';
import cartes from '../../../assets/anims/tempete/cartes.png';
import plan from '../../../assets/anims/tempete/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { W, H, halo, eclair, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, secousse, parcours, rgba } from '../kit.js';

const P = creerPeinture('tempete', { decor, calques, cartes, plan });
const VX = 453.5; const VY = 134.7; // œil du vortex
const GIFLE = 1.3; const CYCLE = 4.6; // première rafale à 1,3 s, puis toutes les 4,6 s
const VENT = [-0.93, 0.37]; // le souffle, depuis le vortex vers le bas à gauche
const POULS = { debut: GIFLE, periode: CYCLE, duree: 1.3, ampli: 620 };
const [NX, NY] = P.centre('croiseur');
const ECLAIRS = ['eclair0', 'eclair1', 'eclair2', 'eclair3', 'eclair4', 'eclair5', 'eclair6'];
const DEBRIS = Array.from({ length: 12 }, (_, i) => { const nom = `r${i}`; const [x, y] = P.centre(nom); return { nom, x, y, z: 0.35 + 0.65 * hash(i, 3), rot: (hash(i, 4) - 0.5) * 1.6 }; });

// bond en arrière à chaque rafale, puis le vaisseau regagne lentement sa place
function recul(t, retard = 0) {
  const x = t - GIFLE - retard; if (x < 0) return 0; const u = boucle(x, CYCLE);
  return ease.outCube(inv(0, 0.5, u)) * (1 - ease.inOut(inv(1, CYCLE - 0.2, u)));
}
// un éclair peint : braise faible, puis des claquements brefs ; la rafale les allume tous
function foudre(t, i, reveil, coup) {
  const p = 1.15 + 0.5 * hash(i, 9); const n = Math.floor(t / p + hash(i, 8)); const age = boucle(t + hash(i, 8) * p, p) - 0.25 * hash(n, i + 20);
  const seul = hash(n, i + 40) < 0.8 && age > 0 ? Math.exp(-age * 5.5) * (0.65 + 0.35 * Math.sin(age * 70)) : 0;
  return clamp(0.3 + 0.12 * bruit(t * 11, i + 60) + 0.95 * seul * (0.45 + 0.55 * reveil) + 1.3 * coup, 0, 1.4);
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 1.36,
  dessine(c, t) {
    const reveil = ease.inOut(inv(0, GIFLE, t)); const { d, v } = parcours(t, [[0, 60], [GIFLE, 140]], POULS); const rafale = clamp((v - 140) / 620);
    const nG = Math.floor((t - GIFLE) / CYCLE); const depuis = t < GIFLE ? -1 : t - GIFLE - nG * CYCLE;
    const coup = depuis >= 0 ? inv(-0.01, 0.05, depuis) * Math.exp(-depuis * 3.4) * 0.72 : 0; // un seul éclat par rafale, sans clignotement
    const k = recul(t); const force = ECLAIRS.map((_, i) => foudre(t, i, reveil, coup)); const clarte = Math.max(force[1], force[2], force[3]);
    const [sx, sy] = secousse(t, 6.5 * coup + 1.6 * rafale);
    const cam = { zoom: 1.055 + 0.012 * Math.sin(t * 0.31) + 0.02 * k, dx: Math.sin(t * 0.22) * 4 + sx, dy: Math.cos(t * 0.19) * 3 + sy };
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 0.94 + 0.16 * clarte + 0.18 * coup, coulee: 1 + 0.5 * rafale, tourbillon: { x: VX, y: VY, r: 58, angle: 2.7, aspire: 0.16, periode: 4.6, aplat: 0.8 },
      zones: { 1: 1 + 0.16 * Math.sin(t * 2.7) + 0.5 * coup, 2: 0.82 + 0.4 * Math.max(force[1], force[2]) }, ondes: depuis >= 0 && depuis < 1.2 ? [[VX, VY, 170 + 430 * ease.out(depuis / 1.2), 6 * cloche(depuis / 1.2)]] : [] });

    c.save(); cadrer(c, cam);
    P.pose(c, 'planete', { dy: Math.sin(t * 0.4) * 1.5, ang: Math.sin(t * 0.3) * 0.02, reflet: ['#a88bff', 0.35 * Math.max(coup, force[6] * 0.5)] });
    ECLAIRS.forEach((nom, i) => P.pose(c, nom, { a: force[i] }));
    c.restore();

    // débris : ils filent avec le vent et repassent sans fin
    for (const r of DEBRIS) {
      c.save(); cadrer(c, cam, 0.9 + 0.7 * r.z); const x = boucle(r.x + VENT[0] * d * 0.24 * r.z + 50, W + 100) - 50; const y = boucle(r.y + VENT[1] * d * 0.24 * r.z + 50, H + 100) - 50;
      P.pose(c, r.nom, { x, y, ang: t * r.rot * 0.5 + d * 0.0016 * r.rot, reflet: ['#a88bff', 0.1 + 0.4 * coup] }); c.restore();
    }
    // la petite navette file à l'abri, ballottée
    c.save(); cadrer(c, cam, 1.1); const kn = recul(t, 0.1); const nav = { px: 602, py: 334, dx: -16 * kn + Math.sin(t * 0.8) * 3, dy: 9 * kn + Math.sin(t * 1.3) * 3, ang: 0.16 * kn + Math.sin(t * 0.9) * 0.04 };
    P.pose(c, 'feuN', { ...nav, a: 0.9 + 0.3 * bruit(t * 22, 4) }); P.pose(c, 'navette', { ...nav, reflet: ['#a88bff', 0.3 * coup] }); c.restore();

    c.save(); cadrer(c, cam, 1.15);
    // le croiseur tient tête au vortex… et la rafale le rejette en arrière
    const lutte = 0.5 * reveil + 0.5 * k; const nx = NX + VENT[0] * 62 * k + Math.sin(t * 0.9) * 2.5 + bruit(t * 24, 3) * (1.1 * lutte + 2.4 * rafale); const ny = NY + VENT[1] * 62 * k + Math.sin(t * 1.2) * 3 + bruit(t * 24, 5) * (1.1 * lutte + 2.4 * rafale);
    const o = { px: NX, py: NY, x: nx, y: ny, s: 1 - 0.03 * k, ang: Math.sin(t * 0.8) * 0.012 - 0.09 * k + bruit(t * 7, 6) * 0.03 * rafale };
    const choc = coup * 0.55 + 0.12 * Math.max(force[0], force[1]);
    grain(c, (x) => { // le souffle qui s'écrase sur la proue
      if (rafale > 0.02) for (let i = 0; i < 60; i++) { const q = boucle(t * (1.6 + hash(i, 11)) + hash(i, 12), 1); const b = (hash(i, 13) - 0.5) * 2.2; const r0 = 118 - 70 * q; const bx = nx + 20 + Math.cos(-0.42 + b * 0.75) * r0 + VENT[0] * 150 * q * q; const by = ny - 8 + Math.sin(-0.42 + b * 0.75) * r0 * 0.85 + VENT[1] * 150 * q * q; pixel(x, bx, by, rgba(i % 3 ? '#b9a2ff' : '#f2ecff', rafale * (1 - q) * 0.8)); }
    });
    P.pose(c, 'feu', { ...o, a: (0.84 + 0.16 * bruit(t * 27, 9)) * (1 + 0.45 * k * (1 - rafale)), sx: 1 }); P.pose(c, 'croiseur', { ...o, reflet: ['#a58cff', choc] });
    grain(c, (x) => {
      const f = 0.55 + 0.25 * bruit(t * 21, 14) + 0.3 * k; const ca = Math.cos(o.ang); const sa = Math.sin(o.ang); const pt = (px, py) => [nx + (px - NX) * ca - (py - NY) * sa, ny + (px - NX) * sa + (py - NY) * ca];
      for (const [px, py, r] of [[73, 317, 26], [128, 332, 36]]) { const [hx, hy] = pt(px, py); halo(x, hx, hy, r, '#1238ff', f * 0.55); }
      // la foudre de la rafale saute du vortex à la proue
      if (coup > 0.12 && depuis < 0.42) { const g = Math.floor(t * 20); const [ax, ay] = pt(300, 262); eclair(x, VX - 22, VY + 58, ax, ay, g + 3, { couleur: '#8a5bff', ep: 1.7, ecart: 0.3, profondeur: 6, branches: 0.5, a: Math.min(1, coup * 1.1) }); halo(x, ax, ay, 62, '#a07bff', 0.55 * coup); }
    });
    c.restore();

    // traits de vent, au grain de la peinture ; le cœur du vortex brille
    c.save(); cadrer(c, cam); grain(c, (x) => { halo(x, VX, VY, 46 + 50 * coup, '#b79bff', 0.3 + 0.1 * Math.sin(t * 7) + 0.35 * coup); halo(x, VX + 0.5, VY, 11 + 3 * Math.sin(t * 9) + 8 * coup, '#ffffff', 0.75, 'net'); }); c.restore();
    grain(c, (x) => {
      for (let i = 0; i < 44; i++) { const z = 0.3 + 0.7 * hash(i, 5); const X = boucle(hash(i, 6) * (W + 200) + VENT[0] * d * z * 1.5, W + 200) - 100; const Y = boucle(hash(i, 7) * (H + 100) + VENT[1] * d * z * 1.5, H + 100) - 50; const l = 8 + v * z * 0.1;
        x.strokeStyle = rgba(i % 3 ? '#a894ff' : '#eee6ff', (0.1 + 0.42 * rafale) * z); x.lineWidth = 2; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - VENT[0] * l, Y - VENT[1] * l); x.stroke(); }
    });

    // premier plan : gros rochers, plus proches, à peine poussés
    c.save(); cadrer(c, cam, 1.35); const kr = recul(t, 0.06); const lu = (f, a) => ['#9d82ff', clamp(f * 0.3 + coup * a, 0, 0.6)];
    P.pose(c, 'plafond', { dx: -5 * kr - 1, dy: -1 + Math.sin(t * 0.5) * 1.2, reflet: lu(force[0], 0.35) }); P.pose(c, 'bord', { dx: -6 * kr - 2, dy: 2 * kr + Math.sin(t * 0.4) * 2, reflet: lu(force[0] * 0.6, 0.35) });
    P.pose(c, 'rocher', { dx: lerp(0, -13, kr) + Math.sin(t * 0.4) * 3, dy: 6 * kr + Math.cos(t * 0.33) * 2.5, ang: Math.sin(t * 0.21) * 0.05 - 0.05 * kr, reflet: lu(force[3], 0.3) });
    P.pose(c, 'coinG', { dx: -6 * kr, dy: 3 + 2 * kr + Math.sin(t * 0.5) }); P.pose(c, 'coinD', { dx: 4 - 2 * kr, dy: 4 + Math.sin(t * 0.45) * 1.5, reflet: lu(force[4] * 0.7, 0.3) }); c.restore();
    flash(c, 0.16 * coup, '#b49aff');
  },
};
