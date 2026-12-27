/* RELEVÉS : les deux calculs les plus longs d'une île (son relief et sa roche, puis son herbe) ne dépendent que de l'île elle-même.
   Un programme d'arrière-plan (page/ouvrier.js) fabrique la même île avec le même code et envoie leurs résultats ; ici, on les reprend
   au lieu de refaire le calcul. Sans relevé, on calcule comme avant : le résultat est exactement le même.
   Ils se suivent dans l'ordre : le deuxième gazon demandé reçoit le deuxième gazon relevé. Une fonction donnée à creerIle ou à gazon
   (relief, sol, zone) ne doit donc rien changer autour d'elle, par exemple avancer un hasard() partagé avec la suite de l'île. */
let lu = null; let ecrit = null;
export const lireRelevesDe = (f) => { lu = f; };       // f(genre) → promesse du relevé, ou de null
export const ecrireRelevesDans = (f) => { ecrit = f; }; // f(genre, donnees)
export const deja = (genre) => (lu ? lu(genre) : null);
export const releve = (genre, faire) => { ecrit?.(genre, faire()); };
export const enReleve = () => !!ecrit;
