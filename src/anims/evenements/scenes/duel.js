// Duel de transmission — deux hologrammes se matérialisent sur leurs socles, croisent leurs rayons, et le point de choc oscille de l'un à l'autre :
// réussi, tu recules ; raté, elle recule. Scène peinte : les duellistes, leurs mains, leurs rayons et le noyau du portail sont découpés dans l'image d'origine.
import decor from '../../../assets/anims/duel/decor.webp';
import calques from '../../../assets/anims/duel/calques.webp';
import cartes from '../../../assets/anims/duel/cartes.png';
import plan from '../../../assets/anims/duel/calques.json';
import { creerPeinture, cadrer, grain } from '../peinture.js';
import { gerbe, anneauSol, courant, poussiere, converge } from '../effets.js';
import { TAU, W, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, cloche, bruit, secousse, eclair, melange } from '../kit.js';

const P = creerPeinture('duel', { decor, calques, cartes, plan });
const BLEU = '#3f9bff'; const BLEU_C = '#a8e4ff'; const VIOLET = '#b45bff'; const VIOLET_C = '#f0c8ff';
const SOCLE = 0.1; const BATI = [0.35, 1.2]; const TIR = [1.3, 1.6]; const CHOC = 1.6; const PERIODE = 4.4; // une poussée franche toutes les 4,4 s, d'un côté puis de l'autre
const u = (v) => v / 2.25; const MY = u(427); const PX = u(720); const HAUT = u(325); const SOL = u(646);
const DUEL = [
  { nom: 'bleu', lueur: 'lueurBleu', main: 'mainBleu', rayon: 'rayonBleu', x: u(361), mx: u(486), dir: 1, coul: BLEU, clair: BLEU_C },
  { nom: 'violet', lueur: 'lueurViolet', main: 'mainViolet', rayon: 'rayonViolet', x: u(1080), mx: u(954), dir: -1, coul: VIOLET, clair: VIOLET_C },
];

// Un hologramme : il se construit de bas en haut, penche autour de ses pieds, et se déchire en bandes quand il encaisse.
function holo(c, t, d, { bati, angle, recul, eclat, tremble }) {
  if (bati <= 0) return;
  const top = lerp(SOL, HAUT, bati); const pas = Math.floor(t * 18); const o = { px: d.x, py: SOL, ang: angle };
  const bandes = tremble > 0.05 ? 7 : 1; const h = (SOL + 6 - top) / bandes;
  for (let i = 0; i < bandes; i++) {
    const saut = bandes > 1 && hash(pas * 7 + i, d.x) < tremble ? (hash(pas * 7 + i, d.x + 1) - 0.5) * 22 * tremble : 0;
    c.save(); c.beginPath(); c.rect(0, top + i * h - 0.3, W, h + 0.6); c.clip();
    P.pose(c, d.lueur, { ...o, dx: -d.dir * recul + saut, a: eclat * (0.75 + 0.25 * Math.sin(t * 2.1 + d.x)) });
    P.pose(c, d.nom, { ...o, dx: -d.dir * recul + saut, a: 0.93 * (saut ? 0.7 : 1), reflet: [d.clair, 0.34 * (1 - bati) + 0.14 * Math.max(0, eclat - 0.85)] });
    c.restore();
  }
  // bande de balayage qui monte le long du corps
  for (let j = 0; j < 2; j++) { const q = boucle(t * 0.42 + j * 0.5 + (d.dir > 0 ? 0 : 0.27), 1); const y = lerp(SOL, top, q); c.save(); c.beginPath(); c.rect(0, y - 3, W, 5); c.clip(); P.pose(c, d.nom, { ...o, dx: -d.dir * recul, a: 0.8, reflet: [d.clair, 0.4 * cloche(q)] }); c.restore(); }
}

