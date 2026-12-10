/* Famille « Pizzerias », DA « La trattoria » (pizzerias--trattoria, 04/12/2026). Archétype : sobre et classique.
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   La pizzeria de quartier tenue par une famille : papier crème, une encre profonde, une didone italienne en très grand,
   une écriture manuscrite discrète pour les mots de la maison, de grandes photos réelles, des filets fins.
   Le geste qui porte l'idée : « la pâte s'étire ». À l'ouverture, le nom se compose sur une feuille crème puis prend sa place, les photos s'étirent d'un pâton rond ;
   un disque d'encre qui s'étale depuis le lien cliqué puis s'ouvre en anneau (changements de page), des photos qui
   passent d'un ovale de pâte à leur cadre. La demande part toujours du téléphone du visiteur : on voit le message
   exact avant de l'envoyer (SMS prérempli) ou ce qu'on dira en appelant.
   Trois types (FICHE.type) : pizzeria (salle et à emporter), emporter (à emporter, livraison), camion.
   Script classique (sans module) : la page s'ouvre aussi depuis le disque en file://. Ne lit jamais
   prefers-reduced-motion : tout bouge toujours, sauf avec ?calme=1 (classe calme sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  if (FIXE) H.classList.add('fixe');

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function sansAccent(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

  var TYPE = /^(pizzeria|emporter|camion)$/.test(F.type) ? F.type : 'pizzeria';
  H.classList.add('t-' + TYPE);
  var PRESTA = F.prestations || [];
  function a_(p) { return PRESTA.indexOf(p) >= 0; }
  var BOIS = a_('four-a-bois');
  var LIVRE = a_('livraison');
  var TERRASSE = a_('terrasse');
  var SALLE = TYPE === 'pizzeria' || a_('sur-place');
  var NOM = F.nom || 'Votre pizzeria';
  var VILLE = F.ville || '';
  var PRENOM = F.prenom || '';
  var METIER = {
    pizzeria: 'Pizzeria' + (BOIS ? ' au feu de bois' : ''),
    emporter: 'Pizzas à emporter' + (LIVRE ? ' et en livraison' : ''),
    camion: 'Camion pizza' + (BOIS ? ' au feu de bois' : '')
  }[TYPE];
  var COURT = { pizzeria: 'Pizzeria', emporter: LIVRE ? 'Pizzas à emporter, livraison' : 'Pizzas à emporter', camion: 'Camion pizza' }[TYPE];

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

  /* ---------- photos : celles du commerce d'abord, puis les photos d'illustration ---------- */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();
  var PRISES = {};
  function prendrePro(slot, forme) {
    if (!PRO.length) return null;
    var k = -1;
    for (var i = 0; i < PRO.length; i++) {
      var r = PRO[i].l / PRO[i].h;
      if (!forme || (forme === 'paysage' && r >= 1.15) || (forme === 'portrait' && r <= .95)) { k = i; break; }
    }
    if (k < 0) k = 0;
    PRISES[slot] = PRO.splice(k, 1)[0]; return PRISES[slot];
  }
  var DISP = F.disposition || 'a';
  if (DISP === 'a') prendrePro('heros', 'portrait');
  else if (DISP === 'b') { prendrePro('h1'); prendrePro('h2'); prendrePro('h3'); }
  else prendrePro('heros', 'paysage');
  if (TYPE === 'camion') prendrePro('camion-1', 'paysage');
  else if (SALLE) prendrePro('salle-1', 'paysage');
  prendrePro('famille');
  var ALBUM_PRO = PRO.splice(0, 12);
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
  // une photo qui s'étire comme un pâton : d'un ovale vers son cadre ; plx : très légère parallaxe
  function ph(cle, cls, alt, tailles, legende) {
    return '<figure class="ph ' + (cls || '') + '"><span class="ph-c">' + img(cle, 'ph-i', alt, tailles) + '</span>' + illus(cle) +
      (legende ? '<figcaption class="mn">' + legende + '</figcaption>' : '') + '</figure>';
  }

  /* ---------- horaires (heure de Paris ; ?date=2026-12-04T19:40 pour les captures) ---------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var ORDRE = [1, 2, 3, 4, 5, 6, 0];
  var HOR = F.horaires || null;
  function creneaux(t) {
    var r = [], re = /(\d{1,2})\s*[h:]\s*(\d{2})?\s*(?:à|-|a)\s*(\d{1,2})\s*[h:]?\s*(\d{2})?/g, m;
    while ((m = re.exec(t || ''))) { var d = +m[1] * 60 + (+m[2] || 0), f = +m[3] * 60 + (+m[4] || 0); if (f <= d) f += 24 * 60; r.push([d, f]); }
    return r;
  }
  function hm(min) { min = ((min % 1440) + 1440) % 1440; var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  var MAINTENANT = (function () {
    var m = /[?&]date=([0-9T:\-]+)/.exec(Q);
    if (m) { var d = new Date(m[1]); if (!isNaN(d)) return d; }
    try {
      var s = new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' });
      var p = new Date(s); if (!isNaN(p)) return p;
    } catch (x) {}
    return new Date();
  })();
  var JOUR = MAINTENANT.getDay();
  var MIN = MAINTENANT.getHours() * 60 + MAINTENANT.getMinutes();
  function horaireDu(j) { return HOR ? (HOR[JOURS[j]] || '') : null; }
  function statut() {
    if (!HOR) return null;
    var cr = creneaux(horaireDu(JOUR));
    for (var i = 0; i < cr.length; i++) {
      if (MIN >= cr[i][0] && MIN < cr[i][1]) return { ouvert: true, txt: 'Ouvert en ce moment', sous: 'jusqu’à ' + hm(cr[i][1]) };
      if (MIN < cr[i][0]) return { ouvert: false, txt: cr[i][0] >= 17 * 60 ? 'Ouvert ce soir' : 'Ouvert aujourd’hui', sous: 'à partir de ' + hm(cr[i][0]) };
    }
    for (var k = 1; k <= 7; k++) {
      var j = (JOUR + k) % 7, c = creneaux(horaireDu(j));
      if (c.length) return { ouvert: false, txt: 'Fermé pour aujourd’hui', sous: 'on rouvre ' + (k === 1 ? 'demain' : JOURS[j]) + ' à ' + hm(c[0][0]) };
    }
    return null;
  }
  var EMPL = (F.emplacements || []).filter(function (x) { return x && x.jour; });
  function emplDu(j) { return EMPL.filter(function (x) { return String(x.jour).toLowerCase() === JOURS[j]; }); }

  /* ---------- la carte : rouges, blanches, spéciales, desserts ---------- */
  var CARTE = F.carte || {};
  var VRAIE = !!(CARTE.pizzas && CARTE.pizzas.length);
  var EXEMPLES = [
    { nom: 'Margherita', base: 'tomate', ingredients: 'Tomate, mozzarella, basilic frais, un filet d’huile d’olive' },
    { nom: 'Marinara', base: 'tomate', ingredients: 'Tomate, ail, origan, huile d’olive' },
    { nom: 'Regina', base: 'tomate', ingredients: 'Tomate, mozzarella, jambon, champignons' },
    { nom: 'Napolitaine', base: 'tomate', ingredients: 'Tomate, mozzarella, anchois, câpres, olives' },
    { nom: 'Diavola', base: 'tomate', ingredients: 'Tomate, mozzarella, salami piquant' },
    { nom: 'Quatre fromages', base: 'creme', ingredients: 'Crème, mozzarella, gorgonzola, chèvre, parmesan' },
    { nom: 'Chèvre et miel', base: 'creme', ingredients: 'Crème, chèvre, miel, noix, roquette' },
    { nom: 'Bianca aux pommes de terre', base: 'creme', ingredients: 'Crème, pommes de terre, romarin, lardons' },
    { nom: 'La pizza de la maison', base: 'tomate', cat: 'speciale', ingredients: 'Ici, celle qu’on ne trouve que chez vous' },
    { nom: 'Burrata', base: 'tomate', cat: 'speciale', ingredients: 'Tomate, burrata entière, jambon cru, roquette' },
    { nom: 'Calzone', base: 'tomate', cat: 'speciale', ingredients: 'En chausson : tomate, mozzarella, jambon, œuf' }
  ];
  var DESSERTS_EX = [
    { nom: 'Tiramisu', ingredients: 'Mascarpone, café, biscuits, cacao' },
    { nom: 'Panna cotta', ingredients: 'Crème vanillée, coulis de fruits rouges' },
    { nom: 'Pizza au chocolat', ingredients: 'Pâte à pizza, pâte à tartiner, noisettes' }
  ];
  function prixDe(x) { var v = parseFloat(String(x == null ? '' : x).replace('€', '').replace(',', '.')); return isNaN(v) ? null : v; }
  var PIZZAS = (VRAIE ? CARTE.pizzas : EXEMPLES).map(function (p, i) {
    var base = p.base === 'creme' || p.base === 'blanche' ? 'creme' : 'tomate';
    return { i: i, nom: p.nom || 'Pizza', base: base, cat: p.categorie || p.cat || (base === 'creme' ? 'blanche' : 'rouge'), ing: p.ingredients || '', prix: prixDe(p.prix), ex: !VRAIE };
  });
  PIZZAS.forEach(function (p) { if (p.cat !== 'speciale' && p.cat !== 'dessert') p.cat = p.base === 'creme' ? 'blanche' : 'rouge'; });
  var DES_VRAIS = !!(CARTE.desserts && CARTE.desserts.length);
  (DES_VRAIS ? CARTE.desserts : DESSERTS_EX).forEach(function (d) {
    PIZZAS.push({ i: PIZZAS.length, nom: d.nom || 'Dessert', cat: 'dessert', ing: d.ingredients || '', prix: prixDe(d.prix), ex: !DES_VRAIS });
  });
  var TAILLES = (CARTE.tailles && CARTE.tailles.length) ? CARTE.tailles.slice(0, 3) : null;
  var RUBRIQUES = [
    { c: 'rouge', t: 'Les rouges', s: 'base tomate', ph: 'c-rouges' },
    { c: 'blanche', t: 'Les blanches', s: 'base crème', ph: 'c-blanches' },
    { c: 'speciale', t: 'Les spéciales', s: 'celles de la maison', ph: 'c-speciales' },
    { c: 'dessert', t: 'Les desserts', s: 'pour finir', ph: 'c-desserts' }
  ];
  function euros(v) { return v.toFixed(2).replace('.', ',') + ' €'; }

  /* ---------- pages ---------- */
  var PAGES = {
    pizzeria: [['accueil', 'Accueil'], ['carte', 'La carte'], ['salle', 'La salle'], ['maison', 'La maison'], ['venir', 'Venir']],
    emporter: [['accueil', 'Accueil'], ['carte', 'La carte'], ['emporter', LIVRE ? 'Emporter, livrer' : 'À emporter'], ['maison', 'La maison'], ['venir', 'Venir']],
    camion: [['accueil', 'Accueil'], ['carte', 'La carte'], ['tournee', 'La tournée'], ['maison', 'La maison'], ['venir', 'Contact']]
  }[TYPE];
  var NOMS = {}; PAGES.forEach(function (p) { NOMS[p[0]] = p[1]; });

  // titre en mots qui montent de leur ligne (jamais coupés dans un mot)
  function titre(t, cls, balise) {
    balise = balise || 'h2';
    t = String(t).replace(/ ([?!:;»])/g, ' $1');
    return '<' + balise + ' class="tm ' + (cls || '') + '">' + String(t).split(' ').map(function (m, i) {
      return '<span class="m" style="--i:' + i + '"><span>' + m + '</span></span>';
    }).join(' ') + '</' + balise + '>';
  }
  function surtitre(t) { return '<p class="sur"><i class="filet"></i><span>' + t + '</span></p>'; }
  function mn(t, cls) { return '<span class="mn ' + (cls || '') + '"><span class="mn-e">' + t + '</span></span>'; }
  function bouton(lien, txt, cls, attrs) { return '<a class="bt ' + (cls || '') + '" href="' + e(lien) + '"' + (attrs || '') + '>' + txt + '</a>'; }
  function lienP(id, txt, cls) { return '<a class="' + (cls || 'lp') + '" href="#' + id + '" data-p="' + id + '">' + txt + '</a>'; }
  var TEL_AFF = TEL_N ? e(TEL_N) : '';
  function appeler(cls) { return TEL ? bouton(TEL, 'Appeler le ' + TEL_AFF, cls || 'bt-l') : '<span class="bt bt-l bt-ici">' + ici('Ici, votre numéro') + '</span>'; }

  /* ---------- en-tête ---------- */
  var COMMANDER = TYPE === 'camion' ? 'Commander' : 'Commander';
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var bande = '<p class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>';
  var tete = '<header class="tete" id="tete"><div class="tete-l">' +
    '<a class="marque" href="#accueil" data-p="accueil"><b>' + e(NOM) + '</b><span>' + e(COURT) + (VILLE ? ', ' + e(VILLE) : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="bt-cmd" href="#carte" data-p="carte" data-cible="commande">' + COMMANDER + '<b class="nb" id="nb" hidden>0</b></a>' +
    '<button class="burger" id="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a></div></div></header>' +
    '<div class="menu" id="menu" hidden><nav aria-label="Pages">' + PAGES.map(function (p, i) {
      return '<a href="#' + p[0] + '" data-p="' + p[0] + '" style="--i:' + i + '">' + p[1] + '</a>';
    }).join('') + '</nav><div class="menu-b">' + (TEL ? '<a class="tel-g" href="' + TEL + '">' + TEL_AFF + '</a>' : '') +
    '<a class="kz kz-menu" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';

  /* ---------- l'état du jour (accueil, venir) ---------- */
  function etatJour(cls) {
    if (TYPE === 'camion') {
      var auj = emplDu(JOUR);
      return '<p class="etat ' + (cls || '') + (auj.length ? ' ouvert' : '') + '"><i></i><span><b>Aujourd’hui, ' + JOURS[JOUR] + '</b> ' +
        (auj.length ? auj.map(function (x) { return e(x.lieu || '') + (x.ville ? ', ' + e(x.ville) : '') + (x.heures ? ', ' + e(x.heures) : ''); }).join(' puis ')
          : (EMPL.length ? 'le camion se repose' : ici('Ici, la place et l’heure du jour'))) + '</span></p>';
    }
    var s = statut();
    if (!s) return '<p class="etat ' + (cls || '') + '"><i></i><span><b>Aujourd’hui</b> ' + ici('Ici, vos horaires du jour') + '</span></p>';
    return '<p class="etat ' + (cls || '') + (s.ouvert ? ' ouvert' : '') + '"><i></i><span><b>' + s.txt + '</b> ' + s.sous + '</span></p>';
  }

  /* ---------- accueil ---------- */
  var MOTS_ACC = {
    pizzeria: 'Une table pour vous, et des pizzas qui sortent du four.',
    emporter: 'Des pizzas préparées à la commande, à venir chercher encore chaudes' + (LIVRE ? ', ou livrées chez vous.' : '.'),
    camion: 'Un camion, un four, et chaque soir sa place.'
  }[TYPE];
  var SIGNE = { pizzeria: 'on vous attend', emporter: 'à tout à l’heure', camion: 'à ce soir sur la place' }[TYPE];
  function nomTitre(cls) {
    return '<h1 class="nom ' + (cls || '') + '" aria-label="' + e(NOM) + '">' + NOM.split(' ').map(function (m, i) { return '<span class="m" style="--i:' + i + '"><span>' + e(m) + '</span></span>'; }).join(' ') + '</h1>';
  }
  function boutonsHeros() {
    return '<div class="cta">' + lienP('carte', TYPE === 'pizzeria' ? 'Voir la carte et commander' : 'Commander', 'bt bt-p') + appeler() + '</div>';
  }
  function heros() {
    var lieu = e(METIER) + (VILLE ? '<span class="pt"></span>' + e(VILLE) : '');
    if (DISP === 'a') {
      return '<section class="heros h-a"><div class="h-g">' + surtitre(lieu) + nomTitre('ajuste') +
        '<p class="h-mot monte">' + e(MOTS_ACC) + '</p>' + mn(SIGNE, 'h-signe') + etatJour('monte') + boutonsHeros() + '</div>' +
        '<div class="h-d">' + ph('heros', 'plx h-ph', 'La pâte qu’on étire', '(min-width: 900px) 50vw, 100vw') + '</div></section>';
    }
    if (DISP === 'b') {
      return '<section class="heros h-b"><div class="h-haut">' + surtitre(lieu) + nomTitre('ajuste-ligne') + '<i class="double"></i></div>' +
        '<div class="h-bas"><div class="h-t"><p class="h-mot monte">' + e(MOTS_ACC) + '</p>' + etatJour('monte') + boutonsHeros() + '</div>' +
        '<div class="h-trois">' + ph('h1', 'h-p1', 'La pâte', '(min-width: 900px) 24vw, 50vw', estPro('h1') ? '' : 'la pâte') +
        ph('h2', 'h-p2', 'Le four', '(min-width: 900px) 30vw, 50vw', estPro('h2') ? '' : 'le four') +
        ph('h3', 'h-p3', 'La table', '(min-width: 900px) 20vw, 50vw', estPro('h3') ? '' : TYPE === 'camion' ? 'le camion' : 'la table') + '</div></div></section>';
    }
    return '<section class="heros h-c">' + ph('heros', 'plx h-ph', TYPE === 'camion' ? 'Le soir, sur la place' : 'La terrasse', '100vw') +
      '<div class="h-carton"><div class="h-cadre">' + surtitre(lieu) + nomTitre('ajuste') + '<p class="h-mot monte">' + e(MOTS_ACC) + '</p>' +
      etatJour('monte') + boutonsHeros() + '</div></div></section>';
  }

  function maison() {
    var dit = F.description ? '« ' + e(F.description) + ' »' : {
      pizzeria: 'Une pizzeria de quartier, c’est une adresse où l’on revient : la même pâte, le même four, et quelqu’un derrière le comptoir qui se souvient de votre pizza.',
      emporter: 'Une bonne adresse à emporter, c’est un numéro qu’on garde : la même pâte, le même four, et quelqu’un au bout du fil qui se souvient de votre pizza.',
      camion: 'Un camion pizza, c’est un rendez-vous : le même soir, la même place, et quelqu’un au four qui se souvient de votre pizza.'
    }[TYPE];
    return '<section class="bloc mot-maison"><div class="l">' +
      '<div class="mm-ph">' + ph('pate-boule', 'ovale', 'Un pâton prêt à être étiré', '30vw') + '</div>' +
      '<div class="mm-t">' + surtitre('La maison') + '<blockquote class="cit monte">' + dit + '</blockquote>' +
      '<p class="mm-sig">' + mn(PRENOM ? e(PRENOM) + (F.creation ? ', depuis ' + e(F.creation) : '') : (F.creation ? 'la maison, depuis ' + e(F.creation) : 'la maison')) + '</p>' +
      lienP('maison', 'La famille, la pâte, le four', 'lien-f') + '</div></div></section>';
  }

  function index() {
    return '<section class="bloc index"><div class="l">' + surtitre('La carte en quatre mots') +
      '<ul class="idx">' + RUBRIQUES.map(function (r, i) {
        var n = PIZZAS.filter(function (p) { return p.cat === r.c; }).length;
        return '<li style="--i:' + i + '"><a href="#carte" data-p="carte" data-cible="r-' + r.c + '"><span class="idx-t">' + r.t + '</span>' +
          '<span class="idx-s"><em>' + r.s + '</em><small>' + (n ? n + (r.c === 'dessert' ? ' dessert' : ' pizza') + (n > 1 ? 's' : '') + (PIZZAS.some(function (p) { return p.cat === r.c && p.ex; }) ? ' en exemple' : '') : 'à venir') + '</small></span>' +
          '<span class="idx-ph" aria-hidden="true">' + img(r.ph, 'idx-i', '', '220px') + '</span></a></li>';
      }).join('') + '</ul>' +
      '<p class="note">' + (VRAIE ? 'La carte complète, avec les prix, se trouve page « La carte ».' : 'Exemples de pizzas, à remplacer par votre carte. Aucun prix n’est inventé.') + '</p></div></section>';
  }

  function aujourdhui() {
    var gauche;
    if (TYPE === 'camion') {
      var auj = emplDu(JOUR);
      gauche = surtitre('Ce soir') + titre(auj.length ? 'Le camion est sur la place.' : 'Où trouver le camion ?') +
        '<p class="txt">' + (auj.length ? auj.map(function (x) { return '<b>' + e(x.lieu || '') + '</b>' + (x.ville ? ', ' + e(x.ville) : '') + (x.heures ? ', ' + e(x.heures) : ''); }).join('<br>') :
          'Chaque jour sa place : ' + ici('ici, vos emplacements de la semaine') + '. Le programme complet est sur la page « La tournée ».') + '</p>' +
        '<div class="cta">' + lienP('tournee', 'La tournée de la semaine', 'bt bt-p') + appeler() + '</div>';
    } else {
      var h = horaireDu(JOUR);
      gauche = surtitre('Aujourd’hui, ' + JOURS[JOUR]) + titre(TYPE === 'emporter' ? 'On prépare, vous passez.' : 'À table, ou à emporter.') +
        '<p class="txt">' + (h === null ? ici('Ici, vos horaires du jour') : h ? 'Ouvert ' + e(h) + '.' : 'Fermé aujourd’hui.') + ' ' +
        (TYPE === 'emporter' ? 'Appelez ou envoyez votre commande par SMS : elle cuit pendant que vous arrivez.' : 'Pour emporter, appelez ou envoyez la commande par SMS : elle vous attend au comptoir.') + '</p>' +
        etatJour() + '<div class="cta">' + lienP('carte', 'Composer ma commande', 'bt bt-p') + appeler() + '</div>';
    }
    return '<section class="bloc auj"><div class="l"><div class="auj-t">' + gauche + '</div>' +
      '<div class="auj-ph">' + ph(TYPE === 'camion' ? 'camion-2' : 'four-1', 'plx', 'Le four', '(min-width: 900px) 55vw, 100vw') + '</div></div></section>';
  }

  function album() {
    var lst = ALBUM_PRO.map(function (p) { return { p: p }; });
    (PH.album || []).slice(0, Math.max(0, 5 - lst.length)).forEach(function (k) { lst.push({ k: k }); });
    var pro = lst.filter(function (x) { return x.p; }).length;
    return '<section class="bloc album"><div class="l">' + surtitre(pro ? 'En images' : 'Vos photos, ici') +
      titre(pro ? 'Chez ' + NOM + '.' : TYPE === 'camion' ? 'Le camion, le four, les pizzas.' : 'La salle, le four, les assiettes.') +
      '<div class="alb" data-n="' + lst.length + '">' + lst.map(function (x, i) {
        var r = x.p ? x.p.l / x.p.h : (F.dim && F.dim[x.k] ? F.dim[x.k][0] / F.dim[x.k][1] : 1.4);
        var im = x.p ? '<img class="ph-i" src="' + e(x.p.f) + '" alt="Photo de ' + e(NOM) + '" decoding="async" loading="lazy">' : img(x.k, 'ph-i', '', '(min-width: 900px) 33vw, 50vw');
        return '<figure class="ph alb-f" style="--r:' + r.toFixed(3) + ';--i:' + i + '"><span class="ph-c">' + im + '</span></figure>';
      }).join('') + '</div>' +
      '<p class="note">' + (pro === lst.length ? '' : pro ? 'Les premières photos sont les vôtres ; les suivantes sont des photos d’illustration.' : 'Photos d’illustration, à remplacer par les vôtres : la salle, la pâte, le four, la famille.') + '</p></div></section>';
  }

  function services() {
    var L = [];
    var defaut = { pizzeria: ['sur-place', 'emporter'], emporter: ['emporter'], camion: ['emporter', 'evenements'] }[TYPE];
    var lst = PRESTA.length ? PRESTA.slice() : defaut;
    if (TYPE === 'camion' && lst.indexOf('emporter') < 0) lst.unshift('emporter');
    var T = {
      'sur-place': ['Sur place', 'Une table dans la salle' + (TERRASSE ? ' ou en terrasse' : '') + ', à midi comme le soir.', 'salle'],
      'emporter': [TYPE === 'camion' ? 'Au camion' : 'À emporter', TYPE === 'camion' ? 'Commandez à l’avance par téléphone ou par SMS : votre pizza sort du four quand vous arrivez.' : 'Appelez ou écrivez : la pizza vous attend au comptoir, encore chaude.', 'carte'],
      'livraison': ['En livraison', 'Chez vous, dans les communes que l’on dessert.', 'emporter'],
      'four-a-bois': ['Au feu de bois', 'Un four très chaud : le bord gonfle, le dessous croustille.', 'maison'],
      'pate-maison': ['Pâte maison', 'Pétrie ici, reposée longtemps, étirée au dernier moment.', 'maison'],
      'terrasse': ['En terrasse', 'Quand il fait beau, les tables sortent.', 'salle'],
      'evenements': ['Pour vos fêtes', TYPE === 'camion' ? 'Le camion vient chez vous : anniversaires, mariages, comités, fêtes de village.' : 'Anniversaires, grandes tablées, repas d’équipe.', TYPE === 'camion' ? 'tournee' : (SALLE ? 'salle' : 'venir')]
    };
    lst.forEach(function (k) { if (T[k]) L.push(T[k]); });
    return '<section class="bloc services"><div class="l">' + surtitre('Comment on vous sert') +
      '<ol class="sv">' + L.map(function (x, i) {
        return '<li style="--i:' + i + '"><h3>' + x[0] + '</h3><p>' + x[1] + '</p>' + (NOMS[x[2]] ? lienP(x[2], NOMS[x[2]], 'lien-f') : '') + '</li>';
      }).join('') + '</ol></div></section>';
  }

  function appel(titreT) {
    return '<section class="bloc appel"><div class="l">' + titre(titreT || 'Une envie de pizza ?', 'grand') +
      '<div class="ap-d">' + (TEL ? '<a class="tel-g" href="' + TEL + '">' + TEL_AFF + '</a>' : '<p class="tel-g">' + ici('Ici, votre numéro') + '</p>') +
      '<p class="txt">' + (SMS_OK ? 'Appelez, ou composez votre commande sur la carte : elle part par SMS depuis votre téléphone.' : 'Appelez pour commander ou réserver.') + '</p>' +
      '<div class="cta">' + lienP('carte', 'Composer ma commande', 'bt bt-c') + '</div></div></div></section>';
  }

  function pAccueil() { return heros() + maison() + index() + aujourdhui() + album() + services() + appel(); }

  /* ---------- le message qui partira du téléphone du visiteur ---------- */
  function bulle(id, envoi) {
    return '<div class="bulle" id="' + id + '">' +
      '<p class="bu-l">' + (SMS_OK ? 'Le message qui partira de votre téléphone' : 'Ce que vous direz au téléphone') + '</p>' +
      '<div class="bu-msg"><p class="bu-a">' + (SMS_OK ? 'À : ' + e(NOM) + ', ' + e(F.mobile) : e(NOM) + (TEL_N ? ', ' + e(TEL_N) : '')) + '</p><div class="bu-b" aria-live="polite"></div></div>' +
      '<div class="cta">' + (SMS_OK ? '<a class="bt bt-p bu-sms" href="#">' + (envoi || 'Envoyer par SMS') + '</a>' : '') + appeler() + '</div>' +
      '<p class="note">Rien ne part tout seul : le message s’ouvre dans votre téléphone, vous l’envoyez vous-même.</p></div>';
  }

  /* ---------- la carte ---------- */
  function ligne(p) {
    return '<li class="pz" data-i="' + p.i + '" style="--i:' + p.i + '"><button type="button" class="pz-plus" aria-label="Ajouter ' + e(p.nom) + ' à la commande"><i></i></button>' +
      '<div class="pz-c"><p class="pz-n"><span class="pz-nom">' + e(p.nom) + '</span>' + (p.ex ? '<small class="ex">exemple</small>' : '') + '<i class="pz-fil"></i>' +
      '<span class="pz-p">' + (p.prix != null ? euros(p.prix) : '<span class="pz-pi">prix</span>') + '</span></p>' +
      '<p class="pz-ing">' + e(p.ing) + '</p></div><span class="pz-q mn" aria-hidden="true"></span></li>';
  }
  function pCarte() {
    var rub = RUBRIQUES.map(function (r, k) {
      var lst = PIZZAS.filter(function (p) { return p.cat === r.c; });
      if (!lst.length && r.c === 'speciale') lst = [];
      return '<section class="rub r-' + r.c + (k % 2 ? ' inv' : '') + '" id="r-' + r.c + '"><div class="rub-t">' +
        titre(r.t, 'rub-h') + '<p class="rub-s">' + mn(r.s) + '</p>' +
        ph(r.ph, 'ovale rub-ph', r.t, '(min-width: 900px) 26vw, 60vw') + '</div>' +
        '<ul class="pzs">' + (lst.length ? lst.map(ligne).join('') : '<li class="pz-vide">' + ici('Ici, vos ' + r.t.toLowerCase().replace('les ', '')) + '</li>') + '</ul></section>';
    }).join('');
    var modes = TYPE === 'camion' ? [['camion', 'À prendre au camion']] : [['emporter', 'À emporter']];
    if (LIVRE) modes.push(['livraison', 'En livraison']);
    return '<section class="carte-h"><div class="l">' + surtitre(e(NOM) + (VILLE ? '<span class="pt"></span>' + e(VILLE) : '')) + titre('Rouges et blanches.', 'geant', 'h1') +
      '<p class="h-mot monte">Touchez le petit rond d’une pizza pour l’ajouter à votre commande' + (TYPE === 'pizzeria' ? ' à emporter' : '') + '.</p>' +
      (VRAIE ? '' : '<p class="avert">' + mn('votre carte ici') + '<span>Les pizzas ci-dessous sont des exemples, à remplacer par les vôtres. Aucun prix n’est inventé.</span></p>') +
      (TAILLES ? '<p class="note">Tailles : ' + TAILLES.map(e).join(', ') + '. On choisit la taille dans la commande.</p>' : '') + '</div></section>' +
      '<div class="menu-imp"><div class="l">' + rub + '</div></div>' +
      '<section class="bloc commande" id="commande"><div class="l"><div class="co-g">' + surtitre('Votre commande') +
      titre(TYPE === 'camion' ? 'À prendre au camion.' : 'À emporter' + (LIVRE ? ' ou livrée.' : '.')) +
      '<ul class="co-l" id="co-l"></ul>' +
      (modes.length > 1 ? '<div class="choix" role="radiogroup" aria-label="Comment" id="co-mode">' + modes.map(function (m, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '" data-v="' + m[0] + '">' + m[1] + '</button>'; }).join('') + '</div>' : '') +
      '<p class="q">Pour quelle heure ?</p><div class="choix" role="radiogroup" aria-label="Heure" id="co-h">' + heures().map(function (h, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '">' + e(h) + '</button>'; }).join('') + '</div>' +
      '<label class="champ"><span>Au nom de</span><input id="co-nom" type="text" autocomplete="given-name" placeholder="Votre prénom"></label>' +
      (LIVRE ? '<label class="champ" id="co-adr-z" hidden><span>Adresse de livraison</span><input id="co-adr" type="text" autocomplete="street-address" placeholder="Numéro, rue, commune"></label>' : '') +
      '<p class="co-tot" id="co-tot"></p></div>' +
      '<div class="co-d">' + bulle('co-bulle', 'Envoyer la commande par SMS') + '</div></div></section>';
  }
  function heures() {
    var l = ['Dès que possible'];
    if (TYPE === 'camion') { var a = emplDu(JOUR); if (a.length) a.forEach(function (x) { creneaux(x.heures).forEach(function (c) { for (var m = Math.max(c[0], Math.ceil((MIN + 20) / 15) * 15); m <= c[1] - 15 && l.length < 7; m += 30) l.push('Vers ' + hm(m)); }); }); return l.length > 1 ? l : ['Dès que possible', 'Pour ce soir', 'Pour demain soir']; }
    var cr = creneaux(horaireDu(JOUR));
    if (!HOR) return ['Dès que possible', 'Pour ce midi', 'Pour ce soir'];
    cr.forEach(function (c) { for (var m = Math.max(c[0] + 15, Math.ceil((MIN + 20) / 15) * 15); m <= c[1] - 15 && l.length < 7; m += 15) l.push('Vers ' + hm(m)); });
    if (l.length === 1) { l = []; for (var k = 1; k <= 7; k++) { var j = (JOUR + k) % 7, c2 = creneaux(horaireDu(j)); if (c2.length) { l.push((k === 1 ? 'Demain' : maj(JOURS[j])) + ' vers ' + hm(c2[0][0] + 30)); l.push((k === 1 ? 'Demain' : maj(JOURS[j])) + ' vers ' + hm(c2[c2.length - 1][0] + 60)); break; } } if (!l.length) l = ['Dès que possible']; }
    return l;
  }

  /* ---------- la salle (pizzeria) ---------- */
  function joursResa() {
    var l = [];
    for (var k = 0; k < 10 && l.length < 8; k++) {
      var d = new Date(MAINTENANT.getTime() + k * 864e5), j = d.getDay(), h = horaireDu(j);
      var ferme = HOR ? !creneaux(h).length : false;
      if (k === 0 && HOR) { var cr = creneaux(h); ferme = !cr.some(function (c) { return c[1] - 30 > MIN; }); }
      l.push({ k: k, d: d, j: j, ferme: ferme, nom: k === 0 ? 'Aujourd’hui' : k === 1 ? 'Demain' : maj(JOURS[j]), date: d.getDate() + ' ' + MOIS[d.getMonth()] });
    }
    return l;
  }
  var JR = joursResa();
  function pSalle() {
    var nbs = [1, 2, 3, 4, 5, 6, 7, 8];
    return '<section class="page-h"><div class="l">' + surtitre('Sur place' + (TERRASSE ? ', et en terrasse' : '')) + titre('Prenez place.', 'geant', 'h1') +
      '<p class="h-mot monte">Des tables pour deux, pour six, pour un anniversaire ; des pizzas qui arrivent fumantes, et le temps de les manger.</p></div></section>' +
      '<section class="bloc salle-g"><div class="l">' + ph('salle-1', 'sg-1 plx', 'La salle', '(min-width: 900px) 62vw, 100vw') +
      '<div class="sg-t">' + titre('Une table vous attend.') + '<p class="txt">' + ici('Ici, quelques mots sur votre salle : combien de couverts, le coin des familles, la table près du four.') + '</p>' +
      ph('salle-2', 'sg-2', 'Une table dressée', '(min-width: 900px) 26vw, 60vw') + '</div></div></section>' +
      (TERRASSE ? '<section class="bloc terrasse"><div class="l">' + ph('terrasse-1', 'plx tr-ph', 'La terrasse', '100vw') +
        '<div class="tr-t">' + surtitre('Les beaux jours') + titre('La terrasse.') + '<p class="txt">Quand il fait beau, les tables sortent. ' + ici('Ici, le nombre de tables et la saison de la terrasse.') + '</p></div></div></section>' : '') +
      '<section class="bloc resa" id="resa"><div class="l"><div class="re-g">' + surtitre('Réserver') + titre('Combien serez-vous ?') +
      '<div class="nbs" role="radiogroup" aria-label="Nombre de personnes" id="re-n">' + nbs.map(function (n) { return '<button type="button" role="radio" aria-checked="' + (n === 2) + '" data-v="' + n + '">' + n + '</button>'; }).join('') + '<button type="button" role="radio" aria-checked="false" data-v="9" class="plus9">9 et plus</button></div>' +
      '<p class="q">Quel jour ?</p><div class="jrs" role="radiogroup" aria-label="Jour" id="re-j">' + JR.map(function (x, i) {
        return '<button type="button" role="radio" aria-checked="false" data-k="' + i + '"' + (x.ferme ? ' disabled' : '') + '><b>' + x.nom + '</b><span>' + (x.ferme ? 'fermé' : x.date) + '</span></button>';
      }).join('') + '</div>' +
      '<p class="q">Vers quelle heure ?</p><div class="choix" role="radiogroup" aria-label="Heure" id="re-h"></div>' +
      '<label class="champ"><span>Au nom de</span><input id="re-nom" type="text" autocomplete="family-name" placeholder="Votre nom"></label></div>' +
      '<div class="re-d">' + bulle('re-bulle', 'Envoyer la demande par SMS') + '</div></div></section>' +
      '<section class="bloc tablees"><div class="l">' + surtitre('Les grandes tablées') + '<ul class="tb">' +
      ['Anniversaires', 'Repas de famille', 'Équipes et associations', 'Après le match'].map(function (t, i) { return '<li style="--i:' + i + '">' + t + '</li>'; }).join('') +
      '</ul><p class="txt">Au-delà de huit, appelez : on prépare la grande table et, si vous voulez, les pizzas arrivent au milieu, pour partager.</p></div></section>' + appel('À tout à l’heure ?');
  }

  /* ---------- à emporter, livraison ---------- */
  function pEmporter() {
    var com = F.communes || [];
    return '<section class="page-h"><div class="l">' + surtitre(LIVRE ? 'À emporter et en livraison' : 'À emporter') + titre(LIVRE ? 'Au comptoir, ou chez vous.' : 'Passez la prendre.', 'geant', 'h1') +
      '<p class="h-mot monte">Vous choisissez sur la carte, vous envoyez la commande par SMS ou vous appelez, et la pizza part au four.</p></div></section>' +
      '<section class="bloc emp"><div class="l">' + ph('emporter-1', 'em-1 plx', 'Une pizza dans sa boîte', '(min-width: 900px) 56vw, 100vw') +
      '<div class="em-t">' + titre('Encore chaude.') + '<p class="txt">Une pizza se mange quelques minutes après sa sortie du four. On la prépare pour l’heure que vous donnez : passez la prendre, elle vous attend.</p>' +
      '<dl class="info"><div><dt>Le temps de préparation</dt><dd>' + ici('Ici, votre délai habituel') + '</dd></div><div><dt>Le paiement</dt><dd>' + ici('Ici, les moyens acceptés') + '</dd></div></dl>' +
      lienP('carte', 'Composer ma commande', 'bt bt-p') + '</div>' + ph('emporter-2', 'em-2', 'Des pizzas prêtes', '(min-width: 900px) 24vw, 60vw') + '</div></section>' +
      (LIVRE ? '<section class="bloc livr"><div class="l"><div class="lv-t">' + surtitre('La livraison') + titre('On livre à…') +
        '<label class="champ"><span>Votre commune</span><input id="lv-c" type="text" placeholder="Tapez votre commune" autocomplete="address-level2"></label><p class="lv-r" id="lv-r" aria-live="polite"></p>' +
        '<dl class="info"><div><dt>Le minimum de commande</dt><dd>' + ici('Ici, votre minimum') + '</dd></div><div><dt>Les frais</dt><dd>' + ici('Ici, vos frais de livraison') + '</dd></div><div><dt>Les soirs de livraison</dt><dd>' + ici('Ici, vos soirs et vos heures') + '</dd></div></dl></div>' +
        '<ul class="communes">' + (com.length ? com.map(function (c, i) { return '<li style="--i:' + i + '">' + e(c) + '</li>'; }).join('') : '') + '<li class="c-ici">' + ici(com.length ? 'et les autres communes livrées' : 'Ici, les communes livrées') + '</li></ul></div></section>' : '') +
      appel('On la met au four ?');
  }

  /* ---------- la tournée (camion) ---------- */
  function pTournee() {
    var lignes = ORDRE.map(function (j, k) {
      var l = emplDu(j), auj = j === JOUR;
      var corps = l.length ? l.map(function (x) { return '<span class="tn-l"><b>' + e(x.lieu || '') + '</b>' + (x.ville ? '<em>' + e(x.ville) + '</em>' : '') + '</span><span class="tn-h">' + e(x.heures || '') + '</span>'; }).join('')
        : (EMPL.length ? '<span class="tn-l tn-repos">Le camion se repose</span><span class="tn-h"></span>' : '<span class="tn-l">' + ici('Ici, la place du ' + JOURS[j]) + '<em>' + ici('la commune') + '</em></span><span class="tn-h">' + ici('vos heures') + '</span>');
      return '<li class="' + (auj ? 'auj' : '') + '" style="--i:' + k + '"><span class="tn-j">' + maj(JOURS[j]) + (auj ? mn('aujourd’hui', 'tn-a') : '') + '</span>' + corps + '</li>';
    }).join('');
    var occas = ['Anniversaire', 'Mariage', 'Entreprise', 'Fête de village', 'Autre'];
    var res = [F.facebook ? '<a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '', F.instagram ? '<a href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : ''].filter(Boolean);
    return '<section class="page-h"><div class="l">' + surtitre('Jour par jour, place par place') + titre('Où est le camion ?', 'geant', 'h1') +
      '<p class="h-mot monte">Le camion change de place chaque soir. Voici où le trouver cette semaine ; commandez à l’avance, votre pizza sort du four quand vous arrivez.</p></div></section>' +
      '<section class="bloc tournee"><div class="l"><ol class="tn">' + lignes + '</ol>' +
      '<p class="note">' + (res.length ? 'Un changement de dernière minute ? Il est annoncé sur ' + res.join(' et ') + '.' : ici('Ici, votre page Facebook ou Instagram pour les changements de dernière minute.')) + '</p></div></section>' +
      '<section class="bloc camion-g"><div class="l">' + ph('camion-1', 'cg-1 plx', 'Le camion', '(min-width: 900px) 60vw, 100vw') +
      '<div class="cg-t">' + titre('Un four sur roues.') + '<p class="txt">Le camion arrive, le four chauffe, et les premières pizzas sortent pendant que la file se forme. ' + ici('Ici, quelques mots sur votre camion et votre four.') + '</p></div></div></section>' +
      '<section class="bloc resa priv" id="priv"><div class="l"><div class="re-g">' + surtitre('Le camion chez vous') + titre('Pour votre fête.') +
      '<p class="q">L’occasion</p><div class="choix" role="radiogroup" aria-label="Occasion" id="pv-o">' + occas.map(function (o, i) { return '<button type="button" role="radio" aria-checked="' + (i === 0) + '">' + o + '</button>'; }).join('') + '</div>' +
      '<p class="q">Combien de personnes ?</p><div class="choix" role="radiogroup" aria-label="Personnes" id="pv-n">' + ['Moins de 30', '30 à 60', '60 à 100', 'Plus de 100'].map(function (o, i) { return '<button type="button" role="radio" aria-checked="' + (i === 1) + '">' + o + '</button>'; }).join('') + '</div>' +
      '<div class="deux"><label class="champ"><span>La date</span><input id="pv-d" type="date"></label><label class="champ"><span>La commune</span><input id="pv-l" type="text" placeholder="Où ?"></label></div>' +
      '<label class="champ"><span>Votre prénom</span><input id="pv-nom" type="text" autocomplete="given-name" placeholder="Votre prénom"></label></div>' +
      '<div class="re-d">' + bulle('pv-bulle', 'Envoyer la demande par SMS') + '</div></div></section>' + appel('Ce soir, on vous garde une pizza ?');
  }

  /* ---------- la maison ---------- */
  var QS = [
    ['Peut-on commander par téléphone ?', 'Oui : appelez' + (SMS_OK ? ', ou envoyez votre commande par SMS depuis la carte.' : '.') + ' Donnez l’heure qui vous arrange, la pizza sera prête.'],
    ['Faites-vous des pizzas sans gluten, ou végétariennes ?', 'Plusieurs pizzas de la carte sont sans viande. ' + ici('Ici, votre réponse pour le sans gluten et les allergies.')],
    ['Comment réchauffer une pizza à emporter ?', 'Quelques minutes au four bien chaud, directement sur la grille : le dessous redevient croustillant. Le micro-ondes la ramollit.'],
    TYPE === 'camion' ? ['Le camion peut-il venir à une fête ?', 'Oui, demandez-le sur la page « La tournée » : la date, le lieu, le nombre de personnes.'] : ['Peut-on venir à beaucoup ?', 'Oui, appelez quelques jours avant : on prépare la grande table.'],
    ['Comment payer ?', ici('Ici, les moyens de paiement acceptés.')]
  ];
  function pMaison() {
    var four = BOIS ? 'Le feu de bois.' : 'Le four.';
    return '<section class="page-h"><div class="l">' + surtitre(PRENOM ? e(PRENOM) + ' et les siens' : 'Ceux qui la tiennent') + titre('Une affaire de famille.', 'geant', 'h1') +
      '<p class="h-mot monte">' + (TYPE === 'camion' ? 'Un camion pizza' : 'Une pizzeria') + ' se tient à plusieurs : celui qui étire la pâte, celle qui prend les commandes, et ceux qui reviennent chaque vendredi.</p></div></section>' +
      '<section class="bloc chap ch-famille"><div class="l">' +
      (estPro('famille') ? ph('famille', 'ch-ph plx', 'La famille', '(min-width: 900px) 50vw, 100vw') :
        '<div class="ch-fam">' + ph('famille', 'ch-ph plx', 'Une tablée', '(min-width: 900px) 50vw, 100vw') + '<p class="cadre-note">' + mn('ici, la photo de votre famille') + '<small>devant le four, au comptoir, en salle</small></p></div>') +
      '<div class="ch-t">' + titre('La famille.') + '<p class="txt">' + (PRENOM ? '<b>' + e(PRENOM) + '</b> vous accueille. ' : '') +
      ici('Ici, votre histoire : qui a ouvert, depuis quand, qui est au four et qui vous reçoit.') + '</p>' +
      (F.creation ? '<p class="depuis"><span>depuis</span><b>' + e(F.creation) + '</b></p>' : '') + ph('famille-2', 'ch-mini', 'Le partage', '(min-width: 900px) 22vw, 50vw') + '</div></div></section>' +
      '<section class="bloc chap ch-pate inv"><div class="l">' + ph('pate-1', 'ch-ph plx', 'La pâte qu’on étire', '(min-width: 900px) 50vw, 100vw') +
      '<div class="ch-t">' + titre('La pâte.') + '<p class="txt">Farine, eau, sel, un peu de levure, et surtout du temps : la pâte lève, se repose, puis on l’étire du bout des doigts au dernier moment, sans rouleau, pour garder l’air dans le bord.</p>' +
      '<p class="txt">' + ici('Ici, combien de temps repose la vôtre, et votre farine.') + '</p>' + ph('pate-2', 'ch-mini', 'Les pâtons', '(min-width: 900px) 22vw, 50vw') + '</div></div></section>' +
      '<section class="bloc chap ch-four"><div class="l">' + ph('four-2', 'ch-ph plx', 'Le four', '(min-width: 900px) 50vw, 100vw') +
      '<div class="ch-t">' + titre(four) + '<p class="txt">' + (BOIS ? 'Le bois monte le four à une chaleur que l’électrique n’atteint pas : la pizza cuit en quelques minutes, le bord gonfle et se tache de brun, le dessous croustille.' : 'Un four très chaud cuit la pizza en quelques minutes : le bord gonfle, le dessous croustille, la garniture reste fraîche.') + '</p>' +
      '<p class="txt">' + ici('Ici, votre four : son nom, son âge, sa chaleur.') + '</p></div></div></section>' +
      '<section class="bloc produits"><div class="l">' + surtitre('Ce qu’on met dessus') + titre('Les produits.') +
      '<div class="pr">' + [['prod-1', 'La tomate'], ['prod-2', 'La mozzarella'], ['prod-3', 'Le basilic'], ['prod-4', 'L’huile d’olive']].map(function (x, i) {
        return '<div class="pr-i" style="--i:' + i + '">' + ph(x[0], 'pr-ph', x[1], '(min-width: 900px) 22vw, 50vw') + '<p>' + x[1] + '</p></div>';
      }).join('') + '</div><p class="note">' + ici('Ici, vos fournisseurs : le maraîcher, la fromagerie, le moulin.') + '</p></div></section>' +
      '<section class="bloc faq"><div class="l"><div class="fq-t">' + surtitre('On nous demande souvent') + titre('Les questions.') + '</div><div class="fq">' +
      QS.map(function (q, i) { return '<details' + (i === 0 ? ' open' : '') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div></section>';
  }

  /* ---------- venir / contact ---------- */
  function horaires() {
    return '<table class="hor"><caption class="vh">Horaires de la semaine</caption><tbody>' + ORDRE.map(function (j) {
      var h = horaireDu(j), auj = j === JOUR;
      var v = TYPE === 'camion' ? (emplDu(j).length ? emplDu(j).map(function (x) { return e(x.lieu || '') + (x.heures ? ', ' + e(x.heures) : ''); }).join(' ; ') : (EMPL.length ? 'repos' : ici('vos heures')))
        : (h === null ? ici('vos heures') : h ? e(h) : '<span class="ferme">fermé</span>');
      return '<tr class="' + (auj ? 'auj' : '') + '"><th scope="row">' + maj(JOURS[j]) + (auj ? mn('aujourd’hui', 'tn-a') : '') + '</th><td>' + v + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function pVenir() {
    var adr = F.adresse || '';
    var carte = adr ? 'https://www.openstreetmap.org/search?query=' + encodeURIComponent(adr) : '';
    var com = F.communes || [];
    var res = [F.facebook ? ['Facebook', 'https://www.facebook.com/' + F.facebook] : null, F.instagram ? ['Instagram', 'https://www.instagram.com/' + F.instagram] : null].filter(Boolean);
    return '<section class="page-h"><div class="l">' + surtitre(TYPE === 'camion' ? 'Nous joindre' : 'Nous trouver') + titre(TYPE === 'camion' ? 'Un appel suffit.' : 'Passez nous voir.', 'geant', 'h1') + '</div></section>' +
      '<section class="bloc venir"><div class="l"><div class="vn-t">' +
      (TYPE === 'camion' ? '<p class="adr">Chaque soir sa place<small>' + (VILLE ? 'autour de ' + e(VILLE) : '') + '</small></p>' + lienP('tournee', 'La tournée de la semaine', 'lien-f') :
        '<p class="adr">' + (adr ? e(adr) : ici('Ici, votre adresse')) + '<small>' + e(VILLE) + (F.dans ? ', ' + e(F.dans) : '') + '</small></p>' + (carte ? '<a class="lien-f" href="' + e(carte) + '" target="_blank" rel="noopener">Ouvrir le plan</a>' : '')) +
      etatJour() +
      '<dl class="info cont">' +
      (F.mobile ? '<div><dt>Portable, appel ou SMS</dt><dd><a href="tel:' + intl(F.mobile) + '">' + e(F.mobile) + '</a></dd></div>' : '') +
      (F.fixe ? '<div><dt>Téléphone</dt><dd><a href="tel:' + intl(F.fixe) + '">' + e(F.fixe) + '</a></dd></div>' : '') +
      (!TEL_N ? '<div><dt>Téléphone</dt><dd>' + ici('Ici, votre numéro') + '</dd></div>' : '') +
      (F.mail ? '<div><dt>Courriel</dt><dd><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></dd></div>' : '') +
      (res.length ? '<div><dt>Ailleurs</dt><dd>' + res.map(function (r) { return '<a href="' + e(r[1]) + '" target="_blank" rel="noopener">' + r[0] + '</a>'; }).join(', ') + '</dd></div>' : '') +
      '</dl>' + (com.length ? '<p class="txt voisins">On vient aussi de ' + com.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.</p>' : '') + '</div>' +
      '<div class="vn-d">' + surtitre(TYPE === 'camion' ? 'La semaine' : 'Les horaires') + horaires() + ph(TYPE === 'camion' ? 'camion-2' : 'venir', 'vn-ph', 'La devanture', '(min-width: 900px) 40vw, 100vw') + '</div></div></section>' + appel();
  }

  /* ---------- pied ---------- */
  var AUTRES = { pizzeria: ['les pizzas du moment', 'la carte des vins', 'le menu des enfants', 'privatiser la salle', 'les bons cadeaux', 'on recrute'],
    emporter: ['les pizzas du moment', 'la carte de fidélité', 'les formules du midi', 'les commandes de groupe', 'on recrute'],
    camion: ['le calendrier du mois', 'les pizzas de saison', 'le camion pour vos fêtes', 'les marchés d’été', 'les photos du camion'] }[TYPE];
  var pied = '<footer class="pied"><div class="l"><div class="pd-h"><p class="pd-nom">' + e(NOM) + '</p><p class="pd-m">' + mn(e(METIER) + (VILLE ? ', ' + e(VILLE) : '')) + '</p></div>' +
    '<div class="pd-g"><nav class="pd-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="pd-plus"><p>Ce site peut avoir autant de pages qu’il en faut. Par exemple :</p><ul>' + AUTRES.map(function (p) { return '<li>' + e(p) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pd-c">' + (TEL ? '<a href="' + TEL + '">' + TEL_AFF + '</a>' : '') + (F.adresse ? '<p>' + e(F.adresse) + '</p>' : '') + '</div></div>' +
    '<div class="pd-b"><p class="pd-cr">' + ((F.credits || []).length ? 'Photos d’illustration : ' + F.credits.map(e).join(', ') + ' (Pexels).' : '') + '</p>' +
    '<p class="pd-ap">Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura</small></span></a>' +
    '<p class="pd-fin">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';

  /* ---------- le pâton (changements de page) ---------- */
  var paton = '<div class="paton" id="paton" aria-hidden="true"><i class="pt-d" id="pt-d"></i><p class="pt-t" id="pt-t"></p></div>';

  var CONSTR = { accueil: pAccueil, carte: pCarte, salle: pSalle, emporter: pEmporter, tournee: pTournee, maison: pMaison, venir: pVenir };
  function typo(h) { return h.replace(/ ([?!:;»])/g, '\u202f$1').replace(/« /g, '«\u202f').replace(/\b(0\d) (\d\d) (\d\d) (\d\d) (\d\d)\b/g, '$1\u00a0$2\u00a0$3\u00a0$4\u00a0$5').replace(/(\d) (h|€|personnes)/g, '$1\u00a0$2'); }
  B.insertAdjacentHTML('afterbegin', typo(bande + tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page p-' + p[0] + '" data-page="' + p[0] + '" hidden>' + CONSTR[p[0]]() + '</div>';
  }).join('') + '</main>' + pied + paton));

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.25 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function hauteurTete() { var t = $('#tete'); return t ? t.offsetHeight : 64; }
  function vers(el, immediat) {
    var y = el.getBoundingClientRect().top + window.scrollY - hauteurTete() - 18;
    if (lenis) lenis.scrollTo(y, { duration: immediat ? 0 : 1.3, immediate: !!immediat, force: true }); else window.scrollTo({ top: y, behavior: immediat ? 'auto' : 'smooth' });
  }

  /* ---------- arrivées au défilement ---------- */
  var vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: .06 });
  /* 10/12, seconde passe : après un saut (ancre, lien, retour), l'observateur ne voit pas ce qu'on a sauté ; on le montre au défilement suivant. */
  var vAttente = new Set(), vRaf = 0;
  function guetteEl(el) { vigie.observe(el); vAttente.add(el); }
  function vRattrape() { vRaf = 0; var h = innerHeight * 0.94; vAttente.forEach(function (el) { var r = el.getBoundingClientRect(); if (!el.isConnected || el.classList.contains('vu')) { vAttente.delete(el); return; } if (r.height && r.top < h) { el.classList.add('vu'); vigie.unobserve(el); vAttente.delete(el); } }); }
  addEventListener('scroll', function () { if (!vRaf && vAttente.size) vRaf = requestAnimationFrame(vRattrape); }, { passive: true });
  function observer(page) {
    $$('.tm, .nom, .sur, .ph, .monte, .mn, .idx li, .sv li, .pz, .tn li, .tb li, .communes li, .pr-i, .etat, .cit, .hor tr, .double, .cadre-v', page).forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (FIXE) el.classList.add('vu'); else guetteEl(el);
    });
  }

  /* ---------- parallaxe très légère (positions lues au changement de page et au redimensionnement seulement) ---------- */
  var PLX = [], hauteurVue = innerHeight;
  function mesurer() {
    hauteurVue = innerHeight;
    var y0 = window.scrollY;
    PLX = $$('.page:not([hidden]) .plx .ph-i').map(function (im) {
      var f = im.closest('.plx'), r = f.getBoundingClientRect();
      return { el: im, haut: r.top + y0, h: r.height };
    });
    bouger(lenis ? lenis.scroll : window.scrollY);
  }
  function bouger(y) {
    if (CALME || FIXE) return;
    for (var i = 0; i < PLX.length; i++) {
      var p = PLX[i], c = (p.haut + p.h / 2 - y - hauteurVue / 2) / (hauteurVue + p.h);
      if (c < -1 || c > 1) continue;
      p.el.style.transform = 'translate3d(0,' + (c * 7).toFixed(2) + '%,0) scale(1.14)';
    }
  }

  // le nom de l'accueil : une taille qui tient dans sa colonne (mots jamais coupés)
  function ajuster(racine) {
    $$('.nom', racine).forEach(function (h) {
      h.style.fontSize = '';
      var col = h.clientWidth; if (!col) return;
      var ligneSeule = h.classList.contains('ajuste-ligne'), maxH = Math.min(innerHeight * (innerWidth < 700 ? .12 : ligneSeule ? .21 : .175), ligneSeule ? 260 : 190);
      var test = D.createElement('span'); test.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font:inherit;font-size:100px;letter-spacing:inherit';
      h.appendChild(test);
      var mots = NOM.split(' '), plusLong = 0;
      mots.forEach(function (m) { test.textContent = m; plusLong = Math.max(plusLong, test.offsetWidth); });
      test.textContent = NOM; var tout = test.offsetWidth;
      h.removeChild(test);
      var f;
      if (h.classList.contains('ajuste-ligne') && innerWidth >= 700) f = Math.min(col / tout * 100 * .98, maxH);
      else {
        // au plus deux lignes : chaque ligne tient dans la colonne
        var ligne2 = tout;
        for (var k = 1; k < mots.length; k++) {
          test.textContent = mots.slice(0, k).join(' '); h.appendChild(test); var a = test.offsetWidth;
          test.textContent = mots.slice(k).join(' '); var b = test.offsetWidth; h.removeChild(test);
          ligne2 = Math.min(ligne2, Math.max(a, b));
        }
        f = Math.min(col / Math.max(plusLong, ligne2) * 100 * .97, maxH);
      }
      h.style.fontSize = Math.floor(f) + 'px';
    });
  }
  // l'album : rangées justifiées
  function ranger(racine) {
    $$('.alb', racine).forEach(function (g) {
      var fig = $$('.alb-f', g); if (!fig.length) return;
      var W = g.clientWidth || innerWidth * .9, cible = innerWidth < 700 ? 170 : innerWidth < 1100 ? 260 : Math.min(380, innerHeight * .5);
      var r = fig.map(function (f) { return parseFloat(f.style.getPropertyValue('--r')) || 1; }), tot = r.reduce(function (a, b) { return a + b; }, 0);
      var n = Math.max(1, Math.round(tot * cible / W)), part = tot / n, rangs = [[]], acc = 0;
      fig.forEach(function (f, i) {
        if (acc + r[i] / 2 > part * rangs.length && rangs.length < n && rangs[rangs.length - 1].length) rangs.push([]);
        rangs[rangs.length - 1].push(f); acc += r[i];
      });
      g.textContent = '';
      rangs.forEach(function (l) { var d = D.createElement('div'); d.className = 'alb-r'; l.forEach(function (f) { d.appendChild(f); }); g.appendChild(d); });
    });
  }
  var tAj; window.addEventListener('resize', function () { clearTimeout(tAj); tAj = setTimeout(function () { var pg = $('.page:not([hidden])'); ajuster(pg); ranger(pg); mesurer(); }, 160); });

  $$('.heros img').forEach(function (i) { i.loading = 'eager'; });
  /* ---------- pages et pâton ---------- */
  var courante = null, enCours = false;
  var paton = $('#paton'), ptD = $('#pt-d'), ptT = $('#pt-t');
  function montrer(id, cible) {
    $$('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    $$('[data-p]').forEach(function (l) { if (l.dataset.p === id && !l.dataset.cible) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    courante = id; H.dataset.page = id;
    var pg = $('.page[data-page="' + id + '"]');
    enHaut(); ajuster(pg); ranger(pg); observer(pg);
    if (lenis) lenis.resize();
    D.title = NOM + (id === 'accueil' ? ', ' + METIER.toLowerCase() + (VILLE ? ' à ' + VILLE : '') : ', ' + NOMS[id].toLowerCase());
    requestAnimationFrame(function () {
      mesurer();
      if (cible) { var c = D.getElementById(cible); if (c) { $$('.ph, .tm, .monte, .pz, .sur', c).forEach(function (x) { x.classList.add('vu'); }); vers(c, true); } }
    });
  }
  function aller(id, x, y, cible) {
    if (!NOMS[id]) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (cible) { var c = D.getElementById(cible); if (c) vers(c); } else if (lenis) lenis.scrollTo(0, { duration: 1 }); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (CALME || !paton) { montrer(id, cible); return; }
    if (enCours) return;
    enCours = true;
    var w = innerWidth, h = innerHeight;
    x = x == null ? w / 2 : x; y = y == null ? h / 2 : y;
    var R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 4;
    ptD.style.left = x + 'px'; ptD.style.top = y + 'px'; ptD.style.width = ptD.style.height = (2 * R) + 'px'; ptD.style.margin = (-R) + 'px 0 0 ' + (-R) + 'px';
    ptT.textContent = '';
    paton.style.setProperty('--trou', '0px');
    paton.className = 'paton etale';
    setTimeout(function () { montrer(id, cible); paton.className = 'paton etale tient'; }, 620);
    setTimeout(function () { paton.style.setProperty('--trou', Math.ceil(Math.hypot(w, h) / 2 + 40) + 'px'); paton.className = 'paton ouvre'; }, 960);
    setTimeout(function () { paton.className = 'paton'; paton.style.setProperty('--trou', '0px'); enCours = false; }, 1900);
  }
  function lireAncre() { var h = location.hash.replace('#', ''); return NOMS[h] ? h : null; }
  D.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[data-p]');
    if (!l) return;
    ev.preventDefault();
    var id = l.dataset.p;
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id, ev.clientX || null, ev.clientY || null, l.dataset.cible || null);
  });
  window.addEventListener('popstate', function () { aller(lireAncre() || 'accueil'); });

  /* ---------- menu du téléphone ---------- */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; burger.setAttribute('aria-expanded', 'false'); burger.textContent = 'Menu'; H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    var o = menu.hidden; menu.hidden = !o; burger.setAttribute('aria-expanded', String(o)); burger.textContent = o ? 'Fermer' : 'Menu'; H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- en-tête : un filet apparaît une fois le haut passé ---------- */
  var tete = $('#tete'), bas = false;
  function surDefile(y) {
    var b = y > 30;
    if (b !== bas) { bas = b; tete.classList.toggle('bas', b); }
    bouger(y);
  }
  if (lenis) lenis.on('scroll', function (l) { surDefile(l.scroll); }); else window.addEventListener('scroll', function () { surDefile(window.scrollY); }, { passive: true });

  /* ---------- petits outils des formulaires ---------- */
  function radios(id, surChange) {
    var g = $('#' + id); if (!g) return function () { return null; };
    g.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b || b.disabled) return;
      $$('button', g).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
      if (surChange) surChange(b);
    });
    g.addEventListener('keydown', function (ev) {
      if (['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].indexOf(ev.key) < 0) return;
      ev.preventDefault();
      var l = $$('button:not([disabled])', g), i = l.indexOf(D.activeElement), n = l[(i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length];
      n.focus(); n.click();
    });
    return function () { var b = $('button[aria-checked="true"]', g); return b; };
  }
  function ecrireBulle(id, txt) {
    var bu = $('#' + id); if (!bu) return;
    txt = txt.replace(/[  ]/g, ' ');
    var b = $('.bu-b', bu);
    b.innerHTML = txt.split('\n').map(function (l) { return '<span>' + e(l).replace(/ ([?!:;])/g, ' $1') + '</span>'; }).join('');
    var s = $('.bu-sms', bu); if (s) s.setAttribute('href', smsLien(txt));
    bu.classList.remove('frappe'); void bu.offsetWidth; bu.classList.add('frappe');
  }

  /* ---------- la commande ---------- */
  var lignes = [];
  var coL = $('#co-l'), coTot = $('#co-tot'), nb = $('#nb');
  var heureCo = radios('co-h', majCommande);
  var modeCo = radios('co-mode', function () { var z = $('#co-adr-z'); if (z) z.hidden = modeCo().dataset.v !== 'livraison'; majCommande(); });
  function ajouter(i) {
    var p = PIZZAS[i]; if (!p) return;
    var ex = null; lignes.forEach(function (l) { if (l.i === i) ex = l; });
    if (ex) ex.n++; else lignes.push({ i: i, n: 1, t: TAILLES && p.cat !== 'dessert' ? 0 : -1 });
    dessinerCommande(i);
  }
  function dessinerCommande(nouvelle) {
    var total = 0, connu = true, n = 0;
    coL.innerHTML = lignes.length ? lignes.map(function (l, k) {
      var p = PIZZAS[l.i]; n += l.n;
      if (p.prix == null) connu = false; else total += p.prix * l.n;
      return '<li class="' + (l.i === nouvelle ? 'neuve' : '') + '"><span class="co-n">' + l.n + '</span><span class="co-p"><b>' + e(p.nom) + '</b>' +
        (l.t >= 0 ? '<select data-k="' + k + '" aria-label="Taille">' + TAILLES.map(function (t, j) { return '<option value="' + j + '"' + (j === l.t ? ' selected' : '') + '>' + e(t) + '</option>'; }).join('') + '</select>' : '') + '</span>' +
        '<span class="co-m"><button type="button" data-k="' + k + '" data-d="-1" aria-label="Une de moins">−</button><button type="button" data-k="' + k + '" data-d="1" aria-label="Une de plus">+</button></span></li>';
    }).join('') : '<li class="co-vide">' + mn('rien pour l’instant', 'vu') + '<span>Touchez le petit rond à gauche d’une pizza de la carte.</span></li>';
    coTot.innerHTML = lignes.length ? (connu ? 'Total indiqué sur la carte : <b>' + euros(total) + '</b>' : 'Le total vous est confirmé ' + (SMS_OK ? 'en retour.' : 'au téléphone.')) : '';
    nb.textContent = n; nb.hidden = !n; tete.classList.toggle('a-cmd', !!n);
    $$('.pz').forEach(function (li) {
      var q = 0; lignes.forEach(function (l) { if (l.i === +li.dataset.i) q += l.n; });
      $('.pz-q', li).textContent = q ? '× ' + q : '';
      li.classList.toggle('pris', !!q);
    });
    majCommande();
  }
  function majCommande() {
    if (!coL) return;
    var mode = modeCo() ? modeCo().dataset.v : (TYPE === 'camion' ? 'camion' : 'emporter');
    var h = heureCo() ? heureCo().textContent : 'Dès que possible';
    var nom = ($('#co-nom') || {}).value || '';
    var adr = ($('#co-adr') || {}).value || '';
    var auj = emplDu(JOUR);
    var t = 'Bonjour, je voudrais commander ' + (mode === 'livraison' ? 'en livraison' : mode === 'camion' ? 'au camion' + (auj.length && auj[0].lieu ? ' (' + auj[0].lieu + ')' : '') : 'à emporter') + ', ' + (h === 'Dès que possible' ? 'dès que possible' : h.charAt(0).toLowerCase() + h.slice(1)) + ' :';
    if (lignes.length) lignes.forEach(function (l) { var p = PIZZAS[l.i]; t += '\n' + l.n + ' ' + p.nom + (l.t >= 0 ? ' (' + TAILLES[l.t].toLowerCase() + ')' : ''); });
    else t += '\n(vos pizzas)';
    if (mode === 'livraison') t += '\nÀ livrer : ' + (adr || '(votre adresse)');
    t += '\nAu nom de ' + (nom || '(votre prénom)') + '. Merci !';
    ecrireBulle('co-bulle', t);
  }
  $$('.pz-plus').forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.closest('.pz'); ajouter(+li.dataset.i);
      li.classList.remove('pop'); void li.offsetWidth; li.classList.add('pop');
    });
  });
  if (coL) {
    coL.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var l = lignes[+b.dataset.k]; if (!l) return;
      l.n += +b.dataset.d; if (l.n <= 0) lignes.splice(+b.dataset.k, 1);
      dessinerCommande();
    });
    coL.addEventListener('change', function (ev) { var s = ev.target.closest('select'); if (!s) return; lignes[+s.dataset.k].t = +s.value; majCommande(); });
    ['co-nom', 'co-adr'].forEach(function (id) { var x = $('#' + id); if (x) x.addEventListener('input', majCommande); });
    dessinerCommande();
  }

  /* ---------- réserver une table ---------- */
  if ($('#re-n')) {
    var nbR = radios('re-n', majResa), jourR, heureR;
    function heuresDu(x) {
      var cr = HOR ? creneaux(horaireDu(x.j)) : [];
      var l = [];
      if (!cr.length) return ['Le midi', 'Le soir'];
      cr.forEach(function (c) { for (var m = c[0] + (c[0] % 30 ? 30 - c[0] % 30 : 0); m <= c[1] - 60; m += 30) if (x.k > 0 || m > MIN + 30) l.push(hm(m)); });
      return l.length ? l : ['Le soir'];
    }
    function remplirHeures() {
      var x = JR[+jourR().dataset.k], g = $('#re-h');
      var hs = heuresDu(x), def = Math.min(hs.length - 1, Math.max(0, hs.indexOf('20 h') >= 0 ? hs.indexOf('20 h') : hs.length > 2 ? hs.length - 3 : 0));
      g.innerHTML = hs.map(function (h, i) { return '<button type="button" role="radio" aria-checked="' + (i === def) + '">' + e(h) + '</button>'; }).join('');
    }
    jourR = radios('re-j', function () { remplirHeures(); majResa(); });
    heureR = radios('re-h', majResa);
    var premier = $('#re-j button:not([disabled])'); if (premier) premier.setAttribute('aria-checked', 'true');
    remplirHeures();
    $('#re-nom').addEventListener('input', majResa);
    function majResa() {
      var n = +nbR().dataset.v, x = JR[+jourR().dataset.k], h = heureR() ? heureR().textContent : '';
      var jour = x.k === 0 ? 'aujourd’hui' : x.k === 1 ? 'demain, ' + JOURS[x.j] + ' ' + x.date : JOURS[x.j] + ' ' + x.date;
      var t = 'Bonjour, je voudrais réserver une table pour ' + (n >= 9 ? '9 personnes ou plus' : n + ' personne' + (n > 1 ? 's' : '')) + ', ' + jour + (h ? (/^\d/.test(h) ? ' vers ' + h : ', ' + h.toLowerCase()) : '') + ', au nom de ' + ($('#re-nom').value || '(votre nom)') + '. Merci !';
      ecrireBulle('re-bulle', t);
    }
    majResa();
  }

  /* ---------- le camion chez vous ---------- */
  if ($('#pv-o')) {
    var occ = radios('pv-o', majPriv), pers = radios('pv-n', majPriv);
    ['pv-d', 'pv-l', 'pv-nom'].forEach(function (id) { $('#' + id).addEventListener('input', majPriv); });
    function majPriv() {
      var d = $('#pv-d').value, dt = d ? new Date(d + 'T12:00') : null;
      var t = 'Bonjour, je voudrais le camion pour un événement : ' + occ().textContent.toLowerCase() + ', ' + pers().textContent.toLowerCase() + ' personnes' +
        (dt && !isNaN(dt) ? ', le ' + JOURS[dt.getDay()] + ' ' + dt.getDate() + ' ' + MOIS[dt.getMonth()] + ' ' + dt.getFullYear() : ', à une date à fixer') +
        ($('#pv-l').value ? ', à ' + $('#pv-l').value : '') + '. ' + ($('#pv-nom').value ? 'C’est ' + $('#pv-nom').value + '. ' : '') + 'Pouvez-vous me rappeler ? Merci !';
      ecrireBulle('pv-bulle', t);
    }
    majPriv();
  }

  /* ---------- livrez-vous chez moi ? ---------- */
  if ($('#lv-c')) {
    var COM = (F.communes || []).map(function (c) { return [c, sansAccent(c)]; });
    $('#lv-c').addEventListener('input', function () {
      var v = sansAccent(this.value), r = $('#lv-r');
      if (v.length < 2) { r.textContent = ''; r.className = 'lv-r'; return; }
      var t = COM.filter(function (c) { return c[1].indexOf(v) === 0 || c[1] === v; });
      if (t.length) { r.innerHTML = 'Oui, on livre à <b>' + e(t[0][0]) + '</b>.'; r.className = 'lv-r oui'; }
      else { r.textContent = COM.length ? 'Pas dans la liste : appelez, on regarde ensemble.' : 'Appelez : on vous dit tout de suite si on passe chez vous.'; r.className = 'lv-r non'; }
    });
  }

  /* ---------- l'index de la carte : la photo de la rubrique survolée ---------- */
  $$('.idx li').forEach(function (li) {
    li.addEventListener('pointerenter', function () { li.classList.add('survol'); });
    li.addEventListener('pointerleave', function () { li.classList.remove('survol'); });
  });

  /* ---------- départ ---------- */
  var depart = lireAncre() || 'accueil';
  montrer(depart);
  window.addEventListener('load', function () { var pg = $('.page:not([hidden])'); ajuster(pg); ranger(pg); mesurer(); });
  /* ---------------- Ouverture : le nom se compose sur la carte, puis il prend sa place et la pâte s'étire ----------------
     html.ouverture (posée par la page) : une feuille de papier crème, comme le haut de la carte du restaurant. Le métier et
     la ville en capitales, puis le nom en grande didone, mot après mot (le même geste que les titres du site) ; dessous, le
     double filet se trace pendant le chargement, et la signature de la maison s'écrit à la main. Puis tout glisse et se
     réduit jusqu'à sa vraie place dans l'accueil (le nom sur le nom, le filet sur le filet en disposition b), les photos
     s'étirent depuis un petit pâton rond jusqu'à leur cadre, le reste de l'accueil arrive.
     Il attend les polices et la photo d'accueil (0,8 s au moins, 2,5 s au plus).
     OUVERTURE.fige(ms) arrête l'horloge et dessine cet instant (captures image par image, ?image=ms). */
  window.OUVERTURE = (function () {
    if (!H.classList.contains('ouverture')) return null;
    var pg = $('.page:not([hidden])'), hero = pg && $('.heros', pg), nom = hero && $('.nom', hero);
    if (!nom) { H.classList.remove('ouverture'); return null; }
    var sur = $('.sur', hero), sig = $('.h-signe', hero), dbl = $('.double', hero), img = $('.ph-i', hero);
    var TL = 1300, TT = 1050, MAX = 2500;
    var ov = D.createElement('div'); ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true');
    var cSur = sur ? sur.cloneNode(true) : D.createElement('p'); cSur.className = 'sur vu ouv-sur';
    var copie = nom.cloneNode(true); copie.removeAttribute('aria-label'); copie.className = 'nom vu ouv-nom';
    var regle = D.createElement('i'); regle.className = 'ouv-regle';
    var piste = D.createElement('i'); piste.className = 'ouv-regle ouv-piste';
    // disposition c : la feuille du chargement devient le carton posé sur la photo (mêmes deux filets d'encadrement)
    var carton = $('.h-carton', hero), feuille = null;
    if (carton) { ov.classList.add('ouv-cadre'); H.classList.add('ouv-c'); feuille = D.createElement('i'); feuille.className = 'ouv-feuille'; hero.insertBefore(feuille, carton); }
    var tmp = D.createElement('div'); tmp.innerHTML = mn(e(SIGNE), 'h-signe ouv-sig'); var cSig = tmp.firstChild;
    ov.appendChild(cSur); ov.appendChild(copie); ov.appendChild(piste); ov.appendChild(regle); ov.appendChild(cSig); B.appendChild(ov);
    var mots = $$('.m>span', copie), sigE = $('.mn-e', cSig), filet = $('.filet', cSur), surT = $('span', cSur);
    var pret = false, fin = false, ouvert = false, fige = false, t = 0, dernier = null, debut = performance.now(), G = null;
    var dans = function (a, b, x) { return Math.min(1, Math.max(0, (x - a) / (b - a))); };
    var doux = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var lerp = function (a, b, x) { return a + (b - a) * x; };
    // la boîte du texte (les mots, pas la colonne du titre)
    function boite(h) {
      var l = 1e9, tp = 1e9, r = -1e9, b = -1e9;
      $$('.m', h).forEach(function (m) { var q = m.getBoundingClientRect(); l = Math.min(l, q.left); tp = Math.min(tp, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom); });
      return { l: l, t: tp, w: r - l, h: b - tp };
    }
    // mise en place : la copie du nom, plus grande, avec les mêmes coupures de ligne que le titre de l'accueil
    function poser() {
      ajuster(pg);
      var r = boite(nom), fs = parseFloat(getComputedStyle(nom).fontSize), vw = innerWidth, vh = innerHeight;
      var K = Math.max(1, Math.min(vw < 700 ? 1.7 : 2.1, vw * .84 / r.w, vh * .34 / r.h));
      var mr = $$('.m', nom), mc = $$('.m', copie);
      $$('br', copie).forEach(function (x) { x.parentNode.removeChild(x); });
      mr.forEach(function (m, i) { if (i && m.offsetTop > mr[i - 1].offsetTop + 2) mc[i].parentNode.insertBefore(D.createElement('br'), mc[i]); });
      copie.style.transform = 'none'; copie.style.fontSize = (fs * K) + 'px';
      var c = copie.getBoundingClientRect(), bc = boite(copie);
      if (sur) { cSur.style.width = sur.offsetWidth + 'px'; cSur.style.whiteSpace = 'normal'; }
      G = { ox: bc.l - c.left, oy: bc.t - c.top, w: bc.w, h: bc.h, sw: cSur.offsetWidth, sh: cSur.offsetHeight, gw: cSig.offsetWidth, gh: cSig.offsetHeight };
    }
    var attentes = [D.fonts && D.fonts.ready ? D.fonts.ready : null, img && img.decode ? img.decode().catch(function () {}) : null];
    Promise.all(attentes).then(function () { pret = true; G = null; });
    function place(el, x, y, a, plus) { el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' + (plus || ''); if (a != null) el.style.opacity = a.toFixed(3); }
    function dessine(t) {
      if (!G) poser();
      var vw = innerWidth, vh = innerHeight, o = ease(dans(TL, TL + TT * .86, t));
      poserFeuille(o);
      // le nom : centré sur la feuille, puis centre sur centre jusqu'au titre de l'accueil
      var R = boite(nom), sF = R.w / G.w, s = lerp(1, sF, o);
      var x0 = (vw - G.w) / 2, y0 = vh * .47 - G.h / 2;
      var bx = lerp(x0, R.l, o), by = lerp(y0, R.t, o);
      copie.style.transform = 'translate(' + (bx - G.ox * s).toFixed(1) + 'px,' + (by - G.oy * s).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
      // les mots montent un à un, comme les titres du site
      mots.forEach(function (m, i) { var x = doux(dans(120 + i * 120, 120 + i * 120 + 720, t)); m.style.transform = 'translateY(' + (108 * (1 - x)).toFixed(2) + '%)'; });
      // le métier et la ville, au-dessus du nom ; ils rejoignent leur ligne de l'accueil
      var sx = Math.max(16, Math.min(x0, vw - G.sw - 16)), sy = y0 - G.sh - Math.max(14, G.h * .08), S = sur && sur.getBoundingClientRect();
      if (S) place(cSur, lerp(sx, S.left, o), lerp(sy, S.top, o), 1);
      else place(cSur, sx, sy, 1 - dans(TL, TL + TT * .3, t));
      filet.style.transform = 'scaleX(' + doux(dans(0, 520, t)).toFixed(3) + ')';
      surT.style.opacity = dans(120, 520, t).toFixed(3);
      // le double filet : il se trace pendant le chargement ; en b il devient celui de l'affiche, sinon il se retire
      var p = doux(dans(150, TL * .93, t)), ry = y0 + G.h + Math.max(16, G.h * .1);
      piste.style.left = x0.toFixed(1) + 'px'; piste.style.top = ry.toFixed(1) + 'px'; piste.style.width = G.w.toFixed(1) + 'px';
      piste.style.opacity = (.22 * (1 - dans(TL, TL + 200, t))).toFixed(3);
      if (dbl) {
        var Db = dbl.getBoundingClientRect();
        regle.style.left = lerp(x0, Db.left, o).toFixed(1) + 'px'; regle.style.top = lerp(ry, Db.top, o).toFixed(1) + 'px';
        regle.style.width = lerp(G.w, Db.width, o).toFixed(1) + 'px'; regle.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      } else {
        var q = dans(TL, TL + TT * .45, t);
        regle.style.left = (x0 + G.w * q).toFixed(1) + 'px'; regle.style.top = (ry - 30 * o).toFixed(1) + 'px';
        regle.style.width = (G.w * (1 - q)).toFixed(1) + 'px'; regle.style.transform = 'scaleX(' + (q > 0 ? 1 : p).toFixed(3) + ')';
        regle.style.transformOrigin = '0 50%'; regle.style.opacity = (1 - q).toFixed(3);
      }
      // la signature de la maison, écrite à la main sous le filet ; en a elle rejoint la sienne
      var gx = x0 + G.w - G.gw, gy = ry + 18, Sg = sig && sig.getBoundingClientRect();
      sigE.style.clipPath = 'inset(-30% ' + (100 - 108 * doux(dans(TL * .5, TL * .95, t))).toFixed(1) + '% -30% -5%)';
      if (Sg) place(cSig, lerp(gx, Sg.left, o), lerp(gy, Sg.top, o), 1, ' rotate(-2deg)');
      else place(cSig, gx, gy - 20 * o, 1 - dans(TL, TL + TT * .35, t), ' rotate(-2deg)');
    }
    function poserFeuille(o) {
      if (!feuille) return;
      var Hr = hero.getBoundingClientRect(), C = carton.getBoundingClientRect(), vw = innerWidth, vh = innerHeight;
      feuille.style.left = lerp(-Hr.left, C.left - Hr.left, o).toFixed(1) + 'px'; feuille.style.top = lerp(-Hr.top, C.top - Hr.top, o).toFixed(1) + 'px';
      feuille.style.width = lerp(vw, C.width, o).toFixed(1) + 'px'; feuille.style.height = lerp(vh, C.height, o).toFixed(1) + 'px';
      feuille.style.setProperty('--om', (.5 * o).toFixed(3));
    }
    function heroVu() { $$('.nom, .sur, .ph, .monte, .etat, .mn, .double', hero).forEach(function (x) { x.classList.add('vu'); }); }
    function ouvrir() { if (ouvert) return; ouvert = true; heroVu(); H.classList.remove('ouverture'); H.classList.add('ouvre'); }
    function finir() {
      if (fin) return; fin = true;
      H.classList.remove('ouverture', 'ouvre');
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      if (feuille && feuille.parentNode) feuille.parentNode.removeChild(feuille);
      H.classList.remove('ouv-c');
      mesurer(); if (lenis) { lenis.resize(); lenis.start(); }
    }
    function tic(now) {
      if (fin || fige) return;
      var dt = dernier == null ? 0 : Math.min(64, now - dernier); dernier = now;
      // le nom attend sa police ; le chargement tient, filet presque tracé, tant que tout n'est pas prêt (2,5 s au plus)
      if (!pret && now - debut < 700) dt = 0;
      else if (!pret && now - debut < MAX - TT && t + dt > TL * .95) t = TL * .95; else t += dt;
      if (t >= TL) ouvrir();
      if (t >= TL + TT) { finir(); return; }
      dessine(t);
      requestAnimationFrame(tic);
    }
    function figer(ms) {
      fige = true; pret = true; t = ms; G = null;
      if (t >= TL) {
        ouvrir(); getComputedStyle(B).opacity;
        (D.getAnimations ? D.getAnimations() : []).forEach(function (a) { try { a.pause(); a.currentTime = Math.min(t - TL, 5000); } catch (x) {} });
      }
      dessine(Math.min(t, TL + TT - 1));
      return t;
    }
    if (lenis) lenis.stop();
    ov.addEventListener('click', function () { if (t < TL) t = TL; });
    var mImg = Q.match(/[?&]image=(\d+)/);
    dessine(0);
    if (mImg) setTimeout(function () { figer(+mImg[1]); }, 0); else requestAnimationFrame(tic);
    return { fige: figer, TL: TL, TT: TT };
  })();
  if (!window.OUVERTURE && lenis) lenis.start();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { var pg = $('.page:not([hidden])'); ajuster(pg); mesurer(); });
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
