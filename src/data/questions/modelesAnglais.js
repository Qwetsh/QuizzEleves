// Versions anglaises des modèles à valeurs variables (calcul et sciences), par
// identifiant. Contrôle : node scripts/audit-questions/tester-anglais.mjs <fichiers>
import { anglais as lot1 } from './modelesEn1.js';
import { anglais as lot2 } from './modelesEn2.js';
import { anglais as lot3 } from './modelesEn3.js';

export const ANGLAIS = { ...lot1, ...lot2, ...lot3 };
