/* FIOLE : flacon de verre tourné dans une des 16 FORMES, liquide coloré qui luit doucement (plus sombre au fond, ménisque clair, bulles),
   bouchon, étiquette de papier, emblème (une des petites formes d'EMBLEMES, posée sur l'étiquette, sur une médaille ou à même le verre),
   ornements selon la rareté (col de métal, pied, monture en filigrane, ficelle, ceinture de cuir, ailerons, cadre, étincelles), habitant (fée, sangsue).
   Pensé pour toutes les potions du jeu : la forme donne la silhouette, le liquide la couleur, l'emblème le sens.
   fiole({ forme, rarete: 'commun' | 'rare' | 'legendaire',
           verre, opacite, fond (teinte opaque de la paroi du fond, vue au travers ; défaut : le verre éclairci), liquide, liquide2 (haut du liquide, sinon éclairci), niveau (0..1), lueur, mercure (liquide de métal), bulles,
           bouchon: type | { type: 'liege' | 'cire' | 'metal' | 'cristal' | 'gemme' | 'pipette' | 'couvercle' | 'scelle' | 'aucun', couleur, couleur2 },
           etiquette: { couleur, bord, ya, yb, larg } | null, embleme: { type, couleur, couleur2, couleur3, sur: 'etiquette' | 'medaille' | 'verre', fond, y, e, rz, mat, lien },
           metal, metalNom, clair, gemme, col, pied, monture (nombre de côtes), ficelle (couleur), ceinture (couleur du cuir), ailerons, cadre,
           etincelles (nombre), etincelle (couleur), trainee (couleur d'une traînée de lumière sous le flacon), corps: { matiere, couleur, clair } (flacon de métal, sans verre ni liquide), hote: { type: 'fee' | 'sangsue', … }, reflets })
   FORMES : ronde, conique, bouteille, carafe, carree, flasque, tube, facettee, goutte, fusee, bocal, double, gourde, ampoule, cornue, calice.
   EMBLEMES : piece, pieces, coffre, sac, bouclier, de, aile, oeil, miroir, tour, roc, eclair, livre, sablier, coeur, etoile, nuage, spirale, lune,
              fleche, chevrons, flamme, globe, crane, goutte, croix, horloge, arcane.
   Repère : debout, fond en y = 0, axe vertical y, la face (étiquette, emblème) vers +z. Hauteur ≈ .5 à .65 sans le bouchon. */
import { THREE, Kit, enrichir } from '../../socle/index.js';
import { etoile, corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const PI = Math.PI, D = PI / 180, NOIR = '#16121c';
const arc = (cx, cy, rx, ry, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const rond = (r, n = 32, dx = 0, dy = 0, b = r) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [dx + Math.cos(a) * r, dy + Math.sin(a) * b]; });
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const carreDoux = (a, b, r, dx = 0, dy = 0, n = 4) => [[a - r, b - r, 0], [-a + r, b - r, 90], [-a + r, -b + r, 180], [a - r, -b + r, 270]].flatMap(([cx, cy, a0]) => arc(cx + dx, cy + dy, r, r, a0 * D, (a0 + 90) * D, n));
const S = (pts, e) => pts.map(([x, y]) => [x * e, y * e]);
/* rayon du profil [[r, y], …] à la hauteur y (dernier tronçon montant qui la contient) */
const rayon = P => y => { let r = P[0][0]; for (let i = 0; i + 1 < P.length; i++) { const [r0, y0] = P[i], [r1, y1] = P[i + 1]; if (y1 > y0 && y >= y0 && y <= y1) r = r0 + (r1 - r0) * (y - y0) / (y1 - y0); } return r; };

/* FORMES : p = profil du corps [[rayon, y], …] de bas en haut ; pc = col tourné à part (rond, jamais aplati) ; cb = bas du col ;
   fond / epaule = bas et haut possibles du liquide ; lab = hauteurs de l'étiquette, larg = son angle ; ye = hauteur de l'emblème ;
   n = côtés (peu = facettes franches), sz = aplatissement en profondeur, rond = fond bombé, bouchon = bouchon par défaut. */
export const FORMES = {
  ronde: { p: [...arc(0, .2, .2, .2, -90 * D, 72 * D, 28), [.057, .41], [.055, .44], [.055, .6]], cb: .43, fond: .025, epaule: .37, lab: [.14, .26], larg: 1.0, ye: .2, rond: 1, bouchon: 'liege' },
  conique: { p: [[0, 0], [.17, 0], ...arc(.17, .03, .03, .03, -90 * D, 22 * D, 6).slice(1), [.072, .352], [.06, .372], [.055, .4], [.055, .52]], cb: .4, fond: .015, epaule: .33, lab: [.05, .2], larg: 1.5, ye: .13, bouchon: 'liege' },
  bouteille: { p: [[0, 0], [.11, 0], ...arc(.11, .02, .02, .02, -90 * D, 0, 4).slice(1), [.13, .34], [.127, .38], [.115, .415], [.09, .445], [.062, .465], [.048, .485], [.043, .51], [.042, .64]], cb: .5, fond: .015, epaule: .4, lab: [.12, .3], larg: 1.4, ye: .21, bouchon: 'liege' },
  carafe: { p: [[0, 0], [.15, 0], [.185, .02], [.203, .065], [.205, .12], [.188, .18], [.145, .24], [.095, .29], [.064, .33], [.05, .38], [.046, .46], [.05, .53], [.058, .56]], cb: .37, fond: .015, epaule: .28, ye: .12, bouchon: 'cristal' },
  carree: { p: [[0, 0], [.19, 0], [.19, .34], [.17, .375], [.1, .415], [.0005, .43]], pc: [[.062, .418], [.055, .445], [.055, .53]], n: 4, plat: 1, cb: .45, fond: .012, epaule: .34, lab: [.1, .27], ye: .185, bouchon: 'metal' },
  flasque: { p: [[0, 0], [.15, 0], ...arc(.15, .03, .03, .03, -90 * D, 0, 5).slice(1), [.182, .33], ...arc(.132, .33, .05, .05, 0, 90 * D, 7).slice(1), [.07, .394], [.0005, .4]], pc: [[.044, .39], [.041, .43], [.041, .47]], sz: .36, cb: .42, fond: .015, epaule: .37, lab: [.08, .3], larg: 1.5, ye: .2, bouchon: 'metal' },
  tube: { p: [...arc(0, .07, .07, .07, -90 * D, 0, 9), [.07, .58], [.073, .595], [.078, .605]], cb: .55, fond: .012, epaule: .52, lab: [.2, .4], larg: 1.9, ye: .3, rond: 1, bouchon: 'liege' },
  facettee: { p: [[0, 0], [.11, 0], [.165, .07], [.185, .17], [.165, .28], [.1, .36], [.0005, .395]], pc: [[.062, .38], [.052, .41], [.05, .5]], n: 8, plat: 1, cb: .41, fond: .012, epaule: .32, ye: .2, bouchon: 'cristal' },
  goutte: { p: [...arc(0, .17, .17, .17, -90 * D, 35 * D, 22), [.11, .31], [.077, .358], [.052, .405], [.04, .44], [.036, .5]], cb: .44, fond: .02, epaule: .35, ye: .17, rond: 1, bouchon: 'cristal' },
  fusee: { p: [[0, 0], [.075, 0], [.096, .018], [.106, .06], [.108, .3], [.101, .38], [.087, .45], [.065, .51], [.043, .56], [.032, .595], [.03, .63]], cb: .58, fond: .015, epaule: .5, ye: .27, bouchon: 'metal', ailerons: 1 },
  bocal: { p: [[0, 0], [.17, 0], ...arc(.17, .025, .025, .025, -90 * D, 0, 5).slice(1), [.195, .315], [.19, .345], [.172, .368], [.158, .38], [.158, .41]], cb: .375, fond: .012, epaule: .36, lab: [.08, .25], larg: 1.3, ye: .17, bouchon: 'couvercle' },
  double: { p: [...arc(0, .16, .16, .16, -90 * D, 60 * D, 18), [.068, .32], [.07, .34], ...arc(0, .42, .1, .1, -45 * D, 62 * D, 12), [.04, .53], [.038, .58]], cb: .53, fond: .02, epaule: .48, ye: .16, rond: 1, bouchon: 'liege' },
  gourde: { p: [...arc(0, .2, .2, .2, -90 * D, 74 * D, 26), [.0005, .392]], pc: [[.05, .37], [.046, .41], [.046, .47]], sz: .5, cb: .41, fond: .03, epaule: .36, ye: .2, rond: 1, bouchon: 'liege' },
  ampoule: { p: [...arc(0, .1, .1, .1, -90 * D, 0, 10), [.1, .24], [.086, .33], [.062, .41], [.034, .48], [.016, .54], [.011, .6], [.0005, .615]], fond: .02, epaule: .4, lab: [.09, .23], larg: 1.7, ye: .16, rond: 1, bouchon: 'scelle' },
  cornue: { p: [...arc(0, .17, .17, .17, -90 * D, 68 * D, 24), [.058, .345], [.052, .37]], fond: .02, epaule: .3, ye: .17, rond: 1, bouchon: 'aucun',
    bec: [[0, .34, 0], [0, .43, 0], [.05, .49, 0], [.15, .5, 0], [.27, .45, 0], [.38, .38, 0], [.46, .33, 0]] },
  calice: { p: [[0, 0], [.13, 0], [.135, .008], [.122, .017], [.045, .03], [.024, .05], [.02, .13], [.026, .15], ...arc(0, .29, .14, .14, -72 * D, 70 * D, 18), [.04, .445], [.038, .52]], cb: .45, fond: .175, epaule: .4, ye: .29, bouchon: 'cristal' },
};

