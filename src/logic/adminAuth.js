// Connexion de l'éditeur de questions. L'écriture dans quete_questions est
// réservée par la RLS aux comptes de la table quete_admins (fonction
// quete_is_admin) : ce module ouvre la session, la base décide des droits.
// La session vit en mémoire seulement (persistSession: false) : recharger la
// page déconnecte, rien ne reste sur l'ordinateur de la classe.
import { supabase } from './supabaseClient.js';

async function isAdmin() {
  const { data, error } = await supabase.rpc('quete_is_admin');
  if (error) throw error;
  return data === true;
}

// Adresse du compte connecté et autorisé, sinon null.
export async function currentAdmin() {
  const { data } = await supabase.auth.getSession();
  return data.session && await isAdmin() ? data.session.user.email : null;
}

export async function signInAdmin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    throw new Error(error.code === 'invalid_credentials' ? 'Adresse ou mot de passe incorrect.' : error.message);
  }
  let ok = false;
  try { ok = await isAdmin(); } finally { if (!ok) await signOutAdmin(); }
  if (!ok) throw new Error("Ce compte n'a pas le droit de modifier les questions.");
  return data.user.email;
}

// 'local' : ferme cette session sans déconnecter le compte de ses autres appareils.
export async function signOutAdmin() {
  await supabase.auth.signOut({ scope: 'local' });
}
