// Onglets JOUEURS et RÉGLAGES de la console : ils hébergent les composants Setup
// existants dans l'habillage de la console (aucune règle ici).
import { useGameStore } from '../../../store/gameStore';
import { characterById } from '../../../data/characters';
import { EXTENSIONS, extOn } from '../../../extensions/registry';
import { EVENTS } from '../../../data/events';
import { Picto } from '../../Menu/Picto';
import TeamCount from '../TeamCount';
import TeamCustomization from '../TeamCustomization';
import LobbyPanel from '../LobbyPanel';
import ExtensionsChecklist from '../ExtensionsChecklist';
import BoardParams from '../BoardParams';
import EventsChecklist from '../EventsChecklist';
import ItemsChecklist, { equipmentItemKeys } from '../ItemsChecklist';
import StarterChestConfig from '../StarterChestConfig';
import RulesConfig from '../RulesConfig';
import OutilsEdition from './OutilsEdition';

const NIVEAU_ROBOT = { facile: 'Facile', moyen: 'Moyen', difficile: 'Difficile' };

// Adversaires IA (mode solo) — lecture seule : la composition se règle à l'accueil.
function Robots({ teams }) {
  return (
    <div className="cu-equipes">
      {teams.map((team, i) => {
        if (!team.isBot) return null;
        const sprite = characterById(team.character)?.body;
        return (
          <div key={`solo-bot-${i}`} className="cu-equipe cu-equipe--robot" style={{ '--equipe': team.color }}>
            <div>
              <span className="cu-pion">{sprite ? <img src={sprite} alt="" /> : team.emoji}</span>
              <b>{team.name}</b><em>{NIVEAU_ROBOT[team.botLevel] || team.botLevel}</em>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Contextuel au mode choisi à l'accueil : écran tactile = création d'équipes ici,
// téléphones = lobby QR. (En ligne, l'onglet n'existe pas : écran LOBBY dédié.)
export function PanneauJoueurs({ phoneMode, getPerimeter, plonger }) {
  const soloConfig = useGameStore((s) => s.soloConfig);
  const setupTeams = useGameStore((s) => s.setupTeams);
  return (
    <div className="cu-atelier cu-atelier--seul">
      <div className="cu-feuille">
        {phoneMode ? <LobbyPanel getPerimeter={getPerimeter} plonger={plonger} /> : soloConfig ? (<>
          <div className="cu-section">Ton équipe</div>
          <TeamCustomization indices={[0]} />
          <div className="cu-section">Adversaires (ordinateur)</div>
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
    events: sansEvenement ? 'Désactivés' : `Tous les ${bp.eventEveryX} tours, ${(enabledEvents || []).length} sur ${Object.keys(EVENTS).length}`,
    outils: 'Questions, équilibrage',
  };
  return (
    <div className="cu-atelier">
      <nav className="cu-rail" aria-label="Réglages">
        {(outils ? [...RUBRIQUES, RUBRIQUE_OUTILS] : RUBRIQUES).map((r) => (
          <button key={r.id} type="button" aria-pressed={rubrique === r.id} onClick={() => setRubrique(r.id)}>
            <Picto n={r.picto} /><span><b>{r.label}</b><small>{resume[r.id]}</small></span>
          </button>
        ))}
      </nav>
      <div className="cu-feuille" key={rubrique}>
        {rubrique === 'extensions' && <div className="cu-loupe qm-ext-compact"><ExtensionsChecklist embedded /></div>}
        {rubrique === 'plateau' && <div className="cu-loupe"><BoardParams /></div>}
        {rubrique === 'regles' && <div className="cu-loupe"><RulesConfig /></div>}
        {rubrique === 'events' && (
          <div className="cu-loupe" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div>
              <div className="field-label" style={{ marginBottom: 8 }}>Fréquence des événements</div>
              <div style={{ fontSize: 14, color: 'var(--ink-600)', marginBottom: 6 }}>
                Un événement {sansEvenement ? <strong>jamais (désactivés)</strong> : <>en moyenne <strong>tous les {bp.eventEveryX} tours</strong></>}
              </div>
              <input type="range" min={0} max={6} value={bp.eventEveryX ?? 0} aria-label="Fréquence des événements"
                onChange={(e) => setBoardParam('eventEveryX', Number(e.target.value))} style={{ width: '100%' }} />
            </div>
            <div style={{ borderTop: '2px solid #1f1a1733', paddingTop: 14 }}><EventsChecklist embedded /></div>
          </div>
        )}
        {rubrique === 'butin' && (objets ? (
          <div className="cu-loupe" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <StarterChestConfig />
            <div style={{ borderTop: '2px solid #1f1a1733', paddingTop: 14 }}><ItemsChecklist embedded /></div>
          </div>
        ) : (
          <div className="cu-vide">
            <Picto n="coffre" />
            <h3>Objets désactivés</h3>
            <p>Le coffre de départ, le butin et l'équipement dépendent de l'extension « Objets ». Active-la pour régler cette rubrique.</p>
            <button type="button" className="cu-btn" onClick={() => setRubrique('extensions')}><Picto n="ext" />Ouvrir les extensions</button>
          </div>
        ))}
        {rubrique === 'outils' && outils && <OutilsEdition />}
      </div>
    </div>
  );
}
