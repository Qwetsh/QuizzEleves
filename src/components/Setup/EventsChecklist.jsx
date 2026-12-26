import { useGameStore } from '../../store/gameStore';
import { EVENTS, eventTone } from '../../data/events';
import { EVENT_IMG } from '../../data/eventAssets';
import { useT } from '../../i18n';
import { locName, locDesc } from '../../i18n/content';
import { Rangee, Touche, Tranche, sansEmoji } from './console/Pieces';

// Les événements sont TRIÉS par « ton » (positif / négatif / pari) via eventTone().
// Le boss (« le Prof ») a sa propre section car il ne se déclenche qu'avec des
// matières scolaires. Chaque tranche porte une étiquette d'extension requise s'il y a
// lieu. Le classement est purement cosmétique (le tirage n'en dépend pas).

const GROUP_ORDER = ['positive', 'negative', 'gamble', 'boss', 'other'];
const GROUP_LABEL = {
  positive: 'setup.eventsGroupPositive',
  negative: 'setup.eventsGroupNegative',
  gamble: 'setup.eventsGroupGamble',
  boss: 'setup.eventsGroupBoss',
  other: 'setup.eventsGroupOther',
};
const GROUP_ACCENT = {
  positive: '#3f9d5a',
  negative: '#c23a24',
  gamble: '#e0a02a',
  boss: '#6b46c1',
  other: '#7a6a55',
};

// Extensions requises → badges. `requiresSchool` (boss) est porté par la section
// dédiée + la note, donc pas de badge redondant.
function eventBadges(ev, T) {
  const b = [];
  if (ev.needsItems) b.push({ label: T('setup.eventsBadgeItems'), color: '#8a6418' });
  const req = ev.requires || [];
  if (req.includes('alchemy')) b.push({ label: T('setup.eventsBadgeAlchemy'), color: '#2c7a43' });
  if (req.includes('enchant')) b.push({ label: T('setup.eventsBadgeEnchant'), color: '#6b46c1' });
  if (ev.requiresPhone) b.push({ label: T('setup.eventsBadgePhone'), color: '#2c6fb5' });
  return b;
}

export default function EventsChecklist() {
  const T = useT();
  const enabledEvents = useGameStore((s) => s.enabledEvents);
  const toggleEvent = useGameStore((s) => s.toggleEvent);
  const setAllEvents = useGameStore((s) => s.setAllEvents);
  const setEventsFor = useGameStore((s) => s.setEventsFor);

  const allKeys = Object.keys(EVENTS);
  const allChecked = enabledEvents.length === allKeys.length;
  const tout = (on) => T(on ? 'setup.eventsUncheckAll' : 'setup.eventsCheckAll');
  // Répartition des clés par groupe (dans l'ordre du catalogue).
  const groups = {};
  allKeys.forEach((key) => { (groups[eventTone(key)] ||= []).push(key); });

  return (
    <div className="rg">
      <div className="rg-tete">
        <b className="rg-nom">{T('setup.eventsTitle', { n: enabledEvents.length, total: allKeys.length })}</b>
        <Touche className="rg-touche--petite" onClick={() => setAllEvents(!allChecked)}>{tout(allChecked)}</Touche>
      </div>
      {GROUP_ORDER.filter((g) => groups[g]?.length).map((g) => {
        const keys = groups[g];
        const onCount = keys.filter((k) => enabledEvents.includes(k)).length;
        const allOn = onCount === keys.length;
        return (
          <Rangee key={g} titre={sansEmoji(T(GROUP_LABEL[g]))} compte={T('setup.eventsGroupCount', { n: onCount, total: keys.length })}
            action={tout(allOn)} onAction={() => setEventsFor(keys, !allOn)} note={g === 'boss' ? T('setup.eventsBossNote') : null}>
            {keys.map((key) => (
              <Tranche key={key} on={enabledEvents.includes(key)} couleur={GROUP_ACCENT[g]} img={EVENT_IMG[key]} icone={EVENTS[key].icon}
                nom={locName(EVENTS[key])} note={locDesc(EVENTS[key])} badges={eventBadges(EVENTS[key], T)} onClick={() => toggleEvent(key)} />
            ))}
          </Rangee>
        );
      })}
    </div>
  );
}
