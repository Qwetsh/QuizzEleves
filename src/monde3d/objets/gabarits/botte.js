/* BOTTES : une paire, sculptée (tige, pied, talon, semelle, revers) puis garnie : piqûres, ornements d'orfèvrerie, plumes, lierre…
   botte({ cuir, cuirClair, semelle, revers, hauteur, pointe, paire, ailes, sangle, … garnitures ci-dessous })
   sandale({ semelle, bord, lanieres, clair, montante, pied, plume, volutes, clous, lueur, paire })
   Repère d'une botte : semelle sur y = 0, pointe vers +z, talon vers -z. La seconde botte est posée en retrait, à droite.
   Pour la porter (inventaire/bottes.js) : seule = 1 ou -1 (une botte, ornée du côté +x ou -x), grain > 1 (maillage plus lâche, vue de loin) ;
   chaque botte garde dans userData.gaine { sdf, haut, marge } son volume plein, où les jambes du héros rentrent. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte as sculpter, surface, vers, uni, moins, inter, oeuf, os2, pave, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { plumeGeo, feuilleGeo, repere, fusion, couture, cordeliere, perlage, rinceau, dessiner, serti } from '../garnitures.js';

const TAU = Math.PI * 2;
const fer = (R, r) => { const n = 16, a0 = -.55, a1 = Math.PI + .55, h = [], b = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; h.push([Math.cos(a) * R, Math.sin(a) * R]); b.push([Math.cos(a) * r, Math.sin(a) * r]); } return [...h, ...b.reverse()]; };
const vise = (k, q, n, d) => { const v = vers(n); return k.pousse(q[0] + n[0] * d, q[1] + n[1] * d, q[2] + n[2] * d, v.ry, 1, v.rx); };   // se poser sur la surface, face à la normale

/* AILE : une aile en éventail dans un repère où x part vers l'arrière, y vers le haut, z vers l'extérieur (s = 1 ou -1 : côté).
   Trois rangs : grandes rémiges, grandes couvertures, petites couvertures d'or ; à la racine, un écusson perlé et une gemme sertie.
   A.plume absent : aile d'orfèvrerie, toutes les plumes en or ciselé. Les ornements vont dans le kit k (déjà placé dans ce repère). */
function aile(k, s, A, grain = 1) {
  const g = new THREE.Group(), doux = !!A.plume, OR = rgb(A.or), CL = rgb(A.clair || A.or);
  const Cp = doux ? { base: rgb(A.base || A.plume), bout: rgb(A.bout || A.plume), bord: A.bord ? rgb(A.bord) : null } : { base: fois(OR, .78), bout: CL, bord: null };
  const Co = { base: fois(OR, .82), bout: CL, bord: null };
  const rangs = [
    { m: doux ? 'plumeFine' : 'plumeOr', C: Cp, z: 0, rx: .05, p: [[.08, .68, .125], [.3, .66, .124], [.52, .62, .12], [.74, .56, .114], [.96, .48, .106], [1.18, .4, .098], [1.4, .31, .088]] },
    { m: doux ? 'plumeFine' : 'plumeOr', C: doux ? Cp : Co, z: .034, rx: .13, p: [[.2, .37, .11], [.46, .36, .11], [.72, .33, .106], [.98, .29, .1], [1.24, .24, .092]] },
    { m: 'plumeOr', C: Co, z: .06, rx: .2, p: [[.34, .2, .085], [.64, .19, .085], [.94, .17, .08], [1.22, .15, .074]] },
  ];
  for (const R of rangs) g.add(piece(R.m, fusion(R.p.map(([a, L, W], i) => plumeGeo(L, W, s, { ...R.C, creux: -.55, tombe: .05, grain })
    .applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(R.rx + .025 * i, 0, s > 0 ? a : Math.PI - a, 'YXZ')).setPosition(0, 0, R.z + .004 * i))))));
  // écusson à la racine : disque d'or bordé de perles, gemme en serti
  k.cyl('or', A.or, .056, .06, .016, 28, 0, -.008, .074, { rx: Math.PI / 2 });
  perlage(k, 'or', A.clair || A.or, th => [[Math.cos(th * TAU) * .058, Math.sin(th * TAU) * .058, .082], [0, 0, 1]], .0075, 18);
  k.pousse(0, 0, .083); if (A.gemme) serti(k, A.gemme, A.or, .03); else k.dome('or', A.clair || A.or, .035, 0, 0, 0, { rx: Math.PI / 2, sy: .5 }); k.tire();
  return g;
}

