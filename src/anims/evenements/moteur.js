// Moteur des animations d'événements : charge la scène d'un événement et la joue sur une toile.
//
// Une SCÈNE (scenes/<cléÉvénement>.js) exporte par défaut :
//   {
//     prepare(r, opts) → etat   (facultatif) : tirages fixes avec le hasard reproductible r() ;
//                                 opts : { icone, couleur } (couleur = celle de l'équipe active, si connue)
//     dessine(c, t, etat)       : peint l'instant t (secondes depuis l'apparition) dans le repère 640 × 480
//     peinte, charger           (facultatif) : scène faite des calques d'une peinture (voir peinture.js) ; charger() → promesse
//     lueur                     (facultatif) : force du halo de lumière d'une scène peinte (défaut 0.5)
//     pose                      (facultatif) : l'instant montré en mouvement réduit / vignette (défaut 2.5 s)
//   }
// Le moteur ajoute par-dessus la « passe écran » (balayage, vignettage, reflet) : l'animation se lit
// toujours comme une image d'écran, quel que soit l'endroit où elle est montrée.
//
// Les scènes sont chargées à la demande (import dynamique) : le jeu ne télécharge que celle de
// l'événement tiré. Un événement sans scène (personnalisé) joue la scène générique, avec son emoji.
import { W, H, rng, rgba, clamp, boucle, doserFlash } from './kit.js';
import generique from './generique.js';
import { rayonnement } from './peinture.js';
import { EVENT_IMG } from '../../data/eventAssets';

const chargeurs = import.meta.glob('./scenes/*.js');
const nomDe = (p) => p.split('/').pop().replace(/\.js$/, '');
const CHEMINS = Object.fromEntries(Object.keys(chargeurs).map((p) => [nomDe(p), p]));
const cache = new Map();

/** Clés d'événements qui ont leur propre animation. */
export const CLES_ANIMEES = Object.keys(CHEMINS).sort();
export const aUneScene = (cle) => !!CHEMINS[cle];
/* Repli d'un événement intégré pas encore animé : son image d'origine, avec un lent travelling. */
const scenesImages = new Map();
function sceneImage(url) {
  let s = scenesImages.get(url);
  if (s) return s;
  const img = typeof Image === 'function' ? new Image() : null;
  s = {
    pose: 1.5,
    pret: !img,
    charge: null,
    dessine(c, t) {
      c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
      if (!img || !img.naturalWidth) return;
      const z = 1.06 + 0.05 * Math.sin(t * 0.22); const iw = img.naturalWidth; const ih = img.naturalHeight;
      const k = Math.max(W / iw, H / ih) * z;
      c.drawImage(img, W / 2 - (iw * k) / 2 + Math.sin(t * 0.17) * 10, H / 2 - (ih * k) / 2 + Math.cos(t * 0.13) * 6, iw * k, ih * k);
    },
  };
  if (img) {
    s.charge = new Promise((ok) => { img.onload = () => { s.pret = true; ok(s); }; img.onerror = () => ok(generique); });
    img.src = url;
  } else s.charge = Promise.resolve(s);
  scenesImages.set(url, s);
  return s;
}

/** La scène déjà prête pour cet événement, sinon null (il faut alors passer par chargerScene). */
export function sceneEnCache(cle) {
  if (CHEMINS[cle]) return cache.get(cle) || null;
  const url = EVENT_IMG[cle];
  if (!url) return generique;
  const s = sceneImage(url);
  return s.pret ? s : null;
}
export { generique };

/** Promesse de la scène d'un événement : la sienne, sinon son image d'origine, sinon la générique (emoji). */
export function chargerScene(cle) {
  if (!CHEMINS[cle]) {
    const url = EVENT_IMG[cle];
    if (!url) return Promise.resolve(generique);
    return sceneImage(url).charge;
  }
  if (cache.has(cle)) return Promise.resolve(cache.get(cle));
  return chargeurs[CHEMINS[cle]]()
    .then((m) => { const s = m.default || generique; return s.charger ? s.charger().then(() => s) : s; })
    .then((s) => { cache.set(cle, s); return s; })
    // calques introuvables (réseau) : l'image d'origine, sinon la générique ; on retentera à la prochaine apparition
    .catch((e) => { if (import.meta.env?.DEV) console.error('[anim événement]', cle, e); return EVENT_IMG[cle] ? sceneImage(EVENT_IMG[cle]).charge : generique; });
}

