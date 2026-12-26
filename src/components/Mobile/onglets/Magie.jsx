import { useMemo, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { tFor } from '../../../i18n';
import { Page } from './pieces';
import TableSorts from './TableSorts';
import Codex from './Codex';
import '../../../styles/tel-magie.css';

const RIEN = [], AUCUNE = {};
// La tour des sorts : la table où l'on trace ses runes, et le grimoire posé à côté. On passe de l'un à l'autre en touchant l'objet.
// L'incantation part en ordre `castSpell` ; le tableau reste l'autorité (coût, sort trouvé, découverte, échec).
export function MagicView({ session, teamIdx, code, token }) {
  const team = session.teams[teamIdx], en = !!session.englishMode, T = tFor(en), m = team.magic;
  const [lit, setLit] = useState(false), [page, setPage] = useState(0), [seq, setSeq] = useState([]), [plan, setPlan] = useState(null), [montre, setMontre] = useState(null);
  const magic = useMemo(() => ({ ...(m || {}), lastCastAt: team.lastCastAt || 0 }), [m, team.lastCastAt]);
  const runes = team.knownRunes || RIEN, sorts = team.knownSpells || RIEN;
  return (
    <Page session={session} teamIdx={teamIdx} lieu="sorts" className={`tl-sorts${lit ? ' tl-lisant' : ''}`}>
      {lit ? (
        <Codex
          runes={runes} sorts={sorts} marques={team.faceMods || AUCUNE} en={en} T={T} page={page} setPage={setPage} onTable={() => setLit(false)}
          onRune={(k) => { setMontre(k); setPlan(null); setLit(false); }}
          onSort={(s) => { setPlan(s); setMontre(null); if (!seq.every((k, i) => k === s.runes[i])) setSeq([]); setLit(false); }}
        />
      ) : (
        <TableSorts
          magic={magic} runes={runes} sorts={sorts} teams={session.teams || RIEN} myIdx={teamIdx}
          locked={!!session.locked || session.status === 'finished'} en={en} T={T} onLivre={() => setLit(true)}
          seq={seq} setSeq={setSeq} plan={plan} setPlan={setPlan} montre={montre} setMontre={setMontre}
          onCast={(payload) => sendIntent(code, token, 'castSpell', payload).catch(() => {})}
        />
      )}
    </Page>
  );
}
