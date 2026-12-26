import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import BoardPreview from './BoardPreview';
import { useUiStore } from '../../store/uiStore';
import { Glissiere, Touches } from './console/Pieces';

export default function BoardParams() {
  const T = useT();
  const params = useGameStore((s) => s.boardParams);
  const setBoardParam = useGameStore((s) => s.setBoardParam);
  const affichage = useUiStore((s) => s.affichage);
  const setAffichage = useUiStore((s) => s.setAffichage);
  const choix = (label, cle, options) => <Touches label={T(label)} value={params[cle]} options={options} onChange={(v) => setBoardParam(cle, v)} />;
  const curseur = (label, cle, min, max) => <Glissiere label={T(label)} value={params[cle]} min={min} max={max} onChange={(v) => setBoardParam(cle, v)} />;

  return (
    <div className="rg rg-plateau">
      <BoardPreview />
      <div className="rg-module rg-duo">
        {curseur('setup.boardSpacesPerLane', 'casesParVoie', 3, 12)}
        {curseur('setup.boardMixCorridors', 'couloirsMix', 0, 8)}
      </div>
      <div className="rg-module rg-trio">
        {choix('setup.boardParallelLanes', 'nbVoies', [2, 3].map((n) => ({ value: n, label: T('setup.boardLanes', { n }) })))}
        {choix('setup.boardSections', 'nbSections', [2, 3, 4].map((n) => ({ value: n, label: n })))}
        {choix('setup.boardFinalLane', 'voieFinale', [
          { value: 'court-long', label: T('setup.boardFinalShortLong') },
          { value: 'unique', label: T('setup.boardFinalUnique') },
          { value: 'aucune', label: T('setup.boardFinalNone') },
        ])}
      </div>
      {/* Affichage : propre à cet appareil, ne change rien aux règles ni à la partie */}
      <div className="rg-module">
        <Touches label={T('setup.boardView')} value={affichage} onChange={setAffichage} options={[
          { value: 'classique', label: T('setup.boardViewClassic') },
          { value: 'beau', label: T('setup.boardViewBeau') },
          { value: 'allege', label: T('setup.boardViewLight') },
        ]}>
          {affichage !== 'classique' && <p>{T(affichage === 'beau' ? 'setup.boardViewBeauHint' : 'setup.boardViewLightHint')}</p>}
        </Touches>
      </div>
      {/* La fréquence d'événements se règle dans RÉGLAGES → ÉVÉNEMENTS. */}
    </div>
  );
}
