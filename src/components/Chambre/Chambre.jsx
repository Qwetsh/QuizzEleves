// La chambre : l'accueil et le choix des cassettes, dans un seul décor continu.
// La phase du jeu dit où regarder ; la caméra (Decor) fait le reste.
//   phase « home »  → le menu dans la télé
//   phase « setup » → la console des cassettes (ou les réglages, dans la télé)
import '@fontsource/archivo-black/400.css';
import '@fontsource/vt323/400.css';
import '@fontsource/hanken-grotesk/500.css';
import '@fontsource/hanken-grotesk/600.css';
import '@fontsource/hanken-grotesk/800.css';
import '../../styles/chambre.css';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import SelectionCassettes, { cassettesEnPlace, EtagereAuRepos } from '../Setup/SelectionCassettes';
import Decor, { Dans, useChambre } from './Decor';
import Magneto from './Magneto';
import MenuTele from './MenuTele';

function Scene({ live, demo }) {
  const phase = useGameStore((s) => s.phase);
  const { etat, etroit, plonge } = useChambre();
  const duels = useUiStore((s) => s.duelsLibres); // la page des duels est ouverte par-dessus : le menu se tait
  if (live || demo) return <SelectionCassettes live={live} />;
  // La console reste en place le temps que la caméra revienne devant la télé.
  const console_ = phase === 'setup' || ['aller', 'cassettes', 'revient'].includes(etat);
  return (<>
    <MenuTele actif={phase === 'home' && etat === 'devant' && !plonge && !duels} />
    {console_
      ? <SelectionCassettes main quitte={phase !== 'setup'} />
      : <>
          <Dans lieu="magneto"><Magneto slots={cassettesEnPlace()} /></Dans>
          {!etroit && <Dans lieu="mur"><EtagereAuRepos /></Dans>}
        </>}
  </>);
}

/** `live` = composition seule (phase « compose »), `demo` = preview ?cassettes. */
export default function Chambre({ live = false, demo = false }) {
  const phase = useGameStore((s) => s.phase);
  const intention = useGameStore((s) => s.homeIntent);
  const cassettes = live || demo || (phase === 'setup' && intention !== 'settings');
  return <Decor cible={cassettes ? 'cassettes' : 'ecran'}><Scene live={live} demo={demo} /></Decor>;
}
