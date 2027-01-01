import { characterById } from '../data/characters';

/** Une équipe du jeu, telle que la scène 3D la reçoit ; son équipement habille son pion (coiffe, armure, bottes, accessoire). */
export const pourScene = (t) => ({ perso: characterById(t.character), couleur: t.color, emoji: t.emoji, pos: t.pos, equipement: t.equipment || null });
