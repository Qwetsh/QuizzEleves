/* REGISTRE DES VOLUMES : les fenêtres de tour (React) disent ici quels objets en 3D elles veulent, et où. Chaque demande tient à un
   élément HTML : instants.js place l'objet pile dans son cadre, image après image. Aucune dépendance à three : ce fichier se charge partout. */
export const volumes = new Map(); // numéro → { el, genre, v } ; v est relu à chaque image (v.survol, v.etat…)
export const voiles = new Map(); // fenêtre → force du voile sombre posé entre le monde et les objets (0 à 1)
let numero = 0;
export const demander = (el, genre, v) => { const n = ++numero; volumes.set(n, { el, genre, v }); return n; };
export const rendre = (n) => volumes.delete(n);
