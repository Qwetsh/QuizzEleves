// Logique de l'inventaire, commune aux deux habillages (fenêtre classique et bivouac du
// Monde 3D) : équipe concernée, cases, gestes et fiche ouverte. Le glisser-déposer reste à
// chaque habillage, il dépend de ce qui est à l'écran.
//
// `dock` (mode « jeu en ligne ») : inventaire PRIVÉ de MON équipe (dock.teamIdx), ouvert
// localement ; les gestes partent en intents d'équipe (dock.dispatch) et l'hôte tranche.
// Sans `dock` : l'équipe active, au tableau.
import { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { useGameStore } from '../../store/gameStore';
import { ITEMS, SLOT_KEYS, emptyEquipment } from '../../data/items';
import { ENCHANT_CAP_PER_PIECE } from '../../data/enchantPalette';
import { metierAllows } from '../../logic/metier';
import { isValidMove, normalizeBag, cellKey, cellN, cellEnchants, sellPrice } from '../../store/itemHandlers';

export const EMPLACEMENTS = SLOT_KEYS;   // coiffe, armure, bottes, accessoire (feet)
const RIEN_PORTE = emptyEquipment();

// Une case s'appelle 'bag:0'..'bag:11' ou 'equip:<emplacement>' (head | body | boots | feet)
const estSac = (k) => k.startsWith('bag:');
const rang = (k) => +k.slice(4);
const place = (k) => k.slice(6);

// Contenu lisible d'une case : { k, itemKey, item, n, enchants, prix } (item null si vide)
export function decrireCase(k, brut) {
  const itemKey = cellKey(brut); // normalise les instances enchantées → clé string
  const item = ITEMS[itemKey] || null;
  return { k, itemKey, item, n: item ? cellN(brut) : 0, enchants: cellEnchants(brut), prix: item ? sellPrice(item) : 0 };
}

// Pourquoi l'équipe active ne peut pas utiliser d'objet : 'fini' | 'attente' (un dé, une
// question ou un effet est en cours) | 'objets' (consommables bloqués) | null. Mêmes gardes que
// useConsumable, qui reste seul juge.
export function blocageUsage(s) {
  if (s.finished) return 'fini';
  if (s.rolling || s.showQuestion || s.showEvent || s.showFight || s.pendingActions) return 'attente';
  return s.teams?.[s.currentTeam]?.consumablesBlockedTurns > 0 ? 'objets' : null;
}

// Les gestes, sans React. Tous lisent l'état du moment, pas celui du dernier rendu : un glisser
// dure, et l'équipe peut changer entre-temps.
export function gestesInventaire(dock = null) {
  const etat = () => useGameStore.getState();
  const equipe = () => { const s = etat(); return s.teams[dock ? dock.teamIdx : s.currentTeam]; };

  const peutDeplacer = (de, vers) => { const t = equipe(); return !!t && isValidMove(t, de, vers); };
  // En ligne, `true` veut dire « demandé » : la case ne change qu'au retour de l'hôte.
  const deplacer = (de, vers) => {
    if (!peutDeplacer(de, vers)) return false;
    if (dock) dock.dispatch('moveItem', { from: de, to: vers });
    else etat().moveInventoryItem(de, vers);
    return true;
  };
  const equiper = (i) => {
    const item = ITEMS[cellKey(normalizeBag(equipe()?.bag)[i])];
    return EMPLACEMENTS.includes(item?.slot) && deplacer(`bag:${i}`, `equip:${item.slot}`);
  };
  // Sans case précisée : la première libre. false si le sac est plein.
  const retirer = (slot, i = normalizeBag(equipe()?.bag).indexOf(null)) => i >= 0 && deplacer(`equip:${slot}`, `bag:${i}`);

  // En ligne, `i` désigne la case exacte : deux parchemins gravés portent la même clé.
  const utiliser = (k, itemKey) => {
    if (dock) dock.dispatch('turnUseConsumable', { key: itemKey, i: rang(k) });
    else etat().useConsumable(rang(k));
  };
  const vendre = (k, itemKey) => {
    if (dock) dock.dispatch(estSac(k) ? 'sellBag' : 'sellEquip', estSac(k) ? { key: itemKey, i: rang(k) } : { slot: place(k) });
    else if (estSac(k)) etat().sellBagItem(rang(k));
    else etat().sellEquipment(place(k));
  };

  // Poser un parchemin gravé directement sur une pièce portée (Monde 3D). Le classique passe
  // par « Utiliser » puis EnchantPickerModal ; la règle appliquée est la même (enchantWith).
  const peutEnchanter = (i, slot) => {
    const s = etat(); const t = equipe();
    const brut = normalizeBag(t?.bag)[i]; const parchemin = ITEMS[cellKey(brut)];
    if (parchemin?.family !== 'parchment' || !metierAllows(s.extensions, t, 'enchant')) return false;
    if (!dock && blocageUsage(s)) return false;
    const effets = cellEnchants(brut).length || (parchemin.enchant ? 1 : 0);
    const piece = t.equipment?.[slot];
    return effets > 0 && !!ITEMS[cellKey(piece)] && cellEnchants(piece).length + effets <= ENCHANT_CAP_PER_PIECE;
  };
  const enchanter = (i, slot) => {
    if (!peutEnchanter(i, slot)) return false;
    if (dock) dock.dispatch('enchant', { key: cellKey(normalizeBag(equipe().bag)[i]), i, slot });
    else {
      // Le choix de la pièce est déjà fait : on ouvre et on referme le sélecteur d'un seul trait.
      useGameStore.setState({ showEnchantPicker: { bagIndex: i, slots: [slot] } });
      etat().chooseEnchantSlot(slot);
    }
    return true;
  };

  return { peutDeplacer, deplacer, equiper, retirer, utiliser, vendre, peutEnchanter, enchanter };
}

export function useInventaire(dock = null) {
  const showInventory = useGameStore((s) => s.showInventory);
  const closeInventory = useGameStore((s) => s.closeInventory);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const blocage = useGameStore(blocageUsage);

  const ouvert = dock ? dock.open : showInventory;
  const teamIdx = dock ? dock.teamIdx : currentTeam;
  const fermer = dock ? dock.onClose : closeInventory;
  // En dock, « utiliser » un consommable n'a de sens que pendant MON tour
  // (intent turnUseConsumable, gardé côté hôte).
  const monTour = !dock || dock.teamIdx === currentTeam;

  // Fiche ouverte sur un objet : { cellKey, itemKey, enchants, ...position éventuelle }
  const [fiche, setFiche] = useState(null);
  useEffect(() => { if (!ouvert) setFiche(null); }, [ouvert]);

  const team = ouvert ? teams[teamIdx] : null;
  const equipment = team?.equipment || RIEN_PORTE;
  const bag = normalizeBag(team?.bag);
  const portes = EMPLACEMENTS.map((slot) => ({ slot, ...decrireCase('equip:' + slot, equipment[slot]) }));
  const sac = bag.map((c, i) => ({ i, ...decrireCase('bag:' + i, c) }));
  const lireCase = (k) => (estSac(k) ? sac[rang(k)] : portes.find((c) => c.slot === place(k)));

  const gestes = gestesInventaire(dock);

  const ouvrirFiche = (k, position) => {
    const c = lireCase(k);
    if (c?.item) setFiche({ cellKey: k, itemKey: c.itemKey, enchants: c.enchants, ...position });
  };
  const fermerFiche = () => setFiche(null);

  const utiliserFiche = (f) => {
    // Fermer la carte d'info AVANT d'ouvrir l'éventuel sélecteur de cible :
    // useConsumable peut ouvrir showTargetPicker de façon synchrone (moteur
    // d'effets), et la modale de ciblage (abonnée au store via
    // useSyncExternalStore) se rendrait sinon avant que ce setState local ne
    // soit appliqué — d'où une superposition visible. flushSync garantit
    // l'ordre : carte fermée, puis picker.
    flushSync(() => setFiche(null));
    gestes.utiliser(f.cellKey, f.itemKey);
  };
  const vendreFiche = (f) => { setFiche(null); gestes.vendre(f.cellKey, f.itemKey); };

  return {
    ouvert, fermer, team, teamIdx, enLigne: !!dock, monTour, blocage,
    portes, sac, lireCase,
    fiche, ouvrirFiche, fermerFiche, vendreFiche,
    utiliserFiche: monTour ? utiliserFiche : null, // null : le bouton « Utiliser » disparaît
    ...gestes,
  };
}
