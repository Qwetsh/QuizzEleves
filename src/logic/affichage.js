// Affichage du plateau sur CET appareil : 'beau' ou 'allege' (Monde 3D), ou 'classique'
// (plateau peint). Rangé à part de la sauvegarde et de l'instantané en ligne : une même
// partie peut être vue en 3D au tableau et en classique sur un petit ordinateur.
// Sans choix de la personne : « beau » sur un ordinateur capable, sinon ce qu'il supporte.
const CLE = 'curioscope-affichage';
const TRAVAIL = 'curioscope-3d-travail'; // présent pendant la fabrication du monde
const CHUTES = 'curioscope-3d-chutes';   // pages fermées net pendant cette fabrication
export const AFFICHAGES = ['classique', 'beau', 'allege'];

const lire = (cle) => { try { return localStorage.getItem(cle); } catch { return null; } };

/** Ce que l'on propose sans choix de la personne. */
export function affichageConseille({ mobile = false, webgl2 = false, logiciel = false, memoire, chutes = 0 } = {}) {
  if (mobile || !webgl2 || logiciel || chutes > 1) return 'classique';
  return chutes || memoire < 4 ? 'allege' : 'beau';
}

function appareil() {
  const n = navigator; const ua = n.userAgent || '';
  // Téléphones et tablettes (un iPad se présente comme un Mac tactile) : la 3D reste à choisir
  const mobile = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && n.maxTouchPoints > 1);
  const r = { mobile, memoire: n.deviceMemory, chutes: Number(lire(CHUTES)) || 0 }; if (mobile) return r;
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return r;
  const x = gl.getExtension('WEBGL_debug_renderer_info'); const nom = String((x && gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) || '');
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return { ...r, webgl2: true, logiciel: /swiftshader|llvmpipe|software|basic render/i.test(nom) }; // sans carte graphique
}

export function lireAffichage() {
  const v = lire(CLE); if (AFFICHAGES.includes(v)) return v;
  try {
    // La page s'est fermée net pendant la fabrication : on demandera moins à cet appareil
    if (lire(TRAVAIL)) { localStorage.setItem(CHUTES, String((Number(lire(CHUTES)) || 0) + 1)); localStorage.removeItem(TRAVAIL); }
    return affichageConseille(appareil());
  } catch { return 'classique'; }
}

export function retenirAffichage(v) {
  try { localStorage.setItem(CLE, v); } catch { /* rangement interdit : valable jusqu'à la fermeture */ }
}

/** Encadre la fabrication du monde ; quitter ou recharger la page normalement l'efface aussi. */
export function travail3d(oui) {
  try { if (oui) localStorage.setItem(TRAVAIL, '1'); else localStorage.removeItem(TRAVAIL); } catch { /* sans gravité */ }
}
