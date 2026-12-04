// Esquisser un monument : dessin en SVG d'une stèle, de son socle et de sa tombale, dans la teinte et avec la gravure choisies.
// Sert à la page composer.html (tous les réglages) et à l'accueil (aperçu qui change de forme tout seul).
// L'esquisse est indicative : le plan et le devis se font ensuite avec la marbrerie.
(function () {
  const NS = 'http://www.w3.org/2000/svg';
  const IMG = { sombre: 'img/u/granit-etoile-p.jpg', clair: 'img/u/granit-clair-p.jpg' };

  const TEINTES = {
    noir:  { nom: 'Noir', img: 'sombre', m: [0.8, 0.8, 0.8], b: 0 },
    gris:  { nom: 'Gris', img: 'clair', m: [0.78, 0.78, 0.8], b: -0.04 },
    bleu:  { nom: 'Bleu nuit', img: 'sombre', m: [0.62, 0.78, 1.15], b: 0.03 },
    rose:  { nom: 'Rose', img: 'clair', m: [0.98, 0.72, 0.68], b: 0 },
    brun:  { nom: 'Brun', img: 'clair', m: [0.62, 0.47, 0.37], b: -0.03 },
    vert:  { nom: 'Vert', img: 'sombre', m: [0.55, 0.85, 0.66], b: 0.02 },
    gres:  { nom: 'Grès rose', img: 'clair', m: [0.86, 0.5, 0.42], b: 0.02 },
  };
  const FORMES = {
    cintree: 'Cintrée', droite: 'Droite', vague: 'Vague', goutte: 'Goutte', coeur: 'Cœur', livre: 'Livre ouvert', croix: 'Croix',
  };
  const DORURES = { or: 'Dorure à la feuille d’or', argent: 'Argentée', blanc: 'Peinte en blanc', creux: 'Gravure creuse, sans dorure' };
  const POLICES = { romain: 'Romaines', anglaise: 'Anglaises', baton: 'Bâton' };
  const ORNEMENTS = { aucun: 'Aucun', croix: 'Croix', coeur: 'Cœur', laurier: 'Branche de laurier', photo: 'Médaillon photo' };
  const TOMBALE = { rien: 'Rien', vase: 'Un vase', jardiniere: 'Une jardinière', plaque: 'Une plaque' };

  // contour de la stèle (x 260 à 540, y 140 à 480)
  function contour(f) {
    switch (f) {
      case 'droite': return 'M262 150 L538 150 L540 480 L260 480 Z';
      case 'vague': return 'M260 480 L260 170 C300 120 360 120 400 160 C440 200 500 200 540 150 L540 480 Z';
      case 'goutte': return 'M260 480 L260 300 C260 210 330 150 420 120 C480 100 540 120 540 120 L540 480 Z';
      case 'coeur': return 'M400 480 C330 430 255 360 255 250 C255 180 300 140 345 140 C375 140 395 160 400 178 C405 160 425 140 455 140 C500 140 545 180 545 250 C545 360 470 430 400 480 Z';
      case 'livre': return 'M260 480 L260 170 C320 150 370 160 400 185 C430 160 480 150 540 170 L540 480 C480 465 430 470 400 490 C370 470 320 465 260 480 Z';
      case 'croix': return 'M365 480 L365 290 L290 290 L290 230 L365 230 L365 120 L435 120 L435 230 L510 230 L510 290 L435 290 L435 480 Z';
      default: return 'M260 480 L260 220 C260 165 320 135 400 135 C480 135 540 165 540 220 L540 480 Z';
    }
  }
  // zone de texte selon la forme
  const ZONE = {
    croix: { y: 330, w: 62, nomT: 18 }, coeur: { y: 255, w: 230, nomT: 30 }, livre: { y: 250, w: 250, nomT: 30 },
    goutte: { y: 255, w: 250, nomT: 32 }, defaut: { y: 245, w: 250, nomT: 34 },
  };

  function el(n, a, p) { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  function defs(svg, id) {
    const d = el('defs', {}, svg);
    for (const [k, t] of Object.entries(TEINTES)) {
      const f = el('filter', { id: `${id}-f-${k}`, 'color-interpolation-filters': 'sRGB' }, d);
      const [r, g, b] = t.m;
      el('feColorMatrix', { type: 'matrix', values: `${r} 0 0 0 ${t.b} 0 ${g} 0 0 ${t.b} 0 0 ${b} 0 ${t.b} 0 0 0 1 0` }, f);
      const p = el('pattern', { id: `${id}-p-${k}`, patternUnits: 'userSpaceOnUse', width: 560, height: 560 }, d);
      el('image', { href: IMG[t.img], width: 560, height: 560, preserveAspectRatio: 'xMidYMid slice', filter: `url(#${id}-f-${k})` }, p);
    }
    const lg = (gid, stops, a) => { const g = el('linearGradient', Object.assign({ id: gid }, a || {}), d); stops.forEach(([o, c, op]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': op == null ? 1 : op }, g)); };
    lg(`${id}-poli`, [[0, '#fff', 0.26], [0.35, '#fff', 0.04], [0.6, '#fff', 0], [1, '#fff', 0.1]], { x1: 0, y1: 0, x2: 1, y2: 1 });
    lg(`${id}-or`, [[0, '#f3dca3'], [0.45, '#c9a35c'], [0.55, '#e8cc8b'], [1, '#9a763a']], { x1: 0, y1: 0, x2: 0, y2: 1 });
    lg(`${id}-argent`, [[0, '#ffffff'], [0.5, '#b9bcc1'], [1, '#8e9196']], { x1: 0, y1: 0, x2: 0, y2: 1 });
    lg(`${id}-ombre`, [[0, '#000', 0], [1, '#000', 0.5]], { x1: 0, y1: 0, x2: 0, y2: 1 });
    const rg = el('radialGradient', { id: `${id}-sol` }, d);
    el('stop', { offset: 0, 'stop-color': '#000', 'stop-opacity': 0.75 }, rg); el('stop', { offset: 1, 'stop-color': '#000', 'stop-opacity': 0 }, rg);
    const ph = el('radialGradient', { id: `${id}-photo`, cx: 0.45, cy: 0.35 }, d);
    el('stop', { offset: 0, 'stop-color': '#d9d2c4' }, ph); el('stop', { offset: 1, 'stop-color': '#7d766b' }, ph);
    const cp = el('clipPath', { id: `${id}-clip` }, d); el('path', { class: 'clip-stele' }, cp);
  }

  function texte(g, x, y, s, taille, police, dorure, id, extra) {
    const fam = police === 'anglaise' ? 'Pinyon Script, cursive' : police === 'baton' ? 'Manrope, sans-serif' : 'Cormorant Garamond, Georgia, serif';
    const poids = police === 'baton' ? 600 : 500;
    const ls = police === 'anglaise' ? 0 : police === 'baton' ? 0.16 : 0.08;
    const t = police === 'anglaise' || extra === 'brut' ? s : s.toUpperCase();
    const fill = dorure === 'or' ? `url(#${id}-or)` : dorure === 'argent' ? `url(#${id}-argent)` : dorure === 'blanc' ? '#efeae0' : 'rgba(0,0,0,.55)';
    const attrs = { x, y, 'text-anchor': 'middle', 'font-family': fam, 'font-weight': poids, 'font-size': police === 'anglaise' ? taille * 1.35 : taille, 'letter-spacing': (taille * ls).toFixed(1) };
    // liseré clair sous la lettre : l'effet du creux dans la pierre polie
    el('text', Object.assign({}, attrs, { y: y + 1.2, fill: 'rgba(255,255,255,.22)' }), g).textContent = t;
    el('text', Object.assign({}, attrs, { fill }), g).textContent = t;
  }

  function ornement(g, o, x, y, dorure, id) {
    const fill = dorure === 'or' ? `url(#${id}-or)` : dorure === 'argent' ? `url(#${id}-argent)` : dorure === 'blanc' ? '#efeae0' : 'rgba(0,0,0,.5)';
    if (o === 'croix') el('path', { d: `M${x - 4} ${y - 26} h8 v14 h12 v8 h-12 v30 h-8 v-30 h-12 v-8 h12 z`, fill }, g);
    if (o === 'coeur') el('path', { d: `M${x} ${y + 18} C${x - 14} ${y + 8} ${x - 24} ${y} ${x - 24} ${y - 10} C${x - 24} ${y - 20} ${x - 14} ${y - 24} ${x - 7} ${y - 22} C${x - 3} ${y - 21} ${x} ${y - 17} ${x} ${y - 14} C${x} ${y - 17} ${x + 3} ${y - 21} ${x + 7} ${y - 22} C${x + 14} ${y - 24} ${x + 24} ${y - 20} ${x + 24} ${y - 10} C${x + 24} ${y} ${x + 14} ${y + 8} ${x} ${y + 18} Z`, fill }, g);
    if (o === 'laurier') {
      [-1, 1].forEach((sens) => {
        el('path', { d: `M${x} ${y + 16} Q${x + sens * 30} ${y + 6} ${x + sens * 44} ${y - 20}`, stroke: fill, 'stroke-width': 1.6, fill: 'none' }, g);
        for (let i = 0; i < 6; i++) {
          const t = i / 6, px = x + sens * (6 + t * 38), py = y + 13 - t * 32 - t * t * 4;
          const a = sens * (-30 - t * 40);
          el('ellipse', { cx: px, cy: py, rx: 7, ry: 2.6, transform: `rotate(${a} ${px} ${py})`, fill }, g);
        }
      });
    }
    if (o === 'photo') {
      el('ellipse', { cx: x, cy: y, rx: 22, ry: 28, fill: `url(#${id}-or)` }, g);
      el('ellipse', { cx: x, cy: y, rx: 19, ry: 25, fill: `url(#${id}-photo)` }, g);
      el('path', { d: `M${x - 13} ${y + 22} C${x - 12} ${y + 8} ${x + 12} ${y + 8} ${x + 13} ${y + 22} Z M${x} ${y - 14} a8 9 0 1 0 0.1 0 Z`, fill: 'rgba(60,55,48,.55)' }, g);
    }
  }

  function dessiner(svg, s, id) {
    svg.querySelectorAll('g.monument').forEach((n) => n.remove());
    const t = TEINTES[s.teinte] || TEINTES.gris;
    const P = `url(#${id}-p-${s.teinte})`;
    const g = el('g', { class: 'monument' }, svg);
    el('ellipse', { cx: 400, cy: 712, rx: 330, ry: 34, fill: `url(#${id}-sol)` }, g);
    // socle
    el('rect', { x: 236, y: 478, width: 328, height: 64, fill: P }, g);
    el('rect', { x: 236, y: 478, width: 328, height: 64, fill: `url(#${id}-ombre)`, opacity: 0.55 }, g);
    el('rect', { x: 236, y: 478, width: 328, height: 4, fill: 'rgba(255,255,255,.14)' }, g);
    // stèle
    const c = contour(s.forme);
    svg.querySelector('.clip-stele').setAttribute('d', c);
    el('path', { d: c, fill: 'rgba(0,0,0,.45)', transform: 'translate(7 6)' }, g);
    el('path', { d: c, fill: P }, g);
    el('path', { d: c, fill: `url(#${id}-poli)` }, g);
    el('path', { d: c, fill: 'none', stroke: 'rgba(255,255,255,.18)', 'stroke-width': 1.2 }, g);
    // gravure
    const z = ZONE[s.forme] || ZONE.defaut;
    const gg = el('g', { 'clip-path': `url(#${id}-clip)` }, g);
    let y = z.y;
    if (s.ornement !== 'aucun' && s.forme !== 'croix') { ornement(gg, s.ornement, 400, y - (s.ornement === 'photo' ? 40 : 28), s.dorure, id); y += s.ornement === 'photo' ? 22 : 12; }
    const nom = (s.nom || '').trim();
    if (s.forme === 'croix') {
      if (nom) texte(gg, 400, 268, nom, 15, s.police, s.dorure, id);
    } else {
      if (nom) {
        let taille = z.nomT; const lim = z.w / Math.max(1, nom.length * (s.police === 'baton' ? 0.82 : 0.72));
        taille = Math.min(taille, lim);
        texte(gg, 400, y + 22, nom, taille, s.police, s.dorure, id); y += taille + 22;
      }
      const lignes = (s.lignes || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 5);
      lignes.forEach((l) => {
        const taille = Math.min(17, z.w / Math.max(1, l.length * 0.62));
        texte(gg, 400, y + 16, l, taille, s.police === 'anglaise' ? 'anglaise' : 'romain', s.dorure, id, 'brut'); y += taille + 10;
      });
    }
    // tombale en perspective
    el('path', { d: 'M196 542 L604 542 L676 688 L124 688 Z', fill: P }, g);
    el('path', { d: 'M196 542 L604 542 L676 688 L124 688 Z', fill: `url(#${id}-poli)`, opacity: 0.8 }, g);
    el('path', { d: 'M196 542 L604 542 L676 688 L124 688 Z', fill: 'none', stroke: 'rgba(255,255,255,.16)' }, g);
    el('path', { d: 'M124 688 L676 688 L676 708 L124 708 Z', fill: P }, g);
    el('path', { d: 'M124 688 L676 688 L676 708 L124 708 Z', fill: 'rgba(0,0,0,.42)' }, g);
    // sur la tombale
    if (s.tombale === 'vase') {
      el('path', { d: 'M520 640 L560 640 L556 598 C566 592 566 584 560 580 L520 580 C514 584 514 592 524 598 Z', fill: P }, g);
      el('path', { d: 'M520 640 L560 640 L556 598 C566 592 566 584 560 580 L520 580 C514 584 514 592 524 598 Z', fill: `url(#${id}-poli)` }, g);
      [[-8, -14, '#b8463e'], [6, -20, '#d9cdb8'], [14, -10, '#b8463e'], [-2, -24, '#e3a6a0']].forEach(([dx, dy, col]) => el('circle', { cx: 540 + dx, cy: 576 + dy, r: 8, fill: col, opacity: 0.9 }, g));
    }
    if (s.tombale === 'jardiniere') {
      el('path', { d: 'M300 600 L500 600 L492 640 L308 640 Z', fill: P }, g);
      el('path', { d: 'M300 600 L500 600 L492 640 L308 640 Z', fill: `url(#${id}-poli)` }, g);
      for (let i = 0; i < 9; i++) el('circle', { cx: 316 + i * 21, cy: 596 - (i % 2) * 5, r: 9, fill: i % 3 ? '#4f6b3e' : '#c9b46a', opacity: 0.9 }, g);
    }
    if (s.tombale === 'plaque') {
      el('path', { d: 'M350 600 L450 600 L456 650 L344 650 Z', fill: `url(#${id}-p-noir)` }, g);
      el('path', { d: 'M350 600 L450 600 L456 650 L344 650 Z', fill: `url(#${id}-poli)` }, g);
      el('text', { x: 400, y: 630, 'text-anchor': 'middle', 'font-family': 'Pinyon Script, cursive', 'font-size': 15, fill: `url(#${id}-or)` }, g).textContent = 'Toujours là';
    }
  }

  function resume(s) {
    return [
      `Forme de stèle : ${FORMES[s.forme]}`,
      `Teinte : ${TEINTES[s.teinte].nom}`,
      `Gravure : ${s.nom ? '« ' + s.nom + ' »' : 'à définir'}${s.lignes ? ' + ' + s.lignes.split('\n').filter(Boolean).length + ' ligne(s)' : ''}, lettres ${POLICES[s.police].toLowerCase()}, ${DORURES[s.dorure].toLowerCase()}`,
      `Ornement : ${ORNEMENTS[s.ornement]}`,
      `Sur la tombale : ${TOMBALE[s.tombale]}`,
    ].join('\n');
  }

  window.Monument = { dessiner, defs, resume, TEINTES, FORMES, DORURES, POLICES, ORNEMENTS, TOMBALE, IMG };

  // ---------- Page « Esquisser un monument » ----------
  const page = document.querySelector('.composeur');
  if (page) {
    const svg = page.querySelector('svg');
    defs(svg, 'c');
    const s = { forme: 'cintree', teinte: 'gris', nom: 'Famille Muller', lignes: 'Jean 1938 - 2024\nMarie 1941 - ', police: 'romain', dorure: 'or', ornement: 'croix', tombale: 'vase' };
    const majRecap = () => { page.querySelector('.recap').textContent = resume(s); };
    const tracer = () => { dessiner(svg, s, 'c'); majRecap(); };
    const groupe = (cle, liste, rendu) => {
      const box = page.querySelector(`[data-choix="${cle}"]`);
      for (const [k, v] of Object.entries(liste)) {
        const b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.setAttribute('aria-pressed', s[cle] === k);
        b.innerHTML = (rendu ? rendu(k, v) : '') + `<span>${v.nom || v}</span>`;
        b.addEventListener('click', () => { s[cle] = k; box.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); tracer(); });
        box.appendChild(b);
      }
    };
    groupe('forme', FORMES, (k) => `<svg viewBox="240 100 320 400" aria-hidden="true"><path d="${contour(k)}" fill="currentColor" opacity=".8"/></svg>`);
    groupe('teinte', TEINTES, (k, v) => `<i class="pastille" style="background-image:url(${IMG[v.img]});filter:url(#c-f-${k})"></i>`);
    groupe('police', POLICES); groupe('dorure', DORURES); groupe('ornement', ORNEMENTS); groupe('tombale', TOMBALE);
    const nom = page.querySelector('[name="nom"]'), lignes = page.querySelector('[name="lignes"]');
    nom.value = s.nom; lignes.value = s.lignes;
    nom.addEventListener('input', () => { s.nom = nom.value.slice(0, 40); tracer(); });
    lignes.addEventListener('input', () => { s.lignes = lignes.value; tracer(); });
    page.querySelector('.envoyer-esquisse').addEventListener('click', (e) => {
      e.preventDefault();
      location.href = 'contact.html?esquisse=' + encodeURIComponent(resume(s)) + '#ecrire';
    });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(tracer);
    tracer();
  }

  // ---------- Accueil : l'esquisse change de forme toute seule ----------
  const mini = document.querySelector('.mini-composeur');
  if (mini) {
    const svg = mini.querySelector('svg');
    defs(svg, 'm');
    const suite = [
      { forme: 'cintree', teinte: 'gris', nom: 'Famille Muller', lignes: '', police: 'romain', dorure: 'or', ornement: 'croix', tombale: 'vase' },
      { forme: 'vague', teinte: 'noir', nom: 'Klein', lignes: '', police: 'anglaise', dorure: 'or', ornement: 'laurier', tombale: 'jardiniere' },
      { forme: 'goutte', teinte: 'bleu', nom: 'Famille Weber', lignes: '', police: 'baton', dorure: 'argent', ornement: 'aucun', tombale: 'plaque' },
      { forme: 'coeur', teinte: 'rose', nom: 'Schmitt', lignes: '', police: 'anglaise', dorure: 'or', ornement: 'aucun', tombale: 'vase' },
      { forme: 'livre', teinte: 'gres', nom: 'Famille Meyer', lignes: '', police: 'romain', dorure: 'blanc', ornement: 'photo', tombale: 'rien' },
    ];
    let i = 0, minuteur;
    const points = mini.querySelector('.formes');
    suite.forEach((_, k) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Modèle ' + (k + 1)); b.onclick = () => aller(k, true); points.appendChild(b); });
    function aller(k, main) {
      i = (k + suite.length) % suite.length;
      svg.style.transition = 'opacity .45s, transform .6s cubic-bezier(.2,.7,.1,1)';
      svg.style.opacity = 0; svg.style.transform = 'translateY(10px) scale(.98)';
      setTimeout(() => { dessiner(svg, suite[i], 'm'); svg.style.opacity = 1; svg.style.transform = 'none'; }, 420);
      points.querySelectorAll('button').forEach((b, j) => b.setAttribute('aria-pressed', j === i));
      clearInterval(minuteur); minuteur = setInterval(() => aller(i + 1), main ? 6000 : 3600);
    }
    dessiner(svg, suite[0], 'm');
    points.querySelector('button').setAttribute('aria-pressed', 'true');
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => dessiner(svg, suite[i], 'm'));
    minuteur = setInterval(() => aller(i + 1), 3600);
  }
})();
