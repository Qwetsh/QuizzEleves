// La mise de la bourse : montant choisi et projection, communs aux deux habillages.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';

export function useMise() {
  const picker = useGameStore((s) => s.showInvestPicker);
  const teams = useGameStore((s) => s.teams);
  const confirmInvest = useGameStore((s) => s.confirmInvest);
  const cancelInvest = useGameStore((s) => s.cancelInvest);

  const gold = picker?.gold ?? 0;
  const rate = picker?.rate ?? 200;
  const team = picker ? teams[picker.teamIndex] : null;
  // Mise par défaut : la moitié du capital (au moins 1). Réinitialisée à chaque
  // ouverture — le composant reste monté, seul `picker` change.
  const [amount, setAmount] = useState(1);
  useEffect(() => {
    if (picker) setAmount(Math.max(1, Math.round((picker.gold ?? 0) / 2)));
  }, [picker]);

  const stake = Math.max(1, Math.min(Math.round(amount) || 1, gold));
  const payout = Math.max(0, Math.round((stake * rate) / 100));
  const quick = [
    { label: '¼', v: Math.max(1, Math.round(gold / 4)) },
    { label: '½', v: Math.max(1, Math.round(gold / 2)) },
    { label: 'Max', v: gold },
  ];
  return { picker, gold, rate, team, setAmount, stake, payout, net: payout - stake, quick, confirmInvest, cancelInvest };
}
