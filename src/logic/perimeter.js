// Construction du « périmètre » d'une partie à partir d'une sélection de thèmes
// (issue de l'écran « lecteur de cassettes »). Fonctions PURES, testables.
//
// Sortie compatible avec le moteur existant SANS le réécrire :
//   - boardSubjects : clés de voies posées sur le plateau (generateBoard.subjects)
//   - categoryPools : { voie: [sous-thèmes] } consommé par resolveSubjectFor
//   - displayInject : { voie: pseudo-catégorie } pour le disque coloré du plateau
//
// Une FEUILLE → voie identité (categoryPools[sk] = [sk]). Un NŒUD LARGE
// (INTÉGRALE/domaine) → voie dont le pool = ses feuilles descendantes à contenu.
import { THEMES, THEME_ROOTS, childrenOf, isLeaf, isPureLeaf, descendantLeaves } from '../data/themes.js';
import { LV2_SUBJECTS } from '../data/subjects.js';

// Cycles scolaires → niveaux (réutilise le champ `level` existant du moteur).
export const CYCLES = {
  cycle3: ['6e'],
  cycle4: ['5e', '4e', '3e'],
  lycee: ['2nde', '1ere', 'terminale'], // pas encore de contenu en base
};
export const levelForCycle = (cycle) => CYCLES[cycle] || 'cycle4';

