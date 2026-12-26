// Logique de la boutique, partagée par la fenêtre classique (ShopModal) et l'échoppe en 3D
// (monde3d/menus/Boutique3D). `dock` (jeu en ligne) : boutique PRIVÉE de mon équipe, chaque achat
// part en intent d'équipe. Sans `dock` : équipe active, commandes directes du store.
import { useGameStore } from '../../store/gameStore';
import { POWERS } from '../../data/powers';
import { ITEMS } from '../../data/items';
import { BAG_SIZE } from '../../store/itemHandlers';
import { extOn } from '../../extensions/registry';

export function useBoutique(dock = null) {
  const showShopState = useGameStore((s) => s.showShop);
  const closeShop = useGameStore((s) => s.closeShop);
  const buyPowerCharge = useGameStore((s) => s.buyPowerCharge);
  const upgradePowerLevel = useGameStore((s) => s.upgradePowerLevel);
  const buyNewPower = useGameStore((s) => s.buyNewPower);
  const buyItem = useGameStore((s) => s.buyItem);
  const shopStock = useGameStore((s) => s.shopStock);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const masteryOn = useGameStore((s) => extOn(s.extensions, 'mastery'));

  const showShop = dock ? dock.open : showShopState;
  const teamIdx = dock ? dock.teamIdx : currentTeam;
  const team = showShop ? teams[teamIdx] : null;
  const marcheNoir = !!(!dock && typeof showShop === 'object' && showShop?.marcheNoir);
  const stock = (marcheNoir ? showShop.stock : shopStock) || [];

  return {
    ouvert: !!(showShop && team), team, teamIdx, masteryOn, marcheNoir,
    remise: marcheNoir ? (showShop.discount ?? 1) : 1,
    stock,
    // Vitrine normale : on sépare consommables et équipements.
    consoStock: stock.filter((k) => ITEMS[k]?.slot === 'consumable'),
    equipStock: stock.filter((k) => ITEMS[k] && ITEMS[k].slot !== 'consumable'),
    ownedPowers: team ? Object.entries(team.powers || {}).filter(([key]) => POWERS[key]) : [],
    unownedPowers: team ? Object.entries(POWERS).filter(([key]) => !team.powers?.[key]) : [],
    fermer: dock ? dock.onClose : closeShop,
    acheter: dock ? (key) => dock.dispatch('buyItem', { key }) : buyItem,
    charger: dock ? (key) => dock.dispatch('buyPowerCharge', { key }) : buyPowerCharge,
    ameliorer: dock ? (key) => dock.dispatch('upgradePower', { key }) : upgradePowerLevel,
    debloquer: dock ? (key) => dock.dispatch('buyPower', { key }) : buyNewPower,
  };
}

/** Prix d'un objet, remise du Marché noir comprise. */
export const prixObjet = (item, remise = 1) => (remise < 1 ? Math.max(1, Math.round(item.price * remise)) : item.price);

/** Où ira l'objet acheté : 'porte' (emplacement libre), 'sac', ou 'plein' (sac plein). */
export function destination(team, item) {
  const occupe = item.slot !== 'consumable' && !!team.equipment?.[item.slot];
  if (item.slot !== 'consumable' && !occupe) return 'porte';
  return (team.bag || []).filter(Boolean).length >= BAG_SIZE ? 'plein' : 'sac';
}
