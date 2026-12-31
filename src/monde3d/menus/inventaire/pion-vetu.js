/* LES PIÈCES PORTÉES PAR LE PION DU PLATEAU : celles du bivouac (vetements.js, bottes.js), ramenées du grand corps sur le pion par le chemin inverse de la greffe (greffe.js : carte).
   vetir(pion, id, couleur, équipement, encore) : coiffe, armure, bottes et accessoire du catalogue 3D ; une pièce sans modèle 3D ne se voit pas sur le pion.
   Le corps du pion se retouche comme au bivouac : torse caché sous l'armure, bras sous les manches, cheveux tassés sous le chapeau, cuisses sous la jupe, jambes dans les bottes.
   Chaque retouche est faite dans le grand corps puis rapportée sur le pion ; un triangle caché s'écrase en un point. Qui vole (drone) ne porte ni armure ni bottes : au bivouac, elles tiennent sous lui.
   encore() : faux si un autre habillage a été demandé entre-temps (les pièces se préparent en plusieurs fois, le plateau tourne pendant ce temps). */
import { THREE } from '../../socle/index.js';
import { greffer } from './greffe.js';
import { C, SG, EG, PG, SD, ED, PD, NOMS } from './heros.js';
import { piece3d, enGrand, accessoire, retourner, BORDS } from './vetements.js';
import { paire, gaine } from './bottes.js';

const V = (...a) => new THREE.Vector3(...a), cleDe = c => typeof c === 'string' ? c : c?.key ?? null, souffle = () => new Promise(r => { setTimeout(r); });
const OMBRE_NON = ['lumineux', 'spectre', 'verre'], SPHERE = new THREE.Sphere(V(0, .6, 0), 1.3);
const garde = n => !/^(bras|main)|^e\d$|^q\d/.test(n); // ce qui fait le bord du corps : ni les bras, ni l'écharpe, ni la queue

/* --- le pion, une fois : sa carte vers le grand corps (sans le refabriquer), chaque point dans le grand corps, chaque triangle classé --- */
const TRANCHE = 12000, PAS = 1500; // points traités avant de rendre la main au plateau (PAS : jambes rentrées dans les bottes, plus coûteuses)
const cartes = new Map(), etats = new WeakMap();
function preparer(p, id, couleur) {
  let e = etats.get(p); if (!e) etats.set(p, e = (async () => {
    const cle = `${id}|${couleur}`; let g = cartes.get(cle); if (!g) cartes.set(cle, g = greffer(id, couleur, { C, SG, EG, PG, SD, ED, PD }, { groupe: p.groupe, os: p.os }));
    const K = g.carte, maillages = p.groupe.children.filter(o => o.isSkinnedMesh), v = V(), c = V(), corps = []; let fait = 0;
    for (const o of maillages) {
      const G = o.geometry, P = G.attributes.position, I = G.attributes.skinIndex, W = G.attributes.skinWeight, Kc = G.attributes.color, N = P.count;
      const X0 = new Float32Array(N * 3), dom = new Array(N), cat = new Uint8Array(N / 3), bord = new Uint8Array(N), tete = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const na = K.noms[I.getX(i)], nb = K.noms[I.getY(i)], t = W.getY(i), x = P.getX(i), y = P.getY(i), z = P.getZ(i), d = t > .5 ? nb : na;
        K.versGrand(na, nb, t, x, y, z, v, c); X0[i * 3] = v.x; X0[i * 3 + 1] = v.y; X0[i * 3 + 2] = v.z;
        dom[i] = K.INV[K.ancetre(d)]; bord[i] = garde(d) ? 1 : 0; tete[i] = K.W[na] && K.GRAND[na] === 'tete' ? 1 : 0;
        if (i % 3 === 0) cat[i / 3] = K.CAT.indexOf(K.classer(o.name, Kc, i, na, nb, t, x, y, z, v));
        if (++fait % TRANCHE === 0) await souffle();
      }
      corps.push({ o, p0: P, X0, dom, cat, bord, tete, cache: null });
    }
    return { p, id, g, K, S: maillages[0].skeleton, vol: !!g.reglages.vol, corps, pieces: [], bijou: null };
  })()); e.catch(() => etats.delete(p)); // un échec se retente au prochain habillage
  return e;
}
const rangDe = (e, n) => { const i = e.K.noms.indexOf(n); return i < 0 ? e.K.noms.indexOf('torse') : i; };

