// Table des sorts sur le TBI : MÊME interface que l'app élève (SpellTableView +
// CodexView réutilisés) dans une modale au format téléphone — c'est le repli
// « sans téléphone » et l'outil de test DEV. Le cast est appliqué DIRECTEMENT
// pour l'équipe active (castSpellFor) ; la modale SE FERME sur une incantation
// aboutie (cast/découverte/fizzle) pour laisser la cérémonie plein écran
// (SpellCeremony, zIndex 80 < modale 120) se jouer au tableau.
import { useState } from 'react';
import { tFor } from '../../i18n';
import SpellTableView from '../Mobile/SpellTableView';
import CodexView from '../Mobile/CodexView';
import { aiguiller } from './aiguiller';
import { partie, useTableSorts } from './useTableSorts';

// `dock` (jeu en ligne) : table PRIVÉE de MON équipe, incantation via l'intent
// `castSpell` (dock.dispatch) — la cérémonie joue via le snapshot diffusé.
function SpellTableClassique({ dock = null }) {
  const { show, close, team, teamIdx, en, magic, equipes: teamList, locked, incanter } = useTableSorts(dock);
  const [sub, setSub] = useState('table');

  if (!show || !team) return null;
  const T = tFor(en);

  // Incantation partie au moteur (réussie, découverte OU fizzle) : place à la
  // cérémonie. Refus silencieux (noMana/cooldown/busy) : la table reste ouverte.
  // À distance, l'issue n'est connue que par l'hôte : on ferme dans tous les cas.
  const onCast = (payload) => { if (partie(incanter(payload))) close(); };

  return (
    <div onClick={close} style={{ position: 'fixed', inset: 0, zIndex: 120, background: 'rgba(20,12,30,0.62)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div onClick={(e) => e.stopPropagation()} className="mgc-root" style={{ width: 'min(480px,96vw)', height: 'min(88vh,880px)', borderRadius: 20, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: '0 24px 60px rgba(0,0,0,0.55)' }}>
        <button onClick={close} aria-label="✕" style={{ position: 'absolute', top: 8, right: 10, zIndex: 80, width: 32, height: 32, borderRadius: 16, border: 'none', background: 'rgba(150,120,255,0.2)', color: '#cdb4ff', fontSize: 18, cursor: 'pointer' }}>✕</button>
        <div style={{ textAlign: 'center', padding: '10px 40px 0', fontFamily: "'Baloo 2', var(--font-display), sans-serif", fontWeight: 800, fontSize: 19, color: '#efe6ff' }}>
          {'\u{2728}'} {team.emoji} {team.name}
        </div>
        <div className="mgc-seg">
          <button className={sub === 'table' ? 'is-on' : ''} onClick={() => setSub('table')}>{'\u{1FA84}'} {T('mobile.magic.table')}</button>
          <button className={sub === 'codex' ? 'is-on' : ''} onClick={() => setSub('codex')}>{'\u{1F4D6}'} {T('mobile.magic.codex')}</button>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          {sub === 'table' ? (
            <SpellTableView
              magic={magic}
              knownRunes={team.knownRunes || []}
              knownSpells={team.knownSpells || []}
              teams={teamList}
              myIdx={teamIdx}
              locked={locked}
              en={en}
              onCast={onCast}
              bottomInset={8}
            />
          ) : (
            <CodexView knownRunes={team.knownRunes || []} knownSpells={team.knownSpells || []} faceMods={team.faceMods || {}} en={en} />
          )}
        </div>
      </div>
    </div>
  );
}

export default aiguiller(SpellTableClassique, () => import('../../monde3d/menus/Sorts3D'));
