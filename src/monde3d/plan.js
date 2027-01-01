// PLAN DU MONDE 3D : traduit un plateau du jeu ({ id: { x, y, type, subject, next } })
// en positions 3D. Module PUR (ni three.js, ni store, ni DOM) : testable, et le
// résultat est le même sur tous les appareils d'une partie en ligne.
//
// Les règles ne connaissent que le graphe : on garde donc TOUS les identifiants de
// cases, et on ne se sert de x/y que pour savoir de quel côté passe chaque voie.
//
// Repère 3D : x = sens de la route, z = vers le joueur, y = haut (unité ≈ 1 personnage).

const SUR_ILE = /^s(\d+)v(\d+)_(.+)_(\d+)$/;      // case posée sur un continent (maps v2)
const DETOUR = /^b(\d+)v(\d+)_(.+)_(\d+)$/;       // îlot de contournement (maps v2)
const ANCIEN = /^s(\d+)_(.+)_(\d+)$/;             // voie du plateau procédural (anciennes parties)

const PAS_ILOT = 8;          // écart entre deux îlots d'un couloir
const LONG_ILE = 42;         // longueur d'une île (rx ≈ 21 de part et d'autre)
const COTE = 22;             // écart d'une île à l'axe du plateau

/* ------------------------------------------------------------------ îles */

// Les îles des thèmes qui ont aussi un continent peint (plateau classique)
export const PEINTES = [
  'plantes_botanique', 'moyen_age', 'astronomie_espace',
  'geographie_physique', 'litterature_auteurs', 'jeux_video',
  'politique_institutions', 'maths_logique', 'langues_expressions',
  'peinture_sculpture', 'athletisme_jo', 'corps_humain_sante',
  'animaux', 'cinema', 'prehistoire_antiquite',
  'xxe_siecle', 'geologie_mineraux', 'ecologie_environnement',
  'physique', 'chimie', 'gastronomie_cuisine',
  'epoque_moderne', 'revolutions_xixe', 'villes_monuments',
  'skyrim', 'film_horreur', 'jeux_de_societe',
  'religions_mythologies', 'sports_collectifs', 'mers_deserts_reperes',
  'bd_comics_manga', 'musique_populaire', 'informatique_numerique',
  'harrypotter', 'series_tv', 'pays_capitales',
  'tele_celebrites', 'inventions_technologies', 'sports_mecaniques',
  'fetes_traditions_symboles', 'drapeaux_symboles', 'monde_contemporain',
  'architecture_design', 'photographie_arts_visuels', 'musique_classique_opera',
  'cyclisme', 'tennis_raquettes', 'economie_marques_logos',
];
// Les îles de sous-thèmes, en 3D seulement : sur le plateau peint, ils jouent sur le continent de leur parent.
export const SOUS_ILES = ['film_sf_fantastique', 'vikings', 'livre_aventure', 'film_western_guerre', 'livre_sf_fantasy', 'egypte_antique', 'film_animation', 'livre_jeunesse', 'rome_antique', 'film_muet_age_or', 'livre_epopees', 'histoire_ages',
  'film_polar', 'star_wars', 'film_action_aventure', 'film_francais', 'film_comedie_romance', 'seigneur_des_anneaux',
  'super_heros', 'film_annees_80_90', 'film_monde', 'film_depuis_2000', 'film_coulisses', 'cinema_affiches',
  'prehistoire', 'orient_antique', 'grece_antique', 'chevaliers_croisades', 'asie_medievale', 'empires_afrique_amerique',
  'renaissance_reformes', 'grandes_decouvertes', 'absolutisme_lumieres', 'empires_asie_moderne', 'revolution_empire', 'guerre_froide'];
export const MODELES = [...PEINTES, ...SOUS_ILES];

// Donne une île à chaque continent. Un thème qui a SON île la garde toujours (les 48
// continents peints en ont une) ; un thème inconnu prend une île libre parmi elles, sans répéter.
export function choisirModeles(iles) {
  const usages = Object.fromEntries(MODELES.map((m) => [m, 0]));
  for (const i of iles) {
    if (MODELES.includes(i.theme)) { i.modele = i.theme; i.exact = true; usages[i.theme] += 1; }
  }
  for (const i of iles) {
    if (i.modele) continue;
    const voisines = iles.filter((v) => v !== i && v.section === i.section).map((v) => v.modele);
    let mieux = null; let prix = Infinity;
    PEINTES.forEach((m, rang) => {
      const p = rang * 0.01 + usages[m] * 1.5 + (voisines.includes(m) ? 10 : 0);
      if (p < prix) { prix = p; mieux = m; }
    });
    i.modele = mieux; i.exact = false; usages[mieux] += 1;
  }
  return iles;
}

