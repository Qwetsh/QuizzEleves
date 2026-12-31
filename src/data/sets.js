// Sets d'équipement : un objet peut appartenir à un set (item.set = clé). Quand
// une équipe porte 2, 3 puis 4 pièces du même set (une par emplacement : coiffe,
// armure, bottes, accessoire), elle gagne des BONUS par palier : bonus2, bonus3, bonus4.
// `size` (2, 3 ou 4, défaut 3) = nombre de pièces du set ; un palier au-delà de la taille ne s'applique jamais.
// Un palier vide est simplement sauté (ex. set à 4 pièces en 2/4 : bonus3 vide). Paliers lus par setTiers() (itemEffects.js).
// Les 5 sets de base ont 4 pièces (coiffe, armure, bottes, accessoire) et deux paliers : 2 et 4.
// Les bonus sont des effets
// (passifs ou déclencheurs, même schéma que les objets, cf. effectEngine.js)
// injectés dans getEffectValue / equipTriggerActions via activeSetEffects().
//
// MUTABLE : balanceConfig applique d'éventuels overrides d'éditeur (ov.sets)
// en mutant cet objet en place (comme POWERS/LOOT). Le jeu lit toujours SETS.
//
// Raccourcis d'effets pour rester lisible.
const gain = (n) => ({ action: 'money', mode: 'gain', target: 'self', n, unit: 'flat' });

export const SETS = {
  nature: {
    name: 'Tenue de la Nature', name_en: 'Nature Garb', icon: '🌿', color: '#779313', size: 4,
    // 2 pièces : +3s au temps de réponse
    bonus2: [{ type: 'timerBonus', value: 3 }],
    // 4 pièces : à chaque bonne réponse en SVT, +5 pièces
    bonus4: [{ kind: 'trigger', on: 'correct', subject: 'svt', do: [gain(5)] }],
  },
  marchand: {
    name: 'Panoplie du Marchand', name_en: "Merchant's Set", icon: '💰', color: '#c79120', size: 4,
    bonus2: [{ type: 'moneyPerCorrect', value: 2 }],
    // 4 pièces : −50% d'impôts/taxes et +25% de chance de looter un consommable
    bonus4: [{ type: 'taxReduction', value: 50 }, { type: 'lootBonusConsumable', value: 25 }],
  },
  explorateur: {
    name: "Set de l'Explorateur", name_en: "Explorer's Set", icon: '🧭', color: '#579b9a', size: 4,
    // 2 pièces : recul subi réduit de 1 case
    bonus2: [{ type: 'reculReduction', value: 1 }],
    // 4 pièces : immunité Tempête + à chaque bonne réponse, avance d'1 case
    bonus4: [{ type: 'tempeteImmune', value: 1 }, { kind: 'trigger', on: 'correct', do: [{ action: 'move', target: 'self', dir: 'forward', n: 1 }] }],
  },
  sage: {
    name: 'Habit du Sage', name_en: "Sage's Attire", icon: '🦉', color: '#3160a5', size: 4,
    // 2 pièces : l'Indice élimine 1 mauvaise réponse de plus à chaque question
    bonus2: [{ type: 'indiceBoost', value: 1 }],
    // 4 pièces : +5s au timer et +2 pièces par bonne réponse
    bonus4: [{ type: 'timerBonus', value: 5 }, { type: 'moneyPerCorrect', value: 2 }],
  },
  duelliste: {
    name: 'Armure du Duelliste', name_en: "Duelist's Armor", icon: '⚔️', color: '#8a1f2e', size: 4,
    // 2 pièces : +3 pièces volées en duel
    bonus2: [{ type: 'fightStealBonus', value: 3 }],
    // 4 pièces : quand je gagne un duel, loot un consommable ; anti-vol −50%
    bonus4: [{ type: 'stealProtection', value: 50 }, { kind: 'trigger', on: 'fightWin', do: [{ action: 'loot', category: 'consumable' }] }],
  },
};

// Champs d'un set modifiables par l'éditeur d'équilibrage (overrides).
export const SET_EDITABLE = ['name', 'bonus2', 'bonus3', 'bonus4'];
// Paliers possibles (nombre de pièces portées). 4 = un objet du set dans chacun des 4 emplacements.
export const SET_TIER_COUNTS = [2, 3, 4];
