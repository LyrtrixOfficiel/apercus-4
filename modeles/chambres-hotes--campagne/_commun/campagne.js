/* Chambres d'hôtes et gîtes en direct, DA « La table d'hôtes » (Kazura, refonte du 06/12/2026).
   Le site se lit comme le beau livre de la maison, entre livre de cuisine et magazine de voyage : une couverture photo
   plein cadre avec le nom en très grand et la barre de réservation, un sommaire, des chapitres qui s'ouvrent sur une
   grande photo (les chambres, la table, autour, bon à savoir, réserver). Aucune illustration dessinée : de vraies photos,
   un seul traitement chaud et un peu de grain, de grandes capitales à empattement.
   Ouverture (07/12, 1 à 2,5 s) : le livre fermé, toilé de la couleur de la maison, son nom doré à chaud sur le plat ;
   la couverture s'ouvre et la première page, la photo de la maison, grandit jusqu'à devenir l'accueil.
   D'une page à l'autre, un rideau couleur de la maison porte le chapitre.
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
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
  var ROMAINS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';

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
    /^l[’']/i.test(NOM) ? 'de l’' + NOM.slice(2) : /^(chambres?|gîtes?|maison|domaine|ferme|villa|mas|manoir|moulin|château)/i.test(NOM) ? 'de ' + NOM : 'du ' + NOM;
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


  /* ---------- les photos ---------- */
  var PROPRES = (M.photos || []).map(function (p, i) {
    return { s: p.s, m: p.m || p.s, l: p.l || 1600, h: p.h || 1067, f: p.f || '', petit: !!p.petit, propre: true, i: i };
  });
  var PD = M.pd || {};
  var CACHE = {};
  function px(k) {
    if (!k) return null;
    if (CACHE[k]) return CACHE[k];
    var d = PD[k] || [1600, 1067];
    return (CACHE[k] = { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], f: '', petit: false, propre: false, k: k });
  }
  var PH = M.ph || {};
  function pxs(liste) { return (liste || []).map(px).filter(Boolean); }
  var NP = PROPRES.length;
  /* la couverture : la photo choisie, sinon la première photo en largeur parmi les six premières (une photo en hauteur recadrée en plein écran ne montre qu'un morceau) */
  var COUV = NP ? (M.couv != null && PROPRES[M.couv]) || PROPRES.slice(0, 6).filter(function (p) { return p.l / p.h >= 1.25 && !p.petit; })[0] || PROPRES[0] : px((PH.couv || [])[0]);
  /* les photos de la maison : toutes celles du propriétaire ; s'il en a moins de trois, des photos d'illustration en plus */
  var REPORTAGE = PROPRES.slice();
  if (NP < 3) REPORTAGE = REPORTAGE.concat(pxs(PH.maison).slice(0, Math.max(0, 9 - NP)));
  var ILLUS_CH = pxs(PH.chambres);
  var MATIN = pxs(PH.matin);
  var TABLE = pxs(PH.table);
  var INTER = pxs(PH.interieur);
  var PAYSAGE = pxs(PH.paysage);
  var VILLAGE = pxs(PH.village);
  var DETAILS = pxs(PH.details);
  function ratio(p) { return p ? p.l / p.h : 1.5; }
  /* une photo qui n'a pas encore servi sur la page, prise dans l'ordre des listes données */
  function prendre(vus) {
    for (var a = 1; a < arguments.length; a++) {
      var l = arguments[a] || [];
      for (var i = 0; i < l.length; i++) if (l[i] && vus.indexOf(l[i]) < 0) { vus.push(l[i]); return l[i]; }
    }
    return null;
  }
  var SANS_COUV = REPORTAGE.filter(function (p) { return p !== COUV; });
  /* le point fort de chaque façade de couverture : au téléphone la photo est recadrée en hauteur, on garde la maison dans le cadre */
  var FOYER = { 'facade-02': '30% 62%', 'facade-05': '64% 40%', 'facade-08': '50% 55%', 'facade-09': '30% 50%', 'jardin-10': '52% 60%', 'jardin-11': '40% 50%', 'jardin-12': '42% 55%', 'jardin-13': '50% 55%', 'jardin-14': '42% 60%' };
  function imgCouv(tailles, alt) {
    var h = img(COUV, tailles, alt, true), f = COUV && COUV.k && FOYER[COUV.k];
    return f ? h.replace('<img ', '<img style="object-position:' + f + '" ') : h;
  }

  function img(p, tailles, alt, charge) {
    if (!p) return '';
    var st = p.f ? ' style="filter:' + p.f + ' saturate(.92) sepia(.05)"' : '';
    return '<img src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' ' + Math.max(801, Math.round(p.l)) + 'w" sizes="' + (tailles || '50vw') +
      '" alt="' + e(alt || '') + '"' + (charge ? '' : ' loading="lazy"') + ' decoding="async"' + st + '>';
  }
  /* une photo du livre : un cadre, l'image recadrée dedans, une légende en petites capitales */
  function photo(p, o) {
    o = o || {};
    if (!p) return '';
    var idx = o.vis === false ? -1 : REPORTAGE.indexOf(p);
    var leg = o.leg || '';
    var mention = !p.propre && o.mention !== false;
    return '<figure class="ph rvp ' + (o.c || '') + (p.propre ? ' propre' : ' illus') + '" style="--ar:' + ratio(p).toFixed(3) + (o.style ? ';' + o.style : '') + '"' +
      (idx >= 0 ? ' data-vis="' + idx + '" tabindex="0" role="button" aria-label="Agrandir la photo' + (leg ? ', ' + e(leg) : '') + '"' : '') + '>' +
      '<div class="ph-in">' + img(p, o.tailles, o.alt || leg, o.charge) + '</div>' +
      (leg || mention ? '<figcaption>' + (leg ? '<span>' + e(leg) + '</span>' : '') + (mention ? '<small>photo d’illustration</small>' : '') + '</figcaption>' : '') +
    '</figure>';
  }
  function titreMots(t, c) {
    return '<span class="mots ' + (c || '') + '">' + String(t).split(/(\s+)/).map(function (m, i) {
      if (/^\s+$/.test(m)) return ' ';
      return '<span class="m"><span style="--i:' + i + '">' + e(m) + '</span></span>';
    }).join('') + '</span>';
  }

  /* ---------- les pages ---------- */
  var NOMMAISON = CH ? (NCH === 1 ? 'La chambre' : 'Les chambres') : (LOG.length > 1 ? 'Les gîtes' : 'Le gîte');
  var NOMTABLE = CH ? 'La table' : 'Le séjour';
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', sous: NOM },
    { id: 'maison', nom: NOMMAISON, sous: CH ? 'Entrez, les chambres sont prêtes' : 'Entrez, la maison est prête' },
    { id: 'table', nom: NOMTABLE, sous: CH ? 'Le petit-déjeuner, ' + CHEZ : 'La maison pour vous seuls' },
    { id: 'autour', nom: 'Autour', sous: 'Du plus proche au plus loin' },
    { id: 'pratique', nom: 'Bon à savoir', sous: 'Tout ce qu’on demande avant de venir' },
    { id: 'reserver', nom: 'Réserver', sous: 'Vos nuits, en direct' }
  ];
  function lien(id, txt, cls) { return '<a href="#' + id + '" data-aller="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  function chapitre(i) { return '<span class="chap">Chapitre ' + ROMAINS[i - 1] + '</span>'; }
  /* en bas de chaque page : le chapitre suivant, sa photo, son titre */
  var SUITE_PH = {};
  function suite(i) {
    var j = (i + 1) % PAGES.length, p = PAGES[j], f = SUITE_PH[p.id];
    return '<a class="suite rv" href="#' + p.id + '" data-aller="' + p.id + '">' +
      (f ? '<span class="suite-ph">' + img(f, '(max-width: 760px) 40vw, 22vw') + '</span>' : '') +
      '<span class="suite-t"><span class="suite-n">' + (j ? 'Chapitre suivant, ' + ROMAINS[j - 1] : 'Retour au début') + '</span><b>' + e(p.nom) + '</b><span class="suite-s">' + e(p.sous) + '</span></span>' + FLECHE + '</a>';
  }

  var ARRIVE = CH ? (PRENOM ? PRENOM + ' vous attend pour le petit-déjeuner.' : 'On vous attend pour le petit-déjeuner.') :
    (PRENOM ? PRENOM + ' vous confie la maison.' : 'La maison vous attend.');
  var AUJ = new Date(); AUJ.setHours(0, 0, 0, 0);
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  /* ============ ACCUEIL : la couverture ============ */
  function barre() {
    return '<form class="barre-resa" onsubmit="return false" aria-label="Choisir vos dates">' +
      '<button type="button" class="br-c br-d" data-quand="arr" aria-haspopup="dialog"><span>Arrivée</span><b class="br-val pale">Choisir</b></button>' +
      '<button type="button" class="br-c br-d" data-quand="dep" aria-haspopup="dialog"><span>Départ</span><b class="br-val pale">Choisir</b></button>' +
      '<div class="br-c br-v"><span>Voyageurs</span><div class="br-cpt"><button type="button" data-d="-1" aria-label="Un voyageur de moins">−</button><output>2</output><button type="button" data-d="1" aria-label="Un voyageur de plus">+</button></div></div>' +
      '<button type="submit" class="bt plein br-ok">Demander ces dates ' + FLECHE + '</button>' +
    '</form>';
  }
  function faits() {
    var l = [];
    if (CH && NCH) l.push(pluriel(NCH, 'chambre'));
    if (!CH && M.capa) l.push('jusqu’à ' + M.capa + ' personnes');
    if (!CH && NCH) l.push(pluriel(NCH, 'chambre'));
    if (CH) l.push('petit-déjeuner compris');
    if (M.classement) l.push(nettoie(M.classement));
    if (M.prix) l.push('dès ' + euros(M.prix) + ' la nuit');
    return '<ul class="faits">' + l.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>';
  }
  function pageAccueil() {
    var vus = [COUV];
    var h = '<section class="une une-' + DISP + '" aria-label="Accueil">' +
      '<div class="une-ph">' + imgCouv('100vw', 'La maison, ' + NOM) + (COUV && !COUV.propre ? '<small class="une-note">photo d’illustration</small>' : '') + '</div>' +
      '<div class="une-mots">' +
        '<p class="surtitre">' + e(GENREC + ' à ' + M.ville) + (DANS ? '<span>' + e(DANS) + '</span>' : '') + '</p>' +
        '<h1 class="titre-une"><span class="ajuste" data-vw="' + (DISP === 'b' ? 9.5 : 13) + '" data-vh="' + (DISP === 'c' ? 17 : 23) + '" data-l="2">' + e(TITRE) + '</span></h1>' +
        '<p class="arrive">' + e(ARRIVE) + '</p>' +
        faits() +
      '</div>' +
      barre() +
    '</section>';

    /* le sommaire : une maison où l'on dort, où l'on mange */
    var phCh = prendre(vus, NP >= 3 ? SANS_COUV : [], ILLUS_CH);
    var phTa = prendre(vus, CH ? MATIN : TABLE.concat(INTER));
    var phAu = prendre(vus, PAYSAGE, VILLAGE);
    var phPr = prendre(vus, VILLAGE, DETAILS, INTER);
    var phRe = prendre(vus, NP >= 3 ? SANS_COUV : [], DETAILS, INTER);
    SUITE_PH = { accueil: COUV, maison: phCh, table: phTa, autour: phAu, reserver: phRe, pratique: phPr || VILLAGE[0] || DETAILS[1] };
    var lignes = [
      { id: 'maison', t: NOMMAISON, d: CH ? (NCH ? pluriel(NCH, 'chambre') + ', le linge et le petit-déjeuner compris' : 'Des chambres chez l’habitant, le petit-déjeuner compris') :
        (M.capa ? 'Jusqu’à ' + M.capa + ' personnes' + (NCH ? ', ' + pluriel(NCH, 'chambre') : '') : 'Toute la maison, pour vous seuls'), p: phCh },
      { id: 'table', t: NOMTABLE, d: CH ? 'Le petit-déjeuner, servi à la maison ' + CHEZ : 'La cuisine, la grande table, le jardin', p: phTa },
      { id: 'autour', t: 'Autour', d: AUTOUR[0] ? nettoie(AUTOUR[0][0]) + ', à ' + AUTOUR[0][2] + ' km' : VILLES[0] ? VILLES[0][0] + ', à ' + VILLES[0][1] + ' km' : 'La région, du plus proche au plus loin', p: phAu },
      { id: 'pratique', t: 'Bon à savoir', d: 'L’arrivée, le départ, les tarifs, vos questions', p: phPr },
      { id: 'reserver', t: 'Réserver', d: 'En direct avec ' + HOTE + ', sans frais de réservation', p: phRe }
    ];
    h += '<section class="sommaire">' +
      '<div class="som-tete"><p class="rub">Sommaire</p><h2>' + titreMots(CH ? 'Une maison où l’on dort, où l’on mange.' : 'Une maison pour vous seuls.') + '</h2></div>' +
      '<div class="som-vue" aria-hidden="true">' + lignes.map(function (l, i) { return '<div class="sv' + (i ? '' : ' ici') + '" data-sv="' + i + '">' + img(l.p, '(max-width: 760px) 1px, 34vw') + '</div>'; }).join('') + '</div>' +
      '<ol class="som-l">' + lignes.map(function (l, i) {
        return '<li class="rv" style="--i:' + i + '"><a href="#' + l.id + '" data-aller="' + l.id + '" data-som="' + i + '">' +
          '<span class="som-ph">' + img(l.p, '(max-width: 760px) 92vw, 1px') + '</span>' +
          '<span class="som-n">' + ROMAINS[PAGES.map(function (q) { return q.id; }).indexOf(l.id) - 1] + '</span><span class="som-t">' + e(l.t) + '</span><span class="som-d">' + e(l.d) + '</span><span class="som-p">' + (PAGES.map(function (q) { return q.id; }).indexOf(l.id) + 1) + '</span>' + FLECHE + '</a></li>';
      }).join('') + '</ol>' +
    '</section>';

    /* le mot de la maison : ses mots à lui, mis en page comme l'ouverture d'un livre */
    var tete, corps = '';
    if (DESC.length) {
      var tout = DESC.join(' ');
      var m1 = tout.match(/^(.{40,220}?[.!?])(\s|$)/);
      tete = m1 ? m1[1] : (tout.length > 220 ? tout.slice(0, 200).replace(/\s+\S*$/, '') + '…' : tout);
      var reste = m1 ? tout.slice(m1[1].length).trim() : (tout.length > 220 ? tout : '');
      if (reste) {
        var long = reste.length > 640;
        corps = '<div class="mot-corps' + (long ? ' replie' : '') + '"><p>' + e(reste) + '</p></div>' + (long ? '<button class="lire" type="button" aria-expanded="false">Lire la suite</button>' : '');
      }
    } else {
      tete = CH ? 'Une maison à ' + M.ville + ', des chambres prêtes pour la nuit, et le petit-déjeuner du matin.' :
        'Une maison à ' + M.ville + ', pour vous seuls le temps du séjour : les clés, le calme, et la région à découvrir.';
      corps = '<p class="a-ecrire">Ici, votre mot d’accueil : la maison, son histoire, ce que vos hôtes aiment y trouver.</p>';
    }
    var bref = CH ? [['Chambres', NCH ? String(NCH) : null], ['Petit-déjeuner', 'compris'], ['Linge de maison', 'fourni']] :
      [['Voyageurs', M.capa ? 'jusqu’à ' + M.capa : null], ['Chambres', NCH ? String(NCH) : null], ['La maison', 'pour vous seuls']];
    if (M.classement) bref.push(['Classement', nettoie(M.classement)]);
    bref.push(['Réservation', 'en direct']);
    var phMot = prendre(vus, NP >= 6 ? SANS_COUV : [], INTER, DETAILS);
    h += '<section class="mot">' +
      '<div class="mot-ph">' + photo(phMot, { c: 'haut', leg: CH ? 'chez ' + (PRENOM || 'vos hôtes') : 'la maison', tailles: '(max-width: 760px) 92vw, 30vw', vis: false }) + '</div>' +
      '<div class="mot-txt"><p class="rub">Le mot de la maison</p>' +
        '<p class="mot-tete rv">' + e(tete) + '</p>' + corps +
        (PRENOM ? '<p class="signe rv">' + e(PRENOM) + '</p>' : '') +
        '<dl class="bref rv">' + bref.map(function (b) { return '<div><dt>' + e(b[0]) + '</dt><dd' + (b[1] ? '' : ' class="pale"') + '>' + e(b[1] || 'à préciser') + '</dd></div>'; }).join('') + '</dl>' +
      '</div></section>';

    /* la maison en photos : la mise en page suit le nombre de photos */
    var ap = [];
    SANS_COUV.forEach(function (p) { if (ap.length < 5 && vus.indexOf(p) < 0) ap.push(p); });
    if (ap.length < 2) ap = SANS_COUV.slice(0, 5);
    ap.forEach(function (p) { vus.push(p); });
    var nb = NP >= 3 ? NP : REPORTAGE.length;
    h += '<section class="apercu">' +
      '<div class="ap-tete"><p class="rub">En photos</p><h2>' + titreMots('La maison, comme si vous y étiez.') + '</h2>' +
        '<p class="ap-n">' + (NP >= 3 ? pluriel(NP, 'photo') + ' de la maison' : 'Photos d’illustration, à remplacer par les vôtres') + '</p>' +
        lien('maison', (NP >= 3 ? 'Voir les ' + pluriel(nb, 'photo') : 'Voir ' + NOMMAISON.toLowerCase()) + ' ' + FLECHE, 'bt') + '</div>' +
      '<div class="ap-grille ap-' + ap.length + '">' + ap.map(function (p, i) {
        return photo(p, { c: 'ap' + i, tailles: i ? '(max-width: 760px) 46vw, 24vw' : '(max-width: 760px) 92vw, 46vw', mention: false });
      }).join('') + '</div></section>';

    /* le matin (chambres d'hôtes) ou le séjour (gîte) */
    var phM1 = prendre(vus, CH ? MATIN : TABLE.concat(INTER)), phM2 = prendre(vus, CH ? MATIN : INTER.concat(TABLE), DETAILS);
    h += '<section class="matin">' +
      '<div class="matin-ph">' + photo(phM1, { c: 'plein', tailles: '(max-width: 760px) 100vw, 58vw', vis: false, mention: false }) + '</div>' +
      '<div class="matin-txt">' + chapitre(2) + '<p class="rub">' + e(NOMTABLE) + '</p>' +
        '<h2>' + titreMots(CH ? 'Le petit-déjeuner est compris.' : 'La maison est à vous.') + '</h2>' +
        '<p>' + e(CH ? 'Dans une chambre d’hôtes, le petit-déjeuner fait partie de la nuit : il est servi à la maison, ' + CHEZ + '.' :
          'Un gîte, c’est une maison pour vous seuls : vous arrivez, on vous donne les clés, et vous vivez à votre rythme.') + '</p>' +
        '<p class="a-ecrire">' + e(CH ? 'Ce que vous servez le matin : à vos mots.' : 'Ce que vos voyageurs trouvent en arrivant : à vos mots.') + '</p>' +
        lien('table', (CH ? 'La table' : 'Le séjour') + ' ' + FLECHE, 'bt clair') +
        (phM2 ? '<div class="matin-p2">' + photo(phM2, { tailles: '(max-width: 760px) 40vw, 14vw', vis: false, mention: false }) + '</div>' : '') +
        '<p class="matin-note">photos d’illustration</p>' +
      '</div></section>';

    /* autour : les lieux les plus proches, en grands chiffres */
    var pres = AUTOUR.length ? AUTOUR.slice(0, 4).map(function (a) { return [nettoie(a[0]), a[1], a[2]]; }) : VILLES.slice(0, 3).map(function (v) { return [v[0], 'ville', v[1]]; });
    var phA = prendre(vus, PAYSAGE, VILLAGE);
    h += '<section class="alentours">' +
      '<div class="al-txt"><p class="rub">À deux pas</p><h2>' + titreMots('Autour ' + DE_NOM + '.') + '</h2>' +
        (pres.length ? '<ol class="km-l">' + pres.map(function (a, i) { return '<li class="rv" style="--i:' + i + '"><b>' + a[2] + '<small>km</small></b><span>' + e(a[0]) + '<small>' + e(a[1]) + '</small></span></li>'; }).join('') + '</ol>' :
          '<p>' + e(cap(M.ville) + (DANS ? ', ' + DANS : '') + '.') + '</p>') +
        lien('autour', 'Le carnet de route ' + FLECHE, 'bt') + '</div>' +
      '<div class="al-ph">' + photo(phA, { c: 'haut', leg: 'autour de ' + M.ville, tailles: '(max-width: 760px) 92vw, 44vw', vis: false }) + '</div>' +
    '</section>';

    /* l'appel : réserver ses nuits */
    var phR = prendre(vus, NP >= 4 ? SANS_COUV : [], ILLUS_CH, INTER) || COUV;
    h += '<section class="appel">' +
      '<div class="appel-ph">' + img(phR, '100vw') + '</div>' +
      '<div class="appel-txt"><p class="rub">En direct</p><h2>' + titreMots('Vos nuits, en direct.') + '</h2>' +
        '<p>Choisissez vos dates : la demande part par SMS ou par mail, depuis votre téléphone, et ' + e(HOTE) + ' vous répond. Pas de compte à créer, pas de frais de réservation.</p>' +
        '<div class="actions">' + lien('reserver', 'Choisir mes dates ' + FLECHE, 'bt plein') + (TEL ? '<a class="bt clair" href="tel:' + TEL + '">Appeler, ' + e(TELTXT) + '</a>' : '') + '</div></div>' +
      (!phR.propre ? '<small class="une-note">photo d’illustration</small>' : '') +
    '</section>';
    return h + suite(0);
  }

  /* ============ LES CHAMBRES : chaque chambre, puis toutes les photos ============ */
  function pageMaison() {
    var vus = [];
    var ouv = prendre(vus, NP >= 2 ? SANS_COUV : [], ILLUS_CH, [COUV]);
    var h = '<header class="ouv-ch">' +
      '<div class="oc-mots">' + chapitre(1) + '<h1>' + titreMots(NOMMAISON) + '</h1>' +
        '<p class="chapo">' + e(CH ? (NCH ? pluriel(NCH, 'chambre') + ' ' : 'Des chambres ') + 'chez l’habitant, à ' + M.ville + '. Le petit-déjeuner est compris, servi à la maison, et le linge de maison est fourni.' :
          'Un gîte à ' + M.ville + (M.capa ? ', pour ' + M.capa + ' personnes' : '') + '. Toute la maison pour vous, le temps du séjour.') + '</p></div>' +
      '<div class="oc-ph">' + photo(ouv, { c: 'large', tailles: '100vw', charge: true }) + '</div></header>';

    /* les chambres, une par une : jamais deux fois la même photo */
    var pieces = [];
    if (LOG.length) pieces = LOG;
    else if (CH) for (var i = 1; i <= Math.min(NCH || 2, 6); i++) pieces.push('Chambre ' + i);
    var source = (NP >= 3 ? SANS_COUV : []).concat(ILLUS_CH);
    if (pieces.length) {
      h += '<section class="pieces"><div class="pieces-tete"><p class="rub">' + (CH ? 'Les chambres' : 'Les logements') + '</p>' +
        '<h2>' + titreMots(CH ? (pieces.length > 1 ? pluriel(pieces.length, 'chambre') + ', une clé chacune.' : 'Une chambre, sa clé.') : pluriel(pieces.length, 'logement') + '.') + '</h2>' +
        (!LOG.length ? '<p class="a-ecrire">Le nom de chaque chambre, ses lits, sa salle d’eau : à vos mots.</p>' : '') + '</div>';
      h += pieces.map(function (n, i) {
        var p = prendre(vus, source) || source[i % Math.max(1, source.length)];
        return '<article class="piece' + (i % 2 ? ' inverse' : '') + '">' +
          '<div class="piece-ph">' + photo(p, { leg: n, tailles: '(max-width: 760px) 92vw, 54vw' }) + '</div>' +
          '<div class="piece-txt rv"><p class="piece-n">' + (CH ? 'Chambre ' : 'Logement ') + (i + 1) + ' sur ' + pieces.length + '</p>' +
            '<h3>' + e(n) + '</h3>' +
            '<dl>' + (CH ? '<div><dt>Le linge</dt><dd>fourni</dd></div><div><dt>Le matin</dt><dd>petit-déjeuner compris</dd></div>' :
              '<div><dt>Couchages</dt><dd class="pale">à préciser</dd></div>') +
            '<div><dt>La nuit</dt><dd' + (M.prix ? '>dès ' + euros(M.prix) : ' class="pale">votre prix') + '</dd></div></dl>' +
            '<button type="button" class="bt plein" data-chambre="' + e(n) + '" data-ph="' + e(p ? (p.k || p.s) : '') + '">Demander ' + (CH ? 'cette chambre' : 'ce logement') + ' ' + FLECHE + '</button></div>' +
        '</article>';
      }).join('') + '</section>';
    } else {
      var spec = [];
      if (M.capa) spec.push(['Voyageurs', 'jusqu’à ' + M.capa]);
      if (NCH) spec.push(['Chambres', String(NCH)]);
      if (M.classement) spec.push(['Classement', nettoie(M.classement)]);
      var pg = prendre(vus, source, [COUV]);
      h += '<section class="pieces"><article class="piece"><div class="piece-ph">' + photo(pg, { leg: 'le gîte', tailles: '(max-width: 760px) 92vw, 54vw' }) + '</div>' +
        '<div class="piece-txt rv"><p class="piece-n">Le gîte</p><h3>' + e(GENERIQUE ? 'Le gîte' : NOM) + '</h3><dl>' +
        (spec.length ? spec.map(function (s) { return '<div><dt>' + e(s[0]) + '</dt><dd>' + e(s[1]) + '</dd></div>'; }).join('') :
          '<div><dt>Voyageurs</dt><dd class="pale">à préciser</dd></div><div><dt>Chambres</dt><dd class="pale">à préciser</dd></div>') +
        '<div><dt>La nuit</dt><dd' + (M.prix ? '>dès ' + euros(M.prix) : ' class="pale">votre prix') + '</dd></div></dl>' +
        lien('reserver', 'Demander mes dates ' + FLECHE, 'bt plein') + '</div></article></section>';
    }

    /* toutes les photos : des rangées justifiées, qui s'adaptent au nombre et au format de chaque photo */
    var gal = NP >= 3 ? PROPRES : REPORTAGE;
    var cl = gal.length <= 4 ? 'peu' : gal.length <= 12 ? 'moyen' : 'beaucoup';
    h += '<section class="galerie g-' + cl + '"><div class="gal-tete"><p class="rub">Toutes les photos</p>' +
      '<h2>' + titreMots(NP >= 3 ? (NP > 1 ? 'Les ' + NP + ' photos de la maison.' : 'La maison.') : 'La maison, en images.') + '</h2>' +
      '<p class="petit">' + (NP >= 3 ? 'Touchez une photo pour l’agrandir.' : 'Photos d’illustration, à remplacer par les vôtres : votre site montre autant de photos que vous en avez.') + '</p></div>' +
      '<div class="gal-rangs">' + gal.map(function (p, i) {
        return photo(p, { c: 'g', tailles: '(max-width: 760px) 50vw, 26vw', mention: false, style: '--k:' + (i % 8) });
      }).join('') + '<i class="gal-fin" aria-hidden="true"></i></div></section>';

    /* le confort */
    h += '<section class="confort"><div class="conf-tete"><p class="rub">Dans la maison</p><h2>' + titreMots(CH ? 'Compris dans la nuit.' : 'Tout est prêt.') + '</h2>' +
      (CH ? '<p>Comme dans toute chambre d’hôtes : <b>le petit-déjeuner</b> et <b>le linge de maison</b>. Le reste, demandez-le à ' + e(HOTE) + ' en réservant.</p>' :
        '<p>Ce qui est fourni (draps, serviettes, ménage) se précise avec ' + e(HOTE) + ' en réservant.</p>') + '</div>' +
      '<ul class="conf-l' + (EQ.length ? '' : ' vides') + '">' + (EQ.length ? EQ : ['Wifi ?', 'Jardin ?', 'Parking ?', 'Animaux ?']).map(function (m, i) {
        return '<li class="rv" style="--i:' + i + '">' + e(m) + '</li>';
      }).join('') + '</ul>' + (EQ.length ? '' : '<p class="a-ecrire">Ce que vos hôtes trouveront chez vous, en quelques mots.</p>') + '</section>';
    return h + suite(1);
  }

  /* ============ LA TABLE (chambres d'hôtes) ou LE SÉJOUR (gîte) ============ */
  function pageTable() {
    var vus = [];
    var o = prendre(vus, CH ? MATIN : TABLE.concat(INTER));
    var h = '<header class="ouv-photo">' + '<div class="op-ph">' + img(o, '100vw', '', true) + '</div>' +
      '<div class="op-mots">' + chapitre(2) + '<h1>' + titreMots(NOMTABLE) + '</h1><p class="arrive">' + e(PAGES[2].sous) + '</p></div>' +
      '<small class="une-note">photo d’illustration</small></header>';
    if (CH) {
      var plats = [['Les boissons chaudes', 'café, thé, chocolat'], ['Le pain et les viennoiseries', 'du boulanger du village ?'], ['Le beurre, les confitures', 'maison ?'],
        ['Les fruits, les jus', 'de saison'], ['Ce qui vient du coin', 'fromage, miel, œufs de la ferme ?']];
      var g = prendre(vus, MATIN, TABLE), d = prendre(vus, MATIN, TABLE);
      h += '<section class="menu-matin">' +
        '<div class="mm-ph mm-g">' + photo(g, { tailles: '(max-width: 760px) 46vw, 22vw', vis: false, mention: false }) + '</div>' +
        '<div class="carte-menu rv"><p class="rub">Le menu du matin</p><h2>Le petit-<wbr>déjeuner</h2><p class="cm-ex">Un exemple, à remplacer par le vôtre</p>' +
          '<ul>' + plats.map(function (p) { return '<li><b>' + e(p[0]) + '</b><i>' + e(p[1]) + '</i></li>'; }).join('') + '</ul>' +
          '<p class="cm-h">Servi de <span class="pale">… h</span> à <span class="pale">… h</span>, à la maison ou dehors s’il fait beau</p></div>' +
        '<div class="mm-ph mm-d">' + photo(d, { tailles: '(max-width: 760px) 46vw, 22vw', vis: false, mention: false }) + '</div>' +
        '<p class="mm-note">photos d’illustration</p></section>';
      var s = prendre(vus, TABLE, MATIN);
      h += '<section class="soir">' +
        '<div class="soir-ph">' + photo(s, { c: 'haut', leg: 'le soir', tailles: '(max-width: 760px) 92vw, 50vw', vis: false }) + '</div>' +
        '<div class="soir-txt"><p class="rub">Le soir</p><h2>' + titreMots('La table d’hôtes ?') + '</h2>' +
          '<p>Le dîner à la table de la maison, avec les autres hôtes, se réserve en même temps que la chambre, là où il est proposé.</p>' +
          '<p class="a-ecrire">Si vous le proposez : vos soirs, votre menu, votre prix. Sinon : vos adresses pour dîner près d’ici.</p>' +
          lien('reserver', 'Réserver la chambre ' + FLECHE, 'bt') + '</div></section>';
    } else {
      var lst = [['La cuisine', 'pour vous, le temps du séjour'], ['La grande table', 'pour les repas à la maison'], ['Le linge', 'fourni ? à préciser'], ['Le ménage', 'compris ? à préciser']];
      var g2 = prendre(vus, INTER, TABLE), d2 = prendre(vus, TABLE, INTER, DETAILS);
      h += '<section class="menu-matin">' +
        '<div class="mm-ph mm-g">' + photo(g2, { tailles: '(max-width: 760px) 46vw, 22vw', vis: false, mention: false }) + '</div>' +
        '<div class="carte-menu rv"><p class="rub">À l’arrivée</p><h2>Ce qui vous attend</h2><p class="cm-ex">À compléter avec ' + e(HOTE) + '</p>' +
          '<ul>' + lst.map(function (p) { return '<li><b>' + e(p[0]) + '</b><i>' + e(p[1]) + '</i></li>'; }).join('') + '</ul>' +
          '<p class="cm-h">Arrivée à partir de <span class="pale">… h</span>, départ avant <span class="pale">… h</span></p></div>' +
        '<div class="mm-ph mm-d">' + photo(d2, { tailles: '(max-width: 760px) 46vw, 22vw', vis: false, mention: false }) + '</div>' +
        '<p class="mm-note">photos d’illustration</p></section>';
      var s2 = prendre(vus, TABLE, INTER, MATIN);
      h += '<section class="soir">' +
        '<div class="soir-ph">' + photo(s2, { c: 'haut', leg: 'à la maison', tailles: '(max-width: 760px) 92vw, 50vw', vis: false }) + '</div>' +
        '<div class="soir-txt"><p class="rub">Les repas</p><h2>' + titreMots('On vit à son rythme.') + '</h2>' +
          '<p>Les courses au marché, le dîner à la maison, le café dehors : un gîte se vit comme chez soi.</p>' +
          '<p class="a-ecrire">Le jour du marché, la boulangerie, la ferme d’à côté : vos adresses, à vos mots.</p>' +
          lien('reserver', 'Réserver le gîte ' + FLECHE, 'bt') + '</div></section>';
    }
    var trio = [prendre(vus, TABLE, MATIN, DETAILS), prendre(vus, DETAILS, TABLE), prendre(vus, MATIN, TABLE, DETAILS)].filter(Boolean);
    h += '<section class="trio"><p class="rub">' + (CH ? 'Le matin, chez ' + (PRENOM || 'vos hôtes') : 'La maison au quotidien') + '</p>' +
      '<div class="trio-l">' + trio.map(function (p, i) { return photo(p, { c: 't' + i, tailles: '(max-width: 760px) 80vw, 30vw', vis: false, mention: false }); }).join('') + '</div>' +
      '<p class="petit centre">Photos d’illustration : votre site montrera votre table, votre maison.</p></section>';
    return h + suite(2);
  }

  /* ============ AUTOUR : le carnet de route ============ */
  function pageAutour() {
    var vus = [];
    var o = prendre(vus, PAYSAGE, VILLAGE);
    var h = '<header class="ouv-photo">' + '<div class="op-ph">' + img(o, '100vw', '', true) + '</div>' +
      '<div class="op-mots">' + chapitre(3) + '<h1>' + titreMots('Autour') + '</h1><p class="arrive">' + e(cap(M.ville) + (DANS ? ', ' + DANS : '')) + '</p></div>' +
      '<small class="une-note">photo d’illustration</small></header>';
    if (AUTOUR.length) {
      h += '<section class="route"><div class="route-tete"><p class="rub">Le carnet de route</p><h2>' + titreMots('Du plus proche au plus loin.') + '</h2>' +
        '<p class="petit">Distances à vol d’oiseau depuis la maison.</p></div><ol class="route-l">' + AUTOUR.slice(0, 8).map(function (a, i) {
          return '<li class="rv" style="--i:' + (i % 4) + '"><b class="km">' + a[2] + '<small>km</small></b><span class="lieu">' + e(nettoie(a[0])) + '</span><span class="type">' + e(a[1]) + '</span></li>';
        }).join('') + '</ol></section>';
    }
    var v1 = prendre(vus, VILLAGE, PAYSAGE), v2 = prendre(vus, PAYSAGE, VILLAGE);
    h += '<section class="adresses">' +
      '<div class="adr-ph">' + photo(v1, { c: 'a1', leg: 'au village', tailles: '(max-width: 760px) 60vw, 26vw', vis: false }) + photo(v2, { c: 'a2', leg: 'en chemin', tailles: '(max-width: 760px) 50vw, 18vw', vis: false }) + '</div>' +
      '<div class="adr-txt"><p class="rub">Les adresses de ' + e(PRENOM || 'la maison') + '</p><h2>' + titreMots('Ce qu’on ne trouve pas dans les guides.') + '</h2>' +
        '<dl class="adr-l">' + [['Le marché', 'le jour, la place'], ['La table du soir', 'votre adresse préférée'], ['La balade', 'le chemin à ne pas manquer'], ['Pour la pluie', 'le musée, la cave, l’atelier']].map(function (a, i) {
          return '<div class="rv" style="--i:' + i + '"><dt>' + e(a[0]) + '</dt><dd class="pale">' + e(a[1]) + '</dd></div>';
        }).join('') + '</dl><p class="petit">Vos adresses, écrites par vous : vos voyageurs les adorent.</p></div></section>';
    if (VILLES.length) {
      h += '<section class="villes"><p class="rub">Les villes proches</p><ul>' + VILLES.slice(0, 4).map(function (v, i) {
        return '<li class="rv" style="--i:' + i + '"><span>' + e(v[0]) + '</span><b>' + v[1] + '<small> km</small></b></li>';
      }).join('') + '</ul></section>';
    }
    return h + suite(3);
  }

  /* ============ BON À SAVOIR ============ */
  function pagePratique() {
    var tarifs = CH ? [['La nuit pour deux', 'petit-déjeuner compris'], ['Une personne seule', 'la nuit'], ['Personne en plus', 'lit d’appoint, enfant'], ['Table d’hôtes', 'le dîner, sur réservation']] :
      [['La nuit', 'hors saison'], ['La semaine', 'en été'], ['Le week-end', 'deux nuits'], ['Le ménage', 'en fin de séjour']];
    var h = '<header class="ouv-typo">' + chapitre(4) + '<h1>' + titreMots('Bon à savoir.') + '</h1>' +
      '<div class="ot-faits">' + [['Arrivée', 'à partir de', '… h'], ['Départ', 'avant', '… h'], [CH ? 'Petit-déjeuner' : 'La maison', '', CH ? 'compris' : 'pour vous seuls']].map(function (x, i) {
        return '<p class="rv" style="--i:' + i + '"><span>' + e(x[0]) + '</span><b' + (/…/.test(x[2]) ? ' class="pale"' : '') + '>' + (x[1] ? '<small>' + e(x[1]) + '</small> ' : '') + e(x[2]) + '</b></p>';
      }).join('') + '</div></header>';
    var phT = prendre([], DETAILS.slice(1), MATIN.slice(2), VILLAGE.slice(1));
    h += '<section class="tarifs"><div class="carte-prix rv"><p class="rub">Les tarifs</p><h2>' + (M.prix ? 'Dès ' + euros(M.prix) + ' la nuit' : 'Vos tarifs ici') + '</h2>' +
      '<dl>' + tarifs.map(function (t) {
        var vrai = M.prix && /nuit pour deux|^La nuit$/.test(t[0]);
        return '<div><dt>' + e(t[0]) + '<small>' + e(t[1]) + '</small></dt><dd' + (vrai ? '' : ' class="pale"') + '>' + (vrai ? euros(M.prix) : 'votre prix') + '</dd></div>';
      }).join('') + '<div><dt>Taxe de séjour<small>par personne et par nuit</small></dt><dd>selon la commune</dd></div></dl>' +
      '<p class="petit">En direct : le prix de ' + e(HOTE) + ', sans frais de réservation ajoutés.</p></div>' +
      '<div class="tarifs-ph">' + photo(phT, { c: 'haut', tailles: '(max-width: 760px) 80vw, 30vw', vis: false }) + '</div></section>';
    var faq = [
      ['Comment réserver ?', 'Choisissez vos dates sur la page Réserver : votre demande part par SMS ou par mail, depuis votre téléphone. ' + HOTEC + ' vous répond pour confirmer.'],
      ['Faut-il payer en ligne ?', 'Non. Rien n’est payé sur ce site : le règlement se convient directement avec ' + HOTE + '.'],
      ['Les animaux sont-ils acceptés ?', EQ.some(function (x) { return /animau/i.test(x); }) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre message, ' + HOTE + ' vous dira.'],
      [CH ? 'Le petit-déjeuner est-il compris ?' : 'Le linge est-il fourni ?', CH ? 'Oui, comme dans toute chambre d’hôtes, il est compris dans la nuit et servi à la maison.' : 'Dites-le dans votre demande : ' + HOTE + ' vous précisera ce qui est fourni.'],
      ['Peut-on arriver tard ?', 'Prévenez simplement de votre heure d’arrivée dans votre message.'],
      ['Et si je dois annuler ?', 'Les conditions sont celles de ' + HOTE + ' : demandez-les en réservant.']
    ];
    h += '<section class="faq"><div class="faq-tete"><p class="rub">Les questions des voyageurs</p><h2>' + titreMots('On vous répond.') + '</h2></div><div class="faq-l">' + faq.map(function (q, i) {
      return '<details class="rv"' + (i === 0 ? ' open' : '') + '><summary><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></summary><div class="faq-r"><p>' + e(q[1]) + '</p></div></details>';
    }).join('') + '</div></section>';
    var adr = nettoie(M.adr);
    var dest = M.lat && M.lon ? M.lat + ',' + M.lon : encodeURIComponent((adr ? adr + ', ' : '') + (M.cp || '') + ' ' + M.ville);
    h += '<section class="venir"><div class="venir-adr rv"><p class="rub">Venir</p>' +
      '<p class="adr-gros">' + e(GENERIQUE ? GENREC : NOM) + (adr ? '<br>' + e(adr) : '') + '<br>' + e(((M.cp || '') + ' ' + M.ville).trim()) + '</p>' +
      (M.lat ? '<p class="petit">GPS ' + Number(M.lat).toFixed(5) + ', ' + Number(M.lon).toFixed(5) + '</p>' : '') +
      '<div class="actions"><a class="bt plein" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + dest + '" target="_blank" rel="noopener">Itinéraire ' + FLECHE + '</a>' +
      '<a class="bt" href="https://waze.com/ul?' + (M.lat ? 'll=' + M.lat + ',' + M.lon : 'q=' + dest) + '&amp;navigate=yes" target="_blank" rel="noopener">Waze</a></div></div>' +
      (VILLES.length ? '<ul class="venir-l">' + VILLES.slice(0, 3).map(function (v, i) { return '<li class="rv" style="--i:' + i + '"><span>depuis ' + e(v[0]) + '</span><b>' + v[1] + ' km</b></li>'; }).join('') + '</ul>' : '') +
    '</section>';
    return h + suite(4);
  }

  /* ============ RÉSERVER : votre séjour se compose ============ */
  var PIECES = LOG.length ? LOG : (CH && NCH > 1 ? Array.apply(null, { length: Math.min(NCH, 6) }).map(function (x, i) { return 'Chambre ' + (i + 1); }) : []);
  var PIECES_PH = (function () {
    var vus = [], src = (NP >= 3 ? SANS_COUV : []).concat(ILLUS_CH);
    return PIECES.map(function (n, i) { return prendre(vus, src) || src[i % Math.max(1, src.length)]; });
  })();
  function pageReserver() {
    var h = '<section class="resa">' +
      '<div class="resa-g"><div class="sejour">' +
        '<div class="sej-ph">' + img(COUV, '(max-width: 760px) 100vw, 46vw', '', false) + '</div>' +
        '<div class="sej-txt">' + chapitre(5) + '<p class="sej-r">Votre séjour ' + e(CHEZ) + '</p>' +
          '<p class="sej-dates">Vos dates ?</p><p class="sej-qui">2 adultes</p><p class="sej-ch"></p></div>' +
      '</div></div>' +
      '<form class="resa-form" novalidate onsubmit="return false">' +
        '<div class="resa-tete"><h1>' + titreMots('Réserver en direct.') + '</h1><p>Choisissez vos dates, dites combien vous serez : la demande s’écrit toute seule, et vous l’envoyez à ' + e(HOTE) + ' depuis votre téléphone.</p></div>' +
        '<fieldset class="bloc"><legend><span>1</span>Vos dates</legend>' +
          '<p class="aide" aria-live="polite">Touchez le jour d’arrivée, puis le jour de départ.</p>' +
          '<div class="cal" role="group" aria-label="Calendrier"></div>' +
        '</fieldset>' +
        '<fieldset class="bloc"><legend><span>2</span>Vous serez</legend>' +
          '<div class="compteurs">' +
            '<div class="cpt" data-cpt="adultes"><span>Adultes</span><button type="button" data-d="-1" aria-label="Un adulte de moins">−</button><output>2</output><button type="button" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
            '<div class="cpt" data-cpt="enfants"><span>Enfants</span><button type="button" data-d="-1" aria-label="Un enfant de moins">−</button><output>0</output><button type="button" data-d="1" aria-label="Un enfant de plus">+</button></div>' +
          '</div>' +
          (PIECES.length ? '<p class="sous">' + (CH ? 'La chambre' : 'Le logement') + '</p><div class="choix-ch" role="radiogroup" aria-label="' + (CH ? 'Chambre' : 'Logement') + '">' +
            '<button type="button" role="radio" aria-checked="true" data-ch="" data-i="-1"><span class="cc-ph cc-tout">' + PIECES_PH.slice(0, 4).map(function (f) { return img(f, '60px'); }).join('') + '</span>Peu importe</button>' +
            PIECES.map(function (n, i) { return '<button type="button" role="radio" aria-checked="false" data-ch="' + e(n) + '" data-i="' + i + '"><span class="cc-ph">' + img(PIECES_PH[i], '120px') + '</span>' + e(n) + '</button>'; }).join('') + '</div>' : '') +
        '</fieldset>' +
        '<fieldset class="bloc"><legend><span>3</span>Un mot</legend>' +
          '<label class="champ"><span>Votre prénom</span><input type="text" name="qui" autocomplete="given-name" placeholder="Camille"></label>' +
          '<label class="champ"><span>Votre message</span><textarea name="mot" rows="3" placeholder="Nous arrivons vers 18 h, avec un chien…"></textarea></label>' +
        '</fieldset>' +
        '<div class="carte-msg" aria-live="polite">' +
          '<p class="rub">Votre demande</p>' +
          '<p class="note-msg"></p>' +
          '<div class="envoi">' +
            (MOBILE ? '<a class="bt plein env-sms" href="#">Envoyer par SMS ' + FLECHE + '</a>' : '') +
            (MAIL ? '<a class="bt env-mail" href="#">Envoyer par mail</a>' : '') +
            (TEL ? '<a class="bt env-tel" href="tel:' + TEL + '">Appeler, ' + e(TELTXT) + '</a>' : '') +
          '</div>' +
          '<p class="petit">Rien n’est payé ni envoyé tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même. ' + e(HOTEC) + ' vous répond pour confirmer.</p>' +
        '</div>' +
      '</form>' +
    '</section>';
    return h;
  }

  /* ============ le pied ============ */
  function pied() {
    var noms = (M.credits || []).map(function (n) { return String(n).replace(/[^\p{L}\p{N}\s.,'’&-]/gu, '').replace(/\s+/g, ' ').trim(); }).filter(Boolean);
    return '<footer class="pied">' +
      '<div class="pied-haut"><p class="pied-nom">' + e(NOM) + '</p><p class="pied-ou">' + e(GENREC + ' à ' + M.ville) + (DANS ? ', ' + e(DANS) : '') + '</p></div>' +
      '<div class="pied-in">' +
        '<div class="pied-c"><p class="rub">Écrire, appeler</p>' + (TEL ? '<a href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') + lien('reserver', 'Réserver en direct') + '</div>' +
        '<nav class="pied-c" aria-label="Pages"><p class="rub">Le livre de la maison</p>' + PAGES.map(function (p, i) { return lien(p.id, (i ? ROMAINS[i - 1] + '. ' : '') + e(p.nom)); }).join('') + '</nav>' +
        '<div class="pied-c pied-plus"><p class="rub">Votre site peut avoir autant de pages que vous voulez</p>' +
          '<ul>' + ['une page par chambre', 'la table d’hôtes et ses menus', 'le livre d’or', 'les bons cadeaux', 'les séjours à thème', 'les recettes du petit-déjeuner', 'en anglais et en allemand', 'la maison au fil des saisons'].map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="pied-bas">' +
        '<p class="credits">' + (noms.length ? 'Photos d’illustration : ' + e(noms.join(', ')) + ' (Pexels), à remplacer par les vôtres.' : '') +
        (NP && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + '</p>' +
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
  var CORPS = {
    accueil: pageAccueil(), maison: pageMaison(), table: pageTable(), autour: pageAutour(), pratique: pagePratique(), reserver: pageReserver()
  };
  var tete = '<header class="tete">' +
    '<a class="marque" href="#accueil" data-aller="accueil"><b>' + e(NOM) + '</b><small>' + e(GENERIQUE ? (DANS || M.ville) : GENRE + ' à ' + M.ville) + '</small></a>' +
    '<nav class="menu" aria-label="Menu principal">' + PAGES.slice(1, 5).map(function (p) { return lien(p.id, e(p.nom)); }).join('') + '</nav>' +
    '<a class="bt plein tete-resa" href="#reserver" data-aller="reserver">Réserver</a>' +
    '<button type="button" class="bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button>' +
  '</header>';
  var menuTel = '<div id="menu-tel" class="menu-tel" hidden><nav aria-label="Menu">' +
    PAGES.map(function (p, i) {
      var f = SUITE_PH[p.id];
      return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="--i:' + i + '"><span class="mt-ph">' + (f ? img(f, '80px') : '') + '</span><span class="mt-t"><small>' + (i ? 'Chapitre ' + ROMAINS[i - 1] : 'La couverture') + '</small>' + e(p.nom) + '</span></a>';
    }).join('') +
    (TEL ? '<a class="mt-tel" href="tel:' + TEL + '" style="--i:6">Appeler, ' + e(TELTXT) + '</a>' : '') + '</nav></div>';
  /* le rideau des changements de page : la couleur de la maison monte, le chapitre s'écrit, puis on le retire */
  var rideau = '<div class="rideau" aria-hidden="true"><div class="rid-in"><div class="rid-ph"></div><p class="rid-n"></p><p class="rid-t"></p><p class="rid-s"></p></div></div>';
  var vis = '<div class="vis" role="dialog" aria-modal="true" aria-label="Photos" hidden><figure class="vis-ph"><img alt=""><figcaption class="vis-n"></figcaption></figure>' +
    '<button type="button" class="vis-f" aria-label="Fermer">×</button><button type="button" class="vis-p" aria-label="Photo précédente">‹</button><button type="button" class="vis-s" aria-label="Photo suivante">›</button></div>';

  /* l'ouverture (10/12) : la couverture du livre, toilée de la couleur de la maison, vue de face et plein écran, le nom doré
     sur le plat ; elle s'ouvre d'un seul mouvement sur son dos (à gauche), en 3D, et découvre l'accueil dessous */
  var ouverture = '<div class="ov" aria-hidden="true"><div class="ov-ombre"></div><div class="ov-couv"><div class="ov-plat">' +
    '<p class="ov-nom">' + String(TITRE).split(/\s+/).map(function (m, i) { return '<span style="--i:' + i + '">' + e(m) + '</span>'; }).join(' ') + '</p>' +
    '<i class="ov-filet"></i><p class="ov-sous">' + e(GENREC + ' à ' + M.ville) + '</p></div><i class="ov-reflet"></i></div></div>';

  D.body.innerHTML = (SANSBANDE ? '' : bande() + voletProprio()) + tete + menuTel +
    '<main id="site">' + PAGES.map(function (p, i) {
      return '<section class="page" id="p-' + p.id + '" data-page="' + p.id + '"' + (i ? ' hidden' : '') + '>' + CORPS[p.id] + '<p class="folio" aria-hidden="true"><span>' + e(NOM) + '</span><span>' + (i ? 'Chapitre ' + ROMAINS[i - 1] + ', ' : '') + e(p.nom) + '</span><span class="folio-n">' + (i + 1) + '</span></p></section>';
    }).join('') + '</main>' + pied() + rideau + ouverture + vis;
  /* 10/12 : jamais de « ? », « ! », « : » ou « ; » seul en début de ligne : espace insécable devant */
  (function () {
    var tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      if (/\s[?!:;»]/.test(n.nodeValue) || /«\s/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/[ 	]+([?!:;»])/g, ' $1').replace(/«[ 	]+/g, '« ');
    }
  })();
  if (SANSBANDE) H.classList.add('sansbande');
  D.title = M.titre || (NOM + ', ' + GENRE + ' à ' + M.ville);

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (W.Lenis && !CALME && !FIXE) lenis = new W.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  function raf(t) { if (lenis) lenis.raf(t); requestAnimationFrame(raf); }
  if (lenis) requestAnimationFrame(raf);

  /* ---------- apparitions : les photos se découvrent, les titres montent ---------- */
  var vigie = 'IntersectionObserver' in W ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); vigie.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }) : null;
  function guetter(racine) {
    $$('.rv, .rvp, .mots, h1, .km-l, .route-l', racine).forEach(function (el) {
      if (el.closest('.une') && !H.classList.contains('entree')) return;   /* la couverture attend la fin de l'ouverture */
      if (vigie && !CALME && !FIXE) vigie.observe(el); else el.classList.add('vu');
    });
  }

  /* ---------- titres ajustés à leur cadre (mesurés une fois, jamais au défilement) ---------- */
  function ajuster() {
    $$('.ajuste').forEach(function (el) {
      var bloc = el.parentNode, dispo = bloc.clientWidth;
      if (!dispo) return;
      var max = Math.min(W.innerWidth * (+el.getAttribute('data-vw') || 12) / 100, W.innerHeight * (+el.getAttribute('data-vh') || 22) / 100, 260);
      if (W.innerWidth < 761) max = Math.min(W.innerWidth * 0.2, 96);
      var lignes = +el.getAttribute('data-l') || 2, t = max, garde = 0;
      el.style.fontSize = t + 'px';
      while (t > 28 && garde++ < 60 && (el.scrollWidth > dispo + 1 || el.offsetHeight > t * 1.02 * lignes + 4 || motTropLong(el, dispo))) {
        t = Math.max(28, t * 0.95); el.style.fontSize = t + 'px';
      }
    });
  }
  function motTropLong(el, dispo) {
    if (!el._mot) el._mot = el.textContent.split(/\s+/).sort(function (a, b) { return b.length - a.length; })[0] || '';
    var s = D.createElement('span'); s.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit;letter-spacing:inherit';
    s.textContent = el._mot; el.appendChild(s); var w = s.offsetWidth; el.removeChild(s);
    return w > dispo;
  }

  /* ---------- toutes les photos : rangées justifiées, toutes pleines (partage linéaire, aucun trou, aucune photo géante) ---------- */
  function justifier() {
    $$('.gal-rangs').forEach(function (g) {
      if (g.closest('.page').hidden) return;
      $$('.gal-br', g).forEach(function (b) { b.parentNode.removeChild(b); });
      var it = $$('.ph', g), n = it.length; if (!n) return;
      var ar = it.map(function (x) { return parseFloat(x.style.getPropertyValue('--ar')) || 1.5; });
      var lw = g.clientWidth, rh = W.innerWidth < 761 ? 150 : Math.min(420, Math.max(240, W.innerHeight * (n > 12 ? .36 : .46)));
      var somme = ar.reduce(function (a, b) { return a + b; }, 0);
      var k = Math.max(1, Math.min(n, Math.round(somme * rh / lw)));
      /* découpe en k rangées contiguës dont les sommes de formats sont les plus égales possible */
      var cible = somme / k, cout = [], choix = [], pre = [0];
      for (var i = 0; i < n; i++) pre.push(pre[i] + ar[i]);
      for (var r = 0; r <= k; r++) { cout.push([]); choix.push([]); for (var j = 0; j <= n; j++) cout[r].push(Infinity); }
      cout[0][0] = 0;
      for (r = 1; r <= k; r++) for (j = r; j <= n; j++) for (i = r - 1; i < j; i++) {
        var s = pre[j] - pre[i], c = cout[r - 1][i] + (s - cible) * (s - cible);
        if (c < cout[r][j]) { cout[r][j] = c; choix[r][j] = i; }
      }
      var coupes = [], fin = n;
      for (r = k; r > 0; r--) { var deb = choix[r][fin]; coupes.unshift(deb); fin = deb; }
      coupes.slice(1).forEach(function (c) { var b = D.createElement('i'); b.className = 'gal-br'; b.setAttribute('aria-hidden', 'true'); g.insertBefore(b, it[c]); });
    });
  }

  /* ---------- le rideau : changements de page ---------- */
  var RID = $('.rideau'), RN = $('.rid-n'), RT = $('.rid-t'), RS = $('.rid-s'), RP = $('.rid-ph');
  function rideauPasse(p, i, auMilieu, fin) {
    RN.textContent = i ? 'Chapitre ' + ROMAINS[i - 1] : 'La couverture';
    RT.textContent = p.nom; RS.textContent = p.sous;
    var f = SUITE_PH[p.id]; RP.innerHTML = f ? img(f, '(max-width: 760px) 60vw, 26vw', '', true) : '';
    RID.classList.remove('sort', 'entre');
    RID.classList.add('actif');
    void RID.offsetWidth;
    RID.classList.add('entre');
    setTimeout(function () {
      auMilieu();
      setTimeout(function () {
        RID.classList.add('sort');
        setTimeout(function () { RID.classList.remove('actif', 'entre', 'sort'); if (fin) fin(); }, 620);
      }, 380);
    }, 640);
  }

  /* ---------- pages ---------- */
  var courante = 'accueil', enCours = false;
  var SOMBRE = { accueil: true, table: true, autour: true };
  /* Réserver commence par la photo du séjour sur une colonne (téléphone, tablette) : l'en-tête passe en blanc */
  function sombre(id) { return id === 'reserver' ? W.matchMedia('(max-width: 1000px)').matches : !!SOMBRE[id]; }
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (a) { var ici = a.getAttribute('data-aller') === id; a.classList.toggle('ici', ici); if (a.closest('.menu')) a.setAttribute('aria-current', ici ? 'page' : 'false'); });
    courante = id; H.setAttribute('data-page', id);
    H.classList.toggle('haut-sombre', sombre(id));
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else W.scrollTo(0, 0);
    guetter($('#p-' + id));
    requestAnimationFrame(function () { ajuster(); justifier(); });
    if (id === 'reserver') dessinerCal();
  }
  function aller(id, sansRideau) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (id === courante && !sansRideau) { if (lenis) lenis.scrollTo(0); else W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (sansRideau || CALME) { montrer(id); return; }
    if (enCours) return; enCours = true;
    var i = 0; PAGES.forEach(function (x, k) { if (x.id === id) i = k; });
    rideauPasse(PAGES[i], i, function () { montrer(id); }, function () { enCours = false; });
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

  /* ---------- menu du téléphone ---------- */
  var MT = $('#menu-tel'), BM = $('.bt-menu');
  function fermerMenu() {
    if (MT.hidden) return;
    MT.classList.remove('ouvert'); BM.setAttribute('aria-expanded', 'false'); BM.textContent = 'Menu'; H.classList.remove('menu-ouvert');
    setTimeout(function () { MT.hidden = true; }, CALME ? 0 : 480);
    if (lenis) lenis.start();
  }
  BM.addEventListener('click', function () {
    if (!MT.hidden) { fermerMenu(); return; }
    MT.hidden = false; void MT.offsetWidth; MT.classList.add('ouvert'); BM.setAttribute('aria-expanded', 'true'); BM.textContent = 'Fermer'; H.classList.add('menu-ouvert');
    if (lenis) lenis.stop();
  });

  /* ---------- en-tête : transparent sur la grande photo, posé sur le papier dès qu'on descend ---------- */
  var TETE = $('.tete');
  if (vigie) {
    var sentinelle = D.createElement('div'); sentinelle.className = 'sentinelle'; $('#site').insertBefore(sentinelle, $('#site').firstChild);
    new IntersectionObserver(function (en) { TETE.classList.toggle('pose', !en[0].isIntersecting); }).observe(sentinelle);
  }

  /* ---------- le mot replié ---------- */
  $$('.lire').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.previousElementSibling, o = t.classList.toggle('replie');
      b.textContent = o ? 'Lire la suite' : 'Replier'; b.setAttribute('aria-expanded', String(!o));
    });
  });

  /* ---------- le sommaire : la photo du chapitre survolé ---------- */
  var SV = $$('.sv');
  function somVoir(i) { SV.forEach(function (s, k) { s.classList.toggle('ici', k === +i); }); $$('.som-l a').forEach(function (a) { a.classList.toggle('vise', a.getAttribute('data-som') === String(i)); }); }
  $$('.som-l a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { somVoir(a.getAttribute('data-som')); });
    a.addEventListener('focus', function () { somVoir(a.getAttribute('data-som')); });
  });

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

  /* ---------- la demande : votre séjour se compose ---------- */
  var R = { arr: null, dep: null, ad: 2, en: 0, ch: '', chi: -1, qui: '', mot: '', mois: 0 };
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
    if (CAL) dessinerDans(CAL, W.innerWidth > 1500);
    if (BCAL && !BCAL.hidden) dessinerDans($('.cal', BCAL), W.innerWidth > 900);
    majBarre();
  }
  function dessinerDans(el, deux) {
    el.innerHTML = '<div class="cal-nav"><button type="button" class="c-av" aria-label="Mois précédent"' + (R.mois <= 0 ? ' disabled' : '') + '>‹</button><button type="button" class="c-ap" aria-label="Mois suivant"' + (R.mois >= 16 ? ' disabled' : '') + '>›</button></div>' +
      '<div class="cal-mois' + (deux ? ' deux' : '') + '">' + moisHtml(R.mois) + (deux ? moisHtml(R.mois + 1) : '') + '</div>';
  }
  function calClic(ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled || !b.closest('.cal')) return;
    if (b.classList.contains('c-av')) { R.mois = Math.max(0, R.mois - 1); dessinerCal(); return; }
    if (b.classList.contains('c-ap')) { R.mois = Math.min(16, R.mois + 1); dessinerCal(); return; }
    if (!b.hasAttribute('data-t')) return;
    var d = new Date(+b.getAttribute('data-t'));
    if (!R.arr || R.dep || d <= R.arr) { R.arr = d; R.dep = null; }
    else R.dep = d;
    dessinerCal(); note();
  }
  /* le calendrier de la couverture : le même que celui de la page Réserver, dans un panneau (au téléphone, il monte du bas) */
  var MC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function court(d) { return JC[(d.getDay() + 6) % 7] + ' ' + d.getDate() + ' ' + MC[d.getMonth()]; }
  var BCAL = null;
  if ($('.barre-resa')) {
    BCAL = D.createElement('div');
    BCAL.className = 'br-cal'; BCAL.hidden = true;
    BCAL.setAttribute('role', 'dialog'); BCAL.setAttribute('aria-modal', 'true'); BCAL.setAttribute('aria-label', 'Vos dates');
    BCAL.innerHTML = '<div class="bc-fond" data-fermer></div><div class="bc-boite"><div class="bc-tete"><div><p class="bc-t">Vos dates</p><p class="bc-aide"></p></div>' +
      '<button type="button" class="bc-x" data-fermer aria-label="Fermer">×</button></div><div class="cal"></div>' +
      '<div class="bc-pied"><p class="bc-res"></p><button type="button" class="bt plein bc-ok">Valider ' + FLECHE + '</button></div></div>';
    D.body.appendChild(BCAL);
    BCAL.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-fermer]') || ev.target.closest('.bc-ok')) { fermerBcal(); return; }
      calClic(ev);
    });
  }
  function ouvrirBcal() {
    if (!BCAL) return;
    if (R.arr) R.mois = Math.max(0, (R.arr.getFullYear() - AUJ.getFullYear()) * 12 + R.arr.getMonth() - AUJ.getMonth());
    BCAL.hidden = false; void BCAL.offsetWidth; BCAL.classList.add('ouvert');
    if (lenis) lenis.stop();
    dessinerCal();
    var ok = $('.bc-ok', BCAL); if (ok) ok.focus({ preventScroll: true });
  }
  function fermerBcal() {
    if (!BCAL || BCAL.hidden) return;
    BCAL.classList.remove('ouvert');
    if (lenis) lenis.start();
    setTimeout(function () { BCAL.hidden = true; }, CALME ? 0 : 380);
    majBarre();
  }
  function majBarre() {
    var v = $$('.barre-resa .br-val');
    if (v.length === 2) {
      v[0].textContent = R.arr ? court(R.arr) : 'Choisir'; v[0].classList.toggle('pale', !R.arr);
      v[1].textContent = R.dep ? court(R.dep) : 'Choisir'; v[1].classList.toggle('pale', !R.dep);
    }
    if (BCAL) {
      var n = nuits();
      $('.bc-aide', BCAL).textContent = !R.arr ? 'Touchez le jour d’arrivée.' : !R.dep ? 'Et maintenant, le jour du départ.' : 'Touchez un autre jour pour recommencer.';
      $('.bc-res', BCAL).textContent = R.arr ? court(R.arr) + (R.dep ? ' au ' + court(R.dep) + ', ' + n + (n > 1 ? ' nuits' : ' nuit') : '') : '';
    }
  }
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerBcal(); });
  if (CAL) { CAL.addEventListener('click', calClic); dessinerCal(); }
  else majBarre();
  $$('.cpt').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var k = c.getAttribute('data-cpt'), d = +b.getAttribute('data-d');
      if (k === 'adultes') R.ad = Math.max(1, Math.min(16, R.ad + d)); else R.en = Math.max(0, Math.min(12, R.en + d));
      majCompteurs(); note();
    });
  });
  function majCompteurs() {
    var a = $('.cpt[data-cpt=adultes] output'), n = $('.cpt[data-cpt=enfants] output'), b = $('.br-cpt output');
    if (a) a.textContent = R.ad; if (n) n.textContent = R.en; if (b) b.textContent = R.ad + R.en;
  }
  var SEJPH = $('.sej-ph');
  function sejourPhoto(p) {
    if (!SEJPH || !p) return;
    var neuf = D.createElement('div'); neuf.className = 'sej-img arrive'; neuf.innerHTML = img(p, '(max-width: 760px) 100vw, 46vw', '', true);
    SEJPH.appendChild(neuf); void neuf.offsetWidth; neuf.classList.remove('arrive');
    var vieux = $$('.sej-img, :scope > img', SEJPH).filter(function (x) { return x !== neuf; });
    setTimeout(function () { vieux.forEach(function (x) { if (x.parentNode) x.parentNode.removeChild(x); }); }, CALME ? 0 : 700);
  }
  function choisirChambre(n) {
    R.ch = n || '';
    var idx = -1;
    $$('.choix-ch button').forEach(function (b) { var on = b.getAttribute('data-ch') === R.ch; b.setAttribute('aria-checked', String(on)); if (on) idx = +b.getAttribute('data-i'); });
    if (idx !== R.chi) { R.chi = idx; sejourPhoto(idx >= 0 ? PIECES_PH[idx] : COUV); }
    note();
  }
  $$('.choix-ch button').forEach(function (b) { b.addEventListener('click', function () { choisirChambre(b.getAttribute('data-ch')); }); });
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-chambre]'); if (!b) return;
    history.pushState(null, '', '#reserver'); aller('reserver');
    setTimeout(function () { choisirChambre(b.getAttribute('data-chambre')); }, CALME ? 0 : 900);
  });
  /* la barre de la couverture : les dates et les voyageurs passent à la page Réserver */
  var BR = $('.barre-resa');
  if (BR) {
    $$('.br-d', BR).forEach(function (b) { b.addEventListener('click', ouvrirBcal); });
    $('.br-cpt', BR).addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var d = +b.getAttribute('data-d');
      if (d > 0) R.ad = Math.min(16, R.ad + 1); else if (R.en > 0) R.en--; else R.ad = Math.max(1, R.ad - 1);
      majCompteurs(); note();
    });
    BR.addEventListener('submit', function () {
      if (R.arr) R.mois = Math.max(0, (R.arr.getFullYear() - AUJ.getFullYear()) * 12 + R.arr.getMonth() - AUJ.getMonth());
      note();
      history.pushState(null, '', '#reserver'); aller('reserver');
    });
  }
  var FQ = $('.resa-form [name=qui]'), FM = $('.resa-form [name=mot]');
  if (FQ) FQ.addEventListener('input', function () { R.qui = FQ.value.trim(); note(); });
  if (FM) FM.addEventListener('input', function () { R.mot = FM.value.trim(); note(); });
  function message() {
    var n = nuits(), s = (PRENOM ? 'Bonjour ' + PRENOM : 'Bonjour') + ', je voudrais réserver';
    s += R.ch ? ' ' + (CH ? 'la chambre « ' + R.ch + ' »' : 'le logement « ' + R.ch + ' »') : (CH ? ' une chambre' : ' le gîte');
    if (R.arr && R.dep) s += ' du ' + jourTxt(R.arr) + ' au ' + jourTxt(R.dep) + ' (' + pluriel(n, 'nuit') + ')';
    else if (R.arr) s += ' à partir du ' + jourTxt(R.arr);
    s += ', pour ' + pluriel(R.ad, 'adulte') + (R.en ? ' et ' + pluriel(R.en, 'enfant') : '') + '.';
    if (R.mot) s += ' ' + R.mot;
    s += ' Est-ce possible ? Merci !' + (R.qui ? ' ' + R.qui : '');
    return s;
  }
  function note() {
    var nm = $('.note-msg'); if (!nm) return;
    var n = nuits();
    var aide = $('.resa .aide'); if (aide) aide.textContent = R.arr && !R.dep ? 'Et maintenant, le jour du départ.' : R.dep ? 'C’est noté. Touchez un autre jour pour recommencer.' : 'Touchez le jour d’arrivée, puis le jour de départ.';
    var sd = $('.sej-dates');
    if (sd) {
      var t = R.arr && R.dep ? (R.arr.getMonth() === R.dep.getMonth() ? 'Du ' + R.arr.getDate() + ' au ' + R.dep.getDate() + ' ' + MOIS[R.dep.getMonth()] :
        'Du ' + R.arr.getDate() + ' ' + MOIS[R.arr.getMonth()] + ' au ' + R.dep.getDate() + ' ' + MOIS[R.dep.getMonth()]) : R.arr ? 'Dès le ' + R.arr.getDate() + ' ' + MOIS[R.arr.getMonth()] : 'Vos dates ?';
      if (sd.textContent !== t) { sd.textContent = t; sd.classList.remove('bouge'); void sd.offsetWidth; sd.classList.add('bouge'); }
      sd.classList.toggle('pale', !R.arr);
    }
    var sq = $('.sej-qui');
    if (sq) sq.textContent = (n ? pluriel(n, 'nuit') + ', ' : '') + pluriel(R.ad, 'adulte') + (R.en ? ', ' + pluriel(R.en, 'enfant') : '') + (R.qui ? ', pour ' + R.qui : '');
    var sc = $('.sej-ch'); if (sc) sc.textContent = R.ch || '';
    var msg = message();
    nm.textContent = msg;
    var sms = $('.env-sms'), mail = $('.env-mail');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(msg);
    $('.carte-msg').classList.toggle('prete', !!(R.arr && R.dep));
  }
  note();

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

  /* ---------- les questions : la réponse glisse à l'ouverture et à la fermeture (10/12), jamais d'un coup ---------- */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), r = $('.faq-r', d);
    if (!s || !r) return;
    s.addEventListener('click', function (ev) {
      ev.preventDefault();
      if (d.getAttribute('data-anim')) return;
      var ouvrir = !d.open, h;
      if (CALME) { d.open = ouvrir; return; }
      d.setAttribute('data-anim', '1');
      r.style.overflow = 'hidden';
      if (ouvrir) {
        d.open = true; h = r.scrollHeight;
        r.style.height = '0px'; r.style.opacity = '0'; void r.offsetHeight;
        r.style.transition = 'height .6s cubic-bezier(.3, .7, .2, 1), opacity .5s ease .1s';
        r.style.height = h + 'px'; r.style.opacity = '1';
      } else {
        h = r.scrollHeight; r.style.height = h + 'px'; void r.offsetHeight;
        r.style.transition = 'height .5s cubic-bezier(.5, 0, .3, 1), opacity .3s ease';
        r.style.height = '0px'; r.style.opacity = '0';
      }
      setTimeout(function () { if (!ouvrir) d.open = false; r.style.cssText = ''; d.removeAttribute('data-anim'); }, ouvrir ? 640 : 540);
    });
  });

  /* ---------- départ : l'ouverture, puis la page demandée ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  function entrer() {
    H.classList.add('entree');
    guetter($('#p-' + courante));
    $$('.une .rv, .une .rvp').forEach(function (el) { el.classList.add('vu'); });
  }
  montrer($('#p-' + depart) ? depart : 'accueil');
  function lancer() { ajuster(); justifier(); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(lancer); else setTimeout(lancer, 300);
  setTimeout(lancer, 900);
  W.addEventListener('resize', (function () { var t; return function () { clearTimeout(t); t = setTimeout(function () { ajuster(); justifier(); dessinerCal(); H.classList.toggle('haut-sombre', sombre(courante)); }, 150); }; })());
  var OV = $('.ov'), UPH = $('#p-accueil .une-ph');
  var LENT = +((/[?&]lent=([\d.]+)/.exec(Q) || [])[1]) || 1;
  if (H.classList.contains('ouverture') && courante === 'accueil' && UPH) {
    if (lenis) lenis.stop();
    if (LENT > 1 && D.getAnimations) (function ralentir() { D.getAnimations().forEach(function (a) { if (a.playbackRate !== 1 / LENT) a.playbackRate = 1 / LENT; }); if (OV.isConnected) requestAnimationFrame(ralentir); })();
    var NOMO = $('.ov-nom', OV), PLAT = $('.ov-plat', OV), ouvert = false;
    // le nom tient sur le plat, mot par mot
    var poser = function () {
      var L = PLAT.clientWidth, Hp = PLAT.clientHeight, t = Math.min(L * 0.17, Hp * 0.16, 150); NOMO.style.fontSize = t + 'px';
      var mots = $$('span', NOMO), garde = 0;
      while (t > 14 && garde++ < 40 && (NOMO.offsetHeight > Hp * 0.5 || mots.some(function (m) { return m.offsetWidth > L * 0.84; }))) { t *= 0.93; NOMO.style.fontSize = t + 'px'; }
    };
    poser(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { if (!ouvert) poser(); });
    requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.add('ov-charge'); }); });
    var t0 = performance.now(), photoPrete = false, policesPretes = !D.fonts, pimg = $('img', UPH);
    if (!pimg) photoPrete = true;
    else {
      pimg.loading = 'eager';
      var fini = function () { photoPrete = true; };
      if (pimg.complete) (pimg.decode ? pimg.decode().then(fini, fini) : fini());
      else { pimg.addEventListener('load', function () { pimg.decode ? pimg.decode().then(fini, fini) : fini(); }); pimg.addEventListener('error', fini); }
    }
    if (D.fonts) D.fonts.ready.then(function () { policesPretes = true; });
    var ouvrir = function () {
      if (ouvert) return; ouvert = true;
      H.classList.add('ov-part');                       // la couverture tourne sur son dos, l'accueil apparaît dessous
      setTimeout(entrer, 380 * LENT);
      setTimeout(function () {
        H.classList.remove('ouverture', 'ov-charge', 'ov-part');
        if (OV.parentNode) OV.parentNode.removeChild(OV);
        if (lenis) lenis.start();
      }, 1700 * LENT);
    };
    W.ouvrirLivre = ouvrir;
    W.addEventListener('resize', function () { if (!ouvert) poser(); });
    OV.addEventListener('click', ouvrir);
    if (!/[?&]tenir/.test(Q)) (function guette() {   /* ?tenir garde le livre fermé, W.ouvrirLivre() l'ouvre */
      var t = performance.now() - t0;
      if ((t > 1500 * LENT && photoPrete && policesPretes) || t > 2800 * LENT) ouvrir(); else setTimeout(guette, 50);
    })();
  } else {
    H.classList.remove('ouverture'); OV.parentNode.removeChild(OV);
    entrer();
  }
})();
