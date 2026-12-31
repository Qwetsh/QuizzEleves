// La « scène » de l'accueil et de la console : une surface de conception mise à
// l'échelle pour REMPLIR l'écran (plus de bandes noires en 4/3 ni sur téléphone).
// Quatre mises en page selon la forme de l'écran :
//   wide = tableau/16:9 · std = 4:3 · std mid = tablette debout · tall = téléphone
import { useLayoutEffect, useRef, useState } from 'react';

const formatDe = (a) => (a > 1.5 ? [1600, 'wide'] : a > 1.02 ? [1280, 'std'] : a > 0.72 ? [900, 'std mid'] : [480, 'tall']);

/** `forme` = [largeur, mise en page] imposées ; sinon, selon la forme de l'écran. */
export function useScene(forme) {
  const ref = useRef(null);
  const [scene, setScene] = useState({ mode: 'wide', w: 1600, h: 900, scale: 1 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const fit = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      const [W, mode] = forme || formatDe(w / h);
      let scale = w / W;
      if (mode === 'wide' && h / scale < 860) scale = h / 860; // écran très allongé : on garde la hauteur utile
      setScene((s) => (s.mode === mode && s.scale === scale && s.w === w / scale && s.h === h / scale ? s : { mode, w: w / scale, h: h / scale, scale }));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [forme]);
  const style = { width: scene.w, height: scene.h, transform: `scale(${scene.scale})` };
  return { ref, scene, style, tall: scene.mode === 'tall' };
}

export const sansAnimation = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
};
