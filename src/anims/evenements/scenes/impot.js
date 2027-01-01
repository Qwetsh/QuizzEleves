// Tribut impérial — l'empereur s'éveille et réclame son dû : le lingot tendu par l'explorateur se défait en cubes d'or, aspirés un à un dans le faisceau du socle… puis il faut en présenter un autre.
// Scène peinte : explorateur, bras, lingot, robot, croiseur et cubes sont ceux de l'image ; bannières, flammes, emblème et regards s'animent dans le décor.
import decor from '../../../assets/anims/impot/decor.webp';
import calques from '../../../assets/anims/impot/calques.webp';
import cartes from '../../../assets/anims/impot/cartes.png';
import plan from '../../../assets/anims/impot/calques.json';
import { creerPeinture, cadrer, grain, pixel } from '../peinture.js';
import { anneauSol, courant, poussiere } from '../effets.js';
import { TAU, halo, scintille, flash, inv, ease, clamp, lerp, boucle, hash, bruit, cloche, rgba } from '../kit.js';

const P = creerPeinture('impot', { decor, calques, cartes, plan });
const EVEIL = 1; const DEBUT = 1.05; const CYCLE = 5.2; // un tribut toutes les 5,2 s
const FOND0 = 0.5; const FOND1 = 2.1; const NB = 16; const VOL = 0.9; // le lingot fond de 0,5 à 2,1 s ; il donne 16 cubes
const BX = 286.7; const BY = 377; // faisceau et disque du socle
const EPAULE = [409, 306.7]; const [AX, AY] = P.centre('amas');
const OR = '#ffb52e'; const CLAIR = '#fff3c0'; const VIOLET = '#a45bff'; const LILAS = '#e6ccff';
const LIBRES = ['cube0', 'cube1', 'cube2', 'cube3', 'cube4'];
const part = (i) => FOND0 + (FOND1 - FOND0) * ((i + 0.5) / NB);
const trajet = (i, k) => { const x0 = 304 + 52 * (i / NB); const y0 = 262 + 9 * (i / NB); const x2 = BX + (hash(i, 3) - 0.5) * 34; const y2 = 300 + 34 * hash(i, 4); const u = 1 - k; return [u * u * x0 + 2 * u * k * (x2 + 8) + k * k * x2, u * u * y0 + 2 * u * k * (168 - 22 * hash(i, 5)) + k * k * y2]; };

// le lingot rongé bloc par bloc, du bout vers la main
function lingotRonge(c, q) {
  if (q <= 0) { P.pose(c, 'lingot'); return; } if (q >= 1) return;
  c.save(); c.beginPath(); for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) if (i / 14 + (hash(i * 9 + j, 2) - 0.5) * 0.26 > q * 1.28 - 0.14) c.rect(301.3 + i * 4, 247 + j * 4, 4.05, 4.05);
  c.clip(); P.pose(c, 'lingot', { reflet: [CLAIR, 0.25 + 0.2 * cloche(q)] }); c.restore();
}

