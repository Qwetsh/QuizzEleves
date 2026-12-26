/* PRÉPARATION À L'AVANCE : chaque menu 3D est fabriqué avant d'être demandé, un par un, quand personne ne
   regarde le plateau (une question, un coffre, un événement le couvre) ou quand rien ne bouge depuis un moment.
   La fabrication arrête l'image une fraction de seconde : jamais pendant un lancer ni un déplacement. */
import { useGameStore } from '../../store/gameStore';
import { extOn } from '../../extensions/registry';
import { craftEnabledFor } from '../../logic/metier';
import { heroDe } from '../tour/Equipe';
import { FICHE } from '../tour/Gemmes';

const metier = (quoi) => (s) => s.teams.some((t) => craftEnabledFor(s.extensions, t, quoi));
const LIEUX = import.meta.glob(['./metiers.js', './boutique.js', './inventaire.js', './forge.js', './alchimie.js', './autel.js', './sorts.js', './arene.js', './troc.js']);
const MENUS = [ // dans l'ordre où une partie les demande
  { id: 'metiers', utile: (s) => extOn(s.extensions, 'metier') && s.teams.some((t) => !t.metier) },
  { id: 'boutique', utile: (s) => s.itemsEnabled?.() },
  { id: 'arene', utile: (s) => s.teams.length > 1 }, // un duel peut tomber à chaque tour
  { id: 'inventaire', utile: (s) => s.itemsEnabled?.() },
  { id: 'forge', utile: metier('forge') },
  { id: 'alchimie', utile: metier('alchemy') },
  { id: 'autel', utile: metier('enchant') },
  { id: 'sorts', utile: (s) => extOn(s.extensions, 'magic') },
  { id: 'troc', utile: (s) => s.connectionMode === 'online' && s.teams.length > 1 && (extOn(s.extensions, 'trade') || extOn(s.extensions, 'diplomacy')) }, // le troc n'a de fenêtre qu'en ligne
];
// Les objets qui surgissent pendant un tour (coffre, miroir, pions sur leur stèle…) : petits, donc un à la fois
const objets = (s) => [
  ...(s.teams.some((t) => !t.starterChestOpened) && s.itemsEnabled?.() ? [['coffre', { etat: 'ferme' }]] : []), ['de', {}], ['miroir', { ouvert: 0 }], ...s.teams.map((t) => ['pion', heroDe(t)]), ['epees', {}],
  ...(s.itemsEnabled?.() ? [['echoppe', {}]] : []), ...[...new Set(s.teams.flatMap((t) => Object.keys(t.powers || {})))].map((cle) => ['gemme', { cle, couleur: FICHE[cle] || '#ffd27a' }]), ['piles', { n: 10 }], ['piege', {}], ['rouleau', {}], ['confettis', {}],
  ['pieces', { lots: [] }], ['double', {}], ['sablier', {}], ['sablier', { remonte: true }], ['sceau', { ton: 'malus', couleur: '#8745d4', icone: '' }], ['sceau', { ton: 'buff', couleur: '#3bd07a', icone: '' }],
  ...(extOn(s.extensions, 'magic') ? ['cast', 'fizzle'].map((issue) => ['incantation', { issue, runes: [], couleur: '#8745d4', icone: '✨', debut: 0 }]) : []),
];
/** Ce que la première image d'une partie montre déjà : à préparer avec le monde. */
export const premiersObjets = (s) => objets(s).filter(([g]) => g === 'coffre');
const COUVERT = ['showStarterChest', 'showQuestion', 'showEvent', 'showFight', 'lootReveal', 'showShopPrompt', 'hackOverlay'];
const BOUGE = (s) => !!(s.movePath?.length || s.showDiceModal || s.awaitingChoice || s.showTilePicker);

export function preparerMenus(theatre, instants, { couvert = 1500, calme = 8000, souffle = 2500 } = {}) {
  if (!theatre?.prechauffer) return () => {};
  const faits = new Set(); const prets = new Set(); const cleObjet = ([g, v]) => `${g}|${v.perso?.id ?? ''}|${v.couleur ?? ''}|${v.cle ?? ''}|${v.remonte ?? ''}|${v.issue ?? ''}`; let depuis = Date.now(); let cache = false; let occupe = false; let fini = false; let pause = 0;
  const oublier = useGameStore.subscribe((s) => { const c = COUVERT.some((k) => s[k]); if (c !== cache || !c) depuis = Date.now(); cache = c; });
  cache = COUVERT.some((k) => useGameStore.getState()[k]);
  const horloge = setInterval(async () => {
    const s = useGameStore.getState(); const t = Date.now();
    if (occupe || t < pause || theatre.actif || BOUGE(s) || t - depuis < (cache ? couvert : calme)) return;
    const o = instants && objets(s).find((x) => !prets.has(cleObjet(x)));
    if (o) { occupe = true; prets.add(cleObjet(o)); try { await instants.preparer([o]); } catch (e) { console.warn('[instants 3D] préparation remise à plus tard', o[0], e); } occupe = false; return; }
    const m = MENUS.find((x) => !faits.has(x.id) && x.utile(s)); if (!m) return;
    occupe = true; faits.add(m.id);
    try { const D = (await LIEUX[`./${m.id}.js`]()).default; if (!fini && !theatre.actif && !BOUGE(useGameStore.getState())) await theatre.prechauffer(D, s.teams); else faits.delete(m.id); }
    catch (e) { console.warn('[menus 3D] préparation remise à plus tard', m.id, e); } // il sera fabriqué, ou remplacé, à l'ouverture
    occupe = false; pause = Date.now() + souffle;
  }, 500);
  return () => { fini = true; clearInterval(horloge); oublier(); };
}
