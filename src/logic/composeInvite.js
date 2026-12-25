// Choix des thèmes en ligne : ce que l'hôte diffuse (`compose.voies`), relu chez l'invité.
import { THEMES } from '../data/themes';

/** Nom d'un thème dans la langue du joueur ; un titre retouché par l'hôte (« … sauf … ») reste tel quel. */
export function nomTheme(id, label, en) {
  const t = THEMES[id];
  return (en && t?.nameEn && label === t.name && t.nameEn) || label;
}

/** Les six fentes du Curioscope : la cassette de chacune, ou null. */
export function fentesDe(voies, en = false) {
  const f = Array(6).fill(null);
  (voies || []).forEach((v, i) => {
    const k = Number.isInteger(v.fente) ? v.fente : i;
    if (k < 0 || k > 5 || !v.themeId) return;
    f[k] = { ...v, uid: v.uid || `${v.themeId}_${k}`, label: nomTheme(v.themeId, v.label, en) };
  });
  return f;
}
