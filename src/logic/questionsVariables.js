// Questions à valeurs variables : à la place d'une question figée, un modèle
// (src/data/questions/modeles.js) retire ses nombres ou ses mots à chaque fois.
//
// - Au chargement, une ligne de la base couverte par un modèle reçoit le repère
//   `gen` (identifiant du modèle). C'est tout ce qui part dans le cache et dans
//   l'instantané hors ligne : le programme, lui, reste dans le code.
// - Au tirage, pickQuestion appelle varier(), qui remplace énoncé, réponses et
//   explication. Matière, thème et niveau restent ceux de la question d'origine.
// - En cas de doute (modèle inconnu, retenu ou en panne), la question d'origine
//   est posée. Désactiver une question dans l'éditeur retire aussi sa variante.
import { generateurs } from '../data/questions/modeles.js';
import { ANGLAIS } from '../data/questions/modelesAnglais.js';
import { getLang } from '../i18n/lang.js';

const PAR_ID = new Map(generateurs.map((g) => [g.id, g]));
const PAR_QUESTION = new Map(generateurs.flatMap((g) => g.questions.map((id) => [id, g])));

// Modèles d'anglais, d'allemand et d'espagnol : à faire relire par un collègue de
// langue. Tant que RELUS vaut false, ils ne tournent que sur un poste de
// développement ou hors ligne (.env.offline), jamais dans le jeu mis en ligne.
const RELUS = false;
const LANGUES = ['anglais', 'allemand', 'espagnol'];
const LANGUES_OK = RELUS || import.meta.env?.DEV || import.meta.env?.VITE_MODELES_LANGUES === '1';
export const aRelire = (g) => g.sujets.some((s) => LANGUES.includes(s));

// Rang dans la scolarité ; un modèle sans niveau peut dépasser le collège.
const RANG = { '6e': 1, '5e': 2, '4e': 3, '3e': 4 };
const tropDur = (g, level) => !!level && (RANG[g.niveau] ?? 5) > (RANG[level] ?? 5);

// Repère du modèle qui peut remplacer cette ligne de la base, sinon null.
export function modeleDeLigne(row) {
  const g = PAR_QUESTION.get(row?.id);
  if (!g || !g.sujets.includes(row.subject) || tropDur(g, row.level)) return null;
  return g.id;
}

// Derniers énoncés tirés : évite de reposer la même variante dans la partie.
const DERNIERS = new Set();
const MAX_DERNIERS = 300;

// Tire un modèle en français, puis en anglais avec le MÊME hasard (rejoué) : mêmes
// nombres et mêmes réponses dans le même ordre. Sans version anglaise : null.
function tirer(g, rnd) {
  const hasard = [];
  const fr = g.generer(() => { const x = rnd(); hasard.push(x); return x; });
  const versEn = ANGLAIS[g.id];
  let en = null;
  if (versEn) {
    let i = 0;
    try { en = versEn(() => hasard[i++]); } catch { en = null; }
    if (i !== hasard.length || en?.a?.length !== fr.a.length) en = null; // décalé : on s'en passe
  }
  return { q: fr.q, a: fr.a, c: 0, e: fr.e, q_en: en?.q ?? null, a_en: en?.a ?? null, e_en: en?.e ?? null };
}

// Renvoie une variante de la question, ou la question elle-même sans modèle.
export function varier(question, rnd = Math.random) {
  const g = question?.gen ? PAR_ID.get(question.gen) : null;
  if (!g || (aRelire(g) && !LANGUES_OK)) return question;
  // Jeu en anglais et modèle non traduit → question d'origine, qui est traduite.
  if (question.q_en && getLang() === 'en' && !ANGLAIS[g.id]) return question;
  try {
    let v = tirer(g, rnd);
    for (let i = 0; i < 12 && DERNIERS.has(`${v.q}|${v.a[0]}`); i++) v = tirer(g, rnd);
    const cle = `${v.q}|${v.a[0]}`;
    DERNIERS.delete(cle);
    DERNIERS.add(cle);
    if (DERNIERS.size > MAX_DERNIERS) DERNIERS.delete(DERNIERS.values().next().value);
    return { ...question, ...v };
  } catch {
    return question;
  }
}

// Familles nouvelles : modèles qui ne remplacent aucune question de la base. Une
// entrée par matière ; son texte de départ est retiré à chaque tirage. `extra`
// permet de les écarter quand le jeu est en anglais (pas de traduction).
const NOUVEAUX = new Map();
export function questionsNouvelles(sujet, avecNiveau) {
  const cle = `${sujet}|${avecNiveau}`;
  if (!NOUVEAUX.has(cle)) {
    NOUVEAUX.set(cle, generateurs
      // Sans niveau (lycée, culture générale) : pas dans une matière scolaire.
      .filter((g) => !g.questions.length && g.sujets.includes(sujet) && (!avecNiveau || g.niveau))
      .map((g) => ({
        ...g.generer(Math.random), c: 0, gen: g.id, extra: true,
        t: avecNiveau ? `${g.niveau} — ${g.titre}` : g.titre, level: avecNiveau ? g.niveau : null,
      })));
  }
  return NOUVEAUX.get(cle);
}
