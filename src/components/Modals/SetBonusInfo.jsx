// Encart « Set d'équipement » affiché dans le détail d'un objet (popover TBI +
// bottom-sheet mobile). Indique : à quel set l'objet appartient, combien de
// pièces l'équipe porte (pips X/taille, taille 2 à 4), et les bonus par palier
// (2 / 3 / 4 pièces, paliers vides sautés) — chaque palier est mis en avant
// (actif) ou grisé (verrouillé) selon le nombre de pièces.
// Les libellés des bonus réutilisent describeEffect (source unique effectText).
import { SETS } from '../../data/sets';
import { ITEMS, SLOT_KEYS } from '../../data/items';
import { useT } from '../../i18n';
import { locName } from '../../i18n/content';
import { equippedSetCounts, setSize, setTiers } from '../../logic/itemEffects';
import { describeEffect } from '../../logic/effectText';
import { itemImg, setPieceImgs } from '../../logic/itemAssets';
import '../../styles/set-info.css';

// Images historiques des pièces de set (coiffe/armure/amulette), en secours quand
// le catalogue ne donne pas d'image pour l'emplacement.
const PIECE_OF_SLOT = { head: 'coiffe', body: 'armure', feet: 'amulette' };
const cellKeyOf = (v) => (typeof v === 'string' ? v : v?.key); // tolère une instance enchantée

// Pièces du set, une par emplacement, dans l'ordre de SLOTS (coiffe, armure, bottes,
// accessoire) : lues dans le catalogue (objets dont item.set = clé du set), donc un
// set personnalisé ou une paire de bottes ajoutée en base apparaît sans code.
function setPieces(setKey) {
  const old = Object.fromEntries(setPieceImgs(setKey).map((p) => [p.piece, p.url]));
  const out = [];
  for (const slot of SLOT_KEYS) {
    const key = Object.keys(ITEMS).filter((k) => ITEMS[k]?.set === setKey && ITEMS[k].slot === slot).sort()[0];
    if (!key) continue;
    out.push({ slot, key, url: itemImg(ITEMS[key]) || old[PIECE_OF_SLOT[slot]] || null });
  }
  return out;
}

function Tier({ n, count, lines }) {
  const T = useT();
  if (!lines.length) return null;
  const active = count >= n;
  const need = n - count;
  return (
    <div className={'setinfo-tier' + (active ? ' is-active' : '')}>
      <div className="setinfo-tier-head">
        <span className="setinfo-tier-badge">{T('modal.set.pieces', { n })}</span>
        <span className="setinfo-tier-state">
          {active ? T('modal.set.active') : T('modal.set.need', { n: need })}
        </span>
      </div>
      <ul className="setinfo-tier-lines">
        {lines.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
    </div>
  );
}

export default function SetBonusInfo({ item, team }) {
  const T = useT();
  const setKey = item?.set;
  const set = setKey ? SETS[setKey] : null;
  if (!set) return null; // l'objet n'appartient à aucun set : rien à afficher

  const count = equippedSetCounts(team)[setKey] || 0;
  const size = setSize(set);
  const c = set.color || '#8a6d3a';
  // Une case par pièce ; « obtenue » si l'équipe porte dans cet emplacement un objet de ce set.
  const pieces = setPieces(setKey);
  const hasPiece = (slot) => ITEMS[cellKeyOf(team?.equipment?.[slot])]?.set === setKey;

  return (
    <div
      className="setinfo"
      style={{ '--set-color': c, '--set-tint': c + '16', '--set-edge': c + '66', '--set-soft': c + '26' }}
    >
      {pieces.some((p) => p.url) && (
        <div className="setinfo-art">
          {pieces.map(({ slot, key, url }) => (
            <div key={slot} className={'setinfo-piece' + (hasPiece(slot) ? ' got' : ' missing')}>
              {url && <img src={url} alt={locName(ITEMS[key])} draggable={false} />}
            </div>
          ))}
        </div>
      )}
      <div className="setinfo-head">
        <span className="setinfo-icon">{set.icon}</span>
        <span className="setinfo-name">{locName(set)}</span>
        <span className="setinfo-count">{Math.min(count, size)}<span className="setinfo-count-max">/{size}</span></span>
      </div>
      <div className="setinfo-pips" aria-label={T('modal.set.piecesEquipped', { n: Math.min(count, size), max: size })}>
        {Array.from({ length: size }).map((_, i) => (
          <span key={i} className={'setinfo-pip' + (i < count ? ' on' : '')} />
        ))}
      </div>
      {setTiers(set).map((t) => (
        <Tier key={t.n} n={t.n} count={count} lines={t.effects.map(describeEffect).filter(Boolean)} />
      ))}
    </div>
  );
}