/* RARETÉ : réglages par défaut (tous surchargeables) */
const RAR = {
  commun: { metal: '#9a8456', metalNom: 'bronze', clair: '#c9b07a', lueur: .16, col: false, pied: false, monture: 0, ficelle: '#c9b48c', gemme: null, etincelles: 0 },
  rare: { metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', lueur: .22, col: true, pied: true, monture: 0, ficelle: null, gemme: '#2f6fe0', etincelles: 0 },
  legendaire: { metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', lueur: .4, col: true, pied: true, monture: 6, ficelle: null, gemme: '#c4162c', etincelles: 5 },
};

/* --- matières propres : verre (plus opaque sur les bords, comme le vrai), liquide (luit de sa couleur, plus fort de face), ailes de fée, halo --- */
const verres = {};
export const matVerre = op => verres[op] ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .05, clearcoat: 1, clearcoatRoughness: .04, transparent: true, opacity: op, depthWrite: false }),
  { cle: 'o-fiole-verre', emission: '{float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);diffuseColor.a=clamp(diffuseColor.a*(.36+3.*fr),0.,.94);}' });
const liquides = {};
export const matLiquide = (L, mercure) => liquides[L + (mercure ? 'm' : '')] ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: mercure ? .08 : .24, metalness: mercure ? 1 : 0, clearcoat: mercure ? 1 : .45, clearcoatRoughness: .18 }),
  { cle: 'o-fiole-liq' + L + (mercure ? 'm' : ''), emission: `{float fa=abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=diffuseColor.rgb*${(+L).toFixed(3)}*(.15+.95*fa*fa);}` });
/* fond du verre : la face intérieure du flacon, vue au travers (côté opposé), opaque et claire. Sans elle, le vide du flacon reste transparent
   et la cuisson des icônes (qui cerne la silhouette d'encre par-dessous) le rend brun sombre. */
let FOND; export const matFond = () => FOND ||= new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.BackSide, roughness: .5, metalness: 0 });
export const teinteFond = verre => '#' + new THREE.Color(verre).lerp(new THREE.Color('#efe9dc'), .45).getHexString();
let AILE, HALO;
const matAile = () => AILE ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, transparent: true, opacity: .8, roughness: .25, metalness: 0, iridescence: 1, iridescenceIOR: 1.7, side: THREE.DoubleSide, depthWrite: false, emissive: '#ffffff', emissiveIntensity: .08 });
/* halo : lueur douce, pleine au centre, qui s'éteint vers les bords (sans arête) */
const matHalo = () => HALO ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
  vertexShader: 'varying vec3 vN,vV,vC;void main(){vC=color;vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec3 vN,vV,vC;void main(){float f=pow(max(dot(normalize(vN),normalize(vV)),0.),2.6);gl_FragColor=vec4(vC*f,f);}' });

/* disque face +z centré en (x, y, z) */
export const disque = (k, m, c, r, h, x = 0, y = 0, z = 0, n = 24) => k.cyl(m, c, r, r, h, n, x, y - h / 2, z, { rx: PI / 2 });

