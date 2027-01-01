// CATALOGUE DES ÎLES : toutes les îles du monde 3D dans UN SEUL fichier HTML (code, vignettes, polices embarqués),
// qui s'ouvre d'un double-clic, sans serveur ni connexion. Pour le reconstruire après avoir ajouté ou retouché une île :
//   npm run iles:catalogue        → scripts/iles/catalogue/dist/catalogue-des-iles.html (dossier ignoré par git)
// Une île neuve y apparaît d'elle-même (rubrique « Nouvelles îles ») ; la ranger ensuite dans FAMILLES (catalogue.js).
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const chemin = (id) => id.split('?')[0].replace(/\\/g, '/');

// Un fichier seul ne peut pas lancer d'ouvriers d'arrière-plan : l'équipe se déclare absente et la page calcule
// elle-même, comme le jeu le fait déjà quand le navigateur n'a pas d'ouvriers (page/equipe.js).
const sansOuvriers = () => ({
  name: 'sans-ouvriers',
  enforce: 'pre',
  transform(code, id) {
    if (!chemin(id).endsWith('/monde3d/page/equipe.js')) return null;
    const casse = "let casse = typeof Worker === 'undefined';";
    const embauche = "new Worker(new URL('./ouvrier.js', import.meta.url), { type: 'module' })";
    if (!code.includes(casse) || !code.includes(embauche)) throw new Error('page/equipe.js a changé');
    return { code: code.replace(casse, 'let casse = true;').replace(embauche, "(() => { throw new Error('sans ouvrier'); })()"), map: null };
  },
});

// Les images des objets ne servent qu'aux menus de la partie : la visite n'en montre aucune.
const sansObjets = () => ({
  name: 'sans-objets',
  enforce: 'pre',
  load(id) {
    if (!chemin(id).endsWith('/src/logic/itemAssets.js')) return null;
    return 'export const ITEM_ASSET_KEYS = []; export const setImg = () => null; export const setPieceImgs = () => []; export const assetUrl = () => null; export const itemImg = () => null; export const rarityRing = () => ({});';
  },
});

// Les pions en volume savent porter les pièces 3D des joueurs (page/heros.js charge menus/inventaire/pion-vetu.js) ;
// la visite n'équipe personne, et ce chargement embarquerait tout le catalogue des objets et ses images (~65 Mo).
const sansPiecesPortees = () => ({
  name: 'sans-pieces-portees',
  enforce: 'pre',
  load(id) {
    if (!chemin(id).endsWith('/monde3d/menus/inventaire/pion-vetu.js')) return null;
    return 'export async function vetir() {}';
  },
});

// Les cartes de hasard du plateau 3D jouent les animations peintes des événements (tour/volumes/hasards.js) ; une page
// seule embarquerait les 56 scènes et leurs peintures (~60 Mo) pour une visite qui n'en tire aucune. Sans lecteur, la carte
// se rabat sur son image, comme dans un navigateur qui ne sait pas dessiner hors de l'écran.
const sansAnimations = () => ({
  name: 'sans-animations',
  enforce: 'pre',
  load(id) {
    if (!chemin(id).endsWith('/src/anims/evenements/moteur.js')) return null;
    return ['export const CLES_ANIMEES = [];', 'export const aUneScene = () => false;', 'export const sceneEnCache = () => null;',
      'export const generique = null;', 'export const chargerScene = () => Promise.resolve(null);', 'export const passeEcran = () => {};',
      'export const creerPeintre = () => null;', 'export const animerToile = () => () => {};', 'export const creerLecteurHorsEcran = () => null;'].join('\n');
  },
});

// L'habillage du jeu déclare toutes ses images : la visite n'emploie que la plaque du nom et le bois des boutons.
const GARDEES = ['--h-plaque', '--h-or', '--h-bois', '--h-bois3']; // --h-or : sans elle, les boutons perdent leur cadre
const habillageUtile = () => ({
  name: 'habillage-utile',
  enforce: 'pre',
  transform(code, id) {
    if (!chemin(id).endsWith('/monde3d/hud/habit.css')) return null;
    return { code: code.replace(/^\s*(--[hi]-[\w-]+):url\([^)]*\);\s*$/gm, (ligne, nom) => (GARDEES.includes(nom) ? ligne : '')), map: null };
  },
});

export default defineConfig({
  root: import.meta.dirname,
  base: './',
  cacheDir: resolve(import.meta.dirname, '../../../node_modules/.vite-catalogue'), // hors du dépôt
  plugins: [sansOuvriers(), sansObjets(), sansPiecesPortees(), sansAnimations(), habillageUtile(), viteSingleFile()],
  css: { postcss: { plugins: [] } },
  build: { target: 'esnext', outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 100000, reportCompressedSize: false,
    rollupOptions: { input: resolve(import.meta.dirname, 'catalogue-des-iles.html') } },
});
