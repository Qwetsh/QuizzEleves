/* LE MONDE, construit d'après le vrai plateau du jeu. Le dessin (îles, îlots, chemins) vient de la maquette validée ;
   seules les positions changent : elles sont calculées par plan.js. */
import { THREE, hasard, MODE, borne } from '../socle/index.js';
import { souder } from './souder.js';
import { passants } from './passants.js';
import { mesurer } from './degage.js';
import * as P from '../plateau/pieces.js';
import { reprendre } from '../socle/kit.js';
import { RAYON } from '../plan.js';
import { respirerAvec } from '../socle/respire.js';
import { lireRelevesDe } from '../socle/releve.js';

// Chaque île est un fichier à part : on ne charge que celles du plateau
const FICHIERS = import.meta.glob(['../continents/*.js', '!../continents/_*.js'], { import: 'default' });
export const charger = (id) => FICHIERS[`../continents/${id}.js`]();
const TYPES = { depart: 'depart', arrivee: 'arrivee', event: 'evenement' };
const LARGEUR_BLOC = 84;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/** Fabrique une île et la met en réserve. `lire` : ses longs calculs, déjà faits en arrière-plan (page/equipe.js). */
export async function ileEnReserve(id, reserve, souffle, lire = null) {
  MODE.monde = true; respirerAvec(souffle); lireRelevesDe(lire);
  try { const def = await charger(id); const c = await def.construire(); c.relief = lire?.('relief'); (reserve.get(id) || reserve.set(id, []).get(id)).push(c); return c; } finally { MODE.monde = false; respirerAvec(null); lireRelevesDe(null); }
}

/**
 * @param {THREE.Scene} scene
 * @param {{ board:object, plan:object, couleurDe:(sujet:string)=>string|null }} donnees
 * @param {Map<string, object[]>} donnees.reserve  îles déjà fabriquées, par modèle (ileEnReserve) : toutes celles du plan y sont
 * @param {(graine:number, rayon:number)=>Promise} [donnees.volumesIlot]  volumes d'un îlot, s'ils ont été modelés en arrière-plan
 * @param {(k:number)=>void} avance   avancement de 0 à 1
 * @param {(g:THREE.Group)=>void} pret  appelé après chaque île
 * @param {()=>boolean} vivant  faux si l'on a quitté le plateau entre-temps
 * @param {()=>Promise} souffle  rend la main entre deux morceaux
 */