/* --- une pièce au repos du grand corps → sur le pion : chaque point suit ses os (moyenne de leurs chemins inverses), sa normale suit la déformation --- */
async function ramener(e, L) {
  const { K } = e, H = NOMS.map(n => { const r = K.versPion(n); return { f: r.f, os: rangDe(e, r.os), garde: garde(r.os) }; }), t = V(), q = V(), c0 = V(), c1 = V(), c2 = V(), n = V(), h = .002, fs = [], ws = [], R = [];
  let k = 0, fait = 0;
  const F = (x, y, z, o) => { if (k === 1) return fs[0].f(x, y, z, o); o.set(0, 0, 0); for (let j = 0; j < k; j++) o.addScaledVector(fs[j].f(x, y, z, t), ws[j]); return o; };
  for (const { geo, mat, nom, rigide } of L) {
    const P = geo.attributes.position, N = geo.attributes.normal, I = geo.attributes.skinIndex, W = geo.attributes.skinWeight, cnt = P.count, fixe = rigide && H[NOMS.indexOf(rigide)];
    const pos = new Float32Array(cnt * 3), nor = N ? new Float32Array(cnt * 3) : null, si = new Uint16Array(cnt * 4), sw = new Float32Array(cnt * 4), bord = new Uint8Array(cnt);
    for (let i = 0; i < cnt; i++) {
      k = 0; if (fixe) { fs[0] = fixe; ws[0] = 1; k = 1; } else for (let j = 0; j < 4; j++) { const w = W.getComponent(i, j); if (w > 1e-4) { fs[k] = H[I.getComponent(i, j)]; ws[k++] = w; } }
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i); F(x, y, z, q); pos[i * 3] = q.x; pos[i * 3 + 1] = q.y; pos[i * 3 + 2] = q.z;
      if (N) { let u = true; for (let j = 0; j < k; j++) u &&= !!fs[j].f.uniforme && fs[j].f === fs[0].f; // un déplacement uniforme garde les normales
        if (u) { nor[i * 3] = N.getX(i); nor[i * 3 + 1] = N.getY(i); nor[i * 3 + 2] = N.getZ(i); }
        else { F(x + h, y, z, c0).sub(q); F(x, y + h, z, c1).sub(q); F(x, y, z + h, c2).sub(q); const nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i);
          n.crossVectors(c1, c2).multiplyScalar(nx).add(t.crossVectors(c2, c0).multiplyScalar(ny)).add(t.crossVectors(c0, c1).multiplyScalar(nz)).normalize(); nor[i * 3] = n.x; nor[i * 3 + 1] = n.y; nor[i * 3 + 2] = n.z; } }
      let m = 0, s = 0, b = 0; for (let j = 0; j < k; j++) { const o = fs[j].os; let r = 0; while (r < m && si[i * 4 + r] !== o) r++; if (r === m) { if (m === 4) continue; si[i * 4 + r] = o; sw[i * 4 + r] = 0; m++; } sw[i * 4 + r] += ws[j]; s += ws[j]; if (ws[j] > ws[b]) b = j; }
      for (let r = 0; r < m; r++) sw[i * 4 + r] /= s || 1; bord[i] = k && fs[b].garde ? 1 : 0;
      if (++fait % TRANCHE === 0) await souffle();
    }
    const g = geo.clone(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.boundingSphere = SPHERE.clone(); g.userData.bord = bord;
    R.push({ geo: g, mat, nom });
  }
  return R;
}
/* les bottes du catalogue, posées au repos du grand corps sur chaque tibia */
function aPlat(k) {
  const m = paire(k), L = [];
  for (const c of ['G', 'D']) { const { g, M } = m[c]; g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const T = M.clone().multiply(o.matrixWorld), geo = o.geometry.clone().applyMatrix4(T); if (T.determinant() < 0) retourner(geo); L.push({ geo, mat: o.material, nom: o.name, rigide: 'tibia' + c }); }); }
  return L;
}
const portees = new Map();
function piece(e, place, k) { // une fois par personnage et par pièce (promesse partagée par ses pions)
  const cle = `${e.id}|${place}|${k}`; let L = portees.get(cle); if (L) return L;
  const { g } = e, brut = place === 'boots' ? aPlat(k) : enGrand(place, k, { coiffe: g.coiffe, coiffeY: g.coiffeY, oeil: g.oeil });
  L = ramener(e, brut).then(R => { if (place === 'boots') for (const q of brut) q.geo.dispose(); return R; }); portees.set(cle, L); L.catch(() => portees.delete(cle)); return L;
}

