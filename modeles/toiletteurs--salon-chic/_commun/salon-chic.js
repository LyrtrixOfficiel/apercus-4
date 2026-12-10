/* Toiletteurs, DA « Le salon » (monochrome éditorial, Kazura, 05/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique, s'ouvre aussi en file://.
   L'idée : le site est un numéro de magazine de mode dont les chiens et les chats sont les mannequins. Le nom du salon est le
   titre du magazine, les pages sont ses rubriques, on change de page en tournant une page. Noir et blanc, une seule couleur.
   Le réglage système « réduire les animations » n'est jamais lu : tout bouge toujours (?calme=1 pour couper). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  if (FIXE) H.classList.add('fixe');
  var P = F.photos || [];
  var PH = F.ph || {};
  var DIM = F.dims || {};
  var POS = F.pos || {};

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function t(s) { return e(s).replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« '); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  // un titre qui se compose mot à mot : les mots ne se coupent jamais, *mot* passe en italique
  function mots(s) {
    var i = 0, dans = false;
    return t(s).split(' ').map(function (m) {
      var it = dans || /\*/.test(m);
      if ((m.match(/\*/g) || []).length % 2) dans = !dans;
      return '<span class="m' + (it ? ' it' : '') + '"><span class="mi" style="--i:' + (i++) + '">' + m.replace(/\*/g, '') + '</span></span>';
    }).join(' ');
  }
  // un grand mot qui se compose lettre à lettre (chaque mot reste insécable)
  function lettres(s) {
    var i = 0;
    return t(s).split(' ').map(function (m) {
      return '<span class="mot">' + Array.from(m.replace(/&amp;/g, '&')).map(function (c) {
        return '<span class="l" style="--i:' + (i++) + '">' + e(c) + '</span>';
      }).join('') + '</span>';
    }).join(' ');
  }
  var PAL = (Q.match(/[?&]palette=(\w+)/) || [])[1]; if (PAL) H.setAttribute('data-palette', PAL);
  var POL = (Q.match(/[?&]polices=(\w+)/) || [])[1]; if (POL) H.setAttribute('data-polices', POL);
  var DSP = (Q.match(/[?&]disposition=([abc])/) || [])[1]; if (DSP) { H.classList.remove('disp-a', 'disp-b', 'disp-c'); H.classList.add('disp-' + DSP); }
  var DISP = (H.className.match(/disp-([abc])/) || [])[1] || 'a';

  var nom = F.nom || 'Votre salon';
  var ville = F.ville || '';
  var prenom = F.prenom || '';
  var sexe = F.sexe || '';
  var metier = F.metier || 'Toiletteur canin';
  var met = metier.charAt(0).toLowerCase() + metier.slice(1);
  var spec = F.specialites || [];
  var chat = spec.indexOf('chat') >= 0, nac = spec.indexOf('nac') >= 0, epil = spec.indexOf('epilation') >= 0, chiot = spec.indexOf('chiot') >= 0;
  var chatsSeuls = chat && spec.indexOf('chien') < 0 && spec.indexOf('chiot') < 0;
  var lieu = F.lieu || '';
  var communes = F.communes || [];
  var chiffres = function (s) { return String(s || '').replace(/[^0-9+]/g, ''); };
  var MOB = chiffres(F.mobile), FIX = chiffres(F.fixe);
  var je = !!prenom;   // on parle à la première personne seulement si on connaît la personne

  var AUJ = new Date();
  var qd = (Q.match(/[?&]date=(\d{4}-\d{2}-\d{2})/) || [])[1];
  if (qd) AUJ = new Date(qd + 'T12:00:00');
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function plusJours(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function jourLong(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()]; }
  var mois = AUJ.getMonth();
  var edition = 'Édition de ' + MOIS[mois] + ' ' + AUJ.getFullYear();
  var saisonMode = (mois >= 2 && mois <= 7 ? 'Printemps-été ' + AUJ.getFullYear() : 'Automne-hiver ' + (mois <= 1 ? AUJ.getFullYear() - 1 : AUJ.getFullYear()));

  var animaux = chatsSeuls ? 'chats' : nac ? 'chiens, chats et petits animaux' : chat ? 'chiens et chats' : 'chiens';
  var typeAct = lieu === 'salon' ? 'Salon de toilettage' : lieu === 'camion' ? 'Toilettage en camion' : lieu === 'domicile' ? 'Toilettage à domicile' : 'Toilettage';
  var accroche = typeAct + ' pour ' + animaux + ' à ' + ville;
  var lieuNom = lieu === 'salon' ? 'Le salon' : lieu === 'camion' ? 'Le camion' : lieu === 'domicile' ? 'À domicile' : 'L’adresse';
  var signature = prenom ? prenom + ', ' + met : nom + ', ' + ville;

  /* ---------- photos ---------- */
  P.forEach(function (p) { DIM[p.f] = [p.l, p.h]; });
  function pro(i) { return P[i] ? P[i].f : null; }
  function estPro(k) { return /^photos\//.test(k || ''); }
  function src(k) { return estPro(k) ? k : '../_commun/photos/' + k + '.webp'; }
  function srcset(k) { return estPro(k) ? '' : ' srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w"'; }
  function img(k, alt, sizes, prio) {
    if (!k) return '';
    var d = DIM[k] || [1600, 1067];
    return '<img src="' + src(k) + '"' + srcset(k) + ' sizes="' + (sizes || '50vw') + '" width="' + d[0] + '" height="' + d[1] + '" alt="' + e(alt || '') + '"' +
      (POS[k] ? ' style="object-position:' + POS[k] + '"' : '') + (prio || FIXE ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  // une photo qui se recadre en arrivant (le cadre s'ouvre, l'image se pose) ; « px » : elle glisse un peu au défilement
  function photo(k, cls, alt, sizes, opt) {
    opt = opt || {};
    if (!k) return '';
    return '<figure class="ph rc r ' + (cls || '') + '"><span class="ph-i' + (opt.px ? ' px' : '') + '">' + img(k, alt, sizes, opt.prio) + '</span>' +
      (opt.leg ? '<figcaption class="leg">' + t(opt.leg) + (estPro(k) ? '' : ' <i>Photo d’illustration</i>') + '</figcaption>' :
        (opt.ill !== false && !estPro(k) ? '<figcaption class="ill">Photo d’illustration</figcaption>' : '')) + '</figure>';
  }
  var I = {
    fleche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M3 12h17M14 6l6 6-6 6"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4h18v12H9l-6 5z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 5h18v14H3z"/><path d="M3 6l9 7 9-7"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5l3 .5 1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5.5 3c-.2 1.4-1.4 2.5-3 2.5C10 20 4 14 4 6.5c0-1.6 1.1-2.8 2.5-3z"/></svg>',
    copie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 8h12v12H8z"/><path d="M16 8V4H4v12h4"/></svg>',
    stylo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>'
  };
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  // un emplacement honnête : ce qu'on ignore du professionnel
  function emp(s) { return '<span class="emp">' + I.stylo + '<span>' + t(s) + '</span></span>'; }
  // le trait de feutre de l'accent (cercle ou soulignement tracé à la main)
  var CERCLE = '<svg class="feutre" viewBox="0 0 200 140" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M112 14C60 8 14 30 12 70c-2 38 46 58 98 56 52-2 82-28 78-60C184 30 140 10 92 18"/></svg>';
  var TRAIT = '<svg class="feutre trait" viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M4 13C70 6 160 5 296 9"/></svg>';

  /* ---------- les rubriques ---------- */
  var PAGES = [
    ['couverture', 'Couverture', 'La une'],
    ['reportage', 'Le reportage', 'La séance'],
    ['collection', 'La collection', 'Les pelages'],
    ['adresse', lieuNom, lieu === 'camion' ? 'Où il passe' : 'Où nous trouver'],
    ['rendez-vous', 'Rendez-vous', 'En couverture']
  ];
  var FOLIO = { couverture: 1, reportage: 12, collection: 28, adresse: 44, 'rendez-vous': 52 };
  function folio(id) { return 'p. ' + String(FOLIO[id]).padStart(2, '0'); }

  var UNE = [
    { k: 'Le reportage', t: 'La séance, de la baignoire au dernier coup de ciseaux', p: 'reportage' },
    { k: 'La collection', t: chatsSeuls ? 'Poil long, poil court : le bon soin pour chaque chat' : 'Ras, long, frisé, dur : à chaque pelage sa coupe', p: 'collection' },
    { k: lieuNom, t: lieu === 'salon' ? 'Le salon : on vous y attend, à ' + ville : lieu === 'camion' ? 'Le camion se gare devant chez vous' : lieu === 'domicile' ? 'Le toilettage chez vous, avec la table et le séchoir' : ville + ' et autour : où nous trouver', p: 'adresse' },
    { k: 'En couverture', t: 'Votre ' + (chatsSeuls ? 'chat' : 'chien') + ' en couverture : demandez un rendez-vous', p: 'rendez-vous' }
  ];

  var SAISONS = [
    ['Janvier, le mois calme', 'Après les fêtes, les plannings respirent. C’est le bon moment pour une coupe de fond ou pour une première visite tranquille.'],
    ['Février, la boue', 'Pattes, ventre, barbe : l’hiver colle au poil. Un bain et un démêlage évitent les nœuds qui tirent sur la peau.'],
    ['Mars, la mue commence', 'Le sous-poil de l’hiver se détache par plaques. Un brossage au salon en retire plus qu’un mois de brosse à la maison.'],
    ['Avril, la grande mue', 'Les doubles pelages perdent leur hiver. On démêle, on retire le sous-poil mort, et le poil respire enfin.'],
    ['Mai, avant les beaux jours', 'On prépare l’été : un poil entretenu protège mieux de la chaleur qu’un poil rasé à ras.'],
    ['Juin, les épillets', 'Ces petits épis se glissent entre les doigts et dans les oreilles. On dégage les pattes et on regarde partout.'],
    ['Juillet, la chaleur', 'On allège, on ne tond pas tout : le poil protège aussi du soleil. Les rendez-vous du matin sont les plus frais.'],
    ['Août, le retour de plage', 'Sel, sable et baignades : un bain soigné et un séchage complet, avant que le poil ne feutre.'],
    ['Septembre, la rentrée', 'Après l’été, on remet le poil d’aplomb : coupe, griffes, oreilles, et le rythme des visites repart.'],
    ['Octobre, la mue d’automne', 'Le poil d’hiver pousse, l’ancien tombe. Un vrai brossage, et le canapé vous dira merci.'],
    ['Novembre, avant les fêtes', 'Les rendez-vous de décembre partent vite : on réserve maintenant pour être beau à Noël.'],
    ['Décembre, les fêtes', 'Les places avant Noël sont recherchées. Un bain, une coupe nette, un nœud : il sera sur toutes les photos.']
  ];

  var PELAGES = [
    { id: 'ras', nom: 'Le ras', pour: 'labrador, carlin, bouledogue, jack russell, beagle', fait: 'Bain, séchage, un brossage qui retire le poil mort, les griffes et les oreilles. Pas de tonte : un poil ras ne se coupe pas, il se soigne.', rythme: 'toutes les 8 à 12 semaines', d: [1, 1, 1.5, 2], ph: 'p-ras' },
    { id: 'long', nom: 'Le long', pour: 'yorkshire, shih tzu, bichon maltais, lhassa apso, cavalier', fait: 'Démêlage soigné, bain, séchage tendu pour un poil lisse, puis coupe d’entretien ou coupe courte, comme vous préférez.', rythme: 'toutes les 4 à 6 semaines', d: [1.5, 2, 2.5, 3], ph: 'p-long' },
    { id: 'frise', nom: 'Le frisé', pour: 'caniche, bichon frisé, cavapoo et autres doodles', fait: 'Bain, séchage au séchoir pour gonfler la boucle, démêlage, puis tonte ou ciseaux. C’est le poil qui feutre le plus vite.', rythme: 'toutes les 4 à 6 semaines', d: [1.5, 2, 3, 3.5], ph: 'p-frise' },
    { id: 'dur', nom: 'Le dur', pour: 'schnauzer, westie, fox, cairn, teckel à poil dur', fait: epil ? 'Épilation à la main pour garder la texture et la couleur du poil, ou tonte si vous préférez. La barbe et les sourcils se dessinent aux ciseaux.' : 'Tonte ou épilation selon le poil (l’épilation garde sa texture). La barbe et les sourcils se dessinent aux ciseaux.', rythme: 'toutes les 6 à 10 semaines', d: [1.5, 2, 2.5, 3], ph: 'p-dur' },
    { id: 'double', nom: 'Le double', pour: 'berger australien, golden, samoyède, spitz, husky', fait: 'Bain, séchage puissant qui chasse le sous-poil mort, et beaucoup de brossage. On ne rase pas un double pelage : il protège du froid comme du chaud.', rythme: 'toutes les 8 à 12 semaines, plus souvent pendant la mue', d: [1.5, 2, 3, 4], ph: 'p-double' }
  ];
  if (chat) PELAGES.push({ id: 'chat', nom: 'Le chat', pour: 'persan, maine coon, ragdoll, et tous les chats qui ne se lavent plus seuls', fait: 'Démêlage, bain si le chat le supporte, séchage doux, tonte des nœuds ou tonte « lion » si besoin. Du calme et de la patience.', rythme: 'selon le poil, deux à quatre fois par an', d: [1.5, 1.5, 2, 2], ph: 'p-chat', chat: true });
  if (chatsSeuls) PELAGES = PELAGES.filter(function (p) { return p.chat; }).concat([{ id: 'court', nom: 'Le court', pour: 'européen, chartreux, british shorthair', fait: 'Un bain doux si besoin, un brossage qui retire le poil mort, les griffes.', rythme: 'deux fois par an, ou au moment de la mue', d: [1, 1, 1, 1], ph: 'p-ras', chat: true }]);
  var TAILLES = ['Petit', 'Moyen', 'Grand', 'Géant'];

  // planche contact : autant de colonnes qu'il faut pour que les vues remplissent les rangées (pas de case vide)
  function cpCol(choix, sinon) { for (var i = 0; i < choix.length; i++) if (CONTACT.length % choix[i] === 0) return choix[i]; return sinon; }
  var CONTACT = [
    ['r-bain', 'Le bain', 'L’eau tiède, d’abord sur les pattes, pour qu’il s’habitue.'],
    ['r-bain2', 'Le bain', 'Le shampooing, massé jusqu’à la peau, puis rincé longtemps.'],
    ['r-sechage', 'Le séchage', 'Le séchoir à distance, à température douce.'],
    ['r-sechage2', 'Le séchage', 'Mèche après mèche, jusqu’à la racine.'],
    ['r-brossage', 'Le brossage', 'Le peigne passe partout, même sous les pattes.'],
    ['r-brossage2', 'Le brossage', 'Un nœud ? On le défait à la main, sans tirer.'],
    ['r-coupe', 'La coupe', 'La longueur se décide ensemble, avant de couper.'],
    ['r-coupe2', 'La coupe', 'Les ciseaux finissent ce que la tondeuse commence.'],
    ['r-finition', 'Les finitions', 'Les griffes, coupées puis limées.'],
    ['r-finition2', 'Les finitions', 'Le dernier coup de peigne, et il est prêt.']
  ].filter(function (c) { return PH[c[0]]; });

  var FAQ = [
    ['Mon chien a peur du séchoir. Comment faites-vous ?', 'On commence loin et tout doux, on fait des pauses, et parfois on finit à la serviette. Un chien qui a peur, on ne le force pas : la deuxième fois se passe presque toujours mieux.'],
    ['Faut-il raser mon chien l’été ?', 'Pas les doubles pelages (berger, golden, spitz) : leur poil les protège de la chaleur. On allège, on retire le sous-poil, et on coupe court seulement les poils qui poussent sans arrêt, comme celui du caniche.'],
    ['Combien de temps dure une séance ?', 'D’une à trois heures environ, selon la taille, le poil et son état. La durée exacte se donne au moment du rendez-vous.'],
    ['À quel âge pour la première fois ?', 'Quand ses vaccins sont faits, vers trois ou quatre mois. Une première séance courte, pour découvrir la table, l’eau et le bruit, sans chercher la coupe parfaite.'],
    ['Mon chien est très emmêlé. Pouvez-vous démêler ?', 'Si les nœuds sont légers, oui. Si le poil est feutré contre la peau, démêler ferait mal : on coupe court et on repart sur un poil sain. On vous le dit avant de commencer.'],
    ['Tous les combien faut-il venir ?', 'Toutes les 4 à 6 semaines pour un poil qui pousse (caniche, bichon, yorkshire), toutes les 8 à 12 semaines pour un poil ras ou double.']
  ];
  if (chat) FAQ.splice(2, 0, ['Vous toilettez aussi les chats ?', 'Oui. Un chat à poil long qui ne se lave plus bien, un poil qui feutre : on démêle, on lave si le chat le supporte, et on va à son rythme.']);
  if (chatsSeuls) FAQ = FAQ.filter(function (q) { return !/chien/i.test(q[0]); });

  /* ---------- l'en-tête ---------- */
  var tel = MOB || FIX;
  var telAff = F.mobile || F.fixe || '';
  var nav = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-lien="' + p[0] + '"><small>' + folio(p[0]) + '</small><span>' + e(p[1]) + '</span></a>'; }).join('');
  var apercu = '<div class="apercu"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>';
  var tete = '<header class="tete"><a class="logo" href="#couverture" aria-label="' + e(nom) + ', couverture"><span class="logo-n">' + e(nom) + '</span><small>' + e(met + ', ' + ville) + '</small></a>' +
    '<nav class="nav" aria-label="Rubriques">' + nav + '</nav>' +
    '<a class="bt-rdv" href="#rendez-vous">Rendez-vous</a>' +
    '<button class="bt-menu" type="button" aria-expanded="false" aria-controls="sommaire">Sommaire</button></header>' +
    '<div class="sommaire-m" id="sommaire" aria-hidden="true"><div class="sm-haut"><span>Au sommaire</span><button class="sm-fermer" type="button">Fermer</button></div>' +
    PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-lien="' + p[0] + '"><small>' + folio(p[0]) + '</small><b>' + e(p[1]) + '</b><i>' + e(p[2]) + '</i></a>'; }).join('') +
    (tel ? '<a class="sm-tel" href="tel:' + tel + '">' + I.tel + e(telAff) + '</a>' : '') + '</div>';

  /* ================= COUVERTURE ================= */
  var hero = pro(0) || PH.hero;
  var masthead = '<h1 class="mast fit" data-maxh="' + (DISP === 'b' ? '0.2' : '0.27') + '"><span class="fit-i lettres">' + lettres(nom) + '</span></h1>';
  var kicker = '<p class="kick"><b>' + t(accroche) + '</b><span>' + t(edition) + '</span>' + (F.dans ? '<span>' + t(ville + ', ' + F.dans.replace(/^(dans|en) (le |la |les |l’|l')?/, '')) + '</span>' : '') + '</p>';
  var gros = '<p class="gros t-mots r">' + mots('Bain, coupe, *brushing.*') + '</p>';
  var chapo = '<p class="chapo r">' + t('Le bain, le séchage, la coupe et les finitions, pour ' + animaux + ', à ' + ville + (communes.length ? ' et dans les communes voisines' : ' et autour') + '.') + '</p>';
  var une = '<ol class="une">' + UNE.map(function (u, i) {
    return '<li class="r" style="--d:' + (i * 90) + 'ms"><a href="#' + u.p + '"><small>' + e(u.k) + ' · ' + folio(u.p) + '</small><span>' + t(u.t) + '</span></a></li>';
  }).join('') + '</ol>';
  var cta = '<div class="ctas r"><a class="bt plein" href="#rendez-vous">Demander un rendez-vous ' + I.fleche + '</a>' + (tel ? '<a class="bt" href="tel:' + tel + '">' + I.tel + e(telAff) + '</a>' : '') + '</div>';

  var cover;
  if (DISP === 'a') {
    cover = '<section class="cover cov-a">' + kicker + masthead +
      '<div class="cov-band">' + photo(hero, 'cov-ph', 'Portrait d’un ' + (chatsSeuls ? 'chat' : 'chien') + ' en noir et blanc', '100vw', { prio: true, px: true }) +
      '<div class="cov-boite">' + gros + chapo + cta + '</div></div>' +
      '<div class="cov-une">' + une + '</div></section>';
  } else if (DISP === 'b') {
    cover = '<section class="cover cov-b"><div class="cov-g">' + photo(hero, 'cov-ph', 'Portrait d’un ' + (chatsSeuls ? 'chat' : 'chien') + ' en noir et blanc', '(max-width: 760px) 100vw, 50vw', { prio: true, px: true }) + '</div>' +
      '<div class="cov-d">' + kicker + masthead + gros + chapo + cta + une + '</div></section>';
  } else {
    cover = '<section class="cover cov-c">' + kicker +
      '<p class="mast-c fit" data-maxh="0.19"><span class="fit-i lettres">' + lettres(nom) + '</span></p>' +
      '<div class="cc-g"><h1 class="typo"><span class="ligne"><span class="m-g">Bain</span></span> <span class="ligne"><span class="m-g">coupe</span></span> <span class="ligne"><span class="m-g it">&amp; brushing</span></span></h1>' +
      photo(hero, 'cov-ph', 'Portrait d’un ' + (chatsSeuls ? 'chat' : 'chien') + ' en noir et blanc', '(max-width: 760px) 100vw, 46vw', { prio: true, px: true }) + '</div>' +
      '<div class="cov-pied">' + chapo + cta + '</div><div class="cov-une">' + une + '</div></section>';
  }

  var edT = '<h2 class="t-mots r ed-t">' + mots(F.description ? '*Ses mots,* d’abord.' : 'Il ne marche plus *tout à fait pareil.*') + '</h2>';
  var edPh = photo(pro(1) || PH.edito, 'ed-ph', '', '(max-width: 760px) 100vw, 40vw', { px: true });
  var edito = '<section class="edito sec' + (F.description ? '' : ' sans') + '"><div class="ed-g">' + (F.description ? '<p class="sur">Édito</p>' + edT + edPh : edPh) + '</div>' +
    '<div class="ed-d">' + (F.description ? '' : '<p class="sur">Édito</p>' + edT) + (F.description ? '<blockquote class="cit r"><p>« ' + t(F.description) + ' »</p><cite>' + t(signature) + '</cite></blockquote>' : '') +
    '<p class="lettrine r">' + t('Un ' + (chatsSeuls ? 'chat' : 'chien') + ' qui sort du toilettage ne marche plus tout à fait pareil. Il a le poil léger, les griffes courtes, les oreilles propres, et il le sait. Ce numéro raconte ce qui se passe entre le moment où vous nous le confiez et celui où vous le retrouvez : le bain, le séchage, le brossage, la coupe, et le temps qu’on prend pour qu’il soit bien.') + '</p>' +
    '<p class="r">' + t(je ? 'Chaque rubrique est une page du site. Tournez-les dans l’ordre, ou allez droit au rendez-vous.' : 'Chaque rubrique est une page du site : tournez-les dans l’ordre, ou allez droit au rendez-vous.') + '</p>' +
    (F.description ? '' : '<p class="sign r">' + t(signature) + '</p>') + '</div></section>';

  var SOMM_PH = { reportage: PH['r-coupe'], collection: PH['p-frise'] || PH['p-chat'], adresse: pro(2) || PH.lieu, 'rendez-vous': PH.fin };
  var sommaire = '<section class="sommaire sec"><div class="so-t"><p class="sur">Au sommaire</p><h2 class="t-mots r">' + mots('Dans *ce numéro*') + '</h2></div><div class="so-corps"><ul class="so-liste">' +
    PAGES.slice(1).map(function (p, i) {
      return '<li class="r" style="--d:' + (i * 80) + 'ms"><a href="#' + p[0] + '" data-ph="' + p[0] + '"><small>' + folio(p[0]) + '</small><b>' + e(p[1]) + '</b><i>' + t(UNE[i].t) + '</i>' + I.fleche + '</a></li>';
    }).join('') + '</ul><div class="so-cadre" aria-hidden="true">' +
    PAGES.slice(1).map(function (p, i) { return '<span class="so-im' + (i === 0 ? ' on' : '') + '" data-ph="' + p[0] + '">' + img(SOMM_PH[p[0]], '', '30vw') + '</span>'; }).join('') + '</div></div></section>';

  var S = SAISONS[mois];
  var saison = '<section class="saison"><div class="sa-ph">' + photo(PH.saison, '', '', '100vw', { px: true, ill: false }) + '</div>' +
    '<div class="sa-txt"><p class="sur">Le portrait du mois · ' + e(MOIS[mois]) + '</p><h2 class="t-mots r">' + mots(S[0]) + '</h2><p class="r">' + t(S[1]) + '</p><p class="ill-l">Photo d’illustration</p></div></section>';

  var galerie = '';
  if (P.length) {
    galerie = '<section class="galerie sec"><div class="ga-t"><p class="sur">En images</p><h2 class="t-mots r">' + mots('Chez *' + nom + '*') + '</h2></div><div class="ga-grille n' + Math.min(P.length, 12) + '">' +
      P.slice(0, 12).map(function (p, i) {
        var f = p.h > p.l * 1.1 ? 'haut' : p.l > p.h * 1.3 ? 'large' : 'carre';
        return '<figure class="ga ' + f + ' rc r" style="--d:' + (i % 4 * 70) + 'ms"><span class="ph-i">' + img(p.f, 'Photo de ' + nom, '(max-width: 760px) 50vw, 25vw') + '</span></figure>';
      }).join('') + '</div></section>';
  }

  var fin = '<section class="fin-une"><a href="#rendez-vous"><span class="sur">' + folio('rendez-vous') + ' · En couverture</span><span class="fin-g lettres">' + lettres('Votre ' + (chatsSeuls ? 'chat' : 'chien') + ' ici.') + '</span><span class="fin-p">' + t('Composez sa couverture, elle devient votre demande de rendez-vous.') + ' ' + I.fleche + '</span></a></section>';

  var pCouverture = cover + edito + sommaire + saison + galerie + fin;

  /* ================= LE REPORTAGE ================= */
  function ouverture(id, sur, titre, chap, extra) {
    return '<section class="ouv"><p class="kick"><b>' + e(sur) + '</b><span>' + folio(id) + '</span><span>' + e(nom) + '</span></p>' +
      '<h1 class="ouv-t fit" data-maxh="0.3"><span class="fit-i lettres">' + lettres(titre) + '</span></h1>' +
      '<div class="ouv-b"><p class="chapo r">' + t(chap) + '</p>' + (extra || '') + '</div></section>';
  }
  var cs = function (k) { return PH[k]; };
  var pReportage = ouverture('reportage', 'Le reportage', 'La séance', 'Ce qui se passe entre le moment où vous nous le confiez et celui où vous le retrouvez. Comptez d’une à trois heures selon sa taille et son poil, à titre indicatif.',
    '<p class="sur-l r">' + t(je ? 'Reportage chez ' + nom + ', ' + ville : 'Reportage chez ' + nom + ', ' + ville) + '</p>') +
    // le bain : pleine largeur
    '<section class="ch ch-bain"><div class="ch-big">' + photo(pro(3) || cs('r-bain'), 'ch-ph', 'Le bain', '100vw', { px: true }) + '</div>' +
    '<div class="ch-rang"><h2 class="ch-mot"><span class="lettres">' + lettres('Le bain') + '</span></h2><div class="ch-col r"><p>' +
    t('On mouille jusqu’à la peau, avec une eau tiède. Le shampooing est choisi pour son poil et pour sa peau, on masse, puis on rince longtemps : un shampooing mal rincé, ça gratte.') + '</p><p>' +
    t('Les yeux et les oreilles restent à l’abri. Un ' + (chatsSeuls ? 'chat' : 'chien') + ' qui n’aime pas l’eau ? On va doucement, et on lui parle.') + '</p></div></div></section>' +
    // le séchage : portrait + citation
    '<section class="ch ch-sech"><div class="sech-g">' + photo(cs('r-sechage'), 'ch-ph', 'Le séchage', '(max-width: 760px) 100vw, 40vw', { px: true }) + '</div>' +
    '<div class="sech-d"><h2 class="ch-mot petit"><span class="lettres">' + lettres('Le séchage') + '</span></h2><blockquote class="pull r">' + t('« Un poil séché à moitié, c’est un poil qui frise et qui feutre. »') + '</blockquote><p class="r">' +
    t('On éponge, puis le séchoir souffle à température douce, mèche après mèche, jusqu’à la racine. Pour un ' + (chatsSeuls ? 'chat' : 'chien') + ' craintif, on fait des pauses.') + '</p></div></section>' +
    // le brossage : triptyque
    '<section class="ch ch-bros"><h2 class="ch-mot"><span class="lettres">' + lettres('Le brossage') + '</span></h2><div class="trip">' +
    photo(cs('r-brossage'), '', 'Le brossage', '(max-width: 760px) 100vw, 33vw', { ill: false }) + photo(cs('r-brossage2'), '', '', '(max-width: 760px) 100vw, 33vw', { ill: false }) + photo(cs('r-brossage3') || cs('r-sechage2'), '', '', '(max-width: 760px) 100vw, 33vw', { ill: false }) +
    '</div><div class="trip-txt r"><p>' + t('Le peigne passe partout, du bout des pattes jusqu’à la queue. Les nœuds se défont à la main ; quand le poil est trop feutré, on vous le dit avant, et on préfère couper que tirer.') + '</p><p class="ill-l">Photos d’illustration</p></div></section>' +
    // la coupe
    '<section class="ch ch-coupe"><div class="co-txt"><h2 class="ch-mot"><span class="lettres">' + lettres('La coupe') + '</span></h2><p class="r">' +
    t((epil ? 'Ciseaux, tondeuse ou épilation à la main, selon le poil. ' : 'Ciseaux ou tondeuse, selon le poil. ') + 'On se met d’accord sur la longueur avant de commencer, et la tête se fait en dernier, quand il est calme.') + '</p>' +
    '<p class="r">' + t('Une coupe de race, une coupe pratique pour l’hiver, ou simplement les yeux dégagés : c’est vous qui choisissez.') + '</p></div>' +
    '<div class="co-ph">' + photo(cs('r-coupe'), 'co-a', 'La coupe', '(max-width: 760px) 100vw, 36vw', { px: true }) + photo(cs('r-coupe2'), 'co-b', '', '(max-width: 760px) 60vw, 22vw', { ill: false }) + '</div></section>' +
    // les finitions
    '<section class="ch ch-fin"><h2 class="ch-mot"><span class="lettres">' + lettres('Les finitions') + '</span></h2><div class="fi-g"><ul class="fi-liste">' +
    [['Les griffes', 'coupées puis limées'], ['Les oreilles', 'nettoyées en douceur'], ['Les coussinets', 'dégagés entre les doigts'], ['Les yeux', 'propres, le poil dégagé'], ['Le nœud', 'ou le bandana, s’il veut bien']].map(function (x, i) {
      return '<li class="r" style="--d:' + (i * 70) + 'ms"><b>' + t(x[0]) + '</b><span>' + t(x[1]) + '</span></li>';
    }).join('') + '</ul>' + photo(cs('r-finition'), 'fi-ph', 'Les finitions', '(max-width: 760px) 100vw, 40vw', { px: true }) + '</div></section>' +
    // la planche contact
    '<section class="contact-p inv"><div class="cp-t"><p class="sur">La planche contact</p><h2 class="t-mots r">' + mots('Entourez une vue, *elle passe en grand.*') + '</h2>' +
    '<p class="r">' + t('Le photographe a tout gardé : dix vues de la séance. Touchez-en une, elle s’entoure au feutre et passe en grand tirage.') + '</p></div>' +
    '<div class="cp-corps"><div class="cp-planche" style="--c:' + cpCol([5, 4, 6, 3], 4) + ';--cm:' + cpCol([5, 4, 3], 3) + '" role="listbox" aria-label="Les vues de la séance">' +
    CONTACT.map(function (c, i) {
      return '<button class="cp-vue' + (i === 0 ? ' on' : '') + '" type="button" role="option" aria-selected="' + (i === 0) + '" data-i="' + i + '"><span class="cp-n">' + (i + 1) + 'A</span>' + img(PH[c[0]], c[1], '14vw') + CERCLE + '</button>';
    }).join('') + [0, 1, 2, 3, 4].slice(0, (cpCol([5, 4, 6, 3], 4) - CONTACT.length % cpCol([5, 4, 6, 3], 4)) % cpCol([5, 4, 6, 3], 4)).map(function (x, j) { return '<span class="cp-vide" aria-hidden="true"><span class="cp-n">' + (CONTACT.length + j + 1) + 'A</span></span>'; }).join('') + '</div><figure class="cp-tirage"><span class="cp-cadre"><span class="cp-im">' + img(PH[CONTACT[0][0]], CONTACT[0][1], '(max-width: 760px) 100vw, 40vw') + '</span></span>' +
    '<figcaption><small class="cp-num">Vue 1A · ' + e(CONTACT[0][1]) + '</small><span class="cp-leg">' + t(CONTACT[0][2]) + '</span><i>Photos d’illustration</i></figcaption></figure></div></section>';

  /* ================= LA COLLECTION ================= */
  var petits = [
    ['Les griffes', 'Coupées et limées, entre deux toilettages.'],
    ['Les oreilles', 'Nettoyées, le poil dégagé si besoin.'],
    ['Les coussinets', 'Le poil entre les doigts, pour qu’il ne glisse plus.'],
    ['Le démêlage', 'Avant que les nœuds ne deviennent du feutre.'],
    ['Le bain seul', 'Bain, séchage et brossage, sans coupe.'],
    [chiot ? 'Le chiot, première fois' : 'La première fois', 'Une séance courte pour découvrir la table, l’eau et le bruit.']
  ];
  if (epil) petits.push(['L’épilation', 'À la main, pour les poils durs : la texture reste.']);
  if (chat) petits.push(['Le chat', 'Démêlage, bain si possible, tonte des nœuds.']);
  if (nac) petits.push(['Lapins et rongeurs', 'Brossage, griffes, et beaucoup de douceur.']);
  if (chatsSeuls) petits = petits.filter(function (x) { return !/coussinets|chiot/.test(x[0]); });

  var p0 = PELAGES[0];
  var pCollection = ouverture('collection', 'La collection', 'La collection', saisonMode + '. Chaque pelage a sa coupe, son rythme et ses gestes. Choisissez le sien : la double page se réécrit.') +
    '<section class="look sec"><div class="lk-index" role="tablist" aria-label="Les pelages">' +
    PELAGES.map(function (p, i) { return '<button class="lk-nom' + (i === 0 ? ' on' : '') + '" type="button" role="tab" aria-selected="' + (i === 0) + '" data-i="' + i + '"><span>' + e(p.nom) + '</span></button>'; }).join('') +
    '</div><div class="lk-page" role="tabpanel"><figure class="lk-ph"><span class="lk-cadre"><span class="lk-im">' + img(PH[p0.ph], p0.nom, '(max-width: 760px) 100vw, 36vw') + '</span></span><figcaption class="ill">Photo d’illustration</figcaption></figure>' +
    '<div class="lk-txt"><p class="sur lk-sur">' + e(saisonMode) + '</p><h2 class="lk-t">' + e(p0.nom) + '</h2>' +
    '<dl class="lk-dl"><div><dt>Pour</dt><dd class="lk-pour">' + t(p0.pour) + '</dd></div><div><dt>Au programme</dt><dd class="lk-fait">' + t(p0.fait) + '</dd></div>' +
    '<div><dt>Le rythme</dt><dd class="lk-ry">' + t(p0.rythme) + '</dd></div>' +
    '<div class="lk-taille"><dt>Sa taille</dt><dd><span class="lk-tailles">' + TAILLES.map(function (x, i) { return '<button type="button" class="' + (i === 1 ? 'on' : '') + '" data-t="' + i + '">' + x + '</button>'; }).join('') + '</span></dd></div>' +
    '<div><dt>Durée</dt><dd class="lk-du"></dd></div><div><dt>Tarif</dt><dd>' + emp('Ici, votre tarif') + '</dd></div></dl>' +
    '<a class="bt plein lk-rdv" href="#rendez-vous">Ce look pour mon ' + (chatsSeuls ? 'chat' : 'chien') + ' ' + I.fleche + '</a></div></div></section>' +
    '<section class="carnet sec"><div class="ca-t"><p class="sur">À la carte</p><h2 class="t-mots r">' + mots('Les *petits* soins') + '</h2><p class="r">' + t('Entre deux toilettages, ou en plus de la séance.') + '</p></div><ul class="ca-liste">' +
    petits.map(function (x, i) { return '<li class="r" style="--d:' + (i % 3 * 70) + 'ms"><b>' + t(x[0]) + '</b><span>' + t(x[1]) + '</span>' + emp('Ici, votre tarif') + '</li>'; }).join('') + '</ul></section>' +
    '<section class="defile sec"><p class="sur">Les looks de la saison</p><div class="df-rang">' +
    PELAGES.map(function (p, i) { return '<a class="df r" href="#collection" data-i="' + i + '" style="--d:' + (i * 80) + 'ms"><span class="df-im rc"><span class="ph-i">' + img(PH[p.ph], p.nom, '(max-width: 760px) 45vw, 18vw') + '</span></span><b>' + e(p.nom) + '</b><small>' + t(p.pour.split(',')[0]) + '</small></a>'; }).join('') +
    '</div></section>';

  /* ================= L'ADRESSE ================= */
  var lieuH = lieu === 'salon' ? 'On vous attend *au salon.*' : lieu === 'camion' ? 'Le salon *vient à vous.*' : lieu === 'domicile' ? 'Le salon, *chez vous.*' : 'À ' + ville + ' *et autour.*';
  var lieuTxt = lieu === 'salon' ? 'Vous déposez votre ' + (chatsSeuls ? 'chat' : 'chien') + ', vous le retrouvez propre, sec et coupé. L’adresse, les horaires et le stationnement s’écrivent ici.' :
    lieu === 'camion' ? 'Le camion se gare devant chez vous : l’eau chaude, la table et le séchoir sont à bord. Votre ' + (chatsSeuls ? 'chat' : 'chien') + ' ne voyage pas, il ne croise personne, et vous le récupérez devant votre porte.' :
      lieu === 'domicile' ? (je ? 'Je viens' : 'Nous venons') + ' chez vous avec le matériel. Votre ' + (chatsSeuls ? 'chat' : 'chien') + ' reste dans ses repères, sans voiture ni salle d’attente.' :
        'L’adresse du salon ou le secteur couvert, les horaires et la façon de venir s’écrivent ici.';
  var pAdresse = '<section class="adr"><p class="kick"><b>' + e(lieuNom) + '</b><span>' + folio('adresse') + '</span><span>' + e(nom) + '</span></p>' +
    '<h1 class="adr-ville fit" data-maxh="0.34"><span class="fit-i lettres">' + lettres(ville) + '</span></h1>' +
    '<div class="adr-g">' + photo(pro(2) || PH.lieu, 'adr-ph', lieuNom, '(max-width: 760px) 100vw, 46vw', { px: true }) +
    '<div class="adr-d"><h2 class="t-mots r">' + mots(lieuH) + '</h2><p class="r">' + t(lieuTxt) + '</p>' +
    (communes.length ? '<p class="sur r">' + (lieu === 'camion' ? 'La tournée passe aussi par' : 'On vient aussi de') + '</p><ul class="communes r">' + communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '') +
    '<dl class="carnet-a r"><div><dt>' + (lieu === 'camion' || lieu === 'domicile' ? 'Secteur' : 'Adresse') + '</dt><dd>' + emp(lieu === 'camion' ? 'Ici, les jours de tournée' : lieu === 'domicile' ? 'Ici, le secteur couvert' : 'Ici, l’adresse du salon') + '</dd></div>' +
    '<div><dt>Horaires</dt><dd>' + emp('Ici, vos horaires') + '</dd></div>' +
    (tel ? '<div><dt>Téléphone</dt><dd><a href="tel:' + tel + '">' + e(telAff) + '</a></dd></div>' : '') +
    (F.mail ? '<div><dt>Courriel</dt><dd><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></dd></div>' : '') +
    (F.instagram ? '<div><dt>Instagram</dt><dd>@' + e(F.instagram) + '</dd></div>' : '') +
    (F.facebook ? '<div><dt>Facebook</dt><dd>' + e(F.facebook) + '</dd></div>' : '') + '</dl></div></div></section>' +
    // le portrait de la personne
    '<section class="qui sec inv"><div class="qui-cadre r">' + (pro(4) ? '<span class="ph-i">' + img(pro(4), 'Photo de ' + nom, '(max-width: 760px) 100vw, 30vw') + '</span>' : '<span class="qui-vide">' + emp('Ici, votre portrait') + '</span>') + '</div>' +
    '<div class="qui-txt"><p class="sur">Le portrait</p><h2 class="qui-nom t-mots r">' + mots(prenom ? prenom : 'Derrière ' + nom) + '</h2><p class="qui-met r">' + t(metier + ', ' + ville) + '</p>' +
    ('<p class="r">' + emp('Ici, quelques mots sur vous : votre parcours, ce que vous aimez dans ce métier, les animaux de la maison.') + '</p>') +
    (F.creation ? '<p class="sur r">Depuis ' + e(F.creation) + '</p>' : '') + '</div></section>' +
    // le courrier des lecteurs
    '<section class="courrier sec"><div class="cou-t"><p class="sur">Courrier des lecteurs</p><h2 class="t-mots r">' + mots('Vous nous *écrivez.*') + '</h2><p class="r">' + t('Les questions qu’on nous pose le plus souvent, et nos réponses.') + '</p></div><div class="cou-liste">' +
    FAQ.map(function (q, i) { return '<details class="lettre r"' + (i === 0 ? ' open' : '') + '><summary><span>' + t(q[0]) + '</span><i aria-hidden="true"></i></summary><p>' + t(q[1]) + '</p></details>'; }).join('') + '</div></section>';

  /* ================= RENDEZ-VOUS : EN COUVERTURE ================= */
  var ESPECES = chatsSeuls ? ['Un chat'] : ['Un chien'].concat(chat ? ['Un chat'] : []).concat(nac ? ['Un lapin ou un rongeur'] : []);
  var SOINS = ['Le toilettage complet', 'Bain et brushing', 'Une coupe', 'Les petits soins', 'Une première fois'];
  if (epil) SOINS.splice(3, 0, 'Une épilation');
  var QUAND = ['Dès que possible', 'Cette semaine', 'La semaine prochaine', 'Dans le mois'];
  function choix(nomC, opts, sel) {
    return '<div class="ch-opts" role="radiogroup">' + opts.map(function (o, i) { return '<label><input type="radio" name="' + nomC + '" value="' + e(o) + '"' + (i === (sel || 0) ? ' checked' : '') + '><span>' + e(o) + '</span></label>'; }).join('') + '</div>';
  }
  var pRdv = '<section class="rdv"><p class="kick"><b>En couverture</b><span>' + folio('rendez-vous') + '</span><span>' + e(nom) + '</span></p>' +
    '<h1 class="rdv-t t-mots">' + mots('Votre ' + (chatsSeuls ? 'chat' : 'chien') + ' *en couverture.*') + '</h1>' +
    '<p class="chapo">' + t('Demandez un rendez-vous en remplissant sa fiche : sa couverture se compose en même temps.') + '</p>' +
    '<div class="rdv-g"><form class="rdv-f" autocomplete="off" onsubmit="return false">' +
    (ESPECES.length > 1 ? '<fieldset><legend>Qui vient ?</legend>' + choix('esp', ESPECES) + '</fieldset>' : '<input type="hidden" name="esp" value="' + e(ESPECES[0]) + '">') +
    '<div class="champs2"><label class="champ"><span>Son nom</span><input name="anom" maxlength="24" placeholder="Praline"></label><label class="champ"><span>Sa race</span><input name="race" maxlength="40" placeholder="Caniche, croisé..."></label></div>' +
    '<fieldset class="f-pel"><legend>Son pelage</legend>' + choix('pel', PELAGES.map(function (p) { return p.nom; }), Math.min(2, PELAGES.length - 1)) + '</fieldset>' +
    (chatsSeuls ? '' : '<fieldset class="f-taille"><legend>Sa taille</legend>' + choix('taille', TAILLES, 1) + '</fieldset>') +
    '<fieldset><legend>Ce qu’il lui faut</legend>' + choix('soin', SOINS) + '</fieldset>' +
    '<fieldset><legend>Quand ?</legend>' + choix('quand', QUAND) + '<div class="ch-opts mom">' + ['Le matin', 'L’après-midi', 'Peu importe'].map(function (o, i) { return '<label><input type="radio" name="mom" value="' + e(o) + '"' + (i === 2 ? ' checked' : '') + '><span>' + e(o) + '</span></label>'; }).join('') + '</div></fieldset>' +
    '<div class="champs2"><label class="champ"><span>Votre prénom</span><input name="vnom" maxlength="30" autocomplete="given-name"></label><label class="champ"><span>Un mot (facultatif)</span><input name="mot" maxlength="140" placeholder="Il a peur du séchoir..."></label></div>' +
    '<label class="champ fichier"><span>Sa photo, pour la couverture (facultatif)</span><input type="file" name="photo" accept="image/*"><em>' + t('Elle reste sur votre téléphone : elle n’est pas envoyée.') + '</em></label>' +
    '</form>' +
    '<div class="rdv-d"><div class="mag" aria-live="polite"><div class="mag-ph"><img class="mag-im" alt="" src="' + src(PH[PELAGES[Math.min(2, PELAGES.length - 1)].ph]) + '"></div>' +
    '<p class="mag-mast fit" data-maxw="1"><span class="fit-i">' + e(nom) + '</span></p>' +
    '<p class="mag-ed">' + e(edition) + '</p>' +
    '<p class="mag-star"><small>En couverture</small><b class="mag-nom">Votre ' + (chatsSeuls ? 'chat' : 'chien') + '</b></p>' +
    '<ul class="mag-lignes"><li class="mag-l1"></li><li class="mag-l2"></li><li class="mag-l3"></li></ul>' +
    '<p class="mag-bas"><span class="mag-par"></span></p></div>' +
    '<div class="rdv-envoi"><div class="rdv-bts">' + (MOB ? '<a class="bt plein env-sms" href="#">' + I.sms + 'Envoyer par SMS</a>' : '') +
    (F.mail ? '<a class="bt env-mail" href="#">' + I.mail + 'Par mail</a>' : '') + (tel ? '<a class="bt" href="tel:' + tel + '">' + I.tel + 'Appeler</a>' : '') +
    '<button class="bt env-copie" type="button">' + I.copie + 'Copier le texte</button></div>' +
    '<p class="rdv-note">' + t('Le message s’ouvre dans votre application, prêt à envoyer.') + '</p>' +
    '<p class="rdv-apres"></p></div></div></div></section>';

  /* ================= LE PIED : L'OURS ================= */
  var aAjouter = ['Les tarifs', 'La galerie de vos clients', 'Conseils de saison', 'Les produits du salon', 'Le chiot, première visite', 'Bons cadeaux', 'Les avis'];
  var ours = '<footer class="ours inv"><p class="ours-g t-mots r">' + mots('Ce numéro peut compter *autant de pages* que vous voulez.') + '</p>' +
    '<div class="ours-cols"><div><p class="sur">Au sommaire</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + folio(p[0]) + ' · ' + e(p[1]) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><p class="sur">Pages à ajouter</p><ul>' + aAjouter.map(function (x) { return '<li><a href="#rendez-vous" class="plus">+ ' + e(x) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="ours-box"><p class="sur">L’ours</p><dl>' +
    '<div><dt>Publication</dt><dd>' + e(nom) + ', ' + e(met) + ', ' + e(ville) + '</dd></div>' +
    '<div><dt>Direction</dt><dd>' + (prenom ? e(prenom) : emp('Ici, votre nom')) + '</dd></div>' +
    (tel ? '<div><dt>Contact</dt><dd><a href="tel:' + tel + '">' + e(telAff) + '</a></dd></div>' : '') +
    '<div><dt>Photographies</dt><dd>' + e((F.credits || []).join(', ')) + (F.credits && F.credits.length ? ' (Pexels). ' : '') + 'Photos d’illustration, à remplacer par les vôtres.</dd></div>' +
    (F.siret ? '<div><dt>Siret</dt><dd>' + e(F.siret) + '</dd></div>' : '') + '</dl></div></div>' +
    '<div class="ours-bas"><p>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' +
    '<p class="plait">Cette maquette vous plaît ? Répondez simplement au message.</p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura<small>Site imaginé par Kazura, créateur de sites pour les indépendants</small></span></a></div></footer>';

  /* ---------- assemblage ---------- */
  var CONTENUS = { couverture: pCouverture, reportage: pReportage, collection: pCollection, adresse: pAdresse, 'rendez-vous': pRdv };
  // l'ouverture (07/12) : les couvertures défilent sous le titre du magazine, puis la dernière devient la une
  var RAFALE = [];
  var RAF_CHIENS = ['mode-01', 'pelage-09', 'mode-04', 'nobles-10', 'mode-13', 'pelage-03', 'mode-09', 'pelage-07', 'vie-04', 'mode-02', 'pelage-11', 'mode-10', 'nobles-01', 'pelage-16', 'mode-14', 'vie-06'];
  var RAF_CHATS = ['chat-05', 'chat-02', 'chat-06', 'chat-04', 'chat-10'];
  var rafSel = 0; for (var ri = 0; ri < nom.length; ri++) rafSel = (rafSel * 31 + nom.charCodeAt(ri)) % 9973;
  var rafSource = chatsSeuls ? RAF_CHATS : RAF_CHIENS;
  for (var rj = 0; rj < rafSource.length && RAFALE.length < 5; rj++) {
    var rx = rafSource[(rafSel + rj * 3) % rafSource.length];
    if (rx !== hero && RAFALE.indexOf(rx) < 0) RAFALE.push(rx);
    if (chat && !chatsSeuls && RAFALE.length === 2) RAFALE.push(RAF_CHATS[rafSel % RAF_CHATS.length]);
  }
  var petite = function (k) { return estPro(k) ? k : '../_commun/photos/' + k + '-800.webp'; };
  var ouvHtml = H.classList.contains('ouverture-active') ? '<div class="ouv" aria-hidden="true"><div class="ouv-cadre"><div class="ouv-in">' +
    RAFALE.map(function (k) { return '<img class="ouv-r" src="' + petite(k) + '" alt=""' + (POS[k] ? ' style="object-position:' + POS[k] + '"' : '') + '>'; }).join('') +
    '<img class="ouv-h" alt=""></div><span class="ouv-flash"></span></div></div>' : '';
  document.body.innerHTML = ouvHtml + apercu + tete + '<main id="contenu">' + PAGES.map(function (p) {
    return '<div class="page' + (p[0] === 'couverture' ? ' active' : '') + '" data-page="' + p[0] + '" id="page-' + p[0] + '">' + CONTENUS[p[0]] + '</div>';
  }).join('') + '</main>' + ours +
    '<div class="tourne" aria-hidden="true"><div class="feuille"><div class="fe-in"><p class="fe-folio"></p><p class="fe-t"></p><p class="fe-s"></p><p class="fe-nom">' + e(nom) + '</p></div><span class="fe-ombre"></span></div></div>';

  /* ================= LES MOUVEMENTS ================= */
  var lenis = null;
  if (!CALME && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95, touchMultiplier: 1.1 });
  /* 10/12 : les questions s'ouvrent et se ferment en glissant (plus de saut brutal) */
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('details > summary');
    if (!s || CALME) return;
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
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true }); window.scrollTo(0, 0); }

  // les grands titres s'ajustent à la largeur (mesurés une fois, jamais pendant le défilement)
  function ajuste(racine) {
    var els = $$('.fit', racine || document).filter(function (el) { return el.offsetParent !== null; });
    els.forEach(function (el) { el.style.fontSize = '100px'; });
    var mesures = els.map(function (el) { var i = el.firstElementChild; var cs = getComputedStyle(el); return [el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), i ? i.offsetWidth : 1, i ? i.offsetHeight : 1]; });
    els.forEach(function (el, k) {
      var m = mesures[k]; if (!m[0] || !m[1]) return;
      var taille = 100 * m[0] / m[1] * 0.995;
      var mh = parseFloat(el.getAttribute('data-maxh') || '0');
      if (mh) taille = Math.min(taille, 100 * innerHeight * mh / m[2]);
      el.style.fontSize = Math.max(18, Math.floor(taille)) + 'px';
    });
  }

  // apparitions
  var vus = null;
  function observe(racine) {
    var els = $$('.r, .t-mots, .lettres, .rc', racine || document).filter(function (el) { return !el.closest('.ouv, .tourne'); });
    if (CALME || FIXE || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('vu'); }); return; }
    if (!vus) vus = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vus.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    els.forEach(function (el) { if (!el.classList.contains('vu')) vus.observe(el); });
  }

  // les photos glissent un peu dans leur cadre (positions relevées au redimensionnement, pas pendant le défilement)
  var PX = [];
  function relevePx() {
    var y = window.scrollY;
    PX = $$('.page.active .px').map(function (el) {
      var r = el.parentNode.getBoundingClientRect();
      return { el: el, haut: r.top + y, h: r.height };
    });
  }
  var dernierY = -1;
  function bougePx(y) {
    if (CALME || FIXE || y === dernierY) return;
    dernierY = y;
    var vh = innerHeight;
    for (var i = 0; i < PX.length; i++) {
      var p = PX[i];
      var d = (y + vh / 2) - (p.haut + p.h / 2);
      if (Math.abs(d) > vh + p.h) continue;
      p.el.style.transform = 'translate3d(0,' + (d * -0.06).toFixed(1) + 'px,0)';
    }
  }
  function boucle(tps) {
    if (lenis) lenis.raf(tps);
    bougePx(window.scrollY);
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);

  /* ---------- les pages : on tourne la page ---------- */
  var courante = 'couverture';
  var tourne = $('.tourne'), feuille = $('.feuille');
  function marqueNav(id) {
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); if (a.getAttribute('data-lien') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function montre(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    courante = id; marqueNav(id);
    enHaut();
    var pg = $('#page-' + id);
    ajuste(pg); if (!H.classList.contains('ouverture-active')) observe(pg); relevePx(); dernierY = -1;
    document.title = (id === 'couverture' ? '' : PAGES.filter(function (p) { return p[0] === id; })[0][1] + ' · ') + F.titre;
  }
  var enCours = false;
  function va(id, sans) {
    if (!CONTENUS[id]) id = 'couverture';
    fermeMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0); else window.scrollTo(0, 0); return; }
    if (sans || CALME || enCours) { montre(id); return; }
    enCours = true;
    var pg = PAGES.filter(function (p) { return p[0] === id; })[0];
    $('.fe-folio', feuille).textContent = folio(id);
    $('.fe-t', feuille).innerHTML = lettres(pg[1]);
    $('.fe-s', feuille).textContent = pg[2];
    tourne.className = 'tourne entre';
    setTimeout(function () { montre(id); tourne.className = 'tourne pose'; }, 560);
    setTimeout(function () { tourne.className = 'tourne part'; }, 1050);
    setTimeout(function () { tourne.className = 'tourne'; enCours = false; }, 1850);
  }
  window.addEventListener('hashchange', function () { va(location.hash.slice(1)); });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (!CONTENUS[id]) return;
    ev.preventDefault();
    if (a.classList.contains('df')) choisitLook(+a.getAttribute('data-i'));
    if (location.hash.slice(1) !== id) history.pushState(null, '', '#' + id);
    va(id);
  });
  window.addEventListener('popstate', function () { va(location.hash.slice(1) || 'couverture'); });

  // le sommaire du téléphone
  var btMenu = $('.bt-menu'), somm = $('#sommaire');
  function fermeMenu() { somm.classList.remove('ouvert'); somm.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () {
    var o = !somm.classList.contains('ouvert');
    somm.classList.toggle('ouvert', o); somm.setAttribute('aria-hidden', String(!o)); btMenu.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    if (lenis) { if (o) lenis.stop(); else lenis.start(); }
  });
  $('.sm-fermer').addEventListener('click', fermeMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermeMenu(); });

  /* ---------- le sommaire de la couverture : la photo change avec la ligne ---------- */
  $$('.so-liste a').forEach(function (a) {
    var f = function () { var k = a.getAttribute('data-ph'); $$('.so-im').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-ph') === k); }); };
    a.addEventListener('mouseenter', f); a.addEventListener('focus', f);
  });

  /* ---------- la planche contact ---------- */
  var cpCadre = $('.cp-cadre'), cpNum = $('.cp-num'), cpLeg = $('.cp-leg');
  function vue(i) {
    var c = CONTACT[i]; if (!c) return;
    $$('.cp-vue').forEach(function (b) { var on = +b.getAttribute('data-i') === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    var nv = document.createElement('span'); nv.className = 'cp-im neuf'; nv.innerHTML = img(PH[c[0]], c[1], '(max-width: 760px) 100vw, 40vw', true);
    var vieux = $$('.cp-im', cpCadre); cpCadre.appendChild(nv);
    requestAnimationFrame(function () { requestAnimationFrame(function () { nv.classList.remove('neuf'); }); });
    setTimeout(function () { vieux.forEach(function (v) { v.remove(); }); }, 900);
    cpNum.textContent = 'Vue ' + (i + 1) + 'A · ' + c[1];
    cpLeg.innerHTML = t(c[2]);
  }
  $$('.cp-vue').forEach(function (b) { b.addEventListener('click', function () { vue(+b.getAttribute('data-i')); }); });
  // tant que personne n'y touche, le feutre passe d'une vue à l'autre (seulement à l'écran)
  var cpAuto = 0, cpTouche = false, cpVisible = false;
  if (!CALME && !FIXE && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { cpVisible = es[0].isIntersecting; }).observe($('.cp-planche'));
    setInterval(function () { if (cpVisible && !cpTouche && courante === 'reportage') { cpAuto = (cpAuto + 1) % CONTACT.length; vue(cpAuto); } }, 3200);
  }
  $('.cp-planche').addEventListener('pointerdown', function () { cpTouche = true; });

  /* ---------- la collection ---------- */
  var lkI = 0, lkT = 1;
  function heures(x) { var h = Math.floor(x), m = Math.round((x - h) * 60); return h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : ''); }
  function duree(p, ti) { return 'environ ' + heures(p.d[ti]) + ', à titre indicatif'; }
  function choisitLook(i) {
    var p = PELAGES[i]; if (!p) return;
    lkI = i;
    $$('.lk-nom').forEach(function (b) { var on = +b.getAttribute('data-i') === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    var page = $('.lk-page'); page.classList.remove('tourne-l'); void page.offsetWidth; page.classList.add('tourne-l');
    var fig = $('.lk-cadre'); var nv = document.createElement('span'); nv.className = 'lk-im neuf'; nv.innerHTML = img(PH[p.ph], p.nom, '(max-width: 760px) 100vw, 36vw', true);
    var vieux = $$('.lk-im', fig); fig.appendChild(nv);
    requestAnimationFrame(function () { requestAnimationFrame(function () { nv.classList.remove('neuf'); }); });
    setTimeout(function () { vieux.forEach(function (v) { v.remove(); }); }, 900);
    $('.lk-t').textContent = p.nom; $('.lk-pour').innerHTML = t(p.pour); $('.lk-fait').innerHTML = t(p.fait); $('.lk-ry').innerHTML = t(p.rythme);
    $('.lk-taille').style.display = p.chat ? 'none' : '';
    $('.lk-du').innerHTML = t(duree(p, p.chat ? 0 : lkT));
    // le look choisi suit le visiteur jusqu'au rendez-vous
    var r = $('input[name="pel"][value="' + p.nom + '"]'); if (r) { r.checked = true; compose(); }
  }
  $$('.lk-nom').forEach(function (b) { b.addEventListener('click', function () { choisitLook(+b.getAttribute('data-i')); }); });
  $$('.lk-tailles button').forEach(function (b) {
    b.addEventListener('click', function () {
      lkT = +b.getAttribute('data-t');
      $$('.lk-tailles button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('.lk-du').innerHTML = t(duree(PELAGES[lkI], lkT));
      var r = $('input[name="taille"][value="' + TAILLES[lkT] + '"]'); if (r) { r.checked = true; compose(); }
    });
  });
  $('.lk-du').innerHTML = t(duree(PELAGES[0], PELAGES[0].chat ? 0 : lkT));
  if (PELAGES[0].chat) $('.lk-taille').style.display = 'none';

  /* ---------- le rendez-vous : la couverture se compose ---------- */
  var form = $('.rdv-f');
  var photoPerso = null;
  function val(n) { var x = form.querySelector('[name="' + n + '"]:checked') || form.querySelector('[name="' + n + '"]'); return x ? String(x.value || '').trim() : ''; }
  var texte = '';
  function compose() {
    var esp = val('esp'), anom = val('anom'), race = val('race'), pel = val('pel'), taille = val('taille'), soin = val('soin'), quand = val('quand'), mom = val('mom'), vnom = val('vnom'), mot = val('mot');
    var p = PELAGES.filter(function (x) { return x.nom === pel; })[0] || PELAGES[0];
    var estChien = /chien/i.test(esp);
    $('.f-pel') && ($('.f-pel').style.display = estChien || /chat/i.test(esp) ? '' : 'none');
    var ft = $('.f-taille'); if (ft) ft.style.display = estChien ? '' : 'none';
    var nomA = anom || (estChien ? 'Votre chien' : /chat/i.test(esp) ? 'Votre chat' : 'Votre compagnon');
    $('.mag-nom').textContent = nomA;
    $('.mag-nom').classList.toggle('long', nomA.length > 11);
    var desc = [race, estChien && taille ? taille.toLowerCase() + ' gabarit' : '', /lapin/i.test(esp) ? '' : 'poil ' + p.nom.replace(/^Le /, '').toLowerCase()].filter(Boolean).join(', ');
    $('.mag-l1').textContent = desc.charAt(0).toUpperCase() + desc.slice(1);
    $('.mag-l2').textContent = 'Au programme : ' + soin.charAt(0).toLowerCase() + soin.slice(1);
    $('.mag-l3').textContent = 'Rendez-vous : ' + quand.toLowerCase() + (mom !== 'Peu importe' ? ', ' + mom.toLowerCase() : '');
    $('.mag-par').textContent = vnom ? 'Une demande de ' + vnom : 'Une demande à ' + nom;
    if (!photoPerso) { var im = $('.mag-im'); var s = src(PH[p.ph]); if (im.getAttribute('src') !== s) im.setAttribute('src', s); }
    var qui = prenom || nom;
    texte = 'Bonjour ' + qui + ', je voudrais un rendez-vous pour ' + (anom || (estChien ? 'mon chien' : /chat/i.test(esp) ? 'mon chat' : 'mon animal')) +
      ' (' + [esp.replace(/^Un /, '').replace(/^un /, ''), race, estChien ? taille.toLowerCase() + ' gabarit' : '', /lapin/i.test(esp) ? '' : 'poil ' + p.nom.replace(/^Le /, '').toLowerCase()].filter(Boolean).join(', ') + ')' +
      ' : ' + soin.toLowerCase() + '. Quand : ' + quand.toLowerCase() + (mom !== 'Peu importe' ? ', ' + mom.toLowerCase() : '') + '.' + (mot ? ' ' + mot : '') + (vnom ? ' Merci, ' + vnom + '.' : ' Merci !');
    var sms = $('.env-sms'); if (sms) sms.href = 'sms:' + MOB + (/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(texte);
    var ml = $('.env-mail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous' + (anom ? ' pour ' + anom : '')) + '&body=' + encodeURIComponent(texte);
    // et après : le soin suivant selon le pelage
    var sem = /4 à 6/.test(p.rythme) ? [5, 6] : /6 à 10/.test(p.rythme) ? [7, 9] : /8 à 12/.test(p.rythme) ? [9, 11] : null;
    $('.rdv-apres').innerHTML = sem ? t('Et après ? Pour un poil ' + p.nom.replace(/^Le /, '').toLowerCase() + ', le soin suivant tombe ' + p.rythme + ' : vers le ' + jourLong(plusJours(AUJ, sem[0] * 7)) + ' ou le ' + jourLong(plusJours(AUJ, sem[1] * 7)) + '.') : '';
    ajuste($('.mag'));
  }
  form.addEventListener('input', compose); form.addEventListener('change', compose);
  var fic = form.querySelector('input[type="file"]');
  fic.addEventListener('change', function () {
    var f = fic.files && fic.files[0]; if (!f) return;
    if (photoPerso) URL.revokeObjectURL(photoPerso);
    photoPerso = URL.createObjectURL(f);
    $('.mag-im').src = photoPerso; $('.mag').classList.add('perso');
  });
  $('.env-copie').addEventListener('click', function () {
    var b = this;
    var ok = function () { b.lastChild.textContent = 'Texte copié'; setTimeout(function () { b.lastChild.textContent = 'Copier le texte'; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(texte).then(ok, ok); else ok();
  });
  compose();

  /* ---------- l'ouverture : les couvertures défilent ----------
     Le titre du magazine (le nom du salon) s'écrit à sa place exacte, dans sa couleur ; dessous, jusqu'au bas de l'écran, les couvertures
     des numéros passés défilent de plus en plus vite, avec l'éclair du flash, au rythme du chargement. La dernière est la
     photo de la une : elle se rétracte jusque dans son cadre et la page du magazine apparaît autour. ?sansbonjour la saute. */
  var ouv = $('.ouv');
  ajuste();
  /* ---------- départ ---------- */
  var depart = location.hash.slice(1);
  if (depart === 'top' || !CONTENUS[depart]) depart = 'couverture';
  montre(depart);
  if (!ouv) observe(); else observe($('.ours')); // 10/12 : sans ouverture (iframe, ?sansbonjour), le titre du pied restait invisible
  marqueNav(depart);
  if (ouv && H.classList.contains('ouverture-active')) {
    if (lenis) lenis.stop();
    var oPg = $('#page-' + courante);
    var oMast = $('.cover .mast, .cover .mast-c', oPg) || $('.p-t, h1', oPg);
    var oFig = $('.cover .cov-ph', oPg), oPhi = oFig ? $('.ph-i', oFig) : null, oVrai = oPhi ? $('img', oPhi) : null;
    var oCadre = $('.ouv-cadre', ouv), oIn = $('.ouv-in', ouv), oFlash = $('.ouv-flash', ouv), oH = $('.ouv-h', ouv);
    var oR = $$('.ouv-r', ouv), oVues = oR.concat(oVrai ? [oH] : []), oN = oVues.length;
    var oClone = null, oLet = [], oCible = null, oIdx = -1, oBase = 0, oBaseH = 0;
    var oB = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var oE = function (x) { x = oB(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    if (oVrai) {
      oH.src = oVrai.currentSrc || oVrai.src;
      oVrai.addEventListener('load', function () { oH.src = oVrai.currentSrc || oVrai.src; });
      oH.style.objectPosition = oVrai.style.objectPosition || '';
    }
    // le titre du magazine, recopié à sa place exacte (mêmes police, taille, interlettrage, alignement)
    var oPlacer = function () {
      if (!oMast) return;
      var r = oMast.getBoundingClientRect(), cs = getComputedStyle(oMast);
      if (!oClone) {
        oClone = oMast.cloneNode(true); oClone.removeAttribute('id'); oClone.className = 'ouv-mast'; oClone.setAttribute('aria-hidden', 'true');
        ouv.appendChild(oClone); oLet = $$('.l', oClone);
      }
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'textAlign', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'whiteSpace'].forEach(function (k) { oClone.style[k] = cs[k]; });
      oClone.style.left = r.left + 'px'; oClone.style.top = r.top + 'px'; oClone.style.width = r.width + 'px';
      // les photos défilent sous le titre, jamais derrière lui
      // (au-dessus du titre si la photo de la une est au-dessus de lui, au téléphone en disposition b)
      var fr0 = oFig ? oFig.getBoundingClientRect() : null;
      if (fr0 && fr0.top + fr0.height / 2 < r.top) { oBase = Math.max(0, Math.round(fr0.top)); oBaseH = Math.max(120, Math.round(r.top - 6) - oBase); }
      else { oBase = Math.max(0, Math.min(innerHeight * 0.5, Math.round(r.bottom + 6))); oBaseH = innerHeight - oBase; }
    };
    var oMesurer = function () {
      if (!oFig) return null;
      var f = oFig.getBoundingClientRect(), i = oPhi.getBoundingClientRect(), br = parseFloat(getComputedStyle(oFig).borderTopLeftRadius) || 0;
      return { f: f, i: i, br: Math.min(br, f.width / 2, f.height / 2) };
    };
    var oPose = function (el, x, y, w, h) { el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)'; el.style.width = w.toFixed(1) + 'px'; el.style.height = h.toFixed(1) + 'px'; };
    lancerOuverture({
      el: ouv, duree: 950, seuil: 0.5,
      images: [oVrai].concat(oR),
      debut: function () {
        // la une est déjà en place sous le volet : ni recadrage ni lettres qui montent, elle attend juste d'être découverte
        if (oFig) { oFig.classList.add('ouv-fixe', 'vu'); }
        if (oMast) { $$('.lettres', oMast).forEach(function (l) { l.classList.add('vu'); }); oMast.classList.add('ouv-fixe'); }
        oPlacer();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuste(); oPlacer(); });
      },
      rendu: function (a, b) {
        var W = innerWidth, Hh = innerHeight;
        // le titre s'écrit, lettre à lettre, pendant la première moitié du chargement
        var n = oLet.length;
        oLet.forEach(function (l, k) { var t = oE((a * 1.9 - k / Math.max(1, n) * 0.9) / 0.55); l.style.transform = 'translate3d(0,' + ((1 - t) * 160).toFixed(1) + '%,0)'; });
        // les couvertures défilent, de plus en plus vite ; la dernière est la une
        var e = Math.pow(oB(a), 1.35) * (oN - 0.001), k = Math.min(oN - 1, Math.floor(e)), fr = e - k;
        if (b > 0) { k = oN - 1; fr = 1; }
        if (k !== oIdx) { oVues.forEach(function (v, j) { v.style.visibility = j === k ? 'visible' : 'hidden'; }); oIdx = k; }
        var fl = (a > 0.02 && b === 0) ? Math.max(0, 1 - fr / 0.3) * 0.5 : 0;
        oFlash.style.opacity = fl.toFixed(3);
        var v = oVues[k];
        if (v) v.style.transform = 'scale(' + (b > 0 ? 1 : 1.07 - 0.07 * oE(fr)).toFixed(4) + ')';
        // la transition : la une se rétracte dans son cadre de la page
        if (b > 0 && !oCible) { oPlacer(); oCible = oMesurer(); }
        var c = oCible, t = oE(b / 0.8), Hb = oBaseH || (Hh - oBase);
        if (c) {
          var fx = c.f.left * t, fy = oBase + (c.f.top - oBase) * t, fw = W + (c.f.width - W) * t, fh = Hb + (c.f.height - Hb) * t;
          oPose(oCadre, fx, fy, fw, fh);
          oCadre.style.borderRadius = (c.br * t).toFixed(1) + 'px';
          var ix = (c.i.left - c.f.left) * t, iy = (c.i.top - c.f.top) * t, iw = fw + (c.i.width - c.f.width) * t, ih = fh + (c.i.height - c.f.height) * t;
          oPose(oIn, ix, iy, iw, ih);
        } else { oPose(oCadre, 0, oBase, W, Hb); oCadre.style.borderRadius = '0px'; oPose(oIn, 0, 0, W, Hb); }
      },
      lance: function () { observe(oPg); },
      fin: function () {
        if (oFig) oFig.classList.remove('ouv-fixe');
        if (oMast) oMast.classList.remove('ouv-fixe');
        observe(); relevePx(); dernierY = -1;
        if (lenis) lenis.start();
      }
    });
  }
  var redim = null;
  window.addEventListener('resize', function () { clearTimeout(redim); redim = setTimeout(function () { ajuste(); relevePx(); dernierY = -1; }, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuste(); relevePx(); });
  window.addEventListener('load', function () { relevePx(); dernierY = -1; });

  /* ================= l'ouverture (07/12) : un chargement court dans la DA, puis le site s'ouvre =================
     Plus de « Bonjour ». Le chargement attend les polices et les photos de l'accueil (0,8 s au moins, 2,5 s au plus),
     puis se transforme directement en l'accueil. ?sansbonjour le saute (et ?calme=1).
     Pour les planches : ?ouverture=0.4 fige l'image (de 0 à 1 le chargement, de 1 à 2 la transition), ?lent=4 la ralentit. */
  function lancerOuverture(o) {
    var Qo = location.search, m = Qo.match(/[?&]ouverture=([\d.]+)/), fige = m ? Math.max(0, Math.min(2, +m[1])) : null;
    var lent = Math.max(1, +((Qo.match(/[?&]lent=([\d.]+)/) || [])[1]) || 1);
    var MIN = 800 * lent, MAX = 2500 * lent, DB = o.duree * lent, pret = false, lance = false, finie = false;
    var attentes = (o.images || []).filter(Boolean).map(function (im) {
      return new Promise(function (ok) {
        function dec() { if (im.decode) im.decode().then(ok, ok); else ok(); }
        if (im.complete && im.naturalWidth) dec(); else { im.addEventListener('load', dec); im.addEventListener('error', ok); }
      });
    });
    if (document.fonts && document.fonts.ready) attentes.push(document.fonts.ready);
    (o.attentes || []).forEach(function (p) { attentes.push(p); });
    Promise.all(attentes.map(function (p) { return Promise.resolve(p).catch(function () {}); })).then(function () { pret = true; });
    function lancer() { if (!lance) { lance = true; if (o.lance) o.lance(); } }
    function finir() { if (finie) return; finie = true; lancer(); H.classList.remove('ouverture-active'); if (o.el && o.el.parentNode) o.el.parentNode.removeChild(o.el); if (o.fin) o.fin(); }
    if (o.debut) o.debut();
    o.rendu(0, 0);
    if (fige != null) {
      var t1 = performance.now();
      (function guette() {
        if (!pret && performance.now() - t1 < MAX) { setTimeout(guette, 50); return; }
        var a = Math.min(1, fige), b = Math.max(0, fige - 1);
        o.rendu(a, b);
        if (fige > 1 && b >= (o.seuil || 0)) lancer();
        if (fige >= 2) finir();
      })();
      return;
    }
    var t0 = performance.now(), avant = t0, a = 0, tB = 0;
    requestAnimationFrame(function pas(now) {
      var dt = Math.min(64, Math.max(0, now - avant)), t = now - t0; avant = now;
      if (!tB) {
        var lin = t / MIN, cible = (pret || t > MAX) ? lin : Math.min(lin, 0.9 * (1 - Math.exp(-t / (650 * lent))));
        a = Math.min(1, a + Math.min(Math.max(0, cible - a), dt / (420 * lent)));
        o.rendu(a, 0);
        if (a >= 1) tB = now;
      } else {
        var b = Math.min(1, (now - tB) / DB);
        o.rendu(1, b);
        if (b >= (o.seuil || 0)) lancer();
        if (b >= 1) { finir(); return; }
      }
      requestAnimationFrame(pas);
    });
  }
})();
