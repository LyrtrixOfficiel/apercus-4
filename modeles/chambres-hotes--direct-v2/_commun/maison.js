/* Chambres d'hôtes et gîtes en direct, v2 « La maison en grand » (Kazura, 01/12/2026).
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

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function euros(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  function nb(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';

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
  var TITRE = GENERIQUE ? M.ville : NOM;            /* le titre de la couverture */
  var SURTITRE = GENERIQUE ? GENREC + ' à' : GENREC + ' à ' + M.ville;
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
  var NPAGES = 5;

  /* la présentation, recollée là où la donnée l'a coupée au milieu d'une phrase */
  var DESC = (function () {
    var out = [];
    (M.desc || []).forEach(function (p) {
      p = nettoie(p); if (!p) return;
      if (p.length < 60 && /\d+\s?km/i.test(p)) return;   /* une ligne de distances (« Commercy 10 km, Nancy 45 km ») n'ouvre pas l'édito */
      var der = out[out.length - 1];
      if (der && !/[.!?…»)]$/.test(der) && /^[a-zàâçéèêëîïôûù]/.test(p)) out[out.length - 1] = der + ' ' + p;
      else out.push(p);
    });
    return out;
  })();
  var PHRASES = DESC.join(' ').replace(/([.!?])\s+/g, '$1').split('').map(function (s) { return s.trim(); });
  var CITATION = (function () {
    var bon = PHRASES.filter(function (s) { return s.length > 45 && s.length < 150 && !/\d{2}\s?\d{2}|€|km|tarif|prix|réserv|www|@/i.test(s); });
    var aime = bon.filter(function (s) { return /calme|vue|jardin|maison|chant|campagne|charme|lumi|repos|nature|pierre|terrasse|vallée|mer|for[eê]t/i.test(s); });
    return (aime[0] || bon[0] || '');
  })();

  /* l'heure du visiteur : la lumière qui passe entre les volets, la teinte de la couverture */
  var HEURE = new Date().getHours();
  var MOMENT = HEURE < 6 ? 'nuit' : HEURE < 10 ? 'matin' : HEURE < 17 ? 'jour' : HEURE < 21 ? 'soir' : 'nuit';
  if (/[?&]heure=(\w+)/.test(Q)) MOMENT = Q.match(/[?&]heure=(\w+)/)[1];
  H.setAttribute('data-moment', MOMENT);
  var CE = { matin: 'Ce matin', jour: 'Aujourd’hui', soir: 'Ce soir', nuit: 'Cette nuit' }[MOMENT] || 'Aujourd’hui';
  var SAISON = (function () { var m = new Date().getMonth(); return m < 2 || m === 11 ? 'Hiver' : m < 5 ? 'Printemps' : m < 8 ? 'Été' : 'Automne'; })();
  var ANNEE = new Date().getFullYear();

  /* ---------- les photos ---------- */
  var PROPRES = (M.photos || []).map(function (p, i) {
    return { s: p.s, m: p.m || p.s, l: p.l || 1600, h: p.h || 1067, f: p.f || '', pos: p.pos || '', petit: !!p.petit, propre: true, leg: p.leg || '' , i: i };
  });
  var PD = M.pd || {};
  function px(k, leg) {
    if (!k) return null;
    var d = PD[k] || [1600, 1067];
    return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], f: '', pos: '', petit: false, propre: false, leg: leg || '' };
  }
  var PH = M.ph || {};
  function pxs(liste, leg) { return (liste || []).map(function (k) { return px(k, leg); }).filter(Boolean); }
  var ILLUS = PROPRES.length < 3;           /* moins de 3 photos à lui : on complète avec des photos d'illustration */
  /* la photo de couverture : la sienne s'il en a, sinon la façade */
  var COUV = PROPRES.length ? PROPRES[M.couv || 0] || PROPRES[0] : px((PH.couv || [])[0], 'la maison');
  /* le reportage : ses photos d'abord ; s'il en a moins de 3, l'illustration complète */
  var REPORTAGE = PROPRES.slice();
  if (ILLUS) REPORTAGE = REPORTAGE.concat(pxs(PH.maison, ''));
  var CHAMBRES_PH = PROPRES.length >= 3 ? PROPRES : pxs(PH.chambres, '');
  /* 06/12 : autant de photos qu'il en a, jamais deux fois la même sur une page. suite(n, déjà vues, secours) prend
     ses photos dans l'ordre, puis le secours (illustration) s'il en manque. */
  function suite(n, exclure, secours) {
    var vus = (exclure || []).filter(Boolean).map(function (p) { return p.s; }), out = [];
    PROPRES.concat(secours || []).forEach(function (p) { if (p && out.length < n && vus.indexOf(p.s) < 0) { out.push(p); vus.push(p.s); } });
    return out;
  }
  var NP = PROPRES.length;
  var PAYSAGE = pxs(PH.paysage, '');
  var SOIR = px(PH.soir, '');
  var DETAILS = pxs(PH.details, '');
  function ratio(p) { return p ? p.l / p.h : 1.5; }
  function oriente(p) { var r = ratio(p); return r > 1.15 ? 'L' : r < 0.87 ? 'P' : 'C'; }
  /* 10/12 : chaque photo affichée est comptée ; les pages suivantes prennent la moins vue (une photo ne sert qu'une fois quand c'est possible) */
  var VUES = {};
  function vue1(p) { if (p) VUES[p.s] = (VUES[p.s] || 0) + 1; return p; }
  function prendre(cands) {
    var best = null, bu = 1e9;
    (cands || []).forEach(function (p) { if (!p) return; var u = VUES[p.s] || 0; if (u < bu) { bu = u; best = p; } });
    return vue1(best);
  }
  function insec(s) { return String(s == null ? '' : s).replace(/-/g, '‑'); }
  function img(p, tailles, classe, alt) {
    if (!p) return '';
    vue1(p);
    var st = (p.f ? 'filter:' + p.f + ';' : '') + (p.pos ? 'object-position:' + p.pos + ';' : '');
    return '<img class="' + (classe || '') + '" src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' ' + Math.max(801, Math.round(p.l)) + 'w" sizes="' + (tailles || '100vw') +
      '" alt="' + e(alt || p.leg || '') + '" loading="lazy" decoding="async"' + (st ? ' style="' + st + '"' : '') + ' width="' + Math.round(p.l) + '" height="' + Math.round(p.h) + '">';
  }
  function fig(p, o) {
    o = o || {};
    if (!p) return '';
    return '<figure class="ph rv ' + (o.c || '') + (p.propre ? ' propre' : ' illus') + '"' + (o.style ? ' style="' + o.style + '"' : '') + (o.idx != null ? ' data-vis="' + o.idx + '" tabindex="0" role="button" aria-label="Agrandir la photo"' : '') + '>' +
      img(p, o.tailles, o.ic, o.alt) + (o.leg ? '<figcaption>' + o.leg + '</figcaption>' : '') + '</figure>';
  }

  /* ---------- les pages ---------- */
  var NOMMAISON = CH ? (NCH > 1 || !NCH ? 'Les chambres' : 'La chambre') : (LOG.length > 1 ? 'Les gîtes' : 'Le gîte');
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', rub: 'La couverture' },
    { id: 'maison', nom: NOMMAISON, rub: 'Le reportage' },
    { id: 'autour', nom: 'Autour', rub: 'Le carnet de route' },
    { id: 'pratique', nom: 'Infos pratiques', rub: 'Pratique' },
    { id: 'reserver', nom: 'Réserver', rub: 'En direct' }
  ];
  /* 10/12 : chaque rubrique s'ouvre comme une page de magazine, une grande photo plein cadre et le titre posé dessus */
  function ouvPhoto(cls, p, rub, titre, chapo, extra) {
    return '<header class="ouverture ouv-ph ' + cls + '">' +
      (p ? '<figure class="ouv-fond plx' + (p.propre ? '' : ' illus') + '">' + img(p, '100vw', '', '').replace('loading="lazy"', 'loading="eager"') + '</figure>' : '') +
      '<div class="ouv-txt">' + (rub ? '<p class="rub">' + e(rub) + '</p>' : '') + '<h1>' + titreMots(titre) + '</h1>' +
      (chapo ? '<p class="chapo">' + chapo + '</p>' : '') + (extra || '') + '</div></header>';
  }
  function lien(id, txt, cls) { return '<a href="#' + id + '" data-aller="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  function folio(i) {
    return '<div class="folio"><span>' + e(NOM) + '</span><span>' + e(PAGES[i].rub) + '</span><span>' + (i + 1) + '<small>/' + NPAGES + '</small></span></div>';
  }
  function titreMots(t, cls) {
    /* un titre dont chaque mot arrive à son tour ; les mots ne se coupent jamais */
    return '<span class="mots ' + (cls || '') + '">' + String(t).split(/(\s+)/).map(function (m, i) {
      if (/^\s+$/.test(m)) return ' ';
      return '<span class="m"><span style="--i:' + i + '">' + insec(m) + '</span></span>';
    }).join('') + '</span>';
  }

  /* ============ ACCUEIL : la couverture ============ */
  function pageAccueil() {
    var lignes = [];
    if (CH && NCH) lignes.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    if (!CH && M.capa) lignes.push('jusqu’à ' + M.capa + ' personnes');
    if (!CH && NCH) lignes.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    if (M.classement) lignes.push(nettoie(M.classement));
    if (CH) lignes.push('petit-déjeuner compris');
    /* les photos de l'accueil, toutes différentes : la couverture, (le triptyque), l'édito, la citation, le sommaire */
    var DISPC = /disp-c/.test(H.className);
    var secAcc = ILLUS ? REPORTAGE.slice(NP).concat(pxs(PH.chambres, ''), DETAILS) : DETAILS.concat(pxs(PH.chambres, ''));
    var vusAcc = [COUV];
    var tri = DISPC ? suite(2, vusAcc, secAcc.concat(PAYSAGE)) : [];
    vusAcc = vusAcc.concat(tri);
    var couv2 = tri[0] || COUV, couv3 = tri[1] || COUV;
    var h = '<section class="couv" aria-label="Couverture">' +
      '<div class="couv-photos">' +
        '<figure class="couv-p1">' + img(COUV, '(max-width: 760px) 100vw, 70vw', '', 'La maison, ' + NOM) + '<div class="teinte" aria-hidden="true"></div></figure>' +
        (DISPC ? '<figure class="couv-p2">' + img(couv2, '30vw') + '</figure>' +
        '<figure class="couv-p3">' + img(couv3, '30vw') + '</figure>' : '') +
      '</div>' +
      '<div class="couv-mots">' +
        '<p class="numero"><span>' + e(SAISON) + ' ' + ANNEE + '</span><span>' + e(CE) + ' à ' + e(M.ville) + '</span></p>' +
        '<p class="surtitre">' + e(SURTITRE) + '</p>' +
        '<h1 class="titre-couv"><span class="ajuste">' + String(TITRE).split(/\s+/).map(function (m) { return '<span class="tm">' + e(insec(m)) + '</span>'; }).join(' ') + '</span></h1>' +
        '<p class="chapo">' + e(CH ? 'Des chambres d’hôtes ' : 'Un gîte ') + e(DANS || ('à ' + M.ville)) + '. ' +
          '<b>On réserve ici en direct, avec ' + e(HOTE) + '.</b></p>' +
        '<ul class="couv-som">' +
          '<li>' + lien('maison', '<b>2</b><span>' + e(NOMMAISON) + (!CH && M.capa ? ', pour ' + M.capa : '') + '</span>') + '</li>' +
          '<li>' + lien('autour', '<b>3</b><span>' + (AUTOUR.length > 1 ? Math.min(8, AUTOUR.length) + ' lieux à voir dans un rayon de ' + Math.max(1, AUTOUR[Math.min(8, AUTOUR.length) - 1][2]) + ' km' : 'Autour de ' + e(M.ville)) + '</span>') + '</li>' +
          '<li>' + lien('reserver', '<b>5</b><span>Réserver en direct' + (PRENOM ? ' avec ' + e(PRENOM) : '') + '</span>') + '</li>' +
        '</ul>' +
        (lignes.length ? '<ul class="lignes">' + lignes.map(function (l) { return '<li>' + e(l) + '</li>'; }).join('') + '</ul>' : '') +
        '<div class="actions">' + lien('reserver', 'Demander mes dates ' + FLECHE, 'bt plein') + lien('maison', 'Voir la maison', 'bt') + '</div>' +
      '</div>' +
    '</section>';

    /* l'édito : ses mots à lui */
    var edito;
    if (DESC.length) {
      var tout = DESC.join(' '), court = tout.length > 760;
      edito = '<div class="edito-txt' + (court ? ' replie' : '') + '">' + DESC.map(function (p, i) { return '<p' + (i === 0 ? ' class="lettrine"' : '') + '>' + e(p) + '</p>'; }).join('') + '</div>' +
        (court ? '<button class="lire" type="button" aria-expanded="false">Lire la suite</button>' : '') +
        '<p class="signe">' + (PRENOM ? e(PRENOM) + ', ' + (CH ? 'votre hôte' : 'le propriétaire') : 'La maison') + '</p>';
    } else {
      edito = '<div class="edito-txt"><p class="lettrine">' + e(CH ?
        'Une maison à ' + M.ville + ', ' + (DANS || '') + '. Des chambres prêtes pour la nuit, le petit-déjeuner du matin, et quelqu’un pour vous dire où aller.' :
        'Une maison à ' + M.ville + ', ' + (DANS || '') + ', pour vous seuls le temps du séjour. Les clés, le calme, et la région à découvrir.').replace(/,\s*\./, '.') + '</p>' +
        '<p class="a-ecrire">Ici, votre mot d’accueil : votre maison, son histoire, ce que vos hôtes aiment y trouver.</p></div>';
    }
    var cote = ILLUS && DETAILS[0] && !NP ? DETAILS[0] : (suite(1, vusAcc, secAcc)[0] || COUV);
    vusAcc.push(cote);
    var bref = [];
    if (CH) {
      bref.push(['Chambres', NCH ? String(NCH) : null]);
      bref.push(['Petit-déjeuner', 'compris']);
      bref.push(['Linge de maison', 'fourni']);
    } else {
      bref.push(['Voyageurs', M.capa ? 'jusqu’à ' + M.capa : null]);
      bref.push(['Chambres', NCH ? String(NCH) : null]);
      bref.push(['La maison', 'pour vous seuls']);
    }
    if (M.classement) bref.push(['Classement', nettoie(M.classement)]);
    bref.push(['Réservation', 'en direct']);
    var brefH = '<dl class="bref">' + bref.map(function (b) { return '<div><dt>' + e(b[0]) + '</dt><dd' + (b[1] ? '' : ' class="vide"') + '>' + e(b[1] || 'à préciser') + '</dd></div>'; }).join('') + '</dl>';
    h += '<section class="edito">' +
      '<div class="edito-tete"><p class="rub">L’édito</p><h2>' + titreMots(CH ? 'Bienvenue à la maison.' : 'La maison est à vous.') + '</h2>' + brefH + '</div>' +
      '<div class="edito-corps">' + edito + '</div>' +
      fig(cote, { c: 'edito-ph', tailles: '(max-width: 760px) 100vw, 30vw', idx: REPORTAGE.indexOf(cote) >= 0 ? REPORTAGE.indexOf(cote) : null }) +
    '</section>';

    /* la vue, en plein cadre : pas de volets à rouvrir dans le site (retour du 06/12) */
    var vue = (MOMENT === 'soir' || MOMENT === 'nuit') && SOIR ? SOIR : (PAYSAGE[0] || COUV);
    var mot = { matin: 'Le matin se lève sur', jour: 'Le jour sur', soir: 'Le soir tombe sur', nuit: 'La nuit sur' }[MOMENT] || 'Le jour sur';
    h += '<section class="vue plx" aria-label="La vue">' +
        '<figure class="vue-ph">' + img(vue, '100vw', '', 'La vue') + '</figure>' +
        '<div class="vue-leg"><p class="rv">' + e(mot) + '</p><p class="grand rv" style="--i:3">' + String(M.ville).split(/\s+/).map(function (m) { return '<span class="tm">' + e(insec(m)) + '</span>'; }).join(' ') + '</p></div>' +
    '</section>';

    /* la citation en grand */
    var gp = suite(1, vusAcc, secAcc.concat(PAYSAGE.slice(1)))[0] || COUV;
    vusAcc.push(gp);
    h += '<section class="citation">' +
      '<blockquote><p>' + titreMots('« ' + (CITATION || (CH ? 'Le matin, le petit-déjeuner est servi à la maison.' : 'Une maison pour vous seuls, le temps du séjour.')) + ' »') + '</p>' +
      '<footer>' + (CITATION ? e(PRENOM ? PRENOM + ', à propos de la maison' : 'À propos de la maison') : e(CH ? 'Ce qu’est une chambre d’hôtes' : 'Ce qu’est un gîte')) + '</footer></blockquote>' +
      fig(gp, { c: 'cit-ph', tailles: '(max-width: 760px) 100vw, 45vw', idx: REPORTAGE.indexOf(gp) >= 0 ? REPORTAGE.indexOf(gp) : null }) +
    '</section>';

    /* le portfolio : s'il a beaucoup de photos, l'accueil en montre une partie, en rangées justifiées */
    var porto = NP >= 9 ? suite(Math.min(8, NP - vusAcc.length), vusAcc, []) : [];
    if (porto.length >= 4) {
      vusAcc = vusAcc.concat(porto);
      porto.forEach(vue1);
      h += '<section class="porto"><div class="porto-tete"><p class="rub">En images</p><h2>' + titreMots('La maison en ' + NP + ' photos.') + '</h2>' +
        lien('maison', 'Tout le reportage ' + FLECHE, 'bt') + '</div>' +
        '<div class="reportage" data-ids="' + porto.map(function (p) { return REPORTAGE.indexOf(p); }).join(',') + '"></div></section>';
    }
    var somPh = suite(3, vusAcc, DETAILS.concat(PAYSAGE, pxs(PH.chambres, '')));

    /* le sommaire, comme celui d'un magazine */
    var som = [
      { id: 'maison', t: NOMMAISON, d: CH ? 'Les pièces, la lumière, le confort.' : 'La maison, pièce par pièce.', p: somPh[0] || COUV },
      { id: 'autour', t: 'Autour', d: AUTOUR.length ? AUTOUR.length + ' lieux à voir, le plus proche à ' + AUTOUR[0][2] + ' km.' : 'Ce qu’il y a à voir autour.', p: prendre(PAYSAGE.slice(1).concat(PAYSAGE)) },
      { id: 'pratique', t: 'Infos pratiques', d: 'Tarifs, arrivée, questions, venir.', p: somPh[1] || DETAILS[1] || COUV },
      { id: 'reserver', t: 'Réserver', d: 'Vos dates, en direct avec ' + HOTE + '.', p: somPh[2] || prendre(DETAILS.concat(PAYSAGE)) || COUV }
    ];
    h += '<section class="sommaire"><div class="som-tete"><p class="rub">Au sommaire</p><h2>' + titreMots('Dans ce numéro') + '</h2></div><ol>' +
      som.map(function (s, i) {
        return '<li class="rv"><a href="#' + s.id + '" data-aller="' + s.id + '"><span class="som-n">' + (i + 2) + '</span><span class="som-t">' + e(s.t) + '</span><span class="som-d">' + e(s.d) + '</span>' +
          '<span class="som-ph">' + img(s.p, '22vw') + '</span></a></li>';
      }).join('') + '</ol></section>';

    /* l'invitation à écrire */
    var invP = prendre([SOIR].concat(PAYSAGE.slice(1), PAYSAGE));
    h += '<section class="invite plx">' + (invP ? '<figure class="invite-fond" aria-hidden="true">' + img(invP, '100vw') + '</figure>' : '') +
      '<p class="rub">En direct</p>' +
      '<h2>' + titreMots('Écrivez à ' + HOTE + '.') + '</h2>' +
      '<p>Vos dates, vos voyageurs, et c’est envoyé. Sans frais de réservation.</p>' +
      '<div class="actions">' + lien('reserver', 'Choisir mes dates ' + FLECHE, 'bt plein clair') + (TEL ? '<a class="bt clair" href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + '</div>' +
    '</section>';
    return h + folio(0);
  }

  /* ============ LA MAISON : le reportage ============ */
  function unites() {
    /* combien de « largeurs de photo carrée » tiennent dans une rangée, pour l'écran du visiteur */
    var w = W.innerWidth, hh = W.innerHeight, mob = w <= 760;
    var marge = mob ? 20 : Math.min(84, Math.max(16, w * 0.042)) * 2;
    var ht = mob ? Math.min(hh * 0.42, w * 0.95) : Math.max(260, hh * 0.6);
    return Math.max(1, (w - marge) / ht);
  }
  function rangees(liste, depart, U) {
    /* rangées justifiées : chaque rangée remplit la largeur, chaque photo garde ses proportions (rien n'est déformé),
       et de temps en temps une photo en paysage passe en plein cadre */
    var rows = [], cur = [], s = 0, k = 0;
    liste.forEach(function (p) {
      if (!cur.length && oriente(p) === 'L' && !p.petit && U > 2 && k % 3 === 0) { rows.push({ t: 'plein', p: [p] }); k++; return; }
      cur.push(p); s += ratio(p);
      if (s >= U * 0.82) { rows.push({ t: 'rang', p: cur, s: s }); cur = []; s = 0; k++; }
    });
    if (cur.length) {
      var der = rows[rows.length - 1];
      /* 10/12 : une photo seule laissait un trou a droite ; elle rejoint la rangee d'avant, sinon elle prend toute la largeur */
      if (der && der.t === 'rang' && (der.s + s <= U * 1.5 || s < U * 0.6 || cur.length === 1)) { der.p = der.p.concat(cur); der.s += s; }
      else rows.push({ t: 'rang', p: cur, s: s });
    }
    return rows.map(function (r) {
      var somme = r.p.reduce(function (a, p) { return a + ratio(p); }, 0);
      return '<div class="rang rang-' + r.t + '" style="--somme:' + somme.toFixed(3) + '">' + r.p.map(function (p) {
        var idx = REPORTAGE.indexOf(p);
        return fig(p, { c: 'r-ph', style: 'flex:' + ratio(p).toFixed(3) + ' 1 0;aspect-ratio:' + ratio(p).toFixed(3), tailles: r.t === 'plein' ? '100vw' : '(max-width: 760px) 100vw, ' + Math.max(20, Math.round(100 * ratio(p) / somme)) + 'vw', idx: idx });
      }).join('') + '</div>';
    }).join('');
  }
  var dernierU = 0;
  function rendreReportages(force) {
    var U = Math.round(unites() * 2) / 2;
    if (!force && U === dernierU) return false;
    dernierU = U;
    $$('.reportage').forEach(function (el) {
      var ids = el.getAttribute('data-ids');
      var liste = ids ? ids.split(',').map(function (i) { return REPORTAGE[+i]; }).filter(Boolean) : [];
      el.innerHTML = rangees(liste, 0, U);
    });
    return true;
  }
  function pageMaison() {
    var h = '';
    /* les chambres ou les logements */
    var pieces = [];
    if (LOG.length) pieces = LOG;
    else if (CH) for (var i = 1; i <= Math.min(NCH || 2, 6); i++) pieces.push('Chambre ' + i);
    /* chaque chambre a sa photo (la couverture en dernier recours) ; le reportage montre toutes les autres, aucune deux fois */
    var phPieces = NP >= 3 ? suite(pieces.length, NP > pieces.length ? [COUV] : [], [COUV]) : pieces.map(function (n, i) { return CHAMBRES_PH[i % Math.max(1, CHAMBRES_PH.length)]; });
    var reste = REPORTAGE.filter(function (p) { return phPieces.indexOf(p) < 0; });
    /* 10/12 : l'ouverture prend une photo en largeur du reportage (pas la couverture de l'accueil), retirée du reportage */
    var ouvP = reste.filter(function (p) { return p !== COUV && oriente(p) === 'L'; })[0] || reste.filter(function (p) { return p !== COUV; })[0] || COUV;
    reste = reste.filter(function (p) { return p !== ouvP; });
    h = ouvPhoto('maison-ouv', ouvP, '', CH ? 'Entrez, c’est ouvert.' : 'Toute la maison pour vous.',
      e(CH ? (NCH ? NCH + ' chambre' + (NCH > 1 ? 's' : '') : 'Des chambres') + ' chez ' + (PRENOM || 'l’habitant') + ', à ' + M.ville + '.' :
        'Un gîte à ' + M.ville + (M.capa ? ', pour ' + M.capa + ' personnes' : '') + '.'),
      '<p class="note-ph">' + (PROPRES.length ? 'Touchez une photo pour l’agrandir.' : 'Photos d’illustration, à remplacer par les vôtres.') + '</p>');
    reste.concat(phPieces).forEach(vue1);
    /* 10/12 : une respiration entre la photo d'ouverture et le reportage, pour que deux grandes photos ne se suivent pas */
    var chif = [];
    if (M.prix) chif.push([euros(M.prix), CH ? 'la nuit pour deux' : 'la nuit']);
    chif.push(['0 €', 'de frais de réservation']);
    if (AUTOUR.length) chif.push([AUTOUR[0][2] + ' km', nettoie(AUTOUR[0][0])]);
    h += '<section class="respire"><div class="respire-t"><p class="rub">Le reportage</p><h2>' + titreMots(CH ? 'La maison, pièce par pièce.' : 'Le gîte, pièce par pièce.') + '</h2></div>' +
      '<ul class="chiffres">' + chif.map(function (c, i) { return '<li class="rv" style="--i:' + i + '"><b>' + e(c[0]) + '</b><span>' + e(c[1]) + '</span></li>'; }).join('') + '</ul></section>';
    var moitie = Math.max(2, Math.ceil(reste.length / 2));
    function ids(l) { return l.map(function (p) { return REPORTAGE.indexOf(p); }).join(','); }
    if (reste.length) h += '<div class="reportage" data-ids="' + ids(reste.slice(0, moitie)) + '"></div>';
    if (pieces.length) {
      h += '<section class="pieces"><div class="pieces-tete"><p class="rub">' + (CH ? 'Les chambres' : 'Les logements') + '</p><h2>' + titreMots(CH ? (pieces.length > 1 ? pieces.length + ' chambres, une clé chacune.' : 'Une chambre, sa clé.') : pieces.length + ' logements.') + '</h2>' +
        (!LOG.length ? '<p class="a-ecrire">Le nom de chaque chambre, ses lits, sa salle d’eau : à vos mots.</p>' : '') + '</div>';
      h += pieces.map(function (n, i) {
        var p = phPieces[i] || phPieces[0];
        var idx = REPORTAGE.indexOf(p);
        return '<article class="piece' + (i % 2 ? ' inverse' : '') + '">' +
          fig(p, { c: 'piece-ph', tailles: '(max-width: 760px) 100vw, 55vw', idx: idx >= 0 ? idx : null }) +
          '<div class="piece-txt"><span class="piece-n">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span><h3>' + e(n) + '</h3>' +
          '<dl><div><dt>Lits</dt><dd class="vide">à préciser</dd></div><div><dt>' + (CH ? 'Salle d’eau' : 'Couchages') + '</dt><dd class="vide">à préciser</dd></div><div><dt>La nuit</dt><dd class="vide">' + (M.prix ? 'dès ' + euros(M.prix) : 'votre prix') + '</dd></div></dl>' +
          '<button type="button" class="bt" data-chambre="' + e(n) + '">Demander ' + (CH ? 'cette chambre' : 'ce logement') + ' ' + FLECHE + '</button></div>' +
        '</article>';
      }).join('') + '</section>';
    } else if (!CH) {
      var spec = [];
      if (M.capa) spec.push(['Voyageurs', M.capa]);
      if (NCH) spec.push(['Chambres', NCH]);
      if (M.classement) spec.push(['Classement', nettoie(M.classement)]);
      h += '<section class="fiche-gite"><p class="rub">Le gîte en bref</p><dl>' + (spec.length ? spec.map(function (s) { return '<div><dt>' + e(s[0]) + '</dt><dd>' + e(s[1]) + '</dd></div>'; }).join('') :
        '<div><dt>Voyageurs</dt><dd class="vide">à préciser</dd></div><div><dt>Chambres</dt><dd class="vide">à préciser</dd></div>') + '</dl>' +
        lien('reserver', 'Demander mes dates ' + FLECHE, 'bt plein') + '</section>';
    }
    if (reste.length > moitie) h += '<div class="reportage" data-ids="' + ids(reste.slice(moitie)) + '"></div>';

    /* le confort, en grands mots */
    var conf = EQ.length ? EQ : null;
    h += '<section class="confort"><p class="rub">Le confort</p>' +
      (conf ? '<p class="mots-confort">' + conf.map(function (m, i) { return '<span class="rv" style="--i:' + i + '">' + e(m) + '</span>'; }).join('<span class="sep" aria-hidden="true">/</span>') + '</p>' :
        '<p class="mots-confort vides"><span>Wifi ?</span><span class="sep" aria-hidden="true">/</span><span>Jardin ?</span><span class="sep" aria-hidden="true">/</span><span>Parking ?</span></p><p class="a-ecrire">Ce que vos hôtes trouveront chez vous, en quelques mots.</p>') +
      (CH ? '<p class="compris">Compris dans la nuit, comme dans toute chambre d’hôtes : <b>le petit-déjeuner</b> et <b>le linge de maison</b>.</p>' : '') +
    '</section>';
    return h + folio(1);
  }

  /* ============ AUTOUR : le carnet de route ============ */
  function pageAutour() {
    var ouvA = prendre(PAYSAGE) || COUV;
    var h = ouvPhoto('autour-ouv', ouvA, '', cap(M.ville) + ' et ses environs.',
      e(DANS ? cap(DANS) + '.' : (VILLES.length ? VILLES.map(function (v) { return v[0] + ' à ' + v[1] + ' km'; }).join(', ') + '.' : '')),
      ouvA !== COUV ? '<p class="note-ph">Photo d’illustration</p>' : '');
       if (AUTOUR.length) {
      h += '<section class="lieux"><p class="rub">À voir, du plus proche au plus loin</p><ol>' + AUTOUR.slice(0, 8).map(function (a) {
        return '<li class="rv"><span class="km">' + a[2] + '<small>km</small></span><span class="lieu">' + e(insec(nettoie(a[0]))) + '</span><span class="type">' + e(a[1]) + '</span></li>';
      }).join('') + '</ol><p class="petit">Distances à vol d’oiseau depuis la maison.</p></section>';
    }
    h += '<section class="carnet">' +
      '<div class="carnet-ph">' + fig(prendre(PAYSAGE.concat(DETAILS)), { c: 'c1', tailles: '40vw' }) + fig(prendre(PAYSAGE.concat(DETAILS)), { c: 'c2', tailles: '30vw' }) + '</div>' +
      '<div class="carnet-txt"><p class="rub">Les adresses de ' + e(PRENOM || 'la maison') + '</p>' +
      '<h2>' + titreMots('Ce qu’on ne trouve pas dans les guides.') + '</h2>' +
      '<ul class="adresses"><li><b>Le marché</b><span class="a-ecrire">le jour, la place</span></li><li><b>La table du soir</b><span class="a-ecrire">votre adresse préférée</span></li><li><b>La balade</b><span class="a-ecrire">le chemin à ne pas manquer</span></li><li><b>Pour la pluie</b><span class="a-ecrire">le musée, la cave, l’atelier</span></li></ul>' +
      '</div></section>';
    if (VILLES.length) {
      h += '<section class="villes">' + VILLES.slice(0, 3).map(function (v) { return '<p class="rv"><span class="km">' + v[1] + '<small>km</small></span><span>' + e(v[0]) + '</span></p>'; }).join('') + '</section>';
    }
    return h + folio(2);
  }

  /* ============ PRATIQUE ============ */
  function pagePratique() {
    var tarifs = CH ? [['La nuit pour deux', 'petit-déjeuner compris'], ['Une personne seule', 'la nuit'], ['Personne en plus', 'lit d’appoint, enfant'], ['Table d’hôtes', 'le dîner, sur réservation']] :
      [['La nuit', 'hors saison'], ['La semaine', 'en été'], ['Le week-end', 'deux nuits'], ['Le ménage', 'en fin de séjour']];
    var h = ouvPhoto('pratique-ouv', prendre([px(PH.petitdej, ''), SOIR].concat(DETAILS)) || COUV, '', 'Tout savoir avant de venir.',
      'Les prix, les heures, les réponses. Pour le reste, ' + e(HOTE) + ' répond.');    h += '<section class="tarifs"><div class="tarifs-tete"><p class="rub">Les tarifs</p>' +
      (M.prix ? '<p class="des">dès <b>' + euros(M.prix) + '</b> la nuit</p>' : '<p class="des a-ecrire-grand">Vos tarifs ici</p>') +
      '<p class="petit">En direct : le prix de ' + e(HOTE) + ', sans frais de réservation ajoutés.</p>' + fig(prendre(PROPRES.concat([px(PH.petitdej, '')], DETAILS)), { c: 'tarifs-ph', tailles: '(max-width: 760px) 100vw, 40vw' }) + '</div>' +
      '<dl>' + tarifs.map(function (t) { return '<div class="rv"><dt>' + e(t[0]) + '<small>' + e(t[1]) + '</small></dt><dd class="vide">' + (M.prix && /nuit pour deux|^La nuit$/.test(t[0]) ? euros(M.prix) : 'votre prix') + '</dd></div>'; }).join('') +
      '<div class="rv"><dt>Taxe de séjour<small>par personne et par nuit</small></dt><dd>selon la commune</dd></div></dl></section>';
    h += '<section class="heures"><div class="heure rv"><p class="rub">Arrivée</p><p class="h-grand">' + e(M.arrivee ? 'dès ' + M.arrivee : 'en fin d’après-midi') + '</p></div><div class="heure rv"><p class="rub">Départ</p><p class="h-grand">' + e(M.depart ? 'avant ' + M.depart : 'en fin de matinée') + '</p></div>' +
      '<div class="heure rv"><p class="rub">Compris</p><p class="h-moyen">' + (CH ? 'Petit-déjeuner, linge de maison' : '<span class="vide">draps, serviettes, ménage : à préciser</span>') + '</p></div></section>';
    var faq = [
      ['Comment réserver\u00a0?', 'Sur la page Réserver : choisissez vos dates et envoyez la demande. ' + HOTEC + ' vous confirme.'],
      ['Faut-il payer en ligne\u00a0?', 'Non. Rien n’est payé sur ce site : le règlement se convient directement avec ' + HOTE + '.'],
      ['Les animaux sont-ils acceptés\u00a0?', EQ.some(function (x) { return /animau/i.test(x); }) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre message, ' + HOTE + ' vous dira.'],
      [CH ? 'Le petit-déjeuner est-il compris\u00a0?' : 'Le linge est-il fourni\u00a0?', CH ? 'Oui, comme dans toute chambre d’hôtes, il est compris dans la nuit et servi à la maison.' : 'Dites-le dans votre demande : ' + HOTE + ' vous précisera ce qui est fourni.'],
      ['Peut-on arriver tard\u00a0?', 'Prévenez simplement de votre heure d’arrivée dans votre message.'],
      ['Et si je dois annuler\u00a0?', 'Les conditions sont celles de ' + HOTE + ' : demandez-les en réservant.']
    ];
    h += '<section class="faq"><div class="faq-tete"><p class="rub">Les questions des voyageurs</p>' + fig(prendre(PROPRES.concat(DETAILS, pxs(PH.chambres, ''))), { c: 'faq-ph', tailles: '(max-width: 760px) 100vw, 30vw' }) + '</div><div class="faq-l">' + faq.map(function (q, i) {
      return '<details class="rv"' + (i === 0 ? ' open' : '') + '><summary><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></summary><p>' + e(q[1]) + '</p></details>';
    }).join('') + '</div></section>';
    var adr = nettoie(M.adr);
    var dest = M.lat && M.lon ? M.lat + ',' + M.lon : encodeURIComponent((adr ? adr + ', ' : '') + M.cp + ' ' + M.ville);
    h += '<section class="venir"><div class="venir-txt"><p class="rub">Venir</p><h2>' + titreMots('La route jusqu’ici.') + '</h2>' +
      '<p class="adresse">' + (adr ? e(adr) + '<br>' : '') + e((M.cp || '') + ' ' + M.ville) + '</p>' +
      (M.lat ? '<p class="petit">GPS ' + Number(M.lat).toFixed(5) + ', ' + Number(M.lon).toFixed(5) + '</p>' : '') +
      '<div class="actions"><a class="bt plein" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + dest + '" target="_blank" rel="noopener">Itinéraire ' + FLECHE + '</a>' +
      '<a class="bt" href="https://waze.com/ul?' + (M.lat ? 'll=' + M.lat + ',' + M.lon : 'q=' + dest) + '&amp;navigate=yes" target="_blank" rel="noopener">Waze</a></div></div>' +
      '<div class="venir-route">' + (VILLES.length ? VILLES.slice(0, 3).map(function (v) { return '<p class="rv"><span>' + e(v[0]) + '</span><b>' + v[1] + ' km</b></p>'; }).join('') : '') +
      '<p class="rv ici"><span>' + e(GENERIQUE ? 'La maison' : NOM) + '</span><b>vous y êtes</b></p></div></section>';
    return h + folio(3);
  }

  /* ============ RÉSERVER ============ */
  function pageReserver() {
    var pieces = LOG.length ? LOG : (CH && NCH > 1 ? Array.apply(null, { length: Math.min(NCH, 6) }).map(function (x, i) { return 'Chambre ' + (i + 1); }) : []);
    var p = prendre(CHAMBRES_PH.concat(pxs(PH.chambres, ''), [SOIR], DETAILS)) || COUV;
    var h = '<section class="resa">' +
      '<div class="resa-ph"><figure class="ph propre-ou-non">' + img(p, '(max-width: 760px) 100vw, 40vw') + '</figure>' +
        '<div class="resa-ph-mots"><p class="rub">Votre demande</p><p class="resa-titre">' + titreMots('Vos dates chez ' + (PRENOM || (GENERIQUE ? 'nous' : NOM)) + '.') + '</p></div></div>' +
      '<form class="resa-form" novalidate onsubmit="return false">' +
        '<fieldset class="bloc-dates"><legend>Vos dates</legend>' +
          '<p class="aide" aria-live="polite">Touchez le jour d’arrivée, puis le jour de départ.</p>' +
          '<div class="cal" role="group" aria-label="Calendrier"></div>' +
        '</fieldset>' +
        '<fieldset class="bloc-qui"><legend>Voyageurs</legend>' +
          '<div class="compteurs">' +
            '<div class="cpt" data-cpt="adultes"><span>Adultes</span><button type="button" data-d="-1" aria-label="Un adulte de moins">−</button><output>2</output><button type="button" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
            '<div class="cpt" data-cpt="enfants"><span>Enfants</span><button type="button" data-d="-1" aria-label="Un enfant de moins">−</button><output>0</output><button type="button" data-d="1" aria-label="Un enfant de plus">+</button></div>' +
          '</div>' +
          (pieces.length ? '<div class="choix-ch" role="radiogroup" aria-label="' + (CH ? 'Chambre' : 'Logement') + '"><button type="button" role="radio" aria-checked="true" data-ch="">Peu importe</button>' + pieces.map(function (n) { return '<button type="button" role="radio" aria-checked="false" data-ch="' + e(n) + '">' + e(n) + '</button>'; }).join('') + '</div>' : '') +
        '</fieldset>' +
        '<fieldset class="bloc-mot"><legend>Un mot</legend>' +
          '<label class="champ"><span>Votre prénom</span><input type="text" name="qui" autocomplete="given-name" placeholder="Camille"></label>' +
          '<label class="champ"><span>Votre message</span><textarea name="mot" rows="3" placeholder="Nous arrivons vers 18 h, avec un chien…"></textarea></label>' +
        '</fieldset>' +
        '<div class="note" aria-live="polite">' +
          '<p class="note-rub">Votre demande</p>' +
          '<p class="note-dates">Choisissez vos dates</p>' +
          '<p class="note-msg"></p>' +
          '<div class="envoi">' +
            (MOBILE ? '<a class="bt plein env-sms" href="#">Envoyer par SMS</a>' : '') +
            (MAIL ? '<a class="bt env-mail" href="#">Envoyer par mail</a>' : '') +
            (TEL ? '<a class="bt env-tel" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') +
          '</div>' +
          '<p class="petit">Aucun paiement en ligne. ' + e(HOTEC) + ' vous confirme la réservation.</p>' +
        '</div>' +
      '</form>' +
    '</section>';
    return h + folio(4);
  }

  /* ============ le pied, commun à toutes les pages ============ */
  function pied() {
    var noms = (M.credits || []).filter(Boolean);
    return '<footer class="pied">' +
      '<div class="pied-haut">' +
        '<p class="pied-nom">' + String(NOM).split(/\s+/).map(function (m) { return '<span class="tm">' + e(insec(m)) + '</span>'; }).join(' ') + '</p>' +
        '<p class="pied-ou">' + e(GENREC + ' à ' + M.ville) + (DANS ? ', ' + e(DANS) : '') + '</p>' +
        '<div class="pied-contact">' + (TEL ? '<a href="tel:' + TEL + '">' + e(TELTXT) + '</a>' : '') + (MAIL ? '<a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') + '</div>' +
        '<nav class="pied-nav" aria-label="Pages">' + PAGES.map(function (p) { return lien(p.id, e(p.nom)); }).join('') + '</nav>' +
      '</div>' +
      '<div class="pied-bas">' +
        '<p class="credits">' + (ILLUS || PAYSAGE.length ? 'Photos d’illustration' + (noms.length ? ' : ' + e(noms.join(', ')) + ' (Pexels)' : '') + ', à remplacer par les vôtres.' : '') +
        (PROPRES.length && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + '</p>' +
        '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '</div>' +
      '<p class="pied-msg">Maquette Kazura : autant de pages que vous voulez. Elle vous plaît ? Répondez au message.</p>' +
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
  var tete = '<header class="tete">' +
    '<a class="marque" href="#accueil" data-aller="accueil"><b>' + e(GENERIQUE ? M.ville : NOM) + '</b><small>' + e(GENERIQUE ? GENRE : GENRE + ' à ' + M.ville) + '</small></a>' +
    '<nav class="menu" aria-label="Menu principal">' + PAGES.map(function (p) { return lien(p.id, e(p.nom)); }).join('') + '</nav>' +
    '<a class="bt plein tete-resa" href="#reserver" data-aller="reserver">Réserver</a>' +
    '<button type="button" class="bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button>' +
  '</header>';
  var menuTel = '<div id="menu-tel" class="menu-tel" hidden><div class="mt-g" aria-hidden="true"></div><div class="mt-d" aria-hidden="true"></div><nav aria-label="Menu">' +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="--i:' + i + '"><small>' + (i + 1) + '</small>' + e(p.nom) + '</a>'; }).join('') +
    (TEL ? '<a class="mt-tel" href="tel:' + TEL + '" style="--i:5">' + e(TELTXT) + '</a>' : '') + '</nav></div>';
  var volets = '<div class="volets" aria-hidden="true"><div class="vl vl-g"><i></i></div><div class="vl vl-d"><i></i></div><div class="rai"></div>' +
    '<div class="vl-mots"><p class="vl-p1"></p><p class="vl-p2"></p></div></div>';
  var vis = '<div class="vis" role="dialog" aria-modal="true" aria-label="Photos" hidden><figure class="vis-ph"><img alt=""></figure>' +
    '<button type="button" class="vis-f" aria-label="Fermer">×</button><button type="button" class="vis-p" aria-label="Photo précédente">‹</button><button type="button" class="vis-s" aria-label="Photo suivante">›</button><p class="vis-n"></p></div>';

  D.body.innerHTML = (SANSBANDE ? '' : bande() + voletProprio()) + tete + menuTel +
    '<main id="site">' +
      '<section class="page" id="p-accueil" data-page="accueil">' + pageAccueil() + '</section>' +
      '<section class="page" id="p-maison" data-page="maison" hidden>' + pageMaison() + '</section>' +
      '<section class="page" id="p-autour" data-page="autour" hidden>' + pageAutour() + '</section>' +
      '<section class="page" id="p-pratique" data-page="pratique" hidden>' + pagePratique() + '</section>' +
      '<section class="page" id="p-reserver" data-page="reserver" hidden>' + pageReserver() + '</section>' +
    '</main>' + pied() + volets + vis + ouvertureHtml();
  /* l'ouverture (07/12) : la une du magazine. Le nom se compose en caractères sur le papier, lettre après lettre dans le désordre
     d'une composition ; puis un coup de cutter le tranche net à mi-hauteur, les deux moitiés de la page s'écartent et découvrent
     la couverture, sa photo en plein cadre. */
  function ouvertureHtml() {
    var n = 0, lettres = String(TITRE).replace(/\s+/g, ' ');
    var total = lettres.replace(/ /g, '').length || 1;
    var nom = lettres.split(' ').map(function (m) {
      return '<span class="ouv-mot">' + Array.prototype.map.call(m, function (c) { var i = n++; return '<span style="animation-delay:' + Math.round(((i * 7 + 3) % total) / total * 520) + 'ms">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ');
    var dedans = '<div class="ouv-in"><p class="ouv-num">' + e(SAISON + ' ' + ANNEE) + '</p><p class="ouv-nom">' + nom + '</p><p class="ouv-lieu">' + e(cap(GENRE) + ' à ' + M.ville) + '</p></div>';
    return '<div class="ouv" aria-hidden="true"><div class="ouv-m ouv-haut">' + dedans + '</div><div class="ouv-m ouv-bas">' + dedans + '</div><i class="ouv-coupe"></i></div>';
  }
  if (SANSBANDE) H.classList.add('sansbande');
  rendreReportages(true);
  D.title = M.titre || (NOM + ', ' + GENRE + ' à ' + M.ville);

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (W.Lenis && !CALME) {
    lenis = new W.Lenis({ lerp: 0.11, wheelMultiplier: 1, smoothWheel: true, syncTouch: false });
  }
  var SY = W.scrollY || 0;
  function surDefile(y) { SY = y; }
  if (lenis) lenis.on('scroll', function (l) { surDefile(l.scroll); });
  else W.addEventListener('scroll', function () { surDefile(W.scrollY); }, { passive: true });

  /* ---------- apparitions ---------- */
  var vigie = 'IntersectionObserver' in W ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); vigie.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function guetter(racine) {
    $$('.rv, .mots, .ouverture, h2', racine).forEach(function (el) { if (vigie && !CALME) vigie.observe(el); else el.classList.add('vu'); });
  }

  /* ---------- titre de couverture ajusté à la largeur (mesuré une fois, pas au défilement) ---------- */
  function ajuster() {
    $$('.ajuste').forEach(function (el) {
      var bloc = el.parentNode; el.style.fontSize = '100px';
      /* 10/12 : --titre-mot = 1, le titre passe sur plusieurs lignes et c'est le mot le plus long qui fixe la taille */
      var parMot = getComputedStyle(bloc).getPropertyValue('--titre-mot').trim() === '1';
      el.style.whiteSpace = parMot ? 'normal' : '';
      var w = parMot ? Math.max.apply(null, $$('.tm', el).map(function (x) { return x.offsetWidth; }).concat([1])) : el.scrollWidth, dispo = bloc.clientWidth;
      if (!w || !dispo) return;
      var cs = getComputedStyle(bloc);
      var max = parseFloat(cs.getPropertyValue('--titre-max')) || 400;
      var fvh = parseFloat(cs.getPropertyValue('--titre-vh')) || 1;
      max = Math.min(max, W.innerHeight * fvh);
      var min = parseFloat(cs.getPropertyValue('--titre-min')) || 40;
      var t = Math.max(min, Math.min(max, 100 * dispo / w * 0.985));
      el.style.fontSize = t + 'px';
      el.classList.toggle('deux', !parMot && t <= min + 0.5 && el.scrollWidth > dispo);
    });
    /* 10/12 : les noms composés ne se coupent plus aux traits d'union ; si le mot le plus long dépasse, le titre rapetisse juste assez */
    $$('.ouv-ph h1, .vue-leg .grand, .pied-nom, .page h2').forEach(function (el) {
      var pa = el.parentNode, cp = getComputedStyle(pa);
      var dispo = Math.min(el.clientWidth, pa.clientWidth - (parseFloat(cp.paddingLeft) || 0) - (parseFloat(cp.paddingRight) || 0));
      if (!dispo || dispo < 0) return;
      el.style.fontSize = '';
      var mots = $$('.m, .tm', el);
      if (!mots.length) return;
      var w = Math.max.apply(null, mots.map(function (x) { return x.offsetWidth; }));
      if (w > dispo) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * dispo / w * 0.97) + 'px';
    });
  }

  /* ---------- volets : changements de page ---------- */
  var VO = $('.volets'), P1 = $('.vl-p1'), P2 = $('.vl-p2');
  function fermerVolets(t1, t2, fin) {
    P1.textContent = t1 || ''; P2.textContent = t2 || '';
    VO.classList.remove('ouverts', 'ouvre'); VO.classList.add('actif');
    void VO.offsetWidth;
    VO.classList.add('ferme');
    setTimeout(fin, CALME ? 10 : 620);
  }
  function ouvrirVolets(apres) {
    VO.classList.add('ouvre');
    VO.classList.remove('ferme');
    setTimeout(function () { VO.classList.remove('actif', 'ouvre'); VO.classList.add('ouverts'); if (apres) apres(); }, CALME ? 10 : 1050);
  }

  /* ---------- pages ---------- */
  var courante = 'accueil', enCours = false;
  var mesures = [];
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-aller]').forEach(function (a) { a.classList.toggle('ici', a.getAttribute('data-aller') === id); if (a.closest('.menu')) a.setAttribute('aria-current', a.getAttribute('data-aller') === id ? 'page' : 'false'); });
    courante = id; H.setAttribute('data-page', id);
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else W.scrollTo(0, 0);
    SY = 0;
    guetter($('#p-' + id));
    requestAnimationFrame(function () { ajuster(); mesurer(); });
  }
  function aller(id, sansVolet) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (id === courante && !sansVolet) { if (lenis) lenis.scrollTo(0); else W.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (sansVolet || CALME) { montrer(id); return; }
    if (enCours) return; enCours = true;
    var p = PAGES.filter(function (x) { return x.id === id; })[0];
    /* 10/12 : le volet montre le numéro et la rubrique, jamais le mot de l'onglet qu'on vient de toucher */
    fermerVolets((PAGES.indexOf(p) + 1) + ' / ' + NPAGES, p.rub, function () {
      montrer(id);
      setTimeout(function () { ouvrirVolets(function () { enCours = false; }); }, 320);
    });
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

  /* ---------- menu du téléphone : deux volets qui se ferment, le menu peint dessus ---------- */
  var MT = $('#menu-tel'), BM = $('.bt-menu');
  function fermerMenu() {
    if (MT.hidden) return;
    MT.classList.remove('ouvert'); BM.setAttribute('aria-expanded', 'false'); BM.textContent = 'Menu';
    setTimeout(function () { MT.hidden = true; }, CALME ? 0 : 420);
    if (lenis) lenis.start();
  }
  BM.addEventListener('click', function () {
    if (!MT.hidden) { fermerMenu(); return; }
    MT.hidden = false; void MT.offsetWidth; MT.classList.add('ouvert'); BM.setAttribute('aria-expanded', 'true'); BM.textContent = 'Fermer';
    if (lenis) lenis.stop();
  });

  /* ---------- en-tête : posé sur la photo, puis sur le papier ---------- */
  var TETE = $('.tete');
  if (vigie) {
    var sentinelle = D.createElement('div'); sentinelle.className = 'sentinelle'; $('#site').insertBefore(sentinelle, $('#site').firstChild);
    new IntersectionObserver(function (en) { TETE.classList.toggle('pose', !en[0].isIntersecting); }).observe(sentinelle);
  }

  /* ---------- la FAQ : la réponse glisse, à l'ouverture comme à la fermeture (10/12) ---------- */
  $$('.faq details').forEach(function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (ev) {
      if (CALME || !d.animate) return;
      ev.preventDefault();
      if (d.getAttribute('data-anim')) return;
      d.setAttribute('data-anim', '1');
      var ouvrir = !d.open, h0 = d.offsetHeight, bt = parseFloat(getComputedStyle(d).borderTopWidth) || 0;
      d.style.overflow = 'hidden';
      if (ouvrir) d.open = true;
      var h1 = ouvrir ? d.offsetHeight : s.offsetHeight + bt;
      var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.22,.7,.2,1)' });
      var r = d.querySelector('p');
      if (r) r.animate({ opacity: ouvrir ? [0, 1] : [1, 0], transform: ouvrir ? ['translateY(-8px)', 'none'] : ['none', 'translateY(-6px)'] }, { duration: ouvrir ? 520 : 300, easing: 'ease-out' });
      a.onfinish = function () { if (!ouvrir) d.open = false; d.style.overflow = ''; d.removeAttribute('data-anim'); mesurer(); };
    });
  });
  /* ---------- l'édito replié ---------- */
  $$('.lire').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.previousElementSibling, o = t.classList.toggle('replie');
      b.textContent = o ? 'Lire la suite' : 'Replier'; b.setAttribute('aria-expanded', String(!o)); mesurer();
    });
  });

  /* ---------- parallaxe des grandes photos (la vue, les pleins cadres) ---------- */
  var vh = W.innerHeight, plx = [];
  function mesurer() {
    derSY = -1;
    vh = W.innerHeight;
    var y0 = lenis ? lenis.scroll : W.scrollY;
    plx = $$('.page:not([hidden]) .plx').map(function (el) { var r = el.getBoundingClientRect(); return { el: el.querySelector('img') || el, haut: r.top + y0, h: r.height }; });
  }
  var derSY = -1;
  function boucle() {
    if (SY === derSY) return;      /* rien n'a bougé : on ne touche à rien */
    derSY = SY;
    if (!CALME && !FIXE) {
      for (var i = 0; i < plx.length; i++) {
        var o = plx[i], c = (o.haut + o.h / 2) - (SY + vh / 2);
        if (Math.abs(c) < vh * 1.5) o.el.style.transform = 'translate3d(0,' + (c * -0.07).toFixed(1) + 'px,0) scale(1.12)';
      }
    }
  }
  function raf(t) { if (lenis) lenis.raf(t); boucle(); requestAnimationFrame(raf); }
  requestAnimationFrame(raf);
  var tRes;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { if (rendreReportages()) guetter($('#p-maison')); ajuster(); mesurer(); dessinerCal(); }, 150); });

  /* ---------- visionneuse ---------- */
  var VIS = $('.vis'), VI = $('.vis-ph img'), VN = $('.vis-n'), vi = 0;
  function visMontrer(i) {
    vi = (i + REPORTAGE.length) % REPORTAGE.length; var p = REPORTAGE[vi];
    VI.src = p.s; VI.alt = p.leg || ('Photo ' + (vi + 1)); VI.style.filter = p.f || '';
    VN.textContent = (vi + 1) + ' / ' + REPORTAGE.length + (p.propre ? '' : ', photo d’illustration');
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

  /* ---------- la demande de réservation ---------- */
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
    var deux = W.innerWidth > 1100;
    CAL.innerHTML = '<div class="cal-nav"><button type="button" class="c-av" aria-label="Mois précédent"' + (R.mois <= 0 ? ' disabled' : '') + '>‹</button><button type="button" class="c-ap" aria-label="Mois suivant"' + (R.mois >= 16 ? ' disabled' : '') + '>›</button></div>' +
      '<div class="cal-mois">' + moisHtml(R.mois) + (deux ? moisHtml(R.mois + 1) : '') + '</div>';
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
  $$('.cpt').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var k = c.getAttribute('data-cpt'), d = +b.getAttribute('data-d');
      if (k === 'adultes') R.ad = Math.max(1, Math.min(16, R.ad + d)); else R.en = Math.max(0, Math.min(12, R.en + d));
      c.querySelector('output').textContent = k === 'adultes' ? R.ad : R.en; note();
    });
  });
  function choisirChambre(n) {
    R.ch = n || '';
    $$('.choix-ch button').forEach(function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-ch') === R.ch)); });
    note();
  }
  $$('.choix-ch button').forEach(function (b) { b.addEventListener('click', function () { choisirChambre(b.getAttribute('data-ch')); }); });
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-chambre]'); if (!b) return;
    history.pushState(null, '', '#reserver'); aller('reserver');
    setTimeout(function () { choisirChambre(b.getAttribute('data-chambre')); }, 700);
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
    var aide = $('.bloc-dates .aide'); if (aide) aide.textContent = R.arr && !R.dep ? 'Et maintenant, le jour du départ.' : R.dep ? 'C’est noté. Touchez un autre jour pour recommencer.' : 'Touchez le jour d’arrivée, puis le jour de départ.';
    var msg = message();
    nm.textContent = msg;
    var sms = $('.env-sms'), mail = $('.env-mail');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(msg);
    $('.note').classList.toggle('prete', !!(R.arr && R.dep));
  }
  note();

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

  /* ---------- départ : l'ouverture (la une tranchée), puis la page demandée ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  montrer($('#p-' + depart) ? depart : 'accueil');
  function lancer() { ajuster(); mesurer(); }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(lancer); else setTimeout(lancer, 300);
  setTimeout(lancer, 900);
  var OUV = $('.ouv');
  var LENT = +((/[?&]lent=([\d.]+)/.exec(Q) || [])[1]) || 1;
  VO.classList.add('ouverts');
  if (H.classList.contains('ouv-cours') && depart === 'accueil') {
    if (lenis) lenis.stop();
    if (LENT > 1 && D.getAnimations) (function ralentir() { D.getAnimations().forEach(function (a) { if (a.playbackRate !== 1 / LENT) a.playbackRate = 1 / LENT; }); if (OUV.isConnected) requestAnimationFrame(ralentir); })();
    // le nom tient dans la largeur, mot par mot
    var ajusterNom = function () {
      $$('.ouv-nom', OUV).forEach(function (nom) {
        nom.style.fontSize = '';
        var dispo = innerWidth * 0.9, large = Math.max.apply(null, $$('.ouv-mot', nom).map(function (m) { return m.offsetWidth; }));
        if (large > dispo) nom.style.fontSize = (parseFloat(getComputedStyle(nom).fontSize) * dispo / large) + 'px';
      });
    };
    ajusterNom(); if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajusterNom);
    var imgCouv = $('.couv-p1 img'), photoPrete = !imgCouv, policesPretes = !D.fonts, t0 = performance.now(), ouvert = false;
    if (imgCouv) { var fini = function () { photoPrete = true; }; if (imgCouv.complete) (imgCouv.decode ? imgCouv.decode().then(fini, fini) : fini()); else { imgCouv.addEventListener('load', function () { imgCouv.decode ? imgCouv.decode().then(fini, fini) : fini(); }); imgCouv.addEventListener('error', fini); } }
    if (D.fonts) D.fonts.ready.then(function () { policesPretes = true; });
    var ouvrir = function () {
      if (ouvert) return; ouvert = true;
      H.classList.add('ouv-part');
      setTimeout(function () { H.classList.remove('ouv-cours'); H.classList.add('entree'); }, 300 * LENT);
      setTimeout(function () { H.classList.remove('ouv-part'); OUV.parentNode.removeChild(OUV); if (lenis) lenis.start(); }, 1500 * LENT);
    };
    W.ouvrirUne = ouvrir;
    if (!/[?&]tenir/.test(Q)) (function guette() {   /* ?tenir garde la une composée, W.ouvrirUne() la tranche */
      var t = performance.now() - t0;
      if ((t > 850 * LENT && photoPrete && policesPretes) || t > 2500 * LENT) ouvrir(); else setTimeout(guette, 50);
    })();
  } else {
    H.classList.remove('ouv-cours'); OUV.parentNode.removeChild(OUV); H.classList.add('entree');
  }
})();
