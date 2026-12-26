/* SUITES D'ANIMATIONS que l'on peut abandonner : couper() arrête net tout ce qui est en route (écran refermé, équipe changée).
   anime(durée, k => …, courbe) et suivre(promesse) rejettent alors avec ABANDON ; lancer(…) part sans qu'on l'attende ; jouer(f) avale l'abandon. */
export const ABANDON = new Error('animation abandonnée');
export function creerSuite(E) {
  let jeton = 0; const suivre = async (p) => { const j = jeton; const r = await p; if (j !== jeton) throw ABANDON; return r; };
  const anime = (d, f, c) => { const j = jeton; return suivre(E.anime(d, (k) => { if (j === jeton) f(k); }, c)); };
  const jouer = (f, surPanne = () => {}) => f().catch((x) => { if (x !== ABANDON) { console.error('[menu 3D]', x); surPanne(x); } });
  return { suivre, anime, attends: (s) => anime(s, () => {}), lancer: (...a) => { anime(...a).catch(() => {}); }, jouer, couper: () => { jeton++; } };
}
