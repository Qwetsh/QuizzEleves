// Défi Curioscope en solo : manches, repère et points, communs aux deux habillages.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { getUniverse, universeMetric, universeScore, pickSpot } from '../../data/universes';
import { spotPhoto } from '../Fight/minigames/Curioscope';
import { soundClick, soundCorrect } from '../../logic/sounds';
import { useT } from '../../i18n';

export function useCurio(ch) {
  const T = useT();
  const teams = useGameStore((s) => s.teams);
  const resolve = useGameStore((s) => s.curioChallengeResolve);
  const team = teams[ch.teamIndex];
  const numLocale = T.lang === 'en' ? 'en-US' : 'fr-FR';
  // Rotation uniquement parmi les univers qui ont des spots (cf. Curioscope.jsx).
  const universes = (() => {
    const ok = (ch.universes || []).filter((id) => (getUniverse(id)?.spots() || []).length > 0);
    return ok.length ? ok : ['monde_reel'];
  })();

  const [roundNo, setRoundNo] = useState(1);
  const [total, setTotal] = useState(0);
  const [spot, setSpot] = useState(null);
  const [mark, setMark] = useState(null);
  const [reveal, setReveal] = useState(null); // { d, pts } | null
  const usedIds = useRef([]);
  const uRef = useRef(getUniverse(universes[0]) || getUniverse('monde_reel'));

  // Tirage du spot à chaque manche (rotation des univers + LRU + exclusion).
  useEffect(() => {
    const uid = universes[(roundNo - 1) % universes.length];
    const u = getUniverse(uid) || getUniverse('monde_reel');
    uRef.current = u;
    const st = useGameStore.getState();
    const s = pickSpot(u, (st.curioSeen || {})[u.id] || {}, roundNo, new Set(usedIds.current));
    if (!s) { resolve(total); return; }
    usedIds.current = [...usedIds.current, s.id];
    st.curioMarkSeen(u.id, s.id);
    setSpot(s); setMark(null); setReveal(null);
  }, [roundNo]);

  const u = uRef.current;

  const fmtDist = (d) => {
    if (d < 1) return T('fight.geo.pileDessus');
    return T(u.unit === 'km' ? 'fight.geo.km' : 'curio.dist.lieues', { n: d.toLocaleString(numLocale) });
  };

  const place = (pos) => { if (!reveal) { soundClick(); setMark(pos); } };

  const validate = () => {
    if (!mark || reveal) return;
    const d = universeMetric(u, mark, spot);
    const pts = universeScore(u, d);
    soundCorrect();
    setReveal({ d, pts });
    setTotal((t) => t + pts);
  };

  const next = () => {
    if (!reveal) return;
    soundClick();
    if (roundNo >= ch.rounds) resolve(total);
    else setRoundNo((r) => r + 1);
  };

  return { T, team, u, spot, mark, reveal, total, roundNo, numLocale, fmtDist, place, validate, next, photo: spot && spotPhoto(spot) };
}
