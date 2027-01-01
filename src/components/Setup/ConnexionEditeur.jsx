// Connexion commune aux éditeurs : lire est libre, enregistrer demande un compte
// autorisé (quete_admins). Une seule session pour tous, cf. logic/adminAuth.
import { useState, useSyncExternalStore } from 'react';
import { currentAdmin, subscribeAdmin, signInAdmin, signOutAdmin } from '../../logic/adminAuth';
import Pic from './pictosEdition';

// Adresse du compte connecté, ou null.
export const useAdmin = () => useSyncExternalStore(subscribeAdmin, currentAdmin);

// Bandeau de connexion ; disparaît une fois connecté. `quoi` : « les questions »…
export function LoginBar({ quoi }) {
  const admin = useAdmin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);
  if (admin) return null;
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true); setErr(null);
    try { await signInAdmin(email, password); }
    catch (ex) { setErr(ex.message || 'Connexion impossible'); }
    setPassword(''); setBusy(false);
  };
  return (
    <form className="qed-toolbar ed-serrure" onSubmit={submit}>
      <span><Pic n="cadenas" /> Lecture seule. Connecte-toi pour modifier {quoi}.</span>
      <input className="qed-search" type="email" required autoComplete="username" placeholder="Adresse e-mail"
        aria-label="Adresse e-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className="qed-search" type="password" required autoComplete="current-password" placeholder="Mot de passe"
        aria-label="Mot de passe" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit" className="ed-touche ed-touche--go" disabled={busy}>{busy ? 'Connexion…' : 'Se connecter'}</button>
      {err && <span className="qed-err" role="alert">{err}</span>}
    </form>
  );
}

export function BoutonDeconnexion({ disabled }) {
  const admin = useAdmin();
  if (!admin) return null;
  return (
    <button className="ed-touche" title={admin} disabled={disabled} onClick={signOutAdmin}>
      <Pic n="sortir" /> Se déconnecter
    </button>
  );
}

// Rappel à côté d'un bouton d'enregistrement grisé faute de connexion.
export function RappelConnexion() {
  return useAdmin() ? null : <span className="qed-err">Connecte-toi (en haut) pour enregistrer.</span>;
}
