/* Assemble des familles d'objets (familles/*.js : { GABARITS, OBJETS }) en un catalogue : { GABARITS, OBJETS3D, fabriquer(cle) }.
   Séparé de catalogue.js pour que la page de cuisson charge chaque famille à part : une famille en travaux ne bloque pas les autres. */
export function assembler(familles) {
  const GABARITS = {}, OBJETS3D = {};
  for (const [famille, m] of Object.entries(familles)) {
    for (const [nom, g] of Object.entries(m.GABARITS || {})) if (!GABARITS[nom] || GABARITS[nom] === g) GABARITS[nom] = g; else throw new Error(`Gabarit en double : ${nom}`);
    for (const [cle, d] of Object.entries(m.OBJETS || {})) { if (OBJETS3D[cle]) throw new Error(`Objet en double : ${cle}`); OBJETS3D[cle] = { ...d, famille }; }
  }
  const fabriquer = cle => {
    const d = OBJETS3D[cle]; if (!d) throw new Error(`Objet 3D inconnu : ${cle}`);
    const fab = GABARITS[d.gabarit]; if (!fab) throw new Error(`Gabarit inconnu : ${d.gabarit} (objet ${cle})`);
    const g = fab(d.reglages || {}); if (d.pose) g.rotation.set(d.pose.rx || 0, d.pose.ry || 0, d.pose.rz || 0); return g;
  };
  return { GABARITS, OBJETS3D, fabriquer };
}
