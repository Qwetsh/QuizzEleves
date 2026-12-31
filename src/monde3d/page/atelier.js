/* L'ATELIER : fabrique le monde (îles, chemins, matières, premiers objets) sans le montrer. Il peut donc travailler pendant que l'on
   choisit les pouvoirs (preparation.js), dans les moments calmes, puis finir d'une traite quand la partie s'ouvre.
   scene.js reçoit l'atelier, pose sa toile dans le cadre du plateau et y ajoute caméra, gestes et pions. */
import { THREE, MODE, mat, solDAvance } from '../socle/index.js';
import { viderMemoire } from '../socle/memoire.js';
import { creerRendu } from '../socle/rendu.js';
import { creerMonde, ileEnReserve, charger } from './monde.js';
import { heros } from './heros.js';
import { ilotsDe, RAYON } from '../plan.js';
import { commander, congedier, jumelle, poignees } from './equipe.js';
import { creerInstants } from '../tour/instants.js';

const pause = (ms = 0) => new Promise((f) => setTimeout(f, ms));
let precedent = Promise.resolve(); // un seul monde à la fois : réglages et formes partagées sont communs à toute la page

/**
 * @param premiers objets de tour à préparer d'office ([[genre, v], …]) : ceux que la première image montre
 * @param equipes  [{ perso, couleur, emoji }] : leurs pions sont modelés ici ; scene.js les prend dans F.heros
 * @param reserve  vrai : le plateau n'est pas encore tiré ; garnir(modèles) fabrique des îles d'avance, livrer({ board, plan, premiers, equipes }) donne le plateau
 * @param travail  (oui) => {} : prévient quand la fabrication travaille ou s'arrête
 * @param calme    () => promesse : attend un moment calme entre deux morceaux (absent : on enchaîne)
 */
