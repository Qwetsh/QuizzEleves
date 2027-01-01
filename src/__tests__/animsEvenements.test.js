// Animations d'événements : chaque scène se dessine sans erreur ni nombre invalide, à tout instant,
// et chaque événement intégré a de quoi remplir son écran (sa scène, ou à défaut son image).
import { describe, it, expect } from 'vitest';
import { BUILTIN_EVENTS } from '../data/events';
import { EVENT_IMG } from '../data/eventAssets';
import generique from '../anims/evenements/generique.js';
import { rng } from '../anims/evenements/kit.js';
import { creerPeintre } from '../anims/evenements/moteur.js';
import effets from '../anims/evenements/effets.js?raw';

const scenes = import.meta.glob('../anims/evenements/scenes/*.js', { eager: true });
const nom = (p) => p.split('/').pop().replace(/\.js$/, '');

// Contexte 2D factice : accepte tout, mais refuse un argument numérique invalide (NaN, ±Infinity).
function fauxContexte() {
  const degrade = { addColorStop(o, c) { if (!Number.isFinite(o) || o < 0 || o > 1) throw new Error(`addColorStop(${o})`); if (typeof c !== 'string') throw new Error('couleur'); } };
  const verifie = (nomFn, args) => { for (const a of args) if (typeof a === 'number' && !Number.isFinite(a)) throw new Error(`${nomFn}(${args.join(', ')})`); };
  const fn = (nomFn, rendu) => (...args) => { verifie(nomFn, args); return rendu; };
  // valeurs par défaut d'un vrai contexte : une scène peut les lire (ex. c.globalAlpha *= 0.5)
  const cible = {
    canvas: { width: 640, height: 480 }, globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000000', strokeStyle: '#000000',
    lineWidth: 1, lineCap: 'butt', lineJoin: 'miter', miterLimit: 10, lineDashOffset: 0, font: '10px sans-serif', textAlign: 'start',
    textBaseline: 'alphabetic', shadowBlur: 0, shadowColor: 'rgba(0, 0, 0, 0)', shadowOffsetX: 0, shadowOffsetY: 0, filter: 'none', imageSmoothingEnabled: true,
  };
  return new Proxy(cible, {
    get(t, p) {
      if (p in t) return t[p];
      if (p === 'createLinearGradient' || p === 'createRadialGradient' || p === 'createConicGradient') return fn(p, degrade);
      if (p === 'createPattern') return fn(p, {});
      if (p === 'getImageData') return fn(p, { data: new Uint8ClampedArray(4) });
      if (p === 'measureText') return fn(p, { width: 10 });
      return fn(String(p));
    },
    set(t, p, v) { if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`${String(p)} = ${v}`); t[p] = v; return true; },
  });
}

const sources = import.meta.glob('../anims/evenements/scenes/*.js', { eager: true, query: '?raw', import: 'default' });

const INSTANTS = [0, 0.05, 0.3, 0.8, 1.5, 2.2, 3, 4.1, 5.5, 7.3, 9.9, 14, 21.7, 60, 301.3];

describe('animations d\'événements', () => {
  const liste = [['(générique)', { default: generique }], ...Object.entries(scenes).map(([p, m]) => [nom(p), m])];
  it.each(liste)('%s se dessine à tout instant', (cle, m) => {
    const scene = m.default;
    expect(typeof scene?.dessine).toBe('function');
    const peintre = creerPeintre(scene, { icone: '🎲', couleur: '#ff5a5a', strict: true });
    const c = fauxContexte();
    for (const t of INSTANTS) peintre.dessiner(c, t);
    if (scene.prepare) expect(scene.prepare(rng(3), {})).toBeTypeOf('object');
  });

  it('chaque scène porte le nom d\'un événement intégré', () => {
    const inconnues = Object.keys(scenes).map(nom).filter((k) => !BUILTIN_EVENTS[k]);
    expect(inconnues).toEqual([]);
  });

  it('chaque événement intégré a une scène ou une image', () => {
    const vides = Object.keys(BUILTIN_EVENTS).filter((k) => !scenes[`../anims/evenements/scenes/${k}.js`] && !EVENT_IMG[k]);
    // bossProf et les trois de la magie n'ont jamais eu d'image : ils doivent avoir leur scène
    expect(vides).toEqual(vides.filter((k) => ['bossProf', 'grimoireOublie', 'maitreDesSorts', 'fluxDeMana'].includes(k)));
  });

  it('aucune scène ne passe une option inconnue aux effets (elle serait ignorée sans bruit)', () => {
    // clés de premier niveau d'un littéral d'objet qui commence en `i`
    const cles = (src, i) => {
      let prof = 0; let niveau = '';
      for (let j = i; j < src.length; j++) {
        const ch = src[j];
        if ('({['.includes(ch)) { prof += 1; continue; }
        if (')}]'.includes(ch)) { prof -= 1; if (!prof) break; continue; }
        if (prof === 1) niveau += ch;
      }
      return niveau.split(',').map((m) => /^\s*(\w+)\s*(?:[:=]|$)/.exec(m)?.[1]).filter(Boolean);
    };
    const connues = {};
    for (const m of effets.matchAll(/export function (\w+)\([^)]*\bo\b[^)]*\) \{[^]*?const (?=\{)/g)) connues[m[1]] = new Set(cles(effets, m.index + m[0].length));
    expect(Object.keys(connues)).toEqual(expect.arrayContaining(['poussiere', 'gerbe', 'converge', 'rais', 'anneauSol', 'courant', 'fumee']));
    const fautes = [];
    for (const [chemin, src] of Object.entries(sources)) {
      for (const [effet, ok] of Object.entries(connues)) {
        for (const m of src.matchAll(new RegExp(`\\b${effet}\\([^{}\\n]*?(?=\\{)`, 'g'))) {
          for (const k of cles(src, m.index + m[0].length)) if (!ok.has(k)) fautes.push(`${nom(chemin)} : ${effet} { ${k} }`);
        }
      }
    }
    expect(fautes).toEqual([]);
  });
});
