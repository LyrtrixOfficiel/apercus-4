/* Chambres d'hôtes et gîtes, maquette « signature » : Aux couleurs de la maison (Kazura, 06/12/2026).
   Toute la page est écrite ici à partir de window.MAISON (écrit par _outils/generer.py).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 donne la version calme.
   Réglages d'adresse : ?sansbonjour, ?calme=1, ?volets=1.4 (fige l'ouverture à 1,4 s, pour la planche), ?sansbande. */
(function () {
  'use strict';
  var M = window.MAISON || {};
  var D = document, H = D.documentElement, W = window, Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIGE = (Q.match(/[?&]volets=([\d.]+)/) || [])[1];
  var SANSBANDE = /[?&]sansbande/.test(Q);
  var FIXE = /[?&]fixe=1/.test(Q);

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function nettoie(s) { return String(s || '').replace(/^[>&\s]+/, '').replace(/\s+/g, ' ').trim(); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function lisse(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function doux(x) { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JC = ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'];
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h12.2l-5.6-5.6L12 4l8 8-8 8-1.4-1.4 5.6-5.6H4z" fill="currentColor"/></svg>';

  /* ---------- la maison, en mots ---------- */
  var CH = M.cat !== 'gite';
  var LOG = [];
  (function () {
    var vus = {};
    (M.logements || []).forEach(function (n) {
      n = nettoie(n); var k = n.toLowerCase();
      if (n && !vus[k]) { vus[k] = 1; LOG.push(n); }
    });
  })();
  var NCH = LOG.length || M.nbch || 0;
  var GENREC = CH ? 'Chambres d’hôtes' : 'Gîte';
  var NOM = nettoie(M.nom) || (GENREC + ' à ' + M.ville);
  var GENERIQUE = !!M.generique;
  var GRAND = GENERIQUE ? M.ville : NOM;
  var PRENOM = nettoie(M.prenom);
  var HOTE = PRENOM || (CH ? 'vos hôtes' : 'le propriétaire');
  var HOTEC = PRENOM || (CH ? 'Vos hôtes' : 'Le propriétaire');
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
  /* les noms des chambres : les vrais s'ils sont dans la fiche, sinon « Chambre 1, 2, 3 » */
  var CHAMBRES = (function () {
    if (!CH) return [{ nom: 'Le gîte', vrai: true }];
    var n = clamp(NCH || 3, 1, 6), out = [];
    for (var i = 0; i < n; i++) out.push(LOG[i] ? { nom: LOG[i], vrai: true } : { nom: 'Chambre ' + (i + 1), vrai: false });
    return out;
  })();

  /* ---------- les photos : celles de la maison d'abord, l'illustration seulement pour combler ---------- */
  var ILL = '../_commun/photos/';
  function illu(k) { if (!k) return null; var d = (M.pd || {})[k] || [1600, 1067]; return { s: ILL + k + '.webp', m: ILL + k + '-800.webp', l: d[0], h: d[1], illu: true }; }
  var PROPRES = (M.photos || []).map(function (p, i) { return { s: p.s, m: p.m, l: p.l, h: p.h, f: p.f || '', petit: p.petit, n: i + 1 }; });
  var NP = PROPRES.length;
  var PH = M.ph || {};
  var A = (function () {
    var reste = PROPRES.slice();
    var couv = reste.length ? reste.splice(clamp(M.couv || 0, 0, reste.length - 1), 1)[0] : illu(PH.couv);
    function prend(pref) {           /* pref : 'p' portrait, 'l' paysage */
      if (!reste.length) return null;
      for (var i = 0; i < reste.length; i++) {
        var r = reste[i].l / reste[i].h;
        if (!pref || (pref === 'p' && r < 1.05) || (pref === 'l' && r > 1.2)) return reste.splice(i, 1)[0];
      }
      return reste.shift();
    }
    var nch = CH ? Math.min(CHAMBRES.length, 3) : 1;
    var chambresAcc = [];
    for (var i = 0; i < nch; i++) chambresAcc.push(prend('l') || illu((PH.chambres || [])[i]));
    var gite = [];
    if (!CH) { gite.push(chambresAcc[0]); gite.push(prend('p') || illu((PH.maison || [])[0])); gite.push(prend('p') || illu((PH.maison || [])[1])); }
    var mots = prend('p') || illu((PH.maison || [])[CH ? 0 : 2]);
    var montage = reste.slice(0, 12);
    var illuMontage = NP < 4;
    if (illuMontage) montage = (PH.maison || []).slice(CH ? 1 : 3).map(illu).filter(Boolean).slice(0, 4);
    /* la page des chambres : chaque chambre a sa photo, le reportage montre toutes les autres */
    var pChambres = [], prises = {};
    var pool = PROPRES.slice();
    if (pool.length > 1) { var c0 = pool.splice(clamp(M.couv || 0, 0, pool.length - 1), 1)[0]; pool.push(c0); }
    for (var j = 0; j < CHAMBRES.length; j++) {
      var trouve = null;
      for (var k = 0; k < pool.length; k++) if (pool[k].l / pool[k].h > 1.2) { trouve = pool.splice(k, 1)[0]; break; }
      if (!trouve && pool.length > 3) trouve = pool.shift();
      pChambres.push(trouve || illu((PH.chambres || [])[j]) || illu((PH.chambres || [])[0]));
      if (trouve) prises[trouve.n] = 1;
    }
    var reportage = PROPRES.filter(function (p) { return !prises[p.n]; });
    return { couv: couv, chambres: chambresAcc, gite: gite, mots: mots, montage: montage, illuMontage: illuMontage,
      pChambres: pChambres, reportage: reportage, jour: illu((PH.paysage || [])[0]), autour: illu((PH.paysage || [])[1] || (PH.paysage || [])[0]),
      resa: pChambres[0] || couv };
  })();

  var GROUPES = {};
  function photo(p, opt) {
    opt = opt || {};
    if (!p) return '';
    var src = opt.grand ? p.s : p.m;
    var srcset = p.m + ' 800w, ' + p.s + ' 1600w';
    var st = p.f ? ' style="--f:' + e(p.f) + '"' : '';
    var g = '';
    if (opt.groupe) { GROUPES[opt.groupe] = GROUPES[opt.groupe] || []; g = ' data-ouvre="' + opt.groupe + '" data-i="' + GROUPES[opt.groupe].length + '" tabindex="0" role="button" aria-label="Agrandir la photo"'; GROUPES[opt.groupe].push(p); }
    var cls = 'ph' + (opt.cls ? ' ' + opt.cls : '');
    var sty = opt.style ? ' style="' + opt.style + '"' : '';
    return '<figure class="' + cls + '"' + sty + g + '><img src="' + src + '" srcset="' + srcset + '" sizes="' + (opt.sizes || '(min-width: 900px) 60vw, 100vw') + '" alt="' + e(opt.alt || '') + '"' + st + (opt.lazy === false ? '' : ' loading="lazy"') + ' decoding="async"><i class="lum"></i>' +
      (opt.num ? '<span class="num">' + (p.n < 10 ? '0' : '') + p.n + '</span>' : '') +
      (p.illu && opt.eti !== false ? '<span class="eti">Illustration</span>' : (opt.eti ? '<span class="eti">' + e(opt.eti) + '</span>' : '')) + '</figure>';
  }

  /* ---------- le soleil de la maison (lever et coucher, d'après sa latitude et sa longitude) ---------- */
  function soleil(date, lat, lon) {
    if (lat == null || lon == null) return null;
    var debut = Date.UTC(date.getFullYear(), 0, 1), n = Math.floor((Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - debut) / 864e5) + 1;
    var g = 2 * Math.PI / 365 * (n - 1);
    var eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    var de = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    var la = lat * Math.PI / 180;
    var c = Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(de)) - Math.tan(la) * Math.tan(de);
    if (c < -1 || c > 1) return null;
    var ha = Math.acos(c) * 180 / Math.PI;
    var minuit = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    function h(m) {
      var d = new Date(minuit + m * 6e4);
      try {
        var t = d.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour: 'numeric', minute: '2-digit' }).split(':');
        return +t[0] + ' h ' + t[1];
      } catch (x) { return d.getHours() + ' h ' + ('0' + d.getMinutes()).slice(-2); }
    }
    return { lever: h(720 - 4 * (lon + ha) - eq), coucher: h(720 - 4 * (lon - ha) - eq) };
  }

  /* ---------- les morceaux de la page ---------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'chambres', nom: CH ? 'Les chambres' : 'Le gîte' },
    { id: 'autour', nom: 'Autour' },
    { id: 'pratique', nom: 'Infos pratiques' },
    { id: 'reserver', nom: 'Réserver' }
  ];
  function lien(id, txt, cls) { return '<a href="#' + id + '" data-page="' + id + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + txt + '</a>'; }
  function lignes(txt) { return '<span class="l"><span>' + txt + '</span></span>'; }
  function nomFit(txt, maxh, cls, tag, maxhd) { tag = tag || 'h1'; return '<' + tag + ' class="nomg' + (cls ? ' ' + cls : '') + '" data-fit="' + e(txt) + '" data-maxh="' + maxh + '"' + (maxhd ? ' data-maxhd="' + maxhd + '"' : '') + ' aria-label="' + e(txt) + '">' + e(txt) + '</' + tag + '>'; }

  var lieuTxt = M.ville + (DEP ? ', ' + DEP : '');
  var faits = (function () {
    var s = [];
    if (CH) s.push('<b>' + (NCH ? NCH + ' chambre' + (NCH > 1 ? 's' : '') : 'Des chambres') + ' et le petit-déjeuner</b>');
    else s.push('<b>Une maison entière' + (CAPA ? ' pour ' + CAPA + ' personnes' : '') + '</b>');
    s.push(PRENOM ? 'chez ' + e(PRENOM) : (CH ? 'chez l’habitant' : 'rien que pour vous'));
    var lieu = GENERIQUE ? '' : ' à ' + e(M.ville);
    return s.join(', ') + lieu + (DANS ? ', ' + e(DANS) : '') + '.' + (PRIX ? ' À partir de ' + PRIX + ' € la nuit.' : '');
  })();

  function heros() {
    var kick = '<div class="kick rv"><p class="lab">' + (GENERIQUE ? GENREC + ' à' : GENREC) + '</p>' + (GENERIQUE ? '' : '<p class="lab">' + e(lieuTxt) + '</p>') + (M.classement ? '<p class="lab">' + e(M.classement) + '</p>' : '') + '</div>';
    var nom = nomFit(GRAND, H.classList.contains('disp-a') ? .3 : .42, 'rvl', 'h1', H.classList.contains('disp-b') ? .4 : .27);
    var txt = '<p class="faits rv">' + faits + '</p>';
    var bts = '<div class="bts rv">' + lien('reserver', 'Choisir mes dates ' + FL, 'bt plein') + lien('chambres', CH ? 'Voir les chambres' : 'Voir le gîte', 'bt') + '</div>';
    var ph = photo(A.couv, { grand: true, cls: 'couv rvp', sizes: '100vw', lazy: false, alt: NOM });
    if (H.classList.contains('disp-a')) return '<section class="heros">' + ph + '<div class="bande"><div class="gauche">' + kick + nom + '</div><div class="droite">' + txt + bts + '</div></div></section>';
    if (H.classList.contains('disp-b')) return '<section class="heros"><div class="bande">' + kick + nom + '</div>' + ph + '<div class="bande dessous">' + txt + bts + '</div></section>';
    return '<section class="heros"><div class="haut">' + kick + nom + '</div>' + ph + '<div class="bande">' + txt + bts + '</div></section>';
  }

  function blocMots() {
    var grand, suite = '', attente = '';
    if (DESC.length) {
      var tout = DESC.join(' ');
      var coupe = tout.length > 300 ? (function () { var i = tout.slice(0, 300).search(/[.!?](?=[^.!?]*$)/); return i > 80 ? i + 1 : 300; })() : tout.length;
      grand = tout.slice(0, coupe).trim();
      var r = tout.slice(coupe).trim();
      if (r) suite = '<div class="suite rv">' + r.split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ])/).reduce(function (acc, s) { var d = acc[acc.length - 1]; if (d && d.length < 240) acc[acc.length - 1] = d + ' ' + s; else acc.push(s); return acc; }, []).map(function (p) { return '<p>' + e(p) + '</p>'; }).join('') + '</div>';
    } else {
      grand = CH ? 'Des chambres d’hôtes à ' + M.ville + (DANS ? ', ' + DANS : '') + ' : on y dort au calme, on y prend le petit-déjeuner, et l’on part de là découvrir le pays.'
        : 'Un gîte à ' + M.ville + (DANS ? ', ' + DANS : '') + ' : une maison entière pour vous, ses chambres, sa cuisine, et le pays autour.';
      attente = '<p class="attente rv">Ici, vos mots sur la maison : son histoire, ses pièces, ce que vos voyageurs y aiment. Quelques lignes suffisent, on les met en page pour vous.</p>';
    }
    var mots = grand.split(/\s+/).map(function (w) { return '<span class="w">' + e(w) + '</span>'; }).join(' ');
    var bref = [];
    if (CH && NCH) bref.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    if (!CH && CAPA) bref.push(CAPA + ' personnes');
    if (!CH && NCH) bref.push(NCH + ' chambre' + (NCH > 1 ? 's' : ''));
    if (CH) bref.push('Petit-déjeuner compris');
    if (M.classement) bref.push(M.classement);
    EQ.filter(function (q) { return /piscine|jardin|terrasse|cheminée|vue|spa|parking/i.test(q); }).slice(0, 3).forEach(function (q) { bref.push(q.replace(/ ou poêle/i, '')); });
    var enbref = '<p class="enbref rv">' + bref.map(function (b) { return '<span>' + e(b) + '</span>'; }).join('<i>/</i> ') + '</p>';
    return '<section class="s s-mur"><div class="mots-grille"><div class="mots"><p class="lab rv">La maison' + (PRENOM ? ', par ' + e(PRENOM) : '') + '</p><p class="grand voix" data-allume>' + mots + '</p>' + attente + suite + enbref + '</div>' +
      photo(A.mots, { cls: 'rvp', sizes: '(min-width: 900px) 28vw, 100vw', alt: 'La maison' }) + '</div></section>';
  }

  function detailsChambre(c) {
    var d = [];
    if (CH) { d.push('<span>Petit-déjeuner compris</span>'); d.push('<span>Linge de maison</span>'); d.push('<em class="vide">Lits, salle d’eau, vue : à préciser</em>'); }
    else { if (CAPA) d.push('<span>' + CAPA + ' personnes</span>'); if (NCH) d.push('<span>' + NCH + ' chambres</span>'); EQ.slice(0, 3).forEach(function (q) { d.push('<span>' + e(q) + '</span>'); }); if (d.length < 2) d.push('<em class="vide">Couchages : à préciser</em>'); }
    return '<div class="detail">' + d.join('') + '</div>';
  }
  function chambreBloc(c, p, i) {
    var phrase = CH ? (c.vrai ? 'Une des chambres de la maison, avec le petit-déjeuner du matin.' : 'Son nom, ses lits, sa vue : à vous de les raconter ici.') : 'La maison entière, ' + (CAPA ? 'pour ' + CAPA + ' personnes, ' : '') + 'avec sa cuisine et ses chambres.';
    var prec = CH && c.vrai ? '<p class="prec rv">Lits, salle d’eau, vue : à préciser.</p>' : (CH ? '' : detailsChambre(c));
    var dem = '<a class="demande rv" href="#reserver" data-page="reserver" data-chambre="' + e(CH ? c.nom : '') + '">' + (CH ? 'Demander ' + e(c.nom) : 'Demander mes dates') + ' ' + FL + '</a>';
    return '<article class="chambre ' + ['ch-a', 'ch-b', 'ch-c'][i % 3] + '"><div class="cadre-ph rvp">' + photo(p, { sizes: '(min-width: 900px) 58vw, 100vw', alt: c.nom }) + '</div>' +
      '<div class="info"><h3 class="t nomch rvl">' + lignes(e(c.nom)) + '</h3><p class="rv">' + phrase + '</p>' + prec + dem + '</div></article>';
  }

  function blocChambresAccueil() {
    var tete = '<div class="ch-tete"><p class="lab rv">' + (CH ? (NCH ? NCH + ' chambre' + (NCH > 1 ? 's' : '') + ' à ' : 'Les chambres, à ') + e(M.ville) : 'Le gîte, à ' + e(M.ville)) + '</p><h2 class="t rvl">' + lignes(CH ? 'Où l’on <em>dort</em>' : 'Toute la <em>maison</em>') + '</h2></div>';
    var corps;
    if (CH) corps = CHAMBRES.slice(0, 3).map(function (c, i) { return chambreBloc(c, A.chambres[i], i); }).join('');
    else corps = '<div class="gite-trio rvp">' + A.gite.map(function (p, i) { return photo(p, { sizes: i ? '50vw' : '100vw' }); }).join('') + '</div><div class="chambre" style="padding-top:28px">' + '<div class="info" style="grid-column:1/-1"><h3 class="t nomch rvl" style="color:var(--v)">' + lignes('Le gîte') + '</h3><p class="rv">La maison entière, ' + (CAPA ? 'pour ' + CAPA + ' personnes, ' : '') + 'avec sa cuisine, ses chambres et le calme autour.</p>' + detailsChambre({}) + '<div class="bts rv">' + lien('reserver', 'Demander mes dates ' + FL, 'bt volet') + '</div></div></div>';
    var plus = CH && CHAMBRES.length > 3 ? '<p class="rv">' + lien('chambres', 'Les ' + CHAMBRES.length + ' chambres ' + FL, 'bt') + '</p>' : '';
    return '<section class="s s-pierre">' + tete + corps + plus + '</section>';
  }

  function blocMontage() {
    if (!A.montage.length) return '';
    var titre, sous;
    if (A.illuMontage) { titre = 'Une maison où l’on <em>dort bien</em>'; sous = 'Photos d’illustration, à remplacer par les vôtres : la page se met en forme toute seule, avec 3 photos comme avec 30.'; }
    else { titre = 'La maison en <span class="n">' + NP + '</span>&nbsp;photos'; sous = 'Touchez une photo pour l’agrandir.' + (M.photos_credit ? ' ' + e(M.photos_credit) + '.' : ''); }
    var plus = !A.illuMontage && A.reportage.length > A.montage.length + 2 ? '<p class="plus rv">' + lien('chambres', 'Voir les ' + NP + ' photos ' + FL, 'bt clair') + '</p>' : '';
    return '<section class="s s-encre"><div class="mont-tete"><h2 class="t rvl">' + lignes(titre) + '</h2><p class="rv">' + sous + '</p></div>' +
      '<div class="planche" data-planche="montage">' + A.montage.map(function (p) { return photo(p, { groupe: 'montage', num: !p.illu, eti: A.illuMontage ? false : undefined, cls: 'rvp', sizes: '(min-width: 900px) 33vw, 50vw' }); }).join('') + '</div>' + plus + '</section>';
  }

  function blocJour() {
    var s = soleil(new Date(Date.now() + 864e5), M.lat, M.lon);
    var phrase = s ? 'Demain à ' + e(M.ville) + ', le soleil se lève à <b>' + s.lever + '</b> et se couche à <b>' + s.coucher + '</b>.' : 'Le matin, on ouvre les volets sur ' + e(M.ville) + '.';
    return '<section class="jour">' + photo(A.jour, { cls: 'rvp', sizes: '100vw', alt: 'Le pays autour de ' + M.ville }) +
      '<div class="mot-jour s-v"><p class="lab rv">Le jour sur ' + e(M.ville) + '</p><p class="voix rv">' + phrase + '</p><p class="rv">Ouvrir les volets, regarder le temps qu’il fait, et décider de la journée.</p></div></section>';
  }

  function blocInvite() {
    return '<section class="s s-or"><div class="invite"><p class="lab rv">' + (CH ? 'Vos nuits' : 'Votre séjour') + ', en direct</p><h2 class="t rvl">' + lignes('Écrire') + lignes('<em>' + e(A_HOTE) + '</em>') + '</h2><p class="rv">Choisissez vos dates : la demande s’écrit toute seule et part de votre téléphone, par SMS ou par mail. ' + e(HOTEC) + ' vous répond pour confirmer. Rien n’est payé ici.</p><div class="bts rv">' + lien('reserver', 'Choisir mes dates ' + FL, 'bt volet') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '</div></div></section>';
  }

  function titrePage(lab, titre, texte) {
    return '<section class="titre-page s-v"><p class="lab rv">' + lab + '</p><h1 class="t rvl">' + titre + '</h1>' + (texte ? '<p class="rv">' + texte + '</p>' : '') + '</section>';
  }

  function pageAccueil() { return heros() + blocMots() + blocChambresAccueil() + blocMontage() + blocJour() + blocInvite(); }

  function pageChambres() {
    var t = titrePage(CH ? (NCH ? NCH + ' chambre' + (NCH > 1 ? 's' : '') : 'Les chambres') + ', à ' + e(M.ville) : (CAPA ? 'Pour ' + CAPA + ' personnes' : 'Une maison entière') + ', à ' + e(M.ville),
      lignes(CH ? 'Les <em>chambres</em>' : 'Le <em>gîte</em>'),
      CH ? 'Chaque chambre a son nom, ses lits et sa lumière. Le petit-déjeuner et le linge de maison sont compris, comme dans toute chambre d’hôtes.' : 'Toute la maison pour vous : on arrive, on pose les sacs, et le séjour commence.');
    var ch = '<section class="s s-mur">' + CHAMBRES.map(function (c, i) { return chambreBloc(c, A.pChambres[i], i); }).join('') + '</section>';
    var conf = '<section class="s s-v2"><p class="lab rv">Le confort</p><div style="height:18px"></div>' +
      (EQ.length ? '<p class="conforts rv">' + EQ.map(function (q) { return '<span>' + e(q) + '</span>'; }).join('<i>/</i> ') + '</p>' : '<p class="conforts rv" style="color:transparent;-webkit-text-stroke:1.5px var(--sur-v)">Ici, le confort de la maison</p><p class="rv" style="margin-top:16px">Wifi, jardin, terrasse, cheminée : la liste se remplit avec vos mots.</p>') + '</section>';
    var rep = '';
    if (A.reportage.length >= 4) {
      rep = '<section class="s s-encre"><div class="mont-tete"><h2 class="t rvl">' + lignes('Toute la <em>maison</em>') + '</h2><p class="rv">' + A.reportage.length + ' photos de la maison. Touchez une photo pour l’agrandir.' + (M.photos_credit ? ' ' + e(M.photos_credit) + '.' : '') + '</p></div><div class="planche" data-planche="reportage">' +
        A.reportage.map(function (p) { return photo(p, { groupe: 'reportage', num: true, cls: 'rvp', sizes: '(min-width: 900px) 33vw, 50vw' }); }).join('') + '</div></section>';
    }
    return t + ch + conf + rep + blocInvite();
  }

  function pageAutour() {
    var t = titrePage('Le pays autour de la maison', lignes('Autour de') + lignes('<em>' + e(M.ville) + '</em>'), (DANS ? e(cap(M.ville)) + ', ' + e(DANS) + '. ' : '') + 'Ce qu’il y a à voir, du plus proche au plus loin, et comment y aller.');
    var vue = '<section class="jour">' + photo(A.autour, { cls: 'rvp', sizes: '100vw', alt: 'Le pays' }) + '</section>';
    var max = AUTOUR.length ? Math.max.apply(null, AUTOUR.map(function (a) { return a[2]; }).concat(VILLES.map(function (v) { return v[1]; }))) : 1;
    function comment(km) { return km <= 2 ? 'à pied' : km <= 12 ? 'à vélo' : 'en voiture'; }
    var liste = AUTOUR.concat(VILLES.map(function (v) { return [v[0], 'ville', v[1]]; })).slice(0, 9).map(function (a) {
      return '<li class="rv"><span class="km">' + a[2] + '<small>km</small></span><span class="quoi"><b>' + e(a[0]) + '</b><span>' + e(cap(a[1])) + ', ' + comment(a[2]) + '</span></span><span class="barrek"><i style="width:' + Math.max(4, Math.round(a[2] / max * 100)) + '%"></i></span></li>';
    }).join('');
    var lieux = '<section class="s s-mur"><p class="lab rv">Du plus proche au plus loin</p><div style="height:20px"></div>' + (liste ? '<ol class="lieux">' + liste + '</ol>' : '<p class="attente rv">Ici, les lieux à voir autour de la maison, avec leurs distances.</p>') + '</section>';
    var adr = '<section class="s s-pierre"><p class="lab rv">Les adresses ' + (PRENOM ? 'd’' + e(PRENOM) : 'de la maison') + '</p><h2 class="t rvl" style="font-size:clamp(44px,7vw,110px);margin:14px 0 30px">' + lignes('Celles qu’on <em>ne trouve pas</em>') + lignes('dans les guides') + '</h2><div class="adresses rv"><div><b>Le marché</b><span>Le jour, l’endroit, ce qu’on y achète : à remplir.</span></div><div><b>Une table pour le soir</b><span>Votre restaurant préféré, à quelques minutes.</span></div><div><b>La balade du matin</b><span>Le chemin que vous conseillez à vos voyageurs.</span></div></div></section>';
    return t + vue + lieux + adr + blocInvite();
  }

  function pagePratique() {
    var t = titrePage('Avant de venir', lignes('Infos <em>pratiques</em>'), 'Les prix, les horaires, ce qui est compris, et le chemin jusqu’à la maison.');
    function ligne(lab, val, vide, txt) { return '<div class="ligne rv"><h3 class="lab">' + lab + '</h3><div><div class="val' + (vide ? ' vide' : '') + '">' + val + '</div>' + (txt ? '<p style="margin-top:10px">' + txt + '</p>' : '') + '</div></div>'; }
    var p = '<section class="s s-mur"><div class="prat">' +
      ligne('Tarifs', PRIX ? 'Dès ' + PRIX + ' €' : 'Vos tarifs ici', !PRIX, PRIX ? 'La nuit, ' + (CH ? 'petit-déjeuner compris' : 'pour la maison') + '. Le prix exact dépend des dates : ' + e(HOTE) + ' vous le confirme.' : 'Le prix de la nuit, selon la saison et le nombre de voyageurs.') +
      ligne('Arrivée', 'À partir de … h', true, 'L’heure à laquelle vous accueillez vos voyageurs.') +
      ligne('Départ', 'Avant … h', true, 'L’heure à laquelle on rend les clés.') +
      ligne('Compris', CH ? 'Petit-déjeuner et linge' : 'À préciser', !CH, CH ? 'Dans une chambre d’hôtes, le petit-déjeuner et le linge de maison sont compris dans le prix de la nuit.' : 'Draps, linge de toilette, ménage de fin de séjour : ce qui est compris, et ce qui se demande.') +
      (M.classement ? ligne('Classement', e(M.classement), false, '') : '') + '</div></section>';
    var faq = [
      CH ? ['Le petit-déjeuner est-il compris ?', 'Oui. Dans une chambre d’hôtes, le petit-déjeuner et le linge de maison sont compris dans le prix de la nuit.'] : ['Que faut-il apporter ?', 'Demandez-le ' + e(A_HOTE) + ' dans votre message : draps, linge, bois pour la cheminée, chacun fait à sa façon.'],
      ['Comment réserver ?', 'Choisissez vos dates sur la page Réserver : la demande s’écrit toute seule et part de votre téléphone, par SMS ou par mail. ' + e(HOTEC) + ' vous répond pour confirmer. Rien n’est payé sur ce site.'],
      ['Les animaux sont-ils acceptés ?', EQ.some(function (q) { return /animaux/i.test(q); }) ? 'Oui, sur demande : dites-le dans votre message.' : 'Posez la question dans votre demande, ' + e(HOTE) + ' vous répondra.'],
      ['Peut-on se garer ?', EQ.some(function (q) { return /parking/i.test(q); }) ? 'Oui, la maison a un parking.' : 'Demandez-le dans votre message : la réponse est souvent « devant la maison ».'],
      ['À quelle heure arrive-t-on ?', 'Dites votre heure d’arrivée dans la demande ; ' + e(HOTE) + ' vous dira comment se passe l’accueil.']
    ].map(function (q) { return '<details class="rv"><summary>' + q[0] + '<i>+</i></summary><p>' + q[1] + '</p></details>'; }).join('');
    var f = '<section class="s s-pierre"><p class="lab rv">Les questions des voyageurs</p><div style="height:14px"></div><div class="faq">' + faq + '</div></section>';
    var gps = M.lat != null ? M.lat + ',' + M.lon : '';
    var v = '<section class="s s-v2"><p class="lab rv">Venir</p><h2 class="t rvl" style="font-size:clamp(46px,8vw,130px);margin:14px 0 22px">' + lignes(e(M.adr || M.ville)) + (M.adr ? lignes('<em>' + e((M.cp ? M.cp + ' ' : '') + M.ville) + '</em>') : '') + '</h2>' +
      '<p class="rv">' + (VILLES.length ? VILLES.map(function (x) { return e(x[0]) + ' à ' + x[1] + ' km'; }).join(', ') + '. ' : '') + (gps ? 'Coordonnées : ' + gps + '.' : '') + '</p>' +
      (gps ? '<div class="bts rv" style="margin-top:18px"><a class="bt clair" href="https://www.google.com/maps/dir/?api=1&destination=' + gps + '" target="_blank" rel="noopener">Itinéraire ' + FL + '</a><a class="bt" href="https://waze.com/ul?ll=' + gps + '&navigate=yes" target="_blank" rel="noopener">Waze</a></div>' : '') + '</section>';
    return t + p + f + v;
  }

  function pageReserver() {
    var puces = CH && CHAMBRES.length > 1 ? '<div><h3 class="lab">La chambre</h3><div class="puces" data-ch><button type="button" aria-pressed="true" data-v="">Peu importe</button>' + CHAMBRES.map(function (c) { return '<button type="button" aria-pressed="false" data-v="' + e(c.nom) + '">' + e(c.nom) + '</button>'; }).join('') + '</div></div>' : '';
    var bts = (MOBILE ? '<a class="bt clair" data-envoi="sms" href="#">Envoyer par SMS ' + FL + '</a>' : '') + (MAIL ? '<a class="bt' + (MOBILE ? '' : ' clair') + '" data-envoi="mail" href="#">Par mail</a>' : '') + (TEL ? '<a class="bt" href="tel:' + TEL + '">Appeler</a>' : '');
    return '<div class="resa-page"><div class="cote">' + photo(A.resa, { sizes: '40vw', alt: 'Une chambre' }) + '</div><section class="compo s-mur">' +
      '<div><p class="lab rv">Réserver en direct</p><h1 class="t rvl" style="margin-top:12px">' + lignes('Vos <em>nuits</em>') + '</h1><p class="rv" style="max-width:32em;margin:16px 0 0">Touchez le jour d’arrivée, puis celui du départ. La demande s’écrit à mesure et part de votre téléphone. ' + e(HOTEC) + ' vous répond pour confirmer ; rien n’est payé ici.</p></div>' +
      '<div><div class="cal-nav"><button type="button" data-cal="-1" aria-label="Mois précédent">←</button><button type="button" data-cal="1" aria-label="Mois suivant">→</button></div><div class="cal" data-cal-zone></div></div>' +
      '<div><div class="pas"><span>Adultes</span><span class="ctl"><button type="button" data-pas="ad,-1" aria-label="Un adulte de moins">−</button><output data-o="ad">2</output><button type="button" data-pas="ad,1" aria-label="Un adulte de plus">+</button></span></div>' +
      '<div class="pas"><span>Enfants</span><span class="ctl"><button type="button" data-pas="en,-1" aria-label="Un enfant de moins">−</button><output data-o="en">0</output><button type="button" data-pas="en,1" aria-label="Un enfant de plus">+</button></span></div></div>' +
      puces + '<div class="champ"><label for="f-prenom">Votre prénom</label><input id="f-prenom" autocomplete="given-name" placeholder="Camille"></div>' +
      '<div class="champ"><label for="f-mot">Un mot</label><textarea id="f-mot" placeholder="Nous arriverons vers 18 h, avec un chien très sage."></textarea></div>' +
      '<div class="lettre"><p class="lab">Votre demande</p><p class="voix" data-phrase></p><div class="bts">' + bts + '</div><small>Le message s’ouvre dans votre application, prêt à partir : vous le relisez, vous l’envoyez. Rien ne part tout seul.</small></div>' +
      '</section></div>';
  }

  function tete() {
    return (SANSBANDE ? '' : '<div class="apercu"><p>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>') +
      '<header class="tete"><a class="marque" href="#accueil" data-page="accueil"><b>' + e(NOM) + '</b><small>' + e(GENERIQUE ? (DEP || M.region || '') : M.ville + (DEP ? ', ' + DEP : '')) + '</small></a>' +
      '<nav aria-label="Pages">' + PAGES.map(function (p) { return p.id === 'reserver' ? '' : lien(p.id, p.nom); }).join('') + lien('reserver', 'Réserver', 'resa') + '</nav>' +
      '<button class="btmenu" type="button" aria-expanded="false" aria-controls="menu">Menu <i></i></button></header>' +
      '<div class="menu" id="menu" role="dialog" aria-label="Menu"><div class="haut"><span class="lab">' + e(NOM) + '</span><button class="fermer" type="button">Fermer</button></div><ol>' +
      PAGES.map(function (p, i) { return '<li>' + lien(p.id, p.nom + '<small>' + (i + 1) + '</small>') + '</li>'; }).join('') + '</ol><div class="bas">' + (TEL ? '<a class="bt clair" href="tel:' + TEL + '">Appeler, ' + TELTXT + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';
  }

  function pied() {
    var credits = (M.credits || []).join(', ');
    return '<footer class="pied s-encre">' + nomFit(NOM, .34, 'rvl', 'p') +
      '<div class="cols"><div><h3 class="lab">Les pages</h3><ul>' + PAGES.map(function (p) { return '<li>' + lien(p.id, p.nom) + '</li>'; }).join('') + '</ul></div>' +
      '<div><h3 class="lab">' + e(HOTEC) + '</h3><ul>' + (TEL ? '<li><a href="tel:' + TEL + '">' + TELTXT + '</a></li>' : '') + (MAIL ? '<li><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></li>' : '') + '<li>' + e((M.adr ? M.adr + ', ' : '') + (M.cp ? M.cp + ' ' : '') + M.ville) + '</li></ul></div>' +
      '<div><h3 class="lab">Votre site peut avoir autant de pages que vous voulez</h3><div class="pages-plus"><span>Une page par chambre</span><span>La table d’hôtes</span><span>Le livre d’or</span><span>Les bons cadeaux</span><span>Les séjours à thème</span><span>En anglais, en allemand</span><span>La maison au fil des saisons</span></div></div></div>' +
      '<p class="credits">' + (credits ? 'Photos d’illustration (Pexels) : ' + e(credits) + ', à remplacer par les vôtres. ' : '') + (M.photos_credit ? e(cap(M.photos_credit)) + '. ' : '') + 'Typographies libres : Archivo, Fraunces, Gloock.</p>' +
      '<div class="fin"><p>Cette maquette vous plaît ? Répondez simplement au message.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></footer>';
  }

  /* ---------- on écrit la page ---------- */
  var corps = tete() + '<main>' +
    '<div class="page" data-p="accueil">' + pageAccueil() + '</div>' +
    '<div class="page" data-p="chambres">' + pageChambres() + '</div>' +
    '<div class="page" data-p="autour">' + pageAutour() + '</div>' +
    '<div class="page" data-p="pratique">' + pagePratique() + '</div>' +
    '<div class="page" data-p="reserver">' + pageReserver() + '</div>' +
    '</main>' + pied() +
    '<div class="barre" aria-label="Vos dates"><button class="dates" type="button"><small>Vos dates</small><span data-barre>Choisir l’arrivée et le départ</span></button><a class="bt plein" href="#reserver" data-page="reserver">Demander</a></div>' +
    '<div class="passage" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><b></b></div>' +
    '<div class="vis" role="dialog" aria-label="Photo"><img alt=""><button class="fx" type="button" aria-label="Fermer">✕</button><button class="pr" type="button" aria-label="Photo précédente">←</button><button class="sv" type="button" aria-label="Photo suivante">→</button><p class="cpt"></p></div>';
  var hote = D.createElement('div'); hote.innerHTML = corps;
  while (hote.firstChild) D.body.appendChild(hote.firstChild);
  D.title = M.titre || NOM;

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
    var lh = parseFloat(getComputedStyle(el).lineHeight) / parseFloat(getComputedStyle(el).fontSize) || .9;
    var m = morceaux(txt), n = m.length;
    var mes = D.createElement('span'); mes.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px;left:0;top:0';
    el.appendChild(mes);
    var cache = {};
    function larg100(a, b) { var k = a + ',' + b; if (cache[k] != null) return cache[k]; var s = ''; for (var i = a; i < b; i++) s += (i > a ? m[i].sep : '') + m[i].t; mes.textContent = s; return (cache[k] = mes.getBoundingClientRect().width); }
    var meilleur = null;
    function essaie(coupes) {
      var lignesT = [], w = 0, a = 0;
      coupes.concat([n]).forEach(function (b) { w = Math.max(w, larg100(a, b)); var s = ''; for (var i = a; i < b; i++) s += (i > a ? m[i].sep : '') + m[i].t; lignesT.push(s); a = b; });
      var L = lignesT.length;
      var taille = Math.min(larg * .995 / w * 100, maxh / (L * lh), 420);
      var score = taille * (1 - .1 * (L - 1));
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

  /* ---------- la planche justifiée : chaque rangée remplit la largeur, jamais de trou ---------- */
  function planche(el) {
    var items = $$('.ph', el); if (!items.length) return;
    var larg = el.clientWidth; if (!larg) return;
    var gap = 8, cible = larg < 600 ? 170 : larg < 1100 ? 230 : 300;
    var r = items.map(function (f) { var im = f.querySelector('img'); var g = GROUPES[f.getAttribute('data-ouvre')]; var p = g ? g[+f.getAttribute('data-i')] : null; var a = p ? p.l / p.h : 1.5; return clamp(a, .62, 2.1); });
    var rangs = [], cur = [], somme = 0, compte = 0;
    for (var i = 0; i < items.length; i++) {
      compte++;
      var seul = r[i] > 1.3 && compte % 7 === 0 && larg >= 600;      /* de temps en temps, une photo en paysage en plein cadre */
      if (seul && cur.length) { rangs.push(cur); cur = []; somme = 0; }
      cur.push(i); somme += r[i];
      if (seul || somme * cible + (cur.length - 1) * gap >= larg) { rangs.push(cur); cur = []; somme = 0; }
    }
    if (cur.length) {
      /* la dernière rangée serait trop haute : on lui passe des photos de la rangée d'avant (3 + 1 devient 2 + 2),
         et seulement si ça ne suffit pas, on la fond dans la précédente */
      var haut = function (rg) { var t = rg.reduce(function (a, i) { return a + r[i]; }, 0); return (larg - (rg.length - 1) * gap) / t; };
      var prev = rangs[rangs.length - 1];
      while (prev && prev.length > 2 && haut(cur) > cible * 1.7 && haut(prev.slice(0, -1)) < cible * 2.2) cur.unshift(prev.pop());
      if (haut(cur) > cible * 2.4 && prev && !(cur.length === 1 && r[cur[0]] > 1.3)) rangs[rangs.length - 1] = prev.concat(cur); else rangs.push(cur);
    }
    var html = D.createDocumentFragment();
    rangs.forEach(function (rg) {
      var s = rg.reduce(function (a, i) { return a + r[i]; }, 0);
      var h = Math.min((larg - (rg.length - 1) * gap) / s, rg.length === 1 ? Math.min(W.innerHeight * .78, larg / r[rg[0]]) : 9999);
      var d = D.createElement('div'); d.className = 'rang';
      rg.forEach(function (i) { items[i].style.width = (h * r[i]) + 'px'; items[i].style.height = h + 'px'; d.appendChild(items[i]); });
      if (rg.length === 1) d.style.justifyContent = 'center';
      html.appendChild(d);
    });
    el.innerHTML = ''; el.appendChild(html);
  }
  function planches() { $$('[data-planche]').forEach(function (el) { if (el.offsetParent !== null) planche(el); }); }

  /* ---------- les pages ---------- */
  var pageActive = null;
  function montre(id, sansPassage) {
    if (!$('.page[data-p="' + id + '"]')) id = 'accueil';
    if (id === pageActive) { aller(0); return; }
    function bascule() {
      $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-p') === id); });
      $$('.tete nav a, .menu li a').forEach(function (a) { if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      pageActive = id;
      if (id !== 'accueil') H.classList.toggle('nom-vu', false);
      H.setAttribute('data-page', id);
      aller(0, true);
      ajusteTout(); planches(); observe(); mesure();
      if (id === 'reserver') calendrier();
      try { history.replaceState(null, '', id === 'accueil' ? location.pathname + location.search : '#' + id); } catch (x) {}
    }
    if (sansPassage || CALME) { bascule(); return; }
    var pa = $('.passage'); var nomP = PAGES.filter(function (p) { return p.id === id; })[0];
    $('b', pa).textContent = nomP ? nomP.nom : '';
    pa.classList.remove('ouvre'); pa.classList.add('ferme');
    setTimeout(function () { bascule(); pa.classList.remove('ferme'); pa.classList.add('ouvre'); setTimeout(function () { pa.classList.remove('ouvre'); }, 520); }, 470);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page], button[data-page]');
    if (a) {
      ev.preventDefault();
      var ch = a.getAttribute('data-chambre'); if (ch != null && ch !== '') { etat.ch = ch; }
      fermeMenu();
      montre(a.getAttribute('data-page'));
    }
  });

  /* le menu du téléphone */
  var menu = $('.menu'), btm = $('.btmenu');
  function fermeMenu() { menu.classList.remove('ouvert'); btm.setAttribute('aria-expanded', 'false'); }
  btm.addEventListener('click', function () { menu.classList.add('ouvert'); btm.setAttribute('aria-expanded', 'true'); setTimeout(function () { var a = $('a', menu); if (a) a.focus(); }, 300); });
  $('.fermer', menu).addEventListener('click', fermeMenu);
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { fermeMenu(); fermeVis(); } });

  /* ---------- le défilement doux ---------- */
  var lenis = null;
  if (!CALME && W.Lenis) { lenis = new W.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.4 }); }
  function aller(y, net) { if (lenis) lenis.scrollTo(y, { immediate: !!net, force: true }); else W.scrollTo(0, y); }
  var sy = 0;
  if (lenis) lenis.on('scroll', function (l) { sy = l.scroll; besoin = true; });
  W.addEventListener('scroll', function () { if (!lenis) { sy = W.scrollY; besoin = true; } }, { passive: true });

  /* mesures mises en cache (jamais de lecture de mise en page dans le défilement) */
  var mes = { allume: [], para: [], barre: 600 };
  function mesure() {
    var y = W.scrollY;
    mes.allume = $$('.page.active [data-allume]').map(function (el) { var r = el.getBoundingClientRect(); return { el: el, w: $$('.w', el), haut: r.top + y, h: r.height, n: -1 }; });
    mes.para = $$('.page.active .jour .ph img').map(function (im) { var r = im.parentNode.getBoundingClientRect(); return { im: im, haut: r.top + y, h: r.height }; });
    var hr = $('.page.active .heros') || $('.page.active .titre-page');
    mes.barre = hr ? hr.getBoundingClientRect().bottom + y - W.innerHeight * .4 : 400;
    besoin = true;
  }
  var besoin = true, barre = $('.barre'), vh = W.innerHeight;
  function image(t) {
    if (lenis) lenis.raf(t);
    if (besoin) {
      besoin = false;
      mes.allume.forEach(function (a) {
        var p = clamp((sy + vh * .78 - a.haut) / (a.h + vh * .25), 0, 1);
        var k = Math.round(p * a.w.length);
        if (k !== a.n) { a.w.forEach(function (w, i) { w.classList.toggle('on', i < k); }); a.n = k; }
      });
      if (!CALME && !FIXE) mes.para.forEach(function (o) {
        var p = (sy + vh - o.haut) / (vh + o.h);
        if (p > -.1 && p < 1.1) o.im.style.transform = 'translate3d(0,' + (-(p) * 15).toFixed(2) + '%,0)';
      });
      barre.classList.toggle('vue', pageActive !== 'reserver' && sy > mes.barre && !H.classList.contains('bonjour-actif'));
    }
    W.requestAnimationFrame(image);
  }
  W.requestAnimationFrame(image);
  var tRes;
  W.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { vh = W.innerHeight; ajusteTout(); planches(); mesure(); }, 160); });

  /* ---------- apparitions ---------- */
  var io = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  /* les aplats de couleur entrent par lames, dès leur premier pixel à l'écran */
  $$('main .s-v, main .s-v2, main .s-or, main .s-encre, main .ch-b, .pied').forEach(function (el) { if (!el.classList.contains('titre-page')) el.classList.add('lames'); });
  var ioL = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { var t = x.target; t.classList.add('vu'); ioL.unobserve(t); setTimeout(function () { t.classList.add('fini'); }, 1400); } });
  }, { threshold: 0 }) : null;
  /* l'en-tête n'écrit le nom de la maison que lorsque le nom en grand a quitté l'écran */
  var ioN = 'IntersectionObserver' in W ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { H.classList.toggle('nom-vu', x.isIntersecting && pageActive === 'accueil'); });
  }, { rootMargin: '-' + (parseFloat(getComputedStyle(H).getPropertyValue('--entete')) || 64) + 'px 0px 0px 0px', threshold: 0 }) : null;
  var nomHeros = $('.page[data-p="accueil"] .heros .nomg'); if (ioN && nomHeros) ioN.observe(nomHeros);
  function observe() {
    $$('.page.active .rv, .page.active .rvl, .page.active .rvp, .page.active .lieux li, .pied .rvl, .pied .rv').forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (!io || CALME) el.classList.add('vu'); else io.observe(el);
    });
    $$('.page.active .lames, .pied.lames').forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (!ioL || CALME) { el.classList.add('vu', 'fini'); } else ioL.observe(el);
    });
  }

  /* ---------- la visionneuse ---------- */
  var vis = $('.vis'), visG = null, visI = 0;
  function montreVis() { var p = GROUPES[visG][visI]; $('img', vis).src = p.s; $('.cpt', vis).textContent = (visI + 1) + ' / ' + GROUPES[visG].length + (p.illu ? ', photo d’illustration' : ''); }
  function ouvreVis(g, i) { visG = g; visI = i; montreVis(); vis.classList.add('ouverte'); if (lenis) lenis.stop(); $('.fx', vis).focus(); }
  function fermeVis() { if (!vis.classList.contains('ouverte')) return; vis.classList.remove('ouverte'); if (lenis) lenis.start(); }
  function pas(d) { var n = GROUPES[visG].length; visI = (visI + d + n) % n; montreVis(); }
  D.addEventListener('click', function (ev) { var f = ev.target.closest('[data-ouvre]'); if (f) ouvreVis(f.getAttribute('data-ouvre'), +f.getAttribute('data-i')); });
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

  /* ---------- réserver : la demande se compose ---------- */
  var auj = new Date(); auj.setHours(0, 0, 0, 0);
  var etat = { arr: null, dep: null, ad: 2, en: 0, ch: '', m0: 0 };
  function jourTxt(d, court) { return (court ? JOURS[d.getDay()].slice(0, 3) + '.' : JOURS[d.getDay()]) + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + (court ? MOIS[d.getMonth()].slice(0, 4).replace(/\.?$/, '') + '.' : MOIS[d.getMonth()]); }
  function nuits() { return etat.arr && etat.dep ? Math.round((etat.dep - etat.arr) / 864e5) : 0; }
  function calendrier() {
    var z = $('[data-cal-zone]'); if (!z) return;
    var nb = W.innerWidth >= 700 ? 2 : 1, h = '';
    for (var k = 0; k < nb; k++) {
      var d0 = new Date(auj.getFullYear(), auj.getMonth() + etat.m0 + k, 1);
      h += '<div class="mois"><b>' + MOIS[d0.getMonth()] + ' ' + d0.getFullYear() + '</b><div class="jours">' + JC.map(function (j) { return '<span>' + j + '</span>'; }).join('');
      var dec = (d0.getDay() + 6) % 7; for (var i = 0; i < dec; i++) h += '<span></span>';
      var fin = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
      for (var j = 1; j <= fin; j++) {
        var d = new Date(d0.getFullYear(), d0.getMonth(), j), t = d.getTime();
        var cls = (etat.arr && t === etat.arr.getTime()) || (etat.dep && t === etat.dep.getTime()) ? 'bout' : (etat.arr && etat.dep && t > etat.arr && t < etat.dep ? 'entre' : '');
        h += '<button type="button" data-j="' + t + '" class="' + cls + '"' + (d < auj ? ' disabled' : '') + ' aria-label="' + jourTxt(d) + '">' + j + '</button>';
      }
      h += '</div></div>';
    }
    z.innerHTML = h;
    phrase();
  }
  function phrase() {
    var n = nuits(), s;
    var bonjour = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ', ';
    var quand = n ? n + ' nuit' + (n > 1 ? 's' : '') + ', du ' + jourTxt(etat.arr) + ' au ' + jourTxt(etat.dep) : (etat.arr ? 'à partir du ' + jourTxt(etat.arr) : '');
    var qui = etat.ad + ' adulte' + (etat.ad > 1 ? 's' : '') + (etat.en ? ' et ' + etat.en + ' enfant' + (etat.en > 1 ? 's' : '') : '');
    s = bonjour + (quand ? 'je voudrais réserver ' + quand : 'je voudrais réserver quelques nuits') + ', pour ' + qui + (etat.ch ? ', dans ' + etat.ch : '') + '.';
    var mot = ($('#f-mot') || {}).value; if (mot) s += ' ' + mot.trim();
    var pr = ($('#f-prenom') || {}).value; s += pr ? ' ' + pr.trim() : '';
    var zp = $('[data-phrase]'); if (zp) zp.textContent = s;
    var sms = $('[data-envoi="sms"]'), ml = $('[data-envoi="mail"]');
    if (sms) sms.href = 'sms:' + MOBILE + '?&body=' + encodeURIComponent(s);
    if (ml) ml.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Demande de réservation' + (n ? ', ' + n + ' nuit' + (n > 1 ? 's' : '') : '')) + '&body=' + encodeURIComponent(s);
    $('[data-barre]').textContent = n ? 'Du ' + jourTxt(etat.arr, true) + ' au ' + jourTxt(etat.dep, true) + ', ' + n + ' nuit' + (n > 1 ? 's' : '') : 'Choisir l’arrivée et le départ';
    $$('[data-ch] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === etat.ch)); });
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
    if (ev.target.closest('.barre .dates')) montre('reserver');
  });
  D.addEventListener('input', function (ev) { if (ev.target.id === 'f-mot' || ev.target.id === 'f-prenom') phrase(); });

  /* ---------- l'ouverture : on est dans la chambre au petit matin, les persiennes s'ouvrent, on passe la fenêtre ---------- */
  var VOLC = { vert: [.2, .4, .31], bleu: [.17, .34, .55], rouge: [.6, .19, .14], ocre: [.8, .55, .2], olive: [.37, .43, .2], nuit: [.14, .2, .32] }[M.volets] || [.2, .4, .31];
  var VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  var FS = [
    'precision highp float;',
    'uniform vec2 uRes;uniform float uOpenL,uOpenR,uCamZ,uGlare,uTime,uFade,uTan,uLight;uniform vec3 uVol,uMur,uSun;',
    'const float WX=.6,WY=.9,DP=.35;',
    'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}',
    'float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}',
    'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}',
    /* un battant : charnière en x = side*WX, à la face extérieure du mur ; renvoie t, u (0 à la charnière), v */
    'vec3 battant(vec3 ro,vec3 rd,float side,float phi,out vec3 n){vec3 hp=vec3(side*WX,0.,DP);vec3 d=vec3(-side*cos(phi),0.,sin(phi));n=normalize(vec3(-d.z,0.,d.x));',
    ' float dn=dot(rd,n);if(abs(dn)<1e-4)return vec3(-1.);float t=dot(hp-ro,n)/dn;if(t<=1e-3)return vec3(-1.);vec3 p=ro+rd*t;float u=dot(p-hp,d);',
    ' if(u<0.||u>WX+.003||abs(p.y)>WY)return vec3(-1.);return vec3(t,u,p.y);}',
    /* la persienne : cadre, lames, jours entre les lames ; renvoie la lumière qui passe (0 sur le cadre, les lames et la ferrure) */
    'float ferrure(float u,float v,float side){float m=0.;',
    ' if(side>0.){m=max(m,step(abs(u-(WX-.032)),.0075)*step(abs(v),.86));m=max(m,step(abs(u-(WX-.05)),.024)*step(abs(v+.07),.075));}',
    ' for(int k=0;k<2;k++){float vy=k==0?.6:-.6;m=max(m,step(abs(v-vy),.013)*step(u,.2));m=max(m,step(length(vec2(u-.2,v-vy)),.02));}',
    ' return m;}',
    'float jour(float u,float v,float fp,float g){float st=.058;float fu=min(smoothstep(st-fp,st+fp,u),smoothstep(st-fp,st+fp,WX-u));',
    ' float fv=min(smoothstep(.064-fp,.064+fp,WY-abs(v)),smoothstep(.032-fp,.032+fp,abs(v)));float pit=.044;float w=fract((v+WY)/pit);float aa=max(fp/pit,.002);',
    ' float h=aa*.5;float ov=max(0.,min(w+h,g)-max(w-h,0.))+max(0.,min(w+h,1.+g)-max(w-h,1.))+max(0.,min(w+h,g-1.)-max(w-h,-1.));float gap=clamp(ov/aa,0.,1.);',
    ' return fu*fv*mix(gap,g,clamp(aa*1.5-.5,0.,1.));}',
    'vec3 bois(float u,float v,float fp,float side,out float rim,out float met){float st=.058;float pit=.044;float w=fract((v+WY)/pit);float g=.13*(.7+.6*h21(vec2(floor((v+WY)/pit),side*7.)));',
    ' bool cadre=u<st||u>WX-st||abs(v)>WY-.064||abs(v)<.032;',
    ' float id0=floor((v+WY)/pit);float gr=cadre?fbm(vec2(u*160.+side*9.,v*4.)):fbm(vec2(u*6.+side*9.+id0*1.7,v*190.));float gr2=fbm(vec2(u*40.,v*40.)+side);',
    ' float fib=cadre?.5+.5*sin(u*1400.+gr*18.):.5+.5*sin(v*2600.+fbm(vec2(u*9.,id0))*14.);',
    ' vec3 c=uVol*(.66+.56*gr)*(.9+.2*gr2)*(.9+.12*fib)*(cadre?1.:.9+.2*h21(vec2(id0,side*5.)));',
    ' float fe=fbm(vec2(u*11.,v*17.)+side*3.1)+.16*smoothstep(.2,WY,-v)+.1*smoothstep(.04,0.,min(u,WX-u));',
    ' float use=smoothstep(.645,.655,fe);float bord=smoothstep(.62,.645,fe)*(1.-use);',
    ' vec3 nu=vec3(.74,.68,.58)*(.6+.45*gr)*(.82+.25*fib);c=mix(c*(1.-.45*bord),nu,use);',
    ' c*=.9+.1*smoothstep(.3,.7,fbm(vec2(u*3.,v*2.)+side*7.));',
    ' float sh=1.;rim=0.;met=0.;',
    ' if(!cadre){float id=floor((v+WY)/pit);float s=clamp((w-g)/(1.-g),0.,1.);sh=(.42+.6*pow(sin(s*3.1416),.55))*(.88+.24*h21(vec2(id,side*3.)));rim=exp(-max(w-g,0.)*30.)*step(g,w);',
    '  float di=min(min(u-st,WX-st-u),min(WY-.064-abs(v),abs(v)-.032));sh*=.42+.58*smoothstep(0.,.045,di);float co=min(u-st,WX-st-u)+min(WY-.064-abs(v),abs(v)-.032);sh*=.7+.3*smoothstep(0.,.07,co);}',
    ' else{float e=min(min(u,WX-u),WY-abs(v));float ei=min(min(abs(u-st),abs(WX-st-u)),min(abs(WY-.064-abs(v)),abs(abs(v)-.032)));sh=(.72+.28*smoothstep(0.,.012,e))*(.8+.2*smoothstep(0.,.008,ei));if(abs(v)<.032)sh*=.85+.15*smoothstep(0.,.01,.032-abs(v));}',
    ' float m=ferrure(u,v,side);if(m>0.){met=1.;float cu=side>0.&&abs(u-(WX-.032))<.0075&&abs(v+.07)>.075?(u-(WX-.032))/.0075:0.;c=vec3(.09,.085,.08);sh=.6+.9*exp(-cu*cu*3.)*(1.-abs(cu)*.4);rim=0.;}',
    ' return c*sh;}',
    'float lumiere(vec3 q,vec3 ls){float tw=(0.-q.z)/ls.z;vec3 w0=q+ls*tw;if(abs(w0.x)>WX||abs(w0.y)>WY)return 0.;float tr=1.;vec3 n;',
    ' vec3 a=battant(q,ls,-1.,uOpenL,n);if(a.x>0.)tr*=jour(a.y,a.z,.0015,.34);',
    ' vec3 b=battant(q,ls,1.,uOpenR,n);if(b.x>0.)tr*=jour(b.y,b.z,.0015,.34);return tr;}',
    'void main(){vec2 fc=gl_FragCoord.xy;vec2 sc=(fc-.5*uRes)/uRes.y;vec3 ro=vec3(0.,.04,uCamZ);vec3 rd=normalize(vec3(sc*2.*uTan,1.));',
    ' float pixA=2.*uTan/uRes.y;',
    ' vec3 L=normalize(vec3(.22,.5,1.));vec3 C=vec3(0.);float Al=1.;float tHit=1e5;',
    ' float hn=h21(fc+fract(uTime)*91.);',
    /* le mur intérieur (z = 0) */
    ' float tz=(0.-ro.z)/rd.z;bool dehors=true;',
    ' if(rd.z>0.&&tz>0.){vec3 p=ro+rd*tz;vec2 o=abs(p.xy)-vec2(WX,WY);',
    '  if(o.x>0.||o.y>0.){dehors=false;tHit=tz;float dw=length(max(o,0.));float pl=.86+.14*fbm(p.xy*3.5)+.05*fbm(p.xy*40.);',
    '   float pl2=.8+.2*fbm(p.xy*1.1+3.);float b=(.05+.75*uLight)*exp(-dw*1.5)+.045+.34*(1.-uLight)*exp(-dw*3.2)*uGlare;C=uMur*pl*pl2*b*vec3(1.,.96,.9);}}',
    /* l\'embrasure : les quatre tableaux de la fenêtre, entre z = 0 et z = DP */
    ' if(dehors){for(int k=0;k<4;k++){float s=k<2?(k==0?-1.:1.):0.;float tt;vec3 p;float lit=0.;',
    '   if(k<2){if(abs(rd.x)<1e-4)continue;tt=(s*WX-ro.x)/rd.x;p=ro+rd*tt;if(tt<=0.||p.z<0.||p.z>DP||abs(p.y)>WY)continue;lit=.55;}',
    '   else{float sy=k==2?-1.:1.;if(abs(rd.y)<1e-4)continue;tt=(sy*WY-ro.y)/rd.y;p=ro+rd*tt;if(tt<=0.||p.z<0.||p.z>DP||abs(p.x)>WX)continue;lit=k==2?1.:.4;}',
    '   if(tt<tHit){tHit=tt;dehors=false;float pl=.88+.12*fbm(p.xy*4.+p.z*9.);float b=.04+.18*(1.-uLight)*uGlare+lit*uLight*1.05*mix(.6,1.,p.z/DP);C=uMur*pl*b+uSun*.06*uLight*lit;}}}',
    /* les deux battants */
    ' if(dehors){vec3 n;float best=1e5;float side=0.;vec3 hh=vec3(-1.);',
    '  vec3 a=battant(ro,rd,-1.,uOpenL,n);vec3 na=n;if(a.x>0.&&a.x<tHit){best=a.x;hh=a;side=-1.;}',
    '  vec3 b=battant(ro,rd,1.,uOpenR,n);vec3 nb=n;if(b.x>0.&&b.x<min(best,tHit)){best=b.x;hh=b;side=1.;na=nb;}',
    '  if(side!=0.){tHit=best;float fp=best*pixA;float rim,met;vec3 alb=bois(hh.y,hh.z,fp,side,rim,met);float tr=jour(hh.y,hh.z,fp,.13*(.7+.6*h21(vec2(floor((hh.z+WY)/.044),side*7.))))*(1.-met);',
    '   vec3 nf=na*-sign(dot(na,rd));float sd=max(dot(nf,L),0.);float amb=.1+.24*uGlare*(1.-uLight)+.55*uLight;',
    '   vec3 col=alb*(amb+sd*uSun*1.25)+rim*uSun*(.55+.7*uGlare)*(1.-tr)+met*uSun*.05*uGlare;',
    '   float wq=fract((hh.z+WY)/.044);float dg=min(max(wq-.13,0.),1.-wq)*.044;col+=uSun*exp(-dg/.005)*.28*uGlare*(1.-met);',
    '   float sky=.75+.25*smoothstep(-WY,WY,hh.z);vec3 ext=vec3(1.,.86,.62)*uGlare*sky*.8;C=col*(1.-tr)+ext*tr;Al=(1.-tr)+tr*uGlare*sky*.8;}',
    '  else{C=vec3(1.,.84,.6)*uGlare*.62;Al=uGlare*.62;}}',
    /* les rais de lumière dans la pièce, et la poussière qui y danse */
    ' float tEnd=min(tHit,rd.z>0.?max((0.-ro.z)/rd.z,0.):0.);float acc=0.;',
    ' if(tEnd>.05){for(int i=0;i<22;i++){float t=mix(.05,tEnd,(float(i)+hn)/22.);vec3 q=ro+rd*t;float tr=lumiere(q,L);',
    '   if(tr>0.){float dn=.55+.7*fbm(q.xy*2.2+vec2(uTime*.04,-uTime*.02)+q.z*.7);acc+=tr*dn;}}acc*=tEnd/22.;}',
    ' vec3 beam=uSun*acc*(.3+.25*uLight)*(1.-.6*uLight);',
    ' float mote=0.;for(int k=0;k<7;k++){float z=-.2-float(k)*.33;if(z<=ro.z+.12||rd.z<=0.)continue;float t=(z-ro.z)/rd.z;if(t>tHit)continue;vec3 m=ro+rd*t;',
    '  vec2 mp=m.xy+vec2(sin(uTime*.23+float(k))*.03,-uTime*(.012+.004*float(k)));float c=.05;vec2 id=floor(mp/c);float r=h21(id+float(k)*17.3);if(r<.8)continue;',
    '  vec2 ce=(id+.2+.6*vec2(h21(id+3.1),h21(id+7.7)))*c;float d=length(mp-ce);float sz=.0016+.0032*h21(id+9.);float s=max(sz,t*pixA*.8);',
    '  float gl=(1.-smoothstep(0.,s,d))*(sz/s)*(.5+.5*sin(uTime*1.7+r*40.));float tr=lumiere(m,L);mote+=gl*tr;}',
    ' C+=beam+uSun*mote*1.6;Al=clamp(Al+min(dot(beam,vec3(.33))*.6,.32)+mote,0.,1.);C=C*1.12/(1.+.32*C);',
    ' vec2 vg=fc/uRes-.5;float vig=1.-dot(vg,vg)*.9;C*=vig;C+=(hn-.5)*.025*Al;',
    ' float f=uFade;gl_FragColor=vec4(min(C,vec3(Al))*f,Al*f);}'
  ].join('\n');

  function ouverture() {
    var ov = D.createElement('div'); ov.className = 'ouverture'; ov.setAttribute('aria-hidden', 'true');
    var bj = 'Bonjour' + (PRENOM ? ' ' + PRENOM : '') + ',';
    ov.innerHTML = '<div class="dehors">' + '<img src="' + A.couv.s + '" alt=""' + (A.couv.f ? ' style="--f:' + e(A.couv.f) + '"' : '') + '></div><canvas></canvas>' +
      '<div class="mots-ouv"><p class="bjr">' + e(bj) + '</p><p class="qui">voici le site de<b>' + e(NOM) + '</b></p></div><button class="passer" type="button">Entrer</button>';
    D.body.appendChild(ov);
    var cv = $('canvas', ov), dehors = $('.dehors', ov), bjr = $('.bjr', ov), qui = $('.qui', ov);
    var gl = null;
    try { gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false, preserveDrawingBuffer: !!FIGE }); } catch (x) {}
    var U = {}, prog = null;
    if (gl) {
      try {
        var sh = function (t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
        prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
        gl.useProgram(prog);
        var bf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        var lp = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
        ['uRes', 'uOpenL', 'uOpenR', 'uCamZ', 'uGlare', 'uTime', 'uFade', 'uTan', 'uLight', 'uVol', 'uMur', 'uSun'].forEach(function (k) { U[k] = gl.getUniformLocation(prog, k); });
      } catch (x) { if (W.console) console.warn('ouverture sans WebGL : ' + x.message); gl = null; }
    }
    var mur = getComputedStyle(H).getPropertyValue('--mur').trim() || '#efe8da';
    var mc = /^#([0-9a-f]{6})$/i.exec(mur); var MUR = mc ? [parseInt(mc[1].slice(0, 2), 16) / 255, parseInt(mc[1].slice(2, 4), 16) / 255, parseInt(mc[1].slice(4, 6), 16) / 255] : [.94, .91, .85];
    var dpr = Math.min(W.devicePixelRatio || 1, W.innerWidth < 700 ? 1.5 : 1.25);
    var px = 0, py = 0;
    function taille() {
      var w = W.innerWidth, h = W.innerHeight;
      var k = Math.min(dpr, Math.sqrt(1700000 / (w * h)));
      px = Math.round(w * k); py = Math.round(h * k); cv.width = px; cv.height = py;
      if (gl) gl.viewport(0, 0, px, py);
    }
    taille();
    var TT = 3.35, ZP = 30, Z0 = -2.6, Z1 = .9, t0 = performance.now(), fini = false, accel = 0;
    function etatA(t) {
      var oL = .035 + doux((t - 1.12) / 1.3) * 2.86, oR = .03 + doux((t - 1.2) / 1.3) * 2.83;
      var cz = Z0 + (Z1 - Z0) * doux((t - 1.75) / 1.4);
      var ouv = lisse(1.15, 2.2, t);
      return { oL: oL, oR: oR, cz: cz, ouv: ouv, glare: (.95 - .55 * ouv) * (1 - lisse(2.2, 3.1, t)), fade: lisse(0, .55, t) * (1 - lisse(3.05, TT, t)) };
    }
    function dessine(t) {
      var s = etatA(t);
      var asp = W.innerWidth / W.innerHeight;
      var tan = Math.max(.43, .74 / (2.6 * asp));
      dehors.style.transform = 'scale(' + ((ZP - Z1) / (ZP - s.cz)).toFixed(4) + ')';
      if (gl) {
        gl.uniform2f(U.uRes, px, py); gl.uniform1f(U.uOpenL, s.oL); gl.uniform1f(U.uOpenR, s.oR); gl.uniform1f(U.uCamZ, s.cz);
        gl.uniform1f(U.uGlare, s.glare); gl.uniform1f(U.uTime, t + 3); gl.uniform1f(U.uFade, s.fade > 0 ? 1 : 0); gl.uniform1f(U.uTan, tan); gl.uniform1f(U.uLight, s.ouv);
        gl.uniform3f(U.uVol, VOLC[0], VOLC[1], VOLC[2]); gl.uniform3f(U.uMur, MUR[0], MUR[1], MUR[2]); gl.uniform3f(U.uSun, 1.0, .82, .58);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        cv.style.opacity = (t < 1 ? lisse(0, .55, t) : 1 - lisse(3.05, TT, t)).toFixed(3);
        dehors.style.opacity = lisse(.35, .85, t).toFixed(3);       /* la maison ne se voit jamais avant la chambre : tout naît du noir */
      } else {
        cv.style.opacity = 0;
        dehors.style.opacity = lisse(1.2, 2.4, t).toFixed(3);
      }
      bjr.style.opacity = (lisse(.3, 1, t) * (1 - lisse(1.85, 2.3, t))).toFixed(3);
      bjr.style.transform = 'translateY(' + ((1 - doux((t - .3) / .9)) * 18).toFixed(1) + 'px)';
      qui.style.opacity = (lisse(.85, 1.4, t) * (1 - lisse(1.9, 2.35, t))).toFixed(3);
    }
    if (FIGE != null) { dessine(+FIGE); return; }
    function boucle(now) {
      if (fini) return;
      var t = (now - t0) / 1000 + accel;
      if (t >= TT) { dessine(TT); termine(); return; }
      dessine(t);
      W.requestAnimationFrame(boucle);
    }
    W.requestAnimationFrame(boucle);
    function presse() { if (!fini) accel += Math.max(0, TT - ((performance.now() - t0) / 1000 + accel) - .35); }
    $('.passer', ov).addEventListener('click', presse);
    ov.addEventListener('pointerdown', presse);
    W.addEventListener('keydown', function k(ev) { if (ev.key === 'Escape' || ev.key === 'Enter') { presse(); W.removeEventListener('keydown', k); } });
    W.addEventListener('resize', taille);
    /* la photo du dehors devient celle de l'accueil : elle se pose à sa place */
    function termine() {
      fini = true; W.removeEventListener('resize', taille);
      cv.style.opacity = 0;
      H.classList.remove('bonjour-actif');
      var cible = pageActive === 'accueil' ? $('.page.active .heros .ph') : null;
      ov.style.background = 'transparent';
      if (!cible) { ov.style.transition = 'opacity .7s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); }, 750); depart(); return; }
      var r = cible.getBoundingClientRect();
      dehors.style.transformOrigin = '0 0';
      dehors.style.transform = 'none';
      var dur = 950;
      var a = { l: 0, t: 0, w: W.innerWidth, h: W.innerHeight }, b = { l: r.left, t: r.top, w: r.width, h: r.height };
      var tA = performance.now();
      depart(true);
      (function anim(now) {
        var k = doux((now - tA) / dur);
        dehors.style.left = (a.l + (b.l - a.l) * k) + 'px'; dehors.style.top = (a.t + (b.t - a.t) * k) + 'px';
        dehors.style.width = (a.w + (b.w - a.w) * k) + 'px'; dehors.style.height = (a.h + (b.h - a.h) * k) + 'px'; dehors.style.right = 'auto'; dehors.style.bottom = 'auto';
        if (k < 1) W.requestAnimationFrame(anim);
        else { ov.style.transition = 'opacity .35s'; ov.style.opacity = 0; setTimeout(function () { ov.remove(); }, 400); }
      })(tA);
    }
  }

  /* ---------- départ ---------- */
  function depart(apresOuverture) {
    if (lenis) lenis.start();
    observe(); mesure();
    if (apresOuverture) { var c = $('.page.active .heros .ph'); if (c) c.classList.add('vu'); }
  }
  var h0 = (location.hash || '').slice(1);
  montre(PAGES.some(function (p) { return p.id === h0; }) ? h0 : 'accueil', true);
  /* une adresse tapée ou un lien extérieur avec #chambres, #reserver... ouvre la bonne page */
  W.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (PAGES.some(function (p) { return p.id === h; })) montre(h); });
  var prets = D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve();
  if (H.classList.contains('bonjour-actif')) {
    if (lenis) lenis.stop();
    var c = $('.page.active .heros .ph'); if (c) c.classList.remove('rvp');
    ouverture();
  }
  prets.then(function () { ajusteTout(); planches(); mesure(); if (!H.classList.contains('bonjour-actif')) depart(); });
  W.addEventListener('load', function () { ajusteTout(); planches(); mesure(); });
  phrase();
})();
