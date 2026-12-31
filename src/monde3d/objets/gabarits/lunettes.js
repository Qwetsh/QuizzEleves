/* LUNETTES : lunettes à branches, besicles (pince-nez) ou monocle. Montures épaisses aux arêtes adoucies, verres teintés bombés
   barrés de reflets nets : l'objet reste lisible en petit malgré sa finesse.
   lunettes({ forme: 'lunettes' | 'pincenez' | 'monocle', metal, metalNom, clair, ecaille: [sombre, moyen, ambre] | null, verre, opacite,
              rayon, ovale, ecart, largeur, profondeur, loupe: { metal, metalNom, verre, gemme, angle } | null, rabats: [{ angle, verre, cote, taille }],
              chaine: { couleur, clair, gemme } | null, cordon, gemme, perles, pont })
   ecaille : monture d'écaille marbrée (la matière « email », recolorée par sommet). loupe : loupe rabattue devant le verre droit.
   rabats : verres d'appoint montés sur charnière au-dessus des verres (angle 0 = rabattu devant, ~2.4 = relevé). chaine, cordon : ce qui pend de l'attache.
   pincenez : pas de branches, ressort en arc et pinces de nez ; monocle : un seul verre, galerie, oreille d'attache (gemme), perles en grènetis.
   Repère : verres face à +z, centre des verres à y = 0, en z ≈ .5 : le centre de la tête (tour de tête de la couronne pilote) est à l'origine. */
import { THREE, Kit, enrichir } from '../../socle/index.js';
import { bruit3, pas01, rgb, mele } from '../../menus/inventaire/sculpture.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const ZF = .5;
/* profil d'une monture : anneau à section carrée adoucie (rayon intérieur R, largeur w, profondeur t), fermé, tourné autour de y */
const profil = (R, w, t, n = 20) => { const rc = R + w / 2, a = w / 2, b = t / 2, p = []; for (let i = 0; i <= n; i++) { const f = -Math.PI / 2 + i / n * Math.PI * 2, c = Math.cos(f), s = Math.sin(f); p.push([rc + a * Math.sign(c) * Math.abs(c) ** .45, b * Math.sign(s) * Math.abs(s) ** .45]); } return p; };
/* verre teinté : opaque (à la cuisson, tout ce qui est derrière un verre transparent devient le trait sombre de l'icône), vernis pour le reflet,
   avec un peu de sa propre couleur qui ressort pour rester clair */