export default {
  peinte: true, charger: P.charger, lueur: 0.34, pose: 3.1,
  dessine(c, t) {
    const socle = ease.outCube(inv(SOCLE, SOCLE + 0.5, t)); const bati = ease.inOut(inv(BATI[0], BATI[1], t)); const tir = ease.in(inv(TIR[0], TIR[1], t)); const arme = inv(BATI[1] - 0.1, TIR[0] + 0.1, t); const apres = t - CHOC;
    // point de choc : -1 = écrasé contre le bleu, +1 = contre le violet
    let o = 0; let pousse = 0; let n = 0;
    if (apres > 0) {
      o = (0.2 * Math.sin(apres * 1.9) + 0.14 * bruit(apres * 2.6, 4)) * ease.outCube(inv(0, 0.8, apres));
      if (apres > 1) { const q = boucle(apres - 1, PERIODE) / PERIODE; n = Math.floor((apres - 1) / PERIODE); pousse = (q < 0.16 ? ease.outCube(q / 0.16) : q < 0.42 ? 1 : q < 0.62 ? 1 - ease.inOut((q - 0.42) / 0.2) : 0) * (n % 2 ? -1 : 1); o += 0.6 * pousse; }
    }
    o = clamp(o, -0.9, 0.9); const tP = CHOC + 1 + n * PERIODE; const qP = Math.abs(pousse) > 0 ? t - tP : -1; const coup = qP >= 0 ? cloche(inv(0, 0.7, qP)) : 0; const choc = apres > 0 ? Math.exp(-apres * 3.4) : 0;
    const force = apres > 0 ? 0.7 + 0.3 * Math.abs(pousse) : tir; const [sx, sy] = secousse(t, 6 * choc + 2.6 * coup + 0.5 * Math.abs(pousse));
    const cam = { zoom: 1.045 + 0.012 * Math.sin(t * 0.3) + 0.018 * choc + 0.01 * coup, dx: Math.sin(t * 0.21) * 4 + o * 7 + sx, dy: Math.cos(t * 0.18) * 3 + sy };
    const subit = [clamp(-o - 0.22) * 1.35, clamp(o - 0.22) * 1.35]; const domine = [clamp(o), clamp(-o)];
    const mains = DUEL.map((d, i) => { const ang = d.dir * (0.035 * arme * (1 - arme * 0.3) + 0.07 * domine[i] * force - 0.1 * subit[i] + 0.008 * Math.sin(t * 1.3 + i * 2)); const recul = 9 * subit[i] + 2.5 * choc; const X = d.mx - d.x; const Y = MY - SOL; return { ang, recul, x: d.x + X * Math.cos(ang) - Y * Math.sin(ang) - d.dir * recul, y: SOL + X * Math.sin(ang) + Y * Math.cos(ang) }; });
    const mx = lerp(mains[0].x, mains[1].x, 0.5 + o * 0.42); const my = lerp(mains[0].y, mains[1].y, 0.5 + o * 0.42) + Math.sin(t * 3.1) * 2 * clamp(apres);
    const ecran = (k) => socle * (0.85 + 0.2 * Math.sin(t * 2.2 + k) + (hash(Math.floor(t * 9), k) > 0.9 ? -0.35 : 0)); const g = 0.5 + 0.5 * o; const portail = 0.55 + 0.45 * force + 0.4 * choc;

    P.decor(c, t, { ...cam, vie: 0.9 + 0.4 * force, lumiere: 0.94 + 0.1 * force + 0.1 * choc, tourbillon: { x: u(1340), y: u(905), r: 14, angle: 1.3, aspire: 0.1, periode: 7, aplat: 0.78, incl: -0.3 },
      zones: { 1: 0.22 + socle * (0.78 + 0.1 * Math.sin(t * 3) + 0.25 * domine[0] - 0.3 * subit[0]), 2: 0.22 + socle * (0.78 + 0.1 * Math.sin(t * 3 + 2) + 0.25 * domine[1] - 0.3 * subit[1]), 3: 0.15 + 0.9 * ecran(1), 4: 0.15 + 0.9 * ecran(5), 5: portail + 0.06 * Math.sin(t * 9), 6: 0.5 + 0.6 * force + 0.12 * Math.sin(t * 4) + 0.3 * choc,
        7: 0.95 + 0.3 * g * force + 0.08 * Math.sin(t * 1.7), 8: 0.95 + 0.3 * (1 - g) * force + 0.08 * Math.sin(t * 1.7 + 2), 9: 1 + 0.16 * Math.sin(t * 0.7), 10: 1 + 0.16 * Math.sin(t * 0.6 + 2), 11: 0.9 + 0.5 * domine[0] + 0.15 * choc, 12: 0.9 + 0.5 * domine[1] + 0.15 * choc },
      frissons: { 7: 0.8, 8: 0.8, 9: 1.1, 10: 1.1 },
      ondes: [...(apres > 0 && apres < 1 ? [[mx, my, 20 + 420 * ease.out(apres), 20 * (1 - apres)]] : []), ...(qP > 0.05 && qP < 0.8 ? [[mx, my, 10 + 260 * ease.out(qP / 0.8), 11 * (1 - qP / 0.8)]] : []), ...(apres > 0 ? [[mx, my, 26 + 8 * Math.sin(t * 11), 2.2]] : [])] });

    for (let i = 0; i < 15; i++) { const nom = `caillou${i}`; const [x] = P.centre(nom); c.save(); cadrer(c, cam, i === 7 || i === 9 || i === 13 ? 1.5 : 0.85); P.pose(c, nom, { dx: Math.sin(t * 0.31 + i * 1.7) * 5, dy: Math.cos(t * 0.37 + i * 2.3) * 6, ang: t * 0.12 * (i % 2 ? 1 : -1) * (0.5 + hash(i, 4)), reflet: [x < 320 ? BLEU : VIOLET, 0.02 + 0.22 * choc] }); c.restore(); }
    c.save(); cadrer(c, cam, 1); const na = { dx: 12 + Math.sin(t * 0.5) * 7 - 5 * choc, dy: -14 + Math.sin(t * 0.8) * 4, ang: Math.sin(t * 0.6) * 0.035, px: u(190), py: u(980) }; P.pose(c, 'flamme', { ...na, a: 0.85 + 0.15 * Math.sin(t * 37) }); P.pose(c, 'nef', { ...na, reflet: [BLEU_C, 0.15 * choc] }); c.restore();

    c.save(); cadrer(c, cam, 1);
    grain(c, (x) => {
      DUEL.forEach((d, i) => {
        // le socle s'allume, puis des filets de lumière montent autour du duelliste
        anneauSol(x, inv(SOCLE, SOCLE + 0.7, t), { x: d.x, y: u(641), r: 95, aplat: 0.25, couleur: d.clair, a: 0.9 }); anneauSol(x, boucle(t * 0.5 + i * 0.5, 1), { x: d.x, y: u(641), r: 62, aplat: 0.24, couleur: d.coul, a: 0.5 * socle, ep: 3 });
        poussiere(x, t, { x: d.x, y: u(545), l: 100, h: 110, n: 26, couleurs: [d.coul, d.clair], vy: -46, a: 0.8 * socle });
        if (bati > 0 && bati < 1) converge(x, t, { x: d.x, y: lerp(SOL, HAUT, bati), n: 34, rayon: [12, 90], couleurs: [d.clair, d.coul], a: cloche(bati), vitesse: 1.8, aplat: 0.35 });
      });
    });
    DUEL.forEach((d, i) => holo(c, t, d, { bati, angle: mains[i].ang, recul: mains[i].recul, eclat: 0.8 + 0.3 * domine[i] + 0.25 * choc - 0.3 * subit[i], tremble: bati < 1 ? 0.45 : 0.6 * subit[i] + 0.3 * choc }));
    if (bati > 0 && bati < 1) grain(c, (x) => DUEL.forEach((d) => { const y = lerp(SOL, HAUT, bati); courant(x, t, [[d.x - 52, y], [d.x, y], [d.x + 52, y]], { couleur: d.coul, coeur: '#ffffff', a: 0.9, ep: 1.6, ampl: 1.2, n: 3, vitesse: 1.4 }); }));

    // les rayons peints, étirés de la main jusqu'au point de choc ; ils se retournent sans cesse : l'énergie crépite
    const arrive = [lerp(mains[0].x, mx, tir), lerp(mains[1].x, mx, tir)]; const pas = Math.floor(t * 16);
    DUEL.forEach((d, i) => {
      const m = mains[i]; const feu = arme * (0.55 + 0.45 * tir) * (1 - 0.25 * subit[i]);
      P.pose(c, d.main, { px: d.mx, py: MY, x: m.x, y: m.y, s: 0.5 + 0.5 * arme + 0.16 * Math.sin(t * 19 + i) * arme + 0.3 * choc, ang: (hash(pas, i) - 0.5) * 0.5, a: clamp(feu * (0.8 + 0.3 * hash(pas, i + 3))) });
      if (tir <= 0) return;
      const long = Math.abs(arrive[i] - m.x); const plein = Math.abs(PX - d.mx); const pente = Math.atan2(my - m.y, arrive[i] - m.x) - (d.dir < 0 ? Math.PI : 0);
      for (let j = 0; j < 2; j++) P.pose(c, d.rayon, { px: d.mx, py: MY, x: m.x, y: m.y, sx: long / plein, sy: (hash(pas + j, i + 7) > 0.5 ? 1 : -1) * (0.7 + 0.6 * hash(pas + j, i + 9)) * (1 + 0.25 * domine[i] + 0.3 * choc), ang: pente, a: j ? 0.3 : 0.9 });
    });
    grain(c, (x) => {
      if (tir > 0) DUEL.forEach((d, i) => {
        const m = mains[i]; const ax = arrive[i]; const ay = lerp(m.y, my, tir); courant(x, t, [[m.x, m.y], [(m.x + ax) / 2, (m.y + ay) / 2], [ax, ay]], { couleur: d.coul, coeur: d.clair, a: 0.4 + 0.25 * domine[i], ep: 1, ampl: 6, n: 7, vitesse: 1.9 });
        eclair(x, m.x, m.y, ax, ay, pas * 3 + i, { couleur: d.coul, ep: 0.55, a: 0.4 * force }); if (apres <= 0) halo(x, ax, ay, 24, d.clair, 0.9);
      });
      if (apres > 0) {
        const iris = melange(VIOLET, BLEU, 0.5 + o * 0.5); halo(x, mx, my, 95, iris, 0.2 + 0.14 * Math.abs(pousse) + 0.2 * choc);
        for (let j = 0; j < 3; j++) { const a = hash(pas + j * 3, 21) * TAU; const r = 22 + 30 * hash(pas + j, 22) * (1 + 0.4 * Math.abs(pousse)); eclair(x, mx, my, mx + Math.cos(a) * r, my + Math.sin(a) * r, pas + j * 5, { couleur: j % 2 ? BLEU : VIOLET, ep: 0.5, a: 0.6 }); }
        for (let j = 0; j < 3; j++) gerbe(x, boucle(t * 1.35 + j / 3, 1) * 0.75, { x: mx, y: my, n: 16, rayon: [24, 92 + 40 * Math.abs(pousse)], couleurs: ['#ffffff', BLEU_C, VIOLET_C], duree: 0.75, chute: 60, graine: 40 + j + 3 * (Math.floor(t * 1.35 + j / 3) % 40), a: 0.9 });
        gerbe(x, apres, { x: mx, y: my, n: 110, rayon: [60, 260], couleurs: ['#ffffff', BLEU_C, VIOLET_C], duree: 1, chute: 40 });
        if (qP > 0) gerbe(x, qP - 0.05, { x: mx, y: my, n: 46, rayon: [40, 170], couleurs: ['#ffffff', pousse > 0 ? BLEU_C : VIOLET_C], duree: 0.85, angle: pousse > 0 ? 0 : Math.PI, ecart: 2.2, graine: 90 + (n % 20) });
        anneauSol(x, inv(0, 0.9, apres), { x: PX, y: u(690), r: 250, aplat: 0.23, couleur: '#b9a8ff', a: 0.35, ep: 3 });
      }
    });
    // le noyau peint du portail : il suit le point de choc
    const nais = apres > 0 ? 1 : 0.25 * arme + 0.3 * tir;
    P.pose(c, 'noyau', { x: lerp(PX, mx, clamp(apres * 4)), y: lerp(MY, my, clamp(apres * 4)), s: 0.5 + 0.5 * nais + 0.07 * Math.sin(t * 13) * nais + 0.14 * Math.abs(pousse) + 0.45 * choc, ang: 0.12 * Math.sin(t * 1.1), a: clamp(nais) });
    if (apres > 0) grain(c, (x) => scintille(x, mx, my, 22 + 5 * Math.sin(t * 9) + 22 * choc, 0.4 + 0.3 * choc, '#f4ecff', t * 0.8));
    c.restore();
    flash(c, 0.22 * choc, '#d9d0ff');
  },
};
