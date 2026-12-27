import { cpSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Mode « offline » (`vite build --mode offline`) : base relative pour pouvoir
// servir le bundle depuis n'importe quel dossier/serveur local en classe (pas de
// chemin GitHub Pages en dur). Le reste de la config — et tout le build EN LIGNE
// (mode production) — est strictement inchangé.
//
// L'easter egg Nordlys est aussi retiré de ce mode : c'est un cadeau de mariage,
// il se joue en ligne. Ses ressources (drakkar.glb, bandes-son, personnages,
// jaquette) pèsent ~19 Mo qui n'ont rien à faire dans l'installeur d'une salle
// de classe. Le talon `nordlys/offline.jsx` en expose la même surface, si bien
// que SelectionCassettes n'a rien à savoir de tout ça.
const talonNordlys = fileURLToPath(
  new URL('./src/components/Setup/nordlys/offline.jsx', import.meta.url),
);

// Build hors ligne : retire les @import de Google Fonts. Sans réseau ils ne
// servent à rien, et sur un réseau filtré ils peuvent retarder l'affichage.
function sansPolicesDistantes() {
  return {
    name: 'sans-polices-distantes',
    enforce: 'pre',
    transform(code, id) {
      if (!id.split('?')[0].endsWith('.css') || !code.includes('fonts.googleapis.com')) return null;
      return { code: code.replace(/@import\s+url\((['"])https:\/\/fonts\.googleapis\.com.*?\1\);?/g, ''), map: null };
    },
  };
}

// Build hors ligne : ajoute au résultat les images et sons des questions, que
// scripts/snapshot-offline.mjs a rapatriés dans offline-media/.
function copieMediasHorsLigne() {
  const source = fileURLToPath(new URL('./offline-media', import.meta.url));
  let sortie;
  return {
    name: 'copie-medias-hors-ligne',
    apply: 'build',
    configResolved(c) { sortie = resolve(c.root, c.build.outDir); },
    closeBundle() {
      if (existsSync(source)) cpSync(source, resolve(sortie, 'offline-media'), { recursive: true });
    },
  };
}

export default defineConfig(({ mode }) => {
  const offline = mode === 'offline';
  return {
    base: offline ? './' : '/QuizzEleves/',
    plugins: offline ? [react(), sansPolicesDistantes(), copieMediasHorsLigne()] : [react()],
    resolve: {
      // motif ancré : l'alias remplace le spécificateur ENTIER, sinon le « ./ »
      // de tête survit et se recolle devant le chemin absolu
      alias: offline ? [{ find: /^\.\/nordlys\/NordlysShelf$/, replacement: talonNordlys }] : [],
    },
    build: {
      target: 'esnext',
    },
    // Les ouvriers du monde 3D (src/monde3d/page/ouvrier.js) chargent leurs îles une par une
    worker: { format: 'es' },
    test: {
      globals: true,
    },
  };
});
