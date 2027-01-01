// Sets d'équipement : un objet peut appartenir à un set (item.set = clé). Quand
// une équipe porte 2, 3 puis 4 pièces du même set (une par emplacement : coiffe,
// armure, bottes, accessoire), elle gagne des BONUS par palier : bonus2, bonus3, bonus4.
// `size` (2, 3 ou 4, défaut 3) = nombre de pièces du set ; un palier au-delà de la taille ne s'applique jamais.
// Un palier vide est simplement sauté (ex. set à 4 pièces en 2/4 : bonus3 vide). Paliers lus par setTiers() (itemEffects.js).
// Les sets du code ont 4 pièces (coiffe, armure, bottes, accessoire) et deux paliers : 2 et 4.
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
  // --- Sets à thème (2027-01) : pièces sculptées dans src/monde3d/objets/familles/set-<nom>.js ---
  viking: {
    name: 'Équipement du Jarl', name_en: "Jarl's Gear", icon: '🪓', color: '#4f6d8c', size: 4,
    // 2 pièces : gagner un duel rapporte 10 pièces
    bonus2: [{ kind: 'trigger', on: 'fightWin', do: [gain(10)] }],
    // 4 pièces : gagner un duel vole une charge de pouvoir au vaincu et fait avancer de 2 cases
    bonus4: [{ kind: 'trigger', on: 'fightWin', do: [{ action: 'stealCharge', target: 'target' }, { action: 'move', target: 'self', dir: 'forward', n: 2 }] }],
  },
  pharaon: {
    name: 'Parure du Pharaon', name_en: "Pharaoh's Regalia", icon: '🏺', color: '#c9962a', size: 4,
    // 2 pièces : 3 % d'intérêts par tour
    bonus2: [{ type: 'interest', value: 3 }],
    // 4 pièces : prélève 10 % de l'or gagné par les adversaires, et l'or est impossible à voler
    bonus4: [{ type: 'tithe', value: 10 }, { type: 'goldStealImmune', value: 1 }],
  },
  samourai: {
    name: 'Armure du Samouraï', name_en: "Samurai's Armor", icon: '⛩️', color: '#a3241f', size: 4,
    bonus2: [{ type: 'timerBonus', value: 3 }],
    // 4 pièces : la série ne casse plus et rapporte 1 pièce par bonne réponse d'affilée
    bonus4: [{ type: 'streakGuard', value: 1 }, { type: 'moneyPerCorrect', value: { per: 'streak', factor: 1 } }],
  },
  pirate: {
    name: 'Attirail du Pirate', name_en: "Pirate's Outfit", icon: '🏴‍☠️', color: '#7b2230', size: 4,
    bonus2: [{ type: 'lootBonusEquipment', value: 10 }],
    // 4 pièces : gagner un duel vole un consommable (sinon 15 pièces) ; un 6 au dé vole 5 pièces
    bonus4: [
      { kind: 'trigger', on: 'fightWin', do: [{ action: 'stealItem', target: 'target', category: 'consumable', fallbackGold: 15 }] },
      { kind: 'trigger', on: 'roll', values: [6], do: [{ action: 'money', mode: 'steal', target: 'randomOpponent', n: 5, unit: 'flat' }] },
    ],
  },
  cosmonaute: {
    name: 'Tenue de Cosmonaute', name_en: 'Cosmonaut Suit', icon: '🚀', color: '#3a6ea5', size: 4,
    bonus2: [{ type: 'tempeteImmune', value: 1 }, { type: 'reculReduction', value: 1 }],
    // 4 pièces : le dé fait au moins 3, et le Trou de l'oubli est sans effet
    bonus4: [{ type: 'minRoll', value: 3 }, { type: 'oubliProtect', value: 1 }],
  },
  legion: {
    name: 'Panoplie du Légionnaire', name_en: "Legionary's Panoply", icon: '🦅', color: '#a8452c', size: 4,
    bonus2: [{ type: 'trapImmune', value: 1 }],
    // 4 pièces : renvoie la moitié du recul ou du vol subi, et recule de 2 cases de moins
    bonus4: [{ type: 'thorns', value: 50 }, { type: 'reculReduction', value: 2 }],
  },
  sherif: {
    name: 'Tenue du Shérif', name_en: "Sheriff's Outfit", icon: '🤠', color: '#b07a3a', size: 4,
    bonus2: [{ type: 'goldStealImmune', value: 1 }],
    // 4 pièces : une bonne réponse sur quatre met la tête d'un adversaire à prix (15 pièces)
    bonus4: [{ kind: 'trigger', on: 'correct', chance: 0.25, do: [{ action: 'bounty', target: 'randomOpponent', n: 15 }] }, { type: 'reflectChance', value: 15 }],
  },
  inventeur: {
    name: "Attirail de l'Inventeur", name_en: "Inventor's Kit", icon: '⚙️', color: '#8a5a2b', size: 4,
    bonus2: [{ kind: 'trigger', on: 'roll', values: [6], do: [{ action: 'gainCharge' }] }],
    // 4 pièces : 30 % de chance de recharger un pouvoir à chaque bonne réponse, +3 s
    bonus4: [{ kind: 'trigger', on: 'correct', chance: 0.3, do: [{ action: 'gainCharge' }] }, { type: 'timerBonus', value: 3 }],
  },
};

// Champs d'un set modifiables par l'éditeur d'équilibrage (overrides).
export const SET_EDITABLE = ['name', 'bonus2', 'bonus3', 'bonus4'];
// Paliers possibles (nombre de pièces portées). 4 = un objet du set dans chacun des 4 emplacements.
export const SET_TIER_COUNTS = [2, 3, 4];
