import { useT } from '../../../i18n';
import { locName } from '../../../i18n/content';
import { usePouvoirs } from './usePouvoirs';
import '../../../styles/power-cast.css';

export default function PowerButtons() {
  const T = useT();
  const { ultimes, castable, showContinue, confirmLanding, usePower } = usePouvoirs();

  return (
    <div className="flex flex-col items-center gap-3 mt-3">
      {ultimes.map((u) => (
        <button key={u.cle} onClick={u.agir}
          className="power-cast-btn" style={{ '--cast-color': u.couleur }}
          title={u.aide}>
          <span className="power-cast-disc">
            <span className="power-cast-icon">{u.icone}</span>
            <span className="power-cast-count">{u.cout}</span>
          </span>
          <span className="power-cast-name">{u.nom}</span>
        </button>
      ))}
      {castable.length > 0 && (
        <div className="power-cast-row" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%' }}>
          {castable.map((p) => {
            const { key, icon, charges, color } = p;
            const name = locName(p);
            return (
            <button
              key={key}
              onClick={() => usePower(key)}
              className="power-cast-btn"
              style={{ '--cast-color': color }}
              title={T('game.powerCharges', { name, charges: `${charges} ${T.plural('game.charge', charges)}` })}
            >
              <span className="power-cast-disc">
                <span className="power-cast-icon">{icon}</span>
                <span className="power-cast-count">{charges}</span>
              </span>
              <span className="power-cast-name">{name}</span>
            </button>
            );
          })}
        </div>
      )}

      {showContinue && (
        <button
          onClick={confirmLanding}
          style={{
            padding: '10px 28px',
            borderRadius: 14,
            background: 'linear-gradient(180deg, var(--gold-400), var(--gold-600))',
            border: 'none',
            color: '#fff',
            fontFamily: 'var(--font-display)',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4), inset 0 -3px 0 rgba(0,0,0,0.18), 0 4px 12px rgba(0,0,0,0.15)',
            animation: 'btn-pulse 2s ease-in-out infinite',
            transition: 'all 100ms ease',
          }}
        >
          {T('common.continue')}
        </button>
      )}
    </div>
  );
}