export default {
  peinte: true, charger: P.charger, lueur: 0.3, pose: 5.55,
  prepare(r, opts = {}) { return { couleur: typeof opts.couleur === 'string' && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(opts.couleur) ? opts.couleur : '#39f0c0' }; },
  dessine(c, t, e) {
    const u = t < DEBUT ? -1 : boucle(t - DEBUT, CYCLE); const n = t < DEBUT ? -1 : Math.floor((t - DEBUT) / CYCLE);
    const eveil = ease.out(inv(EVEIL - 0.15, EVEIL + 0.25, t)); const eclatE = t > EVEIL ? Math.exp(-(t - EVEIL) * 2.6) : 0; const embleme = ease.inOut(inv(0.1, 0.9, t)); const socle = ease.out(inv(1.1, 1.5, t));
    const appel = u >= 0 ? cloche(inv(0, 1, u)) : 0; const tire = u >= 0 ? inv(0.35, 0.7, u) * (1 - inv(2.2, 2.9, u)) : 0; const q = u < 0 || u > 2.85 ? 0 : inv(FOND0, FOND1, u);
    const retrait = u < 0 ? 0 : ease.inOut(inv(2.3, 2.85, u)) * (1 - ease.outBack(inv(3.35, 4, u))); const fin = u > 3 ? Math.exp(-(u - 3) * 2.2) : 0; // le dernier cube est arrivé
    let recus = 0; if (u >= 0) for (let i = 0; i < NB; i++) if (u >= part(i) + VOL) recus++; const plein = n > 0 ? 1 : recus / NB; const gorge = n >= 0 ? cloche(inv(FOND0 + VOL, FOND1 + VOL + 0.5, u)) : 0;
    const cam = { zoom: 1.05 + 0.012 * Math.sin(t * 0.29) + 0.008 * tire, dx: Math.sin(t * 0.21) * 4.5, dy: Math.cos(t * 0.17) * 3 };
    const feu = ease.out(inv(0.25, 0.7, t)) * (0.95 + 0.25 * bruit(t * 8, 1)); const respire = (v, ph) => 1 + 0.25 * Math.sin(t * v + ph);
    P.decor(c, t, { ...cam, vie: 0.8, lumiere: 1.04 + 0.08 * eclatE, coulee: 0.7, frissons: { 1: 0.9, 2: 0.9, 3: 1.3 },
      zones: { 1: 1.02, 2: 1.02, 3: 0.25 + 0.95 * feu, 4: 0.5 + 0.62 * embleme + 0.25 * eclatE, 5: 0.15 + eveil * (1 + 0.2 * Math.sin(t * 3)) + 0.8 * eclatE + 0.3 * appel, 6: 0.55 + 0.6 * eveil + 0.15 * Math.sin(t * 2.3), 7: respire(1.7, 0), 9: 0.9 + 0.07 * Math.sin(t * 2) + 0.08 * gorge, 10: 0.7 + 0.45 * socle + 0.3 * gorge, 11: 0.72 + 0.33 * eveil + 0.08 * appel } });

    // au large : la lune et le croiseur impérial
    c.save(); cadrer(c, cam, 0.7); P.pose(c, 'lune', { dy: Math.sin(t * 0.3) * 1.5, ang: t * 0.01 }); c.restore();
    c.save(); cadrer(c, cam, 0.82); const nef = { dx: Math.sin(t * 0.16) * 6, dy: Math.sin(t * 0.42) * 2.4, ang: Math.sin(t * 0.25) * 0.006 }; P.pose(c, 'nef', nef); P.pose(c, 'moteur', { ...nef, a: 0.45 + 0.35 * Math.sin(t * 2.1) });
    grain(c, (x) => { halo(x, 621 + nef.dx, 133 + nef.dy, 46, VIOLET, 0.3 + 0.12 * Math.sin(t * 2.1)); for (let i = 0; i < 12; i++) if (Math.sin(t * (0.5 + hash(i, 6)) + i * 2) > 0) pixel(x, 508 + 90 * hash(i, 7) + nef.dx, 145 + 44 * hash(i, 8) + nef.dy, rgba('#ffc36a', 0.8), 1); }); c.restore();

    c.save(); cadrer(c, cam);
    // salle du trône : flammes des gardes, regards, emblème, or du trésor
    grain(c, (x) => {
      halo(x, 191, 64, 70, VIOLET, 0.16 * embleme + 0.25 * eclatE); const m = Math.max(0, Math.sin(t * 1.1)) ** 8; scintille(x, 191, 64, 10 + 14 * m, 0.7 * m * embleme, CLAIR);
      for (const [fx, fy, s] of [[11, 110, 1], [362, 124, 7]]) { halo(x, fx, fy, 46, '#8a3bff', 0.5 * feu); halo(x, fx, fy + 4, 15, LILAS, 0.35 * feu); for (let i = 0; i < 18; i++) { const k = boucle(t * (0.8 + 0.6 * hash(i, s)) + hash(i, s + 1), 1); pixel(x, fx + (hash(i, s + 2) - 0.5) * 9 * (1 - k) + Math.sin(t * 4 + i) * 3 * k, fy + 10 - 44 * k, rgba(i % 3 ? '#b46bff' : '#f4e4ff', feu * (1 - k)), i % 5 ? 1 : 2); } }
      for (const [ex, ey, r] of [[211, 150, 11], [221.5, 150, 11]]) halo(x, ex, ey, r + 9 * eclatE + 4 * appel, '#b05bff', eveil * (0.45 + 0.1 * Math.sin(t * 3)) + 0.4 * eclatE); for (const [ex, ey] of [[69, 168], [78, 168], [412, 174.5], [423, 174.5]]) halo(x, ex, ey, 9, '#a84bff', 0.4 * eveil * (0.8 + 0.3 * Math.sin(t * 2.3 + ex)));
      scintille(x, 222, 116, 9, 0.75 * Math.max(0, Math.sin(t * 1.3 + 1)) ** 10, CLAIR); halo(x, 105, 350, 92, '#ff9a1e', 0.05 + 0.02 * Math.sin(t * 2)); for (let i = 0; i < 9; i++) { const k = Math.max(0, Math.sin(t * (1.1 + 0.4 * hash(i, 9)) + i * 2.3)) ** 10; const ex = 28 + 150 * hash(i, 10); scintille(x, ex, ex > 128 ? 372 + 20 * hash(i, 11) : 332 + 60 * hash(i, 11), 8 * k, k, CLAIR); }
      poussiere(x, t, { x: 230, y: 230, l: 420, h: 300, n: 34, couleurs: ['#c89aff', '#ffcf7a'], vy: -9, a: 0.45, graine: 3 });
    });
    // la main de l'empereur appelle le tribut
    P.pose(c, 'main', { px: 268, py: 208, ang: 0.07 * (1 - eveil) - 0.05 * appel + 0.012 * Math.sin(t * 1.1) + 0.012 * tire * bruit(t * 9, 4), reflet: [VIOLET, 0.22 * tire] });
    grain(c, (x) => { if (tire <= 0) return; halo(x, 340, 205, 30, VIOLET, 0.5 * tire); courant(x, t, [[342, 210], [352, 232], [330, 256]], { couleur: '#8a3bff', coeur: LILAS, a: 0.5 * tire * (1 - 0.6 * q), ep: 1, ampl: 4, n: 14 }); });

    // le faisceau, ses anneaux qui montent, et l'or qui s'y amasse
    P.pose(c, 'faisceau', { a: socle * (0.9 + 0.08 * Math.sin(t * 5) + 0.05 * bruit(t * 17, 5)) + 0.25 * gorge });
    grain(c, (x) => {
      if (socle <= 0) return; halo(x, BX, BY - 2, 62, '#8a3bff', 0.45 * socle); halo(x, AX, AY, 62, '#ff9a1e', 0.13 * plein + 0.1 * gorge);
      for (let i = 0; i < 3; i++) { const k = boucle(t * 0.35 + i / 3, 1); x.strokeStyle = rgba(LILAS, 0.3 * cloche(k) * socle); x.lineWidth = 1; x.beginPath(); x.ellipse(BX, BY - 108 * k, 31.5, 6.5, 0, 0, TAU); x.stroke(); }
      for (let i = 0; i < 44; i++) { const k = boucle(t * (0.3 + 0.35 * hash(i, 12)) + hash(i, 13), 1); pixel(x, BX + (hash(i, 14) - 0.5) * 58, BY - 4 - 112 * k, rgba(i % 3 ? '#ffcb5a' : LILAS, socle * 0.9 * cloche(k)), i % 7 ? 1 : 2); }
      anneauSol(x, u > 0 ? (u - 3) / 0.9 : 0, { x: BX, y: BY, r: 105, aplat: 0.25, couleur: '#c98aff', a: 0.9 });
    });
    if (plein > 0) P.pose(c, 'amas', { s: lerp(0.3, 1, ease.out(plein)) * (1 + 0.05 * gorge), a: clamp(plein * 5), dy: Math.sin(t * 1.5) * 1.6, reflet: [CLAIR, 0.04 + 0.18 * gorge * (0.6 + 0.4 * Math.sin(t * 18))] });
    LIBRES.forEach((nom, i) => { const s = ease.outBack(clamp(plein * 6 - i - 0.6)); if (s <= 0) return; const b = Math.sin(t * 0.9 + i * 1.5); P.pose(c, nom, { dx: b * 2.2, dy: Math.sin(t * 1.3 + i * 2) * 3, s, ang: 0.12 * Math.sin(t * 0.8 + i), reflet: [CLAIR, 0.12 + 0.12 * b] }); });
    c.restore();

    // ── l'explorateur : son bras tend le lingot, se replie les mains vides, puis en présente un autre
    c.save(); cadrer(c, cam, 1.12); const souffle = Math.sin(t * 1.4) * 0.9; const sec = tire * q * (1 - q) * 4 * bruit(t * 22, 8);
    c.save(); c.translate(EPAULE[0] + 108 * retrait - 1.5 * tire + sec * 0.6, EPAULE[1] + 32 * retrait + souffle + sec * 0.5); c.rotate(-0.9 * retrait + 0.012 * Math.sin(t * 1.4 + 0.6)); c.translate(-EPAULE[0], -EPAULE[1]);
    if (retrait < 0.8) lingotRonge(c, q); P.pose(c, 'bras', { reflet: [OR, 0.12 * (1 - q)] });
    grain(c, (x) => {
      const la = (1 - q) * (1 - retrait); halo(x, 331, 264, 46, '#ff9a1e', 0.05 * la + 0.12 * cloche(q)); const k = Math.max(0, Math.sin(t * 1.8)) ** 8 * la; scintille(x, 316, 256, 9 * k, k, CLAIR);
      if (q > 0 && q < 1) { const fx = 302 + 60 * q; for (let i = 0; i < 34; i++) { const d = boucle(t * (2 + hash(i, 15)) + hash(i, 16), 1); pixel(x, fx - 16 * d + (hash(i, 17) - 0.5) * 8, 264 + (hash(i, 18) - 0.5) * 28 - 26 * d * d, rgba(i % 3 ? '#ffd35c' : CLAIR, 1 - d), i % 4 ? 1 : 2); } halo(x, fx, 264, 26, OR, 0.45); }
    });
    c.restore();
    P.pose(c, 'corps', { dx: -0.8 * tire, dy: souffle * 0.8, px: 455, py: 480, ang: -0.006 * tire + 0.004 * Math.sin(t * 0.7), reflet: [OR, 0.05 + 0.05 * tire] }); P.pose(c, 'visiere', { dx: -0.8 * tire, dy: souffle * 0.8, a: 0.25 + 0.15 * Math.sin(t * 1.9) + 0.35 * tire });
    grain(c, (x) => halo(x, 420, 251 + souffle, 24, e.couleur, 0.3 + 0.1 * Math.sin(t * 1.9) + 0.15 * tire)); // sa visière, à la couleur de l'équipe
    // le robot suit les cubes du regard
    const tete = { px: 577.8, py: 353, ang: 0.02 * Math.sin(t * 0.9) - 0.07 * tire + 0.05 * retrait, dy: 0.8 * Math.sin(t * 1.7) + 1.5 * retrait }; const oeil = boucle(t, 4.1) > 3.95 ? 0 : 1;
    P.pose(c, 'robot', { dy: 0.5 * Math.sin(t * 1.7), reflet: [VIOLET, 0.05] }); P.pose(c, 'tete', { ...tete, reflet: [OR, 0.04 + 0.05 * tire] }); P.pose(c, 'regardR', { ...tete, a: oeil * (0.35 + 0.15 * Math.sin(t * 2.7) + 0.3 * tire) });
    grain(c, (x) => { for (const [ox, oy] of [[561, 324], [543, 321]]) halo(x, ox + 2 * tete.ang * 30, oy + tete.dy, 17, '#1ad8ff', oeil * (0.32 + 0.1 * Math.sin(t * 2.7) + 0.15 * tire)); }); c.restore();

    // ── les cubes du tribut, aspirés un à un
    c.save(); cadrer(c, cam, 1.04); const vol = []; if (u >= 0) for (let i = 0; i < NB; i++) { const k = inv(part(i), part(i) + VOL, u); if (k > 0 && k < 1) vol.push([i, ease.inOut(k), k]); }
    if (tire > 0 || vol.length) grain(c, (x) => {
      courant(x, t, [[322, 260], [300, 158], [BX, 176], [BX, 300]], { couleur: '#7a2bff', coeur: '#d8b0ff', a: 0.3 * tire, ep: 1, ampl: 5, n: 26 });
      for (const [i, kk] of vol) { const [X, Y] = trajet(i, kk); halo(x, X, Y, 20, OR, 0.5); for (let j = 1; j < 9; j++) { const [tx, ty] = trajet(i, Math.max(0, kk - j * 0.022)); pixel(x, tx + (hash(i, j) - 0.5) * 6, ty + (hash(i, j + 9) - 0.5) * 6, rgba(j % 3 ? '#ffc94f' : LILAS, 1 - j / 9), j < 3 ? 2 : 1); } }
    });
    for (const [i, kk, k] of vol) { const [x, y] = trajet(i, kk); P.pose(c, LIBRES[i % 5], { x, y, s: (0.62 + 0.3 * hash(i, 6)) * clamp(k * 6) * (1 - 0.5 * inv(0.85, 1, k)), ang: (hash(i, 7) - 0.5) * 7 * (1 - kk), reflet: [CLAIR, 0.2 + 0.2 * Math.sin(t * 20 + i)] }); }
    grain(c, (x) => { if (u >= 0) for (let i = 0; i < NB; i++) { const k = (u - part(i) - VOL) / 0.35; if (k > 0 && k < 1) { const [X, Y] = trajet(i, 1); scintille(x, X, Y, 4 + 7 * cloche(k), cloche(k), CLAIR, k); } } if (fin > 0) halo(x, BX, 330, 76, '#ff9a1e', 0.14 * fin); });
    c.restore();
    flash(c, 0.1 * cloche(inv(EVEIL, EVEIL + 0.35, t)), '#b07bff');
  },
};
