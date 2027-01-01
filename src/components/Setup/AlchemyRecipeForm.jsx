// Formulaire d'une recette d'alchimie (3 ingrédients → 1 potion), piloté par
// props. Utilisé dans l'onglet « Alchimie » de BalanceEditor. La logique de
// persistance (Supabase quete_recipes) reste dans le parent.
import { ITEMS } from '../../data/items';
import { useAdmin, RappelConnexion } from './ConnexionEditeur';
import Pic from './pictosEdition';

// Ligne d'aperçu : icônes des ingrédients → icône + nom de la potion.
export function recipeLine(ingredients, potion) {
  return (
    <span className="bal-recette">
      {(ingredients || []).filter(Boolean).map((k, i) => <span key={i}>{ITEMS[k]?.icon || '?'}</span>)}
      <Pic n="ferme" />
      <span>{ITEMS[potion]?.icon} {ITEMS[potion]?.name || potion || '—'}</span>
    </span>
  );
}

export default function AlchemyRecipeForm({ draft, ingKeys, potKeys, onChange, onSave, onDelete, onCancel, busy }) {
  const admin = useAdmin();
  const setIng = (i, v) => {
    const ing = [...draft.ingredients]; ing[i] = v;
    onChange({ ...draft, ingredients: ing });
  };
  const valid = draft.ingredients.filter(Boolean).length === 3 && !!draft.potion;

  const IngSelect = ({ i }) => (
    <select className="qed-select" aria-label={`Ingrédient ${i + 1}`} value={draft.ingredients[i] || ''} onChange={(e) => setIng(i, e.target.value)}>
      <option value="">choisir un ingrédient</option>
      {ingKeys.map((k) => <option key={k} value={k}>{ITEMS[k].icon} {ITEMS[k].name}</option>)}
    </select>
  );

  return (
    <>
    <div className="bal-detail-scroll">
      {ingKeys.length < 3 || potKeys.length === 0 ? (
        <div className="ed-note ed-note--alerte">
          Crée d'abord au moins 3 ingrédients et 1 potion (boutons ci-dessus) pour pouvoir composer une recette.
        </div>
      ) : null}

      <div className="qed-field">
        <label className="qed-label">3 ingrédients (l’ordre ne compte pas)</label>
        <div className="ed-colonne">
          <IngSelect i={0} /><IngSelect i={1} /><IngSelect i={2} />
        </div>
      </div>

      <div className="qed-field">
        <label className="qed-label">Potion produite</label>
        <select className="qed-select" aria-label="Potion produite" value={draft.potion} onChange={(e) => onChange({ ...draft, potion: e.target.value })}>
          <option value="">choisir une potion</option>
          {potKeys.map((k) => <option key={k} value={k}>{ITEMS[k].icon} {ITEMS[k].name}</option>)}
        </select>
      </div>

      <div className="ed-note ed-ligne">
        Aperçu : {recipeLine(draft.ingredients, draft.potion)}
      </div>

    </div>
      <div className="bal-detail-foot">
        <button className="ed-touche ed-touche--go" onClick={onSave} disabled={!admin || busy || !valid}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
        {!draft.isNew && <button className="ed-touche ed-touche--danger" onClick={onDelete} disabled={!admin || busy}><Pic n="jeter" /> Supprimer</button>}
        <button className="ed-touche" onClick={onCancel}>Annuler</button>
        <RappelConnexion />
      </div>
    </>
  );
}
