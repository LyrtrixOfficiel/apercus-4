/* Famille « géobiologues, DA L'étude » (04/12/2026). Un seul script pour toutes les maquettes : il écrit la page à partir de
   window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime. Script classique (pas de module) : la page
   s'ouvre aussi depuis le disque. L'idée : le site est un dossier d'étude d'architecte, une revue en noir et blanc. Plans en
   traits fins dessinés ici en SVG, annotations au crayon, très grandes lettres, chapitres numérotés. On change de page en
   posant un calque sur le plan. Le réglage « mouvements réduits » du système n'est jamais lu : tout bouge toujours.
   ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture. Rien n'est inventé sur le professionnel : ce qu'on ignore est
   un emplacement « Ici, ... ». Aucune promesse de santé : ces pratiques sont dites traditionnelles, une ligne en bas. */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {};
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  var uid = 0;

  /* ---------------- les mots de la fiche ---------------- */
  var nom = F.nom || 'Votre activité', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Géobiologue';
  function chiffres(n) { return String(n || '').replace(/\D/g, ''); }
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }
  var aVille = !ville ? '' : (/^Les /.test(ville) ? 'aux ' + ville.slice(4) : /^Le /.test(ville) ? 'au ' + ville.slice(3) : 'à ' + ville);
  var pratique = F.pratique;
  if (['geobiologie', 'feng-shui', 'les-deux'].indexOf(pratique) < 0) {
    var mm = metier.toLowerCase(), g0 = /g[ée]obiolog/.test(mm), fs0 = /feng/.test(mm);
    pratique = g0 && fs0 ? 'les-deux' : fs0 ? 'feng-shui' : 'geobiologie';
  }
  var GEO = pratique !== 'feng-shui', FS = pratique !== 'geobiologie';
  var nomPratique = pratique === 'les-deux' ? 'La géobiologie et le feng shui' : FS ? 'Le feng shui' : 'La géobiologie';
  var sontPratiques = pratique === 'les-deux' ? 'sont des pratiques traditionnelles' : 'est une pratique traditionnelle';
  var fem = F.sexe === 'F' || (!F.sexe && /(ère|euse|logue et conseillère)\b/i.test(metier) && /conseill[eè]re|consultante/i.test(metier));
  var seul = fem ? 'seule' : 'seul';
  var spe = (F.specialites || []).filter(function (s) { return ['maison', 'terrain', 'commerce', 'chambre', 'bureau'].indexOf(s) >= 0; });
  var communes = (F.communes || []).filter(Boolean);
  var vos = F.vos || [];
  var P = F.ph || {};
  // Le mot géant de l'accueil : le métier, dit pour être compris en une seconde.
  var GEANT = pratique === 'les-deux' ? ['Géobiologie', '& feng shui'] : FS ? ['Feng shui'] : ['Géobiologue'];
  var aujourdhui = new Date();
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var dateTxt = aujourdhui.getDate() + ' ' + MOIS[aujourdhui.getMonth()] + ' ' + aujourdhui.getFullYear();

  /* ---------------- les photos : celles du prospect d'abord ---------------- */
  var ORDRE_VOS = ['une', 'fig', 'd-visite', 'qui', 'p-sejour', 't-une', 'p-entree', 'd-cr'];
  var vosPlace = {};
  ORDRE_VOS.forEach(function (k, i) { if (vos[i]) vosPlace[k] = vos[i]; });
  function photo(slot, alt, tailles, vite) {
    var v = vosPlace[slot];
    if (v) return '<img class="vos" src="' + e(v.f) + '" alt="' + e(alt || 'Photo de ' + nom) + '" loading="' + (vite ? 'eager' : 'lazy') + '" decoding="async">';
    var k = P[slot];
    if (!k) return '';
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' +
      (tailles || '(max-width: 900px) 92vw, 46vw') + '" alt="' + e(alt || '') + '" loading="' + (vite ? 'eager' : 'lazy') + '" decoding="async">';
  }
  var nFig = 0;
  function fig(slot, legende, cls, tailles, alt, vite) {
    nFig++;
    var illus = !vosPlace[slot];
    return '<figure class="fig rev-photo ' + (cls || '') + '"><div class="cadre">' + photo(slot, alt || legende, tailles, vite) + '</div>' +
      '<figcaption><span class="fn">Fig. ' + nFig + '</span> ' + (illus ? legende + ' <span class="illus">(photo d’illustration)</span>' : 'Photo de ' + e(nom) + '.') + '</figcaption></figure>';
  }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function titre(t, cls, tag) {
    // chaque mot dans son masque : il monte de derrière sa ligne ; un mot n'est jamais coupé
    var mots = t.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ').split(' ').map(function (m) { return '<span class="m"><span>' + m + '</span></span>'; }).join(' ');
    return '<' + (tag || 'h2') + ' class="t-rev ' + (cls || '') + '">' + mots + '</' + (tag || 'h2') + '>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';
  var FL = '<svg class="fl" viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h37M31 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

  /* ================= les plans, dessinés en traits ================= */
  // Une maison type de 11,50 m sur 8 m (80 unités par mètre). Les murs sont des segments avec leurs ouvertures.
  var PIECES = {
    chambre: { r: [40, 40, 320, 290], nom: 'Chambre', s: '14,4 m²', l: [130, 292] },
    sdb: { r: [360, 40, 160, 290], nom: 'Salle d’eau', s: '7,2 m²', l: [416, 205] },
    enfant: { r: [520, 40, 240, 290], nom: 'Chambre d’enfant', s: '10,8 m²', l: [665, 245], court: 'Enfant' },
    bureau: { r: [760, 40, 200, 290], nom: 'Bureau', s: '9 m²', l: [862, 222] },
    couloir: { r: [40, 330, 920, 70], nom: 'Dégagement', s: '10,4 m²', l: [520, 371] },
    entree: { r: [40, 400, 200, 280], nom: 'Entrée', s: '8,8 m²', l: [128, 545] },
    sejour: { r: [240, 400, 460, 280], nom: 'Séjour', s: '20,1 m²', l: [425, 462] },
    cuisine: { r: [700, 400, 260, 280], nom: 'Cuisine', s: '11,4 m²', l: [790, 612] }
  };
  var LOCAL = {
    bureau: { r: [40, 40, 300, 220], nom: 'Bureau', s: '10,3 m²', l: [190, 212] },
    reserve: { r: [40, 260, 170, 140], nom: 'Réserve', s: '3,7 m²', l: [125, 336] },
    wc: { r: [210, 260, 130, 140], nom: 'WC', s: '2,8 m²', l: [275, 336] },
    accueil: { r: [40, 400, 300, 280], nom: 'Accueil', s: '13,1 m²', l: [230, 606] },
    plateau: { r: [340, 40, 620, 640], nom: 'Plateau', s: '62 m²', l: [560, 396] }
  };
  function seg(a) { return 'M' + a[0] + ' ' + a[1] + 'L' + a[2] + ' ' + a[3]; }
  function murs(liste, cls, i0) {
    return liste.map(function (a, i) { return '<path class="tr ' + cls + '" pathLength="1" style="--i:' + (i0 + i) + '" d="' + seg(a) + '"/>'; }).join('');
  }
  function fenetre(x1, y1, x2, y2, i) {
    var h = y1 === y2, d = h ? 'M' + x1 + ' ' + (y1 - 6) + 'H' + x2 + 'M' + x1 + ' ' + y1 + 'H' + x2 + 'M' + x1 + ' ' + (y1 + 6) + 'H' + x2
      : 'M' + (x1 - 6) + ' ' + y1 + 'V' + y2 + 'M' + x1 + ' ' + y1 + 'V' + y2 + 'M' + (x1 + 6) + ' ' + y1 + 'V' + y2;
    return '<path class="tr fen" pathLength="1" style="--i:' + i + '" d="' + d + '"/>';
  }
  function porte(hx, hy, ox, oy, lx, ly, i) {
    var r = Math.round(Math.sqrt((ox - hx) * (ox - hx) + (oy - hy) * (oy - hy)));
    var s = ((ox - hx) * (ly - hy) - (oy - hy) * (lx - hx)) > 0 ? 1 : 0;
    return '<path class="tr porte" pathLength="1" style="--i:' + i + '" d="M' + hx + ' ' + hy + 'L' + lx + ' ' + ly + 'M' + ox + ' ' + oy + 'A' + r + ' ' + r + ' 0 0 ' + s + ' ' + lx + ' ' + ly + '"/>';
  }
  function meuble(d, i) { return '<path class="tr meuble" pathLength="1" style="--i:' + i + '" d="' + d + '"/>'; }
  function rect(x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z'; }
  function rond(cx, cy, r) { return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0'; }
  function defs(id) {
    return '<defs><pattern id="' + id + '" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12" class="hach-l"/></pattern></defs>';
  }
  function nord(x, y) {
    return '<g class="nord" transform="translate(' + x + ' ' + y + ')"><path class="tr fin" pathLength="1" d="' + rond(0, 0, 22) + '"/><path class="plein" d="M0 -18L7 8L0 3L-7 8Z"/><text y="-28" text-anchor="middle">N</text></g>';
  }
  function noms(pieces, petit) {
    return Object.keys(pieces).map(function (k) {
      var p = pieces[k], n = (petit && p.court) ? p.court : p.nom;
      return '<g class="nom" data-z="' + k + '"><text x="' + p.l[0] + '" y="' + p.l[1] + '" text-anchor="middle">' + e(n.toUpperCase()) + '</text>' +
        (petit ? '' : '<text class="surf" x="' + p.l[0] + '" y="' + (p.l[1] + 19) + '" text-anchor="middle">' + p.s + '</text>') + '</g>';
    }).join('');
  }
  function zones(pieces, hid) {
    return Object.keys(pieces).map(function (k) {
      var r = pieces[k].r;
      return '<rect class="zone" data-z="' + k + '" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="url(#' + hid + ')"/>';
    }).join('');
  }
  function reperes(pieces) {
    return Object.keys(pieces).map(function (k) {
      var p = pieces[k];
      return '<g class="rep" data-z="' + k + '" transform="translate(' + p.l[0] + ' ' + (p.l[1] - 44) + ')"><circle r="17"/><text y="6" text-anchor="middle"></text></g>';
    }).join('');
  }
  function cibles(pieces) {
    return Object.keys(pieces).map(function (k) {
      var r = pieces[k].r;
      return '<rect class="cible" data-z="' + k + '" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" tabindex="0" role="button" aria-label="' + e(pieces[k].nom) + '"/>';
    }).join('');
  }

  function planMaison(o) {
    o = o || {}; var hid = 'h' + (++uid), i = 0;
    var ext = [[40, 40, 140, 40], [260, 40, 410, 40], [470, 40, 580, 40], [700, 40, 820, 40], [900, 40, 960, 40],
      [960, 40, 960, 140], [960, 240, 960, 480], [960, 600, 960, 680],
      [960, 680, 880, 680], [780, 680, 640, 680], [520, 680, 440, 680], [300, 680, 170, 680], [90, 680, 40, 680],
      [40, 680, 40, 580], [40, 480, 40, 240], [40, 140, 40, 40]];
    var int = [[40, 330, 280, 330], [340, 330, 380, 330], [440, 330, 540, 330], [600, 330, 780, 330], [840, 330, 960, 330],
      [40, 400, 120, 400], [200, 400, 300, 400], [480, 400, 760, 400], [820, 400, 960, 400],
      [360, 40, 360, 330], [520, 40, 520, 330], [760, 40, 760, 330],
      [240, 400, 240, 500], [240, 570, 240, 680], [700, 400, 700, 440], [700, 580, 700, 680]];
    var s = '<svg class="plan plan-maison' + (o.cls ? ' ' + o.cls : '') + '" viewBox="-40 -48 1090 820" role="img" aria-label="Plan d’une maison type, pièce par pièce">' + defs(hid);
    if (o.ext) s += '<path class="zone zone-ext" data-z="ext" fill-rule="evenodd" fill="url(#' + hid + ')" d="M-30 -30H1030V752H-30ZM40 40V680H960V40Z"/>';
    if (o.mitoyen) s += '<rect class="zone zone-ext" data-z="mitoyen" x="-30" y="40" width="64" height="640" fill="url(#' + hid + ')"/>';
    s += '<g class="zones">' + zones(PIECES, hid) + '</g>';
    s += '<g class="murs">' + murs(ext, 'mur ext', i) + murs(int, 'mur int', (i += ext.length)) + '</g>';
    i += int.length;
    s += '<g class="ouv">' + [[140, 40, 260, 40], [410, 40, 470, 40], [580, 40, 700, 40], [820, 40, 900, 40], [300, 680, 440, 680], [520, 680, 640, 680], [780, 680, 880, 680],
      [40, 140, 40, 240], [40, 480, 40, 580], [960, 140, 960, 240], [960, 480, 960, 600]].map(function (a) { return fenetre(a[0], a[1], a[2], a[3], i++); }).join('') +
      porte(90, 680, 170, 680, 90, 600, i++) + porte(200, 400, 120, 400, 200, 480, i++) + porte(240, 570, 240, 500, 310, 570, i++) + porte(820, 400, 760, 400, 820, 460, i++) +
      porte(340, 330, 280, 330, 340, 270, i++) + porte(440, 330, 380, 330, 440, 270, i++) + porte(600, 330, 540, 330, 600, 270, i++) + porte(840, 330, 780, 330, 840, 270, i++) + '</g>';
    if (!o.nu) {
      s += '<g class="meubles">' + [
        rect(192, 122, 160, 128), rect(328, 132, 18, 50) + rect(328, 190, 18, 50), 'M290 122V250', rect(326, 96, 26, 22) + rect(326, 254, 26, 22), rect(50, 50, 40, 150) + 'M50 125H90',
        rect(372, 52, 76, 76) + 'M372 52L448 128M448 52L372 128', rect(478, 140, 34, 60) + rond(495, 170, 11), rect(480, 224, 28, 16) + rond(494, 254, 14),
        rect(600, 50, 152, 72) + rect(728, 58, 18, 56), rect(528, 150, 40, 110) + rond(590, 205, 13),
        rect(790, 50, 160, 50) + rond(870, 124, 15), rect(938, 150, 14, 150),
        rect(180, 600, 52, 72), 'M54 410H96V470H54Z',
        rect(300, 600, 160, 52) + 'M300 616H460M326 600V616M380 600V616M434 600V616', rect(340, 520, 80, 44), rect(482, 520, 50, 60), rond(268, 440, 17) + 'M268 423V408',
        rond(600, 512, 42) + rect(590, 456, 20, 12) + rect(590, 556, 20, 12) + rect(544, 502, 12, 20) + rect(644, 502, 12, 20),
        rect(870, 410, 82, 262) + rect(712, 640, 158, 32), rond(892, 440, 9) + rond(922, 440, 9) + rond(892, 468, 9) + rond(922, 468, 9), rect(880, 520, 60, 56) + rond(910, 548, 16), rect(742, 482, 76, 96)
      ].map(function (d) { return meuble(d, i++); }).join('') + '</g>';
    }
    s += '<g class="noms">' + noms(PIECES, o.petit) + '</g>';
    if (o.cotes) s += '<g class="cotes"><path class="tr fin" pathLength="1" style="--i:2" d="M40 -22H960M40 -30V-14M960 -30V-14"/><text x="500" y="-30" text-anchor="middle">11,50 m</text>' +
      '<path class="tr fin" pathLength="1" style="--i:4" d="M-22 40V680M-30 40H-14M-30 680H-14"/><text transform="translate(-30 360) rotate(-90)" text-anchor="middle">8,00 m</text></g>' + nord(1010, 30);
    if (o.notes) s += '<g class="notes">' + o.notes + '</g>';
    s += '<g class="reps">' + reperes(PIECES) + '</g>';
    if (o.cibles) s += '<g class="cibles">' + cibles(PIECES) + '</g>';
    s += '<g class="calque-svg"></g>';
    return s + '</svg>';
  }

  function planLocal(o) {
    o = o || {}; var hid = 'h' + (++uid), i = 0;
    var ext = [[40, 40, 120, 40], [240, 40, 420, 40], [600, 40, 700, 40], [880, 40, 960, 40], [960, 40, 960, 200], [960, 320, 960, 440], [960, 560, 960, 680],
      [960, 680, 880, 680], [700, 680, 600, 680], [420, 680, 330, 680], [230, 680, 210, 680], [130, 680, 40, 680], [40, 680, 40, 200], [40, 100, 40, 40]];
    var int = [[340, 40, 340, 180], [340, 240, 340, 440], [340, 600, 340, 680], [40, 260, 340, 260], [40, 400, 80, 400], [140, 400, 250, 400], [310, 400, 340, 400], [210, 260, 210, 400]];
    var s = '<svg class="plan plan-local' + (o.cls ? ' ' + o.cls : '') + '" viewBox="-40 -48 1090 820" role="img" aria-label="Plan d’un local professionnel type">' + defs(hid);
    s += '<g class="zones">' + zones(LOCAL, hid) + '</g>';
    s += '<g class="murs">' + murs(ext, 'mur ext', i) + murs(int, 'mur int', (i += ext.length)) + '</g>';
    i += int.length;
    s += '<g class="ouv">' + [[120, 40, 240, 40], [420, 40, 600, 40], [700, 40, 880, 40], [230, 680, 330, 680], [420, 680, 600, 680], [700, 680, 880, 680], [40, 100, 40, 200], [960, 200, 960, 320], [960, 440, 960, 560]]
      .map(function (a) { return fenetre(a[0], a[1], a[2], a[3], i++); }).join('') +
      porte(130, 680, 170, 680, 130, 640, i++) + porte(210, 680, 170, 680, 210, 640, i++) + porte(340, 240, 340, 180, 400, 240, i++) + porte(140, 400, 80, 400, 140, 460, i++) + porte(310, 400, 250, 400, 310, 460, i++) + '</g>';
    s += '<g class="meubles">' + [
      rect(80, 500, 220, 40), rond(150, 570, 12) + rond(230, 570, 12), rect(70, 60, 160, 50) + rond(150, 136, 15),
      rect(420, 100, 120, 60) + rect(560, 100, 120, 60) + rond(480, 182, 13) + rond(620, 182, 13), rect(420, 220, 120, 60) + rect(560, 220, 120, 60) + rond(480, 302, 13) + rond(620, 302, 13),
      rect(420, 500, 120, 60) + rect(560, 500, 120, 60) + rond(480, 582, 13) + rond(620, 582, 13), 'M770 380a70 40 0 1 0 140 0a70 40 0 1 0 -140 0', rond(930, 80, 18) + rond(930, 640, 18), rect(52, 280, 20, 110)
    ].map(function (d) { return meuble(d, i++); }).join('') + '</g>';
    s += '<g class="noms">' + noms(LOCAL, o.petit) + '</g>';
    if (o.cotes) s += '<g class="cotes"><path class="tr fin" pathLength="1" d="M40 -22H960M40 -30V-14M960 -30V-14"/><text x="500" y="-30" text-anchor="middle">11,50 m</text></g>' + nord(1010, 30);
    s += '<g class="reps">' + reperes(LOCAL) + '</g>';
    return s + '</svg>';
  }

  // Le plan de masse : courbes de niveau, maison, arbres, ruisseau, chemin, voisins, course du soleil.
  var TERRAIN_Z = {
    maison: { l: [515, 228], nom: 'La maison' }, soleil: { l: [515, 548], nom: 'Le soleil' }, eau: { l: [880, 150], nom: 'L’eau' },
    pente: { l: [210, 120], nom: 'La pente' }, alentours: { l: [110, 470], nom: 'Les voisins' }, acces: { l: [690, 708], nom: 'Le chemin' }, arbres: { l: [240, 372], nom: 'Les arbres' }
  };
  function planTerrain(o) {
    o = o || {}; var hid = 'h' + (++uid), i = 0, s = '';
    s += '<svg class="plan plan-terrain' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 -20 1040 760" role="img" aria-label="Plan de masse d’un terrain type, avec ses courbes de niveau">' + defs(hid);
    var courbes = '';
    for (var k = 0; k < 9; k++) {
      var d = '';
      for (var x = -20; x <= 1060; x += 30) {
        var y = 40 + k * 78 + 26 * Math.sin(x / 170 + k * 0.55) + 14 * Math.sin(x / 83 + k * 1.3);
        d += (x === -20 ? 'M' : 'L') + x + ' ' + Math.round(y);
      }
      courbes += '<path class="tr courbe' + (k % 4 === 0 ? ' maitresse' : '') + '" pathLength="1" style="--i:' + (i++) + '" d="' + d + '"/>';
      if (k % 2 === 0) courbes += '<text class="alt" x="' + (60 + k * 16) + '" y="' + Math.round(34 + k * 78 + 26 * Math.sin((60 + k * 16) / 170 + k * 0.55) + 14 * Math.sin((60 + k * 16) / 83 + k * 1.3)) + '">' + (248 - k * 2) + '</text>';
    }
    s += '<g class="zones">' +
      '<path class="zone" data-z="pente" fill="url(#' + hid + ')" d="M0 0H1040V140H0Z"/>' +
      '<rect class="zone" data-z="maison" x="390" y="250" width="250" height="170" fill="url(#' + hid + ')"/>' +
      '<path class="zone" data-z="eau" fill="url(#' + hid + ')" d="M820 -20C860 120 790 220 860 360S990 560 960 740H1040V-20Z"/>' +
      '<path class="zone" data-z="alentours" fill="url(#' + hid + ')" d="M20 400H220V640H20Z"/>' +
      '<path class="zone" data-z="acces" fill="url(#' + hid + ')" d="M0 660H1040V740H0Z"/>' +
      '<path class="zone" data-z="arbres" fill="url(#' + hid + ')" d="M120 180H330V360H120Z"/>' +
      '<path class="zone" data-z="soleil" fill="url(#' + hid + ')" d="M930 330Q515 860 100 330L140 330Q515 790 890 330Z"/></g>';
    s += '<g class="courbes">' + courbes + '</g>';
    s += '<g class="eau-g"><path class="tr eau" pathLength="1" style="--i:' + (i++) + '" d="M840 -20C880 120 810 220 880 360S1010 560 980 740"/><path class="tr eau" pathLength="1" style="--i:' + (i++) + '" d="M852 -20C892 120 822 220 892 360S1022 560 992 740"/></g>';
    s += '<g class="chemin"><path class="tr fin" pathLength="1" style="--i:' + (i++) + '" d="M0 672C300 660 700 690 1040 668"/><path class="tr fin" pathLength="1" style="--i:' + (i++) + '" d="M0 712C300 700 700 730 1040 708"/>' +
      '<path class="tr fin pointille" pathLength="1" style="--i:' + (i++) + '" d="M600 410V680"/></g>';
    s += '<g class="voisins">' + meuble(rect(40, 430, 150, 110), i++) + meuble(rect(60, 560, 100, 64), i++) + meuble('M40 430L190 540M190 430L40 540', i++) + '</g>';
    var arbres = [[160, 220, 30], [230, 200, 24], [280, 260, 34], [180, 310, 22], [740, 120, 28], [690, 70, 20], [330, 90, 18], [760, 520, 26], [300, 520, 20]];
    s += '<g class="arbres">' + arbres.map(function (a) { return meuble(rond(a[0], a[1], a[2]) + rond(a[0], a[1], 2), i++); }).join('') + '</g>';
    s += '<g class="maison-g"><rect class="poche" x="400" y="260" width="230" height="150"/><path class="tr fin" pathLength="1" d="M400 260L470 335L560 335L630 260M470 335L400 410M560 335L630 410"/></g>';
    var heures = [8, 10, 12, 14, 16, 18];
    s += '<g class="soleil"><path class="tr course" pathLength="1" style="--i:' + (i++) + '" d="M930 330Q515 860 100 330"/>' + heures.map(function (h, j) {
      var t = (h - 6) / 14, x = (1 - t) * (1 - t) * 930 + 2 * (1 - t) * t * 515 + t * t * 100, y = (1 - t) * (1 - t) * 330 + 2 * (1 - t) * t * 860 + t * t * 330;
      return '<g class="h" style="--j:' + j + '"><circle cx="' + Math.round(x) + '" cy="' + Math.round(y) + '" r="5"/><text x="' + Math.round(x) + '" y="' + Math.round(y + 26) + '" text-anchor="middle">' + h + ' h</text></g>';
    }).join('') + '</g>';
    s += '<g class="noms">' + Object.keys(TERRAIN_Z).map(function (k) { var z = TERRAIN_Z[k]; return '<g class="nom" data-z="' + k + '"><text x="' + z.l[0] + '" y="' + z.l[1] + '" text-anchor="middle">' + e(z.nom.toUpperCase()) + '</text></g>'; }).join('') + '</g>';
    s += '<g class="reps">' + Object.keys(TERRAIN_Z).map(function (k) { var z = TERRAIN_Z[k]; return '<g class="rep" data-z="' + k + '" transform="translate(' + z.l[0] + ' ' + (z.l[1] - 40) + ')"><circle r="17"/><text y="6" text-anchor="middle"></text></g>'; }).join('') + '</g>';
    s += nord(990, 40);
    if (o.notes) s += '<g class="notes">' + o.notes + '</g>';
    return s + '</svg>';
  }
  function note(x, y, t, fx, fy, rot) {
    // une annotation au crayon, avec sa petite flèche vers ce qu'elle désigne
    return '<g class="note"' + (rot ? ' transform="rotate(' + rot + ' ' + x + ' ' + y + ')"' : '') + '><text x="' + x + '" y="' + y + '">' + e(t) + '</text>' +
      (fx != null ? '<path class="tr crayon" pathLength="1" d="M' + (x - 6) + ' ' + (y - 6) + 'Q' + Math.round((x + fx) / 2 - 20) + ' ' + Math.round((y + fy) / 2 - 20) + ' ' + fx + ' ' + fy + '"/>' : '') + '</g>';
  }

  /* ================= ce que l'on regarde, pièce par pièce ================= */
  var REGARD = {
    entree: { notes: ['premier regard', 'dégagée ?', 'lumière du jour'], t: (FS ? 'La porte d’entrée est la première chose que je regarde : ce qui l’encombre, ce que l’on voit en entrant, la façon dont on circule ensuite.' : 'Le seuil : par où l’on entre, ce que l’on voit d’abord, la lumière qui arrive, ce qui encombre le passage.') },
    sejour: { notes: ['où l’on s’assoit', 'soleil d’après-midi', 'on la traverse ?'], t: 'Là où l’on vit : la lumière de l’après-midi, la place du canapé et de la table, ce qui fait qu’on s’y attarde ou qu’on la traverse sans s’arrêter.' },
    cuisine: { notes: ['le passage', 'la lumière', 'les appareils'], t: 'Le passage entre la porte et le plan de travail, la lumière sur la table, la place des appareils.' },
    chambre: { notes: ['la tête du lit', 'vue sur la porte', 'derrière le mur ?'], t: (GEO && FS ? 'La place du lit et ce qui l’entoure : ce que l’on voit couché, la porte, la fenêtre, le mur derrière la tête, les appareils et les câbles proches.' : GEO ? 'La place du lit et ce qui l’entoure : le mur derrière la tête, ce qu’il y a de l’autre côté, les appareils et les câbles proches, le sol.' : 'La place du lit : ce que l’on voit couché, la porte, la fenêtre, le mur derrière soi, ce qui encombre.') },
    enfant: { notes: ['le lit', 'le bureau', 'ce qu’il voit'], t: 'Une chambre qui grandit avec l’enfant : la place du lit, le bureau, le coin pour jouer, ce qu’il voit en entrant. On la regarde avec vous, et avec lui.' },
    bureau: { notes: ['dos à la porte ?', 'lumière sur la table', 'les appareils'], t: 'Le poste de travail : la lumière sur la table, ce que l’on a dans le dos, la vue, les appareils et les câbles autour de soi.' },
    sdb: { notes: ['l’aération', 'la lumière'], t: 'L’aération, la lumière naturelle, et ce qui se trouve contre le mur d’une chambre.' },
    couloir: { notes: ['ce qui encombre', 'la circulation'], t: 'Ce qui relie les pièces : ce qui encombre, ce qui coupe le passage, ce qui circule bien.' }
  };
  var ORDRE_PIECES = ['entree', 'sejour', 'cuisine', 'couloir', 'chambre', 'enfant', 'bureau', 'sdb'];

  /* ================= le projet du visiteur ================= */
  var PROJETS = [
    ['achat', 'Achat', 'l’achat d’un lieu', 'Avant de signer : une visite à deux regards, pour savoir ce que vous achetez aussi en lumière, en circulation, en environnement.', 'c-achat'],
    ['construction', 'Construction', 'une construction', 'Avant le premier coup de pelle : le terrain, sa pente, son eau, son orientation, et la place de la maison sur le plan.', 'c-construction'],
    ['renovation', 'Rénovation', 'une rénovation', 'Quand on ouvre les murs : le bon moment pour repenser la place des pièces, la lumière et le choix des matières.', 'c-renovation'],
    ['enfant', 'Chambre d’enfant', 'une chambre d’enfant', 'Une chambre qui change avec l’âge : le lit, le bureau, ce qu’il y a autour, regardés avec vous.', 'c-enfant'],
    ['pro', 'Lieu professionnel', 'un lieu professionnel', 'Un cabinet, une boutique, un bureau : l’accueil, le poste de travail, le passage des clients.', 'c-pro']
  ];
  var LIEUX = [['maison', 'Maison', 'une maison'], ['appart', 'Appartement', 'un appartement'], ['terrain', 'Terrain', 'un terrain'], ['local', 'Local pro', 'un local professionnel']];
  var Z = {
    entree: 'l’entrée, le premier regard', sejour: 'le séjour et sa lumière', chambre: 'la chambre, la place du lit', enfant: 'la chambre de l’enfant', cuisine: 'la cuisine, le passage',
    couloir: 'le dégagement, la circulation', bureau: 'le bureau, le poste de travail', sdb: 'la salle d’eau', ext: 'les alentours : voisins, route, jardin', mitoyen: 'les murs mitoyens, le voisinage',
    maison: 'l’emplacement de la maison', soleil: 'la course du soleil', eau: 'l’eau : ruisseau, zones humides', pente: 'la pente et le sol', alentours: 'les voisins, ce qui entoure', acces: 'l’accès, le chemin', arbres: 'les arbres existants',
    accueil: 'l’accueil des clients', plateau: 'les postes de travail', reserve: 'la réserve', wc: 'les sanitaires'
  };
  var REG = {
    achat: { maison: ['entree', 'sejour', 'chambre', 'ext'], appart: ['entree', 'sejour', 'chambre', 'mitoyen'], terrain: ['maison', 'soleil', 'eau', 'alentours'], local: ['accueil', 'plateau', 'bureau'] },
    construction: { maison: ['ext', 'sejour', 'chambre'], appart: ['sejour', 'chambre', 'mitoyen'], terrain: ['pente', 'eau', 'soleil', 'maison', 'arbres'], local: ['accueil', 'plateau'] },
    renovation: { maison: ['sejour', 'cuisine', 'couloir', 'chambre'], appart: ['sejour', 'cuisine', 'couloir'], terrain: ['maison', 'soleil', 'eau'], local: ['accueil', 'plateau', 'bureau'] },
    enfant: { maison: ['enfant', 'couloir', 'sdb'], appart: ['enfant', 'couloir', 'mitoyen'], terrain: ['maison', 'soleil'], local: ['bureau'] },
    pro: { maison: ['bureau', 'entree', 'couloir'], appart: ['bureau', 'entree'], terrain: ['maison', 'acces', 'alentours'], local: ['accueil', 'plateau', 'bureau'] }
  };

  /* ================= les pages ================= */
  var PAGES = [
    ['etude', 'L’étude', '00'],
    ['deroule', 'Le déroulé', '01'],
    ['pieces', 'Pièce par pièce', '02'],
    ['terrain', 'Le terrain', '03'],
    ['compte-rendu', 'Le compte rendu', '04'],
    ['projet', 'Votre projet', '05']
  ];
  function lienProjet(p, t, cls) { return '<a class="' + (cls || 'lien') + '" href="#projet" data-projet="' + p + '">' + t + ' ' + FL + '</a>'; }
  var btTel = tel ? '<a class="bt" href="tel:' + telUrl(tel) + '">' + e(telFr(tel)) + '</a>' : '';

  /* ---------- 00 L'étude (accueil) ---------- */
  function pageEtude() {
    var dmax = H.classList.contains('disp-b') ? (GEANT.length > 1 ? 0.18 : 0.27) : H.classList.contains('disp-c') ? (GEANT.length > 1 ? 0.15 : 0.24) : (GEANT.length > 1 ? 0.18 : 0.27);
    var geant = '<h1 class="geant ajuste" data-max="' + dmax + '">' + GEANT.map(function (l) { return '<span class="ligne"><span>' + e(l) + '</span></span>'; }).join('') + '</h1>';
    var notesUne = note(190, -12, 'la place du lit ?', 260, 118) + note(560, 750, 'soleil de l’après-midi', 470, 690) + note(-30, 760, 'on entre par ici', 120, 700) + note(985, 330, 'lumière du matin', null, null, 90);
    var plan = '<div class="plan-une">' + planMaison({ cls: 'trace-auto', cotes: true, notes: notesUne }) + '</div>';
    var kicker = '<p class="kicker"><span>Dossier d’étude</span><span>N° 01</span><span>' + e(metier) + '</span>' + (ville ? '<span>' + e(ville) + '</span>' : '') + '</p>';
    var lede = '<p class="lede">J’étudie votre maison, votre appartement ou votre terrain, pièce par pièce : avant un achat, une construction, une rénovation' + (aVille ? ', ' + e(aVille) + ' et autour' : '') + '.</p>';
    var actions = '<p class="actions"><a class="bt plein" href="#projet">Décrire mon projet</a>' + btTel + '</p>';
    var nomRevue = '<p class="nom-revue">' + e(nom) + '</p>';
    var une;
    if (H.classList.contains('disp-b')) {
      une = '<section class="une une-b"><div class="une-txt">' + kicker + nomRevue + geant + lede + actions + '</div>' +
        '<div class="une-photo"><div class="cadre rev-photo vu-auto">' + photo('une', 'Lumière sur un mur', '(max-width: 900px) 100vw, 52vw', true) + '</div>' +
        '<div class="calque-pose">' + planMaison({ cls: 'trace-auto', petit: true, nu: true }) + '<span class="calque-leg">Calque n° 1 : le plan de la maison</span></div></div></section>';
    } else if (H.classList.contains('disp-c')) {
      une = '<section class="une une-c"><div class="planche"><div class="planche-plan">' + plan + '</div><div class="cartouche">' + kicker +
        '<dl><dt>Étude</dt><dd>' + e(nom) + '</dd><dt>Métier</dt><dd>' + e(metier) + '</dd>' + (ville ? '<dt>Lieu</dt><dd>' + e(ville) + (F.cp ? ' (' + e(F.cp) + ')' : '') + '</dd>' : '') +
        '<dt class="opt">Planche</dt><dd class="opt">00, l’accueil</dd><dt>Date</dt><dd>' + dateTxt + '</dd></dl>' + lede + actions + '</div></div>' + geant + '</section>';
    } else {
      une = '<section class="une une-a"><div class="une-gauche">' + kicker + geant + '<div class="une-txt">' + nomRevue + lede + actions + '</div></div>' + plan + '</section>';
    }
    var intro = GEO && FS ? 'La géobiologie regarde le lieu lui-même : son sol, l’eau qui passe dessous, ses matériaux, ce qui l’entoure. Le feng shui, art traditionnel venu de Chine, regarde la façon dont il est orienté, traversé et habité : l’entrée, la circulation, la place des meubles, la lumière.'
      : GEO ? 'La géobiologie est une pratique traditionnelle qui s’intéresse au lieu lui-même : son sol, l’eau qui passe dessous, son orientation, ses matériaux, ce qui l’entoure.'
        : 'Le feng shui est un art traditionnel venu de Chine. Il regarde la façon dont un lieu est orienté, traversé et habité : l’entrée, la circulation, la place des meubles, la lumière.';
    var s2 = '<section class="bloc ce-que"><p class="rubrique"><span>§ 1</span> Ce que c’est</p>' + titre('Un regard posé sur un lieu, pièce par pièce.', 'grand') +
      '<div class="colonnes"><p class="lettrine">' + intro + '</p><p>Je viens chez vous, je regarde, je note. Puis je vous laisse un compte rendu écrit, avec le plan annoté et des conseils d’aménagement simples, du plus facile au plus engageant. Vous restez libre de les suivre.</p>' +
      '<p class="exergue">« On se sent bien dans une pièce, ou pas. L’étude cherche à comprendre pourquoi. »</p></div></section>';
    var ordre = PROJETS.slice();
    var poids = { achat: spe.indexOf('maison') >= 0, construction: spe.indexOf('terrain') >= 0, enfant: spe.indexOf('chambre') >= 0, pro: spe.indexOf('commerce') >= 0 || spe.indexOf('bureau') >= 0 };
    ordre.sort(function (a, b) { return (poids[b[0]] ? 1 : 0) - (poids[a[0]] ? 1 : 0); });
    var s3 = '<section class="bloc cas"><p class="rubrique"><span>§ 2</span> Quand faire appel à moi</p>' + titre('Cinq raisons d’ouvrir une étude.', 'grand') + '<ol class="index">' +
      ordre.map(function (p, j) {
        return '<li class="rev"><a href="#projet" data-projet="' + p[0] + '"><span class="no">' + ['I', 'II', 'III', 'IV', 'V'][j] + '</span><span class="mot">' + p[1] + '</span><span class="txt">' + p[3] + '<span class="go">Préparer ma demande ' + FL + '</span></span>' +
          '<span class="vignette">' + photo(p[4], p[1], '(max-width: 900px) 90vw, 26vw') + '</span></a></li>';
      }).join('') + '</ol></section>';
    var s4 = '<section class="bloc pleine">' + fig('fig', 'La lumière d’un après-midi : ce qu’une étude apprend à voir.', 'fig-pleine para', '100vw') + '</section>';
    var galerie;
    if (vos.length) {
      galerie = '<section class="bloc galerie"><p class="rubrique"><span>§ 3</span> En images</p>' + titre('Des lieux que j’ai regardés.', 'grand') + '<div class="mosaique m' + Math.min(vos.length, 6) + '">' +
        vos.slice(0, 12).map(function (v, j) { return '<figure class="rev-photo' + (v.h > v.l ? ' haute' : '') + '"><div class="cadre"><img class="vos" src="' + e(v.f) + '" alt="Photo de ' + e(nom) + '" loading="lazy" decoding="async"></div><figcaption><span class="fn">Pl. ' + (j + 1) + '</span></figcaption></figure>'; }).join('') + '</div></section>';
    } else {
      galerie = '<section class="bloc galerie vide"><p class="rubrique"><span>§ 3</span> En images</p>' + titre('Des lieux que j’ai regardés.', 'grand') + '<div class="attente">' +
        ['Ici, une photo de visite', 'Ici, un relevé, un plan annoté', 'Ici, un lieu que vous avez étudié'].map(function (t, j) { return '<div class="cadre-vide rev"><span class="fn">Pl. ' + (j + 1) + '</span>' + ici(t) + '</div>'; }).join('') + '</div></section>';
    }
    var secteur = communes.length ? e(ville) + ', ' + communes.map(e).join(', ') + (F.dans ? ', et ailleurs ' + e(F.dans) : '') : ville ? e(ville) + ' et ses alentours. ' + ici('Ici, les communes où vous vous déplacez') : ici('Ici, les communes où vous vous déplacez');
    var s5 = '<section class="bloc qui"><p class="rubrique"><span>§ 4</span> Qui mène l’étude</p><div class="qui-g"><div>' +
      titre(prenom ? prenom + ', ' + e(nom) : e(nom), 'grand') +
      (F.description ? '<blockquote class="rev">« ' + e(F.description) + ' »</blockquote>' : '<p class="rev">' + ici('Ici, votre parcours en quelques lignes : comment vous êtes venu' + (fem ? 'e' : '') + ' à ce métier, ce que vous aimez dans une visite, vos formations.') + '</p>') +
      '<table class="releve rev"><tr><th>Métier</th><td>' + e(metier) + '</td></tr><tr><th>Secteur</th><td>' + secteur + '</td></tr>' +
      (F.creation ? '<tr><th>Depuis</th><td>' + e(F.creation) + '</td></tr>' : '') + (tel ? '<tr><th>Téléphone</th><td><a href="tel:' + telUrl(tel) + '">' + e(telFr(tel)) + '</a></td></tr>' : '') +
      (mail ? '<tr><th>Mail</th><td><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></td></tr>' : '') + '</table></div>' + fig('qui', 'La boussole, l’outil de chaque visite.', 'fig-qui', '(max-width: 900px) 90vw, 34vw') + '</div></section>';
    return une + s2 + s3 + s4 + galerie + s5;
  }

  /* ---------- 01 Le déroulé ---------- */
  function pageDeroule() {
    var ch = function (n, t) { return '<p class="chap"><span class="chap-n">' + n + '</span><span class="chap-t">' + t + '</span></p>'; };
    var o = '<section class="ouverture"><p class="rubrique"><span>01</span> Le déroulé</p>' + titre('De votre appel au compte rendu, cinq temps.', 'geant-t', 'h1') +
      '<ol class="sommaire-ch">' + ['L’écoute', 'La visite', 'La lecture', 'Le compte rendu', 'Les conseils'].map(function (t, j) { return '<li><a href="#ch-' + (j + 1) + '"><span>' + (j + 1) + '</span>' + t + '</a></li>'; }).join('') + '</ol></section>';
    var c1 = '<section class="bloc ch ch1" id="ch-1"><div class="numeral" aria-hidden="true">1</div><div>' + ch('Chapitre 1', 'Au téléphone') + titre('L’écoute.', 'grand') +
      '<p class="rev">Vous m’appelez, vous me racontez le lieu et ce qui vous amène. Je pose quelques questions, et l’on voit ensemble si une visite a du sens. Si je ne suis pas la bonne personne pour votre projet, je vous le dis.</p></div>' +
      '<div class="carnet rev"><p class="carnet-t">Ce que je demande souvent</p><ul><li>Depuis quand y vivez-vous ?</li><li>Quelles pièces vous plaisent, lesquelles moins ?</li><li>Avez-vous un plan, même dessiné à la main ?</li><li>Des travaux en vue ?</li></ul></div>' +
      fig('d-ecoute', 'Les notes du premier appel.', 'fig-petite', '(max-width: 900px) 90vw, 24vw') + '</section>';
    var c2 = '<section class="bloc ch ch2" id="ch-2">' + fig('d-visite', 'Sur place, on fait d’abord le tour ensemble.', 'fig-pleine para', '100vw') +
      '<div class="ch2-txt"><div>' + ch('Chapitre 2', 'Sur place') + titre('La visite.', 'grand') + '</div><div class="colonnes"><p class="rev">Je prends le temps. On fait le tour ensemble : vous me montrez, vous me racontez. Puis je regarde ' + seul + ', pièce par pièce, avec une boussole, un plan, un carnet' + (GEO ? ', et mes appareils de mesure' : '') + '.</p>' +
      '<p class="rev">Rien n’est déplacé sans vous. ' + ici('Ici, la durée habituelle de vos visites') + '</p></div></div></section>';
    var c3 = '<section class="bloc ch ch3" id="ch-3"><div class="ch3-txt">' + ch('Chapitre 3', 'Pièce par pièce, puis dehors') + titre('La lecture.', 'grand') +
      '<p class="rev">L’entrée, là où l’on vit, là où l’on dort, là où l’on travaille. Puis le terrain : la pente, l’eau, le soleil, ce qui entoure. Chaque chose est notée sur le plan.</p><ol class="lecture-liste">' +
      ORDRE_PIECES.map(function (k, j) { return '<li data-z="' + k + '"><span>' + (j + 1) + '</span>' + PIECES[k].nom + '</li>'; }).join('') + '</ol>' +
      '<p><a class="lien" href="#pieces">Voir pièce par pièce ' + FL + '</a></p></div><div class="ch3-plan">' + planMaison({ cls: 'trace-vu lecture', petit: true }) + '</div></section>';
    var c4 = '<section class="bloc ch ch4" id="ch-4">' + fig('d-cr', 'Le plan annoté, rendu avec le compte rendu.', 'fig-haute', '(max-width: 900px) 90vw, 40vw') + '<div>' + ch('Chapitre 4', 'Par écrit') + titre('Le compte rendu.', 'grand') +
      '<p class="rev">Quelques jours après, vous recevez un document écrit : ce que j’ai vu, pièce par pièce, le plan annoté, et les conseils classés. Un document à garder, à relire, à montrer à votre architecte ou à votre artisan.</p>' +
      '<p class="rev">' + ici('Ici, le délai d’envoi de votre compte rendu') + '</p><p><a class="lien" href="#compte-rendu">Voir un compte rendu ' + FL + '</a></p></div></section>';
    var c5 = '<section class="bloc ch ch5" id="ch-5">' + ch('Chapitre 5', 'Ce qui reste') + '<p class="citation t-rev"><span class="m"><span>Déplacer</span></span> <span class="m"><span>un</span></span> <span class="m"><span>lit.</span></span> <span class="m"><span>Dégager</span></span> <span class="m"><span>une</span></span> <span class="m"><span>entrée.</span></span> <span class="m"><span>Laisser</span></span> <span class="m"><span>entrer</span></span> <span class="m"><span>le</span></span> <span class="m"><span>jour.</span></span></p>' +
      '<div class="ch5-bas"><div><p class="rev">Les conseils vont du plus simple au plus engageant. Souvent, les plus utiles ne coûtent rien. Vous choisissez ce que vous faites, et quand.</p><p class="suite">' + lienProjet('achat', 'Préparer ma demande', 'bt plein') + '</p></div>' + fig('d-conseils', 'Laisser entrer le jour : souvent, tout commence là.', 'fig-moy', '(max-width: 900px) 90vw, 40vw') + '</div></section>';
    return o + c1 + c2 + c3 + c4 + c5;
  }

  /* ---------- 02 Pièce par pièce ---------- */
  function pagePieces() {
    var o = '<section class="ouverture"><p class="rubrique"><span>02</span> Pièce par pièce</p>' + titre('Touchez une pièce : le calque se pose.', 'geant-t', 'h1') +
      '<p class="lede rev">Sur chaque pièce, mes notes : ce que je regarde, et pourquoi. Le plan est celui d’une maison type ; lors de l’étude, c’est le vôtre.</p></section>';
    var boutons = ORDRE_PIECES.map(function (k, j) { return '<button type="button" class="puce" data-z="' + k + '"><span>' + (j + 1) + '</span>' + PIECES[k].nom + '</button>'; }).join('');
    var inter = '<section class="bloc table-lumineuse"><div class="tl-plan">' + planMaison({ cls: 'trace-vu interactif', cibles: true, cotes: true }) + '</div>' +
      '<div class="tl-panneau"><div class="puces" role="group" aria-label="Choisir une pièce">' + boutons + '</div><div class="fiche-piece" aria-live="polite"></div></div></section>';
    var choix = ['entree', spe.indexOf('chambre') >= 0 ? 'enfant' : 'chambre', (spe.indexOf('bureau') >= 0 || spe.indexOf('commerce') >= 0) ? 'bureau' : 'sejour'];
    if (choix[2] === 'bureau' && choix.indexOf('sejour') < 0) choix.splice(1, 0, 'sejour');
    var planches = choix.map(function (k, j) {
      var p = PIECES[k], r = p.r, vb = (r[0] - 30) + ' ' + (r[1] - 30) + ' ' + (r[2] + 60) + ' ' + (r[3] + 60);
      var extrait = planMaison({ cls: 'trace-vu extrait', petit: true }).replace('viewBox="-40 -48 1090 820"', 'viewBox="' + vb + '"').replace('<g class="nom" data-z="' + k + '"', '<g class="nom actif" data-z="' + k + '"');
      return '<section class="bloc planche-piece pp' + (j % 2) + '"><div class="pp-entete"><span class="fn">Planche 2.' + (j + 1) + '</span>' + titre(p.nom + '.', 'grand') + '</div>' +
        '<div class="pp-extrait">' + extrait + '<p class="pp-notes">' + REGARD[k].notes.map(function (n) { return '<span>' + e(n) + '</span>'; }).join('') + '</p></div>' +
        fig('p-' + k, p.nom + ' : ' + REGARD[k].notes[0] + (/[?!.]$/.test(REGARD[k].notes[0]) ? '' : '.'), 'pp-photo', '(max-width: 900px) 90vw, 42vw') + '<p class="pp-txt rev">' + REGARD[k].t + '</p></section>';
    }).join('');
    var pro = '';
    if (spe.indexOf('commerce') >= 0 || spe.indexOf('bureau') >= 0) {
      pro = '<section class="bloc planche-piece pp-local"><div class="pp-entete"><span class="fn">Planche 2.' + (choix.length + 1) + '</span>' + titre('Un lieu professionnel.', 'grand') + '</div>' +
        '<div class="pp-extrait">' + planLocal({ cls: 'trace-vu', petit: true }) + '</div>' + fig('p-local', 'Un cabinet, une boutique, un bureau.', 'pp-photo', '(max-width: 900px) 90vw, 42vw') +
        '<p class="pp-txt rev">Un cabinet, une boutique, un bureau : l’accueil des clients, le passage, la place de chaque poste de travail, la lumière sur les tables. ' + lienProjet('pro', 'Une étude pour mon local') + '</p></section>';
    }
    return o + inter + planches + pro;
  }

  /* ---------- 03 Le terrain ---------- */
  function pageTerrain() {
    var o = '<section class="ouverture"><p class="rubrique"><span>03</span> Le terrain</p>' + titre('Ce qui entoure compte autant que ce qui est dedans.', 'geant-t', 'h1') + '</section>';
    var notesT = note(700, 470, 'le soleil passe au sud', 640, 560) + note(560, 40, 'un ruisseau en contrebas', 820, 80) + note(20, 30, 'ça monte vers le nord', null, null);
    var legende = [['pente', 'La pente et le sol'], ['eau', 'L’eau'], ['soleil', 'La course du soleil'], ['arbres', 'Les arbres'], ['alentours', 'Les voisins'], ['acces', 'Le chemin'], ['maison', 'La place de la maison']];
    var masse = '<section class="bloc masse"><div class="masse-plan">' + planTerrain({ cls: 'trace-vu', notes: notesT }) + '</div><div class="masse-leg"><p class="fn">Plan de masse, terrain type</p><ol>' +
      legende.map(function (l, j) { return '<li><button type="button" data-z="' + l[0] + '"><span>' + String.fromCharCode(65 + j) + '</span>' + l[1] + '</button></li>'; }).join('') + '</ol><p class="petit">Touchez une ligne : la zone se hachure sur le plan.</p></div></section>';
    var rel = [
      ['Orientation', 'Où se lève et se couche le soleil, été comme hiver.', 'Pour savoir quelles pièces auront la lumière, et à quelle heure.'],
      ['Pente', 'Le relief, le sens de l’écoulement, la nature du sol.', 'Pour savoir où l’eau de pluie va, et où poser la maison.'],
      ['Eau', 'Ruisseaux, sources, zones humides, puits.', GEO ? 'La géobiologie y attache une attention particulière, depuis toujours.' : 'Le feng shui la regarde comme un élément du paysage.'],
      ['Alentours', 'Voisins, route, lignes électriques, ce qui se voit et s’entend.', 'Ce qu’on ne voit pas toujours le jour de la visite.'],
      ['Végétation', 'Les arbres en place, les haies, l’ombre qu’ils donnent.', 'Pour les garder, et s’en servir.'],
      ['Accès', 'Le chemin, l’arrivée, la première vue sur la maison.', 'Parce qu’on arrive chez soi tous les jours.']
    ];
    var tableau = '<section class="bloc releves"><p class="rubrique"><span>§</span> Relevé de terrain</p>' + titre('Six choses que je note dehors.', 'grand') +
      '<table class="releve grand-tab"><thead><tr><th>Relevé</th><th>Ce que je regarde</th><th>Pourquoi</th></tr></thead><tbody>' +
      rel.map(function (r, j) { return '<tr class="rev"><th><span class="fn">T.' + (j + 1) + '</span> ' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</tbody></table></section>';
    var trio = '<section class="bloc trio">' + fig('t-pente', 'La pente, lue avant de construire.', '', '(max-width: 900px) 90vw, 30vw') + fig('t-eau', 'L’eau qui passe, en surface ou non.', 'decale', '(max-width: 900px) 90vw, 30vw') + fig('t-arbres', 'Les arbres déjà là.', '', '(max-width: 900px) 90vw, 30vw') + '</section>';
    var avant = '<section class="bloc avant">' + fig('t-une', 'Le terrain vu d’en haut : tout commence là.', 'fig-haute', '(max-width: 900px) 90vw, 44vw') + '<div><p class="rubrique"><span>§</span> Avant de construire</p>' + titre('Le meilleur moment, c’est avant le plan.', 'grand') +
      '<p class="rev">Une étude de terrain se fait idéalement avant de dessiner la maison : on regarde ensemble où la poser, comment l’orienter, ce qu’il faut garder. Le compte rendu se lit ensuite plan en main, avec votre architecte ou votre constructeur.</p>' +
      '<p>' + lienProjet('construction', 'Préparer une étude de terrain', 'bt plein') + '</p></div></section>';
    return o + masse + tableau + trio + avant;
  }

  /* ---------- 04 Le compte rendu ---------- */
  function pageCR() {
    var o = '<section class="ouverture"><p class="rubrique"><span>04</span> Le compte rendu</p>' + titre('Un document écrit, que vous gardez.', 'geant-t', 'h1') + '</section>';
    var notesCR = note(80, 30, '1', null, null) + '';
    var doc = '<section class="bloc facsimile"><div class="feuille rev"><div class="f-tete"><p class="fn">Compte rendu d’étude</p><p class="f-titre">' + e(nom) + '</p><p class="f-meta"><span>Lieu : maison, ' + e(ville || 'votre commune') + '</span><span>Visite : ' + ici('la date de visite') + '</span></p></div>' +
      '<div class="fs-plan">' + planMaison({ cls: 'trace-vu cr-plan', petit: true, nu: true }) + '</div>' +
      '<div class="f-corps"><p class="f-h">1. Ce que j’ai vu</p><span class="ligne-t" style="--w:96%"></span><span class="ligne-t" style="--w:88%"></span><span class="ligne-t" style="--w:92%"></span><span class="ligne-t" style="--w:61%"></span>' +
      '<p class="f-h">2. Les conseils</p><ol class="f-main"><li>dégager l’entrée (le meuble à chaussures ?)</li><li>essayer le lit contre le mur plein</li><li>un rideau léger côté ouest</li></ol>' +
      '<p class="f-h">3. Pour plus tard</p><span class="ligne-t" style="--w:84%"></span><span class="ligne-t" style="--w:47%"></span></div><p class="f-pied">Page 1 sur ' + ici('…') + '</p></div>' +
      '<div class="fac-txt"><p class="rubrique"><span>§</span> Ce que vous recevez</p>' + titre('Le plan annoté, ce que j’ai vu, et des conseils classés.', 'grand') +
      '<ul class="tirets rev"><li>Le plan de votre lieu, avec mes notes pièce par pièce.</li><li>Ce que j’ai observé, écrit simplement, sans jargon.</li><li>Des conseils classés : à faire tout de suite, à essayer, pour plus tard.</li></ul><p class="rev">' + ici('Ici, le délai d’envoi et la forme du compte rendu (papier, PDF)') + '</p></div></section>';
    var mots = [
      ['Déplacer', 'Un lit, un bureau, un canapé : souvent, quelques dizaines de centimètres suffisent.', 'm-bois'],
      ['Dégager', 'Une entrée, un couloir, un dessus d’armoire : ce qui encombre le passage.', 'm-chaux'],
      ['Éclairer', 'Laisser entrer le jour, choisir une lampe, une couleur de mur.', 'm-lumiere'],
      ['Choisir', 'Une matière pour un sol, un enduit, un rideau : bois, pierre, chaux, lin.', 'm-pierre'],
      ['Garder', 'Ce qui va bien. Une étude dit aussi ce qu’il ne faut surtout pas changer.', 'm-lin']
    ];
    var conseils = '<section class="bloc mots"><p class="rubrique"><span>§</span> Les conseils, en cinq verbes</p>' + mots.map(function (m, j) {
      return '<div class="mot-l"><p class="mot-g" aria-hidden="false">' + m[0] + '</p><div class="mot-d"><span class="fn">C.' + (j + 1) + '</span><p>' + m[1] + '</p></div><div class="mot-ph">' + photo(m[2], m[0], '(max-width: 900px) 40vw, 16vw') + '</div></div>';
    }).join('') + '</section>';
    var faq = [
      ['Combien de temps dure une visite ?', ici('Ici, la durée habituelle de vos visites.') + ' Elle dépend de la taille du lieu, et du terrain s’il y en a un.'],
      ['Faut-il être présent ?', 'Oui, au moins au début : c’est vous qui connaissez le lieu. On fait le tour ensemble, puis je prends le temps de regarder chaque pièce.'],
      ['Que dois-je préparer ?', 'Un plan si vous en avez un (même dessiné à la main), vos questions, et l’accès à toutes les pièces, garage et grenier compris.'],
      ['Faut-il tout changer ?', 'Non. Les conseils vont du plus simple (déplacer, dégager) au plus engageant (des travaux). Vous choisissez.'],
      ['Est-ce une science ?', 'Non. ' + nomPratique + ' ' + sontPratiques + '. Une étude ne remplace ni un avis médical, ni un diagnostic technique du bâtiment (structure, humidité, électricité).'],
      ['Et les tarifs ?', ici('Ici, vos tarifs : une maison, un appartement, un terrain, un lieu professionnel.')],
      ['Jusqu’où vous déplacez-vous ?', communes.length ? e(ville) + ', ' + communes.map(e).join(', ') + (F.dans ? ', et ailleurs ' + e(F.dans) + ' sur demande.' : '.') : ici('Ici, votre secteur de déplacement.')]
    ];
    var q = '<section class="bloc questions"><p class="rubrique"><span>§</span> Questions</p>' + titre('Ce qu’on me demande souvent.', 'grand') + '<dl class="qr">' + faq.map(function (x) { return '<div class="rev"><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl></section>';
    return o + doc + conseils + q;
  }

  /* ---------- 05 Votre projet ---------- */
  function pageProjet() {
    var o = '<section class="ouverture court"><p class="rubrique"><span>05</span> Votre projet</p>' + titre('Dites-moi ce que vous préparez.', 'geant-t', 'h1') +
      '<p class="lede rev">Choisissez votre projet et votre lieu : le plan montre ce que je regarderai, et je vous réponds pour fixer la visite.</p></section>';
    var f = '<section class="bloc demande"><form class="formulaire" id="form-projet" novalidate>' +
      '<fieldset class="f-projet"><legend><span class="fn">A</span> Le projet</legend><div class="choix-mots">' + PROJETS.map(function (p, j) { return '<label><input type="radio" name="projet" value="' + p[0] + '"' + (j ? '' : ' checked') + '><span>' + p[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<fieldset class="f-lieu"><legend><span class="fn">B</span> Le lieu</legend><div class="choix-mots petits">' + LIEUX.map(function (l, j) { return '<label><input type="radio" name="lieu" value="' + l[0] + '"' + (j ? '' : ' checked') + '><span>' + l[1] + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<div class="f-plan"><div class="dp-tete"><span class="fn">Calque</span><span id="dp-titre"></span></div><div class="dp-plan" id="dp-plan"></div><ol class="dp-liste" id="dp-liste"></ol></div>' +
      '<fieldset class="f-precis"><legend><span class="fn">C</span> Quelques précisions</legend><div class="champs">' +
      '<label class="ch-c"><span>Commune du lieu</span><input name="commune" autocomplete="address-level2" placeholder="' + e(communes[0] || ville || 'Votre commune') + '"></label>' +
      '<label class="ch-s"><span>Surface (m²)</span><input name="surface" inputmode="numeric" placeholder="environ"></label>' +
      '<label class="ch-q"><span>Quand</span><select name="quand"><option value="">Pas pressé</option><option>Dès que possible</option><option>Dans le mois</option><option>Avant une date précise (signature, travaux)</option><option>Je me renseigne</option></select></label>' +
      '<label class="ch-p"><span>Votre prénom</span><input name="prenom" autocomplete="given-name"></label>' +
      '<label class="ch-m"><span>Ce que vous voulez ajouter</span><textarea name="mot" rows="3" placeholder="Une pièce qui vous pose question, un projet de travaux…"></textarea></label></div></fieldset>' +
      '<div class="f-envoi"><p class="fn">La demande</p><pre class="message" id="message" aria-live="polite"></pre><p class="boutons">' +
      (mobile ? '<a class="bt plein" id="e-sms" href="sms:' + telUrl(mobile) + '">Envoyer par SMS</a>' : (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">Appeler le ' + e(telFr(tel)) + '</a>' : '')) +
      (mail ? '<a class="bt' + (mobile ? '' : ' plein') + '" id="e-mail" href="mailto:' + e(mail) + '">Envoyer par mail</a>' : '') +
      '<button type="button" class="bt" id="e-copie">Copier le message</button></p><p class="petit">Le message s’ouvre sur votre téléphone, prêt à partir.</p></div></form></section>';
    return o + f;
  }

  /* ================= la page entière ================= */
  var htmlPages = { etude: pageEtude(), deroule: pageDeroule(), pieces: pagePieces(), terrain: pageTerrain(), 'compte-rendu': pageCR(), projet: pageProjet() };
  var nav = PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page="' + p[0] + '"><span class="no">' + p[2] + '</span>' + p[1] + '</a></li>'; }).join('');
  var croix = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 0V40M0 20H40" /><circle cx="20" cy="20" r="9"/></svg>';
  var credits = (F.credits || []).join(', ');
  var proposees = [FS && !GEO ? 'Le feng shui expliqué' : GEO && !FS ? 'La géobiologie expliquée' : 'Géobiologie et feng shui, expliqués', 'Vos tarifs', 'Avant de construire', 'Commerces et bureaux', 'Carnet d’études', 'Ateliers et conférences', 'Ils m’ont ouvert leur porte'];
  document.body.insertAdjacentHTML('afterbegin',
    '<a class="evite" href="#contenu">Aller au contenu</a>' +
    '<div class="apercu"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' + KZ + '</div>' +
    '<header class="tete"><a class="masthead" href="#etude" data-page="etude"><span class="mh-nom">' + e(nom) + '</span><span class="mh-sous">' + e(metier) + (ville ? ' · ' + e(ville) : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages"><ol>' + nav + '</ol></nav><a class="bt plein bt-tete" href="#projet">Votre projet</a><button class="bt-menu" type="button" id="bt-menu" aria-expanded="false" aria-controls="sommaire">Sommaire</button></header>' +
    '<div class="sommaire" id="sommaire" aria-hidden="true"><p class="fn">Sommaire</p><ol>' + nav + '</ol><p class="som-bas">' + (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">' + e(telFr(tel)) + '</a>' : '') + KZ + '</p></div>' +
    '<div class="calque" id="calque" aria-hidden="true"><span class="cx c1">' + croix + '</span><span class="cx c2">' + croix + '</span><span class="cx c3">' + croix + '</span><span class="cx c4">' + croix + '</span>' +
    '<svg class="calque-trait" viewBox="0 0 1000 100" preserveAspectRatio="none"><path pathLength="1" d="M0 70 C200 60 300 20 500 40 S800 80 1000 30"/></svg><p class="c-num"></p><p class="c-titre"></p></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '" id="page-' + p[0] + '">' + htmlPages[p[0]] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-haut"><p class="pied-grand">Votre site peut avoir autant de pages que vous voulez.</p><div class="pied-cols"><div><p class="fn">Ce numéro</p><ol class="pied-som">' +
    PAGES.map(function (p) { return '<li><a href="#' + p[0] + '"><span class="no">' + p[2] + '</span>' + p[1] + '</a></li>'; }).join('') + '</ol></div><div><p class="fn">Des pages à ajouter</p><ul class="pied-plus">' +
    proposees.map(function (t) { return '<li><span>+</span>' + e(t) + '</li>'; }).join('') + '</ul></div><div><p class="fn">Contact</p><p class="pied-contact"><b>' + e(nom) + '</b><br>' + e(metier) + (ville ? '<br>' + e(ville) : '') +
    (tel ? '<br><a href="tel:' + telUrl(tel) + '">' + e(telFr(tel)) + '</a>' : '') + (mail ? '<br><a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + (F.siret ? '<br>Siret ' + e(F.siret) : '') + '</p></div></div></div>' +
    '<div class="pied-bas"><p class="mention">' + nomPratique + ' ' + sontPratiques + ', non scientifique' + (pratique === 'les-deux' ? 's' : '') + ' : une étude ne remplace ni un avis médical, ni un diagnostic technique du bâtiment.' +
    (credits ? ' Photos d’illustration, à remplacer par les vôtres : ' + e(credits) + ' (Pexels).' : '') + '</p>' +
    '<p class="kz-bas">' + KZ + '<span>Cette maquette vous plaît ? Répondez simplement au message.</span></p></div></footer>');

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function allerA(el) {
    var y = el.getBoundingClientRect().top + window.pageYOffset - ($('.tete').offsetHeight + 16);
    if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo(0, y);
  }

  // Le mot géant tient toujours exactement dans sa largeur (jamais coupé), et jamais plus haut qu'une part de l'écran.
  function ajuster() {
    $$('.ajuste').forEach(function (el) {
      var spans = $$('.ligne > span', el);
      el.style.fontSize = '100px';
      var w = 0; spans.forEach(function (s) { w = Math.max(w, s.getBoundingClientRect().width); });
      var dispo = el.clientWidth, max = parseFloat(el.getAttribute('data-max') || '0.4') * window.innerHeight;
      if (window.innerWidth < 700) max = window.innerHeight * 0.3;
      var fs = Math.min(100 * dispo / Math.max(w, 1) * 0.985, max / 0.8);
      el.style.fontSize = Math.max(28, Math.floor(fs)) + 'px';
      // Accueil en deux colonnes : si la colonne du titre dépasse l'écran (écran bas), le titre rétrécit pour que tout tienne.
      var une = el.closest('.une-a, .une-b');
      if (une && window.innerWidth > 1000) {
        var col = el.parentElement, kids = col.children, haut = kids[0].getBoundingClientRect().top, bas = kids[kids.length - 1].getBoundingClientRect().bottom;
        var dispoH = window.innerHeight - (une.getBoundingClientRect().top + window.scrollY) - 56, trop = (bas - haut) - dispoH, th = el.getBoundingClientRect().height;
        if (trop > 0 && th > 0) el.style.fontSize = Math.max(28, Math.floor(parseFloat(el.style.fontSize) * Math.max(0.6, (th - trop) / th))) + 'px';
      }
    });
  }
  ajuster();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
  var tRes;
  window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajuster(); mesurer(); }, 150); });

  // Apparitions : un seul observateur pour tout ce qui arrive avec le défilement.
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
  function observer(racine) { $$('.t-rev, .rev, .rev-photo, .trace-vu, .feuille, .citation', racine).forEach(function (el) { if (!el.classList.contains('vu')) io.observe(el); }); }

  // Les cinq verbes se remplissent d'encre quand ils passent au milieu de l'écran.
  var ioMots = new IntersectionObserver(function (es) { es.forEach(function (en) { en.target.classList.toggle('plein', en.isIntersecting); }); }, { rootMargin: '-42% 0px -42% 0px' });
  $$('.mot-l').forEach(function (el) { ioMots.observe(el); });

  // Parallaxe douce des grandes photos : positions mesurées une fois (et au redimensionnement), jamais dans le défilement.
  var paras = [];
  function mesurer() {
    paras = $$('.page.active .para .cadre img').map(function (img) {
      var c = img.parentNode, r = c.getBoundingClientRect();
      return { img: img, haut: r.top + window.pageYOffset, h: r.height };
    });
  }
  var prevY = -1;
  function boucle() {
    var y = window.pageYOffset;
    if (y !== prevY && !calme) {
      prevY = y; var vh = window.innerHeight;
      for (var i = 0; i < paras.length; i++) {
        var p = paras[i], d = (p.haut + p.h / 2) - (y + vh / 2);
        if (Math.abs(d) < vh * 1.4) p.img.style.transform = 'translate3d(0,' + (d * -0.08).toFixed(1) + 'px,0) scale(1.14)';
      }
    }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);

  /* ---------- les pages et le calque ---------- */
  var calqueEl = $('#calque'), pageActive = null, enCours = false;
  function pageDe(hash) {
    var id = (hash || '').replace('#', '');
    if (!id) return { page: 'etude' };
    for (var i = 0; i < PAGES.length; i++) if (PAGES[i][0] === id) return { page: id };
    var el = document.getElementById(id);
    if (el) { var pg = el.closest('.page'); if (pg) return { page: pg.getAttribute('data-page'), cible: el }; }
    return { page: 'etude' };
  }
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('.nav a, .sommaire a').forEach(function (a) { a.classList.toggle('ici-page', a.getAttribute('data-page') === id); if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    pageActive = id;
    var pg = $('.page.active');
    observer(pg);
    ajuster();
    setTimeout(mesurer, 60);
    if (id === 'projet') dessinerProjet(true);
  }
  function changer(hash, sansCalque) {
    var d = pageDe(hash);
    fermerSommaire();
    if (d.page === pageActive) { if (d.cible) allerA(d.cible); else allerA($('#contenu')); return; }
    if (calme || sansCalque) { montrer(d.page); enHaut(); if (d.cible) setTimeout(function () { allerA(d.cible); }, 50); return; }
    if (enCours) return;
    enCours = true;
    var p = PAGES.filter(function (x) { return x[0] === d.page; })[0];
    $('.c-num', calqueEl).textContent = p[2];
    $('.c-titre', calqueEl).textContent = p[1];
    calqueEl.classList.remove('retire'); calqueEl.classList.add('pose');
    setTimeout(function () {
      montrer(d.page); enHaut();
      setTimeout(function () {
        calqueEl.classList.add('retire');
        setTimeout(function () { calqueEl.classList.remove('pose', 'retire'); enCours = false; if (d.cible) allerA(d.cible); }, 700);
      }, 260);
    }, 620);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href');
    if (h === '#contenu') return;
    ev.preventDefault();
    if (a.hasAttribute('data-projet')) choisirProjet(a.getAttribute('data-projet'));
    if (history.replaceState) history.replaceState(null, '', h);
    changer(h);
  });
  window.addEventListener('hashchange', function () { changer(location.hash); });

  /* ---------- le sommaire du téléphone ---------- */
  var btMenu = $('#bt-menu'), som = $('#sommaire');
  function fermerSommaire() { som.classList.remove('ouvert'); som.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); H.classList.remove('som-ouvert'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    var o = !som.classList.contains('ouvert');
    if (!o) { fermerSommaire(); return; }
    som.classList.add('ouvert'); som.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); H.classList.add('som-ouvert'); if (lenis) lenis.stop();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerSommaire(); });

  /* ---------- 02 : le calque posé sur une pièce ---------- */
  var tl = $('.table-lumineuse');
  function poserCalque(k) {
    var svg = $('.plan.interactif', tl), p = PIECES[k], r = p.r, R = REGARD[k];
    $$('.puce', tl).forEach(function (b) { b.classList.toggle('choisie', b.getAttribute('data-z') === k); b.setAttribute('aria-pressed', b.getAttribute('data-z') === k ? 'true' : 'false'); });
    var g = $('.calque-svg', svg);
    var cx = r[0] + r[2] / 2, notesPos = [[r[0] + 14, r[1] - 14], [r[0] + r[2] + 14, r[1] + r[3] / 2], [r[0] + 14, r[1] + r[3] + 34]];
    if (r[0] + r[2] > 880) notesPos[1] = [r[0] - 14, r[1] + r[3] / 2];
    var h = '<g class="cq"><rect class="cq-papier" x="-40" y="-48" width="1090" height="820"/><rect class="cq-piece tr" pathLength="1" x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '"/>' +
      R.notes.map(function (n, j) {
        var q = notesPos[j % 3], anc = j === 1 && r[0] + r[2] > 880 ? 'end' : 'start';
        return '<text class="cq-note" style="--j:' + j + '" x="' + q[0] + '" y="' + q[1] + '" text-anchor="' + anc + '">' + e(n) + '</text>';
      }).join('') + '<circle class="cq-pt" cx="' + cx + '" cy="' + (r[1] + r[3] / 2) + '" r="6"/></g>';
    g.innerHTML = h;
    g.getBoundingClientRect();
    g.firstChild.classList.add('pose');
    $$('.nom', svg).forEach(function (n) { n.classList.toggle('actif', n.getAttribute('data-z') === k); });
    var fp = $('.fiche-piece', tl), num = ORDRE_PIECES.indexOf(k) + 1;
    fp.classList.remove('change'); fp.getBoundingClientRect();
    fp.innerHTML = '<p class="fn">Pièce ' + num + ' sur ' + ORDRE_PIECES.length + ' · ' + p.s + '</p><p class="fp-nom">' + p.nom + '</p><p class="fp-txt">' + R.t + '</p><p class="fp-notes">' + R.notes.map(function (n) { return '<span>' + e(n) + '</span>'; }).join('') + '</p>';
    fp.classList.add('change');
  }
  if (tl) {
    tl.addEventListener('click', function (ev) { var c = ev.target.closest('[data-z]'); if (c && (c.classList.contains('cible') || c.classList.contains('puce'))) poserCalque(c.getAttribute('data-z')); });
    tl.addEventListener('keydown', function (ev) { var c = ev.target.closest('.cible'); if (c && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); poserCalque(c.getAttribute('data-z')); } });
    poserCalque(spe.indexOf('chambre') >= 0 ? 'enfant' : 'chambre');
  }

  /* ---------- 01 : la lecture, pièce après pièce, tant que le plan est à l'écran ---------- */
  var lec = $('.lecture'), lecI = 0, lecT = null;
  function lectureSuivante() {
    var k = ORDRE_PIECES[lecI % ORDRE_PIECES.length]; lecI++;
    $$('.zone', lec).forEach(function (z) { z.classList.toggle('sur', z.getAttribute('data-z') === k); });
    $$('.nom', lec).forEach(function (z) { z.classList.toggle('actif', z.getAttribute('data-z') === k); });
    $$('.lecture-liste li').forEach(function (li) { li.classList.toggle('actif', li.getAttribute('data-z') === k); });
  }
  if (lec) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        clearInterval(lecT);
        if (en.isIntersecting) { lectureSuivante(); if (!calme) lecT = setInterval(lectureSuivante, 1700); }
      });
    }, { threshold: 0.3 }).observe(lec);
  }

  /* ---------- 03 : la légende du plan de masse ---------- */
  var masse = $('.masse');
  if (masse) {
    var zoneT = function (k) {
      $$('.zone', masse).forEach(function (z) { z.classList.toggle('sur', z.getAttribute('data-z') === k); });
      $$('.nom', masse).forEach(function (z) { z.classList.toggle('actif', z.getAttribute('data-z') === k); });
      $$('.masse-leg button', masse).forEach(function (b) { b.classList.toggle('choisie', b.getAttribute('data-z') === k); b.setAttribute('aria-pressed', b.getAttribute('data-z') === k ? 'true' : 'false'); });
    };
    $$('.masse-leg button', masse).forEach(function (b) {
      b.addEventListener('click', function () { zoneT(b.getAttribute('data-z')); });
      b.addEventListener('mouseenter', function () { zoneT(b.getAttribute('data-z')); });
    });
    zoneT('soleil');
  }

  /* ---------- 05 : le projet, le plan qui se redessine, le message ---------- */
  var form = $('#form-projet'), dpPlan = $('#dp-plan'), dpListe = $('#dp-liste'), dpTitre = $('#dp-titre'), msgEl = $('#message');
  var etat = { projet: 'achat', lieu: 'maison' }, dernierLieu = null;
  function choisirProjet(p) {
    var r = form.querySelector('input[name="projet"][value="' + p + '"]');
    if (r) r.checked = true;
    var lieuDefaut = { construction: 'terrain', pro: 'local' }[p];
    if (lieuDefaut) { var l = form.querySelector('input[name="lieu"][value="' + lieuDefaut + '"]'); if (l) l.checked = true; }
    else if (p !== 'achat') { var l2 = form.querySelector('input[name="lieu"][value="local"]:checked, input[name="lieu"][value="terrain"]:checked'); if (l2) form.querySelector('input[name="lieu"][value="maison"]').checked = true; }
    dessinerProjet();
  }
  function dessinerProjet(force) {
    var fd = new FormData(form);
    etat.projet = fd.get('projet') || 'achat'; etat.lieu = fd.get('lieu') || 'maison';
    var zs = REG[etat.projet][etat.lieu];
    if (etat.lieu !== dernierLieu || force) {
      var o = { cls: 'trace-auto', petit: window.innerWidth < 700, cotes: true };
      dpPlan.innerHTML = etat.lieu === 'terrain' ? planTerrain(o) : etat.lieu === 'local' ? planLocal(o) : planMaison({ cls: o.cls, petit: o.petit, cotes: true, ext: etat.lieu === 'maison', mitoyen: etat.lieu === 'appart' });
      dernierLieu = etat.lieu;
      var svg = $('svg', dpPlan);
      svg.getBoundingClientRect();
      requestAnimationFrame(function () { svg.classList.add('trace'); });
    }
    var svg2 = $('svg', dpPlan);
    svg2.classList.toggle('projete', etat.projet === 'construction' && etat.lieu !== 'terrain');
    $$('.zone', svg2).forEach(function (z) { z.classList.remove('sur'); });
    $$('.rep', svg2).forEach(function (r) { r.classList.remove('sur'); });
    $$('.nom', svg2).forEach(function (n) { n.classList.remove('actif'); });
    zs.forEach(function (k, j) {
      setTimeout(function () {
        $$('.zone[data-z="' + k + '"]', svg2).forEach(function (z) { z.classList.add('sur'); });
        $$('.nom[data-z="' + k + '"]', svg2).forEach(function (z) { z.classList.add('actif'); });
        var rp = $('.rep[data-z="' + k + '"]', svg2);
        if (rp) { $('text', rp).textContent = j + 1; rp.classList.add('sur'); }
      }, calme ? 0 : 380 + j * 220);
    });
    var lieuTxt = LIEUX.filter(function (l) { return l[0] === etat.lieu; })[0], projTxt = PROJETS.filter(function (p) { return p[0] === etat.projet; })[0];
    dpTitre.textContent = projTxt[1] + ', ' + lieuTxt[1].toLowerCase();
    dpListe.innerHTML = zs.map(function (k) { return '<li>' + e(Z[k].charAt(0).toUpperCase() + Z[k].slice(1)) + '</li>'; }).join('');
    ecrire(zs, projTxt, lieuTxt);
  }
  function ecrire(zs, projTxt, lieuTxt) {
    var fd = new FormData(form), lignes = [];
    lignes.push('Bonjour' + (prenom ? ' ' + prenom : '') + ',');
    lignes.push('je vous écris depuis votre site, pour ' + projTxt[2] + '.');
    var lieu = 'Le lieu : ' + lieuTxt[2];
    var surf = String(fd.get('surface') || '').replace(/[^\d]/g, '');
    if (surf && etat.lieu !== 'terrain') lieu += ' d’environ ' + surf + ' m²';
    if (surf && etat.lieu === 'terrain') lieu += ' d’environ ' + surf + ' m²';
    var com = String(fd.get('commune') || '').trim();
    if (com) lieu += ', à ' + com;
    lignes.push(lieu + '.');
    lignes.push('J’aimerais que vous regardiez : ' + zs.map(function (k) { return Z[k]; }).join(', ') + '.');
    var quand = fd.get('quand'); if (quand) lignes.push('Quand : ' + String(quand).toLowerCase() + '.');
    var mot = String(fd.get('mot') || '').trim(); if (mot) lignes.push(mot);
    var pr = String(fd.get('prenom') || '').trim();
    lignes.push('Merci' + (pr ? ', ' + pr : '') + '.');
    var t = lignes.join('\n');
    msgEl.textContent = t;
    var eSms = $('#e-sms'), eMail = $('#e-mail');
    if (eSms) eSms.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(t);
    if (eMail) eMail.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande d’étude : ' + projTxt[1].toLowerCase()) + '&body=' + encodeURIComponent(t);
    return t;
  }
  form.addEventListener('change', function (ev) { if (ev.target.name === 'projet') choisirProjet(ev.target.value); else dessinerProjet(); });
  form.addEventListener('input', function (ev) { if (ev.target.name !== 'projet' && ev.target.name !== 'lieu') dessinerProjet(); });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  $('#e-copie').addEventListener('click', function () {
    var t = msgEl.textContent, b = this;
    var ok = function () { b.textContent = 'Copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { });
    else { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (x) { } ta.remove(); }
  });

  /* ---------- l'ouverture (07/12, remplace le volet Bonjour) : le relevé ----------
     Le chargement : sur la planche vide, le plan de l'accueil se trace au trait, mur après mur, au rythme du chargement
     (le tracé est la barre de progression : il s'arrête si la page n'est pas prête), puis les noms des pièces, les cotes et
     les notes au crayon. Le grand mot de l'accueil monte de sa ligne, le nom de l'étude se pose. Quand les polices et la
     photo sont prêtes (1,3 s au moins, 2,5 s au plus), le plan rejoint sa place exacte dans l'accueil (ou le calque posé
     sur la photo), le grand mot et le nom glissent à la leur et la page apparaît autour : rien ne saute.
     Le html porte la classe « chargement » (et non « ouverture », déjà prise par les têtes de chapitre de ce site).
     ?ouverture=x fige le chargement (0 à 1, pour les captures) ; window.OUVERTURE.debut marque le départ de la transition. */
  function e3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function e4(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function sortie(t) { return 1 - Math.pow(1 - t, 3); }
  function polices(els) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(els.filter(Boolean).map(function (el) {
      var c = getComputedStyle(el);
      return document.fonts.load(c.fontStyle + ' ' + c.fontWeight + ' 40px ' + c.fontFamily, el.textContent || 'a').catch(function () {});
    })).then(function () { return document.fonts.ready; });
  }
  function attendre(imgs, max, els) {
    var l = [polices(els || [])];
    imgs.forEach(function (im) {
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function ouvrir() {
    var T_MIN = 1400, T_MAX = 2500, T_TR = 1200;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    if (lenis) lenis.stop();
    var une = $('.page.active .une'), geant = $('.geant', une), nomR = $('.nom-revue', une);
    // la cible : le plan de l'accueil, ou en disposition b le calque posé sur la photo
    var cible = $('.calque-pose', une) || $('.plan-une .plan', une), plan = cible.classList.contains('plan') ? cible : $('.plan', cible);
    var imgs = $$('img', une);
    var ouv = document.createElement('div');
    ouv.className = 'ouv'; ouv.id = 'ouv'; ouv.setAttribute('aria-hidden', 'true');
    ouv.innerHTML = '<div class="ouv-fond"></div><div class="ouv-txt"></div>';
    document.body.appendChild(ouv);
    var fond = $('.ouv-fond', ouv), txt = $('.ouv-txt', ouv);
    var vol = cible.cloneNode(true); vol.removeAttribute('id'); vol.classList.remove('trace', 'trace-auto'); vol.classList.add('ouv-vol');
    $$('[id]', vol).forEach(function (x) { x.removeAttribute('id'); });
    ouv.insertBefore(vol, txt);
    var vPlan = vol.classList.contains('plan') ? vol : $('.plan', vol); vPlan.classList.remove('trace', 'trace-auto');
    var traits = $$('.tr', vPlan), ecrits = $$('.noms, .cotes text, .nord text, .alt, .nord .plein', vPlan), notes = $$('.notes', vPlan), leg = $('.calque-leg', vol);
    var gV = null, nV = null, lignes = [], A = [], B = [], NA = null, NB = null, D = null, C = null, ratio = .75, posee = true;
    var pretes = false, aff = 0, construit = false, dessus = false, cote = '', nomDessus = false;
    function construire() {
      if (construit) return; construit = true;
      try { ajuster(); } catch (x) {}
      gV = geant.cloneNode(true); gV.classList.remove('ajuste'); gV.classList.add('ouv-geant'); gV.removeAttribute('data-max');
      gV.style.width = Math.ceil(geant.getBoundingClientRect().width + 2) + 'px'; gV.style.margin = '0';
      lignes = $$('.ligne > span', gV);
      var rg = geant.getBoundingClientRect();
      if (nomR) {
        nV = nomR.cloneNode(true); nV.classList.add('ouv-nomr'); nV.style.margin = '0';
        var rn = nomR.getBoundingClientRect();
        nomDessus = rn.top < rg.top;
        var ecart = nomDessus ? rg.top - rn.bottom : rn.top - rg.bottom;
        nV.style[nomDessus ? 'marginBottom' : 'marginTop'] = Math.max(8, Math.min(60, ecart)).toFixed(1) + 'px';
        if (nomDessus) { txt.appendChild(nV); txt.appendChild(gV); } else { txt.appendChild(gV); txt.appendChild(nV); }
      } else txt.appendChild(gV);
      var rc = cible.getBoundingClientRect();
      var tc = taille(cible); ratio = tc.h / Math.max(1, tc.w);
      dessus = rg.top + rg.height / 2 < rc.top + rc.height / 2;
      cote = innerWidth > 1000 && (rg.right <= rc.left + 30 || rg.left >= rc.right - 30) ? (rg.left < rc.left ? 'g' : 'd') : '';
      placer();
    }
    // la composition : le plan et le grand mot, côte à côte sur ordinateur, l'un sous l'autre au téléphone
    function placer() {
      var vw = innerWidth, vh = innerHeight;
      var tw = construit ? txt.offsetWidth : 0, th = construit ? txt.offsetHeight : 160;
      var w;
      if (cote) w = Math.min(vw * .4, vw - tw - 140, vh * .66 / ratio);
      else w = Math.min(vw - 40, 560, (vh - th - 90) / ratio);
      w = Math.max(160, Math.round(w)); var h = w * ratio;
      if (cote) {
        var gx = Math.round(Math.max(48, vw * .05)), x0 = Math.round((vw - (tw + gx + w)) / 2);
        D = { x: cote === 'g' ? x0 + tw + gx : x0, y: Math.round((vh - h) / 2), w: w };
        txt.style.left = (cote === 'g' ? x0 : x0 + w + gx) + 'px'; txt.style.top = Math.round((vh - th) / 2) + 'px';
      } else {
        var g = Math.round(Math.max(22, vh * .035)), y0 = Math.round((vh - (h + g + th)) / 2);
        D = { x: Math.round((vw - w) / 2), y: dessus ? y0 + th + g : y0, w: w };
        txt.style.left = Math.round(Math.max(16, (vw - tw) / 2)) + 'px'; txt.style.top = (dessus ? y0 : y0 + h + g) + 'px';
      }
      poser(D);
    }
    // taille de mise en page (un élément tourné garde sa largeur propre ; un SVG n'a pas d'offsetWidth)
    function taille(el) { if (el.offsetWidth != null) return { w: el.offsetWidth, h: el.offsetHeight }; var r = el.getBoundingClientRect(); return { w: r.width, h: r.height }; }
    function poser(b) { vol.style.left = b.x.toFixed(1) + 'px'; vol.style.top = b.y.toFixed(1) + 'px'; vol.style.width = b.w.toFixed(1) + 'px'; }
    // une image du chargement (p de 0 à 1)
    function charge(p) {
      var c = pretes ? p : Math.min(p, .86);
      aff = fige != null ? c : aff + (c - aff) * .12;
      var n = traits.length;
      traits.forEach(function (t, i) { var u = e3(borne((aff - .03 - i / Math.max(1, n) * .5) / .36, 0, 1)); t.style.strokeDashoffset = (1 - u).toFixed(4); });
      var a = borne((aff - .55) / .25, 0, 1); ecrits.forEach(function (x) { x.style.opacity = a.toFixed(3); });
      var an = borne((aff - .74) / .2, 0, 1); notes.forEach(function (x) { x.style.opacity = an.toFixed(3); });
      if (leg) leg.style.opacity = an.toFixed(3);
      if (vol !== vPlan) { var ap = sortie(borne(p / .25, 0, 1)); vol.style.opacity = ap.toFixed(3); }
      if (!construit) return;
      txt.style.opacity = 1;
      lignes.forEach(function (sp, i) { var u = sortie(borne((p - .22 - i * .1) / .5, 0, 1)); sp.style.transform = 'translate3d(0,' + (140 * (1 - u)).toFixed(2) + '%,0)'; });
      if (nV) { var un = sortie(borne((p - .5) / .4, 0, 1)); nV.style.opacity = un.toFixed(3); nV.style.transform = 'translate3d(0,' + (12 * (1 - un)).toFixed(1) + 'px,0)'; }
    }
    var garder = [];
    function net(el) { if (el) { el.classList.add('ouv-net'); garder.push(el); } }
    function revelerAutour() {
      net(geant); net(cible); if (plan !== cible) net(plan);
      plan.classList.add('trace');
      cible.style.visibility = 'hidden'; if (nomR) nomR.style.visibility = 'hidden';
      tracerUne(); // la page apparaît : la photo se découvre, le reste arrive avec ses propres délais
    }
    function mesurerTransition() {
      lignes.forEach(function (sp) { sp.style.transform = 'none'; });
      traits.forEach(function (t) { t.style.strokeDashoffset = '0'; }); ecrits.concat(notes).forEach(function (x) { x.style.opacity = 1; }); if (leg) leg.style.opacity = 1;
      if (nV) { nV.style.opacity = 1; nV.style.transform = 'none'; NA = nV.getBoundingClientRect(); NB = nomR.getBoundingClientRect(); }
      vol.style.opacity = 1;
      A = $$('.ligne', gV).map(function (b) { return b.getBoundingClientRect(); });
      B = $$('.ligne', geant).map(function (b) { return b.getBoundingClientRect(); });
      var r = cible.getBoundingClientRect(), tc = taille(cible), w = tc.w, h = tc.h;
      C = { x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - h / 2, w: w };
      D.h = taille(vol).h;
      posee = r.width > 0 && r.top < innerHeight - 90;
    }
    function transition(k) {
      var lg = $$('.ligne', gV);
      lg.forEach(function (b, i) {
        var u = e4(borne((k - .04 - i * .05) / .8, 0, 1));
        b.style.transform = 'translate3d(' + ((B[i].left - A[i].left) * u).toFixed(2) + 'px,' + ((B[i].top - A[i].top) * u).toFixed(2) + 'px,0)';
      });
      if (nV) { var un = e4(borne((k - .08) / .8, 0, 1)); nV.style.transform = 'translate3d(' + ((NB.left - NA.left) * un).toFixed(2) + 'px,' + ((NB.top - NA.top) * un).toFixed(2) + 'px,0)'; }
      var u = e4(borne(k / .9, 0, 1));
      if (posee) poser({ x: D.x + (C.x - D.x) * u, y: D.y + (C.y - D.y) * u, w: D.w + (C.w - D.w) * u });
      else vol.style.transform = (vol === vPlan ? '' : 'rotate(-2.2deg) ') + 'translate3d(0,' + ((innerHeight - D.y + 40) * u).toFixed(1) + 'px,0)';
      fond.style.opacity = (1 - e3(borne((k - .22) / .6, 0, 1))).toFixed(3);
    }
    function finir() {
      cible.style.visibility = ''; if (nomR) nomR.style.visibility = '';
      H.classList.remove('chargement'); ouv.parentNode.removeChild(ouv);
      // le grand mot reste posé (sans rejouer sa montée) jusqu'au premier changement de page
      var pg = une.closest('.page');
      requestAnimationFrame(function () { requestAnimationFrame(function () { garder.forEach(function (el) { if (el !== geant) el.classList.remove('ouv-net'); }); }); });
      if (window.MutationObserver && pg) { var mo = new MutationObserver(function () { if (!pg.classList.contains('active')) { geant.classList.remove('ouv-net'); mo.disconnect(); } }); mo.observe(pg, { attributes: true, attributeFilter: ['class'] }); }
      if (lenis) lenis.start();
      mesurer();
      if (cibleDepart) allerA(cibleDepart);
    }
    var ELS = [geant, nomR];
    polices(ELS).then(construire);
    setTimeout(construire, 900);
    placer(); charge(0);
    attendre(imgs, T_MAX, ELS).then(function () { pretes = true; });
    if (fige != null) {
      attendre(imgs, T_MAX, ELS).then(function () { setTimeout(function () { construire(); placer(); pretes = true; charge(fige); }, 150); });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        charge(borne(t / T_MIN, 0, 1));
        if ((pretes && t >= T_MIN && construit && aff > .97) || t >= T_MAX) {
          construire(); revelerAutour(); mesurerTransition(); tOuv = now; window.OUVERTURE = { debut: tOuv };
        }
        requestAnimationFrame(image); return;
      }
      var k = borne((now - tOuv) / T_TR, 0, 1);
      transition(k);
      if (k < 1) requestAnimationFrame(image); else finir();
    })(t0);
    window.addEventListener('resize', function () { if (H.classList.contains('chargement') && tOuv == null) placer(); });
  }

  montrer(pageDe(location.hash).page);
  var cibleDepart = pageDe(location.hash).cible;
  function tracerUne() { $$('.page.active .trace-auto').forEach(function (s) { s.classList.add('trace'); }); $$('.page.active .vu-auto').forEach(function (s) { s.classList.add('vu'); }); }
  if (H.classList.contains('bonjour-actif') || H.classList.contains('ouverture')) { H.classList.remove('bonjour-actif', 'ouverture'); H.classList.add('chargement'); } // pages générées avant le 07/12
  if (H.classList.contains('chargement') && !calme && pageActive === 'etude' && !cibleDepart && $('.page.active .une .geant') && $('.page.active .une .plan')) ouvrir();
  else {
    H.classList.remove('chargement');
    tracerUne();
    if (cibleDepart) setTimeout(function () { allerA(cibleDepart); }, 80);
  }
  // les SVG tracés au défilement : la classe « vu » déclenche aussi le tracé
  var moTrace = new MutationObserver(function (ms) { ms.forEach(function (m) { var t = m.target; if (t.classList.contains('vu') && !t.classList.contains('trace')) t.classList.add('trace'); }); });
  $$('.trace-vu').forEach(function (s) { moTrace.observe(s, { attributes: true, attributeFilter: ['class'] }); });
})();

/* 10/12 (passe qualité) : espaces insécables devant ? ! : ; » et après « (jamais de signe seul en début de ligne),
   et questions (details) qui s'ouvrent et se ferment en glissant au lieu de sauter. */
(function () {
  var re = / ([?!:;»])|« /;
  function insec(racine) {
    var tw = document.createTreeWalker(racine || document.body, NodeFilter.SHOW_TEXT, null), n, l = [];
    while ((n = tw.nextNode())) if (re.test(n.data) && !(n.parentElement && n.parentElement.closest('script,style,textarea'))) l.push(n);
    l.forEach(function (t) { t.data = t.data.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); });
  }
  function glisse() {
    document.querySelectorAll('details:not([data-glisse])').forEach(function (d) {
      var s = d.querySelector('summary'); if (!s) return;
      d.setAttribute('data-glisse', '');
      s.addEventListener('click', function (ev) {
        if (!d.animate) return;
        ev.preventDefault();
        var ouvrir = d._anim ? !d._ouvre : !d.open;
        var h0 = d.getBoundingClientRect().height;
        if (d._anim) { d._anim.cancel(); }
        d.style.overflow = 'hidden'; d.style.boxSizing = 'border-box';
        d.open = true;
        var cs = getComputedStyle(d);
        var ferme = s.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        d.style.height = 'auto';
        var ouvert = d.getBoundingClientRect().height;
        d.style.height = '';
        var h1 = ouvrir ? ouvert : ferme;
        d._ouvre = ouvrir;
        var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 520 : 380, easing: 'cubic-bezier(.25,.8,.25,1)' });
        d._anim = a;
        var corps = Array.prototype.filter.call(d.children, function (c) { return c !== s; });
        corps.forEach(function (c) { c.animate({ opacity: ouvrir ? [0, 1] : [1, 0] }, { duration: ouvrir ? 520 : 260, easing: 'ease' }); });
        a.onfinish = function () { d._anim = null; d.open = ouvrir; d.style.overflow = ''; d.style.boxSizing = ''; };
      });
    });
  }
  var attente = 0;
  function tout() { attente = 0; insec(); glisse(); }
  function bientot() { if (!attente) attente = requestAnimationFrame(tout); }
  function go() { tout(); new MutationObserver(bientot).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
