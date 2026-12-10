/* Famille « DJ, la soirée » (dj--mariage-elegant, 04/12/2026) : toute la maquette est écrite ici à partir de window.FICHE.
   Luxe sombre, version réception : velours noir ou bleu nuit, or pâle, serif haute et fine, une invitation de soirée habillée.
   Le fil : le déroulé d'une soirée heure par heure, heures écrites en toutes lettres, la lumière baisse avec l'heure.
   Trois sous-métiers (FICHE.genre) : mariage, evenement (animateur), soiree (DJ de réceptions ; « club » est lu comme soiree).
   Script classique (sans module) : la page s'ouvre aussi depuis le disque en file://. Ne lit jamais prefers-reduced-motion :
   tout bouge toujours, sauf avec ?calme=1 (classe calme sur html). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var D = document, H = D.documentElement, B = D.body;
  var CALME = H.classList.contains('calme');

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }

  var GENRE = F.genre === 'mariage' || F.genre === 'evenement' ? F.genre : 'soiree';
  H.classList.add('g-' + GENRE);
  var NOM = F.nom || 'Votre nom';
  var VILLE = F.ville || '';
  var METIER = maj(F.metier || 'DJ');
  var JE_F = F.sexe === 'F';
  function ac(m, f) { return JE_F ? f : m; }
  var LIEU_LIGNE = METIER + (VILLE ? ' à ' + VILLE : '');

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------- nombres et heures en toutes lettres (comme sur un carton d'invitation) ---------- */
  var U = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'];
  function lettres(n) {
    n = Math.round(n);
    if (n < 20) return U[n];
    if (n < 70) { var d = Math.floor(n / 10), u = n % 10, DD = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante'][d]; return u === 0 ? DD : (u === 1 ? DD + ' et un' : DD + '-' + U[u]); }
    if (n < 80) return n === 71 ? 'soixante et onze' : 'soixante-' + U[n - 60];
    if (n < 100) return n === 80 ? 'quatre-vingts' : 'quatre-vingt-' + U[n - 80];
    if (n < 1000) { var c = Math.floor(n / 100), r = n % 100, C = c === 1 ? 'cent' : U[c] + ' cent' + (r === 0 ? 's' : ''); return r ? C + ' ' + lettres(r) : C; }
    var m = Math.floor(n / 1000), rr = n % 1000, M = m === 1 ? 'mille' : lettres(m) + ' mille';
    return rr ? M + ' ' + lettres(rr) : M;
  }
  function heureL(h) {
    if (h === 0) return 'minuit';
    if (h === 1) return 'une heure';
    return lettres(h) + ' heures';
  }
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function lireDate(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function dateLettres(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? 'premier' : lettres(d.getDate())) + ' ' + MOIS[d.getMonth()] + ' ' + lettres(d.getFullYear()); }
  function dateCourte(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()] + ' ' + d.getFullYear(); }
  function avisDate(d) {
    if (!d) return '';
    var auj = new Date(); auj.setHours(0, 0, 0, 0);
    if (d < auj) return 'Cette date est déjà passée : choisissez-en une autre.';
    var ete = d.getMonth() >= 4 && d.getMonth() <= 8;
    if (d.getDay() === 6 && ete) return 'Un samedi d’été : ce sont les dates qui partent le plus vite, souvent un an à l’avance. Mieux vaut demander sans attendre.';
    if (d.getDay() === 6) return 'Un samedi : demandez assez tôt, ce sont toujours les premières dates prises.';
    if (d.getDay() === 5 || d.getDay() === 0) return 'Un ' + JOURS[d.getDay()] + ' : une date souvent plus facile à trouver.';
    return 'Une soirée en semaine : une date souvent plus facile à trouver.';
  }

  /* ---------- téléphone, mail ---------- */
  var MOBILE = F.mobile || '';
  var NUM = F.mobile || F.fixe || '';
  function telIntl(n) { n = String(n).replace(/[^0-9+]/g, ''); return n.charAt(0) === '0' ? '+33' + n.slice(1) : n; }
  var TEL = NUM ? 'tel:' + telIntl(NUM) : '';

  /* ---------- photos : celles du prospect d'abord, puis Pexels ---------- */
  var PH = F.ph || {};
  var PRO = (F.photos || []).slice();
  var PRISES = {};
  function prendrePro(slot, paysage) {
    if (!PRO.length) return null;
    var k = 0;
    if (paysage) { for (var i = 0; i < PRO.length; i++) if (PRO[i].l >= PRO[i].h) { k = i; break; } }
    var p = PRO.splice(k, 1)[0]; PRISES[slot] = p; return p;
  }
  prendrePro('heros', true); prendrePro('qui', false);
  var MUR_PRO = PRO.splice(0, 15);
  function img(cle, cls, alt, tailles) {
    var p = PRISES[cle] || (cle && typeof cle === 'object' ? cle : null);
    if (p) return '<img class="' + (cls || '') + ' pro" src="' + e(p.f) + '" alt="' + e(alt || 'Photo de ' + NOM) + '" loading="lazy" decoding="async" width="' + (p.l || 1200) + '" height="' + (p.h || 800) + '">';
    var k = PH[cle] || cle;
    if (!k) return '';
    var b = '../_commun/photos/' + k;
    return '<img class="' + (cls || '') + '" src="' + b + '.webp" srcset="' + b + '-800.webp 800w, ' + b + '.webp 1600w" sizes="' + (tailles || '100vw') + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async">';
  }
  function illus(cle) { return PRISES[cle] || (cle && typeof cle === 'object') ? '' : '<small class="illus">photo d’illustration</small>'; }

  /* ---------- le déroulé : deux soirées types ---------- */
  var AMB = ['Feutrée', 'Élégante', 'Chaleureuse', 'Entraînante', 'Endiablée'];
  var HONNEUR = GENRE === 'mariage' ? 'les mariés' : 'vos invités d’honneur';
  var DEROULES = {
    mariage: [
      { id: 'vin', h: 18, m: 0, vers: true, t: 'Le vin d’honneur', l: 1, a: 2,
        p: 'On sort de la cérémonie, on se retrouve, on trinque. La musique est là pour accompagner, jamais pour couvrir les conversations.',
        r: [['Le son', 'Une enceinte discrète, dehors ou sous la tente, au volume d’une conversation.'], ['Le micro', 'Prêt pour les premiers mots d’accueil ou une annonce.'], ['L’ambiance', 'Des morceaux lumineux, connus sans être criés.'], ['Avec le traiteur', 'On s’accorde sur l’heure du passage à table.']] },
      { id: 'entree', h: 20, m: 0, vers: true, t: 'L’entrée des mariés', l: .8, a: 4,
        p: 'La porte s’ouvre, toute la salle se lève. Votre morceau part à la seconde près, et vos prénoms sont prononcés comme il faut.',
        r: [['Le son', 'L’entrée lancée au signal, répétée avant avec le lieu.'], ['Le micro', 'L’annonce des mariés, sans fausse note sur les prénoms.'], ['La lumière', 'La salle baisse, les mariés entrent dans la lumière.'], ['Avec le traiteur', 'Le service démarre juste après l’entrée.']] },
      { id: 'diner', h: 20, m: 30, t: 'Le dîner', l: .62, a: 1,
        p: 'On s’entend parler à table. Entre les plats, les témoins prennent le micro et les surprises des proches arrivent au bon moment.',
        r: [['Le son', 'Une musique feutrée, sous les conversations.'], ['Le micro', 'Discours et surprises au micro sans fil, préparés avec les témoins.'], ['La lumière', 'Chaude et tamisée, sur les tables.'], ['Avec le traiteur', 'Le rythme des plats et des prises de parole, réglé ensemble.']] },
      { id: 'bal', h: 23, m: 0, vers: true, t: 'L’ouverture du bal', l: .42, a: 3,
        p: 'La première danse. Votre morceau, coupé ou monté comme vous le souhaitez, puis un enchaînement qui fait venir tout le monde sur la piste.',
        r: [['Le son', 'Votre morceau préparé à l’avance, la coupe et l’enchaînement répétés.'], ['La lumière', 'Un faisceau sur les mariés, la salle dans l’ombre.'], ['Le micro', 'On invite les parents, puis toute la salle à vous rejoindre.'], ['L’ambiance', 'De l’émotion, puis la fête.']] },
      { id: 'piste', h: 0, m: 0, t: 'La piste', l: .24, a: 5,
        p: 'Toutes les générations, dans l’ordre qui marche. Je regarde la salle, et la piste ne se vide pas.',
        r: [['Le son', 'Plein et propre, sans saturer pour les tables restées assises.'], ['La lumière', 'La piste en couleur, des projecteurs qui suivent la musique.'], ['L’ambiance', 'Vos styles, vos demandes, et ceux qui ne dansent jamais au milieu.'], ['Avec le traiteur', 'Le gâteau et le bar de nuit calés sans casser la piste.']] },
      { id: 'fin', h: 3, m: 0, vers: true, t: 'Le dernier morceau', l: .08, a: 3,
        p: 'Celui qu’on chante tous ensemble, choisi avec vous. Puis la lumière remonte doucement, et la soirée se termine comme elle a commencé : en beauté.',
        r: [['Le son', 'Le dernier morceau, puis le volume qui redescend en douceur.'], ['La lumière', 'La salle se rallume sans brutalité.'], ['Avec le lieu', 'L’heure de fin respectée, le démontage discret.']] }
    ],
    soiree: [
      { id: 'accueil', h: 19, m: 0, vers: true, t: 'L’accueil des invités', l: 1, a: 2,
        p: 'Les premiers arrivent, on se salue, on prend un verre. La musique installe l’ambiance sans prendre la place des retrouvailles.',
        r: [['Le son', 'Une ambiance soignée, au volume d’une conversation.'], ['L’ambiance', 'Des morceaux lumineux, qui donnent le ton de la soirée.'], ['Avec le lieu', 'Installation terminée avant l’arrivée du premier invité.']] },
      { id: 'discours', h: 20, m: 0, vers: true, t: 'Les mots d’accueil', l: .82, a: 1,
        p: 'Un toast, un discours, une vidéo peut-être. Le micro est prêt, le son est juste, personne ne tapote pour savoir s’il marche.',
        r: [['Le micro', 'Un micro sans fil réglé pour la salle, et un second si besoin.'], ['Le son', 'La musique s’efface pendant les mots, puis revient.'], ['La lumière', 'Celui qui parle est dans la lumière.']] },
      { id: 'diner', h: 20, m: 30, t: 'Le dîner', l: .62, a: 1,
        p: 'On s’entend parler à table. La musique accompagne le repas, les annonces passent entre les plats.',
        r: [['Le son', 'Une musique feutrée, sous les conversations.'], ['La lumière', 'Chaude et tamisée, sur les tables.'], ['Avec le traiteur', 'Le rythme des plats et des annonces, réglé ensemble.']] },
      { id: 'fort', h: 22, m: 30, vers: true, t: 'Le moment fort', l: .44, a: 4,
        p: GENRE === 'evenement' ? 'L’entrée du gâteau, une remise de prix, un blind test, une surprise des amis : le moment que tout le monde racontera le lendemain.' : 'L’entrée du gâteau, une surprise, un mot pour quelqu’un : le moment que tout le monde racontera le lendemain.',
        r: [['Le micro', 'L’annonce, le rythme, les applaudissements au bon moment.'], ['La lumière', 'La salle baisse, le moment s’éclaire.'], ['L’ambiance', 'De l’émotion ou des rires, puis on enchaîne sur la piste.']] },
      { id: 'piste', h: 23, m: 0, vers: true, t: 'La piste', l: .24, a: 5,
        p: 'Toutes les générations, dans l’ordre qui marche. Je regarde la salle, et la piste ne se vide pas.',
        r: [['Le son', 'Plein et propre, sans saturer pour ceux qui discutent.'], ['La lumière', 'La piste en couleur, des projecteurs qui suivent la musique.'], ['L’ambiance', 'Vos styles, vos demandes, et ceux qui ne dansent jamais au milieu.']] },
      { id: 'fin', h: 2, m: 0, vers: true, t: 'Le dernier morceau', l: .08, a: 3,
        p: 'Celui qu’on chante tous ensemble. Puis la lumière remonte doucement, et chacun repart avec la soirée en tête.',
        r: [['Le son', 'Le dernier morceau, puis le volume qui redescend en douceur.'], ['La lumière', 'La salle se rallume sans brutalité.'], ['Avec le lieu', 'L’heure de fin respectée, le démontage discret.']] }
    ]
  };
  function heureMoment(o, majus) {
    var s = (o.vers ? 'vers ' : '') + heureL(o.h) + (o.m ? ' ' + lettres(o.m) : '');
    return majus ? maj(s) : s;
  }
  var TL = GENRE === 'mariage' ? 'mariage' : 'soiree';
  var MOMENTS = DEROULES[TL];
  function cleMoment(o) { return (TL === 'mariage' ? 'm-' : 's-') + o.id; }

  /* ---------- les soirées (types d'événements) ---------- */
  var SPE = {
    mariage: ['Les mariages', 'Du vin d’honneur au dernier morceau, une soirée réglée avec vous, moment par moment.', ['Le vin d’honneur en musique', 'L’entrée des mariés et l’ouverture du bal', 'Les discours et les surprises au micro', 'La piste jusqu’au bout de la nuit']],
    'vin-dhonneur': ['Les vins d’honneur', 'Une musique qui accompagne sans couvrir les conversations, dehors comme dedans.', ['Une sono discrète, sur batterie si besoin', 'Le micro pour les mots d’accueil', 'Des morceaux lumineux, jamais criés']],
    ceremonie: ['Les cérémonies', 'La musique des entrées, les lectures au micro, la sortie sous les applaudissements.', ['Les entrées et la sortie, au bon moment', 'Un micro pour l’officiant et les lectures', 'Une sono qui ne se voit pas']],
    anniversaire: ['Les anniversaires', 'Dix-huit, trente, cinquante ans : la musique de chaque époque, et les amis au micro.', ['Les morceaux de l’année de naissance', 'L’entrée du gâteau en lumière', 'Les discours et les surprises des amis']],
    entreprise: ['Les soirées d’entreprise', 'Le cocktail, les mots de la direction au micro, puis une vraie piste.', ['Une ambiance soignée pour l’accueil', 'Les discours et les remises de prix', 'Une piste qui réunit tous les services']],
    gala: ['Les galas et dîners', 'Une musique de fond pendant le dîner, les annonces, les remises de prix, puis le bal.', ['Le dîner en musique', 'Les annonces au micro', 'Le bal pour finir']],
    prive: ['Les soirées privées', 'Chez vous ou dans une salle louée, une piste digne d’une grande soirée.', ['Une sono à la taille du lieu', 'La lumière qui habille la salle', 'Vos styles, vos demandes']],
    club: ['Les soirées en club et en bar', 'Des sets pensés pour la salle, l’heure et le public.', ['La musique du lieu', 'Une piste qui ne se vide pas', 'Une fin de soirée en douceur']],
    festival: ['Les fêtes en plein air', 'Les grandes tablées, la nuit qui tombe, puis la piste sous les guirlandes.', ['Une sono pour l’extérieur', 'La lumière quand la nuit tombe', 'Le respect des voisins et des horaires']],
    karaoke: ['Le karaoké', 'Les paroles à l’écran, deux micros, et les refrains que tout le monde connaît.', ['Deux micros sans fil', 'Les paroles sur un écran', 'Les grands refrains de chaque époque']],
    'blind-test': ['Le blind test', 'Des équipes, des extraits choisis pour vos invités, une salle qui crie les réponses.', ['Des extraits pour tous les âges', 'Les scores au micro', 'Un moment qui réveille la salle']],
    lumieres: ['La lumière', 'Une salle mise en valeur, une piste qui se voit de loin, un faisceau sur les grands moments.', ['Une lumière chaude pour le dîner', 'La piste en couleur pour le bal', 'Un faisceau sur ' + HONNEUR]]
  };
  var SPE_DEF = { mariage: ['mariage', 'vin-dhonneur', 'ceremonie', 'lumieres'], evenement: ['anniversaire', 'entreprise', 'gala', 'prive'], soiree: ['mariage', 'anniversaire', 'entreprise', 'prive'] }[GENRE];
  var SPES = (F.specialites || []).filter(function (s) { return SPE[s]; });
  SPE_DEF.forEach(function (s) { if (SPES.length < 3 && SPES.indexOf(s) < 0) SPES.push(s); });
  SPES = SPES.slice(0, 5);

  /* ---------- textes selon le sous-métier ---------- */
  var CHAPO = {
    mariage: 'Du vin d’honneur au dernier morceau, la musique, le micro et la lumière de votre mariage. Une soirée réglée avec vous, moment par moment.',
    evenement: 'Anniversaires, soirées d’entreprise, galas : la musique, le micro et la lumière, de l’accueil au dernier morceau.',
    soiree: 'Mariages, anniversaires, soirées privées : une soirée habillée, de la musique du dîner à la piste de minuit.'
  }[GENRE];
  var MOT = {
    mariage: ['Vous préparez votre mariage.', 'Je m’occupe de la musique, du micro et de la lumière, du vin d’honneur au dernier morceau.', 'Vous, vous n’avez qu’une chose à faire : être là.'],
    evenement: ['Vous recevez : un anniversaire, une soirée d’entreprise, un dîner de gala.', 'Je m’occupe de la musique, du micro et de la lumière, de l’accueil au dernier morceau.', 'Vous, vous profitez de vos invités.'],
    soiree: ['Une soirée habillée mérite mieux qu’une liste de lecture.', 'Je m’occupe de la musique, du micro et de la lumière, du premier verre au dernier morceau.', 'Vous, vous recevez.']
  }[GENRE];
  var PAGES = [['invitation', 'L’invitation', 'Bienvenue'], ['deroule', 'Le déroulé', 'six moments, heure par heure'], ['salle', 'La salle', 'le plan, au dîner puis au bal'],
    ['soirees', 'Les soirées', 'et les questions qu’on me pose'], ['votre-soiree', 'Votre soirée', 'le programme, sur un carton']];
  var IDS = PAGES.map(function (p) { return p[0]; });

  /* ---------- petits morceaux ---------- */
  function motsNom(t, cls) {
    var n = 0;
    return '<span class="' + (cls || '') + '" aria-label="' + e(t) + '">' + String(t).split(' ').map(function (w) {
      return '<span class="mot" aria-hidden="true">' + Array.prototype.map.call(w, function (c) { return '<span class="l" style="--k:' + (n++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join(' ') + '</span>';
  }
  function bts(cls) {
    return '<div class="bts ' + (cls || '') + '"><a class="bt or" href="#votre-soiree">' + (GENRE === 'mariage' ? 'Demander ma date' : 'Demander une date') + '</a><a class="bt fil" href="#deroule">Le déroulé</a></div>';
  }
  function tetePage(id, caps, titre, chapo, cle) {
    return '<header class="tp tp-' + id + '">' + (cle ? '<div class="tp-photo">' + img(cle, '', '', '100vw') + '</div><div class="tp-ombre"></div>' : '') +
      '<div class="tp-in"><p class="caps monte">' + caps + '</p><h1 class="t1 monte">' + titre + '</h1>' + (chapo ? '<p class="chapo monte">' + chapo + '</p>' : '') + '</div></header>';
  }

  /* ================= L'INVITATION (accueil) ================= */
  var DISP = /disp-(a|b|c)/.exec(H.className); DISP = DISP ? DISP[1] : 'a';
  var NOM_LONG = NOM.length > 16 ? ' long' : (NOM.length > 11 ? ' moyen' : '');
  function heros() {
    var met = '<p class="h-met monte">' + e(LIEU_LIGNE) + (F.dans ? ', ' + e(F.dans) : '') + '</p>';
    var nom = '<h1 class="nom' + NOM_LONG + '">' + motsNom(NOM) + '</h1>';
    var chapo = '<p class="h-chapo monte">' + CHAPO + '</p>';
    var photo = '<div class="h-photo"><div class="para" data-v="0.12">' + img('heros', '', 'Une soirée de réception', '100vw') + '</div></div>';
    if (DISP === 'b') {
      return '<section class="heros h-b" aria-label="Accueil">' + photo + '<div class="h-ombre"></div>' +
        '<div class="rid rid-g velours" aria-hidden="true"></div><div class="rid rid-d velours" aria-hidden="true"></div><div class="lambrequin velours" aria-hidden="true"></div>' +
        '<div class="h-txt"><p class="caps monte">' + (GENRE === 'mariage' ? 'Ce soir, on danse' : 'Ce soir, on reçoit') + '</p>' + nom + met + chapo + bts('monte') + '</div>' + illus('heros') + '</section>';
    }
    if (DISP === 'c') {
      return '<section class="heros h-c" aria-label="Accueil"><div class="h-c-txt"><p class="h-heure monte"><span>' + maj(heureL(MOMENTS[3].h)) + ',</span> <em>' + MOMENTS[3].t.charAt(0).toLowerCase() + MOMENTS[3].t.slice(1) + '.</em></p>' +
        nom + met + chapo + bts('monte') + '</div><figure class="h-c-fig coins voile"><div class="para" data-v="0.08">' + img('heros', '', 'Une soirée de réception', '(max-width: 900px) 100vw, 50vw') + '</div>' + illus('heros') + '</figure>' +
        '<figure class="h-c-fig2 coins voile">' + img('h2', '', 'Une table dressée pour le dîner', '30vw') + '</figure></section>';
    }
    return '<section class="heros h-a veille" aria-label="Accueil">' + photo + '<div class="h-ombre"></div><div class="carton"><div class="carton-in">' +
      '<p class="caps monte">' + (GENRE === 'mariage' ? 'Vous êtes invités' : 'Vous êtes attendus') + '</p>' + nom + met + chapo + bts('monte') + '</div></div>' +
      '<p class="h-bas"><span>La soirée commence plus bas</span></p>' + illus('heros') + '</section>';
  }
  function sMot() {
    return '<section class="s-mot"><p class="caps monte">' + (GENRE === 'mariage' ? 'Pour vous deux' : 'Pour vous') + '</p><p class="grand-mot">' +
      MOT.map(function (s, i) { return '<span class="ligne monte" style="--d:' + (i * 0.18) + 's">' + s + '</span>'; }).join(' ') + '</p><p class="signature monte">' + (F.prenom ? e(F.prenom) + ', ' : '') + e(NOM) + '</p></section>';
  }
  function sSix() {
    return '<section class="s-six"><div class="s-six-tete"><p class="caps monte">La soirée en six moments</p><h2 class="t2 monte">La lumière baisse,<br><em>la soirée monte.</em></h2>' +
      '<p class="texte monte">Touchez un moment : il vous mène à ce que j’y fais.</p></div><div class="six" role="list">' +
      MOMENTS.map(function (o, i) {
        return '<a class="six-m monte" role="listitem" href="#m-' + o.id + '" style="--i:' + i + ';--sombre:' + (1 - i * 0.09).toFixed(2) + '"><figure>' + img(cleMoment(o), '', o.t, '(max-width: 760px) 70vw, 20vw') + '</figure>' +
          '<span class="six-h">' + heureMoment(o, true) + '</span><span class="six-t">' + o.t + '</span></a>';
      }).join('') + '</div></section>';
  }
  function sFais() {
    var L = [['Le son', 'Une sonorisation à la taille de la salle : on s’entend parler au dîner, on danse fort à minuit, sans jamais saturer.'],
      ['Le micro', 'Les annonces, les discours, les surprises des proches : un micro sans fil prêt au bon moment, et rendu juste après.'],
      ['La lumière', 'Une salle mise en valeur, une piste qui se voit de loin, ' + HONNEUR + ' dans la lumière quand il le faut.'],
      ['Le fil de la soirée', 'Le lien avec le traiteur, le photographe et le lieu, pour que chaque moment arrive à son heure.']];
    return '<section class="s-fais"><figure class="fais-fig coins voile"><div class="para" data-v="0.06">' + img('fais', '', 'Les platines', '(max-width: 900px) 100vw, 45vw') + '</div>' + illus('fais') + '</figure>' +
      '<div class="fais-txt"><p class="caps monte">À chaque soirée</p><h2 class="t2 monte">Quatre métiers,<br><em>une seule personne.</em></h2><dl class="fais-l">' +
      L.map(function (x, i) { return '<div class="monte" style="--d:' + (i * 0.08) + 's"><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl></div></section>';
  }
  function sQui() {
    var dit = F.description ? '<blockquote class="citation monte">« ' + e(F.description) + ' »</blockquote>' :
      '<p class="citation vide monte">' + ici('Ici, quelques mots sur vous') + ' : depuis quand vous animez, ce que vous aimez dans une soirée, ce que vos ' + (GENRE === 'mariage' ? 'mariés' : 'clients') + ' disent de vous.</p>';
    var sign = (F.prenom ? e(F.prenom) + ', ' : '') + e(NOM) + (F.creation ? '<span>Des soirées depuis ' + e(F.creation) + '</span>' : '');
    return '<section class="s-qui"><div class="qui-txt"><p class="caps monte">Derrière les platines</p>' + dit + '<p class="signature monte">' + sign + '</p></div>' +
      '<figure class="qui-fig coins voile">' + img('qui', '', 'Derrière les platines', '(max-width: 900px) 100vw, 40vw') + illus('qui') +
      (PRISES.qui ? '' : '<figcaption>' + ici('Ici, votre portrait') + '</figcaption>') + '</figure></section>';
  }
  function sMur() {
    var lst = MUR_PRO.map(function (p) { return { p: p }; }).concat((PH.mur || []).map(function (k) { return { k: k }; })).slice(0, Math.max(7, MUR_PRO.length));
    var pro = MUR_PRO.length > 0;
    return '<section class="s-mur"><div class="mur-tete"><p class="caps monte">' + (pro ? 'Mes soirées' : 'En images') + '</p><h2 class="t2 monte">Des soirées<br><em>qu’on raconte encore.</em></h2>' +
      (pro && MUR_PRO.length >= 7 ? '' : '<p class="texte monte">' + (pro ? 'Vos photos d’abord, puis quelques photos d’illustration, à remplacer par les vôtres.' : 'Photos d’illustration, à remplacer par celles de vos soirées.') + '</p>') + '</div>' +
      '<div class="mur n' + Math.min(lst.length, 9) + '">' + lst.slice(0, 9).map(function (x, i) {
        return '<figure class="mur-f coins voile" style="--d:' + (i % 3 * 0.1) + 's">' + (x.p ? img(x.p, '', 'Une soirée de ' + NOM, '33vw') : img(x.k, '', 'Une soirée de réception', '(max-width: 760px) 50vw, 33vw')) + '</figure>';
      }).join('') + '</div></section>';
  }
  function sDate() {
    return '<section class="s-date"><div class="s-date-ph">' + img('date', '', '', '100vw') + '</div><div class="s-date-ombre"></div><div class="date-in carton"><div class="carton-in">' +
      '<p class="caps monte">Votre date</p><h2 class="t2 monte">Votre date est-elle<br><em>encore libre ?</em></h2>' +
      '<label class="champ monte"><span>Choisissez-la</span><input type="date" id="dateAccueil" class="date-champ"></label>' +
      '<p class="avis" id="avisAccueil" aria-live="polite"></p><a class="bt or monte" href="#votre-soiree">Composer ma soirée</a></div></div></section>';
  }

  /* ================= LE DÉROULÉ ================= */
  function pageDeroule() {
    var tons = MOMENTS.map(function (o) { return 'color-mix(in srgb, var(--crep) ' + Math.round(o.l * 62) + '%, var(--fond))'; });
    var html = tetePage('deroule', 'Le déroulé', 'De ' + heureL(MOMENTS[0].h) + '<br><em>au dernier morceau</em>',
      (TL === 'mariage' ? 'Voici une soirée de mariage, moment par moment, avec ce que je fais à chacun.' : 'Voici une soirée, moment par moment, avec ce que je fais à chacun.') + ' Les heures sont celles d’une soirée type : on règle les vôtres ensemble.', 'tp-deroule') +
      '<nav class="prog" aria-label="Les moments de la soirée"><ol>' + MOMENTS.map(function (o) {
        return '<li class="monte"><a href="#m-' + o.id + '"><span class="prog-h">' + heureMoment(o, true) + '</span><span class="prog-t">' + o.t + '</span></a></li>';
      }).join('') + '</ol></nav>';
    html += MOMENTS.map(function (o, i) {
      var st = '--t:' + tons[i] + ';--tp:' + (i ? tons[i - 1] : 'var(--fond)') + ';--l:' + o.l;
      return '<section class="mom ' + (i % 2 ? 'mom-d' : 'mom-g') + '" id="m-' + o.id + '" style="' + st + '"><div class="mom-txt">' +
        '<p class="mom-h monte">' + heureMoment(o, true) + '</p><h2 class="mom-t monte">' + o.t + '</h2><p class="mom-p monte">' + o.p + '</p>' +
        '<dl class="regie">' + o.r.map(function (r, k) { return '<div class="monte" style="--d:' + (k * 0.06) + 's"><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>' +
        '<p class="ambi monte"><span class="caps">Ambiance</span><span class="ambi-barre"><i style="--a:' + (o.a / 5) + '"></i></span><span class="ambi-mot">' + AMB[o.a - 1] + '</span></p></div>' +
        '<figure class="mom-fig coins voile"><div class="para" data-v="0.07">' + img(cleMoment(o), '', o.t, '(max-width: 900px) 100vw, 55vw') + '</div>' + illus(cleMoment(o)) + '</figure></section>';
    }).join('');
    html += '<section class="s-suite"><p class="caps monte">Et la vôtre ?</p><h2 class="t2 monte">Votre soirée ne ressemble<br><em>à aucune autre.</em></h2>' +
      '<p class="texte monte">Gardez les moments que vous voulez, réglez l’ambiance de chacun : votre programme s’écrit tout seul.</p><a class="bt or monte" href="#votre-soiree">Composer ma soirée</a></section>';
    return html;
  }

  /* ================= LA SALLE (plan à toucher) ================= */
  var PLAN = [
    ['cabine', 'La cabine', 91.5, 50, 'Près de la piste, face aux invités : je vois la salle, et la salle me voit. Une cabine sobre, les câbles rangés.', ''],
    ['enceintes', 'Les enceintes', 87.7, 25, 'Tournées vers la piste et réglées bas : on se parle d’une table à l’autre sans hausser la voix.', 'Elles montent avec la piste, sans saturer pour les tables restées assises.'],
    ['lumieres', 'Les lumières', 71, 21.5, 'Une lumière chaude sur les murs, les tables dans une pénombre douce. La piste attend son heure.', 'La piste s’allume, les projecteurs suivent la musique, et un faisceau se pose sur ' + HONNEUR + '.'],
    ['piste', 'La piste', 71, 50, 'Au plus près des tables : moins elle est loin, plus elle se remplit.', 'Toutes les générations dessus, et un œil sur ceux qui hésitent encore.'],
    ['honneur', TL === 'mariage' ? 'La table des mariés' : 'La table d’honneur', 27, 11, 'Je garde un œil sur elle toute la soirée : c’est elle qui donne le signal des grands moments.', ''],
    ['micro', 'Le micro sans fil', 46.5, 11, 'Prêt pour les discours, les témoins, les surprises. Je l’apporte au bon moment, et je le reprends juste après.', 'Pour l’annonce du gâteau, une dédicace, ou faire venir toute la salle sur la piste.'],
    ['office', 'L’office du traiteur', 6, 88, 'On se cale sur ses plats : pas de discours quand l’assiette arrive, pas de slow quand le dessert sort.', 'Le gâteau, le bar de nuit, le café : calés avec lui sans casser la piste.'],
    ['entree', 'L’entrée', 51.5, 96.5, TL === 'mariage' ? 'C’est par là qu’arrivent les mariés : le morceau part à la seconde où la porte s’ouvre.' : 'C’est par là qu’arrivent les invités : la musique est déjà là pour les accueillir.', '']
  ];
  function planSvg() {
    var t = '';
    [[120, 210], [250, 210], [380, 210], [120, 350], [250, 350], [380, 350], [120, 490], [250, 490], [380, 490]].forEach(function (p, i) {
      t += '<g class="table" style="--i:' + i + '"><circle class="t-lueur" cx="' + p[0] + '" cy="' + p[1] + '" r="64"/><circle class="t-plateau" cx="' + p[0] + '" cy="' + p[1] + '" r="40"/></g>';
    });
    var cones = [[600, 150, -34], [820, 150, 34], [600, 470, -146], [820, 470, 146]].map(function (c, i) {
      return '<g class="cone" style="--i:' + i + '" transform="translate(' + c[0] + ' ' + c[1] + ')"><g class="cone-tourne" style="--r:' + c[2] + 'deg"><path d="M0 0 L-70 190 Q0 220 70 190 Z" fill="url(#gCone)"/></g><rect class="lyre" x="-9" y="-9" width="18" height="18" transform="rotate(45)"/></g>';
    }).join('');
    return '<svg class="plan-svg" viewBox="0 0 1000 620" role="img" aria-label="Plan d’une salle de réception vue d’en haut">' +
      '<defs><radialGradient id="gCone" cx="50%" cy="0%" r="100%"><stop offset="0" stop-color="var(--or2)" stop-opacity=".75"/><stop offset="1" stop-color="var(--or)" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gTable" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--or)" stop-opacity=".55"/><stop offset="1" stop-color="var(--or)" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="gSon" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="var(--or2)" stop-opacity=".5"/><stop offset="1" stop-color="var(--or2)" stop-opacity="0"/></radialGradient>' +
      '<pattern id="parquet" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="var(--parquet)"/><path d="M0 0h12v6H0zM12 6h12v6H12zM0 12h12v6H0zM12 18h12v6H12z" fill="var(--fond2)"/></pattern></defs>' +
      '<rect class="murs" x="20" y="20" width="960" height="580"/>' +
      '<rect class="porte" x="470" y="590" width="90" height="20"/><rect class="porte" x="10" y="520" width="20" height="70"/>' +
      '<g class="z z-piste"><rect class="piste-sol" x="560" y="170" width="300" height="280" fill="url(#parquet)"/><rect class="piste-eclat" x="560" y="170" width="300" height="280"/></g>' +
      t +
      '<g class="z z-honneur"><rect class="honneur" x="130" y="50" width="280" height="42"/></g>' +
      '<g class="z z-micro"><rect class="micro" x="455" y="58" width="12" height="28" rx="6"/></g>' +
      '<g class="z z-enceintes"><circle class="son" cx="877" cy="157" r="80" fill="url(#gSon)"/><circle class="son" cx="877" cy="463" r="80" fill="url(#gSon)"/><rect class="enceinte" x="860" y="140" width="34" height="34"/><rect class="enceinte" x="860" y="446" width="34" height="34"/></g>' +
      '<g class="z z-lumieres">' + cones + '</g>' +
      '<g class="z z-cabine"><rect class="cabine" x="890" y="245" width="55" height="130"/></g>' +
      '</svg>';
  }
  function pageSalle() {
    return tetePage('salle', 'La salle', 'Le son, le micro,<br><em>la lumière</em>', 'Touchez le plan : voici où je m’installe et ce que je règle, pendant le dîner puis pendant le bal.', 'tp-salle') +
      '<section class="plan-s"><div class="bascule" role="group" aria-label="Moment de la soirée"><button type="button" class="actif" aria-pressed="true" data-mode="diner">Pendant le dîner</button><button type="button" aria-pressed="false" data-mode="bal">Pendant le bal</button></div>' +
      '<div class="plan-zone"><div class="plan mode-diner veille">' + planSvg() + PLAN.map(function (p) {
        return '<button type="button" class="point" data-z="' + p[0] + '" style="left:' + p[2] + '%;top:' + p[3] + '%"><span>' + p[1] + '</span></button>';
      }).join('') + '</div><div class="plan-liste" role="group" aria-label="Éléments du plan">' + PLAN.map(function (p) { return '<button type="button" data-z="' + p[0] + '">' + p[1] + '</button>'; }).join('') + '</div><aside class="plan-info" aria-live="polite"><p class="caps" id="planCaps">Pendant le dîner</p><h3 id="planT">' + PLAN[0][1] + '</h3><p id="planP">' + PLAN[0][4] + '</p>' +
      '<p class="plan-aide">Un plan type : le vôtre se dessine avec le lieu, au rendez-vous de préparation.</p></aside></div></section>' +
      '<section class="s-tech"><figure class="tech-fig coins voile">' + img('tech', '', 'Les lumières de la piste', '(max-width: 900px) 100vw, 40vw') + illus('tech') + '</figure><div class="tech-txt">' +
      '<p class="caps monte">Le matériel</p><h2 class="t2 monte">Ce que j’apporte,<br><em>ce qu’il faut sur place.</em></h2>' +
      '<dl class="fiche-t monte"><div><dt>La sono</dt><dd>' + ici('Ici, vos enceintes et leur puissance') + '</dd></div><div><dt>Les micros</dt><dd>' + ici('Ici, vos micros sans fil') + '</dd></div>' +
      '<div><dt>Les lumières</dt><dd>' + ici('Ici, vos projecteurs et effets') + '</dd></div><div><dt>La cabine</dt><dd>' + ici('Ici, votre installation') + '</dd></div></dl>' +
      '<p class="sur-place monte"><b>Sur place</b>, il suffit d’une prise près de la piste, d’un espace pour la cabine et d’un accès pour décharger. Le reste se prévoit avec le lieu, avant le jour.</p></div></section>';
  }

  /* ================= LES SOIRÉES ================= */
  function pageSoirees() {
    var com = (F.communes || []).filter(Boolean);
    var faq = [
      ['Combien de temps à l’avance faut-il réserver ?', 'Pour un samedi entre mai et septembre, le plus tôt possible : ce sont les premières dates prises, souvent un an avant. Pour un vendredi, un dimanche ou l’hiver, quelques mois suffisent souvent.'],
      ['Peut-on choisir les morceaux ?', 'Oui : vos incontournables, ceux à ne surtout pas passer, ' + (TL === 'mariage' ? 'celui de l’entrée et celui de l’ouverture du bal' : 'ceux des grands moments') + '. On en parle au rendez-vous de préparation, et le reste se joue en regardant la salle.'],
      ['Faites-vous aussi l’animation au micro ?', 'Le micro sert à annoncer, à donner la parole et à faire entrer tout le monde dans la soirée. Rien n’est imposé : vous décidez de ce qui se fait, et de ce qui ne se fait pas.'],
      ['Et si la soirée se prolonge ?', ici('Ici, vos conditions pour les heures en plus') + '.'],
      ['Quel est votre tarif ?', ici('Ici, vos tarifs') + ' : une formule, un prix de départ, ou simplement « sur devis ».'],
      ['Que faut-il prévoir sur place ?', 'Une prise près de la piste, un espace pour la cabine, un accès pour décharger. Le reste se prévoit avec le lieu.']
    ];
    return tetePage('soirees', 'Les soirées', SPES.slice(0, 2).map(function (s, i) { return i ? SPE[s][0].charAt(0).toLowerCase() + SPE[s][0].slice(1) : SPE[s][0]; }).join(',<br>') + (SPES[2] ? ',<br><em>' + SPE[SPES[2]][0].toLowerCase() + '</em>' : ''), null, null) +
      '<section class="volets n' + SPES.length + '">' + SPES.map(function (s, i) {
        var o = SPE[s];
        return '<article class="volet' + (i === 0 ? ' ouvert' : '') + '"><button type="button" class="volet-bt" aria-expanded="' + (i === 0) + '"><span class="volet-t">' + o[0] + '</span></button>' +
          '<div class="volet-ph">' + img('v-' + s, '', o[0], '(max-width: 760px) 100vw, 50vw') + '</div><div class="volet-ombre"></div>' +
          '<div class="volet-c"><h2>' + o[0] + '</h2><p>' + o[1] + '</p><ul>' + o[2].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' + illus('v-' + s) + '</article>';
      }).join('') + '</section>' +
      '<section class="s-faq"><div class="faq-tete"><p class="caps monte">Avant de réserver</p><h2 class="t2 monte">Les questions<br><em>qu’on me pose.</em></h2></div><div class="faq">' +
      faq.map(function (q) { return '<details class="monte"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>' +
      '<section class="s-zone"><p class="caps monte">Où je me déplace</p><p class="zone-v monte">' + e(VILLE) + (F.dans ? ' <em>' + e(F.dans) + '</em>' : '') + '</p>' +
      (com.length ? '<p class="zone-c monte">' + com.map(e).join(', ') + ', <em>et alentour</em></p>' : '<p class="zone-c monte">' + ici('Ici, les communes où vous vous déplacez') + '</p>') + '</section>';
  }

  /* ================= VOTRE SOIRÉE (composer) ================= */
  var TYPES = [['mariage', 'Un mariage'], ['anniversaire', 'Un anniversaire'], ['entreprise', 'Une soirée d’entreprise'], ['autre', 'Une autre soirée']];
  var ETAT = { type: GENRE === 'mariage' ? 'mariage' : (GENRE === 'evenement' ? 'anniversaire' : 'mariage'), moments: {}, date: '', lieu: '', invites: 120, prenoms: '', mot: '' };
  function pageCompo() {
    return tetePage('compo', 'Votre soirée', 'Composez-la,<br><em>je vous dis si je suis libre</em>', 'Gardez les moments que vous voulez et réglez l’ambiance de chacun. Votre programme s’écrit à côté, puis il part par SMS ou par mail, depuis votre téléphone.', null) +
      '<section class="compo"><form class="c-form" id="cForm" novalidate>' +
      '<fieldset class="c-bloc"><legend>Votre fête</legend><div class="c-types" role="radiogroup" aria-label="Votre fête">' + TYPES.map(function (t) {
        return '<button type="button" role="radio" data-type="' + t[0] + '" aria-checked="' + (t[0] === ETAT.type) + '">' + t[1] + '</button>';
      }).join('') + '</div></fieldset>' +
      '<fieldset class="c-bloc"><legend>Vos moments, et l’ambiance de chacun</legend><p class="c-aide">Du plus calme au plus festif.</p><div id="cMoments"></div></fieldset>' +
      '<fieldset class="c-bloc"><legend>La date</legend><label class="champ"><span>Le jour</span><input type="date" id="cDate" class="date-champ"></label><p class="avis" id="cAvis" aria-live="polite"></p></fieldset>' +
      '<fieldset class="c-bloc"><legend>Le lieu et les invités</legend><label class="champ"><span>Le lieu</span><input type="text" id="cLieu" placeholder="Le domaine, la salle, la commune" autocomplete="off"></label>' +
      '<label class="champ"><span>Les invités <output id="cInvO">environ cent vingt</output></span><input type="range" id="cInv" min="20" max="300" step="10" value="120"></label></fieldset>' +
      '<fieldset class="c-bloc"><legend>Vous</legend><label class="champ"><span id="cPrenomsL">Vos prénoms</span><input type="text" id="cPrenoms" placeholder="Camille et Sacha" autocomplete="off"></label>' +
      '<label class="champ"><span>Un mot (facultatif)</span><textarea id="cMot" rows="3" placeholder="Une envie, un morceau, une question"></textarea></label></fieldset></form>' +
      '<aside class="c-carton"><div class="carton imprime"><div class="carton-in"><p class="caps">Programme de la soirée</p><p class="ca-qui" id="caQui"></p><p class="ca-date" id="caDate"></p><p class="ca-lieu" id="caLieu"></p>' +
      '<ol class="ca-prog" id="caProg"></ol><p class="ca-inv" id="caInv"></p><p class="ca-sign">Musique, micro et lumière : ' + e(NOM) + '</p></div></div>' +
      '<div class="c-envoi">' + (MOBILE ? '<a class="bt or" id="envSms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt fil" id="envMail" href="#">Envoyer par mail</a>' : '') +
      (TEL ? '<a class="bt fil" href="' + TEL + '">Appeler, ' + e(NUM) + '</a>' : '') + (!MOBILE && !F.mail && !TEL ? '<p>' + ici('Ici, votre numéro et votre adresse mail') + '</p>' : '') +
      '<p class="note">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous le relisez, vous l’envoyez.</p></div></aside></section>';
  }
  function momentsType() { return DEROULES[ETAT.type === 'mariage' ? 'mariage' : 'soiree']; }
  function dessinerMoments() {
    var box = $('#cMoments');
    box.innerHTML = momentsType().map(function (o) {
      var st = ETAT.moments[o.id] || (ETAT.moments[o.id] = { on: true, a: o.a });
      return '<div class="c-m' + (st.on ? '' : ' eteint') + '" data-id="' + o.id + '"><label class="c-coche"><input type="checkbox"' + (st.on ? ' checked' : '') + '><span class="c-h">' + heureMoment(o, true) + '</span><span class="c-t">' + o.t + '</span></label>' +
        '<div class="c-amb"><input type="range" min="1" max="5" step="1" value="' + st.a + '" aria-label="Ambiance : ' + e(o.t) + '"' + (st.on ? '' : ' disabled') + ' style="--v:' + ((st.a - 1) / 4) + '"><output>' + AMB[st.a - 1] + '</output></div></div>';
    }).join('');
  }
  function message() {
    var d = lireDate(ETAT.date), qui = ETAT.prenoms.trim();
    var ouv = { mariage: 'Nous préparons notre mariage', anniversaire: 'Je prépare un anniversaire', entreprise: 'J’organise une soirée d’entreprise', autre: 'Je prépare une soirée' }[ETAT.type];
    var lst = momentsType().filter(function (o) { return ETAT.moments[o.id] && ETAT.moments[o.id].on; }).map(function (o) { return o.t.replace(/^L’|^Le |^La |^Les /, '').toLowerCase() + ' (' + AMB[ETAT.moments[o.id].a - 1].toLowerCase() + ')'; });
    var m = 'Bonjour' + (F.prenom ? ' ' + F.prenom : '') + ',\n' + ouv + (d ? ' le ' + dateCourte(d) : '') + (ETAT.lieu.trim() ? ' (' + ETAT.lieu.trim() + ')' : '') + ', environ ' + ETAT.invites + ' invités.\n';
    if (lst.length) m += (ETAT.type === 'mariage' ? 'Nos moments : ' : 'Les moments : ') + lst.join(', ') + '.\n';
    if (ETAT.mot.trim()) m += ETAT.mot.trim() + '\n';
    m += (d ? 'Êtes-vous libre à cette date ?' : 'Quelles sont vos disponibilités ?') + '\n' + (qui || '');
    return m.trim();
  }
  function majCarton() {
    var d = lireDate(ETAT.date), qui = ETAT.prenoms.trim();
    var nomType = { mariage: 'de votre mariage', anniversaire: 'de votre anniversaire', entreprise: 'de votre soirée d’entreprise', autre: 'de votre soirée' }[ETAT.type];
    $('#caQui').innerHTML = qui ? (ETAT.type === 'mariage' ? 'du mariage de ' : 'de la soirée de ') + '<em>' + e(qui) + '</em>' : nomType;
    $('#caDate').textContent = d ? 'Le ' + dateLettres(d) : 'À la date de votre choix';
    $('#caLieu').textContent = ETAT.lieu.trim();
    $('#caInv').textContent = 'Environ ' + lettres(ETAT.invites) + ' invités';
    var on = momentsType().filter(function (o) { return ETAT.moments[o.id] && ETAT.moments[o.id].on; });
    $('#caProg').innerHTML = on.length ? on.map(function (o) {
      return '<li><span class="ca-h">' + heureMoment(o, true) + '</span><span class="ca-t">' + o.t + '</span><span class="ca-a">' + AMB[ETAT.moments[o.id].a - 1] + '</span></li>';
    }).join('') : '<li class="ca-vide">Choisissez au moins un moment.</li>';
    var msg = message();
    var s = $('#envSms'); if (s) s.href = 'sms:' + telIntl(MOBILE) + '?&body=' + encodeURIComponent(msg);
    var ml = $('#envMail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de date, ' + nomType.replace(/^de votre /, '')) + '&body=' + encodeURIComponent(msg);
    var c = $('.c-carton .carton'); if (c) { c.classList.remove('imprime'); void c.offsetWidth; c.classList.add('imprime'); }
  }

  /* ================= PIED DE PAGE ================= */
  function pied() {
    var pages = TL === 'mariage' ? ['Les mariages de la saison', 'Les mots des mariés', 'La liste des morceaux à bannir', 'Les salles où je joue', 'Formules et tarifs', 'Le rendez-vous de préparation'] :
      ['Les soirées de la saison', 'Les mots de mes clients', 'Le blind test sur mesure', 'Les salles où je joue', 'Formules et tarifs', 'Le rendez-vous de préparation'];
    var contact = (TEL ? '<a href="' + TEL + '">' + e(NUM) + '</a>' : ici('Ici, votre numéro')) + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') +
      (F.instagram ? '<a href="https://www.instagram.com/' + e(F.instagram) + '" rel="noopener" target="_blank">Instagram</a>' : '') + (F.facebook ? '<a href="https://www.facebook.com/' + e(F.facebook) + '" rel="noopener" target="_blank">Facebook</a>' : '');
    return '<footer class="pied"><div class="pied-rideau velours" aria-hidden="true"></div><div class="pied-in">' +
      '<div class="pied-haut"><p class="caps">Le dernier morceau</p><p class="pied-nom">' + e(NOM) + '</p><p class="pied-met">' + e(LIEU_LIGNE) + '</p><p class="pied-contact">' + contact + '</p></div>' +
      '<div class="pied-pages"><p class="pied-t">Votre site peut avoir autant de pages <em>que vous le souhaitez.</em></p><p class="pied-ex">Par exemple :</p><ul>' + pages.map(function (p) { return '<li>' + p + '</li>'; }).join('') + '</ul></div>' +
      '<div class="pied-bas"><p class="credits">Photos d’illustration, à remplacer par les vôtres' + ((F.credits || []).length ? ' : ' + F.credits.map(e).join(', ') + ' (Pexels)' : '') + '.</p>' +
      (F.siret ? '<p class="credits">Siret ' + e(F.siret) + '</p>' : '') +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites pour les indépendants</small></span></a>' +
      '<p class="fin-msg">Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';
  }

  /* ================= MONTAGE ================= */
  var pagesHtml = { invitation: heros() + sMot() + sSix() + sFais() + sQui() + sMur() + sDate(), deroule: pageDeroule(), salle: pageSalle(), soirees: pageSoirees(), 'votre-soiree': pageCompo() };
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  B.insertAdjacentHTML('afterbegin',
    '<a class="saut" href="#contenu">Aller au contenu</a>' +
    '<header class="tete"><p class="apercu"><a class="kz-mini" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura">' + SCEAU + '</a><span>Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<div class="barre"><a class="marque" href="#invitation"><span class="marque-n">' + e(NOM) + '</span><span class="marque-m">' + e(METIER.replace(/^DJ et /, 'DJ, ')) + (VILLE ? ', ' + e(VILLE) : '') + '</span></a>' +
    '<nav class="menu" aria-label="Pages">' + nav + '</nav><a class="bt or bt-tete" href="#votre-soiree">Votre date</a>' +
    '<button type="button" class="burger" aria-expanded="false" aria-controls="menuTel"><span>Menu</span></button></div></header>' +
    '<nav class="menu-tel velours" id="menuTel" aria-label="Pages"><div class="menu-tel-in">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-p="' + p[0] + '"><em>' + p[2] + '</em>' + p[1] + '</a>'; }).join('') +
    (TEL ? '<a class="bt or" href="' + TEL + '">Appeler, ' + e(NUM) + '</a>' : '') + '</div></nav>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '" id="' + p[0] + '"' + (p[0] === 'invitation' ? '' : ' hidden') + '>' + pagesHtml[p[0]] + '</div>'; }).join('') + '</main>' +
    pied() +
    '<div class="rideau velours" aria-hidden="true"><div class="rideau-txt"><p class="rideau-sous"></p><p class="rideau-t"></p></div></div>');

  /* ---------- l'ouverture (07/12 : plus de volet Bonjour) : le rideau de la salle, fermé ; voir plus bas ---------- */
  if (H.classList.contains('ouverture')) {
    B.insertAdjacentHTML('beforeend', '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-rid ouv-g velours"><i class="ouv-gal ouv-gal-g"></i></div>' +
      '<div class="ouv-rid ouv-d velours"><i class="ouv-gal ouv-gal-d"></i></div><div class="lambrequin velours ouv-lamb"></div><div class="ouv-rampe"></div></div>');
  }

  /* ---------- défilement doux ---------- */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.3 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on('scroll', surDefil);
  } else window.addEventListener('scroll', surDefil, { passive: true });
  function hautTete() { return window.innerWidth < 900 ? 64 : 76; }
  function defilerVers(el, imm) {
    var y = el ? el.getBoundingClientRect().top + window.scrollY - hautTete() - 10 : 0;
    if (imm) window.scrollTo(0, Math.max(0, y));
    if (lenis) lenis.scrollTo(Math.max(0, y), { immediate: !!imm, force: true, duration: 1.3 }); else if (!imm) window.scrollTo(0, Math.max(0, y));
  }

  /* parallaxe : positions relevées au redimensionnement, jamais dans l'écouteur de défilement */
  var PARA = [], VH = window.innerHeight, tete = $('.tete'), ridG = null, ridD = null, hb = null, hbH = 1;
  function relever() {
    VH = window.innerHeight;
    var y = window.scrollY;
    PARA = $$('.page:not([hidden]) .para').map(function (el) { var r = el.parentNode.getBoundingClientRect(); return { el: el, top: r.top + y, h: r.height, v: +el.dataset.v || 0.08 }; });
    hb = $('.page:not([hidden]) .h-b'); ridG = hb && $('.rid-g', hb); ridD = hb && $('.rid-d', hb); hbH = hb ? hb.offsetHeight : 1;
    surDefil();
  }
  var dernier = -1;
  function surDefil() {
    var y = lenis ? lenis.scroll : window.scrollY;
    var bas = y > 40;
    if (bas !== (dernier > 40)) tete.classList.toggle('defile', bas);
    dernier = y;
    if (CALME) return;
    for (var i = 0; i < PARA.length; i++) {
      var p = PARA[i];
      if (p.top > y + VH + 200 || p.top + p.h < y - 200) continue;
      var t = ((y + VH / 2) - (p.top + p.h / 2)) * p.v;
      p.el.style.transform = 'translate3d(0,' + t.toFixed(1) + 'px,0)';
    }
    if (ridG) { var k = Math.min(1, y / hbH); ridG.style.transform = 'translate3d(' + (-k * 70).toFixed(1) + '%,0,0)'; ridD.style.transform = 'translate3d(' + (k * 70).toFixed(1) + '%,0,0)'; }
  }
  window.addEventListener('resize', function () { clearTimeout(relever.t); relever.t = setTimeout(relever, 150); });
  window.addEventListener('load', relever);

  /* apparitions, et animations sans fin mises en pause hors de l'écran */
  var vigie = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }); /* 10/12 : un peu plus haut dans l'écran */
  var veille = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); }); });
  function observer() { $$('.page:not([hidden]) .monte:not(.vu), .page:not([hidden]) .voile:not(.vu), .page:not([hidden]) .six-m:not(.vu)').forEach(function (el) { vigie.observe(el); }); }
  $$('.veille').forEach(function (el) { veille.observe(el); });

  /* ---------- pages : le rideau tombe, puis se relève ---------- */
  var rideau = $('.rideau'), courante = 'invitation', enCours = false;
  function lireAncre() {
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (!h || IDS.indexOf(h) >= 0) return [h || 'invitation', null];
    var el = D.getElementById(h);
    if (el) { var pg = el.closest('.page'); if (pg) return [pg.dataset.page, el]; }
    return ['invitation', null];
  }
  function montrer(id, cible) {
    $$('.page').forEach(function (p) { p.hidden = p.dataset.page !== id; });
    $$('[data-p]').forEach(function (a) { a.classList.toggle('actif', a.dataset.p === id); if (a.dataset.p === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id;
    if (lenis) lenis.resize();
    defilerVers(cible, true);
    relever(); observer();
    if (id === 'votre-soiree') majCarton();
  }
  function aller(id, cible) {
    fermerMenu();
    if (id === courante) { defilerVers(cible, false); return; }
    if (CALME || enCours) { montrer(id, cible); return; }
    enCours = true;
    var pg = PAGES[IDS.indexOf(id)];
    $('.rideau-t', rideau).textContent = pg[1];
    $('.rideau-sous', rideau).textContent = maj(pg[2]);
    rideau.classList.remove('leve'); rideau.classList.add('tombe');
    if (lenis) lenis.stop();
    setTimeout(function () {
      montrer(id, cible);
      setTimeout(function () { rideau.classList.remove('tombe'); rideau.classList.add('leve'); if (lenis) lenis.start(); enCours = false; }, 420);
    }, 820);
  }
  D.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1);
    if (!h) return;
    if (h === 'contenu') return;
    ev.preventDefault();
    if (location.hash !== '#' + h) history.pushState(null, '', '#' + h);
    var r = lireAncre(); aller(r[0], r[1]);
  });
  window.addEventListener('popstate', function () { var r = lireAncre(); aller(r[0], r[1]); });
  (function () { var r = lireAncre(); if (r[0] !== 'invitation' || r[1]) montrer(r[0], r[1]); else { $$('[data-p="invitation"]').forEach(function (a) { a.classList.add('actif'); }); observer(); } })();

  /* ================= L'OUVERTURE (07/12 : remplace le volet Bonjour) =================
     Le rideau de velours de la salle est fermé. Pendant que la page se prépare, la rampe s'allume au pied du rideau,
     le galon d'or se coud du milieu vers les bords, et le nom s'éclaire lettre à lettre, en or, à l'endroit exact
     où il sera dans l'accueil. Quand tout est prêt (polices et photo de l'accueil, 0,9 s au moins, 2,5 s au plus),
     le rideau se fronce et s'ouvre sur les côtés ; le nom pâlit jusqu'à sa vraie couleur sans bouger, et le reste de
     l'accueil entre. En disposition b, les deux pans s'arrêtent pile sur les rideaux de la scène.
     ?ouverture=x fige une image (0 à 1 : le chargement, 1 à 2 : l'ouverture). */
  var OUV = $('#ouv');
  (function () {
    var r = lireAncre();
    if (OUV && r[0] === 'invitation' && !r[1] && !CALME) ouvrir();
    else { if (OUV) OUV.parentNode.removeChild(OUV); H.classList.remove('ouverture'); H.classList.add('leve'); }
  })();

  function ouvrir() {
    var T_MIN = 900, T_MAX = 2500, T_TR = 1250;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    H.classList.add('leve', 'ouv-faite');
    if (lenis) lenis.stop();
    window.scrollTo(0, 0);
    var hr = $('.page[data-page="invitation"] .heros'), vrai = hr && $('.nom', hr);
    var G = $('.ouv-g', OUV), Dr = $('.ouv-d', OUV), rampe = $('.ouv-rampe', OUV), galG = $('.ouv-gal-g', OUV), galD = $('.ouv-gal-d', OUV);
    var vw = window.innerWidth, vh = window.innerHeight;
    function borne(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function lisse(a, b, x) { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); }
    function ease3(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    // les pans : en disposition b, ils finissent sur les rideaux de la scène (même largeur, même velours)
    var scene = DISP === 'b' && hr ? $('.rid-g', hr) : null, larg = scene ? scene.getBoundingClientRect().width : 0;
    var lamb = $('.ouv-lamb', OUV);
    if (scene && larg > 4) {
      var rs = scene.getBoundingClientRect();
      [G, Dr].forEach(function (p) { p.style.width = larg + 'px'; p.style.top = rs.top + 'px'; p.style.bottom = 'auto'; p.style.height = rs.height + 'px'; });
      lamb.style.top = hr.getBoundingClientRect().top + 'px';
      OUV.classList.add('ouv-scene');
    }
    var pleine = vw * 0.505;
    /* 10/12 : au téléphone, le rideau de scène est étroit ; étiré à scaleX(6 ou 7), le velours avait des plis énormes.
       Au-delà d'un rapport 2,5, les pans changent de largeur au lieu d'être étirés : les plis gardent leur taille. */
    var parLargeur = !!(scene && larg > 4 && pleine / larg > 2.5);
    function largeurPans(w) { G.style.width = Dr.style.width = w.toFixed(1) + 'px'; G.style.transform = Dr.style.transform = 'none'; }
    // le nom : un double du vrai, posé exactement sur lui
    var nom = null, L = [], cs = null;
    if (vrai) {
      var rc = vrai.getBoundingClientRect();
      cs = getComputedStyle(vrai);
      nom = vrai.cloneNode(true);
      nom.removeAttribute('id');
      nom.className = vrai.className + ' ouv-nom';
      ['fontFamily', 'fontWeight', 'fontSize', 'lineHeight', 'letterSpacing', 'textAlign', 'fontStyle'].forEach(function (k) { nom.style[k] = cs[k]; });
      nom.style.left = rc.left + 'px'; nom.style.top = rc.top + 'px'; nom.style.width = rc.width + 'px';
      OUV.appendChild(nom);
      L = $$('.l', nom);
      vrai.style.visibility = 'hidden';
    }
    var fin = cs ? cs.color : '';
    var ombreFin = cs && cs.textShadow !== 'none' ? cs.textShadow : '';
    var revele = false;
    function dessiner(p, k) {
      var n = L.length || 1;
      // la rampe et le galon avancent avec le chargement
      rampe.style.opacity = ((0.25 + 0.75 * lisse(0, 0.7, p)) * (k == null ? 1 : 1 - lisse(0.1, 0.6, k))).toFixed(3);
      var gal = lisse(0, 1, p);
      galG.style.transform = galD.style.transform = 'scaleX(' + gal.toFixed(4) + ')';
      // les lettres s'éclairent une à une
      L.forEach(function (l, i) {
        var s = lisse(i / n * 0.62, i / n * 0.62 + 0.38, p);
        l.style.opacity = s.toFixed(3);
        l.style.transform = 'translateY(' + ((1 - s) * 0.35).toFixed(3) + 'em)';
      });
      if (nom) {
        var c = k == null ? 0 : lisse(0.15, 0.85, k);
        nom.style.color = 'color-mix(in srgb, ' + fin + ' ' + Math.round(c * 100) + '%, var(--or2))';
        var lu = (1 - c);
        nom.style.textShadow = (ombreFin ? ombreFin + ', ' : '') + '0 0 ' + (0.5 * lu).toFixed(3) + 'em color-mix(in srgb, var(--or) ' + Math.round(55 * lu) + '%, transparent)';
      }
      if (k == null) {
        if (parLargeur) largeurPans(pleine);
        else G.style.transform = Dr.style.transform = OUV.classList.contains('ouv-scene') ? 'scaleX(' + (pleine / larg).toFixed(4) + ')' : 'none';
        return;
      }
      // l'ouverture : le velours se fronce vers les bords, puis s'efface sur les côtés
      if (OUV.classList.contains('ouv-scene')) {
        var u = ease3(k), sx = pleine / larg + (1 - pleine / larg) * u;
        if (parLargeur) largeurPans(pleine + (larg - pleine) * u); else
        G.style.transform = Dr.style.transform = 'scaleX(' + sx.toFixed(4) + ')';
      } else {
        var a = lisse(0, 0.58, k), b = ease3(lisse(0.45, 1, k));
        var sxx = 1 - 0.7 * a - 0.08 * b, tx = 102 * b;
        G.style.transform = 'translateX(' + (-tx).toFixed(2) + '%) scaleX(' + sxx.toFixed(4) + ')';
        Dr.style.transform = 'translateX(' + tx.toFixed(2) + '%) scaleX(' + sxx.toFixed(4) + ')';
        lamb.style.transform = 'translateY(' + (-115 * ease3(lisse(0.35, 0.95, k))).toFixed(2) + '%)';
      }
      OUV.style.setProperty('--gal', (1 - lisse(0.35, 0.8, k)).toFixed(3));
      if (k > 0.3 && !revele) { revele = true; H.classList.remove('ouverture'); }
    }
    function finir() {
      if (vrai) vrai.style.visibility = '';
      if (OUV.parentNode) OUV.parentNode.removeChild(OUV);
      H.classList.remove('ouverture');
      if (lenis) lenis.start();
      relever();
    }
    function attendre(max) {
      var l = [D.fonts && D.fonts.ready ? D.fonts.ready.catch(function () {}) : Promise.resolve()];
      var im = hr && $('img', hr);
      if (im) { try { im.loading = 'eager'; } catch (x) {} l.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); }
      return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
    }
    // le nom se recale si les polices arrivent après sa pose
    function recaler() {
      if (!nom || !vrai) return;
      var rc = vrai.getBoundingClientRect(), c2 = getComputedStyle(vrai);
      ['fontFamily', 'fontWeight', 'fontSize', 'lineHeight', 'letterSpacing'].forEach(function (k) { nom.style[k] = c2[k]; });
      nom.style.left = rc.left + 'px'; nom.style.top = rc.top + 'px'; nom.style.width = rc.width + 'px';
    }
    dessiner(0, null);
    if (fige != null) {
      attendre(6000).then(function () {
        recaler();
        if (fige <= 1) dessiner(fige, null);
        else dessiner(1, Math.min(1, fige - 1));
      });
      return;
    }
    var t0 = performance.now(), pret = false, tOuv = null;
    attendre(T_MAX).then(function () { pret = true; recaler(); });
    requestAnimationFrame(function image(now) {
      var t = now - t0, p = 1 - Math.pow(1 - borne(t / T_MIN), 2);
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : borne((t - tOuv) / T_TR);
      dessiner(tOuv == null ? p : 1, k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  }

  /* menu du téléphone */
  var burger = $('.burger'), mt = $('#menuTel');
  function fermerMenu() { if (!mt.classList.contains('ouvert')) return; mt.classList.remove('ouvert'); burger.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () {
    var o = !mt.classList.contains('ouvert');
    mt.classList.toggle('ouvert', o); burger.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  D.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- la date (accueil) ---------- */
  var dA = $('#dateAccueil');
  if (dA) dA.addEventListener('change', function () {
    ETAT.date = dA.value; var c = $('#cDate'); if (c) c.value = dA.value;
    $('#avisAccueil').textContent = avisDate(lireDate(dA.value)); $('#cAvis').textContent = avisDate(lireDate(dA.value));
  });

  /* ---------- le plan de la salle ---------- */
  var plan = $('.plan'), mode = 'diner', zone = 'cabine';
  function majPlan() {
    var p = PLAN.filter(function (x) { return x[0] === zone; })[0];
    $('#planCaps').textContent = mode === 'diner' ? 'Pendant le dîner' : 'Pendant le bal';
    $('#planT').textContent = p[1];
    $('#planP').textContent = (mode === 'bal' && p[5]) ? p[5] : p[4];
    $$('.point, .plan-liste button').forEach(function (b) { b.classList.toggle('actif', b.dataset.z === zone); b.setAttribute('aria-pressed', String(b.dataset.z === zone)); });
    plan.setAttribute('data-zone', zone);
    var info = $('.plan-info'); info.classList.remove('neuf'); void info.offsetWidth; info.classList.add('neuf');
  }
  if (plan) {
    $$('.point, .plan-liste button').forEach(function (b) { b.addEventListener('click', function () { zone = b.dataset.z; majPlan(); }); });
    $$('.bascule button').forEach(function (b) {
      b.addEventListener('click', function () {
        mode = b.dataset.mode;
        $$('.bascule button').forEach(function (x) { x.classList.toggle('actif', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        plan.classList.toggle('mode-bal', mode === 'bal'); plan.classList.toggle('mode-diner', mode === 'diner');
        if (mode === 'bal' && zone === 'honneur') zone = 'piste';
        majPlan();
      });
    });
    majPlan();
  }

  /* ---------- les volets des soirées ---------- */
  $$('.volet').forEach(function (v) {
    $('.volet-bt', v).addEventListener('click', function () {
      $$('.volet').forEach(function (x) { var o = x === v; x.classList.toggle('ouvert', o); $('.volet-bt', x).setAttribute('aria-expanded', String(o)); });
      setTimeout(relever, 700);
    });
  });
  $$('.faq details').forEach(function (d) { d.addEventListener('toggle', function () { if (lenis) setTimeout(function () { lenis.resize(); }, 50); }); });

  /* ---------- composer ---------- */
  var form = $('#cForm');
  if (form) {
    dessinerMoments();
    $$('.c-types button').forEach(function (b) {
      b.addEventListener('click', function () {
        ETAT.type = b.dataset.type;
        $$('.c-types button').forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
        $('#cPrenomsL').textContent = ETAT.type === 'mariage' ? 'Vos prénoms' : (ETAT.type === 'entreprise' ? 'Votre prénom et votre entreprise' : 'Votre prénom');
        $('#cPrenoms').placeholder = ETAT.type === 'mariage' ? 'Camille et Sacha' : (ETAT.type === 'entreprise' ? 'Sophie, pour l’atelier Dumas' : 'Sophie');
        dessinerMoments(); majCarton();
      });
    });
    $('#cMoments').addEventListener('change', function (ev) {
      var row = ev.target.closest('.c-m'); if (!row) return;
      var st = ETAT.moments[row.dataset.id];
      if (ev.target.type === 'checkbox') { st.on = ev.target.checked; row.classList.toggle('eteint', !st.on); $('input[type=range]', row).disabled = !st.on; }
      majCarton();
    });
    $('#cMoments').addEventListener('input', function (ev) {
      if (ev.target.type !== 'range') return;
      var row = ev.target.closest('.c-m'), st = ETAT.moments[row.dataset.id];
      st.a = +ev.target.value; $('output', row).textContent = AMB[st.a - 1]; ev.target.style.setProperty('--v', (st.a - 1) / 4);
      clearTimeout(majCarton.t); majCarton.t = setTimeout(majCarton, 120);
    });
    $('#cDate').addEventListener('change', function () { ETAT.date = this.value; if (dA) dA.value = this.value; $('#cAvis').textContent = avisDate(lireDate(this.value)); $('#avisAccueil').textContent = $('#cAvis').textContent; majCarton(); });
    $('#cLieu').addEventListener('input', function () { ETAT.lieu = this.value; clearTimeout(majCarton.t); majCarton.t = setTimeout(majCarton, 250); });
    $('#cInv').addEventListener('input', function () { ETAT.invites = +this.value; $('#cInvO').textContent = 'environ ' + lettres(ETAT.invites); this.style.setProperty('--v', (this.value - 20) / 280); clearTimeout(majCarton.t); majCarton.t = setTimeout(majCarton, 150); });
    $('#cInv').style.setProperty('--v', 100 / 280);
    $('#cPrenoms').addEventListener('input', function () { ETAT.prenoms = this.value; clearTimeout(majCarton.t); majCarton.t = setTimeout(majCarton, 250); });
    $('#cMot').addEventListener('input', function () { ETAT.mot = this.value; clearTimeout(majCarton.t); majCarton.t = setTimeout(majCarton, 300); });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); });
    majCarton();
  }

  /* pour le banc d'essai : remplir la demande d'exemple */
  window.exempleDemande = function () {
    var d = new Date(); d.setFullYear(d.getFullYear() + 1, 5, 1); while (d.getDay() !== 6) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7);
    var v = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    $('#cDate').value = v; $('#cDate').dispatchEvent(new Event('change'));
    $('#cLieu').value = 'Domaine des Tilleuls'; $('#cLieu').dispatchEvent(new Event('input'));
    $('#cPrenoms').value = ETAT.type === 'mariage' ? 'Camille et Sacha' : 'Sophie'; $('#cPrenoms').dispatchEvent(new Event('input'));
    var r = $$('#cMoments input[type=range]'); if (r[1]) { r[1].value = 3; r[1].dispatchEvent(new Event('input', { bubbles: true })); }
    var c = $$('#cMoments input[type=checkbox]'); if (c[2]) { c[2].checked = false; c[2].dispatchEvent(new Event('change', { bubbles: true })); }
    majCarton(); return message();
  };
})();

/* ===== Passe qualité du 10/12 =====
   1. Espaces insécables avant ? ! : ; » et après « : plus de ponctuation seule en début de ligne au téléphone.
   2. Questions (details / summary) : la hauteur glisse à l'ouverture comme à la fermeture, jamais d'à-coup. */
(function () {
  var D = document, R = / ([?!:;»])/g;
  function passe() {
    if (!D.body) return;
    var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n, l = [];
    while ((n = w.nextNode())) { if ((/ [?!:;»]|« /).test(n.nodeValue) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) l.push(n); }
    l.forEach(function (x) { x.nodeValue = x.nodeValue.replace(R, '\u00a0$1').replace(/« /g, '«\u00a0'); });
  }
  var prevu = 0;
  function plus() { if (!prevu) prevu = setTimeout(function () { prevu = 0; passe(); }, 250); }
  function go() { passe(); new MutationObserver(plus).observe(D.body, { childList: true, subtree: true, characterData: true }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', go); else go();

  D.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || ev.defaultPrevented) return;
    var d = s.parentNode;
    if (!d.animate || D.documentElement.classList.contains('calme')) return;
    ev.preventDefault();
    if (d._anim) { d._anim.cancel(); d._anim = null; }
    var ouvre = !d.open, h0 = d.getBoundingClientRect().height, h1;
    d.style.overflow = 'hidden';
    if (ouvre) { d.open = true; h1 = d.getBoundingClientRect().height; }
    else { d.open = false; h1 = d.getBoundingClientRect().height; d.open = true; }
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvre ? 520 : 420, easing: 'cubic-bezier(.3,.7,.2,1)' });
    d._anim = a;
    a.onfinish = function () { if (!ouvre) d.open = false; d.style.overflow = ''; d._anim = null; };
    a.oncancel = function () { d.style.overflow = ''; };
  });
})();
