/* RESPIRER : fabriquer une île prend de longues fractions de seconde. Entre deux morceaux, `await respire()` rend la main à la page,
   si la tranche en cours a assez duré. L'atelier (page/atelier.js) dit comment ; sans lui, on enchaîne. */
let souffle = null;
export const respire = () => (souffle ? souffle() : undefined);
export const respirerAvec = (f) => { souffle = f; };
