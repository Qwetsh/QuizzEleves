import { useEffect, useRef, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { ITEMS } from '../../../data/items';
import { getDieFaces, clampFaceValue, faceEffects, faceSig } from '../../../logic/forge';
import { carte, clesReserve } from '../../../monde3d/menus/forge/lecture';
import { locName } from '../../../i18n/content';
import { Pastille } from '../../Manette/pieces';
import { cellKey } from './communs';
import { Bouton, Case, Feuille, Prix, decor, image } from './pieces';
import { Bac, Fantome, Fleche, LireFace, Moule, Tuile, calme, insec, useGlisse } from './ForgePieces';

// Une équipe forge le dé d'une autre : le forgeron et le client face à face, le dé du client dans le moule.
// Le forgeron pose ses faces ; quand les deux équipes sont d'accord, le tableau pose et fait payer.
export function ForgeServiceView({ session, teamIdx, code, token, owned, T }) {
  const fs = session.forgeService, provider = fs && session.teams[fs.providerIdx], customer = fs && session.teams[fs.customerIdx];
  if (!fs || !provider || !customer || (teamIdx !== fs.providerIdx && teamIdx !== fs.customerIdx)) return null;
  return <Atelier {...{ session, code, token, T, fs, provider, customer }} forgeron={teamIdx === fs.providerIdx} peutAgir={owned && !!token} />;
}

function Atelier({ session, code, token, T, fs, provider, customer, forgeron, peutAgir }) {
  const en = !!session.englishMode, stock = fs.providerStock || [], poses = fs.placements || {}, posees = new Set(Object.values(poses).map(Number));
  const [vu, setVu] = useState(null); // { n, i } : une face du dé (i absent) ou de la réserve
  const [prixVu, setPrixVu] = useState(false), [coup, setCoup] = useState(null), [mot, setMot] = useState(null);
  const ordre = (type, payload) => { if (peutAgir) sendIntent(code, token, type, payload).catch(() => {}); };
  const poser = (i) => { if (forgeron) ordre('forgeServicePlace', { stockIndex: i }); setVu(null); };
  const retirer = (n) => { if (forgeron) ordre('forgeServiceRemove', { slotIndex: n - 1 }); setVu(null); };

  const faces = getDieFaces(customer).map((f, i) => { const s = poses[i] == null ? null : stock[poses[i]]; return s ? { base: i + 1, value: clampFaceValue(s.value), effects: faceEffects(s) } : f; });
  const de = faces.map((f, i) => carte(f, i + 1, { en, posee: true })), avant = getDieFaces(customer).map((f, i) => carte(f, i + 1, { en, posee: true }));
  const toutes = stock.map((f) => carte(f, f.slot || 1, { en })), cles = clesReserve(toutes), libres = stock.map((_, i) => i).filter((i) => !posees.has(i));
  const cartes = libres.map((i) => toutes[i]), num = (k) => toutes[libres[k]]?.numero;
  const glisse = useGlisse({ peut: forgeron && peutAgir, numero: num, poser: (k) => poser(libres[k]), refuser: (k) => setMot(T('m3d.forge.mauvaisNumero', { n: num(k) })) });

  // Une face vient d'être posée : le marteau frappe sur les deux téléphones.
  const sigs = faces.map(faceSig).join('|'), connu = useRef(null);
  useEffect(() => {
    const L = sigs.split('|'), a = connu.current, i = a ? L.findIndex((s, k) => s !== a.L[k] && poses[k] != null) : -1;
    if (i >= 0 && !calme()) setCoup({ n: i + 1, ancienne: a.de[i], cle: Date.now() });
    connu.current = { L, de };
  }, [sigs]);
  useEffect(() => { if (!mot) return undefined; const id = setTimeout(() => setMot(null), 3400); return () => clearTimeout(id); }, [mot]);

  const moi = forgeron ? fs.providerOk : fs.customerOk, autre = forgeron ? fs.customerOk : fs.providerOk, rien = forgeron && posees.size === 0;
  const p = fs.price || {}, objets = [...(p.bag || []), ...(p.equip || []).map((s) => customer.equipment?.[s])].map(cellKey).filter((k) => ITEMS[k]);
  const prise = glisse.prise != null ? cartes[glisse.prise] : null, choix = vu?.i != null ? toutes[vu.i] : null, provisoire = vu && !choix && poses[vu.n - 1] != null;
  const vise = prise?.numero ?? vu?.n, etat = (n) => (glisse.faux === n ? 'tf-faux' : vise === n ? 'tf-vise' : prise ? 'tf-pale' : poses[n - 1] != null ? 'tf-neuve' : '');
  const dit = fs.error === 'payment' ? null : mot || (!peutAgir ? T('tel.equipe.lecture') : moi && !autre ? T('mobile.forgeSvcWaitingOther') : autre && !moi && !rien ? T('mobile.forgeSvcWaitingYou') : forgeron ? (rien ? T('tel.service.poseUne') : T('tel.service.pretForgeron')) : posees.size ? T('tel.service.pretClient') : T('tel.service.travaille'));
  const equipe = (t, ok, role) => (
    <div className={`ts-qui${ok ? ' ts-ok' : ''}`}><Pastille team={t} /><i>{ok && <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" /></svg>}</i>
      <b>{t.name}</b><small>{T(`m3d.service.${role}`)}<br />{T(ok ? 'm3d.service.accord' : 'm3d.service.attend')}</small></div>
  );
  return (
    <div className={`mn tl ts-atelier${forgeron ? '' : ' ts-client'}`} role="dialog" aria-modal="true" aria-label={forgeron ? T('mobile.forgeSvcProviderTitle', { who: customer.name }) : T('mobile.forgeSvcCustomerTitle', { who: provider.name })}>
      <div className="tl-lieu" style={{ backgroundImage: `url(${decor('forge')})` }} aria-hidden="true" />
      <main className="tl-fixe">
        <div className="ts-face">
          {equipe(provider, fs.providerOk, 'forgeron')}
          <button type="button" className="ts-prix" onClick={() => setPrixVu(true)} aria-label={T('mobile.forgeSvcPrice')}>
            <small>{T('tel.service.prix')}</small>
            {p.gold > 0 && <Prix n={p.gold} />}{objets.length > 0 && <span className="ts-objets">{objets.slice(0, p.gold > 0 ? 1 : 2).map((k, i) => <Case key={i} item={ITEMS[k]} />)}{objets.length > (p.gold > 0 ? 1 : 2) && <b>+{objets.length - (p.gold > 0 ? 1 : 2)}</b>}</span>}
            {!p.gold && !objets.length && <b>{T('mobile.forgeFree')}</b>}
          </button>
          {equipe(customer, fs.customerOk, 'client')}
        </div>
        <Moule cartes={de} etat={etat} onCase={(n) => setVu({ n })} coup={coup} onFini={() => setCoup(null)} T={T} nom={T('mobile.forgeSvcDie', { who: customer.name })} />
        {fs.error === 'payment' ? <p className="ts-impaye" role="alert">{T('tel.service.impaye')}</p> : <p className={`tf-mot${mot ? ' tf-non' : ''}`} role="status">{insec(dit)}</p>}
        {forgeron && <Bac titre={T('mobile.forgeSvcReserve')} cartes={cartes} cles={libres.map((i) => cles[i])} glisse={glisse} peut={peutAgir} T={T} onTuile={(k) => setVu({ n: num(k), i: libres[k] })} vide={<p>{T('mobile.forgeSvcReserveEmpty')}</p>} />}
        <div className="ts-gestes">
          <Bouton bois disabled={!peutAgir} onClick={() => ordre('forgeServiceCancel', {})}>{T('common.cancel')}</Bouton>
          <Bouton disabled={!peutAgir || moi || rien} onClick={() => ordre('forgeServiceValidate', {})}>{moi ? T('tel.service.valide') : T('mobile.forgeSvcValidate')}</Bouton>
        </div>
      </main>
      <Fantome glisse={glisse} carte={prise} />
      {vu && <Feuille titre={T('tel.forge.titre', { n: vu.n })} onFerme={() => setVu(null)} T={T} className="tf-fiche ts-dessus">
        {choix || provisoire
          ? <div className="tf-change"><span><Tuile dessin={avant[vu.n - 1].dessin} /><small>{T('tel.forge.avant')}</small></span><Fleche /><span><Tuile dessin={(choix || de[vu.n - 1]).dessin} /><small>{T('tel.forge.apres')}</small></span></div>
          : <div className="tf-change"><Tuile dessin={de[vu.n - 1].dessin} n={vu.n} /></div>}
        <LireFace carte={choix || de[vu.n - 1]} T={T} />
        {forgeron && peutAgir && choix && !posees.has(vu.i) && <div className="tl-gestes"><Bouton onClick={() => poser(vu.i)}>{T('tel.service.poser', { n: vu.n })}</Bouton></div>}
        {forgeron && peutAgir && provisoire && <div className="tl-gestes"><Bouton bois onClick={() => retirer(vu.n)}>{T('tel.service.retirer')}</Bouton></div>}
      </Feuille>}
      {prixVu && <Feuille titre={T('mobile.forgeSvcPrice')} onFerme={() => setPrixVu(false)} T={T} className="ts-dessus">
        <h2>{T('tel.service.paie', { who: customer.name })}</h2>
        <ul className="ts-liste">
          {p.gold > 0 && <li><img src={image('bourse')} alt="" /><b>{T.plural('tel.pieces', p.gold)}</b></li>}
          {objets.map((k, i) => <li key={i}><Case item={ITEMS[k]} /><b>{locName(ITEMS[k])}</b></li>)}
          {!p.gold && !objets.length && <li><b>{T('mobile.forgeFree')}</b></li>}
        </ul>
        <p className="tl-phrase">{T('tel.service.quand')}</p>
      </Feuille>}
    </div>
  );
}
