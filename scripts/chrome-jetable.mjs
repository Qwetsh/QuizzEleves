// Profils Chrome jetables des scripts de photo : créés dans le dossier temporaire, effacés à la fin.
// Sous Windows, Chrome garde ses fichiers verrouillés un moment après sa fermeture : effacer trop tôt laissait
// environ 70 Mo par photo sur le disque. On attend donc sa fin, puis on réessaie jusqu'à ce que le dossier parte.
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const VIEUX = 6 * 3600 * 1000; // plus long que la plus longue séance de photos : un profil en service n'est jamais pris

/** Crée un profil neuf, après avoir effacé ceux qu'un script interrompu a laissés (même préfixe, plus de 6 h). */
export function profilJetable(prefixe) {
  const dossier = tmpdir();
  for (const nom of readdirSync(dossier)) {
    if (!nom.startsWith(prefixe) || !/^[A-Za-z0-9]{6}$/.test(nom.slice(prefixe.length))) continue;
    const chemin = join(dossier, nom);
    try {
      const deChrome = ['Local State', 'Default', 'ShaderCache'].some((f) => existsSync(join(chemin, f)));
      if (deChrome && Date.now() - statSync(chemin).mtimeMs > VIEUX) rmSync(chemin, { recursive: true, force: true });
    } catch { /* encore pris : la prochaine fois */ }
  }
  return mkdtempSync(join(dossier, prefixe));
}

/** Ferme Chrome, attend qu'il soit vraiment parti, puis efface son profil (15 s d'essais au plus). */
export async function fermeChrome(nav, profil) {
  if (nav.pid && nav.exitCode === null && nav.signalCode === null) {
    const parti = new Promise((ok) => { nav.once('exit', ok); setTimeout(ok, 5000); });
    nav.kill();
    await parti;
  }
  const limite = Date.now() + 15000;
  for (;;) {
    try { await rm(profil, { recursive: true, force: true }); return true; } catch (e) {
      if (Date.now() > limite) { console.error(`Profil Chrome non effacé : ${profil} (${e.code})`); return false; }
      await new Promise((ok) => setTimeout(ok, 250));
    }
  }
}
