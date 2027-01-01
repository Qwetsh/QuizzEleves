// Éditeur d'ÉVÉNEMENTS — gère à la fois les événements INTÉGRÉS (codés) et les
// PERSONNALISÉS (table Supabase quete_events). Chaque événement est éditable selon
// son niveau (`eventEditability`) :
//   • scripted   → liste d'ACTIONS complète (ActionList) ;
//   • params     → valeurs chiffrées (EVENT_PARAMS_SCHEMA) ; effet codé ;
//   • structural → effet codé non chiffrable → métadonnées seules (verrouillé) ;
//   • custom     → événement personnalisé (actions).
// Un événement intégré modifié est stocké comme OVERRIDE PARTIEL (même clé) et
// fusionné par-dessus le code (cf. setCustomEvents). « Réinitialiser » = supprimer
// l'override → retour au défaut codé.
import { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../../store/gameStore';
import {
  EVENTS, BUILTIN_EVENTS, EVENT_TONE, eventTone, eventEditability, EVENT_PARAMS_SCHEMA,
} from '../../data/events';
import { fetchEventRows, saveEventRow, deleteEventRow, refreshEvents } from '../../logic/eventsConfig';
import { ActionList, describeAction, defaultAction } from './EffectBuilder';
import { soundClick } from '../../logic/sounds';
import { useAdmin, LoginBar, BoutonDeconnexion, RappelConnexion } from './ConnexionEditeur';
import Pic from './pictosEdition';
import { imageTranche } from '../Chambre/images';
import '../../styles/editeurs.css';
import '../../styles/balance-editor.css';

const slug = (s) => (s || 'evt').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'evt';
const rand = () => Math.random().toString(36).slice(2, 6);
const clamp = (v, min, max) => Math.max(min, Math.min(max, Number(v) || 0));

// Groupes de la liste (mêmes tons que le tri du Setup) + section persos.
const GROUP_ORDER = ['positive', 'negative', 'gamble', 'boss', 'other', 'custom'];
const GROUPE = {
  positive: ['soleil', 'Positifs'], negative: ['orage', 'Négatifs'], gamble: ['de', 'Paris et hasard'],
  boss: ['prof', 'Boss'], other: ['baguette', 'Autres'], custom: ['crayon', 'À toi'],
};
const TONE_OPTIONS = [
  { v: '', label: 'automatique' },
  { v: 'positive', label: 'Positif' },
  { v: 'negative', label: 'Négatif' },
  { v: 'gamble', label: 'Pari et hasard' },
];
// Ce qu'on peut changer : tout (scripté, perso), les valeurs (chiffré) ou les textes (verrouillé).
const TIER_CHIP = {
  scripted: { label: 'Scripté', color: '#2f8f4e' },
  params: { label: 'Chiffré', color: '#e0a010' },
  structural: { label: 'Verrouillé', color: '#8c7c66' },
  custom: { label: 'Perso', color: '#3c6d8c' },
};

// Libellés des extensions qui conditionnent le tirage (info lecture seule).
function gatingLabels(ev) {
  const g = [];
  if (ev.needsItems) g.push('Objets');
  const req = ev.requires || [];
  if (req.includes('alchemy')) g.push('Alchimie');
  if (req.includes('enchant')) g.push('Enchantement');
  if (ev.requiresPhone) g.push('Téléphone');
  if (ev.requiresSchool) g.push('Matières scolaires');
  return g;
}

export default function EventsEditor({ onClose }) {
  const syncEnabledEvents = useGameStore((s) => s.syncEnabledEvents);
  const admin = useAdmin();
  const [rows, setRows] = useState(null);
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  const reload = useCallback(() => fetchEventRows()
    .then((r) => { setRows(r); return r; })
    .catch((e) => { setErr(e.message || 'Chargement impossible'); return []; }), []);
  useEffect(() => { reload(); }, [reload]);

  const upd = (patch) => setDraft((d) => ({ ...d, ...patch }));
  const updParam = (k, v) => setDraft((d) => ({ ...d, params: { ...d.params, [k]: v } }));

  // --- Construction des drafts -------------------------------------------------
  const draftFromBuiltin = (key, rowsList) => {
    const ev = EVENTS[key];
    return {
      key, isNew: false, isBuiltin: true, editability: eventEditability(key),
      name: ev.name || '', name_en: ev.name_en || '', icon: ev.icon || '✨',
      desc: ev.desc || '', desc_en: ev.desc_en || '',
      optional: ev.optional !== false, weight: typeof ev.weight === 'number' ? ev.weight : 1,
      category: ev.category || '', tone: ev.tone || EVENT_TONE[key] || '',
      needsItems: !!ev.needsItems, params: { ...(ev.params || {}) },
      actions: Array.isArray(ev.actions) ? ev.actions : [],
      overridden: (rowsList || rows || []).some((r) => r.key === key),
    };
  };
  const draftFromRow = (r) => ({
    key: r.key, isNew: false, isBuiltin: false, editability: 'custom',
    name: r.name || '', name_en: r.name_en || '', icon: r.icon || '✨',
    desc: r.description || '', desc_en: r.description_en || '',
    optional: r.optional !== false, weight: typeof r.weight === 'number' ? r.weight : 1,
    category: r.category || '', tone: r.tone || '', needsItems: !!r.needs_items,
    params: (r.params && typeof r.params === 'object') ? r.params : {},
    actions: Array.isArray(r.actions) ? r.actions : [], overridden: false,
  });
  const blankDraft = () => ({
    key: '', isNew: true, isBuiltin: false, editability: 'custom',
    name: '', name_en: '', icon: '✨', desc: '', desc_en: '',
    optional: true, weight: 1, category: 'money', tone: '', needsItems: false,
    params: {}, actions: [defaultAction()], overridden: false,
  });

  // --- Objet transmis à eventToPayload ----------------------------------------
  const toRow = (key) => ({
    key,
    name: draft.name, name_en: draft.name_en, icon: draft.icon,
    desc: draft.desc, desc_en: draft.desc_en,
    optional: draft.optional, weight: draft.weight, category: draft.category,
    needsItems: draft.needsItems, tone: draft.tone || null,
    // params : uniquement pour les événements paramétrables (ou persos qui en ont) ;
    params: draft.editability === 'params' ? draft.params
      : (draft.params && Object.keys(draft.params).length ? draft.params : null),
    // actions : jamais pour un flux codé (params/structural) — évite tout détournement.
    actions: (draft.editability === 'scripted' || draft.editability === 'custom') ? draft.actions : [],
    enabled: true,
  });

  const save = async () => {
    if (busy || !draft || !draft.name.trim()) return;
    setBusy(true); setErr(null);
    try {
      const key = draft.isNew ? `c-${slug(draft.name)}-${rand()}` : draft.key;
      const isNewRow = draft.isBuiltin ? !draft.overridden : draft.isNew;
      await saveEventRow(toRow(key), { isNew: isNewRow });
      await refreshEvents();
      syncEnabledEvents();
      const fresh = await reload();
      if (draft.isBuiltin) setDraft(draftFromBuiltin(key, fresh)); // ré-ouvre (statut « modifié »)
      else setDraft(null);
    } catch (e) { setErr(e.message || 'Enregistrement impossible'); }
    setBusy(false);
  };

  // Réinitialise un intégré modifié : supprime l'override → retour au défaut codé.
  const resetBuiltin = async () => {
    if (busy || !draft?.isBuiltin || !draft.overridden) return;
    if (!window.confirm(`Réinitialiser « ${draft.name} » à son comportement d'origine ?`)) return;
    setBusy(true); setErr(null);
    try {
      await deleteEventRow(draft.key);
      await refreshEvents();
      syncEnabledEvents();
      const fresh = await reload();
      setDraft(draftFromBuiltin(draft.key, fresh));
    } catch (e) { setErr(e.message || 'Réinitialisation impossible'); }
    setBusy(false);
  };

  const remove = async () => {
    if (busy || !draft || draft.isNew || draft.isBuiltin) return;
    if (!window.confirm(`Supprimer l'événement « ${draft.name} » ?`)) return;
    setBusy(true); setErr(null);
    try {
      await deleteEventRow(draft.key);
      await refreshEvents();
      syncEnabledEvents();
      await reload();
      setDraft(null);
    } catch (e) { setErr(e.message || 'Suppression impossible'); }
    setBusy(false);
  };

  // --- Regroupement de la liste ------------------------------------------------
  const groups = {};
  for (const key of Object.keys(BUILTIN_EVENTS)) (groups[eventTone(key)] ||= []).push({ key, builtin: true });
  for (const r of (rows || [])) if (!BUILTIN_EVENTS[r.key]) (groups.custom ||= []).push({ key: r.key, builtin: false, row: r });

  const isOverridden = (key) => (rows || []).some((r) => r.key === key);

  const listItem = ({ key, builtin, row }) => {
    const ev = builtin ? EVENTS[key] : draftFromRow(row);
    const tier = builtin ? eventEditability(key) : 'custom';
    const chip = TIER_CHIP[tier];
    const etat = !builtin ? 'perso' : (isOverridden(key) ? 'modifié' : 'intégré');
    const selected = draft?.key === key && (builtin ? draft.isBuiltin : !draft.isBuiltin);
    return (
      <button key={key} className={`qed-item ${selected ? 'is-active' : ''}`} style={{ '--bande': chip.color }}
        onClick={() => { soundClick(); setDraft(builtin ? draftFromBuiltin(key) : draftFromRow(row)); }}>
        <span className="ed-emoji">{ev.icon || '✨'}</span>
        <span className="qed-item-nom">{ev.name || '(sans nom)'}<small>{chip.label}, {etat}</small></span>
        {etat === 'modifié' && <span className="qed-item-tag"><Pic n="crayon" /></span>}
      </button>
    );
  };

  const gating = draft?.isBuiltin ? gatingLabels(EVENTS[draft.key]) : [];
  const paramSchema = draft?.editability === 'params' ? (EVENT_PARAMS_SCHEMA[draft.key] || []) : [];

  return createPortal(
    <div className="qed-overlay">
      <div className="qed-panel">
        <div className="qed-head">
          <span className="qed-title" style={{ backgroundImage: `url(${imageTranche('arts_g')})` }}>Événements</span>
          <span className="qed-status">{rows == null ? 'Chargement…' : `${Object.keys(BUILTIN_EVENTS).length} intégrés, ${(rows || []).filter((r) => !BUILTIN_EVENTS[r.key]).length} perso`}</span>
          <button className="ed-touche ed-touche--go ed-pousse" onClick={() => { soundClick(); setDraft(blankDraft()); }}><Pic n="plus" /> Nouvel événement</button>
          <BoutonDeconnexion disabled={busy} />
          <button className="ed-touche" onClick={onClose}><Pic n="non" /> Fermer</button>
        </div>

        <LoginBar quoi="les événements" />

        <div className="qed-body">
          {/* Liste */}
          <div className="qed-list">
            {GROUP_ORDER.filter((g) => groups[g]?.length).map((g) => (
              <div key={g}>
                <div className="ed-groupe"><Pic n={GROUPE[g][0]} /> {GROUPE[g][1]} <small>{groups[g].length}</small></div>
                {groups[g].map(listItem)}
              </div>
            ))}
          </div>

          {/* Fiche */}
            {!draft ? (
              <div className="qed-empty">
                Choisis un événement à gauche, ou crée-en un nouveau.
                {err && <div className="qed-err" role="alert">{err}</div>}
              </div>
            ) : (
              <div className="bal-detail">
                <div key={draft.key || 'nouveau'} className="bal-detail-scroll">
                {/* Bandeau statut (pleine largeur) */}
                {draft.isBuiltin && (
                  <div className="ed-note qed-field">
                    Événement <b>intégré</b>{draft.overridden ? ' (modifié)' : ''}. {gating.length ? <>Nécessite : <b>{gating.join(', ')}</b>.</> : 'Aucune extension requise.'}
                  </div>
                )}

                {/* Deux colonnes : Infos | Effet (layout horizontal, comme l'éditeur d'objets) */}
                <div className="ed-colonnes">
                  {/* Colonne Infos */}
                  <div className="ed-colonne">
                    <h3 className="ed-titre">Infos</h3>
                    <div className="ed-ligne ed-ligne--bas">
                      <label>
                        <div className="qed-label">Icône</div>
                        <input className="qed-input ed-icone" value={draft.icon} maxLength={4} onChange={(e) => upd({ icon: e.target.value })} />
                      </label>
                      <label className="ed-large">
                        <div className="qed-label">Nom (FR)</div>
                        <input className="qed-input" value={draft.name} onChange={(e) => upd({ name: e.target.value })} placeholder="Trésor du dragon…" />
                      </label>
                    </div>
                    <label>
                      <div className="qed-label">Nom (EN)</div>
                      <input className="qed-input" value={draft.name_en} onChange={(e) => upd({ name_en: e.target.value })} placeholder="Dragon's hoard…" />
                    </label>
                    <label>
                      <div className="qed-label">Description (FR)</div>
                      <textarea className="qed-textarea" value={draft.desc} onChange={(e) => upd({ desc: e.target.value })} />
                    </label>
                    <label>
                      <div className="qed-label">Description (EN)</div>
                      <textarea className="qed-textarea" value={draft.desc_en} onChange={(e) => upd({ desc_en: e.target.value })} />
                    </label>
                    <div className="ed-ligne">
                      <label className="ed-coche">
                        <input type="checkbox" checked={draft.optional} onChange={(e) => upd({ optional: e.target.checked })} /> Refusable
                      </label>
                      <label className="ed-coche">
                        Poids
                        <input type="number" className="qed-input ed-nb" step="0.05" min="0" max="5" value={draft.weight} onChange={(e) => upd({ weight: Math.max(0, Number(e.target.value) || 0) })} />
                      </label>
                      {draft.key !== 'bossProf' && (
                        <label className="ed-coche">
                          Ton
                          <select className="qed-select fx-blank" value={draft.tone} onChange={(e) => upd({ tone: e.target.value })}>
                            {TONE_OPTIONS.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}
                          </select>
                        </label>
                      )}
                      <label className="ed-coche">
                        Catégorie
                        <select className="qed-select fx-blank" value={draft.category} onChange={(e) => upd({ category: e.target.value })}>
                          <option value="">aucune</option><option value="money">Argent</option><option value="item">Objet</option>
                        </select>
                      </label>
                      {!draft.isBuiltin && (
                        <label className="ed-coche">
                          <input type="checkbox" checked={draft.needsItems} onChange={(e) => upd({ needsItems: e.target.checked })} /> Demande l’extension Objets
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Colonne Effet */}
                  <div>
                    <h3 className="ed-titre">Effet</h3>
                    {(draft.editability === 'scripted' || draft.editability === 'custom') && (
                      <div>
                        <ActionList actions={draft.actions} onChange={(actions) => upd({ actions })} />
                        {draft.actions?.length > 0 && (
                          <div className="ed-note ed-apercu">
                            Aperçu : {draft.actions.map(describeAction).join(' · ')}
                          </div>
                        )}
                      </div>
                    )}
                    {draft.editability === 'params' && (
                      <div>
                        <div className="bal-reglages">
                          {paramSchema.map((f) => (
                            <label key={f.key} className="bal-row">
                              <span className="bal-label bal-label--long">{f.label}</span>
                              <input type="number" className="qed-input ed-nb" min={f.min} max={f.max}
                                value={draft.params[f.key] ?? f.def}
                                onChange={(e) => updParam(f.key, clamp(e.target.value, f.min, f.max))} />
                            </label>
                          ))}
                        </div>
                        <div className="ed-aide">
                          L'effet reste le même : seules ces valeurs se changent.
                        </div>
                      </div>
                    )}
                    {draft.editability === 'structural' && (
                      <div className="ed-note">
                        <b>L'effet de cet événement ne se règle pas ici</b> (téléportation, échange, tirage d'objet, dé…). Tu peux changer son texte, son icône, son poids, et dire si on peut le refuser.
                      </div>
                    )}
                  </div>
                </div>

                </div>
                {/* Pied d'action */}
                <div className="bal-detail-foot">
                  <button className="ed-touche ed-touche--go" onClick={save} disabled={!admin || busy || !draft.name.trim()}>{busy ? '…' : (draft.isNew ? 'Créer' : 'Enregistrer')}</button>
                  {draft.isBuiltin && draft.overridden && <button className="ed-touche" onClick={resetBuiltin} disabled={!admin || busy}><Pic n="origine" /> Réinitialiser</button>}
                  {!draft.isBuiltin && !draft.isNew && <button className="ed-touche ed-touche--danger" onClick={remove} disabled={!admin || busy}><Pic n="jeter" /> Supprimer</button>}
                  <button className="ed-touche" onClick={() => setDraft(null)}>Annuler</button>
                  <RappelConnexion />
                  {err && <span className="qed-err" role="alert">{err}</span>}
                </div>
              </div>
            )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