export async function creerMonde(scene, { board, plan, couleurDe, reserve, volumesIlot = () => null }, avance, pret, vivant, souffle) {
  MODE.monde = true; respirerAvec(souffle);
  try {
    // Mode allégé : tout ce qui relie les îles est immobile, regroupé en quelques blocs
    const debut = plan.gauche - 12; const nb = Math.max(1, Math.ceil((plan.droite + 12 - debut) / LARGEUR_BLOC));
    const fixes = MODE.leger ? Array.from({ length: nb }, () => { const g = new THREE.Group(); scene.add(g); return g; }) : null;
    const bloc = (x) => (fixes ? fixes[borne(Math.floor((x - debut) / LARGEUR_BLOC), 0, nb - 1)] : scene);
    const M = { continents: [], cases: {}, majs: [], ilots: [], fixes, centresFixes: (fixes || []).map((_, i) => V(debut + (i + 0.5) * LARGEUR_BLOC, 0, 0)) };
    const r = hasard(42); let gi = 0;
    const pose = (piece, parent, p) => { piece.groupe.position.copy(p); parent.add(piece.groupe); if (piece.maj) M.majs.push(piece.maj); return piece; };
    const flotte = (g, amp, v = r(0.35, 0.6), d = r(0, 9)) => { if (fixes) return; const y = g.position.y; M.majs.push((t) => { g.position.y = y + Math.sin(t * v + d) * amp; }); };
    const teinte = (n) => (n.type === 'jonction' || n.type === 'arrivee' ? '#ffd27a' : n.type === 'depart' ? '#6fd3ff' : n.type === 'event' ? '#c69bff' : couleurDe(n.subject) || '#9fd4ff');
    const poserCase = (id, parent, local, o = {}) => {
      const n = board[id]; const c = { id, parent, local, type: n.type, couleur: o.couleur || teinte(n), ...o };
      M.cases[id] = c; pose(P.socle(TYPES[n.type] || 'normale', c.couleur), parent, local); return c;
    };

    /* --- îles --- */
    const DEFS = Object.fromEntries(await Promise.all([...new Set(plan.iles.map((i) => i.modele))].map(async (id) => [id, await charger(id)])));
    if (!vivant()) return null;
    const total = plan.iles.length + 1;
    for (const [rang, i] of plan.iles.entries()) {
      avance(rang / total); await souffle(); if (!vivant()) return null;
      const def = DEFS[i.modele]; const c = reserve.get(i.modele)?.pop() || await def.construire(); if (!vivant()) return null; const couleur = i.exact ? def.couleur : couleurDe(i.sujet) || def.couleur;
      c.groupe.position.set(i.x, i.y, i.z); scene.add(c.groupe); flotte(c.groupe, 0.35, r(0.25, 0.4));
      const points = i.cases.map((id) => c.ile.route.point(plan.places[id].t).clone());
      const o = { ...c, def, info: i, couleur, centre: V(i.x, i.y, i.z), cases: points, relief: await c.relief || mesurer(c.groupe) };
      const va = c.maj; const pa = passants(o); o.maj = (t, dt) => { va?.(t, dt); pa(t, dt); };
      M.continents.push(o); await souffle(); if (!vivant()) return null; pret(c.groupe);
      i.cases.forEach((id, k) => poserCase(id, c.groupe, V(points[k].x, points[k].y + 0.03, points[k].z), { ile: o, couleur: board[id].type === 'event' ? null : couleur }));
    }
    avance((total - 1) / total); await souffle(); if (!vivant()) return null;

    /* --- îlots --- */
    for (const [id, p] of Object.entries(plan.places)) {
      if (M.cases[id]) continue; await souffle(); if (!vivant()) return null;
      const g = new THREE.Group(); const arrivee = board[id].type === 'arrivee'; const rayon = arrivee ? RAYON.arrivee : RAYON.ilot;
      g.position.set(p.x, p.y, p.z); bloc(p.x).add(g); gi += 1;
      const faire = () => P.ilot(gi, { variante: gi % 6, rayon }); const volumes = await volumesIlot(gi, rayon); if (!vivant()) return null; pose(volumes ? reprendre(volumes, faire) : faire(), g, V(0, 0, 0));
      poserCase(id, g, V(0, 0.02, 0), { ilot: true, rayon }); flotte(g, 0.22); M.ilots.push([g, rayon * 1.8]);
      if (arrivee) pose(P.portail('#ffcf6a'), g, V(0.9, 0, -1.9)).groupe.rotation.y = -0.25;
    }
    // le groupe d'un îlot fixe est posé dans un bloc à l'origine : sa position reste celle du monde
    M.lieu = (id) => { const c = M.cases[id]; const p = c.local.clone().add(c.parent.position); p.y += 0.16; return p; };

    /* --- chemins : d'une île à elle-même, la route est déjà dessinée --- */
    for (const [id, n] of Object.entries(board)) for (const vers of n.next) {
      const a = M.cases[id]; const b = M.cases[vers]; if (!a || !b || a.parent === b.parent) continue;
      const A = M.lieu(id); const B = M.lieu(vers); A.y -= 0.16; B.y -= 0.16;
      const L = A.distanceTo(B); const u = B.clone().sub(A).normalize(); const marge = (c) => (c.ilot ? c.rayon + 0.05 : 0.9);
      if (L < marge(a) + marge(b) + 0.8) continue;
      const p = A.addScaledVector(u, marge(a)); const q = B.addScaledVector(u, -marge(b)); const m = p.clone().lerp(q, 0.5); m.y -= L * 0.035;
      const ile = b.ile || a.ile; pose(P.chemin([p, m, q], ile ? ile.couleur : '#bfa8ff'), bloc(m.x), V(0, 0, 0));
    }

    /* --- navires au large --- */
    for (let i = 0; i < Math.max(1, Math.round(plan.iles.length / 2)); i++) {
      const n = P.navire(); scene.add(n.groupe); n.groupe.scale.setScalar(1.1 + (i % 3) * 0.25); const cx = plan.gauche + 55 + i * 84; const d = i * 2.1;
      M.majs.push((t, dt) => { n.maj?.(t, dt); const a = t * 0.035 + d; n.groupe.position.set(cx + Math.cos(a) * 46, 14 + Math.sin(t * 0.4 + d) * 1.2, Math.sin(a) * 47); n.groupe.rotation.y = -a - Math.PI; });
    }
    await souffle(); if (!vivant()) return null;
    M.soudure = await souder([...M.continents.map((c) => c.groupe), ...(fixes || M.ilots.map((i) => i[0]))], (t, dt) => { for (const c of M.continents) c.maj(t, dt); for (const f of M.majs) f(t, dt); }, souffle); if (!vivant()) return null;
    M.maj = (t, dt) => { for (const f of M.majs) f(t, dt); };
    return M;
  } finally { MODE.monde = false; respirerAvec(null); }
}
