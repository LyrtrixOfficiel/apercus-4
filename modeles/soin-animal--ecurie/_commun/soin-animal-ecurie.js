/* Soin animal, DA « Le geste » (Kazura, 02/12/2026).
   La page entière est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique, s'ouvre aussi en file://.
   L'idée : un cabinet de soin dans la lumière d'une écurie au petit matin. Le jour se lève sur l'accueil, les photos respirent,
   une ligne fine suit le dos de l'animal comme la main du praticien, et « Pourquoi consulter ? » devient la demande.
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
  var PAL = (Q.match(/[?&]palette=(\w+)/) || [])[1]; if (PAL) H.setAttribute('data-palette', PAL);
  var POL = (Q.match(/[?&]polices=(\w+)/) || [])[1]; if (POL) H.setAttribute('data-polices', POL);
  var DSP = (Q.match(/[?&]disposition=([abc])/) || [])[1]; if (DSP) { H.classList.remove('disp-a', 'disp-b', 'disp-c'); H.classList.add('disp-' + DSP); }
  var DISP = (H.className.match(/disp-([abc])/) || [])[1] || 'a';

  var PR = { osteo: 1, massage: 1, communication: 1 }[F.pratique] ? F.pratique : 'osteo';
  var COM = PR === 'communication', MAS = PR === 'massage';
  var NOMS = { cheval: ['Cheval', 'Chevaux', 'mon cheval', 'son cheval'], chien: ['Chien', 'Chiens', 'mon chien', 'son chien'], chat: ['Chat', 'Chats', 'mon chat', 'son chat'] };
  var LISTE = (F.animaux || []).filter(function (a) { return NOMS[a]; });
  if (!LISTE.length) LISTE = ['cheval', 'chien', 'chat'];
  var AUTRES = (F.animaux || []).indexOf('autres') >= 0;
  var nom = F.nom || '', ville = F.ville || '';
  var prenom = F.prenom || '', sexe = F.sexe || '';
  var metier = F.metier || 'Soin animal';
  var ou = F.dans ? 'à ' + ville + ' et ' + F.dans : 'à ' + ville + ' et autour';
  var chiffres = function (s) { return String(s || '').replace(/[^0-9+]/g, ''); };
  var MOB = chiffres(F.mobile), FIX = chiffres(F.fixe);
  var TEL = F.mobile || F.fixe || '', TELN = MOB || FIX;
  var ILL = 'Photo d’illustration, à remplacer par les vôtres';

  /* ---------- photos ---------- */
  function estPro(k) { return /^photos\//.test(k); }
  function src(k, petit) { return estPro(k) ? k : '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function img(k, alt, sizes, prio) {
    var d = DIM[k] || [1600, 1067];
    return '<img src="' + src(k) + '"' + (estPro(k) ? '' : ' srcset="' + src(k, 1) + ' 800w, ' + src(k) + ' 1600w"') + ' sizes="' + (sizes || '50vw') +
      '" width="' + d[0] + '" height="' + d[1] + '" alt="' + e(alt || '') + '"' + (prio ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async">';
  }
  // une photo qui respire, avec sa mention discrète si elle est d'illustration
  function photo(k, cls, alt, sizes, o) {
    if (!k) return '';
    o = o || {};
    return '<figure class="ph ' + (cls || '') + '"' + (o.style ? ' style="' + o.style + '"' : '') + '><span class="ph-in respire">' + img(k, alt, sizes, o.prio) + '</span>' +
      (o.sansMention || estPro(k) ? '' : '<figcaption class="ill">' + (o.long ? ILL : 'Photo d’illustration') + '</figcaption>') + '</figure>';
  }
  // les photos du prospect passent devant les photos d'illustration
  // (forme : 'large' pour un cadre en largeur ; on prend la première photo du prospect qui s'y prête, sinon l'illustration)
  var proPris = {};
  function suivante(defaut, forme) {
    for (var i = 0; i < P.length; i++) {
      if (proPris[i]) continue;
      if (forme === 'large' && P[i].l / P[i].h < 1.2) continue;
      proPris[i] = 1; return P[i].f;
    }
    return defaut;
  }
  function restantes() { return P.filter(function (p, i) { return !proPris[i]; }); }

  /* ---------- le sceau Kazura ---------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var EX = '<span class="ex" title="à remplir avec vos mots"></span>';
  function emp(t) { return '<span class="emp">' + t + '</span>'; }
  function fin(s) { return String(s).replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'); }

  /* =====================================================================================
     LE MÉTIER : des textes vrais de n'importe quel praticien, sans promesse de soin
     ===================================================================================== */
  var TXT = {
    osteo: {
      sous: 'Je me déplace à l’écurie, au pré ou chez vous, ' + e(ou) + '. Des mains qui écoutent, en complément du suivi vétérinaire.',
      regarde: ['Avant de poser les mains, <em>je regarde.</em>', 'Une oreille qui se couche, un dos qui se creuse, un pas plus court d’un côté. Mon travail commence par le regarder vivre, longtemps, à l’arrêt puis en mouvement. Les mains viennent ensuite, et elles suivent la même ligne : de la nuque à la queue.'],
      geste: ['De la nuque à la queue, <em>une seule ligne.</em>', 'Faites défiler : la ligne suit son dos comme la main pendant la séance. À chaque zone, ce que j’y regarde, et ce que vous voyez peut-être déjà.', 'Ce que je regarde', 'Ce que vous voyez peut-être'],
      veto: ['Avec votre vétérinaire, <em>jamais à sa place.</em>', 'L’ostéopathie animale ne pose pas de diagnostic et ne remplace aucun traitement. Fièvre, plaie, boiterie soudaine, animal abattu : c’est lui qu’on appelle d’abord. Je viens après, et volontiers avec son accord.'],
      seance: ['Une heure, <em>sans se presser.</em>', 'Comptez le plus souvent autour d’une heure. Il n’y a pas de chronomètre : c’est lui qui donne le rythme.'],
      cadre: ['Un métier <em>encadré.</em>', 'En France, l’ostéopathie animale est réservée aux vétérinaires et aux personnes inscrites au registre national d’aptitude, tenu par l’Ordre des vétérinaires. Chaque praticien y a un numéro, que tout le monde peut vérifier.', 'Votre numéro d’inscription au registre'],
      esp: { cheval: 'De sport, de loisir ou à la retraite. À l’écurie comme au pré.', chien: 'Chiot, sportif ou senior. Chez vous, là où il est tranquille.', chat: 'Chez lui, sans transport ni salle d’attente.' },
      verdict: 'Une séance peut l’aider.',
      pied: 'L’ostéopathie animale vient en complément du suivi vétérinaire : elle ne pose pas de diagnostic et ne remplace aucun traitement.'
    },
    massage: {
      sous: 'Massage de bien-être et de récupération, là où il vit, ' + e(ou) + '. À son rythme, en complément du suivi vétérinaire.',
      regarde: ['Avant de masser, <em>je regarde.</em>', 'Un dos qui se raidit, une foulée qui raccourcit, un animal qui ne s’étire plus. Le massage commence par l’observer, puis par aller à son rythme, dans le sens du poil, le long de la même ligne : de la nuque à la queue.'],
      geste: ['Le long du dos, <em>sans se presser.</em>', 'Faites défiler : la ligne suit son dos comme la main pendant le massage. À chaque zone, ce que le massage y cherche, et ce que vous remarquez peut-être déjà.', 'Ce que le massage y cherche', 'Ce que vous remarquez peut-être'],
      veto: ['Du bien-être, <em>pas un traitement.</em>', 'Le massage détend et aide à récupérer. Il ne soigne pas, ne pose pas de diagnostic et ne remplace jamais le vétérinaire : il vient en complément. Au moindre doute, c’est lui qu’on appelle d’abord.'],
      seance: ['Une heure, <em>à son rythme.</em>', 'Comptez le plus souvent autour d’une heure. Il n’y a pas de chronomètre : s’il s’éloigne, on fait une pause.'],
      cadre: ['Ce que le massage <em>n’est pas.</em>', 'Ni un acte vétérinaire, ni de l’ostéopathie : pas de diagnostic, pas de manipulation, pas de traitement. Un moment de détente et de récupération, sans but médical, toujours en complément du suivi vétérinaire.', 'Votre formation, votre assurance'],
      esp: { cheval: 'Avant l’effort, après, ou juste pour son confort.', chien: 'Sportif, âgé ou inquiet : chacun son rythme.', chat: 'S’il est d’accord. C’est lui qui décide.' },
      verdict: 'Un massage peut lui faire du bien.',
      pied: 'Le massage animal est un soin de bien-être : il ne soigne pas, ne pose pas de diagnostic et vient en complément du suivi vétérinaire.'
    },
    communication: {
      sous: 'Un temps d’écoute pour lui et pour vous, auprès de lui ou à distance, ' + e(ou) + '. Sans promesse, avec honnêteté.',
      regarde: ['Avant les mots, <em>je regarde.</em>', 'Une oreille qui pivote, un regard qui se détourne, une façon de se tenir à l’écart. Avant toute chose, je regarde ce qu’il montre, et je vous écoute. Tout son corps parle, de l’oreille jusqu’aux pieds.'],
      geste: ['Ce qu’il vous montre, <em>de la tête aux pieds.</em>', 'Faites défiler : la ligne suit son corps, des yeux jusqu’aux appuis. À chaque endroit, ce qu’il montre déjà, et que tout le monde peut apprendre à lire.', 'Ce qu’il montre', ''],
      veto: ['Une écoute, <em>pas un soin.</em>', 'La communication animale ne soigne pas, ne pose pas de diagnostic et ne promet rien. Pour sa santé, c’est le vétérinaire. Pour l’éducation, un éducateur ou un comportementaliste. Je viens en plus, jamais à leur place.'],
      seance: ['Une heure, <em>sans rien forcer.</em>', 'Comptez le plus souvent autour d’une heure, auprès de lui ou à distance, sur photo. Il n’y a pas de chronomètre.'],
      cadre: ['Ce que je <em>ne promets pas.</em>', 'La communication animale n’est ni une science ni un soin, et aucune étude ne prouve qu’elle « marche ». C’est une pratique d’écoute. Je vous dis ce que je perçois, avec mes doutes, et vous restez libre d’en faire ce que vous voulez.', 'Votre parcours, vos formations'],
      esp: { cheval: 'Au pré, à l’écurie, ou à distance sur photo.', chien: 'Chez vous, ou à distance sur photo.', chat: 'Chez lui, sans le déranger, ou à distance.' },
      verdict: 'Un temps d’écoute peut vous aider, lui et vous.',
      pied: 'La communication animale est une pratique d’écoute : elle ne soigne pas, ne pose pas de diagnostic et ne remplace ni le vétérinaire ni l’éducateur.'
    }
  }[PR];

  /* les zones que la ligne traverse : [clé, nom, ce que je regarde, ce que vous voyez] */
  function zones(s) {
    var ch = s === 'cheval', dog = s === 'chien';
    if (COM) return [
      ['regard', 'Le regard', ch ? 'L’œil rond, la lèvre qui pend : il est détendu. Le blanc de l’œil, les naseaux pincés : quelque chose le gêne.' : dog ? 'Un regard doux, la gueule entrouverte : tout va bien. Il se lèche la truffe, détourne les yeux, bâille : il demande du calme.' : 'Les yeux mi-clos, un clignement lent : il vous fait confiance. Les pupilles très dilatées : il est en alerte.'],
      ['tete', 'Les oreilles', ch ? 'Pointées vers vous, il s’intéresse. Plaquées en arrière, il prévient. Chacune de son côté, il écoute deux choses à la fois.' : dog ? 'Dressées, il est attentif. Plaquées en arrière, il est inquiet, ou il cherche à apaiser.' : 'Droites, il est tranquille. Couchées sur les côtés, « en avion », il n’est pas d’accord.'],
      ['encolure', ch ? 'L’encolure' : 'Le port de tête', ch ? 'Encolure basse, il se repose. Tête haute, encolure tendue, il surveille quelque chose au loin.' : dog ? 'Tête basse, cou tendu vers l’avant : il se méfie. Tête qui se détourne : il demande de la distance.' : 'Tête rentrée dans les épaules, il se protège. Il vous donne des coups de tête : vous faites partie des siens.'],
      ['dos', ch ? 'Le dos' : 'La posture', ch ? 'Un dos relâché, un postérieur au repos : il est bien. Un dos qui se tend quand on approche : il appréhende.' : dog ? 'Un corps souple, qui ondule : il est content. Un corps figé, raide : il vous demande d’arrêter.' : 'Dos rond et poil hérissé : il a peur. Allongé sur le flanc, ventre offert : il est en confiance.'],
      ['queue', 'La queue', ch ? 'Elle balance au rythme du pas : tout va bien. Elle fouaille ou se plaque : agacement, ou gêne.' : dog ? 'Elle ne dit pas que la joie. Haute et raide, il est tendu. Basse, il est inquiet.' : 'Dressée, le bout recourbé : il vous salue. Elle fouette l’air : il en a assez.'],
      ['appuis', 'Les appuis', ch ? 'Il gratte le sol, piétine, se campe : impatience ou inconfort. Il reporte son poids d’un pied sur l’autre : à montrer au vétérinaire.' : dog ? 'Une patte avant levée : il hésite. Le poids reporté vers l’arrière : il voudrait s’en aller.' : 'Il pétrit avec ses pattes avant : il est apaisé. Ramassé sur ses pattes : il est prêt à filer.']
    ];
    return [
      ['tete', 'La nuque', MAS ? 'Les muscles de la nuque et des mâchoires, souvent crispés, qu’on détend du bout des doigts.' : ch ? 'La mobilité de la nuque, la mâchoire, la façon dont il cède ou non à la main.' : 'La mobilité de la nuque et de la mâchoire, la façon dont il porte sa tête.',
        ch ? 'Il secoue la tête, se défend au filet, penche toujours du même côté.' : dog ? 'Il hésite à baisser la tête vers sa gamelle, se raidit quand on touche son cou.' : 'Il ne tourne plus la tête pour se lécher, évite les caresses sur le cou.'],
      ['encolure', ch ? 'L’encolure' : 'Le cou', MAS ? 'Les longs muscles du cou, qu’on réchauffe et qu’on étire sans jamais forcer.' : ch ? 'Chaque vertèbre du cou, à droite puis à gauche, et la souplesse quand il s’incurve.' : dog ? 'Les cervicales, une à une, et ce que le collier ou le harnais leur fait porter.' : 'Les cervicales, une à une, et sa souplesse quand il se retourne.',
        ch ? 'Il tourne moins bien d’un côté, a du mal à baisser la tête pour brouter.' : dog ? 'Il tire moins en laisse, couine quand on lui met son collier.' : 'Il se toilette moins loin, garde la tête basse.'],
      ['epaules', ch ? 'Le garrot' : 'Les épaules', MAS ? 'Les masses musculaires des épaules, qui encaissent les réceptions et les démarrages.' : ch ? 'Le passage de la selle, la liberté des épaules, l’amplitude des antérieurs.' : 'La liberté des épaules, les coudes, la réception des sauts.',
        ch ? 'Il couche les oreilles au sanglage, raccourcit sa foulée, trébuche.' : dog ? 'Il boite à froid, hésite à descendre de la voiture.' : 'Il descend du meuble avec précaution, ne fait plus ses griffes.'],
      ['dos', 'Le dos', MAS ? 'Les muscles qui bordent la colonne : on les lisse dans le sens du poil, lentement.' : ch ? 'La ligne du dos, des premières dorsales aux lombaires, et la façon dont il porte.' : 'La souplesse de la colonne, des dorsales aux lombaires.',
        ch ? 'Il creuse le dos au montoir, se défend au pansage, rue au galop.' : dog ? 'Il fait le dos rond, ne s’étire plus au réveil, n’aime plus être brossé.' : 'Son poil s’emmêle sur le dos : il ne l’atteint plus.'],
      ['bassin', ch ? 'La croupe' : 'Le bassin', MAS ? (ch ? 'La croupe et les cuisses, le moteur' : 'Les cuisses et les hanches, le moteur') + ' : on y travaille la récupération après l’effort.' : ch ? 'La symétrie du bassin, l’engagement des postérieurs, le jeu des jarrets.' : 'La symétrie du bassin, les hanches, les genoux, la poussée.',
        ch ? 'Il refuse de donner un pied, se désunit au galop, pousse moins d’un côté.' : dog ? 'Il s’assoit de travers, peine dans l’escalier, ne saute plus dans le coffre.' : 'Il ne saute plus sur le canapé, rate ses sauts.'],
      ['queue', 'La queue', MAS ? 'La base de la queue, où beaucoup de tensions viennent se terminer.' : 'Son port et sa mobilité, dans le prolongement de la colonne.',
        ch ? 'Il la porte de travers, la serre, fouaille sans cesse au travail.' : dog ? 'Il la porte basse ou de côté, la remue moins.' : 'Il la tient basse, n’aime plus qu’on y touche.']
    ];
  }

  /* « Pourquoi consulter ? » : les signes, et ce que j'en dis honnêtement. u = urgence (le vétérinaire d'abord, pas de séance) ; v = le vétérinaire d'abord, puis la séance */
  var SIGNES = COM ? [
    ['comportement', 'Son comportement a changé', 'v'], ['arrivee', 'Il vient d’arriver', ''], ['separation', 'Un déménagement, un départ, un deuil', ''],
    ['age', 'Il vieillit', ''], ['decision', 'J’ai une décision à prendre', ''], ['comprendre', 'Je voudrais mieux le comprendre', ''],
    ['douleur', 'Il semble avoir mal', 'u'], ['urgence', 'Il ne mange plus, il est abattu', 'u']
  ] : [
    ['raideur', 'Il est raide', ''], ['boiterie', 'Il boite', 'v'], ['comportement', 'Son comportement a changé', ''], ['effort', 'Après un effort, une saison', ''],
    ['age', 'Il vieillit', ''], ['chute', 'Il a glissé, il est tombé', 'v'], ['bilan', 'Rien de particulier, un bilan', ''],
    ['urgence', 'Fièvre, plaie, il ne mange plus', 'u']
  ];
  function reponse(k, s) {
    var ch = s === 'cheval', dog = s === 'chien', au = s === 'autre';
    if (k === 'urgence') return 'Fièvre, plaie, gonflement, animal abattu ou qui ne mange plus : c’est une urgence, et c’est votre vétérinaire qu’il faut appeler, tout de suite. Je ne viens qu’ensuite, avec son accord.';
    if (COM) return {
      comportement: 'Un changement brutal se montre d’abord à un vétérinaire : la cause est souvent physique. Si tout va bien de ce côté, on prend un temps d’écoute pour lui.',
      arrivee: 'On ne refait pas son histoire. Mais on peut prendre un moment pour faire connaissance autrement, sans rien forcer.',
      separation: 'Un déménagement, un nouveau venu, un départ : un temps d’écoute aide souvent à traverser ce moment, pour lui comme pour vous.',
      age: 'Il vieillit, il change. Prendre le temps de l’écouter, c’est aussi se préparer, ensemble.',
      decision: 'Je ne décide pas à votre place, et lui non plus. Mais ce temps d’écoute aide souvent à y voir plus clair.',
      comprendre: 'Une oreille, un regard, une façon de se tenir : je vous aide d’abord à lire ce qu’il montre déjà.',
      douleur: 'S’il semble avoir mal, c’est le vétérinaire, toujours, et avant tout le reste. La communication animale ne soigne pas.'
    }[k];
    if (MAS) return {
      raideur: ch ? 'Une encolure qui tourne moins bien, un dos qui se raidit : le massage réchauffe et détend ces muscles, à son rythme.' : dog ? 'Il se lève lentement, ne s’étire plus : le massage réchauffe le dos, la nuque et les cuisses, sans forcer.' : 'Un dos moins souple se détend sous des gestes lents, s’il est d’accord. C’est lui qui décide.',
      boiterie: 'Une boiterie, c’est d’abord le vétérinaire. Ensuite, avec son accord, le massage peut accompagner la récupération.',
      comportement: 'Un animal tendu, qui peine à se poser : un massage lent est souvent un vrai moment de détente. Si le changement est soudain, le vétérinaire d’abord.',
      effort: ch ? 'Avant l’effort pour se délier, après pour récupérer : c’est le cœur du massage du cheval de sport.' : 'Après une grosse sortie, une course, un concours : le massage aide les muscles à récupérer.',
      age: 'Un vieux compagnon se raidit : des gestes doux l’aident à garder du confort, en lien avec son vétérinaire.',
      chute: 'Après une chute, le vétérinaire d’abord. Ensuite, le massage aide à relâcher ce qui s’est crispé.',
      bilan: 'Rien de particulier ? Un massage de temps en temps entretient la souplesse et permet de sentir venir les raideurs.'
    }[k];
    return {
      raideur: ch ? 'Une encolure qui tourne mal d’un côté, un dos qui se creuse au montoir : c’est un motif très courant. Je cherche avec les mains où ça manque de mobilité.' : dog ? 'Il ne s’étire plus au réveil, se lève lentement : je regarde son dos, ses hanches, ce qui le retient.' : au ? 'Une raideur se regarde en douceur, chez lui, sans le brusquer.' : 'Il ne se toilette plus le dos, saute moins haut : un manque de souplesse se cherche en douceur, chez lui.',
      boiterie: 'Une boiterie se montre d’abord à votre vétérinaire. Une fois son avis donné, je regarde ce que le reste du corps compense.',
      comportement: 'Il se défend, couche les oreilles, n’aime plus qu’on le touche à un endroit : c’est parfois une gêne physique. Si c’est soudain, le vétérinaire d’abord, puis on regarde ensemble.',
      effort: ch ? 'Après une saison, un concours, une grosse sortie : un bilan aide à récupérer et à voir venir les raideurs.' : 'Après une grosse dépense, une course, un saut raté : un bilan aide à voir ce qui compense.',
      age: 'On ne rajeunit personne. Mais on peut l’aider à rester mobile et à l’aise, en lien avec son vétérinaire.',
      chute: 'Même sans blessure visible, une chute laisse des traces. Après le feu vert du vétérinaire, un contrôle est utile.',
      bilan: 'Un bilan de temps en temps, avant ou après la saison, permet de voir venir. Rien d’obligatoire : c’est vous qui voyez.'
    }[k];
  }

  var MOMENTS = PR === 'osteo' ? [
    ['En arrivant', 'D’abord, on parle.', 'Son âge, son histoire, son travail, ses habitudes, ce que le vétérinaire a déjà vu. Vous le connaissez mieux que personne.'],
    ['Ensuite', 'Je le regarde.', 'À l’arrêt, au pas, parfois au trot ou en cercle. Sa façon de se tenir en dit déjà beaucoup.'],
    ['Puis', 'Les mains.', 'Je teste chaque zone, de la nuque à la queue, puis je travaille en douceur là où ça manque de mobilité. Il a le droit de dire non.'],
    ['Après', 'Du repos.', 'Deux ou trois jours tranquilles, de l’eau, pas de gros effort. Je vous laisse un compte rendu et je reste joignable.']
  ] : MAS ? [
    ['En arrivant', 'D’abord, on parle.', 'Son âge, son activité, ses raideurs, son suivi vétérinaire. S’il y a un doute, on attend l’avis du vétérinaire.'],
    ['Ensuite', 'Il me sent, je l’observe.', 'Je le laisse venir. Je regarde comment il bouge, comment il se couche, ce qu’il évite.'],
    ['Puis', 'Le massage.', 'Des gestes lents, dans le sens du poil d’abord, plus appuyés ensuite si lui est d’accord. S’il s’éloigne, on fait une pause.'],
    ['Après', 'De l’eau et du calme.', 'Il boit, il dort souvent beaucoup. Je vous montre deux ou trois gestes simples à refaire entre deux séances.']
  ] : [
    ['Avant', 'Vos questions.', 'Ce qui vous amène, ce que vous aimeriez comprendre. Je vous demande peu de choses, pour ne pas partir avec des idées toutes faites.'],
    ['Pendant', 'Un temps de calme.', 'Auprès de lui, ou à distance avec une photo. Je me rends disponible et je note ce qui vient, sans trier.'],
    ['Ensuite', 'Ce que j’ai perçu.', 'Je vous le rapporte tel quel, avec mes doutes. À vous de dire ce qui vous parle et ce qui ne colle pas.'],
    ['Et toujours', 'C’est vous qui décidez.', 'Je ne donne ni diagnostic ni consigne. Pour sa santé, c’est le vétérinaire. Pour le reste, personne ne le connaît mieux que vous.']
  ];
  var FAQ = COM ? [
    ['Faut-il être présent ?', 'Pas forcément. La séance peut se faire auprès de lui, ou à distance avec une photo récente où l’on voit bien ses yeux.'],
    ['Est-ce que ça marche ?', 'Je ne vous promets rien. La communication animale n’est pas une science : je vous dis ce que je perçois, avec mes doutes, et vous restez libre de ce que vous en faites.'],
    ['Est-ce que ça remplace le vétérinaire ?', 'Jamais. Pour sa santé, c’est lui. Pour l’éducation, un éducateur ou un comportementaliste. Je viens en plus.'],
    ['Que faut-il préparer ?', 'Son nom, son âge, une photo récente, et les questions que vous vous posez. Le reste vient pendant la séance.']
  ] : [
    ['Combien de séances faut-il ?', MAS ? 'Cela dépend de ce qu’il fait et de son âge. Un cheval de sport au rythme des concours, un vieux chien une fois par mois : on en parle ensemble, sans abonnement.' : 'Souvent une seule, parfois deux ou trois espacées de quelques semaines. Je vous le dis honnêtement à la fin de la première.'],
    ['Faut-il l’avis du vétérinaire ?', 'Pour un problème de santé, oui, toujours d’abord. Pour un moment de confort ou un bilan, ce n’est pas obligatoire, mais je travaille volontiers avec lui.'],
    ['Que préparer avant ma venue ?', 'Un endroit calme et plat, à l’abri, où l’on peut le faire marcher un peu. ' + (LISTE.indexOf('cheval') >= 0 ? 'Un cheval propre et sec, sans avoir travaillé juste avant.' : 'Son coussin ou son panier à portée, pour qu’il se sente chez lui.')],
    ['Il est craintif, ça se passe comment ?', 'On prend le temps. Il a le droit de dire non : on fait des pauses, on le laisse venir, et parfois on revient un autre jour.'],
    ['Et après la séance ?', MAS ? 'De l’eau, du calme, souvent une bonne sieste. Je vous montre deux ou trois gestes simples à refaire.' : 'Du repos deux ou trois jours, de l’eau à volonté, pas de gros effort. Je reste joignable si vous avez une question.']
  ];
  /* une seule espèce : trois portraits de ceux qu'on voit le plus */
  var PROFILS = COM ? ['Celui qui vient d’arriver.', 'Celui qui a changé.', 'Celui qu’on connaît depuis toujours.'] : MAS ? {
    cheval: ['Avant l’effort, pour se délier.', 'Après l’effort, pour récupérer.', 'Au repos, pour son confort.'],
    chien: ['Le chien de sport, après l’effort.', 'Le vieux chien, qui se raidit.', 'Le chien inquiet, qui peine à se poser.'],
    chat: ['Le chat âgé, moins souple.', 'Le chat inquiet.', 'Celui qui aime ça, tout simplement.']
  } : {
    cheval: ['Le cheval de sport, entre deux concours.', 'Le cheval de loisir, qui se raidit.', 'Le vieux compagnon, au pré.'],
    chien: ['Le chiot qui grandit.', 'Le chien de sport ou de travail.', 'Le vieux chien, qui se raidit.'],
    chat: ['Le chaton qui grandit.', 'Le chat qui ne saute plus.', 'Le vieux chat, qui se toilette moins.']
  };
  function profils(s) { return COM ? PROFILS : PROFILS[s]; }
  var SPEC = { sport: 'Chevaux de sport', loisir: 'Chevaux de loisir', senior: 'Animaux âgés', jeune: 'Poulains, chiots, chatons', elevage: 'Élevages', agility: 'Chiens de sport', retraite: 'Chevaux à la retraite', chirurgie: 'Après une opération, avec l’accord du vétérinaire', distance: 'Séances à distance', refuge: 'Animaux adoptés', bovins: 'Bovins', nac: 'Lapins et petits animaux' };
  var specs = (F.specialites || []).map(function (k) { return SPEC[k] || (k.charAt(0).toUpperCase() + k.slice(1)); });

  /* =====================================================================================
     LES LIGNES DU GESTE : le dos de l'animal sur chaque photo de profil, tracé à la main
     (coordonnées en pixels de la photo de 1600 px ; chaque point porte la zone qu'il marque)
     ===================================================================================== */
  var LIGNES = {"profil-01":{"p":[[1312,355],[1252,282],[1150,302],[1040,350],[950,400],[868,442],[720,458],[580,458],[470,456],[385,500],[352,590],[425,700],[468,860],[470,950]],"z":{"regard":0,"tete":1,"encolure":3,"epaules":5,"dos":6,"bassin":8,"queue":9,"appuis":12},"soin":[1,9],"com":[0,12]},"profil-03":{"p":[[712,262],[676,186],[745,245],[820,320],[905,383],[1030,374],[1150,372],[1235,392],[1290,428],[1305,560],[1290,700],[1262,820],[1280,960]],"z":{"regard":0,"tete":1,"encolure":3,"epaules":4,"dos":5,"bassin":7,"queue":8,"appuis":11},"soin":[1,8],"com":[0,11]},"profil-05":{"p":[[333,125],[420,70],[500,140],[548,195],[650,243],[800,237],[960,235],[1085,262],[1150,284],[1170,400],[1205,690],[1160,860]],"z":{"regard":0,"tete":1,"encolure":3,"epaules":4,"dos":5,"bassin":7,"queue":8,"appuis":10},"soin":[1,8],"com":[0,10]},"profil-06":{"p":[[1105,350],[1040,262],[950,318],[880,346],[800,354],[650,357],[500,359],[420,371],[392,388],[370,470],[340,640],[390,860]],"z":{"regard":0,"tete":1,"encolure":2,"epaules":4,"dos":5,"bassin":7,"queue":8,"appuis":10},"soin":[1,8],"com":[0,10]},"profil-09":{"p":[[680,385],[758,345],[800,420],[850,475],[930,503],[1080,511],[1220,524],[1330,563],[1372,630],[1388,700],[1440,780],[1440,890]],"z":{"regard":0,"tete":1,"encolure":3,"epaules":4,"dos":5,"bassin":7,"queue":8,"appuis":10},"soin":[1,8],"com":[0,10]},"profil-10":{"p":[[1130,310],[1035,220],[985,252],[930,330],[870,384],[700,397],[560,408],[460,448],[418,520],[520,640],[600,790],[700,870]],"z":{"regard":0,"tete":1,"encolure":3,"epaules":4,"dos":5,"bassin":7,"queue":8,"appuis":10},"soin":[1,8],"com":[0,10]}};

  /* =====================================================================================
     LES PAGES
     ===================================================================================== */
  var ESP = LISTE[0];
  var telLien = TELN ? 'href="tel:' + TELN + '"' : '';
  var aVille = 'à ' + ville;
  var met = '<span class="met-m">' + e(metier) + '</span> <span class="met-v">' + e(aVille) + '</span>';
  var PAGES = [['accueil', 'Accueil'], ['geste', COM ? 'Ce qu’il montre' : 'Le geste'], ['pourquoi', 'Pourquoi consulter ?'], ['seance', 'La séance'], ['contact', 'Me contacter']];
  function lien(p, t, cls) { return '<a href="#' + p + '" data-aller="' + p + '"' + (cls ? ' class="' + cls + '"' : '') + '>' + t + '</a>'; }
  function bouton(p, t, cls) { return '<a href="#' + p + '" data-aller="' + p + '" class="bt ' + (cls || '') + '">' + t + FL + '</a>'; }
  function titre(t, cls, tag) { tag = tag || 'h2'; return '<' + tag + ' class="t mots ' + (cls || '') + '">' + t + '</' + tag + '>'; }
  function choixEsp(id) {
    if (LISTE.length < 2) return '';
    return '<div class="choix" role="group" aria-label="Choisir l’animal" data-choix="' + id + '">' + LISTE.map(function (s) {
      return '<button type="button" class="pil" data-esp="' + s + '" aria-pressed="' + (s === ESP) + '">' + NOMS[s][0] + '</button>';
    }).join('') + '</div>';
  }

  /* ----- accueil ----- */
  var heros;
  if (!PH.hero) PH.hero = (PH.trio || [])[1] || PH.large;
  if (!PH.trio) PH.trio = [PH.regarde, PH.hero, PH.mains];
  var hk = DISP === 'c' ? null : suivante(PH.hero, 'large');
  if (DISP === 'c') {
    var trio = (PH.trio || []).map(function (k) { return suivante(k); });
    heros = '<section class="heros h-c"><div class="h-txt"><p class="metier mots-l">' + met + '</p>' + titre(e(nom), 'h1', 'h1') + '<p class="sous ar">' + TXT.sous + '</p>' +
      '<div class="actions ar">' + bouton('pourquoi', 'Pourquoi consulter ?', 'plein') + (TEL ? '<a class="bt" ' + telLien + '>' + e(TEL) + '</a>' : bouton('contact', 'Me contacter')) + '</div></div>' +
      '<div class="trio">' + trio.map(function (k, i) { return photo(k, 'tr tr' + i + ' aube-ph', '', '33vw', { prio: true, sansMention: i !== 2 }); }).join('') + '</div></section>';
  } else {
    heros = '<section class="heros h-' + DISP + '"><div class="h-photo aube-ph">' + photo(hk, 'h-ph', '', DISP === 'b' ? '100vw' : '62vw', { prio: true, long: true }) + '<span class="rayon vit" aria-hidden="true"></span></div>' +
      '<div class="h-txt"><p class="metier mots-l">' + met + '</p>' + titre(e(nom), 'h1', 'h1') + '<p class="sous ar">' + TXT.sous + '</p>' +
      '<div class="actions ar">' + bouton('pourquoi', 'Pourquoi consulter ?', 'plein') + (TEL ? '<a class="bt" ' + telLien + '>' + e(TEL) + '</a>' : bouton('contact', 'Me contacter')) + '</div></div></section>';
  }
  var nE = LISTE.length;
  var accueil = heros +
    // je regarde
    '<section class="bloc regarde"><div class="large reg-g"><div class="reg-t"><p class="kicker ar">' + (COM ? 'Avant les mots' : 'Avant les mains') + '</p>' + titre(TXT.regarde[0], 'geant') +
    '<p class="chapo ar">' + TXT.regarde[1] + '</p><div class="actions ar">' + bouton('geste', COM ? 'Voir ce qu’il montre' : 'Suivre le geste') + '</div></div>' +
    '<div class="reg-ph">' + photo(suivante(PH.regarde), 'r1', '', '40vw') + photo(suivante(PH.mains), 'r2', '', '30vw', { court: true }) + '</div></div></section>' +
    // le pré, en grand : une respiration
    (PH.large ? '<section class="panorama">' + photo(suivante(PH.large, 'large'), 'pano', '', '100vw', { long: true }) + '<div class="large pano-t"><p class="ar">' + (COM ? 'Il vous parle déjà. <em>Il suffit de prendre le temps.</em>' : 'Chez lui, au calme, <em>à son rythme.</em>') + '</p></div></section>' : '') +
    // ce qui vous inquiète
    '<section class="bloc fonce signes-a"><div class="large sa-g"><div class="sa-t"><p class="kicker ar">Pourquoi consulter ?</p>' + titre('Ce que vous <em>remarquez.</em>') +
    '<p class="chapo ar">Choisissez ce qui ressemble à ce que vous voyez. Je vous dis franchement si ' + (COM ? 'un temps d’écoute' : 'une séance') + ' peut l’aider, ou s’il faut d’abord appeler le vétérinaire.</p></div>' +
    '<ul class="sa-l">' + SIGNES.filter(function (x) { return x[0] !== 'urgence'; }).slice(0, 6).map(function (x) {
      return '<li class="ar"><a href="#pourquoi" data-aller="pourquoi" data-signe="' + x[0] + '"><span>' + e(x[1]) + '</span>' + FL + '</a></li>';
    }).join('') + '</ul></div></section>' +
    // pour qui
    '<section class="bloc especes n' + nE + '"><div class="large"><div class="es-t"><p class="kicker ar">Pour qui</p>' +
    titre(nE > 1 ? LISTE.map(function (s, i) { var n = NOMS[s][1], v = i < nE - 2 ? ',' : ''; return i ? (i === nE - 1 ? '<em>et ' + n.toLowerCase() + '.</em>' : n.toLowerCase() + v) : n + v; }).join(' ') : '<em>' + NOMS[LISTE[0]][1] + '.</em>') +
    (AUTRES ? '<p class="chapo ar">Et d’autres animaux aussi : dites-moi simplement qui.</p>' : '') + '</div>' +
    '<div class="es-l">' + LISTE.map(function (s, i) {
      return '<a class="es es' + i + '" href="#geste" data-aller="geste" data-va-esp="' + s + '">' + photo(suivante((PH.esp || {})[s]), 'es-ph', NOMS[s][1], (nE > 1 ? 40 : 70) + 'vw', { court: true }) +
        '<span class="es-c"><b>' + NOMS[s][1] + '</b><span>' + TXT.esp[s] + '</span></span></a>';
    }).join('') + (nE === 1 ? '<ul class="profils">' + profils(LISTE[0]).map(function (x) { return '<li class="ar">' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>' + (specs.length ? '<p class="specs ar"><span class="kicker">Ce que je vois le plus</span> ' + specs.map(function (x) { return '<span class="spec">' + e(x) + '</span>'; }).join('') + '</p>' : '') + '</div></section>' +
    // les photos du prospect
    (restantes().length ? '<section class="bloc chez"><div class="large"><p class="kicker ar">En images</p>' + titre('Au quotidien, <em>chez eux.</em>') +
      '<div class="mur n' + Math.min(restantes().length, 6) + '">' + restantes().map(function (p, i) { return photo(p.f, 'mu mu' + (i % 6), '', '33vw'); }).join('') + '</div></div></section>' : '') +
    // ses mots
    '<section class="bloc paroles"><div class="large par-g">' + photo(PH.paroles, 'par-ph', '', '40vw', { court: true }) + '<div class="par-t">' +
    (F.description ? '<p class="kicker ar">' + (prenom ? 'Quelques mots de ' + e(prenom) : 'Quelques mots') + '</p><blockquote class="ar' + (F.description.length > 220 ? ' longue' : '') + '">« ' + e(F.description).replace(/&#39;/g, '’') + ' »</blockquote>' +
      '<p class="sign ar">' + e(prenom || nom) + ', ' + e(metier.toLowerCase()) + ' ' + e(aVille) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</p>' :
      '<p class="kicker ar">Quelques mots de vous</p>' + titre('Ici, <em>votre histoire.</em>') + '<p class="chapo ar">D’où vous venez, pourquoi les animaux, comment vous travaillez. Trois phrases suffisent, avec vos mots à vous.</p><p class="ar">' + emp('Votre histoire, en quelques lignes') + '</p>') +
    '</div></div></section>' +
    // le vétérinaire
    '<section class="bloc veto"><div class="large veto-g">' + titre(TXT.veto[0]) + '<div><p class="chapo ar">' + TXT.veto[1] + '</p><div class="actions ar">' + bouton('pourquoi', 'Quand m’appeler, quand l’appeler lui') + '</div></div></div></section>' +
    // la tournée
    tournee('tournee-a', PH.tournee);

  function tournee(cls, k) {
    var cheval = LISTE.indexOf('cheval') >= 0;
    return '<section class="bloc tournee ' + cls + '"><div class="large tour-g"><div class="tour-t"><p class="kicker ar">La tournée</p>' + titre('Je viens <em>à lui.</em>', 'geant') +
      '<p class="chapo ar">' + (cheval ? 'Écuries, pensions, élevages, particuliers' : 'À la maison, en élevage, en pension') + ' : il reste chez lui, au calme, et c’est moi qui me déplace ' + e(ou) + '.</p>' +
      '<p class="communes ar">' + ((F.communes || []).length ? F.communes.map(function (c) { return '<span>' + e(c) + '</span>'; }).join('') + '<span class="et">et autour</span>' :
        '<span>' + e(ville) + '</span>' + emp('Vos communes de tournée') + emp('Vos jours de passage')) + '</p>' +
      (TEL ? '<p class="tel-g ar"><a ' + telLien + '>' + e(TEL) + '</a></p>' : '') + '<div class="actions ar">' + bouton('contact', 'Parlez-moi de lui', 'plein') + '</div></div>' +
      photo(k, 'tour-ph', '', '45vw', { court: true }) + '</div></section>';
  }

  /* ----- le geste ----- */
  var Z0 = zones(ESP);
  var geste = '<section class="p-tete"><div class="large pt-g"><div><p class="kicker ar">' + (COM ? 'Lire son corps' : 'Le geste') + '</p>' + titre(TXT.geste[0], '', 'h1') + '</div>' +
    '<div><p class="chapo ar">' + TXT.geste[1] + '</p>' + choixEsp('geste') + '</div></div></section>' +
    '<section class="ligne-s" id="ligne-s"><div class="ls-g"><div class="ls-fixe"><div class="ls-cadre" id="ls-cadre"></div></div>' +
    '<div class="ls-zones" id="ls-zones"></div></div></section>' +
    '<section class="bloc fonce suite"><div class="large suite-g">' + titre(COM ? 'Il vous a dit <em>quelque chose ?</em>' : 'Vous avez reconnu <em>quelque chose ?</em>', 'geant') +
    '<div><p class="chapo ar">' + (COM ? 'Ces signaux se lisent tous les jours. Si l’un d’eux vous interroge, on peut en parler. Et si son comportement a changé d’un coup, le vétérinaire d’abord.' : 'Un signe seul ne veut pas dire grand-chose. Plusieurs, qui durent, méritent qu’on s’y arrête. Et s’il souffre, le vétérinaire d’abord.') + '</p>' +
    '<div class="actions ar">' + bouton('pourquoi', 'Pourquoi consulter ?', 'plein') + bouton('contact', 'Parlez-moi de lui') + '</div></div></div></section>';

  /* ----- pourquoi consulter ----- */
  var animaux = LISTE.concat(AUTRES ? ['autre'] : []);
  var pourquoi = '<section class="p-tete"><div class="large pt-g"><div><p class="kicker ar">Avant d’appeler</p>' + titre('Pourquoi <em>consulter ?</em>', '', 'h1') + '</div>' +
    '<div><p class="chapo ar">Choisissez votre animal et ce que vous observez. Je vous dis honnêtement si ' + (COM ? 'un temps d’écoute' : 'une séance') + ' peut l’aider, toujours en complément du suivi vétérinaire. Votre réponse devient ensuite votre demande.</p></div></div></section>' +
    '<section class="pq"><div class="large pq-g"><div class="pq-q">' +
    '<fieldset class="q ar' + (animaux.length < 2 ? ' seul' : '') + '"><legend><span class="kicker">Votre animal</span></legend><div class="pq-esp n' + animaux.length + '">' + animaux.map(function (s) {
      var k = s === 'autre' ? null : (PH.pourquoi || {})[s];
      return '<button type="button" class="pq-a" data-esp="' + s + '" aria-pressed="' + (s === ESP) + '">' + (k ? '<span class="pq-ph">' + img(k, '', '20vw') + '</span>' : '<span class="pq-ph vide"></span>') + '<span class="pq-n">' + (s === 'autre' ? 'Un autre' : NOMS[s][0]) + '</span></button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset class="q ar"><legend><span class="kicker">Ce que vous observez</span> <span class="aide">plusieurs réponses possibles</span></legend><div class="puces" id="pq-signes">' + SIGNES.map(function (x) {
      return '<button type="button" class="pil' + (x[2] === 'u' ? ' urg' : '') + '" data-signe="' + x[0] + '" aria-pressed="false">' + e(x[1]) + '</button>';
    }).join('') + '</div></fieldset></div>' +
    '<div class="pq-r" id="pq-r" aria-live="polite"></div></div></section>' +
    '<section class="bloc veto"><div class="large veto-g">' + titre(TXT.veto[0]) + '<div><p class="chapo ar">' + TXT.veto[1] + '</p></div></div></section>';

  /* ----- la séance ----- */
  var seance = '<section class="p-tete"><div class="large pt-g"><div><p class="kicker ar">La séance</p>' + titre(TXT.seance[0], '', 'h1') + '</div><div><p class="chapo ar">' + TXT.seance[1] + '</p></div></div></section>' +
    '<section class="moments" id="moments"><svg class="mo-ligne" aria-hidden="true" focusable="false"><path class="mo-trace"/><path class="mo-l"/><circle class="mo-main" r="6"/></svg>' + MOMENTS.map(function (m, i) {
      return '<div class="mo mo' + i + '"><div class="large mo-g">' + photo(suivante((PH.seance || [])[i]), 'mo-ph', '', '55vw', { court: true }) +
        '<div class="mo-t"><p class="kicker ar">' + m[0] + '</p>' + titre(m[1]) + '<p class="chapo ar">' + m[2] + '</p></div></div></div>';
    }).join('') + '</section>' +
    '<section class="bloc paille"><div class="large tarifs-g"><div><p class="kicker ar">Les tarifs</p>' + titre('Ici, <em>vos tarifs.</em>') + '<p class="chapo ar">Vos prix à vous, tels que vous les fixez, affichés clairement : on n’aime pas les surprises, les animaux non plus.</p></div>' +
    '<ul class="prix">' + LISTE.map(function (s) { return '<li class="ar"><b>' + (COM ? 'Séance, ' + NOMS[s][0].toLowerCase() : NOMS[s][0]) + '</b>' + EX + '<span class="eur">€</span></li>'; }).join('') +
    (COM ? '<li class="ar"><b>À distance, sur photo</b>' + EX + '<span class="eur">€</span></li>' : '') +
    '<li class="ar"><b>Déplacement</b>' + EX + '</li><li class="ar"><b>Règlement</b>' + EX + '</li></ul></div></section>' +
    '<section class="bloc cadre"><div class="large veto-g">' + titre(TXT.cadre[0]) + '<div><p class="chapo ar">' + TXT.cadre[1] + '</p><p class="ar">' + emp(TXT.cadre[2]) + '</p></div></div></section>' +
    '<section class="bloc faq"><div class="large faq-g"><div><p class="kicker ar">Les questions qu’on me pose</p>' + titre('Avant <em>de m’appeler.</em>') + '</div><div class="qr">' +
    FAQ.map(function (x, i) { return '<div class="qr-i ar"><button type="button" aria-expanded="false" aria-controls="qr' + i + '" id="qb' + i + '"><span>' + e(x[0]) + '</span><i aria-hidden="true"></i></button><div class="qr-r" id="qr' + i + '" role="region" aria-labelledby="qb' + i + '"><p>' + e(x[1]) + '</p></div></div>'; }).join('') +
    '</div></div></section>';

  /* ----- me contacter ----- */
  var contact = '<section class="p-tete"><div class="large pt-g"><div><p class="kicker ar">Me contacter</p>' + titre('Parlez-moi <em>de lui.</em>', '', 'h1') + '</div>' +
    '<div><p class="chapo ar">Dites-moi qui il est et ce que vous avez remarqué. Je vous rappelle pour fixer le jour.</p></div></div></section>' +
    '<section class="dem"><div class="large dem-g"><form class="dem-q" id="dem" onsubmit="return false">' +
    '<fieldset class="q ar' + (animaux.length < 2 ? ' seul' : '') + '"><legend><span class="kicker">Qui est-ce ?</span></legend><div class="puces" id="d-esp">' + animaux.map(function (s) { return '<button type="button" class="pil" data-esp="' + s + '" aria-pressed="' + (s === ESP) + '">' + (s === 'autre' ? 'Un autre animal' : NOMS[s][0]) + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="q deux ar"><div><label for="d-nom">Son nom</label><input id="d-nom" type="text" maxlength="40" autocomplete="off" placeholder="Nougat"></div><div><label for="d-age">Son âge</label><input id="d-age" type="text" maxlength="20" autocomplete="off" placeholder="12 ans"></div></div>' +
    '<fieldset class="q ar"><legend><span class="kicker">Ce que vous avez remarqué</span></legend><div class="puces" id="d-signes">' + SIGNES.map(function (x) { return '<button type="button" class="pil' + (x[2] === 'u' ? ' urg' : '') + '" data-signe="' + x[0] + '" aria-pressed="false">' + e(x[1]) + '</button>'; }).join('') + '</div>' +
    '<label class="cache" for="d-plus">Autre chose</label><textarea id="d-plus" maxlength="240" rows="2" placeholder="Autre chose ? Depuis quand ?"></textarea></fieldset>' +
    '<div class="q deux ar"><div><label for="d-ville">Où il vit</label><input id="d-ville" type="text" maxlength="50" autocomplete="off" placeholder="Votre commune"></div><div><label for="d-moi">Votre prénom</label><input id="d-moi" type="text" maxlength="40" autocomplete="given-name" placeholder="Pour signer"></div></div>' +
    '<fieldset class="q ar"><legend><span class="kicker">Son vétérinaire l’a vu récemment ?</span></legend><div class="puces" id="d-veto"><button type="button" class="pil" data-v="oui" aria-pressed="false">Oui</button><button type="button" class="pil" data-v="non" aria-pressed="false">Pas encore</button></div></fieldset></form>' +
    '<div class="dem-m"><div class="lettre ar"><div class="lettre-ph" id="lettre-ph"></div><p class="kicker">Votre message</p><p id="msg" class="msg" aria-live="polite"></p>' +
    '<div class="actions">' + (MOB ? '<a class="bt plein" id="d-sms" href="sms:' + MOB + '">Envoyer par SMS' + FL + '</a>' : '') + (F.mail ? '<a class="bt' + (MOB ? '' : ' plein') + '" id="d-mail" href="mailto:' + e(F.mail) + '">Envoyer par mail' + FL + '</a>' : '') + (TEL ? '<a class="bt" ' + telLien + '>Appeler</a>' : '') +
    (!MOB && !F.mail && !TEL ? emp('Votre numéro ou votre adresse mail') : '') + '</div>' +
    '<p class="legende">Aucun paiement en ligne.</p></div></div></div></section>' + tournee('tournee-c', PH.contact);

  /* ----- le site ----- */
  var navH = PAGES.map(function (p) { return lien(p[0], e(p[1])); }).join('');
  var h = [];
  h.push('<div class="apercu"><p>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>');
  h.push('<header class="tete"><a class="logo" href="#accueil" data-aller="accueil"><b>' + e(nom) + '</b><small>' + e(metier) + ' ' + e(aVille) + '</small></a><nav class="menu" aria-label="Pages">' + navH + '</nav>' +
    (TEL ? '<a class="bt petit plein tel-h" ' + telLien + '>Appeler</a>' : '<a class="bt petit plein tel-h" href="#contact" data-aller="contact">Me contacter</a>') +
    '<button type="button" class="burger" aria-expanded="false" aria-controls="feuille"><span></span><span></span><b class="cache">Menu</b></button></header>');
  h.push('<div class="feuille" id="feuille" role="dialog" aria-modal="true" aria-label="Menu"><div class="f-in"><button type="button" class="fermer">Fermer</button><nav>' + navH + '</nav>' +
    (TEL ? '<a class="f-tel" ' + telLien + '>' + e(TEL) + '</a>' : '') + '<p class="f-m">' + e(metier) + ' ' + e(aVille) + '</p></div></div>');
  h.push('<main id="contenu">' + [['accueil', accueil], ['geste', geste], ['pourquoi', pourquoi], ['seance', seance], ['contact', contact]].map(function (p) {
    return '<div class="page" id="page-' + p[0] + '" data-page="' + p[0] + '">' + p[1] + '</div>';
  }).join('') + '</main>');
  var plus = COM ? ['Une page par espèce', 'Les séances à distance', 'Vos ateliers d’initiation', 'Les questions qu’on vous pose', 'Vos avis', 'La prise de rendez-vous'] :
    ['Une page par espèce', 'Vos secteurs de tournée', 'Vos stages et ateliers', 'Les questions qu’on vous pose', 'Vos avis clients', 'La prise de rendez-vous'];
  h.push('<footer class="pied"><div class="large pied-g"><div class="pied-n"><p class="pied-nom">' + e(nom) + '</p><p class="pied-m">' + e(metier) + ' ' + e(aVille) + '</p>' +
    (TEL ? '<p class="pied-tel"><a ' + telLien + '>' + e(TEL) + '</a></p>' : '') + (F.mail ? '<p><a href="mailto:' + e(F.mail) + '">' + e(F.mail) + '</a></p>' : '') +
    (F.instagram ? '<p>Instagram : ' + e(F.instagram) + '</p>' : '') + (F.facebook ? '<p>Facebook : ' + e(F.facebook) + '</p>' : '') + '</div>' +
    '<div><p class="kicker">Les pages</p><ul class="pied-l">' + PAGES.map(function (p) { return '<li>' + lien(p[0], e(p[1])) + '</li>'; }).join('') + '</ul></div>' +
    '<div><p class="kicker">Et toutes celles que vous voulez</p><p class="pied-p">Ce site peut avoir autant de pages qu’il vous faut. Par exemple :</p><ul class="pied-l plus">' + plus.map(function (t) { return '<li>' + lien('contact', '+ ' + e(t)) + '</li>'; }).join('') + '</ul></div></div>' +
    '<div class="large pied-b"><p class="note">' + TXT.pied + '</p>' + ((F.credits || []).length ? '<p class="credits">Photos d’illustration (Pexels) : ' + F.credits.map(e).join(', ') + '.</p>' : '') +
    '<div class="kz-bas"><p>Cette maquette vous plaît ? Répondez simplement au message.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></div></footer>');
  // l'ouverture : la nuit d'écurie, un rai de lumière qui passe sur le nom, puis le jour qui se lève sur l'accueil
  if (H.classList.contains('ouverture-active')) h.push('<div class="ouv" aria-hidden="true"><div class="ouv-nuit"></div><div class="ouv-rai"></div><div class="ouv-crete"></div><p class="ouv-nom"><span></span></p></div>');
  // la transition de page : une lumière rasante traverse l'écran
  h.push('<div class="passage" aria-hidden="true"><div class="pa-v"><p class="pa-t"></p></div></div>');
  document.body.insertAdjacentHTML('afterbegin', h.join('').replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« '));
  document.title = F.titre || nom;

  /* ----- les titres, mot à mot ----- */
  $$('.mots').forEach(function (el) {
    var i = 0;
    (function passe(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.replace(/ ([?!:;»])/g, ' $1').replace(/(«) /g, '$1 ').split(/([ \t\n\r]+)/).forEach(function (w) { // 10/12 : \s coupait aussi l'espace insécable, le « ? » partait seul à la ligne
            if (!w) return;
            if (/^[ \t\n\r]+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var m = document.createElement('span'); m.className = 'm'; var s = document.createElement('span'); s.textContent = w; s.style.transitionDelay = (0.06 * i++) + 's'; m.appendChild(s); frag.appendChild(m);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1) passe(c);
      });
    })(el);
  });

  /* =====================================================================================
     LE MOUVEMENT
     ===================================================================================== */
  var lenis = null;
  if (window.Lenis && !FIXE) {
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false });
    var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
    requestAnimationFrame(boucle);
  }
  function hautDeur() { return window.scrollY || window.pageYOffset || 0; }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  // arrivées : une seule vigie, chaque élément joue une fois
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }) : null;
  // ce qui respire s'arrête hors de l'écran
  var vigieHors = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '10% 0px' }) : null;
  function surveiller(racine) {
    $$('.ar, .mots, .mots-l, .ph', racine).forEach(function (n) { if (n.classList.contains('vu')) return; if (vigie && !CALME) vigie.observe(n); else n.classList.add('vu'); });
    if (vigieHors) $$('.ph, .vit', racine).forEach(function (n) { vigieHors.observe(n); });
  }

  /* ----- les pages ----- */
  var passage = $('.passage');
  var courante = null, enCours = false;
  function pageDe(hash) { var p = (hash || '').replace('#', ''); return PAGES.some(function (x) { return x[0] === p; }) ? p : 'accueil'; }
  function montrer(p) {
    $$('.page').forEach(function (s) { s.classList.toggle('actif', s.getAttribute('data-page') === p); });
    $$('.menu a, .feuille a[data-aller]').forEach(function (a) { if (a.getAttribute('data-aller') === p) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = p;
    var t = PAGES.filter(function (x) { return x[0] === p; })[0][1];
    document.title = (p === 'accueil' ? '' : t + ', ') + (F.titre || nom);
    enHaut();
    if (lenis) lenis.resize();
    if (!H.classList.contains('ouverture-active')) surveiller($('#page-' + p));
    if (p === 'geste') ligneMesurer();
    if (p === 'seance') { momentsMesurer(); setTimeout(momentsMesurer, 900); }
  }
  function allerA(p) {
    if (enCours) return;
    if (p === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.1 }); else window.scrollTo(0, 0); return; }
    if (CALME || !courante) { montrer(p); return; }
    enCours = true;
    // 10/12 : la bande de lumière ne répète plus le nom de la page (on vient de le lire dans le menu, la page le redit)
    $('.pa-t', passage).textContent = '';
    passage.classList.remove('sort'); passage.classList.add('entre');
    setTimeout(function () {
      montrer(p);
      passage.classList.add('sort');
      setTimeout(function () { passage.classList.add('sans'); passage.classList.remove('entre', 'sort'); void passage.offsetWidth; passage.classList.remove('sans'); enCours = false; }, 950);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-aller]');
    if (!a) return;
    ev.preventDefault();
    fermerFeuille();
    var sg = a.getAttribute('data-signe');
    if (sg) { etat.signes = [sg]; majChoix(); }
    var ve = a.getAttribute('data-va-esp');
    if (ve) choisirEsp(ve);
    var p = a.getAttribute('data-aller');
    if (location.hash !== '#' + p) history.pushState(null, '', '#' + p);
    allerA(p);
  });
  window.addEventListener('popstate', function () { allerA(pageDe(location.hash)); });

  /* ----- le menu du téléphone ----- */
  var feuille = $('.feuille'), burger = $('.burger');
  function fermerFeuille() { if (!feuille.classList.contains('ouverte')) return; feuille.classList.remove('ouverte'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { feuille.classList.add('ouverte'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); $('.fermer', feuille).focus(); });
  $('.fermer', feuille).addEventListener('click', fermerFeuille);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerFeuille(); });

  /* ----- les questions ----- */
  $$('.qr button').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(o));
      if (lenis) setTimeout(function () { lenis.resize(); }, 650);
    });
  });

  /* =====================================================================================
     LA LIGNE DU GESTE : elle suit le dos au défilement, et chaque zone s'allume
     ===================================================================================== */
  var lsCadre = $('#ls-cadre'), lsZones = $('#ls-zones');
  var L = { len: 0, arcs: [], blocs: [], top: 0, i: -1, chemin: null, lum: [] };
  function lisse(pts) {
    // Catmull-Rom vers Bézier : une ligne douce qui passe par chaque point
    var d = 'M' + pts[0][0] + ' ' + pts[0][1];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      d += ' C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0] + ' ' + p2[1];
    }
    return d;
  }
  function rendreLigne() {
    var k = (PH.profil || {})[ESP];
    var Lg = LIGNES[k];
    var d = DIM[k] || [1600, 1067];
    var Z = zones(ESP);
    if (!Lg) { lsCadre.innerHTML = ''; return; }
    // la partie du trajet qui sert : de la nuque à la queue (soin), ou de l'œil aux appuis (communication)
    var pts = Lg.p.slice(COM ? Lg.com[0] : Lg.soin[0], (COM ? Lg.com[1] : Lg.soin[1]) + 1);
    var marques = Z.map(function (z) { var j = Lg.z[z[0]]; return Lg.p[j]; });
    lsCadre.style.setProperty('--ratio', (d[0] / d[1]).toFixed(4));
    lsCadre.innerHTML = '<svg viewBox="0 0 ' + d[0] + ' ' + d[1] + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + e(NOMS[ESP][0]) + ' de profil : la ligne suit son dos">' +
      '<defs><radialGradient id="lumz"><stop offset="0" stop-color="var(--lumiere)" stop-opacity=".85"/><stop offset=".45" stop-color="var(--lumiere)" stop-opacity=".35"/><stop offset="1" stop-color="var(--lumiere)" stop-opacity="0"/></radialGradient></defs>' +
      '<image href="' + src(k) + '" width="' + d[0] + '" height="' + d[1] + '" preserveAspectRatio="xMidYMid slice"/>' +
      '<rect class="ls-voile" width="' + d[0] + '" height="' + d[1] + '"/>' +
      marques.map(function (m, i) { return '<circle class="ls-lum" data-i="' + i + '" cx="' + m[0] + '" cy="' + m[1] + '" r="' + Math.round(d[0] * 0.075) + '" fill="url(#lumz)"/>'; }).join('') +
      '<path class="ls-trace" d="' + lisse(pts) + '"/><path class="ls-ombre" id="ls-ombre" d="' + lisse(pts) + '"/><path class="ls-ligne" id="ls-ligne" d="' + lisse(pts) + '"/>' +
      '<circle class="ls-main" id="ls-main" r="' + Math.round(d[0] * 0.007) + '" cx="' + pts[0][0] + '" cy="' + pts[0][1] + '"/></svg>' +
      marques.map(function (m, i) { return '<span class="ls-nom" data-i="' + i + '" style="left:' + (m[0] / d[0] * 100).toFixed(2) + '%;top:' + (m[1] / d[1] * 100).toFixed(2) + '%">' + e(Z[i][1]) + '</span>'; }).join('') +
      (estPro(k) ? '' : '<span class="ill">Photo d’illustration</span>');
    lsZones.innerHTML = fin(Z.map(function (z, i) {
      return '<article class="lz" data-i="' + i + '"><p class="lz-n kicker">' + e(NOMS[ESP][0]) + '</p><h2 class="lz-t">' + e(z[1]) + '</h2>' +
        '<p class="lz-a"><b>' + TXT.geste[2] + '</b>' + e(z[2]) + '</p>' + (z[3] ? '<p class="lz-b"><b>' + TXT.geste[3] + '</b>' + e(z[3]) + '</p>' : '') + '</article>';
    }).join(''));
    L.chemin = $('#ls-ligne');
    L.main = $('#ls-main');
    L.len = L.chemin.getTotalLength();
    // où tombe chaque zone le long de la ligne
    L.arcs = marques.map(function (m) {
      var best = 0, bd = 1e12;
      for (var s = 0; s <= 240; s++) { var q = L.chemin.getPointAtLength(L.len * s / 240), dd = (q.x - m[0]) * (q.x - m[0]) + (q.y - m[1]) * (q.y - m[1]); if (dd < bd) { bd = dd; best = L.len * s / 240; } }
      return best;
    });
    L.arcs[L.arcs.length - 1] = L.len;
    // la main du praticien : quelques points précalculés, jamais de lecture de mise en page au défilement
    L.pts = []; for (var s2 = 0; s2 <= 200; s2++) { var q2 = L.chemin.getPointAtLength(L.len * s2 / 200); L.pts.push([q2.x, q2.y]); }
    L.ombre = $('#ls-ombre');
    [L.chemin, L.ombre].forEach(function (c) { c.style.strokeDasharray = L.len + ' ' + L.len; c.style.strokeDashoffset = L.len; });
    L.lum = $$('.ls-lum', lsCadre); L.noms = $$('.ls-nom', lsCadre); L.zs = $$('.lz', lsZones);
    L.i = -1;
    ligneMesurer();
  }
  function ligneMesurer() {
    if (!L.zs || courante !== 'geste') return;
    var y = hautDeur();
    L.blocs = L.zs.map(function (z) { var r = z.getBoundingClientRect(); return [r.top + y, r.height]; });
    L.vh = window.innerHeight;
    // l'épaisseur de la ligne en unités de la photo, pour garder environ 2,6 px à l'écran (les tirets se comptent dans ces unités)
    var k = (PH.profil || {})[ESP], d = DIM[k] || [1600, 1067], rc = lsCadre.getBoundingClientRect();
    var ech = Math.max(rc.width / d[0], rc.height / d[1]) || 0.5;
    L.chemin.style.strokeWidth = (2.6 / ech).toFixed(2);
    L.ombre.style.strokeWidth = (6.5 / ech).toFixed(2);
    var tr = $('.ls-trace', lsCadre); if (tr) tr.style.strokeWidth = (1.4 / ech).toFixed(2);
    ligneMaj(y);
  }
  function ligneMaj(y) {
    if (!L.blocs.length || courante !== 'geste') return;
    var c = y + L.vh * 0.55, i = -1, f = 0;
    for (var j = 0; j < L.blocs.length; j++) if (c >= L.blocs[j][0]) i = j;
    if (i >= 0) f = Math.min(1, (c - L.blocs[i][0]) / (L.blocs[i][1] * 0.6));
    var a0 = i <= 0 ? 0 : L.arcs[i - 1], a1 = i < 0 ? 0 : L.arcs[i];
    var lg = i < 0 ? Math.max(0, Math.min(1, 1 - (L.blocs[0][0] - c) / (L.vh * 0.5))) * L.arcs[0] * 0.5 : a0 + (a1 - a0) * (1 - Math.pow(1 - f, 2));
    L.chemin.style.strokeDashoffset = L.ombre.style.strokeDashoffset = (L.len - lg).toFixed(1);
    var pt = L.pts[Math.round(lg / L.len * 200)];
    if (pt) L.main.setAttribute('transform', 'translate(' + (pt[0] - L.pts[0][0]).toFixed(1) + ' ' + (pt[1] - L.pts[0][1]).toFixed(1) + ')');
    var actif = i >= 0 && f > 0.55 ? i : i - 1;
    if (actif !== L.i) {
      L.i = actif;
      L.lum.forEach(function (n, k) { n.classList.toggle('on', k <= actif); n.classList.toggle('ici', k === actif); });
      L.noms.forEach(function (n, k) { n.classList.toggle('on', k === actif); });
      L.zs.forEach(function (n, k) { n.classList.toggle('on', k === Math.max(0, i)); });
    }
  }
  /* la séance : la même ligne descend d'un moment à l'autre, comme la main qui continue */
  var M = { el: $('#moments'), len: 0, top: 0, h: 0 };
  function momentsMesurer() {
    if (!M.el || courante !== 'seance') return;
    var y = hautDeur(), r = M.el.getBoundingClientRect(), W = r.width, Hh = r.height;
    var svg = $('.mo-ligne', M.el); svg.setAttribute('viewBox', '0 0 ' + Math.round(W) + ' ' + Math.round(Hh));
    var etroit = W < 860;
    var pts = $$('.mo', M.el).map(function (m, i) {
      var t = $('.mo-t', m).getBoundingClientRect(), ph = $('.mo-ph', m).getBoundingClientRect();
      var x = etroit ? 12 : (i % 2 ? ph.left - r.left - (ph.left - t.right) / 2 : t.left - r.left - (t.left - ph.right) / 2);
      return [x, t.top - r.top + 14];
    });
    if (!pts.length) return;
    pts.unshift([pts[0][0], 0]); pts.push([pts[pts.length - 1][0], Hh]);
    var d = lisse(pts.map(function (p) { return [Math.round(p[0]), Math.round(p[1])]; }));
    $('.mo-trace', svg).setAttribute('d', d);
    M.l = $('.mo-l', svg); M.l.setAttribute('d', d); M.main = $('.mo-main', svg);
    M.len = M.l.getTotalLength();
    M.pts = []; for (var s = 0; s <= 300; s++) { var q = M.l.getPointAtLength(M.len * s / 300); M.pts.push([q.x, q.y]); }
    M.l.style.strokeDasharray = M.len + ' ' + M.len;
    M.top = r.top + y; M.h = Hh; M.vh = window.innerHeight;
    momentsMaj(y);
  }
  function momentsMaj(y) {
    if (!M.len || courante !== 'seance') return;
    var f = Math.max(0, Math.min(1, (y + M.vh * 0.62 - M.top) / M.h));
    M.l.style.strokeDashoffset = (M.len * (1 - f)).toFixed(1);
    var p = M.pts[Math.round(f * 300)];
    M.main.setAttribute('transform', 'translate(' + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ')');
  }
  function auDefilement(y) { ligneMaj(y); momentsMaj(y); }
  if (lenis) lenis.on('scroll', function (l) { auDefilement(l.scroll); }); else window.addEventListener('scroll', function () { auDefilement(hautDeur()); }, { passive: true });
  var rT; window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { ligneMesurer(); momentsMesurer(); }, 150); });
  window.addEventListener('load', function () { ligneMesurer(); momentsMesurer(); });

  /* ----- l'espèce choisie, partout ----- */
  function choisirEsp(s) {
    if (!NOMS[s] && s !== 'autre') return;
    etat.esp = s;
    if (NOMS[s] && s !== ESP) { ESP = s; rendreLigne(); }
    majChoix();
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-esp]');
    if (b) { choisirEsp(b.getAttribute('data-esp')); if (b.closest('[data-choix="geste"]') && lenis) setTimeout(function () { lenis.resize(); ligneMesurer(); }, 60); }
  });

  /* =====================================================================================
     POURQUOI CONSULTER ? puis LA DEMANDE : un seul état, deux pages
     ===================================================================================== */
  var etat = { esp: ESP, signes: [], veto: '' };
  var pqR = $('#pq-r');
  function libelle(k) { return (SIGNES.filter(function (x) { return x[0] === k; })[0] || [k, k])[1]; }
  function genre(k) { return (SIGNES.filter(function (x) { return x[0] === k; })[0] || [])[2] || ''; }
  function majChoix() {
    $$('button[data-esp]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-esp') === etat.esp)); });
    $$('button[data-signe]').forEach(function (b) { b.setAttribute('aria-pressed', String(etat.signes.indexOf(b.getAttribute('data-signe')) >= 0)); });
    $$('#d-veto button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === etat.veto)); });
    rendreReponse(); ecrire();
    var lp = $('#lettre-ph'), kk = etat.esp === 'autre' ? null : (PH.esp || {})[etat.esp];
    if (lp && lp.getAttribute('data-k') !== String(kk)) { lp.setAttribute('data-k', String(kk)); lp.innerHTML = kk ? img(kk, '', '40vw') : ''; lp.classList.toggle('vide', !kk); }
  }
  function rendreReponse() {
    var s = etat.esp, sg = etat.signes;
    var urg = sg.filter(function (k) { return genre(k) === 'u'; }).length > 0;
    var vet = sg.filter(function (k) { return genre(k) === 'v'; }).length > 0;
    var k = s === 'autre' ? null : (PH.esp || {})[s];
    var qui = s === 'autre' ? 'votre animal' : NOMS[s][2];
    var verdict, cls;
    if (!sg.length) { verdict = 'Dites-moi ce que vous voyez.'; cls = 'attente'; }
    else if (urg) { verdict = 'D’abord, <em>le vétérinaire.</em>'; cls = 'urg'; }
    else if (vet) { verdict = 'Le vétérinaire d’abord, <em>puis ' + (COM ? 'un temps d’écoute.' : MAS ? 'le massage.' : 'une séance.') + '</em>'; cls = 'vet'; }
    else { verdict = TXT.verdict.replace(/(peut[^.]*\.)$/, '<em>$1</em>'); cls = 'oui'; }
    pqR.className = 'pq-r ' + cls;
    pqR.innerHTML = fin((k ? '<div class="pq-rph">' + img(k, '', '30vw') + '</div>' : '') + '<div class="pq-rt"><p class="kicker">Pour ' + e(qui) + '</p><p class="pq-v">' + verdict + '</p>' +
      (sg.length ? '<ul class="pq-l">' + sg.map(function (x) { return '<li><b>' + e(libelle(x)) + '.</b> ' + e(reponse(x, s)) + '</li>'; }).join('') + '</ul>' :
        '<p class="pq-vide">Touchez un ou plusieurs signes à gauche' + (window.innerWidth < 900 ? ', juste au-dessus' : '') + ' : la réponse s’écrit ici.</p>') +
      '<p class="pq-c">' + (COM ? 'Sans promesse, et toujours en plus du vétérinaire, jamais à sa place.' : 'Toujours en complément du suivi vétérinaire, jamais à sa place.') + '</p>' +
      '<div class="actions">' + (urg ? (TEL ? '<a class="bt" ' + telLien + '>M’appeler après</a>' : '') : bouton('contact', 'En faire ma demande', 'plein')) + '</div></div>');
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-signe]');
    if (b) {
      var k = b.getAttribute('data-signe'), j = etat.signes.indexOf(k);
      if (j >= 0) etat.signes.splice(j, 1); else etat.signes.push(k);
      majChoix();
      return;
    }
    var v = ev.target.closest('#d-veto button');
    if (v) { etat.veto = etat.veto === v.getAttribute('data-v') ? '' : v.getAttribute('data-v'); majChoix(); }
  });
  ['d-nom', 'd-age', 'd-ville', 'd-moi', 'd-plus'].forEach(function (id) { var n = $('#' + id); if (n) n.addEventListener('input', ecrire); });
  function val(id) { var n = $('#' + id); return n ? n.value.trim() : ''; }
  function ecrire() {
    var s = etat.esp, nA = val('d-nom'), age = val('d-age'), plusT = val('d-plus'), lieu = val('d-ville'), moi = val('d-moi');
    var qui = nA || (s === 'autre' ? 'mon animal' : NOMS[s][2]);
    var t = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je vous écris pour ' + qui + (nA && s !== 'autre' ? ', ' + NOMS[s][2] : '') + (age ? ', ' + age : '') + '.';
    if (etat.signes.length) t += ' Ce que j’ai remarqué : ' + etat.signes.map(function (k) { return libelle(k).charAt(0).toLowerCase() + libelle(k).slice(1); }).join(', ') + '.';
    if (plusT) t += ' ' + plusT.replace(/\s+$/, '') + (/[.!?]$/.test(plusT) ? '' : '.');
    if (lieu) t += ' ' + (s === 'cheval' ? 'Il est à ' : 'Nous sommes à ') + lieu + '.';
    if (etat.veto === 'oui') t += ' Son vétérinaire l’a vu récemment.';
    else if (etat.veto === 'non') t += ' Son vétérinaire ne l’a pas encore vu.';
    t += COM ? ' Pourrions-nous prendre un temps pour lui ?' : MAS ? ' Pourriez-vous venir le masser ?' : ' Une séance pourrait-elle l’aider ?';
    if (moi) t += ' ' + moi;
    t = fin(t);
    var m = $('#msg'); if (m) m.textContent = t;
    var sms = $('#d-sms'); if (sms) sms.href = 'sms:' + MOB + '?&body=' + encodeURIComponent(t);
    var mail = $('#d-mail'); if (mail) mail.href = 'mailto:' + F.mail + '?subject=' + encodeURIComponent('Pour ' + qui) + '&body=' + encodeURIComponent(t);
  }

  /* =====================================================================================
     LE DÉPART : l'ouverture (07/12). La page est déjà là, dans la nuit de l'écurie ; un rai de lumière rasante entre par la
     gauche et passe sur le nom au rythme du chargement ; puis le jour se lève en biais sur tout l'accueil (le même angle que la
     lumière des photos) et le nom éclairé devient le titre. ?sansbonjour la saute, ?calme=1 aussi.
     ===================================================================================== */
  rendreLigne();
  montrer(pageDe(location.hash));
  majChoix();
  function leJour() { H.classList.add('jour'); }
  var ouv = $('.ouv');
  if (ouv && H.classList.contains('ouverture-active')) {
    if (lenis) lenis.stop();
    var oPage = $('#page-' + courante), oH1 = $('h1', oPage);
    var oNuit = $('.ouv-nuit', ouv), oRai = $('.ouv-rai', ouv), oCrete = $('.ouv-crete', ouv), oNom = $('.ouv-nom', ouv), oNomI = oNom.firstChild;
    var oBorne = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
    var oDouce = function (x) { x = oBorne(x); return x * x * (3 - 2 * x); };
    var oCx = 50, oL = 0, oW = innerWidth;
    // le nom éclairé : une copie exacte du titre, posée à sa place (mêmes police, taille, interlignage, largeur)
    var oPlacer = function () {
      if (!oH1) return;
      var r = oH1.getBoundingClientRect(), cs = getComputedStyle(oH1);
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'fontVariationSettings', 'textAlign'].forEach(function (k) { oNom.style[k] = cs[k]; });
      oNom.style.left = r.left + 'px'; oNom.style.top = r.top + 'px'; oNom.style.width = r.width + 'px';
      oNomI.textContent = oH1.textContent;
      var cy = r.top + r.height / 2;
      oRai.style.top = (cy - Math.max(r.height, 120) * 1.3) + 'px'; oRai.style.height = (Math.max(r.height, 120) * 2.6) + 'px';
      oCx = (r.left + r.width / 2) / innerWidth * 100;
      oL = r.left; oW = r.width;
    };
    lancerOuverture({
      el: ouv, duree: 1150, seuil: 0.32,
      images: $$('.heros img', oPage).slice(0, 3),
      debut: function () {
        if (oH1) { oH1.classList.add('ouv-cache', 'vu'); }
        $$('.heros .ph', oPage).forEach(function (ph) { ph.classList.add('vu'); });
        oPlacer();
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(oPlacer);
      },
      rendu: function (a, b) {
        // le chargement : la lumière glisse de gauche à droite sur le nom
        var f = oBorne(a);
        oNomI.style.backgroundPosition = ((1 - f) * 100).toFixed(2) + '% 0';
        oRai.style.transform = 'translate3d(' + (oL + f * oW - innerWidth).toFixed(1) + 'px,0,0)';
        var raiA = oDouce(a / 0.18);
        // le jour se lève en biais : la nuit s'efface derrière une crête de lumière
        var P = -30 + 150 * (b < 0.5 ? 2 * b * b : 1 - Math.pow(-2 * b + 2, 2) / 2);
        var m = 'linear-gradient(105deg, transparent ' + P.toFixed(2) + '%, #000 ' + (P + 22).toFixed(2) + '%)';
        oNuit.style.webkitMaskImage = m; oNuit.style.maskImage = m;
        oCrete.style.transform = 'translateX(' + (P + 11 - 50).toFixed(2) + 'vw)';
        oCrete.style.opacity = (b > 0 ? Math.min(1, b * 6) * (1 - oDouce((b - 0.75) / 0.25)) : 0).toFixed(3);
        oRai.style.opacity = (raiA * (1 - oDouce(b / 0.45))).toFixed(3);
        // quand la lumière atteint le nom, le titre de l'accueil prend sa place
        var passe = oDouce((P - oCx + 18) / 26);
        oNom.style.opacity = (1 - passe).toFixed(3);
        if (oH1 && passe > 0.02) oH1.classList.remove('ouv-cache');
        if (b > 0) leJour();
      },
      lance: function () { surveiller(oPage); },
      fin: function () { if (oH1) oH1.classList.remove('ouv-cache'); surveiller(oPage); if (lenis) lenis.start(); }
    });
  } else {
    requestAnimationFrame(function () { leJour(); surveiller($('#page-' + courante)); });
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

/* 10/12, seconde passe : la phrase du panorama glisse plus lentement que la photo */
(function () {
  var cal = /[?&]calme=1/.test(location.search);
  if (cal) return;
  var att = false;
  function maj() {
    att = false;
    var t = document.querySelectorAll('.panorama');
    for (var i = 0; i < t.length; i++) {
      var r = t[i].getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) continue;
      var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      var n = t[i].querySelector('.pano-t');
      if (n) n.style.setProperty('--pt', Math.max(-90, Math.min(90, p * 110)).toFixed(1) + 'px');
    }
  }
  addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
  addEventListener('resize', maj);
  setInterval(maj, 700);
})();