/* ───────────── Passe « écran » ───────────── */
// Deux dosages : plein pour les scènes vectorielles, léger pour les scènes peintes (leur matière se suffit, le voile la ternirait).
const DOSES = { plein: { ligne: 0.34, reflet: 0.025, bord: 0.62, debut: 0.32, barre: 0.045 }, leger: { ligne: 0.13, reflet: 0.02, bord: 0.4, debut: 0.42, barre: 0.018 } };
const motifs = new WeakMap(); // toile → motifs et dégradés déjà créés pour elle
const outils = (c) => { let o = motifs.get(c); if (!o) { o = {}; motifs.set(c, o); } return o; };
function lignes(c, dose) {
  const o = outils(c); const cle = `m${dose}`; if (o[cle]) return o[cle];
  if (typeof document === 'undefined') return null;
  const p = document.createElement('canvas'); p.width = 4; p.height = 3;
  const x = p.getContext && p.getContext('2d'); if (!x) return null;
  x.fillStyle = `rgba(0,0,0,${DOSES[dose].ligne})`; x.fillRect(0, 2, 4, 1);
  x.fillStyle = `rgba(255,255,255,${DOSES[dose].reflet})`; x.fillRect(0, 0, 4, 1);
  o[cle] = c.createPattern(p, 'repeat');
  return o[cle];
}
/** Balayage + barre de rafraîchissement + vignettage : l'image devient celle d'un écran. */
export function passeEcran(c, t, dose = 'plein') {
  const d = DOSES[dose];
  c.save();
  const m = lignes(c, dose);
  if (m) { c.fillStyle = m; c.fillRect(0, 0, W, H); }
  // barre lumineuse qui descend lentement (rafraîchissement d'un vieux moniteur)
  const y = boucle(t * 70, H + 160) - 80;
  const g = c.createLinearGradient(0, y - 60, 0, y + 60);
  g.addColorStop(0, 'rgba(180,230,255,0)'); g.addColorStop(0.5, `rgba(180,230,255,${d.barre})`); g.addColorStop(1, 'rgba(180,230,255,0)');
  c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, y - 60, W, 120);
  c.globalCompositeOperation = 'source-over';
  const o = outils(c);
  if (!o[dose]) {
    o[dose] = c.createRadialGradient(W / 2, H / 2, H * d.debut, W / 2, H / 2, H * 0.86);
    o[dose].addColorStop(0, 'rgba(0,0,0,0)'); o[dose].addColorStop(1, `rgba(0,0,0,${d.bord})`);
  }
  c.fillStyle = o[dose]; c.fillRect(0, 0, W, H);
  c.restore();
}

/** Un peintre : la scène + son état préparé (tirages fixes). dessiner(c, t) peint l'instant t, passe écran comprise. */
export function creerPeintre(scene, opts = {}) {
  const s = scene || generique;
  const etat = s.prepare ? s.prepare(rng(opts.graine ?? 7), opts) : {};
  return {
    scene: s,
    pose: s.pose ?? 2.5,
    dessiner(c, t) {
      c.save();
      // une scène qui plante ne doit pas casser la fenêtre : on avale l'erreur (sauf opts.strict, pour les tests)
      if (s.peinte) doserFlash(0.45 - 0.25 * clamp((t - 4) / 2)); // franc au premier choc, discret ensuite dans la boucle
      try { s.dessine(c, t, etat); } catch (e) { if (opts.strict) throw e; if (import.meta.env?.DEV) console.error('[anim événement]', e); }
      doserFlash(1);
      c.restore();
      if (s.peinte) rayonnement(c, s.lueur ?? 0.5);
      if (opts.ecran !== false) passeEcran(c, t, s.peinte ? 'leger' : 'plein');
      // apparition : l'écran « s'allume » (ligne blanche qui s'ouvre) pendant les 0,35 premières secondes
      if (opts.allumage !== false && t < 0.35) {
        const k = clamp(t / 0.35); const h = H * k * k;
        c.save(); c.fillStyle = '#000'; c.fillRect(0, 0, W, (H - h) / 2); c.fillRect(0, (H + h) / 2, W, (H - h) / 2);
        c.fillStyle = rgba('#dff6ff', (1 - k) * 0.9); c.fillRect(0, H / 2 - 1.5 - h / 2, W, 3); c.fillRect(0, H / 2 - 1.5 + h / 2, W, 3);
        c.restore();
      }
    },
  };
}

