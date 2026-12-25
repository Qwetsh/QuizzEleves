// Choix des thèmes vu par un joueur distant (jeu en ligne). Il est dans la même
// chambre que l'hôte : la télé et le Curioscope montrent en direct les cassettes déjà
// choisies, et toucher une cassette de l'étagère la PROPOSE à l'hôte, qui décide.
//   compose.mode 'composer' : l'hôte choisit, les joueurs proposent
//   compose.mode 'surprise' : tirage au hasard ; on regarde, les thèmes écartés sont marqués
// `lance` : la partie démarre ; on plonge dans la télé, puis `onParti` ouvre le plateau.
import '@fontsource/archivo-black/400.css';
import '@fontsource/vt323/400.css';
import '@fontsource/hanken-grotesk/600.css';
import '../../styles/menu.css';
import '../../styles/chambre.css';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { THEMES } from '../../data/themes';
import { themesToCassetteModel } from '../../logic/perimeter';
import { fetchIntents, sendIntent, randomToken } from '../../logic/sessionConfig';
import { fentesDe, nomTheme } from '../../logic/composeInvite';
import { tFor } from '../../i18n';
import Decor, { Dans, useChambre } from '../Chambre/Decor';
import Archipel from '../Chambre/Archipel';
import Etagere from '../Chambre/Etagere';
import Magneto from '../Chambre/Magneto';
import { imageIle } from '../Chambre/images';
import { Picto } from '../Menu/Picto';

const RIEN = [];

