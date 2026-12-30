/* LE TROTTOIR QUI S'ALLUME : un danseur en veste noire pailletée, feutre incliné, chaussettes blanches et un seul gant blanc.
   Il glisse à reculons sur la pointe des pieds ; chaque dalle s'éclaire sous ses pas, puis s'éteint doucement. Au bout, il tourne sur lui-même et repart.
   Repère : milieu du trottoir, qui s'étire selon x ; le joueur est en +z. */
import { THREE, M, TOUT, mat, coul, mobile, perche, coneLueur, ancre, lisse, PI, TAU, sin, cos, abs, max, min } from './communs.js';
import { perso } from './corps.js';
export const DALLES = 9, PAS = .58, PROF = .92;
export function trottoir(k) {
  k.boite('pierre', '#3b3352', DALLES * PAS + .24, .1, PROF + .22, 0, 0, 0); k.boite('pierre', '#6a6184', DALLES * PAS + .3, .06, .1, 0, 0, PROF / 2 + .13);
  /* réverbère au bout, bouche d'incendie : la rue, la nuit */
  const x = -DALLES * PAS / 2 - .32; k.cyl('metal', '#2b2540', .09, .12, .12, 9, x, 0, -.3); perche(k, '#2b2540', [x, .1, -.3], [x, 1.85, -.3], .035, .026, 'metal', 6); perche(k, '#2b2540', [x, 1.85, -.3], [x + .32, 1.98, -.3], .024, .02, 'metal', 5); k.cyl('metal', '#2b2540', .13, .05, .07, 8, x + .36, 1.9, -.3); k.boule('lumineux', '#ffe9b0', .085, x + .36, 1.86, -.3, { n: 8 });
  const b = DALLES * PAS / 2 + .28; k.cyl('lisse', '#d23a3a', .075, .085, .26, 9, b, .1, -.28); k.dome('lisse', '#d23a3a', .075, b, .36, -.28, { n: 9 }); k.cyl('lisse', '#d23a3a', .03, .03, .2, 6, b, .22, -.38, { rz: PI / 2 });
}
export function vie(k) {
  const G = new THREE.Group(), n = DALLES, g = new THREE.BoxGeometry(PAS * .93, .035, PROF * .93).toNonIndexed(); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3));
  const o = new THREE.InstancedMesh(g, mat('lumineux'), n), m = new THREE.Matrix4(), c = new THREE.Color(), nuit = coul('#544a72'), jour = coul('#fff3c4').multiplyScalar(1.7), feu = new Float32Array(n);
  for (let i = 0; i < n; i++) o.setMatrixAt(i, m.makeTranslation((i - (n - 1) / 2) * PAS, .115, 0).premultiply(k.M.at(-1))); o.frustumCulled = false; o.userData.vif = true; o.name = 'dalles'; G.add(o);
  /* le danseur : sur les pointes, genoux fléchis, une main au chapeau, le gant blanc tendu */
  const d = mobile(k, 0, .13, .05, q => perso(q, 0, 0, 0, 0, { s: 1.5, peau: 3, coiffe: 'feutre', couvre: '#16131c', ruban: '#2b2540', penche: -.12, teinte: '#16131c', haut: '#16131c', bas: '#16131c', manches: true, chauss: '#16131c', cheville: '#ffffff', mains: { g: '#ffffff' },
    bassin: [0, .36, -.01], cou: [.0, .6, .03], pd: [-.05, .075, .04], pg: [.07, .075, -.07], genoux: [0, 0, 1], md: [-.075, .79, .1], cd: [-1, .2, .2], mg: [.27, .4, .1], cg: [1, -.6, -.3],
    tient: q2 => { q2.boite('lisse', '#fbf7ee', .07, .14, .02, 0, .42, .083); for (let i = 0; i < 7; i++) q2.boule('lumineux', '#cfd8ff', .011, [-.07, .06, -.03, .08, -.08, .03, .0][i], .36 + i * .028, .088 - .012 * abs(i - 3), { n: 4 }); } }), { fondre: TOUT, vif: true });
  G.add(d); const a = ancre(k, -DALLES * PAS / 2 + .04, 1.82, -.3); a.add(coneLueur('#ffe9b0', .08, .75, 1.8, .26)); G.add(a);
  const x0 = d.position.clone(), ax = new THREE.Vector3(1, 0, 0).applyQuaternion(d.quaternion), f = new THREE.Vector3(0, 0, 1).applyQuaternion(d.quaternion), r0 = Math.atan2(f.x, f.z), L = (n - 1) * PAS / 2 - .05; let av = 0;
  const maj = t => {
    /* aller et retour : 7 s de glisse, 1 s de toupie à chaque bout */
    const T = 16, u = ((t % T) + T) % T, moitie = u < 8 ? 0 : 1, v = u - moitie * 8, w = lisse(0, 7, v), s = moitie ? -1 : 1, x = s * (L - 2 * L * w), tour = lisse(7, 8, v);
    d.position.copy(x0).addScaledVector(ax, x); d.position.y = x0.y + .02 * abs(sin(t * 5.2)) + .05 * sin(PI * tour);
    d.rotation.set(0, r0 + s * PI / 2 + tour * TAU * 1.5 * s, 0); // il regarde d'où il vient : il recule
    const dt = min(.1, max(0, t - av)); av = t;
    for (let i = 0; i < n; i++) { const e = 1 - lisse(.25, .62, abs(x - (i - (n - 1) / 2) * PAS)); feu[i] = max(e, feu[i] - dt * .9); o.setColorAt(i, c.copy(nuit).lerp(jour, feu[i] * feu[i])); } o.instanceColor.needsUpdate = true;
  }; maj(0);
  return { groupe: G, maj };
}
