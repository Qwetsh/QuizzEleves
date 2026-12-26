import { motion, AnimatePresence } from 'framer-motion';
import { useT } from '../../i18n';
import Dice3D from './Dice3D';
import { useDe } from './useDe';

export default function Dice() {
  const T = useT();
  const {
    rolling, diceValue, usePower, openForge, pendingLanding, dieVisualOn, canOpenForge, disabled,
    team, faces, faceMods, canRelance, handleRoll,
  } = useDe();

  return (
    <div className="flex flex-col items-center gap-3">
      {canOpenForge ? (
        // Quand le dé est désactivé (lancer en cours, choix de voie, etc.) il est
        // grisé : on neutralise aussi le clic d'ouverture de la Forge pour ne pas
        // donner un contrôle qui PARAÎT inactif mais répond quand même.
        <div
          onClick={disabled ? undefined : openForge}
          role={disabled ? undefined : 'button'}
          title={disabled ? undefined : T('game.openForge')}
          style={{ cursor: disabled ? 'default' : 'pointer' }}
        >
          <Dice3D value={diceValue || 1} rolling={false} idleSpin={dieVisualOn} faces={faces} faceMods={faceMods} size={88} disabled={disabled} />
        </div>
      ) : (
        <Dice3D value={diceValue || 1} rolling={false} idleSpin={dieVisualOn} faces={faces} faceMods={faceMods} size={88} disabled={disabled} />
      )}

      <div style={{ fontSize: 14, fontFamily: 'var(--font-display)', color: pendingLanding ? 'var(--gold-600)' : 'var(--ink-500)' }}>
        {rolling ? T('game.diceSpinning') : pendingLanding ? (canRelance ? T('game.rerollPossible') : T('game.onTheWay')) : ''}
      </div>

      <button
        onClick={handleRoll}
        disabled={disabled}
        className="btn"
        style={{ width: '100%', ...(disabled ? { opacity: 0.5, cursor: 'not-allowed', filter: 'saturate(0.6)' } : {}) }}
      >
        {'\u{1F3B2}'} {T('game.rollDie')}
      </button>

      <AnimatePresence>
        {canRelance && (
          <motion.button
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onClick={() => usePower('relance')}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '8px 16px',
              borderRadius: 14,
              fontWeight: 600,
              fontSize: 14,
              border: '2px solid var(--gold-400)',
              background: 'linear-gradient(180deg, #fff7e2, #f3d997)',
              cursor: 'pointer',
              fontFamily: 'var(--font-ui)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.6), 0 2px 0 rgba(110,78,16,0.3)',
              transition: 'transform 100ms ease',
            }}
          >
            {'\u{1F3B2}'} {T('game.reroll')} <span style={{ opacity: 0.6 }}>(x{team.powers.relance.charges})</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
