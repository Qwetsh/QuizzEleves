// Le dé et le coffre de la manette : deux planches d'images, dessinées sur une toile.
import { FACES, image } from '../../monde3d/hud/images';
import { sansAnimation } from '../Menu/useScene';
import { dodo } from '../Attente/effets';
import urlDe from '../../assets/manette/de-roule.webp';
import urlCoffre from '../../assets/manette/coffre.webp';

const gardees = {};
const ouvre = (url) => (gardees[url] ??= new Promise((ok, non) => {
  const i = new Image();
  i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => { gardees[url].vue = i; ok(i); });
  i.onerror = () => { delete gardees[url]; non(new Error(url)); };
  i.src = url;
}));
// Une image qui manque ne bloque jamais la manette : au pire, la toile reste vide.
export const charge = (url) => ouvre(url).catch(() => null);
export const prepareDe = () => { charge(urlDe); FACES.slice(1).forEach(charge); charge(image('piece')); };

function peint(toile, vue, x, y, c) {
  if (!toile || !vue) return;
  const k = toile.getContext('2d');
  k.clearRect(0, 0, toile.width, toile.height);
  k.drawImage(vue, x, y, c, c, 0, 0, toile.width, toile.height);
}
export function poseDe(toile, n) {
  const k = ((n % 24) + 24) % 24;
  peint(toile, gardees[urlDe]?.vue, (k % 6) * 260, Math.floor(k / 6) * 260, 260);
}
export async function faceDe(toile, valeur) {
  const vue = await charge(FACES[valeur] || FACES[5]);
  if (vue) peint(toile, vue, 0, 0, vue.width);
}
export const COFFRE = 15;
export async function poseCoffre(toile, n) {
  const vue = await charge(urlCoffre);
  peint(toile, vue, (n % 5) * 440, Math.floor(n / 5) * 440, 440);
}

// Joue `f(temps écoulé)` à chaque image pendant `ms`.
export const pendant = (ms, f) => new Promise((ok) => {
  const a = performance.now();
  const pas = () => { const t = performance.now() - a; f(Math.min(t, ms)); if (t < ms) requestAnimationFrame(pas); else ok(); };
  // Page cachée : les images ne défilent plus, mais la suite doit arriver.
  setTimeout(ok, ms + 120);
  requestAnimationFrame(pas);
});

// Le dé quitte la coupe par le haut de l'écran ; `retombe` le fait revenir sur sa face.
function volant(calque, coupe) {
  const A = coupe.getBoundingClientRect(), R = calque.getBoundingClientRect();
  if (!A.width) return null;
  const v = Object.assign(document.createElement('canvas'), { width: 260, height: 260 });
  v.style.cssText = `width:${A.width}px;height:${A.width}px`;
  calque.append(v);
  return { v, x: A.x - R.x, y: A.y - R.y, l: A.width, haut: -A.width * 1.1 };
}
export async function monte(calque, coupe, dx = 0, dy = 0) {
  const d = !sansAnimation() && calque && coupe && volant(calque, coupe);
  if (coupe) { coupe.style.visibility = 'hidden'; coupe.style.transform = ''; }
  if (!d) return;
  const ms = dy < -45 ? 360 : 520;
  d.v.animate([{ transform: `translate(${d.x}px,${d.y}px)` }, { transform: `translate(${d.x + dx * 0.9}px,${d.haut}px) scale(.72)` }], { duration: ms, easing: 'cubic-bezier(.35,0,.75,.6)', fill: 'forwards' });
  await pendant(ms, (t) => poseDe(d.v, -Math.floor(t / 26)));
  d.v.remove();
}
export async function retombe(calque, coupe, valeur) {
  await charge(FACES[valeur] || FACES[5]);
  const d = !sansAnimation() && calque && coupe && volant(calque, coupe);
  if (d) {
    const { x, y, l, haut } = d;
    d.v.animate([
      { transform: `translate(${x}px,${haut}px) scale(.8)`, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: `translate(${x}px,${y}px)`, offset: 0.6, easing: 'ease-out' },
      { transform: `translate(${x + 6}px,${y - l * 0.2}px)`, offset: 0.78, easing: 'ease-in' }, { transform: `translate(${x}px,${y}px)` },
    ], { duration: 700, fill: 'forwards' });
    let posee = false;
    await pendant(700, (t) => { if (t < 602) poseDe(d.v, Math.floor(t / 30)); else if (!posee) { posee = true; faceDe(d.v, valeur); } });
  }
  await faceDe(coupe, valeur);
  if (coupe) coupe.style.visibility = '';
  d?.v?.remove();
}

// Des pièces filent de `depuis` jusqu'à la bourse.
export async function pluie(calque, n, depuis, bourse, file) {
  if (sansAnimation() || !calque || !depuis?.width || !bourse?.width) return;
  const x = depuis.x + depuis.width / 2, y = depuis.y + depuis.height / 2;
  for (let i = 0; i < n; i++) {
    const p = Object.assign(new Image(), { src: image('piece'), alt: '' });
    setTimeout(() => file(calque, [p], new DOMRect(x - 15 + ((i % 3) - 1) * 26, y - 15 + (i % 2) * 18, 30, 30), new DOMRect(bourse.x + 10, bourse.y + 10, 24, 24), 620), i * 70);
  }
  await dodo(620 + n * 50);
}
