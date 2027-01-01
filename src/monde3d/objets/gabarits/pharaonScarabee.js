/* SCARABÉE SACRÉ : pectoral d'orfèvrerie. Un scarabée de lapis serti d'or pousse le disque solaire de cornaline entre ses pattes ; ses ailes déployées remontent
   en berceau, cloisonnées de lapis, de turquoise et de cornaline ; ses pattes arrière tiennent l'anneau chen (l'éternité).
   pharaonScarabee({ chaine })   chaine : le collier de perles (retiré quand le bijou est porté, la chaîne du cou le remplace).
   Repère : bijou face à +z, centre du scarabée vers (0, 0), bélière vers le haut. */
import { THREE, Kit } from '../../socle/index.js';
import { corne } from '../../plateau/pieces/formes.js';
import { sculpte, surface, uni, oeuf, pas01, rgb, mele, finesse } from '../../menus/inventaire/sculpture.js';
import { PHARAON, TAU, pierre, monterPharaon, suite, goutte } from './pharaonOutils.js';

const PI2 = Math.PI / 2, V2 = (x, y) => new THREE.Vector3(x, y, 0);
const BRAS = new THREE.CatmullRomCurve3([V2(.12, .085), V2(.25, .06), V2(.355, .13), V2(.415, .27), V2(.43, .42), V2(.415, .565)]);          // bord d'attaque : l'aile monte en berceau
const BOUT = new THREE.CatmullRomCurve3([V2(.12, -.12), V2(.31, -.18), V2(.51, -.1), V2(.625, .09), V2(.655, .31), V2(.59, .56)]);           // pointes des plumes
/* point de l'aile : t le long du bras, w du bras (0) au bout des plumes (1) ; les plumes filent vers la pointe */
const aile = (t, w) => { const q = Math.max(0, Math.min(1, t + .1 * w * (1 - t))), a = BRAS.getPoint(q), b = BOUT.getPoint(q); return [a.x + (b.x - a.x) * w, a.y + (b.y - a.y) * w]; };
/* une plume : bande de t0 à t1, de w0 à w1, bout arrondi de rond ; serre : retrait tout autour */
const plume = (t0, t1, w0, w1, rond, c, n = 7) => { const P = []; for (const w of suite(w0, w1, 4)) P.push(aile(t0, w)); for (let i = 1; i < n; i++) { const u = i / n; P.push(aile(t0 + (t1 - t0) * u, w1 + rond * Math.sqrt(1 - (2 * u - 1) ** 2))); } for (const w of suite(w1, w0, 4)) P.push(aile(t1, w)); return P.map(([x, y]) => [c * x, y]); };