// Avant le tirage du plateau : les îles qui serviront sans doute, une entrée par exemplaire.
// Assez de thèmes pour toutes les voies : chacun une fois, huit au plus. Sinon ils se répètent.
export function modelesProbables(themes, nbSections = 3, nbVoies = 2) {
  const voies = nbSections * nbVoies; const n = themes.length; if (!n) return [];
  const iles = Array.from({ length: Math.min(8, Math.max(voies, n)) }, (_, i) => ({ theme: themes[i % n], section: Math.floor(i / nbVoies) }));
  return choisirModeles(iles).map((i) => i.modele);
}

/* ---------------------------------------------------------------- places */

// Signature de la STRUCTURE d'un plateau : elle ne change pas quand on pose un piège
// ou qu'un instantané en ligne recrée l'objet, donc le monde n'est pas refabriqué.
export const signature = (board) => Object.entries(board || {})
  .map(([id, n]) => `${id}:${n.type}:${n.next.join(',')}`).join('|');

/**
 * @param {object} board  plateau du jeu
 * @param {(ile:{section:number,voie:number,sujet:string}) => string} themeDe
 *        thème de continent d'une voie (clé des continents peints)
 * @returns {{ places: Record<string,{x:number,y:number,z:number,ile?:string,t?:number}>,
 *             iles: object[], gauche: number, droite: number }}
 */
export function planifier(board, themeDe = (i) => i.sujet) {
  const places = {}; const iles = [];
  const ids = Object.keys(board);
  // petites variations stables : dépendent du rang de l'îlot, jamais du hasard
  let rang = 0;
  const poser = (id, x, z = 0, y = 0) => {
    rang += 1;
    places[id] = { x, y: y + Math.sin(rang * 2.4) * 0.7, z };
  };
  const chaine = (prefixe) => ids.filter((id) => id.startsWith(prefixe))
    .sort((a, b) => Number(a.slice(prefixe.length)) - Number(b.slice(prefixe.length)));
  // Couloir d'îlots : léger lacet autour de l'axe
  const couloir = (liste, x) => liste.reduce((xx, id, i) => {
    poser(id, xx + PAS_ILOT, Math.sin((i + 1) * 1.25) * 2.4);
    return xx + PAS_ILOT;
  }, x);

  let x = 0;
  places.depart = { x: 0, y: 0, z: 0 };
  x = couloir(chaine('mixWarm_'), x);

  // --- Sections : cases de chaque voie, îlots de contournement ---
  const voies = new Map(); // "s.v" -> { section, voie, sujet, cases, detours }
  const vers = (s, v, sujet) => {
    const cle = `${s}.${v}`;
    if (!voies.has(cle)) voies.set(cle, { cle, section: Number(s), voie: v, sujet, cases: [], detours: [] });
    return voies.get(cle);
  };
  for (const id of ids) {
    let m = SUR_ILE.exec(id);
    if (m) { vers(m[1], Number(m[2]), m[3]).cases.push([Number(m[4]), id]); continue; }
    m = DETOUR.exec(id);
    if (m) { vers(m[1], Number(m[2]), m[3]).detours.push([Number(m[4]), id]); continue; }
    m = ANCIEN.exec(id);
    if (m) vers(m[1], m[2], m[2]).cases.push([Number(m[3]), id]);
  }
  const ranger = (l) => l.sort((a, b) => a[0] - b[0]).map((c) => c[1]);
  const moyenne = (l, k) => l.reduce((s, id) => s + board[id][k], 0) / (l.length || 1);

  for (let s = 0; board[`jin_${s}`]; s++) {
    const jin = `jin_${s}`; const jout = `jout_${s}`;
    x += PAS_ILOT; poser(jin, x);
    const x0 = x;
    const V = [...voies.values()].filter((v) => v.section === s)
      .map((v) => ({ ...v, cases: ranger(v.cases), detours: ranger(v.detours) }));
    const quinconce = V.some((v) => v.detours.length); // plateau « espace »
    if (quinconce) {
      // Deux îles décalées : la voie de l'île proche contourne ensuite la lointaine.
      V.sort((a, b) => moyenne(a.cases, 'x') - moyenne(b.cases, 'x'));
      const bas = moyenne(V[0].cases, 'y') > board[jin].y ? 1 : -1;
      const fin = x0 + 84;
      V.forEach((v, k) => {
        const cote = k ? -bas : bas;
        const cx = x0 + (k ? 55.5 : 28.5);
        iles.push({ ...v, x: cx, y: cote > 0 ? -2 : 3.5, z: cote * COTE, cote });
        v.detours.forEach((id, i) => {
          const t = (i + 1) / (v.detours.length + 1);
          if (k) poser(id, x0 + (cx - LONG_ILE / 2 - x0) * t, cote * COTE * (1 - (1 - t) ** 1.3), 1);
          else poser(id, cx + LONG_ILE / 2 + (fin - cx - LONG_ILE / 2) * t, cote * COTE * (1 - t ** 1.3), -0.5);
        });
      });
      x = fin;
    } else if (V.length) {
      // Plateau procédural : deux ou trois îles côte à côte
      V.sort((a, b) => moyenne(a.cases, 'y') - moyenne(b.cases, 'y'));
      V.forEach((v, k) => {
        const rangee = k - (V.length - 1) / 2; // -1, 0, 1 ou -0,5, 0,5
        const z = rangee * (V.length > 2 ? 36 : COTE * 2);
        iles.push({ ...v, x: x0 + 35, y: -rangee * 3, z, cote: Math.sign(rangee) });
      });
      x = x0 + 70;
    }
    if (board[jout]) poser(jout, x);
    x = couloir(chaine(`mixInter_${s}_`), x);
  }

  // --- Voie finale ---
  const court = chaine('court_'); const long = chaine('long_'); const fin = chaine('final_');
  if (board.jfinal) { x += PAS_ILOT; poser('jfinal', x); }
  if (court.length || long.length) {
    const etendue = (Math.max(court.length, long.length) + 1) * 7.6;
    court.forEach((id, i) => poser(id, x + (etendue * (i + 1)) / (court.length + 1), -10));
    long.forEach((id, i) => poser(id, x + (etendue * (i + 1)) / (long.length + 1), 10));
    x += etendue;
  }
  x = couloir(fin, x);
  if (board.arrivee) { x += 11; places.arrivee = { x, y: 1, z: 0 }; }

  // Cases des îles : réparties le long de la route, à l'abscisse t (0 → 1)
  for (const i of iles) {
    i.theme = themeDe(i);
    i.cases.forEach((id, k) => {
      const t = i.cases.length > 1 ? 0.07 + (0.86 * k) / (i.cases.length - 1) : 0.5;
      places[id] = { x: i.x - LONG_ILE / 2 + LONG_ILE * t, y: i.y, z: i.z, ile: i.cle, t };
    });
  }
  choisirModeles(iles);

  // Filet de sécurité : une case d'un genre inconnu se pose après celle qui y mène
  for (const id of ids) {
    if (places[id]) continue;
    const avant = ids.find((a) => places[a] && board[a].next.includes(id));
    const p = avant ? places[avant] : { x, y: 0, z: 0 };
    poser(id, p.x + PAS_ILOT, p.z + 5);
  }

  const X = Object.values(places).map((p) => p.x);
  return { places, iles, gauche: Math.min(...X), droite: Math.max(...X) };
}

