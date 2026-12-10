/* Chambres d'hôtes et gîtes, « Le refuge » (contemporain minimal, photo plein écran), 05/12/2026.
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le fil : la fente panoramique. À l'ouverture, un trait se tire, s'écarte en fente sur la photo puis s'ouvre en plein cadre ; d'une page à l'autre,
   l'image se referme en fente puis se rouvre ; chaque photo arrive par la fente et se recadre lentement.
   Toujours animé : ne lit jamais prefers-reduced-motion. ?calme=1 coupe le mouvement, ?fixe=1 fige la parallaxe (captures). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement, Q = location.search;
  var calme = H.classList.contains('calme');
  var fixe = /[?&]fixe=1/.test(Q);
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg class="fl" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>';

  /* ================= les mots ================= */
  var ch = F.cat !== 'gite';
  var genre = ch ? 'Chambres d’hôtes' : 'Gîte';
  var hote = F.prenom || '';
  var titre = F.generique ? F.ville : F.nom;
  var NB = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  function nbMot(n, fem) { return n <= 10 ? (n === 1 && !fem ? 'un' : NB[n]) : String(n); }
  function maj(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function tel(t) { t = String(t || '').replace(/\D/g, ''); return t.replace(/(\d{2})(?=\d)/g, '$1 ').trim(); }
  function telInt(t) { t = String(t || '').replace(/\D/g, ''); return t.charAt(0) === '0' ? '+33' + t.slice(1) : t; }
  var dans = F.dans || '';
  var saisons = ['Hiver', 'Hiver', 'Printemps', 'Printemps', 'Printemps', 'Été', 'Été', 'Été', 'Automne', 'Automne', 'Automne', 'Hiver'];
  var AUJ = new Date();
  var saison = saisons[AUJ.getMonth()] + ' ' + AUJ.getFullYear();
  function coord(v, pos, neg) { if (v == null || v === '') return ''; v = +v; return Math.abs(v).toFixed(4).replace('.', ',') + '°\u00a0' + (v >= 0 ? pos : neg); }
  var gps = F.lat != null && F.lat !== '' ? coord(F.lat, 'N', 'S') + ', ' + coord(F.lon, 'E', 'O') : '';
  var lieuCourt = genre + ' à ' + F.ville;
  var deVous = hote ? hote : (ch ? 'vos hôtes' : 'votre hôte');

  /* les espaces (chambres ou gîte) */
  var noms = (F.logements || []).filter(Boolean);
  var espaces = [];
  if (ch) {
    var n = Math.max(F.nbch || 0, noms.length) || 2;
    for (var i = 0; i < Math.min(n, 6); i++) espaces.push({ nom: noms[i] || 'Chambre ' + (i + 1), vrai: !!noms[i] });
  } else if (noms.length > 1) {
    noms.slice(0, 6).forEach(function (x) { espaces.push({ nom: x, vrai: true }); });
  } else espaces.push({ nom: noms[0] || 'Le gîte', vrai: !!noms[0], gite: true });
  var nbEsp = ch ? (F.nbch || noms.length || 0) : 0;
  var pageEsp = ch ? 'Les chambres' : (espaces.length > 1 ? 'Les gîtes' : 'Le gîte');

  /* ================= les photos ================= */
  var PROP = (F.photos || []).map(function (p) { return { s: p.s, m: p.m, l: p.l, h: p.h, f: p.f || '', petit: !!p.petit, illus: false }; });
  var ph = F.ph || {};
  function IL(k) { if (!k) return null; var d = (F.pd || {})[k] || [1600, 1067]; return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], f: '', illus: true, k: k }; }
  var restePROP = PROP.slice();
  if (PROP.length && F.couv) { restePROP.splice(F.couv, 1); restePROP.unshift(PROP[F.couv]); }
  function prendre(illus, paysage) {
    if (restePROP.length) {
      var idx = 0;
      if (paysage) { for (var j = 0; j < restePROP.length; j++) if (restePROP[j].l > restePROP[j].h * 1.15 && !restePROP[j].petit) { idx = j; break; } }
      return restePROP.splice(idx, 1)[0];
    }
    return IL(illus);
  }
  var P = {};
  P.heros = prendre(ph.heros, true);
  P.lieu = prendre(ph.lieu);
  /* 06/12 : chaque chambre a sa photo à lui, avant les autres plans ; jamais deux fois la même sur une page */
  P.chambres = espaces.map(function (x, i) { return prendre((ph.chambres || [])[i % Math.max(1, (ph.chambres || []).length)]); });
  P.plans = [prendre((ph.plans || [])[0], true), prendre((ph.plans || [])[1]), prendre((ph.plans || [])[2])];
  P.espaces = prendre(ph.espaces, true);
  P.invit = prendre(ph.invit, true);
  P.fiche = prendre(ph.fiche, true);
  P.reserver = prendre(ph.reserver);
  P.paysages = (ph.paysages || []).map(IL);
  P.galerie = PROP.slice();
  if (P.galerie.length < 8) (ph.galerie || []).forEach(function (k) { if (P.galerie.length < 10) P.galerie.push(IL(k)); });
  var aIllus = !PROP.length;
  function parmi(p, l) { for (var i = 0; i < l.length; i++) if (l[i] && p && l[i].s === p.s) return true; return false; }
  function idxGal(p) { for (var i = 0; i < P.galerie.length; i++) if (P.galerie[i].s === p.s) return i; return 0; }

  function img(p, cls, alt, grand) {
    if (!p) return '';
    var src = grand === false ? p.m : p.s;
    return '<img class="' + (cls || '') + '" src="' + e(src) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' 1600w" sizes="' + (grand === false ? '50vw' : '100vw') + '" alt="' + e(alt || '') + '" width="' + p.l + '" height="' + p.h + '"' +
      (p.f ? ' style="filter:' + e(p.f) + '"' : '') + ' decoding="async" loading="' + (cls === 'h-photo' ? 'eager' : 'lazy') + '" draggable="false">';
  }
  function marque(p) { return p && p.illus ? '<span class="illus">Photo d’illustration</span>' : ''; }
  function cadre(p, cls, alt, grand) { return '<figure class="cadre ' + (cls || '') + '"><div class="c-in">' + img(p, '', alt, grand) + '</div>' + marque(p) + '</figure>'; }

  /* ================= les pages ================= */
  var PAGES = [['accueil', 'Accueil'], ['espaces', pageEsp], ['autour', 'Autour'], ['fiche', 'Fiche technique'], ['reserver', 'Réserver']];
  function numPage(id) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i][0] === id) return i + 1; return 1; }

  function cartouche(id, cls) {
    return '<div class="cartouche ' + (cls || '') + '" aria-label="Cartouche">' +
      '<div class="ca-l ca-projet"><span>Projet</span><b>' + e(titre) + '</b></div>' +
      '<div class="ca-l"><span>Lieu</span><b>' + e(F.ville) + (F.cp ? ' (' + e(String(F.cp).slice(0, 2)) + ')' : '') + '</b></div>' +
      (gps ? '<div class="ca-l"><span>Coordonnées</span><b>' + e(gps) + '</b></div>' : '') +
      '<div class="ca-l"><span>Planche</span><b>' + numPage(id) + ' sur ' + PAGES.length + '</b></div>' +
      '<div class="ca-l"><span>Échelle</span><b>1:1, en vrai</b></div>' +
      '<div class="ca-l"><span>Date</span><b>' + saison + '</b></div></div>';
  }

  /* ---------- Accueil ---------- */
  var disp = (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
  var lg = titre.length;
  var taille = lg > 32 ? 't4' : lg > 22 ? 't3' : lg > 14 ? 't2' : 't1';
  var surLigne = F.generique ? genre + ', ' + dans : lieuCourt + ', ' + dans;
  var phrase;
  if (ch) phrase = (nbEsp ? maj(nbMot(nbEsp, true)) + ' chambre' + (nbEsp > 1 ? 's' : '') : 'Des chambres') + ', le petit-déjeuner du matin, le calme autour. On réserve ici, en direct avec ' + deVous + '.';
  else phrase = 'Une maison pour soi' + (F.capa ? ', jusqu’à ' + F.capa + ' personnes' : '') + ', le calme autour. On réserve ici, en direct avec ' + deVous + '.';

  var heros = '<section class="heros heros-' + disp + '" data-cadre="heros">' +
    '<figure class="h-img"><div class="h-par">' + img(P.heros, 'h-photo', 'La maison', true) + '</div>' + marque(P.heros) + '</figure>' +
    '<div class="h-txt">' +
    '<p class="mono h-sur rv">' + e(surLigne) + '</p>' +
    '<h1 class="h-nom ' + taille + '">' + e(titre).split(' ').map(function (m, i) { return '<span class="mot" style="--i:' + i + '">' + m + '</span>'; }).join(' ') + '</h1>' +
    '<p class="h-phrase rv">' + e(phrase) + '</p>' +
    '<div class="h-bts rv"><a class="bt plein" href="#reserver">Demander mes dates' + FLECHE + '</a><a class="bt ligne" href="#espaces">' + (ch ? 'Voir les chambres' : 'Voir le gîte') + '</a></div>' +
    '</div><div class="h-calque" aria-hidden="true"><div class="h-par">' + img(P.heros, 'h-photo', '', true) + '</div></div>' + cartouche('accueil', 'ca-heros') + '</section>';

  var desc = (F.desc || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
  var tout = desc.join(' ').replace(/\s+/g, ' ');
  var premiere = '', reste = '';
  if (tout) {
    var m1 = tout.match(/^(.{20,190}?[.!?])(\s|$)/);
    if (m1) { premiere = m1[1]; reste = tout.slice(m1[0].length).trim(); }
    else if (tout.length < 200) premiere = tout;
    else { premiere = ''; reste = tout; }
    if (/^\S+ \d+ ?km/.test(premiere) && premiere.length < 60) { reste = tout.slice(premiere.length).trim(); var m2 = reste.match(/^(.{20,190}?[.!?])(\s|$)/); premiere = m2 ? m2[1] : ''; reste = m2 ? reste.slice(m2[0].length).trim() : reste; }
  }
  var lieuGrand = premiere || (ch ? 'Une maison habitée, où l’on dort bien, où l’on prend le temps du petit-déjeuner, et d’où l’on repart reposé.' : 'Une maison pour vous seuls : on pose les sacs, on ouvre les fenêtres, et l’on ne prévoit plus rien.');
  var lieuMots = reste ? '<div class="lieu-mots">' + reste.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý])/).reduce(function (acc, s) { var d = acc[acc.length - 1]; if (d && d.length < 260) acc[acc.length - 1] = d + ' ' + s; else acc.push(s); return acc; }, []).map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</div>'
    : '<div class="lieu-mots"><p>' + (ch ? 'Des chambres d’hôtes, c’est une maison où l’on est reçu : un lit fait, le petit-déjeuner servi le matin, et quelqu’un pour vous indiquer la bonne balade ou la table du soir.' : 'Un gîte, c’est une maison entière à vous, avec sa cuisine, ses chambres et son extérieur, le temps d’un week-end ou d’une semaine.') +
      ' À ' + e(F.ville) + ', ' + e(dans) + '.</p><p class="attente"><span class="mono">À écrire avec vous</span> L’histoire de la maison, ce que l’on voit depuis les fenêtres, ce que vous aimez faire découvrir.</p></div>';
  var signe = desc.length ? '<p class="signe mono">' + (hote ? (/^[aeiouyhàâéèêîôûAEIOUYHÀÂÉÈÊÎÔÛ]/.test(hote) ? 'Les mots d’' : 'Les mots de ') + e(hote) : 'Les mots de la maison') + '</p>' : '';

  var lieu = '<section class="lieu">' +
    '<div class="lieu-g"><p class="mono rv">Le lieu</p><p class="lieu-grand rv">' + e(lieuGrand) + '</p>' + signe + lieuMots + '</div>' +
    cadre(P.lieu, 'lieu-photo rv-c', 'Intérieur', false) + '</section>';

  /* la séquence : une fente panoramique pleine largeur qui s'ouvre (plan d'ensemble), puis un plan moyen et un gros plan */
  var plans = '<section class="sequence">' +
    '<figure class="seq-pano rv-c"><div class="cadre"><div class="c-in par">' + img(P.plans[0], '', 'La maison dans son paysage', true) + '</div>' + marque(P.plans[0]) + '</div>' +
    '<figcaption class="seq-leg"><span class="mono">Plan d’ensemble</span><span class="mono">' + e(F.ville) + (gps ? ', ' + e(gps) : '') + '</span></figcaption></figure>' +
    '<div class="seq-duo">' +
      '<figure class="seq-moyen rv-c"><div class="cadre"><div class="c-in par">' + img(P.plans[1], '', 'Une pièce dans sa lumière', false) + '</div>' + marque(P.plans[1]) + '</div><figcaption class="mono">Plan moyen, une pièce dans sa lumière</figcaption></figure>' +
      '<div class="seq-txt"><p class="seq-grand rv">' + (ch ? 'La maison dans son paysage, une chambre dans sa lumière, la matière des choses.' : 'Le gîte dans son paysage, une pièce dans sa lumière, la matière des choses.') + '</p>' +
      '<figure class="seq-gros rv-c"><div class="cadre"><div class="c-in par">' + img(P.plans[2], '', 'Le détail', false) + '</div>' + marque(P.plans[2]) + '</div><figcaption class="mono">Gros plan, la matière</figcaption></figure></div>' +
    '</div></section>';

  /* la planche contact : s'il a beaucoup de photos (9 et plus), l'accueil en montre encore jusqu'à 9 */
  var surAccueil = [P.heros, P.lieu, P.plans[0], P.plans[1], P.plans[2], P.invit];
  var contactPh = PROP.length >= 9 ? PROP.filter(function (p) { return !parmi(p, surAccueil); }).slice(0, 9) : [];
  var contact = contactPh.length >= 4 ? '<section class="contact"><div class="ct-tete"><div><p class="mono rv">Planche contact</p><h2 class="rv">La maison en ' + PROP.length + ' photos.</h2></div>' +
    '<a class="bt ligne rv" href="#espaces">Toutes les vues' + FLECHE + '</a></div><div class="ct-grille rv"></div></section>' : '';
  /* rangées justifiées : chaque rangée remplit la largeur, chaque photo garde ses proportions ; refaites si l'écran change */
  function rangeesContact() {
    var gr = $('.ct-grille'); if (!gr) return;
    var w = innerWidth, U = w <= 600 ? 1.9 : w <= 1100 ? 2.8 : 3.6, rows = [], cur = [], som = 0;
    contactPh.forEach(function (p) { cur.push(p); som += p.l / p.h; if (som >= U) { rows.push(cur); cur = []; som = 0; } });
    if (cur.length) { if (rows.length && som < U * 0.55) rows[rows.length - 1] = rows[rows.length - 1].concat(cur); else rows.push(cur); }
    var k = 0;
    gr.innerHTML = rows.map(function (r) {
      return '<div class="ct-rang">' + r.map(function (p) {
        var ra = (p.l / p.h).toFixed(3);
        return '<button class="ct-ph" type="button" data-v="' + idxGal(p) + '" style="flex:' + ra + ' 1 0;aspect-ratio:' + ra + ';--i:' + (k++) + '" aria-label="Agrandir la photo">' + img(p, '', 'Photo de la maison', false) + '</button>';
      }).join('') + '</div>';
    }).join('');
  }

  /* en bref : seulement des faits de la fiche */
  var bref = [];
  if (ch && nbEsp) bref.push([String(nbEsp), nbEsp > 1 ? 'chambres' : 'chambre']);
  if (F.capa) bref.push([String(F.capa), 'personnes au plus']);
  if (F.surface) bref.push([String(F.surface), 'm², la surface']);
  if (F.classement) { var mc = String(F.classement).match(/^(\d)\s*(.*)$/); bref.push(mc ? [mc[1], mc[2].replace(/\s*\/\s*/, ', ')] : [String(F.classement), 'classement']); }
  var au = (F.autour || [])[0];
  if (au && bref.length < 4) bref.push([String(au[2]), 'km, ' + au[0]]);
  var vi = (F.villes || [])[0];
  if (vi && bref.length < 4) bref.push([String(vi[1]), 'km, ' + vi[0]]);
  bref.push(['0', 'frais de plateforme, en direct']);
  var brefH = '<section class="bref"><div class="bref-tete"><p class="mono rv">En bref</p><p class="rv">' + e(maj(lieuCourt)) + ', ' + e(dans) + '.</p></div><dl class="chiffres">' +
    bref.slice(0, 5).map(function (b, i) { return '<div class="ch rv" style="--i:' + i + '"><dd>' + e(b[0]) + '</dd><dt class="mono">' + e(b[1]) + '</dt></div>'; }).join('') + '</dl></section>';

  /* venir : la vue en fente qui s'ouvre sur toute la largeur, les mots posés dessus */
  var invit = '<section class="venir sombre">' +
    '<figure class="ve-pano fente-vue"><div class="c-in">' + img(P.invit, '', 'La vue', true) + '</div>' + marque(P.invit) + '</figure>' +
    '<div class="ve-txt"><p class="mono rv">Venir</p><h2 class="rv">Venez quand vous voulez.</h2><p class="rv">' + (hote ? 'Écrivez à ' + e(hote) + ' : vos dates, vos questions. Vous échangez directement, sans intermédiaire.' : 'Écrivez à la maison : vos dates, vos questions. On vous répond directement, sans intermédiaire.') + '</p>' +
    '<a class="bt plein clair rv" href="#reserver">Demander mes dates' + FLECHE + '</a></div></section>';

  var pAccueil = heros + lieu + plans + brefH + contact + invit;

  /* ---------- tête de page commune ---------- */
  function tete(id, p, h1, sous, style) {
    return '<header class="p-tete p-tete-' + (style || 'plein') + '" data-cadre="' + id + '">' +
      '<figure class="pt-img"><div class="h-par">' + img(p, '', h1, true) + '</div>' + marque(p) + '</figure>' +
      '<div class="pt-txt"><p class="mono">Planche ' + numPage(id) + ' sur ' + PAGES.length + '</p><h1>' + e(h1) + '</h1>' + (sous ? '<p class="pt-sous">' + e(sous) + '</p>' : '') + '</div></header>';
  }

  /* ---------- Les chambres / le gîte ---------- */
  function specs(x) {
    var a = '<span class="att">à préciser</span>';
    if (x.gite) {
      return [['Capacité', F.capa ? F.capa + ' personnes' : a], ['Chambres', F.nbch ? String(F.nbch) : a], ['Surface', F.surface ? F.surface + ' m²' : a],
        ['Classement', F.classement ? e(F.classement) : a], ['Linge de maison', /draps fournis|linge fourni/i.test(tout) ? 'fourni' : a], ['Arrivée, départ', a]];
    }
    if (!ch) return [['Capacité', a], ['Couchage', a], ['Surface', a], ['Linge de maison', a]];
    return [['Couchage', a], ['Salle d’eau', a], ['Surface', a], ['Vue', a], ['Petit-déjeuner', 'compris'], ['Linge de maison', 'fourni']];
  }
  var listeEsp = espaces.map(function (x, i) {
    var sp = specs(x);
    return '<article class="espace' + (i % 2 ? ' inv' : '') + '">' + cadre(P.chambres[i], 'e-photo rv-c', x.nom, true) +
      '<div class="e-fiche"><p class="mono rv">' + (x.gite ? 'Le logement' : (ch ? 'Chambre ' : 'Logement ') + (i + 1) + ' sur ' + espaces.length) + '</p>' +
      '<h2 class="rv">' + e(x.nom) + '</h2>' + (!x.vrai && !x.gite ? '<p class="e-note mono">Son nom, son lit, sa vue : à remplir</p>' : '') +
      '<dl class="specs rv">' + sp.map(function (s) { return '<div><dt>' + s[0] + '</dt><dd>' + s[1] + '</dd></div>'; }).join('') + '</dl>' +
      '<a class="bt ligne rv" href="#reserver" data-espace="' + e(x.nom) + '">' + (x.gite ? 'Demander le gîte' : 'Demander ' + (ch ? 'cette chambre' : 'ce logement')) + FLECHE + '</a></div></article>';
  }).join('');
  var surEsp = [P.espaces].concat(P.chambres);
  var bandePh = P.galerie.filter(function (p) { return !parmi(p, surEsp); });
  var galerie = !bandePh.length ? '' : '<section class="galerie"><div class="g-tete"><div><p class="mono rv">' + (PROP.length ? 'Les photos de la maison' : 'Les photos') + '</p><h2 class="rv">' + (bandePh.length < P.galerie.length ? 'Les autres vues, ' + bandePh.length + ' photo' + (bandePh.length > 1 ? 's' : '') + '.' : 'Toutes les vues, ' + P.galerie.length + ' photos.') + '</h2></div>' +
    '<div class="g-bts"><button class="rond" type="button" data-g="-1" aria-label="Photos précédentes">' + FLECHE + '</button><button class="rond" type="button" data-g="1" aria-label="Photos suivantes">' + FLECHE + '</button></div></div>' +
    '<div class="g-bande" tabindex="0" aria-label="Photos, à faire glisser">' + bandePh.map(function (p) {
      var i = idxGal(p);
      return '<button class="g-ph" type="button" data-v="' + i + '" style="--r:' + (p.l / p.h).toFixed(3) + '" aria-label="Agrandir la photo ' + (i + 1) + '">' + img(p, '', 'Photo ' + (i + 1), false) + marque(p) + '</button>';
    }).join('') + '</div><p class="g-aide mono">Faites glisser, ou touchez une photo pour l’agrandir.' + (PROP.length && P.galerie.length > PROP.length ? ' Les dernières sont des photos d’illustration.' : '') + '</p></section>';
  var compris = ch ? '<section class="compris"><p class="mono rv">Dans chaque chambre</p><p class="compris-grand rv">Le lit fait à l’arrivée, le linge de toilette, et le petit-déjeuner du matin.</p><p class="rv">C’est la règle des chambres d’hôtes : tout cela est compris dans la nuit.' + (F.eq && F.eq.length ? ' Et ici : ' + e(F.eq.join(', ').toLowerCase()) + '.' : '') + '</p></section>'
    : '<section class="compris"><p class="mono rv">Dans le gîte</p><p class="compris-grand rv">Une cuisine pour vous, des chambres pour chacun, et le dehors à la porte.</p><p class="rv">' + (F.eq && F.eq.length ? 'Ici : ' + e(F.eq.join(', ').toLowerCase()) + '.' : 'Les équipements, le linge, le ménage : ce qui est prévu s’écrira ici.') + '</p></section>';
  var pEspaces = tete('espaces', P.espaces, ch ? (nbEsp ? maj(nbMot(nbEsp, true)) + ' chambre' + (nbEsp > 1 ? 's' : '') : 'Où dormir') : 'Pour vous seuls', ch ? 'Le petit-déjeuner est compris, le linge aussi.' : (F.capa ? 'Jusqu’à ' + F.capa + ' personnes, sans voisins de palier.' : 'Toute la maison, sans voisins de palier.')) +
    '<div class="espaces">' + listeEsp + '</div>' + compris + galerie;

  /* ---------- Autour ---------- */
  var lieux = (F.autour || []).map(function (a) { return { n: a[0], t: a[1], km: +a[2] }; })
    .concat((F.villes || []).map(function (v) { return { n: v[0], t: 'ville', km: +v[1], ville: true }; }))
    .filter(function (x) { return x.n && x.km >= 0; }).sort(function (a, b) { return a.km - b.km; });
  var maxKm = lieux.reduce(function (m, x) { return Math.max(m, x.km); }, 1);
  var bornes = [5, 10, 20, 30, 50, 80, 120];
  var echMax = bornes.filter(function (b) { return b >= maxKm; })[0] || Math.ceil(maxKm / 50) * 50;
  var GRAD = [0, 1, 2, 5, 10, 20, 50, 100].filter(function (g) { return g <= echMax; });
  if (GRAD[GRAD.length - 1] !== echMax) GRAD.push(echMax);
  function xKm(km) { return Math.sqrt(Math.min(km, echMax) / echMax) * 100; }
  var MODES = { pied: { v: 3.5, nom: 'à pied' }, velo: { v: 11.5, nom: 'à vélo' }, voiture: { v: 46, nom: 'en voiture' } };
  function duree(min) { min = Math.max(1, Math.round(min)); if (min < 60) return min + ' min'; var h = Math.floor(min / 60), r = Math.round((min % 60) / 5) * 5; if (r === 60) { h++; r = 0; } return h + ' h' + (r ? ' ' + (r < 10 ? '0' : '') + r : ''); }
  var groupes = [];
  lieux.forEach(function (x, i) { x.i = i; var g = groupes[groupes.length - 1]; if (g && g.km === x.km && !!g.ville === !!x.ville) g.items.push(x); else groupes.push({ km: x.km, ville: x.ville, items: [x] }); });
  var pMax = lieux.filter(function (x) { return !x.ville; }).reduce(function (m, x) { return Math.max(m, x.km); }, 0);
  var situ = lieux.length ? '<section class="situ-sec"><div class="situ-tete"><div><p class="mono rv">Plan de situation</p><h2 class="rv">Tout ce qui est à portée.</h2>' +
    '<p class="rv">Choisissez comment vous bougez et combien de temps vous voulez y mettre : le plan montre ce que vous atteignez depuis ' + (ch ? 'la maison' : 'le gîte') + '.</p></div>' +
    '<div class="situ-ctl"><div class="seg" role="group" aria-label="Comment">' + ['pied', 'velo', 'voiture'].map(function (k, i) { return '<button type="button" data-mode="' + k + '"' + (i === 1 ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + maj(MODES[k].nom) + '</button>'; }).join('') + '</div>' +
    '<div class="seg" role="group" aria-label="Combien de temps">' + [15, 30, 60].map(function (k, i) { return '<button type="button" data-min="' + k + '"' + (i === 1 ? ' aria-pressed="true"' : ' aria-pressed="false"') + '>' + (k === 60 ? '1 h' : k + ' min') + '</button>'; }).join('') + '</div></div></div>' +
    '<div class="situ" aria-hidden="true"><div class="portee"><span class="portee-txt mono"></span></div>' +
    '<div class="axe"></div>' + GRAD.map(function (g) { return '<span class="grad mono" style="left:' + xKm(g) + '%">' + g + (g === echMax ? ' km' : '') + '</span>'; }).join('') +
    '<div class="maison-pt"><span></span><b class="mono">' + (ch ? 'La maison' : 'Le gîte') + '</b></div>' +
    groupes.map(function (g, k) { return '<div class="pt' + (g.ville ? ' ville' : '') + '" data-gk="' + k + '" style="left:' + xKm(g.km) + '%"><div class="pt-tige"></div><div class="pt-lab">' + g.items.map(function (x) { return '<b data-i="' + x.i + '">' + e(x.n) + '</b>'; }).join('') + '<span class="mono"><i class="km">' + g.km + ' km</i>, <i class="tps"></i></span></div></div>'; }).join('') +
    '</div>' +
    '<ol class="situ-liste">' + lieux.map(function (x, i) { return '<li class="sl' + (x.ville ? ' ville' : '') + '" data-i="' + i + '"><div class="sl-t"><b>' + e(x.n) + '</b><span class="mono">' + e(x.t) + '</span></div><div class="sl-d"><span class="sl-km">' + x.km + '<small> km</small></span><span class="mono tps"></span></div><div class="sl-barre"><i style="width:' + xKm(x.km) + '%"></i></div></li>'; }).join('') + '</ol>' +
    '<p class="situ-note mono">Distances à vol d’oiseau, temps indicatifs. Les lieux viennent des données publiques du tourisme.</p></section>'
    : '';
  var villes = (F.villes || []).length ? '<div class="villes"><p class="mono rv">Les villes proches</p><div class="villes-l">' + F.villes.map(function (v) { return '<div class="v rv"><span class="v-km">' + v[1] + '<small>km</small></span><b>' + e(v[0]) + '</b></div>'; }).join('') + '</div></div>' : '';
  var adresses = '<section class="adresses">' + villes + '<div class="adr-txt"><p class="mono rv">Vos adresses</p><p class="adr-grand rv">La boulangerie du matin, le marché, la table du soir, la balade que vous conseillez toujours.</p><p class="rv">' + (hote ? e(hote) + ' les connaît' : 'Vos hôtes les connaissent') + ' : elles s’écriront ici, avec un mot pour chacune.</p></div></section>' +
    '<section class="paysages">' + (P.paysages[1] ? cadre(P.paysages[1], 'pay1 rv-c', 'Paysage', true) : '') + (P.paysages[2] ? cadre(P.paysages[2], 'pay2 rv-c', 'Paysage', false) : '') + '</section>';
  var pAutour = tete('autour', P.paysages[0], pMax ? pMax + ' km à la ronde' : 'Alentour', pMax ? 'Ce qu’il y a à voir depuis ' + F.ville + '.' : maj(dans) + '.') + situ + adresses;

  /* ---------- Fiche technique ---------- */
  var att = '<span class="att">à préciser</span>';
  var gLieu = [['Type', ch ? 'Chambres d’hôtes' : 'Gîte, location entière'], [ch ? 'Chambres' : 'Capacité', ch ? (nbEsp ? String(nbEsp) : att) : (F.capa ? F.capa + ' personnes' : att)]];
  if (!ch) gLieu.push(['Chambres', F.nbch ? String(F.nbch) : att]);
  gLieu.push(['Surface', F.surface ? F.surface + ' m²' : att]);
  if (F.classement) gLieu.push(['Classement', e(F.classement)]);
  gLieu.push(['Commune', e(F.ville) + (F.cp ? ' (' + e(F.cp) + ')' : '')]);
  var gSejour = [['Arrivée', att], ['Départ', att], ch ? ['Petit-déjeuner', 'compris'] : ['Ménage', att], ['Linge de maison', ch ? 'fourni' : (/draps fournis|linge fourni/i.test(tout) ? 'fourni' : att)],
    ['Animaux', (F.eq || []).indexOf('Animaux bienvenus') >= 0 ? 'bienvenus, sur demande' : att], ['Taxe de séjour', 'selon la commune']];
  var eqs = (F.eq || []);
  var gEq = eqs.length ? eqs.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') : '<li class="att-li">Vos équipements ici : wifi, jardin, parking, cheminée...</li>';
  var prix = F.prix ? '<p class="tarif"><span class="tarif-n">' + e(F.prix) + '<small> €</small></span><span class="mono">la nuit' + (ch ? ', petit-déjeuner compris' : '') + ', à partir de</span></p>'
    : '<p class="tarif vide"><span class="tarif-n">Vos tarifs ici</span><span class="mono">par nuit, par saison, par semaine : comme vous le voulez</span></p>';
  var itin = F.lat != null && F.lat !== '' ? 'https://www.google.com/maps/dir/?api=1&destination=' + F.lat + ',' + F.lon : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((F.adr || '') + ' ' + F.cp + ' ' + F.ville);
  var waze = F.lat != null && F.lat !== '' ? 'https://waze.com/ul?ll=' + F.lat + ',' + F.lon + '&navigate=yes' : '';
  function groupe(t, rows) { return '<div class="grp rv"><h3 class="mono">' + t + '</h3><dl class="specs">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl></div>'; }
  var questions = [
    ch ? ['Le petit-déjeuner est-il compris ?', 'Oui. Dans une chambre d’hôtes, le petit-déjeuner est toujours compris dans le prix de la nuit, comme le linge de lit et de toilette.']
      : ['Que faut-il apporter ?', 'Ce qui est fourni (draps, serviettes, produits de base) s’écrira ici. En cas de doute, posez la question dans votre demande.'],
    ['Comment réserver ?', 'Composez votre demande sur la page Réserver : elle part par SMS ou par mail depuis votre téléphone. ' + maj(deVous) + ' vous répond pour confirmer.'],
    ['Faut-il payer en ligne ?', 'Non, rien n’est payé sur ce site. Les modalités (acompte, règlement sur place) se voient directement avec ' + deVous + '.'],
    ['Peut-on venir avec un animal ?', (F.eq || []).indexOf('Animaux bienvenus') >= 0 ? 'Oui, les animaux sont bienvenus, sur demande. Dites-le dans votre message.' : 'Demandez-le dans votre message : la réponse vous viendra de ' + deVous + '.'],
    ['À quelle heure arriver ?', 'Les heures d’arrivée et de départ s’écriront ici. Si vous arrivez tard, prévenez simplement.']
  ];
  var pFiche = '<header class="p-tete p-tete-fente" data-cadre="fiche"><div class="pt-txt"><p class="mono">Planche ' + numPage('fiche') + ' sur ' + PAGES.length + '</p><h1>Avant de venir</h1><p class="pt-sous">Le lieu, les équipements, les tarifs et l’accès, rangés comme sur un plan.</p></div>' +
    '<figure class="pt-img fente-vue"><div class="h-par">' + img(P.fiche, '', 'Détail', true) + '</div>' + marque(P.fiche) + '</figure></header>' +
    '<section class="fiche"><div class="fiche-grille">' + groupe('Le lieu', gLieu) + groupe('Le séjour', gSejour) +
    '<div class="grp rv"><h3 class="mono">Équipements</h3><ul class="eq">' + gEq + '</ul></div>' +
    '<div class="grp grp-tarif rv"><h3 class="mono">Tarifs</h3>' + prix + '</div>' +
    '<div class="grp grp-acces rv"><h3 class="mono">Accès</h3><dl class="specs">' + (F.adr ? '<div><dt>Adresse</dt><dd>' + e(F.adr) + '<br>' + e(F.cp) + ' ' + e(F.ville) + '</dd></div>' : '<div><dt>Commune</dt><dd>' + e(F.cp) + ' ' + e(F.ville) + '</dd></div>') +
    (gps ? '<div><dt>GPS</dt><dd>' + e(gps) + '</dd></div>' : '') + ((F.villes || [])[0] ? '<div><dt>Ville proche</dt><dd>' + e(F.villes[0][0]) + ', ' + F.villes[0][1] + ' km</dd></div>' : '') + '</dl>' +
    '<div class="acces-bts"><a class="bt ligne" href="' + e(itin) + '" target="_blank" rel="noopener">Itinéraire</a>' + (waze ? '<a class="bt ligne" href="' + e(waze) + '" target="_blank" rel="noopener">Waze</a>' : '') + '</div></div>' +
    '</div></section>' +
    '<section class="faq"><div class="faq-tete"><p class="mono rv">Questions</p><h2 class="rv">Ce que l’on demande souvent.</h2></div><div class="faq-l">' +
    questions.map(function (q, i) { return '<details class="q rv"' + (i === 0 ? ' open' : '') + '><summary>' + e(q[0]) + '<span class="plus" aria-hidden="true"></span></summary><p>' + e(q[1]) + '</p></details>'; }).join('') + '</div></section>';

  /* ---------- Réserver ---------- */
  var choixEsp = (espaces.length > 1 ? ['Peu importe'] : []).concat(espaces.map(function (x) { return x.nom; }));
  var pReserver = '<section class="resa">' +
    '<div class="resa-ctl">' +
    '<p class="mono">Planche ' + numPage('reserver') + ' sur ' + PAGES.length + '</p><h1 class="resa-titre">Votre séjour,<br>en quelques gestes.</h1>' +
    '<p class="resa-intro">Touchez le jour d’arrivée puis celui du départ. Plus vous restez, plus la vue s’ouvre.</p>' +
    '<div class="cal" aria-label="Calendrier"><div class="cal-tete"><button class="rond inv" type="button" data-cal="-1" aria-label="Mois précédent">' + FLECHE + '</button><b class="cal-mois"></b><button class="rond" type="button" data-cal="1" aria-label="Mois suivant">' + FLECHE + '</button></div>' +
    '<div class="cal-jours mono"><span>lun.</span><span>mar.</span><span>mer.</span><span>jeu.</span><span>ven.</span><span>sam.</span><span>dim.</span></div><div class="cal-grille"></div></div>' +
    '<div class="champs">' +
    '<div class="pas"><span class="mono">Adultes</span><div class="pas-c"><button type="button" class="rond petit" data-pas="ad,-1" aria-label="Un adulte de moins">−</button><b data-v="ad">2</b><button type="button" class="rond petit" data-pas="ad,1" aria-label="Un adulte de plus">+</button></div></div>' +
    '<div class="pas"><span class="mono">Enfants</span><div class="pas-c"><button type="button" class="rond petit" data-pas="en,-1" aria-label="Un enfant de moins">−</button><b data-v="en">0</b><button type="button" class="rond petit" data-pas="en,1" aria-label="Un enfant de plus">+</button></div></div>' +
    (choixEsp.length > 1 ? '<div class="choix-esp"><span class="mono">' + (ch ? 'La chambre' : 'Le logement') + '</span><div class="pills">' + choixEsp.map(function (c, i) { return '<button type="button" data-esp="' + e(c) + '" aria-pressed="' + (i === 0) + '">' + e(c) + '</button>'; }).join('') + '</div></div>' : '') +
    '<label class="champ"><span class="mono">Votre prénom</span><input type="text" id="r-prenom" autocomplete="given-name" placeholder="Camille"></label>' +
    '<label class="champ"><span class="mono">Un mot</span><textarea id="r-mot" rows="3" placeholder="Nous arrivons vers 18 h, avec un chien..."></textarea></label>' +
    '</div></div>' +
    '<aside class="resa-fiche sombre"><figure class="rf-vue"><div class="rf-img">' + img(P.reserver, '', 'La vue', false) + '</div>' + marque(P.reserver) + '<span class="rf-leg mono"></span></figure>' +
    '<div class="rf-txt"><p class="mono">Votre demande</p><p class="rf-dates">Choisissez vos dates</p><dl class="rf-specs"></dl>' +
    '<p class="rf-msg"></p><div class="rf-bts"></div><p class="rf-note">Rien n’est payé ni envoyé tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même. ' + e(maj(deVous)) + ' vous répond pour confirmer.</p></div></aside>' +
    '</section>';

  /* ---------- tête, menu, pied ---------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-nav="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('');
  var telV = F.mobile || F.tel || '';
  var suggestions = [ch ? 'Une page par chambre' : 'Une page par pièce', ch ? 'La table d’hôtes' : 'Le guide de la maison', 'La maison au fil des saisons', 'Le livre d’or', 'En anglais, en allemand', 'Les bons cadeaux', 'Les séjours à thème'];
  var credits = (F.credits || []).join(', ');
  var pied = '<footer class="pied sombre">' +
    '<div class="pied-haut"><div class="pied-pages"><p class="pied-grand">Votre site peut avoir autant de pages que vous voulez.</p><ul class="pl">' +
    PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + e(p[1]) + '</a></li>'; }).join('') + suggestions.map(function (s) { return '<li class="plus-p"><span>+ ' + e(s) + '</span></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-contact"><p class="mono">' + e(titre) + '</p>' + (F.adr ? '<p>' + e(F.adr) + '<br>' + e(F.cp) + ' ' + e(F.ville) + '</p>' : '<p>' + e(F.cp) + ' ' + e(F.ville) + '</p>') +
    (telV ? '<p><a href="tel:' + e(telInt(telV)) + '">' + e(tel(telV)) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') + '</div></div>' +
    '<div class="pied-cart"></div>' +
    '<p class="credits mono">Photos' + (PROP.length && F.photos_credit ? ' de la maison : ' + e(F.photos_credit) + '. Autres photos' : '') + ' : ' + e(credits) + ' (Pexels)' + (credits ? ', photos d’illustration à remplacer par les vôtres.' : '.') + ' Distances : données publiques du tourisme.</p>' +
    '<div class="pied-kz"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><p>Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';

  var corps = '<div class="ov" aria-hidden="true"><i class="ov-t ov-h"></i><i class="ov-t ov-b"></i><p class="mono ov-g">' + e(titre) + '</p><p class="mono ov-d">' + e(gps || lieuCourt) + '</p></div>' +
    '<header class="tete"><div class="apercu"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<span>Kazura</span></a><p>Aperçu préparé pour <b>' + e(F.nom) + '</b>. <span class="ap-long">Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p></div>' +
    '<div class="barre"><a class="marque" href="#accueil"><b>' + e(titre) + '</b><span class="mono">' + e(F.generique ? genre : lieuCourt) + '</span></a><nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<a class="bt plein bt-res" href="#reserver">Réserver</a><button class="bt-menu" type="button" aria-expanded="false" aria-controls="menu-tel">Menu</button></div></header>' +
    '<div class="menu-tel" id="menu-tel" aria-hidden="true"><div class="mt-fente">' + img(P.invit || P.heros, '', '', false) + '</div><nav aria-label="Pages">' + PAGES.map(function (p, i) { return '<a href="#' + p[0] + '" data-nav="' + p[0] + '"><span class="mono">' + (i + 1) + '/' + PAGES.length + '</span>' + e(p[1]) + '</a>'; }).join('') + '</nav>' +
    '<div class="mt-bas">' + (telV ? '<a class="bt ligne" href="tel:' + e(telInt(telV)) + '">Appeler ' + e(tel(telV)) + '</a>' : '') + '</div></div>' +
    '<main id="site">' +
    [['accueil', pAccueil], ['espaces', pEspaces], ['autour', pAutour], ['fiche', pFiche], ['reserver', pReserver]].map(function (p) {
      return '<div class="page" id="p-' + p[0] + '" data-page="' + p[0] + '">' + p[1] + '</div>';
    }).join('') + '</main>' + pied +
    '<div id="fente" aria-hidden="true"><div class="fe-img"></div><div class="fe-txt"><p class="mono fe-num"></p><p class="fe-nom"></p></div></div>' +
    '<div id="visio" aria-hidden="true" role="dialog" aria-label="Photos"><button class="v-fermer bt ligne clair" type="button">Fermer</button><button class="rond inv clair v-av" type="button" aria-label="Photo précédente">' + FLECHE + '</button>' +
    '<figure class="v-fig"><div class="v-img"></div><figcaption class="mono v-cap"></figcaption></figure><button class="rond clair v-ap" type="button" aria-label="Photo suivante">' + FLECHE + '</button></div>';
  document.body.insertAdjacentHTML('afterbegin', corps);

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* apparitions : la fente s'ouvre, l'image se recadre */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0 }) : null;
  function observer(racine) {
    $$('.rv, .rv-c, .fente-vue, .heros, .p-tete, .chiffres, .situ, .situ-liste', racine).forEach(function (x) { if (io && !calme && !(x.closest && x.closest('.heros'))) io.observe(x); else x.classList.add('vu'); });
  }

  /* recadrage lent des photos de tête, arrêté hors écran */
  var ioAnim = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('joue', x.isIntersecting); var c = x.target.classList.contains('h-img') && x.target.parentNode.querySelector('.h-calque'); if (c) c.classList.toggle('joue', x.isIntersecting); }); }) : null;
  $$('.h-img, .pt-img').forEach(function (x) { if (ioAnim) ioAnim.observe(x); else x.classList.add('joue'); });

  /* tête : pleine quand on descend ; parallaxe des photos */
  var tete = $('.tete'), etatPlein = null, vh = innerHeight;
  var pars = [];
  function mesurer() {
    vh = innerHeight;
    var pg = $('.page.active');
    pars = pg ? $$('.par', pg).map(function (el) { var r = el.parentNode.getBoundingClientRect(); return { el: el, top: r.top + scrollY, h: r.height }; }) : [];
    var hp = pg ? $('.h-par', pg) : null;
    pars.heros = hp;
    pars.calque = pg ? $('.h-calque .h-par', pg) : null;
  }
  function auDefile() {
    var y = lenis ? lenis.scroll : scrollY;
    var plein = y > 24;
    if (plein !== etatPlein) { etatPlein = plein; tete.classList.toggle('pleine', plein); }
    if (fixe || calme) return;
    if (pars.heros && y < vh * 1.2) { pars.heros.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)'; if (pars.calque) pars.calque.style.transform = pars.heros.style.transform; }
    for (var i = 0; i < pars.length; i++) {
      var p = pars[i], pr = (y + vh - p.top) / (vh + p.h);
      if (pr > -0.1 && pr < 1.1) p.el.style.transform = 'translate3d(0,' + ((pr - 0.5) * -9).toFixed(2) + '%,0) scale(1.12)';
    }
  }
  if (lenis) lenis.on('scroll', auDefile); else addEventListener('scroll', auDefile, { passive: true });

  /* ================= pages et transitions par la fente ================= */
  var courante = null, enCours = false;
  var IMG_PAGE = { accueil: P.heros, espaces: P.espaces, autour: P.paysages[0], fiche: P.fiche, reserver: P.reserver };
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-nav]').forEach(function (a) { if (a.dataset.nav === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id;
    H.dataset.page = id;
    $('.pied-cart').innerHTML = cartouche(id, 'ca-pied');
    enHaut();
    etatPlein = null;
    observer($('#p-' + id));
    if (lenis) lenis.resize();
    requestAnimationFrame(function () { mesurer(); auDefile(); if (id === 'autour') placer(); if (id === 'accueil') { ajuster(); calque(); } });
    document.title = (id === 'accueil' ? '' : PAGES[numPage(id) - 1][1] + ', ') + F.titre;
  }
  var fente = $('#fente');
  function aller(id, sansAnim) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.1 }); else scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (sansAnim || calme || enCours) { montrer(id); return; }
    enCours = true;
    var p = IMG_PAGE[id] || P.heros;
    $('.fe-img', fente).innerHTML = img(p, '', '', true);
    claire($('.fe-img img', fente), $('.fe-img', fente));
    $('.fe-num', fente).textContent = 'Planche ' + numPage(id) + ' sur ' + PAGES.length;
    $('.fe-nom', fente).textContent = PAGES[numPage(id) - 1][1];
    fente.className = 'on';
    setTimeout(function () { fente.className = 'on fente'; }, 320);
    setTimeout(function () { montrer(id); fente.className = 'on fente ouvre'; }, 1050);
    setTimeout(function () { fente.className = 'on fente ouvre part'; }, 1650);
    setTimeout(function () { fente.className = ''; enCours = false; }, 2150);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!$('#p-' + id)) return;
    ev.preventDefault();
    if (a.dataset.espace) choisirEsp(a.dataset.espace);
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });
  addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* menu du téléphone */
  var btMenu = $('.bt-menu'), menuTel = $('#menu-tel');
  function fermerMenu() { if (!H.classList.contains('menu-ouvert')) return; H.classList.remove('menu-ouvert'); btMenu.setAttribute('aria-expanded', 'false'); btMenu.textContent = 'Menu'; menuTel.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (H.classList.contains('menu-ouvert')) { fermerMenu(); return; }
    H.classList.add('menu-ouvert'); btMenu.setAttribute('aria-expanded', 'true'); btMenu.textContent = 'Fermer'; menuTel.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop();
  });
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { fermerMenu(); fermerVisio(); } });

  /* ================= la galerie qui glisse, la visionneuse ================= */
  var bande = $('.g-bande');
  if (bande) {
    var tire = null;
    bande.addEventListener('pointerdown', function (ev) { if (ev.pointerType !== 'mouse') return; tire = { x: ev.clientX, s: bande.scrollLeft, bouge: false }; });
    addEventListener('pointermove', function (ev) { if (!tire) return; var d = ev.clientX - tire.x; if (Math.abs(d) > 4) { tire.bouge = true; bande.classList.add('tire'); } bande.scrollLeft = tire.s - d; });
    addEventListener('pointerup', function () { if (!tire) return; var b = tire.bouge; tire = null; bande.classList.remove('tire'); if (b) { bande.dataset.bloque = '1'; setTimeout(function () { bande.dataset.bloque = ''; }, 60); } });
    $$('[data-g]').forEach(function (b) { b.addEventListener('click', function () { bande.scrollBy({ left: +b.dataset.g * bande.clientWidth * 0.7, behavior: 'smooth' }); }); });
    bande.addEventListener('click', function (ev) { var b = ev.target.closest('.g-ph'); if (b && !bande.dataset.bloque) ouvrirVisio(+b.dataset.v); });
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest('.ct-ph'); if (b) ouvrirVisio(+b.dataset.v); });
  rangeesContact();
  var visio = $('#visio'), vIdx = 0;
  function poserVisio(i, sens) {
    vIdx = (i + P.galerie.length) % P.galerie.length;
    var p = P.galerie[vIdx], box = $('.v-img', visio);
    box.classList.remove('entre'); void box.offsetWidth;
    box.innerHTML = img(p, '', 'Photo ' + (vIdx + 1), true);
    box.style.setProperty('--sens', sens || 0);
    box.classList.add('entre');
    $('.v-cap', visio).textContent = (vIdx + 1) + ' sur ' + P.galerie.length + (p.illus ? ', photo d’illustration' : '');
  }
  function ouvrirVisio(i) { poserVisio(i, 0); visio.classList.add('ouverte'); visio.setAttribute('aria-hidden', 'false'); if (lenis) lenis.stop(); $('.v-fermer', visio).focus(); }
  function fermerVisio() { if (!visio.classList.contains('ouverte')) return; visio.classList.remove('ouverte'); visio.setAttribute('aria-hidden', 'true'); if (lenis) lenis.start(); }
  $('.v-fermer', visio).addEventListener('click', fermerVisio);
  $('.v-av', visio).addEventListener('click', function () { poserVisio(vIdx - 1, -1); });
  $('.v-ap', visio).addEventListener('click', function () { poserVisio(vIdx + 1, 1); });
  visio.addEventListener('click', function (ev) { if (ev.target === visio) fermerVisio(); });
  addEventListener('keydown', function (ev) { if (!visio.classList.contains('ouverte')) return; if (ev.key === 'ArrowLeft') poserVisio(vIdx - 1, -1); if (ev.key === 'ArrowRight') poserVisio(vIdx + 1, 1); });
  var tx = null;
  visio.addEventListener('touchstart', function (ev) { tx = ev.touches[0].clientX; }, { passive: true });
  visio.addEventListener('touchend', function (ev) { if (tx == null) return; var d = ev.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 40) poserVisio(vIdx + (d < 0 ? 1 : -1), d < 0 ? 1 : -1); }, { passive: true });

  /* ================= le plan de situation ================= */
  var mode = 'velo', minutes = 30;
  function placer() {
    var s = $('.situ');
    if (!s || !s.offsetWidth) return;
    var W = s.offsetWidth, L = [];
    $$('.pt', s).forEach(function (pt) {
      var x = parseFloat(pt.style.left) / 100 * W, lab = $('.pt-lab', pt), w = lab.offsetWidth + 16, h = lab.offsetHeight;
      var gauche = x + w > W - 4;
      pt.classList.toggle('gauche', gauche);
      L.push({ pt: pt, x: x, h: h, x0: gauche ? x - w : x - 4, x1: gauche ? x + 4 : x + w, r: 0 });
    });
    function couvre(a, b) { return b.x > a.x0 && b.x < a.x1; }
    function relaxer() {
    for (var tour = 0; tour < 30; tour++) {
      var change = false;
      L.forEach(function (a, i) {
        L.forEach(function (b, j) {
          if (i === j) return;
          var ab = couvre(a, b), ba = couvre(b, a);
          if (ab && (!ba || i > j)) { if (a.r <= b.r) { a.r = b.r + 1; change = true; } }
          else if (!ab && !ba && a.x0 < b.x1 && b.x0 < a.x1 && a.r === b.r && i > j) { a.r++; change = true; }
        });
      });
      if (!change) break;
    }
    }
    relaxer();
    var nR = L.reduce(function (m, a) { return Math.max(m, a.r + 1); }, 0);
    if (nR < 3 && L.length > 2) { L.forEach(function (a, k) { a.r = k % 3; }); relaxer(); }
    var H = [];
    L.forEach(function (a) { H[a.r] = Math.max(H[a.r] || 0, a.h); });
    /* le plan occupe la moitié de l'écran : les rangées s'étagent sur toute la hauteur */
    var st = $('.situ-tete'), tt = $('.tete'), A = innerHeight - (tt ? tt.offsetHeight : 96) - (st ? st.offsetHeight : 160) - parseFloat(getComputedStyle(s).marginTop) - 96 - 70;
    A = Math.max(220, Math.min(520, A));
    var nr = H.length, haute = H[nr - 1] || 0;
    var pas = nr > 1 ? (A - 22 - haute) / (nr - 1) : 0;
    var base = [], y = nr > 1 ? 22 : Math.round(A * 0.42);
    for (var r = 0; r < nr; r++) { base[r] = Math.max(y, nr > 1 ? 22 + r * pas : y); y = base[r] + (H[r] || 0) + 16; }
    var haut = 0;
    L.forEach(function (a) {
      var b = base[a.r];
      a.pt.style.setProperty('--b', b + 'px');
      a.pt.style.setProperty('--h', (b + a.h - 5) + 'px');
      haut = Math.max(haut, b + a.h);
    });
    s.style.setProperty('--haut', (Math.max(haut, A) + 40 + 56) + 'px');
  }
  /* 10/12 : le nom passe derrière un pan de la photo (même photo, deux calques, clip-path) */
  function calque() {
    $$('.heros').forEach(function (hs) {
      var c = $('.h-calque', hs), n = $('.h-nom', hs), im = $('.h-img', hs);
      if (!c || !n || !im) return;
      var mots = $$('.mot', n); if (!mots.length) return;
      var rc = c.getBoundingClientRect(); if (!rc.width || !rc.height) return;
      /* position sans la translation de l'animation d'entrée des mots */
      var vrai = function (m) { var r = m.getBoundingClientRect(), ty = 0; try { ty = new DOMMatrixReadOnly(getComputedStyle(m).transform).m42 || 0; } catch (x) {} return { top: r.top - ty, left: r.left, right: r.right }; };
      var haut1 = Infinity; mots.forEach(function (m) { haut1 = Math.min(haut1, vrai(m).top); });
      var ligne = mots.filter(function (m) { return vrai(m).top < haut1 + 4; });
      var r0 = vrai(ligne[0]), r1 = vrai(ligne[ligne.length - 1]);
      var cs = getComputedStyle(n), fs = parseFloat(cs.fontSize), asc = fs * 0.95, desc = fs * 0.25, cap = fs * 0.7;
      try { var cx = document.createElement('canvas').getContext('2d'); cx.font = cs.fontWeight + ' ' + fs + 'px ' + cs.fontFamily; var mt = cx.measureText('H'); if (mt.fontBoundingBoxAscent) { asc = mt.fontBoundingBoxAscent; desc = mt.fontBoundingBoxDescent; cap = mt.actualBoundingBoxAscent; } } catch (x) {}
      var ib = getComputedStyle(ligne[0]).display !== 'inline';
      var lh = parseFloat(cs.lineHeight) || fs * 0.84;
      var base = ib ? r0.top + (lh - asc - desc) / 2 + asc : r0.top + asc;
      var capHaut = base - cap;
      var tel = rc.width < 700;
      var bas = capHaut + cap * (tel ? 0.2 : 0.2) - rc.top;
      var g = Math.max(r0.left, rc.left) - rc.left;
      var gauche = tel ? rc.width * 0.06 : Math.max(rc.width * 0.12, Math.min(g + (r1.right - Math.max(r0.left, rc.left)) * 0.45, rc.width * 0.5));
      var droite = tel ? rc.width * 0.06 : rc.width * 0.07;
      var hautP = Math.max(rc.height * (tel ? 0.1 : 0.07), 8);
      if (bas - hautP < rc.height * 0.18 || r1.right < rc.left + gauche + 20) { c.style.clipPath = 'inset(100% 0 0 0)'; return; }
      c.style.clipPath = 'inset(' + hautP.toFixed(1) + 'px ' + droite.toFixed(1) + 'px ' + (rc.height - bas).toFixed(1) + 'px ' + gauche.toFixed(1) + 'px)';
      c.style.setProperty('--cl', gauche.toFixed(1) + 'px'); c.style.setProperty('--cr', droite.toFixed(1) + 'px');
      c.style.setProperty('--ct', hautP.toFixed(1) + 'px'); c.style.setProperty('--cb', (rc.height - bas).toFixed(1) + 'px');
    });
  }
  function ajuster() {
    $$('.h-nom').forEach(function (h) {
      h.style.fontSize = '';
      var W = h.clientWidth; if (!W) return;
      var max = 0; $$('.mot', h).forEach(function (m) { max = Math.max(max, m.offsetWidth); });
      if (max > W) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * W / max * 0.97).toFixed(1) + 'px';
    });
  }
  function portee() {
    var v = MODES[mode].v, km = v * minutes / 60;
    var s = $('.situ');
    if (!s) return;
    var lim = km >= echMax ? 100 : xKm(km);
    $('.portee', s).style.width = lim.toFixed(2) + '%';
    $('.portee', s).classList.toggle('etroite', lim < 34);
    $('.portee-txt', s).textContent = 'En ' + (minutes === 60 ? '1 h' : minutes + ' min') + ' ' + MODES[mode].nom + (km >= echMax ? ', tout le plan' : ', ' + (km < 10 ? km.toFixed(1).replace('.', ',') : Math.round(km)) + ' km');
    lieux.forEach(function (x, i) {
      var t = duree(x.km / v * 60), dedans = x.km <= km;
      $$('[data-i="' + i + '"]').forEach(function (el) { el.classList.toggle('loin', !dedans); var tt = $('.tps', el); if (tt) tt.textContent = t + ' ' + MODES[mode].nom; });
    });
    groupes.forEach(function (g, k) {
      var el = $('[data-gk="' + k + '"]'); if (!el) return;
      el.classList.toggle('loin', g.km > km); $('.tps', el).textContent = duree(g.km / v * 60) + ' ' + MODES[mode].nom;
    });
  }
  $$('[data-mode]').forEach(function (b) { b.addEventListener('click', function () { mode = b.dataset.mode; $$('[data-mode]').forEach(function (c) { c.setAttribute('aria-pressed', c === b); }); portee(); }); });
  $$('[data-min]').forEach(function (b) { b.addEventListener('click', function () { minutes = +b.dataset.min; $$('[data-min]').forEach(function (c) { c.setAttribute('aria-pressed', c === b); }); portee(); }); });
  portee();

  /* ================= la demande ================= */
  var R = { a: null, d: null, ad: 2, en: 0, esp: choixEsp[0] || '', mois: new Date(AUJ.getFullYear(), AUJ.getMonth(), 1) };
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var auj0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  function jour(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function nuits() { return R.a && R.d ? Math.round((R.d - R.a) / 864e5) : 0; }
  function cal() {
    var g = $('.cal-grille'); if (!g) return;
    var m = R.mois, prem = (m.getDay() + 6) % 7, nb = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
    $('.cal-mois').textContent = maj(MOIS[m.getMonth()]) + ' ' + m.getFullYear();
    var h = '';
    for (var i = 0; i < prem; i++) h += '<span></span>';
    for (var j = 1; j <= nb; j++) {
      var d = new Date(m.getFullYear(), m.getMonth(), j), c = '';
      if (d < auj0) c = ' passe';
      if (R.a && +d === +R.a) c += ' debut';
      if (R.d && +d === +R.d) c += ' fin';
      if (R.a && R.d && d > R.a && d < R.d) c += ' dans';
      h += '<button type="button" class="j' + c + '" data-j="' + j + '"' + (d < auj0 ? ' disabled' : '') + ' aria-label="' + jour(d) + '">' + j + '</button>';
    }
    g.innerHTML = h;
    $('[data-cal="-1"]').disabled = m <= new Date(AUJ.getFullYear(), AUJ.getMonth(), 1);
  }
  function choisirEsp(nom) { if (choixEsp.indexOf(nom) < 0) return; R.esp = nom; $$('[data-esp]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.esp === nom); }); ecrire(); }
  function ecrire() {
    var n = nuits(), prenomV = ($('#r-prenom') || {}).value || '', mot = (($('#r-mot') || {}).value || '').trim();
    var dates = n ? '<b>' + n + ' nuit' + (n > 1 ? 's' : '') + '</b>, du ' + jour(R.a) + ' au ' + jour(R.d) : (R.a ? 'Arrivée le ' + jour(R.a) + ', <b>et le départ ?</b>' : 'Choisissez vos dates');
    $('.rf-dates').innerHTML = dates;
    var occ = R.ad + ' adulte' + (R.ad > 1 ? 's' : '') + (R.en ? ' et ' + R.en + ' enfant' + (R.en > 1 ? 's' : '') : '');
    var rows = [['Occupants', occ]];
    if (choixEsp.length > 1) rows.push([ch ? 'Chambre' : 'Logement', R.esp]);
    else if (!ch) rows.push(['Logement', espaces[0].nom]);
    if (F.prix && n) rows.push(['Indication', n + ' × ' + F.prix + ' € (à confirmer)']);
    $('.rf-specs').innerHTML = rows.map(function (r) { return '<div><dt class="mono">' + r[0] + '</dt><dd>' + e(r[1]) + '</dd></div>'; }).join('');
    var quoi = ch ? (R.esp && R.esp !== 'Peu importe' ? 'la chambre « ' + R.esp + ' »' : 'une chambre') : (espaces.length > 1 && R.esp !== 'Peu importe' ? '« ' + R.esp + ' »' : 'le gîte');
    var msg = 'Bonjour' + (hote ? ' ' + hote : '') + ', je voudrais réserver ' + quoi + (n ? ' du ' + jour(R.a) + ' au ' + jour(R.d) + ' (' + n + ' nuit' + (n > 1 ? 's' : '') + ')' : (R.a ? ' à partir du ' + jour(R.a) : '')) + ', pour ' + occ + '. Est-ce possible ?' + (mot ? ' ' + mot : '') + ' Merci !' + (prenomV.trim() ? ' ' + prenomV.trim() : '');
    $('.rf-msg').textContent = msg;
    var b = '';
    if (F.mobile) b += '<a class="bt plein clair" href="sms:' + e(telInt(F.mobile)) + '?&body=' + encodeURIComponent(msg) + '">Envoyer par SMS' + FLECHE + '</a>';
    if (F.mail) b += '<a class="bt ligne clair" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent('Demande de réservation, ' + titre) + '&body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>';
    if (telV) b += '<a class="bt ligne clair" href="tel:' + e(telInt(telV)) + '">Appeler ' + e(tel(telV)) + '</a>';
    $('.rf-btns, .rf-bts').innerHTML = b;
    /* la vue s'ouvre avec la durée du séjour */
    var ouv = n ? Math.min(1, 0.36 + n * 0.11) : (R.a ? 0.27 : 0.18);
    $('.rf-vue').style.setProperty('--ouv', ((1 - ouv) * 50).toFixed(2) + '%');
    $('.rf-leg').textContent = !n ? 'Choisissez vos nuits : la vue s’ouvre avec elles.' : ouv >= 1 ? n + ' nuits : la vue est entière.' : n + ' nuit' + (n > 1 ? 's' : '') + ' : la vue s’ouvre.';
  }
  var grille = $('.cal-grille');
  if (grille) {
    grille.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-j]'); if (!b || b.disabled) return;
      var d = new Date(R.mois.getFullYear(), R.mois.getMonth(), +b.dataset.j);
      if (!R.a || R.d || d <= R.a) { R.a = d; R.d = null; } else R.d = d;
      cal(); ecrire();
    });
    $$('[data-cal]').forEach(function (b) { b.addEventListener('click', function () { R.mois = new Date(R.mois.getFullYear(), R.mois.getMonth() + +b.dataset.cal, 1); cal(); }); });
    $$('[data-pas]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.pas.split(','), cle = k[0];
        R[cle] = Math.max(cle === 'ad' ? 1 : 0, Math.min(cle === 'ad' ? 12 : 8, R[cle] + +k[1]));
        $('[data-v="' + cle + '"]').textContent = R[cle]; ecrire();
      });
    });
    $$('[data-esp]').forEach(function (b) { b.addEventListener('click', function () { choisirEsp(b.dataset.esp); }); });
    ['#r-prenom', '#r-mot'].forEach(function (s) { $(s).addEventListener('input', ecrire); });
    cal(); ecrire();
  }

  /* ================= l'ouverture (07/12) =================
     Un trait d'un pixel se tire au milieu de la photo d'accueil pendant que la page se prépare (polices, photo décodée ;
     0,9 s au moins, 2,5 s au plus). Puis le trait se dédouble et s'écarte : une fente panoramique s'ouvre sur la photo,
     elle s'ouvre en plein cadre et la photo se recadre ; c'est déjà l'accueil, le nom monte dessous. ?tenir garde le trait,
     window.ouvrirRefuge() ouvre ; ?lent=6 ralentit tout six fois (captures). */
  var OV = $('.ov');
  var depart = (location.hash || '').slice(1);
  montrer($('#p-' + depart) ? depart : 'accueil');
  var LENT = +((/[?&]lent=([\d.]+)/.exec(Q) || [])[1]) || 1;
  var hImg = $('#p-accueil .h-img'), hPar = hImg && $('.h-par', hImg), hPhoto = hImg && $('img', hImg);
  if (H.classList.contains('ouverture') && !calme && courante === 'accueil' && hImg) {
    if (lenis) lenis.stop();
    if (LENT > 1 && document.getAnimations) (function ralentir() { document.getAnimations().forEach(function (a) { if (a.playbackRate !== 1 / LENT) a.playbackRate = 1 / LENT; }); if (OV.isConnected) requestAnimationFrame(ralentir); })();
    var ouvert = false, cote = 12, haut = 0;
    var poser = function () {
      var r = hImg.getBoundingClientRect();
      cote = r.width < 700 ? 7 : 12;
      haut = Math.round(Math.min(r.height * 0.09, r.width * 0.1));
      OV.style.left = (r.left + r.width * cote / 100) + 'px'; OV.style.width = (r.width * (1 - cote / 50)) + 'px';
      OV.style.top = Math.round(r.top + r.height / 2) + 'px';
      OV.style.setProperty('--fh', haut + 'px'); OV.style.setProperty('--hh', Math.round(r.height / 2) + 'px');
      if (!ouvert) hImg.style.clipPath = 'inset(50% ' + cote + '% 50% ' + cote + '%)';
    };
    poser();
    requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.add('ov-charge'); }); });
    var t0 = performance.now(), photoPrete = !hPhoto, policesPretes = !document.fonts;
    if (hPhoto) {
      hPhoto.loading = 'eager';
      var fini = function () { photoPrete = true; };
      if (hPhoto.complete) (hPhoto.decode ? hPhoto.decode().then(fini, fini) : fini());
      else { hPhoto.addEventListener('load', function () { hPhoto.decode ? hPhoto.decode().then(fini, fini) : fini(); }); hPhoto.addEventListener('error', fini); }
    }
    if (document.fonts) document.fonts.ready.then(function () { policesPretes = true; });
    var ouvrir = function () {
      if (ouvert) return; ouvert = true;
      poser();
      H.classList.add('ov-fin');                                   // le trait finit de se tirer
      setTimeout(function () {                                     // il se dédouble : la fente panoramique
        H.classList.add('ov-fente');
        hImg.style.clipPath = 'inset(calc(50% - ' + haut + 'px) ' + cote + '% calc(50% - ' + haut + 'px) ' + cote + '%)';
      }, 170 * LENT);
      setTimeout(function () {                                     // la fente s'ouvre en plein cadre : c'est l'accueil
        H.classList.add('ov-plein');
        hImg.style.clipPath = 'inset(0% 0% 0% 0%)';
      }, 640 * LENT);
      setTimeout(function () { H.classList.add('apres-ouverture'); }, 900 * LENT);
      setTimeout(function () {
        H.classList.remove('ouverture', 'ov-charge', 'ov-fin', 'ov-fente', 'ov-plein');
        hImg.style.clipPath = ''; OV.parentNode.removeChild(OV);
        if (lenis) lenis.start();
      }, 1700 * LENT);
    };
    window.ouvrirRefuge = ouvrir;
    addEventListener('resize', function () { if (!ouvert) poser(); });
    if (!/[?&]tenir/.test(Q)) (function guette() {
      var t = performance.now() - t0;
      if ((t > 900 * LENT && photoPrete && policesPretes) || t > 2500 * LENT) ouvrir(); else setTimeout(guette, 50);
    })();
  } else { OV.parentNode.removeChild(OV); H.classList.remove('ouverture'); H.classList.add('apres-ouverture'); }

  var tRes;
  /* 10/12 : photos très claires (linge blanc, petit-déjeuner en contre-jour) : mesurées une fois, elles reçoivent
     un traitement plus sombre et plus contrasté en tête de page, pour ne pas paraître grises sur le noir */
  var LUM = {};
  function claire(im, fig) {
    if (!im || !fig) return;
    var src = im.currentSrc || im.src;
    var poser = function (l) { fig.classList.toggle('claire', l > 0.6); if (fig.parentNode.classList.contains('p-tete-plein')) fig.parentNode.classList.toggle('tete-claire', l > 0.6); };
    if (LUM[src] != null) { poser(LUM[src]); return; }
    var mesure = function () {
      try {
        var c = document.createElement('canvas'); c.width = c.height = 24;
        var x = c.getContext('2d'); x.drawImage(im, 0, 0, 24, 24);
        var d = x.getImageData(0, 0, 24, 24).data, t = 0;
        for (var i = 0; i < d.length; i += 4) t += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
        LUM[src] = t / (d.length / 4); poser(LUM[src]);
      } catch (er) { LUM[src] = 0; }
    };
    if (im.complete && im.naturalWidth) mesure(); else im.addEventListener('load', mesure, { once: true });
  }
  $$('.p-tete .pt-img').forEach(function (f) { claire($('img', f), f); });

  /* 10/12 : la FAQ s'ouvre et se ferme en glissant (avant : d'un coup) */
  document.addEventListener('click', function (ev) {
    var sm = ev.target.closest && ev.target.closest('.q > summary');
    if (!sm) return;
    var d = sm.parentNode, rep = $('p', d);
    if (!rep || calme || !rep.animate) return;
    ev.preventDefault();
    if (d.dataset.anime) return;
    d.dataset.anime = '1';
    var fin = function () { delete d.dataset.anime; rep.style.overflow = ''; if (lenis) lenis.resize(); };
    rep.style.overflow = 'hidden';
    if (d.open) {
      d.classList.add('ferme');
      rep.animate([{ height: rep.offsetHeight + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 520, easing: 'cubic-bezier(.65,0,.2,1)' }).onfinish = function () { d.open = false; d.classList.remove('ferme'); fin(); };
    } else {
      d.open = true;
      var h = rep.offsetHeight;
      rep.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.7,.1,1)' }).onfinish = fin;
    }
  });

  ajuster(); calque();
  document.addEventListener('animationend', function (ev) { if (ev.target.classList && ev.target.classList.contains('mot')) calque(); });
  addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { rangeesContact(); ajuster(); calque(); mesurer(); placer(); auDefile(); }, 150); });
  addEventListener('load', function () { ajuster(); calque(); mesurer(); placer(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuster(); calque(); placer(); mesurer(); });
})();
