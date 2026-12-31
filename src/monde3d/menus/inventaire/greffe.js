/* LE PERSONNAGE DE L'ÉQUIPE EN GRAND : le pion du plateau (mêmes volumes, même visage), redressé sur le squelette de l'aventurière pour porter toutes les pièces sculptées.
   greffer(id, couleur) → { os: os à ajouter { nom: [père, x, y, z] }, monter(squelette, noms) → { groupe, porter(tenue, coiffe, pieds) }, teinte, coiffe, anime(os, t) }
   pieds : null, ou la fonction des bottes portées (inventaire/bottes.js) qui rentre les jambes dans la paire. tenue.manches : true ou 'longues' (bras et avant-bras cachés), 'courtes' (avant-bras visibles) ; tenue.long : les cuisses s'affinent jusqu'aux genoux (par défaut, avec les manches).
   coiffe : cache ou serre les cheveux, libre (lunettes) n'y touche pas. oeil : centre des yeux et devant du visage, dans le repère du grand corps (là où se posent les lunettes).
   Chaque os du pion devient un repère du grand corps ; un sommet partagé entre deux os est mélangé, donc coudes et genoux restent lisses. */
import { THREE, mat } from '../../socle/index.js';
import { FICHES } from '../../plateau/pieces/pions.js';
import { atelier, osQueue, echarpe } from '../../plateau/pieces/pions/communs.js';
import { pas01 } from './sculpture.js';
import { REGLAGES } from './reglages-heros.js';

const V = (...a) => new THREE.Vector3(...a);
const Y = .835; // centre du crâne d'un pion
/* repère le long d'un membre : A→B du pion devient A2→B2 du grand corps ; r = grossissement en travers ; apres = longueur (pion) au-delà de laquelle on ne s'étire plus */
function membre(A, B, A2, B2, r, apres = null, r2 = r) {
  const a = V(...A), d = V(...B).sub(a), l = d.length(), a2 = V(...A2), d2 = V(...B2).sub(a2), l2 = d2.length(); d.normalize(); d2.normalize(); const q = new THREE.Quaternion().setFromUnitVectors(d, d2), k = l2 / l, fin = apres ?? 1e9, p = V();
  return (x, y, z, o) => { p.set(x, y, z).sub(a); const t = p.dot(d); p.addScaledVector(d, -t); const e = pas01(fin - .02, fin + .03, t); p.multiplyScalar(r + (r2 - r) * e); const u = Math.min(t, fin) * k + Math.max(0, t - fin) * r2; return o.copy(p.applyQuaternion(q)).addScaledVector(d2, u).add(a2); };
}
/* hauteur : suite de points [y du pion, y du grand corps], reliés en douceur */
const echelle = P => y => { let i = 0; while (i < P.length - 2 && y > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]]; return a[1] + (y - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); };

