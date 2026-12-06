/* Chambres d'hôtes et gîtes, DA « La veillée » (Kazura, 05/12/2026).
   Toute la maquette est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
   L'idée : la maison vue le soir, de l'intérieur. Tout est dans le noir et chaque photo s'allume depuis un point de lumière.
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 donne la version calme. */
(function () {
  'use strict';
  var M = window.MAISON || {};
  var D = document, H = D.documentElement, W = window;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  if (/[?&]sansbande/.test(Q)) H.classList.add('sansbande');

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function euros(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  /* un titre : les mots composés (Tourville-sur-Sienne) ne se coupent jamais à leurs traits d'union */
  function tt(s) {
    var mots = String(s || '').split(' ');
    return mots.map(function (m, i) {
      var h = /-/.test(m) ? '<span style="white-space:nowrap">' + e(m) + '</span>' : e(m);
      return (i && (mots[i].length <= 2 || /^\d+$/.test(mots[i])) ? ' ' : (i ? ' ' : '')) + h;   /* « Chambre 1 », « Le Pigeonnier » : jamais de mot seul à la ligne */
    }).join('');
  }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  function sansAccent(s) { return (s.normalize ? s.normalize('NFD').replace(/[̀-ͯ]/g, '') : s).toLowerCase(); }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';
  var GAUCHE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.4 4 7.4 12l8 8 1.4-1.4L10.2 12l6.6-6.6z" fill="currentColor"/></svg>';
  var DROITE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8.6 4 8 8-8 8-1.4-1.4 6.6-6.6-6.6-6.6z" fill="currentColor"/></svg>';
  var CROIX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z" fill="currentColor"/></svg>';
  var FLAMME = '<span class="flamme" aria-hidden="true"><i></i><b></b></span>';

  /* ---------- la maison, en mots ---------- */
  var CH = M.cat !== 'gite';
  var LOG = [];
  (function () {
    var vus = {};
    (M.logements || []).forEach(function (n) { n = nettoie(n); var k = sansAccent(n); if (n && !vus[k]) { vus[k] = 1; LOG.push(n); } });
  })();
  var NCH = LOG.length || M.nbch || 0;
  var GENRE = CH ? 'chambres d’hôtes' : 'gîte';
  var GENREC = CH ? 'Chambres d’hôtes' : 'Gîte';
  var NOM = cap(nettoie(M.nom)) || (GENREC + ' à ' + M.ville);
  var GENERIQUE = !!M.generique;
  var TITRE = GENERIQUE ? M.ville : NOM;
  var SURTITRE = GENERIQUE ? GENREC + ' à' : GENREC + ' à ' + M.ville;
  var PRENOM = nettoie(M.prenom);
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var HOTEC = PRENOM || (CH ? 'Vos hôtes' : 'Le propriétaire');
  var A_HOTE = PRENOM ? 'à ' + PRENOM : (CH ? 'à vos hôtes' : 'au propriétaire');
  /* « 2 Clés » : « 2 clés » ; « 3 épis / Confort » : « 3 épis » (la gamme reste à dire par l'hôte) */
  var CLASSE = nettoie(M.classement).split('/')[0].trim().replace(/(Clés?|Épis?|Étoiles?)/g, function (m) { return m.toLowerCase(); });
  var REPOND = (!PRENOM && CH) ? 'vous répondent' : 'vous répond';
  var PAR_HOTE = PRENOM ? 'par ' + PRENOM : (CH ? 'par vos hôtes' : 'par le propriétaire');
  var DANS = nettoie(M.dans);
  var MOBILE = (M.mobile || '').replace(/\D/g, '');
  var FIXE_T = (M.fixe || '').replace(/\D/g, '');
  var TEL = MOBILE || FIXE_T;
  var TELTXT = TEL.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  var MAIL = M.mail || '';
  var EQ = (M.eq || []).map(nettoie).filter(Boolean);
  var EQS = sansAccent(EQ.join(' | '));
  var A_CHEM = /chemin|poele/.test(EQS), A_SPA = /spa|jacuzzi|sauna/.test(EQS), A_TABLE = /table d/.test(EQS);
  var A_JARDIN = /jardin/.test(EQS), A_TERRASSE = /terrasse/.test(EQS), A_ANIMAUX = /animaux/.test(EQS);
  var AUTOUR = (M.autour || []).slice().sort(function (a, b) { return a[2] - b[2]; });
  var VILLES = M.villes || [];
  var PAYS = { mer: 'la mer', montagne: 'la montagne', sud: 'les collines', vignes: 'les vignes', riviere: 'la rivière', foret: 'la forêt', campagne: 'la campagne' }[M.paysage] || 'la campagne';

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
  var PHRASES = DESC.join(' ').replace(/([.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛ«])/g, '$1\u0001').split('\u0001').map(function (s) { return s.trim(); }).filter(Boolean);
  function choisir(re) {
    var bon = PHRASES.filter(function (s) { return s.length > 40 && s.length < 170 && !/\d{2}\s?\d{2}|€|tarif|prix|réserv|www|@|wifi/i.test(s); });
    var aime = bon.filter(function (s) { return re.test(s); });
    return aime[0] || '';
  }
  var CITATION = choisir(/calme|vue|jardin|maison|charme|lumi|repos|nature|pierre|terrasse|vallée|for[eê]t|chaleur|caract/i) || (PHRASES.filter(function (s) { return s.length > 40 && s.length < 170; })[0] || '');
  var MOT_SOIR = choisir(/soir|nuit|feu|chemin|bain|spa|étoile|silence|calme|veill|couch/i);

  /* ---------- les photos ---------- */
  var PROPRES = (M.photos || []).map(function (p, i) {
    return { s: p.s, m: p.m || p.s, l: p.l || 1600, h: p.h || 1067, propre: true, petit: !!p.petit, clair: !!p.clair, i: i };
  });
  var PD = M.pd || {}, PH = M.ph || {};
  function px(k) {
    if (!k) return null;
    var d = PD[k] || [1600, 1067];
    return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], propre: false, clair: /^(matin|mer|montagne|sud|vignes|riviere|foret|campagne)/.test(k) };
  }
  function pxs(l) { return (l || []).map(px).filter(Boolean); }
  var ILLUS = PROPRES.length < 3;
  var COUV = PROPRES.length ? (PROPRES[M.couv || 0] || PROPRES[0]) : px((PH.couv || [])[0]);
  var COUV2 = PROPRES.length > 1 ? PROPRES.filter(function (p) { return p !== COUV; })[0] : px((PH.couv || [])[1]);
  var REPORTAGE = PROPRES.slice();
  if (ILLUS) REPORTAGE = REPORTAGE.concat(pxs(PH.maison));
  var CHAMBRES_PH = PROPRES.length >= 3 ? PROPRES.slice(1).concat(PROPRES.slice(0, 1)) : pxs(PH.chambres);
  var LUM = pxs(PH.lumieres);
  if (PROPRES.length >= 3) { LUM[1] = CHAMBRES_PH[0]; LUM[0] = PROPRES.length >= 4 ? PROPRES[PROPRES.length - 2] : COUV; if (LUM[0] === LUM[1]) LUM[0] = COUV; }
  var PAYSAGE = pxs(PH.paysage);

  function fig(p, cls, o) {
    o = o || {};
    if (!p) return '<figure class="ph ' + (cls || '') + '"></figure>';
    var mention = o.mention && !p.propre ? '<span class="mention">photo d’illustration</span>' : '';
    var f = '<figure class="ph ' + (p.clair ? 'clair ' : '') + (cls || '') + '" style="--ar:' + p.l + ' / ' + p.h + (o.pos ? ';--pos:' + o.pos : '') + '"' + (o.data || '') + '>' +
      '<img src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' 1600w" sizes="' + (o.sizes || '(max-width: 960px) 100vw, 55vw') + '" alt="' + e(o.alt || '') + '"' + (o.eager ? '' : ' loading="lazy"') + ' decoding="async">' +
      '<i class="lueur"></i><i class="nuit-ph"></i>' + mention + '</figure>';
    /* la photo rayonne : sa propre lumière déborde dans la nuit autour d'elle quand elle est allumée */
    if (o.halo) f = '<div class="rayonne ' + (o.wcls || '') + '"><img class="halo" src="' + e(p.m) + '" alt="" aria-hidden="true"' + (o.eager ? '' : ' loading="lazy"') + ' decoding="async">' + f + '</div>';
    return f;
  }

  /* ---------- les pages ---------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', lum: 'La lanterne de l’entrée' },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'Le gîte', lum: 'La lampe de chevet' },
    { id: 'veillee', nom: 'La veillée', lum: A_CHEM ? 'Le feu' : 'La bougie' },
    { id: 'autour', nom: 'Autour', lum: 'La fenêtre, au matin' },
    { id: 'reserver', nom: 'Réserver', lum: 'La lettre à la bougie' }
  ];
  function lienPage(id, txt, cls) { return '<a href="#' + id + '" data-aller="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }

  function faits() {
    var f = [];
    if (CH && NCH) f.push(NCH + (NCH > 1 ? ' chambres' : ' chambre'));
    if (!CH && M.capa) f.push('jusqu’à ' + M.capa + ' personnes');
    if (!CH && NCH) f.push(NCH + (NCH > 1 ? ' chambres' : ' chambre'));
    if (CLASSE) f.push(CLASSE);
    if (CH) f.push('petit-déjeuner compris');
    f.push('en direct avec ' + HOTE);
    return '<p class="faits">' + f.map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + '</p>';
  }

  function accueil() {
    var disp = (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
    var bloc = '<div class="bloc">' +
      '<div><p class="etiq surt monte">' + e(SURTITRE) + (DANS && !GENERIQUE ? ', ' + DANS.split(', ').map(function (x) { return '<span class="nw">' + e(x) + '</span>'; }).join(', ') : '') + '</p>' +
      '<h1 class="titre g1 nom ajuste" data-lignes="3" data-lignes-large="2">' + tt(TITRE) + '</h1></div>' +
      '<div><p class="chapo accroche monte">Ici, on vient pour le soir : le calme, la lumière basse, une vraie nuit.</p>' +
      '<p class="txt monte" style="margin-top:14px">On réserve ici, <b>en direct avec ' + e(HOTE) + '</b> : pas de plateforme entre vous, pas de frais de réservation.</p>' +
      '<div class="bts monte">' + lienPage('reserver', 'Demander mes dates ' + FLECHE, 'bt plein') + lienPage('chambres', (CH ? 'Voir les chambres' : 'Voir le gîte'), 'bt') + '</div>' +
      faits() + '</div></div>';
    var heros;
    if (disp === 'b') heros = fig(COUV, 'allume', { eager: 1, sizes: '(max-width: 960px) 100vw, 70vw', mention: 1, halo: 1, wcls: 'r-couv' }) + bloc;
    else if (disp === 'c') heros = fig(COUV, 'p1 allume', { eager: 1, sizes: '(max-width: 960px) 100vw, 32vw', mention: 1, halo: 1, wcls: 'r-p1' }) + bloc + fig(COUV2, 'p2', { sizes: '22vw', halo: 1, wcls: 'r-p2' });
    else heros = bloc + fig(COUV, 'allume', { eager: 1, sizes: '(max-width: 960px) 100vw, 46vw', mention: 1, halo: 1, wcls: 'r-couv' });

    var desc = DESC.slice(0, 3);
    var chapo = CITATION;
    var reste = desc.filter(function (p) { return p.indexOf(chapo) < 0; });
    if (!chapo) chapo = '';
    var motG = chapo
      ? '<p class="etiq monte">Le mot de la maison</p><p class="chapo monte">' + e(chapo) + '</p>' + (PRENOM ? '<p class="signe monte">' + e(PRENOM) + '</p>' : '')
      : '<p class="etiq monte">Le mot de la maison</p><p class="chapo sans monte">' + e(cap(GENRE)) + ' à ' + e(M.ville) + (DANS ? ', ' + e(DANS) : '') + '. <span class="trou-mot">Ici, vos mots : la maison, son histoire, ce que vous aimez y offrir le soir.</span></p>';
    var bref = [];
    if (CH) bref.push(['Chambres', NCH ? NCH + '' : 'à préciser']);
    else { bref.push(['Capacité', M.capa ? M.capa + ' personnes' : 'à préciser']); if (NCH) bref.push(['Chambres', NCH + '']); }
    if (CLASSE) bref.push(['Classement', CLASSE]);
    if (CH) bref.push(['Petit-déjeuner', 'compris dans la nuit']);
    if (A_CHEM) bref.push(['Le soir', 'cheminée ou poêle']);
    if (A_SPA) bref.push(['Détente', 'spa, jacuzzi ou sauna']);
    if (A_TABLE) bref.push(['Table d’hôtes', 'sur réservation']);
    bref.push(['Réservation', 'en direct, sans commission']);
    var motD = (reste.length ? reste.map(function (p) { return '<p class="txt monte">' + e(p) + '</p>'; }).join('') :
      '<p class="txt monte">À ' + e(M.ville) + ', ' + e(PAYS) + ' s’endort tôt. On rentre de la journée, on retrouve une chambre calme, une lampe, un vrai lit. Le matin, ' + (CH ? 'le petit-déjeuner est servi à la maison.' : 'la maison est à vous.') + '</p>') +
      '<ul class="bref monte">' + bref.map(function (b) { return '<li><span>' + e(b[0]) + '</span><b>' + e(b[1]) + '</b></li>'; }).join('') + '</ul>';

    var lum = [
      { p: LUM[1], nm: 'La lampe de chevet', va: CH ? 'Les chambres' : 'Le gîte', id: 'chambres' },
      { p: LUM[2], nm: A_CHEM ? 'Le feu, le soir' : 'Une bougie sur la table', va: 'La veillée', id: 'veillee' },
      { p: LUM[0], nm: 'La lanterne de l’entrée', va: 'Venir, réserver', id: 'reserver' },
      { p: LUM[3], nm: 'La fenêtre, au matin', va: 'Autour', id: 'autour' }
    ];
    var invite = px(PH.invite);
    return '<section class="page" id="p-accueil" aria-label="Accueil">' +
      '<div class="heros larg">' + heros + '</div>' +
      '<div class="sec"><div class="mot larg"><div>' + motG + '</div><div>' + motD + '</div></div></div>' +
      '<div class="sec serre"><div class="larg"><div class="lumieres-t"><div><p class="etiq monte">Les lumières de la maison</p><h2 class="titre g2 monte ajuste">Le soir, <em>une lampe</em> après l’autre</h2></div>' +
        '<p class="txt monte">Chaque lumière ouvre une partie de la maison. Descendez : elles s’allument une à une.</p></div>' +
        '<div class="lumieres">' + lum.map(function (l, i) {
          return '<a class="lumiere" href="#' + l.id + '" data-aller="' + l.id + '">' + fig(l.p, '', { sizes: '(max-width: 640px) 50vw, 25vw', halo: 1 }) +
            '<span class="nm">' + e(l.nm) + '</span><span class="va">' + e(l.va) + ' ' + FLECHE + '</span></a>';
        }).join('') + '</div></div></div>' +
      '<div class="sec invite">' + fig(invite, '', { sizes: '100vw' }) + '<div class="bloc larg" style="margin-left:0">' +
        '<p class="etiq monte">Venez un soir</p><h2 class="titre g2 monte ajuste">' + (PRENOM ? e(PRENOM) + ' vous <em>attend</em>' : 'On vous <em>attend</em>') + '</h2>' +
        '<p class="txt monte">Écrivez vos dates et vos envies pour la soirée : la demande part de votre téléphone, par SMS ou par mail, et ' + e(HOTE) + ' ' + REPOND + ' directement.</p>' +
        '<div class="bts monte">' + lienPage('reserver', 'Écrire ma demande ' + FLECHE, 'bt plein') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') + '</div></div></div>' +
    '</section>';
  }

  function ptete(id, etiq, titre, txt) {
    var pg = PAGES.filter(function (p) { return p.id === id; })[0];
    return '<header class="ptete larg"><div><p class="etiq">' + FLAMME + e(pg.lum) + '</p><h1 class="titre g1 ajuste" data-lignes="2">' + titre + '</h1></div>' +
      '<div>' + (txt || '') + '</div></header>';
  }

  function chambres() {
    var lignes = [];
    if (CH) {
      var n = Math.max(NCH ? Math.min(NCH, 5) : 2, Math.min(LOG.length, 5)) || 2;
      for (var i = 0; i < n; i++) lignes.push({ nom: LOG[i] || 'Chambre ' + (i + 1), lbl: 'Chambre ' + (i + 1) + (NCH ? ' sur ' + NCH : ''), dire: 'Le lit, la salle d’eau, la vue : à préciser ' + PAR_HOTE + '.' });
    } else {
      if (LOG.length) LOG.slice(0, 4).forEach(function (l) { lignes.push({ nom: l, lbl: 'Le gîte', dire: 'Les pièces, les lits, la vue : à préciser ' + PAR_HOTE + '.' }); });
      else {
        lignes.push({ nom: 'Le séjour', lbl: 'Au rez-de-chaussée', dire: A_CHEM ? 'La pièce à vivre, et son coin du feu.' : 'La pièce à vivre : à décrire ' + PAR_HOTE + '.' });
        lignes.push({ nom: 'Les chambres', lbl: NCH ? NCH + ' chambres' : 'À l’étage', dire: 'Les lits, les draps, la vue : à préciser ' + PAR_HOTE + '.' });
        lignes.push({ nom: 'Le soir', lbl: M.capa ? 'Jusqu’à ' + M.capa + ' personnes' : 'Le gîte entier', dire: 'Toute la maison pour vous, du dîner jusqu’au matin.' });
      }
    }
    var phs = CHAMBRES_PH.length ? CHAMBRES_PH : pxs(PH.chambres);
    var rangs = lignes.map(function (l, i) {
      var p = phs[i % phs.length];
      return '<article class="chambre larg" data-ch="' + e(l.nom) + '">' +
        '<div class="ch-ph">' + fig(p, 'ch', { sizes: '(max-width: 960px) 100vw, 60vw', mention: 1, halo: 1 }) + '<span class="etat">La lampe est éteinte</span></div>' +
        '<div><p class="etiq monte">' + e(l.lbl) + '</p><h2 class="titre g2 ajuste monte">' + tt(l.nom) + '</h2>' +
        '<p class="a-dire monte">' + e(l.dire) + '</p>' +
        '<button type="button" class="inter monte" aria-pressed="false"><span class="plaque"><span class="creux"><span class="bascule"></span></span></span>' +
          '<span class="lbl"><b>Allumer</b><small>la lampe de chevet</small></span></button>' +
        '<div class="bts monte"><button type="button" class="bt" data-demande="' + e(CH ? l.nom : '') + '">' + (CH ? 'Demander cette chambre ' : 'Demander mes dates ') + FLECHE + '</button></div></div>' +
      '</article>';
    }).join('');
    var gal = REPORTAGE.map(function (p, i) {
      return '<button type="button" data-vis="' + i + '"' + (p.propre ? ' data-propre' : '') + ' style="--g:' + (p.l / p.h).toFixed(3) + '" aria-label="Agrandir la photo ' + (i + 1) + '">' + fig(p, '', { sizes: '(max-width: 640px) 50vw, 25vw' }) + '</button>';
    }).join('');
    var eqTxt = EQ.filter(function (x) { return !/table d|petit-d/i.test(x); }).map(function (x) { return x.toLowerCase().replace(/^wifi$/, 'le wifi'); });
    var confort = eqTxt.length
      ? 'Ici : <span>' + e(eqTxt.join(', ')) + '</span>.'
      : 'Le confort de la maison : <span class="trou-mot">à préciser ' + e(PAR_HOTE) + '</span>.';
    return '<section class="page" id="p-chambres" aria-label="' + e(PAGES[1].nom) + '">' +
      ptete('chambres', '', CH ? 'Les <em>chambres</em>' : 'Le <em>gîte</em>',
        '<p class="chapo">' + (CH ? 'Une lampe par chambre.' : 'Toute la maison, le soir.') + '</p><p class="txt" style="margin-top:12px">Touchez l’interrupteur en laiton pour allumer la lampe. ' + (NCH && CH ? e(NCH) + ' chambres, réservées en direct.' : '') + '</p>') +
      '<div class="rangs">' + rangs + '</div>' +
      '<div class="sec"><div class="larg"><div class="lumieres-t"><div><p class="etiq monte">La maison en photos</p><h2 class="titre g2 monte ajuste">Tout <em>voir</em></h2></div>' +
        '<p class="txt monte">' + (PROPRES.length ? 'Touchez une photo pour l’agrandir.' : 'Photos d’illustration, à remplacer par les vôtres. Touchez une photo pour l’agrandir.') + '</p></div>' +
        '<div class="galerie r' + (REPORTAGE.length % 3) + '">' + gal + '</div></div></div>' +
      '<div class="sec serre confort"><div class="larg"><p class="etiq monte">Le confort</p><p class="titre g3 monte" style="margin-top:16px">' + confort + '</p>' +
        (CH ? '<p class="txt monte" style="margin-top:20px">Le linge de maison et le petit-déjeuner sont compris dans la nuit, comme dans toute chambre d’hôtes.</p>' : '') + '</div></div>' +
    '</section>';
  }

  function veillee() {
    var ms = [];
    ms.push({ k: 'rentrer', t: 'Rentrer', p: px(PH.rentrer), chapo: 'Le soir, on rentre de la journée.',
      txt: 'À ' + M.ville + ', ' + PAYS + ' s’endort tôt. On pose les sacs, on ouvre la fenêtre sur le silence, on reste un moment sans rien faire.', petit: 'Vous arriverez tard ? Dites-le ' + A_HOTE + ' dans votre demande.' });
    if (A_CHEM) ms.push({ k: 'feu', t: 'Le feu', p: px(PH.feu), chapo: 'La maison a son coin du feu.', txt: 'Cheminée ou poêle : on s’y assoit avec un livre, on tend les mains, le bois craque et l’on ne regarde plus l’heure.', petit: 'Le bois, l’usage du feu : à préciser ' + PAR_HOTE + '.' });
    if (A_SPA) ms.push({ k: 'bain', t: 'Le bain', p: px(PH.bain), chapo: 'Se glisser dans l’eau chaude quand l’air fraîchit.', txt: 'La maison propose un espace de détente : spa, jacuzzi ou sauna. Le plus beau moment, c’est la nuit, quand tout le reste est éteint.', petit: 'Les horaires et l’accès : à préciser ' + PAR_HOTE + '.' });
    if (A_TABLE) ms.push({ k: 'table', t: 'La table', p: px(PH.table), chapo: 'Dîner ici, à la table de la maison.', txt: 'La table d’hôtes se réserve avec la chambre : il suffit de le dire dans votre demande.', petit: 'Le menu, les jours et le prix : à préciser ' + PAR_HOTE + '.' });
    if (A_JARDIN || A_TERRASSE) ms.push({ k: 'dehors', t: 'Dehors', p: px(PH.dehors), chapo: (A_JARDIN && A_TERRASSE ? 'Le jardin, la terrasse' : A_JARDIN ? 'Le jardin' : 'La terrasse') + ', quand il fait doux.', txt: 'Un dernier verre dehors, une lampe posée sur la table, les bruits de la nuit à la place de ceux de la ville.' });
    ms.push({ k: 'ciel', t: 'La nuit', p: px(PH.ciel), chapo: 'Loin des villes, la nuit est vraiment noire.', txt: 'Si le ciel est clair, on voit les étoiles depuis ' + M.ville + '. Puis le silence, des draps frais, et un sommeil qui ne ressemble pas à celui de la semaine.' });
    if (!A_CHEM && !A_SPA && !A_TABLE) ms.splice(1, 0, { k: 'salon', t: 'Lire', p: px(PH.salon), chapo: 'Une lampe, un fauteuil, un livre.', txt: 'Le soir, on retrouve ce qu’on n’a plus le temps de faire chez soi : lire, parler doucement, ne rien prévoir.' });
    ms.push({ k: 'matin', t: 'Le matin', p: PROPRES.length > 3 ? PROPRES[3] : px(PH.matin), chapo: CH ? 'Le petit-déjeuner est compris dans la nuit.' : 'Le matin, la maison est à vous.',
      txt: CH ? 'Il est servi à la maison. Ce qu’il y a sur la table (le pain, les confitures, les produits d’ici) : à raconter ' + PAR_HOTE + '.' : 'La cuisine, la terrasse, le temps de traîner. Rien ne presse, la journée peut attendre.' });
    var html = ms.map(function (m, i) {
      var large = i === 0;
      return '<article class="moment larg' + (large ? ' large' : '') + '">' +
        '<div class="m-ph">' + fig(m.p, '', { sizes: large ? '100vw' : '(max-width: 960px) 100vw, 62vw', mention: 1, halo: 1, pos: m.k === 'ciel' ? '50% 60%' : '' }) + '</div>' +
        '<div class="m-txt"><div><h2 class="titre g2 monte">' + tt(m.t) + '</h2><p class="chapo monte">' + e(m.chapo) + '</p></div>' +
        '<div><p class="txt monte">' + e(m.txt) + '</p>' + (m.petit ? '<p class="petit monte">' + e(m.petit) + '</p>' : '') + '</div></div>' +
      '</article>';
    }).join('');
    var mots = MOT_SOIR ? '<p class="chapo">« ' + e(MOT_SOIR) + ' »</p>' + (PRENOM ? '<p class="txt" style="margin-top:10px;color:var(--feu)">' + e(PRENOM) + '</p>' : '')
      : '<p class="chapo">Ce que le soir réserve, à ' + e(M.ville) + '.</p><p class="txt" style="margin-top:12px">La journée est faite pour sortir. Le soir, c’est la maison qui compte.</p>';
    return '<section class="page" id="p-veillee" aria-label="La veillée">' + ptete('veillee', '', 'La <em>veillée</em>', mots) + html +
      '<div class="sec serre"><div class="larg" style="text-align:center"><p class="chapo monte">Une soirée comme celle-ci se réserve en direct.</p><div class="bts monte" style="justify-content:center;margin-top:24px">' + lienPage('reserver', 'Écrire ma demande ' + FLECHE, 'bt plein') + '</div></div></div>' +
    '</section>';
  }

  function autour() {
    var lieux = AUTOUR.slice(0, 8).map(function (a) {
      return '<li class="monte"><span class="km">' + e(a[2]) + '<small>km</small></span><span class="n">' + e(nettoie(a[0])) + '</span><span class="ty">' + e(a[1] || '') + '</span></li>';
    }).join('');
    var villes = VILLES.length ? '<p class="txt monte" style="margin-top:26px">Les villes : ' + VILLES.map(function (v) { return '<b>' + e(v[0]) + '</b> à ' + e(v[1]) + ' km'; }).join(', ') + '.</p>' : '';
    return '<section class="page" id="p-autour" aria-label="Autour">' +
      ptete('autour', '', 'Demain, <em>autour</em>', '<p class="chapo">Le soir est à la maison, la journée est à ' + e(PAYS) + '.</p><p class="txt" style="margin-top:12px">Les lieux à voir près de ' + e(M.ville) + ', du plus proche au plus loin.</p>') +
      '<div class="sec serre"><div class="autour-g larg"><div>' + (lieux ? '<ul class="lieux">' + lieux + '</ul>' : '<p class="chapo trou-mot">Les lieux à voir autour de la maison : à remplir.</p>') + villes + '</div>' +
        fig(PAYSAGE[0], '', { sizes: '(max-width: 960px) 100vw, 40vw', mention: 1 }) + '</div></div>' +
      '<div class="sec serre"><div class="larg"><p class="etiq monte">Les adresses ' + (PRENOM ? 'd’' + e(PRENOM) : 'de la maison') + '</p><h2 class="titre g2 monte ajuste">Ce qu’on vous <em>conseille</em></h2>' +
        '<div class="adresses">' + [['Pour dîner', 'Le restaurant du soir, à remplir'], ['Le marché', 'Le jour, l’endroit, à remplir'], ['La promenade', 'Celle qu’on fait au matin, à remplir']].map(function (a) {
          return '<div class="monte"><b>' + e(a[0]) + '</b><span class="trou-mot">' + e(a[1]) + '</span></div>'; }).join('') + '</div></div></div>' +
      '<div class="sec serre"><div class="paysages larg">' + fig(PAYSAGE[1], '', { sizes: '(max-width: 960px) 100vw, 60vw' }) + fig(PAYSAGE[2], '', { sizes: '(max-width: 960px) 100vw, 40vw' }) + '</div></div>' +
    '</section>';
  }

  /* les envies du soir : une bougie chacune, et sa ligne dans la demande */
  var ENVIES = [{ k: 'tard', l: 'Arriver tard', m: 'Nous arriverons sans doute après 20 h : est-ce possible ?' },
    { k: 'deux', l: 'Un séjour à deux', m: 'C’est un séjour à deux, pour une occasion particulière.' }];
  if (A_TABLE) ENVIES.push({ k: 'table', l: 'Dîner à la table d’hôtes', m: 'Nous aimerions dîner à la table d’hôtes, si c’est possible.' });
  else ENVIES.push({ k: 'diner', l: 'Une adresse pour dîner', m: 'Auriez-vous une adresse pour dîner le soir ?' });
  if (A_CHEM) ENVIES.push({ k: 'feu', l: 'Un feu le soir', m: 'Pourrons-nous faire un feu le soir ?' });
  if (A_SPA) ENVIES.push({ k: 'bain', l: 'Le bain du soir', m: 'Nous aimerions profiter du spa : quels sont les horaires ?' });
  if (ENVIES.length < 5 && CH) ENVIES.push({ k: 'tot', l: 'Partir tôt', m: 'Nous partirons tôt : un petit-déjeuner plus matinal serait-il possible ?' });
  if (ENVIES.length < 5 && A_ANIMAUX) ENVIES.push({ k: 'chien', l: 'Venir avec le chien', m: 'Nous viendrions avec notre chien.' });
  if (ENVIES.length < 5) ENVIES.push({ k: 'calme', l: 'La chambre la plus calme', m: 'Si possible, la chambre la plus calme.' });
  var HAUTEURS = [66, 52, 78, 58, 70];

  function reserver() {
    var choixCh = CH ? ['Peu importe'].concat(LOG.length ? LOG : (NCH ? Array.apply(null, Array(Math.min(NCH, 6))).map(function (x, i) { return 'Chambre ' + (i + 1); }) : [])) : [];
    var prix = M.prix ? '<p class="prix">' + euros(M.prix) + '</p><p>la nuit' + (CH ? ', petit-déjeuner compris' : '') + '.</p><p>Selon la saison et le nombre de nuits : à préciser ' + e(PAR_HOTE) + '.</p>'
      : '<p class="prix trou-mot">Vos tarifs ici</p><p>Le prix de la nuit, selon la saison : à préciser ' + e(PAR_HOTE) + '. Rien n’est payé sur ce site.</p>';
    var faq = [
      ['Faut-il verser des arrhes ?', 'C’est à voir avec ' + HOTE + ' quand ' + (PRENOM ? 'la réponse' : 'la réponse') + ' arrive : rien n’est payé sur ce site, la demande part simplement de votre téléphone.'],
      ['Peut-on arriver tard le soir ?', 'Allumez la bougie « Arriver tard » plus haut : la phrase s’ajoute à votre demande, et ' + HOTE + ' ' + (!PRENOM && CH ? 'vous diront' : 'vous dira') + ' comment faire.'],
      ['Les animaux sont-ils acceptés ?', A_ANIMAUX ? 'Oui, sur demande : précisez-le dans votre message.' : 'À demander dans votre message, ' + HOTE + ' ' + (!PRENOM && CH ? 'vous répondront' : 'vous répondra') + '.'],
      ['Y a-t-il une taxe de séjour ?', 'Dans la plupart des communes, une petite taxe de séjour s’ajoute au prix de la nuit. ' + HOTEC + ' ' + (!PRENOM && CH ? 'vous en donneront' : 'vous en donnera') + ' le montant.']
    ];
    var gps = M.lat && M.lon ? (+M.lat).toFixed(5) + ', ' + (+M.lon).toFixed(5) : '';
    var adr = [nettoie(M.adr), [M.cp, M.ville].filter(Boolean).join(' ')].filter(Boolean);
    return '<section class="page" id="p-reserver" aria-label="Réserver">' +
      ptete('reserver', '', 'Réserver <em>en direct</em>', '<p class="chapo">Écrivez votre soirée.</p><p class="txt" style="margin-top:12px">Vos dates, vos envies : la demande s’écrit à mesure, puis part de votre téléphone, par SMS ou par mail. ' + e(HOTEC) + ' ' + REPOND + ' pour confirmer.</p>') +
      '<div class="sec resa larg">' +
        '<form class="formu" onsubmit="return false">' +
          '<fieldset class="champ"><legend class="etiq">Vos dates</legend><p class="aide">Touchez le jour d’arrivée, puis celui du départ.</p><div class="cal"></div></fieldset>' +
          '<fieldset class="champ"><legend class="etiq">Vous serez</legend><div class="compte">' +
            '<div><span>Adultes</span><button type="button" data-c="a" data-d="-1" aria-label="Un adulte de moins">−</button><output class="o-a">2</output><button type="button" data-c="a" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
            '<div><span>Enfants</span><button type="button" data-c="e" data-d="-1" aria-label="Un enfant de moins">−</button><output class="o-e">0</output><button type="button" data-c="e" data-d="1" aria-label="Un enfant de plus">+</button></div></div></fieldset>' +
          (choixCh.length > 1 ? '<fieldset class="champ"><legend class="etiq">La chambre</legend><div class="choix choix-ch">' + choixCh.map(function (c, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-ch="' + e(i ? c : '') + '">' + e(c) + '</button>'; }).join('') + '</div></fieldset>' : '') +
          '<fieldset class="champ"><legend class="etiq">Vos envies pour le soir</legend><p class="aide">Allumez une bougie par envie : sa phrase s’ajoute à la demande.</p>' +
            '<div class="bougies">' + ENVIES.map(function (v, i) {
              return '<button type="button" class="bg" aria-pressed="false" data-env="' + v.k + '" style="--h:' + HAUTEURS[i % 5] + 'px">' + FLAMME + '<span class="cire"></span><span class="bg-l">' + e(v.l) + '</span></button>';
            }).join('') + '</div></fieldset>' +
          '<div class="champ duo"><label><span class="etiq">Votre prénom</span><input class="saisie i-prenom" autocomplete="given-name" placeholder="Votre prénom"></label>' +
            '<label><span class="etiq">Un mot</span><textarea class="saisie i-mot" rows="2" placeholder="Une question, une occasion, une heure d’arrivée…"></textarea></label></div>' +
        '</form>' +
        '<aside class="lettre" aria-live="polite">' + FLAMME + '<p class="etiq">Votre demande</p><p class="duree">Vos <em>dates</em></p><p class="corps"></p>' +
          '<div class="bts">' + (MOBILE ? '<a class="bt plein env-sms" href="#">Envoyer par SMS ' + FLECHE + '</a>' : '') + (MAIL ? '<a class="bt env-mail" href="#">Envoyer par mail</a>' : '') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') + '</div>' +
          '<p class="note">Rien n’est payé ni envoyé tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même. ' + e(HOTEC) + ' ' + REPOND + ' pour confirmer.</p></aside>' +
      '</div>' +
      '<div class="sec serre"><div class="larg"><p class="etiq monte">L’essentiel</p><h2 class="titre g2 monte ajuste" style="margin:14px 0 40px">Bon à <em>savoir</em></h2>' +
        '<div class="prat"><div class="monte"><h3>Les tarifs</h3>' + prix + '</div>' +
        '<div class="monte"><h3>Arrivée et départ</h3><p>L’heure d’arrivée, le soir, et celle du départ, le matin : <span class="trou-mot">à préciser ' + e(PAR_HOTE) + '</span>.</p></div>' +
        '<div class="monte"><h3>Ce qui est compris</h3><p>' + (CH ? 'Le petit-déjeuner et le linge de maison sont compris dans la nuit, comme dans toute chambre d’hôtes.' : 'Le linge, le ménage, le chauffage : <span class="trou-mot">à préciser ' + e(PAR_HOTE) + '</span>.') + '</p></div></div>' +
        '<div class="faq"><div><p class="etiq monte">Les questions</p></div><div>' + faq.map(function (f) { return '<details class="monte"><summary>' + e(f[0]) + '</summary><p>' + e(f[1]) + '</p></details>'; }).join('') + '</div></div>' +
        '<div class="venir"><div><p class="etiq monte">Venir</p><p class="adr monte">' + adr.map(e).join('<br>') + '</p>' + (gps ? '<p class="txt monte" style="margin-top:10px">GPS ' + e(gps) + '</p>' : '') + '</div>' +
          '<div class="bts monte">' + (gps ? '<a class="bt" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(M.lat + ',' + M.lon) + '">Itinéraire ' + FLECHE + '</a><a class="bt" target="_blank" rel="noopener" href="https://waze.com/ul?ll=' + encodeURIComponent(M.lat + ',' + M.lon) + '&amp;navigate=yes">Waze</a>' : '') + '</div></div>' +
      '</div></div>' +
    '</section>';
  }

  function pied() {
    var noms = (M.credits || []);
    return '<footer class="pied"><span class="bougie-p">' + FLAMME + '</span><div class="larg">' +
      '<div class="pied-g"><div><p class="etiq">' + tt(NOM) + '</p><h2 class="titre g3" style="margin-top:14px">Votre site peut avoir <em>autant de pages</em> que vous voulez.</h2>' +
        '<p class="pages-plus">Par exemple : <i>une page par chambre</i>, ' + (A_SPA ? '<i>le spa et ses horaires</i>, ' : '<i>le coin détente</i>, ') + (A_TABLE ? '<i>la table d’hôtes et ses menus</i>, ' : '<i>le petit-déjeuner</i>, ') + '<i>les séjours en amoureux</i>, <i>une nuit à offrir</i>, <i>le livre d’or</i>, <i>la maison en hiver</i>, <i>en anglais et en allemand</i>.</p></div>' +
        '<div class="contact"><b>' + e(NOM) + '</b>' + e([nettoie(M.adr), [M.cp, M.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')) + '<br>' + (TEL ? '<a class="lien" href="tel:' + TEL + '">' + e(TELTXT) + '</a><br>' : '') + (MAIL ? '<a class="lien" href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') +
        '<div class="bts" style="margin-top:22px">' + lienPage('reserver', 'Réserver en direct ' + FLECHE, 'bt plein') + '</div></div></div>' +
      '<p class="apercu">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<div class="bas"><p class="credits">' + (noms.length ? 'Photos d’illustration : ' + e(noms.join(', ')) + ' (Pexels), à remplacer par les vôtres.' : '') +
        (PROPRES.length && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + '</p>' +
        '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
      '<p class="pied-msg">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }

  /* ---------- la bande et le volet du propriétaire (hors du faux site), mêmes taux que chambres-hotes--direct-v2 ---------- */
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
      '<button type="button" class="bande-bt" aria-expanded="false" aria-controls="volet-proprio"><span class="lg">Ce que votre site vous rapporte</span><span class="ct">Le calcul</span> ' + FLECHE + '</button></div>';
  }
  function voletProprio() {
    var prix = M.prix || (CH ? 85 : 110);
    return '<div id="volet-proprio" class="vp" role="dialog" aria-modal="true" aria-label="Ce que votre site vous rapporte" hidden><div class="vp-int">' +
      '<button type="button" class="vp-fermer">Revenir au site ×</button>' +
      '<div class="vp-g"><p class="vp-bj">Bonjour' + (PRENOM ? ' ' + e(PRENOM) : '') + ',</p>' +
        '<h2>Sur votre site, une réservation ne paie <em>aucune commission</em>.</h2>' +
        '<p>Les plateformes vous font connaître, et c’est utile. Mais sur chaque nuit réservée chez elles, elles gardent une part. Votre site, lui, ne prend rien : il accueille ceux qui vous cherchent par votre nom, ceux qui reviennent, ceux à qui l’on vous a recommandé.</p>' +
        '<p class="vp-q">Faites le calcul avec vos chiffres.</p></div>' +
      '<div class="vp-d"><fieldset class="vp-plats"><legend>Vos plateformes</legend><div class="vp-chips">' + PLATS.map(function (p) {
          var on = VUES.length ? VUES.indexOf(p.k) >= 0 : p.k === 'airbnb';
          return '<button type="button" class="chip" aria-pressed="' + on + '" data-k="' + p.k + '" title="' + e(p.d) + '"><b>' + e(p.n) + '</b><small>' + String(p.t).replace('.', ',') + ' %</small></button>';
        }).join('') + '</div>' + (VUES.length ? '<p class="petit">Cochées d’après une recherche rapide sur votre nom : à corriger si besoin.</p>' : '') + '</fieldset>' +
        '<label class="curseur"><span>Prix moyen d’une nuit</span><output class="o-prix">' + euros(prix) + '</output><input type="range" class="r-prix" min="40" max="400" step="5" value="' + prix + '"></label>' +
        '<label class="curseur"><span>Nuits réservées par an</span><output class="o-nuits">90 nuits</output><input type="range" class="r-nuits" min="10" max="320" step="5" value="90"></label>' +
        '<div class="vp-res"><div class="barre" aria-hidden="true"><i class="b-com"></i></div>' +
          '<div class="vp-chiffres"><p><span class="gros c-com">0 €</span>gardés chaque année par les plateformes</p><p><span class="gros c-nuit">0 €</span>de plus pour vous, sur chaque nuit réservée sur votre site</p></div>' +
          '<ul class="vp-detail"></ul>' +
          '<label class="curseur"><span>Si une part de ces nuits arrivait par votre site</span><output class="o-dir">20 %</output><input type="range" class="r-dir" min="0" max="60" step="5" value="20"></label>' +
          '<p class="vp-gain"><span class="gros c-gain">0 €</span> de commissions en moins par an.</p></div>' +
        '<p class="vp-src">Exemple de calcul, pas un conseil. Taux indicatifs relevés le 1er décembre 2026, hors TVA, sur les réservations faites par chaque plateforme ; le vôtre figure dans votre contrat. Airbnb : frais uniques d’environ 15,5 % côté hôte depuis le 13 octobre 2026. Abritel : commission d’environ 12 % depuis le 29 octobre 2026. Booking.com : environ 15 % selon le contrat. Gîtes de France : selon le département. Clévacances : 4 ou 8 % selon la formule. Chambres-hotes.fr et Gites.fr (Holidu) : environ 20 à 23 % selon l’offre.</p>' +
      '</div></div></div>';
  }

  /* ============ construction ============ */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-aller="' + p.id + '">' + e(p.nom) + FLAMME + '</a>'; }).join('');
  var tete = '<header class="tete"><a class="marque" href="#accueil" data-aller="accueil"><b>' + e(GENERIQUE ? M.ville : NOM) + '</b><small>' + e(GENERIQUE ? GENRE : GENRE + ' à ' + M.ville) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' + lienPage('reserver', 'Réserver', 'bt plein bt-resa') +
    '<button type="button" class="bt bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button></header>';
  var menu = '<div class="menu-tel" id="menu-tel" role="dialog" aria-label="Pages">' + PAGES.map(function (p, i) {
    return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="transition-delay:' + (0.06 * i + 0.05) + 's"><span class="titre">' + e(p.nom) + '</span><small>' + e(p.lum) + '</small></a>';
  }).join('') + lienPage('reserver', 'Réserver en direct ' + FLECHE, 'bt plein') + '</div>';
  var bonjour = '<div class="bonjour" aria-hidden="true"><div class="bj-f">' + FLAMME + '<span class="etincelle"></span></div><div class="bj-t">' +
    '<p class="bj-salut">Bonjour' + (PRENOM ? ' ' + e(PRENOM) : '') + ',</p><p class="titre g2 bj-nom">' + e(NOM) + '</p><p class="etiq bj-genre">' + e(GENREC + ' à ' + M.ville) + '</p></div></div>';
  var passage = '<div class="passage" aria-hidden="true"><div class="ps-f">' + FLAMME + '</div><span class="fumee"></span><div class="ps-t"><p class="chapo"></p><p class="titre g2"></p></div></div>';
  var vis = '<div class="vis" role="dialog" aria-label="Photos"><img alt=""><button type="button" class="v-f" aria-label="Fermer">' + CROIX + '</button><button type="button" class="v-p" aria-label="Photo précédente">' + GAUCHE + '</button><button type="button" class="v-s" aria-label="Photo suivante">' + DROITE + '</button><p class="v-n"></p></div>';

  var racine = D.createElement('div');
  racine.innerHTML = bande() + tete + menu + '<main>' + accueil() + chambres() + veillee() + autour() + reserver() + '</main>' + pied() + passage + bonjour + vis + voletProprio();
  while (racine.firstChild) D.body.appendChild(racine.firstChild);

  /* ============ comportement ============ */
  var lenis = null;
  if (!CALME && W.Lenis) {
    lenis = new W.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); W.scrollTo(0, 0); }

  /* l'en-tête prend un fond plein dès qu'on quitte le haut */
  var TETE = $('.tete');
  var plein = false;
  function surDefil() { var p = (W.scrollY || 0) > 30; if (p !== plein) { plein = p; TETE.classList.toggle('pleine', p); } }
  W.addEventListener('scroll', surDefil, { passive: true });

  /* les photos s'allument quand elles arrivent ; la lueur ne bouge que si la photo est à l'écran */
  var io = null;
  if ('IntersectionObserver' in W) {
    io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        var el = en.target;
        if (el.classList.contains('ph')) {
          el.classList.toggle('vu', en.isIntersecting);
          if (en.isIntersecting && !el.classList.contains('ch')) el.classList.add('allume');
          if (en.isIntersecting && el.classList.contains('ch') && !el._touche && !el._minute) {
            el._minute = setTimeout(function () { if (!el._touche) allumerChambre(el, true); }, 2600);
          }
        } else if (en.isIntersecting) { el.classList.add('vu'); io.unobserve(el); }
      });
    }, { threshold: 0.28, rootMargin: '0px 0px -6% 0px' });
  }
  function observer(r) {
    $$('.ph, .monte', r).forEach(function (el) {
      if (FIXE || CALME) { el.classList.add('vu'); if (el.classList.contains('ph')) el.classList.add('allume'); return; }
      if (io) io.observe(el); else el.classList.add('vu', 'allume');
    });
  }

  /* l'interrupteur des chambres */
  function allumerChambre(ph, on) {
    ph.classList.toggle('allume', on);
    var b = $('.inter', ph.closest('.chambre'));
    if (b) { b.setAttribute('aria-pressed', String(on)); $('.lbl b', b).textContent = on ? 'Éteindre' : 'Allumer'; }
    var et = $('.etat', ph.closest('.ch-ph')); if (et) et.textContent = on ? 'La lampe est allumée' : 'La lampe est éteinte';
  }
  $$('.inter').forEach(function (b) {
    b.addEventListener('click', function () {
      var ph = $('.ph', b.closest('.chambre'));
      ph._touche = true; clearTimeout(ph._minute);
      allumerChambre(ph, !ph.classList.contains('allume'));
    });
  });
  if (FIXE || CALME) $$('.ph.ch').forEach(function (p) { allumerChambre(p, true); });

  /* les titres : la taille s'ajuste pour qu'aucun mot ne soit coupé ni ne déborde */
  /* « Tout voir » : une photo d'illustration seule sur la dernière rangée laisse un trou ; on la cache (la visionneuse la garde) */
  function rangees() {
    $$('.galerie').forEach(function (g) {
      var b = $$('button', g);
      b.forEach(function (x) { x.classList.toggle('reste', false); });
      g.classList.toggle('pleine', false);
      if (W.innerWidth <= 640 || b.length < 5 || !g.offsetParent) return;
      var der = b[b.length - 1], seule = b.filter(function (x) { return x.offsetTop === der.offsetTop; }).length === 1;
      if (seule && !der.hasAttribute('data-propre')) { der.classList.toggle('reste', true); g.classList.toggle('pleine', true); }
    });
  }
  function ajuster() {
    rangees();
    $$('.ajuste').forEach(function (el) {
      if (!el.offsetParent) return;
      el.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(el).fontSize), lignes = +((W.innerWidth > 960 && el.getAttribute('data-lignes-large')) || el.getAttribute('data-lignes')) || 0, n = 0;
      var lh = parseFloat(getComputedStyle(el).lineHeight) / fs || 1.05;
      while (n++ < 28 && (el.scrollWidth > el.clientWidth + 1 || (lignes && el.offsetHeight > fs * lh * lignes + 4))) {
        fs *= 0.94; el.style.fontSize = fs + 'px';
      }
    });
  }
  var tAj; W.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(ajuster, 150); });

  /* ---------- d'une page à l'autre : on souffle la bougie, on rallume la suivante ---------- */
  var PS = $('.passage'), courante = null, enCours = false;
  function marquer(id) {
    $$('[data-aller]').forEach(function (a) { if (a.closest('.nav') || a.closest('.menu-tel')) { if (a.getAttribute('data-aller') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
  }
  function afficher(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.id === 'p-' + id); });
    courante = id; marquer(id); enHaut(); surDefil();
    var pg = $('#p-' + id);
    requestAnimationFrame(function () { ajuster(); observer(pg); });
    try { history.replaceState(null, '', '#' + id); } catch (x) {}
  }
  function aller(id, pour) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (pour) pour(); else if (lenis) lenis.scrollTo(0); else W.scrollTo(0, 0); return; }
    if (CALME || enCours) { afficher(id); if (pour) pour(); return; }
    enCours = true;
    var pg = PAGES.filter(function (p) { return p.id === id; })[0];
    $('.ps-t .chapo', PS).textContent = pg.lum;
    $('.ps-t .titre', PS).innerHTML = tt(id === 'accueil' ? NOM : pg.nom);
    PS.classList.remove('ouvre', 'souffle', 'mots'); PS.classList.add('on');
    if (lenis) lenis.stop();
    setTimeout(function () { PS.classList.add('souffle'); afficher(id); }, 420);
    setTimeout(function () { PS.classList.remove('souffle'); PS.classList.add('mots'); }, 820);
    setTimeout(function () { PS.classList.add('ouvre'); if (lenis) lenis.start(); if (pour) pour(); }, 1450);
    setTimeout(function () { PS.classList.remove('on', 'ouvre', 'mots'); enCours = false; }, 2650);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (a) { ev.preventDefault(); aller(a.getAttribute('data-aller')); return; }
    var d = ev.target.closest('[data-demande]');
    if (d) { var ch = d.getAttribute('data-demande'); aller('reserver', function () { choisirChambre(ch); }); }
  });
  W.addEventListener('hashchange', function () { var id = location.hash.slice(1); if (id && id !== courante && $('#p-' + id)) aller(id); });

  /* ---------- le menu du téléphone ---------- */
  var MT = $('.menu-tel'), BM = $('.bt-menu');
  function fermerMenu() { if (MT.classList.contains('ouvert')) { MT.classList.remove('ouvert'); BM.setAttribute('aria-expanded', 'false'); BM.textContent = 'Menu'; if (lenis) lenis.start(); } }
  BM.addEventListener('click', function () {
    if (MT.classList.contains('ouvert')) { fermerMenu(); return; }
    MT.classList.add('ouvert'); BM.setAttribute('aria-expanded', 'true'); BM.textContent = 'Fermer'; if (lenis) lenis.stop();
  });

  /* ---------- la visionneuse ---------- */
  var VI = $('.vis'), vi = 0;
  function voir(i) { vi = (i + REPORTAGE.length) % REPORTAGE.length; var p = REPORTAGE[vi]; $('img', VI).src = p.s; $('.v-n', VI).textContent = (vi + 1) + ' / ' + REPORTAGE.length + (p.propre ? '' : ', photo d’illustration'); }
  function ouvrirVis(i) { voir(i); VI.classList.add('ouverte'); if (lenis) lenis.stop(); $('.v-f', VI).focus(); }
  function fermerVis() { VI.classList.remove('ouverte'); if (lenis) lenis.start(); }
  $$('[data-vis]').forEach(function (b) { b.addEventListener('click', function () { ouvrirVis(+b.getAttribute('data-vis')); }); });
  $('.v-f', VI).addEventListener('click', fermerVis);
  $('.v-p', VI).addEventListener('click', function () { voir(vi - 1); });
  $('.v-s', VI).addEventListener('click', function () { voir(vi + 1); });
  var tx = null;
  VI.addEventListener('touchstart', function (ev) { tx = ev.touches[0].clientX; }, { passive: true });
  VI.addEventListener('touchend', function (ev) { if (tx == null) return; var dx = ev.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) voir(vi + (dx < 0 ? 1 : -1)); tx = null; });
  D.addEventListener('keydown', function (ev) {
    if (VI.classList.contains('ouverte')) { if (ev.key === 'Escape') fermerVis(); if (ev.key === 'ArrowLeft') voir(vi - 1); if (ev.key === 'ArrowRight') voir(vi + 1); }
    else if (ev.key === 'Escape') { fermerMenu(); fermerVP(); }
  });

  /* ---------- la demande ---------- */
  var R = { arr: null, dep: null, a: 2, e: 0, ch: '', env: {} };
  var auj = new Date(); auj.setHours(0, 0, 0, 0);
  var vueM = new Date(auj.getFullYear(), auj.getMonth(), 1);
  var CAL = $('.cal');
  function memeJour(a, b) { return a && b && a.getTime() === b.getTime(); }
  function cal() {
    var y = vueM.getFullYear(), m = vueM.getMonth();
    var premier = (new Date(y, m, 1).getDay() + 6) % 7, nj = new Date(y, m + 1, 0).getDate();
    var h = '<div class="cal-t"><button type="button" class="c-p" aria-label="Mois précédent"' + (y === auj.getFullYear() && m === auj.getMonth() ? ' disabled' : '') + '>' + GAUCHE + '</button><b>' + cap(MOIS[m]) + ' ' + y + '</b><button type="button" class="c-s" aria-label="Mois suivant">' + DROITE + '</button></div><div class="cal-g">' +
      JC.map(function (j) { return '<span class="js">' + j + '</span>'; }).join('');
    for (var i = 0; i < premier; i++) h += '<span></span>';
    for (var d = 1; d <= nj; d++) {
      var dt = new Date(y, m, d), c = [];
      if (memeJour(dt, R.arr)) c.push('arr');
      if (memeJour(dt, R.dep)) c.push('dep');
      if (R.arr && R.dep && dt > R.arr && dt < R.dep) c.push('dans');
      h += '<button type="button" data-j="' + d + '" class="' + c.join(' ') + '"' + (dt < auj ? ' disabled' : '') + ' aria-label="' + JOURS[dt.getDay()] + ' ' + d + ' ' + MOIS[m] + '">' + d + '</button>';
    }
    CAL.innerHTML = h + '</div>';
  }
  CAL.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b || b.disabled) return;
    if (b.classList.contains('c-p')) { vueM.setMonth(vueM.getMonth() - 1); cal(); return; }
    if (b.classList.contains('c-s')) { vueM.setMonth(vueM.getMonth() + 1); cal(); return; }
    var dt = new Date(vueM.getFullYear(), vueM.getMonth(), +b.getAttribute('data-j'));
    if (!R.arr || R.dep || dt <= R.arr) { R.arr = dt; R.dep = null; } else R.dep = dt;
    cal(); lettre();
  });
  $$('.compte button').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-c'), d = +b.getAttribute('data-d');
      R[c] = Math.max(c === 'a' ? 1 : 0, Math.min(c === 'a' ? 12 : 8, R[c] + d));
      $('.o-' + c).textContent = R[c]; lettre();
    });
  });
  function choisirChambre(ch) {
    R.ch = ch || '';
    $$('.choix-ch button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ch') === R.ch)); });
    lettre();
  }
  $$('.choix-ch button').forEach(function (b) { b.addEventListener('click', function () { choisirChambre(b.getAttribute('data-ch')); }); });
  $$('.bg').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-env'), on = !R.env[k];
      R.env[k] = on; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); lettre();
    });
  });
  $('.i-prenom').addEventListener('input', lettre);
  $('.i-mot').addEventListener('input', lettre);
  function dateTxt(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()); }
  function lettre() {
    var nuits = R.arr && R.dep ? Math.round((R.dep - R.arr) / 864e5) : 0;
    var quand = '';
    if (nuits) {
      var memeM = R.arr.getMonth() === R.dep.getMonth();
      quand = 'du ' + dateTxt(R.arr) + (memeM ? '' : ' ' + MOIS[R.arr.getMonth()]) + ' au ' + dateTxt(R.dep) + ' ' + MOIS[R.dep.getMonth()] + ' (' + nuits + (nuits > 1 ? ' nuits' : ' nuit') + ')';
      $('.lettre .duree').innerHTML = '<em>' + nuits + (nuits > 1 ? ' nuits' : ' nuit') + '</em> du ' + e(dateTxt(R.arr)) + (memeM ? '' : ' ' + MOIS[R.arr.getMonth()]) + ' au ' + e(dateTxt(R.dep)) + ' ' + MOIS[R.dep.getMonth()];
    } else if (R.arr) {
      $('.lettre .duree').innerHTML = 'Arrivée le <em>' + e(dateTxt(R.arr)) + ' ' + MOIS[R.arr.getMonth()] + '</em>';
    } else $('.lettre .duree').innerHTML = 'Vos <em>dates</em>';
    var qui = R.a + (R.a > 1 ? ' adultes' : ' adulte') + (R.e ? ' et ' + R.e + (R.e > 1 ? ' enfants' : ' enfant') : '');
    var objet = CH ? 'une chambre' + (R.ch ? ' (' + R.ch + ')' : '') : 'le gîte';
    var t = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ',\n';
    t += quand ? 'je voudrais réserver ' + objet + ' ' + quand + ', pour ' + qui + '.' : 'je voudrais savoir si ' + (CH ? 'vous avez une chambre' : 'le gîte est libre') + ' pour ' + qui + ' (dates à préciser).';
    ENVIES.forEach(function (v) { if (R.env[v.k]) t += ' ' + v.m; });
    var mot = nettoie($('.i-mot').value); if (mot) t += '\n' + mot;
    t += /\?/.test(t.split('\n').slice(1).join(' ')) ? '\nMerci d’avance,' :'\nEst-ce possible ? Merci,';
    var pr = nettoie($('.i-prenom').value); if (pr) t += '\n' + pr;
    $('.lettre .corps').textContent = t;
    var sms = $('.env-sms'), mail = $('.env-mail');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(t);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(t);
  }
  cal(); lettre();

  /* ---------- le volet du propriétaire : le calcul ---------- */
  var VP = $('#volet-proprio'), BB = $('.bande-bt');
  function ouvrirVP() { VP.hidden = false; void VP.offsetWidth; VP.classList.add('ouvert'); BB.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); calc(); $('.vp-fermer').focus(); }
  function fermerVP() { if (VP.hidden) return; VP.classList.remove('ouvert'); BB.setAttribute('aria-expanded', 'false'); setTimeout(function () { VP.hidden = true; }, CALME ? 0 : 600); if (lenis) lenis.start(); }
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
  function calc() {
    var prix = +$('.r-prix', VP).value, n = +$('.r-nuits', VP).value, dir = +$('.r-dir', VP).value / 100;
    $('.o-prix', VP).textContent = euros(prix); $('.o-nuits', VP).textContent = n + ' nuits'; $('.o-dir', VP).textContent = Math.round(dir * 100) + ' %';
    var on = PLATS.filter(function (p) { var c = $('.chip[data-k=' + p.k + ']', VP); return c && c.getAttribute('aria-pressed') === 'true'; });
    var part = n / on.length, total = 0;
    var lignes = on.map(function (p) { var v = part * prix * p.t / 100; total += v; return '<li><span>' + e(p.n) + ' <small>' + e(p.d) + '</small></span><b>' + euros(v) + '</b></li>'; });
    var taux = total / Math.max(1, n * prix);
    $('.vp-detail', VP).innerHTML = (on.length > 1 ? '<li class="rep"><span>Nuits réparties à parts égales entre ' + on.length + ' plateformes</span></li>' : '') + lignes.join('');
    $('.b-com', VP).style.transform = 'scaleX(' + Math.min(1, taux * 3).toFixed(3) + ')';
    $('.c-com', VP).textContent = euros(total); $('.c-nuit', VP).textContent = euros(prix * taux); $('.c-gain', VP).textContent = euros(total * dir);
  }
  if (/[?&]calcul/.test(Q)) setTimeout(ouvrirVP, 50);

  /* ---------- départ : le Bonjour, puis la page demandée ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  afficher($('#p-' + depart) ? depart : 'accueil');
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajuster);
  setTimeout(ajuster, 700);
  var BJ = $('.bonjour');
  if (H.classList.contains('bonjour-actif')) {
    if (lenis) lenis.stop();
    $$('.heros .ph').forEach(function (p) { p.classList.remove('allume'); });
    setTimeout(function () { BJ.classList.add('frotte'); }, 200);
    setTimeout(function () { BJ.classList.add('allume'); }, 480);
    setTimeout(function () { BJ.classList.add('mots'); }, 760);
    if (!/[?&]tenir/.test(Q)) {
      setTimeout(function () { BJ.classList.add('ouvre'); $$('.heros .ph').forEach(function (p) { p.classList.add('allume'); }); }, 2500);
      setTimeout(function () { H.classList.remove('bonjour-actif'); if (lenis) lenis.start(); }, 3700);
    }
  }
})();
