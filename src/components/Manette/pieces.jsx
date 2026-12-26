// Pièces partagées par les écrans de la manette.
import { createContext, forwardRef, useContext, useEffect, useRef, useState } from 'react';
import { SUBJECTS, SUBJECT_KEYS, MODULES } from '../../data/subjects';
import { POWERS } from '../../data/powers';
import { itemImg } from '../../logic/itemAssets';
import { locName } from '../../i18n/content';
import { image } from '../../monde3d/hud/images';
import Portrait from '../../monde3d/hud/Portrait';
import { imageIle } from '../Chambre/images';
import { IMG } from '../Pouvoirs/planches';
import Heros from '../Pouvoirs/Heros';
import ile2 from '../../assets/attente/ile-heros2.webp';
import ile3 from '../../assets/attente/ile-heros3.webp';

// Ce que chaque écran reçoit : { session, team, teamIdx, en, T, busy, act, calque, dit, tiens, dock }.
export const Tour = createContext(null);
export const useTour = () => useContext(Tour);
export const ILES_HEROS = [IMG['ile-heros'], ile2, ile3];
export const LUEUR = { bouclier: '#5aa0ff', indice: '#ffc93a', relance: '#b06aff', foudre: '#ffb52e', sablier: '#ff6ab8', double: '#ff7a3a' };
export const vibre = (m) => { try { navigator.vibrate?.(m); } catch { /* absent sur iPhone */ } };

// Une case du plateau : son nom et son image.
export const nomTheme = (k, en) => { const s = SUBJECTS[k]; return (en && s?.name_en) || s?.name || k || ''; };
export function lieu(n, en, T) {
  if (n?.type === 'arrivee') return { nom: T('mobile.ctrlTileFinish'), img: image('portail'), fondu: true };
  if (n?.type === 'depart') return { nom: T('mobile.ctrlTileStart'), img: image('depart') };
  if (n?.type === 'jonction') return { nom: T('mobile.ctrlTileJunction'), img: image('boussole') };
  if (n?.type === 'event') return { nom: T('mobile.ctrlTileEvent'), img: image('navire') };
  if (n?.subject) return { nom: nomTheme(n.subject, en), img: imageIle(n.subject) };
  return { nom: n?.label || n?.type || '…', img: image('boussole') };
}

export const Bouton = ({ bois, className = '', ...p }) => <button type="button" className={`mn-bouton${bois ? ' mn-bois' : ''} ${className}`} {...p} />;
export const Titre = ({ children, dit }) => <><h1>{children}</h1>{dit && <p className="mn-dit">{dit}</p>}</>;
export const Heros1 = forwardRef(function Heros1({ team, index, ile = 0, ...p }, ref) {
  return <div className="mn-ile"><Heros ref={ref} team={team} index={index} ile={ILES_HEROS[ile % 3]} pose {...p} /></div>;
});
export const Pastille = ({ team }) => <span className="mn-pastille" style={{ '--c': team.color }}><Portrait team={team} /></span>;

export function Gemme({ k, n, nom, arme, ...p }) {
  return (
    <button type="button" className={`mn-gemme${arme ? ' mn-armee' : ''}`} {...p}>
      {image(`pouvoir-${k}`) ? <img src={image(`pouvoir-${k}`)} alt="" /> : <i>{POWERS[k]?.icon}</i>}
      {n > 0 && <span className="mn-jeton">{n}</span>}<span>{nom || locName(POWERS[k])}</span>
    </button>
  );
}
export const VuePouvoir = ({ k }) => <span className="mn-vue-p">{image(`pouvoir-${k}`) ? <img src={image(`pouvoir-${k}`)} alt="" /> : <i>{POWERS[k]?.icon}</i>}</span>;
export const VueObjet = ({ item }) => <span className={`mn-case mn-${item.rarity || 'commun'}`}>{itemImg(item) ? <img src={itemImg(item)} alt="" /> : <i>{item.icon || '🎁'}</i>}</span>;
export const Prix = ({ n }) => <span className="mn-prix">{n}<img src={image('piece')} alt="" /></span>;

