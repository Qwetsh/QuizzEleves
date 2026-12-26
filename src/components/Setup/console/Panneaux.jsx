// Onglets JOUEURS et RÉGLAGES : un seul gros appareil, façade anthracite et joues en noyer,
// posé dans la chambre. Il héberge les composants Setup (aucune règle ici).
import { useGameStore } from '../../../store/gameStore';
import { characterById } from '../../../data/characters';
import { EXTENSIONS, extOn } from '../../../extensions/registry';
import { EVENTS } from '../../../data/events';
import { Picto } from '../../Menu/Picto';
import TeamCount from '../TeamCount';
import TeamCustomization from '../TeamCustomization';
import ExtensionsChecklist from '../ExtensionsChecklist';
import BoardParams from '../BoardParams';
import EventsChecklist from '../EventsChecklist';
import ItemsChecklist, { equipmentItemKeys } from '../ItemsChecklist';
import StarterChestConfig from '../StarterChestConfig';
import RulesConfig from '../RulesConfig';
import OutilsEdition from './OutilsEdition';
import besace from '../../../monde3d/hud/images/besace.webp';
import { Etiqueteuse, Molette, Touche } from './Pieces';

const NIVEAU_ROBOT = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile' };

// Adversaires IA (mode solo) — lecture seule : la composition se règle à l'accueil.
function Robots({ teams }) {
  return (
    <div className="rg rg-equipes">
      {teams.map((team, i) => {
        if (!team.isBot) return null;
        const sprite = characterById(team.character)?.body;
        return (
          <div key={`solo-bot-${i}`} className="rg-equipe rg-equipe--robot" style={{ '--c': team.color }}>
            <div className="rg-equipe-k7">
              <span className="rg-pion">{sprite ? <img src={sprite} alt="" /> : team.emoji}</span>
              <b>{team.name}</b><em>{NIVEAU_ROBOT[team.botLevel] || team.botLevel}</em>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Contextuel au mode choisi à l'accueil : écran tactile = création d'équipes ici,
// téléphones = salle d'attente plein écran (Attente/SalleAttente, ouverte par
// SelectionCassettes). En ligne, l'onglet n'existe pas : écran LOBBY dédié.
export function PanneauJoueurs() {
  const soloConfig = useGameStore((s) => s.soloConfig);
  const setupTeams = useGameStore((s) => s.setupTeams);
  return (
    <div className="rg-caisse rg-caisse--seule">
      <div className="rg-feuille rg">
        {soloConfig ? (<>
          <Etiqueteuse>Ton équipe</Etiqueteuse>
          <TeamCustomization indices={[0]} />
          <Etiqueteuse>Adversaires (ordinateur)</Etiqueteuse>
          <Robots teams={setupTeams} />
        </>) : (<><TeamCount /><TeamCustomization /></>)}
      </div>
    </div>
  );
}

const RUBRIQUES = [
  { id: 'extensions', picto: 'ext', label: 'Extensions' },
  { id: 'plateau', picto: 'plateau', label: 'Plateau' },
  { id: 'regles', picto: 'duel', label: 'Règles' },
  { id: 'butin', picto: 'coffre', label: 'Butin et objets' },
  { id: 'events', picto: 'eclair', label: 'Événements' },
];
// Ajoutée seulement quand les outils sont déverrouillés (dev, ou triple-clic sur
// la marque + code ; jamais hors ligne).
const RUBRIQUE_OUTILS = { id: 'outils', picto: 'outil', label: 'Outils et éditeurs' };

// Rail de rubriques + rubrique active : une seule visible à la fois.
export function PanneauReglages({ rubrique, setRubrique, outils }) {
  const extensions = useGameStore((s) => s.extensions);
  const bp = useGameStore((s) => s.boardParams) || {};
  const setBoardParam = useGameStore((s) => s.setBoardParam);
  const forcedDuels = useGameStore((s) => s.forcedDuels);
  const enabledEvents = useGameStore((s) => s.enabledEvents);
  const enabledItems = useGameStore((s) => s.enabledItems);
  const starterChestConfig = useGameStore((s) => s.starterChestConfig);

  const objets = extOn(extensions, 'equipment'); // coffre/objets dépendent de l'extension « Objets »
  const nbExt = EXTENSIONS.filter((e) => extOn(extensions, e.id)).length;
  const sansEvenement = (bp.eventEveryX ?? 0) < 1;
  const cles = equipmentItemKeys();
  const nbObjets = (enabledItems || []).filter((k) => cles.includes(k)).length;
  const coffre = starterChestConfig ? starterChestConfig.enabled !== false : false;
  const resume = {
    extensions: `${nbExt} active${nbExt > 1 ? 's' : ''}`,
    plateau: `${bp.casesParVoie ?? '?'} cases, ${bp.nbVoies ?? '?'} voies`,
    regles: forcedDuels ? 'Duels forcés' : 'Duels au choix',
    butin: objets ? `${nbObjets} objets, ${coffre ? 'avec' : 'sans'} coffre` : 'Extension requise',
    events: sansEvenement ? 'Désactivés' : `Tous les ${bp.eventEveryX}\u00a0tours, ${(enabledEvents || []).length}\u00a0sur\u00a0${Object.keys(EVENTS).length}`,
    outils: 'Questions, équilibrage',
  };
  return (
    <div className="rg-caisse">
      <nav className="rg-rubriques" aria-label="Réglages">
        {(outils ? [...RUBRIQUES, RUBRIQUE_OUTILS] : RUBRIQUES).map((r) => (
          <Touche key={r.id} on={rubrique === r.id} className="rg-touche--noire" onClick={() => setRubrique(r.id)}>
            <Picto n={r.picto} /><span><b>{r.label}</b><small>{resume[r.id]}</small></span>
          </Touche>
        ))}
      </nav>
      {rubrique === 'outils' ? <div className="cu-feuille">{outils && <OutilsEdition />}</div> : (
        <div className={`rg-feuille rg rg-feuille--${rubrique}`} key={rubrique}>
          {rubrique === 'extensions' && <ExtensionsChecklist />}
          {rubrique === 'plateau' && <BoardParams />}
          {rubrique === 'regles' && <RulesConfig />}
          {rubrique === 'events' && (<>
            <div className="rg-module rg-frequence">
              <Molette label="Fréquence des événements" value={bp.eventEveryX ?? 0} max={6} repere={(n) => (n ? String(n) : 'Jamais')} onChange={(n) => setBoardParam('eventEveryX', n)} />
              <div>
                <Etiqueteuse>Fréquence des événements</Etiqueteuse>
                <p className="rg-lcd rg-lcd--texte" role="status">{sansEvenement ? 'Aucun événement.' : <>Un événement en moyenne <b>{bp.eventEveryX > 1 ? `tous les ${bp.eventEveryX} tours` : 'à chaque tour'}</b>.</>}</p>
              </div>
            </div>
            <EventsChecklist />
          </>)}
          {rubrique === 'butin' && (objets ? (<><StarterChestConfig /><ItemsChecklist /></>) : (
            <div className="rg-module rg-vide">
              <img src={besace} alt="" />
              <Etiqueteuse>Objets désactivés</Etiqueteuse>
              <p>Le coffre de départ, le butin et l'équipement dépendent de l'extension « Objets ». Active-la pour régler cette rubrique.</p>
              <Touche onClick={() => setRubrique('extensions')}>Ouvrir les extensions</Touche>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
