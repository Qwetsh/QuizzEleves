/* LE GRAND NAVIRE, à l'échelle des habitants (vingt-trois mètres pour des marins d'un mètre soixante-dix) : coque à clins goudronnée aux virures hautes peintes, vingt-quatre boucliers, tête de dragon, queue enroulée, et la voile rayée déjà gonflée alors que l'amarre tient encore.
   À bord : la capitaine à la proue, le barreur à la rame-gouvernail, les rameurs assis sur leur coffre, un mal de mer précoce, une vache. */
import { THREE, V, PI, sin, abs, lisse, carene, clins, membrure, pont, bouclier, TEINTES, dragon, volute, voileG, envers, mobile, poser, barre, perche, tore, coffre, tonneau } from './base.js';
import { quidam, acteur, homme, femme, casque, bonnet, pose } from './gens.js';
import { vache } from './betes.js';
export const C = carene({ L: 13.4, W: 1.42, Q: -.62, H: .62, R: 1.75 }), PONT = .1, BRAS = .98;
const garder = { ombre: true, garder: ['bois', 'tissu'] };
export function navire(ici) {
  const G = new THREE.Group(), houle = new THREE.Group(); G.position.set(ici[0], ici[2], ici[1]); G.rotation.y = ici[3]; G.add(houle); G.userData.vif = houle.userData.vif = true; const N = 13, haut = [V.ocre, V.rouge, V.bleu, V.rouge];
  houle.add(mobile(k => {
    clins(k, C, { n: N, ep: .05, nu: 46, teinte: j => j >= N - 4 ? haut[N - 1 - j] : j % 2 ? '#7a4f30' : '#6a4329', interieur: '#b07c48' }); membrure(k, C, '#4a2f20', .1); pont(k, C, PONT, '#c08d55');
    for (let i = -5; i <= 5; i++) { const x = i * .92, w = C.dedans(x, .42); k.boite('bois', '#8a5b36', .2, .07, 2 * w - .06, x + .3, .36, 0); }
    k.dans(C.L / 2 - .02, C.H + C.R - .12, 0, 0, 1.32, () => dragon(k)); k.dans(-C.L / 2 + .02, C.H + C.R - .15, 0, PI, .95, () => volute(k, V.rouge, V.or));
    const n = 12; for (const v of [-1, 1]) for (let i = 0; i < n; i++) { const u = -.66 + 1.24 * i / (n - 1), p = C.P(u, 1), [a, b] = TEINTES[(i + (v > 0 ? 2 : 0)) % 6]; if (v < 0 && abs(p[0] + 3.75) < .4) continue; bouclier(k, p[0], p[1] + .02, v * (p[2] + .1), .33, a, b, { ry: v > 0 ? 0 : PI, rx: .0, motif: [2, -1, 3, 1, 4, -1][i % 6] }); }
    k.boite('bois', '#5a3a26', 1.5, .22, .5, 0, PONT, 0); k.cyl('bois', '#a8713f', .075, .13, 7.9, 10, 0, PONT, 0); tore(k, 'lisse', V.or, .1, .03, 0, 6.95, 0, { rx: PI / 2, n: 12 }); k.boule('lisse', V.or, .13, 0, 8.05, 0, { n: 10 });
    for (const [x, y, z] of [[C.L * .455, 1.75, 0], [-C.L * .455, 1.75, 0]]) perche(k, '#d9c49a', [0, 7.5, 0], [x, y, z], .018, .018, 'lisse', 4); for (const v of [-1, 1]) for (const x of [-.9, -.3, .3]) perche(k, '#d9c49a', [0, 7.2, v * .08], [x, .66, v * 1.36], .013, .013, 'lisse', 4);
    /* rames rentrées, posées en faisceau sur leurs fourches ; gouvernail à tribord */
    for (let i = 0; i < 7; i++) { const z = .28 + .07 * (i % 4), y = 1.02 + .06 * (i / 4 | 0); perche(k, V.boisC, [-4.2 + i * .13, y, z], [1.0 + i * .13, y + .04, z - .1], .025, .025, 'lisse', 5); k.boite('lisse', i % 2 ? V.rouge : V.boisN, .75, .03, .13, -4.6 + i * .13, y - .02, z); } for (const x of [-3.4, .5]) { barre(k, 'bois', '#7a4f30', [x, PONT, .34], [x, 1.0, .34], .07); barre(k, 'bois', '#7a4f30', [x, .98, .12], [x, .98, .56], .05); }
    { const u = -.8, p = C.P(u, 1); barre(k, 'bois', '#7a4a2c', [p[0], p[1] + .55, p[2] + .13], [p[0] - .4, -.75, p[2] + .13], .3, .07); barre(k, 'lisse', V.or, [p[0], p[1] + .52, p[2] + .1], [p[0] + .12, p[1] + .58, p[2] - .75], .045); }
    tonneau(k, 2.3, PONT, .3); tonneau(k, 2.65, PONT, .1, 1.05, '#a8713f'); tonneau(k, 2.35, PONT, -.35, .95); coffre(k, 1.35, PONT, .55, .2, V.bleu); coffre(k, 1.3, PONT, -.55, -.1, V.rouge); k.boule('tissu', V.lin, .22, 3.2, .25, .3, { n: 9, sy: .8 }); k.boule('tissu', V.ocre, .18, 3.35, .25, -.15, { n: 9, sy: .8 }); for (let i = 0; i < 4; i++) tore(k, 'lisse', '#d9c49a', .22 - .02 * i, .03, 4.0, PONT + .03 + .05 * i, 0, { rx: PI / 2, n: 14 });
    k.dans(-1.55, PONT, .0, .25, .8, () => vache(k));
    /* équipage assis */
    const as = (x, z, ry, o, p = {}) => quidam(k, x, .2, z, ry, pose('assis', p), o); as(-3.2, -.62, PI / 2, homme({ c: V.bleu, cv: 'roux', barbe: 'longue', bouche: 'rit', tete: q => casque(q) }), { t: [-.6, 0] }); as(-2.3, -.72, PI / 2 + .2, homme({ c: V.ocre, g: V.rouge, cv: 'blond', coif: 'long', p: 1 }), { t: [-.9, -.1] });
    as(1.15, -.8, PI / 2, homme({ c: V.vert, cv: 'brun', barbe: 'courte', tete: q => casque(q, { yeux: true, or: true }) }), { t: [-.8, 0] }); as(3.3, -.55, PI / 2 + .3, femme({ t: V.rouge, cv: 'roux', bouche: 'rit' }), { t: [-1, 0], md: [-.1, .2, .2] }); as(-4.1, -.2, PI / 2 + 1.0, homme({ c: V.creme, g: V.bleu, cv: 'noir', p: 2, barbe: 'bacchantes' }));
  }, garder));
  /* la voile et sa vergue pivotent ensemble */
  const gr = new THREE.Group(), toile = new THREE.Group(); gr.rotation.y = BRAS; gr.position.set(0, 7.05, 0); houle.add(gr); gr.add(mobile(k => { perche(k, '#8a5a34', [0, 0, -3.95], [0, .06, 0], .06, .1, 'lisse', 8); perche(k, '#8a5a34', [0, .06, 0], [0, 0, 3.95], .1, .06, 'lisse', 8); for (let i = 0; i < 15; i++) tore(k, 'lisse', '#d9c49a', .095, .02, 0, .0, -3.6 + i * .515, { n: 8, f: 3 }); }, { ombre: true }), toile);
  toile.add(mobile(k => { const g = voileG(7.3, 5.3, 1.35, [V.rouge, V.creme], 11); poser(k, 'tissu', g); k.dans(-.02, 0, 0, 0, 1, () => poser(k, 'tissu', envers(g))); }, garder)); toile.position.y = -.07;
  /* flamme en tête de mât */
  const flamme = mobile(k => { for (let i = 0; i < 6; i++) k.boite('lisse', i % 2 ? V.ocre : V.rouge, .22, .26 * (1 - i * .13), .02, .12 + i * .21, -.13 * (1 - i * .13), 0); }); flamme.position.y = 7.72; houle.add(flamme);
  /* ceux qui bougent */
  const cap = acteur(femme({ c: V.creme, t: V.rouge, cape: V.bleuF, cv: 'roux', bouche: 'crie', sourcils: -.4 }), { s: 1.12 }), bar = acteur(homme({ c: V.rouge, g: V.or, cv: 'blanc', cb: 'blanc', barbe: 'longue', cape: V.vertF, sourcils: -.5, tete: q => bonnet(q, V.bleu) }), { s: 1.12 }), mal = acteur(homme({ c: '#7fae8a', p: 0, peau: '#c3cf9a', cv: 'blond', barbe: null, yeux: 'plisses', bouche: 'moue' }), { s: 1.05 }), hal = [0, 1].map(i => acteur(homme({ c: [V.creme, V.bleuC][i], g: V.rouge, cv: ['brun', 'roux'][i], barbe: ['longue', 'bacchantes'][i], bouche: 'serre' }), { s: 1.08 }));
  cap.g.position.set(5.05, .62, 0); cap.g.rotation.y = PI / 2; bar.g.position.set(-5.0, .42, .15); bar.g.rotation.y = PI / 2; mal.g.position.set(4.1, PONT + .22, -.42); mal.g.rotation.y = PI - .15; hal[0].g.position.set(-.75, PONT + .02, -.72); hal[1].g.position.set(-1.3, PONT + .02, -.95); for (const h of hal) h.g.rotation.y = 1.9; for (const a of [cap, bar, mal, ...hal]) houle.add(a.g);
  houle.add(mobile(k => { k.boite('lisse', '#a8713f', 1.3, .08, .8, 4.95, .55, 0); k.boite('lisse', '#a8713f', 1.2, .08, .8, -5.05, .34, 0); }, { ombre: true }));
  const maj = t => { const r = sin(t * .75); houle.position.y = .045 * sin(t * .9); houle.rotation.set(.022 * r, 0, .014 * sin(t * .62 + 1)); toile.scale.x = 1 + .12 * sin(t * 1.15) + .05 * sin(t * 2.7); flamme.rotation.y = 2.3 + .35 * sin(t * 2.3) + .12 * sin(t * 5.1);
    const m = .5 + .5 * sin(t * 1.4); cap.place(pose('ferme', { md: [-.12, .33 + .05 * m, .26], mg: [.13, .02, .04], coude: [null, [1, 0, -.3]], vr: .12 * sin(t * .5), t: [.5 * sin(t * .45), -.08, 0] }));
    bar.place(pose('ferme', { md: [-.17, .12, .16 + .03 * r], mg: [.03, .14, .2 + .03 * r], ro: .04 * r, t: [.25 * sin(t * .4), 0, 0] })); const u = (t * .16) % 1, v = lisse(.35, .5, u) * (1 - lisse(.75, .9, u)); mal.place({ h: .34 - .03 * v, pen: .25 + .6 * v, md: [-.12, .02 + .1 * v, .2], mg: [.12, .02 + .1 * v, .2], t: [0, .3 + .2 * v, .1 * sin(t * 3)] });
    hal.forEach((h, i) => { const q = .5 + .5 * sin(t * 2.1 + i * .5); h.place({ h: .31, pen: -.18 - .22 * q, md: [-.05, .3 - .12 * q, .24 - .1 * q], mg: [.05, .22 - .12 * q, .22 - .08 * q], pd: [-.1, .045, .14], pg: [.1, .045, -.1], t: [0, -.2, 0], coude: [[-1, -.2, -.2], [1, -.2, -.2]] }); }); };
  maj(0); return { groupe: G, maj };
}
