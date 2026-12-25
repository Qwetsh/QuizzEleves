// Images du choix des pouvoirs, et l'horloge qui les anime.
// Une « planche » range toutes les images d'une animation dans une seule grille :
//   objet-<pouvoir>.webp : 6 × 6, un tour complet ;
//   heros/<id>.webp : 5 × 5, 16 images d'attente (lues en aller-retour) puis 9 de joie
//   (l'écharpe y est blanche) ;
//   heros/<id>-echarpe.webp : la même grille, un pochoir qui dit où est l'écharpe ;
//   on y multiplie la couleur de l'équipe, sans toucher aux ombres.
import { characterById, defaultCharacterFor } from '../../data/characters';
import { decoupe } from './decoupe';

const parNom = (g) => Object.fromEntries(Object.entries(g).map(([p, u]) => [p.split('/').pop().replace(/\.webp$/, ''), u]));
export const IMG = parNom(import.meta.glob('../../assets/pouvoirs/*.webp', { eager: true, query: '?url', import: 'default' }));
const HEROS = parNom(import.meta.glob('../../assets/pouvoirs/heros/*.webp', { eager: true, query: '?url', import: 'default' }));

const TOUR = 36, REPOS = 16, JOIE = 9;
export const dodo = (ms) => new Promise((r) => { setTimeout(r, ms); });

// ---------- chargement ----------
const images = {};
const ouvre = (url) => (images[url] ??= new Promise((ok, non) => {
  const i = new Image();
  i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i));
  i.onerror = () => { delete images[url]; non(new Error(url)); };
  i.src = url;
}));
export const charge = (...noms) => Promise.all(noms.map((n) => ouvre(IMG[n]).catch(() => null)));

// Dans la page, une image par une image : plus lent, mais marche partout.
async function ici({ url, pochoir, ...reste }) {
  const [p, m] = await Promise.all([ouvre(url), pochoir ? ouvre(pochoir) : null]);
  delete images[url]; delete images[pochoir];
  return decoupe(p, m, reste, (width, height) => Object.assign(document.createElement('canvas'), { width, height }), () => dodo(8));
}

const lit = async (url) => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url);
  return r.blob();
};

// Le fil à part. S'il refuse de démarrer ou reste muet, la page prend le relais.
const DEMARRE = 1500, MUET = 5000;
let fil = null, eveille = false, dernier = 0, guet = 0;
const attentes = new Map();
function panne() {
  fil?.terminate?.();
  fil = false;
  clearTimeout(guet);
  for (const [, a] of attentes) a.repli();
  attentes.clear();
}
const surveille = () => { clearTimeout(guet); if (attentes.size) guet = setTimeout(panne, eveille ? MUET : DEMARRE); };
function ouvreFil() {
  fil = false;
  if (typeof OffscreenCanvas === 'undefined' || typeof createImageBitmap === 'undefined') return;
  try {
    fil = new Worker(new URL('./decoupe.worker.js', import.meta.url), { type: 'module' });
    fil.onerror = panne;
    fil.onmessage = ({ data }) => {
      eveille = true;
      const a = attentes.get(data.id);
      attentes.delete(data.id);
      surveille();
      if (data.erreur) a?.repli(); else a?.ok(data.images);
    };
  } catch { fil = false; }
}
async function envoie(demande) {
  if (fil === null) ouvreFil();
  if (!fil) return ici(demande);
  const { url, pochoir, ...reste } = demande;
  let fichiers;
  try { fichiers = await Promise.all([lit(url), pochoir ? lit(pochoir) : null]); } catch { return ici(demande); }
  if (!fil) return ici(demande); // tombé en panne pendant la lecture
  return new Promise((ok, non) => {
    const id = ++dernier;
    attentes.set(id, { ok, repli: () => ici(demande).then(ok, non) });
    fil.postMessage({ id, planche: fichiers[0], pochoir: fichiers[1], ...reste });
    surveille();
  });
}