/** Hasard répétable : le même plateau est annoncé à la préparation 3D puis tiré au lancement. */
export function hasardDe(graine) {
  let a = Math.floor(graine * 4294967296) >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const melanger = (l, hasard) => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// Voie d'un thème : { cle, pool, affiche }, ou null s'il n'a pas de question.
function voieDe(themeKey, excluded, hasContent) {
  const node = THEMES[themeKey];
  if (!node) return null;
  if (isPureLeaf(themeKey)) {
    const sk = node.subjectKey;
    return hasContent(sk) ? { cle: sk, pool: [sk] } : null; // singleton → resolveSubjectFor renvoie la feuille
  }
  const pool = descendantLeaves(themeKey).filter((sk) => !excluded.includes(sk) && hasContent(sk));
  if (!pool.length) return null; // domaine/nœud sans contenu → pas de voie vide
  return {
    cle: themeKey, pool,
    affiche: {
      module: themeKey, name: node.name, name_en: node.nameEn, icon: node.icon,
      color: node.color, colorSoft: node.colorSoft, colorDeep: node.colorDeep,
      biome: node.biome, biome_en: node.biomeEn,
    },
  };
}

// Sous-thèmes directs d'un nœud large, un par voie (ses questions propres comptent pour un).
function sousVoies(themeKey, excluded, hasContent) {
  const propre = THEMES[themeKey]?.subjectKey;
  const out = propre && !excluded.includes(propre) && hasContent(propre) ? [{ cle: propre, pool: [propre] }] : [];
  for (const c of childrenOf(themeKey)) {
    if (c.hard || (c.subjectKey && isPureLeaf(c.key) && excluded.includes(c.subjectKey))) continue;
    const v = voieDe(c.key, excluded, hasContent); if (v) out.push(v);
  }
  return out;
}

// Tirage des continents : chaque cassette a la même part (à un près) ; un thème large qui
// reviendrait plusieurs fois donne à la place autant de sous-thèmes différents.
function tirer(voies, nb, hasContent, hasard) {
  const ordre = melanger(voies, hasard); const pris = new Set(voies.filter((v) => !v.affiche).map((v) => v.cle));
  const lots = ordre.slice(0, nb).map((v, i) => {
    const part = Math.floor(nb / ordre.length) + (i < nb % ordre.length ? 1 : 0);
    if (!v.affiche || part < 2) return Array(Math.max(1, part)).fill(v);
    // Les deux langues LV2 ne viennent que s'il manque des matières : une classe n'en suit qu'une.
    const s = melanger(sousVoies(v.themeKey, v.excluded, hasContent).filter((x) => !pris.has(x.cle)), hasard);
    const choix = [...s.filter((x) => !LV2_SUBJECTS.includes(x.cle)), ...s.filter((x) => LV2_SUBJECTS.includes(x.cle))].slice(0, part);
    if (!choix.length) return Array(part).fill(v);
    choix.forEach((x) => pris.add(x.cle));
    return Array.from({ length: part }, (_, k) => choix[k % choix.length]);
  });
  // Deux voies par section : les répétitions sont écartées, pour ne pas proposer deux fois le même thème au même carrefour
  const parCle = new Map(); for (const v of lots.flat()) (parCle.get(v.cle) || parCle.set(v.cle, []).get(v.cle)).push(v);
  const suite = [...parCle.values()].sort((a, b) => b.length - a.length).flat(); const moitie = Math.ceil(nb / 2);
  const sections = Array.from({ length: moitie }, (_, i) => [suite[i], suite[i + moitie]].filter(Boolean));
  return melanger(sections, hasard).flatMap((s) => melanger(s, hasard));
}

/**
 * @param {Array<{themeKey:string, excludedSubjectKeys?:string[]}>} selection
 * @param {{ level?:any, hasContent?:(subjectKey:string)=>boolean, nbVoies?:number, hasard?:()=>number }} opts
 *   nbVoies : nombre de continents du plateau. Fourni, il fixe leur tirage (`voies`, dans l'ordre du plateau).
 */
export function buildPerimeter(selection = [], { level = 'cycle4', hasContent = () => true, nbVoies = 0, hasard = Math.random } = {}) {
  let retenues = [];
  for (const sel of selection) {
    const excluded = sel?.excludedSubjectKeys || [];
    const v = sel && voieDe(sel.themeKey, excluded, hasContent);
    if (v && !retenues.some((x) => x.cle === v.cle)) retenues.push({ ...v, themeKey: sel.themeKey, excluded });
  }
  let voies = null;
  if (nbVoies && retenues.length) {
    const tirage = tirer(retenues, nbVoies, hasContent, hasard);
    voies = tirage.map((v) => v.cle);
    // Moins de cassettes que de continents : le plateau joue exactement ce qui a été tiré
    if (retenues.length < nbVoies) retenues = [...new Map(tirage.map((v) => [v.cle, v])).values()];
  }
  const boardSubjects = retenues.map((v) => v.cle);
  const categoryPools = Object.fromEntries(retenues.map((v) => [v.cle, v.pool]));
  const displayInject = Object.fromEntries(retenues.filter((v) => v.affiche).map((v) => [v.cle, v.affiche]));
  return { boardSubjects, categoryPools, displayInject, level, ...(voies ? { voies } : {}) };
}

// --- Modèle pour l'écran cassette : THEMES → { DOMAINS, GROUPS } ---

// Feuilles (NŒUDS) sous `key`, dans l'ordre de l'arbre. Nœud mixte : inclut le
// nœud lui-même PUIS ses enfants (cohérent avec descendantLeaves). Les cassettes
// DURES descendantes (`hard`) sont EXCLUES du bundle d'une intégrale (elles ne
// figurent pas dans son `sub`), pour ne pas les inclure par défaut ; elles restent
// émises comme leur PROPRE carte-cassette (cf. themesToCassetteModel/emit).
function leafNodesUnder(key) {
  const out = [];
  const seen = new Set();
  const walk = (k, isRoot) => {
    const node = THEMES[k];
    if (!node) return;
    if (!isRoot && node.hard) return; // cassette dure : pas dans le bundle de l'ancêtre
    if (node.subjectKey && !seen.has(node.subjectKey)) { seen.add(node.subjectKey); out.push(node); }
    for (const c of childrenOf(k)) walk(c.key, false);
  };
  walk(key, true);
  return out;
}

/**
 * Transforme l'arbre `THEMES` en modèle attendu par SelectionCassettes :
 * chaque domaine = un rayon ; chaque carte porte un `id` = clé de thème
 * (consommée par buildPerimeter). Les INTÉGRALEs portent `sub` = leurs feuilles
 * excluables ({ label, key }).
 */
export function themesToCassetteModel() {
  const DOMAINS = [];
  const GROUPS = [];
  for (const rootKey of THEME_ROOTS) {
    const root = THEMES[rootKey];
    if (!root) continue;
    DOMAINS.push({
      id: root.key,
      name: (root.name || root.key).toUpperCase(),
      color: root.color || '#d9cda5',
      ink: root.colorDeep || '#241a10',
      emblem: root.emblem || '●',
      biome: root.biome || root.name,
      sceneBg: root.colorSoft || '#e3d0aa',
    });
    const items = [];
    const scolaire = root.kind === 'scolaire';
    const rootLeaves = leafNodesUnder(rootKey);
    // INTÉGRALE du domaine (voie large, depth 0) — seulement s'il a du contenu.
    if (rootLeaves.length) {
      items.push({
        id: root.key,
        label: root.name,
        type: scolaire ? 'cartouche' : 'integrale',
        sub: rootLeaves.map((n) => ({ label: n.name, key: n.subjectKey })),
        depth: 0, parentId: null,
      });
    }
    // DFS des sous-thèmes : chaque nœud = une carte. `depth` = niveau sous le
    // domaine (1 = enfant direct, 2+ = mini-cassette imbriquée) ; `parentId` = la
    // carte parente (null aux niveaux 0/1) → pilote le repli des sous-sous-thèmes.
    // Un nœud à enfants (conteneur OU mixte) = INTÉGRALE (voie large insérable
    // telle quelle) et on descend ; une feuille pure = carte thème.
    const emit = (key, depth, parentId) => {
      const node = THEMES[key];
      if (!node) return;
      const kids = childrenOf(key);
      if (kids.length) {
        const leaves = leafNodesUnder(key);
        if (!leaves.length) return; // conteneur sans contenu → ignoré
        items.push({
          id: key, label: node.name, type: scolaire ? 'cartouche' : 'integrale',
          sub: leaves.map((n) => ({ label: n.name, key: n.subjectKey })), depth, parentId,
        });
        for (const c of kids) emit(c.key, depth + 1, key);
      } else if (isLeaf(key)) {
        items.push({ id: key, label: node.name, type: scolaire ? 'cartouche' : 'theme', depth, parentId });
      }
    };
    // Les enfants directs (depth 1) ne sont jamais repliés → parentId null.
    for (const child of childrenOf(rootKey)) emit(child.key, 1, null);
    GROUPS.push({ domain: root.key, items });
  }
  return { DOMAINS, GROUPS };
}

// --- Sélection ALÉATOIRE de thèmes (mode « Surprise » du jeu en ligne) ---

/**
 * Feuilles-thèmes à contenu, regroupées par domaine (pour la checklist
 * d'exclusion côté hôte + la résolution des noms côté client). `hasContent`
 * (fourni via getQuestions au niveau choisi) filtre les thèmes sans question.
 * @returns {Array<{domain:string, name:string, color:string, items:Array<{key:string, subjectKey:string, name:string}>}>}
 */
export function eligibleThemesByDomain({ hasContent = () => true } = {}) {
  const out = [];
  for (const rootKey of THEME_ROOTS) {
    const root = THEMES[rootKey];
    if (!root) continue;
    const items = leafNodesUnder(rootKey)
      .filter((n) => n.subjectKey && hasContent(n.subjectKey))
      .map((n) => ({ key: n.key, subjectKey: n.subjectKey, name: n.name }));
    if (!items.length) continue;
    out.push({ domain: root.key, name: root.name, color: root.color || '#d9cda5', items });
  }
  return out;
}

/**
 * Tire `count` thèmes-feuilles DISTINCTS au hasard parmi ceux à contenu, hors
 * `excluded` (clés de thème bannies par l'hôte). Retourne une `selection` prête
 * pour buildPerimeter. Repli : si le pool est plus petit que `count`, prend tout.
 * @param {{ count?:number, excluded?:string[], hasContent?:(k:string)=>boolean }} opts
 * @returns {Array<{themeKey:string}>}
 */
export function randomThemeSelection({ count = 4, excluded = [], hasContent = () => true } = {}) {
  const ex = new Set(excluded);
  const pool = eligibleThemesByDomain({ hasContent }).flatMap((d) => d.items).filter((t) => !ex.has(t.key));
  // Fisher–Yates (Math.random : runtime navigateur/tests, hors scripts workflow).
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const n = Math.max(1, Math.min(count, pool.length));
  return pool.slice(0, n).map((t) => ({ themeKey: t.key }));
}