/* EMBLÈMES : petites formes plates face +z, centrées sur l'origine, demi-taille e, épaisseur th ; c = couleur principale, c2 = détail, c3 = détail en plus */
export const EMBLEMES = {
  piece: (k, m, c, c2, e, th) => { disque(k, m, c, e, th, 0, 0, 0, 32); k.tore(m, c2, e * .86, e * .07, 0, 0, th * .5, { n: 32 }); k.plaque(m, c2, etoile(e * .5, e * .21, 5), th * .5, 0, 0, th * .55); },
  pieces: (k, m, c, c2, e, th) => { k.pousse(-e * .3, -e * .24, -th * .45); EMBLEMES.piece(k, m, c, c2, e * .76, th); k.tire(); k.pousse(e * .28, e * .22, th * .4); EMBLEMES.piece(k, m, c, c2, e * .76, th); k.tire(); },
  coffre: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([[-1, -.78], [1, -.78], [1, .1], ...arc(0, .1, 1, .62, 0, PI, 14).slice(1, -1), [-1, .1]], e), th, 0, 0, 0, { bord: e * .03 });
    for (const x of [-.6, .6]) k.plaque(m, c2, S(rect(x - .13, -.78, x + .13, .6), e), th * .5, 0, 0, th * .5);
    k.plaque(m, c2, S(rect(-1, .03, 1, .19), e), th * .5, 0, 0, th * .5); k.plaque(m, c2, S(carreDoux(.2, .25, .07, 0, .06), e), th * .6, 0, 0, th * .7); disque(k, m, NOIR, e * .06, th * .4, 0, e * .08, th);
  },
  sac: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([...arc(0, -.3, .7, .7, 35 * D, -215 * D, 20), [-.26, .32], [-.52, .74], [-.18, .62], [0, .8], [.18, .62], [.52, .74], [.26, .32]], e), th, 0, 0, 0, { bord: e * .03 });
    k.plaque(m, c2, S(carreDoux(.34, .08, .05, 0, .32), e), th * .5, 0, 0, th * .55); k.plaque(m, c2, etoile(e * .3, e * .12, 5), th * .5, 0, -e * .3, th * .55);
  },
  bouclier: (k, m, c, c2, e, th) => {
    const h = [[.85, .9], [.85, .25], [.8, -.1], [.66, -.42], [.4, -.73], [0, -1]], P = [...h, ...h.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
    k.plaque(m, c, S(P, e), th, 0, 0, 0, { bord: e * .03 }); k.plaque(m, c2, S(P.map(([x, y]) => [x * .72, y * .72 + .05]), e), th * .5, 0, 0, th * .5);
    k.plaque(m, c, S(rect(-.11, -.62, .11, .66), e), th * .4, 0, 0, th * .8); k.plaque(m, c, S(rect(-.56, .18, .56, .38), e), th * .4, 0, 0, th * .8);
  },
  de: (k, m, c, c2, e, th) => { k.plaque(m, c, S(carreDoux(.85, .85, .24), e), th, 0, 0, 0, { bord: e * .04 }); for (const [x, y] of [[-.45, .45], [.45, -.45], [0, 0], [.45, .45], [-.45, -.45]]) disque(k, m, c2, e * .17, th * .4, x * e, y * e, th * .6, 14); },
  aile: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([[-.9, .1], [-.7, .6], [-.2, .9], [.5, 1], [.98, .92], [.7, .68], [.86, .5], [.5, .32], [.66, .12], [.28, -.02], [.4, -.24], [0, -.3], [.06, -.52], [-.4, -.42], [-.75, -.2]], e), th, 0, 0, 0, { bord: e * .03 });
    k.plaque(m, c2, S([[-.86, .14], [-.68, .58], [-.2, .86], [.5, .95], [.9, .9], [.36, .6], [-.22, .44], [-.62, .2]], e), th * .5, 0, 0, th * .55);
  },
  oeil: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([...arc(0, -.675, 1.125, 1.125, 36.87 * D, 143.13 * D, 14), ...arc(0, .675, 1.125, 1.125, 216.87 * D, 323.13 * D, 14).slice(1, -1)], e), th);
    disque(k, m, c2, e * .42, th * .5, 0, 0, th * .5, 24); disque(k, m, NOIR, e * .2, th * .4, 0, 0, th * .8, 16); disque(k, 'lisse', '#ffffff', e * .08, th * .3, e * .13, e * .14, th, 10);
  },
  miroir: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S(rond(.6, 36, 0, .2, .76), e), th, 0, 0, 0, { bord: e * .03 }); k.plaque(m, c, S(carreDoux(.13, .34, .06, 0, -.68), e), th);
    k.plaque('email', c2, S(rond(.46, 32, 0, .2, .62), e), th * .4, 0, 0, th * .55); k.plaque('lumineux', '#ffffff', S([[-.34, .42], [-.18, .62], [.12, .14], [-.04, -.06]], e), th * .2, 0, 0, th * .8); k.plaque('lumineux', '#ffffff', S([[.06, -.14], [.14, -.04], [.3, -.24], [.22, -.32]], e), th * .2, 0, 0, th * .8);
  },
  tour: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([[-.88, -1], [.88, -1], [.88, .78], [.52, .78], [.52, .48], [.18, .48], [.18, .78], [-.18, .78], [-.18, .48], [-.52, .48], [-.52, .78], [-.88, .78]], e), th, 0, 0, 0, { bord: e * .03 });
    k.plaque(m, c2, S([[-.28, -1], [.28, -1], [.28, -.38], ...arc(0, -.38, .28, .28, 0, PI, 8).slice(1, -1), [-.28, -.38]], e), th * .5, 0, 0, th * .5);
  },
  roc: (k, m, c, c2, e, th) => { k.plaque(m, c, S([[-1, -.75], [1, -.75], [.2, .9], [-.25, .15], [-.45, .35]], e), th, 0, 0, 0, { bord: e * .03 }); k.plaque(m, c2, S([[.2, .9], [.43, .47], [.28, .55], [.18, .43], [.07, .58], [-.03, .5]], e), th * .5, 0, 0, th * .5); },
  eclair: (k, m, c, c2, e, th) => k.plaque(m, c, S([[.15, 1], [-.55, -.05], [-.06, -.05], [-.3, -1], [.6, .18], [.1, .18], [.45, 1]], e), th, 0, 0, 0, { bord: e * .03 }),
  livre: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([[-1, -.72], [0, -.56], [1, -.72], [1, .7], [0, .86], [-1, .7]], e), th, 0, 0, 0, { bord: e * .03 });
    for (const s of [-1, 1]) { k.plaque(m, c2, S([[s * .9, -.58], [s * .05, -.44], [s * .05, .74], [s * .9, .6]], e), th * .5, 0, 0, th * .5); for (const y of [.32, .04, -.24]) k.plaque(m, c, S(rect(Math.min(s * .2, s * .74), y, Math.max(s * .2, s * .74), y + .08), e), th * .3, 0, 0, th * .8); }
  },
  sablier: (k, m, c, c2, e, th) => {
    k.plaque(m, c2, S([[-.62, -.82], [.62, -.82], [.6, -.55], [.12, 0], [.6, .55], [.62, .82], [-.62, .82], [-.6, .55], [-.12, 0], [-.6, -.55]], e), th * .6);
    k.plaque(m, c, S([[-.45, -.8], [.45, -.8], [0, -.3]], e), th * .5, 0, 0, th * .4); k.plaque(m, c, S([[-.3, .42], [.3, .42], [0, .1]], e), th * .5, 0, 0, th * .4);
    for (const y of [-.9, .9]) k.plaque(m, c, S(carreDoux(.82, .11, .05, 0, y), e), th, 0, 0, 0, { bord: e * .02 });
  },
  coeur: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S(Array.from({ length: 48 }, (_, i) => { const t = i / 48 * PI * 2; return [16 * Math.sin(t) ** 3 / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 17 + .12]; }), e), th, 0, 0, 0, { bord: e * .04 });
    if (c2 !== c) k.plaque(m, c2, S(rond(.15, 14, -.42, .42, .1), e), th * .3, 0, 0, th * .6);
  },
  etoile: (k, m, c, c2, e, th) => { k.plaque(m, c, etoile(e, e * .42, 5), th, 0, 0, 0, { bord: e * .04 }); if (c2 !== c) k.plaque(m, c2, etoile(e * .45, e * .19, 5), th * .5, 0, 0, th * .6); },
  nuage: (k, m, c, c2, e, th) => {
    for (const [x, y, r] of [[-.48, -.06, .4], [.05, .22, .55], [.52, -.08, .38]]) disque(k, m, c, r * e, th, x * e, y * e, 0, 28);
    k.plaque(m, c, S(carreDoux(.9, .2, .19, .02, -.26), e), th);
    for (const [y, x0, x1] of [[-.7, -.8, .5], [-.96, -.4, .85]]) k.plaque(m, c2, S(carreDoux((x1 - x0) / 2, .075, .07, (x0 + x1) / 2, y), e), th * .7);
  },
  spirale: (k, m, c, c2, e, th) => k.tube(m, c, Array.from({ length: 44 }, (_, i) => { const t = i / 43, a = t * PI * 3.3 + PI / 2, r = .1 + .86 * t; return [Math.cos(a) * r * e, Math.sin(a) * r * e, 0]; }), e * .12, 90, 8),
  lune: (k, m, c, c2, e, th) => k.plaque(m, c, S([...arc(0, 0, 1, 1, 60 * D, 300 * D, 22), ...arc(.45, 0, .867, .867, -86.7 * D, -273.3 * D, 22).slice(1, -1)], e), th, 0, 0, 0, { bord: e * .03 }),
  fleche: (k, m, c, c2, e, th) => k.plaque(m, c, S([[0, 1], [.78, .18], [.3, .18], [.3, -1], [-.3, -1], [-.3, .18], [-.78, .18]], e), th, 0, 0, 0, { bord: e * .03 }),
  chevrons: (k, m, c, c2, e, th) => { for (const [y, cc] of [[.42, c], [-.34, c2]]) k.plaque(m, cc, S([[-.95, -.25], [0, .55], [.95, -.25], [.95, -.7], [0, .1], [-.95, -.7]].map(([x, yy]) => [x, yy + y - .1]), e), th, 0, 0, 0, { bord: e * .03 }); },
  flamme: (k, m, c, c2, e, th) => {
    k.plaque(m, c, S([[0, 1], [.2, .68], [.44, .52], [.4, .8], [.64, .46], [.68, 0], [.52, -.5], [0, -.88], [-.52, -.5], [-.68, -.05], [-.56, .36], [-.4, .2], [-.3, .58]], e), th, 0, 0, 0, { bord: e * .03 });
    k.plaque(m, c2, S([[0, .38], [.26, .02], [.32, -.3], [0, -.62], [-.32, -.3], [-.26, .02]], e), th * .5, 0, 0, th * .5);
  },
  globe: (k, m, c, c2, e, th, c3) => {
    disque(k, m, c, e, th, 0, 0, 0, 36);
    if (c3) for (const [x, y, a, b] of [[-.32, .3, .3, .28], [.36, -.14, .28, .38], [-.16, -.52, .22, .13]]) k.plaque(m, c3, S(rond(a, 18, x, y, b), e), th * .4, 0, 0, th * .45);
    k.plaque(m, c2, S(rond(.46, 36, 0, 0, .98), e), th * .4, 0, 0, th * .7, { trous: [S(rond(.35, 36, 0, 0, .9), e)] }); k.plaque(m, c2, S(rect(-.98, -.055, .98, .055), e), th * .4, 0, 0, th * .7);
    k.tore(m, c2, e, e * .07, 0, 0, th * .3, { n: 36 });
  },
  crane: (k, m, c, c2, e, th) => {
    disque(k, m, c, e * .72, th, 0, e * .2, 0, 32); k.plaque(m, c, S(carreDoux(.42, .3, .14, 0, -.52), e), th);
    for (const s of [-1, 1]) disque(k, m, c2, e * .2, th * .5, s * e * .28, e * .14, th * .5, 18);
    k.plaque(m, c2, S([[0, -.08], [.11, -.3], [-.11, -.3]], e), th * .5, 0, 0, th * .5); for (const x of [-.2, 0, .2]) k.plaque(m, c2, S(rect(x - .035, -.8, x + .035, -.56), e), th * .5, 0, 0, th * .5);
  },
  goutte: (k, m, c, c2, e, th) => {
    const r = .62, cy = -.32, b = Math.acos(r / (1 - cy)); k.plaque(m, c, S([[0, 1], ...arc(0, cy, r, r, PI / 2 + b, PI / 2 - b + 2 * PI, 28).slice(1, -1)], e), th, 0, 0, 0, { bord: e * .03 });
    if (c2 !== c) k.plaque(m, c2, S(rond(.12, 14, -.24, -.18, .2), e), th * .3, 0, 0, th * .55);
  },
  croix: (k, m, c, c2, e, th) => { const a = .3, b = .95; k.plaque(m, c, S([[-a, b], [a, b], [a, a], [b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a]], e), th, 0, 0, 0, { bord: e * .04 }); },
  horloge: (k, m, c, c2, e, th) => {
    disque(k, m, c2, e * .9, th, 0, 0, 0, 36); k.tore(m, c, e * .9, e * .1, 0, 0, th * .4, { n: 36 });
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; disque(k, m, c, e * (i % 3 ? .05 : .09), th * .3, Math.sin(a) * e * .66, Math.cos(a) * e * .66, th * .6, 10); }
    k.plaque(m, c, S([[-.06, -.08], [.06, -.08], [.03, .58], [-.03, .58]], e), th * .3, 0, 0, th * .7, { rz: .5 }); k.plaque(m, c, S([[-.07, -.08], [.07, -.08], [.04, .4], [-.04, .4]], e), th * .3, 0, 0, th * .75, { rz: -2 });
    disque(k, m, c, e * .09, th * .4, 0, 0, th * .8, 12);
  },
  arcane: (k, m, c, c2, e, th) => { k.plaque(m, c, S(rond(1, 44), e), th * .6, 0, 0, 0, { trous: [S(rond(.8, 44), e)] }); k.plaque(m, c2, etoile(e * .74, e * .29, 5), th, 0, 0, 0, { bord: e * .03 }); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + PI / 5 + PI / 2; disque(k, m, c2, e * .07, th * .5, Math.cos(a) * e * .9, Math.sin(a) * e * .9, th * .4, 10); } },
};
export const embleme = (k, E, m, e, th) => { k.pousse(0, 0, 0, 0, 1, 0, E.rz || 0); (EMBLEMES[E.type] || EMBLEMES.etoile)(k, m, E.couleur || '#e0ae48', E.couleur2 || E.couleur || '#f6dc8a', e, th, E.couleur3); k.tire(); };