/* Garnitures de la botte (toutes facultatives) :
   cuir2, cuirClair2     seconde botte dépareillée          poussiere   couleur de la poussière vers la semelle
   lacets { couleur, metal, jusqua }                        pieces [{ y, a, t, couleur, couleur2 }] rapiéçages sur la tige (a : angle, 0 = devant), ou { dessus: true, x, z, t, … } sur le pied ; fil
   coutures              couleur des piqûres (tour de la trépointe, haut de tige, couture de côté) ; false : aucune ; par défaut le fil
   trepointe             couleur du bord de la semelle      crampons { metal }    semelle cloutée de pointes
   corde                 couleur d'un rouleau de corde pendu à la tige
   fourrure              couleur d'un revers de fourrure    bandes      couleur de bandes molletières en spirale
   reversMatiere         'velours' | 'drap' : le revers est une étoffe (sinon du cuir) ; broderie { couleur, n } : étoiles brodées dessus
   jambiere { metal, or, gemme }   grève d'acier brossé (rivets, bords d'or, damasquinure) et solerets     eperon { metal }
   feuilles { couleur, clair, tige, fleur, coeur, n, col } lierre qui grimpe (feuilles nervurées, fleurs) ; col : collerette de laurier autour du haut
   boutons { couleur, n }   lisere  couleur (or) ou { couleur, matiere, epais, style: 'uni' | 'torsade' | 'perles' } : anneau en haut de la tige
   rinceaux { couleur, bas, haut, angle, largeur, vagues, fil }   enluminure d'or sur le flanc (tige ondulée, volutes, perles)
   gemme                 couleur d'une gemme sertie devant  embleme { forme: 'etoile' | 'piece' | 'fer', couleur }
   ailes { plume, base, bout, bord, or, clair, gemme }      lueur  couleur d'étincelles autour de la paire
   Silhouette : largeur (1 = normale), evase (la tige s'ouvre en entonnoir), genou (le devant monte en pointe),
   festons { n, prof, forme: 'pointu' | 'rond' } (bord du haut découpé), plis (la tige s'affaisse en plis souples)
   Disposition : seconde { x, z, ry, couchee } place la seconde botte (couchee : tombée sur le flanc, la semelle vers la première) */
