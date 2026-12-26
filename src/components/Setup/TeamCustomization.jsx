import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { CHARACTERS, characterById } from '../../data/characters';
import { useT } from '../../i18n';
import { Touche, sansEmoji } from './console/Pieces';

// Une cassette par équipe, l'étiquette au nom de l'équipe : pion cerclé de la couleur de l'équipe (le toucher ouvre le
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
    <div className="rg rg-equipes">
      {shown.map((team, k) => {
        const i = indices ? indices[k] : k;
        const isOpen = pickerOpen === i;
        const sprite = characterById(team.character)?.body;
        return (
          <div key={`setup-team-${i}`} className={`rg-equipe ${isOpen ? 'rg-equipe--ouverte' : ''}`} style={{ '--c': team.color }}>
            <div className="rg-equipe-k7">
              <button type="button" className="rg-pion" onClick={() => setPickerOpen(isOpen ? null : i)}
                aria-label={T('setup.teamAvatarAria', { n: i + 1 })} aria-expanded={isOpen}
                title={T('setup.teamColorAria', { name: team.name, color: team.color })}>
                {sprite ? <img src={sprite} alt="" /> : team.emoji}
              </button>
              <input id={`team-name-${i}`} className="rg-ecrit" type="text" value={team.name} maxLength={20}
                onChange={(e) => updateSetupTeam(i, { name: e.target.value })}
                aria-label={T('setup.teamNameAria', { n: i + 1 })} />
            </div>

            {lv2Mode && (
              <div className="rg-touches rg-lv2">
                <b className="rg-nom">{sansEmoji(T('setup.lv2Inline'))}</b>
                {[['allemand', 'Allemand'], ['espagnol', 'Espagnol']].map(([key, label]) => (
                  <Touche key={key} on={(team.lv2 || 'espagnol') === key} onClick={() => updateSetupTeam(i, { lv2: key })}>{label}</Touche>
                ))}
              </div>
            )}

            {isOpen && (
              <div className="rg-pions">
                {CHARACTERS.map((c) => (
                  <Touche key={c.id} on={team.character === c.id} aria-label={c.name} title={c.name}
                    onClick={() => { updateSetupTeam(i, { character: c.id, emoji: c.badge }); setPickerOpen(null); }}>
                    <img src={c.body} alt="" />
                  </Touche>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
