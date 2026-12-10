/* Chambres d'hôtes et gîtes, DA « La demeure » (Kazura, 05/12/2026). Sobre et classique.
   Le site est le livret d'une maison de famille de grande tenue, composé comme un beau livre :
   un filet d'encre trace le cadre du nom à l'ouverture ; la serpente (le papier de soie) se soulève d'une page à l'autre et sur chaque photo ;
   le nom de la maison, composé en capitales espacées, signe l'en-tête, la page de garde, le menu et la lettre ;
   tout est composé sur un axe, à la française.
   Toute la page est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 donne la version calme. */
(function () {
  'use strict';
  var M = window.MAISON || {};
  var D = document, H = D.documentElement, W = window;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  var SANSBANDE = /[?&]sansbande/.test(Q);
  /* pour regarder une autre palette, un autre couple de polices, un autre frontispice */
  [['palette', 'data-palette'], ['polices', 'data-polices']].forEach(function (r) { var m = Q.match(new RegExp('[?&]' + r[0] + '=(\\w+)')); if (m) H.setAttribute(r[1], m[1]); });
  (function () { var m = Q.match(/[?&]disp=([abc])/); if (m) H.className = H.className.replace(/disp-[abc]/, '') + ' disp-' + m[1]; })();
  var DISP = (H.className.match(/disp-([abc])/) || [0, 'a'])[1];

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function euros(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  function sansAccent(s) { return s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s; }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var JC = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
  var NOMBRES = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  var NOMBRESM = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
  var ORDRE = ['Première', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième', 'Sixième'];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.4h15.6l-5-5 .9-.9 6.5 6.5-6.5 6.5-.9-.9 5-5H3z" fill="currentColor"/></svg>';

  /* ---------- la maison, en mots ---------- */
  var CH = M.cat !== 'gite';
  var LOG = [];
  (function () {
    var vus = {};
    (M.logements || []).forEach(function (n) {
      n = nettoie(n); var k = sansAccent(n).toLowerCase();
      if (n && !vus[k]) { vus[k] = 1; LOG.push(n); }
    });
  })();
  var NCH = LOG.length || M.nbch || 0;
  var GENRE = CH ? 'chambres d’hôtes' : 'gîte';
  var GENREC = CH ? 'Chambres d’hôtes' : 'Gîte';
  var NOM = nettoie(M.nom) || (GENREC + ' à ' + M.ville);
  var GENERIQUE = !!M.generique;
  var TITRE = GENERIQUE ? M.ville : NOM;
  var SURTITRE = GENERIQUE ? GENREC + ' à' : GENREC + ' à ' + M.ville;
  var PRENOM = nettoie(M.prenom);
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var HOTEC = PRENOM || (CH ? 'Vos hôtes' : 'Le propriétaire');
  var REPOND = !PRENOM && CH ? 'vous répondent' : 'vous répond';   /* « vos hôtes vous répondent », « Anne vous répond » */
  var ACCUEILLE = !PRENOM && CH ? 'vous accueillent et vous montrent' : 'vous accueille et vous montre';
  var DANS = nettoie(M.dans);
  var TEL = (M.mobile || M.tel || '').replace(/\D/g, '');
  var TELTXT = TEL.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  var MOBILE = (M.mobile || '').replace(/\D/g, '');
  var MAIL = M.mail || '';
  var EQ = (M.eq || []).map(nettoie).filter(Boolean);
  function a(re) { return EQ.some(function (x) { return re.test(x); }); }
  var AUTOUR = (M.autour || []).filter(function (x) { return x && x[0]; }).slice().sort(function (p, q) { return p[2] - q[2]; });
  var VILLES = (M.villes || []).filter(function (v) { return v && v[0]; });
  var DEP = nettoie(M.dep);

  /* la présentation, recollée là où la donnée l'a coupée au milieu d'une phrase */
  var DESC = (function () {
    var out = [];
    (M.desc || []).forEach(function (p) {
      p = nettoie(p); if (!p) return;
      if (p.length < 60 && /\d+\s?km/i.test(p)) return;
      var der = out[out.length - 1];
      if (der && !/[.!?…»)]$/.test(der) && /^[a-zàâçéèêëîïôûù]/.test(p)) out[out.length - 1] = der + ' ' + p;
      else out.push(p);
    });
    return out;
  })();
  var PHRASES = DESC.join(' ').replace(/([.!?])\s+/g, '$1\u0001').split('\u0001').map(function (s) { return s.trim(); });
  var CITATION = (function () {
    var bon = PHRASES.filter(function (s) { return s.length > 40 && s.length < 140 && !/\d{2}\s?\d{2}|€|km|tarif|prix|réserv|www|@|wifi|tv\b/i.test(s); });
    var aime = bon.filter(function (s) { return /calme|vue|jardin|maison|chant|campagne|charme|lumi|repos|nature|pierre|terrasse|vallée|mer|for[eê]t|matin|soir|caract/i.test(s); });
    return (aime[0] || bon[0] || '');
  })();

  /* le chiffre de la maison : ses initiales */
  var INITIALES = (function () {
    var stop = /^(le|la|les|l|du|de|des|d|et|à|a|au|aux|en|sur|sous|lès|chambres?|hôtes?|hotes?|gîtes?|gites?|chez|the|of|b|bnb)$/i;
    var mots = String(TITRE).split(/[\s\-’'.,&/()]+/).filter(function (w) { return w && !stop.test(w) && /^[A-Za-zÀ-ÿ]/.test(w); });
    if (!mots.length) mots = [M.ville || 'M'];
    var l = mots.slice(0, 2).map(function (w) { return sansAccent(w.charAt(0)).toUpperCase(); });
    return l.join('');
  })();
  /* le nom de la maison, composé en petites capitales espacées entre deux filets : la seule « marque » du site */
  function nomType(cls) { return '<p class="nt ' + (cls || '') + '" aria-hidden="true"><span>' + e(GENERIQUE ? M.ville : NOM) + '</span></p>'; }
  function chiffre() { return ''; }

  var MAINTENANT = new Date();
  var ANNEE = MAINTENANT.getFullYear();

  /* ---------- les photos ---------- */
  var PROPRES = (M.photos || []).map(function (p, i) {
    return { s: p.s, m: p.m || p.s, l: p.l || 1600, h: p.h || 1067, f: p.f || '', petit: !!p.petit, propre: true, leg: '', i: i };
  });
  var PD = M.pd || {};
  var LEG = { facade: 'La maison', chambre: 'Une chambre', interieur: 'L’intérieur', table: CH ? 'Le petit-déjeuner' : 'La table', details: 'Le détail', jardin: 'Le jardin', bain: 'La salle de bains' };
  function px(k, leg) {
    if (!k) return null;
    var d = PD[k] || [1600, 1067], cat = k.replace(/-\d+$/, '');
    return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], f: '', petit: false, propre: false, leg: leg != null ? leg : (LEG[cat] || 'Les environs') };
  }
  var PH = M.ph || {};
  function pxs(liste, leg) { return (liste || []).map(function (k) { return px(k, leg); }).filter(Boolean); }
  var NP = PROPRES.length;
  var ICOUV = NP ? Math.min(M.couv || 0, NP - 1) : 0;
  /* n photos : celles du propriétaire d'abord (sauf celles déjà montrées sur la page), puis, s'il en manque, des photos d'illustration ; jamais deux fois la même */
  function suite(n, exclure, secours) {
    var vus = (exclure || []).filter(Boolean).map(function (p) { return p.s; }), out = [];
    PROPRES.concat(secours || []).forEach(function (p) { if (p && out.length < n && vus.indexOf(p.s) < 0) { out.push(p); vus.push(p.s); } });
    return out;
  }
  var COUV = NP ? PROPRES[ICOUV] : px((PH.couv || [])[0]);
  var ILLUS = NP < 3;
  /* le portique (frontispice b) n'a pas de grande photo : ses deux ailes commencent par la photo de couverture */
  var AILES = DISP === 'b' ? (NP ? [COUV].concat(suite(1, [COUV], pxs(PH.aile))) : pxs(PH.aile)) : suite(2, [COUV], pxs(PH.aile));
  var ALBUM = PROPRES.slice();
  if (ILLUS) ALBUM = ALBUM.concat(pxs([(PH.couv || [])[0]]).concat(pxs(PH.maison)));
  function albumIndex(p) { for (var i = 0; i < ALBUM.length; i++) if (ALBUM[i].s === p.s) return i; return 0; }
  var PAYSAGE = pxs(PH.paysage, 'Les environs');
  var TABLE = px(PH.table);
  var DETAILS = pxs(PH.details);
  var JARDIN = px(PH.jardin);
  var FIN = px(PH.fin);
  function ratio(p) { return p ? p.l / p.h : 1.5; }
  function img(p, tailles, alt) {
    if (!p) return '';
    var st = p.f ? ' style="filter:' + p.f + '"' : '';
    return '<img src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' ' + Math.max(801, Math.round(p.l)) + 'w" sizes="' + (tailles || '100vw') +
      '" alt="' + e(alt || (p.propre ? 'Photo de la maison' : (p.leg || 'Photo'))) + '" loading="lazy" decoding="async"' + st + ' width="' + Math.round(p.l) + '" height="' + Math.round(p.h) + '">';
  }
  /* une photo sous sa serpente, dans son passe-partout ; o.leg : légende ; o.vis : index de la visionneuse */
  function fig(p, o) {
    o = o || {};
    if (!p) return '';
    var leg = o.leg === false ? '' : (o.leg != null ? o.leg : (p.propre ? '' : p.leg));
    var illus = !p.propre && o.leg !== false;
    var cap = leg || illus ? '<figcaption>' + (leg ? '<span>' + e(leg) + '</span>' : '') + (illus ? '<i>photo d’illustration</i>' : '') + '</figcaption>' : '';
    return '<figure class="ph rv ' + (p.propre ? 'pr ' : 'il ') + (o.c || '') + '"' + (o.st ? ' style="' + o.st + '"' : '') + (o.vis != null ? ' data-vis="' + o.vis + '" tabindex="0" role="button" aria-label="Agrandir la photo"' : '') + '>' +
      '<div class="ph-c"><div class="ph-i' + (o.plx ? ' plx' : '') + '">' + img(p, o.tailles, o.alt) + '</div></div>' + cap + '</figure>';
  }

  /* ---------- pages ---------- */
  var NOMCH = CH ? (NCH === 1 ? 'La chambre' : 'Les chambres') : (LOG.length > 1 ? 'Les gîtes' : 'Le gîte');
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', titre: GENERIQUE ? 'La maison' : NOM },
    { id: 'chambres', nom: NOMCH, titre: NOMCH },
    { id: 'environs', nom: 'Les environs', titre: 'Les environs' },
    { id: 'infos', nom: 'Informations', titre: 'Bon à savoir' },
    { id: 'reserver', nom: 'Réserver', titre: 'Écrire à la maison' }
  ];
  function lien(id, txt, cls) { return '<a href="#' + id + '" data-aller="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  /* un titre dont chaque mot arrive à son tour ; les mots ne se coupent jamais */
  function mots(t) {
    var une = false;   /* un seul petit mot en italique par titre, sinon le titre devient bavard */
    return String(t).split(/(\s+)/).map(function (m, i) {
      if (/^\s+$/.test(m)) return ' ';
      var liaison = !une && i > 0 && /^(à|au|aux|de|du|des|d’|en|et|la|le|les|un|une|sur|sous|par|pour|vous)$/i.test(m) && (une = true);   /* 10/12 : les petits mots en italique, comme « to the » */
      return '<span class="m' + (liaison ? ' mi' : '') + (m.length > 13 ? ' long' : '') + '"><span style="--i:' + i + '">' + e(m) + '</span></span>';
    }).join('');
  }
  function rub(t, axe) { return '<p class="rub' + (axe ? ' axe' : '') + '"><span>' + e(t) + '</span></p>'; }
  function filet() { return '<span class="filet rv" aria-hidden="true"></span>'; }

  /* ============ ACCUEIL ============ */
  function frontispice() {
    var sous = (GENERIQUE ? cap(DEP ? DANS : '') : cap(DANS)).replace(/^,\s*/, '');
    var titre = '<p class="f-sur">' + e(SURTITRE) + '</p><h1 class="f-nom ajuste"><span class="aj">' + mots(TITRE) + '</span></h1>' +
      (sous ? '<p class="f-sous">' + e(sous) + '</p>' : '');
    var actions = '<div class="actions">' + lien('reserver', 'Demander vos dates' + FLECHE, 'bt plein') + lien('chambres', CH ? (NCH === 1 ? 'Voir la chambre' : 'Voir les chambres') : 'Voir le gîte', 'bt') + '</div>';
    var chapo = '<p class="f-chapo">' + 'On réserve ici, <b>en direct avec ' + e(HOTE) + '</b>, sans plateforme et sans frais.</p>';   /* 10/12 : ne répète plus le sous-titre */
    if (DISP === 'b') {
      return '<section class="front front-b">' +
        fig(AILES[0], { c: 'aile aile-g', leg: false, tailles: '(max-width: 760px) 50vw, 30vw' }) +
        '<div class="f-centre">' + chiffre('f-chiffre') + titre + filet() + chapo + actions + '</div>' +
        fig(AILES[1], { c: 'aile aile-d', leg: false, tailles: '(max-width: 760px) 50vw, 30vw' }) +
        '</section>';
    }
    if (DISP === 'c') {
      return '<section class="front front-c">' +
        fig(COUV, { c: 'f-ph', leg: false, plx: true, tailles: '100vw', alt: NP ? 'La maison' : 'Une maison de caractère, photo d’illustration' }) +
        '<div class="cartouche">' + chiffre('f-chiffre') + titre + chapo + actions + '</div>' +
        '</section>';
    }
    return '<section class="front front-a">' +
      '<div class="f-tete">' + titre + '</div>' +
      fig(COUV, { c: 'f-ph', leg: false, plx: true, tailles: '100vw', alt: NP ? 'La maison' : 'Une maison de caractère, photo d’illustration' }) +
      '<div class="f-pied">' + chapo + actions + '</div>' +
      '</section>';
  }

  function bref() {
    var l = [];
    l.push([CH ? 'Accueil' : 'Location', CH ? 'chambres d’hôtes, chez l’habitant' : 'gîte, la maison pour vous']);
    if (CH && NCH) l.push(['Chambres', NOMBRES[NCH] ? cap(NOMBRES[NCH]) : String(NCH)]);
    if (!CH && M.capa) l.push(['Capacité', M.capa + ' personnes']);
    if (!CH && NCH) l.push(['Chambres', cap(NOMBRES[NCH] || String(NCH))]);
    if (M.classement) l.push(['Classement', nettoie(M.classement)]);
    if (CH) l.push(['Petit-déjeuner', 'compris dans la nuit']);
    if (CH) l.push(['Linge de maison', 'fourni']);
    if (a(/animau/i)) l.push(['Animaux', 'bienvenus, sur demande']);
    l.push(['Réservation', 'en direct, sans frais de plateforme']);
    l.push(['Adresse', cap(M.ville) + (DEP ? ', ' + DEP : '')]);
    return '<dl class="bref">' + l.map(function (x) { return '<div class="rv"><dt>' + e(x[0]) + '</dt><dd>' + e(x[1]) + '</dd></div>'; }).join('') + '</dl>';
  }

  function pageAccueil() {
    var h = frontispice();
    /* le mot de la maison */
    var titreMot = CITATION && CITATION.length < 110 ? CITATION.replace(/[.!]$/, '.') : (CH ? 'Une maison où l’on est reçu, pas seulement logé.' : 'Une maison pour vous, le temps d’un séjour.');
    var corps;
    var enGarde = CITATION || '';   /* la phrase citée (en titre ou sur la page de garde) n'est pas répétée dans le texte */
    var paras = DESC.map(function (p) { return enGarde ? p.replace(enGarde, '').replace(/^\s+/, '') : p; }).filter(function (p) { return p.length > 2; });
    if (!paras.length) paras = DESC;
    if (DESC.length) {
      var long = paras.join(' ').length > 420;
      corps = '<div class="mot-txt' + (long ? ' deux-col' : '') + '">' + paras.map(function (p, i) { return '<p' + (i === 0 ? ' class="lettrine"' : '') + '>' + e(p) + '</p>'; }).join('') + '</div>';
    } else {
      corps = '<div class="mot-txt">' +
        '<p class="lettrine">' + (CH ? 'Une chambre d’hôtes, c’est une maison habitée. On y est reçu par ceux qui y vivent, le petit-déjeuner est servi le matin, et l’on repart avec les bonnes adresses du pays.' :
          'Un gîte, c’est une maison entière pour soi : on y pose ses valises, on y vit à son rythme, et l’on découvre le pays depuis le pas de la porte.') + '</p>' +
        '<p class="a-ecrire">Ici, la maison racontée avec vos mots : son histoire, ses pièces, son jardin, ce que vos hôtes aiment y retrouver.</p></div>';
    }
    h += '<section class="mot cadre">' +
      '<header class="mot-tete">' + rub('La maison', true) + '<h2 class="rv-mots">' + mots(titreMot) + '</h2>' + filet() + '</header>' +
      '<div class="mot-grille">' + '<aside class="mot-bref"><p class="petite-rub">En bref</p>' + bref() + '</aside>' + corps + '</div>' +
      '</section>';
    /* la maison en images */
    var deja = DISP === 'b' ? AILES.slice() : [COUV];
    var g = suite(NP >= 12 ? 9 : 5, deja, ILLUS ? pxs([(PH.couv || [])[0]]).concat(pxs(PH.maison)) : []);
    var dejaInv = deja.concat(g.length >= 3 ? g : []);
    if (g.length >= 6) {
      h += '<section class="planches cadre">' +
        '<header class="pl-tete">' + rub(NP ? 'La maison en images' : 'La maison, en images') + lien('chambres', 'Toutes les photos' + (NP > g.length + 2 ? ' (' + NP + ')' : '') + FLECHE, 'lien-fl') + '</header>' +
        '<div class="al-grille pl-just">' + g.map(function (p) { var r = Math.max(.62, Math.min(1.7, ratio(p))); return fig(p, { c: 'al', vis: albumIndex(p), st: '--r:' + r.toFixed(3), tailles: '(max-width: 760px) 50vw, 33vw' }); }).join('') + '</div>' +
        '</section>';
    } else if (g.length >= 3) {
      h += '<section class="planches cadre">' +
        '<header class="pl-tete">' + rub(NP ? 'La maison en images' : 'La maison, en images') + lien('chambres', 'Toutes les photos' + FLECHE, 'lien-fl') + '</header>' +
        '<div class="pl-grille pl-' + Math.min(g.length, 5) + '">' + g.map(function (p, i) { return fig(p, { c: 'pl pl-' + i, vis: albumIndex(p), tailles: i === 0 ? '(max-width: 760px) 100vw, 55vw' : '(max-width: 760px) 50vw, 25vw' }); }).join('') + '</div>' +
        '</section>';
    }
    /* la citation, sur la page de garde */
    var cit = CITATION && CITATION !== titreMot ? CITATION : (CH ? 'Une chambre, un petit-déjeuner, et tout le temps qu’il faut.' : 'Une maison à soi, et le pays tout autour.');
    h += '<section class="garde"><div class="cadre">' + nomType('g-nt rv') + '<p class="garde-txt rv-mots">' + mots(cit) + '</p>' +
      (CITATION && CITATION !== titreMot ? '<p class="garde-sig">' + e(NOM) + ', en quelques mots</p>' : '') + '</div></section>';
    /* votre séjour ici */
    h += '<section class="sejour cadre" id="sejour">' +
      '<div class="sj-g">' + rub('Votre séjour ici') + '<h2 class="rv-mots">' + mots('Combien de nuits ?') + '</h2>' +
        '<p class="chapo-g">Choisissez la durée : le programme s’écrit avec ce qu’il y a autour de la maison, du plus près au plus loin.</p>' +
        '<div class="nuits" role="radiogroup" aria-label="Nombre de nuits">' + [1, 2, 3, 4, 5, 6, 7].map(function (n) { return '<button type="button" role="radio" aria-checked="' + (n === 3) + '" data-n="' + n + '"><b>' + n + '</b><small>' + (n === 1 ? 'nuit' : 'nuits') + '</small></button>'; }).join('') + '</div>' +
        '<div class="arrivee"><button type="button" class="ar-av" aria-label="Arriver un jour plus tôt">‹</button><p class="ar-t" aria-live="polite"></p><button type="button" class="ar-ap" aria-label="Arriver un jour plus tard">›</button></div>' +
        '<a href="#reserver" class="bt plein sj-demande">Demander ce séjour' + FLECHE + '</a>' +
      '</div>' +
      '<div class="sj-d"><div class="programme" aria-live="polite"></div></div>' +
      '</section>';
    /* l'invitation */
    h += '<section class="invite cadre">' + fig(suite(1, dejaInv, [JARDIN, FIN])[0], { c: 'inv-ph', plx: true, tailles: '(max-width: 760px) 100vw, 50vw' }) +
      '<div class="inv-txt">' + rub('Réserver en direct', true) + '<h2 class="rv-mots">' + mots(PRENOM ? PRENOM + ' vous attend.' : 'On vous attend.') + '</h2>' + filet() +
      '<p>Vos dates, un mot : ' + e(HOTE) + ' ' + REPOND + ' pour confirmer.</p>' +
      '<div class="actions">' + lien('reserver', 'Écrire à la maison' + FLECHE, 'bt plein') + (TEL ? '<a class="bt" href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + '</div></div>' +
      '</section>';
    return h;
  }

  /* ============ LES CHAMBRES ============ */
  function ouverture(r, t, chapo) {
    return '<header class="ouv cadre">' + rub(r, true) + '<h1 class="rv-mots">' + mots(t) + '</h1>' + filet() + (chapo ? '<p class="chapo">' + chapo + '</p>' : '') + '</header>';
  }
  var PIECES = (function () {
    if (CH) {
      var noms = LOG.length ? LOG : Array.apply(null, { length: Math.min(Math.max(NCH, 2), 6) }).map(function (x, i) { return ORDRE[i] + ' chambre'; });
      var phc = suite(noms.length, NP > 1 ? [COUV] : [], pxs(PH.chambres).concat(pxs(PH.pieces)));
      return noms.map(function (n, i) { return { nom: n, ph: phc[i % phc.length], meta: 'Chambre ' + NOMBRESM[i + 1] + ' sur ' + NOMBRESM[noms.length], demande: LOG.length ? n : 'Chambre ' + (i + 1) }; });
    }
    var phl = suite(LOG.length, NP > 1 ? [COUV] : [], pxs(PH.chambres).concat(pxs(PH.pieces)));
    if (LOG.length > 1) return LOG.map(function (n, i) { return { nom: n, ph: phl[i % phl.length], meta: 'Logement ' + NOMBRESM[i + 1] + ' sur ' + NOMBRESM[LOG.length], demande: n }; });
    var pp = pxs(PH.pieces);
    var php = suite(4, NP > 1 ? [COUV] : [], pp.concat(pxs(PH.chambres)));
    var liste = [{ nom: 'Le séjour', ph: php[0] }, { nom: 'La cuisine', ph: php[1] }, { nom: NCH > 1 ? 'Les chambres' : 'La chambre', ph: php[2] }];
    if (a(/jardin|terrasse/i) || !EQ.length) liste.push({ nom: a(/terrasse/i) && !a(/jardin/i) ? 'La terrasse' : 'Le jardin', ph: php[3] });
    return liste.map(function (x, i) { x.meta = 'Pièce ' + NOMBRESM[i + 1] + ' sur ' + NOMBRESM[liste.length]; x.demande = ''; return x; });
  })();
  function pageChambres() {
    var t, chapo;
    if (CH) {
      t = NCH > 1 && NOMBRES[NCH] ? cap(NOMBRES[NCH]) + ' chambres, un même soin.' : NCH === 1 ? 'Une chambre, et tout le soin de la maison.' : 'Une nuit à la maison.';   /* 10/12 : le titre ne répète plus l’onglet */
      chapo = 'Le petit-déjeuner est compris, le linge de maison fourni. Touchez le nom d’une chambre pour la voir.';
    } else {
      t = M.capa ? 'Une maison pour ' + (NOMBRESM[M.capa] || M.capa) + ' personnes.' : 'Une maison pour vous seuls.';
      chapo = 'Le gîte se loue en entier. Touchez le nom d’une pièce pour la voir.';
    }
    var h = ouverture(NOMCH, t, chapo);
    h += '<section class="index cadre">' +
      '<ol class="ix-liste" role="tablist" aria-label="' + (CH ? 'Les chambres' : 'Les pièces') + '">' + PIECES.map(function (p, i) {
        return '<li><button type="button" role="tab" class="ix-nom" aria-selected="' + (i === 0) + '" data-ix="' + i + '"><span class="ix-n">' + e(p.nom) + '</span><small>' + e(p.meta) + '</small></button></li>';
      }).join('') + '</ol>' +
      '<div class="ix-vue">' +
        '<figure class="ix-ph"><div class="ph-c">' + PIECES.map(function (p, i) { return '<div class="ix-i' + (i === 0 ? ' ici' : '') + '" data-i="' + i + '">' + img(p.ph, '(max-width: 760px) 100vw, 55vw', p.nom) + '</div>'; }).join('') + '<span class="ix-serpente" aria-hidden="true"></span></div>' +
        '<figcaption><span class="ix-leg">' + e(PIECES[0].nom) + '</span>' + (PIECES[0].ph && !PIECES[0].ph.propre ? '<i>photo d’illustration</i>' : '') + '</figcaption></figure>' +
        '<div class="ix-txt"><p class="a-ecrire">' + (CH ? 'Le lit, la salle d’eau, la vue, ce qui la rend unique : à décrire avec vos mots.' : 'Ce que l’on y trouve, ce que l’on y aime : à décrire avec vos mots.') + '</p>' +
        (PIECES[0].demande !== '' || CH ? '<button type="button" class="bt plein ix-dem" data-chambre="' + e(PIECES[0].demande || '') + '">' + (CH ? 'Demander cette chambre' : 'Demander ce logement') + FLECHE + '</button>' : lien('reserver', 'Demander vos dates' + FLECHE, 'bt plein')) + '</div>' +
      '</div></section>';
    /* le confort */
    var conf = EQ.slice();
    if (CH) conf = ['Petit-déjeuner compris', 'Linge de maison fourni'].concat(conf);
    if (!CH && /draps fournis/i.test(DESC.join(' '))) conf.push('Draps fournis');
    h += '<section class="confort cadre">' +
      '<div class="cf-g">' + rub('Le confort') + '<h2 class="rv-mots">' + mots(CH ? 'Ce qui vous attend.' : 'Tout ce qu’il faut.') + '</h2></div>' +
      '<ul class="cf-liste">' + conf.map(function (c, i) { return '<li class="rv" style="--d:' + i + '">' + e(c) + '</li>'; }).join('') +
      (conf.length < 5 ? '<li class="rv a-ecrire" style="--d:' + conf.length + '">Le reste du confort, à préciser : wifi, parking, jardin, salle d’eau privée…</li>' : '') + '</ul>' +
      '</section>';
    /* l'album */
    h += '<section class="album cadre">' + '<header class="al-tete">' + rub('Toutes les photos') + '<p class="petit">' + (NP ? 'Touchez une photo pour l’agrandir.' : 'Photos d’illustration, à remplacer par les vôtres. Touchez une photo pour l’agrandir.') + '</p></header>' +
      '<div class="al-grille">' + ALBUM.map(function (p, i) { var r = Math.max(.62, Math.min(1.7, ratio(p))); return fig(p, { c: 'al', vis: i, leg: false, st: '--r:' + r.toFixed(3), tailles: '(max-width: 760px) 50vw, 33vw' }); }).join('') + '</div></section>';
    return h;
  }

  /* ============ LES ENVIRONS ============ */
  function pageEnvirons() {
    var h = ouverture('Les environs', 'Autour de ' + cap(M.ville) + '.', e(cap(M.ville)) + (DANS ? ', ' + e(DANS) : '') + '. À pied, à vélo ou en voiture.');
    h += '<section class="pays cadre">' + fig(PAYSAGE[0], { c: 'pays-ph', plx: true, leg: 'Les environs', tailles: '100vw' }) + '</section>';
    h += '<section class="distances cadre">' + '<div class="ds-g">' + rub('À voir') + '<h2 class="rv-mots">' + mots('Du plus près au plus loin.') + '</h2>' +
      '<p class="petit">Distances à vol d’oiseau depuis la maison.</p></div>';
    if (AUTOUR.length) {
      h += '<ol class="ds-liste">' + AUTOUR.slice(0, 8).map(function (x, i) {
        return '<li class="rv" style="--d:' + i + '"><span class="ds-nom">' + e(x[0]) + '<small>' + e(x[1] || '') + '</small></span><span class="ds-km"><b>' + e(x[2]) + '</b> km</span></li>';
      }).join('') + '</ol>';
    } else {
      h += '<ol class="ds-liste"><li class="rv a-ecrire"><span class="ds-nom">Vos lieux préférés autour de la maison, à préciser<small>un château, un marché, une balade</small></span><span class="ds-km"><b>…</b> km</span></li></ol>';
    }
    h += '</section>';
    if (PAYSAGE.length > 2) h += '<section class="duo cadre">' + fig(PAYSAGE[1], { c: 'duo-1', leg: 'Le pays', tailles: '(max-width: 760px) 100vw, 50vw' }) + fig(PAYSAGE[2], { c: 'duo-2', leg: 'Les chemins', tailles: '(max-width: 760px) 100vw, 50vw' }) + '</section>';
    h += '<section class="adresses cadre">' + '<div class="ad-g">' + rub('Les adresses de la maison') + '<h2 class="rv-mots">' + mots(PRENOM ? 'Ce que ' + PRENOM + ' conseille.' : 'Ce que l’on vous conseille.') + '</h2></div>' +
      '<dl class="ad-liste">' + [['Le pain du matin', 'la boulangerie du village'], ['Une table pour dîner', 'à deux pas, ou un peu plus loin'], ['Le marché', 'le jour et le lieu'], ['La promenade', 'celle que l’on fait en premier']].map(function (x, i) {
        return '<div class="rv" style="--d:' + i + '"><dt>' + e(x[0]) + '<small>' + e(x[1]) + '</small></dt><dd class="a-ecrire">à vos mots</dd></div>';
      }).join('') + '</dl></section>';
    if (VILLES.length) h += '<section class="villes"><div class="cadre">' + rub('Les villes proches', true) + '<p class="vl-l">' + VILLES.slice(0, 3).map(function (v) { return '<span class="rv">' + e(v[0]) + '<b>' + e(v[1]) + ' km</b></span>'; }).join('') + '</p></div></section>';
    return h;
  }

  /* ============ INFORMATIONS ============ */
  function pageInfos() {
    var h = ouverture('Informations', 'Bon à savoir.', 'Les tarifs, les heures, les réponses aux questions que tout le monde se pose. Pour le reste, ' + e(HOTE) + ' ' + REPOND + '.');
    var tarifs = CH ? [['La nuit pour deux', 'petit-déjeuner compris'], ['Une personne seule', 'la nuit'], ['Personne en plus', 'lit d’appoint, enfant']].concat(/table d.h[oô]te|d[iî]ner/i.test(EQ.join(' ') + ' ' + DESC.join(' ')) ? [['Table d’hôtes', 'le dîner, sur réservation']] : []) :
      [['La nuit', 'hors saison'], ['La semaine', 'en été'], ['Le week-end', 'deux nuits'], ['Le ménage', 'en fin de séjour']];
    h += '<section class="tarifs cadre">' +
      '<div class="carte rv">' + chiffre('ct-chiffre') + '<p class="ct-titre">Les tarifs</p>' +
        (M.prix ? '<p class="ct-des">dès <b>' + euros(M.prix) + '</b> la nuit</p>' : '<p class="ct-des a-ecrire">Vos tarifs ici</p>') +
        '<dl>' + tarifs.map(function (t) { var v = M.prix && /nuit pour deux|^La nuit$/.test(t[0]); return '<div><dt>' + e(t[0]) + '<small>' + e(t[1]) + '</small></dt><dd' + (v ? '' : ' class="a-ecrire"') + '>' + (v ? euros(M.prix) : 'votre prix') + '</dd></div>'; }).join('') +
        '<div><dt>Taxe de séjour<small>par personne et par nuit</small></dt><dd>selon la commune</dd></div></dl>' +
        '<p class="petit">Le prix de ' + e(HOTE) + ', en direct : aucun frais de réservation ajouté.</p></div>' +
      fig(NP > 1 ? PROPRES[NP - 1 === ICOUV ? NP - 2 : NP - 1] : TABLE, { c: 'ct-ph', plx: true, tailles: '(max-width: 760px) 100vw, 45vw' }) +
      '</section>';
    h += '<section class="heures cadre">' +
      '<div class="rv"><p class="petite-rub">Arrivée</p><p class="hr-grand">l’après-midi</p></div>' +
      '<div class="rv"><p class="petite-rub">Départ</p><p class="hr-grand">dans la matinée</p></div>' +
      '<div class="rv"><p class="petite-rub">Compris</p><p class="hr-moyen">' + (CH ? 'le petit-déjeuner, le linge de maison' : '<span class="a-ecrire">draps, serviettes, ménage : à préciser</span>') + '</p></div></section>';
    var faq = [
      ['Comment réserver ?', 'Choisissez vos dates sur la page Réserver : votre demande part par SMS ou par mail, depuis votre téléphone. ' + HOTEC + ' ' + REPOND + ' pour confirmer.'],
      ['Faut-il payer en ligne ?', 'Non. Rien n’est payé sur ce site : le règlement se convient directement avec ' + HOTE + '.'],
      ['Les animaux sont-ils acceptés ?', a(/animau/i) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre message, ' + HOTE + (!PRENOM && CH ? ' vous diront.' : ' vous dira.')],
      [CH ? 'Le petit-déjeuner est-il compris ?' : 'Le linge est-il fourni ?', CH ? 'Oui, comme dans toute chambre d’hôtes : il est compris dans le prix de la nuit et servi à la maison.' : 'Dites-le dans votre demande : ' + HOTE + ' vous précisera ce qui est fourni.'],
      ['Peut-on arriver tard ?', 'Prévenez simplement de votre heure d’arrivée dans votre message.'],
      ['Et si je dois annuler ?', 'Les conditions sont celles de ' + HOTE + ' : demandez-les en réservant.']
    ];
    h += '<section class="faq cadre"><div class="fq-g">' + rub('Les questions') + '<h2 class="rv-mots">' + mots('Ce que l’on nous demande.') + '</h2></div><div class="fq-l">' + faq.map(function (q, i) {
      return '<details class="rv"' + (i === 0 ? ' open' : '') + '><summary><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></summary><div class="fq-r"><p>' + e(q[1]) + '</p></div></details>';
    }).join('') + '</div></section>';
    var adr = nettoie(M.adr);
    var dest = M.lat && M.lon ? M.lat + ',' + M.lon : encodeURIComponent((adr ? adr + ', ' : '') + M.cp + ' ' + M.ville);
    h += '<section class="venir"><div class="cadre">' + rub('Venir', true) + '<h2 class="vn-adr rv-mots">' + mots(adr || cap(M.ville)) + '</h2>' +
      '<p class="vn-ville">' + e((M.cp || '') + ' ' + M.ville) + (DEP ? ', ' + e(DEP) : '') + '</p>' + filet() +
      (M.lat ? '<p class="petit">Coordonnées GPS : ' + Number(M.lat).toFixed(5) + ', ' + Number(M.lon).toFixed(5) + '</p>' : '') +
      (VILLES.length ? '<p class="vn-route">' + VILLES.slice(0, 3).map(function (v) { return e(v[0]) + ' à ' + e(v[1]) + ' km'; }).join('<span aria-hidden="true"> · </span>') + '</p>' : '') +
      '<div class="actions">' + '<a class="bt plein" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + dest + '" target="_blank" rel="noopener">Itinéraire' + FLECHE + '</a>' +
      '<a class="bt" href="https://waze.com/ul?' + (M.lat ? 'll=' + M.lat + ',' + M.lon : 'q=' + dest) + '&amp;navigate=yes" target="_blank" rel="noopener">Waze</a></div></div></section>';
    return h;
  }

  /* ============ RÉSERVER : la lettre ============ */
  var CHOIX_CH = CH ? (LOG.length ? LOG : (NCH > 1 ? Array.apply(null, { length: Math.min(NCH, 6) }).map(function (x, i) { return 'Chambre ' + (i + 1); }) : [])) : (LOG.length > 1 ? LOG : []);
  function pageReserver() {
    var h = ouverture('Réserver', 'Écrire à la maison.', 'Choisissez vos dates, envoyez votre demande. ' + HOTEC + ' ' + REPOND + ' pour confirmer.');
    h += '<section class="resa cadre">' +
      '<form class="resa-form" novalidate onsubmit="return false">' +
        '<fieldset class="bloc"><legend>Vos dates</legend><p class="aide" aria-live="polite">Touchez le jour d’arrivée, puis le jour de départ.</p><div class="cal" role="group" aria-label="Calendrier"></div></fieldset>' +
        '<fieldset class="bloc"><legend>Les voyageurs</legend><div class="compteurs">' +
          '<div class="cpt" data-cpt="adultes"><span>Adultes</span><button type="button" data-d="-1" aria-label="Un adulte de moins">−</button><output>2</output><button type="button" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
          '<div class="cpt" data-cpt="enfants"><span>Enfants</span><button type="button" data-d="-1" aria-label="Un enfant de moins">−</button><output>0</output><button type="button" data-d="1" aria-label="Un enfant de plus">+</button></div></div>' +
          (CHOIX_CH.length ? '<div class="choix-ch" role="radiogroup" aria-label="' + (CH ? 'Chambre' : 'Logement') + '"><button type="button" role="radio" aria-checked="true" data-ch="">' + (CH ? 'Peu importe la chambre' : 'Peu importe') + '</button>' + CHOIX_CH.map(function (n) { return '<button type="button" role="radio" aria-checked="false" data-ch="' + e(n) + '">' + e(n) + '</button>'; }).join('') + '</div>' : '') +
        '</fieldset>' +
        '<fieldset class="bloc"><legend>Votre mot</legend>' +
          '<label class="champ"><span>Votre prénom</span><input type="text" name="qui" autocomplete="given-name" placeholder="Camille"></label>' +
          '<label class="champ"><span>Un mot pour ' + e(PRENOM || (CH ? 'vos hôtes' : 'le propriétaire')) + '</span><textarea name="mot" rows="3" placeholder="Nous arriverons vers 18 h, avec un chien…"></textarea></label>' +
        '</fieldset>' +
      '</form>' +
      '<div class="lettre-col"><article class="lettre" aria-live="polite">' +
        '<header class="lt-tete">' + chiffre('lt-chiffre') + '<p class="lt-nom">' + e(NOM) + '</p><p class="lt-lieu">' + e(GENRE + ' à ' + M.ville) + '</p></header>' +
        '<p class="lt-date">Le ' + MAINTENANT.getDate() + ' ' + MOIS[MAINTENANT.getMonth()] + ' ' + ANNEE + '</p>' +
        '<p class="lt-a">' + e(PRENOM ? 'Bonjour ' + PRENOM + ',' : 'Bonjour,') + '</p>' +
        '<div class="lt-corps"></div>' +
        '<p class="lt-sig"></p>' +
              '</article>' +
      '<div class="envoi">' + (MOBILE ? '<a class="bt plein env-sms" href="#">Envoyer par SMS' + FLECHE + '</a>' : '') + (MAIL ? '<a class="bt env-mail" href="#">Envoyer par mail</a>' : '') +
        (TEL ? '<a class="bt env-tel" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') + '</div>' +
      '<p class="petit envoi-n">La lettre s’ouvre dans votre téléphone, vous l’envoyez vous-même. ' + e(HOTEC) + ' ' + REPOND + ' pour confirmer.</p></div>' +
      '</section>';
    return h;
  }

  /* ============ le pied, commun à toutes les pages ============ */
  function pied() {
    var noms = (M.credits || []).filter(Boolean);
    return '<footer class="pied">' +
      '<div class="cadre pd-haut">' + chiffre('pd-chiffre') +
        '<p class="pd-nom">' + e(NOM) + '</p><p class="pd-ou">' + e(GENREC + ' à ' + M.ville) + (DANS ? ', ' + e(DANS) : '') + '</p>' +
        '<p class="pd-contact">' + (TEL ? '<a href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') + '</p>' +
        '<nav class="pd-nav" aria-label="Pages">' + PAGES.map(function (p) { return lien(p.id, e(p.nom)); }).join('') + '</nav>' +
      '</div>' +
      '<div class="cadre pd-pages"><p class="pd-t">Votre site peut avoir autant de pages que vous voulez.</p>' +
        '<p class="pd-l"><span>une page par chambre</span><span>la table d’hôtes</span><span>l’histoire de la maison</span><span>le livre d’or</span><span>les bons cadeaux</span><span>les séjours à thème</span><span>en anglais et en allemand</span><span>la maison au fil des saisons</span></p></div>' +
      '<div class="cadre pd-bas">' +
        '<p class="credits">' + (ILLUS || PAYSAGE.length ? 'Photos d’illustration' + (noms.length ? ' : ' + e(noms.join(', ')) + ' (Pexels)' : '') + ', à remplacer par les vôtres.' : '') +
        (NP && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + '</p>' +
        '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '</div>' +
      '<p class="pd-msg">Cette maquette vous plaît ? Répondez simplement au message.</p>' +
    '</footer>';
  }

  /* ============ la bande et le volet du propriétaire (hors du faux site) ============ */
  var PLATS = [
    { k: 'airbnb', n: 'Airbnb', t: 15.5, d: 'environ 15,5 %, frais uniques côté hôte depuis le 13 octobre 2026', re: /(^|\.)airbnb\./ },
    { k: 'booking', n: 'Booking.com', t: 15, d: 'environ 15 % selon votre contrat', re: /(^|\.)booking\.com$/ },
    { k: 'abritel', n: 'Abritel', t: 12, d: 'environ 12 % depuis le 29 octobre 2026', re: /abritel|vrbo|homeaway/ },
    { k: 'gdf', n: 'Gîtes de France', t: 15, d: 'environ 10 à 20 % selon le département, sur les réservations du réseau', re: /gites-de-france/ },
    { k: 'clev', n: 'Clévacances', t: 8, d: '4 ou 8 % selon la formule, sur les réservations en ligne', re: /clevacances/ },
    { k: 'holidu', n: 'Chambres-hotes.fr, Gites.fr', t: 20, d: 'environ 20 à 23 % au total selon l’offre (Holidu)', re: /^(www\.)?(chambres-hotes\.fr|gites\.fr|cybevasion\.fr)$/ }
  ];
  var VUES = PLATS.filter(function (p) { return (M.plateformes || []).some(function (d) { return p.re.test(String(d).toLowerCase()); }); }).map(function (p) { return p.k; });
  function bande() {
    return '<div class="bande" role="region" aria-label="Aperçu pour le propriétaire">' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '<span>Kazura</span></a>' +
      '<p class="bande-txt">Aperçu préparé pour <b>' + e(NOM) + '</b>. <span class="lg">Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
      '<button type="button" class="bande-bt" aria-expanded="false" aria-controls="volet-proprio"><span class="lg">Ce que votre site vous rapporte</span><span class="ct">Le calcul</span>' + FLECHE + '</button>' +
    '</div>';
  }
  function voletProprio() {
    var prix = M.prix || (CH ? 85 : 110);
    return '<div id="volet-proprio" class="vp" role="dialog" aria-modal="true" aria-label="Ce que votre site vous rapporte" hidden><div class="vp-int">' +
        '<button type="button" class="vp-fermer" aria-label="Fermer le calcul">Revenir au site <span aria-hidden="true">×</span></button>' +
        '<div class="vp-g">' + chiffre('vp-chiffre') +
          '<p class="vp-bj">' + e(PRENOM ? 'Pour ' + PRENOM : 'Le calcul') + '</p>' +
          '<h2>Sur votre site, une réservation ne paie <em>aucune commission</em>.</h2>' +
          '<p>Les plateformes vous font connaître, et c’est utile. Mais sur chaque nuit réservée chez elles, elles gardent une part. Votre site, lui, ne prend rien : il accueille ceux qui vous cherchent par votre nom, ceux qui reviennent, ceux à qui l’on vous a recommandé.</p>' +
          '<p class="vp-q">Faites le calcul avec vos chiffres.</p>' +
        '</div>' +
        '<div class="vp-d">' +
          '<fieldset class="vp-plats"><legend>Vos plateformes</legend><div class="vp-chips">' + PLATS.map(function (p) {
            var on = VUES.length ? VUES.indexOf(p.k) >= 0 : p.k === 'airbnb';
            return '<button type="button" class="chip" aria-pressed="' + on + '" data-k="' + p.k + '" title="' + e(p.d) + '"><b>' + e(p.n) + '</b><small>' + String(p.t).replace('.', ',') + ' %</small></button>';
          }).join('') + '</div>' + (VUES.length ? '<p class="petit">Cochées d’après une recherche rapide sur votre nom : à corriger si besoin.</p>' : '') + '</fieldset>' +
          '<label class="curseur"><span>Prix moyen d’une nuit</span><output class="o-prix">' + euros(prix) + '</output><input type="range" class="r-prix" min="40" max="400" step="5" value="' + prix + '"></label>' +
          '<label class="curseur"><span>Nuits réservées par an</span><output class="o-nuits">90 nuits</output><input type="range" class="r-nuits" min="10" max="320" step="5" value="90"></label>' +
          '<div class="vp-res">' +
            '<div class="vp-chiffres"><p><span class="gros c-com">0 €</span><span>gardés chaque année par les plateformes</span></p>' +
            '<p><span class="gros c-nuit">0 €</span><span>de plus pour vous, sur chaque nuit réservée sur votre site</span></p></div>' +
            '<ul class="vp-detail"></ul>' +
            '<label class="curseur cur-direct"><span>Si une part de ces nuits arrivait par votre site</span><output class="o-dir">20 %</output><input type="range" class="r-dir" min="0" max="60" step="5" value="20"></label>' +
            '<p class="vp-gain"><span class="gros c-gain">0 €</span> de commissions en moins par an.</p>' +
          '</div>' +
          '<p class="vp-src">Exemple de calcul, pas un conseil. Taux indicatifs relevés le 1er décembre 2026, hors TVA, sur les réservations faites par chaque plateforme ; le vôtre figure dans votre contrat. Airbnb : frais uniques d’environ 15,5 % côté hôte depuis le 13 octobre 2026. Abritel : commission d’environ 12 % depuis le 29 octobre 2026. Booking.com : environ 15 % selon le contrat. Gîtes de France : selon le département. Clévacances : 4 ou 8 % selon la formule. Chambres-hotes.fr et Gites.fr (Holidu) : environ 20 à 23 % selon l’offre.</p>' +
        '</div>' +
      '</div></div>';
  }

  /* ============ construction ============ */
  var cote = function (liste) { return liste.map(function (id) { var p = PAGES.filter(function (x) { return x.id === id; })[0]; return lien(p.id, e(p.nom), id === 'reserver' ? 'tete-resa' : ''); }).join(''); };
  var tete = '<header class="tete">' +
    '<button type="button" class="bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button>' +
    '<nav class="menu menu-g" aria-label="Menu principal, première partie">' + cote(['chambres', 'environs']) + '</nav>' +
    '<a class="marque" href="#accueil" data-aller="accueil" aria-label="' + e(NOM) + ', accueil">' + chiffre('m-chiffre') + '<span class="m-t"><b>' + e(GENERIQUE ? M.ville : NOM) + '</b><small>' + e(GENRE + (GENERIQUE ? '' : ' à ' + M.ville)) + '</small></span></a>' +
    '<nav class="menu menu-d" aria-label="Menu principal, seconde partie">' + cote(['infos', 'reserver']) + '</nav>' +
    '<a class="tel-resa" href="#reserver" data-aller="reserver">Réserver</a>' +
  '</header>';
  var menuTel = '<div id="menu-tel" class="menu-tel" hidden><nav aria-label="Menu">' + nomType('mt-nt') +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') +
    (TEL ? '<a class="mt-tel" href="tel:' + TEL + '" style="--i:5">' + e(TELTXT) + '</a>' : '') + '</nav></div>';
  /* la serpente : le papier de soie des changements de page */
  var serpente = '<div class="serpente" aria-hidden="true"><svg class="sp-cadre" viewBox="0 0 100 100" preserveAspectRatio="none">' +
      '<path class="sp-o" d="M50 .5H.5v99H50M50 .5h49.5v99H50" pathLength="1"/></svg>' +
      '<svg class="sp-cadre sp-in" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="sp-i" d="M50 .5H.5v99H50M50 .5h49.5v99H50" pathLength="1"/></svg>' +
      '<div class="sp-mots">' + chiffre('sp-chiffre', '') + '<p class="sp-1"></p><p class="sp-2"></p><span class="sp-filet"></span><p class="sp-3"></p></div></div>';
  var vis = '<div class="vis" role="dialog" aria-modal="true" aria-label="Photos" hidden><figure class="vis-ph"><img alt=""><figcaption class="vis-n"></figcaption></figure>' +
    '<button type="button" class="vis-f" aria-label="Fermer">Fermer <span aria-hidden="true">×</span></button><button type="button" class="vis-p" aria-label="Photo précédente">‹</button><button type="button" class="vis-s" aria-label="Photo suivante">›</button></div>';

  D.body.innerHTML = (SANSBANDE ? '' : bande() + voletProprio()) + tete + menuTel +
    '<main id="site">' +
      '<section class="page" id="p-accueil" data-page="accueil">' + pageAccueil() + '</section>' +
      '<section class="page" id="p-chambres" data-page="chambres" hidden>' + pageChambres() + '</section>' +
      '<section class="page" id="p-environs" data-page="environs" hidden>' + pageEnvirons() + '</section>' +
      '<section class="page" id="p-infos" data-page="infos" hidden>' + pageInfos() + '</section>' +
      '<section class="page" id="p-reserver" data-page="reserver" hidden>' + pageReserver() + '</section>' +
    '</main>' + pied() + serpente + vis + ouvertureHtml();
  /* l'ouverture (07/12) : sur le papier, un filet d'encre double trace le cadre du nom, à la manière d'un cartouche de page de
     titre, pendant que le nom se compose dedans ; puis le cadre s'élargit jusqu'aux marges de l'écran comme un passe-partout,
     le papier s'efface et le frontispice de la maison se compose dessous. */
  function ouvertureHtml() {
    var cadre = '<svg class="ov-c" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="ov-o" d="M50 .5H.5v99H50M50 .5h49.5v99H50" pathLength="1"/></svg>' +
      '<svg class="ov-c ov-in" viewBox="0 0 100 100" preserveAspectRatio="none"><path class="ov-i" d="M50 .5H.5v99H50M50 .5h49.5v99H50" pathLength="1"/></svg>';
    var i = 0;
    var nom = String(TITRE).split(' ').map(function (m) { return '<span class="ov-m" style="--i:' + (i++) + '">' + e(m) + '</span>'; }).join(' ');
    return '<div class="ov" aria-hidden="true"><div class="ov-papier"></div><div class="ov-cadre">' + cadre + '</div>' +
      '<div class="ov-mots"><p class="ov-nom">' + nom + '</p><p class="ov-sous">' + e(cap(GENRE) + ' à ' + M.ville) + '</p></div></div>';
  }
  if (SANSBANDE) H.classList.add('sansbande');
  D.title = M.titre || (NOM + ', ' + GENRE + ' à ' + M.ville);

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (W.Lenis && !CALME) lenis = new W.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  var SY = W.scrollY || 0;
  if (lenis) lenis.on('scroll', function (l) { SY = l.scroll; });
  else W.addEventListener('scroll', function () { SY = W.scrollY; }, { passive: true });

  /* ---------- apparitions ---------- */
  var vigie = 'IntersectionObserver' in W && !CALME && !FIXE ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); vigie.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 }) : null;
  function guetter(racine) {
    if (vigie && H.classList.contains('ouverture') && !H.classList.contains('entree')) { setTimeout(function () { guetter(racine); }, 2300); return; }
    $$('.rv, .rv-mots, .ouv, .f-nom, .cartouche, .f-centre, .f-tete, .f-pied', racine).forEach(function (el) { if (vigie) vigie.observe(el); else el.classList.add('vu'); });
  }

  /* ---------- titres ajustés à la largeur, sans jamais couper un mot (mesurés une fois, pas au défilement) ---------- */
  function ajuster() {
    $$('.page:not([hidden]) .ajuste').forEach(function (el) {
      var aj = el.querySelector('.aj'); if (!aj) return;
      var dispo = el.clientWidth; if (!dispo) return;
      var cs = getComputedStyle(el);
      var max = parseFloat(cs.getPropertyValue('--t-max')) || 120, min = parseFloat(cs.getPropertyValue('--t-min')) || 30;
      var fvh = parseFloat(cs.getPropertyValue('--t-vh')) || 0.2;
      max = Math.min(max, W.innerHeight * fvh);
      el.style.fontSize = '100px'; el.style.whiteSpace = 'nowrap';
      var w1 = aj.offsetWidth, large = 0;
      $$('.m', aj).forEach(function (m) { large = Math.max(large, m.offsetWidth); });
      el.style.whiteSpace = '';
      var une = 100 * dispo / w1 * 0.97;
      var t;
      if (une >= Math.min(max, min * 1.7)) t = Math.min(max, une);                    /* sur une ligne */
      else t = Math.min(max, 100 * dispo / large * 0.96, Math.max(min, une * 1.85));  /* sur deux lignes, le mot le plus long tient */
      el.style.fontSize = t.toFixed(1) + 'px';
    });
  }

  /* ---------- la serpente ---------- */
  var SP = $('.serpente'), S1 = $('.sp-1'), S2 = $('.sp-2'), S3 = $('.sp-3');
  function poserSerpente(t1, t2, t3, fin) {
    S1.textContent = t1 || ''; S2.textContent = t2 || ''; S3.textContent = t3 || '';
    SP.classList.remove('leve', 'trace'); SP.classList.add('actif', 'haut');
    void SP.offsetWidth;
    SP.classList.remove('haut'); SP.classList.add('pose');
    setTimeout(fin, CALME ? 10 : 640);
  }
  function leverSerpente(apres) {
    SP.classList.add('leve');
    setTimeout(function () { SP.classList.remove('actif', 'pose', 'leve', 'trace', 'mots'); if (apres) apres(); }, CALME ? 10 : 1150);
  }

  /* ---------- pages ---------- */
  var courante = 'accueil', enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (x) { var ici = x.getAttribute('data-aller') === id; x.classList.toggle('ici', ici); if (x.closest('.menu')) x.setAttribute('aria-current', ici ? 'page' : 'false'); });
    courante = id; H.setAttribute('data-page', id);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else W.scrollTo(0, 0);
    SY = 0;
    guetter($('#p-' + id));
    requestAnimationFrame(function () { ajuster(); mesurer(); });
  }
  function aller(id, sans) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (id === courante && !sans) { if (lenis) lenis.scrollTo(0); else W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (sans || CALME) { montrer(id); return; }
    if (enCours) return; enCours = true;
    /* 10/12 : un passage sur place, sans va-et-vient. La page s'efface dans le papier, on revient en haut sous le voile,
       la nouvelle page se pose en fondu. Rien ne descend ni ne remonte, aucun mot répété. */
    SP.classList.remove('voile-part', 'voile'); SP.classList.add('actif', 'voile-pre');
    void SP.offsetWidth;
    SP.classList.add('voile');
    setTimeout(function () {
      montrer(id);
      H.classList.add('pg-arrive');
      requestAnimationFrame(function () {
        SP.classList.add('voile-part');
        setTimeout(function () { H.classList.remove('pg-arrive'); }, 60);
        setTimeout(function () { SP.classList.remove('actif', 'voile-pre', 'voile', 'voile-part'); enCours = false; }, 720);
      });
    }, 420);
  }
  D.addEventListener('click', function (ev) {
    var x = ev.target.closest('[data-aller]');
    if (x) {
      ev.preventDefault();
      var id = x.getAttribute('data-aller');
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      aller(id);
    }
  });
  W.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* ---------- menu du téléphone : la serpente descend, les pages imprimées dessus ---------- */
  var MT = $('#menu-tel'), BM = $('.bt-menu');
  function fermerMenu() {
    if (MT.hidden) return;
    MT.classList.remove('ouvert'); BM.setAttribute('aria-expanded', 'false'); BM.textContent = 'Menu';
    setTimeout(function () { MT.hidden = true; }, CALME ? 0 : 780);
    if (lenis) lenis.start();
  }
  BM.addEventListener('click', function () {
    if (!MT.hidden) { fermerMenu(); return; }
    MT.hidden = false; void MT.offsetWidth; MT.classList.add('ouvert'); BM.setAttribute('aria-expanded', 'true'); BM.textContent = 'Fermer';
    if (lenis) lenis.stop();
  });

  /* ---------- en-tête : un filet apparaît dès qu'on descend ---------- */
  var TETE = $('.tete');
  if ('IntersectionObserver' in W) {
    var sentinelle = D.createElement('div'); sentinelle.className = 'sentinelle'; $('#site').insertBefore(sentinelle, $('#site').firstChild);
    new IntersectionObserver(function (en) { TETE.classList.toggle('pose', !en[0].isIntersecting); }).observe(sentinelle);
  }

  /* ---------- parallaxe très légère des grandes photos (mesurée une fois) ---------- */
  var vh = W.innerHeight, plx = [];
  function mesurer() {
    vh = W.innerHeight; derSY = -1;
    var y0 = lenis ? lenis.scroll : W.scrollY;
    plx = $$('.page:not([hidden]) .plx').map(function (el) { var r = el.parentNode.getBoundingClientRect(); return { el: el, haut: r.top + y0, h: r.height }; });
  }
  var derSY = -1;
  function boucle() {
    if (SY === derSY) return;
    derSY = SY;
    if (CALME || FIXE) return;
    for (var i = 0; i < plx.length; i++) {
      var o = plx[i], c = (o.haut + o.h / 2) - (SY + vh / 2);
      if (Math.abs(c) < vh * 1.4) { var dy = Math.max(-o.h * 0.04, Math.min(o.h * 0.04, c * -0.045)); o.el.style.transform = 'translate3d(0,' + dy.toFixed(1) + 'px,0)'; }
    }
  }
  function raf(t) { if (lenis) lenis.raf(t); boucle(); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  var tRes;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajuster(); mesurer(); dessinerCal(); }, 150); });

  /* ---------- l'index des chambres : le nom touché, la gravure change sous sa serpente ---------- */
  var IXS = $('.ix-serpente'), IXL = $('.ix-leg'), IXD = $('.ix-dem'), ixCour = 0, ixT = null;
  function ixMontrer(i, sansAnim) {
    if (i === ixCour && !sansAnim) return;
    ixCour = i;
    $$('.ix-nom').forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-ix') === i)); });
    var p = PIECES[i];
    var bascule = function () {
      $$('.ix-i').forEach(function (x) { x.classList.toggle('ici', +x.getAttribute('data-i') === i); });
      IXL.textContent = p.nom;
      var fc = IXL.parentNode, it = fc.querySelector('i');
      if (p.ph && !p.ph.propre) { if (!it) fc.insertAdjacentHTML('beforeend', '<i>photo d’illustration</i>'); } else if (it) it.remove();
      if (IXD && CH) IXD.setAttribute('data-chambre', p.demande || '');
    };
    if (CALME || sansAnim) { bascule(); return; }
    bascule();   /* 10/12 : fondu enchaîné entre les deux photos (CSS), plus de serpente qui glisse */
  }
  $$('.ix-nom').forEach(function (b) {
    b.addEventListener('click', function () { ixMontrer(+b.getAttribute('data-ix')); });
    b.addEventListener('mouseenter', function () { if (W.matchMedia('(hover: hover)').matches) ixMontrer(+b.getAttribute('data-ix')); });
    b.addEventListener('keydown', function (ev) {
      var n = $$('.ix-nom').length, k = +b.getAttribute('data-ix');
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight') { ev.preventDefault(); $$('.ix-nom')[(k + 1) % n].focus(); ixMontrer((k + 1) % n); }
      if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft') { ev.preventDefault(); $$('.ix-nom')[(k - 1 + n) % n].focus(); ixMontrer((k - 1 + n) % n); }
    });
  });

  /* ---------- 10/12 : la FAQ s'ouvre et se referme en douceur (la hauteur glisse, la réponse se pose) ---------- */
  $$('.fq-l details').forEach(function (d) {
    var sm = d.querySelector('summary'), r = d.querySelector('.fq-r'), anim = null;
    sm.addEventListener('click', function (ev) {
      if (CALME || !r.animate) return;
      ev.preventDefault();
      if (anim) anim.cancel();
      var ouvrir = !d.open || d.classList.contains('ferme');
      d.classList.toggle('ferme', false);
      if (ouvrir) {
        d.open = true;
        var h = r.scrollHeight;
        anim = r.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.33, 0, .15, 1)' });
        anim.onfinish = function () { anim = null; };
      } else {
        var h2 = r.offsetHeight;
        d.classList.toggle('ferme', true);
        anim = r.animate([{ height: h2 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 440, easing: 'cubic-bezier(.4, 0, .2, 1)' });
        anim.onfinish = function () { d.open = false; d.classList.toggle('ferme', false); anim = null; };
      }
    });
  });

  /* ---------- visionneuse ---------- */
  var VIS = $('.vis'), VI = $('.vis-ph img'), VN = $('.vis-n'), vi = 0;
  function visMontrer(i) {
    vi = (i + ALBUM.length) % ALBUM.length; var p = ALBUM[vi];
    VI.src = p.s; VI.alt = p.propre ? 'Photo de la maison' : p.leg; VI.style.filter = p.f || '';
    VN.textContent = (vi + 1) + ' sur ' + ALBUM.length + (p.propre ? '' : ', ' + p.leg.toLowerCase() + ', photo d’illustration');
  }
  function visOuvrir(i) { if (!ALBUM.length) return; visMontrer(i); VIS.hidden = false; void VIS.offsetWidth; VIS.classList.add('ouvert'); if (lenis) lenis.stop(); $('.vis-f').focus(); }
  function visFermer() { VIS.classList.remove('ouvert'); setTimeout(function () { VIS.hidden = true; }, 350); if (lenis) lenis.start(); }
  D.addEventListener('click', function (ev) { var f = ev.target.closest('[data-vis]'); if (f) visOuvrir(+f.getAttribute('data-vis')); });
  D.addEventListener('keydown', function (ev) {
    var f = ev.target.closest && ev.target.closest('[data-vis]');
    if (f && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); visOuvrir(+f.getAttribute('data-vis')); }
    if (!VIS.hidden) { if (ev.key === 'Escape') visFermer(); if (ev.key === 'ArrowRight') visMontrer(vi + 1); if (ev.key === 'ArrowLeft') visMontrer(vi - 1); }
    else if (ev.key === 'Escape') { fermerMenu(); fermerVP(); }
  });
  $('.vis-f').addEventListener('click', visFermer);
  $('.vis-p').addEventListener('click', function () { visMontrer(vi - 1); });
  $('.vis-s').addEventListener('click', function () { visMontrer(vi + 1); });
  VIS.addEventListener('click', function (ev) { if (ev.target === VIS) visFermer(); });
  var tx = null;
  VIS.addEventListener('touchstart', function (ev) { tx = ev.touches[0].clientX; }, { passive: true });
  VIS.addEventListener('touchend', function (ev) { if (tx == null) return; var d = ev.changedTouches[0].clientX - tx; if (Math.abs(d) > 40) visMontrer(vi + (d < 0 ? 1 : -1)); tx = null; });

  /* ---------- la demande : la lettre ---------- */
  var R = { arr: null, dep: null, ad: 2, en: 0, ch: '', qui: '', mot: '', mois: 0 };
  var AUJ = new Date(); AUJ.setHours(0, 0, 0, 0);
  var CAL = $('.cal');
  function jourTxt(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]; }
  function nuits() { return R.arr && R.dep ? Math.round((R.dep - R.arr) / 864e5) : 0; }
  function moisHtml(dec) {
    var d0 = new Date(AUJ.getFullYear(), AUJ.getMonth() + dec, 1), n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
    var vide = (d0.getDay() + 6) % 7, h = '<div class="mois"><p class="mois-t">' + cap(MOIS[d0.getMonth()]) + ' ' + d0.getFullYear() + '</p><div class="jc">' + JC.map(function (j) { return '<span>' + j + '</span>'; }).join('') + '</div><div class="jours">';
    for (var v = 0; v < vide; v++) h += '<span></span>';
    for (var j = 1; j <= n; j++) {
      var d = new Date(d0.getFullYear(), d0.getMonth(), j), t = d.getTime(), passe = t < AUJ.getTime();
      var cl = (R.arr && t === R.arr.getTime() ? ' arr' : '') + (R.dep && t === R.dep.getTime() ? ' dep' : '') + (R.arr && R.dep && t > R.arr.getTime() && t < R.dep.getTime() ? ' entre' : '');
      h += '<button type="button" class="j' + cl + '" data-t="' + t + '"' + (passe ? ' disabled' : '') + ' aria-label="' + jourTxt(d) + '"' + (cl ? ' aria-pressed="true"' : '') + '>' + j + '</button>';
    }
    return h + '</div></div>';
  }
  function dessinerCal() {
    if (!CAL) return;
    var deux = CAL.clientWidth > 560 || (W.innerWidth > 1180);
    CAL.innerHTML = '<div class="cal-nav"><button type="button" class="c-av" aria-label="Mois précédent"' + (R.mois <= 0 ? ' disabled' : '') + '>‹</button><button type="button" class="c-ap" aria-label="Mois suivant"' + (R.mois >= 16 ? ' disabled' : '') + '>›</button></div>' +
      '<div class="cal-mois' + (deux ? ' deux' : '') + '">' + moisHtml(R.mois) + (deux ? moisHtml(R.mois + 1) : '') + '</div>';
  }
  if (CAL) {
    CAL.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.classList.contains('c-av')) { R.mois = Math.max(0, R.mois - 1); dessinerCal(); return; }
      if (b.classList.contains('c-ap')) { R.mois = Math.min(16, R.mois + 1); dessinerCal(); return; }
      var d = new Date(+b.getAttribute('data-t'));
      if (!R.arr || R.dep || d <= R.arr) { R.arr = d; R.dep = null; }
      else R.dep = d;
      dessinerCal(); lettre();
    });
    dessinerCal();
  }
  $$('.cpt').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var k = c.getAttribute('data-cpt'), d = +b.getAttribute('data-d');
      if (k === 'adultes') R.ad = Math.max(1, Math.min(16, R.ad + d)); else R.en = Math.max(0, Math.min(12, R.en + d));
      c.querySelector('output').textContent = k === 'adultes' ? R.ad : R.en; lettre();
    });
  });
  function choisirChambre(n) {
    R.ch = n || '';
    $$('.choix-ch button').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-ch') === R.ch)); });
    lettre();
  }
  $$('.choix-ch button').forEach(function (b) { b.addEventListener('click', function () { choisirChambre(b.getAttribute('data-ch')); }); });
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-chambre]'); if (!b) return;
    history.pushState(null, '', '#reserver'); aller('reserver');
    var n = b.getAttribute('data-chambre');
    setTimeout(function () { choisirChambre(CHOIX_CH.indexOf(n) >= 0 ? n : ''); }, 700);
  });
  var FQ = $('.resa-form [name=qui]'), FM = $('.resa-form [name=mot]');
  if (FQ) FQ.addEventListener('input', function () { R.qui = FQ.value.trim(); lettre(); });
  if (FM) FM.addEventListener('input', function () { R.mot = FM.value.trim(); lettre(); });
  function phrases() {
    var n = nuits(), s = 'Je voudrais réserver';
    s += R.ch ? ' ' + (CH ? 'la chambre « ' + R.ch + ' »' : 'le logement « ' + R.ch + ' »') : (CH ? ' une chambre' : ' le gîte');
    if (R.arr && R.dep) s += ' du ' + jourTxt(R.arr) + ' au ' + jourTxt(R.dep) + ' (' + n + ' nuit' + (n > 1 ? 's' : '') + ')';
    else if (R.arr) s += ' à partir du ' + jourTxt(R.arr);
    s += ', pour ' + R.ad + ' adulte' + (R.ad > 1 ? 's' : '') + (R.en ? ' et ' + R.en + ' enfant' + (R.en > 1 ? 's' : '') : '') + '.';
    var l = [s];
    if (R.mot) l.push(R.mot);
    l.push('Est-ce possible ? Merci d’avance.');
    return l;
  }
  function message() { return (PRENOM ? 'Bonjour ' + PRENOM : 'Bonjour') + ', ' + phrases().join(' ') + (R.qui ? ' ' + R.qui : ''); }
  var LT = $('.lettre');
  function lettre() {
    if (!LT) return;
    var l = phrases();
    $('.lt-corps').innerHTML = l.map(function (p, i) { return '<p' + (i === 0 && !(R.arr && R.dep) ? ' class="attente"' : '') + '>' + e(p) + '</p>'; }).join('');
    $('.lt-sig').innerHTML = R.qui ? e(R.qui) : '<span class="a-ecrire">votre prénom</span>';
    var aide = $('.bloc .aide'); if (aide) aide.textContent = R.arr && !R.dep ? 'Et maintenant, le jour du départ.' : R.dep ? 'C’est noté. Touchez un autre jour pour recommencer.' : 'Touchez le jour d’arrivée, puis le jour de départ.';
    var msg = message();
    var sms = $('.env-sms'), mail = $('.env-mail');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(msg);
    var prete = !!(R.arr && R.dep);
    if (prete !== LT.classList.contains('prete')) LT.classList.toggle('prete', prete);
  }
  lettre();

  /* ---------- votre séjour ici : le programme s'écrit avec les lieux de la fiche ---------- */
  var SJ = { n: 3, arr: null };
  (function () { var d = new Date(AUJ); d.setDate(d.getDate() + 1); while (d.getDay() !== 5) d.setDate(d.getDate() + 1); SJ.arr = d; })();
  function programme() {
    var P = $('.programme'); if (!P) return;
    var n = SJ.n, lieux = AUTOUR.slice(), villes = VILLES.slice(), jours = [];
    var amb = a(/jardin/i) ? 'le jardin' : a(/terrasse/i) ? 'la terrasse' : 'la maison';
    jours.push(['L’arrivée', 'En fin d’après-midi. ' + (CH ? cap(HOTE) + ' ' + ACCUEILLE + ' votre chambre' : 'On vous remet les clés, la maison est à vous') + ', puis ' + amb + ' jusqu’au soir.']);
    for (var i = 1; i < n; i++) {
      var x = lieux.shift(), y = lieux.shift();
      if (x && y) jours.push(['La journée', 'Le matin, <b>' + e(x[0]) + '</b>, à ' + x[2] + ' km. L’après-midi, <b>' + e(y[0]) + '</b>, à ' + y[2] + ' km.', true]);
      else if (x) jours.push(['La journée', '<b>' + e(x[0]) + '</b>, à ' + x[2] + ' km, puis le retour sans se presser.', true]);
      else if (villes.length) { var v = villes.shift(); jours.push(['La journée', 'Une journée à <b>' + e(v[0]) + '</b>, à ' + v[1] + ' km.', true]); }
      else jours.push(['Le repos', 'Rien de prévu : ' + amb + ', un livre, la promenade du soir.']);
    }
    jours.push(['Le départ', CH ? 'Le petit-déjeuner, sans se presser, puis la route.' : 'Le café du matin, sans se presser, puis la route.']);
    var titre = cap(NOMBRES[n] === 'une' ? 'une nuit' : (NOMBRES[n] || n) + ' nuits') + ' à ' + M.ville;
    var dep = new Date(SJ.arr); dep.setDate(dep.getDate() + n);
    P.innerHTML = '<div class="pg-tete">' + chiffre('pg-chiffre', '') + '<p class="pg-t">' + e(titre).replace(/(\S+-\S+)/g, function (w) { return w.length <= 16 ? '<span class="nw">' + w + '</span>' : w; }) + '</p><p class="pg-d">du ' + e(jourTxt(SJ.arr)) + ' au ' + e(jourTxt(dep)) + '</p></div>' +
      '<ol class="pg-l">' + jours.map(function (j, k) {
        var d = new Date(SJ.arr); d.setDate(d.getDate() + k);
        return '<li style="--d:' + k + '"><span class="pg-j">' + cap(JOURS[d.getDay()]) + '<small>' + d.getDate() + ' ' + MC[d.getMonth()] + '</small></span><span class="pg-x"><em>' + e(j[0]) + '</em>' + (j[2] ? j[1] : e(j[1])) + '</span></li>';
      }).join('') + '</ol>' +
      (AUTOUR.length ? '' : '<p class="petit">Les lieux de votre région s’ajouteront ici.</p>');
    $('.ar-t').innerHTML = 'Arrivée le <b>' + e(jourTxt(SJ.arr)) + '</b>';
    $('.ar-av').disabled = SJ.arr <= new Date(AUJ.getTime() + 864e5);
    $$('.nuits button').forEach(function (b) { b.setAttribute('aria-checked', String(+b.getAttribute('data-n') === n)); });
  }
  if ($('.programme')) {
    $$('.nuits button').forEach(function (b) { b.addEventListener('click', function () { SJ.n = +b.getAttribute('data-n'); programme(); }); });
    $('.ar-av').addEventListener('click', function () { SJ.arr.setDate(SJ.arr.getDate() - 1); programme(); });
    $('.ar-ap').addEventListener('click', function () { SJ.arr.setDate(SJ.arr.getDate() + 1); programme(); });
    $('.sj-demande').addEventListener('click', function (ev) {
      ev.preventDefault();
      R.arr = new Date(SJ.arr); R.dep = new Date(SJ.arr); R.dep.setDate(R.dep.getDate() + SJ.n);
      R.mois = Math.max(0, (R.arr.getFullYear() - AUJ.getFullYear()) * 12 + R.arr.getMonth() - AUJ.getMonth());
      dessinerCal(); lettre();
      history.pushState(null, '', '#reserver'); aller('reserver');
    });
    programme();
  }

  /* ---------- le volet du propriétaire : le calcul ---------- */
  var VP = $('#volet-proprio'), BB = $('.bande-bt');
  function ouvrirVP() {
    if (!VP) return;
    VP.hidden = false; void VP.offsetWidth; VP.classList.add('ouvert'); BB.setAttribute('aria-expanded', 'true');
    if (lenis) lenis.stop(); calc(); $('.vp-fermer').focus();
  }
  function fermerVP() {
    if (!VP || VP.hidden) return;
    VP.classList.remove('ouvert'); BB.setAttribute('aria-expanded', 'false');
    setTimeout(function () { VP.hidden = true; }, CALME ? 0 : 700);
    if (lenis) lenis.start();
  }
  if (VP) {
    BB.addEventListener('click', function () { if (VP.hidden) ouvrirVP(); else fermerVP(); });
    $('.vp-fermer').addEventListener('click', fermerVP);
    $$('.chip', VP).forEach(function (c) {
      c.addEventListener('click', function () {
        var on = c.getAttribute('aria-pressed') !== 'true';
        if (!on && $$('.chip[aria-pressed=true]', VP).length === 1) return;
        c.setAttribute('aria-pressed', String(on)); calc();
      });
    });
    $$('input[type=range]', VP).forEach(function (r) { r.addEventListener('input', calc); });
    if (/[?&]calcul/.test(Q)) setTimeout(ouvrirVP, 50);
  }
  var affiches = {};
  function compter(el, v, fmt) {
    var k = el.className, de = affiches[k] || 0; affiches[k] = v;
    if (CALME || FIXE) { el.textContent = fmt(v); return; }
    var t0 = performance.now();
    (function pas(t) { var x = Math.min(1, (t - t0) / 450); x = 1 - Math.pow(1 - x, 3); el.textContent = fmt(de + (v - de) * x); if (x < 1) requestAnimationFrame(pas); })(t0);
  }
  function calc() {
    if (!VP) return;
    var prix = +$('.r-prix', VP).value, n = +$('.r-nuits', VP).value, dir = +$('.r-dir', VP).value / 100;
    $('.o-prix', VP).textContent = euros(prix); $('.o-nuits', VP).textContent = n + ' nuits'; $('.o-dir', VP).textContent = Math.round(dir * 100) + ' %';
    var on = PLATS.filter(function (p) { var c = $('.chip[data-k=' + p.k + ']', VP); return c && c.getAttribute('aria-pressed') === 'true'; });
    var part = n / on.length, total = 0;
    var lignes = on.map(function (p) { var v = part * prix * p.t / 100; total += v; return '<li><span>' + e(p.n) + ' <small>' + e(p.d) + '</small></span><b>' + euros(v) + '</b></li>'; });
    var taux = total / Math.max(1, n * prix);
    $('.vp-detail', VP).innerHTML = (on.length > 1 ? '<li class="rep"><span>Nuits réparties à parts égales entre ' + on.length + ' plateformes</span></li>' : '') + lignes.join('');
    compter($('.c-com', VP), total, euros);
    compter($('.c-nuit', VP), prix * taux, euros);
    compter($('.c-gain', VP), total * dir, euros);
  }

  /* ---------- départ : l'ouverture (le cadre du nom tracé à l'encre), puis la page demandée ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  montrer($('#p-' + depart) ? depart : 'accueil');
  function lancer() { ajuster(); mesurer(); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(lancer); else setTimeout(lancer, 300);
  setTimeout(lancer, 900);
  var OUV = $('.ov');
  var LENT = +((/[?&]lent=([\d.]+)/.exec(Q) || [])[1]) || 1;
  if (H.classList.contains('ouverture') && depart === 'accueil') {
    if (lenis) lenis.stop();
    if (LENT > 1 && D.getAnimations) (function ralentir() { D.getAnimations().forEach(function (a) { if (a.playbackRate !== 1 / LENT) a.playbackRate = 1 / LENT; }); if (OUV.isConnected) requestAnimationFrame(ralentir); })();
    var CAD = $('.ov-cadre', OUV), MOTS = $('.ov-mots', OUV), NOMO = $('.ov-nom', OUV);
    // le cadre se pose autour du nom (le nom tient dans la largeur, mot par mot)
    var poser = function () {
      NOMO.style.fontSize = '';
      var dispo = innerWidth * 0.78, large = Math.max.apply(null, $$('.ov-m', NOMO).map(function (m) { return m.offsetWidth; }));
      if (large > dispo) NOMO.style.fontSize = (parseFloat(getComputedStyle(NOMO).fontSize) * dispo / large) + 'px';
      var r = MOTS.getBoundingClientRect(), px = Math.max(22, Math.min(64, innerWidth * 0.045)), py = Math.max(22, Math.min(52, innerHeight * 0.05));
      CAD.style.left = Math.round(r.left - px) + 'px'; CAD.style.top = Math.round(r.top - py) + 'px';
      CAD.style.width = Math.round(r.width + 2 * px) + 'px'; CAD.style.height = Math.round(r.height + 2 * py) + 'px';
    };
    poser(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { if (!ouvert) poser(); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.add('ov-trace'); }); });
    var imgs = $$('#p-accueil .front img').slice(0, 3), restent = imgs.length, policesPretes = !D.fonts, t0 = performance.now(), ouvert = false;
    imgs.forEach(function (img) {
      var fini = function () { restent--; };
      if (img.complete) (img.decode ? img.decode().then(fini, fini) : fini());
      else { img.addEventListener('load', function () { img.decode ? img.decode().then(fini, fini) : fini(); }); img.addEventListener('error', fini); }
      img.loading = 'eager';
    });
    if (D.fonts) D.fonts.ready.then(function () { policesPretes = true; });
    var ouvrir = function () {
      if (ouvert) return; ouvert = true;
      // le cadre s'élargit jusqu'aux marges de l'écran, comme un passe-partout
      var m = innerWidth < 700 ? 10 : 18;
      CAD.style.left = m + 'px'; CAD.style.top = m + 'px'; CAD.style.width = (innerWidth - 2 * m) + 'px'; CAD.style.height = (innerHeight - 2 * m) + 'px';
      H.classList.add('ov-part');
      setTimeout(function () { H.classList.add('entree'); H.classList.remove('ouverture'); guetter($('#p-accueil')); }, 320 * LENT);
      setTimeout(function () { H.classList.remove('ov-part', 'ov-trace'); OUV.parentNode.removeChild(OUV); if (lenis) lenis.start(); }, 1700 * LENT);
    };
    W.ouvrirDemeure = ouvrir;
    if (!/[?&]tenir/.test(Q)) (function guette() {   /* ?tenir garde le cadre et le nom, W.ouvrirDemeure() ouvre */
      var t = performance.now() - t0;
      if ((t > 1000 * LENT && restent <= 0 && policesPretes) || t > 2500 * LENT) ouvrir(); else setTimeout(guette, 50);
    })();
  } else {
    H.classList.remove('ouverture'); OUV.parentNode.removeChild(OUV); H.classList.add('entree');
  }
})();
