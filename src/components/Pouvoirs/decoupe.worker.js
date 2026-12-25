import { decoupe } from './decoupe';

// La page lit les fichiers et les envoie : ici, aucun réseau, seulement du calcul.
self.postMessage({ pret: true });
self.onmessage = async ({ data: { id, planche, pochoir, ...reste } }) => {
  try {
    const [p, m] = await Promise.all([createImageBitmap(planche), pochoir ? createImageBitmap(pochoir) : null]);
    const images = await decoupe(p, m, reste, (l, h) => new OffscreenCanvas(l, h));
    p.close(); m?.close();
    self.postMessage({ id, images }, images);
  } catch (e) { self.postMessage({ id, erreur: String(e) }); }
};
