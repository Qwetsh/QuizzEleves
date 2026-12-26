import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import BoardPreview from './BoardPreview';
import { useUiStore } from '../../store/uiStore';

export default function BoardParams() {
  const T = useT();
  const params = useGameStore((s) => s.boardParams);
  const setBoardParam = useGameStore((s) => s.setBoardParam);
  const affichage = useUiStore((s) => s.affichage);
  const setAffichage = useUiStore((s) => s.setAffichage);

  return (
    <div>
      <div className="field-label">{T('setup.boardTitle')}</div>

      {/* Aperçu schématique live (longueur × largeur) */}
      <BoardPreview />

      {/* Affichage : propre à cet appareil, ne change rien aux règles ni à la partie */}
      <ChipGroup
        label={T('setup.boardView')}
        value={affichage}
        options={[
          { value: 'classique', label: T('setup.boardViewClassic') },
          { value: 'beau', label: T('setup.boardViewBeau') },
          { value: 'allege', label: T('setup.boardViewLight') },
        ]}
        onChange={setAffichage}
      />
      {affichage !== 'classique' && (
        <div style={{ fontSize: 12.5, color: 'var(--ink-500)', margin: '-6px 0 14px' }}>
          {T(affichage === 'beau' ? 'setup.boardViewBeauHint' : 'setup.boardViewLightHint')}
        </div>
      )}

      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 6 }}>
          {T('setup.boardSpacesPerLane')}<strong>{params.casesParVoie}</strong>
        </div>
        <input
          type="range" min={3} max={12} value={params.casesParVoie}
          onChange={(e) => setBoardParam('casesParVoie', Number(e.target.value))}
          style={{ accentColor: '#b8862c', width: '100%' }}
        />
      </div>

      <ChipGroup
        label={T('setup.boardParallelLanes')}
        value={params.nbVoies}
        options={[{ value: 2, label: T('setup.boardLanes', { n: 2 }) }, { value: 3, label: T('setup.boardLanes', { n: 3 }) }]}
        onChange={(v) => setBoardParam('nbVoies', v)}
      />

      <ChipGroup
        label={T('setup.boardSections')}
        value={params.nbSections}
        options={[{ value: 2, label: '2' }, { value: 3, label: '3' }, { value: 4, label: '4' }]}
        onChange={(v) => setBoardParam('nbSections', v)}
      />

      <ChipGroup
        label={T('setup.boardFinalLane')}
        value={params.voieFinale}
        options={[
          { value: 'court-long', label: T('setup.boardFinalShortLong') },
          { value: 'unique', label: T('setup.boardFinalUnique') },
          { value: 'aucune', label: T('setup.boardFinalNone') },
        ]}
        onChange={(v) => setBoardParam('voieFinale', v)}
      />

      <div>
        <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 6 }}>
          {T('setup.boardMixCorridors')}<strong>{params.couloirsMix}</strong>
        </div>
        <input
          type="range" min={0} max={8} value={params.couloirsMix}
          onChange={(e) => setBoardParam('couloirsMix', Number(e.target.value))}
          style={{ accentColor: '#b8862c', width: '100%' }}
        />
      </div>
      {/* La fréquence d'événements a migré dans l'onglet RÉGLAGES → ÉVÉNEMENTS. */}
    </div>
  );
}

function ChipGroup({ label, value, options, onChange }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 13, color: 'var(--ink-600)', marginBottom: 6 }}>{label}</div>
      <div className="flex gap-2.5 flex-wrap">
        {options.map((opt) => (
          <button
            key={opt.value}
            className={`chip ${value === opt.value ? 'is-active' : ''}`}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
