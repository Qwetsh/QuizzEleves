/* LE CHÂTEAU : éperon rocheux, enceinte à cinq tours, châtelet à pont-levis, logis seigneurial, chapelle et donjon.
   Tout est posé à l'altitude Y0 ; x et z sont ceux de l'île. */
import { THREE, cellule, fbm, lisse, mix } from '../../socle/index.js';
import { respire } from '../../socle/respire.js';
import * as B from './batir.js';
const { PI, sin, cos, atan2, hypot, PIERRE, SOUB, ARDOISE, OR, BOIS, BOIS2 } = B;
export const Y0 = 3.1, SOMMETS = [[-17.2, -4.5], [-8.7, -5], [-8.5, -9.3], [-12.6, -10.7], [-17, -8.8]], PORTE = [-14.4, -4.65];
const ROUGE = '#c22f2f', JAUNE = '#f2bb3a', BLEU = '#2f55b8', BLANC = '#f3ead6';
export async function chateau(k, ile, D) {
  const [A, Bb, C, E, F] = SOMMETS; k.eclat = 1.7;
  const u = (x) => [x, A[1] + (Bb[1] - A[1]) * (x - A[0]) / (Bb[0] - A[0])];
  k.dans(0, Y0, 0, 0, 1, () => {
    // Enceinte. La courtine avant est coupée par le châtelet.
    B.courtine(k, A, u(PORTE[0] - 1.1), 2.2, { fentes: false }); B.courtine(k, u(PORTE[0] + 1.1), Bb, 2.2); B.courtine(k, Bb, C, 2.4); B.courtine(k, C, E, 2.6); B.courtine(k, E, F, 2.6); B.courtine(k, F, A, 2.4);
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    B.tourRonde(k, ...A, 1.02, 3.3, { toit: 2.3, bas: 3.3, baies: [[.15, 1.75, .24, .52], [-.75, 2.35, .2, .44], [1.1, 2.3, .2, .44]], fentes: [[-.3, .75], [.6, .75]] });
    B.tourRonde(k, ...Bb, 1.12, 2.9, { toit: 2.1, bas: 3.3, baies: [[-.1, 1.7, .26, .52], [.85, 1.7, .22, .46]], fentes: [[.4, .75], [-.55, .75]] });
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    B.tourRonde(k, ...C, .85, 4.2, { toit: 2.1, bas: 3.3, baies: [[.1, 3, .22, .48], [1.2, 2.6, .22, .48]] });
    B.tourRonde(k, ...E, .8, 4.6, { toit: 2, bas: 3.3, baies: [[0, 3.5, .2, .46]] });
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    B.tourRonde(k, ...F, .92, 5, { toit: 2.5, bas: 3.3, baies: [[.1, 3.7, .24, .52], [-1, 3, .22, .46], [1.1, 3, .22, .46]], fentes: [[.3, 2.5]] });
    // Tour demi-ronde au milieu de la longue courtine, terrasse ouverte et bannière
    { const m = u(-11.2); B.tourRonde(k, m[0], m[1] + .05, .72, 2.75, { toit: 0, bas: 2.6, fentes: [[0, .8], [.7, 1.2], [-.7, 1.2]], baies: [[0, 1.75, .2, .42]] }); D.mat(k, m[0], 2.7, m[1], 1.5, .95, .55, ROUGE, JAUNE); }
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    chatelet(k, D);
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    donjon(k, D);
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    logis(k, D);
  }); await respire(); k.dans(0, Y0, 0, 0, 1, () => {
    // Bannières pendues à la courtine
    for (const [x, c, d, o] of [[-12.75, ROUGE, JAUNE, 'bord'], [-9.95, BLEU, JAUNE, 'bord']]) { const p = u(x); D.poser(k, p[0], 1.98, p[1] + .44, -.05, .56, 1.35, c, d, { pend: true, motif: o }); k.boite('bois', BOIS2, .7, .05, .05, p[0], 1.97, p[1] + .43); }
    // Cour : puits, foin, charrette, appentis d'écurie
    k.cyl('pierre', SOUB, .32, .34, .34, 14, -11, 0, -6.5); k.cyl('lisse', '#16304a', .24, .24, .02, 14, -11, .33, -6.5); B.tonneau(k, -9.8, 0, -6.1); B.tonneau(k, -9.5, 0, -6.3); B.caisse(k, -12.2, 0, -6);
    k.boite('pierre', '#b9a78d', 8, .12, 5, -12.8, -.05, -7.2);
  });
  await respire(); rampe(k, ile); await respire(); eperon(k, ile);
}
function chatelet(k, D) {
  k.dans(PORTE[0], 0, PORTE[1], -.03, 1, () => {
    for (const s of [-1, 1]) B.tourRonde(k, s * 1.12, .35, .66, 3.35, { toit: 1.9, bas: 2.8, tambour: .42, baies: [[s * .15, 1.95, .2, .46]], fentes: [[0, .75], [-s * .5, 1.4]] });
    const w = 1.5, h = 2.95, porte = B.arc(.92, 1.42, true).map(p => [p[0], p[1]]); // façade percée : vraie voûte, fond sombre
    k.plaque('pierre', PIERRE, [[-w / 2, -1.6], [w / 2, -1.6], [w / 2, h], [-w / 2, h]], .4, 0, 0, .7, { trous: [porte.slice().reverse()] });
    k.boite('lisse', '#1a1320', 1, 1.5, .1, 0, 0, .1); k.boite('pierre', PIERRE, w, h, .7, 0, 0, -.35); k.boite('pierre', '#b8a588', .92, .14, 1.5, 0, -.08, .16); for (const s of [-1, 1]) k.boite('lumineux', '#ff9c3a', .05, .3, .3, s * .47, .75, .28);
    k.plaque('platre', '#e2d6bf', B.arc(1.16, 1.58, true), .1, 0, 0, .9, { trous: [porte.slice().reverse()] });
    for (let i = -3; i <= 3; i++) { k.boite('metal', '#4b4653', .038, 1.05, .038, i * .125, .52, .62); k.cone('metal', '#4b4653', .03, .1, 4, i * .125, .43, .62, { rx: PI }); } for (let i = 0; i < 5; i++) k.boite('metal', '#4b4653', .86, .035, .035, 0, .62 + i * .2, .64); // herse à demi levée
    k.dans(0, 0, .9, 0, 1, () => { B.machicoulis(k, PIERRE, 1.35, 2.75, 0, .22); B.creneaux(k, PIERRE, 1.35, .16, 3.05); // écu
      k.plaque('metal', OR, [[-.25, .56], [.25, .56], [.25, .22], [.14, .05], [0, -.06], [-.14, .05], [-.25, .22]], .06, 0, 1.78, .04); k.plaque('tissu', ROUGE, [[-.2, .51], [.2, .51], [.2, .23], [.11, .08], [0, 0], [-.11, .08], [-.2, .23]], .05, 0, 1.78, .07); k.boite('metal', OR, .07, .4, .03, 0, 1.86, .1); k.boite('metal', OR, .32, .07, .03, 0, 2.06, .1); });
    k.boite('planches', '#8a6a48', 1.6, .06, 1.1, 0, 2.95, .2); D.mat(k, 0, 2.95, .1, 1.75, 1.05, .6, BLEU, JAUNE);
    // Pont-levis baissé et ses chaînes
    k.dans(0, -.06, .9, 0, 1, () => { for (let i = 0; i < 6; i++) k.boite('planches', '#8d6238', 1.02, .08, .21, 0, .02 + .004 * (i % 2), .12 + i * .215); for (const s of [-1, 1]) { k.boite('bois', BOIS, .09, .09, 1.35, s * .42, -.07, .66); k.boite('metal', '#4b4653', .06, .1, 1.3, s * .5, .04, .66); chaine(k, [s * .5, 1.85, .05], [s * .5, .14, 1.2]); } });
    for (const s of [-1, 1]) { k.boite('metal', '#3c3742', .05, .05, .16, s * .62, 1.25, .97); B.lanterne(k, s * .62, 1.3, 1.07, 1.15); }
  });
}
function chaine(k, a, b) { const n = 15; for (let i = 0; i < n; i++) { const t = (i + .5) / n; k.tore('metal', '#5d5866', .045, .013, a[0], a[1] + (b[1] - a[1]) * t - .1 * sin(t * PI), a[2] + (b[2] - a[2]) * t, { n: 8, ry: i % 2 ? PI / 2 : 0, rx: i % 2 ? 0 : -.9, sz: 1 }); } }
function donjon(k, D) {
  k.dans(-13.5, 0, -8.15, 0, 1, () => { const L = 2.7, H = 5.9, c = '#e2d0aa';
    k.boite('pierre', SOUB, L + .5, .5, L + .5); k.add('pierre', B.gradins([[L / 2 + .25, L / 2 + .25, .5], [L / 2, L / 2, .95]]), SOUB); k.boite('pierre', c, L, H, L); for (const y of [2.45, 4.05]) k.boite('platre', '#e4d9c3', L + .12, .08, L + .12, 0, y, 0);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { k.boite('pierre', '#cdb990', .5, H - .2, .5, a * (L / 2 - .12), 0, b * (L / 2 - .12)); // échauguettes d'angle
      k.dans(a * (L / 2 + .02), H - .75, b * (L / 2 + .02), 0, 1, () => { k.add('platre', B.revolution([[.02, -.55], [.12, -.42], [.13, -.36], [.24, -.24], [.25, -.17], [.38, -.02], [.4, .04]], 18), '#e6d7b4'); k.add('pierre', B.revolution([[.38, 0], [.38, 1.45]], 18), c); k.add('platre', B.revolution([[.38, 1.36], [.45, 1.42], [.45, 1.5], [.3, 1.5]], 18), '#e4d9c3'); const an = atan2(a, b); k.dans(sin(an) * .37, .75, cos(an) * .37, an, 1, () => B.baie(k, 0, 0, .15, .38, { meneau: false, e: .045 })); B.toitCone(k, ARDOISE, .52, 1.35, 0, 1.48, 0, { n: 20 }); }); }
    for (const r of [0, PI / 2, PI, -PI / 2]) k.dans(sin(r) * L / 2, 0, cos(r) * L / 2, r, 1, () => { B.machicoulis(k, c, L - .5, H - .05, 0, .24); B.creneaux(k, c, L - .55, .17, H + .25); B.baie(k, 0, 4.42, .5, .92); for (const s of [-1, 1]) B.baie(k, s * .55, 2.85, .24, .62, { meneau: false }); B.meurtriere(k, 0, 1.5); });
    k.dans(0, 0, L / 2, 0, 1, () => { D.poser(k, 0, 4.12, .1, 0, .62, 1.75, ROUGE, JAUNE, { pend: true }); k.boite('bois', BOIS2, .78, .05, .06, 0, 4.12, .1); });
    k.boite('platre', '#e6d9bf', L - .5, .85, L - .5, 0, H, 0); for (const r of [0, PI / 2, PI, -PI / 2]) k.dans(sin(r) * (L / 2 - .25), H, cos(r) * (L / 2 - .25), r, 1, () => { B.facade(k, L - .5, .85, { style: 'croix' }); });
    B.toitPavillon(k, ARDOISE, L + .1, L + .1, 2.15, 0, H + .85, 0, { f: .28, q: .28 }); for (const s of [-1, 1]) { k.cyl('metal', OR, .012, .035, .6, 6, s * .28, H + 2.95, 0); k.boule('metal', OR, .06, s * .28, H + 3.55, 0, { n: 8 }); }
    k.dans(0, H + 1.12, 1.2, 0, 1, () => { k.boite('platre', '#e6d9bf', .5, .5, .6, 0, 0, -.2); B.baie(k, 0, .06, .24, .4, { z: .1, meneau: false }); B.toit(k, { c: ARDOISE, W: .5, D: .62, H: .42, deb: .09, debp: .07, y: .5, z: -.16, ep: .06, mur: { c: '#e6d9bf' }, chevrons: false }); });
    B.cheminee(k, .95, H + .6, -.6, 1.7, { l: .34, taille: .9 });
    // Tourelle d'escalier, point le plus haut
    k.dans(-1.6, 0, .55, 0, 1, () => { B.tourRonde(k, 0, 0, .56, 8.1, { toit: 2.2, tambour: .4, evase: 1.1, tc: '#4a6fc0', baies: [[.1, 6.7, .2, .5], [-1.2, 6.7, .2, .5], [.35, 4.9, .16, .4], [0, 3.1, .16, .4], [-.4, 1.8, .16, .4]] }); D.mat(k, 0, 10.6, 0, 1.15, 1.3, .62, ROUGE, JAUNE, { ry: .25 }); });
  });
}
function logis(k, D) { // grande salle aux hautes baies, chapelle en retour
  k.dans(-10.35, 0, -8.05, 0, 1, () => { const l = 3, p = 1.9, h = 2.9, c = '#e6d6b2';
    k.boite('pierre', SOUB, l + .16, .45, p + .16); k.boite('pierre', c, l, h, p); k.boite('platre', '#e8ddc8', l + .1, .08, p + .1, 0, h - .1, 0); for (let i = 0; i < 4; i++) { const x = (i / 3 - .5) * (l - .1); k.boite('pierre', '#cdb990', .22, h - .7, .34, x, 0, p / 2 + .1); k.add('platre', B.gradins([[.13, .2, 0], [.13, .02, .32]]), '#e4d9c3', { x, y: h - .72, z: p / 2 + .1 }); if (i < 3) B.baie(k, x + (l - .1) / 6, .95, .48, 1.35, { c: ['#ffb24e', '#ff9a5c', '#ffc873'][i], z: p / 2 }); }
    k.dans(l / 2, 0, 0, PI / 2, 1, () => { B.baie(k, 0, 1, .5, 1.3); }); B.toit(k, { c: ARDOISE, W: p, D: l, H: 1.6, y: h, ry: PI / 2, mur: { m: 'pierre', c }, deb: .2, debp: .06 });
    for (const x of [-.9, .05, 1]) B.lucarne(k, x, h, p / 2, 1.6, '#e6d9bf', ARDOISE, BOIS, { w: .42, h: .46 }); B.cheminee(k, -1.2, h + .5, -.35, 1.7, { l: .42 }); B.cheminee(k, 1.15, h + .6, -.4, 1.35, { l: .32, taille: .8 }); });
}
function rampe(k, ile) { // escalier de pierre sur arches, du chemin jusqu'au pont-levis
  const x0 = -15.2, x1 = -13.5, x2 = -9.1, z = -2.35, H = Y0 - .03, c = '#cdba96', bas = -.7, haut = x => x < x1 ? H : H + (.12 - H) * (x - x1) / (x2 - x1), trou = (X, w, h) => B.arc(w, h).map(p => [p[0] + X, p[1] - .4]).reverse();
  k.plaque('pierre', c, [[x0, bas], [x2, bas], [x2, .1], [x1, H], [x0, H]], 1.16, 0, 0, z, { trous: [trou(-14.35, .95, 2.55), trou(-12.75, .95, 2.05), trou(-11.35, .8, 1.35)] });
  for (const [X, w, h] of [[-14.35, .95, 2.55], [-12.75, .95, 2.05], [-11.35, .8, 1.35]]) { const a = B.arc(w, h); k.plaque('platre', '#e6d7b4', a.map(([x, y]) => [x * (w + .2) / w, y * (h + .1) / h]), 1.24, X, -.4, z, { trous: [a.slice().reverse()] }); }
  for (let i = 0; i < 17; i++) { const x = x1 + (x2 - x1) * (i + .5) / 17; k.boite('pierre', i % 2 ? '#d6c8ae' : '#c9baa0', (x2 - x1) / 17 + .06, .2, .92, x, haut(x) - .13, z); } k.boite('pierre', '#d6c8ae', x1 - x0, .08, 1.06, (x0 + x1) / 2, H - .03, z);
  for (const s of [-1, 1]) { const q = z + s * .53; k.plaque('pierre', c, [[x1, H - .1], [x2, 0], [x2, .42], [x1, H + .36]], .14, 0, 0, q); B.barre(k, 'platre', '#e3d8c4', [x1, H + .4, q], [x2, .46, q], .2, .06); if (s > 0) { k.boite('pierre', c, x1 - x0, .42, .14, (x0 + x1) / 2, H - .06, q); k.boite('platre', '#e3d8c4', x1 - x0 + .05, .06, .2, (x0 + x1) / 2, H + .35, q); } k.boite('pierre', c, .3, .85, .3, x2 + .05, -.2, q); k.boite('platre', '#e3d8c4', .36, .07, .36, x2 + .05, .64, q); B.lanterne(k, x2 + .05, .73, q, 1.3); k.boite('pierre', c, .24, .7, .24, x1, H - .1, q); k.boule('platre', '#e3d8c4', .13, x1, H + .7, q, { n: 10 }); }
  k.boite('pierre', c, .14, .42, 1.06, x0 + .02, H - .06, z); 
}
const EP = [-12.8, -7.4, 5.7, 3.75], bordEp = (a, q) => { const c = cos(a), s = sin(a), R = (Math.abs(c) ** 3 + Math.abs(s) ** 3) ** (-1 / 3); return [EP[0] + c * R * EP[2] * q, EP[1] + s * R * EP[3] * q]; };
function eperon(k, ile) { // falaise en orgues tout autour de l'éperon, corniches moussues, éboulis
  const nu = 260, nv = 20, P = [], I = [[], [], [], []], a0 = -.75, a1 = PI + .75;
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = a0 + (a1 - a0) * i / nu, v = j / nv, [f1, f2, id] = cellule(a * 6.5, 2.5 + .25 * v), org = lisse(0, .28, f2 - f1), l1 = .3 + .22 * id, l2 = .66 + .2 * (1 - id), q = .95 + .1 * lisse(0, .1, v) + .085 * org * lisse(.05, .16, v) - .04 + .05 * id + .045 * lisse(l1 - .03, l1 + .03, v) + .05 * lisse(l2 - .03, l2 + .03, v) + .05 * (fbm(a * 11, v * 7) - .5) + .04 * v + .022 * (fbm(a * 34, v * 16, 2) - .5) * lisse(.1, .2, v), [x, z] = bordEp(a, q), haut = Y0 + .05 - .5 * (1 - lisse(.55, .8, Math.abs(x - PORTE[0]))) * (z > -5 ? 1 : 0); P.push(x, haut - (haut + .75) * (v < .1 ? v * .35 : mix(.035, 1, (v - .1) / .9)) - .16 * (1 - org) * lisse(.05, .15, v), z);
    if (i < nu && j < nv) { const m = i * (nv + 1) + j, pres = Math.abs(v - l1) < .035 || Math.abs(v - l2) < .035; I[j < 2 || (pres && id > .45) ? 0 : 1 + (id * 7 + (v > l1 ? 1 : 0) + (v > l2 ? 1 : 0) | 0) % 3].push(m, m + nv + 1, m + 1, m + 1, m + nv + 1, m + nv + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I.flat()); g.computeVertexNormals(); k.varie = 0; I.forEach((ix, i) => { const h = g.clone(); h.setIndex(ix); k.add(i ? 'roche' : 'feuille', h, ['#6f8c3a', '#c4ad8b', '#a8917a', '#93806f'][i]); }); k.varie = .06;
  const r = k.r, cs = ['#a8957d', '#b7a286', '#94836f']; for (let i = 0; i < 50; i++) { const a = r(a0, a1), q = r(1.2, 1.38), [x, z] = bordEp(a, q); if (ile.dedans(x, z) < .02 || ile.route.dist(x, z) < 1.35 || (x > -15.6 && x < -8.2 && z > -3.1) || hypot(x + 5.2, z + 4.7) < 1.9) continue; B.caillou(k, cs[i % 3], r(.16, .55), x, ile.hauteur(x, z) + .05, z, i, r(.7, 1.1)); }
  for (let i = 0; i < 34; i++) { const a = r(.05, PI - .05), q = r(1.09, 1.17), [x, z] = bordEp(a, q); if (x > -15.4 && x < -13.4) continue; B.touffe(k, ['#6d9438', '#86a03c', '#5c8434'][i % 3], r(.12, .28), x, r(.6, 2.75), z, i, { sy: .6 }); }
}
