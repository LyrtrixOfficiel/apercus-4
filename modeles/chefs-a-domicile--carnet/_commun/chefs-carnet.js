/* Famille « chefs à domicile », DA « le carnet du chef » (02/12/2026). Un seul script pour toutes les maquettes : il écrit la page
   à partir de window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime. Script classique (pas de module) pour que
   la page s'ouvre aussi depuis le disque.
   L'idée : le site est le carnet de cuisine du chef. Papier crème, notes à la main, croquis d'assiettes à l'encre, vraies photos
   collées. Chaque page du site est une page du carnet qui se tourne ; au défilement, le croquis d'une assiette se dessine, puis la
   vraie photo apparaît dessous. Le visiteur compose son menu avec les produits du mois de sa date, et ce menu devient sa demande.
   Le réglage « mouvements réduits » du système n'est jamais lu : tout bouge toujours. ?calme=1 coupe le mouvement automatique,
   ?sansbonjour saute l'ouverture (?ouverture=x en fige une image), ?palette= ?polices= ?disp= forcent un rendu, ?mois=1..12 essaie un autre mois.
   Rien n'est inventé sur le professionnel : ce qu'on ignore est un emplacement « Ici, ... ». */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {};
  var Q = location.search, m;
  if ((m = /[?&]palette=([a-z]+)/.exec(Q))) H.setAttribute('data-palette', m[1]);
  if ((m = /[?&]polices=([a-z]+)/.exec(Q))) H.setAttribute('data-polices', m[1]);
  if ((m = /[?&]disp=([abc])/.exec(Q))) { H.classList.remove('disp-a', 'disp-b', 'disp-c'); H.classList.add('disp-' + m[1]); }
  var calme = H.classList.contains('calme');
  var DISP = H.classList.contains('disp-b') ? 'b' : H.classList.contains('disp-c') ? 'c' : 'a';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  var P = F.ph || {};
  var CH = '../_commun/photos/';
  var VOS = F.vos || [];

  /* ---------------- un hasard reproductible (le même trait d'encre à chaque visite) ---------------- */
  function graine(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function hasard(s) { var a = graine(s); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- les photos ---------------- */
  // k : une clé de photo Pexels (« assiette-03 ») ou une photo du prospect ({f, l, h})
  function srcs(k) {
    if (k && typeof k === 'object') return { g: k.f + '.webp', p: k.f + '-800.webp' };
    return { g: CH + k + '.webp', p: CH + k + '-800.webp' };
  }
  function img(k, alt, tailles, vite, cls) {
    if (!k) return '';
    var s = srcs(k);
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + s.g + '" srcset="' + s.p + ' 800w, ' + s.g + ' 1600w" sizes="' + (tailles || '(max-width: 820px) 92vw, 46vw') +
      '" alt="' + e(alt || '') + '" loading="' + (vite ? 'eager' : 'lazy') + '" decoding="async">';
  }
  function format(k) { // hauteur / largeur
    if (k && typeof k === 'object') return k.h / k.l;
    var a = { 'assiette-01': .667, 'assiette-02': .8, 'assiette-03': .699, 'assiette-04': 1.333, 'assiette-05': 1.328, 'assiette-06': .636, 'assiette-07': .666, 'assiette-08': .667, 'assiette-09': 1.333, 'assiette-10': .667, 'assiette-11': 1.5 }[k];
    if (a) return a;
    return /^(hiver-0[2346]|printemps-0|ete-0[2468]|automne-0[2-6]|garde-0[1278]|geste-0[4-9]|geste-10|table-0[578]|table-13)/.test(k) && !/printemps-0[1-35-8]/.test(k) ? 1.5 : .667;
  }
  // une photo collée dans le carnet : du ruban adhésif, une légère inclinaison, une légende à la main
  function collee(k, cls, legende, alt, tailles, vite) {
    var r = hasard((typeof k === 'object' ? k.f : k) + (cls || ''));
    var rot = ((r() - .5) * 3.2).toFixed(2);
    return '<figure class="collee ' + (cls || '') + '" style="--rot:' + rot + 'deg">' + img(k, alt || legende, tailles, vite) +
      '<i class="scotch s1" style="--sr:' + ((r() - .5) * 16).toFixed(1) + 'deg"></i><i class="scotch s2" style="--sr:' + ((r() - .5) * 16).toFixed(1) + 'deg"></i>' +
      (legende ? '<figcaption class="main">' + legende + '</figcaption>' : '') + '</figure>';
  }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }

  /* ---------------- les mots de la fiche ---------------- */
  var nom = F.nom || 'Votre nom', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Chef à domicile';
  var fem = F.sexe === 'F' || /^(cheffe|cuisini[eè]re|traiteuse)/i.test(metier);
  function chiffres(n) { return String(n || '').replace(/\D/g, ''); }
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }
  var aVille = !ville ? '' : (/^Les /.test(ville) ? 'aux ' + ville.slice(4) : /^Le /.test(ville) ? 'au ' + ville.slice(3) : 'à ' + ville);
  var leChef = fem ? 'la cheffe' : 'le chef';
  var cuisine = F.cuisine ? 'cuisine ' + F.cuisine : '';
  var SPE = (F.specialites && F.specialites.length) ? F.specialites : ['diner', 'fete'];
  var communes = F.communes || [];
  var dansDep = F.dans || '';

  /* ---------------- le marché, mois par mois (vrai pour la France) ---------------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function deMois(i) { return (/^[aeiouyéèh]/i.test(MOIS[i]) ? 'd’' : 'de ') + MOIS[i]; }
  // l : légumes, f : fruits, m : la mer, v : viandes et volailles, d : le garde-manger des desserts
  var MARCHE = [
    { l: 'poireau, céleri-rave, panais, topinambour, chou de Bruxelles, endive, salsifis, truffe noire', f: 'clémentine, orange, citron, kiwi, poire, pomme, pamplemousse', m: 'Saint-Jacques, huîtres, sole, merlan, bar', v: 'canard, pintade, chevreuil', d: 'chocolat, châtaigne, noisette', mot: 'La saison des plats qui mijotent et des agrumes qui réveillent.' },
    { l: 'poireau, endive, céleri-rave, panais, topinambour, chou frisé, radis noir, salsifis', f: 'orange sanguine, citron, kiwi, pomme, poire, pamplemousse', m: 'Saint-Jacques, huîtres, sole, turbot, cabillaud', v: 'canard, pintade, veau', d: 'chocolat, noisette, miel', mot: 'Encore l’hiver dans l’assiette, et les oranges sanguines.' },
    { l: 'poireau, épinard, radis, chou-fleur, endive, blette, ail des ours, carotte', f: 'kiwi, pomme, poire, citron, orange, pamplemousse', m: 'Saint-Jacques, huîtres, maquereau, lieu jaune, sole', v: 'agneau, veau, volaille fermière', d: 'chocolat, vanille, amande', mot: 'Les premiers verts : épinards, radis, ail des ours.' },
    { l: 'asperge, radis, épinard, artichaut, oignon nouveau, ail des ours, laitue, blette', f: 'rhubarbe, pomme, kiwi, citron', m: 'maquereau, lieu jaune, Saint-Jacques, bar, araignée de mer', v: 'agneau, veau, volaille fermière', d: 'vanille, amande, miel', mot: 'Les asperges arrivent, la rhubarbe aussi.' },
    { l: 'asperge, petits pois, fèves, radis, artichaut, carotte nouvelle, oignon nouveau, laitue', f: 'fraise, rhubarbe, cerise', m: 'maquereau, araignée de mer, lieu jaune, bar, langoustine', v: 'agneau, veau, canette', d: 'vanille, amande, miel', mot: 'Petits pois, fèves, premières fraises : tout est tendre.' },
    { l: 'courgette, petits pois, fèves, haricot vert, concombre, artichaut, pomme de terre nouvelle, fenouil', f: 'fraise, cerise, abricot, framboise, groseille', m: 'sardine, maquereau, langoustine, bar, dorade', v: 'agneau, volaille fermière, veau', d: 'vanille, amande, miel', mot: 'Les tables passent dehors, les fruits rouges aussi.' },
    { l: 'tomate, courgette, aubergine, poivron, haricot vert, concombre, fenouil, basilic', f: 'abricot, pêche, nectarine, melon, framboise, myrtille, cassis', m: 'sardine, thon, dorade, rouget, langoustine', v: 'volaille fermière, agneau, canette', d: 'vanille, amande, verveine', mot: 'Le plein été : tomates, pêches, et le basilic partout.' },
    { l: 'tomate, aubergine, poivron, courgette, haricot vert, maïs, fenouil, concombre', f: 'pêche, melon, figue, mirabelle, prune, mûre, myrtille', m: 'thon, sardine, rouget, dorade, maquereau', v: 'volaille fermière, agneau, canard', d: 'vanille, amande, miel', mot: 'Les figues et les mirabelles, au bout de l’été.' },
    { l: 'tomate, aubergine, poivron, courge, cèpes, fenouil, brocoli, haricot vert', f: 'figue, raisin, quetsche, mirabelle, poire, pomme, mûre', m: 'moules, dorade, bar, sardine, maquereau', v: 'canard, volaille fermière, perdreau', d: 'noisette, miel, vanille', mot: 'L’été dure encore, et les cèpes arrivent.' },
    { l: 'courge, potiron, châtaigne, cèpes, girolles, céleri-rave, chou, poireau, betterave, panais', f: 'pomme, poire, raisin, coing, figue, noix', m: 'Saint-Jacques, huîtres, moules, bar, merlu', v: 'canard, chevreuil, pintade', d: 'chocolat, noix, miel', mot: 'Champignons, courges, et le retour des Saint-Jacques.' },
    { l: 'courge, panais, topinambour, céleri-rave, chou, poireau, endive, champignons, châtaigne', f: 'pomme, poire, coing, clémentine, kiwi, noix', m: 'Saint-Jacques, huîtres, moules, sole, bar', v: 'canard, chevreuil, pintade', d: 'chocolat, châtaigne, noisette', mot: 'Le marché d’avant les fêtes : courges, gibier, coquillages.' },
    { l: 'courge, panais, topinambour, céleri-rave, chou de Bruxelles, endive, poireau, salsifis, truffe noire', f: 'clémentine, orange, poire, pomme, kiwi, marron', m: 'Saint-Jacques, huîtres, sole, bar, turbot', v: 'chapon, canard, chevreuil, pintade', d: 'chocolat, marron, noisette', mot: 'Le mois des grandes tablées : huîtres, Saint-Jacques, chapon, chocolat.' }
  ].map(function (x) { var o = {}; for (var k in x) o[k] = k === 'mot' ? x[k] : x[k].split(', '); return o; });
  var PHOTOS_MOIS = [
    ['hiver-02', 'hiver-04', 'hiver-06', 'hiver-05', 'hiver-07', 'hiver-08'],
    ['hiver-08', 'hiver-06', 'hiver-04', 'hiver-02', 'hiver-05', 'hiver-07'],
    ['printemps-02', 'hiver-08', 'hiver-06', 'garde-07', 'hiver-01', 'garde-08'],
    ['printemps-01', 'printemps-02', 'printemps-06', 'printemps-07', 'garde-07', 'hiver-06'],
    ['printemps-01', 'printemps-03', 'printemps-04', 'printemps-05', 'printemps-07', 'printemps-08'],
    ['printemps-05', 'printemps-03', 'ete-03', 'ete-07', 'ete-06', 'printemps-04'],
    ['ete-01', 'ete-04', 'ete-05', 'ete-02', 'ete-06', 'ete-07'],
    ['ete-01', 'ete-04', 'ete-05', 'ete-08', 'ete-07', 'automne-02'],
    ['automne-02', 'automne-05', 'ete-01', 'ete-08', 'automne-03', 'automne-01'],
    ['automne-01', 'automne-05', 'hiver-03', 'automne-03', 'automne-04', 'automne-06'],
    ['hiver-03', 'automne-04', 'automne-06', 'hiver-05', 'hiver-06', 'hiver-07'],
    ['hiver-06', 'hiver-07', 'hiver-04', 'hiver-02', 'hiver-05', 'hiver-03']
  ];
  var LEG = {
    'hiver-01': 'poireaux, carottes, chou-fleur', 'hiver-02': 'courges, chou rouge, poireaux', 'hiver-03': 'des courges de toutes les couleurs', 'hiver-04': 'clémentines, avec leurs feuilles',
    'hiver-05': 'céleri-rave', 'hiver-06': 'Saint-Jacques et poissons du jour', 'hiver-07': 'huîtres sur la glace', 'hiver-08': 'poireaux, avec leur terre',
    'printemps-01': 'asperges vertes', 'printemps-02': 'radis en botte', 'printemps-03': 'petits pois', 'printemps-04': 'on écosse les petits pois', 'printemps-05': 'fraises', 'printemps-06': 'rhubarbe',
    'printemps-07': 'artichauts', 'printemps-08': 'fraises du panier',
    'ete-01': 'tomates anciennes', 'ete-02': 'tomates, poivron, oignon rouge', 'ete-03': 'courgettes en fleurs', 'ete-04': 'pêches', 'ete-05': 'basilic', 'ete-06': 'abricots', 'ete-07': 'framboises', 'ete-08': 'aubergines',
    'automne-01': 'girolles', 'automne-02': 'figues', 'automne-03': 'pommes', 'automne-04': 'châtaignes', 'automne-05': 'cèpes', 'automne-06': 'coings',
    'garde-01': 'le beurre', 'garde-02': 'le sucre glace', 'garde-03': 'les œufs', 'garde-04': 'des jaunes, pour la crème', 'garde-05': 'le bar, sur la glace', 'garde-06': 'le persil', 'garde-07': 'les herbes du jour', 'garde-08': 'citrons et mimosa'
  };
  var auj = new Date();
  var MOIS_JOUR = auj.getMonth();
  if ((m = /[?&]mois=(\d{1,2})/.exec(Q))) MOIS_JOUR = borne(+m[1] - 1, 0, 11);
  function un(lst, i) { return lst[i % lst.length]; }

  /* ---------------- les croquis : un trait d'encre tremblé, comme au stylo ---------------- */
  function chemin(pts, ferme) { // Catmull-Rom vers des courbes de Bézier
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' +
        (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d;
  }
  // un cercle tracé à main levée : il ne se referme pas tout à fait, il dépasse un peu
  function rond(cx, cy, rx, ry, r, rot) {
    var n = 26, a0 = r() * 6.28, f1 = r() * 6, f2 = r() * 6, sweep = 6.28 + .18 + r() * .25, pts = [], c = Math.cos(rot || 0), s = Math.sin(rot || 0);
    for (var i = 0; i <= n; i++) {
      var t = i / n, a = a0 + t * sweep, k = 1 + .022 * Math.sin(2 * a + f1) + .014 * Math.sin(3 * a + f2) + (t - .5) * .035;
      var x = Math.cos(a) * rx * k, y = Math.sin(a) * ry * k;
      pts.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return chemin(pts);
  }
  function trait(x1, y1, x2, y2, r, courbe) {
    var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy) || 1;
    var b = (courbe == null ? (r() - .5) * .3 : courbe) * l;
    return chemin([[x1, y1], [mx - dy / l * b + (r() - .5) * 6, my + dx / l * b + (r() - .5) * 6], [x2, y2]]);
  }
  function p(d, cls, delai) { return '<path class="' + (cls || 'en') + '" pathLength="1" d="' + d + '" style="--d:' + delai.toFixed(2) + 's"/>'; }
  // ce qu'on voit dans l'assiette, croqué : une forme ronde, une forme longue, une sauce, des herbes, quelques grains
  function croquer(type, x, y, t, r, d0) {
    var s = '';
    if (type === 'o') {
      s += p(rond(x, y, t, t * (.8 + r() * .25), r, r() * 3), 'en', d0);
      for (var i = 0; i < 3; i++) { var hx = x - t * .45 + i * t * .38; s += p(trait(hx, y + t * .35, hx + t * .3, y - t * .3, r, 0), 'en fin', d0 + .25 + i * .07); }
    } else if (type === 'l') {
      s += p(rond(x, y, t * 1.5, t * .5, r, -.4 + r() * .8), 'en', d0);
      s += p(trait(x - t, y + t * .1, x + t, y - t * .1, r, .1), 'en fin', d0 + .3);
    } else if (type === 's') {
      s += p(chemin([[x - t * 1.4, y + t * .3], [x - t * .5, y - t * .4], [x + t * .4, y - t * .2], [x + t * 1.3, y + t * .4]]), 'en epais', d0);
      s += p(chemin([[x - t * 1.1, y + t * .6], [x, y + t * .1], [x + t, y + t * .55]]), 'en fin', d0 + .3);
    } else if (type === 'h') {
      for (var j = 0; j < 4; j++) {
        var a = r() * 6.28, lx = x + Math.cos(a) * t * .7, ly = y + Math.sin(a) * t * .7;
        s += p(chemin([[lx - t * .35, ly + t * .2], [lx, ly - t * .25], [lx + t * .35, ly + t * .15], [lx, ly + t * .3], [lx - t * .35, ly + t * .2]]), 'en fin', d0 + j * .08);
      }
    } else {
      for (var k = 0; k < 4; k++) { var a2 = r() * 6.28, d = t * (.4 + r() * 1.2); s += p(rond(x + Math.cos(a2) * d, y + Math.sin(a2) * d, t * .35, t * .3, r, 0), 'en fin', d0 + k * .07); }
    }
    return s;
  }
  function fleche(x1, y1, x2, y2, r, d0) {
    var dx = x2 - x1, dy = y2 - y1, l = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / l, uy = dy / l;
    var ex = x2 - ux * 16, ey = y2 - uy * 16;
    var s = p(trait(x1, y1, ex, ey, r, (r() > .5 ? 1 : -1) * (.12 + r() * .1)), 'en', d0);
    var a = Math.atan2(ey - (y1 + y2) / 2, ex - (x1 + x2) / 2), L = 26;
    // la pointe suit la direction d'arrivée de la courbe
    var t1 = Math.atan2(uy, ux);
    s += p('M' + (ex - Math.cos(t1 - .5) * L).toFixed(1) + ' ' + (ey - Math.sin(t1 - .5) * L).toFixed(1) + 'L' + ex.toFixed(1) + ' ' + ey.toFixed(1) + 'L' +
      (ex - Math.cos(t1 + .5) * L).toFixed(1) + ' ' + (ey - Math.sin(t1 + .5) * L).toFixed(1), 'en', d0 + .45);
    return s;
  }
  /* Le cadrage de chaque assiette, relevé à l'œil photo par photo : c = [centre x (part de la largeur), centre y (part de la hauteur),
     rayon du rond découpé (part de la largeur), rayon du creux de l'assiette (même unité, 0 s'il n'y en a pas)].
     el = ce qu'on montre : [x, y (par rapport au centre, en rayons), taille, la note, la forme]. */
  var PLATS = {
    'assiette-01': { c: [.513, .523, .32, .256], el: [[-.05, -.1, .4, 'une grande raviole', 'l'], [.02, -.24, .1, 'parmesan râpé', 'p'], [0, .38, .22, 'crème aux noisettes', 's']] },
    'assiette-02': { c: [.5, .469, .354, .212], el: [[-.03, -.03, .38, 'des pâtes farcies', 'o'], [.14, -.14, .14, 'herbes fraîches', 'h'], [.24, .27, .13, 'un jus réduit', 's']] },
    'assiette-03': { c: [.504, .49, .3, .21], el: [[-.3, -.12, .14, 'canard rosé', 'l'], [.24, -.26, .12, 'brocoli', 'o'], [.2, 0, .14, 'purée verte', 's']] },
    'assiette-04': { c: [.5, .525, .444, .25], el: [[-.09, .01, .3, 'trois crèmes', 'o'], [.28, .3, .14, 'caramel', 's'], [.6, -.45, .07, 'les fleurs de l’assiette', 'p']] },
    'assiette-05': { c: [.467, .471, .434, .28], el: [[-.14, -.18, .2, 'un trait de chocolat', 's'], [.16, .19, .2, 'deux beignets', 'o'], [.3, -.22, .06, 'un dé de fruit', 'p']] },
    'assiette-06': { c: [.51, .485, .27, 0], el: [[-.1, -.14, .18, 'fraises', 'p'], [.26, -.15, .08, 'menthe', 'h'], [-.32, .27, .3, 'meringue', 'o']] },
    'assiette-07': { c: [.5, .503, .298, .19], el: [[-.33, -.45, .12, 'tomates', 'o'], [-.03, -.15, .2, 'oignon rouge', 'h'], [.27, .37, .1, 'concombre', 'o']] },
    'assiette-08': { c: [.502, .494, .267, .183], el: [[.05, -.1, .24, 'roquette', 'h'], [-.27, .33, .06, 'pignons grillés', 'p'], [-.16, -.14, .08, 'figue', 'o']] },
    'assiette-09': { c: [.503, .596, .44, 0], el: [[.14, -.26, .15, 'tomates anciennes', 'o'], [.02, .3, .12, 'concombre', 'o'], [-.28, -.05, .22, 'jus de tomate', 's'], [.08, -.45, .07, 'basilic', 'h']] },
    'assiette-10': { c: [.467, .512, .245, .163], el: [[.33, .38, .12, 'agrumes', 'o'], [-.22, -.22, .18, 'jeunes pousses', 'h'], [-.02, .15, .1, 'crème légère', 's']] },
    'assiette-11': { c: [.5, .5, .48, .318], el: [[0, -.03, .3, 'meringue dorée', 'o'], [.42, .42, .1, 'un fond de crème', 's']] }
  };
  /* Les gestes, annotés : el = [x, y (part de la photo), la note]. */
  var NOTES = {
    'geste-01': [[.58, .6, 'un couteau bien affûté'], [.4, .72, 'la ciboulette, ciselée au dernier moment'], [.8, .87, 'ma planche, mes couteaux']],
    'geste-04': [[.32, .53, 'à la pince, sans trembler'], [.64, .54, 'le légume posé à plat'], [.55, .65, 'la sauce d’abord']],
    'geste-09': [[.35, .34, 'la sauce, au dernier moment'], [.66, .6, 'herbes et fleurs comestibles']],
    'geste-10': [[.55, .48, 'une pincée d’herbes'], [.55, .66, 'le velouté, bien chaud']],
    'geste-06': [[.36, .4, 'la pince'], [.45, .62, 'le poisson, côté peau'], [.2, .74, 'la poêle, bien chaude']]
  };
  var BANDE = window.matchMedia('(max-width: 760px)');
  /* Une scène de croquis : une assiette (« rond ») ou une photo (« rect »), ses notes à côté (ordinateur) ou dessus et dessous (téléphone). */
  function scene(k, rondOuRect, mode) {
    var bande = mode === 'bande' || BANDE.matches, r = hasard(k + (bande ? 'b' : 'c')), W, Hh, box, pts = [], s1 = '', s2 = '', notes = '', ph;
    var a = format(k), dessin = !!PLATS[k] && rondOuRect === 'rond';
    if (dessin) {
      var pl = PLATS[k], R, cx0, cy0;
      if (bande) { W = 1000; Hh = 1300; cx0 = 500; cy0 = 650; R = 370; } else { W = 1500; Hh = 900; cx0 = 750; cy0 = 450; R = 385; }
      box = { x: cx0 - R, y: cy0 - R, w: 2 * R, h: 2 * R };
      // la photo : son rond découpé tombe exactement sur le rond dessiné
      var iw = 100 / (2 * pl.c[2]), ih = iw * a;
      ph = '<div class="cq-photo" style="left:' + (box.x / W * 100).toFixed(2) + '%;top:' + (box.y / Hh * 100).toFixed(2) + '%;width:' + (box.w / W * 100).toFixed(2) + '%;height:' + (box.h / Hh * 100).toFixed(2) + '%">' +
        '<img src="' + CH + k + '-800.webp" srcset="' + CH + k + '-800.webp 800w, ' + CH + k + '.webp 1600w" sizes="(max-width: 760px) 90vw, 40vw" alt="" loading="lazy" decoding="async" style="width:' + iw.toFixed(2) + '%;height:' + ih.toFixed(2) +
        '%;left:' + (50 - pl.c[0] * iw).toFixed(2) + '%;top:' + (50 - pl.c[1] * ih).toFixed(2) + '%"></div>';
      s1 += p(rond(cx0, cy0, R + 4, R + 4, r, 0), 'en epais', 0) + p(rond(cx0, cy0, R + 16, R + 12, r, .3), 'en fin', .35);
      if (pl.c[3]) s1 += p(rond(cx0, cy0, R * pl.c[3] / pl.c[2], R * pl.c[3] / pl.c[2], r, 0), 'en', .55);
      pl.el.forEach(function (x, i) {
        var px = cx0 + x[0] * R, py = cy0 + x[1] * R;
        s1 += croquer(x[4], px, py, Math.max(22, x[2] * R), r, .9 + i * .25);
        pts.push({ x: px, y: py, t: x[3] });
      });
    } else {
      var nt = NOTES[k] || [];
      if (bande) { W = 1000; box = { x: 30, y: nt.length ? 190 : 20, w: 940, h: 940 * a }; Hh = box.y + box.h + (nt.length ? 190 : 20); }
      else { W = 1500; var bw = a > 1 ? 700 : 960; box = { x: (W - bw) / 2, y: 30, w: bw, h: bw * a }; Hh = box.h + 60; }
      ph = '<div class="cq-photo rect" style="left:' + (box.x / W * 100).toFixed(2) + '%;top:' + (box.y / Hh * 100).toFixed(2) + '%;width:' + (box.w / W * 100).toFixed(2) + '%;height:' + (box.h / Hh * 100).toFixed(2) + '%">' +
        img(k, '', '(max-width: 760px) 92vw, 36vw') + '<i class="scotch s1"></i><i class="scotch s2"></i></div>';
      nt.forEach(function (x) { pts.push({ x: box.x + x[0] * box.w, y: box.y + x[1] * box.h, t: x[2] }); });
    }
    // placer les notes : à gauche ou à droite (ordinateur), dessus ou dessous (téléphone), sans qu'elles se chevauchent
    var cx = W / 2, cy = box.y + box.h / 2, cote = { g: [], d: [] };
    pts.forEach(function (q) { (bande ? (q.y < cy ? cote.g : cote.d) : (q.x < cx ? cote.g : cote.d)).push(q); });
    var max = bande ? 2 : 3;
    while (cote.g.length > max) { cote.d.push(cote.g.pop()); }
    while (cote.d.length > max) { cote.g.push(cote.d.pop()); }
    var delai = dessin ? 1.7 : .3;
    ['g', 'd'].forEach(function (c) {
      var L = cote[c];
      if (bande) {
        L.sort(function (u, v) { return u.x - v.x; });
        L.forEach(function (q, i) {
          var lx = L.length === 1 ? borne(q.x, 260, 740) : (i ? 745 : 255), ly = c === 'g' ? 62 : Hh - 62, ay = c === 'g' ? 136 : Hh - 136;
          q.lx = lx; q.ly = ly; q.ax = lx; q.ay = ay;
        });
      } else {
        L.sort(function (u, v) { return u.y - v.y; });
        var y0 = [];
        L.forEach(function (q, i) { var y = borne(q.y, 70, Hh - 70); if (i && y - y0[i - 1] < 170) y = y0[i - 1] + 170; y0.push(y); });
        var trop = y0.length ? y0[y0.length - 1] - (Hh - 60) : 0;
        if (trop > 0) y0 = y0.map(function (y) { return y - trop; });
        L.forEach(function (q, i) { q.ly = y0[i]; q.lx = c === 'g' ? box.x - 50 : box.x + box.w + 50; q.ax = c === 'g' ? box.x - 36 : box.x + box.w + 36; q.ay = y0[i]; if (dessin) { q.lx = c === 'g' ? 318 : 1182; q.ax = c === 'g' ? 338 : 1162; } });
      }
      L.forEach(function (q) {
        s2 += fleche(q.ax, q.ay, q.x, q.y, r, delai);
        var st = bande ? 'left:' + (q.lx / W * 100).toFixed(2) + '%;top:' + (q.ly / Hh * 100).toFixed(2) + '%' :
          (c === 'g' ? 'right:' + (100 - q.lx / W * 100).toFixed(2) + '%' : 'left:' + (q.lx / W * 100).toFixed(2) + '%') + ';top:' + (q.ly / Hh * 100).toFixed(2) + '%';
        notes += '<span class="cq-note main ' + (bande ? 'b' : c) + '" style="' + st + ';--d:' + (delai + .5).toFixed(2) + 's">' + ecrire(q.t) + '</span>';
        delai += .35;
      });
    });
    return '<div class="cq-scene' + (dessin ? ' rond' : ' rect') + (bande ? ' b' : '') + '" style="aspect-ratio:' + W + '/' + Math.round(Hh) + '">' +
      (s1 ? '<svg class="cq-fond" viewBox="0 0 ' + W + ' ' + Math.round(Hh) + '" aria-hidden="true">' + s1 + '</svg>' : '') + ph +
      '<svg class="cq-dessus" viewBox="0 0 ' + W + ' ' + Math.round(Hh) + '" aria-hidden="true">' + s2 + '</svg>' + notes + '</div>';
  }
  function croquis(k, cls, titre, sous, mode) {
    return '<figure class="croquis ' + (cls || '') + '" data-k="' + k + '" data-forme="rond" data-mode="' + (mode || '') + '">' + (titre ? '<p class="cq-titre main">' + titre + '</p>' : '') + scene(k, 'rond', mode) +
      '<figcaption class="vh">' + e(sous || titre || 'Une assiette, au croquis puis en photo') + '</figcaption></figure>';
  }
  function annotee(k, cls, legende) {
    return '<figure class="croquis note-photo ' + (cls || '') + '" data-k="' + k + '" data-forme="rect">' + scene(k, 'rect') + (legende ? '<figcaption class="main leg">' + legende + '</figcaption>' : '') + '</figure>';
  }
  // l'écriture à la main : lettre après lettre (les mots ne se coupent jamais)
  function ecrire(t) {
    var i = 0;
    return String(t).split(' ').map(function (mot) {
      return '<span class="mot">' + mot.split('').map(function (c) { return '<i style="--i:' + (i++) + '">' + e(c) + '</i>'; }).join('') + '</span>';
    }).join(' ');
  }
  // un mot souligné ou entouré à l'encre, dans un titre
  function souligne(t, forme) {
    var r = hasard(t), d = forme === 'rond' ? rond(100, 30, 96, 26, r, 0) : chemin([[2, 18 + r() * 4], [60, 12 + r() * 6], [130, 16 + r() * 4], [198, 10 + r() * 6]]);
    return '<span class="trace ' + (forme || '') + '">' + t + '<svg viewBox="0 0 200 ' + (forme === 'rond' ? 60 : 26) + '" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="' + d + '"/></svg></span>';
  }

  /* ---------------- les morceaux de page ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var PAGES = [
    { id: 'carnet', t: 'Le carnet', n: 1 },
    { id: 'marche', t: 'Le marché', n: 2 },
    { id: 'cuisine', t: 'En cuisine', n: 3 },
    { id: 'tables', t: 'Les tables', n: 4 },
    { id: 'menu', t: 'Votre menu', n: 5 }
  ];
  var telLien = tel ? 'href="tel:' + telUrl(tel) + '"' : 'href="#menu"';
  function boutons(cls) {
    return '<div class="boutons ' + (cls || '') + '"><a class="bt plein" href="#menu" data-page="menu">Composer mon menu</a>' +
      (tel ? '<a class="bt" ' + telLien + '>Appeler, ' + e(telFr(tel)) + '</a>' : mail ? '<a class="bt" href="mailto:' + e(mail) + '">Écrire</a>' : '') + '</div>';
  }
  function tourner(i) {
    var s = PAGES[i];
    if (!s) return '';
    return '<a class="tourner" href="#' + s.id + '" data-page="' + s.id + '"><span class="main">Tourner la page</span><b>' + s.t + '</b><svg viewBox="0 0 60 30" aria-hidden="true"><path pathLength="1" d="M2 18C18 10 34 22 54 13M42 4l13 9-12 10"/></svg></a>';
  }
  function marge(t, cls) { return '<p class="marge main ' + (cls || '') + '" aria-hidden="true"><span>' + t + '</span><svg viewBox="0 0 80 50"><path pathLength="1" d="M4 6C24 8 48 18 60 40M48 34l12 7 2-14"/></svg></p>'; }
  function numero(n) { return '<p class="folio main" aria-hidden="true">' + n + '</p>'; }

  /* ---------- 1. Le carnet (accueil) ---------- */
  var MOTS = F.description ? '« ' + e(F.description) + ' »' : 'Je fais le marché, je cuisine chez vous, je sers à table. Et je repars en laissant la cuisine propre.';
  var titreMetier = e(metier) + (aVille ? ' <span class="nw">' + e(aVille) + '</span>' : '');
  function heros() {
    var photoVos = VOS[0];
    var tete = '<p class="kicker main">' + (prenom ? 'Le carnet de cuisine de ' + e(prenom) : 'Carnet de cuisine') + '</p>' +
      '<h1 class="h-metier">' + titreMetier + '</h1>' +
      '<p class="h-nom">' + e(nom) + '</p>' +
      '<p class="h-mots main">' + MOTS + '</p>' + (cuisine ? '<p class="h-cuisine">' + souligne(e(cuisine.charAt(0).toUpperCase() + cuisine.slice(1))) + ', au fil des saisons.</p>' : '') + boutons();
    var plat = croquis(P.heros, 'h-plat', 'Ce soir, ' + (/assiette-(0[789]|10)$/.test(P.heros) ? 'l’entrée' : 'le plat'));
    var Mj = MARCHE[MOIS_JOUR], auMarche = '<a class="h-marche" href="#marche" data-page="marche"><span class="main">Au marché ' + deMois(MOIS_JOUR).replace(/^de /, 'en ').replace(/^d’/, 'en ') + ' :</span> ' +
      [Mj.m[0], Mj.l[0], Mj.f[0], Mj.v[0]].map(e).join(', ') + '<i aria-hidden="true">→</i></a>';
    var jour = '<p class="h-jour main" aria-hidden="true">' + (auj.getDate() === 1 ? '1er' : auj.getDate()) + ' ' + MOIS[auj.getMonth()] + '</p>';
    if (DISP === 'b') {
      return '<section class="heros h-b">' +
        '<div class="hb-g">' + tete + auMarche + '</div>' + jour +
        '<div class="hb-d">' + collee(photoVos || P.large, 'hb-photo', photoVos ? '' : 'une table, un soir', 'Une table dressée', '(max-width: 760px) 92vw, 50vw', true) + plat + '</div>' + numero(1) + '</section>';
    }
    if (DISP === 'c') {
      return '<section class="heros h-c">' +
        '<div class="hc-tete"><p class="kicker main">' + (prenom ? 'Le carnet de cuisine de ' + e(prenom) : 'Carnet de cuisine') + '</p><h1 class="h-metier">' + titreMetier + '</h1><p class="h-nom">' + e(nom) + '</p></div>' +
        '<div class="hc-ligne"><div class="hc-col">' + collee(VOS[0] || P.produit, 'hc-p1', VOS[0] ? '' : LEG[P.produit], '', '(max-width: 760px) 60vw, 24vw', true) +
        '<p class="h-mots main">' + MOTS + '</p>' + (cuisine ? '<p class="h-cuisine">' + souligne(e(cuisine.charAt(0).toUpperCase() + cuisine.slice(1))) + ', au fil des saisons.</p>' : '') + '</div>' + plat +
        '<div class="hc-col">' + collee(VOS[1] || P.notes[0], 'hc-p2', VOS[1] ? '' : 'en cuisine, chez vous', '', '(max-width: 760px) 60vw, 24vw', true) + boutons() + '</div></div>' + jour + numero(1) + '</section>';
    }
    return '<section class="heros h-a"><div class="ha-g">' + tete + auMarche + '</div><div class="ha-pli" aria-hidden="true"></div><div class="ha-d">' + jour + plat +
      (photoVos ? collee(photoVos, 'ha-vos', '', '', '(max-width: 760px) 50vw, 18vw', true) : '') + '</div>' + numero(1) + '</section>';
  }
  function recette() {
    var etapes = [
      ['quelques jours avant', 'On parle du menu, au téléphone ou par message. Je propose, vous choisissez, on ajuste.'],
      ['le matin', 'Le marché, les producteurs, le poissonnier : je choisis les produits pour vous.'],
      ['vers 17 h', 'J’arrive avec les courses, mes couteaux et mes casseroles. Votre cuisine devient la mienne pour la soirée.'],
      ['20 h', 'À table. Je dresse chaque assiette et je la sers, service après service.'],
      ['à la fin', 'La cuisine est propre et rangée. Vous, vous êtes encore à table.']
    ];
    return '<section class="recette rv">' + marge('sortir le beurre une heure avant', 'm-rc') + '<div class="rc-feuille">' +
      '<div class="rc-g"><p class="kicker main">Recette maison</p><h2>Une soirée ' + souligne('sans vaisselle') + '</h2>' +
      '<p class="rc-pour">Pour 2 à 14 convives. Préparation : moi. Vaisselle : pas vous.</p>' +
      '<h3 class="main">Ingrédients</h3><ul class="ingr">' +
      ['une date', 'vos invités', 'votre table, telle qu’elle est', 'une cuisine avec des feux et un four', 'vos envies, vos allergies'].map(function (x, i) { return '<li style="--i:' + i + '"><svg viewBox="0 0 30 30" aria-hidden="true"><path pathLength="1" d="M4 16l7 7L27 5"/></svg>' + x + '</li>'; }).join('') + '</ul>' +
      collee(P.recette, 'rc-photo', 'une table de fête, à la maison', '', '(max-width: 760px) 80vw, 24vw') + '</div>' +
      '<div class="rc-d"><h3 class="main">Préparation</h3><ol class="prepa">' + etapes.map(function (x, i) { return '<li style="--i:' + i + '"><span class="heure main">' + x[0] + '</span><p>' + x[1] + '</p></li>'; }).join('') +
      '</ol><p class="rc-ps main">Les heures sont un exemple : on cale tout ensemble.</p></div></div></section>';
  }
  function trio() {
    var noms = ['L’entrée', 'Le plat', 'Le dessert'];
    return '<section class="trio rv">' + marge('le croquis d’abord, toujours', 'm-tr') + '<div class="tr-tete"><p class="kicker main">Avant d’arriver chez vous</p><h2>Chaque assiette commence ' + souligne('au crayon') + '.</h2>' +
      '<p class="chapo">Un croquis, quelques notes dans la marge, puis l’assiette, la vraie, chez vous. Descendez : elles se dessinent.</p></div>' +
      '<div class="tr-ligne">' + P.trio.map(function (k, i) { return croquis(k, 'tr-' + i, noms[i], '', 'bande'); }).join('') + '</div>' +
      '<p class="mention main">Photos d’illustration, à remplacer par vos assiettes.</p></section>';
  }
  function chef() {
    var qui = fem ? 'La cheffe' : 'Le chef';
    return '<section class="chef rv"><div class="cf-portrait">' +
      (VOS[2] ? collee(VOS[2], 'cf-vos', '', 'Photo de ' + nom, '(max-width: 760px) 80vw, 26vw') :
        '<figure class="collee cf-vide" style="--rot:-1.6deg"><span class="main">Ici, votre portrait.<br>En cuisine, de dos, les mains : comme vous voulez.</span><i class="scotch s1"></i><i class="scotch s2"></i></figure>') +
      '</div><div class="cf-texte"><p class="kicker main">' + qui + '</p><h2>' + (prenom ? e(prenom) + ', aux fourneaux' : 'Aux fourneaux, ' + (fem ? 'une cheffe' : 'un chef') + ' qui aime recevoir') + '</h2>' +
      (F.description ? '<blockquote class="main grand">« ' + e(F.description) + ' »</blockquote>' : '<p class="cf-p">' + ici('Ici, votre présentation : d’où vous venez, ce que vous aimez cuisiner, ce qui vous fait plaisir quand vous recevez.') + '</p>') +
      '<p class="cf-p">Un chef à domicile, c’est un restaurant qui vient chez vous, en plus simple : on choisit le menu ensemble, je fais les courses, je cuisine dans votre cuisine, je sers à table, et je laisse tout propre.</p>' +
      (communes.length ? '<p class="cf-zone"><span class="main">Je me déplace à ' + e(ville) + ' et autour :</span> ' + communes.map(e).join(', ') + (dansDep ? ', ' + e(dansDep) : '') + '.</p>' :
        '<p class="cf-zone"><span class="main">Je me déplace :</span> ' + e(aVille) + (dansDep ? ', ' + e(dansDep) : '') + ' et autour. ' + ici('Ici, les communes où vous allez') + '</p>') +
      (F.creation ? '<p class="cf-depuis main">Aux fourneaux depuis ' + e(F.creation) + '.</p>' : '') + boutons('petit') + '</div></section>';
  }
  function album() {
    var liste = VOS.length ? VOS.slice(0) : P.album, vos = !!VOS.length;
    var leg = { 'table-05': 'on se sert, on partage', 'table-06': 'un verre qui passe', 'garde-04': 'des jaunes, pour la crème', 'garde-05': 'le bar, sur la glace', 'geste-08': 'la touche finale',
      'table-07': 'une table qui attend', 'garde-03': 'les œufs du matin', 'geste-02': 'l’ail, finement', 'table-12': 'le vin, à table' };
    return '<section class="album rv' + (liste.length > 8 ? ' beaucoup' : '') + '"><div class="al-tete"><p class="kicker main">Collées dans le carnet</p><h2>' + (vos ? 'Vos photos, ' + souligne('en vrai') + '.' : 'Des soirées, ' + souligne('en photos') + '.') + '</h2>' +
      (vos ? '' : '<p class="mention main">Photos d’illustration : ici, les photos de vos tables.</p>') + '</div><div class="al-mur">' +
      liste.map(function (k, i) { return collee(k, 'al-' + (i % 6), vos ? '' : leg[k] || '', vos ? 'Photo de ' + nom : '', '(max-width: 760px) 46vw, 22vw'); }).join('') + '</div></section>';
  }
  function pageCarnet() { return heros() + recette() + trio() + chef() + album() + tourner(1); }

  /* ---------- 2. Le marché ---------- */
  function listeMarche(i) {
    var M = MARCHE[i];
    var cols = [['Légumes', M.l], ['Fruits', M.f], ['De la mer', M.m], ['Viandes, volailles', M.v]];
    return '<div class="lm-cols">' + cols.map(function (c) {
      return '<div class="lm-col"><h4>' + c[0] + '</h4><ul>' + c[1].map(function (x, j) { return '<li style="--i:' + j + '"><svg viewBox="0 0 30 30" aria-hidden="true"><path pathLength="1" d="M4 16l7 7L27 5"/></svg><span class="main">' + e(x) + '</span></li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }
  function desserts(i) { var M = MARCHE[i]; return M.f.slice(0, 3).concat(M.d.filter(function (x) { return M.f.slice(0, 3).indexOf(x) < 0; })).join(', '); }
  function photosMois(i) {
    return PHOTOS_MOIS[i].slice(0, 5).map(function (k, j) { return collee(k, 'pm-' + j, LEG[k], '', '(max-width: 760px) 46vw, 20vw'); }).join('');
  }
  function pageMarche() {
    var i = MOIS_JOUR;
    return '<section class="m-tete rv">' + marge('ce qui est beau ce jour-là', 'm-mt') + '<div class="mt-g"><p class="kicker main">Ce mois-ci</p><h1 class="h-page">Le meilleur ' + deMois(i) + '</h1>' +
      '<p class="mt-mot main grand">' + MARCHE[i].mot + '</p><p class="chapo">Un chef à domicile cuisine ce que la saison donne. Le menu se décide avec ce qu’il y a au marché, chez les producteurs et au retour des bateaux : c’est meilleur, et c’est plus juste.</p></div>' +
      '<div class="mt-photos" id="m-photos">' + photosMois(i) + '</div></section>' +
      '<section class="almanach rv"><div class="am-tete"><h2>La liste ' + souligne('du marché') + '</h2><p class="chapo">Feuilletez l’année : chaque mois, ce qu’on trouve en France à ce moment-là.</p></div>' +
      '<div class="am-onglets" role="tablist" aria-label="Les mois de l’année">' + MOIS.map(function (x, j) { return '<button type="button" role="tab" class="am-o' + (j === i ? ' on' : '') + '" aria-selected="' + (j === i) + '" data-mois="' + j + '">' + MOIS_C[j] + '</button>'; }).join('') + '</div>' +
      '<div class="am-feuille" id="am-feuille" role="tabpanel"><p class="am-mois main" id="am-mois">' + MOIS[i].charAt(0).toUpperCase() + MOIS[i].slice(1) + (i === MOIS_JOUR ? ', <span style="white-space:nowrap">ce mois-ci</span>' : '') + '</p>' +
      '<div id="am-liste">' + listeMarche(i) + '</div><p class="am-d"><span class="main">Pour le dessert :</span> <span id="am-desserts">' + desserts(i) + '</span></p>' +
      '<a class="bt plein" href="#menu" data-page="menu">Composer un menu avec ce marché</a></div></section>' +
      '<section class="producteurs rv"><div class="pr-photo">' + collee('garde-05', 'pr-1', 'le bar, sur la glace', '', '(max-width: 760px) 80vw, 30vw') + collee('garde-07', 'pr-2', 'les herbes du jour', '', '(max-width: 760px) 60vw, 20vw') + '</div>' +
      '<div class="pr-texte"><p class="kicker main">D’où viennent les produits</p><h2>Les courses, c’est ' + souligne('moi') + '.</h2>' +
      '<p>Le matin de votre dîner, je passe au marché et chez ceux qui produisent : le maraîcher, le poissonnier, le boucher, le fromager. Ce qui est beau ce jour-là entre dans le menu.</p>' +
      '<p>' + ici('Ici, vos producteurs et vos commerçants : leurs noms, leurs villages, ce que vous aimez chez eux.') + '</p></div></section>' + tourner(2);
  }

  /* ---------- 3. En cuisine ---------- */
  function pageCuisine() {
    var n = P.notes;
    var textes = {
      'geste-01': ['Les herbes, au dernier moment', 'Ciselées juste avant de servir, elles gardent leur parfum. C’est le genre de détail qui se fait mieux chez vous qu’au restaurant : l’assiette part de la cuisine et arrive à table en dix secondes.'],
      'geste-04': ['Le dressage, assiette par assiette', 'Chaque assiette est dressée au moment où elle part : une sauce, le légume, la touche finale. Personne ne mange une assiette qui a attendu.'],
      'geste-09': ['La sauce, à la minute', 'Montée, réduite, versée au dernier moment : c’est ce qui fait la différence entre un plat livré et un plat cuisiné sur place.'],
      'geste-10': ['Le velouté, bien chaud', 'Il part de la casserole à l’assiette, une pincée d’herbes dessus. Dans votre cuisine, on sert chaud ce qui doit l’être.'],
      'geste-06': ['La cuisson, sur vos feux', 'Le poisson saisi côté peau, la viande qui repose : tout cuit chez vous, au moment de servir, sur vos feux et dans votre four.']
    };
    return '<section class="c-tete rv"><div class="ct-g"><p class="kicker main">Le soir venu</p><h1 class="h-page">Chez vous, ' + souligne('mon atelier', 'rond') + ' pour un soir</h1>' +
      '<p class="chapo">Pas besoin d’une cuisine de restaurant : des feux, un four et un plan de travail suffisent. J’apporte le reste. Voici ce qui se passe derrière la porte pendant que vous êtes à table.</p></div>' +
      '<div class="ct-d">' + collee(VOS[3] || P.cuisine, 'ct-photo', VOS[3] ? '' : 'sur vos feux', '', '(max-width: 760px) 92vw, 40vw', true) + '</div></section>' +
      n.map(function (k, i) {
        var t = textes[k] || ['', ''];
        return '<section class="geste rv g-' + (i % 2 ? 'd' : 'g') + '"><div class="gs-photo">' + annotee(k) + '</div><div class="gs-texte"><p class="folio-g main">p. ' + (i + 1) + '</p><h2>' + t[0] + '</h2><p>' + t[1] + '</p></div></section>';
      }).join('') +
      '<section class="apporte rv"><div class="ap-col"><h2 class="main">Ce que j’apporte</h2><ul class="coche">' +
      ['les produits, choisis le matin', 'mes couteaux, mes casseroles, mes ustensiles', 'les sauces et les fonds préparés à l’avance', 'le tablier, et l’envie'].map(function (x, i) { return '<li style="--i:' + i + '"><svg viewBox="0 0 30 30" aria-hidden="true"><path pathLength="1" d="M4 16l7 7L27 5"/></svg>' + x + '</li>'; }).join('') +
      '</ul></div><div class="ap-col"><h2 class="main">Ce que vous prêtez</h2><ul class="coche">' +
      ['votre cuisine : des feux, un four, un évier', 'votre table et votre vaisselle (ou on en loue)', 'un coin de frigo', 'vos invités, de bonne humeur'].map(function (x, i) { return '<li style="--i:' + (i + 4) + '"><svg viewBox="0 0 30 30" aria-hidden="true"><path pathLength="1" d="M4 16l7 7L27 5"/></svg>' + x + '</li>'; }).join('') +
      '</ul></div>' + collee(P.gestes[0], 'ap-photo', 'la mise en place', '', '(max-width: 760px) 70vw, 22vw') + '</section>' +
      '<section class="questions rv"><div class="qs-tete"><p class="kicker main">Dans la marge</p><h2>Les questions ' + souligne('qu’on me pose') + '</h2>' +
      collee(P.gestes[1], 'qs-photo', '', '', '(max-width: 760px) 70vw, 22vw') + '</div><div class="qs-liste">' +
      [['Faut-il une grande cuisine ?', 'Non. Des feux, un four, un plan de travail et un évier suffisent. J’apporte mes ustensiles, et j’organise tout dans la place qu’il y a.'],
        ['Qui fait les courses ?', 'Le plus souvent, c’est moi : je choisis les produits au marché et chez les producteurs, le jour même quand c’est possible. Elles sont comptées dans le prix, ou à part : ' + ici('ici, votre façon de faire') + '.'],
        ['Et la vaisselle ?', 'Je laisse la cuisine propre et rangée. Pour la table, on prend la vôtre ; s’il en manque, on en loue, on en parle avant.'],
        ['Combien de temps à l’avance réserver ?', 'Pour un samedi de décembre, plusieurs semaines. Le reste de l’année, quelques jours suffisent souvent. Le plus simple : demander la date.'],
        ['Allergies, régimes, enfants ?', 'Dites-le dès votre demande : le menu se construit autour, pour toute la table ou pour une seule assiette.'],
        ['Combien ça coûte ?', 'Un prix par convive, selon le menu et le nombre de convives : ' + ici('ici, vos tarifs') + '. Le devis arrive en réponse à votre demande, sans engagement.']]
        .map(function (q, i) { return '<details class="q"' + (i ? '' : ' open') + '><summary><span class="main">' + q[0] + '</span></summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>' + tourner(3);
  }

  /* ---------- 4. Les tables ---------- */
  var OCC = {
    diner: ['Le dîner entre amis', 'Vous recevez, je cuisine. De deux à quatorze convives, chez vous, sans quitter la table.'],
    fete: ['La fête de famille', 'Un anniversaire, des retrouvailles, un baptême : la grande tablée, et personne de coincé en cuisine.'],
    cours: ['Le cours de cuisine', 'Dans votre cuisine, à deux ou entre amis : on cuisine ensemble, chacun repart avec les gestes, puis on mange ce qu’on a fait.'],
    brunch: ['Le brunch', 'Le dimanche qui traîne : du salé, du sucré, des œufs comme vous les aimez, et le café qui ne refroidit pas.'],
    vegetarien: ['La table végétale', 'Un menu entier sans viande ni poisson, avec ce que le marché a de plus beau. Pour une assiette ou pour toute la table.'],
    semaine: ['La semaine de vacances', 'Une maison louée, la famille au complet : je cuisine pour vous, un ou plusieurs repas par jour, et les vacances sont pour tout le monde.']
  };
  function menuExemple(s, i) {
    var M = MARCHE[i], L = M.l, Fr = M.f, Me = M.m, V = M.v, D = M.d;
    var lignes;
    if (s === 'cours') lignes = [['On apprend', 'la découpe ' + (/^[aeiouyéh]/i.test(L[1]) ? 'de l’' : 'du ') + L[1]], ['On cuit', Me[0] + ', ' + L[0]], ['On finit par', D[0] + ', ' + Fr[0]]];
    else if (s === 'brunch') lignes = [['Salé', 'œufs brouillés, ' + L[2] + ', pain grillé'], ['Encore', Me[1] + ', herbes, citron'], ['Sucré', Fr[1] + ', ' + D[1] + ', brioche']];
    else if (s === 'vegetarien') lignes = [['Entrée', L[0] + ', ' + L[3]], ['Plat', L[1] + ', ' + L[2] + ', ' + (L[4] || L[0])], ['Dessert', Fr[0] + ', ' + D[0]]];
    else if (s === 'semaine') lignes = [['Lundi', Me[0] + ', ' + L[0]], ['Mercredi', V[0] + ', ' + L[1]], ['Samedi', 'la grande tablée : ' + Me[1] + ', ' + V[1] + ', ' + D[0]]];
    else if (s === 'fete') lignes = [['Entrée', Me[1] + ', ' + L[2]], ['Plat', V[1] + ', ' + L[3]], ['Dessert', Fr[1] + ', ' + D[1]]];
    else lignes = [['Entrée', Me[0] + ', ' + L[1]], ['Plat', V[0] + ', ' + L[0]], ['Dessert', D[0] + ', ' + Fr[0]]];
    return '<div class="exemple"><p class="ex-k">Exemple de menu ' + deMois(i) + '</p>' + lignes.map(function (x) { return '<p class="ex-l"><b>' + x[0] + '</b><span class="main">' + e(x[1]) + '</span></p>'; }).join('') +
      '<p class="ex-tampon">Exemple : vos menus ici</p></div>';
  }
  function pageTables() {
    var i = MOIS_JOUR;
    return '<section class="t-tete rv"><p class="kicker main">À chacun sa soirée</p><h1 class="h-page">Pour quelle ' + souligne('occasion ?') + '</h1><p class="chapo">' +
      (SPE.length > 1 ? 'Une page par occasion. Les menus sont des exemples de saison, pour donner l’idée : le vôtre se compose avec vous.' : 'Les menus sont des exemples de saison : le vôtre se compose avec vous.') + '</p></section>' +
      SPE.map(function (s, j) {
        var o = OCC[s] || ['', ''], k = VOS[4 + j] || P.spe[s];
        return '<section class="occasion rv o-' + (j % 2 ? 'd' : 'g') + '"><div class="oc-photo">' + collee(k, 'oc-p', VOS[4 + j] ? '' : '', o[0], '(max-width: 760px) 92vw, 42vw') + '</div>' +
          '<div class="oc-texte"><p class="folio-g main">' + MOIS[i] + '</p><h2>' + o[0] + '</h2><p>' + o[1] + '</p>' + menuExemple(s, i) +
          '<a class="bt" href="#menu" data-page="menu" data-occ="' + s + '">Composer ce menu</a></div></section>';
      }).join('') +
      '<section class="note rv"><div class="nt-ticket"><p class="nt-k main">La note</p><h2>Le prix, ' + souligne('sans surprise') + '</h2>' +
      '<p class="nt-l"><span>Prix par convive</span><b>' + ici('ici, vos tarifs') + '</b></p>' +
      '<p class="nt-l"><span>Les courses</span><b>' + ici('comprises, ou à part') + '</b></p>' +
      '<p class="nt-l"><span>Le service à table et le rangement</span><b>' + ici('ici, ce qui est compris') + '</b></p>' +
      '<p class="nt-l"><span>Le déplacement</span><b>' + ici('ici, vos conditions') + '</b></p>' +
      '<p class="nt-ps">Chaque demande reçoit un devis, sans engagement. Rien ne se paie sur ce site.</p></div>' +
      '<div class="nt-convives"><p class="kicker main">Ce qu’ils en disent</p><h2>Les mots de vos convives</h2><div class="nt-page">' + ici('Ici, les mots de vos convives, recopiés dans le carnet : avec leur accord, leur prénom et la date du dîner.') + '</div></div></section>' + tourner(4);
  }

  /* ---------- 5. Votre menu (la demande) ---------- */
  function pageMenu() {
    return '<section class="compose rv" id="composer">' + marge('on ajuste tout ensemble, au téléphone', 'm-cp') + '<div class="cp-tete"><p class="kicker main">À vous de choisir</p><h1 class="h-page">Composez ' + souligne('votre soirée') + '</h1>' +
      '<p class="chapo">Choisissez une date et ce qui vous fait envie (ou laissez carte blanche), puis envoyez la demande par SMS ou par mail.</p></div>' +
      '<div class="cp-double"><div class="cp-g">' +
      '<div class="cp-champ"><p class="cp-l main">Quand ?</p><div class="cp-dates" id="cp-dates"></div><label class="cp-date"><span>Une autre date</span><input type="date" id="cp-date"></label></div>' +
      '<div class="cp-champ"><p class="cp-l main">Combien ?</p><div class="cp-conv"><button type="button" class="pm" id="cp-moins" aria-label="Un convive de moins">−</button><output id="cp-n" aria-live="polite">6</output><span>convives</span><button type="button" class="pm" id="cp-plus" aria-label="Un convive de plus">+</button></div></div>' +
      '<div class="cp-champ" id="cp-marche"></div>' +
      '<div class="cp-champ"><p class="cp-l main">Pour quelle occasion ?</p><div class="jetons" id="cp-occ"></div></div>' +
      '<div class="cp-champ"><p class="cp-l main">À savoir</p><div class="jetons" id="cp-envies"></div><label class="cp-txt"><span>Autre chose (allergie, enfant, une envie précise)</span><input type="text" id="cp-autre" maxlength="140" autocomplete="off"></label></div>' +
      '<div class="cp-champ"><p class="cp-l main">Où ?</p><label class="cp-txt"><span>Votre commune</span><input type="text" id="cp-ou" list="cp-communes" maxlength="60" autocomplete="off" placeholder="' + e(ville) + '"></label>' +
      '<datalist id="cp-communes">' + [ville].concat(communes).map(function (c) { return '<option value="' + e(c) + '">'; }).join('') + '</datalist></div>' +
      '</div><div class="cp-d"><div class="carte" id="carte"><p class="ca-k">' + e(nom) + '</p><p class="ca-t main" id="ca-t">Menu</p><p class="ca-s" id="ca-s"></p>' +
      '<div class="ca-l"><p class="ca-c">Entrée</p><p class="ca-x main" id="ca-entree"></p></div><div class="ca-l"><p class="ca-c">Plat</p><p class="ca-x main" id="ca-plat"></p></div><div class="ca-l"><p class="ca-c">Dessert</p><p class="ca-x main" id="ca-dessert"></p></div>' +
      '<p class="ca-pied main" id="ca-pied"></p><p class="ca-prix">Prix par convive : ' + ici('ici, vos tarifs') + '. Le devis arrive en réponse, sans engagement.</p></div></div>' +
      '<div class="envoi"><p class="cp-l main">Votre message</p><textarea id="cp-msg" rows="9" aria-label="Le message qui partira"></textarea><div class="boutons">' +
      (mobile ? '<a class="bt plein" id="cp-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (mobile ? '' : ' plein') + '" id="cp-mail" href="#">Envoyer par mail</a>' : '') +
      '<button type="button" class="bt" id="cp-copier">Copier le message</button></div><p class="cp-ps">Le message part depuis votre téléphone ou votre messagerie, rien n’est envoyé par ce site.' +
      (!mobile && !mail ? ' ' + (fixe ? 'Appelez le ' + e(telFr(fixe)) + ' ou copiez le message.' : ici('Ici, votre téléphone ou votre adresse mail')) : '') + '</p></div></div></section>' +
      '<section class="contact rv"><div class="co-g"><p class="kicker main">Sinon, tout simplement</p><h2>' + (tel ? souligne('Appelez') + ' ou écrivez' : 'Écrivez-moi') + '</h2>' +
      (tel ? '<a class="co-tel" ' + telLien + '>' + e(telFr(tel)) + '</a>' : '') + (mail ? '<a class="co-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') +
      (!tel && !mail ? '<p>' + ici('Ici, votre téléphone et votre adresse mail') + '</p>' : '') +
      '<p class="co-zone">' + e(metier) + ' ' + e(aVille) + (dansDep ? ', ' + e(dansDep) : '') + '.</p>' +
      (F.instagram ? '<p class="co-res">Instagram : ' + e(F.instagram) + '</p>' : '') + (F.facebook ? '<p class="co-res">Facebook : ' + e(F.facebook) + '</p>' : '') + '</div>' +
      '<div class="co-d">' + croquis(P.trio[2], 'co-plat', 'Et pour finir') + '</div></section>';
  }

  /* ---------------- la page entière ---------------- */
  var navLiens = PAGES.map(function (s) { return '<a href="#' + s.id + '" data-page="' + s.id + '" class="onglet"><span class="o-n main">' + s.n + '</span>' + s.t + '</a>'; }).join('');
  var tete = '<header class="tete"><div class="tete-l"><a class="marque" href="#carnet" data-page="carnet"><b>' + e(nom) + '</b><span class="main">' + e(metier.toLowerCase()) + (ville ? ', ' + e(ville) : '') + '</span></a>' +
    '<nav class="onglets" aria-label="Les pages du carnet">' + navLiens + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<button type="button" class="b-som" id="b-som" aria-expanded="false" aria-controls="sommaire">Sommaire</button></div></div></header>' +
    '<div class="sommaire" id="sommaire" hidden><div class="so-page"><p class="kicker main">Sommaire</p><ol>' + PAGES.map(function (s) { return '<li><a href="#' + s.id + '" data-page="' + s.id + '"><span>' + s.t + '</span><i class="main">p. ' + s.n + '</i></a></li>'; }).join('') +
    '</ol>' + (tel ? '<a class="bt plein" ' + telLien + '>Appeler, ' + e(telFr(tel)) + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';
  var pied = '<footer class="pied"><div class="pd-pages"><p class="kicker main">Et d’autres pages</p><h2>Ce carnet a autant de pages ' + souligne('que vous voulez') + '.</h2>' +
    '<ul class="pd-idees main">' + ['Les menus de fêtes', 'Les bons cadeaux', 'Les cours de cuisine', 'Mes producteurs', 'Les recettes à refaire chez soi'].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pd-contact"><p class="pd-nom">' + e(nom) + '</p><p>' + e(metier) + ' ' + e(aVille) + '</p>' + (tel ? '<a ' + telLien + '>' + e(telFr(tel)) + '</a>' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') +
    (F.siret ? '<p>SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
    '<p class="pd-credits">Photos d’illustration (Pexels) : ' + e((F.credits || []).join(', ')) + '. Les menus montrés sont des exemples de saison.' + (VOS.length ? ' Les photos de ' + e(nom) + ' sont les siennes.' : '') + '</p>' +
    '<p class="apercu"><a href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<p class="repondre">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>';
  var corps = { carnet: pageCarnet, marche: pageMarche, cuisine: pageCuisine, tables: pageTables, menu: pageMenu };
  // l'ouverture (07/12, plus de volet Bonjour) : la couverture du carnet, son élastique et son étiquette (voir plus bas)
  var volet = H.classList.contains('ouverture') ? '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-couv"><div class="ouv-recto"><div class="ouv-etiq"></div><i class="ouv-elastique"></i></div><div class="ouv-verso"></div></div></div>' : '';
  document.body.insertAdjacentHTML('afterbegin', volet + tete + '<main id="haut">' + PAGES.map(function (s) {
    return '<article class="page" id="p-' + s.id + '" data-id="' + s.id + '" aria-label="' + e(s.t) + '"' + (s.id === 'carnet' ? '' : ' hidden') + '>' + corps[s.id]() + '</article>';
  }).join('') + '</main>' + pied + '<div class="pli-ombre" aria-hidden="true"></div>');
  document.title = F.titre || document.title;

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: .11, wheelMultiplier: 1, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) { lenis.scrollTo(0, { immediate: true, force: true }); } window.scrollTo(0, 0); }

  /* ---------------- ce qui apparaît quand on y arrive ---------------- */
  var vu = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vu.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: .01 });
  var vuCroquis = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vuCroquis.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -22% 0px', threshold: .15 });
  function observer(racine) {
    $$('.rv, .trace, .collee, .ingr, .prepa, .coche, .lm-cols, .tourner', racine).forEach(function (x) { if (!x.classList.contains('vu')) vu.observe(x); });
    $$('.croquis', racine).forEach(function (x) { if (!x.classList.contains('vu')) vuCroquis.observe(x); });
  }
  if (calme) H.classList.add('tout-vu');

  /* ---------------- les pages qui se tournent ---------------- */
  var actuelle = 'carnet', enCours = false;
  var pliOmbre = $('.pli-ombre');
  function montrer(id) {
    $$('main > .page').forEach(function (pg) { pg.hidden = pg.getAttribute('data-id') !== id; });
    $$('.onglet').forEach(function (a) { var on = a.getAttribute('data-page') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    actuelle = id;
    observer($('#p-' + id));
    if (id === 'menu') majCarte(true);
  }
  // la feuille qui tourne : une copie de la page, posée exactement là où elle est à l'écran
  function feuille(contenu, y) {
    var f = document.createElement('div');
    f.className = 'feuille';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<div class="f-l"><div class="f-recto"><div class="f-int" style="transform:translateY(' + y.toFixed(0) + 'px)"></div><i class="f-ombre"></i></div><div class="f-verso"></div></div>';
    var clone = contenu.cloneNode(true);
    clone.removeAttribute('id'); clone.hidden = false;
    $$('[id]', clone).forEach(function (x) { x.removeAttribute('id'); });
    $$('input, textarea, button, a', clone).forEach(function (x) { x.setAttribute('tabindex', '-1'); });
    $('.f-int', f).appendChild(clone);
    document.body.appendChild(f);
    return f;
  }
  function aller(id, cible, sansAnim) {
    if (!corps[id] || enCours) return;
    if (id === actuelle) { if (cible) defiler(cible); else if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0); return; }
    fermerSommaire();
    var ancien = $('#p-' + actuelle);
    var avant = PAGES.findIndex(function (s) { return s.id === id; }) < PAGES.findIndex(function (s) { return s.id === actuelle; });
    if (sansAnim || calme) { montrer(id); enHaut(); if (cible) defiler(cible); return; }
    enCours = true;
    var hautMain = $('main').getBoundingClientRect().top + window.scrollY, f;
    if (!avant) {
      // en avant : la page lue se soulève par son bord droit et passe à gauche ; la suivante est déjà dessous
      f = feuille(ancien, ancien.getBoundingClientRect().top);
      f.classList.add('avant');
      montrer(id); enHaut();
    } else {
      // en arrière : la page d'avant revient de la gauche et se pose sur celle-ci
      f = feuille($('#p-' + id), hautMain);
      f.classList.add('arriere');
      $$('.croquis, .rv, .trace, .collee, .ingr, .prepa, .coche, .lm-cols', f).forEach(function (x) { x.classList.add('vu'); });
    }
    pliOmbre.classList.remove('go'); void pliOmbre.offsetWidth; pliOmbre.classList.add('go');
    requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add('tourne'); }); });
    setTimeout(function () {
      if (avant) { montrer(id); enHaut(); }
      f.parentNode.removeChild(f); enCours = false;
      if (cible) defiler(cible);
    }, 1200);
  }
  function defiler(sel) { var el = $(sel); if (!el) return; if (lenis) lenis.scrollTo(el, { offset: -90 }); else el.scrollIntoView(); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-page]');
    if (!a) return;
    ev.preventDefault();
    var id = a.getAttribute('data-page');
    if (a.getAttribute('data-occ')) choisirOcc(a.getAttribute('data-occ'));
    if (history.pushState) history.pushState(null, '', '#' + id);
    aller(id);
  });
  window.addEventListener('popstate', function () { var id = (location.hash || '#carnet').slice(1); aller(corps[id] ? id : 'carnet'); });

  /* ---------------- le sommaire du téléphone ---------------- */
  var som = $('#sommaire'), bSom = $('#b-som');
  function fermerSommaire() { if (!som.hidden) { som.hidden = true; bSom.setAttribute('aria-expanded', 'false'); H.classList.remove('som-ouvert'); } }
  bSom.addEventListener('click', function () {
    var ouvrir = som.hidden;
    som.hidden = !ouvrir; bSom.setAttribute('aria-expanded', String(ouvrir)); H.classList.toggle('som-ouvert', ouvrir);
    if (ouvrir) { var a = $('a', som); if (a) a.focus(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerSommaire(); });

  /* ---------------- l'almanach : feuilleter les mois ---------------- */
  function moisAlmanach(i) {
    var fl = $('#am-feuille');
    $$('.am-o').forEach(function (b) { var on = +b.getAttribute('data-mois') === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    fl.classList.remove('feuillette'); void fl.offsetWidth; fl.classList.add('feuillette');
    setTimeout(function () {
      $('#am-mois').innerHTML = MOIS[i].charAt(0).toUpperCase() + MOIS[i].slice(1) + (i === MOIS_JOUR ? ', <span style="white-space:nowrap">ce mois-ci</span>' : '');
      $('#am-liste').innerHTML = listeMarche(i);
      $('#am-desserts').textContent = desserts(i);
      var l = $('.lm-cols', fl); if (l) l.classList.add('vu');
    }, 260);
  }
  $$('.am-o').forEach(function (b) {
    b.addEventListener('click', function () { moisAlmanach(+b.getAttribute('data-mois')); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      var i = (+b.getAttribute('data-mois') + (ev.key === 'ArrowRight' ? 1 : 11)) % 12, n = $('.am-o[data-mois="' + i + '"]');
      n.focus(); moisAlmanach(i); ev.preventDefault();
    });
  });

  /* ---------------- composer son menu ---------------- */
  var ETAT = { date: null, n: 6, choix: { entree: [], plat: [], dessert: [] }, occ: '', envies: [], autre: '', ou: '' };
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dateFr(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function moisMenu() { return ETAT.date ? ETAT.date.getMonth() : MOIS_JOUR; }
  function propositionsDates() {
    var L = [], d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
    var sam = new Date(d); sam.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
    for (var i = 0; i < 3; i++) { var x = new Date(sam); x.setDate(sam.getDate() + 7 * i); L.push(x); }
    [[11, 24], [11, 31]].forEach(function (md) {
      var x = new Date(auj.getFullYear(), md[0], md[1]);
      if (x > d && (x - d) / 864e5 < 75 && !L.some(function (y) { return iso(y) === iso(x); })) L.push(x);
    });
    return L.sort(function (a, b) { return a - b; }).slice(0, 5);
  }
  function produits(i) {
    var M = MARCHE[i];
    return {
      entree: M.l.slice(0, 6).concat(M.m.slice(0, 4)),
      plat: M.m.slice(0, 4).concat(M.v).concat(M.l.slice(0, 2)),
      dessert: M.f.slice(0, 6).concat(M.d.filter(function (x) { return M.f.indexOf(x) < 0; }))
    };
  }
  var NOMS_SERVICE = { entree: 'L’entrée', plat: 'Le plat', dessert: 'Le dessert' };
  function dessinerMarche() {
    var i = moisMenu(), pr = produits(i), z = $('#cp-marche');
    if (!z) return;
    ['entree', 'plat', 'dessert'].forEach(function (s) { ETAT.choix[s] = ETAT.choix[s].filter(function (x) { return pr[s].indexOf(x) >= 0; }); });
    z.innerHTML = '<p class="cp-l main">Au marché ' + deMois(i).replace(/^de /, 'en ').replace(/^d’/, 'en ') + '</p><div class="cp-photos">' +
      PHOTOS_MOIS[i].slice(0, 3).map(function (k, j) { return collee(k, 'vu cp-ph' + j, LEG[k], '', '(max-width: 760px) 30vw, 12vw'); }).join('') + '</div>' +
      ['entree', 'plat', 'dessert'].map(function (s) {
        return '<div class="cp-service"><p class="cp-s">' + NOMS_SERVICE[s] + '<small>deux produits au plus</small></p><div class="jetons" data-service="' + s + '">' +
          '<button type="button" class="jeton blanc" data-p="" aria-pressed="' + !ETAT.choix[s].length + '">carte blanche</button>' +
          pr[s].map(function (x) { return '<button type="button" class="jeton" data-p="' + e(x) + '" aria-pressed="' + (ETAT.choix[s].indexOf(x) >= 0) + '">' + e(x) + '</button>'; }).join('') + '</div></div>';
      }).join('');
  }
  function majDates() {
    var z = $('#cp-dates'); if (!z) return;
    z.innerHTML = propositionsDates().map(function (d) { var on = ETAT.date && iso(ETAT.date) === iso(d); return '<button type="button" class="jeton" data-d="' + iso(d) + '" aria-pressed="' + !!on + '">' + dateFr(d) + '</button>'; }).join('');
  }
  var OCC_NOMS = { diner: 'un dîner entre amis', fete: 'une fête de famille', cours: 'un cours de cuisine', brunch: 'un brunch', vegetarien: 'un repas végétarien', semaine: 'une semaine de vacances' };
  function choisirOcc(s) { ETAT.occ = OCC_NOMS[s] ? s : ''; $$('#cp-occ .jeton').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-o') === ETAT.occ)); }); majCarte(); }
  function dessinerOcc() {
    var liste = SPE.slice(0); ['diner', 'fete'].forEach(function (x) { if (liste.indexOf(x) < 0) liste.push(x); });
    $('#cp-occ').innerHTML = liste.map(function (s) { return '<button type="button" class="jeton" data-o="' + s + '" aria-pressed="false">' + OCC_NOMS[s] + '</button>'; }).join('') +
      '<button type="button" class="jeton" data-o="anniv" aria-pressed="false">un anniversaire</button>';
    OCC_NOMS.anniv = 'un anniversaire';
    $('#cp-envies').innerHTML = ['végétarien', 'sans gluten', 'sans lactose', 'sans fruits à coque', 'des enfants à table'].map(function (x) { return '<button type="button" class="jeton" data-e="' + x + '" aria-pressed="false">' + x + '</button>'; }).join('');
  }
  function texteService(s) { var c = ETAT.choix[s]; return c.length ? c.join(', ') : 'carte blanche ' + (fem ? 'à la cheffe' : 'au chef'); }
  var derniers = {};
  function ecrireDans(el, t, force) {
    if (!el) return;
    if (!force && derniers[el.id] === t) return;
    derniers[el.id] = t;
    el.innerHTML = ecrire(t);
    el.classList.remove('ecrit'); void el.offsetWidth; el.classList.add('ecrit');
  }
  function message() {
    var i = moisMenu(), L = [];
    L.push('Bonjour' + (prenom ? ' ' + prenom : '') + ',');
    L.push('je vous écris depuis votre site : j’aimerais un repas à la maison.');
    L.push('');
    L.push('Date : ' + (ETAT.date ? dateFr(ETAT.date) + ' ' + ETAT.date.getFullYear() : 'à convenir'));
    L.push('Convives : ' + ETAT.n);
    L.push('Où : chez moi' + (ETAT.ou ? ', à ' + ETAT.ou : ''));
    if (ETAT.occ) L.push('Occasion : ' + OCC_NOMS[ETAT.occ]);
    L.push('Menu de saison (' + MOIS[i] + ') :');
    L.push('  entrée : ' + texteService('entree'));
    L.push('  plat : ' + texteService('plat'));
    L.push('  dessert : ' + texteService('dessert'));
    var env = ETAT.envies.slice(0); if (ETAT.autre) env.push(ETAT.autre);
    if (env.length) L.push('À savoir : ' + env.join(', '));
    L.push('');
    L.push('Pouvez-vous me dire si c’est possible, et à quel prix ? Merci !');
    return L.join('\n');
  }
  var msgTouche = false;
  function majCarte(force) {
    if (!$('#carte')) return;
    var i = moisMenu();
    ecrireDans($('#ca-t'), 'Menu ' + deMois(i), force);
    $('#ca-s').textContent = ETAT.n + ' convives' + (ETAT.occ ? ', ' + OCC_NOMS[ETAT.occ] : '') + (cuisine ? ', ' + cuisine : '');
    ['entree', 'plat', 'dessert'].forEach(function (s) { ecrireDans($('#ca-' + s), texteService(s), force); });
    ecrireDans($('#ca-pied'), (ETAT.date ? dateFr(ETAT.date) : 'la date : à choisir') + ', chez vous' + (ETAT.ou ? ' à ' + ETAT.ou : ''), force);
    var t = message();
    if (!msgTouche) $('#cp-msg').value = t;
    var txt = $('#cp-msg').value;
    var sms = $('#cp-sms'), ml = $('#cp-mail');
    if (sms) sms.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(txt);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Un repas à la maison, ' + (ETAT.date ? dateFr(ETAT.date) : 'date à convenir')) + '&body=' + encodeURIComponent(txt);
  }
  function brancherMenu() {
    var pm = $('#p-menu');
    majDates(); dessinerMarche(); dessinerOcc();
    pm.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.id === 'cp-moins' || b.id === 'cp-plus') { ETAT.n = borne(ETAT.n + (b.id === 'cp-plus' ? 1 : -1), 1, 30); $('#cp-n').textContent = ETAT.n; majCarte(); return; }
      if (b.id === 'cp-copier') {
        var t = $('#cp-msg').value, ok = function () { b.textContent = 'Copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 1800); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { $('#cp-msg').select(); document.execCommand('copy'); ok(); });
        else { $('#cp-msg').select(); document.execCommand('copy'); ok(); }
        return;
      }
      if (b.hasAttribute('data-d')) {
        var v = b.getAttribute('data-d').split('-');
        ETAT.date = new Date(+v[0], +v[1] - 1, +v[2]); $('#cp-date').value = b.getAttribute('data-d');
        majDates(); dessinerMarche(); majCarte(); return;
      }
      var j = b.closest('.jetons[data-service]');
      if (j) {
        var s = j.getAttribute('data-service'), pr = b.getAttribute('data-p'), c = ETAT.choix[s];
        if (!pr) ETAT.choix[s] = [];
        else if (c.indexOf(pr) >= 0) c.splice(c.indexOf(pr), 1);
        else { c.push(pr); if (c.length > 2) c.shift(); }
        $$('.jeton', j).forEach(function (x) { var q = x.getAttribute('data-p'); x.setAttribute('aria-pressed', String(q ? ETAT.choix[s].indexOf(q) >= 0 : !ETAT.choix[s].length)); });
        majCarte(); return;
      }
      if (b.hasAttribute('data-o')) { choisirOcc(ETAT.occ === b.getAttribute('data-o') ? '' : b.getAttribute('data-o')); return; }
      if (b.hasAttribute('data-e')) {
        var x = b.getAttribute('data-e'), k = ETAT.envies.indexOf(x);
        if (k >= 0) ETAT.envies.splice(k, 1); else ETAT.envies.push(x);
        b.setAttribute('aria-pressed', String(k < 0)); majCarte();
      }
    });
    $('#cp-date').addEventListener('change', function () {
      var v = this.value.split('-'); ETAT.date = this.value ? new Date(+v[0], +v[1] - 1, +v[2]) : null;
      majDates(); dessinerMarche(); majCarte();
    });
    $('#cp-autre').addEventListener('input', function () { ETAT.autre = this.value.trim(); majCarte(); });
    $('#cp-ou').addEventListener('input', function () { ETAT.ou = this.value.trim(); majCarte(); });
    $('#cp-msg').addEventListener('input', function () { msgTouche = true; majCarte(); });
    var dmin = iso(auj); $('#cp-date').min = dmin;
  }
  brancherMenu();

  /* ---------------- les croquis se redessinent si l'écran passe du téléphone à l'ordinateur ---------------- */
  function refaireCroquis() {
    $$('.croquis').forEach(function (f) {
      var k = f.getAttribute('data-k'), forme = f.getAttribute('data-forme'), sc = $('.cq-scene', f);
      if (!sc || !k) return;
      var tmp = document.createElement('div'); tmp.innerHTML = scene(k, forme, f.getAttribute('data-mode')); sc.parentNode.replaceChild(tmp.firstChild, sc);
    });
  }
  if (BANDE.addEventListener) BANDE.addEventListener('change', refaireCroquis);

  /* ---------------- l'ouverture (07/12 : remplace le volet Bonjour) ----------------
     Le carnet est fermé : la couverture en toile, l'élastique, l'étiquette. Pendant le chargement, la ligne à la main de
     l'accueil (« Le carnet de cuisine de Margaux ») s'écrit sur l'étiquette, à l'encre, de gauche à droite, et le nom
     arrive dessous. Quand tout est prêt (polices et photo de l'accueil, 1 s au moins, 2,5 s au plus), l'élastique glisse,
     la couverture s'ouvre comme une page qui tourne, et les deux lignes de l'étiquette vont se poser exactement à leur
     place dans l'accueil, qui est déjà écrit dessous ; le croquis de l'assiette commence. ?ouverture=x fige une image. */
  var OUV = $('#ouv');
  var depart = (location.hash || '').slice(1);
  montrer(corps[depart] ? depart : 'carnet');
  if (OUV && !corps[depart] && !calme) ouvrir();
  else { if (OUV) OUV.parentNode.removeChild(OUV); H.classList.remove('ouverture'); observer(document); }

  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1500;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    window.scrollTo(0, 0);
    var hr = $('#p-carnet .heros');
    var couv = $('.ouv-couv', OUV), etiq = $('.ouv-etiq', OUV), elas = $('.ouv-elastique', OUV);
    function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function lisse(a, b, x) { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); }
    function ease3(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    // les deux lignes de l'étiquette sont des doubles des vraies lignes de l'accueil
    var VRAIS = [$('.kicker', hr), $('.h-nom', hr)].filter(Boolean), L = [], s0 = 1;
    function poser() {
      L.forEach(function (x) { if (x.c.parentNode) x.c.parentNode.removeChild(x.c); });
      L = VRAIS.map(function (v) {
        var cs = getComputedStyle(v), rg = document.createRange(); rg.selectNodeContents(v);
        var lignes = rg.getClientRects().length, rt = rg.getBoundingClientRect(), re = v.getBoundingClientRect();
        var une = lignes <= 1, cible = une ? rt : re;
        var c = v.cloneNode(true);
        c.className = v.className + ' ouv-ligne';
        c.style.visibility = 'visible';
        ['fontFamily', 'fontWeight', 'fontStyle', 'fontSize', 'lineHeight', 'letterSpacing', 'color', 'textAlign', 'fontVariationSettings'].forEach(function (k) { c.style[k] = cs[k]; });
        c.style.width = (une ? Math.ceil(rt.width) + 2 : re.width) + 'px';
        if (une) c.style.whiteSpace = 'nowrap';
        OUV.appendChild(c);
        v.style.visibility = 'hidden';
        var h = c.getBoundingClientRect().height;
        return { v: v, c: c, x: cible.left - (une ? 1 : 0), y: une ? cible.top - (h - rt.height) / 2 : re.top, w: c.getBoundingClientRect().width, h: h };
      });
      // l'étiquette se taille sur les deux lignes, au milieu de l'écran
      // les lignes y sont écrites en plus grand (elles reprennent leur taille en se posant)
      var vw = window.innerWidth, vh = window.innerHeight, pad = Math.min(44, vw * .07), gap = 10;
      var maxW = Math.max.apply(null, L.map(function (x) { return x.w; }).concat([120]));
      s0 = Math.max(1, Math.min(2, (vw < 760 ? vw * .64 : vw * .4) / maxW));
      // 10/12 : au téléphone l'étiquette se pose à gauche de l'élastique (right 8 %, 12 px), sans passer dessous
      var tel = vw <= 860, z0 = tel ? vw * .08 + 6 : 0, zw = tel ? vw * .92 - 12 - 14 - z0 : vw;
      var W = Math.min(zw - (tel ? 16 : 24), maxW * s0 + 2 * pad);
      s0 = Math.max(.6, Math.min(s0, (W - 2 * pad) / maxW));
      var Ht = L.reduce(function (s, x) { return s + x.h * s0; }, 0) + gap * (L.length - 1) + 2 * pad * .8;
      var ex = z0 + (zw - W) / 2, ey = (vh - Ht) / 2 - vh * .04;
      etiq.style.left = ex + 'px'; etiq.style.top = ey + 'px'; etiq.style.width = W + 'px'; etiq.style.height = Ht + 'px';
      var y = ey + pad * .8;
      L.forEach(function (x) { x.x0 = ex + (W - x.w * s0) / 2; x.y0 = y; y += x.h * s0 + gap; });
    }
    poser();
    var revele = false;
    function dessiner(p, k) {
      var kk = k == null ? 0 : k;
      // l'écriture à la main de la première ligne, puis le nom
      if (L[0]) L[0].c.style.clipPath = 'inset(-40% ' + (100 - 100 * lisse(0, .7, p)).toFixed(2) + '% -40% -4%)';
      if (L[1]) { var a = lisse(.5, 1, p); L[1].c.style.opacity = a.toFixed(3); }
      // l'élastique glisse, la couverture tourne
      elas.style.transform = 'translateX(' + (70 * ease3(lisse(0, .2, kk))).toFixed(1) + 'px)';
      elas.style.opacity = (1 - lisse(.08, .22, kk)).toFixed(3);
      var r = -180 * ease3(lisse(.05, .62, kk));
      couv.style.transform = 'rotateY(' + r.toFixed(2) + 'deg)';
      OUV.style.setProperty('--ombre', (Math.sin(Math.PI * lisse(.05, .62, kk)) * .9).toFixed(3));
      // les lignes vont se poser à leur place
      L.forEach(function (x, i) {
        var uu = ease3(lisse(.12 + i * .06, .6 + i * .06, kk)), sc = s0 + (1 - s0) * uu;
        x.c.style.transform = 'translate(' + (x.x0 + (x.x - x.x0) * uu).toFixed(2) + 'px,' + (x.y0 + (x.y - x.y0) * uu).toFixed(2) + 'px) scale(' + sc.toFixed(4) + ')';
      });
      if (k != null && k > .55 && !revele) { revele = true; H.classList.remove('ouverture'); observer(document); }
    }
    function finir() {
      VRAIS.forEach(function (v) { v.style.visibility = ''; });
      if (OUV.parentNode) OUV.parentNode.removeChild(OUV);
      H.classList.remove('ouverture');
      if (lenis) lenis.start();
    }
    function attendre(max) {
      var l = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
      var im = hr && $('.cq-photo img, .collee img', hr);
      if (im) { try { im.loading = 'eager'; } catch (x) {} l.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    dessiner(0, null);
    if (fige != null) {
      attendre(6000).then(function () {
        poser();
        if (fige <= 1) dessiner(fige, null);
        else dessiner(1, Math.min(1, fige - 1));
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; if (tOuv == null) poser(); });
    requestAnimationFrame(function image(now) {
      var t = now - t0, p = 1 - Math.pow(1 - borne(t / T_MIN), 2);
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR);
      dessiner(tOuv == null ? p : 1, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
})();

/* 10/12 : les questions (details) s'ouvrent et se ferment en glissant, jamais d'un coup ; et les « ? : ! ; » ne partent
   jamais seuls à la ligne (espace insécable fine avant, comme dans un livre). */
(function () {
  var calme = /[?&]calme=1/.test(location.search);
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || calme || !s.parentElement.animate) return;
    var d = s.parentElement;
    ev.preventDefault();
    var ouvrir = !(d.open && !d._ferme);
    if (d._anim) d._anim.cancel();
    var h0 = d.getBoundingClientRect().height;
    d.open = true; d._ferme = !ouvrir;
    var hPlein = d.scrollHeight + (d.offsetHeight - d.clientHeight);
    var hFerme = s.getBoundingClientRect().height + (d.offsetHeight - d.clientHeight);
    var h1 = ouvrir ? hPlein : hFerme;
    d.style.overflow = 'hidden';
    var a = d._anim = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: Math.min(820, 380 + Math.abs(h1 - h0) * 1.4), easing: 'cubic-bezier(.22,1,.36,1)' });
    a.onfinish = function () { d._anim = null; d.style.overflow = ''; if (!ouvrir) d.open = false; d._ferme = false; };
    a.oncancel = function () { d.style.overflow = ''; };
  }, true);
  var RE = /([^\s\u00a0\u202f]) ([?!:;\u00bb])|(\u00ab) |^ ([?!:;\u00bb])/g;
  function fixer(n) {
    var tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t;
    while ((t = tw.nextNode())) {
      var p = t.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
      var v = t.nodeValue; if (v.indexOf(' ') < 0) continue;
      var w = v.replace(RE, function (m, a, b, c, d) { return d ? '\u202f' + d : c ? c + '\u202f' : a + '\u202f' + b; });
      if (w !== v) t.nodeValue = w;
    }
  }
  function lancer() {
    fixer(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') { if (m.target.parentNode) fixer(m.target.parentNode); } else m.addedNodes.forEach(function (x) { if (x.nodeType === 1 || x.nodeType === 3) fixer(x.nodeType === 3 ? x.parentNode || document.body : x); }); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer); else lancer();
})();

/* 10/12 : le nom de l'en-tête rapetisse s'il est long, au lieu d'être coupé (« Zaatar et Fleur d'Or... »). */
(function () {
  function ajuster() {
    document.querySelectorAll('.marque b').forEach(function (b) {
      b.style.fontSize = '';
      var s = parseFloat(getComputedStyle(b).fontSize);
      while (b.scrollWidth > b.clientWidth + 1 && s > 12.5) { s -= 0.5; b.style.fontSize = s + 'px'; }
    });
  }
  setTimeout(ajuster, 30);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
  addEventListener('resize', ajuster);
})();
