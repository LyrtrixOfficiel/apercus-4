/* Chambres d'hôtes et gîtes en direct, DA « La table d'hôtes » (Kazura, 02/12/2026).
   Le site est le carnet de l'hôte, ouvert sur la table du petit-déjeuner : une nappe de lin à liteaux, des tirages posés
   et légendés à la main, des cartes. Au Bonjour, une porte s'ouvre sur la lumière du matin ; d'une page à l'autre, une
   nappe se déplie sur l'écran puis on la retire ; réserver, c'est mettre son couvert.
   Toute la maquette est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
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
  if (FIXE) H.classList.add('fixe');

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function euros(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';
  var COCHE = '<svg class="coche" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 13.2c2.2 1.4 3.9 3.2 5.2 5.6C11.6 12 15.4 7.2 20.6 4.2" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------- la maison, en mots ---------- */
  var CH = M.cat !== 'gite';
  var LOG = [];
  (function () {
    var vus = {};
    (M.logements || []).forEach(function (n) {
      n = nettoie(n); var k = n.normalize ? n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() : n.toLowerCase();
      if (n && !vus[k]) { vus[k] = 1; LOG.push(n); }
    });
  })();
  var NCH = LOG.length || M.nbch || 0;
  var GENRE = CH ? 'chambres d’hôtes' : 'gîte';
  var GENREC = CH ? 'Chambres d’hôtes' : 'Gîte';
  var NOM = nettoie(M.nom) || (GENREC + ' à ' + M.ville);
  var GENERIQUE = !!M.generique;
  var TITRE = GENERIQUE ? M.ville : NOM;
  var PRENOM = nettoie(M.prenom);
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var HOTEC = PRENOM || (CH ? 'Vos hôtes' : 'Le propriétaire');
  var DANS = nettoie(M.dans);
  var TEL = (M.mobile || M.tel || '').replace(/\D/g, '');
  var TELTXT = TEL.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  var MOBILE = (M.mobile || '').replace(/\D/g, '');
  var MAIL = M.mail || '';
  var EQ = (M.eq || []).map(nettoie).filter(Boolean);
  var AUTOUR = (M.autour || []).slice().sort(function (a, b) { return a[2] - b[2]; });
  var VILLES = M.villes || [];
  /* « du Stockgarten », « de la Ferme du Roc Penché », « des Glycines », « de la maison » */
  var DE_NOM = GENERIQUE ? 'de la maison' : /^le /i.test(NOM) ? 'du ' + NOM.slice(3) : /^les /i.test(NOM) ? 'des ' + NOM.slice(4) : /^la /i.test(NOM) ? 'de la ' + NOM.slice(3) :
    /^l[’']/i.test(NOM) ? 'de l’' + NOM.slice(2) : /^(chambres?|gîtes?|maison|domaine|ferme|villa|mas|manoir|moulin|château)/i.test(NOM) ? 'de ' + NOM : 'du ' + NOM;
  var DISP = /disp-([abc])/.test(H.className) ? H.className.match(/disp-([abc])/)[1] : 'a';
  /* « chez Anne », « à la Ferme du Roc Penché », « au Stockgarten », « aux Glycines », « à Tourville » */
  var CHEZ = PRENOM ? 'chez ' + PRENOM : GENERIQUE ? 'à ' + M.ville :
    /^le /i.test(NOM) ? 'au ' + NOM.slice(3) : /^les /i.test(NOM) ? 'aux ' + NOM.slice(4) : /^la /i.test(NOM) ? 'à la ' + NOM.slice(3) :
    /^l[’']/i.test(NOM) ? 'à l’' + NOM.slice(2) : /^(chambres?|gîtes?|maison|domaine|ferme|villa|mas|manoir|moulin|château)\b/i.test(NOM) ? 'à ' + NOM : 'au ' + NOM;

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

  /* l'heure du visiteur, pour la salutation du volet du propriétaire */
  var HEURE = new Date().getHours();
  var SALUT = HEURE >= 18 || HEURE < 5 ? 'Bonsoir' : 'Bonjour';

  /* ---------- les photos ---------- */
  var PROPRES = (M.photos || []).map(function (p, i) {
    return { s: p.s, m: p.m || p.s, l: p.l || 1600, h: p.h || 1067, f: p.f || '', petit: !!p.petit, propre: true, i: i };
  });
  var PD = M.pd || {};
  function px(k) {
    if (!k) return null;
    var d = PD[k] || [1600, 1067];
    return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], f: '', petit: false, propre: false };
  }
  var PH = M.ph || {};
  function pxs(liste) { return (liste || []).map(px).filter(Boolean); }
  var ILLUS = PROPRES.length < 3;
  var COUV = PROPRES.length ? PROPRES[M.couv || 0] || PROPRES[0] : px((PH.couv || [])[0]);
  var REPORTAGE = PROPRES.slice();
  if (ILLUS) REPORTAGE = REPORTAGE.concat(pxs(PH.maison));
  var CHAMBRES_PH = PROPRES.length >= 3 ? PROPRES.slice(1).concat(PROPRES.slice(0, 1)) : pxs(PH.chambres);
  var MATIN = pxs(PH.matin);
  var PAYSAGE = pxs(PH.paysage);
  var VILLAGE = pxs(PH.village);
  var DETAILS = pxs(PH.details);
  function ratio(p) { return p ? p.l / p.h : 1.5; }
  function autre(liste, sauf) { for (var i = 0; i < liste.length; i++) if (liste[i] && sauf.indexOf(liste[i]) < 0) return liste[i]; return liste[0]; }
  function img(p, tailles, alt) {
    if (!p) return '';
    var st = p.f ? ' style="filter:' + p.f + '"' : '';
    return '<img src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' ' + Math.max(801, Math.round(p.l)) + 'w" sizes="' + (tailles || '50vw') +
      '" alt="' + e(alt || '') + '" loading="lazy" decoding="async"' + st + ' width="' + Math.round(p.l) + '" height="' + Math.round(p.h) + '">';
  }
  var ROTS = [-2.4, 1.8, -1.2, 2.7, -3.1, 1.2, -0.8, 2.2];
  /* un tirage : papier épais, légende écrite à la main, posé de travers sur la table */
  function tirage(p, o) {
    o = o || {};
    if (!p) return '';
    var r = o.r != null ? o.r : ROTS[(o.n || 0) % ROTS.length];
    var idx = o.idx != null ? o.idx : REPORTAGE.indexOf(p);
    var leg = o.leg == null ? '' : o.leg;
    var forme = o.forme || (ratio(p) > 1.15 ? 'pay' : ratio(p) < 0.87 ? 'por' : 'car');
    return '<figure class="tir rv ' + forme + ' ' + (o.c || '') + (p.propre ? ' propre' : ' illus') + '" style="--r:' + r + 'deg;' + (o.style || '') + '"' +
      (idx >= 0 && !o.sansvis ? ' data-vis="' + idx + '" tabindex="0" role="button" aria-label="Agrandir la photo' + (leg ? ', ' + e(leg) : '') + '"' : '') + '>' +
      '<div class="tir-ph">' + img(p, o.tailles, o.alt || leg) + '</div>' +
      (leg || !p.propre ? '<figcaption>' + (leg ? '<span class="main">' + e(leg) + '</span>' : '') + (!p.propre && !o.sansmention ? '<small>photo d’illustration</small>' : '') + '</figcaption>' : '') +
      (o.scotch ? '<i class="scotch" aria-hidden="true"></i>' : '') +
    '</figure>';
  }
  function main(t, c) { return '<span class="main ' + (c || '') + '">' + e(t) + '</span>'; }
  function ecrit(t, c) { return '<span class="ecrit ' + (c || '') + '"><span>' + e(t) + '</span></span>'; }
  function titreMots(t) {
    return '<span class="mots">' + String(t).split(/(\s+)/).map(function (m, i) {
      if (/^\s+$/.test(m)) return ' ';
      return '<span class="m"><span style="--i:' + i + '">' + e(m) + '</span></span>';
    }).join('') + '</span>';
  }

  /* ---------- les pages ---------- */
  var NOMMAISON = CH ? (NCH === 1 ? 'La chambre' : 'Les chambres') : (LOG.length > 1 ? 'Les gîtes' : 'Le gîte');
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', pli: 'Bienvenue ' + CHEZ },
    { id: 'maison', nom: NOMMAISON, pli: CH ? 'Entrez, les chambres sont prêtes' : 'Entrez, la maison est prête' },
    { id: 'autour', nom: 'Autour', pli: 'Les alentours, du plus proche au plus loin' },
    { id: 'pratique', nom: 'Infos pratiques', pli: 'Tout savoir avant de venir' },
    { id: 'reserver', nom: 'Réserver', pli: 'On met votre couvert' }
  ];
  function lien(id, txt, cls) { return '<a href="#' + id + '" data-aller="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  function suite(i) {
    /* en bas de chaque page : la page suivante, comme une carte qu'on retourne */
    var p = PAGES[(i + 1) % PAGES.length];
    return '<div class="suite rv"><a href="#' + p.id + '" data-aller="' + p.id + '"><span class="suite-n">Page suivante</span><span class="suite-t">' + e(p.nom) + '</span>' + main(p.pli.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }), 'suite-m') + FLECHE + '</a></div>';
  }

  var ARRIVE = CH ? (PRENOM ? PRENOM + ' vous attend pour le petit-déjeuner.' : 'On vous attend pour le petit-déjeuner.') :
    (PRENOM ? PRENOM + ' vous confie la maison.' : 'La maison vous attend.');

  /* ============ ACCUEIL ============ */
  function faits() {
    var l = [];
    if (CH && NCH) l.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    if (!CH && M.capa) l.push('jusqu’à ' + M.capa + ' personnes');
    if (!CH && NCH) l.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    if (CH) l.push('petit-déjeuner compris');
    if (M.classement) l.push(nettoie(M.classement));
    if (M.prix) l.push('dès ' + euros(M.prix) + ' la nuit');
    l.push('réservation en direct');
    return '<ul class="faits">' + l.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
  }
  function couvMots(c) {
    return '<div class="couv-mots ' + (c || '') + '">' +
      '<p class="surtitre">' + e(GENREC + ' à ' + M.ville) + (DANS ? '<span>, ' + e(DANS) + '</span>' : '') + '</p>' +
      '<h1 class="titre-couv"><span class="ajuste">' + e(TITRE) + '</span></h1>' +
      '<p class="arrive">' + ecrit(ARRIVE) + '</p>' +
      '<p class="chapo">' + e(CH ? 'Des chambres d’hôtes ' : 'Un gîte ') + e(DANS || ('à ' + M.ville)) + '. On réserve ici, <b>en direct avec ' + e(HOTE) + '</b> : pas de plateforme entre vous, pas de frais de réservation.</p>' +
      '<div class="actions">' + lien('reserver', 'Réserver en direct ' + FLECHE, 'bt plein') + lien('maison', 'Voir la maison', 'bt') + '</div>' +
      faits() +
    '</div>';
  }
  function pageAccueil() {
    var p2 = PROPRES.length >= 3 ? PROPRES[((M.couv || 0) + 1) % PROPRES.length] : (CH ? CHAMBRES_PH[0] : REPORTAGE[2]) || autre(REPORTAGE, [COUV]);
    var p3 = autre(MATIN.concat(REPORTAGE), [COUV, p2]);
    var h = '';
    if (DISP === 'a') {
      h += '<section class="couv couv-a" aria-label="Accueil">' + couvMots() +
        '<div class="couv-tirages">' +
          tirage(COUV, { c: 'ct1', forme: 'pay', r: -2.2, leg: 'la maison', tailles: '(max-width: 760px) 92vw, 40vw', scotch: true }) +
          tirage(p2, { c: 'ct2', r: 4.2, leg: CH ? 'les chambres' : 'à l’intérieur', tailles: '(max-width: 760px) 50vw, 18vw' }) +
          tirage(p3, { c: 'ct3', r: -5.5, leg: CH ? 'le matin' : 'le jardin', tailles: '(max-width: 760px) 50vw, 16vw' }) +
        '</div></section>';
    } else if (DISP === 'b') {
      h += '<section class="couv couv-b" aria-label="Accueil">' + couvMots() +
        '<div class="seuil"><div class="arche"><div class="arche-ph">' + img(COUV, '(max-width: 760px) 100vw, 46vw', 'La maison, ' + NOM) + '</div><i class="arche-lum" aria-hidden="true"></i></div>' +
          tirage(p3, { c: 'seuil-t', r: -4, leg: CH ? 'le petit-déjeuner' : 'le jardin', tailles: '(max-width: 760px) 46vw, 16vw' }) +
        (COUV && !COUV.propre ? '<p class="seuil-note">photo d’illustration</p>' : '') + '</div></section>';
    } else {
      h += '<section class="couv couv-c" aria-label="Accueil"><div class="carnet-ouvert">' +
        '<div class="co-page co-g">' + couvMots('co-mots') + '</div>' +
        '<div class="co-page co-d">' + tirage(COUV, { c: 'co-t1', forme: 'pay', r: 1.6, leg: 'la maison', tailles: '(max-width: 760px) 90vw, 34vw', scotch: true }) +
          tirage(p2, { c: 'co-t2', r: -3.4, leg: CH ? 'une chambre' : 'à l’intérieur', tailles: '(max-width: 760px) 46vw, 14vw' }) +
          '<p class="co-note">' + ecrit(M.ville + (VILLES[0] ? ', à ' + VILLES[0][1] + ' km de ' + VILLES[0][0] : '')) + '</p></div>' +
        '<i class="co-reliure" aria-hidden="true"></i></div></section>';
    }

    /* le mot de la maison : ses mots à lui, sur une lettre */
    var lettre;
    if (DESC.length) {
      var tout = DESC.join(' '), long = tout.length > 700;
      lettre = '<div class="lettre-txt' + (long ? ' replie' : '') + '">' + DESC.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</div>' +
        (long ? '<button class="lire" type="button" aria-expanded="false">Lire la suite</button>' : '') +
        (PRENOM ? '<p class="signe">' + ecrit(PRENOM) + '</p>' : '');
    } else {
      lettre = '<div class="lettre-txt"><p>' + e(CH ?
        'Une maison à ' + M.ville + (DANS ? ', ' + DANS : '') + '. Des chambres prêtes pour la nuit, le petit-déjeuner du matin, et quelqu’un pour vous dire où aller.' :
        'Une maison à ' + M.ville + (DANS ? ', ' + DANS : '') + ', pour vous seuls le temps du séjour. Les clés, le calme, et la région à découvrir.') + '</p>' +
        '<p class="a-ecrire">' + main('Ici, votre mot d’accueil : la maison, son histoire, ce que vos hôtes aiment y trouver.') + '</p></div>';
    }
    var bref = CH ? [['Chambres', NCH ? String(NCH) : null], ['Petit-déjeuner', 'compris'], ['Linge de maison', 'fourni']] :
      [['Voyageurs', M.capa ? 'jusqu’à ' + M.capa : null], ['Chambres', NCH ? String(NCH) : null], ['La maison', 'pour vous seuls']];
    if (M.classement) bref.push(['Classement', nettoie(M.classement)]);
    bref.push(['Réservation', 'en direct']);
    var cote = autre(REPORTAGE, [COUV, p2, p3]);
    h += '<section class="mot">' +
      '<div class="mot-tete"><p class="rub">Le mot de la maison</p><h2>' + titreMots(CH ? 'Bienvenue à la maison.' : 'La maison est à vous.') + '</h2></div>' +
      '<div class="lettre carte rv">' + (PRENOM ? '<p class="de">' + main('De la part de ' + PRENOM) + '</p>' : '') + lettre + '</div>' +
      '<div class="mot-cote">' + tirage(cote, { c: 'mot-t', n: 3, leg: CH ? 'chez ' + (PRENOM || 'nous') : 'la maison', tailles: '(max-width: 760px) 80vw, 24vw', scotch: true }) +
        '<dl class="fiche carte rv">' + bref.map(function (b) { return '<div><dt>' + e(b[0]) + '</dt><dd>' + (b[1] ? main(b[1]) : main('à préciser', 'pale')) + '</dd></div>'; }).join('') + '</dl></div>' +
    '</section>';

    /* la table du matin : en descendant, les tirages se posent un à un sur le chemin de table */
    var leg = CH ? ['le premier café', 'la table du matin', 'dehors, s’il fait beau', 'on reprend un peu de tout', 'avant de partir en balade'] :
      ['la maison est à vous', 'le jardin', 'à l’intérieur', 'le soir, dehors', 'les clés sur la table'];
    var places = [['0%', '5%', -4.5, 'pay'], ['31%', '0%', 3.5, 'car'], ['56%', '7%', -2.5, 'pay'], ['15%', '49%', 4, 'por'], ['41%', '51%', -1.5, 'pay']];
    h += '<section class="matin" aria-label="' + (CH ? 'Le petit-déjeuner' : 'La maison') + '"><div class="matin-colle">' +
      '<div class="matin-txt"><p class="rub">' + (CH ? 'Le petit-déjeuner' : 'Le séjour') + '</p>' +
        '<h2>' + titreMots(CH ? 'Le matin, la table est mise.' : 'Chez vous, le temps d’un séjour.') + '</h2>' +
        '<p>' + e(CH ? 'Dans une chambre d’hôtes, le petit-déjeuner fait partie de la nuit : il est compris, et servi à la maison, chez ' + (PRENOM || 'vos hôtes') + '.' :
          'Un gîte, c’est une maison pour vous seuls : vous arrivez, on vous donne les clés, et vous vivez à votre rythme.') + '</p>' +
        '<p class="matin-a">' + main(CH ? 'Ce que vous servez le matin : à vos mots.' : 'Ce que vos voyageurs trouvent en arrivant : à vos mots.', 'pale') + '</p></div>' +
      '<div class="matin-table"><i class="chemin" aria-hidden="true"></i>' +
        MATIN.slice(0, 5).map(function (p, i) {
          return tirage(p, { c: 'mt mt' + i, r: places[i][2], forme: places[i][3], leg: leg[i], tailles: '(max-width: 760px) 46vw, 20vw', style: '--x:' + places[i][0] + ';--y:' + places[i][1], sansvis: true, sansmention: true });
        }).join('') +
        '<p class="matin-note">photos d’illustration</p>' +
      '</div></div></section>';

    /* la maison en tirages : un éventail qui s'ouvre */
    var ev = REPORTAGE.slice(0, 5);
    h += '<section class="eventail-s">' +
      '<div class="ev-txt"><p class="rub">' + e(NOMMAISON) + '</p><h2>' + titreMots(CH ? (NCH > 1 ? NCH + ' chambres, une maison.' : 'Les chambres, la maison.') : 'Toute la maison, pour vous.') + '</h2>' +
        '<p>' + e(CH ? 'Les pièces, la lumière, le jardin : feuilletez les photos de la maison comme on feuillette celles d’un ami.' : 'Les pièces, le jardin, les coins où l’on s’installe : feuilletez la maison avant d’y poser vos valises.') + '</p>' +
        lien('maison', 'Feuilleter la maison ' + FLECHE, 'bt') + '</div>' +
      '<div class="eventail" aria-hidden="true">' + ev.map(function (p, i) {
        return '<a class="ev ev' + i + '" href="#maison" data-aller="maison" tabindex="-1" style="--k:' + (i - (ev.length - 1) / 2) + '"><span class="ev-papier">' + img(p, '(max-width: 760px) 40vw, 16vw') + '</span></a>';
      }).join('') + '</div></section>';

    /* à deux pas */
    if (AUTOUR.length) {
      h += '<section class="deuxpas"><div class="dp-txt"><p class="rub">À deux pas</p><h2>' + titreMots('Autour de la maison.') + '</h2>' + lien('autour', 'Le carnet de route ' + FLECHE, 'bt') + '</div>' +
        '<ol class="dp-l">' + AUTOUR.slice(0, 3).map(function (a) { return '<li class="rv"><b>' + a[2] + '<small> km</small></b>' + ecrit(nettoie(a[0])) + '<span>' + e(a[1]) + '</span></li>'; }).join('') + '</ol>' +
        tirage(PAYSAGE[0], { c: 'dp-t', r: 2.4, leg: 'le pays', tailles: '(max-width: 760px) 80vw, 26vw', sansvis: true }) + '</section>';
    }

    /* l'invitation : la carte de table */
    h += '<section class="invite">' +
      '<div class="carte-table rv" aria-hidden="true"><span class="ctb-pli"></span><span class="ctb-nom">' + ecrit('Votre nom ici') + '</span></div>' +
      '<div class="invite-txt"><p class="rub">En direct</p><h2>' + titreMots('On met votre couvert ?') + '</h2>' +
        '<p>Choisissez vos dates, dites combien vous serez : la demande part par SMS ou par mail, depuis votre téléphone, et ' + e(HOTE) + ' vous répond. Pas de compte à créer, pas de frais de réservation.</p>' +
        '<div class="actions">' + lien('reserver', 'Mettre mon couvert ' + FLECHE, 'bt plein') + (TEL ? '<a class="bt" href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + '</div></div>' +
    '</section>';
    return h + suite(0);
  }

  /* ============ LA MAISON : la pile de tirages, les chambres ============ */
  function pageMaison() {
    var h = '<header class="ouverture"><p class="rub">' + e(CH ? 'Les chambres et la maison' : 'Le gîte') + '</p>' +
      '<h1>' + titreMots(NOMMAISON) + '</h1>' +
      '<p class="arrive">' + ecrit(GENERIQUE ? 'chez l’habitant, à ' + M.ville : CHEZ + ', à ' + M.ville) + '</p>' +
      '<p class="chapo">' + e(CH ? (NCH ? NCH + ' chambre' + (NCH > 1 ? 's' : '') + ' ' : 'Des chambres ') + 'chez l’habitant, à ' + M.ville + '. Le petit-déjeuner est compris, servi à la maison.' :
        'Un gîte à ' + M.ville + (M.capa ? ', pour ' + M.capa + ' personnes' : '') + '. Toute la maison pour vous, le temps du séjour.') + '</p></header>';

    /* la pile : on prend le tirage du dessus et on le pose à côté */
    var pile = REPORTAGE.slice(0, 16);
    h += '<section class="pile-s" aria-label="Les photos de la maison">' +
      '<div class="pile" tabindex="0" aria-label="Photos de la maison. Flèches gauche et droite pour feuilleter, Entrée pour agrandir.">' + pile.map(function (p, i) {
        return '<figure class="pt" data-i="' + i + '" style="--r:' + ROTS[(i + 2) % ROTS.length] * 1.3 + 'deg;--z:' + (pile.length - i) + '"><div class="tir-ph">' + img(p, '(max-width: 760px) 86vw, 44vw', 'Photo ' + (i + 1)) + '</div>' +
          '<figcaption>' + main(p.propre ? 'la maison, ' + (i + 1) : 'photo d’illustration') + '</figcaption></figure>';
      }).join('') + '</div>' +
      '<div class="pile-txt"><p class="rub">Les photos</p><h2>' + titreMots('Feuilletez la maison.') + '</h2>' +
        '<p>' + (PROPRES.length ? PROPRES.length + ' photo' + (PROPRES.length > 1 ? 's' : '') + ' de la maison. ' : 'Photos d’illustration, à remplacer par les vôtres. ') + 'Prenez le tirage du dessus et posez-le à côté, ou touchez les flèches.</p>' +
        '<p class="pile-n">' + main('1 sur ' + pile.length, 'pile-c') + '</p>' +
        '<div class="pile-bt"><button type="button" class="bt rond p-prec" aria-label="Photo précédente">‹</button><button type="button" class="bt rond p-suiv" aria-label="Photo suivante">›</button><button type="button" class="bt p-grand">Agrandir</button></div>' +
      '</div></section>';

    /* les chambres, une par une */
    var pieces = [];
    if (LOG.length) pieces = LOG;
    else if (CH) for (var i = 1; i <= Math.min(NCH || 2, 6); i++) pieces.push('Chambre ' + i);
    if (pieces.length) {
      h += '<section class="pieces"><div class="pieces-tete"><p class="rub">' + (CH ? 'Les chambres' : 'Les logements') + '</p><h2>' + titreMots(CH ? (!NCH ? 'Une clé par chambre.' : pieces.length > 1 ? pieces.length + ' chambres, une clé chacune.' : 'Une chambre, sa clé.') : pieces.length + ' logements.') + '</h2>' +
        (!LOG.length ? '<p class="a-ecrire">' + main('Le nom de chaque chambre, ses lits, sa salle d’eau : à vos mots.') + '</p>' : '') + '</div>';
      h += pieces.map(function (n, i) {
        var p = CHAMBRES_PH[i % Math.max(1, CHAMBRES_PH.length)];
        return '<article class="piece' + (i % 2 ? ' inverse' : '') + '">' +
          tirage(p, { c: 'piece-t', n: i + 1, leg: n, tailles: '(max-width: 760px) 92vw, 46vw' }) +
          '<div class="piece-txt carte rv">' +
            '<div class="cle" aria-hidden="true"><i></i><b>' + (i + 1) + '</b></div>' +
            '<h3>' + e(n) + '</h3>' +
            '<dl><div><dt>Les lits</dt><dd>' + main('à préciser', 'pale') + '</dd></div><div><dt>' + (CH ? 'Salle d’eau' : 'Couchages') + '</dt><dd>' + main('à préciser', 'pale') + '</dd></div><div><dt>La nuit</dt><dd>' + (M.prix ? main('dès ' + euros(M.prix)) : main('votre prix', 'pale')) + '</dd></div></dl>' +
            '<button type="button" class="bt plein" data-chambre="' + e(n) + '">Demander ' + (CH ? 'cette chambre' : 'ce logement') + ' ' + FLECHE + '</button></div>' +
        '</article>';
      }).join('') + '</section>';
    } else if (!CH) {
      var spec = [];
      if (M.capa) spec.push(['Voyageurs', 'jusqu’à ' + M.capa]);
      if (NCH) spec.push(['Chambres', NCH]);
      if (M.classement) spec.push(['Classement', nettoie(M.classement)]);
      h += '<section class="pieces"><article class="piece">' + tirage(CHAMBRES_PH[0] || COUV, { c: 'piece-t', n: 1, leg: 'le gîte', tailles: '(max-width: 760px) 92vw, 46vw' }) +
        '<div class="piece-txt carte rv"><div class="cle" aria-hidden="true"><i></i><b>1</b></div><h3>' + e(GENERIQUE ? 'Le gîte' : NOM) + '</h3><dl>' +
        (spec.length ? spec.map(function (s) { return '<div><dt>' + e(s[0]) + '</dt><dd>' + main(String(s[1])) + '</dd></div>'; }).join('') :
          '<div><dt>Voyageurs</dt><dd>' + main('à préciser', 'pale') + '</dd></div><div><dt>Chambres</dt><dd>' + main('à préciser', 'pale') + '</dd></div>') +
        '<div><dt>La nuit</dt><dd>' + (M.prix ? main('dès ' + euros(M.prix)) : main('votre prix', 'pale')) + '</dd></div></dl>' +
        lien('reserver', 'Demander mes dates ' + FLECHE, 'bt plein') + '</div></article></section>';
    }

    /* le confort, coché à la main */
    var conf = EQ.length ? EQ : null;
    h += '<section class="confort"><div class="carte liste rv"><p class="rub">Dans la maison</p>' +
      (conf ? '<ul>' + conf.map(function (m, i) { return '<li style="--i:' + i + '">' + COCHE + ecrit(m) + '</li>'; }).join('') + '</ul>' :
        '<ul class="vides"><li>' + COCHE + main('Wifi ?', 'pale') + '</li><li>' + COCHE + main('Jardin ?', 'pale') + '</li><li>' + COCHE + main('Parking ?', 'pale') + '</li></ul><p class="a-ecrire">' + main('Ce que vos hôtes trouveront chez vous, en quelques mots.') + '</p>') + '</div>' +
      '<div class="confort-txt"><h2>' + titreMots(CH ? 'Compris dans la nuit.' : 'Tout est prêt.') + '</h2>' +
      (CH ? '<p>Comme dans toute chambre d’hôtes : <b>le petit-déjeuner</b> et <b>le linge de maison</b>. Le reste, demandez-le à ' + e(HOTE) + ' en réservant.</p>' :
        '<p>Ce qui est fourni (draps, serviettes, ménage) se précise avec ' + e(HOTE) + ' en réservant.</p>') +
      tirage(DETAILS[0], { c: 'confort-t', r: -3, leg: 'les détails', tailles: '(max-width: 760px) 70vw, 22vw', sansvis: true }) + '</div></section>';
    return h + suite(1);
  }

  /* ============ AUTOUR : le carnet de route ============ */
  function pageAutour() {
    var h = '<header class="ouverture"><p class="rub">Le carnet de route</p>' +
      '<h1>' + titreMots('Autour ' + DE_NOM) + '</h1>' +
      '<p class="arrive">' + ecrit('à pied, à vélo, en voiture') + '</p>' +
      '<p class="chapo">' + e(cap(M.ville) + (DANS ? ', ' + DANS : '') + '.') + (VILLES.length ? ' ' + e(VILLES.map(function (v) { return v[0] + ' à ' + v[1] + ' km'; }).join(', ')) + '.' : '') + '</p></header>';
    if (PAYSAGE[0]) h += '<section class="grand-tir">' + tirage(PAYSAGE[0], { c: 'large lent', r: -0.8, leg: 'le pays, autour de ' + M.ville, tailles: '92vw', sansvis: true }) + '</section>';
    if (AUTOUR.length) {
      h += '<section class="route"><div class="page-carnet carte rv"><p class="rub">À voir, du plus proche au plus loin</p><ol>' + AUTOUR.slice(0, 8).map(function (a, i) {
        return '<li style="--i:' + i + '"><b class="km">' + a[2] + '<small>km</small></b>' + ecrit(nettoie(a[0])) + '<span class="type">' + e(a[1]) + '</span></li>';
      }).join('') + '</ol><p class="petit">Distances à vol d’oiseau depuis la maison.</p></div>' +
        '<div class="route-tirs">' + tirage(VILLAGE[0] || PAYSAGE[1], { c: 'rt1', r: 3, leg: 'au village', tailles: '(max-width: 760px) 70vw, 24vw', sansvis: true, scotch: true }) +
        tirage(PAYSAGE[1] || VILLAGE[1], { c: 'rt2', r: -4, leg: 'en chemin', tailles: '(max-width: 760px) 60vw, 20vw', sansvis: true }) + '</div></section>';
    }
    h += '<section class="adresses"><div class="adr-tete"><p class="rub">Les adresses de ' + e(PRENOM || 'la maison') + '</p><h2>' + titreMots('Ce qu’on ne trouve pas dans les guides.') + '</h2></div>' +
      '<div class="fiches">' + [['Le marché', 'le jour, la place'], ['La table du soir', 'votre adresse préférée'], ['La balade', 'le chemin à ne pas manquer'], ['Pour la pluie', 'le musée, la cave, l’atelier']].map(function (a, i) {
        return '<div class="fiche-b carte rv" style="--r:' + [-2, 1.5, -1, 2.4][i] + 'deg"><b>' + e(a[0]) + '</b>' + main(a[1], 'pale') + '<i class="scotch" aria-hidden="true"></i></div>';
      }).join('') + '</div><p class="petit centre">Vos adresses, écrites par vous : vos voyageurs les adorent.</p></section>';
    if (VILLES.length || VILLAGE[1]) {
      h += '<section class="villes">' + (VILLAGE[1] ? tirage(VILLAGE[1], { c: 'v-t', r: -2, leg: 'un village voisin', tailles: '(max-width: 760px) 80vw, 30vw', sansvis: true }) : '') +
        '<div class="v-l"><p class="rub">Les villes proches</p>' + VILLES.slice(0, 3).map(function (v) { return '<p class="rv"><b>' + v[1] + '<small> km</small></b>' + ecrit(v[0]) + '</p>'; }).join('') + '</div></section>';
    }
    return h + suite(2);
  }

  /* ============ PRATIQUE ============ */
  function pagePratique() {
    var tarifs = CH ? [['La nuit pour deux', 'petit-déjeuner compris'], ['Une personne seule', 'la nuit'], ['Personne en plus', 'lit d’appoint, enfant'], ['Table d’hôtes', 'le dîner, sur réservation']] :
      [['La nuit', 'hors saison'], ['La semaine', 'en été'], ['Le week-end', 'deux nuits'], ['Le ménage', 'en fin de séjour']];
    var h = '<header class="ouverture"><p class="rub">Bon à savoir</p><h1>' + titreMots('Tout savoir avant de venir.') + '</h1>' +
      '<p class="arrive">' + ecrit('et pour le reste, ' + HOTE + ' répond') + '</p></header>';
    h += '<section class="tarifs"><div class="ardoise rv"><div class="ard-in"><p class="ard-t">' + (M.prix ? 'Dès ' + euros(M.prix) + ' la nuit' : 'Vos tarifs ici') + '</p>' +
      '<dl>' + tarifs.map(function (t) { return '<div><dt>' + e(t[0]) + '<small>' + e(t[1]) + '</small></dt><dd' + (M.prix && /nuit pour deux|^La nuit$/.test(t[0]) ? '' : ' class="pale"') + '>' + (M.prix && /nuit pour deux|^La nuit$/.test(t[0]) ? euros(M.prix) : 'votre prix') + '</dd></div>'; }).join('') +
      '<div><dt>Taxe de séjour<small>par personne et par nuit</small></dt><dd>selon la commune</dd></div></dl></div></div>' +
      '<div class="tarifs-cote">' + tirage(MATIN[1] || DETAILS[1], { c: 'tarifs-t', r: 3, leg: CH ? 'compris dans la nuit' : 'la maison', tailles: '(max-width: 760px) 70vw, 24vw', sansvis: true }) +
      '<p class="carte note-d rv">' + main('En direct : le prix de ' + HOTE + ', sans frais de réservation ajoutés.') + '</p></div></section>';
    h += '<section class="horaires">' + [['Arrivée', 'à partir de … h'], ['Départ', 'avant … h'], ['Compris', CH ? 'petit-déjeuner, linge de maison' : 'à préciser']].map(function (x, i) {
      return '<div class="etiq rv" style="--r:' + [-3, 2, -1.5][i] + 'deg"><i class="etiq-trou" aria-hidden="true"></i><p class="rub">' + e(x[0]) + '</p>' + main(x[1], /…|préciser/.test(x[1]) ? 'pale' : '') + '</div>';
    }).join('') + '</section>';
    var faq = [
      ['Comment réserver ?', 'Choisissez vos dates sur la page Réserver : votre demande part par SMS ou par mail, depuis votre téléphone. ' + HOTEC + ' vous répond pour confirmer.'],
      ['Faut-il payer en ligne ?', 'Non. Rien n’est payé sur ce site : le règlement se convient directement avec ' + HOTE + '.'],
      ['Les animaux sont-ils acceptés ?', EQ.some(function (x) { return /animau/i.test(x); }) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre message, ' + HOTE + ' vous dira.'],
      [CH ? 'Le petit-déjeuner est-il compris ?' : 'Le linge est-il fourni ?', CH ? 'Oui, comme dans toute chambre d’hôtes, il est compris dans la nuit et servi à la maison.' : 'Dites-le dans votre demande : ' + HOTE + ' vous précisera ce qui est fourni.'],
      ['Peut-on arriver tard ?', 'Prévenez simplement de votre heure d’arrivée dans votre message.'],
      ['Et si je dois annuler ?', 'Les conditions sont celles de ' + HOTE + ' : demandez-les en réservant.']
    ];
    h += '<section class="faq"><div class="faq-tete"><p class="rub">Les questions des voyageurs</p><h2>' + titreMots('On vous répond.') + '</h2></div><div class="faq-l">' + faq.map(function (q, i) {
      return '<details class="pli rv" style="--r:' + [-.8, .6, -.4, .9, -.6, .5][i] + 'deg"' + (i === 0 ? ' open' : '') + '><summary><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></summary><div class="pli-in"><p>' + e(q[1]) + '</p></div></details>';
    }).join('') + '</div></section>';
    var adr = nettoie(M.adr);
    var dest = M.lat && M.lon ? M.lat + ',' + M.lon : encodeURIComponent((adr ? adr + ', ' : '') + (M.cp || '') + ' ' + M.ville);
    var timbre = VILLAGE[0] || PAYSAGE[0];
    h += '<section class="venir"><div class="enveloppe rv"><div class="env-timbre">' + (timbre ? img(timbre, '120px') : '') + '</div><p class="env-cachet">' + e(cap(M.ville)) + '<br>' + e(M.cp || '') + '</p>' +
      '<div class="env-adr">' + main(GENERIQUE ? GENREC : NOM) + (adr ? main(adr) : '') + main(((M.cp || '') + ' ' + M.ville).trim()) + '</div>' +
      (M.lat ? '<p class="env-gps">GPS ' + Number(M.lat).toFixed(5) + ', ' + Number(M.lon).toFixed(5) + '</p>' : '') + '</div>' +
      '<div class="venir-txt"><p class="rub">Venir</p><h2>' + titreMots('La route jusqu’ici.') + '</h2>' +
      (VILLES.length ? '<ul class="venir-l">' + VILLES.slice(0, 3).map(function (v) { return '<li><span>' + e(v[0]) + '</span><b>' + v[1] + ' km</b></li>'; }).join('') + '</ul>' : '') +
      '<div class="actions"><a class="bt plein" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + dest + '" target="_blank" rel="noopener">Itinéraire ' + FLECHE + '</a>' +
      '<a class="bt" href="https://waze.com/ul?' + (M.lat ? 'll=' + M.lat + ',' + M.lon : 'q=' + dest) + '&amp;navigate=yes" target="_blank" rel="noopener">Waze</a></div></div></section>';
    return h + suite(3);
  }

  /* ============ RÉSERVER : mettre votre couvert ============ */
  function pageReserver() {
    var pieces = LOG.length ? LOG : (CH && NCH > 1 ? Array.apply(null, { length: Math.min(NCH, 6) }).map(function (x, i) { return 'Chambre ' + (i + 1); }) : []);
    var h = '<section class="resa">' +
      '<div class="resa-g"><div class="resa-colle">' +
        '<div class="resa-tete"><p class="rub">Réserver en direct</p><h1>' + titreMots('On met votre couvert.') + '</h1></div>' +
        '<div class="table" aria-hidden="true"><i class="chemin"></i>' +
          '<div class="cote cote-h"></div><div class="cote cote-b"></div>' +
          '<div class="carte-place"><span class="cp-pli"></span><span class="cp-dates">' + main('vos dates ?') + '</span><span class="cp-qui"></span></div>' +
          '<div class="cle-table" hidden><i></i><b></b></div>' +
        '</div>' +
        '<p class="table-l">' + main('2 couverts', 'tl-n') + '</p>' +
      '</div></div>' +
      '<form class="resa-form" novalidate onsubmit="return false">' +
        '<fieldset class="carte bloc"><legend>Vos dates</legend>' +
          '<p class="aide" aria-live="polite">Touchez le jour d’arrivée, puis le jour de départ.</p>' +
          '<div class="cal" role="group" aria-label="Calendrier"></div>' +
        '</fieldset>' +
        '<fieldset class="carte bloc"><legend>À table</legend>' +
          '<div class="compteurs">' +
            '<div class="cpt" data-cpt="adultes"><span>Adultes</span><button type="button" data-d="-1" aria-label="Un adulte de moins">−</button><output>2</output><button type="button" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
            '<div class="cpt" data-cpt="enfants"><span>Enfants</span><button type="button" data-d="-1" aria-label="Un enfant de moins">−</button><output>0</output><button type="button" data-d="1" aria-label="Un enfant de plus">+</button></div>' +
          '</div>' +
          (pieces.length ? '<p class="sous">' + (CH ? 'La chambre' : 'Le logement') + '</p><div class="choix-ch" role="radiogroup" aria-label="' + (CH ? 'Chambre' : 'Logement') + '"><button type="button" role="radio" aria-checked="true" data-ch="">Peu importe</button>' + pieces.map(function (n, i) { return '<button type="button" role="radio" aria-checked="false" data-ch="' + e(n) + '"><i>' + (i + 1) + '</i>' + e(n) + '</button>'; }).join('') + '</div>' : '') +
        '</fieldset>' +
        '<fieldset class="carte bloc"><legend>Un mot</legend>' +
          '<label class="champ"><span>Votre prénom</span><input type="text" name="qui" autocomplete="given-name" placeholder="Camille"></label>' +
          '<label class="champ"><span>Votre message</span><textarea name="mot" rows="3" placeholder="Nous arrivons vers 18 h, avec un chien…"></textarea></label>' +
        '</fieldset>' +
        '<div class="carte-msg" aria-live="polite">' +
          '<p class="rub">Votre carte</p>' +
          '<p class="note-dates">Choisissez vos dates</p>' +
          '<p class="note-msg"></p>' +
          '<div class="envoi">' +
            (MOBILE ? '<a class="bt plein env-sms" href="#">Envoyer par SMS</a>' : '') +
            (MAIL ? '<a class="bt env-mail" href="#">Envoyer par mail</a>' : '') +
            (TEL ? '<a class="bt env-tel" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') +
          '</div>' +
          '<p class="petit">Rien n’est payé ni envoyé tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même. ' + e(HOTEC) + ' vous répond pour confirmer.</p>' +
        '</div>' +
      '</form>' +
    '</section>';
    return h;
  }

  /* ============ le pied : le bord de la table ============ */
  function pied() {
    var noms = (M.credits || []).filter(Boolean);
    return '<footer class="pied"><i class="ourlet" aria-hidden="true"></i>' +
      '<div class="pied-in">' +
        '<div class="pied-g"><p class="pied-nom">' + e(NOM) + '</p>' +
          '<p class="pied-ou">' + e(GENREC + ' à ' + M.ville) + (DANS ? ', ' + e(DANS) : '') + '</p>' +
          '<div class="pied-contact">' + (TEL ? '<a href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') + '</div>' +
          '<nav class="pied-nav" aria-label="Pages">' + PAGES.map(function (p) { return lien(p.id, e(p.nom)); }).join('') + '</nav></div>' +
        '<div class="pied-carte carte"><p class="pc-t">Votre site peut avoir autant de pages que vous voulez.</p>' +
          '<ul>' + ['une page par chambre', 'la table d’hôtes', 'le livre d’or', 'les bons cadeaux', 'les séjours à thème', 'les recettes du petit-déjeuner', 'en anglais et en allemand', 'la maison au fil des saisons'].map(function (x) { return '<li>' + main(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="pied-bas">' +
        '<p class="credits">' + (ILLUS || PAYSAGE.length || MATIN.length ? 'Photos d’illustration' + (noms.length ? ' : ' + e(noms.join(', ')) + ' (Pexels)' : '') + ', à remplacer par les vôtres.' : '') +
        (PROPRES.length && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + '</p>' +
        '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '</div>' +
      '<p class="pied-msg">Cette maquette vous plaît ? Répondez simplement au message.</p>' +
    '</footer>';
  }

  /* ============ la bande et le volet du propriétaire (hors du faux site, repris de chambres-hotes--direct-v2) ============ */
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
      '<button type="button" class="bande-bt" aria-expanded="false" aria-controls="volet-proprio"><span class="lg">Ce que votre site vous rapporte</span><span class="ct">Le calcul</span> ' + FLECHE + '</button>' +
    '</div>';
  }
  function voletProprio() {
    var prix = M.prix || (CH ? 85 : 110);
    return '<div id="volet-proprio" class="vp" role="dialog" aria-modal="true" aria-label="Ce que votre site vous rapporte" hidden>' +
      '<div class="vp-int">' +
        '<button type="button" class="vp-fermer" aria-label="Fermer le calcul">Revenir au site <span aria-hidden="true">×</span></button>' +
        '<div class="vp-g">' +
          '<p class="vp-bj">' + e(SALUT + (PRENOM ? ' ' + PRENOM : '')) + ',</p>' +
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
            '<div class="barre" aria-hidden="true"><i class="b-com"></i></div>' +
            '<div class="vp-chiffres"><p><span class="gros c-com">0 €</span><span>gardés chaque année par les plateformes</span></p>' +
            '<p><span class="gros c-nuit">0 €</span><span>de plus pour vous, sur chaque nuit réservée sur votre site</span></p></div>' +
            '<ul class="vp-detail"></ul>' +
            '<label class="curseur cur-direct"><span>Si une part de ces nuits arrivait par votre site</span><output class="o-dir">20 %</output><input type="range" class="r-dir" min="0" max="60" step="5" value="20"></label>' +
            '<p class="vp-gain"><span class="gros c-gain">0 €</span> de commissions en moins par an.</p>' +
          '</div>' +
          '<p class="vp-src">Exemple de calcul, pas un conseil. Taux indicatifs relevés le 1er décembre 2026, hors TVA, sur les réservations faites par chaque plateforme ; le vôtre figure dans votre contrat. Airbnb : frais uniques d’environ 15,5 % côté hôte depuis le 13 octobre 2026. Abritel : commission d’environ 12 % depuis le 29 octobre 2026. Booking.com : environ 15 % selon le contrat. Gîtes de France : selon le département. Clévacances : 4 ou 8 % selon la formule. Chambres-hotes.fr et Gites.fr (Holidu) : environ 20 à 23 % selon l’offre.</p>' +
        '</div>' +
      '</div>' +
      '<div class="vp-lames" aria-hidden="true"></div>' +
    '</div>';
  }

  /* ============ construction ============ */
  var tete = '<header class="tete">' +
    '<a class="marque" href="#accueil" data-aller="accueil"><b>' + e(NOM) + '</b><small>' + e(GENERIQUE ? (DANS || M.ville) : GENRE + ' à ' + M.ville) + '</small></a>' +
    '<nav class="menu" aria-label="Menu principal">' + PAGES.map(function (p) { return lien(p.id, e(p.nom)); }).join('') + '</nav>' +
    '<a class="bt plein tete-resa" href="#reserver" data-aller="reserver">Réserver</a>' +
    '<button type="button" class="bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button>' +
  '</header>';
  var menuTel = '<div id="menu-tel" class="menu-tel" hidden><div class="mt-nappe" aria-hidden="true"><i class="mt-p mt-p1"></i><i class="mt-p mt-p2"></i><i class="mt-p mt-p3"></i></div><nav aria-label="Menu">' +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="--i:' + i + '"><small>' + (i + 1) + '</small>' + e(p.nom) + '</a>'; }).join('') +
    (TEL ? '<a class="mt-tel" href="tel:' + TEL + '" style="--i:5">' + e(TELTXT) + '</a>' : '') + '</nav></div>';
  /* la nappe des changements de page : quatre lés pliés l'un sur l'autre, qui se déplient */
  var nappe = '<div class="nappe" aria-hidden="true"><div class="nappe-tissu"><div class="lé l1"><div class="lé l2"><div class="lé l3"><div class="lé l4"></div></div></div></div></div>' +
    '<div class="nappe-mots"><p class="nm-n"></p><p class="nm-t"></p><p class="nm-m"><span class="ecrit"><span></span></span></p></div></div>';
  /* la porte du Bonjour */
  var porte = '<div class="bonjour" aria-hidden="true"><div class="bj-scene">' +
    '<div class="bj-mur"></div>' +
    '<div class="bj-baie"><div class="bj-lumiere"></div>' +
      '<div class="bj-porte"><div class="bj-vantail"><i class="bj-vitre"></i><i class="bj-panneau bp1"></i><i class="bj-panneau bp2"></i><i class="bj-poignee"></i></div></div>' +
      '<i class="bj-seuil-lum"></i></div>' +
    '<div class="bj-mots"><p class="bj-bonjour"><span class="ecrit"><span>Bonjour' + (PRENOM ? ' ' + e(PRENOM) : '') + ',</span></span></p>' +
      '<p class="bj-nom">' + e(NOM) + '</p><p class="bj-genre">' + e(GENERIQUE ? (DANS || '') : GENREC + ' à ' + M.ville) + '</p></div>' +
    (COUV ? '<figure class="bj-tir"><div class="tir-ph">' + img(COUV, '24vw') + '</div><figcaption>' + main(GENERIQUE ? 'la maison' : NOM) + '</figcaption><i class="scotch"></i></figure>' : '') +
    '</div><div class="bj-flot"></div></div>';
  var vis = '<div class="vis" role="dialog" aria-modal="true" aria-label="Photos" hidden><figure class="vis-ph"><img alt=""><figcaption class="vis-n"></figcaption></figure>' +
    '<button type="button" class="vis-f" aria-label="Fermer">×</button><button type="button" class="vis-p" aria-label="Photo précédente">‹</button><button type="button" class="vis-s" aria-label="Photo suivante">›</button></div>';

  D.body.innerHTML = (SANSBANDE ? '' : bande() + voletProprio()) + tete + menuTel +
    '<main id="site">' +
      '<section class="page" id="p-accueil" data-page="accueil">' + pageAccueil() + '</section>' +
      '<section class="page" id="p-maison" data-page="maison" hidden>' + pageMaison() + '</section>' +
      '<section class="page" id="p-autour" data-page="autour" hidden>' + pageAutour() + '</section>' +
      '<section class="page" id="p-pratique" data-page="pratique" hidden>' + pagePratique() + '</section>' +
      '<section class="page" id="p-reserver" data-page="reserver" hidden>' + pageReserver() + '</section>' +
    '</main>' + pied() + nappe + porte + vis;
  if (SANSBANDE) H.classList.add('sansbande');
  D.title = M.titre || (NOM + ', ' + GENRE + ' à ' + M.ville);

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (W.Lenis && !CALME && !FIXE) lenis = new W.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  var SY = W.scrollY || 0;
  if (lenis) lenis.on('scroll', function (l) { SY = l.scroll; });
  else W.addEventListener('scroll', function () { SY = W.scrollY; }, { passive: true });

  /* ---------- apparitions : les tirages se posent, les mots s'écrivent ---------- */
  var vigie = 'IntersectionObserver' in W ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); vigie.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 }) : null;
  function guetter(racine) {
    $$('.rv, .mots, .ecrit, .ouverture, .eventail, .route ol, .confort ul, .table-l', racine).forEach(function (el) {
      if (el.closest('.couv') && !H.classList.contains('entree')) return;   /* la couverture attend la fin du Bonjour */
      if (vigie && !CALME && !FIXE) vigie.observe(el); else el.classList.add('vu');
    });
  }
  /* les animations sans fin (lente dérive des grandes photos) s'arrêtent hors de l'écran */
  var horsVigie = 'IntersectionObserver' in W ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { en.target.classList.toggle('hors', !en.isIntersecting); });
  }, { rootMargin: '80px' }) : null;
  $$('.lent, .arche').forEach(function (el) { el.classList.add('hors'); if (horsVigie) horsVigie.observe(el); });

  /* ---------- titre de couverture ajusté à son cadre (mesuré une fois, jamais au défilement) ---------- */
  function ajuster() {
    $$('.ajuste').forEach(function (el) {
      var bloc = el.parentNode;
      var cs = getComputedStyle(bloc);
      var max = parseFloat(cs.getPropertyValue('--titre-max')) || 150;
      var min = parseFloat(cs.getPropertyValue('--titre-min')) || 34;
      var lignes = parseFloat(cs.getPropertyValue('--titre-lignes')) || 2;
      var dispo = bloc.clientWidth;
      if (!dispo) return;
      var t = max;
      el.style.fontSize = t + 'px';
      var lh = parseFloat(getComputedStyle(el).lineHeight) || t;
      var garde = 0;
      while (t > min && garde++ < 60 && (el.scrollWidth > dispo + 1 || el.offsetHeight > (lh / t) * t * lignes + 4 || motTropLong(el, dispo))) {
        t = Math.max(min, t * 0.94); el.style.fontSize = t + 'px';
      }
    });
  }
  function motTropLong(el, dispo) {
    /* un mot ne doit jamais se couper : on mesure le plus long */
    if (!el._mots) el._mots = el.textContent.split(/\s+/).sort(function (a, b) { return b.length - a.length; })[0] || '';
    var s = D.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit';
    s.textContent = el._mots; el.appendChild(s); var w = s.offsetWidth; el.removeChild(s);
    return w > dispo;
  }

  /* ---------- la nappe : changements de page ---------- */
  var NAP = $('.nappe'), NMN = $('.nm-n'), NMT = $('.nm-t'), NMM = $('.nm-m .ecrit span');
  function deplier(p, i, auMilieu, fin) {
    NMN.textContent = 'Page ' + (i + 1) + ' sur ' + PAGES.length;
    NMT.textContent = p.nom; NMM.textContent = p.pli;
    NAP.classList.remove('retire', 'deplie', 'pret');
    NAP.classList.add('actif');
    void NAP.offsetWidth;
    NAP.classList.add('deplie');
    setTimeout(function () {
      auMilieu();
      setTimeout(function () {
        NAP.classList.add('retire');
        setTimeout(function () { NAP.classList.remove('actif', 'deplie', 'retire'); if (fin) fin(); }, 720);
      }, 520);
    }, 900);
  }

  /* ---------- pages ---------- */
  var courante = 'accueil', enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (a) { var ici = a.getAttribute('data-aller') === id; a.classList.toggle('ici', ici); if (a.closest('.menu')) a.setAttribute('aria-current', ici ? 'page' : 'false'); });
    courante = id; H.setAttribute('data-page', id);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else W.scrollTo(0, 0);
    SY = 0;
    guetter($('#p-' + id));
    requestAnimationFrame(function () { ajuster(); mesurer(); });
  }
  function aller(id, sansNappe) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (id === courante && !sansNappe) { if (lenis) lenis.scrollTo(0); else W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (sansNappe || CALME) { montrer(id); return; }
    if (enCours) return; enCours = true;
    var i = 0; PAGES.forEach(function (x, k) { if (x.id === id) i = k; });
    deplier(PAGES[i], i, function () { montrer(id); }, function () { enCours = false; });
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (a) {
      ev.preventDefault();
      var id = a.getAttribute('data-aller');
      if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
      aller(id);
    }
  });
  W.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* ---------- menu du téléphone : une serviette qui se déplie, les pages écrites dessus ---------- */
  var MT = $('#menu-tel'), BM = $('.bt-menu');
  function fermerMenu() {
    if (MT.hidden) return;
    MT.classList.remove('ouvert'); BM.setAttribute('aria-expanded', 'false'); BM.textContent = 'Menu';
    setTimeout(function () { MT.hidden = true; }, CALME ? 0 : 520);
    if (lenis) lenis.start();
  }
  BM.addEventListener('click', function () {
    if (!MT.hidden) { fermerMenu(); return; }
    MT.hidden = false; void MT.offsetWidth; MT.classList.add('ouvert'); BM.setAttribute('aria-expanded', 'true'); BM.textContent = 'Fermer';
    if (lenis) lenis.stop();
  });

  /* ---------- en-tête : posé sur la nappe, une ombre dès qu'on descend ---------- */
  var TETE = $('.tete');
  if (vigie) {
    var sentinelle = D.createElement('div'); sentinelle.className = 'sentinelle'; $('#site').insertBefore(sentinelle, $('#site').firstChild);
    new IntersectionObserver(function (en) { TETE.classList.toggle('pose', !en[0].isIntersecting); }).observe(sentinelle);
  }

  /* ---------- la lettre repliée ---------- */
  $$('.lire').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.previousElementSibling, o = t.classList.toggle('replie');
      b.textContent = o ? 'Lire la suite' : 'Replier'; b.setAttribute('aria-expanded', String(!o)); mesurer();
    });
  });

  /* ---------- la table du matin : les tirages se posent au fil de la descente ---------- */
  var MAT = $('.matin'), MTS = $$('.matin .mt'), CHEMIN = $('.matin .chemin'), matHaut = 0, matH = 1, vh = W.innerHeight, derPose = -1;
  function mesurer() {
    vh = W.innerHeight;
    var y0 = lenis ? lenis.scroll : W.scrollY;
    if (MAT && !MAT.closest('.page').hidden) { var r = MAT.getBoundingClientRect(); matHaut = r.top + y0; matH = Math.max(1, r.height - vh); }
    derSY = -1;
  }
  var derSY = -1;
  function boucle() {
    if (SY === derSY) return;
    derSY = SY;
    if (MAT && courante === 'accueil') {
      var k;
      if (CALME || FIXE) k = MTS.length;
      else { var p = (SY - matHaut + vh * 0.55) / (matH + vh * 0.2); k = Math.max(0, Math.min(MTS.length, Math.floor(p * (MTS.length + 0.6)))); }
      if (k !== derPose) {
        derPose = k;
        for (var i = 0; i < MTS.length; i++) MTS[i].classList.toggle('pose', i < k);
        if (CHEMIN) CHEMIN.classList.toggle('deplie', k > 0 || SY > matHaut - vh * 0.6);
      }
      else if (CHEMIN && !CHEMIN.classList.contains('deplie') && SY > matHaut - vh * 0.6) CHEMIN.classList.add('deplie');
    }
  }
  function raf(t) { if (lenis) lenis.raf(t); boucle(); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  var tRes;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajuster(); mesurer(); dessinerCal(); placerCouverts(); }, 150); });

  /* ---------- la pile de tirages ---------- */
  var PILE = $('.pile'), PTS = $$('.pile .pt'), pk = 0, PC = $('.pile-c');
  function rangerPile() {
    PTS.forEach(function (el, i) {
      var pose = i < pk;
      el.classList.toggle('a-cote', pose);
      el.style.zIndex = pose ? String(i + 1) : String(100 + PTS.length - i);
      el.classList.toggle('dessus', i === pk);
    });
    if (PC) PC.textContent = Math.min(pk + 1, PTS.length) + ' sur ' + PTS.length;
  }
  function pileSuiv() { if (pk < PTS.length - 1) { pk++; rangerPile(); } else { pk = 0; rangerPile(); } }
  function pilePrec() { if (pk > 0) { pk--; rangerPile(); } }
  if (PILE && PTS.length) {
    rangerPile();
    $('.p-suiv').addEventListener('click', pileSuiv);
    $('.p-prec').addEventListener('click', pilePrec);
    $('.p-grand').addEventListener('click', function () { visOuvrir(pk); });
    PILE.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); pileSuiv(); }
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); pilePrec(); }
      if (ev.key === 'Enter') { ev.preventDefault(); visOuvrir(pk); }
    });
    /* on prend le tirage du dessus avec le doigt ou la souris, et on le pose à côté */
    var tient = null;
    PILE.addEventListener('pointerdown', function (ev) {
      var el = ev.target.closest('.pt'); if (!el) return;
      if (el.classList.contains('a-cote')) { pilePrec(); return; }
      if (!el.classList.contains('dessus')) return;
      tient = { el: el, x: ev.clientX, y: ev.clientY, dx: 0, dy: 0, id: ev.pointerId };
      el.classList.add('tenu');
      try { PILE.setPointerCapture(ev.pointerId); } catch (x) {}
    });
    PILE.addEventListener('pointermove', function (ev) {
      if (!tient || ev.pointerId !== tient.id) return;
      tient.dx = ev.clientX - tient.x; tient.dy = ev.clientY - tient.y;
      tient.el.style.transform = 'translate3d(' + tient.dx + 'px,' + tient.dy + 'px,0) rotate(calc(var(--r) + ' + (tient.dx / 30).toFixed(1) + 'deg)) scale(1.03)';
    });
    function lacher() {
      if (!tient) return;
      var t = tient; tient = null;
      t.el.classList.remove('tenu'); t.el.style.transform = '';
      var loin = Math.abs(t.dx) + Math.abs(t.dy);
      if (loin > 70) pileSuiv();
      else if (loin < 6) visOuvrir(pk);
    }
    PILE.addEventListener('pointerup', lacher);
    PILE.addEventListener('pointercancel', lacher);
  }

  /* ---------- visionneuse ---------- */
  var VIS = $('.vis'), VI = $('.vis-ph img'), VN = $('.vis-n'), vi = 0;
  function visMontrer(i) {
    vi = (i + REPORTAGE.length) % REPORTAGE.length; var p = REPORTAGE[vi];
    VI.src = p.s; VI.alt = 'Photo ' + (vi + 1); VI.style.filter = p.f || '';
    VN.textContent = (vi + 1) + ' sur ' + REPORTAGE.length + (p.propre ? '' : ', photo d’illustration');
  }
  function visOuvrir(i) { if (!REPORTAGE.length) return; visMontrer(i); VIS.hidden = false; void VIS.offsetWidth; VIS.classList.add('ouvert'); if (lenis) lenis.stop(); $('.vis-f').focus(); }
  function visFermer() { VIS.classList.remove('ouvert'); setTimeout(function () { VIS.hidden = true; }, 300); if (lenis) lenis.start(); }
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

  /* ---------- la demande : mettre son couvert ---------- */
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
    var deux = W.innerWidth > 1500;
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
      dessinerCal(); note();
    });
    dessinerCal();
  }
  /* les couverts : une assiette par voyageur, de part et d'autre de la table */
  var CH_ = $('.cote-h'), CB_ = $('.cote-b');
  function couvertHtml(enfant) {
    return '<div class="couvert' + (enfant ? ' enfant' : '') + '"><i class="serviette"></i><i class="assiette"></i><i class="tasse"></i></div>';
  }
  function placerCouverts() {
    if (!CH_) return;
    var voulu = [];
    for (var a = 0; a < R.ad; a++) voulu.push(0);
    for (var c = 0; c < R.en; c++) voulu.push(1);
    var tous = $$('.couvert:not(.part)', CH_).concat($$('.couvert:not(.part)', CB_));
    /* on garde l'ordre : un couvert en haut, un en bas, chacun son tour */
    var lst = [];
    var hh = $$('.couvert:not(.part)', CH_), bb = $$('.couvert:not(.part)', CB_);
    for (var i = 0; i < Math.max(hh.length, bb.length); i++) { if (bb[i]) lst.push(bb[i]); if (hh[i]) lst.push(hh[i]); }
    /* retirer ce qui ne correspond plus */
    for (var k = lst.length - 1; k >= 0; k--) {
      var enf = lst[k].classList.contains('enfant');
      if (k >= voulu.length || voulu[k] !== (enf ? 1 : 0)) {
        var el = lst[k]; el.classList.add('part'); lst.splice(k, 1);
        (function (x) { setTimeout(function () { if (x.parentNode) x.parentNode.removeChild(x); }, CALME ? 0 : 320); })(el);
      }
    }
    for (var m = lst.length; m < voulu.length; m++) {
      var cible = m % 2 === 0 ? CB_ : CH_;
      cible.insertAdjacentHTML('beforeend', couvertHtml(voulu[m]));
      var n = cible.lastChild;
      if (!CALME && !FIXE) { n.classList.add('arrive'); void n.offsetWidth; n.classList.remove('arrive'); }
    }
    var total = voulu.length;
    $('.table').style.setProperty('--n', String(Math.max(2, Math.ceil(total / 2))));
    var tl = $('.tl-n'); if (tl) tl.textContent = (R.ad + R.en) + ' couvert' + (R.ad + R.en > 1 ? 's' : '') + (R.en ? ', dont ' + R.en + ' pour ' + (R.en > 1 ? 'les enfants' : 'un enfant') : '');
    void tous;
  }
  $$('.cpt').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var k = c.getAttribute('data-cpt'), d = +b.getAttribute('data-d');
      if (k === 'adultes') R.ad = Math.max(1, Math.min(16, R.ad + d)); else R.en = Math.max(0, Math.min(12, R.en + d));
      c.querySelector('output').textContent = k === 'adultes' ? R.ad : R.en; note(); placerCouverts();
    });
  });
  function choisirChambre(n) {
    R.ch = n || '';
    $$('.choix-ch button').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-ch') === R.ch)); });
    var ct = $('.cle-table');
    if (ct) {
      if (R.ch) { ct.hidden = false; $('b', ct).textContent = R.ch; ct.classList.remove('pose'); void ct.offsetWidth; ct.classList.add('pose'); }
      else ct.hidden = true;
    }
    note();
  }
  $$('.choix-ch button').forEach(function (b) { b.addEventListener('click', function () { choisirChambre(b.getAttribute('data-ch')); }); });
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-chambre]'); if (!b) return;
    history.pushState(null, '', '#reserver'); aller('reserver');
    setTimeout(function () { choisirChambre(b.getAttribute('data-chambre')); }, CALME ? 0 : 1200);
  });
  var FQ = $('.resa-form [name=qui]'), FM = $('.resa-form [name=mot]');
  if (FQ) FQ.addEventListener('input', function () { R.qui = FQ.value.trim(); note(); });
  if (FM) FM.addEventListener('input', function () { R.mot = FM.value.trim(); note(); });
  function message() {
    var n = nuits(), s = (PRENOM ? 'Bonjour ' + PRENOM : 'Bonjour') + ', je voudrais réserver';
    s += R.ch ? ' ' + (CH ? 'la chambre « ' + R.ch + ' »' : 'le logement « ' + R.ch + ' »') : (CH ? ' une chambre' : ' le gîte');
    if (R.arr && R.dep) s += ' du ' + jourTxt(R.arr) + ' au ' + jourTxt(R.dep) + ' (' + n + ' nuit' + (n > 1 ? 's' : '') + ')';
    else if (R.arr) s += ' à partir du ' + jourTxt(R.arr);
    s += ', pour ' + R.ad + ' adulte' + (R.ad > 1 ? 's' : '') + (R.en ? ' et ' + R.en + ' enfant' + (R.en > 1 ? 's' : '') : '') + '.';
    if (R.mot) s += ' ' + R.mot;
    s += ' Est-ce possible ? Merci !' + (R.qui ? ' ' + R.qui : '');
    return s;
  }
  function note() {
    var nd = $('.note-dates'), nm = $('.note-msg'); if (!nd) return;
    var n = nuits();
    nd.innerHTML = R.arr && R.dep ? '<b>' + n + ' nuit' + (n > 1 ? 's' : '') + '</b> du ' + e(jourTxt(R.arr)) + ' au ' + e(jourTxt(R.dep)) :
      R.arr ? 'Arrivée le ' + e(jourTxt(R.arr)) + ', <span>touchez le jour du départ</span>' : 'Choisissez vos dates';
    var aide = $('.resa .aide'); if (aide) aide.textContent = R.arr && !R.dep ? 'Et maintenant, le jour du départ.' : R.dep ? 'C’est noté. Touchez un autre jour pour recommencer.' : 'Touchez le jour d’arrivée, puis le jour de départ.';
    var cpd = $('.cp-dates .main');
    if (cpd) cpd.textContent = R.arr && R.dep ? 'du ' + R.arr.getDate() + ' ' + MOIS[R.arr.getMonth()] + ' au ' + R.dep.getDate() + ' ' + MOIS[R.dep.getMonth()] : R.arr ? 'à partir du ' + R.arr.getDate() + ' ' + MOIS[R.arr.getMonth()] : 'vos dates ?';
    var cpq = $('.cp-qui');
    if (cpq) cpq.textContent = R.qui ? 'pour ' + R.qui : (n ? n + ' nuit' + (n > 1 ? 's' : '') : '');
    var msg = message();
    nm.textContent = msg;
    var sms = $('.env-sms'), mail = $('.env-mail');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(msg);
    $('.carte-msg').classList.toggle('prete', !!(R.arr && R.dep));
  }
  note(); placerCouverts();

  /* ---------- le volet du propriétaire : le calcul (repris de chambres-hotes--direct-v2) ---------- */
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
    (function pas(t) { var a = Math.min(1, (t - t0) / 450); a = 1 - Math.pow(1 - a, 3); el.textContent = fmt(de + (v - de) * a); if (a < 1) requestAnimationFrame(pas); })(t0);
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
    $('.b-com', VP).style.transform = 'scaleX(' + Math.min(1, taux * 3).toFixed(3) + ')';
    $('.barre', VP).setAttribute('data-taux', String(Math.round(taux * 1000) / 10).replace('.', ',') + ' % du prix des nuits');
    compter($('.c-com', VP), total, euros);
    compter($('.c-nuit', VP), prix * taux, euros);
    compter($('.c-gain', VP), total * dir, euros);
  }

  /* ---------- départ : le Bonjour (la porte s'ouvre sur la lumière du matin), puis la page demandée ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  function entrer() {
    H.classList.add('entree');
    guetter($('#p-' + courante));
    $$('.couv .rv, .couv .ecrit').forEach(function (el, i) { setTimeout(function () { el.classList.add('vu'); }, CALME || FIXE ? 0 : 120 + i * 140); });
  }
  montrer($('#p-' + depart) ? depart : 'accueil');
  function lancer() { ajuster(); mesurer(); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(lancer); else setTimeout(lancer, 300);
  setTimeout(lancer, 900);
  var BJ = $('.bonjour');
  if (H.classList.contains('bonjour-actif')) {
    BJ.classList.add('actif');
    setTimeout(function () { BJ.classList.add('ecrit-1'); }, 200);
    if (!/[?&]tenir/.test(Q)) {
      setTimeout(function () { BJ.classList.add('ouvre'); }, 1350);
      setTimeout(function () { BJ.classList.add('entre'); entrer(); }, 2150);
      setTimeout(function () { BJ.classList.remove('actif', 'ecrit-1', 'ouvre', 'entre'); H.classList.remove('bonjour-actif'); }, 3000);
    }
  } else {
    entrer();
  }
})();
