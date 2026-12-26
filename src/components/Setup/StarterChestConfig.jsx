// Configuration du COFFRE DE DÉPART (Setup, verrouillé en partie). Active/désactive
// le coffre et règle l'or (fixe ou aléatoire min–max), le nombre d'objets proposés
// et gardés, et la catégorie (consommables / équipements / les deux).
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import bourse from '../../monde3d/hud/images/bourse.webp';
import besace from '../../monde3d/hud/images/besace.webp';
import piece from '../../monde3d/hud/images/piece.webp';
import { Bascule, Compteur, Touches } from './console/Pieces';

const CATEGORIES = [
  { value: 'consumable', labelKey: 'setup.chestCatConsumable' },
  { value: 'equipment', labelKey: 'setup.chestCatEquipment' },
  { value: 'all', labelKey: 'setup.chestCatBoth' },
];

export default function StarterChestConfig() {
  const T = useT();
  const cfg = useGameStore((s) => s.starterChestConfig);
  const setCfg = useGameStore((s) => s.setStarterChestConfig);
  if (!cfg) return null;

  const enabled = cfg.enabled !== false;
  const hasard = cfg.goldMode === 'random';
  const propose = cfg.propose ?? 3, keep = cfg.keep ?? 1;
  const or = (label, cle, value, min, max) => (
    <Compteur label={T(label)} value={value} min={min} max={max} pas={5} onChange={(v) => setCfg({ [cle]: v })}><img src={piece} alt="" /></Compteur>
  );

  return (
    <div className="rg">
      <div className="rg-module rg-coffre">
        <button type="button" className="rg-levier" aria-pressed={enabled} onClick={() => setCfg({ enabled: !enabled })}>
          <Bascule on={enabled} /><b>{T('setup.chestTitle')}</b><span>{T('setup.chestDesc')}</span>
        </button>
        {enabled && (<>
          <div className="rg-lot">
            <img src={bourse} alt="" />
            <Touches label={T('setup.chestGoldLabel')} value={hasard ? 'random' : 'fixed'} onChange={(id) => setCfg({ goldMode: id })}
              options={[{ value: 'fixed', label: T('setup.chestModeFixed') }, { value: 'random', label: T('setup.chestModeRandom') }]} />
            <div className="rg-compteurs">
              {hasard ? (<>
                {or('setup.chestMin', 'goldMin', cfg.goldMin ?? 10, 0, cfg.goldMax ?? 30)}
                {or('setup.chestMax', 'goldMax', cfg.goldMax ?? 30, cfg.goldMin ?? 0, 500)}
              </>) : or('setup.chestAmount', 'gold', cfg.gold ?? 20, 0, 500)}
            </div>
            {hasard && <p>{T('setup.chestSameRoll')}</p>}
          </div>
          <div className="rg-lot">
            <img src={besace} alt="" />
            <Touches label={T('setup.chestItemsLabel')} value={cfg.category || 'consumable'} onChange={(id) => setCfg({ category: id })}
              options={CATEGORIES.map((c) => ({ value: c.value, label: T(c.labelKey) }))} />
            <div className="rg-compteurs">
              <Compteur label={T('setup.chestProposed')} value={propose} min={0} max={6} onChange={(v) => setCfg({ propose: v, keep: Math.min(keep, Math.max(1, v)) })} />
              <Compteur label={T('setup.chestKeep')} value={keep} min={1} max={Math.max(1, propose)} onChange={(v) => setCfg({ keep: v })} />
            </div>
            <p>{propose === 0 ? T('setup.chestGoldOnly') : T('setup.chestPickInfo', { keep: Math.min(keep, propose), propose })}</p>
          </div>
        </>)}
      </div>
    </div>
  );
}
