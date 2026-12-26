/* LES EFFETS DU PLATEAU, dans le monde lui-même : sorts qui frappent un pion, météo qui passe sur les îles.
   La scène fournit ses pions et sa caméra ; les composants React (voir *3D.jsx) disent quoi jouer. Rien ici ne décide d'une règle. */
import { THREE, borne, coul, MODE } from '../socle/index.js';
import { gerbe } from '../menus/commun/objets.js';
import { bouffees, teinture, V, RANG } from './briques.js';
import { SORTS } from './sorts.js';
import { creerCielMeteo, TEMPS, sourdine } from './ciel.js';
import { creerCages } from './cage.js';

const X = V(); const Y = V();
/** @param S  { R, M, cam, pions, calme, GRAND, aspect(), regarder(i, s), cadrerMeteo(ids), relacher(), libre() } */
export function creerEffets(S) {
  const { R, M, cam, pions, calme } = S; const G = new THREE.Group(); R.scene.add(G); const voile = teinture(); const ciel = creerCielMeteo(R);
  const fumee = bouffees(MODE.leger ? 90 : 220); const etincelles = gerbe(MODE.leger ? 220 : 520, true); etincelles.renderOrder = RANG + 1; etincelles.userData.menu = true; G.add(voile, ciel.groupe, fumee, etincelles);
  let T = 0; let secousse = 0; let flash = 0; const cFlash = new THREE.Color(1, 1, 1); let alerte = 0; const vifs = []; const reserve = {}; const tenus = new Map(); const chocs = new Map(); const suite = [];
  const E = {
    fumee, etincelles,
    eclaire(f, c = '#ffffff') { if (f > flash) { flash = f; cFlash.copy(coul(c)); } }, secoue(f) { if (!calme) secousse = Math.max(secousse, f); }, alerte(f) { alerte = f; },
    choc(i, genre, f = 1) { if (i !== undefined && !calme) chocs.set(i, { genre, f, t: 0 }); },
    // direction de la caméra vue d'un pion : c'est là que se posent bouclier et miroir
    cap: (c) => Math.atan2(R.camera.position.x - c.p.x, R.camera.position.z - c.p.z), vers(c, loin, haut) { const a = E.cap(c); return V(Math.sin(a) * loin, haut, Math.cos(a) * loin); },
  };
  const cages = creerCages(S, E, G);
  const prendre = (g) => { const L = reserve[g] ||= []; let o = L.find((x) => !x.pris); if (!o) { o = SORTS[g](E); o.groupe.visible = false; o.groupe.traverse((q) => { q.frustumCulled = false; }); G.add(o.groupe); L.push(o); } o.pris = true; return o; };
  for (const g of Object.keys(SORTS)) { prendre(g).pris = false; } prendre('lightning'); prendre('lightning'); for (const o of reserve.lightning) o.pris = false;

  /** Joue un sort sur l'équipe i. o : { couleur, ton, force, suit (le pion est suivi) } */
  function jouer(genre, i, o = {}) {
    const q = pions[i]; if (!q?.p || !SORTS[genre]) return false; const s = prendre(genre); const e = borne(cam.d / 30, 1, genre === 'lightning' ? 5 : 3);
    const deja = genre === 'warp' && vifs.some((v) => v.c.i === i && reserve.warp.includes(v.s)); // second portail : là où l'équipe arrive
    const c = { i, p: ((deja && S.arrivee(i)) || q.p).clone(), h: q.h.haut * S.GRAND, e, o }; s.groupe.position.copy(c.p); s.groupe.scale.setScalar(e); s.lance(c); s.groupe.visible = true; vifs.push({ s, c, t: 0 }); if (calme) { const v = vifs.at(-1); v.t = s.duree * 0.42; }
    return true;
  }
  const plusTard = (d, f) => suite.push({ d, f });

  /* --- météo --- */
  let ceremonie = null; let ambiante = null; let preavis = null; let fin = 0; let prochain = 0;
  const reposer = (v = 1.6) => { if (ceremonie) return; if (ambiante && TEMPS[ambiante]) ciel.viser(sourdine(TEMPS[ambiante], 0.34), v); else if (preavis && TEMPS[preavis]) ciel.viser(sourdine(TEMPS[preavis], 0.42, { pluie: 0, runes: 0, tremble: 0, eclairs: TEMPS[preavis].eclairs ? 0.3 : 0 }), v); else ciel.viser({}, v); };
  const A = {
    jouer(genre, i, o) { if (S.couvert()) return false; const d = S.regarder(i, 1.9) ? 0.34 : 0; if (genre === 'lightning') tenus.set(i, d + 0.42); if (d) plusTard(d, () => jouer(genre, i, o)); else jouer(genre, i, o); return true; },
    aura: (i, o) => jouer('aura', i, o),
    /** Une météo frappe : { id, special, strikes }, puis null quand sa cérémonie s'achève. */
    meteo(m, duree = 2.8) {
      if (!m) { if (ceremonie) { ceremonie = null; reposer(); S.relacher(); } return; } if (ceremonie === m.id || !TEMPS[m.id]) return; ceremonie = m.id; fin = duree; prochain = 0.25; if (S.couvert()) return; ciel.viser(TEMPS[m.id], 4.2);
      const touches = m.strikes || []; S.cadrerMeteo(m.id === 'orage' ? touches : [], m.id);
      if (m.id === 'orage') touches.forEach((i, k) => { tenus.set(i, 1.37 + k * 0.28); plusTard(0.95 + k * 0.28, () => { jouer('lightning', i); ciel.eclairer(1.3); }); });
      if (m.id === 'soleil') pions.forEach((_, i) => plusTard(0.8 + i * 0.16, () => jouer('aura', i, { couleur: '#ffc94a', ton: 'buff' })));
      if (m.id === 'pluieMaudite') pions.forEach((_, i) => plusTard(0.9 + i * 0.12, () => jouer('aura', i, { couleur: '#b45aff', ton: 'malus' })));
    },
    /** Équipes piratées : leur pion reste en cage tant qu'elles sont dans la liste. */
    pirater: (liste) => cages.accorder(liste),
    /** Vrai tant que l'équipe attend le coup qui la fait reculer. */
    retient: (i) => !calme && tenus.has(i),
    installer(w, n) { if (w === ambiante && n === preavis) return; ambiante = w; preavis = n; reposer(); },
    get tremble() { return ciel.etat.tremble; }, get meteoVive() { return !!ceremonie; },
    /** Tout s'arrête net : un menu s'ouvre. */
    couper() { if (!vifs.length && !suite.length && !secousse && !flash && !tenus.size) return; for (const v of vifs) { v.s.groupe.visible = false; v.s.pris = false; } vifs.length = suite.length = 0; chocs.clear(); tenus.clear(); fumee.vide(); secousse = flash = alerte = 0; },
    /** Avant de peindre : la caméra tremble. */
    camera(dt) {
      const f = secousse + ciel.etat.tremble * 0.55; if (f < 0.004 || calme) { secousse = 0; return; } const a = cam.d * 0.0062 * f; const t = T * 34;
      X.set(Math.sin(t * 1.13) + 0.6 * Math.sin(t * 2.31 + 1), Math.sin(t * 1.37 + 2) + 0.6 * Math.sin(t * 1.91), 0).multiplyScalar(a).applyQuaternion(R.camera.quaternion); R.camera.position.add(X); R.camera.rotateZ(Math.sin(t * 0.9) * 0.004 * f); secousse *= Math.exp(-dt * 5.5);
    },
    /** Les îles bougent chacune à leur façon pendant un séisme. */
    iles() { const f = calme ? 0 : ciel.etat.tremble; const L = A.sols ||= [...M.continents.map((c) => c.groupe), ...M.ilots.map((x) => x[0])].map((g, i) => ({ g, x: g.position.x, z: g.position.z, d: i * 2.4 })); if (f < 0.004 && !A.bouge) return; A.bouge = f >= 0.004; for (const s of L) { s.g.position.x = s.x + (f >= 0.004 ? Math.sin(T * 31 + s.d) * 0.16 * f : 0); s.g.position.z = s.z + (f >= 0.004 ? Math.sin(T * 27 + s.d * 2) * 0.13 * f : 0); } },
    /** Après le placement des pions : sursauts, puis tous les effets. */
    maj(dt) {
      T += dt; for (const [i, s] of tenus) if (s - dt <= 0) tenus.delete(i); else tenus.set(i, s - dt);
      for (let i = suite.length - 1; i >= 0; i--) if ((suite[i].d -= dt) <= 0) suite.splice(i, 1)[0].f();
      for (const [i, c] of chocs) { const q = pions[i]; c.t += dt; if (!q || c.t > 0.75) { if (q) { q.h.groupe.rotation.z = 0; q.h.groupe.scale.setScalar(S.GRAND); } chocs.delete(i); continue; } const g = q.h.groupe; const v = Math.exp(-c.t * 5) * c.f; g.position.x += Math.sin(c.t * 70) * 0.09 * v; if (c.genre === 'foudre') g.position.y += Math.max(0, Math.sin(c.t * 7)) * 0.5 * v; g.rotation.z = Math.sin(c.t * 42) * 0.13 * v; const e = 1 + 0.2 * v * Math.cos(c.t * 30); if (q.eclipse === undefined) g.scale.set(S.GRAND * (2 - e), S.GRAND * e, S.GRAND * (2 - e)); }
      for (let i = vifs.length - 1; i >= 0; i--) { const v = vifs[i]; v.t += dt; if (v.t >= v.s.duree) { v.s.groupe.visible = false; v.s.pris = false; vifs.splice(i, 1); continue; } if (v.c.o.suit !== false && pions[v.c.i]?.p && v.s.duree === 2.2) { v.c.p.copy(pions[v.c.i].p); v.s.groupe.position.copy(v.c.p); } v.s.maj(v.t, dt, v.c); }
      cages.maj(dt); const e = ciel.etat; const d = cam.d; if (ceremonie) { fin -= dt; if (fin < -1) { ceremonie = null; reposer(); S.relacher(); } } // garde : une cérémonie ne reste jamais en suspens
      if (e.eclairs > 0.05 && (prochain -= dt) < 0) { ciel.eclairer((0.7 + 0.8 * Math.random()) * (e.eclairs > 0.5 ? 1 : 0.55)); prochain = e.eclairs > 0.5 ? 0.35 + Math.random() * 0.6 : 2.5 + Math.random() * 4; }
      if (e.pluie > 0.2 || e.vapeur || e.tremble > 0.2) semer(dt, e, d);
      ciel.maj(dt, cam.c, d, S.aspect(), voile); flash *= Math.exp(-dt * 9); if (flash < 0.004) flash = 0; alerte *= Math.exp(-dt * 3.2); if (alerte < 0.01) alerte = 0;
      const u = voile.userData.u; if (flash) { u.c.value.r *= 1 + flash * cFlash.r * 1.6; u.c.value.g *= 1 + flash * cFlash.g * 1.6; u.c.value.b *= 1 + flash * cFlash.b * 1.6; } if (alerte) { u.c.value.g *= 1 - 0.5 * alerte; u.c.value.b *= 1 - 0.5 * alerte; u.vi.value = Math.max(u.vi.value, 0.6 * alerte); }
      const c = u.c.value; voile.visible = Math.abs(c.r - 1) + Math.abs(c.g - 1) + Math.abs(c.b - 1) + u.vi.value > 0.006; fumee.maj(dt); etincelles.maj(dt);
    },
    fermer() { ciel.calmer(); }, essai: { ciel, vifs, reserve, E, cages, get etat() { return { ceremonie, ambiante, preavis, vifs: vifs.length, suite: suite.length }; } },
  };
  /* gouttes qui rebondissent, vapeur acide, poussière et pierres : sur les cases et les bords d'îles proches du regard */
  let reste = 0; const CASES = Object.keys(M.cases); let PRES = []; let ou = 0;
  function semer(dt, e, d) {
    reste += dt * (e.tremble > 0.2 ? 34 : 46) * (MODE.leger ? 0.45 : 1); let garde = 0; if ((ou -= dt) < 0) { ou = 0.4; PRES = CASES.filter((id) => { const p = M.lieu(id); return Math.abs(p.x - cam.c.x) < d * 0.55 && Math.abs(p.z - cam.c.z) < d * 0.6; }); } if (!PRES.length) return;
    while (reste > 1 && garde++ < 6) {
      reste -= 1; const p = M.lieu(PRES[Math.floor(Math.random() * PRES.length)]); const z = borne(d / 30, 1, 3); const a = Math.random() * 6.28;
      if (e.tremble > 0.2) {
        const c = M.continents.length && M.continents.reduce((m, x) => (Math.abs(x.centre.x - cam.c.x) < Math.abs(m.centre.x - cam.c.x) ? x : m)); if (c && Math.random() < 0.6) { const b = c.ile.bord(a); Y.set(b.x, b.y, b.z).add(c.groupe.position); ciel.eboulis(Y.clone().add(V(0, -0.6, 0)), V(Math.cos(a) * 2, 1 + Math.random() * 2, Math.sin(a) * 2)); fumee.lance({ p: Y, v: V(Math.cos(a) * 1.5, 1.2, Math.sin(a) * 1.5), couleur: '#b59a86', taille: 0.8, grossit: 2.2, vie: 1.8, opacite: 0.42, monte: 0.3 }); }
        fumee.lance({ p: { x: p.x + Math.cos(a), y: p.y, z: p.z + Math.sin(a) }, v: V(Math.cos(a) * 1.2, 0.9, Math.sin(a) * 1.2), couleur: '#d8b898', taille: 0.5 * z, grossit: 2.2, vie: 1.5, opacite: 0.62, monte: 0.3 }); if (Math.random() < 0.5) ciel.eboulis(V(p.x + Math.cos(a) * 1.6, p.y + 0.2, p.z + Math.sin(a) * 1.6), V(Math.cos(a) * 2.4, 3 + Math.random() * 3, Math.sin(a) * 2.4));
      } else {
        const r = 1.9 * Math.sqrt(Math.random()); X.set(p.x + Math.cos(a) * r, p.y + 0.05, p.z + Math.sin(a) * r); etincelles.lance(X, e.vapeur ? '#a8ff3a' : e.runes > 0.2 ? '#b98aff' : '#a9c4ff', { n: 3, force: 2.2, etale: 0.9, vie: 0.35, poids: 12, taille: 0.13 * z, rayon: 0.05 });
        if (e.vapeur && e.pluie > 0.2 && Math.random() < 0.55) fumee.lance({ p: X, v: V(0, 0.8, 0), couleur: '#a5e04a', taille: 0.3 * z, grossit: 2.4, vie: 1.7, opacite: 0.34, monte: 1.1, feu: 0.2 });
      }
    }
  }
  return A;
}
