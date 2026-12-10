/* Chambres d'hôtes et gîtes, maquette « signature » : la maison aux volets (Kazura, refaite le 10/12/2026).
   Toute la page est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 donne la version calme.
   Réglages d'adresse : ?sansbonjour (pas d'ouverture), ?calme=1, ?volets=0.5 (fige les volets de l'ouverture), ?lent=4, ?sansbande.
   L'idée : on ouvre les volets de la maison sur sa plus belle photo ; ensuite, chaque photo se regarde par une fenêtre
   (cintrée, à deux battants, en bandeau), et les battants de la couleur de ses volets font aussi le passage d'une page à l'autre. */
(function () {
  'use strict';
  var M = window.MAISON || {};
  var D = document, H = D.documentElement, W = window, Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIGE = (Q.match(/[?&]volets=([\d.]+)/) || [])[1];
  var SANSBANDE = /[?&]sansbande/.test(Q);
  var FIXE = /[?&]fixe=1/.test(Q);
  var LENT = +((Q.match(/[?&]lent=([\d.]+)/) || [])[1] || 1);

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function doux(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function pl(n, s, p) { return n + ' ' + (n > 1 ? (p || s + 's') : s); }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lu', 'ma', 'me', 'je', 've', 'sa', 'di'];
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';

  /* ---------- la maison, en mots ---------- */
  var CH = M.cat !== 'gite';
  var LOG = [];
  (function () {
    var vus = {};
    (M.logements || []).forEach(function (n) { n = nettoie(n); var k = n.toLowerCase(); if (n && !vus[k]) { vus[k] = 1; LOG.push(n); } });
  })();
  var DET = (M.chambres_detail || []).filter(function (c) { return c && c.nom; });
  if (DET.length) LOG = DET.map(function (c) { return nettoie(c.nom); });
  var NCH = LOG.length || M.nbch || 0;
  var GENREC = CH ? 'Chambres d’hôtes' : 'Gîte';
  var NOM = nettoie(M.nom) || (GENREC + ' à ' + M.ville);
  var GENERIQUE = !!M.generique;
  var GRAND = GENERIQUE ? M.ville : NOM;
  var PRENOM = nettoie(M.prenom);
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var HOTEC = PRENOM || (CH ? 'Vos hôtes' : 'Le propriétaire');
  var PLUR = !PRENOM && CH; /* « vos hôtes » : verbes au pluriel */
  function vb(s, p) { return PLUR ? p : s; }
  var A_HOTE = PRENOM ? 'à ' + PRENOM : (CH ? 'à vos hôtes' : 'au propriétaire');
  var DEP = nettoie(M.dep);
  var DANS = nettoie(M.dans);
  var TEL = (M.mobile || M.tel || '').replace(/\D/g, '');
  var TELTXT = TEL.replace(/(\d{2})(?=\d)/g, '$1 ').trim();
  var MOBILE = (M.mobile || '').replace(/\D/g, '');
  var MAIL = M.mail || '';
  var EQ = (M.eq || []).map(nettoie).filter(Boolean);
  var AUTOUR = (M.autour || []).slice().sort(function (a, b) { return a[2] - b[2]; });
  var VILLES = M.villes || [];
  var PRIX = +M.prix || 0;
  var CAPA = +M.capa || 0;
  function aEq(re) { return EQ.some(function (q) { return re.test(q); }); }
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
  /* les chambres : les vraies (nom, texte, lits...) si la fiche les donne, sinon « Chambre 1, 2, 3 » */
  var CHAMBRES = (function () {
    if (!CH) return [{ nom: (DET[0] && DET[0].nom) || LOG[0] || NOM, vrai: true, d: DET[0] || {} }]; // jamais « La maison » : c'est le nom de l'onglet
    var n = clamp(NCH || 3, 1, 6), out = [];
    for (var i = 0; i < n; i++) out.push(LOG[i] ? { nom: LOG[i], vrai: true, d: DET[i] || {} } : { nom: 'Chambre ' + (i + 1), vrai: false, d: {} });
    return out;
  })();

  /* ---------- les photos : celles de la maison d'abord, l'illustration seulement pour combler ---------- */
  var ILL = '../_commun/photos/';
  function illu(k) { if (!k) return null; var d = (M.pd || {})[k] || [1600, 1067]; return { s: ILL + k + '.webp', m: ILL + k + '-800.webp', l: d[0], h: d[1], illu: true }; }
  var PROPRES = (M.photos || []).map(function (p, i) { return { s: p.s, m: p.m, l: p.l, h: p.h, f: p.f || '', petit: p.petit, n: i + 1 }; });
  var NP = PROPRES.length;
  var PH = M.ph || {};
  var A = (function () {
    var tout = PROPRES.slice();
    var ci = clamp(M.couv || 0, 0, Math.max(0, tout.length - 1));
    var couv = tout.length ? tout[ci] : illu(PH.couv);
    var reste = tout.filter(function (p, i) { return i !== ci; });
    function prend(pref, pool) {
      pool = pool || reste;
      if (!pool.length) return null;
      for (var i = 0; i < pool.length; i++) {
        var r = pool[i].l / pool[i].h;
        if (!pref || (pref === 'p' && r < 1.05) || (pref === 'l' && r > 1.2)) return pool.splice(i, 1)[0];
      }
      return pool.shift();
    }
    /* chaque chambre : la photo donnée par la fiche (chambres_detail[i].photos, numéros à partir de 1), sinon une photo libre */
    var pris = {};
    var pChambres = CHAMBRES.map(function (c, i) {
      var nums = (c.d.photos || []).filter(function (n) { return n >= 1 && n <= NP; });
      var liste = nums.map(function (n) { pris[n] = 1; return PROPRES[n - 1]; });
      return liste;
    });
    var libres = reste.filter(function (p) { return !pris[p.n]; });
    pChambres = pChambres.map(function (liste, i) {
      if (!liste.length) { var p = prend('l', libres); if (p) liste = [p]; }
      if (!liste.length) { var k = (PH.chambres || [])[i] || (PH.chambres || [])[0]; if (k) liste = [illu(k)]; }
      return liste;
    });
    var mots = prend('p', libres) || prend(null, libres) || illu((PH.maison || [])[0]);
    var galerie = PROPRES.slice();
    var illuGal = NP < 4;
    /* peu de photos : on complète avec des illustrations, assez pour qu'aucune ne revienne deux fois sur l'accueil */
    if (illuGal) { var vus0 = {}; galerie = PROPRES.concat((PH.maison || []).concat([PH.petitdej, PH.soir]).map(illu)).filter(function (p) { if (!p || vus0[p.s]) return false; vus0[p.s] = 1; return true; }).slice(0, 9); }
    return { couv: couv, chambres: pChambres, mots: mots, galerie: galerie, illuGal: illuGal,
      autour: illu((PH.paysage || [])[0]), autour2: illu((PH.paysage || [])[1] || (PH.paysage || [])[0]),
      resa: (pChambres[0] || [])[0] || couv, fin: libres[0] || illu(PH.soir) || couv };
  })();

  var GROUPES = {};
  /* une photo : l'image seule (le cadre est choisi par celui qui l'appelle) */
  function img(p, opt) {
    opt = opt || {};
    if (!p) return '';
    var srcset = p.m + ' 800w, ' + p.s + ' 1600w';
    var st = p.f ? ' style="filter:' + e(p.f) + '"' : '';
    return '<img src="' + (opt.grand ? p.s : p.m) + '" srcset="' + srcset + '" sizes="' + (opt.sizes || '(min-width: 900px) 50vw, 100vw') + '" alt="' + e(opt.alt || '') + '"' + st + (opt.lazy === false ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function ouvre(g, p) {
    if (!g || !p) return '';
    GROUPES[g] = GROUPES[g] || [];
    var i = GROUPES[g].length; GROUPES[g].push(p);
    return ' data-ouvre="' + g + '" data-i="' + i + '" tabindex="0" role="button" aria-label="Agrandir la photo"';
  }
  function eti(p) { return p && p.illu ? '<span class="eti">Illustration</span>' : ''; }
  /* la fenêtre à deux battants : la photo derrière, les volets de la maison qui s'ouvrent quand elle arrive à l'écran */
  function fenetre(p, opt) {
    opt = opt || {};
    if (!p) return '';
    return '<figure class="fen' + (opt.cls ? ' ' + opt.cls : '') + '" data-fen' + ouvre(opt.groupe, p) + '><div class="vitre">' + img(p, opt) + eti(p) + '</div><i class="bt-g"></i><i class="bt-d"></i>' +
      (opt.leg ? '<figcaption>' + opt.leg + '</figcaption>' : '') + '</figure>';
  }

  /* ---------- les mots ---------- */
  function de(n) { return /^[aeiouyhàâéèêëîïôûAEIOUYHÀÂÉÈÊÎÔÛ]/.test(n) ? 'd’' + n : 'de ' + n; }
  var DE_HOTE = PRENOM ? de(PRENOM) : (CH ? 'de vos hôtes' : 'du propriétaire');
  var lieuTxt = GENERIQUE ? (DEP || M.region || '') : M.ville + (DEP ? ', ' + DEP : '');
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'La maison' },
    { id: 'autour', nom: 'Autour' },
    { id: 'pratique', nom: 'Infos pratiques' },
    { id: 'reserver', nom: 'Réserver' }
  ];
  function lien(id, txt, cls, plus) { return '<a href="#' + id + '" data-page="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + (plus || '') + '>' + txt + '</a>'; }
  function lignes(txt) { return '<span class="l"><span>' + txt + '</span></span>'; }
  function nomFit(txt, maxh, cls, tag, maxhd) { tag = tag || 'h1'; return '<' + tag + ' class="nomg' + (cls ? ' ' + cls : '') + '" data-fit="' + e(txt) + '" data-maxh="' + maxh + '"' + (maxhd ? ' data-maxhd="' + maxhd + '"' : '') + ' aria-label="' + e(txt) + '">' + e(txt) + '</' + tag + '>'; }
  function vide(txt) { return '<span class="vide">' + txt + '</span>'; }

  var FAITS = (function () {
    var s = CH ? (NCH ? pl(NCH, 'chambre') + ', petit-déjeuner compris' : 'Chambres et petit-déjeuner') : 'Une maison entière' + (CAPA ? ' pour ' + CAPA + ' personnes' : '');
    return s + (PRENOM ? ', chez ' + e(PRENOM) : '') + '.' + (PRIX ? ' À partir de ' + PRIX + ' € la nuit.' : '');
  })();

  /* ---------- l'accueil ---------- */
  function heros() {
    return '<section class="heros"><div class="h-ph">' + img(A.couv, { grand: true, sizes: '100vw', lazy: false, alt: NOM }) + '</div><i class="h-voile"></i>' +
      '<div class="h-txt"><p class="lab h-a">' + e(GENREC) + (lieuTxt ? (GENERIQUE ? ', ' : ' à ') + e(lieuTxt) : '') + (M.classement ? ' <span class="cl">' + e(M.classement) + '</span>' : '') + '</p>' +
      nomFit(GRAND, .3, 'h-nom', 'h1', .34) +
      '<div class="h-bas h-a"><p class="h-faits">' + FAITS + '</p><div class="bts">' + lien('reserver', 'Réserver ' + FL, 'bt plein') + lien('chambres', CH ? 'Voir les chambres' : 'Visiter la maison', 'bt verre') + '</div></div></div>' +
      (A.couv && A.couv.illu ? '<span class="eti h-eti">Photo d’illustration</span>' : '') + '</section>';
  }

  /* l'accueil : chaque photo une seule fois quand il y en a assez (photo d'accueil, maison en mots, façade, galerie) */
  var VUS = {};
  function vu(p) { if (p && p.s) VUS[p.s] = 1; return p; }
  function neuves(liste) { return liste.filter(function (p) { return p && !VUS[p.s]; }); }
  function blocMaison() {
    vu(A.couv); vu(A.mots);
    var grand, suite = [], attente = '';
    if (DESC.length) {
      var tout = DESC.join(' ');
      var coupe = tout.length > 260 ? (function () { var i = tout.slice(0, 260).search(/[.!?](?=[^.!?]*$)/); return i > 80 ? i + 1 : 260; })() : tout.length;
      grand = tout.slice(0, coupe).trim();
      var r = tout.slice(coupe).trim();
      if (r) suite = r.split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ])/).reduce(function (acc, s) { var d = acc[acc.length - 1]; if (d && d.length < 260) acc[acc.length - 1] = d + ' ' + s; else acc.push(s); return acc; }, []).slice(0, 3);
    } else {
      grand = CH ? 'Des chambres d’hôtes à ' + M.ville + ' : on y dort au calme, on prend le petit-déjeuner, puis on part découvrir le pays.'
        : 'Un gîte à ' + M.ville + ' : une maison entière pour vous, ses chambres, sa cuisine, et le pays autour.';
      attente = '<p class="attente rv">Ici, quelques lignes de vous sur la maison. On les met en page pour vous.</p>';
    }
    var mots = grand.split(/\s+/).map(function (w) { return '<span class="w">' + e(w) + '</span>'; }).join(' ');
    var bref = [];
    if (CH && NCH) bref.push(pl(NCH, 'chambre'));
    if (!CH && CAPA) bref.push(CAPA + ' personnes');
    if (!CH && NCH) bref.push(pl(NCH, 'chambre'));
    if (CH) bref.push('Petit-déjeuner compris');
    EQ.filter(function (q) { return /piscine|jardin|terrasse|cheminée|vue|spa|sauna|parking|animaux/i.test(q); }).slice(0, 4).forEach(function (q) { bref.push(q.replace(/ ou poêle/i, '').replace(/^Spa, jacuzzi ou sauna$/i, 'Spa et sauna')); });
    return '<section class="s maison"><div class="m-grille"><div class="m-txt"><p class="lab rv">La maison' + (PRENOM && DESC.length ? ', par ' + e(PRENOM) : '') + '</p>' +
      '<p class="m-grand" data-allume>' + mots + '</p>' + attente +
      (suite.length ? '<div class="m-suite rv">' + suite.map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</div>' : '') +
      '<ul class="bref rv">' + bref.map(function (b) { return '<li>' + e(b) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="m-ph">' + fenetre(A.mots, { cls: 'arche', sizes: '(min-width: 900px) 34vw, 80vw', alt: 'La maison', groupe: 'maison' }) + '</div></div></section>';
  }

  function blocFacade() {
    var t, fen;
    if (CH) {
      t = '<p class="lab rv">' + (NCH ? pl(NCH, 'chambre') : 'Les chambres') + '</p><h2 class="t rvl">' + lignes('Où l’on <em>dort</em>') + '</h2>';
      fen = CHAMBRES.slice(0, 3).map(function (c, i) {
        var p = vu((A.chambres[i] || [])[0]);
        var sous = c.d.lits ? e(c.d.lits) : (c.d.pour ? 'Pour ' + e(c.d.pour) : 'Voir la chambre');
        return '<a class="f-ch" href="#chambres" data-page="chambres" data-ancre="ch-' + i + '">' + fenetre(p, { sizes: '(min-width: 900px) 30vw, 72vw', alt: c.nom }) +
          '<span class="f-nom">' + e(c.nom) + '</span><span class="f-sous">' + sous + '</span></a>';
      }).join('');
    } else {
      t = '<p class="lab rv">Faites le tour</p><h2 class="t rvl">' + lignes('Toute la <em>maison</em>') + '</h2>';
      var ps = neuves(A.galerie).slice(0, 3);
      if (ps.length < 3) ps = A.galerie.filter(function (p) { return !A.couv || p.s !== A.couv.s; }).slice(0, 3);
      ps.forEach(vu);
      fen = ps.map(function (p, i) { return '<a class="f-ch" href="#chambres" data-page="chambres">' + fenetre(p, { sizes: '(min-width: 900px) 30vw, 72vw', alt: 'La maison' }) + '</a>'; }).join('');
    }
    var n = CH ? Math.min(CHAMBRES.length, 3) : 3;
    return '<section class="s facade"><div class="f-tete">' + t + '</div><div class="f-rang n' + n + '">' + fen + '</div>' +
      (CH && CHAMBRES.length > 3 ? '<p class="rv f-plus">' + lien('chambres', 'Les ' + CHAMBRES.length + ' chambres ' + FL, 'bt') + '</p>' : '') + '</section>';
  }

  function blocGalerie() {
    var ps = A.galerie, tri = neuves(ps); if (tri.length >= 3) ps = tri;
    else if (NP >= 4 && tri.length < ps.length) return ''; // toutes déjà vues sur l'accueil : elles sont en entier sur l'onglet des chambres (« Chaque recoin »)
    if (ps.length < 3) return '';
    var titre = A.illuGal || ps !== A.galerie ? 'La maison en <em>images</em>' : 'La maison en <em>' + ps.length + '</em> photos';
    var note = A.illuGal ? 'Photos d’illustration, remplacées par les vôtres.' : 'Touchez une photo pour l’agrandir.';
    var formes = ['g-a', 'g-b', 'g-c', 'g-d', 'g-b', 'g-a', 'g-e'];
    return '<section class="galerie" data-galerie><div class="g-colle"><div class="g-tete"><p class="lab">En images</p><h2 class="t">' + titre + '</h2><p class="g-note">' + note + '</p></div>' +
      '<div class="g-piste">' + ps.map(function (p, i) {
        var r = p.l / p.h;
        return '<figure class="g-ph ' + formes[i % formes.length] + (r < 1 ? ' port' : '') + '"' + ouvre('galerie', p) + '>' + img(p, { sizes: '(min-width: 900px) 40vw, 80vw', alt: '' }) + eti(p) + '</figure>';
      }).join('') + '</div></div></section>';
  }

  function blocAppel(cls) {
    return '<section class="appel' + (cls ? ' ' + cls : '') + '"><div class="a-in"><p class="lab rv">En direct, sans intermédiaire</p><h2 class="t rvl">' + lignes('Réservez') + lignes('<em>' + (PRENOM ? 'chez ' + e(PRENOM) : 'en direct') + '</em>') + '</h2>' +
      '<p class="rv">Pas de plateforme, pas de commission : vous envoyez votre demande, ' + e(HOTE) + ' vous ' + vb('confirme', 'confirment') + ' la disponibilité et le prix.</p>' +
      '<div class="bts rv">' + lien('reserver', 'Choisir mes dates ' + FL, 'bt clair') + (TEL ? '<a class="bt verre" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '</div></div></section>';
  }

  function pageAccueil() { return heros() + blocMaison() + blocFacade() + blocGalerie() + blocAppel(); }

  /* ---------- les chambres ---------- */
  function enTete(lab, titre, texte, cls) {
    return '<section class="entete' + (cls ? ' ' + cls : '') + '"><p class="lab rv">' + lab + '</p><h1 class="t rvl">' + titre + '</h1>' + (texte ? '<p class="rv">' + texte + '</p>' : '') + '</section>';
  }
  function chambre(c, i) {
    var ps = A.chambres[i] || [];
    var formes = ['arche', 'haute', 'large'];
    var d = c.d || {};
    var lignesD = [];
    /* seulement ce qu'on sait : une fiche pleine de « à préciser » fait vide */
    function ajoute(t, v) { if (v) lignesD.push([t, v]); }
    if (CH) {
      ajoute('Les lits', d.lits && e(d.lits));
      ajoute('Pour', d.pour && e(d.pour) + (/\d$/.test(String(d.pour)) ? ' personnes' : ''));
      ajoute('Salle d’eau', d.sdb && e(d.sdb));
    } else {
      ajoute('Pour', CAPA && CAPA + ' personnes');
      ajoute('Chambres', NCH && String(NCH));
      ajoute('Couchages', d.lits && e(d.lits));
      ajoute('Salle de bain', d.sdb && e(d.sdb));
    }
    var texte = d.texte ? '<p class="c-texte rv">' + e(d.texte) + '</p>' : '<p class="c-texte rv">' + vide(CH ? ['Quelques mots sur la chambre : sa lumière, sa vue, ce qu’on y aime.', 'Ce qui la rend à part : le lit, la fenêtre, le calme.', 'Pour qui elle est faite : un couple, une famille, un voyageur seul.'][i % 3] : 'Quelques mots sur la maison : ses pièces, sa lumière, ce qu’on y aime.') + '</p>';
    var vign = ps.slice(1, 4).map(function (p) { return '<figure class="c-vig"' + ouvre('ch' + i, p) + '>' + img(p, { sizes: '160px', alt: '' }) + '</figure>'; }).join('');
    if (ps[0]) ouvre('ch' + i, ps[0]);
    var grand = ps[0] ? '<figure class="c-ph ' + formes[i % 3] + ' rvp" data-ouvre="ch' + i + '" data-i="0" tabindex="0" role="button" aria-label="Agrandir la photo">' + img(ps[0], { sizes: '(min-width: 900px) 52vw, 100vw', alt: c.nom }) + eti(ps[0]) + '</figure>' : '';
    return '<article class="chambre' + (i % 2 ? ' inv' : '') + '" id="ch-' + i + '"><div class="c-photos">' + grand + (vign ? '<div class="c-vigs rv">' + vign + '</div>' : '') + '</div>' +
      '<div class="c-info"><p class="lab rv">' + (CH ? (/^chambre\s*\d+$/i.test(c.nom) ? (d.pour ? 'Pour ' + e(d.pour) + (/\d$/.test(String(d.pour)) ? ' personnes' : '') : 'La chambre') : 'Chambre ' + (i + 1) + ' sur ' + CHAMBRES.length) : 'Le gîte') + '</p><h2 class="t rvl">' + lignes(e(c.nom)) + '</h2>' + texte +
      (lignesD.length ? '<dl class="c-det rv">' + lignesD.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' : '<div class="c-det"></div>') +
      '<p class="rv">' + lien('reserver', (CH ? 'Réserver cette chambre ' : 'Réserver la maison ') + FL, 'bt plein', ' data-chambre="' + e(CH ? c.nom : '') + '"') + '</p></div></article>';
  }
  function pageChambres() {
    var t = enTete(CH ? 'À ' + e(M.ville) + (PRENOM ? ', chez ' + e(PRENOM) : '') : 'À ' + e(M.ville) + (CAPA ? ', pour ' + CAPA + ' personnes' : ''), lignes(CH ? 'À chacun <em>son nid</em>' : 'Pièce par <em>pièce</em>'),
      CH ? 'Le petit-déjeuner et le linge sont toujours compris.' : 'Elle est à vous seuls, de la cuisine au jardin.');
    var ch = '<section class="s chambres">' + CHAMBRES.map(chambre).join('') + '</section>';
    var conf = '<section class="s confort"><div class="cf-tete"><p class="lab rv">Dans la maison</p><h2 class="t rvl">' + lignes('Le <em>confort</em>') + '</h2></div>' +
      (EQ.length ? '<ul class="cf-liste rv">' + EQ.map(function (q) { return '<li>' + e(q) + '</li>'; }).join('') + '</ul>' : '<p class="rv">' + vide('Wifi, jardin, terrasse, cheminée : la liste de votre maison ici.') + '</p>') + '</section>';
    var toutes = '';
    /* les photos de la maison qui ne sont ni sur l'accueil ni dans une chambre : une seule fois chacune */
    var dansCh = {}; A.chambres.forEach(function (l) { (l || []).forEach(function (p) { if (p) dansCh[p.s] = 1; }); });
    var mur = PROPRES.filter(function (p) { return !dansCh[p.s] && !VUS[p.s]; });
    /* une seule photo restante : elle illustre la carte de la page Réserver, pour qu'aucune photo de la maison ne soit perdue */
    if (mur.length === 1) A.resa = mur[0];
    if (mur.length >= 2) {
      toutes = '<section class="s toutes"><div class="cf-tete"><p class="lab rv">' + pl(mur.length, 'photo') + ' de plus</p><h2 class="t rvl">' + lignes('Chaque <em>recoin</em>') + '</h2></div><div class="mur-ph">' +
        mur.map(function (p) { return '<figure class="rvp"' + ouvre('toutes', p) + '>' + img(p, { sizes: '(min-width: 900px) 30vw, 50vw', alt: '' }) + '</figure>'; }).join('') + '</div></section>';
    }
    return t + ch + conf + toutes + blocAppel(); // seulement les photos qu’on n’a pas encore vues
  }

  /* ---------- autour ---------- */
  function pageAutour() {
    var tete = '<section class="bandeau">' + img(A.autour, { grand: true, sizes: '100vw', alt: 'Le pays autour de ' + M.ville }) + '<i class="h-voile"></i><div class="b-txt"><p class="lab rv">' + (DEP ? e(DEP) : 'Le pays') + '</p><h1 class="t rvl">' + lignes(e(cap(M.ville))) + lignes('<em>et alentours</em>') + '</h1></div>' + eti(A.autour) + '</section>';
    var max = Math.max.apply(null, [1].concat(AUTOUR.map(function (a) { return a[2]; }), VILLES.map(function (v) { return v[1]; })));
    function comment(km) { return km <= 2 ? 'à pied' : km <= 12 ? 'à vélo' : 'en voiture'; }
    var liste = AUTOUR.concat(VILLES.map(function (v) { return [v[0], 'ville', v[1]]; })).slice(0, 10).map(function (a) {
      return '<li class="rv"><span class="km">' + a[2] + '<small> km</small></span><span class="quoi"><b>' + e(a[0]) + '</b><span>' + e(cap(a[1])) + ', ' + comment(a[2]) + '</span></span><span class="barre-km"><i style="--k:' + Math.max(.04, a[2] / max).toFixed(3) + '"></i></span></li>';
    }).join('');
    var lieux = '<section class="s lieux-s"><div class="cf-tete"><p class="lab rv">Du plus proche au plus loin</p><h2 class="t rvl">' + lignes('À quelques <em>kilomètres</em>') + '</h2></div>' +
      (liste ? '<ol class="lieux">' + liste + '</ol>' : '<p class="rv">' + vide('Les lieux à voir autour de la maison, avec leurs distances.') + '</p>') + '</section>';
    var adr = '<section class="s adresses-s"><div class="cf-tete"><p class="lab rv">Les adresses ' + e(DE_HOTE) + '</p><h2 class="t rvl">' + lignes('Celles qu’on ne trouve <em>pas dans les guides</em>') + '</h2></div>' +
      '<div class="adresses">' + [['Le marché', 'Le jour, l’endroit, ce qu’on y achète.'], ['Une table pour le soir', 'Le restaurant que vous conseillez.'], ['La balade du matin', 'Le chemin à prendre en sortant de la maison.']].map(function (a, i) {
        return '<div class="rv"><b>' + a[0] + '</b><span>' + vide(a[1]) + '</span></div>';
      }).join('') + '</div></section>';
    return tete + lieux + adr + blocAppel();
  }

  /* ---------- infos pratiques ---------- */
  function pagePratique() {
    var t = enTete('Avant de venir', lignes('Bon à <em>savoir</em>'), 'Les horaires, ce qui est compris, et le chemin jusqu’à la maison.');
    var ess = [
      ['Arrivée', M.arrivee ? e(M.arrivee) : vide('à préciser')],
      ['Départ', M.depart ? e(M.depart) : vide('à préciser')],
      ['Tarifs', PRIX ? 'À partir de ' + PRIX + ' € la nuit' + (CH ? ', petit-déjeuner compris' : '') : vide('vos tarifs ici')],
      ['Compris', (M.inclus && M.inclus.length) ? e(M.inclus.join(', ')) : (CH ? 'Petit-déjeuner, draps et linge de toilette' : vide('draps, linge, ménage : à préciser'))],
      ['Animaux', aEq(/animaux/i) ? 'Bienvenus, sur demande' : vide('à préciser')],
      ['Se garer', aEq(/parking/i) ? 'Parking à la maison' : vide('à préciser')]
    ];
    if (aEq(/wifi/i)) ess.push(['Wifi', 'Oui, dans toute la maison']);
    if (M.classement) ess.push(['Classement', e(M.classement)]);
    var essentiel = '<section class="s essentiel"><dl class="ess">' + ess.map(function (l) { return '<div class="rv"><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' +
      ((M.regles && M.regles.length) ? '<div class="regles rv"><p class="lab">La maison vous demande</p><ul>' + M.regles.map(function (r) { return '<li>' + e(r) + '</li>'; }).join('') + '</ul></div>' : '') + '</section>';
    var q = (M.faq && M.faq.length) ? M.faq : [
      CH ? ['Le petit-déjeuner est-il compris ?', 'Oui, il est compris dans le prix de la nuit, comme dans toute chambre d’hôtes.'] : ['Que faut-il apporter ?', 'Posez la question dans votre demande : draps, linge, bois pour la cheminée, chaque maison fait à sa façon.'],
      ['Comment réserver ?', 'Choisissez vos dates sur la page Réserver et envoyez votre demande. ' + e(HOTEC) + ' vous ' + vb('confirme', 'confirment') + ' la disponibilité et le prix.'],
      ['À quelle heure peut-on arriver ?', M.arrivee ? 'Arrivée ' + e(M.arrivee) + '. Prévenez si vous arrivez plus tard.' : 'Indiquez votre heure d’arrivée dans votre demande.'],
      ['Les animaux sont-ils acceptés ?', aEq(/animaux/i) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre demande.'],
      ['Peut-on se garer ?', aEq(/parking/i) ? 'Oui, il y a un parking à la maison.' : 'Posez la question dans votre demande.']
    ];
    var faq = '<section class="s faq-s"><div class="cf-tete"><p class="lab rv">Avant de réserver</p><h2 class="t rvl">' + lignes('On nous demande') + lignes('<em>souvent</em>') + '</h2></div><div class="faq">' +
      q.map(function (x, i) { return '<div class="q rv"><button type="button" aria-expanded="false" aria-controls="r' + i + '">' + e(x[0]) + '<i aria-hidden="true"></i></button><div class="r" id="r' + i + '"><div><p>' + e(x[1]) + '</p></div></div></div>'; }).join('') + '</div></section>';
    var gps = M.lat != null ? M.lat + ',' + M.lon : '';
    var venir = '<section class="s venir"><div class="cf-tete"><p class="lab rv">Venir</p><h2 class="t rvl">' + lignes(e(M.adr || M.ville)) + (M.adr ? lignes('<em>' + e((M.cp ? M.cp + ' ' : '') + M.ville) + '</em>') : '') + '</h2></div>' +
      (VILLES.length ? '<p class="rv">' + VILLES.map(function (x) { return e(x[0]) + ' à ' + x[1] + ' km'; }).join(', ') + '.</p>' : '') +
      (gps ? '<div class="bts rv">' + '<a class="bt plein" href="https://www.google.com/maps/dir/?api=1&destination=' + gps + '" target="_blank" rel="noopener">Itinéraire ' + FL + '</a><a class="bt" href="https://waze.com/ul?ll=' + gps + '&navigate=yes" target="_blank" rel="noopener">Waze</a></div>' : '') + '</section>';
    return t + essentiel + faq + venir + blocAppel();
  }

  /* ---------- réserver ---------- */
  function pageReserver() {
    var choixCh = CH && CHAMBRES.length > 1 ? '<div class="r-bloc"><h2 class="r-t">La chambre</h2><div class="puces" data-ch><button type="button" aria-pressed="true" data-v="">Peu importe</button>' + CHAMBRES.map(function (c) { return '<button type="button" aria-pressed="false" data-v="' + e(c.nom) + '">' + e(c.nom) + '</button>'; }).join('') + '</div></div>' : '';
    var envoi = MOBILE ? '<a class="bt plein large" data-envoi="sms" href="#">Envoyer ma demande ' + FL + '</a>' + (MAIL ? '<a class="r-autre" data-envoi="mail" href="#">ou par mail</a>' : '')
      : (MAIL ? '<a class="bt plein large" data-envoi="mail" href="#">Envoyer ma demande ' + FL + '</a>' : '') + (TEL ? '<a class="r-autre" href="tel:' + TEL + '">ou appeler le ' + TELTXT + '</a>' : '');
    return '<section class="resa"><div class="r-gauche">' +
      '<p class="lab">Réservation en direct</p><h1 class="t">' + lignes('Vos <em>dates</em>') + '</h1>' +
      '<div class="r-bloc"><div class="cal-tete"><h2 class="r-t" data-cal-titre>L’arrivée</h2><div class="cal-nav"><button type="button" data-cal="-1" aria-label="Mois précédent">‹</button><button type="button" data-cal="1" aria-label="Mois suivant">›</button></div></div><div class="cal" data-cal-zone></div></div>' +
      '<div class="r-bloc"><h2 class="r-t">Les voyageurs</h2><div class="pas"><span>Adultes</span><span class="ctl"><button type="button" data-pas="ad,-1" aria-label="Un adulte de moins">−</button><output data-o="ad">2</output><button type="button" data-pas="ad,1" aria-label="Un adulte de plus">+</button></span></div>' +
      '<div class="pas"><span>Enfants</span><span class="ctl"><button type="button" data-pas="en,-1" aria-label="Un enfant de moins">−</button><output data-o="en">0</output><button type="button" data-pas="en,1" aria-label="Un enfant de plus">+</button></span></div></div>' +
      choixCh + '</div>' +
      '<aside class="r-droite"><div class="r-carte"><div class="r-ph">' + img(A.resa, { sizes: '420px', alt: '' }) + '</div><div class="r-corps"><p class="r-nom">' + e(NOM) + '</p><p class="r-lieu">' + e(lieuTxt) + '</p>' +
      '<dl class="r-recap"><div><dt>Arrivée</dt><dd data-r="arr">à choisir</dd></div><div><dt>Départ</dt><dd data-r="dep">à choisir</dd></div><div><dt>Voyageurs</dt><dd data-r="qui">2 adultes</dd></div>' + (CH && CHAMBRES.length > 1 ? '<div><dt>Chambre</dt><dd data-r="ch">peu importe</dd></div>' : '') + '</dl>' +
      '<p class="r-total" data-r="total"></p>' +
      '<div class="champ"><label for="f-prenom">Votre prénom et nom</label><input id="f-prenom" autocomplete="name" placeholder="Camille Martin"></div>' +
      '<div class="champ"><label for="f-mot">Un message <span>(facultatif)</span></label><textarea id="f-mot" rows="2" placeholder="Nous arriverons vers 18 h."></textarea></div>' +
      envoi + '<p class="r-note">Votre demande s’ouvre dans votre messagerie, prête à partir. ' + e(HOTEC) + ' vous ' + vb('répond', 'répondent') + ' pour confirmer.</p></div></div></aside></section>';
  }

  /* ---------- l'en-tête, le menu, le pied ---------- */
  function tete() {
    return (SANSBANDE ? '' : '<div class="apercu"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>.<span class="ap-plus"> Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>') +
      '<header class="tete"><a class="marque' + (NOM.length > 24 ? ' long' : '') + '" href="#accueil" data-page="accueil"><b>' + e(NOM) + '</b><small>' + e(lieuTxt) + '</small></a>' +
      '<nav aria-label="Pages">' + PAGES.map(function (p) { return p.id === 'reserver' || p.id === 'accueil' ? '' : lien(p.id, p.nom); }).join('') + lien('reserver', 'Réserver', 'bt plein petit') + '</nav>' +
      '<button class="btmenu" type="button" aria-expanded="false" aria-controls="menu"><span>Menu</span><i></i></button></header>' +
      '<div class="menu" id="menu" role="dialog" aria-label="Menu"><i class="mb g"></i><i class="mb d"></i><div class="m-in"><div class="m-haut"><span class="lab">' + e(NOM) + '</span><button class="fermer" type="button">Fermer</button></div><ol>' +
      PAGES.map(function (p) { return '<li>' + lien(p.id, p.nom) + '</li>'; }).join('') + '</ol><div class="m-bas">' + (TEL ? '<a class="bt clair" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div></div>';
  }
  function pied() {
    var credits = (M.credits || []).join(', ');
    return '<footer class="pied">' + nomFit(NOM, .3, 'p-nom', 'p') +
      '<div class="cols"><div><h3 class="lab">Les pages</h3><ul>' + PAGES.map(function (p) { return '<li>' + lien(p.id, p.nom) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3 class="lab">' + e(HOTEC) + '</h3><ul>' + (TEL ? '<li><a href="tel:' + TEL + '">' + TELTXT + '</a></li>' : '') + (MAIL ? '<li><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></li>' : '') + '<li>' + e((M.adr ? M.adr + ', ' : '') + (M.cp ? M.cp + ' ' : '') + M.ville) + '</li></ul></div>' +
      '<div><h3 class="lab">Votre site peut avoir autant de pages que vous voulez</h3><p class="pages-plus">Une page par chambre, la table d’hôtes, le livre d’or, les bons cadeaux, la maison en anglais et en allemand.</p></div></div>' +
      '<p class="credits">' + (credits ? 'Photos d’illustration (Pexels) : ' + e(credits) + ', à remplacer par les vôtres. ' : '') + (M.photos_credit ? e(cap(M.photos_credit)) + '. ' : '') + 'Typographies libres : Fraunces, Archivo.</p>' +
      '<div class="fin"><p>Cette maquette vous plaît ? Répondez simplement au message.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></footer>';
  }

  /* ---------- on écrit la page ---------- */
  var corps = tete() + '<main>' +
    PAGES.map(function (p) { return '<div class="page" data-p="' + p.id + '">' + { accueil: pageAccueil, chambres: pageChambres, autour: pageAutour, pratique: pagePratique, reserver: pageReserver }[p.id]() + '</div>'; }).join('') +
    '</main>' + pied() +
    '<a class="flotte bt plein" href="#reserver" data-page="reserver">Réserver</a>' +
    '<div class="r-barre"><span data-r="barre">Choisissez vos dates</span><a class="bt plein" data-envoi="' + (MOBILE ? 'sms' : 'mail') + '" href="#">Envoyer</a></div>' +
    '<div class="passage" aria-hidden="true"><i class="pg"></i><i class="pd"></i></div>' +
    '<div class="vis" role="dialog" aria-label="Photo"><img alt=""><button class="fx" type="button" aria-label="Fermer">✕</button><button class="pr" type="button" aria-label="Photo précédente">‹</button><button class="sv" type="button" aria-label="Photo suivante">›</button><p class="cpt"></p></div>';
  var hote = D.createElement('div'); hote.innerHTML = corps;
  while (hote.firstChild) D.body.appendChild(hote.firstChild);
  D.title = M.titre || NOM;
  /* espaces insécables : jamais un « ? » ou un « : » seul en début de ligne */
  (function () {
    var tw = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) { if (/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) continue; if (/ [?!:;»]|« /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }
  })();

  /* ---------- les noms en grand : ajustés à la largeur, coupés entre les mots seulement ---------- */
  function morceaux(txt) {
    var out = [];
    txt.split(/\s+/).forEach(function (m, i) {
      var p = m.length > 12 ? m.split(/(?<=-)/) : [m];
      p.forEach(function (q, j) { out.push({ t: q, sep: i > 0 && j === 0 ? ' ' : '' }); });
    });
    return out;
  }
  function ajuste(el) {
    var txt = el.getAttribute('data-fit'); if (!txt) return;
    var larg = el.clientWidth; if (!larg) return;
    var maxh = (W.innerWidth >= 900 && el.getAttribute('data-maxhd') ? +el.getAttribute('data-maxhd') : (+el.getAttribute('data-maxh') || .4)) * W.innerHeight;
    var cs = getComputedStyle(el);
    var lh = parseFloat(cs.lineHeight) / parseFloat(cs.fontSize) || 1;
    var plafond = parseFloat(cs.getPropertyValue('--max')) || 260;
    var m = morceaux(txt), n = m.length;
    var mes = D.createElement('span'); mes.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;left:0;top:0';
    el.appendChild(mes);
    var cache = {};
    function texte(a, b) { var s = ''; for (var i = a; i < b; i++) s += (i > a ? m[i].sep : '') + m[i].t; return s; }
    function larg100(a, b) { var k = a + ',' + b; if (cache[k] != null) return cache[k]; mes.textContent = texte(a, b); return (cache[k] = mes.getBoundingClientRect().width); }
    var meilleur = null;
    function essaie(coupes) {
      var lignesT = [], w = 0, a = 0;
      coupes.concat([n]).forEach(function (b) { w = Math.max(w, larg100(a, b)); lignesT.push(texte(a, b)); a = b; });
      var L = lignesT.length;
      var taille = Math.min(larg * .97 / w * 100, maxh / (L * lh), plafond);
      var score = taille * (1 - .2 * (L - 1));
      if (!meilleur || score > meilleur.score) meilleur = { score: score, taille: taille, l: lignesT };
    }
    function rec(debut, reste, coupes) {
      if (reste === 0) { essaie(coupes); return; }
      for (var i = debut + 1; i <= n - reste; i++) rec(i, reste - 1, coupes.concat([i]));
    }
    for (var L = 1; L <= Math.min(4, n); L++) rec(0, L - 1, []);
    el.removeChild(mes);
    el.style.fontSize = Math.floor(meilleur.taille) + 'px';
    el.innerHTML = meilleur.l.map(function (s) { return lignes(e(s)); }).join('');
  }
  function ajusteTout() { $$('[data-fit]').forEach(function (el) { if (el.offsetParent !== null) ajuste(el); }); }

  /* ---------- le défilement doux ---------- */
  var lenis = null;
  if (!CALME && W.Lenis) { lenis = new W.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.3 }); }
  function aller(y, net) { if (lenis) lenis.scrollTo(y, { immediate: !!net, force: true }); else W.scrollTo(0, y); }
  var sy = 0, besoin = true, vh = W.innerHeight, vw = W.innerWidth;
  if (lenis) lenis.on('scroll', function (l) { sy = l.scroll; besoin = true; });
  W.addEventListener('scroll', function () { if (!lenis) { sy = W.scrollY; besoin = true; } }, { passive: true });

  /* ---------- les pages ---------- */
  var pageActive = null;
  var passage = $('.passage');
  function montre(id, sansPassage, ancre) {
    if (!$('.page[data-p="' + id + '"]')) id = 'accueil';
    if (id === pageActive && !ancre) { aller(0); return; }
    function bascule() {
      $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-p') === id); });
      $$('.tete nav a, .menu li a').forEach(function (a) { if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      pageActive = id;
      H.setAttribute('data-page', id);
      aller(0, true);
      ajusteTout(); observe(); mesure();
      if (id === 'reserver') calendrier();
      if (ancre) { var a = D.getElementById(ancre); if (a) aller(a.getBoundingClientRect().top + W.scrollY - (vw < 900 ? 70 : 90), true); }
      try { history.replaceState(null, '', id === 'accueil' ? location.pathname + location.search : '#' + id); } catch (x) {}
    }
    if (sansPassage || CALME || id === pageActive) { bascule(); return; }
    /* le passage : les deux battants de la couleur de la maison se ferment, la page change derrière, ils se rouvrent */
    passage.classList.remove('ouvre'); void passage.offsetWidth; passage.classList.add('ferme');
    setTimeout(function () { bascule(); passage.classList.remove('ferme'); passage.classList.add('ouvre'); setTimeout(function () { passage.classList.remove('ouvre'); }, 760); }, 560);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page], button[data-page]');
    if (a) {
      ev.preventDefault();
      var ch = a.getAttribute('data-chambre'); if (ch != null) { etat.ch = ch; phrase(); }
      fermeMenu();
      montre(a.getAttribute('data-page'), false, a.getAttribute('data-ancre'));
    }
  });

  /* le menu du téléphone : deux battants qui se ferment sur l'écran, les pages écrites dessus */
  var menu = $('.menu'), btm = $('.btmenu');
  function fermeMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); btm.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btm.addEventListener('click', function () { menu.classList.add('ouvert'); btm.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('.fermer', menu).addEventListener('click', fermeMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { fermeMenu(); fermeVis(); } });

  /* ---------- mesures (jamais de lecture de mise en page dans le défilement) ---------- */
  var tete = $('.tete'), bande = $('.apercu'), flotte = $('.flotte');
  var mes = { allume: [], heros: null, gal: null, bandeH: 0, herosH: 0 };
  function mesure() {
    var y = W.scrollY; vh = W.innerHeight; vw = W.innerWidth;
    mes.bandeH = bande ? bande.offsetHeight : 0;
    H.style.setProperty('--bande', mes.bandeH + 'px');
    mes.allume = $$('.page.active [data-allume]').map(function (el) { var r = el.getBoundingClientRect(); return { el: el, w: $$('.w', el), haut: r.top + y, h: r.height, n: -1 }; });
    var hr = $('.page.active .heros');
    mes.heros = hr ? { el: hr, im: $('.h-ph', hr), txt: $('.h-txt', hr) } : null;
    mes.herosH = hr ? hr.offsetHeight + mes.bandeH : 0;
    var g = $('.page.active [data-galerie]');
    mes.gal = null;
    if (g) {
      var piste = $('.g-piste', g);
      g.style.height = '';
      piste.style.transform = '';
      if (vw >= 900 && !CALME) {
        var debord = piste.scrollWidth - vw;
        if (debord > 40) {
          g.style.height = (vh + debord) + 'px';
          var r = g.getBoundingClientRect();
          mes.gal = { piste: piste, haut: r.top + y, course: debord };
        }
      }
    }
    besoin = true;
  }
  function image(t) {
    if (lenis) lenis.raf(t);
    if (besoin) {
      besoin = false;
      /* l'en-tête suit la bande « Aperçu » puis reste en haut ; sur la photo d'accueil, il est transparent */
      var dec = Math.max(0, mes.bandeH - sy);
      tete.style.transform = 'translate3d(0,' + dec + 'px,0)';
      H.classList.toggle('sur-photo', pageActive === 'accueil' && sy < mes.herosH - 90);
      H.classList.toggle('defile', sy > 20);
      flotte.classList.toggle('vue', pageActive !== 'reserver' && sy > vh * .85 && !finVue);
      mes.allume.forEach(function (a) {
        var p = clamp((sy + vh * .8 - a.haut) / (a.h + vh * .3), 0, 1);
        var k = Math.round(p * a.w.length);
        if (k !== a.n) { a.w.forEach(function (w, i) { w.classList.toggle('on', i < k); }); a.n = k; }
      });
      if (mes.heros && !CALME && !FIXE && sy < vh * 1.2) {
        mes.heros.im.style.transform = 'translate3d(0,' + (sy * .28).toFixed(1) + 'px,0)';
        mes.heros.txt.style.transform = 'translate3d(0,' + (sy * .12).toFixed(1) + 'px,0)';
        mes.heros.txt.style.opacity = clamp(1 - sy / (vh * .7), 0, 1).toFixed(3);
      }
      if (mes.gal) {
        var p = clamp((sy - mes.gal.haut) / mes.gal.course, 0, 1);
        mes.gal.piste.style.transform = 'translate3d(' + (-p * mes.gal.course).toFixed(1) + 'px,0,0)';
      }
    }
    W.requestAnimationFrame(image);
  }
  W.requestAnimationFrame(image);
  var tRes;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajusteTout(); mesure(); if (pageActive === 'reserver') calendrier(); }, 160); });

  /* le bouton qui suit s'efface quand l'invitation à réserver ou le pied sont à l'écran (ils ont déjà leurs boutons) */
  var finVue = false, vusFin = new Set();
  var ioFin = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) vusFin.add(x.target); else vusFin.delete(x.target); });
    finVue = vusFin.size > 0; besoin = true;
  }) : null;
  if (ioFin) $$('.appel, .pied').forEach(function (el) { ioFin.observe(el); });

  /* ---------- apparitions ---------- */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .06 }) : null;
  /* les fenêtres : les volets s'ouvrent quand la fenêtre est bien à l'écran, l'une après l'autre dans une rangée */
  var ioF = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (!x.isIntersecting) return;
      var f = x.target, rang = f.closest('.f-rang'), k = rang ? $$('[data-fen]', rang).indexOf(f) : 0;
      setTimeout(function () { f.classList.add('ouvert'); }, 120 + k * 220);
      ioF.unobserve(f);
    });
  }, { threshold: .4 }) : null;
  function observe() {
    $$('.page.active .rv, .page.active .rvl, .page.active .rvp, .pied .rv').forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (!io || CALME) el.classList.add('vu'); else io.observe(el);
    });
    $$('.page.active [data-fen]').forEach(function (f) {
      if (f.classList.contains('ouvert')) return;
      if (!ioF || CALME) f.classList.add('ouvert'); else ioF.observe(f);
    });
  }

  /* ---------- la visionneuse ---------- */
  var vis = $('.vis'), visG = null, visI = 0;
  function montreVis() { var p = GROUPES[visG][visI]; $('img', vis).src = p.s; $('.cpt', vis).textContent = (visI + 1) + ' / ' + GROUPES[visG].length + (p.illu ? ', photo d’illustration' : ''); }
  function ouvreVis(g, i) { if (!GROUPES[g]) return; visG = g; visI = i; montreVis(); vis.classList.add('ouverte'); if (lenis) lenis.stop(); $('.fx', vis).focus(); }
  function fermeVis() { if (!vis.classList.contains('ouverte')) return; vis.classList.remove('ouverte'); if (lenis) lenis.start(); }
  function pas(d) { var n = GROUPES[visG].length; visI = (visI + d + n) % n; montreVis(); }
  D.addEventListener('click', function (ev) { if (ev.target.closest('a[data-page]')) return; var f = ev.target.closest('[data-ouvre]'); if (f) ouvreVis(f.getAttribute('data-ouvre'), +f.getAttribute('data-i')); });
  D.addEventListener('keydown', function (ev) {
    var f = ev.target.closest && ev.target.closest('[data-ouvre]');
    if (f && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); ouvreVis(f.getAttribute('data-ouvre'), +f.getAttribute('data-i')); }
    if (vis.classList.contains('ouverte')) { if (ev.key === 'ArrowLeft') pas(-1); if (ev.key === 'ArrowRight') pas(1); }
  });
  $('.fx', vis).addEventListener('click', fermeVis);
  $('.pr', vis).addEventListener('click', function () { pas(-1); });
  $('.sv', vis).addEventListener('click', function () { pas(1); });
  vis.addEventListener('click', function (ev) { if (ev.target === vis) fermeVis(); });
  var tx0 = null;
  vis.addEventListener('touchstart', function (ev) { tx0 = ev.touches[0].clientX; }, { passive: true });
  vis.addEventListener('touchend', function (ev) { if (tx0 == null) return; var d = ev.changedTouches[0].clientX - tx0; if (Math.abs(d) > 40) pas(d < 0 ? 1 : -1); tx0 = null; });

  /* ---------- les questions : elles s'ouvrent en douceur ---------- */
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest('.faq .q > button'); if (!b) return;
    var q = b.parentNode, o = !q.classList.contains('ouvert');
    q.classList.toggle('ouvert', o); b.setAttribute('aria-expanded', String(o));
    setTimeout(mesure, 700);
  });

  /* ---------- réserver ---------- */
  var auj = new Date(); auj.setHours(0, 0, 0, 0);
  var etat = { arr: null, dep: null, ad: 2, en: 0, ch: '', m0: 0 };
  function jourTxt(d, court) { return (court ? JOURS[d.getDay()].slice(0, 3) + '.' : JOURS[d.getDay()]) + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + (court ? MCOURT[d.getMonth()] : MOIS[d.getMonth()]); }
  var MCOURT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function nuits() { return etat.arr && etat.dep ? Math.round((etat.dep - etat.arr) / 864e5) : 0; }
  function calendrier() {
    var z = $('[data-cal-zone]'); if (!z) return;
    var nb = z.clientWidth >= 560 ? 2 : 1, h = '';
    for (var k = 0; k < nb; k++) {
      var d0 = new Date(auj.getFullYear(), auj.getMonth() + etat.m0 + k, 1);
      h += '<div class="mois"><p class="m-nom">' + cap(MOIS[d0.getMonth()]) + ' ' + d0.getFullYear() + '</p><div class="jours">' + JC.map(function (j) { return '<span>' + j + '</span>'; }).join('');
      var dec = (d0.getDay() + 6) % 7; for (var i = 0; i < dec; i++) h += '<span></span>';
      var fin = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
      for (var j = 1; j <= fin; j++) {
        var d = new Date(d0.getFullYear(), d0.getMonth(), j), t = d.getTime();
        var cls = [];
        if (etat.arr && t === etat.arr.getTime()) cls.push('bout', 'a');
        if (etat.dep && t === etat.dep.getTime()) cls.push('bout', 'b');
        if (etat.arr && etat.dep && t > etat.arr && t < etat.dep) cls.push('entre');
        if (t === auj.getTime()) cls.push('auj');
        h += '<button type="button" data-j="' + t + '" class="' + cls.join(' ') + '"' + (d < auj ? ' disabled' : '') + ' aria-label="' + jourTxt(d) + '">' + j + '</button>';
      }
      h += '</div></div>';
    }
    z.innerHTML = h;
    $('[data-cal="-1"]').disabled = etat.m0 <= 0;
    phrase();
  }
  function phrase() {
    var n = nuits();
    var qui = pl(etat.ad, 'adulte') + (etat.en ? ' et ' + pl(etat.en, 'enfant') : '');
    var pr = (($('#f-prenom') || {}).value || '').trim();
    var mot = (($('#f-mot') || {}).value || '').trim();
    var s = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ', je souhaite réserver ' +
      (n ? pl(n, 'nuit') + ', du ' + jourTxt(etat.arr) + ' au ' + jourTxt(etat.dep) : etat.arr ? 'à partir du ' + jourTxt(etat.arr) : 'quelques nuits') +
      ', pour ' + qui + (etat.ch ? ', dans la chambre ' + etat.ch : '') + '. Est-ce disponible ?' + (mot ? ' ' + mot : '') + (pr ? ' ' + pr : '');
    $$('[data-envoi="sms"]').forEach(function (a) { a.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(s); });
    $$('[data-envoi="mail"]').forEach(function (a) { a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation' + (n ? ', ' + pl(n, 'nuit') : '')) + '&body=' + encodeURIComponent(s); });
    function met(k, v) { $$('[data-r="' + k + '"]').forEach(function (el) { el.textContent = v; }); }
    met('arr', etat.arr ? cap(jourTxt(etat.arr)) : 'à choisir');
    met('dep', etat.dep ? cap(jourTxt(etat.dep)) : 'à choisir');
    met('qui', qui);
    met('ch', etat.ch || 'peu importe');
    met('total', n ? pl(n, 'nuit') + (PRIX ? ', soit environ ' + (n * PRIX) + ' € (' + PRIX + ' € la nuit)' : '') : '');
    met('barre', n ? 'Du ' + jourTxt(etat.arr, true) + ' au ' + jourTxt(etat.dep, true) + ', ' + pl(n, 'nuit') : etat.arr ? 'Choisissez le départ' : 'Choisissez vos dates');
    var ct = $('[data-cal-titre]'); if (ct) ct.textContent = !etat.arr || etat.dep ? (etat.dep ? 'Séjour choisi' : 'L’arrivée') : 'Le départ';
    $$('[data-ch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === etat.ch)); });
    H.classList.toggle('dates-ok', n > 0);
  }
  D.addEventListener('click', function (ev) {
    var j = ev.target.closest('[data-j]');
    if (j) {
      var d = new Date(+j.getAttribute('data-j'));
      if (!etat.arr || etat.dep || d <= etat.arr) { etat.arr = d; etat.dep = null; } else etat.dep = d;
      calendrier(); return;
    }
    var c = ev.target.closest('[data-cal]'); if (c) { etat.m0 = clamp(etat.m0 + +c.getAttribute('data-cal'), 0, 18); calendrier(); return; }
    var p = ev.target.closest('[data-pas]');
    if (p) { var v = p.getAttribute('data-pas').split(','); etat[v[0]] = clamp(etat[v[0]] + +v[1], v[0] === 'ad' ? 1 : 0, 12); $('[data-o="' + v[0] + '"]').textContent = etat[v[0]]; phrase(); return; }
    var b = ev.target.closest('[data-ch] button'); if (b) { etat.ch = b.getAttribute('data-v'); phrase(); return; }
    var en = ev.target.closest('[data-envoi]');
    if (en && !nuits()) { ev.preventDefault(); montre('reserver', true); var z = $('[data-cal-zone]'); if (z) { z.classList.remove('secoue'); void z.offsetWidth; z.classList.add('secoue'); } }
  });
  D.addEventListener('input', function (ev) { if (ev.target.id === 'f-mot' || ev.target.id === 'f-prenom') phrase(); });

  /* ---------- l'ouverture : un beau volet en gros plan, de la couleur de la maison, qui s'ouvre sur le site ----------
     C'est le chargement : les deux battants restent fermés le temps que la photo d'accueil et les polices soient prêtes,
     le loquet se lève, ils s'ouvrent, et derrière il y a le site. Rien d'autre.
     WebGL sans bibliothèque. La matière (planches de bois peint, veinage, coups de pinceau, usure légère, barres et
     écharpes, pentures et clous) est cuite une seule fois dans des textures ; à chaque image on ne calcule que la
     géométrie des battants, la lumière rasante qui glisse, le loquet, le jour entre les planches et l'ombre sur le site.
     (Le 06/12, un seul gros shader mettait 7 s à se compiler sous Windows : d'où la cuisson.) */
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var GL_BRUIT = [
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}',
    'float fb2(vec2 p){return .67*vn(p)+.33*vn(p*2.03+7.1);}',
    'float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}'
  ].join('\n');
  /* la cuisson, en deux programmes plus légers : 0 = hauteur (sur deux octets), ombre portée, occlusion ; 1 = couleur et fer */
  function fsCuit(mode) { return [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uAsp,uNb,uHl,uHb;uniform vec3 uVol;',
    'const float BH=.07,EH=.058,PW=.019;float WL,LP,BAR;',
    GL_BRUIT,
    /* trois barres (haut, milieu, bas) et deux écharpes par battant, comme un vrai volet de maison */
    'float sdBars(vec2 q){vec2 b=vec2(WL*.5-.005,BH);return min(min(sdBox(q-vec2(WL*.5,BAR),b),sdBox(q-vec2(WL*.5,-BAR),b)),sdBox(q-vec2(WL*.5,0.),b));}',
    'vec2 EA(float k){return vec2(WL/uNb*.42,k*BAR+BH*.4);}vec2 EB(float k){return vec2(WL-WL/uNb*.42,(k+1.)*BAR-BH*.4);}',
    'float sdE1(vec2 q,float k){vec2 A=EA(k),B=EB(k);vec2 d=normalize(B-A);vec2 r=q-(A+B)*.5;float a=dot(r,d),c=dot(r,vec2(-d.y,d.x));return max(max(abs(c)-EH,abs(a)-length(B-A)*.5),abs(q.y-(k+.5)*BAR)-BAR*.5);}',
    'float sdEch(vec2 q){return min(sdE1(q,0.),sdE1(q,-1.));}',
    'float sdRaised(vec2 q){return min(sdBars(q),sdEch(q));}',
    /* les pentures : bande de fer forgé sur chaque barre, nœud de gond côté charnière, bout en disque, clous */
    'float sdIron(vec2 q){float s=1e3;for(int k=0;k<3;k++){float vb=k==0?BAR:(k==1?-BAR:0.);vec2 r=q-vec2(0.,vb);',
    ' float strap=sdBox(r-vec2(LP*.5,0.),vec2(LP*.5,PW*(1.-.22*clamp(r.x/LP,0.,1.))));float disc=length(r-vec2(LP+.01,0.))-.029;',
    ' float knuckle=sdBox(r-vec2(.01,0.),vec2(.014,.036))-.004;s=min(s,min(min(strap,disc),knuckle));}return s;}',
    'float nails(vec2 q){float m=0.;for(int k=0;k<3;k++){float vb=k==0?BAR:(k==1?-BAR:0.);for(int j=0;j<4;j++){float x=j==0?.055:(j==1?LP*.4:(j==2?LP*.74:LP+.01));',
    ' float d=length(q-vec2(x,vb));m=max(m,1.-smoothstep(.0,.0068,d));}}return m;}',
    /* le mentonnet du loquet, sur le battant gauche (coordonnées du volet fermé) */
    'float sdCatch(vec2 x){return sdBox(x-vec2(-.074,.182),vec2(.012,.03))-.003;}',
    'void main(){vec2 f=gl_FragCoord.xy/uRes;float side=f.x<.5?-1.:1.;',
    ' WL=uAsp-.0028;LP=min(WL*.72,.95);BAR=uHl*.74;float bw=WL/uNb;',
    ' vec2 q=vec2((f.x*2.-(side>0.?1.:0.))*WL,(f.y*2.-1.)*uHb);vec2 x=vec2(side*(uAsp-q.x),q.y);',
    ' float bi=floor(q.x/bw);float bu=q.x-bi*bw;float dj=bi<.5?bw-bu:min(bu,bw-bu);',
    ' float sr=sdRaised(q);float si=sdIron(q);float scc=sdCatch(x);',
  ].concat(mode ? [
    /* la couleur : la peinture de la maison, ses nuances, l'usure légère (éclats sur les arêtes et en bas) */
    '  float iron=max(1.-smoothstep(-.001,.0015,si),1.-smoothstep(-.001,.0015,scc));',
    '  vec3 vol=pow(uVol,vec3(2.2));',
    '  float mott=fbm(q*vec2(2.1,1.3)+side*4.1);float big=fb2(q*vec2(.7,.5)+side*9.);',
    '  vec3 alb=vol*1.8*(.9+.2*mott)*(.95+.1*h21(vec2(bi+(sr<0.?9.:0.),side*3.)));',
    '  alb=mix(alb,alb*vec3(1.1,1.08,1.02)+vec3(.01,.009,.007),.5*smoothstep(.45,.75,big));',
    '  float ringc=.5+.5*sin((bu+.03*fb2(vec2(q.y*1.3,bi*3.7)))*250.+bi*5.);float strk=vn(vec2(bu*80.,q.y*1.6+bi*5.));',
    '  if(sr>0.)alb*=(.97+.06*ringc)*(.95+.1*strk);',
    '  vec2 sg=sr>0.?vec2(q.x*34.,q.y*6.):vec2(q.x*9.,q.y*30.);float n1=fbm(sg+side*3.3)+.35*(vn(sg*6.)-.5);',
    '  float eR=1.-smoothstep(0.,.008,min(abs(sr),min(q.x,WL-q.x)));float eJ=1.-smoothstep(0.,.004,dj);float eB=smoothstep(-.6,-1.25,q.y);',
    '  float wn=n1-.05+.25*max(max(eR,.5*eJ),eB);',
    '  float w2=smoothstep(.775,.785,wn)*(1.-iron);float w1=smoothstep(.75,.76,wn)*(1.-w2)*(1.-iron);',
    '  vec3 under=vec3(.62,.6,.53)*vol/max(max(vol.r,vol.g),max(vol.b,.01))*.15+vec3(.5,.48,.43);vec3 wood=vec3(.3,.27,.23)*(.7+.6*fb2(vec2(bu*70.,q.y*4.)));',
    '  alb=mix(alb,under,w1*.7);alb=mix(alb,wood,w2);',
    '  alb*=.5+.5*smoothstep(0.,.005,dj+step(sr,0.));',
    '  vec3 ironC=vec3(.045,.042,.04)*(.75+.5*fb2(q*45.))+vec3(.03,.012,0.)*smoothstep(.55,.8,fb2(q*14.+2.));alb=mix(alb,ironC,iron);',
    '  gl_FragColor=vec4(pow(clamp(alb,0.,1.),vec3(1./2.2)),max(iron,.5*step(sr,0.)));'
  ] : [
    /* la hauteur : planches un peu creusées, rainures, veinage et coups de pinceau, reliefs, fer martelé */
    '  float h=-.0034*(1.-smoothstep(0.,.0055,dj));float cu=bu/bw*2.-1.;h-=.0022*cu*cu;',
    '  float pr=smoothstep(0.,.0065,-sr);h=h*(1.-pr)+.02*pr;',
    '  float ring=sin((bu+.03*fbm(vec2(q.y*1.3,bi*3.7)))*250.+bi*5.);',
    '  if(sr>0.)h+=.00017*ring+.00034*(vn(vec2(bu*300.,q.y*4.+bi*11.))-.5)+.00055*(vn(vec2(bu*80.,q.y*1.6+bi*5.))-.5)+.0001*(vn(vec2(bu*900.,q.y*14.))-.5);',
    '  else{float isB=step(sdBars(q),sdEch(q)+.0001);float k=q.y>0.?0.:-1.;vec2 A=EA(k);vec2 d=normalize(EB(k)-A);vec2 st=isB>.5?vec2(q.x,q.y-BAR*floor(q.y/BAR+.5)):vec2(dot(q-A,d),dot(q-A,vec2(-d.y,d.x)));',
    '   h+=pr*(.00034*(vn(vec2(st.x*4.+3.,st.y*300.))-.5)+.0005*(vn(vec2(st.x*1.6,st.y*80.+isB*7.))-.5)+.00016*sin((st.y+.02*fbm(vec2(st.x*1.2,isB*4.)))*250.));}',
    '  float ed=min(q.x,WL-q.x);h-=.007*(1.-smoothstep(0.,.0055,ed));',
    '  h=max(h,.02*step(si,.006)+.0055*sqrt(clamp(-si/.0035,0.,1.))+.0025*nails(q)+.0004*step(si,0.)*vn(q*420.));',
    '  h=max(h,.006*step(scc,.004)+.003*sqrt(clamp(-scc/.003,0.,1.)));',
    '  float hn=clamp((h+.012)/.045,0.,1.)*255.;',
    /* les ombres portées par les reliefs sous la lumière rasante (venue d'en haut à gauche) */
    '  vec2 Ls=vec2(side<0.?-.86:.86,.5);vec2 Lx=vec2(-.86,.5);float sh=1.;',
    '  if(sr>0.)sh*=mix(1.,.22,1.-smoothstep(-.004,.007,sdRaised(q+Ls*.04)));',
    '  if(si>0.)sh*=mix(1.,.35,1.-smoothstep(-.003,.004,sdIron(q+Ls*.011)));',
    '  if(scc>0.)sh*=mix(1.,.45,1.-smoothstep(-.003,.004,sdCatch(x+Lx*.01)));',
    '  float ao=1.;if(sr>0.)ao*=.55+.45*smoothstep(0.,.03,sr);ao*=.6+.4*smoothstep(0.,.007,dj+step(sr,0.));',
    '  gl_FragColor=vec4(floor(hn)/255.,fract(hn),sh,ao);'
  ]).concat(['}']).join(String.fromCharCode(10)); }
  /* des hauteurs aux normales (une passe légère) */
  var FS_NORM = [
    'precision highp float;',
    'uniform sampler2D uT;uniform vec2 uRes;uniform float uWL,uHb;',
    'float H(vec2 f){vec4 t=texture2D(uT,f);return (t.r+t.g/255.)*.045-.012;}',
    'void main(){vec2 f=gl_FragCoord.xy/uRes;vec2 px=1./uRes;float lo=f.x<.5?.5*px.x:.5+.5*px.x,hi=f.x<.5?.5-.5*px.x:1.-.5*px.x;',
    ' float a=H(vec2(clamp(f.x-px.x,lo,hi),f.y)),b=H(vec2(clamp(f.x+px.x,lo,hi),f.y)),c=H(vec2(f.x,max(f.y-px.y,.5*px.y))),d=H(vec2(f.x,min(f.y+px.y,1.-.5*px.y)));',
    ' float du=2.*uWL/uRes.x,dv=2.*uHb/uRes.y;vec3 n=normalize(vec3(-(b-a)/(2.*du),-(d-c)/(2.*dv),1.));',
    ' vec4 t=texture2D(uT,f);gl_FragColor=vec4(n.xy*.5+.5,t.b,t.a);}'
  ].join('\n');
  /* chaque image : les deux battants qui pivotent sur leurs gonds, la lumière, le loquet, le jour, l'ombre */
  var FS_IMG = [
    'precision highp float;',
    'uniform sampler2D uA,uN;uniform vec2 uRes;uniform float uAsp,uTan,uPhiL,uPhiR,uLatch,uO,uT,uSweep,uNb,uXeL,uXeR,uHl,uHb,uS;',
    'float WL;',
    GL_BRUIT,
    'float sdLatch(vec2 x){x/=uS;vec2 P=vec2(.09,.17);vec2 d=vec2(-cos(uLatch),sin(uLatch));vec2 r=x-P;float al=dot(r,d),ac=dot(r,vec2(-d.y,d.x));',
    ' float arm=max(abs(ac)-.0105,abs(al-.088)-.088);float knob=length(r-d*.178)-.016;float plate=length(r)-.027;return min(min(arm,knob),plate)*uS;}',
    /* un battant : charnière en x = side*asp, plan du volet fermé à z = 1/uTan ; renvoie t, u (depuis la charnière), v */
    'vec3 battant(vec3 rd,float side,float phi,out vec3 dir,out vec3 n){float Dc=1./uTan;vec3 hp=vec3(side*uAsp,0.,Dc);',
    ' dir=vec3(-side*cos(phi),0.,sin(phi));n=vec3(-side*sin(phi),0.,-cos(phi));float dn=dot(rd,n);if(abs(dn)<1e-5)return vec3(-1.);',
    ' float t=dot(hp,n)/dn;if(t<=0.)return vec3(-1.);vec3 p=rd*t;float u=dot(p-hp,dir);if(u<-.002||u>WL+.004||abs(p.y)>uHl+.05)return vec3(-1.);return vec3(t,u,p.y);}',
    'void main(){vec2 fc=gl_FragCoord.xy;vec2 sc=(fc-.5*uRes)/(.5*uRes.y);vec3 rd=normalize(vec3(sc*uTan,1.));',
    ' WL=uAsp-.0028;float bw=WL/uNb;',
    ' vec3 dL,nL,dR,nR;vec3 a=battant(rd,-1.,uPhiL,dL,nL);vec3 b=battant(rd,1.,uPhiR,dR,nR);',
    ' float side=0.;vec3 hh=vec3(-1.);vec3 dir=vec3(0.),n=vec3(0.);',
    ' if(a.x>0.){hh=a;side=-1.;dir=dL;n=nL;}if(b.x>0.&&(side==0.||b.x<hh.x)){hh=b;side=1.;dir=dR;n=nR;}',
    ' float gr=h21(fc+fract(uT*7.3)*91.)-.5;',
    /* derrière : un éclair de jour au tout début, puis une ombre légère qui suit le bord des battants */
    ' float gA=1.-smoothstep(0.,.1,uO);',
    ' float dLx=max(sc.x-uXeL,0.),dRx=max(uXeR-sc.x,0.);float sA=(.34*exp(-dLx/.15)+.34*exp(-dRx/.15))*pow(1.-uO,.6)+.12*(1.-smoothstep(.1,.8,uO));sA=clamp(sA,0.,.6);',
    ' vec4 bg=vec4(vec3(1.,.95,.86)*gA+vec3(.03,.02,.01)*sA*(1.-gA),gA+sA*(1.-gA));',
    ' if(side==0.){gl_FragColor=bg;return;}',
    ' float fp=hh.x*2.*uTan/uRes.y;',
    ' vec2 q=vec2(hh.y,hh.z);vec2 x=vec2(side*(uAsp-q.x),q.y);',
    ' float cov=clamp((WL-q.x)/max(fp,1e-5)+.5,0.,1.);',
    ' vec2 f=vec2((side<0.?0.:.5)+clamp(q.x/WL,.001,.999)*.5,clamp(q.y/uHb*.5+.5,.0005,.9995));',
    ' vec4 TA=texture2D(uA,f);vec4 TN=texture2D(uN,f);',
    ' vec3 alb=pow(TA.rgb,vec3(2.2));float iron=smoothstep(.62,.95,TA.a);float plan=1.-step(.2,TA.a);vec2 nxy=TN.xy*2.-1.;vec3 Nl=vec3(nxy,sqrt(max(1.-dot(nxy,nxy),.05)));float sh=TN.b,ao=TN.a;',
    /* le loquet, qui se lève avant l'ouverture */
    ' float sl=sdLatch(x);',
    ' if(sl<.004){float e=.0008;vec2 g=vec2(sdLatch(x+vec2(e,0.))-sl,sdLatch(x+vec2(0.,e))-sl)/e;float m=1.-smoothstep(-.001,.0015,sl);',
    '  vec3 Nk=normalize(vec3(vec2(-side*g.x,g.y)*2.4*(1.-smoothstep(0.,.0032,-sl)),1.));',
    '  alb=mix(alb,vec3(.045,.042,.04)*(.8+.4*vn(x*900.)),m);Nl=normalize(mix(Nl,Nk,m));iron=max(iron,m);}',
    ' else sh*=mix(1.,.35,1.-smoothstep(-.003,.004,sdLatch(x+vec2(-.86,.5)*.018)));',
    ' vec3 N=normalize(dir*Nl.x+vec3(0.,1.,0.)*Nl.y+n*Nl.z);if(dot(N,rd)>0.)N=-N;',
    /* la lumière rasante qui glisse, avec l'ombre d'un feuillage qui bouge à peine */
    ' vec3 L=normalize(vec3(-.86,.56-.2*uSweep,-.27));vec3 V=-rd;',
    ' float s=sc.x*.86+sc.y*.34;float c=mix(-uAsp*.35-.25,uAsp+.7,uSweep);float sun=smoothstep(c+.16,c-.16,s);',
    ' float dap=smoothstep(.42,.53,fbm(sc*vec2(3.1,2.4)+vec2(uT*.05,-uT*.03)+3.)+.05*vn(sc*14.));sun*=.7+.3*dap;',
    ' float dif=max(dot(N,L),0.);vec3 sunC=vec3(1.85,1.62,1.25);vec3 amb=vec3(.16,.175,.2)*(.85+.15*N.y);',
    ' vec3 Hh=normalize(L+V);float spP=pow(max(dot(N,Hh),0.),mix(24.,20.,iron))*mix(.09,.4,iron);',
    ' vec3 col=alb*(amb*ao+sunC*dif*sun*sh)+sunC*spP*sun*sh+amb*pow(max(dot(N,normalize(V+vec3(0.,.6,0.))),0.),30.)*mix(.04,.25,iron);',
    /* le jour qui passe entre quelques planches et au milieu, tant que c'est fermé */
    ' float closed=1.-smoothstep(0.,.2,uO);float bi=floor(q.x/bw);float bu=q.x-bi*bw;',
    ' float lk=(bi>.5&&plan>.5)?(1.-smoothstep(.0003,.0003+fp,min(bu,bw-bu)))*smoothstep(.72,.86,vn(vec2(bi*7.1+side*3.,q.y*4.5)))*step(.97,ao):0.;',
    ' col=mix(col,vec3(1.5,1.25,.9),lk*closed);',
    ' float fe=WL-q.x;col+=vec3(1.,.78,.5)*(.5*exp(-fe/.009)+.1*exp(-fe/.06))*closed*(1.-iron*.6);',
    ' col=col/(1.+.18*col);col=pow(col,vec3(1./2.2));',
    ' vec2 vg=fc/uRes-.5;col*=1.-.32*dot(vg,vg);col+=gr*.035;',
    ' gl_FragColor=vec4(col*cov+bg.rgb*(1.-cov),cov+bg.a*(1.-cov));}'
  ].join('\n');

  function couleurV() {
    var v = getComputedStyle(H).getPropertyValue('--v').trim();
    var m = /^#([0-9a-f]{6})$/i.exec(v);
    return m ? [parseInt(m[1].slice(0, 2), 16) / 255, parseInt(m[1].slice(2, 4), 16) / 255, parseInt(m[1].slice(4, 6), 16) / 255] : [.18, .35, .26];
  }
  function puiss2(n, a, b) { var p = a; while (p < n && p < b) p *= 2; return p; }
  function ouverture() {
    var ov = D.createElement('div'); ov.className = 'ouverture'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<canvas></canvas><div class="bat g"></div><div class="bat d"></div>';
    D.body.appendChild(ov);
    var cv = $('canvas', ov), batG = $('.bat.g', ov), batD = $('.bat.d', ov);
    var gl = null, ext = null, progs = null, U = {}, cuit = false, glPret = null;
    try { gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: FIGE != null }); } catch (x) {}
    function programme(fs) {
      var p = gl.createProgram(), v = gl.createShader(gl.VERTEX_SHADER), f = gl.createShader(gl.FRAGMENT_SHADER);
      gl.shaderSource(v, VS); gl.compileShader(v); gl.shaderSource(f, fs); gl.compileShader(f);
      gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p);
      return { p: p, f: f };
    }
    function verifie(o) {
      if (!gl.getProgramParameter(o.p, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(o.f) || gl.getProgramInfoLog(o.p));
      return o.p;
    }
    if (gl) {
      try {
        ext = gl.getExtension('KHR_parallel_shader_compile');   /* la compilation ne bloque pas la page */
        progs = [programme(fsCuit(0)), programme(fsCuit(1)), programme(FS_NORM), programme(FS_IMG)];
        var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      } catch (x) { gl = null; }
    }
    if (gl) ov.classList.add('gl');
    var VOL = couleurV();
    var px = 0, py = 0, asp = 1, tan = .6, nb = 3, hl = 1.1, hb = 1.1, ech = 1, phiFin = 2, tw = 1024, th = 2048;
    function taille() {
      var w = W.innerWidth, h = W.innerHeight;
      var k = Math.min(Math.min(W.devicePixelRatio || 1, w < 700 ? 2 : 1.5), Math.sqrt(1800000 / (w * h)));
      px = Math.round(w * k); py = Math.round(h * k); cv.width = px; cv.height = py;
      asp = w / h; tan = Math.min(.62, .8 / asp);
      ech = clamp(asp / 1, 1, 1.7);                          /* sur un écran large, le volet est vu de plus près */
      hl = Math.max(1.08, asp / .45); hb = Math.min(hl + .05, 1.9);
      nb = clamp(Math.round((asp / ech - .003) / .19), 3, 5);
      phiFin = Math.PI / 2 + Math.atan(asp * tan) + .3;      /* assez pour que les battants sortent entièrement du cadre */
    }
    taille();
    var tmax = gl ? Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048, 4096) : 2048;
    tw = puiss2((asp - .003) * py, 512, Math.min(2048, tmax)); th = puiss2(hb * py, 512, Math.min(2048, tmax));
    function attrib(p) { var lp = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0); }
    function tex(mip) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR : gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mip ? gl.LINEAR : gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    function dans(t, p) {
      var fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.viewport(0, 0, tw, th); gl.useProgram(p); attrib(p);
      return fb;
    }
    function mipmap(t) {
      gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    var TA = null, TN = null, T1 = null, fbs = [];
    /* la cuisson de la matière, une fois les programmes prêts */
    function cuire() {
      var pc = verifie(progs[0]), pk = verifie(progs[1]), pn = verifie(progs[2]), pi = verifie(progs[3]);
      var u = function (p, k) { return gl.getUniformLocation(p, k); };
      T1 = tex(false); TA = tex(true); TN = tex(true);
      fbs.push(dans(T1, pc));
      gl.uniform2f(u(pc, 'uRes'), tw, th); gl.uniform1f(u(pc, 'uAsp'), asp / ech); gl.uniform1f(u(pc, 'uNb'), nb); gl.uniform1f(u(pc, 'uHl'), hl / ech); gl.uniform1f(u(pc, 'uHb'), hb / ech);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      fbs.push(dans(TA, pk));
      gl.uniform2f(u(pk, 'uRes'), tw, th); gl.uniform1f(u(pk, 'uAsp'), asp / ech); gl.uniform1f(u(pk, 'uNb'), nb); gl.uniform1f(u(pk, 'uHl'), hl / ech); gl.uniform1f(u(pk, 'uHb'), hb / ech);
      gl.uniform3f(u(pk, 'uVol'), VOL[0], VOL[1], VOL[2]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      fbs.push(dans(TN, pn));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T1);
      gl.uniform1i(u(pn, 'uT'), 0); gl.uniform2f(u(pn, 'uRes'), tw, th); gl.uniform1f(u(pn, 'uWL'), (asp - .0028) / ech); gl.uniform1f(u(pn, 'uHb'), hb / ech);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      mipmap(TA); mipmap(TN);
      gl.deleteTexture(T1); T1 = null;
      gl.useProgram(pi); attrib(pi);
      ['uA', 'uN', 'uRes', 'uAsp', 'uTan', 'uPhiL', 'uPhiR', 'uLatch', 'uO', 'uT', 'uSweep', 'uNb', 'uXeL', 'uXeR', 'uHl', 'uHb', 'uS'].forEach(function (k) { U[k] = u(pi, k); });
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, TA); gl.uniform1i(U.uA, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TN); gl.uniform1i(U.uN, 1);
      cuit = true;
    }
    function programmesPrets() {
      if (!ext) return true;
      return progs.every(function (o) { return gl.getProgramParameter(o.p, ext.COMPLETION_STATUS_KHR); });
    }
    function sansGL(raison) {
      if (raison && W.console) console.warn('ouverture sans WebGL : ' + raison);
      gl = null; ov.classList.remove('gl'); ov.classList.add('pret');
    }
    /* le bord libre d'un battant, projeté sur l'écran (sert à l'ombre qu'il pose sur le site) */
    function bord(side, phi) {
      var Dc = 1 / tan, WL = asp - .0028;
      var fx = side * asp - side * Math.cos(phi) * WL, fz = Dc + Math.sin(phi) * WL;
      return fx / Math.max(fz, .05) * Dc;
    }
    /* le temps : au moins 0,75 s fermé (et 0,5 s de volet visible), jamais plus de 1,5 s ; puis 0,3 s de loquet et 1,2 s d'ouverture */
    var MIN = .75, MAX = 1.5, VU = .5, LEVE = .3, DUR = 1.2;
    var t0 = performance.now(), pret = false, tOuv = null, fini = false, parti = false;
    var imgA = $('.page.active .heros .h-ph img');
    Promise.all([prets, imgA && imgA.decode ? imgA.decode().catch(function () {}) : null]).then(function () { pret = true; });
    function etat(t) {
      if (FIGE != null) {
        var f = clamp(+FIGE, 0, 1);
        return { latch: f > 0 ? 1.25 : 0, eL: f, eR: f, sweep: .55, t: 2 };
      }
      var vu = glPret == null ? (gl ? 9 : 0) : glPret;
      if (tOuv == null && ((pret && t >= MIN && t >= vu + VU) || t >= MAX)) tOuv = t;
      var k = tOuv == null ? -1 : t - tOuv;
      return { latch: k < 0 ? 0 : 1.25 * doux(k / LEVE), eL: k < 0 ? 0 : doux((k - .16) / DUR), eR: k < 0 ? 0 : doux((k - .23) / DUR), sweep: clamp(.15 + (t - (glPret || 0)) * .3, 0, 1), t: t };
    }
    function dessine(t) {
      if (gl && !cuit) {
        if (programmesPrets()) { try { cuire(); glPret = t; } catch (x) { sansGL(x.message); } }
        else if (t > 1 && FIGE == null) sansGL();           /* trop lent à préparer : on ouvre en CSS */
      }
      var s = etat(t);
      var pL = s.eL * phiFin, pR = s.eR * phiFin, o = (s.eL + s.eR) / 2;
      if (gl && cuit) {
        gl.viewport(0, 0, px, py);
        gl.uniform2f(U.uRes, px, py); gl.uniform1f(U.uAsp, asp); gl.uniform1f(U.uTan, tan); gl.uniform1f(U.uNb, nb); gl.uniform1f(U.uHl, hl); gl.uniform1f(U.uHb, hb); gl.uniform1f(U.uS, ech);
        gl.uniform1f(U.uPhiL, pL); gl.uniform1f(U.uPhiR, pR); gl.uniform1f(U.uLatch, s.latch); gl.uniform1f(U.uO, o);
        gl.uniform1f(U.uT, s.t); gl.uniform1f(U.uSweep, s.sweep);
        gl.uniform1f(U.uXeL, bord(-1, pL)); gl.uniform1f(U.uXeR, bord(1, pR));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        if (!ov.classList.contains('pret')) ov.classList.add('pret');
      } else if (!gl) {
        /* sans WebGL : deux battants en CSS, qui pivotent sur leurs gonds */
        batG.style.transform = 'rotateY(' + (pL * 57.3).toFixed(2) + 'deg)';
        batD.style.transform = 'rotateY(' + (-pR * 57.3).toFixed(2) + 'deg)';
      }
      if (!parti && o > .16) { parti = true; depart(true); }
      return o;
    }
    if (FIGE != null) {
      (function fige() { dessine(0); if (gl && !cuit) W.requestAnimationFrame(fige); else if (gl) dessine(0); })();
      return;
    }
    function boucle(now) {
      if (fini) return;
      var o = dessine((now - t0) / 1000 / LENT);
      if (o >= 1) { termine(); return; }
      W.requestAnimationFrame(boucle);
    }
    W.requestAnimationFrame(boucle);
    /* un toucher ou une touche : on n'attend plus, les volets s'ouvrent tout de suite */
    function presse() { pret = true; VU = 0; MIN = 0; }
    ov.addEventListener('pointerdown', presse);
    W.addEventListener('keydown', function k(ev) { if (ev.key === 'Escape' || ev.key === 'Enter' || ev.key === ' ') { presse(); W.removeEventListener('keydown', k); } });
    function retaille() { var a0 = asp; taille(); if (Math.abs(asp - a0) > .02 && cuit) { sansGL(); } }
    W.addEventListener('resize', retaille);
    function termine() {
      fini = true; W.removeEventListener('resize', retaille);
      H.classList.remove('ouverture-active');
      if (!parti) depart(true);
      if (gl) {
        [TA, TN].forEach(function (t) { if (t) gl.deleteTexture(t); });
        fbs.forEach(function (f) { gl.deleteFramebuffer(f); });
        var lc = gl.getExtension('WEBGL_lose_context'); if (lc) lc.loseContext();
      }
      ov.remove();
    }
  }

  /* ---------- départ ---------- */
  function depart() {
    if (lenis) lenis.start();
    H.classList.add('parti');
    observe(); mesure();
  }
  var h0 = (location.hash || '').slice(1);
  montre(PAGES.some(function (p) { return p.id === h0; }) ? h0 : 'accueil', true);
  W.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (PAGES.some(function (p) { return p.id === h; })) montre(h); });
  var prets = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  if (H.classList.contains('ouverture-active')) {
    if (lenis) lenis.stop();
    ouverture();
  }
  prets.then(function () { ajusteTout(); mesure(); if (!H.classList.contains('ouverture-active')) depart(); });
  W.addEventListener('load', function () { ajusteTout(); mesure(); });
  phrase();
})();
