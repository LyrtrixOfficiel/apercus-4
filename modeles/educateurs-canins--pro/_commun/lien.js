/* Famille « éducateurs canins », DA « Le lien » (04/12/2026). Un seul script pour toutes les maquettes : il écrit la page
   à partir de window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime.
   Script classique (pas de module) pour que la page s'ouvre aussi depuis le disque.
   L'idée : « Le lien ». Un éducateur en méthode positive, montré comme un pro du terrain : de grandes photos réelles plein
   cadre, en lumière naturelle et à hauteur de chien, montées comme un film de sport (fondus, recadrages, mises au point).
   Le fil : les six soucis que les maîtres viennent régler, chacun en plein écran avec ce que l'éducateur fait concrètement ;
   l'âge du chien et son souci donnent la formule, le déroulé et les questions ; la demande part par SMS ou par mail.
   Le réglage « mouvements réduits » n'est JAMAIS lu : tout bouge toujours. ?calme=1 coupe le mouvement, ?sansbonjour saute
   le chargement, ?gel=0.4 fige une image du chargement (1.5 : la transition à moitié), ?fixe=1 fige les photos (captures), ?date=AAAA-MM-JJ essaie une autre saison. Rien n'est inventé sur le
   professionnel : ce qu'on ignore est un emplacement « Ici, ... ». */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {}, Q = location.search;
  var calme = H.classList.contains('calme'), fixe = /[?&]fixe=1/.test(Q);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  if (fixe) H.classList.add('fixe');

  /* ---------------- les données ---------------- */
  /* les annuaires écrivent souvent « Educatrice », « Ecole », « A domicile » : on remet l'accent des majuscules en début de mot, à l'affichage seulement */
  var ACC = [[/E(?=(duca|cole|col[ie]|lev|quit|thol|tang|tat|té|pagneul|pinal|vreux|vry|tampes|cully|tretat|lancourt|chirolles|pernay|taples|vian|toile|quipe|coute|veil|pann|nergie|ducat))/g, 'É'], [/(^|[.!?:]\s+)A(?=\s)/g, '$1À']];
  function accents(x) { if (typeof x !== 'string') return x; ACC.forEach(function (r) { x = x.replace(r[0], r[1]); }); return x; }
  ['nom', 'metier', 'ville', 'dans', 'description', 'titre', 'terrain', 'prenom'].forEach(function (k) { if (F[k]) F[k] = accents(F[k]); });
  if (F.communes && F.communes.map) F.communes = F.communes.map(accents);
  var nom = F.nom || 'Votre activité', metier = F.metier || 'Éducateur canin', ville = F.ville || '';
  var spec = F.specialites || [];
  var a = function (k) { return spec.indexOf(k) >= 0; };
  var fem = F.sexe === 'F' || /trice/i.test(metier);
  var seulComp = /comportement/i.test(metier) && !/duca/i.test(metier);
  var positive = F.methode !== 'neutre';
  var communes = F.communes || [];
  var aVille = 'à ' + ville;
  var tel = F.mobile || F.fixe || '';
  var telNum = tel.replace(/[^0-9+]/g, '');
  var telLien = 'href="tel:' + e(telNum) + '"';
  var P = F.ph || {};
  var PRO = (F.photos || []).slice();
  var nPro = PRO.length;
  var prenomPro = F.prenom || '';

  function pex(k) { return k ? { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', pro: false, k: k } : null; }
  var proPris = 0;
  function prendre(defaut) { if (proPris < nPro) { var p = PRO[proPris++]; return { s: p.s, m: p.m, pro: true, l: p.l, h: p.h }; } return pex(defaut); }
  function img(o, alt, tailles, charge, cls) {
    if (!o) return '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + e(o.s) + '" srcset="' + e(o.m) + ' 800w, ' + e(o.s) + ' 1600w" sizes="' +
      (tailles || '100vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async"' + (o.k ? ' data-k="' + e(o.k) + '"' : '') + '>';
  }
  function ici(t, s) { return '<span class="ici"><b>' + e(t) + '</b>' + (s ? '<small>' + e(s) + '</small>' : '') + '</span>'; }
  /* un titre « mise au point » : il arrive flou et légèrement trop grand, puis se fait net, mot après mot */
  function net(t, tag, cls) {
    var mots = String(t).split(' ').map(function (m, i) { return '<span class="mo" style="--i:' + i + '">' + e(m) + '</span>'; }).join(' ');
    return '<' + (tag || 'h2') + ' class="net ' + (cls || '') + '">' + mots + '</' + (tag || 'h2') + '>';
  }
  /* une photo plein cadre qui arrive par un recadrage */
  function cadre(o, alt, cls, tailles, charge) {
    return '<figure class="cadre ' + (cls || '') + (o && o.pro ? ' pro' : '') + '">' + img(o, alt, tailles, charge) + '</figure>';
  }
  function surtitre(t) { return '<p class="sur">' + t + '</p>'; }

  /* ---------------- le Kazura ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', mot: 'Accueil', court: 'Accueil' },
    { id: 'soucis', mot: 'Ce qu’on règle', court: 'Les soucis' },
    { id: 'formules', mot: 'Votre formule', court: 'Formules' },
    { id: 'methode', mot: 'La méthode', court: 'La méthode' },
    { id: 'contact', mot: 'Demander un bilan', court: 'Contact' }
  ];

  /* ---------------- les six soucis ---------------- */
  var SOUCIS = {
    rappel: { mot: 'Le rappel', titre: 'Il ne revient pas.', dit: 'Au parc, il vous entend très bien. Il choisit juste autre chose.',
      fait: ['On fait du retour vers vous la meilleure affaire de sa journée : une récompense, un jeu, une fête.',
        'On commence là où il réussit à coup sûr, à la maison et au jardin, puis on ajoute les distractions une à une.',
        'Dehors, une longe de dix mètres pour s’entraîner en sécurité, sans jamais tirer dessus pour le ramener.'],
      ap: 'Il revient. Au premier appel, en pleine course.', demande: 'il ne revient pas quand je l’appelle' },
    laisse: { mot: 'La laisse', titre: 'Il tire en laisse.', dit: 'Chaque sortie ressemble à un bras de fer, et c’est lui qui gagne.',
      fait: ['On récompense la laisse détendue, pas après pas, au bon endroit : contre votre jambe.',
        'Quand elle se tend, on s’arrête. Avancer redevient sa récompense, pas le fait de tirer.',
        'Un harnais confortable, une laisse assez longue, et des balades où il a aussi le droit de renifler.'],
      ap: 'Une laisse qui fait un sourire.', demande: 'il tire en laisse' },
    aboie: { mot: 'Les aboiements', titre: 'Il aboie. Beaucoup.', dit: 'À la fenêtre, à la sonnette, quand vous partez : la maison n’est jamais calme.',
      fait: ['On cherche d’abord pourquoi : alerte, ennui, peur, frustration. Chaque raison a sa réponse.',
        'On lui apprend quoi faire à la place : aller sur son tapis, venir vous chercher.',
        'On revoit ses journées : se dépenser, flairer, se reposer. Un chien comblé aboie moins.'],
      ap: 'La maison retrouve son calme.', demande: 'il aboie beaucoup' },
    proprete: { mot: 'La propreté', titre: 'Le chiot fait partout.', dit: 'Sur le tapis, juste après la promenade. Et vous ne savez plus quoi faire.',
      fait: ['Des sorties après chaque repas, chaque sieste, chaque jeu : il apprend vite quand on l’aide à réussir.',
        'On fête chaque pipi dehors, sur le moment, à l’endroit même.',
        'Un accident ? On nettoie sans gronder : la punition ne lui apprend qu’une chose, se cacher pour le faire.'],
      ap: 'Dehors, et fier de lui.', demande: 'la propreté du chiot' },
    peur: { mot: 'La peur', titre: 'Il a peur.', dit: 'Des bruits, des inconnus, de la voiture, de la rue. Il tremble, il fuit, il se fige.',
      fait: ['On ne force jamais : il approche à son rythme et il peut toujours reculer.',
        'On associe ce qui l’effraie à quelque chose de bon, de loin d’abord, puis un peu plus près.',
        'On vous apprend à lire ses signaux, pour vous arrêter avant qu’il ne déborde.'],
      ap: 'Il ose. Un peu plus chaque semaine.', demande: 'il a peur (bruits, inconnus, voiture)' },
    chiens: { mot: 'Les autres chiens', titre: 'Il s’emporte face aux autres chiens.', dit: 'Il aboie, il tire, il se dresse. Vous changez de trottoir à chaque fois.',
      fait: ['On travaille à la bonne distance : celle où il voit l’autre chien sans exploser.',
        'Chaque regard calme vers l’autre chien est récompensé, et la distance se réduit séance après séance.',
        'Puis avec des chiens stables et choisis, en séance ou en petit groupe.'],
      ap: 'Il le croise, et il continue sa route.', demande: 'il réagit fort aux autres chiens' }
  };
  var ORDRE = seulComp ? ['peur', 'chiens', 'aboie', 'laisse', 'rappel', 'proprete'] :
    a('chiot') ? ['rappel', 'proprete', 'laisse', 'aboie', 'peur', 'chiens'] : ['rappel', 'laisse', 'aboie', 'proprete', 'peur', 'chiens'];
  var PS = P.soucis || {};

  /* ---------------- les quatre formules ---------------- */
  var dispo = {
    bilan: true, individuel: true,
    collectif: !spec.length || a('collectif'),
    chiot: !spec.length || a('chiot')
  };
  var FORM = {
    bilan: { nom: 'Le bilan à domicile', court: 'le bilan à domicile', pour: 'Pour un souci qui s’est installé (peur, aboiements, réactions aux autres chiens), ou quand on ne sait pas par où commencer.',
      comment: 'Je viens chez vous, là où vit votre chien. On parle, j’observe, on sort ensemble, et vous repartez avec un plan.',
      deroule: [['D’abord', 'On vous écoute : son histoire, ses journées, ce qui coince et depuis quand.'], ['Chez lui', 'On l’observe dans sa maison, puis dehors, là où le souci se montre.'],
        ['Avant de partir', 'Deux ou trois priorités, pas davantage, et un premier exercice à faire dès le soir.'], ['Ensuite', 'Des séances de suivi, espacées au fil de ses progrès.']],
      questions: ['Depuis quand ça dure, et est-ce que c’est arrivé d’un coup ?', 'À quoi ressemble une journée ordinaire pour lui ?', 'Qu’avez-vous déjà essayé ?', 'Est-il suivi par un vétérinaire ? A-t-il mal quelque part ?'] },
    individuel: { nom: 'Les cours individuels', court: 'les cours individuels', pour: 'Pour apprendre les bases ou régler un souci précis, à votre rythme, avec vous et rien que vous.',
      comment: 'Des séances dehors, là où le souci se pose : la rue, le parc, le chemin de la balade.',
      deroule: [['La première fois', 'On fait connaissance et on fixe l’objectif, en mots simples.'], ['Chaque séance', 'Des exercices courts, beaucoup de réussites, et vous qui tenez la laisse.'],
        ['Entre deux', 'Quelques minutes par jour à la maison, pas plus.'], ['Peu à peu', 'On espace les séances, jusqu’à ce que vous n’ayez plus besoin de moi.']],
      questions: ['Qu’aimeriez-vous qu’il sache faire dans trois mois ?', 'Qu’est-ce qui le motive le plus : manger, jouer, les caresses ?', 'Qui s’occupe de lui au quotidien ?', 'Où se passent ses balades ?'] },
    collectif: { nom: 'Les cours collectifs', court: 'les cours collectifs', pour: 'Pour un chien qui doit garder ses bonnes manières au milieu des autres : chiens, maîtres, vélos, enfants.',
      comment: 'En petit groupe de chiens choisis, avec des exercices courts et beaucoup de pauses.',
      deroule: [['Avant le groupe', 'Une rencontre seul à seul, pour voir s’il est prêt.'], ['En groupe', 'Marche en laisse au milieu des autres, rappel, attente : la vraie vie, en sécurité.'],
        ['À chaque fois', 'Un exercice nouveau, et les révisions de la semaine passée.'], ['Ensuite', 'Les balades en groupe, pour mettre tout ça en pratique.']],
      questions: ['Comment réagit-il quand il voit un autre chien ?', 'Est-il à jour de ses vaccins ?', 'Connaît-il déjà son nom, assis, couché ?', 'Plutôt en semaine, ou le week-end ?'] },
    chiot: { nom: 'L’école du chiot', court: 'l’école du chiot', pour: 'Pour bien démarrer avec un chiot, avant que les habitudes s’installent.',
      comment: 'Des séances courtes et joyeuses : il apprend en jouant, vous apprenez à le comprendre.',
      deroule: [['Les premiers jours', 'Propreté, sommeil, mordillements, rester seul un petit moment.'], ['Les découvertes', 'Des gens, des bruits, d’autres chiots, en douceur et à son rythme.'],
        ['Les bases en jouant', 'Son nom, venir, s’asseoir, marcher sans tirer.'], ['Pour la suite', 'Ce qui change à l’adolescence, qui arrive plus vite qu’on ne croit.']],
      questions: ['Quand est-il arrivé chez vous, et à quel âge ?', 'Où dort-il ? Combien de temps reste-t-il seul ?', 'Est-il déjà sorti dans la rue, a-t-il croisé d’autres chiens ?', 'Qu’est-ce qui vous fatigue le plus en ce moment ?'] }
  };
  if (!dispo.chiot) FORM.chiot.nom = 'Les séances chiot';
  if (F.terrain) FORM.collectif.comment = F.terrain + ' : en petit groupe de chiens choisis, des exercices courts et beaucoup de pauses.';
  var PF = P.formules || {};

  /* ---------------- l'âge : un curseur de 0 à 100 ---------------- */
  function moisDe(v) { return v <= 40 ? Math.round(2 + v / 40 * 10) : Math.round(12 + (v - 40) / 60 * 168); }
  function ageTexte(m) { if (m < 12) return m + ' mois'; var an = Math.floor(m / 12); return an + (an > 1 ? ' ans' : ' an'); }
  function ageGroupe(m) { return m < 5 ? 'chiot' : m < 24 ? 'jeune' : m < 96 ? 'adulte' : 'senior'; }
  var AGEMOT = { chiot: 'un chiot', jeune: 'un jeune chien, en pleine adolescence', adulte: 'un chien adulte', senior: 'un chien senior' };

  /* le choix de la formule : simple, lisible, et toujours « à confirmer ensemble » */
  function choisir(m, s) {
    var g = ageGroupe(m), f, apres, pourquoi;
    var col = dispo.collectif ? 'collectif' : 'individuel';
    if (s === 'peur' || s === 'chiens' || s === 'aboie') {
      f = 'bilan'; apres = s === 'chiens' ? (dispo.collectif ? 'individuel puis collectif' : 'individuel') : 'individuel';
      pourquoi = 'Un souci comme celui-là a une raison, et elle se trouve souvent à la maison : on commence par la comprendre, chez vous.';
      if (g === 'chiot') pourquoi = 'Chez un chiot, ça se rattrape très bien, à condition de s’y mettre tôt et chez vous.';
    } else if (s === 'proprete') {
      if (m < 7) { f = 'chiot'; apres = col; pourquoi = 'La propreté fait partie des premières semaines : elle s’apprend avec le reste, en même temps que son nom et les premières sorties.'; }
      else if (m < 14) { f = 'individuel'; apres = col; pourquoi = 'À son âge, il a surtout besoin d’une routine claire : on la met en place ensemble, chez vous.'; }
      else { f = 'bilan'; apres = 'individuel'; pourquoi = 'Un adulte qui n’est pas (ou plus) propre, ça s’explique : on regarde d’abord avec le vétérinaire qu’il n’a pas mal, puis ce qui a changé chez vous.'; }
    } else {
      if (g === 'chiot') { f = 'chiot'; apres = col; pourquoi = 'Le rappel et la laisse s’apprennent mieux quand on commence tout petit, en jouant.'; }
      else if (g === 'jeune') { f = col; apres = col === 'collectif' ? 'individuel si besoin' : 'collectif'; pourquoi = 'À l’adolescence, il sait souvent déjà, mais il teste : il faut répéter, au milieu des distractions.'; if (col !== 'collectif') pourquoi = 'À l’adolescence, il sait souvent déjà, mais il teste : on reprend les bases dehors, au milieu des distractions.'; }
      else { f = 'individuel'; apres = dispo.collectif ? 'collectif' : 'individuel'; pourquoi = g === 'senior' ? 'On n’est jamais trop vieux pour apprendre : on adapte simplement le rythme et les exercices.' : 'Une habitude bien installée se défait mieux seul à seul, avant de passer au milieu des autres.'; }
    }
    if (f === 'chiot' && !dispo.chiot) f = 'individuel';
    if (f === 'collectif' && !dispo.collectif) f = 'individuel';
    return { f: f, apres: apres, pourquoi: pourquoi, g: g };
  }
  function apresTexte(x) {
    return x.replace('individuel', 'des cours individuels').replace('collectif', 'les cours collectifs').replace(' puis ', ', puis ');
  }

  /* ---------------- la saison, calculée avec la date du jour ---------------- */
  var auj = new Date();
  var forcee = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q);
  if (forcee) auj = new Date(+forcee[1], +forcee[2] - 1, +forcee[3], 12);
  var S = P.saison || {};
  var mois = auj.getMonth();
  var SAISONS = {
    avant: { ph: S.chiot, titre: 'Un chiot pour Noël ? Parlons-en avant.', texte: 'Quel chien pour votre famille, comment préparer la maison, que faire les premiers jours : une heure de conseils avant son arrivée évite bien des soucis après.', s: 'proprete', age: 2 },
    noel: { ph: S.chiot, titre: 'Un chiot arrive à Noël ?', texte: 'Avant qu’il arrive comme après : les premières nuits, la propreté, les mordillements. Les premières semaines comptent double, on s’y met tout de suite.', s: 'proprete', age: 3 },
    janvier: { ph: S.chiot, titre: 'Le chiot de Noël est arrivé ?', texte: 'Propreté, mordillements, premières sorties : on prend les bonnes habitudes maintenant, en douceur, avant qu’il ne grandisse.', s: 'proprete', age: 3 },
    ado: { ph: S.ado, titre: 'Il n’écoute plus rien ?', texte: 'Vers six mois, il tire, il teste, il oublie son nom : c’est l’adolescence, et c’est normal. Le bon moment pour reprendre les bases.', s: 'laisse', age: 13 },
    printemps: { ph: S.printemps, titre: 'Les beaux jours, les grandes balades.', texte: 'Rappel, rencontres, vélos, joggeurs : on prépare les sorties du printemps pour qu’elles restent un plaisir.', s: 'rappel', age: 50 },
    ete: { ph: S.ete, titre: 'Les vacances, avec lui.', texte: 'Voiture, terrasse, plage, camping, nouvelles têtes : quelques séances avant le départ, et tout le monde part tranquille.', s: 'rappel', age: 50 },
    rentree: { ph: S.seul, titre: 'La rentrée : il reste seul plus longtemps.', texte: 'Après un été ensemble, les journées vides sont dures pour lui. Aboiements, bêtises, pleurs : la solitude s’apprend, pas à pas.', s: 'aboie', age: 50 }
  };
  var saison = SAISONS[mois === 11 ? 'noel' : mois === 0 ? 'janvier' : mois === 10 ? 'avant' : mois <= 2 ? 'ado' : mois <= 5 ? 'printemps' : mois <= 7 ? 'ete' : 'rentree'];
  var moisNom = auj.toLocaleDateString('fr-FR', { month: 'long' });

  /* ---------------- les photos par rôle (celles du prospect passent d'abord) ---------------- */
  var PH = {};
  var HER = P.heros || [];
  PH.h0 = prendre(HER[0]); PH.h1 = prendre(HER[1]); PH.h2 = prendre(HER[2]);
  PH.portrait = prendre(P.portrait);
  PH.contact = prendre(P.contact);
  PH.secteur = prendre(P.secteur);
  PH.fin = prendre(P.fin);
  var galerie = PRO.slice(proPris).map(function (p) { return { s: p.s, m: p.m, pro: true, l: p.l, h: p.h }; });
  if (nPro >= 3 && galerie.length < 3) galerie = PRO.map(function (p) { return { s: p.s, m: p.m, pro: true, l: p.l, h: p.h }; });
  var LEG = ['Le rappel, en pleine course.', 'Un regard, et tout commence.', 'Une laisse détendue, en ville.'];

  /* =====================================================================================================
     ACCUEIL
     ===================================================================================================== */
  var mt = metier.charAt(0).toLowerCase() + metier.slice(1);
  var phrase = (positive ? 'En méthode positive, ' : '') + (positive ? 'pour' : 'Pour') + ' que votre chien revienne, marche à vos côtés, et vous regarde.';
  var heros = '<section class="heros" data-montage><div class="h-plans">' +
    [PH.h0, PH.h1, PH.h2].map(function (o, i) { return '<figure class="h-plan' + (i ? '' : ' on') + (o && o.pro ? ' pro' : '') + '" data-leg="' + e(o && o.pro ? '' : LEG[i]) + '">' + img(o, '', '100vw', i ? 'lazy' : 'eager') + '</figure>'; }).join('') +
    '</div><div class="h-voile"></div><div class="h-t">' +
    '<p class="h-metier"><b>' + e(metier) + '</b><span>' + e(ville) + (F.dans ? ', ' + e(F.dans.replace(/^(dans|en) (le |la |les |l’|l')?/i, '')) : '') + '</span></p>' +
    '<h1 class="h-nom"><span class="h-nom-in">' + e(nom).split(' ').map(function (m) { return '<span class="hm">' + m + '</span>'; }).join(' ') + '</span></h1>' +
    '<p class="h-phrase">' + e(phrase) + '</p>' +
    '<div class="h-actions"><a class="bt vif gros" href="#formules">Trouver sa formule</a>' + (tel ? '<a class="bt clair" ' + telLien + '>' + e(tel) + '</a>' : '<a class="bt clair" href="#contact">Demander un bilan</a>') + '</div></div>' +
    '<p class="h-leg" aria-hidden="true"><span>' + e(PH.h0 && PH.h0.pro ? '' : LEG[0]) + '</span></p></section>';

  /* « Ce qu'on vient régler » : six grands mots, la photo de chaque souci en fond */
  var regler = '<section class="regler" data-regler><div class="rg-fonds" aria-hidden="true">' +
    ORDRE.map(function (k, i) { return '<figure class="rg-fond' + (i ? '' : ' on') + '" data-k="' + k + '">' + img(pex((PS[k] || [])[1]), '', '100vw') + '</figure>'; }).join('') +
    '</div><div class="rg-voile"></div><div class="large rg-in">' + surtitre('Ce qu’on vient régler') + net('Six soucis. Un seul objectif : vivre bien ensemble.', 'h2', 'rg-titre') +
    '<ol class="rg-liste">' + ORDRE.map(function (k, i) {
      return '<li><a href="#soucis" data-va="s-' + k + '" data-k="' + k + '" class="rg-l' + (i ? '' : ' on') + '"><span class="rg-mot">' + e(SOUCIS[k].mot) + '</span><span class="rg-dit">' + e(SOUCIS[k].titre) + '</span><span class="rg-fl" aria-hidden="true">→</span></a></li>';
    }).join('') + '</ol></div></section>';

  var lieuTxt = F.terrain ? ['Sur le terrain', F.terrain + ' : un espace clos pour travailler en sécurité, sans laisse quand il est prêt.'] : ['Chez vous d’abord', 'Votre chien est chez lui : c’est là qu’on voit vraiment ce qui se passe, et là que tout se joue.'];
  var plansD = [lieuTxt, ['Dehors, dans la vraie vie', 'La rue, le parc, le chemin du dimanche : on travaille là où ça coince, pas dans une salle.'], ['Un exercice à emporter', 'Court, simple, à refaire chez vous entre deux séances. C’est là que les progrès se font.']];
  var PL = P.plans || [];
  var plans = '<section class="plans"><div class="large pl-tete">' + surtitre('Comment ça se passe') + net('Sur le terrain, avec vous.') + '</div><div class="pl-rang" data-plans>' +
    plansD.map(function (p, i) {
      return '<article class="pl' + (i ? '' : ' on') + '" tabindex="0">' + img(pex(PL[i]), '', '(max-width: 900px) 100vw, 60vw') + '<div class="pl-t"><h3>' + e(p[0]) + '</h3><p>' + e(p[1]) + '</p></div></article>';
    }).join('') + '</div></section>';

  var saisonBloc = '<section class="saison">' + cadre(pex(saison.ph), '', 'sa-ph', '100vw') + '<div class="sa-voile"></div><div class="large sa-in"><div class="sa-t">' +
    surtitre('En ' + e(moisNom)) + net(saison.titre, 'h2', 'sa-titre') + '<p class="rv">' + e(saison.texte) + '</p>' +
    '<a class="bt vif rv" href="#formules" data-preset="' + saison.s + ':' + saison.age + '">Voir la formule qui va avec</a></div></div></section>';

  var gal = '';
  if (galerie.length >= 3) {
    gal = '<section class="galerie"><div class="large">' + surtitre('Sur le terrain') + net('Avec ' + (prenomPro || 'nous') + ', pour de vrai.') + '</div><div class="ga-rangs">' +
      galerie.map(function (o) { var r = (o.l || 3) / (o.h || 2); return '<figure class="ga cadre pro" style="flex-grow:' + r.toFixed(3) + ';--r:' + r.toFixed(3) + '">' + img(o, '', '(max-width: 900px) 100vw, 40vw') + '</figure>'; }).join('') +
      '</div></section>';
  }

  var desc = F.description ? '<blockquote class="mots rv"><p>« ' + e(F.description) + ' »</p><footer>' + e(prenomPro || nom) + '</footer></blockquote>' : '';
  var secteurTxt = communes.length ? e(ville) + ', ' + communes.slice(0, -1).map(e).join(', ') + (communes.length > 1 ? ' et ' : '') + e(communes[communes.length - 1]) + '.' : e(ville) + ' et les communes autour.';
  var secteur = '<section class="secteur">' + cadre(PH.secteur, '', 'se-ph', '(max-width: 900px) 100vw, 55vw') + '<div class="se-t">' + surtitre('Le secteur') +
    net(ville + ' et autour.', 'h2') + '<p class="se-c rv">' + secteurTxt + '</p>' + (desc || '<p class="rv se-p">Les séances ont lieu chez vous, dans votre quartier, sur les chemins de vos balades' + (F.terrain ? ', ou sur le terrain' : '') + '.</p>') +
    '</div></section>';

  function finBloc(o, titre, texte) {
    return '<section class="fin">' + cadre(o, '', 'fi-ph', '100vw') + '<div class="fi-voile"></div><div class="large fi-in">' + net(titre, 'h2', 'fi-titre') +
      '<p class="rv">' + texte + '</p><div class="h-actions rv"><a class="bt vif gros" href="#contact">Demander un bilan</a>' +
      (tel ? '<a class="bt clair" ' + telLien + '>' + e(tel) + '</a>' : '') + '</div></div></section>';
  }
  var accueil = heros + regler + plans + saisonBloc + gal + secteur + finBloc(PH.fin, 'Parlons de votre chien.', 'Son âge, ce qui coince, ce que vous aimeriez : quelques mots suffisent pour commencer.');

  /* =====================================================================================================
     LES SOUCIS : six chapitres plein écran
     ===================================================================================================== */
  function entete(o, sur, titre, texte, cls) {
    return '<section class="entete ' + (cls || '') + '">' + cadre(o, '', 'et-ph', '100vw', 'eager') + '<div class="et-voile"></div><div class="large et-in">' +
      surtitre(sur) + net(titre, 'h1', 'et-titre') + (texte ? '<p class="et-p rv">' + texte + '</p>' : '') + '</div></section>';
  }
  var chapitres = ORDRE.map(function (k, i) {
    var s = SOUCIS[k], ph = PS[k] || [];
    return '<section class="chap' + (i % 2 ? ' inv' : '') + '" id="s-' + k + '" data-chap><div class="ch-scene">' +
      '<figure class="ch-ph ch-av">' + img(pex(ph[0]), '', '100vw') + '</figure><figure class="ch-ph ch-ap">' + img(pex(ph[1]), '', '100vw') + '</figure>' +
      '<div class="ch-voile"></div>' +
      '<div class="ch-souci"><p class="sur">' + e(s.mot) + '</p><h2 class="ch-titre">' + e(s.titre) + '</h2><p class="ch-dit">' + e(s.dit) + '</p></div>' +
      '<div class="ch-fait"><p class="sur">Ce qu’on fait, concrètement</p><ul>' + s.fait.map(function (t) { return '<li>' + e(t) + '</li>'; }).join('') + '</ul>' +
      '<p class="ch-prog">' + e(s.ap) + '</p><a class="bt vif" href="#formules" data-preset="' + k + '">C’est notre souci</a></div>' +
      '</div></section>';
  }).join('');
  var soucis = entete(pex((PS[ORDRE[ORDRE.length - 1]] || [])[1]), 'Ce qu’on règle', 'Ce qui coince, et ce qu’on y fait.', 'Six soucis qui reviennent à chaque rendez-vous. Pour chacun, ce qui se passe dans sa tête, et ce qu’on fait, concrètement, sur le terrain.', 'et-soucis') +
    '<nav class="sommaire large" aria-label="Les six soucis">' + ORDRE.map(function (k) { return '<a href="#s-' + k + '">' + e(SOUCIS[k].mot) + '</a>'; }).join('') + '</nav>' +
    chapitres + '<p class="large note-vet rv">Un changement soudain de comportement ? Un passage chez le vétérinaire d’abord, pour écarter une douleur.</p>' +
    finBloc(pex(P.contact), 'Vous vous êtes reconnu ?', 'Indiquez son âge et son souci principal : le site vous propose la formule qui va avec.');

  /* =====================================================================================================
     FORMULES : l'âge, le souci, la formule
     ===================================================================================================== */
  var choixSouci = ORDRE.map(function (k) { return '<button type="button" class="ch-s" data-s="' + k + '" aria-pressed="false"><b>' + e(SOUCIS[k].mot) + '</b><span>' + e(SOUCIS[k].titre) + '</span></button>'; }).join('');
  var formulesListe = ['bilan', 'individuel', 'collectif', 'chiot'].filter(function (k) { return k !== 'collectif' || dispo.collectif; }).map(function (k, i) {
    var f = FORM[k];
    return '<article class="fo' + (i % 2 ? ' inv' : '') + '" id="f-' + k + '">' + cadre(pex(PF[k]), '', 'fo-ph', '(max-width: 900px) 100vw, 60vw') +
      '<div class="fo-t"><h3 class="fo-nom">' + e(f.nom) + '</h3><p class="fo-pour">' + e(f.pour) + '</p><p class="fo-c">' + e(f.comment) + '</p>' +
      '<dl class="fo-ici"><div><dt>Tarif</dt><dd>' + ici('Ici, votre tarif') + '</dd></div><div><dt>Durée</dt><dd>' + ici('Ici, la durée') + '</dd></div></dl></div></article>';
  }).join('');
  var FAQ = [
    ['Combien de séances faut-il ?', 'Ça dépend du chien, du souci, et du temps qu’on y met entre deux. On en parle franchement dès la première rencontre, et on fait le point régulièrement.'],
    ['Mon chien est trop vieux pour apprendre ?', 'Non. Un chien apprend toute sa vie. On adapte simplement le rythme, les exercices et la durée des séances.'],
    ['Faut-il que toute la famille soit là ?', 'C’est mieux, au moins une fois : les règles marchent quand tout le monde fait pareil à la maison.'],
    positive ? ['Et les colliers qui serrent, électriques, à pointes ?', 'Jamais. On apprend au chien ce qu’on attend de lui, en le récompensant quand il y arrive. La peur et la douleur abîment le lien, et elles ne règlent rien.'] :
      ['Quelle méthode utilisez-vous ?', 'Ici, quelques mots sur votre méthode et sur ce que vous ne faites jamais.'],
    ['Et si c’est un chien de catégorie ?', a('categorise') ? 'On l’accompagne aussi, y compris pour ce que la loi demande à son maître. On en parle au premier appel.' : 'Dites-le dès le premier message : on vous répond franchement sur ce qu’on peut faire pour vous.'],
    ['Où ont lieu les séances ?', F.terrain ? F.terrain + ', chez vous, ou là où le souci se pose : la rue, le parc, le chemin de la balade.' : 'Chez vous, dans votre quartier, là où le souci se pose : la rue, le parc, le chemin de la balade.']
  ];
  var formules = entete(pex(PF.collectif || PF.bilan), 'Votre formule', 'Chaque chien a son point de départ.', 'Indiquez son âge et ce qui coince le plus : on vous dit par où commencer, comment ça se passe, et ce qu’on vous demandera.', 'et-formules') +
    '<section class="choix" id="choix"><div class="cx-fonds" aria-hidden="true">' + ['bilan', 'individuel', 'collectif', 'chiot'].map(function (k) { return '<figure class="cx-fond" data-f="' + k + '">' + img(pex(PF[k]), '', '100vw') + '</figure>'; }).join('') + '</div><div class="cx-voile"></div>' +
    '<div class="large cx-g"><div class="cx-q">' +
    '<div class="cx-bloc"><p class="sur">1. Son âge</p><div class="age"><output id="age-v" class="age-v">8 mois</output><input id="age" type="range" min="0" max="100" step="1" value="24" aria-label="L’âge de votre chien"><div class="age-rep" aria-hidden="true"><span>2 mois</span><span>1 an</span><span>15 ans</span></div></div></div>' +
    '<div class="cx-bloc"><p class="sur">2. Ce qui coince le plus</p><div class="cx-s" role="group" aria-label="Ce qui coince le plus">' + choixSouci + '</div></div></div>' +
    '<div class="cx-r" id="reponse" aria-live="polite"></div></div></section>' +
    '<section class="formules-l"><div class="large fl-tete">' + surtitre('Les formules') + net('Quatre façons de travailler ensemble.') + '</div>' + formulesListe + '</section>' +
    '<section class="faq large"><div class="fq-tete">' + surtitre('Les questions qu’on nous pose') + net('Avant de commencer.') + '</div><div class="fq-l">' +
    FAQ.map(function (q) { return '<details class="fq rv"><summary>' + e(q[0]) + '<span aria-hidden="true"></span></summary><p>' + e(q[1]) + '</p></details>'; }).join('') + '</div></section>';

  /* =====================================================================================================
     LA MÉTHODE
     ===================================================================================================== */
  var PRINC = positive ? [
    ['On récompense ce qu’on veut revoir.', 'Un chien refait ce qui lui réussit. On attrape le bon comportement au vol, et on le paie : une friandise, un jeu, une voix joyeuse.'],
    ['Dehors, dans la vraie vie.', 'Des séances courtes, là où le souci se pose. Ce qui s’apprend dans la rue sert dans la rue.'],
    ['C’est vous qu’on forme.', 'Votre chien vit avec vous, pas avec moi. Vous tenez la laisse, vous donnez la récompense, vous repartez autonome.']
  ] : [
    ['Ici, votre premier principe.', 'Ce que vous dites toujours à vos clients au premier rendez-vous.'],
    ['Dehors, dans la vraie vie.', 'Des séances là où le souci se pose. Ce qui s’apprend dans la rue sert dans la rue.'],
    ['C’est vous qu’on forme.', 'Votre chien vit avec vous. Vous tenez la laisse, vous repartez autonome.']
  ];
  var PP = P.principes || [];
  var principes = PRINC.map(function (p, i) {
    return '<section class="princ' + (i % 2 ? ' inv' : '') + '">' + cadre(pex(PP[i]), '', 'pr-ph', '100vw') + '<div class="pr-t"><p class="sur">' + (i + 1) + ' sur 3</p>' + net(p[0], 'h2') + '<p class="rv">' + e(p[1]) + '</p></div></section>';
  }).join('');
  /* « Lire son chien » : repères posés à la main sur la photo lire-01 (positions en % de la photo entière) */
  var REPERES = [
    ['oreilles', 'Les oreilles', 37, 12, 'Dressées vers l’avant : il est attentif, curieux. Plaquées en arrière : il est inquiet, il voudrait que ça s’arrête.'],
    ['yeux', 'Le regard', 30, 26, 'Un regard doux, des paupières détendues : tout va bien. Le blanc de l’œil qui se voit, un regard fixe : il est mal à l’aise.'],
    ['gueule', 'La gueule', 24, 41, 'Entrouverte, la langue qui pend : il est détendu. Fermée, crispée, ou une langue qui lèche la truffe : il gère une tension.'],
    ['queue', 'La queue', 72, 70, 'Une queue qui remue ne veut pas toujours dire qu’il est content : regardez si elle est souple et basse, ou haute et raide.'],
    ['corps', 'Le corps', 55, 48, 'Souple et posé, le poids bien réparti : il est à l’aise. Ramassé, le poids en arrière, prêt à partir : il a peur.']
  ];
  var lire = '<section class="lire" id="lire"><div class="large li-g"><div class="li-t">' + surtitre('Un exercice de la première séance') + net('Lire son chien.') +
    '<p class="rv">Avant de lui demander quoi que ce soit, on apprend à l’écouter. Touchez un repère sur la photo.</p>' +
    '<div class="li-rep" id="li-rep" aria-live="polite"><h3>Les oreilles</h3><p>' + e(REPERES[0][4]) + '</p></div>' +
    '<p class="li-ap rv">Il bâille, il se lèche la truffe, il détourne la tête ? Ce sont des signaux d’apaisement : il vous dit qu’il est mal à l’aise, pas qu’il est fatigué.</p></div>' +
    '<figure class="li-ph cadre">' + img(pex(P.lire || 'lire-01'), 'Un chien debout dans l’herbe, de profil', '(max-width: 900px) 100vw, 55vw') +
    REPERES.map(function (r, i) { return '<button type="button" class="li-b' + (i ? '' : ' on') + '" data-r="' + i + '" style="left:' + r[2] + '%;top:' + r[3] + '%" aria-pressed="' + (i ? 'false' : 'true') + '"><span>' + e(r[1]) + '</span></button>'; }).join('') +
    '</figure></div></section>';
  var qui = '<section class="qui"><div class="large qu-g">' + cadre(PH.portrait, '', 'qu-ph', '(max-width: 900px) 100vw, 40vw') +
    (PH.portrait && !PH.portrait.pro ? '<span class="qu-pastille">Ici, votre photo</span>' : '') +
    '<div class="qu-t">' + surtitre('Qui vous accompagne') + net(prenomPro ? prenomPro + ', ' + mt + '.' : nom + '.', 'h2') +
    (F.description ? '<blockquote class="mots rv"><p>« ' + e(F.description) + ' »</p></blockquote>' : '<p class="rv qu-ici">' + ici('Ici, votre histoire', 'Pourquoi ce métier, vos chiens, ce qui vous fait lever le matin.') + '</p>') +
    '<dl class="qu-l rv"><div><dt>Depuis</dt><dd>' + (F.creation ? e(F.creation) : ici('Ici, votre année')) + '</dd></div><div><dt>Formations</dt><dd>' + ici('Ici, vos diplômes et formations') + '</dd></div>' +
    '<div><dt>Secteur</dt><dd>' + e(ville) + (communes.length ? ' et ' + communes.length + ' communes autour' : ' et alentours') + '</dd></div></dl></div></div></section>';
  var jamais = positive ? '<section class="jamais"><div class="large ja-g">' + surtitre('Ce qu’on ne fera jamais') + '<ul class="ja-l">' +
    ['Un collier étrangleur, électrique ou à pointes.', 'Crier, secouer, forcer.', 'Mettre un chien qui a peur face à sa peur.', 'Promettre un chien « réglé » en une séance.'].map(function (t) { return '<li class="rv">' + e(t) + '</li>'; }).join('') +
    '</ul></div></section>' : '';
  var methode = entete(pex(P.methode), 'La méthode', positive ? 'Le lien d’abord. Les ordres ensuite.' : 'La méthode.', positive ? 'Une éducation sans contrainte, qui s’appuie sur ce que votre chien aime et sur la confiance entre vous deux.' : 'Ici, quelques mots sur votre façon de travailler.', 'et-methode') +
    principes + lire + qui + jamais + finBloc(pex(P.contact), 'On commence par se rencontrer.', 'Un premier échange, sans engagement : vous me parlez de lui, je vous dis comment je peux vous aider.');

  /* =====================================================================================================
     CONTACT : la demande de bilan
     ===================================================================================================== */
  var reseaux = (F.instagram ? '<a class="bt" href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') +
    (F.facebook ? '<a class="bt" href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '');
  var DISPOS = ['En semaine', 'Le soir', 'Le week-end'];
  var contact = entete(PH.contact, 'Demander un bilan', 'Parlez-moi de lui.', 'Son âge, ce qui coince, vos disponibilités : quelques mots suffisent pour un premier rendez-vous.', 'et-contact') +
    '<section class="demande"><div class="large de-g"><form class="compose" id="compose" onsubmit="return false" autocomplete="off">' +
    '<label class="champ"><small>Il s’appelle</small><input id="c-nom" type="text" maxlength="18" placeholder="Son nom" autocapitalize="words"></label>' +
    '<div class="champ"><small>Son âge</small><p class="c-ref"><b id="c-age">8 mois</b> <a href="#choix" class="c-mod" data-va-choix>modifier</a></p></div>' +
    '<div class="champ"><small>Ce qui coince le plus</small><div class="puces" id="c-soucis">' + ORDRE.map(function (k) { return '<button type="button" class="puce" data-cs="' + k + '" aria-pressed="false">' + e(SOUCIS[k].mot) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ"><small>Plutôt disponible</small><div class="puces" id="c-dispo">' + DISPOS.map(function (d) { return '<button type="button" class="puce" data-cd="' + e(d) + '" aria-pressed="false">' + e(d) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ-2"><label class="champ"><small>Nous habitons à</small><input id="c-ville" type="text" maxlength="40" placeholder="Votre commune" list="c-communes"></label>' +
    '<label class="champ"><small>Je m’appelle</small><input id="c-moi" type="text" maxlength="30" placeholder="Votre prénom" autocapitalize="words"></label></div>' +
    '<datalist id="c-communes">' + [ville].concat(communes).map(function (c) { return '<option value="' + e(c) + '">'; }).join('') + '</datalist>' +
    '<label class="champ"><small>Un mot de plus (facultatif)</small><textarea id="c-plus" rows="2" maxlength="300" placeholder="Ce que vous aimeriez qu’il sache faire, depuis quand ça dure..."></textarea></label></form>' +
    '<div class="lettre-w"><div class="lettre"><p class="le-tete"><b>' + (F.mobile ? 'Votre SMS pour le ' + e(F.mobile) : 'Votre message') + '</b><span id="le-formule">Formule : à choisir</span></p>' +
    '<p class="le-msg" id="msg"></p></div>' +
    '<div class="actions">' + (F.mobile ? '<a class="bt vif gros" id="c-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (F.mobile ? '' : ' vif gros') + '" id="c-mail" href="#">Par mail</a>' : '') +
    (tel ? '<a class="bt" ' + telLien + '>Appeler</a>' : '') + '<button type="button" class="bt" id="c-copie">Copier le message</button></div>' +
    '<p class="c-note">Le message s’ouvre dans votre application, prêt à envoyer.</p></div></div></section>' +
    '<section class="infos"><div class="large in-g">' +
    '<div class="inf"><small>Téléphone</small>' + (tel ? '<a class="inf-gros" ' + telLien + '>' + e(tel) + '</a>' : ici('Ici, votre numéro')) + '</div>' +
    '<div class="inf"><small>Mail</small>' + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : ici('Ici, votre adresse mail')) + '</div>' +
    '<div class="inf"><small>Secteur</small><b>' + secteurTxt + '</b></div>' +
    '<div class="inf"><small>Jours et horaires</small>' + ici('Ici, vos jours et vos horaires') + '</div>' +
    (reseaux ? '<div class="inf"><small>Réseaux</small><div class="actions">' + reseaux + '</div></div>' : '') + '</div></section>';

  /* =====================================================================================================
     LE CADRE : en-tête, menu, passage, pied
     ===================================================================================================== */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.court) + '</a>'; }).join('');
  var apercuHaut = '<p class="apercu haut">Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.<span class="ap-kz">' + KZ + '</span></p>';
  var tete = '<header class="tete" id="tete"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><span>' + e(metier) + ', ' + e(ville) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav><div class="tete-d">' + (tel ? '<a class="tete-tel" ' + telLien + '>' + e(tel) + '</a>' : '') +
    '<a class="bt vif petit" href="#contact">Demander un bilan</a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>';
  var menu = '<nav class="menu" id="menu" aria-hidden="true" aria-label="Menu">' + img(pex(P.menu), '', '100vw', 'lazy', 'menu-ph') + '<div class="menu-voile"></div>' +
    '<div class="menu-h"><b>' + e(nom) + '</b><button class="bt clair" id="fermer-menu" type="button">Fermer</button></div>' +
    '<div class="menu-l">' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--i:' + i + '">' + e(p.mot) + '</a>'; }).join('') + '</div>' +
    '<div class="menu-b">' + (tel ? '<a class="bt vif" ' + telLien + '>' + e(tel) + '</a>' : '') + KZ + '</div></nav>';
  var passage = '<div class="passage" id="passage" aria-hidden="true"><div class="pa-cadre"><img alt="" class="pa-img"><span class="pa-voile"></span><p class="pa-mot"></p></div></div>';
  var credits = (F.credits || []).map(e).join(', ');
  var pied = '<footer class="pied"><div class="large">' +
    '<div class="pi-haut"><p class="pi-grand">' + e(nom) + '</p><p class="pi-sous">' + e(metier) + ' ' + e(aVille) + (tel ? ', <a ' + telLien + '>' + e(tel) + '</a>' : '') + '</p></div>' +
    '<div class="pi-mil"><nav class="pi-nav" aria-label="Pages du site">' + nav + '</nav>' +
    '<div class="pi-pages"><p>Votre site peut avoir <em>autant de pages</em> que vous voulez. Par exemple :</p><ul><li>Le planning des cours</li><li>Bien accueillir son chiot</li><li>Les balades en groupe</li><li>Vos élèves, en photos</li><li>Les chiens de catégorie</li><li>Les tarifs en détail</li></ul></div></div>' +
    '<p class="pi-petit">Photos d’illustration, à remplacer par les vôtres : Pexels (' + credits + ').' + (F.photos_credit ? ' Photos du professionnel : ' + e(F.photos_credit) + '.' : '') +
    ' Un changement soudain de comportement ? Un passage chez le vétérinaire d’abord, pour écarter une douleur.</p>' +
    '<div class="pi-bas">' + KZ + '<span>Site imaginé par Kazura, créateur de sites pour les indépendants</span></div></div></footer>' +
    '<p class="apercu bas">Cette maquette vous plaît ? Répondez simplement au message.</p>';

  var contenus = { accueil: accueil, soucis: soucis, formules: formules, methode: methode, contact: contact };
  /* la typographie française : une espace insécable avant ? ! : ; » et après « */
  document.body.innerHTML = (apercuHaut + tete + menu + '<main id="haut">' +
    PAGES.map(function (p, i) { return '<div class="page" id="p-' + p.id + '" data-page="' + p.id + '"' + (i ? ' hidden' : '') + '>' + contenus[p.id] + '</div>'; }).join('') +
    '</main>' + pied + passage).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');
  document.title = F.titre || nom;

  /* =====================================================================================================
     LE MOUVEMENT
     ===================================================================================================== */
  var lenis = null;
  if (!calme && !fixe && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 0.95, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function allerA(el, off) { if (!el) return; if (lenis) lenis.scrollTo(el, { offset: off || 0 }); else window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + (off || 0)); }

  /* les apparitions */
  var io = null;
  function observer(r) {
    var els = $$('.rv, .net, .cadre, .fo, .pl-rang', r || document);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (x) { x.classList.add('vu'); }); return; }
    if (!io) io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    els.forEach(function (x) { if (!x.classList.contains('vu')) io.observe(x); });
  }
  /* ce qui tourne en boucle s'arrête hors écran */
  var vigie = ('IntersectionObserver' in window) ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '10% 0px' }) : null;

  /* ---------------- le montage de l'accueil : trois plans en fondu enchaîné ---------------- */
  var montTimer = null, montVisible = true, montN = 0;
  function montage() {
    var box = $('[data-montage]'); if (!box) return;
    var plansH = $$('.h-plan', box), leg = $('.h-leg span', box);
    if (vigie) vigie.observe(box);
    if (calme || fixe || plansH.length < 2) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { montVisible = en[0].isIntersecting; }).observe(box);
    montTimer = setInterval(function () {
      if (!montVisible || document.hidden || pageActive !== 'accueil') return;
      var av = plansH[montN]; montN = (montN + 1) % plansH.length; var nv = plansH[montN];
      plansH.forEach(function (p) { p.classList.remove('avant'); });
      av.classList.add('avant'); av.classList.remove('on');
      void nv.offsetWidth; nv.classList.add('on');
      if (leg) { leg.classList.remove('in'); void leg.offsetWidth; leg.textContent = nv.dataset.leg || ''; leg.classList.add('in'); }
    }, 5200);
  }

  /* le nom du héros tient sur sa ligne (jamais coupé dans un mot) : on ajuste la taille une fois les polices chargées */
  function ajusterNom() {
    $$('.h-nom').forEach(function (h) {
      h.style.fontSize = '';
      var max = h.clientWidth, mots = $$('.hm', h), w = 0;
      mots.forEach(function (m) { w = Math.max(w, m.offsetWidth); });
      if (w > max && max > 0) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * max / w * 0.97) + 'px';
    });
  }

  /* ---------------- « Ce qu'on vient régler » : la photo du souci survolé ---------------- */
  function reglerJeu() {
    var box = $('[data-regler]'); if (!box) return;
    var fonds = $$('.rg-fond', box), liens = $$('.rg-l', box);
    function act(k) {
      fonds.forEach(function (f) { f.classList.toggle('on', f.dataset.k === k); });
      liens.forEach(function (l) { l.classList.toggle('on', l.dataset.k === k); });
    }
    liens.forEach(function (l) {
      l.addEventListener('mouseenter', function () { act(l.dataset.k); });
      l.addEventListener('focus', function () { act(l.dataset.k); });
    });
    /* au doigt : le souci qui passe au milieu de l'écran */
    if (window.matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
      var mil = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) act(x.target.dataset.k); }); }, { rootMargin: '-45% 0px -45% 0px' });
      liens.forEach(function (l) { mil.observe(l); });
    }
  }

  /* ---------------- les trois plans « Comment ça se passe » : celui qu'on regarde s'élargit ---------------- */
  function plansJeu() {
    var r = $('[data-plans]'); if (!r) return;
    var ps = $$('.pl', r);
    function act(p) { ps.forEach(function (x) { x.classList.toggle('on', x === p); }); }
    ps.forEach(function (p) { p.addEventListener('mouseenter', function () { act(p); }); p.addEventListener('focus', function () { act(p); }); p.addEventListener('click', function () { act(p); }); });
  }

  /* ---------------- les chapitres plein écran des soucis (positions lues une fois, jamais au défilement) ---------------- */
  var chaps = [], vh = window.innerHeight;
  function mesurer() {
    vh = window.innerHeight;
    chaps = $$('#p-' + pageActive + ' [data-chap]').map(function (c) {
      var r = c.getBoundingClientRect(), y = r.top + (lenis ? lenis.scroll : window.scrollY);
      return { el: c, haut: y, long: Math.max(1, c.offsetHeight - vh), av: $('.ch-av', c), ap: $('.ch-ap', c), so: $('.ch-souci', c), fa: $('.ch-fait', c), p: -1, e1: null, e2: null };
    });
    ecrire(lenis ? lenis.scroll : window.scrollY);
  }
  function lisse(x) { x = borne(x, 0, 1); return x * x * (3 - 2 * x); }
  function ecrire(y) {
    if (calme) return;
    for (var i = 0; i < chaps.length; i++) {
      var c = chaps[i], p = (y - c.haut) / c.long;
      if (p < -1 || p > 1.6) continue;
      p = borne(p, 0, 1);
      if (Math.abs(p - c.p) < 0.002) continue;
      c.p = p;
      /* le cadrage suit le doigt ; le passage du souci au progrès, lui, est un fondu enchaîné minuté, jamais à mi-course */
      c.av.style.transform = 'scale(' + (1.14 - 0.08 * p).toFixed(4) + ') translate3d(' + (-2 * p).toFixed(3) + '%,0,0)';
      c.ap.style.transform = 'scale(' + (1.12 - 0.12 * lisse(p / 0.9)).toFixed(4) + ')';
      var e1 = p >= 0.34, e2 = p >= 0.46;
      if (e1 !== c.e1) { c.e1 = e1; c.el.classList.toggle('apres', e1); }
      if (e2 !== c.e2) { c.e2 = e2; c.el.classList.toggle('montre', e2); }
    }
  }
  if (lenis) lenis.on('scroll', function (l) { ecrire(l.scroll); surDefil(l.scroll); });
  else window.addEventListener('scroll', function () { ecrire(window.scrollY); surDefil(window.scrollY); }, { passive: true });
  var mesureT = null;
  window.addEventListener('resize', function () { clearTimeout(mesureT); mesureT = setTimeout(function () { mesurer(); ajusterNom(); }, 160); });

  /* l'en-tête passe en clair une fois le premier plan dépassé (seuil lu une fois) */
  var eTete = $('#tete'), teteClaire = false, yAvant = 0, teteCachee = false;
  function hauteurApercu() { var a = $('.apercu.haut'); if (a) document.documentElement.style.setProperty('--ap-h', a.offsetHeight + 'px'); }
  hauteurApercu();
  window.addEventListener('resize', hauteurApercu);
  function surDefil(y) {
    var s = y > vh * 0.72;
    if (s !== teteClaire) { teteClaire = s; eTete.classList.toggle('clair', s); }
    /* il s'efface quand on descend (il ne couvre plus les titres), revient dès qu'on remonte */
    var c = s && y > yAvant + 4 && y > vh;
    if (y < yAvant - 4 || !s) c = false; else if (Math.abs(y - yAvant) <= 4) c = teteCachee;
    if (c !== teteCachee) { teteCachee = c; eTete.classList.toggle('cachee', c); }
    yAvant = y;
  }

  /* ---------------- les pages et leur passage (un recadrage sur la photo de la page suivante) ---------------- */
  var pageActive = 'accueil';
  var photoPage = { accueil: PH.h0, soucis: pex((PS[ORDRE[ORDRE.length - 1]] || [])[1]), formules: pex(PF.collectif || PF.bilan), methode: pex(P.methode), contact: PH.contact };
  function montrer(id, ancre) {
    $$('.page').forEach(function (p) { var on = p.dataset.page === id; p.hidden = !on; p.classList.toggle('active', on); });
    pageActive = id;
    $$('[data-lien]').forEach(function (l) { if (l.dataset.lien === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    enHaut(); observer($('#p-' + id));
    teteClaire = !teteClaire; surDefil(0);
    setTimeout(function () { mesurer(); if (id === 'accueil') ajusterNom(); if (ancre) { var el = document.getElementById(ancre); if (el) { if (lenis) lenis.scrollTo(el, { immediate: true, force: true }); else el.scrollIntoView(); } } }, 40);
  }
  var ePass = $('#passage'), enCours = false;
  function aller(id, pousser, ancre) {
    if (!contenus[id]) id = 'accueil';
    fermerMenu();
    if (id === pageActive) { if (ancre) allerA(document.getElementById(ancre), id === 'formules' ? -40 : 0); else if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0); return; }
    if (pousser !== false) { try { history.pushState(null, '', '#' + id); } catch (x) {} }
    if (calme) { montrer(id, ancre); return; }
    if (enCours) return; enCours = true;
    var i = PAGES.map(function (p) { return p.id; }).indexOf(id), o = photoPage[id];
    var im = $('.pa-img', ePass);
    if (o) { im.src = o.m; im.srcset = o.m + ' 800w, ' + o.s + ' 1600w'; im.sizes = '100vw'; }
    $('.pa-mot', ePass).textContent = PAGES[i].mot;
    ePass.className = 'passage entre';
    setTimeout(function () { montrer(id, ancre); ePass.className = 'passage plein'; }, 640);
    setTimeout(function () { ePass.className = 'passage sort'; }, 900);
    setTimeout(function () { ePass.className = 'passage'; enCours = false; }, 1500);
  }
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!l) return;
    var id = l.getAttribute('href').slice(1);
    if (l.dataset.preset) { var pz = l.dataset.preset.split(':'); poserSouci(pz[0]); if (pz[1]) poserAge(+pz[1]); ev.preventDefault(); aller('formules', true, 'choix'); return; }
    if (l.hasAttribute('data-va-choix')) { ev.preventDefault(); aller('formules', true, 'choix'); return; }
    if (l.dataset.va) { ev.preventDefault(); aller(id, true, l.dataset.va); return; }
    if (contenus[id]) { ev.preventDefault(); aller(id); }
    else if (id && document.getElementById(id)) { ev.preventDefault(); allerA(document.getElementById(id), 0); }
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1), false); });

  /* ---------------- menu du téléphone ---------------- */
  var eMenu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (!eMenu.classList.contains('ouvert')) return; eMenu.classList.remove('ouvert'); eMenu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () { eMenu.classList.add('ouvert'); eMenu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { $('#fermer-menu').focus(); }, 60); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- le choix : âge + souci => formule ---------------- */
  var etat = { v: 24, s: '', nomChien: '', dispo: [] };
  var eAge = $('#age'), eAgeV = $('#age-v'), eRep = $('#reponse');
  function poserAge(v) { etat.v = borne(v, 0, 100); eAge.value = etat.v; majChoix(); }
  function poserSouci(k) { etat.s = k; majChoix(); }
  var dernier = '';
  function majChoix() {
    var m = moisDe(etat.v);
    eAgeV.textContent = ageTexte(m);
    eAge.style.setProperty('--p', etat.v + '%');
    $$('.ch-s').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.s === etat.s ? 'true' : 'false'); });
    $$('[data-cs]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cs === etat.s ? 'true' : 'false'); });
    var cle = (etat.s || '-') + ':' + ageGroupe(m) + ':' + (etat.s === 'proprete' ? (m < 7 ? 'a' : m < 14 ? 'b' : 'c') : '');
    if (cle !== dernier) {
      dernier = cle;
      if (!etat.s) {
        eRep.innerHTML = '<div class="rp-vide"><p class="sur">Votre formule</p><p class="rp-attente">Choisissez ce qui coince le plus : sa formule s’affiche ici, avec le déroulé des séances.</p></div>';
        $$('.cx-fond').forEach(function (f, i) { f.classList.toggle('on', i === 0); });
      } else {
        var c = choisir(m, etat.s), f = FORM[c.f];
        $$('.cx-fond').forEach(function (x) { x.classList.toggle('on', x.dataset.f === c.f); });
        eRep.innerHTML = '<div class="rp"><p class="sur">Pour ' + e(AGEMOT[c.g]) + ' : ' + e(SOUCIS[etat.s].mot.toLowerCase()) + '</p>' +
          '<h3 class="rp-nom">' + e(f.nom) + '</h3><p class="rp-pq">' + e(c.pourquoi) + '</p>' +
          '<div class="rp-cols"><div><p class="rp-st">Le déroulé</p><ol class="rp-der">' + f.deroule.map(function (d) { return '<li><b>' + e(d[0]) + '</b><span>' + e(d[1]) + '</span></li>'; }).join('') + '</ol></div>' +
          '<div><p class="rp-st">Ce qu’on vous demandera</p><ul class="rp-q">' + f.questions.map(function (q) { return '<li>' + e(q) + '</li>'; }).join('') + '</ul></div></div>' +
          '<p class="rp-ens">Et ensuite : ' + e(apresTexte(c.apres)) + '. On le confirme ensemble au premier rendez-vous.</p>' +
          '<a class="bt vif gros" href="#contact">Demander ce bilan</a></div>';
        eRep.firstChild.classList.add('in');
      }
    }
    composer();
  }
  if (eAge) {
    eAge.addEventListener('input', function () { etat.v = +eAge.value; majChoix(); });
    $$('.ch-s').forEach(function (b) { b.addEventListener('click', function () { poserSouci(b.dataset.s); }); });
  }

  /* ---------------- « Lire son chien » ---------------- */
  $$('.li-b').forEach(function (b) {
    b.addEventListener('click', function () {
      var r = REPERES[+b.dataset.r];
      $$('.li-b').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var box = $('#li-rep'); box.classList.remove('in'); void box.offsetWidth;
      box.innerHTML = '<h3>' + e(r[1]) + '</h3><p>' + e(r[4]).replace(/ ([?!:;»])/g, '&nbsp;$1') + '</p>'; box.classList.add('in');
    });
  });

  /* ---------------- la demande ---------------- */
  var eMsg = $('#msg');
  function texteMessage() {
    var nc = ($('#c-nom').value || '').trim(), moi = ($('#c-moi').value || '').trim(), vi = ($('#c-ville').value || '').trim(), plus = ($('#c-plus').value || '').trim();
    var m = moisDe(etat.v), c = etat.s ? choisir(m, etat.s) : null;
    var t = 'Bonjour' + (prenomPro ? ' ' + prenomPro : '') + ', ';
    t += 'je souhaiterais un premier rendez-vous pour ' + (nc ? 'mon chien ' + nc : 'mon chien') + ' (' + ageTexte(m) + '). ';
    if (etat.s) t += 'Ce qui nous occupe le plus : ' + SOUCIS[etat.s].demande + '. ';
    if (c) t += 'La formule qui me semble adaptée : ' + FORM[c.f].court + '. ';
    if (vi) t += 'Nous habitons ' + vi + '. ';
    if (etat.dispo.length) t += 'Plutôt disponible : ' + etat.dispo.join(', ').toLowerCase() + '. ';
    if (plus) t += plus + (/[.!?]$/.test(plus) ? ' ' : '. ');
    t += 'Merci !' + (moi ? ' ' + moi : '');
    return { t: t, f: c ? FORM[c.f].nom : '' };
  }
  function composer() {
    if (!eMsg) return;
    var r = texteMessage();
    eMsg.textContent = r.t;
    $('#le-formule').textContent = r.f ? 'Formule : ' + r.f : 'Formule : à choisir';
    $('#c-age').textContent = ageTexte(moisDe(etat.v));
    var sms = $('#c-sms'), mail = $('#c-mail');
    if (sms) sms.href = 'sms:' + (F.mobile || '').replace(/[^0-9+]/g, '') + '?&body=' + encodeURIComponent(r.t);
    if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de bilan pour mon chien') + '&body=' + encodeURIComponent(r.t);
  }
  ['c-nom', 'c-moi', 'c-ville', 'c-plus'].forEach(function (id) { var x = document.getElementById(id); if (x) x.addEventListener('input', composer); });
  $$('[data-cs]').forEach(function (b) { b.addEventListener('click', function () { poserSouci(etat.s === b.dataset.cs ? '' : b.dataset.cs); }); });
  $$('[data-cd]').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.dataset.cd, i = etat.dispo.indexOf(d);
      if (i >= 0) etat.dispo.splice(i, 1); else etat.dispo.push(d);
      b.setAttribute('aria-pressed', i >= 0 ? 'false' : 'true'); composer();
    });
  });
  var cp = $('#c-copie');
  if (cp) cp.addEventListener('click', function () {
    var t = texteMessage().t;
    function ok() { cp.textContent = 'Copié'; setTimeout(function () { cp.textContent = 'Copier le message'; }, 1800); }
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, ok); else ok();
  });

  /* ---------------- l'ouverture : le nom de l'activité, en grand, est une fenêtre sur la photo d'accueil ----------------
     Sur le fond clair, les lettres du nom se remplissent de la photo de bas en haut (c'est le chargement : il attend
     vraiment les polices et la photo). Puis on plonge dans la lettre la plus épaisse : elle grandit jusqu'à couvrir tout
     l'écran, et l'on est dans la photo, qui est celle de l'accueil ; le nom se pose à sa place, net. Rien ne saute.
     p (0 à 1) : le chargement ; q (0 à 1) : la transition. ?gel=0.4 fige une image (1.5 : la transition à moitié). */
  function borneO(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return borneO((x - a) / (b - a)); }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }
  function entree(x) { return x * x * x; }
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(Q), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
    var tout = Promise.all(o.attendre.map(function (x) { return Promise.resolve(x).catch(function () {}); }));
    tout.then(function () { pret = true; });
    setTimeout(function () { pret = true; }, 2300);
    if (gel) { var g = Math.min(2, +gel[1]); tout.then(function () { o.prepare(); requestAnimationFrame(function () { o.rendu(Math.min(g, 1), Math.max(0, g - 1)); }); }); return; }
    (function image(t) {
      var dt = Math.min(64, t - avant); avant = t;
      if (!t1) { p = Math.min(pret ? 1 : 0.88, p + dt / (pret && t - t0 > o.duree ? 240 : o.duree)); if (p >= 1 && t - t0 >= 850) t1 = t; }
      else q = Math.min(1, (t - t1) / o.tr);
      o.rendu(p, q);
      if (q < 1) requestAnimationFrame(image); else o.fin();
    })(t0);
  }
  function ouverture() {
    var hh = $('.heros');
    function pret() { if (hh) hh.classList.add('pret'); }
    if (!H.classList.contains('chargement') || !hh) { H.classList.remove('chargement'); requestAnimationFrame(pret); return; }
    if (lenis) lenis.stop();
    var hn = $('.h-nom', hh), mots = $$('.hm', hn), autres = $$('.h-metier, .h-phrase, .h-actions, .h-leg', hh), haut = $$('.apercu.haut, .tete');
    var ov = document.createElement('div'), nm = document.createElement('p'), vo = document.createElement('div');
    ov.className = 'ouv'; ov.setAttribute('aria-hidden', 'true'); nm.className = 'ouv-nom'; nm.textContent = nom;
    vo.className = 'ouv-voile'; vo.setAttribute('aria-hidden', 'true');
    ov.appendChild(nm); document.body.appendChild(vo); document.body.appendChild(ov);
    var plonge = null, W0 = 0, H0 = 0, fond = (getComputedStyle(ov).backgroundColor.match(/\d+/g) || [244, 242, 236]).slice(0, 3).map(Number);
    /* le nom au centre, aussi grand que possible ; puis le point le plus épais d'une lettre, où l'on plongera */
    function poser() {
      var W = innerWidth, Hh = innerHeight; W0 = W; H0 = Hh;
      nm.style.transform = ''; nm.style.width = 'auto'; nm.style.whiteSpace = 'nowrap'; nm.style.fontSize = '100px';
      var large = nm.offsetWidth || 1, fs = 100 * W * 0.9 / large;
      if (fs >= Math.min(W, Hh) * 0.15) { fs = Math.min(fs, Hh * 0.3); }
      else {
        var r = document.createRange(), t = nm.firstChild, mx = 1, i0 = 0;
        nom.split(' ').forEach(function (m) { r.setStart(t, i0); r.setEnd(t, i0 + m.length); mx = Math.max(mx, r.getBoundingClientRect().width); i0 += m.length + 1; });
        fs = Math.min(100 * W * 0.92 / mx, Hh * 0.2);
        nm.style.whiteSpace = 'normal'; nm.style.width = Math.round(W * 0.9) + 'px';
      }
      nm.style.fontSize = fs.toFixed(1) + 'px';
      nm.style.left = Math.round((W - nm.offsetWidth) / 2) + 'px'; nm.style.top = Math.round((Hh - nm.offsetHeight) / 2) + 'px';
      plonge = chercher(fs);
    }
    function chercher(fs) {
      try {
        var cs = getComputedStyle(nm), t = nm.firstChild, best = null, i0 = 0, rg = document.createRange();
        nom.split(' ').slice(0, 3).forEach(function (m) {
          rg.setStart(t, i0); rg.setEnd(t, i0 + m.length); i0 += m.length + 1;
          var rr = rg.getClientRects()[0]; if (!rr || rr.width < 2) return;
          var mot = cs.textTransform === 'uppercase' ? m.toUpperCase() : m;
          var c = document.createElement('canvas'), k = Math.min(1, 140 / fs), x = c.getContext('2d', { willReadFrequently: true });
          var police = cs.fontWeight + ' ' + (fs * k).toFixed(1) + 'px ' + cs.fontFamily;
          x.font = police; if ('fontStretch' in x) x.fontStretch = parseFloat(cs.fontStretch) >= 120 ? 'expanded' : parseFloat(cs.fontStretch) >= 110 ? 'semi-expanded' : 'normal';
          var me = x.measureText(mot), asc = me.fontBoundingBoxAscent || fs * k * 0.9, des = me.fontBoundingBoxDescent || fs * k * 0.25;
          c.width = Math.ceil(me.width) + 4; c.height = Math.ceil(asc + des) + 4;
          x.font = police; if ('fontStretch' in x) x.fontStretch = parseFloat(cs.fontStretch) >= 120 ? 'expanded' : parseFloat(cs.fontStretch) >= 110 ? 'semi-expanded' : 'normal';
          x.fillStyle = '#000'; x.textBaseline = 'alphabetic'; x.fillText(mot, 2, 2 + asc);
          var d = x.getImageData(0, 0, c.width, c.height).data, L = c.width, Hc = c.height, plein = function (a, b) { return a >= 0 && b >= 0 && a < L && b < Hc && d[(b * L + a) * 4 + 3] > 128; };
          var sx = rr.width / Math.max(1, me.width), sy = rr.height / Math.max(1, asc + des);
          for (var b = 2; b < Hc; b += 2) for (var a = 2; a < L; a += 2) {
            if (!plein(a, b)) continue;
            var g = 0, dr = 0, u = 0, v = 0;
            while (plein(a - g - 1, b)) g++; while (plein(a + dr + 1, b)) dr++; while (plein(a, b - u - 1)) u++; while (plein(a, b + v + 1)) v++;
            var rad = Math.min(Math.min(g, dr) * sx, Math.min(u, v) * sy);
            if (!best || rad > best.r) best = { r: rad, x: rr.left + (a - 2) * sx, y: rr.top + (b - 2) * sy };
          }
        });
        return best && best.r > 2 ? best : null;
      } catch (er) { return null; }
    }
    poser();
    mots.forEach(function (m) { m.style.transition = 'none'; });
    autres.forEach(function (x) { x.style.transition = 'none'; });
    ouvrir({
      duree: 1050, tr: 1150,
      attendre: [document.fonts ? document.fonts.ready : 0].concat($$('.h-plan.on img', hh).map(function (i) { return i.decode ? i.decode() : 0; })),
      prepare: poser,
      rendu: function (p, q) {
        if (innerWidth !== W0 || innerHeight !== H0) poser();
        /* les lettres se remplissent de la photo, de bas en haut */
        var f = (p * 100).toFixed(1);
        nm.style.backgroundImage = 'linear-gradient(to top, #000 ' + f + '%, rgba(0,0,0,.1) ' + f + '%)';
        /* la plongée dans la lettre */
        var z = entree(seg(q, 0, .5));
        if (plonge) {
          var ox = plonge.x - parseFloat(nm.style.left), oy = plonge.y - parseFloat(nm.style.top);
          var loin = Math.max(Math.hypot(plonge.x, plonge.y), Math.hypot(innerWidth - plonge.x, plonge.y), Math.hypot(plonge.x, innerHeight - plonge.y), Math.hypot(innerWidth - plonge.x, innerHeight - plonge.y));
          var S = Math.exp(Math.log(loin * 1.15 / plonge.r) * z);
          nm.style.transformOrigin = ox.toFixed(1) + 'px ' + oy.toFixed(1) + 'px';
          nm.style.transform = 'scale(' + S.toFixed(3) + ')';
        } else nm.style.transform = 'scale(' + (1 + z * .25).toFixed(3) + ')';
        /* le fond clair s'éteint (sécurité : à la fin de la plongée, toute la photo est là) */
        var n = 1 - seg(q, plonge ? .47 : 0, .5);
        vo.style.opacity = 1 - seg(q, .12, .5);
        ov.style.backgroundColor = n >= 1 ? '' : 'rgb(' + fond.map(function (c) { return Math.round(c * n); }) + ')';
        ov.style.display = vo.style.display = q >= .5 ? 'none' : '';
        /* le vrai nom de l'accueil se pose, net, puis le reste */
        mots.forEach(function (m, i) { var k = sortie(seg(q, .44 + i * .05, .86 + i * .03)); m.style.opacity = k; m.style.filter = k < 1 ? 'blur(' + ((1 - k) * 14).toFixed(1) + 'px)' : 'none'; m.style.transform = 'scale(' + (1.1 - .1 * k).toFixed(4) + ')'; });
        autres.forEach(function (x, i) { var k = sortie(seg(q, .58 + i * .06, .94 + i * .02)); x.style.opacity = k; x.style.transform = 'translateY(' + ((1 - k) * 20).toFixed(1) + 'px)'; });
        haut.forEach(function (x) { x.style.opacity = q > 0 ? sortie(seg(q, .55, 1)) : 0; });
      },
      fin: function () {
        ov.remove(); vo.remove(); pret();
        mots.concat(autres, haut).forEach(function (x) { x.style.opacity = ''; x.style.transform = ''; x.style.filter = ''; });
        requestAnimationFrame(function () { mots.concat(autres).forEach(function (x) { x.style.transition = ''; }); });
        H.classList.remove('chargement');
        if (lenis) lenis.start();
      }
    });
  }

  /* ---------------- départ ---------------- */
  var dep = (location.hash || '').slice(1);
  if (contenus[dep] && dep !== 'accueil') montrer(dep); else { observer($('#p-accueil')); }
  montage(); reglerJeu(); plansJeu(); majChoix();
  $$('.ch-scene, .regler, .saison, .fin').forEach(function (x) { if (vigie) vigie.observe(x); });
  ouverture();
  /* 10/12 : les questions s'ouvrent et se ferment en glissant (plus de saut brutal) */
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || calme) return;
    var d = s.parentElement;
    ev.preventDefault();
    if (d._anim) return;
    var ouvrir = !d.open, h0 = d.offsetHeight;
    d.open = ouvrir; var h1 = d.offsetHeight; d.open = true;
    d.style.overflow = 'hidden';
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 480 : 380, easing: 'cubic-bezier(.33,.8,.25,1)' });
    d._anim = a;
    a.onfinish = a.oncancel = function () { d._anim = null; d.open = ouvrir; d.style.overflow = ''; if (lenis) lenis.resize(); };
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterNom(); mesurer(); });
  window.addEventListener('load', function () { ajusterNom(); mesurer(); });
  setTimeout(mesurer, 300);
})();
