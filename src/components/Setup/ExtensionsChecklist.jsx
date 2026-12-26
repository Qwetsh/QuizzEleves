import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { EXTENSIONS, EXT_BY_ID, extOn } from '../../extensions/registry';
import { EXTENSION_IMG, COMING_SOON } from '../../data/extensionAssets';
import { useT } from '../../i18n';
import { Bascule } from './console/Pieces';
import '../../styles/extensions.css';

// Les EXTENSIONS de la partie (modules activables), rangées sur une étagère comme des
// films dans leur jaquette : toucher une jaquette l'allume ou l'éteint. L'afficheur du bas
// explique celle qu'on touche ou qu'on survole. Choisi au Setup, puis verrouillé en cours
// de jeu (toggleExtension ignore hors phase 'setup').
const PAR_CASIER = 3;

export default function ExtensionsChecklist() {
  const T = useT();
  const extensions = useGameStore((s) => s.extensions);
  const toggleExtension = useGameStore((s) => s.toggleExtension);
  const [lue, setLue] = useState(null); // extension expliquée par l'afficheur

  const films = [
    ...EXTENSIONS,
    // « À venir » : simple aperçu, rien à allumer.
    ...COMING_SOON.map((c) => ({ ...c, name: T.lang === 'en' ? (c.name_en || c.name) : c.name, bientot: true })),
  ];
  const casiers = Array.from({ length: Math.ceil(films.length / PAR_CASIER) }, (_, i) => films.slice(i * PAR_CASIER, (i + 1) * PAR_CASIER));
  const image = (e) => (EXTENSION_IMG[e.id] ? <img src={EXTENSION_IMG[e.id]} alt="" draggable={false} /> : <em aria-hidden="true">{e.icon}</em>);
  const besoins = (e) => (e.requires || []).map((id) => EXT_BY_ID[id]).filter(Boolean);
  const vue = EXT_BY_ID[lue];

  return (
    <div className="rg ext">
      <div className="ext-etagere">
        {casiers.map((casier) => (
          <div key={casier[0].id} className="ext-casier">
            {casier.map((e) => {
              if (e.bientot) return <div key={e.id} className="ext-film ext-film--bientot" aria-label={`${e.name} : ${T('setup.comingSoon')}`}>{image(e)}<b>{T('setup.comingSoon')}</b></div>;
              const on = extOn(extensions, e.id), avec = besoins(e);
              return (
                <button key={e.id} type="button" aria-pressed={on} aria-label={e.name} aria-describedby="ext-notice" className="ext-film"
                  onPointerEnter={(ev) => { if (ev.pointerType === 'mouse') setLue(e.id); }} onFocus={() => setLue(e.id)}
                  onClick={() => { setLue(e.id); toggleExtension(e.id); }}>
                  {image(e)}
                  {avec.length > 0 && <small>+ {avec.map((r) => r.short || r.name).join(', ')}</small>}
                  <Bascule on={on} />
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p id="ext-notice" className="rg-lcd ext-notice" role="status">
        {vue ? (<>
          <b>{vue.name}</b> {vue.desc.replace(/\p{Extended_Pictographic}\uFE0F?\s*/gu, '')}
          {besoins(vue).length > 0 && <> <strong>{T('setup.extRequires')} {besoins(vue).map((r) => r.name).join(', ')}.</strong></>}
        </>) : T('setup.extensionsHint')}
      </p>
    </div>
  );
}