/* --- le corps du pion, retouché comme au bivouac (greffe.js : porter) : tout se calcule d'abord, par tranches ; poser() remplace ensuite chaque maillage d'un coup --- */
async function retoucher(e, tenue, coiffe, pieds) {
  const { K } = e, n = k => K.CAT.indexOf(k), cache = new Set(), longues = !!tenue?.manches && tenue.manches !== 'courtes', R = [];
  if (tenue) { cache.add(n('torse')); cache.add(n('ceinture')); } if (tenue?.manches) cache.add(n('bras')); if (longues) cache.add(n('manche')); if (coiffe) cache.add(n('nu')); if (coiffe?.cache || coiffe?.serre) cache.add(n('natte'));
  const ferme = !coiffe || coiffe.libre ? null : !!(coiffe.cache || coiffe.serre), tetes = [n('tete'), n('natte')], jambes = n('jambes'), mains = n('mains'), v = V(), a = V(), b = V();
  for (const c of e.corps) {
    const N = c.p0.count, X = c.X0.slice(), fait = new Uint8Array(N), de = i => c.cat[(i / 3) | 0];
    if (ferme !== null && c.o.name !== 'cristal') for (let i = 0; i < N; i++) if (c.tete[i] && tetes.includes(de(i)) && K.tasser(v.fromArray(X, i * 3), ferme)) { v.toArray(X, i * 3); fait[i] = 1; }
    if (tenue || pieds) {
      const J = []; for (let i = 0; i < N; i++) if (de(i) === jambes) J.push(i);
      for (let j0 = 0; j0 < J.length; j0 += PAS) { // les jambes, par paquets : rentrées sous la jupe, puis dans les bottes
        const T = J.slice(j0, j0 + PAS); let B = new THREE.BufferAttribute(new Float32Array(T.length * 3), 3); T.forEach((i, j) => B.setXYZ(j, X[i * 3], X[i * 3 + 1], X[i * 3 + 2]));
        if (tenue) { const long = tenue.long ?? tenue.manches; for (let j = 0; j < B.count; j++) if (K.amincir(v.fromBufferAttribute(B, j), long)) B.setXYZ(j, v.x, v.y, v.z); }
        if (tenue?.rentrer) B = tenue.rentrer(B); if (pieds) B = pieds(B);
        T.forEach((i, j) => { X[i * 3] = B.getX(j); X[i * 3 + 1] = B.getY(j); X[i * 3 + 2] = B.getZ(j); fait[i] = 1; }); await souffle();
      }
    }
    if (longues) for (let i = 0; i < N; i++) if (de(i) === mains && K.serrer(v.fromArray(X, i * 3))) { v.toArray(X, i * 3); fait[i] = 1; }
    if (!cache.size && !fait.some(Boolean)) { R.push([c, null, c.p0]); continue; }
    const out = new Float32Array(c.p0.array);
    for (let i = 0; i < N; i++) if (fait[i]) { const f = c.dom[i]; f(X[i * 3], X[i * 3 + 1], X[i * 3 + 2], a); f(c.X0[i * 3], c.X0[i * 3 + 1], c.X0[i * 3 + 2], b); out[i * 3] += a.x - b.x; out[i * 3 + 1] += a.y - b.y; out[i * 3 + 2] += a.z - b.z; }
    for (let f = 0; f < N / 3; f++) if (cache.has(c.cat[f])) { const y = out[f * 9 + 1]; for (let j = 0; j < 3; j++) { out[f * 9 + j * 3] = 0; out[f * 9 + j * 3 + 1] = y; out[f * 9 + j * 3 + 2] = 0; } } // caché : écrasé sur l'axe du corps
    R.push([c, cache, new THREE.BufferAttribute(out, 3)]); await souffle();
  }
  return () => { for (const [c, cache, P] of R) { c.cache = cache; c.o.geometry.setAttribute('position', P); } };
}

