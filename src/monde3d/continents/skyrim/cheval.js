/* LE CHEVAL DE MONTAGNE : un petit cheval des fjords, crinière en brosse, sellé et chaussé de lunettes de soleil, qui dédaigne l'escalier et grimpe la paroi tout droit.
   Le corps vient de equide.js (une seule peau, un squelette). Repère du cheval : +x vers l'avant, +y vers le dos, sabots à y = 0 ; il est ensuite couché contre la paroi. Les sabots suivent la vraie roche. */
import { THREE, PI, sin, cos, abs, max, min, mix, lisse, borne, coul, allege } from './outils.js';
import { equide, surTete, meche, courroie, etoffe, bride, fanons, crete } from './equide.js';
import { montagne } from './plan.js';
const R = { robe: '#c2a076', clair: '#efe2c8', ombre: '#8f6f4e', crin: '#f6ead0', raie: '#2f201b', sabot: '#2b2422', cuir: '#6a3520', cuirF: '#3f2016', tapis: '#2a6687', tapis2: '#f0c35a', rouge: '#a5432f', or: '#e2b34a' }, Q0 = Object.fromEntries(Object.entries(R).map(([n, c]) => [n, coul(c)])), CT = new THREE.Color(), DEUX = [-1, 1];
const E = 1.3, V3 = (x, y, z) => new THREE.Vector3(x, y, z), sol = (x, z) => V3(x, montagne(x, z), z), BAS = sol(11.12, -3.28), HAUT = sol(11.92, -3.95); // la face basse, au pied de l'escalier : plus haut, le parchemin du jeu lui cacherait les lunettes
/* Robe isabelle : raie de mulet, ventre et mufle clairs, zébrures aux jambes */
function robe(x, y, z, n, u) {
  const t = CT.copy(Q0.robe).lerp(Q0.ombre, .5 * lisse(.3, 1, n[1])).lerp(Q0.clair, .85 * lisse(-.05, -.75, n[1]));
  if (u > -.5) return t.lerp(Q0.clair, .55 * lisse(.2, .34, u)).lerp(Q0.ombre, .75 * lisse(.375, .43, u));
  t.lerp(Q0.raie, .92 * lisse(.034, .012, abs(z)) * lisse(.6, .9, n[1]) * lisse(.3, .1, x)); return t.lerp(Q0.raie, lisse(.36, .2, y) * .85).lerp(Q0.raie, .6 * lisse(.35, .8, sin(y * 78)) * lisse(.56, .5, y) * lisse(.3, .38, y));
}
function habiller(q) {
  const k = q.peau, t = q.sur('tete');
  /* crinière en brosse : claire dehors, noire au milieu, taillée en arc */
  const n = 24;
  for (let i = 0; i < n; i++) { const u = (i + .5) / n, [x, y] = crete(u), h = (.085 + .075 * sin(PI * mix(.12, .95, u))) * (.95 + .1 * ((i * 5) % 3) / 2), a = mix(2.2, 1.75, u), c = cos(a), s = sin(a); for (const [z, col, g] of [[0, R.raie, 1.16], [.02, R.crin, 1], [-.02, R.crin, 1]]) meche(k, [[x - c * .02, y - s * .02, z], [x + c * h * .5 * g, y + s * h * .5 * g, z * 1.5], [x + c * h * g + .012, y + s * h * g, z * 1.25]], .07, z ? .02 : .016, col, z ? '#fffaf0' : '#4a352c', [.7, .7, 0], 3, .62); }
  for (let i = 0; i < 5; i++) { const z = (i - 2) * .017; meche(t, [surTete(-.03, .01, z * .8), surTete(.0, .065, z), surTete(.05, .062, z * 1.6), surTete(.09, .04, z * 2)], .036, .013, i % 2 ? R.crin : R.raie, i % 2 ? '#fffaf0' : '#4a352c', [0, 0, 1], 4); }
  /* queue : noire au cœur, claire autour */
  const kq = q.sur('queue1'); for (let i = 0; i < 16; i++) { const a = i * 2.4, w = .048 * Math.sqrt((i + 1) / 16), x = cos(a) * w, z = sin(a) * w, L = .62 + .13 * ((i * 7) % 5) / 4, d = i < 6; meche(kq, [[-.5, .93, z * .4], [-.595, .935 + x * .4, z * .7], [-.665 + x, .82, z * 1.3], [-.695 + x * 1.5 + .014 * sin(i), .6, z * 1.9 + .02 * sin(i * 1.7)], [-.66 + x * 1.5, .93 - L, z * 1.4]], .068, .024, d ? R.raie : '#d8c39c', d ? '#4a352c' : '#fff6e2', [-z, .1, x + .02], 7); }
  fanons(q, '#d9c5a0', '#fbf1dc', .82);
  /* tapis tissé : bordure d'or, chevrons rouges */
  etoffe(k, (u, v) => { const b = min(u * .46, (1 - u) * .46), w = min(v, 1 - v), a = mix(-1.62, 1.62, v), f = b < .022 || w < .03; return { x: mix(-.235, .225, u), a, e: .016 * lisse(0, .02, b) * lisse(0, .02, w), c: f ? R.tapis2 : b < .075 ? R.rouge : w < .1 ? R.rouge : R.tapis }; }, 12, 22);
  /* selle : quartiers arrondis, siège creusé entre pommeau et troussequin */
  etoffe(k, (u, v) => { const a = mix(-1.42, 1.42, v), c = abs(a), b = min(u, 1 - u), w = min(v, 1 - v), l = mix(.075, .155, lisse(1.42, 1.0, c)); return { x: .03 + .045 * lisse(.6, 1.3, c) + mix(-l, l, u), a, e: .03 * lisse(0, .1, b) * lisse(0, .05, w), c: b < .1 || w < .05 ? R.cuirF : '#8a4a2b' }; }, 8, 20);
  etoffe(k, (u, v) => { const a = mix(-.62, .62, v), c = abs(a) / .62, l = mix(.17, .12, c * c), b = min(u, 1 - u), h = .062 + .075 * lisse(.3, .0, u) + .05 * lisse(.74, 1, u); return { x: .0 + mix(-l, l, u), a, e: mix(h, .03, c ** 2.2) * lisse(0, .05, b), c: b < .09 ? R.cuirF : c > .84 ? R.cuirF : '#6b3521' }; }, 14, 10);
  { const arc = (x, h, m) => Array.from({ length: 7 }, (_, i) => { const a = mix(-m, m, i / 6); return [x + .02 * cos(a * 2), 1.0 + h * cos(a * 1.35), .2 * sin(a)]; }); k.tube('lisse', R.cuirF, arc(-.17, .135, .62), .018, 12, 6); k.tube('lisse', R.cuirF, arc(.15, .11, .5), .016, 10, 6); }
  k.tube('lisse', R.cuirF, [[.155, 1.09, 0], [.175, 1.145, 0], [.2, 1.165, 0]], .018, 6, 7); k.boule('lisse', R.or, .026, .207, 1.17, 0, { n: 8 });
  courroie(k, R.cuirF, Array.from({ length: 12 }, (_, i) => { const a = mix(1.1, 2 * PI - 1.1, i / 11); return [.05, .78 + .25 * cos(a), .22 * sin(a)]; }), .036, .009);
  for (const v of DEUX) { /* étrivières et étriers, bricole, sacoches */
    k.tube('lisse', R.cuirF, [[.02, .86, v * .235], [-.0, .74, v * .232], [-.045, .6, v * .222]], .011, 6, 5); k.tore('lisse', '#d4d9e2', .046, .011, -.06, .55, v * .222, { n: 12, ry: .4 }); k.boite('lisse', '#d4d9e2', .075, .012, .045, -.06, .503, v * .222);
    courroie(k, R.cuir, [[.1, .8, v * .2], [.28, .8, v * .2], [.43, .8, v * .16], [.53, .8, v * .07], [.54, .8, 0]], .03, .008); k.boule('lisse', R.or, .022, .345, .815, v * .222, { n: 7, sz: .6 });
    etoffe(k, (a, b) => { const w = min(a, 1 - a), g = min(b, 1 - b), h = v > 0 ? b : 1 - b, q = lisse(0, .16, w) * lisse(0, .16, g); return { x: mix(-.445, -.225, a), a: v > 0 ? mix(1.1, 1.92, b) : mix(-1.92, -1.1, b), e: .075 * q * (h < .52 ? 1.12 : .92), c: w < .06 || g < .05 ? R.cuirF : h < .5 ? R.cuir : h < .6 ? R.cuirF : '#9a6239' }; }, 9, 11);
    for (const x of [-.385, -.285]) { k.tube('lisse', R.cuirF, [[x, .895, v * .235], [x, .85, v * .288], [x, .775, v * .3]], .01, 5, 4); k.boule('lisse', R.or, .016, x, .775, v * .304, { n: 6 }); }
  }
  courroie(k, R.cuirF, [[-.335, .84, -.19], [-.335, .97, -.1], [-.335, 1.0, 0], [-.335, .97, .1], [-.335, .84, .19]], .07, .012);
  /* couverture roulée et sanglée, bouts en colimaçon */
  k.dans(-.3, 1.065, 0, 0, 1, () => { k.cyl('lisse', R.rouge, .07, .07, .42, 16, 0, -.21, 0, { rx: PI / 2, y: 0 }); }); for (const v of DEUX) { k.tore('lisse', R.cuirF, .073, .011, -.3, 1.065, v * .12, { n: 14 }); k.tore('lisse', R.tapis2, .052, .008, -.3, 1.065, v * .212, { n: 12 }); k.tore('lisse', R.tapis2, .026, .008, -.3, 1.065, v * .214, { n: 9 }); }
  bride(q, R.cuirF, R.or); const g = q.sur('renes'); for (const v of DEUX) g.tube('lisse', R.cuirF, [surTete(.35, -.088, v * .056), [.66, .96, v * .15], [.46, .93, v * .165], [.28, 1.03, v * .11], [.17, 1.12, v * .02]], .0085, 20, 4); q.renes = x => { const a = borne((x - .2) / .5), s = a * a * (3 - 2 * a); return [[2, s], [0, 1 - s]]; };
  for (const v of DEUX) t.tube('lisse', '#4a342c', [surTete(.44, -.088, v * .02), surTete(.4, -.1, v * .036), surTete(.345, -.088, v * .047), surTete(.315, -.066, v * .054)], .0065, 9, 5); // un petit sourire en coin
  /* les lunettes de soleil, posées sur le front : +y vers la nuque, +z vers le ciel */
  t.M.push(t.M.at(-1).clone().multiply(new THREE.Matrix4().makeBasis(V3(0, 0, -1), V3(...surTete(-1, 0)).sub(V3(...surTete(0, 0))).normalize(), V3(...surTete(0, 1)).sub(V3(...surTete(0, 0))).normalize()).setPosition(...surTete(.135, .024))));
  const verre = f => { const P = []; for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI, c = cos(a), s = sin(a), e = 2 / 3.2; P.push([.099 * f * Math.sign(c) * abs(c) ** e, .078 * f * Math.sign(s) * abs(s) ** e * (s < 0 ? 1.14 : .9)]); } return P; };
  for (const v of DEUX) t.dans(v * .1, 0, -.004, v * .42, 1, () => { t.plaque('lisse', '#14141c', verre(1), .02, 0, 0, 0, { bord: .006 }); t.plaque('lisse', '#23263a', verre(.84), .008, 0, 0, .017); t.plaque('lisse', '#4f6fb0', [[-.066, -.03], [-.03, .058], [.012, .058], [-.03, -.052]], .004, 0, 0, .023); t.plaque('lisse', '#e6f3ff', [[.02, -.03], [.042, .03], [.056, .03], [.034, -.03]], .004, 0, 0, .023); });
  t.boite('lisse', '#14141c', .05, .02, .024, 0, .02, .02); for (const v of DEUX) t.tube('lisse', '#14141c', [[v * .19, .02, -.045], [v * .165, .09, -.075], [v * .1, .15, -.075]], .011, 8, 5); t.M.pop();
}
const PHASE = [0, .5, .55, .05];
export function cheval() {
  const G = new THREE.Group(), e = equide({ teinte: robe, oreilles: '#b5946c', dedans: '#3a2620', sabot: R.sabot, liseret: '#4a3a30', habiller }), B = e.groupe, os = e.os; G.userData.vif = true; G.add(B);
  /* repère de la paroi : e1 vers le haut, e3 vers le vide */
  const e1 = HAUT.clone().sub(BAS).normalize(), e3 = V3(-1, 0, .52); e3.addScaledVector(e1, -e3.dot(e1)).normalize(); const cote = e1.clone().cross(e3); G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e1, e3, cote));
  /* la roche sous chaque ligne de sabots, mesurée une fois : écart à la ligne, le long de la montée */
  const NT = 90, A0 = -1.2, A1 = 4.6, p = V3(), T = [-1, 1].map(v => Float32Array.from({ length: NT + 1 }, (_, i) => { const a = mix(A0, A1, i / NT); let lo = -1.1, hi = 1.3; for (let j = 0; j < 16; j++) { const m = (lo + hi) / 2; p.copy(BAS).addScaledVector(e1, a).addScaledVector(cote, v * .118 * E).addScaledVector(e3, m); montagne(p.x, p.z) > p.y ? lo = m : hi = m; } return hi; })), roche = (v, a) => { const u = borne((a - A0) / (A1 - A0)) * NT, i = min(NT - 1, u | 0), t = T[v > 0 ? 1 : 0]; return mix(t[i], t[i + 1], u - i); };
  const assise = a => { let s = 0, m = -9; for (let i = -5; i <= 5; i++) { const q = max(roche(1, a + i * .13), roche(-1, a + i * .13)); s += q; m = max(m, q); } return mix(s / 11, m, .55); };
  const CYCLE = 22, FOULEE = .22;
  const maj = t => {
    /* il grimpe, s'arrête pour frimer, puis glisse un peu et repart */
    const c = (t + 5) % CYCLE, s = c < 12 ? lisse(0, 12, c) : c < 18 ? 1 : 1 - lisse(18, 20.4, c), monte = lisse(.2, 1.2, c) * (1 - lisse(10.8, 12, c)), frime = lisse(12.2, 13.6, c) * (1 - lisse(16.8, 18, c)), glisse = lisse(18, 18.5, c) * (1 - lisse(20, 20.8, c)), a = .95 + .85 * s, ph = (c < 12 ? lisse(0, 12, c) : 1) * 2; // deux foulées par montée : les sabots posés ne patinent pas
    const haut = assise(a) - .06 + .012 * sin(t * 2.2) + .03 * monte * abs(sin(ph * 2 * PI)) - .05 * glisse, tr = (assise(a + .5) - assise(a - .5)) * .7; G.position.copy(BAS).addScaledVector(e1, a).addScaledVector(e3, haut); G.scale.setScalar(E); B.rotation.set(.035 * monte * sin(ph * 2 * PI), 0, Math.atan2(tr, 1) + .02 * sin(t * 1.1)); B.position.set(.015 * glisse * sin(t * 31), 0, 0);
    /* chaque sabot vise la roche sous lui */
    for (let i = 0; i < 4; i++) { const av = i < 2, x0 = av ? .365 : -.405, f = (ph + PHASE[i]) % 1, vol = f < .32 ? f / .32 : 0, pas = f < .32 ? -.5 + vol : .5 - (f - .32) / .68, X = x0 + (av ? .1 : -.02) + pas * FOULEE * mix(.35, 1, monte) + .05 * glisse * sin(t * 24 + i * 1.7), r = a => (roche(i % 2 ? -1 : 1, a + X * E) - haut) / E, Y = r(a) + .13 * sin(vol * PI) * monte + .012, pente = Math.atan2(r(a + .1) - r(a - .1), .2 / E) * .6 - 1.0 * sin(vol * PI) * monte;
      const cr = cos(B.rotation.z), sr = sin(B.rotation.z), q = borne(pente - B.rotation.z, -1.2, .7), dx = X * cr + Y * sr, dy = -X * sr + Y * cr, bx = av ? -.035 : -.041; e.jambe(i, dx + bx * cos(q) - .125 * sin(q) - (x0 + bx), dy + bx * sin(q) + .125 * cos(q) - .125, q); }
    /* il tend l'encolure vers le sommet ; en pause, il se retourne pour frimer */
    os.cou.rotation.set(.38 * frime, -.3 * frime * (.75 + .25 * sin(t * .9)), -.3 + .06 * monte * sin(ph * 4 * PI) + .1 * glisse, 'YXZ'); os.tete.rotation.set(.42 * frime, -.36 * frime * (.75 + .25 * sin(t * .9)) + .07 * sin(t * .8), .3 + .05 * monte * sin(ph * 4 * PI - .7) + .12 * frime * sin(t * 2.6) + .1 * glisse, 'YXZ'); os.oreilleG.rotation.x = .1 * sin(t * 1.3); os.oreilleD.rotation.x = -.1 * sin(t * 1.1);
    os.queue1.rotation.set(.3 * sin(t * 1.7) * (1 - .6 * glisse), 0, -1.15 + .1 * sin(t * 1.1) - .5 * glisse); os.queue2.rotation.set(.32 * sin(t * 1.7 - .8), 0, -.3 + .1 * sin(t * 1.1 - .6));
  };
  maj(2); return { groupe: G, maj, triangles: e.triangles };
}