/* LIQUIDE TOURNÉ : rayon(y) le long de y0..y1, plus sombre au fond, couleur franche aux trois quarts, liquide2 en surface, ménisque clair au centre.
   Rend un maillage prêt (matière qui luit doucement). */
export function liquideTourne(rayonY, y0, y1, { liquide, liquide2 = null, lueur = .2, mercure = false, n = 40, plat = false } = {}) {
  const cL = new THREE.Color(liquide), cB = cL.clone().multiplyScalar(.5), cH = liquide2 ? new THREE.Color(liquide2) : cL.clone().offsetHSL(0, .04, .08), cT = cH.clone().offsetHSL(0, -.04, .1);
  const lp = [[.0005, y0]]; for (let i = 0; i <= 24; i++) { const y = y0 + (y1 - y0) * i / 24; lp.push([Math.max(.003, rayonY(y)), y]); } lp.push([.0005, y1]);
  let g = new THREE.LatheGeometry(lp.map(([r, y]) => new THREE.Vector2(r, y)), n, PI, 2 * PI); if (plat) { g = g.toNonIndexed(); g.deleteAttribute('normal'); g.computeVertexNormals(); }
  const pos = g.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i), t = Math.min(1, Math.max(0, (y - y0) / (y1 - y0 || 1))); if (y > y1 - 1e-4 && Math.hypot(pos.getX(i), pos.getZ(i)) < .002) c.copy(cT); else if (t < .72) c.copy(cB).lerp(cL, t / .72); else c.copy(cL).lerp(cH, ((t - .72) / .28) ** 1.4); col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, matLiquide(lueur, mercure)); m.receiveShadow = true; m.name = 'liquide'; return m;
}

