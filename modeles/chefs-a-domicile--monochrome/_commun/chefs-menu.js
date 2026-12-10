/* Famille « chefs à domicile », DA « Le menu » (monochrome éditorial, 04/12/2026). Un seul script pour toutes les maquettes :
   il écrit la page à partir de window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime. Script classique
   (pas de module) pour que la page s'ouvre aussi depuis le disque.
   L'idée : le site est un grand magazine culinaire, ou le menu d'un chef imprimé en très grand. Papier blanc, encre noire,
   une seule couleur d'accent, titres immenses et serrés qui se composent lettre par lettre, numéros de services géants.
   Les plats dressés gardent leur couleur, tout le reste est en noir et blanc. Une soirée chez le client se lit comme un menu
   dégustation, service après service, jusqu'à « Et la cuisine est rangée ». Le visiteur choisit l'occasion, les convives,
   ses envies et ses allergies : un menu d'exemple s'imprime en grand, et la demande part par SMS ou par mail.
   Le réglage « mouvements réduits » du système n'est jamais lu : tout bouge toujours. ?calme=1 coupe le mouvement automatique,
   ?sansbonjour saute l'ouverture (?ouverture=x en fige une image), ?palette= ?polices= ?disp= forcent un rendu, ?mois=1..12 essaie un autre mois.
   Rien n'est inventé sur le professionnel : ce qu'on ignore est un emplacement « Ici, ... ». */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {};
  var Q = location.search, m;
  if ((m = /[?&]palette=([a-z]+)/.exec(Q))) H.setAttribute('data-palette', m[1]);
  if ((m = /[?&]polices=([a-z]+)/.exec(Q))) H.setAttribute('data-polices', m[1]);
  if ((m = /[?&]disp=([abc])/.exec(Q))) { H.classList.remove('disp-a', 'disp-b', 'disp-c'); H.classList.add('disp-' + m[1]); }
  var calme = H.classList.contains('calme');
  var DISP = H.classList.contains('disp-b') ? 'b' : H.classList.contains('disp-c') ? 'c' : 'a';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  function maj1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var P = F.ph || {}, FMT = F.fmt || {};
  var CH = '../_commun/photos/';
  var VOS = F.vos || [];

  /* ---------------- un hasard reproductible ---------------- */
  function graine(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function hasard(s) { var a = graine(s); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* ---------------- les photos ---------------- */
  // k : une clé de photo Pexels (« plat-03 ») ou une photo du prospect ({f, l, h}).
  // Les plats dressés restent en couleur ; les mains, la cuisine, les tables et le marché passent en noir et blanc.
  function couleur(k) { return typeof k === 'string' && /^(plat|entree|dessert)-/.test(k); }
  function srcs(k) {
    if (k && typeof k === 'object') return { g: k.f + '.webp', p: k.f + '-800.webp' };
    return { g: CH + k + '.webp', p: CH + k + '-800.webp' };
  }
  function ratio(k) { if (k && typeof k === 'object') return k.h / k.l; return FMT[k] || .667; }
  function img(k, alt, tailles, vite) {
    if (!k) return '';
    var s = srcs(k);
    return '<img src="' + s.g + '" srcset="' + s.p + ' 800w, ' + s.g + ' 1600w" sizes="' + (tailles || '(max-width: 820px) 92vw, 46vw') +
      '" alt="' + e(alt || '') + '" loading="' + (vite ? 'eager' : 'lazy') + '" decoding="async">';
  }
  // une photo de magazine : un cadre net, l'image qui glisse dedans à l'arrivée, une légende en petites capitales
  function photo(k, cls, legende, alt, tailles, vite) {
    if (!k) return '';
    var vos = typeof k === 'object';
    return '<figure class="ph ' + (couleur(k) ? 'coul' : vos ? 'vos' : 'nb') + ' ' + (cls || '') + '"><div class="ph-c">' + img(k, alt || legende, tailles, vite) + '</div>' +
      (legende ? '<figcaption>' + legende + '</figcaption>' : '') + '</figure>';
  }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }

  /* ---------------- les titres qui se composent ---------------- */
  // Chaque mot est insécable (white-space: nowrap) ; la taille du titre est ensuite réduite si un mot ne tient pas
  // dans sa colonne (ajuster), pour qu'un très grand titre ne se coupe jamais au milieu d'un mot.
  function lettres(t, i0) {
    var i = i0 || 0;
    // les petits mots (à, de, la...) restent collés au mot suivant : jamais « à » seul en bout de ligne
    var mots = [];
    String(t).split(' ').forEach(function (m) {
      var p = mots[mots.length - 1];
      if (p !== undefined && /^(à|a|au|aux|de|du|des|en|la|le|les|un|une|et|ou|je|d’|l’)$/i.test(p.split(' ').pop())) mots[mots.length - 1] = p + ' ' + m;
      else mots.push(m);
    });
    return mots.map(function (mot) {
      return '<span class="mot">' + Array.from(mot).map(function (c) { return '<span class="l" style="--i:' + (i++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ');
  }
  // un titre géant : tag, texte (des morceaux entre « * » passent en italique d'accent), classes
  function geant(tag, t, cls, fit) {
    var i = 0, html = String(t).split('*').map(function (bout, j) {
      if (!bout) return '';
      var h = bout.split('|').map(function (x) { var r = lettres(x.trim(), i); i += x.length; return r; }).join('<br>');
      var avant = /^\s/.test(bout) ? ' ' : '', apres = /\s$/.test(bout) ? ' ' : '';
      return avant + (j % 2 ? '<em>' + h + '</em>' : h) + apres;
    }).join('');
    return '<' + tag + ' class="geant compose ' + (cls || '') + '"' + (fit === false ? '' : ' data-fit="' + (fit || 'mots') + '"') + ' aria-label="' + e(t.replace(/\*/g, '').replace(/\s*\|\s*/g, ' ')) + '"><span aria-hidden="true">' + html + '</span></' + tag + '>';
  }
  function etiq(t, cls) { return '<p class="etiq ' + (cls || '') + '">' + t + '</p>'; }

  /* ---------------- les mots de la fiche ---------------- */
  var nom = F.nom || 'Votre nom', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Chef à domicile';
  var fem = F.sexe === 'F' || /^(cheffe|cuisini[eè]re|traiteuse)/i.test(metier);
  function chiffres(n) { return String(n || '').replace(/\D/g, ''); }
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe, mail = F.mail || '';
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }
  var aVille = !ville ? '' : (/^Les /.test(ville) ? 'aux ' + ville.slice(4) : /^Le /.test(ville) ? 'au ' + ville.slice(3) : 'à ' + ville);
  var leChef = fem ? 'la cheffe' : 'le chef';
  var unChef = fem ? 'une cheffe' : 'un chef';
  var cuisine = F.cuisine ? 'Cuisine ' + F.cuisine : '';
  var SPE = (F.specialites && F.specialites.length) ? F.specialites : ['diner', 'fete'];
  var communes = F.communes || [];
  var dansDep = F.dans || '';
  // le métier en deux lignes pour le grand titre : « Cheffe / à domicile »
  var metierMots = metier.replace(/\s+à domicile$/i, '');
  var aDomicile = /à domicile$/i.test(metier);

  /* ---------------- le marché, mois par mois (vrai pour la France) ---------------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function enMois(i) { return (/^[aeiouyéèh]/i.test(MOIS[i]) ? 'en ' : 'en ') + MOIS[i]; }
  // l : légumes, f : fruits, m : la mer, v : viandes et volailles, d : le garde-manger des desserts
  var MARCHE = [
    { l: 'poireau, céleri-rave, panais, topinambour, chou de Bruxelles, endive, salsifis', f: 'clémentine, orange, citron, kiwi, poire, pomme, pamplemousse', m: 'Saint-Jacques, huîtres, sole, merlan, bar', v: 'canard, pintade, chevreuil', d: 'chocolat, châtaigne, noisette', mot: 'La saison des plats qui mijotent et des agrumes qui réveillent.' },
    { l: 'poireau, endive, céleri-rave, panais, topinambour, chou frisé, radis noir', f: 'orange sanguine, citron, kiwi, pomme, poire, pamplemousse', m: 'Saint-Jacques, huîtres, sole, turbot, cabillaud', v: 'canard, pintade, veau', d: 'chocolat, noisette, miel', mot: 'Encore l’hiver dans l’assiette, et les oranges sanguines.' },
    { l: 'poireau, épinard, radis, chou-fleur, endive, blette, ail des ours, carotte', f: 'kiwi, pomme, poire, citron, orange, pamplemousse', m: 'Saint-Jacques, huîtres, maquereau, lieu jaune, sole', v: 'agneau, veau, volaille fermière', d: 'chocolat, vanille, amande', mot: 'Les premiers verts : épinards, radis, ail des ours.' },
    { l: 'asperge, radis, épinard, artichaut, oignon nouveau, ail des ours, laitue, blette', f: 'rhubarbe, pomme, kiwi, citron', m: 'maquereau, lieu jaune, bar, araignée de mer', v: 'agneau, veau, volaille fermière', d: 'vanille, amande, miel', mot: 'Les asperges arrivent, la rhubarbe aussi.' },
    { l: 'asperge, petits pois, fèves, radis, artichaut, carotte nouvelle, oignon nouveau', f: 'fraise, rhubarbe, cerise', m: 'maquereau, lieu jaune, bar, langoustine', v: 'agneau, veau, canette', d: 'vanille, amande, miel', mot: 'Petits pois, fèves, premières fraises : tout est tendre.' },
    { l: 'courgette, petits pois, fèves, haricot vert, concombre, artichaut, fenouil', f: 'fraise, cerise, abricot, framboise, groseille', m: 'sardine, maquereau, langoustine, bar, dorade', v: 'agneau, volaille fermière, veau', d: 'vanille, amande, miel', mot: 'Les tables passent dehors, les fruits rouges aussi.' },
    { l: 'tomate, courgette, aubergine, poivron, haricot vert, concombre, fenouil', f: 'abricot, pêche, nectarine, melon, framboise, myrtille, cassis', m: 'sardine, thon, dorade, rouget, langoustine', v: 'volaille fermière, agneau, canette', d: 'vanille, amande, verveine', mot: 'Le plein été : tomates, pêches, et le basilic partout.' },
    { l: 'tomate, aubergine, poivron, courgette, haricot vert, maïs, fenouil', f: 'pêche, melon, figue, mirabelle, prune, mûre, myrtille', m: 'thon, sardine, rouget, dorade, maquereau', v: 'volaille fermière, agneau, canard', d: 'vanille, amande, miel', mot: 'Les figues et les mirabelles, au bout de l’été.' },
    { l: 'tomate, aubergine, poivron, courge, cèpes, fenouil, brocoli', f: 'figue, raisin, quetsche, mirabelle, poire, pomme, mûre', m: 'moules, dorade, bar, sardine, maquereau', v: 'canard, volaille fermière, perdreau', d: 'noisette, miel, vanille', mot: 'L’été dure encore, et les cèpes arrivent.' },
    { l: 'courge, potiron, cèpes, girolles, céleri-rave, chou, poireau, betterave, panais', f: 'pomme, poire, raisin, coing, figue', m: 'Saint-Jacques, huîtres, moules, bar, merlu', v: 'canard, chevreuil, pintade', d: 'chocolat, noix, miel', mot: 'Champignons, courges, et le retour des Saint-Jacques.' },
    { l: 'courge, panais, topinambour, céleri-rave, chou, poireau, endive, champignons', f: 'pomme, poire, coing, clémentine, kiwi', m: 'Saint-Jacques, huîtres, moules, sole, bar', v: 'canard, chevreuil, pintade', d: 'chocolat, châtaigne, noisette', mot: 'Le marché d’avant les fêtes : courges, gibier, coquillages.' },
    { l: 'courge, panais, topinambour, céleri-rave, chou de Bruxelles, endive, poireau, salsifis', f: 'clémentine, orange, poire, pomme, kiwi', m: 'Saint-Jacques, huîtres, sole, bar, turbot', v: 'chapon, canard, chevreuil, pintade', d: 'chocolat, marron, noisette', mot: 'Le mois des grandes tablées : huîtres, Saint-Jacques, chapon, chocolat.' }
  ].map(function (x) { var o = {}; for (var k in x) o[k] = k === 'mot' ? x[k] : x[k].split(', '); return o; });
  // la photo du marché de chaque mois (en noir et blanc) et sa légende
  var PROD_LEG = {
    'produit-01': 'Céleri-rave', 'produit-02': 'Courges', 'produit-03': 'Tomates anciennes', 'produit-04': 'Carottes', 'produit-05': 'Basilic',
    'produit-06': 'Champignons de Paris', 'produit-07': 'Oranges et citrons', 'produit-08': 'Bars, sur la glace', 'produit-09': 'Poissons du jour', 'produit-10': 'Betteraves',
    'produit-11': 'Navets', 'produit-12': 'Ail', 'produit-13': 'Navets et carottes', 'produit-14': 'Pamplemousses et oranges sanguines'
  };
  var PROD_MOIS = [
    ['produit-01', 'produit-07', 'produit-08'], ['produit-14', 'produit-07', 'produit-11'], ['produit-13', 'produit-12', 'produit-09'],
    ['produit-04', 'produit-13', 'produit-12'], ['produit-04', 'produit-11', 'produit-09'], ['produit-03', 'produit-05', 'produit-04'],
    ['produit-03', 'produit-05', 'produit-09'], ['produit-03', 'produit-05', 'produit-12'], ['produit-06', 'produit-03', 'produit-10'],
    ['produit-02', 'produit-06', 'produit-10'], ['produit-02', 'produit-06', 'produit-01'], ['produit-08', 'produit-07', 'produit-01']
  ];
  var auj = new Date();
  var MOIS_JOUR = auj.getMonth();
  if ((m = /[?&]mois=(\d{1,2})/.exec(Q))) MOIS_JOUR = borne(+m[1] - 1, 0, 11);
  var NUMERO = MOIS_JOUR + 1;

  /* ---------------- les menus d'exemple (écrits à partir du marché du mois) ---------------- */
  function de(x) { return (/^([aeiouyéèêâîô]|h[uoie])/i.test(x) ? 'd’' : 'de ') + x; }
  var DESS = { chocolat: 'ganache au chocolat', 'châtaigne': 'crème de châtaigne', noisette: 'praliné noisette', marron: 'crème de marron', vanille: 'crème à la vanille',
    amande: 'crème d’amande', miel: 'crème au miel', verveine: 'crème à la verveine', noix: 'praliné aux noix' };
  var NOIX = ['noisette', 'noix', 'amande'];
  var COQUILLAGES = ['huîtres', 'moules'];
  var OCC = {
    diner: { t: 'Dîner entre amis', court: 'un dîner entre amis', txt: 'Une table de copains, un menu qui se partage, et personne ne se lève pour aller en cuisine.' },
    fete: { t: 'Fête de famille', court: 'une fête de famille', txt: 'Un anniversaire, des fiançailles, un baptême, un repas de fêtes : la grande tablée, servie à l’heure, sans que personne ne rate le discours.' },
    cours: { t: 'Cours de cuisine', court: 'un cours de cuisine', txt: 'On cuisine ensemble, chez vous, avec vos casseroles : les gestes, les cuissons, les sauces, puis on passe à table avec ce qu’on a fait.' },
    brunch: { t: 'Brunch', court: 'un brunch', txt: 'Le dimanche à la maison, le salé et le sucré, les œufs comme il faut, et le café qui ne s’arrête pas.' },
    vegetarien: { t: 'Table végétarienne', court: 'un repas végétarien', txt: 'Le marché en premier rôle : légumes de saison, céréales, herbes, fromages, et des assiettes qui ne manquent de rien.' },
    semaine: { t: 'Une semaine à table', court: 'une semaine de vacances', txt: 'Une maison de vacances, une famille ou des amis : les repas de la semaine sont prévus, faits sur place, servis.' }
  };
  var ENVIES = ['de saison', 'poisson', 'viande', 'végétarien', 'épicé', 'léger', 'chocolat', 'du terroir'];
  var EVITER = ['sans gluten', 'sans lactose', 'sans fruits à coque', 'sans poisson ni fruits de mer', 'sans porc', 'sans alcool', 'des enfants à table'];
  /* ---------------- la famille de cuisine, repérée dans la fiche ---------------- */
  // d'abord le champ « cuisine », puis la description et le nom ; sinon la cuisine française de saison
  var FAMILLES = [
    ['orientale', /liban|maroc|tunisi|alg[ée]ri|maghreb|orient|syri|turc|turqu|persan|iran|levant|mezz[ée]/],
    ['italienne', /itali|sicil|napolit|toscan|sarde|v[ée]nitien|trattoria|pasta/],
    ['asiatique', /asiat|japon|tha[ïi]|vietnam|chinois|cor[ée]en|cambodg|sushi|\bwok\b/],
    ['indienne', /indien|\binde\b|curry|tandoor|pakistan/],
    ['vegetale', /v[ée]g[ée]tal|v[ée]g[ée]tarien|vegan|veggie/],
    ['mediterraneenne', /m[ée]diterran|proven[cç]|corse|grec|espagnol|catalan|ni[cç]ois/],
    ['terroir', /sud-ouest|terroir|bistrot|bistronom|traditionnel|bourgeois|lyonnais|alsac|auvergn|savoyard|basque|landais|p[ée]rigourdin|gascon/]
  ];
  var FAM = (function () {
    var t = String(F.cuisine || '').toLowerCase(), d = (String(F.description || '') + ' ' + String(F.nom || '')).toLowerCase(), i;
    for (i = 0; i < FAMILLES.length; i++) if (FAMILLES[i][1].test(t)) return FAMILLES[i][0];
    for (i = 0; i < FAMILLES.length; i++) if (FAMILLES[i][1].test(d)) return FAMILLES[i][0];
    return 'francaise';
  })();
  var VEGAN = /v[ée]g[ée]tal|vegan/.test(String(F.cuisine || '').toLowerCase());
  if ((m = /[?&]cuisine=([a-z]+)/.exec(Q))) FAM = m[1];
  // les cartes par famille : toujours avec les légumes, fruits, poissons et viandes du mois (c, le contexte de menuPour)
  var CARTES = {
    orientale: function (c) {
      var bouche = 'Mezzés : houmous, ' + (c.L.indexOf('aubergine') >= 0 ? 'moutabal' : 'caviar ' + de(c.l1) + ' au tahini') + ', ' + (c.gluten ? 'taboulé' : 'taboulé au quinoa');
      var entree = c.pf2 && (c.a('poisson') || c.r() < .5) ? maj1(c.pf2) + ' au citron et au sumac, ' + c.l2 + ' en salade'
        : (c.gluten ? 'Fattouche : ' : 'Salade : ') + c.l2 + ', ' + c.f1 + ', sumac et menthe';
      var plat = c.vege ? 'Mjaddara, lentilles et riz aux oignons frits, ' + c.l3 + ' au four et zaatar'
        : c.pf && (c.a('poisson') || (!c.a('viande') && c.r() < .35)) ? maj1(c.pf) + ' au tahini et aux oignons caramélisés, riz ' + (c.noix ? 'aux pignons' : 'aux épices')
        : 'Brochettes ' + de(c.vf) + ' au zaatar, ' + c.l3 + ' au four, riz ' + (c.gluten ? 'aux vermicelles' : 'aux épices');
      var dessert = c.choco ? 'Chocolat, ' + c.f1 + ' à la fleur d’oranger'
        : c.gluten && c.noix && c.lait && c.r() < .35 ? 'Maamoul aux dattes, ' + c.f1 + ' à la fleur d’oranger'
        : c.lait ? 'Mouhallabié à la fleur d’oranger, ' + c.f1 + (c.noix ? ' et pistaches' : '')
        : 'Salade ' + de(c.f1) + ' à la fleur d’oranger' + (c.noix ? ', pistaches' : ', menthe');
      return [bouche, entree, plat + c.epice, dessert];
    },
    italienne: function (c) {
      var bouche = c.lait && c.r() < .5 ? 'Burrata, ' + c.l1 + ' au four et huile d’olive' : c.gluten ? 'Crostini ' + de(c.l1) + ', ' + c.herbe : 'Antipasti ' + de(c.l1) + ', huile d’olive et ' + c.herbe;
      var entree = c.pf2 && (c.a('poisson') || c.r() < .5) ? 'Carpaccio ' + de(c.pf2) + ', ' + c.f1 + ' et huile d’olive'
        : 'Minestrone ' + de(c.l2) + ', ' + (c.lait && c.noix ? 'pesto' : 'huile d’herbes');
      var garni = c.gluten ? 'pâtes fraîches' : 'polenta';
      var plat = c.vege ? (c.gluten && c.r() < .5 ? 'Pâtes fraîches, ' + c.l3 + ', ' + (c.lait ? 'parmesan' : 'huile d’olive') + ' et ' + c.herbe : 'Risotto ' + de(c.l3) + (c.lait ? ', parmesan' : '') + ' et ' + c.herbe)
        : c.pf && (c.a('poisson') || (!c.a('viande') && c.r() < .4)) ? maj1(c.pf) + ' all’acqua pazza, ' + c.l3 + ' et polenta'
        : (c.V.indexOf('veau') >= 0 ? 'Osso buco de veau, gremolata' : maj1(c.vf) + ' en cocotte, ' + c.l3) + ', ' + garni;
      var dessert = c.choco ? (c.noix ? 'Torta caprese au chocolat, ' + c.f1 : 'Chocolat, ' + c.f1 + ' et sorbet ' + c.f2)
        : c.lait ? (c.gluten && c.r() < .5 ? 'Tiramisu, ' + c.f1 : 'Panna cotta, compotée ' + de(c.f1))
        : 'Granité ' + de(c.f1) + ', ' + c.f2 + ' en fines tranches';
      return [bouche, entree, plat + c.epice, dessert];
    },
    asiatique: function (c) {
      var bouche = c.gluten && c.r() < .5 ? 'Gyozas ' + de(c.l1) + ', ' + c.herbe : 'Rouleaux de printemps ' + de(c.l1) + ', ' + c.herbe;
      var entree = c.pf2 && (c.a('poisson') || c.r() < .6) ? 'Tataki ' + de(c.pf2) + ', ' + c.f1 + ' et sésame'
        : 'Bouillon miso, ' + c.l2 + ' et ' + c.l3 + ' émincés';
      var plat = c.vege ? 'Curry vert ' + de(c.l3) + ' au lait de coco, riz jasmin'
        : c.pf && (c.a('poisson') || (!c.a('viande') && c.r() < .4)) ? maj1(c.pf) + ' vapeur au gingembre, ' + c.l3 + ' au wok, riz jasmin'
        : (c.r() < .5 ? 'Curry ' + de(c.vf) + ' au lait de coco, ' : 'Wok ' + de(c.vf) + ', ') + c.l3 + ', riz jasmin';
      var dessert = c.choco ? 'Chocolat noir, ' + c.f1 + ' et gingembre confit'
        : c.r() < .5 ? maj1(c.f1) + ' au sirop de citronnelle, sorbet ' + c.f2
        : 'Perles de tapioca au lait de coco, ' + c.f1;
      return [bouche, entree, plat + (c.a('épicé') ? ', piment doux' : ''), dessert];
    },
    indienne: function (c) {
      var bouche = 'Pakoras ' + de(c.l1) + ', chutney ' + de(c.f1);
      var entree = c.pf2 && (c.a('poisson') || c.r() < .5) ? maj1(c.pf2) + ' tandoori, ' + c.l2 + (c.lait ? ' en raïta' : ' en salade')
        : 'Dal de lentilles corail, ' + c.l2 + ' au four et aux épices';
      var plat = c.vege ? 'Curry ' + de(c.l3) + ' et pois chiches, riz basmati'
        : c.pf && (c.a('poisson') || (!c.a('viande') && c.r() < .35)) ? 'Curry ' + de(c.pf) + ' au lait de coco, riz basmati'
        : 'Curry ' + de(c.vf) + ', ' + c.l3 + ', riz basmati';
      var dessert = c.choco ? 'Chocolat à la cardamome, ' + c.f1
        : c.lait ? 'Kulfi à la cardamome' + (c.noix ? ' et pistaches' : '') + ', ' + c.f1
        : maj1(c.f1) + ' au four à la cardamome, sorbet ' + c.f2;
      return [bouche, entree, plat + (c.gluten ? ' et naans' : ''), dessert];
    },
    mediterraneenne: function (c) {
      var bouche = 'Tapenade' + (c.mer ? ' et anchoïade' : '') + ', ' + c.l1 + ' à croquer';
      var entree = c.pf2 && (c.a('poisson') || c.r() < .5) ? 'Tartare ' + de(c.pf2) + ', ' + c.f1 + ' et huile d’olive'
        : c.gluten && c.r() < .5 ? 'Pissaladière, ' + c.l2 + ' et olives' : maj1(c.l2) + ' au four, ' + (c.lait ? 'chèvre frais' : 'olives') + ' et ' + c.herbe;
      var plat = c.vege ? 'Pois chiches et ' + c.l3 + ' au four, herbes et huile d’olive'
        : c.pf && (c.a('poisson') || (!c.a('viande') && c.r() < .45)) ? maj1(c.pf) + ' au four, ' + c.l3 + ' et sauce vierge'
        : maj1(c.vf) + ' en cocotte, olives, ' + c.l3 + ' et ' + c.herbe;
      var dessert = c.choco ? 'Chocolat, ' + c.f1 + ' et huile d’olive'
        : c.noix && c.lait && c.r() < .5 ? 'Nougat glacé, ' + c.f1
        : maj1(c.f1) + ' au four, miel et thym';
      return [bouche, entree, plat + c.epice, dessert];
    },
    terroir: function (c) {
      var bouche = c.gluten && c.lait ? 'Gougères, ' + c.l1 + ' en pickles' : 'Velouté ' + de(c.l1) + (c.lait ? ', crème fraîche' : ', huile de noix');
      var entree = c.pf2 && (c.a('poisson') || c.r() < .35) ? maj1(c.pf2) + ', ' + c.l2 + ' en deux façons'
        : c.vege || c.sans('sans porc') ? 'Œuf parfait, ' + c.l2 + ' et ' + c.herbe : 'Terrine maison, ' + c.l2 + ' en pickles';
      var plat = c.vege ? 'Gratin ' + de(c.l3) + (c.lait ? ' au comté' : ' à l’huile d’olive') + ', salade d’herbes'
        : c.pf && (c.a('poisson') || (!c.a('viande') && c.r() < .3)) ? maj1(c.pf) + ', ' + (c.lait ? 'beurre blanc' : 'jus d’herbes') + ', ' + c.l3
        : 'Cocotte ' + de(c.vm) + ', ' + c.l3 + ' et jus réduit';
      var dessert = c.choco ? 'Mousse au chocolat, ' + c.f1
        : c.gluten && /^(pomme|poire|abricot|prune|quetsche|mirabelle|cerise|figue|framboise|citron|fraise)$/.test(c.f1) ? 'Tarte ' + (c.f1 === 'pomme' ? 'aux pommes' : de(c.f1)) + ', ' + (c.lait ? 'crème crue' : 'sorbet ' + c.f2)
        : maj1(c.f1) + ' au four, ' + (c.lait ? 'crème crue' : 'sorbet ' + c.f2);
      return [bouche, entree, plat + c.epice, dessert];
    }
  };
  function menuPour(occ, envies, eviter, mois, sel) {
    var M = MARCHE[mois], r = hasard(sel + mois);
    function pioche(l) { return l[Math.floor(r() * l.length) % l.length]; }
    var a = function (x) { return envies.indexOf(x) >= 0; }, sans = function (x) { return eviter.indexOf(x) >= 0; };
    var lait = !sans('sans lactose'), gluten = !sans('sans gluten'), noix = !sans('sans fruits à coque'), mer = !sans('sans poisson ni fruits de mer');
    var vege = a('végétarien') || occ === 'vegetarien' || FAM === 'vegetale';
    if (VEGAN) lait = false;
    var L = M.l.slice(0), Fr = M.f.slice(0), Mer = mer && !vege ? M.m.slice(0) : [], V = vege ? [] : M.v.slice(0);
    var D = M.d.filter(function (x) { return noix || NOIX.indexOf(x) < 0; });
    var l1 = pioche(L), l2 = pioche(L.filter(function (x) { return x !== l1; })), l3 = pioche(L.filter(function (x) { return x !== l1 && x !== l2; }));
    var f1 = pioche(Fr), f2 = pioche(Fr.filter(function (x) { return x !== f1; })) || f1;
    var poissons = Mer.filter(function (x) { return COQUILLAGES.indexOf(x) < 0; });
    var epice = a('épicé') ? ', épices douces' : '';
    var herbe = a('du terroir') ? 'herbes du jardin' : 'herbes fraîches';
    var lignes;
    var choco0 = a('chocolat');
    var exo = ['agneau', 'volaille fermière', 'canard', 'canette', 'pintade', 'veau'];
    var ctx = { L: L, V: V, l1: l1, l2: l2, l3: l3, f1: f1, f2: f2, lait: lait, gluten: gluten, noix: noix, mer: mer, vege: vege, a: a, sans: sans, r: r,
      herbe: herbe, epice: epice, choco: choco0,
      pf: '', pf2: '',
      vf: V.filter(function (x) { return exo.indexOf(x) >= 0; })[0] || 'volaille fermière', vm: V.length ? pioche(V) : 'volaille fermière' };
    var pfs = poissons.filter(function (x) { return x !== 'Saint-Jacques' && x !== 'langoustine'; });
    if (!pfs.length) pfs = poissons;
    if (!vege) { ctx.pf = pfs[0] || ''; ctx.pf2 = pfs[1] || ''; }
    if (occ !== 'brunch' && CARTES[FAM]) {
      var cl = CARTES[FAM](ctx);
      lignes = [['Mise en bouche', maj1(cl[0])], ['Entrée', maj1(cl[1])], ['Plat', maj1(cl[2])], ['Dessert', maj1(cl[3])]];
    } else if (occ === 'brunch') {
      lignes = [
        ['Pour commencer', 'Jus pressé ' + de(f1) + (gluten ? ', pain au levain et viennoiseries' : ', fruits coupés')],
        ['Les œufs', 'Œufs brouillés, ' + l1 + ' au four' + (lait ? ', crème fraîche' : ', huile d’olive')],
        ['Le salé', (poissons.length ? maj1(poissons[0]) + ' mariné, ' : maj1(l2) + ' en salade, ') + herbe + epice],
        ['Le sucré', (gluten ? 'Crêpes, ' : maj1(f2) + ' au four, ') + (lait && D.length ? DESS[D[0]] : 'sirop ' + de(f2))]
      ];
    } else {
      var bouche = Mer.length && r() < .5 && !a('léger')
        ? (Mer.indexOf('huîtres') >= 0 && r() < .6 ? 'Huîtres, ' + (Fr.indexOf('citron') >= 0 ? 'citron' : f1) + ' et poivre du moulin' : 'Tartare ' + de(poissons[0] || Mer[0]) + ', ' + f1 + ' et ' + herbe)
        : (gluten && r() < .5 ? 'Tartelette fine ' + de(l1) + (lait ? ', fromage frais' : ', huile d’olive') : 'Velouté ' + de(l1) + (lait ? ', crème fouettée' : ', huile d’herbes') + epice);
      var entree = poissons.length && !vege && (a('poisson') || r() < .55)
        ? maj1(poissons[poissons.length > 1 ? 1 : 0]) + ', ' + l2 + ' en deux façons'
        : maj1(l2) + ' au four, ' + (lait ? 'fromage frais' : 'vinaigrette aux herbes') + (noix ? ' et noisettes' : ' et graines grillées');
      var plat;
      if (vege) plat = r() < .5 ? 'Risotto ' + de(l3) + ', ' + (lait ? 'parmesan et ' : '') + herbe + epice : 'Légumes du marché au four, purée ' + de(l3) + ', ' + herbe + epice;
      else if ((a('poisson') && poissons.length) || (!a('viande') && poissons.length && r() < .4)) plat = maj1(poissons[0]) + ', ' + (lait ? 'beurre blanc' : 'jus d’herbes') + ', poêlée ' + de(l3) + epice;
      else plat = maj1(V.length ? pioche(V) : l3) + ', jus réduit, purée ' + de(l3) + epice;
      var choco = a('chocolat') && D.indexOf('chocolat') >= 0 || a('chocolat');
      var dessert = choco ? 'Chocolat, ' + f1 + ' et ' + (lait ? 'crème légère' : 'sorbet ' + f2)
        : a('léger') ? 'Sorbet ' + f1 + ', ' + f2 + ' en fines tranches'
        : (gluten ? 'Tarte fine ' + de(f1) + ', ' : maj1(f1) + ' au four, ') + (lait && D.length ? DESS[D[Math.floor(r() * D.length)]] : 'sorbet ' + f2);
      lignes = [['Mise en bouche', maj1(bouche)], ['Entrée', maj1(entree)], ['Plat', maj1(plat)], ['Dessert', maj1(dessert)]];
    }
    var notes = [];
    if (occ === 'cours') notes.push('Ce menu, on le cuisine ensemble.');
    if (sans('des enfants à table')) notes.push('Pour les enfants : le même menu, en plus petit.');
    var regimes = eviter.filter(function (x) { return x !== 'des enfants à table'; });
    if (regimes.length) notes.push('Noté : ' + regimes.join(', ') + '.');
    return { lignes: lignes, notes: notes };
  }

  /* ---------------- les morceaux de page ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var PAGES = [
    { id: 'une', t: 'À la une', n: '01' },
    { id: 'soiree', t: 'La soirée', n: '02' },
    { id: 'tables', t: 'Les tables', n: '03' },
    { id: 'cuisine', t: 'En cuisine', n: '04' },
    { id: 'menu', t: 'Votre menu', n: '05' }
  ];
  var telLien = tel ? 'href="tel:' + telUrl(tel) + '"' : 'href="#menu" data-page="menu"';
  function vers(id, t, cls, occ) { return '<a class="vers ' + (cls || '') + '" href="#' + id + '" data-page="' + id + '"' + (occ ? ' data-occ="' + occ + '"' : '') + '><span>' + t + '</span><i aria-hidden="true">→</i></a>'; }
  function boutons() {
    return '<div class="boutons">' + vers('menu', 'Composer mon menu', 'plein') +
      (tel ? '<a class="vers" ' + telLien + '><span>' + e(telFr(tel)) + '</span><i aria-hidden="true">↗</i></a>' : '') + '</div>';
  }
  var date = auj.getDate() + ' ' + MOIS[MOIS_JOUR] + ' ' + auj.getFullYear();
  var bandeTitre = '<div class="bande"><span>N° ' + NUMERO + '</span><span>' + maj1(MOIS[MOIS_JOUR]) + ' ' + auj.getFullYear() + '</span><span>' + e(ville) + '</span><span class="bande-l">Le menu de ce mois</span></div>';

  /* ======== 01. À la une ======== */
  function une() {
    var titre = (aDomicile ? metierMots + ' *à domicile*' : metier) + (ville ? '|' + aVille : '');
    var mots = '<div class="une-mots">' +
      (F.description ? '<p class="une-desc">« ' + e(F.description) + ' »</p>' : '<p class="une-desc">Le marché du matin, cuisiné chez vous le soir. ' + maj1(leChef) + ' vient avec les produits, cuisine dans votre cuisine, sert à table, et repart en laissant tout rangé.</p>') +
      (cuisine ? '<p class="une-cuisine">' + e(cuisine) + ', au fil des saisons.</p>' : '') + boutons() + '</div>';
    var plat = photo(P.une, 'une-plat', 'Photo d’illustration, à remplacer par les vôtres', 'Une assiette dressée, en gros plan', DISP === 'c' ? '(max-width: 820px) 92vw, 34vw' : '(max-width: 820px) 92vw, 48vw', true);
    var vos1 = VOS.length ? photo(VOS[0], 'une-plat', '', 'Photo de ' + nom, '(max-width: 820px) 92vw, 48vw', true) : '';
    var lignes = '<ul class="une-lignes">' +
      '<li><b>02</b><a href="#soiree" data-page="soiree">La soirée, servie comme un menu dégustation</a></li>' +
      '<li><b>03</b><a href="#tables" data-page="tables">' + SPE.slice(0, 3).map(function (s) { return OCC[s].t; }).join(', ') + '</a></li>' +
      '<li><b>05</b><a href="#menu" data-page="menu">Votre menu, imprimé pour vous</a></li></ul>';
    var h;
    if (DISP === 'b') {
      h = '<section class="une une-b">' + photo(VOS[1] || P.uneNb, 'une-nb', '', VOS.length ? 'Photo de ' + nom : 'Les mains du chef qui dressent une assiette', '(max-width: 820px) 92vw, 42vw', true) +
        '<div class="une-d">' + bandeTitre + '<p class="tete-nom">' + e(nom) + '</p>' + geant('h1', titre, 'une-t') + mots + '</div>' +
        '<div class="une-coin">' + (vos1 || plat) + lignes + '</div></section>';
    } else if (DISP === 'c') {
      h = '<section class="une une-c">' + bandeTitre + '<p class="tete-nom">' + e(nom) + '</p>' +
        '<div class="une-cg">' + photo(VOS[1] || P.uneNb, 'une-nb', '', VOS.length ? 'Photo de ' + nom : 'Les mains du chef', '(max-width: 820px) 46vw, 22vw', true) +
        '<div class="une-cc">' + geant('h1', titre, 'une-t') + mots + '</div>' + (vos1 || plat) + '</div>' + lignes + '</section>';
    } else {
      h = '<section class="une une-a">' + bandeTitre + '<div class="une-ga"><div class="une-g"><p class="tete-nom">' + e(nom) + '</p>' + geant('h1', titre, 'une-t') + mots + '</div>' +
        '<div class="une-d">' + (vos1 || plat) + lignes + '</div></div></section>';
    }
    return h;
  }
  // le principe, en une phrase géante, mot par mot
  function principe() {
    var p = [['Je fais', 'le marché.'], ['Je cuisine', 'chez vous.'], ['Je sers', 'à table.'], ['Je range', 'tout.']];
    return '<section class="principe rv-bloc">' + etiq('Le principe, en quatre temps') +
      '<ol class="pr-l">' + p.map(function (x, i) {
        return '<li class="pr-i compose" style="--k:' + i + '"><span class="pr-n">0' + (i + 1) + '</span><span class="pr-t" data-fit="mots"><span class="mot">' + x[0].replace(/ /g, ' ') + '</span> <em><span class="mot">' + x[1].replace(/ /g, ' ') + '</span></em></span></li>';
      }).join('') + '</ol>' +
      '<p class="pr-fin">Et vous, vous recevez. <span>Personne ne se lève pour surveiller le four.</span></p></section>';
  }
  // le menu de la soirée, comme la carte d'un restaurant : chaque service montre son assiette dans le cadre
  var SERVICES = [
    { n: '01', t: 'Mise en bouche', k: 'bouche', s: 'J’arrive avec le marché, les invités arrivent après.' },
    { n: '02', t: 'Entrée', k: 'entree', s: 'Votre cuisine devient la mienne pour un soir.' },
    { n: '03', t: 'Plat', k: 'plat', s: 'Servi à table, chaud, au bon moment.' },
    { n: '04', t: 'Dessert', k: 'dessert', s: 'Le dernier dressage, sous vos yeux.' },
    { n: '05', t: 'Et la cuisine est rangée', k: 'rangee', s: 'La vaisselle est faite, le plan de travail essuyé.' }
  ];
  function carte() {
    return '<section class="carte">' +
      '<div class="ca-tete">' + etiq('Au menu de votre soirée') + geant('h2', 'Le menu *dégustation*', 'ca-t') + '</div>' +
      '<div class="ca-g"><ol class="ca-l">' + SERVICES.map(function (s, i) {
        return '<li><button type="button" class="ca-i' + (i ? '' : ' on') + '" data-i="' + i + '"><span class="ca-n">' + s.n + '</span><span class="ca-nom">' + s.t + '</span><span class="ca-s">' + s.s + '</span></button></li>';
      }).join('') + '</ol>' +
      '<div class="ca-cadre" aria-hidden="true">' + SERVICES.map(function (s, i) { return '<div class="ca-ph' + (i ? '' : ' on') + '">' + photo(P[s.k], '', '', '', '(max-width: 820px) 92vw, 40vw') + '</div>'; }).join('') +
      '<p class="ca-leg">Photos d’illustration</p></div></div>' +
      '<div class="ca-pied">' + vers('soiree', 'La soirée, service par service') + '</div></section>';
  }
  function chef() {
    var qui = prenom ? prenom : (fem ? 'La cheffe' : 'Le chef');
    return '<section class="chef">' +
      '<div class="ch-portrait">' + (VOS[2] ? photo(VOS[2], 'ch-ph', '', 'Photo de ' + nom, '(max-width: 820px) 92vw, 34vw') : '<div class="ch-vide"><span>Ici, votre portrait</span><small>en noir et blanc, en cuisine</small></div>') + '</div>' +
      '<div class="ch-txt">' + etiq('En cuisine ce soir') + geant('h2', qui + (ville ? ', *' + ville + '*' : ''), 'ch-t') +
      (F.description ? '<blockquote class="ch-cit">' + e(F.description) + '</blockquote>' : '<p class="ch-cit vide">' + ici('Ici, vos mots : comment vous cuisinez, d’où vous venez, ce que vous aimez servir.') + '</p>') +
      '<dl class="ch-fiche">' +
      '<div><dt>Métier</dt><dd>' + e(metier) + '</dd></div>' +
      (cuisine ? '<div><dt>Cuisine</dt><dd>' + e(F.cuisine) + ', au fil des saisons</dd></div>' : '') +
      '<div><dt>Secteur</dt><dd>' + e(ville) + (communes.length ? ', ' + e(communes.join(', ')) : '') + (dansDep ? ' ' + e(dansDep) : '') + (communes.length ? '' : ' ' + ici('et alentours, à préciser')) + '</dd></div>' +
      (F.creation ? '<div><dt>Depuis</dt><dd>' + e(F.creation) + '</dd></div>' : '') +
      '</dl></div></section>';
  }
  function marche() {
    var i = MOIS_JOUR;
    return '<section class="marche" id="marche">' +
      '<div class="ma-tete">' + etiq('Au marché, mois par mois') + '<div class="ma-mois" role="tablist" aria-label="Les mois de l’année">' + MOIS_C.map(function (x, j) {
        return '<button type="button" role="tab" class="ma-o' + (j === i ? ' on' : '') + '" aria-selected="' + (j === i) + '" data-mois="' + j + '">' + x + '</button>';
      }).join('') + '</div></div>' +
      '<div class="ma-corps" id="ma-corps">' + marcheCorps(i) + '</div></section>';
  }
  function marcheCorps(i) {
    var M = MARCHE[i], k = PROD_MOIS[i][0];
    var cols = [['Légumes', M.l], ['Fruits', M.f], ['La mer', M.m], ['Viandes', M.v]];
    return '<div class="ma-g"><div class="ma-gauche">' + geant('h2', maj1(MOIS[i]), 'ma-t', 'mots') + '<p class="ma-mot">' + M.mot + '</p>' +
      '<div class="ma-cols">' + cols.map(function (c, j) {
        return '<div class="ma-col"><h3>' + c[0] + '</h3><ul>' + c[1].map(function (x, n) { return '<li style="--n:' + (n + j * 2) + '">' + e(x) + '</li>'; }).join('') + '</ul></div>';
      }).join('') + '</div></div>' + photo(k, 'ma-ph', PROD_LEG[k] + ', ' + MOIS[i], PROD_LEG[k], '(max-width: 820px) 92vw, 30vw') + '</div>';
  }
  function vosPhotos() {
    if (!VOS.length) return '';
    return '<section class="vos-photos">' + etiq('Vos photos, en vrai') + geant('h2', 'Chez *' + nom + '*', 'vp-t') +
      '<div class="vp-g">' + VOS.map(function (k, i) { return photo(k, 'vp-' + (i % 6), '', 'Photo de ' + nom, '(max-width: 820px) 46vw, 30vw'); }).join('') + '</div>' +
      '<p class="vp-leg">Elles prennent leurs couleurs quand on les regarde.</p></section>';
  }
  function suite(id, t, n) {
    return '<section class="suite"><a href="#' + id + '" data-page="' + id + '"><span class="su-e">Page suivante</span><span class="su-n">' + n + '</span>' + geant('span', t, 'su-t', 'mots') + '</a></section>';
  }
  function pageUne() { return une() + principe() + carte() + chef() + marche() + vosPhotos() + suite('soiree', 'La soirée', '02'); }

  /* ======== 02. La soirée ======== */
  var SOIREE = [
    { n: '01', e: 'Mise en bouche', t: 'J’arrive avec *le marché.*', k: 'arrivee', k2: 'bouche',
      p: 'Quelques heures avant vos invités, avec les courses du jour, mes couteaux et mes casseroles. Je regarde votre four, vos feux, votre vaisselle, et la soirée commence.',
      moi: 'Je m’installe, je range les produits, je lance ce qui doit cuire longtemps.', vous: 'Vous dressez la table, ou pas. Vous vous préparez tranquillement.' },
    { n: '02', e: 'Entrée', t: 'Votre cuisine, *ma cuisine.*', k: 'mains0', k2: 'entree',
      p: 'Tout est fait sur place, au moment : les découpes, les cuissons, les sauces. Pas de plats réchauffés, pas de barquettes. Une cuisine ordinaire suffit.',
      moi: 'Je cuisine, je dresse, et je surveille l’heure.', vous: 'Vous accueillez vos invités. La première bouchée arrive avec l’apéritif.' },
    { n: '03', e: 'Plat', t: 'Servi à table, *chaud.*', k: 'mains1', k2: 'plat',
      p: 'Chaque assiette part de la cuisine au bon moment, dressée comme au restaurant. On vous dit ce qu’il y a dedans, d’où ça vient, et on vous laisse manger.',
      moi: 'Je dresse et je sers, assiette par assiette.', vous: 'Vous restez assis. C’est tout le principe.' },
    { n: '04', e: 'Dessert', t: 'Le dernier *dressage.*', k: 'mains2', k2: 'dessert',
      p: 'Le dessert se monte à la minute, parfois sous vos yeux. Pendant ce temps, la cuisine se vide déjà : la vaisselle avance au fil du repas.',
      moi: 'Je dresse le dessert, je range au fur et à mesure.', vous: 'Vous parlez, vous riez, vous ressortez la bonne bouteille.' }
  ];
  function pageSoiree() {
    var ph = { arrivee: P.arrivee, mains0: P.mains && P.mains[0], mains1: P.mains && P.mains[1], mains2: P.mains && P.mains[2] };
    return '<section class="so-tete">' + etiq('02, La soirée') + geant('h1', 'Un service *après l’autre.*', 'so-t') +
      '<p class="so-intro">Un dîner chez vous avec ' + unChef + ' à domicile se déroule comme un menu dégustation : un service après l’autre, à votre rythme, et rien à faire pour vous entre deux. Voici comment ça se passe, service par service.</p>' +
      '<p class="so-som">Au menu : ' + SOIREE.map(function (s) { return '<a href="#sv-' + s.n + '" data-ancre="#sv-' + s.n + '">' + s.e.toLowerCase() + '</a>'; }).join(', ') + ', et pour finir, <a href="#sv-05" data-ancre="#sv-05">la cuisine rangée</a>.</p></section>' +
      SOIREE.map(function (s, i) {
        return '<section class="service sv-' + (i % 2 ? 'b' : 'a') + '" id="sv-' + s.n + '">' +
          '<div class="sv-num compose" aria-hidden="true">' + lettres(s.n) + '</div>' +
          '<div class="sv-txt">' + etiq(s.n + ', ' + s.e) + geant('h2', s.t, 'sv-t') + '<p class="sv-p">' + s.p + '</p>' +
          '<dl class="sv-qui"><div><dt>Moi</dt><dd>' + s.moi + '</dd></div><div><dt>Vous</dt><dd>' + s.vous + '</dd></div></dl></div>' +
          photo(P[s.k2], 'sv-plat', s.e + ', photo d’illustration', '', '(max-width: 820px) 92vw, 36vw') +
          photo(ph[s.k], 'sv-nb', '', '', '(max-width: 820px) 60vw, 16vw') + '</section>';
      }).join('') +
      '<section class="rangee" id="sv-05"><div class="rg-num compose" aria-hidden="true">' + lettres('05') + '</div>' +
      geant('h2', 'Et la cuisine *est rangée.*', 'rg-t') +
      '<div class="rg-g">' + photo(P.rangee, 'rg-ph', '', 'Une cuisine propre et rangée', '(max-width: 820px) 92vw, 40vw') +
      '<ul class="rg-l">' + ['La vaisselle est faite, tout est rangé à sa place.', 'Le plan de travail est essuyé, les feux aussi.', 'Les restes sont au frais, emballés.', 'Il ne vous reste qu’à dire au revoir à vos invités.'].map(function (x, i) { return '<li style="--n:' + i + '"><b>' + (i + 1) + '</b>' + x + '</li>'; }).join('') + '</ul></div>' +
      '<div class="rg-pied">' + vers('menu', 'Composer le menu de votre soirée', 'clair') + '</div></section>' + suite('tables', 'Les tables', '03');
  }

  /* ======== 03. Les tables ======== */
  function exempleCarte(s, cls) {
    var r = menuPour(s, s === 'vegetarien' ? ['végétarien'] : [], [], MOIS_JOUR, F.slug + s);
    return '<div class="ex ' + (cls || '') + '"><p class="ex-k">Exemple de menu ' + enMois(MOIS_JOUR) + '</p>' + r.lignes.map(function (x, i) { return '<p class="ex-l"><b>0' + (i + 1) + '</b><span><small>' + x[0] + '</small>' + e(x[1]) + '</span></p>'; }).join('') +
      '<p class="ex-tampon">Exemple, vos menus ici</p></div>';
  }
  function pageTables() {
    var liste = SPE.slice(0);
    return '<section class="ta-tete">' + etiq('03, Les tables') + geant('h1', 'Pour quelle *occasion ?*', 'ta-t') +
      '<p class="ta-intro">Un dîner à deux ou une tablée de vingt, un anniversaire ou un mardi soir : le menu se compose pour l’occasion, avec le marché du moment.</p></section>' +
      '<section class="occs">' + liste.map(function (s, i) {
        var o = OCC[s];
        return '<div class="occ' + (i ? '' : ' ouvert') + '" data-o="' + s + '"><button type="button" class="occ-b" aria-expanded="' + !i + '" aria-controls="occ-' + s + '"><span class="occ-n">0' + (i + 1) + '</span>' +
          '<span class="occ-t">' + e(o.t) + '</span><i aria-hidden="true"></i></button>' +
          '<div class="occ-c" id="occ-' + s + '"><div class="occ-in">' + photo(P.spe && P.spe[s] || P.prix, 'occ-ph', '', '', '(max-width: 820px) 92vw, 30vw') +
          '<div class="occ-txt"><p>' + o.txt + '</p>' + vers('menu', 'Composer ce menu', '', s) + '</div>' + exempleCarte(s) + '</div></div></div>';
      }).join('') +
      '<div class="occ autre"><p class="occ-b"><span class="occ-n">0' + (liste.length + 1) + '</span><span class="occ-t vide">' + ici('Ici, vos autres formules') + '</span></p></div></section>' +
      '<section class="prix">' + photo(P.prix, 'px-ph', '', '', '(max-width: 820px) 92vw, 34vw') +
      '<div class="px-d">' + etiq('La note') + geant('h2', 'Le prix, *annoncé avant.*', 'px-t') +
      '<dl class="px-l">' + [['Par convive', 'Ici, votre tarif'], ['Les courses', 'Ici, comprises ou en plus'], ['Le service et la vaisselle', 'Ici, ce qui est compris'], ['Le déplacement', 'Ici, votre secteur'], ['Les vins', 'Ici, vos accords, si vous en proposez']].map(function (x) {
        return '<div><dt>' + x[0] + '</dt><dd>' + ici(x[1]) + '</dd></div>';
      }).join('') + '</dl><p class="px-n">Chaque menu se chiffre à l’avance, selon le nombre de convives et le marché du moment.</p></div></section>' +
      '<section class="avis">' + etiq('Ils étaient à table') + '<div class="av-g">' + [0, 1, 2].map(function (i) {
        return '<figure class="av"><span class="av-g-guil" aria-hidden="true">«</span><blockquote>' + ici(i ? 'Ici, un autre avis' : 'Ici, les mots de vos convives') + '</blockquote><figcaption>' + ici('Prénom, occasion') + '</figcaption></figure>';
      }).join('') + '</div></section>' + suite('cuisine', 'En cuisine', '04');
  }

  /* ======== 04. En cuisine ======== */
  var QR = [
    ['Faut-il une grande cuisine ?', 'Non. Des feux, un four, un évier et un peu de plan de travail suffisent. Le menu s’adapte à votre cuisine, pas l’inverse.'],
    ['Qui fait les courses ?', maj1(leChef) + ', le jour même ou la veille : le marché, les producteurs, la pêche. Vous n’avez rien à acheter.'],
    ['Et la vaisselle ?', 'Elle est faite avant le départ, et la cuisine est rangée. C’est le principe du chef à domicile : il ne vous reste rien à faire.'],
    ['Combien de temps à l’avance réserver ?', 'Le plus tôt possible pour un samedi ou les fêtes de fin d’année. En semaine, quelques jours suffisent souvent. Demandez, on vous répond.'],
    ['Une allergie, un régime, des enfants ?', 'On le dit au moment de la demande, et le menu est pensé avec. Les enfants peuvent avoir le même menu, en plus petit.'],
    ['Jusqu’à combien de convives ?', 'Du dîner à deux à la grande tablée. Au-delà d’un certain nombre, on en parle ensemble : ' + ici('ici, votre nombre maximum') + '.'],
    ['Et le vin ?', ici('Ici, votre façon de faire') + ' : accords proposés, ou vos bouteilles, ouvertes et servies.']
  ];
  function pageCuisine() {
    var g = (P.gestes || []).concat((P.mains || []).slice(3, 5));
    var leg = ['Les produits arrivent le jour même', 'Tout est taillé sur place', 'Les cuissons, sur vos feux', 'Le dressage, assiette par assiette', 'Rien ne part sans être goûté'];
    return '<section class="cu-tete">' + etiq('04, En cuisine') + geant('h1', 'Rien à prévoir, *ou presque.*', 'cu-t') +
      '<p class="cu-intro">Pas besoin d’un piano de chef ni d’une cuisine d’exposition. ' + maj1(leChef) + ' arrive avec son matériel et repart avec. Reportage, en cinq images.</p></section>' +
      '<section class="reportage">' + g.map(function (k, i) { return '<div class="rp rp-' + i + '">' + photo(k, '', '<b>' + (i + 1) + '.</b> ' + leg[i], leg[i], '(max-width: 820px) 92vw, ' + (i ? '24vw' : '44vw')) + '</div>'; }).join('') +
      '<p class="rp-ill">Photos d’illustration, à remplacer par les vôtres.</p></section>' +
      '<section class="sacs"><div class="sac">' + etiq('Ce que j’apporte') + '<ol>' + ['Les produits, choisis le matin', 'Mes couteaux et mes casseroles', 'Les fonds et les sauces préparés', 'Le tablier, et l’envie'].map(function (x, i) { return '<li style="--n:' + i + '"><b>' + (i + 1) + '</b>' + x + '</li>'; }).join('') + '</ol></div>' +
      '<div class="sac">' + etiq('Ce que vous prêtez') + '<ol>' + ['Votre cuisine, telle qu’elle est', 'Votre table et votre vaisselle', 'Un coin de réfrigérateur', 'Vos invités, de bonne humeur'].map(function (x, i) { return '<li style="--n:' + (i + 4) + '"><b>' + (i + 1) + '</b>' + x + '</li>'; }).join('') + '</ol></div></section>' +
      '<section class="entretien"><div class="en-tete">' + etiq('L’entretien') + geant('h2', 'Questions *' + (fem ? 'à la cheffe' : 'au chef') + '*', 'en-t') + '</div><div class="en-l">' +
      QR.map(function (q, i) { return '<details class="q"' + (i ? '' : ' open') + '><summary><span class="q-q">Q.</span><span class="q-t">' + q[0] + '</span><i aria-hidden="true"></i></summary><div class="q-r"><span class="q-q">R.</span><p>' + q[1] + '</p></div></details>'; }).join('') +
      '</div></section>' + suite('menu', 'Votre menu', '05');
  }

  /* ======== 05. Votre menu ======== */
  function puces(id, liste, type, etat) {
    return '<div class="puces" id="' + id + '" data-type="' + type + '">' + liste.map(function (x) {
      var v = typeof x === 'object' ? x[0] : x, t = typeof x === 'object' ? x[1] : x;
      return '<button type="button" class="puce" data-v="' + e(v) + '" aria-pressed="' + (etat.indexOf(v) >= 0) + '">' + e(t) + '</button>';
    }).join('') + '</div>';
  }
  function pageMenu() {
    var occs = SPE.slice(0); ['diner', 'fete'].forEach(function (x) { if (occs.indexOf(x) < 0) occs.push(x); });
    return '<section class="me-tete">' + etiq('05, Votre menu') + geant('h1', 'Composez *votre soirée.*', 'me-t') +
      '<p class="me-intro">L’occasion, les convives, vos envies : un menu d’exemple s’imprime. Puis envoyez la demande par SMS ou par mail.</p></section>' +
      '<section class="compo"><div class="co-g">' +
      '<div class="co-bloc"><p class="co-l"><b>A.</b> L’occasion</p>' + puces('co-occ', occs.map(function (s) { return [s, OCC[s].t]; }), 'un', ['diner']) + '</div>' +
      '<div class="co-bloc"><p class="co-l"><b>B.</b> Combien serez-vous ?</p><div class="convives"><button type="button" class="cv-b" data-d="-1" aria-label="Un convive de moins">−</button>' +
      '<output id="co-n" class="cv-n" aria-live="polite">6</output><button type="button" class="cv-b" data-d="1" aria-label="Un convive de plus">+</button><span class="cv-u">convives</span></div></div>' +
      '<div class="co-bloc"><p class="co-l"><b>C.</b> Vos envies</p>' + puces('co-env', ENVIES, 'plusieurs', ['de saison']) + '</div>' +
      '<div class="co-bloc"><p class="co-l"><b>D.</b> À éviter</p>' + puces('co-evi', EVITER, 'plusieurs', []) + '</div>' +
      '<div class="co-bloc"><p class="co-l"><b>E.</b> La date</p><div class="puces" id="co-dates"></div>' +
      '<label class="champ"><span>ou une autre date</span><input type="date" id="co-date"></label></div>' +
      '<div class="co-bloc"><label class="champ"><span><b>F.</b> Où ?</span><input type="text" id="co-ou" list="co-communes" placeholder="' + e(ville || 'Votre commune') + '" autocomplete="address-level2"></label>' +
      '<datalist id="co-communes">' + [ville].concat(communes).filter(Boolean).map(function (c) { return '<option value="' + e(c) + '">'; }).join('') + '</datalist></div>' +
      '</div><div class="co-d"><div class="imprime" id="imprime" aria-live="polite"></div></div></section>' +
      '<section class="envoi"><div class="ev-g">' + etiq('Votre demande') + geant('h2', 'Il ne reste *qu’à l’envoyer.*', 'ev-t') +
      '<p>Le message est prêt, vous pouvez le modifier. Il part depuis votre téléphone ou votre messagerie : rien n’est envoyé par ce site, aucun paiement.</p></div>' +
      '<div class="ev-d"><label class="champ grand"><span>Le message</span><textarea id="co-msg" rows="9"></textarea></label><div class="ev-b">' +
      (mobile ? '<a class="vers plein" id="co-sms" href="#"><span>Envoyer par SMS</span><i aria-hidden="true">↗</i></a>' : '') +
      (mail ? '<a class="vers' + (mobile ? '' : ' plein') + '" id="co-mail" href="#"><span>Envoyer par mail</span><i aria-hidden="true">↗</i></a>' : '') +
      '<button type="button" class="vers" id="co-copier"><span>Copier le message</span><i aria-hidden="true">⧉</i></button></div>' +
      (!mobile && !mail ? '<p class="ev-ps">' + (fixe ? 'Appelez le ' + e(telFr(fixe)) + ' ou copiez le message.' : ici('Ici, votre téléphone ou votre adresse mail')) + '</p>' : '') + '</div></section>' +
      '<section class="contact">' + etiq('Sinon, tout simplement') + (tel ? '<a class="ct-tel" ' + telLien + ' aria-label="Appeler le ' + e(telFr(tel)) + '">' + lettres(telFr(tel)) + '</a>' : '<p class="ct-tel vide">' + ici('Ici, votre téléphone') + '</p>') +
      (mail ? '<a class="ct-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') +
      '<p class="ct-zone">' + e(metier) + ' ' + e(aVille) + (dansDep ? ', ' + e(dansDep) : '') + '.' + (F.instagram ? ' Instagram : ' + e(F.instagram) + '.' : '') + (F.facebook ? ' Facebook : ' + e(F.facebook) + '.' : '') + '</p></section>';
  }

  /* ---------------- la page entière ---------------- */
  var navLiens = PAGES.map(function (s) { return '<a href="#' + s.id + '" data-page="' + s.id + '" class="nav-a"><b>' + s.n + '</b>' + s.t + '</a>'; }).join('');
  var tete = '<header class="tete"><a class="marque" href="#une" data-page="une">' + e(nom) + '</a>' +
    '<nav class="nav" aria-label="Les pages du site">' + navLiens + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<a class="reserver" href="#menu" data-page="menu">Réserver</a>' +
    '<button type="button" class="b-som" id="b-som" aria-expanded="false" aria-controls="sommaire">Sommaire</button></div></header>' +
    '<div class="sommaire" id="sommaire" hidden><p class="etiq">Sommaire, N° ' + NUMERO + '</p><ol>' + PAGES.map(function (s) { return '<li><a href="#' + s.id + '" data-page="' + s.id + '"><b>' + s.n + '</b><span>' + s.t + '</span></a></li>'; }).join('') +
    '</ol>' + (tel ? '<a class="som-tel" ' + telLien + '>' + e(telFr(tel)) + '</a>' : '') + '</div>';
  var pied = '<footer class="pied"><div class="pd-pages">' + etiq('Et d’autres pages') + geant('h2', 'Ce site a autant de pages *que vous voulez.*', 'pd-t') +
    '<ul class="pd-idees">' + ['Les menus de fêtes', 'Les bons cadeaux', 'Les cours de cuisine', 'Mes producteurs', 'Les recettes à refaire'].map(function (x, i) { return '<li><b>' + ('0' + (i + 6)).slice(-2) + '</b>' + x + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pd-colophon"><p class="pd-nom">' + e(nom) + '</p>' +
    '<dl><div><dt>Rédaction</dt><dd>' + e(metier) + ' ' + e(aVille) + (F.siret ? ', SIRET ' + e(F.siret) : '') + '</dd></div>' +
    (tel || mail ? '<div><dt>Contact</dt><dd>' + (tel ? '<a ' + telLien + '>' + e(telFr(tel)) + '</a>' : '') + (tel && mail ? ', ' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</dd></div>' : '') +
    '<div><dt>Photos</dt><dd>Photos d’illustration (Pexels) : ' + e((F.credits || []).join(', ')) + '.' + (VOS.length ? ' Les photos de ' + e(nom) + ' sont les siennes.' : '') + '</dd></div>' +
    '<div><dt>Menus</dt><dd>Les menus montrés sont des exemples de saison, écrits avec le marché du mois.</dd></div>' +
    '<div><dt>Mise en page</dt><dd><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></dd></div></dl></div>' +
    '<p class="apercu">Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<p class="repondre">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>';
  var corps = { une: pageUne, soiree: pageSoiree, tables: pageTables, cuisine: pageCuisine, menu: pageMenu };
  var colonnes = '<div class="grille" aria-hidden="true">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<i style="--c:' + i + '"></i>'; }).join('') + '<div class="gr-txt"><span class="gr-n"></span><span class="gr-t"></span></div></div>';
  document.body.insertAdjacentHTML('afterbegin', tete + '<main id="haut">' + PAGES.map(function (s) {
    return '<article class="page" id="p-' + s.id + '" data-id="' + s.id + '" aria-label="' + e(s.t) + '"' + (s.id === 'une' ? '' : ' hidden') + '>' + corps[s.id]() + '</article>';
  }).join('') + '</main>' + pied + colonnes);
  document.title = F.titre || document.title;

  /* ---------------- les très grands titres : jamais coupés dans un mot ---------------- */
  function ajuster(racine) {
    $$('[data-fit]', racine).forEach(function (el) {
      if (!el.getClientRects().length) return;
      el.style.fontSize = '';
      var cs = getComputedStyle(el), fs = parseFloat(cs.fontSize);
      var w = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      if (w <= 0) return;
      var plus = 0;
      $$('.mot', el).forEach(function (x) { plus = Math.max(plus, x.getBoundingClientRect().width); });
      if (plus > w) el.style.fontSize = (fs * w / plus * .97).toFixed(1) + 'px';
    });
    // le nom dans l'en-tête : il rapetisse plutôt que d'être coupé
    var m = $('.tete .marque');
    if (m && m.getClientRects().length) {
      m.style.fontSize = '';
      var f = parseFloat(getComputedStyle(m).fontSize), k = 0, rg = document.createRange();
      rg.selectNodeContents(m);
      var deborde = function () { return rg.getBoundingClientRect().width > m.getBoundingClientRect().width + .5; };
      while (deborde() && f > 12 && k++ < 24) { f -= 1; m.style.fontSize = f + 'px'; }
    }
  }
  var largeur = window.innerWidth;
  window.addEventListener('resize', function () {
    if (window.innerWidth === largeur) return; // la barre d'adresse du téléphone ne change que la hauteur
    largeur = window.innerWidth;
    clearTimeout(ajuster.t); ajuster.t = setTimeout(function () { ajuster(document); }, 120);
  });
  ajuster(document);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuster(document); });

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: .1, wheelMultiplier: 1, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- ce qui apparaît quand on y arrive ---------------- */
  var vu = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vu.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .01 });
  var SEL = '.compose, .ph, .rv, .etiq, .une-desc, .une-lignes, .ma-cols, .sv-p, .sv-qui, .rg-l, .px-l, .sacs ol, .ex, .pd-idees, .so-som, .ca-l, .bande, .pr-fin';
  var observe = false;
  function observer(racine) { if (!observe) return; $$(SEL, racine).forEach(function (x) { if (!x.classList.contains('vu')) vu.observe(x); }); }
  function demarrer() { observe = true; observer($('#p-' + actuelle)); observer($('.pied')); }
  if (calme) H.classList.add('tout-vu');

  // les photos du prospect prennent leurs couleurs quand elles sont bien dans l'écran
  var enCouleur = new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('couleur', x.isIntersecting); });
  }, { rootMargin: '-20% 0px -20% 0px', threshold: .2 });
  $$('.vp-g .ph').forEach(function (x) { enCouleur.observe(x); });

  /* ---------------- les pages : la grille de colonnes qui monte et se retire ---------------- */
  var actuelle = 'une', enCours = false;
  var grille = $('.grille');
  function montrer(id) {
    $$('main > .page').forEach(function (pg) { pg.hidden = pg.getAttribute('data-id') !== id; });
    $$('.nav-a, .sommaire a[data-page]').forEach(function (a) { var on = a.getAttribute('data-page') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    actuelle = id;
    ajuster($('#p-' + id));
    observer($('#p-' + id));
    if (id === 'menu') imprimer(true);
  }
  function texteGrille(id) {
    var s = PAGES.filter(function (x) { return x.id === id; })[0];
    $('.gr-n', grille).innerHTML = lettres(s.n);
    $('.gr-t', grille).innerHTML = lettres(nom); // 10/12 : plus le mot de l'onglet qu'on vient de lire
  }
  function aller(id, cible) {
    if (!corps[id] || enCours) return;
    fermerSommaire();
    if (id === actuelle) { if (cible) defiler(cible); else if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0); return; }
    var arriere = PAGES.findIndex(function (s) { return s.id === id; }) < PAGES.findIndex(function (s) { return s.id === actuelle; });
    if (calme) { montrer(id); enHaut(); if (cible) defiler(cible); return; }
    enCours = true;
    texteGrille(id);
    grille.className = 'grille' + (arriere ? ' arriere' : '');
    void grille.offsetWidth;
    grille.classList.add('entre');
    setTimeout(function () {
      montrer(id); enHaut();
      grille.classList.add('sort');
      setTimeout(function () { grille.className = 'grille'; enCours = false; if (cible) defiler(cible); }, 760);
    }, 820);
  }
  function defiler(sel) { var el = $(sel); if (!el) return; var t = $('.tete'), h = (t ? t.offsetHeight : 60) + 8; if (lenis) lenis.scrollTo(el, { offset: -h }); else el.scrollIntoView(); }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[data-page], a[data-ancre]');
    if (!a) return;
    ev.preventDefault();
    if (a.hasAttribute('data-ancre')) { defiler(a.getAttribute('data-ancre')); return; }
    var id = a.getAttribute('data-page');
    if (a.getAttribute('data-occ')) choisirOcc(a.getAttribute('data-occ'));
    if (history.pushState) history.pushState(null, '', '#' + id);
    aller(id);
  });
  window.addEventListener('popstate', function () { var id = (location.hash || '#une').slice(1); aller(corps[id] ? id : 'une'); });

  /* ---------------- le sommaire du téléphone ---------------- */
  var som = $('#sommaire'), bSom = $('#b-som');
  function fermerSommaire() { if (!som.hidden) { som.hidden = true; bSom.setAttribute('aria-expanded', 'false'); H.classList.remove('som-ouvert'); bSom.textContent = 'Sommaire'; } }
  bSom.addEventListener('click', function () {
    var ouvrir = som.hidden;
    som.hidden = !ouvrir; bSom.setAttribute('aria-expanded', String(ouvrir)); H.classList.toggle('som-ouvert', ouvrir);
    bSom.textContent = ouvrir ? 'Fermer' : 'Sommaire';
    if (ouvrir) { som.classList.remove('vu'); void som.offsetWidth; som.classList.add('vu'); var a = $('a', som); if (a) a.focus(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerSommaire(); });

  /* ---------------- la carte du menu dégustation (accueil) ---------------- */
  var caI = 0, caMain = false, caVisible = false;
  function carteMontre(i) {
    caI = i;
    $$('.ca-i').forEach(function (b, j) { b.classList.toggle('on', j === i); });
    $$('.ca-ph').forEach(function (p, j) { p.classList.toggle('on', j === i); });
  }
  $$('.ca-i').forEach(function (b) {
    var i = +b.getAttribute('data-i');
    b.addEventListener('mouseenter', function () { caMain = true; carteMontre(i); });
    b.addEventListener('mouseleave', function () { caMain = false; });
    b.addEventListener('focus', function () { caMain = true; carteMontre(i); });
    b.addEventListener('blur', function () { caMain = false; });
    b.addEventListener('click', function () { carteMontre(i); caMain = true; setTimeout(function () { caMain = false; }, 6000); });
  });
  var caZone = $('.carte');
  if (caZone) new IntersectionObserver(function (es) { caVisible = es[0].isIntersecting; }, { threshold: .25 }).observe(caZone);
  if (!calme) setInterval(function () { if (caVisible && !caMain && !document.hidden && actuelle === 'une') carteMontre((caI + 1) % SERVICES.length); }, 3400);

  /* ---------------- le marché : feuilleter les mois ---------------- */
  function moisMarche(i) {
    $$('.ma-o').forEach(function (b) { var on = +b.getAttribute('data-mois') === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    var z = $('#ma-corps');
    z.classList.add('sort');
    setTimeout(function () {
      z.innerHTML = marcheCorps(i); z.classList.remove('sort');
      ajuster(z);
      requestAnimationFrame(function () { $$('.compose, .ph, .ma-cols', z).forEach(function (x) { x.classList.add('vu'); }); });
    }, calme ? 0 : 260);
  }
  $$('.ma-o').forEach(function (b) {
    b.addEventListener('click', function () { moisMarche(+b.getAttribute('data-mois')); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
      var i = (+b.getAttribute('data-mois') + (ev.key === 'ArrowRight' ? 1 : 11)) % 12, n = $('.ma-o[data-mois="' + i + '"]');
      n.focus(); moisMarche(i); ev.preventDefault();
    });
  });

  /* ---------------- les occasions qui s'ouvrent ---------------- */
  $$('.occ-b[aria-controls]').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = b.parentNode, ouvrir = !o.classList.contains('ouvert');
      $$('.occ.ouvert').forEach(function (x) { if (x !== o) { x.classList.remove('ouvert'); $('.occ-b', x).setAttribute('aria-expanded', 'false'); } });
      o.classList.toggle('ouvert', ouvrir); b.setAttribute('aria-expanded', String(ouvrir));
      if (ouvrir) { ajuster(o); $$('.ph, .ex', o).forEach(function (x) { x.classList.add('vu'); }); }
    });
  });

  /* ---------------- composer son menu : il s'imprime ---------------- */
  var ETAT = { occ: 'diner', n: 6, envies: ['de saison'], eviter: [], date: null, dateLibre: '', ou: '' };
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function dateFr(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function propositionsDates() {
    var L = [], d = new Date(auj.getFullYear(), auj.getMonth(), auj.getDate());
    var sam = new Date(d); sam.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
    for (var i = 0; i < 3; i++) { var x = new Date(sam); x.setDate(sam.getDate() + 7 * i); L.push(x); }
    [[11, 24], [11, 31]].forEach(function (md) {
      var x = new Date(auj.getFullYear(), md[0], md[1]);
      if (x > d && (x - d) / 864e5 < 75 && !L.some(function (y) { return iso(y) === iso(x); })) L.push(x);
    });
    return L.sort(function (a, b) { return a - b; }).slice(0, 5);
  }
  function laDate() {
    if (ETAT.date) return ETAT.date;
    if (ETAT.dateLibre) { var p = ETAT.dateLibre.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    return null;
  }
  function majDates() {
    var z = $('#co-dates'); if (!z) return;
    z.innerHTML = propositionsDates().map(function (d) { var on = ETAT.date && iso(ETAT.date) === iso(d); return '<button type="button" class="puce" data-d="' + iso(d) + '" aria-pressed="' + !!on + '">' + dateFr(d) + '</button>'; }).join('');
  }
  majDates();
  function choisirOcc(s) {
    if (!OCC[s]) return;
    ETAT.occ = s;
    if (s === 'vegetarien' && ETAT.envies.indexOf('végétarien') < 0) ETAT.envies.push('végétarien');
    $$('#co-occ .puce').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === s)); });
    $$('#co-env .puce').forEach(function (b) { b.setAttribute('aria-pressed', String(ETAT.envies.indexOf(b.getAttribute('data-v')) >= 0)); });
    imprimer();
  }
  var MENU = null;
  function leMenu() {
    var d = laDate(), mois = d ? d.getMonth() : MOIS_JOUR;
    return { mois: mois, d: d, r: menuPour(ETAT.occ, ETAT.envies, ETAT.eviter, mois, (F.slug || '') + ETAT.occ + ETAT.envies.join() + ETAT.eviter.join() + ETAT.n) };
  }
  function carteImprimee() {
    var x = leMenu(), d = x.d, r = x.r; MENU = x;
    var sous = (cuisine ? cuisine.toLowerCase() + ', ' : '') + 'pour ' + ETAT.n + ' convives' + (d ? ', ' + dateFr(d) : '') + (ETAT.ou ? ', à ' + ETAT.ou : (ville ? ', ' + aVille : ''));
    var i = 0;
    var ligne = function (h, cls) { return '<div class="im-l ' + (cls || '') + '" style="--k:' + (i++) + '">' + h + '</div>'; };
    return '<div class="im-feuille">' +
      ligne('<p class="im-nom">' + e(nom) + '</p><p class="im-num">N° ' + NUMERO + '</p>', 'im-haut') +
      ligne('<p class="im-menu">Menu</p>', 'im-gros') +
      ligne('<p class="im-occ">' + e(OCC[ETAT.occ].t) + '</p><p class="im-sous">' + e(sous) + '</p>') +
      r.lignes.map(function (l, j) { return ligne('<span class="im-n">0' + (j + 1) + '</span><span class="im-p"><small>' + e(l[0]) + '</small>' + e(l[1]) + '</span>', 'im-plat'); }).join('') +
      ligne('<span class="im-n">05</span><span class="im-p"><small>Et pour finir</small>La cuisine est rangée.</span>', 'im-plat im-fin') +
      (r.notes.length ? ligne('<p class="im-notes">' + r.notes.map(e).join(' ') + '</p>') : '') +
      ligne('<p class="im-ex">Exemple, vos menus ici</p><p class="im-prix">Prix par convive : ' + ici('ici, vos tarifs') + '. Composé avec le marché ' + (x.mois === MOIS_JOUR ? 'de ce mois' : enMois(x.mois).replace(/^en /, 'de ')) + '.</p>', 'im-bas') +
      '</div><i class="im-tete" aria-hidden="true"></i>';
  }
  var tImp = null, dejaImprime = false;
  function imprimer(tout) {
    var z = $('#imprime'); if (!z) return;
    if (tout && dejaImprime) { majMessage(); return; }
    clearTimeout(tImp);
    tImp = setTimeout(function () {
      z.classList.remove('roule'); z.innerHTML = carteImprimee(); void z.offsetWidth;
      if (!calme) z.classList.add('roule'); else z.classList.add('fini');
      dejaImprime = true;
      majMessage();
    }, tout ? 0 : 180);
  }
  function message() {
    var x = MENU || leMenu(), d = x.d;
    var t = 'Bonjour' + (prenom ? ' ' + prenom : '') + ',\n';
    t += 'je voudrais réserver ' + OCC[ETAT.occ].court + ', pour ' + ETAT.n + ' convives';
    t += (d ? ', le ' + dateFr(d) : '') + (ETAT.ou ? ', à ' + ETAT.ou : '') + '.\n';
    var env = ETAT.envies.filter(function (v) { return v !== 'de saison'; });
    if (env.length) t += 'Nos envies : ' + env.join(', ') + '.\n';
    var evi = ETAT.eviter.filter(function (v) { return v !== 'des enfants à table'; });
    if (evi.length) t += 'À éviter : ' + evi.join(', ') + '.\n';
    if (ETAT.eviter.indexOf('des enfants à table') >= 0) t += 'Il y aura des enfants à table.\n';
    t += 'Le menu d’exemple de votre site m’a donné envie : ' + x.r.lignes.map(function (l) { return l[1].charAt(0).toLowerCase() + l[1].slice(1); }).join(' ; ') + '.\n';
    t += (d ? 'Pouvez-vous me dire si la date est libre, et me faire un devis ?' : 'Pouvez-vous me proposer une date et me faire un devis ?') + '\nMerci !';
    return t;
  }
  var msgTouche = false;
  function majMessage() {
    var ta = $('#co-msg'); if (!ta) return;
    if (!msgTouche) ta.value = message();
    liens();
  }
  function liens() {
    var ta = $('#co-msg'), t = ta ? ta.value : message();
    var sms = $('#co-sms'), ml = $('#co-mail');
    if (sms) sms.setAttribute('href', 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(t));
    if (ml) ml.setAttribute('href', 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de date, ' + OCC[ETAT.occ].court) + '&body=' + encodeURIComponent(t));
  }
  // les puces
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.puce');
    if (!b) return;
    var z = b.parentNode, id = z.id, v = b.getAttribute('data-v');
    if (id === 'co-occ') { choisirOcc(v); return; }
    if (id === 'co-dates') {
      var dd = b.getAttribute('data-d'), on = ETAT.date && iso(ETAT.date) === dd;
      ETAT.date = on ? null : new Date(+dd.slice(0, 4), +dd.slice(5, 7) - 1, +dd.slice(8, 10));
      if (!on) { ETAT.dateLibre = ''; var inp = $('#co-date'); if (inp) inp.value = ''; }
      majDates(); imprimer(); return;
    }
    var L = id === 'co-env' ? ETAT.envies : id === 'co-evi' ? ETAT.eviter : null;
    if (!L) return;
    var k = L.indexOf(v);
    if (k >= 0) L.splice(k, 1); else L.push(v);
    if (id === 'co-env' && v === 'végétarien' && k < 0) ['poisson', 'viande'].forEach(function (x) { var j = L.indexOf(x); if (j >= 0) L.splice(j, 1); });
    if (id === 'co-env' && (v === 'poisson' || v === 'viande') && k < 0) { var j = L.indexOf('végétarien'); if (j >= 0) L.splice(j, 1); }
    $$('.puce', z).forEach(function (x) { x.setAttribute('aria-pressed', String(L.indexOf(x.getAttribute('data-v')) >= 0)); });
    imprimer();
  });
  $$('.cv-b').forEach(function (b) {
    b.addEventListener('click', function () {
      ETAT.n = borne(ETAT.n + +b.getAttribute('data-d'), 2, 30);
      var o = $('#co-n'); o.textContent = ETAT.n; o.classList.remove('saute'); void o.offsetWidth; o.classList.add('saute');
      imprimer();
    });
  });
  var cd = $('#co-date');
  if (cd) {
    cd.min = iso(auj);
    cd.addEventListener('change', function () { ETAT.dateLibre = cd.value; if (cd.value) ETAT.date = null; majDates(); imprimer(); });
  }
  var cou = $('#co-ou');
  if (cou) cou.addEventListener('input', function () { ETAT.ou = cou.value.trim(); clearTimeout(cou.t); cou.t = setTimeout(imprimer, 500); });
  var ta = $('#co-msg');
  if (ta) ta.addEventListener('input', function () { msgTouche = true; liens(); });
  var cp = $('#co-copier');
  if (cp) cp.addEventListener('click', function () {
    var t = ta.value, fini = function () { var s = $('span', cp); s.textContent = 'Copié'; setTimeout(function () { s.textContent = 'Copier le message'; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(fini, function () { ta.select(); document.execCommand('copy'); fini(); });
    else { ta.select(); document.execCommand('copy'); fini(); }
  });

  /* ---------------- l'en-tête qui se resserre quand on descend ---------------- */
  var tetEl = $('.tete'), serre = false;
  function surDefilement(y) { var s = y > 40; if (s !== serre) { serre = s; tetEl.classList.toggle('serre', s); } }
  if (lenis) lenis.on('scroll', function (l) { surDefilement(l.scroll); }); else window.addEventListener('scroll', function () { surDefilement(window.scrollY); }, { passive: true });

  /* ---------------- les photos qui respirent (mise en pause hors de l'écran) ---------------- */
  var respire = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('vit', x.isIntersecting); }); }, { threshold: 0 });
  $$('.une .ph, .sv-plat, .rg-ph, .px-ph').forEach(function (x) { respire.observe(x); });

  /* ---------------- l'ouverture (07/12 : remplace le volet Bonjour) : la une s'imprime ----------------
     Sur la page blanche de l'accueil, la une se compose comme au marbre : le filet de la bande se trace de gauche à droite
     (c'est la barre de chargement), le numéro, le mois et la ville s'impriment un à un, le nom, puis le grand titre se
     compose lettre après lettre, à sa vraie place. Quand tout est prêt (polices et photo, 1 s au moins, 2,5 s au plus),
     la photo s'ouvre comme une page qui glisse, les mots, les boutons et les trois lignes du sommaire s'impriment.
     Rien ne change de place. ?ouverture=x fige une image (0 à 1 : la composition, 1 à 2 : l'impression). */
  var depart = (location.hash || '').slice(1);
  if (depart && corps[depart] && depart !== 'une') montrer(depart); else montrer('une');
  if (H.classList.contains('ouverture') && actuelle === 'une' && !calme) ouvrir();
  else { H.classList.remove('ouverture'); demarrer(); }

  function ouvrir() {
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1250;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var hr = $('#p-une .une');
    if (!hr) { H.classList.remove('ouverture'); demarrer(); return; }
    function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function lisse(a, b, x) { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); }
    function ease3(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    var bande = $('.bande', hr), cases = bande ? $$('span', bande) : [], nomT = $('.tete-nom', hr), titre = $('.une-t', hr);
    var LT = titre ? $$('.l', titre) : [];
    var ouvTel = !!(window.matchMedia && matchMedia('(max-width: 820px)').matches);
    // ce qui s'imprime ensuite, dans l'ordre de lecture ; les photos à part
    var PH = $$('.ph', hr), PHC = PH.map(function (x) { return $('.ph-c', x); }), PHI = PH.map(function (x) { return $('img', x); });
    var SUITE = $$('.une-desc, .une-cuisine, .boutons, .une-lignes, .etiq', hr);
    var TOUS = [bande, nomT].concat(cases, LT, PHC, PHI, SUITE).filter(Boolean);
    if (bande) bande.classList.add('ouv-bande');
    function dessiner(p, k) {
      var kk = k == null ? 0 : k;
      if (bande) { bande.style.opacity = 1; bande.style.transform = 'none'; bande.style.setProperty('--ouv-p', lisse(0, .9, p).toFixed(4)); }
      cases.forEach(function (c, i) { c.style.opacity = lisse(.08 + i * .16, .2 + i * .16, p).toFixed(3); });
      if (nomT) { var a = lisse(.25, .45, p); nomT.style.opacity = a.toFixed(3); nomT.style.transform = 'translateY(' + ((1 - a) * 10).toFixed(1) + 'px)'; }
      var n = LT.length || 1;
      LT.forEach(function (l, i) {
        var s = lisse(.2 + .62 * i / n, .38 + .62 * i / n, p);
        l.style.opacity = s.toFixed(3);
        l.style.transform = 'translate3d(0,' + ((1 - s) * .34).toFixed(3) + 'em,0)';
      });
      // l'impression : la photo glisse, puis le reste, ligne après ligne
      // 10/12 : au téléphone la photo est sous le titre ; elle glisse déjà pendant la composition (sinon la moitié basse reste du papier blanc)
      var u = Math.max(ouvTel ? ease3(lisse(.3, 1, p)) : 0, ease3(lisse(0, .85, kk)));
      PHC.forEach(function (c) { if (c) c.style.clipPath = 'inset(0 0 0 ' + ((1 - u) * 100).toFixed(2) + '%)'; });
      PHI.forEach(function (im) { if (im) im.style.transform = 'scale(' + (1.16 - .16 * ease3(lisse(0, 1, kk))).toFixed(4) + ')'; });
      SUITE.forEach(function (el, i) {
        var b = lisse(.18 + i * .1, .62 + i * .1, kk);
        el.style.opacity = b.toFixed(3);
        el.style.transform = 'translate3d(0,' + ((1 - b) * 18).toFixed(1) + 'px,0)';
      });
    }
    function finir() {
      // les éléments prennent leur état « vu » (les mêmes valeurs), puis on rend la main au site
      [bande, titre].concat(PH, $$('.une-desc, .une-lignes, .etiq', hr)).forEach(function (el) { if (el) el.classList.add('vu', 'ouv-sans-tr'); });
      TOUS.forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; el.style.clipPath = ''; });
      if (bande) { bande.classList.remove('ouv-bande'); bande.style.removeProperty('--ouv-p'); }
      void hr.offsetWidth;
      $$('.ouv-sans-tr', hr).forEach(function (el) { el.classList.remove('ouv-sans-tr'); });
      H.classList.remove('ouverture');
      demarrer();
      if (lenis) lenis.start();
    }
    function attendre(max) {
      var l = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
      PHI.forEach(function (im) { if (im) { try { im.loading = 'eager'; } catch (x) {} l.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); } });
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    dessiner(0, null);
    if (fige != null) {
      attendre(6000).then(function () {
        ajuster(hr);
        if (fige <= 1) dessiner(fige, null);
        else dessiner(1, Math.min(1, fige - 1));
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; ajuster(hr); });
    requestAnimationFrame(function image(now) {
      var t = now - t0, p = 1 - Math.pow(1 - borne(t / T_MIN), 2);
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR);
      dessiner(tOuv == null ? p : 1, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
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
