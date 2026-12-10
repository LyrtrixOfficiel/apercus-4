/* Soin animal, DA « La main » (Kazura, 05/12/2026). Monochrome éditorial : une monographie de photographe consacrée à une séance.
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique, s'ouvre aussi en file://.
   Le fil : regarder l'animal marcher (la planche contact et le crayon gras), poser la main, le laisser se reposer ; puis « Votre
   animal » (une phrase à composer, la réponse s'imprime) et la demande qui s'écrit comme une légende de tirage.
   Le réglage système « réduire les animations » n'est jamais lu (il est actif sur le PC de Mathéo) : mode calme seulement avec ?calme=1. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var CALME = H.classList.contains('calme');
  var Q = location.search;
  var FIXE = /[?&]fixe=1/.test(Q);
  var P = F.photos || [];
  var PH = F.ph || {};
  var DIM = F.dims || {};
  P.forEach(function (p) { DIM[p.f] = [p.l, p.h]; });

  /* ---------- outils ---------- */
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var v = function (m) { var x = (Q.match(new RegExp('[?&]' + m + '=([\\w-]+)')) || [])[1]; return x; };
  if (v('palette')) H.setAttribute('data-palette', v('palette'));
  if (v('polices')) H.setAttribute('data-polices', v('polices'));
  if (v('disposition')) { H.classList.remove('disp-a', 'disp-b', 'disp-c'); H.classList.add('disp-' + v('disposition')); }
  var DISP = (H.className.match(/disp-([abc])/) || [])[1] || 'a';
  var NUIT = H.getAttribute('data-palette') === 'chambre-noire';

  var PR = { osteo: 1, massage: 1, shiatsu: 1, communication: 1 }[F.pratique] ? F.pratique : 'osteo';
  var COM = PR === 'communication';
  var ESP = { cheval: { un: 'un cheval', mon: 'mon cheval', le: 'le cheval', les: 'les chevaux', Les: 'Les chevaux', court: 'Cheval' },
              chien: { un: 'un chien', mon: 'mon chien', le: 'le chien', les: 'les chiens', Les: 'Les chiens', court: 'Chien' },
              chat: { un: 'un chat', mon: 'mon chat', le: 'le chat', les: 'les chats', Les: 'Les chats', court: 'Chat' } };
  var LISTE = (F.animaux || []).filter(function (a) { return ESP[a]; });
  if (!LISTE.length) LISTE = ['cheval', 'chien', 'chat'];
  var AUTRES = (F.animaux || []).indexOf('autres') >= 0;
  var nom = F.nom || '', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Soin animal';
  var ou = F.dans ? ville + ' et ' + F.dans : ville + ' et autour';
  // où il se déplace : l'écurie et le pré seulement s'il y a des chevaux
  var LIEUX = LISTE.indexOf('cheval') >= 0 ? 'à l’écurie, au pré ou chez vous' : 'chez vous';
  var VIL = '<span style="white-space:nowrap">' + e(ville) + '</span>';
  var chiffres = function (s) { return String(s || '').replace(/[^0-9+]/g, ''); };
  var TEL = F.mobile || F.fixe || '', TELN = chiffres(F.mobile) || chiffres(F.fixe);
  var SMSN = chiffres(F.mobile);
  var ILL = 'Photo d’illustration';
  var nb = function (s) { return String(s).replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« '); };

  /* ---------- photos : des tirages ---------- */
  var PL = 0;
  function estPro(k) { return /^photos\//.test(k); }
  function src(k, petit) { return estPro(k) ? k : '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function img(k, alt, sizes, prio) {
    var d = DIM[k] || [1600, 1067];
    return '<img src="' + src(k) + '"' + (estPro(k) ? '' : ' srcset="' + src(k, 1) + ' 800w, ' + src(k) + ' 1600w"') + ' sizes="' + (sizes || '50vw') +
      '" width="' + d[0] + '" height="' + d[1] + '" alt="' + e(alt || '') + '"' + (prio ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  // o : { cls, alt, sizes, prio, leg (texte de légende), sansLeg, px (parallaxe) }
  function tirage(k, o) {
    if (!k) return '';
    o = o || {};
    var t = '<div class="tirage' + (o.px && !FIXE ? ' px' : '') + (o.cls ? ' ' + o.cls : '') + '"><span class="t-in">' + img(k, o.alt, o.sizes, o.prio) + '</span></div>';
    if (o.sansLeg) return t;
    var no = o.pl || 'Pl. ' + (++PL);
    return '<figure class="fig">' + t + '<figcaption class="legende"><span class="pl">' + no + '</span>' + (o.leg ? '<span>' + nb(o.leg) + '</span>' : '') +
      (estPro(k) ? '' : '<span class="ill">' + ILL + '</span>') + '</figcaption></figure>';
  }
  var proPris = {};
  function pro(defaut, forme) {
    for (var i = 0; i < P.length; i++) {
      if (proPris[i]) continue;
      if (forme === 'large' && P[i].l / P[i].h < 1.15) continue;
      if (forme === 'haute' && P[i].l / P[i].h > 1.05) continue;
      proPris[i] = 1; return P[i].f;
    }
    return defaut;
  }
  function restantes() { return P.filter(function (p, i) { return !proPris[i]; }); }
  // un titre découpé en mots qui montent l'un après l'autre
  function mots(t, extra) {
    // une liste de mots { m, em } ; un morceau collé au précédent (la ponctuation après </em>) rejoint son mot
    var liste = [], i = 0, fin = false;
    String(t).split(/(<em>.*?<\/em>)/).forEach(function (bout) {
      if (!bout) return;
      var em = /^<em>/.test(bout), tx = em ? bout.replace(/<\/?em>/g, '') : bout;
      var colle = !/^\s/.test(tx) && liste.length && !fin;
      fin = /\s$/.test(tx);
      tx.split(/\s+/).forEach(function (m, j) {
        if (!m) return;
        var html = em ? '<em class="acc">' + m + '</em>' : m;
        if (j === 0 && colle) liste[liste.length - 1].h += html; else liste.push({ h: html });
      });
    });
    return liste.map(function (w) { return '<span class="mot"><span style="--i:' + (i++ + (extra || 0)) + '">' + w.h + '</span></span>'; }).join(' ');
  }

  /* ---------- le sceau Kazura ---------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ---------- les mots du métier ---------- */
  var PRAT = {
    osteo: { qui: 'ostéopathe', geste: 'mes mains cherchent ce qui bouge moins bien', verbe: 'Je pose la main' },
    massage: { qui: 'masseur', geste: 'mes mains réchauffent et détendent', verbe: 'Je pose la main' },
    shiatsu: { qui: 'praticien en shiatsu', geste: 'mes mains pressent, lentement, au rythme de sa respiration', verbe: 'Je pose la main' },
    communication: { qui: 'praticienne en communication animale', geste: 'je l’écoute, sans rien lui demander', verbe: 'Je l’écoute' }
  }[PR];
  var PAGES = [
    { id: 'accueil', n: '', court: 'Couverture', titre: 'Couverture' },
    { id: 'regarder', n: 'I', court: 'Regarder', titre: 'Regarder' },
    { id: 'toucher', n: 'II', court: COM ? 'Écouter' : 'Toucher', titre: COM ? 'Écouter' : 'Toucher' },
    { id: 'repos', n: 'III', court: 'Le repos', titre: 'Laisser reposer' },
    { id: 'votre-animal', n: '', court: 'Votre animal', titre: 'Votre animal' },
    { id: 'rendez-vous', n: '', court: 'Rendez-vous', titre: 'Rendez-vous' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });

  // la planche contact : six vues par espèce (l'ordre suit generer.py)
  var VUES = {
    cheval: [
      ['Le pas', 'Je le fais marcher en main, sur un sol plat, à l’aller puis au retour. J’écoute le rythme : quatre temps réguliers, ou un pied qui s’attarde.', 'Un pas plus court d’un côté, un bruit de sabots qui change.'],
      ['La tête', 'Elle sert de balancier. Si elle monte ou plonge davantage d’un côté, quelque chose se compense ailleurs.', 'Il porte la tête de travers, il prend moins bien le mors d’un côté.'],
      ['L’encolure', 'Se plie-t-il autant à gauche qu’à droite quand il se retourne ? Va-t-il chercher l’herbe sans peine ?', 'Il tourne tout le corps pour regarder derrière lui.'],
      ['Le dos', 'Au pas, un dos qui travaille ondule doucement. Un dos raide reste plat, comme figé.', 'Il creuse le dos au sanglage, il se dérobe quand on monte.'],
      ['L’arrière-main', 'Vu de derrière, je regarde les hanches monter et descendre, et où les pieds se posent. C’est le moteur.', 'Il traîne un pied, il use un fer plus que l’autre.'],
      ['Au repos', 'Comment il se tient quand il ne fait rien : le poids sur un côté, un pied posé en pince, l’œil, les oreilles.', 'Il se couche moins, ou ne se roule plus.']
    ],
    chien: [
      ['La démarche', 'Je le regarde marcher puis trotter en laisse, en ligne droite, à l’aller et au retour.', 'Il saute moins dans la voiture, il hésite dans l’escalier.'],
      ['La tête', 'Il la porte basse, haute, un peu tournée : la tête dit beaucoup du cou et des épaules.', 'Il n’aime plus qu’on lui touche le cou, il tourne la tête pour manger.'],
      ['Le dos', 'La ligne du dos, de la nuque à la queue : souple, voûtée ou raide.', 'Il s’étire moins, ou bien plus souvent qu’avant.'],
      ['Les pattes', 'Comment il se pose, s’il reporte son poids, s’il se lèche toujours la même patte.', 'Il s’assoit de travers, une patte sur le côté.'],
      ['Couché', 'Comment il se couche et se relève : d’un coup, ou en plusieurs fois.', 'Il tourne longtemps avant de se coucher, il met du temps à se lever le matin.'],
      ['Le regard', 'Calme, inquiet, fuyant : il me dit s’il accepte qu’on s’approche, et à quel rythme.', 'Il est plus grognon, ou plus collant que d’habitude.']
    ],
    chat: [
      ['Il se déplace', 'Un chat se cache vite : je le regarde de loin, chez lui, avant de m’approcher. Sa démarche, ses sauts.', 'Il ne monte plus sur le lit, il hésite avant de sauter.'],
      ['La toilette', 'Un chat qui ne se lave plus le dos, ou se lèche toujours au même endroit, me montre une zone.', 'Son poil est terne sur le dos, en bataille par endroits.'],
      ['Les pattes', 'Comment il se pose, se gratte, fait ses griffes.', 'Il fait moins ses griffes, il se pose de côté.'],
      ['Couché', 'Ses positions préférées, en boule ou étalé, et celles qu’il ne prend plus.', 'Il dort toujours du même côté, ou change de cachette.'],
      ['Le regard', 'Les pupilles, les oreilles, les moustaches : il me dit quand m’arrêter.', 'Il se cache quand on arrive, il souffle.'],
      ['La queue', 'Portée haute, basse, battante : je la regarde du début à la fin de la séance.', 'Il n’aime plus qu’on le caresse au bas du dos.']
    ]
  };

  // le toucher : quatre doubles pages selon la pratique
  var ZONES = {
    osteo: [
      ['La nuque et l’encolure', 'Je commence là où il accepte la main. Je cherche les zones qui bougent moins bien, puis je redonne du mouvement par des gestes précis, sans force.', 'Il me sent, il me renifle. Je ne commence que quand il est d’accord.'],
      ['Le dos', 'Le long des vertèbres, de la nuque à la queue. Je mobilise doucement, et je laisse à chaque zone le temps de répondre.', 'Souvent, il baisse la tête et mâchonne : il se détend.'],
      ['Le bassin', 'C’est le moteur de l’animal. Je regarde comment il s’équilibre, et je relâche ce qui tire.', 'S’il se dérobe, je n’insiste pas : j’y reviens plus tard, plus doucement.'],
      ['Les membres', 'Les épaules, les hanches, puis les articulations une à une. C’est lui qui me montre jusqu’où aller.', 'Il bâille, il s’ébroue, il se secoue : la séance fait son chemin.']
    ],
    massage: [
      ['L’encolure', 'Des gestes lents pour réchauffer les muscles : l’effleurage d’abord, avec la main entière, pour qu’il s’habitue au contact.', 'Il me sent, il me renifle. Je ne commence que quand il est d’accord.'],
      ['Le dos', 'Le long du dos, des deux côtés, le pétrissage détend ce qui s’est raidi avec l’effort ou l’âge.', 'Souvent, il baisse la tête, soupire, ferme à moitié les yeux.'],
      ['Les cuisses', 'Les gros muscles de l’arrière-main, ceux qui travaillent le plus et se fatiguent en premier.', 'S’il se dérobe, je n’insiste pas : j’y reviens plus tard, plus doucement.'],
      ['Les étirements', 'Pour finir, des étirements doux, seulement jusqu’où il le propose, jamais plus loin.', 'Il bâille, il s’étire tout seul : c’est bon signe.']
    ],
    shiatsu: [
      ['La paume posée', 'La main posée à plat, longtemps : il sent la main avant tout. Puis le pouce, le long de lignes qui parcourent le corps, selon la tradition du shiatsu.', 'Il me sent, il me renifle. Je ne commence que quand il est d’accord.'],
      ['Le dos', 'Des pressions lentes, au rythme de sa respiration, de chaque côté de la colonne.', 'Sa respiration ralentit, ses paupières tombent.'],
      ['Les membres', 'Des étirements et des rotations très douces, une articulation après l’autre.', 'S’il se retire, je reviens au dos, et j’attends.'],
      ['Le calme', 'Je finis les mains posées, sans bouger. C’est souvent là qu’il se relâche le plus.', 'Il bâille, il soupire, il se couche parfois.']
    ],
    communication: [
      ['Le premier contact', 'Je m’installe près de lui, sans rien demander. Il vient, ou il reste à distance : les deux sont déjà une réponse.', 'Je respecte sa distance, toujours.'],
      ['Ce qu’il montre', 'Ses oreilles, sa respiration, ses yeux, sa posture : je note tout ce qu’il dit sans un bruit.', 'Un soupir, un regard qui se pose, une oreille qui tourne.'],
      ['Vos questions', 'Vous m’avez confié ce qui vous préoccupe : je le garde en tête, sans rien forcer.', 'S’il se détourne, j’attends ou je m’arrête.'],
      ['Ce que je vous rapporte', 'Mes impressions, avec honnêteté et sans promesse. À vous d’en garder ce qui vous parle.', 'Je vous écris tout, pour que vous puissiez y revenir.']
    ]
  }[PR];

  // votre animal
  var SIT = [
    { k: 'sport', mot: { cheval: 'fait de la compétition', chien: 'fait du sport', chat: 'est très actif' }, qui: { cheval: 'qui fait de la compétition', chien: 'sportif', chat: 'très actif' } },
    { k: 'age', mot: 'vieillit', qui: 'qui vieillit' },
    { k: 'chute', mot: 'a fait une chute', qui: 'après une chute' },
    { k: 'comportement', mot: 'a changé de comportement', qui: 'qui a changé de comportement' },
    { k: 'entretien', mot: 'va bien', qui: 'qui va bien : un simple entretien' }
  ];
  var SEANCE = {
    osteo: { sport: 'Je le regarde marcher, ou travailler si c’est possible, puis je cherche ce que l’effort a raidi : le dos, les épaules, le bassin. Le but : qu’il se sente libre dans son mouvement.',
      age: 'Des gestes encore plus doux, sans jamais le forcer. Je cherche à lui rendre du confort dans ses déplacements, à son rythme.',
      chute: 'Une fois le vétérinaire passé, je regarde comment il s’est réorganisé autour de la chute, et j’aide les zones qui compensent.',
      comportement: 'Une gêne peut changer un caractère. Si le vétérinaire n’a rien trouvé de son côté, je regarde s’il y a une zone qu’il protège.',
      entretien: 'Une séance de routine : je vérifie que tout bouge bien, et on fait le point ensemble sur sa vie, son travail, son âge.' },
    massage: { sport: 'Avant l’effort pour l’échauffer, ou après pour l’aider à récupérer : je travaille les gros muscles qui ont donné.',
      age: 'Un massage lent, qui réchauffe les muscles raides et lui apporte du confort.',
      chute: 'Avec l’accord du vétérinaire, des gestes doux autour des zones qui compensent, jamais sur ce qui fait mal.',
      comportement: 'Si le vétérinaire n’a rien trouvé, le massage peut l’aider à se détendre ; je regarde ce qu’il accepte.',
      entretien: 'Un moment de détente, et l’occasion de repérer une tension avant qu’elle ne s’installe.' },
    shiatsu: { sport: 'Des pressions qui accompagnent la préparation ou la récupération, au rythme de sa respiration.',
      age: 'Une séance très calme : beaucoup de mains posées, des étirements tout doux.',
      chute: 'Avec l’accord du vétérinaire, une séance douce autour de la zone, pour l’aider à retrouver son calme.',
      comportement: 'Si le vétérinaire n’a rien trouvé, le shiatsu lui offre un moment d’apaisement ; je regarde ce qu’il accepte.',
      entretien: 'Un temps de détente régulier, pour l’aider à garder son équilibre.' },
    communication: { sport: 'On parle de son travail, de ce qu’il aime ou n’aime pas : je vous rapporte ce que je perçois.',
      age: 'Un temps pour savoir comment il vit son âge, et ce qui lui ferait plaisir.',
      chute: 'Une fois le vétérinaire passé, un temps calme pour l’écouter après ce moment difficile.',
      comportement: 'Après l’avis du vétérinaire, j’écoute ce qu’il exprime sur ce qui a changé, sans promesse.',
      entretien: 'Un simple échange, pour mieux vous connaître l’un l’autre.' }
  }[PR];
  var DUREE = {
    osteo: { cheval: 'Une heure à une heure et demie sur place, en le regardant marcher.', chien: 'Une heure environ.', chat: 'Trente à quarante-cinq minutes, à son rythme.' },
    massage: { cheval: 'Une heure environ.', chien: 'Quarante-cinq minutes à une heure.', chat: 'Vingt à quarante minutes, s’il le veut bien.' },
    shiatsu: { cheval: 'Une heure environ.', chien: 'Quarante-cinq minutes à une heure.', chat: 'Une demi-heure environ.' },
    communication: { cheval: 'Une heure environ, sur place ou à distance.', chien: 'Une heure environ, sur place ou à distance.', chat: 'Une heure environ, sur place ou à distance.' }
  }[PR];
  var RYTHME = COM ? { sport: 'Une séance suffit souvent ; on peut se revoir si vous le souhaitez.', age: 'Une séance suffit souvent ; on peut se revoir si vous le souhaitez.', chute: 'Une séance, quand il est remis.', comportement: 'Une séance, puis on fait le point.', entretien: 'Quand vous le souhaitez.' } :
    { sport: 'Souvent avant la saison, puis selon son travail : on en parle ensemble.', age: 'Des séances plus rapprochées au début, puis espacées selon son confort.', chute: 'Une première séance quand le vétérinaire a donné son accord, puis on voit.', comportement: 'Une séance, puis on fait le point ensemble.', entretien: 'Une ou deux fois par an suffit souvent.' };
  var VETO = {
    sport: 'Si la baisse de forme est soudaine, s’il boite franchement ou refuse de travailler : montrez-le d’abord à votre vétérinaire.',
    age: 'Votre vétérinaire suit son âge. S’il maigrit, mange moins, boit beaucoup ou boite franchement, c’est lui d’abord.',
    chute: 'Après une chute, le vétérinaire passe toujours avant moi : plaie, gonflement, chaleur, boiterie ou douleur au toucher. Je viens ensuite, avec son accord.',
    comportement: 'Un changement de comportement peut venir d’une douleur ou d’une maladie : votre vétérinaire l’examine d’abord.',
    entretien: 'Rien de particulier : s’il va bien, on peut prévoir une séance directement. Ses vaccins et son suivi restent chez votre vétérinaire.'
  };
  var URG = { cheval: 'coliques, plaie qui saigne, pied qu’il ne pose plus, fièvre', chien: 'il vomit, ne mange plus, saigne, ne pose plus une patte', chat: 'il ne mange plus, vomit, se cache et ne bouge plus, n’urine plus' };
  var SPEC = { sport: 'les animaux de sport', loisir: 'les animaux de loisir', senior: 'les animaux âgés', jeune: 'les jeunes animaux', elevage: 'les élevages', agility: 'les chiens d’agility',
    retraite: 'les chevaux à la retraite', chirurgie: 'l’après-opération, avec l’accord du vétérinaire', distance: 'les séances à distance', refuge: 'les animaux de refuge', bovins: 'les bovins', nac: 'les petits animaux' };
  var POURQUI = {
    cheval: 'De sport, de loisir ou à la retraite, au pré ou au box. Je viens à l’écurie.',
    chien: 'Sportifs, jeunes ou vieux compagnons. Je viens chez vous, il reste sur son terrain.',
    chat: 'Chez lui, à son rythme, là où il se sent en sécurité.'
  };

  /* ---------- l'écriture de la page ---------- */
  var h = [];
  var met = metier.charAt(0).toLowerCase() + metier.slice(1);
  var un = LISTE[0], der = LISTE[LISTE.length - 1];
  function sexe() { return F.sexe || ''; }
  var avecQui = prenom ? prenom : 'moi';

  h.push('<div class="apercu"><p>' + nb('Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.') + '</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>');
  h.push('<header class="tete"><a class="marque" href="#accueil" data-p="accueil"><span class="m-nom">' + e(nom) + '</span><span class="m-met pc">' + e(metier) + ' · ' + e(ville) + '</span></a><nav class="menu" aria-label="Pages">' +
    PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '">' + (p.n ? '<b>' + p.n + '</b>' : '') + '<span class="tx">' + p.court + '</span></a>'; }).join('') + '</nav>' +
    (TELN ? '<a class="appel" href="tel:' + TELN + '">Appeler</a>' : '') + '<button class="som-btn" type="button" aria-expanded="false" aria-controls="feuille">Sommaire</button></header>');
  h.push('<main>');

  function folio(gauche, droite) { return '<div class="folio pc"><span>' + gauche + '</span><span>' + droite + '</span></div>'; }
  function chapitre(id, n, titre, chapo, k, leg) {
    return '<section class="chap"><div class="chap-txt"><div>' + folio(e(nom), 'Chapitre ' + n) + '<div class="chap-num monte">' + n + '</div></div><div><h1 class="chap-titre titre">' + mots(titre) + '</h1><p class="chapo monte" style="--d:400">' + nb(chapo) + '</p></div></div>' +
      '<div class="chap-photo">' + tirage(k, { leg: leg, prio: false, sizes: '(max-width: 960px) 100vw, 55vw' }) + '</div></section>';
  }

  /* ===== Couverture ===== */
  h.push('<section class="page" data-page="accueil" id="accueil" aria-label="Couverture">');
  var couvTxt = '<div class="couv-txt"><p class="couv-met pc">' + e(metier) + ' à <span class="acc" style="white-space:nowrap">' + e(ville) + '</span></p>' +
    '<h1 class="couv-nom titre">' + mots(e(nom)) + '</h1>' +
    '<div class="couv-bas"><p class="monte" style="--d:500">' + nb((COM ? 'Un temps d’écoute pour votre animal, ' : 'Je viens à lui, ') + LIEUX + ', à ' + VIL + (F.dans ? ' et ' + e(F.dans) : ' et autour') + '. <b>D’abord je le regarde, puis ' + PRAT.geste + '.</b>') + '</p>' +
    '<div class="couv-actions monte" style="--d:700"><a class="lien plein" href="#votre-animal" data-p="votre-animal">Votre animal <span class="fleche"></span></a>' + (TEL ? '<a class="lien" href="tel:' + TELN + '">' + e(TEL) + '</a>' : '') + '</div></div></div>';
  var couvPhoto;
  if (DISP === 'c') {
    var trio = (PH.trio || []).map(function (k, i) { return i === 0 ? pro(k, 'haute') : pro(k); });
    couvPhoto = '<div class="couv-photo">' + trio.map(function (k, i) { return tirage(k, { sansLeg: 1, prio: i === 0, sizes: '(max-width: 960px) 33vw, 17vw', alt: i === 0 ? 'Le regard d’un animal, en noir et blanc' : '' }); }).join('') + '</div>';
  } else {
    var kc = pro(PH.couv, DISP === 'b' ? 'large' : 'haute');
    couvPhoto = '<div class="couv-photo">' + tirage(kc, { sansLeg: 1, prio: 1, sizes: DISP === 'b' ? '100vw' : '(max-width: 960px) 100vw, 40vw', alt: 'Portrait d’un animal en noir et blanc' }) + '</div>';
  }
  var couvIll = (DISP === 'c' ? (PH.trio || []).some(function (k) { return !estPro(k); }) && !P.length : !P.length) ? '<span class="couv-ill pc">Photos d’illustration, à remplacer par les vôtres</span>' : '';
  h.push('<div class="couv">' + (DISP === 'b' ? couvPhoto + couvTxt : couvTxt + couvPhoto) + couvIll + '</div>');

  // le sommaire de la séance
  var SOM = [
    ['regarder', 'I', 'Regarder', COM ? 'Je l’observe d’abord.' : 'Il marche, je regarde.', 'Avant de poser la main, je le regarde bouger : le pas, la tête, le dos, les appuis.', PH.som && PH.som[0]],
    ['toucher', 'II', COM ? 'Écouter' : 'Toucher', COM ? 'Puis je l’écoute.' : 'Puis je pose la main.', COM ? 'Ce qu’il montre, sans un bruit : je vous le rapporte avec honnêteté.' : 'Des gestes ' + (PR === 'osteo' ? 'précis et doux' : 'lents') + ', là où il les accepte, au rythme qu’il propose.', PH.som && PH.som[1]],
    ['repos', 'III', 'Le repos', 'Et je le laisse se reposer.', 'Les heures qui suivent comptent autant que la séance : je vous dis quoi faire, et quoi surveiller.', PH.som && PH.som[2]],
    ['votre-animal', '', 'Votre animal', 'Et le vôtre ?', 'Dites-moi qui il est et ce qui se passe : je vous dis comment se déroulerait la séance.', PH.som && PH.som[3]]
  ];
  h.push('<div class="bloc">' + folio('La séance', 'Sommaire') + '<h2 class="h2 titre" style="max-width:15ch;margin-bottom:clamp(30px,4vw,60px)">' + mots('Une séance, <em>du regard</em> à la main.') + '</h2><div class="som">' +
    SOM.map(function (s, i) {
      var k = i === 1 ? pro(s[5]) : s[5];
      return '<a class="som-l monte" href="#' + s[0] + '" data-p="' + s[0] + '" style="--d:' + (i * 90) + '"><span class="n">' + (s[1] || '&rarr;') + '</span><h3 class="titre">' + s[2] + '</h3><p><b>' + nb(s[3]) + '</b>' + nb(s[4]) + '</p>' +
        tirage(k, { sansLeg: 1, sizes: '(max-width: 600px) 90vw, 20vw' }) + '</a>';
    }).join('') + '</div></div>');

  // pour qui
  var specs = (F.specialites || []).map(function (s) { return SPEC[s] || (s.charAt(0).toUpperCase() + s.slice(1)); });
  h.push('<div class="bloc serre">' + folio('Pour qui', LISTE.map(function (a) { return ESP[a].Les; }).join(', ') + (AUTRES ? ', et les autres' : '')) +
    '<h2 class="h2 titre">' + mots(LISTE.length > 1 ? 'Ceux que je <em>rencontre</em>.' : ESP[un].Les + ', <em>avant tout</em>.') + '</h2>' +
    '<div class="pourqui n' + LISTE.length + '">' + LISTE.map(function (a, i) {
      return '<div class="pq-un monte" style="--d:' + (i * 120) + '">' + tirage(pro(PH.esp && PH.esp[a]), { leg: ESP[a].Les, sizes: '(max-width: 960px) 100vw, 33vw' }) + '<h3 class="titre">' + ESP[a].Les + '</h3><p>' + nb(POURQUI[a]) + '</p></div>';
    }).join('') + (LISTE.length === 1 ? '<div class="pq-un monte" style="--d:150">' + tirage(PH.vues && PH.vues[un] && PH.vues[un][5], { leg: 'Au repos', sizes: '40vw' }) + '</div>' : '') + '</div>' +
    (specs.length || AUTRES ? '<div class="pq-plus"><span class="pc gris">Particulièrement</span><span class="it">' + e(specs.concat(AUTRES ? ['les autres animaux, sur demande'] : []).join(', ')) + '</span></div>' : '') + '</div>');

  // ses mots
  var kMots = pro(PH.mots);
  h.push('<div class="bloc serre">' + folio('En quelques mots', prenom ? e(prenom) : e(nom)) + '<div class="mots"><div>' +
    (F.description ? '<blockquote class="citation monte">' + nb(e(F.description)) + '</blockquote><p class="citation-sig pc">' + (prenom ? e(prenom) + ', ' : '') + e(met) + '</p>' :
      '<div class="attente monte"><p class="pc acc" style="margin-bottom:1rem">Emplacement</p><p class="titre">Ici, votre histoire.</p><p>' + nb('Comment vous êtes venue au métier, vos formations, les animaux de votre vie. Quelques lignes suffisent, avec vos mots : c’est souvent ce que vos clients lisent en premier.').replace('venue', sexe() === 'M' ? 'venu' : 'venue') + '</p></div>') +
    '</div>' + tirage(kMots, { leg: 'Les mains, avant les mots', sizes: '(max-width: 960px) 100vw, 36vw' }) + '</div></div>');

  // les photos du prospect qui restent : un cahier photo
  var reste = restantes();
  if (reste.length >= 2) {
    reste.forEach(function (p, i) { proPris[P.indexOf(p)] = 1; });
    h.push('<div class="bloc serre">' + folio('Cahier photo', reste.length + ' tirages') + '<h2 class="h2 titre">' + mots('Au fil des <em>séances</em>.') + '</h2><div class="cahier">' +
      reste.map(function (p) { return tirage(p.f, { sizes: '(max-width: 960px) 50vw, 40vw' }); }).join('') + '</div></div>');
  }

  // la tournée
  function tournee(titre) {
    var com = (F.communes || []).filter(function (c) { return c !== ville; });
    return '<div class="bloc">' + folio('La tournée', e(ville) + (F.dep ? ', ' + e(F.dep) : '')) + '<div class="tournee"><div><p class="pc gris">' + titre + '</p><h2 class="ville titre">' + mots(e(ville)) + '</h2>' +
      (com.length ? '<div class="communes pc">' + com.map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') + '</div>' :
        '<div class="communes pc"><span>Ici, les communes de votre tournée</span></div>') +
      (TEL ? '<a class="numero" href="tel:' + TELN + '">' + e(TEL).replace(/ /g, ' ') + '</a>' : '<p class="titre" style="font-size:2rem">Ici, votre numéro</p>') +
      '<p class="gris" style="margin-top:1.2rem;max-width:44ch">' + nb('Je me déplace ' + LIEUX + (F.dans ? ', ' + e(F.dans) : '') + '. Un message suffit : je vous rappelle.') + '</p></div>' +
      tirage(pro(PH.tournee, 'large'), { leg: 'En chemin', sizes: '(max-width: 960px) 100vw, 46vw' }) + '</div></div>';
  }
  h.push(tournee('Je me déplace autour de'));
  h.push('</section>');

  /* ===== I. Regarder ===== */
  h.push('<section class="page" data-page="regarder" id="regarder" aria-label="Regarder">');
  h.push(chapitre('regarder', 'I', COM ? 'D’abord, je <em>l’observe</em>.' : 'D’abord, je le regarde <em>marcher</em>.', COM ? 'Avant d’écouter, je regarde : comment il se tient, comment il vous suit, ce qu’il fait quand on ne lui demande rien.' :
    'Une séance ne commence pas par les mains. Elle commence au pas, sur un sol plat, et par les questions que je vous pose.', PH.chap || (PH.vues && PH.vues[un] && PH.vues[un][0]), 'Au pas, l’aller et le retour'));
  h.push('<div class="bloc serre">' + folio('La planche contact', 'Six vues') + '<div class="planche-zone"><div>' +
    '<h2 class="h3 titre" style="margin-bottom:.4em">' + mots('Ce que je <em>regarde</em>.') + '</h2><p class="gris" style="max-width:50ch">' + nb('Touchez une vue : comme sur une planche contact, je l’entoure au crayon et je vous dis ce qu’elle me montre.') + '</p>' +
    (LISTE.length > 1 ? '<div class="especes" role="group" aria-label="Choisir l’animal">' + LISTE.map(function (a, i) { return '<button type="button" data-esp="' + a + '" aria-pressed="' + (i === 0) + '">' + ESP[a].Les + '</button>'; }).join('') + '</div>' : '') +
    '<div class="planche"><div class="planche-grille"></div><svg class="crayon" aria-hidden="true"><path pathLength="1" d=""/></svg><div class="planche-bas"><span>' + e(nom) + '</span><span class="pl-no">Planche 1</span></div></div></div>' +
    '<div class="loupe" aria-live="polite"></div></div></div>');
  h.push('<div class="bloc serre"><div class="colonnes"><h2 class="titre monte">' + nb('Et je vous pose des questions.') + '</h2>' +
    '<p class="lettrine monte" style="--d:150">' + nb('Depuis quand ? Qu’est-ce qui a changé ? Son travail, ses habitudes, ses chutes, ce que le vétérinaire a déjà vu. Vous le connaissez mieux que personne : ce que vous me racontez guide la séance autant que ce que je vois.') + '</p>' +
    '<p class="monte gris" style="--d:300">' + nb('Si vous avez des comptes rendus ou des notes du vétérinaire, gardez-les à portée de main. Et si vous préférez, vous pouvez filmer votre animal au pas avant ma venue : c’est précieux.') + '</p></div>' +
    '<div class="pano">' + tirage(PH.pano, { leg: 'Un sol plat, de la place, et le temps', px: 1, sizes: '100vw' }) + '</div></div>');
  h.push('</section>');

  /* ===== II. Toucher ===== */
  h.push('<section class="page" data-page="toucher" id="toucher" aria-label="' + (COM ? 'Écouter' : 'Toucher') + '">');
  var kT = (PH.toucher || []).map(function (k) { return pro(k); });
  h.push(chapitre('toucher', 'II', COM ? 'Puis je <em>l’écoute</em>.' : 'Puis je pose <em>la main</em>.', COM ? 'Sans le toucher, ou à peine : je me pose près de lui et je laisse venir. Une séance d’écoute, honnête, sans promesse.' :
    'D’abord à plat, pour qu’il sente la main. Puis des gestes ' + (PR === 'osteo' ? 'précis et doux, jamais en force' : 'lents, toujours à son rythme') + '. C’est lui qui me dit jusqu’où aller.', kT[0], COM ? 'La présence, d’abord' : 'La main posée à plat'));
  ZONES.forEach(function (z, i) {
    var k = i === 0 ? (PH.vues && PH.vues[un] && PH.vues[un][2]) : kT[i];
    h.push('<article class="double">' + tirage(k, { leg: ['La main posée à plat', 'Le contact', 'À son rythme', 'Les mains, encore'][i], px: 1, sizes: '(max-width: 960px) 100vw, 55vw' }) +
      '<div><span class="zone-n">' + ['Premier temps', 'Deuxième temps', 'Troisième temps', 'Pour finir'][i] + '</span><h3 class="titre">' + mots(z[0]) + '</h3><p class="monte" style="--d:200;font-size:1.12rem">' + nb(z[1]) + '</p>' +
      '<div class="pendant monte" style="--d:350"><b class="pc">Pendant ce temps</b>' + nb(z[2]) + '</div></div></article>');
  });
  h.push('<div class="bloc serre" style="border-top:1px solid var(--filet)"><div class="colonnes"><h2 class="titre monte">' + nb(COM ? 'Ce que ce n’est pas.' : 'Ce que je ne fais pas.') + '</h2>' +
    '<p class="monte" style="--d:150">' + nb(COM ? 'La communication animale n’est pas un soin et ne remplace jamais un avis vétérinaire. Je vous rapporte des impressions, rien de plus, rien de moins.' :
      'Je ne remplace pas le vétérinaire : je ne prescris rien, je ne fais pas d’examen et je ne touche pas à ce qui fait mal. Je travaille à côté de lui, en complément.') + '</p>' +
    '<p class="monte gris" style="--d:300">' + nb('Si quelque chose m’inquiète pendant la séance, je m’arrête et je vous le dis : on appelle votre vétérinaire, et je reviens après.') + '</p></div></div>');
  h.push('</section>');

  /* ===== III. Le repos ===== */
  h.push('<section class="page" data-page="repos" id="repos" aria-label="Le repos">');
  var kR = PH.repos || [];
  h.push(chapitre('repos', 'III', 'Et je le laisse <em>se reposer</em>.', 'La séance ne s’arrête pas quand je range mes mains. Les heures qui suivent comptent autant : voici ce que vous verrez, et ce que je vous conseille.', pro(kR[0], 'large'), 'Le repos, juste après'));
  h.push('<div class="bloc serre">' + folio('Juste après', 'Ce que vous verrez') + '<ul class="signes">' +
    ['Il bâille.', 'Il s’ébroue, il se secoue.', 'Il boit longtemps.', 'Il dort <span class="acc">beaucoup</span>.'].map(function (t, i) { return '<li class="monte" style="--d:' + (i * 120) + '">' + nb(t) + '</li>'; }).join('') +
    '</ul><p class="gris monte" style="max-width:56ch;margin-top:1.6rem">' + nb('Tout cela est normal : il se relâche. Il peut aussi paraître un peu fatigué le soir même, ou au contraire très en forme.') + '</p>' +
    '<div class="repos-photos"><div class="grand">' + tirage(kR[1], { leg: 'Le repos', px: 1, sizes: '(max-width: 960px) 100vw, 65vw' }) + '</div><div class="petit">' + tirage(pro(kR[2]), { leg: 'Les appuis', sizes: '(max-width: 960px) 50vw, 26vw' }) + '</div></div></div>');
  var cheval = LISTE.indexOf('cheval') >= 0, petit = LISTE.some(function (a) { return a !== 'cheval'; });
  var TEMPS = [
    ['Le jour même', (cheval ? 'Au pré ou au box, de l’eau à volonté, pas de travail. ' : '') + (petit ? 'Une maison calme, de l’eau, pas de grande balade.' : '')],
    ['Le lendemain', cheval && petit ? 'Quelques pas en main pour le cheval, une promenade tranquille pour le chien.' : cheval ? 'Quelques pas en main, ou une sortie au pré.' : 'Une promenade tranquille, à son rythme.'],
    ['Les jours suivants', 'Une reprise douce, comme je vous l’aurai dit à la fin de la séance. Pas d’effort intense pendant deux ou trois jours.'],
    ['Et vous', 'Notez ce que vous remarquez : sa façon de marcher, de se coucher, son humeur. Racontez-le moi, même un petit détail.']
  ];
  if (COM) TEMPS = [['Le jour même', 'Laissez-lui du calme : une séance d’écoute peut le fatiguer.'], ['Les jours suivants', 'Observez-le sans attente particulière. Notez ce qui vous frappe.'], ['Et vous', 'Relisez mes notes à tête reposée, gardez ce qui vous parle.']];
  h.push('<div class="bloc serre">' + folio('Les jours qui suivent', 'Conseils') + '<h2 class="h2 titre">' + mots('Les jours <em>qui suivent</em>.') + '</h2><div class="temps">' +
    TEMPS.map(function (t, i) { return '<div class="temps-l monte" style="--d:' + (i * 80) + '"><h3 class="titre">' + t[0] + '</h3><p>' + nb(t[1]) + '</p></div>'; }).join('') + '</div></div>');
  var CADRE = {
    osteo: 'En France, l’ostéopathie animale est encadrée : les ostéopathes qui ne sont pas vétérinaires doivent être inscrits au registre national d’aptitude, tenu par l’Ordre des vétérinaires. <b>Ici, votre numéro d’inscription.</b>',
    massage: 'Le massage n’est pas un soin vétérinaire : il ne remplace ni un examen ni un traitement, il vient en complément. <b>Ici, vos formations.</b>',
    shiatsu: 'Le shiatsu animal n’est pas un soin vétérinaire : il ne remplace ni un examen ni un traitement, il vient en complément. <b>Ici, vos formations.</b>',
    communication: 'La communication animale n’est pas un soin. Elle ne remplace jamais l’avis d’un vétérinaire ni d’un éducateur. <b>Ici, votre parcours.</b>'
  }[PR];
  var lignes = LISTE.map(function (a) { return ['Une séance pour ' + ESP[a].un, 'à compléter']; }).concat([['Le déplacement', 'à compléter']]);
  h.push('<div class="bloc serre">' + folio('Le cadre', 'Les tarifs') + '<div class="cadre-g"><div class="tarifs monte"><p class="pc acc">Emplacement</p><p class="titre">Ici, vos tarifs.</p><dl>' +
    lignes.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl><p class="note">' + nb('Les prix, ce qui est compris, le paiement : tout s’écrit ici, simplement.') + '</p></div>' +
    '<div><h2 class="h3 titre monte" style="margin-bottom:.6em">' + nb('Le cadre') + '</h2><p class="monte" style="--d:150">' + nb(CADRE) + '</p><div class="questions" style="margin-top:2rem">' +
    [['Combien de séances faut-il ?', 'Cela dépend de lui et de ce qui vous amène. Souvent une séance, parfois une deuxième quelques semaines plus tard ; je vous le dis honnêtement à la fin de la première.'],
     ['Faut-il prévenir mon vétérinaire ?', 'C’est toujours mieux. Pour une chute, une boiterie ou un changement brutal, il passe avant moi ; sinon, dites-lui simplement que vous me faites venir.'],
     ['Que dois-je préparer ?', (cheval ? 'Un endroit calme et un sol plat pour le voir marcher, l’animal propre et sec. ' : '') + (petit ? 'Chez vous, une pièce calme suffit ; il peut garder son panier près de lui.' : '')],
     ['Et s’il est nerveux ?', 'On prend le temps. Je commence là où il accepte la main, et on s’arrête s’il le faut : une séance ne se force jamais.']].map(function (q) {
      return '<details><summary>' + nb(q[0]) + '</summary><p>' + nb(q[1]) + '</p></details>';
    }).join('') + '</div></div></div></div>');
  h.push('</section>');

  /* ===== Votre animal ===== */
  h.push('<section class="page" data-page="votre-animal" id="votre-animal" aria-label="Votre animal"><div class="bloc serre">' + folio('Votre animal', 'Composez la phrase') +
    '<p class="pc gris" style="margin-bottom:1rem">' + nb('Dites-moi qui il est : la réponse s’imprime en dessous.') + '</p>' +
    '<p class="phrase" aria-live="polite"></p>' +
    '<div class="choix">' + (LISTE.length > 1 ? '<span class="pc">Mon animal</span><div class="choix-l" data-choix="esp">' + LISTE.map(function (a) { return '<button type="button" data-v="' + a + '">' + ESP[a].court + '</button>'; }).join('') + '</div>' : '') +
    '<span class="pc">En ce moment</span><div class="choix-l" data-choix="sit"></div></div>' +
    '<div class="reponse"><div class="reponse-t"><h2 class="titre"></h2><span class="pc gris">En général, à confirmer ensemble</span></div><div class="reponse-g"></div>' +
    '<div class="reponse-bas"><a class="lien plein" href="#rendez-vous" data-p="rendez-vous" data-emporte="1">Demander ce rendez-vous <span class="fleche"></span></a><p class="urgence"></p></div></div></div></section>');

  /* ===== Rendez-vous ===== */
  h.push('<section class="page" data-page="rendez-vous" id="rendez-vous" aria-label="Rendez-vous"><div class="bloc serre">' + folio('Rendez-vous', 'Votre demande') +
    '<h1 class="h2 titre" style="max-width:16ch;margin-bottom:clamp(30px,4vw,60px)">' + mots('Parlez-moi de <em>lui</em>.') + '</h1><div class="rdv"><form class="champs" novalidate onsubmit="return false">' +
    (LISTE.length > 1 || AUTRES ? '<div class="champ"><span class="label pc">Votre animal</span><div class="choix-l" data-choix="d-esp">' + LISTE.map(function (a) { return '<button type="button" data-v="' + a + '">' + ESP[a].court + '</button>'; }).join('') + (AUTRES ? '<button type="button" data-v="autre">Un autre animal</button>' : '') + '</div></div>' : '') +
    '<div class="duo"><div class="champ"><label class="pc" for="d-nom">Son nom</label><input id="d-nom" autocomplete="off" placeholder="Pépite"></div><div class="champ"><label class="pc" for="d-age">Son âge</label><input id="d-age" autocomplete="off" placeholder="12 ans"></div></div>' +
    '<div class="champ"><span class="label pc">En ce moment</span><div class="choix-l" data-choix="d-sit"></div></div>' +
    '<div class="champ"><span class="label pc">Le vétérinaire</span><div class="choix-l" data-choix="d-veto"><button type="button" data-v="vu">Il l’a déjà vu</button><button type="button" data-v="pas">Pas encore</button><button type="button" data-v="rien">Pas besoin, il va bien</button></div></div>' +
    '<div class="duo"><div class="champ"><label class="pc" for="d-commune">Votre commune</label><input id="d-commune" autocomplete="address-level2" placeholder="' + e((F.communes && F.communes[1]) || ville) + '"></div><div class="champ"><label class="pc" for="d-prenom">Votre prénom</label><input id="d-prenom" autocomplete="given-name" placeholder="Camille"></div></div>' +
    '<div class="champ"><label class="pc" for="d-mot">Un mot de plus (facultatif)</label><textarea id="d-mot" rows="2" placeholder="Ce que vous avez remarqué"></textarea></div></form>' +
    '<div class="epreuve"><figure class="fig"><div class="ep-photo"></div><figcaption class="legende"><span class="pl">Votre demande</span><span>' + nb('Relisez-la, puis envoyez-la.') + '</span></figcaption></figure><p class="epreuve-txt" aria-live="polite"></p>' +
    '<div class="envois">' + (SMSN ? '<a class="lien plein" id="d-sms" href="#">Envoyer par SMS <span class="fleche"></span></a>' : '') + (F.mail ? '<a class="lien" id="d-mail" href="#">Par mail</a>' : '') + (TEL ? '<a class="lien" href="tel:' + TELN + '">Appeler</a>' : '') +
    (!SMSN && !F.mail && !TEL ? '<p class="titre">Ici, votre numéro et votre adresse</p>' : '') +
    '<p class="petit">' + nb('Je vous rappelle pour fixer le jour. Aucun paiement en ligne.') + '</p></div></div></div></div>');
  h.push(tournee('Où je me déplace'));
  h.push('</section>');
  h.push('</main>');

  /* ===== Colophon ===== */
  var polNoms = { caslon: 'Libre Caslon et Archivo', cormorant: 'Cormorant et Jost', spectral: 'Spectral et Archivo', bodoni: 'Bodoni Moda et Archivo' }[H.getAttribute('data-polices')] || 'Libre Caslon et Archivo';
  var plus = ['Les chevaux de sport', 'Les vieux compagnons', 'Ma tournée, commune par commune', 'Mes formations', 'Questions de propriétaires', 'Après une opération'];
  h.push('<footer class="colophon"><div class="colo-h"><div><p class="colo-nom titre">' + e(nom) + '</p><p class="gris" style="max-width:40ch">' + nb(e(metier) + ' à ' + e(ou) + '.') + '</p>' +
    (TEL ? '<p><a class="numero" style="font-size:clamp(1.6rem,2.6vw,2.6rem)" href="tel:' + TELN + '">' + e(TEL).replace(/ /g, ' ') + '</a></p>' : '') +
    (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
    (F.instagram ? '<p><a href="https://instagram.com/' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram : ' + e(F.instagram) + '</a></p>' : '') + '</div>' +
    '<div><h3>Sommaire</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '" data-p="' + p.id + '">' + (p.n ? p.n + '. ' : '') + p.titre + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h3>Autant de pages que vous voulez</h3><p class="gris" style="font-size:.9rem">' + nb('Ce site peut compter toutes les pages utiles. Par exemple :') + '</p><ul class="pages-plus">' + plus.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="acheve"><div><p class="veto-ligne">' + nb('Pratique complémentaire : le vétérinaire reste la référence pour la santé de votre animal. En cas de doute, appelez-le d’abord.') + '</p>' +
    '<p>' + nb('Composé en ' + polNoms + '. Photographies d’illustration (Pexels), à remplacer par les vôtres : ' + e((F.credits || []).join(', ')) + '.') + '</p>' +
    '<p>' + nb('Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.') + '</p></div>' +
    '<div class="kz-bas"><p style="margin:0">' + nb('Cette maquette vous plaît ? Répondez simplement au message.') + '</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></div></footer>');

  // le sommaire du téléphone, le bain, l'ouverture
  h.push('<div class="feuille" id="feuille" role="dialog" aria-modal="true" aria-label="Sommaire"><div class="feuille-h"><span class="pc">Sommaire</span><button type="button" class="som-btn fermer" style="display:inline-flex">Fermer</button></div><nav>' +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-p="' + p.id + '"><i>' + (p.n || '') + '</i><span>' + p.titre + '</span><span class="pc">p. ' + (i * 12 + 1) + '</span></a>'; }).join('') + '</nav>' +
    (TELN ? '<a class="appel" href="tel:' + TELN + '">Appeler ' + e(TEL) + '</a>' : '') + '</div>');
  h.push('<div class="bain" aria-hidden="true"><div class="bain-n"></div><div class="bain-t"></div><div class="pc"></div></div>');
  // l'ouverture : la chambre noire (la lumière inactinique, le tirage de la couverture qui monte, puis la lumière blanche)
  if (H.classList.contains('ouverture-active')) h.push('<div class="ouv" aria-hidden="true"></div><div class="ouv-blanc" aria-hidden="true"></div>');
  document.body.insertAdjacentHTML('afterbegin', h.join(''));

  /* =================== le comportement =================== */
  var lenis = null;
  if (window.Lenis && !FIXE && !CALME) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  function hautDeur() { return window.pageYOffset || document.documentElement.scrollTop || 0; }

  // apparitions : les tirages se révèlent, les titres montent
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
  function observer(r) {
    $$('.tirage, .monte, .titre:not(.couv-nom), .couv-nom', r || document).forEach(function (el) {
      if (el.classList.contains('vu')) return;
      if (io && !CALME) io.observe(el); else el.classList.add('vu');
    });
  }

  // parallaxe des tirages : positions mesurées au repos, jamais pendant le défilement
  var pxs = [], vh = window.innerHeight;
  function mesurerPx() {
    vh = window.innerHeight;
    var y = hautDeur();
    pxs = $$('.page.active .tirage.px').map(function (el) { var r = el.getBoundingClientRect(); return { el: el, haut: r.top + y, h: r.height, img: el.querySelector('img'), last: null }; });
    parallaxe(y);
  }
  function parallaxe(y) {
    for (var i = 0; i < pxs.length; i++) {
      var p = pxs[i];
      var c = (y + vh / 2 - (p.haut + p.h / 2)) / (vh + p.h);
      if (c < -0.7 || c > 0.7) continue;
      var d = Math.round(Math.max(-0.5, Math.min(0.5, c)) * p.h * 0.12 * 10) / 10;
      if (d !== p.last) { p.last = d; p.el.style.setProperty('--py', d + 'px'); }
    }
  }

  // l'en-tête se range quand on lit, revient quand on remonte
  var tete = $('.tete'), dernier = 0;
  function auDefilement(y) {
    parallaxe(y);
    if (y > 260 && y > dernier + 6) tete.classList.add('range');
    else if (y < dernier - 6 || y < 200) tete.classList.remove('range');
    dernier = y;
  }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); }); else window.addEventListener('scroll', function () { auDefilement(hautDeur()); }, { passive: true });

  // le nom de la couverture : le plus grand possible sans déborder
  function ajusterNom() {
    $$('.couv-nom').forEach(function (n) {
      n.style.fontSize = '';
      var boite = n.parentNode.getBoundingClientRect().width - 2;
      var mots_ = $$('.mot', n), max = 0;
      mots_.forEach(function (m) { max = Math.max(max, m.getBoundingClientRect().width); });
      if (max > boite) { var fs = parseFloat(getComputedStyle(n).fontSize); n.style.fontSize = Math.floor(fs * boite / max) + 'px'; }
    });
  }

  /* ---------- les pages et le bain ---------- */
  var courante = null;
  var menus = $$('[data-p]');
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    menus.forEach(function (a) { if (a.closest('.menu, .feuille')) a.setAttribute('aria-current', a.getAttribute('data-p') === id ? 'page' : 'false'); });
    courante = id;
    document.title = (id === 'accueil' ? '' : PAGES[IDS.indexOf(id)].titre + ', ') + F.titre;
    var pg = $('.page.active');
    observer(pg);
    if (id === 'accueil') ajusterNom();
    if (id === 'regarder') planche.entrer();
    if (lenis) lenis.resize();
    setTimeout(mesurerPx, 60);
  }
  var enCours = false;
  function aller(id, sansBain) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerFeuille();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (sansBain || CALME || enCours) { montrer(id); enHaut(); return; }
    enCours = true;
    var b = $('.bain'), p = PAGES[IDS.indexOf(id)];
    $('.bain-n', b).textContent = p.n || '';
    // 10/12 : le bain ne répète plus le titre de la page qui arrive (on vient de lire ce mot dans le menu)
    $('.bain-t', b).textContent = '';
    $('.pc', b).textContent = nom;
    b.classList.remove('sort'); b.classList.add('on');
    setTimeout(function () {
      montrer(id); enHaut(); tete.classList.remove('range');
      setTimeout(function () {
        b.classList.add('sort'); b.classList.remove('on');
        setTimeout(function () { b.classList.remove('sort'); enCours = false; }, 950);
      }, 520);
    }, 460);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-p], a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('data-p') || a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    if (a.getAttribute('data-emporte')) emporter();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    aller(id);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil'); });

  // le sommaire du téléphone
  var feuille = $('.feuille'), somBtn = $('.tete .som-btn');
  function fermerFeuille() { if (!feuille.classList.contains('ouverte')) return; feuille.classList.remove('ouverte'); somBtn.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  somBtn.addEventListener('click', function () { feuille.classList.add('ouverte'); somBtn.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); $('.fermer', feuille).focus(); });
  $('.fermer', feuille).addEventListener('click', fermerFeuille);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerFeuille(); });

  /* ---------- I. la planche contact et le crayon gras ---------- */
  var planche = (function () {
    var zone = $('.planche'), grille = $('.planche-grille'), crayon = $('.crayon'), chemin = $('.crayon path'), loupe = $('.loupe');
    var esp = un, choix = 0, touche = false, minuterie = null, visible = false, base = 10 + (F.slug || '').length % 20;
    function remplir() {
      var ks = (PH.vues && PH.vues[esp]) || [];
      grille.innerHTML = VUES[esp].map(function (vv, i) {
        var no = base + i + LISTE.indexOf(esp) * 6;
        return '<button type="button" class="vue" data-i="' + i + '" aria-pressed="false" aria-label="Vue ' + (i + 1) + ' : ' + e(vv[0]) + '"><span class="no">' + no + '</span><span class="no no2">' + no + 'A</span>' +
          tirage(ks[i], { sansLeg: 1, sizes: '(max-width: 600px) 45vw, 16vw' }) + '<span class="nom">' + e(vv[0]) + '</span></button>';
      }).join('');
      $('.pl-no', zone).textContent = 'Planche ' + (LISTE.indexOf(esp) + 1);
      observer(grille);
    }
    // un trait de crayon gras autour de la vue : un rectangle tremblé qui dépasse un peu de son départ
    function trait(w, hh) {
      var r = function (n) { return (Math.random() - 0.5) * n; };
      var m = 7, x0 = -m + r(3), y0 = -m + r(3), x1 = w + m + r(4), y1 = hh + m + r(4);
      return 'M' + (x0 + 18) + ' ' + (y0 + r(3)) + ' C' + (w * 0.4) + ' ' + (y0 - 3 + r(3)) + ' ' + (w * 0.7) + ' ' + (y0 + 2 + r(3)) + ' ' + (x1 - 6) + ' ' + (y0 + r(3)) +
        ' S' + (x1 + 3) + ' ' + (hh * 0.5 + r(6)) + ' ' + (x1 + r(3)) + ' ' + (y1 - 8) + ' S' + (w * 0.5) + ' ' + (y1 + 4 + r(3)) + ' ' + (x0 + 8) + ' ' + (y1 + r(3)) +
        ' S' + (x0 - 4) + ' ' + (hh * 0.5 + r(6)) + ' ' + (x0 + r(3)) + ' ' + (y0 + 10) + ' S' + (x0 + 30) + ' ' + (y0 - 6) + ' ' + (x0 + 60 + r(10)) + ' ' + (y0 - 2 + r(3));
    }
    function entourer() {
      var vue = $('.vue[data-i="' + choix + '"]', grille), b = vue && $('.tirage', vue);
      if (!b) return;
      var w = b.offsetWidth, hh = b.offsetHeight, m = 16;
      if (!w) return;
      crayon.setAttribute('viewBox', (-m) + ' ' + (-m) + ' ' + (w + 2 * m) + ' ' + (hh + 2 * m));
      crayon.style.left = -m + 'px'; crayon.style.top = -m + 'px'; crayon.style.width = (w + 2 * m) + 'px'; crayon.style.height = (hh + 2 * m) + 'px';
      vue.appendChild(crayon);
      crayon.classList.remove('trace');
      chemin.setAttribute('d', trait(w, hh));
      void crayon.getBoundingClientRect();
      crayon.classList.add('trace');
    }
    function choisir(i, parLui) {
      choix = (i + 6) % 6;
      if (parLui) { touche = true; arreter(); }
      $$('.vue', grille).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === choix)); });
      var vv = VUES[esp][choix], k = PH.vues && PH.vues[esp] && PH.vues[esp][choix];
      loupe.innerHTML = tirage(k, { pl: 'Vue ' + (choix + 1) + ' sur 6', leg: vv[0], sizes: '(max-width: 960px) 100vw, 44vw' }) +
        '<div class="loupe-t"><h3 class="titre">' + e(vv[0]) + '</h3><span class="pc">' + ESP[esp].Les + '</span></div><p>' + nb(vv[1]) + '</p><p class="vous"><b>Ce que vous voyez peut-être</b>' + nb(vv[2]) + '</p>' +
        '<div class="loupe-nav"><button type="button" class="lien" data-nav="-1">Vue précédente</button><button type="button" class="lien" data-nav="1">Vue suivante <span class="fleche"></span></button></div>';
      var t = $('.tirage', loupe);
      if (CALME) t.classList.add('vu'); else requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('vu'); }); });
      entourer();
    }
    function arreter() { clearInterval(minuterie); minuterie = null; }
    function lancer() { if (touche || CALME || minuterie) return; minuterie = setInterval(function () { if (visible && courante === 'regarder' && !document.hidden) choisir(choix + 1); }, 5200); }
    grille.addEventListener('click', function (ev) { var b = ev.target.closest('.vue'); if (b) choisir(+b.getAttribute('data-i'), true); });
    loupe.addEventListener('click', function (ev) { var b = ev.target.closest('[data-nav]'); if (b) choisir(choix + +b.getAttribute('data-nav'), true); });
    $$('.especes button').forEach(function (b) {
      b.addEventListener('click', function () {
        esp = b.getAttribute('data-esp');
        $$('.especes button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        touche = true; arreter(); remplir(); choisir(0, true);
      });
    });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) entourer(); }, { threshold: 0.3 }).observe(zone);
    window.addEventListener('resize', function () { if (courante === 'regarder') entourer(); });
    remplir();
    return { entrer: function () { setTimeout(function () { choisir(choix); lancer(); }, 120); } };
  })();

  /* ---------- Votre animal : la phrase et la réponse ---------- */
  var etat = { esp: un, sit: 'age' };
  function sitMot(s, a) { return typeof s.mot === 'string' ? s.mot : s.mot[a]; }
  function sitQui(s, a) { return typeof s.qui === 'string' ? s.qui : s.qui[a]; }
  function boutonsSit(cont, val, a) {
    if (!cont) return;
    a = ESP[a] ? a : un;
    cont.innerHTML = SIT.map(function (s) { return '<button type="button" data-v="' + s.k + '">' + nb(sitMot(s, a)) + '</button>'; }).join('');
    presser(cont, val);
  }
  function presser(cont, val) { if (cont) $$('button', cont).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === val)); }); }
  var phr = $('.phrase'), repT = $('.reponse-t h2'), repG = $('.reponse-g'), urg = $('.urgence');
  function composer() {
    var a = etat.esp, s = SIT.filter(function (x) { return x.k === etat.sit; })[0];
    phr.innerHTML = '<span class="mot-fixe">Mon</span> <span class="choix-mot">' + ESP[a].court.toLowerCase() + '</span> ' + sitMot(s, a).split(' ').map(function (m, i, t) { return '<span class="choix-mot" style="animation-delay:' + (i * 60) + 'ms">' + m + (i === t.length - 1 ? '.' : '') + '</span>'; }).join(' ');
    repT.innerHTML = nb('Pour ' + ESP[a].un + ' ' + sitQui(s, a));
    var k = PH.cas && PH.cas[a] && PH.cas[a][s.k];
    repG.classList.remove('change'); void repG.offsetWidth;
    repG.innerHTML = tirage(k, { pl: 'Votre animal', leg: ESP[a].Les, sizes: '(max-width: 960px) 100vw, 22vw' }) +
      '<div class="reponse-c"><h3>La séance</h3><p class="grand">' + nb(SEANCE[s.k]) + '</p></div>' +
      '<div class="reponse-c"><h3>Combien de temps</h3><p class="grand">' + nb(DUREE[a]) + '</p><p class="petit">' + nb(RYTHME[s.k]) + '</p></div>' +
      '<div class="reponse-c veto"><h3>Le vétérinaire d’abord</h3><p>' + nb(VETO[s.k]) + '</p></div>';
    repG.classList.add('change');
    $$('.tirage', repG).forEach(function (t) { requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('vu'); }); }); });
    urg.innerHTML = nb('En cas d’urgence (' + URG[a] + '), appelez votre vétérinaire, pas moi.');
    presser($('[data-choix="esp"]'), a);
    boutonsSit($('[data-choix="sit"]'), etat.sit, a);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('.choix-l button');
    if (!b) return;
    var c = b.parentNode.getAttribute('data-choix'), val = b.getAttribute('data-v');
    if (c === 'esp') { etat.esp = val; composer(); }
    else if (c === 'sit') { etat.sit = val; composer(); }
    else if (c === 'd-esp') { dem.esp = val; presser(b.parentNode, val); boutonsSit($('[data-choix="d-sit"]'), dem.sit, dem.esp); ecrire(); }
    else if (c === 'd-sit') { dem.sit = dem.sit === val ? '' : val; presser(b.parentNode, dem.sit); ecrire(); }
    else if (c === 'd-veto') { dem.veto = dem.veto === val ? '' : val; presser(b.parentNode, dem.veto); ecrire(); }
  });
  composer();

  /* ---------- Rendez-vous : la demande s'écrit comme une légende ---------- */
  var dem = { esp: un, sit: '', veto: '' };
  function emporter() { dem.esp = etat.esp; dem.sit = etat.sit; presser($('[data-choix="d-esp"]'), dem.esp); boutonsSit($('[data-choix="d-sit"]'), dem.sit, dem.esp); ecrire(); }
  boutonsSit($('[data-choix="d-sit"]'), '', un);
  presser($('[data-choix="d-esp"]'), dem.esp);
  var val = function (id) { var x = $('#' + id); return x ? x.value.trim() : ''; };
  var epPhoto = $('.ep-photo'), epTxt = $('.epreuve-txt'), epK = null;
  function ecrire() {
    var a = dem.esp, n = val('d-nom'), ag = val('d-age'), co = val('d-commune'), pr = val('d-prenom'), mo = val('d-mot');
    var s = SIT.filter(function (x) { return x.k === dem.sit; })[0];
    var qui = a === 'autre' ? 'mon animal' : ESP[a].mon;
    var r = function (t) { return '<span class="rempli">' + e(t) + '</span>'; };
    var vide = function (t) { return '<span class="vide">' + t + '</span>'; };
    var t = 'Bonjour' + (prenom ? ' ' + e(prenom) : '') + ', je vous écris pour ' + (n ? r(n) + ', ' + qui : qui) + (ag ? ' de ' + r(ag) : '') + '. ';
    if (s) t += (a === 'autre' ? 'Il ' : 'Il ') + e(sitMot(s, a === 'autre' ? un : a)) + '. ';
    else t += vide('Ce qui se passe en ce moment. ');
    if (dem.veto === 'vu') t += 'Le vétérinaire l’a déjà vu. ';
    else if (dem.veto === 'pas') t += 'Le vétérinaire ne l’a pas encore vu. ';
    if (mo) t += r(mo) + (/[.!?]$/.test(mo) ? ' ' : '. ');
    t += 'Nous sommes à ' + (co ? r(co) : vide('votre commune')) + '. Pourriez-vous me rappeler ? ' + (pr ? r(pr) : vide('Votre prénom'));
    epTxt.innerHTML = nb(t);
    var k = a !== 'autre' && PH.rdv ? PH.rdv[a] : PH.rdv && PH.rdv[un];
    if (k !== epK) {
      epK = k;
      epPhoto.innerHTML = tirage(k, { sansLeg: 1, sizes: '(max-width: 960px) 100vw, 45vw' });
      var tt = $('.tirage', epPhoto);
      requestAnimationFrame(function () { requestAnimationFrame(function () { tt.classList.add('vu'); }); });
    }
    // le message envoyé garde ce qui est rempli : les blancs à remplir n'y partent pas
    var cl = epTxt.cloneNode(true);
    $$('.vide', cl).forEach(function (x) { x.parentNode.removeChild(x); });
    var brut = cl.textContent.replace(/ /g, ' ').replace(/Nous sommes à \. /, '').replace(/\s+([.,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
    var sms = $('#d-sms'); if (sms) sms.href = 'sms:' + SMSN + '?&body=' + encodeURIComponent(brut);
    var ml = $('#d-mail'); if (ml) ml.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Demande de rendez-vous' + (n ? ' pour ' + n : '')) + '&body=' + encodeURIComponent(brut);
  }
  $$('.champs input, .champs textarea').forEach(function (i) { i.addEventListener('input', ecrire); });
  ecrire();

  /* ---------- le départ ---------- */
  function depart() {
    var id = location.hash.slice(1);
    montrer(IDS.indexOf(id) >= 0 ? id : 'accueil');
    if (IDS.indexOf(id) >= 0 && id !== 'accueil') enHaut();
  }
  depart();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterNom(); mesurerPx(); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { ajusterNom(); mesurerPx(); }, 150); });
  window.addEventListener('load', function () { mesurerPx(); if (lenis) lenis.resize(); });

  /* ---------- l'ouverture : la chambre noire ----------
     Toute la page est d'abord sous la lumière rouge du labo (un voile rouge en « produit », le noir reste noir) ; le nom monte,
     le tirage de la couverture, qui se devine très sombre dès la première image, monte à sa place au rythme du chargement.
     Quand tout est là, on rallume la lumière blanche : le rouge s'en va, la page est déjà le site. Rien ne bouge de place. */
  var ouv = $('.ouv');
  if (ouv && H.classList.contains('ouverture-active')) {
    if (lenis) lenis.stop();
    var oT = $$('.couv .tirage'), oTx = $$('.couv .titre, .couv .monte');
    var oRouge = ouv, oBlanc = $('.ouv-blanc');
    oT.concat(oTx).forEach(function (el) { if (io) io.unobserve(el); });
    var lisse = function (x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
    lancerOuverture({
      el: ouv, duree: 680, seuil: 0.3,
      images: oT.map(function (t) { return $('img', t); }),
      debut: function () {
        oT.forEach(function (t) { t.classList.add('ouv-dev'); });
        // le nom et les lignes de la couverture montent tout de suite, sous la lumière rouge
        requestAnimationFrame(function () { oTx.forEach(function (el) { el.classList.add('vu'); }); });
      },
      rendu: function (a, b) {
        // le révélateur : chaque tirage sort de l'ombre, l'un après l'autre s'ils sont trois
        oT.forEach(function (t, i) {
          var d = lisse(a * (1 + 0.22 * (oT.length - 1)) - i * 0.22);
          t.style.setProperty('--dev', d.toFixed(3));
        });
        // la lumière blanche se rallume : un éclat bref, puis le rouge s'efface
        oRouge.style.opacity = (1 - lisse(b / 0.5)).toFixed(3);
        oBlanc.style.opacity = (b > 0 ? 0.36 * Math.sin(Math.min(1, b / 0.42) * Math.PI) : 0).toFixed(3);
      },
      lance: function () { oT.forEach(function (t) { t.classList.add('vu'); }); },
      fin: function () {
        oT.forEach(function (t) { t.classList.remove('ouv-dev'); t.style.setProperty('--dev', '1'); });
        if (oBlanc.parentNode) oBlanc.parentNode.removeChild(oBlanc);
        observer(document);
        if (lenis) lenis.start();
      }
    });
  }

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

/* 10/12 (passe qualité) : les questions (<details>) s'ouvrent et se ferment en douceur, la hauteur glisse au lieu de sauter. */
(function () {
  function basculer(d) {
    var s = d.querySelector('summary');
    var ouvrir = d.getAttribute('data-ouvert') !== '1';
    if (d._a) { d._a.cancel(); d._a = null; }
    var h0 = d.offsetHeight;
    d.open = true; var hO = d.offsetHeight;
    d.open = false; var hF = d.offsetHeight;
    d.open = true;
    d.setAttribute('data-ouvert', ouvrir ? '1' : '0');
    d.classList.toggle('ferme', !ouvrir);
    if (document.documentElement.classList.contains('calme') || !d.animate) { d.open = ouvrir; d.classList.remove('ferme'); return; }
    d.style.overflow = 'hidden';
    var a = d._a = d.animate({ height: [h0 + 'px', (ouvrir ? hO : hF) + 'px'] }, { duration: ouvrir ? 620 : 480, easing: 'cubic-bezier(.45,0,.2,1)' });
    var p = d.querySelector('summary ~ *');
    if (p && ouvrir && p.animate) p.animate({ opacity: [0, 1], transform: ['translateY(-6px)', 'none'] }, { duration: 520, easing: 'ease-out' });
    a.onfinish = function () { d.style.overflow = ''; d._a = null; if (!ouvrir) { d.open = false; d.classList.remove('ferme'); } };
  }
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest && ev.target.closest('.questions summary');
    if (!s) return;
    ev.preventDefault();
    var d = s.parentNode;
    if (!d.hasAttribute('data-ouvert')) d.setAttribute('data-ouvert', d.open ? '1' : '0');
    basculer(d);
  });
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
