// Les échantillons de granit de la page Monuments : dessinés par le même moteur que la pierre en 3D.
import { graniteCanvas } from './pierre3d.js';
document.querySelectorAll('canvas[data-teinte]').forEach((c) => {
  const src = graniteCanvas(c.dataset.teinte, 512);
  c.width = c.height = 512;
  c.getContext('2d').drawImage(src, 0, 0);
});
