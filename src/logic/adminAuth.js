// Connexion des éditeurs (questions, thèmes, équilibrage, événements). L'écriture
// dans les tables de contenu et les buckets quete-* est réservée par la RLS aux
// comptes de la table quete_admins (fonction quete_is_admin) : ce module ouvre la
// session, la base décide des droits.
// La session vit en mémoire seulement (persistSession: false) : recharger la
// page déconnecte, rien ne reste sur l'ordinateur de la classe.
import { supabase } from './supabaseClient.js';

// Adresse du compte connecté et autorisé, sinon null. Partagée : se connecter dans
// un éditeur vaut pour tous les autres.
let admin = null;
const ecoutes = new Set();
const changer = (v) => { admin = v; ecoutes.forEach((f) => f()); };

export const currentAdmin = () => admin;
export function subscribeAdmin(f) {
  ecoutes.add(f);
  return () => ecoutes.delete(f);
}

async function isAdmin() {
  const { data, error } = await supabase.rpc('quete_is_admin');
  if (error) throw error;
  return data === true;
}

export async function signInAdmin(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) {
    throw new Error(error.code === 'invalid_credentials' ? 'Adresse ou mot de passe incorrect.' : error.message);
  }
  let ok = false;
  try { ok = await isAdmin(); } finally { if (!ok) await signOutAdmin(); }
  if (!ok) throw new Error("Ce compte n'a pas le droit de modifier le jeu.");
  changer(data.user.email);
  return data.user.email;
}

// 'local' : ferme cette session sans déconnecter le compte de ses autres appareils.
export async function signOutAdmin() {
  await supabase.auth.signOut({ scope: 'local' });
  changer(null);
}
