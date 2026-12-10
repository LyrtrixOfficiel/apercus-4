/* Famille « paysagistes, DA Le jardin vivant » (3D, 04/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py) autour de la scène 3D de _commun/jardin-scene.js.
   L'idée : un jardin français en 3D temps réel. L'herbe ondule au vent et se couche sous la main (souris ou doigt), les
   feuilles frémissent quand elle passe. Au défilement de l'accueil, la caméra traverse le jardin et le chantier avance,
   prestation par prestation (seulement celles du professionnel ; le reste du jardin est déjà en ordre). La saison réelle
   du visiteur colore le jardin, et le site dit ce que le jardinier fait ce mois-ci. « Votre jardin » : on décrit le sien,
   la scène se compose pareil, et la demande part par SMS ou par mail depuis le téléphone du visiteur.
   Les panneaux de texte sont pleins (jamais de texte sur la 3D) ; les vraies photos vivent dans les panneaux.
   Ne lit jamais prefers-reduced-motion : ?calme=1 adoucit (sans ouverture), ?sansbonjour saute l'ouverture (le chargement).
   Essais : ?palette=vert-anglais|bleu-charron|rouge-basque|gris-zinc|ocre  ?polices=serif|garamond|etroit  ?dispo=a|b|c
   ?date=2027-05-01  ?saison=0..3  ?sans3d  ?fixe=1 (captures) */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  var calme = H.classList.contains('calme');

  /* ---------------- les forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z-]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var PALETTE = H.getAttribute('data-palette') || 'vert-anglais';
  var COTE = DISPO === 'c' ? 'droite' : 'gauche';
  H.classList.add('cote-' + COTE);
  var PEINTURES = { 'vert-anglais': ['#2f6b4f', 'vert anglais'], 'bleu-charron': ['#3d6e9c', 'bleu charron'], 'rouge-basque': ['#a6372b', 'rouge basque'], 'gris-zinc': ['#66797e', 'gris zinc'], 'ocre': ['#c08f34', 'jaune ocre'] };
  var PEINT = PEINTURES[PALETTE] || PEINTURES['vert-anglais'];
  function lineaire(hex) { return [1, 3, 5].map(function (i) { var c = parseInt(hex.substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); }

  /* ---------------- les mots du professionnel ---------------- */
  var nom = F.nom || 'Votre entreprise', ville = F.ville || '', qui = F.prenom || '';
  var metier = F.metier || 'Paysagiste', metierMin = metier.charAt(0).toLowerCase() + metier.slice(1);
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var tel = F.tel || '', telLien = F.telLien ? 'href="tel:' + e(F.telLien) + '"' : '';
  var ELAGUEUR = /lagu|grimp|arbori/i.test(metier);
  var JARDINIER = /jardinier/i.test(metier) && !/paysag/i.test(metier);
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean);

  /* ---------------- la date et la saison (réelles, ou ?date= / ?saison= pour essayer) ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11, 0) : new Date(); })();
  var MOIS_NOMS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS = AUJ.getMonth();
  var S0 = (function () { var m = /[?&]saison=([\d.]+)/.exec(Q); if (m) return +m[1]; var s = ((MOIS + AUJ.getDate() / 31) - 3.5) / 3; return ((s % 4) + 4) % 4; })();
  var SAISON_NOMS = ['printemps', 'été', 'automne', 'hiver'];
  var SAISON_ICI = Math.round(S0) % 4;
  var TRAVAUX_MOIS = [
    ['Élaguer et tailler les arbres, hors gel', 'Planter les arbres et arbustes à racines nues', 'Ramasser les branches tombées', 'Préparer les projets du printemps'],
    ['Tailler les haies avant le retour des nids', 'Tailler les rosiers et les arbustes d’été', 'Planter les haies', 'Nettoyer les massifs'],
    ['La première tonte, haute', 'Diviser les vivaces', 'Semer ou regarnir le gazon', 'Pailler les massifs'],
    ['Tondre chaque semaine, ou presque', 'Planter les massifs', 'Remettre l’arrosage en route', 'Désherber les allées'],
    ['La tonte régulière', 'Les plantations d’été', 'Tailler les arbustes qui ont fleuri', 'Surveiller l’arrosage'],
    ['Tondre plus haut quand il fait chaud', 'Arroser tôt le matin', 'Désherber, biner, pailler', 'Entretenir les massifs'],
    ['Tonte haute, arrosage au plus juste', 'Tailler les lavandes après la fleur', 'Désherber', 'Profiter de la terrasse'],
    ['Arroser tôt, et juste ce qu’il faut', 'Tailler les haies en fin de mois', 'Préparer les plantations d’automne', 'Tondre haut'],
    ['Semer ou regarnir le gazon', 'Tailler les haies', 'Planter les vivaces', 'Scarifier la pelouse'],
    ['Planter les arbres et les arbustes', 'Ramasser les feuilles', 'Les dernières tontes', 'Planter les bulbes de printemps'],
    ['Ramasser les feuilles', 'Planter les arbres : à la Sainte-Catherine, tout bois prend racine', 'Vidanger l’arrosage avant le gel', 'Commencer l’élagage'],
    ['Élaguer et tailler les arbres', 'Abattre ce qui doit l’être', 'Ramasser les feuilles et les branches', 'Protéger les plantes fragiles du gel']
  ];

  /* ---------------- les photos ---------------- */
  var P = F.ph || {}, PERSO = (F.photos || []).slice(), pris = {};
  function src(k) { return typeof k === 'object' ? k : { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp' }; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    var s = src(k);
    return '<img src="' + e(s.s) + '" srcset="' + e(s.m) + ' 800w, ' + e(s.s) + ' 1600w" sizes="' + (tailles || '(max-width: 900px) 92vw, 30vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function tire(role) { var l = P[role] || []; for (var i = 0; i < l.length; i++) if (!pris[l[i]]) { pris[l[i]] = 1; return l[i]; } return l[0] || null; }
  var persoI = 0;
  function sienne() { return persoI < PERSO.length ? PERSO[persoI++] : null; }
  function photo(k, alt, cls, tailles) {
    if (!k) return '';
    var perso = typeof k === 'object';
    return '<figure class="ph rv ' + (cls || '') + (perso ? ' perso' : '') + '">' + img(k, alt, tailles) + (perso ? '' : '<figcaption>photo d’illustration</figcaption>') + '</figure>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ================= les prestations : les étapes du chantier ================= */
  var ETAPES = {
    debroussaillage: { nom: 'Le débroussaillage', titre: 'Le coin oublié, <em>dégagé</em>', quand: 'toute l’année, hors nichées',
      t: 'Ronces, orties, herbes hautes : on dégage à la débroussailleuse, on arrache les pieds de ronces, on emporte tout. Le coin redevient un morceau de jardin.',
      plus: ['Ronces et repousses arrachées', 'Déchets verts emportés ou broyés', 'Terrain prêt à semer'], ph: 'friche' },
    abattage: { nom: 'L’abattage', titre: 'L’arbre mort, <em>abattu sans casse</em>', quand: 'toute l’année, surtout l’hiver',
      t: 'Un arbre sec ou dangereux s’abat dans la direction choisie, ou se démonte morceau par morceau quand la place manque. Loin du toit, loin de la clôture.',
      plus: ['Direction de chute calculée', 'Bois débité, rangé ou emporté', 'Rien ne touche la maison'], ph: 'abattage' },
    dessouchage: { nom: 'Le dessouchage', titre: 'La souche, <em>rognée sous terre</em>', quand: 'toute l’année',
      t: 'La rogneuse broie la souche sous le niveau du sol. On rebouche, on ressème : l’herbe revient là où l’arbre était, sans bosse ni repousse.',
      plus: ['Rognage sous le niveau du sol', 'Trou rebouché, terre ressemée', 'Copeaux emportés ou laissés en paillage'], ph: 'souche' },
    elagage: { nom: 'L’élagage', titre: 'L’arbre, <em>élagué</em>', quand: 'de novembre à mars, hors gel',
      t: 'La branche basse qui pèse sur la pelouse, le bois mort, les gourmands du tronc, la couronne trop chargée : on coupe ce qu’il faut, au bon endroit, et l’arbre respire.',
      plus: ['Bois mort retiré', 'Couronne éclaircie, pas rasée', 'Coupes nettes, au ras de la ride'], ph: 'elagage' },
    haies: { nom: 'La taille des haies', titre: 'La haie, <em>taillée au cordeau</em>', quand: 'fin d’hiver et fin d’été',
      t: 'Côtés droits, dessus de niveau, pieds dégagés, et toutes les coupes ramassées. Une haie se taille une à deux fois par an, en dehors de la saison des nids.',
      plus: ['Côtés et dessus repris', 'Coupes ramassées', 'Hauteur gardée en accord avec les voisins'], ph: 'haie' },
    cloture: { nom: 'La clôture', titre: 'La clôture, <em>refaite</em>', quand: 'toute l’année, hors gel pour les scellements',
      t: 'Poteaux scellés, lisses droites, lames posées une à une, portillon ajusté. Ici en ' + PEINT[1] + ', comme les volets : la couleur se choisit ensemble.',
      plus: ['Vieille clôture démontée', 'Poteaux scellés, lames vissées', 'Portillon réglé'], ph: 'cloture' },
    terrasse: { nom: 'La terrasse', titre: 'La terrasse, <em>posée lame à lame</em>', quand: 'du printemps à l’automne',
      t: 'Un sol préparé, des lambourdes de niveau, des lames vissées une à une avec des joints réguliers : une terrasse de bois qui prolonge la maison.',
      plus: ['Sol décaissé et drainé', 'Lambourdes de niveau', 'Lames vissées, joints réguliers'], ph: 'terrasse' },
    massifs: { nom: 'Les massifs', titre: 'Le massif, <em>planté</em>', quand: 'à l’automne et au printemps',
      t: 'Graminées, lavandes, boules de buis ou de pittosporum : des plantes choisies pour votre sol et votre lumière, plantées serrées sur un paillage, qui demandent peu d’eau.',
      plus: ['Terre préparée, paillage posé', 'Plantes adaptées au sol', 'Bordure nette contre la pelouse'], ph: 'massif' },
    tonte: { nom: 'La tonte', titre: 'La pelouse, <em>tondue en bandes</em>', quand: 'de mars à novembre',
      t: 'Hauteur réglée selon la saison, bordures nettes, feuilles ramassées au passage : la tonte régulière, c’est ce qui donne au jardin son air tenu.',
      plus: ['Hauteur selon la saison', 'Bordures reprises', 'Herbe et feuilles ramassées'], ph: 'tonte' },
    arrosage: { nom: 'L’arrosage automatique', titre: 'L’arrosage, <em>enterré</em>', quand: 'posé au printemps, purgé avant le gel',
      t: 'Des tuyaux sous la pelouse, des arroseurs qui sortent à l’heure dite, un programmateur réglé au plus juste : on arrose tôt le matin, juste ce qu’il faut.',
      plus: ['Réseau enterré, invisible', 'Arroseurs escamotables', 'Programmé tôt le matin'], ph: 'arrosage' }
  };
  var ORDRE = ['debroussaillage', 'abattage', 'dessouchage', 'elagage', 'haies', 'cloture', 'terrasse', 'massifs', 'tonte', 'arrosage'];
  var DE_SPEC = { debroussaillage: 'debroussaillage', abattage: 'abattage', dessouchage: 'dessouchage', elagage: 'elagage', haies: 'haies', cloture: 'cloture',
    terrasse: 'terrasse', maconnerie: 'terrasse', massifs: 'massifs', creation: 'massifs', potager: 'massifs', tonte: 'tonte', gazon: 'tonte', entretien: 'tonte', arrosage: 'arrosage' };
  var OFFRES = (function () {
    var s = {};
    (F.specialites || []).forEach(function (k) { if (DE_SPEC[k]) s[DE_SPEC[k]] = 1; });
    var l = ORDRE.filter(function (k) { return s[k]; });
    if (!l.length) l = ELAGUEUR ? ['abattage', 'dessouchage', 'elagage', 'haies'] : JARDINIER ? ['debroussaillage', 'haies', 'massifs', 'tonte'] : ['debroussaillage', 'elagage', 'haies', 'cloture', 'terrasse', 'massifs', 'tonte', 'arrosage'];
    return l;
  })();
  var OFFRE = {}; OFFRES.forEach(function (k) { OFFRE[k] = 1; });
  // ce que fait le professionnel, en une phrase (pour l'accueil)
  var RESUME = (function () {
    if (F.libelles && F.libelles.length) { var l = F.libelles.map(function (x) { return x.charAt(0).toLowerCase() + x.slice(1); }); return cap(l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0]); }
    var mots = { debroussaillage: 'débroussaillage', abattage: 'abattage', dessouchage: 'dessouchage', elagage: 'élagage', haies: 'taille de haies', cloture: 'clôtures', terrasse: 'terrasses', massifs: 'massifs et plantations', tonte: 'tonte et entretien', arrosage: 'arrosage automatique' };
    var l2 = OFFRES.map(function (k) { return mots[k]; });
    return cap((ELAGUEUR ? '' : JARDINIER ? 'entretien de jardins, ' : 'création et entretien de jardins, ') + l2.slice(0, -1).join(', ') + ' et ' + l2[l2.length - 1]);
  })();

  /* ================= les pages ================= */
  var PAGES = [
    { id: 'accueil', nom: 'Le jardin', d: 'le chantier, du premier au dernier coup de sécateur' },
    { id: 'annee', nom: 'L’année', d: 'les quatre saisons au jardin, et l’entretien' },
    { id: 'jardins', nom: 'Réalisations', d: 'des jardins en photos' },
    { id: 'pratique', nom: 'Comment ça se passe', d: 'la visite, le devis, vos questions' },
    { id: 'demande', nom: 'Votre jardin', d: 'décrivez-le, il prend forme' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function pageDe(id) { return PAGES[IDS.indexOf(id)] || PAGES[0]; }
  function etiq(t) { return '<p class="etiq ap">' + t + '</p>'; }
  function titre(t, cls) { return '<h2 class="titre mots ' + (cls || '') + '">' + t + '</h2>'; }
  function panneau(contenu, cls) { return '<div class="panneau ' + (cls || '') + '">' + contenu + '</div>'; }
  var BTN_TEL = tel ? '<a class="btn creux" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '';
  var GESTE = ('ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0) ? 'Glissez le doigt dans l’herbe : elle se couche.' : 'Passez la souris dans l’herbe : elle se couche.';

  /* ---------- l'accueil : l'arrivée, puis le chantier ---------- */
  var nbEt = OFFRES.length;
  var heros =
    '<section class="heros" data-t="0"><div class="heros-in">' + panneau(
      '<p class="etiq ap">' + e(metier) + (aVille ? ' ' + e(aVille) : '') + (F.dans ? ', ' + e(F.dans) : '') + '</p>' +
      '<h1 class="nom" id="nom" aria-label="' + e(nom) + '">' + MOTS_NOM.map(function (m, i) { return '<span class="mot" style="--i:' + i + '"><span>' + e(m) + '</span></span>'; }).join(' ') + '</h1>' +
      '<p class="h-dit ap d2">' + e(RESUME) + (ville ? ', ' + e(aVille) + ' et autour.' : '.') + '</p>' +
      '<div class="cta ap d3"><a class="btn" href="#demande">Décrire mon jardin</a>' + BTN_TEL + '</div>' +
      '<p class="geste ap d3">' + GESTE + '</p>' +
      '<p class="defiler ap d3">Faites défiler : le jardin se remet en ordre, ' + (nbEt > 1 ? 'étape par étape' : 'sous vos yeux') + '.</p>', 'p-heros') + '</div></section>';
  var intro =
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq('Le chantier') + titre('Un jardin <em>comme on en voit souvent</em>') +
      '<p class="p ap">' + cap((OFFRE.debroussaillage ? 'un coin a filé en friche, ' : '') + (OFFRE.haies ? 'la haie a poussé dans tous les sens, ' : '') + (OFFRE.abattage ? 'un arbre mort penche, ' : OFFRE.dessouchage ? 'une vieille souche traîne, ' : '') +
        (OFFRE.tonte ? 'l’herbe a monté' : 'le jardin attend')) + '. Voici ce qui s’y fait, dans l’ordre d’un vrai chantier' + (nbEt > 1 ? ' : ' + nbEt + ' gestes' : '') + '.</p>' +
      '<ol class="sommaire ap">' + OFFRES.map(function (k) { return '<li>' + ETAPES[k].nom + '</li>'; }).join('') + '</ol>', 'p-intro') + '</div></section>';
  var etapes = OFFRES.map(function (k, j) {
    var E = ETAPES[k], ph = sienne() || tire(E.ph);
    return '<section class="etape" data-t="' + (j + 1) + '" data-etape="' + k + '"><div class="etape-av" aria-hidden="true"></div><div class="etape-in">' + panneau(
      '<div class="et-ph">' + photo(ph, E.nom, '', '(max-width: 900px) 92vw, 22vw') + '</div>' +
      '<div class="et-t"><p class="etiq ap"><span>' + E.nom + '</span><i>' + E.quand + '</i></p>' + titre(E.titre) +
      '<p class="p ap">' + E.t + '</p><ul class="plus ap">' + E.plus.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>', 'p-etape') + '</div><div class="etape-ap" aria-hidden="true"></div></section>';
  }).join('');
  var fin =
    '<section class="etape fin" data-t="' + (nbEt + 1) + '"><div class="etape-av" aria-hidden="true"></div><div class="etape-in">' + panneau(
      etiq('Et ensuite') + titre('Le jardin, <em>tenu toute l’année</em>') +
      '<p class="p ap">Un jardin ne se fait pas en un jour, il se garde. Des passages réguliers, calés sur les saisons : on tond, on taille, on ramasse, on surveille, et vous profitez.</p>' +
      '<div class="cta ap"><a class="btn" href="#annee">Voir l’année au jardin</a><a class="btn creux" href="#demande">Décrire mon jardin</a></div>', 'p-fin') + '</div><div class="etape-ap" aria-hidden="true"></div></section>';
  // ce mois-ci au jardin
  var phS = tire(['printemps', 'ete', 'automne', 'hiver'][SAISON_ICI]);
  var moisCi =
    '<section class="ouvert" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      '<div class="g2"><div>' + etiq('Ce mois-ci au jardin') + '<h2 class="titre mots grand">' + cap(MOIS_NOMS[MOIS]) + '</h2>' +
      '<p class="p ap">' + { 0: 'Le printemps arrive : le jardin se réveille, la pelouse repart.', 1: 'L’été : on tond haut, on arrose juste, on profite.', 2: 'L’automne : les feuilles tombent, c’est le moment de planter.', 3: 'L’hiver : le jardin dort, les arbres se lisent. C’est la saison des tailles et de l’élagage.' }[SAISON_ICI] + '</p>' +
      '<ul class="mois-l ap">' + TRAVAUX_MOIS[MOIS].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' +
      '<p class="doux ap">Le jardin ci-dessus est à l’heure de la saison : celle d’aujourd’hui, chez vous.</p></div>' +
      '<div>' + photo(phS, 'Le jardin en ' + SAISON_NOMS[SAISON_ICI], 'haute', '(max-width: 900px) 92vw, 20vw') + '</div></div>', 'large') + '</div></section>';
  // les jardins (photos du professionnel d'abord)
  var restePerso = PERSO.slice(persoI);
  var galerie = restePerso.length >= 2 ? restePerso.slice(0, 6) : [tire('jardin'), tire('jardin'), tire('jardin')];
  if (restePerso.length >= 2) persoI += galerie.length;
  var vitrine =
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq(restePerso.length >= 2 ? 'Mes jardins' : 'Des jardins') + titre(restePerso.length >= 2 ? 'Quelques <em>chantiers</em>' : 'Ici, <em>vos chantiers</em>') +
      '<div class="mosaique n' + galerie.length + '">' + galerie.map(function (k) { return photo(k, 'Un jardin de ' + nom, '', '(max-width: 900px) 46vw, 16vw'); }).join('') + '</div>' +
      (restePerso.length >= 2 ? '' : '<p class="doux ap">' + ici('Ici, vos photos de chantiers : on les place à la mise en ligne') + '</p>') +
      '<div class="cta ap"><a class="btn creux" href="#jardins">Toutes les réalisations</a></div>', 'large') + '</div></section>';
  // la zone
  var communes = (F.communes || []);
  var zone =
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq('Où ' + (F.sexe === 'F' ? 'elle' : F.sexe === 'M' ? 'il' : 'on') + ' intervient') + titre(ville ? e(ville) + ' <em>et autour</em>' : 'Votre <em>secteur</em>') +
      (communes.length ? '<ul class="communes ap">' + communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>'
        : '<p class="p ap">' + ici('Ici, les communes où vous intervenez') + '</p>') +
      '<div class="cta ap">' + (tel ? '<a class="btn" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + '<a class="btn creux" href="#demande">Décrire mon jardin</a></div>', 'p-zone') + '</div></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq('Ce qu’en disent vos clients') + '<p class="titre petit ap">Les mots de vos clients <em>viendront ici</em>.</p><p class="p ap">' + ici('Ici, les avis laissés sur Google, recopiés tels quels') + '</p>', 'p-avis') + '</div></section>';
  var accueil = heros + intro + etapes + fin + moisCi + vitrine + zone + '<section class="ouvert court" aria-hidden="true"></section>';

  /* ---------- l'année ---------- */
  var SAISONS = [
    { s: 0, nom: 'Le printemps', mois: 'mars, avril, mai', t: 'Le jardin se réveille. La première tonte, haute ; les massifs qui se plantent ; l’arrosage remis en route ; le gazon qu’on regarnit là où l’hiver l’a fatigué.', l: [2, 3, 4], ph: 'printemps' },
    { s: 1, nom: 'L’été', mois: 'juin, juillet, août', t: 'On tond plus haut pour que l’herbe tienne la chaleur, on arrose tôt le matin, on taille les lavandes après la fleur. Le jardin se vit : la terrasse sert tous les soirs.', l: [5, 6, 7], ph: 'ete' },
    { s: 2, nom: 'L’automne', mois: 'septembre, octobre, novembre', t: 'La saison des plantations : arbres, arbustes, vivaces prennent racine avant l’hiver. On ramasse les feuilles, on regarnit la pelouse, on vidange l’arrosage avant le gel.', l: [8, 9, 10], ph: 'automne' },
    { s: 3, nom: 'L’hiver', mois: 'décembre, janvier, février', t: 'Le jardin dort, les arbres se lisent : c’est le moment de l’élagage et des grandes tailles, des abattages et des plantations à racines nues, hors gel.', l: [11, 0, 1], ph: 'hiver' }
  ];
  var ordreS = [0, 1, 2, 3].map(function (i) { return (SAISON_ICI + i) % 4; });
  var annee =
    '<section class="tete-p" data-s="' + S0.toFixed(3) + '"><div class="bloc-in">' + panneau(
      etiq('L’année au jardin') + '<h1 class="titre mots grand">Quatre saisons, <em>un jardin</em></h1>' +
      '<p class="p ap">Chaque saison a ses gestes. Faites défiler : le jardin ci-dessus change de lumière et de feuillage, et voici ce qui s’y fait. Nous sommes en ' + MOIS_NOMS[MOIS] + ' : on commence par ' + (SAISON_ICI === 1 ? 'l’été' : SAISON_ICI === 2 ? 'l’automne' : SAISON_ICI === 3 ? 'l’hiver' : 'le printemps') + '.</p>', 'p-heros') + '</div></section>' +
    ordreS.map(function (i, k) {
      var S = SAISONS[i];
      return '<section class="ouvert court" aria-hidden="true"></section><section class="saison" data-s="' + (Math.round(S0) + k) + '" data-sv="' + i + '"><div class="bloc-in">' + panneau(
        '<div class="g2"><div>' + '<p class="etiq ap"><span>' + S.mois + '</span>' + (i === SAISON_ICI ? '<i>nous y sommes</i>' : '') + '</p>' + titre(S.nom, 'grand') +
        '<p class="p ap">' + S.t + '</p>' +
        '<div class="mois3 ap">' + S.l.map(function (m) { return '<div class="m' + (m === MOIS ? ' ici-m' : '') + '"><b>' + cap(MOIS_NOMS[m]) + (m === MOIS ? ' <small>ce mois-ci</small>' : '') + '</b><ul>' + TRAVAUX_MOIS[m].slice(0, 3).map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div></div>' +
        '<div>' + photo(tire(S.ph), S.nom + ' au jardin', 'haute', '(max-width: 900px) 92vw, 20vw') + '</div></div>', 'large') + '</div></section>';
    }).join('') +
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq('L’entretien à l’année') + titre('Des passages <em>réguliers</em>') +
      '<p class="p ap">On fixe ensemble un calendrier : la tonte à la belle saison, les tailles au bon moment, les feuilles à l’automne, l’élagage l’hiver. Vous savez quand on passe, et le jardin ne déborde jamais.</p>' +
      '<ul class="plus ap"><li>Un calendrier fixé avec vous</li><li>Les déchets verts emportés</li><li>Un mot après chaque passage</li></ul>' +
      (F.sap ? '<p class="note ap">Selon votre situation, et si l’entreprise est déclarée en services à la personne, les petits travaux de jardinage peuvent ouvrir droit à un crédit d’impôt de 50 % des sommes versées, dans la limite d’un plafond annuel. On le vérifie ensemble au moment du devis.</p>' : '') +
      '<div class="cta ap"><a class="btn" href="#demande">Demander un entretien</a>' + BTN_TEL + '</div>', 'p-zone') + '</div></section><section class="ouvert court" aria-hidden="true"></section>';

  /* ---------- les réalisations ---------- */
  var real = PERSO.slice(0, 9);
  var parfait = real.length;
  while (real.length < 7) real.push(tire(['jardin', 'jardin', 'terrasse', 'massif', 'haie', 'jardin', 'cloture'][real.length % 7]));
  var jardins =
    '<section class="tete-p"><div class="bloc-in">' + panneau(
      etiq('Réalisations') + '<h1 class="titre mots grand">Des jardins, <em>en vrai</em></h1>' +
      '<p class="p ap">' + (parfait ? 'Quelques jardins de ' + e(nom) + '. Ci-dessus, le jardin dessiné par le site, à la lumière du soir.' : 'Ici prendront place vos chantiers, en grandes photos. En attendant, des photos d’illustration, et le jardin dessiné par le site, à la lumière du soir.') + '</p>', 'p-heros') + '</div></section>' +
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau('<div class="galerie">' + real.map(function (k, j) { return photo(k, 'Un jardin de ' + nom, 'g' + j, j === 0 ? '(max-width: 900px) 92vw, 40vw' : '(max-width: 900px) 46vw, 20vw'); }).join('') + '</div>' +
      (parfait ? '' : '<p class="doux">' + ici('Ici, vos photos : avant, pendant, après, avec quelques mots sur chaque jardin') + '</p>'), 'tres-large') + '</div></section>' +
    '<section class="ouvert" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(etiq('Votre jardin, le prochain ?') + titre('On commence <em>par une visite</em>') +
      '<p class="p ap">Racontez votre jardin en quelques clics : ce qu’il y a, ce que vous aimeriez. On vient le voir, et le devis suit.</p><div class="cta ap"><a class="btn" href="#demande">Décrire mon jardin</a>' + BTN_TEL + '</div>', 'p-zone') + '</div></section><section class="ouvert court" aria-hidden="true"></section>';

  /* ---------- comment ça se passe ---------- */
  var QUESTIONS = [
    ['Quand faut-il tailler une haie ?', 'À la fin de l’hiver et à la fin de l’été. Du printemps au cœur de l’été, les oiseaux nichent dans les haies : l’Office français de la biodiversité recommande d’éviter les tailles entre mi-mars et fin juillet.'],
    ['Ma haie, le voisin et la loi ?', 'Le Code civil (article 671) demande, sauf règlement ou usage local, deux mètres entre la limite et une plantation de plus de deux mètres de haut, et cinquante centimètres pour une plantation plus basse. On en tient compte à la taille comme à la plantation.'],
    ['Que deviennent les déchets verts ?', 'Les brûler est en principe interdit. Ils sont emportés en déchèterie, ou broyés et laissés sur place en paillage si vous le souhaitez : c’est convenu au devis.'],
    ['Faut-il être là pendant les travaux ?', 'Pas forcément. Il suffit que le jardin soit accessible au jour dit ; on vous prévient avant de passer, et on vous dit ce qui a été fait.'],
    ['Quand élaguer un arbre ?', 'En général hors gel et en dehors de la montée de sève et des nichées, souvent de novembre à mars. Certaines essences ont leurs habitudes : on vous le dit à la visite.'],
    ['Combien ça coûte ?', 'Chaque jardin est différent : la surface, l’accès, ce qu’il faut emporter. Le devis est écrit et détaillé, et rien ne commence sans votre accord. ' + ici('Ici, vos tarifs ou vos forfaits, si vous le souhaitez')]
  ];
  if (F.sap) QUESTIONS.splice(3, 0, ['Et le crédit d’impôt ?', 'Selon votre situation, et si l’entreprise est déclarée en services à la personne, les petits travaux de jardinage peuvent ouvrir droit à un crédit d’impôt de 50 % des sommes versées, dans la limite d’un plafond. On le vérifie ensemble au devis.']);
  var pratique =
    '<section class="tete-p"><div class="bloc-in">' + panneau(
      etiq('Comment ça se passe') + '<h1 class="titre mots grand">D’abord, <em>on vient voir</em></h1>' +
      '<p class="p ap">Un jardin ne se devine pas au téléphone. ' + (qui ? e(qui) + ' passe' : 'On passe') + ' le voir, on en fait le tour avec vous, et le devis arrive ensuite, écrit et détaillé.</p>' +
      (F.description ? '<blockquote class="cite ap">« ' + e(F.description) + ' »</blockquote><p class="doux ap">' + e(qui || nom) + '</p>' : ''), 'p-heros') + '</div></section>' +
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      '<div class="deroule">' +
      '<div class="dr ap"><h3>La visite</h3><p>On fait le tour du jardin ensemble : ce qui vous plaît, ce qui vous gêne, ce dont vous rêvez. On regarde le sol, la lumière, l’accès.</p></div>' +
      '<div class="dr ap d1"><h3>Le devis</h3><p>Écrit, détaillé, ligne par ligne : ce qui sera fait, avec quoi, et ce qui sera emporté. Vous prenez le temps de le lire.</p></div>' +
      '<div class="dr ap d2"><h3>Le chantier</h3><p>Au jour dit, propre et rangé en partant. Les déchets verts emportés ou broyés, comme convenu.</p></div>' +
      '<div class="dr ap d3"><h3>Et après</h3><p>Quelques conseils pour la suite, et si vous le souhaitez, des passages réguliers pour que le jardin reste beau.</p></div>' +
      '</div>', 'large') + '</div></section>' +
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq('Vos questions') + titre('Ce que l’on <em>nous demande</em>') +
      '<div class="faq">' + QUESTIONS.map(function (q, j) { return '<details class="ap"' + (j === 0 ? ' open' : '') + '><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div>', 'large') + '</div></section>' +
    '<section class="ouvert court" aria-hidden="true"></section>' +
    '<section class="bloc"><div class="bloc-in">' + panneau(
      etiq('Nous joindre') + titre(e(nom)) +
      '<ul class="coord ap">' + (tel ? '<li><span>Téléphone</span><a ' + telLien + '>' + e(tel) + '</a></li>' : '') + (F.mail ? '<li><span>Mail</span><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') +
      (ville ? '<li><span>Basé à</span><b>' + e(ville) + (F.cp ? ' (' + e(F.cp) + ')' : '') + '</b></li>' : '') +
      (F.instagram ? '<li><span>Instagram</span><b>@' + e(F.instagram) + '</b></li>' : '') + (F.facebook ? '<li><span>Facebook</span><b>' + e(F.facebook) + '</b></li>' : '') +
      (F.siret ? '<li><span>Siret</span><b>' + e(F.siret) + '</b></li>' : '') + '</ul>' +
      '<p class="p ap">' + (communes.length ? 'Intervient à ' + e(ville) + ' et à ' + communes.slice(0, 6).map(e).join(', ') + (communes.length > 6 ? '...' : '.') : ici('Ici, les communes où vous intervenez')) + '</p>' +
      '<div class="cta ap"><a class="btn" href="#demande">Décrire mon jardin</a></div>', 'p-zone') + '</div></section><section class="ouvert court" aria-hidden="true"></section>';

  /* ---------- votre jardin : le décrire, la scène suit ---------- */
  var ELEMS = [
    { k: 'pelouse', n: 'La pelouse', o: [['ok', 'Bien tenue'], ['reprendre', 'À tondre, à reprendre']], d: 'reprendre' },
    { k: 'haie', n: 'Une haie', o: [['non', 'Pas de haie'], ['ok', 'Taillée'], ['reprendre', 'À tailler']], d: 'reprendre', m: true },
    { k: 'arbre', n: 'Un grand arbre', o: [['non', 'Non'], ['ok', 'En forme'], ['reprendre', 'À élaguer']], d: ELAGUEUR ? 'reprendre' : 'ok' },
    { k: 'mort', n: 'Un arbre mort, une souche', o: [['non', 'Non'], ['abattre', 'Un arbre à abattre'], ['souche', 'Une souche']], d: ELAGUEUR ? 'abattre' : 'non' },
    { k: 'massif', n: 'Des massifs', o: [['non', 'Pas encore'], ['ok', 'Existants'], ['reprendre', 'À créer']], d: 'ok' },
    { k: 'terrasse', n: 'Une terrasse', o: [['non', 'Non'], ['ok', 'Existante'], ['reprendre', 'À créer']], d: 'ok' },
    { k: 'cloture', n: 'La clôture', o: [['non', 'Pas de clôture'], ['ok', 'En bon état'], ['reprendre', 'À refaire']], d: 'ok' },
    { k: 'friche', n: 'Un coin en friche', o: [['non', 'Non'], ['reprendre', 'À débroussailler']], d: 'non' }
  ];
  var demande =
    '<section class="demande"><div class="bloc-in">' + panneau(
      etiq('Votre demande') + '<h1 class="titre mots">Décrivez <em>votre jardin</em></h1>' +
      '<p class="p doux ap">Ce qu’il y a chez vous, ce qu’il faudrait reprendre : le jardin ci-dessus se compose pareil, et votre demande s’écrit toute seule. Elle part de votre téléphone, vous la relisez avant.</p>' +
      '<div class="elems">' + ELEMS.map(function (x) {
        return '<fieldset class="el" data-el="' + x.k + '"><legend>' + x.n + '</legend><div class="segs">' + x.o.map(function (o) { return '<button type="button" class="seg" data-v="' + o[0] + '" aria-pressed="' + (o[0] === x.d) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
          (x.m ? '<label class="metres">Environ <input type="number" id="d-haie-m" min="1" max="500" inputmode="numeric" placeholder="20"> mètres</label>' : '') + '</fieldset>';
      }).join('') + '</div>' +
      '<div class="champs">' +
        '<label>La surface<select id="d-surf"><option value="">Je ne sais pas</option><option>moins de 200 m²</option><option>200 à 500 m²</option><option>500 à 1 000 m²</option><option>plus de 1 000 m²</option></select></label>' +
        '<label>Ce que vous souhaitez<select id="d-quoi"><option value="0">Un devis pour ces travaux</option><option value="1">Un entretien régulier</option><option value="2">Les deux</option></select></label>' +
        '<label>Quand<select id="d-quand"><option>dès que possible</option><option>dans le mois</option><option>au printemps</option><option>avant l’été</option><option>sans urgence</option></select></label>' +
        '<label>Votre commune<input id="d-ville" type="text" autocomplete="address-level2" placeholder="' + e(ville || 'Votre commune') + '"></label>' +
        '<label>Votre prénom<input id="d-pre" type="text" autocomplete="given-name" placeholder="Votre prénom"></label>' +
        '<label class="large">Un mot<input id="d-mot" type="text" maxlength="200" placeholder="Facultatif : un accès étroit, un chien, une envie..."></label>' +
      '</div>' +
      '<div class="carnet" aria-live="polite"><p class="carnet-t" id="d-msg"></p></div>' +
      '<div class="cta" id="d-envoi"></div>' +
      '<p class="note">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous le relisez et vous l’envoyez. La visite et le devis se fixent ensuite.</p>', 'p-demande') + '</div></section>';

  /* ---------- le pied de page, l'en-tête ---------- */
  var AUTRES = ['Le potager', 'Les plantes que j’aime', 'Avant de commencer', 'Mes tarifs', 'Les arbres fruitiers', 'Espace client'];
  var pied =
    '<footer class="pied"><div class="pied-in">' +
      '<p class="pied-nom">' + e(nom) + '</p>' +
      '<div class="pied-cols">' +
        '<div><h3>Le site</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + p.nom + '</a></li>'; }).join('') + '</ul></div>' +
        '<div><h3>Et d’autres pages, si vous voulez</h3><ul class="autres">' + AUTRES.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul><p class="doux">Ce site peut avoir autant de pages que vous le souhaitez.</p></div>' +
        '<div><h3>Nous joindre</h3><ul>' + (tel ? '<li><a ' + telLien + '>' + e(tel) + '</a></li>' : '') + (F.mail ? '<li><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') + (ville ? '<li>' + e(ville) + (F.dans ? ', ' + e(F.dans) : '') + '</li>' : '') + '</ul></div>' +
      '</div>' +
      '<p class="credits">Le jardin en 3D est dessiné par le site, ce n’est pas le vôtre. Photos d’illustration : ' + e((F.credits || []).join(', ')) + ' (Pexels)' + (F.photos_credit ? '. Photos de ' + e(nom) + ' : ' + e(F.photos_credit) : '') + '. Le crédit d’impôt et la réglementation citée sont donnés à titre indicatif.</p>' +
      '<div class="pied-kz">' + KZ + '</div>' +
    '</div>' +
    '<p class="apercu-bas">Cette maquette vous plaît ? Répondez simplement au message.</p></footer>';

  var menu = PAGES.slice(0, 4).map(function (p) { return '<a href="#' + p.id + '">' + p.nom + '</a>'; }).join('');
  document.body.insertAdjacentHTML('afterbegin',
    '<canvas id="scene" aria-hidden="true"></canvas><div class="repli" aria-hidden="true" style="background-image:url(\'' + e(src(P.repli ? P.repli[0] : 'jardin-01').s) + '\')"></div>' +
    '<div class="pile">' +
      '<p class="apercu"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span>' + KZ + '</p>' +
      '<header class="tete"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><small>' + e(metier) + (aVille ? ' ' + e(aVille) : '') + '</small></a>' +
        '<nav class="menu" aria-label="Pages">' + menu + '</nav>' +
        '<div class="actions"><a class="btn petit" href="#demande">Votre jardin</a>' + (tel ? '<a class="tel" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div>' +
        '<button class="burger" type="button" aria-expanded="false" aria-controls="tiroir">Menu</button></header>' +
      '<nav class="tiroir" id="tiroir" hidden aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '"><b>' + p.nom + '</b><span>' + p.d + '</span></a>'; }).join('') +
        (tel ? '<a class="tiroir-tel" ' + telLien + '>Appeler, ' + e(tel) + '</a>' : '') + '</nav>' +
    '</div>' +
    '<main id="main">' +
      '<div class="page" data-page="accueil" id="p-accueil">' + accueil + '</div>' +
      '<div class="page" data-page="annee" id="p-annee" hidden>' + annee + '</div>' +
      '<div class="page" data-page="jardins" id="p-jardins" hidden>' + jardins + '</div>' +
      '<div class="page" data-page="pratique" id="p-pratique" hidden>' + pratique + '</div>' +
      '<div class="page" data-page="demande" id="p-demande" hidden>' + demande + '</div>' +
      pied +
    '</main>' +
    '<div class="passage" aria-hidden="true"><p class="passage-t"></p></div>' +
    (H.classList.contains('ouverture') || H.classList.contains('bonjour-actif') ? '<div class="ouv" id="ouv" aria-hidden="true"><canvas></canvas></div>' : ''));

  /* ---------- les titres : des mots entiers qui montent ---------- */
  $$('.titre.mots').forEach(function (h) {
    var k = 0;
    (function parcourir(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (m) {
            if (!m) return;
            if (/^\s+$/.test(m)) { frag.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'mot'; s.style.setProperty('--i', k++);
            var s2 = document.createElement('span'); s2.textContent = m; s.appendChild(s2); frag.appendChild(s);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1) parcourir(c);
      });
    })(h);
  });
  function ajusterNom() {
    var h1 = $('#nom'); if (!h1) return;
    var boite = h1.parentNode, larg = boite.clientWidth;
    var vh = window.innerHeight, petitE = window.innerWidth < 760;
    var t = Math.min(petitE ? 62 : 150, larg * (petitE ? 0.2 : 0.2), vh * 0.16);
    h1.style.fontSize = t + 'px';
    for (var k = 0; k < 40; k++) {
      var trop = false;
      $$('.mot', h1).forEach(function (m) { if (m.scrollWidth > larg + 1) trop = true; });
      if (!trop && h1.scrollHeight <= vh * (petitE ? 0.26 : DISPO === 'b' && window.innerWidth >= 1000 ? 0.2 : 0.34)) break;
      t *= 0.93; h1.style.fontSize = t + 'px';
    }
  }

  /* ---------- la scène 3D ---------- */
  var canvas = $('#scene'), scene = null, petit = window.innerWidth < 760;
  function lancerScene() {
    if (/[?&]sans3d/.test(Q) || !window.Jardin3D) { H.classList.add('sans-3d'); return; }
    try { scene = window.Jardin3D.creer(canvas, { mobile: petit || (navigator.hardwareConcurrency || 8) <= 4, saison: S0, peinture: lineaire(PEINT[0]) }); } catch (x) { scene = null; if (window.console) console.warn(x); }
    if (!scene) { H.classList.add('sans-3d'); return; }
    H.classList.add('avec-3d');
    window.JARDIN = scene;   // pour les essais (infos, états)
  }
  function cadrer() {
    if (!scene) return;
    var large = window.innerWidth >= 1000, dx = 0, dy = 0;
    if (large) {
      if (PAGE === 'demande') dx = COTE === 'gauche' ? 0.24 : -0.24;
      else if (PAGE === 'accueil' && DISPO === 'b' && enHaut) { dx = 0; dy = 0.14; }
      else dx = COTE === 'gauche' ? 0.19 : -0.19;
    } else dy = -0.16;
    scene.cadrage(dx, dy);
  }
  var enHaut = true;

  /* ---------- le défilement doux ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: calme ? 0.8 : 1.2, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true, touchMultiplier: 1.4 });
    (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(performance.now());
  }
  var REP = [], VH = window.innerHeight, piedHaut = 1e9;
  function mesurer() {
    VH = window.innerHeight;
    var pg = $('#p-' + PAGE); REP = [];
    if (!pg) return;
    var sel = PAGE === 'accueil' ? '[data-t]' : PAGE === 'annee' ? '[data-s]' : null;
    if (sel) $$(sel, pg).forEach(function (s) { var r = s.getBoundingClientRect(), y = r.top + (lenis ? lenis.scroll : window.scrollY); REP.push([y + r.height / 2, +(s.getAttribute('data-t') || s.getAttribute('data-s'))]); });
    var pd = $('.pied'); piedHaut = pd ? pd.getBoundingClientRect().top + (lenis ? lenis.scroll : window.scrollY) : 1e9;
    var pile = $('.pile'); if (pile) H.style.setProperty('--haut-pile', pile.offsetHeight + 'px');
  }
  function valeurA(y) {
    if (!REP.length) return 0;
    if (y <= REP[0][0]) return REP[0][1];
    for (var i = 0; i < REP.length - 1; i++) if (y < REP[i + 1][0]) { var f = (y - REP[i][0]) / (REP[i + 1][0] - REP[i][0]); return REP[i][1] + (REP[i + 1][1] - REP[i][1]) * f; }
    return REP[REP.length - 1][1] + (y - REP[REP.length - 1][0]) / (VH * 1.6);
  }
  function auDefilement() {
    var y = lenis ? lenis.scroll : window.scrollY;
    H.classList.toggle('defile', y > 40);
    var haut = y < VH * 0.5; if (haut !== enHaut) { enHaut = haut; cadrer(); }
    if (!scene || enCours) return;
    var yc = y + VH * 0.5;
    if (PAGE === 'accueil') scene.histoire(OFFRES, valeurA(yc));
    else if (PAGE === 'annee') scene.saison(valeurA(yc) % 4);
    else if (PAGE === 'jardins') scene.orbite('fin', -0.5 + Math.min(1, y / Math.max(1, piedHaut - VH)) * 0.7, -1.2);
    else if (PAGE === 'pratique') scene.orbite('pratique', Math.min(1, y / Math.max(1, piedHaut - VH)) * 0.5, 0);
  }
  if (lenis) lenis.on('scroll', auDefilement); else window.addEventListener('scroll', auDefilement, { passive: true });

  /* ---------- les apparitions ---------- */
  var obs = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); obs.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 }) : null;
  function observer(r) { $$('.ap, .rv, .titre.mots, .panneau', r).forEach(function (el) { if (obs) obs.observe(el); else el.classList.add('vu'); }); }

  /* ---------- la main dans l'herbe ---------- */
  function horsUI(t) { return !(t && t.closest && t.closest('.panneau, .pile, .pied, .passage, .ouv, a, button, input, select')); }
  document.addEventListener('pointermove', function (ev) { if (scene && ev.pointerType === 'mouse' && horsUI(ev.target)) scene.toucher(ev.clientX, ev.clientY, false); }, { passive: true });
  // sur ordinateur, le regard suit un peu la souris, partout sur la page : on est dans le jardin
  document.addEventListener('pointermove', function (ev) { if (scene && ev.pointerType === 'mouse' && scene.regard && !calme) scene.regard(ev.clientX / window.innerWidth * 2 - 1, -(ev.clientY / window.innerHeight * 2 - 1)); }, { passive: true });
  document.addEventListener('pointerleave', function () { if (scene) scene.relacher(); });
  document.addEventListener('touchstart', function (ev) { if (scene && ev.touches[0] && horsUI(ev.target)) { scene.relacher(); scene.toucher(ev.touches[0].clientX, ev.touches[0].clientY, true); } }, { passive: true });
  document.addEventListener('touchmove', function (ev) { if (scene && ev.touches[0] && horsUI(ev.target)) scene.toucher(ev.touches[0].clientX, ev.touches[0].clientY, true); }, { passive: true });

  /* ---------- les états du jardin selon la page ---------- */
  var MAP = { debroussaillage: 'debrous', abattage: 'abattage', dessouchage: 'dessouch', elagage: 'elagage', haies: 'taille', cloture: 'cloture', terrasse: 'terrasse', massifs: 'massif', tonte: 'tonte', arrosage: 'arrosage' };
  function etatDepart() {
    var o = { visHaie: 1, visArbre: 1, visMassif: 1, visTerrasse: 1, visCloture: 1, arrosage: 0 };
    ORDRE.forEach(function (k) { o[MAP[k]] = OFFRE[k] ? 0 : 1; });
    o.arrosage = 0;
    o.visMort = OFFRE.abattage || OFFRE.dessouchage ? 1 : 0;
    o.vieille = OFFRE.cloture ? 1 : 0;
    return o;
  }
  function etatFini() { var o = etatDepart(); ORDRE.forEach(function (k) { o[MAP[k]] = 1; }); o.arrosage = OFFRE.arrosage ? 1 : 0; o.dessouch = OFFRE.dessouchage || !OFFRE.abattage ? 1 : 0; o.vieille = 0; return o; }

  /* ---------- l'ouverture (07/12/2026 : remplace le volet Bonjour ; revue le 07/12 : une vraie tonte en bandes) ----------
     Le chargement : sur la nuit du site, une herbe haute et sombre pousse du bas de l'écran et le nom du paysagiste
     s'y pose, dans la typographie du titre de l'accueil, pendant que le jardin 3D se prépare (polices et première
     image de la scène ; 1 s au moins, 2,5 s au plus). Puis la tonte : la pelouse est coupée en bandes droites, de
     haut en bas, une bande après l'autre de gauche à droite ; chaque bande tondue est nette, claire ou foncée en
     alternance comme sur un gazon soigné, avec son bord de coupe et quelques brins coupés. Derrière la coupe, la
     bande s'efface sur le vrai jardin, où la caméra descend du ciel jusqu'à sa place d'accueil ; le nom glisse à sa
     place dans le panneau, qui apparaît autour de lui. Aucun écran intermédiaire : la dernière image de l'ouverture
     est l'accueil. ?ouverture=0.4 fige le chargement à 40 %, ?ouverture=1.5 la transition à moitié (captures). */
  var POSE_CIEL = [[2.4, 21.0, 27.0], [-0.2, -1.2, -2.5]], POSE_ARR = [[0.4, 3.2, 11.7], [-0.2, 0.4, -1.5]];
  function borne(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ouvrir(fini) {
    var O = $('#ouv'), C = O && $('canvas', O), N = $('#nom');
    if (!O || !C || !N) { if (O) O.remove(); H.classList.remove('ouverture'); fini(); if (N) N.classList.add('vu'); return; }
    var X = C.getContext('2d'), T_MIN = 1000, T_MAX = 2500, T_TR = 1900;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    H.classList.add('ouv-tient');
    var css = getComputedStyle(H);
    function couleur(v, d) { return css.getPropertyValue(v).trim() || d; }
    var NUIT = couleur('--nuit', '#0f1d17'), N2 = couleur('--nuit-2', '#182a22'), N3 = couleur('--nuit-3', '#22382e'), CL = couleur('--clair', '#a7d4b6');
    // les deux verts de la pelouse tondue (ceux du gazon 3D : une bande dans le sens de la coupe, l'autre à rebours)
    var RAY = ['#88b055', '#4d6c28'];
    var dpr = Math.min(2, window.devicePixelRatio || 1), L = 1, Hc = 1, br = [], NB = 5, LB = 1, brins = [];
    (function () {
      L = C.width = Math.round(innerWidth * dpr); Hc = C.height = Math.round(innerHeight * dpr);
      var s = 11, n = Math.round(innerWidth / 2.4);
      function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
      // trois rangs : au fond les plus hauts et les plus sombres, devant les plus courts, quelques pointes claires
      for (var i = 0; i < n; i++) { var c = r(); br.push({ x: (i + r()) / n * L, h: c < 0.45 ? 0.9 + r() * 0.45 : c < 0.85 ? 0.62 + r() * 0.4 : 0.34 + r() * 0.3, p: (r() - 0.5) * 0.8, w: 0.7 + r() * 0.8, c: c, d: r(), f: r() * 6.28 }); }
      br.sort(function (a, b) { return a.c - b.c; });
      // les bandes de tonte : de 5 (téléphone) à 10 (grand écran), et les brins coupés qu'elles laissent
      NB = Math.max(5, Math.min(10, Math.round(innerWidth / 75))); LB = L / NB;
      for (var j = 0; j < NB * 26; j++) brins.push({ b: j % NB, x: r(), y: r(), a: r() * 3.14, l: 3 + r() * 6 });
    })();
    var LARG = L / br.length * 4.2;
    var BANDE = document.createElement('canvas'), BX = BANDE.getContext('2d');
    BANDE.width = Math.ceil(LB) + 2; BANDE.height = Hc;
    // le grain du gazon tondu : de courts brins couchés dans le sens de la coupe, clairs et sombres
    var GRAIN = (function () {
      var g = document.createElement('canvas'), n = Math.round(56 * dpr); g.width = g.height = n;
      var c = g.getContext('2d'), s = 5;
      function r() { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }
      for (var i = 0; i < 150; i++) { c.fillStyle = r() < 0.5 ? 'rgba(255,255,240,.2)' : 'rgba(10,25,5,.22)'; c.fillRect(r() * n, r() * n, Math.max(1, dpr * 0.9), (3 + r() * 7) * dpr); }
      return BX.createPattern(g, 'repeat');
    })();
    // le nom : une copie du titre de l'accueil, même police, même corps, mêmes lignes
    var clone = N.cloneNode(true); clone.removeAttribute('id'); clone.className = 'nom vu ouv-nom'; clone.setAttribute('aria-hidden', 'true');
    O.appendChild(clone);
    var G = {};
    function mesurer() {
      var r = N.getBoundingClientRect(), cs = getComputedStyle(N);
      ['fontFamily', 'fontWeight', 'fontSize', 'lineHeight', 'letterSpacing', 'textTransform', 'color', 'fontStyle'].forEach(function (k) { clone.style[k] = cs[k]; });
      clone.style.width = r.width + 'px';
      G.cx = (innerWidth - r.width) / 2; G.cy = (innerHeight - clone.offsetHeight) / 2 - innerHeight * 0.06; G.fx = r.left; G.fy = r.top;
    }
    function lisse(a, b, x) { x = borne((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
    function sortie(x) { x = borne(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = borne(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    var TENUE = 0.16, FONTE = 0.3;
    function coupe(i, k) { return k == null ? -1 : eio((k - i * 0.03) / 0.52) * Hc * (1.02 + TENUE + FONTE); }
    // une image du voile : t en ms depuis le début, k l'avancée de la tonte (null pendant le chargement)
    function voile(t, k) {
      X.clearRect(0, 0, L, Hc);
      var i, e, x0;
      // la nuit et l'herbe haute, seulement là où la tondeuse n'est pas encore passée
      X.save(); X.beginPath();
      for (i = 0; i < NB; i++) { e = coupe(i, k); x0 = Math.floor(i * LB); if (e < Hc) X.rect(x0, Math.max(0, e), Math.ceil(LB) + 1, Hc - Math.max(0, e)); }
      X.clip();
      X.fillStyle = NUIT; X.fillRect(0, 0, L, Hc);
      for (i = 0; i < br.length; i++) {
        var b = br[i], x = b.x;
        var g = sortie((t - b.d * 260 - (1 - b.c) * 120) / (T_MIN * 0.85));
        var hb = Hc * b.h * g;
        if (hb < 2) continue;
        var w = LARG * b.w * (0.6 + 0.4 * g), pen = b.p + Math.sin(t / 900 + b.f) * 0.05;
        X.fillStyle = b.c < 0.45 ? N2 : b.c < 0.88 ? N3 : CL;
        X.globalAlpha = b.c < 0.88 ? 1 : 0.16;
        X.beginPath(); X.moveTo(x - w, Hc); X.quadraticCurveTo(x - w * 0.25, Hc - hb * 0.62, x + pen * hb * 0.32, Hc - hb); X.quadraticCurveTo(x + w * 0.25, Hc - hb * 0.62, x + w, Hc); X.fill();
      }
      X.globalAlpha = 1; X.restore();
      if (k == null) return;
      // les bandes tondues : nettes près de la coupe, puis elles s'effacent sur le jardin
      var tenue = Hc * TENUE, fonte = Hc * FONTE;
      for (i = 0; i < NB; i++) {
        e = coupe(i, k); if (e <= 0) continue;
        x0 = Math.floor(i * LB); var lw = Math.ceil(LB) + 1, bas = Math.min(e, Hc), haut = Math.max(0, e - tenue - fonte);
        if (bas <= haut) continue;
        // la bande : son vert, son grain, puis elle s'efface derrière la coupe (masque en dégradé)
        BX.globalCompositeOperation = 'source-over'; BX.clearRect(0, 0, BANDE.width, Hc);
        BX.fillStyle = RAY[i % 2]; BX.fillRect(0, haut, lw, bas - haut);
        BX.save(); BX.translate(-x0, 0); BX.fillStyle = GRAIN; BX.fillRect(x0, haut, lw, bas - haut); BX.restore();
        var gr = BX.createLinearGradient(0, e, 0, e - tenue - fonte);
        gr.addColorStop(0, '#000'); gr.addColorStop(tenue / (tenue + fonte), '#000'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        BX.globalCompositeOperation = 'destination-in'; BX.fillStyle = gr; BX.fillRect(0, 0, BANDE.width, Hc);
        X.drawImage(BANDE, 0, haut, lw, bas - haut, x0, haut, lw, bas - haut);
        if (e < Hc + 4) {
          // le bord de coupe : une ligne nette, et quelques brins coupés juste derrière
          X.fillStyle = 'rgba(16,30,12,.55)'; X.fillRect(x0, e - 2 * dpr, lw, 2 * dpr);
          X.fillStyle = i % 2 ? '#9cbf63' : '#c4dc8f';
          for (var j = 0; j < brins.length; j++) {
            var c = brins[j]; if (c.b !== i) continue;
            var cy = e - 4 * dpr - c.y * Hc * 0.07; if (cy < 0 || cy > Hc) continue;
            X.save(); X.translate(x0 + c.x * lw, cy); X.rotate(c.a); X.globalAlpha = 0.75 * (1 - c.y); X.fillRect(-c.l * dpr / 2, -0.7 * dpr, c.l * dpr, 1.4 * dpr); X.restore();
          }
          X.globalAlpha = 1;
        }
      }
    }
    // le nom : il monte dans l'herbe pendant le chargement, puis glisse à sa place dans le panneau
    function nom(t, k) {
      var a = k == null ? eio((t / T_MIN - 0.18) / 0.55) : 1, v = k == null ? 0 : eio((k - 0.3) / 0.6);
      var px = G.cx + (G.fx - G.cx) * v, py = G.cy + (G.fy - G.cy) * v + (1 - a) * 24;
      clone.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0)';
      clone.style.opacity = a.toFixed(3);
    }
    // le jardin derrière : la caméra descend du ciel (on la voit faire), l'herbe 3D pousse
    function jardin(k) {
      if (!scene) return;
      var c = eio((k - 0.08) / 0.92), a = POSE_CIEL, b = POSE_ARR;
      var p = [0, 1, 2].map(function (i) { return a[0][i] + (b[0][i] - a[0][i]) * c; }), q = [0, 1, 2].map(function (i) { return a[1][i] + (b[1][i] - a[1][i]) * c; });
      scene.camera([p, q], true);
      scene.pousse(k >= 1 ? 1 : sortie((k - 0.1) / 0.85));
    }
    var lache = false;
    function lacher() { if (lache) return; lache = true; H.classList.remove('ouv-tient'); N.classList.add('vu'); }
    function finir() {
      lacher(); jardin(1); O.remove(); H.classList.remove('ouverture');
      if (lenis) lenis.start();
      fini();
    }
    mesurer(); jardin(0); voile(0, null); nom(0, null);
    var pret = false;
    var att = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    if (scene) att.push(new Promise(function (ok) { scene.pret(function () { requestAnimationFrame(ok); }); }));
    var tout = Promise.race([Promise.all(att), new Promise(function (ok) { setTimeout(ok, T_MAX); })]);
    tout.then(function () { pret = true; mesurer(); });
    if (fige != null) {
      tout.then(function () {
        mesurer();
        if (fige <= 1) { jardin(0); voile(fige * T_MIN, null); nom(fige * T_MIN, null); }
        else { var k = Math.min(1, fige - 1); jardin(k); voile(T_MIN, k); nom(T_MIN, k); if (k > 0.45) lacher(); }
      });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; mesurer(); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR, 0, 1);
      if (k != null) { jardin(k); if (k > 0.45) lacher(); }
      voile(t, k); nom(t, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }

  /* ---------- le passage d'une page à l'autre : un vol de caméra dans le jardin ---------- */
  var PAGE = null, enCours = false;
  var PASSAGE = $('.passage');
  function aller(id, depuisHash) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    if (id === PAGE) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    var premiere = PAGE === null;
    PAGE = id;
    H.setAttribute('data-page', id);
    $$('.menu a, .tiroir a, .pied a').forEach(function (a) { var on = a.getAttribute('href') === '#' + id; a.classList.toggle('actif', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    fermerTiroir();
    if (!depuisHash && location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    function montrer() {
      $$('.page').forEach(function (p) { p.hidden = p.getAttribute('data-page') !== id; });
      if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0);
      enHaut = true;
      mesurer();
      if (id === 'accueil') ajusterNom();
      observer($('#p-' + id));
      if (scene) {
        scene.dore(id === 'jardins' ? 1 : 0);
        if (id === 'accueil') { scene.etatImmediat(etatDepart()); scene.saison(S0); }
        else if (id === 'demande') { scene.saison(S0); scene.camera('demande', premiere, !premiere); majDemande(); }
        else { scene.etat(etatFini(), premiere ? 50 : 1.6); if (id !== 'annee') scene.saison(S0); }
        if (id === 'annee') scene.camera('annee', premiere, !premiere);
        if (id === 'pratique') scene.camera('pratique', premiere, !premiere);
        if (id === 'jardins') scene.camera('fin', premiere, !premiere);
        if (!premiere && id === 'accueil') scene.lent();
      }
      cadrer();
      auDefilement();
      if (premiere && scene && id === 'accueil') scene.camera('arrivee', true);
    }
    if (premiere) { montrer(); return; }
    enCours = true;
    // le passage (refait le 10/12) : le texte s'efface, la caméra s'envole vers le coin de la page suivante à travers le jardin,
    // le nom de la page passe en grand sur la scène, puis le texte revient. Sans 3D : un simple fondu.
    H.classList.add('en-passage');
    $('.passage-t', PASSAGE).textContent = pageDe(id).nom;
    PASSAGE.classList.add('on');
    var t1 = calme ? 260 : 620, t2 = calme ? 700 : 1900;
    setTimeout(function () {
      montrer(); enCours = false; auDefilement(); enCours = true;
      if (scene) scene.lent();
      PASSAGE.classList.add('t-on');
    }, t1);
    setTimeout(function () { PASSAGE.classList.remove('t-on'); }, t2 - 500);
    setTimeout(function () { PASSAGE.classList.remove('on'); H.classList.remove('en-passage'); enCours = false; auDefilement(); }, t2);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) >= 0) { ev.preventDefault(); aller(id); }
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1), true); });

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
      var c = getComputedStyle(p), h = p.offsetHeight;
      var f = { height: '0px', marginTop: '0px', marginBottom: '0px', opacity: 0 }, o = { height: h + 'px', marginTop: c.marginTop, marginBottom: c.marginBottom, opacity: 1 };
      p.style.overflow = 'hidden';
      var a = p.animate(ouvre ? [f, o] : [o, f], { duration: ouvre ? 560 : 440, easing: 'cubic-bezier(.22,.8,.25,1)' });
      a.onfinish = function () { if (!ouvre) d.open = false; p.style.overflow = ''; d.removeAttribute('data-anim'); };
    });
  });
  /* 10/12 : pas de « ? » ni de « : » seul en début de ligne */
  (function (r) {
    var w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) if (/ [?:!;\u00BB]|\u00AB /.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/ ([?:!;\u00BB])/g, '\u202F$1').replace(/\u00AB /g, '\u00AB\u202F');
  })(document.body);

  /* ---------- le menu du téléphone ---------- */
  var burger = $('.burger'), tiroir = $('#tiroir');
  function fermerTiroir() { if (!tiroir.hidden) { tiroir.classList.remove('ouvert'); burger.setAttribute('aria-expanded', 'false'); setTimeout(function () { tiroir.hidden = true; }, 300); H.classList.remove('tiroir-ouvert'); } }
  burger.addEventListener('click', function () {
    if (tiroir.hidden) { tiroir.hidden = false; requestAnimationFrame(function () { tiroir.classList.add('ouvert'); }); burger.setAttribute('aria-expanded', 'true'); H.classList.add('tiroir-ouvert'); }
    else fermerTiroir();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerTiroir(); });

  /* ---------- votre jardin ---------- */
  var CHOIX = {}; ELEMS.forEach(function (x) { CHOIX[x.k] = x.d; });
  function lienEnvoi(msg, sujet) {
    var b = [];
    if (F.sms) b.push('<a class="btn" href="sms:' + e(F.sms) + '?&amp;body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>');
    if (F.mail) b.push('<a class="btn' + (F.sms ? ' creux' : '') + '" href="mailto:' + e(F.mail) + '?subject=' + encodeURIComponent(sujet) + '&amp;body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>');
    if (!F.sms && tel) b.push('<a class="btn creux" ' + telLien + '>Appeler, ' + e(tel) + '</a>');
    if (!b.length) b.push(ici('Ici, votre numéro de portable pour recevoir les demandes'));
    return b.join('');
  }
  function majDemande() {
    $$('.el').forEach(function (f) { var k = f.getAttribute('data-el'); $$('.seg', f).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === CHOIX[k]); }); });
    var lm = $('.metres'); if (lm) lm.hidden = CHOIX.haie === 'non';
    var il = [], faire = [];
    var m = (($('#d-haie-m') || {}).value || '').trim();
    if (CHOIX.pelouse === 'reprendre') faire.push('une pelouse à tondre'); else il.push('une pelouse');
    if (CHOIX.haie !== 'non') (CHOIX.haie === 'reprendre' ? faire : il).push('une haie' + (m ? ' d’environ ' + m + ' m' : '') + (CHOIX.haie === 'reprendre' ? ' à tailler' : ''));
    if (CHOIX.arbre !== 'non') (CHOIX.arbre === 'reprendre' ? faire : il).push('un grand arbre' + (CHOIX.arbre === 'reprendre' ? ' à élaguer' : ''));
    if (CHOIX.mort === 'abattre') faire.push('un arbre mort à abattre'); if (CHOIX.mort === 'souche') faire.push('une souche à enlever');
    if (CHOIX.massif === 'ok') il.push('des massifs'); if (CHOIX.massif === 'reprendre') faire.push('des massifs à créer');
    if (CHOIX.terrasse === 'ok') il.push('une terrasse'); if (CHOIX.terrasse === 'reprendre') faire.push('une terrasse à créer');
    if (CHOIX.cloture === 'reprendre') faire.push('une clôture à refaire');
    if (CHOIX.friche === 'reprendre') faire.push('un coin en friche à débroussailler');
    function liste(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]; }
    var surf = ($('#d-surf') || {}).value, quoi = +(($('#d-quoi') || {}).value || 0), quand = ($('#d-quand') || {}).value || '', vil = (($('#d-ville') || {}).value || '').trim(), pre = (($('#d-pre') || {}).value || '').trim(), mot = (($('#d-mot') || {}).value || '').trim();
    var msg = 'Bonjour, j’ai un jardin' + (vil ? ' à ' + vil : '') + (surf ? ', ' + surf : '') + '. ' +
      (il.length ? 'Il y a ' + liste(il) + '. ' : '') + (faire.length ? 'À reprendre : ' + liste(faire) + '. ' : '') +
      ['Je voudrais un devis', 'Je voudrais un entretien régulier', 'Je voudrais un devis pour ces travaux, puis un entretien régulier'][quoi] + ', ' + quand + '. ' +
      (mot ? mot + ' ' : '') + 'Pouvez-vous passer le voir ?' + (pre ? ' ' + pre : '');
    var mm = $('#d-msg'); if (mm) mm.textContent = msg;
    var env = $('#d-envoi'); if (env) env.innerHTML = lienEnvoi(msg, 'Mon jardin');
    if (scene && PAGE === 'demande') {
      var o = {
        tonte: CHOIX.pelouse === 'reprendre' ? 0 : 1,
        visHaie: CHOIX.haie === 'non' ? 0 : 1, taille: CHOIX.haie === 'reprendre' ? 0 : 1,
        visArbre: CHOIX.arbre === 'non' ? 0 : 1, elagage: CHOIX.arbre === 'reprendre' ? 0 : 1,
        visMort: CHOIX.mort === 'non' ? 0 : 1, abattage: CHOIX.mort === 'abattre' ? 0 : 1, dessouch: CHOIX.mort === 'non' ? 1 : 0,
        visMassif: CHOIX.massif === 'non' ? 0 : 1, massif: CHOIX.massif === 'ok' ? 1 : 0,
        visTerrasse: CHOIX.terrasse === 'non' ? 0 : 1, terrasse: CHOIX.terrasse === 'ok' ? 1 : 0,
        visCloture: CHOIX.cloture === 'non' ? 0 : 1, cloture: CHOIX.cloture === 'reprendre' ? 0 : 1, vieille: CHOIX.cloture === 'reprendre' ? 1 : 0,
        debrous: CHOIX.friche === 'reprendre' ? 0 : 1, arrosage: 0
      };
      if (CHOIX.mort === 'abattre') o.dessouch = 0;
      scene.etat(o, 2.4);
    }
  }
  $$('.seg').forEach(function (b) { b.addEventListener('click', function () { CHOIX[b.closest('.el').getAttribute('data-el')] = b.getAttribute('data-v'); majDemande(); }); });
  ['#d-surf', '#d-quoi', '#d-quand', '#d-ville', '#d-pre', '#d-mot', '#d-haie-m'].forEach(function (s) { var el = $(s); if (el) el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', majDemande); });

  /* ---------- départ ---------- */
  var depart = (location.hash || '#accueil').slice(1);
  function demarrer() {
    lancerScene();
    mesurer();
    aller(IDS.indexOf(depart) >= 0 ? depart : 'accueil', true);
    majDemande();
    function nomVu() { var n = $('#nom'); if (n) setTimeout(function () { n.classList.add('vu'); }, 120); }
    if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
    // l'ouverture seulement en arrivant sur l'accueil (sur une autre page, le site s'affiche tel quel)
    if (H.classList.contains('ouverture') && !calme && PAGE === 'accueil') ouvrir(function () { H.classList.add('bonjour-fini'); });
    else { H.classList.remove('ouverture'); var o = $('#ouv'); if (o) o.remove(); H.classList.add('bonjour-fini'); nomVu(); }
  }
  var pret = false;
  function go() { if (pret) return; pret = true; demarrer(); }
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(go); setTimeout(go, 1200); } else go();
  var rt = 0;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { petit = window.innerWidth < 760; if (scene) scene.redim(); mesurer(); if (PAGE === 'accueil') ajusterNom(); cadrer(); if (lenis) lenis.resize(); auDefilement(); }, 150); });
  window.addEventListener('load', function () { mesurer(); auDefilement(); });
})();
