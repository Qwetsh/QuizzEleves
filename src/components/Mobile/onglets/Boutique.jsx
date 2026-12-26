import { useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { ITEMS } from '../../../data/items';
import { itemImg } from '../../../logic/itemAssets';
import { extOn } from '../../../extensions/registry';
import { craftEnabledFor } from '../../../logic/metier';
import { ficheFace, identiteFace, refusAchat } from '../../Modals/useForge';
import { tFor } from '../../../i18n';
import { locName } from '../../../i18n/content';
import { Page, Feuille, FicheObjet, Bouton, Prix, image } from './pieces';
import FaceDe, { rangFace } from './FaceDe';
import '../../../styles/tel-boutique.css';

const PAR_RANG = 4;
const enRangs = (L) => Array.from({ length: Math.ceil(L.length / PAR_RANG) }, (_, i) => L.slice(i * PAR_RANG, (i + 1) * PAR_RANG));
const Etiquette = ({ n, cher }) => <span className={`tb-prix${cher ? ' tb-cher' : ''}`}>{n}<img src={image('piece')} alt="" /></span>;
const Pancarte = ({ children }) => <h2 className="tb-pancarte">{children}</h2>;

// L'échoppe : les articles sont posés sur les étagères du marchand, qui s'allongent avec le stock.
export function ShopView({ session, teamIdx, owned, code, token }) {
  const T = tFor(session?.englishMode), en = !!session?.englishMode;
  const [vu, setVu] = useState(null); // { itemKey } | { face, i }
  const t = session.teams[teamIdx], or = t.money ?? 0;
  const itemsOn = extOn(session.extensions, 'equipment');
  // Faces de dé : seulement si l'équipe peut forger (métier forgeron, ou extension Métiers inactive).
  const forgeOn = craftEnabledFor(session.extensions, t, 'forge');
  const objets = itemsOn ? (session.shop || []).filter((k) => ITEMS[k]) : [], faces = forgeOn ? (session.shopFaces || []) : [];
  // Achat bloqué seulement si c'est mon tour ET qu'une résolution est en cours.
  const locked = (session.currentTeam === teamIdx && !!session.locked) || session.status === 'finished';
  const ferme = () => setVu(null);
  const acheter = (type, payload) => {
    if (type === 'buy' && owned && code && token) sendIntent(code, token, 'buyItem', payload).catch(() => {});
    ferme();
  };
  const acheterFace = (i) => {
    if (owned && !locked && code && token) sendIntent(code, token, 'buyFace', { faceIndex: i }).catch(() => {});
    ferme();
  };
  const nomFace = (f) => identiteFace(f, f.slot, en)?.nom || T('tel.boutique.face');

  const rangs = [];
  if (itemsOn) {
    if (!objets.length) rangs.push(<p key="vide" className="tb-mot">{T('tel.boutique.vide')}</p>);
    enRangs(objets.map((k, i) => [k, i])).forEach((L, r) => rangs.push(<div key={`o${r}`} className="tb-articles">{L.map(([k, i]) => { const item = ITEMS[k]; return (
      <button key={i} type="button" className={`tb-${item.rarity || 'commun'}`} aria-label={`${locName(item)}, ${T.plural('tel.boutique.pieces', item.price)}`} onClick={() => setVu({ itemKey: k })}>
        {itemImg(item) ? <img src={itemImg(item)} alt="" /> : <i>{item.icon}</i>}<Etiquette n={item.price} cher={or < item.price} />
      </button>); })}</div>));
  }
  if (forgeOn) {
    if (itemsOn) rangs.push(<Pancarte key="faces">{T('tel.boutique.faces')}</Pancarte>);
    if (!faces.length) rangs.push(<p key="sans" className="tb-mot">{T('tel.boutique.sansFaces')}</p>);
    enRangs(faces.map((f, i) => [f, i])).forEach((L, r) => rangs.push(<div key={`f${r}`} className="tb-articles">{L.map(([f, i]) => (
      <button key={i} type="button" className={`tb-${rangFace(f)}`} aria-label={`${T('tel.boutique.face')} : ${nomFace(f)}, ${T.plural('tel.boutique.pieces', f.price || 0)}`} onClick={() => setVu({ face: f, i })}>
        <FaceDe face={f} /><Etiquette n={f.price || 0} cher={or < (f.price || 0)} />
      </button>))}</div>));
  }
  while (rangs.length < 2) rangs.push(null);

  return (
    <Page session={session} teamIdx={teamIdx} lieu="echoppe" className="tb">
      <div className="tb-etal" style={{ '--r': rangs.length }}>
        <Pancarte>{T(itemsOn ? 'tel.boutique.objets' : 'tel.boutique.faces')}</Pancarte>
        {rangs.map((r, i) => <div key={i} className="tb-rang">{r}</div>)}
        <p className="tb-comptoir">{T(owned ? 'tel.boutique.touche' : 'tel.boutique.lecture')}</p>
      </div>
      {vu?.itemKey && <FicheObjet itemKey={vu.itemKey} loc={{ kind: 'shop' }} team={t} owned={owned} locked={locked} onAction={acheter} onClose={ferme} T={T} />}
      {vu?.face && <FicheFace face={vu.face} nom={nomFace(vu.face)} team={t} owned={owned} locked={locked} en={en} T={T} onAcheter={() => acheterFace(vu.i)} onFerme={ferme} />}
    </Page>
  );
}

function FicheFace({ face, nom, team, owned, locked, en, T, onAcheter, onFerme }) {
  const { effets, deplacement } = ficheFace(face, en), refus = refusAchat(team, face), rang = rangFace(face);
  const non = refus === 'or' ? T('mobile.notEnoughGold') : refus === 'reserve' ? T('tel.boutique.reserve') : locked ? T('tel.attends') : null;
  return (
    <Feuille titre={nom} onFerme={onFerme} T={T}>
      <div className="tl-detail tb-fiche">
        <header><FaceDe face={face} /><div><h2>{nom}</h2><p className={`tl-rang tl-${rang}`}>{T(`tel.rang.${rang}`)}, {T('tel.boutique.face').toLowerCase()}</p></div><Prix n={face.price || 0} /></header>
        <p className="tl-phrase">{T('tel.boutique.numero', { n: face.slot || 1 })}</p>
        <ul className="tl-effets"><li>{deplacement}</li>{effets.map((e, i) => <li key={i}>{e.what}<small>{e.when}</small></li>)}</ul>
      </div>
      {owned && <div className="tl-gestes"><Bouton disabled={!!non} onClick={onAcheter}>{T('tel.acheter')}</Bouton>{non && <p className="tl-non">{non}</p>}</div>}
    </Feuille>
  );
}
