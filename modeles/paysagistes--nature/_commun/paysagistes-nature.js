/* Famille « paysagistes, jardiniers, élagueurs », DA « Le jardin vrai » (02/12/2026). Un seul script pour toutes les
   maquettes : il écrit la page à partir de window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime.
   Script classique (pas de module) : la page s'ouvre aussi depuis le disque.
   L'idée : « La visite du jardin ». Photos réelles, lumière naturelle, aucune illustration dessinée. L'ouverture est le
   premier passage de l'ombre (07/12) ; chaque changement de page est l'ombre d'un arbre qui passe ; une vraie branche détourée pend dans
   l'accueil et se balance quand on la frôle ; l'année du jardin est calculée selon la date du jour.
   Le réglage « mouvements réduits » n'est JAMAIS lu : tout bouge toujours. ?calme=1 coupe le mouvement, ?sansbonjour saute
   l'ouverture, ?date=AAAA-MM-JJ essaie un autre jour. Rien n'est inventé sur le professionnel : ce qu'on ignore est un
   emplacement « Ici, ... ». */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {}, Q = location.search;
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  function maj(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function liste(l) { return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || ''; }
  var P = F.ph || {};
  var DOS = '../_commun/photos/';
  var PETIT = Math.min(window.innerWidth || 9999, (window.screen && screen.width) || 9999) < 760;

  /* une photo : une clé Pexels (« jardin-03 ») ou une photo du prospect ({s, m, l, h}) */
  function img(k, alt, tailles, charge, cls) {
    if (!k) return '';
    var s1, s2;
    if (typeof k === 'object') { s1 = k.s; s2 = k.m; } else { s1 = DOS + k + '.webp'; s2 = DOS + k + '-800.webp'; }
    // au téléphone (10/12) : toujours la version 800, sinon l'écran haute densité réclame la grande (jusqu'à 700 Ko) et la page est lente
    if (PETIT || !s1) return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + (s2 || s1) + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + s1 + '" srcset="' + s2 + ' 800w, ' + s1 + ' 1600w" sizes="' + (tailles || '100vw') +
      '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  function KZ(cls, long) { return '<a class="' + cls + '" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura' + (long ? '<small>' + long + '</small>' : '') + '</span></a>'; }
  var FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------------- le professionnel ---------------- */
  var nom = F.nom || '', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Paysagiste';
  var metierMin = metier.charAt(0).toLowerCase() + metier.slice(1);
  var aVille = /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var tel = F.mobile || F.fixe || '';
  function chiffres(t) { return String(t).replace(/\D/g, ''); }
  function intl(t) { var c = chiffres(t); return c.charAt(0) === '0' ? '+33' + c.slice(1) : '+' + c; }
  var telTxt = tel ? chiffres(tel).replace(/(\d\d)(?=\d)/g, '$1 ') : '';
  var telLien = tel ? 'href="tel:' + intl(tel) + '"' : 'href="#demande"';
  var elagueur = /lagu|grimp|arbor/i.test(metier);
  var jardinier = /jardin/i.test(metier) && !/paysag/i.test(metier);
  var PROS = F.photos || [];
  function ici(t) { return '<span class="ici">' + t + '</span>'; }

  /* ---------------- ce qu'il fait ---------------- */
  var ORDRE = ['creation', 'entretien', 'tonte', 'gazon', 'massifs', 'haies', 'elagage', 'abattage', 'dessouchage', 'debroussaillage', 'terrasse', 'maconnerie', 'cloture', 'arrosage', 'potager'];
  var spec = (F.specialites || []).filter(function (s) { return ORDRE.indexOf(s) >= 0; });
  var devine = !spec.length;
  if (devine) spec = elagueur ? ['elagage', 'abattage', 'haies', 'dessouchage'] : jardinier ? ['entretien', 'tonte', 'haies', 'massifs', 'debroussaillage'] :
    ['creation', 'entretien', 'tonte', 'massifs', 'haies', 'elagage', 'terrasse', 'arrosage'];
  function a(s) { return spec.indexOf(s) >= 0; }
  function un(l) { for (var i = 0; i < l.length; i++) if (a(l[i])) return true; return false; }
  var arbreSeul = elagueur || (un(['elagage', 'abattage']) && !un(['entretien', 'tonte']));
  var aEnt = un(['entretien', 'tonte', 'debroussaillage']) || (a('haies') && !arbreSeul);
  var aCre = un(['creation', 'gazon', 'terrasse', 'cloture', 'maconnerie', 'arrosage', 'potager', 'massifs']);
  var aArb = un(['elagage', 'abattage', 'dessouchage']) || elagueur;
  var ordre = ORDRE.slice();
  if (elagueur) ordre = ['elagage', 'abattage', 'haies', 'dessouchage'].concat(ORDRE.filter(function (k) { return ['elagage', 'abattage', 'haies', 'dessouchage'].indexOf(k) < 0; }));
  spec = ordre.filter(a);

  var PR = {
    creation: { n: 'La création de jardin', c: 'Création de jardin', l: 'Un jardin dessiné pour votre terrain, votre lumière et votre façon de vivre dehors, puis réalisé de bout en bout.', d: ['Plan et choix des plantes', 'Terrassement, sol préparé', 'Plantations et finitions'], p: 'creation' },
    entretien: { n: 'L’entretien à l’année', c: 'Entretien régulier', l: 'Des passages réguliers, au rythme des saisons : un jardin toujours tenu, sans que vous ayez à y penser.', d: ['Tonte et bordures', 'Massifs désherbés à la main', 'Feuilles ramassées'], p: 'entretien' },
    tonte: { n: 'La tonte', c: 'Tonte', l: 'L’herbe coupée à la bonne hauteur selon le mois, en bandes nettes, les bordures reprises.', d: ['Hauteur selon la saison', 'Bordures au coupe-bordure', 'Herbe ramassée ou laissée en paillis'], p: 'entretien' },
    gazon: { n: 'Le gazon', c: 'Gazon', l: 'Semer, plaquer en rouleaux ou regarnir : une pelouse dense, qui tient l’été.', d: ['Sol préparé et nivelé', 'Semis ou gazon en rouleaux', 'Scarification, regarnissage'], p: 'creation' },
    massifs: { n: 'Massifs et plantations', c: 'Plantations', l: 'Vivaces, arbustes, haies champêtres : des plantes choisies pour votre sol et votre exposition, qui boivent peu.', d: ['Choix selon le sol', 'Plantation et paillage', 'Arrosage de reprise'], p: 'creation' },
    haies: { n: 'La taille des haies', c: 'Taille de haies', l: 'Des faces droites, un dessus net, à la bonne saison pour la haie et pour les oiseaux qui y nichent.', d: ['Taille au cordeau', 'Haies basses et hautes', 'Coupes ramassées'], p: arbreSeul ? 'arbres' : 'entretien' },
    elagage: { n: 'L’élagage', c: 'Élagage', l: 'Alléger un arbre, retirer le bois mort, dégager un toit ou une vue, en gardant sa forme naturelle.', d: ['Taille douce, sans étêter', 'Travail encordé dans l’arbre', 'Branches broyées ou évacuées'], p: 'arbres' },
    abattage: { n: 'L’abattage', c: 'Abattage', l: 'Quand un arbre doit partir : abattu d’un bloc s’il a la place de tomber, démonté morceau par morceau sinon.', d: ['Démontage par le haut', 'Bois tronçonné, laissé si vous voulez', 'Abords protégés'], p: 'arbres' },
    dessouchage: { n: 'Dessouchage et broyage', c: 'Dessouchage', l: 'La souche rognée sous le niveau du sol, les branches broyées : il ne reste rien qu’un peu de copeaux.', d: ['Rognage de souche', 'Broyage des branches', 'Broyat laissé en paillage'], p: 'arbres' },
    debroussaillage: { n: 'Le débroussaillage', c: 'Débroussaillage', l: 'Un terrain envahi rendu propre et praticable : ronces, friches, talus, et le débroussaillement obligatoire là où il s’applique.', d: ['Ronces, friches, talus', 'Débroussailleuse et broyage', 'Terrain rendu praticable'], p: 'entretien' },
    terrasse: { n: 'Les terrasses', c: 'Terrasse', l: 'Bois, pierre ou dalles : une terrasse posée sur une vraie fondation, au bon niveau, qui ne bouge pas.', d: ['Bois, pierre naturelle, dalles', 'Fondation et pente d’écoulement', 'Raccord au jardin'], p: 'creation' },
    maconnerie: { n: 'Allées, bordures, murets', c: 'Allées, murets', l: 'Les lignes du jardin : une allée stable, une bordure nette, un muret de pierre qui tient le talus.', d: ['Allées stabilisées', 'Bordures et pas japonais', 'Murets de pierre'], p: 'creation' },
    cloture: { n: 'Clôtures et portails', c: 'Clôture', l: 'Ganivelle de châtaignier, bois, grillage doublé d’une haie : une limite qui protège sans enfermer.', d: ['Bois, ganivelle, grillage', 'Portails et portillons', 'Poteaux scellés'], p: 'creation' },
    arrosage: { n: 'L’arrosage', c: 'Arrosage', l: 'Un goutte-à-goutte au pied des plantes, un programmateur, l’eau de pluie récupérée : arroser juste ce qu’il faut.', d: ['Goutte-à-goutte enterré', 'Programmateur', 'Eau de pluie récupérée'], p: 'creation' },
    potager: { n: 'Le potager', c: 'Potager', l: 'Des carrés ou des planches de culture, une terre préparée, et un potager facile à tenir toute la saison.', d: ['Carrés surélevés', 'Terre amendée', 'Plan des cultures'], p: 'creation' }
  };

  /* ---------------- la date du visiteur ---------------- */
  var auj = new Date();
  var forcee = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q);
  if (forcee) auj = new Date(+forcee[1], +forcee[2] - 1, +forcee[3], 12);
  var mois = auj.getMonth(), jour = auj.getDate();
  var NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function saisonDe(m) { return m <= 1 || m === 11 ? 'hiver' : m <= 4 ? 'printemps' : m <= 7 ? 'ete' : 'automne'; }
  var SAISON = saisonDe(mois);
  var NOM_S = { printemps: 'le printemps', ete: 'l’été', automne: 'l’automne', hiver: 'l’hiver' };
  var dateTxt = (jour === 1 ? '1er' : jour) + ' ' + NOMS[mois];
  /* les 12 mois, vrais pour un jardin en France. t : le titre ; j : au jardin ; g : les travaux ; v : le geste du mois ;
     k : les spécialités concernées (pour montrer en premier ce que fait ce professionnel) */
  var MOIS = [
    { t: 'Le jardin dort. On voit sa charpente.', j: 'Le gel repose la terre, les arbres sont nus : c’est le meilleur moment pour regarder un jardin tel qu’il est, et décider de ce qu’il deviendra.', g: ['Élaguer et abattre hors gel', 'Tailler pommiers et poiriers', 'Dessiner les projets du printemps'], v: 'Ne marchez pas sur une pelouse gelée : chaque pas y laisse une trace brune.', k: ['elagage', 'abattage', 'creation'] },
    { t: 'Les dernières tailles d’hiver.', j: 'Les jours rallongent, les bourgeons gonflent. Il reste quelques semaines pour tailler avant que la sève ne remonte.', g: ['Tailler rosiers et arbustes d’été', 'Finir les élagages', 'Apporter le compost aux massifs'], v: 'Le printemps se réserve maintenant : en mars, tout le monde veut son jardin en même temps.', k: ['elagage', 'massifs', 'haies'] },
    { t: 'Tout repart.', j: 'La pelouse reverdit, les vivaces pointent, les herbes indésirables aussi. Le jardin prend sa forme pour l’année.', g: ['Première tonte, lame haute', 'Scarifier et regarnir la pelouse', 'Planter vivaces et arbustes'], v: 'Les haies se taillent avant la mi-mars : ensuite, les oiseaux y font leur nid.', k: ['tonte', 'gazon', 'massifs'] },
    { t: 'L’herbe pousse à vue d’œil.', j: 'Douceur et averses : la pelouse prend plusieurs centimètres par semaine, les massifs se remplissent.', g: ['Tondre chaque semaine', 'Désherber et pailler les massifs', 'Semer le gazon, remettre l’arrosage'], v: 'Un paillage posé en avril, c’est un été presque sans arrosoir.', k: ['tonte', 'entretien', 'arrosage'] },
    { t: 'Après les saints de glace, on plante.', j: 'Passé la mi-mai, le gel s’éloigne : place aux fleurs d’été et aux légumes qui craignent le froid.', g: ['Planter le potager d’été', 'Tailler les arbustes qui ont fleuri', 'Tondre, dresser les bordures'], v: 'Lilas et forsythias se taillent juste après leur floraison, jamais avant.', k: ['potager', 'massifs', 'tonte'] },
    { t: 'Le jardin à son plus beau.', j: 'Les rosiers fleurissent, la pelouse est dense, les soirées s’allongent dehors. On entretient par petites touches pour que ça dure.', g: ['Tondre régulièrement', 'Tailler buis et formes', 'Régler l’arrosage, pailler'], v: 'Les haies attendent encore : les nichées ne sont pas toutes envolées.', k: ['tonte', 'entretien', 'arrosage'] },
    { t: 'On arrose, et on laisse souffler.', j: 'Chaleur et sécheresse : l’herbe ralentit. On tond plus haut et moins souvent, on arrose au bon moment.', g: ['Tondre haut, espacer les passages', 'Arroser tôt le matin', 'Passer pendant vos vacances'], v: 'Une pelouse jaunie en juillet n’est pas morte : elle reverdit aux premières pluies.', k: ['arrosage', 'tonte', 'entretien'] },
    { t: 'Les nids sont vides, la taille reprend.', j: 'Fin d’été : les haies ont fini leur pousse, les oiseaux ont quitté les nids. On peut tout remettre net.', g: ['Tailler les haies', 'Surveiller l’arrosage', 'Préparer le sol des pelouses d’automne'], v: 'Vous partez ? Un passage en votre absence, et le jardin vous attend propre.', k: ['haies', 'arrosage', 'gazon'] },
    { t: 'La seconde saison du jardin.', j: 'La terre est chaude, la pluie revient : tout ce qu’on sème et plante maintenant s’installe avant l’hiver.', g: ['Semer ou refaire la pelouse', 'Tailler les haies', 'Diviser et planter les vivaces'], v: 'Pour une pelouse neuve, septembre vaut mieux que le printemps.', k: ['gazon', 'haies', 'creation'] },
    { t: 'On plante pour l’an prochain.', j: 'Les feuilles tombent, la terre reste douce. Bulbes, arbustes, haies : ce qui est planté en automne repart plus fort.', g: ['Planter les bulbes de printemps', 'Planter arbres, arbustes et haies', 'Ramasser les feuilles'], v: 'Des tulipes en avril, ça se plante en octobre.', k: ['massifs', 'creation', 'entretien'] },
    { t: 'À la Sainte-Catherine, tout bois prend racine.', j: 'Le dicton dit vrai : fin novembre est le meilleur moment pour planter arbres, haies et rosiers à racines nues.', g: ['Planter arbres et haies', 'Ramasser les feuilles, pailler', 'Dernière tonte, purger l’arrosage'], v: 'Les feuilles laissées sur la pelouse l’étouffent : ramassées, elles font un très bon paillis.', k: ['massifs', 'entretien', 'arrosage'] },
    { t: 'Le calme, et les grands arbres.', j: 'Le jardin se repose. Les arbres sans feuilles se lisent d’un coup d’œil : c’est la saison des élagages et des abattages.', g: ['Élaguer et abattre', 'Protéger les plantes fragiles', 'Préparer les projets du printemps'], v: 'Un projet pour le printemps ? Parlons-en maintenant : on plantera à temps.', k: ['elagage', 'abattage', 'creation'] }
  ];

  /* ---------------- les pages ---------------- */
  var PAGES = [{ id: 'jardin', nom: elagueur ? 'L’accueil' : 'Le jardin', menu: elagueur ? 'Accueil' : 'Le jardin', dit: elagueur ? 'Le métier, en un coup d’œil' : 'L’entrée du jardin' }];
  var pEnt = { id: 'entretien', nom: 'L’entretien', menu: 'L’entretien', dit: 'Une journée au jardin, de 8 h à 17 h.' };
  var pCre = { id: 'creation', nom: 'La création', menu: 'La création', dit: 'Le récit d’un chantier, du premier rendez-vous au printemps suivant.' };
  var pArb = { id: 'arbres', nom: 'Les arbres', menu: 'Les arbres', dit: 'De la cime au pied : alléger, démonter, dessoucher.' };
  if (arbreSeul && aArb) PAGES.push(pArb);
  if (aEnt) PAGES.push(pEnt);
  if (aCre) PAGES.push(pCre);
  if (!arbreSeul && aArb) PAGES.push(pArb);
  PAGES.push({ id: 'annee', nom: 'L’année', menu: 'L’année', dit: 'Ce qui se fait au jardin, mois par mois. Nous sommes en ' + NOMS[mois] + '.' });
  PAGES.push({ id: 'demande', nom: 'Votre demande', menu: 'Demande', dit: 'Décrivez vos travaux : le message s’écrit pour vous.' });
  var ids = PAGES.map(function (p) { return p.id; });
  function pg(id) { return PAGES[ids.indexOf(id)]; }
  var PH_PAGE = P.pages || {};

  /* un titre dont les mots montent un à un (jamais coupés au milieu) */
  function mots(t) {
    return t.split(' ').map(function (m, i) { return '<span class="m"><span style="--i:' + i + '">' + m + '</span></span>'; }).join(' ');
  }
  function titre(niv, t, cls) { return '<h' + niv + ' class="titre mots ' + (cls || '') + '">' + mots(t) + '</h' + niv + '>'; }
  /* une photo qui se révèle comme la lumière qui entre */
  function photo(k, cls, alt, tailles, lum) {
    if (!k) return '';
    return '<figure class="ph ' + (cls || '') + '">' + img(k, alt, tailles) + (lum ? '<span class="lumiere" aria-hidden="true"></span>' : '') + '</figure>';
  }
  function suite(id) {
    var i = ids.indexOf(id) + 1, o = PAGES[i];
    if (!o) return '';
    return '<a class="suite vigie" href="#' + o.id + '">' + photo(PH_PAGE[o.id], 'su-ph', '', '100vw', true) +
      '<span class="su-t"><span class="sur">L’allée suivante</span><span class="su-n">' + e(o.nom) + FLECHE + '</span><span class="su-d">' + e(o.dit) + '</span></span></a>';
  }
  /* 10/12 : le titre d'une page ne répète plus l'onglet qu'on vient de toucher */
  var TITRES = { entretien: 'Toute l\u2019année, le jardin tenu.', creation: 'Un jardin dessiné pour vous.', arbres: 'Chaque arbre, à sa hauteur.', annee: 'Douze mois au jardin.', demande: 'Vos travaux, en quelques mots.' };
  function tete(id, sur, dit, k) {
    var o = pg(id) || { nom: '' };
    return '<header class="p-tete vigie"><div class="p-tete-t"><p class="sur monte">' + sur + '</p>' + titre(2, TITRES[id] || o.nom, 'p-titre') +
      '<p class="p-dit monte">' + dit + '</p></div>' + (typeof k === 'string' && k.charAt(0) === '<' ? k : photo(k || PH_PAGE[id], 'p-ph', '', '(max-width: 900px) 100vw, 60vw', true)) + '</header>';
  }

  /* ================= LE JARDIN (accueil) ================= */
  var faits = spec.map(function (k) { return PR[k].c.toLowerCase(); });
  if (a('creation') && a('entretien')) faits = ['création et entretien de jardins'].concat(faits.filter(function (f) { return f !== 'création de jardin' && f !== 'entretien régulier'; }));
  faits = faits.map(function (f) { return f === 'création de jardin' ? 'création de jardins' : f === 'entretien régulier' ? 'entretien de jardins' : f; });
  var dit = maj(liste(faits.slice(0, 4))) + ', ' + e(aVille) + (F.communes && F.communes.length ? ' et dans les communes autour.' : ' et alentours.');
  var heroPh = PROS.length ? PROS.filter(function (p) { return p.l > p.h; })[0] || PROS[0] : (P.heros || [])[0];
  var disp = (H.className.match(/disp-([abc])/) || [])[1] || 'a';
  var BRANCHE = '<div class="branche" aria-hidden="true"><img class="br br1" src="' + DOS + 'branche-a.webp" alt=""><img class="br br2" src="' + DOS + 'branche-b.webp" alt=""></div>';
  var heros = '<section class="heros d-' + disp + ' vigie">' +
    '<figure class="h-ph">' + img(heroPh, 'Un jardin', '100vw', 'eager', 'h-img') + '<span class="lumiere" aria-hidden="true"></span>' + BRANCHE + '</figure>' +
    '<div class="h-txt"><p class="h-metier"><span>' + e(metier) + '</span> <span class="h-ou">' + e(aVille) + '</span></p>' +
    '<h1 class="h-nom">' + e(nom).split(' ').map(function (m) { return '<span class="m">' + m + '</span>'; }).join(' ') + '</h1>' +
    '<p class="h-dit">' + dit + '</p>' +
    '<div class="actions"><a class="bt plein" href="#demande">Demander un devis</a>' + (tel ? '<a class="bt" ' + telLien + '>' + e(telTxt) + '</a>' : '') + '</div></div></section>';

  /* la galerie : ses propres jardins, s'il y en a */
  var galerie = '';
  if (PROS.length) {
    var nb = PROS.length;
    galerie = '<section class="bloc galerie vigie"><div class="large"><div class="ga-t"><p class="sur monte">' + (nb > 1 ? nb + ' photos' : 'Une photo') + ' de ' + e(nom) + '</p>' +
      titre(2, 'Mes jardins, en vrai.') + '</div><div class="ga-g n' + Math.min(nb, 9) + '">' +
      PROS.slice(0, 15).map(function (p, i) {
        var r = p.l / p.h, f = r > 1.25 ? 'large' : r < .85 ? 'haute' : 'carree';
        return '<figure class="ph ga-ph ' + f + ' monte" style="--r:' + (i % 4) + ';--ar:' + p.l + '/' + p.h + '">' + img(p, 'Un jardin de ' + nom, '(max-width: 760px) 100vw, 33vw', 'lazy') + '</figure>';
      }).join('') + '</div></div></section>';
  }

  /* l'entrée : quelques mots, deux matières en gros plan */
  var M2 = P.manifeste || [];
  var mot = F.description ? '<blockquote class="cit monte"><p>« ' + e(F.description) + ' »</p><footer>' + e(prenom || nom) + '</footer></blockquote>' :
    '<p class="cit-gen monte">Un jardin ne se fabrique pas : il se cultive. De la terre, de l’eau, de la lumière, et quelqu’un qui revient au bon moment.</p>';
  var entree = '<section class="bloc entree vigie"><div class="large en-g">' +
    '<div class="en-t"><p class="sur monte">' + e(nom) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</p>' + titre(2, 'Du vrai jardin, de saison en saison.') + mot +
    '<p class="en-x monte">' + (elagueur ? 'Des arbres soignés, allégés quand il faut, abattus seulement quand il le faut.' : 'Votre jardin tenu, dessiné, ou repris en main') + ' ' + e(aVille) + (F.dans ? ' et ' + e(F.dans) : '') + '.</p></div>' +
    '<div class="en-ph">' + photo(M2[0], 'en-a', 'Gros plan', '(max-width: 760px) 60vw, 26vw') + photo(M2[1], 'en-b', 'Gros plan', '(max-width: 760px) 50vw, 20vw') + '</div></div></section>';

  /* tout ce qu'il fait : un index photographique */
  var PRP = P.pr || {};
  var idx = '<section class="bloc index lisiere vigie" id="travaux"><div class="large"><div class="ix-tete"><p class="sur monte">' + (devine ? 'Ce que fait un ' + e(metierMin) : 'Tout ce que je fais') + '</p>' +
    titre(2, spec.length + ' savoir-faire, un seul jardinier à appeler.') + (devine ? '<p class="ix-note monte">Une sélection type : vos vraies prestations prennent leur place.</p>' : '') + '</div>' +
    '<div class="ix-g"><ol class="ix-l">' + spec.map(function (k, i) {
      var o = PR[k];
      return '<li class="ix-r monte" data-i="' + i + '"><a href="#' + o.p + '" class="ix-a">' + photo(PRP[k], 'ix-mob', o.n, '100vw') +
        '<span class="ix-n">' + o.n + '</span><span class="ix-l2">' + o.l + '</span><span class="ix-d">' + o.d.join('<i aria-hidden="true">, </i>') + '</span>' +
        '<span class="ix-v">' + (pg(o.p) ? 'Voir ' + pg(o.p).nom.charAt(0).toLowerCase() + pg(o.p).nom.slice(1) : 'En parler') + FLECHE + '</span></a></li>';
    }).join('') + '</ol><div class="ix-col" aria-hidden="true"><div class="ix-cadre">' + spec.map(function (k, i) {
      return '<figure class="ix-ph' + (i ? '' : ' on') + '" data-i="' + i + '">' + img(PRP[k], '', '(max-width: 900px) 1px, 45vw') + '<span class="lumiere"></span></figure>';
    }).join('') + '<p class="ix-leg"><span>' + PR[spec[0]].n + '</span></p></div></div></div></div></section>';

  /* ce mois-ci au jardin */
  var M = MOIS[mois];
  var PS = P.saisons || {};
  var ceMois = '<section class="bloc ce-mois vigie"><div class="cm-ph">' + photo(PS[SAISON], 'cm-img', NOM_S[SAISON], '100vw', true) + '</div>' +
    '<div class="large cm-g"><div class="cm-carte monte"><p class="sur">Aujourd’hui, ' + dateTxt + '</p><p class="cm-mois">' + maj(NOMS[mois]) + ' au jardin</p>' +
    '<h2 class="titre cm-t">' + M.t + '</h2><p>' + M.j + '</p><ul class="cm-l">' + M.g.map(function (g) { return '<li>' + g + '</li>'; }).join('') + '</ul>' +
    '<a class="bt plein" href="#annee">Les douze mois du jardin</a></div></div></section>';

  /* le secteur */
  var communes = (F.communes || []).slice(0, 14);
  var secteur = '<section class="bloc secteur vigie"><div class="large se-g"><div class="se-t"><p class="sur monte">Où je travaille</p>' + titre(2, ville + (communes.length ? ' et autour.' : ' et alentours.')) +
    '<p class="se-x monte">' + (communes.length ? 'Les jardins de ' + e(ville) + ' et des communes voisines' + (F.dans ? ', ' + e(F.dans) : '') + '.' : 'Votre commune n’est pas loin ? Dites-la dans votre demande : je vous réponds si je viens jusque chez vous.') + '</p></div>' +
    '<ul class="se-l">' + [ville].concat(communes).map(function (c, i) { return '<li class="monte' + (i ? '' : ' se-v') + '" style="--r:' + (i % 6) + '">' + e(c) + '</li>'; }).join('') +
    (communes.length ? '' : '<li class="monte se-ici" style="--r:1">' + ici('Ici, les communes que vous couvrez') + '</li>') + '</ul></div></section>';

  var pageJardin = heros + galerie + entree + idx + ceMois + secteur + suite('jardin');

  /* ================= L'ENTRETIEN : une journée au jardin ================= */
  var PJ = P.jour || {};
  var HEURES = [
    { h: '8 h', k: 'arrivee', t: 'On arrive avec la rosée.', x: 'Le portail, un tour du jardin pour voir ce qui a bougé depuis la dernière fois. On commence par ce qui ne peut pas attendre.', l: 'matin' },
    { h: '9 h', k: 'tonte', si: ['tonte', 'entretien'], t: 'La tonte, en bandes.', x: 'Hauteur réglée selon la saison, des bandes droites, les bordures reprises au coupe-bordure. L’herbe est ramassée, ou laissée en paillis fin si vous préférez.', l: 'jour' },
    { h: '11 h', k: 'massifs', si: ['entretien', 'massifs'], t: 'Les massifs, à la main.', x: 'Le désherbage au pied des plantes, les fleurs fanées coupées, le paillis refait. Sans désherbant chimique : ils sont interdits dans les jardins des particuliers depuis 2019.', l: 'jour' },
    { h: '14 h', k: 'haies', si: ['haies', 'entretien'], t: 'La haie, au cordeau.', x: 'Un cordeau tendu, des faces bien droites, un dessus net. Les coupes sont ramassées jusqu’à la dernière feuille, au pied comme sur la pelouse.', l: 'jour' },
    { h: '15 h', k: 'debroussaillage', si: ['debroussaillage'], t: 'Le fond du terrain.', x: 'Ronces, herbes hautes, rejets : la débroussailleuse rend le terrain praticable, puis on broie ou on évacue.', l: 'apres' },
    { h: '16 h', k: 'feuilles', si: ['entretien'], t: 'Les feuilles, les allées.', x: 'Ramassage au râteau, allées et terrasse soufflées. Les feuilles peuvent rester chez vous, en paillis au pied des massifs.', l: 'apres' },
    { h: '17 h', k: 'depart', t: 'On referme le portail.', x: 'Les déchets verts sont évacués, ou compostés chez vous si vous avez la place. Un mot sur ce qui a été fait, et sur ce qui viendra au prochain passage.', l: 'soir' }
  ].filter(function (o) { return !o.si || un(o.si); });
  var journee = '<section class="journee lisiere vigie" id="journee"><div class="jo-colle"><div class="jo-tete"><p class="sur">Une journée au jardin</p><p class="jo-ciel" aria-hidden="true"><span class="jo-soleil"></span></p></div>' +
    '<div class="jo-piste">' + HEURES.map(function (o, i) {
      return '<article class="jo-h l-' + o.l + '" style="--i:' + i + '">' + photo(PJ[o.k], 'jo-ph', o.t, '(max-width: 900px) 100vw, 58vw', true) +
        '<div class="jo-t"><p class="jo-heure">' + o.h + '</p><h3 class="titre">' + o.t + '</h3><p>' + o.x + '</p></div></article>';
    }).join('') + '<div class="jo-fin"><p class="titre">Et la semaine suivante, ou le mois suivant, on revient.</p><a class="bt plein" href="#demande">Demander un passage</a></div></div></div></section>';
  var formules = '<section class="bloc formules vigie"><div class="large"><p class="sur monte">Deux façons de faire</p>' + titre(2, 'À l’année, ou au passage.') +
    '<div class="fo-g"><div class="fo monte"><h3 class="titre">À l’année</h3><p>Des passages réguliers, au rythme de la pousse : plus serrés au printemps, espacés en été, une taille et un grand nettoyage à l’automne. Le même jardinier, qui connaît votre jardin.</p>' +
    '<ul><li>Calendrier de passages fixé ensemble</li><li>Tonte, haies, massifs, feuilles</li><li>Vous n’avez plus à y penser</li></ul><p class="fo-p">' + ici('Ici, vos tarifs à l’année') + '</p></div>' +
    '<div class="fo monte" style="--r:1"><h3 class="titre">Au passage</h3><p>Une remise en état après un hiver, une haie devenue trop haute, un jardin à préparer avant une fête ou une vente. On vient, on fait, on repart.</p>' +
    '<ul><li>Devis sur place ou sur photos</li><li>Remise en état, taille, nettoyage</li><li>Déchets verts évacués</li></ul><p class="fo-p">' + ici('Ici, vos tarifs au passage') + '</p></div></div>' +
    (F.sap ? '<p class="fo-sap monte"><b>50 % de crédit d’impôt.</b> L’entretien du jardin fait partie des services à la personne : la moitié de la facture est déduite de vos impôts, dans la limite des plafonds en vigueur.</p>' : '') +
    '</div></section>';
  function faq(l) {
    return '<div class="faq">' + l.map(function (q) { return '<details class="monte"><summary><span>' + q[0] + '</span><i aria-hidden="true"></i></summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>';
  }
  var faqEnt = '<section class="bloc questions vigie"><div class="large qu-g"><div><p class="sur monte">On me le demande souvent</p>' + titre(2, 'Les questions du jardin.') + '</div>' + faq([
    ['Il faut tondre tous les combien ?', 'Au printemps, chaque semaine ou tous les dix jours. En été, on espace et on coupe plus haut. En automne, au rythme des pluies, jusqu’à la dernière tonte de novembre.'],
    ['Faut-il être là pendant le passage ?', 'Non. Un accès au jardin suffit : un portillon ouvert, une clé, un code. Un mot vous dit ensuite ce qui a été fait.'],
    ['Que deviennent les tontes et les tailles ?', 'Elles sont évacuées, ou laissées chez vous en paillis et au compost si vous préférez. Le brûlage des déchets verts est interdit chez les particuliers.'],
    ['Quand faut-il tailler une haie ?', 'À la fin de l’hiver, avant la mi-mars, puis à la fin de l’été. Entre les deux, on évite : les oiseaux y nichent.']
  ].concat(F.sap ? [['Le crédit d’impôt, comment ça marche ?', 'Vous payez la facture, puis vous la déclarez avec vos revenus : la moitié vous revient en crédit d’impôt, dans la limite des plafonds en vigueur.']] : [])) + '</div></section>';
  var pageEntretien = tete('entretien', 'Tonte, haies, massifs, feuilles', 'Le jardin suivi de passage en passage, au rythme de ce qui pousse. Voici à quoi ressemble une journée chez vous.') + journee + formules + faqEnt + suite('entretien');

  /* ================= LA CRÉATION : le récit d'un chantier ================= */
  var PRC = P.recit || [];
  var RECIT = [
    { q: 'Au début', t: 'Le tour du terrain.', x: 'On marche ensemble dans le jardin tel qu’il est. Le soleil, le vent, la terre, l’eau qui stagne, les vues à garder et celles à cacher, ce que vous aimez faire dehors.' },
    { q: 'Quelques jours plus tard', t: 'Le plan.', x: 'Un plan à l’échelle, des plantes choisies pour votre sol et votre climat, et un devis détaillé poste par poste. On ajuste jusqu’à ce que ce soit votre jardin.' },
    { q: 'Le chantier commence', t: 'La terre d’abord.', x: 'On décape, on nivelle, on amende. Ce qu’on ne voit plus à la fin est ce qui fait tenir le jardin pendant vingt ans.' },
    { q: 'Les lignes du jardin', t: 'La pierre et le bois.', x: 'Allées, bordures, terrasse, clôture : on pose les lignes avant les plantes, pour que tout tombe juste.' },
    { q: 'À la bonne saison', t: 'La plantation.', x: 'Les arbres et les arbustes d’abord, puis les vivaces et les couvre-sols, puis le gazon. Un arrosage de reprise, un paillage, et on laisse la terre travailler.' },
    { q: 'Un an après', t: 'Le jardin a pris.', x: 'On revient le voir. On ajuste, on remplace ce qui n’a pas aimé sa place, on taille pour la forme. Le jardin commence sa vraie vie.' }
  ];
  var recit = '<section class="recit vigie">' + RECIT.map(function (o, i) {
    return '<article class="rc' + (i % 2 ? ' inv' : '') + '">' + photo(PRC[i], 'rc-ph', o.t, '(max-width: 900px) 100vw, 70vw', i === 5) +
      '<div class="rc-t monte"><p class="sur">' + o.q + '</p><h3 class="titre">' + o.t + '</h3><p>' + o.x + '</p></div></article>';
  }).join('') + '<p class="mention monte">Photos d’illustration, à remplacer par vos chantiers.</p></section>';
  var PM = P.matieres || {};
  var MAT = [
    { k: 'bois', t: 'Le bois', x: 'Châtaignier, mélèze, douglas : des essences qui tiennent dehors sans traitement, et qui grisent joliment avec le temps.' },
    { k: 'pierre', t: 'La pierre', x: 'De la pierre d’ici quand on peut, posée sur une vraie fondation. Une allée ou un muret bien faits ne bougent plus.' },
    { k: 'vegetal', t: 'Le vivant', x: 'Des plantes qui aiment votre sol et votre exposition. Elles boivent moins, demandent moins, et durent.' }
  ];
  var matieres = '<section class="bloc matieres vigie"><div class="large"><p class="sur monte">Ce qu’on pose chez vous</p>' + titre(2, 'Trois matières, choisies pour durer.') +
    '<div class="ma-g">' + MAT.map(function (o, i) {
      return '<div class="ma monte" style="--r:' + i + '">' + photo(PM[o.k], 'ma-ph', o.t, '(max-width: 760px) 100vw, 33vw') + '<h3 class="titre">' + o.t + '</h3><p>' + o.x + '</p></div>';
    }).join('') + '</div>' +
    (function () {
      var cr = spec.filter(function (k) { return PR[k].p === 'creation' && k !== 'creation'; });
      if (!cr.length) return '';
      return '<p class="ma-aussi monte"><b>Et aussi :</b> ' + cr.map(function (k) { return PR[k].n.charAt(0).toLowerCase() + PR[k].n.slice(1); }).join(', ') + '.</p>';
    })() + '</div></section>';
  var faqCre = '<section class="bloc questions vigie"><div class="large qu-g"><div><p class="sur monte">Avant de se lancer</p>' + titre(2, 'Ce qu’on se demande.') + '</div>' + faq([
    ['Faut-il attendre le printemps ?', 'Non : l’automne est la meilleure saison pour planter, et le terrassement se fait par temps sec, en toute saison. Un projet décidé en hiver se plante à la bonne date.'],
    ['Peut-on faire le jardin en plusieurs fois ?', 'Oui. On dessine le jardin entier, puis on le réalise par étapes, à votre rythme et selon votre budget.'],
    ['J’ai peu de temps pour l’entretenir.', 'C’est une donnée du projet : des plantes qui se tiennent seules, du paillage, des couvre-sols, un arrosage au goutte-à-goutte. Un beau jardin peut demander peu.'],
    ['Et si une plante ne reprend pas ?', 'Ça arrive, c’est du vivant. On en parle avant de commencer, et on revient voir le jardin après la première saison.']
  ]) + '</div></section>';
  var pageCreation = tete('creation', 'Créer un jardin', 'Du premier rendez-vous au printemps suivant : le récit d’un chantier de jardin, tel qu’il se passe vraiment.') + recit + matieres + faqCre + suite('creation');

  /* ================= LES ARBRES : de la cime au pied ================= */
  var PA = P.arbres || {};
  var NIV = [
    { m: '20 m', k: 'abattage', si: ['abattage'], q: 'La cime', t: 'Démonter un arbre.', x: 'Quand un arbre doit partir et qu’il n’a pas la place de tomber, on le démonte par le haut, morceau par morceau. Chaque tronçon descend retenu par une corde, loin du toit et de la clôture.' },
    { m: '14 m', k: 'elagage', si: ['elagage'], q: 'Le houppier', t: 'Alléger, éclaircir.', x: 'Bois mort, branches qui se croisent, charpentières trop lourdes au-dessus de la maison : on retire ce qu’il faut, coupe propre au ras du col, et l’arbre garde sa silhouette.' },
    { m: '8 m', k: 'charpente', si: ['elagage'], q: 'Les grosses branches', t: 'Dégager sans étêter.', x: 'Une branche qui frotte le toit, qui touche un câble, qui cache le soleil du salon. On dégage en gardant l’équilibre de l’arbre : jamais de tronc rasé en moignon.' },
    { m: '2 m', k: 'haies', si: ['haies'], q: 'À hauteur d’homme', t: 'Les haies.', x: 'Taille au cordeau, faces droites et dessus net. Une haie taillée à la bonne saison reste dense depuis le pied.' },
    { m: '0 m', k: 'sol', si: ['dessouchage', 'abattage', 'elagage'], q: 'Au pied', t: 'La souche et les branches.', x: 'La souche rognée sous le niveau du sol, les branches broyées sur place. Le broyat peut rester chez vous : c’est le meilleur paillage pour les massifs.' }
  ].filter(function (o) { return un(o.si) || (elagueur && devine); });
  var arbre = '<section class="arbre lisiere vigie"><div class="ar-tronc" aria-hidden="true">' + (PA.ecorce ? img(PA.ecorce, '', '30vw') : '') + '</div>' + NIV.map(function (o, i) {
    return '<article class="niv' + (i % 2 ? ' inv' : '') + '"><p class="niv-m" aria-hidden="true">' + o.m + '</p>' + photo(PA[o.k], 'niv-ph', o.t, '(max-width: 900px) 100vw, 48vw', i === 0) +
      '<div class="niv-t monte"><p class="sur">' + o.q + ', ' + (o.m === '0 m' ? 'au ras du sol' : o.m.replace(' m', ' mètres')) + '</p><h3 class="titre">' + o.t + '</h3><p>' + o.x + '</p></div></article>';
  }).join('') + '</section>';
  var regles = '<section class="bloc regles vigie"><div class="large re-g"><div><p class="sur monte">Le bon moment, les bonnes règles</p>' + titre(2, 'Quand tailler, et ce que dit la loi.') + '</div>' +
    '<div class="re-l"><div class="re monte"><h3 class="titre">Hors sève</h3><p>Les grosses tailles se font de la chute des feuilles à la fin de l’hiver, hors période de gel. L’arbre cicatrise mieux et se fatigue moins.</p></div>' +
    '<div class="re monte" style="--r:1"><h3 class="titre">Pas pendant les nids</h3><p>De la mi-mars à la fin juillet, les oiseaux nichent dans les haies et les arbres : on évite les tailles, sauf urgence.</p></div>' +
    '<div class="re monte" style="--r:2"><h3 class="titre">Les distances</h3><p>En règle générale, un arbre de plus de 2 mètres se plante à 2 mètres au moins de la limite du terrain, et à 50 centimètres en dessous. Les branches qui dépassent chez le voisin peuvent lui être coupées sur sa demande.</p></div></div></div></section>';
  var pageArbres = tete('arbres', elagueur ? e(metier) : 'Élagage, abattage', 'Un arbre se lit de la cime au pied. Voici ce qu’on y fait, à chaque hauteur.') + arbre + regles + suite('arbres');

  /* ================= L'ANNÉE ================= */
  var SAI = ['printemps', 'ete', 'automne', 'hiver'];
  var annee = '<section class="bloc annee vigie"><div class="large">' +
    '<div class="an-mois" role="tablist" aria-label="Les douze mois">' + NOMS.map(function (n, i) {
      return '<button type="button" role="tab" class="an-b' + (i === mois ? ' auj' : '') + '" data-m="' + i + '" aria-selected="' + (i === mois) + '"><span>' + maj(n) + '</span>' + (i === mois ? '<i>aujourd’hui</i>' : '') + '</button>';
    }).join('') + '</div>' +
    '<div class="an-scene"><div class="an-ph">' + SAI.map(function (s) {
      return '<figure class="ph an-s s-' + s + (s === SAISON ? ' on' : '') + '" data-s="' + s + '">' + img(PS[s], NOM_S[s], '(max-width: 900px) 100vw, 55vw') + '<span class="lumiere"></span></figure>';
    }).join('') + '<p class="an-saison"></p></div>' +
    '<div class="an-t" aria-live="polite"></div></div></div></section>';
  /* la tête de l'année : les quatre saisons côte à côte, celle du jour plus large */
  var bandeS = '<div class="p-ph an-bande">' + SAI.map(function (sa) {
    return '<figure class="ph an-b4' + (sa === SAISON ? ' on' : '') + '">' + img(PS[sa], NOM_S[sa], '(max-width: 900px) 50vw, 30vw') + '<figcaption>' + maj(NOM_S[sa].replace(/^l’|^le /, '')) + (sa === SAISON ? '<i>maintenant</i>' : '') + '</figcaption></figure>';
  }).join('') + '</div>';
  var pageAnnee = tete('annee', 'Nous sommes le ' + dateTxt, 'Le jardin change chaque mois, et le travail avec lui. Choisissez un mois : voici ce qui s’y fait.', bandeS) + annee + suite('annee');

  /* ================= VOTRE DEMANDE ================= */
  var COMP = [
    { n: 'Une cour, un patio', m: 60 }, { n: 'Un jardin de ville', m: 200 }, { n: 'Un jardin de maison', m: 600 }, { n: 'Un grand jardin', m: 1500 }, { n: 'Un parc, un terrain', m: 1e9 }
  ];
  var demande = '<section class="bloc demande vigie"><div class="large de-g">' +
    '<form class="de-f" id="de-f" novalidate>' +
    '<fieldset class="de-q monte"><legend>Quels travaux ?</legend><div class="puces" id="q-t">' + spec.map(function (k) {
      return '<button type="button" class="puce" aria-pressed="false" data-v="' + PR[k].c + '" data-k="' + k + '">' + PR[k].c + '</button>';
    }).join('') + '<button type="button" class="puce" aria-pressed="false" data-v="Autre chose">Autre chose</button></div></fieldset>' +
    '<fieldset class="de-q monte de-arbres" hidden><legend>Les arbres</legend><div class="puces" id="q-h">' + ['Moins de 8 m', '8 à 15 m', 'Plus de 15 m'].map(function (v) {
      return '<button type="button" class="puce" aria-pressed="false" data-v="' + v + '">' + v + '</button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="de-q monte"><legend>Quelle surface ?</legend><div class="surf"><input type="range" id="q-s" min="0" max="100" value="44" aria-label="Surface du jardin en mètres carrés">' +
    '<p class="surf-v"><b id="q-sv">300 m²</b> <span id="q-sc"></span></p><label class="coche"><input type="checkbox" id="q-sx"> Je ne sais pas</label></div></fieldset>' +
    '<fieldset class="de-q monte"><legend>Où ?</legend><label class="champ"><span>Commune</span><input id="q-o" list="q-ol" autocomplete="address-level2" placeholder="' + e(ville) + '"></label>' +
    '<datalist id="q-ol">' + [ville].concat(F.communes || []).map(function (c) { return '<option value="' + e(c) + '">'; }).join('') + '</datalist>' +
    '<label class="champ"><span>Adresse (facultatif)</span><input id="q-a" autocomplete="street-address"></label></fieldset>' +
    '<fieldset class="de-q monte"><legend>Quand ?</legend><div class="puces" id="q-q">' + ['Dès que possible', 'En ' + NOMS[mois], 'Au printemps', 'En été', 'À l’automne', 'En hiver', 'Toute l’année'].map(function (v) {
      return '<button type="button" class="puce" aria-pressed="false" data-v="' + v + '">' + v + '</button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="de-q monte"><legend>Vous</legend><label class="champ"><span>Votre prénom</span><input id="q-p" autocomplete="given-name"></label>' +
    '<label class="champ"><span>Un détail ? (accès, pente, photos à envoyer)</span><textarea id="q-m" rows="3"></textarea></label></fieldset></form>' +
    '<aside class="de-note"><div class="de-colle"><p class="sur">Votre message</p><div class="de-msg" id="de-msg"></div><div class="de-env">' +
    (F.mobile ? '<a class="bt plein" id="de-sms" href="#">Envoyer par SMS</a>' : '') +
    (F.mail ? '<a class="bt' + (F.mobile ? '' : ' plein') + '" id="de-mail" href="#">Envoyer par mail</a>' : '') +
    (!F.mobile && !F.mail ? (tel ? '<a class="bt plein" ' + telLien + '>Appeler le ' + e(telTxt) + '</a>' : ici('Ici, votre numéro')) : '') +
    '</div><p class="de-x">Le message part depuis votre téléphone, vers ' + e(nom) + '. Rien n’est envoyé sans vous.</p></div></aside></div></section>';
  var pageDemande = tete('demande', 'Asseyons-nous un instant', 'Parlez-moi de votre jardin : choisissez, complétez, et le message s’écrit tout seul.' + (tel ? ' Ou appelez le <a ' + telLien + '>' + e(telTxt) + '</a>.' : '')) + demande;

  /* ================= la page entière ================= */
  var CONTENU = { jardin: pageJardin, entretien: pageEntretien, creation: pageCreation, arbres: pageArbres, annee: pageAnnee, demande: pageDemande };
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '">' + p.menu + '</a>'; }).join('');
  var AUTRES = elagueur ? ['Mes chantiers en photos', 'Arbres remarquables', 'Bois de chauffage', 'Conseils de plantation'] :
    ['Mes réalisations', 'Les plantes que j’aime', 'Le compost et le paillage', 'Un potager en carrés', 'Conseils de saison'];
  var credits = (F.credits || []).join(', ');
  var pied = '<footer class="pied"><div class="pi-herbe" aria-hidden="true">' + (P.pied ? img(P.pied, '', '100vw') : '') + '</div><div class="large pi-g">' +
    '<div class="pi-a"><p class="pi-nom">' + e(nom) + '</p><p>' + e(metier) + ' ' + e(aVille) + (F.cp ? ' (' + e(F.cp) + ')' : '') + '</p>' +
    (tel ? '<p><a class="pi-tel" ' + telLien + '>' + e(telTxt) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
    (F.instagram ? '<p>Instagram : ' + e(F.instagram) + '</p>' : '') + (F.facebook ? '<p>Facebook : ' + e(F.facebook) + '</p>' : '') +
    (F.siret ? '<p class="pi-petit">SIRET ' + e(F.siret) + '</p>' : '') + '</div>' +
    '<nav class="pi-n" aria-label="Pages">' + nav + '</nav>' +
    '<div class="pi-c"><p class="pi-t">Autant de pages que vous voulez</p><p>Ce site peut en avoir d’autres, par exemple :</p><ul>' + AUTRES.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="large pi-bas"><p class="pi-petit">' + (PROS.length ? 'Photos de l’accueil et de « Mes jardins » : ' + e(nom) + (F.photos_credit ? ' (' + e(F.photos_credit) + ')' : '') + '. Autres photos' : 'Photos') + ' d’illustration, à remplacer par les vôtres' + (credits ? ' : ' + e(credits) + ' (Pexels)' : '') + '.</p>' +
    '<p class="pi-petit">Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<div class="pi-kz">' + KZ('kz', 'Site imaginé par Kazura') + '<p class="pi-rep">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';

  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  document.body.insertAdjacentHTML('afterbegin',
    (H.classList.contains('ouverture') ? '<div class="ouv" id="ouv" aria-hidden="true"><span class="ouv-fond"></span><span class="ouv-ombre"><span class="ouv-feuil"></span></span></div>' : '') +
    '<p class="apercu"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span>' + KZ('kz') + '</p>' +
    '<header class="tete" id="tete"><div class="tete-l"><a class="marque" href="#jardin"><b>' + e(nom) + '</b><span>' + e(metier) + ' ' + e(aVille) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d">' + (tel ? '<a class="bt-tel" ' + telLien + '>' + e(telTxt) + '</a>' : '') + '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="me-ph">' + img((P.heros || [])[1] || heroPh, '', '100vw') + '</div><nav class="me-n" aria-label="Menu">' + PAGES.map(function (p, i) {
      return '<a href="#' + p.id + '" data-p="' + p.id + '" style="--i:' + i + '"><span>' + p.nom + '</span><small>' + e(p.dit) + '</small></a>';
    }).join('') + '</nav><div class="me-bas">' + (tel ? '<a class="bt plein" ' + telLien + '>Appeler le ' + e(telTxt) + '</a>' : '') + '<button class="bt" id="me-f" type="button">Fermer</button></div></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" id="p-' + p.id + '">' + CONTENU[p.id] + '</div>'; }).join('') + '</main>' + pied +
    '<div class="passage" id="passage" aria-hidden="true"><div class="pa-bande"><span class="pa-bord g"></span><span class="pa-plein"></span><span class="pa-bord d"></span></div><p class="pa-nom"></p></div>');

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  var vh = innerHeight, vw = innerWidth;
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* arrivées au défilement : une seule vigie */
  var vuIO = new IntersectionObserver(function (l) {
    l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vuIO.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  /* les sections éloignées mettent leurs animations sans fin en pause */
  var horsIO = new IntersectionObserver(function (l) {
    l.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '25% 0px 25% 0px' });
  function observer(racine) {
    $$('.monte, .mots, .ph, .cit, .cit-gen', racine).forEach(function (el) { if (!el.classList.contains('vu')) vuIO.observe(el); });
    $$('.vigie', racine).forEach(function (el) { horsIO.observe(el); });
  }

  /* ---------- la journée : bande horizontale tenue pendant le défilement (ordinateur) ---------- */
  var jo = null;
  function mesurerJournee() {
    var s = $('.page.active .journee');
    jo = null;
    if (!s) return;
    var piste = $('.jo-piste', s);
    s.style.height = '';
    piste.style.transform = '';
    if (innerWidth < 900) return;
    var large = piste.scrollWidth, ecran = innerWidth;
    var haut = innerHeight;
    s.style.height = (large - ecran + haut) + 'px';
    var r = s.getBoundingClientRect();
    jo = { s: s, piste: piste, soleil: $('.jo-soleil', s), top: r.top + scrollY - tH(), course: large - ecran + 40, long: large - ecran, n: $$('.jo-h', s), d: -1 };
  }
  function tH() { var t = $('#tete'); return t ? t.offsetHeight : 0; }
  function journeeAuDefilement(y) {
    if (!jo) return;
    var p = borne((y - jo.top) / jo.long, 0, 1);
    if (Math.abs(p - jo.d) < 0.0005) return;
    jo.d = p;
    jo.piste.style.transform = 'translate3d(' + (-p * jo.course).toFixed(1) + 'px,0,0)';
    jo.soleil.style.transform = 'translate3d(' + (p * 100).toFixed(2) + '%,0,0)';
  }
  function auDefilement(y) { journeeAuDefilement(y); }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); });
  else addEventListener('scroll', function () { auDefilement(scrollY); }, { passive: true });
  function boucle(t) { if (lenis) lenis.raf(t); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  var tMes;
  addEventListener('resize', function () {
    clearTimeout(tMes);
    tMes = setTimeout(function () { vh = innerHeight; vw = innerWidth; mesurerJournee(); if (lenis) lenis.resize(); auDefilement(scrollY); }, 150);
  });

  /* ---------- la branche : elle se balance quand on la frôle, puis s'immobilise ---------- */
  function Branche(el, raideur, amorti, poids) { this.el = el; this.k = raideur; this.c = amorti; this.w = poids; this.a = 0; this.v = 0; }
  var branches = [], brEnCours = false, brT = 0;
  function brPas(t) {
    var dt = Math.min(0.033, brT ? (t - brT) / 1000 : 0.016); brT = t;
    var vivant = false;
    branches.forEach(function (b) {
      b.v += (-b.k * b.a - b.c * b.v) * dt; b.a += b.v * dt;
      if (Math.abs(b.a) > 0.01 || Math.abs(b.v) > 0.01) vivant = true; else { b.a = 0; b.v = 0; }
      b.el.style.transform = 'rotate(' + b.a.toFixed(3) + 'deg) skewX(' + (b.a * 0.35).toFixed(3) + 'deg)';
    });
    if (vivant) requestAnimationFrame(brPas); else { brEnCours = false; brT = 0; }
  }
  function souffle(force) {
    branches.forEach(function (b) { b.v += force * b.w; b.v = borne(b.v, -60, 60); });
    if (!brEnCours) { brEnCours = true; requestAnimationFrame(brPas); }
  }
  function brancher() {
    var hero = $('.heros'), br = $('.branche');
    if (!hero || !br) return;
    branches = [new Branche($('.br1', br), 26, 2.2, 1), new Branche($('.br2', br), 38, 2.8, 0.75)];
    if (calme) return;
    var zone = null, dernier = null;
    hero.addEventListener('pointerenter', function () { zone = br.getBoundingClientRect(); });
    hero.addEventListener('pointermove', function (ev) {
      if (!zone) zone = br.getBoundingClientRect();
      var dedans = ev.clientX > zone.left - 30 && ev.clientX < zone.right + 30 && ev.clientY > zone.top - 30 && ev.clientY < zone.bottom + 30;
      if (dedans && dernier) {
        var dx = ev.clientX - dernier.x, dy = ev.clientY - dernier.y;
        var f = borne(dx * 0.55 + dy * 0.18, -18, 18);
        if (Math.abs(f) > 0.4) souffle(f);
      }
      dernier = { x: ev.clientX, y: ev.clientY };
    });
    hero.addEventListener('pointerleave', function () { dernier = null; zone = null; });
    br.addEventListener('pointerdown', function () { souffle(28); });
    addEventListener('scroll', function () { zone = null; }, { passive: true });
  }

  /* ---------- l'index des savoir-faire : la photo suit la ligne lue ---------- */
  function index() {
    var s = $('.index');
    if (!s) return;
    var lignes = $$('.ix-r', s), phs = $$('.ix-ph', s), leg = $('.ix-leg span', s), cur = 0;
    function montre(i) {
      if (i === cur) return;
      cur = i;
      lignes.forEach(function (l, j) { l.classList.toggle('on', j === i); });
      phs.forEach(function (p, j) { p.classList.toggle('on', j === i); });
      leg.textContent = PR[spec[i]].n;
    }
    lignes[0].classList.add('on');
    lignes.forEach(function (l, i) {
      l.addEventListener('pointerenter', function () { montre(i); });
      l.addEventListener('focusin', function () { montre(i); });
    });
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (x) { if (x.isIntersecting) montre(+x.target.getAttribute('data-i')); });
    }, { rootMargin: '-46% 0px -46% 0px' });
    lignes.forEach(function (l) { io.observe(l); });
  }

  /* ---------- l'année : un mois, sa saison, ses travaux ---------- */
  function lAnnee() {
    var s = $('.annee');
    if (!s) return;
    var bs = $$('.an-b', s), sc = $$('.an-s', s), t = $('.an-t', s), lib = $('.an-saison', s);
    function choisir(m, doux) {
      var o = MOIS[m], sa = saisonDe(m);
      bs.forEach(function (b, i) { b.setAttribute('aria-selected', i === m ? 'true' : 'false'); });
      sc.forEach(function (f) { f.classList.toggle('on', f.getAttribute('data-s') === sa); });
      lib.textContent = maj(NOM_S[sa].replace(/^l’|^le /, ''));
      var miens = o.k.filter(a).map(function (k) { return PR[k].n; });
      var html = '<p class="an-n">' + maj(NOMS[m]) + (m === mois ? ' <i>ce mois-ci</i>' : '') + '</p><h3 class="titre">' + o.t + '</h3><p class="an-j">' + o.j + '</p>' +
        '<p class="sur">Les travaux du mois</p><ul class="an-l">' + o.g.map(function (g) { return '<li>' + g + '</li>'; }).join('') + '</ul>' +
        '<p class="an-v"><b>Le geste du mois.</b> ' + o.v + '</p>' +
        (miens.length ? '<a class="bt plein" href="#demande" data-mois="' + m + '">En parler : ' + miens[0].charAt(0).toLowerCase() + miens[0].slice(1) + '</a>' : '<a class="bt plein" href="#demande" data-mois="' + m + '">En parler</a>');
      if (!doux || calme) { t.innerHTML = html; return; }
      t.classList.add('sort');
      setTimeout(function () { t.innerHTML = html; t.classList.remove('sort'); }, 260);
    }
    bs.forEach(function (b, i) {
      b.addEventListener('click', function () { choisir(i, true); });
      b.addEventListener('keydown', function (ev) {
        var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
        if (d) { ev.preventDefault(); var n = (i + d + 12) % 12; bs[n].focus(); choisir(n, true); }
      });
    });
    choisir(mois, false);
    var bar = $('.an-mois', s), auj = bs[mois];
    setTimeout(function () { if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = auj.offsetLeft - bar.clientWidth / 2 + auj.offsetWidth / 2; }, 50);
  }

  /* ---------- la demande ---------- */
  var choixMois = -1;
  function laDemande() {
    var f = $('#de-f');
    if (!f) return;
    var msg = $('#de-msg'), sms = $('#de-sms'), mail = $('#de-mail');
    var rg = $('#q-s'), sv = $('#q-sv'), scp = $('#q-sc'), sx = $('#q-sx'), arb = $('.de-arbres');
    function m2(v) { var m = 20 * Math.pow(500, v / 100); var p = m < 100 ? 10 : m < 1000 ? 50 : m < 5000 ? 250 : 1000; return Math.round(m / p) * p; }
    function nombre(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); }
    function compare(m) {
      var c = COMP.filter(function (o) { return m <= o.m; })[0].n;
      if (m >= 180 && m < 2600) { var t = m / 260; c += ', ' + (t < 1.25 ? 'environ un court de tennis' : 'environ ' + (Math.round(t * 2) / 2).toString().replace('.', ',') + ' courts de tennis'); }
      else if (m >= 2600) { var fo = m / 7140; c += ', ' + (fo < 0.75 ? 'environ ' + Math.max(1, Math.round(fo * 4)) + ' quart' + (Math.round(fo * 4) > 1 ? 's' : '') + ' de terrain de foot' : 'environ ' + (Math.round(fo * 2) / 2).toString().replace('.', ',') + ' terrain' + (fo >= 1.5 ? 's' : '') + ' de foot'); }
      return c;
    }
    function pris(id) { return $$('#' + id + ' .puce[aria-pressed="true"]').map(function (b) { return b.getAttribute('data-v'); }); }
    function ecrire() {
      var tr = pris('q-t'), ha = pris('q-h'), qd = pris('q-q');
      var arbres = $$('#q-t .puce[aria-pressed="true"]').some(function (b) { return /elagage|abattage|dessouchage/.test(b.getAttribute('data-k') || ''); });
      arb.hidden = !arbres;
      var m = m2(+rg.value);
      sv.textContent = nombre(m) + ' m²';
      scp.textContent = compare(m);
      rg.closest('.surf').classList.toggle('flou', sx.checked);
      var ou = $('#q-o').value.trim(), ad = $('#q-a').value.trim(), pr = $('#q-p').value.trim(), mo = $('#q-m').value.trim();
      var l = ['Bonjour ' + (F.prenom || nom) + ','];
      l.push(tr.length ? 'je souhaite un devis pour : ' + tr.join(', ').toLowerCase() + '.' : 'je souhaite un devis pour mon jardin.');
      if (arbres && ha.length) l.push('Arbres : ' + ha.join(', ').toLowerCase() + '.');
      l.push(sx.checked ? 'Surface : je ne sais pas exactement.' : 'Surface : environ ' + nombre(m) + ' m².');
      if (ou || ad) l.push('À ' + [ad, ou].filter(Boolean).join(', ') + '.');
      if (qd.length) l.push('Période : ' + qd.join(', ').toLowerCase() + '.');
      if (mo) l.push(mo);
      l.push(pr ? 'Merci, ' + pr + '.' : 'Merci.');
      var t = l.join('\n');
      msg.innerHTML = l.map(function (x) { return '<p>' + e(x) + '</p>'; }).join('');
      if (sms) sms.href = 'sms:' + intl(F.mobile) + '?&body=' + encodeURIComponent(t);
      if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de devis pour mon jardin') + '&body=' + encodeURIComponent(t);
    }
    f.addEventListener('click', function (ev) {
      var b = ev.target.closest('.puce');
      if (!b) return;
      var seul = b.parentNode.id === 'q-h';
      if (seul) $$('.puce', b.parentNode).forEach(function (x) { if (x !== b) x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      ecrire();
    });
    f.addEventListener('input', ecrire);
    f.addEventListener('submit', function (ev) { ev.preventDefault(); });
    ecrire();
    preRemplir = function (k, m) {
      if (k) $$('#q-t .puce').forEach(function (b) { if (b.getAttribute('data-k') === k) b.setAttribute('aria-pressed', 'true'); });
      if (m >= 0) $$('#q-q .puce').forEach(function (b, i) { b.setAttribute('aria-pressed', i === 1 && m === mois ? 'true' : b.getAttribute('aria-pressed')); });
      ecrire();
    };
  }
  var preRemplir = function () {};

  /* ---------- les pages et le passage de l'ombre ---------- */
  var active = '', enPassage = false;
  var passage = $('#passage'), paNom = $('.pa-nom', passage);
  function afficher(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('.nav a, .pi-n a, .me-n a').forEach(function (l) { if (l.getAttribute('data-p') === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    active = id;
    H.setAttribute('data-page', id);
    enHaut();
    observer($('#p-' + id));
    mesurerJournee();
    if (lenis) lenis.resize();
    auDefilement(0);
  }
  function aller(id, sansAnim) {
    if (ids.indexOf(id) < 0) id = 'jardin';
    fermerMenu();
    if (id === active) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (sansAnim || calme || !active) { afficher(id); return; }
    if (enPassage) return;
    enPassage = true;
    if (lenis) lenis.stop();
    paNom.textContent = pg(id).nom;
    passage.classList.remove('va'); void passage.offsetWidth; passage.classList.add('va');
    H.classList.add('ombre-va');
    // la photo d'en-tête de la page suivante se charge pendant que l'ombre passe
    [].slice.call(document.querySelectorAll('#p-' + id + ' img'), 0, 3).forEach(function (im) { try { im.loading = 'eager'; } catch (x) {} });
    setTimeout(function () {
      H.classList.remove('ombre-va'); afficher(id);
      var np = $('#p-' + id); if (np) { np.classList.remove('arrive'); void np.offsetWidth; np.classList.add('arrive'); setTimeout(function () { np.classList.remove('arrive'); }, 1400); }
    }, 820);
    setTimeout(function () { passage.classList.remove('va'); enPassage = false; if (lenis) lenis.start(); }, 1750);
  }
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href').slice(1);
    if (ids.indexOf(h) < 0) return;
    ev.preventDefault();
    if (h === 'demande') {
      var k = (l.closest('.ix-r') && spec[+l.closest('.ix-r').getAttribute('data-i')]) || null;
      var m = l.hasAttribute('data-mois') ? +l.getAttribute('data-mois') : -1;
      if (k || m >= 0) setTimeout(function () { preRemplir(k, m); }, 900);
    }
    if (location.hash !== '#' + h) history.pushState(null, '', '#' + h);
    aller(h);
  });
  addEventListener('popstate', function () { aller(location.hash.slice(1) || 'jardin'); });

  /* le menu du téléphone */
  var menu = $('#menu'), bMenu = $('#bt-menu');
  function fermerMenu() {
    if (!menu.classList.contains('ouvert')) return;
    menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false');
    if (lenis && !enPassage) lenis.start();
  }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#me-f').addEventListener('click', fermerMenu);
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* 10/12 : FAQ qui glisse à l'ouverture comme à la fermeture (avant : d'un coup) */
  $$('.faq details').forEach(function (d) {
    var s = d.querySelector('summary'), p = d.querySelector('p');
    s.addEventListener('click', function (ev) {
      if (calme || !p.animate) return;
      ev.preventDefault();
      if (d.getAttribute('data-anim')) return;
      var ouvre = !d.open;
      d.setAttribute('data-anim', '1');
      if (ouvre) d.open = true;
      var h = p.scrollHeight;
      p.style.overflow = 'hidden';
      var pb = getComputedStyle(p).paddingBottom, f = { height: '0px', paddingBottom: '0px', opacity: 0 }, o = { height: h + 'px', paddingBottom: pb, opacity: 1 };
      var a = p.animate(ouvre ? [f, o] : [o, f], { duration: ouvre ? 560 : 440, easing: 'cubic-bezier(.22,.8,.25,1)' });
      a.onfinish = function () { if (!ouvre) d.open = false; p.style.overflow = ''; d.removeAttribute('data-anim'); };
    });
  });
  /* 10/12 : pas de « ? » ni de « : » seul en début de ligne */
  (function insecables(r) {
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (/ [?:!;\u00BB]|\u00AB /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ ([?:!;\u00BB])/g, '\u202F$1').replace(/\u00AB /g, '\u00AB\u202F');
  })(document.body);

  /* ---------- démarrage ---------- */
  brancher(); index(); lAnnee(); laDemande();
  aller(location.hash.slice(1) || 'jardin', true);
  function brise() { if (!calme) setTimeout(function () { souffle(14); }, 300); }
  /* ---------- l'ouverture (07/12/2026 : remplace le volet Bonjour ; revue le 07/12 : plus d'aplat) ----------
     Le chargement est une lumière tachetée : sur le papier du site, l'ombre d'un vrai feuillage (seulement sa partie
     ajourée, jamais le plein) glisse et respire pendant que la photo d'accueil et les polices se chargent (0,95 s au
     moins, 2,5 s au plus) ; le nom du jardinier se pose à l'encre dans une trouée de soleil, au milieu des taches. Puis l'ombre se
     retire vers la droite, le papier s'efface sur l'accueil et le nom glisse jusqu'à sa place (c'est le même bloc,
     mêmes lignes) ; la branche est secouée par le passage. Aucun écran intermédiaire. ?ouverture=0.4 fige le
     chargement à 40 %, ?ouverture=1.5 la transition à moitié (captures). */
  var ouvEl = $('#ouv'), hNom = $('.heros .h-nom');
  if (ouvEl && hNom && !calme && hNom.offsetParent) ouvrir();
  else { if (ouvEl) ouvEl.remove(); H.classList.remove('ouverture'); H.classList.add('entre'); brise(); }
  function ouvrir() {
    var T_MIN = 950, T_MAX = 2500, T_TR = 1150;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    var feuil = $('.ouv-feuil', ouvEl), fond = $('.ouv-fond', ouvEl);
    // le nom : une copie exacte du titre de l'accueil (même largeur, même corps), posée au milieu de la lumière
    var clone = hNom.cloneNode(true); clone.className = 'h-nom ouv-nom'; clone.removeAttribute('id');
    ouvEl.appendChild(clone);
    H.classList.add('ouv-cache');
    var G = {};
    function mesurer() {
      var r = hNom.getBoundingClientRect(), cs = getComputedStyle(hNom);
      clone.style.cssText = 'width:' + r.width + 'px;font-size:' + cs.fontSize + ';line-height:' + cs.lineHeight + ';letter-spacing:' + cs.letterSpacing + ';text-align:' + cs.textAlign;
      var cw = clone.offsetWidth, ch = clone.offsetHeight;
      G.cx = (innerWidth - cw) / 2; G.cy = (innerHeight - ch) / 2; G.fx = r.left; G.fy = r.top;
      G.W = innerWidth; G.H = innerHeight;
      // l'image de l'ombre garde ses proportions (4/3) et couvre toujours la hauteur : pas de taches étirées
      G.L = Math.max(G.W * 1.3, G.H * 4 / 3, 900);
      feuil.style.width = G.L + 'px'; feuil.style.height = (G.L * 0.75) + 'px'; feuil.style.top = ((G.H - G.L * 0.75) / 2) + 'px';
      // fenêtre visible de l'image : son bord droit s'arrête avant le plein (au-delà de 74 % de la largeur)
      G.u1 = G.L * 0.72 - G.W; G.u0 = G.u1 - G.L * 0.26;
      G.encre = cs.color;
    }
    function sortie(x) { x = borne(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = borne(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    // t : ms depuis le début ; k : avancée de la transition (null pendant le chargement)
    function dessiner(t, k) {
      var p = sortie(t / T_MIN), u = G.u0 + (G.u1 - G.u0) * p;
      // le feuillage respire : un balancement lent, comme une brise dans l'arbre
      var b = Math.sin(t / 520) * 10 + Math.sin(t / 233) * 4;
      if (k != null) u -= (G.W + G.L * 0.3) * eio((k - 0.05) / 0.9);
      feuil.style.transform = 'translate3d(' + (-u + b).toFixed(1) + 'px,' + (b * 0.4).toFixed(1) + 'px,0)';
      feuil.style.opacity = k == null ? (0.18 + 0.4 * sortie(t / 500)).toFixed(3) : (0.58 * (1 - eio((k - 0.35) / 0.6))).toFixed(3);
      fond.style.opacity = k == null ? 1 : (1 - eio((k - 0.05) / 0.6)).toFixed(3);
      // le nom monte dans la lumière, puis glisse à sa place en prenant la couleur du titre de l'accueil
      var a = k == null ? eio((t / T_MIN - 0.3) / 0.55) : 1, v = k == null ? 0 : eio((k - 0.08) / 0.8);
      var px = G.cx + (G.fx - G.cx) * v, py = G.cy + (G.fy - G.cy) * v + (1 - a) * 22;
      clone.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      clone.style.opacity = a.toFixed(3);
      clone.style.color = v > 0.5 ? G.encre : '';
      clone.classList.toggle('encre', v > 0.5);
    }
    var lache = false;
    function lacher() { if (lache) return; lache = true; H.classList.add('entre'); brise(); }
    function finir() { lacher(); H.classList.remove('ouv-cache', 'ouverture'); ouvEl.remove(); if (lenis) lenis.start(); }
    mesurer(); dessiner(0, null);
    var im = $('.heros .h-img');
    var att = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    if (im) { try { im.loading = 'eager'; } catch (x) {} att.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
    var pret = false, tout = Promise.race([Promise.all(att), new Promise(function (ok) { setTimeout(ok, T_MAX); })]);
    tout.then(function () { pret = true; mesurer(); });
    if (fige != null) {
      tout.then(function () { mesurer(); if (fige <= 1) dessiner(fige * T_MIN, null); else { var k = Math.min(1, fige - 1); if (k > 0.3) lacher(); dessiner(T_MIN, k); } });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; mesurer(); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR, 0, 1);
      if (k != null && k > 0.3) lacher();
      dessiner(t, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }
  /* les polices chargées changent la largeur de la journée */
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { mesurerJournee(); if (lenis) lenis.resize(); });
  addEventListener('load', function () { mesurerJournee(); if (lenis) lenis.resize(); });
})();