const verres = {};
const matVerre = op => verres[op] ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .15, roughness: .05, clearcoat: 1, clearcoatRoughness: .02, transparent: op < 1, opacity: op, depthWrite: op >= 1 }), { cle: 'o-verre-teinte', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.2;' });

export function lunettes(P = {}) {
  const o = { forme: 'lunettes', metal: '#8f8a80', metalNom: 'acier', clair: '#d8d2c4', ecaille: null, verre: '#8ec6e8', opacite: 1, rayon: .15, ovale: 1, ecart: .235,
    largeur: .052, profondeur: .054, loupe: null, rabats: [], chaine: null, cordon: null, gemme: null, perles: false, pont: null, ...P };
  const k = new Kit(23); k.varie = .03;
  const R = o.rayon, w = o.largeur, t = o.profondeur, rc = R + w / 2, sy = o.ovale, mono = o.forme === 'monocle', pince = o.forme === 'pincenez';
  const M = o.ecaille ? 'email' : o.metalNom, cM = o.ecaille ? o.ecaille[1] : o.metal;
  const xs = mono ? [0] : [-o.ecart, o.ecart];
  /* reflets : deux traits de lumière et une petite étoile posés sur le bombé du verre (repère courant : centre du verre, face à +z) */
  const eclat = (r, e, s = 1) => {
    const bombe = (x, y) => e * Math.sqrt(Math.max(0, 1 - (x / r) ** 2 - (y / (r * sy)) ** 2)) + .004;
    const trait = (x0, y0, x1, y1, ep) => k.tube('lumineux', '#e6f2ff', Array.from({ length: 9 }, (_, i) => { const u = i / 8, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u; return [x, y, bombe(x, y)]; }), ep, 16, 6);
    trait(-r * .66 * s, r * sy * .05, -r * .12 * s, r * sy * .64, r * .095); trait(-r * .62 * s, -r * sy * .3, -r * .4 * s, -r * sy * .08, r * .065);
    k.plaque('lumineux', '#ffffff', etoile(r * .24, r * .055, 4), .004, r * .42 * s, -r * sy * .4, bombe(r * .42, -r * .4));
  };
  /* un verre cerclé, centré sur le repère courant, face à +z */
  const cercle = (r, ww, tt, m, c, teinte, s = 1, perles = false) => {
    k.tour(m, c, profil(r, ww, tt), 64, 0, 0, 0, { rx: Math.PI / 2, sz: sy });
    k.boule('verre', teinte, r + ww * .2, 0, 0, 0, { sy, sz: .2, n: 32 });
    eclat(r, r * .2, s);
    if (perles) for (let j = 0; j < 30; j++) { const a = (j + .5) / 30 * Math.PI * 2; k.boule('or', o.clair, ww * .24, Math.sin(a) * (r + ww / 2), Math.cos(a) * (r + ww / 2) * sy, tt / 2 + ww * .1, { n: 8 }); }
  };
  for (const x of xs) { k.pousse(x, 0, ZF); cercle(R, w, t, M, cM, o.verre, 1, o.perles); k.tire(); }

  if (o.forme === 'lunettes') {
    // pont en arc entre les deux cercles
    const a = .42, A = [-o.ecart + rc * Math.cos(a), rc * Math.sin(a) * sy], h = o.pont ?? .045;
    k.tube(M, cM, [[A[0] - .01, A[1] - .01, ZF], [A[0] * .55, A[1] + h * .75, ZF + .006], [0, A[1] + h, ZF + .008], [-A[0] * .55, A[1] + h * .75, ZF + .006], [-A[0] + .01, A[1] - .01, ZF]], w * .36, 24, 8);
    for (const s of [-1, 1]) { // tenons, charnières et branches qui finissent en crochet derrière l'oreille
      const x0 = s * (o.ecart + R + w * .78), y0 = R * sy * .32;
      k.boite(M, cM, w * 1.15, w * 1.3, t * 1.05, x0 + s * w * .2, y0 - w * .65, ZF - t * .1);
      k.boule(o.ecaille ? o.metalNom : M, o.ecaille ? o.metal : o.clair, w * .22, x0 + s * w * .55, y0, ZF + t * .45, { n: 10 });
      const bx = s * (o.ecart + R + w * 1.05);
      k.tube(M, cM, [[bx, y0, ZF - t * .3], [s * .47, y0 - .004, ZF - .18], [s * .49, y0 - .01, ZF - .42], [s * .49, y0 - .035, ZF - .56], [s * .475, y0 - .1, ZF - .63], [s * .455, y0 - .16, ZF - .62]], w * .3, 40, 8);
    }
  }
  if (pince) {
    // ressort en arc au-dessus du nez, petites pinces sous les cercles
    const a = .55, A = [-o.ecart + rc * Math.cos(a), rc * Math.sin(a) * sy];
    k.tube(M, cM, [[A[0], A[1], ZF - .005], [A[0] * .8, A[1] + .07, ZF - .012], [A[0] * .35, A[1] + .115, ZF - .02], [0, A[1] + .125, ZF - .022], [-A[0] * .35, A[1] + .115, ZF - .02], [-A[0] * .8, A[1] + .07, ZF - .012], [-A[0], A[1], ZF - .005]], w * .3, 32, 8);
    k.boule(M, o.clair, w * .4, 0, A[1] + .125, ZF - .02, { n: 12 });
    for (const s of [-1, 1]) {
      const x = s * (o.ecart - rc * Math.cos(.9)), y = -rc * Math.sin(.9) * sy;
      k.tube(M, cM, [[x, y, ZF], [x - s * .03, y - .01, ZF - .03], [x - s * .05, y + .005, ZF - .06]], w * .2, 8, 6);
      k.boule(M, o.clair, .03, x - s * .052, y + .005, ZF - .065, { sx: .45, sy: 1.1, n: 12, ry: s * .6 });
    }
    // anneau d'attache au bord du verre gauche
    k.tore(M, cM, .022, .007, -(o.ecart + R + w * 1.3), 0, ZF, { ry: Math.PI / 2, n: 14 });
  }
  if (mono) {
    // oreille d'attache de la chaînette, à droite ; galerie (rebord) derrière le cercle
    k.tour(M, cM, profil(R + w * .7, w * .5, t * .4), 64, 0, 0, ZF - t * .55, { rx: Math.PI / 2, sz: sy });
    k.tore(M, cM, .03, .011, R + w + .022, -.03, ZF, { ry: Math.PI / 2, rz: .5, n: 16 });
    if (o.gemme) { const a = 1.25, gx = Math.sin(a) * (R + w * .5), gy = Math.cos(a) * (R + w * .5) * sy; k.tore(o.metalNom, o.clair, .034, .01, gx, gy, ZF + t * .55, { n: 18 }); k.boule('gemme', o.gemme, .032, gx, gy, ZF + t * .55 + .008, { n: 7, sz: .62 }); }
  }
  if (o.gemme && !mono) { // gemme sertie au pont
    const gy = rc * Math.sin(.42) * sy + (o.pont ?? .045) + .012;
    k.tore(o.metalNom, o.clair, .03, .008, 0, gy, ZF + .03, { n: 18 }); k.boule('gemme', o.gemme, .03, 0, gy, ZF + .036, { n: 7, sz: .62 });
  }
  if (o.loupe) { // loupe montée sur un bras à charnière, rabattue devant le verre droit
    const L = o.loupe, px = o.ecart + R * .55, py = rc * sy * .86;
    k.cyl(L.metalNom || 'bronze', L.metal, .024, .024, .07, 16, px, py, ZF + .02, { rx: Math.PI / 2 });
    if (L.gemme) k.boule('gemme', L.gemme, .022, px, py, ZF + .062, { n: 7, sz: .7 });
    k.pousse(px, py, ZF + .04, 0, 1, L.angle ?? -.35);
    k.tube(L.metalNom || 'bronze', L.metal, [[0, 0, 0], [-.02, -.06, .02], [-.05, -.1, .03]], .012, 10, 6);
    k.pousse(-R * .5, -R * 1.25, .035, 0, 1, 0, .15); cercle(R * .86, w * 1.15, t * 1.1, L.metalNom || 'bronze', L.metal, L.verre || '#f2e2a8', 1); k.tire();
    k.tire();
  }
  for (const r of o.rabats) { // verres d'appoint sur charnière, au-dessus du cercle
    const cx = (r.cote ?? 1) * o.ecart, hx = cx + (r.cote ?? 1) * (r.decale ?? 0), hy = rc * sy + w * .4;
    k.cyl(o.metalNom, o.clair, .016, .016, .05, 12, hx, hy, ZF + .045, { rz: Math.PI / 2 });
    k.pousse(hx, hy, ZF + .045 + (r.avance ?? 0), 0, 1, r.angle);
    k.tube(o.metalNom, o.metal, [[0, 0, 0], [0, -.04, .012], [0, -.08, .018]], .01, 8, 6);
    const rr = R * (r.taille ?? .82); k.pousse(0, -rr - .08, .018); cercle(rr, w * .8, t * .8, o.metalNom, o.metal, r.verre, 1); k.tire();
    k.tire();
  }
  if (o.cordon) { // cordon de soie qui pend du bord gauche
    const x0 = -(o.ecart + R + w * 1.3);
    k.tube('velours', o.cordon, [[x0, -.015, ZF], [x0 - .05, -.12, ZF - .03], [x0 - .03, -.3, ZF - .08], [x0 + .08, -.42, ZF - .1], [x0 + .22, -.44, ZF - .09], [x0 + .32, -.38, ZF - .07]], .013, 40, 7);
    k.boule('velours', o.cordon, .022, x0 + .33, -.375, ZF - .07, { n: 10 });
  }
  if (o.chaine) { // chaînette : maillons alternés le long d'une courbe qui pend de l'attache
    const C = o.chaine, depart = mono ? [R + w + .05, -.05, ZF] : [-(o.ecart + R + w * 1.3), -.02, ZF];
    const s = mono ? 1 : -1, pts = mono
      ? [depart, [depart[0] + .08, -.14, ZF - .02], [depart[0] + .1, -.3, ZF - .05], [depart[0] + .02, -.44, ZF - .07], [depart[0] - .12, -.5, ZF - .08], [depart[0] - .24, -.46, ZF - .08]]
      : [depart, [depart[0] + s * .05, -.14, ZF - .04], [depart[0] + s * .03, -.3, ZF - .1], [depart[0] - s * .08, -.4, ZF - .14], [depart[0] - s * .2, -.43, ZF - .16]];
    const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = Math.round(c.getLength() / .036);
    for (let i = 0; i < n; i++) { const p = c.getPointAt(i / n), d = c.getTangentAt(i / n); k.pousse(p.x, p.y, p.z, Math.atan2(d.x, d.z), 1, -Math.asin(d.y)); k.tore(C.metalNom || o.metalNom, i % 2 ? (C.clair || o.clair) : C.couleur, .021, .0068, 0, 0, 0, { ...(i % 2 ? { rx: Math.PI / 2 } : { ry: Math.PI / 2 }), n: 12 }); k.tire(); }
    if (C.gemme) { const p = pts.at(-1); k.tore(C.metalNom || o.metalNom, C.couleur, .034, .009, p[0] - .03, p[1] - .005, p[2], { ry: .4, n: 18 }); k.boule('gemme', C.gemme, .03, p[0] - .065, p[1] - .01, p[2] + .015, { n: 7, sy: 1.35, sz: .7 }); }
  }

  const g = new THREE.Group(), m = monter(k);
  for (const c of m.children) {
    if (c.name === 'verre') { c.material = matVerre(o.opacite); c.castShadow = false; c.renderOrder = 2; }
    if (c.name === 'email' && o.ecaille) { // écaille : taches ambrées sur fond sombre
      const [A, B, D] = o.ecaille.map(rgb), p = c.geometry.attributes.position, col = c.geometry.attributes.color;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = bruit3(x * 22, y * 22, z * 22) * .7 + bruit3(x * 55 + 3, y * 55, z * 55) * .3, v = mele(mele(A, B, pas01(.3, .55, q)), D, pas01(.6, .78, q)); col.setXYZ(i, ...v); }
      col.needsUpdate = true;
    }
  }
  g.add(m); return g;
}
