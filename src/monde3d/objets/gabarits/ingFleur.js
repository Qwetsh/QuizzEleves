/* FLEUR ABYSSALE (ingrédient légendaire) : lotus des profondeurs aux trois rangs de pétales pointus, creusés, à la pointe qui se relève,
   striés et translucides (plus clairs au bord, ils luisent de leur couleur) ; cœur de lumière couronné d'étamines lumineuses, filaments qui
   ondulent vers le haut au bout lumineux, petites bulles qui montent, étincelles. Quelques sépales sombres dessous.
   ingFleur({ petale, fond, bord, coeur, etamines, filament, bout, sepale, bulle, reflet, rangs: [[n, longueur, ouverture], …], filaments, bulles, etincelles, vue })
   petale : la teinte qui domine (milieu des pétales) ; fond : leur base ; bord : leur pointe et leur bord.
   Repère : fleur posée sur y = 0 (sous les sépales), cœur en x = z = 0, ouverte vers +y. */
import { THREE, Kit, enrichir } from '../../socle/index.js';
import { rgb, mele, pas01 } from '../../menus/inventaire/sculpture.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { feuille, repere, matLueur, matLuisant, reflet, maille, etincelle, camera, TAU } from './ingFloreOutils.js';
import { fusion } from '../garnitures.js';

// pétale lumineux : fines stries qui rayonnent du pied (aPl), translucide (luit de sa couleur, plus fort au bord), double face
let PET; const matPetale = () => PET ||= reflet(enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .45, sheen: .2, sheenRoughness: .5, sheenColor: new THREE.Color('#ffd0e4'), clearcoat: .3, clearcoatRoughness: .12, side: THREE.DoubleSide }), {
  cle: 'ingf-petale', teteV: 'attribute vec4 aPl;varying vec4 vPl;', sommet: 'vPl=aPl;', tete: 'varying vec4 vPl;',
  couleur: '{vec4 q=vPl;float px=length(fwidth(q.xy)),st=.5+.5*sin(q.w*60.+3.*vn3(vec3(q.xy*9.,1.)));st=mix(.5,st,loinPx(px*8.,8.));diffuseColor.rgb*=.9+.14*st;}',
  emission: '{float b=smoothstep(.35,1.,vPl.z);totalEmissiveRadiance+=diffuseColor.rgb*(.1+.25*b);}' }), .45);

const RANGS = [[8, .2, 1.15], [8, .165, .92], [6, .1, .78]];
/* bulle : claire au milieu, bord irisé (bleu des profondeurs) */
function peindreBulle(geo, cam, clair, teinte) { const nn = geo.attributes.normal, c = geo.attributes.color, v = new THREE.Vector3(); for (let i = 0; i < nn.count; i++) { v.fromBufferAttribute(nn, i); c.setXYZ(i, ...mele(clair, teinte, .75 * pas01(.35, .95, 1 - Math.abs(v.dot(cam.vers))))); } }

