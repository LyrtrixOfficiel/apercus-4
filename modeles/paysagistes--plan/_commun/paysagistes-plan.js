/* Paysagistes, jardiniers, élagueurs : DA « Le plan » (02/12/2026), studio Kazura.
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : le plan qui devient jardin. Un plan masse en traits nets se dessine, la vraie photo apparaît à travers ses zones ;
   les pages sont les calques du projet. Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 seulement. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var borne = function (v, a, b) { return v < a ? a : v > b ? b : v; };

  /* ---------- la date (?date=AAAA-MM-JJ pour essayer) ---------- */
  var mD = /[?&]date=(\d{4})-(\d{2})-(\d{2})/.exec(location.search);
  var AUJ = mD ? new Date(+mD[1], +mD[2] - 1, +mD[3]) : new Date();
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MC = ['Janv.', 'Févr.', 'Mars', 'Avr.', 'Mai', 'Juin', 'Juil.', 'Août', 'Sept.', 'Oct.', 'Nov.', 'Déc.'];
  var mois = AUJ.getMonth();
  var dateTxt = AUJ.getDate() + ' ' + MOIS[mois] + ' ' + AUJ.getFullYear();

  /* ---------- la fiche ---------- */
  var nom = F.nom || 'Votre entreprise';
  var metier = F.metier || 'Paysagiste';
  var metierMin = metier.charAt(0).toLowerCase() + metier.slice(1);
  var ville = F.ville || '';
  function aV(v) {
    if (!v) return '';
    if (/^Le /.test(v)) return 'au ' + v.slice(3);
    if (/^Les /.test(v)) return 'aux ' + v.slice(4);
    return 'à ' + v;
  }
  var aVille = aV(ville);
  var prenom = F.prenom || '';
  var tel = F.mobile || F.fixe || '';
  var telNum = tel.replace(/[^\d+]/g, '');
  var telLien = tel ? 'href="tel:' + telNum + '"' : '';
  var portable = /^0[67]/.test((F.mobile || '').replace(/\s/g, '')) ? (F.mobile || '').replace(/[^\d+]/g, '') : '';
  var PROS = F.photos || [];
  var P = F.ph || {};
  var sa = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var elagueur = /lagu|grimp|arbor/.test(sa(metier));
  var jardinier = /jardinier/.test(sa(metier)) && !/paysag/.test(sa(metier));

  /* les prestations : la fiche, ou une sélection type annoncée comme telle */
  var spec = (F.specialites || []).slice();
  var typeSel = !spec.length;
  if (typeSel) {
    spec = elagueur ? ['elagage', 'abattage', 'dessouchage', 'haies', 'debroussaillage']
      : jardinier ? ['entretien', 'tonte', 'haies', 'massifs', 'debroussaillage', 'potager']
        : ['creation', 'terrasse', 'massifs', 'gazon', 'eclairage', 'arrosage', 'entretien', 'haies', 'elagage'];
  }
  var a = function (k) { return spec.indexOf(k) >= 0; };

  /* ---------- les photos ---------- */
  function src(k, petit) { return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    if (typeof k === 'object') {
      return '<img src="' + e(k.s) + '" srcset="' + e(k.m) + ' 800w, ' + e(k.s) + ' 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    }
    return '<img src="' + src(k) + '" srcset="' + src(k, 1) + ' 800w, ' + src(k) + ' 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function url(k, petit) { return typeof k === 'object' ? (petit ? k.m : k.s) : src(k, petit); }
  /* la photo de l'accueil : celle du prospect d'abord (en largeur de préférence) */
  var prosLarge = PROS.filter(function (p) { return p.l >= p.h * 1.15; });
  var heroPh = prosLarge[0] || PROS[0] || (P.heros || [])[0];
  var heroDuPro = !!(prosLarge[0] || PROS[0]);
  var autrePh = prosLarge[1] || (P.heros || [])[1];

  /* ================= le plan masse : géométrie (repère 1200 x 800) ================= */
  var Rc = function (x, y, w, h) { return 'M' + x + ' ' + y + 'h' + w + 'v' + h + 'h' + (-w) + 'z'; };
  var Ci = function (x, y, r) { return 'M' + (x - r) + ' ' + y + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0z'; };
  var Xx = function (x, y, s) { return 'M' + (x - s) + ' ' + (y - s) + 'L' + (x + s) + ' ' + (y + s) + 'M' + (x + s) + ' ' + (y - s) + 'L' + (x - s) + ' ' + (y + s); };
  function touffes(x0, y0, x1, y1, pas) {
    var d = '', rang = 0;
    for (var y = y0; y <= y1; y += pas * 0.85, rang++) {
      for (var x = x0 + (rang % 2 ? pas / 2 : 0); x <= x1; x += pas) d += 'M' + x + ' ' + y + 'l-7 -14M' + x + ' ' + y + 'l0 -17M' + x + ' ' + y + 'l7 -14';
    }
    return d;
  }
  function aleas(n, x0, y0, w, h, graine) {
    var d = '', s = graine;
    for (var i = 0; i < n; i++) {
      s = (s * 9301 + 49297) % 233280; var x = x0 + (s / 233280) * w;
      s = (s * 9301 + 49297) % 233280; var y = y0 + (s / 233280) * h;
      s = (s * 9301 + 49297) % 233280; var an = (s / 233280) * 3;
      d += 'M' + x.toFixed(0) + ' ' + y.toFixed(0) + 'l' + (Math.cos(an) * 11).toFixed(1) + ' ' + (-Math.abs(Math.sin(an)) * 11 - 4).toFixed(1);
    }
    return d;
  }
  /* passe 10/12 (2) : le plan masse varie selon le prospect (nom + ville) : trois dispositions d'arbres, et le plan retourné une fois sur deux
     (la maison à droite). Les textes et les photos ne sont jamais retournés. */
  var VAR = (function (t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h; })(String(F.nom || '') + '|' + String(F.ville || ''));
  var MIR = VAR % 2 === 1;
  var ARB = [[[590, 150, 80], [1065, 390, 68], [900, 470, 58]],
    [[630, 175, 66], [1062, 330, 56], [720, 520, 50]],
    [[560, 140, 62], [1050, 450, 72], [860, 520, 46], [660, 200, 36]]][Math.floor(VAR / 2) % 3];
  var mX = function (x) { return MIR ? 1200 - x : x; };
  /* retourne un dessin (repère 1200 x 800) en gardant ses étiquettes lisibles */
  function Mir(s) {
    if (!MIR) return s;
    var etq = '';
    s = s.replace(/<g class="etq[^"]*">[\s\S]*?<\/g>/g, function (g) {
      etq += g.replace(/(<text[^>]*? x=")(-?\d+(?:\.\d+)?)/g, function (m, a, x) { return a + (1200 - x); })
        .replace(/rotate\((-?\d+) (\d+(?:\.\d+)?) /g, function (m, r, x) { return 'rotate(' + r + ' ' + (1200 - x) + ' '; })
        .replace(/text-anchor="(start|end)"/g, function (m, a) { return 'text-anchor="' + (a === 'end' ? 'start' : 'end') + '"'; });
      return '';
    });
    return '<g transform="matrix(-1 0 0 1 1200 0)">' + s + '</g>' + etq;
  }
  /* une photo dans une zone retournée : la zone suit le plan, la photo reste à l'endroit */
  function imM(im, clip, x, w) { return MIR ? '<g clip-path="' + clip + '">' + im.replace('<image ', '<image transform="matrix(-1 0 0 1 ' + (2 * x + w) + ' 0)" ') + '</g>' : im.replace('/>', ' clip-path="' + clip + '"/>'); }
  var ECL = [[84, 416], [456, 416], [448, 482], [448, 650], [598, 250], [1068, 474], [930, 246], [760, 640]];
  var lames = ''; for (var lx = 86; lx < 470; lx += 16) lames += 'M' + lx + ' 300V430';
  var dalles = '', dallesA = ''; for (var di = 0; di < 7; di++) { dalles += Rc(360, 450 + di * 44, 72, 24); }
  var bacs = '', rangs = '';
  [80, 170, 260].forEach(function (x) { bacs += Rc(x, 480, 70, 140); for (var y = 500; y < 610; y += 20) rangs += 'M' + (x + 12) + ' ' + y + 'H' + (x + 58); });
  var arbT = '', arbA = '';
  ARB.forEach(function (t) {
    var x = t[0], y = t[1], r = t[2];
    arbA += Ci(x, y, r);
    arbT += Ci(x, y, r) + 'M' + (x - 6) + ' ' + y + 'h12M' + x + ' ' + (y - 6) + 'v12';
    for (var k = 0; k < 8; k++) { var an = k * Math.PI / 4 + 0.3; arbT += 'M' + (x + Math.cos(an) * r * 0.32).toFixed(1) + ' ' + (y + Math.sin(an) * r * 0.32).toFixed(1) + 'L' + (x + Math.cos(an) * r * 0.62).toFixed(1) + ' ' + (y + Math.sin(an) * r * 0.62).toFixed(1); }
  });
  var zig = 'M1141 62'; for (var zy = 76, zs = 0; zy < 750; zy += 14, zs++) zig += 'L' + (zs % 2 ? 1148 : 1136) + ' ' + zy;
  var eclT = ''; ECL.forEach(function (p) { var x = p[0], y = p[1]; eclT += Ci(x, y, 6) + 'M' + (x + 10) + ' ' + y + 'h7M' + (x - 10) + ' ' + y + 'h-7M' + x + ' ' + (y + 10) + 'v7M' + x + ' ' + (y - 10) + 'v-7'; });
  var poteaux = ''; for (var py = 70; py < 740; py += 42) poteaux += 'M' + (44 - (py / 752) * 8 - 5) + ' ' + py + 'h10';
  for (var px = 70; px < 1150; px += 42) { if (px > 350 && px < 440) continue; var yy = 756 + (px / 1170) * 10; poteaux += 'M' + px + ' ' + (yy - 5) + 'v10'; }
  var Z = {
    limite: { t: 'M40 30L1165 48L1170 770L30 760Z', c: 'fort' },
    maison: { a: Rc(70, 60, 360, 240), t: Rc(70, 60, 360, 240) + 'M220 300v-14M280 300v-14', poche: 1 },
    terrasse: { a: Rc(70, 300, 400, 130), t: Rc(70, 300, 400, 130) + lames },
    pelouse: { a: Rc(520, 290, 480, 320), t: Rc(520, 290, 480, 320) },
    bassin: { a: Rc(760, 80, 340, 150), t: Rc(760, 80, 340, 150) + Rc(774, 94, 312, 122) + 'M800 126h150M826 156h170M796 186h120' + touffes(1032, 118, 1072, 210, 22) },
    potager: { a: bacs, t: bacs + rangs },
    allee: { a: dalles, t: dalles },
    massifs: { a: Rc(540, 650, 460, 86), t: Rc(540, 650, 460, 86) + touffes(560, 680, 985, 728, 34) },
    arbres: { a: arbA, t: arbT },
    haie: { a: 'M1130 58L1152 58L1157 752L1135 752Z', t: 'M1130 58L1152 58L1157 752L1135 752Z' + zig },
    friche: { a: 'M1012 602L1118 594L1123 744L1008 748Z', t: 'M1012 602L1118 594L1123 744L1008 748Z' + aleas(26, 1020, 612, 92, 126, 7) },
    souche: { a: Ci(700, 256, 13), t: Ci(700, 256, 13) + Xx(700, 256, 9) },
    abattu: { a: Ci(482, 705, 40), t: Ci(482, 705, 40) + Xx(482, 705, 28), c: 'tirets' },
    cloture: { t: 'M44 40L36 752M38 757L356 759M436 760L1160 767' + poteaux + 'M356 759L356 687M356 687A72 72 0 0 1 428 759', c: 'trait' },
    arrosage: { t: 'M545 643H995M512 282H1008M512 618H1008M566 290A46 46 0 0 1 520 336M954 290A46 46 0 0 0 1000 336M520 564A46 46 0 0 1 566 610M1000 564A46 46 0 0 0 954 610', c: 'tirets trait' },
    eclairage: { t: eclT, c: 'trait' }
  };
  var ETQ = [['maison', 250, 186, 'Maison'], ['terrasse', 270, 372, 'Terrasse'], ['pelouse', 690, 460, 'Pelouse'], ['bassin', 912, 168, 'Bassin'],
    ['potager', 205, 650, 'Potager'], ['massifs', 770, 712, 'Massif'], ['haie', 1100, 300, 'Haie'], ['friche', 1066, 730, 'Friche']];
  /* ce que chaque prestation éclaire sur le plan */
  var ZP = { creation: ['limite'], entretien: ['pelouse', 'massifs'], tonte: ['pelouse'], gazon: ['pelouse'], massifs: ['massifs'], haies: ['haie'], elagage: ['arbres'],
    abattage: ['abattu'], dessouchage: ['souche'], debroussaillage: ['friche'], terrasse: ['terrasse'], maconnerie: ['allee'], cloture: ['cloture'], arrosage: ['arrosage'],
    potager: ['potager'], eclairage: ['eclairage'], bassin: ['bassin'] };
  var AIRES = ['terrasse', 'pelouse', 'bassin', 'potager', 'allee', 'massifs', 'arbres', 'haie', 'friche', 'souche', 'abattu'];
  var ZONES = ['limite', 'maison', 'terrasse', 'pelouse', 'bassin', 'potager', 'allee', 'massifs', 'arbres', 'haie', 'friche', 'souche', 'abattu', 'cloture', 'arrosage', 'eclairage'];
  var BOITE = { terrasse: [70, 300, 400, 130], pelouse: [520, 290, 480, 320], bassin: [760, 80, 340, 150], potager: [80, 480, 250, 140], allee: [360, 450, 72, 288],
    massifs: [540, 650, 460, 86], arbres: (function () { var a = ARB.map(function (t) { return t[0] - t[2]; }), b = ARB.map(function (t) { return t[1] - t[2]; }), c = ARB.map(function (t) { return t[0] + t[2]; }), d = ARB.map(function (t) { return t[1] + t[2]; }); var x = Math.min.apply(0, a), y = Math.min.apply(0, b); return [x, y, Math.max.apply(0, c) - x, Math.max.apply(0, d) - y]; })(), haie: [1100, 58, 70, 700], friche: [1000, 590, 130, 160], souche: [680, 236, 40, 40], abattu: [440, 665, 84, 84] };

  /* une planche : le fond (teintes, fenêtres de photo), la photo entière, les traits */
  var nPl = 0;
  function planche(o) {
    var id = 'pl' + (++nPl);
    var zs = o.zones || ZONES;
    var defs = '<defs><pattern id="' + id + 'h" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V12" class="hach"/></pattern>';
    var fen = '';
    if (o.fenetres) {
      defs += '<clipPath id="' + id + 'c">' + AIRES.filter(function (z) { return zs.indexOf(z) >= 0; }).map(function (z) { return '<path d="' + Z[z].a + '"/>'; }).join('') + '</clipPath>';
      fen = imM('<image class="fen" href="' + url(o.fenetres, o.petit) + '" x="0" y="0" width="1200" height="800" preserveAspectRatio="xMidYMid slice"/>', 'url(#' + id + 'c)', 0, 1200);
    }
    var zph = '';
    if (o.zph) {
      AIRES.forEach(function (z) {
        if (!o.zph[z] || zs.indexOf(z) < 0) return;
        defs += '<clipPath id="' + id + z + '"><path d="' + Z[z].a + '"/></clipPath>';
        var b = BOITE[z];
        zph += imM('<image class="zph" data-z="' + z + '" href="' + url(o.zph[z], 1) + '" x="' + b[0] + '" y="' + b[1] + '" width="' + b[2] + '" height="' + b[3] + '" preserveAspectRatio="xMidYMid slice"/>', 'url(#' + id + z + ')', b[0], b[2]);
      });
    }
    defs += '</defs>';
    var teintes = AIRES.concat(['maison']).filter(function (z) { return zs.indexOf(z) >= 0; }).map(function (z) {
      return '<path class="tz tz-' + z + '" data-z="' + z + '" d="' + Z[z].a + '"' + (z === 'maison' ? ' style="fill:url(#' + id + 'h)"' : '') + '/>';
    }).join('');
    var traits = zs.map(function (z, i) {
      return '<path pathLength="1" class="tr tr-' + z + ' ' + (Z[z].c || '') + '" data-z="' + z + '" d="' + Z[z].t + '" style="--d:' + ((o.d0 || 0) + i * 0.07).toFixed(2) + 's"/>';
    }).join('');
    var etq = o.etiquettes === false ? '' : '<g class="etq">' + ETQ.filter(function (t) { return zs.indexOf(t[0]) >= 0; }).map(function (t) {
      return '<text x="' + t[1] + '" y="' + t[2] + '" text-anchor="middle"' + (t[0] === 'haie' ? ' transform="rotate(90 ' + t[1] + ' ' + t[2] + ')"' : '') + '>' + t[3].toUpperCase() + '</text>';
    }).join('') + '</g>';
    var ar = o.slice ? 'xMidYMid slice' : 'xMidYMid meet';
    return '<div class="pl ' + (o.cls || '') + (o.slice ? ' pl-slice' : '') + '" id="' + (o.id || id) + '">' +
      '<svg class="pl-fond" viewBox="0 0 1200 800" preserveAspectRatio="' + ar + '" aria-hidden="true">' + defs + Mir('<g class="teintes">' + teintes + '</g>' + zph + fen) + '</svg>' +
      (o.photo ? '<div class="pl-ph">' + img(o.photo, o.alt || '', o.tailles || '60vw', o.charge) + '</div>' : '') +
      '<svg class="pl-tr" viewBox="0 0 1200 800" preserveAspectRatio="' + ar + '" aria-hidden="true"><rect class="pl-papier" x="0" y="0" width="1200" height="800"/>' + Mir(traits + etq) + '</svg>' +
      (o.slice ? '<svg class="pl-mini" viewBox="0 0 1200 800" aria-hidden="true"><rect class="pl-papier" x="0" y="0" width="1200" height="800"/>' +
        Mir(['limite', 'maison', 'terrasse', 'pelouse', 'bassin', 'potager', 'allee', 'massifs', 'arbres', 'haie'].map(function (z) { return '<path pathLength="1" class="tr ' + (Z[z].c || '') + '" d="' + Z[z].t + '"/>'; }).join('')) + '</svg>' : '') +
      '</div>';
  }
  /* la flèche du nord et l'échelle graphique */
  var NORD = '<svg class="nord" viewBox="0 0 40 56" aria-hidden="true"><path d="M20 4L32 40L20 32L8 40Z" class="nf"/><path d="M20 4L20 32" /><text x="20" y="54" text-anchor="middle">N</text></svg>';
  var ECH = '<span class="ech" aria-hidden="true"><i></i><i></i><i></i><i></i><b>0</b><b>5</b><b>10 m</b></span>';
  function cote(txt, sens) { return '<span class="cote cote-' + sens + '" aria-hidden="true"><i></i><b>' + txt + '</b></span>'; }

  /* ================= les prestations ================= */
  var PR = {
    creation: ['Conception et création', 'Du relevé au plan, puis au chantier : un jardin dessiné pour votre terrain et votre façon d’y vivre.'],
    terrasse: ['Terrasses', 'Bois, pierre ou dalles, posées au bon niveau et à la bonne exposition, pour en profiter du matin au soir.'],
    maconnerie: ['Allées, murets, bordures', 'Pas japonais, gravier stabilisé, murets de pierre, bordures acier : les lignes qui tiennent le jardin.'],
    bassin: ['Bassins et piscines naturelles', 'Une eau claire filtrée par les plantes, un miroir d’eau ou une baignade sans chlore.'],
    massifs: ['Massifs et plantations', 'Graminées, vivaces, arbustes : des plantes choisies pour votre sol et votre exposition.'],
    gazon: ['Gazon', 'Sol préparé et nivelé, semis ou gazon en rouleaux, puis les premiers arrosages.'],
    eclairage: ['Éclairage de jardin', 'Une lumière basse et chaude qui guide les pas et révèle les arbres, sans éblouir.'],
    arrosage: ['Arrosage automatique', 'Goutte-à-goutte et arroseurs enterrés, programmés pour arroser juste ce qu’il faut.'],
    potager: ['Potager', 'Bacs surélevés et carrés de culture, pensés pour être faciles à entretenir.'],
    cloture: ['Clôtures et portails', 'Clôtures bois ou métal, brise-vue, portails et portillons.'],
    entretien: ['Entretien du jardin', 'Tailles, désherbage, feuilles, massifs : un jardin tenu, à l’année ou au passage.'],
    tonte: ['Tonte', 'À la bonne hauteur selon la saison, bordures nettes, herbe ramassée ou laissée en paillis.'],
    haies: ['Taille de haies', 'Au cordeau ou en souplesse, à la bonne période, déchets verts compris.'],
    debroussaillage: ['Débroussaillage', 'Ronces, friches, talus : le terrain rendu au propre, y compris là où la loi l’impose.'],
    elagage: ['Élagage', 'Taille douce, bois mort, branches qui gênent un toit ou une ligne, sans jamais étêter.'],
    abattage: ['Abattage', 'Les arbres dangereux ou malades, démontés pièce par pièce quand la place manque.'],
    dessouchage: ['Dessouchage', 'La souche rognée sous le niveau du sol, pour replanter ou semer à sa place.']
  };
  /* la photo de chaque prestation (zone du plan ou détail) */
  var PZ = P.pr || {};

  /* ================= les pages ================= */
  var defPages = {
    terrain: { nom: 'Le terrain', court: 'Terrain', dit: 'Accueil' },
    plan: { nom: 'Le plan', court: 'Plan', dit: 'Conception et création' },
    matieres: { nom: 'Les matières', court: 'Matières', dit: 'Bois, pierre, béton, vivant' },
    lumiere: { nom: 'La lumière', court: 'Lumière', dit: 'Soleil, ombre, éclairage' },
    entretien: { nom: 'L’entretien', court: 'Entretien', dit: 'Toute l’année' },
    arbres: { nom: 'Les arbres', court: 'Arbres', dit: 'Élagage, abattage, souches' },
    jardins: { nom: 'Les jardins', court: 'Jardins', dit: 'En photos' },
    projet: { nom: 'Votre projet', court: 'Votre projet', dit: 'Poser son projet sur le plan' }
  };
  var un = function () { for (var i = 0; i < arguments.length; i++) if (a(arguments[i])) return true; return false; };
  var veut = {
    plan: un('creation', 'terrasse', 'maconnerie', 'massifs', 'gazon', 'arrosage', 'potager', 'bassin', 'cloture', 'eclairage') && !(jardinier && !a('creation')),
    matieres: un('terrasse', 'maconnerie', 'cloture', 'bassin') || (a('creation') && !jardinier),
    lumiere: a('eclairage'),
    entretien: un('entretien', 'tonte', 'haies', 'debroussaillage'),
    arbres: un('elagage', 'abattage', 'dessouchage') || elagueur,
    jardins: PROS.length >= 3
  };
  var prio = elagueur ? ['arbres', 'jardins', 'entretien', 'plan', 'matieres', 'lumiere'] : ['jardins', 'plan', 'entretien', 'matieres', 'lumiere', 'arbres'];
  var garde = prio.filter(function (k) { return veut[k]; }).slice(0, 4);
  var ordre = elagueur ? ['arbres', 'plan', 'matieres', 'lumiere', 'entretien', 'jardins'] : ['plan', 'matieres', 'lumiere', 'entretien', 'arbres', 'jardins'];
  var ids = ['terrain'].concat(ordre.filter(function (k) { return garde.indexOf(k) >= 0; }), ['projet']);
  var PAGES = ids.map(function (k, i) { var p = defPages[k]; p.id = k; p.n = i + 1; return p; });
  var pg = function (id) { return PAGES[ids.indexOf(id)]; };
  var nCal = PAGES.length;
  function suivante(id) {
    var i = ids.indexOf(id), s = PAGES[(i + 1) % nCal];
    return '<a class="suite" href="#' + s.id + '"><span class="su-l">Calque suivant</span><span class="su-n">' + s.nom + '</span><span class="su-d">' + e(s.dit) + '</span><span class="su-f" aria-hidden="true"></span></a>';
  }
  function teteDePage(id, titre, chapo, photo, extra) {
    var p = pg(id);
    return '<header class="pt">' +
      '<p class="pt-cal"><span>Calque ' + p.n + ' sur ' + nCal + '</span><span>' + e(p.dit) + '</span></p>' +
      '<h1 class="pt-t mots">' + titre + '</h1>' +
      '<p class="pt-c monte">' + chapo + '</p>' +
      (photo ? '<figure class="pt-ph cadre">' + cote(extra && extra.l || '12,60', 'h') + cote(extra && extra.h || '8,40', 'v') + '<div class="ph">' + img(photo, '', '(max-width: 800px) 100vw, 50vw') + '</div></figure>' : '') +
      '</header>';
  }
  var illus = '<p class="illus">Photos d’illustration, à remplacer par les vôtres.</p>';
  function mots(t) { return t.split(' ').map(function (m, i) { return '<span class="m" style="--k:' + i + '"><span>' + m + '</span></span>'; }).join(' '); }

  var CONTENU = {};

  /* ---------------- LE TERRAIN (accueil) ---------------- */
  var titresPr = spec.map(function (k) { return PR[k] && PR[k][0]; }).filter(Boolean);
  var resume = titresPr.slice(0, 4).map(function (t, i) { return i ? t.charAt(0).toLowerCase() + t.slice(1) : t; }).join(', ');
  var disp = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];
  (function () {
    var heros = planche({ cls: 'pl-heros', fenetres: heroPh, photo: heroPh, alt: heroDuPro ? 'Un jardin de ' + nom : 'Un jardin contemporain', charge: 'eager', tailles: disp === 'c' ? '100vw' : '(max-width: 800px) 100vw, 58vw', slice: disp === 'c' });
    var cart = '<dl class="hc">' +
      '<div><dt>Métier</dt><dd>' + e(metier) + '</dd></div>' +
      '<div><dt>Lieu</dt><dd>' + e(ville) + (F.dans ? ', ' + e(F.dans) : '') + '</dd></div>' +
      '<div><dt>Prestations</dt><dd>' + e(resume) + '</dd></div>' +
      (tel ? '<div><dt>Téléphone</dt><dd><a ' + telLien + '>' + e(tel) + '</a></dd></div>' : '') +
      '</dl>';
    var kick = '<p class="h-k"><span class="h-met">' + e(metier) + '</span> <span class="h-vi">' + e(aVille) + '</span></p>';
    var titre = '<h1 class="h-t">' + mots(e(nom)) + '</h1>';
    var phrase = '<p class="h-p">' + (elagueur ? 'Élagage, abattage et soin des arbres' : jardinier ? 'Entretien de jardins, tonte, tailles et petits travaux' : 'Conception, création et entretien de jardins') + (ville ? ', ' + e(aVille) + (F.communes && F.communes.length ? ' et alentour' : ' et alentour') : '') + '.</p>';
    var cta = '<p class="h-cta"><a class="bt plein" href="#projet">Poser mon projet sur le plan</a>' + (tel ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</p>';
    var cartouche = '<div class="h-cart"><span>Plan masse</span><span>Échelle 1:200</span>' + NORD + ECH + '<span class="h-ind">Indice A, ' + e(dateTxt) + '</span></div>';
    var cadre = '<figure class="h-cadre">' + cote('32,40', 'h') + cote('21,60', 'v') + heros + cartouche +
      (heroDuPro ? '' : '<figcaption class="h-leg">Photo d’illustration</figcaption>') + '</figure>';
    var html;
    if (disp === 'b') html = '<section class="heros disp-b">' + cadre + '<div class="h-txt">' + kick + titre + phrase + cart + cta + '</div></section>';
    else if (disp === 'c') html = '<section class="heros disp-c"><div class="h-haut">' + kick + titre + '</div>' + cadre + '<div class="h-bas">' + phrase + cta + '</div></section>';
    else html = '<section class="heros disp-a"><div class="h-txt">' + kick + titre + phrase + cta + '</div>' + cadre + '</section>';

    /* la légende : toutes les prestations, chacune éclaire sa zone */
    var leg = '<section class="legende vigie" id="legende"><div class="lg-tete"><p class="et">La légende</p><h2 class="t2 mots">' + mots(elagueur ? 'Ce que je fais, de la cime à la souche' : 'Tout ce que je fais, sur un seul plan') + '</h2>' +
      (typeSel ? '<p class="note-type">Une sélection type : vos vraies prestations prennent leur place.</p>' : '<p class="lg-c">' + spec.length + ' prestations. Chaque ligne éclaire sa place sur le plan.</p>') + '</div>' +
      '<div class="lg-corps"><div class="lg-plan"><div class="lg-coller">' + planche({ cls: 'pl-leg', zph: P.zones || {}, petit: 1, etiquettes: true }) +
      '<p class="lg-act" aria-live="polite"><span class="lg-n"></span><span class="lg-z"></span></p></div></div>' +
      '<ol class="lg-l">' + spec.map(function (k, i) {
        if (!PR[k]) return '';
        var cible = k === 'creation' ? 'plan' : (k === 'eclairage' ? 'lumiere' : (['entretien', 'tonte', 'haies', 'debroussaillage'].indexOf(k) >= 0 ? 'entretien' : (['elagage', 'abattage', 'dessouchage'].indexOf(k) >= 0 ? 'arbres' : (['terrasse', 'maconnerie', 'cloture', 'bassin'].indexOf(k) >= 0 ? 'matieres' : 'plan'))));
        if (ids.indexOf(cible) < 0) cible = 'projet';
        return '<li class="lg-r" data-k="' + k + '" data-z="' + (ZP[k] || []).join(' ') + '" style="--i:' + i + '">' +
          '<span class="lg-sw sw-' + (ZP[k] || ['limite'])[0] + '" aria-hidden="true"></span>' +
          '<div class="lg-x"><h3>' + PR[k][0] + '</h3><p>' + PR[k][1] + '</p><a href="#' + cible + '" class="lg-lien">' + (cible === 'projet' ? 'En parler' : 'Voir ' + pg(cible).nom.toLowerCase()) + '</a></div>' +
          (PZ[k] ? '<figure class="lg-ph cadre"><div class="ph">' + img(PZ[k], '', '(max-width: 800px) 40vw, 16vw') + '</div></figure>' : '') +
          '</li>';
      }).join('') + '</ol></div>' + illus + '</section>';

    /* les détails : trois lignes qui font un jardin */
    var L = P.lignes || {};
    var DET = [['A', 'limite', 'La limite', 'Ce qui ferme le jardin et ce qui le laisse respirer : une haie libre, un mur, une clôture ajourée.', '18,00'],
      ['B', 'bordure', 'La bordure', 'Entre la pelouse et le massif, une ligne d’acier ou de pierre : c’est elle qui fait paraître le jardin tenu.', '0,12'],
      ['C', 'seuil', 'Le seuil', 'La marche de la terrasse, la première dalle, le pas de la porte : le jardin commence là.', '1,20']];
    var lignes = '<section class="lignes"><div class="li-t"><p class="et">Les détails</p><h2 class="t2 mots">' + mots('Trois lignes qui font un jardin') + '</h2></div><div class="li-g">' +
      DET.map(function (d, i) {
        return '<figure class="li-i li-' + i + '"><div class="cadre">' + cote(d[4], 'h') + '<div class="ph">' + img(L[d[1]], d[2], '(max-width: 800px) 90vw, 34vw') + '</div></div>' +
          '<figcaption class="monte"><span class="li-ref">Détail ' + d[0] + '</span><b>' + d[2] + '</b><span>' + d[3] + '</span></figcaption></figure>';
      }).join('') + '</div></section>';

    /* ses mots, ou le manifeste */
    var mani = F.description
      ? '<section class="mani"><p class="et">Ses mots</p><blockquote class="mani-q monte">« ' + e(F.description) + ' »</blockquote><p class="mani-s">' + e(prenom ? prenom + ', ' + nom : nom) + '</p></section>'
      : '<section class="mani"><p class="et">La méthode</p><p class="mani-q mots">' + mots(elagueur ? 'Un arbre se lit avant de se tailler.' : jardinier ? 'Un jardin tenu, c’est un jardin que l’on regarde.' : 'Un jardin se dessine avant de se planter.') + '</p>' +
        '<p class="mani-s monte">' + (elagueur ? 'On regarde sa forme, son état, ce qui l’entoure. Puis on coupe juste ce qu’il faut, au bon endroit.' : jardinier ? 'Les bonnes tailles au bon moment, des bordures nettes, des massifs propres : le jardin garde ses lignes toute l’année.' : 'On mesure, on dessine, on cote. Le chantier suit le plan, et le jardin tient ses promesses saison après saison.') + '</p></section>';

    /* ses jardins (photos du prospect) */
    var vrais = PROS.length ? '<section class="vrais"><div class="vr-t"><p class="et">Ses jardins, en vrai</p><h2 class="t2 mots">' + mots('Sur le terrain') + '</h2>' +
      (ids.indexOf('jardins') >= 0 ? '<a class="bt" href="#jardins">Toutes les photos</a>' : '') + '</div><div class="vr-l">' +
      PROS.slice(0, 4).map(function (p, i) { return '<figure class="cadre vr-' + i + '"><div class="ph">' + img(p, 'Photo de ' + nom, '(max-width: 800px) 70vw, 30vw') + '</div></figure>'; }).join('') + '</div></section>' : '';

    /* le secteur */
    var com = F.communes || [];
    var secteur = '<section class="secteur"><p class="et">Le secteur</p><div class="se-g"><p class="se-v">' + e(ville) + '</p>' +
      '<div class="se-x"><p class="se-d">' + (F.dans ? e(F.dans).replace(/^./, function (c) { return c.toUpperCase(); }) + (F.cp ? ', ' + e(F.cp) : '') : (F.cp ? e(F.cp) : 'Et alentour')) + '</p>' +
      (com.length ? '<ul class="se-l">' + com.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p class="vide">Ici, les communes où vous intervenez.</p>') +
      '<p class="se-q">Votre commune n’y est pas ? Posez quand même votre projet : on vous dira.</p></div></div></section>';
    CONTENU.terrain = html + leg + lignes + mani + vrais + secteur + suivante('terrain');
  })();

  /* ---------------- LE PLAN (création) : les calques ---------------- */
  var CALQUES = [
    ['Le relevé', 'On commence par mesurer : le terrain, les niveaux, l’exposition, les vues à garder ou à cacher, les arbres déjà là, la nature du sol. Rien ne se dessine avant.'],
    ['L’esquisse', 'Les grandes zones d’abord : où l’on reçoit, où l’on joue, ce qui se cultive, ce qui protège. On en parle, on déplace, on recommence.'],
    ['Le plan', 'Chaque ligne a sa cote : allées, massifs, arbres à leur taille adulte, matières. Le plan devient la base du chiffrage.'],
    ['Le chantier', 'Le plan se pose sur le terrain : piquets, cordeaux, niveaux. Terrassement et maçonnerie d’abord, le vivant ensuite, à la bonne saison.'],
    ['Le jardin', 'Puis le plan s’efface sous le jardin. Il reste pour la suite : l’entretien, les plantes à remplacer, les envies d’après.']
  ];
  var courbes = 'M40 236C300 200 620 280 1166 214M36 470C380 420 700 520 1168 450M32 690C340 650 760 730 1170 690';
  var RELEVE = '<path pathLength="1" class="tr fort" d="' + Z.limite.t + '"/><path pathLength="1" class="tr" d="' + Z.maison.t + '"/>' +
    '<path pathLength="1" class="tr" d="' + ARB.slice(0, 2).map(function (t) { return Ci(t[0], t[1], t[2]) + 'M' + (t[0] - 6) + ' ' + t[1] + 'h12M' + t[0] + ' ' + (t[1] - 6) + 'v12'; }).join('') + '"/>' +
    '<path pathLength="1" class="tr fin" d="' + courbes + '"/><path pathLength="1" class="tr" d="M780 560l120 70M900 630l-24 -2M900 630l-12 -20"/>' +
    '<g class="etq"><text x="250" y="186" text-anchor="middle">MAISON</text><text x="940" y="610" text-anchor="middle">PENTE 4 %</text><text x="600" y="420" text-anchor="middle">SOL LIMONEUX</text><text x="' + (ARB[1][0] - 55) + '" y="' + (ARB[1][1] - ARB[1][2] - 22) + '" text-anchor="middle">CHÊNE</text><text x="' + (ARB[0][0] + 10) + '" y="' + (ARB[0][1] + ARB[0][2] + 28) + '" text-anchor="middle">TILLEUL</text><text x="330" y="560" text-anchor="middle">VUE À GARDER</text><text x="1180" y="32" text-anchor="end">+0,00</text></g>';
  var ESQ = '<path class="esq" d="' + Rc(70, 300, 400, 130) + '"/><path class="esq" d="' + Rc(520, 290, 480, 320) + '"/><path class="esq" d="' + Rc(760, 80, 340, 150) + '"/><path class="esq" d="' + Rc(80, 480, 250, 140) + '"/><path class="esq" d="' + Rc(540, 650, 460, 86) + '"/><path class="esq" d="M1128 58h28v694h-28z"/>' +
    '<g class="etq gros"><text x="270" y="376" text-anchor="middle">RECEVOIR</text><text x="760" y="462" text-anchor="middle">JOUER</text><text x="930" y="168" text-anchor="middle">SE BAIGNER</text><text x="205" y="560" text-anchor="middle">CULTIVER</text><text x="770" y="706" text-anchor="middle">FLEURIR</text><text x="1112" y="420" text-anchor="middle" transform="rotate(90 1112 420)">S’ISOLER</text></g>';
  var piq = ''; [[70, 300], [470, 300], [70, 430], [470, 430], [520, 290], [1000, 290], [520, 610], [1000, 610], [760, 80], [1100, 80], [760, 230], [1100, 230], [540, 650], [1000, 650]].forEach(function (p) { piq += Xx(p[0], p[1], 8); });
  var CHANT = '<path pathLength="1" class="tr acc" d="' + piq + '"/><path pathLength="1" class="tr tirets acc" d="M30 300H500M30 430H500M520 260V640M1000 260V640M760 50V250M520 290H1100"/>' +
    '<g class="etq"><text x="270" y="290" text-anchor="middle">+0,15</text><text x="760" y="282" text-anchor="middle">+0,00</text><text x="930" y="250" text-anchor="middle">−1,20</text><text x="770" y="644" text-anchor="middle">−0,05</text></g>';
  if (veut.plan && ids.indexOf('plan') >= 0) {
    var photoJ = PROS[1] || PROS[0] || P.jardin || (P.heros || [])[1];
    var etage = CALQUES.map(function (c, i) {
      var contenu = i === 0 ? '<svg viewBox="0 0 1200 800" aria-hidden="true">' + Mir(RELEVE) + '</svg>'
        : i === 1 ? '<svg viewBox="0 0 1200 800" aria-hidden="true">' + Mir(ESQ) + '</svg>'
          : i === 2 ? planche({ cls: 'pl-cq', etiquettes: true })
            : i === 3 ? '<svg viewBox="0 0 1200 800" aria-hidden="true">' + Mir(CHANT) + '</svg>'
              : planche({ cls: 'pl-cq pl-fin', fenetres: photoJ, photo: photoJ, tailles: '(max-width: 800px) 100vw, 55vw', etiquettes: false });
      return '<div class="cq cq-' + i + '" data-i="' + i + '"><span class="cq-onglet">' + c[0] + '</span><div class="cq-d">' + contenu + '</div></div>';
    }).join('');
    var txt = CALQUES.map(function (c, i) { return '<div class="cqt" data-i="' + i + '"><p class="cqt-n">' + c[0] + '</p><p class="cqt-p">' + c[1] + '</p></div>'; }).join('');
    var dans = [['Le plan masse', 'Le jardin vu de dessus, coté, avec ses zones, ses circulations, ses arbres à leur taille adulte.'],
      ['La palette végétale', 'Les plantes retenues, leur hauteur, leur floraison, leur besoin en eau et en soleil.'],
      ['Les coupes et les détails', 'Les niveaux, les marches, les terrasses, les murets : ce qui se construit, dessiné en coupe.'],
      ['Le chiffrage', 'Poste par poste, pour savoir ce que coûte chaque partie et décider en connaissance.'],
      ['Le phasage', 'Ce qui se fait cette saison, ce qui peut attendre : un jardin se construit aussi en plusieurs fois.']];
    CONTENU.plan = teteDePage('plan', mots('Du terrain au jardin, calque par calque'), 'Un projet de jardin se construit comme un projet d’architecture : on relève, on esquisse, on dessine, on construit. Faites défiler : les calques se posent les uns sur les autres.', null) +
      '<section class="calques" id="calques"><div class="cq-coller"><div class="cq-scene">' + etage + '</div><div class="cq-txt">' + txt +
      '<div class="cq-jauge" aria-hidden="true">' + CALQUES.map(function () { return '<i></i>'; }).join('') + '</div></div></div></section>' +
      '<section class="contenu-projet"><div class="cp-t"><p class="et">Ce que contient un projet</p><h2 class="t2 mots">' + mots('Selon la taille du jardin') + '</h2>' +
      '<p class="cp-c monte">Un petit jardin de ville n’a pas besoin de tout cela. Un grand terrain, si. Le dossier s’adapte au projet.</p></div>' +
      '<table class="tab"><tbody>' + dans.map(function (d) { return '<tr class="monte"><th scope="row">' + d[0] + '</th><td>' + d[1] + '</td></tr>'; }).join('') + '</tbody></table></section>' +
      faq('Les questions', [
        ['Faut-il un plan pour un petit jardin ?', 'Même pour quelques mètres carrés, un plan évite les erreurs qui coûtent : un arbre trop près de la maison, une terrasse à l’ombre, une allée qui ne mène nulle part.'],
        ['Combien de temps entre le plan et le jardin ?', 'Quelques semaines pour dessiner et ajuster. Le chantier suit ensuite les saisons : on construit presque toute l’année, on plante surtout d’octobre à mars.'],
        ['Peut-on le faire en plusieurs fois ?', 'Oui, c’est même l’un des rôles du plan : savoir dans quel ordre avancer sans rien défaire.'],
        ['Et mes réalisations ?', '<span class="vide">Ici, vos projets terminés, avec leurs plans et leurs photos.</span>']
      ]) + suivante('plan');
  }

  /* ---------------- LES MATIÈRES ---------------- */
  function faq(t, l) {
    return '<section class="faq"><p class="et">' + t + '</p><div class="faq-l">' + l.map(function (q, i) {
      return '<details class="monte"' + (i === 0 ? ' open' : '') + '><summary><span>' + q[0] + '</span><i aria-hidden="true"></i></summary><p>' + q[1] + '</p></details>';
    }).join('') + '</div></section>';
  }
  if (ids.indexOf('matieres') >= 0) {
    var M = P.matieres || {};
    var ECHS = [['bois', 'Le bois', 'Chaleureux sous les pieds. Il grise avec le temps, sauf si on l’huile chaque année.', 'Lames, bardage, clôtures'],
      ['pierre', 'La pierre', 'Calcaire, granit ou schiste, en dalles, en pas japonais ou en murets secs. Elle ne bouge pas.', 'Dalles, murets, marches'],
      ['beton', 'Le béton', 'Des lignes nettes et de grands formats. Brut, poli ou désactivé, il dessine le jardin contemporain.', 'Dalles, bordures, emmarchements'],
      ['gravier', 'Le gravier', 'Drainant, il laisse l’eau rejoindre le sol. Stabilisé, il devient une allée sur laquelle on roule.', 'Allées, cours, paillage minéral'],
      ['acier', 'L’acier', 'Bordures fines et bacs en acier corten : il rouille d’une patine qui le protège.', 'Bordures, bacs, marches'],
      ['vivant', 'Le vivant', 'Graminées, vivaces, arbustes : la seule matière qui pousse, et celle qui change tout au fil des saisons.', 'Massifs, haies, couvre-sols']];
    var deck = a('terrasse') || !a('maconnerie');
    var COUCHES = deck ? [['Lames, jeu de 5 mm', 'lames', 29.5], ['Lambourdes', 'lamb', 47], ['Plots réglables', 'plots', 66], ['Géotextile', 'geo', 82], ['Sol compacté', 'sol', 95]]
      : [['Pavés ou dalles', 'lames', 30], ['Lit de pose en sable', 'lamb', 43], ['Grave compactée', 'plots', 59], ['Géotextile', 'geo', 74], ['Fond de forme', 'sol', 86]];
    /* la coupe, dessinée en traits */
    var cp = '';
    if (deck) {
      var lm = ''; for (var i = 0; i < 9; i++) lm += Rc(60 + i * 96, 60, 90, 22);
      var lb = ''; [140, 460, 780].forEach(function (x) { lb += Rc(x, 90, 50, 46); });
      var pl = ''; [165, 485, 805].forEach(function (x) { pl += 'M' + (x - 30) + ' 196h60M' + (x - 10) + ' 196V136M' + (x + 10) + ' 196V136M' + (x - 25) + ' 136h50'; });
      cp = '<path pathLength="1" class="tr cc-lames" d="' + lm + '"/><path pathLength="1" class="tr cc-lamb" d="' + lb + '"/><path pathLength="1" class="tr cc-plots" d="' + pl + '"/>' +
        '<path pathLength="1" class="tr tirets cc-geo" d="M40 200H920"/><path pathLength="1" class="tr cc-sol" d="M40 206H920M60 206l-20 24M110 206l-20 24M160 206l-20 24M210 206l-20 24M260 206l-20 24M310 206l-20 24M360 206l-20 24M410 206l-20 24M460 206l-20 24M510 206l-20 24M560 206l-20 24M610 206l-20 24M660 206l-20 24M710 206l-20 24M760 206l-20 24M810 206l-20 24M860 206l-20 24M910 206l-20 24"/>';
    } else {
      var pv = ''; for (var j = 0; j < 10; j++) pv += Rc(60 + j * 86, 60, 82, 26);
      cp = '<path pathLength="1" class="tr cc-lames" d="' + pv + '"/><path pathLength="1" class="tr cc-lamb" d="M60 96H920M60 110H920"/><path pathLength="1" class="tr cc-plots" d="M60 112H920M60 170H920' + aleas(40, 70, 120, 840, 44, 3) + '"/>' +
        '<path pathLength="1" class="tr tirets cc-geo" d="M40 178H920"/><path pathLength="1" class="tr cc-sol" d="M40 186H920M60 186l-20 24M140 186l-20 24M220 186l-20 24M300 186l-20 24M380 186l-20 24M460 186l-20 24M540 186l-20 24M620 186l-20 24M700 186l-20 24M780 186l-20 24M860 186l-20 24"/>';
    }
    CONTENU.matieres = teteDePage('matieres', mots('Six matières, et la façon de les poser'), 'Un jardin contemporain tient à peu de choses : quelques matières franches, bien assemblées, et des plantes qui les adoucissent.', M.tete || M.bois, { l: '4,80', h: '3,20' }) +
      '<section class="echantillons"><p class="et">La planche d’échantillons</p><div class="ech-g">' + ECHS.map(function (x, i) {
        return '<figure class="ech-i ech-' + i + ' monte"><div class="cadre"><div class="ph">' + img(M[x[0]], x[1], '(max-width: 800px) 50vw, 25vw') + '</div></div>' +
          '<figcaption><span class="ech-ref">' + x[3] + '</span><b>' + x[1] + '</b><span>' + x[2] + '</span></figcaption></figure>';
      }).join('') + '</div>' + illus + '</section>' +
      '<section class="coupe vigie"><div class="co-t"><p class="et">La coupe</p><h2 class="t2 mots">' + mots(deck ? 'Une terrasse bois, vue en coupe' : 'Une allée, vue en coupe') + '</h2>' +
      '<p class="monte">Ce qui fait durer une terrasse ne se voit pas : ce qu’il y a dessous. Chaque couche a son rôle.</p></div>' +
      '<div class="co-d"><svg class="co-svg" viewBox="0 0 960 240" aria-hidden="true">' + cp + '</svg><ol class="co-l">' +
      COUCHES.map(function (c, i) { return '<li style="--i:' + i + ';--y:' + c[2] + '%"><span class="co-n">' + c[0] + '</span></li>'; }).join('') + '</ol></div>' +
      (M.coupe ? '<figure class="co-ph cadre">' + cote('6,00', 'h') + '<div class="ph">' + img(M.coupe, '', '(max-width: 800px) 100vw, 60vw') + '</div></figure>' : '') + '</section>' +
      faq('Avant de poser', [
        ['Faut-il une autorisation ?', 'Une terrasse de plain-pied n’en demande généralement pas. Une clôture, une terrasse surélevée ou un abri peuvent demander une déclaration préalable selon la commune : on vérifie le plan local d’urbanisme avant de commencer.'],
        ['Bois ou composite ?', 'Le bois vit et grise, le composite reste stable mais chauffe davantage au soleil. Le choix dépend de l’exposition et de l’entretien que vous acceptez.'],
        ['Et la pluie ?', 'Une terrasse en dalles garde une légère pente pour que l’eau s’en aille ; une allée en gravier la laisse rejoindre le sol.']
      ]) + suivante('matieres');
  }

  /* ---------------- LA LUMIÈRE ---------------- */
  if (ids.indexOf('lumiere') >= 0) {
    var N = P.nuit || [];
    var ombres = ARB.map(function (t, i) { return '<ellipse class="omb omb-' + i + '" cx="0" cy="0" rx="' + (t[2] * 1.5) + '" ry="' + (t[2] * 0.8) + '"/>'; }).join('');
    var LUM = [['Peu de points, bien placés', 'Un arbre éclairé par le pied, une allée balisée au ras du sol, une marche signalée. Le reste du jardin reste dans l’ombre, et c’est ce qui le rend beau.'],
      ['Une lumière chaude et basse', 'Une teinte chaude, jamais de projecteur dirigé vers les fenêtres : la lumière se pose, elle n’éblouit pas.'],
      ['Des circuits séparés', 'La terrasse, l’allée, les arbres, chacun sur son interrupteur ou sa minuterie. On allume ce dont on a besoin.'],
      ['La nuit respectée', 'On éclaire vers le sol, jamais vers le ciel, et on éteint dans la nuit : les oiseaux, les chauves-souris et les insectes en ont besoin.']];
    CONTENU.lumiere = teteDePage('lumiere', mots('Le jardin, du matin à la nuit'), 'Avant de planter, on regarde où tombe le soleil. Après le coucher, on choisit ce que la lumière montre.', N[0], { l: '9,20', h: '6,10' }) +
      '<section class="soleil" id="soleil"><div class="so-coller"><div class="so-scene"><div class="pl pl-so"><svg viewBox="0 0 1200 800" aria-hidden="true">' +
      '<g class="so-omb"><path class="omb-m" d="' + Rc(mX(MIR ? 430 : 70), 60, 360, 240) + '"/>' + ombres + '</g></svg>' + planche({ cls: 'pl-sol', etiquettes: true }) +
      '<svg class="so-ciel" viewBox="0 0 1200 800" aria-hidden="true"><path class="so-arc" d="M1180 400A580 380 0 0 1 20 400"/><g class="so-astre"><circle r="26"/><path d="M0 -40v-12M0 40v12M-40 0h-12M40 0h12M28 28l9 9M-28 -28l-9 -9M28 -28l9 -9M-28 28l-9 9"/></g></svg></div></div>' +
      '<div class="so-txt"><p class="et">La course du soleil</p><p class="so-h"><span class="so-heure">7 h</span></p><p class="so-p"></p>' +
      '<p class="so-n">Sur ce plan, nord en haut. Faites défiler : la journée passe.</p></div></div></section>' +
      '<section class="nuit vigie"><div class="nu-ph"><div class="ph">' + img(N[1] || N[0], 'Un jardin éclairé de nuit', '100vw') + '</div></div>' +
      '<div class="nu-g"><div class="nu-t"><p class="et">Le jardin de nuit</p><h2 class="t2 mots">' + mots('Ce que la lumière choisit de montrer') + '</h2></div>' +
      '<div class="nu-plan">' + planche({ cls: 'pl-nuit', zones: ['limite', 'maison', 'terrasse', 'pelouse', 'bassin', 'allee', 'massifs', 'arbres', 'haie', 'eclairage'], etiquettes: false }) +
      '<div class="nu-pts" aria-hidden="true">' + ECL.map(function (p, i) { return '<i style="left:' + (mX(p[0]) / 12).toFixed(2) + '%;top:' + (p[1] / 8).toFixed(2) + '%;--i:' + i + '"></i>'; }).join('') + '</div></div>' +
      '<ul class="nu-l">' + LUM.map(function (l) { return '<li class="monte"><b>' + l[0] + '</b><span>' + l[1] + '</span></li>'; }).join('') + '</ul></div>' +
      '<div class="nu-bande">' + N.slice(2, 5).map(function (k) { return '<figure class="cadre"><div class="ph">' + img(k, '', '(max-width: 800px) 70vw, 33vw') + '</div></figure>'; }).join('') + '</div>' + illus + '</section>' +
      suivante('lumiere');
  }

  /* ---------------- L'ENTRETIEN ---------------- */
  var ANNEE = [
    ['tonte', 'Tonte', [0, 0, 1, 2, 2, 2, 2, 2, 2, 2, 1, 0]],
    ['haies', 'Taille des haies', [1, 1, 0, 0, 0, 0, 0, 0, 2, 2, 1, 0]],
    ['arbustes', 'Taille des arbustes', [0, 2, 2, 0, 0, 1, 1, 0, 1, 0, 0, 0]],
    ['elagage', 'Élagage', [2, 2, 1, 0, 0, 0, 0, 1, 1, 1, 2, 2]],
    ['desherbage', 'Désherbage, binage', [0, 0, 1, 2, 2, 2, 2, 1, 1, 0, 0, 0]],
    ['plantations', 'Plantations', [0, 1, 2, 1, 0, 0, 0, 0, 1, 2, 2, 1]],
    ['gazon', 'Semis de gazon', [0, 0, 1, 2, 1, 0, 0, 0, 2, 1, 0, 0]],
    ['arrosage', 'Arrosage', [0, 0, 0, 1, 2, 2, 2, 2, 1, 0, 0, 0]],
    ['feuilles', 'Feuilles mortes', [0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 1]],
    ['paillage', 'Paillage', [0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1, 0]]
  ];
  if (ids.indexOf('entretien') >= 0) {
    var E = P.entretien || [];
    var ceMois = ANNEE.filter(function (r) { return r[2][mois] > 0; });
    var gantt = '<div class="ga vigie" style="--m:' + mois + '"><div class="ga-tete"><span></span>' + MC.map(function (m, i) { return '<span class="' + (i === mois ? 'ici' : '') + '"><b>' + m + '</b><i>' + m.charAt(0) + '</i></span>'; }).join('') + '</div>' +
      ANNEE.map(function (r, ri) {
        return '<div class="ga-r" style="--r:' + ri + '"><span class="ga-n">' + r[1] + '</span>' + r[2].map(function (v, i) {
          var g = i > 0 && r[2][i - 1] > 0, d = i < 11 && r[2][i + 1] > 0;
          return '<span class="ga-c' + (i === mois ? ' ici' : '') + '">' + (v ? '<i class="f' + v + (g ? ' g' : '') + (d ? ' d' : '') + '" style="--c:' + i + '"></i>' : '') + '</span>';
        }).join('') + '</div>';
      }).join('') +
      '<div class="ga-auj" aria-hidden="true"><span class="' + (mois >= 6 ? 'fin' : '') + '" style="grid-column:' + (mois >= 6 ? 2 + ' / ' + (mois + 3) : (mois + 2) + ' / 14') + '">Aujourd’hui, ' + e(dateTxt) + '</span></div></div>';
    CONTENU.entretien = teteDePage('entretien', mots('Un jardin tenu, toute l’année'), (jardinier ? 'Le métier de jardinier, c’est la régularité : ' : 'L’entretien, c’est la régularité : ') + 'les bons gestes au bon mois, et un jardin qui garde ses lignes.', E[0], { l: '14,00', h: '9,30' }) +
      '<section class="planning"><div class="pn-t"><p class="et">Le planning de l’année</p><h2 class="t2 mots">' + mots('Ce qui se fait, mois par mois') + '</h2>' +
      '<p class="monte">Trait plein : la pleine saison. Trait clair : quand le temps le permet.</p></div>' + gantt +
      '<div class="pn-mois"><p class="et">En ' + MOIS[mois] + '</p><p class="pn-l">' + ceMois.map(function (r, i) { return i ? r[1].charAt(0).toLowerCase() + r[1].slice(1) : r[1]; }).join(', ') + '.</p>' +
      (mois >= 2 && mois <= 6 ? '<p class="pn-n">De mi-mars à fin juillet, on évite de tailler les haies : les oiseaux y nichent.</p>' : '<p class="pn-n">Pas de taille de haies de mi-mars à fin juillet : les oiseaux y nichent.</p>') + '</div></section>' +
      '<section class="formules"><div class="fo-g"><div class="fo monte"><p class="et">À l’année</p><h3>Le contrat d’entretien</h3><p>Des passages réguliers, un calendrier fixé ensemble, la même personne qui connaît votre jardin.</p></div>' +
      '<div class="fo monte"><p class="et">Au passage</p><h3>L’intervention ponctuelle</h3><p>Une remise en état, une haie, un terrain avant une vente ou au retour de l’été.</p></div>' +
      '<div class="fo fo-vide monte"><p class="et">Vos formules</p><p class="vide">Ici, vos formules et vos tarifs, tels que vous les pratiquez.</p></div></div>' +
      (F.sap ? '<div class="sap monte"><p class="sap-n">50 %</p><div><h3>de crédit d’impôt</h3><p>Les petits travaux de jardinage chez un particulier, déclarés en services à la personne, ouvrent droit à un crédit d’impôt de 50 % des sommes versées, dans la limite de 5 000 € de dépenses par an et par foyer.</p></div></div>'
        : '<div class="sap sap-vide monte"><p class="vide">Ici, si votre entreprise est déclarée « services à la personne » : le crédit d’impôt de 50 % pour vos clients.</p></div>') + '</section>' +
      (E.length > 1 ? '<section class="gestes"><div class="ge-l">' + E.slice(1, 4).map(function (k, i) { return '<figure class="cadre ge-' + i + '"><div class="ph">' + img(k, '', '(max-width: 800px) 80vw, 30vw') + '</div></figure>'; }).join('') + '</div>' + illus + '</section>' : '') +
      faq('Les questions', [
        ['À quelle fréquence passer ?', 'Cela dépend du jardin : une pelouse se tond tous les dix à quinze jours au printemps, une haie se taille une à deux fois par an. Le calendrier se fixe ensemble.'],
        ['Faut-il être présent ?', 'Non, si l’accès au jardin est possible. Un mot après chaque passage dit ce qui a été fait.'],
        ['Et les déchets verts ?', 'Ils peuvent être évacués, ou broyés et laissés en paillage au pied des massifs. <span class="vide">Ici, votre façon de faire.</span>']
      ]) + suivante('entretien');
  }

  /* ---------------- LES ARBRES ---------------- */
  if (ids.indexOf('arbres') >= 0) {
    var A = P.arbres || {};
    var NIV = [[20, 'La cime', 'Démontage', 'Quand l’arbre ne peut pas tomber d’un bloc, il se démonte par le haut, pièce par pièce, retenu à la corde.', A.cime, 'abattage'],
      [14, 'Le houppier', 'Taille douce', 'Bois mort, branches qui se croisent, éclaircie : l’arbre garde sa forme, il respire mieux.', A.houppier, 'elagage'],
      [7, 'Les charpentières', 'Dégager', 'Une branche sur un toit, une ligne, une façade : on la raccourcit au bon endroit, sans étêter.', A.charpente, 'elagage'],
      [2, 'La haie', 'Taille', 'Au cordeau ou en souplesse, sur les deux faces et le dessus, à la bonne période.', A.haie, 'haies'],
      [0, 'La souche', 'Rognage', 'La souche est broyée sous le niveau du sol : on peut replanter ou semer à sa place.', A.souche, 'dessouchage']];
    var arbre = '<svg class="ar-svg" viewBox="0 0 400 800" aria-hidden="true">' +
      '<path pathLength="1" class="tr fort" d="M190 760L194 520L186 420M210 760L206 520L214 420"/>' +
      '<path pathLength="1" class="tr" d="M194 520C170 470 130 430 96 380M206 520C236 470 270 440 300 386M190 440C180 380 160 300 150 220M210 440C222 370 240 300 252 214M200 430V140"/>' +
      '<path pathLength="1" class="tr acc" d="M200 60C120 60 70 110 66 170C30 200 26 270 60 310C40 360 70 420 130 424C160 450 240 450 270 424C330 424 362 368 340 316C376 276 368 200 330 172C326 110 276 60 200 60Z"/>' +
      '<path pathLength="1" class="tr" d="M30 760H370"/><path class="sol-h" d="M30 760H370V790H30Z"/>' +
      '<path pathLength="1" class="tr" d="M240 762h110v-56c0-14-110-14-110 0z"/>' +
      '</svg>';
    var regle = '<div class="ar-regle" aria-hidden="true">' + [20, 16, 12, 8, 4, 0].map(function (h) { return '<span style="--h:' + h + '"><b>' + h + ' m</b></span>'; }).join('') + '<i class="ar-curseur"></i></div>';
    CONTENU.arbres = teteDePage('arbres', mots('De la cime à la souche'), 'Élaguer, ce n’est pas couper le plus possible : c’est enlever ce qu’il faut, au bon endroit, à la bonne saison. L’arbre se lit de haut en bas.', A.tete || A.cime, { l: '3,60', h: '18,00' }) +
      '<section class="elevation" id="elevation"><div class="ar-g"><div class="ar-dessin"><div class="ar-coller"><p class="et">L’élévation</p>' + regle + arbre + '</div></div>' +
      '<ol class="ar-l">' + NIV.map(function (n, i) {
        return '<li class="ar-n" data-h="' + n[0] + '" data-i="' + i + '"><p class="ar-h">' + n[0] + ' m</p><h3>' + n[1] + '</h3><p class="ar-v">' + n[2] + '</p><p>' + n[3] + '</p>' +
          (n[4] ? '<figure class="cadre"><div class="ph">' + img(n[4], '', '(max-width: 800px) 90vw, 34vw') + '</div></figure>' : '') + '</li>';
      }).join('') + '</ol></div>' + illus + '</section>' +
      '<section class="loi"><p class="et">Quand et comment</p><div class="loi-g">' +
      '<div class="monte"><h3>La saison</h3><p>Les grosses tailles se font hors sève, de novembre à mars. Les haies, on évite de les tailler de mi-mars à fin juillet : les oiseaux y nichent.</p></div>' +
      '<div class="monte"><h3>Les distances</h3><p>Un arbre de plus de 2 m se plante à au moins 2 m de la limite du voisin, une haie basse à 50 cm. Les branches qui dépassent chez lui peuvent devoir être coupées.</p></div>' +
      '<div class="monte"><h3>Ce qu’on ne fait pas</h3><p>Étêter un arbre l’affaiblit : il repart en rejets fragiles et se met à pourrir par le haut. On réduit, on ne décapite pas.</p></div></div></section>' +
      faq('Les questions', [
        ['Faut-il une autorisation pour abattre ?', 'Souvent non dans un jardin privé. Mais un arbre protégé par le plan local d’urbanisme, en espace boisé classé ou près d’un monument, demande une déclaration : on vérifie avant.'],
        ['Et le bois ?', 'Il peut être laissé en bûches, broyé en paillage ou évacué. <span class="vide">Ici, votre façon de faire.</span>'],
        ['Un arbre penche après une tempête ?', 'N’attendez pas : appelez, décrivez-le, envoyez une photo. Un arbre fragilisé se traite vite.' + (tel ? ' <a ' + telLien + '>' + e(tel) + '</a>' : '')]
      ]) + suivante('arbres');
  }

  /* ---------------- LES JARDINS (photos du prospect) ---------------- */
  if (ids.indexOf('jardins') >= 0) {
    CONTENU.jardins = teteDePage('jardins', mots('Des jardins, en vrai'), 'Les photos de ' + e(nom) + ', comme sur une planche de rendu. Chacune pourra recevoir son lieu, sa saison, ce qui a été fait.', null) +
      '<section class="planche-ph"><div class="pp-g">' + PROS.map(function (p, i) {
        var r = (p.l / p.h).toFixed(3);
        return '<figure class="pp-i monte" style="--r:' + r + '"><div class="cadre"><div class="ph">' + img(p, 'Photo de ' + nom, '(max-width: 800px) 100vw, 45vw') + '</div></div>' +
          '<figcaption><span class="pp-ref">Planche ' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><span class="vide">Ici, le lieu et ce qui a été fait.</span></figcaption></figure>';
      }).join('') + '</div>' + (F.photos_credit ? '<p class="illus">Photos ' + e(F.photos_credit) + '.</p>' : '') + '</section>' + suivante('jardins');
  }

  /* ---------------- VOTRE PROJET : le plan à poser ---------------- */
  var ELEM = elagueur
    ? [['elagage', 'Élagage'], ['abattage', 'Abattage'], ['souches', 'Souches'], ['haie', 'Haies'], ['friche', 'Débroussaillage']]
    : [['terrasse', 'Terrasse'], ['pelouse', 'Pelouse'], ['massifs', 'Massifs'], ['arbres', 'Arbres'], ['haie', 'Haie'], ['allee', 'Allée'], ['bassin', 'Bassin'], ['potager', 'Potager'], ['eclairage', 'Éclairage'], ['arrosage', 'Arrosage'], ['cloture', 'Clôture'], ['entretien', 'Entretien']];
  /* ce que la fiche propose passe en premier ; un jardinier ne propose pas de bassin */
  var lienE = { terrasse: 'terrasse', pelouse: 'gazon', massifs: 'massifs', arbres: 'elagage', haie: 'haies', allee: 'maconnerie', bassin: 'bassin', potager: 'potager', eclairage: 'eclairage', arrosage: 'arrosage', cloture: 'cloture', entretien: 'entretien',
    elagage: 'elagage', abattage: 'abattage', souches: 'dessouchage', friche: 'debroussaillage' };
  if (jardinier) ELEM = ELEM.filter(function (x) { return ['bassin', 'eclairage', 'arrosage', 'cloture'].indexOf(x[0]) < 0 || a(lienE[x[0]]); });
  if (!typeSel && !elagueur) ELEM.sort(function (x, y) { return (a(lienE[y[0]]) ? 1 : 0) - (a(lienE[x[0]]) ? 1 : 0); });
  var com2 = [ville].concat(F.communes || []).filter(Boolean);
  var saisons = (function () {
    var s = ['l’hiver', 'le printemps', 'l’été', 'l’automne'], i = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0][mois], out = ['Dès que possible'];
    for (var k = 0; k < 3; k++) out.push('Pour ' + s[(i + 1 + k) % 4]);
    out.push('Je ne sais pas encore'); return out;
  })();
  CONTENU.projet = '<section class="projet" id="pj"><div class="pj-tete"><p class="pt-cal"><span>Calque ' + nCal + ' sur ' + nCal + '</span><span>La demande</span></p>' +
    '<h1 class="pt-t mots">' + mots('Posez votre projet sur le plan') + '</h1>' +
    '<p class="pt-c monte">Réglez la surface, cochez ce que vous voulez : le plan se dessine, et votre demande est prête à envoyer par SMS ou par mail.</p></div>' +
    '<div class="pj-g"><div class="pj-plan"><div class="pj-coller"><div class="pj-feuille">' +
    '<svg class="pj-svg" id="pj-svg" viewBox="0 0 1000 720" role="img" aria-label="Le plan de votre projet"><g id="pj-dyn"></g></svg>' +
    '<p class="pj-cotes"><span id="pj-dim"></span><span>' + NORD + '</span><span class="pj-ech"><i id="pj-ech"></i><b id="pj-echt">10 m</b></span></p></div></div></div>' +
    '<form class="pj-f" id="pj-f" onsubmit="return false">' +
    '<fieldset><legend>La surface</legend><div class="pj-surf"><input type="range" id="pj-s" min="0" max="100" value="46" aria-label="Surface du jardin"><output id="pj-so">600 m²</output></div><p class="pj-comp" id="pj-comp"></p></fieldset>' +
    '<fieldset><legend>' + (elagueur ? 'Ce qu’il faut faire' : 'Ce que vous voulez') + '</legend><div class="pj-el">' + ELEM.map(function (x) {
      return '<button type="button" class="pj-b" data-k="' + x[0] + '" aria-pressed="false"><span class="lg-sw sw-' + ({ elagage: 'arbres', abattage: 'abattu', souches: 'souche', entretien: 'massifs' }[x[0]] || x[0]) + '" aria-hidden="true"></span>' + x[1] + '</button>';
    }).join('') + '</div>' +
    '<div class="pj-haut" id="pj-haut" hidden><span>Hauteur des arbres</span><div class="pj-seg">' + ['moins de 8 m', '8 à 15 m', 'plus de 15 m'].map(function (h, i) { return '<button type="button" class="pj-h" aria-pressed="' + (i === 1) + '">' + h + '</button>'; }).join('') + '</div></div></fieldset>' +
    '<fieldset class="pj-2"><legend>Où et quand</legend><label><span>Commune</span><select id="pj-c">' + com2.map(function (c) { return '<option>' + e(c) + '</option>'; }).join('') + '<option value="">Une autre commune</option></select></label>' +
    '<label><span>Période</span><select id="pj-p">' + saisons.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></label></fieldset>' +
    '<fieldset class="pj-2"><legend>Vous</legend><label><span>Prénom</span><input id="pj-n" autocomplete="given-name" placeholder="Votre prénom"></label>' +
    '<label class="pj-large"><span>Un détail</span><textarea id="pj-d" rows="2" placeholder="Une pente, un accès étroit, une envie…"></textarea></label></fieldset>' +
    '<div class="pj-msg"><p class="et">Votre demande</p><p class="pj-m" id="pj-m" aria-live="polite"></p>' +
    '<div class="pj-env">' + (portable ? '<a class="bt plein" id="pj-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (portable ? '' : ' plein') + '" id="pj-mail" href="#">Envoyer par mail</a>' : '') +
    (!portable && tel ? '<a class="bt' + (F.mail ? '' : ' plein') + '" ' + telLien + '>Appeler le ' + e(tel) + '</a>' : '') +
    '<button type="button" class="bt" id="pj-copie">Copier la demande</button></div>' +
    '<p class="pj-note">Le message s’ouvre dans votre application, prêt à envoyer.</p></div></form></div></section>';

  /* ================= la page ================= */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  function KZ(cls, long) { return '<a class="' + cls + '" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura' + (long ? '<small>' + long + '</small>' : '') + '</span></a>'; }
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '"><i class="nv-n">' + p.n + '</i>' + p.court + '</a>'; }).join('');
  var AUTRES = elagueur ? ['Les urgences après tempête', 'Les arbres fruitiers', 'Le bois de chauffage', 'Les chantiers en hauteur']
    : jardinier ? ['Les réalisations', 'Le potager', 'Les saisons au jardin', 'Les déchets verts']
      : ['Les réalisations', 'Les piscines naturelles', 'Le jardin sec', 'Avant d’acheter un terrain', 'Les toitures végétalisées'];
  var credits = (F.credits || []).join(', ');
  var pied = '<footer class="pied" id="pied"><div class="pi-cart">' +
    '<div class="pc pc-nom"><span>Atelier</span><b>' + e(nom) + '</b><small>' + e(metier) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</small></div>' +
    '<div class="pc"><span>Lieu</span><b>' + e(ville) + '</b><small>' + (F.dans ? e(F.dans) : (F.cp ? e(F.cp) : 'et alentour')) + '</small></div>' +
    '<div class="pc"><span>Contact</span>' + (tel ? '<b><a ' + telLien + '>' + e(tel) + '</a></b>' : '<b class="vide">Ici, votre téléphone</b>') + (F.mail ? '<small><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></small>' : '') +
    (F.instagram ? '<small>Instagram : ' + e(F.instagram) + '</small>' : '') + (F.facebook ? '<small>Facebook : ' + e(F.facebook) + '</small>' : '') + '</div>' +
    '<div class="pc"><span>Échelle</span><b>1:200</b><small>' + NORD + '</small></div>' +
    '<div class="pc"><span>Date</span><b>' + e(dateTxt) + '</b><small>Indice A</small></div>' +
    '<nav class="pc pc-nav" aria-label="Pages"><span>Calques</span>' + nav + '</nav>' +
    '<div class="pc pc-autres"><span>Autant de pages que vous voulez</span><p>Ce site peut en avoir d’autres, par exemple :</p><ul>' + AUTRES.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
    (F.siret ? '<div class="pc"><span>SIRET</span><b>' + e(F.siret) + '</b></div>' : '') + '</div>' +
    '<div class="pi-bas"><p class="pi-petit">' + (PROS.length ? 'Photos de ' + e(nom) + (F.photos_credit ? ' (' + e(F.photos_credit) + ')' : '') + ' pour l’accueil et « Les jardins ». Autres photos' : 'Photos') + ' d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + e(credits) + ' (Pexels)' : '') + '.</p>' +
    '<p class="pi-petit">Les informations de réglementation sont générales : elles se vérifient auprès de votre mairie.</p>' +
    '<p class="pi-petit">Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<div class="pi-kz">' + KZ('kz', 'Site imaginé par Kazura') + '<p class="pi-rep">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';

  // le plan du texte de passage (transition entre les pages)
  var voPlan = '<path pathLength="1" d="M40 30L1165 48L1170 770L30 760Z" class="fort"/><path pathLength="1" d="' + Z.maison.t + '"/><path pathLength="1" d="' + Z.terrasse.t + '"/><path pathLength="1" d="' + arbT + '"/><path pathLength="1" d="' + Z.pelouse.t + '"/><path pathLength="1" d="' + Z.massifs.t + '"/><path pathLength="1" d="' + Z.bassin.t + '"/>';
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  var html = (H.classList.contains('ouverture') ? '<div class="ouv" id="ouv" aria-hidden="true"><span class="ouv-fond"></span></div>' : '') +
    '<p class="apercu"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span>' + KZ('kz') + '</p>' +
    '<header class="tete" id="tete"><a class="marque" href="#terrain"><b>' + e(nom) + '</b><span>' + e(metier) + ' ' + e(aVille) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d">' + (tel ? '<a class="bt-tel" ' + telLien + '>' + e(tel) + '</a>' : '') + '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><p class="me-t">Les calques du projet</p><nav class="me-n" aria-label="Menu">' + PAGES.map(function (p, i) {
      return '<a href="#' + p.id + '" data-p="' + p.id + '" style="--i:' + i + '"><i>' + p.n + '</i><span>' + p.nom + '</span><small>' + e(p.dit) + '</small></a>';
    }).join('') + '</nav><div class="me-bas">' + (tel ? '<a class="bt plein" ' + telLien + '>Appeler le ' + e(tel) + '</a>' : '') + '<button class="bt" id="me-f" type="button">Fermer</button></div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" id="p-' + p.id + '">' + CONTENU[p.id] + '</div>'; }).join('') + '</main>' + pied +
    '<div class="passage" id="passage" aria-hidden="true"><div class="pa-f"><p class="pa-c"></p><p class="pa-nom"></p><svg class="pa-plan" viewBox="0 0 1200 800">' + Mir(voPlan) + '</svg></div></div>';
  /* espaces insécables de la typographie française */
  html = html.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/(\d) (m²|m\b|%|€|h\b)/g, '$1 $2');
  document.body.insertAdjacentHTML('afterbegin', html);

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.1 });
  var vh = innerHeight;
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  var vuIO = new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vuIO.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  var horsIO = new IntersectionObserver(function (l) {
    l.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '20% 0px 20% 0px' });
  function observer(r) {
    $$('.mots, .monte, .cadre, .pl:not(.pl-heros), .co-d, .ga, .tab tr, .ar-svg, .nu-plan', r).forEach(function (el) { if (!el.classList.contains('vu')) vuIO.observe(el); });
    $$('.vigie', r).forEach(function (el) { horsIO.observe(el); });
  }

  /* ---------- la légende : la ligne lue éclaire sa zone ---------- */
  var legPl = null, legNom = null, legZ = null;
  function legende() {
    var s = $('#legende'); if (!s) return;
    legPl = $('.pl-leg', s); legNom = $('.lg-n', s); legZ = $('.lg-z', s);
    var rows = $$('.lg-r', s);
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (x) { if (x.isIntersecting) activer(x.target); });
    }, { rootMargin: '-46% 0px -46% 0px' });
    rows.forEach(function (r) {
      io.observe(r);
      r.addEventListener('mouseenter', function () { activer(r); });
      r.addEventListener('focusin', function () { activer(r); });
    });
    function activer(r) {
      if (r.classList.contains('on')) return;
      rows.forEach(function (x) { x.classList.toggle('on', x === r); });
      var zs = (r.getAttribute('data-z') || '').split(' ');
      var tout = zs.indexOf('limite') >= 0;
      $$('[data-z]', legPl).forEach(function (el) {
        var z = el.getAttribute('data-z');
        el.classList.toggle('on', tout ? (AIRES.indexOf(z) >= 0 || z === 'limite') : zs.indexOf(z) >= 0);
      });
      legPl.classList.toggle('tout', tout);
      legPl.classList.add('actif');
      legNom.textContent = r.querySelector('h3').textContent;
      legZ.textContent = tout ? 'Tout le plan' : (zs.map(function (z) { return { pelouse: 'la pelouse', massifs: 'les massifs', haie: 'la haie', arbres: 'les arbres', abattu: 'l’arbre à abattre', souche: 'la souche', friche: 'la friche', terrasse: 'la terrasse', allee: 'l’allée', cloture: 'la clôture', arrosage: 'le réseau d’arrosage', potager: 'le potager', eclairage: 'les points de lumière', bassin: 'le bassin' }[z] || z; }).join(' et '));
    }
  }

  /* ---------- les calques du plan (section tenue) ---------- */
  var CQ = null, SO = null, AR = null;
  function mesurer() {
    var s = $('.page.active .calques');
    CQ = null;
    if (s) { var r = s.getBoundingClientRect(); CQ = { s: s, top: r.top + scrollY, long: s.offsetHeight - vh, i: -1, cqs: $$('.cq', s), txt: $$('.cqt', s), jauge: $$('.cq-jauge i', s) }; }
    var so = $('.page.active .soleil');
    SO = null;
    if (so) {
      var r2 = so.getBoundingClientRect();
      SO = { s: so, top: r2.top + scrollY, long: so.offsetHeight - vh, d: -1, astre: $('.so-astre', so), omb: $$('.omb', so), ombM: $('.omb-m', so), h: $('.so-heure', so), p: $('.so-p', so), t: '' };
    }
    var ar = $('.page.active .elevation');
    AR = null;
    if (ar) AR = { cur: $('.ar-curseur', ar) };
  }
  function calquesAuDefilement(y) {
    if (!CQ) return;
    var p = borne((y - CQ.top) / Math.max(1, CQ.long), 0, 0.9999);
    var i = Math.floor(p * 5);
    if (y < CQ.top - vh * 0.3) i = 0;
    if (i === CQ.i) return;
    CQ.i = i;
    CQ.cqs.forEach(function (c, k) { c.classList.toggle('pose', k <= i); c.classList.toggle('dessous', k < i); });
    CQ.txt.forEach(function (c, k) { c.classList.toggle('on', k === i); });
    CQ.jauge.forEach(function (c, k) { c.classList.toggle('on', k <= i); });
    var fin = CQ.cqs[4] && CQ.cqs[4].querySelector('.pl-fin');
    if (fin) {
      clearTimeout(CQ.t1); clearTimeout(CQ.t2);
      if (i === 4) { CQ.t1 = setTimeout(function () { fin.classList.add('fenetres'); }, 700); CQ.t2 = setTimeout(function () { fin.classList.add('photo'); }, 1700); }
      else fin.classList.remove('fenetres', 'photo');
    }
  }
  var SOLT = [[10.5, 'Le matin, le soleil se lève à l’est : l’ombre des arbres s’allonge sur la pelouse, la terrasse est encore fraîche.'],
    [14, 'À midi, plein sud : la terrasse prend toute la lumière, les ombres se ramassent au pied des arbres.'],
    [17.5, 'L’après-midi, l’ombre de la maison gagne le nord ; le grand arbre garde le bassin au frais.'],
    [24, 'Le soir, le soleil rase la haie à l’ouest : c’est l’heure de la lumière dorée sur les graminées.']];
  function soleilAuDefilement(y) {
    if (!SO) return;
    var p = borne((y - SO.top) / Math.max(1, SO.long), 0, 1);
    if (Math.abs(p - SO.d) < 0.002) return;
    SO.d = p;
    var heure = 7 + p * 13;
    var az = (90 + p * 180) * Math.PI / 180;
    var el = Math.sin(p * Math.PI) * 58 + 6;
    var sx = 600 + Math.sin(az) * 580, sy = 400 - Math.cos(az) * 380;
    SO.astre.setAttribute('transform', 'translate(' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ')');
    var dx = -Math.sin(az), dy = Math.cos(az), L = 1 / Math.tan(el * Math.PI / 180);
    L = Math.min(L, 3.2);
    var ang = Math.atan2(dy, dx) * 180 / Math.PI;
    ARB.forEach(function (t, i) {
      var k = t[2] * (0.4 + L * 0.9);
      SO.omb[i].setAttribute('transform', 'translate(' + (mX(t[0]) + dx * k).toFixed(1) + ' ' + (t[1] + dy * k).toFixed(1) + ') rotate(' + ang.toFixed(1) + ') scale(' + (0.7 + L * 0.35).toFixed(2) + ' 1)');
    });
    SO.ombM.setAttribute('transform', 'translate(' + (dx * 90 * L).toFixed(1) + ' ' + (dy * 90 * L).toFixed(1) + ')');
    var hh = Math.floor(heure), mm = Math.round((heure - hh) * 60 / 15) * 15;
    if (mm === 60) { hh++; mm = 0; }
    var txt = hh + ' h' + (mm ? ' ' + mm : '');
    if (txt !== SO.t) { SO.t = txt; SO.h.textContent = txt; }
    var t = SOLT.filter(function (x) { return heure < x[0]; })[0] || SOLT[3];
    if (SO.p.textContent !== t[1]) SO.p.textContent = t[1];
  }
  function auDefilement(y) { calquesAuDefilement(y); soleilAuDefilement(y); }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); });
  else addEventListener('scroll', function () { auDefilement(scrollY); }, { passive: true });
  function boucle(t) { if (lenis) lenis.raf(t); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  var tMes;
  addEventListener('resize', function () {
    clearTimeout(tMes);
    tMes = setTimeout(function () { vh = innerHeight; mesurer(); if (lenis) lenis.resize(); auDefilement(scrollY); }, 150);
  });

  /* ---------- l'élévation : le niveau lu ---------- */
  function elevation() {
    var s = $('#elevation'); if (!s) return;
    var cur = $('.ar-curseur', s), ns = $$('.ar-n', s);
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (x) {
        if (!x.isIntersecting) return;
        ns.forEach(function (n) { n.classList.toggle('on', n === x.target); });
        cur.style.top = (7.5 + (20 - +x.target.getAttribute('data-h')) / 20 * 87.5).toFixed(2) + '%';
        cur.setAttribute('data-h', x.target.getAttribute('data-h') + ' m');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    ns.forEach(function (n) { io.observe(n); });
  }

  /* ---------- l'accueil : le plan se dessine, la photo apparaît à travers ---------- */
  var hT = [];
  function jouerHeros() {
    var pl = $('.pl-heros'); if (!pl) return;
    hT.forEach(clearTimeout);
    pl.classList.remove('trace', 'fenetres', 'photo', 'reduit');
    void pl.offsetWidth;
    if (calme) { pl.classList.add('trace', 'fenetres', 'photo', 'reduit'); return; }
    pl.classList.add('trace');
    hT = [setTimeout(function () { pl.classList.add('fenetres'); }, 1500),
      setTimeout(function () { pl.classList.add('photo'); }, 2700),
      setTimeout(function () { pl.classList.add('reduit'); }, 3700)];
  }

  /* ---------- votre projet ---------- */
  function projet() {
    var f = $('#pj-f'); if (!f) return;
    var dyn = $('#pj-dyn'), sl = $('#pj-s'), so = $('#pj-so'), comp = $('#pj-comp'), dim = $('#pj-dim'), ech = $('#pj-ech'), echt = $('#pj-echt');
    var msg = $('#pj-m'), haut = $('#pj-haut');
    var on = {};
    var preset = elagueur ? ['elagage'] : (jardinier ? ['pelouse', 'haie', 'entretien'] : ['terrasse', 'pelouse', 'massifs', 'arbres']);
    preset.forEach(function (k) { on[k] = true; });
    $$('.pj-b', f).forEach(function (b) { if (on[b.getAttribute('data-k')]) b.setAttribute('aria-pressed', 'true'); });
    var neuf = {};
    function surface() { var v = +sl.value; return Math.round(Math.exp(Math.log(60) + (Math.log(6000) - Math.log(60)) * v / 100) / (v < 30 ? 10 : 50)) * (v < 30 ? 10 : 50); }
    function compar(s) {
      if (s < 150) return 'Une cour ou un petit jardin de ville.';
      if (s < 400) return 'À peu près un terrain de tennis.';
      if (s < 900) return 'Le jardin d’une maison de lotissement, en plus généreux.';
      if (s < 2000) return 'Environ un quart de terrain de football.';
      if (s < 4000) return 'Environ un demi-terrain de football.';
      return 'Un grand terrain : prairie, verger, bosquets.';
    }
    function dessiner() {
      var S = surface();
      var W = Math.sqrt(S * 1.45), Hm = S / W;
      var k = Math.min(880 / W, 520 / Hm);
      var w = W * k, h = Hm * k, x0 = (1000 - w) / 2, y0 = 110 + (560 - h) / 2;
      var m = function (v) { return (v * k); };
      var out = '';
      function el(cle, d, cls, aire) {
        var n = neuf[cle] ? ' neuf' : '';
        if (aire) out += '<path class="pj-a ' + cls + n + '" d="' + d + '"/>';
        else out += '<path pathLength="1" class="pj-t ' + cls + n + '" d="' + d + '"/>';
      }
      /* la maison, au bord du terrain */
      var mw = Math.min(w * 0.5, m(13)), mh = Math.min(80, m(9));
      out += '<path class="pj-maison" d="' + Rc(x0 + 20, y0 - mh, mw, mh) + '"/><text class="pj-tx" x="' + (x0 + 20 + mw / 2) + '" y="' + (y0 - mh / 2 + 6) + '" text-anchor="middle">MAISON</text>';
      out += '<path pathLength="1" class="pj-t fort" d="' + Rc(x0, y0, w, h) + '"/>';
      var pad = Math.max(8, Math.min(m(1.2), 30));
      var tw = Math.min(m(8), w * 0.5), th = Math.min(m(4), h * 0.3);
      if (!elagueur) {
        if (on.pelouse) { var pd = Rc(x0 + w * 0.3, y0 + h * 0.22, w * 0.52, h * 0.5); el('pelouse', pd, 'pe', 1); el('pelouse', pd, 'pe-t'); }
        if (on.terrasse) { var td = Rc(x0 + 20, y0, tw, th), lm = ''; for (var lx = x0 + 28; lx < x0 + 20 + tw; lx += Math.max(6, m(0.4))) lm += 'M' + lx.toFixed(1) + ' ' + y0 + 'v' + th.toFixed(1); el('terrasse', td, 'te', 1); el('terrasse', td + lm, 'te-t'); }
        if (on.massifs) { var md = Rc(x0 + w * 0.3, y0 + h - pad - h * 0.13, w * 0.6, h * 0.13) + Rc(x0 + pad, y0 + th + pad * 2, w * 0.12, h * 0.4); el('massifs', md, 'ma', 1); el('massifs', md + touffes(x0 + w * 0.32, y0 + h - pad - h * 0.05, x0 + w * 0.88, y0 + h - pad - 4, 26), 'ma-t'); }
        if (on.bassin) { var bd = Rc(x0 + w * 0.62, y0 + pad, w * 0.3, h * 0.16); el('bassin', bd, 'ba', 1); el('bassin', bd + 'M' + (x0 + w * 0.66) + ' ' + (y0 + pad + h * 0.06) + 'h' + (w * 0.15) + 'M' + (x0 + w * 0.7) + ' ' + (y0 + pad + h * 0.11) + 'h' + (w * 0.16), 'ba-t'); }
        if (on.potager) { var gd = '', gx = x0 + pad, gy = y0 + h * 0.72, bw = Math.max(18, m(1.2)), bh = Math.min(h * 0.22, Math.max(40, m(3))); for (var g = 0; g < 3; g++) gd += Rc(gx + g * (bw + 8), gy, bw, bh); el('potager', gd, 'po', 1); el('potager', gd, 'po-t'); }
        if (on.allee) { var ad = '', n = 6; for (var i = 0; i < n; i++) ad += Rc(x0 + w * 0.2 + i * (w * 0.08), y0 + th + 14 + i * (h * 0.09), Math.max(14, m(0.9)), Math.max(8, m(0.5))); el('allee', ad, 'al', 1); el('allee', ad, 'al-t'); }
        if (on.haie) { var hd = Rc(x0 + w - pad - 14, y0 + pad, 14, h - pad * 2); el('haie', hd, 'ha', 1); el('haie', hd, 'ha-t'); }
        if (on.arbres) {
          var nb = borne(Math.round(S / 180), 1, 7), r = borne(m(3), 14, 70), ad2 = '', at = '';
          var pos = [[0.9, 0.42], [0.56, 0.42], [0.2, 0.52], [0.45, 0.09], [0.76, 0.64], [0.93, 0.74], [0.24, 0.62]];
          for (var t = 0; t < nb; t++) { var cx = x0 + w * pos[t][0], cy = y0 + h * pos[t][1]; ad2 += Ci(cx, cy, r); at += Ci(cx, cy, r) + 'M' + (cx - 5) + ' ' + cy + 'h10M' + cx + ' ' + (cy - 5) + 'v10'; }
          el('arbres', ad2, 'ar', 1); el('arbres', at, 'ar-t');
        }
        if (on.cloture) { var cd = 'M' + x0 + ' ' + y0 + 'V' + (y0 + h) + 'H' + (x0 + w * 0.42) + 'M' + (x0 + w * 0.5) + ' ' + (y0 + h) + 'H' + (x0 + w) + 'V' + y0, step = Math.max(14, m(2.5)); for (var cx2 = x0 + step; cx2 < x0 + w; cx2 += step) { if (cx2 > x0 + w * 0.42 && cx2 < x0 + w * 0.5) continue; cd += 'M' + cx2.toFixed(1) + ' ' + (y0 + h - 6) + 'v12'; } el('cloture', cd, 'cl-t'); }
        if (on.arrosage) el('arrosage', 'M' + (x0 + w * 0.3) + ' ' + (y0 + h * 0.2) + 'H' + (x0 + w * 0.82) + 'M' + (x0 + w * 0.3) + ' ' + (y0 + h * 0.74) + 'H' + (x0 + w * 0.82) + 'M' + (x0 + w * 0.3) + ' ' + (y0 + h - pad - h * 0.15) + 'H' + (x0 + w * 0.9), 'arr-t tirets');
        if (on.eclairage) { var ed = ''; [[0.04, 0.02], [0.3, 0.2], [0.82, 0.2], [0.3, 0.74], [0.6, 0.86], [0.88, 0.5]].forEach(function (q) { var ex = x0 + w * q[0] + 8, ey = y0 + h * q[1] + 8; ed += Ci(ex, ey, 5) + 'M' + (ex + 9) + ' ' + ey + 'h6M' + (ex - 9) + ' ' + ey + 'h-6M' + ex + ' ' + (ey + 9) + 'v6M' + ex + ' ' + (ey - 9) + 'v-6'; }); el('eclairage', ed, 'ec-t'); }
        if (on.entretien) out += '<text class="pj-tx pj-ent' + (neuf.entretien ? ' neuf' : '') + '" x="' + (x0 + w - 10) + '" y="' + (y0 + h + 34) + '" text-anchor="end">ENTRETIEN : TOUTE L’ANNÉE</text>';
      } else {
        var nb2 = borne(Math.round(S / 250), 2, 7), r2 = borne(m(3.4), 16, 80), pos2 = [[0.2, 0.3], [0.6, 0.28], [0.85, 0.6], [0.38, 0.7], [0.12, 0.8], [0.7, 0.85], [0.5, 0.5]], all = '';
        for (var u = 0; u < nb2; u++) { var ux = x0 + w * pos2[u][0], uy = y0 + h * pos2[u][1]; all += Ci(ux, uy, r2) + 'M' + (ux - 5) + ' ' + uy + 'h10M' + ux + ' ' + (uy - 5) + 'v10'; }
        out += '<path pathLength="1" class="pj-t" d="' + all + '"/>';
        if (on.elagage) { var ed2 = ''; for (var v = 0; v < Math.min(nb2, 3); v++) { var vx = x0 + w * pos2[v][0], vy = y0 + h * pos2[v][1]; ed2 += Ci(vx, vy, r2 * 0.62); } el('elagage', ed2, 'ar-t tirets'); el('elagage', ed2, 'ar', 1); }
        if (on.abattage) { var bx = x0 + w * pos2[nb2 - 1][0], by = y0 + h * pos2[nb2 - 1][1]; el('abattage', Xx(bx, by, r2 * 0.75), 'ab-t'); }
        if (on.souches) { var sd = ''; [[0.08, 0.12], [0.93, 0.15], [0.45, 0.12]].forEach(function (q) { var qx = x0 + w * q[0], qy = y0 + h * q[1]; sd += Ci(qx, qy, 8) + Xx(qx, qy, 5); }); el('souches', sd, 'so-t'); }
        if (on.haie) { var hd2 = Rc(x0 + w - pad - 14, y0 + pad, 14, h - pad * 2); el('haie', hd2, 'ha', 1); el('haie', hd2, 'ha-t'); }
        if (on.friche) { var fd = Rc(x0 + pad, y0 + h * 0.5, w * 0.22, h * 0.45); el('friche', fd, 'fr', 1); el('friche', fd + aleas(18, x0 + pad + 8, y0 + h * 0.52, w * 0.2, h * 0.4, 5), 'fr-t'); }
      }
      /* les cotes, à la vraie échelle */
      var c = function (v) { return v.toFixed(1).replace('.', ','); };
      out += '<path class="pj-cote" d="M' + x0 + ' ' + (y0 + h + 54) + 'H' + (x0 + w) + 'M' + x0 + ' ' + (y0 + h + 46) + 'v16M' + (x0 + w) + ' ' + (y0 + h + 46) + 'v16M' + (x0 - 40) + ' ' + y0 + 'V' + (y0 + h) + 'M' + (x0 - 48) + ' ' + y0 + 'h16M' + (x0 - 48) + ' ' + (y0 + h) + 'h16"/>' +
        '<text class="pj-tx pj-c" x="' + (x0 + w / 2) + '" y="' + (y0 + h + 48) + '" text-anchor="middle">' + c(W) + ' m</text>' +
        '<text class="pj-tx pj-c" x="' + (x0 - 48) + '" y="' + (y0 + h / 2) + '" text-anchor="middle" transform="rotate(-90 ' + (x0 - 48) + ' ' + (y0 + h / 2) + ')">' + c(Hm) + ' m</text>';
      dyn.innerHTML = out;
      neuf = {};
      so.textContent = S.toLocaleString('fr-FR') + ' m²';
      comp.textContent = compar(S);
      dim.textContent = 'Environ ' + c(W) + ' m × ' + c(Hm) + ' m';
      var pas = W > 60 ? 20 : (W > 25 ? 10 : 5);
      var svg = $('#pj-svg'), rr = svg.getBoundingClientRect();
      ech.style.width = ((pas * k) / 1000 * (rr.width || 600)).toFixed(1) + 'px';
      echt.textContent = pas + ' m';
      ecrire();
    }
    function hauteur() { var b = $$('.pj-h', f).filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0]; return b ? b.textContent : ''; }
    function ecrire() {
      var S = surface();
      var choix = ELEM.filter(function (x) { return on[x[0]]; }).map(function (x) {
        var t = { terrasse: 'une terrasse', pelouse: 'une pelouse', massifs: 'des massifs', arbres: 'des arbres', haie: elagueur ? 'la taille de haies' : 'une haie', allee: 'une allée', bassin: 'un bassin', potager: 'un potager', eclairage: 'de l’éclairage', arrosage: 'l’arrosage automatique', cloture: 'une clôture', entretien: 'l’entretien à l’année', elagage: 'un élagage', abattage: 'un abattage', souches: 'des souches à enlever', friche: 'du débroussaillage' }[x[0]];
        return t;
      });
      var n = $('#pj-n').value.trim(), d = $('#pj-d').value.trim(), cm = $('#pj-c').value, per = $('#pj-p').value;
      var arbresV = on.elagage || on.abattage;
      haut.hidden = !(elagueur && arbresV);
      var debut = elagueur ? 'j’ai un terrain' : 'je prépare un projet de jardin';
      var txt = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', ' + (n ? 'je m’appelle ' + n + '. ' + debut.charAt(0).toUpperCase() + debut.slice(1) : debut) + (cm ? ' à ' + cm : '') + ', d’environ ' + S.toLocaleString('fr-FR') + ' m². ' +
        (choix.length ? (elagueur ? 'Il faudrait ' : 'J’aimerais ') + (choix.length > 1 ? choix.slice(0, -1).join(', ') + ' et ' + choix[choix.length - 1] : choix[0]) + '. ' : '') +
        (elagueur && arbresV && hauteur() ? 'Les arbres font ' + hauteur() + '. ' : '') +
        'Période : ' + per.charAt(0).toLowerCase() + per.slice(1) + '. ' + (d ? d.replace(/\s+/g, ' ') + (/[.!?]$/.test(d) ? ' ' : '. ') : '') +
        'Pouvez-vous me rappeler ? Merci.';
      msg.textContent = txt;
      var s = $('#pj-sms'); if (s) s.setAttribute('href', 'sms:' + portable + '?&body=' + encodeURIComponent(txt));
      var m = $('#pj-mail'); if (m) m.setAttribute('href', 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Projet de jardin') + '&body=' + encodeURIComponent(txt));
    }
    $$('.pj-b', f).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'); on[k] = !on[k]; if (on[k]) neuf[k] = true;
        b.setAttribute('aria-pressed', on[k] ? 'true' : 'false'); dessiner();
      });
    });
    $$('.pj-h', f).forEach(function (b) { b.addEventListener('click', function () { $$('.pj-h', f).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); ecrire(); }); });
    sl.addEventListener('input', dessiner);
    ['pj-n', 'pj-d', 'pj-c', 'pj-p'].forEach(function (i) { $('#' + i).addEventListener('input', ecrire); $('#' + i).addEventListener('change', ecrire); });
    $('#pj-copie').addEventListener('click', function () {
      var b = this, t = msg.textContent;
      var ok = function () { b.textContent = 'Demande copiée'; setTimeout(function () { b.textContent = 'Copier la demande'; }, 2200); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () {}); else ok();
    });
    projetDessin = dessiner;
    dessiner();
    preRemplir = function (k) {
      var map = { terrasse: 'terrasse', gazon: 'pelouse', tonte: 'pelouse', massifs: 'massifs', haies: 'haie', maconnerie: 'allee', bassin: 'bassin', potager: 'potager', eclairage: 'eclairage', arrosage: 'arrosage', cloture: 'cloture', entretien: 'entretien',
        elagage: elagueur ? 'elagage' : 'arbres', abattage: 'abattage', dessouchage: 'souches', debroussaillage: 'friche' };
      var cle = map[k];
      if (!cle) return;
      var b = $('.pj-b[data-k="' + cle + '"]', f);
      if (b && !on[cle]) { on[cle] = true; neuf[cle] = true; b.setAttribute('aria-pressed', 'true'); dessiner(); }
    };
  }
  var preRemplir = function () {}, projetDessin = function () {};

  /* ---------- les pages et le passage du calque ---------- */
  var active = '', enPassage = false;
  var passage = $('#passage'), paNom = $('.pa-nom', passage), paC = $('.pa-c', passage);
  function afficher(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('.nav a, .pc-nav a, .me-n a').forEach(function (l) { if (l.getAttribute('data-p') === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    active = id;
    H.setAttribute('data-page', id);
    enHaut();
    observer($('#p-' + id));
    mesurer();
    if (lenis) lenis.resize();
    auDefilement(0);
    if (id === 'terrain' && H.classList.contains('entre')) jouerHeros();
    if (id === 'projet') projetDessin();
  }
  function aller(id, sansAnim) {
    if (ids.indexOf(id) < 0) id = 'terrain';
    fermerMenu();
    if (id === active) { if (lenis) lenis.scrollTo(0, { duration: 1.1 }); else window.scrollTo(0, 0); return; }
    if (sansAnim || calme || !active) { afficher(id); return; }
    if (enPassage) return;
    enPassage = true;
    if (lenis) lenis.stop();
    var p = pg(id);
    paC.textContent = 'Calque ' + p.n + ' sur ' + nCal;
    paNom.textContent = p.nom;
    passage.classList.remove('va'); void passage.offsetWidth; passage.classList.add('va');
    setTimeout(function () { afficher(id); }, 700);
    setTimeout(function () { passage.classList.remove('va'); enPassage = false; if (lenis) lenis.start(); }, 1500);
  }
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href').slice(1);
    if (ids.indexOf(h) < 0) return;
    ev.preventDefault();
    if (h === 'projet') { var r = l.closest('.lg-r'); if (r) { var k = r.getAttribute('data-k'); setTimeout(function () { preRemplir(k); }, 800); } }
    if (location.hash !== '#' + h) history.pushState(null, '', '#' + h);
    aller(h);
  });
  addEventListener('popstate', function () { aller(location.hash.slice(1) || 'terrain'); });

  var menu = $('#menu'), bMenu = $('#bt-menu');
  function fermerMenu() {
    if (!menu.classList.contains('ouvert')) return;
    menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false');
    if (lenis && !enPassage) lenis.start();
  }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#me-f').addEventListener('click', fermerMenu);
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- démarrage ---------- */
  legende(); elevation(); projet();
  aller(location.hash.slice(1) || 'terrain', true);
  function entrer() { H.classList.add('entre'); if (active === 'terrain') jouerHeros(); }
  /* ---------- l'ouverture (07/12/2026 : remplace le volet Bonjour) ----------
     Le chargement : sur le papier du site, le plan masse de l'accueil (le vrai, celui du cadre) se trace en grand au
     milieu de l'écran, trait par trait, au rythme du chargement (polices et photo d'accueil ; 1 s au moins, 2,5 s au
     plus), puis ses zones se teintent. Quand tout est prêt, le plan se range à sa place dans le cadre de l'accueil
     pendant que les cotes se tirent autour de lui et que le titre monte ; la photo apparaît ensuite à travers ses zones,
     comme avant. Aucun écran intermédiaire. ?ouverture=0.4 fige le chargement à 40 %, ?ouverture=1.5 la transition à
     moitié (captures). */
  var ouvEl = $('#ouv'), plH = $('.pl-heros');
  if (ouvEl && plH && !calme && active === 'terrain' && plH.offsetParent) ouvrir();
  else { if (ouvEl) ouvEl.parentNode.removeChild(ouvEl); H.classList.remove('ouverture'); entrer(); }
  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1000;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var fond = $('.ouv-fond', ouvEl);
    // une place fantôme garde la forme du plan dans le cadre ; le plan lui-même passe dans l'ouverture le temps du chargement
    var fant = document.createElement('div');
    fant.className = plH.className; fant.setAttribute('aria-hidden', 'true'); fant.style.visibility = 'hidden';
    plH.parentNode.insertBefore(fant, plH);
    ouvEl.appendChild(plH);
    plH.classList.add('ouv-pl');
    var trs = $$('.tr', plH).filter(function (t) { return !t.classList.contains('tirets') && !(t.closest && t.closest('.pl-mini')); });
    var tir = $$('.tr.tirets', plH), tei = $$('.teintes path', plH), etq = $$('.etq', plH);
    var G = {};
    function mesurer() {
      var r = fant.getBoundingClientRect();
      plH.style.left = r.left + 'px'; plH.style.top = r.top + 'px'; plH.style.width = r.width + 'px'; plH.style.height = r.height + 'px';
      var vw = innerWidth, vh = innerHeight, k = Math.min(vw * (vw < 700 ? 0.9 : 0.74) / r.width, vh * 0.7 / r.height);
      G.k = Math.max(1, k); G.dx = (vw - r.width * G.k) / 2 - r.left; G.dy = (vh - r.height * G.k) / 2 - r.top;
    }
    function lisse(x) { x = borne(x, 0, 1); return x * x * (3 - 2 * x); }
    function eio(x) { x = borne(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    // le tracé selon l'avancée p du chargement (de 0 à 1), le rangement selon k (null pendant le chargement)
    function dessiner(p, k) {
      var n = trs.length;
      trs.forEach(function (t, i) { var d = i / Math.max(1, n) * 0.5; t.style.strokeDashoffset = (1 - eio((p - d) / 0.45)).toFixed(4); });
      var o = lisse((p - 0.72) / 0.28).toFixed(3);
      tir.forEach(function (t) { t.style.opacity = o; });
      tei.forEach(function (t) { t.style.opacity = o; });
      etq.forEach(function (t) { t.style.opacity = (lisse((p - 0.6) / 0.3) * 0.8).toFixed(3); });
      var v = k == null ? 0 : eio(k / 0.85), s = G.k + (1 - G.k) * v;
      plH.style.transform = 'translate3d(' + (G.dx * (1 - v)).toFixed(1) + 'px,' + (G.dy * (1 - v)).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
      fond.style.opacity = k == null ? 1 : (1 - lisse((k - 0.15) / 0.6)).toFixed(3);
    }
    var lache = false;
    function lacher() { if (lache) return; lache = true; H.classList.add('entre'); }
    function finir() {
      lacher();
      plH.classList.add('trace');
      fant.parentNode.replaceChild(plH, fant);
      plH.classList.remove('ouv-pl'); plH.style.cssText = '';
      trs.concat(tir, tei, etq).forEach(function (t) { t.style.strokeDashoffset = ''; t.style.opacity = ''; });
      H.classList.remove('ouverture'); ouvEl.parentNode.removeChild(ouvEl);
      if (lenis) lenis.start();
      // la suite de l'accueil : la photo apparaît à travers les zones, puis le plan se range dans le coin
      hT.forEach(clearTimeout);
      hT = [setTimeout(function () { plH.classList.add('fenetres'); }, 250),
        setTimeout(function () { plH.classList.add('photo'); }, 1250),
        setTimeout(function () { plH.classList.add('reduit'); }, 2250)];
    }
    mesurer(); dessiner(0, null);
    var im = $('.heros .pl-ph img') || $('.heros img');
    var att = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    if (im) { try { im.loading = 'eager'; } catch (x) {} att.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
    var pret = false, tout = Promise.race([Promise.all(att), new Promise(function (ok) { setTimeout(ok, T_MAX); })]);
    tout.then(function () { pret = true; mesurer(); });
    if (fige != null) {
      tout.then(function () { mesurer(); if (fige <= 1) dessiner(fige, null); else { var k = Math.min(1, fige - 1); if (k > 0.15) lacher(); dessiner(1, k); } });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; mesurer(); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR, 0, 1);
      if (k != null && k > 0.15) lacher();
      dessiner(Math.min(1, t / T_MIN), k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }

  /* 10/12 : les questions s'ouvrent et se ferment en glissant (plus de saut brutal) */
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || calme) return;
    var d = s.parentElement;
    ev.preventDefault();
    if (d._anim) return;
    var ouvrir = !d.open, h0 = d.offsetHeight;
    d.open = ouvrir; var h1 = d.offsetHeight; d.open = true;
    d.style.overflow = 'hidden';
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 480 : 380, easing: 'cubic-bezier(.33,.8,.25,1)' });
    d._anim = a;
    a.onfinish = a.oncancel = function () { d._anim = null; d.open = ouvrir; d.style.overflow = ''; if (lenis) lenis.resize(); };
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mesurer(); if (lenis) lenis.resize(); });
  addEventListener('load', function () { mesurer(); if (lenis) lenis.resize(); auDefilement(scrollY); });
})();