// Planches découpées, gardées le temps de l'écran. Chacune pèse une dizaine de Mo une
// fois dépliée : passé la limite, la plus anciennement demandée est oubliée (un héros
// affiché garde les siennes).
const decoupees = new Map();
let limite = 40;
export const limitePlanches = (n) => { limite = n; };
function planche(cle, demande) {
  if (decoupees.has(cle)) { const p = decoupees.get(cle); decoupees.delete(cle); decoupees.set(cle, p); } else {
    const p = envoie(demande);
    p.then((t) => { p.images = t; }, () => decoupees.delete(cle));
    decoupees.set(cle, p);
    if (decoupees.size > limite) decoupees.delete(decoupees.keys().next().value);
  }
  return decoupees.get(cle);
}
export const oublie = () => decoupees.clear();

export const idHeros = (team, index) => (characterById(team?.character) || characterById(defaultCharacterFor(index))).id;
export const plancheHeros = (id, couleur, taille = 1) => planche(`${id}|${couleur}|${taille}`, { url: HEROS[id], pochoir: HEROS[`${id}-echarpe`], cotes: 5, n: REPOS + JOIE, couleur, taille });
export const plancheObjet = (k) => planche(k, { url: IMG[`objet-${k}`], cotes: 6, n: TOUR });

// Le menu l'appelle dès qu'une cassette est posée : tout est là après le zoom.
export const premieres = (cles) => Promise.all([charge('ciel', 'ile-heros', ...cles.map((k) => `ile-${k}`)), ...cles.map((k) => plancheObjet(k).catch(() => {}))]);
export const prechauffe = () => { import('./ChoixPouvoirs').then((m) => m.prepare()).catch(() => {}); };

// ---------- horloge : une seule boucle, à l'arrêt quand rien ne bouge ----------
const vives = new Set();
let tourne = 0;
function boucle() {
  const t = performance.now();
  for (const f of vives) if (f(t) === false) vives.delete(f);
  tourne = vives.size ? requestAnimationFrame(boucle) : 0;
}
function anime(f) {
  vives.add(f);
  if (!tourne) tourne = requestAnimationFrame(boucle);
  return () => vives.delete(f);
}

export function dessine(toile, image) {
  if (!toile || !image || toile.vue === image) return;
  if (toile.width !== image.width || toile.height !== image.height) { toile.width = image.width; toile.height = image.height; }
  const x = toile.getContext('2d');
  x.clearRect(0, 0, toile.width, toile.height);
  x.drawImage(image, 0, 0);
  toile.vue = image;
}

// Objet : `n` tours en `ms`, de plus en plus lents.
export function tourneObjet(toile, k, ms = 1300, n = 1) {
  const t36 = decoupees.get(k)?.images;
  if (!toile || !t36 || (toile.finTour && performance.now() < toile.finTour)) return;
  const a = performance.now();
  toile.finTour = a + ms * 0.8;
  anime((t) => {
    if (!toile.isConnected) return false;
    const x = Math.min(1, (t - a) / ms);
    dessine(toile, t36[Math.round((1 - (1 - x) ** 3) * TOUR * n) % TOUR]);
    return x < 1;
  });
}

// Héros : renvoie { saute, arrete }.
export function animeHeros(toile, trames, fixe = false) {
  let joie = 0;
  dessine(toile, trames[0]);
  if (fixe) return { saute() {}, arrete() {} };
  const arrete = anime((t) => {
    const j = joie ? (t - joie) / 1100 : 2, k = Math.floor(t / 85) % (2 * REPOS - 2);
    dessine(toile, trames[j < 1 ? REPOS + Math.min(JOIE - 1, Math.floor(j * JOIE)) : k < REPOS ? k : 2 * REPOS - 2 - k]);
    return true;
  });
  return { saute() { joie = performance.now(); }, arrete };
}
