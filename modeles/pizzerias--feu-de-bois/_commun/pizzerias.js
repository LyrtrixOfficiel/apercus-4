/* Famille « Pizzerias et camions pizza », DA « Feu de bois » (pizzerias--feu-de-bois, 02/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Le site est la bouche du four : une braise s'allume et la bouche s'ouvre sur le site, l'air chaud ondule par
   bouffées au-dessus des photos, une pizza tourne sur la pelle, les photos sortent du four en arrivant, et la carte
   compose une commande dont le ticket s'imprime, puis part par SMS ou appel depuis le téléphone du visiteur.
   Trois types (FICHE.type) : pizzeria (salle et à emporter), emporter (à emporter, livraison), camion.
   Script classique (sans module) : la page s'ouvre aussi depuis le disque en file://. Ne lit jamais
   prefers-reduced-motion : tout bouge toujours, sauf avec ?calme=1 (classe calme sur html).
   ?sansbonjour saute le chargement, ?image=N le fige à N ms (captures image par image). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(location.search);

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function a(l, t, cls, ext) { return '<a class="' + (cls || '') + '" href="' + e(l) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>'; }

  var TYPE = /^(pizzeria|emporter|camion)$/.test(F.type) ? F.type : 'pizzeria';
  H.classList.add('t-' + TYPE);
  var PRESTA = F.prestations || [];
  function a_(p) { return PRESTA.indexOf(p) >= 0; }
  var BOIS = a_('four-a-bois');
  var LIVRE = a_('livraison');
  var SALLE = TYPE === 'pizzeria' || a_('sur-place');
  var NOM = F.nom || 'Votre pizzeria';
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var METIER = {
    pizzeria: 'Pizzeria' + (BOIS ? ' au feu de bois' : ''),
    emporter: 'Pizzas à emporter' + (LIVRE ? ' et en livraison' : ''),
    camion: 'Camion pizza' + (BOIS ? ' au feu de bois' : '')
  }[TYPE];
  var MOT = { pizzeria: ['Pizzeria'], emporter: LIVRE ? ['Pizzas', 'à emporter'] : ['Pizzas', 'à emporter'], camion: ['Camion', 'pizza'] }[TYPE];

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------- téléphone ---------- */
  var TEL_N = F.mobile || F.fixe || '';
  function intl(n) { n = String(n).replace(/[^0-9+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var TEL = TEL_N ? 'tel:' + intl(TEL_N) : '';
  var SMS_OK = !!F.mobile;
  function smsLien(corps) { return 'sms:' + intl(F.mobile) + '?&body=' + encodeURIComponent(corps); }

  /* ---------- photos : celles du prospect d'abord, puis les photos d'illustration ---------- */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();
  var PRISES = {};
  function prendrePro(slot, paysage) {
    if (!PRO.length) return null;
    var k = -1;
    for (var i = 0; i < PRO.length; i++) if (!paysage || PRO[i].l >= PRO[i].h * 1.15) { k = i; break; }
    if (k < 0) return null;
    PRISES[slot] = PRO.splice(k, 1)[0]; return PRISES[slot];
  }
  if (F.disposition !== 'c') prendrePro('heros', true); else prendrePro('sortie', true);
  if (TYPE === 'camion') prendrePro('camion', true);
  if (SALLE) prendrePro('salle-1', false);
  var MUR_PRO = PRO.splice(0, 12);
  var CAD = F.cad || {};
  function src(k) { return '../_commun/photos/' + k; }
  function img(cle, cls, alt, tailles) {
    var p = PRISES[cle];
    if (p) return '<img class="' + (cls || '') + '" src="' + e(p.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '" decoding="async" loading="lazy" width="' + (p.l || 1200) + '" height="' + (p.h || 800) + '">';
    var k = PH[cle] || cle;
    if (!k) return '';
    var st = CAD[k] ? ' style="object-position:' + CAD[k] + '"' : '';
    return '<img class="' + (cls || '') + '" src="' + src(k) + '.webp" srcset="' + src(k) + '-800.webp 800w, ' + src(k) + '.webp 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '" decoding="async" loading="lazy"' + st + '>';
  }
  function estPro(cle) { return !!PRISES[cle]; }
  function illus(cle) { return estPro(cle) ? '' : '<small class="illus">Photo d’illustration</small>'; }
  // une photo qui « sort du four » en arrivant ; air : l'air chaud qui ondule au-dessus, par bouffées
  function ph(cle, cls, alt, tailles, air) {
    return '<figure class="ph ' + (cls || '') + (air ? ' chaud' : '') + '">' + img(cle, 'ph-i', alt, tailles) +
      (air ? '<span class="air" aria-hidden="true">' + img(cle, 'ph-a', '', tailles) + '</span>' : '') + illus(cle) + '</figure>';
  }
  function rond(cls) {
    var k = PH.rond || 'rond-01';
    return '<img class="' + (cls || '') + '" src="' + src(k) + (innerWidth < 700 ? '-800' : '') + '.webp" alt="Une pizza entière, vue de dessus" decoding="async" draggable="false">';
  }
  function pelle(id) {
    return '<div class="pelle" id="' + id + '" role="img" aria-label="Une pizza qui tourne sur une pelle en bois">' +
      '<div class="pelle-bois" style="background-image:url(' + src(PH.bois || 'bois-02') + '-800.webp)"></div>' +
      '<div class="pelle-ombre"></div><div class="pelle-rond" tabindex="0" aria-label="Tourner la pizza (flèches du clavier)">' + rond('pelle-pz') + '</div></div>';
  }

  /* ---------- horaires ---------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  var HOR = F.horaires || null;
  function creneaux(t) {
    var r = [], re = /(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:à|-|a)\s*(\d{1,2})\s*[h:]?\s*(\d{2})?/g, m;
    while ((m = re.exec(t || ''))) { var d = +m[1] * 60 + (+m[2] || 0), f = +m[3] * 60 + (+m[4] || 0); if (f <= d) f += 24 * 60; r.push([d, f]); }
    return r;
  }
  function hm(min) { min = min % (24 * 60); var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  var MAINTENANT = new Date();
  var JOUR = MAINTENANT.getDay();
  function horaireDu(j) { return HOR ? (HOR[JOURS[j]] || '') : null; }
  function statut() {
    if (!HOR) return null;
    var t = MAINTENANT.getHours() * 60 + MAINTENANT.getMinutes();
    var cr = creneaux(horaireDu(JOUR));
    for (var i = 0; i < cr.length; i++) {
      if (t >= cr[i][0] && t < cr[i][1]) return { ouvert: true, txt: 'Ouvert maintenant, jusqu’à ' + hm(cr[i][1]) };
      if (t < cr[i][0]) return { ouvert: false, txt: (i === 0 ? 'Aujourd’hui' : 'Ce soir') + ', ouverture à ' + hm(cr[i][0]) };
    }
    for (var k = 1; k <= 7; k++) {
      var j = (JOUR + k) % 7, c = creneaux(horaireDu(j));
      if (c.length) return { ouvert: false, txt: 'Fermé pour aujourd’hui. Réouverture ' + (k === 1 ? 'demain' : JOURS[j]) + ' à ' + hm(c[0][0]) };
    }
    return null;
  }
  var EMPL = (F.emplacements || []).filter(function (x) { return x && x.jour; });
  function emplDu(j) { return EMPL.filter(function (x) { return String(x.jour).toLowerCase() === JOURS[j]; }); }

  /* ---------- la carte ---------- */
  var CARTE = F.carte || {};
  var VRAIE = !!(CARTE.pizzas && CARTE.pizzas.length);
  var EXEMPLES = [
    { nom: 'Margherita', base: 'tomate', ingredients: 'Tomate, mozzarella, basilic frais, huile d’olive' },
    { nom: 'Regina', base: 'tomate', ingredients: 'Tomate, mozzarella, jambon, champignons' },
    { nom: 'Napolitaine', base: 'tomate', ingredients: 'Tomate, mozzarella, anchois, câpres, olives' },
    { nom: 'Diavola', base: 'tomate', ingredients: 'Tomate, mozzarella, salami piquant' },
    { nom: 'Végétarienne', base: 'tomate', ingredients: 'Tomate, mozzarella, légumes grillés' },
    { nom: 'Quatre fromages', base: 'creme', ingredients: 'Crème, mozzarella, chèvre, gorgonzola, parmesan' },
    { nom: 'Chèvre miel', base: 'creme', ingredients: 'Crème, chèvre, miel, noix, roquette' },
    { nom: 'Calzone', base: 'tomate', ingredients: 'En chausson : tomate, mozzarella, jambon, œuf' }
  ];
  var PIZZAS = (VRAIE ? CARTE.pizzas : EXEMPLES).map(function (p, i) {
    var lp = (Array.isArray(p.prix) ? p.prix : [p.prix]).map(function (x) { var v = parseFloat(String(x || '').replace('€', '').replace(',', '.')); return isNaN(v) ? null : v; });
    return { i: i, nom: p.nom || 'Pizza', base: p.base === 'creme' || p.base === 'blanche' ? 'creme' : 'tomate', ing: p.ingredients || '', prix: lp[0], prixT: lp };
  });
  var TAILLES = (CARTE.tailles && CARTE.tailles.length) ? CARTE.tailles.slice(0, 3) : ['Moyenne', 'Grande'];
  var TAILLES_VRAIES = !!(CARTE.tailles && CARTE.tailles.length);
  var INGR = CARTE.ingredients && CARTE.ingredients.length ? [['Vos ingrédients', CARTE.ingredients]] : [
    ['Fromages', ['Mozzarella', 'Chèvre', 'Gorgonzola', 'Parmesan', 'Burrata']],
    ['Charcuterie', ['Jambon', 'Jambon cru', 'Chorizo', 'Salami piquant', 'Lardons', 'Anchois']],
    ['Le jardin', ['Champignons', 'Olives', 'Oignons', 'Poivrons', 'Tomates cerises', 'Roquette', 'Basilic']],
    ['Pour finir', ['Œuf', 'Miel', 'Câpres', 'Huile pimentée']]
  ];
  function euros(v) { return v.toFixed(2).replace('.', ',') + ' €'; }

  /* ---------- pages ---------- */
  var PAGES = {
    pizzeria: [['four', 'Le four'], ['carte', 'La carte'], ['salle', 'La salle'], ['feu', 'La pâte et le feu'], ['venir', 'Venir']],
    emporter: [['four', 'Le four'], ['carte', 'La carte'], ['livraison', LIVRE ? 'Livraison' : 'À emporter'], ['feu', 'La pâte et le feu'], ['venir', 'Venir']],
    camion: [['four', 'Le four'], ['carte', 'La carte'], ['semaine', 'Cette semaine'], ['feu', 'La pâte et le feu'], ['venir', 'Contact']]
  }[TYPE];
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });

  function titreMots(t, cls) {
    t = t.replace(/ ([?!:;])/g, ' $1');
    return '<span class="tm ' + (cls || '') + '">' + t.split(' ').map(function (m, i) { return '<span class="m" style="--i:' + i + '"><span>' + m + '</span></span>'; }).join(' ') + '</span>';
  }
  function bouton(lien, txt, cls, attrs) { return '<a class="bt ' + (cls || '') + '" href="' + e(lien) + '"' + (attrs || '') + '>' + txt + '</a>'; }
  var BT_APPEL = TEL ? bouton(TEL, 'Appeler le ' + e(TEL_N), 'bt-creux') : '';

  /* ---------- en-tête ---------- */
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var tete =
    '<p class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<header class="tete" id="tete"><a class="logo" href="#four" data-p="four"><b>' + e(NOM) + '</b><small>' + e(METIER) + (VILLE ? ', ' + e(VILLE) : '') + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<a class="bt bt-plein bt-cmd" href="#carte" data-p="carte">Commander</a>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a>' +
    '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu"><span></span><span></span><b>Menu</b></button></header>' +
    '<div class="menu" id="menu" hidden><nav aria-label="Pages">' + PAGES.map(function (p, i) {
      return '<a href="#' + p[0] + '" data-p="' + p[0] + '" style="--i:' + i + '">' + p[1] + '</a>';
    }).join('') + '</nav>' + (TEL ? '<a class="menu-tel" href="' + TEL + '">' + e(TEL_N) + '</a>' : '') +
    '<a class="kz kz-menu" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div>';

  /* ---------- page 1 : le four (accueil) ---------- */
  var ST = statut();
  function ceSoir() {
    if (TYPE === 'camion') {
      var auj = emplDu(JOUR);
      if (auj.length) return '<b>Aujourd’hui</b> ' + auj.map(function (x) { return e(x.lieu || '') + (x.ville ? ', ' + e(x.ville) : '') + (x.heures ? ', ' + e(x.heures) : ''); }).join(' puis ');
      if (EMPL.length) return '<b>Aujourd’hui</b> le camion se repose. ' + a('#semaine', 'Voir la semaine', 'lien');
      return '<b>Ce soir</b> ' + ici('ici, la place où le camion vous attend ce soir');
    }
    if (ST) return '<b class="' + (ST.ouvert ? 'ouvert' : '') + '">' + (ST.ouvert ? 'Le four est allumé' : 'Le four se repose') + '</b> ' + e(ST.txt);
    return '<b>Ce soir</b> ' + ici('ici, vos horaires du jour, calculés à chaque visite');
  }
  var CHAPO = {
    pizzeria: 'Des pizzas qui sortent du four sous vos yeux. On vous attend à table, ou au comptoir pour emporter.',
    emporter: LIVRE ? 'Vous choisissez, elle part au four, et elle arrive chez vous encore brûlante. Ou vous passez la prendre.' : 'Vous choisissez, elle part au four, vous passez la prendre encore brûlante.',
    camion: 'Le camion s’installe, le four chauffe, et les pizzas sortent devant vous. Il ne reste qu’à choisir.'
  }[TYPE];
  var ou = TYPE === 'camion' ? (VILLE ? VILLE + ' et alentours' : '') : (F.adresse || VILLE);
  var heroBoutons = '<div class="hb">' + bouton('#carte', 'Composer ma commande', 'bt-plein', ' data-p="carte"') +
    (TYPE === 'camion' ? bouton('#semaine', 'Où est le camion ?', 'bt-creux', ' data-p="semaine"') : BT_APPEL) + '</div>';
  var heroTexte = '<div class="h-txt"><p class="h-kick"><span>' + e(METIER) + '</span>' + (ou ? '<span class="h-ou">' + e(ou) + '</span>' : '') + '</p>' +
    '<h1 class="h-nom ajuste">' + titreMots(NOM) + '</h1><p class="h-chapo">' + CHAPO + '</p>' + heroBoutons + '</div>';
  var bandeSoir = '<p class="soir"><i class="voyant' + (ST && ST.ouvert ? ' on' : '') + '" aria-hidden="true"></i>' + ceSoir() + '</p>';
  var DISP = /^[abc]$/.test(F.disposition) ? F.disposition : 'a';
  var heros;
  if (DISP === 'a') {
    heros = '<section class="heros h-a">' + ph('heros', 'h-ph', 'Une pizza qui sort du four', '100vw', true) + '<div class="h-voile"></div>' + heroTexte + bandeSoir + '</section>';
  } else if (DISP === 'b') {
    heros = '<section class="heros h-b"><div class="h-enseigne"><p class="h-mot">' + MOT.map(function (m) { return '<span class="ajuste-l">' + e(m) + '</span>'; }).join('') + '</p>' +
      '<p class="h-nomb">' + e(NOM) + '</p><p class="h-ville">' + e(ou || '') + '</p><p class="h-chapo">' + CHAPO + '</p>' + heroBoutons + '</div>' +
      '<div class="h-arche"><div class="arche">' + ph('heros', 'h-ph', 'La bouche du four', '(max-width: 900px) 100vw, 55vw', true) + '</div><i class="arche-bord" aria-hidden="true"></i></div>' + bandeSoir + '</section>';
  } else {
    heros = '<section class="heros h-c"><div class="h-farine" aria-hidden="true"></div>' + heroTexte + '<div class="h-pelle"><div class="h-four" aria-hidden="true"><div class="h-four-ph" style="background-image:url(' + src(PH.bouche || 'four-04') + '-800.webp)"></div><small class="illus">Photo d’illustration</small></div>' + pelle('pelle-h') +
      '<p class="pelle-note">Tournez-la du doigt : dans le four, on la tourne pour qu’elle cuise partout.</p></div>' + bandeSoir + '</section>';
  }

  // les trois pizzas mises en avant (les trois premières de la carte)
  function troisNoms() {
    return PIZZAS.slice(0, 3).map(function (p, i) {
      return '<li style="--i:' + i + '"><b>' + e(p.nom) + '</b><span>' + e(p.ing) + '</span>' + (p.prix != null ? '<em>' + euros(p.prix) + '</em>' : '') + '</li>';
    }).join('');
  }
  var sortie = DISP === 'c'
    ? '<section class="bloc sortie s-photo">' + ph('sortie', 'so-ph', 'Une part de pizza que l’on soulève, le fromage file', '100vw', true) +
      '<div class="so-txt"><p class="kicker">Sortie du four</p><h2 class="t2">' + titreMots('Elle file.') + '</h2><ol class="trois">' + troisNoms() + '</ol>' +
      bouton('#carte', 'Toute la carte', 'bt-plein', ' data-p="carte"') + (VRAIE ? '' : '<p class="note">Ces noms sont des exemples : votre carte les remplace.</p>') + '</div></section>'
    : '<section class="bloc sortie"><div class="so-pelle">' + pelle('pelle-s') + '<p class="pelle-note">Tournez-la : dans le four, on la tourne pour qu’elle cuise partout.</p></div>' +
      '<div class="so-txt"><p class="kicker">Sortie du four</p><h2 class="t2">' + titreMots('Tout juste sortie.') + '</h2><ol class="trois">' + troisNoms() + '</ol>' +
      bouton('#carte', 'Toute la carte', 'bt-plein', ' data-p="carte"') + (VRAIE ? '' : '<p class="note">Ces noms sont des exemples : votre carte les remplace.</p>') + '</div></section>';

  var gestes = '<section class="bloc gestes"><div class="ge-tete"><p class="kicker">Une pizza, trois gestes</p><h2 class="t2">' + titreMots('La main, le feu, la table.') + '</h2></div>' +
    '<div class="ge-g">' +
    '<div class="ge ge-1">' + ph('g-pate', '', 'Des mains qui étirent une pâte à pizza', '(max-width: 900px) 100vw, 30vw') + '<p><b>Étirée.</b> À la main, du centre vers le bord, pour garder l’air dans la croûte.</p></div>' +
    '<div class="ge ge-2">' + ph('g-four', '', 'Une pizza dans le four, devant les flammes', '(max-width: 900px) 100vw, 45vw', true) + '<p><b>Saisie.</b> Le four très chaud fait gonfler le bord et tacher la croûte en quelques instants.</p></div>' +
    '<div class="ge ge-3">' + ph('g-part', '', 'Une part que l’on soulève, le fromage file', '(max-width: 900px) 100vw, 25vw') + '<p><b>Partagée.</b> Tout de suite, pendant que le fromage file encore.</p></div>' +
    '</div></section>';

  function mur(titre) {
    var lst = MUR_PRO.map(function (p) { return { p: p }; });
    (PH.mur || []).slice(0, Math.max(0, 7 - lst.length)).forEach(function (k) { lst.push({ k: k }); });
    var tout = lst.every(function (x) { return x.p; });
    return '<section class="bloc mur"><div class="mur-tete"><p class="kicker">' + (MUR_PRO.length ? 'Chez ' + e(NOM) : 'Chez vous, bientôt') + '</p><h2 class="t2">' + titreMots(titre) + '</h2>' +
      (MUR_PRO.length ? '' : '<p class="note">Ici, vos photos : le four, la salle, les pizzas de la semaine. Celles-ci sont des photos d’illustration.</p>') + '</div>' +
      '<div class="mur-g" data-n="' + lst.length + '">' + lst.map(function (x, i) {
        var l = x.p ? x.p.l : (CRED_DIM[x.k] ? CRED_DIM[x.k][0] : 3), h = x.p ? x.p.h : (CRED_DIM[x.k] ? CRED_DIM[x.k][1] : 2), r = Math.max(.62, Math.min(1.8, l / h));
        var im = x.p ? '<img class="ph-i" src="' + e(x.p.f) + '" alt="Photo de ' + e(NOM) + '" decoding="async" loading="lazy" width="' + l + '" height="' + h + '">' : img(x.k, 'ph-i', 'Photo d’illustration', '(max-width: 900px) 50vw, 25vw');
        return '<figure class="ph mur-ph" style="--r:' + r.toFixed(3) + ';--i:' + i + '">' + im + '</figure>';
      }).join('') + '</div>' + (tout || !lst.some(function (x) { return x.p; }) ? '' : '<p class="note">Les premières photos sont les vôtres ; les suivantes, des photos d’illustration.</p>') + '</section>';
  }
  var CRED_DIM = F.dim || {};

  var parole = F.description
    ? '<section class="bloc parole"><blockquote><p>' + e(F.description) + '</p><footer>' + (PRENOM ? e(PRENOM) + ', ' : '') + e(NOM) + '</footer></blockquote></section>'
    : '<section class="bloc parole"><blockquote><p>Une pizza se mange à la sortie du four. Pas dans dix minutes : maintenant, pendant que la croûte craque encore.</p><footer>' + ici('Ici, vos mots : ce que vous aimez dans ce métier, en une phrase') + '</footer></blockquote></section>';

  var appel = '<section class="bloc appel"><div class="ap-in"><p class="kicker">Votre commande, en trois gestes</p><h2 class="t2">' + titreMots('Choisissez. Le ticket s’imprime.') + '</h2>' +
    '<p>' + (SMS_OK ? 'Composez votre commande sur la carte : elle part par SMS depuis votre téléphone, ou vous la lisez en appelant.' : 'Composez votre commande sur la carte, puis lisez votre ticket en appelant.') + '</p>' +
    bouton('#carte', 'Ouvrir la carte', 'bt-plein', ' data-p="carte"') + BT_APPEL + '</div></section>';

  var MUR_T = { pizzeria: 'Le four, la salle, les pizzas.', emporter: 'Le four, les pizzas, la boîte.', camion: 'Le camion, le four, les pizzas.' }[TYPE];
  function pFour() { return heros + sortie + gestes + mur(MUR_PRO.length ? MUR_T : 'Vos photos, ici.') + parole + appel; }

  /* ---------- page 2 : la carte, la commande et le ticket ---------- */
  function ligneTailles(i) {
    return '<div class="tailles" role="radiogroup" aria-label="Taille">' + TAILLES.map(function (t, k) {
      return '<button type="button" role="radio" class="tl' + (k === 0 ? ' on' : '') + '" aria-checked="' + (k === 0) + '" data-t="' + k + '">' + e(t) + '</button>';
    }).join('') + '</div>';
  }
  function pizzaLigne(p) {
    return '<li class="pz" data-i="' + p.i + '"><div class="pz-t"><h3>' + e(p.nom) + (VRAIE ? '' : '<small class="ex">exemple</small>') + '</h3><p>' + e(p.ing) + '</p></div>' +
      '<p class="pz-prix">' + (p.prix != null ? p.prixT.filter(function (x) { return x != null; }).map(euros).join('<br>') : ici('prix')) + '</p>' +
      '<div class="pz-act">' + ligneTailles(p.i) + '<button type="button" class="ajout" aria-label="Ajouter une ' + e(p.nom) + ' au ticket"><span>Ajouter</span><b aria-hidden="true">+</b></button><output class="pz-n" aria-live="polite"></output></div></li>';
  }
  var rouges = PIZZAS.filter(function (p) { return p.base === 'tomate'; }), blanches = PIZZAS.filter(function (p) { return p.base === 'creme'; });
  function pCarte() {
    return '<section class="carte-tete">' + ph('carte', 'ct-ph', 'Une pizza tout juste sortie du four', '100vw', true) + '<div class="ct-voile"></div><div class="ct-txt"><p class="kicker">Au menu</p><h2 class="t1">' + titreMots('Choisissez, on enfourne.') + '</h2>' +
      '<p>Touchez une pizza pour l’ajouter : le ticket s’imprime. ' + (SMS_OK ? 'Il part ensuite par SMS depuis votre téléphone, ou vous le lisez en appelant.' : 'Vous le lisez ensuite en appelant.') + ' Aucun paiement en ligne.</p>' +
      (VRAIE ? '' : '<p class="note">Ici, votre carte : vos pizzas, vos prix, vos tailles. Les noms ci-dessous sont des exemples.</p>') + '</div></section>' +
      '<section class="bloc commande"><div class="cm-carte">' +
      (rouges.length ? '<div class="famille"><h3 class="fam-t"><span>Base tomate</span><em>Les rouges</em></h3><ol class="pzl">' + rouges.map(pizzaLigne).join('') + '</ol></div>' : '') +
      (blanches.length ? '<div class="famille"><h3 class="fam-t"><span>Base crème</span><em>Les blanches</em></h3><ol class="pzl">' + blanches.map(pizzaLigne).join('') + '</ol></div>' : '') +
      '<div class="famille compo" id="compo"><div class="co-ph">' + ph('ingr', '', 'Une louche de sauce tomate étalée en spirale sur la pâte', '(max-width: 900px) 100vw, 30vw') + '</div><div class="co-in">' +
      '<h3 class="fam-t"><span>À votre goût</span><em>Composez la vôtre</em></h3>' +
      '<p class="co-q">La base</p><div class="co-bases" role="radiogroup" aria-label="Base">' + [['tomate', 'Tomate'], ['creme', 'Crème']].map(function (b, k) {
        return '<button type="button" role="radio" class="cb' + (k === 0 ? ' on' : '') + '" aria-checked="' + (k === 0) + '" data-b="' + b[0] + '">' + b[1] + '</button>';
      }).join('') + '</div>' +
      INGR.map(function (g) { return '<p class="co-q">' + e(g[0]) + '</p><div class="co-ing">' + g[1].map(function (x) { return '<button type="button" class="ci" aria-pressed="false">' + e(x) + '</button>'; }).join('') + '</div>'; }).join('') +
      '<p class="co-q">La taille</p>' + ligneTailles('c') +
      '<p class="co-res" id="co-res" aria-live="polite">Base tomate, mozzarella</p><button type="button" class="bt bt-plein co-aj" id="co-aj">Ajouter au ticket</button>' +
      (CARTE.ingredients ? '' : '<p class="note">Ici, vos ingrédients et vos suppléments.</p>') + (TAILLES_VRAIES ? '' : '<p class="note">Ici, vos tailles.</p>') + '</div></div>' +
      '</div>' +
      '<aside class="cm-ticket" id="ticket-zone" aria-label="Votre ticket"><div class="imprimante"><i class="led"></i><span>Votre ticket</span></div>' +
      '<div class="ticket" id="ticket"><div class="tk-in" data-lenis-prevent><p class="tk-nom">' + e(NOM) + '</p><p class="tk-sous">' + e(VILLE) + (TEL_N ? '<br>' + e(TEL_N) : '') + '</p>' +
      '<p class="tk-date" id="tk-date"></p><ol class="tk-l" id="tk-l"><li class="tk-vide">Touchez «&nbsp;Ajouter&nbsp;» sur une pizza&nbsp;: elle s’imprime ici.</li></ol>' +
      '<p class="tk-tot" id="tk-tot"></p>' +
      '<div class="tk-opt" id="tk-opt" hidden>' +
      '<div class="tk-mode" role="radiogroup" aria-label="Comment">' + modes().map(function (m, k) { return '<button type="button" role="radio" class="tm-b' + (k === 0 ? ' on' : '') + '" aria-checked="' + (k === 0) + '" data-m="' + k + '">' + e(m[0]) + '</button>'; }).join('') + '</div>' +
      '<div class="tk-2"><label class="tk-champ"><span>Pour quelle heure ?</span><select id="tk-heure">' + heures().map(function (h) { return '<option>' + e(h) + '</option>'; }).join('') + '</select></label>' +
      '<label class="tk-champ"><span>Votre prénom</span><input id="tk-prenom" type="text" autocomplete="given-name"></label></div>' +
      '<label class="tk-champ" id="tk-adr-l" hidden><span>Adresse de livraison</span><input id="tk-adr" type="text" autocomplete="street-address" placeholder="Numéro, rue, commune"></label>' +
      '<div class="tk-envoi">' + (SMS_OK ? '<a class="bt bt-plein" id="tk-sms" href="#">Envoyer par SMS</a>' : '') + (TEL ? '<a class="bt bt-creux" id="tk-tel" href="' + TEL + '">Appeler' + (SMS_OK ? '' : ' le ' + e(TEL_N)) + '</a>' : '') + '</div>' +
      '<button type="button" class="tk-raz" id="tk-raz">Recommencer</button>' +
      '<p class="tk-pied">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous le relisez et l’envoyez. Aucun paiement.</p></div>' +
      '</div><i class="tk-dents" aria-hidden="true"></i></div></aside>' +
      '<a class="tk-flotte" id="tk-flotte" href="#ticket-zone" hidden>Mon ticket <b id="tk-nb">0</b></a>' +
      '</section>';
  }
  function modes() {
    var m = [];
    if (TYPE === 'camion') m.push(['Au camion', 'à récupérer au camion']);
    else m.push(['À emporter', 'à emporter']);
    if (LIVRE) m.push(['Livraison', 'en livraison']);
    if (SALLE) m.push(['Sur place', 'à manger sur place']);
    return m;
  }
  function heures() {
    var l = ['Dès que possible'], cr = HOR ? creneaux(horaireDu(JOUR)) : [[11 * 60 + 30, 14 * 60], [18 * 60, 22 * 60]];
    if (!cr.length) cr = [[18 * 60, 22 * 60]];
    var t = MAINTENANT.getHours() * 60 + MAINTENANT.getMinutes() + 20;
    cr.forEach(function (c) { for (var m = c[0] + 15; m <= c[1] - 15; m += 15) if (m >= t || !HOR) l.push('Vers ' + hm(m)); });
    return l.slice(0, 24);
  }

  /* ---------- page 3 : salle, livraison, ou la semaine du camion ---------- */
  function pSalle() {
    var jours = [];
    for (var k = 0; k < 7; k++) {
      var j = (JOUR + k) % 7, d = new Date(MAINTENANT.getTime() + k * 864e5), ferme = HOR && !creneaux(horaireDu(j)).length;
      jours.push('<button type="button" class="rj' + (k === 0 && !ferme ? ' on' : '') + '"' + (ferme ? ' disabled' : '') + ' data-j="' + k + '" aria-pressed="' + (k === 0 && !ferme) + '"><b>' + (k === 0 ? 'Ce soir' : k === 1 ? 'Demain' : maj(JOURS[j])) + '</b><span>' + (ferme ? 'fermé' : d.getDate() + ' ' + ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][d.getMonth()]) + '</span></button>');
    }
    return '<section class="sa-tete"><div class="sa-g">' + ph('salle-1', 'sa-1', 'Des amis attablés autour de pizzas', '(max-width: 900px) 100vw, 50vw', false) +
      ph('salle-2', 'sa-2', 'Une table dressée avec des pizzas', '(max-width: 900px) 50vw, 25vw') + ph('salle-3', 'sa-3', 'Des mains qui partagent une pizza', '(max-width: 900px) 50vw, 25vw') + '</div>' +
      '<div class="sa-txt"><p class="kicker">Sur place</p><h2 class="t1">' + titreMots('À table.') + '</h2><p>La pizza arrive entière, brûlante, sur la table. On la coupe soi-même, on se passe les parts, on en recommande une pour finir.</p>' +
      (a_('terrasse') ? '<p class="pastille">Et dès les beaux jours, en terrasse.</p>' : '') + '</div></section>' +
      '<section class="bloc resa"><div class="re-in"><p class="kicker">Réserver une table</p><h2 class="t2">' + titreMots('Combien serez-vous ?') + '</h2>' +
      '<div class="re-nb"><button type="button" class="re-m" aria-label="Une personne de moins">−</button><output id="re-n">2</output><span>personnes</span><button type="button" class="re-p" aria-label="Une personne de plus">+</button></div>' +
      '<div class="re-j" role="group" aria-label="Quel jour">' + jours.join('') + '</div>' +
      '<div class="re-s" role="radiogroup" aria-label="Service">' + ['Le midi', 'Le soir'].map(function (s, k) { return '<button type="button" role="radio" class="rs' + (k === 1 ? ' on' : '') + '" aria-checked="' + (k === 1) + '">' + s + '</button>'; }).join('') + '</div>' +
      '<label class="tk-champ re-pre"><span>Votre prénom</span><input id="re-prenom" type="text" autocomplete="given-name"></label>' +
      '<p class="re-msg" id="re-msg"></p><div class="hb">' + (SMS_OK ? '<a class="bt bt-plein" id="re-sms" href="#">Demander par SMS</a>' : '') + BT_APPEL + '</div>' +
      '<p class="note">La table est confirmée par ' + e(NOM) + ', par retour de message ou au téléphone.</p></div>' +
      '<div class="re-ph">' + ph('resa', '', 'Une pizza servie à table', '(max-width: 900px) 100vw, 40vw', true) + '</div></section>' + horairesBloc();
  }
  function pLivraison() {
    var com = (F.communes && F.communes.length ? F.communes.slice() : []);
    if (VILLE && com.indexOf(VILLE) < 0) com.unshift(VILLE);
    return '<section class="li-tete">' + ph('boite-1', 'li-ph', 'Une pizza dans sa boîte en carton', '100vw', true) + '<div class="ct-voile"></div><div class="ct-txt"><p class="kicker">' + (LIVRE ? 'Au comptoir, ou chez vous' : 'Au comptoir') + '</p>' +
      '<h2 class="t1">' + titreMots(LIVRE ? 'Chez vous, encore chaude.' : 'Prête quand vous arrivez.') + '</h2>' +
      '<p>' + (LIVRE ? 'Vous commandez, elle part au four, puis dans sa boîte, et dans la voiture. Le carton garde la chaleur jusqu’à votre porte.' : 'Vous commandez, on lance la cuisson pour l’heure que vous avez dite : vous arrivez, elle sort du four.') + '</p></div></section>' +
      (LIVRE ? '<section class="bloc zone"><div class="zo-txt"><p class="kicker">Où l’on livre</p><h2 class="t2">' + titreMots('Votre commune est-elle sur la route ?') + '</h2></div>' +
        '<ul class="zo-l">' + (com.length ? com.map(function (c, i) { return '<li style="--i:' + i + '"' + (i === 0 ? ' class="base"' : '') + '>' + e(c) + '</li>'; }).join('') : '') + '<li class="zo-ici">' + ici('Ici, les autres communes livrées') + '</li></ul>' +
        '<div class="zo-cond"><p><b>Commande minimum</b>' + ici('ici, le montant') + '</p><p><b>Frais de livraison</b>' + ici('ici, offerts ou le prix') + '</p><p><b>Délai</b>' + ici('ici, le temps habituel le soir') + '</p></div></section>' : '') +
      '<section class="bloc emporter"><div class="em-g">' + ph('boite-2', 'em-1', 'Des boîtes à pizza empilées', '(max-width: 900px) 100vw, 33vw') + ph('boite-3', 'em-2', 'Une pizza que l’on sort de sa boîte', '(max-width: 900px) 100vw, 33vw') + '</div>' +
      '<div class="em-txt"><p class="kicker">À emporter</p><h2 class="t2">' + titreMots('Dites l’heure. On s’occupe du reste.') + '</h2>' +
      '<p>Le plus simple : composer votre commande sur la carte, choisir l’heure, et l’envoyer. Votre pizza entre au four juste à temps.</p>' + bouton('#carte', 'Composer ma commande', 'bt-plein', ' data-p="carte"') + '</div></section>' + horairesBloc();
  }
  function pSemaine() {
    var tuiles = ORDRE.map(function (j, k) {
      var l = emplDu(j), auj = j === JOUR;
      var corps = l.length ? l.map(function (x) { return '<b>' + e(x.lieu || '') + '</b>' + (x.ville ? '<span>' + e(x.ville) + '</span>' : '') + (x.heures ? '<em>' + e(x.heures) + '</em>' : ''); }).join('<hr>')
        : (EMPL.length ? '<b class="repos">Repos</b>' : '<b>' + ici('Ici, la place du ' + JOURS[j]) + '</b><em>' + ici('vos heures') + '</em>');
      return '<li class="jr' + (auj ? ' auj' : '') + (l.length ? ' plein' : '') + '" style="--i:' + k + '"><p class="jr-n">' + maj(JOURS[j]) + (auj ? '<small>Aujourd’hui</small>' : '') + '</p><div class="jr-c">' + corps + '</div></li>';
    }).join('');
    return '<section class="se-tete"><div class="se-txt"><p class="kicker">Où est le camion cette semaine</p><h2 class="t1">' + titreMots('Suivez la fumée.') + '</h2>' +
      '<p>Chaque soir sa place. Le four arrive, il chauffe, et les premières pizzas sortent pendant que la file se forme.</p>' +
      (EMPL.length ? '' : '<p class="note">Ici, vos emplacements de la semaine : un jour, un lieu, des heures. Ils s’affichent aussi en haut du site, le bon jour.</p>') + '</div>' +
      '<ol class="semaine">' + tuiles + '</ol></section>' +
      '<section class="bloc camion"><div class="ca-ph">' + ph('camion', '', 'Un camion pizza garé le soir', '(max-width: 900px) 100vw, 55vw', true) + '</div>' +
      '<div class="ca-txt"><p class="kicker">Le camion</p><h2 class="t2">' + titreMots('Un four, des roues.') + '</h2>' +
      '<p>Le plus simple pour savoir où il est ce soir : ' + (SMS_OK ? 'un message, et la réponse arrive vite.' : 'un appel.') + '</p><div class="hb">' +
      (SMS_OK ? bouton(smsLien('Bonjour, où est le camion ce soir ?'), 'Où êtes-vous ce soir ?', 'bt-plein') : '') + BT_APPEL + '</div>' +
      (F.instagram || F.facebook ? '<p class="suivre">Les annonces du jour : ' + [F.instagram ? a('https://www.instagram.com/' + F.instagram, 'Instagram', 'lien', true) : '', F.facebook ? a('https://www.facebook.com/' + F.facebook, 'Facebook', 'lien', true) : ''].filter(Boolean).join(' et ') + '</p>' : '') +
      '<div class="fete"><p><b>Le camion à votre fête ?</b> ' + (a_('evenements') ? 'Anniversaires, mariages, soirées d’entreprise : le four vient chez vous.' : ici('Ici, si vous le proposez : anniversaires, mariages, soirées d’entreprise.')) + '</p></div></div></section>';
  }

  /* ---------- page 4 : la pâte et le feu ---------- */
  function pFeu() {
    return '<section class="fe-tete"><p class="kicker">Ce qui fait la pizza</p><h2 class="t1">' + titreMots('Farine, eau, sel, et du temps.') + '</h2>' +
      '<p>Rien de compliqué dans une pizza. C’est le temps qu’on donne à la pâte et la chaleur du four qui font tout.</p></section>' +
      '<section class="bloc ch ch-1">' + ph('feu-1', 'ch-ph', 'Des mains dans la farine', '100vw') + '<div class="ch-txt"><p class="ch-mot">Farine.</p><p>Une farine choisie, de l’eau, du sel, un peu de levure. Pétrie, puis laissée tranquille.</p></div></section>' +
      '<section class="bloc ch ch-2"><div class="ch-txt"><p class="ch-mot">Patience.</p><p>Une bonne pâte repose longtemps : plusieurs heures, souvent une nuit ou plus. Elle devient légère, et plus facile à digérer.</p>' +
      '<p class="note">Ici, votre façon de faire, avec vos mots : le temps de repos, la farine, ce qui vous tient à cœur.</p></div>' + ph('feu-2', 'ch-ph', 'Une boule de pâte entre deux mains', '(max-width: 900px) 100vw, 50vw') + '</section>' +
      '<section class="bloc ch ch-3"><div class="ch-trio">' + ph('feu-3', '', 'Des mains qui étirent la pâte', '(max-width: 900px) 100vw, 33vw') + ph('feu-4', '', 'La sauce tomate étalée à la louche', '(max-width: 900px) 100vw, 33vw') + ph('feu-5', '', 'Une pizza garnie, prête à enfourner', '(max-width: 900px) 100vw, 33vw') + '</div>' +
      '<div class="ch-txt"><p class="ch-mot">À la main.</p><p>Étirée du bout des doigts, garnie sans la charger : la sauce, le fromage, et ce qu’il faut, pas plus.</p></div></section>' +
      '<section class="bloc ch ch-4"><div class="ch-arche"><div class="arche">' + ph('feu-6', 'ch-ph', 'Une pizza dans le four, les flammes au-dessus', '100vw', true) + '</div><i class="arche-bord" aria-hidden="true"></i></div>' +
      '<div class="ch-txt"><p class="ch-mot">Le feu.</p><p>' + (BOIS ? 'Au feu de bois, la voûte du four dépasse 400 °C : une pizza y cuit en une à deux minutes. On la tourne à la pelle pour qu’elle dore partout.' : 'Le four monte très haut : la pizza y cuit en quelques minutes, le temps que le bord gonfle et que le fond croustille.') + '</p>' +
      (BOIS ? '' : '<p class="note">Ici, votre four : à bois, à gaz ou électrique, on l’écrit avec vous.</p>') + '</div><div class="ch-compte" aria-hidden="true"><b id="compte">0</b><span>secondes au four</span></div></section>' +
      '<section class="bloc ch ch-5">' + ph('feu-7', 'ch-ph', 'Une part soulevée, le fromage file', '100vw', true) + '<div class="ch-txt"><p class="ch-mot">Maintenant.</p><p>Une pizza n’attend pas. Elle se mange à la sortie du four, pendant que la croûte craque encore.</p>' + bouton('#carte', 'Choisir la mienne', 'bt-plein', ' data-p="carte"') + '</div></section>';
  }

  /* ---------- page 5 : venir, horaires, contact ---------- */
  function horairesBloc() {
    var lignes = ORDRE.map(function (j) {
      var t = horaireDu(j), auj = j === JOUR;
      return '<li class="' + (auj ? 'auj' : '') + (t === '' ? ' ferme' : '') + '"><b>' + maj(JOURS[j]) + '</b><span>' + (t === null ? ici('vos horaires') : t === '' ? 'Fermé' : e(t)) + '</span>' + (auj ? '<small>Aujourd’hui</small>' : '') + '</li>';
    }).join('');
    return '<section class="bloc horaires"><div class="ho-txt"><p class="kicker">Les horaires</p><h2 class="t2">' + titreMots(ST && ST.ouvert ? 'Le four est allumé.' : 'Quand le four chauffe.') + '</h2>' +
      (ST ? '<p class="ho-st"><i class="voyant' + (ST.ouvert ? ' on' : '') + '"></i>' + e(ST.txt) + '</p>' : '<p class="note">Ici, vos horaires : le site dit tout seul, chaque jour, si vous êtes ouvert.</p>') + '</div>' +
      '<ol class="ho-l">' + lignes + '</ol></section>';
  }
  function pVenir() {
    var adr = F.adresse || '';
    var maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((adr || NOM + ' ' + VILLE));
    var res = [F.instagram ? a('https://www.instagram.com/' + F.instagram, 'Instagram', 'lien', true) : '', F.facebook ? a('https://www.facebook.com/' + F.facebook, 'Facebook', 'lien', true) : '', F.mail ? a('mailto:' + F.mail, e(F.mail), 'lien') : ''].filter(Boolean);
    var QS = [
      ['Peut-on commander à l’avance ?', 'Oui : composez votre commande sur la carte, choisissez l’heure, et envoyez-la. Elle entre au four pour être prête quand vous arrivez.'],
      ['Faut-il payer en ligne ?', 'Non. Rien n’est payé sur ce site : vous réglez ' + (TYPE === 'camion' ? 'au camion' : LIVRE ? 'au comptoir ou à la livraison' : 'au comptoir') + '. ' + ici('Ici, les moyens de paiement acceptés')],
      [TYPE === 'camion' ? 'Le camion vient-il pour une fête ?' : 'Et pour un groupe ?', TYPE === 'camion' ? (a_('evenements') ? 'Oui : anniversaires, mariages, soirées d’entreprise. Écrivez la date et le nombre de convives.' : ici('Ici, votre réponse : privatisation, événements, conditions.')) : 'Prévenez quelques jours avant : le nombre de personnes, l’heure, et on s’organise.'],
      ['Une pizza sans gluten, sans lactose ?', ici('Ici, votre réponse : ce que vous pouvez adapter, et ce que vous ne pouvez pas garantir.')]
    ];
    return '<section class="ve-tete"><div class="ve-txt"><p class="kicker">' + (TYPE === 'camion' ? 'Nous joindre' : 'Nous trouver') + '</p><h2 class="t1">' + titreMots(TYPE === 'camion' ? 'Un message, et on se trouve.' : 'La porte est là.') + '</h2>' +
      '<div class="ve-g">' +
      (TYPE === 'camion' ? '<p class="ve-adr"><b>Le camion</b><span>' + (EMPL.length ? 'Une place par soir : ' + a('#semaine', 'voir la semaine', 'lien') : ici('Ici, vos emplacements') + ' ' + a('#semaine', 'voir la semaine', 'lien')) + '</span></p>'
        : '<p class="ve-adr"><b>L’adresse</b><span>' + (adr ? e(adr) : ici('Ici, votre adresse') + (VILLE ? ', ' + e(VILLE) : '')) + '</span></p>') +
      (F.fixe ? '<p class="ve-tel"><b>Téléphone</b><a href="tel:' + intl(F.fixe) + '">' + e(F.fixe) + '</a></p>' : '') +
      (F.mobile ? '<p class="ve-tel"><b>' + (F.fixe ? 'Portable' : 'Téléphone') + '</b><a href="tel:' + intl(F.mobile) + '">' + e(F.mobile) + '</a></p>' : '') +
      (res.length ? '<p class="ve-res"><b>Ailleurs</b><span>' + res.join(' ') + '</span></p>' : '') + '</div>' +
      '<div class="hb">' + (TYPE !== 'camion' ? bouton(maps, 'Itinéraire', 'bt-plein', ' target="_blank" rel="noopener"') : '') + BT_APPEL + '</div></div>' +
      '<div class="ve-ph">' + ph('venir', '', 'Une soirée autour d’une pizza', '(max-width: 900px) 100vw, 50vw', true) + '</div></section>' +
      (TYPE === 'camion' ? '' : horairesBloc()) +
      '<section class="bloc questions"><div class="qu-t"><p class="kicker">Les questions</p><h2 class="t2">' + titreMots('Avant de commander.') + '</h2></div><div class="qu-l">' +
      QS.map(function (q, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>';
  }

  /* ---------- pied de page ---------- */
  var AUTRES = TYPE === 'camion' ? ['La pizza de la semaine', 'Privatiser le camion', 'Nos producteurs', 'Les desserts', 'Le four, en vidéo'] :
    TYPE === 'emporter' ? ['La pizza du mois', 'Les menus du midi', 'Les desserts maison', 'Nos producteurs', 'Les boissons'] :
      ['La pizza du mois', 'Les desserts maison', 'La carte des vins', 'Les groupes et anniversaires', 'Offrir un bon cadeau', 'Nos producteurs'];
  var illustrees = !!(F.credits && F.credits.length);
  var pied = '<footer class="pied"><div class="pd-feu" aria-hidden="true"></div><div class="pd-in"><div class="pd-g">' +
    '<div class="pd-nom"><p class="pd-n">' + e(NOM) + '</p><p>' + e(METIER) + (VILLE ? ', ' + e(VILLE) : '') + '</p>' + (TEL ? '<a class="pd-tel" href="' + TEL + '">' + e(TEL_N) + '</a>' : '') + '</div>' +
    '<nav class="pd-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="pd-plus"><p>Ce site peut avoir autant de pages qu’il en faut. Par exemple :</p><ul>' + AUTRES.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ul></div></div>' +
    (illustrees ? '<p class="pd-cr">Photos d’illustration, à remplacer par les vôtres : ' + F.credits.map(e).join(', ') + ', sur Pexels.</p>' : '') +
    '<div class="pd-bas"><p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<br><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a></div></div></footer>';

  /* ---------- bouche du four (changements de page) ---------- */
  var iris = '<div class="iris" id="iris" aria-hidden="true"><p class="iris-t" id="iris-t"></p></div>';
  var defs = '<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><filter id="air" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.006 0.05" numOctaves="2" seed="4" result="b"><animate attributeName="baseFrequency" dur="5s" values="0.006 0.05;0.008 0.065;0.006 0.05" repeatCount="indefinite"/></feTurbulence>' +
    '<feDisplacementMap in="SourceGraphic" in2="b" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';

  var CONSTR = { four: pFour, carte: pCarte, salle: pSalle, livraison: pLivraison, semaine: pSemaine, feu: pFeu, venir: pVenir };
  function typo(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/\b(0\d) (\d\d) (\d\d) (\d\d) (\d\d)\b/g, '$1 $2 $3 $4 $5').replace(/(\d) (h|€|°C|personnes)/g, '$1 $2'); }
  B.insertAdjacentHTML('afterbegin', typo(defs + tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied + iris));

  // 10/12 : l'accueil se charge tout de suite, le reste à l'approche ; jamais de « ? » ou « ! » seul en début de ligne
  Array.prototype.forEach.call(D.querySelectorAll('.heros img'), function (i) { i.loading = 'eager'; });
  (function () { var tw = D.createTreeWalker(B, 4), n; while ((n = tw.nextNode())) { if (/ [:?!;»]|« /.test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) n.nodeValue = n.nodeValue.replace(/ ([:?!;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); } })();

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.3 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function vers(el) { var y = el.getBoundingClientRect().top + window.scrollY - 70; if (lenis) lenis.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' }); }

  /* ---------- arrivées au défilement, bouffées de chaleur, pause hors écran ---------- */
  var vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  /* 10/12, seconde passe : après un saut (ancre, lien, retour), l'observateur ne voit pas ce qu'on a sauté ; on le montre au défilement suivant. */
  var vAttente = new Set(), vRaf = 0;
  function guetteEl(el) { vigie.observe(el); vAttente.add(el); }
  function vRattrape() { vRaf = 0; var h = innerHeight * 0.94; vAttente.forEach(function (el) { var r = el.getBoundingClientRect(); if (!el.isConnected || el.classList.contains('vu')) { vAttente.delete(el); return; } if (r.height && r.top < h) { el.classList.add('vu'); vigie.unobserve(el); vAttente.delete(el); } }); }
  addEventListener('scroll', function () { if (!vRaf && vAttente.size) vRaf = requestAnimationFrame(vRattrape); }, { passive: true });
  var chauds = new Map();
  function souffle(f) {
    if (CALME || f.classList.contains('souffle')) return;
    f.classList.add('souffle');
    setTimeout(function () { f.classList.remove('souffle'); }, 4200);
  }
  var veilleChaud = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      var f = x.target;
      clearInterval(chauds.get(f));
      if (x.isIntersecting) { setTimeout(function () { souffle(f); }, 900); chauds.set(f, setInterval(function () { souffle(f); }, 11000)); }
    });
  }, { threshold: .35 });
  var veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); }); });
  function observer(page) {
    $$('.tm, .kicker, .ph, .monte, .trois li, .semaine li, .ho-l li, .zo-l li, .pz', page).forEach(function (el) { if (!el.classList.contains('vu')) { if (FIXE) el.classList.add('vu'); else guetteEl(el); } });
    $$('.chaud', page).forEach(function (f) { veilleChaud.observe(f); f.addEventListener('pointerenter', function () { souffle(f); }); });
    $$('.pelle, .heros, .ch-4', page).forEach(function (s) { veille.observe(s); });
  }

  // titres découpés en mots qui doivent tenir sur une ligne (le nom de l'accueil, les mots de l'enseigne)
  function ajuster(racine) {
    $$('.ajuste', racine).forEach(function (h) {
      h.style.fontSize = '';
      var max = parseFloat(getComputedStyle(h).fontSize), w = h.clientWidth;
      if (!w) return;
      var s = h.scrollWidth;
      var mots = $$('.m', h), plus = 0;
      mots.forEach(function (m) { plus = Math.max(plus, m.scrollWidth); });
      if (plus > w) h.style.fontSize = Math.floor(max * w / plus * .97) + 'px';
      else if (s > w * 1.02 && mots.length < 2) h.style.fontSize = Math.floor(max * w / s * .97) + 'px';
    });
    $$('.h-mot', racine).forEach(function (p) {
      var col = p.clientWidth; if (!col) return;
      $$('.ajuste-l', p).forEach(function (s) {
        s.style.fontSize = '100px';
        var w = s.scrollWidth, f = Math.min(col / w * 100, innerHeight * (innerWidth > 1000 ? .25 : .16), 260);
        s.style.fontSize = Math.floor(f) + 'px';
      });
    });
  }
  var tAj; window.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(function () { ajuster(); }, 150); });

  /* ---------- le mur de photos : rangées justifiées, nombre de rangées selon la largeur ---------- */
  var tAj2;
  function ranger(racine) {
    $$('.mur-g', racine).forEach(function (g) {
      var fig = $$('.mur-ph', g); if (!fig.length) return;
      var W = g.clientWidth || innerWidth * .9, cible = innerWidth < 700 ? 150 : innerWidth < 1100 ? 240 : 300;
      var r = fig.map(function (f) { return parseFloat(f.style.getPropertyValue('--r')) || 1; }), tot = r.reduce(function (a, b) { return a + b; }, 0);
      var n = Math.max(1, Math.round(tot * cible / W)), part = tot / n, rangs = [[]], acc = 0;
      fig.forEach(function (f, i) {
        if (acc + r[i] / 2 > part * rangs.length && rangs.length < n && rangs[rangs.length - 1].length) rangs.push([]);
        rangs[rangs.length - 1].push(f); acc += r[i];
      });
      g.textContent = '';
      rangs.forEach(function (l) { var d = D.createElement('div'); d.className = 'mur-r'; l.forEach(function (f) { d.appendChild(f); }); g.appendChild(d); });
    });
  }
  window.addEventListener('resize', function () { clearTimeout(tAj2); tAj2 = setTimeout(function () { ranger(D); }, 200); });

  /* ---------- pages et bouche du four ---------- */
  var courante = null, enCours = false;
  var iris = $('#iris'), irisT = $('#iris-t');
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    $$('[data-p]').forEach(function (l) { if (l.dataset.p === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    courante = id; H.dataset.page = id;
    var pg = $('.page[data-page="' + id + '"]');
    enHaut(); ajuster(pg); ranger(pg); observer(pg);
    if (lenis) lenis.resize();
    D.title = NOM + (id === 'four' ? ', ' + METIER.toLowerCase() + (VILLE ? ' à ' + VILLE : '') : ', ' + NOMS[id].toLowerCase());
  }
  function aller(id, direct) {
    if (!NOMS[id]) id = 'four';
    if (id === courante && !direct) { enHaut(); return; }
    fermerMenu();
    if (direct || CALME) { montrer(id); return; }
    if (enCours) return;
    enCours = true;
    irisT.textContent = NOM;
    iris.className = 'iris ferme';
    setTimeout(function () { montrer(id); iris.className = 'iris ferme tient'; }, 640);
    setTimeout(function () { iris.className = 'iris rouvre'; }, 900);
    setTimeout(function () { iris.className = 'iris'; enCours = false; }, 1700);
  }
  function lireAncre() { var h = location.hash.replace('#', ''); return NOMS[h] ? h : null; }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[data-p]');
    if (!l) return;
    ev.preventDefault();
    var id = l.dataset.p;
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'four'); });
  window.addEventListener('hashchange', function () { var h = lireAncre(); if (h && h !== courante) aller(h, FIXE); });

  /* ---------- menu du téléphone ---------- */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden; menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- en-tête : se resserre une fois le haut passé (classe sur l'en-tête seulement) ---------- */
  var tete = $('#tete'), bas = false;
  function surDefile(y) {
    var b = (y == null ? window.scrollY : y) > 40;
    if (b !== bas) { bas = b; tete.classList.toggle('bas', b); }
  }
  if (lenis) lenis.on('scroll', function (l) { surDefile(l.scroll); }); else window.addEventListener('scroll', function () { surDefile(); }, { passive: true });

  /* ---------- la pizza sur la pelle : tourne seule, se tourne du doigt ----------
     Au doigt, seul le geste de côté tourne la pizza : la pelle est en touch-action: pan-y, le navigateur garde le geste
     vertical pour faire défiler la page (et annonce pointercancel, qui lâche la pizza sans l'élancer). */
  $$('.pelle').forEach(function (p) {
    var r = $('.pelle-rond', p), ang = 0, vit = CALME ? 0 : 9, prise = false, dern = 0, dA = 0, tDern = 0, visible = true, x0 = 0, y0 = 0, tranche = true;
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(p);
    function centre() { var b = r.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }
    function angle(ev) { var c = centre(); return Math.atan2(ev.clientY - c[1], ev.clientX - c[0]) * 180 / Math.PI; }
    r.addEventListener('pointerdown', function (ev) {
      prise = true; dern = angle(ev); tDern = performance.now(); dA = 0; x0 = ev.clientX; y0 = ev.clientY;
      // au doigt, on attend de voir le geste : de côté il tourne la pizza, de haut en bas il laisse défiler la page
      tranche = ev.pointerType !== 'touch'; if (tranche) { r.setPointerCapture(ev.pointerId); p.classList.add('prise'); }
    });
    r.addEventListener('pointermove', function (ev) {
      if (!prise) return;
      if (!tranche) {
        var mx = Math.abs(ev.clientX - x0), my = Math.abs(ev.clientY - y0);
        if (mx < 8 && my < 8) { dern = angle(ev); tDern = performance.now(); return; }
        if (my >= mx) { prise = false; return; }
        tranche = true; try { r.setPointerCapture(ev.pointerId); } catch (x) {} p.classList.add('prise');
      }
      var x = angle(ev), d = x - dern; if (d > 180) d -= 360; if (d < -180) d += 360;
      var t = performance.now(); ang += d; dA = d / Math.max(8, t - tDern) * 1000; dern = x; tDern = t;
    });
    function lacher(ev) { if (!prise) return; prise = false; p.classList.remove('prise'); if (tranche && ev.type !== 'pointercancel') vit = Math.max(-720, Math.min(720, dA)) || vit; }
    r.addEventListener('pointerup', lacher); r.addEventListener('pointercancel', lacher);
    r.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); vit += ev.key === 'ArrowRight' ? 120 : -120; } });
    var t0 = performance.now();
    (function tour(t) {
      var dt = Math.min(.05, (t - t0) / 1000); t0 = t;
      if (visible && !prise) {
        ang += vit * dt;
        var cible = CALME ? 0 : (vit < 0 ? -9 : 9);
        vit += (cible - vit) * Math.min(1, dt * 1.4);
      }
      if (visible) r.style.transform = 'rotate(' + ang.toFixed(2) + 'deg)';
      requestAnimationFrame(tour);
    })(t0);
  });

  /* ---------- la commande et son ticket ---------- */
  var lignes = [], tkL = $('#tk-l'), tkTot = $('#tk-tot'), tkOpt = $('#tk-opt'), mode = 0, MODES = modes();
  var dt = new Date();
  $('#tk-date').textContent = dt.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ', ' + hm(dt.getHours() * 60 + dt.getMinutes());
  function tailleDe(cont) { var b = $('.tl.on', cont); return b ? TAILLES[+b.dataset.t] : TAILLES[0]; }
  function cleLigne(l) { return l.nom + '|' + l.taille + '|' + (l.compo || ''); }
  function ajouter(l) {
    var k = cleLigne(l), ex = null;
    lignes.forEach(function (x) { if (cleLigne(x) === k) ex = x; });
    if (ex) ex.n++; else { l.n = 1; lignes.push(l); }
    dessinerTicket(ex ? null : l, ex);
  }
  function txtLigne(l) { return l.n + ' x ' + l.nom + (l.compo ? ' : ' + l.compo : '') + ' (' + l.taille.toLowerCase() + ')'; }
  function dessinerTicket(nouvelle, plus) {
    var tot = 0, connu = true, nb = 0;
    tkL.innerHTML = lignes.length ? lignes.map(function (l, i) {
      nb += l.n;
      if (l.prix == null) connu = false; else tot += l.prix * l.n;
      return '<li class="' + (l === nouvelle ? 'imprime' : l === plus ? 'tape' : '') + '"><span class="tk-q">' + l.n + ' x</span><span class="tk-d"><b>' + e(l.nom) + '</b>' + (l.compo ? '<i>' + e(l.compo) + '</i>' : '') + '<i>' + e(l.taille) + '</i></span>' +
        '<span class="tk-p">' + (l.prix != null ? euros(l.prix * l.n) : '') + '</span><span class="tk-mod"><button type="button" data-m="-1" data-i="' + i + '" aria-label="Une de moins">−</button><button type="button" data-m="1" data-i="' + i + '" aria-label="Une de plus">+</button></span></li>';
    }).join('') : '<li class="tk-vide">Touchez «&nbsp;Ajouter&nbsp;» sur une pizza&nbsp;: elle s’imprime ici.</li>';
    tkTot.innerHTML = lignes.length ? (connu ? '<span>Total</span><b>' + euros(tot) + '</b>' : '<span>Total</span><b class="tk-a">' + (tot ? euros(tot) + ' + le reste, ' : '') + 'confirmé ' + (SMS_OK ? 'en retour' : 'au téléphone') + '</b>') : '';
    tkOpt.hidden = !lignes.length;
    $('#tk-nb').textContent = nb;
    $('#tk-flotte').hidden = !nb;
    $$('.pz').forEach(function (li) {
      var n = 0; lignes.forEach(function (l) { if (l.i === +li.dataset.i) n += l.n; });
      $('.pz-n', li).textContent = n ? n + ' au ticket' : '';
      li.classList.toggle('pris', !!n);
    });
    var t = $('#ticket'); t.classList.remove('avance'); void t.offsetWidth; if (nouvelle || plus) t.classList.add('avance');
    majEnvoi();
  }
  function message() {
    var m = MODES[mode] || MODES[0], h = $('#tk-heure').value, pr = $('#tk-prenom').value.trim(), ad = $('#tk-adr').value.trim();
    var r = 'Bonjour, je voudrais commander :\n' + lignes.map(function (l) { return '- ' + txtLigne(l); }).join('\n') + '\n' +
      maj(m[1]) + ', ' + (h === 'Dès que possible' ? 'dès que possible' : 'pour ' + h.replace('Vers ', 'environ ')) + '.' +
      (m[0] === 'Livraison' && ad ? '\nAdresse : ' + ad : '') + (pr ? '\nPrénom : ' + pr : '') + '\nMerci !';
    return r;
  }
  function majEnvoi() {
    var s = $('#tk-sms'); if (s && lignes.length) s.href = smsLien(message());
    $('#tk-adr-l').hidden = (MODES[mode] || [])[0] !== 'Livraison';
  }
  $$('.pz').forEach(function (li) {
    var p = PIZZAS[+li.dataset.i];
    $('.ajout', li).addEventListener('click', function () { var kt = TAILLES.indexOf(tailleDe(li)); ajouter({ i: p.i, nom: p.nom, taille: tailleDe(li), prix: p.prixT.length > 1 ? (p.prixT[kt] != null ? p.prixT[kt] : null) : (kt === 0 ? p.prix : null) }); li.classList.remove('tic'); void li.offsetWidth; li.classList.add('tic'); });
  });
  D.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.tl, .cb, .tm-b, .rs');
    if (b) {
      $$(b.className.split(' ')[0] === 'tl' ? '.tl' : '.' + b.className.split(' ')[0], b.parentNode).forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-checked', String(on)); });
      if (b.classList.contains('tm-b')) { mode = +b.dataset.m; majEnvoi(); }
      if (b.classList.contains('cb')) majCompo();
      if (b.classList.contains('rs')) majResa();
    }
    var m = ev.target.closest && ev.target.closest('.tk-mod button');
    if (m) { var l = lignes[+m.dataset.i]; l.n += +m.dataset.m; if (l.n <= 0) lignes.splice(+m.dataset.i, 1); dessinerTicket(null, l.n > 0 && +m.dataset.m > 0 ? l : null); }
  });
  ['tk-heure', 'tk-prenom', 'tk-adr'].forEach(function (id) { $('#' + id).addEventListener('input', majEnvoi); $('#' + id).addEventListener('change', majEnvoi); });
  $('#tk-raz').addEventListener('click', function () { lignes = []; dessinerTicket(); });
  $('#tk-flotte').addEventListener('click', function (ev) { ev.preventDefault(); vers($('#ticket-zone')); });
  // composer la sienne
  function compoTexte() {
    var base = $('.cb.on').dataset.b === 'creme' ? 'base crème' : 'base tomate';
    var ing = $$('.ci[aria-pressed="true"]').map(function (x) { return x.textContent.toLowerCase(); });
    return base + (ing.length ? ', ' + ing.join(', ') : '');
  }
  function majCompo() { $('#co-res').textContent = maj(compoTexte()); }
  $$('.ci').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); majCompo(); }); });
  $('#co-aj').addEventListener('click', function () { ajouter({ i: -1, nom: 'Pizza composée', compo: compoTexte(), taille: tailleDe($('#compo')), prix: null }); });
  majCompo();
  dessinerTicket();

  /* ---------- réserver une table ---------- */
  var reN = $('#re-n');
  function majResa() {
    if (!reN) return;
    var j = $('.rj.on'), s = $('.rs.on'), pr = $('#re-prenom').value.trim(), n = +reN.textContent;
    var jour = j ? (+j.dataset.j === 0 ? 'ce soir' : +j.dataset.j === 1 ? 'demain' : $('b', j).textContent.toLowerCase() + ' ' + $('span', j).textContent) : '';
    var srv = s ? s.textContent.toLowerCase() : '';
    var txt = 'Bonjour, je voudrais réserver une table pour ' + n + ' personne' + (n > 1 ? 's' : '') + (jour ? ', ' + (jour === 'ce soir' ? (srv === 'le midi' ? 'ce midi' : 'ce soir') : jour + ', ' + srv) : '') + '.' + (pr ? '\nPrénom : ' + pr : '') + '\nMerci !';
    $('#re-msg').textContent = txt.replace(/\n/g, ' ').replace(/ ([:?!;»])/g, '\u00a0$1');
    var b = $('#re-sms'); if (b) b.href = smsLien(txt);
  }
  if (reN) {
    $('.re-m').addEventListener('click', function () { reN.textContent = Math.max(1, +reN.textContent - 1); majResa(); });
    $('.re-p').addEventListener('click', function () { reN.textContent = Math.min(30, +reN.textContent + 1); majResa(); });
    $$('.rj').forEach(function (b) { b.addEventListener('click', function () { $$('.rj').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); }); majResa(); }); });
    $('#re-prenom').addEventListener('input', majResa);
    if (!$('.rj.on')) { var pj = $('.rj:not([disabled])'); if (pj) pj.classList.add('on'); }
    majResa();
  }

  /* ---------- le compte des secondes au four (page « La pâte et le feu ») ---------- */
  var compte = $('#compte');
  if (compte) {
    var fin = BOIS ? 90 : 240, parti = false;
    new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting || parti) return;
      parti = true; var t0 = performance.now(), duree = CALME ? 0 : 2600;
      (function pas(t) { var k = duree ? Math.min(1, (t - t0) / duree) : 1; compte.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(pas); })(t0);
    }, { threshold: .5 }).observe(compte);
  }

  /* ---------- départ : la page de l'ancre, puis l'ouverture ---------- */
  montrer(lireAncre() || 'four');
  /* ---------------- Ouverture : la braise prend, le four monte en température, puis la bouche du four s'ouvre sur l'accueil ----------------
     html.ouverture (posée par la page) : le noir du four ; une braise s'allume au milieu, des étincelles montent, le feu de
     la photo d'accueil rougit autour d'elle et le four monte de 20 à 450 °C. Puis la bouche du four (la même ellipse que
     les changements de page) s'ouvre depuis la braise sur l'accueil, la photo sort du four, le titre et l'en-tête arrivent.
     Dès la première image, la braise rougeoie déjà sur le feu de la photo (jamais un écran noir). Dans la bouche qui s'ouvre,
     le feu de la photo se dissout dans l'accueil (jamais un aplat crème quand l'accueil est clair).
     Il attend les polices et la photo d'accueil, mais tout est fini 2,35 s après l'arrivée sur la page (2,1 s après le script si celui-ci arrive tard) : l'horloge
     suit le temps réel (0,2 s de retard au plus), une image lente au premier affichage ne rallonge donc pas l'ouverture.
     Pendant le chargement, rien ne se repeint à chaque image : le feu flou a deux masques fixes (fondus l'un dans
     l'autre), la braise grandit par transformation.
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms). */
  window.OUVERTURE = (function () {
    if (!H.classList.contains('ouverture')) return null;
    var hero = $('.page:not([hidden]) .heros');
    if (!hero) { H.classList.remove('ouverture'); return null; }
    var TL = 1250, TT = 900, MAX = 2350;
    var vrai = $('.h-ph .ph-i', hero), fourPh = $('.h-four-ph', hero), url = '';
    if (vrai) url = vrai.currentSrc || vrai.src;
    else if (fourPh) { var mu = (fourPh.getAttribute('style') || '').match(/url\(([^)]+)\)/); if (mu) url = mu[1].replace(/["']/g, ''); }
    var ov = D.createElement('div'); ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true');
    ov.innerHTML = '<div class="ouv-fond"></div><div class="ouv-fond"></div><i class="ouv-braise"></i><canvas class="ouv-et"></canvas>' +
      '<div class="ouv-c"><p class="ouv-l">Le four chauffe</p><p class="ouv-deg"><b id="ouv-n">20</b><span>°C</span></p></div>';
    // le feu vu par la bouche : sous le noir du four (qui, lui, s'ouvre), il se dissout dans l'accueil
    var dedans = D.createElement('div'); dedans.className = 'ouv-dedans'; dedans.setAttribute('aria-hidden', 'true');
    B.appendChild(dedans); B.appendChild(ov);
    var fonds = $$('.ouv-fond', ov), fond = fonds[0], fond2 = fonds[1], braise = $('.ouv-braise', ov), cv = $('.ouv-et', ov), cc = $('.ouv-c', ov), num = $('#ouv-n', ov), ctx = cv.getContext('2d');
    var im = new Image(); if (url) { im.src = url; fond.style.backgroundImage = fond2.style.backgroundImage = dedans.style.backgroundImage = 'url(' + url + ')'; }
    var cle = '';
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null,
      // l'horloge part du clic qui a ouvert la page (0,25 s avant le script au plus) : fini 2,35 s après ce clic
      debut = Math.max(0, performance.now() - 250);
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var doux = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    // les étincelles : toujours les mêmes (graine fixe), pour que chaque instant se redessine pareil
    var graine = 7, hasard = function () { graine = (graine * 16807) % 2147483647; return (graine - 1) / 2147483646; };
    var ET = []; for (var k = 0; k < 34; k++) ET.push({ n: hasard() * TL * 1.5, x: hasard() - .5, v: .45 + hasard() * .7, o: hasard() * 6.28, r: .8 + hasard() * 1.8, d: 700 + hasard() * 700 });
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null, url && im.decode ? im.decode().catch(function () {}) : null];
    // le feu flou n'est peint qu'une fois sa photo décodée (sinon le décodage bloquerait la première image)
    var imOk = false;
    if (url && im.decode) im.decode().then(function () { imOk = true; }, function () {}); else imOk = !!url;
    Promise.all(attentes).then(function () { pret = true; });
    function dessine(t) {
      var vw = innerWidth, vh = innerHeight, cx = vw / 2, cy = vh * .58, p = dans(0, TL, t), m = Math.min(vw, vh);
      // la braise : elle prend, respire, chauffe
      var vit = .5 + .5 * Math.sin(t / 130) * Math.sin(t / 57 + 1), chaleur = doux(dans(60, TL * .9, t));
      var rB = m * (.09 + .15 * chaleur) * (1 + .06 * vit), rBM = m * .26;
      // tailles et masques posés une fois par taille d'écran : ensuite, seulement transformations et opacités
      if (cle !== vw + 'x' + vh) {
        cle = vw + 'x' + vh;
        braise.style.left = cx + 'px'; braise.style.top = cy + 'px'; braise.style.width = braise.style.height = (rBM * 2).toFixed(0) + 'px';
        [[fond, .46], [fond2, .87]].forEach(function (f) {
          var masque = 'radial-gradient(circle ' + (m * f[1]).toFixed(0) + 'px at ' + (cx + vw * .03).toFixed(0) + 'px ' + (cy + vh * .03).toFixed(0) + 'px, #000 0, rgba(0,0,0,.55) 45%, transparent 100%)';
          f[0].style.webkitMaskImage = masque; f[0].style.maskImage = masque;
        });
      }
      braise.style.transform = 'translate(-50%, -50%) scale(' + (rB / rBM).toFixed(4) + ')';
      braise.style.opacity = Math.min(1, (.55 + .45 * dans(0, 260, t)) * (.75 + .25 * vit)).toFixed(3);
      // le feu de la photo rougit autour de la braise (le grand masque prend le relais du petit)
      fond.style.opacity = imOk ? '.36' : '0';
      fond2.style.opacity = imOk ? (.42 * chaleur).toFixed(3) : '0';
      fond.style.transform = fond2.style.transform = 'scale(' + (1.14 - .06 * chaleur).toFixed(4) + ')';
      // le thermomètre
      num.textContent = Math.round(20 + 430 * doux(dans(80, TL * .94, t)));
      // la bouche s'ouvre depuis la braise
      var o = ease(dans(TL, TL + TT * .86, t));
      ov.style.setProperty('--o', (o * 1.25).toFixed(4));
      cc.style.opacity = ((.6 + .4 * dans(0, 220, t)) * (1 - dans(TL, TL + TT * .3, t))).toFixed(3);
      dedans.style.opacity = (t < TL || !imOk ? 0 : 1 - dans(TL + TT * .2, TL + TT * .85, t)).toFixed(3);
      dedans.style.transform = 'scale(' + (1.08 - .08 * o).toFixed(4) + ')';
      cc.style.transform = 'translate(-50%, -50%) scale(' + (1 + .25 * o).toFixed(4) + ')';
      // les étincelles
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      if (cv.width !== Math.round(vw * dpr)) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, vw, vh);
      ctx.globalCompositeOperation = 'lighter';
      ET.forEach(function (s) {
        var a = (t - s.n) / s.d; if (a <= 0 || a >= 1 || s.n < 120) return;
        var x = cx + s.x * rB * 1.3 + Math.sin(s.o + a * 5) * 14 * a, y = cy - rB * .2 - a * s.v * m * .55;
        var al = Math.sin(a * Math.PI) * (1 - dans(TL, TL + TT * .4, t));
        var g = ctx.createRadialGradient(x, y, 0, x, y, s.r * 5);
        g.addColorStop(0, 'rgba(255,236,190,' + al.toFixed(3) + ')'); g.addColorStop(.25, 'rgba(255,150,50,' + (al * .8).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,90,20,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s.r * 5, 0, 6.29); ctx.fill();
      });
    }
    function ouvrir() { if (ouvert) return; ouvert = true; H.classList.remove('ouverture'); H.classList.add('ouvre'); $$('.ph, .tm', hero).forEach(function (x) { x.classList.add('vu'); }); }
    function finir() {
      if (fin) return; fin = true;
      H.classList.remove('ouverture', 'ouvre');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (dedans.parentNode) dedans.parentNode.removeChild(dedans);
      ajuster(); if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(200, now - dernier), reel = now - debut; dernier = now;
      // le four tient à 430 °C tant que la photo et les polices ne sont pas prêtes
      if (!pret && reel < MAX - TT - 100 && t + dt > TL * .95) t = TL * .95; else t += dt;
      // jamais plus de 0,2 s de retard sur le temps réel : fini MAX ms après le script, quoi qu'il arrive
      t = Math.max(t, reel - (MAX - TL - TT));
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; pret = true; t = ms;
      if (t >= TL) {
        ouvrir(); getComputedStyle(B).opacity;
        (D.getAnimations ? D.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = Math.min(t - TL, 5000); } catch (x) {} });
      }
      dessine(Math.min(t, TL + TT - 1));
      return t;
    }
    if (lenis) lenis.stop();
    ov.addEventListener('click', function () { if (t < TL) t = TL; });
    var mImg = location.search.match(/[?&]image=(\d+)/);
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else { dessine(0); requestAnimationFrame(tic); }
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { ajuster(); });
})();