export function fabriquer({ board, plan, couleurDe, leger, premiers = [], equipes = [], L = 1280, H = 720, calme = null, reserve = false, travail = () => {} }) {
  const abri = document.createElement('div'); let cadre = abri; let presse = !calme; let ferme = false; let avance = () => {}; let dernier = 0; let vivant = () => true;
  const R = creerRendu(abri, { qualite: leger ? 'legere' : 'haute', differe: true }); const el = R.rendu.domElement;
  Object.assign(el.style, { position: 'absolute', inset: '0', display: 'block', touchAction: 'none', cursor: 'grab' });
  let reveiller = () => {}; const F = { R, perdu: false };
  // la carte graphique peut se fatiguer pendant l'attente : on le retient, scene.js décide
  const surPerte = (e) => { e.preventDefault(); F.perdu = true; }; el.addEventListener('webglcontextlost', surPerte);
  /* Entre deux morceaux : on rend la main, le temps d'une image si la partie attend, jusqu'au prochain moment calme sinon */
  let tranche = performance.now();
  const souffler = async () => { if (!presse && performance.now() - tranche < 45) return; if (ferme) throw new Error('fabrication abandonnée'); if (presse) { if (performance.now() - tranche < 90) return; await pause(4); } else await Promise.race([calme(), new Promise((f) => { reveiller = f; })]); tranche = performance.now(); };
  const four = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
  F.cuire = (f) => { const av = R.rendu.getRenderTarget(); R.rendu.setRenderTarget(four); const q = f(); R.rendu.setRenderTarget(av); return q; };
  F.instants = creerInstants(R, { hote: { getBoundingClientRect: () => cadre.getBoundingClientRect() }, L: () => cadre.clientWidth || L, H: () => cadre.clientHeight || H });
  const la = () => !ferme && vivant(); const dire = (k) => { dernier = k; avance(k); };
  /* Première image sans la montrer : la carte graphique reçoit les volumes par petits lots, puis les ombres, puis l'image entière */
  async function envoyer(milieu) {
    const { rendu, scene, camera } = R; const lumieres = []; const dessins = []; const cale = camera.layers.mask;
    camera.position.set(milieu, 240, 230); camera.lookAt(milieu, -4, 3); R.cadrer(milieu, 0, 0, 300); scene.updateMatrixWorld();
    scene.traverse((o) => { if (o.isLight) lumieres.push([o, o.layers.mask]); else if (o.isMesh || o.isPoints || o.isLine || o.isSprite) dessins.push(o); }); for (const [l] of lumieres) l.layers.enable(31);
    try {
      for (let i = 0; i < dessins.length && !presse; i += 24) { // la partie attend déjà : tout partira d'un coup, c'est plus court
        const lot = dessins.slice(i, i + 24).map((o) => [o, o.layers.mask, o.frustumCulled]); camera.layers.set(31); R.soleil.shadow.needsUpdate = true;
        for (const [o] of lot) { o.layers.set(31); o.frustumCulled = false; }
        try { F.cuire(() => rendu.render(scene, camera)); } finally { for (const [o, m, f] of lot) { o.layers.mask = m; o.frustumCulled = f; } camera.layers.mask = cale; }
        await souffler(); if (!la()) return;
      }
    } finally { for (const [l, m] of lumieres) l.layers.mask = m; }
    R.soleil.shadow.needsUpdate = true; F.cuire(() => rendu.render(scene, camera)); await R.prets(); await souffler(); if (la()) R.peindre(0);
  }
  /* Les programmes les plus longs à préparer partent les premiers, sur un simple triangle : la carte graphique y travaille pendant que
     la page monte les îles. Demandés à la fin, ils faisaient attendre tout le monde. */
  const triangle = new THREE.BufferGeometry(); for (const a of ['position', 'normal']) triangle.setAttribute(a, new THREE.BufferAttribute(new Float32Array(9), 3)); /* sans normales, ce serait un autre programme */ let clair = false; const amorces = new Set();
  const amorcer = (m, semis = false) => F.cuire(() => R.rendu.compile(semis ? new THREE.InstancedMesh(triangle, m, 1) : new THREE.Mesh(triangle, m), R.camera, R.scene));
  function amorcerSols() { // le sol commun, puis celui des îles qui ont le leur (`sol` dans leur fichier)
    if (!clair) return; if (!amorces.size) { amorces.add('sol'); amorcer(solDAvance()); amorcer(mat('roche'), true); }
    for (const id of new Set(voulus)) if (!amorces.has(id)) { amorces.add(id); charger(id).then((def) => { if (la() && def.sol) amorcer(def.sol()); }).catch(() => {}); }
  }
  F.heros = new Map(); const immobile = matchMedia('(prefers-reduced-motion:reduce)').matches;
  async function modelerPions() {
    for (const e of equipes) {
      const cle = `${e.perso?.id}|${e.couleur}`; if (F.heros.has(cle)) continue; if (!la()) return;
      const h = heros(e.perso, e.couleur, e.emoji, R.camera, immobile); F.heros.set(cle, h); h.porter?.(e.equipement); F.cuire(() => R.rendu.compile(h.groupe, R.camera, R.scene)); await souffler();
    }
  }
  /* Les îles : l'équipe d'arrière-plan prend de l'avance sur leurs longs calculs, la page les monte une par une dans `stock` */
  const stock = new Map(); const taches = new Map(); let voulus = []; let montage = null; let livre = !reserve; let sonner = () => {};
  const manquants = () => { const n = new Map([...stock].map(([k, l]) => [k, l.length])); if (montage) n.set(montage, (n.get(montage) || 0) + 1); return voulus.filter((m) => { const q = n.get(m) || 0; n.set(m, q - 1); return q < 1; }); };
  function vouloir(modeles) {
    voulus = modeles; const M = manquants(); for (const [id, t] of taches) if (!M.includes(id)) { t.oublier(); taches.delete(id); }
    for (const id of M) if (!taches.has(id)) taches.set(id, commander(id, leger)); amorcerSols();
  }
  /* La prochaine à monter : celle dont le calcul est prêt ; sinon, si la partie attend, une que personne n'a commencée ; sinon la première en route */
  function prochaine(M) {
    const etat = (id) => taches.get(id)?.etat ?? 'fini'; const pretes = M.filter((id) => taches.get(id)?.recus.ile?.length); if (pretes.length) return pretes[0];
    return (presse && M.findLast((id) => etat(id) !== 'en cours')) || M.find((id) => etat(id) === 'en cours') || M[0];
  }
  async function monter(M) {
    const id = prochaine(M); const t = taches.get(id); taches.delete(id); if (M.indexOf(id) !== M.lastIndexOf(id)) taches.set(id, t ? jumelle(t) : commander(id, leger)); // deux fois la même île : un seul calcul
    montage = id; try { const c = await ileEnReserve(id, stock, souffler, t?.lire); c.relief?.finally(() => t.oublier()); return c; } catch (e) { t?.oublier(); throw e; } finally { montage = null; }
  }
  /* Les îlots sont les mêmes d'une partie à l'autre, sauf celui de l'arrivée, plus grand : l'équipe les modèle par poignées, après les îles */
  const mains = new Map(); const cleIlot = ([g, r]) => `${g}|${r}`;
  function vouloirIlots(L) { for (const P of poignees(L.filter((i) => !mains.has(cleIlot(i))))) { const t = commander('ilots', leger, P); t.faits = new Map(); for (const i of P) mains.set(cleIlot(i), t); } }
  async function volumesIlot(graine, rayon) {
    const cle = cleIlot([graine, rayon]); const t = mains.get(cle); if (!t) return null;
    while (!t.faits.has(cle)) { const d = await t.lire('ilot'); if (!d) return null; t.faits.set(d.cle, d.volumes); }
    const v = t.faits.get(cle); t.faits.delete(cle); return v;
  }
  /* Le plateau n'est pas encore tiré : une île après l'autre, celles que l'on attend encore, jusqu'à la livraison */
  async function remplir() {
    while (!livre && la()) {
      const M = manquants(); if (!M.length) { travail(false); await new Promise((f) => { sonner = f; }); travail(true); tranche = performance.now(); continue; }
      const c = await monter(M); await souffler(); confierIle(c); await souffler();
    }
  }
  function renvoyer() { for (const t of [...taches.values(), ...mains.values()]) t.oublier(); taches.clear(); mains.clear(); congedier(); }
  /* Le plateau est connu : celles qui manquent encore */
  async function completer() { const nb = plan.iles.length; for (let M = manquants(); M.length && la(); M = manquants()) { dire(0.6 * (1 - M.length / nb)); confierIle(await monter(M)); await souffler(); } }
  const confierIle = (c) => { if (la()) F.cuire(() => R.rendu.compile(c.groupe, R.camera, R.scene)); }; // le pilote prépare ses matières pendant que l'on continue
  F.garnir = (modeles) => { vouloir(modeles); if (modeles.length) vouloirIlots(Array.from({ length: 18 }, (_, i) => [i + 1, RAYON.ilot])); sonner(); };
  F.livrer = (d) => { if (livre) return; ({ board, plan, premiers = [], equipes = [] } = d); livre = true; vouloirPlan(); sonner(); };
  const vouloirPlan = () => { vouloir(plan.iles.map((i) => i.modele)); vouloirIlots(ilotsDe(plan, board)); }; if (livre) vouloirPlan();
  const avant = precedent;
  const fabrication = async () => {
    await avant; await pause(0); if (!la()) return null; travail(true); viderMemoire(); MODE.leger = !!leger; tranche = performance.now();
    R.taille(L, H, 1); R.ciel.confier(); R.confier(); await pause(4); await R.prets(4000); if (!la()) return null; R.ciel.eclairer(); await souffler(); if (!la()) return null; clair = true; amorcerSols(); await modelerPions(); await remplir(); await modelerPions(); if (la() && premiers.length) await F.instants.preparer(premiers, souffler, la, true); if (la()) await completer(); if (!la()) return null;
    const M = await creerMonde(R.scene, { board, plan, couleurDe, reserve: stock, volumesIlot }, (k) => dire(0.6 + k * 0.3), (g) => F.cuire(() => R.rendu.compile(g, R.camera, R.scene)), la, souffler); stock.clear(); renvoyer(); if (!M || !la()) return null;
    R.confier(M.continents.map((c) => c.groupe)); if (premiers.length) await F.instants.preparer(premiers, souffler, la); dire(0.94); if (!la()) return null;
    F.cuire(() => R.rendu.compile(R.scene, R.camera)); await R.prets(); dire(0.96); await envoyer((plan.gauche + plan.droite) / 2); dire(0.98); return la() ? M : null;
  };
  F.fini = fabrication().finally(() => travail(false)).catch((e) => { if (!la()) return null; throw e; }); // celui qui attend le monde reçoit l'erreur
  precedent = F.fini.then(() => {}, () => {});
  /** La partie s'ouvre : plus de pauses. */
  F.presser = (o) => { avance = o.avance || avance; vivant = o.vivant || vivant; presse = true; reveiller(); avance(dernier); };
  F.poser = (hote) => { cadre = hote; hote.prepend(el); el.removeEventListener('webglcontextlost', surPerte); };
  F.fermer = () => {
    if (ferme) return; ferme = true; reveiller(); sonner(); stock.clear(); F.heros.clear(); renvoyer(); F.instants.fermer(); four.dispose();
    try { R.scene.environment?.dispose(); R.rendu.dispose(); R.rendu.forceContextLoss(); } catch { /* contexte déjà perdu */ }
    el.remove(); viderMemoire();
  };
  return F;
}
