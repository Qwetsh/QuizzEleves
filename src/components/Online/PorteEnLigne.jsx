// La porte d'une partie en ligne : tout ce que voit un invité quand il n'est ni dans la
// salle d'attente ni en jeu. Même île et même petite télé que sur le téléphone des élèves.
//   connexion   : on cherche la partie
//   code        : lien sans code, il tape les quatre lettres
//   introuvable : aucune partie pour ce code, il le corrige ou réessaie
//   reseau      : pas de réponse ; on réessaie tout seul (voir OnlineClient)
//   finie       : l'hôte a fermé la partie, un autre code ouvre la suivante
import { useEffect, useRef, useState } from 'react';
import { onlineJoinUrl } from '../../logic/sessionConfig';
import { tFor } from '../../i18n';
import { Ecran, PetiteTele } from '../Attente/EquipeTel';

const TEXTES = {
  code: ['mobile.appTitle', 'mobile.doorCode'],
  introuvable: ['mobile.doorLost', 'mobile.doorLostHow'],
  reseau: ['mobile.doorOffline', 'mobile.doorOfflineHow'],
  finie: ['mobile.doorEnded', 'mobile.doorEndedHow'],
};

export default function PorteEnLigne({ etat, code = '', englishMode = false, occupe = false, onReessayer }) {
  const T = tFor(englishMode);
  const depart = etat === 'finie' ? '' : code.toUpperCase().slice(0, 4);
  const [val, setVal] = useState(depart);
  const champ = useRef(null);
  const figee = etat === 'connexion' || etat === 'reseau';
  useEffect(() => { setVal(depart); }, [depart]);
  // À la souris, on peut taper tout de suite ; au doigt, le clavier cacherait l'écran.
  useEffect(() => { if (!figee && window.matchMedia?.('(hover: hover)').matches) champ.current?.focus(); }, [figee]);

  if (etat === 'connexion') {
    return (
      <Ecran plein pas="porte">
        <div className="sa-doux">
          <PetiteTele val={val} attend />
          <div className="sa-porte"><p className="sa-dit" role="status">{T('mobile.connectingTo', { code: val })}</p></div>
        </div>
      </Ecran>
    );
  }

  const meme = etat === 'reseau' || (etat === 'introuvable' && val === depart);
  const ok = () => {
    if (occupe || val.length < 4) return;
    // Autre partie : on repart d'une page neuve, sans rien garder de celle-ci.
    if (meme) onReessayer(); else window.location.assign(onlineJoinUrl(val));
  };
  const [titre, dit] = TEXTES[etat];
  return (
    <Ecran plein pas="porte">
      <div>
        <PetiteTele val={val} setVal={figee ? null : setVal} onOk={ok} champ={champ} label={T('mobile.doorCode')} refuse={meme} />
        <div className="sa-porte">
          <h1>{T(titre)}</h1>
          <p className="sa-dit" role="status">{T(dit)}</p>
          <button type="button" className="sa-gros-b" disabled={occupe || val.length < 4} onClick={ok}>
            {T(occupe ? 'mobile.connecting' : meme ? 'mobile.doorRetry' : 'mobile.join')}
          </button>
          <a className="sa-lien" href={import.meta.env.BASE_URL || '/'}>{T('mobile.doorHome')}</a>
        </div>
      </div>
    </Ecran>
  );
}