export function ingFleur(P = {}) {
  const o = { petale: '#e23c78', fond: '#a80c52', bord: '#ff96bc', coeur: '#fff0f6', etamines: '#ffe6a0', filament: '#f0609c', bout: '#b8f6ff', sepale: '#123a54',
    bulle: '#fff4fa', reflet: '#8ee4ff', rangs: RANGS, filaments: 9, bulles: 6, etincelles: ['#ffffff', '#ffd0e4', '#d8faff', '#ffffff'], vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), cam = camera(o.vue), y0 = .05, Y = new THREE.Vector3(0, 1, 0);
  const Cp = rgb(o.petale), Cf = rgb(o.fond), Cb = rgb(o.bord), pet = [];
  // ---- pétales en trois rangs ----
  o.rangs.forEach(([n, L, ouv], rang) => {
    for (let i = 0; i < n; i++) {
      const a = (i + rang * .5) / n * TAU + rang * .2, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
      const dir = out.clone().multiplyScalar(Math.sin(ouv)).addScaledVector(Y, Math.cos(ouv)), face = Y.clone().multiplyScalar(Math.sin(ouv)).addScaledVector(out, -Math.cos(ouv));
      const geo = feuille(L, { forme: 'petale', base: Cf, bord: Cb, pli: .42, courbe: -.35, onde: .012, n: 10, m: 64 });
      const C = geo.attributes.color, A = geo.attributes.aPl;   // trois tons : fond → milieu → bord clair
      for (let j = 0; j < C.count; j++) { const r = A.getZ(j), yy = A.getY(j); const c = yy < .45 ? mele(Cf, Cp, pas01(0, .45, yy)) : mele(Cp, Cb, pas01(.6, 1, yy) * .8); C.setXYZ(j, ...mele(c, Cb, .45 * pas01(.75, 1, r))); }
      pet.push(geo.applyMatrix4(repere([out.x * .018, y0 + .02 + rang * .012, out.z * .018], dir.toArray(), face.toArray())));
    }
  });
  g.add(maille(matPetale(), fusion(pet)));
  // ---- sépales sombres dessous ----
  const sep = [], Cs = rgb(o.sepale);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, out = new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), ouv = 1.75; const dir = out.clone().multiplyScalar(Math.sin(ouv)).addScaledVector(Y, Math.cos(ouv)), face = Y.clone().multiplyScalar(Math.sin(ouv)).addScaledVector(out, -Math.cos(ouv)); sep.push(feuille(.095, { forme: 'laurier', base: Cs, bord: mele(Cs, [.4, .9, 1], .3), pli: .3, courbe: .1 }).applyMatrix4(repere([out.x * .015, y0 + .01, out.z * .015], dir.toArray(), face.toArray()))); }
  g.add(maille(matLueur(.12, { dbl: true, cc: .3 }), fusion(sep)));
  // ---- cœur de lumière, étamines ----
  const k = new Kit(131), kf = new Kit(132); k.varie = .03;
  const yc = y0 + .1;
  k.eclat = 1.45; k.boule('lumineux', o.coeur, .042, 0, yc, 0, { n: 20, sy: .8 });
  k.eclat = 1.3; for (let j = 0; j < 12; j++) { const a = j / 12 * TAU, q = .04; k.boule('lumineux', o.etamines, .0065, Math.cos(a) * q, yc - .005, Math.sin(a) * q, { n: 8 }); }
  k.eclat = 1.2; k.boule('lumineux', '#ffc0dc', .05, 0, yc - .035, 0, { n: 20, sy: .5 });   // lueur au fond de la corolle
  // ---- filaments qui ondulent, bout lumineux ----
  for (let j = 0; j < o.filaments; j++) {
    const a = j / o.filaments * TAU + .4, L = .13 + .05 * ((j * 3) % 4) / 3, out = [Math.cos(a), Math.sin(a)], pts = [];
    for (let i = 0; i <= 6; i++) { const t = i / 6, w = .022 * Math.sin(t * Math.PI * 2.2 + j); pts.push([out[0] * (.02 + t * L * .42) - out[1] * w, yc + t * L, out[1] * (.02 + t * L * .42) + out[0] * w]); }
    corne(kf, 'fil', o.filament, pts, .0045, .002, 24, 6);
    const b = pts.at(-1); k.eclat = 1.5; k.boule('lumineux', o.bout, .0075, b[0], b[1], b[2], { n: 10 });
  }
  // ---- bulles qui montent ----
  const kb = new Kit(133);
  [[.1, .25, .06, .016], [-.09, .28, .07, .013], [.04, .33, -.03, .011], [-.14, .2, -.01, .011], [.16, .18, .08, .009], [.07, .36, .05, .008]].slice(0, o.bulles).forEach(([x, y, z, s]) => {
    kb.boule('bulle', o.bulle, s, x, y, z, { n: 16 });
    const h = new THREE.Vector3().addVectors(cam.lampe, cam.vers).normalize(); k.eclat = 1.4; k.boule('lumineux', '#ffffff', s * .28, x + h.x * s * .8, y + h.y * s * .8, z + h.z * s * .8, { n: 6 });
  });
  // ---- étincelles ----
  k.eclat = 1.7;
  [[-.17, .27, .04, .03], [.18, .31, -.02, .024], [.0, .42, .02, .02], [-.06, .15, .18, .016]].slice(0, o.etincelles.length).forEach(([x, y, z, s], i) => etincelle(k, o.etincelles[i], s, [x, y, z], o.vue, i * .3));
  const gf = kf.groupe(); for (const m of gf.children) { m.material = matLueur(.45, { cc: .4 }); m.castShadow = false; } g.add(gf);
  const gb = kb.groupe(); for (const m of gb.children) { peindreBulle(m.geometry, cam, rgb(o.bulle), rgb(o.reflet)); m.material = matLuisant(.4); m.castShadow = false; } g.add(gb);
  g.add(monter(k));
  return g;
}
