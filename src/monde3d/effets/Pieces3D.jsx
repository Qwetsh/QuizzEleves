// L'or qui change de main : de vraies pièces en 3D volent vers la bourse, ou s'en échappent. Mêmes règles et mêmes sons que l'habillage classique.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { soundCoinLoss, soundMoney } from '../../logic/sounds';
import Volume from '../tour/Volume';
import { calme, centre } from './cibles';
import './effets.css';

const hz = (n) => (Math.random() - 0.5) * n;
export default function Pieces3D() {
  const teams = useGameStore((s) => s.teams); const avant = useRef(null); const [lots, setLots] = useState([]); const numero = useRef(0); const minuteurs = useRef([]);
  useEffect(() => () => { minuteurs.current.forEach(clearTimeout); }, []);
  useEffect(() => {
    if (!teams?.length) return; const P = avant.current; avant.current = teams.map((t) => t.money ?? 0); if (P === null) return; let gagne = false; let perd = false; const neufs = [];
    teams.forEach((t, i) => {
      const d = (t.money ?? 0) - (P[i] ?? 0); if (!d) return; const e = document.querySelectorAll('.ts-stat--coin')[i]; if (!e) return; const r = e.getBoundingClientRect(); const x = r.left + r.width / 2; const y = r.top + r.height / 2; const n = Math.min(8, Math.max(3, Math.abs(d))); const c = centre(); if (d < 0) perd = true; else gagne = true;
      neufs.push({ id: ++numero.current, perte: d < 0, points: Array.from({ length: n }, (_, k) => (d < 0 ? [x + 44 + hz(24), y + hz(12), x + 90 + hz(150), y + 150 + Math.random() * 90, k * 0.055] : [c.x + hz(80), c.y + hz(80), x + hz(20), y + hz(10), k * 0.06])) });
    });
    if (gagne) soundMoney(); if (perd) soundCoinLoss(); if (!neufs.length || calme()) return; setLots((l) => [...l, ...neufs].slice(-12)); const m = setTimeout(() => { const ids = new Set(neufs.map((x) => x.id)); setLots((l) => l.filter((x) => !ids.has(x.id))); }, 1600); minuteurs.current.push(m);
  }, [teams]);
  return lots.length ? <div className="fx3" aria-hidden="true"><Volume genre="pieces" v={{ lots, sec: true }} className="plein" /></div> : null;
}
