// Le ponton du troc en 3D : même état et mêmes commandes que la fenêtre classique (useTroc).
// La scène n'écrit jamais elle-même en base : elle appelle les fonctions du hook.
import { useEffect } from 'react';
import { soundClick } from '../../logic/sounds';
import { basculer, composer, elaguer, useTroc } from '../../components/Online/useTroc';
import Ecran from './useEcran';
import troc from './troc';

export default function Troc3D({ echec, ...props }) {
  const t = useTroc(props); const { ouvert, me, teams, target, setGive, setWant, setTarget, hasDiplo, give, want } = t; const autre = target == null ? null : teams[target];
  // Un objet utilisé ou de l'or dépensé pendant qu'on négocie quitte le plateau ; une équipe disparue ramène au quai.
  useEffect(() => { if (!ouvert) return; setGive((s) => elaguer(s, me)); if (target != null && !autre) setTarget(null); else if (autre) setWant((s) => elaguer(s, autre)); }, [ouvert, me, autre, target, setGive, setWant, setTarget]);
  const jeu = {
    ...t, clic: soundClick, team: autre ? null : me, // au comptoir, les deux enseignes disent déjà qui est qui
    envoi: { give: composer(give, hasDiplo), want: composer(want, hasDiplo) },
    basculer: (cote, genre, cle) => (cote === 'give' ? setGive : setWant)((s) => ({ ...s, [genre]: basculer(s[genre], cle) })),
  };
  return <Ecran D={troc} ouvert={ouvert} jeu={jeu} fermer={t.fermer} echec={echec} />;
}