export function pharaonScarabee(P = {}) {
  const o = { chaine: true, ...PHARAON, ...P }, g = new THREE.Group(), k = new Kit(41); k.varie = .03;
  const LA = rgb(o.lapis), LS = rgb(o.lapisSombre);
  // --- ailes : plaque d'or festonnée, cellules d'émail posées dedans ---
  for (const c of [1, -1]) {
    k.pousse(0, 0, -.005, c * .16);
    const n1 = 12, n2 = 12, pas = .97 / n1;
    for (let i = 0; i < n1; i++) { const t0 = i * pas, t1 = t0 + pas, m = .13 * pas, [mt, col] = i % 2 ? ['emaux', o.turquoise] : ['lapis', o.lapis], w1 = .93 - .0 * i;
      k.plaque('or', o.or, plume(t0 - .004, t1 + .004, -.02, w1, .1, c), .018, 0, 0, -.012 - .0008 * (i % 2), { bord: .004 });
      k.plaque(mt, col, plume(t0 + m, t1 - m, .56, w1 - .13, 0, c), .007, 0, 0, .003, { bord: .002 }); k.plaque('emaux', o.cornaline, plume(t0 + m, t1 - m, w1 - .1, w1 - .03, .085, c), .007, 0, 0, .003, { bord: .002 }); }
    for (let i = 0; i < n2; i++) { const t0 = i * pas, t1 = t0 + pas, m = .13 * pas, [mt, col] = i % 2 ? ['lapis', o.lapis] : ['emaux', o.turquoise]; k.plaque('or', o.orClair, plume(t0, t1, .2, .46, .07, c), .01, 0, 0, .007, { bord: .003 }); k.plaque(mt, col, plume(t0 + m, t1 - m, .26, .44, .055, c), .007, 0, 0, .015, { bord: .002 }); }
    for (let i = 0; i < n2; i++) { const t0 = i * pas, t1 = t0 + pas, m = .16 * pas; k.plaque('or', o.orClair, plume(t0, t1, .0, .17, .055, c), .01, 0, 0, .016, { bord: .003 }); k.plaque(i % 3 === 1 ? 'emaux' : 'lapis', i % 3 === 1 ? o.cornaline : o.lapis, plume(t0 + m, t1 - m, .05, .155, .04, c), .007, 0, 0, .024, { bord: .002 }); }
    corne(k, 'or', o.orClair, suite(0, 1, 16).map(t => { const [x, y] = aile(t, -.03); return [c * x, y, .018]; }), .021, .012, finesse(48, 24), 9, { bouts: true });
    k.tire();
  }
  // --- le scarabée de lapis ---
  const corps = (x, y, z) => {
    const a = Math.abs(x); let e = oeuf(x, y + .062, z, .158, .182, .112); e += .0035 * Math.cos(Math.atan2(a, y + .32) * 62) * pas01(.05, .0, y) * pas01(.012, .03, a) + .012 * Math.exp(-((x / .007) ** 2)) * pas01(.09, .05, y);   // élytres striés, suture au milieu
    let t = oeuf(x, y - .118, z, .145, .078, .095); const d = Math.min(e, t), h = oeuf(x, y - .2, z + .004, .078, .046, .062); let q = uni(d, h, .012);
    q = uni(q, oeuf(a - .062, y - .212, z - .03, .016, .018, .02), .008);                                                                    // yeux
    return Math.max(q, -.028 - z);
  };
  g.add(pierre('lapis', sculpte(corps, [-.18, -.26, -.04, .18, .27, .13], .0062, { couleur: (x, y, z, nx, ny, nz) => mele(LA, LS, .25 + .3 * Math.max(0, -ny)), ombre: .6 })));
  const face = (x, y, h = .002) => { let [q, n] = surface(corps, [x, y, .2], [0, 0, -1], .23); if (q[2] < -.02) { q = [x, y, -.01]; n = [0, 0, 1]; } return [q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h]; }, fil = (pts, r, m = 'or', c = o.orClair) => k.tube(m, c, pts, r, finesse(48, 24), 7);
  fil(suite(.045, -.232, 20).map(y => face(0, y)), .0068);                                                                                    // suture des élytres
  fil(suite(-1, 1, 24).map(s => face(s * .128, .052 - .018 * (1 - s * s) + .012, .003)), .0078); fil(suite(-1, 1, 20).map(s => face(s * .078, .176 + .006 * (1 - s * s), .003)), .0058);
  { const p = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, q = surface(corps, [Math.sin(a) * .5, -.01 + Math.cos(a) * .5, -.012], [-Math.sin(a), -Math.cos(a), 0])[0]; p.push([q[0], q[1], -.012]); } k.tube('or', o.or, p, .0125, finesse(128, 64), 8, true); }   // bâte qui le sertit
  for (let i = 0; i < 5; i++) { const a = (i - 2) * .36; k.cone('or', o.orClair, .014, .034, 8, Math.sin(a) * .072, .2 + Math.cos(a) * .04, .012, { rz: -a * .9, sz: .6 }); }                  // chaperon dentelé
  for (const c of [1, -1]) k.boule('or', o.orClair, .0085, ...face(c * .062, .214, .004), { n: 10 });
  // --- pattes d'or : les avant portent le soleil, les arrière l'anneau chen ---
  const patte = (pts, r0, r1) => { corne(k, 'or', o.or, pts, r0, r1, finesse(24, 12), 8, { bouts: true });
    // épines du tibia, sur le côté extérieur
    const q = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))); for (let i = 0; i < 5; i++) { const t = .4 + i * .1, p = q.getPoint(t), d = q.getTangent(t), s = Math.sign(p.x), n = Math.sign(-d.y * s) || 1, r = r0 + (r1 - r0) * t, x = -d.y * n * s * s, y = d.x * n, l = Math.hypot(x, y); k.cone('or', o.orClair, .0075, .026, 7, p.x + x / l * (r + .006), p.y + y / l * (r + .006), p.z, { rz: -Math.atan2(x, y) }); } };
  for (const c of [1, -1]) {
    patte([[c * .1, .17, .03], [c * .165, .235, .045], [c * .158, .32, .05], [c * .112, .375, .045]], .0165, .01);
    patte([[c * .12, -.16, .03], [c * .178, -.24, .04], [c * .15, -.33, .04], [c * .082, -.375, .035]], .0165, .01);
  }
  // --- disque solaire de cornaline ---
  const SY = .41, SR = .112; k.cyl('or', o.or, SR + .016, SR + .02, .03, 48, 0, SY, -.02, { rx: PI2 }); k.M.length; k.dome('cornaline', o.cornaline, SR, 0, SY, .012, { rx: PI2, sy: .42, n: 44 }); k.tore('or', o.orClair, SR + .004, .0135, 0, SY, .014, { n: 56 });
  for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; k.boule('or', o.orClair, .0062, Math.sin(a) * (SR + .021), SY + Math.cos(a) * (SR + .021), .006, { n: 8 }); }
  k.tore('or', o.or, .03, .0095, 0, SY + SR + .045, 0, { ry: PI2, n: 20 });                                                                 // bélière
  // --- anneau chen, et trois gouttes ---
  k.tore('or', o.or, .072, .0195, 0, -.4, .02, { n: 40 }); k.dome('cornaline', o.cornaline, .056, 0, -.4, .012, { rx: PI2, sy: .4, n: 28 }); k.boite('or', o.orClair, .21, .024, .034, 0, -.505, .02); for (const x of [-.094, .094]) k.boite('or', o.or, .014, .034, .038, x, -.51, .02);
  for (const [x, m, c, l] of [[-.07, 'emaux', o.turquoise, .085], [0, 'lapis', o.lapis, .112], [.07, 'emaux', o.turquoise, .085]]) { goutte(k, 'or', o.orClair, .033, l + .014, x, -.505, .018); goutte(k, m, c, .0255, l, x, -.508, .034); }
  // --- collier : deux brins de perles, des ailes à la nuque ---
  if (o.chaine) { const [ax, ay] = aile(1, .4), c0 = new THREE.CatmullRomCurve3([[ax, ay + .03, 0], [.41, .72, -.05], [.25, .83, -.12], [0, .875, -.15], [-.25, .83, -.12], [-.41, .72, -.05], [-ax, ay + .03, 0]].map(p => new THREE.Vector3(...p))), n = 44;
    for (const c of [1, -1]) k.tore('or', o.or, .022, .008, c * ax, ay + .02, 0, { n: 16 });
    for (let i = 0; i < n; i++) { const p = c0.getPointAt((i + .5) / n), t = c0.getTangentAt((i + .5) / n), [m, c, r] = [['lapis', o.lapis, .0235], ['or', o.orClair, .0135], ['emaux', i % 4 === 1 ? o.turquoise : o.cornaline, .0205], ['or', o.orClair, .0135]][i % 4]; k.pousse(p.x, p.y, p.z, 0, 1, 0, Math.atan2(t.y, t.x)); k.boule(m, c, r, 0, 0, 0, { n: 14, sx: m === 'or' ? .6 : 1.15 }); k.tire(); } }
  g.add(monterPharaon(k)); return g;
}
