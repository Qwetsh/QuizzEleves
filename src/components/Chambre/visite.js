// « Explorer » : les continents 3D qu'ouvre une cassette, dans l'ordre de ses thèmes.
// Un thème sans île à lui prend celle de son parent, comme sur le plateau.
import { THEMES } from '../../data/themes';
import { continentDe } from '../../logic/mapComposer';
import { MODELES } from '../../monde3d/plan';

/** @param {{ id: string, label: string, sub?: {key:string}[] }} carte  carte de l'étagère (themesToCassetteModel) */
export function ilesDe(carte) {
  const cles = carte.sub?.length ? carte.sub.map((s) => s.key) : [carte.id];
  const modeles = [...new Set(cles.map((k) => continentDe(k).img?.replace(/^cont-/, '')))].filter((m) => MODELES.includes(m));
  return modeles.map((modele) => ({ modele, nom: THEMES[modele]?.name || carte.label, nomEn: THEMES[modele]?.nameEn }));
}
