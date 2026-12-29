/* LE CHEVAL DE MONTAGNE : un petit cheval des fjords, crinière en brosse, sellé et chaussé de lunettes de soleil, qui dédaigne l'escalier et grimpe la paroi tout droit.
   Repère du cheval : +x vers l'avant, +y vers le dos, sabots à y = 0 ; ce repère est ensuite couché contre la paroi. Les sabots suivent la vraie roche. */
import { THREE, Kit, PI, sin, cos, abs, max, min, mix, lisse, borne, coul, allege, tronc, barre } from './outils.js';
import { sculpter, ell, seg3, chaine, boule, poser, tuyau } from '../corps_humain_sante/sculpt.js';
import { montagne } from './plan.js';
const R = { robe: '#bfa27c', clair: '#eadcc0', ombre: '#8a6c4e', crin: '#f3e6c8', raie: '#33241f', sabot: '#2b2422', cuir: '#6a3520', cuirF: '#3f2016', tapis: '#2f6f8f', tapis2: '#f0c35a' };
const E = 1.3, V3 = (x, y, z) => new THREE.Vector3(x, y, z), sol = (x, z) => V3(x, montagne(x, z), z), BAS = sol(11.12, -3.28), HAUT = sol(11.92, -3.95); // la face basse, au pied de l'escalier : plus haut, le parchemin du jeu lui cacherait les lunettes
const pelage = () => { const a = coul(R.robe), b = coul(R.clair), c = coul(R.ombre), t = new THREE.Color(); return (x, y, z, n) => t.copy(a).lerp(b, .75 * lisse(-.1, -.8, n[1])).lerp(c, .55 * lisse(.35, .95, n[1])); };
function corps() {
  const F = [ell(.02, .76, 0, .4, .235, .215, { k: .1 }), ell(.33, .79, 0, .19, .24, .19, { k: .1 }), ell(-.33, .82, 0, .24, .235, .215, { k: .1 }), seg3([.34, .88, 0], [.52, 1.02, 0], .17, .135, { k: .1 }), ell(-.02, .64, 0, .32, .17, .2, { k: .1 })];
  for (const v of [-1, 1]) F.push(ell(.33, .7, v * .13, .13, .2, .085, { k: .07 }), ell(-.37, .72, v * .13, .17, .22, .1, { k: .07 }));
  const k = new Kit(3); poser(k, 'lisse', sculpter({ min: [-.66, .4, -.32], max: [.74, 1.24, .32], pas: .04, F, leger: 1.7, teinte: pelage() }));
  barre(k, 'lisse', R.raie, [-.52, 1.035, 0], [-.2, 1.052, 0], .035); // la raie de mulet
  /* tapis, selle, étriers, couverture roulée */
  const tap = (c, dx, r, y) => k.add('lisse', new THREE.CylinderGeometry(r, r, dx, allege() ? 14 : 26, 1, true, -1.95, 3.9), c, { rz: PI / 2, x: .0, y, z: 0 });
  tap(R.tapis, .44, .252, .775); tap(R.tapis2, .47, .247, .775); for (const v of [-1, 1]) k.boite('lisse', R.tapis2, .4, .02, .012, 0, .69, v * .25);
  k.boule('lisse', R.cuir, .15, -.0, 1.02, 0, { n: 14, sx: 1.25, sy: .42, sz: 1.0 }); k.boule('lisse', R.cuir, .1, -.17, 1.07, 0, { n: 12, sx: .45, sy: .85, sz: 1.35 }); tronc(k, R.cuirF, [[.14, 1.04, 0], [.17, 1.12, 0], [.2, 1.15, 0]], .035, .03, { n: 4, cotes: 7, matiere: 'lisse' });
  for (const v of [-1, 1]) { k.boule('lisse', R.cuir, .13, .0, .84, v * .222, { n: 12, sx: 1, sy: 1.25, sz: .36 }); barre(k, 'lisse', R.cuirF, [.0, .7, v * .275], [-.17, .62, v * .285], .02); k.tore('lisse', '#c9cdd6', .045, .012, -.21, .6, v * .285, { n: 12 }); /* les étriers pendent vers le bas de la montagne */ k.boite('lisse', '#8c5a36', .2, .2, .1, -.34, .7, v * .235); k.boite('lisse', R.cuir, .215, .1, .115, -.34, .815, v * .236); k.boule('lisse', '#e2b34a', .016, -.34, .81, v * .296, { n: 6 }); }
  k.cyl('lisse', '#a5432f', .068, .068, .42, 12, -.3, .905, 0, { rx: PI / 2 }); for (const v of [-1, 1]) k.tore('lisse', R.cuirF, .07, .012, -.3, 1.115, v * .12, { n: 12 });
  return k.groupe();
}
/* Tête et encolure, pivot à la base du cou. Lunettes : deux verres noirs posés sur le chanfrein, bien visibles d'en haut */
function encolure() {
  const F = [...chaine([[-.04, -.04, 0, .16], [.13, .13, 0, .145], [.27, .3, 0, .122]], { k: .09 }), ell(.33, .36, 0, .125, .115, .098, { k: .07 }), ...chaine([[.36, .35, 0, .1], [.55, .25, 0, .074], [.68, .185, 0, .068]], { k: .07 }), ell(.7, .172, 0, .07, .066, .068, { k: .05 }), ell(.38, .27, 0, .1, .075, .066, { k: .06 })];
  for (const v of [-1, 1]) F.push(boule(.745, .205, v * .032, .014, { op: '-', k: .012 }), ell(.62, .225, v * .042, .05, .03, .025, { k: .03 }));
  const p = pelage(), g = coul('#6b574c'), k = new Kit(4); poser(k, 'lisse', sculpter({ min: [-.24, -.24, -.2], max: [.82, .52, .2], pas: .028, F, leger: 1.6, teinte: (x, y, z, n) => p(x, y, z, n).lerp(g, .8 * lisse(.62, .75, x)) }));
  /* crinière en brosse, claire dehors et noire au milieu */
  const N = 13; for (let i = 0; i < N; i++) { const u = i / (N - 1), x = mix(-.11, .3, u), y = mix(.1, .455, u), h = .105 + .05 * sin(u * PI), a = mix(.86, .55, u); for (const [z, c, q] of [[0, R.raie, 1.12], [.022, R.crin, .94], [-.022, R.crin, .94]]) k.boite('lisse', c, .05, h * q + .06, .022, x + .035 * sin(a) - .03, y - .055, z, 0, 0, a); }
  for (const v of [-1, 1]) { tronc(k, R.robe, [[.27, .43, v * .062], [.255, .5, v * .08], [.262, .565, v * .078]], .036, .006, { n: 5, cotes: 7, matiere: 'lisse' }); k.boule('lisse', '#3a2620', .017, .265, .505, v * .087, { n: 6, sy: 2 }); }
  tronc(k, R.crin, [[.29, .47, 0], [.37, .47, .01], [.44, .41, .012]], .038, .012, { n: 5, cotes: 6, matiere: 'lisse' });
  /* bride */
  for (const [x, y, r] of [[.57, .238, .079]]) k.tore('lisse', R.cuirF, r, .01, x, y, 0, { ry: PI / 2, rx: 0, rz: -.48, n: 16 }); for (const v of [-1, 1]) { barre(k, 'lisse', R.cuirF, [.57, .23, v * .08], [.33, .3, v * .105], .015); k.boule('lisse', '#e2b34a', .017, .57, .235, v * .082, { n: 6 }); k.tube('lisse', R.cuirF, [[.57, .22, v * .085], [.3, .12, v * .19], [.06, .12, v * .16], [-.18, .22, v * .05]], .009, 14, 5); }
  /* les lunettes de soleil */
  for (const v of [-1, 1]) k.tube('lisse', '#4a342c', [[.735, .15, v * .052], [.69, .132, v * .066], [.635, .148, v * .07], [.6, .176, v * .068]], .007, 10, 5); // un petit sourire en coin
  k.dans(.425, .392, 0, PI / 2, 1.14, q => { q.pousse(0, 0, 0, 0, 1, -PI / 2 + .52); // plan des verres posé sur le chanfrein, le regard vers le haut du cheval
    const verre = v => { const P = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, c = cos(a), s = sin(a), e = 2 / 3.4; P.push([.09 * Math.sign(c) * abs(c) ** e, .072 * Math.sign(s) * abs(s) ** e * (s < 0 ? 1.12 : .92)]); } return P; };
    for (const v of [-1, 1]) { q.dans(v * .095, 0, 0, v * .5, 1, () => { q.plaque('lisse', '#101018', verre(0), .032, 0, 0, -.012); q.plaque('lisse', '#0a0c16', verre(0).map(([x, y]) => [x * .82, y * .8]), .012, 0, 0, .016); q.plaque('lisse', '#cfe8ff', [[-.05, .012], [-.022, .044], [-.004, .044], [-.044, -.002]], .004, 0, 0, .027); }); barre(q, 'lisse', '#101018', [v * .17, .03, -.03], [v * .125, .08, -.2], .024); }
    q.boite('lisse', '#101018', .05, .022, .026, 0, .018, 0); q.tire(); });
  return k.groupe();
}
function pattes() { // cuisses et canons : deux formes répétées quatre fois, articulées à chaque image
  const a = coul(R.robe), c = new THREE.Color(), n = coul(R.raie), h = new Kit(5), b = new Kit(6);
  poser(h, 'lisse', tuyau([[0, .05, 0], [0, -LA * .5, 0], [0, -LA, 0]], u => mix(.094, .05, u), { n: 10, rad: 9, teinte: u => c.copy(a).lerp(n, .5 * lisse(.6, 1, u)).clone() }));
  poser(b, 'lisse', tuyau([[0, .02, 0], [0, -LB * .5, 0], [0, -LB + .09, 0]], u => mix(.052, .04, u) + .012 * lisse(.8, 1, u), { n: 10, rad: 9, teinte: u => c.copy(a).lerp(n, mix(.55, 1, u)).clone() }));
  b.cone('lisse', R.crin, .075, .1, 9, 0, -LB + .055, 0); b.cyl('lisse', R.sabot, .048, .068, .075, 10, .008, -LB, 0);
  return [h, b].map(k => { const m = k.groupe().children[0], o = new THREE.InstancedMesh(m.geometry, m.material, 4); o.castShadow = o.receiveShadow = true; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .4, 0), 1.3); return o; });
}
const LA = .37, LB = .4, BASE = [[.34, .7, .125, 1], [.34, .7, -.125, 1], [-.38, .72, .135, 0], [-.38, .72, -.135, 0]], PHASE = [0, .5, .55, .05];
export function cheval() {
  const G = new THREE.Group(), B = new THREE.Group(), tete = encolure(), queue = new THREE.Group(); G.userData.vif = true; B.add(corps());
  tete.position.set(.47, .96, 0); B.add(tete); const kq = new Kit(8); for (const [c, z, l] of [[R.raie, 0, 1], [R.crin, .035, .92], [R.crin, -.035, .92], [R.raie, .02, .8]]) tronc(kq, c, [[0, 0, z * .4], [-.12, .05, z], [-.3 * l, .05, z * 1.6], [-.52 * l, -.02, z * 1.5], [-.72 * l, -.1, z * .5]], .062, .01, { n: 10, cotes: 7, matiere: 'lisse' }); queue.add(kq.groupe()); queue.position.set(-.55, .92, 0); B.add(queue);
  const [haute, basse] = pattes(); B.add(haute, basse); G.add(B); const UN = V3(1, 1, 1), M4 = new THREE.Matrix4(), O = V3(), QT = new THREE.Quaternion();
  /* repère de la paroi : e1 vers le haut, e3 vers le vide */
  const e1 = HAUT.clone().sub(BAS).normalize(), e3 = V3(-1, 0, .52); e3.addScaledVector(e1, -e3.dot(e1)).normalize(); const cote = e1.clone().cross(e3); G.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(e1, e3, cote));
  /* la roche sous chaque ligne de sabots, mesurée une fois : écart à la ligne, le long de la montée */
  const NT = 90, A0 = -1.2, A1 = 4.6, p = V3(), T = [-1, 1].map(v => Float32Array.from({ length: NT + 1 }, (_, i) => { const a = mix(A0, A1, i / NT); let lo = -1.1, hi = 1.3; for (let j = 0; j < 16; j++) { const m = (lo + hi) / 2; p.copy(BAS).addScaledVector(e1, a).addScaledVector(cote, v * .13 * E).addScaledVector(e3, m); montagne(p.x, p.z) > p.y ? lo = m : hi = m; } return hi; })), roche = (v, a) => { const u = borne((a - A0) / (A1 - A0)) * NT, i = min(NT - 1, u | 0), t = T[v > 0 ? 1 : 0]; return mix(t[i], t[i + 1], u - i); };
  const assise = a => { let s = 0, m = -9; for (let i = -5; i <= 5; i++) { const q = max(roche(1, a + i * .13), roche(-1, a + i * .13)); s += q; m = max(m, q); } return mix(s / 11, m, .55); };
  const D = V3(), Q = V3(0, -1, 0), CYCLE = 22, FOULEE = .22;
  const maj = t => {
    /* il grimpe, s'arrête pour frimer, puis glisse un peu et repart */
    const c = (t + 5) % CYCLE, s = c < 12 ? lisse(0, 12, c) : c < 18 ? 1 : 1 - lisse(18, 20.4, c), monte = lisse(.2, 1.2, c) * (1 - lisse(10.8, 12, c)), frime = lisse(12.2, 13.6, c) * (1 - lisse(16.8, 18, c)), glisse = lisse(18, 18.5, c) * (1 - lisse(20, 20.8, c)), a = .95 + .85 * s, ph = (c < 12 ? lisse(0, 12, c) : 1) * 2; // deux foulées par montée : les sabots posés ne patinent pas
    const haut = assise(a) + .012 * sin(t * 2.2) + .03 * monte * abs(sin(ph * 2 * PI)) - .05 * glisse, tr = (assise(a + .5) - assise(a - .5)) * .7; G.position.copy(BAS).addScaledVector(e1, a).addScaledVector(e3, haut); G.scale.setScalar(E); B.rotation.set(.035 * monte * sin(ph * 2 * PI), 0, Math.atan2(tr, 1) + .02 * sin(t * 1.1)); B.position.set(.015 * glisse * sin(t * 31), 0, 0);
    BASE.forEach((_, i) => { const [x, y, z, av] = BASE[i], f = (ph + PHASE[i]) % 1, vol = f < .32 ? f / .32 : 0, pas = f < .32 ? -.5 + vol : .5 - (f - .32) / .68, X = x + (av ? .1 : -.04) + pas * FOULEE * mix(.35, 1, monte) + .05 * glisse * sin(t * 24 + i * 1.7), Y = (roche(z, a + X * E) - haut) / E + .13 * sin(vol * PI) * monte + .02;
      const cr = cos(B.rotation.z), sr = sin(B.rotation.z), dx0 = X * cr + Y * sr, dy0 = -X * sr + Y * cr; let dx = dx0 - x, dy = dy0 - y, d = Math.hypot(dx, dy); const dm = LA + LB - .012; if (d > dm) { dx *= dm / d; dy *= dm / d; d = dm; } if (d < .2) { dx *= .2 / d; dy *= .2 / d; d = .2; }
      const w = Math.acos(borne((LA * LA + d * d - LB * LB) / (2 * LA * d), -1, 1)), al = Math.atan2(dy, dx), an = al + (av ? 1 : 1) * w, kx = cos(an) * LA, ky = sin(an) * LA; haute.setMatrixAt(i, M4.compose(O.set(x, y, z), QT.setFromUnitVectors(Q, D.set(kx, ky, 0).normalize()), UN)); basse.setMatrixAt(i, M4.compose(O.set(x + kx, y + ky, z), QT.setFromUnitVectors(Q, D.set(dx - kx, dy - ky, 0).normalize()), UN)); }); haute.instanceMatrix.needsUpdate = basse.instanceMatrix.needsUpdate = true;
    tete.rotation.set(.8 * frime, -.55 * frime * (.75 + .25 * sin(t * .9)) + .08 * sin(t * .8), -.12 + .1 * monte * sin(ph * 4 * PI) + .12 * frime * sin(t * 2.6) + .18 * glisse, 'YXZ'); queue.rotation.set(0, .38 * sin(t * 1.7) * (1 - .6 * glisse), .12 * sin(t * 1.1) - .7 * glisse);
  };
  maj(2); return { groupe: G, maj };
}