// Une liste où l'on touche ce qu'on veut, puis on valide. `n` : combien en prendre.
export function Lot({ choix, n = 1, valider, onValider, refus, onRefus, vers }) {
  const { busy } = useTour();
  const [pris, setPris] = useState([]), liste = useRef(null);
  const besoin = Math.min(n, choix.filter((c) => !c.off).length);
  useEffect(() => {
    const e = vers && [...liste.current.children].find((x) => x.dataset.id === vers);
    if (e) liste.current.scrollTop = e.offsetTop - liste.current.clientHeight / 2 + e.offsetHeight / 2;
  }, [vers]);
  const touche = (id) => setPris((p) => (p.includes(id) ? p.filter((x) => x !== id) : n === 1 ? [id] : p.length < n ? [...p, id] : p));
  return (<>
    <div ref={liste} className="mn-lot">
      {choix.map((c, i) => (
        <button key={c.id} type="button" data-id={c.id} style={{ '--n': Math.min(i, 6) }} disabled={busy || c.off} aria-pressed={pris.includes(c.id)} onClick={() => touche(c.id)}>
          {c.vue}<span><b>{c.nom}</b>{c.detail && <small>{c.detail}</small>}</span>{c.fin}
        </button>
      ))}
    </div>
    <div className="mn-bas">
      <Bouton disabled={busy || !besoin || pris.length < besoin} onClick={() => onValider(n === 1 ? pris[0] : pris)}>{valider}</Bouton>
      {refus && <Bouton bois disabled={busy} onClick={onRefus}>{refus}</Bouton>}
    </div>
  </>);
}

// Toutes les îles, rangées par rayon ; `cles` : un tirage limité.
export function Themes({ cles, onChoisir }) {
  const { busy, en } = useTour();
  const [oui, setOui] = useState(null);
  const L = cles?.length ? cles : SUBJECT_KEYS, rayons = {};
  L.forEach((k) => { (rayons[cles?.length ? '' : SUBJECTS[k]?.module || ''] ??= []).push(k); });
  return (
    <div className={`mn-rayons${cles?.length ? ' mn-tirage' : ''}`}>
      {Object.entries(rayons).map(([m, l]) => (
        <section key={m}>
          {MODULES[m] && <h2>{locName(MODULES[m])}</h2>}
          <div className="mn-themes">
            {l.map((k) => (
              <button key={k} type="button" className={oui === k ? 'mn-oui' : ''} disabled={busy} onClick={() => { setOui(k); onChoisir(k); }}>
                <img src={imageIle(k)} alt="" loading="lazy" /><b>{nomTheme(k, en)}</b>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

// Des équipes à toucher : sur leur île quand elles sont peu, en liste sinon.
export function Equipes({ ids, detail, off, rouge, onChoisir }) {
  const { session, busy } = useTour();
  const [pris, setPris] = useState(null), peu = ids.length <= 4;
  useEffect(() => { if (!busy) setPris(null); }, [busy]);
  return (
    <div className={peu ? 'mn-cibles' : 'mn-cibles mn-serre'}>
      {ids.map((i, r) => {
        const t = session.teams[i];
        return (
          <button key={i} type="button" className={`mn-cible${pris === i ? ' mn-touche' : pris != null ? ' mn-non' : ''}`} disabled={busy || off?.(i)} onClick={(e) => { if (onChoisir(i, e.currentTarget) !== false) setPris(i); }}>
            {peu ? <Heros1 team={t} index={i} ile={r + 1} taille={0.7} /> : <Pastille team={t} />}
            <span><b>{t.name}</b><small className={rouge?.(i) ? 'mn-rouge' : ''}>{detail(i)}</small></span>
          </button>
        );
      })}
    </div>
  );
}
