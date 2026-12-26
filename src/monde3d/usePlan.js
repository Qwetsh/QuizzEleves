// Plan 3D du plateau en cours. Il n'est recalculé que si la STRUCTURE du plateau change
// (pas pour un piège posé). La scène, la carte de la traversée et la préparation à
// l'avance partagent le même.
import { useMemo } from 'react';
import { useGameStore } from '../store/gameStore';
import { CONTINENTS } from '../data/maps/espace.js';
import { planifier, signature } from './plan';

let garde = { cle: null, plan: null };
export function planDe(board, boardSpace, cle = signature(board)) {
  if (!board) return null;
  if (garde.cle === cle) return garde.plan;
  const theme = (i) => (boardSpace?.layers?.find((l) => l.s === i.section && l.v === i.voie)?.img || CONTINENTS[i.sujet]?.img || i.sujet).replace(/^cont-/, '');
  garde = { cle, plan: planifier(board, theme) };
  return garde.plan;
}
export function usePlan() {
  const board = useGameStore((s) => s.board);
  const boardSpace = useGameStore((s) => s.boardSpace);
  const cle = useMemo(() => signature(board), [board]);
  const plan = useMemo(() => planDe(board, boardSpace, cle), [cle]); // eslint-disable-line react-hooks/exhaustive-deps
  return { cle, plan };
}
