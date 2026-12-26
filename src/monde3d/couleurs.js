// Les couleurs des thèmes sont pensées pour du papier clair ; dans la nuit violette du
// Monde 3D on garde leur teinte et on les éclaircit pour qu'elles se lisent.
export function eclaircir(hex, mini = 0.68) {
  const n = parseInt(hex.slice(1), 16); const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255);
  const max = Math.max(r, g, b); const min = Math.min(r, g, b); const l = (max + min) / 2; if (l >= mini) return hex;
  const k = (mini - l) / (1 - l); // vers le blanc, juste ce qu'il faut
  return `#${[r, g, b].map((v) => Math.round((v + (1 - v) * k) * 255).toString(16).padStart(2, '0')).join('')}`;
}
