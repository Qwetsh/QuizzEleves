/* TIGE DE RONCE (ingrédient) : rameau tordu en S, hérissé d'épines crochues qui pointent vers le bout (pointes claires qui brillent),
   une mûre luisante au bout (drupéoles serrées), une fleur à cinq pétales au cœur lumineux sur un court rameau, deux éclats.
   ingRonce({ tige, epine, pointe, mure, mureClair, fleur, coeur, eclats, vue })
   tige : la teinte qui domine. Repère : rameau couché en travers (bas à gauche → haut à droite), posé au plus bas sur y ≈ 0. */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele } from '../../menus/inventaire/sculpture.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter, matiere } from '../matieres.js';
import { feuille, poserSur, versY, etincelle, maille, camera, matLuisant, TAU } from './ingFloreOutils.js';
import { fusion } from '../garnitures.js';

export function ingRonce(P = {}) {
  const o = { tige: '#9a2cc4', epine: '#5a1478', pointe: '#ffe8ff', mure: '#5a1478', mureClair: '#b04ee0', fleur: '#8a1cc0', fleurBord: '#c860f0', coeur: '#fff2c8',
    eclats: ['#ffe8ff', '#f4c8ff'], vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), cam = camera(o.vue), k = new Kit(91), kp = new Kit(92); k.varie = .04; kp.varie = 0;
  // ---- rameau tordu ----
  const pts = [[-.2, .02, .06], [-.12, .07, .02], [-.05, .06, -.02], [.02, .1, -.01], [.07, .17, .02], [.12, .24, .0], [.15, .3, -.02]];
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
  corne(k, 'lisse', o.tige, pts, .026, .015, 40, 12, { bouts: true });
  // ---- épines : crochues, alternées, penchées vers le bout ----
  const P0 = new THREE.Vector3(), T = new THREE.Vector3(), N = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  for (let i = 0; i < 13; i++) {
    const t = .05 + i / 13 * .86, rr = .026 + (.015 - .026) * t;
    cu.getPointAt(t, P0); cu.getTangentAt(t, T);
    const side = new THREE.Vector3().crossVectors(T, up).normalize(), a = i * 2.3;
    N.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(new THREE.Vector3().crossVectors(side, T).normalize(), Math.sin(a)).normalize();
    const d = N.clone().multiplyScalar(.8).addScaledVector(T, .55).normalize(), L = .046 * (1 - .3 * t), b = P0.clone().addScaledVector(N, rr * .7);
    const { ry, rx } = versY(d.toArray());
    k.pousse(b.x, b.y, b.z, ry, 1, rx, 0); k.cyl('lisse', o.epine, .0012, .011, L, 10); k.tire();
    const q = b.clone().addScaledVector(d, L * .92); kp.boule('lisse', o.pointe, .003, q.x, q.y, q.z, { n: 6 });
  }
  // ---- mûre au bout : drupéoles serrées sur un ovoïde ----
  const bout = pts.at(-1), ax = new THREE.Vector3(.35, 1, -.2).normalize(), ce = new THREE.Vector3(...bout).addScaledVector(ax, .05);
  const km = new Kit(93); km.varie = .06;
  const Rm = .042, Hm = .056, nD = 46;
  for (let i = 0; i < nD; i++) {   // points de Fibonacci sur l'ovoïde
    const yy = 1 - 2 * (i + .5) / nD, rr = Math.sqrt(1 - yy * yy), a = i * 2.39996;
    const loc = new THREE.Vector3(Math.cos(a) * rr * Rm, yy * Hm, Math.sin(a) * rr * Rm).applyAxisAngle(new THREE.Vector3(0, 0, 1), -Math.atan2(ax.x, ax.y));
    km.boule('mure', i % 4 ? o.mure : o.mureClair, .0155, ce.x + loc.x, ce.y + loc.y, ce.z + loc.z, { n: 12 });
  }
  km.boule('mure', o.mure, Rm * .8, ce.x, ce.y, ce.z, { n: 16, sy: Hm / Rm });
  // sépales verts-violets sous la mûre
  for (let j = 0; j < 5; j++) { const a = j / 5 * TAU; const d = new THREE.Vector3(Math.cos(a), -.5, Math.sin(a)).normalize(); const { ry, rx } = versY(d.toArray()); k.pousse(bout[0] + ax.x * .01, bout[1] + ax.y * .01, bout[2] + ax.z * .01, ry, 1, rx, 0); k.cyl('lisse', '#6a2a7a', .001, .008, .03, 6); k.tire(); }
  // ---- fleur à cinq pétales sur un court rameau ----
  const fb = new THREE.Vector3(); cu.getPointAt(.36, fb);
  const fc = fb.clone().add(new THREE.Vector3(.0, .075, .05));
  corne(k, 'lisse', o.tige, [fb.toArray(), [fb.x + .005, fb.y + .04, fb.z + .02], fc.toArray()], .007, .005, 10, 8);
  const nf = new THREE.Vector3(0, .7, 0).addScaledVector(cam.vers, .85).normalize(), Cf = rgb(o.fleur), Cb = rgb(o.fleurBord), pet = [];
  const e1 = new THREE.Vector3().crossVectors(nf, new THREE.Vector3(0, 1, 0)).normalize(), e2 = new THREE.Vector3().crossVectors(e1, nf).normalize();
  for (let j = 0; j < 5; j++) {
    const a = j / 5 * TAU + .3, dir = e1.clone().multiplyScalar(Math.cos(a)).addScaledVector(e2, Math.sin(a)).addScaledVector(nf, .15);
    pet.push(poserSur(feuille(.05, { forme: 'ronde', base: mele(Cf, [.55, .2, .6], .25), bord: Cb, pli: .1, courbe: -.25, onde: .05 }), fc.toArray(), dir.toArray(), nf.toArray()));
  }
  g.add(maille(matiere('petale'), fusion(pet)));
  k.eclat = 1.25; k.boule('lumineux', o.coeur, .011, fc.x + nf.x * .006, fc.y + nf.y * .006, fc.z + nf.z * .006, { n: 12 });
  for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, q = fc.clone().addScaledVector(e1, Math.cos(a) * .017).addScaledVector(e2, Math.sin(a) * .017).addScaledVector(nf, .01); k.boule('lumineux', '#ffe08a', .0035, q.x, q.y, q.z, { n: 6 }); }
  // ---- éclats (rare : la ronce a un peu de magie) ----
  k.eclat = 1.6; etincelle(k, o.eclats[0], .026, [ce.x + .055, ce.y + .04, ce.z], o.vue, .3); etincelle(k, o.eclats[1], .018, [-.16, .1, .06], o.vue, .1);
  // ---- montage : la mûre luisante, les pointes d'épines brillantes ----
  const gm = km.groupe(); for (const m of gm.children) { m.material = matLuisant(.5); m.castShadow = m.receiveShadow = true; } g.add(gm);
  const gp = kp.groupe(); for (const m of gp.children) { m.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .1, metalness: .4, clearcoat: 1, emissive: new THREE.Color('#ffd8ff'), emissiveIntensity: .5 }); } g.add(gp);
  g.add(monter(k));
  return g;
}
