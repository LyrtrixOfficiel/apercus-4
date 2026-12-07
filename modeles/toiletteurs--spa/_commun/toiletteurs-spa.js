/* Toiletteurs, DA « Le spa » (Kazura, 02/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique, s'ouvre aussi en file://.
   L'idée : la carte des soins d'un spa pour chiens et chats. Le rituel en cinq soins, la carte selon le pelage, le pelage qui
   s'illumine quand on le brosse du doigt, le bain qui se vide à l'ouverture, un rideau d'eau entre deux pages.
   Le réglage système « réduire les animations » n'est jamais lu : tout bouge toujours (?calme=1 pour couper). */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var Q = location.search;
  var CALME = H.classList.contains('calme');
  var FIXE = /[?&]fixe=1/.test(Q);
  if (FIXE) H.classList.add('fixe');
  var P = F.photos || [];          // photos du prospect : [{f, l, h}], montrées en premier
  var PH = F.ph || {};             // photos d'illustration choisies par generer.py
  var DIM = F.dims || {};
  var POS = F.pos || {};

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // typographie française : espace insécable devant : ; ! ? et dans les guillemets
  function t(s) { return e(s).replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« '); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  // un titre : les mots ne se coupent jamais, *mot* passe en italique
  function titre(s) {
    return t(s).split(' ').map(function (m) {
      var it = /^\*.*\*[.,:!? ;]*$/.test(m) || /^\*.*\*/.test(m);
      var propre = m.replace(/\*/g, '');
      return '<span class="mot' + (it ? ' it' : '') + '">' + propre + '</span>';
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
  var metier = F.metier || 'Toilettage canin';
  var met = metier.charAt(0).toLowerCase() + metier.slice(1);
  var spec = F.specialites || [];
  var chat = spec.indexOf('chat') >= 0, nac = spec.indexOf('nac') >= 0, epil = spec.indexOf('epilation') >= 0;
  var lieu = F.lieu || '';
  var communes = F.communes || [];
  var chiffres = function (s) { return String(s || '').replace(/[^0-9+]/g, ''); };
  var MOB = chiffres(F.mobile), FIX = chiffres(F.fixe);
  var ESP = F.esp || 'chien';

  // la date du jour (?date=AAAA-MM-JJ pour essayer une autre saison)
  var AUJ = new Date();
  var qd = (Q.match(/[?&]date=(\d{4}-\d{2}-\d{2})/) || [])[1];
  if (qd) AUJ = new Date(qd + 'T12:00:00');
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function plusJours(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function jourLong(d) { return JOURS[d.getDay()] + ' ' + d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()]; }
  function jourCourt(d) { return d.getDate() + (d.getDate() === 1 ? 'er' : '') + ' ' + MOIS[d.getMonth()]; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  // une petite suite pseudo-aléatoire tirée du nom (toujours la même pour un prospect)
  var graine = 0; for (var gi = 0; gi < (F.slug || nom).length; gi++) graine = (graine * 31 + (F.slug || nom).charCodeAt(gi)) >>> 0;
  function alea() { graine = (graine * 1664525 + 1013904223) >>> 0; return graine / 4294967296; }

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
      (POS[k] ? ' style="object-position:' + POS[k] + '"' : '') + (prio ? ' fetchpriority="high"' : FIXE ? '' : ' loading="lazy"') + ' decoding="async">';
  }
  // un cadre photo qui émerge (comme d'un bain) quand il arrive à l'écran
  function photo(k, cls, alt, sizes, opt) {
    opt = opt || {};
    if (!k) return '';
    return '<figure class="ph ' + (opt.fixe ? '' : 'emerge ') + (cls || '') + '"><span class="ph-i">' + img(k, alt, sizes, opt.prio) + '</span>' +
      (opt.ill && !estPro(k) ? '<figcaption class="ill">Photo d’illustration</figcaption>' : '') + '</figure>';
  }
  // une photo que l'on « brosse » : le pelage s'illumine là où passe la main
  function brosse(k, cls, alt, sizes, opt) {
    opt = opt || {};
    return '<figure class="ph brosse ' + (cls || '') + '" data-brosse><span class="ph-i">' + img(k, alt, sizes, opt.prio) + '<canvas aria-hidden="true"></canvas></span>' +
      '<span class="astuce" aria-hidden="true"><i></i>' + e(opt.astuce || 'Passez la main sur son pelage') + '</span>' +
      (opt.ill && !estPro(k) ? '<figcaption class="ill">Photo d’illustration</figcaption>' : '') + '</figure>';
  }

  /* ---------- icônes ---------- */
  var I = {
    fleche: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16M14 6l6 6-6 6"/></svg>',
    sms: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M6.5 3.5l3 .5 1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5.5 3c-.2 1.4-1.4 2.5-3 2.5C10 20 4 14 4 6.5c0-1.6 1.1-2.8 2.5-3z"/></svg>',
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    non: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    stylo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
    copie: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V4H4v12h4"/></svg>'
  };
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  function emp(s, bloc) { return '<span class="emp' + (bloc ? ' bloc' : '') + '">' + I.stylo + '<span>' + t(s) + '</span></span>'; }
  // une ligne d'eau entre deux fonds (pas de jointure droite)
  function vague(cls) {
    return '<svg class="vague ' + (cls || '') + '" viewBox="0 0 2400 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 40C200 10 400 10 600 40S1000 70 1200 40 1600 10 1800 40 2200 70 2400 40V80H0Z"/></svg>';
  }
  // une bulle de savon : film irisé, reflets, transparente
  function bulle(cls, style) { return '<span class="bulle ' + (cls || '') + '"' + (style ? ' style="' + style + '"' : '') + '><i></i></span>'; }

  /* ---------- le métier : textes vrais de n'importe quel toiletteur ---------- */
  var LIEU_N = { salon: 'Le salon', domicile: 'À domicile', camion: 'Le camion', '': 'Le lieu' };
  var PAGES = [['accueil', 'L’accueil'], ['rituel', 'Le rituel'], ['carte', 'La carte des soins'], ['lieu', LIEU_N[lieu]], ['rendez-vous', 'Rendez-vous']];
  function nomPage(id) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i][0] === id) return PAGES[i][1]; return ''; }

  var RITUEL = [
    { k: 'bain', n: 'Le bain', r: 'I', d: '20 à 40 min',
      p: 'Mouillé jusqu’à la peau à l’eau tiède, jamais chaude. Un shampooing choisi pour sa peau et pour son poil, massé longtemps, puis un rinçage qui dure, jusqu’à la dernière bulle.',
      avec: ['Eau tiède', 'Shampooing adapté à son poil', 'Massage pendant qu’il mousse', 'Rinçage long'],
      apporte: 'Une peau propre, un poil léger, rien qui gratte ensuite.' },
    { k: 'sechage', n: 'Le séchage', r: 'II', d: '20 à 60 min',
      p: 'D’abord la serviette, en tamponnant, sans frotter. Puis le souffle tiède du séchoir, mèche après mèche, en brossant en même temps : c’est là que le poil prend son volume.',
      avec: ['Serviette chaude', 'Souffle tiède', 'Brosse en même temps', 'Pauses s’il le faut'],
      apporte: 'Un poil sec jusqu’à la racine, gonflé, prêt pour la coupe.' },
    { k: 'brossage', n: 'Le brossage', r: 'III', d: '15 à 45 min',
      p: 'Le poil mort part, le sous-poil se dégage, les nœuds se défont un à un, sans tirer. C’est le geste qui fait briller un pelage, bien plus que n’importe quel produit.',
      avec: ['Carde et peigne', 'Démêlage nœud par nœud', 'Sous-poil retiré', 'Gestes lents'],
      apporte: 'Un pelage qui brille, une peau qui respire.' },
    { k: 'coupe', n: 'La coupe', r: 'IV', d: '20 à 60 min',
      p: 'Ciseaux, tondeuse ou épilation, selon son poil et selon ce que vous aimez. On vous montre la longueur avant de commencer, et on garde son allure à lui.',
      avec: ['Ciseaux', 'Tondeuse', epil ? 'Épilation des poils durs' : 'Épilation, pour les poils durs', 'Votre avis avant tout'],
      apporte: 'Une forme nette, adaptée à sa race, à sa vie et à la saison.' },
    { k: 'finition', n: 'La finition', r: 'V', d: '10 à 20 min',
      p: 'Les griffes, les oreilles, les coussinets. Un dernier coup de peigne, et, si vous aimez, une brume légère. Puis les retrouvailles.',
      avec: ['Griffes coupées ou limées', 'Oreilles nettoyées', 'Coussinets dégagés', 'Dernier coup de peigne'],
      apporte: 'Il sent bon, il marche léger, il est content de vous revoir.' }
  ];
  var TAILLES = { petit: ['Petit', 'moins de 10 kg', 60], moyen: ['Moyen', '10 à 25 kg', 90], grand: ['Grand', '25 à 40 kg', 120], tres: ['Très grand', 'plus de 40 kg', 150] };
  // pour chaque pelage : le soin conseillé et ce qu'il comprend (oui, non, ou une nuance) dans l'ordre du rituel
  var POILS = {
    court: { n: 'Poil court', soin: 'Le soin éclat', ex: 'labrador, beagle, bouledogue, jack russell', plus: -15,
      p: 'Un poil court ne se coupe pas : il se renouvelle. Le soin retire le poil mort qui ternit la robe, et c’est là qu’il se met à briller.',
      g: [1, 'Au souffleur, qui chasse le poil mort', 'À fond, poil mort retiré', 0, 1], sans: 'Pas de coupe : son poil ne pousse pas, il se renouvelle.',
      rythme: 'Deux à quatre fois par an, et à chaque mue.', sem: [12, 16] },
    long: { n: 'Poil long', soin: 'Le soin démêlant', ex: 'shih tzu, yorkshire, lhassa apso, cocker', plus: 30,
      p: 'Un poil long se démêle avant l’eau, toujours : mouillés, les nœuds se resserrent. Puis le bain, le brushing mèche par mèche, et la coupe aux ciseaux.',
      g: ['Après le démêlage', 'Au brushing', 1, 'Aux ciseaux', 1],
      rythme: 'Toutes les 6 à 8 semaines, avec un brossage à la maison entre deux.', sem: [6, 8] },
    frise: { n: 'Poil frisé', soin: 'Le soin boucles', ex: 'caniche, bichon, cavapoo et autres doodles', plus: 30,
      p: 'Son poil pousse sans arrêt et ne tombe pas : il feutre vite. Bain, séchage tendu pour gonfler la boucle, démêlage, puis tonte ou ciseaux.',
      g: [1, 'Tendu, pour gonfler la boucle', 1, 'Tonte ou ciseaux', 1],
      rythme: 'Toutes les 6 à 8 semaines : c’est le poil qu’on voit le plus souvent.', sem: [6, 8] },
    double: { n: 'Double pelage', soin: 'Le soin sous-poil', ex: 'husky, berger australien, spitz, golden', plus: 30,
      p: 'Un sous-poil dense sous un poil de couverture. On ne le tond pas : il l’isole du froid comme du chaud. On retire le sous-poil mort, à l’eau, au souffleur et à la carde.',
      g: [1, 'Au souffleur, qui chasse le sous-poil', 'À fond, sous-poil retiré', 'Finitions seulement', 1], sans: 'On ne le tond pas : son poil le protège.',
      rythme: 'À chaque mue, deux à quatre fois par an.', sem: [12, 16] },
    dur: { n: 'Poil dur', soin: epil ? 'Le soin épilation' : 'Le soin poil dur', ex: 'fox, schnauzer, westie, cairn', plus: 45,
      p: epil ? 'Le poil mort s’épile, à la main ou au couteau : le nouveau pousse avec sa couleur et sa texture. Puis le bain, et les finitions aux ciseaux.' : 'Un poil rêche qui se travaille à l’épilation ou en coupe d’entretien. On en parle ensemble, selon son allure et votre quotidien.',
      g: [1, 1, 1, epil ? 'Épilation, à la main ou au couteau' : 'Tonte ou coupe d’entretien', 1],
      rythme: 'Trois à quatre fois par an.', sem: [12, 16] }
  };
  if (chat) POILS.chat = { n: 'Chat', soin: 'Le soin du chat', ex: 'persan, maine coon, européen à poil long ou court', fixe: [60, 90],
    p: 'Au calme et à son rythme. Brossage et démêlage avant tout, les bourres retirées, un bain seulement s’il le faut, et les griffes.',
    g: ['Seulement s’il le faut', 'Doux, en serviette et à la brosse', 'Bourres et sous-poil retirés', 'Zones feutrées seulement', 'Griffes'],
    rythme: 'Selon son poil : deux à six fois par an.', sem: [8, 12] };
  var POIL_ORDRE = ['court', 'long', 'frise', 'double', 'dur'].concat(chat ? ['chat'] : []);

  var CARTE = [
    ['Les griffes', 'Coupées ou limées, ergots compris. Seules, ou avec le reste.'],
    ['Les oreilles', 'Nettoyées en douceur, et dégagées quand le poil les bouche.'],
    ['Les coussinets', 'Le poil entre les doigts coupé net : fini les boules de boue et les épillets.'],
    ['Le démêlage', 'Nœud par nœud, sans tirer. Feutré jusqu’à la peau ? Couper court est alors le plus doux pour lui, et ça repousse.'],
    ['Le bain seul', 'Bain, séchage et brossage, sans coupe : entre deux toilettages, ou pour un poil court.'],
    ['La première fois', 'Pour un chiot, dès que ses vaccins sont faits : une séance courte pour découvrir l’eau, la table et le bruit du séchoir.']
  ];
  if (epil) CARTE.push(['L’épilation', 'À la main ou au couteau, pour les poils durs : le poil mort part, le nouveau garde sa couleur.']);
  if (chat) CARTE.push(['Le soin du chat', 'Brossage, démêlage, bourres retirées, bain si besoin : au calme, sans le brusquer.']);
  if (nac) CARTE.push(['Lapins et rongeurs', 'Brossage, démêlage et griffes, en douceur, sans les mouiller inutilement.']);

  var SAISONS = [
    ['Janvier, le mois calme', 'Après les fêtes, c’est le mois le plus tranquille de l’année : il y a de la place, et du temps pour un grand démêlage.'],
    ['La boue de février', 'Pattes crottées, ventre mouillé, poil qui feutre sous le manteau : un bain et un démêlage remettent tout à plat.'],
    ['La mue commence', 'Le poil d’hiver tombe. Un bain et un brossage à fond en retirent des poignées, avant qu’il ne finisse sur le canapé.'],
    ['La grande mue', 'C’est maintenant qu’il perd son poil d’hiver : on le retire au bain et au souffleur, plutôt que sur vos tapis.'],
    ['Avant les beaux jours', 'Coupe plus légère, sous-poil dégagé, coussinets nets : on le prépare pour l’été. Les créneaux de juin partent vite.'],
    ['Le temps des épillets', 'Entre les doigts, dans les oreilles : ces herbes sèches s’accrochent au poil. Des pattes dégagées, c’est la meilleure parade.'],
    ['Il a chaud ?', 'Un poil propre, démêlé et aéré protège mieux de la chaleur qu’un poil rasé. On allège, on ne tond pas tout.'],
    ['Retour de vacances', 'Sable, sel, nœuds derrière les oreilles : un bain et un démêlage après l’été, et il retrouve son poil.'],
    ['La rentrée', 'Après l’été, le poil est sec et emmêlé. Bain, démêlage et coupe d’entretien : on repart sur de bonnes bases.'],
    ['La mue d’automne', 'Il change de poil pour l’hiver. Un bain et un brossage à fond laissent pousser le nouveau.'],
    ['Les fêtes approchent', 'Tout le monde le veut tout beau pour Noël : décembre se remplit vite. Réservez dès maintenant.'],
    ['Tout beau pour les fêtes', 'Les derniers créneaux avant Noël partent vite. Et janvier est le mois le plus calme : le bon moment pour un grand soin.']
  ];
  var FAQ = [
    ['Tous les combien faut-il venir ?', 'Toutes les 6 à 8 semaines pour un poil qui pousse (caniche, bichon, shih tzu), deux à quatre fois par an pour un poil court ou un double pelage. Entre deux, un brossage à la maison change tout.'],
    ['Il est plein de nœuds : faudra-t-il tout raser ?', 'Pas forcément. On démêle tout ce qui peut l’être sans lui faire mal. Quand le poil est feutré jusqu’à la peau, couper court est la solution la plus douce pour lui, et ça repousse.'],
    ['Il a peur de l’eau, du séchoir, des ciseaux...', 'Dites-le en réservant. On avance à son rythme, avec des pauses, et on s’arrête s’il le faut. Mieux vaut une séance en deux fois qu’un mauvais souvenir.'],
    ['À quel âge, la première fois ?', 'Dès que ses vaccins sont faits, vers trois ou quatre mois : une séance courte pour découvrir l’eau, la table et le séchoir, bien avant d’en avoir vraiment besoin.'],
    ['Combien de temps dure un soin ?', 'D’une heure pour un petit chien à poil court à trois heures pour un grand chien très fourni. La carte des soins vous donne une idée selon sa taille et son pelage.'],
    ['Peut-on le laver à la maison entre deux ?', 'Oui, avec un shampooing pour chien, jamais le vôtre : sa peau n’a pas la même acidité. Et brossez-le d’abord : mouillés, les nœuds se resserrent.']
  ];
  var LIEU_T = {
    salon: ['Au salon', 'Un salon au calme, *un* *animal* *à* *la* *fois*.', 'Vous le déposez, on regarde son poil ensemble et on décide de ce qui lui va. Pas de cage, pas de bruit inutile : je vous préviens dès qu’il est prêt.', 'Ici, votre adresse et vos horaires', 'On vient aussi de'],
    domicile: ['À domicile', 'Le spa vient *chez* *vous*.', 'Il reste dans ses repères : pas de voiture, pas de salle d’attente, pas d’autres chiens. J’arrive avec mon matériel et je repars en laissant tout propre. Il me faut simplement un point d’eau et une prise.', 'Ici, vos jours et vos horaires', 'Je me déplace à'],
    camion: ['En camion', 'Le salon *se* *gare* *devant* *chez* *vous*.', 'Baignoire, eau chaude, table et séchoir : tout est à bord. Il monte, vous restez chez vous, et il redescend tout propre. Un seul animal à la fois, sans trajet ni salle d’attente.', 'Ici, vos jours de tournée', 'Je passe à'],
    '': ['Sur rendez-vous', 'À ' + ville + ' *et* *autour*.', 'Un soin se prépare : dites-moi qui il est, son poil, son caractère, et on trouve le bon moment pour lui.', 'Ici, votre adresse, ou votre secteur si vous vous déplacez', 'On vient aussi de']
  };
  var PLUS_PAGES = ['Galerie de vos soins', 'Tarifs détaillés', 'Carte cadeau', 'Conseils de brossage', 'Vos produits', 'Carte de fidélité'];

  /* ---------- ce que le visiteur choisit le suit jusqu'au rendez-vous ---------- */
  var ANIMAUX = [['chien', 'Un chien'], ['chiot', 'Un chiot']].concat(chat ? [['chat', 'Un chat']] : []).concat(nac ? [['nac', 'Un lapin, un rongeur']] : []);
  var SOINS_RDV = [['rituel', 'Le rituel complet'], ['bain', 'Bain et brossage'], ['coupe', 'Une coupe'], ['griffes', 'Griffes et oreilles']]
    .concat(epil ? [['epilation', 'Une épilation']] : []).concat([['conseil', 'Je ne sais pas encore']]);
  var S = { animal: ESP === 'chat' && chat ? 'chat' : 'chien', taille: 'moyen', poil: ESP === 'chat' && chat ? 'chat' : 'long', soin: 'rituel', nom: '', race: '', date: '', moment: '', qui: '', mot: '' };

  /* =====================================================================================
     LA PAGE
     ===================================================================================== */
  var h = [];
  // la ligne du prospect, hors du faux site
  h.push('<div class="apercu"><p>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>');

  // l'en-tête
  h.push('<header class="tete"><div class="tete-i"><a class="marque" href="#accueil" data-page="accueil"><b>' + t(nom) + '</b><span>' + t(metier) + (ville ? ', ' + t(ville) : '') + '</span></a>' +
    '<nav class="menu" aria-label="Pages"><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page="' + p[0] + '">' + t(p[1]) + '</a></li>'; }).join('') + '</ul></nav>' +
    '<a class="bt bt-plein bt-tete" href="#rendez-vous" data-page="rendez-vous">Prendre rendez-vous</a>' +
    '<button type="button" class="burger" aria-expanded="false" aria-controls="menu-tel"><span></span><span></span><b class="sr">Menu</b></button></div></header>');
  h.push('<div class="menu-tel" id="menu-tel" hidden><div class="mt-fond" aria-hidden="true">' + bulle('mt-b1') + bulle('mt-b2') + '</div><ul>' + PAGES.map(function (p, i) {
    return '<li style="--r:' + i + '"><a href="#' + p[0] + '" data-page="' + p[0] + '">' + t(p[1]) + '</a></li>';
  }).join('') + '</ul><p class="mt-bas">' + (F.mobile ? '<a href="tel:' + MOB + '">' + I.tel + e(F.mobile) + '</a>' : '') + '</p></div>');

  h.push('<main id="haut">');

  /* ================= L'ACCUEIL ================= */
  var hero = pro(0) || PH.hero;
  var accroche = { salon: 'Salon de toilettage', domicile: 'Toilettage à domicile', camion: 'Toilettage en camion', '': 'Toilettage' }[lieu] +
    (chat ? ' pour chiens et chats' : ' pour chiens') + (ville ? ' à ' + ville : '');
  var titreHero = DISP === 'c' ? ['Le bain, le soin,', '*le* *poil* *qui* *brille*.'] : ['Un bain, un brossage,', '*un* *poil* *qui* *brille*.'];
  var sousHero = F.description ? '« ' + F.description + ' »' :
    'Un animal à la fois, de l’eau tiède, des gestes lents. ' + (chat ? 'Chiens et chats' : 'Votre chien') + ' repart propre, léger, et le pelage brillant.';
  var puces = ['<li>' + t({ salon: 'Au salon', domicile: 'Chez vous', camion: 'Devant chez vous', '': 'Sur rendez-vous' }[lieu]) + '</li>',
    '<li>' + t(chat ? 'Chiens et chats' : 'Chiens et chiots') + '</li>', ville ? '<li>' + t(ville + (communes.length ? ' et alentours' : '')) + '</li>' : ''].join('');
  var heroTexte = '<p class="sur monte">' + t(accroche) + '</p>' +
    '<h1 class="h-titre monte"><span class="l1">' + titre(titreHero[0]) + '</span> <span class="l2">' + titre(titreHero[1]) + '</span></h1>';
  var heroSuite = '<p class="h-sous monte' + (F.description ? ' cite' : '') + '">' + t(sousHero) + (F.description && prenom ? '<span class="sign">' + t(prenom + ', ' + met) + '</span>' : '') + '</p>' +
    '<div class="h-actions monte"><a class="bt bt-plein" href="#rendez-vous" data-page="rendez-vous">Prendre rendez-vous</a><a class="bt bt-lien" href="#carte" data-page="carte">Voir la carte des soins ' + I.fleche + '</a></div>' +
    '<ul class="puces monte">' + puces + '</ul>';
  var ill = !estPro(hero);
  var heroH;
  if (DISP === 'b') {
    heroH = '<section class="hero hero-b"><div class="hb-haut">' + heroTexte + heroSuite + '</div>' +
      '<div class="hb-bas">' + brosse(hero, 'hb-ph', 'Un chien tout propre, le poil brillant', '100vw', { prio: true, ill: ill }) +
      photo(pro(1) || PH.hero2, 'hb-rond r1', '', '20vw', { fixe: true }) + photo(pro(2) || PH.hero3, 'hb-rond r2', '', '20vw', { fixe: true }) + '</div></section>';
  } else if (DISP === 'c') {
    heroH = '<section class="hero hero-c"><div class="hc-g"><p class="sur monte">' + t(accroche) + '</p><h1 class="h-titre monte"><span class="l1">' + titre(titreHero[0]) + '</span> <span class="l2 l2m">' + titre(titreHero[1]) + '</span></h1>' + (heroSuite.match(/^<p class="h-sous[\s\S]*?<\/p>/) || [''])[0] + '</div>' +
      '<div class="hc-flacon">' + brosse(hero, 'hc-ph', 'Un chien tout propre, le poil brillant', '(max-width: 760px) 80vw, 30vw', { prio: true, ill: ill }) + '</div>' +
      '<div class="hc-d"><p class="h-titre h-titre2 monte" aria-hidden="true"><span class="l2">' + titre(titreHero[1]) + '</span></p>' + heroSuite.replace(/^<p class="h-sous[\s\S]*?<\/p>/, '') + '</div></section>';
  } else {
    heroH = '<section class="hero hero-a"><div class="ha-t">' + heroTexte + heroSuite + '</div>' +
      '<div class="ha-bain">' + brosse(hero, 'ha-ph', 'Un chien tout propre, le poil brillant', '(max-width: 760px) 100vw, 50vw', { prio: true, ill: ill }) + '</div></section>';
  }

  // le manifeste, avec des photos dans le texte
  var manif = '<section class="manif"><p class="manif-t lit">' +
    titre('Ici, on prend *le* *temps*.') + ' <span class="pil">' + img(PH.m1, '', '12vw') + '</span> ' +
    titre('Un animal à la fois, de l’eau tiède, des gestes lents,') + ' <span class="pil rond">' + img(PH.m2, '', '12vw') + '</span> ' +
    titre('et il repart *léger*.') + '</p>' +
    '<p class="manif-s monte">' + t('Le toilettage, c’est de l’hygiène et du confort avant d’être de la beauté : une peau saine, un poil qui respire, des griffes qui ne gênent plus. Le brillant vient en plus.') + '</p></section>';

  // les pelages : nuancier rond qui mène à la carte
  var nuancier = '<section class="nuance fond2">' + vague('v-haut') + '<div class="cont"><div class="nu-t"><p class="sur monte">La carte des soins</p><h2 class="h2 monte">' + titre('Quel pelage *a-t-il* ?') + '</h2>' +
    '<p class="monte">' + t('Chaque poil a son soin. Touchez le sien : la carte vous dit ce qui lui convient, le rythme des visites et le temps qu’il faut.') + '</p></div>' +
    '<ul class="nu-l n' + POIL_ORDRE.length + '">' + POIL_ORDRE.map(function (k, i) {
      return '<li class="monte" style="--r:' + i + '"><a href="#carte" data-page="carte" data-poil="' + k + '" class="nu-a"><span class="nu-r">' + img(PH['p-' + k], '', '(max-width: 760px) 40vw, 14vw') + '<i class="reflet" aria-hidden="true"></i></span><b>' + t(POILS[k].n) + '</b><span>' + t(POILS[k].ex.split(', ').slice(0, 2).join(', ')) + '</span></a></li>';
    }).join('') + '</ul></div></section>';

  // les photos du prospect
  var galerie = '';
  if (P.length) {
    var nb = P.length;
    galerie = '<section class="galerie"><div class="cont"><p class="sur monte">' + t('Chez ' + nom) + '</p><h2 class="h2 monte">' + titre(nb > 1 ? 'Ils sont *passés* *par* *ici*.' : 'Il est *passé* *par* *ici*.') + '</h2>' +
      '<div class="gal n' + Math.min(nb, 6) + '">' + P.map(function (p, i) {
        return photo(p.f, 'gal-' + (p.h > p.l * 1.1 ? 'haut' : p.l > p.h * 1.25 ? 'large' : 'carre'), 'Une photo de ' + nom, '(max-width: 760px) 50vw, 25vw');
      }).join('') + '</div></div></section>';
  }

  // la saison du mois
  var sai = SAISONS[AUJ.getMonth()];
  var saison = '<section class="saison"><div class="cont sa-g"><div class="sa-ph">' + photo(PH.saison, 'arche', 'Un chien au calme après son bain', '(max-width: 760px) 90vw, 34vw', { ill: true }) + '</div>' +
    '<div class="sa-t"><p class="sur monte">' + t('En ' + MOIS[AUJ.getMonth()]) + '</p><h2 class="h2 monte">' + titre(sai[0]) + '</h2><p class="monte">' + t(sai[1]) + '</p>' +
    '<p class="sa-j monte"><span>' + t('Aujourd’hui, ' + jourLong(AUJ)) + '</span></p><a class="bt bt-plein monte" href="#rendez-vous" data-page="rendez-vous">Réserver un moment</a></div></div></section>';

  var accueil = heroH + manif + nuancier + galerie + saison;

  /* ================= LE RITUEL ================= */
  var ritTete = '<section class="ptete"><div class="cont pt-g"><div><p class="sur monte">Le rituel</p><h1 class="h1 monte">' + titre('Cinq soins, *dans* *l’ordre*.') + '</h1></div>' +
    '<p class="pt-p monte">' + t('Un toilettage n’est pas une course. Chaque soin a son temps et sa raison d’être, comme à la carte d’un spa. Touchez un soin pour l’ouvrir.') + '</p></div></section>';
  var arches = '<section class="arches-z"><div class="cont"><div class="arches" role="tablist" aria-label="Les cinq soins du rituel">' + RITUEL.map(function (r, i) {
    return '<div class="soin' + (i ? '' : ' ouverte') + '" data-i="' + i + '">' +
      '<button type="button" class="ar-b" role="tab" aria-selected="' + (i ? 'false' : 'true') + '" aria-controls="ar-' + r.k + '" id="arb-' + r.k + '"><span class="ar-r">' + r.r + '</span><span class="ar-n">' + t(r.n) + '</span></button>' +
      '<div class="ar-ph">' + img(PH['r-' + r.k], r.n, '(max-width: 760px) 90vw, 40vw') + '</div>' +
      '<div class="ar-c" role="tabpanel" id="ar-' + r.k + '" aria-labelledby="arb-' + r.k + '"><p class="ar-num">' + t('Soin ' + r.r + ', environ ' + r.d) + '</p><h2>' + titre(r.n) + '</h2><p>' + t(r.p) + '</p>' +
      '<ul class="ar-avec">' + r.avec.map(function (a) { return '<li>' + t(a) + '</li>'; }).join('') + '</ul><p class="ar-ap"><b>' + t('Ce que ça lui apporte') + '</b> ' + t(r.apporte) + '</p></div></div>';
  }).join('') + '</div><p class="mention">' + t('Durées indicatives, selon sa taille et son poil. Photos d’illustration.') + '</p></div></section>';
  var flacons = '<section class="flacons fond2">' + vague('v-haut') + '<div class="cont fl-g"><div class="fl-t"><p class="sur monte">Dans les flacons</p><h2 class="h2 monte">' + titre('Des soins *doux*, choisis pour lui.') + '</h2>' +
    '<p class="monte">' + t('La peau d’un chien n’a pas l’acidité de la nôtre : ses shampooings non plus. Poil blanc, poil noir, peau sensible, chiot : chacun le sien.') + '</p>' +
    '<p class="monte">' + emp('Ici, les produits que vous utilisez et pourquoi vous les aimez', true) + '</p></div>' +
    '<div class="fl-l">' + [['Shampooing', 'Votre shampooing doux'], ['Soin', 'Votre soin démêlant'], ['Brume', 'Votre brume de finition']].map(function (f, i) {
      return '<div class="flacon monte f' + (i + 1) + '" style="--r:' + i + '"><span class="fl-bouchon" aria-hidden="true"></span><span class="fl-corps"><span class="fl-eau" aria-hidden="true"></span><span class="fl-et"><b>' + t(f[0]) + '</b><span>' + t(f[1]) + '</span></span></span></div>';
    }).join('') + '</div></div></section>';
  var apres = '<section class="apres"><div class="cont ap-g"><div class="ap-ph">' + photo(PH.apres, 'large', 'Un chien qui se repose, tout propre', '(max-width: 760px) 92vw, 50vw', { ill: true }) + '</div>' +
    '<div class="ap-t"><p class="sur monte">Et après ?</p><h2 class="h2 monte">' + titre('Il rentre *léger*, il dort *bien*.') + '</h2>' +
    '<ul class="conseils">' + [['Brossez-le entre deux', 'Cinq minutes, deux fois par semaine : les nœuds n’ont pas le temps de se former.'],
      ['Son shampooing, pas le vôtre', 'Si vous le lavez à la maison, avec un produit pour chien, et toujours brossé avant.'],
      ['Au bon rythme', 'Revenir au bon moment, c’est un soin plus court et plus doux pour lui.']].map(function (c, i) {
      return '<li class="monte" style="--r:' + i + '"><b>' + t(c[0]) + '</b><span>' + t(c[1]) + '</span></li>';
    }).join('') + '</ul></div></div></section>';
  var rituel = ritTete + arches + flacons + apres;

  /* ================= LA CARTE DES SOINS ================= */
  var carteTete = '<section class="ptete"><div class="cont pt-g"><div><p class="sur monte">La carte des soins</p><h1 class="h1 monte">' + titre('Selon *son* *pelage*.') + '</h1></div>' +
    '<p class="pt-p monte">' + t('Choisissez son poil et sa taille : la carte se compose pour lui. Ce choix vous suit jusqu’à la demande de rendez-vous.') + '</p></div></section>';
  var choixPoil = '<div class="cp-poils" role="radiogroup" aria-label="Son pelage">' + POIL_ORDRE.map(function (k) {
    return '<button type="button" role="radio" class="cp-p" data-poil="' + k + '" aria-checked="false"><span class="cp-r">' + img(PH['p-' + k], '', '120px') + '<i class="reflet" aria-hidden="true"></i></span><b>' + t(POILS[k].n) + '</b></button>';
  }).join('') + '</div>';
  var choixTaille = '<div class="cp-tailles" role="radiogroup" aria-label="Sa taille">' + Object.keys(TAILLES).map(function (k) {
    return '<button type="button" role="radio" class="cp-t" data-taille="' + k + '" aria-checked="false"><b>' + t(TAILLES[k][0]) + '</b><span>' + t(TAILLES[k][1]) + '</span></button>';
  }).join('') + '</div>';
  var carteZ = '<section class="cp"><div class="cont"><div class="cp-choix"><p class="cp-q">' + t('Son pelage') + '</p>' + choixPoil + '<p class="cp-q cp-qt">' + t('Sa taille') + '</p>' + choixTaille + '</div>' +
    '<div class="cp-res"><div class="cp-ph"><div class="cp-ph-i"></div><span class="cp-rideau" aria-hidden="true"></span></div>' +
    '<article class="cp-fiche" aria-live="polite"><p class="cp-sur"></p><h2 class="cp-soin"></h2><p class="cp-ex"></p><p class="cp-desc"></p>' +
    '<ol class="cp-gestes"></ol><dl class="cp-info"><div><dt>Le rythme</dt><dd class="cp-ry"></dd></div><div><dt>La durée</dt><dd class="cp-du"></dd></div><div><dt>Le tarif</dt><dd>' + emp('Ici, votre tarif') + '</dd></div></dl>' +
    '<a class="bt bt-plein cp-go" href="#rendez-vous" data-page="rendez-vous">Choisir ce soin ' + I.fleche + '</a></article></div></div></section>';
  var alacarte = '<section class="alc fond2">' + vague('v-haut') + '<div class="cont alc-g"><div class="alc-t"><p class="sur monte">À la carte</p><h2 class="h2 monte">' + titre('Les *petits* soins.') + '</h2>' +
    '<p class="monte">' + t('Avec le rituel, ou seuls, entre deux visites.') + '</p><div class="alc-ph">' + photo(PH.outils, 'capsule', 'Peignes et ciseaux de toilettage', '(max-width: 760px) 70vw, 22vw', { ill: true }) + '</div></div>' +
    '<ul class="alc-l">' + CARTE.map(function (c, i) {
      return '<li class="monte" style="--r:' + (i % 4) + '"><div><h3>' + titre(c[0]) + '</h3><p>' + t(c[1]) + '</p></div>' + emp('Ici, votre tarif') + '</li>';
    }).join('') + '</ul></div></section>';
  var carte = carteTete + carteZ + alacarte;

  /* ================= LE LIEU ================= */
  var LT = LIEU_T[lieu] || LIEU_T[''];
  var liste = lieu === 'salon' || !lieu ? communes : [ville].concat(communes);
  var lieuPh = pro(3) || pro(1) || pro(0) || PH.lieu;
  var lieuTete = '<section class="ptete lieu-t"><div class="cont lt-g"><div class="lt-t"><p class="sur monte">' + t(LT[0]) + '</p><h1 class="h1 monte">' + titre(LT[1]) + '</h1>' +
    '<p class="monte">' + t(LT[2]) + '</p>' +
    (liste.length ? '<p class="com-t monte">' + t(LT[4]) + '</p><ul class="communes">' + liste.map(function (c, i) { return '<li class="monte" style="--r:' + i + '">' + t(c) + '</li>'; }).join('') + '</ul>' : '') +
    '<p class="monte">' + emp(LT[3]) + '</p></div>' +
    '<div class="lt-ph">' + photo(lieuPh, 'arche', lieu === 'camion' ? 'Le camion de toilettage' : 'Le lieu du toilettage', '(max-width: 760px) 92vw, 42vw', { ill: true }) +
    (lieu === 'camion' && !P.length ? '<p class="mention">' + t('Ici, une photo de votre camion.') + '</p>' : '') + '</div></div></section>';
  var signe = (prenom ? prenom + ', ' : '') + met + (ville ? ' à ' + ville : '') + (F.creation ? ', depuis ' + F.creation : '');
  var qui = '<section class="qui fond2">' + vague('v-haut') + '<div class="cont qui-g"><div class="qui-ph"><div class="portrait">' + (pro(4) || pro(2) ? img(pro(4) || pro(2), 'Une photo de ' + nom, '30vw') : '<span class="portrait-v">' + img(PH.m1, '', '30vw') + emp('Ici, votre portrait') + '</span>') + '</div></div>' +
    '<div class="qui-t"><p class="sur monte">Entre de bonnes mains</p><h2 class="h2 monte">' + titre(prenom ? 'Je m’appelle *' + prenom + '*.' : 'Qui prend *soin* *de* *lui* ?') + '</h2>' +
    (F.description ? '<blockquote class="monte"><p>' + t('« ' + F.description + ' »') + '</p><footer>' + t(signe) + '</footer></blockquote>'
      : '<p class="monte">' + t('On confie un membre de la famille : on aime savoir à qui. Cette page est faite pour ça.') + '</p><p class="monte">' + emp('Ici, quelques lignes sur vous : pourquoi ce métier, votre formation, vos propres animaux.', true) + '</p>') +
    '<ul class="icis monte"><li>' + emp('Ici, votre parcours') + '</li>' + (F.creation ? '' : '<li>' + emp('Ici, depuis quand') + '</li>') + '<li>' + emp('Ici, ce qui vous distingue') + '</li></ul></div></div></section>';
  var faq = '<section class="faq"><div class="cont faq-g"><div class="faq-t"><p class="sur monte">Avant de venir</p><h2 class="h2 monte">' + titre('Vos *questions*.') + '</h2>' +
    '<div class="faq-ph monte">' + photo(PH.faq, 'rond', 'Un animal dans sa serviette', '(max-width: 760px) 50vw, 18vw', { fixe: true }) + '</div></div>' +
    '<div class="qs">' + FAQ.map(function (x, i) {
      return '<div class="q monte' + (i ? '' : ' ouverte') + '" style="--r:' + (i % 3) + '"><h3><button type="button" aria-expanded="' + (i ? 'false' : 'true') + '" aria-controls="qr' + i + '" id="qb' + i + '"><span>' + t(x[0]) + '</span><i aria-hidden="true">' + I.plus + '</i></button></h3>' +
        '<div class="qr" id="qr' + i + '" role="region" aria-labelledby="qb' + i + '"><div><p>' + t(x[1]) + '</p></div></div></div>';
    }).join('') + '</div></div></section>';
  var lieuP = lieuTete + qui + faq;

  /* ================= LE RENDEZ-VOUS ================= */
  function puce(groupe, val, label, type) {
    return '<label class="pc"><input type="' + (type || 'radio') + '" name="' + groupe + '" value="' + val + '"><span>' + t(label) + '</span></label>';
  }
  var rdvTete = '<section class="ptete"><div class="cont pt-g"><div><p class="sur monte">Le rendez-vous</p><h1 class="h1 monte">' + titre('Un moment *pour* *lui*.') + '</h1></div>' +
    '<p class="pt-p monte">' + t('Composez votre demande : elle s’écrit à droite, comme une carte de rendez-vous, puis part par SMS ou par mail depuis votre téléphone. Vous la relisez avant de l’envoyer.') + '</p></div></section>';
  var form = '<form class="rdv-f" novalidate autocomplete="off">' +
    '<fieldset><legend>' + t('Qui vient ?') + '</legend><div class="pcs">' + ANIMAUX.map(function (a) { return puce('animal', a[0], a[1]); }).join('') + '</div>' +
    '<div class="champs"><label class="ch"><span>' + t('Son nom') + '</span><input type="text" name="nom" maxlength="30" placeholder="Biscotte"></label>' +
    '<label class="ch"><span>' + t('Sa race, ou à quoi il ressemble') + '</span><input type="text" name="race" maxlength="50" placeholder="' + t(S.animal === 'chat' ? 'européen, poil long' : 'caniche, croisé...') + '"></label></div></fieldset>' +
    '<fieldset class="fs-taille"><legend>' + t('Sa taille') + '</legend><div class="pcs">' + Object.keys(TAILLES).map(function (k) { return puce('taille', k, TAILLES[k][0] + ', ' + TAILLES[k][1]); }).join('') + '</div></fieldset>' +
    '<fieldset><legend>' + t('Son pelage') + '</legend><div class="pcs">' + POIL_ORDRE.map(function (k) { return puce('poil', k, POILS[k].n); }).join('') + puce('poil', 'sais-pas', 'Je ne sais pas') + '</div></fieldset>' +
    '<fieldset><legend>' + t('Le soin souhaité') + '</legend><div class="pcs">' + SOINS_RDV.map(function (s) { return puce('soin', s[0], s[1]); }).join('') + '</div></fieldset>' +
    '<fieldset><legend>' + t('Quel jour ?') + '</legend><div class="champs"><label class="ch"><span>' + t('À partir du') + '</span><input type="date" name="date" min="' + iso(AUJ) + '"></label>' +
    '<div class="pcs pcs-m">' + puce('moment', 'matin', 'Le matin') + puce('moment', 'aprem', 'L’après-midi') + puce('moment', 'egal', 'Peu importe') + '</div></div></fieldset>' +
    '<fieldset><legend>' + t('Et vous ?') + '</legend><div class="champs"><label class="ch"><span>' + t('Votre prénom') + '</span><input type="text" name="qui" maxlength="40"></label>' +
    '<label class="ch ch-l"><span>' + t('Un mot (son caractère, ses nœuds, une peur...)') + '</span><textarea name="mot" rows="3" maxlength="400"></textarea></label></div></fieldset></form>';
  var envois = '<div class="envois">' + (MOB ? '<a class="bt bt-plein env-sms" href="#">' + I.sms + 'Envoyer par SMS</a>' : '') +
    (F.mail ? '<a class="bt ' + (MOB ? 'bt-creux' : 'bt-plein') + ' env-mail" href="#">' + I.mail + 'Par mail</a>' : '') +
    (MOB || FIX ? '<a class="bt bt-creux" href="tel:' + (MOB || FIX) + '">' + I.tel + 'Appeler</a>' : '') +
    '<button type="button" class="bt bt-creux env-copie">' + I.copie + '<span>Copier le texte</span></button></div>';
  var carteRdv = '<aside class="rdv-c"><div class="carton"><div class="ct-fond" aria-hidden="true">' + bulle('ct-b1') + bulle('ct-b2') + '</div>' +
    '<p class="ct-sur">' + t('Demande de rendez-vous') + '</p><p class="ct-nom"><span class="ct-n">Votre compagnon</span></p><p class="ct-pour">' + t('chez ' + nom) + '</p>' +
    '<dl class="ct-l"><div><dt>Qui</dt><dd class="ct-qui"></dd></div><div><dt>Pelage</dt><dd class="ct-poil"></dd></div><div><dt>Soin</dt><dd class="ct-soin"></dd></div><div><dt>Quand</dt><dd class="ct-quand"></dd></div></dl>' +
    '<p class="ct-suite"></p></div>' + envois +
    '<p class="rdv-note">' + t('Rien ne part tout seul : le message s’ouvre dans votre application, vous le relisez, et c’est vous qui l’envoyez. ' + (prenom || nom) + ' vous répond pour fixer l’heure.') + '</p>' +
    '<details class="rdv-txt"><summary>Voir le texte du message</summary><pre class="rdv-pre"></pre></details></aside>';
  var rdv = rdvTete + '<section class="rdv"><div class="cont rdv-g">' + form + carteRdv + '</div></section>';

  /* ================= LES PAGES ET LE PIED ================= */
  var contenu = { accueil: accueil, rituel: rituel, carte: carte, lieu: lieuP, 'rendez-vous': rdv };
  PAGES.forEach(function (p, i) {
    var suiv = PAGES[(i + 1) % PAGES.length];
    h.push('<div class="page" id="' + p[0] + '" data-page-id="' + p[0] + '"' + (i ? ' hidden' : '') + '>' + contenu[p[0]] +
      (i < PAGES.length - 1 ? '<a class="suite" href="#' + suiv[0] + '" data-page="' + suiv[0] + '"><span>' + t('Page suivante') + '</span><b>' + titre(suiv[1]) + '</b>' + I.fleche + '</a>' : '') + '</div>');
  });
  h.push('</main>');

  var credits = (F.credits || []).join(', ');
  h.push('<footer class="pied">' + vague('v-pied') + '<div class="pied-fond" aria-hidden="true">' + bulle('pb1') + bulle('pb2') + '</div><div class="cont pied-g">' +
    '<div class="pied-n"><p class="pied-nom">' + t(nom) + '</p><p class="pied-dev">' + titre('Il rentre *léger*.') + '</p>' +
    '<p>' + t(metier) + (ville ? ', ' + t(ville) : '') + '</p>' +
    '<p class="pied-c">' + (F.mobile ? '<a href="tel:' + MOB + '">' + e(F.mobile) + '</a>' : '') + (F.fixe ? '<a href="tel:' + FIX + '">' + e(F.fixe) + '</a>' : '') + (F.mail ? '<a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a>' : '') +
    (F.instagram ? '<a href="https://www.instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '') + (F.facebook ? '<a href="https://www.facebook.com/' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') + '</p></div>' +
    '<div class="pied-p"><p class="pied-tit">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page="' + p[0] + '">' + t(p[1]) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-p"><p class="pied-tit">' + t('Et autant d’autres que vous voulez') + '</p><ul class="pied-plus">' + PLUS_PAGES.map(function (p) { return '<li>' + t(p) + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="cont pied-bas"><p>' + t('Photos d’illustration, à remplacer par les vôtres') + (credits ? t(' : ' + credits + ' (Pexels).') : '.') + (P.length ? ' ' + t('Les photos de « Chez ' + nom + ' » sont les vôtres.') : '') + '</p>' +
    '<p>' + t('Durées données à titre indicatif. Les tarifs sont à compléter.') + (F.siret ? ' ' + t('SIRET ' + F.siret + '.') : '') + '</p></div>' +
    '<div class="bas-p"><div class="cont"><p>' + t('Cette maquette vous plaît ? Répondez simplement au message.') + '</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></div></footer>');

  // le rideau d'eau (changement de page) et l'ouverture
  var rb = ''; for (var ri = 0; ri < 6; ri++) rb += bulle('rb', '--x:' + Math.round(8 + ri * 16 + alea() * 8) + '%;--s:' + Math.round(40 + alea() * 90) + 'px;--d:' + (alea() * 0.4).toFixed(2) + 's');
  h.push('<div class="rideau" aria-hidden="true"><svg class="rd-v rd-haut" viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="M0 120V60C300 10 500 110 800 60S1300 10 1600 60 2100 110 2400 60V120Z"/></svg>' +
    '<div class="rd-corps"><span class="rd-filets"></span>' + rb + '<p class="rd-nom"></p></div>' +
    '<svg class="rd-v rd-bas" viewBox="0 0 2400 120" preserveAspectRatio="none"><path d="M0 0V60C300 110 500 10 800 60S1300 110 1600 60 2100 10 2400 60V0Z"/></svg></div>');
  // l'ouverture (07/12) : le site est d'abord sous l'eau du bain, puis le bain se vide et le laisse au sec
  if (H.classList.contains('ouverture-active')) h.push('<div class="ouv" aria-hidden="true"><div class="ouv-eau"></div><svg class="ouv-surf" preserveAspectRatio="none"><path class="ouv-halo"/><path class="ouv-fil"/></svg></div>');
  document.body.insertAdjacentHTML('afterbegin', h.join(''));

  /* =====================================================================================
     LE MOUVEMENT
     ===================================================================================== */
  var lenis = null;
  if (window.Lenis && !CALME) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true });
    var boucle = function (tm) { lenis.raf(tm); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  // l'en-tête se pose sur un fond nacré dès qu'on descend (aucune lecture de mise en page)
  var tete = $('.tete');
  var sentinelle = document.createElement('i'); sentinelle.className = 'sentinelle'; $('#haut').prepend(sentinelle);
  new IntersectionObserver(function (en) { tete.classList.toggle('posee', !en[0].isIntersecting); }).observe(sentinelle);

  // ce qui arrive avec le défilement
  var vus = new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vus.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  function observer(r) { $$('.monte, .emerge, .lit, .flacon', r).forEach(function (el) { vus.observe(el); }); }
  $$('.lit').forEach(function (l) { $$('.mot, .pil', l).forEach(function (m, i) { m.style.setProperty('--i', i); }); });
  // au doigt, l'invitation parle du doigt
  if (window.matchMedia && matchMedia('(hover: none)').matches) $$('.astuce').forEach(function (a) { a.lastChild.textContent = 'Passez le doigt sur son pelage'; });

  // les animations sans fin se mettent en pause hors de l'écran
  var actifs = new IntersectionObserver(function (en) { en.forEach(function (x) { x.target.classList.toggle('joue', x.isIntersecting); }); });
  $$('.pied, .flacons, .carton, .menu-tel, .hero, .fond2').forEach(function (el) { actifs.observe(el); });

  /* ---------- le pelage qui s'illumine sous la main ---------- */
  var PINCEAU = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.3, 'rgba(255,255,255,.7)'); g.addColorStop(0.65, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  })();
  function Brosse(box) {
    var im = $('img', box), cv = $('canvas', box), ctx = cv.getContext('2d');
    var mk = document.createElement('canvas'), mx = mk.getContext('2d');
    var sh = document.createElement('canvas'), sx = sh.getContext('2d');
    var mouvements = 0, W = 0, Hh = 0, dpr = 1, R = 60, pts = [], tourne = false, pret = false, der = null, rect = null, demoFaite = false;
    function preparer() {
      var r = box.getBoundingClientRect(); rect = r;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = Math.round(r.width * dpr); Hh = Math.round(r.height * dpr);
      if (!W || !Hh || !im.naturalWidth) return false;
      cv.width = mk.width = sh.width = W; cv.height = mk.height = sh.height = Hh;
      var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(W / iw, Hh / ih), dw = iw * s, dh = ih * s;
      var op = (getComputedStyle(im).objectPosition || '50% 50%').split(' ');
      var px = parseFloat(op[0]) / 100, py = parseFloat(op[1] || '50') / 100;
      if (isNaN(px)) px = 0.5; if (isNaN(py)) py = 0.5;
      // la version « brossée » : plus lumineuse, plus contrastée, plus saturée, avec un voile nacré
      var filtre = 'filter' in sx;
      if (filtre) sx.filter = 'brightness(0.99) contrast(1.16) saturate(1.4)';
      sx.drawImage(im, (W - dw) * px, (Hh - dh) * py, dw, dh);
      if (filtre) sx.filter = 'none';
      else { sx.globalCompositeOperation = 'overlay'; sx.globalAlpha = 0.35; sx.drawImage(sh, 0, 0); sx.globalAlpha = 1; }
      // un lustre nacré, plus fort en haut du pelage, comme la lumière d'une fenêtre
      var lu = sx.createLinearGradient(0, 0, W * 0.4, Hh);
      lu.addColorStop(0, 'rgba(255,255,255,.22)'); lu.addColorStop(0.55, 'rgba(255,255,255,.04)'); lu.addColorStop(1, 'rgba(255,255,255,0)');
      sx.globalCompositeOperation = 'soft-light'; sx.fillStyle = lu; sx.fillRect(0, 0, W, Hh);
      sx.globalCompositeOperation = 'source-over';
      R = Math.max(56, Math.min(W, Hh) * 0.16);
      pret = true; return true;
    }
    function trame(now) {
      mx.clearRect(0, 0, W, Hh);
      var vivants = [];
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i], a = 1 - (now - p.t) / 2600;
        if (a <= 0) continue;
        vivants.push(p);
        mx.globalAlpha = Math.min(1, a * 1.6);
        mx.drawImage(PINCEAU, p.x - R, p.y - R, R * 2, R * 2);
      }
      mx.globalAlpha = 1; pts = vivants;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, Hh);
      ctx.drawImage(sh, 0, 0);
      // le reflet qui glisse le long du poil
      var xx = ((now / 1700) % 1) * W * 1.8 - W * 0.4, bw = W * 0.22;
      var g = ctx.createLinearGradient(xx - bw, 0, xx + bw, Hh * 0.35);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalCompositeOperation = 'overlay'; ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(mk, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      if (pts.length) requestAnimationFrame(trame); else { tourne = false; ctx.clearRect(0, 0, W, Hh); }
    }
    function ajoute(x, y) {
      var now = performance.now();
      if (der) {
        var dx = x - der.x, dy = y - der.y, d = Math.sqrt(dx * dx + dy * dy), n = Math.floor(d / (R * 0.3));
        for (var i = 1; i <= n && i < 30; i++) pts.push({ x: der.x + dx * i / (n + 1), y: der.y + dy * i / (n + 1), t: now });
      }
      pts.push({ x: x, y: y, t: now }); der = { x: x, y: y };
      if (pts.length > 420) pts.splice(0, pts.length - 420);
      if (!tourne) { tourne = true; requestAnimationFrame(trame); }
    }
    box.addEventListener('pointerenter', function () { pret = false; der = null; });
    box.addEventListener('pointermove', function (ev) {
      if (!pret && !preparer()) return;
      ajoute((ev.clientX - rect.left) * dpr, (ev.clientY - rect.top) * dpr);
      if (++mouvements > 12) box.classList.add('brossee');
    });
    box.addEventListener('pointerleave', function () { der = null; });
    box.addEventListener('pointerdown', function () { pret = false; der = null; });
    // une démonstration : un coup de brosse traverse le pelage tout seul
    box.demo = function () {
      if (CALME || demoFaite) return; demoFaite = true;
      if (!preparer()) { demoFaite = false; return; }
      var t0 = performance.now(), duree = 1500; der = null;
      (function pas(now) {
        var k = Math.min(1, (now - t0) / duree);
        var x = W * (0.12 + 0.76 * k), y = Hh * (0.42 + 0.14 * Math.sin(k * Math.PI * 2));
        ajoute(x, y);
        if (k < 1) requestAnimationFrame(pas); else der = null;
      })(t0);
    };
    window.addEventListener('resize', function () { pret = false; });
  }
  var brosses = $$('[data-brosse]');
  brosses.forEach(function (b) { Brosse(b); });
  var demoObs = new IntersectionObserver(function (en) {
    en.forEach(function (x) {
      if (x.isIntersecting && !H.classList.contains('ouverture-active')) {
        var im = $('img', x.target);
        var go = function () { setTimeout(function () { x.target.demo && x.target.demo(); }, 500); };
        if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go, { once: true });
        demoObs.unobserve(x.target);
      }
    });
  }, { threshold: 0.5 });
  function lancerDemos() { brosses.forEach(function (b) { demoObs.observe(b); }); }

  /* ---------- les pages et le rideau d'eau ---------- */
  var rideau = $('.rideau'), courante = 'accueil', occupe = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.hidden = p.id !== id; });
    courante = id;
    $$('[data-page]').forEach(function (a) { if (a.closest('.menu, .menu-tel')) a.setAttribute('aria-current', a.getAttribute('data-page') === id ? 'page' : 'false'); });
    document.title = (id === 'accueil' ? '' : nomPage(id) + ', ') + (F.titre || nom);
    if (lenis) lenis.resize();
    if (id === 'carte') majCarte(true);
    if (id === 'rendez-vous') remplirForm();
  }
  function allerA(id, sansHist) {
    if (!document.getElementById(id) || !$('#' + id).classList.contains('page')) return;
    fermerMenu();
    if (!sansHist && location.hash !== '#' + id) { try { history.pushState(null, '', '#' + id); } catch (x) { } }
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (occupe) return;
    if (CALME) { montrer(id); enHaut(); return; }
    occupe = true;
    $('.rd-nom', rideau).innerHTML = titre(nomPage(id));
    rideau.classList.remove('sort'); void rideau.offsetWidth; rideau.classList.add('entre');
    setTimeout(function () {
      montrer(id); enHaut();
      rideau.classList.remove('entre'); rideau.classList.add('sort');
      setTimeout(function () { rideau.classList.remove('sort'); occupe = false; }, 950);
    }, 720);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-page]');
    if (!a) return;
    ev.preventDefault();
    if (a.hasAttribute('data-poil')) { S.poil = a.getAttribute('data-poil'); if (S.poil === 'chat') S.animal = 'chat'; else if (S.animal === 'chat') S.animal = 'chien'; }
    if (a.classList.contains('cp-go')) S.soin = 'rituel';
    allerA(a.getAttribute('data-page'));
  });
  window.addEventListener('popstate', function () { allerA((location.hash || '#accueil').slice(1), true); });

  // le menu du téléphone
  var burger = $('.burger'), menuTel = $('.menu-tel');
  function fermerMenu() { if (!menuTel.hidden) { menuTel.classList.remove('ouvert'); burger.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); setTimeout(function () { menuTel.hidden = true; }, 380); if (lenis) lenis.start(); } }
  burger.addEventListener('click', function () {
    if (menuTel.hidden) {
      menuTel.hidden = false; void menuTel.offsetWidth; menuTel.classList.add('ouvert'); burger.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); if (lenis) lenis.stop();
    } else fermerMenu();
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- le rituel : les arches ---------- */
  var arches = $$('.arches > .soin'), archeAuto = null, archeTouchee = false;
  function ouvrirArche(i, parMain) {
    arches.forEach(function (a, j) {
      a.classList.toggle('ouverte', j === i);
      $('.ar-b', a).setAttribute('aria-selected', j === i ? 'true' : 'false');
    });
    if (parMain) { archeTouchee = true; clearInterval(archeAuto); }
  }
  arches.forEach(function (a, i) {
    $('.ar-b', a).addEventListener('click', function () { ouvrirArche(i, true); });
    $('.ar-b', a).addEventListener('keydown', function (ev) {
      var k = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
      if (!k) return; ev.preventDefault(); var n = (i + k + arches.length) % arches.length; ouvrirArche(n, true); $('.ar-b', arches[n]).focus();
    });
  });
  // tant que personne n'y touche, les soins s'ouvrent l'un après l'autre (seulement à l'écran)
  if (!CALME && !FIXE && arches.length) {
    new IntersectionObserver(function (en) {
      clearInterval(archeAuto);
      if (en[0].isIntersecting && !archeTouchee) archeAuto = setInterval(function () {
        var i = arches.findIndex(function (a) { return a.classList.contains('ouverte'); });
        ouvrirArche((i + 1) % arches.length);
      }, 5200);
    }, { threshold: 0.4 }).observe($('.arches'));
  }

  /* ---------- la carte selon le pelage ---------- */
  function duree(mn) { var hh = Math.floor(mn / 60), m = mn % 60; return hh ? hh + ' h' + (m ? ' ' + m : '') : m + ' min'; }
  var cpPh = $('.cp-ph-i'), cpRid = $('.cp-rideau'), dernierPoil = null;
  function majCarte(sansAnim) {
    if (!POILS[S.poil]) S.poil = POIL_ORDRE[1];
    var p = POILS[S.poil], k = S.poil;
    $$('.cp-p').forEach(function (b) { var on = b.getAttribute('data-poil') === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    $$('.cp-t').forEach(function (b) { var on = b.getAttribute('data-taille') === S.taille; b.classList.toggle('on', on); b.setAttribute('aria-checked', on ? 'true' : 'false'); });
    $('.cp-tailles').classList.toggle('cache', k === 'chat'); $('.cp-qt').classList.toggle('cache', k === 'chat');
    $('.cp-sur').textContent = p.n + (k === 'chat' ? '' : ', ' + TAILLES[S.taille][0].toLowerCase() + ' gabarit');
    $('.cp-soin').innerHTML = titre(p.soin);
    $('.cp-ex').innerHTML = t('Pour : ' + p.ex + '.');
    $('.cp-desc').innerHTML = t(p.p);
    $('.cp-gestes').innerHTML = RITUEL.map(function (r, i) {
      var g = p.g[i], oui = !!g;
      return '<li class="' + (oui ? 'oui' : 'non') + '" style="--r:' + i + '"><i aria-hidden="true">' + (oui ? I.ok : I.non) + '</i><b>' + t(r.n) + '</b><span>' + t(g === 1 ? 'Compris' : g ? g : (p.sans || 'Pas pour lui')) + '</span></li>';
    }).join('');
    $('.cp-ry').innerHTML = t(p.rythme);
    var mn = p.fixe ? p.fixe : [TAILLES[S.taille][2] + p.plus - 15, TAILLES[S.taille][2] + p.plus + 15];
    $('.cp-du').innerHTML = t('Entre ' + duree(Math.max(45, mn[0])) + ' et ' + duree(mn[1]) + ', à titre indicatif');
    // la photo change derrière un rideau d'eau
    if (dernierPoil !== k) {
      var nouvelle = '<figure class="ph cp-f">' + img(PH['p-' + k], p.n, '(max-width: 760px) 92vw, 40vw') + '<figcaption class="ill">Photo d’illustration</figcaption></figure>';
      if (sansAnim || CALME || dernierPoil === null) cpPh.innerHTML = nouvelle;
      else {
        cpRid.classList.remove('passe'); void cpRid.offsetWidth; cpRid.classList.add('passe');
        setTimeout(function () { cpPh.innerHTML = nouvelle; }, 380);
      }
      dernierPoil = k;
      var f = $('.cp-fiche'); f.classList.remove('neuve'); void f.offsetWidth; f.classList.add('neuve');
    }
  }
  $$('.cp-p').forEach(function (b) { b.addEventListener('click', function () { S.poil = b.getAttribute('data-poil'); if (S.poil === 'chat') S.animal = 'chat'; else if (S.animal === 'chat') S.animal = 'chien'; majCarte(); }); });
  $$('.cp-t').forEach(function (b) { b.addEventListener('click', function () { S.taille = b.getAttribute('data-taille'); majCarte(); }); });
  // flèches du clavier dans les groupes de choix
  $$('[role="radiogroup"]').forEach(function (g) {
    g.addEventListener('keydown', function (ev) {
      var k = ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : ev.key === 'ArrowLeft' || ev.key === 'ArrowUp' ? -1 : 0;
      if (!k) return; var bs = $$('[role="radio"]', g).filter(function (b) { return !b.closest('.cache'); }), i = bs.indexOf(document.activeElement);
      if (i < 0) return; ev.preventDefault(); var n = bs[(i + k + bs.length) % bs.length]; n.focus(); n.click();
    });
  });
  majCarte(true);

  /* ---------- les questions ---------- */
  $$('.q h3 button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.closest('.q'), ouvre = !q.classList.contains('ouverte');
      q.classList.toggle('ouverte', ouvre); b.setAttribute('aria-expanded', ouvre ? 'true' : 'false');
      setTimeout(function () { if (lenis) lenis.resize(); }, 500);
    });
  });

  /* ---------- le rendez-vous ---------- */
  var fm = $('.rdv-f');
  function val(n) { var x = fm.querySelector('[name="' + n + '"]:checked'); return x ? x.value : ''; }
  function remplirForm() {
    [['animal', S.animal], ['taille', S.taille], ['poil', S.poil], ['soin', S.soin], ['moment', S.moment]].forEach(function (c) {
      var x = fm.querySelector('[name="' + c[0] + '"][value="' + c[1] + '"]'); if (x) x.checked = true;
    });
    majRdv();
  }
  function lib(liste, v) { for (var i = 0; i < liste.length; i++) if (liste[i][0] === v) return liste[i][1]; return ''; }
  function message() {
    var n = S.nom.trim(), an = lib(ANIMAUX, S.animal).replace(/^Un /, '').replace(/^un /, '');
    var qui = (n ? n + ' (' + an : 'mon ' + an + ' (') + (S.race ? ', ' + S.race : '') + (S.animal !== 'chat' && S.animal !== 'nac' ? ', ' + TAILLES[S.taille][0].toLowerCase() + ' gabarit' : '') +
      (POILS[S.poil] ? ', ' + POILS[S.poil].n.toLowerCase() : '') + ')';
    var quand = S.date ? 'à partir du ' + jourLong(new Date(S.date + 'T12:00:00')) : 'dès que possible';
    if (S.moment === 'matin') quand += ', plutôt le matin'; else if (S.moment === 'aprem') quand += ', plutôt l’après-midi';
    var m = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je souhaiterais un rendez-vous pour ' + qui + ' : ' + lib(SOINS_RDV, S.soin).toLowerCase() + ', ' + quand + '.';
    if (S.mot.trim()) m += ' ' + S.mot.trim();
    if (S.qui.trim()) m += ' ' + S.qui.trim() + '.';
    return m + ' Merci !';
  }
  function majRdv() {
    S.animal = val('animal') || S.animal; S.taille = val('taille') || S.taille; S.poil = val('poil') || S.poil; S.soin = val('soin') || S.soin; S.moment = val('moment');
    S.nom = fm.nom.value; S.race = fm.race.value; S.date = fm.date.value; S.qui = fm.qui.value; S.mot = fm.mot.value;
    var petit = S.animal === 'chat' || S.animal === 'nac';
    $('.fs-taille').classList.toggle('cache', petit);
    var n = S.nom.trim();
    $('.ct-n').textContent = n || { chien: 'Votre chien', chiot: 'Votre chiot', chat: 'Votre chat', nac: 'Votre compagnon' }[S.animal] || 'Votre compagnon';
    $('.ct-nom').classList.toggle('vide', !n);
    $('.ct-qui').textContent = lib(ANIMAUX, S.animal) + (S.race ? ', ' + S.race : '') + (petit ? '' : ', ' + TAILLES[S.taille][0].toLowerCase());
    $('.ct-poil').textContent = POILS[S.poil] ? POILS[S.poil].n : 'À voir ensemble';
    $('.ct-soin').textContent = lib(SOINS_RDV, S.soin);
    var d = S.date ? new Date(S.date + 'T12:00:00') : null;
    $('.ct-quand').textContent = (d ? 'À partir du ' + jourLong(d) : 'Dès que possible') + (S.moment === 'matin' ? ', le matin' : S.moment === 'aprem' ? ', l’après-midi' : '');
    var sem = (POILS[S.poil] || POILS.long).sem, base = d || AUJ;
    $('.ct-suite').innerHTML = t('Et ensuite ? Pour ' + (POILS[S.poil] ? 'un ' + POILS[S.poil].n.toLowerCase() : 'garder un beau poil') + ', le soin suivant vers le ' + jourCourt(plusJours(base, sem[0] * 7)) + (sem[1] !== sem[0] ? ' ou le ' + jourCourt(plusJours(base, sem[1] * 7)) : '') + '.');
    var m = message();
    $('.rdv-pre').textContent = m;
    var sms = $('.env-sms'); if (sms) sms.href = 'sms:' + MOB + '?&body=' + encodeURIComponent(m);
    var ml = $('.env-mail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous' + (n ? ' pour ' + n : '')) + '&body=' + encodeURIComponent(m);
    var c = $('.carton'); c.classList.remove('bouge'); void c.offsetWidth; c.classList.add('bouge');
  }
  fm.addEventListener('input', majRdv); fm.addEventListener('change', majRdv);
  fm.addEventListener('submit', function (ev) { ev.preventDefault(); });
  $('.env-copie').addEventListener('click', function () {
    var m = message(), b = this;
    var fini = function () { $('span', b).textContent = 'Texte copié'; setTimeout(function () { $('span', b).textContent = 'Copier le texte'; }, 2200); };
    if (navigator.clipboard) navigator.clipboard.writeText(m).then(fini, fini); else fini();
  });
  remplirForm();

  /* ---------- le lancement ---------- */
  observer(document);
  var depart = (location.hash || '').slice(1);
  if (depart && $('#' + depart) && $('#' + depart).classList.contains('page')) montrer(depart); else montrer('accueil');
  try { history.scrollRestoration = 'manual'; } catch (x) { }
  enHaut(); setTimeout(enHaut, 60); window.addEventListener('load', function () { enHaut(); setTimeout(enHaut, 30); });
  /* ---------- l'ouverture : le bain se vide ----------
     Au chargement, tout l'accueil est déjà là, sous une eau claire teintée de la palette (flou, reflets) ; le niveau baisse au
     rythme du chargement, la surface ondule, et la page sort de l'eau par le haut : le titre, puis la photo. Quand tout est
     chargé, le reste de l'eau s'écoule par le bas et le site est au sec. Rien ne change de place. ?sansbonjour la saute. */
  var ouv = $('.ouv');
  if (ouv && H.classList.contains('ouverture-active')) {
    if (lenis) lenis.stop();
    var oEau = $('.ouv-eau', ouv), oSurf = $('.ouv-surf', ouv), oHalo = $('.ouv-halo', ouv), oFil = $('.ouv-fil', ouv);
    var oB = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var oSort = function (x) { x = oB(x); return 1 - Math.pow(1 - x, 2.2); };
    var oDeux = function (x) { x = oB(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; };
    lancerOuverture({
      el: ouv, duree: 1050, seuil: 0.15,
      images: $$('.page:not([hidden]) .hero img').slice(0, 3),
      rendu: function (a, b) {
        var W = innerWidth, Hh = innerHeight, N = 28;
        // le niveau : il baisse pendant le chargement (jusqu'aux deux tiers), puis l'eau s'écoule
        var niv = -0.04 * Hh + 0.66 * Hh * oSort(a) + (b > 0 ? (0.42 * Hh + 90) * oDeux(b) : 0);
        var ph = (a * 1.7 + b * 1.4) * Math.PI * 2, amp = Math.min(W, 900) * (0.012 + 0.012 * Math.sin(Math.PI * oB(a * 0.8 + b)));
        var pts = [], d = '';
        for (var i = 0; i <= N; i++) {
          var x = W * i / N, y = niv + amp * Math.sin(i / N * Math.PI * 2.2 + ph) + amp * 0.45 * Math.sin(i / N * Math.PI * 5.3 - ph * 1.3);
          pts.push(x.toFixed(1) + 'px ' + y.toFixed(1) + 'px');
          d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        oEau.style.clipPath = 'polygon(' + pts.join(',') + ',' + W + 'px ' + (Hh + 200) + 'px,0px ' + (Hh + 200) + 'px)';
        oSurf.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
        oHalo.setAttribute('d', d); oFil.setAttribute('d', d);
        oSurf.style.opacity = (niv > 2 ? 1 : 0) * (1 - oB((b - 0.8) / 0.2));
      },
      lance: function () { observer(document); },
      fin: function () { lancerDemos(); if (lenis) lenis.start(); }
    });
  } else lancerDemos();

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