/**
 * « Explorer » : une île seule, sans départ ni arrivée, avec les cases de sa route.
 * Les bords du plan laissent la place au navire, qui fait le tour de l'île (page/monde.js).
 */
export function planSeul(modele, nb = 5) {
  const cases = Array.from({ length: nb }, (_, k) => `s0v0_${modele}_${k}`);
  const board = Object.fromEntries(cases.map((id, k) => [id, { x: k, y: 0, type: 'normal', subject: modele, next: cases.slice(k + 1, k + 2) }]));
  const ile = { cle: '0.0', section: 0, voie: 0, sujet: modele, theme: modele, modele, exact: true, cases, detours: [], x: 0, y: 0, z: 0, cote: 1 };
  const places = Object.fromEntries(cases.map((id, k) => {
    const t = nb > 1 ? 0.07 + (0.86 * k) / (nb - 1) : 0.5;
    return [id, { x: LONG_ILE * (t - 0.5), y: 0, z: 0, ile: ile.cle, t }];
  }));
  return { board, plan: { places, iles: [ile], gauche: -55, droite: 55 } };
}

/* ----------------------------------------------------------------- voies */

// Où mène un embranchement : la voie d'une île, la fin courte ou longue, ou rien.
export function voieDe(board, iles, id) {
  if (/^court_/.test(id)) return { genre: 'court' };
  if (/^long_/.test(id)) return { genre: 'long' };
  const vu = new Set();
  for (let n = id; n && board[n] && !vu.has(n); n = board[n].next[0]) {
    vu.add(n);
    const ile = iles.find((i) => i.cases.includes(n));
    if (ile) return { genre: 'ile', sujet: ile.sujet, ile: ile.cle };
    if (board[n].next.length !== 1) break;
  }
  return { genre: 'autre' };
}

/** Les îlots d'un plateau, dans l'ordre où page/monde.js les pose : [graine, rayon] */
export const RAYON = { ilot: 2.2, arrivee: 4 };
export function ilotsDe(plan, board) {
  const surIle = new Set(plan.iles.flatMap((i) => i.cases));
  return Object.keys(plan.places).filter((id) => !surIle.has(id)).map((id, i) => [i + 1, board[id].type === 'arrivee' ? RAYON.arrivee : RAYON.ilot]);
}