export function fiole(P = {}) {
  const ra = RAR[P.rarete] || RAR.commun;
  const o = { forme: 'ronde', verre: '#e6f2ff', opacite: .22, liquide: '#c41c3a', liquide2: null, niveau: .74, mercure: false, bulles: 5, bouchon: null, etiquette: undefined, embleme: null,
    ceinture: null, ailerons: undefined, cadre: false, fond: null, trainee: null, etincelle: '#ffe08a', corps: null, hote: null, reflets: true, graine: 7, ...ra, ...P };
  const F = FORMES[o.forme] || FORMES.ronde, n = F.n || 48, plat = !!F.plat, rot = plat ? PI / n : 0, sz = F.sz || 1, fa = plat ? Math.cos(PI / n) : 1, pas = 2 * PI / n;
  const corps = F.pc ? [...F.p, ...F.pc] : F.p, R = rayon(corps), haut = corps.at(-1)[1], rn = corps.at(-1)[0], W = Math.max(...F.p.map(q => q[0]));
  const M = o.metalNom, mc = o.metal, cl = o.clair, k = new Kit(o.graine); k.varie = .02;
  const rEff = (a, r) => plat ? r * fa / Math.cos(((a + pas / 2) % pas + pas) % pas - pas / 2) : r;   // rayon d'un flacon à facettes dans la direction a
  const surf = (a, y, dr = 0) => { const q = rEff(a, R(y)) + dr; return [Math.sin(a) * q, y, Math.cos(a) * q * sz]; };   // point du verre (a = 0 : face)
  const tourne = (p, nn = n, pl = plat, phi0 = PI, phiL = 2 * PI) => { let g = new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(Math.max(r, .0005), y)), nn, phi0, phiL); if (pl) { g = g.toNonIndexed(); g.deleteAttribute('normal'); g.computeVertexNormals(); } return g; };
  const T = { ry: rot, sz }, extra = [];
  const surCol = y => F.pc && y >= F.pc[0][1];
  const cerceau = (m, c, y, dr, r) => { const c2 = surCol(y), lp = Array.from({ length: 13 }, (_, i) => { const a = -PI / 2 + i / 12 * PI * 2; return [R(y) + dr + Math.cos(a) * r, y + Math.sin(a) * r]; }); k.add(m, tourne(lp, c2 ? 40 : n, c2 ? false : plat), c, c2 ? {} : T); };
  /* bande de métal qui épouse le profil entre ya et yb, décollée de dr */
  const bandeau = (m, c, ya, yb, dr = .004, bord = .004) => {
    const lp = [[R(ya) + dr - bord, ya - .001], [R(ya) + dr, ya + .002]]; for (let i = 1; i < 8; i++) { const y = ya + (yb - ya) * i / 8; lp.push([R(y) + dr + .002, y]); } lp.push([R(yb) + dr, yb - .002], [R(yb) + dr - bord, yb + .001]);
    const c2 = surCol(ya); k.add(m, tourne(lp, c2 ? 40 : n, c2 ? false : plat), c, c2 ? {} : T);
  };

  // --- le flacon : verre (ou métal), lèvre roulée ---
  const mCorps = o.corps ? o.corps.matiere || 'or' : 'verre', cCorps = o.corps ? o.corps.couleur || mc : o.verre;
  k.add(mCorps, tourne(F.p), cCorps, T); if (F.pc) k.add(mCorps, tourne(F.pc, 40, false), cCorps);
  if (F.bec) corne(k, mCorps, cCorps, F.bec, .046, .017, 28, 14);
  if (!o.corps) { const cf = o.fond || teinteFond(o.verre); k.add('fondVerre', tourne(F.p), cf, T); if (F.pc) k.add('fondVerre', tourne(F.pc, 40, false), cf); if (F.bec) corne(k, 'fondVerre', cf, F.bec, .046, .017, 28, 14); }
  const bt = (typeof o.bouchon === 'string' ? o.bouchon : o.bouchon?.type) || F.bouchon, B = typeof o.bouchon === 'object' && o.bouchon ? o.bouchon : {};
  if (!['scelle', 'aucun'].includes(bt) && !F.bec) k.tore(o.corps ? mCorps : 'verreFort', o.corps ? o.corps.clair || cl : o.verre, rn + .005, .0095, 0, haut - .006, 0, { rx: PI / 2, n: 40 });

  // --- le liquide : dégradé du fond (sombre) vers la surface (claire), ménisque encore plus clair au centre ---
  const ep = .011 / fa, y0 = F.fond, y1 = F.fond + (F.epaule - F.fond) * Math.min(1, o.niveau);
  const cH = o.liquide2 ? new THREE.Color(o.liquide2) : new THREE.Color(o.liquide).offsetHSL(0, .04, .08);
  if (!o.corps && o.niveau > 0) {
    const m = liquideTourne(y => R(y) - ep, y0, y1, { liquide: o.liquide, liquide2: o.liquide2, lueur: o.lueur, mercure: o.mercure, n, plat }); m.rotation.y = rot; m.scale.z = sz; extra.push(m);
    const cb = '#' + cH.clone().lerp(new THREE.Color('#ffffff'), .35).getHexString();
    for (let i = 0; i < o.bulles; i++) { const y = y0 + .03 + (y1 - y0 - .06) * k.r(), a = k.r(-.8, .8), b = k.r(.005, .011); k.boule('lisse', cb, b, ...surf(a, y, -ep - b * .2), { n: 10 }); }
  }

  // --- reflets : deux traits de lumière sur le verre, côté lampe ---
  if (o.reflets && !o.corps) {
    k.eclat = 1.5;
    const trait = (a, ya, yb, w) => { const P = Array.from({ length: 13 }, (_, i) => surf(a, ya + (yb - ya) * i / 12, .003)); k.tube('lumineux', '#ffffff', P, w, 28, 6); k.boule('lumineux', '#ffffff', w, ...P[0], { n: 8 }); k.boule('lumineux', '#ffffff', w, ...P[12], { n: 8 }); };
    const yh = Math.min(F.epaule, F.cb ?? F.epaule) - .03;
    trait(-.66, F.fond + .05, yh, .0075); trait(-.44, F.fond + .09, F.fond + .09 + (yh - F.fond) * .32, .005);
    if (F.pc || F.cb) { const yc = F.cb ?? haut - .1; trait(-.7, yc + .015, haut - .03, .0045); }
    k.eclat = 2.5;
  }

  // --- étiquette de papier (et son liseré) ---
  const E = o.embleme, surE = E ? E.sur || (F.lab && (P.rarete || 'commun') === 'commun' ? 'etiquette' : 'medaille') : null;
  const lab = o.etiquette === undefined ? (surE === 'etiquette' && F.lab ? {} : null) : o.etiquette;
  if (lab && F.lab && !o.corps) {
    const ya = lab.ya ?? F.lab[0], yb = lab.yb ?? F.lab[1], larg = lab.larg ?? F.larg ?? 1.4, papier = lab.couleur || '#efe0bc', bord = lab.bord || '#8a5a2e';
    if (plat) { const ym = (ya + yb) / 2, w = R(ym) * Math.sin(PI / n) * (lab.l ?? .7); k.plaque('papier', bord, carreDoux(w + .008, (yb - ya) / 2 + .008, .016), .004, 0, ym, R(ym) * fa + .002); k.plaque('papier', papier, carreDoux(w, (yb - ya) / 2, .012), .004, 0, ym, R(ym) * fa + .005); }
    else {
      const bande = (c, a, b, dr, l) => { const lp = []; for (let i = 0; i <= 12; i++) { const y = a + (b - a) * i / 12; lp.push([R(y) + dr, y]); } k.add('papier', tourne(lp, 30, false, -l / 2, l), c, { sz }); };
      bande(bord, ya - .008, yb + .008, .003, larg + .1); bande(papier, ya, yb, .006, larg);
    }
  }

  // --- emblème : sur l'étiquette, sur une médaille ou à même le verre ---
  if (E) {
    const ye = E.y ?? F.ye, zf = y => R(y) * fa * sz, rx = Math.atan((zf(ye + .006) - zf(ye - .006)) / .012), e = E.e ?? (surE === 'medaille' ? .045 : .052);
    if (E.lien) bandeau(M, mc, ye - .009, ye + .009, .003);
    if (surE === 'medaille') {
      const r = e * 1.45, fond = E.fond === undefined ? '#1c2b5e' : E.fond;
      k.pousse(0, ye, zf(ye) - .004, 0, 1, rx);
      disque(k, M, mc, r, .016, 0, 0, 0, 40); k.tore(M, cl, r, .008, 0, 0, .006, { n: 40 }); if (fond) disque(k, 'email', fond, r * .84, .006, 0, 0, .008, 40);
      const gem = o.gemme && (E.gemmes ?? (P.rarete === 'legendaire' ? 3 : 1));
      if (gem) for (const a of [[PI], [PI, PI / 2, -PI / 2], [PI, PI / 2, -PI / 2, 0]][gem > 3 ? 2 : gem > 1 ? 1 : 0]) { const x = Math.sin(a) * r, y = Math.cos(a) * r; k.tore(M, cl, .014, .0045, x, y, .012, { n: 16 }); k.boule('gemme', o.gemme, .012, x, y, .014, { n: 7, sz: .6 }); }
      k.pousse(0, 0, .014 + e * .08); embleme(k, E, E.mat || (fond ? M : 'email'), e, e * .16); k.tire(); k.tire();
    } else {
      const surPapier = surE === 'etiquette' && lab; k.pousse(0, ye, zf(ye) + (surPapier ? .006 : 0) + e * .07, 0, 1, rx); embleme(k, E, E.mat || (surPapier ? 'email' : M), e, e * .14); k.tire();
    }
  }

  // --- ornements ---
  if (o.ficelle && F.cb != null) {   // ficelle nouée au col, deux brins qui pendent
    const y = F.cb + .016, q = R(y) + .006, f = o.ficelle; k.tore('tissu', f, q, .0062, 0, y, 0, { rx: PI / 2, n: 36 }); k.tore('tissu', f, q, .0062, 0, y + .013, 0, { rx: PI / 2, n: 36 });
    const a = .55, x = Math.sin(a) * (q + .006), z = Math.cos(a) * (q + .006); k.boule('tissu', f, .012, x, y + .006, z, { n: 10 });
    k.tube('tissu', f, [[x, y + .004, z], [x + .012, y - .03, z + .006], [x + .006, y - .07, z + .012]], .0055, 12, 6); k.tube('tissu', f, [[x, y + .004, z], [x + .03, y - .02, z], [x + .04, y - .055, z + .002]], .0055, 12, 6);
  }
  if (o.col && F.cb != null) {   // col de métal, gemmes au légendaire
    const ya = F.cb, yb = Math.min(F.cb + .045, haut - .02); bandeau(M, mc, ya, yb, .005); cerceau(M, cl, yb, .007, .0055); cerceau(M, cl, ya, .007, .0055);
    if (o.gemme && P.rarete === 'legendaire') for (const a of [0, -.9, .9]) { const y = (ya + yb) / 2, q = R(y) + .011; k.boule('gemme', o.gemme, .011, Math.sin(a) * q, y, Math.cos(a) * q, { n: 7 }); }
  }
  if (o.pied) {
    if (F.rond) {   // coupelle de métal qui tient le fond bombé
      const yh = Math.min(.04, F.fond + .02), rb = Math.max(R(yh) + .004, .05), lp = [[.0005, -.022], [rb * 1.08, -.022], [rb * 1.12, -.014], [rb * 1.05, -.008], [R(yh * .5) + .004, yh * .5], [R(yh) + .004, yh]];
      k.add(M, tourne(lp, F.n ? n : 40, plat), mc, T); cerceau(M, cl, yh, .005, .005);
    } else if (o.forme === 'calice') { k.tore(M, mc, .137, .009, 0, .008, 0, { rx: PI / 2, n: 48 }); k.tore(M, cl, .024, .006, 0, .05, 0, { rx: PI / 2, n: 20 }); }
    else cerceau(M, mc, .014, .004, .007);
  }
  if (o.monture && !o.corps) {   // côtes de filigrane le long du verre, perles, bague en bas
    const nb = o.monture, ya = F.rond ? .035 : o.forme === 'calice' ? F.fond - .01 : .02, yb = (F.cb ?? F.epaule) - .004;
    for (let i = 0; i < nb; i++) {
      const a = plat ? pas / 2 + i * PI * 2 / nb : (i + .5) / nb * PI * 2, Pt = Array.from({ length: 17 }, (_, j) => surf(a, ya + (yb - ya) * j / 16, .006));
      k.tube(M, mc, Pt, .0062, 48, 6); for (const j of [4, 8, 12]) k.boule(M, cl, .0095, ...Pt[j], { n: 8 });
    }
    if (!F.rond) bandeau(M, mc, .001, .022, .006);
  }
  if (o.ceinture) {   // ceinture de cuir sur la tranche (gourde, flasque), anneaux d'accroche
    const yc = F.p.reduce((a, q) => q[0] > a[0] ? q : a)[1], Rc = W + .006;
    k.tore('cuir', o.ceinture, Rc, .02, 0, yc, 0, { arc: 300 * D, rz: 120 * D, n: 60 }); for (const s of [-1, 1]) k.tore(M, mc, .022, .006, s * Math.sin(55 * D) * (Rc + .02), yc + Math.cos(55 * D) * (Rc + .02), 0, { rx: PI / 2, n: 16 });
  }
  if (o.ailerons ?? F.ailerons) for (const a of [60, 180, 300]) {   // ailerons de fusée
    k.pousse(0, 0, 0, a * D - PI / 2, 1);
    k.plaque(M, mc, [[.096, .23], [.1, .02], [.1, -.035], [.2, -.05], [.218, -.03], [.19, .05], [.13, .14]], .016, 0, 0, 0, { bord: .004 });
    k.boule(M, cl, .009, .16, .0, .012, { n: 8 }); k.boule(M, cl, .009, .16, .0, -.012, { n: 8 }); k.tire();
  }
  if (o.cadre) {   // cadre en relief sur la face (flacon de métal)
    const yb = (F.cb ?? F.epaule) - .07, ya2 = .055, ins = .034, zz = (x, y) => Math.sqrt(Math.max(0, R(y) ** 2 - x * x)) * sz + .003, Pc = [];
    for (let i = 0; i <= 8; i++) { const y = ya2 + (yb - ya2) * i / 8, x = R(y) - ins; Pc.push([x, y, zz(x, y)]); }
    for (let i = 1; i < 8; i++) { const x = (R(yb) - ins) * (1 - 2 * i / 8); Pc.push([x, yb + .012 * Math.sin(PI * i / 8), zz(x, yb)]); }
    for (let i = 8; i >= 0; i--) { const y = ya2 + (yb - ya2) * i / 8, x = -(R(y) - ins); Pc.push([x, y, zz(x, y)]); }
    for (let i = 1; i < 8; i++) { const x = -(R(ya2) - ins) * (1 - 2 * i / 8); Pc.push([x, ya2 - .01 * Math.sin(PI * i / 8), zz(x, ya2)]); }
    k.tube(M, o.corps?.clair || cl, Pc, .0075, 120, 8, true);
    if (o.gemme) for (const [x, y] of [[R(yb) - ins, yb], [-(R(yb) - ins), yb], [R(ya2) - ins, ya2], [-(R(ya2) - ins), ya2]]) { k.tore(M, cl, .016, .005, x, y, zz(x, y) + .004, { n: 16 }); k.boule('gemme', o.gemme, .013, x, y, zz(x, y) + .006, { n: 7, sz: .6 }); }
  }
  if (o.corps) { bandeau(mCorps, o.corps.clair || cl, .001, .02, .003); if (F.cb != null) bandeau(mCorps, o.corps.clair || cl, F.cb - .02, F.cb + .005, .003); }

  // --- bouchon ---
  const bc = B.couleur, b2 = B.couleur2;
  switch (bt) {
    case 'liege': k.tour('bois', bc || '#b0804c', [[.0005, haut - .035], [rn * .86, haut - .035], [rn * .9, haut], [rn * 1.08, haut + .052], [rn * 1.03, haut + .062], [.0005, haut + .064]], 28); break;
    case 'cire': {
      const cw = bc || '#9a1420'; k.tour('bois', '#b0804c', [[.0005, haut - .03], [rn * .86, haut - .03], [rn * 1.02, haut + .03], [.0005, haut + .032]], 24);
      k.tour('lisse', cw, [[rn * 1.06, haut - .034], [rn * 1.2, haut - .028], [rn * 1.24, haut + .008], [rn * 1.22, haut + .04], [rn * 1.05, haut + .052], [.0005, haut + .056]], 28);
      for (const [a, l] of [[-.5, .03], [.35, .045], [1.1, .024]]) { const q = R(haut - .03) + .006; k.boule('lisse', cw, .0095, Math.sin(a) * q, haut - .026 - l / 2, Math.cos(a) * q, { sy: l / .019 + .8, n: 12 }); k.boule('lisse', cw, .0105, Math.sin(a) * q, haut - .03 - l, Math.cos(a) * q, { n: 10 }); }
      k.cyl('lisse', b2 || cw, rn * .72, rn * .76, .01, 24, 0, haut + .05, 0); k.plaque('lisse', b2 || cw, etoile(rn * .5, rn * .2, 6), .006, 0, haut + .061, 0, { rx: -PI / 2 }); break;
    }
    case 'metal': {
      const m = B.mat || M, c = bc || mc, r = rn * 1.28; k.cyl(m, c, r, r, .066, 36, 0, haut - .034, 0);
      for (let i = 0; i < 20; i++) { const a = i / 20 * PI * 2; k.boite(m, c, .006, .056, .006, Math.sin(a) * r, haut - .029, Math.cos(a) * r, a); }
      k.cyl(m, b2 || cl, r * .9, r * .98, .012, 36, 0, haut + .032, 0); k.tore(m, b2 || cl, r * .96, .005, 0, haut + .034, 0, { rx: PI / 2, n: 36 }); break;
    }
    case 'couvercle': {
      const m = B.mat || M, c = bc || mc, r = rn * 1.1; k.cyl(m, c, r, r, .05, 48, 0, haut - .024, 0); k.tore(m, b2 || cl, r, .007, 0, haut - .022, 0, { rx: PI / 2, n: 48 }); k.tore(m, b2 || cl, r, .007, 0, haut + .024, 0, { rx: PI / 2, n: 48 });
      k.tour(m, c, [[r * .98, haut + .026], [r * .7, haut + .045], [.0005, haut + .05]], 48);
      if (B.gemme) { k.cyl(m, b2 || cl, .03, .04, .022, 20, 0, haut + .044, 0); k.boule('gemme', B.gemme, .028, 0, haut + .078, 0, { n: 8, sy: 1.1 }); } else k.boule(m, b2 || cl, .022, 0, haut + .058, 0, { n: 16, sy: .8 });
      break;
    }
    case 'cristal': { const c = bc || '#' + cH.clone().lerp(new THREE.Color('#ffffff'), .5).getHexString(); k.cyl('verreFort', o.verre, rn * .86, rn * .9, .05, 16, 0, haut - .042, 0); k.cyl('gemme', c, rn * .75, rn * .95, .018, 12, 0, haut + .002, 0); k.boule('gemme', c, rn * 1.55, 0, haut + .016 + rn * 1.5, 0, { n: 9, sy: 1.12 }); break; }
    case 'gemme': {
      const c = bc || o.gemme || '#c4162c'; k.cyl(M, mc, rn * 1.24, rn * 1.18, .034, 28, 0, haut - .014, 0); k.tore(M, cl, rn * 1.22, .0055, 0, haut + .02, 0, { rx: PI / 2, n: 28 });
      k.tour('gemme', c, [[.0005, haut + .018], [rn * .95, haut + .032], [rn * 1.35, haut + .068], [rn * 1.18, haut + .1], [rn * .6, haut + .132], [.0005, haut + .152]], 8);
      for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + PI / 4; k.tube(M, cl, [[Math.sin(a) * rn * 1.2, haut + .02, Math.cos(a) * rn * 1.2], [Math.sin(a) * rn * 1.42, haut + .06, Math.cos(a) * rn * 1.42], [Math.sin(a) * rn * 1.22, haut + .085, Math.cos(a) * rn * 1.22]], .0045, 8, 6); }
      break;
    }
    case 'pipette': { const c = bc || '#2a1416'; k.cyl(M, mc, rn * 1.25, rn * 1.25, .03, 28, 0, haut - .015, 0); k.cyl('lisse', c, rn * 1.0, rn * 1.1, .03, 24, 0, haut + .012, 0); k.boule('lisse', c, rn * 1.25, 0, haut + .04 + rn * 1.6, 0, { sy: 1.7, n: 22 }); break; }
    case 'scelle': k.boule('verreFort', o.verre, .014, 0, haut, 0, { n: 12 }); break;
    default: break;
  }

  // --- habitant ---
  const H = o.hote;
  if (H?.type === 'fee') {   // petite fée lumineuse : robe en clochette, tête, chignon d'or, ailes irisées cernées de lumière, halo, poussière d'étoiles
    const yc = H.y ?? (F.fond + F.epaule) / 2, s = H.taille ?? 1, aile = (c, a, b, x, y, rz, ry) => { k.pousse(x, y, -.014, ry, 1, 0, rz); k.plaque('aileFee', c, rond(a, 30, a * .9, 0, b), .003, 0, 0, 0); k.tube('lumineux', '#ffd8f4', rond(a, 30, a * .9, 0, b).map(([u, v]) => [u, v, .002]), .0018, 60, 5, true); k.tire(); };
    k.pousse(0, yc, .02, -.3, s, 0, .18);
    k.boule('halo', H.halo || '#ffb040', .13, 0, .01, -.01, { n: 28 });
    for (const sg of [-1, 1]) { aile(H.aile || '#ff3ac8', .052, .03, sg * .012, .03, sg > 0 ? .5 : PI - .5, sg * .35); aile(H.aile2 || '#1aa8ff', .036, .021, sg * .01, -.006, sg > 0 ? -.45 : PI + .45, sg * .35); }
    k.eclat = .95;
    k.tour('lumineux', H.robe || '#ff2a9a', [[.0005, -.05], [.03, -.048], [.026, -.03], [.016, -.005], [.012, .012], [.0005, .016]], 16);
    k.boule('lumineux', H.peau || '#ffc49a', .02, 0, .034, .002, { n: 16 }); k.boule('lumineux', H.cheveux || '#ff9e00', .021, 0, .04, -.006, { n: 14, sy: .95 }); k.boule('lumineux', H.cheveux || '#ff9e00', .011, 0, .062, -.008, { n: 10 });
    for (const sg of [-1, 1]) k.tube('lumineux', H.peau || '#ffc49a', [[sg * .01, .008, 0], [sg * .026, .0, .006], [sg * .036, .014, .01]], .0045, 8, 5);
    k.boule('lumineux', '#fff6c0', .007, .04, .018, .012, { n: 8 }); k.eclat = 2.5;   // la petite étoile au bout de la baguette
    k.plaque('lumineux', '#ffe890', etoile(.016, .004, 4), .003, .042, .02, .014);
    k.tire();
    for (let i = 0; i < (H.poussiere ?? 10); i++) { const t = i / 9, a = t * PI * 2.4 - .6, q = W * .62 * (.45 + .55 * t); k.plaque('lumineux', i % 3 ? '#ffe08a' : '#ffb8ec', etoile(.016 - t * .006, .0035, 4), .003, Math.sin(a) * q, F.fond + .025 + t * (F.epaule - F.fond) * .42, Math.cos(a) * q * sz + .01); }
  }
  if (H?.type === 'sangsue') {   // sangsue accrochée au verre : corps lisse et luisant qui ondule en travers de la face, raie dorsale, ventouses aux deux bouts
    const yA = H.y ?? (F.fond + F.epaule) * .5, nb = 48, c1 = H.couleur || '#2a2414', a0 = H.a0 ?? -.8, a1 = H.a1 ?? .8;
    const lieu = (t, d) => { const y = yA - .12 + t * .24 + .028 * Math.sin(t * PI * 2.2), a = a0 + t * (a1 - a0), q = rEff(a, R(y)) + d; return [Math.sin(a) * q, y, Math.cos(a) * q * sz]; };
    const larg = t => .011 + .018 * Math.sin(PI * Math.min(1, .1 + t * .92)) ** .6, raie = [];
    for (let i = 0; i < nb; i++) { const t = i / (nb - 1), w = larg(t); k.boule('email', c1, w, ...lieu(t, w * .55), { n: 16 }); if (i > 2 && i < nb - 3 && i % 3 === 0) raie.push(lieu(t, w * 1.42)); }
    k.tube('email', H.raie || '#7a5420', raie, .0045, 60, 6);
    k.boule('email', H.couleur2 || '#3a3220', .02, ...lieu(0, .008), { n: 14, sz: .5 }); k.boule('email', H.bouche || '#5a1a18', .007, ...lieu(1, .016), { n: 10 });
  }
  // --- traînée de lumière sous le flacon (il file à toute allure) ---
  if (o.trainee) {
    const c = o.trainee, r0 = Math.min(.07, F.p[1][0] * .8); k.eclat = 1.6;
    k.cyl('lumineux', c, r0, .004, .2, 24, 0, -.205, 0); k.cyl('lumineux', '#ffffff', r0 * .5, .002, .13, 16, 0, -.135, 0);
    for (const s2 of [-1, 1]) k.cyl('lumineux', c, r0 * .35, .002, .12, 12, s2 * r0 * 1.15, -.13, .01);
    k.eclat = 2.5;
  }
  // --- étincelles autour du flacon ---
  if (o.etincelles) {
    k.eclat = 2; const spots = [[W + .07, haut * .84, .044], [-(W + .05), haut * .6, .034], [W + .1, haut * .46, .028], [-(W + .02), haut * .92, .026], [W * .5 + .07, haut + .1, .03], [-(W + .08), haut * .3, .022], [W + .04, haut * .2, .02]];
    for (let i = 0; i < o.etincelles; i++) { const [x, y, s] = spots[i % spots.length]; k.plaque('lumineux', o.etincelle, etoile(s, s * .22, 4), .004, x, y, .06); if (i < 3) k.boule('lumineux', o.etincelle, s * .22, x * .9 + (i % 2 ? .03 : -.03), y - s * 1.6, .06, { n: 8 }); }
    k.eclat = 2.5;
  }

  const g = monter(k);
  for (const m of g.children) {
    if (m.name === 'verre') { m.material = matVerre(o.opacite); m.castShadow = false; }
    else if (m.name === 'verreFort') { m.material = matVerre(Math.min(.75, o.opacite * 2.2)); m.castShadow = false; }
    else if (m.name === 'fondVerre') { m.material = matFond(); m.castShadow = false; }
    else if (m.name === 'aileFee') { m.material = matAile(); m.castShadow = false; }
    else if (m.name === 'halo') { m.material = matHalo(); m.castShadow = m.receiveShadow = false; }
  }
  for (const m of extra) g.add(m);
  return g;
}