export function botte(P = {}) {
  const o = { cuir: '#5b2e1b', cuirClair: '#9a5a33', semelle: '#1e120c', revers: null, hauteur: .92, pointe: .45, ailes: null, sangle: null, paire: true, fil: '#e6d6ae', ...P };
  const sculpte = (q, B, pas, op) => sculpter(q, B, pas * (o.grain || 1), op);
  const top = o.hauteur, R = o.revers && rgb(o.revers), RM = R && o.reversMatiere, S = rgb(o.semelle), FO = o.fourrure && rgb(o.fourrure), BA = o.bandes && rgb(o.bandes), PO = o.poussiere && rgb(o.poussiere);
  const TR = o.trepointe ? rgb(o.trepointe) : mele(S, rgb(o.cuirClair), .42), FIL = o.coutures === false ? null : (o.coutures || o.fil);
  const W = o.largeur ?? 1, EV = o.evase || 0, GE = o.genou || 0, FE = o.festons, PL = o.plis || 0, creuxFestons = FE ? FE.prof : 0;
  const axe = y => -.04 - .03 * pas01(.2, top, y), rTige = y => W * (.126 + .024 * pas01(.25, top, y)) + EV * Math.pow(pas01(top - .34, top, y), 1.6);   // la tige s'évase et penche un peu en arrière
  const tour = (x, y, z) => Math.atan2(x, z - axe(y));                                                 // angle autour de la tige, 0 = devant
  const bordHaut = (x, y, z) => {                                                                      // hauteur du bord à cet endroit du tour
    let t = top;
    if (GE) t += GE * pas01(-.2, 1, (z - axe(y)) / (Math.hypot(x, z - axe(y)) + 1e-6));
    if (FE) { const u = tour(x, y, z) * FE.n / TAU + .5, s = 2 * (u - Math.floor(u)) - 1; t -= FE.prof * (FE.forme === 'rond' ? 1 - Math.sqrt(Math.max(0, 1 - s * s)) : Math.abs(s)); }
    return t;
  };
  // revers rabattu : un anneau autour du haut de la tige (serre > 0 : il mord dans la tige, pour un revers d'étoffe sculpté à part)
  const reversD = (y, Rr, serre = 0) => { const q0 = Rr - rTige(top) - .016 + serre, q1 = Math.abs(y - (top - .085)) - .085; return Math.hypot(Math.max(q0, 0), Math.max(q1, 0)) + Math.min(Math.max(q0, q1), 0) - .012; };
  // rapiéçage : prisme dirigé depuis l'axe de la tige, carré de côté 2t
  const piecesD = (o.pieces || []).map(p => ({ ...p, C: rgb(p.couleur), C2: rgb(p.couleur2 || p.couleur), rd: [Math.sin(p.a), Math.cos(p.a)], u: [Math.cos(p.a), -Math.sin(p.a)] }));
  const dansPiece = (x, y, z) => { for (const p of piecesD) { if (p.dessus) { const du = x - p.x, dv = z - p.z; if (y > .09 && Math.abs(du) < p.t && Math.abs(dv) < p.t * .85) return { p, du, dv }; continue; } const rx = x, rz = z - axe(p.y), du = rx * p.u[0] + rz * p.u[1], dv = y - p.y; if (rx * p.rd[0] + rz * p.rd[1] > 0 && Math.abs(du) < p.t && Math.abs(dv) < p.t * .85) return { p, du, dv }; } return null; };
  const f = (x, y, z) => {
    const zt = z - .2, yy = y - (zt > 0 ? o.pointe * zt * zt : 0);                                   // pointe relevée
    let d = oeuf(x, yy - .112, z - .13, .114, .112, .25);                                           // empeigne
    d = uni(d, oeuf(x, y - .15, z + .06, .124, .15, .13), .07);                                     // talon arrondi
    d = uni(d, pave(x, y - .04, z + .085, .092, .045, .085, .02), .02);                             // talon carré
    d = uni(d, os2(x, y, z, [0, .2, axe(.2)], [0, top, axe(top)], rTige(.2), rTige(top)), .11);   // tige
    const Rr = Math.hypot(x, z - axe(y));
    if (R && !RM) d = uni(d, reversD(y, Rr), .012);                                                 // revers de cuir, d'un seul tenant avec la tige
    if (piecesD.length) { const pc = dansPiece(x, y, z); if (pc) d -= .009 * pas01(0, .006, Math.min(pc.p.t - Math.abs(pc.du), pc.p.t * .85 - Math.abs(pc.dv))); }   // les pièces cousues font une épaisseur franche
    d = moins(d, Math.max(Rr - rTige(y) + .024, top - .26 - y), .012);                           // ouverture : on voit le dedans
    d -= .006 * Math.exp(-(((y - .3) / .07) ** 2)) * Math.sin(y * 85 + 6 * bruit3(x * 7, y * 5, z * 7));   // plis de la cheville
    if (PL) d -= PL * (Math.sin(y * 34 + 5 * bruit3(x * 4, y * 3, z * 4)) + .8) * pas01(.28, .4, y) * pas01(top - .04, top - .16, y);   // tige affaissée en plis souples
    if (y < .06) d = Math.max(d - .013 * pas01(.055, .042, y), -y);                                 // semelle débordante
    return Math.max(d, y - (GE || FE ? bordHaut(x, y, z) : top));
  };
  // gaine : la botte pleine (sans l'ouverture), prolongée vers le haut par un fourreau du diamètre du bord
  const gaine = (x, y, z) => { const zt = z - .2, yy = y - (zt > 0 ? o.pointe * zt * zt : 0); let d = uni(oeuf(x, yy - .112, z - .13, .114, .112, .25), oeuf(x, y - .15, z + .06, .124, .15, .13), .07);
    d = uni(d, os2(x, y, z, [0, .2, axe(.2)], [0, top, axe(top)], rTige(.2), rTige(top)), .11); return Math.max(Math.min(d, Math.max(Math.hypot(x, z - axe(top)) - rTige(top), top - .06 - y)), -y); };
  const fRev = (x, y, z) => { // revers d'étoffe, sculpté à part : souples plis verticaux, bord du bas qui ondule
    const Rr = Math.hypot(x, z - axe(y)), a = tour(x, y, z), pl = .0045 * Math.sin(a * 11 + 1.5 * bruit3(x * 9, y * 4, z * 9)) * pas01(top - .2, top - .05, y);
    return Math.max(reversD(y, Rr - pl, .01) - .004 * pas01(top - .14, top - .19, y) * Math.sin(a * 11), rTige(y) - .004 - Rr); };
  // fourrure en bourrelet, touffue ; bandes molletières : une toile enroulée en spirale sur la tige (deux pièces d'étoffe à part)
  const fFour = (x, y, z) => { const Rr = Math.hypot(x, z - axe(y)); return Math.hypot(Rr - rTige(top) - .012, y - (top - .045)) - .05 - .014 * bruit3(x * 34, y * 34, z * 34) - .007 * bruit3(x * 95, y * 95, z * 95); };
  const fBandes = (x, y, z) => { const Rr = Math.hypot(x, z - axe(y)), u = y / .058 + tour(x, y, z) / TAU, fr = u - Math.floor(u), bombe = pas01(0, .16, fr) * pas01(1, .84, fr);
    return Math.max(Math.abs(Rr - rTige(y) - .002) - .002 - .0065 * bombe - .0015 * bruit3(x * 60, y * 60, z * 60), Math.max(.2 - y, y - (top - .07)) - .004); };
  const teinte = (C, seconde) => (x, y, z, nx, ny, nz) => {
    if (y < (o.crampons ? .056 : .044)) return !o.crampons && y > .031 ? mele(TR, fois(TR, 1.12), .5 * Math.max(0, ny)) : S;   // semelle, et sa trépointe plus claire
    const Rr = Math.hypot(x, z - axe(y));
    if (R && !RM && y > top - .175 && Rr > rTige(y) - .004) return mele(R, fois(R, 1.15), .5 * Math.max(0, ny));
    if (y > top - .28 && (nx * x + nz * (z - axe(y))) / (Rr + 1e-6) < -.15) return fois(C[0], .45);   // dedans : la paroi regarde vers l'axe
    const pc = piecesD.length && dansPiece(x, y, z);
    if (pc) { // couture : un liseré sombre au bord, puis de gros points clairs, et l'étoffe de la pièce au milieu
      const bord = Math.min(pc.p.t - Math.abs(pc.du), pc.p.t * .85 - Math.abs(pc.dv)), PC = seconde ? pc.p.C2 : pc.p.C;
      if (bord < .005) return fois(PC, .35);
      if (bord < .019) return Math.sin((Math.abs(pc.du) > Math.abs(pc.dv) * 1.18 ? pc.dv : pc.du) * 95) > -.2 ? rgb(o.fil) : fois(PC, .75);
      return mele(PC, fois(PC, .78), .55 * bruit3(x * 9, y * 9, z * 9)); }
    let c = mele(C[0], C[1], .1 + .5 * bruit3(x * 5, y * 4, z * 5));
    c = mele(c, C[1], .45 * pas01(.15, .35, z) * Math.max(0, ny + .3));                             // le bout du pied est ciré
    c = mele(c, C[1], .25 * Math.max(0, ny));
    c = mele(c, fois(C[0], .7), .35 * pas01(.09, .06, y));                                          // le pied s'assombrit contre la trépointe
    return PO ? mele(c, PO, .55 * pas01(.2, .05, y) * (.6 + .4 * bruit3(x * 14, y * 14, z * 14))) : c;
  };
  const surf = (p, d) => surface(f, p, d);
  const autour = (y, a) => surf([Math.sin(a) * .5, y, axe(y) + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]);   // point de la tige à cette hauteur, à cet angle
  const yLisere = top - (R ? .19 : .05) - creuxFestons;
  const une = (cote, couleurs) => {
    const g = new THREE.Group(); g.add(piece('cuirFin', sculpte(f, [-.2 - EV, -.02, -.27 - EV, .2 + EV, top + .06 + GE, .44], .0105, { couleur: teinte(couleurs, cote < 0), ombre: .55 })));
    const k = new Kit(cote > 0 ? 3 : 5); k.varie = .03;
    if (FO) g.add(piece('fourrure', sculpte(fFour, [-.27 - EV, top - .13, -.34 - EV, .27 + EV, top + .04, .22 + EV], .0075, { couleur: (x, y, z) => mele(FO, fois(FO, .74), .55 * bruit3(x * 40, y * 40, z * 40)), ombre: .6 })));
    if (BA) g.add(piece('drap', sculpte(fBandes, [-.2 - EV, .17, -.27 - EV, .2 + EV, top - .04, .2 + EV], .0065, { couleur: (x, y, z) => { const u = y / .058 + tour(x, y, z) / TAU, fr = u - Math.floor(u); return mele(BA, fois(BA, .68), Math.max(pas01(.2, 0, fr), pas01(.8, 1, fr)) + .25 * bruit3(x * 12, y * 12, z * 12)); }, ombre: .55 })));
    if (RM) { // revers d'étoffe : velours ou drap, sculpté à part ; étoiles brodées
      g.add(piece(RM === 'velours' ? 'veloursFin' : RM, sculpte(fRev, [-.25 - EV, top - .22, -.33 - EV, .25 + EV, top + .03, .21 + EV], .0085, { couleur: (x, y, z, nx, ny) => mele(R, fois(R, 1.12), .4 * Math.max(0, ny)), ombre: .45 })));
      if (o.broderie) { const B = o.broderie, n = B.n || 7;
        for (let i = 0; i < n; i++) { const a = TAU * i / n + .25, y = top - .085, [q, nn] = surface(fRev, [Math.sin(a) * .5, y, axe(y) + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]);
          vise(k, q, nn, .001); k.plaque('or', B.couleur, etoile(.024, .0095, 5), .004, 0, 0, 0, { rz: i * .4, bord: .0015 }); k.tire();
          const a2 = a + Math.PI / n, y2 = top - .05 - .07 * (i % 2), [q2, n2] = surface(fRev, [Math.sin(a2) * .5, y2, axe(y2) + Math.cos(a2) * .5], [-Math.sin(a2), 0, -Math.cos(a2)]);
          k.boule('or', B.couleur, .0055, q2[0] + n2[0] * .002, q2[1], q2[2] + n2[2] * .002, { n: 8 }); } }
    }
    if (FIL) { // piqûres : tour de la trépointe, haut de la tige, couture de côté
      const t1 = []; for (let i = 0; i <= 72; i++) { const a = TAU * i / 72; t1.push(surf([Math.sin(a) * .6, .062, .1 + Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)])); }
      couture(k, t1, FIL, { pas: .015, r: .0038 });
      if (!GE && !FE && !FO && !BA) { const yy = o.lisere ? yLisere - .032 : R ? top - .205 : top - .034, t2 = []; for (let i = 0; i <= 48; i++) t2.push(autour(yy, TAU * i / 48)); couture(k, t2, FIL); }
      if (!BA) { const a = cote * 2.15, y1 = (R ? top - .2 : top - .05) - creuxFestons, t3 = []; for (let i = 0; i <= 20; i++) t3.push(autour(.19 + (y1 - .19) * i / 20, a)); couture(k, t3, FIL); }
    }
    if (o.sangle) { // sangle sur le cou-de-pied, boucle sur le côté
      const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * i / 16, [q, n] = surf([Math.cos(a) * .36, .11 + Math.sin(a) * .36, .2], [-Math.cos(a), -Math.sin(a), 0]); pts.push([q[0] + n[0] * .011, q[1] + n[1] * .011, q[2] + n[2] * .011]); }
      k.tube('cuir', o.sangle.cuir, pts, .017, 40, 8);
      const [q, n] = surf([cote * .3, .14, .2], [-cote, 0, 0]), v = vers(n); k.pousse(q[0] + n[0] * .02, q[1], q[2], v.ry, 1, v.rx);
      k.plaque('or', o.sangle.boucle, [[-.035, -.03], [.035, -.03], [.035, .03], [-.035, .03]], .012, 0, 0, 0, { trous: [[[-.022, -.018], [.022, -.018], [.022, .018], [-.022, .018]]], bord: .003 }); k.boite('or', o.sangle.boucle, .006, .05, .008, 0, -.025, .006); k.tire();
    }
    if (o.lacets) { // œillets de part et d'autre du devant, lacets tressés croisés, nœud en haut, ferrets
      const L = o.lacets, y1 = Math.min(L.jusqua ?? top - .07, top - .07), n = Math.max(2, Math.round((y1 - .24) / .062)), G = [], D = [];
      for (let i = 0; i <= n; i++) { const y = .24 + (y1 - .24) * i / n; for (const [s, T] of [[-1, G], [1, D]]) { const [q, nn] = surf([s * .045, y, .7], [0, 0, -1]); T.push([q, nn]); vise(k, q, nn, .004); k.tore('acierFin', L.metal, .012, .0045, 0, 0, 0, { n: 12 }); k.tire(); } }
      const hors = ([q, nn], e = .011) => [q[0] + nn[0] * e, q[1] + nn[1] * e, q[2] + nn[2] * e];
      for (let i = 0; i < n; i++) { k.tube('drap', L.couleur, [hors(G[i]), hors(D[i + 1])], .0062, 4, 6); k.tube('drap', L.couleur, [hors(D[i]), hors(G[i + 1])], .0062, 4, 6); }
      const [qh, nh] = surf([0, y1 + .01, .7], [0, 0, -1]); vise(k, qh, nh, .018);
      for (const s of [-1, 1]) { k.tore('drap', L.couleur, .026, .0065, s * .026, .004, 0, { rz: s * .5, n: 18 }); k.tube('drap', L.couleur, [[0, 0, .004], [s * .014, -.03, .01], [s * .022, -.07, .014]], .0058, 8, 6); k.cyl('acierFin', L.metal, .0062, .0062, .014, 8, s * .022, -.084, .014); }
      k.boule('drap', L.couleur, .011, 0, 0, .004); k.tire();
    }
    if (o.crampons) { // pointes d'acier sous la semelle et lanière de fixation sur le cou-de-pied
      for (let i = 0; i < 14; i++) { const a = TAU * i / 14, [q] = surf([Math.sin(a) * .5, .02, .08 + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]); k.cone('acierFin', o.crampons.metal, .016, .05, 8, q[0] * .86, -.05, (q[2] - .08) * .9 + .08, { rx: Math.PI }); }
      const pts = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, [q, n] = surf([Math.cos(a) * .4, .05 + Math.sin(a) * .4, .08], [-Math.cos(a), -Math.sin(a), 0]); pts.push([q[0] + n[0] * .012, q[1] + n[1] * .012, q[2] + n[2] * .012]); }
      k.tube('acierFin', o.crampons.metal, pts, .011, 30, 6);
    }
    if (o.corde && cote > 0) { // rouleau de corde accroché au flanc par un mousqueton
      const [q] = surf([.5, top * .55, axe(top * .55)], [-1, 0, 0]); k.pousse(q[0] + .07, q[1] - .02, q[2], Math.PI / 2, 1);
      for (let j = 0; j < 4; j++) k.tore('drap', o.corde, .1 - j * .004, .014, 0, -j * .006, j * .012 - .018, { n: 40 });
      k.tore('acierFin', '#c3ccd8', .03, .007, 0, .11, 0, { rz: .3, n: 16 }); k.tire();
    }
    if (o.jambiere) { // grève bombée sur le tibia (acier brossé, bords d'or roulés, rivets, damasquinure), genouillère sertie, solerets en lames
      const J = o.jambiere, M = rgb(J.metal), c0 = .25, ar = Math.acos(c0) - .05, rS = y => rTige(y) + .033;
      const tibia = (x, y, z) => { const Rr = Math.hypot(x, z - axe(y)), c = (z - axe(y)) / (Rr + 1e-6); return inter(inter(Math.abs(Rr - rTige(y) - .022) - .011, (c0 - c) * Rr, .01), Math.max(.3 - y, y - (top - .03)), .01); };
      g.add(piece('acierFin', sculpte(tibia, [-.22, .27, -.12, .22, top + .01, .26], .008, { couleur: (x, y, z, nx) => mele(M, fois(M, .74), .4 * Math.abs(nx)), ombre: .4 })));
      const soleret = (x, y, z) => inter(Math.abs(f(x, y, z) - .015) - .008, Math.max(.05 - z, .065 - y, y - .3), .01);
      g.add(piece('acierFin', sculpte(soleret, [-.17, .04, .03, .17, .32, .46], .008, { couleur: (x, y, z) => { const b = (z - .05) / .06; return fois(M, Math.abs(b - Math.round(b)) > .4 ? .55 : 1); }, ombre: .4 })));
      for (const yy of [.31, top - .035]) { const pts = []; for (let i = 0; i <= 16; i++) { const a = -1.3 + 2.6 * i / 16, r = rTige(yy) + .035; pts.push([Math.sin(a) * r, yy, axe(yy) + Math.cos(a) * r]); } k.tube('or', J.or, pts, .009, 30, 6); }
      for (const sg of [-1, 1]) {
        const pts = []; for (let i = 0; i <= 14; i++) { const y = .31 + (top - .035 - .31) * i / 14, a = sg * ar; pts.push([Math.sin(a) * rS(y), y, axe(y) + Math.cos(a) * rS(y)]); }
        k.tube('or', J.or, pts, .0065, 28, 6);
        for (let y = .36; y < top - .07; y += .07) { const a = sg * (ar - .11); k.boule('or', J.or, .0085, Math.sin(a) * (rS(y) + .002), y, axe(y) + Math.cos(a) * (rS(y) + .002), { n: 10 }); }
      }
      dessiner(k, 'or', J.or, rinceau(top - .21 - .37, .15), (u, v) => { const y = .37 + v, a = u / rS(y); return [[Math.sin(a) * rS(y), y, axe(y) + Math.cos(a) * rS(y)], [Math.sin(a), 0, Math.cos(a)]]; }, .0034);
      const yk = top - .12; k.pousse(0, yk, axe(yk) + rTige(yk) + .028, 0, 1);
      k.dome('acierFin', J.metal, .07, 0, 0, 0, { rx: Math.PI / 2, sy: .45, n: 28 }); k.tore('or', J.or, .07, .009, 0, 0, .002, { n: 28 });
      perlage(k, 'or', J.or, th => [[Math.cos(th * TAU) * .052, Math.sin(th * TAU) * .052, .02], [Math.cos(th * TAU) * .5, Math.sin(th * TAU) * .5, .85]], .005, 16);
      if (J.gemme) { k.pousse(0, 0, .024); serti(k, J.gemme, J.or, .022); k.tire(); }
      k.tire();
    }
    if (o.eperon) { // éperon : collier autour du talon, tige et molette étoilée
      const pts = []; for (let i = 0; i <= 12; i++) { const a = -1.75 + 3.5 * i / 12, [q, n] = surf([Math.sin(a) * .5, .12, -.06 - Math.cos(a) * .5], [-Math.sin(a), 0, Math.cos(a)]); pts.push([q[0] + n[0] * .01, q[1] + n[1] * .01, q[2] + n[2] * .01]); }
      k.tube('acierFin', o.eperon.metal, pts, .011, 30, 6);
      const [q] = surf([0, .12, -.6], [0, 0, 1]); k.cyl('acierFin', o.eperon.metal, .008, .011, .08, 8, 0, q[1], q[2] - .005, { rx: -Math.PI / 2 });
      k.plaque('acierFin', o.eperon.metal, etoile(.045, .016, 8), .008, 0, q[1] + .005, q[2] - .085, { ry: Math.PI / 2, bord: .002 });
      k.cyl('or', o.jambiere?.or || '#d9a84e', .007, .007, .02, 10, -.01, q[1] + .009, q[2] - .085, { rz: Math.PI / 2 });
    }
    if (o.feuilles) { // lierre : la tige grimpe en spirale, feuilles lobées nervurées, fleurs ; collerette de laurier en haut
      const F = o.feuilles, N = F.n || 10, C1 = rgb(F.couleur), C2 = rgb(F.clair || F.couleur), tige = [], feuilles = [], fleurs = [];
      for (let i = 0; i < N; i++) {
        const t = i / (N - 1), a = cote * (.2 + t * 7.2), y = .14 + t * (top - .22), [q, n] = autour(y, a);
        tige.push([q[0] + n[0] * .007, q[1] + n[1] * .007, q[2] + n[2] * .007]);
        const C = i % 3 === 1 ? C2 : C1, L = .118 + .02 * (i % 2) - .025 * t;
        feuilles.push(feuilleGeo('lierre', L, { grain: o.grain, base: mele(C, [1, 1, .75], .08), bord: fois(C, .62), pli: .18, courbe: .28, onde: .04 }).applyMatrix4(repere(q, n, (i % 2 ? 1 : -1) * (.9 + .3 * Math.sin(i * 2.1)), .34, .011)));
        if (i % 3 === 2 && F.fleur) fleurs.push([q, n, i]);
      }
      k.tube('bois', F.tige || '#6b4a2a', tige, .0085, 90, 6);
      if (F.col) { const n = F.col === true ? 12 : F.col;
        for (const rang of [0, 1]) for (let j = 0; j < n; j++) {
          const a = (j + rang * .5) / n * TAU, y = top - .07 - rang * .04, [q, nn] = autour(y, a), C = (j + rang) % 2 ? C2 : C1;
          feuilles.push(feuilleGeo('laurier', .135 - rang * .025, { grain: o.grain, base: mele(C, [1, 1, .75], .1), bord: fois(C, .68), pli: .35, courbe: -.18, onde: .015 }).applyMatrix4(repere(q, nn, .22 * Math.sin(j * 3.7 + rang), .32 + rang * .14, .006)));
        } }
      g.add(piece('feuilleFine', fusion(feuilles)));
      if (fleurs.length) { // fleurs à cinq pétales, cœur d'or et étamines
        const CF = rgb(F.fleur), petales = [];
        for (const [q, n, i] of fleurs) {
          const m = repere(q, n, i * .7, .2, .024).multiply(new THREE.Matrix4().makeTranslation(.034, .026, 0));
          petales.push(feuilleGeo('fleur', .043, { grain: o.grain, base: mele(CF, [1, .9, .55], .25), bord: CF, pli: 0, courbe: 0, onde: .06, coupe: .4 }).applyMatrix4(m));
          const pt = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(m);
          { const p = pt(0, 0, .012); k.boule('or', F.coeur || '#e8c34a', .0085, p.x, p.y, p.z, { n: 10 }); }
          for (let j = 0; j < 6; j++) { const a = TAU * j / 6, p = pt(Math.cos(a) * .011, Math.sin(a) * .011, .019); k.boule('or', F.coeur || '#e8c34a', .0032, p.x, p.y, p.z, { n: 6 }); }
        }
        g.add(piece('petale', fusion(petales)));
      }
    }
    if (o.boutons) for (let i = 0; i < (o.boutons.n || 4); i++) { const y = .28 + (top - .4) * i / Math.max(1, (o.boutons.n || 4) - 1), [q, n] = surf([cote * .5, y, axe(y) - .03], [-cote, 0, .2]); vise(k, q, n, .003); k.dome('or', o.boutons.couleur, .019, 0, 0, 0, { rx: Math.PI / 2, sy: .7, n: 16 }); k.tore('or', o.boutons.couleur, .02, .0042, 0, 0, .001, { n: 20 }); k.tire(); }
    if (o.lisere) { // anneau en haut de la tige : simple, cordelière torsadée, ou rang de perles
      const L = typeof o.lisere === 'string' ? { couleur: o.lisere, matiere: 'or' } : o.lisere, m = L.matiere || 'or', ou = th => autour(yLisere, TAU * th);
      if (L.style === 'torsade') cordeliere(k, m, L.couleur, ou, L.epais || .0085);
      else if (L.style === 'perles') { const r = L.epais || .0085; perlage(k, m, L.couleur, ou, r, Math.round(TAU * (rTige(yLisere) + .01) / (r * 2.1))); }
      else { const pts = []; for (let i = 0; i <= 24; i++) { const [q, n] = ou(i / 24); pts.push([q[0] + n[0] * .006, q[1], q[2] + n[2] * .006]); } k.tube(m, L.couleur, pts, L.epais || .012, 48, 6, true); }
    }
    if (o.rinceaux) { // enluminure : rinceau d'or posé sur le flanc
      const Rn = o.rinceaux, bas = Rn.bas ?? .2, haut = Rn.haut ?? top - .22, ac = cote * (Rn.angle ?? 1.35);
      dessiner(k, 'or', Rn.couleur, rinceau(haut - bas, Rn.largeur ?? .17, { vagues: Rn.vagues || 2 }), (u, v) => autour(bas + v, ac + u / rTige(bas + v)), Rn.fil || .0042);
    }
    if (o.gemme) { const yy = top - (R ? .26 : .12) - creuxFestons, [q, n] = surf([0, yy, .7], [0, 0, -1]); vise(k, q, n, .004); serti(k, o.gemme, o.lisere?.couleur || o.lisere || '#d9a84e', .03, { perles: true }); k.tire(); }
    if (o.embleme) { const E = o.embleme, yy = top * .62, [q, n] = surf([cote * .5, yy, axe(yy)], [-cote, 0, 0]); vise(k, q, n, .006);
      if (E.forme === 'piece') { // pièce frappée : tranche, grènetis de perles, étoile au centre
        k.cyl('or', E.couleur, .047, .047, .012, 32, 0, -.006, 0, { rx: Math.PI / 2 }); k.tore('or', E.couleur, .044, .005, 0, 0, .006, { n: 32 });
        perlage(k, 'or', E.couleur, th => [[Math.cos(th * TAU) * .034, Math.sin(th * TAU) * .034, .006], [0, 0, 1]], .0035, 22);
        k.plaque('or', E.couleur, etoile(.02, .008, 5), .004, 0, 0, .006, { bord: .0015 }); }
      else if (E.forme === 'fer') { k.plaque('or', E.couleur, fer(.05, .032), .012, 0, 0, 0, { bord: .003 }); for (let i = 0; i < 6; i++) { const a = -.3 + (Math.PI + .6) * (i + .5) / 6; k.boule('acierFin', '#8d96a4', .0045, Math.cos(a) * .041, Math.sin(a) * .041, .015, { n: 8 }); } }
      else { k.plaque('or', E.couleur, etoile(.055, .022, 5), .012, 0, 0, 0, { bord: .003 }); for (let i = 0; i < 10; i++) { const a = TAU * (i + .5) / 10; k.boule('or', E.couleur, i % 2 ? .004 : .006, Math.cos(a) * .078, Math.sin(a) * .078, .004, { n: 8 }); } }
      k.tire(); }
    if (o.ailes) for (const s of [1, -1]) { // une aile de chaque côté de la cheville, en éventail vers l'arrière et le haut
      const [q] = surf([s * .3, .6, axe(.6)], [-s, 0, 0]), x = q[0] + s * .008, z = q[2] - .02, ry = s * (Math.PI / 2 - .38);
      k.pousse(x, q[1], z, ry, 1); const a = aile(k, s, o.ailes, o.grain); k.tire();
      a.position.set(x, q[1], z); a.rotation.set(0, ry, 0, 'YXZ'); g.add(a);
    }
    if (Object.keys(k.lots).length) g.add(monter(k));
    g.userData.gaine = { sdf: gaine, haut: top, marge: .03 };
    return g;
  };
  if (o.seule) return une(o.seule, o.seule > 0 ? [rgb(o.cuir), rgb(o.cuirClair)] : [rgb(o.cuir2 || o.cuir), rgb(o.cuirClair2 || o.cuirClair)]);
  const tout = new THREE.Group(), a = une(1, [rgb(o.cuir), rgb(o.cuirClair)]); tout.add(a);
  if (o.paire) {
    const b = une(-1, [rgb(o.cuir2 || o.cuir), rgb(o.cuirClair2 || o.cuirClair)]), Q = { x: .34, z: -.27, ry: .3, ...o.seconde };
    b.rotation.order = 'YXZ'; b.rotation.set(0, Q.ry, Q.couchee ? -Math.PI / 2 : 0); b.position.set(Q.x, Q.couchee ? .135 * W + (FO ? .04 : 0) : 0, Q.z); tout.add(b);
  }
  if (o.lueur) tout.add(etincelles(o.lueur, top));
  return tout;
}

