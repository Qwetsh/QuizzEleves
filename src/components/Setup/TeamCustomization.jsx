import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { CHARACTERS, characterById } from '../../data/characters';
import { useT } from '../../i18n';
import '../../styles/menu.css';

// Fiches d'équipe : pion cerclé de la couleur de l'équipe (le toucher ouvre le
// choix du personnage), nom modifiable sur une ligne.
// `indices` : sous-ensemble d'équipes à afficher (mode solo : l'humain seul,
// les bots ont leurs cartes en lecture seule) — défaut : toutes.
export default function TeamCustomization({ indices }) {
  const T = useT();
  const setupTeams = useGameStore((s) => s.setupTeams);
  const updateSetupTeam = useGameStore((s) => s.updateSetupTeam);
  const lv2Mode = useGameStore((s) => s.lv2Mode);
  // Index de l'equipe dont le picker d'avatar est ouvert (null = ferme)
  const [pickerOpen, setPickerOpen] = useState(null);
  const shown = indices
    ? indices.map((i) => setupTeams[i]).filter(Boolean)
    : setupTeams;

  return (
    <div className="cu-equipes">
      {shown.map((team, k) => {
        const i = indices ? indices[k] : k;
        const isOpen = pickerOpen === i;
        const sprite = characterById(team.character)?.body;
        return (
          <div key={`setup-team-${i}`} className={`cu-equipe ${isOpen ? 'cu-equipe--ouverte' : ''}`} style={{ '--equipe': team.color }}>
            <div>
              <button type="button" className="cu-pion" onClick={() => setPickerOpen(isOpen ? null : i)}
                aria-label={T('setup.teamAvatarAria', { n: i + 1 })} aria-expanded={isOpen}
                title={T('setup.teamColorAria', { name: team.name, color: team.color })}>
                {sprite ? <img src={sprite} alt="" /> : team.emoji}
              </button>
              <input id={`team-name-${i}`} className="cu-champ" type="text" value={team.name} maxLength={20}
                onChange={(e) => updateSetupTeam(i, { name: e.target.value })}
                aria-label={T('setup.teamNameAria', { n: i + 1 })} />
            </div>

            {lv2Mode && (
              <div className="cu-lv2">
                <span>{T('setup.lv2Inline')}</span>
                {[['allemand', 'Allemand'], ['espagnol', 'Espagnol']].map(([key, label]) => (
                  <button key={key} type="button" className="cu-puce" aria-pressed={(team.lv2 || 'espagnol') === key}
                    onClick={() => updateSetupTeam(i, { lv2: key })}>{label}</button>
                ))}
              </div>
            )}

            {isOpen && (
              <div className="cu-pions">
                {CHARACTERS.map((c) => (
                  <button key={c.id} type="button" aria-pressed={team.character === c.id} aria-label={c.name} title={c.name}
                    onClick={() => { updateSetupTeam(i, { character: c.id, emoji: c.badge }); setPickerOpen(null); }}>
                    <img src={c.body} alt="" />
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
