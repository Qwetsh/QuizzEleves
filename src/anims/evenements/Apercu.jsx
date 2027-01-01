// Aperçu des animations d'événements (serveur de développement seulement) : /QuizzEleves/?anims
//   ?anims                          toutes les animations en grille (fait : vert, à faire : image d'origine en dessous)
//   ?anims=coffre                   une seule, en grand, avec l'image d'origine pour comparer
//   ?anims=coffre&t=2.5             figée à 2,5 s
//   ?anims=coffre&planche=0.3,1,2,4 planche d'instants figés (relecture sur capture : scripts/anims/photo.mjs)
//   ?anims&t=pose                   grille figée, chaque scène à son instant représentatif (mosaïque)
import { useEffect, useMemo, useState } from 'react';
import { BUILTIN_EVENTS } from '../../data/events';
import { EVENT_IMG } from '../../data/eventAssets';
import EcranEvenement from './EcranEvenement';
import { garderDecors } from './matiere';
import { CLES_ANIMEES, aUneScene, chargerScene } from './moteur';

garderDecors(20); // la grille montre beaucoup de scènes à la fois
const p = new URLSearchParams(window.location.search);
const choisie = p.get('anims') || '';
const enPose = p.get('t') === 'pose';
const fige = p.has('t') && !enPose ? Number(p.get('t')) : null;
const planche = p.get('planche')?.split(',').map(Number).filter((x) => !Number.isNaN(x)) || null;

const fondPage = { minHeight: '100vh', background: '#070512', color: '#cfe8f5', fontFamily: "'VT323', monospace", padding: 18, boxSizing: 'border-box' };
const nomDe = (k) => BUILTIN_EVENTS[k]?.name || k;

function Planche({ cle, temps }) {
  const [pret, setPret] = useState(false);
  useEffect(() => { chargerScene(cle).then(() => { setPret(true); setTimeout(() => { window.__animPret = true; }, 300); }); }, [cle]);
  const ev = BUILTIN_EVENTS[cle];
  return (
    <div style={{ ...fondPage, padding: 10 }}>
      <div style={{ fontSize: 22, marginBottom: 6 }}>{cle} · {nomDe(cle)} {aUneScene(cle) ? '' : '(générique)'}</div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(3, temps.length + 1)}, 1fr)`, gap: 10 }}>
        {EVENT_IMG[cle] && <figure style={{ margin: 0 }}><img src={EVENT_IMG[cle]} alt="" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', borderRadius: 10 }} /><figcaption>image d'origine</figcaption></figure>}
        {pret && temps.map((t) => (
          <figure key={t} style={{ margin: 0 }}><EcranEvenement cle={cle} icone={ev?.icon} habit="nu" fige={t} /><figcaption>t = {t} s</figcaption></figure>
        ))}
      </div>
    </div>
  );
}

function Seule({ cle }) {
  const [n, setN] = useState(0); const [vitesse, setVitesse] = useState(1);
  const ev = BUILTIN_EVENTS[cle];
  return (
    <div style={fondPage}>
      <a href="?anims" style={{ color: '#8fd0e6' }}>← toutes</a>
      <h2 style={{ fontFamily: 'inherit', color: '#a6e2f6', margin: '6px 0 12px' }}>{nomDe(cle)} <small style={{ opacity: 0.6 }}>({cle})</small></h2>
      <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <div style={{ width: 'min(760px, 96vw)' }}>
          <EcranEvenement key={n} cle={cle} icone={ev?.icon} fige={fige} vitesse={vitesse} />
          <div style={{ display: 'flex', gap: 10, marginTop: 10, fontSize: 20 }}>
            <button type="button" onClick={() => setN(n + 1)}>⟲ rejouer</button>
            {[0.25, 0.5, 1, 2].map((v) => <button key={v} type="button" onClick={() => { setVitesse(v); setN(n + 1); }} style={{ fontWeight: v === vitesse ? 'bold' : 'normal' }}>×{v}</button>)}
          </div>
        </div>
        {EVENT_IMG[cle] && <img src={EVENT_IMG[cle]} alt="" style={{ width: 'min(420px, 96vw)', borderRadius: 10, opacity: 0.9 }} />}
      </div>
      <p style={{ maxWidth: 760, fontSize: 20 }}>{ev?.desc}</p>
    </div>
  );
}

function Grille() {
  const cles = useMemo(() => Object.keys(BUILTIN_EVENTS), []);
  const faites = cles.filter(aUneScene).length;
  // en pose : on attend toutes les scènes pour figer chacune à son instant représentatif
  const [poses, setPoses] = useState(null);
  useEffect(() => {
    if (!enPose && fige == null) return;
    Promise.all(cles.map((k) => chargerScene(k).then((sc) => [k, sc?.pose ?? 2.5]))).then((l) => {
      setPoses(Object.fromEntries(l)); setTimeout(() => { window.__animPret = true; }, 600);
    });
  }, [cles]);
  if ((enPose || fige != null) && !poses) return <div style={fondPage}>…</div>;
  return (
    <div style={fondPage}>
      <h2 style={{ fontFamily: 'inherit', color: '#a6e2f6', margin: '0 0 12px' }}>Animations d'événements — {faites} / {cles.length} faites ({CLES_ANIMEES.length} scènes)</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
        {cles.map((k) => (
          <a key={k} href={`?anims=${k}`} style={{ color: 'inherit', textDecoration: 'none' }}>
            <EcranEvenement cle={k} icone={BUILTIN_EVENTS[k].icon} fige={enPose ? poses[k] : fige} />
            <div style={{ fontSize: 19, marginTop: 4, color: aUneScene(k) ? '#7dffb0' : '#ffb27d' }}>{aUneScene(k) ? '●' : '○'} {nomDe(k)} <small style={{ opacity: 0.55 }}>{k}</small></div>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Apercu() {
  if (choisie && planche?.length) return <Planche cle={choisie} temps={planche} />;
  if (choisie) return <Seule cle={choisie} />;
  return <Grille />;
}