// étincelles : petites étoiles qui brillent autour de la paire
function etincelles(c, top) {
  const k = new Kit(11); k.varie = .15;
  [[-.24, top * .9, .12, .05], [.5, top * .75, -.1, .04], [-.18, top * .35, .32, .032], [.56, top * .3, .1, .03], [.12, top + .1, -.2, .036]].forEach(([x, y, z, r], i) => k.plaque('lumineux', c, etoile(r, r * .28, 4), .004, x, y, z, { ry: .4 * i }));
  return monter(k);
}

/* SANDALES : semelle, lanières qui épousent un pied absent (ou fantôme), qui montent plus ou moins sur la cheville. */
export function sandale(P = {}) {
  const o = { semelle: '#7a5534', bord: '#3e2716', lanieres: '#6e3b1e', clair: '#9a5a30', montante: .34, pied: null, plume: null, volutes: null, clous: null, lueur: null, paire: true, ...P };
  const sculpte = (q, B, pas, op) => sculpter(q, B, pas * (o.grain || 1), op);
  const pied = (x, y, z) => { let d = oeuf(x, y - .1, z - .13, .104, .098, .25); d = uni(d, oeuf(x, y - .14, z + .06, .112, .14, .13), .07); return uni(d, os2(x, y, z, [0, .2, -.045], [0, .75, -.06], .1, .11), .1); };
  const trace = (x, z) => uni(oeuf(x, 0, z - .14, .122, 1, .29), oeuf(x, 0, z + .075, .112, 1, .13), .05);   // empreinte de la semelle
  const sem = (x, y, z) => Math.max(trace(x, z), Math.abs(y - .022) - .022) - .002;
  const lan = (x, y, z) => {
    const bandes = Math.min(Math.abs(z - .25) - .02, Math.abs(z - .08) - .02, ...[.2, .3, .4, .5].filter(h => h < o.montante + .01).map(h => Math.abs(y - h) - .018), Math.max(Math.abs(x) - .013, .08 - z, z - .25, .06 - y));
    return Math.max(Math.abs(pied(x, y, z) - .008) - .0065, bandes, .03 - y, y - o.montante - .03);
  };
  const SE = rgb(o.semelle), BO = rgb(o.bord), LA = rgb(o.lanieres), CL = rgb(o.clair);
  const une = (cote) => {
    const g = new THREE.Group();
    g.add(piece('cuirFin', sculpte(sem, [-.14, -.005, -.22, .14, .05, .45], .007, { couleur: (x, y, z, nx, ny) => ny > .6 ? mele(SE, fois(SE, 1.15), .5 * bruit3(x * 9, y * 9, z * 9)) : BO, ombre: .45 })));
    g.add(piece('cuirFin', sculpte(lan, [-.14, .02, -.2, .14, o.montante + .05, .4], .0055, { couleur: (x, y, z, nx, ny) => mele(LA, CL, .2 + .5 * Math.max(0, ny)), ombre: .5 })));
    if (o.pied) g.add(piece('spectre', sculpte((x, y, z) => Math.max(pied(x, y, z), y - o.montante - .12), [-.14, .02, -.2, .14, o.montante + .14, .4], .009, { couleur: () => rgb(o.pied), ombre: .2 })));
    const k = new Kit(cote > 0 ? 7 : 9); k.varie = .03;
    if (o.clous) for (let i = 0; i < 16; i++) { const a = TAU * i / 16, [q, n] = surface(sem, [Math.sin(a) * .5, .022, .07 + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]); k.boule('argent', o.clous, .009, q[0] + n[0] * .003, .022, q[2] + n[2] * .003, { n: 8 }); }
    if (o.plume && cote > 0) { // deux plumes glissées dans la lanière de la cheville
      const [q] = surface(lan, [.4, o.montante - .02, -.05], [-1, 0, 0]), PC = rgb(o.plume.couleur), gp = new THREE.Group();
      const C = { base: fois(PC, .82), bout: PC, bord: o.plume.bout ? rgb(o.plume.bout) : fois(PC, .78) };
      gp.add(piece('plumeFine', fusion([plumeGeo(.3, .062, 1, { ...C, creux: -.45, grain: o.grain }).applyMatrix4(new THREE.Matrix4().makeRotationZ(.9)),
        plumeGeo(.21, .05, 1, { ...C, creux: -.45, grain: o.grain }).applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(.15, 0, 1.3, 'YXZ')).setPosition(0, 0, .012))])));
      gp.position.set(q[0] + .008, q[1], q[2]); gp.rotation.set(0, Math.PI / 2 - .3, 0, 'YXZ'); g.add(gp);
      k.pousse(q[0] + .02, q[1], q[2], Math.PI / 2 - .3, 1); k.cyl('cuir', o.lanieres, .012, .012, .03, 10, 0, -.015, .004, { rx: Math.PI / 2 }); k.tire();
    }
    if (o.volutes) { // fumée de spectre qui monte de la cheville et se recourbe vers l'arrière
      for (let j = 0; j < 3; j++) { const a = cote * (j - 1) * .7, pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([Math.sin(a) * (.11 + .06 * t) + .04 * Math.sin(t * 7 + j), o.montante + t * .34, -.06 - .2 * t * t + Math.cos(a) * .05]); }
        k.tube('lumineux', o.volutes, pts, .011 - j * .002, 30, 6); pts.slice(4).forEach((p, i) => k.boule('lumineux', o.volutes, .016 - i * .002, p[0], p[1], p[2], { n: 8 })); }
    }
    if (Object.keys(k.lots).length) g.add(monter(k));
    g.userData.gaine = { sdf: pied, haut: o.montante + .16, marge: .014 };   // le pied nu que les lanières enserrent
    return g;
  };
  if (o.seule) return une(o.seule);
  const tout = new THREE.Group(); tout.add(une(1));
  if (o.paire) { const b = une(-1); b.position.set(.31, 0, -.25); b.rotation.y = .3; tout.add(b); }
  if (o.lueur) tout.add(etincelles(o.lueur, o.montante + .3));
  return tout;
}
