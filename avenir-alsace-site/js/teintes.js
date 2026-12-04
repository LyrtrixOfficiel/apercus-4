// Les échantillons de granit de la page Monuments : chaque teinte est dessinée cristal par cristal dans un canevas.
(function () {
const TEINTES = {
  noir:  { nom: 'Noir',      fond: '#070708', grains: [['#0f0f11', .4, 1.3], ['#18181b', .2, 1.1], ['#2a2a2e', .05, .9], ['#4c4c50', .008, .7], ['#9a9a9a', .0012, .5]], poli: .06, marbre: .25 },
  gris:  { nom: 'Gris',      fond: '#7d7d80', grains: [['#2a2a2c', .16, 1.3], ['#56565a', .26, 1.3], ['#a8a8aa', .28, 1.2], ['#dcdcdc', .12, 1], ['#151515', .05, .8]], poli: .12 },
  bleu:  { nom: 'Bleu nuit', fond: '#121722', grains: [['#1f2838', .38, 1.5], ['#2f4566', .16, 1.3], ['#4f78b0', .06, 1.1], ['#8fb6e8', .02, .8], ['#0a0c10', .1, 1]], poli: .08, reflets: '#5f8fd8' },
  rose:  { nom: 'Rose',      fond: '#a9776c', grains: [['#c99b8f', .3, 1.4], ['#7c4a43', .16, 1.2], ['#e6cbc2', .14, 1.1], ['#2e2220', .07, .9], ['#f3e4dd', .04, .8]], poli: .12 },
  brun:  { nom: 'Brun',      fond: '#4c3a2e', grains: [['#6e5442', .3, 1.5], ['#2a2019', .2, 1.3], ['#9a7a60', .12, 1.1], ['#c9b29a', .04, .9]], poli: .1, veines: ['#7e6450', '#2b2119', '#a68a70'] },
  vert:  { nom: 'Vert',      fond: '#16211b', grains: [['#24372c', .38, 1.4], ['#3f6450', .14, 1.2], ['#6f9a80', .05, 1], ['#0b100d', .12, 1], ['#b4c8ba', .01, .7]], poli: .1 },
  gres:  { nom: 'Grès rose', fond: '#a5584a', grains: [['#b4685a', .3, .7], ['#93493e', .3, .7], ['#c47b6c', .14, .6], ['#7d3d34', .06, .6]], poli: .82, couches: true },
};

const cache = new Map();
function hasard(graine) { let s = graine >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }

function graniteCanvas(cle, taille = 1024) {
  const t = TEINTES[cle] || TEINTES.noir;
  const c = document.createElement('canvas'); c.width = c.height = taille;
  const x = c.getContext('2d');
  const r = hasard(cle.length * 7919 + taille);
  x.fillStyle = t.fond; x.fillRect(0, 0, taille, taille);
  // marbrures lentes (nuages), puis veines pour les granits veinés, puis couches pour le grès
  for (let i = 0; i < 26; i++) {
    const g = x.createRadialGradient(r() * taille, r() * taille, 0, r() * taille, r() * taille, taille * (.15 + r() * .35));
    g.addColorStop(0, `rgba(${r() < .5 ? '255,255,255' : '0,0,0'},${(.035 + r() * .04) * (t.marbre ?? 1)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, taille, taille);
  }
  if (t.veines) {
    x.save(); x.filter = `blur(${taille / 220}px)`;
    for (let i = 0; i < 18; i++) {
      x.strokeStyle = t.veines[i % t.veines.length]; x.globalAlpha = .25 + r() * .35; x.lineWidth = taille * (.01 + r() * .04);
      x.beginPath(); let y0 = r() * taille; x.moveTo(-20, y0);
      for (let k = 1; k <= 6; k++) x.bezierCurveTo(k * taille / 6 - taille / 9, y0 + (r() - .5) * taille * .25, k * taille / 6 - taille / 18, y0 + (r() - .5) * taille * .25, k * taille / 6, y0 += (r() - .5) * taille * .12);
      x.stroke();
    }
    x.restore(); x.globalAlpha = 1;
  }
  if (t.couches) {
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,220,200' : '90,30,20'},${.03 + r() * .05})`; x.fillRect(0, r() * taille, taille, taille * (.004 + r() * .02)); }
  }
  // cristaux : des polygones irréguliers, du plus nombreux au plus rare
  const base = taille / 1024;
  for (const [couleur, part, echelle] of t.grains) {
    const rayon = 2.2 * base * echelle;
    const n = Math.round(part * taille * taille / (Math.PI * rayon * rayon) * .55);
    x.fillStyle = couleur;
    for (let i = 0; i < n; i++) {
      const cx = r() * taille, cy = r() * taille, rr = rayon * (.45 + r() * 1.25), k = 5 + (r() * 3 | 0), a0 = r() * 6.28;
      x.beginPath();
      for (let j = 0; j < k; j++) { const a = a0 + j / k * 6.283, d = rr * (.55 + r() * .6); j ? x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * (.7 + r() * .5)) : x.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
      x.fill();
    }
  }
  if (t.reflets) { // éclats bleus du labrador
    x.fillStyle = t.reflets;
    for (let i = 0; i < taille * 1.2; i++) { x.globalAlpha = .3 + r() * .5; x.fillRect(r() * taille, r() * taille, 1 + r() * 3 * base, 1 + r() * 2 * base); }
    x.globalAlpha = 1;
  }
  // grain fin
  const id = x.getImageData(0, 0, taille, taille), d = id.data, fin = t.poli > .5 ? 18 : 9;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - .5) * fin; d[i] += n; d[i + 1] += n; d[i + 2] += n; }
  x.putImageData(id, 0, 0);
  return c;
}


document.querySelectorAll('canvas[data-teinte]').forEach((c) => {
  const src = graniteCanvas(c.dataset.teinte, 512);
  c.width = c.height = 512;
  c.getContext('2d').drawImage(src, 0, 0);
});
})();
