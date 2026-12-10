/* Famille « poterie--tour-3d » (04/12/2026) : le site, écrit à partir de window.FICHE, autour de la scène 3D (scene.js).
   Six pages par ancre (#terre, #tourner, #feu, #atelier, #offrir, #venir). Chaque bloc « temps » est un plan de la scène :
   le défilement fait avancer la caméra et la pièce de plan en plan (la motte, centrer, ouvrir, monter, bol, vase, sécher,
   émailler, cuire, ouvrir le four, l'étagère). Le visiteur tire le profil de sa pièce, choisit son émail ; elle l'accompagne
   jusqu'à la demande (SMS ou mail depuis son téléphone). Rien n'est envoyé tout seul. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement, B = document.body;
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function nb(s) { return String(s).replace(/ ([:?!;»])/g, ' $1').replace(/« /g, '« '); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  var metier = F.metier || 'Atelier de poterie', metierBas = metier.charAt(0).toLowerCase() + metier.slice(1);
  var nom = F.nom || 'Votre atelier', ville = F.ville || '', prenom = F.prenom || '';
  var fem = F.sexe === 'F', masc = F.sexe === 'M';
  var spe = F.specialites || [];
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- les photos : celles du prospect d'abord ---------------- */
  var PH = F.ph || {}, PRO = (F.photos || []).slice(), proI = 0;
  function photo(cle, petit) {
    // cle : un emplacement de F.ph ; renvoie {src, pro}
    var k = PH[cle];
    if (!k) return null;
    return { src: '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp', pro: false };
  }
  function photoPro(cle, petit) {
    if (proI < PRO.length) { var p = PRO[proI++]; return { src: p.f, pro: true, l: p.l, h: p.h }; }
    return photo(cle, petit);
  }
  function fig(p, cls, alt) {
    if (!p) return '';
    return '<figure class="ph ' + (cls || '') + (p.pro ? ' pro' : '') + '"><img src="' + e(p.src) + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async"></figure>';
  }

  /* ---------------- téléphone, liens ---------------- */
  function chiffres(t) { return String(t || '').replace(/\D/g, ''); }
  function telFr(t) { var c = chiffres(t); if (c.length === 10) return c.replace(/(\d\d)(?=\d)/g, '$1 ').trim(); return t; }
  function telUrl(t) { var c = chiffres(t); return c.length === 10 && c[0] === '0' ? '+33' + c.slice(1) : c; }
  var tel = F.mobile || F.fixe || '', mobile = F.mobile || '';

  /* ---------------- Noël et la saison (calculés à la date du jour) ---------------- */
  var auj = new Date(); auj.setHours(0, 0, 0, 0);
  var mois = auj.getMonth() + 1;
  var mq = /[?&]mois=(\d+)/.exec(location.search); if (mq) mois = Math.min(12, Math.max(1, +mq[1]));
  var noel = new Date(auj.getFullYear(), 11, 25), joursNoel = Math.round((noel - auj) / 864e5);
  var avantNoel = !mq && (mois === 11 || (mois === 12 && joursNoel > 0)) || (mq && (mois === 11 || mois === 12));
  if (mq && avantNoel && joursNoel < 0) joursNoel = mois === 11 ? 40 : 15;
  var noelTxt = avantNoel ? (joursNoel > 1 ? 'Noël dans ' + joursNoel + ' jours' : joursNoel === 1 ? 'Noël demain' : 'Noël aujourd’hui') : '';
  var SAISON = {
    1: ['Janvier', 'la bonne résolution', 'Un créneau par semaine pour faire quelque chose de ses mains : c’est le bon moment pour commencer les cours.'],
    2: ['Février', 'à deux, pour changer', 'Une découverte du tour à deux, plutôt qu’un dîner de plus.'],
    3: ['Mars', 'les stages de printemps', 'Les journées rallongent, la terre aussi a envie de sortir : quelques jours pour aller plus loin.'],
    4: ['Avril', 'les vacances de printemps', 'Pour les enfants comme pour les grands, des ateliers pendant les vacances.'],
    5: ['Mai', 'la fête des mères', 'Un bon cadeau qui ne finira pas dans un tiroir : une séance au tour, à son prénom.'],
    6: ['Juin', 'la fête des pères', 'Et les derniers cours avant l’été, pour finir les pièces commencées.'],
    7: ['Juillet', 'les stages d’été', 'Quelques jours d’affilée, les mains dans la terre et la tête ailleurs.'],
    8: ['Août', 'la terre au frais', 'Pendant que d’autres sont à la plage, l’atelier reste un endroit calme.'],
    9: ['Septembre', 'la rentrée des cours', 'C’est le moment de choisir son créneau à l’année.'],
    10: ['Octobre', 'la Toussaint', 'Des ateliers pour les enfants pendant les vacances, et les bons cadeaux qui se préparent.'],
    11: ['Novembre', 'on prépare Noël', 'Le bon cadeau s’écrit au prénom de la personne, et c’est elle qui choisit sa date.'],
    12: ['Décembre', 'la saison des bons cadeaux', 'Une séance au tour, offerte au prénom de la personne : elle choisit sa date.']
  }[mois];

  /* ---------------- la pièce du visiteur (gardée sur son appareil) ---------------- */
  var S3 = window.Scene3D || { ok: false };
  var CLE = 'tour3d:' + (F.slug || nom);
  var EMAIL_DEF = { lin: 'etain', celadon: 'celadon', cobalt: 'cobalt', ocre: 'ocre', tenmoku: 'tenmoku' }[H.getAttribute('data-palette')] || 'celadon';
  var garde = null; try { garde = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (x) { garde = null; }
  var FORMES = S3.FORMES || {};
  var formeVisee = garde && garde.f ? garde.f : (FORMES.vase ? S3.copie(FORMES.vase) : null);
  var formeVis = formeVisee ? S3.copie(formeVisee) : null;
  var emailChoisi = garde && garde.em ? garde.em : EMAIL_DEF;
  var trempe = garde && garde.tr != null ? garde.tr : 0.16;
  var aTourne = !!(garde && garde.f);
  function garder() { try { localStorage.setItem(CLE, JSON.stringify({ f: formeVisee, em: emailChoisi, tr: trempe })); } catch (x) {} }
  var NOMS_EMAUX = { celadon: 'céladon', cobalt: 'bleu de cobalt', etain: 'blanc d’étain', ocre: 'ocre', tenmoku: 'tenmoku' };
  var COUL_EMAUX = { celadon: ['#b3c9b2', '#5b8a78', '#dfe5da'], cobalt: ['#5b78b6', '#1a2a6c', '#d8dbe4'], etain: ['#d9cdb8', '#f2eee6', '#f1ede6'], ocre: ['#dba45a', '#8a521f', '#ecdcc0'], tenmoku: ['#93522a', '#1c1311', '#cbbcab'] };
  function decrire(f) {
    if (!S3.nommer || !f) return { nom: 'un vase', h: 21, d: 15 };
    return S3.nommer(f);
  }

  /* ---------------- les textes du métier ---------------- */
  var OFFRES = {
    decouverte: ['La découverte', 'Une première séance pour essayer le tour, seul ou à deux. On repart avec l’envie, et les pièces se récupèrent cuites quelques semaines plus tard.', 'Ici, la durée et le tarif'],
    cours: ['Les cours à l’année', 'Un créneau par semaine, en petit groupe. D’un cours à l’autre on apprend à centrer, monter, tournasser, émailler.', 'Ici, vos créneaux et vos tarifs'],
    stages: ['Les stages', 'Un week-end ou quelques jours d’affilée pour aller plus loin : une série de bols, un service, une technique d’émail.', 'Ici, vos prochaines dates'],
    enfants: ['Les enfants', 'Modelage et premiers pas au tour, de la terre jusqu’aux coudes. Pendant l’année ou pendant les vacances.', 'Ici, les âges et les horaires'],
    evenements: ['Les anniversaires et les groupes', 'Un anniversaire, un enterrement de vie, une équipe : l’atelier se réserve le temps d’une séance.', 'Ici, vos formules de groupe'],
    boutique: ['Les pièces de l’atelier', 'Bols, tasses, vases : des pièces uniques, tournées et émaillées ici, à voir et à emporter sur place.', 'Ici, vos pièces disponibles'],
    'bons-cadeaux': ['Le bon cadeau', 'Une séance offerte, écrite au prénom de la personne. C’est elle qui choisit sa date.', 'Ici, vos bons et leurs tarifs']
  };
  var offres = spe.length ? spe.filter(function (s) { return OFFRES[s]; }) : ['decouverte', 'cours', 'bons-cadeaux'];
  var QUOI = [['decouverte', 'une découverte du tour'], ['cours', 'des cours à l’année'], ['stage', 'un stage'], ['enfant', 'un atelier pour enfant'], ['cadeau', 'un bon cadeau']];

  /* ================= la page ================= */
  var pages = [['terre', 'La terre'], ['tourner', 'Tourner'], ['feu', 'Le feu'], ['atelier', 'L’atelier'], ['offrir', 'Offrir'], ['venir', 'Venir']];
  var silh = '<svg class="silh" viewBox="-40 -100 80 104" aria-hidden="true"><path d=""/></svg>';
  var navL = pages.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var html = '';
  html += '<div class="apercu">Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</div>';
  html += '<header class="tete"><a class="marque" href="#terre">' + e(nom) + '</a><nav class="nav" aria-label="Pages">' + navL + '</nav>' +
    '<div class="tete-d"><a class="mapiece" href="#venir" aria-label="Ma pièce, jusqu’à la demande">' + silh + '<span>Ma pièce</span></a>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<button class="menu-bt" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>';
  html += '<nav id="menu" class="menu" aria-label="Menu" hidden><div class="menu-in">' + pages.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '"><span>' + p[1] + '</span></a>'; }).join('') +
    '<div class="menu-bas">' + (tel ? '<a class="bt" href="tel:' + telUrl(tel) + '">' + e(telFr(tel)) + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div></nav>';
  html += '<div class="scene-fond" aria-hidden="true"><canvas id="scene"></canvas><div class="repli"></div><div class="voile"></div><div class="grain"></div></div>';
  html += '<div class="zone-terre" aria-hidden="true"></div><div class="indice" aria-hidden="true">Tirez la terre</div><div class="etiquette" aria-hidden="true">Votre pièce</div>';
  html += '<main id="contenu">';

  /* ---- La terre ---- */
  var hero = photo('heros', true);
  var noelChip = avantNoel ? '<a class="noel" href="#offrir"><span>' + noelTxt + '</span> · offrir une séance au tour</a>' : '';
  html += '<section class="page" id="p-terre" data-page="terre">' +
    '<div class="temps heros" data-plan="arrivee"><div class="heros-in">' +
    '<p class="sur">' + e(metier) + ' à ' + e(ville) + '</p>' +
    '<h1 class="titre-nom">' + e(nom) + '</h1>' +
    '<p class="chapeau">' + nb('Tournage, modelage, émaillage : venez sentir la terre tourner sous vos mains.') + '</p>' +
    '<div class="bts"><a class="bt plein" href="#venir">Réserver une séance</a><a class="bt" href="#tourner">Tourner ma pièce</a></div>' + noelChip +
    '</div><p class="defile" aria-hidden="true">Faites défiler : la terre monte</p></div>' +
    feuille('centrer', 'Un kilo de grès', 'D’abord, <em>centrer.</em>', 'La motte est jetée au milieu de la girelle, les mains mouillées l’enserrent. Tant qu’elle n’est pas centrée, elle danse sous les doigts ; quand elle l’est, elle paraît immobile alors qu’elle tourne. C’est le premier geste, et le plus long à apprendre.', photo('centrer', true), 'Les mains, la terre, l’eau') +
    feuille('ouvrir', 'Les pouces', 'Puis <em>ouvrir.</em>', 'Les pouces s’enfoncent au centre et descendent jusqu’à laisser un fond d’un bon centimètre, puis ils écartent la terre. La pièce a maintenant un dedans.', null) +
    feuille('monter', 'Trois passes', 'Monter <em>la paroi.</em>', 'Une main dedans, une main dehors, on pince doucement et on remonte. La terre gagne en hauteur ce qu’elle perd en épaisseur. Les stries qu’on voit, ce sont les doigts.', photo('monter', true), 'Monter la paroi') +
    feuille('bol', 'Une forme', 'Un <em>bol</em>…', 'On ouvre la paroi vers l’extérieur, d’un geste lent et régulier, puis on reprend la lèvre avec une peau de chamois.', null) +
    feuille('vase', 'Ou une autre', '…ou un <em>vase.</em>', 'On resserre le col en entourant la terre des deux mains. En cours, on commence presque toujours par des cylindres et des bols : le vase vient après.', null, '', '<a class="bt plein" href="#tourner">À vous : tournez votre pièce</a>') +
    bandeAtelier() + bandeOffres() + bandeSaison() +
    '</section>';

  /* ---- Tourner ---- */
  html += '<section class="page" id="p-tourner" data-page="tourner" hidden>' +
    '<div class="temps jeu" data-plan="tour"><div class="feuille"><div class="f-in">' +
    '<p class="sur">À vous</p><h2 class="grand">Votre forme, <em>du bout des doigts.</em></h2>' +
    '<p class="aide">' + nb('Posez le doigt ou la souris sur la terre et tirez : vers l’extérieur elle s’évase, vers l’axe elle se resserre. Prise par le haut, elle monte.') + '</p>' +
    '<div class="gestes" role="group" aria-label="Façonner la pièce">' +
    [['haut', 'Monter'], ['bas', 'Baisser'], ['evaser', 'Évaser'], ['serrer', 'Resserrer'], ['col', 'Un col'], ['panse', 'Une panse']].map(function (g) { return '<button type="button" data-g="' + g[0] + '">' + g[1] + '</button>'; }).join('') +
    '</div><p class="depart">Partir d’' + [['bol', 'un bol'], ['tasse', 'une tasse'], ['vase', 'un vase'], ['jarre', 'une jarre']].map(function (g) { return '<button type="button" class="lien" data-depart="' + g[0] + '">' + g[1] + '</button>'; }).join(', ') + ', ou <button type="button" class="lien" data-depart="cylindre">d’un cylindre</button>.</p>' +
    '<p class="lecture" aria-live="polite"><span class="l-nom">un vase</span><span class="l-mes"></span></p>' +
    '<div class="bts"><button class="bt plein" type="button" data-garder>Garder cette pièce</button><a class="bt" href="#feu">L’émailler</a></div>' +
    '<div class="repli-jeu" aria-hidden="true"><svg viewBox="-60 -110 120 116"><path d=""/></svg></div>' +
    '</div></div></div>' +
    bandeSeance() + bandeFormules() + bandeQuestions() +
    '</section>';

  /* ---- Le feu ---- */
  var emauxBt = Object.keys(NOMS_EMAUX).map(function (k) {
    var c = COUL_EMAUX[k];
    return '<button type="button" class="emx" data-em="' + k + '" aria-pressed="false" style="--e1:' + c[0] + ';--e2:' + c[1] + '"><i></i><span>' + cap(NOMS_EMAUX[k]) + '</span></button>';
  }).join('');
  html += '<section class="page" id="p-feu" data-page="feu" hidden>' +
    feuille('secher', 'Quelques jours', '<em>Sécher.</em>', 'La pièce repose sur une planche, à l’abri des courants d’air. La terre pâlit, devient mate et dure : elle rend son eau, et elle rétrécit un peu. Ferme comme du cuir, on la retourne pour tournasser le pied.', photo('secher', true), 'Les pièces qui sèchent') +
    '<div class="temps" data-plan="emailler"><div class="feuille"><div class="f-in">' +
    '<p class="sur">Du verre en poudre</p><h2 class="grand">Choisir <em>l’émail.</em></h2>' +
    '<p>' + nb('Un émail, c’est du verre en poudre délayé dans l’eau. Cru, il est pâle et poudreux : sa couleur n’apparaît qu’au feu. On trempe la pièce d’un geste ; ce qui coule fera des coulures.') + '</p>' +
    '<div class="emaux" role="group" aria-label="L’émail de votre pièce">' + emauxBt + '</div>' +
    '<p class="trempe">Tremper <button type="button" class="lien" data-tr="0.06">jusqu’au pied</button> ou <button type="button" class="lien" data-tr="0.38">aux deux tiers</button></p>' +
    '</div></div></div>' +
    '<div class="temps four" data-plan="cuire"><div class="feuille"><div class="f-in">' +
    '<p class="sur">Deux cuissons</p><h2 class="grand"><em>Cuire.</em></h2><p class="temp" aria-hidden="true"><b>20</b> °C</p>' +
    '<p>' + nb('Le biscuit d’abord, vers 980 °C : la terre durcit sans fondre. Puis la cuisson d’émail, jusqu’à 1 280 °C pour le grès : l’émail fond et devient du verre. Le four monte pendant des heures, et on attend qu’il refroidisse avant d’ouvrir.') + '</p>' +
    '</div></div></div>' +
    '<div class="temps" data-plan="defourner"><div class="feuille"><div class="f-in">' +
    '<p class="sur">Le moment qu’on attend</p><h2 class="grand">Ouvrir <em>le four.</em></h2>' +
    '<p>' + nb('La couleur est là, et elle n’est jamais tout à fait celle qu’on imaginait. C’est ce qui rend la céramique si attachante.') + '</p>' +
    '<p class="ma-piece-txt"></p><div class="bts"><a class="bt plein" href="#atelier">La poser sur l’étagère</a></div>' +
    '</div></div></div>' +
    bandeEmaux() +
    '</section>';

  /* ---- L'atelier ---- */
  html += '<section class="page" id="p-atelier" data-page="atelier" hidden>' +
    feuille('etagere', 'Cuite deux fois', 'Sur <em>l’étagère.</em>', 'Votre pièce attend avec les autres. Chacune a été tournée, séchée, tournassée, émaillée et cuite deux fois : il faut souvent plusieurs semaines entre le premier geste et la pièce finie.', null) +
    bandeImages() + bandeQui() + bandeOu() +
    '</section>';

  /* ---- Offrir ---- */
  html += '<section class="page" id="p-offrir" data-page="offrir" hidden>' +
    '<div class="temps" data-plan="offrir"><div class="feuille"><div class="f-in">' +
    (avantNoel ? '<p class="compte"><span>' + noelTxt + '</span></p>' : '') +
    '<p class="sur">Bon cadeau</p><h2 class="grand">De la terre, <em>en cadeau.</em></h2>' +
    '<p>' + nb('Une séance au tour, un cours, un stage : le bon s’écrit au prénom de la personne, et c’est elle qui choisit sa date. Rien à emballer, tout à raconter.') + '</p>' +
    '<div class="bts"><a class="bt plein" href="#bon" data-va="bon">Écrire le bon</a></div>' +
    '</div></div></div>' +
    bandeBon() + bandeGroupes() +
    '</section>';

  /* ---- Venir ---- */
  html += '<section class="page" id="p-venir" data-page="venir" hidden>' +
    '<div class="temps" data-plan="venir"><div class="feuille"><div class="f-in">' +
    '<p class="sur">' + e(ville) + '</p><h2 class="grand">Réserver <em>une séance.</em></h2>' +
    '<p>' + nb('Une découverte, des cours, un stage ou un bon cadeau : choisissez, et l’atelier vous répond pour fixer la date.') + '</p>' +
    '<p class="ma-piece-txt"></p><div class="bts"><a class="bt plein" href="#demande" data-va="demande">Écrire ma demande</a></div>' +
    '</div></div></div>' +
    bandeDemande() + bandeCoord() +
    '</section>';

  html += '</main>';
  html += pied();
  html += '<div class="plaque" aria-hidden="true"><div class="plaque-in"><p class="plaque-t"></p><p class="plaque-n">' + e(nom) + '</p></div></div>';
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture')) html += '<div class="ouv" id="ouv" aria-hidden="true"></div>';
  B.insertAdjacentHTML('beforeend', html);

  /* ---------------- gabarits ---------------- */
  function feuille(plan, sur, titre, texte, ph, legende, bts) {
    return '<div class="temps" data-plan="' + plan + '"><div class="feuille' + (ph ? ' a-photo' : '') + '"><div class="f-in">' +
      '<p class="sur">' + e(sur) + '</p><h2 class="grand">' + nb(titre) + '</h2><p>' + nb(texte) + '</p>' + (bts ? '<div class="bts">' + bts + '</div>' : '') + '</div>' +
      (ph ? fig(ph, 'f-ph', legende) : '') + '</div></div>';
  }
  function bandeAtelier() {
    var desc = F.description ? '<blockquote class="mots-pro"><p>« ' + e(F.description) + ' »</p><footer>' + (prenom ? e(prenom) + ', ' : '') + e(nom) + '</footer></blockquote>'
      : '<div class="a-remplir"><p class="etiq">Ici, vos mots</p><p>' + nb('Depuis quand vous tournez, la terre que vous aimez, ce que vous avez envie de transmettre : quelques lignes qui vous ressemblent.') + '</p></div>';
    var p1 = photoPro('atelier1'), p2 = photoPro('atelier2', true), p3 = photoPro('atelier3', true);
    return '<section class="bande b-atelier"><div class="b-in">' +
      '<div class="ba-txt"><p class="sur">L’atelier</p><h2 class="grand">' + (prenom ? nb('Chez ' + e(prenom) + ', <em>à ' + e(ville) + '.</em>') : nb('Un atelier <em>à ' + e(ville) + '.</em>')) + '</h2>' + desc +
      (F.creation ? '<p class="depuis">Ouvert en ' + e(F.creation) + '</p>' : '') + '</div>' +
      '<div class="ba-ph">' + fig(p1, 'p1', 'L’atelier') + fig(p2, 'p2', 'Le travail au tour') + fig(p3, 'p3', 'Les pièces') + '</div>' +
      '</div>' + (p1 && !p1.pro ? '<p class="illus">Photos d’illustration, à remplacer par les vôtres.</p>' : '') + '</section>';
  }
  function bandeOffres() {
    var lignes = offres.map(function (k, i) {
      var o = OFFRES[k], p = photo('o_' + k, true);
      return '<li class="of"><a href="#venir" data-quoi="' + (k === 'stages' ? 'stage' : k === 'enfants' ? 'enfant' : k === 'bons-cadeaux' ? 'cadeau' : k === 'boutique' || k === 'evenements' ? 'decouverte' : k) + '">' +
        '<span class="of-n">' + nb(o[0]) + '</span><span class="of-t">' + nb(o[1]) + '</span><span class="of-e">' + e(o[2]) + '</span>' +
        (p ? '<span class="of-ph" aria-hidden="true"><img src="' + p.src + '" alt="" loading="lazy"></span>' : '') + '</a></li>';
    }).join('');
    if (!spe.length) lignes += '<li class="of vide"><span class="of-n">Ici, vos autres propositions</span><span class="of-t">' + nb('Modelage, cours particuliers, ateliers en entreprise : tout ce que vous proposez prend sa place ici.') + '</span></li>';
    return '<section class="bande b-offres"><div class="b-in"><p class="sur">Ce que propose l’atelier</p><h2 class="grand">Les mains <em>dans la terre.</em></h2><ul class="offres">' + lignes + '</ul></div></section>';
  }
  function bandeSaison() {
    var p = photo(avantNoel ? 'cadeau' : 'saison', true);
    return '<section class="bande b-saison"><div class="b-in"><div class="bs-txt"><p class="sur">En ce moment</p><h2 class="grand">' + SAISON[0] + ', <em>' + e(SAISON[1]) + '.</em></h2><p>' + nb(SAISON[2]) + '</p>' +
      (avantNoel ? '<p class="compte"><span>' + noelTxt + '</span></p>' : '') + '<div class="bts"><a class="bt plein" href="#offrir">Offrir une séance</a></div></div>' + fig(p, 'bs-ph', 'Un cadeau') + '</div></section>';
  }
  function bandeSeance() {
    var M = [['En arrivant', 'Un tablier, les ongles courts, des vêtements qui ne craignent rien. On pétrit sa terre pour en chasser l’air, on fait ses boules.', 'seance0'],
      ['Au tour', 'On s’assoit, on mouille, on centre. Les premières pièces s’affaissent souvent : c’est normal, et c’est comme ça qu’on apprend.', 'seance1'],
      ['Avant de partir', 'Les pièces réussies restent à l’atelier, sur une planche, avec votre nom. Les autres retournent à la terre.', 'seance2'],
      ['Quelques semaines plus tard', 'Séchées, tournassées, émaillées, cuites deux fois : vos pièces vous attendent. Vous buvez votre premier café dans votre bol.', 'seance3']];
    return '<section class="bande b-seance"><div class="b-in"><p class="sur">Une séance, concrètement</p><h2 class="grand">Ce qui se passe <em>à l’atelier.</em></h2><div class="journal">' +
      M.map(function (m, i) { return '<article class="moment' + (i % 2 ? ' inv' : '') + '">' + fig(photo(m[2], true), 'm-ph', m[0]) + '<div><h3>' + e(m[0]) + '</h3><p>' + nb(m[1]) + '</p></div></article>'; }).join('') +
      '</div></div></section>';
  }
  function bandeFormules() {
    var cols = [['La découverte', 'Pour essayer, seul ou à deux, sans rien savoir.'], ['Les cours', 'Pour apprendre vraiment, à son rythme, toute l’année.'], ['Les stages', 'Pour aller plus loin en quelques jours.']];
    if (spe.indexOf('enfants') >= 0) cols.push(['Les enfants', 'Pour modeler, tourner, salir ses manches.']);
    return '<section class="bande b-formules"><div class="b-in"><p class="sur">Cours, stage ou découverte</p><h2 class="grand">Trouver <em>sa formule.</em></h2><div class="formules">' +
      cols.map(function (c) { return '<div class="fo"><h3>' + e(c[0]) + '</h3><p>' + nb(c[1]) + '</p><p class="etiq">Ici, la durée et le tarif</p></div>'; }).join('') +
      '</div></div></section>';
  }
  function bandeQuestions() {
    var Q = [['Faut-il savoir dessiner, ou être doué de ses mains ?', 'Non. Le tour s’apprend en le pratiquant, et tout le monde rate ses premières pièces.'],
      ['Combien de pièces ramène-t-on ?', 'Cela dépend de la séance et de la terre : on garde celles qui tiennent debout, et on choisit celles qu’on émaille.'],
      ['Quand récupère-t-on ses pièces ?', 'Il faut le temps du séchage et de deux cuissons : souvent quelques semaines. L’atelier vous prévient quand elles sont prêtes.'],
      ['Les enfants peuvent-ils venir ?', 'Ici, l’âge à partir duquel vos ateliers accueillent les enfants, et s’ils viennent seuls ou accompagnés.'],
      ['Que faut-il apporter ?', 'Des vêtements qui ne craignent rien et des ongles courts. La terre, les outils et le tablier sont à l’atelier.'],
      ['Est-ce que la terre tache ?', 'Elle part à l’eau. Les vêtements passent en machine, les mains se lavent au seau à l’atelier.']];
    return '<section class="bande b-questions"><div class="b-in"><p class="sur">Les questions qu’on pose</p><h2 class="grand">Avant <em>de venir.</em></h2><div class="questions">' +
      Q.map(function (q) { return '<details><summary>' + nb(q[0]) + '</summary><p>' + nb(q[1]) + '</p></details>'; }).join('') + '</div></div></section>';
  }
  function bandeEmaux() {
    return '<section class="bande b-emaux"><div class="b-in"><div class="be-txt"><p class="sur">Le nuancier</p><h2 class="grand">Les émaux <em>de l’atelier.</em></h2>' +
      '<p>' + nb('Chaque atelier a ses émaux, souvent préparés sur place, et ses tessons d’essai accrochés au mur. Les cinq de cette page sont des classiques ; les vôtres prendront leur place, avec leurs vrais noms et des photos de vraies pièces.') + '</p>' +
      '<div class="a-remplir"><p class="etiq">Ici, vos émaux</p></div></div>' +
      '<div class="be-ph">' + fig(photo('email_a', true), 'e1', 'Un émail') + fig(photo('email_b', true), 'e2', 'L’émaillage') + fig(photo('four', true), 'e3', 'Le four') + '</div></div></section>';
  }
  function bandeImages() {
    var ps = [photoPro('i1'), photoPro('i2', true), photoPro('i3', true), photoPro('i4', true), photoPro('i5', true)];
    var illus = ps.some(function (p) { return p && !p.pro; });
    return '<section class="bande b-images"><div class="b-in"><p class="sur">L’atelier en images</p><h2 class="grand">La terre, <em>le bois, la lumière.</em></h2><div class="mosaique">' +
      ps.map(function (p, i) { return fig(p, 'mo mo' + i, 'L’atelier'); }).join('') + '</div>' + (illus ? '<p class="illus">Photos d’illustration, à remplacer par les vôtres.</p>' : '') + '</div></section>';
  }
  function bandeQui() {
    var qui = prenom ? e(prenom) : 'Ici, votre prénom';
    return '<section class="bande b-qui"><div class="b-in"><div class="portrait a-remplir"><p class="etiq">Ici, votre portrait</p><p>Au tour, les mains dans la terre : la photo qui donne envie de venir.</p></div>' +
      '<div class="qui-txt"><p class="sur">Qui tourne ici</p><h2 class="grand">' + qui + (prenom ? '<em>, ' + (fem ? 'potière' : masc ? 'potier' : 'à l’atelier') + '.</em>' : '') + '</h2>' +
      (F.description ? '<p>' + nb(e(F.description)) + '</p>' : '<p class="a-remplir-l">' + nb('Ici, votre parcours : comment vous êtes venu' + (fem ? 'e' : '') + ' à la terre, où vous avez appris, ce que vous aimez tourner.') + '</p>') +
      '</div></div></section>';
  }
  function bandeOu() {
    var com = (F.communes || []).slice(0, 8);
    return '<section class="bande b-ou"><div class="b-in"><p class="sur">Où</p><h2 class="grand">' + e(nom) + ' <em>à ' + e(ville) + '.</em></h2>' +
      (com.length ? '<p>' + nb('On vient aussi de ' + com.map(e).join(', ').replace(/, ([^,]*)$/, ' et $1') + '.') + '</p>' : '') +
      '<div class="ou-g"><div class="a-remplir"><p class="etiq">Ici, l’adresse et l’accès</p></div><div class="a-remplir"><p class="etiq">Ici, les horaires d’ouverture</p></div></div></div></section>';
  }
  function bandeBon() {
    var quoi = [['une découverte du tour', 'Une découverte du tour'], ['une découverte à deux', 'Une découverte à deux'], ['un cours', 'Un cours'], ['un stage', 'Un stage'], ['un atelier pour enfant', 'Un atelier enfant']];
    return '<section class="bande b-bon" id="bon"><div class="b-in"><div class="bon-f"><p class="sur">Le bon cadeau</p><h2 class="grand">Écrire <em>le bon.</em></h2>' +
      '<label class="champ"><span>Pour</span><input type="text" id="bon-pour" maxlength="30" placeholder="son prénom" autocomplete="off"></label>' +
      '<div class="choix" role="group" aria-label="Ce que vous offrez">' + quoi.map(function (q, i) { return '<button type="button" data-bon="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      '<label class="champ"><span>De la part de</span><input type="text" id="bon-de" maxlength="30" placeholder="votre prénom" autocomplete="off"></label>' +
      '<div class="bts">' + (mobile ? '<a class="bt plein" id="bon-sms" href="#">Demander ce bon par SMS</a>' : '') + (F.mail ? '<a class="bt' + (mobile ? '' : ' plein') + '" id="bon-mail" href="#">Par mail</a>' : '') + (!mobile && !F.mail && tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">Appeler l’atelier</a>' : '') + '</div></div>' +
      '<div class="carte" aria-live="polite"><div class="carte-in">' + (avantNoel ? '<p class="c-noel">' + noelTxt + '</p>' : '') +
      '<p class="c-bon">Bon pour</p><p class="c-quoi">une découverte du tour</p><p class="c-pour">offert à <b>…</b></p><p class="c-de"></p>' +
      '<div class="c-pied"><span class="c-nom">' + e(nom) + '<small>' + e(ville) + '</small></span><svg class="c-silh" viewBox="-40 -100 80 104" aria-hidden="true"><path d=""/></svg></div>' +
      '<p class="c-date">La date se choisit avec l’atelier.</p></div></div></div></section>';
  }
  function bandeGroupes() {
    return '<section class="bande b-groupes"><div class="b-in">' + fig(photo('groupe', true), 'g-ph', 'Un atelier en groupe') + '<div><p class="sur">À plusieurs</p><h2 class="grand">Les anniversaires <em>et les groupes.</em></h2>' +
      '<p>' + nb('Un anniversaire d’enfants, un enterrement de vie, une équipe qui veut faire autre chose qu’un séminaire : l’atelier peut se réserver le temps d’une séance.') + '</p><p class="etiq">Ici, vos formules de groupe</p></div></div></section>';
  }
  function bandeDemande() {
    return '<section class="bande b-demande" id="demande"><div class="b-in"><div class="dm-f"><p class="sur">Ma demande</p><h2 class="grand">Je voudrais…</h2>' +
      '<div class="choix" role="group" aria-label="Ce que vous voudriez">' + QUOI.map(function (q, i) { return '<button type="button" data-quoi="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + cap(q[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="ligne-champ"><span>Pour</span><div class="compteur"><button type="button" data-n="-1" aria-label="Une personne de moins">−</button><b id="dm-n">1</b><button type="button" data-n="1" aria-label="Une personne de plus">+</button></div><span id="dm-pers">personne</span></div>' +
      '<div class="choix petit" role="group" aria-label="Pour qui">' + [['adulte', 'Adultes'], ['enfant', 'Enfants'], ['mixte', 'Petits et grands']].map(function (q, i) { return '<button type="button" data-public="' + q[0] + '" aria-pressed="' + (i === 0) + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      '<div class="choix petit" role="group" aria-label="Quand">' + [['semaine', 'En semaine'], ['weekend', 'Le week-end'], ['vacances', 'Pendant les vacances'], ['peuimporte', 'Peu importe']].map(function (q, i) { return '<button type="button" data-quand="' + q[0] + '" aria-pressed="' + (i === 3) + '">' + q[1] + '</button>'; }).join('') + '</div>' +
      '<label class="coche"><input type="checkbox" id="dm-piece" checked> <span>Joindre ma pièce</span></label>' +
      '<label class="champ"><span>Votre prénom</span><input type="text" id="dm-prenom" maxlength="30" autocomplete="given-name" placeholder="pour signer"></label></div>' +
      '<div class="dm-msg"><div class="msg-tete">' + silh + '<span>' + (mobile ? 'Votre SMS à ' + e(nom) : 'Votre message à ' + e(nom)) + '</span></div><p class="msg" id="dm-msg"></p>' +
      '<div class="bts">' + (mobile ? '<a class="bt plein" id="dm-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (mobile ? '' : ' plein') + '" id="dm-mail" href="#">Par mail</a>' : '') +
      (tel ? '<a class="bt" href="tel:' + telUrl(tel) + '">Appeler</a>' : '') + '<button class="bt" type="button" id="dm-copier">Copier</button></div>' +
      '<p class="note">Le message s’ouvre dans votre téléphone, prêt à partir.</p></div></div></section>';
  }
  function bandeCoord() {
    var l = [];
    if (tel) l.push('<a href="tel:' + telUrl(tel) + '"><span>Téléphone</span>' + e(telFr(tel)) + '</a>');
    if (F.mail) l.push('<a href="mailto:' + e(F.mail) + '"><span>Mail</span>' + e(F.mail) + '</a>');
    if (F.instagram) l.push('<a href="' + e(/^http/.test(F.instagram) ? F.instagram : 'https://instagram.com/' + F.instagram.replace('@', '')) + '" target="_blank" rel="noopener"><span>Instagram</span>' + e(F.instagram) + '</a>');
    if (F.facebook) l.push('<a href="' + e(F.facebook) + '" target="_blank" rel="noopener"><span>Facebook</span>La page de l’atelier</a>');
    l.push('<p><span>Ville</span>' + e(ville) + (F.cp ? ' (' + e(F.cp) + ')' : '') + '</p>');
    return '<section class="bande b-coord"><div class="b-in"><p class="sur">Coordonnées</p><h2 class="grand">' + e(nom) + '</h2><div class="coord">' + l.join('') +
      '<div class="a-remplir"><p class="etiq">Ici, l’adresse et les horaires</p></div></div></div></section>';
  }
  function pied() {
    var cr = (F.credits || []).map(function (c) { return e(String(c).trim()); }).join(', ');
    return '<footer class="pied"><div class="pied-in">' +
      '<div class="pi-nom"><p class="grand">' + e(nom) + '</p><p>' + e(metier) + ' à ' + e(ville) + (tel ? ' · <a href="tel:' + telUrl(tel) + '">' + e(telFr(tel)) + '</a>' : '') + '</p></div>' +
      '<nav class="pi-nav" aria-label="Pages">' + navL + '</nav>' +
      '<div class="pi-plus"><p>' + nb('Ce site peut avoir autant de pages que vous voulez, par exemple :') + '</p><ul><li>les tarifs</li><li>le calendrier des stages</li><li>la boutique des pièces</li><li>les cours particuliers</li><li>les ateliers en entreprise</li><li>la presse</li></ul></div>' +
      '</div><div class="pi-bas"><p class="credits">' + (cr ? 'Photos : ' + cr + ' (Pexels). ' : '') + 'La pièce, le tour, le four et l’étagère sont calculés en 3D en direct.</p>' +
      '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites pour les artisans et les indépendants</small></span></a>' +
      '<p class="rep">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  }
  /* ================= la scène ================= */
  var canvas = $('#scene');
  var petit = Math.min(innerWidth, innerHeight) < 700 || /Mobi|Android/i.test(navigator.userAgent);
  var a3d = false;
  try { a3d = !!(S3.init && !/[?&]sans3d/.test(location.search) && S3.init(canvas, { palette: H.getAttribute('data-palette'), mobile: petit })); } catch (x) { a3d = false; }
  H.classList.add(a3d ? 'avec3d' : 'sans3d');
  if (!a3d) { var rp = photo('heros'); if (rp) $('.repli').style.backgroundImage = 'url(' + rp.src + ')'; }
  if (a3d) { S3.email(emailChoisi); }
  var dispo = (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
  var coteScene = dispo === 'c' ? -1 : 1; // 1 : la pièce à droite, le texte à gauche
  if (a3d) S3.cote(coteScene);

  /* Les plans : chacun renvoie l'état de la scène pour une avancée q (0 à 1) dans le plan */
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function dimVis() { var f = formeVis || FORMES.vase; return f ? f.H : 4; }
  var PLANS = {
    arrivee: function () { return { forme: 'motte', spin: 0.55, lumpy: 0.12, wobble: 0.14, az: 0.55, el: 0.3, dist: 14.5, ty: 1.0, sun: 0.05 }; },
    centrer: function () { return { forme: 'centre', spin: 0.95, az: 0.35, el: 0.3, dist: 12.5, ty: 1.3, sun: 0.1 }; },
    ouvrir: function () { return { forme: 'ouvert', spin: 0.95, az: 0.2, el: 0.78, dist: 10.5, ty: 0.7, sun: 0.12 }; },
    monter: function () { return { forme: 'cylindre', spin: 0.95, az: 0.32, el: 0.2, dist: 13, ty: 1.7, sun: 0.15 }; },
    bol: function () { return { forme: 'bol', spin: 0.6, az: 0.15, el: 0.52, dist: 11.5, ty: 0.8, sun: 0.18 }; },
    vase: function () { return { forme: 'vase', spin: 0.42, az: 0.45, el: 0.16, dist: 15, ty: 2.1, sun: 0.2 }; },
    tour: function () { var h = dimVis(); return { forme: 'visiteur', spin: 0.85, az: 0.3, el: 0.2, dist: 10.5 + h * 1.15, ty: 0.3 + h * 0.48, sun: 0.15 }; },
    secher: function (q) { var h = dimVis(); return { forme: 'visiteur', spin: 0, wet: 1 - sm(0.05, 0.75, q), az: 0.3 + 0.6 * q, el: 0.22, dist: 10 + h * 1.2, ty: 0.3 + h * 0.48, sun: 0.3 + 0.35 * q, shrink: 0.5 * q, dust: 1 }; },
    emailler: function () { var h = dimVis(); return { forme: 'visiteur', wet: 0, glaze: 1, az: 0.95, el: 0.24, dist: 10 + h * 1.15, ty: 0.3 + h * 0.48, sun: 0.6, shrink: 0.5 }; },
    cuire: function (q) { var h = dimVis(), ch = sm(0.0, 0.62, q); return { forme: 'visiteur', decor: 'four', wet: 0, glaze: 1, heat: ch, fired: sm(0.45, 0.7, q), az: 0.15 - 0.2 * q, el: 0.26, dist: 10.5 + h * 1.2, ty: 0.3 + h * 0.5, shrink: 0.5 + 0.5 * sm(0.4, 0.7, q), expo: 1 - 0.25 * ch, _temp: q }; },
    defourner: function () { var h = dimVis(); return { forme: 'visiteur', decor: 'four', wet: 0, glaze: 1, heat: 0, fired: 1, ouvert: 1, az: -0.1, el: 0.32, dist: 10 + h * 1.15, ty: 0.3 + h * 0.48, shrink: 1 }; },
    etagere: function (q) { return { forme: 'visiteur', decor: 'etagere', wet: 0, glaze: 1, fired: 1, shrink: 1, az: 0.12 - 0.25 * q, el: 0.13, dist: 18 - 3 * q, ty: 2.0, sun: 0.65 }; },
    offrir: function () { var h = dimVis(); return { forme: 'visiteur', decor: 'etagere', wet: 0, glaze: 1, fired: 1, shrink: 1, az: 0.5, el: 0.12, dist: 9.5 + h * 1.25, ty: 0.3 + h * 0.48, sun: 0.92 }; },
    venir: function () { var h = dimVis(); return { forme: 'visiteur', decor: 'etagere', wet: 0, glaze: 1, fired: 1, shrink: 1, az: -0.35, el: 0.3, dist: 10 + h * 1.2, ty: 0.3 + h * 0.45, sun: 0.8 }; }
  };
  var DEF = { az: 0.3, el: 0.25, dist: 13, ty: 1.6, fov: 30, spin: 0, wet: 1, glaze: 0, fired: 0, heat: 0, lumpy: 0, wobble: 0, decor: 'tour', dust: 1, sun: 0.15, shrink: 0, ouvert: 0, expo: 1, forme: 'motte' };
  var NUM = ['az', 'el', 'dist', 'ty', 'fov', 'spin', 'wet', 'glaze', 'fired', 'heat', 'lumpy', 'wobble', 'dust', 'sun', 'shrink', 'ouvert', 'expo'];
  function plan(nomPlan, q) { var p = PLANS[nomPlan] ? PLANS[nomPlan](q) : {}; var o = {}; for (var k in DEF) o[k] = DEF[k]; for (k in p) o[k] = p[k]; return o; }
  var fA = { r: [0, 0, 0, 0, 0, 0, 0, 0] }, fB = { r: [0, 0, 0, 0, 0, 0, 0, 0] }, fM = { r: [0, 0, 0, 0, 0, 0, 0, 0] };
  function formeDe(n) { return n === 'visiteur' ? (formeVis || FORMES.vase) : FORMES[n]; }

  /* repères des plans de la page affichée (mis en cache : rien n'est mesuré pendant le défilement) */
  var reperes = [], pageCourante = null, vh = innerHeight, vw = innerWidth, large = vw >= 900;
  function mesurer() {
    vh = innerHeight; vw = innerWidth; large = vw >= 900;
    reperes = [];
    if (!pageCourante) return;
    $$('.temps[data-plan]', pageCourante).forEach(function (el) {
      var r = el.getBoundingClientRect(), top = r.top + scrollY;
      var fe = $('.feuille', el), ft = fe ? fe.getBoundingClientRect().top + scrollY : top + r.height;
      reperes.push({ el: el, plan: el.getAttribute('data-plan'), top: top, h: r.height, a: top + Math.min(r.height, vh) * 0.5, ft: ft });
    });
    zoneVisible = pageCourante.id === 'p-tourner';
    if (a3d) S3.taille(vw, vh);
  }
  var tLisse = 0, tCible = 0, premiere = true;
  function position() {
    var c = (lenis ? lenis.scroll : scrollY) + vh * 0.5;
    if (!reperes.length) return 0;
    if (c <= reperes[0].a) return 0;
    for (var i = 0; i < reperes.length - 1; i++) {
      if (c < reperes[i + 1].a) return i + (c - reperes[i].a) / (reperes[i + 1].a - reperes[i].a);
    }
    var d = reperes[reperes.length - 1];
    return reperes.length - 1 + Math.min(0.999, Math.max(0, (c - d.a) / Math.max(d.h, vh)));
  }
  function etat(t) {
    var n = reperes.length;
    if (!n) return plan('arrivee', 0);
    var i = Math.min(n - 1, Math.floor(t)), q = t - i;
    var A = plan(reperes[i].plan, q);
    if (i === n - 1) { A.formeO = formeDe(A.forme); A.veil = 0; return A; }
    var Bp = plan(reperes[i + 1].plan, 0), w = sm(0.5, 0.97, q);
    var o = {};
    NUM.forEach(function (k) { o[k] = A[k] + (Bp[k] - A[k]) * w; });
    o.veil = 0;
    if (A.decor !== Bp.decor) { o.decor = w < 0.5 ? A.decor : Bp.decor; o.veil = sm(0.15, 0.5, w) * (1 - sm(0.5, 0.85, w)); }
    else o.decor = A.decor;
    o.formeO = S3.melange ? S3.melange(formeDe(A.forme), formeDe(Bp.forme), w, fM) : null;
    o._temp = A._temp != null && w < 0.5 ? A._temp : null;
    o.plan = w < 0.5 ? A.plan : Bp.plan;
    return o;
  }

  /* ================= navigation entre les pages ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0); }
  function allerA(el) { if (!el) return; var y = el.getBoundingClientRect().top + scrollY - 70; if (lenis) lenis.scrollTo(y, { duration: 1.3 }); else window.scrollTo(0, y); }
  var plaque = $('.plaque'), enCours = false;
  function nomPage(p) { for (var i = 0; i < pages.length; i++) if (pages[i][0] === p) return pages[i][1]; return ''; }
  function montrer(p, ancre) {
    var cible = $('#p-' + p);
    if (!cible) { cible = $('#p-terre'); p = 'terre'; }
    $$('.page').forEach(function (s) { s.hidden = s !== cible; });
    pageCourante = cible;
    $$('[data-p]').forEach(function (a) { if (a.getAttribute('data-p') === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    H.setAttribute('data-page', p);
    enHaut();
    mesurer();
    premiere = true;
    reveler();
    majPiece();
    if (ancre) setTimeout(function () { allerA($('#' + ancre)); }, 60);
  }
  function aller(p, ancre) {
    if (enCours) return;
    fermerMenu();
    if (pageCourante && pageCourante.id === 'p-' + p) { if (ancre) allerA($('#' + ancre)); else if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else scrollTo(0, 0); return; }
    if (calme || !plaque) { montrer(p, ancre); return; }
    enCours = true;
    $('.plaque-t', plaque).textContent = nomPage(p);
    plaque.classList.remove('part'); plaque.classList.add('monte');
    setTimeout(function () {
      montrer(p, ancre);
      requestAnimationFrame(function () { plaque.classList.add('part'); });
      setTimeout(function () { plaque.classList.remove('monte', 'part'); enCours = false; }, 760);
    }, 620);
  }
  var IDS = { terre: 1, tourner: 1, feu: 1, atelier: 1, offrir: 1, venir: 1 };
  B.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1);
    if (a.hasAttribute('data-quoi')) choisirQuoi(a.getAttribute('data-quoi'));
    if (IDS[h]) { ev.preventDefault(); if (location.hash !== '#' + h) history.pushState(null, '', '#' + h); aller(h); }
    else if (h === 'bon' || h === 'demande') { ev.preventDefault(); allerA($('#' + h)); }
    else if (h === '') ev.preventDefault();
  });
  window.addEventListener('popstate', function () { var h = location.hash.slice(1); aller(IDS[h] ? h : 'terre'); });

  /* menu du téléphone */
  var menu = $('#menu'), menuBt = $('.menu-bt');
  function fermerMenu() { if (!menu.hidden) { menu.hidden = true; menuBt.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); } }
  menuBt.addEventListener('click', function () {
    var o = menu.hidden; menu.hidden = !o; menuBt.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    if (o) { var a = $('a', menu); if (a) a.focus(); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ce qui arrive avec le défilement */
  var vigie = ('IntersectionObserver' in window && !calme) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 }) : null;
  function reveler() {
    $$('.feuille, .bande .b-in > *, .ph, .of, .moment, .fo, .heros-in', pageCourante).forEach(function (el) {
      if (el.classList.contains('vu')) return;
      el.classList.add('arrive');
      if (vigie) vigie.observe(el); else el.classList.add('vu');
    });
  }
  // la scène ne tourne que si un plan est à l'écran
  var plansVus = 0;
  var veille = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target._vu = x.isIntersecting; });
    plansVus = $$('.temps[data-plan]').filter(function (el) { return el._vu; }).length;
  }, { rootMargin: '40px 0px 40px 0px' }) : null;
  $$('.temps[data-plan]').forEach(function (el) { el._vu = true; if (veille) veille.observe(el); });

  /* ================= le jeu : tourner sa pièce ================= */
  var zone = $('.zone-terre'), indice = $('.indice'), zoneVisible = false, tire = null, touche = 0, toucheY = 0.5;
  function lireForme() { return formeVisee; }
  function borne(f) {
    f.H = Math.max(0.7, Math.min(5.4, f.H));
    for (var k = 0; k < 8; k++) f.r[k] = Math.max(0.42, Math.min(3.0, f.r[k]));
    f.r[0] = Math.min(f.r[0], 2.2);
    f.o = 1; f.th = Math.min(f.th, 0.18); f.fl = Math.min(f.fl, 0.26);
  }
  if (zone && a3d) {
    zone.addEventListener('pointerdown', function (ev) {
      var p = S3.lirePoint(ev.clientX, ev.clientY); if (!p) return;
      try { zone.setPointerCapture(ev.pointerId); } catch (x) {}
      tire = { mode: p.t > 0.86 ? 'levre' : 'paroi', id: ev.pointerId };
      aTourne = true; H.classList.add('a-tourne');
      bouger(ev);
      ev.preventDefault();
    });
    zone.addEventListener('pointermove', function (ev) { if (tire && tire.id === ev.pointerId) bouger(ev); });
    var lacher = function (ev) { if (tire && tire.id === ev.pointerId) { tire = null; touche = 0; garder(); majPiece(); } };
    zone.addEventListener('pointerup', lacher); zone.addEventListener('pointercancel', lacher);
  }
  function bouger(ev) {
    var p = S3.lirePoint(ev.clientX, ev.clientY); if (!p) return;
    var f = formeVisee;
    var r = Math.max(0.42, Math.min(3.0, p.r));
    if (tire.mode === 'levre') {
      f.H += (Math.max(0.7, Math.min(5.4, p.H * p.t)) - f.H) * 0.5;
      f.r[7] += (r - f.r[7]) * 0.5; f.r[6] += (r - f.r[6]) * 0.2;
      toucheY = 0.97;
    } else {
      var t = Math.max(0, Math.min(1, p.t));
      for (var k = 0; k < 8; k++) { var d = k / 7 - t, w = Math.exp(-d * d / (2 * 0.12 * 0.12)); f.r[k] += (r - f.r[k]) * w * 0.45; }
      toucheY = t;
    }
    touche = 1;
    f.o = 1; f.th = 0.16; f.fl = 0.24;
    borne(f);
    lecture();
  }
  $$('[data-g]').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = formeVisee, g = b.getAttribute('data-g'), k;
      if (g === 'haut') f.H += 0.4;
      if (g === 'bas') f.H -= 0.4;
      if (g === 'evaser') for (k = 0; k < 8; k++) f.r[k] += 0.22 * Math.pow(k / 7, 1.3);
      if (g === 'serrer') for (k = 0; k < 8; k++) f.r[k] -= 0.2 * Math.pow(k / 7, 1.3);
      if (g === 'col') { f.r[5] *= 0.82; f.r[6] *= 0.72; f.r[7] = Math.max(f.r[7] * 0.85, f.r[6] * 1.15); }
      if (g === 'panse') { f.r[2] *= 1.1; f.r[3] *= 1.16; f.r[4] *= 1.12; }
      f.o = 1; f.th = Math.min(f.th, 0.17);
      borne(f); aTourne = true; H.classList.add('a-tourne'); garder(); lecture(); majPiece();
    });
  });
  $$('[data-depart]').forEach(function (b) {
    b.addEventListener('click', function () { formeVisee = S3.copie(FORMES[b.getAttribute('data-depart')]); formeVisee.o = 1; aTourne = true; garder(); lecture(); majPiece(); });
  });
  var bGarder = $('[data-garder]');
  if (bGarder) bGarder.addEventListener('click', function () { garder(); aTourne = true; majPiece(); bGarder.textContent = 'Gardée : elle vous suit'; setTimeout(function () { bGarder.textContent = 'Garder cette pièce'; }, 2600); });
  function lecture() {
    var d = decrire(formeVisee);
    $$('.l-nom').forEach(function (x) { x.textContent = 'On dirait ' + d.nom + '.'; });
    $$('.l-mes').forEach(function (x) { x.textContent = d.h + ' cm de haut, ' + d.d + ' cm au plus large'; });
  }

  /* l'émail */
  function majEmaux() {
    $$('.emx').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-em') === emailChoisi)); });
    $$('[data-tr]').forEach(function (b) { b.classList.toggle('actif', Math.abs(+b.getAttribute('data-tr') - trempe) < 0.01); });
  }
  $$('.emx').forEach(function (b) { b.addEventListener('click', function () { emailChoisi = b.getAttribute('data-em'); if (a3d) S3.email(emailChoisi, true); garder(); majEmaux(); majPiece(); }); });
  $$('[data-tr]').forEach(function (b) { b.addEventListener('click', function () { trempe = +b.getAttribute('data-tr'); if (a3d) S3.email(emailChoisi, true); garder(); majEmaux(); }); });

  /* la silhouette de la pièce (en-tête, bon cadeau, message, repli sans 3D) */
  function chemin(f, ech) {
    if (!f || !S3.rayon) return '';
    var pts = [], n = 24, k, y, r;
    for (k = 0; k <= n; k++) { y = f.H * k / n; r = S3.rayon(f.r, k / n); pts.push([r, y]); }
    var s = ech || 1, d = 'M0 0';
    pts.forEach(function (p) { d += 'L' + (p[0] * s).toFixed(1) + ' ' + (-p[1] * s).toFixed(1); });
    d += 'L' + ((pts[n][0] - 0.16) * s).toFixed(1) + ' ' + (-f.H * s).toFixed(1);
    for (k = n; k >= 0; k--) d += 'L' + (-pts[k][0] * s).toFixed(1) + ' ' + (-pts[k][1] * s).toFixed(1);
    return d + 'Z';
  }
  function majPiece() {
    var f = formeVisee; if (!f) return;
    var c = COUL_EMAUX[emailChoisi] || COUL_EMAUX.celadon;
    var m = Math.max(f.H, Math.max.apply(null, f.r) * 2) || 4, ech = 92 / m;
    var d = chemin(f, ech);
    $$('.silh path, .c-silh path, .repli-jeu path').forEach(function (p) { p.setAttribute('d', d); p.setAttribute('fill', c[1]); });
    var desc = decrire(f);
    $$('.ma-piece-txt').forEach(function (x) { x.innerHTML = 'Votre pièce : <b>' + e(desc.nom) + '</b>, ' + desc.h + ' cm, émail ' + e(NOMS_EMAUX[emailChoisi]) + '.'; });
    lecture();
    composer();
  }

  /* ================= le bon cadeau ================= */
  var bonQuoi = 'une découverte du tour';
  function bon() {
    var pour = ($('#bon-pour') || {}).value || '', de = ($('#bon-de') || {}).value || '';
    var cq = $('.c-quoi'), cp = $('.c-pour'), cd = $('.c-de');
    if (!cq) return;
    cq.textContent = bonQuoi;
    cp.innerHTML = 'offert à <b>' + (pour ? e(pour) : '…') + '</b>';
    cd.textContent = de ? 'de la part de ' + de : '';
    var msg = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais offrir ' + bonQuoi + (pour ? ' à ' + pour : '') + '. Comment fait-on pour le bon cadeau ?' + (de ? ' Merci, ' + de + '.' : '');
    var s = $('#bon-sms'), ml = $('#bon-mail');
    if (s) s.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(msg);
    if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Un bon cadeau') + '&body=' + encodeURIComponent(msg);
  }
  $$('[data-bon]').forEach(function (b) { b.addEventListener('click', function () { bonQuoi = b.getAttribute('data-bon'); $$('[data-bon]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); bon(); }); });
  ['#bon-pour', '#bon-de'].forEach(function (s) { var i = $(s); if (i) i.addEventListener('input', bon); });

  /* ================= la demande ================= */
  var dm = { quoi: 'decouverte', n: 1, pub: 'adulte', quand: 'peuimporte' };
  function choisirQuoi(q) { dm.quoi = q; $$('[data-quoi]').forEach(function (x) { if (x.tagName === 'BUTTON') x.setAttribute('aria-pressed', String(x.getAttribute('data-quoi') === q)); }); composer(); }
  $$('button[data-quoi]').forEach(function (b) { b.addEventListener('click', function () { choisirQuoi(b.getAttribute('data-quoi')); }); });
  $$('[data-public]').forEach(function (b) { b.addEventListener('click', function () { dm.pub = b.getAttribute('data-public'); $$('[data-public]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); composer(); }); });
  $$('[data-quand]').forEach(function (b) { b.addEventListener('click', function () { dm.quand = b.getAttribute('data-quand'); $$('[data-quand]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); composer(); }); });
  $$('[data-n]').forEach(function (b) { b.addEventListener('click', function () { dm.n = Math.max(1, Math.min(20, dm.n + +b.getAttribute('data-n'))); composer(); }); });
  ['#dm-prenom', '#dm-piece'].forEach(function (s) { var i = $(s); if (i) i.addEventListener('input', composer); if (i) i.addEventListener('change', composer); });
  function message() {
    var q = QUOI.filter(function (x) { return x[0] === dm.quoi; })[0] || QUOI[0];
    var pers = dm.n + ' ' + (dm.pub === 'enfant' ? (dm.n > 1 ? 'enfants' : 'enfant') : dm.n > 1 ? 'personnes' : 'personne');
    var pub = dm.pub === 'mixte' ? ', petits et grands' : dm.pub === 'adulte' && dm.n > 1 ? ', des adultes' : '';
    var quand = { semaine: ', plutôt en semaine', weekend: ', plutôt le week-end', vacances: ', pendant les vacances', peuimporte: '' }[dm.quand];
    var m = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais ' + q[1] + ' pour ' + pers + pub + quand + '.';
    var cb = $('#dm-piece');
    if ((!cb || cb.checked) && formeVisee) {
      var d = decrire(formeVisee);
      m += ' Sur votre site, j’ai tourné ' + d.nom + ' de ' + d.h + ' cm, en ' + NOMS_EMAUX[emailChoisi] + ' : j’aimerais apprendre à le faire pour de vrai.';
    }
    m += ' Quelles sont vos disponibilités ?';
    var pr = ($('#dm-prenom') || {}).value; if (pr) m += ' Merci, ' + pr + '.';
    return m;
  }
  function composer() {
    var el = $('#dm-msg'); if (!el) return;
    var m = message();
    el.textContent = m;
    $('#dm-n').textContent = dm.n;
    $('#dm-pers').textContent = dm.pub === 'enfant' ? (dm.n > 1 ? 'enfants' : 'enfant') : (dm.n > 1 ? 'personnes' : 'personne');
    var s = $('#dm-sms'), ml = $('#dm-mail');
    if (s) s.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(m);
    if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Une séance à l’atelier') + '&body=' + encodeURIComponent(m);
  }
  var cop = $('#dm-copier');
  if (cop) cop.addEventListener('click', function () {
    var m = message();
    var fin = function () { cop.textContent = 'Copié'; setTimeout(function () { cop.textContent = 'Copier'; }, 2000); };
    if (navigator.clipboard) navigator.clipboard.writeText(m).then(fin, fin); else fin();
  });

  /* ================= la boucle ================= */
  var OUV = null;
  var etiq = $('.etiquette'), etiqOk = null, zoneOk = null, voile = $('.voile'), voileV = -1, tempEl = null, dernierT = performance.now(), indiceVu = false, zoneR = '';
  function boucle(t) {
    requestAnimationFrame(boucle);
    var dt = Math.min(0.05, (t - dernierT) / 1000); dernierT = t;
    if (lenis) lenis.raf(t);
    if (!a3d || document.hidden) return;
    // la forme du visiteur rejoint doucement la forme visée
    if (formeVis && formeVisee) S3.melange(formeVis, formeVisee, Math.min(1, dt * 9), formeVis);
    if (!plansVus && !premiere) return;
    tCible = position();
    tLisse = premiere ? tCible : tLisse + (tCible - tLisse) * Math.min(1, dt * 7);
    premiere = false;
    var s = etat(tLisse);
    if (OUV) OUV(s, t);
    // le cadrage : la pièce à côté de la feuille (ordinateur), au-dessus (téléphone)
    var heros = pageCourante && pageCourante.id === 'p-terre' && tLisse < 0.6;
    if (large) { s.fx = dispo === 'b' && heros ? 0.5 : coteScene > 0 ? 0.7 : 0.3; s.fy = dispo === 'b' && heros ? 0.76 : 0.5; if (dispo === 'b' && heros) s.dist *= 1.12; }
    else { s.fx = 0.5; s.fy = heros ? 0.74 : 0.34; }
    if (!large) { s.dist *= vw < 480 ? 1.34 : 1.4; } else s.dist *= vw / vh > 2.2 ? 1.3 : 1.18;
    s.forme = s.formeO || FORMES.motte;
    s.ligne = trempe;
    s.touche = tire ? touche : 0; s.toucheY = toucheY;
    if (s.veil !== voileV) { voile.style.opacity = s.veil.toFixed(3); voileV = s.veil; }
    // la température du four
    if (s._temp != null) {
      if (!tempEl) tempEl = $('.temp b');
      var q = s._temp, deg = q < 0.62 ? 20 + 1260 * sm(0, 0.62, q) : 1280 - 1100 * sm(0.62, 1, q);
      if (tempEl) tempEl.textContent = String(Math.round(deg / 10) * 10).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }
    S3.image(s, dt);
    // « Votre pièce » au-dessus d'elle, sur l'étagère
    if (etiq) {
      var pg = H.getAttribute('data-page'), okE = false, pe = null;
      if ((pg === 'atelier' || pg === 'offrir' || pg === 'venir') && reperes.length && s.decor === 'etagere') {
        pe = S3.lirePoint(0, 0);
        var r0 = reperes[0], sc0 = lenis ? lenis.scroll : scrollY, bt0 = r0.top - sc0;
        okE = !!pe && pe.haut > bt0 + 40 && (large ? pe.haut < bt0 + r0.h : pe.haut < r0.ft - sc0 - 40);
      }
      if (okE !== etiqOk) { etiqOk = okE; etiq.classList.toggle('vis', okE); }
      if (okE) etiq.style.transform = 'translate(' + Math.round(pe.ax) + 'px,' + Math.round(pe.haut - pe.ppu * 0.9) + 'px) translate(-50%,-100%)';
    }
    // la zone où l'on tire la terre suit la pièce (page Tourner seulement)
    if (zoneVisible && zone) {
      var p = S3.lirePoint(0, 0);
      var rj = null; for (var j = 0; j < reperes.length; j++) if (reperes[j].plan === 'tour') rj = reperes[j];
      var sc = lenis ? lenis.scroll : scrollY, ok = false;
      if (p && rj) { var bt = rj.top - sc; ok = p.haut > bt - 10 && (large ? p.bas < bt + rj.h : p.bas < rj.ft - sc - 10); }
      if (ok !== zoneOk) { zoneOk = ok; zone.classList.toggle('vis', ok); indice.classList.toggle('vis', ok); }
      if (p && ok) {
        var mx = Math.max.apply(null, formeVis.r) + 0.9, l = p.ax - mx * p.ppu, w = mx * 2 * p.ppu, hh = p.bas - p.haut + p.ppu * 1.4;
        var r = Math.round(l) + ',' + Math.round(p.haut - p.ppu * 1.2) + ',' + Math.round(w) + ',' + Math.round(hh);
        if (r !== zoneR) {
          zoneR = r;
          zone.style.transform = 'translate(' + Math.round(l) + 'px,' + Math.round(p.haut - p.ppu * 1.2) + 'px)';
          zone.style.width = Math.round(w) + 'px'; zone.style.height = Math.round(hh) + 'px';
          indice.style.transform = 'translate(' + Math.round(p.ax) + 'px,' + Math.round(p.bas + p.ppu * 0.5) + 'px) translateX(-50%)';
        }
      }
    }
  }

  /* départ */
  majEmaux();
  var h0 = location.hash.slice(1);
  montrer(IDS[h0] ? h0 : 'terre');
  if (aTourne) H.classList.add('a-tourne');
  bon(); composer(); lecture(); majPiece();
  /* ================= l'ouverture (07/12/2026 : remplace le volet Bonjour) =================
     Le chargement : le mur de l'atelier, puis la scène s'allume, vue de haut et de près sur la girelle qui tourne : une galette de
     terre y monte et devient la motte (au rythme du chargement : polices et première image 3D ; 1 s au moins, 2,5 s au
     plus). Quand tout est prêt, la caméra recule et se pose exactement à sa place d'accueil pendant que le texte, l'en-tête
     et le nom arrivent : la dernière image de l'ouverture est l'accueil, la motte continue de danser.
     ?ouverture=0.4 fige le chargement à 40 %, ?ouverture=1.5 la transition à moitié (captures). */
  (function () {
    var el = $('.ouv');
    if (!el) return;
    if (!a3d || calme || !pageCourante || pageCourante.id !== 'p-terre') { el.parentNode.removeChild(el); H.classList.remove('ouverture'); return; }
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1000;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    H.classList.add('ouv-tient');
    if (lenis) lenis.stop();
    var mo = FORMES.motte, GAL = { r: mo.r.map(function (v, i) { return v * (1.16 - i * 0.012); }), H: 0.14, o: 0, th: 0.3, fl: 0.4 }, fO = { r: [0, 0, 0, 0, 0, 0, 0, 0] };
    var pret = false, t0 = null, tOuv = null, images = 0, lache = false;
    var att = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    Promise.race([Promise.all(att), new Promise(function (ok) { setTimeout(ok, T_MAX); })]).then(function () { pret = true; });
    function bor(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function sortie(x) { x = bor(x); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = bor(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function lacher() { if (lache) return; lache = true; H.classList.remove('ouv-tient'); var hi = $('.heros-in'); if (hi) hi.classList.add('vu'); }
    function finir() { lacher(); H.classList.remove('ouverture'); if (el.parentNode) el.parentNode.removeChild(el); if (lenis) lenis.start(); OUV = null; }
    // s : l'état de la scène calculé pour l'accueil ; l'ouverture le modifie, puis le rejoint exactement
    OUV = function (s, now) {
      if (t0 == null) t0 = now;
      var t = now - t0, p, k;
      if (++images === 3) el.classList.add('vu');
      if (fige != null) { p = Math.min(1, fige); k = fige > 1 ? Math.min(1, fige - 1) : null; if (k != null && k > 0.3) lacher(); }
      else {
        if (tOuv == null && ((pret && images > 3 && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: performance.now() }; }
        p = Math.min(1, t / T_MIN); k = tOuv == null ? null : bor((t - tOuv) / T_TR);
      }
      // la terre monte : une galette devient la motte
      s.formeO = S3.melange(GAL, mo, sortie(p * 1.05), fO);
      // la caméra : plus haute et plus proche, elle tourne un peu, puis recule jusqu'au cadrage de l'accueil
      var v = k == null ? 0 : eio(k / 0.95);
      var A = { az: 1.15 - 0.45 * sortie(p), el: 0.62, dist: 10.8, ty: 0.75, spin: 1.25, wobble: 0.04 };
      ['az', 'el', 'dist', 'ty', 'spin', 'wobble'].forEach(function (c) { s[c] = A[c] + (s[c] - A[c]) * v; });
      if (k != null && k > 0.3) lacher();
      if (k === 1 && fige == null) finir();
    };
    // sans image 3D au bout de 2,5 s (carte graphique absente ou perdue), on ouvre tout de suite
    setTimeout(function () { if (OUV && images === 0) finir(); }, T_MAX + 400);
  })();
  var attente;
  window.addEventListener('resize', function () { clearTimeout(attente); attente = setTimeout(mesurer, 120); });
  window.addEventListener('load', mesurer);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);
  requestAnimationFrame(boucle);
  window.__tour3d = { aller: aller, etat: function () { return { t: tLisse, reperes: reperes.length, a3d: a3d }; } };
})();

/* 10/12 (passe qualité) : espaces insécables devant ? ! : ; » et après « (jamais de signe seul en début de ligne),
   et questions (details) qui s'ouvrent et se ferment en glissant au lieu de sauter. */
(function () {
  var re = / ([?!:;»])|« /;
  function insec(racine) {
    var tw = document.createTreeWalker(racine || document.body, NodeFilter.SHOW_TEXT, null), n, l = [];
    while ((n = tw.nextNode())) if (re.test(n.data) && !(n.parentElement && n.parentElement.closest('script,style,textarea'))) l.push(n);
    l.forEach(function (t) { t.data = t.data.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); });
  }
  function glisse() {
    document.querySelectorAll('details:not([data-glisse])').forEach(function (d) {
      var s = d.querySelector('summary'); if (!s) return;
      d.setAttribute('data-glisse', '');
      s.addEventListener('click', function (ev) {
        if (!d.animate) return;
        ev.preventDefault();
        var ouvrir = d._anim ? !d._ouvre : !d.open;
        var h0 = d.getBoundingClientRect().height;
        if (d._anim) { d._anim.cancel(); }
        d.style.overflow = 'hidden'; d.style.boxSizing = 'border-box';
        d.open = true;
        var cs = getComputedStyle(d);
        var ferme = s.getBoundingClientRect().height + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
        d.style.height = 'auto';
        var ouvert = d.getBoundingClientRect().height;
        d.style.height = '';
        var h1 = ouvrir ? ouvert : ferme;
        d._ouvre = ouvrir;
        var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 520 : 380, easing: 'cubic-bezier(.25,.8,.25,1)' });
        d._anim = a;
        var corps = Array.prototype.filter.call(d.children, function (c) { return c !== s; });
        corps.forEach(function (c) { c.animate({ opacity: ouvrir ? [0, 1] : [1, 0] }, { duration: ouvrir ? 520 : 260, easing: 'ease' }); });
        a.onfinish = function () { d._anim = null; d.open = ouvrir; d.style.overflow = ''; d.style.boxSizing = ''; };
      });
    });
  }
  var attente = 0;
  function tout() { attente = 0; insec(); glisse(); }
  function bientot() { if (!attente) attente = requestAnimationFrame(tout); }
  function go() { tout(); new MutationObserver(bientot).observe(document.body, { childList: true, subtree: true, characterData: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
