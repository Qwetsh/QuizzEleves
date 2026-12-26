import { useEffect, useRef, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { getDieFaces, isFaceForged, clampFaceValue, faceEffects, faceSig } from '../../../logic/forge';
import { FACE_STOCK_MAX } from '../../../logic/forgeEffects';
import { carte, clesReserve } from '../../../monde3d/menus/forge/lecture';
import { tFor } from '../../../i18n';
import { Page, Feuille, Bouton } from './pieces';
import { Bac, Fantome, Fleche, LireFace, Moule, Tuile, calme, insec, nomDe, useGlisse } from './ForgePieces';

// La forge : le dé de l'équipe déplié dans le moule, la réserve dans le bac. On touche (fiche, puis Forger) ou on glisse.
export function ForgeView({ session, teamIdx, owned, code, token }) {
  const en = !!session?.englishMode, T = tFor(en), t = session.teams[teamIdx], faces = getDieFaces(t), reserve = t.faceStock || [];
  const fini = session.status === 'finished', verrou = session.currentTeam === teamIdx && !!session.locked;
  const [vu, setVu] = useState(null); // { n, cle } : la case regardée et la face choisie pour elle
  const [attente, setAttente] = useState(null); // la face forgée, montrée avant la réponse du tableau
  const [coup, setCoup] = useState(null), [mot, setMot] = useState(null);
  const peut = owned && !verrou && !fini && !attente;
  const non = !owned ? insec(T('tel.equipe.lecture')) : fini ? T('tel.fini') : verrou ? T('tel.attends') : attente ? T('tel.forge.chauffe') : null;

  const de = faces.map((f, i) => { const o = attente?.n === i + 1 ? attente.face : f; return carte(o, i + 1, { en, posee: true }); });
  const toutes = reserve.map((f) => carte(f, f.slot || 1, { en })), cles = clesReserve(toutes);
  const cartes = toutes.map((c, i) => (attente?.cle === cles[i] && reserve.length >= attente.taille ? null : c));

  const forger = (i) => {
    const f = reserve[i];
    if (!peut || !f) return;
    const n = f.slot || 1, ancienne = de[n - 1];
    if (code && token) sendIntent(code, token, 'forgeFace', { slotIndex: n - 1, stockIndex: i }).catch(() => {});
    setVu(null); setAttente({ n, face: { value: clampFaceValue(f.value), effects: faceEffects(f) }, cle: cles[i], taille: reserve.length, avant: faceSig(faces[n - 1]) });
    setMot({ bon: true, dit: T('m3d.forge.faite', { n, nom: nomDe(toutes[i], T) }) });
    if (!calme()) setCoup({ n, ancienne, cle: Date.now() });
  };
  const glisse = useGlisse({ peut, numero: (i) => reserve[i]?.slot || 1, poser: forger, refuser: (i) => setMot({ dit: T('m3d.forge.mauvaisNumero', { n: reserve[i].slot || 1 }) }) });

  // Le tableau a répondu : le vrai dé reprend la main. Sans réponse au bout de 8 s, on rend la face.
  const sigs = faces.map(faceSig).join('|');
  useEffect(() => {
    if (!attente) return undefined;
    const sig = faceSig(attente.face);
    if (faceSig(faces[attente.n - 1]) === sig && (attente.avant !== sig || reserve.length < attente.taille)) { setAttente(null); return undefined; }
    const id = setTimeout(() => { setAttente(null); setMot({ dit: T('tel.forge.muet') }); }, 8000);
    return () => clearTimeout(id);
  }, [attente, sigs, reserve.length]);
  // Une case forgée d'ailleurs (tableau, forgeage par une autre équipe) : le marteau frappe ici aussi.
  const connu = useRef(null), mien = useRef(null);
  if (attente) mien.current = attente.n;
  useEffect(() => {
    const L = faces.map(faceSig), avant = connu.current; connu.current = { L, cartes: faces.map((f, i) => carte(f, i + 1, { en, posee: true })) };
    const i = avant ? L.findIndex((s, k) => s !== avant.L[k] && isFaceForged(faces[k])) : -1;
    if (i >= 0 && mien.current !== i + 1 && !calme()) setCoup({ n: i + 1, ancienne: avant.cartes[i], cle: Date.now() });
    if (i >= 0) mien.current = null;
  }, [sigs]);
  useEffect(() => { if (!mot) return undefined; const id = setTimeout(() => setMot(null), 3400); return () => clearTimeout(id); }, [mot]);

  const prise = glisse.prise != null ? toutes[glisse.prise] : null, vise = prise?.numero ?? vu?.n, choix = vu?.cle ? cles.indexOf(vu.cle) : -1;
  const etat = (n) => (glisse.faux === n ? 'tf-faux' : vise === n ? 'tf-vise' : prise ? 'tf-pale' : '');
  const boutique = () => document.querySelector('[data-onglet="shop"]');
  const candidates = vu ? cartes.map((c, i) => (c?.numero === vu.n ? i : -1)).filter((i) => i >= 0) : [];
  const aller = owned && !fini && session.extensions && <Bouton bois onClick={() => { setVu(null); boutique()?.click(); }}>{T('tel.forge.boutique')}</Bouton>;
  return (
    <Page session={session} teamIdx={teamIdx} lieu="forge" fixe className="tl-forge">
      <Moule cartes={de} etat={etat} onCase={(n) => setVu({ n })} coup={coup} onFini={() => setCoup(null)} T={T} nom={T('mobile.forgeDie')} />
      <p className={`tf-mot${mot ? (mot.bon ? ' tf-bon' : ' tf-non') : ''}`} role="status">{mot?.dit || non || (reserve.length ? T('tel.forge.aide') : '')}</p>
      <Bac titre={T('mobile.forgeReserve')} compte={T('tel.forge.compte', { n: cartes.filter(Boolean).length, max: FACE_STOCK_MAX })} cartes={cartes} cles={cles} glisse={glisse} peut={peut} T={T} onTuile={(i) => setVu({ n: toutes[i].numero, cle: cles[i] })}
        vide={<><p>{T('tel.forge.vide')}</p>{aller}</>} />
      <Fantome glisse={glisse} carte={prise} />
      {vu && <Feuille titre={T('tel.forge.titre', { n: vu.n })} onFerme={() => setVu(null)} T={T} className="tf-fiche">
        {choix >= 0
          ? <><div className="tf-change"><span><Tuile dessin={de[vu.n - 1].dessin} /><small>{T('tel.forge.avant')}</small></span><Fleche /><span><Tuile dessin={toutes[choix].dessin} /><small>{T('tel.forge.apres')}</small></span></div>
            <LireFace carte={toutes[choix]} T={T}>
              <p className="tf-note">{T(de[vu.n - 1].origine ? 'tel.forge.perdOrigine' : 'tel.forge.perd', { n: vu.n, nom: nomDe(de[vu.n - 1], T) })} {T('tel.forge.gratuit')}</p>
            </LireFace></>
          : <><div className="tf-change"><Tuile dessin={de[vu.n - 1].dessin} n={vu.n} /></div><LireFace carte={de[vu.n - 1]} T={T} /></>}
        {(choix < 0 || candidates.length > 1) && <div className="tf-choix"><h3>{candidates.length ? T('tel.forge.pour', { n: vu.n }) : T('tel.forge.rienPour', { n: vu.n })}</h3>
          {candidates.length ? <div>{candidates.map((i) => <button key={cles[i]} type="button" aria-pressed={i === choix} aria-label={nomDe(toutes[i], T)} onClick={() => setVu({ n: vu.n, cle: cles[i] })}><Tuile dessin={toutes[i].dessin} /></button>)}</div> : aller}
        </div>}
        {choix >= 0 && <div className="tl-gestes"><Bouton disabled={!peut} onClick={() => forger(choix)}>{T('m3d.forge.forger')}</Bouton>{non && <p className="tl-non">{non}</p>}</div>}
      </Feuille>}
    </Page>
  );
}
