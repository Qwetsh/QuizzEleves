/* HAUBERT : chemise de mailles sur un porteur invisible (torse.js), manches courtes et larges, jupe fendue devant,
   bords de mailles de laiton, ceinture, pièces d'or cousues en guirlande sur la poitrine et le long de l'ourlet, médaillon serti.
   haubert({ maille, maille2, laiton, ceinture, boucle, pieces, clair, gemme, longueur, manche: { L, a } })
   matMaille() : la matière « maille » (anneaux dessinés dans le shader, en relief), reprise par la cotte d'armes.
   Repère : ourlet vers y = longueur, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit, enrichir } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, surface, vers, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe, manche, ceinturer, poser } from './torse.js';

/* anneaux entrelacés projetés sur le plan le plus face à la normale : rangs décalés, creux sombres, relief */
let maille; export const matMaille = () => maille ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 1, roughness: .3 }), { cle: 'o-maille',
  couleur: '{vec3 p=vLoc,n=abs(normalize(vLocN));vec2 q=(n.x>n.z&&n.x>n.y)?p.zy:((n.y>n.z)?p.xz:p.xy);q/=vec2(.04,.028);q.x+=mod(floor(q.y),2.)*.5;vec2 f=fract(q)-.5;float r=length(f*vec2(1.,1.2));float m=smoothstep(.12,.24,r)*smoothstep(.58,.42,r);gH=m;gR=.35*(1.-m);diffuseColor.rgb*=.22+.95*m;}',
  normale: 'normal=bosse(-vViewPosition,normal,gH,.0035,faceDirection);' });
/* pose une maille sculptée : piece() avec la matière maille */
export const enMaille = geo => { const o = new THREE.Mesh(geo, matMaille()); o.name = 'maille'; o.castShadow = o.receiveShadow = true; return o; };
export const piecesOr = (k, f, pts, r, c, clair, h = .006) => { for (const [x, y, t = 0] of pts) { poser(k, f, [x, y, .9], [0, 0, -1], h, 1, t); k.cyl('or', c, r, r, .01, 20, 0, 0, 0, { rx: Math.PI / 2 }); k.tore('or', clair, r * .78, r * .13, 0, 0, .006, { n: 20 }); k.boule('or', clair, r * .3, 0, 0, .006, { n: 8, sz: .4 }); k.tire(); } };

export function haubert(P = {}) {
  const o = { maille: '#aeb6c2', maille2: '#7a8492', laiton: '#c99a4a', ceinture: '#4a2a16', boucle: '#d8a640', pieces: '#e8b64a', clair: '#f6d27a', gemme: '#c4162c', longueur: -.42, manche: {}, ...P };
  const C1 = rgb(o.maille), C2 = rgb(o.maille2), LA = rgb(o.laiton);
  const M = [1, -1].map(s => manche(s, { L: .42, a: .5, av: .1, r0: .15, r1: .15, evase: .03, plis: .6, ...o.manche }));
  const tronc = (x, y, z) => {
    let d = corps(x, y, z) - .03;
    d = uni(d, jupe(x, y, z, .31, .3), .07);
    d = Math.max(d, o.longueur + .015 * Math.sin(Math.atan2(x, z) * 12) - y);
    if (z > 0 && y < .05) d = moins(d, Math.max(Math.abs(x) - .006 - .14 * (.05 - y), -z), .01);   // fente devant
    d = moins(d, encolure(x, y, z), .04);
    return d - .009 * (bruit3(x * 5, y * 4, z * 5) - .5) - .004 * Math.sin(y * 60);
  };
  const f = (x, y, z) => uni(tronc(x, y, z), Math.min(M[0].f(x, y, z), M[1].f(x, y, z)), .05);
  const teinte = (x, y, z, nx, ny) => {
    for (const m of M) { const t = m.t(x, y, z); if (t > .82 && t < 1.3 && m.f(x, y, z) < tronc(x, y, z)) return LA; }
    const a = Math.atan2(x, z); if (y < o.longueur + .015 * Math.sin(a * 12) + .05) return LA;
    if (y > .8 && encolure(x, y, z) < .05) return LA;
    return mele(mele(C1, C2, .2 + .5 * bruit3(x * 4, y * 4, z * 4)), fois(C1, 1.15), .3 * Math.max(0, ny));
  };
  const g = new THREE.Group(); g.userData.manches = M;
  g.add(enMaille(sculpte(f, [-.78, o.longueur - .04, -.38, .78, 1.06, .4], .0105, { couleur: teinte, ombre: .55 })));
  const k = new Kit(101); k.varie = .04;
  { const yc = .3, C = rgb(o.ceinture); // ceinture de cuir, boucle dorée
    g.add(piece('cuir', sculpte(ceinturer(tronc, [0, 1, 0], yc, .034, .011, .016), [-.44, yc - .05, -.34, .44, yc + .05, .36], .008, { couleur: (x, y, z) => mele(C, fois(C, 1.3), .2 + .4 * bruit3(x * 8, y * 8, z * 8)), ombre: .4 })));
    poser(k, tronc, [0, yc, .6], [0, 0, -1], .03); k.plaque('or', o.boucle, [[-.05, -.042], [.05, -.042], [.05, .042], [-.05, .042]], .014, 0, 0, 0, { trous: [[[-.032, -.025], [.032, -.025], [.032, .025], [-.032, .025]]], bord: .004 }); k.boite('or', o.boucle, .011, .066, .01, 0, -.033, .008); k.tire();
  }
  // pièces d'or cousues : deux guirlandes en V sur la poitrine, un rang le long de l'ourlet
  const V = []; for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const t = i / 5; V.push([s * (.27 - .25 * t), .84 - .3 * t - .04 * Math.sin(t * Math.PI), s * .3 * (1 - t)], [s * (.31 - .25 * t), .72 - .3 * t - .04 * Math.sin(t * Math.PI), s * .3 * (1 - t)]); }
  piecesOr(k, tronc, V, .036, o.pieces, o.clair);
  const H = []; for (let i = 0; i < 9; i++) { const x = (i - 4) * .085; if (Math.abs(x) < .05) continue; H.push([x, o.longueur + .1 - .02 * Math.abs(x), (i - 4) * .2]); } piecesOr(k, tronc, H, .032, o.pieces, o.clair);
  { // médaillon serti à la pointe du V
    poser(k, tronc, [0, .5, .6], [0, 0, -1], .012); k.plaque('or', o.pieces, etoile(.075, .05, 10), .018, 0, 0, 0, { bord: .004 }); k.tore('or', o.clair, .044, .01, 0, 0, .012, { n: 24 }); k.boule('gemme', o.gemme, .04, 0, 0, .014, { n: 7, sz: .6 }); k.tire();
  }
  g.add(monter(k)); return g;
}
