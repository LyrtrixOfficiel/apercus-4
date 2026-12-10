/* Famille « médiation animale, La rencontre » (05/12/2026). La page entière est écrite ici à partir de window.FICHE.
   Archétype : photographie réelle en plein écran. Trois gestes tiennent le site :
   la mise au point (chaque photo arrive floue puis devient nette), le recadrage lent (du plan large au gros plan)
   et la lumière de la photo (le fond prend la teinte de l'image que l'on regarde).
   Le réglage « mouvements réduits » du système n'est jamais lu : ?calme=1 coupe le mouvement. */
(function () {
  'use strict';
  var F = window.FICHE || {}, P = F.P || {}, R = F.R || {}, MINIS = window.MINIS || {};
  var H = document.documentElement, calme = H.classList.contains('calme'), fixe = /[?&]fixe=1/.test(location.search);
  var elle = F.sexe === 'F', an = F.animal || 'chien';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function aVille(v) { return /^Le /.test(v) ? 'au ' + v.slice(3) : /^Les /.test(v) ? 'aux ' + v.slice(4) : 'à ' + v; }
  function deNom(n) { return /^Le /.test(n) ? 'du ' + n.slice(3) : /^Les /.test(n) ? 'des ' + n.slice(4) : (/^[AEIOUYÉÈÊHaeiouyéèêh]/.test(n) ? 'd’' + n : 'de ' + n); }
  function chezNom(n) { return /^(La|Le|Les|L’|L')\s?/.test(n) ? n.replace(/^Le /, 'au ').replace(/^Les /, 'aux ').replace(/^La /, 'à la ').replace(/^L[’']/, 'à l’') : 'chez ' + n; }
  var metier = F.metier || 'Médiation animale', metierBas = metier.charAt(0).toLowerCase() + metier.slice(1);
  var nom = F.nom || '', ville = F.ville || '', prenom = F.prenom || '';
  var telBrut = (F.mobile || F.fixe || '').replace(/\D/g, '');
  var telTxt = telBrut.replace(/(\d\d)(?=\d)/g, '$1 ');
  var telLien = telBrut ? 'tel:+33' + telBrut.slice(1) : '';

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------------- les mots du métier, selon l'animal ---------------- */
  var AN = {
    chien: { un: 'un chien', les: 'les chiens', lieu: 'dans votre établissement, à domicile', vient: 'Le chien vient à vous.', animal: 'le chien' },
    cheval: { un: 'un cheval', les: 'les chevaux', lieu: 'au pré, ou dans votre établissement avec les plus petits', vient: 'On vient au pré, ou le poney vient à vous.', animal: 'le cheval' },
    ferme: { un: 'un animal de la ferme', les: 'les animaux de la ferme', lieu: 'à la ferme, ou chez vous avec les plus petits', vient: 'On vient à la ferme, ou les plus petits viennent à vous.', animal: 'l’animal' }
  }[an] || {};

  var PUB = {
    aines: { nom: 'Les aînés', ou: 'EHPAD, résidences, accueils de jour, à domicile', court: 'les aînés',
      personne: 'Une main qui se pose sur un pelage, c’est parfois le geste le plus simple de la semaine. On se souvient d’un chien d’autrefois, on parle, ou on se tait ensemble. L’animal ne demande rien, il ne presse personne, et chacun participe à sa manière : caresser, nourrir, regarder.',
      equipe: 'Pour l’équipe, c’est un temps où l’on voit autrement les résidents : qui s’ouvre, qui sourit, qui tend la main. On peut viser le lien, l’attention, le mouvement doux, le plaisir d’un rendez-vous attendu. Les séances se construisent avec vous, selon les personnes et les jours.' },
    enfants: { nom: 'Les enfants', ou: 'IME, IEM, SESSAD, écoles, centres de loisirs, en famille', court: 'les enfants',
      personne: 'Un animal ne juge pas, ne se moque pas, ne s’impatiente pas. Pour un enfant avec autisme, avec un handicap ou simplement timide, c’est un partenaire qui répond aux gestes plutôt qu’aux mots. On l’approche, on le brosse, on lui lit une histoire, on le guide en laisse.',
      equipe: 'Avec l’équipe éducative, on choisit des objectifs simples et observables : attendre son tour, oser toucher, suivre une consigne, dire un mot. Chaque séance est notée pour suivre ce qui change, sans rien promettre, au rythme de chaque enfant.' },
    adultes: { nom: 'Les adultes', ou: 'foyers, MAS, FAM, ESAT, accueil de jour, à titre personnel', court: 'les adultes',
      personne: 'En situation de handicap, de fatigue ou de solitude, un adulte trouve auprès de l’animal un rôle : prendre soin, guider, nourrir. Ce n’est plus lui que l’on accompagne, c’est lui qui s’occupe de quelqu’un, et ça change le regard que l’on porte sur soi.',
      equipe: 'Pour les équipes, la séance est un moment calme et structuré, qui peut s’inscrire dans le projet de chaque personne : autonomie, attention, communication, apaisement. On en parle avant, on fait le point après.' },
    hopital: { nom: 'À l’hôpital', ou: 'pédiatrie, gériatrie, soins de suite, psychiatrie, en accord avec les soignants', court: 'les patients',
      personne: 'Dans une chambre ou une salle commune, la visite d’un animal fait entrer un peu du dehors. On pense à autre chose, le temps d’une caresse. Le patient choisit : il peut dire oui, dire non, ou simplement regarder.',
      equipe: 'Tout se décide avec l’équipe soignante : les services, les patients, les règles d’hygiène, les horaires. La médiation animale vient en complément des soins, jamais à leur place.' }
  };

  var ESP = {
    chiens: { nom: 'Le chien', pl: 'chiens', apporte: 'Il vient vers les gens, se laisse caresser, marche à côté d’un fauteuil, rapporte une balle. Pour beaucoup, c’est un repère familier et rassurant.', besoin: 'Des pauses, de l’eau, un coin à lui, et la liberté de s’éloigner quand il en a assez.' },
    chevaux: { nom: 'Le cheval', pl: 'chevaux', apporte: 'Sa taille impressionne, puis apaise. On le brosse, on le mène en main, on sent sa respiration contre soi.', besoin: 'Le pré, la compagnie des autres chevaux, et des séances courtes, choisies pour lui.' },
    poneys: { nom: 'Le poney', pl: 'poneys', apporte: 'Plus petit, plus accessible : on le brosse à hauteur d’enfant, on le mène en main, on ose s’approcher.', besoin: 'Du temps au pré, des gestes calmes, et qu’on respecte ses humeurs.' },
    anes: { nom: 'L’âne', pl: 'ânes', apporte: 'Calme et curieux, il prend son temps, et donne aux autres le droit de prendre le leur.', besoin: 'Un abri, de la paille, peu d’herbe riche, et surtout qu’on ne le presse pas.' },
    lapins: { nom: 'Le lapin', pl: 'lapins', apporte: 'Sur les genoux, dans une couverture : la douceur à portée de main, pour ceux qui bougent peu.', besoin: 'Être tenu peu de temps et bien, le calme, et retourner dans sa caisse quand il le veut.' },
    'cochons-dinde': { nom: 'Le cochon d’Inde', pl: 'cochons d’Inde', apporte: 'Petit et doux, il se laisse découvrir du bout des doigts. Idéal pour les gestes fins et les mains qui tremblent.', besoin: 'La chaleur, le silence, et des moments courts dans les bras.' },
    chevres: { nom: 'La chèvre', pl: 'chèvres', apporte: 'Joueuse et gourmande, elle mange dans la main et fait rire. On la suit, on la nourrit, on ose.', besoin: 'Un enclos, ses congénères, et qu’on la laisse aller et venir.' },
    poules: { nom: 'La poule', pl: 'poules', apporte: 'On la nourrit, on la tient, on ramasse un œuf : des gestes simples qui rappellent souvent quelque chose.', besoin: 'Un poulailler, du grain, et peu de bruit autour d’elle.' },
    chats: { nom: 'Le chat', pl: 'chats', apporte: 'Il choisit ses genoux. Quand il s’y installe, c’est un cadeau, et tout le monde le sait.', besoin: 'Une caisse rassurante, un endroit où se cacher, et qu’on ne le retienne pas.' }
  };

  var OBJ = [
    ['le lien', 'Le lien', 'Avec l’animal d’abord, puis entre les personnes du groupe, et avec l’équipe. Souvent, on se parle autour de lui.'],
    ['l’attention', 'L’attention', 'Regarder, attendre, suivre un geste : l’animal donne une raison simple de rester présent un moment.'],
    ['la parole', 'La parole', 'On l’appelle par son nom, on raconte, on se souvient. Pour certains, un seul mot compte déjà beaucoup.'],
    ['le mouvement', 'Le mouvement', 'Tendre le bras, brosser, marcher à côté, lancer une balle : bouger sans y penser, parce qu’il y a quelqu’un au bout du geste.'],
    ['l’apaisement', 'L’apaisement', 'La chaleur d’un pelage, une respiration lente : un moment plus calme, sans rien exiger de personne.'],
    ['la confiance', 'La confiance', 'Oser toucher, oser guider, oser dire non : on prend sa place, à son rythme.']
  ];

  var ETAB = {
    ehpad: { nom: 'Un EHPAD ou une résidence', court: 'EHPAD ou résidence', pour: 'des résidents', leg: 'Une séance en EHPAD, au calme, toujours dans la même salle.' },
    ime: { nom: 'Un IME, un IEM ou un SESSAD', court: 'IME, IEM ou SESSAD', pour: 'des enfants ou adolescents', leg: 'Avec des enfants, des objectifs simples, construits avec l’équipe éducative.' },
    ecole: { nom: 'Une école, un centre de loisirs', court: 'école ou centre de loisirs', pour: 'une classe ou un groupe', leg: 'À l’école, on apprend à approcher un animal, et souvent à lire pour lui.' },
    hopital: { nom: 'Un hôpital ou une clinique', court: 'hôpital ou clinique', pour: 'des patients', leg: 'À l’hôpital, tout se décide avec les soignants : services, horaires, hygiène.' },
    foyer: { nom: 'Un foyer, une MAS, un FAM', court: 'foyer, MAS ou FAM', pour: 'des adultes', leg: 'En foyer, un moment calme et structuré, qui s’inscrit dans le projet de chacun.' },
    famille: { nom: 'Une famille, pour un proche', court: 'famille', pour: 'un proche', leg: 'Pour un proche, à domicile ou au pré : on en parle d’abord ensemble.' }
  };

  var PAGES = [
    { id: 'accueil', nom: 'Accueil', titre: 'La rencontre' },
    { id: 'seance', nom: 'Une séance', titre: 'Une séance, pas à pas' },
    { id: 'publics', nom: 'Pour qui', titre: 'Pour qui' },
    { id: 'animaux', nom: 'Les animaux', titre: 'Les animaux' },
    { id: 'projet', nom: 'Votre établissement', titre: 'Votre établissement' }
  ];

  /* ---------------- les photos ---------------- */
  // P[id] = [chemin sans extension, teinte, fx, fy, largeur/hauteur, du prospect (1/0), mini (prospect seulement)]
  function src(id, grand) { var p = P[id]; if (!p) return ''; return p[0] + (grand === 2 && p[7] ? '-2400' : grand ? '' : '-800') + '.webp'; }
  function teinte(id) { return P[id] ? P[id][1] : '#8a7a6a'; }
  function photo(id, cls, attr) {
    var p = P[id]; if (!p) return '<figure class="photo ' + (cls || '') + '"></figure>';
    var mini = p[6] || MINIS[id.split('/').pop()] || '';
    return '<figure class="photo ' + (cls || '') + '" data-ph="' + e(id) + '" style="--fx:' + Math.round(p[2] * 100) + '%;--fy:' + Math.round(p[3] * 100) + '%;--tx:' + ((.5 - p[2]) * 4).toFixed(2) + '%;--ty:' + ((.5 - p[3]) * 4).toFixed(2) + '%"' + (attr || '') + '>' +
      '<div class="cadre">' + (mini ? '<img class="mini" alt="" src="' + mini + '">' : '') + '<img class="net" alt="" decoding="async"></div>' +
      (p[5] ? '' : '<span class="illu">Photo d’illustration</span>') + '</figure>';
  }

  /* ---------------- petits morceaux ---------------- */
  function bt(href, txt, cls, attr) { return '<a class="bt ' + (cls || '') + '" href="' + href + '"' + (attr || '') + '>' + txt + ' <span class="fl" aria-hidden="true">→</span></a>'; }
  function lienPage(id, txt, cls) { return bt('#' + id, txt, cls, ' data-page="' + id + '"'); }
  function motsUn(t) { return t.split(' ').map(function (m, i) { return '<span class="m" style="transition-delay:' + (i * 0.06).toFixed(2) + 's">' + m + '</span>'; }).join(' '); }
  var publics = (F.publics && F.publics.length ? F.publics : ['aines', 'enfants', 'adultes', 'hopital']).filter(function (k) { return PUB[k]; });
  var especes = (F.especes || []).filter(function (k) { return ESP[k]; });
  var aRemplir = function (t) { return '<span class="a-remplir">' + t + '</span>'; };

  /* ---------------- l'en-tête, le menu ---------------- */
  function entete() {
    var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '">' + p.nom + '</a>'; }).join('');
    return '<header class="tete sur-photo">' +
      '<div class="apercu"><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span>' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
      '<div class="barre"><a class="marque" href="#accueil" data-page="accueil"><b>' + e(nom) + '</b><span>' + e(metier) + ', ' + e(ville) + '</span></a>' +
      '<nav class="nav" aria-label="Pages">' + nav.replace('<a href="#accueil" data-page="accueil">Accueil</a>', '') + '<a class="bt fort" href="#projet" data-page="projet" data-ancre="composer">Demander un projet</a></nav>' +
      '<button class="ouvrir" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>';
  }
  function menu() {
    return '<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu"><div class="haut"><b>' + e(nom) + '</b><button class="fermer" type="button">Fermer</button></div><nav>' +
      PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '">' + photo(premiere(p.id)) + '<span>' + p.nom + '</span></a>'; }).join('') +
      '</nav><div class="pied-menu">' + (telLien ? '<a class="bt clair" href="' + telLien + '">' + e(telTxt) + '</a>' : '') +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></div>';
  }
  function premiere(id) {
    return { accueil: R.heros[0], seance: R.seanceHero, publics: R.chap[publics[0]][0], animaux: R.animauxHero, projet: R.etab[typeDefaut()] }[id];
  }
  function typeDefaut() { return publics[0] === 'enfants' ? 'ime' : publics[0] === 'adultes' ? 'foyer' : publics[0] === 'hopital' ? 'hopital' : 'ehpad'; }

  /* ---------------- accueil ---------------- */
  function accueil() {
    var titreLong = metier.length > 22;
    var lead = { chien: 'Des chiens formés à la rencontre, qui viennent auprès des aînés, des enfants et des personnes en situation de handicap, dans votre établissement ou à domicile.',
      cheval: 'Des chevaux et des poneys pour rencontrer, toucher, brosser, mener : au pré, auprès des enfants, des adultes, des aînés et des établissements.',
      ferme: 'Des ânes, des chèvres, des lapins, des poules : la ferme ouverte aux aînés, aux enfants et aux établissements, ou les plus petits qui viennent chez vous.' }[an];
    var h = '<section class="plein heros ouverture voile-bas" data-teinte="' + teinte(R.heros[0]) + '">' +
      photo(R.heros[0], 'un travelling', ' data-sombre') + (R.heros[1] ? photo(R.heros[1], 'deux travelling', ' data-sombre') : '') +
      '<div class="texte-photo"><p class="etiq">' + e(nom) + '</p><h1 class="t1' + (titreLong ? ' long' : '') + '">' + e(metier) + ' <em>' + e(aVille(ville)) + '</em></h1>' +
      '<p class="lead">' + lead + '</p><div class="boutons">' + lienPage('seance', 'Une séance, pas à pas', 'fort') + bt('#projet', 'Un projet pour votre établissement', '', ' data-page="projet" data-ancre="composer"') + '</div></div></section>';

    // le moment
    h += '<section class="bloc" data-teinte="' + teinte(R.moment) + '"><div class="mesure moment"><div>' +
      '<p class="etiq apparait">Ce qui se passe</p><p class="cite mots-un">' + motsUn('Une main qui se pose. Un regard qui s’attarde.') + '<br><em>' + motsUn('Le reste, c’est l’animal') + '<br>' + motsUn('qui le fait.') + '</em></p>' +
      '<div class="corps apparait"><p>La médiation animale, c’est une rencontre accompagnée entre une personne et un animal choisi et préparé pour ce travail. ' + AN.vient + ' En petit groupe ou seul à seul, on observe, on approche, on caresse, on nourrit, on prend soin.</p>' +
      '<p class="doux">Ce n’est pas un soin : c’est un temps à part, construit avec les équipes, qui prend place à côté de leur travail.</p></div></div>' +
      photo(R.moment, 'apparait') + '</div></section>';

    // trois plans
    var cap = R.plansTexte || [];
    h += '<section class="plans" data-teinte="' + teinte(R.plans) + '" data-sombre><div class="scene" data-sombre>' + photo(R.plans, '', ' data-zoom') +
      '<div class="regle" aria-hidden="true"><span class="actif">Plan large</span><span>Plan rapproché</span><span>Gros plan</span></div><div class="cartels">' +
      cap.map(function (c, i) { return '<div class="cartel' + (i ? '' : ' actif') + '"><p class="etiq">' + ['Plan large', 'Plan rapproché', 'Gros plan'][i] + '</p><p class="t3">' + c[0] + '</p><p>' + c[1] + '</p></div>'; }).join('') +
      '</div></div></section>';

    // pour qui
    h += '<section class="plein pourqui" data-teinte="' + teinte(R.pourqui[publics[0]]) + '" data-sombre>' +
      publics.map(function (k, i) { return photo(R.pourqui[k], (i ? '' : 'actif ') + 'travelling', ' data-pub="' + k + '"'); }).join('') +
      '<div class="texte-photo"><p class="etiq">Pour qui</p><h2 class="t2">Les séances s’adressent à</h2><ul class="lignes">' +
      publics.map(function (k, i) { return '<li' + (i ? '' : ' class="actif"') + '><button type="button" data-pub="' + k + '"><span class="nom-l">' + PUB[k].nom + '</span><span class="ou-l">' + PUB[k].ou + '</span></button></li>'; }).join('') +
      '</ul><div class="boutons">' + bt('#publics', 'Voir chaque public', 'clair', ' data-page="publics"') + '</div></div></section>';

    // ses mots
    var ph = R.mots;
    h += '<section class="bloc" data-teinte="' + teinte(ph) + '"><div class="mesure ses-mots">' +
      (P[ph] && P[ph][5] ? photo(ph, 'apparait') : '<div class="portrait-vide apparait">Ici, votre portrait,<br>avec l’un de vos animaux.</div>') +
      '<div><p class="etiq apparait">' + (prenom ? 'Les mots de ' + e(prenom) : 'En quelques mots') + '</p>' +
      (F.description ? '<blockquote class="cite apparait" style="margin:0">« ' + e(F.description) + ' »</blockquote><p class="signe apparait">' + e(prenom || nom) + (F.creation ? ', en activité depuis ' + e(F.creation) : '') + '</p>'
        : '<p class="cite apparait">' + aRemplir('Ici, vos mots : pourquoi vous faites ce métier, qui sont vos animaux, votre façon de travailler avec les équipes.') + '</p><p class="signe apparait doux">À écrire avec vous</p>') +
      '</div></div></section>';

    // ses photos
    if (R.chez && R.chez.length) {
      h += '<section class="bloc serre" data-teinte="' + teinte(R.chez[0]) + '"><div class="mesure"><p class="etiq apparait">En images</p><h2 class="t2 apparait">' + e(chezNom(nom).charAt(0).toUpperCase() + chezNom(nom).slice(1)) + '</h2><div class="chez">' +
        R.chez.map(function (id, i) { var n = R.chez.length; var c = (i === 0 && n >= 3) ? 'g' : (n === 2 || (n === 4 && i > 0 && false)) ? 'm' : ''; return photo(id, c + ' apparait'); }).join('') + '</div></div></section>';
    }

    // pour les établissements
    h += '<section class="plein cartel-photo droite" data-teinte="' + teinte(R.etabBande) + '">' + photo(R.etabBande, 'travelling', ' data-sombre') +
      '<div class="boite apparait"><p class="etiq">Pour les directions et les équipes</p><h2 class="t2">Un projet se construit <em>avec vous</em>.</h2>' +
      '<ul class="reperes"><li><b>Une rencontre d’abord</b>, pour parler des personnes, des objectifs, de la salle.</li><li><b>Des animaux suivis</b> : carnet de santé, vaccins et traitements à jour, à montrer sur demande.</li>' +
      '<li><b>L’hygiène</b> : un protocole simple, convenu avec vous.</li><li><b>L’assurance</b> : ' + (F.assurance ? e(F.assurance) : aRemplir('ici, votre assurance professionnelle')) + '.</li></ul>' +
      '<div class="boutons">' + bt('#projet', 'Composer votre projet', 'fort', ' data-page="projet" data-ancre="composer"') + '</div></div></section>';

    h += suite('seance', 'Ensuite', 'Une séance, <em>pas à pas</em>.', R.suiteAccueil);
    return h;
  }

  function suite(page, etiq, titre, id) {
    return '<a class="plein suite" href="#' + page + '" data-page="' + page + '" data-teinte="' + teinte(id) + '" data-sombre>' + photo(id, 'travelling') +
      '<span class="texte-photo"><span class="etiq" style="display:block">' + etiq + '</span><span class="t1" style="display:block">' + titre + '</span></span></a>';
  }

  /* ---------------- une séance ---------------- */
  function seance() {
    var pas = [
      ['Quelques jours avant', 'On se rencontre', 'Avec la direction et l’équipe : qui participera, ce que l’on vise, les allergies et les peurs à connaître, la salle, le meilleur moment de la semaine.', ''],
      ['En arrivant', 'L’animal découvre les lieux', 'Il arrive au calme, il sent, il regarde. On installe son coin : de l’eau, un tapis, un endroit où se retirer.', 'Quelques minutes'],
      ['On s’installe', 'Le cercle', 'Un petit groupe, souvent quatre à huit personnes, ou une seule. Chacun à sa place, un membre de l’équipe présent.', ''],
      ['Les présentations', 'Bonjour', 'On dit son nom, on dit le sien. On regarde avant de toucher, on apprend comment il aime être approché.', ''],
      ['Le cœur de la séance', 'Le contact', 'Caresser, brosser, nourrir, tenir la laisse, le guider : chacun selon ses envies et ses possibilités, et selon l’animal.', 'Le temps le plus long'],
      ['Puis', 'Un temps à soi', 'Un jeu, un parcours, une histoire lue, des souvenirs. Ou simplement être là, l’animal contre soi.', ''],
      ['Pour finir', 'Au revoir', 'On se dit au revoir, on se lave les mains, l’animal se repose. On annonce la prochaine fois.', 'En tout, souvent 45 minutes à une heure'],
      ['Le lendemain', 'Quelques lignes pour l’équipe', 'Ce qui s’est passé, qui a participé et comment, ce que l’on garde pour la prochaine séance. Un bilan à chaque fin de cycle.', '']
    ];
    var h = '<section class="plein heros voile-bas" data-teinte="' + teinte(R.seanceHero) + '">' + photo(R.seanceHero, 'travelling', ' data-sombre') +
      '<div class="texte-photo"><p class="etiq">Une séance</p><h1 class="t1">Pas à pas, <em>du couloir au compte rendu</em>.</h1>' +
      '<p class="lead">Ce qui se passe, dans l’ordre. Les durées sont celles que l’on rencontre souvent : elles s’ajustent à chaque groupe et à chaque animal.</p></div></section>';
    h += '<section class="deroule" data-teinte="' + teinte(R.seance[4]) + '"><div class="ecran" data-sombre>' + R.seance.map(function (id, i) { return photo(id, i ? '' : 'actif', ' data-pas="' + i + '"'); }).join('') + '</div><div class="temps">' +
      pas.map(function (p, i) { return '<div class="pas' + (i ? '' : ' actif') + '" data-pas="' + i + '">' + photo(R.seance[i], 'tel') + '<p class="quand">' + p[0] + '</p><h2 class="t2">' + p[1] + '</h2><p>' + p[2] + '</p>' + (p[3] ? '<p class="duree">' + p[3] + '</p>' : '') + '</div>'; }).join('') +
      '</div></section>';
    h += '<section class="bloc" data-teinte="' + teinte(R.seance[5]) + '"><div class="mesure viser"><div><p class="etiq apparait">Ce que l’on peut viser</p><h2 class="t2 apparait">Touchez ce qui compte pour vous.</h2><p class="mots-choix apparait">' +
      OBJ.map(function (o, i) { return '<span class="mot-v"><button type="button" data-obj="' + i + '" aria-pressed="false">' + o[0] + '</button>' + (i < OBJ.length - 1 ? '<span class="virg">,</span></span> ' : '<span class="virg">.</span></span>'); }).join('') +
      '</p></div><div class="explique apparait" aria-live="polite"><p class="t3">' + OBJ[0][1] + '</p><p>' + OBJ[0][2] + '</p><p class="garde doux">Ce que vous touchez ici est repris dans votre demande de projet. Aucun résultat n’est promis : on observe, on note, on ajuste.</p></div></div></section>';
    h += '<section class="plein cartel-photo" data-teinte="' + teinte(R.prepare) + '">' + photo(R.prepare, 'travelling', ' data-sombre') +
      '<div class="boite apparait"><p class="etiq">De votre côté</p><h2 class="t2">Ce que l’établissement <em>prépare</em>.</h2><ul class="reperes">' +
      '<li><b>Une pièce calme</b>, toujours la même si possible.</li><li><b>Un membre de l’équipe</b> présent pendant la séance.</li><li><b>Le groupe</b>, choisi ensemble.</li><li><b>La liste</b> des allergies, des peurs et des précautions.</li><li><b>Un créneau régulier</b>, pour que la séance devienne un rendez-vous.</li></ul></div></section>';
    h += suite('publics', 'Ensuite', 'Pour qui, <em>et comment</em>.', R.suiteSeance);
    return h;
  }

  /* ---------------- pour qui ---------------- */
  function pourQui() {
    var h = '<section class="intro-page" data-teinte="' + teinte(R.chap[publics[0]][0]) + '"><div class="mesure"><p class="etiq apparait">Pour qui</p><h1 class="t1 apparait">Chacun <em>à sa manière</em>.</h1>' +
      '<p class="lead apparait">Les mêmes animaux, des séances différentes. Pour chaque public, deux regards : ce que vit la personne, et ce qu’en retient l’équipe.</p>' +
      '<p class="sommaire apparait">' + publics.map(function (k) { return '<a href="#ch-' + k + '" data-dans="ch-' + k + '">' + PUB[k].nom + '</a>'; }).join('') + '</p></div></section>';
    publics.forEach(function (k, i) {
      var d = PUB[k];
      h += '<section class="plein chapitre' + (i % 2 ? ' droite' : '') + '" id="ch-' + k + '" data-teinte="' + teinte(R.chap[k][0]) + '">' + photo(R.chap[k][0], 'travelling', ' data-sombre') +
        '<div class="boite apparait"><p class="etiq">' + (i + 1 < 10 ? '' : '') + d.ou + '</p><h2 class="t2">' + d.nom + '</h2>' +
        '<div class="regards" role="tablist"><button type="button" role="tab" aria-selected="true" data-r="0">Pour la personne</button><button type="button" role="tab" aria-selected="false" data-r="1">Pour l’équipe</button></div>' +
        '<div class="regard actif"><p>' + d.personne + '</p></div><div class="regard"><p>' + d.equipe + '</p></div></div></section>';
    });
    h += '<section class="bloc serre" data-teinte="' + teinte(R.chap[publics[0]][1] || R.moment) + '"><div class="mesure deux-col"><div><p class="etiq apparait">Où</p><h2 class="t2 apparait">' + e(aVille(ville).replace(/^./, function (c) { return c.toUpperCase(); })) + ' <em>et autour</em>.</h2></div><div class="apparait">' +
      '<p>' + (F.dans ? 'Les séances ont lieu ' + e(F.dans) + '. ' : '') + 'On intervient ' + AN.lieu + '.</p>' +
      (F.communes && F.communes.length ? '<p class="communes">' + F.communes.map(function (c, i, t) { return '<span>' + e(c) + (i < t.length - 1 ? ',' : '') + '</span>'; }).join(' ') + '</p>' : '<p>' + aRemplir('Ici, les communes où vous vous déplacez') + '</p>') + '</div></div></section>';
    h += suite('animaux', 'Ensuite', 'Les animaux, <em>et leur bien-être</em>.', R.suitePublics);
    return h;
  }

  /* ---------------- les animaux ---------------- */
  function animaux() {
    var h = '<section class="plein heros voile-bas" data-teinte="' + teinte(R.animauxHero) + '">' + photo(R.animauxHero, 'travelling', ' data-sombre') +
      '<div class="texte-photo"><p class="etiq">Les animaux</p><h1 class="t1">Choisis pour leur calme, <em>jamais forcés</em>.</h1>' +
      '<p class="lead">Habitués au monde, aux fauteuils, aux bruits, aux mains qui hésitent. Ils ont leurs pauses, leur eau, leur coin à eux, et le droit de s’éloigner.</p></div></section>';
    h += '<section class="planche" data-teinte="' + teinte(R.animauxHero) + '"><div class="mesure"><p class="etiq apparait">Planche contact</p><h2 class="t2 apparait">Touchez une image <em>pour l’agrandir</em>.</h2><div class="grille">' +
      R.planche.map(function (v, i) {
        var esp = ESP[v[0]], lab = v[0] === 'chez' ? 'Chez vous' : v[0] === 'autres' ? 'Vos autres animaux' : esp.nom;
        return '<button type="button" class="vue apparait" data-i="' + i + '">' + photo(v[1]) + '<span>' + lab + '<i>' + (v[0] === 'chez' || v[0] === 'autres' ? 'à présenter' : 'voir') + '</i></span></button>';
      }).join('') + '</div></div></section>';
    h += '<section class="bloc" data-teinte="' + teinte(R.soin) + '"><div class="mesure soin">' + photo(R.soin, 'apparait') + '<div><p class="etiq apparait">Leur santé, votre tranquillité</p><h2 class="t2 apparait">Ce que vous pouvez <em>demander à voir</em>.</h2><dl>' +
      '<dt class="apparait">Le suivi vétérinaire</dt><dd class="apparait">' + (F.veterinaire ? e(F.veterinaire) : 'Le carnet de santé de chaque animal : vaccins, vermifuges, traitements contre les parasites, visites chez le vétérinaire.') + '</dd>' +
      '<dt class="apparait">L’hygiène</dt><dd class="apparait">Des animaux propres et brossés, les mains lavées avant et après, un protocole convenu avec votre établissement (et avec les soignants à l’hôpital).</dd>' +
      '<dt class="apparait">Leur bien-être</dt><dd class="apparait">Des séances courtes, des pauses, pas plus d’interventions qu’ils ne peuvent en donner. Un animal fatigué ou inquiet ne travaille pas ce jour-là.</dd>' +
      '<dt class="apparait">L’assurance</dt><dd class="apparait">' + (F.assurance ? e(F.assurance) : aRemplir('Ici, votre assurance responsabilité civile professionnelle, avec l’attestation à fournir.')) + '</dd>' +
      '<dt class="apparait">La formation</dt><dd class="apparait">' + (F.formation ? e(F.formation) : aRemplir('Ici, votre parcours et vos formations, avec vos mots.')) + '</dd></dl></div></div></section>';
    h += suite('projet', 'Ensuite', 'Un projet pour <em>votre établissement</em>.', R.suiteAnimaux);
    return h;
  }

  /* ---------------- votre établissement ---------------- */
  var TYPES = Object.keys(ETAB);
  function projet() {
    var td = typeDefaut();
    var h = '<section class="projet" id="composer" data-teinte="' + teinte(R.etab[td]) + '"><div class="ecran" data-sombre>' + TYPES.map(function (t) { return photo(R.etab[t], t === td ? 'actif' : '', ' data-type="' + t + '"'); }).join('') +
      '<div class="legende"><p class="etiq">Votre établissement</p><p class="t3" id="leg-type">' + ETAB[td].leg + '</p></div></div>' +
      '<div class="compose"><p class="etiq">Composer votre projet</p><h1 class="t2">Parlons de <em>votre projet</em>.</h1>' +
      '<p class="lead">Quelques choix, vos coordonnées : votre demande est prête à envoyer à ' + e(prenom || nom) + '.</p><div style="height:2.2em"></div>' +
      q('type', 'Vous êtes', TYPES.map(function (t) { return [t, ETAB[t].nom]; }), false, td) +
      q('groupe', 'Pour combien de personnes', [['un', 'Une personne'], ['petit', '2 à 4'], ['moyen', '5 à 8'], ['plus', 'Plus, à voir ensemble']], false, 'moyen') +
      q('rythme', 'À quel rythme', [['decouverte', 'Une séance pour découvrir'], ['cycle', 'Un cycle de quelques séances'], ['semaine', 'Chaque semaine'], ['avoir', 'À définir ensemble']], false, 'decouverte') +
      q('obj', 'Ce qui compte pour vous', OBJ.map(function (o, i) { return [String(i), o[1]]; }), true) +
      (especes.length > 1 ? q('esp', 'Les animaux', especes.map(function (k) { return [k, ESP[k].nom.replace(/^(Le |La |L’)/, '').replace(/^./, function (c) { return c.toUpperCase(); })]; }), true) : '') +
      q('quand', 'Pour commencer', [['vite', 'Dès que possible'], ['trimestre', 'Ce trimestre'], ['rentree', 'À la rentrée'], ['avoir', 'À définir']], false, 'avoir') +
      '<fieldset class="q"><legend>Pour vous répondre</legend><div class="champs">' +
      '<label>Nom de l’établissement<input name="etab" autocomplete="organization"></label><label>Commune<input name="commune" autocomplete="address-level2"></label>' +
      '<label>Votre nom<input name="qui" autocomplete="name"></label><label>Votre fonction<input name="fonction" placeholder="direction, animation, éducateur..."></label>' +
      '<label class="large">Un mot (facultatif)<textarea name="mot" placeholder="Les personnes, la salle, une contrainte, une envie..."></textarea></label></div></fieldset>' +
      '<div class="feuille" aria-live="polite"><p class="etiq">Votre demande</p><p class="t3">Projet de médiation animale</p><dl id="recap"></dl><div class="message" id="message"></div>' +
      '<div class="boutons">' + (F.mobile ? '<a class="bt fort" id="envoi-sms" href="#">Envoyer par SMS <span class="fl" aria-hidden="true">→</span></a>' : '') +
      (F.mail ? '<a class="bt' + (F.mobile ? '' : ' fort') + '" id="envoi-mail" href="#">Envoyer par mail <span class="fl" aria-hidden="true">→</span></a>' : '') +
      '<button class="bt" type="button" id="copier">Copier le message</button></div>' +
      '</div></div></section>';

    h += '<section class="bloc" data-teinte="' + teinte(R.questions) + '"><div class="mesure deux-col"><div><p class="etiq apparait">Questions des établissements</p><h2 class="t2 apparait">Ce que l’on nous <em>demande souvent</em>.</h2></div><div class="questions apparait">' +
      [['Et les allergies, les peurs ?', 'On les connaît avant la première séance. Une personne allergique ou qui a peur ne participe pas, ou regarde de loin si elle le souhaite. Personne n’est jamais obligé de toucher.'],
       ['Et l’hygiène ?', 'Les animaux sont propres, brossés et suivis par un vétérinaire. Les mains se lavent avant et après. À l’hôpital, le protocole est validé par l’équipe d’hygiène.'],
       ['Faut-il une salle particulière ?', 'Une pièce calme suffit, sans passage, avec un point d’eau à proximité. Pour les personnes alitées, une visite en chambre peut se préparer avec l’équipe.'],
       ['Qui est responsable de l’animal ?', 'L’intervenant' + (elle ? 'e' : '') + ', toujours présent' + (elle ? 'e' : '') + ' : l’animal ne reste jamais seul avec le groupe. Un membre de l’équipe reste aussi dans la salle.'],
       ['Comment commencer ?', 'Par une rencontre, puis une séance pour découvrir. Si elle convient à tous, on construit un cycle, avec un bilan à la fin.'],
       ['Et les tarifs ?', (F.tarifs ? e(F.tarifs) : aRemplir('Ici, vos tarifs : séance, cycle, déplacement.')) + ' Un devis est établi pour chaque projet.']
      ].map(function (x) { return '<details><summary>' + x[0] + '</summary><p>' + x[1] + '</p></details>'; }).join('') + '</div></div></section>';
    return h;
  }
  function q(cle, titre, opts, multi, def) {
    return '<fieldset class="q"><legend>' + titre + '</legend><div class="choix" data-q="' + cle + '"' + (multi ? ' data-multi="1"' : '') + '>' +
      opts.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === def ? 'true' : 'false') + '">' + o[1] + '</button>'; }).join('') + '</div></fieldset>';
  }

  /* ---------------- pied de page ---------------- */
  function pied() {
    var idees = ['Nos animaux, un par un', 'Un projet en EHPAD, raconté', 'Les ateliers ' + (an === 'chien' ? 'lecture avec le chien' : an === 'cheval' ? 'au pré' : 'à la ferme'), 'Former les équipes', 'L’agenda des séances', 'Ils en parlent'];
    var reseaux = [];
    if (F.facebook) reseaux.push('<li><a href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a></li>');
    if (F.instagram) reseaux.push('<li><a href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a></li>');
    return '<footer class="pied" data-teinte="' + teinte(R.fin) + '" data-sombre>' + photo(R.fin, 'travelling') + '<div class="dans">' +
      '<p class="etiq">' + e(nom) + '</p><p class="t1">Au plaisir <em>de la rencontre</em>.</p><div class="boutons">' + bt('#projet', 'Composer une demande', 'clair', ' data-page="projet" data-ancre="composer"') + (telLien ? '<a class="bt" href="' + telLien + '">' + e(telTxt) + '</a>' : '') + '</div>' +
      '<div class="cols"><div><h4>' + e(metier) + '</h4><ul><li>' + e(nom) + '</li><li>' + e(ville) + (F.cp ? ' (' + e(F.cp) + ')' : '') + '</li>' + (telTxt ? '<li><a href="' + telLien + '">' + e(telTxt) + '</a></li>' : '') + (F.mail ? '<li><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></li>' : '') + reseaux.join('') + '</ul></div>' +
      '<div><h4>Les pages</h4><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '" data-page="' + p.id + '">' + p.nom + '</a></li>'; }).join('') + '</ul></div>' +
      '<div><h4>Et autant de pages que vous voulez</h4><ul>' + idees.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
      '<p class="credits">La médiation animale accompagne et ne remplace aucun soin. ' + (F.siret ? 'SIRET ' + e(F.siret) + '. ' : '') + 'Photos d’illustration, à remplacer par les vôtres : ' + (F.credits || []).map(e).join(', ') + ' (Pexels).</p>' +
      '<div class="bas"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span><span class="reponse">Cette maquette vous plaît ? Répondez simplement au message.</span>' +
      '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div></div></footer>';
  }

  /* ---------------- construction ---------------- */
  var corps = { accueil: accueil, seance: seance, publics: pourQui, animaux: animaux, projet: projet };
  var html = '<div class="lumiere" aria-hidden="true"></div>' + entete() + menu() +
    '<div class="rideau" aria-hidden="true"></div>' +
    '<main>' + PAGES.map(function (p) { return '<div class="page" id="page-' + p.id + '" data-nom="' + p.id + '">' + corps[p.id]() + '</div>'; }).join('') + '</main>' + pied() +
    '<div class="agrand" role="dialog" aria-modal="true" aria-label="Agrandissement"></div>';
  document.body.insertAdjacentHTML('beforeend', html);
  // typographie : jamais de « ? » ou de « : » seul en début de ligne (espace insécable)
  function insecables(racine) {
    var tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) { var t = n.nodeValue; if (/ [?!:;»]|« /.test(t) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) n.nodeValue = t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  }
  insecables(document.body);
  // questions : ouverture et fermeture qui glissent (hauteur animée), jamais brutales
  Array.prototype.forEach.call(document.querySelectorAll('.questions details'), function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (ev) {
      ev.preventDefault(); if (d.__anim) return;
      var debut = d.offsetHeight, fin;
      if (d.open) { d.classList.add('ferme'); fin = s.offsetHeight + 1; } else { d.open = true; fin = d.offsetHeight; }
      d.__anim = 1; d.style.overflow = 'hidden'; d.style.height = debut + 'px'; d.offsetHeight;
      d.style.transition = 'height .65s cubic-bezier(.4, 0, .2, 1)'; d.style.height = fin + 'px';
      setTimeout(function () { if (d.classList.contains('ferme')) { d.open = false; d.classList.remove('ferme'); } d.style.height = d.style.overflow = d.style.transition = ''; d.__anim = 0; if (lenis) lenis.resize(); }, 680);
    });
  });

  var lumiere = $('.lumiere'), tete = $('.tete'), barre = $('.barre'), rideau = $('.rideau');
  var PAPIER = getComputedStyle(H).getPropertyValue('--papier').trim() || '#f4efe7';

  /* ---------------- couleurs ---------------- */
  function rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function melange(a, b, t) { var x = rgb(a), y = rgb(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }).join(',') + ')'; }
  var teinteActuelle = '';
  function lumierePour(t) {
    if (!t || t === teinteActuelle) return;
    teinteActuelle = t;
    var c = melange(PAPIER, t, 0.2);
    lumiere.style.backgroundColor = c;
    barre.style.backgroundColor = tete.classList.contains('sur-photo') ? 'transparent' : c;
  }

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (!calme && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.2, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0); }
  function allerA(el) { if (!el) return; var y = el.getBoundingClientRect().top + window.scrollY - 70; if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo(0, y); }

  /* ---------------- mise au point des photos ---------------- */
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  function charger(fig, force) {
    if (fig.__charge) return; fig.__charge = 1;
    var id = fig.getAttribute('data-ph'), img = fig.querySelector('img.net'); if (!id || !img) return;
    var l = Math.max(fig.clientWidth, fig.clientHeight * 1.5) * dpr, grand = l > 1700 || (force && innerWidth * dpr > 1700) ? 2 : (force || l > 860) ? 1 : 0;
    img.onload = function () { fig.__pret = 1; if (fig.__vue || fixe || calme) mettreAuPoint(fig); };
    img.src = src(id, grand);
  }
  function mettreAuPoint(fig) { if (fig.__pret) { fig.classList.add('nette'); } }
  var ioCharge = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { charger(x.target); ioCharge.unobserve(x.target); } }); }, { rootMargin: '600px 0px' });
  var ioVue = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      var f = x.target;
      if (x.isIntersecting) { f.__vue = 1; f.classList.add('en-vue'); if (f.__pret) setTimeout(function () { mettreAuPoint(f); }, 120); }
      else f.classList.remove('en-vue');
    });
  }, { threshold: 0.12 });
  function observerPhotos(racine) { $$('.photo[data-ph]', racine).forEach(function (f) { if (f.__obs) return; f.__obs = 1; ioCharge.observe(f); ioVue.observe(f); }); }

  /* apparitions */
  var ioApp = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); ioApp.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
  function observerApparitions(racine) { $$('.apparait, .mots-un', racine).forEach(function (el) { ioApp.observe(el); }); }

  /* la lumière de la photo : la section qui passe au milieu de l'écran donne sa teinte */
  var ioTeinte = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) lumierePour(x.target.getAttribute('data-teinte')); }); }, { rootMargin: '-50% 0px -50% 0px' });
  $$('[data-teinte]').forEach(function (el) { ioTeinte.observe(el); });

  /* l'en-tête passe en clair sur les photos */
  var sombres = new Set();
  var ioSombre = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) sombres.add(x.target); else sombres.delete(x.target); });
    verifierTete();
  }, { rootMargin: '0px 0px -60% 0px' });
  // l'en-tête est « sur photo » quand le milieu de sa barre passe au-dessus d'une photo sombre
  function verifierTete() {
    if (!sombres || !barre) return;
    var rb = barre.getBoundingClientRect(), y = Math.round(rb.top + rb.height / 2), W = innerWidth, sur = sombres.size > 0, texte = false;
    // trois points sous la barre : il suffit qu'un seul tombe sur un cartel clair pour que la barre reprenne son fond
    if (sur) [0.12, 0.55, 0.86].forEach(function (k) {
      if (!sur) return;
      var pile = document.elementsFromPoint(Math.round(W * k), y), el = null;
      for (var i = 0; i < pile.length; i++) { if (!pile[i].closest('.tete, .lumiere, .rideau, .ouv-nom') && pile[i] !== H && pile[i] !== document.body) { el = pile[i]; break; } }
      if (!el || el.closest('.boite, .cartel, .disp-b .ouverture .texte-photo, .disp-c .ouverture .texte-photo') || !el.closest('[data-sombre], .photo, .plein')) sur = false;
      // du texte (titre, lien, paragraphe) sous la barre : elle prend un fond plein pour ne pas s'y mêler
      if (sur && !texte) [y, Math.round(rb.bottom - 3)].forEach(function (yy) {
        var p2 = document.elementsFromPoint(Math.round(W * k), yy);
        for (var j = 0; j < p2.length; j++) { var x = p2[j]; if (x.closest('.tete, .lumiere, .rideau, .ouv-nom') || x === H || x === document.body) continue; if (!x.closest('.photo') && x.matches('h1, h2, h3, h4, p, a, li, dt, dd, button, label, blockquote, em, b, span')) texte = true; break; }
      });
    });
    if (sur !== tete.classList.contains('sur-photo')) tete.classList.toggle('sur-photo', sur);
    tete.classList.toggle('sur-texte', sur && texte);
    barre.style.backgroundColor = sur ? (texte ? 'var(--profond)' : 'transparent') : (lumiere.style.backgroundColor || '');
  }
  function observerSombres() {
    $$('[data-sombre]').forEach(function (el) {
      var fig = el.matches('.photo') ? el : null;
      // au téléphone, un cartel sous la photo : seule la photo compte
      ioSombre.observe(fig || el);
    });
  }
  observerSombres();

  /* travelling : en pause hors écran (géré par .en-vue sur la photo) */

  /* ---------------- trois plans : du plan large au gros plan ---------------- */
  var plans = $('.plans'), zoomFig = plans && plans.querySelector('[data-zoom]'), zoomCadre = zoomFig && zoomFig.querySelector('.cadre');
  var cartels = plans ? $$('.cartel', plans) : [], regle = plans ? $$('.regle span', plans) : [];
  var mesures = { haut: 0, long: 1, vh: innerHeight, vw: innerWidth };
  function mesurer() {
    mesures.vh = innerHeight; mesures.vw = innerWidth;
    if (plans && plans.offsetParent !== null) { var r = plans.getBoundingClientRect(); mesures.haut = r.top + window.scrollY; mesures.long = Math.max(1, plans.offsetHeight - innerHeight); }
  }
  var phaseActuelle = 0;
  function auDefilement() {
    var y = lenis ? lenis.scroll : window.scrollY;
    tete.style.transform = y > 40 ? 'translateY(-' + (tete.__apercu || 0) + 'px)' : '';
    verifierTete();
    if (!plans || !zoomCadre || plans.offsetParent === null || calme) return;
    var p = (y - mesures.haut) / mesures.long; if (p < -0.2 || p > 1.2) return;
    p = Math.max(0, Math.min(1, p));
    var q = p < .12 ? 0 : p > .88 ? 1 : (p - .12) / .76; q = q * q * (3 - 2 * q);
    var Z = mesures.vw < 760 ? 1.9 : 2.15, s = 1 + (Z - 1) * q;
    var fx = parseFloat(zoomFig.style.getPropertyValue('--fx')) / 100, fy = parseFloat(zoomFig.style.getPropertyValue('--fy')) / 100;
    var W = mesures.vw, Hh = mesures.vh, ox = fx * W, oy = fy * Hh;
    var tx = (W / 2 - ox) * q, ty = (Hh / 2 - oy) * q;
    tx = Math.max(W - ox - (W - ox) * s, Math.min(ox * (s - 1), tx)); ty = Math.max(Hh - oy - (Hh - oy) * s, Math.min(oy * (s - 1), ty));
    zoomCadre.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
    var ph = p < .36 ? 0 : p < .7 ? 1 : 2;
    if (ph !== phaseActuelle) {
      phaseActuelle = ph;
      cartels.forEach(function (c, i) { c.classList.toggle('actif', i === ph); });
      regle.forEach(function (c, i) { c.classList.toggle('actif', i === ph); });
    }
  }
  if (lenis) lenis.on('scroll', auDefilement); else addEventListener('scroll', auDefilement, { passive: true });
  addEventListener('resize', function () { mesurer(); mesurerApercu(); auDefilement(); });
  function mesurerApercu() { var a = $('.apercu'); tete.__apercu = a ? a.offsetHeight : 0; }
  mesurerApercu();

  /* ---------------- une séance : le déroulé ---------------- */
  var ioPas = new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      if (!x.isIntersecting) return;
      var i = x.target.getAttribute('data-pas');
      $$('.deroule .pas').forEach(function (p) { p.classList.toggle('actif', p === x.target); });
      $$('.deroule .ecran .photo').forEach(function (f) { f.classList.toggle('actif', f.getAttribute('data-pas') === i); });
    });
  }, { rootMargin: '-45% 0px -45% 0px' });
  $$('.deroule .pas').forEach(function (p) { ioPas.observe(p); });

  /* ---------------- pour qui : les lignes changent la photo ---------------- */
  var pq = $('.pourqui'), pqTouche = false, pqI = 0, pqMinuteur = null;
  function pqMontrer(k) {
    if (!pq) return;
    $$('.lignes li', pq).forEach(function (li) { li.classList.toggle('actif', li.firstChild.getAttribute('data-pub') === k); });
    $$('.photo[data-pub]', pq).forEach(function (f) { var a = f.getAttribute('data-pub') === k; f.classList.toggle('actif', a); if (a) charger(f); });
    pq.setAttribute('data-teinte', teinte(R.pourqui[k])); lumierePour(teinte(R.pourqui[k]));
  }
  if (pq) {
    $$('.lignes button', pq).forEach(function (b) {
      var k = b.getAttribute('data-pub');
      b.addEventListener('mouseenter', function () { pqTouche = true; pqMontrer(k); });
      b.addEventListener('focus', function () { pqTouche = true; pqMontrer(k); });
      b.addEventListener('click', function () { pqTouche = true; pqMontrer(k); });
    });
    if (!calme && publics.length > 1) {
      var ioPq = new IntersectionObserver(function (es) {
        es.forEach(function (x) {
          clearInterval(pqMinuteur);
          if (x.isIntersecting) pqMinuteur = setInterval(function () { if (pqTouche) return; pqI = (pqI + 1) % publics.length; pqMontrer(publics[pqI]); }, 4200);
        });
      }, { threshold: 0.5 });
      ioPq.observe(pq);
    }
  }

  /* ---------------- ce que l'on peut viser (repris dans la demande) ---------------- */
  var S = { type: typeDefaut(), groupe: 'moyen', rythme: 'decouverte', obj: [], esp: [], quand: 'avoir' };
  $$('.mots-choix button').forEach(function (b) {
    b.addEventListener('click', function () {
      var i = b.getAttribute('data-obj'), on = S.obj.indexOf(i) < 0;
      if (on) S.obj.push(i); else S.obj.splice(S.obj.indexOf(i), 1);
      var x = $('.viser .explique'), o = OBJ[+i];
      x.querySelector('.t3').textContent = o[1]; x.querySelector('.t3 + p').textContent = o[2];
      synchroniser(); rediger();
    });
  });
  function synchroniser() {
    $$('.mots-choix button').forEach(function (b) { var on = S.obj.indexOf(b.getAttribute('data-obj')) >= 0; b.classList.toggle('actif', on); b.setAttribute('aria-pressed', on); });
    $$('.choix[data-q="obj"] button').forEach(function (b) { b.setAttribute('aria-pressed', S.obj.indexOf(b.getAttribute('data-v')) >= 0); });
  }

  /* ---------------- pour qui : deux regards ---------------- */
  $$('.regards').forEach(function (g) {
    var boite = g.parentNode;
    $$('button', g).forEach(function (b) {
      b.addEventListener('click', function () {
        var r = +b.getAttribute('data-r');
        $$('button', g).forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        $$('.regard', boite).forEach(function (x, i) { x.classList.toggle('actif', i === r); });
      });
    });
  });

  /* ---------------- planche contact et agrandissement ---------------- */
  var ag = $('.agrand'), agI = 0, avantAg = null;
  function agMontrer(i) {
    var v = R.planche[i]; if (!v) return; agI = i;
    var esp = ESP[v[0]], chez = v[0] === 'chez', autres = v[0] === 'autres';
    ag.innerHTML = photo(v[1]) + '<div class="fiche"><p class="etiq">' + (chez ? e(chezNom(nom)) : autres ? 'Vos autres animaux' : 'Planche contact, ' + (i + 1) + ' sur ' + R.planche.length) + '</p>' +
      '<h3 class="t2">' + (chez ? 'Vos animaux, <em>chez vous</em>' : autres ? 'Et les autres ?' : esp.nom) + '</h3>' +
      (chez || autres ? '<p>' + aRemplir('Ici, chacun de vos animaux : son nom, son âge, son caractère, ce qu’il aime faire en séance.') + '</p>'
        : '<h4>Ce qu’il apporte souvent</h4><p>' + esp.apporte + '</p><h4>Ce qu’il lui faut</h4><p>' + esp.besoin + '</p><h4>Chez ' + e(prenom || nom) + '</h4><p>' + aRemplir('Son nom, son âge, son caractère, à écrire avec vous.') + '</p>') +
      '</div><div class="ctl"><button type="button" data-ag="-1" aria-label="Image précédente">←</button><button type="button" data-ag="1" aria-label="Image suivante">→</button><button type="button" data-ag="0">Fermer</button></div>';
    var f = ag.querySelector('.photo'); charger(f, true); f.__vue = 1; setTimeout(function () { mettreAuPoint(f); }, 60);
  }
  function agOuvrir(i) { avantAg = document.activeElement; agMontrer(i); ag.classList.add('ouvert'); if (lenis) lenis.stop(); setTimeout(function () { var b = ag.querySelector('[data-ag="0"]'); if (b) b.focus(); }, 50); }
  function agFermer() { ag.classList.remove('ouvert'); if (lenis) lenis.start(); if (avantAg) avantAg.focus(); }
  $$('.planche .vue').forEach(function (b) { b.addEventListener('click', function () { agOuvrir(+b.getAttribute('data-i')); }); });
  ag.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ag]'); if (!b) return;
    var d = +b.getAttribute('data-ag'); if (!d) agFermer(); else agMontrer((agI + d + R.planche.length) % R.planche.length);
  });

  /* ---------------- composer le projet ---------------- */
  $$('.choix').forEach(function (g) {
    var cle = g.getAttribute('data-q'), multi = g.hasAttribute('data-multi');
    $$('button', g).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (multi) { var a = S[cle], k = a.indexOf(v); if (k < 0) a.push(v); else a.splice(k, 1); $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', a.indexOf(x.getAttribute('data-v')) >= 0); }); }
        else { S[cle] = v; $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }
        if (cle === 'type') montrerType(v);
        if (cle === 'obj') synchroniser();
        rediger();
      });
    });
  });
  function montrerType(t) {
    $$('.projet .ecran .photo').forEach(function (f) { var a = f.getAttribute('data-type') === t; f.classList.toggle('actif', a); if (a) { charger(f); f.__vue = 1; setTimeout(function () { mettreAuPoint(f); }, 80); } });
    var l = $('#leg-type'); if (l) l.textContent = ETAB[t].leg;
    var s = $('.projet'); s.setAttribute('data-teinte', teinte(R.etab[t])); lumierePour(teinte(R.etab[t]));
  }
  $$('.champs input, .champs textarea').forEach(function (i) { i.addEventListener('input', rediger); });
  var GROUPE = { un: 'une personne', petit: '2 à 4 personnes', moyen: '5 à 8 personnes', plus: 'un groupe plus grand, à voir ensemble' };
  var RYTHME = { decouverte: 'une séance pour découvrir', cycle: 'un cycle de quelques séances', semaine: 'une séance chaque semaine', avoir: 'un rythme à définir ensemble' };
  var QUAND = { vite: 'dès que possible', trimestre: 'ce trimestre', rentree: 'à la rentrée', avoir: 'à définir' };
  function val(n) { var i = $('.champs [name="' + n + '"]'); return i ? i.value.trim() : ''; }
  function rediger() {
    var t = ETAB[S.type], objs = S.obj.map(function (i) { return OBJ[+i][0]; }), esps = S.esp.map(function (k) { return ESP[k].pl; });
    var lignes = [['Établissement', t.court + (val('etab') ? ', ' + val('etab') : '') + (val('commune') ? ' (' + val('commune') + ')' : '')], ['Pour', t.pour + ', ' + GROUPE[S.groupe]], ['Rythme', RYTHME[S.rythme]],
      ['Ce qui compte', objs.join(', ')], ['Animaux', esps.join(', ')], ['Pour commencer', QUAND[S.quand]], ['Contact', [val('qui'), val('fonction')].filter(Boolean).join(', ')]];
    if (especes.length < 2) lignes.splice(4, 1);
    $('#recap').innerHTML = lignes.map(function (l) { return '<dt>' + l[0] + '</dt><dd' + (l[1] ? '' : ' class="vide"') + '>' + e(l[1] || 'à préciser') + '</dd>'; }).join('');
    var m = 'Bonjour' + (prenom ? ' ' + prenom : '') + ',\n' +
      (S.type === 'famille' ? 'Je vous écris pour un proche.' : 'Je vous écris pour notre établissement (' + t.court + (val('etab') ? ', ' + val('etab') : '') + (val('commune') ? ', ' + val('commune') : '') + ').') + '\n' +
      'Nous aimerions ' + RYTHME[S.rythme] + ' de médiation animale, pour ' + t.pour + ' (' + GROUPE[S.groupe] + ').\n' +
      (objs.length ? 'Ce qui compte pour nous : ' + objs.join(', ') + '.\n' : '') +
      (esps.length && especes.length > 1 ? 'Animaux souhaités : ' + esps.join(', ') + '.\n' : '') +
      'Pour commencer : ' + QUAND[S.quand] + '.\n' + (val('mot') ? val('mot') + '\n' : '') +
      'Pouvons-nous en parler ?\n' + ([val('qui'), val('fonction')].filter(Boolean).join(', ') || '');
    $('#message').textContent = m;
    var sms = $('#envoi-sms'), mail = $('#envoi-mail');
    if (sms) sms.href = 'sms:' + (F.mobile || '').replace(/\s/g, '') + '?&body=' + encodeURIComponent(m);
    if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Projet de médiation animale') + '&body=' + encodeURIComponent(m);
  }
  var cp = $('#copier');
  if (cp) cp.addEventListener('click', function () {
    var t = $('#message').textContent;
    var fin = function () { cp.textContent = 'Message copié'; setTimeout(function () { cp.textContent = 'Copier le message'; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(fin, fin); else fin();
  });
  rediger();

  /* ---------------- pages et transition (mise au point) ---------------- */
  var pageActive = null, enCours = false;
  function afficher(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-nom') === id); });
    pageActive = id;
    $$('[data-page]').forEach(function (a) { if (a.closest('.nav') || a.closest('.menu')) { if (a.getAttribute('data-page') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); } });
    var pg = $('#page-' + id);
    observerPhotos(pg); observerApparitions(pg);
    observerPhotos($('.pied'));
    var t = pg.querySelector('[data-teinte]'); teinteActuelle = ''; lumierePour(t && t.getAttribute('data-teinte'));
    setTimeout(function () { mesurer(); auDefilement(); ajuster(pg); }, 30);
    if (lenis) lenis.resize();
  }
  function aller(id, ancre) {
    if (enCours) return;
    fermerMenu(); if (ag && ag.classList.contains('ouvert')) agFermer();
    if (id === pageActive) { if (ancre) allerA(document.getElementById(ancre)); else if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (calme) { afficher(id); enHaut(); if (ancre) setTimeout(function () { allerA(document.getElementById(ancre)); }, 60); return; }
    enCours = true;
    var pid = premiere(id), p = PAGES.filter(function (x) { return x.id === id; })[0];
    rideau.innerHTML = photo(pid).replace(/<span class="illu">.*?<\/span>/, '') + '';
    var f = rideau.querySelector('.photo'); charger(f, true);
    rideau.classList.add('visible');
    setTimeout(function () {
      afficher(id); enHaut();
      rideau.classList.add('titre');
      f.__vue = 1; mettreAuPoint(f);
      // la première photo de la page arrive déjà nette : c'est la même image que celle du rideau
      var premiereFig = $('#page-' + id + ' .photo[data-ph="' + pid + '"]');
      if (premiereFig) { charger(premiereFig, true); premiereFig.__vue = 1; }
    }, 420);
    setTimeout(function () { mettreAuPoint(f); }, 680);
    setTimeout(function () {
      var premiereFig = $('#page-' + id + ' .photo[data-ph="' + pid + '"]'); if (premiereFig) mettreAuPoint(premiereFig);
      rideau.classList.remove('visible', 'titre'); enCours = false;
      if (ancre) setTimeout(function () { allerA(document.getElementById(ancre)); }, 250);
    }, 1300);
    try { history.replaceState(null, '', '#' + id); } catch (x) {}
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-page]');
    if (a && rideau) { if (ev.clientX || ev.clientY) { rideau.style.setProperty('--cx', ev.clientX + 'px'); rideau.style.setProperty('--cy', ev.clientY + 'px'); } else { rideau.style.removeProperty('--cx'); rideau.style.removeProperty('--cy'); } }
    if (a) { ev.preventDefault(); aller(a.getAttribute('data-page'), a.getAttribute('data-ancre')); return; }
    var d = ev.target.closest('[data-dans]');
    if (d) { ev.preventDefault(); allerA(document.getElementById(d.getAttribute('data-dans'))); }
  });

  // un lien vers « #seance » tapé ou collé dans la barre d'adresse ouvre la page
  addEventListener('hashchange', function () {
    var h = (location.hash || '').replace('#', '');
    if (h !== pageActive && PAGES.some(function (p) { return p.id === h; })) aller(h);
  });

  /* menu du téléphone */
  var mn = $('.menu'), ouvrirB = $('.ouvrir');
  function fermerMenu() { if (!mn.classList.contains('ouvert')) return; mn.classList.remove('ouvert'); ouvrirB.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  ouvrirB.addEventListener('click', function () { mn.classList.add('ouvert'); ouvrirB.setAttribute('aria-expanded', 'true'); observerPhotos(mn); $$('.photo', mn).forEach(function (f) { charger(f); f.__vue = 1; setTimeout(function () { mettreAuPoint(f); }, 200); }); if (lenis) lenis.stop(); setTimeout(function () { $('.fermer', mn).focus(); }, 60); });
  $('.fermer', mn).addEventListener('click', function () { fermerMenu(); ouvrirB.focus(); });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') { if (ag.classList.contains('ouvert')) agFermer(); else fermerMenu(); }
    if (ag.classList.contains('ouvert') && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) agMontrer((agI + (ev.key === 'ArrowRight' ? 1 : -1) + R.planche.length) % R.planche.length);
  });

  /* titres : jamais coupés au milieu d'un mot (on réduit si un mot dépasse) */
  function ajuster(racine) {
    $$('.t1, .t2', racine).forEach(function (el) {
      if (!el.offsetWidth) return;
      el.style.fontSize = '';
      var n = 0, fs = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth + 1 && n < 10) { fs *= 0.93; el.style.fontSize = fs + 'px'; n++; }
    });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuster(document); mesurer(); });

  /* ---------------- départ ---------------- */
  var depart = (location.hash || '').replace('#', '');
  if (!PAGES.some(function (p) { return p.id === depart; })) depart = 'accueil';
  afficher(depart);
  observerPhotos($('.pied'));
  addEventListener('load', function () { mesurer(); ajuster(document); auDefilement(); });

  /* ---------------- l'ouverture : une mise au point, du nom vers la photo ----------------
     La photo d'accueil est déjà à sa place, plein cadre, mais floue et sombre, comme un objectif qui cherche ; le nom de
     l'activité est net au milieu. Pendant le chargement (polices et photo nette vraiment prêtes), la scène s'éclaire peu
     à peu. Puis la mise au point bascule, comme au cinéma : le nom se brouille et s'efface, la photo devient nette, et
     le texte de l'accueil se pose. p : chargement, q : transition. ?gel=0.4 fige une image (1.5 : la transition à moitié). */
  function borneO(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function seg(x, a, b) { return borneO((x - a) / (b - a)); }
  function sortie(x) { return 1 - Math.pow(1 - x, 3); }
  function doux(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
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
    var hero = depart === 'accueil' ? $('#page-accueil .heros.ouverture') : null;
    if (!H.classList.contains('chargement') || !hero) { H.classList.remove('chargement'); return; }
    if (lenis) lenis.stop();
    var figs = $$('.photo[data-ph]', hero), cadres = figs.map(function (f) { return $('.cadre', f); }), nets = figs.map(function (f) { return $('img.net', f); });
    var textes = $$('.texte-photo > *', hero), carte = $('.texte-photo', hero), haut = [tete].concat($$('.photo .illu', hero));
    var nm = document.createElement('p'); nm.className = 'ouv-nom'; nm.setAttribute('aria-hidden', 'true'); nm.textContent = nom;
    document.body.appendChild(nm);
    var avecCarte = H.classList.contains('disp-b') || H.classList.contains('disp-c');
    figs.forEach(function (f) { charger(f, true); f.__vue = 1; });
    nets.concat(textes, carte ? [carte] : []).forEach(function (x) { if (x) x.style.transition = 'none'; });
    ouvrir({
      duree: 1150, tr: 1300,
      attendre: [document.fonts ? document.fonts.ready : 0].concat(nets.map(function (i) {
        return new Promise(function (ok) { if (!i) return ok(); function fait() { (i.decode ? i.decode() : Promise.resolve()).then(ok, ok); } if (i.complete && i.naturalWidth) fait(); else { i.addEventListener('load', fait); i.addEventListener('error', ok); } });
      })),
      rendu: function (p, q) {
        /* la photo : floue et sombre, elle s'éclaire ; puis la mise au point */
        var f = doux(seg(q, .05, .75)), fl = (46 - 20 * sortie(p)) * (1 - f), lum = (.32 + .3 * sortie(p)) + (1 - .62) * f;
        cadres.forEach(function (c) { c.style.filter = fl > .3 || lum < .995 ? 'blur(' + fl.toFixed(1) + 'px) brightness(' + lum.toFixed(3) + ')' : ''; });
        nets.forEach(function (i) { if (i) i.style.opacity = Math.max(seg(p, .4, 1) * .6, f); });
        /* le nom, net pendant le chargement, se brouille quand la mise au point passe sur la photo */
        var n = seg(p, 0, .45), s = doux(seg(q, 0, .55));
        /* le nom se tient au milieu de la partie visible des photos (au téléphone, la carte du texte est dessous) */
        var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        figs.forEach(function (fg) { var r = fg.getBoundingClientRect(); x0 = Math.min(x0, r.left); x1 = Math.max(x1, r.right); y0 = Math.min(y0, r.top); y1 = Math.max(y1, r.bottom); });
        x0 = Math.max(0, x0); x1 = Math.min(innerWidth, x1); y0 = Math.max(0, y0); y1 = Math.min(innerHeight, y1);
        if (x1 - x0 > 120 && y1 - y0 > 160) { nm.style.left = ((x0 + x1) / 2).toFixed(1) + 'px'; nm.style.top = ((y0 + y1) / 2).toFixed(1) + 'px'; }
        nm.style.opacity = (sortie(n) * (1 - s)).toFixed(3);
        nm.style.filter = 'blur(' + ((1 - sortie(n)) * 10 + s * 22).toFixed(1) + 'px)';
        nm.style.transform = 'translate(-50%,-50%) scale(' + (1.04 - .04 * sortie(n) + .06 * s).toFixed(4) + ')';
        /* le texte de l'accueil se pose */
        if (carte && avecCarte && innerWidth < 760) {
          /* au téléphone, la carte du texte est déjà là pendant le chargement, floue comme la photo, et se met au point avec elle */
          var fc = doux(seg(q, .1, .72));
          carte.style.opacity = sortie(seg(p, 0, .35)).toFixed(3);
          carte.style.filter = fc < 1 ? 'blur(' + (12 * (1 - fc)).toFixed(1) + 'px)' : '';
          textes.forEach(function (x) { x.style.opacity = 1; });
        } else {
          if (carte && avecCarte) { var kc = sortie(seg(q, .42, .9)); carte.style.opacity = kc; carte.style.transform = 'translateY(' + (30 * (1 - kc)).toFixed(1) + 'px)'; }
          textes.forEach(function (x, i) { var k = sortie(seg(q, .48 + i * .07, .9 + i * .03)); x.style.opacity = k; x.style.transform = 'translateY(' + (22 * (1 - k)).toFixed(1) + 'px)'; });
        }
        haut.forEach(function (x) { if (x) x.style.opacity = q > 0 ? sortie(seg(q, .5, 1)) : 0; });
      },
      fin: function () {
        nm.remove();
        figs.forEach(function (fg) { fg.__pret = 1; mettreAuPoint(fg); });
        cadres.forEach(function (c) { c.style.filter = ''; });
        if (carte) carte.style.filter = '';
        nets.concat(textes, haut, carte ? [carte] : []).forEach(function (x) { if (x) { x.style.opacity = ''; x.style.transform = ''; } });
        requestAnimationFrame(function () { nets.concat(textes, carte ? [carte] : []).forEach(function (x) { if (x) x.style.transition = ''; }); });
        H.classList.remove('chargement');
        if (lenis) lenis.start();
        verifierTete();
      }
    });
  })();

  if (/[?&]essai/.test(location.search)) window.__rencontre = { aller: aller, S: S, lenis: lenis, mesures: mesures };
})();