/* --- l'accessoire : au bord du corps (armure comprise), mesuré sur le pion habillé --- */
function bord(e, a, y0, y1, ouv = .38) {
  const sx = Math.sin(a), cz = Math.cos(a), tg = Math.tan(ouv); let r = -1;
  const voir = (P, ok) => { for (let i = 0; i < P.count; i++) { if (!ok(i)) continue; const x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < y0 || y > y1) continue; const d = x * sx + z * cz; if (d <= r || Math.abs(x * cz - z * sx) > d * tg) continue; r = d; } };
  for (const c of e.corps) if (!['lumineux', 'bulle'].includes(c.o.name)) voir(c.o.geometry.attributes.position, i => c.bord[i] && !c.cache?.has(c.cat[(i / 3) | 0]));
  for (const o of e.pieces) if (!OMBRE_NON.includes(o.name)) { const B = o.geometry.userData.bord; voir(o.geometry.attributes.position, i => B[i]); }
  return r;
}
const repos = (e, n) => V().setFromMatrixPosition(e.S.boneInverses[e.S.bones.indexOf(e.p.os[n])].clone().invert());
const VOL = { a: .35, y0: .5, y1: .62, y: .58, os: 'torse', ry: .25 }; // qui vole porte tout sur le devant de sa coque
function accrocher(e, k) {
  if (e.bijou) { e.bijou.removeFromParent(); e.bijou.traverse(o => { if (o.userData.jetable) o.geometry.dispose(); }); e.bijou = null; }
  const A = k && accessoire(k); if (!A) return;
  const { K } = e, s = 1.15 / e.g.reglages.large, objet = A.objet.clone(), w = new THREE.Group(), g = new THREE.Group(); objet.position.set(0, 0, 0); objet.rotation.set(0, 0, 0); objet.scale.set(1, 1, 1); w.add(objet); w.scale.setScalar(s); g.add(w);
  const ou = e.vol ? 'vol' : A.ou, B = e.vol ? VOL : BORDS[ou === 'poitrine' || ou === 'ceinture' ? ou : 'devant'], h = y => e.vol ? y : K.hautInv(y), r = bord(e, B.a, h(B.y0), h(B.y1)); if (!(r > .02)) return;
  let os = B.os;
  if (ou === 'cou' || ou === 'collier') { // pendu sous l'écharpe ; la chaîne, ou le cordon, remonte vers le cou
    const yh = K.col - .085, z = r + .012; w.position.set(0, yh, z); os = 'torse';
    if (ou === 'cou') { const l = A.lien, m = new THREE.MeshStandardMaterial(l.cordon ? { color: l.couleur, roughness: .85 } : { color: l.couleur, metalness: .85, roughness: .35 });
      for (const sx of [-1, 1]) { const a = V(sx * .05, K.col - .03, z - .028), b = V(0, yh + .004, z), d = b.clone().sub(a), c = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, d.length(), 5), m);
        c.position.copy(a).add(b).multiplyScalar(.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.castShadow = true; c.userData.jetable = true; g.add(c); } }
  } else { const m = r + .006 + A.l * s / 2 * Math.sin(B.a - B.ry); w.position.set(Math.sin(B.a) * m, h(B.y), Math.cos(B.a) * m); w.rotation.y = B.ry; }
  g.position.copy(repos(e, os)).negate(); e.p.os[os].add(g); e.bijou = g;
}

/* --- habiller : tout se prépare, puis se pose d'un coup --- */
export async function vetir(p, id, couleur, eq = {}, encore = () => true) {
  const e = await preparer(p, id, couleur), k = { head: cleDe(eq?.head), body: cleDe(eq?.body), boots: cleDe(eq?.boots), feet: cleDe(eq?.feet) }; if (!encore()) return;
  const coiffe = k.head && piece3d('head', k.head), tenue = !e.vol && k.body && piece3d('body', k.body), bottes = !e.vol && k.boots && paire(k.boots) ? k.boots : null, L = [];
  for (const [place, ok] of [['head', coiffe], ['body', tenue], ['boots', bottes]]) { if (!ok) continue; await souffle(); if (!encore()) return; L.push(...await piece(e, place, k[place])); if (!encore()) return; }
  const poser = await retoucher(e, tenue || null, coiffe || null, bottes ? gaine(bottes) : null); if (!encore()) return;
  for (const o of e.pieces) o.removeFromParent();
  e.pieces = L.map(q => { const o = new THREE.SkinnedMesh(q.geo, q.mat); o.bind(e.S, new THREE.Matrix4()); o.boundingSphere = SPHERE; o.name = q.nom; o.castShadow = o.receiveShadow = !OMBRE_NON.includes(q.nom); p.groupe.add(o); return o; });
  poser(); accrocher(e, k.feet);
}
