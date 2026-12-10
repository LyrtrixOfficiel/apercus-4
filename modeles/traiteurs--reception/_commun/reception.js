/* Traiteurs, DA « La réception » (02/12/2026, Kazura).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   L'idée : le site se sert comme un dîner. Une cloche argentée se soulève à l'ouverture, les photos arrivent une à une
   et se posent sur la table, un voile de nappe passe entre deux pages, le devis se compose comme un menu imprimé.
   Ne lit JAMAIS prefers-reduced-motion : mode calme seulement avec ?calme=1 (classe « calme » sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var Q = new URLSearchParams(location.search);
  if (Q.get('palette')) H.setAttribute('data-palette', Q.get('palette'));
  if (Q.get('polices')) H.setAttribute('data-polices', Q.get('polices'));
  if (Q.get('disp')) H.className = H.className.replace(/\bdisp-\w\b/, '') + ' disp-' + Q.get('disp');
  var disp = (H.className.match(/\bdisp-(\w)\b/) || [0, 'a'])[1];
  var calme = H.classList.contains('calme');
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var nom = F.nom || 'Votre maison', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Traiteur';
  var D = '../_commun/';
  var VOS = {};
  (F.vos || []).forEach(function (v) { VOS[v.slot] = v; });
  var OCC = F.occ || ['mariage', 'entreprise', 'famille'];
  var FORM = F.form || ['cocktail', 'buffet', 'repas-servi'];
  var spe = F.specialites || [];
  var cuisine = F.cuisine || '';
  var tel = F.mobile || F.fixe || '';
  var telLien = tel ? 'href="tel:' + tel.replace(/[^0-9+]/g, '') + '"' : 'href="#devis"';

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- les photos ---------------- */
  function photo(slot, grand) {
    var v = VOS[slot];
    if (v) return { s: v.f, vos: true };
    var k = (F.ph || {})[slot];
    if (!k) return null;
    return { s: D + 'photos/' + k + (grand ? '' : '-800') + '.webp', k: k };
  }
  function estVos(slot) { return !!VOS[slot]; }
  /* une photo « servie » : elle descend sur la table et pose son ombre. forme = assiette (ronde, porcelaine et filet d'or) ou cadre */
  var LEG = { tables: ['La table, le soir', 'La salle, avant les invités', 'Les bougies allumées'], buffet: ['Le buffet', 'La grande table dressée'],
    bouchees: ['Les pièces cocktail', 'Les bouchées, une à une', 'Le plateau qui passe'], plats: ['Le plat, nappé au dernier moment', 'L’assiette dressée', 'La sauce, à la dernière minute'],
    mains: ['Le dressage', 'Les assiettes en série'], verres: ['Les verres levés', 'Les premières bulles'], desserts: ['Le dessert', 'Les mignardises'], service: ['Le service', 'Le plateau qui passe'], monde: ['Les petites assiettes'] };
  var dejaLeg = {};
  function fig(slot, forme, leg, alt, grand, extra) {
    var p = photo(slot, grand);
    if (!p) return '';
    if (leg === 'auto') {
      var cat = p.k ? p.k.split('-')[0] : '', l = LEG[cat] || [''];
      dejaLeg[cat] = (dejaLeg[cat] || 0) + 1;
      leg = l[(dejaLeg[cat] - 1) % l.length]; alt = leg || alt;
    }
    return '<figure class="servi ' + forme + (p.vos ? ' vos' : '') + (extra ? ' ' + extra : '') + '"><div class="ph"><img src="' + p.s + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async"></div>' +
      (leg && !p.vos ? '<figcaption>' + leg + '</figcaption>' : '') + '</figure>';
  }
  function illus(slots, txt) {
    var reste = slots.some(function (s) { return !estVos(s); });
    if (!reste) return '';
    return '<p class="illus">' + (txt || 'Photos d’illustration, à remplacer par les vôtres.') + '</p>';
  }
  /* un titre dont les mots montent un à un ; *mot* = italique doré */
  function titre(txt, tag, cls) {
    var it = false;
    var out = txt.replace(/\* ([:;?!])/g, ' $1*').replace(/ ([:;?!»])/g, ' $1').split(' ').map(function (w, k) {
      var a = w.charAt(0) === '*', b = w.charAt(w.length - 1) === '*';
      var w2 = w.replace(/\*/g, '');
      if (a) it = true;
      var s = '<span class="m"><span style="--i:' + k + '">' + (it ? '<em>' + e(w2) + '</em>' : e(w2)) + '</span></span>';
      if (b) it = false;
      return s;
    }).join(' ');
    return '<' + (tag || 'h2') + ' class="titre ' + (cls || '') + '">' + out + '</' + (tag || 'h2') + '>';
  }

  /* ---------------- les mots du métier ---------------- */
  var mt = metier.split(' ');
  var h1a = /raiteu/i.test(mt[0]) ? mt[0] : metier;
  var h1b = (/raiteu/i.test(mt[0]) ? mt.slice(1).join(' ') + ' ' : '') + (ville ? 'à ' + ville : '');
  var cuisineNom = cuisine ? 'La cuisine ' + cuisine : 'La cuisine du monde';
  var OCC_T = {
    mariage: { n: 'Les mariages', k: 'Mariage', court: 'mariages', ch: 'Le plus beau jour, servi du premier verre au dernier café.',
      t: 'Un mariage se pense d’un seul fil : le vin d’honneur après la cérémonie, le dîner, le dessert, parfois le brunch du lendemain. Le rythme se règle avec vous, et avec la salle.',
      l: ['Le vin d’honneur', 'Le dîner servi ou le buffet', 'La pièce montée ou le buffet de desserts', 'Le brunch du lendemain'] },
    entreprise: { n: 'Les entreprises', k: 'Réception d’entreprise', court: 'réceptions d’entreprise', ch: 'Recevoir des clients ou une équipe, à l’heure dite.',
      t: 'Séminaire, inauguration, vœux, soirée de fin d’année : le repas arrive à l’heure et se sert sans que personne ne quitte la salle. Vous gardez la tête à vos invités.',
      l: ['Le cocktail déjeunatoire', 'Les plateaux repas', 'La soirée de fin d’année', 'L’inauguration'] },
    famille: { n: 'Les fêtes de famille', k: 'Fête de famille', court: 'fêtes de famille', ch: 'Baptêmes, anniversaires, communions : vous recevez, vous ne cuisinez pas.',
      t: 'Une grande tablée, des enfants qui courent, des grands-parents à servir en premier : les quantités sont prévues, les plats plaisent à tous les âges, et le dessert se remarque.',
      l: ['Le baptême', 'La communion', 'L’anniversaire', 'Les grandes retrouvailles'] },
    monde: { n: cuisineNom, k: cuisineNom, court: cuisine ? 'cuisine ' + cuisine : 'cuisine du monde', ch: 'Des saveurs d’ailleurs, cuisinées ici, pour toutes les occasions.',
      t: 'Des plats à partager, des épices, des pains et des petites assiettes qui passent de main en main : une table qui fait voyager les invités, du cocktail au dîner.',
      l: ['Les petites assiettes à partager', 'Les plats mijotés', 'Les douceurs', 'Le thé et le café'] }
  };
  var FORM_T = {
    cocktail: { n: 'Le cocktail', s: 'd’honneur ou dînatoire', t: 'Debout, un verre à la main : des pièces froides et chaudes qui passent sur plateaux ou attendent sur un buffet.',
      r: ['8 à 10 pièces par personne pour un vin d’honneur', '15 à 20 pour un cocktail dînatoire', 'compter 2 h 30 à 3 h'] },
    buffet: { n: 'Le buffet', s: 'chacun à son rythme', t: 'Les invités se servent : plats froids et chauds dressés sur une grande table, fromages, desserts, renouvelés pendant le service.',
      r: ['froid, chaud, ou les deux', 'le plus souple pour les grandes tablées', 'les plats se renouvellent pendant le repas'] },
    'repas-servi': { n: 'Le repas servi', s: 'à table, à l’assiette', t: 'Entrée, plat, fromage, dessert : les assiettes partent ensemble, chaudes, avec un maître d’hôtel qui donne le rythme.',
      r: ['en usage, une personne en salle pour 20 à 25 convives', 'tables rondes de 8 à 10', 'le plus solennel'] },
    'buffet-froid': { n: 'Le buffet froid', s: 'prêt à poser', t: 'Tout arrive prêt, se pose et se partage : salades, viandes et poissons froids, plateaux, sans réchaud ni cuisine sur place.',
      r: ['livré prêt à servir', 'pas besoin de cuisine sur place', 'idéal l’été et en entreprise'] }
  };
  var COURT_F = { cocktail: 'cocktails', buffet: 'buffets', 'repas-servi': 'repas servis', 'buffet-froid': 'buffets froids' };
  var evts = OCC.filter(function (o) { return o !== 'monde'; }).map(function (o) { return OCC_T[o].court; }).concat(FORM.slice(0, 2).map(function (f) { return COURT_F[f]; }));
  if (!evts.length) evts = ['mariages', 'réceptions d’entreprise', 'cocktails', 'fêtes de famille'];
  evts = evts.filter(function (x, i) { return evts.indexOf(x) === i; }).slice(0, 4);
  var evtsTxt = evts.length > 1 ? evts.slice(0, -1).join(', ') + ' et ' + evts[evts.length - 1] : evts[0];
  evtsTxt = evtsTxt.charAt(0).toUpperCase() + evtsTxt.slice(1);
  var RANG = ['Premier', 'Deuxième', 'Troisième', 'Quatrième', 'Cinquième'];

  var PAGES = [['accueil', 'Accueil'], ['receptions', 'Les réceptions'], ['carte', 'La carte'], ['soiree', 'La soirée'], ['maison', 'La maison'], ['devis', 'Le devis']];
  function suite(i) {
    var p = PAGES[(i + 1) % PAGES.length];
    return '<a class="suite" href="#' + p[0] + '"><span class="kick">Service suivant</span><span class="suite-nom">' + e(p[1]) + '</span><span class="fl" aria-hidden="true">→</span></a>';
  }

  /* ---------------- la saison, calculée à la date du jour ---------------- */
  var mois = new Date().getMonth() + 1;
  var SAISON = mois === 12 ? ['Décembre se sert à table.', 'Et les mariages de l’été se réservent déjà.'] :
    mois <= 2 ? ['Janvier, février :', 'la saison des devis de mariage.'] :
    mois <= 4 ? ['Le printemps arrive :', 'baptêmes, communions, premiers cocktails dehors.'] :
    mois <= 6 ? ['Mai, juin :', 'les samedis de mariage se remplissent.'] :
    mois <= 8 ? ['L’été des grandes tablées,', 'dehors, jusqu’à la nuit.'] :
    mois <= 10 ? ['La rentrée des entreprises :', 'séminaires, inaugurations, soirées.'] :
    ['Novembre :', 'les repas de fin d’année se décident maintenant.'];

  /* ================= ACCUEIL ================= */
  function pageAccueil() {
    var texte = '<div class="hero-texte">' +
      '<p class="sur"><span class="filet"></span>' + e(nom) + '</p>' +
      '<h1 class="h1"><span class="l1">' + e(h1a) + '</span><span class="l2"><em>' + e(h1b.trim()) + '</em></span></h1>' +
      '<p class="evts">' + e(evtsTxt) + '</p>' +
      '<p class="chapo">Vous recevez. La cuisine, le dressage et le service se préparent avec vous, jusqu’au dernier verre.</p>' +
      '<div class="actions"><a class="bt or" href="#devis">Composer mon devis</a>' + (tel ? '<a class="bt" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div></div>';
    var table;
    if (disp === 'b') table = '<div class="hero-table" data-service>' + fig('h1', 'cadre plein', '', 'Une table de réception dressée, le soir', true) +
      '<div class="hero-assiettes">' + fig('h2', 'assiette', '', 'Une assiette dressée') + fig('h4', 'assiette', '', 'Une bouchée de réception') + '</div></div>';
    else if (disp === 'c') table = '<div class="hero-table" data-service><div class="nappe-bande"></div>' +
      fig('h3', 'assiette petite', '', 'Une pièce cocktail') + fig('h2', 'assiette', '', 'Une assiette dressée') + fig('h1', 'cadre r-paysage centre', '', 'Une table de réception le soir', true) +
      fig('h4', 'assiette', '', 'Un plat nappé') + fig('h6', 'assiette petite', '', 'Un dessert') + '</div>';
    else table = '<div class="hero-table" data-service>' + fig('h1', 'cadre r-portrait grand', '', 'Une table de réception dressée, le soir', true) +
      fig('h2', 'assiette', '', 'Une assiette dressée') + fig('h3', 'cadre r-carre petit', '', 'Une pièce de cocktail') + '</div>';
    var hero = '<section class="hero">' + texte + table + illus(disp === 'b' ? ['h1', 'h2', 'h4'] : disp === 'c' ? ['h1', 'h2', 'h3', 'h4', 'h6'] : ['h1', 'h2', 'h3']) + '</section>';

    var intro = '<section class="bloc intro"><p class="grand-texte" data-mots>Une réception, c’est <em>mille gestes</em> qu’on ne voit pas : des centaines de pièces dressées à la main, des plats qui partent chauds tous ensemble, des verres qui ne restent jamais vides.</p></section>';

    var gal = [['g1', 'cadre r-paysage', 'La table, le soir'], ['g2', 'assiette', 'Le plat, nappé au dernier moment'], ['g3', 'cadre r-portrait', 'Le buffet'],
      ['g4', 'cadre r-portrait', 'Les pièces cocktail'], ['g5', 'cadre r-paysage', 'Le dressage'], ['g6', 'assiette', 'Le dessert'], ['g7', 'cadre r-portrait', 'Les verres levés']];
    var galerie = '<section class="bloc service">' + titre('Une réception se regarde *avant de se goûter.*') +
      '<p class="sous">Les photos arrivent comme un service : une à une, posées sur la table.</p>' +
      '<div class="galerie" data-service>' + gal.map(function (g, i) { return fig(g[0], g[1] + ' gal' + (i + 1), 'auto', 'Photo de réception'); }).join('') + '</div>' +
      illus(gal.map(function (g) { return g[0]; })) + '</section>';

    var occ = '<section class="bloc occasions">' + titre('Pour *quelle occasion* ?') + '<ul class="occ-liste">' +
      OCC.map(function (o) {
        var t = OCC_T[o];
        return '<li><a href="#receptions" data-vers="occ-' + o + '"><span class="occ-nom">' + e(t.n) + '</span><span class="occ-ch">' + e(t.ch) + '</span>' +
          fig('r-' + o + '-2', 'assiette mini', '', t.n) + '</a></li>';
      }).join('') + '</ul></section>';

    var saison = '<section class="bloc saison"><div class="saison-ph" data-service>' + fig('saison', 'cadre r-large', '', 'Une salle de réception le soir', true) + '</div>' +
      '<div class="saison-t"><p class="kick">En ce moment</p><p class="saison-1">' + e(SAISON[0]) + '</p><p class="saison-2"><em>' + e(SAISON[1]) + '</em></p>' +
      '<p>Les belles dates partent vite. Le plus simple : écrire dès que la vôtre est connue, même si le nombre d’invités ne l’est pas encore.</p>' +
      '<a class="bt or" href="#devis">Demander une date</a></div></section>';
    return hero + intro + galerie + occ + saison + suite(0);
  }

  /* ================= LES RÉCEPTIONS ================= */
  function pageReceptions() {
    var tete = '<header class="page-tete">' + '<p class="kick">Les réceptions</p>' + titre('Chaque occasion *a son service.*', 'h1', 'h1p') +
      '<p class="sous">' + e(nom) + ' cuisine pour ' + e(evtsTxt.charAt(0).toLowerCase() + evtsTxt.slice(1)) + (ville ? ', à ' + e(ville) + ' et autour' : '') + '.</p></header>';
    var corps = OCC.map(function (o, i) {
      var t = OCC_T[o], f = 'r-' + o + '-';
      var txt = '<div class="cours-t"><p class="kick">' + RANG[i] + ' service</p>' + titre(t.n, 'h2') + '<p class="cours-ch"><em>' + e(t.ch) + '</em></p><p>' + e(t.t) + '</p>' +
        '<ul class="menu-l">' + t.l.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul>' +
        '<a class="lien-or" href="#devis" data-occ="' + o + '">Composer un devis pour ' + e(t.k.charAt(0).toLowerCase() + t.k.slice(1)) + '</a></div>';
      var ph = '<div class="cours-ph" data-service>' + fig(f + '1', 'cadre r-paysage grand', '', t.n, true) + fig(f + '2', 'assiette', '', t.n) + fig(f + '3', 'cadre r-portrait petit', '', t.n) + '</div>';
      return '<section class="cours cours-' + (['a', 'b', 'c'][i % 3]) + '" id="occ-' + o + '">' + (i % 2 ? txt + ph : ph + txt) + illus([f + '1', f + '2', f + '3']) + '</section>';
    }).join('');
    var reg = '<section class="bloc bandeau-or"><p class="grand-texte" data-mots>Végétarien, sans gluten, allergies : <em>dites-le dès la demande,</em> la carte suit et les assiettes concernées sont repérées.</p></section>';
    return tete + corps + reg + suite(1);
  }

  /* ================= LA CARTE ================= */
  function pageCarte() {
    var tete = '<header class="page-tete">' + '<p class="kick">La carte</p>' + titre('Un menu qui *s’écrit avec vous.*', 'h1', 'h1p') +
      '<p class="sous">Voici la forme d’un menu de réception. Les plats se choisissent ensemble, avec ' + e(nom) + '.</p></header>';
    var plats = [['Le cocktail', 'ici, vos pièces froides et chaudes'], ['L’entrée', 'ici, votre entrée de saison'], ['Le plat', 'ici, votre plat signature, et sa sauce'],
      ['Les fromages', 'ici, votre plateau'], ['Le dessert', 'ici, votre pièce montée ou vos mignardises']];
    if (spe.indexOf('monde') >= 0) plats[0] = ['Les petites assiettes', 'ici, vos mezze, vos pains, vos sauces'];
    var carte = '<div class="menu-carte" data-revele><div class="mc-in"><p class="mc-maison">' + e(nom) + '</p><p class="mc-titre">Menu de réception</p><p class="mc-sous">un exemple : votre carte s’écrira ici</p>' +
      plats.map(function (p) { return '<div class="mc-plat"><h3>' + e(p[0]) + '</h3><p class="vide">' + e(p[1]) + '</p></div>'; }).join('') +
      '<p class="mc-prix">Prix par personne<span class="vide">ici, vos tarifs</span></p></div></div>';
    var CL = [['c-1', 'La pièce cocktail', 'ici, votre bouchée signature'], ['c-2', 'Le plat', 'ici, votre plat, nappé de sa sauce'], ['c-3', 'Le dessert', 'ici, votre dessert de réception']];
    var cloches = '<div class="cloches"><p class="kick">À découvrir</p>' + titre('Soulevez *les cloches.*', 'h2') +
      '<div class="cl-liste">' + CL.map(function (c, i) {
        var p = photo(c[0]);
        if (!p) return '';
        return '<div class="cl-station"><button class="cl-bt" type="button" aria-pressed="false" aria-label="Soulever la cloche : ' + e(c[1]) + '">' +
          '<span class="cl-assiette"><span class="porcelaine"><img src="' + p.s + '" alt="' + e(c[1]) + '" loading="lazy" decoding="async"></span></span>' + cloche() + '</button>' +
          '<p class="cl-nom">' + e(c[1]) + '</p><p class="cl-leg">' + (p.vos ? 'de votre carte' : e(c[2])) + '</p></div>';
      }).join('') + '</div>' + illus(['c-1', 'c-2', 'c-3']) + '</div>';
    var formes = '<section class="bloc formules">' + titre('Trois façons *de servir.*') + FORM.map(function (f, i) {
      var t = FORM_T[f];
      return '<article class="form form-' + (i % 2 ? 'd' : 'g') + '"><div class="form-t"><h3 class="form-n">' + e(t.n) + '</h3><p class="form-s"><em>' + e(t.s) + '</em></p><p>' + e(t.t) + '</p></div>' +
        '<div class="form-ph" data-service>' + fig('f-' + f, 'cadre r-paysage', '', t.n) + '</div>' +
        '<ul class="reperes">' + t.r.map(function (r) { return '<li>' + e(r) + '</li>'; }).join('') + '<li class="nb">repères d’usage, pas un devis</li></ul></article>';
    }).join('') + illus(FORM.map(function (f) { return 'f-' + f; })) + '</section>';
    if (FORM.length !== 3) formes = formes.replace('Trois façons', FORM.length === 2 ? 'Deux façons' : FORM.length === 1 ? 'Une façon' : 'Quatre façons');
    var autour = ['Vaisselle et verrerie', 'Nappage', 'Maîtres d’hôtel', 'Boissons et vins', 'Pièce montée', 'Mobilier', 'Livraison'];
    var opts = '<section class="bloc autour"><p class="kick">Et autour de l’assiette</p><p class="autour-l">' + autour.map(function (a) { return '<span>' + e(a) + '</span>'; }).join(' <i aria-hidden="true">✦</i> ') + '</p>' +
      '<p class="sous">Ce qui est compris dépend de la formule : le devis le détaille ligne par ligne.</p></section>';
    return tete + '<section class="carte-scene">' + carte + cloches + '</section>' + formes + opts + suite(2);
  }
  function cloche() {
    return '<span class="cloche" aria-hidden="true"><span class="cl-dome"><span class="cl-reflet"></span><span class="cl-eclat"></span><span class="cl-eclat e2"></span></span><span class="cl-tige"></span><span class="cl-bouton"></span><span class="cl-rebord"></span></span>';
  }

  /* ================= LA SOIRÉE ================= */
  function pageSoiree() {
    var tete = '<header class="page-tete">' + '<p class="kick">La soirée</p>' + titre('Heure par heure, *jusqu’au dernier invité.*', 'h1', 'h1p') +
      '<p class="sous">Une soirée de mariage, par exemple. Chaque réception a ses horaires, qui se fixent ensemble.</p></header>';
    var H_ = [['s-16', '16 h', 'Tout arrive', 'La cuisine s’installe dans l’office de la salle, les plats sont à l’abri, le froid reste froid.'],
      ['s-18', '18 h', 'La mise en place', 'Nappes, verres, buffets : la salle prend son air de fête avant l’arrivée des invités.'],
      ['s-19', '19 h', 'Le cocktail', 'Les premiers verres, les premières bouchées, qui passent sur plateaux entre les invités.'],
      ['s-21', '21 h', 'Le dîner', 'Les assiettes partent ensemble, chaudes, nappées de leur sauce au dernier moment.'],
      ['s-23', '23 h', 'Le dessert', 'La pièce montée, le buffet sucré, le café. Les discours, souvent.'],
      ['s-01', '1 h', 'On range', 'La vaisselle repart, la salle est rendue comme convenu. Vous, vous dansez encore.']];
    var chemin = '<section class="chemin"><div class="nappe-chemin" aria-hidden="true"></div>' + H_.map(function (h, i) {
      return '<div class="heure h-' + (i % 2 ? 'd' : 'g') + '" data-service><div class="heure-t"><p class="h-num">' + e(h[1]) + '</p><h3>' + e(h[2]) + '</h3><p>' + e(h[3]) + '</p></div>' +
        fig(h[0], 'assiette', '', h[2]) + '</div>';
    }).join('') + '</section>' + illus(H_.map(function (h) { return h[0]; })).replace('class="illus"', 'class="illus centre"');
    var FAQ = [['Combien de temps à l’avance faut-il réserver ?', 'Pour un mariage un samedi d’été, souvent six mois à un an. Pour un cocktail ou un repas d’entreprise, quelques semaines peuvent suffire. Le plus simple : écrire dès que la date est connue.'],
      ['Et si le nombre d’invités change ?', 'Le devis part d’une estimation. Le nombre définitif se donne en général quelques jours avant, à une date convenue ensemble.'],
      ['Peut-on goûter avant ?', 'Beaucoup de traiteurs proposent une dégustation pour les mariages. ' + nom + ' vous dira comment elle se passe ici.'],
      ['Les allergies et les régimes ?', 'Dites-les dès la demande : végétarien, sans gluten, allergies. Les assiettes concernées sont prévues à part et repérées au service.'],
      ['La vaisselle, le service, les boissons sont-ils compris ?', 'Cela dépend de la formule. Le devis détaille ce qui est inclus, ligne par ligne, pour que rien ne surprenne le jour venu.'],
      ['Faut-il une cuisine sur place ?', 'Pas toujours. La salle se regarde ensemble : un office, de l’eau et de l’électricité suffisent souvent. Sinon, on s’organise autrement.']];
    var faq = '<section class="bloc faq">' + titre('Les questions *qu’on pose avant.*') + '<div class="faq-l">' + FAQ.map(function (q) {
      return '<details><summary><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></summary><p>' + e(q[1]) + '</p></details>';
    }).join('') + '</div></section>';
    return tete + chemin + faq + suite(3);
  }

  /* ================= LA MAISON ================= */
  function pageMaison() {
    var tete = '<header class="page-tete">' + '<p class="kick">La maison</p>' + titre(prenom ? 'Qui reçoit : *' + prenom + '.*' : 'Qui reçoit, *et où.*', 'h1', 'h1p') + '</header>';
    var portrait = '<div class="portrait" data-revele><div class="ovale"><span>ici, votre portrait</span></div></div>';
    var mots = F.description ? '<blockquote class="ses-mots"><p>« ' + e(F.description) + ' »</p>' + (prenom ? '<cite>' + e(prenom) + ', ' + e(nom) + '</cite>' : '') + '</blockquote>' :
      '<p class="ses-mots vide-bloc">Ici, votre histoire : d’où vient votre cuisine, ce qui vous fait aimer recevoir, ce que vos invités retiennent de vos réceptions.</p>';
    var faits = '<dl class="faits"><div><dt>Depuis</dt><dd>' + (F.creation ? e(F.creation) : '<span class="vide">ici, votre année</span>') + '</dd></div>' +
      '<div><dt>L’équipe</dt><dd><span class="vide">ici, votre équipe en cuisine et en salle</span></dd></div>' +
      '<div><dt>Les produits</dt><dd><span class="vide">ici, vos producteurs et vos maisons</span></dd></div></dl>';
    var qui = '<section class="qui">' + portrait + '<div class="qui-t">' + mots + faits + '</div></section>';
    var mains = '<section class="bloc mains">' + titre('Des mains, *avant les assiettes.*') + '<div class="mains-l" data-service>' +
      fig('m-1', 'cadre r-portrait', 'Le geste', 'Des mains qui dressent une assiette') + fig('m-2', 'cadre r-paysage', 'La série', 'Des assiettes dressées en série') + fig('m-3', 'cadre r-portrait', 'Le détail', 'Un dressage à la pince') + '</div>' +
      illus(['m-1', 'm-2', 'm-3']) + '</section>';
    var com = F.communes || [];
    var secteur = '<section class="secteur"><div class="secteur-ph" data-service>' + fig('m-table', 'cadre r-large', '', 'Une salle de réception le soir', true) + '</div><div class="secteur-t"><p class="kick">Le secteur</p>' +
      '<p class="sect-ville">' + e(ville) + '</p>' + (F.dans ? '<p class="sect-dans"><em>' + e(F.dans) + '</em></p>' : '') +
      '<ul class="communes">' + (com.length ? com.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') : '<li class="vide">ici, les communes où vous servez</li>') + '</ul>' +
      '<p class="sous">Les salles, les domaines, les jardins : on se déplace là où vous recevez.</p></div></section>';
    var avis = '<section class="bloc avis">' + titre('Ils ont *reçu.*') + '<div class="avis-l">' +
      ['l’avis d’un couple de mariés', 'l’avis d’une entreprise', 'l’avis d’une famille'].map(function (a) { return '<figure class="avis-u" data-revele><span class="guill" aria-hidden="true">“</span><blockquote class="vide">Ici, ' + e(a) + '.</blockquote><figcaption>vos avis Google s’afficheront ici</figcaption></figure>'; }).join('') +
      '</div></section>';
    var coord = '<section class="bloc coord"><p class="kick">Écrire, appeler</p><p class="coord-nom">' + e(nom) + '</p><p class="coord-m">' + e(metier) + (ville ? ' à ' + e(ville) : '') + '</p><div class="coord-l">' +
      (tel ? '<a ' + telLien + '>' + e(tel) + '</a>' : '') + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') +
      (F.instagram ? '<a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') + (F.facebook ? '<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') +
      '</div></section>';
    return tete + qui + mains + secteur + avis + coord + suite(4);
  }

  /* ================= LE DEVIS ================= */
  function pageDevis() {
    var tete = '<header class="page-tete">' + '<p class="kick">Le devis</p>' + titre('Composez le menu *de votre réception.*', 'h1', 'h1p') +
      '<p class="sous">Choisissez, puis envoyez la demande par SMS ou par mail. Le devis vient ensuite.</p></header>';
    var occs = OCC.filter(function (o) { return o !== 'monde'; }).map(function (o) { return [o, OCC_T[o].k]; });
    ['mariage', 'entreprise', 'famille'].forEach(function (o) { if (!occs.some(function (x) { return x[0] === o; })) occs.push([o, OCC_T[o].k]); });
    occs.push(['anniversaire', 'Anniversaire'], ['autre', 'Autre occasion']);
    var forms = FORM.map(function (f) { return [f, FORM_T[f].n.replace(/^Le /, '').replace(/^./, function (c) { return c.toUpperCase(); })]; });
    forms.push(['?', 'Je ne sais pas encore']);
    var OPTS = [['vaisselle', 'Vaisselle et verrerie'], ['service', 'Service en salle'], ['boissons', 'Boissons et vins'], ['nappage', 'Nappage'], ['dessert', 'Pièce montée'], ['mobilier', 'Mobilier']];
    var REG = [['vegetarien', 'Végétarien'], ['sans-gluten', 'Sans gluten'], ['allergies', 'Allergies']];
    function puces(nomC, liste, type) {
      return liste.map(function (x, i) {
        return '<label class="puce"><input type="' + type + '" name="' + nomC + '" value="' + e(x[0]) + '"' + (type === 'radio' && i === 0 ? ' checked' : '') + '><span>' + e(x[1]) + '</span></label>';
      }).join('');
    }
    var form = '<form class="composer" id="composer" onsubmit="return false">' +
      '<fieldset><legend>L’occasion</legend><div class="puces">' + puces('occ', occs, 'radio') + '</div></fieldset>' +
      '<div class="duo"><label class="champ"><span>La date</span><input type="date" name="date"></label><label class="champ"><span>Le lieu</span><input type="text" name="lieu" placeholder="la commune ou la salle" autocomplete="off"></label></div>' +
      '<fieldset class="invites"><legend>Les invités</legend><div class="inv-l"><output id="inv-n">80</output><span>convives</span></div><input type="range" name="inv" min="10" max="300" step="5" value="80" aria-label="Nombre d’invités"></fieldset>' +
      '<fieldset><legend>La formule</legend><div class="puces">' + puces('form', forms, 'radio') + '</div></fieldset>' +
      '<fieldset><legend>Autour de l’assiette</legend><div class="puces">' + puces('opt', OPTS, 'checkbox') + '</div></fieldset>' +
      '<fieldset><legend>À prévoir</legend><div class="puces">' + puces('reg', REG, 'checkbox') + '</div></fieldset>' +
      '<div class="duo"><label class="champ"><span>Votre prénom</span><input type="text" name="prenom" autocomplete="given-name"></label><label class="champ"><span>Un mot</span><input type="text" name="mot" placeholder="une envie, une contrainte" autocomplete="off"></label></div>' +
      '</form>';
    var carte = '<div class="devis-carte"><div class="menu-carte vivant" aria-live="polite"><div class="mc-in"><p class="mc-maison">' + e(nom) + '</p><p class="mc-titre">Menu de réception</p>' +
      '<p class="mc-ligne mc-occ" id="v-occ"></p><p class="mc-ligne" id="v-date"></p><p class="mc-ligne" id="v-lieu"></p><p class="mc-ligne mc-inv" id="v-inv"></p>' +
      '<div class="mc-plat"><h3>La formule</h3><p id="v-form"></p><p class="mc-rep" id="v-rep"></p></div>' +
      '<div class="mc-plat"><h3>Autour de l’assiette</h3><p id="v-opt"></p></div>' +
      '<div class="mc-plat" id="v-reg-b" hidden><h3>À prévoir</h3><p id="v-reg"></p></div>' +
      '<p class="mc-prix">Prix par personne<span class="vide">établi par ' + e(nom) + ' à la lecture de ce menu</span></p>' +
      '<p class="mc-sig" id="v-sig"></p></div></div>' +
      '<div class="envoi">' + (F.mobile ? '<a class="bt or" id="env-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (F.mobile ? '' : ' or') + '" id="env-mail" href="#">Envoyer par mail</a>' : '') +
      '<button class="bt" type="button" id="env-copie">Copier le texte</button></div>' +
      '<p class="nb-envoi">Le message s’ouvre dans votre téléphone, prêt à partir : vous le relisez, vous l’envoyez. Aucun paiement.</p></div>';
    var ph = '<div class="devis-ph" data-service>' + fig('d-1', 'cadre r-large', '', 'Des verres levés à une réception', true) + '</div>';
    return tete + '<section class="devis-scene">' + form + carte + '</section>' + ph + suite(5);
  }

  /* ================= LA PAGE ================= */
  var nav = PAGES.slice(0, 5).map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('');
  var contenu = [pageAccueil(), pageReceptions(), pageCarte(), pageSoiree(), pageMaison(), pageDevis()];
  var autres = ['vos menus de mariage', 'vos plateaux repas', 'vos menus de fêtes', 'vos salles partenaires', 'la galerie de vos réceptions', 'vos avis clients'];
  var credits = F.credits || [];
  var abs = function (u) { try { return new URL(u, location.href).href; } catch (x) { return u; } };
  var LIN = abs(D + 'photos/lin-02.webp');
  var reflet = photo('h1') || photo('g1') || { s: '' };

  document.body.innerHTML =
    '<p class="apercu">' + SCEAU + '<span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil"><span class="marque-n">' + e(nom) + '</span><span class="marque-m">' + e(metier) + (ville ? ', ' + e(ville) : '') + '</span></a>' +
      '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
      '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
      '<a class="bt or bt-devis" href="#devis">Devis</a><button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu"><div class="menu-in">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + e(p[1]) + '</a>'; }).join('') +
      '</div><div class="menu-bas">' + (tel ? '<a class="bt or" ' + telLien + '>' + e(tel) + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></nav>' +
    '<div id="voile" class="voile" aria-hidden="true" style="--lin:url(' + LIN + ')"><div class="voile-toile"><div class="voile-plis"></div></div><p class="voile-nom"></p></div>' +
    '<main id="contenu">' + PAGES.map(function (p, i) { return '<div class="page" id="p-' + p[0] + '" data-page="' + p[0] + '"' + (i ? ' hidden' : '') + '>' + contenu[i] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-ph" data-service>' + fig('p-1', 'cadre r-large', '', 'Une réception le soir', true) + '</div>' +
      '<p class="pied-grand">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p>' +
      '<ul class="pied-pages">' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + e(p[1]) + '</a></li>'; }).join('') +
      autres.map(function (a) { return '<li class="plus"><a href="#devis">+ ' + e(a) + '</a></li>'; }).join('') + '</ul>' +
      '<div class="pied-bas"><div class="pied-c"><p class="pied-nom">' + e(nom) + '</p><p>' + e(metier) + (ville ? ' à ' + e(ville) : '') + '</p>' + (tel ? '<p><a ' + telLien + '>' + e(tel) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') + '</div>' +
      (credits.length ? '<p class="credits">Photos d’illustration (Pexels) : ' + credits.map(e).join(', ') + '. À remplacer par les vôtres.</p>' : '') +
      '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites</small></span></a></div></footer>' +
    '<p class="dernier">Cette maquette vous plaît ? Répondez simplement au message.</p>';

  document.body.style.setProperty('--lin', 'url(' + LIN + ')');
  document.body.style.setProperty('--reflet', 'url(' + abs(reflet.s) + ')');

  /* ================= LES MOUVEMENTS ================= */
  var lenis = null;
  if (!calme && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* les titres : chaque mot monte ; les grands textes data-mots aussi */
  $$('[data-mots]').forEach(function (p) {
    var html = p.innerHTML.replace(/ ([:;?!»])/g, ' $1').replace(/<em>(.*?)<\/em>/g, function (m, x) { return x.split(' ').map(function (w) { return '\u0001' + w + '\u0002'; }).join(' '); });
    p.innerHTML = html.split(' ').map(function (w, k) {
      var it = w.indexOf('\u0001') >= 0; w = w.replace(/[\u0001\u0002]/g, '');
      return '<span class="m"><span style="--i:' + Math.min(k, 30) + '">' + (it ? '<em>' + w + '</em>' : w) + '</span></span>';
    }).join(' ');
    p.classList.add('titre');
  });

  /* le service : une vigie par groupe, les photos se posent une à une */
  var vigie = new IntersectionObserver(function (ent) {
    ent.forEach(function (x) {
      if (!x.isIntersecting) return;
      var el = x.target;
      vigie.unobserve(el);
      if (el.hasAttribute('data-service')) {
        el.classList.add('pose');
        $$('.servi', el).forEach(function (f, i) { f.style.transitionDelay = (calme ? 0 : i * 170) + 'ms'; f.classList.add('pose'); });
      } else el.classList.add('pose');
    });
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
  function guetter(racine) {
    $$('[data-service], .titre, [data-revele], .servi:not([data-service] .servi)', racine).forEach(function (el) { if (!el.classList.contains('pose')) vigie.observe(el); });
  }

  /* les pages et le voile de nappe */
  var voile = $('#voile'), courante = 'accueil', enCours = false, piedGuette = false;
  function montrer(id, ancre) {
    $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
    $$('[data-p]').forEach(function (a) { a.classList.toggle('actif', a.getAttribute('data-p') === id); if (a.getAttribute('data-p') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id;
    enHaut();
    var pg = $('#p-' + id);
    // les photos et titres de la page reprennent leur service à chaque visite
    $$('.pose', pg).forEach(function (x) { x.classList.remove('pose'); x.style.transitionDelay = ''; });
    if (!piedGuette) { piedGuette = true; requestAnimationFrame(function () { guetter($('.pied')); }); }
    requestAnimationFrame(function () {
      guetter(pg);
      if (ancre) {
        var c = $('#' + ancre);
        if (c) { var y = c.getBoundingClientRect().top + scrollY - 90; if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo(0, y); }
      }
    });
    if (id === 'devis') majDevis();
  }
  function aller(id, ancre) {
    if (!$('#p-' + id)) id = 'accueil';
    fermerMenu();
    if (history.replaceState) history.replaceState(null, '', '#' + id);
    if (id === courante && !ancre) { if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0); return; }
    if (id === courante && ancre) { montrerAncre(ancre); return; }
    var nomP = (PAGES.filter(function (p) { return p[0] === id; })[0] || ['', ''])[1];
    if (calme || !voile.animate || enCours) { montrer(id, ancre); return; }
    enCours = true;
    $('.voile-nom', voile).textContent = nom; // 10/12 : le nom de la maison, plus le mot de l'onglet qu'on vient de lire
    voile.classList.add('passe');
    var a = voile.animate([{ transform: 'translate3d(104%,0,0) skewX(-7deg)' }, { transform: 'translate3d(0,0,0) skewX(0deg)' }], { duration: 620, easing: 'cubic-bezier(.65,.05,.36,1)', fill: 'forwards' });
    a.onfinish = function () {
      montrer(id, ancre);
      setTimeout(function () {
        var b = voile.animate([{ transform: 'translate3d(0,0,0) skewX(0deg)' }, { transform: 'translate3d(-104%,0,0) skewX(7deg)' }], { duration: 680, easing: 'cubic-bezier(.65,.05,.36,1)', fill: 'forwards' });
        b.onfinish = function () { voile.classList.remove('passe'); a.cancel(); b.cancel(); enCours = false; };
      }, 220);
    };
  }
  function montrerAncre(ancre) { var c = $('#' + ancre); if (!c) return; var y = c.getBoundingClientRect().top + scrollY - 90; if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo(0, y); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!id || !$('#p-' + id)) return;
    ev.preventDefault();
    if (a.hasAttribute('data-occ')) choisirOcc(a.getAttribute('data-occ'));
    aller(id, a.getAttribute('data-vers'));
  });
  window.addEventListener('hashchange', function () { var id = location.hash.slice(1); if ($('#p-' + id) && id !== courante) aller(id); });

  /* le menu du téléphone */
  var btMenu = $('#bt-menu'), menu = $('#menu');
  function fermerMenu() { menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); btMenu.textContent = 'Menu'; if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    var o = !menu.classList.contains('ouvert');
    menu.classList.toggle('ouvert', o); btMenu.setAttribute('aria-expanded', o ? 'true' : 'false'); btMenu.textContent = o ? 'Fermer' : 'Menu';
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && menu.classList.contains('ouvert')) fermerMenu(); });

  /* l'en-tête se resserre une fois qu'on a quitté le haut (une seule classe, posée par une vigie) */
  var sentinelle = document.createElement('div'); sentinelle.className = 'sentinelle'; document.body.insertBefore(sentinelle, document.body.firstChild);
  new IntersectionObserver(function (x) { H.classList.toggle('defile', !x[0].isIntersecting); }).observe(sentinelle);

  /* les cloches de la carte */
  $$('.cl-bt').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', o ? 'true' : 'false');
      b.parentNode.classList.toggle('ouverte', o);
    });
  });

  /* ================= le devis qui se compose ================= */
  var fo = $('#composer');
  function val(n) { var x = fo.querySelector('[name="' + n + '"]:checked'); return x ? x.value : ''; }
  function lib(n, v) { var x = fo.querySelector('[name="' + n + '"][value="' + v + '"]'); return x ? x.nextElementSibling.textContent : ''; }
  function coches(n) { return $$('[name="' + n + '"]:checked', fo).map(function (x) { return x.nextElementSibling.textContent; }); }
  function choisirOcc(o) { var x = fo.querySelector('[name="occ"][value="' + o + '"]'); if (x) { x.checked = true; } }
  var precedent = {};
  function poser(id, txt) {
    var el = $('#' + id);
    if (!el) return;
    if (precedent[id] === txt) return;
    precedent[id] = txt;
    el.textContent = txt;
    el.classList.remove('encre'); void el.offsetWidth; el.classList.add('encre');
  }
  var message = '';
  function majDevis() {
    var occ = val('occ'), occL = lib('occ', occ);
    var d = fo.date.value, dateTxt = '';
    if (d) { var dd = new Date(d + 'T12:00:00'); if (!isNaN(dd)) dateTxt = dd.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
    var lieu = fo.lieu.value.trim(), n = +fo.inv.value;
    $('#inv-n').textContent = n;
    var f = val('form'), fL = lib('form', f);
    var opts = coches('opt'), regs = coches('reg');
    var pr = fo.prenom.value.trim(), mot = fo.mot.value.trim();
    poser('v-occ', occL);
    poser('v-date', dateTxt ? 'le ' + dateTxt : 'à une date à fixer');
    poser('v-lieu', lieu ? 'à ' + lieu : (ville ? 'du côté de ' + ville : ''));
    poser('v-inv', 'pour ' + n + ' convives');
    poser('v-form', f === '?' ? 'à choisir ensemble' : fL);
    var rep = f === 'cocktail' ? 'environ ' + (n * 18).toLocaleString('fr-FR') + ' pièces, en comptant 18 par personne pour un dînatoire' :
      f === 'repas-servi' ? 'en usage, ' + Math.max(1, Math.ceil(n / 22)) + ' personne' + (Math.ceil(n / 22) > 1 ? 's' : '') + ' en salle pour ' + n + ' convives' :
      f === 'buffet' || f === 'buffet-froid' ? 'un buffet pensé pour ' + n + ', renouvelé pendant le service' : '';
    poser('v-rep', rep);
    poser('v-opt', opts.length ? opts.map(function (o, i) { return i ? o.charAt(0).toLowerCase() + o.slice(1) : o; }).join(', ') : 'rien de plus pour l’instant');
    $('#v-reg-b').hidden = !regs.length;
    poser('v-reg', regs.join(', '));
    poser('v-sig', pr ? 'Demande de ' + pr : '');
    var ART = { mariage: 'un mariage', entreprise: 'une réception d’entreprise', famille: 'une fête de famille', anniversaire: 'un anniversaire', autre: 'une réception' };
    message = 'Bonjour, je prépare ' + (ART[occ] || 'une réception') + (dateTxt ? ' le ' + dateTxt : '') + (lieu ? ' à ' + lieu : '') + ', pour environ ' + n + ' invités. ' +
      'Formule : ' + (f === '?' ? 'à choisir ensemble' : fL.toLowerCase()) + '. ' + (opts.length ? 'Autour de l’assiette : ' + opts.join(', ').toLowerCase() + '. ' : '') +
      (regs.length ? 'À prévoir : ' + regs.join(', ').toLowerCase() + '. ' : '') + (mot ? mot + ' ' : '') + 'Pouvez-vous me préparer un devis ? Merci' + (pr ? ', ' + pr : '') + '.';
    var sms = $('#env-sms'), mail = $('#env-mail');
    if (sms) sms.href = 'sms:' + F.mobile.replace(/[^0-9+]/g, '') + '?&body=' + encodeURIComponent(message);
    if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de devis : ' + occL + (dateTxt ? ', ' + dateTxt : '')) + '&body=' + encodeURIComponent(message);
  }
  fo.addEventListener('input', majDevis);
  fo.addEventListener('change', majDevis);
  $('#env-copie').addEventListener('click', function () {
    var b = this;
    var fini = function () { b.textContent = 'Texte copié'; setTimeout(function () { b.textContent = 'Copier le texte'; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(message).then(fini, fini); else fini();
  });
  majDevis();

  /* ---------------- Ouverture : la cloche se soulève, l'assiette se pose à sa place dans l'accueil ----------------
     html.ouverture (posée par la page) : sur le fond du site, la première assiette de l'accueil (sa vraie photo, sa
     porcelaine au filet d'or) attend sous une cloche d'argent, vue de côté sur la table ; une lueur dorée monte et un filet
     d'or se trace pendant le chargement. Puis la cloche se soulève et s'en va (le geste de « Soulevez les cloches »),
     l'assiette se redresse et se pose exactement à sa place ; le texte de l'accueil monte, les autres photos sont servies,
     l'en-tête arrive. Il attend les polices et la photo de l'assiette (0,8 s au moins, 2,5 s au plus).
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms).
     Au téléphone, si la place de l'assiette est sous l'écran, elle se pose en bas de l'écran, sur la table de l'accueil,
     et n'y descend qu'au défilement (épingle). Rien ne part vers le bas de l'écran. */
  // Épingle (ouverture au téléphone) : si la place d'un élément de l'accueil est sous l'écran, il se pose en bas de l'écran,
  // dans son cadre (un peu réduit s'il n'y tient pas entier), et ne rejoint sa place, à sa taille, qu'au fil du défilement
  // (animation liée au défilement, sans saccade ; à défaut, au fil des évènements de défilement). Rendu si la largeur change.
  function epingle(el, cadre) {
    var dy = 0, k = 1, D = 1, lache = false, larg = innerWidth;
    var defil = window.CSS && CSS.supports && CSS.supports('animation-timeline', 'scroll()');
    function poser(y, s) {
      el.style.translate = y ? '0 ' + y.toFixed(1) + 'px' : '';
      el.style.scale = s < 1 ? s.toFixed(4) : '';
      el.style.transformOrigin = s < 1 ? '50% 0' : '';
    }
    function suivre() { var f = Math.min(1, (window.scrollY || 0) / D); poser(dy * (1 - f), k + (1 - k) * f); }
    function taille() {
      if (Math.abs(innerWidth - larg) < 3) return;
      dy = 0; k = 1; el.classList.remove('epingle'); poser(0, 1);
      removeEventListener('scroll', suivre); removeEventListener('resize', taille);
    }
    return {
      caler: function () {
        if (!el || lache) return;
        var vh = innerHeight, m = Math.max(14, vh * .025), r = el.getBoundingClientRect(), h = r.height / k, nat = r.top - dy;
        var haut = cadre ? cadre.getBoundingClientRect().top + 10 : 0, y = 0, s = 1;
        if (nat + h > vh - m) {
          s = Math.max(.5, Math.min(1, (vh - m - haut) / h));
          y = Math.min(0, Math.max(haut, vh - m - h * s) - nat);
          if (!y) s = 1;
        }
        // la distance de défilement sur laquelle il rejoint sa place : jusqu'à ce que sa place soit entière à l'écran
        D = Math.max(1, -y, nat + h - (vh - m));
        if (Math.abs(y - dy) < .5 && Math.abs(s - k) < .002) return;
        dy = y; k = s; poser(dy, k);
      },
      lacher: function () {
        if (!el || lache) return; lache = true;
        if (!dy) return;
        if (defil) {
          el.style.setProperty('--epi-dy', dy.toFixed(1) + 'px'); el.style.setProperty('--epi-s', k.toFixed(4));
          el.style.setProperty('--epi-d', D.toFixed(1) + 'px'); el.classList.add('epingle');
        } else addEventListener('scroll', suivre, { passive: true });
        addEventListener('resize', taille);
      }
    };
  }
  var depart = (location.hash || '').slice(1);
  if (!$('#p-' + depart)) depart = 'accueil';
  if (depart !== 'accueil') H.classList.remove('ouverture');
  montrer(depart);
  window.OUVERTURE = (function () {
    if (!H.classList.contains('ouverture')) return null;
    var hero = $('#p-accueil .hero'), cible = hero && $('.hero-table .assiette:not(.petite)', hero), cPh = cible && $('.ph', cible), cImg = cible && $('img', cible);
    if (!cImg) { H.classList.remove('ouverture'); return null; }
    cible.classList.add('ouv-cible');
    var epi = epingle(cible.closest('.hero-assiettes') || cible, $('.hero-table', hero));
    var TL = 1300, TT = 1100, MAX = 2500;
    var ov = document.createElement('div'); ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="ouv-lueur"></div><div class="ouv-assiette"><span class="porcelaine"><img src="' + cImg.getAttribute('src') + '" alt=""></span></div>' +
      '<div class="ouv-table">' + cloche() + '</div><i class="ouv-filet"></i>';
    document.body.appendChild(ov);
    var ecl = $$('.cl-eclat', ov), plat = $('.ouv-assiette', ov), table = $('.ouv-table', ov), cl = $('.cloche', ov), lueur = $('.ouv-lueur', ov), filet = $('.ouv-filet', ov);
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now();
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var doux = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var lerp = function (a, b, x) { return a + (b - a) * x; };
    cImg.loading = 'eager';
    var attentes = [document.fonts && document.fonts.ready ? document.fonts.ready : null, cImg.decode ? cImg.decode().catch(function () {}) : null];
    Promise.all(attentes).then(function () { pret = true; });
    function dessine(t) {
      epi.caler();
      var vw = innerWidth, vh = innerHeight;
      // la table du chargement : la même géométrie que les stations « Soulevez les cloches » (assiette couchée, cloche posée)
      var Wt = Math.min(vw * .78, vh * .62, 430), Ht = Wt * .625, tl = (vw - Wt) / 2, tb = vh * .5 + Ht * .42;
      var a = .3 + .7 * doux(dans(0, 380, t));
      table.style.width = Wt.toFixed(1) + 'px'; table.style.height = Ht.toFixed(1) + 'px';
      // la cloche : posée, un petit frémissement à la fin du chargement, puis elle se soulève et s'en va
      var lv = dans(TL - 140, TL + TT * .62, t), fr = Math.sin(dans(TL * .78, TL, t) * Math.PI);
      var cx = 24 * doux(lv) * (lv > 0 ? 1 : 0), cyv = -3 * fr - 150 * Math.pow(lv, 1.6), rot = -1 * fr + 16 * Math.pow(lv, 1.4);
      table.style.transform = 'translate(' + tl.toFixed(1) + 'px,' + (tb - Ht + 14 * (1 - a)).toFixed(1) + 'px)';
      table.style.opacity = a.toFixed(3);
      cl.style.transform = 'translate3d(' + cx.toFixed(2) + '%,' + cyv.toFixed(2) + '%,0) rotate(' + rot.toFixed(2) + 'deg)';
      cl.style.opacity = (1 - dans(TL + TT * .25, TL + TT * .6, t)).toFixed(3);
      // un reflet de lumière glisse sur l'argent pendant le chargement
      var g = ease(dans(60, TL * .9, t));
      ecl[0].style.left = lerp(4, 70, g).toFixed(2) + '%'; ecl[1].style.left = lerp(30, 88, g).toFixed(2) + '%';
      // l'assiette : couchée sur la table, puis elle se redresse et se pose sur la sienne
      var o = ease(dans(TL + TT * .1, TL + TT * .9, t)), R = cPh.getBoundingClientRect();
      // 10/12 : au téléphone l'assiette dépasse un peu de la cloche (son marli et son filet d'or se devinent avant le lever)
      var telOuv = vw < 820, s0 = Wt * (telOuv ? 1.1 : .82), x0 = tl + (Wt - s0) / 2, y0 = tb + Ht * .31 - Wt * .41 - s0 / 2 + 14 * (1 - a);
      var L = lerp(x0, R.left, o), T = lerp(y0, R.top, o), S = lerp(s0, R.width, o);
      plat.style.width = plat.style.height = S.toFixed(1) + 'px';
      plat.style.transform = 'translate(' + L.toFixed(1) + 'px,' + T.toFixed(1) + 'px) perspective(800px) rotateX(' + (67 * (1 - o)).toFixed(2) + 'deg)';
      // l'assiette reste cachée sous la cloche jusqu'à ce qu'elle se soulève
      plat.style.opacity = (telOuv ? a * (.92 + .08 * dans(TL - 140, TL, t)) : dans(TL - 140, TL, t)).toFixed(3);
      // la lueur dorée sous la cloche, et le filet d'or qui se trace avec le chargement
      lueur.style.transform = 'translate(' + (vw / 2).toFixed(1) + 'px,' + (tb - Ht * .4).toFixed(1) + 'px) translate(-50%,-50%)';
      lueur.style.width = (Wt * 1.7).toFixed(1) + 'px'; lueur.style.height = (Ht * 1.5).toFixed(1) + 'px';
      lueur.style.opacity = (dans(150, TL * .8, t) * (1 - dans(TL + TT * .3, TL + TT * .8, t))).toFixed(3);
      var fw = Wt * .5;
      filet.style.width = fw.toFixed(1) + 'px';
      filet.style.transform = 'translate(' + ((vw - fw) / 2).toFixed(1) + 'px,' + (tb + Ht * .36).toFixed(1) + 'px) scaleX(' + doux(dans(120, TL * .93, t)).toFixed(3) + ')';
      filet.style.opacity = (1 - dans(TL, TL + 260, t)).toFixed(3);
    }
    function ouvrir() { if (ouvert) return; ouvert = true; H.classList.remove('ouverture'); H.classList.add('ouvre', 'servir'); }
    function finir() {
      if (fin) return; fin = true;
      H.classList.remove('ouverture', 'ouvre');
      cible.classList.remove('ouv-cible');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      epi.lacher();
      if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // la cloche reste posée tant que la photo et les polices ne sont pas prêtes (2,5 s au plus)
      if (!pret && now - debut < MAX - TT && t + dt > TL * .76) t = TL * .76; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; pret = true; t = ms;
      if (t >= TL) {
        ouvrir(); getComputedStyle(document.body).opacity;
        (document.getAnimations ? document.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = Math.min(t - TL, 5000); } catch (x) {} });
      }
      dessine(Math.min(t, TL + TT - 1));
      return t;
    }
    if (lenis) lenis.stop();
    ov.addEventListener('click', function () { if (t < TL) t = TL; });
    var mImg = location.search.match(/[?&]image=(\d+)/);
    dessine(0);
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (!window.OUVERTURE) H.classList.add('servir');
})();

/* 10/12 : les questions (details) s'ouvrent et se ferment en glissant, jamais d'un coup ; et les « ? : ! ; » ne partent
   jamais seuls à la ligne (espace insécable fine avant, comme dans un livre). */
(function () {
  var calme = /[?&]calme=1/.test(location.search);
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || calme || !s.parentElement.animate) return;
    var d = s.parentElement;
    ev.preventDefault();
    var ouvrir = !(d.open && !d._ferme);
    if (d._anim) d._anim.cancel();
    var h0 = d.getBoundingClientRect().height;
    d.open = true; d._ferme = !ouvrir;
    var hPlein = d.scrollHeight + (d.offsetHeight - d.clientHeight);
    var hFerme = s.getBoundingClientRect().height + (d.offsetHeight - d.clientHeight);
    var h1 = ouvrir ? hPlein : hFerme;
    d.style.overflow = 'hidden';
    var a = d._anim = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: Math.min(820, 380 + Math.abs(h1 - h0) * 1.4), easing: 'cubic-bezier(.22,1,.36,1)' });
    a.onfinish = function () { d._anim = null; d.style.overflow = ''; if (!ouvrir) d.open = false; d._ferme = false; };
    a.oncancel = function () { d.style.overflow = ''; };
  }, true);
  var RE = /([^\s\u00a0\u202f]) ([?!:;\u00bb])|(\u00ab) |^ ([?!:;\u00bb])/g;
  function fixer(n) {
    var tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), t;
    while ((t = tw.nextNode())) {
      var p = t.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
      var v = t.nodeValue; if (v.indexOf(' ') < 0) continue;
      var w = v.replace(RE, function (m, a, b, c, d) { return d ? '\u202f' + d : c ? c + '\u202f' : a + '\u202f' + b; });
      if (w !== v) t.nodeValue = w;
    }
  }
  function lancer() {
    fixer(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') { if (m.target.parentNode) fixer(m.target.parentNode); } else m.addedNodes.forEach(function (x) { if (x.nodeType === 1 || x.nodeType === 3) fixer(x.nodeType === 3 ? x.parentNode || document.body : x); }); }); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer); else lancer();
})();
