/* LARME (ingrédient) : une goutte cristalline en forme de larme, dressée sur son ventre rond, la pointe légèrement recourbée ;
   un cœur coloré peint comme un verre (bord sombre, caustique claire à l'opposé de la lampe) sous une fine coque de verre,
   un croissant de lumière pâle pris dedans, et deux ou trois petites étoiles autour (rare : légère lueur).
   ingLarme({ couleur, fonce, clair, coque, croissant, hauteur, ventre, courbe, etoiles, vue })
   couleur : la teinte qui domine ; ventre : rayon du ventre / hauteur ; courbe : recourbement de la pointe.
   Repère : larme posée sur y = 0, pointe vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele, pas01, finesse } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { matVerreGoutte, maille, etincelle, camera } from './ingFloreOutils.js';

/* profil de larme : t de π (bas) à 0 (pointe) ; rayon R sin t sin(t/2)^m */
function larme(H, R, courbe, s = 1, n = 360, m = 160) {
  if (finesse(4, 1) < 4) { n = finesse(n >> 1); m = finesse(m >> 1); } // vue de loin : le croissant peint n'a plus besoin de tant de points
  const pts = [];
  for (let i = 0; i <= m; i++) { const t = Math.PI * (1 - i / m); pts.push(new THREE.Vector2(Math.max(.0001, R * s * Math.sin(t) * Math.sin(t / 2) ** 1.35), H * s * (1 + Math.cos(t)) / 2 + H * (1 - s) * .32)); }
  const g = new THREE.LatheGeometry(pts, n), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getY(i) / H; p.setX(i, p.getX(i) + courbe * H * u ** 3.2); }
  g.computeVertexNormals(); return g;
}

export function ingLarme(P = {}) {
  const o = { couleur: '#36306e', fonce: '#14103a', clair: '#6c66a8', coque: '#c8c0ff', croissant: '#f4f0ff', hauteur: .34, ventre: .58, courbe: .1, etoiles: ['#efeaff', '#d8d0ff', '#ffffff'], vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), H = o.hauteur, R = H * o.ventre, cam = camera(o.vue);
  // cœur coloré, peint d'après la normale ; le croissant de lune y est peint aussi, vu de l'objectif (sous la coque, il paraît pris dedans)
  const coeur = larme(H, R, o.courbe, .965), C = rgb(o.couleur), D = rgb(o.fonce), K = rgb(o.clair), W = rgb(o.croissant), nn = coeur.attributes.normal, pp = coeur.attributes.position, col = [], nv = new THREE.Vector3(), pv = new THREE.Vector3();
  const rcr = R * .3, yc = H * .3, ang = -.55, ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i < nn.count; i++) {
    nv.fromBufferAttribute(nn, i); pv.fromBufferAttribute(pp, i); const bord = 1 - Math.abs(nv.dot(cam.vers)), cote = nv.dot(cam.lampe);
    let c = mele(C, D, .6 * pas01(.4, .97, bord) + .3 * pas01(.1, .9, cote)); c = mele(c, K, .9 * pas01(-.1, -.8, cote) * pas01(.6, -.3, nv.y));
    if (nv.dot(cam.vers) > .25) {
      const u0 = pv.dot(cam.droite), v0 = pv.dot(cam.haut) - yc * cam.haut.y, u = u0 * ca - v0 * sa, v = u0 * sa + v0 * ca;   // position vue de l'objectif, autour du centre du croissant
      const sdf = Math.max(Math.hypot(u, v) - rcr, rcr * .84 - Math.hypot(u - rcr * .48, v));
      c = mele(c, W, pas01(rcr * .13, -rcr * .1, sdf));
    }
    col.push(...c);
  }
  coeur.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.add(maille(matVerreGoutte(1, .2, .3), coeur));
  // coque de verre fine, presque incolore
  const coque = larme(H, R, o.courbe, 1), cc = []; for (let i = 0; i < coque.attributes.position.count; i++) cc.push(...rgb(o.coque));
  coque.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3));
  const mc = maille(matVerreGoutte(.28, .04, .6), coque, false); mc.renderOrder = 2; g.add(mc);
  const k = new Kit(121);
  // point de lumière net sur le ventre, du côté de la lampe
  const hl = new THREE.Vector3().addVectors(cam.lampe, cam.vers).normalize(), rv = R * .7, c0 = new THREE.Vector3(0, H * .3, 0).addScaledVector(hl, rv * .98);
  k.eclat = 1.3; k.boule('lumineux', '#ffffff', rv * .1, c0.x, c0.y, c0.z, { n: 12, sy: .65 }); k.boule('lumineux', '#ffffff', rv * .045, c0.x + cam.droite.x * rv * .2, c0.y - rv * .16, c0.z + cam.droite.z * rv * .2, { n: 8 });
  // petites étoiles autour
  k.eclat = 1.6;
  [[R * 1.05, H * .78, .0, .03], [-R * 1.1, H * .55, R * .2, .022], [R * .95, H * .12, R * .3, .016]].slice(0, o.etoiles.length).forEach(([x, y, z, s], i) => etincelle(k, o.etoiles[i], s, [x, y, z], o.vue, i * .35));
  g.add(monter(k));
  return g;
}
