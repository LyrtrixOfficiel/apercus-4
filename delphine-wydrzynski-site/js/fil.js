/* Espace ONE, version 10. Reprend la signature de son ancien site : le papier crème, le velours noir
 * et la fine ligne d'or qui ondule entre les deux.
 * À l'arrivée, la ligne d'or se trace avec de petits pics nerveux (le mode alerte) qui s'apaisent en deux secondes
 * en une onde douce ; le velours monte du bas puis ne bouge plus. Seule la ligne d'or respire, lentement (9 s), de quelques pixels.
 * Rien ne bouge quand la vague est hors de l'écran. ?calme=1 pose tout d'emblée. */
(function () {
  'use strict';
  var html = document.documentElement;
  var calme = html.classList.contains('calme');
  var NS = 'http://www.w3.org/2000/svg';
  var vagues = [];
  // après un changement de page, la ligne attend que le voile se lève
  var t0 = performance.now() + (html.classList.contains('arrive') ? 450 : 0);

  function lisse(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function sortie(t) { return 1 - Math.pow(1 - t, 3); }

  // Les formes : y en fraction de la hauteur de la vague (0 en haut, 1 en bas), u de 0 (gauche) à 1 (droite).
  var FORMES = {
    // accueil : le velours remonte vers la droite comme sur sa bannière, la ligne d'or le croise
    une: {
      bord: function (u, r) { return 0.60 - 0.30 * lisse(0.28, 1.04, u) + 0.05 * Math.sin(u * 4.1 + 0.6 + r * 0.9) + 0.012 * Math.sin(u * 9 + r * 2); },
      or: function (u, r) { return 0.545 - 0.05 * Math.sin(u * 3.0 + 0.3) + 0.14 * lisse(0.50, 1.0, u) - 0.03 * r * Math.sin(u * 5 + 1); }
    },
    // pages : plus bas, plus plat
    page: {
      bord: function (u, r) { return 0.58 - 0.30 * lisse(0.35, 1.05, u) + 0.06 * Math.sin(u * 3.6 + 0.4 + r * 0.8); },
      or: function (u, r) { return 0.46 - 0.05 * Math.sin(u * 2.8) + 0.15 * lisse(0.55, 1, u) - 0.035 * r * Math.sin(u * 4.5 + 1.3); }
    },
    // la ligne seule (appel final, séparations)
    fil: {
      bord: null,
      or: function (u, r) { return 0.5 + 0.22 * Math.sin(u * 4.2 - 0.6) * (0.6 + 0.4 * Math.sin(u * 1.7)) + 0.05 * r * Math.sin(u * 6 + 0.4); }
    }
  };

  // Les pics nerveux du départ : une somme de sinus serrés, irrégulière, comme un tracé sous tension
  function nerf(u) {
    return Math.sin(u * 71) * 0.55 + Math.sin(u * 133 + 1.7) * 0.3 + Math.sin(u * 211 + 0.4) * 0.15 + (Math.sin(u * 29 + 2) > 0.82 ? 0.9 : 0);
  }

  function creer(el) {
    var forme = FORMES[el.dataset.forme] || FORMES.page;
    var matiere = el.dataset.matiere || 'velours';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var id = 'v' + Math.random().toString(36).slice(2, 8);
    var defs = document.createElementNS(NS, 'defs');
    defs.innerHTML =
      '<pattern id="' + id + 'm" patternUnits="userSpaceOnUse" width="1600" height="766"><image href="images/' + matiere + '.webp" width="1600" height="766" preserveAspectRatio="none"/></pattern>' +
      '<linearGradient id="' + id + 'o" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#b8903f" stop-opacity=".35"/><stop offset=".25" stop-color="#c9a24f"/><stop offset=".6" stop-color="#e2c47f"/><stop offset="1" stop-color="#b8903f" stop-opacity=".55"/></linearGradient>' +
      '<linearGradient id="' + id + 'l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="' + (matiere === 'velours' ? '.10' : '0') + '"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/></linearGradient>';
    svg.appendChild(defs);
    var fond = null, lustre = null;
    if (forme.bord) {
      fond = document.createElementNS(NS, 'path');
      fond.setAttribute('fill', 'url(#' + id + 'm)');
      fond.setAttribute('class', 'vague-matiere');
      svg.appendChild(fond);
      lustre = document.createElementNS(NS, 'path');
      lustre.setAttribute('fill', 'url(#' + id + 'l)');
      svg.appendChild(lustre);
    }
    var or = document.createElementNS(NS, 'path');
    or.setAttribute('fill', 'none');
    or.setAttribute('stroke', 'url(#' + id + 'o)');
    or.setAttribute('stroke-width', el.dataset.epaisseur || '1.6');
    or.setAttribute('stroke-linecap', 'round');
    or.setAttribute('class', 'vague-or');
    svg.appendChild(or);
    el.appendChild(svg);
    var v = { el: el, svg: svg, fond: fond, lustre: lustre, or: or, forme: forme, W: 0, H: 0, visible: true, depart: el.hasAttribute('data-depart') && !calme, decale: +(el.dataset.decale || 0) };
    mesurer(v);
    if (v.depart) { or.setAttribute('pathLength', '1'); or.style.strokeDasharray = '1 1'; }
    return v;
  }

  function mesurer(v) {
    var r = v.el.getBoundingClientRect();
    v.W = Math.max(1, Math.round(r.width));
    v.H = Math.max(1, Math.round(r.height));
    v.svg.setAttribute('viewBox', '0 0 ' + v.W + ' ' + v.H);
    v.svg.setAttribute('width', v.W);
    v.svg.setAttribute('height', v.H);
  }

  function dessiner(v, maintenant) {
    var t = (maintenant - t0) / 1000 + v.decale;
    var W = v.W, H = v.H, N = Math.min(220, Math.max(90, Math.round(W / 9)));
    // la respiration : neuf secondes, quelques pixels
    var souffle = calme ? 0 : Math.sin(t * Math.PI * 2 / 9);
    // l'alerte du départ, qui s'éteint entre 0,6 s et 2,8 s
    var alerte = v.depart ? 1 - sortie(lisse(0.6, 2.8, t - v.decale)) : 0;
    var monte = v.depart ? sortie(lisse(0.05, 1.5, t - v.decale)) : 1;
    var dOr = '', dBord = '', dLustre = '';
    var f = v.forme;
    for (var i = 0; i <= N; i++) {
      var u = i / N, x = (u * W).toFixed(1);
      var yo = f.or(u, souffle) * H + alerte * nerf(u + 0.13) * Math.min(26, H * 0.07) * lisse(0, 0.08, u) * lisse(1, 0.92, u);
      dOr += (i ? 'L' : 'M') + x + ' ' + yo.toFixed(1);
      if (f.bord) {
        var yb = f.bord(u, 0) * H + (1 - monte) * H * 0.55;
        dBord += (i ? 'L' : 'M') + x + ' ' + yb.toFixed(1);
      }
    }
    v.or.setAttribute('d', dOr);
    if (v.depart) {
      var trace = sortie(lisse(0.35, 2.1, t - v.decale));
      v.or.style.strokeDashoffset = (1 - trace).toFixed(4);
      if (trace >= 1 && alerte <= 0.001) { v.depart = false; v.or.style.strokeDasharray = ''; v.or.style.strokeDashoffset = ''; v.or.removeAttribute('pathLength'); }
    }
    if (f.bord) {
      v.fond.setAttribute('d', dBord + 'L' + W + ' ' + (H + 2) + 'L0 ' + (H + 2) + 'Z');
      v.lustre.setAttribute('d', dBord + 'L' + W + ' ' + (H + 2) + 'L0 ' + (H + 2) + 'Z');
    }
  }

  var liste = Array.prototype.slice.call(document.querySelectorAll('[data-vague]'));
  if (!liste.length) return;
  vagues = liste.map(creer);
  var maintenant = performance.now();
  vagues.forEach(function (v) { dessiner(v, maintenant); });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vagues.forEach(function (v) { if (v.el === e.target) v.visible = e.isIntersecting; }); });
    }, { rootMargin: '60px 0px' });
    vagues.forEach(function (v) { io.observe(v.el); });
  }
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(function () { vagues.forEach(function (v) { mesurer(v); dessiner(v, performance.now()); }); });
    vagues.forEach(function (v) { ro.observe(v.el); });
  }
  if (calme) return;

  // une image sur deux suffit pour une respiration aussi lente ; à chaque image pendant le départ
  var impair = false;
  function boucle(m) {
    impair = !impair;
    for (var i = 0; i < vagues.length; i++) {
      var v = vagues[i];
      if (!v.visible || document.hidden) continue;
      if (v.depart || impair) dessiner(v, m);
    }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
})();