/* 10/12 : les questions (details) s'ouvrent et se ferment en douceur, la hauteur glisse au lieu de sauter. */
(function () {
  if (window.__accordeonDoux) return; window.__accordeonDoux = 1;
  function nb(v) { return parseFloat(v) || 0; }
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || ev.defaultPrevented) return;
    var d = s.parentNode;
    if (!d.animate || document.documentElement.classList.contains('calme')) return;
    ev.preventDefault();
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    var cs = getComputedStyle(d), bord = d.offsetHeight - d.clientHeight, pad = nb(cs.paddingTop) + nb(cs.paddingBottom);
    var k = cs.boxSizing === 'border-box' ? 0 : bord + pad;
    var ouvrir = !d.open, de = d.offsetHeight;
    if (ouvrir) d.open = true;
    var vers = ouvrir ? d.offsetHeight : s.offsetHeight + nb(getComputedStyle(s).marginTop) + nb(getComputedStyle(s).marginBottom) + bord + pad;
    d.style.overflow = 'hidden';
    var a = d.animate([{ height: (de - k) + 'px' }, { height: (vers - k) + 'px' }], { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.25,.7,.2,1)' });
    d._anim = a;
    a.onfinish = a.oncancel = function () { if (d._anim !== a && d._anim) return; if (!ouvrir && a.playState === 'finished') d.open = false; d.style.overflow = ''; d._anim = null; };
  });
})();
