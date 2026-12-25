// Découpe une planche en images séparées, et y teint l'écharpe s'il y a un pochoir.
// Tourne dans un fil à part (decoupe.worker.js) pour ne jamais figer l'animation,
// ou dans la page, avec des pauses, si le navigateur ne sait pas faire.
// Calcul par le processeur : la carte graphique reste toute à l'animation.
const LENT = { willReadFrequently: true };

export async function decoupe(planche, pochoir, { cotes, n, couleur }, toile, pause) {
  const l = Math.floor(planche.width / cotes), h = Math.floor(planche.height / cotes), sortie = [];
  const teinte = pochoir && toile(l, h);
  for (let k = 0; k < n; k++) {
    const sx = (k % cotes) * l, sy = Math.floor(k / cotes) * h, c = toile(l, h), y = c.getContext('2d', LENT);
    y.drawImage(planche, sx, sy, l, h, 0, 0, l, h);
    if (pochoir) {
      const x = teinte.getContext('2d', LENT);
      x.globalCompositeOperation = 'copy'; x.drawImage(pochoir, sx, sy, l, h, 0, 0, l, h);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = couleur; x.fillRect(0, 0, l, h);
      y.globalCompositeOperation = 'multiply'; y.drawImage(teinte, 0, 0);
      y.globalCompositeOperation = 'destination-in'; y.drawImage(planche, sx, sy, l, h, 0, 0, l, h); // le contour reste celui du héros
    }
    sortie.push(c.transferToImageBitmap ? c.transferToImageBitmap() : c);
    if (pause) await pause();
  }
  return sortie;
}
