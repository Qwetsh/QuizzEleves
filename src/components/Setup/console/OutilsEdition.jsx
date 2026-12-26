// Outils de l'enseignant : éditeurs (écrits dans la base) et testeur de mini-jeux.
// Les éditeurs s'ouvrent en plein écran par-dessus la console.
import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../../store/gameStore';
import { getMinigame, getDefaultMinigame, MINIGAME_THEMES } from '../../Fight/minigames';
import { SUBJECTS } from '../../../data/subjects';
import { THEMES } from '../../../data/themes';
import { tg } from '../../../i18n';
import QuestionsEditor from '../QuestionsEditor';
import BalanceEditor from '../BalanceEditor';
import EventsEditor from '../EventsEditor';
import Pic from '../pictosEdition';
import { imageFace } from '../../Chambre/images';
import oQuestions from '../../../assets/editeurs/questions.webp';
import oEquilibrage from '../../../assets/editeurs/equilibrage.webp';
import oEvenements from '../../../assets/editeurs/evenements.webp';
import oAnalyse from '../../../assets/editeurs/analyse.webp';
import '../../../styles/outils-edition.css';

// Choix de surface du testeur de mini-jeux : reproduit fidèlement le duel tel
// qu'il se joue sur chaque surface (cf. fightBegin) — tactile pur, écran +
// téléphones-manettes (Curioscope au tel, sinon mini-jeu à l'écran), ou en
// ligne (Curioscope sur les appareils, sinon duel éclair). Les surfaces
// distantes affichent un QR d'accès une fois le duel lancé.
const SURFACES = [
  { id: 'board', pic: 'ecran', label: 'Tactile (écran partagé)', desc: 'Tout se joue sur cet écran, comme en classe au tableau.' },
  { id: 'phone', pic: 'telephone', label: 'Écran + téléphones', desc: 'Cet écran affiche, les téléphones pilotent (QR de connexion en jeu). Curioscope se joue au téléphone, les autres mini-jeux restent à l’écran.' },
  { id: 'online', pic: 'monde', label: 'Multi en ligne', desc: 'Chaque équipe sur son navigateur (QR ou lien), cet écran est l’hôte. Curioscope se joue sur les appareils, sinon duel éclair de questions.' },
];

function ChoixSurface({ test, onClose, onPick }) {
  const nom = test.forceDefault ? `${tg(getDefaultMinigame().name)} (générique)` : tg(getMinigame(test.key).name);
  return createPortal(
    <div className="cu-root" style={{ zIndex: 260, background: 'none' }}>
      <div className="cu-voile" onClick={onClose}>
        <div className="cu-boite oe-boite" role="dialog" aria-modal="true" aria-label={nom} onClick={(e) => e.stopPropagation()}>
          <h3>{nom}</h3>
          <p>Tester sur quelle surface ?</p>
          <div className="oe-surfaces">
            {SURFACES.map((sf) => (
              <button key={sf.id} type="button" onClick={() => onPick(sf.id)}><Pic n={sf.pic} /><span>{sf.label}<small>{sf.desc}</small></span></button>
            ))}
          </div>
          <button type="button" className="cu-btn" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>, document.body,
  );
}

export default function OutilsEdition() {
  const [editeur, setEditeur] = useState(null); // 'questions' | 'equilibrage' | 'evenements'
  // Mini-jeu cliqué, en attente du choix de surface : { key, forceDefault }.
  const [test, setTest] = useState(null);
  // Abonnement aux questions : les mini-jeux à images (deblur/silhouette) ne
  // résolvent leur vrai nom qu'une fois le pool chargé (async) — sans ça, la
  // liste du testeur afficherait « Duel de rapidité » jusqu'au prochain rendu.
  useGameStore((s) => s.questions);
  const fermer = () => setEditeur(null);
  const ouvrirAnalyse = () =>
    window.open(`${window.location.origin}${import.meta.env.BASE_URL || '/'}?analyse`, '_blank', 'noopener');
  return (
    <>
      <h3>Outils d'édition</h3>
      <p>Ce que tu enregistres change le jeu de tout le monde, tout de suite.</p>
      <div className="oe-objets">
        <button type="button" onClick={() => setEditeur('questions')}><img src={oQuestions} alt="" /><span>Éditer les questions<small>et les thèmes</small></span></button>
        <button type="button" onClick={() => setEditeur('equilibrage')}><img src={oEquilibrage} alt="" /><span>Éditer l'équilibrage<small>objets, pouvoirs, butin, alchimie, sorts</small></span></button>
        <button type="button" onClick={() => setEditeur('evenements')}><img src={oEvenements} alt="" /><span>Éditer les événements<small>cartes du plateau</small></span></button>
        <button type="button" onClick={ouvrirAnalyse}><img src={oAnalyse} alt="" /><span>Analyse des parties<small>dans un nouvel onglet</small></span></button>
      </div>

      {/* Testeur de mini-jeux : lance un duel bac à sable (2 équipes de test,
          sauvegarde intacte — quitter avec ✕) sur N'IMPORTE QUEL mini-jeu,
          sans attendre de tomber dessus en partie. Le clic ouvre le CHOIX DE
          SURFACE — les surfaces distantes affichent ensuite un QR d'accès en
          jeu (SandboxSurfacePanel). */}
      <h3>Testeur de mini-jeux</h3>
      <p>Un duel d'essai entre deux équipes de test. La sauvegarde n'est pas touchée, on quitte avec ✕.</p>
      <div className="oe-cassettes">
        {MINIGAME_THEMES.map((key) => (
          // Libellé = nom du THÈME (distinct pour chaque entrée) ; le nom du MOTEUR
          // (partagé par plusieurs thèmes) passe en sous-titre.
          <button key={key} type="button" onClick={() => setTest({ key, forceDefault: false })}>
            <img src={imageFace(key)} alt="" loading="lazy" />
            <span>{THEMES[key]?.name || SUBJECTS[key]?.name || key.replace(/_/g, ' ')}<small>{tg(getMinigame(key).name)}</small></span>
          </button>
        ))}
        <button type="button" onClick={() => setTest({ key: MINIGAME_THEMES[0], forceDefault: true })}>
          <img src={imageFace(null)} alt="" loading="lazy" />
          <span>{tg(getDefaultMinigame().name)}<small>générique</small></span>
        </button>
      </div>
      {test && (
        <ChoixSurface test={test} onClose={() => setTest(null)}
          onPick={(surface) => {
            setTest(null);
            useGameStore.getState().devStartFight(test.key, test.forceDefault, surface);
          }} />
      )}
      {editeur === 'questions' && <QuestionsEditor onClose={fermer} />}
      {editeur === 'equilibrage' && <BalanceEditor onClose={fermer} />}
      {editeur === 'evenements' && <EventsEditor onClose={fermer} />}
    </>
  );
}