const AUTRE_NOM = { alien: 'extraterrestre' }; // le nom du jeu et celui du pion
export const ficheDe = id => FICHES[AUTRE_NOM[id] || id];
export function greffer(id, couleur, { C, SG, EG, PG, SD, ED, PD }) {
  const F = ficheDe(id), R = { tete: 2, large: 2.42, fond: 2.2, bras: 2.35, main: 2.05, jambe: 2.15, manche: .72, coiffe: 1, coiffeY: null, sans: [], ...REGLAGES[id] };
  const plus = { ...(F.queue ? osQueue(F.queue) : {}), ...F.os }, A = atelier(F.graine ?? 3, plus);
  F.construire(A, couleur); if (F.echarpe !== false) echarpe(A, couleur, F.col ?? .672, F.cou ?? .097, couleur);
  const { G: pion, os: osPion } = A.monter(), nomsPion = Object.keys(osPion), col = F.col ?? .672;
  /* --- où va chaque os --- */
  const haut = echelle([[0, .02], [.1, .32], [.2, .7], [.36, 1.3], [.4, 1.42], [.6, 2.05], [col, 2.17], [Y, C[1]], [1.2, C[1] + .365 * R.tete]]), tete = (x, y, z, o) => o.set(C[0] + x * R.tete, C[1] + (y - Y) * R.tete, C[2] + z * R.tete);
  const tronc = (x, y, z, o) => { const c = pas01(.6, .72, y), l = R.large + (R.tete - R.large) * c, f = R.fond + (R.tete - R.fond) * c; return o.set(x * l, haut(y), z * f + C[2] * c); };
  const pied = s => { const J = echelle([[0, 0], [.085, .2], [.2, .7], [.36, 1.26], [.45, 1.55]]), X = s > 0 ? [.31, .25, .15] : [-.2, -.19, -.15]; return (x, y, z, o) => { const a = pas01(.02, .2, y), b = pas01(.2, .37, y), cx = X[0] + (X[1] - X[0]) * a + (X[2] - X[1]) * b, cz = -.02 + (.05 + .02 * (s > 0)) * a - .06 * b, r = s * .3 * (1 - a), dx = (x - s * .0725) * R.jambe, dz = z * R.jambe; return o.set(cx + dx * Math.cos(r) + dz * Math.sin(r), J(y), cz - dx * Math.sin(r) + dz * Math.cos(r)); }; };
  const bras = (s, S, E) => membre([s * .13, .6, 0], [s * .19, .5, -.005], S, E, R.bras), avant = (s, E, P) => membre([s * .19, .5, -.005], [s * .212, .385, .045], E, P, R.bras, .115, R.main);
  const W = { racine: tronc, bassin: tronc, torse: tronc, tete, meche: tete, brasG: bras(1, SG, EG), brasD: bras(-1, SD, ED), mainG: avant(1, EG, PG), mainD: avant(-1, ED, PD), jambeG: pied(1), piedG: pied(1), jambeD: pied(-1), piedD: pied(-1) };
  const GRAND = { racine: 'racine', bassin: 'bassin', torse: 'torse', tete: 'tete', meche: 'tete', brasG: 'brasG', brasD: 'brasD', jambeG: 'jambeG', jambeD: 'jambeD', piedG: 'tibiaG', piedD: 'tibiaD' };
  if (R.vol) { const { s, y: y0 } = R.vol, f = (x, y, z, o) => o.set(C[0] + x * s, C[1] + (y - y0) * s, C[2] + z * s); for (const n in W) W[n] = f; for (const n in GRAND) GRAND[n] = 'tete'; }
  const ancetre = n => { while (!W[n]) n = n[0] === 'e' && !plus[n] ? 'torse' : plus[n][0]; return n; }, propre = n => 'p_' + n;
  const os = {}, tmp = V(); osPion.racine.updateMatrixWorld(true);
  for (const n of Object.keys(plus)) { const p = osPion[n].getWorldPosition(V()), pere = plus[n][0], q = W[ancetre(n)](p.x, p.y, p.z, tmp); os[propre(n)] = [plus[pere] ? propre(pere) : GRAND[pere] || pere, q.x, q.y, q.z]; }
  for (let i = 0; i < 7; i++) { const p = osPion['e' + i].getWorldPosition(V()), q = W.torse(p.x, p.y, p.z, tmp); os['p_e' + i] = [i ? 'p_e' + (i - 1) : GRAND.torse, q.x, q.y, q.z]; }
  /* --- les yeux : la partie brillante donne leur place ; tout ce qui les entoure se ferme avec eux --- */
  const yeux = []; if (!F.os?.yeux && R.cils !== false) { const m = pion.children.find(o => o.name === 'cristal'); if (m) { const p = m.geometry.attributes.position, b = m.geometry.attributes.skinIndex; for (const s of [1, -1]) { const B = new THREE.Box3(); for (let i = 0; i < p.count; i++) if (nomsPion[b.getX(i)] === 'tete' && p.getX(i) * s > .012 && p.getZ(i) > .06 && Math.abs(p.getY(i) - Y) < .09) B.expandByPoint(tmp.fromBufferAttribute(p, i)); if (!B.isEmpty()) { const c = B.getCenter(V()), t = B.getSize(V()); yeux.push({ n: s > 0 ? 'p_oeilG' : 'p_oeilD', c, rx: t.x * .5 + .012, ry: t.y * .5 + .016, rz: t.z * .5 + .02 }); const q = tete(c.x, c.y, c.z, tmp); os[yeux.at(-1).n] = ['tete', q.x, q.y, q.z]; } } } }

  const dy = R.coiffeY ?? Math.min(.2, Math.max(0, ...yeux.map(o => (o.c.y + o.ry - .016 - Y) * R.tete - .035)));
  const oeil = yeux.length ? { y: yeux.reduce((s, o) => s + C[1] + (o.c.y - Y) * R.tete, 0) / yeux.length, z: Math.max(...yeux.map(o => C[2] + (o.c.z + o.rz - .02) * R.tete)) } : null;

  function* monter(S, noms) { // par petites étapes : le plateau tourne pendant ce temps
    const rang = Object.fromEntries(noms.map((n, i) => [n, i])), groupe = new THREE.Group(), P = {}, a = V(), b = V(), c = V(), u = V(), w = V(), n = V(), teinte = [0, 0, 0, 0]; const e = .002;
    const nomOs = n => W[n] ? (n === 'mainG' ? 'avantG' : n === 'mainD' ? 'avantD' : GRAND[n]) : propre(n);
    for (const m of pion.children.filter(o => o.isMesh)) {
      const g = m.geometry, p = g.attributes.position, N = g.attributes.normal, K = g.attributes.color, I = g.attributes.skinIndex, Q = g.attributes.skinWeight, M = p.count, X = new Float32Array(M * 3), Nn = new Float32Array(M * 3), Ii = new Uint16Array(M * 4), Ww = new Float32Array(M * 4), cat = new Uint8Array(M / 3);
      const aplati = m.name === 'lisse' || m.name === 'tissu' ? 1 : 0;
      for (let i = 0; i < M; i++) {
        if (i % 24000 === 23999) yield;
        const na = nomsPion[I.getX(i)], nb = nomsPion[I.getY(i)], t = Q.getY(i), fa = W[ancetre(na)], fb = W[ancetre(nb)], x = p.getX(i), y = p.getY(i), z = p.getZ(i), pose = (x, y, z, o) => { fa(x, y, z, o); if (t > 0 && fb !== fa) o.lerp(fb(x, y, z, c), t); return o; };
        pose(x, y, z, a); X[i * 3] = a.x; X[i * 3 + 1] = a.y; X[i * 3 + 2] = a.z;
        /* normale : deux tangentes suivies dans la déformation */
        n.fromBufferAttribute(N, i); u.set(Math.abs(n.y) < .8 ? 0 : 1, Math.abs(n.y) < .8 ? 1 : 0, 0).cross(n).normalize(); w.crossVectors(n, u);
        pose(x + u.x * e, y + u.y * e, z + u.z * e, b).sub(a); const ux = b.x, uy = b.y, uz = b.z; pose(x + w.x * e, y + w.y * e, z + w.z * e, b).sub(a); n.set(uy * b.z - uz * b.y, uz * b.x - ux * b.z, ux * b.y - uy * b.x).normalize(); Nn[i * 3] = n.x; Nn[i * 3 + 1] = n.y; Nn[i * 3 + 2] = n.z;
        let oa = nomOs(na), ob = nomOs(nb), q = t; if (na === 'tete' && nb === 'tete') { for (const o of yeux) if (((x - o.c.x) / o.rx) ** 2 + ((y - o.c.y) / o.ry) ** 2 < 1 && z > o.c.z - o.rz && !(m.name === 'lisse' && peau(K, i))) { oa = ob = o.n; q = 0; } } else if (/^main/.test(na) && na === nb) { const s = na === 'mainG' ? PG : PD, d = Math.hypot(a.x - s[0], a.y - s[1], a.z - s[2]); if (a.y < s[1] + .02 || d < .05) ob = na, q = 1; }
        Ii[i * 4] = rang[oa]; Ii[i * 4 + 1] = rang[ob]; Ww[i * 4] = 1 - q; Ww[i * 4 + 1] = q;
        if (i % 3 === 0) { const h = ancetre(t > .5 ? nb : na), v = t > .5 ? nb : na; let k = 'jambes'; if (R.vol) k = /^e\d$/.test(v) ? 'echarpe' : h === 'racine' ? 'rien' : R.sans.includes(v) ? 'nu' : 'tete'; else if (h === 'tete' || h === 'meche') k = R.sans.includes(v) || R.sans.includes(m.name) ? 'nu' : 'tete'; else if (/^e\d$/.test(v) || h === 'torse' && m.name === 'tissu' && y > col - .05 && Math.hypot(x, z) < .2 && echarpeDe(K, i)) k = 'echarpe'; else if (/^q\d$/.test(v)) k = 'queue'; else if (h === 'torse') k = 'torse'; else if (/^bras/.test(h)) k = 'bras'; else if (/^main/.test(h)) k = le(a, h === 'mainG' ? EG : ED, h === 'mainG' ? PG : PD) < R.manche ? 'manche' : 'mains'; else if (na !== nb && (na === 'bassin' || nb === 'bassin') && !(R.pantalon && m.name === 'lisse')) k = 'ceinture'; else if (h === 'bassin' || /^poche|^tablier/.test(v)) k = v !== 'bassin' || y > .345 || Math.hypot(x, z) > .125 ? 'ceinture' : 'jambes'; else if (m.name === 'tissu' && y > .1) k = 'ceinture'; else if (h === 'racine') k = 'rien';
          if (k === 'tete') { if (na === 'meche' || na === 'tete' && m.name !== 'lisse' && Math.abs(x) > .15 && !R.casque) k = 'natte'; if (R.bulle && m.name === 'lumineux' && Math.hypot(x, y - Y, z) > .2) k = 'nu'; else if (R.lunettes && y > Y + .055 && ['cristal', 'metal', 'lumineux'].includes(m.name) && na === 'tete') k = 'nu'; else if (R.sombre && m.name === 'lisse' && y > Y + R.sombre && K.getX(i) < .3) k = 'nu'; } if (m.name === 'bulle') k = 'nu'; cat[i / 3] = CAT.indexOf(k); if (k === 'bras' && aplati) { teinte[0] += K.getX(i); teinte[1] += K.getY(i); teinte[2] += K.getZ(i); teinte[3]++; } }
      }
      for (let k = 0; k < CAT.length; k++) { let q = 0; for (const z of cat) if (z === k) q++; if (!q || CAT[k] === 'rien') continue; const G = new THREE.BufferGeometry(), pr = (A, t, T) => { const B = new T(q * 3 * t); let o = 0; for (let f = 0; f < cat.length; f++) if (cat[f] === k) { for (let j = f * 3 * t; j < (f + 1) * 3 * t; j++) B[o++] = A[j]; } return B; };
        G.setAttribute('position', new THREE.BufferAttribute(pr(X, 3, Float32Array), 3)); G.setAttribute('normal', new THREE.BufferAttribute(pr(Nn, 3, Float32Array), 3)); G.setAttribute('color', new THREE.BufferAttribute(pr(K.array, 3, Float32Array), 3)); G.setAttribute('skinIndex', new THREE.BufferAttribute(pr(Ii, 4, Uint16Array), 4)); G.setAttribute('skinWeight', new THREE.BufferAttribute(pr(Ww, 4, Float32Array), 4));
        const o = new THREE.SkinnedMesh(G, m.name === 'bulle' ? m.material : mat(m.name)); o.bind(S, new THREE.Matrix4()); o.frustumCulled = false; o.name = m.name; o.castShadow = !['lumineux', 'bulle', 'cristal'].includes(m.name); o.receiveShadow = m.name !== 'lumineux' && m.name !== 'bulle'; o.userData.cat = CAT[k]; groupe.add(o); (P[CAT[k]] ||= []).push(o); }
      g.dispose(); yield;
    }
    /* sous un chapeau, les cheveux se tassent ; ce qui dépasse vraiment (cornes, bois, piquants) ressort. Bonnet et heaume serrent aussi les côtés et l'arrière. */
    const s = R.coiffe, t0 = rang.tete, tasse = (o, ferme) => { const p = o.geometry.attributes.position, q = p.clone(), I = o.geometry.attributes.skinIndex; for (let i = 0; i < p.count; i++) { if (I.getX(i) !== t0) continue; const x = p.getX(i) - C[0], y = p.getY(i) - C[1] - dy, z = p.getZ(i) - C[2] + .02, bas = !ferme ? pas01(.06, .16, y) : Math.max(pas01(.06, .16, y), pas01(-.4, -.3, y) * pas01(.31, .21, z)), h = Math.max(0, y - .06), e = s * (ferme ? .945 : 1); if (!bas) continue; const l = Math.hypot(x / (.352 * e), h / (.3 * s), z / (.36 * e)); if (l <= 1) continue; const k = bas * (R.cornes ? 1 - pas01(1.35, 1.6, l) : 1), f = 1 + (1 / l - 1) * k; q.setXYZ(i, C[0] + x * f, C[1] + dy + y - h + h * f, C[2] - .02 + z * f); } return q; };
    const tasses = [...(P.tete || []), ...(P.natte || [])].filter(o => o.name !== 'cristal').map(o => [o.geometry, o.geometry.attributes.position, tasse(o, false), tasse(o, true)]);
    /* sous une armure (bas 0) ou un manteau (bas 1), les cuisses s'affinent pour tenir dans la jupe ; sous les manches d'un manteau, les poignets aussi */
    const cuisse = (o, long) => { const p = o.geometry.attributes.position, q = p.clone(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = long ? pas01(.4, .62, y) : pas01(.78, 1.02, y); if (!k) continue; const g = x > 0 ? 1 : -1, u = pas01(.7, 1.26, y), h = pas01(1.22, 1.34, y), cx = g * ((g > 0 ? .25 - .1 * u : .19 - .04 * u) - .04 * h), cz = .05 * (1 - u), ray = .125 + .025 * u - .02 * h, l = Math.hypot(x - cx, z - cz) / ray; if (l <= 1) continue; const f = 1 + (1 / l - 1) * k; q.setXYZ(i, cx + (x - cx) * f, y, cz + (z - cz) * f); } return q; };
    const cuisses = (P.jambes || []).map(o => [o.geometry, o.geometry.attributes.position, cuisse(o, false), cuisse(o, true)]);
    const poignets = (P.mains || []).map(o => { const p = o.geometry.attributes.position, q = p.clone(), v = V(), w = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const [A, B] = v.x > 0 ? [EG, PG] : [ED, PD], t = le(v, A, B), k = 1 - pas01(.96, 1.1, t); if (!k) continue; w.set(...A).lerp(V(...B), t); const l = v.distanceTo(w) / .07; if (l > 1) v.sub(w).multiplyScalar(1 + (1 / l - 1) * k).add(w); q.setXYZ(i, v.x, v.y, v.z); } return [o.geometry, p, q]; });
    const montre = (k, v) => { for (const o of P[k] || []) o.visible = v; };
    return { groupe, P, tasses, teinte: teinte.slice(0, 3).map(q => q / (teinte[3] || 1)), porter(tenue, coiffe, pieds) { montre('torse', !tenue); montre('ceinture', !tenue); const longues = !!tenue?.manches && tenue.manches !== 'courtes'; montre('bras', !tenue?.manches); montre('manche', !longues); montre('nu', !coiffe); montre('natte', !(coiffe?.cache || coiffe?.serre)); for (const [g, p, q, f] of tasses) g.setAttribute('position', !coiffe || coiffe.libre ? p : coiffe.cache || coiffe.serre ? f : q); if (R.vol) baisse = tenue ? 1 : 0; for (const [g, p, q, f] of cuisses) { let b = !tenue ? p : (tenue.long ?? tenue.manches) ? f : q; if (tenue?.rentrer) b = tenue.rentrer(b); g.setAttribute('position', pieds ? pieds(b) : b); } for (const [g, p, q] of poignets) g.setAttribute('position', longues ? q : p); } };
  }
  const peau = R.peau ? (() => { const c = new THREE.Color(R.peau); return (K, i) => Math.abs(K.getX(i) - c.r) + Math.abs(K.getY(i) - c.g) + Math.abs(K.getZ(i) - c.b) < .09; })() : () => false;
  const ce = new THREE.Color(couleur), echarpeDe = (K, i) => { const x = K.getX(i), y = K.getY(i), z = K.getZ(i), l = Math.hypot(x, y, z) || 1, m = Math.hypot(ce.r, ce.g, ce.b) || 1; return (x * ce.r + y * ce.g + z * ce.b) / l / m > .93; };
  /* --- ce qui bouge tout seul : écharpe, queue, oreilles, antennes, yeux --- */
  const d = F.graine || 0, a = n => os['p_' + n]; let clin = 1.5, baisse = 0;
  const nq = F.queue ? F.queue.length - 1 : 0;
  function anime(o, t, dt, { saut = 0, joie = 0 } = {}) {
    for (let i = 0; i < 7; i++) { const v = Math.sin(t * 3.2 - i * .95 + d) * (.07 + .028 * i), w = .13 * Math.sin(t * 2.3 - i * .8 + d) * .5; o['p_e' + i].rotation.set(.64 * w, v, -.76 * w); }
    for (let i = 0; i < nq; i++) o['p_q' + i].rotation.set(.05 * Math.sin(t * 1.3 - i * .6 + d), (.09 + .03 * i) * Math.sin(t * 1.7 - i * .7 + d) * (1 + joie), 0);
    for (const [L, q] of [['G', 1], ['D', -1]]) { if (a('oreille' + L)) { const v = Math.max(0, Math.sin(t * .9 + d + q)) ** 24; o['p_oreille' + L].rotation.set(.05 * Math.sin(t * 1.7) - saut * 1.4, 0, -q * (.03 * Math.sin(t * 1.7 - .9) + .2 * v)); } if (a('ant' + L)) { o['p_ant' + L].rotation.set(-.05 * Math.sin(t * 2.1 + q) - saut, 0, -.06 * Math.sin(t * 2.1 + q)); o['p_bout' + L]?.rotation.set(0, 0, .07 * Math.sin(t * 3 + q)); } }
    if (a('antenne')) o.p_antenne.rotation.set(.05 * Math.sin(t * 2.4 + d) - saut, 0, .07 * Math.sin(t * 1.9 + d)); if (a('pointe')) o.p_pointe.rotation.set(.08 * Math.sin(t * 1.6 + d) - saut, .13 * Math.sin(t * 1.2 + d), 0);
    if (a('flamme')) { const v = .1 * Math.sin(t * 23) + .07 * Math.sin(t * 37 + 1); for (const n of ['p_flamme', 'p_petales']) o[n].position.y = os[n][2] - OS_TETE - baisse * .98; o.p_flamme.scale.set(1, 1 + v + joie * .4, 1); o.p_petales.scale.set(1, .95 - 1.3 * v, 1); o.p_petales.rotation.y = t * 1.5; }
    clin -= dt; if (clin < -.16) clin = 1.6 + 3.2 * Math.abs(Math.sin(t * 7.1)); const b = clin < 0 ? Math.sin(-clin / .16 * Math.PI) : 0, f = 1 - .93 * b; if (a('yeux')) o.p_yeux.scale.y = f; for (const y of yeux) o[y.n].scale.y = f;
  }
  return { os, monter, anime, coiffe: R.coiffe, coiffeY: dy, oeil, reglages: R };
}
const le = (p, A, B) => { const d = B.map((q, i) => q - A[i]); return ((p.x - A[0]) * d[0] + (p.y - A[1]) * d[1] + (p.z - A[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2); };
const OS_TETE = 2.3; // hauteur de l’os de la tête (heros.js)
const CAT = ['tete', 'nu', 'torse', 'bras', 'manche', 'mains', 'ceinture', 'jambes', 'echarpe', 'queue', 'natte', 'rien'];
