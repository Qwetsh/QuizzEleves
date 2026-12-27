/* L'ÉQUIPE : quelques ouvriers (ouvrier.js) prennent de l'avance sur les longs calculs des îles, à côté de la page.
   commander(id, leger) rend une tâche ; tache.lire(genre) donne le relevé suivant, ou null s'il faut calculer soi-même.
   Tout ce qui se passe mal ici (navigateur sans ouvriers, fichier introuvable, silence) rend null : on calcule comme avant. */
const PATIENCE = 5000; // fichier qui n'arrive pas, ouvrier bloqué : on ne l'attend pas plus, et on se passe d'équipe
let ouvriers = []; let file = []; let conge = false; let casse = typeof Worker === 'undefined';
// Deux cœurs restent à la page et à la carte graphique
const nombre = () => Math.min(3, Math.max(1, (navigator.hardwareConcurrency || 2) - 2));

function finir(t) { t.etat = 'fini'; const s = t.sonner; t.sonner = []; s.forEach((f) => f()); }
function renvoyer(o) { o.w.terminate(); ouvriers = ouvriers.filter((x) => x !== o); }
function abandon() { casse = true; for (const o of ouvriers) { o.w.terminate(); if (o.t) finir(o.t); } ouvriers = []; for (const t of file) finir(t); file = []; }
function embaucher() {
  const o = { w: new Worker(new URL('./ouvrier.js', import.meta.url), { type: 'module' }), t: null };
  o.w.onmessage = ({ data }) => {
    const t = o.t; if (!t) return;
    if (data.fini) { o.t = null; finir(t); distribuer(); if (conge && !o.t) renvoyer(o); return; }
    if (t.etat === 'fini') return; // la page n'attend plus : elle a pris la main
    (t.recus[data.genre] ||= []).push(data.donnees); const s = t.sonner; t.sonner = []; s.forEach((f) => f());
  };
  o.w.onerror = (e) => { e.preventDefault?.(); abandon(); }; o.w.onmessageerror = abandon;
  ouvriers.push(o); return o;
}
function distribuer() {
  try {
    while (file.length) {
      const o = ouvriers.find((x) => !x.t) || (ouvriers.length < nombre() ? embaucher() : null); if (!o) return;
      const t = o.t = file.shift(); t.etat = 'en cours'; o.w.postMessage({ id: t.id, leger: t.leger, ilots: t.ilots });
    }
  } catch { abandon(); }
}

/** `ilots` : à la place d'une île, une poignée d'îlots [[graine, rayon], …]. */
export function commander(id, leger, ilots = null) {
  const cle = cleDe(id, leger, ilots); const deja = avances.get(cle); if (deja) { avances.delete(cle); return deja; }
  const t = { id, ilots, leger: !!leger, etat: casse ? 'fini' : 'en attente', recus: {}, sonner: [] };
  /** La page s'y met : si personne n'a commencé, elle garde la tâche pour elle. */
  t.saisir = () => { if (t.etat === 'en attente') { file = file.filter((x) => x !== t); finir(t); } };
  t.lire = async (genre) => {
    t.saisir(); const limite = performance.now() + PATIENCE;
    while (!t.recus[genre]?.length) {
      if (t.etat === 'fini') return null; const reste = limite - performance.now(); if (reste <= 0) { abandon(); t.recus = {}; return null; }
      await new Promise((f) => { const m = setTimeout(f, reste); t.sonner.push(() => { clearTimeout(m); f(); }); });
    }
    return t.recus[genre].shift();
  };
  t.oublier = () => { file = file.filter((x) => x !== t); finir(t); t.recus = {}; };
  if (!casse) { // les îles d'abord : ce sont les plus longues
    conge = false; const i = ilots ? -1 : file.findIndex((x) => x.ilots); if (i < 0) file.push(t); else file.splice(i, 0, t); distribuer();
  }
  return t;
}
/** La même île une seconde fois : une tâche qui redonnera, dans le même ordre, une copie de ce que `t` aura donné. À prendre avant de lire `t`. */
export function jumelle(t) {
  const notes = {}; const lire = t.lire; const rang = {};
  t.lire = (genre) => { const p = lire(genre); (notes[genre] ||= []).push(p.then((d) => d && structuredClone(d))); return p; };
  return { etat: 'fini', recus: { ile: [true] }, saisir() {}, oublier() { for (const k of Object.keys(notes)) delete notes[k]; }, lire: async (genre) => { const i = rang[genre] = (rang[genre] ?? -1) + 1; return (await notes[genre]?.[i]) || null; } };
}
/* Commandes passées avant même que l'atelier existe (../anticiper.js) : il les retrouvera ici en commandant la même chose */
const avances = new Map(); const cleDe = (id, leger, ilots) => `${id}|${!!leger}|${ilots ? ilots.join('/') : ''}`;
export const poignees = (L) => Array.from({ length: Math.ceil(L.length / 6) }, (_, k) => L.slice(k * 6, k * 6 + 6));
export function anticiper(modeles, ilots, leger) {
  const L = [...new Set(modeles)].map((m) => [m]).concat(poignees(ilots).map((P) => ['ilots', P])); const voulues = new Set(L.map(([id, P]) => cleDe(id, leger, P)));
  for (const [cle, t] of avances) if (!voulues.has(cle)) { t.oublier(); avances.delete(cle); }
  for (const [id, P] of L) { const cle = cleDe(id, leger, P); if (!avances.has(cle)) { const t = commander(id, leger, P); avances.set(cle, t); } }
}
/** Plus d'île à faire : chaque ouvrier rend sa mémoire dès qu'il est libre. */
export function congedier() { for (const t of avances.values()) t.oublier(); avances.clear(); if (file.length) return; conge = true; for (const o of [...ouvriers]) if (!o.t) renvoyer(o); }
