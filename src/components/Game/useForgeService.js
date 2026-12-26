// Prestation de forgeage en cours : ce que l'encart montre (classique ou en 3D). Le travail se fait sur les téléphones ;
// ici, on lit, et le professeur peut annuler une session restée en suspens.
import { useMemo } from 'react';
import { useGameStore } from '../../store/gameStore';
import { getDieFaces, faceEffects, clampFaceValue } from '../../logic/forge';

/** Le dé du client tel qu'il sera : ses six faces, dont celles que le forgeron vient de poser (drafted). */
export function brouillon(fs, customer) {
  const placements = fs.placements || {};
  return getDieFaces(customer).map((f, i) => {
    const si = placements[i];
    if (si == null) return { face: f, drafted: false };
    const sf = fs.providerStock[si];
    return { face: { base: i + 1, value: clampFaceValue(sf.value), effects: faceEffects(sf) }, drafted: true };
  });
}

/** null s'il n'y a rien à montrer. */
export function useForgeService() {
  const fs = useGameStore((s) => s.forgeService);
  const teams = useGameStore((s) => s.teams);
  const cancel = useGameStore((s) => s.forgeServiceCancel);
  const provider = fs ? teams[fs.providerIdx] : null; const customer = fs ? teams[fs.customerIdx] : null;
  const draft = useMemo(() => (fs && customer ? brouillon(fs, customer) : null), [fs, customer]);
  if (!fs || !provider || !customer) return null;
  return { fs, provider, customer, draft, impaye: fs.error === 'payment', annuler: () => cancel(null) };
}
