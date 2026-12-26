// Les pièces de l'appareil des Réglages : interrupteur, touches, curseur, molette, compteur,
// étiquettes. Images calculées en 3D (assets/reglages), mise en page dans reglages.css.
import { useRef, useState } from 'react';
import '../../../styles/reglages.css';

// Les titres du dictionnaire commencent par un emoji : l'appareil, lui, est étiqueté à la main.
export const sansEmoji = (s) => s.replace(/^[^\p{L}\p{N}]+/u, '');
const borne = (v, min, max) => Math.max(min, Math.min(max, v));

/** Bande d'étiqueteuse collée sur l'appareil : le titre d'une rubrique. */
export const Etiqueteuse = ({ children }) => <h3 className="rg-dymo">{children}</h3>;

/** L'interrupteur seul (décor) : le bouton qui le contient porte aria-pressed. */
export const Bascule = ({ on, grande }) => <i className={`rg-bascule ${on ? 'rg-bascule--on' : ''} ${grande ? 'rg-bascule--grande' : ''}`} aria-hidden="true" />;

/** Touche de magnétoscope : enfoncée et allumée quand elle est choisie. */
export function Touche({ on, className = '', children, ...reste }) {
  return <button type="button" aria-pressed={on} className={`rg-touche ${className}`} {...reste}><span>{children}</span></button>;
}

/** Rangée de touches liées : en enfoncer une relève les autres. */
export function Touches({ label, value, options, onChange, children }) {
  return (
    <div className="rg-reglage" role="group" aria-label={sansEmoji(label)}>
      <b className="rg-nom">{label}</b>
      <div className="rg-touches">
        {options.map((o) => <Touche key={o.value} on={value === o.value} onClick={() => onChange(o.value)}>{o.label}</Touche>)}
      </div>
      {children}
    </div>
  );
}

/** Curseur dans sa rainure, gradué, avec la valeur sur un petit afficheur. */
export function Glissiere({ label, value, min, max, onChange }) {
  const nom = label.replace(/\s*:\s*$/, '');
  return (
    <div className="rg-reglage">
      <b className="rg-nom">{nom}<output className="rg-lcd rg-lcd--nombre">{value}</output></b>
      <div className="rg-glissiere">
        <input type="range" min={min} max={max} value={value} aria-label={nom} onChange={(e) => onChange(Number(e.target.value))} />
        <div className="rg-graduations" aria-hidden="true">
          {Array.from({ length: max - min + 1 }, (_, i) => <i key={i} className={min + i === value ? 'la' : ''}>{min + i}</i>)}
        </div>
      </div>
    </div>
  );
}

/** Molette à crans : on touche un repère, on la fait tourner au doigt, ou flèches du clavier. */
export function Molette({ label, value, max, repere, onChange }) {
  const corps = useRef(null);
  const angle = (n) => -135 + (270 / max) * n;
  const tourner = (e) => {
    const r = corps.current.getBoundingClientRect();
    const a = (Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180) / Math.PI;
    const n = borne(Math.round((a + 135) / (270 / max)), 0, max);
    if (n !== value) onChange(n);
  };
  const clavier = (e) => {
    const n = { ArrowRight: value + 1, ArrowUp: value + 1, ArrowLeft: value - 1, ArrowDown: value - 1, Home: 0, End: max }[e.key];
    if (n === undefined) return;
    e.preventDefault(); onChange(borne(n, 0, max));
  };
  return (
    <div className="rg-molette">
      {Array.from({ length: max + 1 }, (_, n) => (
        <button key={n} type="button" tabIndex={-1} aria-hidden="true" className={n === value ? 'la' : ''} style={{ '--a': `${angle(n)}deg` }} onClick={() => onChange(n)}><span>{repere(n)}</span></button>
      ))}
      <div ref={corps} className="rg-molette-corps" role="slider" tabIndex={0} aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={repere(value)}
        onKeyDown={clavier} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); tourner(e); }} onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) tourner(e); }}>
        <i style={{ transform: `rotate(${angle(value)}deg)` }} />
      </div>
    </div>
  );
}

/** Compteur : deux touches et un afficheur où l'on peut aussi taper le nombre. */
export function Compteur({ label, value, min, max, pas = 1, onChange, children }) {
  const [brouillon, setBrouillon] = useState(null); // ce qui est tapé, tant que ce n'est pas validé
  const poser = (v) => onChange(borne(Number.isFinite(v) ? v : min, min, max));
  const valider = () => { if (brouillon !== null) { poser(parseInt(brouillon, 10)); setBrouillon(null); } };
  return (
    <div className="rg-compteur" role="group" aria-label={label}>
      <b className="rg-nom">{label}</b>
      <Touche disabled={value <= min} aria-label={`${label} −`} onClick={() => poser(value - pas)}>−</Touche>
      <span className="rg-lcd">
        <input type="number" inputMode="numeric" min={min} max={max} value={brouillon ?? value} aria-label={label}
          onChange={(e) => { const v = parseInt(e.target.value, 10); if (v >= min && v <= max) { onChange(v); setBrouillon(null); } else setBrouillon(e.target.value); }}
          onBlur={valider} onKeyDown={(e) => { if (e.key === 'Enter') valider(); }} />
        {children}
      </span>
      <Touche disabled={value >= max} aria-label={`${label} +`} onClick={() => poser(value + pas)}>+</Touche>
    </div>
  );
}

/** Une ligne de liste : tranche de cassette étiquetée, avec son interrupteur. */
export function Tranche({ on, couleur, img, icone, nom, note, badges = [], onClick }) {
  return (
    <button type="button" aria-pressed={on} className={`rg-tranche ${on ? '' : 'rg-tranche--non'}`} style={{ '--c': couleur }} onClick={onClick}>
      {img ? <img src={img} alt="" loading="lazy" draggable={false} /> : <em aria-hidden="true">{icone}</em>}
      <span className="rg-tranche-texte">
        <b>{nom}</b>
        {badges.map((b) => <small key={b.label} style={{ '--c': b.color }}>{b.label}</small>)}
        <span>{note}</span>
      </span>
      <Bascule on={on} />
    </button>
  );
}

/** Titre d'un groupe de tranches, avec la touche qui allume ou éteint tout le groupe. */
export function Rangee({ titre, compte, action, onAction, note, children }) {
  return (
    <section className="rg-rangee">
      <header><Etiqueteuse>{titre}</Etiqueteuse>{compte && <span className="rg-lcd rg-lcd--nombre">{compte}</span>}
        {action && <Touche className="rg-touche--petite" onClick={onAction}>{action}</Touche>}</header>
      {note && <p>{note}</p>}
      <div className="rg-tranches">{children}</div>
    </section>
  );
}
