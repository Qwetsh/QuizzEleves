// Clé Supabase des scripts. L'écriture dans les tables de contenu (quete_questions,
// quete_items, quete_themes…) et les buckets quete-* est fermée à la clé
// publique : il faut la clé SECRÈTE, gardée hors du dépôt dans `.env.local`
// (ignoré par git), sur une ligne :
//   SUPABASE_SERVICE_ROLE_KEY=sb_secret_...
// Ne jamais préfixer ce nom par VITE_ : Vite publierait la clé dans le site.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ENV_FILE = fileURLToPath(new URL('../../.env.local', import.meta.url));

// `ecriture: false` (vérification seule) : la clé publique suffit.
export function cleSupabase({ ecriture = true } = {}) {
  if (existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
  const secrete = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (secrete) return secrete;
  if (ecriture) {
    console.error('Clé secrète absente : ajoute SUPABASE_SERVICE_ROLE_KEY=... dans .env.local (Supabase → Project Settings → API Keys → Secret keys).');
    process.exit(1);
  }
  return process.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_tVHWrjNRFN_RDTuD5PEdkA_uMaP7HXJ';
}
