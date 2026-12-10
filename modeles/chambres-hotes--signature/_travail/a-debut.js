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
