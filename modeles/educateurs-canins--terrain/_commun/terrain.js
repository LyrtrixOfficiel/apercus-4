/* Famille « éducateurs canins », DA « Le terrain » (02/12/2026). Un seul script pour toutes les maquettes : il écrit la page
   à partir de window.FICHE (écrite par _outils/generer.py dans index.html), puis l'anime.
   Script classique (pas de module) pour que la page s'ouvre aussi depuis le disque.
   L'idée : « Le programme ». Le site est construit comme un programme d'entraînement sur un terrain : on coche ce qui coince,
   le parcours se dessine plot après plot, les séances s'écrivent, et le tout devient la demande envoyée par SMS ou mail.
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
  var nom = F.nom || 'Votre activité', metier = F.metier || 'Éducateur canin', ville = F.ville || '';
  var spec = F.specialites || [];
  var a = function (k) { return spec.indexOf(k) >= 0; };
  var fem = F.sexe === 'F' || /trice/i.test(metier);
  var comportement = /comportement/i.test(metier) || a('comportement');
  var seulComp = /comportement/i.test(metier) && !/duca/i.test(metier);
  var communes = F.communes || [];
  var aVille = (/^[AEIOUYÉÈÂÎ]/i.test(ville) ? 'à ' : 'à ') + ville;
  var tel = F.mobile || F.fixe || '';
  var telNum = tel.replace(/[^0-9+]/g, '');
  var telTxt = tel;
  var telLien = 'href="tel:' + e(telNum) + '"';
  var P = F.ph || {};
  var PRO = (F.photos || []).slice();
  var nPro = PRO.length;

  /* une photo : soit une clé Pexels (illustration), soit une photo du prospect {s, m} */
  function pex(k) { return k ? { s: '../_commun/photos/' + k + '.webp', m: '../_commun/photos/' + k + '-800.webp', pro: false } : null; }
  var proPris = 0;
  function prendre(defaut) { if (proPris < nPro) { var p = PRO[proPris++]; return { s: p.s, m: p.m, pro: true, l: p.l, h: p.h }; } return pex(defaut); }
  function img(o, alt, tailles, charge, cls) {
    if (!o) return '';
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + e(o.s) + '" srcset="' + e(o.m) + ' 800w, ' + e(o.s) + ' 1600w" sizes="' +
      (tailles || '(max-width: 900px) 100vw, 50vw') + '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function ici(t, s) { return '<span class="ici"><b>' + e(t) + '</b>' + (s ? '<small>' + e(s) + '</small>' : '') + '</span>'; }
  /* un titre « consigne » : chaque mot arrive dans sa fente */
  function consigne(t, tag, cls) {
    var mots = String(t).replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ').split(' ').map(function (m, i) { return '<span class="mo"><i style="--i:' + i + '">' + e(m) + '</i></span>'; }).join(' ');
    return '<' + (tag || 'h2') + ' class="consigne ' + (cls || '') + '">' + mots + '</' + (tag || 'h2') + '>';
  }
  function photo(o, alt, cls, tailles, charge, style) {
    return '<figure class="ph ' + (cls || '') + (o && o.pro ? ' pro' : '') + '"' + (style ? ' style="' + style + '"' : '') + '>' + img(o, alt, tailles, charge) + '<span class="ph-coupe" aria-hidden="true"></span></figure>';
  }
  function rep(t) { return '<p class="rep">' + t + '</p>'; }

  /* les photos par rôle (celles du prospect passent d'abord) */
  var PH = {};
  PH.heros0 = prendre((P.heros || [])[0]);
  PH.portrait = prendre(P.portrait);
  PH.programme = prendre(P.programme);
  PH.formules = prendre(P.formules);
  PH.contact = prendre(P.contact);
  PH.heros1 = prendre((P.heros || [])[1]);
  PH.heros2 = prendre((P.heros || [])[2]);
  PH.methode = pex(P.methode);
  PH.lieu = pex(P.lieu);

  /* ---------------- le Kazura ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', mot: 'Accueil', court: 'Accueil' },
    { id: 'programme', mot: 'Votre programme', court: 'Programme' },
    { id: 'formules', mot: 'Les formules', court: 'Formules' },
    { id: 'methode', mot: 'La méthode', court: 'Méthode' },
    { id: 'contact', mot: 'Contact', court: 'Contact' }
  ];
  function idx(i) { return (i < 9 ? '0' : '') + (i + 1); }

  /* ---------------- la saison, calculée avec la date du jour ---------------- */
  var auj = new Date();
  var forcee = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q);
  if (forcee) auj = new Date(+forcee[1], +forcee[2] - 1, +forcee[3], 12);
  var S = P.saison || {};
  var SAISONS = {
    noel: { ph: S.chiot, titre: 'Un chiot est arrivé à Noël ?', texte: 'Les premières semaines comptent double : propreté, mordillements, premières nuits, premières sorties. On s’y met tout de suite, en douceur, avant que les mauvaises habitudes s’installent.', coche: 'chiot' },
    avant: { ph: S.chiot, titre: 'Un chiot pour Noël ? Parlons-en avant.', texte: 'Quel chien pour votre famille, comment préparer la maison, que faire les premiers jours : une heure de conseils avant son arrivée évite bien des soucis après.', coche: 'chiot' },
    ado: { ph: S.ado, titre: 'Le chiot de Noël a bien grandi ?', texte: 'Vers cinq ou six mois, il n’écoute plus, il tire, il teste : c’est l’adolescence, et c’est normal. Le bon moment pour reprendre les bases.', coche: 'laisse' },
    printemps: { ph: S.rappel, titre: 'Les beaux jours, les grandes balades.', texte: 'Rappel, rencontres avec d’autres chiens, vélos, joggeurs : on prépare les sorties du printemps pour qu’elles restent un plaisir.', coche: 'rappel' },
    ete: { ph: S.vacances, titre: 'Les vacances avec lui.', texte: 'Voiture, terrasse, plage, camping, nouvelles têtes : quelques séances avant le départ, et tout le monde part plus tranquille.', coche: 'rappel' },
    rentree: { ph: S.seul, titre: 'La rentrée : il reste seul plus longtemps.', texte: 'Après un été ensemble, les journées vides sont dures pour lui. Aboiements, bêtises, pleurs : la solitude s’apprend, pas à pas.', coche: 'seul' }
  };
  var mois = auj.getMonth();
  var saison = SAISONS[mois === 11 || mois === 0 ? 'noel' : mois === 10 ? 'avant' : mois <= 2 ? 'ado' : mois <= 5 ? 'printemps' : mois <= 7 ? 'ete' : 'rentree'];
  var moisNom = auj.toLocaleDateString('fr-FR', { month: 'long' });

  /* ---------------- le programme : soucis et séances ---------------- */
  var SOUCIS = [
    ['laisse', 'Il tire en laisse', 'il tire en laisse'],
    ['rappel', 'Il ne revient pas', 'il ne revient pas quand je l’appelle'],
    ['aboie', 'Il aboie beaucoup', 'il aboie beaucoup'],
    ['saute', 'Il saute sur les gens', 'il saute sur les gens'],
    ['seul', 'Il supporte mal d’être seul', 'il supporte mal d’être seul'],
    ['peur', 'Il a peur', 'il a peur (bruits, inconnus, voiture)'],
    ['chiens', 'Il réagit aux autres chiens', 'il réagit aux autres chiens'],
    ['chiot', 'Un chiot arrive', 'c’est un chiot qui arrive ou vient d’arriver']
  ];
  var ETAPES = {
    bilan: ['La première rencontre', 'Rencontre', 'Je vous écoute, j’observe votre chien chez lui ou en promenade, et on fixe ensemble les priorités.', 'Un plan clair, et un premier exercice à faire dès le soir.'],
    chiot: ['Les bases du chiot', 'Chiot', 'Propreté, mordillements, manipulations, premières rencontres, son prénom.', 'Une routine simple pour les journées et les nuits.'],
    laisse: ['La marche en laisse', 'Laisse', 'Laisse détendue, arrêts, changements de direction, croisements sur le trottoir.', 'Une façon de tenir la laisse, et un exercice court pour chaque sortie.'],
    rappel: ['Le rappel', 'Rappel', 'D’abord en longe et au calme, puis de plus en plus loin, avec des distractions.', 'Un mot de rappel qui veut vraiment dire quelque chose, et une longe bien réglée.'],
    aboie: ['Le calme', 'Calme', 'Comprendre ce qui déclenche les aboiements, et lui apprendre quoi faire à la place.', 'Les situations à éviter pour l’instant, et une routine pour retrouver le calme.'],
    saute: ['L’accueil sans sauter', 'Accueil', 'Saluer les invités les quatre pattes au sol : c’est le calme qui attire les caresses.', 'La consigne à donner à toute la famille, la même pour tous.'],
    seul: ['Rester seul', 'Seul', 'Des absences courtes et préparées, allongées pas à pas, sans drame au départ ni au retour.', 'Un plan de départs et de retours, semaine après semaine.'],
    peur: ['La confiance', 'Confiance', 'Bruits, inconnus, voiture : découvrir à son rythme, sans jamais le forcer.', 'Ses signes de stress à repérer, et la bonne distance pour avancer.'],
    chiens: ['Croiser les autres chiens', 'Croiser', 'Travailler à bonne distance, puis réduire l’écart, en promenade réelle.', 'Des trajets choisis et une conduite à tenir à chaque croisement.'],
    point: ['Le point, en autonomie', 'Autonomie', 'On refait tout ensemble dans votre vraie vie : la rue, le parc, la maison.', 'Votre programme pour continuer seuls, et la porte ouverte si ça coince.']
  };
  var ORDRE = ['chiot', 'laisse', 'rappel', 'saute', 'aboie', 'chiens', 'peur', 'seul'];
  var coches = {};
  var rappelM = 10, rappelTouche = false;

  /* ---------------- les formules (spécialités) ---------------- */
  var FORMULES = {
    bilan: ['La première rencontre', 'On fait connaissance : je vous écoute, j’observe votre chien, et on décide ensemble par où commencer.'],
    education: ['Séances individuelles', 'Marche en laisse, rappel, rester calme, rester seul : les bases, une par une, avec vous et rien que vous.'],
    domicile: ['À domicile', 'Les séances chez vous, dans votre rue, sur votre promenade : là où les vrais soucis se passent.'],
    chiot: ['L’école du chiot', 'Dès son arrivée : propreté, mordillements, premières sorties, premières rencontres. Les bonnes habitudes se prennent tôt.'],
    comportement: ['Le bilan comportemental', 'Peur, aboiements, destructions, réactions en laisse : on cherche d’abord à comprendre pourquoi, puis on change les choses pas à pas.'],
    collectif: ['Cours collectifs', 'Travailler au milieu des autres chiens et des autres maîtres : la meilleure école de la concentration.'],
    balade: ['Balades éducatives', 'En petit groupe, dans la nature : on croise, on rappelle, on se détend. L’éducation en vrai, hors du salon.'],
    agility: ['Agility', 'Sauts, tunnel, slalom : une activité qui dépense la tête autant que les pattes, et qui renforce votre complicité.'],
    categorise: ['Chiens de catégorie', 'La formation que la loi demande aux maîtres de chiens de 1re et 2e catégorie, puis un suivi sérieux.'],
    'visite-pre-adoption': ['Avant l’adoption', 'Quel chien pour votre vie, comment préparer la maison, que faire les premiers jours : des conseils avant de vous engager.']
  };
  var lesFormules = ['bilan'].concat(spec.length ? spec : (seulComp ? ['comportement', 'education', 'chiot'] : ['education', 'chiot', 'comportement'])).filter(function (k, i, t) { return FORMULES[k] && t.indexOf(k) === i; });

  /* =====================================================================================================
     ACCUEIL
     ===================================================================================================== */
  var sousTitre = seulComp ? 'Peurs, aboiements, réactions en laisse, destructions : on comprend pourquoi, puis on change les choses, pas à pas.'
    : 'Chiot qui arrive, chien qui tire, qui aboie ou ne revient pas : un programme clair, séance après séance.';
  var lieuCourt = F.terrain ? 'Sur terrain' : a('domicile') ? 'À domicile' : 'Sur rendez-vous';
  var stats = [
    ['Où', lieuCourt],
    ['Secteur', ville + (communes.length ? ' + ' + communes.length + ' communes' : ' et alentours')],
    ['Pour', a('chiot') ? 'Chiots et adultes' : seulComp ? 'Chiens en difficulté' : 'Tous les chiens']
  ];
  var lgNom = nom.length > 20 ? ' tres-long' : nom.length > 13 ? ' long' : '';
  var herosPhotos = [PH.heros0, PH.heros1, PH.heros2].filter(Boolean);
  function cuts(cls) {
    return '<div class="cuts ' + (cls || '') + '" data-cuts>' + herosPhotos.map(function (o, i) {
      return '<figure class="cut' + (i === 0 ? ' on' : '') + (o.pro ? ' pro' : '') + '">' + img(o, i === 0 ? 'Un chien sur le terrain' : '', '(max-width: 900px) 100vw, 60vw', i === 0 ? 'eager' : 'lazy') + '</figure>';
    }).join('') + '<span class="cut-barre" aria-hidden="true"></span>' +
      '<p class="cut-compte" aria-hidden="true"><b>01</b><span>/ 0' + herosPhotos.length + '</span></p></div>';
  }
  var herosTexte = '<div class="h-t1">' +
    '<p class="kick">' + e(comportement ? 'Éducation et comportement canin' : 'Éducation canine') + '<span>' + e(ville + (F.dep ? ', ' + F.dep : '')) + '</span></p>' +
    '<h1 class="h-nom' + lgNom + '"><span class="h-nom-in">' + e(nom) + '</span></h1>' +
    '<p class="h-metier"><span>' + e(metier) + ' ' + e(aVille) + '</span></p></div><div class="h-t2">' +
    '<p class="h-sous">' + e(sousTitre) + '</p>' +
    '<div class="actions"><a class="bt plein" href="#programme">Construire son programme</a>' + (tel ? '<a class="bt" ' + telLien + '>' + e(telTxt) + '</a>' : '<a class="bt" href="#contact">Écrire</a>') + '</div></div>';
  var herosStats = '<ul class="h-stats">' + stats.map(function (s, i) { return '<li style="--i:' + i + '"><small>' + e(s[0]) + '</small><b>' + e(s[1]) + '</b></li>'; }).join('') + '</ul>';
  var heros = '<section class="heros"><div class="h-cadre">' +
    '<div class="h-photo">' + cuts() + '</div>' +
    '<div class="h-texte">' + herosTexte + '</div>' + herosStats +
    '<span class="h-marque m1" aria-hidden="true"></span><span class="h-marque m2" aria-hidden="true"></span>' +
    '</div></section>';

  var PQ = P.pourqui || {};
  var pourqui = [
    ['laisse', 'Il tire en laisse', 'Laisse détendue, balades tranquilles.', PQ.laisse],
    ['rappel', 'Il ne revient pas', 'Un rappel fiable, même au parc.', PQ.rappel],
    ['chiot', 'Un chiot arrive', 'Les bonnes habitudes dès le premier jour.', PQ.chiot],
    ['peur', 'Il a peur de tout', 'La confiance, à son rythme.', PQ.peur]
  ];
  var blocPourqui = '<section class="bloc pourqui"><div class="large">' +
    '<div class="tete-bloc">' + rep('01 / Pour qui') + consigne('Il tire, il fuit, il aboie ? On commence là.') +
    '<p class="chapo rv">Touchez ce qui ressemble à votre chien : son programme s’ouvre, déjà coché.</p></div>' +
    '<div class="pq-grille">' + pourqui.map(function (p, i) {
      return '<a class="pq rv" href="#programme" data-coche="' + p[0] + '" style="--i:' + i + '">' + photo(pex(p[3]), '', 'pq-ph', '(max-width: 700px) 50vw, 25vw') +
        '<span class="pq-txt"><small>' + idx(i) + '</small><b>' + e(p[1]) + '</b><span>' + e(p[2]) + '</span><i class="fleche" aria-hidden="true">→</i></span></a>';
    }).join('') + '</div><p class="mention rv">Photos d’illustration, à remplacer par les vôtres.</p></div></section>';

  var c0 = P.consignes || [];
  var manifeste = '<section class="bloc manifeste contre"><div class="large mf-g">' +
    '<div class="mf-t">' + rep('02 / Le principe') + consigne('Le chien apprend. Le maître s’entraîne.', 'h2', 'geant') +
    '<p class="chapo rv">Une séance s’adresse à vous autant qu’à lui : je montre, vous refaites, on ajuste. Entre deux séances, quelques minutes par jour suffisent.</p>' +
    '<a class="bt plein rv" href="#methode">La méthode</a></div>' +
    photo(pex(c0[0]), 'Une main tend une friandise à un chien attentif', 'mf-ph', '(max-width: 900px) 100vw, 40vw') + '</div></section>';

  var blocSaison = '<section class="bloc saison"><div class="sa-g">' + photo(pex(saison.ph), '', 'sa-ph', '(max-width: 900px) 100vw, 60vw') +
    '<div class="sa-t accent-fond"><p class="rep">03 / En ' + e(moisNom) + '</p>' + consigne(saison.titre) + '<p class="chapo rv">' + e(saison.texte) + '</p>' +
    '<a class="bt fonce rv" href="#programme" data-coche="' + saison.coche + '">Voir son programme</a><small class="sa-note">Ce bloc change tout seul au fil de l’année.</small></div></div></section>';

  var lignesSecteur = [ville].concat(communes.slice(0, 7));
  var secteur = '<section class="bloc secteur"><div class="large se-g"><div class="se-t">' + rep('04 / Le secteur') + consigne('Le terrain de jeu.') +
    '<p class="chapo rv">' + (F.terrain ? e(F.terrain) + ', et chez vous quand il le faut : ' : 'Les séances se passent au plus près de sa vraie vie : ') + 'votre rue, votre parc, votre promenade habituelle.</p></div>' +
    '<ol class="se-liste">' + lignesSecteur.map(function (c, i) { return '<li class="rv" style="--i:' + i + '"><small>' + idx(i) + '</small><b>' + e(c) + '</b></li>'; }).join('') +
    (communes.length ? '<li class="rv et" style="--i:' + lignesSecteur.length + '"><small>+</small><b>et autour</b></li>' :
      '<li class="rv vide" style="--i:1"><small>02</small>' + ici('Ici, vos communes', 'celles où vous vous déplacez') + '</li>') + '</ol>' +
    photo(pex(P.secteur), 'Un chien en laisse dans la rue', 'se-ph', '(max-width: 900px) 100vw, 30vw') + '</div></section>';

  var galerie = '';
  if (nPro >= 3) {
    galerie = '<section class="bloc galerie contre"><div class="large"><div class="tete-bloc">' + rep('Sur le terrain') + consigne('Les séances, en vrai.') + '</div>' +
      '<div class="ga-grille">' + PRO.slice(0, 15).map(function (p, i) {
        var o = { s: p.s, m: p.m, pro: true };
        return photo(o, 'Une séance de ' + nom, 'ga-ph', '(max-width: 700px) 100vw, 40vw', 'lazy', '--r:' + ((p.l || 3) / (p.h || 2)).toFixed(3));
      }).join('') + '</div></div></section>';
  }

  var appel = '<section class="bloc appel accent-fond"><div class="large ap-g">' + consigne('Cochez ce qui coince. Le programme se dessine.', 'h2', 'geant') +
    '<a class="bt fonce gros rv" href="#programme">Construire son programme</a></div></section>';

  var accueil = heros + blocPourqui + manifeste + galerie + blocSaison + secteur + appel;

  /* =====================================================================================================
     PROGRAMME : le tableau de progression
     ===================================================================================================== */
  function enTete(i, titre, sous, o, cls) {
    return '<section class="entete contre ' + (cls || '') + '"><div class="et-g">' + photo(o, '', 'et-ph', '100vw', 'eager') +
      '<div class="et-t"><p class="rep">' + idx(i) + ' / ' + e(PAGES[i].mot) + '</p>' + consigne(titre, 'h1', 'geant') + '<p class="chapo rv">' + e(sous) + '</p></div></div></section>';
  }
  var tableau = '<section class="bloc tableau" id="tableau"><div class="large tb-g">' +
    '<div class="tb-gauche"><p class="rep">Ce qui coince</p><h2 class="tb-titre">Cochez ce qui ressemble à votre chien.</h2>' +
    '<div class="tb-soucis" role="group" aria-label="Ce qui coince">' + SOUCIS.map(function (s, i) {
      return '<button type="button" class="souci" data-souci="' + s[0] + '" aria-pressed="false" style="--i:' + i + '"><span class="case" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12.5l5 5L20 6.5"/></svg></span><b>' + e(s[1]) + '</b></button>';
    }).join('') + '</div>' +
    '<p class="tb-note">Un exemple pour se faire une idée : le vrai programme, et le nombre de séances, se décident ensemble après la première rencontre.</p></div>' +
    '<div class="tb-droite"><div class="tableau-aff" aria-live="polite"><div class="ta"><small>Séances</small><b id="ta-s">05</b></div><div class="ta"><small>Objectifs</small><b id="ta-o">00</b></div>' +
    '<div class="ta large-ta"><small>Statut</small><b id="ta-st">Exemple</b></div></div>' +
    '<div class="terrain" id="terrain"><svg viewBox="0 0 1000 560" id="terrain-svg" role="img" aria-label="Le parcours du programme, plot après plot"></svg></div>' +
    '<div class="actions"><a class="bt plein gros" href="#contact" id="tb-envoi">Envoyer ce programme</a><button type="button" class="bt" id="tb-zero">Tout décocher</button></div></div>' +
    '</div></section>';
  var seances = '<section class="bloc seances contre"><div class="large"><div class="tete-bloc">' + rep('Séance par séance') + consigne('Ce qu’on travaille. Ce que vous emportez.') +
    '<p class="chapo rv" id="sc-chapo">Le programme d’exemple. Cochez ce qui coince plus haut : il change tout de suite.</p></div><ol class="sc-liste" id="sc-liste"></ol></div></section>';
  var programme = enTete(1, 'On trace la route.', 'Cochez ce qui coince avec votre chien : le parcours se dessine sur le terrain, séance après séance, et devient votre demande.', PH.programme) + tableau + seances;

  /* =====================================================================================================
     FORMULES : les couloirs
     ===================================================================================================== */
  var couloirs = '<section class="bloc couloirs"><div class="large"><div class="tete-bloc">' + rep('Les couloirs') + consigne('Chaque formule, son couloir.') +
    '<p class="chapo rv">Voici ce qu’on peut faire ensemble. Les tarifs s’affichent à l’arrivée de chaque couloir, clairs, sans surprise.</p></div>' +
    '<ol class="co-liste">' + lesFormules.map(function (k, i) {
      var f = FORMULES[k];
      return '<li class="couloir rv" style="--i:' + i + '"><span class="co-num">' + (i + 1) + '</span><div class="co-t"><h3>' + e(f[0]) + '</h3><p>' + e(f[1]) + '</p></div>' +
        '<span class="co-arrivee">' + ici('Ici, votre tarif') + '</span><span class="co-coureur" aria-hidden="true"></span></li>';
    }).join('') + '</ol></div></section>';
  var TEMPS = [['On parle', 'Son âge, ses journées, ce qui coince, ce que vous avez déjà essayé.', 22], ['On travaille', 'Je montre, vous refaites, on ajuste. Dehors dès que possible.', 56], ['Vous repartez avec', 'Un exercice clair à refaire chaque jour, quelques minutes.', 22]];
  var uneSeance = '<section class="bloc une-seance contre"><div class="large"><div class="tete-bloc">' + rep('Une séance, concrètement') + consigne('Trois temps, un exercice.') + '</div>' +
    '<div class="intervalles" id="intervalles">' + TEMPS.map(function (t, i) {
      return '<div class="iv" style="--p:' + t[2] + ';--i:' + i + '"><span class="iv-barre"><i></i></span><small>' + idx(i) + '</small><h3>' + e(t[0]) + '</h3><p>' + e(t[1]) + '</p></div>';
    }).join('') + '</div></div></section>';
  var lieu = '<section class="bloc lieu"><div class="large li-g">' + photo(PH.lieu, '', 'li-ph', '(max-width: 900px) 100vw, 50vw') +
    '<div class="li-t">' + rep('Le lieu') + consigne(F.terrain ? 'Sur le terrain, puis dans la vraie vie.' : 'Chez vous, dans la vraie vie.') +
    '<p class="chapo rv">' + (F.terrain ? e(F.terrain) + ' pour poser les bases au calme, puis votre rue, votre parc et votre promenade pour que ça tienne partout.'
      : 'Votre salon, votre rue, votre promenade habituelle : c’est là que les choses se passent vraiment, et là qu’elles changent.') + '</p>' +
    '<ul class="li-infos rv"><li><small>Lieu</small>' + (F.terrain ? '<b>' + e(F.terrain) + '</b>' : ici('Ici, domicile, terrain ou parc')) + '</li><li><small>Jours</small>' + ici('Ici, vos jours et vos horaires') + '</li></ul></div></div></section>';
  var extra = '';
  if (a('agility')) extra += '<section class="bloc agility contre"><div class="large ag-g"><div>' + rep('Agility') + consigne('Sauter, ramper, slalomer.', 'h2', 'geant') +
    '<p class="chapo rv">Une activité qui dépense la tête autant que les pattes : chaque obstacle se franchit ensemble, à la voix et au geste.</p></div>' + photo(pex(P.agility), 'Un chien en plein parcours d’agility', 'ag-ph', '(max-width: 900px) 100vw, 50vw') + '</div></section>';
  if (a('categorise')) extra += '<section class="bloc categorie accent-fond"><div class="large ca-g"><div>' + rep('Chiens de 1re et 2e catégorie') + consigne('La formation, sans stress.') +
    '<p class="chapo rv">La loi demande aux maîtres une formation avant le permis de détention. On la fait ensemble, sérieusement, et sans jugement.</p>' + ici('Ici, vos agréments', 'le cas échéant, tels qu’ils figurent sur vos documents') + '</div>' +
    '<p class="ca-repere rv" aria-hidden="true"><span>1<sup>re</sup></span><span>2<sup>e</sup></span></p></div></section>';
  var FAQ = [
    ['À partir de quel âge ?', 'Dès son arrivée à la maison, vers deux mois. Et il n’y a pas d’âge limite : un chien adulte ou âgé apprend très bien, il lui faut parfois un peu plus de temps.'],
    ['Combien de séances faut-il ?', 'Cela dépend du chien, de ce qui coince et de ce que vous refaites entre deux rendez-vous. On fait le point ensemble dès la première rencontre.'],
    ['Où se passent les séances ?', F.terrain ? F.terrain + ', et chez vous ou en promenade quand c’est là que ça coince.' : 'Chez vous, dans votre quartier, sur vos trajets de promenade : là où les choses se passent vraiment.'],
    ['Toute la famille peut venir ?', 'C’est même mieux. Un chien progresse vite quand tout le monde lui demande la même chose, avec les mêmes mots.'],
    ['Que faut-il préparer ?', 'Sa laisse, son collier ou son harnais, et ce qu’il aime le plus manger ou mordiller. Le reste, on le voit ensemble.'],
    ['Il vient d’un refuge, est-ce trop tard ?', 'Non. On part de son histoire et on avance à son rythme. Les progrès sont parfois plus lents, ils n’en sont que plus beaux.']
  ];
  var faq = '<section class="bloc faq"><div class="large fq-g"><div>' + rep('Au bord du terrain') + consigne('Les questions qu’on me pose.') + '</div><div class="fq-liste">' +
    FAQ.map(function (q, i) {
      return '<div class="q rv" style="--i:' + i + '"><h3><button type="button" aria-expanded="false" aria-controls="fq-' + i + '"><small>' + idx(i) + '</small><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></button></h3>' +
        '<div class="rep-q" id="fq-' + i + '"><div><p>' + e(q[1]) + '</p></div></div></div>';
    }).join('') + '</div></div></section>';
  var formules = enTete(2, 'Plusieurs façons d’avancer.', 'À la séance, en groupe, chez vous ou sur le terrain : une formule par besoin, et un programme qui les relie.', PH.formules, 'et-inv') + couloirs + uneSeance + lieu + extra + faq;

  /* =====================================================================================================
     MÉTHODE : consignes, fiche, jeu du rappel
     ===================================================================================================== */
  var CONSIGNES = [
    ['Peu, mais tous les jours.', 'Un chien apprend par petites répétitions. Mieux vaut cinq minutes chaque jour qu’une heure le dimanche.'],
    ['On part de lui.', 'Son âge, son caractère, son histoire, votre quotidien : pas de programme tout fait.'],
    ['Le maître s’entraîne aussi.', 'Je montre, vous refaites, on ajuste. Vous repartez toujours avec un exercice clair.']
  ];
  if (F.methode === 'positive') CONSIGNES.push(['On récompense ce qu’on veut revoir.', 'Une friandise, un jeu, une caresse au bon moment : il refait volontiers ce qui lui réussit. Sans cri ni contrainte.']);
  var consignes = '<section class="bloc consignes"><div class="large">' + CONSIGNES.map(function (c, i) {
    return '<div class="cs rv' + (i % 2 ? ' inv' : '') + (c0[i] ? '' : ' sans-ph') + '"><span class="cs-num">' + idx(i) + '</span><div class="cs-t">' + consigne(c[0], 'h2', 'geant') + '<p class="chapo">' + e(c[1]) + '</p></div>' +
      (c0[i] ? photo(pex(c0[i]), '', 'cs-ph', '(max-width: 900px) 60vw, 26vw') : '') + '</div>';
  }).join('') + (F.methode === 'positive' ? '' : '<div class="cs rv vide sans-ph"><span class="cs-num">' + idx(CONSIGNES.length) + '</span><div class="cs-t">' + ici('Ici, votre méthode', 'votre façon de travailler, en une phrase, avec vos mots') + '</div></div>') +
    '</div></section>';
  var fiche = [
    ['Nom', '<b>' + e(nom) + '</b>'],
    ['Métier', '<b>' + e(metier) + '</b>'],
    ['Secteur', '<b>' + e(ville + (F.dans ? ', ' + F.dans : '')) + '</b>'],
    ['Depuis', F.creation ? '<b>' + e(F.creation) + '</b>' : ici('Ici, votre année de création')],
    ['Formations', ici('Ici, vos diplômes et formations')],
    ['Méthode', F.methode === 'positive' ? '<b>Positive : on récompense</b>' : ici('Ici, votre méthode')]
  ];
  var qui = '<section class="bloc qui contre"><div class="large qu-g"><div class="qu-ph-w">' + photo(PH.portrait, PH.portrait && PH.portrait.pro ? nom + ' en séance' : '', 'qu-ph', '(max-width: 900px) 100vw, 40vw') +
    (PH.portrait && PH.portrait.pro ? '' : '<p class="pastille"><b>Ici, votre photo</b><span>avec votre chien, en pleine séance</span></p>') + '</div>' +
    '<div class="qu-t">' + rep('Qui vous accompagne') + consigne(F.prenom ? F.prenom + ', ' + metier.toLowerCase() + '.' : nom + '.') +
    (F.description ? '<blockquote class="rv">« ' + e(F.description) + ' »</blockquote>' : '<div class="rv qu-vide">' + ici('Ici, votre histoire', 'pourquoi ce métier, ce qui vous plaît dans une séance, en quelques lignes') + '</div>') +
    '<dl class="fiche rv">' + fiche.map(function (f) { return '<div><dt>' + e(f[0]) + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl></div></div></section>';
  var graduations = '';
  for (var g = 0; g <= 50; g += 5) graduations += '<span style="--x:' + (g * 2) + '%"><i></i><b>' + g + '</b></span>';
  var jeuRappel = '<section class="bloc rappel" id="rappel"><div class="large">' +
    '<div class="tete-bloc">' + rep('Le test du rappel') + consigne('Jusqu’où revient-il ?') +
    '<p class="chapo rv">Faites glisser le plot : à quelle distance votre chien revient-il encore quand vous l’appelez ? La réponse part avec votre demande.</p></div>' +
    '<div class="rp-g"><div class="rp-vue"><div class="rp-zoom" id="rp-zoom">' + img(pex(P.rappel), 'Un chien accourt vers l’objectif, en pleine course', '(max-width: 900px) 100vw, 60vw') + '</div>' +
    '<p class="rp-distance" aria-hidden="true"><b id="rp-m">10</b><span>m</span></p></div>' +
    '<div class="rp-cote"><p class="rp-verdict" id="rp-verdict" aria-live="polite"></p><p class="rp-suite" id="rp-suite"></p>' +
    '<a class="bt plein rv" href="#contact">Le noter dans ma demande</a></div></div>' +
    '<div class="rp-piste"><div class="rp-grad" aria-hidden="true">' + graduations + '</div>' +
    '<input type="range" id="rp-range" min="0" max="50" step="1" value="10" aria-label="Distance à laquelle votre chien revient, en mètres">' +
    '<p class="rp-bouts" aria-hidden="true"><span>Vous</span><span>50 m</span></p></div></div></section>';
  var francs = '<section class="bloc francs accent-fond"><div class="large fr-g">' + rep('Soyons francs') + consigne('Pas de baguette magique.', 'h2', 'geant') +
    '<p class="chapo rv">Aucun éducateur sérieux ne promet un résultat. Ce que vous trouverez ici : une explication claire, des exercices simples, un regard extérieur. Le reste se joue entre vous deux, quelques minutes par jour.</p></div></section>';
  var methode = enTete(3, 'Simple. Répété. Dehors.', 'Des consignes simples, répétées souvent, dans la vraie vie de votre chien. Et un maître qui sait quoi faire.', PH.methode, 'et-plein') + consignes + qui + jeuRappel + francs;

  /* =====================================================================================================
     CONTACT : la fiche d'inscription
     ===================================================================================================== */
  var AGES = [['chiot', 'un chiot'], ['jeune', 'un jeune chien'], ['adulte', 'un adulte'], ['senior', 'un senior']];
  var reseaux = (F.instagram ? '<a class="bt" href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') +
    (F.facebook ? '<a class="bt" href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '');
  var contact = '<section class="entete contre ct-entete"><div class="et-g">' + photo(PH.contact, '', 'et-ph', '100vw') +
    '<div class="et-t"><p class="rep">05 / Contact</p>' + consigne('On commence quand ?', 'h1', 'geant') +
    '<p class="ct-tel rv">' + (tel ? '<a ' + telLien + '>' + e(telTxt) + '</a>' : ici('Ici, votre numéro')) + '</p>' +
    '<p class="chapo rv">' + e(metier) + ' ' + e(aVille) + (F.dans ? ', ' + e(F.dans) : '') + '.</p></div></div></section>' +
    '<section class="bloc inscription"><div class="large in-g">' +
    '<form class="compose" id="compose" onsubmit="return false" autocomplete="off"><div class="tete-bloc">' + rep('La fiche d’inscription') + consigne('Parlez-moi de lui.') + '</div>' +
    '<label class="champ rv"><small>Son nom</small><input id="c-nom" type="text" maxlength="18" placeholder="Il s’appelle..." autocapitalize="words"></label>' +
    '<div class="champ rv" role="group" aria-label="Son âge"><small>C’est</small><div class="puces">' + AGES.map(function (g) { return '<button type="button" class="puce" data-age="' + g[0] + '" aria-pressed="false">' + e(g[1]) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ rv" role="group" aria-label="Ce qui coince"><small>Ce qui coince <a href="#programme" class="lien-prog">(le programme)</a></small><div class="puces">' + SOUCIS.map(function (s) { return '<button type="button" class="puce" data-souci="' + s[0] + '" aria-pressed="false">' + e(s[1]) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ-2 rv"><label class="champ"><small>Nous habitons à</small><input id="c-ville" type="text" maxlength="40" placeholder="Votre commune"></label>' +
    '<label class="champ"><small>Je m’appelle</small><input id="c-moi" type="text" maxlength="30" placeholder="Votre prénom" autocapitalize="words"></label></div></form>' +
    '<div class="billet-w"><div class="billet" id="billet"><p class="bi-tete"><b>Fiche d’inscription</b><span>' + e(nom) + '</span></p>' +
    '<dl class="bi-l"><div><dt>Chien</dt><dd id="bi-nom">À remplir</dd></div><div><dt>Âge</dt><dd id="bi-age">À choisir</dd></div><div><dt>Programme</dt><dd id="bi-prog">La première rencontre</dd></div><div><dt>Rappel</dt><dd id="bi-rap">Non testé</dd></div></dl>' +
    '<p class="bi-msg-t">' + (F.mobile ? 'Le SMS pour le ' + e(telTxt) : 'Votre message') + '</p><p class="bi-msg" id="msg" aria-live="polite"></p></div>' +
    '<div class="actions">' + (F.mobile ? '<a class="bt plein gros" id="c-sms" href="#">Envoyer par SMS</a>' : '') + (F.mail ? '<a class="bt' + (F.mobile ? '' : ' plein gros') + '" id="c-mail" href="#">Par mail</a>' : '') +
    (tel ? '<a class="bt" ' + telLien + '>Appeler</a>' : '') + '<button type="button" class="bt" id="c-copie">Copier le message</button></div>' +
    '<p class="c-note">Le message s’ouvre dans votre application, prêt à envoyer.</p></div></div></section>' +
    '<section class="bloc infos contre"><div class="large inf-g">' +
    '<div class="inf"><small>Téléphone</small>' + (tel ? '<a class="inf-gros" ' + telLien + '>' + e(telTxt) + '</a>' : ici('Ici, votre numéro')) + '</div>' +
    '<div class="inf"><small>Mail</small>' + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : ici('Ici, votre adresse mail')) + '</div>' +
    '<div class="inf"><small>Secteur</small><b>' + e(ville) + (communes.length ? ', ' + communes.slice(0, 4).map(e).join(', ') + ' et autour' : ' et les communes voisines') + '</b></div>' +
    '<div class="inf"><small>Jours et horaires</small>' + ici('Ici, vos jours et vos horaires') + '</div>' +
    (reseaux ? '<div class="inf"><small>Réseaux</small><div class="actions">' + reseaux + '</div></div>' : '') + '</div></section>';

  /* =====================================================================================================
     LE CADRE : en-tête, menu, passage, pied
     ===================================================================================================== */
  var nav = PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '"><small>' + idx(i) + '</small>' + e(p.court) + '</a>'; }).join('');
  var apercuHaut = '<p class="apercu haut">Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>';
  var tete = '<header class="tete" id="tete"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><span>' + e(metier) + ' · ' + e(ville) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + nav + '</nav><div class="tete-d">' + KZ + (tel ? '<a class="bt plein petit" ' + telLien + '>Appeler</a>' : '<a class="bt plein petit" href="#contact">Contact</a>') +
    '<button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>';
  var menu = '<nav class="menu contre" id="menu" aria-hidden="true" aria-label="Menu"><div class="menu-h"><b>' + e(nom) + '</b><button class="bt" id="fermer-menu" type="button">Fermer</button></div>' +
    '<div class="menu-l">' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--i:' + i + '"><small>' + idx(i) + '</small>' + e(p.mot) + '</a>'; }).join('') + '</div>' +
    '<div class="menu-b">' + (tel ? '<a class="bt plein" ' + telLien + '>' + e(telTxt) + '</a>' : '') + KZ + '</div></nav>';
  var passage = '<div class="passage" id="passage" aria-hidden="true"><span class="pa-b b1"></span><span class="pa-b b2"></span><span class="pa-b b3"><span class="pa-mot"><small></small><b></b></span></span></div>';
  var credits = (F.credits || []).map(e).join(', ');
  var pied = '<footer class="pied"><div class="large">' +
    '<div class="pi-haut"><p class="pi-grand">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p>' +
    '<div class="pi-pages"><p class="rep">Par exemple</p><ul><li>Le planning des cours</li><li>Vos élèves, en photos</li><li>Bien accueillir son chiot</li><li>Les tarifs en détail</li><li>Les chiens de catégorie</li><li>Les balades du dimanche</li></ul></div></div>' +
    '<div class="pi-mil"><nav class="pi-nav" aria-label="Pages du site">' + nav + '</nav>' +
    '<p class="pi-id"><b>' + e(nom) + '</b><span>' + e(metier) + ' ' + e(aVille) + '</span>' + (tel ? '<a ' + telLien + '>' + e(telTxt) + '</a>' : '') + '</p></div>' +
    '<p class="pi-petit">Photos d’illustration, à remplacer par les vôtres : Pexels (' + credits + ').' + (F.photos_credit ? ' Photos du professionnel : ' + e(F.photos_credit) + '.' : '') +
    ' Un changement soudain de comportement ? Un passage chez le vétérinaire d’abord, pour écarter une douleur.</p>' +
    '<div class="pi-bas">' + KZ + '<span>Site imaginé par Kazura, créateur de sites pour les indépendants</span></div></div></footer>' +
    '<p class="apercu bas">Cette maquette vous plaît ? Répondez simplement au message.</p>';

  var contenus = { accueil: accueil, programme: programme, formules: formules, methode: methode, contact: contact };
  /* la typographie française : une espace insécable avant ? ! : ; » et après « (jamais de signe seul en début de ligne) */
  document.body.innerHTML = (apercuHaut + tete + menu + '<main id="haut">' +
    PAGES.map(function (p, i) { return '<div class="page" id="p-' + p.id + '" data-page="' + p.id + '"' + (i ? ' hidden' : '') + '>' + contenus[p.id] + '</div>'; }).join('') +
    '</main>' + pied + passage).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;');
  document.title = F.titre || nom;

  /* =====================================================================================================
     LE MOUVEMENT
     ===================================================================================================== */
  var lenis = null;
  if (!calme && !fixe && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 0.95, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* l'en-tête change de ton une fois l'accueil passé (seuil calculé une fois, pas de lecture au défilement) */
  var eTete = $('#tete'), seuilTete = 400, teteSombre = false;
  function surDefil(y) {
    var s = y > seuilTete;
    if (s !== teteSombre) { teteSombre = s; eTete.classList.toggle('plein', s); }
  }
  if (lenis) lenis.on('scroll', function (l) { surDefil(l.scroll); }); else window.addEventListener('scroll', function () { surDefil(window.scrollY); }, { passive: true });

  /* les apparitions */
  var io = null;
  function observer(r) {
    var els = $$('.rv, .consigne, .ph, .couloir, .intervalles, .cs, .tableau-aff', r || document);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (x) { x.classList.add('vu'); }); return; }
    if (!io) io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    els.forEach(function (x) { if (!x.classList.contains('vu')) io.observe(x); });
  }

  /* les coupes du héros : une photo chasse l'autre, net */
  var cutsTimer = null, cutsVisible = true;
  function cutsDemarrer() {
    var box = $('[data-cuts]'); if (!box || herosPhotos.length < 2 || calme || fixe) return;
    var figs = $$('.cut', box), n = 0, compte = $('.cut-compte b', box);
    function suivante() {
      if (!cutsVisible || document.hidden || pageActive !== 'accueil') return;
      var av = figs[n]; n = (n + 1) % figs.length; var nv = figs[n];
      figs.forEach(function (f) { f.classList.remove('avant'); });
      av.classList.add('avant'); av.classList.remove('on');
      nv.classList.remove('on'); void nv.offsetWidth; nv.classList.add('on');
      box.classList.remove('balaye'); void box.offsetWidth; box.classList.add('balaye');
      compte.textContent = '0' + (n + 1);
    }
    cutsTimer = setInterval(suivante, 4200);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { cutsVisible = en[0].isIntersecting; }).observe(box);
  }

  /* le nom du héros tient sur sa ligne : on ajuste la taille une fois les polices chargées */
  function ajusterNom() {
    $$('.h-nom').forEach(function (h) {
      var inn = $('.h-nom-in', h); if (!inn) return;
      h.style.fontSize = '';
      var max = h.clientWidth, w = inn.scrollWidth;
      if (w > max && max > 0) h.style.fontSize = (parseFloat(getComputedStyle(h).fontSize) * max / w * 0.98) + 'px';
    });
  }

  /* ---------------- les pages et leur passage ---------------- */
  var pageActive = 'accueil';
  function montrer(id) {
    $$('.page').forEach(function (p) { var on = p.dataset.page === id; p.hidden = !on; p.classList.toggle('active', on); });
    pageActive = id;
    $$('[data-lien]').forEach(function (l) { if (l.dataset.lien === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    enHaut(); observer($('#p-' + id));
    if (id === 'accueil') setTimeout(ajusterNom, 30);
    if (id === 'programme') dessiner(true);
  }
  var ePass = $('#passage'), enCours = false;
  var ORDRES = { accueil: 'Au pied.', programme: 'En avant !', formules: 'Assis.', methode: 'Regarde.', contact: 'Viens !' };
  function aller(id, pousser) {
    if (!contenus[id]) id = 'accueil';
    fermerMenu();
    if (id === pageActive) { enHaut(); return; }
    if (pousser !== false) { try { history.pushState(null, '', '#' + id); } catch (x) {} }
    if (calme) { montrer(id); return; }
    if (enCours) return; enCours = true;
    var i = PAGES.map(function (p) { return p.id; }).indexOf(id);
    // passe 10/12 (2) : le passage ne répète plus le nom de l'onglet en grand ; il lance une consigne de terrain, le nom de la page reste en petit
    $('.pa-mot b', ePass).textContent = ORDRES[id] || PAGES[i].mot; $('.pa-mot small', ePass).textContent = idx(i) + ' / 0' + PAGES.length + ' · ' + PAGES[i].court;
    ePass.className = 'passage entre';
    setTimeout(function () { montrer(id); }, 520);
    setTimeout(function () { ePass.className = 'passage sort'; }, 820);
    setTimeout(function () { ePass.className = 'passage'; enCours = false; }, 1400);
  }
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!l) return;
    var id = l.getAttribute('href').slice(1);
    if (l.dataset.coche) { cocherSeul(l.dataset.coche); }
    if (contenus[id]) { ev.preventDefault(); aller(id); }
    else if (id && $('#' + id)) { ev.preventDefault(); if (lenis) lenis.scrollTo('#' + id, { offset: -80 }); else $('#' + id).scrollIntoView(); }
  });
  window.addEventListener('popstate', function () { aller((location.hash || '#accueil').slice(1), false); });

  /* ---------------- menu du téléphone ---------------- */
  var eMenu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (!eMenu.classList.contains('ouvert')) return; eMenu.classList.remove('ouvert'); eMenu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () { eMenu.classList.add('ouvert'); eMenu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var p = $('#fermer-menu'); setTimeout(function () { p.focus(); }, 60); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- le tableau de progression ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  function selection() {
    var k = ORDRE.filter(function (s) { return coches[s]; });
    var exemple = !k.length;
    if (exemple) k = seulComp ? ['aboie', 'peur', 'chiens'] : ['laisse', 'rappel', 'aboie'];
    if (k.indexOf('chiot') > 0) { k.splice(k.indexOf('chiot'), 1); k.unshift('chiot'); }
    return { cles: ['bilan'].concat(k).concat(['point']), exemple: exemple, n: exemple ? 0 : k.length };
  }
  function positions(n) {
    var rangs = n <= 4 ? 1 : n <= 8 ? 2 : 3, parRang = Math.ceil(n / rangs), pts = [];
    for (var i = 0; i < n; i++) {
      var r = Math.floor(i / parRang), c = i % parRang, nb = Math.min(parRang, n - r * parRang);
      var x = 150 + (nb > 1 ? c * (700 / (parRang - 1 || 1)) : 350);
      if (r % 2) x = 1000 - x;
      var y = rangs === 1 ? 250 : rangs === 2 ? 150 + r * 200 : 110 + r * 150;
      pts.push([x, y]);
    }
    return pts;
  }
  var dejaDessine = '';
  function dessiner(force) {
    var svg = $('#terrain-svg'); if (!svg) return;
    var sel = selection(), cles = sel.cles, cle = cles.join(',');
    if (!force && cle === dejaDessine) return;
    dejaDessine = cle;
    var pts = positions(cles.length);
    var d = pts.map(function (p, i) {
      if (!i) return 'M' + p[0] + ' ' + p[1];
      var q = pts[i - 1];
      if (q[1] === p[1]) return 'L' + p[0] + ' ' + p[1];
      var mx = q[0] > 500 ? 960 : 40;
      return 'C' + mx + ' ' + q[1] + ' ' + mx + ' ' + p[1] + ' ' + p[0] + ' ' + p[1];
    }).join(' ');
    var h = '<rect class="t-fond" x="0" y="0" width="1000" height="560"/><g class="t-lignes"><rect x="14" y="14" width="972" height="472"/><path d="M500 14V486"/><circle cx="500" cy="250" r="64"/></g><g class="t-grad">';
    for (var m = 0; m <= 10; m++) h += '<path d="M' + (14 + m * 97.2) + ' 486v' + (m % 2 ? 16 : 30) + '"/>' + (m % 2 ? '' : '<text x="' + (14 + m * 97.2) + '" y="546">' + (m * 5) + ' m</text>');
    h += '</g><path class="t-trace-fond" d="' + d + '"/><path class="t-trace" pathLength="1" d="' + d + '"/>';
    pts.forEach(function (p, i) {
      var et = ETAPES[cles[i]];
      h += '<g class="t-plot' + (i === 0 ? ' depart' : i === pts.length - 1 ? ' fin' : '') + '" style="--i:' + i + '" transform="translate(' + p[0] + ' ' + p[1] + ')"><g class="t-plot-in">' +
        '<circle r="33"/><text class="t-num" y="12">' + (i + 1) + '</text><text class="t-lab" y="70">' + e(et[1]) + '</text></g></g>';
    });
    svg.innerHTML = h;
    svg.classList.remove('trace'); void svg.getBoundingClientRect(); svg.classList.add('trace');
    var tS = $('#ta-s'), tO = $('#ta-o'), tSt = $('#ta-st');
    tS.textContent = (cles.length < 10 ? '0' : '') + cles.length; tO.textContent = (sel.n < 10 ? '0' : '') + sel.n;
    tSt.textContent = sel.exemple ? 'Exemple' : 'Le vôtre';
    $('.tableau-aff').classList.remove('flash'); void tS.offsetWidth; $('.tableau-aff').classList.add('flash');
    listeSeances(sel);
  }
  function listeSeances(sel) {
    var ol = $('#sc-liste'); if (!ol) return;
    var EP = P.etapes || {};
    ol.innerHTML = sel.cles.map(function (k, i) {
      var et = ETAPES[k];
      return '<li class="sc' + (i % 2 ? ' inv' : '') + '" style="--i:' + i + '"><div class="sc-num"><small>Séance</small><b>' + (i + 1) + '</b><span>/ ' + sel.cles.length + '</span></div>' +
        photo(pex(EP[k]), '', 'sc-ph', '(max-width: 900px) 100vw, 30vw') +
        '<div class="sc-t"><h3>' + e(et[0]) + '</h3><dl><div><dt>On travaille</dt><dd>' + e(et[2]).replace(/ ([?!:;])/g, '&nbsp;$1') + '</dd></div><div><dt>Vous repartez avec</dt><dd>' + e(et[3]).replace(/ ([?!:;])/g, '&nbsp;$1') + '</dd></div></dl></div></li>';
    }).join('');
    $('#sc-chapo').textContent = sel.exemple ? 'Le programme d’exemple. Cochez ce qui coince plus haut : il change tout de suite.' : 'Votre programme, tel que vous l’avez coché. On l’ajuste ensemble dès la première rencontre.';
    observer(ol);
  }
  function majCoches() {
    $$('[data-souci]').forEach(function (b) { b.setAttribute('aria-pressed', coches[b.dataset.souci] ? 'true' : 'false'); });
    if (pageActive === 'programme') dessiner(); else dejaDessine = '';
    composer();
  }
  function cocherSeul(k) { coches = {}; coches[k] = true; majCoches(); }
  $$('[data-souci]').forEach(function (b) {
    b.addEventListener('click', function () { var k = b.dataset.souci; coches[k] = !coches[k]; majCoches(); });
  });
  $('#tb-zero').addEventListener('click', function () { coches = {}; majCoches(); });

  /* ---------------- le jeu du rappel ---------------- */
  var VERDICTS = [
    [2, 'Pas encore du tout.', 'On commence à la maison, puis en longe, au calme. C’est la base de tout le reste.'],
    [10, 'De près seulement.', 'On allonge la distance pas à pas, toujours en longe, avec une récompense qui vaut le détour.'],
    [25, 'En promenade calme.', 'On ajoute les distractions : les odeurs, les autres chiens, les vélos.'],
    [51, 'De loin, et volontiers.', 'On peaufine : au milieu des autres chiens, et du premier coup.']
  ];
  var eRange = $('#rp-range'), eZoom = $('#rp-zoom'), eM = $('#rp-m');
  function rappel(v, touche) {
    rappelM = +v; if (touche) rappelTouche = true;
    var t = rappelM / 50;
    eZoom.style.transform = 'scale(' + (1 + (1 - t) * 0.95).toFixed(3) + ')';
    eM.textContent = rappelM;
    eRange.style.setProperty('--p', (t * 100) + '%');
    var vd = VERDICTS.filter(function (x) { return rappelM <= x[0]; })[0];
    $('#rp-verdict').textContent = vd[1]; $('#rp-suite').textContent = vd[2];
    if (touche) composer();
  }
  eRange.addEventListener('input', function () { rappel(eRange.value, true); });
  rappel(10, false);

  /* ---------------- la fiche d'inscription ---------------- */
  var age = '';
  $$('[data-age]').forEach(function (b) {
    b.addEventListener('click', function () {
      age = age === b.dataset.age ? '' : b.dataset.age;
      $$('[data-age]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.age === age ? 'true' : 'false'); });
      composer();
    });
  });
  ['#c-nom', '#c-ville', '#c-moi'].forEach(function (s) { $(s).addEventListener('input', composer); });
  var texteMsg = '';
  function composer() {
    var cn = $('#c-nom').value.trim(), cv = $('#c-ville').value.trim(), cm = $('#c-moi').value.trim();
    var ag = AGES.filter(function (g) { return g[0] === age; })[0];
    var so = SOUCIS.filter(function (s) { return coches[s[0]]; });
    var m = 'Bonjour, je vous écris depuis votre site.';
    if (cn || ag) m += ' ' + (cn ? 'Mon chien s’appelle ' + cn + (ag ? ', c’est ' + ag[1] : '') : 'C’est ' + ag[1]) + '.';
    if (so.length) m += ' Ce qui coince : ' + so.map(function (s) { return s[2]; }).join(', ') + '.';
    if (rappelTouche) m += ' Il revient quand je l’appelle ' + (rappelM <= 0 ? 'pas encore du tout' : 'jusqu’à environ ' + rappelM + ' m') + '.';
    if (cv) m += ' Nous habitons à ' + cv + '.';
    m += ' Pourrions-nous prévoir une première rencontre ?';
    if (cm) m += ' ' + cm;
    texteMsg = m;
    $('#msg').textContent = m;
    $('#bi-nom').textContent = cn || 'À remplir';
    $('#bi-age').textContent = ag ? ag[1].replace(/^un /, '') : 'À choisir';
    var sel = selection();
    $('#bi-prog').textContent = so.length ? sel.cles.length + ' séances : ' + so.map(function (s) { return ETAPES[s[0]][1]; }).join(', ') : 'La première rencontre';
    $('#bi-rap').textContent = rappelTouche ? (rappelM <= 0 ? 'Pas encore' : 'Jusqu’à ' + rappelM + ' m') : 'Non testé';
    var sms = $('#c-sms'); if (sms) sms.href = 'sms:' + telNum + '?&body=' + encodeURIComponent(m);
    var ml = $('#c-mail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande depuis votre site' + (cn ? ' : ' + cn : '')) + '&body=' + encodeURIComponent(m);
    var bil = $('#billet'); bil.classList.remove('tamp'); void bil.offsetWidth; bil.classList.add('tamp');
  }
  $('#c-copie').addEventListener('click', function () {
    var b = this;
    function ok() { b.textContent = 'Message copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 1800); }
    try { navigator.clipboard.writeText(texteMsg).then(ok, ok); } catch (x) { ok(); }
  });
  composer();

  /* ---------------- les questions ---------------- */
  $$('.q button').forEach(function (b) {
    b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', o ? 'false' : 'true'); b.closest('.q').classList.toggle('ouvert', !o); });
  });

  /* ---------------- l'ouverture : la barre de coupe court sur le terrain ----------------
     Dans le cadre de la photo d'accueil, à sa place exacte : la barre de couleur (celle qui balaie les photos de l'accueil)
     court de gauche à droite le long d'une règle graduée de 0 à 50 m, et découvre la photo derrière elle ; la distance
     s'affiche en chiffres à chasse fixe. C'est le chargement : il attend vraiment les polices et la première photo.
     Arrivée à 50 m, la barre sort du cadre, la règle s'efface et le texte de l'accueil entre comme d'habitude.
     p (0 à 1) : le chargement ; q (0 à 1) : la transition. ?gel=0.4 fige une image (1.5 : la transition à moitié). */
  function borneO(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return borneO((x - a) / (b - a)); }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function ouvrir(o) {
    var gel = /[?&]gel=([\d.]+)/.exec(Q), t0 = performance.now(), avant = t0, pret = false, p = 0, q = 0, t1 = 0;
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
  function ouverture() {
    var hh = $('#p-accueil .heros'), ph = hh && $('.h-photo', hh), tx = hh && $('.h-texte', hh);
    if (!H.classList.contains('chargement') || !ph || pageActive !== 'accueil') { H.classList.remove('chargement'); return; }
    if (lenis) lenis.stop();
    var ld = document.createElement('div');
    ld.className = 'ld'; ld.setAttribute('aria-hidden', 'true');
    var gr = '';
    for (var k = 0; k <= 50; k++) gr += '<i style="left:' + (k * 2) + '%"' + (k % 10 ? '' : ' class="dix"') + '>' + (k % 10 ? '' : '<b>' + k + '</b>') + '</i>';
    ld.innerHTML = '<span class="ld-cache"></span><span class="ld-regle">' + gr + '</span><span class="ld-barre"></span>';
    ph.appendChild(ld);
    var m = document.createElement('p'); m.className = 'ld-m'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = '<b>00</b><small>m</small>';
    document.body.appendChild(m);
    var cache = $('.ld-cache', ld), regle = $('.ld-regle', ld), barre = $('.ld-barre', ld), mb = $('b', m), hNom = $('.h-nom', hh);
    var nomIn = $('.h-nom-in', hh), lents = $$('.kick, .h-metier, .h-sous, .actions', hh), stats = $$('.h-stats li', hh), compte = $('.cut-compte', hh), haut = $$('.h-marque', hh).concat($$('.apercu.haut, .tete'));
    [nomIn].concat(lents, stats).forEach(function (x) { x.style.transition = 'none'; });
    function cadre() {
      /* la partie visible du cadre photo (sur ordinateur, le texte en recouvre parfois le début) */
      var rp = ph.getBoundingClientRect(), rt = tx.getBoundingClientRect(), l0 = 0;
      if (rt.right > rp.left + 4 && rt.left <= rp.left + 4 && rt.bottom > rp.top + 4 && rt.top < rp.bottom - 4) l0 = Math.min(rp.width * .7, rt.right + 10 - rp.left);
      return { l0: l0, w: rp.width, h: rp.height };
    }
    ouvrir({
      duree: 1150, tr: 1050,
      attendre: [document.fonts ? document.fonts.ready : 0].concat($$('.cut.on img', hh).map(function (i) { return i.decode ? i.decode() : 0; })),
      rendu: function (p, q) {
        var c = cadre(), bw = parseFloat(getComputedStyle(barre).width) || 24;
        /* la barre court de 0 à 50 m, puis sort du cadre */
        var x = c.l0 + (c.w - c.l0) * doux(p) + (bw + 30) * sortie(seg(q, 0, .42));
        cache.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';
        barre.style.transform = 'translate3d(' + (x - bw).toFixed(1) + 'px,0,0)';
        regle.style.left = c.l0 + 'px'; regle.style.clipPath = 'inset(0 0 0 ' + Math.max(0, x - c.l0).toFixed(1) + 'px)';
        regle.style.opacity = 1 - seg(q, 0, .3);
        var d = Math.round(doux(p) * 50); mb.textContent = (d < 10 ? '0' : '') + d;
        /* la distance occupe la place du nom, puis lui cède la place */
        var rn = hNom.getBoundingClientRect(), fn = Math.max(parseFloat(getComputedStyle(hNom).fontSize) * 1.2, Math.min(innerWidth * .24, innerHeight * .2));
        m.style.left = rn.left.toFixed(1) + 'px'; m.style.top = Math.max(0, Math.min(rn.top, innerHeight - fn * 1.05)).toFixed(1) + 'px'; m.style.fontSize = fn.toFixed(1) + 'px';
        var km = sortie(seg(q, 0, .3));
        m.style.clipPath = 'inset(' + (km * 100).toFixed(1) + '% -5% -10% -5%)';
        m.style.transform = 'translateY(' + (-30 * km).toFixed(1) + '%)';
        if (compte) compte.style.opacity = seg(q, .35, .8);
        /* le texte de l'accueil entre, comme d'habitude */
        var kN = sortie(seg(q, .16, .62));
        nomIn.style.clipPath = 'inset(' + (-10 * kN).toFixed(1) + '% -5% ' + (-10 + 110 * (1 - kN)).toFixed(1) + '% -5%)';
        nomIn.style.transform = 'translateY(' + (30 * (1 - kN)).toFixed(1) + '%)';
        lents.forEach(function (el, i) { var k = sortie(seg(q, (i ? .3 + i * .08 : .1), (i ? .72 + i * .07 : .5))); el.style.opacity = k; el.style.transform = 'translateY(' + (24 * (1 - k)).toFixed(1) + 'px)'; });
        stats.forEach(function (el, i) { var k = sortie(seg(q, .5 + i * .07, .9 + i * .03)); el.style.opacity = k; el.style.transform = 'translateY(' + (24 * (1 - k)).toFixed(1) + 'px)'; });
        haut.forEach(function (el) { el.style.opacity = q > 0 ? sortie(seg(q, .45, 1)) : 0; });
      },
      fin: function () {
        ld.remove(); m.remove();
        [nomIn].concat(lents, stats, haut, compte ? [compte] : []).forEach(function (x) { x.style.opacity = ''; x.style.transform = ''; x.style.clipPath = ''; });
        requestAnimationFrame(function () { [nomIn].concat(lents, stats).forEach(function (x) { x.style.transition = ''; }); });
        H.classList.remove('chargement');
        if (lenis) lenis.start();
      }
    });
  }

  /* ---------------- départ ---------------- */
  var dep = (location.hash || '').slice(1);
  if (contenus[dep] && dep !== 'accueil') { pageActive = ''; montrer(dep); } else { pageActive = ''; montrer('accueil'); }
  cutsDemarrer();
  ouverture();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajusterNom);
  var tRes; window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(ajusterNom, 150); });
})();
