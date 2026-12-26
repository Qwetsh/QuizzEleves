/* L'ATELIER : fabrique le monde (îles, chemins, matières, premiers objets) sans le montrer. Il peut donc travailler pendant que l'on
   choisit les pouvoirs (preparation.js), dans les moments calmes, puis finir d'une traite quand la partie s'ouvre.
   scene.js reçoit l'atelier, pose sa toile dans le cadre du plateau et y ajoute caméra, gestes et pions. */
import { THREE, MODE } from '../socle/index.js';
import { viderMemoire } from '../socle/memoire.js';
import { creerRendu } from '../socle/rendu.js';
import { creerMonde, ileEnReserve } from './monde.js';
import { creerInstants } from '../tour/instants.js';

const pause = (ms = 0) => new Promise((f) => setTimeout(f, ms));
let precedent = Promise.resolve(); // un seul monde à la fois : réglages et formes partagées sont communs à toute la page

/**
 * @param premiers objets de tour à préparer d'office ([[genre, v], …]) : ceux que la première image montre
 * @param reserve  vrai : le plateau n'est pas encore tiré ; garnir(modèles) fabrique des îles d'avance, livrer({ board, plan, premiers }) donne le plateau
 * @param travail  (oui) => {} : prévient quand la fabrication travaille ou s'arrête
 * @param calme    () => promesse : attend un moment calme entre deux morceaux (absent : on enchaîne)
 */
export function fabriquer({ board, plan, couleurDe, leger, premiers = [], L = 1280, H = 720, calme = null, reserve = false, travail = () => {} }) {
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
  const stock = new Map(); let voulus = []; let livre = !reserve; let sonner = () => {};
  /* Le plateau n'est pas encore tiré : une île après l'autre, celles que l'on attend encore, jusqu'à la livraison */
  async function remplir() {
    while (!livre && la()) {
      const restent = new Map([...stock].map(([k, l]) => [k, l.length])); const id = voulus.find((m) => { const n = restent.get(m) || 0; restent.set(m, n - 1); return n < 1; });
      if (!id) { travail(false); await new Promise((f) => { sonner = f; }); travail(true); tranche = performance.now(); continue; }
      const c = await ileEnReserve(id, stock, souffler); await souffler(); if (la()) F.cuire(() => R.rendu.compile(c.groupe, R.camera, R.scene)); await souffler();
    }
  }
  F.garnir = (modeles) => { voulus = modeles; sonner(); };
  F.livrer = (d) => { if (livre) return; ({ board, plan, premiers = [] } = d); livre = true; sonner(); };
  const avant = precedent;
  const fabrication = async () => {
    await avant; await pause(0); if (!la()) return null; travail(true); viderMemoire(); MODE.leger = !!leger; tranche = performance.now();
    R.taille(L, H, 1); R.ciel.confier(); R.confier(); await pause(4); await R.prets(4000); if (!la()) return null; R.ciel.eclairer(); await souffler(); await remplir(); if (!la()) return null;
    const M = await creerMonde(R.scene, { board, plan, couleurDe, reserve: stock }, (k) => dire(k * 0.9), (g) => F.cuire(() => R.rendu.compile(g, R.camera, R.scene)), la, souffler); stock.clear(); if (!M || !la()) return null;
    R.confier(M.continents.map((c) => c.groupe)); if (premiers.length) await F.instants.preparer(premiers, souffler, la); dire(0.94); if (!la()) return null;
    F.cuire(() => R.rendu.compile(R.scene, R.camera)); await R.prets(); dire(0.96); await envoyer((plan.gauche + plan.droite) / 2); dire(0.98); return la() ? M : null;
  };
  F.fini = fabrication().finally(() => travail(false)).catch((e) => { if (!la()) return null; throw e; }); // celui qui attend le monde reçoit l'erreur
  precedent = F.fini.then(() => {}, () => {});
  /** La partie s'ouvre : plus de pauses. */
  F.presser = (o) => { avance = o.avance || avance; vivant = o.vivant || vivant; presse = true; reveiller(); avance(dernier); };
  F.poser = (hote) => { cadre = hote; hote.prepend(el); el.removeEventListener('webglcontextlost', surPerte); };
  F.fermer = () => {
    if (ferme) return; ferme = true; reveiller(); sonner(); stock.clear(); F.instants.fermer(); four.dispose();
    try { R.scene.environment?.dispose(); R.rendu.dispose(); R.rendu.forceContextLoss(); } catch { /* contexte déjà perdu */ }
    el.remove(); viderMemoire();
  };
  return F;
}