const reduit = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Joue une scène sur une toile du DOM, à la taille de son élément (rendu net : densité de pixels prise en compte).
 *  options : { opts (pour prepare), fige (instant figé), vitesse, depart (t de départ) }. Renvoie une fonction d'arrêt. */
export function animerToile(canvas, scene, { opts = {}, fige = null, vitesse = 1, depart = 0 } = {}) {
  const c = canvas?.getContext?.('2d');
  if (!c) return () => {};
  const peintre = creerPeintre(scene, opts);
  let k = 1; let ox = 0; let oy = 0;
  const mesurer = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cw = canvas.clientWidth || W; const ch = canvas.clientHeight || H;
    // plafond : inutile de peindre plus de ~1,6 Mpx pour une image d'écran
    const lim = Math.min(1, Math.sqrt(1600000 / (cw * ch * dpr * dpr)));
    const bw = Math.max(1, Math.round(cw * dpr * lim)); const bh = Math.max(1, Math.round(ch * dpr * lim));
    if (canvas.width !== bw) canvas.width = bw;
    if (canvas.height !== bh) canvas.height = bh;
    k = Math.max(bw / W, bh / H); ox = (bw - W * k) / 2; oy = (bh - H * k) / 2;
  };
  const peindre = (t) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, canvas.width, canvas.height);
    c.setTransform(k, 0, 0, k, ox, oy);
    peintre.dessiner(c, t);
  };
  mesurer();
  const fixe = fige != null ? fige : reduit() ? peintre.pose : null;
  let ro = null;
  if (typeof ResizeObserver === 'function') ro = new ResizeObserver(() => { mesurer(); if (fixe != null) peindre(fixe); });
  ro?.observe(canvas);
  if (fixe != null) { peindre(fixe); return () => ro?.disconnect(); }

  let visible = true; let io = null;
  if (typeof IntersectionObserver === 'function') { io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(canvas); }
  let raf = 0; let t0 = null;
  const image = (ts) => {
    if (t0 == null) t0 = ts;
    if (visible) peindre(depart + ((ts - t0) / 1000) * vitesse);
    raf = requestAnimationFrame(image);
  };
  raf = requestAnimationFrame(image);
  return () => { cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect(); };
}

/** Lecteur hors écran (texture du miroir 3D) : toile fixe 640 × 480 que l'on peint à la demande.
 *  lecteur.jouer(cle, opts) change d'événement ; lecteur.peindre(t) peint l'instant t. */
export function creerLecteurHorsEcran(largeur = W, hauteur = H) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas'); canvas.width = largeur; canvas.height = hauteur;
  const c = canvas.getContext && canvas.getContext('2d'); if (!c) return null;
  let peintre = creerPeintre(generique, {}); let cle = null; let jeton = 0;
  const k = Math.max(largeur / W, hauteur / H); const ox = (largeur - W * k) / 2; const oy = (hauteur - H * k) / 2;
  return {
    canvas,
    get cle() { return cle; },
    pose: () => peintre.pose,
    jouer(nouvelle, options = {}) {
      if (nouvelle === cle) return;
      const opts = { allumage: false, ...options }; // le miroir a sa propre apparition (tourbillon)
      cle = nouvelle; const j = ++jeton;
      const s = sceneEnCache(nouvelle);
      peintre = creerPeintre(s || generique, opts);
      if (!s) chargerScene(nouvelle).then((sc) => { if (j === jeton) peintre = creerPeintre(sc, opts); });
    },
    peindre(t) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, largeur, hauteur);
      c.setTransform(k, 0, 0, k, ox, oy);
      peintre.dessiner(c, t);
    },
  };
}
