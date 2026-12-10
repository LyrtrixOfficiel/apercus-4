/* Chambres d'hôtes et gîtes, DA « La veillée » (Kazura, refonte du 06/12/2026).
   Toute la maquette est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
   Une maison où l'on dort, vue le soir : la maison en grand dès l'ouverture, les chambres, les nuits, la réservation.
   Les photos du propriétaire passent avant tout, chacune une seule fois par page. Aucun dessin, aucun gadget.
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
  /* Les photos du propriétaire passent avant tout, chacune une seule fois par page ; les illustrations ne comblent que ce qui manque. */
  var PROPRES = (M.photos || []).map(function (p, i) {
    return { s: p.s, m: p.m || p.s, l: p.l || 1600, h: p.h || 1067, propre: true, petit: !!p.petit, clair: !!p.clair, i: i };
  });
  var NP = PROPRES.length;
  var PD = M.pd || {}, PH = M.ph || {};
  function px(k) {
    if (!k) return null;
    var d = PD[k] || [1600, 1067];
    return { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', l: d[0], h: d[1], propre: false, k: k };
  }
  function pxs(l) { return (l || []).map(px).filter(Boolean); }
  function pioche() {
    var pris = {};
    return {
      prend: function () { for (var i = 0; i < NP; i++) if (!pris[i]) { pris[i] = 1; return PROPRES[i]; } return null; },
      reste: function () { return PROPRES.filter(function (p) { return !pris[p.i]; }); },
      marque: function (p) { if (p && p.propre) pris[p.i] = 1; }
    };
  }
  var COUV = NP ? (PROPRES[M.couv || 0] || PROPRES[0]) : px((PH.couv || [])[0]);
  var COUV_ILL = !COUV || !COUV.propre;

  /* les pièces à montrer : les chambres (chambres d'hôtes) ou les pièces du gîte */
  var PIECES = [];
  if (CH) {
    var nP = Math.max(NCH ? Math.min(NCH, 5) : 2, Math.min(LOG.length, 5)) || 2;
    for (var i = 0; i < nP; i++) PIECES.push({ nom: LOG[i] || 'Chambre ' + (i + 1), lbl: NCH ? 'Chambre ' + (i + 1) + ' sur ' + NCH : 'Chambre ' + (i + 1), dire: 'Le lit, la salle d’eau, la vue : à préciser ' + PAR_HOTE + '.' });
  } else if (LOG.length) {
    LOG.slice(0, 4).forEach(function (l) { PIECES.push({ nom: l, lbl: 'Le gîte', dire: 'Les pièces, les lits, la vue : à préciser ' + PAR_HOTE + '.' }); });
  } else {
    PIECES.push({ nom: 'Le séjour', lbl: 'Au rez-de-chaussée', dire: A_CHEM ? 'La pièce à vivre, et son coin du feu.' : 'La pièce à vivre : à décrire ' + PAR_HOTE + '.' });
    PIECES.push({ nom: 'Les chambres', lbl: NCH ? NCH + ' chambres' : 'À l’étage', dire: 'Les lits, les draps, la vue : à préciser ' + PAR_HOTE + '.' });
    PIECES.push({ nom: 'Toute la maison', lbl: M.capa ? 'Jusqu’à ' + M.capa + ' personnes' : 'Le gîte entier', dire: 'La maison entière pour vous, du dîner jusqu’au matin.' });
  }
  /* la répartition des photos de l'accueil : la couverture, une photo par chambre, puis tout le reste dans « La maison » */
  var PK = pioche(); PK.marque(COUV);
  var ILL_CH = pxs(PH.chambres);
  var PIECES_PH = PIECES.map(function (p, i) { return PK.prend() || ILL_CH[i % Math.max(1, ILL_CH.length)]; });
  var MOSA = PK.reste().slice(0, 9);
  var ILL_MAISON = pxs(PH.maison);
  if (MOSA.length < 4) MOSA = MOSA.concat(ILL_MAISON.slice(0, 5 - MOSA.length));
  var RESTE_ACC = Math.max(0, PK.reste().length - 9);
  /* la page « La maison » : toutes les photos du propriétaire ; sans elles, des illustrations annoncées comme telles */
  var GALERIE = NP ? PROPRES.slice() : ILL_MAISON.slice();
  if (NP && NP < 3) GALERIE = GALERIE.concat(ILL_MAISON.slice(0, 5));
  var GALS = { m: MOSA, g: GALERIE };

  function fig(p, cls, o) {
    o = o || {};
    if (!p) return '<figure class="ph vide ' + (cls || '') + '"></figure>';
    var mention = o.mention !== false && !p.propre ? '<span class="mention">photo d’illustration</span>' : '';
    return '<figure class="ph ' + (cls || '') + '" style="--ar:' + p.l + ' / ' + p.h + (o.pos ? ';--pos:' + o.pos : '') + '">' +
      '<img src="' + e(p.m) + '" srcset="' + e(p.m) + ' 800w, ' + e(p.s) + ' 1600w" sizes="' + (o.sizes || '(max-width: 960px) 100vw, 50vw') + '" alt="' + e(o.alt || '') + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">' +
      mention + '</figure>';
  }
  /* une mosaïque justifiée : les rangées sont recalculées à chaque largeur pour qu'il n'y ait jamais de trou */
  function mosaique(cle, liste, max) {
    var toutesIll = !liste.some(function (p) { return p.propre; });   /* tout en illustration : une seule mention, sous la mosaïque */
    return '<div class="just" data-gal="' + cle + '" data-max="' + (max || 4) + '">' + liste.map(function (p, i) {
      return '<button type="button" class="ji" data-vis="' + cle + ':' + i + '" data-ar="' + (p.l / p.h).toFixed(3) + '" aria-label="Agrandir la photo ' + (i + 1) + '">' + fig(p, '', { sizes: '(max-width: 640px) 50vw, 30vw', mention: !toutesIll }) + '</button>';
    }).join('') + '</div>';
  }

  /* ---------- les pages ---------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', sous: GENREC + ' à ' + M.ville },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'Le gîte', sous: CH ? (NCH ? NCH + (NCH > 1 ? ' chambres' : ' chambre') + ', petit-déjeuner compris' : 'Les chambres, le petit-déjeuner') : (M.capa ? 'Jusqu’à ' + M.capa + ' personnes' : 'La maison pour vous') },
    { id: 'maison', nom: 'La maison', sous: (NP > 1 ? NP + ' photos, ' : 'Les photos, ') + 'le soir, le matin' },
    { id: 'autour', nom: 'Alentours', sous: 'À voir autour de ' + M.ville },
    { id: 'reserver', nom: 'Réserver', sous: 'En direct, sans frais' }
  ];
  function lienPage(id, txt, cls) { return '<a href="#' + id + '" data-aller="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  function faitsListe() {
    var f = [];
    if (CH && NCH) f.push(NCH + (NCH > 1 ? ' chambres' : ' chambre'));
    if (!CH && M.capa) f.push('jusqu’à ' + M.capa + ' personnes');
    if (!CH && NCH) f.push(NCH + (NCH > 1 ? ' chambres' : ' chambre'));
    if (CH) f.push('petit-déjeuner compris');
    if (CLASSE) f.push(CLASSE);
    if (M.prix) f.push(euros(M.prix) + ' la nuit');
    return f;
  }

  /* les moments du soir (illustrés, puisqu'on ne sait pas ce que montrent les photos du propriétaire) */
  var SOIRS = [];
  if (A_CHEM) SOIRS.push({ k: 'feu', t: 'Le coin du feu', p: px(PH.feu), txt: 'Cheminée ou poêle : on s’y assoit avec un livre, le bois craque, on ne regarde plus l’heure.', petit: 'Le bois, l’usage du feu : à préciser ' + PAR_HOTE + '.' });
  if (A_TABLE) SOIRS.push({ k: 'table', t: 'La table d’hôtes', p: px(PH.table), txt: 'Dîner ici, à la table de la maison : il suffit de le dire dans votre demande.', petit: 'Le menu, les jours et le prix : à préciser ' + PAR_HOTE + '.' });
  if (A_SPA) SOIRS.push({ k: 'bain', t: 'Le bain du soir', p: px(PH.bain), txt: 'Spa, jacuzzi ou sauna : le plus beau moment, c’est la nuit, quand tout le reste est éteint.', petit: 'Les horaires et l’accès : à préciser ' + PAR_HOTE + '.' });
  if (A_JARDIN || A_TERRASSE) SOIRS.push({ k: 'dehors', t: A_JARDIN && !A_TERRASSE ? 'Le jardin, le soir' : 'La terrasse, le soir', p: px(PH.dehors), txt: 'Un dernier verre dehors quand il fait doux, les bruits de la nuit à la place de ceux de la ville.' });
  if (SOIRS.length < 3) SOIRS.push({ k: 'salon', t: 'Lire, ne rien prévoir', p: px(PH.salon), txt: 'Une lampe, un fauteuil, un livre : ce qu’on n’a plus le temps de faire chez soi.' });
  SOIRS.push({ k: 'ciel', t: 'Une vraie nuit', p: px(PH.ciel), txt: 'Loin des villes, la nuit est noire et silencieuse. Si le ciel est clair, on voit les étoiles depuis ' + M.ville + '.' });

  function stete(etiq, titre, droite) {
    return '<div class="s-tete larg"><div><p class="etiq monte">' + etiq + '</p><h2 class="titre g2 monte ajuste" data-lignes="2">' + titre + '</h2></div>' + (droite ? '<div class="s-d monte">' + droite + '</div>' : '') + '</div>';
  }
  function pieceTxt(p) { return '<p class="a-dire">' + e(p.dire).replace(/(à (préciser|décrire) [^.]+)/, '<span class="trou-mot">$1</span>') + '</p>'; }

  function accueil() {
    var disp = (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
    var lieu = GENREC + ' à ' + M.ville + (DANS && !GENERIQUE ? ', ' + DANS.split(', ')[0] : '');
    var faits = faitsListe();
    var noms = PIECES.filter(function (p) { return !/^Chambre \d+$/.test(p.nom); });
    var heros = '<section class="heros" aria-label="' + e(NOM) + '">' +
      '<div class="fond">' + fig(COUV, 'couv', { eager: 1, sizes: '100vw', mention: false, alt: COUV_ILL ? '' : 'La maison' }) + '</div><div class="voile"></div>' +
      '<div class="h-bas larg">' +
        '<div class="h-txt">' +
          '<p class="etiq h-lieu">' + e(GENERIQUE ? GENREC : lieu) + '</p>' +
          '<h1 class="titre nom ajuste" data-lignes="2">' + tt(TITRE) + '</h1>' +
          '<p class="h-faits">' + faits.map(function (x) { return '<span>' + e(x) + '</span>'; }).join('') + '</p>' +
        '</div>' +
        '<a class="h-ch" href="#chambres" data-aller="chambres"><span class="etiq">' + e(CH ? (NCH ? NCH + (NCH > 1 ? ' chambres' : ' chambre') : 'Les chambres') : 'Le gîte') + '</span>' +
          (noms.length ? '<span class="h-noms">' + noms.slice(0, 4).map(function (p) { return '<i>' + tt(p.nom) + '</i>'; }).join('') + '</span>'
            : '<span class="h-noms"><i>' + (CH ? 'Petit-déjeuner compris' : (M.capa ? 'Jusqu’à ' + M.capa + ' personnes' : 'Toute la maison')) + '</i><i>Réservées en direct</i></span>') +
          '<span class="lien">' + (CH ? 'Voir les chambres' : 'Voir le gîte') + ' ' + FLECHE + '</span></a>' +
      '</div>' +
      barre() +
      (COUV_ILL ? '<span class="mention h-mention">photo d’illustration</span>' : '') +
    '</section>';

    var rangs = PIECES.map(function (p, i) {
      return '<li data-i="' + i + '"><div class="cn-ph">' + fig(PIECES_PH[i], '', { sizes: '100vw' }) + '</div>' +
        '<p class="etiq">' + e(p.lbl) + '</p><h3 class="titre g3">' + tt(p.nom) + '</h3>' + pieceTxt(p) +
        '<button type="button" class="lien" data-demande="' + e(CH ? p.nom : '') + '">' + (CH ? 'Demander cette chambre' : 'Demander mes dates') + ' ' + FLECHE + '</button></li>';
    }).join('');
    var vues = PIECES.map(function (p, i) { return fig(PIECES_PH[i], i ? '' : 'on', { sizes: '(max-width: 960px) 100vw, 46vw' }); }).join('');
    var sCh = '<section class="sec s-ch" data-ciel="nuit" aria-label="' + e(PAGES[1].nom) + '">' +
      stete(CH ? 'Les chambres' : 'Le gîte', CH ? (NCH > 1 ? tt(NCH + ' chambres') + ', <em>une maison</em>' : 'Dormir <em>ici</em>') : 'La maison <em>pour vous</em>',
        '<p class="txt">' + (CH ? 'Chaque nuit comprend le petit-déjeuner et le linge de maison. On réserve en direct avec ' + e(HOTE) + ', sans plateforme ni frais.' : 'Tout le gîte pour vous' + (M.capa ? ', jusqu’à ' + e(M.capa) + ' personnes' : '') + ', réservé en direct avec ' + e(HOTE) + ', sans plateforme ni frais.') + '</p>') +
      '<div class="ch-liste larg n' + PIECES.length + '"><div class="ch-vues">' + vues + '</div><ol class="ch-noms">' + rangs + '</ol></div>' +
    '</section>';

    var mot = CITATION
      ? '<blockquote class="mot"><p class="chapo">« ' + e(CITATION) + ' »</p>' + (PRENOM ? '<footer>' + e(PRENOM) + '</footer>' : '') + '</blockquote>'
      : '<p class="chapo">' + e(cap(GENRE)) + ' à ' + e(M.ville) + (DANS ? ', ' + e(DANS) : '') + '. <span class="trou-mot">Ici, vos mots : la maison, son histoire, ce que vous aimez y offrir.</span></p>';
    var sMaison = '<section class="sec s-maison" data-ciel="crep" aria-label="La maison"><div class="s-tete larg"><div><p class="etiq monte">La maison</p><h2 class="titre g2 monte ajuste" data-lignes="2">Entrez, <em>c’est ici</em></h2></div><div class="s-d monte">' + mot + '</div></div>' +
      '<div class="larg monte">' + mosaique('m', MOSA, 4) + '</div>' +
      '<div class="larg s-pied monte"><p class="txt">' + (MOSA.some(function (p) { return p.propre; }) ? (NP > 1 ? NP + ' photos de la maison.' : 'Une photo de la maison.') + ' Touchez une photo pour l’agrandir.' : 'Photos d’illustration, à remplacer par celles de la maison.') + '</p>' +
        lienPage('maison', (RESTE_ACC ? 'Voir les ' + NP + ' photos' : 'Toute la maison') + ' ' + FLECHE, 'bt') + '</div>' +
    '</section>';

    var soirs3 = SOIRS.slice(0, 3);
    var sSoir = '<section class="sec s-soir" data-ciel="soir" aria-label="Le soir">' +
      stete('Le soir, ici', 'Quand la journée <em>s’achève</em>', '<p class="txt">À ' + e(M.ville) + ', ' + e(PAYS) + ' s’endort tôt. On rentre, on retrouve la maison, et le soir commence.</p>') +
      '<div class="soirs larg">' + soirs3.map(function (s) {
        return '<article class="soir monte">' + fig(s.p, '', { sizes: '(max-width: 960px) 100vw, 33vw', pos: s.k === 'ciel' ? '50% 60%' : '' }) + '<h3 class="titre g4">' + e(s.t) + '</h3><p class="txt">' + e(s.txt) + '</p></article>';
      }).join('') + '</div></section>';

    var lieux = AUTOUR.slice(0, 4);
    var sMatin = '<section class="sec s-matin" data-ciel="aube"><div class="matin larg">' +
      '<div class="m-g">' + fig(px(PH.matin), 'monte', { sizes: '(max-width: 960px) 100vw, 44vw' }) + '</div>' +
      '<div class="m-d"><p class="etiq monte">Le matin</p><h2 class="titre g2 monte ajuste" data-lignes="2">' + (CH ? 'Le petit-déjeuner, <em>compris</em>' : 'Le matin, <em>rien ne presse</em>') + '</h2>' +
        '<p class="txt monte">' + (CH ? 'Il est servi à la maison. Ce qu’il y a sur la table (le pain, les confitures, les produits d’ici) : <span class="trou-mot">à raconter ' + e(PAR_HOTE) + '</span>.' : 'La cuisine, la terrasse, le temps de traîner : la maison est à vous, la journée peut attendre.') + '</p>' +
        (lieux.length ? '<p class="etiq monte" style="margin-top:44px">Et pour la journée</p><ul class="lieux court">' + lieux.map(function (a) {
          return '<li class="monte"><span class="km">' + e(a[2]) + '<small>km</small></span><span class="n">' + e(nettoie(a[0])) + '</span></li>'; }).join('') + '</ul>' +
          '<div class="bts monte" style="margin-top:26px">' + lienPage('autour', 'Les alentours ' + FLECHE, 'lien') + '</div>' : '') +
      '</div></div></section>';

    var sAppel = '<section class="appel" data-ciel="nuit">' + fig(px(PH.appel), 'fond-appel', { sizes: '100vw', pos: '50% 65%' }) + '<div class="voile"></div><div class="a-txt larg">' +
      '<p class="etiq monte">Réserver en direct</p><h2 class="titre g1 monte ajuste" data-lignes="2">Vos nuits <em>à ' + tt(M.ville) + '</em></h2>' +
      '<p class="txt monte">Choisissez vos dates : la demande part de votre téléphone, par SMS ou par mail, et ' + e(HOTE) + ' ' + REPOND + ' directement. Aucuns frais de réservation.</p>' +
      '<div class="bts monte">' + lienPage('reserver', 'Demander mes dates ' + FLECHE, 'bt plein') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') + '</div></div></section>';

    return '<section class="page" id="p-accueil" aria-label="Accueil">' + heros + sMaison + sSoir + sCh + sMatin + sAppel + '</section>';
  }

  /* la barre de réservation : les dates, le nombre, et la demande */
  function barre() {
    return '<div class="barre-resa">' +
      '<button type="button" class="br-f br-dates" aria-expanded="false"><span class="etiq">Arrivée</span><b class="br-arr">Choisir</b></button>' +
      '<button type="button" class="br-f br-dates" aria-expanded="false"><span class="etiq">Départ</span><b class="br-dep">Choisir</b></button>' +
      '<div class="br-f br-voy"><span class="etiq">Adultes</span><div><button type="button" data-c="a" data-d="-1" aria-label="Un adulte de moins">−</button><b class="o-a">2</b><button type="button" data-c="a" data-d="1" aria-label="Un adulte de plus">+</button></div></div>' +
      '<button type="button" class="bt plein br-go">' + (CH ? 'Demander ces nuits' : 'Demander ces dates') + ' ' + FLECHE + '</button>' +
      '<div class="br-pop" hidden><p class="aide">Touchez le jour d’arrivée, puis celui du départ.</p><div class="cal"></div><button type="button" class="br-ok lien">Fermer</button></div>' +
    '</div>';
  }

  function ptete(id, titre, txt) {
    return '<header class="ptete larg"><div><p class="etiq">' + e(NOM) + '</p><h1 class="titre g1 ajuste" data-lignes="2">' + titre + '</h1></div><div>' + (txt || '') + '</div></header>';
  }

  function chambres() {
    var rangs = PIECES.map(function (p, i) {
      return '<article class="chambre larg">' +
        '<div class="ch-ph monte">' + fig(PIECES_PH[i], '', { sizes: '(max-width: 960px) 100vw, 58vw' }) + '</div>' +
        '<div><p class="etiq monte">' + e(p.lbl) + '</p><h2 class="titre g2 ajuste monte" data-lignes="2">' + tt(p.nom) + '</h2>' +
        '<div class="monte">' + pieceTxt(p) + '</div>' +
        '<ul class="ch-det monte"><li><span>Le lit</span><b class="trou-mot">à préciser</b></li><li><span>La salle d’eau</span><b class="trou-mot">à préciser</b></li>' + (CH ? '<li><span>Le petit-déjeuner</span><b>compris</b></li>' : (M.capa ? '<li><span>Capacité</span><b>' + e(M.capa) + ' personnes</b></li>' : '')) + '</ul>' +
        '<div class="bts monte"><button type="button" class="bt plein" data-demande="' + e(CH ? p.nom : '') + '">' + (CH ? 'Demander cette chambre ' : 'Demander mes dates ') + FLECHE + '</button></div></div>' +
      '</article>';
    }).join('');
    var eqTxt = EQ.filter(function (x) { return !/table d|petit-d/i.test(x); }).map(function (x) { return x.toLowerCase().replace(/^wifi$/, 'le wifi'); });
    var confort = eqTxt.length ? 'Ici : <span>' + e(eqTxt.join(', ')) + '</span>.' : 'Le confort de la maison : <span class="trou-mot">à préciser ' + e(PAR_HOTE) + '</span>.';
    return '<section class="page" id="p-chambres" aria-label="' + e(PAGES[1].nom) + '">' +
      ptete('chambres', 'Où l’on <em>dort</em>',
        '<p class="chapo">' + (CH ? (NCH ? tt(NCH + (NCH > 1 ? ' chambres' : ' chambre')) + ', une seule maison.' : 'Des chambres calmes, une seule maison.') : 'Toute la maison, pour vous.') + '</p><p class="txt" style="margin-top:12px">' + (CH ? 'Le petit-déjeuner et le linge de maison sont compris dans la nuit.' : 'Le séjour, les chambres, le dehors : tout est à vous le temps du séjour.') + ' On réserve en direct avec ' + e(HOTE) + '.</p>') +
      '<div class="rangs">' + rangs + '</div>' +
      '<div class="sec serre confort"><div class="larg"><p class="etiq monte">Le confort</p><p class="titre g3 monte" style="margin-top:16px">' + confort + '</p></div></div>' +
    '</section>';
  }

  function maison() {
    var desc = DESC.slice(0, 3);
    var bref = [];
    if (CH) bref.push(['Chambres', NCH ? NCH + '' : 'à préciser']);
    else { bref.push(['Capacité', M.capa ? M.capa + ' personnes' : 'à préciser']); if (NCH) bref.push(['Chambres', NCH + '']); }
    if (CLASSE) bref.push(['Classement', CLASSE]);
    if (CH) bref.push(['Petit-déjeuner', 'compris dans la nuit']);
    if (A_CHEM) bref.push(['Le soir', 'cheminée ou poêle']);
    if (A_SPA) bref.push(['Détente', 'spa, jacuzzi ou sauna']);
    if (A_TABLE) bref.push(['Table d’hôtes', 'sur réservation']);
    bref.push(['Réservation', 'en direct, sans commission']);
    desc = desc.map(function (p) { [CITATION, MOT_SOIR].forEach(function (c) { if (c) p = p.split(c).join(''); }); return p.replace(/\s{2,}/g, ' ').trim(); }).filter(function (p) { return p.length > 25; });
    var mots = (desc.length ? desc.map(function (p) { return '<p class="txt">' + e(p) + '</p>'; }).join('') :
      '<p class="txt">À ' + e(M.ville) + ', ' + e(PAYS) + ' s’endort tôt. On rentre de la journée, on retrouve une chambre calme, une lampe, un vrai lit. <span class="trou-mot">Ici, l’histoire de la maison, racontée ' + e(PAR_HOTE) + '.</span></p>');
    var moments = SOIRS.map(function (s, i) {
      return '<article class="moment larg">' +
        '<div class="m-ph monte">' + fig(s.p, '', { sizes: '(max-width: 960px) 100vw, 60vw', pos: s.k === 'ciel' ? '50% 60%' : '' }) + '</div>' +
        '<div class="m-txt"><h3 class="titre g2 monte ajuste" data-lignes="2">' + tt(s.t) + '</h3><p class="txt monte">' + e(s.txt) + '</p>' + (s.petit ? '<p class="petit monte">' + e(s.petit) + '</p>' : '') + '</div>' +
      '</article>';
    }).join('');
    return '<section class="page" id="p-maison" aria-label="La maison">' +
      ptete('maison', 'Faites <em>le tour</em>', '<p class="chapo">' + (CITATION ? '« ' + e(CITATION) + ' »' : e(cap(GENRE)) + ' à ' + e(M.ville) + '.') + '</p>' + (CITATION && PRENOM ? '<p class="signe">' + e(PRENOM) + '</p>' : '')) +
      '<div class="sec serre"><div class="larg"><div class="monte">' + mosaique('g', GALERIE, 4) + '</div>' +
        '<p class="txt monte" style="margin-top:18px">' + (NP ? (NP > 1 ? 'Les ' + NP + ' photos de la maison.' : 'La photo de la maison.') + (NP < 3 ? ' Les autres sont des photos d’illustration.' : '') : 'Photos d’illustration, à remplacer par celles de la maison.') + ' Touchez une photo pour l’agrandir.</p></div></div>' +
      '<div class="sec"><div class="mots larg"><div class="monte">' + mots + '</div><ul class="bref monte">' + bref.map(function (b) { return '<li><span>' + e(b[0]) + '</span><b>' + e(b[1]) + '</b></li>'; }).join('') + '</ul></div></div>' +
      '<div class="sec serre">' + stete('Le soir, ici', 'Quand la journée <em>s’achève</em>', MOT_SOIR ? '<p class="chapo">« ' + e(MOT_SOIR) + ' »</p>' : '') + moments + '</div>' +
    '</section>';
  }

  function autour() {
    var lieux = AUTOUR.slice(0, 8).map(function (a) {
      return '<li class="monte"><span class="km">' + e(a[2]) + '<small>km</small></span><span class="n">' + e(nettoie(a[0])) + '</span><span class="ty">' + e(a[1] || '') + '</span></li>';
    }).join('');
    var villes = VILLES.length ? '<p class="txt monte" style="margin-top:26px">Les villes : ' + VILLES.map(function (v) { return '<b>' + e(v[0]) + '</b> à ' + e(v[1]) + ' km'; }).join(', ') + '.</p>' : '';
    var PAYSAGE = pxs(PH.paysage);
    return '<section class="page" id="p-autour" aria-label="Alentours">' +
      ptete('autour', 'À voir, <em>tout près</em>', '<p class="chapo">Le soir est à la maison, la journée est à ' + e(PAYS) + '.</p><p class="txt" style="margin-top:12px">Du plus proche au plus loin, depuis ' + e(M.ville) + '.</p>') +
      '<div class="sec serre"><div class="autour-g larg"><div>' + (lieux ? '<ul class="lieux">' + lieux + '</ul>' : '<p class="chapo trou-mot">Les lieux à voir autour de la maison : à remplir.</p>') + villes + '</div>' +
        '<div class="monte">' + fig(PAYSAGE[0], '', { sizes: '(max-width: 960px) 100vw, 40vw' }) + '</div></div></div>' +
      '<div class="sec serre"><div class="larg"><p class="etiq monte">Les adresses ' + (PRENOM ? 'd’' + e(PRENOM) : 'de la maison') + '</p><h2 class="titre g2 monte ajuste">Ce qu’on vous <em>conseille</em></h2>' +
        '<div class="adresses">' + [['Pour dîner', 'Le restaurant du soir, à remplir'], ['Le marché', 'Le jour, l’endroit, à remplir'], ['La promenade', 'Celle qu’on fait au matin, à remplir']].map(function (a) {
          return '<div class="monte"><b>' + e(a[0]) + '</b><span class="trou-mot">' + e(a[1]) + '</span></div>'; }).join('') + '</div></div></div>' +
      '<div class="sec serre"><div class="paysages larg"><div class="monte">' + fig(PAYSAGE[1], '', { sizes: '(max-width: 960px) 100vw, 60vw' }) + '</div><div class="monte">' + fig(PAYSAGE[2], '', { sizes: '(max-width: 960px) 100vw, 40vw' }) + '</div></div></div>' +
    '</section>';
  }

  /* les envies : une pastille chacune, et sa phrase dans la demande */
  var ENVIES = [{ k: 'tard', l: 'Arriver tard', m: 'Nous arriverons sans doute après 20 h : est-ce possible ?' },
    { k: 'deux', l: 'Un séjour à deux', m: 'C’est un séjour à deux, pour une occasion particulière.' }];
  if (A_TABLE) ENVIES.push({ k: 'table', l: 'Dîner à la table d’hôtes', m: 'Nous aimerions dîner à la table d’hôtes, si c’est possible.' });
  else ENVIES.push({ k: 'diner', l: 'Une adresse pour dîner', m: 'Auriez-vous une adresse pour dîner le soir ?' });
  if (A_CHEM) ENVIES.push({ k: 'feu', l: 'Un feu le soir', m: 'Pourrons-nous faire un feu le soir ?' });
  if (A_SPA) ENVIES.push({ k: 'bain', l: 'Le spa', m: 'Nous aimerions profiter du spa : quels sont les horaires ?' });
  if (ENVIES.length < 5 && CH) ENVIES.push({ k: 'tot', l: 'Partir tôt', m: 'Nous partirons tôt : un petit-déjeuner plus matinal serait-il possible ?' });
  if (ENVIES.length < 5 && A_ANIMAUX) ENVIES.push({ k: 'chien', l: 'Venir avec le chien', m: 'Nous viendrions avec notre chien.' });
  if (ENVIES.length < 5) ENVIES.push({ k: 'calme', l: 'La chambre la plus calme', m: 'Si possible, la chambre la plus calme.' });

  function reserver() {
    var choixCh = CH ? ['Peu importe'].concat(LOG.length ? LOG : (NCH ? Array.apply(null, Array(Math.min(NCH, 6))).map(function (x, i) { return 'Chambre ' + (i + 1); }) : [])) : [];
    var prix = M.prix ? '<p class="prix">' + euros(M.prix) + '</p><p>la nuit' + (CH ? ', petit-déjeuner compris' : '') + '.</p><p>Selon la saison et le nombre de nuits : à préciser ' + e(PAR_HOTE) + '.</p>'
      : '<p class="prix trou-mot">Vos tarifs ici</p><p>Le prix de la nuit, selon la saison : à préciser ' + e(PAR_HOTE) + '. Rien n’est payé sur ce site.</p>';
    var faq = [
      ['Faut-il verser des arrhes ?', 'C’est à voir avec ' + HOTE + ' quand la réponse arrive : rien n’est payé sur ce site, la demande part simplement de votre téléphone.'],
      ['Peut-on arriver tard le soir ?', 'Touchez « Arriver tard » plus haut : la phrase s’ajoute à votre demande, et ' + HOTE + ' ' + (!PRENOM && CH ? 'vous diront' : 'vous dira') + ' comment faire.'],
      ['Les animaux sont-ils acceptés ?', A_ANIMAUX ? 'Oui, sur demande : précisez-le dans votre message.' : 'À demander dans votre message, ' + HOTE + ' ' + (!PRENOM && CH ? 'vous répondront' : 'vous répondra') + '.'],
      ['Y a-t-il une taxe de séjour ?', 'Dans la plupart des communes, une petite taxe de séjour s’ajoute au prix de la nuit. ' + HOTEC + ' ' + (!PRENOM && CH ? 'vous en donneront' : 'vous en donnera') + ' le montant.']
    ];
    var gps = M.lat && M.lon ? (+M.lat).toFixed(5) + ', ' + (+M.lon).toFixed(5) : '';
    var adr = [nettoie(M.adr), [M.cp, M.ville].filter(Boolean).join(' ')].filter(Boolean);
    return '<section class="page" id="p-reserver" aria-label="Réserver">' +
      ptete('reserver', 'Demander <em>vos dates</em>', '<p class="chapo">Rien à payer en ligne.</p><p class="txt" style="margin-top:12px">La demande s’écrit à mesure, puis part de votre téléphone, par SMS ou par mail. ' + e(HOTEC) + ' ' + REPOND + ' pour confirmer.</p>') +
      '<div class="sec resa larg">' +
        '<form class="formu" onsubmit="return false">' +
          '<fieldset class="champ"><legend class="etiq">Vos dates</legend><p class="aide">Touchez le jour d’arrivée, puis celui du départ.</p><div class="cal"></div></fieldset>' +
          '<fieldset class="champ"><legend class="etiq">Vous serez</legend><div class="compte">' +
            '<div><span>Adultes</span><button type="button" data-c="a" data-d="-1" aria-label="Un adulte de moins">−</button><output class="o-a">2</output><button type="button" data-c="a" data-d="1" aria-label="Un adulte de plus">+</button></div>' +
            '<div><span>Enfants</span><button type="button" data-c="e" data-d="-1" aria-label="Un enfant de moins">−</button><output class="o-e">0</output><button type="button" data-c="e" data-d="1" aria-label="Un enfant de plus">+</button></div></div></fieldset>' +
          (choixCh.length > 1 ? '<fieldset class="champ"><legend class="etiq">La chambre</legend><div class="choix choix-ch">' + choixCh.map(function (c, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-ch="' + e(i ? c : '') + '">' + e(c) + '</button>'; }).join('') + '</div></fieldset>' : '') +
          '<fieldset class="champ"><legend class="etiq">Vos envies</legend><p class="aide">Touchez une envie : sa phrase s’ajoute à la demande.</p>' +
            '<div class="choix envies">' + ENVIES.map(function (v) { return '<button type="button" aria-pressed="false" data-env="' + v.k + '">' + e(v.l) + '</button>'; }).join('') + '</div></fieldset>' +
          '<div class="champ duo"><label><span class="etiq">Votre prénom</span><input class="saisie i-prenom" autocomplete="given-name" placeholder="Votre prénom"></label>' +
            '<label><span class="etiq">Un mot</span><textarea class="saisie i-mot" rows="2" placeholder="Une question, une occasion, une heure d’arrivée…"></textarea></label></div>' +
        '</form>' +
        '<aside class="lettre" aria-live="polite"><p class="etiq">Votre demande</p><p class="duree">Vos <em>dates</em></p><p class="corps"></p>' +
          '<div class="bts">' + (MOBILE ? '<a class="bt plein env-sms" href="#">Envoyer par SMS ' + FLECHE + '</a>' : '') + (MAIL ? '<a class="bt' + (MOBILE ? '' : ' plein') + ' env-mail" href="#">Envoyer par mail</a>' : '') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler ' + e(TELTXT) + '</a>' : '') + '</div>' +
          '<p class="note">Rien n’est payé ni envoyé tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même. ' + e(HOTEC) + ' ' + REPOND + ' pour confirmer.</p></aside>' +
      '</div>' +
      '<div class="sec serre"><div class="larg"><p class="etiq monte">L’essentiel</p><h2 class="titre g2 monte ajuste" style="margin:14px 0 40px">Bon à <em>savoir</em></h2>' +
        '<div class="prat"><div class="monte"><h3>Les tarifs</h3>' + prix + '</div>' +
        '<div class="monte"><h3>Arrivée et départ</h3><p>L’heure d’arrivée, le soir, et celle du départ, le matin : <span class="trou-mot">à préciser ' + e(PAR_HOTE) + '</span>.</p></div>' +
        '<div class="monte"><h3>Ce qui est compris</h3><p>' + (CH ? 'Le petit-déjeuner et le linge de maison sont compris dans la nuit, comme dans toute chambre d’hôtes.' : 'Le linge, le ménage, le chauffage : <span class="trou-mot">à préciser ' + e(PAR_HOTE) + '</span>.') + '</p></div></div>' +
        '<div class="faq"><div><p class="etiq monte">Les questions</p></div><div>' + faq.map(function (f) { return '<details class="monte"><summary>' + e(f[0]) + '</summary><p>' + e(f[1]) + '</p></details>'; }).join('') + '</div></div>' +
        '<div class="venir"><div><p class="etiq monte">Venir</p><p class="adr monte">' + adr.map(e).join('<br>') + '</p>' + (gps ? '<p class="txt monte" style="margin-top:10px">GPS ' + e(gps) + '</p>' : '') + '</div>' +
          '<div class="bts monte">' + (gps ? '<a class="bt" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;destination=' + encodeURIComponent(M.lat + ',' + M.lon) + '">Itinéraire ' + FLECHE + '</a><a class="bt" target="_blank" rel="noopener" href="https://waze.com/ul?ll=' + encodeURIComponent(M.lat + ',' + M.lon) + '&amp;navigate=yes">Waze</a>' : '') + '</div></div>' +
      '</div></div>' +
    '</section>';
  }

  function pied() {
    var noms = (M.credits || []);
    return '<footer class="pied"><div class="larg">' +
      '<div class="pied-g"><div><p class="etiq">' + tt(NOM) + '</p><h2 class="titre g3" style="margin-top:14px">Votre site peut avoir <em>autant de pages</em> que vous voulez.</h2>' +
        '<p class="pages-plus">Par exemple : <i>une page par chambre</i>, ' + (A_SPA ? '<i>le spa et ses horaires</i>, ' : '<i>le coin détente</i>, ') + (A_TABLE ? '<i>la table d’hôtes et ses menus</i>, ' : '<i>le petit-déjeuner</i>, ') + '<i>les séjours en amoureux</i>, <i>une nuit à offrir</i>, <i>le livre d’or</i>, <i>la maison en hiver</i>, <i>en anglais et en allemand</i>.</p></div>' +
        '<div class="contact"><b>' + e(NOM) + '</b>' + e([nettoie(M.adr), [M.cp, M.ville].filter(Boolean).join(' ')].filter(Boolean).join(', ')) + '<br>' + (TEL ? '<a class="lien" href="tel:' + TEL + '">' + e(TELTXT) + '</a><br>' : '') + (MAIL ? '<a class="lien" href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a>' : '') +
        '<div class="bts" style="margin-top:22px">' + lienPage('reserver', 'Réserver en direct ' + FLECHE, 'bt plein') + '</div></div></div>' +
      '<p class="apercu">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
      '<div class="bas"><p class="credits">' + (noms.length ? 'Photos d’illustration : ' + e(noms.join(', ')) + ' (Pexels), à remplacer par les vôtres.' : '') +
        (NP && M.photos_credit ? ' Photos de la maison : ' + e(M.photos_credit) + '.' : '') + '</p>' +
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
      '<div class="vp-g"><p class="vp-bj">' + (PRENOM ? 'Pour ' + e(PRENOM) : 'Le calcul') + '</p>' +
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
  var nav = PAGES.slice(1, 4).map(function (p) { return '<a href="#' + p.id + '" data-aller="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var tete = '<header class="tete"><a class="marque" href="#accueil" data-aller="accueil"><b>' + e(GENERIQUE ? M.ville : NOM) + '</b><small>' + e(GENERIQUE ? GENRE : GENRE + ' à ' + M.ville) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' + lienPage('reserver', 'Réserver', 'bt plein bt-resa') +
    '<button type="button" class="bt bt-menu" aria-expanded="false" aria-controls="menu-tel">Menu</button></header>';
  var menu = '<div class="menu-tel" id="menu-tel" role="dialog" aria-label="Pages">' + PAGES.map(function (p, i) {
    return '<a href="#' + p.id + '" data-aller="' + p.id + '" style="transition-delay:' + (0.05 * i + 0.05) + 's"><span class="titre">' + e(p.nom) + '</span><small>' + e(p.sous) + '</small></a>';
  }).join('') + lienPage('reserver', 'Réserver en direct ' + FLECHE, 'bt plein') + '</div>';
  var ouverture = '<div class="ouv" aria-hidden="true"><div class="ouv-lum"><div class="ouv-vif"><div class="ouv-halo"></div><div class="ouv-coeur"></div></div></div></div>';
  var rideau = '<div class="rideau" aria-hidden="true"><div class="ri-lueur"></div></div>';
  var vis = '<div class="vis" role="dialog" aria-label="Photos"><img alt=""><button type="button" class="v-f" aria-label="Fermer">' + CROIX + '</button><button type="button" class="v-p" aria-label="Photo précédente">' + GAUCHE + '</button><button type="button" class="v-s" aria-label="Photo suivante">' + DROITE + '</button><p class="v-n"></p></div>';

  var racine = D.createElement('div');
  racine.innerHTML = bande() + tete + menu + '<main>' + accueil() + chambres() + maison() + autour() + reserver() + '</main>' + pied() + rideau + ouverture + vis + voletProprio();
  while (racine.firstChild) D.body.appendChild(racine.firstChild);

  /* ============ comportement ============ */
  var lenis = null;
  if (!CALME && W.Lenis) {
    lenis = new W.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); W.scrollTo(0, 0); }

  /* l'en-tête prend un fond plein dès qu'on quitte le haut */
  var TETE = $('.tete');
  var plein = false;
  function surDefil() { var p = (W.scrollY || 0) > 30; if (p !== plein) { plein = p; TETE.classList.toggle('pleine', p); } }
  W.addEventListener('scroll', surDefil, { passive: true });

  /* apparitions au défilement */
  var io = null;
  if ('IntersectionObserver' in W) {
    io = new IntersectionObserver(function (ents) {
      var k = 0;
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        if (t.classList.contains('monte')) { t.style.transitionDelay = Math.min(k++ * 0.12, 0.6) + 's'; setTimeout(function () { t.style.transitionDelay = ''; }, 2400); }
        t.classList.add('vu'); io.unobserve(t);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  }
  function observer(r) {
    $$('.monte, .ph', r).forEach(function (el) { if (io && !FIXE && !CALME) io.observe(el); else el.classList.add('vu'); });
  }

  /* 10/12 : les questions s'ouvrent et se referment en glissant (la hauteur suit), jamais d'un coup */
  D.addEventListener('click', function (ev) {
    var su = ev.target.closest && ev.target.closest('.faq summary');
    if (!su || CALME || !Element.prototype.animate) return;
    var d = su.parentNode, p = d.querySelector('p');
    if (!p) return;
    ev.preventDefault();
    if (d._anim) return;
    var ouvrir = !d.open;
    if (ouvrir) { d.open = true; d.classList.remove('ferme'); } else d.classList.add('ferme');
    var h = p.offsetHeight;
    var plein = { height: h + 'px', opacity: 1, marginBottom: '22px' }, vide = { height: '0px', opacity: 0, marginBottom: '0px' };
    d._anim = p.animate(ouvrir ? [vide, plein] : [plein, vide], { duration: ouvrir ? 560 : 440, easing: ouvrir ? 'cubic-bezier(.2,.7,.2,1)' : 'cubic-bezier(.4,0,.2,1)' });
    d._anim.onfinish = function () { if (!ouvrir) { d.open = false; d.classList.remove('ferme'); } d._anim = null; };
  });

  /* 10/12 : le ciel de la soirée ; le fond de toute la page passe du crépuscule à la nuit, puis à l'aube, selon la partie
     qu'on lit (le fond change d'un bloc, en fondu lent : aucune ligne entre deux parties) */
  var cielAttente = false;
  function ciel() {
    cielAttente = false;
    var y = W.innerHeight * 0.5, v = '';
    $$('.page.active [data-ciel]').forEach(function (s) { var r = s.getBoundingClientRect(); if (r.top < y && r.bottom > y) v = s.getAttribute('data-ciel'); });
    if ((H.getAttribute('data-ciel') || '') !== v) { if (v) H.setAttribute('data-ciel', v); else H.removeAttribute('data-ciel'); }
  }
  W.addEventListener('scroll', function () { if (!cielAttente) { cielAttente = true; requestAnimationFrame(ciel); } }, { passive: true });

  /* les chambres de l'accueil : la photo suit la chambre qu'on lit (ou qu'on survole) */
  $$('.ch-liste').forEach(function (L) {
    var vues = $$('.ch-vues .ph', L), lis = $$('.ch-noms li', L);
    function act(i) { vues.forEach(function (v, k) { v.classList.toggle('on', k === i); }); lis.forEach(function (l, k) { l.classList.toggle('on', k === i); }); }
    lis.forEach(function (l, i) { l.addEventListener('mouseenter', function () { act(i); }); l.addEventListener('focusin', function () { act(i); }); });
    if ('IntersectionObserver' in W) {
      var o = new IntersectionObserver(function (ents) { ents.forEach(function (en) { if (en.isIntersecting) act(+en.target.getAttribute('data-i')); }); }, { rootMargin: '-46% 0px -46% 0px' });
      lis.forEach(function (l) { o.observe(l); });
    }
    act(0);
  });

  /* les mosaïques : des rangées pleines, sans trou, recalculées selon la largeur */
  function justifier() {
    $$('.just').forEach(function (g) {
      if (!g.offsetParent) return;
      var items = g._items || (g._items = $$('.ji', g));
      var Wd = g.clientWidth, gap = W.innerWidth <= 640 ? 8 : 14;
      var max = W.innerWidth <= 640 ? 2 : W.innerWidth <= 1100 ? 3 : (+g.getAttribute('data-max') || 4);
      var cible = W.innerWidth <= 640 ? Wd * 0.62 : W.innerWidth <= 1100 ? Wd * 0.36 : Wd * 0.28;
      var rangs = [], cur = [], s = 0;
      items.forEach(function (it) {
        var ar = +it.getAttribute('data-ar') || 1.5; cur.push(it); s += ar;
        if ((Wd - gap * (cur.length - 1)) / s <= cible || cur.length >= max) { rangs.push(cur); cur = []; s = 0; }
      });
      if (cur.length) {
        var sc = cur.reduce(function (a, it) { return a + (+it.getAttribute('data-ar') || 1.5); }, 0);
        var hc = (Wd - gap * (cur.length - 1)) / sc;
        var fus = rangs.length ? rangs[rangs.length - 1].concat(cur) : null;
        var hf = fus ? (Wd - gap * (fus.length - 1)) / fus.reduce(function (a, it) { return a + (+it.getAttribute('data-ar') || 1.5); }, 0) : 0;
        if (fus && hc > cible * 1.45 && fus.length <= max + 1 && hf > cible * 0.72) rangs[rangs.length - 1] = fus;
        else rangs.push(cur);
      }
      /* une photo seule sur la dernière rangée : on lui donne la dernière de la rangée d'avant */
      var n = rangs.length;
      if (n > 1 && rangs[n - 1].length === 1 && rangs[n - 2].length >= 3) rangs[n - 1].unshift(rangs[n - 2].pop());
      var frag = D.createDocumentFragment();
      rangs.forEach(function (r) {
        var sum = r.reduce(function (a, it) { return a + (+it.getAttribute('data-ar') || 1.5); }, 0);
        var h = Math.min((Wd - gap * (r.length - 1)) / sum, cible * 1.7);
        var d = D.createElement('div'); d.className = 'jr'; d.style.height = Math.round(h) + 'px'; d.style.gap = gap + 'px';
        r.forEach(function (it) { it.style.flexGrow = it.getAttribute('data-ar'); d.appendChild(it); });
        frag.appendChild(d);
      });
      g.innerHTML = ''; g.style.gap = gap + 'px'; g.appendChild(frag);
    });
  }

  /* les titres : la taille s'ajuste pour qu'aucun mot ne soit coupé ni ne déborde */
  function ajuster() {
    justifier();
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
  var tAj, larg0 = W.innerWidth;
  W.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(function () { if (W.innerWidth !== larg0) { larg0 = W.innerWidth; ajuster(); } }, 150); });

  /* ---------- d'une page à l'autre : un rideau de nuit, le nom de la page, puis la page ---------- */
  var RI = $('.rideau'), courante = null, enCours = false;
  function marquer(id) {
    $$('.nav [data-aller], .menu-tel [data-aller]').forEach(function (a) { if (a.getAttribute('data-aller') === id && !a.classList.contains('bt')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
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
    fermerMenu(); fermerPop();
    if (id === courante) { if (pour) pour(); else if (lenis) lenis.scrollTo(0); else W.scrollTo(0, 0); return; }
    if (CALME || enCours) { afficher(id); if (pour) pour(); return; }
    enCours = true;
    /* 10/12 : on baisse la lumière (0,45 s), une lueur reste au centre, la nouvelle page s'allume derrière (1,6 s en tout) */
    RI.classList.remove('sort'); RI.classList.add('entre');
    if (lenis) lenis.stop();
    setTimeout(function () { afficher(id); if (lenis) lenis.start(); if (pour) pour(); }, 480);
    setTimeout(function () { RI.classList.add('sort'); }, 640);
    setTimeout(function () { RI.classList.remove('entre', 'sort'); enCours = false; }, 1600);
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
  var VI = $('.vis'), vl = [], vi = 0;
  function voir(i) { vi = (i + vl.length) % vl.length; var p = vl[vi]; $('img', VI).src = p.s; $('.v-n', VI).textContent = (vi + 1) + ' / ' + vl.length + (p.propre ? '' : ', photo d’illustration'); }
  function ouvrirVis(cle, i) { vl = GALS[cle] || []; if (!vl.length) return; voir(i); VI.classList.add('ouverte'); if (lenis) lenis.stop(); $('.v-f', VI).focus(); }
  function fermerVis() { VI.classList.remove('ouverte'); if (lenis) lenis.start(); }
  D.addEventListener('click', function (ev) { var b = ev.target.closest('[data-vis]'); if (b) { var v = b.getAttribute('data-vis').split(':'); ouvrirVis(v[0], +v[1]); } });
  $('.v-f', VI).addEventListener('click', fermerVis);
  $('.v-p', VI).addEventListener('click', function () { voir(vi - 1); });
  $('.v-s', VI).addEventListener('click', function () { voir(vi + 1); });
  var tx = null;
  VI.addEventListener('touchstart', function (ev) { tx = ev.touches[0].clientX; }, { passive: true });
  VI.addEventListener('touchend', function (ev) { if (tx == null) return; var dx = ev.changedTouches[0].clientX - tx; if (Math.abs(dx) > 40) voir(vi + (dx < 0 ? 1 : -1)); tx = null; });
  D.addEventListener('keydown', function (ev) {
    if (VI.classList.contains('ouverte')) { if (ev.key === 'Escape') fermerVis(); if (ev.key === 'ArrowLeft') voir(vi - 1); if (ev.key === 'ArrowRight') voir(vi + 1); }
    else if (ev.key === 'Escape') { fermerMenu(); fermerVP(); fermerPop(); }
  });

  /* ---------- la demande (la barre de l'accueil et la page Réserver partagent les mêmes dates) ---------- */
  var R = { arr: null, dep: null, a: 2, e: 0, ch: '', env: {} };
  var auj = new Date(); auj.setHours(0, 0, 0, 0);
  function memeJour(a, b) { return a && b && a.getTime() === b.getTime(); }
  function cal(C) {
    if (!C._m) C._m = new Date(auj.getFullYear(), auj.getMonth(), 1);
    var y = C._m.getFullYear(), m = C._m.getMonth();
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
    C.innerHTML = h + '</div>';
  }
  function cals() { $$('.cal').forEach(cal); }
  $$('.cal').forEach(function (C) {
    C.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.classList.contains('c-p')) { C._m.setMonth(C._m.getMonth() - 1); cal(C); return; }
      if (b.classList.contains('c-s')) { C._m.setMonth(C._m.getMonth() + 1); cal(C); return; }
      var dt = new Date(C._m.getFullYear(), C._m.getMonth(), +b.getAttribute('data-j'));
      if (!R.arr || R.dep || dt <= R.arr) { R.arr = dt; R.dep = null; } else R.dep = dt;
      $$('.cal').forEach(function (A) { if (A !== C) A._m = new Date(C._m.getFullYear(), C._m.getMonth(), 1); });
      cals(); lettre();
      if (R.dep && C.closest('.br-pop')) setTimeout(fermerPop, 380);
    });
  });
  /* la fenêtre des dates de la barre */
  var POP = $('.br-pop');
  function ouvrirPop() { if (!POP) return; POP.hidden = false; $$('.br-dates').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); }); }
  function fermerPop() { if (!POP || POP.hidden) return; POP.hidden = true; $$('.br-dates').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); }
  $$('.br-dates').forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); if (POP.hidden) ouvrirPop(); else fermerPop(); }); });
  if (POP) {
    POP.addEventListener('click', function (ev) { ev.stopPropagation(); });
    $('.br-ok', POP).addEventListener('click', fermerPop);
    D.addEventListener('click', function (ev) { if (!ev.target.closest('.barre-resa')) fermerPop(); });
  }
  var BRG = $('.br-go');
  if (BRG) BRG.addEventListener('click', function () { aller('reserver'); });
  $$('.compte button, .br-voy button').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-c'), d = +b.getAttribute('data-d');
      R[c] = Math.max(c === 'a' ? 1 : 0, Math.min(c === 'a' ? 12 : 8, R[c] + d));
      $$('.o-' + c).forEach(function (o) { o.textContent = R[c]; }); lettre();
    });
  });
  function choisirChambre(ch) {
    R.ch = ch || '';
    $$('.choix-ch button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-ch') === R.ch)); });
    lettre();
  }
  $$('.choix-ch button').forEach(function (b) { b.addEventListener('click', function () { choisirChambre(b.getAttribute('data-ch')); }); });
  $$('.envies button').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-env'), on = !R.env[k];
      R.env[k] = on; b.setAttribute('aria-pressed', String(on)); lettre();
    });
  });
  $('.i-prenom').addEventListener('input', lettre);
  $('.i-mot').addEventListener('input', lettre);
  function dateTxt(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()); }
  function lettre() {
    var nuits = R.arr && R.dep ? Math.round((R.dep - R.arr) / 864e5) : 0;
    var quand = '';
    var BA = $('.br-arr'), BD = $('.br-dep');
    if (BA) BA.textContent = R.arr ? JC[(R.arr.getDay() + 6) % 7] + ' ' + R.arr.getDate() + ' ' + MOIS[R.arr.getMonth()] : 'Choisir';
    if (BD) BD.textContent = R.dep ? JC[(R.dep.getDay() + 6) % 7] + ' ' + R.dep.getDate() + ' ' + MOIS[R.dep.getMonth()] : (R.arr ? 'Choisir' : 'Choisir');
    if (BRG) BRG.firstChild.textContent = nuits ? 'Demander ' + (nuits > 1 ? 'ces ' + nuits + ' nuits ' : 'cette nuit ') : (CH ? 'Demander ces nuits ' : 'Demander ces dates ');
    if (nuits) {
      var memeM = R.arr.getMonth() === R.dep.getMonth();
      quand = 'du ' + dateTxt(R.arr) + (memeM ? '' : ' ' + MOIS[R.arr.getMonth()]) + ' au ' + dateTxt(R.dep) + ' ' + MOIS[R.dep.getMonth()] + ' (' + nuits + (nuits > 1 ? ' nuits' : ' nuit') + ')';
      $('.lettre .duree').innerHTML = '<em>' + nuits + (nuits > 1 ? ' nuits' : ' nuit') + '</em> du ' + e(dateTxt(R.arr)) + (memeM ? '' : ' ' + MOIS[R.arr.getMonth()]) + ' au ' + e(dateTxt(R.dep)) + ' ' + MOIS[R.dep.getMonth()];
    } else if (R.arr) {
      $('.lettre .duree').innerHTML = 'Arrivée le <em>' + e(dateTxt(R.arr)) + ' ' + MOIS[R.arr.getMonth()] + '</em>';
    } else $('.lettre .duree').innerHTML = 'Vos <em>dates</em>';
    var qui = R.a + (R.a > 1 ? ' adultes' : ' adulte') + (R.e ? ' et ' + R.e + (R.e > 1 ? ' enfants' : ' enfant') : '');
    var objet = CH ? (R.ch ? 'la chambre ' + R.ch : 'une chambre') : 'le gîte';
    var t = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ',\n';
    /* 10/12 : une arrivée sans départ n'est plus « dates à préciser » (le message contredisait l'en-tête), et la chambre choisie est nommée */
    var dispo = CH ? (R.ch ? 'la chambre ' + R.ch + ' est libre' : 'vous avez une chambre') : 'le gîte est libre';
    if (quand) t += 'je voudrais réserver ' + objet + ' ' + quand + ', pour ' + qui + '.';
    else if (R.arr) t += 'je voudrais savoir si ' + dispo + ' à partir du ' + dateTxt(R.arr) + ' ' + MOIS[R.arr.getMonth()] + ', pour ' + qui + ' (départ à préciser).';
    else t += 'je voudrais savoir si ' + dispo + ' pour ' + qui + ' (dates à préciser).';
    ENVIES.forEach(function (v) { if (R.env[v.k]) t += ' ' + v.m; });
    var mot = nettoie($('.i-mot').value); if (mot) t += '\n' + mot;
    t += /\?/.test(t.split('\n').slice(1).join(' ')) ? '\nMerci d’avance,' : '\nEst-ce possible ? Merci,';
    var pr = nettoie($('.i-prenom').value); if (pr) t += '\n' + pr;
    $('.lettre .corps').textContent = t;
    var sms = $('.env-sms'), mail = $('.env-mail');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(t);
    if (mail) mail.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation, ' + NOM) + '&body=' + encodeURIComponent(t);
  }
  cals(); lettre();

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

  /* ---------- départ : l'ouverture, puis la page demandée ----------
     Dans le noir, une lumière chaude s'allume au centre de la photo d'accueil et grandit le temps du chargement (polices et photo
     prêtes : au moins 0,9 s, au plus 2,5 s) ; puis elle s'étend et devient l'éclairage de la maison, et l'accueil se compose.
     ?sansbonjour la saute, ?tenir la garde allumée, ?lent=6 la ralentit (captures). */
  var depart = (location.hash || '#accueil').slice(1);
  afficher($('#p-' + depart) ? depart : 'accueil');
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(ajuster);
  setTimeout(ajuster, 700);
  var OUV = $('.ouv');
  var LENT = +((/[?&]lent=([\d.]+)/.exec(Q) || [])[1]) || 1;
  if (H.classList.contains('ouverture') && depart === 'accueil') {
    if (lenis) lenis.stop();
    if (LENT > 1 && D.getAnimations) (function ralentir() { D.getAnimations().forEach(function (a) { if (a.playbackRate !== 1 / LENT) a.playbackRate = 1 / LENT; }); if (OUV.isConnected) requestAnimationFrame(ralentir); })();
    // la lumière s'allume au centre de la photo d'accueil (en haut au téléphone, où la photo s'arrête avant le texte)
    var fond = $('.heros .fond'), rf = fond.getBoundingClientRect();
    var lx = Math.round(rf.left + rf.width / 2) + 'px', ly = Math.round(rf.top + rf.height * 0.46) + 'px';
    [OUV, fond].forEach(function (el) { el.style.setProperty('--lx', lx); el.style.setProperty('--ly', ly); });
    fond.style.setProperty('--lx', Math.round(rf.width / 2) + 'px'); fond.style.setProperty('--ly', Math.round(rf.height * 0.46) + 'px');
    requestAnimationFrame(function () { requestAnimationFrame(function () { H.classList.add('ouv-charge'); }); });
    var img = $('img', fond), photoPrete = !img, policesPretes = !D.fonts, t0 = performance.now(), ouvert = false;
    if (img) { var fini = function () { photoPrete = true; }; if (img.complete) (img.decode ? img.decode().then(fini, fini) : fini()); else { img.addEventListener('load', function () { img.decode ? img.decode().then(fini, fini) : fini(); }); img.addEventListener('error', fini); } }
    if (D.fonts) D.fonts.ready.then(function () { policesPretes = true; });
    var ouvrir = function () {
      if (ouvert) return; ouvert = true;
      H.classList.add('ouv-part', 'ouv-tard');
      setTimeout(function () { H.classList.remove('ouverture', 'ouv-charge'); }, 380 * LENT);
      setTimeout(function () { H.classList.remove('ouv-tard'); }, 900 * LENT);
      setTimeout(function () { H.classList.remove('ouv-part'); OUV.remove(); if (lenis) lenis.start(); }, 1800 * LENT);
    };
    W.ouvrirVeillee = ouvrir;
    if (!/[?&]tenir/.test(Q)) (function guette() {
      var t = performance.now() - t0;
      if ((t > 900 * LENT && photoPrete && policesPretes) || t > 2500 * LENT) ouvrir(); else setTimeout(guette, 50);
    })();
  } else { H.classList.remove('ouverture'); OUV.remove(); }
})();
