// Scène générique : un projecteur holographique fait apparaître l'emoji de l'événement.
// Sert aux événements personnalisés (éditeur) et de repli pendant le chargement d'une scène.
import { W, TAU, fond, nuages, creerEtoiles, etoiles, faisceau, halo, anneau, glyphe, particules, ease, inv, rgba } from './kit.js';

export default {
  pose: 2.2,
  prepare(r, opts) {
    return {
      icone: opts.icone || '✨',
      etoiles: creerEtoiles(r, 150),
      nuages: [
        { x: 140, y: 130, r: 260, couleur: '#5b2bd6', a: 0.45, dx: 2 },
        { x: 520, y: 330, r: 240, couleur: '#1a8bd6', a: 0.35, dx: -2 },
      ],
    };
  },
  dessine(c, t, e) {
    fond(c, '#03040e', '#0c0724');
    nuages(c, t, e.nuages);
    etoiles(c, t, e.etoiles, { vx: -6 });
    const cx = W / 2; const sol = 400;
    const k = ease.outBack(inv(0.2, 1.1, t));
    // socle du projecteur
    c.save();
    const g = c.createLinearGradient(0, sol - 10, 0, sol + 40);
    g.addColorStop(0, '#5b6488'); g.addColorStop(1, '#151a30');
    c.fillStyle = g; c.beginPath(); c.ellipse(cx, sol + 8, 120, 30, 0, 0, TAU); c.fill();
    c.fillStyle = '#0b0f20'; c.beginPath(); c.ellipse(cx, sol, 96, 20, 0, 0, TAU); c.fill();
    c.restore();
    anneau(c, cx, sol, 80, 16, '#46e6ff', 2.5, 0.8 + 0.2 * Math.sin(t * 4));
    faisceau(c, cx, sol, 70, 150, 300 * k, '#46e6ff', 0.7 * k, t);
    // l'emoji qui tourne sur lui-même
    const y = 220 + Math.sin(t * 1.6) * 10;
    halo(c, cx, y, 170 * k, '#46e6ff', 0.55 * k);
    c.save(); c.translate(cx, y); c.scale(Math.max(0.08, Math.abs(Math.cos(t * 0.9))) * k, k);
    glyphe(c, e.icone, 0, 0, 150, 0.95);
    c.restore();
    // particules qui montent dans le faisceau
    particules(c, t, { n: 40, graine: 3, source: (i, h) => [cx + (h - 0.5) * 140, sol], angle: -Math.PI / 2, ecart: 0.25, vitesse: [40, 90], vie: [1.5, 3], taille: [1, 2.2], couleurs: ['#9ff3ff', '#ffffff'], alpha: k });
    // reflet de lignes holographiques
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rgba('#46e6ff', 0.05 * k);
    for (let yy = 80; yy < sol; yy += 6) c.fillRect(cx - 150, yy + ((t * 30) % 6), 300, 1);
    c.restore();
  },
};
