/* Officiants de cérémonie laïque, DA « Le faire-part » (01/12/2026, Kazura).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py).
   Idée : un magazine de mariage et une papeterie fine art. Tout bouge comme du papier : un voile qui se soulève,
   du vélin qui se déplie, un ruban qui se dénoue, l'encre d'une signature qui s'écrit.
   Ne lit jamais prefers-reduced-motion : le calme seulement avec ?calme=1 (classe calme sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, ''); }
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- qui ---------------- */
  var nom = F.nom || 'Votre nom';
  var metier = F.metier || 'Officiant de cérémonie laïque';
  var ville = F.ville || '';
  var prenom = F.prenom || '';
  var femme = F.sexe ? F.sexe === 'F' : /officiante/i.test(metier);
  var off = femme ? 'officiante' : 'officiant';
  var aVille = !ville ? '' : (/^Les /.test(ville) ? 'aux ' + ville.slice(4) : /^Le /.test(ville) ? 'au ' + ville.slice(3) : 'à ' + ville);
  var communes = (F.communes || []).filter(Boolean);
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe), tel = mobile || fixe;
  var mail = F.mail || '';
  var CONNUES = ['mariage', 'voeux', 'bapteme', 'hommage', 'bilingue'];
  var spe = (F.specialites || []).filter(function (s) { return CONNUES.indexOf(s) >= 0; });
  var speConnues = spe.length > 0;
  if (spe.indexOf('mariage') < 0) spe.unshift('mariage');
  var langues = (F.langues || []).filter(Boolean);

  /* ---------------- les photos : celles du prospect d'abord, Pexels ensuite ---------------- */
  var PH = F.ph || {};
  var VOS = (F.vos || []).slice();
  var ORDRE_VOS = ['hero', 'spe-mariage', 'hero2', 'm7', 'm2', 'definition', 'saison', 'm8', 'spe2-mariage', 'm1', 'm4', 'chap2', 'invit', 'm5', 'faq'];
  var AUX_VOS = {};
  ORDRE_VOS.forEach(function (slot, i) { if (VOS[i]) AUX_VOS[slot] = VOS[i]; });
  function src(slot) {
    if (AUX_VOS[slot]) return { a: AUX_VOS[slot].f, b: AUX_VOS[slot].f, vos: true };
    var k = PH[slot];
    if (!k) return null;
    return { a: '../_commun/photos/' + k + '-800.webp', b: '../_commun/photos/' + k + '.webp', vos: false };
  }
  function img(slot, tailles, alt, vite) {
    var s = src(slot);
    if (!s) return '';
    var attr = s.vos ? 'src="' + e(s.a) + '"' : 'src="' + s.a + '" srcset="' + s.a + ' 800w, ' + s.b + ' 1600w" sizes="' + (tailles || '50vw') + '"';
    return '<img ' + attr + ' alt="' + e(alt || '') + '"' + (vite ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function photo(slot, cls, tailles, alt, vite) {
    var s = src(slot);
    if (!s) return '';
    return '<figure class="ph ' + (cls || '') + (s.vos ? ' vos' : ' illu') + '">' + img(slot, tailles, alt, vite) + '</figure>';
  }
  var illu = Object.keys(PH).some(function (k) { return !AUX_VOS[k]; });

  /* ---------------- la saison, à la date du jour ---------------- */
  var auj = new Date(), mois = auj.getMonth(), an = auj.getFullYear();
  var anEte = mois >= 8 ? an + 1 : an;
  var SAISON = (function () {
    if (mois >= 9) return ['L’hiver des réservations', 'Vous vous mariez à l’été ' + anEte + ' ? <em>C’est maintenant que les dates se prennent.</em>', 'Les couples réservent leur cérémonie dès l’automne, souvent un an à l’avance. Les samedis de juin et de septembre partent les premiers.'];
    if (mois <= 1) return ['La saison des réservations', 'Vous vous mariez cet été ? <em>C’est maintenant que les dates se prennent.</em>', 'Janvier et février, c’est le temps des salons et des décisions. Les samedis de juin et de septembre partent les premiers.'];
    if (mois <= 4) return ['Le printemps', 'L’été approche. <em>Il reste parfois une date.</em>', 'Un vendredi, un dimanche, une fin de saison : demandez toujours. Et pour l’an prochain, c’est le bon moment pour se parler.'];
    if (mois <= 7) return ['La pleine saison', 'C’est l’été des cérémonies. <em>Le vôtre, c’est le prochain ?</em>', 'Les demandes pour l’été suivant arrivent dès la rentrée. Prendre date tôt, c’est avoir le temps de bien se raconter.'];
    return ['La rentrée', 'La saison s’achève, <em>la suivante se prépare.</em>', 'Les couples réservent souvent un an à l’avance, et l’hiver file vite.'];
  })();
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var samedis = [5, 6, 7, 8].map(function (m) {
    var d = new Date(anEte, m, 1), l = [];
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    while (d.getMonth() === m) { l.push(d.getDate()); d.setDate(d.getDate() + 7); }
    return [m, l];
  });

  /* ---------------- les textes du métier ---------------- */
  var PAGES = [
    ['accueil', 'Accueil', 'La cérémonie laïque'],
    ['ecriture', 'L’écriture', 'Vos mots, écrits avec vous'],
    ['jour', 'Le jour J', 'Le déroulé de la cérémonie'],
    ['ceremonies', 'Les cérémonies', 'Ce que je célèbre'],
    ['contact', 'Contact', 'Composer votre demande']
  ];
  var ids = PAGES.map(function (p) { return p[0]; });
  var TYPES = { mariage: 'de mariage', voeux: 'de renouvellement de vœux', bapteme: 'de baptême laïque', hommage: 'd’hommage', bilingue: 'bilingue' };
  var SPE = {
    mariage: { s: 'Votre histoire, dans le lieu que vous aimez.', t: 'Le mariage', court: 'Mariage', c: 'Une cérémonie qui ne ressemble qu’à vous, dans le lieu que vous aimez : un jardin, un domaine, une grange, une plage, le pré de la maison de famille.',
      q: [['Pour qui', 'Pour tous les couples : mariés à la mairie le matin même ou la veille, pacsés, ou simplement engagés. Croyants ou non, d’une même culture ou de deux.'],
        ['Comment', 'Trois ou quatre rencontres dans les mois qui précèdent, un texte écrit pour vous, un déroulé réglé ensemble. Le jour venu, trente à quarante-cinq minutes de cérémonie.'],
        ['Bon à savoir', 'Seul le mariage civil, en mairie, a une valeur légale. La cérémonie laïque est symbolique, et c’est ce qui lui laisse toute sa liberté.']] },
    voeux: { s: 'Se redire oui, dix ou quarante ans après.', t: 'Le renouvellement de vœux', court: 'Vœux renouvelés', c: 'Dix ans, vingt-cinq ans, cinquante ans, ou simplement l’envie de se le redire. Vous connaissez déjà la suite de l’histoire : on la raconte.',
      q: [['Pour qui', 'Pour les couples qui fêtent un anniversaire, une épreuve traversée, ou qui veulent offrir à leurs enfants la cérémonie qu’ils n’ont pas vue.'],
        ['Comment', 'Le même travail d’écriture qu’un mariage : on revient sur les années, on donne la parole aux enfants, aux amis de toujours, et vous vous redites oui.'],
        ['Bon à savoir', 'Aucune formalité : la date, le lieu et le nombre d’invités sont entièrement libres.']] },
    bapteme: { s: 'Accueillir un enfant, sans rite religieux.', t: 'Le baptême laïque', court: 'Baptême laïque', c: 'Accueillir un enfant, présenter son parrain et sa marraine, leur confier une promesse devant ceux qui l’aiment.',
      q: [['Pour qui', 'Pour les familles qui veulent fêter une naissance, une adoption ou l’arrivée dans une famille recomposée, sans cérémonie religieuse.'],
        ['Comment', 'Un texte sur l’enfant et sa famille, les engagements du parrain et de la marraine, un geste simple : un arbre planté, une lettre à ouvrir à ses dix-huit ans.'],
        ['Bon à savoir', 'Le baptême laïque est symbolique. Il ne remplace pas le parrainage civil que célèbrent certaines mairies, qui n’a pas non plus de valeur légale.']] },
    hommage: { s: 'Dire au revoir avec des mots justes.', t: 'La cérémonie d’hommage', court: 'Hommage', c: 'Dire au revoir avec des mots justes. Raconter une vie comme elle a été vécue, avec ceux qui l’ont partagée.',
      q: [['Pour qui', 'Pour les familles qui souhaitent des obsèques civiles, sans rite religieux, ou un moment de souvenir quelque temps après.'],
        ['Comment', 'Une rencontre avec les proches dans les jours qui suivent le décès. J’écris un hommage fidèle, je coordonne les prises de parole, la musique, un geste (une fleur déposée, une bougie).'],
        ['Bon à savoir', 'La cérémonie peut avoir lieu au crématorium, au cimetière, dans une salle ou un jardin, en lien avec les pompes funèbres choisies par la famille.']] },
    bilingue: { s: 'Deux langues, deux familles, une seule histoire.', t: 'La cérémonie bilingue', court: 'Bilingue', c: 'Deux familles, deux langues : personne ne reste sur le bord' + (langues.length ? ' (français et ' + e(langues.join(', ')) + ')' : '') + '.',
      q: [['Pour qui', 'Pour les couples dont une partie des invités ne parle pas français, ou qui veulent que chaque famille entende l’histoire dans sa langue.'],
        ['Comment', 'Le texte est écrit dans les deux langues, sans tout traduire mot à mot : on alterne, on résume, pour que tout le monde rie et s’émeuve au même moment.'],
        ['Bon à savoir', 'Les vœux peuvent être dits dans la langue de chacun. Les lectures des proches aussi.']] }
  };
  var CHAPITRES = [
    ['On fait connaissance', 'Un premier échange, au téléphone, en visio ou autour d’un café. Vous me parlez de vous, du lieu, de ce dont vous rêvez ; je vous explique ma façon de travailler. Rien ne vous engage.', 'Ici, votre façon de faire : un café, un appel, une visio.'],
    ['Vous me racontez', 'La rencontre, les débuts, les voyages, les fous rires, les épreuves. Ensemble, puis parfois chacun de son côté avec un questionnaire, pour garder quelques surprises pour le jour J.', 'Ici, le nombre de rencontres que vous prévoyez.'],
    ['J’écris', 'Un texte écrit pour vous seuls : drôle si vous l’êtes, pudique si vous l’êtes. Rien de recopié, pas une phrase qui pourrait servir à un autre couple. J’y relie aussi les mots de vos proches.', 'Ici, si vous lisez le texte aux mariés avant le jour J, ou pas.'],
    ['On règle chaque détail', 'Le déroulé, les musiques, l’entrée, le rituel, le moment des alliances. Une dernière rencontre, parfois sur le lieu. Le jour venu, vous n’avez plus rien à tenir : juste à vivre la cérémonie.', 'Ici, votre répétition, votre visite du lieu.']
  ];
  var MOMENTS = [
    ['L’accueil des invités', 'Les invités s’installent, la musique joue doucement. Je les accueille et je glisse deux ou trois consignes : téléphones rangés, mouchoirs à portée de main.'],
    ['L’entrée', 'Les témoins, les enfants d’honneur, puis l’entrée que tout le monde attend. La musique, c’est vous qui la choisissez.'],
    ['Le mot d’accueil', 'Quelques mots pour poser le moment, et une pensée pour ceux qui ne sont pas là.'],
    ['Votre histoire', 'Le cœur de la cérémonie : votre rencontre, vos débuts, ce qui vous lie, raconté comme on raconte une belle histoire.'],
    ['Les prises de parole', 'Un témoin, une sœur, un ami d’enfance : un texte, une lecture, une chanson. Je fais le lien entre chacun.'],
    ['Le rituel', 'Un geste que tout le monde voit : un ruban noué, deux sables mêlés, un arbre planté.'],
    ['Les vœux et les alliances', 'Vos promesses, avec vos mots, puis l’échange des alliances. Souvent le moment le plus silencieux de la journée.'],
    ['La sortie', 'Les applaudissements, les pétales, le cocktail qui commence. Et vous, unis à votre façon.']
  ];
  var RITUELS = [
    ['ruban', 'Le ruban', 'Vos mains sont réunies puis liées d’un ruban, parfois noué par vos proches, un à un. Un geste très ancien, venu des traditions celtes, qui se fait les yeux dans les yeux. Le nœud, vous le gardez.', 'le ruban'],
    ['sable', 'Le sable', 'Chacun verse un sable d’une couleur dans un même vase. Les grains se mêlent et ne pourront plus être séparés. Les enfants, ou les deux familles, peuvent ajouter le leur.', 'le sable'],
    ['arbre', 'L’arbre', 'Un olivier, un pommier, un chêne en pot : chacun apporte un peu de terre, vous arrosez ensemble. Il grandira avec vous, et fera de l’ombre aux anniversaires.', 'l’arbre'],
    ['bougies', 'Les bougies', 'Deux flammes en allument une troisième. Très beau à la fin du jour, à l’abri du vent : on prévoit toujours un photophore.', 'les bougies'],
    ['lettres', 'Les lettres', 'Avant le jour J, chacun écrit une lettre à l’autre. Elles sont scellées dans une boîte, souvent avec une bonne bouteille, à ouvrir pour un anniversaire de mariage.', 'les lettres scellées']
  ];
  var QUESTIONS = [
    ['Une cérémonie laïque a-t-elle une valeur légale ?', 'Non. En France, seul le mariage civil célébré en mairie vous marie devant la loi. La cérémonie laïque est symbolique : elle peut avoir lieu le même jour, la veille ou bien plus tard, et c’est cette liberté qui permet de la faire à votre image.'],
    ['Combien de temps dure-t-elle ?', 'Le plus souvent entre trente et quarante-cinq minutes. Assez pour vivre quelque chose, pas assez pour que les invités regardent leur montre.'],
    ['Quand faut-il réserver ?', 'Pour un samedi de juin à septembre, idéalement un an à l’avance. Il faut aussi du temps pour les rencontres et l’écriture : comptez au moins trois ou quatre mois.'],
    ['Où peut-elle avoir lieu ?', 'Partout où vous avez le droit d’être : un jardin, un domaine, une plage, une forêt, une salle. On prévoit toujours un repli avec le lieu en cas de pluie.'],
    ['Nos familles sont croyantes, ou de cultures différentes ?', 'Laïque ne veut pas dire contre quoi que ce soit. On peut y glisser une lecture, un chant, une langue, une tradition qui compte pour les vôtres.'],
    ['Doit-on écrire nos propres vœux ?', 'Seulement si vous le voulez. Je vous aide à les écrire, ou je vous propose une formule que l’on adapte à vos mots.'],
    ['Nos proches peuvent-ils prendre la parole ?', 'Oui, et c’est souvent le plus beau moment. Je les accompagne pour que leurs textes trouvent leur place, sans doublons ni longueurs.'],
    ['Combien cela coûte-t-il ?', ici('Ici, vos tarifs : vos formules, ce qui est compris (les rencontres, l’écriture, le jour J), vos frais de déplacement.')]
  ];
  var PLUS = ['Le livre d’or', 'Vos tarifs et vos formules', 'Les lieux où vous avez célébré', 'Vos partenaires (fleuristes, photographes, traiteurs)', 'Le journal de vos cérémonies', 'Une version anglaise'];

  /* ce que le visiteur choisit en chemin et qui le suit jusqu'à sa demande */
  var S = { p1: '', p2: '', type: spe[0], date: '', lieu: '', invites: '', rituel: '', mot: '' };

  /* ---------------- morceaux ---------------- */
  function titre(html, cls) { return '<h2 class="t ' + (cls || '') + '">' + html + '</h2>'; }
  function label(t, cls) { return '<p class="lab rv ' + (cls || '') + '">' + t + '</p>'; }
  function suivante(i) {
    var n = PAGES[i + 1];
    if (!n) return '';
    return '<a class="suite rv" href="#' + n[0] + '" data-page-lien="' + n[0] + '"><span class="lab">Page suivante</span><b>' + n[1] + '</b><em>' + n[2] + '</em></a>';
  }
  var titreMetier = (function () {
    var m = metier.match(/^(\S+)\s+(de\s+cérémonies?|des\s+cérémonies?)\s+(.+)$/i);
    if (m) return '<span class="l1"><span class="mot">' + e(m[1]) + '</span></span><span class="l2"><em><span class="mot">' + e(m[2]) + '</span></em></span><span class="l3"><span class="mot">' + e(m[3]) + '</span></span>';
    var w = metier.split(' ');
    return '<span class="l1"><span class="mot">' + e(w[0]) + '</span></span><span class="l2"><em>' + e(w.slice(1).join(' ')) + '</em></span>';
  })();
  var quiLigne = (prenom ? e(prenom) + ', ' : '') + e(nom) + (ville ? ', ' + e(aVille) : '') + (F.dans ? ' et ' + e(F.dans) : '');

  /* ================= ACCUEIL ================= */
  var pAccueil =
    '<section class="heros" aria-label="Présentation">' +
    '<div class="h-texte">' +
    '<p class="lab h-lab">' + e(nom) + (ville ? ', ' + e(ville) : '') + '</p>' +
    '<h1 class="h-titre" aria-label="' + e(metier) + '">' + titreMetier + '</h1>' +
    '<div class="h-bas"><p class="h-dit">Une cérémonie <em>sur mesure</em>, écrite avec vous, <span class="mot">hors mairie</span> et <span class="mot">hors église</span> : vos mots, vos proches, le lieu que vous aimez.</p>' +
    '<div class="h-act"><a class="bt plein" href="#contact" data-page-lien="contact">Demander une date</a><a class="bt lien" href="#ecriture" data-page-lien="ecriture">Comment je travaille</a></div></div>' +
    '</div>' +
    '<div class="h-photos">' + photo('hero', 'h-grande voile-ph', '(max-width: 760px) 100vw, 56vw', 'Une cérémonie laïque en plein air', true) +
    photo('hero2', 'h-petite voile-ph', '(max-width: 760px) 44vw, 18vw', '') +
    (src('hero') && !src('hero').vos ? '<p class="h-leg">Photos d’illustration, à remplacer par les vôtres.</p>' : '') + '</div>' +
    '</section>' +

    /* la double page : qu'est-ce qu'une cérémonie laïque */
    '<section class="dp" aria-label="Qu’est-ce qu’une cérémonie laïque">' +
    '<div class="dp-g">' +
    '<div class="dp-a">' + label('La cérémonie laïque, en deux mots') +
    titre('La mairie vous <em>marie</em>.<br>La cérémonie vous <em>raconte</em>.', 'grand') +
    '<div class="dp-cols rv"><p class="lettrine">Une cérémonie laïque, c’est une célébration sans rite religieux et sans formalité, préparée pour vous et avec vous. Elle n’a pas de valeur légale : c’est le mariage civil qui vous unit devant la loi. Elle a tout le reste. Le temps de raconter votre histoire, de donner la parole à ceux que vous aimez, de choisir un geste qui vous ressemble.</p>' +
    '<p>On la célèbre où l’on veut, un jardin, un domaine, une plage, une grange, et quand on veut, le jour du mariage civil ou un autre jour. Mon métier : vous écouter, écrire, puis tenir le fil le jour venu, pour que vous n’ayez plus qu’à vous regarder.</p></div></div>' +
    '<div class="dp-b">' + photo('definition', 'dp-ph voile-ph para', '(max-width: 760px) 100vw, 34vw', '') + '</div>' +
    '</div>' +
    '<dl class="trois rv">' +
    '<div><dt>Où</dt><dd>Partout où vous avez envie d’être : en plein air, à l’abri, chez vous.</dd></div>' +
    '<div><dt>Quand</dt><dd>Le jour même du mariage civil, la veille, ou des années plus tard.</dd></div>' +
    '<div><dt>Pour qui</dt><dd>Pour tous les couples, croyants ou non, et pour bien d’autres moments de vie.</dd></div>' +
    '</dl></section>' +

    /* le sommaire des cérémonies */
    '<section class="sommaire" aria-label="Les cérémonies">' +
    '<div class="so-g"><div class="so-t">' + label('Au sommaire') + titre('Ce que je <em>célèbre</em>') +
    '<p class="chapo rv">Chaque cérémonie a sa page : touchez-en une pour la lire.</p>' +
    '<div class="so-grand rv" aria-hidden="true">' + spe.map(function (k, i) { return '<figure class="ph' + (i === 0 ? ' on' : '') + '">' + img('spe-' + k, '(max-width: 900px) 1px, 30vw', '') + '</figure>'; }).join('') + '</div></div>' +
    '<ol class="so-liste">' + spe.map(function (k, i) {
      return '<li class="rv"><a href="#ceremonies" data-page-lien="ceremonies" data-cible="c-' + k + '" data-i="' + i + '">' +
        '<span class="so-nom">' + SPE[k].t.replace(/^(Le |La |L’)/, '$1<em>') + '</em></span><span class="so-d">' + SPE[k].s + '</span>' +
        '<span class="so-ph" aria-hidden="true">' + img('spe-' + k, '(max-width: 760px) 30vw, 24vw', '') + '</span></a></li>';
    }).join('') +
    (speConnues ? '' : '<li class="rv vide"><span class="so-nom">' + ici('Ici, vos autres cérémonies') + '</span><span class="so-d">Renouvellement de vœux, baptême laïque, hommage : chacune aura sa page.</span></li>') +
    '</ol></div></section>' +

    /* qui je suis */
    '<section class="qui" aria-label="Qui je suis">' +
    '<div class="qui-g"><div class="qui-portrait rv"><div class="cadre-vide"><span>Ici, votre portrait</span><small>Une vraie photo de vous, pendant une cérémonie : c’est elle qui donne confiance.</small></div></div>' +
    '<div class="qui-t">' + label('Qui tiendra le micro') +
    titre(prenom ? 'Je m’appelle <em>' + e(prenom) + '</em>.' : 'Derrière le micro, <em>quelqu’un qui vous écoute</em>.') +
    (F.description ? '<blockquote class="citation rv">« ' + e(F.description) + ' »</blockquote>' : '<p class="chapo rv">' + ici('Ici, votre présentation : d’où vous venez, pourquoi vous célébrez, ce qui vous touche dans une histoire.') + '</p>') +
    '<dl class="faits rv">' +
    '<div><dt>Basé' + (femme ? 'e' : '') + '</dt><dd>' + (ville ? e(aVille.charAt(0).toUpperCase() + aVille.slice(1)) + (F.dans ? ', ' + e(F.dans) : '') : ici('Ici, votre ville')) + '</dd></div>' +
    '<div><dt>Je me déplace</dt><dd>' + (communes.length ? e(communes.join(', ')) + ', et là où vous célébrez' : ici('Ici, jusqu’où vous allez célébrer')) + '</dd></div>' +
    (F.creation ? '<div><dt>Depuis</dt><dd>' + e(F.creation) + '</dd></div>' : '') +
    (langues.length ? '<div><dt>Langues</dt><dd>Français, ' + e(langues.join(', ')) + '</dd></div>' : '') +
    '<div><dt>Cérémonies célébrées</dt><dd>' + ici('Ici, votre nombre') + '</dd></div></dl>' +
    (prenom ? '<p class="sign rv" aria-hidden="true"><span class="encre">' + e(prenom) + '</span></p>' : '') + '</div></div></section>' +

    /* la saison */
    '<section class="saison sombre" aria-label="La saison">' +
    '<div class="sa-g"><div class="sa-t">' + label(SAISON[0]) + titre(SAISON[1]) + '<p class="chapo rv">' + SAISON[2] + '</p>' +
    '<div class="cal rv" role="group" aria-label="Les samedis de l’été ' + anEte + '"><p class="lab">Les samedis de l’été ' + anEte + '</p>' +
    samedis.map(function (m) {
      return '<div class="cal-m"><span class="cal-n">' + MOIS[m[0]] + '</span><span class="cal-j">' + m[1].map(function (j) {
        return '<button type="button" class="jour" data-date="samedi ' + j + ' ' + MOIS[m[0]] + ' ' + anEte + '" aria-pressed="false">' + j + '</button>';
      }).join('') + '</span></div>';
    }).join('') +
    '<p class="cal-note">Touchez un samedi : il s’inscrit dans votre demande. Vos dates déjà prises apparaîtront ici, barrées.</p></div></div>' +
    '<div class="sa-ph">' + photo('saison', 'voile-ph para', '(max-width: 760px) 100vw, 40vw', '') + '</div></div></section>' +
    suivante(0);

  /* ================= L'ÉCRITURE ================= */
  var pEcriture =
    '<section class="ouv ouv-ecr">' +
    '<div class="ouv-g"><div class="ouv-t">' + label('L’écriture') +
    '<h1 class="t enorme">Vos mots,<br><em>écrits avec vous.</em></h1>' +
    '<p class="chapo rv">Une cérémonie laïque, c’est d’abord un texte. Pas un modèle que l’on adapte : votre histoire, cherchée avec vous, écrite pour être dite à voix haute devant ceux que vous aimez.</p></div>' +
    photo('ecr-hero', 'ouv-ph voile-ph', '(max-width: 760px) 100vw, 44vw', '', true) + '</div></section>' +

    /* la feuille de vélin qui se déplie */
    '<section class="velin-s" aria-label="Un exemple de texte">' +
    '<div class="velin-g"><div class="velin-t">' + label('Essayez') + titre('Écrivez vos prénoms, <em>la feuille fait le reste.</em>') +
    '<p class="chapo rv">Voici comment pourrait commencer votre cérémonie. Un début d’exemple, rien de plus : le vôtre sera écrit avec vous.</p>' +
    '<div class="noms rv"><label><span>Premier prénom</span><input class="blanc" data-champ="p1" maxlength="24" autocomplete="off" placeholder="Léa"></label>' +
    '<span class="et">&amp;</span><label><span>Second prénom</span><input class="blanc" data-champ="p2" maxlength="24" autocomplete="off" placeholder="Hugo"></label></div></div>' +
    '<div class="velin" id="velin"><div class="pli p1"><div class="face">' +
    '<p class="v-lab">Extrait, pour l’exemple</p><p>Chers amis, chères familles,</p><p>nous sommes réunis aujourd’hui pour <b class="np1">Léa</b> et <b class="np2">Hugo</b>. Avant de vous raconter comment tout a commencé, regardez-les une seconde : c’est la dernière fois que vous les voyez simplement amoureux.</p></div><i class="dos"></i></div>' +
    '<div class="pli p2"><div class="face"><p>Leur histoire commence <span class="ici">ici, le lieu de votre rencontre</span>. <b class="np1">Léa</b> dira que c’était un hasard. <b class="np2">Hugo</b> dira qu’il avait tout prévu. Nous avons mené l’enquête, et la vérité, comme souvent, se trouve quelque part entre les deux…</p></div></div>' +
    '<div class="pli p3"><div class="face"><p>Aujourd’hui, devant vous tous, ils ont choisi de se dire oui. Pas parce qu’une loi le demande, mais parce qu’ils en ont envie.</p><p class="v-sign"><span class="encre">' + e(prenom || 'votre ' + off) + '</span></p></div><i class="dos"></i></div>' +
    '</div></div></section>' +

    /* les rencontres, en chapitres */
    '<section class="chap-s" aria-label="Les rencontres">' +
    '<div class="chap-tete">' + label('Les rencontres') + titre('Quatre temps, <em>avant le grand jour.</em>', 'grand') + '</div>' +
    CHAPITRES.map(function (c, i) {
      return '<article class="chap ' + (i % 2 ? 'inv' : '') + '">' + photo('chap' + (i + 1), 'chap-ph voile-ph para', '(max-width: 760px) 100vw, 42vw', '') +
        '<div class="chap-t"><p class="lab rv">' + ['Premier temps', 'Deuxième temps', 'Troisième temps', 'Dernier temps'][i] + '</p><h3 class="t moyen">' + c[0] + '</h3><p class="rv">' + c[1] + '</p><p class="rv petit">' + ici(c[2]) + '</p></div></article>';
    }).join('') + '</section>' +

    '<section class="proches sombre" aria-label="Vos proches et vos vœux">' +
    '<div class="pr-g"><div>' + label('Vos proches, vos vœux') + titre('Ceux qui parlent, <em>ceux qui promettent.</em>') + '</div>' +
    '<div class="pr-t rv"><p>Un témoin, une sœur, un ami d’enfance veut prendre la parole ? Je l’accompagne : un texte, une lecture, une chanson, et je relie chaque intervention à votre histoire pour que tout s’enchaîne.</p>' +
    '<p>Vos vœux, ce sont vos mots. Si la page blanche vous fait peur, on les cherche ensemble : trois phrases sincères valent mieux qu’un long discours.</p></div></div></section>' +
    suivante(1);

  /* ================= LE JOUR J ================= */
  var NOEUD = '<svg class="noeud" viewBox="0 0 220 200" aria-hidden="true"><defs><linearGradient id="satin" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="var(--ruban)"/><stop offset=".45" stop-color="var(--ruban-c)"/><stop offset="1" stop-color="var(--ruban)"/></linearGradient></defs>' +
    '<path class="bou g" pathLength="1" d="M110 70 C 70 20, 18 30, 26 70 C 32 104, 80 92, 110 70"/>' +
    '<path class="bou d" pathLength="1" d="M110 70 C 150 20, 202 30, 194 70 C 188 104, 140 92, 110 70"/>' +
    '<path class="pan g" pathLength="1" d="M110 72 C 96 110, 70 140, 52 196"/>' +
    '<path class="pan d" pathLength="1" d="M110 72 C 124 110, 150 140, 168 196"/>' +
    '<ellipse class="coeur" cx="110" cy="71" rx="13" ry="11"/></svg>';
  var pJour =
    '<section class="ouv ouv-jour">' +
    '<div class="jour-g"><div class="ouv-t">' + label('Le jour J') +
    '<h1 class="t enorme">Une demi-heure <em>qu’on n’oublie pas.</em></h1>' +
    '<p class="chapo rv">Chaque cérémonie est différente, mais elle suit souvent le même fil, du premier accord de musique aux applaudissements. Voici le déroulé, moment par moment.</p></div>' +
    '<div class="ruban-z" id="ruban">' + NOEUD + '</div></div></section>' +

    '<section class="prog-s" aria-label="Le déroulé">' +
    '<div class="prog-g"><aside class="carton" aria-hidden="true"><p class="lab">Programme</p><p class="c-titre">La cérémonie</p><ol class="c-liste">' +
    MOMENTS.map(function (m, i) { return '<li data-i="' + i + '">' + m[0] + '</li>'; }).join('') + '</ol><p class="c-pied">Environ quarante minutes</p></aside>' +
    '<div class="prog-l">' + MOMENTS.map(function (m, i) {
      return '<article class="mom" data-i="' + i + '">' + photo('m' + (i + 1), 'mom-ph voile-ph', '(max-width: 760px) 100vw, 46vw', '') +
        '<div class="mom-t"><h3 class="t moyen">' + m[0] + '</h3><p>' + m[1] + '</p></div></article>';
    }).join('') + '</div></div></section>' +

    '<section class="rit-s" aria-label="Les rituels">' +
    '<div class="rit-tete">' + label('Les rituels') + titre('Un geste, <em>que tout le monde voit.</em>', 'grand') +
    '<p class="chapo rv">Choisissez celui qui vous parle : il s’ajoute à votre demande. Rien n’est obligatoire, tout se discute.</p></div>' +
    '<div class="rit-g"><div class="rit-l" role="tablist" aria-label="Les rituels">' + RITUELS.map(function (r, i) {
      return '<button type="button" role="tab" class="rit-b' + (i === 0 ? ' on' : '') + '" data-r="' + r[0] + '" aria-selected="' + (i === 0) + '" aria-controls="rit-p">' + r[1].replace(/^(Le |La |L’|Les )/, '<small>$1</small>') + '</button>';
    }).join('') + '</div>' +
    '<div class="rit-p" id="rit-p" role="tabpanel"><div class="rit-photos">' + RITUELS.map(function (r, i) { return photo('r-' + r[0], 'rit-ph' + (i === 0 ? ' on' : ''), '(max-width: 760px) 100vw, 40vw', ''); }).join('') + '</div>' +
    '<div class="rit-t">' + RITUELS.map(function (r, i) {
      return '<div class="rit-txt' + (i === 0 ? ' on' : '') + '" data-r="' + r[0] + '"><h3 class="t moyen">' + r[1] + '</h3><p>' + r[2] + '</p></div>';
    }).join('') +
    '<button type="button" class="bt plein" id="rit-choix" aria-pressed="false">Ajouter à ma demande</button><p class="rit-etat" id="rit-etat" aria-live="polite"></p></div></div></div></section>' +
    suivante(2);

  /* ================= LES CÉRÉMONIES ================= */
  var pCeremonies =
    '<section class="ouv ouv-cer">' + label('Les cérémonies') +
    '<h1 class="t enorme">Pas seulement <em>des mariages.</em></h1>' +
    '<p class="chapo rv">' + (spe.length > 1 ? 'Une cérémonie laïque peut accompagner bien des moments de vie. Voici celles que je célèbre.' : 'Le mariage d’abord. Et d’autres cérémonies, si vous le voulez.') + '</p>' +
    '<nav class="cer-nav rv" aria-label="Les cérémonies">' + spe.map(function (k) { return '<a href="#ceremonies" data-cible="c-' + k + '">' + SPE[k].court + '</a>'; }).join('') + '</nav></section>' +
    spe.map(function (k, i) {
      var d = SPE[k];
      return '<section class="cer cer-' + k + (i % 2 ? ' inv' : '') + (k === 'hommage' ? ' sombre' : '') + '" id="c-' + k + '" aria-label="' + e(d.t) + '">' +
        '<div class="cer-g"><div class="cer-ph">' + photo('spe-' + k, 'cp1 voile-ph para', '(max-width: 760px) 100vw, 40vw', '') + photo('spe2-' + k, 'cp2 voile-ph', '(max-width: 760px) 50vw, 18vw', '') + '</div>' +
        '<div class="cer-t">' + label(d.court) + titre(d.t.replace(/^(Le |La |L’)/, '$1<em>') + '</em>', 'grand') + '<p class="chapo rv">' + d.c + '</p>' +
        '<dl class="cer-q rv">' + d.q.map(function (q) { return '<div><dt>' + q[0] + '</dt><dd>' + q[1] + '</dd></div>'; }).join('') + '</dl>' +
        '<a class="bt ' + (k === 'hommage' ? 'clair' : 'plein') + ' rv" href="#contact" data-page-lien="contact" data-type="' + k + '">' + (k === 'hommage' ? 'Prendre contact' : 'En parler') + '</a></div></div></section>';
    }).join('') +
    (speConnues ? '' : '<section class="cer cer-vide"><div class="cer-vide-g rv"><p class="lab">Et ensuite</p><p class="t moyen">' + ici('Ici, vos autres cérémonies') + '</p><p>Renouvellement de vœux, baptême laïque, cérémonie d’hommage : chaque cérémonie que vous célébrez aura sa double page, avec ses photos.</p></div></section>') +
    '<section class="galerie" aria-label="Vos cérémonies en images">' + label(VOS.length ? 'En images' : 'Vos cérémonies en images') +
    (VOS.length ? titre('Mes cérémonies, <em>en images.</em>') + '<div class="gal g' + Math.min(VOS.length, 9) + '">' + VOS.slice(0, 12).map(function (v, i) {
      return '<figure class="ph vos voile-ph gal-' + i + (v.h > v.l ? ' haut' : '') + '"><img src="' + e(v.f) + '" alt="" loading="lazy" decoding="async"></figure>';
    }).join('') + '</div>' :
      titre('Ici, <em>vos photos.</em>') + '<div class="gal-vide rv"><span>Ici, vos plus belles cérémonies</span><span>Les mains, les rires, les lieux</span><span>Instagram, Facebook, votre fiche Google : on les reprend</span></div>') +
    '</section>' + suivante(3);

  /* ================= CONTACT : la demande composée comme un faire-part ================= */
  var options = spe.map(function (k) { return '<option value="' + k + '">' + TYPES[k] + '</option>'; }).join('');
  var pContact =
    '<section class="ouv ouv-contact">' + label('Contact') +
    '<h1 class="t enorme">Composez <em>votre demande.</em></h1>' +
    '<p class="chapo rv">La date, le lieu, vos invités : dites-moi l’essentiel, je vous réponds pour en parler.</p></section>' +

    '<section class="faire" aria-label="Votre demande">' +
    '<div class="fp-g"><form class="carte-fp rv" id="carte" autocomplete="off" onsubmit="return false">' +
    '<p class="lab">Demande de cérémonie</p>' +
    '<p class="fp-noms"><input class="blanc grand-b" data-champ="p1" maxlength="24" placeholder="Prénom" aria-label="Premier prénom"><span class="et">&amp;</span><input class="blanc grand-b" data-champ="p2" maxlength="24" placeholder="Prénom" aria-label="Second prénom"></p>' +
    '<p class="fp-l">souhaitent une cérémonie <select class="blanc" data-champ="type" aria-label="La cérémonie">' + options + '</select></p>' +
    '<p class="fp-l">le <input class="blanc" data-champ="date" maxlength="40" placeholder="samedi 12 juin" aria-label="La date"></p>' +
    '<p class="fp-l">à <input class="blanc" data-champ="lieu" maxlength="50" placeholder="le lieu, la commune" aria-label="Le lieu"></p>' +
    '<p class="fp-l">entourés d’environ <input class="blanc court" data-champ="invites" inputmode="numeric" maxlength="4" placeholder="80" aria-label="Le nombre d’invités"> invités</p>' +
    '<p class="fp-l fp-rit" id="fp-rit" hidden>avec le rituel <b id="fp-rit-b"></b></p>' +
    '<label class="fp-mot"><span class="lab">Un mot, si vous voulez</span><textarea class="blanc" data-champ="mot" rows="3" maxlength="400" placeholder="Comment vous vous êtes rencontrés, ce dont vous rêvez…"></textarea></label>' +
    '</form>' +
    '<div class="envoi rv"><div class="enveloppe" aria-hidden="true"><i class="en-dos"></i><i class="en-rabat"></i><p class="en-a"><small>À l’attention de</small>' + e(prenom || nom) + '<span>' + e(prenom ? nom : metier) + (ville ? ', ' + e(ville) : '') + '</span></p></div>' +
    '<p class="lab">Votre message</p><p class="apercu-msg" id="msg" aria-live="polite"></p>' +
    '<div class="envoyer">' +
    (mobile ? '<a class="bt plein" id="bt-sms" href="#">Envoyer par SMS</a>' : '') +
    (mail ? '<a class="bt ' + (mobile ? 'lien' : 'plein') + '" id="bt-mail" href="#">Envoyer par e-mail</a>' : '') +
    '<button type="button" class="bt lien" id="bt-copie">Copier le message</button></div>' +
    '<p class="petit">Le message s’ouvre sur votre téléphone, prêt à partir.</p></div></div></section>' +

    '<section class="coord sombre" aria-label="Coordonnées">' +
    '<div class="co-g"><div>' + label('Ou plus simplement') + titre(tel ? '<a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : ici('Ici, votre numéro')) +
    (mail ? '<p class="co-mail"><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    ((F.instagram || F.facebook) ? '<p class="co-res">' + (F.instagram ? '<a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') + (F.facebook ? '<a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') + '</p>' : '') + '</div>' +
    '<dl class="faits"><div><dt>Où</dt><dd>' + (ville ? e(ville) + (F.cp ? ' (' + e(F.cp) + ')' : '') : ici('Ici, votre ville')) + '</dd></div>' +
    '<div><dt>Jusqu’où</dt><dd>' + (communes.length ? e(communes.join(', ')) + ', et au-delà sur demande' : ici('Ici, votre secteur')) + '</dd></div>' +
    '<div><dt>Quand m’écrire</dt><dd>' + ici('Ici, vos horaires') + '</dd></div></dl></div></section>' +

    '<section class="faq" aria-label="Questions fréquentes">' +
    '<div class="faq-g"><div class="faq-t">' + label('Avant de m’écrire') + titre('Les questions <em>qu’on me pose.</em>', 'grand') + photo('faq', 'voile-ph para', '(max-width: 760px) 100vw, 30vw', '') + '</div>' +
    '<div class="faq-l">' + QUESTIONS.map(function (q, i) {
      return '<details class="q rv"' + (i === 0 ? ' open' : '') + '><summary><span>' + q[0] + '</span><i aria-hidden="true"></i></summary><div class="rep"><p>' + q[1] + '</p></div></details>';
    }).join('') + '</div></div></section>';

  /* ================= la page entière ================= */
  var CONTENUS = { accueil: pAccueil, ecriture: pEcriture, jour: pJour, ceremonies: pCeremonies, contact: pContact };
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  /* typographie française : espace insécable avant ? ! : ; » et après « */
  function insecables(h) { return h.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  document.body.innerHTML = insecables('<a class="evite" href="#contenu">Aller au contenu</a>' +
    '<p class="prepare"><a href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil" data-page-lien="accueil"><b>' + e(nom) + '</b><small>' + e(metier) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<a class="bt plein petit" href="#contact" data-page-lien="contact">Demander une date</a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-l">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '"><b>' + p[1] + '</b><small>' + p[2] + '</small></a>'; }).join('') + '</div>' +
    '<div class="menu-bas">' + (tel ? '<a class="bt plein" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '') + '<button class="bt lien" id="fermer-menu" type="button">Fermer</button></div></nav>' +
    '<div class="voile" id="voile" aria-hidden="true"><div class="voile-toile"><p class="lab" id="voile-n"></p><p class="voile-t" id="voile-t"></p></div></div>' +
    '<main id="contenu" tabindex="-1">' + ids.map(function (id) { return '<div class="page" data-page="' + id + '">' + CONTENUS[id] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied">' +
    '<div class="pied-g"><div><p class="lab">' + e(nom) + '</p><p class="pied-t">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p></div>' +
    '<div class="pied-pages"><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul>' +
    '<ul class="plus">' + PLUS.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div></div>' +
    '<p class="pied-note">Maquette privée préparée pour ' + e(nom) + (ville ? ', ' + e(aVille) : '') + '. Rien n’est en ligne, rien n’est figé. Les passages en italique soulignés (« Ici, … ») attendent vos mots, vos photos et vos tarifs.' +
    ' Une cérémonie laïque n’a pas de valeur légale : seul le mariage civil en mairie en a une.</p>' +
    (illu ? '<p class="pied-note">Photos d’illustration' + (VOS.length ? ' (hors vos photos)' : '') + ', à remplacer par les vôtres : Pexels, ' + e((F.credits || []).join(', ')) + '.</p>' : '') +
    '<div class="pied-bas"><a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites pour les indépendants</small></span></a>' +
    '<a class="bt plein" href="#contact" data-page-lien="contact">Demander une date</a></div></footer>' +
    '<p class="repondre">Cette maquette vous plaît ? Répondez simplement au message.</p>');

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function versY(y, vite) { if (lenis) lenis.scrollTo(y, { immediate: !!vite, force: true, duration: 1.4 }); else window.scrollTo(0, y); }

  /* les titres : chaque mot monte de derrière sa ligne */
  $$('h1.t, h2.t, h3.t, .h-titre .mot').forEach(function (el) {
    if (el.classList.contains('mot')) { el.innerHTML = '<span class="mi">' + el.innerHTML + '</span>'; return; }
    var n = 0;
    (function couper(noeud) {
      Array.prototype.slice.call(noeud.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/([ \t\n]+)/).forEach(function (w) {
            if (!w) return;
            if (/^[ \t\n]+$/.test(w)) { f.appendChild(document.createTextNode(' ')); return; }
            var m = document.createElement('span'); m.className = 'mot'; var i = document.createElement('span'); i.className = 'mi'; i.textContent = w;
            i.style.transitionDelay = (n++ * 0.07) + 's'; m.appendChild(i); f.appendChild(m);
          });
          noeud.replaceChild(f, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR' && c.tagName !== 'A' && !c.classList.contains('ici')) couper(c);
        else if (c.nodeType === 1 && (c.tagName === 'A' || c.classList.contains('ici'))) { var m = document.createElement('span'); m.className = 'mot'; var i = document.createElement('span'); i.className = 'mi'; i.style.transitionDelay = (n++ * 0.07) + 's'; c.parentNode.replaceChild(m, c); i.appendChild(c); m.appendChild(i); }
      });
    })(el);
    el.classList.add('rv');
  });
  $$('.h-titre .mi').forEach(function (m, i) { m.style.transitionDelay = (0.25 + i * 0.12) + 's'; });

  /* apparitions */
  var vigie = null, veille = null;
  if ('IntersectionObserver' in window) {
    vigie = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); }); }, { rootMargin: '200px 0px' });
  }
  $$('.rv, .voile-ph, .velin, .sign, .v-sign, .chap, .mom, .enveloppe').filter(function (el) { return !el.closest('.heros'); }).forEach(function (el) { if (vigie && !calme) vigie.observe(el); else el.classList.add('vu'); });

  $$('.heros').forEach(function (el) { if (veille) veille.observe(el); });

  /* parallaxe douce et ruban : positions mesurées au repos, jamais pendant le défilement */
  var paras = [], vh = window.innerHeight, vw = window.innerWidth, ruban = null, rubanZ = $('#ruban');
  var pageActive = null;
  function mesurer() {
    vh = window.innerHeight; vw = window.innerWidth;
    var sy = window.scrollY;
    paras = $$('.page.active .para').map(function (el) { var r = el.getBoundingClientRect(); return { img: el.querySelector('img'), m: r.top + sy + r.height / 2 }; }).filter(function (p) { return p.img; });
    if (rubanZ && pageActive === 'jour') { var r = rubanZ.getBoundingClientRect(); ruban = { haut: r.top + sy, h: r.height }; } else ruban = null;
  }
  var tMes;
  function remesurer() { clearTimeout(tMes); tMes = setTimeout(mesurer, 150); }
  window.addEventListener('resize', remesurer);
  var bouts = $$('#ruban .bou, #ruban .pan'), coeur = $('#ruban .coeur'), dernierRuban = -1;
  function image(sy) {
    if (calme) return;
    var amp = vw < 760 ? 18 : 36;
    for (var i = 0; i < paras.length; i++) {
      var p = paras[i], d = (p.m - sy - vh / 2) / vh;
      if (d < -1.4 || d > 1.4) continue;
      p.img.style.transform = 'translate3d(0,' + (d * amp).toFixed(1) + 'px,0) scale(1.08)';
    }
    if (ruban) {
      /* le nœud se défait à mesure qu'on descend dans la page */
      var q = (sy + vh * 0.35 - ruban.haut) / (ruban.h + vh * 0.2);
      q = q < 0 ? 0 : q > 1 ? 1 : q;
      var k = Math.round(q * 200) / 200;
      if (k !== dernierRuban) {
        dernierRuban = k;
        bouts[0].style.strokeDashoffset = bouts[1].style.strokeDashoffset = (k * 0.98).toFixed(3);
        bouts[2].style.transform = 'translate(' + (-k * 26).toFixed(1) + 'px,' + (k * 6).toFixed(1) + 'px) rotate(' + (k * 8).toFixed(1) + 'deg)';
        bouts[3].style.transform = 'translate(' + (k * 26).toFixed(1) + 'px,' + (k * 6).toFixed(1) + 'px) rotate(' + (-k * 8).toFixed(1) + 'deg)';
        coeur.style.transform = 'scale(' + (1 - k * 0.85).toFixed(3) + ')';
        rubanZ.classList.toggle('defait', k > 0.96);
      }
    }
  }
  var tete = $('#tete'), colle = false;
  function surDefile(sy) {
    var c = sy > 40;
    if (c !== colle) { colle = c; tete.classList.toggle('colle', c); }
    image(sy);
  }
  if (lenis) {
    lenis.on('scroll', function (l) { surDefile(l.scroll); });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  } else {
    var attendu = false;
    window.addEventListener('scroll', function () { if (attendu) return; attendu = true; requestAnimationFrame(function () { attendu = false; surDefile(window.scrollY); }); }, { passive: true });
  }

  /* ---------------- les pages, et le voile entre deux pages ---------------- */
  var voile = $('#voile'), voileT = $('#voile-t'), voileN = $('#voile-n'), enCours = false;
  function activer(id, cible) {
    pageActive = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('[data-page-lien]').forEach(function (a) { var on = a.dataset.pageLien === id && !a.closest('.page'); a.classList.toggle('ici-page', on); if (on && a.closest('.nav')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var titrePage = PAGES[ids.indexOf(id)];
    document.title = (id === 'accueil' ? '' : titrePage[1] + ', ') + nom + ', ' + metier.charAt(0).toLowerCase() + metier.slice(1) + (ville ? ' ' + aVille : '');
    var y = 0;
    if (cible) { var c = document.getElementById(cible); if (c) y = c.getBoundingClientRect().top + window.scrollY - (vw < 900 ? 70 : 90); }
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else window.scrollTo(0, y);
    surDefile(y);
    mesurer();
  }
  function aller(id, cible, sansVoile) {
    if (ids.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === pageActive) {
      if (cible) { var c = document.getElementById(cible); if (c) versY(c.getBoundingClientRect().top + window.scrollY - (vw < 900 ? 70 : 90)); }
      else versY(0);
      return;
    }
    if (enCours) return;
    if (sansVoile || calme) { activer(id, cible); return; }
    enCours = true;
    var p = PAGES[ids.indexOf(id)];
    voileN.textContent = p[1]; voileT.textContent = p[2];
    voile.classList.remove('leve'); voile.classList.add('tombe');
    setTimeout(function () {
      activer(id, cible);
      voile.classList.add('leve');
      setTimeout(function () { voile.classList.remove('tombe', 'leve'); enCours = false; }, 1150);
    }, 760);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page-lien], a[data-cible]');
    if (!a) return;
    ev.preventDefault();
    var id = a.dataset.pageLien || pageActive, cible = a.dataset.cible || '';
    if (a.dataset.type && SPE[a.dataset.type]) { S.type = a.dataset.type; remplir(); }
    if (id !== pageActive) { try { history.pushState(null, '', '#' + id); } catch (x) {} }
    aller(id, cible);
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1)); });

  /* menu du téléphone */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (menu.hidden) return; menu.classList.remove('ouvert'); btMenu.setAttribute('aria-expanded', 'false'); setTimeout(function () { menu.hidden = true; }, 420); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    if (!menu.hidden) { fermerMenu(); return; }
    menu.hidden = false; requestAnimationFrame(function () { menu.classList.add('ouvert'); });
    btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    var a = $('a', menu); if (a) a.focus();
  });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- le sommaire : la photo de la cérémonie survolée se dévoile ---------------- */
  var grands = $$('.so-grand .ph');
  $$('.so-liste a').forEach(function (a) {
    function montrer() { var i = +a.dataset.i; grands.forEach(function (g, j) { g.classList.toggle('on', j === i); }); }
    a.addEventListener('mouseenter', montrer); a.addEventListener('focus', montrer);
  });

  /* ---------------- la saison : un samedi touché devient la date ---------------- */
  $$('.jour').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      $$('.jour').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', String(on));
      S.date = on ? b.dataset.date : '';
      remplir();
    });
  });

  /* ---------------- les rituels ---------------- */
  var ritCourant = RITUELS[0][0], btChoix = $('#rit-choix'), ritEtat = $('#rit-etat');
  function majRituel() {
    var choisi = S.rituel === ritCourant;
    btChoix.setAttribute('aria-pressed', String(choisi));
    btChoix.textContent = choisi ? 'Retirer de ma demande' : 'Ajouter à ma demande';
    var r = RITUELS.filter(function (x) { return x[0] === S.rituel; })[0];
    ritEtat.textContent = r ? 'Dans votre demande : ' + r[3] + '.' : '';
    $$('.rit-b').forEach(function (b) { b.classList.toggle('choisi', b.dataset.r === S.rituel); });
  }
  $$('.rit-b').forEach(function (b, i) {
    b.addEventListener('click', function () {
      ritCourant = b.dataset.r;
      $$('.rit-b').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', String(x === b)); });
      $$('.rit-ph').forEach(function (p, j) { p.classList.toggle('on', j === i); });
      $$('.rit-txt').forEach(function (t) { t.classList.toggle('on', t.dataset.r === ritCourant); });
      majRituel();
    });
  });
  btChoix.addEventListener('click', function () { S.rituel = S.rituel === ritCourant ? '' : ritCourant; majRituel(); remplir(); });

  /* ---------------- le programme : la ligne du moment lu prend l'encre ---------------- */
  var lignes = $$('.c-liste li');
  if ('IntersectionObserver' in window) {
    var lu = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { var i = +x.target.dataset.i; lignes.forEach(function (l, j) { l.classList.toggle('on', j === i); l.classList.toggle('fait', j < i); }); } });
    }, { rootMargin: '-42% 0px -42% 0px' });
    $$('.mom').forEach(function (m) { lu.observe(m); });
  }

  /* ---------------- la demande ---------------- */
  var champs = $$('[data-champ]');
  champs.forEach(function (c) {
    c.addEventListener('input', function () {
      var v = c.value; if (c.dataset.champ === 'invites') v = v.replace(/\D/g, '');
      S[c.dataset.champ] = v;
      if (c.dataset.champ === 'date') $$('.jour').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.date === v)); });
      remplir(c);
    });
  });
  function message() {
    var noms = S.p1 && S.p2 ? S.p1 + ' et ' + S.p2 : (S.p1 || S.p2);
    var r = RITUELS.filter(function (x) { return x[0] === S.rituel; })[0];
    var l = ['Bonjour' + (prenom ? ' ' + prenom : '') + ','];
    l.push((noms ? 'Nous sommes ' + noms + '. Nous' : 'Nous') + ' aimerions une cérémonie ' + TYPES[S.type] + (S.date ? ', le ' + S.date : '') + (S.lieu ? ', à ' + S.lieu : '') + (S.invites ? ', avec environ ' + S.invites + ' invités' : '') + '.');
    if (r) l.push('Le rituel qui nous plaît : ' + r[3] + '.');
    if (S.mot) l.push(S.mot);
    l.push((S.date ? 'Êtes-vous disponible à cette date ? ' : '') + 'Pouvons-nous en parler ?');
    l.push('Merci !');
    return l.join('\n');
  }
  var msg = $('#msg'), btSms = $('#bt-sms'), btMail = $('#bt-mail');
  function remplir(source) {
    champs.forEach(function (c) { if (c !== source && c.value !== (S[c.dataset.champ] || '') && c.dataset.champ !== 'type') c.value = S[c.dataset.champ] || ''; if (c.dataset.champ === 'type') c.value = S.type; });
    $$('.np1').forEach(function (b) { b.textContent = S.p1 || 'Léa'; });
    $$('.np2').forEach(function (b) { b.textContent = S.p2 || 'Hugo'; });
    var r = RITUELS.filter(function (x) { return x[0] === S.rituel; })[0];
    $('#fp-rit').hidden = !r; $('#fp-rit-b').textContent = r ? r[1].replace(/^(Le |La |L’|Les )/, function (m) { return { 'Le ': 'du ', 'La ': 'de la ', 'L’': 'de l’', 'Les ': 'des ' }[m]; }) : '';
    var t = message();
    msg.textContent = t;
    if (btSms) btSms.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(t);
    if (btMail) btMail.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de cérémonie ' + TYPES[S.type]) + '&body=' + encodeURIComponent(t);
  }
  var carte = $('#carte'), env = $('.enveloppe');
  function glisser() { if (calme) return; env.classList.remove('part'); void env.offsetWidth; env.classList.add('part'); setTimeout(function () { env.classList.remove('part'); }, 2600); }
  if (btSms) btSms.addEventListener('click', glisser);
  if (btMail) btMail.addEventListener('click', glisser);
  $('#bt-copie').addEventListener('click', function () {
    var b = this, t = message();
    function ok() { b.textContent = 'Message copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 2200); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { ok(); });
    else { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (x) {} a.remove(); ok(); }
  });
  carte.addEventListener('submit', function (ev) { ev.preventDefault(); });
  remplir();

  /* ---------------- l'ouverture (07/12, remplace le faire-part Bonjour) : le carton se compose ----------------
     Le chargement : sur le papier, un carton de faire-part (la grande photo de l'accueil, bordée d'un filet fin) ; le vélin
     qui la couvre se soulève à mesure que la page se prépare et la photo devient nette, le geste de toutes les photos du
     site. À côté (ou au-dessus au téléphone), le nom puis le titre de l'accueil montent mot à mot, déjà composés comme dans
     la page. Quand les polices et la photo sont prêtes (1,3 s au moins, 2,5 s au plus), le carton s'agrandit jusqu'au cadre
     exact de la grande photo, le titre glisse à sa place et la page apparaît autour : rien ne saute.
     ?ouverture=x fige le chargement (0 à 1, pour les captures) ; window.OUVERTURE.debut marque le départ de la transition. */
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  function e3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function e4(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function sortie(t) { return 1 - Math.pow(1 - t, 3); }
  function polices(els) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(els.filter(Boolean).map(function (el) {
      var c = getComputedStyle(el);
      return document.fonts.load(c.fontStyle + ' ' + c.fontWeight + ' 40px ' + c.fontFamily, el.textContent || 'a').catch(function () {});
    })).then(function () { return document.fonts.ready; });
  }
  function attendre(imgs, max, els) {
    var l = [polices(els || [])];
    imgs.forEach(function (im) {
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function ouvrir() {
    var T_MIN = 1300, T_MAX = 2500, T_TR = 1200;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    if (lenis) lenis.stop();
    var heros = $('.page.active .heros'), h1 = $('.h-titre', heros), lab = $('.h-lab', heros);
    var cible = $('.h-grande', heros), cibleImg = cible && $('img', cible);
    var ouv = document.createElement('div');
    ouv.className = 'ouv'; ouv.id = 'ouv'; ouv.setAttribute('aria-hidden', 'true');
    ouv.innerHTML = '<div class="ouv-fond"></div><div class="ouv-ph"><img alt=""><i class="ouv-velin"></i><i class="ouv-filet"></i></div><div class="ouv-txt"><p class="lab ouv-lab">' + (lab ? lab.innerHTML : '') + '</p><p class="ouv-nom"></p></div>';
    document.body.appendChild(ouv);
    var fond = $('.ouv-fond', ouv), txt = $('.ouv-txt', ouv), nomEl = $('.ouv-nom', ouv), labEl = $('.ouv-lab', ouv);
    var vol = $('.ouv-ph', ouv), volImg = $('img', vol), velin = $('.ouv-velin', ouv), filet = $('.ouv-filet', ouv);
    if (cibleImg) { volImg.src = cibleImg.currentSrc || cibleImg.getAttribute('src'); volImg.style.objectPosition = getComputedStyle(cibleImg).objectPosition; }
    else vol.style.display = 'none';
    var mots = [], boites = [], A = [], B = [], LA = null, LB = null, D = null, C = null, CI = null, CR = null, posee = true;
    var pretes = false, aff = 0, construit = false, dessus = false, cote = '';
    function construire() {
      if (construit) return; construit = true;
      var cs = getComputedStyle(h1);
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'fontStretch', 'letterSpacing', 'fontVariationSettings'].forEach(function (k) { nomEl.style[k] = cs[k]; });
      // le titre recomposé tel qu'il est dans la page : mêmes lignes, même retrait de chaque ligne, même écart avec le nom
      var rh = h1.getBoundingClientRect(), lignes = [], haut = null;
      $$('.mot', h1).forEach(function (c) { var r = c.getBoundingClientRect(); if (haut === null || Math.abs(r.top - haut) > 4) { lignes.push([]); haut = r.top; } lignes[lignes.length - 1].push(c); });
      var cm = getComputedStyle($('.mot', h1)), pad = cm.paddingTop + ' ' + cm.paddingRight + ' ' + cm.paddingBottom + ' ' + cm.paddingLeft, mar = cm.marginTop + ' ' + cm.marginRight + ' ' + cm.marginBottom + ' ' + cm.marginLeft;
      nomEl.innerHTML = lignes.map(function (l) {
        return '<span class="ln" style="padding-left:' + (l[0].getBoundingClientRect().left - rh.left - (parseFloat(cm.marginLeft) || 0)).toFixed(1) + 'px">' + l.map(function (c) {
          var it = !!c.closest('em'), mot = '<span class="m" style="padding:' + pad + ';margin:' + mar + '"><span>' + c.firstElementChild.innerHTML + '</span></span>';
          return it ? '<em>' + mot + '</em>' : mot;
        }).join(' ') + '</span>';
      }).join('');
      boites = $$('.m', nomEl); mots = $$('.m > span', nomEl);
      if (lab) { var rl = lab.getBoundingClientRect(); labEl.style.marginBottom = Math.max(0, rh.top - rl.bottom).toFixed(1) + 'px'; labEl.style.paddingLeft = Math.max(0, rl.left - rh.left).toFixed(1) + 'px'; }
      var rc = cible && cible.getBoundingClientRect();
      dessus = !!rc && rh.top + rh.height / 2 < rc.top + rc.height / 2;
      cote = !!rc && innerWidth > 900 && (rh.right <= rc.left + 30 || rh.left >= rc.right - 30) ? (rh.left < rc.left ? 'g' : 'd') : '';
      placer();
    }
    // la composition : le carton et le texte, l'un sous l'autre (téléphone) ou côte à côte (ordinateur)
    function placer() {
      var vw = innerWidth, vh = innerHeight;
      var tw = construit ? txt.offsetWidth : 0, th = construit ? txt.offsetHeight : 120;
      var h, w;
      if (cote) { h = Math.round(Math.min(vh * .56, 560)); w = Math.round(h * .75); }
      else { w = Math.round(Math.min(vw * .6, 300)); h = Math.round(Math.min(w * 1.33, vh - th - 140)); w = Math.round(Math.min(w, h * .8)); }
      if (cote) {
        var gx = Math.round(Math.max(56, vw * .06)), x0 = Math.round((vw - (tw + gx + w)) / 2);
        D = { x: cote === 'g' ? x0 + tw + gx : x0, y: Math.round((vh - h) / 2), w: w, h: h };
        txt.style.left = (cote === 'g' ? x0 : x0 + w + gx) + 'px'; txt.style.top = Math.round((vh - th) / 2) + 'px';
      } else {
        var g = Math.round(Math.max(26, vh * .04)), y0 = Math.round((vh - (h + g + th)) / 2);
        D = { x: Math.round((vw - w) / 2), y: dessus ? y0 + th + g : y0, w: w, h: h };
        txt.style.left = Math.round(Math.max(16, (vw - tw) / 2)) + 'px'; txt.style.top = (dessus ? y0 : y0 + h + g) + 'px';
      }
    }
    function boite(el, b) { el.style.left = b.x.toFixed(1) + 'px'; el.style.top = b.y.toFixed(1) + 'px'; el.style.width = b.w.toFixed(1) + 'px'; el.style.height = b.h.toFixed(1) + 'px'; }
    // une image du chargement (p de 0 à 1)
    function charge(p) {
      var c = pretes ? p : Math.min(p, .86);
      aff = fige != null ? c : aff + (c - aff) * .12;
      boite(vol, D);
      var a = sortie(borne(p / .3, 0, 1));
      vol.style.opacity = a.toFixed(3);
      vol.style.transform = 'translate3d(0,' + (24 * (1 - a)).toFixed(1) + 'px,0)';
      var lv = e3(borne((aff - .12) / .82, 0, 1));
      velin.style.transform = 'translate3d(0,' + (-118 * lv).toFixed(2) + '%,0)';
      volImg.style.filter = 'blur(' + (7 * (1 - lv)).toFixed(2) + 'px) saturate(' + (.82 + .18 * lv).toFixed(3) + ')';
      volImg.style.transform = 'scale(' + (1.1 - .06 * lv).toFixed(4) + ')';
      if (!construit) return;
      txt.style.opacity = 1;
      var la = sortie(borne((p - .04) / .4, 0, 1));
      labEl.style.opacity = la.toFixed(3); labEl.style.transform = 'translate3d(0,' + (14 * (1 - la)).toFixed(1) + 'px,0)';
      var n = mots.length;
      mots.forEach(function (sp, i) { var u = sortie(borne((p - .2 - i / Math.max(1, n) * .34) / .46, 0, 1)); sp.style.transform = 'translate3d(0,' + (118 * (1 - u)).toFixed(2) + '%,0)'; });
    }
    var anciens = [];
    function sansTransition(el) { if (el) { anciens.push([el, el.style.transition]); el.style.transition = 'none'; } }
    function revelerAutour() {
      $$('.mi', h1).forEach(sansTransition); sansTransition(lab);
      if (cible) { sansTransition(cibleImg); cible.classList.add('ouv-net'); cible.style.visibility = 'hidden'; }
      if (lab) lab.style.visibility = 'hidden';
      pret(); // la page apparaît : le reste de l'accueil arrive avec ses propres délais
    }
    function mesurerTransition() {
      mots.forEach(function (sp) { sp.style.transform = 'none'; });
      labEl.style.opacity = 1; labEl.style.transform = 'none';
      A = boites.map(function (b) { return b.getBoundingClientRect(); });
      B = $$('.mot', h1).map(function (b) { return b.getBoundingClientRect(); });
      if (lab) { LA = labEl.getBoundingClientRect(); LB = lab.getBoundingClientRect(); }
      if (cible) {
        var r = cible.getBoundingClientRect(), ri = cibleImg.getBoundingClientRect();
        C = { x: r.left, y: r.top, w: r.width, h: r.height };
        CI = { x: ri.left - r.left, y: ri.top - r.top, w: ri.width, h: ri.height };
        posee = r.width > 0 && r.top < innerHeight - 90;
      }
      vol.style.opacity = 1; vol.style.transform = 'none'; velin.style.display = 'none'; volImg.style.filter = 'none';
    }
    function transition(k) {
      boites.forEach(function (b, i) {
        var u = e4(borne((k - .04 - i * .018) / .8, 0, 1));
        b.style.transform = 'translate3d(' + ((B[i].left - A[i].left) * u).toFixed(2) + 'px,' + ((B[i].top - A[i].top) * u).toFixed(2) + 'px,0)';
      });
      if (lab) { var ul = e4(borne(k / .8, 0, 1)); labEl.style.transform = 'translate3d(' + ((LB.left - LA.left) * ul).toFixed(2) + 'px,' + ((LB.top - LA.top) * ul).toFixed(2) + 'px,0)'; }
      filet.style.opacity = (1 - borne(k / .35, 0, 1)).toFixed(3);
      if (cible) {
        var u = e4(borne(k / .9, 0, 1));
        if (posee) {
          boite(vol, { x: D.x + (C.x - D.x) * u, y: D.y + (C.y - D.y) * u, w: D.w + (C.w - D.w) * u, h: D.h + (C.h - D.h) * u });
          var s0 = Math.max(D.w / CI.w, D.h / CI.h) * 1.04, I0 = { x: (D.w - CI.w * s0) / 2, y: (D.h - CI.h * s0) / 2, w: CI.w * s0, h: CI.h * s0 };
          volImg.style.transform = 'none';
          boite(volImg, { x: I0.x + (CI.x - I0.x) * u, y: I0.y + (CI.y - I0.y) * u, w: I0.w + (CI.w - I0.w) * u, h: I0.h + (CI.h - I0.h) * u });
        } else vol.style.transform = 'translate3d(0,' + ((innerHeight - D.y + 30) * u).toFixed(1) + 'px,0)';
      }
      fond.style.opacity = (1 - e3(borne((k - .22) / .6, 0, 1))).toFixed(3);
    }
    function finir() {
      if (cible) cible.style.visibility = '';
      if (lab) lab.style.visibility = '';
      H.classList.remove('ouverture'); ouv.parentNode.removeChild(ouv);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        anciens.forEach(function (x) { x[0].style.transition = x[1]; });
        if (cible) cible.classList.remove('ouv-net');
      }); });
      if (lenis) lenis.start();
      mesurer();
    }
    var ELS = [h1, lab];
    polices(ELS).then(construire);
    setTimeout(construire, 900);
    placer(); charge(0);
    attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { pretes = true; });
    if (fige != null) {
      attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { setTimeout(function () { construire(); placer(); pretes = true; charge(fige); }, 150); });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        charge(borne(t / T_MIN, 0, 1));
        if ((pretes && t >= T_MIN && construit && aff > .97) || t >= T_MAX) {
          construire(); revelerAutour(); mesurerTransition(); tOuv = now; window.OUVERTURE = { debut: tOuv };
        }
        requestAnimationFrame(image); return;
      }
      var k = borne((now - tOuv) / T_TR, 0, 1);
      transition(k);
      if (k < 1) requestAnimationFrame(image); else finir();
    })(t0);
    window.addEventListener('resize', function () { if (H.classList.contains('ouverture') && tOuv == null) placer(); });
  }

  var depart = (location.hash || '').slice(1);
  activer(ids.indexOf(depart) >= 0 ? depart : 'accueil');
  function pret() { H.classList.add('pret'); mesurer(); }
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture') && !calme && pageActive === 'accueil' && $('.page.active .heros .h-titre')) ouvrir();
  else { H.classList.remove('ouverture'); requestAnimationFrame(pret); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remesurer);
  window.addEventListener('load', remesurer);
})();

/* 10/12 (passe qualité) : espaces insécables devant ? ! : ; » et après « (jamais de signe seul en début de ligne),
   et questions (details) qui s'ouvrent et se ferment en glissant au lieu de sauter. */
(function () {
  var re = / ([?!:;»])|« |-(?=(t-)?(il|elle|on|ils|elles|nous|vous|je|tu)\b)/; /* + inversions (dure-t-elle, faut-il) soudées : pas de coupure au trait d'union */
  function insec(racine) {
    var tw = document.createTreeWalker(racine || document.body, NodeFilter.SHOW_TEXT, null), n, l = [];
    while ((n = tw.nextNode())) if (re.test(n.data) && !(n.parentElement && n.parentElement.closest('script,style,textarea'))) l.push(n);
    l.forEach(function (t) { t.data = t.data.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').replace(/-(?=(t-)?(il|elle|on|ils|elles|nous|vous|je|tu)\b)/g, '-⁠'); });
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
