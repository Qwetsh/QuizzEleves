/* LE PONTON VOLANT, au crépuscule : ciel violet et or, mer de nuages, îles au loin, planches, cordes, lanternes, caisses et barils.
   ponton(E, X0) (génératrice) → { groupe, maj(t, x) } ; x : où regarde la caméra (le ciel la suit). */
import { THREE, U, Kit, BRUIT, coul, hasard, allege as leger, feuillage } from '../../socle/index.js';
import { ilot } from '../../plateau/pieces.js';
import { corne, etoile, mousse, scintilles } from '../../plateau/pieces/formes.js';
import { allege, clore, lueur, OR } from '../commun/objets.js';
import { caisse, lanterne, sac, tonneau } from '../boutique/decor.js';

const PI = Math.PI; const BOIS = ['#a06c42', '#94613a', '#ad784b', '#8a5935']; const SOMBRE = '#5b3a26'; const CORDE = '#d9b379';

/* Ciel : dégradé, soleil couchant, traînées de nuages, et sous l'horizon une mer de nuages vue de haut */
function ciel() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(120, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: U.t },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float uT;varying vec3 d;${BRUIT}
void main(){vec3 n=normalize(d),s=normalize(vec3(.0,.035,-1.));float y=n.y,az=atan(n.x,-n.z),so=max(0.,dot(n,s));
 vec3 c=mix(vec3(.98,.40,.13),vec3(.62,.13,.33),smoothstep(.0,.13,y));c=mix(c,vec3(.20,.07,.40),smoothstep(.08,.30,y));c=mix(c,vec3(.055,.03,.19),smoothstep(.24,.75,y));
 c+=vec3(1.,.55,.16)*(pow(so,60.)*.55+pow(so,900.)*.8);float disque=smoothstep(.9988,.9991,so);c=mix(c,vec3(2.3,1.55,.72),disque*step(-.004,y));
 float b=fb3(vec3(az*3.2+uT*.006,y*20.,3.)),b2=fb3(vec3(az*7.-uT*.004,y*46.,9.));float q=smoothstep(.50,.72,b*.7+b2*.3)*smoothstep(.0,.05,y)*smoothstep(.42,.12,y);c=mix(c,mix(vec3(.42,.13,.42),vec3(1.25,.62,.30),smoothstep(.22,.0,y)*(.35+.65*pow(so,5.))),q*.72);
 if(y<0.02){float e=max(.012,-y+.012);vec2 p=vec2(n.x,-n.z)/e*.55;float a=fb3(vec3(p*.8+vec2(uT*.012,0.),uT*.01)),h=fb3(vec3(p*2.1-vec2(0.,uT*.015),4.));float k=smoothstep(.34,.70,a*.68+h*.32);
  vec3 ombre=mix(vec3(.115,.045,.24),vec3(.36,.11,.34),smoothstep(.35,.0,-y)),clair=mix(vec3(.40,.20,.52),vec3(1.05,.50,.28),smoothstep(.30,.0,-y)*(.35+.65*pow(so,4.)));vec3 w=mix(ombre,clair,k);w=mix(w,c,smoothstep(.055,.0,-y)*.9);c=mix(c,w,smoothstep(.02,-.004,y));}
 gl_FragColor=vec4(c,1.);}` }));
  m.renderOrder = -9; m.frustumCulled = false; m.userData.menu = true; return m;
}

/* Une île au loin : l'îlot du plateau, avec ses maisons éclairées et ses arbres */
function ile(graine, variante, maisons, arbres) {
  const i = ilot(graine, { rayon: 2.2, variante }); const k = new Kit(graine * 7); const r = hasard(graine + 3); k.varie = 0.08;
  for (const [x, z, s, toit, ry] of maisons) {
    k.pousse(x, 0, z, ry, s); k.boite('platre', '#f0dcb4', 0.62, 0.5, 0.52, 0, 0, 0); k.prisme('tuile', toit, 0.82, 0.44, 0.7, 0, 0.5, 0); k.boite('pierre', '#8d7a74', 0.12, 0.34, 0.12, 0.2, 0.68, -0.1);
    for (const q of [-0.3, 0.3]) k.boite('bois', SOMBRE, 0.05, 0.5, 0.05, q, 0, 0.26); k.boite('bois', SOMBRE, 0.66, 0.05, 0.05, 0, 0.47, 0.26);
    k.eclat = 2.3; for (const q of [-0.16, 0.16]) k.boite('lumineux', '#ffc05a', 0.13, 0.17, 0.02, q, 0.2, 0.265); k.tire();
  }
  for (const [x, z, s, c] of arbres) { k.pousse(x, 0, z, r(0, 6), s); corne(k, 'bois', '#6a452c', [[0, 0, 0], [0.03, 0.3, 0], [0, 0.6, 0]], 0.07, 0.04, 5, 6); feuillage(k, c, 0.34, 0, 0.78, 0, x * 3 + 5, { leger: true }); feuillage(k, c, 0.22, 0.2, 0.62, 0.1, z * 3 + 7, { leger: true }); k.tire(); }
  i.groupe.add(clore(k)); i.groupe.traverse((o) => { o.castShadow = false; }); return i;
}

export function* ponton(E, X0) {
  const G = new THREE.Group(); const voute = ciel(); const etoiles = E.nuit({ haut: '#150b33', bas: '#150b33', etoiles: 520, rayon: 118 }); etoiles.children[0].visible = false; G.add(voute); yield;

  /* --- îles --- */
  const iles = [
    [4, 5, [[-0.5, 0.2, 1, '#cf4f36', 0.3], [0.65, -0.3, 0.8, '#7a4aa0', -0.3]], [[-1.2, -0.4, 1.1, '#e08a4a'], [1.3, 0.5, 0.9, '#6d9c43'], [0.1, -1.1, 1.2, '#c95a7a']], -9.6, 0.3, -13, 2],
    [6, 1, [[0.3, 0.1, 1.05, '#2f7a8a', -0.2], [-0.75, 0.35, 0.75, '#cf4f36', 0.4]], [[1.25, 0.2, 1.1, '#6d9c43'], [-1.3, -0.3, 1.1, '#e0a24a'], [0.4, -1.1, 1.2, '#4f8f5a']], X0 + 9.8, 0.2, -13, 2],
    [2, 4, [[0, 0, 1.1, '#7a4aa0', 0.1]], [[-0.9, 0.2, 1.2, '#c95a7a'], [0.95, -0.3, 1.1, '#e08a4a']], 11.2, 2.7, -24, 1.7],
    [8, 2, [], [[0.2, 0, 1.2, '#6d9c43']], -4.4, 4.1, -34, 1.2], [3, 0, [], [[-0.3, 0.1, 1.3, '#e08a4a']], X0 - 3.4, 3.4, -36, 1.25], [9, 5, [[0, 0, 0.9, '#cf4f36', 0]], [], 4.6, 1.6, -40, 1.4], [5, 1, [], [[0.1, 0, 1.2, '#4f8f5a']], X0 + 3.6, 5.2, -44, 1.3],
  ].map(([g, v, m, a, x, y, z, s]) => ({ g, v, m, a, x, y, z, s })); const flottent = [];
  for (const q of iles) { const i = ile(q.g, q.v, q.m, q.a); i.groupe.position.set(q.x, q.y, q.z); i.groupe.scale.setScalar(q.s); G.add(i.groupe); flottent.push([i, q.y, q.g]); yield; }

  /* --- le ponton : lattes, longerons, rive dorée, cordages --- */
  const k = new Kit(17); const r = k.r; k.varie = 0.07; const x0 = -10; const x1 = X0 + 10;
  for (let x = x0; x < x1; x += 0.52) { const d = r(-0.06, 0.06); k.boite('bois', r.de(BOIS), 0.5, 0.1, 5.1, x + 0.26, -0.1 + r(-0.008, 0.008), 0.1 + d, 0, 0, 0); if (r() < 0.5) for (const z of [-2.1, 2.2]) k.boule('metal', '#7a6a66', 0.025, x + 0.26, 0.002, z, { n: 6, sy: 0.5 }); }
  for (const z of [2.42, -2.3, 0]) k.boite('bois', SOMBRE, x1 - x0, 0.24, 0.2, (x0 + x1) / 2, -0.36, z); k.boite('metal', OR, x1 - x0, 0.045, 0.05, (x0 + x1) / 2, -0.2, 2.54);
  for (let x = x0 + 1; x < x1; x += 2.2) { k.boite('bois', '#6d4730', 0.22, 0.2, 5, x, -0.55, 0); k.boule('metal', OR, 0.055, x, -0.25, 2.55, { n: 12 }); for (let i = 0; i < 3; i++) mousse(k, r.de(['#5d8a3a', '#7a9a38']), r(0.08, 0.15), x + r(-0.7, 0.7), -0.16, 2.5, i + x); }
  yield;
  /* pieux et garde-corps du fond */
  const pieux = []; for (let x = x0 + 1.2; x < x1; x += 2.75) pieux.push(x);
  for (const x of pieux) { k.tour('bois', '#7a4f33', [[0.12, -0.5], [0.12, 0.9], [0.14, 0.95], [0.1, 1.05], [0.001, 1.1]], 10, x, 0, -2.25); for (const y of [0.55, 0.61]) k.tore('chaume', CORDE, 0.125, 0.03, x, y, -2.25, { rx: PI / 2, n: 14 }); }
  for (let i = 0; i + 1 < pieux.length; i++) for (const [y, f] of [[0.85, 0.22], [0.45, 0.16]]) corne(k, 'chaume', CORDE, Array.from({ length: 7 }, (_, j) => [pieux[i] + (2.75 * j) / 6, y - f * Math.sin((j / 6) * PI), -2.25]), 0.035, 0.035, 12, 6);
  /* pilotis de pierre qui flottent sous les planches */
  for (let x = x0 + 2; x < x1; x += 4.4) { k.roc('roche', r.de(['#7d6a72', '#8a7480']), 0.8, x, -1.25, 1.4, x, { sy: 1.2 }); k.roc('roche', '#6b5a6c', 0.45, x + 0.7, -1.7, 1.2, x + 2, { sy: 1.1 }); }
  /* caisses, barils, sacs : aux deux bouts du quai et derrière le comptoir */
  const L = { k, planche: () => {} };
  tonneau(k, -6.9, 0, -0.9, 0.5, 1.15); tonneau(k, -7.7, 0, 0.3, 0.55, 1.2, '#a0683c'); caisse(L, -8.4, 0, -1.2, 1, 0.2); caisse(L, -8.3, 1, -1.2, 0.7, -0.2, '#b98248'); sac(k, -6.35, 0, 0.7, 0.8, '#e0a42a');
  tonneau(k, 6.9, 0, -0.9, 0.5, 1.15, '#a0683c'); caisse(L, 7.8, 0, -0.6, 1.05, -0.15); sac(k, 6.45, 0, 0.7, 0.8, '#c23f2a'); caisse(L, 7.9, 1.05, -0.6, 0.7, 0.3, '#b98248'); tonneau(k, 9.6, 0, -1, 0.55, 1.2); caisse(L, 12.6, 0, -1, 1.1, 0.1); tonneau(k, 14, 0, -0.8, 0.5, 1.1);
  for (const x of [10.6, 13.2]) for (let i = 0; i < 5; i++) k.tore('chaume', i % 2 ? '#d6b076' : '#c29a5c', 0.3 - (i > 3 ? 0.06 : 0), 0.05, x, 0.05 + i * 0.075, 0.6, { rx: PI / 2, n: 20 });
  G.add(clore(k)); yield;

  /* poussière dorée */
  const p = hasard(31); const grains = scintilles(Array.from({ length: leger() ? 40 : 90 }, () => [p(-7, 7) + (p() < 0.5 ? 0 : X0), p(0, 6), p(-3, 3)]), { couleur: '#ffcf7a', taille: 0.075, monte: 0.8 }); G.add(grains);
  allege(G, /lisse|metal|chaume|mousse/, /lumineux|gemme/); E.scene.add(G); E.scene.fog = new THREE.Fog('#7a3560', 26, 95);
  return { groupe: G, maj(t, x) { voute.position.set(x, 2, 0); etoiles.position.set(x, 2, 0); flottent.forEach(([i, y, g]) => { i.maj?.(t); i.groupe.position.y = y + 0.16 * Math.sin(t * 0.45 + g * 2); }); } };
}

/* Mât à lanterne et la corde où pendent les lettres. c = { x, y, l } → { groupe, point(u) } ; u de 0 à 1 le long de la corde */
export function corde(c, mats) {
  const k = new Kit(23); k.varie = 0.05; const G = new THREE.Group(); const point = (u) => [c.x + (u - 0.5) * c.l, c.y - 0.2 * Math.sin(u * PI), -0.75];
  corne(k, 'chaume', '#e6c28a', Array.from({ length: 13 }, (_, i) => point(i / 12)), 0.035, 0.035, 36, 7);
  for (const s of mats) { const x = c.x + (s * c.l) / 2; k.pousse(x, 0, -0.85); k.tour('bois', '#8a5a34', [[0.2, 0], [0.2, 0.2], [0.13, 0.32], [0.1, 0.5], [0.09, c.y], [0.12, c.y + 0.06], [0.1, c.y + 0.16], [0.001, c.y + 0.22]], 14); for (const y of [0.4, c.y - 0.12, c.y + 0.02]) k.tore('metal', OR, 0.115, 0.025, 0, y, 0, { rx: PI / 2, n: 20 });
    for (let i = 0; i < 4; i++) k.tore('chaume', CORDE, 0.105, 0.03, 0, c.y - 0.03 + i * 0.05, 0.02, { rx: PI / 2 + 0.1, n: 16 }); k.tire(); }
  G.add(clore(k)); return { groupe: G, point };
}

/* Lanterne de quai sur sa potence, avec son halo */
export function lampion(x, y, z, s = 1) { const k = new Kit(5); lanterne(k, 0, 0, 0, s, 0.4); const g = clore(k); const h = lueur(2.6 * s, '#ff9a3c', 0.5); g.add(h); g.position.set(x, y, z); allege(g, /./, /lumineux/); return g; }

/* Écriteau de bois à filets d'or ; le mot est peint dessus, réduit s'il est trop long */
export function ecriteau(E, mot, l, { haut = 0.5, couleur = '#ffe3a0', chaines = 0 } = {}) {
  const k = new Kit(41); const G = new THREE.Group(); k.varie = 0.05; k.boite('bois', '#8a5232', l, haut, 0.1, 0, -haut / 2, 0); k.boite('bois', '#643a24', l + 0.12, 0.07, 0.14, 0, haut / 2 - 0.02, 0); k.boite('bois', '#643a24', l + 0.12, 0.07, 0.14, 0, -haut / 2 - 0.05, 0);
  for (const s of [-1, 1]) { k.boite('metal', OR, l - 0.16, 0.022, 0.02, 0, (s * haut) / 2 - s * 0.07 - 0.011, 0.055); k.boule('metal', OR, 0.045, s * (l / 2 - 0.1), 0, 0.055, { n: 12, sz: 0.6 }); if (chaines) for (let i = 0; i < chaines / 0.1; i++) k.tore('metal', '#a8813c', 0.04, 0.012, s * l * 0.36, haut / 2 + 0.06 + i * 0.095, 0, { ry: (i % 2) * 1.571, sy: 1.4, n: 10 }); }
  G.add(clore(k)); const t = E.texte(mot, { haut: haut * 0.66, couleur, eclat: 1.5 }); t.scale.setScalar(Math.min(1, (l - 0.42) / t.geometry.parameters.width)); t.position.set(0, 0, 0.075); G.add(t); return G;
}
export const astre = (k, x, y, z, s, c = '#ffd98a') => k.plaque('metal', c, etoile(s, s * 0.42, 5), 0.03, x, y, z, { bord: 0.006 });
export const teinteSombre = (c, f = 0.6) => coul(c).clone().multiplyScalar(f);
