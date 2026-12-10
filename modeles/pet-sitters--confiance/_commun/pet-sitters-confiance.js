/* Pet-sitters, DA « Les clés de la maison » (Kazura, 02/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique, s'ouvre aussi en file://.
   L'idée : le site est UN PASSAGE dans la maison, raconté par le carnet de visite. La clé tourne, la porte s'ouvre ;
   chaque changement de page referme puis rouvre la porte. Le réglage système « réduire les animations » n'est jamais lu. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var CALME = H.classList.contains('calme');
  var P = F.photos || [];           // photos du prospect : [{f, l, h}], montrées en premier
  var PH = F.ph || {};              // photos d'illustration choisies par generer.py
  var DIM = F.dims || {};

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function mots(s) { return e(s).split(' ').map(function (m) { return '<span class="mot">' + m + '</span>'; }).join(' '); }
  var Q = location.search;
  var PAL = (Q.match(/[?&]palette=(\w+)/) || [])[1]; if (PAL) H.setAttribute('data-palette', PAL);
  var POL = (Q.match(/[?&]polices=(\w+)/) || [])[1]; if (POL) H.setAttribute('data-polices', POL);
  var DSP = (Q.match(/[?&]disposition=([abc])/) || [])[1]; if (DSP) { H.classList.remove('disp-a', 'disp-b', 'disp-c'); H.classList.add('disp-' + DSP); }
  var DISP = (H.className.match(/disp-([abc])/) || [])[1] || 'a';

  var prenom = F.prenom || '';
  var sexe = F.sexe || '';
  var met = F.metier ? F.metier.charAt(0).toLowerCase() + F.metier.slice(1) : 'garde d’animaux à domicile';
  var animaux = (F.animaux && F.animaux.length) ? F.animaux : ['chien', 'chat'];
  var ESP = F.esp || (animaux.indexOf('chien') >= 0 ? 'chien' : 'chat');
  var formules = (F.formules && F.formules.length) ? F.formules : null;
  var FORM = formules || ['visite', 'promenade', 'nuit', 'pension'];
  var chiffres = function (s) { return String(s || '').replace(/[^0-9+]/g, ''); };
  var MOB = chiffres(F.mobile);
  var leGardien = sexe === 'F' ? 'la gardienne' : sexe === 'M' ? 'le gardien' : 'le pet-sitter';

  function src(k) { return /^photos\//.test(k) ? k : '../_commun/photos/' + k + '.webp'; }
  function srcset(k) { return /^photos\//.test(k) ? '' : ' srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w"'; }
  function img(k, alt, sizes, tot) {
    var d = DIM[k] || [1600, 1067];
    return '<img src="' + src(k) + '"' + srcset(k) + ' sizes="' + (sizes || '50vw') + '" width="' + d[0] + '" height="' + d[1] + '" alt="' + e(alt || '') + '"' + (tot ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  function photo(k, cls, alt, sizes, opt) {
    opt = opt || {};
    if (!k) return '';
    var pro = /^photos\//.test(k);
    return '<div class="photo ' + (opt.sansOuvre ? '' : 'ouvre ') + (cls || '') + '">' + img(k, alt, sizes, opt.tot) + (opt.ill && !pro ? '<span class="legende-ill">Photo d’illustration</span>' : '') + '</div>';
  }
  // les photos du prospect passent devant
  P.forEach(function (p) { DIM[p.f] = [p.l, p.h]; });
  function pro(i) { return P[i] ? P[i].f : null; }

  /* ---------- icônes ---------- */
  var I = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    stylo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5l8.5 7 8.5-7"/></svg>',
    copie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.6"/></svg>',
    cadenas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    main: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 14h4l5 3h5a2 2 0 0 0 0-4h-4"/><path d="M7 14l4-3h3"/><path d="M3 20h4"/></svg>',
    fleche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
  };
  var CLE_D = 'M20 1a19 19 0 1 1 0 38a19 19 0 1 1 0-38zm0 11a8 8 0 1 0 0 16a8 8 0 1 0 0-16zM14.5 37H25.5V43H23.5V104L20 108L16.5 104V43H14.5ZM23.5 78H34.5V85H29.5V89H34.5V97H28.5V101H23.5Z';
  function cle(cls) { return '<svg class="' + (cls || 'cle') + '" viewBox="0 0 40 110" aria-hidden="true"><path fill="url(#laitonG)" fill-rule="evenodd" d="' + CLE_D + '"/></svg>'; }
  var CLE_BLANCHE = '<svg viewBox="0 0 40 110" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + CLE_D + '" transform="rotate(-45 20 55)"/></svg>';
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  function emp(t, bloc) { return '<span class="emp' + (bloc ? ' bloc' : '') + '">' + I.stylo + e(t) + '</span>'; }

  /* ---------- le métier : textes vrais de n'importe quel pet-sitter ---------- */
  var FORMULES = {
    visite: { nom: 'Visite', t: 'La visite à domicile', p: 'Je passe chez vous une, deux ou trois fois par jour. Votre animal garde ses repères : sa maison, son coussin, ses horaires.', l: ['Repas et eau fraîche, à ses horaires', 'Litière, ou petite sortie pour un chien', 'Câlins, jeu, brossage s’il aime ça', 'Un médicament simple, si vous m’avez montré le geste', 'Courrier, plantes, volets, lumières', 'Le carnet rempli et une photo pour vous'], pour: 'Idéal pour les chats, les lapins et tous ceux qui tiennent à leurs habitudes.' },
    promenade: { nom: 'Promenade', t: 'La promenade', p: 'Une vraie sortie en laisse, en ville ou au parc, à son pas. Pendant vos journées de travail comme pendant vos vacances.', l: ['Je viens le chercher chez vous', 'Sortie en laisse, à son rythme', 'Retour au calme, pattes essuyées', 'Eau fraîche et un mot dans le carnet', 'Une photo de la balade'], pour: 'Pour les chiens qui ont besoin de se dépenser, les jeunes comme les plus sages.' },
    nuit: { nom: 'Nuit', t: 'La garde de nuit', p: 'Je dors chez vous. La maison n’est jamais vide la nuit, votre animal ne passe pas la soirée seul et vous retrouvez tout comme vous l’avez laissé.', l: ['Présence du soir au matin', 'Repas du soir et du matin', 'Dernière sortie le soir, première le matin', 'Volets, lumières, alarme comme convenu', 'Le carnet et une photo chaque matin'], pour: 'Pour les animaux qui supportent mal la solitude, et les maisons qu’on préfère habitées.' },
    pension: { nom: 'Chez moi', t: 'La garde chez moi', p: 'Votre animal vit quelques jours chez moi, en petit comité. Une activité encadrée en France : je vous montre mes papiers à la rencontre.', l: ['Accueil en petit comité', 'Ses affaires à lui : panier, jouets, croquettes', 'Promenades et vrais temps de repos', 'Des nouvelles et une photo chaque jour'], pour: 'Pour les chiens sociables qui aiment la compagnie.', emp: 'Ici, votre déclaration et vos attestations' }
  };
  var NOM_ESP = { chien: 'Chien', chat: 'Chat', nac: 'Lapin, cochon d’Inde' };
  var DEFAUT_NOM = { chien: 'votre chien', chat: 'votre chat', nac: 'votre petit compagnon' };
  var SCENES = {
    chien: [
      ['18 h 02', 'L’entrée', 'J’ouvre avec vos clés et je referme derrière moi. <b>La laisse est à sa place</b>, le courrier glissé sous la porte : je le pose sur la console.', 'Arrivée, clés OK, courrier rentré.', 'r-entree'],
      ['18 h 06', 'La cuisine', '<b>Gamelle lavée</b>, ration pesée comme vous l’avez noté, eau fraîche. S’il boude son repas, je l’écris et je vous préviens.', 'Repas servi, gamelle finie, eau changée.', 'r-cuisine'],
      ['18 h 15', 'Le salon', 'Un vrai moment ensemble, à son rythme : câlins, jeu ou simple présence. <b>J’arrose la plante</b>, j’aère cinq minutes.', 'Câlins et jeu, plante arrosée.', 'r-salon'],
      ['18 h 25', 'Dehors', '<b>Promenade de 30 à 45 minutes</b>, en laisse, dans le quartier ou au parc. Retour au calme, pattes essuyées.', 'Promenade 40 min, parc du quartier.', 'r-dehors'],
      ['18 h 41', 'Le départ', 'Une photo et un mot pour vous. Lumière du salon allumée, volets fermés, <b>porte fermée à double tour</b>.', 'Photo envoyée, porte à double tour.', 'r-depart']
    ],
    chat: [
      ['18 h 02', 'L’entrée', 'J’ouvre avec vos clés. Il vient voir qui arrive, ou il se cache : les deux sont normaux. <b>Je rentre le courrier</b> et je referme derrière moi.', 'Arrivée, clés OK, courrier rentré.', 'r-entree'],
      ['18 h 05', 'La cuisine', '<b>Pâtée fraîche</b>, croquettes et eau changée. S’il mange moins que d’habitude, je l’écris et je vous préviens.', 'Pâtée servie, eau changée.', 'r-cuisine'],
      ['18 h 12', 'Le salon', 'Des câlins s’il en veut, <b>dix minutes de jeu</b> à la canne à plumes, ou juste ma présence sur le canapé.', 'Câlins, jeu 10 min.', 'r-salon'],
      ['18 h 24', 'Litière et fenêtres', '<b>Litière nettoyée</b> à chaque passage. Fenêtres et balcon vérifiés : il reprend son poste d’observation.', 'Litière propre, fenêtres vérifiées.', 'r-dehors'],
      ['18 h 33', 'Le départ', 'Une photo et un mot pour vous. Lumière du couloir allumée, <b>porte fermée à double tour</b>.', 'Photo envoyée, porte à double tour.', 'r-depart']
    ]
  };
  var CARNET = {
    chien: {
      m: ['Ration du matin pesée, gamelle finie. Eau changée.', 'Promenade 30 min, tour du quartier.', 'Il attendait derrière la porte, très content.'],
      d: ['Eau fraîche, une friandise.', 'Sortie 20 min, pipi et reniflages.', 'Sieste au soleil dans l’entrée.'],
      s: ['Ration du soir, mangée en deux fois.', 'Promenade 45 min au parc.', 'Pattes essuyées, couché sur son coussin. Volets fermés.'],
      u: ['Ration du jour, gamelle finie, eau changée.', 'Promenade 45 min au parc.', 'Câlins sur le canapé, volets fermés.'],
      sms: { m: '{N} a tout mangé et fait le tour du quartier. Grosse sieste en vue.', d: 'Petite sortie du midi, {N} dort au soleil dans l’entrée.', s: '{N} a mangé, promenade de 45 min au parc. Il dort sur son coussin, porte fermée à double tour.', u: '{N} a tout mangé, belle promenade au parc. Câlins, volets fermés, porte à double tour.' },
      sortie: 'Promenade', dep: 45
    },
    chat: {
      m: ['Pâtée du matin, la moitié mangée. Croquettes, eau fraîche.', 'Litière nettoyée.', 'Venu dire bonjour, puis retour à la fenêtre.'],
      d: ['Eau changée.', 'Jeu à la canne à plumes, 10 min.', 'Dort sur le lit, comme prévu.'],
      s: ['Pâtée du soir, gamelle finie.', 'Litière nettoyée, brossage.', 'Câlins sur le canapé. Fenêtres vérifiées.'],
      u: ['Pâtée et croquettes, eau fraîche.', 'Litière nettoyée, jeu 10 min.', 'Câlins, puis sieste. Fenêtres vérifiées.'],
      sms: { m: '{N} a mangé la moitié de sa pâtée, litière propre. Il surveille la rue depuis la fenêtre.', d: 'Petit passage du midi : {N} dort sur le lit, tout va bien.', s: 'Gamelle finie pour {N}, litière propre, séance de câlins. Porte fermée à double tour.', u: '{N} a mangé, litière propre, dix minutes de jeu. Porte fermée à double tour.' },
      sortie: 'Litière et soins', dep: 30
    },
    nac: {
      m: ['Foin à volonté, granulés, légumes frais.', 'Bac nettoyé, eau du biberon changée.', 'Sorti 20 min dans le salon, sous surveillance.'],
      d: ['Foin rajouté.', 'Eau vérifiée.', 'Dort dans sa maisonnette.'],
      s: ['Légumes du soir, foin.', 'Litière changée.', 'Se laisse caresser. Enclos bien fermé.'],
      u: ['Foin, granulés, légumes frais.', 'Litière et eau changées.', 'Sorti 20 min dans le salon, sous surveillance.'],
      sms: { m: 'Foin, granulés et légumes frais pour {N}, qui a fait un tour dans le salon.', d: 'Passage du midi : {N} dort dans sa maisonnette.', s: '{N} a mangé ses légumes, litière changée, enclos bien fermé.', u: '{N} a tout ce qu’il faut : foin, légumes, litière propre. Enclos fermé.' },
      sortie: 'Litière et soins', dep: 30
    }
  };
  var QUESTIONS = [
    ['Et s’il ne mange pas ?', 'Je le note dans le carnet et je vous préviens le jour même. Beaucoup d’animaux mangent moins le premier jour d’absence de leurs maîtres ; si cela dure, on appelle votre vétérinaire ensemble.'],
    ['Combien de passages par jour pour un chat ?', 'Un passage suffit souvent à un chat adulte en bonne santé, deux sont plus confortables : repas frais, litière propre, de la compagnie. Un chaton, un animal âgé ou malade en demande davantage. On en parle à la rencontre.'],
    ['Que deviennent mes clés ?', 'Elles portent une étiquette avec un code, jamais votre nom ni votre adresse. Je les garde à part, je ne les confie à personne, et je vous les rends comme convenu le jour de votre retour.'],
    ['Faut-il réserver longtemps à l’avance ?', 'Pour les fêtes de fin d’année, les ponts de mai et l’été, oui : plusieurs semaines avant, pour avoir le temps de faire la rencontre chez vous avant le départ.'],
    ['Pouvez-vous donner un médicament ?', 'Un comprimé ou des gouttes, oui, si vous me montrez le geste à la rencontre et me laissez l’ordonnance. Les soins restent l’affaire du vétérinaire.'],
    ['Et si mon retour est retardé ?', 'Vous me prévenez et je continue les passages. Tout est prévu dès le contrat, y compris ce cas-là.']
  ];
  var PAGES = [['maison', 'La maison'], ['gardes', 'Les gardes'], ['carnet', 'Le carnet'], ['confiance', 'La confiance'], ['demande', 'Votre demande']];

  /* ---------- l'état partagé (ce que le visiteur dit le suit jusqu'à la demande) ---------- */
  var S = { nom: '', esp: ESP, visites: ESP === 'chien' ? 2 : 1, garde: FORM[0], d1: '', d2: '', details: '', consignes: [], autre: '', qui: '', ou: '' };
  function nomAnimal(maj) { var n = S.nom.trim(); if (n) return n; var d = DEFAUT_NOM[S.esp]; return maj ? d.charAt(0).toUpperCase() + d.slice(1) : d; }

  /* ---------- la saison (calculée au jour près) ---------- */
  function saison() {
    var d = new Date(), y = d.getFullYear(), m = d.getMonth(), j = d.getDate();
    var noel = new Date(y, 11, 25), n = Math.ceil((noel - new Date(y, m, j)) / 864e5);
    if ((m === 9 || m === 10 || (m === 11 && j < 19)) && n > 1) return 'Noël est dans ' + n + ' jours : les gardes des fêtes se réservent maintenant.';
    if ((m === 11 && j >= 19) || (m === 0 && j <= 4)) return 'Pendant les fêtes, les places partent vite : écrivez dès que vos dates sont connues.';
    if (m <= 2) return 'Les vacances d’hiver et de printemps approchent : c’est le bon moment pour la rencontre préalable.';
    if (m <= 5) return 'L’été se prépare maintenant : juillet et août sont les mois les plus demandés.';
    if (m <= 7) return 'En plein été, les places sont rares : donnez vos dates au plus tôt.';
    return 'La Toussaint et les fêtes de fin d’année se réservent dès maintenant.';
  }
  var AUJ = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  /* =====================================================================================
     LA PAGE
     ===================================================================================== */
  var h = [];
  h.push('<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="laitonG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EDD497"/><stop offset=".45" stop-color="#C9A256"/><stop offset="1" stop-color="#8A6828"/></linearGradient></defs></svg>');

  // bandeau du prospect, hors du faux site
  h.push('<div class="apercu"><p>Aperçu préparé pour ' + e(F.nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>');

  // en-tête
  function liens(cls) { return PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-aller="' + p[0] + '">' + (cls ? cle() : '') + e(p[1]) + '</a>'; }).join(''); }
  h.push('<header class="tete"><div class="cadre"><a class="marque" href="#maison" data-aller="maison"><span class="ecu" style="color:var(--laiton-c)">' + CLE_BLANCHE + '</span><span><b>' + e(F.nom) + '</b><small>' + e(F.metier) + ', ' + e(F.ville) + '</small></span></a>' +
    '<nav class="menu" aria-label="Pages">' + liens() + '</nav><a class="bt" href="#demande" data-aller="demande">Ma fiche de garde</a>' +
    '<button class="burger" type="button" aria-expanded="false" aria-controls="feuille">' + I.menu + 'Menu</button></div></header>');
  h.push('<div class="feuille" id="feuille" role="dialog" aria-modal="true" aria-label="Menu"><div class="haut"><b>' + e(F.nom) + '</b><button class="fermer" type="button">Fermer</button></div><nav>' + liens(true) + '</nav>' +
    '<div class="bas">' + (F.mobile ? '<a href="tel:' + MOB + '">' + e(F.mobile) + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>');

  h.push('<main id="contenu">');

  /* ----- 1. La maison ----- */
  var heroK = pro(0) || PH.hero || PH['r-salon'];
  var mini = '<div class="mini-carnet" aria-hidden="true"><span class="h num">18 h 41</span><b>Photo envoyée</b><span>Porte fermée à double tour</span><span class="ok">' + I.ok + '</span></div>';
  var heroTexte = '<div class="heros-texte"><p class="sur">' + e(F.metier) + ', ' + e(F.ville) + '</p><h1 class="t1">' + mots(F.nom) + '</h1>' +
    '<p class="chapo">Vos clés, votre animal, votre maison : entre de bonnes mains pendant votre absence. Je passe chez vous, je m’occupe de lui à son rythme et <b>je note tout dans le carnet</b>.</p>' +
    '<div class="actions"><a class="bt" href="#demande" data-aller="demande"><svg class="cle-mini" viewBox="0 0 40 110" aria-hidden="true" style="width:14px;height:28px"><path fill="currentColor" fill-rule="evenodd" d="' + CLE_D + '"/></svg>Composer ma fiche de garde</a><a class="bt clair" href="#gardes" data-aller="gardes">Voir les gardes</a></div>' +
    '<ul class="garanties"><li>' + I.ok + 'Rencontre chez vous avant la garde</li><li>' + I.ok + 'Un carnet tenu à chaque passage</li><li>' + I.ok + 'Une photo après chaque visite</li></ul></div>';
  var heroPhoto;
  if (DISP === 'c') {
    var trio = [pro(0) || PH.trio0 || PH['r-entree'], pro(1) || PH.trio1 || PH['r-cuisine'], pro(2) || PH.trio2 || PH['r-salon']];
    var noms = [['L’entrée', '18 h 02'], ['La cuisine', '18 h 06'], ['Le salon', '18 h 15']];
    heroPhoto = '<div class="heros-photo"><div class="trio">' + trio.map(function (k, i) { return '<figure data-r="' + (i + 1) + '">' + photo(k, '', 'Un animal tranquille à la maison', '(max-width: 640px) 50vw, 33vw', { ill: i === 2, tot: true }) + '<figcaption><b>' + (P[i] ? 'Chez ' + e(F.nom) : noms[i][0]) + '</b><span class="num">' + (P[i] ? '' : noms[i][1]) + '</span></figcaption></figure>'; }).join('') + '</div>' + mini + '</div>';
  } else {
    heroPhoto = '<div class="heros-photo">' + photo(heroK, '', 'Un animal tranquille à la maison', DISP === 'b' ? '100vw' : '(max-width: 980px) 100vw, 45vw', { ill: true, tot: true, sansOuvre: DISP === 'b' }) +
      '<span class="etiq acc">' + e(F.ville) + '<small>' + (F.communes && F.communes.length ? 'et ' + F.communes.length + ' communes autour' : 'et alentours') + '</small></span>' + mini + '</div>';
  }
  h.push('<section class="page" id="page-maison" data-page="maison" aria-label="La maison">');
  h.push('<div class="heros"><div class="cadre">' + (DISP === 'b' ? heroPhoto + heroTexte : heroTexte + heroPhoto) + '</div></div>');

  // Ce que vous me confiez
  var pasAnimal = pro(1) || PH['p-animal'];
  h.push('<div class="confies"><div class="cadre"><p class="sur" data-r>Ce que vous me confiez</p><h2 class="lignes">' +
    '<span class="l" data-r>Vos <span class="colle">clés, <span class="pastille">' + img(PH['p-cles'], '', '20vw') + '</span></span></span>' +
    '<span class="l" data-r>votre <span class="colle"><em>animal</em> <span class="pastille">' + img(pasAnimal, '', '20vw') + '</span></span></span>' +
    '<span class="l" data-r>et votre <span class="colle">maison. <span class="pastille">' + img(PH['p-maison'], '', '20vw') + '</span></span></span></h2>' +
    '<div class="bas"><p class="chapo" data-r>Confier ses clés, c’est confier sa maison. Tout ce qui suit est pensé pour que vous partiez l’esprit libre : on se rencontre d’abord, rien ne se fait sans être noté, et vous avez des nouvelles après chaque passage.</p>' +
    '<ul class="promesses" data-r>' + [['La rencontre d’abord', 'Chez vous, avec lui, avant la première garde.'], ['Le carnet de visite', 'L’heure, le repas, la promenade ou la litière, et ce qui sort de l’ordinaire.'], ['Une photo pour vous', 'Après chaque passage, par message.'], ['Un plan si ça ne va pas', 'Votre vétérinaire et une personne de confiance, notés dès le départ.']].map(function (p) { return '<li><span class="case">' + I.ok + '</span><div><b>' + p[0] + '</b><span>' + p[1] + '</span></div></li>'; }).join('') + '</ul></div></div></div>');

  // Les photos du prospect
  if (P.length) {
    var n = Math.min(P.length, 15);
    h.push('<div class="galerie"><div class="cadre"><div class="tete-g"><div><p class="sur" data-r>En images</p><h2 class="t2" data-r>Chez <em>' + e(F.nom) + '</em></h2></div></div><div class="mur n' + Math.min(n, 4) + '">' +
      P.slice(0, n).map(function (p, i) { return '<figure data-r="' + (1 + i % 3) + '">' + photo(p.f, '', 'Photo de ' + F.nom, '(max-width: 640px) 50vw, 25vw', { sansOuvre: true }) + '</figure>'; }).join('') + '</div></div></div>');
  }

  // Le passage, pièce par pièce
  var sc = SCENES[ESP === 'chien' ? 'chien' : 'chat'];
  h.push('<div class="passage"><div class="cadre"><div class="entete"><div><p class="sur" data-r>Un passage chez vous</p><h2 class="t2" data-r>Pièce par pièce, <em>tout est noté.</em></h2></div>' +
    '<p class="chapo" data-r>Voici comment se déroule une visite, et ce que vous lisez dans le carnet le soir même. Les heures sont un exemple : elles suivent les vôtres.</p></div><div class="grille"><div class="scenes">' +
    sc.map(function (s, i) {
      var k = PH[s[4]], haute = DIM[k] && DIM[k][1] > DIM[k][0];
      var ligne = '<div class="lc" data-i="' + i + '"><span class="hh num">' + s[0].replace(' h ', ':') + '</span><span class="tx">' + s[3] + '</span><span class="ck">' + I.ok + '</span></div>';
      return '<article class="scene" data-i="' + i + '"><div class="corps">' + photo(k, haute ? 'haute' : '', s[1], '(max-width: 980px) 100vw, 40vw', { ill: i === 0 }) + '<div class="txt"><div class="lieu" data-r><span class="h num">' + s[0] + '</span><h3>' + s[1] + '</h3></div><p data-r="2">' + s[2] + '</p><div class="ligne-m">' + ligne + '</div></div></div></article>';
    }).join('') + '</div><aside class="marge" aria-label="Le carnet de visite"><div class="carnet"><div class="ct"><div><b>Carnet de visite</b><small>' + e(AUJ.charAt(0).toUpperCase() + AUJ.slice(1)) + '</small></div><span class="etiq acc">Clé K 27</span></div><div class="lignes-c">' +
    sc.map(function (s, i) { return '<div class="lc" data-i="' + i + '"><span class="hh num">' + s[0].replace(' h ', ':') + '</span><div class="tx">' + s[3] + (i === sc.length - 1 ? '<div class="vign">' + photo(PH['r-salon'], '', '', '80px', { sansOuvre: true }) + '<span>Envoyée à 18:41</span></div>' : '') + '</div><span class="ck">' + I.ok + '</span></div>'; }).join('') +
    '</div><p class="pied-c">Exemple de carnet : le vôtre suit vos consignes.</p></div></aside></div></div></div>');

  // Qui tient le carnet
  var titreQui = prenom ? 'Le carnet est tenu par <em>' + e(prenom) + '.</em>' : 'Qui passe <em>chez vous ?</em>';
  h.push('<div class="qui-tient"><div class="cadre"><div class="portrait-emp" data-r><span class="cles-fond"></span>' + emp('Ici, votre portrait', true) + '</div><div><p class="sur" data-r>' + (prenom ? (sexe === 'F' ? 'Votre gardienne' : sexe === 'M' ? 'Votre gardien' : 'Votre pet-sitter') : 'Qui tient le carnet') + '</p><h2 class="t2" data-r>' + titreQui + '</h2>' +
    (F.description ? '<p class="citation" data-r="2">' + e(F.description) + '</p>' : '<p class="chapo" data-r="2" style="margin-top:22px">' + emp('Ici, votre présentation : qui vous êtes, pourquoi ce métier, vos animaux à vous.') + '</p>') +
    '<div class="faits" data-r="3">' + (F.creation ? '<span class="etiq">Depuis ' + e(F.creation) + '<small>' + e(F.metier) + '</small></span>' : emp('Ici, depuis quand')) +
    '<span class="etiq">' + e(F.ville) + '<small>' + (F.dans ? e(F.dans.replace(/^dans /, 'Dans ')) : 'et alentours') + '</small></span>' + (F.siret ? '<span class="etiq">SIRET<small>' + e(F.siret) + '</small></span>' : '') + emp('Ici, votre assurance') + '</div></div></div></div>');

  // Partez tranquille
  h.push('<div class="partez"><div class="cadre"><div class="texte"><p class="sur" data-r style="color:var(--laiton-c)">Avant de partir</p><h2 class="t2" data-r>Partez <em>tranquille.</em></h2><p data-r="2">Dites-moi qui il est, vos dates et vos consignes : la fiche de garde se remplit en deux minutes et part de votre téléphone.</p><a class="bt" data-r="3" href="#demande" data-aller="demande">Composer ma fiche de garde' + I.fleche + '</a></div>' +
    photo(PH.partez, '', 'Une porte d’entrée', '(max-width: 980px) 100vw, 50vw', { sansOuvre: true }) + '</div></div>');
  h.push('</section>');

  /* ----- 2. Les gardes : le tableau des clés ----- */
  h.push('<section class="page" id="page-gardes" data-page="gardes" aria-label="Les gardes">');
  h.push('<div class="ep"><div class="cadre"><div><p class="sur" data-r>Les gardes</p><h2 class="t2" data-r>Le tableau <em>des clés.</em></h2></div><div><p class="chapo" data-r="2">Chaque garde a sa clé. Prenez celle qui correspond à votre absence : sa fiche s’ouvre.</p>' + (formules ? '' : '<p data-r="3" style="margin:14px 0 0">' + emp('Ici, vos formules à vous') + '</p>') + '</div></div></div>');
  h.push('<div class="tableau-z"><div class="cadre"><div class="tableau" data-r><p class="tt">Tableau des clés</p><div class="barre"></div><div class="crochets" style="--n:' + FORM.length + '" role="group" aria-label="Choisir une garde">' +
    FORM.map(function (k, i) { return '<button class="crochet" type="button" data-garde="' + k + '" aria-pressed="' + (i === 0) + '"><span class="pique"></span><span class="pend">' + cle() + '<span class="tag">' + FORMULES[k].nom + '</span></span></button>'; }).join('') +
    '</div><p class="aide">Touchez une clé pour la prendre.</p><a class="rappel" href="#confiance" data-aller="confiance"><span class="case">' + I.ok + '</span><div><b>Toujours une rencontre d’abord</b><span>Quelle que soit la clé, la garde commence par une visite chez vous, avec votre animal.</span></div></a></div><div class="fiche-g" aria-live="polite"></div></div></div>');
  // Qui je garde
  var ESPECES = [];
  if (animaux.indexOf('chien') >= 0) ESPECES.push(['Chiens', 'Du chiot qu’on sort souvent au vieux chien qui préfère le canapé.', PH['e-chien']]);
  if (animaux.indexOf('chat') >= 0) ESPECES.push(['Chats', 'Ceux qui viennent dire bonjour, et ceux qu’on ne voit que dans le carnet.', PH['e-chat']]);
  if (animaux.indexOf('nac') >= 0) ESPECES.push(['Lapins et compagnie', 'Lapins, cochons d’Inde, oiseaux, poissons : foin, cage propre, eau fraîche.', PH['e-nac']]);
  h.push('<div class="qui-garde"><div class="cadre"><p class="sur" data-r>Qui je garde</p><div class="especes">' + ESPECES.map(function (x, i) { return '<div class="espece" data-r><div class="nom-e">' + x[0] + ' <span class="pastille">' + img(x[2], '', '20vw') + '</span></div><p>' + x[1] + '</p></div>'; }).join('') +
    (F.animaux && F.animaux.length ? '' : '<div class="espece" data-r><div class="nom-e" style="font-size:clamp(1.6rem,3vw,3rem)">' + emp('Ici, les autres animaux que vous gardez') + '</div><p></p></div>') + '</div></div></div>');
  // Où je passe
  h.push('<div class="zone"><div class="cadre"><div><p class="sur" data-r>Où je passe</p><h2 class="t2" data-r>' + e(F.ville) + ' <em>et autour.</em></h2><div class="communes" data-r="2">' +
    (F.communes && F.communes.length ? F.communes.map(function (c) { return '<span class="etiq">' + e(c) + '</span>'; }).join('') : emp('Ici, les communes où vous passez')) + '</div>' +
    '<p class="chapo" data-r="3" style="margin-top:22px">Les passages se font à pied, à vélo ou en voiture selon la distance : on cale les horaires ensemble à la rencontre.</p></div>' + photo(PH.zone, '', 'Promenade en ville', '(max-width: 980px) 100vw, 50vw', { ill: true }) + '</div></div>');
  h.push('</section>');

  /* ----- 3. Le carnet ----- */
  h.push('<section class="page" id="page-carnet" data-page="carnet" aria-label="Le carnet">');
  var especesC = animaux.filter(function (a) { return CARNET[a]; });
  h.push('<div class="ep"><div class="cadre"><div><p class="sur" data-r>Le carnet de visite</p><h2 class="t2" data-r>Une journée de garde, <em>notée.</em></h2><p class="chapo" data-r="2" style="margin-top:18px">Chaque passage est écrit : l’heure, le repas, la promenade ou la litière, et la photo envoyée. Réglez la garde, le carnet se réécrit.</p></div>' +
    '<div class="reglages" data-r="3"><label class="reglage"><span>Son nom</span><input class="champ-nom" data-lie="nom" type="text" maxlength="24" autocomplete="off" placeholder="Son nom"></label>' +
    '<div class="reglage" role="group" aria-label="Son espèce"><span>Votre animal</span>' + especesC.map(function (a) { return '<button class="puce" type="button" data-esp="' + a + '">' + NOM_ESP[a] + '</button>'; }).join('') + '</div>' +
    '<div class="reglage" role="group" aria-label="Passages par jour"><span>Passages par jour</span>' + [1, 2, 3].map(function (n) { return '<button class="puce" type="button" data-vis="' + n + '">' + n + '</button>'; }).join('') + '</div></div></div></div>');
  h.push('<div class="journee"><div class="cadre"><div class="registre" data-r><div class="rt"><div><b class="titre-reg"></b><small>' + e(AUJ.charAt(0).toUpperCase() + AUJ.slice(1)) + ', exemple de journée</small></div><span class="etiq acc">Clé K 27<small>sans nom ni adresse</small></span></div>' +
    '<div class="reg-tete"><span>Heure</span><span>Repas et eau</span><span class="col-sortie">Promenade</span><span>Ce que j’ai vu</span><span>Photo</span></div><div class="reg-corps"></div><div class="total"></div><p class="conseil" style="margin:14px 0 0;font-size:15px;color:var(--gris)"></p></div>' +
    '<div><div class="tel" aria-label="Ce que vous recevez sur votre téléphone"><div class="ecran"><div class="barre-t"><span class="num">18:41</span><span>●●● 5G</span></div><div class="contact"><b>' + e(prenom || F.nom) + '</b>' + e(F.metier) + '</div><div class="fil"></div></div></div><p class="note-tel">Ce que vous recevez après chaque passage.</p></div></div></div>');
  h.push('<div class="toujours"><div class="cadre"><div><p class="sur" data-r>À chaque passage</p><h2 class="t2" data-r>Ce qui est <em>toujours</em> noté.</h2></div><ol>' +
    [['L’heure d’arrivée et de départ', 'Pour savoir exactement quand je suis passé' + (sexe === 'F' ? 'e' : '') + '.'], ['Ce qu’il a mangé et bu', 'La gamelle finie, boudée ou mangée en deux fois.'], ['La promenade ou la litière', 'La durée, l’endroit, ce qui s’est passé.'], ['Son humeur', 'Joueur, calme, inquiet : on le connaît mieux à chaque passage.'], ['Ce qui sort de l’ordinaire', 'Une porte qui ferme mal, une fuite, un colis : je vous le dis.'], ['La photo envoyée', 'Avec l’heure, pour que vous la regardiez quand vous voulez.']].map(function (x) { return '<li data-r><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol></div></div>');
  h.push('</section>');

  /* ----- 4. La confiance ----- */
  h.push('<section class="page" id="page-confiance" data-page="confiance" aria-label="La confiance">');
  h.push('<div class="ep"><div class="cadre"><div><p class="sur" data-r>La confiance</p><h2 class="t2" data-r>On se rencontre <em>d’abord.</em></h2></div><p class="chapo" data-r="2">Avant la première garde, je viens chez vous. C’est le moment le plus important : rien ne se décide sans que votre animal m’ait vu' + (sexe === 'F' ? 'e' : '') + ' et que vous m’ayez montré la maison.</p></div></div>');
  h.push('<div class="rencontre"><div class="cadre">' + photo(PH.rencontre, '', 'Une entrée de maison', '(max-width: 980px) 100vw, 50vw', { ill: true }) + '<div><h3 class="t3" data-r>La rencontre chez vous</h3><ul class="coche">' +
    ['Je fais la connaissance de votre animal, chez lui, avec vous.', 'Vous me montrez la maison : gamelles, croquettes, laisse, litière, volets, alarme.', 'On note ses habitudes, ses peurs, ses repas, son vétérinaire et la personne à prévenir.', 'On signe le contrat, vous me remettez les clés et on essaie la serrure ensemble.'].map(function (x, i) { return '<li data-r="' + (1 + i % 3) + '"><span class="case">' + I.ok + '</span><span>' + x + '</span></li>'; }).join('') + '</ul></div></div></div>');
  h.push('<div class="trousseau-z"><div class="cadre"><div class="trousseau" aria-hidden="false"><div class="anneau"><svg viewBox="0 0 300 300" aria-hidden="true">' +
    '<circle cx="150" cy="40" r="30" fill="none" stroke="url(#laitonG)" stroke-width="9"/>' +
    '<g transform="translate(150 68) rotate(28) translate(-20 0)"><path fill="url(#laitonG)" fill-rule="evenodd" d="' + CLE_D + '" transform="scale(1.55)"/></g>' +
    '<g transform="translate(150 68) rotate(-6) translate(-20 0)"><path fill="url(#laitonG)" fill-rule="evenodd" d="' + CLE_D + '" transform="scale(1.7)"/></g>' +
    '<g transform="translate(150 68) rotate(-34) translate(-20 0)"><path fill="url(#laitonG)" fill-rule="evenodd" d="' + CLE_D + '" transform="scale(1.45)"/></g></svg>' +
    '<button class="tag-code" type="button" aria-label="Retourner l’étiquette">K 27<small>Touchez pour retourner</small></button></div></div>' +
    '<div><p class="sur" data-r>Le trousseau</p><h2 class="t2" data-r>Vos clés, <em>bien gardées.</em></h2><ul class="regles">' +
    [[I.tag, 'Un code, pas une adresse', 'Vos clés portent une étiquette avec un code. Si elles se perdent, personne ne sait d’où elles viennent.'], [I.cadenas, 'Rangées à part', 'Elles restent chez moi, à part, et je ne les confie à personne.'], [I.main, 'Rendues comme convenu', 'En main propre, dans la boîte aux lettres ou chez un voisin : on le décide à la rencontre.']].map(function (x, i) { return '<li data-r="' + (i + 1) + '"><span class="ic">' + x[0] + '</span><div><b>' + x[1] + '</b>' + x[2] + '</div></li>'; }).join('') + '</ul></div></div></div>');
  h.push('<div class="imprevu"><div class="cadre"><div><p class="sur" data-r>Si quelque chose ne va pas</p><h2 class="t2" data-r>Tout est <em>prévu.</em></h2><p class="chapo" data-r="2" style="margin-top:18px">Un animal qui ne mange plus, une fuite, une porte qui ferme mal : on sait d’avance qui appeler et dans quel ordre.</p><div class="papiers" data-r="3">' + emp('Ici, votre assurance professionnelle') + emp('Ici, vos attestations') + (F.siret ? '<span class="etiq">SIRET<small>' + e(F.siret) + '</small></span>' : '') + '</div></div>' +
    '<ol class="protocole">' + [['Je vous appelle tout de suite.', 'Un message ne suffit pas : je vous appelle, et je le note dans le carnet.'], ['J’appelle votre vétérinaire.', 'Son nom et son adresse sont notés depuis la rencontre ; je peux y emmener votre animal.'], ['Je préviens votre personne de confiance.', 'Si vous êtes injoignable, celle que vous avez désignée décide avec moi.'], ['Tout est écrit, à l’heure près.', 'Vous lisez ce qui s’est passé, dans l’ordre, quand vous voulez.']].map(function (x) { return '<li>' + x[0] + '<small>' + x[1] + '</small></li>'; }).join('') + '</ol></div></div>');
  h.push('<div class="questions"><div class="cadre"><div><p class="sur" data-r>Les questions des maîtres</p><h2 class="t2" data-r>Vous vous <em>demandez...</em></h2></div><div>' +
    QUESTIONS.map(function (q, i) { return '<div class="qr" data-r><button type="button" aria-expanded="' + (i === 0) + '" aria-controls="q' + i + '">' + q[0] + '<span class="pl">' + I.plus + '</span></button><div class="rep" id="q' + i + '"><div><p>' + q[1] + '</p></div></div></div>'; }).join('') + '</div></div></div>');
  h.push('</section>');

  /* ----- 5. La demande : la fiche de garde ----- */
  var CONSIGNES = ['Un médicament à donner', 'Un régime particulier', 'Peur de l’orage ou des bruits', 'Ne s’entend pas avec les autres animaux', 'Plantes à arroser', 'Courrier à relever', 'Volets à ouvrir et fermer', 'Clés chez un voisin'];
  h.push('<section class="page" id="page-demande" data-page="demande" aria-label="Votre demande">');
  h.push('<div class="ep"><div class="cadre"><div><p class="sur" data-r>Votre demande</p><h2 class="t2" data-r>La fiche <em>de garde.</em></h2></div><div><p class="chapo" data-r="2">Votre animal, vos dates, la garde voulue : ' + e(prenom || F.nom) + ' vous répond pour fixer la rencontre.</p><p class="saison" data-r="3">' + I.cal + '<span>' + saison() + '</span></p></div></div></div>');
  h.push('<div class="demande-z"><div class="cadre"><form class="form" onsubmit="return false" novalidate>' +
    '<div class="bloc-f" data-r><h3><small>1</small>Votre animal</h3><div class="rang"><label class="chp">Son nom<input data-lie="nom" type="text" maxlength="24" autocomplete="off" placeholder="Oscar, Mimi..."></label><label class="chp">Race, âge<input data-lie="details" type="text" maxlength="60" autocomplete="off" placeholder="Labrador, 4 ans"></label></div>' +
    '<div class="puces" role="group" aria-label="Son espèce" style="margin-top:12px">' + especesC.map(function (a) { return '<button class="puce" type="button" data-esp="' + a + '">' + NOM_ESP[a] + '</button>'; }).join('') + '</div></div>' +
    '<div class="bloc-f" data-r><h3><small>2</small>Les dates</h3><div class="rang"><label class="chp">Je pars le<input data-lie="d1" type="date"></label><label class="chp">Je rentre le<input data-lie="d2" type="date"></label></div><p class="duree"></p></div>' +
    '<div class="bloc-f" data-r><h3><small>3</small>La garde</h3><div class="puces" role="group" aria-label="Type de garde">' + FORM.map(function (k) { return '<button class="puce" type="button" data-garde="' + k + '">' + FORMULES[k].t.replace(/^La /, '').replace(/^l(.)/, function (m, c) { return 'L' + c; }).replace(/^./, function (c) { return c.toUpperCase(); }) + '</button>'; }).join('') + '</div>' +
    '<div class="compte-z" style="margin-top:16px"><span style="font-size:14px;font-weight:600;color:var(--gris)">Passages par jour</span><div class="compte" style="margin-top:8px"><button type="button" data-pas="-1" aria-label="Un passage de moins">−</button><output class="num" data-vis-out>1</output><button type="button" data-pas="1" aria-label="Un passage de plus">+</button></div></div></div>' +
    '<div class="bloc-f" data-r><h3><small>4</small>Les consignes</h3><div class="puces" role="group" aria-label="Consignes">' + CONSIGNES.map(function (c) { return '<button class="puce" type="button" aria-pressed="false" data-cons="' + e(c) + '">' + e(c) + '</button>'; }).join('') + '</div>' +
    '<label class="chp" style="margin-top:14px">Autre chose à savoir<textarea data-lie="autre" maxlength="400" placeholder="Il dort dans la buanderie, la porte du jardin ferme mal..."></textarea></label></div>' +
    '<div class="bloc-f" data-r><h3><small>5</small>Vous</h3><div class="rang"><label class="chp">Votre prénom<input data-lie="qui" type="text" maxlength="40" autocomplete="given-name"></label><label class="chp">Votre commune<input data-lie="ou" type="text" maxlength="40" autocomplete="address-level2"></label></div></div>' +
    '</form><div class="doc-z" data-r><div class="doc" aria-live="polite"><div class="dt"><div><b>Fiche de garde</b><small>Pour ' + e(prenom || F.nom) + ', ' + e(F.ville) + '</small></div>' + cle('cle-doc') + '</div><dl class="doc-l"></dl>' +
    '<div class="envoi">' + (MOB ? '<a class="bt" data-envoi="sms" href="#">' + I.sms + 'Par SMS</a>' : '') + (F.mail ? '<a class="bt' + (MOB ? ' clair' : '') + '" data-envoi="mail" href="#">' + I.mail + 'Par mail</a>' : '') +
    '<button class="bt clair' + (MOB && F.mail ? ' large' : '') + '" type="button" data-envoi="copie">' + I.copie + '<span>Copier le texte</span></button></div><p class="envoi-note">Aucun paiement en ligne.</p></div></div></div></div>');
  h.push('</section>');
  h.push('</main>');

  /* ----- Pied de page : la porte refermée ----- */
  var credits = (F.credits || []).join(', ');
  h.push('<footer class="pied"><div class="cadre"><div class="fin"><h2 class="t2" data-r>La porte est fermée <em>à double tour.</em></h2><a class="bt" data-r="2" href="#demande" data-aller="demande">Composer ma fiche de garde' + I.fleche + '</a></div>' +
    '<div class="cols"><div><h4>' + e(F.nom) + '</h4><p>' + e(F.metier) + '<br>' + e((F.cp ? F.cp + ' ' : '') + F.ville) + '</p>' + (F.mobile ? '<p><a href="tel:' + MOB + '">' + e(F.mobile) + '</a></p>' : '') + (F.fixe ? '<p><a href="tel:' + chiffres(F.fixe) + '">' + e(F.fixe) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
    (F.facebook ? '<p><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a></p>' : '') + (F.instagram ? '<p><a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a></p>' : '') + '</div>' +
    '<div><h4>Les pages</h4><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-aller="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h4>D’autres pages possibles</h4><p class="plus">Votre site peut avoir autant de pages que vous voulez. Par exemple :</p><ul class="plus"><li>Mes pensionnaires, en photos</li><li>Les tarifs en détail</li><li>Ma zone de passage, commune par commune</li><li>Les gardes des fêtes et de l’été</li><li>Offrir une garde</li></ul></div>' +
    '<div><h4>Où je passe</h4><p>' + e(F.ville) + (F.communes && F.communes.length ? ', ' + F.communes.map(e).join(', ') : '') + '</p><p class="plus">Les heures et les nouvelles du carnet sont des exemples.</p></div></div>' +
    (credits ? '<p class="credits">Photos d’illustration, à remplacer par les vôtres. Pexels : ' + e(credits) + '.</p>' : '') + '</div>' +
    '<div class="bas-p"><div class="cadre"><p>Cette maquette vous plaît ? Répondez simplement au message.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></div></footer>');

  /* ----- La porte cochère ----- */
  var battant = function (c) { return '<div class="battant ' + c + '"><div class="pans"><span></span><span></span><span></span><span></span><span></span><span></span></div><span class="ombre"></span></div>'; };
  h.push('<div class="portes" aria-hidden="true">' + battant('g') + battant('d') + '<div class="sur-porte"><div class="plaque"><b class="plaque-nom">' + e(F.nom) + '</b><small class="plaque-sous">' + e(F.metier) + ', ' + e(F.ville) + '</small></div>' +
    '</div></div>');

  document.body.insertAdjacentHTML('beforeend', h.join(''));

  /* =====================================================================================
     LE MOUVEMENT
     ===================================================================================== */
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, syncTouch: false });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  // révélations : une seule vigie, chaque élément joue une fois
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var t = x.target; vigie.unobserve(t);
      // une photo fermée (clip-path) ne croise jamais l'écran : on surveille son parent et on l'ouvre, elle
      if (t.hasAttribute('data-ouvre')) $$(':scope > .ouvre', t).forEach(function (o) { o.classList.add('vu'); });
      if (t.hasAttribute('data-r') || !t.hasAttribute('data-ouvre')) t.classList.add('vu');
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }) : null;
  function surveiller(racine) {
    $$('[data-r], .confies .l, .espece', racine).forEach(function (n) { if (!n.classList.contains('vu')) { if (vigie && !CALME) vigie.observe(n); else n.classList.add('vu'); } });
    $$('.ouvre', racine).forEach(function (n) { if (n.classList.contains('vu')) return; if (vigie && !CALME) { n.parentElement.setAttribute('data-ouvre', ''); vigie.observe(n.parentElement); } else n.classList.add('vu'); });
  }
  // le carnet en marge s'écrit pièce après pièce
  var vigieScenes = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var i = +x.target.getAttribute('data-i');
      $$('.marge .lc').forEach(function (l) { if (+l.getAttribute('data-i') <= i) l.classList.add('ecrite'); });
      var m = $('.ligne-m .lc', x.target); if (m) m.classList.add('ecrite');
    });
  }, { rootMargin: '-30% 0px -40% 0px' }) : null;
  if (vigieScenes) $$('.scene').forEach(function (s) { vigieScenes.observe(s); });
  // le protocole se lit ligne à ligne
  var vigieProto = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigieProto.unobserve(x.target); } });
  }, { rootMargin: '-25% 0px -35% 0px' }) : null;
  if (vigieProto) $$('.protocole li').forEach(function (l) { vigieProto.observe(l); });
  // les animations sans fin s'arrêtent hors de l'écran
  var vigieHors = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }) : null;
  if (vigieHors) $$('.trousseau-z').forEach(function (n) { vigieHors.observe(n); });

  /* ----- les pages ----- */
  var portes = $('.portes');
  var courante = null, enCours = false;
  function pageDe(hash) { var p = (hash || '').replace('#', ''); return PAGES.some(function (x) { return x[0] === p; }) ? p : 'maison'; }
  function montrer(p) {
    $$('.page').forEach(function (s) { s.classList.toggle('actif', s.getAttribute('data-page') === p); });
    $$('[data-aller]').forEach(function (a) { if (a.closest('.menu, .feuille')) { if (a.getAttribute('data-aller') === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    courante = p;
    var titre = PAGES.filter(function (x) { return x[0] === p; })[0][1];
    document.title = (p === 'maison' ? '' : titre + ', ') + F.titre;
    enHaut();
    if (lenis) lenis.resize();
    if (!H.classList.contains('chargement')) surveiller($('#page-' + p));
  }
  function allerA(p) {
    if (enCours) return;
    if (p === courante) { if (lenis) lenis.scrollTo(0, { duration: 0.9 }); else window.scrollTo(0, 0); return; }
    if (CALME || !courante) { montrer(p); return; }
    enCours = true;
    var titre = PAGES.filter(function (x) { return x[0] === p; })[0][1];
    // 10/12 : la plaque garde le nom de la maison ; elle ne répète plus le titre de la page qui s'ouvre juste après
    void titre;
    portes.classList.add('sans-trans', 'transit', 'montree', 'ouverte');
    void portes.offsetWidth;
    portes.classList.remove('sans-trans');
    requestAnimationFrame(function () { portes.classList.remove('ouverte'); });
    setTimeout(function () {
      montrer(p);
      setTimeout(function () { portes.classList.add('ouverte'); }, 260);
      setTimeout(function () { portes.classList.remove('montree', 'transit', 'ouverte'); enCours = false; }, 1050);
    }, 540);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (!a) return;
    ev.preventDefault();
    fermerFeuille();
    var p = a.getAttribute('data-aller');
    if (location.hash !== '#' + p) history.pushState(null, '', '#' + p);
    allerA(p);
  });
  window.addEventListener('popstate', function () { allerA(pageDe(location.hash)); });

  /* ----- le menu du téléphone ----- */
  var feuille = $('.feuille'), burger = $('.burger');
  function fermerFeuille() { feuille.classList.remove('ouverte'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { feuille.classList.add('ouverte'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); $('.fermer', feuille).focus(); });
  $('.fermer', feuille).addEventListener('click', fermerFeuille);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && feuille.classList.contains('ouverte')) fermerFeuille(); });

  /* ----- le tableau des clés ----- */
  var ficheG = $('.fiche-g');
  function rendreGarde(k, anime) {
    var f = FORMULES[k];
    var html = '<div class="txt"><p class="sur anim">La clé « ' + f.nom + ' »</p><h3 class="t3 anim">' + f.t + '</h3><p class="anim">' + f.p + '</p><ul class="anim">' + f.l.map(function (x) { return '<li>' + I.ok + '<span>' + x + '</span></li>'; }).join('') + '</ul>' +
      '<p class="pour anim">' + f.pour + '</p><div class="prix anim">' + emp('Ici, votre tarif') + emp(k === 'nuit' ? 'Ici, vos horaires du soir et du matin' : k === 'pension' ? f.emp : 'Ici, la durée d’un passage') + '</div>' +
      '<a class="bt anim" style="margin-top:18px;align-self:flex-start" href="#demande" data-aller="demande">Je prends cette clé' + I.fleche + '</a></div>' +
      photo(PH['f-' + k], 'porte-ph', f.t, '(max-width: 980px) 100vw, 35vw', { sansOuvre: true, ill: true });
    if (!anime || CALME) { ficheG.innerHTML = html; return; }
    ficheG.classList.add('change');
    setTimeout(function () { ficheG.innerHTML = html; ficheG.classList.add('change'); void ficheG.offsetWidth; ficheG.classList.remove('change'); }, 380);
  }
  $$('.crochet').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.getAttribute('data-garde');
      $$('.crochet').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); x.classList.remove('balance'); });
      $$('.crochet').forEach(function (x) { if (x !== b) { void x.offsetWidth; x.classList.add('balance'); } });
      S.garde = k; majGarde();
      rendreGarde(k, true);
    });
  });
  rendreGarde(S.garde, false);

  /* ----- le trousseau ----- */
  var tag = $('.tag-code');
  tag.addEventListener('click', function () {
    var r = tag.classList.toggle('retourne');
    tag.innerHTML = r ? 'Ni nom, ni adresse<small>Juste un code</small>' : 'K 27<small>Touchez pour retourner</small>';
  });

  /* ----- les questions ----- */
  $$('.qr button').forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true')); if (lenis) setTimeout(function () { lenis.resize(); }, 520); }); });

  /* ----- le carnet du jour ----- */
  var HEURES = { 1: [['18:00', 'u']], 2: [['08:00', 'm'], ['18:30', 's']], 3: [['08:00', 'm'], ['13:00', 'd'], ['19:00', 's']] };
  function plus(hm, min) { var p = hm.split(':'), t = +p[0] * 60 + +p[1] + min; return ('0' + Math.floor(t / 60)).slice(-2) + ':' + ('0' + t % 60).slice(-2); }
  function rendreCarnet(anime) {
    var C = CARNET[S.esp] || CARNET.chat, N = nomAnimal(true);
    var lignes = HEURES[S.visites];
    var qui = S.nom.trim() || DEFAUT_NOM[S.esp];
    $('.titre-reg').textContent = 'La journée ' + (/^[aeiouyhàâéèêëîïôöûüœ]/i.test(qui) ? 'd’' : 'de ') + qui;
    $('.col-sortie').textContent = C.sortie;
    var phk = function (i) { var cle = i === lignes.length - 1 ? 'c-' : i === 0 ? 'c2-' : 'e-'; return PH[cle + S.esp] || PH['c-' + S.esp]; };
    $('.reg-corps').innerHTML = lignes.map(function (l, i) {
      var t = C[l[1]];
      return '<div class="reg-l"><span class="hh num">' + l[0] + '<small>départ ' + plus(l[0], C.dep) + '</small></span><span><span class="lab">Repas</span>' + t[0] + '</span><span><span class="lab">' + C.sortie + '</span>' + t[1] + '</span><span><span class="lab">Vu</span>' + t[2] + '</span><span class="ph">' + photo(phk(i), '', '', '60px', { sansOuvre: true }) + '<span class="num">' + plus(l[0], C.dep - 4) + '</span></span></div>';
    }).join('');
    var presence = lignes.length * C.dep;
    $('.total').innerHTML = '<span><b class="num">' + lignes.length + '</b>passage' + (lignes.length > 1 ? 's' : '') + '</span><span><b class="num">' + (presence >= 60 ? Math.floor(presence / 60) + ' h ' + ('0' + presence % 60).slice(-2) : presence + ' min') + '</b>de présence</span><span><b class="num">' + lignes.length + '</b>photo' + (lignes.length > 1 ? 's' : '') + ' envoyée' + (lignes.length > 1 ? 's' : '') + '</span>';
    $('.conseil').textContent = S.esp === 'chien' && S.visites === 1 ? 'Pour un chien, deux passages par jour au moins sont plus confortables : on en parle à la rencontre.' : S.esp !== 'chien' && S.visites === 3 ? 'Trois passages, c’est le rythme des chatons, des animaux âgés ou soignés.' : '';
    $('.fil').innerHTML = lignes.map(function (l, i) { return '<div class="msg">' + photo(phk(i), '', '', '300px', { sansOuvre: true }) + C.sms[l[1]].replace('{N}', e(N)) + '<small class="num">' + plus(l[0], C.dep - 4) + '</small></div>'; }).join('') + '<div class="msg moi">Merci, bonne soirée à vous deux !<small class="num">' + plus(lignes[lignes.length - 1][0], C.dep + 2) + '</small></div>';
    var els = $$('.reg-l').concat($$('.msg'));
    if (CALME || !anime) { els.forEach(function (x) { x.classList.add('entre'); }); return; }
    els.forEach(function (x, i) { setTimeout(function () { x.classList.add('entre'); }, 90 + i * 140); });
  }
  function majPuces() {
    $$('[data-esp]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-esp') === S.esp)); });
    $$('[data-vis]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-vis') === S.visites)); });
    $$('#page-demande [data-garde]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-garde') === S.garde)); });
    $$('[data-vis-out]').forEach(function (o) { o.textContent = S.visites; });
  }
  function majGarde() { majPuces(); var cz = $('.compte-z'); if (cz) cz.style.display = (S.garde === 'visite' || S.garde === 'promenade') ? '' : 'none'; majDoc(); }
  $$('[data-esp]').forEach(function (b) { b.addEventListener('click', function () { S.esp = b.getAttribute('data-esp'); majPuces(); rendreCarnet(true); majDoc('esp'); }); });
  $$('[data-vis]').forEach(function (b) { b.addEventListener('click', function () { S.visites = +b.getAttribute('data-vis'); majPuces(); rendreCarnet(true); majDoc('garde'); }); });
  $$('#page-demande [data-garde]').forEach(function (b) { b.addEventListener('click', function () { S.garde = b.getAttribute('data-garde'); $$('.crochet').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-garde') === S.garde)); }); rendreGarde(S.garde, false); majGarde(); majDoc('garde'); }); });
  $$('[data-pas]').forEach(function (b) { b.addEventListener('click', function () { S.visites = Math.max(1, Math.min(3, S.visites + +b.getAttribute('data-pas'))); majPuces(); rendreCarnet(false); majDoc('garde'); }); });
  $$('[data-cons]').forEach(function (b) { b.addEventListener('click', function () { var c = b.getAttribute('data-cons'), i = S.consignes.indexOf(c); if (i >= 0) S.consignes.splice(i, 1); else S.consignes.push(c); b.setAttribute('aria-pressed', String(i < 0)); majDoc('cons'); }); });
  var tCarnet;
  $$('[data-lie]').forEach(function (inp) {
    inp.addEventListener('input', function () {
      var k = inp.getAttribute('data-lie'); S[k] = inp.value;
      if (k === 'nom') { $$('[data-lie="nom"]').forEach(function (x) { if (x !== inp) x.value = inp.value; }); clearTimeout(tCarnet); tCarnet = setTimeout(function () { rendreCarnet(false); }, 160); }
      if (k === 'd1') { var d2 = $('[data-lie="d2"]'); d2.min = inp.value; }
      majDoc(k === 'd1' || k === 'd2' ? 'dates' : k === 'nom' || k === 'details' ? 'esp' : k === 'qui' || k === 'ou' ? 'qui' : 'cons');
    });
  });
  var aujIso = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  $$('input[type="date"]').forEach(function (d) { d.min = aujIso; });

  /* ----- la fiche de garde et le message ----- */
  var fmtD = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: 'numeric', month: 'long' });
  var fmtC = new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' });
  function jours() { if (!S.d1 || !S.d2) return 0; var a = new Date(S.d1 + 'T12:00'), b = new Date(S.d2 + 'T12:00'); var n = Math.round((b - a) / 864e5) + 1; return n > 0 ? n : 0; }
  function nomGarde(k) { return { visite: 'visites à domicile', promenade: 'promenades', nuit: 'garde de nuit', pension: 'garde chez vous' }[k]; }
  function message() {
    var L = [];
    L.push('Bonjour' + (prenom ? ' ' + prenom : '') + ',');
    L.push('je vous écris depuis votre site pour une garde.');
    L.push('Animal : ' + (S.nom.trim() || 'mon ' + NOM_ESP[S.esp].toLowerCase().split(',')[0]) + ', ' + NOM_ESP[S.esp].toLowerCase().split(',')[0] + (S.details.trim() ? ' (' + S.details.trim() + ')' : '') + '.');
    var n = jours();
    if (n) L.push('Dates : du ' + fmtC.format(new Date(S.d1 + 'T12:00')) + ' au ' + fmtC.format(new Date(S.d2 + 'T12:00')) + ' (' + n + ' jour' + (n > 1 ? 's' : '') + ').');
    L.push('Garde : ' + nomGarde(S.garde) + ((S.garde === 'visite' || S.garde === 'promenade') ? ', ' + S.visites + ' par jour' : '') + '.');
    if (S.consignes.length || S.autre.trim()) L.push('Consignes : ' + S.consignes.map(function (c) { return c.toLowerCase(); }).concat(S.autre.trim() ? [S.autre.trim()] : []).join(' ; ') + '.');
    L.push('Pourrions-nous prévoir une rencontre avant la garde ?');
    if (S.qui.trim() || S.ou.trim()) L.push([S.qui.trim(), S.ou.trim()].filter(Boolean).join(', '));
    return L.join('\n');
  }
  var doc = $('.doc');
  function vide(t) { return '<span class="vide">' + t + '</span>'; }
  function majDoc(flash) {
    var n = jours();
    var dates = n ? 'Du ' + fmtD.format(new Date(S.d1 + 'T12:00')) + ' au ' + fmtD.format(new Date(S.d2 + 'T12:00')) + '<br>' + n + ' jour' + (n > 1 ? 's' : '') + (n > 1 ? ', ' + (n - 1) + ' nuit' + (n > 2 ? 's' : '') : '') : vide('Choisissez vos dates');
    var passages = (S.garde === 'visite' || S.garde === 'promenade') ? S.visites + ' par jour' + (n ? ', soit ' + n * S.visites + ' au total' : '') : '';
    var rows = [
      ['esp', 'Animal', (S.nom.trim() ? '<b>' + e(S.nom.trim()) + '</b>, ' : '') + NOM_ESP[S.esp].split(',')[0].toLowerCase() + (S.details.trim() ? ' (' + e(S.details.trim()) + ')' : '') + (S.nom.trim() ? '' : '<br>' + vide('Son nom ?'))],
      ['dates', 'Dates', dates],
      ['garde', 'Garde', FORMULES[S.garde].t + (passages ? '<br>' + passages : '')],
      ['cons', 'Consignes', S.consignes.length || S.autre.trim() ? S.consignes.map(e).concat(S.autre.trim() ? [e(S.autre.trim())] : []).join(' ; ') : vide('Rien de particulier')],
      ['qui', 'De la part de', S.qui.trim() || S.ou.trim() ? e([S.qui.trim(), S.ou.trim()].filter(Boolean).join(', ')) : vide('Votre prénom')]
    ];
    $('.doc-l').innerHTML = rows.map(function (r) { return '<div><dt>' + r[1] + '</dt><dd' + (r[0] === flash ? ' class="flash"' : '') + '>' + r[2] + '</dd></div>'; }).join('');
    $('.duree').innerHTML = n ? '<b>' + n + ' jour' + (n > 1 ? 's' : '') + '</b> de garde' + (passages ? ', ' + passages.replace(' par jour', ' passage' + (S.visites > 1 ? 's' : '') + ' par jour') : '') + '.' : (S.d1 && S.d2 ? 'Le retour doit suivre le départ.' : '');
    var msg = message();
    var sms = $('[data-envoi="sms"]'), mail = $('[data-envoi="mail"]');
    if (sms) sms.href = 'sms:' + MOB + '?&body=' + encodeURIComponent(msg);
    if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de garde' + (S.nom.trim() ? ' pour ' + S.nom.trim() : '')) + '&body=' + encodeURIComponent(msg);
  }
  $$('[data-envoi]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
      doc.classList.remove('envoyee'); void doc.offsetWidth; doc.classList.add('envoyee');
      if (b.getAttribute('data-envoi') !== 'copie') return;
      ev.preventDefault();
      var t = message(), ok = function () { $('span', b).textContent = 'Texte copié'; b.classList.add('copie-ok'); setTimeout(function () { $('span', b).textContent = 'Copier le texte'; }, 2400); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { copierVieux(t); ok(); });
      else { copierVieux(t); ok(); }
    });
  });
  function copierVieux(t) { var a = document.createElement('textarea'); a.value = t; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (x) {} a.remove(); }

  majPuces(); majGarde(); rendreCarnet(false);

  // le carnet du jour se joue quand on arrive sur sa page
  var vigieReg = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting && !x.target.dataset.joue) { x.target.dataset.joue = '1'; $$('.reg-l, .msg').forEach(function (n) { n.classList.remove('entre'); }); rendreCarnet(true); } });
  }, { threshold: 0.2 }) : null;
  if (vigieReg) vigieReg.observe($('.registre'));

  /* ----- l'ouverture : la note du carnet arrive, la photo s'ouvre -----
     Sur le fond de la page, la petite note du carnet de l'accueil, en grand au milieu : l'heure tourne de 18 h 00 à
     18 h 41 pendant le chargement (polices et photo d'accueil vraiment prêtes), puis la coche s'allume. Alors la note
     se pose à sa place exacte sur la photo, qui s'ouvre depuis le milieu comme une porte, et le texte de l'accueil
     arrive. p : chargement, q : transition. ?gel=0.4 fige une image (1.5 : la transition à moitié), pour les captures. */
  montrer(pageDe(location.hash));
  surveiller($('.pied'));
  function borneO(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return borneO((x - a) / (b - a)); }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function rebond(x) { var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(location.search), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
    var tout = Promise.all(o.attendre.map(function (x) { return Promise.resolve(x).catch(function () {}); }));
    tout.then(function () { pret = true; });
    setTimeout(function () { pret = true; }, 2300);
    if (gel) { var g = Math.min(2, +gel[1]); tout.then(function () { requestAnimationFrame(function () { o.rendu(Math.min(g, 1), Math.max(0, g - 1)); }); }); return; }
    (function image(t) {
      var dt = Math.min(64, t - avant); avant = t;
      if (!t1) { p = Math.min(pret ? 1 : 0.88, p + dt / (pret && t - t0 > o.duree ? 240 : o.duree)); if (p >= 1 && t - t0 >= 850) t1 = t; }
      else q = Math.min(1, (t - t1) / o.tr);
      o.rendu(p, q);
      if (q < 1) requestAnimationFrame(image); else o.fin();
    })(t0);
  }
  (function ouverture() {
    var page = $('#page-maison'), hero = page && page.classList.contains('actif') ? $('.heros', page) : null, carte = hero && $('.mini-carnet', hero);
    if (!H.classList.contains('chargement') || !carte) { H.classList.remove('chargement'); surveiller($('#page-' + courante)); return; }
    if (lenis) lenis.stop();
    var photos = $$('.heros-photo .photo', hero), imgs = photos.map(function (x) { return $('img', x); });
    var rond = H.classList.contains('disp-a') ? '240px 240px var(--r) var(--r)' : 'var(--r)';
    var textes = $$('.heros-texte .sur, .heros-texte .chapo, .heros-texte .actions, .heros-texte .garanties, .heros-photo .etiq, .trio figcaption, .legende-ill', hero), motsT = $$('.heros-texte .t1 .mot', hero);
    var boite = $('.disp-b .heros-texte', hero), haut = $$('.apercu, .tete');
    var nc = carte.cloneNode(true); nc.classList.add('ouv-carte'); document.body.appendChild(nc);
    var heure = $('.h', nc), coche = $('.ok', nc);
    carte.style.visibility = 'hidden';
    var figs = $$('.trio figure[data-r]', hero);
    figs.forEach(function (f) { f.style.transition = 'none'; f.classList.add('vu'); });
    photos.concat(imgs, textes, motsT, boite ? [boite] : []).forEach(function (x) { if (x) x.style.transition = 'none'; });
    ouvrir({
      duree: 1150, tr: 1200,
      attendre: [document.fonts ? document.fonts.ready : 0].concat(imgs.map(function (i) { return i && i.decode ? i.decode() : 0; })),
      rendu: function (p, q) {
        var W = innerWidth, Hh = innerHeight, r = carte.getBoundingClientRect(), vis = r.width > 0;
        if (vis) { nc.style.left = r.left + 'px'; nc.style.top = r.top + 'px'; }
        else { nc.style.left = Math.round((W - nc.offsetWidth) / 2) + 'px'; nc.style.top = Math.round((Hh - nc.offsetHeight) / 2) + 'px'; }
        var w = nc.offsetWidth, h = nc.offsetHeight, x0 = parseFloat(nc.style.left), y0 = parseFloat(nc.style.top);
        /* au téléphone, la note tient sur une ligne et prend presque toute la largeur */
        var s0 = W < 700 ? Math.min(1.8, (W * .92) / w) : Math.min(1.7, (W * .86) / w), m = vis ? doux(seg(q, .05, .58)) : 0;
        var dx = (W / 2 - (x0 + w / 2)) * (1 - m), dy = (Hh / 2 - (y0 + h / 2)) * (1 - m), s = s0 + (1 - s0) * m;
        var arrive = sortie(seg(p, 0, .3));
        nc.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + (dy + 26 * (1 - arrive)).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
        nc.style.opacity = arrive * (vis ? 1 - seg(q, .6, .72) : 1 - seg(q, .3, .6));
        /* arrivée : la vraie note prend le relais en fondu (au téléphone elle passe parfois sur deux lignes) */
        if (vis) { carte.style.visibility = q > .58 ? '' : 'hidden'; carte.style.opacity = q > .58 ? seg(q, .58, .7).toFixed(3) : ''; }
        /* l'heure du passage tourne, puis la coche */
        var mn = Math.round(41 * doux(seg(p, .1, .96)));
        heure.textContent = '18 h ' + (mn < 10 ? '0' : '') + mn;
        var c = seg(p, .9, 1); coche.style.transform = 'scale(' + (c > 0 ? rebond(c) : 0).toFixed(3) + ')';
        /* la photo s'ouvre depuis le milieu */
        photos.forEach(function (ph, i) {
          var k = doux(seg(q, .12 + i * .07, .78 + i * .07));
          if (!H.classList.contains('disp-b')) ph.style.clipPath = 'inset(0 ' + (50 * (1 - k)).toFixed(2) + '% 0 ' + (50 * (1 - k)).toFixed(2) + '% round ' + rond + ')';
          else ph.style.opacity = k;
          if (imgs[i]) imgs[i].style.transform = 'scale(' + (1.08 - .08 * sortie(seg(q, .12, 1))).toFixed(4) + ')';
        });
        if (boite) { var kb = sortie(seg(q, .3, .8)); boite.style.opacity = kb; boite.style.transform = 'translateY(' + (30 * (1 - kb)).toFixed(1) + 'px)'; }
        motsT.forEach(function (x, i) { var k = sortie(seg(q, .3 + i * .06, .75 + i * .06)); x.style.opacity = k; x.style.transform = 'translateY(' + (.3 * (1 - k)).toFixed(3) + 'em)'; });
        textes.forEach(function (x, i) { var k = sortie(seg(q, .42 + i * .05, .88 + i * .02)); x.style.opacity = k; x.style.transform = 'translateY(' + (20 * (1 - k)).toFixed(1) + 'px)'; });
        haut.forEach(function (x) { x.style.opacity = q > 0 ? sortie(seg(q, .5, 1)) : 0; });
      },
      fin: function () {
        nc.remove(); carte.style.visibility = ''; carte.style.opacity = '';
        photos.forEach(function (ph) { ph.classList.add('vu'); });
        photos.concat(imgs, textes, motsT, haut, boite ? [boite] : []).forEach(function (x) { if (x) { x.style.opacity = ''; x.style.transform = ''; x.style.clipPath = ''; } });
        requestAnimationFrame(function () { photos.concat(imgs, textes, motsT, figs, boite ? [boite] : []).forEach(function (x) { if (x) x.style.transition = ''; }); });
        H.classList.remove('chargement');
        surveiller($('#page-' + courante));
        if (lenis) lenis.start();
      }
    });
  })();
})();

/* 10/12 (passe qualité) : typographie française partout, même dans les textes écrits plus tard par le script :
   espace insécable devant : ; ! ? » et après «, pour qu'aucun signe ne reste seul en début de ligne. */
(function () {
  var RX = / ([:;!?»])/g, RX2 = /« /g;
  function fix(n) {
    if (n.nodeType === 3) { var v = n.nodeValue; if (v.indexOf(' ') >= 0) { var w = v.replace(RX, ' $1').replace(RX2, '« '); if (w !== v) n.nodeValue = w; } }
    else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|TEXTAREA|INPUT|PRE)$/.test(n.nodeName)) { for (var c = n.firstChild; c; c = c.nextSibling) fix(c); }
  }
  function go() {
    fix(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { if (m.type === 'characterData') fix(m.target); else m.addedNodes.forEach(fix); }); })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
})();