function Scene({ code, token, compose, englishMode, lance, onParti }) {
  const { etroit, plonge, gresiller, plonger } = useChambre();
  const T = useMemo(() => tFor(englishMode), [englishMode]);
  const version = useGameStore((s) => s.questionsVersion); // les thèmes arrivent de la base après coup
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { DOMAINS, GROUPS } = useMemo(() => themesToCassetteModel(), [version]);
  const auHasard = compose?.mode === 'surprise';
  const ecartes = compose?.excluded || RIEN;
  const slots = useMemo(() => (auHasard ? RIEN : fentesDe(compose?.voies, englishMode)), [auHasard, compose, englishMode]);

  const [rayonChoisi, setRayon] = useState('scolaire');
  const rayon = DOMAINS.some((d) => d.id === rayonChoisi) ? rayonChoisi : DOMAINS[0]?.id;
  const [tiroir, setTiroir] = useState(null);
  const [idees, setIdees] = useState(() => new Set()); // thèmes que j'ai proposés
  const [neuve, setNeuve] = useState(null);            // cassette que l'hôte vient de poser
  const [mot, setMot] = useState({ texte: '', on: false });
  const minuteurs = useRef({});
  useEffect(() => { const m = minuteurs.current; return () => Object.values(m).forEach(clearTimeout); }, []);
  const annoncer = (texte) => {
    setMot({ texte, on: true });
    clearTimeout(minuteurs.current.mot);
    minuteurs.current.mot = setTimeout(() => setMot((x) => ({ ...x, on: false })), 3200);
  };

  // Page rechargée : on retrouve les idées déjà envoyées.
  useEffect(() => {
    let la = true;
    fetchIntents(code).then((l) => {
      const miennes = l.filter((r) => r.type === 'suggestCassette' && r.token === token).map((r) => r.payload?.themeId);
      if (la && miennes.length) setIdees((s) => new Set([...s, ...miennes]));
    }).catch(() => {});
    return () => { la = false; };
  }, [code, token]);

  // L'hôte pose une cassette : la télé grésille et l'île arrive en grand.
  const connues = useRef(null);
  useEffect(() => {
    const avant = connues.current, pleines = slots.filter(Boolean);
    connues.current = new Set(pleines.map((v) => v.uid));
    if (!avant) return;
    const v = pleines.findLast((x) => !avant.has(x.uid));
    if (!v) return;
    new Image().src = imageIle(v.themeId);
    gresiller(420);
    setNeuve(v.uid);
    clearTimeout(minuteurs.current.neuve);
    minuteurs.current.neuve = setTimeout(() => setNeuve(null), 1600);
    if (idees.has(v.themeId)) annoncer(T('setup.themesTaken', { nom: v.label }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots]);

  useEffect(() => { if (lance) plonger(onParti); }, [lance, plonger, onParti]);

  const proposer = (it) => {
    if (idees.has(it.id)) return;
    const nom = nomTheme(it.id, it.label, englishMode);
    setIdees((s) => new Set(s).add(it.id));
    annoncer(T('setup.themesSent', { nom }));
    // `label` reste en français : c'est l'hôte qui le lit.
    sendIntent(code, token, 'suggestCassette', { themeId: it.id, label: it.label, uid: randomToken() }).catch(() => {
      setIdees((s) => { const n = new Set(s); n.delete(it.id); return n; });
      annoncer(T('setup.themesFailed', { nom }));
    });
  };

  const mots = useMemo(() => ({
    retour: (n) => T('setup.themesBack', { nom: n }), dans: (n) => T('setup.themesInside', { nom: n }), suite: T('setup.themesNext'),
    tout: (n) => T('setup.themesAll', { nom: n }), plus: (n, nom) => T('setup.themesMore', { n, nom }), rayon: (n) => T('setup.themesShelf', { nom: n }),
    aide: (n) => (auHasard ? n : T('setup.themesHint', { nom: n })),
  }), [T, auHasard]);
  const domaines = DOMAINS.map((d) => ({ ...d, label: nomTheme(d.id, THEMES[d.id]?.name || d.name, englishMode) }));
  const items = (GROUPS.find((g) => g.domain === rayon)?.items || []).map((it) => ({ ...it, nom: it.label, label: nomTheme(it.id, it.label, englishMode) }));
  const horsJeu = new Set(ecartes.map((e) => e.key));
  const marque = (it) => (auHasard ? (horsJeu.has(it.id) ? T('setup.themesOut') : null) : (idees.has(it.id) ? T('setup.themesMine') : null));

  const pleines = slots.filter(Boolean);
  const noms = ecartes.map((e) => nomTheme(e.key, e.name || e.key, englishMode));
  const sans = noms.length > 3 ? T('setup.themesWithoutMore', { noms: noms.slice(0, 2).join(', '), n: noms.length - 2 })
    : noms.length ? T('setup.themesWithout', { noms: noms.join(', ') }) : T('setup.themesHostStarts');

  const etagere = !plonge && (
    <Etagere domaines={domaines} rayon={rayon} setRayon={setRayon} tiroir={tiroir} setTiroir={setTiroir} items={items} mots={mots}
      k7De={(it) => (englishMode && !it.depth && it.sub?.length ? { id: it.id, label: T('setup.themesAllShort', { nom: it.label }), rayon } : { id: it.id, label: it.label, rayon, tout: !it.depth && !!it.sub?.length })}
      parties={new Set(pleines.map((v) => v.themeId))} etroit={etroit} lecture={auHasard} marque={marque}
      onPrendre={() => {}} onToucher={(it) => proposer({ ...it, label: it.nom })} />
  );
  return (
    <>
      <Dans lieu="ecran">
        <Archipel voies={pleines} neuve={neuve} titre={auHasard ? sans : T('setup.themesHostStarts')}
          invite={auHasard ? [T('setup.themesDraw'), T('setup.themesDrawHow', { n: compose?.count || 4 })] : [T('setup.themesHostPicks'), T('setup.themesHostPicksHow')]} />
      </Dans>
      <Dans lieu="magneto"><Magneto lecture slots={slots} posee={neuve} /></Dans>
      {!etroit && <Dans lieu="mur">{etagere}</Dans>}
      <Dans lieu="dessus">
        {etroit && etagere}
        {!plonge && <p className="ch-consigne"><Picto n={auHasard ? 'de' : 'idee'} /><span>{T(auHasard ? 'setup.themesWatch' : 'setup.themesSuggest')}</span></p>}
        <div className={`ch-mot ${mot.on ? 'ch-mot--la' : ''}`} role="status">{mot.texte}</div>
      </Dans>
    </>
  );
}

export default function OnlineThemeClient(props) {
  return <Decor cible="cassettes" fixe><Scene {...props} /></Decor>;
}
