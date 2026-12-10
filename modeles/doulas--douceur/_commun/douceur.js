/* Famille « doulas, la douceur » (04/12/2026). Un seul script pour toutes les maquettes : il écrit la page à partir de
   window.FICHE (écrit par _outils/generer.py dans index.html), puis l'anime. Script classique (pas de module) pour que la
   page s'ouvre aussi depuis le disque. Archétype : sobre et classique, photographique et tendre, comme un carnet de naissance.
   Le fil : les saisons de l'accompagnement (pendant la grossesse, autour de la naissance, le retour à la maison, le quatrième
   trimestre). Le réglage « mouvements réduits » du système n'est jamais lu : tout bouge toujours, lentement.
   ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture, ?fixe=1 fige la parallaxe (captures).
   Cadre tenu partout : une doula n'est pas une soignante ; aucun prix, avis, diplôme ni horaire inventé (« Ici, ... »). */
(function () {
  'use strict';
  var H = document.documentElement, F = window.FICHE || {};
  var calme = H.classList.contains('calme'), fixe = /[?&]fixe=1/.test(location.search);
  if (fixe) H.classList.add('fixe');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }
  var NB = ' ';
  function nb(s) { return String(s).replace(/ ([?!:;»])/g, NB + '$1').replace(/« /g, '«' + NB); }

  /* ---------------- les mots de la fiche ---------------- */
  var nom = F.nom || 'Votre nom', ville = F.ville || '', prenom = F.prenom || '';
  var metier = F.metier || 'Doula', metierMin = metier.charAt(0).toLowerCase() + metier.slice(1), fem = F.sexe !== 'M';
  function g(f, m) { return fem ? f : m; }
  function chiffres(n) { return String(n || '').replace(/\D/g, ''); }
  var mobile = chiffres(F.mobile), fixeTel = chiffres(F.fixe), tel = mobile || fixeTel, mail = F.mail || '';
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }
  function aLieu(v) { return !v ? '' : (/^Les /.test(v) ? 'aux ' + v.slice(4) : /^Le /.test(v) ? 'au ' + v.slice(3) : 'à ' + v); }
  var aVille = aLieu(ville);
  var CONNUES = ['grossesse', 'naissance', 'postnatal', 'allaitement', 'coparent', 'deuil', 'ateliers'];
  var spe = (F.specialites || []).filter(function (s) { return CONNUES.indexOf(s) >= 0; });
  var speConnues = spe.length > 0;
  function a(k) { return spe.indexOf(k) >= 0; }
  var jourJ = !speConnues || a('naissance');
  var communes = (F.communes || []).filter(Boolean);
  var lgNom = nom.length, clsNom = lgNom <= 16 ? '' : lgNom <= 24 ? 'long' : 'tres-long';
  var disp = F.disposition || (H.className.match(/disp-(\w)/) || [0, 'a'])[1];
  var qui = prenom || nom;

  /* ---------------- les photos : celles de la professionnelle d'abord ---------------- */
  var P = F.ph || {};
  var PRO = (F.photos || []).map(function (p) { return { f: p.f, l: p.l, h: p.h, pro: true }; });
  var libres = PRO.slice(), Q = {};
  function proPour(forme) {
    if (!libres.length) return null;
    for (var i = 0; i < libres.length; i++) { var p = libres[i], port = p.h > p.l; if (!forme || (forme === 'p') === port) { libres.splice(i, 1); return p; } }
    return libres.shift();
  }
  [['hero', disp === 'b' ? 'l' : 'p'], ['colle', 'p'], ['pano', 'l'], ['duo1', 'p'], ['bande_mots', 'l'], ['arche_c', 'p'], ['trio0', 'p']].forEach(function (x) { Q[x[0]] = proPour(x[1]); });
  function ph(n) { return Q[n] || P[n]; }
  function img(k, tailles, vite, alt) {
    if (!k) return '';
    if (typeof k === 'object') return '<img src="' + e(k.f) + '" alt="' + e(alt || '') + '" loading="' + (vite ? 'eager' : 'lazy') + '" decoding="async">';
    return '<img src="../_commun/photos/' + k + '.webp" srcset="../_commun/photos/' + k + '-800.webp 800w, ../_commun/photos/' + k + '.webp 1600w" sizes="' +
      (tailles || '(max-width: 900px) 90vw, 45vw') + '" alt="' + e(alt || '') + '" loading="' + (vite ? 'eager' : 'lazy') + '" decoding="async">';
  }
  /* une photo : le cadre se lève, l'image se pose ; « para » glisse doucement au défilement, « jour » y fait passer la lumière */
  function fig(k, cls, tailles, o) {
    o = o || {};
    if (!k) return '';
    return '<figure class="ph rev ' + (cls || '') + (o.para ? ' para' : '') + '"' + (o.d ? ' style="--d:' + o.d + 'ms"' : '') + '><div class="pi">' + img(k, tailles, o.vite, o.alt) + '</div>' + (o.jour ? '<i class="jour" aria-hidden="true"></i>' : '') + '</figure>';
  }
  function illus() { for (var i = 0; i < arguments.length; i++) if (typeof arguments[i] === 'string') return '<p class="illus">Photos d’illustration, à remplacer par les vôtres.</p>'; return ''; }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  /* un titre : chaque mot monte dans sa fenêtre, aucun mot n'est jamais coupé */
  function T(s) { var i = 0; s = nb(s); return s.replace(/(<[^>]+>)|([^ \n<]+)/g, function (m, tag, w) { return tag ? tag : '<span class="m"><span style="--i:' + (i++) + '">' + w + '</span></span>'; }); }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var FL = '<svg class="fl" viewBox="0 0 44 16" aria-hidden="true"><path d="M0 8h41M34 1.5 41.5 8 34 14.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  var ICO_SMS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  var ICO_MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 6h17v12h-17zM3.8 6.3 12 13l8.2-6.7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    ['accueil', 'Accueil', '', ''],
    ['grossesse', 'Pendant la grossesse', 'Première saison', 'Pendant la <em>grossesse</em>', 'Le temps <em>de l’attente</em>'],
    ['naissance', 'Autour de la naissance', 'Deuxième saison', 'Autour de la <em>naissance</em>', 'Le grand <em>jour</em>'],
    ['semaines', 'Les premières semaines', 'Troisième et quatrième saisons', 'Les premières <em>semaines</em>', 'Bébé est <em>là</em>'],
    ['contact', 'Faire connaissance', 'Et maintenant', 'Faire <em>connaissance</em>', 'Parlons <em>de vous</em>']
  ];
  var ids = PAGES.map(function (p) { return p[0]; });
  function suite(n, quand, txt, k) {
    var p = PAGES[n];
    return '<a class="suite" href="#' + p[0] + '"><div class="large"><div><span class="main ap">Page suivante, ' + quand + '</span><b class="ap" style="--d:120ms">' + p[3] + FL + '</b><p class="ap" style="--d:220ms">' + txt + '</p></div>' +
      fig(k, '', '(max-width: 980px) 90vw, 38vw') + '</div></a>';
  }

  /* ================= ACCUEIL ================= */
  var telLien = mobile ? 'tel:' + telUrl(mobile) : (fixeTel ? 'tel:' + telUrl(fixeTel) : '');
  var saisonsL = '<ul class="saisons-l ap" style="--d:900ms"><li><a href="#grossesse">Pendant la grossesse</a></li><li><a href="#naissance">Autour de la naissance</a></li><li><a href="#semaines">Le retour à la maison</a></li><li><a href="#trimestre">Le quatrième trimestre</a></li></ul>';
  var hTxt = '<div class="h-txt"><span class="kick ap">' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</span>' +
    '<h1 class="h-nom ' + clsNom + ' mots">' + T(e(nom)) + '</h1>' +
    '<span class="main h-main ap" style="--d:500ms">pendant l’attente, le jour venu, et après</span>' +
    '<p class="h-sous ap" style="--d:650ms">Une présence douce et fidèle, de la grossesse aux premières semaines avec bébé' + (ville ? ', chez vous ' + e(aVille) + (communes.length ? ' et alentour' : '') : '') + '.</p>' +
    '<div class="actions ap" style="--d:780ms"><a class="bt" href="#ou">Où en êtes-vous ?</a>' + (telLien ? '<a class="lien" href="' + telLien + '">' + (prenom ? 'Appeler ' + e(prenom) : telFr(tel)) + '</a>' : '') + '</div>' + saisonsL + '</div>';
  var hVis;
  if (disp === 'b') hVis = '<div class="h-vis"><div class="h-plein">' + fig(ph('hero'), 'respire', '(max-width: 980px) 100vw, 60vw', { vite: true, jour: true }) +
    '<figure class="colle ap" style="--d:700ms">' + fig(ph('colle'), '', '(max-width: 980px) 40vw, 14vw', { d: 800 }) + '<figcaption>pour vous, d’abord</figcaption></figure></div></div>';
  else if (disp === 'c') hVis = '<div class="h-pair"><div class="h-g">' + fig(ph('hero'), 'arche respire', '(max-width: 1180px) 55vw, 20vw', { vite: true, jour: true }) + '</div>' +
    '<figure class="h-d colle ap" style="--d:700ms">' + fig(ph('colle'), '', '(max-width: 1180px) 45vw, 16vw', { d: 800 }) + '<figcaption>le temps d’un thé</figcaption></figure></div>';
  else hVis = '<div class="h-vis"><div class="h-arche">' + fig(ph('hero'), 'arche respire', '(max-width: 980px) 80vw, 34vw', { vite: true, jour: true }) +
    '<figure class="colle h-colle ap" style="--d:700ms">' + fig(ph('colle'), '', '(max-width: 980px) 42vw, 14vw', { d: 800 }) + '<figcaption>pour vous, d’abord</figcaption></figure></div></div>';
  var accueil = '<section class="heros" id="haut" aria-label="' + e(nom) + '">' + hTxt + hVis + '</section>';

  /* la présence : une phrase, trois verbes */
  accueil += '<section class="sec presence"><div class="large"><span class="kick ap">Ce que j’apporte</span>' +
    '<blockquote class="mots">' + T('Une grossesse, une naissance, un bébé : tout le monde pense à lui. <em>Moi, je pense aussi à vous.</em>') + '</blockquote>' +
    '<div class="trois">' + [['pour vous', 'Écouter', 'Longtemps, sans juger, sans regarder l’heure. Ce qui se dit difficilement ailleurs a sa place ici.'],
      ['pour vos choix', 'Éclairer', 'Des informations simples, des questions à poser, des lectures : pour que vos décisions restent les vôtres.'],
      ['pour la maison', 'Soutenir', 'Chez vous, pendant l’attente, ' + (jourJ ? 'le jour venu si nous l’avons prévu, ' : '') + 'et dans les semaines d’après.']].map(function (t, n) {
      return '<div class="ap" style="--d:' + (n * 160) + 'ms"><span class="no main">' + t[0] + '</span><h3>' + t[1] + '</h3><p>' + t[2] + '</p></div>';
    }).join('') + '</div></div></section>';

  /* où en êtes-vous ? la date dit la saison, et ce que la doula peut apporter maintenant */
  var ETAPES = {
    debut: ['grossesse', 'Le début de la grossesse', 'Tout commence, et tout se bouscule un peu.', ['Une oreille pour la joie, les doutes, la fatigue des premières semaines.', 'Des repères simples pour comprendre le suivi qui commence, et préparer vos questions.', 'Faire connaissance sans rien presser : il n’est jamais trop tôt.'], 'ou_debut'],
    milieu: ['grossesse', 'Le cœur de la grossesse', 'Le ventre s’arrondit, les questions se précisent.', ['Parler de vos envies pour la naissance, et de vos peurs aussi.', 'Commencer votre projet de naissance, avec vos mots.', 'Penser déjà à l’après : qui sera là, et pour quoi.'], 'ou_milieu'],
    fin: ['grossesse', 'Les derniers mois', 'La naissance se rapproche, la maison se prépare.', ['Mettre en mots votre projet de naissance, à relire avec l’équipe qui vous suit.', 'Préparer la valise, la chambre, et les relais du retour.', 'Faire une place à l’autre parent : son rôle, ses questions.'], 'ou_fin'],
    bientot: ['naissance', 'Les dernières semaines', 'Chaque jour peut être le bon.', ['Quelqu’un à appeler quand vous en avez besoin.', 'Du repos : un repas préparé, la maison prise en main un moment.', jourJ ? 'Le jour venu, une présence à vos côtés si nous l’avons convenu.' : 'Tout prévoir pour le retour, pour n’avoir plus qu’à rentrer.'], 'ou_bientot'],
    terme: ['naissance', 'Le terme est là', 'L’attente se fait parfois longue.', ['Une voix au téléphone quand le temps s’étire.', 'Un moment pour souffler : une promenade, un repas, une conversation.', 'Pour tout ce qui touche à votre santé et à celle de bébé, votre équipe médicale reste votre repère.'], 'ou_bientot'],
    jours: ['semaines', 'Les tout premiers jours', 'Bébé est là, tout est nouveau.', ['Venir chez vous pour que vous puissiez dormir, manger chaud, prendre une douche.', 'Écouter le récit de la naissance, s’il a besoin d’être dit.', 'Vous soutenir pour nourrir bébé, comme vous l’avez choisi.'], 'ou_jours'],
    semaines: ['semaines', 'Les premières semaines', 'La maison change de rythme.', ['Un relais à la maison : un repas, une lessive, les aînés.', 'Du temps pour vous, pendant que je veille sur bébé tout près.', 'Parler des nuits, des émotions, sans jugement.'], 'ou_semaines'],
    trimestre: ['semaines', 'Le quatrième trimestre', 'Vous apprenez à vous connaître, tous les deux.', ['Trouver votre rythme, à votre façon.', 'Préparer la suite : la garde, la reprise, l’organisation.', 'Raconter ce qui a été difficile, et ce qui a été beau.'], 'ou_trim'],
    apres: ['semaines', 'Après le quatrième trimestre', 'Il n’est jamais trop tard.', ['Raconter sa naissance, même longtemps après.', 'Un soutien quand la fatigue s’installe ou que la vie change encore.', 'Penser à la suite, et peut-être à un prochain bébé.'], 'ou_apres']
  };
  var ORD = ['premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième'];
  var ouImgs = ['ou_vide'].concat(Object.keys(ETAPES).map(function (k) { return ETAPES[k][4]; })).filter(function (v, i, t) { return t.indexOf(v) === i; });
  accueil += '<section class="sec p2 ou" id="ou"><div class="large">' +
    '<div class="ou-q"><span class="kick ap">Votre saison</span><h2 class="mots">' + T('Où en <em>êtes-vous ?</em>') + '</h2>' +
    '<p class="chapo ap">Donnez votre terme, ou la date de naissance de votre bébé : je vous dis simplement où vous en êtes, et ce que je peux vous apporter maintenant.</p>' +
    '<div class="bascule ap" role="group" aria-label="Votre situation"><i aria-hidden="true"></i><button type="button" data-mode="attend" aria-pressed="true">J’attends un bébé</button><button type="button" data-mode="ne" aria-pressed="false">Bébé est né</button></div>' +
    '<div class="ligne-date ap"><label for="ou-date"><span class="main" id="ou-lab">Mon terme est prévu le</span><input type="date" id="ou-date"></label></div>' +
    '<div class="sans-date ap"><p>Pas de date sous la main ? Choisissez simplement :</p><div class="puces" id="ou-puces">' +
    [['debut', 'Le début de la grossesse'], ['milieu', 'Le milieu'], ['fin', 'Les derniers mois'], ['semaines', 'Bébé est là']].map(function (p) { return '<button type="button" class="puce" data-etape="' + p[0] + '" aria-pressed="false">' + p[1] + '</button>'; }).join('') +
    '</div></div><p class="ou-err" id="ou-err" aria-live="polite"></p></div>' +
    '<div class="ou-r ap" id="ou-r"><div class="ou-ph">' + ouImgs.map(function (s, i) { return '<img data-s="' + s + '"' + (i === 0 ? ' class="on"' : '') + img(P[s], '(max-width: 980px) 90vw, 24vw').slice(4); }).join('') + '</div>' +
    '<div class="ou-page" id="ou-page" aria-live="polite"></div></div>' +
    '<div class="frise ap" id="frise" aria-hidden="true"><i class="repere" id="repere"><b>vous</b></i><div class="frise-l" id="frise-l"><span data-z="grossesse">Pendant la grossesse<small>neuf mois</small></span><span data-z="naissance">La naissance<small>le jour venu</small></span><span data-z="retour">Le retour<small>les premiers jours</small></span><span data-z="trimestre">Le quatrième trimestre<small>trois mois</small></span></div></div>' +
    '</div></section>';

  /* le sommaire du carnet : quatre saisons */
  var SOM = [
    ['grossesse', 'i.', 'Pendant la grossesse', 'du premier au neuvième mois', 'Des rencontres chez vous pour parler de tout, comprendre, choisir, et préparer l’après.', 's0'],
    ['naissance', 'ii.', 'Autour de la naissance', 'le jour venu', jourJ ? 'Une présence calme à vos côtés, si nous l’avons prévu ensemble, et la valise prête à temps.' : 'Se préparer au jour venu, la valise prête à temps, et raconter sa naissance ensuite.', 's1'],
    ['semaines', 'iii.', 'Le retour à la maison', 'les premiers jours', 'Des bras en plus chez vous : le repas, le linge, une sieste, et quelqu’un à qui parler.', 's2'],
    ['trimestre', 'iv.', 'Le quatrième trimestre', 'les trois mois d’après', 'Trouver son rythme, nourrir bébé, accueillir toutes ses émotions, sans jugement.', 's3']
  ];
  accueil += '<section class="sec sommaire"><div class="large"><div class="sommaire-t"><div><span class="kick ap">Le carnet</span><h2 class="mots">' + T('Quatre saisons, <em>une même présence.</em>') + '</h2></div>' +
    '<p class="ap">On peut faire appel à une ' + e(metierMin) + ' à tout moment : au début, au milieu, à la fin, ou une fois bébé arrivé.</p></div><ol class="som">' +
    SOM.map(function (s, n) {
      return '<li class="ap" style="--d:' + (n * 120) + 'ms"><a href="#' + s[0] + '"><span class="no">' + s[1] + '</span><h3>' + s[2] + '</h3><div class="txt"><span class="quand">' + s[3] + '</span><p>' + s[4] + '</p></div>' +
        fig(P[s[5]], '', '190px') + FL + '</a></li>';
    }).join('') + '</ol>' + illus(P.s0) + '</div></section>';

  /* qui vient chez vous */
  accueil += '<section class="sec p2 qui"><div class="large"><div class="portrait ap"><div class="portrait-c">' + ici('Ici,<br>votre portrait') + '</div><p class="legende">Une vraie photo de vous, dans la lumière du jour : c’est elle qui donne confiance.</p></div>' +
    '<div><span class="kick ap">Qui vient chez vous</span><h2 class="mots">' + (prenom ? T('Je m’appelle <em>' + e(prenom) + '.</em>') : T('Derrière ce site, <em>une présence.</em>')) + '</h2>' +
    (F.description ? '<p class="vos-mots ap">' + e(F.description) + '</p><p class="legende ap" style="margin-top:12px">Vos mots, repris tels quels. On les retravaille ensemble si vous le souhaitez.</p>' :
      '<p class="chapo ap" style="margin-top:28px">' + ici('Ici, votre présentation : votre chemin, pourquoi vous accompagnez, ce qui compte pour vous.') + '</p>') +
    '<ul class="faits ap">' +
    '<li><small>Où</small><b>' + (ville ? e(ville) + (F.dans ? ', ' + e(F.dans) : (F.dep ? ', ' + e(F.dep) : '')) : ici('Ici, votre ville')) + '</b></li>' +
    '<li><small>Je me déplace</small><b>' + (communes.length ? e(communes.join(', ')) + ' et alentour' : ici('Ici, jusqu’où vous venez à domicile')) + '</b></li>' +
    (F.creation ? '<li><small>Depuis</small><b>' + e(F.creation) + '</b></li>' : '') +
    '<li><small>Formation</small><b>' + ici('Ici, votre formation et votre charte') + '</b></li></ul></div></div></section>';

  /* ses photos à elle, s'il y en a */
  if (PRO.length >= 3) accueil += '<section class="sec serre"><div class="large"><span class="kick ap">En images</span><h2 class="mots" style="margin-bottom:clamp(30px,4vw,60px)">' + T('Quelques <em>moments.</em>') + '</h2><div class="galerie">' +
    PRO.map(function (p) { return fig(p, '', '').replace('class="ph rev', 'style="aspect-ratio:' + p.l + '/' + p.h + '" class="ph rev'); }).join('') + '</div></div></section>';

  /* les mots des familles, posés sur une grande photo */
  accueil += '<section class="mots-f"><div class="bande">' + fig(ph('bande_mots'), '', '100vw', { para: true }) + '</div>' +
    '<div class="mots-c ap"><span class="kick">Les mots des familles</span><blockquote>' + ici('« Ici, les mots d’une famille que vous avez accompagnée, avec son accord. »') + '</blockquote>' +
    '<span class="main">un prénom, une saison</span><p class="legende">Deux ou trois témoignages suffisent : ils rassurent plus que tout le reste.</p>' + illus(ph('bande_mots')) + '</div></section>';
  accueil += suite(1, 'la première saison', 'Neuf mois pour attendre, se questionner, se préparer, à votre rythme.', ph('pano'));

  /* ================= PENDANT LA GROSSESSE ================= */
  var grossesse = '<section class="chap chap-pano"><div class="large haut"><div><span class="kick ap">Première saison</span><h1 class="mots">' + T(PAGES[1][4]) + '</h1><span class="main ap" style="--d:500ms">du premier mois au dernier</span></div>' +
    '<p class="chapo ap" style="--d:400ms">Neuf mois pour attendre, se questionner, se préparer. Je viens chez vous, aussi souvent que vous le souhaitez, pour en parler à votre rythme.</p></div>' +
    '<div class="pano">' + fig(ph('pano'), 'respire', '100vw', { para: true, jour: true }) + '</div><div class="large pano-l">' + (illus(ph('pano')) || '<span></span>') + '<span class="main">la lumière du matin</span></div></section>';
  grossesse += '<section class="sec serre"><div class="large"><span class="kick ap">Ce que nous faisons ensemble</span><h2 class="mots">' + T('Des rencontres, <em>chez vous.</em>') + '</h2>' +
    '<p class="chapo lettrine ap" style="margin:34px 0 clamp(40px,5vw,80px)">Autour d’un thé, dans votre canapé : on prend le temps. Il n’y a pas de programme à suivre, seulement vos questions, et ce dont vous avez besoin ce jour-là.</p>' +
    '<div class="trois col3">' + [['ce qui se dit', 'Parler de tout', 'Les joies, la fatigue, ce qu’on vous a dit et ce que vous en pensez. Rien n’est trop petit pour être dit, rien n’est trop lourd.'],
      ['ce qui se choisit', 'Comprendre, choisir', 'Des informations claires sur les possibles, des questions à poser à votre sage-femme ou à votre médecin : pour décider en connaissance de cause.'],
      ['ce qui se partage', 'L’autre parent', 'Père, mère, partenaire : trouver sa place avant, pendant, après. On en parle ensemble, et parfois seul à seul.']].map(function (t, n) {
      return '<div class="ap" style="--d:' + (n * 160) + 'ms"><span class="no main">' + t[0] + '</span><h3>' + t[1] + '</h3><p>' + t[2] + '</p></div>';
    }).join('') + '</div></div></section>';
  grossesse += '<section class="sec p2 projet"><div class="large"><figure class="colle ap">' + fig(P.projet, '', '(max-width: 980px) 80vw, 26vw') + '<figcaption>quelques lignes, pas plus</figcaption></figure>' +
    '<div><span class="kick ap">Le projet de naissance</span><h2 class="mots">' + T('Vos souhaits, <em>avec vos mots.</em>') + '</h2>' +
    '<p class="txt ap">Le projet de naissance, ce sont quelques lignes pour dire ce qui compte pour vous le jour venu. Vous l’écrivez, vous en parlez avec l’équipe qui vous suit. Je vous aide à trouver les questions, et les mots.</p>' +
    '<ul class="sujets ap">' + ['Qui sera présent', 'L’ambiance que vous aimeriez', 'Bouger, se poser, respirer', 'Ce qui vous rassure', 'Les premières heures avec bébé', 'Si les choses changent en route', 'Nourrir bébé', 'Le retour à la maison'].map(function (s) { return '<li>' + s + '</li>'; }).join('') +
    '</ul>' + illus(P.projet) + '</div></div></section>';
  grossesse += '<section class="sec apres-g"><div class="large"><div><span class="kick ap">Préparer l’après</span><h2 class="mots">' + T('Qui fera quoi, <em>quand bébé sera là ?</em>') + '</h2>' +
    '<p class="txt ap" style="margin-top:26px">Les semaines qui suivent la naissance se préparent pendant la grossesse. On fait la liste ensemble, tranquillement, et chacun trouve sa place.</p>' +
    '<ul class="qui-fait ap">' + [['Les repas des premières semaines', 'les voisins ?'], ['Les courses', 'en ligne, peut-être'], ['Les aînés, l’école', 'les grands-parents ?'], ['Les nuits', 'chacun son tour'], ['Les visites', 'on en reparle'], ['Le linge, un matin', 'moi']].map(function (q) {
      return '<li><span>' + q[0] + '</span><b>' + q[1] + '</b></li>';
    }).join('') + '</ul></div>' + fig(P.apres_g, '', '(max-width: 980px) 90vw, 44vw', { para: true }) + '</div></section>';
  grossesse += suite(2, 'la deuxième saison', jourJ ? 'Le jour venu : une présence calme, aux côtés de l’équipe médicale.' : 'Se préparer au jour venu, et le raconter ensuite.', ph('duo1'));

  /* ================= AUTOUR DE LA NAISSANCE ================= */
  var naissance = '<section class="chap chap-duo"><div class="large"><span class="kick ap">Deuxième saison</span><h1 class="mots">' + T(PAGES[2][4]) + '</h1><span class="main ap" style="--d:500ms">avant, pendant, et juste après</span>' +
    '<p class="chapo ap" style="--d:400ms">Une naissance ne se prévoit jamais tout à fait. On peut pourtant s’y préparer, et ne pas l’attendre seule.</p>' +
    '<div class="duo">' + fig(ph('duo1'), '', '(max-width: 900px) 90vw, 32vw', { d: 200 }) + fig(P.duo2, 'respire', '(max-width: 900px) 90vw, 56vw', { d: 400, para: true }) + '</div>' + illus(ph('duo1'), P.duo2) + '</div></section>';
  naissance += '<section class="sec serre jour-v"><div class="large"><div><span class="kick ap">Le jour venu</span><h2 class="mots">' + T('Une présence <em>calme.</em>') + '</h2>' +
    '<p class="citation ap" style="margin-top:30px">Quelqu’un qui connaît vos souhaits, et qui reste.</p></div><div>' +
    (jourJ ? '<p class="txt ap">Si nous l’avons convenu ensemble, et si le lieu de naissance l’accepte, je peux être à vos côtés : à la maison pendant les premières heures, puis jusqu’à la naissance.</p>' +
      '<p class="txt ap">Je ne fais aucun geste médical et je ne prends aucune décision à votre place : l’équipe médicale fait son métier, je veille sur le reste. Un mot, une main, de l’eau, le calme, et l’autre parent qui n’est pas seul non plus.</p>' +
      '<p class="kick ap" style="margin-top:34px">Selon votre projet</p><div class="lieux ap"><span>À la maternité</span><span>En maison de naissance</span><span>À la maison, avec votre sage-femme</span></div>' :
      '<p class="txt ap">Avant la naissance, on prépare ensemble ce jour-là : vos souhaits, vos questions, ce qui vous rassure, et l’organisation de la maison.</p><p class="chapo ap" style="margin-top:24px">' + ici('Ici, dites si vous êtes présente le jour de la naissance, et comment.') + '</p>') +
    '</div></div></section>';
  var VALISE = [
    ['Pour vous', ['Des vêtements amples et doux', 'Des chaussettes chaudes', 'Un gilet ou un châle', 'Des en-cas et une gourde', 'Une musique qui vous apaise', 'Un baume pour les lèvres', 'Votre dossier et vos papiers']],
    ['Pour bébé', ['Quelques bodies et pyjamas', 'Un bonnet', 'Des chaussettes', 'Une gigoteuse ou une couverture', 'Des langes', 'Le siège auto pour rentrer']],
    ['Pour l’autre parent', ['Un change', 'Un chargeur de téléphone', 'Un oreiller', 'Des en-cas pour deux', 'La liste des personnes à prévenir']]
  ];
  var nV = 0;
  naissance += '<section class="sec p2 valise" id="valise"><div class="large"><div class="v-tete"><div><span class="kick ap">La valise</span><h2 class="mots">' + T('Rien d’oublié, <em>rien de trop.</em>') + '</h2>' +
    '<p class="txt ap" style="margin-top:24px">Cochez au fur et à mesure : la liste se souvient de vous sur cet appareil. Celle de votre maternité fait foi, celle-ci aide simplement à ne rien oublier.</p>' +
    '<div class="ap" style="margin-top:30px"><div class="v-compte"><b id="v-n">0</b><span id="v-t">sur 18, la valise attend</span></div><div class="v-barre"><i id="v-b"></i></div></div></div>' +
    '<figure class="colle ap">' + fig(P.valise, '', '(max-width: 980px) 70vw, 22vw') + '<figcaption>souvent prête vers le huitième mois</figcaption></figure></div>' +
    '<div class="v-cols">' + VALISE.map(function (c, n) {
      return '<div class="v-col ap" style="--d:' + (n * 140) + 'ms"><h3>' + c[0] + '</h3><ul>' + c[1].map(function (it) {
        return '<li><button type="button" class="v-it" data-v="' + (nV++) + '" aria-pressed="false"><i aria-hidden="true"></i><span>' + it + '</span><em>prêt</em></button></li>';
      }).join('') + '</ul></div>';
    }).join('') + '</div><div class="v-pied ap"><button type="button" class="lien" id="v-raz">Tout décocher</button>' + illus(P.valise) + '</div></div></section>';
  naissance += '<section class="sec recit"><div class="large">' + fig(P.recit, '', '(max-width: 980px) 90vw, 40vw', { para: true }) +
    '<div><span class="kick ap">Après</span><h2 class="mots">' + T('Raconter <em>sa naissance.</em>') + '</h2>' +
    '<p class="txt ap" style="margin-top:26px">Des jours, des mois ou des années plus tard, on a parfois besoin de dire comment ça s’est passé. Ce qui a été beau, ce qui a fait peur, ce qu’on ne comprend pas encore. Je vous écoute, sans juger, autant de fois qu’il le faut.</p>' +
    '<p class="legende ap" style="margin-top:22px;max-width:34em">Si un souvenir vous pèse, votre sage-femme ou votre médecin peuvent aussi vous orienter vers un soutien adapté.</p>' + illus(P.recit) + '</div></div></section>';
  naissance += suite(3, 'les saisons d’après', 'Le retour à la maison, puis les trois mois du quatrième trimestre.', P.trio0 && ph('trio0'));

  /* ================= LES PREMIÈRES SEMAINES ================= */
  var trio = [ph('trio0'), P.trio1, P.trio2];
  var semaines = '<section class="chap chap-trio"><div class="large"><div><span class="kick ap">Troisième et quatrième saisons</span><h1 class="mots">' + T(PAGES[3][4]) + '</h1>' +
    '<span class="main ap" style="--d:500ms">le retour à la maison, puis le quatrième trimestre</span>' +
    '<p class="chapo ap" style="--d:400ms">Bébé est là. La maison change de rythme, et vous aussi. C’est souvent là qu’on a le plus besoin de bras, et le moins le temps de les demander.</p></div>' +
    '<div><div class="trio">' + trio.map(function (k, n) { return fig(k, '', '(max-width: 980px) 30vw, 15vw', { d: 200 + n * 180 }); }).join('') + '</div>' + illus(trio[0], trio[1]) + '</div></div></section>';
  var MATIN = [['9 h 30', 'J’arrive avec du pain frais. Vous me racontez la nuit.', 'm0'], ['10 h', 'Vous dormez. Je veille sur bébé, tout près.', 'm1'],
    ['11 h', 'Un thé, une douche, du temps pour parler de vous.', 'm2'], ['12 h 15', 'Le linge est plié, le repas est prêt. Je m’en vais doucement.', 'm3']];
  semaines += '<section class="sec serre" id="retour"><div class="large"><span class="kick ap">Le retour à la maison</span><h2 class="mots">' + T('Une matinée <em>ensemble.</em>') + '</h2>' +
    '<p class="txt ap" style="margin-top:24px">Une visite ressemble souvent à ça. Elle dure le temps qu’il faut, et elle change avec vous.</p>' +
    '<div class="matinee-l">' + MATIN.map(function (m, n) {
      return '<figure class="ap" style="--d:' + (n * 150) + 'ms">' + fig(P[m[2]], '', '(max-width: 560px) 90vw, (max-width: 900px) 45vw, 22vw', { d: n * 150 }) + '<span class="heure">' + m[0] + '</span><p>' + m[1] + '</p></figure>';
    }).join('') + '</div>' + illus(P.m0) + '</div></section>';
  semaines += '<section class="sec p2 trim" id="trimestre"><div class="large"><div class="colonne-g"><span class="kick ap">Le quatrième trimestre</span><h2 class="mots">' + T('Trois mois pour <em>se rencontrer.</em>') + '</h2>' +
    '<p class="txt ap" style="margin-top:26px">On parle de quatrième trimestre pour les trois mois qui suivent la naissance : bébé découvre le monde, et vous découvrez votre nouvelle vie. Personne ne devrait les traverser seul.</p></div>' +
    '<div class="themes">' + [['Vos émotions, toutes', 'La joie, les larmes, le vide, la fatigue : tout a sa place. Si la tristesse dure ou vous inquiète, on en parle, et je vous aide à vous tourner vers votre sage-femme ou votre médecin.'],
      ['Votre rythme', 'Dormir quand on peut, manger chaud, sortir un peu : on cherche une organisation qui vous ressemble, pas celle des livres.'],
      ['Le couple, les aînés', 'Chacun cherche sa place dans la nouvelle famille. On prend le temps d’en parler, avec chacun.'],
      ['Le monde autour', 'Les visites, les conseils de tout le monde, la reprise qui approche : on trie ensemble ce qui vous sert.']].map(function (t, n) {
      return '<article class="ap" style="--d:' + ((n % 2) * 140) + 'ms"><h3>' + t[0] + '</h3><p>' + t[1] + '</p></article>';
    }).join('') + '</div></div></section>';
  semaines += '<section class="sec nourrir"><div class="large"><div class="duo2">' + fig(P.nourrir0, '', '(max-width: 980px) 45vw, 22vw') + fig(P.nourrir1, '', '(max-width: 980px) 45vw, 22vw', { d: 200 }) + '</div>' +
    '<div><span class="kick ap">Nourrir bébé</span><h2 class="mots">' + T('Sein, biberon, <em>les deux.</em>') + '</h2>' +
    (a('allaitement') ? '<span class="main ap" style="margin-top:12px">un accompagnement que je propose</span>' : '') +
    '<p class="txt ap" style="margin-top:24px">Je vous soutiens dans le choix que vous avez fait, sans avis sur ce choix. Je suis là pour le quotidien : une position qui repose, un verre d’eau, une épaule.</p>' +
    '<p class="txt ap" style="margin-top:16px">Pour une douleur ou une inquiétude, je vous oriente vers votre sage-femme, votre médecin ou une consultante en lactation.</p>' + illus(P.nourrir0) + '</div></div></section>';
  if (a('deuil')) semaines += '<section class="sec p2 serre"><div class="large" style="max-width:1100px"><span class="kick ap">Le deuil périnatal</span><h2 class="mots">' + T('Quand la naissance <em>ne se passe pas comme prévu.</em>') + '</h2>' +
    '<p class="chapo ap" style="margin-top:28px">Quand la grossesse s’arrête ou qu’un bébé meurt, je peux être là : écouter, sans chercher les mots qu’il faudrait, aussi longtemps que vous le souhaitez, en lien avec les professionnels et les associations qui vous entourent.</p></div></section>';
  semaines += '<section class="mots-f repas-b"><div class="bande">' + fig(P.bande_repas, '', '100vw', { para: true }) + '</div>' +
    '<div class="mots-c ap"><span class="kick">Une question</span><blockquote>Et vous, qui vous apporte <em>un repas chaud ?</em></blockquote>' +
    '<p class="legende" style="font-size:15.5px;margin-top:18px">Dans les premières semaines, on pense à tout pour bébé. Je pense aussi à vous.</p>' + illus(P.bande_repas) + '</div></section>';
  semaines += suite(4, 'et maintenant', 'Un premier échange, pour se rencontrer et voir si l’on s’accorde.', ph('arche_c'));

  /* ================= FAIRE CONNAISSANCE ================= */
  var ENVIES = ['Être écoutée', 'Préparer la naissance'].concat(jourJ ? ['Le jour de la naissance'] : []).concat(['Le retour à la maison', 'Nourrir bébé', 'Raconter ma naissance'])
    .concat(a('deuil') ? ['Le deuil périnatal'] : []).concat(a('ateliers') ? ['Les ateliers'] : []);
  var contact = '<section class="chap chap-arche"><div class="large"><div><span class="kick ap">Et maintenant</span><h1 class="mots">' + T(PAGES[4][4]) + '</h1><span class="main ap" style="--d:500ms">un premier échange, pour se rencontrer</span>' +
    '<p class="chapo ap" style="--d:400ms">Vous me racontez où vous en êtes, je vous dis comment je travaille, et l’on voit ensemble si l’on s’accorde. Rien ne vous engage.</p>' +
    (F.echange_offert ? '<p class="offert ap" style="--d:600ms"><span class="main">offert</span>Le premier échange est gratuit.</p>' : '') + '</div>' +
    fig(ph('arche_c'), 'arche', '(max-width: 980px) 80vw, 28vw', { d: 300 }) + '</div></section>';
  contact += '<section class="sec p2 demande" id="demande"><div class="large"><div><span class="kick ap">Votre message</span><h2 class="mots">' + T('Quelques mots, <em>et c’est écrit.</em>') + '</h2>' +
    '<p class="txt ap" style="margin:24px 0 40px">Répondez à ce qui vous parle : le message se compose à côté, comme une carte. Il part ensuite depuis votre téléphone, par SMS ou par mail, et seulement si vous le décidez.</p>' +
    '<div class="champs">' +
    '<label class="champ ap"><span>Votre prénom</span><input id="d-prenom" autocomplete="given-name" placeholder="Camille"></label>' +
    '<fieldset class="champ ap"><legend>Où en êtes-vous</legend><div class="puces" id="d-sit">' + [['attend', 'J’attends un bébé'], ['ne', 'Bébé est né'], ['renseigne', 'Je me renseigne']].map(function (s) { return '<button type="button" class="puce" data-sit="' + s[0] + '" aria-pressed="false">' + s[1] + '</button>'; }).join('') + '</div></fieldset>' +
    '<label class="champ ap" id="d-date-l" hidden><span id="d-date-t">Terme prévu le</span><input type="date" id="d-date"></label>' +
    '<label class="champ ap"><span>Votre commune</span><input id="d-commune" list="d-communes" autocomplete="address-level2" placeholder="' + e(ville || 'Votre commune') + '"><datalist id="d-communes">' + [ville].concat(communes).filter(Boolean).map(function (c) { return '<option value="' + e(c) + '">'; }).join('') + '</datalist></label>' +
    '<fieldset class="champ ap"><legend>Ce qui vous ferait du bien</legend><div class="puces" id="d-envies">' + ENVIES.map(function (s) { return '<button type="button" class="puce" data-envie="' + e(s) + '" aria-pressed="false">' + s + '</button>'; }).join('') + '</div></fieldset>' +
    '<label class="champ ap"><span>Un mot, si vous voulez</span><textarea id="d-mot" rows="3" placeholder="Ce que vous aimeriez me dire"></textarea></label>' +
    '</div></div>' +
    '<div class="carte-w ap"><div class="faire-part" id="fp"><span class="fp-a">Pour ' + e(qui) + '</span><p class="fp-salut" id="fp-salut"></p><p class="fp-corps" id="fp-corps"></p><span class="fp-signe" id="fp-signe"></span><div class="fp-f"></div></div>' +
    '<div class="envoi">' + (mobile ? '<a class="bt" id="e-sms" href="#">' + ICO_SMS + 'Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (mobile ? ' clair' : '') + '" id="e-mail" href="#">' + ICO_MAIL + 'Par mail</a>' : '') +
    '<button type="button" class="bt clair" id="e-copie">Copier le message</button></div>' +
    '<p class="legende envoi-n" id="e-note">Le message s’ouvre dans votre téléphone, prêt à partir.</p></div></div></section>';
  var QUESTIONS = [
    ['Une ' + metierMin + ', qu’est-ce que c’est ?', 'Une personne qui accompagne les futurs et jeunes parents, avec de l’écoute, des informations et une présence. Ce n’est pas une profession de santé : aucun examen, aucun soin, et toujours en complément de votre sage-femme et de votre médecin.'],
    ['À partir de quand faire appel à vous ?', 'Quand vous le souhaitez : dès le début de la grossesse, à quelques semaines du terme, ou une fois bébé arrivé. Il n’est jamais trop tôt, ni trop tard.'],
    ['Et si mon projet change en route ?', 'Il changera peut-être, et il restera le vôtre. Maternité, maison de naissance, avec ou sans péridurale, césarienne : je n’ai pas de préférence à défendre.'],
    ['L’autre parent a sa place ?', 'Toute sa place, et toutes les familles aussi. Je soutiens également celui ou celle qui vous soutient.'],
    ['Est-ce remboursé ?', 'L’accompagnement d’une ' + metierMin + ' n’est pas pris en charge par l’Assurance maladie. ' + ici('Ici, vos facilités de paiement, si vous en proposez.')],
    ['Combien de rencontres ?', ici('Ici, vos formules : le nombre de rencontres, la durée des visites, vos forfaits.')]
  ];
  contact += '<section class="sec questions"><div class="large"><div><span class="kick ap">Les questions</span><h2 class="mots">' + T('Celles qu’on <em>se pose.</em>') + '</h2></div>' +
    '<div class="qs ap">' + QUESTIONS.map(function (q, n) {
      return '<div class="q' + (n === 0 ? ' on' : '') + '"><button type="button" aria-expanded="' + (n === 0) + '">' + nb(q[0]) + '<i aria-hidden="true"></i></button><div class="r"><div><p>' + q[1] + '</p></div></div></div>';
    }).join('') + '</div></div></section>';
  contact += '<section class="sec serre p2 pratique"><div class="large" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))">' +
    '<article class="ap"><span class="kick">Où je me déplace</span><h3 style="margin-top:12px">' + (ville ? e(ville) : 'Votre secteur') + '</h3><p>' + (communes.length ? e(communes.join(', ')) + ' et alentour.' : ici('Ici, les communes où vous vous déplacez.')) + '</p></article>' +
    '<article class="ap" style="--d:120ms"><span class="kick">Mes tarifs</span><h3 style="margin-top:12px">Simples et clairs</h3><p>' + ici('Ici, vos forfaits et vos tarifs, dits simplement.') + '</p></article>' +
    (a('ateliers') ? '<article class="ap" style="--d:180ms"><span class="kick">Les ateliers</span><h3 style="margin-top:12px">En petit groupe</h3><p>' + ici('Ici, vos ateliers : thèmes, dates, lieux.') + '</p></article>' : '') +
    '<article class="ap" style="--d:240ms"><span class="kick">Me joindre</span>' + (tel ? '<a class="tel" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '<h3 style="margin-top:12px">' + ici('Ici, votre téléphone') + '</h3>') +
    (mail ? '<p><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') + (F.instagram ? '<p>Instagram : ' + e(F.instagram) + '</p>' : '') + '</article>' +
    '</div></section>';

  /* ================= EN-TÊTE, MENU, VOLETS, PIED ================= */
  var navH = PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('');
  var tete = '<header class="tete" id="tete"><p class="bandeau"><a href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><span>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' +
    '<div class="barre"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><small>' + e(metier) + (ville ? ' ' + e(aVille) : '') + '</small></a><nav class="nav" aria-label="Pages">' + navH + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><a class="bt petit clair b-ecrire" href="#contact">Écrire</a>' +
    '<button type="button" class="b-menu" id="b-menu" aria-expanded="false" aria-controls="menu">Menu</button></div></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-h"><span class="marque"><b>' + e(nom) + '</b></span><button type="button" class="b-menu" id="b-fermer" style="display:inline-flex;align-items:center">Fermer</button></div>' +
    '<nav aria-label="Pages">' + PAGES.map(function (p, n) { return '<a href="#' + p[0] + '" data-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="menu-b">' + (telLien ? '<a class="bt" href="' + telLien + '">' + telFr(tel) + '</a>' : '') + '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span style="display:inline">Kazura</span></a></div></div>';
  var feuille = '<div id="feuille" aria-hidden="true"><span class="main f-s" id="f-s"></span><span class="f-t" id="f-t"></span><i class="f-f"></i></div>';
  var noms = (F.credits || []).join(', ');
  var pied = '<footer class="pied"><div class="large"><div class="pied-h"><div><p class="serif">' + nb('À bientôt, <em>peut-être.</em>') + '</p></div><div><p>' + e(nom) + ', ' + e(metierMin) + (ville ? ' ' + e(aVille) : '') + '. Une présence pendant la grossesse, autour de la naissance et dans les premières semaines.</p>' +
    '<div class="actions"><a class="bt" href="#contact">Écrire à ' + e(qui) + '</a>' + (telLien ? '<a class="lien" href="' + telLien + '">' + telFr(tel) + '</a>' : '') + '</div></div></div>' +
    '<div class="pied-c"><div><h3>Le site</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h3>Me joindre</h3><ul>' + (tel ? '<li><a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></li>' : '') + (mail ? '<li><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></li>' : '') +
    (F.instagram ? '<li>Instagram : ' + e(F.instagram) + '</li>' : '') + (F.facebook ? '<li>Facebook : ' + e(F.facebook) + '</li>' : '') + (ville ? '<li>' + e(ville) + (communes.length ? ' et alentour' : '') + '</li>' : '') + '</ul></div>' +
    '<div><h3>Votre site peut grandir</h3><p>Votre site peut avoir autant de pages que vous le souhaitez. Par exemple :</p><ul style="margin-top:10px">' +
    ['Les ateliers et cercles de parole', 'Le deuil périnatal', 'Mes lectures pour l’attente', 'Les mots des familles', 'Mes formules et mes tarifs'].map(function (s) { return '<li><span class="main">' + s + '</span></li>'; }).join('') + '</ul></div></div>' +
    '<div class="pied-b"><div><p class="cadre">' + nb('Accompagnement non médical, en complément du suivi par votre sage-femme et votre médecin : aucun diagnostic, aucun soin.') + '</p>' +
    (noms ? '<p style="margin-top:8px">' + nb('Photos d’illustration : ' + e(noms) + ' (Pexels).') + '</p>' : '') + (F.siret ? '<p style="margin-top:8px">SIRET ' + e(F.siret) + '</p>' : '') +
    '<p class="prospect" style="margin-top:16px">' + nb('Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.') + '</p><p class="prospect" style="margin-top:4px">Cette maquette vous plaît ? Répondez simplement au message.</p></div>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span><b>Kazura</b>créateur de sites</span></a></div></div></footer>';

  var corps = [accueil, grossesse, naissance, semaines, contact];
  document.body.insertAdjacentHTML('beforeend', feuille + tete + '<main id="contenu">' + ids.map(function (id, n) {
    return '<div class="pg" id="' + id + '" data-page="' + id + '">' + nb(corps[n]) + '</div>';
  }).join('') + '</main>' + pied);

  /* ================= LE MOUVEMENT ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.35, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0); }
  function hauteurTete() { return $('#tete .barre').offsetHeight + 8; }
  function versEl(el, vite) {
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - hauteurTete() - 10;
    if (lenis) lenis.scrollTo(y, { duration: vite ? 0 : 1.6, immediate: !!vite, force: true }); else window.scrollTo(0, y);
  }

  /* apparitions : une seule vigie, chaque élément apparaît une fois */
  var vigie = null, enAttente = [];
  function observer(racine) {
    var els = $$('.ap, .mots, .ph.rev', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('vu'); }); return; }
    els.forEach(function (el) { if (!el.classList.contains('vu')) vigie.observe(el); });
  }
  if (!calme && 'IntersectionObserver' in window) vigie = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

  /* les animations sans fin s'arrêtent hors écran */
  if ('IntersectionObserver' in window) {
    var garde = new IntersectionObserver(function (es) { es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); }); });
    $$('.heros, .chap, .bande, .duo').forEach(function (s) { s.classList.add('hors'); garde.observe(s); });
  }

  /* parallaxe : positions relevées au repos, jamais pendant le défilement */
  var paras = [], vh = window.innerHeight, dernierY = -1, defile = false, tete = $('#tete');
  function mesurer() {
    vh = window.innerHeight;
    var sy = window.scrollY;
    paras = $$('.pg.active .para').map(function (f) { var r = f.getBoundingClientRect(); return { el: $('.pi', f), haut: r.top + sy, h: r.height }; }).filter(function (p) { return p.h > 0; });
    placerRepere();
    dernierY = -1;
  }
  var tMes = 0;
  function remesurer() { clearTimeout(tMes); tMes = setTimeout(mesurer, 140); }
  window.addEventListener('resize', remesurer);
  if ('ResizeObserver' in window) new ResizeObserver(remesurer).observe(document.body);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(remesurer);
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = window.scrollY;
    if (y !== dernierY) {
      dernierY = y;
      var d = y > 30;
      if (d !== defile) { defile = d; tete.classList.toggle('defile', d); }
      if (!fixe && !calme) for (var n = 0; n < paras.length; n++) {
        var q = paras[n];
        if (q.haut > y + vh + 60 || q.haut + q.h < y - 60) continue;
        var k = (q.haut + q.h / 2 - y - vh / 2) / (vh + q.h);
        q.el.style.transform = 'translate3d(0,' + (k * q.h * -0.12).toFixed(1) + 'px,0)';
      }
    }
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);

  /* ---------- les pages : une feuille monte, puis se retire ---------- */
  var feuilleEl = $('#feuille'), enCours = false, pageActive = '';
  function pageDe(id) { if (ids.indexOf(id) >= 0) return id; var el = document.getElementById(id); var pg = el && el.closest('.pg'); return pg ? pg.id : ''; }
  function activer(id) {
    pageActive = id;
    $$('.pg').forEach(function (p) { p.classList.toggle('active', p.id === id); });
    $$('a[data-lien]').forEach(function (l) { if (l.dataset.lien === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    var p = PAGES[ids.indexOf(id)];
    document.title = (id === 'accueil' ? '' : p[1] + ', ') + (F.titre || nom);
    enHaut(); if (lenis) lenis.resize();
    observer($('#' + id)); observer($('.pied'));
    mesurer(); setTimeout(mesurer, 500);
  }
  function montrer(id, cible, anime) {
    if (!anime || calme || !pageActive) { activer(id); if (cible) setTimeout(function () { versEl(cible, true); }, 60); return; }
    if (enCours) return;
    enCours = true;
    var p = PAGES[ids.indexOf(id)];
    $('#f-s').textContent = p[2] || 'Bienvenue';
    $('#f-t').innerHTML = id === 'accueil' ? e(nom) : nb(p[3]);
    feuilleEl.className = 'entre';
    if (lenis) lenis.stop();
    setTimeout(function () {
      activer(id);
      if (cible) versEl(cible, true);
      setTimeout(function () {
        feuilleEl.className = 'sort';
        if (lenis) lenis.start();
        setTimeout(function () { feuilleEl.className = ''; enCours = false; }, 1100);
      }, 380);
    }, 1050);
  }
  function aller(hash, anime) {
    var id = (hash || '').replace(/^#/, '') || 'accueil';
    var pg = pageDe(id) || 'accueil';
    var cible = ids.indexOf(id) < 0 ? document.getElementById(id) : null;
    fermerMenu();
    if (pg === pageActive) { if (cible) versEl(cible); else if (lenis) lenis.scrollTo(0, { duration: 1.4 }); else window.scrollTo(0, 0); return; }
    montrer(pg, cible, anime);
  }
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!l) return;
    var h = l.getAttribute('href');
    if (h === '#') return;
    ev.preventDefault();
    var id = h.slice(1), pg = pageDe(id);
    if (!pg) return;
    if (ids.indexOf(id) >= 0 && location.hash !== h) history.pushState(null, '', h);
    else if (ids.indexOf(id) < 0 && pg !== pageActive && location.hash !== '#' + pg) history.pushState(null, '', '#' + pg);
    aller(h, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash, true); });

  /* ---------- menu du téléphone ---------- */
  var menu = $('#menu'), bMenu = $('#b-menu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false'); if (lenis && !enCours) lenis.start(); }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#b-fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------- où en êtes-vous ? ---------- */
  var auj = new Date(); auj.setHours(12, 0, 0, 0);
  function jolie(s) { var d = new Date(s + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); }
  var ajd = auj.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
  var OU = { mode: 'attend', date: '', etape: '', titre: '', x: -1 };
  var ouPage = $('#ou-page'), ouR = $('#ou-r'), ouErr = $('#ou-err'), dateIn = $('#ou-date');
  function rendreOu() {
    var et = OU.etape && ETAPES[OU.etape];
    $$('.ou-ph img').forEach(function (im) { im.classList.toggle('on', im.dataset.s === (et ? et[4] : 'ou_vide')); });
    if (!et) {
      ouPage.innerHTML = '<span class="ou-date">aujourd’hui, le ' + ajd + '</span><h3 class="ou-titre serif">' + nb('Chaque saison a <em>ses besoins.</em>') + '</h3>' +
        '<p class="ou-vide">' + nb('Indiquez une date, ou choisissez votre moment : cette page se remplit, avec ce qui peut vous faire du bien maintenant.') + '</p>';
      ouR.classList.remove('pret'); placerRepere(); return;
    }
    var page = PAGES[ids.indexOf(et[0])];
    ouPage.innerHTML = '<span class="ou-date">le ' + ajd + '</span><h3 class="ou-titre serif">' + nb(OU.titre) + '</h3><span class="ou-saison">' + (page[1] === et[1] ? page[1] : page[1] + ', ' + et[1].charAt(0).toLowerCase() + et[1].slice(1)) + '</span>' +
      '<p style="margin-top:14px">' + nb(et[2]) + ' Ce que je peux vous apporter maintenant :</p><ul class="ou-liste">' + et[3].map(function (t, i) { return '<li style="--i:' + i + '"><span></span><span>' + nb(t) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="actions"><a class="bt petit" href="#' + (OU.etape === 'trimestre' || OU.etape === 'apres' ? 'trimestre' : et[0]) + '">Lire cette saison</a><a class="lien" href="#demande" id="ou-garder">Le dire dans ma demande ' + FL + '</a></div>' +
      '<p class="legende ou-note">' + nb('Un simple repère de calendrier : votre sage-femme ou votre médecin tient le vrai compte.') + '</p>';
    ouR.classList.remove('pret'); void ouR.offsetWidth; ouR.classList.add('pret');
    $('#ou-garder').addEventListener('click', function () { D.sit = OU.mode === 'ne' ? 'ne' : 'attend'; D.date = OU.date; if (OU.etape === 'semaines' && !OU.date) D.sit = 'ne'; remplirDemande(); });
    placerRepere();
  }
  function calculer() {
    ouErr.textContent = '';
    var s = dateIn.value; if (!s) return;
    var d = new Date(s + 'T12:00:00'); if (isNaN(d)) return;
    var j = Math.round((d - auj) / 864e5), et = '', titre = '', x = 0;
    $$('#ou-puces .puce').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    if (OU.mode === 'attend') {
      if (j > 290) { ouErr.textContent = nb('Ce terme semble bien loin : vérifiez l’année ?'); return; }
      if (j < -21) { ouErr.textContent = nb('Ce terme est passé depuis un moment : bébé est peut-être déjà là ? Choisissez « Bébé est né ».'); return; }
      var sem = borne(39 - j / 7, 0, 39), mois = borne(Math.floor(sem / 4.345) + 1, 1, 9);
      if (j <= 3) { et = 'terme'; titre = j >= 0 ? 'Le terme est dans <em>quelques jours.</em>' : 'Le terme est <em>passé de peu.</em>'; x = 9.35; }
      else { et = mois <= 3 ? 'debut' : mois <= 6 ? 'milieu' : mois <= 8 ? 'fin' : 'bientot'; titre = 'Vous êtes dans votre <em>' + ORD[mois - 1] + ' mois.</em>'; x = sem / 39 * 9; }
    } else {
      var age = -j;
      if (age < 0) { ouErr.textContent = nb('Cette date est à venir : c’est peut-être votre terme ? Choisissez « J’attends un bébé ».'); return; }
      if (age > 3 * 365) { ouErr.textContent = nb('Cette date semble bien loin : vérifiez l’année ?'); return; }
      if (age <= 14) { et = 'jours'; titre = age === 0 ? 'Bébé est né <em>aujourd’hui.</em>' : 'Bébé a <em>' + age + ' jour' + (age > 1 ? 's' : '') + '.</em>'; x = 10.4 + age / 14 * 1.6; }
      else if (age <= 42) { et = 'semaines'; var sm = Math.floor(age / 7); titre = 'Bébé a <em>' + sm + ' semaines.</em>'; x = 12 + (age - 14) / 78 * 3; }
      else if (age <= 92) { et = 'trimestre'; var mo = Math.floor(age / 30.4); titre = 'Bébé a <em>' + (mo <= 1 ? 'un mois et demi' : mo + ' mois') + '.</em>'; x = 12 + (age - 14) / 78 * 3; }
      else { et = 'apres'; var mm = Math.floor(age / 30.4); titre = 'Bébé a <em>' + (mm >= 12 ? 'plus d’un an' : mm + ' mois') + '.</em>'; x = 15; }
    }
    OU.etape = et; OU.titre = titre; OU.date = s; OU.x = x;
    rendreOu();
  }
  function mode(m) {
    OU.mode = m;
    $$('.bascule button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.mode === m)); });
    $('.bascule').classList.toggle('ne', m === 'ne');
    $('#ou-lab').textContent = m === 'ne' ? 'Mon bébé est né le' : 'Mon terme est prévu le';
    if (dateIn.value) calculer();
  }
  $$('.bascule button').forEach(function (b) { b.addEventListener('click', function () { mode(b.dataset.mode); }); });
  dateIn.addEventListener('change', calculer);
  dateIn.addEventListener('input', calculer);
  $$('#ou-puces .puce').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#ou-puces .puce').forEach(function (c) { c.setAttribute('aria-pressed', String(c === b)); });
      var et = b.dataset.etape; ouErr.textContent = ''; dateIn.value = ''; OU.date = '';
      OU.etape = et; OU.x = { debut: 1.6, milieu: 4.5, fin: 7.4, semaines: 11.6 }[et];
      OU.titre = { debut: 'Le début <em>de la grossesse.</em>', milieu: 'Le cœur <em>de la grossesse.</em>', fin: 'Les derniers <em>mois.</em>', semaines: 'Bébé est <em>là.</em>' }[et];
      mode(et === 'semaines' ? 'ne' : 'attend');
      rendreOu();
    });
  });
  function placerRepere() {
    var r = $('#repere'), l = $('#frise-l');
    if (!r || !l) return;
    var w = l.offsetWidth;
    $$('#frise-l span').forEach(function (s) {
      var z = s.dataset.z, x = OU.x;
      s.classList.toggle('on', x >= 0 && OU.etape && ((z === 'grossesse' && x < 9) || (z === 'naissance' && x >= 9 && x < 10.4) || (z === 'retour' && x >= 10.4 && x < 12) || (z === 'trimestre' && x >= 12)));
    });
    if (!OU.etape || OU.x < 0 || !w) { r.classList.remove('on'); return; }
    var B = [0, 9, 10.4, 12, 15], sp = $$('#frise-l span'), z = 0;
    while (z < 3 && OU.x >= B[z + 1]) z++;
    var f = borne((OU.x - B[z]) / (B[z + 1] - B[z]), 0, 1), seg = sp[z];
    r.style.setProperty('--x', borne(seg.offsetLeft + f * seg.offsetWidth, 2, w - 2).toFixed(1) + 'px');
    r.classList.add('on');
  }
  rendreOu();

  /* ---------- la valise ---------- */
  var cle = 'douceur-valise-' + (F.slug || 'x'), coches = {};
  try { coches = JSON.parse(localStorage.getItem(cle) || '{}') || {}; } catch (x) { coches = {}; }
  function compterValise() {
    var n = 0; $$('.v-it').forEach(function (b) { var on = !!coches[b.dataset.v]; b.setAttribute('aria-pressed', String(on)); if (on) n++; });
    $('#v-n').textContent = n;
    $('#v-t').textContent = n === 0 ? 'sur ' + nV + ', la valise attend' : n === nV ? 'sur ' + nV + ', elle est prête' : 'sur ' + nV + ', on avance';
    $('#v-b').style.transform = 'scaleX(' + (n / nV).toFixed(3) + ')';
    try { localStorage.setItem(cle, JSON.stringify(coches)); } catch (x) {}
  }
  $$('.v-it').forEach(function (b) { b.addEventListener('click', function () { coches[b.dataset.v] = !coches[b.dataset.v]; compterValise(); }); });
  $('#v-raz').addEventListener('click', function () { coches = {}; compterValise(); });
  compterValise();

  /* ---------- la demande : une carte qui s'écrit ---------- */
  var D = { prenom: '', sit: '', date: '', commune: '', envies: [], mot: '' };
  function lier(sel, cleD) { var el = $(sel); el.addEventListener('input', function () { D[cleD] = el.value.trim(); carte(); }); }
  lier('#d-prenom', 'prenom'); lier('#d-commune', 'commune'); lier('#d-mot', 'mot');
  $('#d-date').addEventListener('input', function () { D.date = this.value; carte(); });
  $$('#d-sit .puce').forEach(function (b) { b.addEventListener('click', function () { D.sit = D.sit === b.dataset.sit ? '' : b.dataset.sit; remplirDemande(); }); });
  $$('#d-envies .puce').forEach(function (b) {
    b.addEventListener('click', function () { var v = b.dataset.envie, i = D.envies.indexOf(v); if (i >= 0) D.envies.splice(i, 1); else D.envies.push(v); b.setAttribute('aria-pressed', String(i < 0)); carte(); });
  });
  function remplirDemande() {
    $$('#d-sit .puce').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.sit === D.sit)); });
    var avecDate = D.sit === 'attend' || D.sit === 'ne';
    $('#d-date-l').hidden = !avecDate;
    $('#d-date-t').textContent = D.sit === 'ne' ? 'Bébé est né le' : 'Terme prévu le';
    if (avecDate) $('#d-date').value = D.date || ''; else D.date = '';
    carte();
  }
  function liste(t) { return t.length <= 1 ? (t[0] || '') : t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1]; }
  function texte() {
    var l = [];
    if (D.prenom) l.push('Je m’appelle ' + D.prenom + '.');
    if (D.sit === 'attend') l.push(D.date ? 'J’attends un bébé pour le ' + jolie(D.date) + '.' : 'J’attends un bébé.');
    else if (D.sit === 'ne') l.push(D.date ? 'Mon bébé est né le ' + jolie(D.date) + '.' : 'Mon bébé est né il y a peu.');
    else if (D.sit === 'renseigne') l.push('Je me renseigne, pour plus tard.');
    if (D.commune) l.push('J’habite ' + aLieu(D.commune) + '.');
    if (D.envies.length) l.push('J’aimerais parler de : ' + liste(D.envies.map(function (s) { return s.charAt(0).toLowerCase() + s.slice(1); })) + '.');
    if (D.mot) l.push(D.mot);
    if (l.length) l.push('Pourrions-nous prévoir un premier échange ?');
    return l;
  }
  function carte() {
    var l = texte();
    $('#fp-salut').textContent = prenom ? 'Bonjour ' + prenom + ',' : 'Bonjour,';
    if (l.length) $('#fp-corps').textContent = nb(l.join('\n'));
    else $('#fp-corps').innerHTML = '<span class="vide">' + nb('Votre message s’écrit ici, au fil de vos réponses.') + '</span>';
    $('#fp-signe').textContent = D.prenom || '';
    var corpsMsg = (prenom ? 'Bonjour ' + prenom + ',' : 'Bonjour,') + '\n' + (l.length ? l.join('\n') : 'Je voudrais en savoir plus sur votre accompagnement.') + (D.prenom ? '\n' + D.prenom : '');
    var sms = $('#e-sms'), ml = $('#e-mail');
    if (sms) sms.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(corpsMsg);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Premier échange' + (D.prenom ? ', ' + D.prenom : '')) + '&body=' + encodeURIComponent(corpsMsg);
    $('#e-copie').dataset.texte = corpsMsg;
  }
  $('#e-copie').addEventListener('click', function () {
    var t = this.dataset.texte || '', note = $('#e-note');
    function ok() { note.innerHTML = '<span class="main" style="transform:none">Copié.</span> Collez-le dans le message de votre choix.'; }
    try { navigator.clipboard.writeText(t).then(ok, function () {}); } catch (x) {
      var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok(); } catch (y) {} ta.remove();
    }
  });
  carte();

  /* ---------- les questions ---------- */
  $$('.q button').forEach(function (b) {
    b.addEventListener('click', function () { var q = b.parentNode, on = !q.classList.contains('on'); q.classList.toggle('on', on); b.setAttribute('aria-expanded', String(on)); setTimeout(remesurer, 950); });
  });

  /* ---------- l'ouverture (07/12, remplace le volet Bonjour) : le jour qui se lève dans l'arche ----------
     Le chargement : sur le papier, l'arche de l'accueil respire lentement (une inspiration) et la photo de l'accueil y monte
     du bas vers le haut, comme le jour qui se lève (un disque qui monte du bas de l'arche) ; le nom monte mot à mot et la petite phrase manuscrite s'écrit dessous.
     Quand les polices et la photo sont prêtes (1,3 s au moins, 2,5 s au plus), l'arche devient la photo de l'accueil à sa
     place exacte (arche, ou grand panneau dans la disposition b), le nom et la phrase glissent à leur place et la page
     apparaît autour, sur une expiration : rien ne saute. Si la photo est hors de l'écran (téléphone), l'arche y descend.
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
    var T_MIN = 1300, T_MAX = 2500, T_TR = 1250;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    if (lenis) lenis.stop();
    var heros = $('#accueil .heros'), h1 = $('.h-nom', heros), hMain = $('.h-main', heros);
    var cible = $('.ph.respire', heros), cibleImg = cible && $('img', cible);
    var ouv = document.createElement('div');
    ouv.className = 'ouv'; ouv.id = 'ouv'; ouv.setAttribute('aria-hidden', 'true');
    ouv.innerHTML = '<div class="ouv-fond"></div><div class="ouv-ph"><img alt=""></div><div class="ouv-txt"><p class="ouv-nom"></p>' + (hMain ? '<span class="main ouv-main">' + hMain.innerHTML + '</span>' : '') + '</div>';
    document.body.appendChild(ouv);
    var fond = $('.ouv-fond', ouv), txt = $('.ouv-txt', ouv), nomEl = $('.ouv-nom', ouv), mainEl = $('.ouv-main', ouv), vol = $('.ouv-ph', ouv), volImg = $('img', vol);
    if (cibleImg) { volImg.src = cibleImg.currentSrc || cibleImg.getAttribute('src'); volImg.style.objectPosition = getComputedStyle(cibleImg).objectPosition; }
    else vol.style.display = 'none';
    var mots = [], boites = [], A = [], B = [], MA = null, MB = null, D = null, C = null, CI = null, CR = null, posee = true;
    var pret = false, aff = 0, construit = false, dessus = false, cote = '';
    function construire() {
      if (construit) return; construit = true;
      var cs = getComputedStyle(h1);
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'fontStretch'].forEach(function (k) { nomEl.style[k] = cs[k]; }); nomEl.style.letterSpacing = cs.letterSpacing; nomEl.style.fontVariationSettings = cs.fontVariationSettings;
      var lignes = [], haut = null;
      $$('.m', h1).forEach(function (c) { var r = c.getBoundingClientRect(); if (haut === null || Math.abs(r.top - haut) > 4) { lignes.push([]); haut = r.top; } lignes[lignes.length - 1].push(c); });
      nomEl.innerHTML = lignes.map(function (l) { return '<span class="ln">' + l.map(function (c) { return '<span class="m"><span>' + c.firstElementChild.innerHTML + '</span></span>'; }).join(' ') + '</span>'; }).join('');
      boites = $$('.m', nomEl); mots = $$('.m > span', nomEl);
      var rb = h1.getBoundingClientRect(), rc = cible && cible.getBoundingClientRect();
      dessus = !!rc && rb.top + rb.height / 2 < rc.top + rc.height / 2;
      cote = !!rc && innerWidth > 900 && (rb.right <= rc.left + 30 || rb.left >= rc.right - 30) ? (rb.left < rc.left ? 'g' : 'd') : '';
      txt.classList.toggle('a-gauche', !!cote);
      placer();
    }
    // la composition : l'arche et le texte, l'un au-dessus de l'autre (téléphone) ou côte à côte (ordinateur)
    function placer() {
      var vw = innerWidth, vh = innerHeight;
      var tw = construit ? txt.offsetWidth : 0, th = construit ? txt.offsetHeight : 120;
      var w = Math.round(Math.min(vw * (cote ? .2 : .44), vh * .3, 300)), h = Math.round(w * 1.37);
      if (cote) {
        var gx = Math.round(Math.max(48, vw * .05)), x0 = Math.round((vw - (tw + gx + w)) / 2);
        D = { x: cote === 'g' ? x0 + tw + gx : x0, y: Math.round((vh - h) / 2), w: w, h: h };
        txt.style.left = (cote === 'g' ? x0 : x0 + w + gx) + 'px'; txt.style.top = Math.round((vh - th) / 2) + 'px';
      } else {
        var g = Math.round(Math.max(22, vh * .035)), haut = Math.round((vh - (h + g + th)) / 2);
        D = { x: Math.round((vw - w) / 2), y: dessus ? haut + th + g : haut, w: w, h: h };
        txt.style.left = Math.round((vw - tw) / 2) + 'px'; txt.style.top = (dessus ? haut : haut + h + g) + 'px';
      }
    }
    function boite(el, b) { el.style.left = b.x.toFixed(1) + 'px'; el.style.top = b.y.toFixed(1) + 'px'; el.style.width = b.w.toFixed(1) + 'px'; el.style.height = b.h.toFixed(1) + 'px'; }
    function rayons(el, r) { el.style.borderRadius = r.map(function (v) { return v.toFixed(1) + 'px'; }).join(' '); }
    // une image du chargement (p de 0 à 1)
    function charge(p) {
      var c = pret ? p : Math.min(p, .86);
      aff = fige != null ? c : aff + (c - aff) * .12;
      boite(vol, D); rayons(vol, [D.w / 2, D.w / 2, 3, 3]);
      var lever = e3(borne(aff, 0, 1));
      vol.style.clipPath = 'circle(' + (D.h * 1.5 * lever).toFixed(1) + 'px at 50% 100%)'; // le jour se lève : un disque monte du bas de l'arche
      vol.style.transform = 'scale(' + (.94 + .06 * sortie(borne(p, 0, 1))).toFixed(4) + ')';
      volImg.style.transform = 'scale(' + (1.16 - .1 * lever).toFixed(4) + ')';
      if (!construit) return;
      txt.style.opacity = 1;
      var n = mots.length;
      mots.forEach(function (sp, i) { var u = sortie(borne((p - .12 - i / Math.max(1, n) * .3) / .5, 0, 1)); sp.style.transform = 'translate3d(0,' + (135 * (1 - u)).toFixed(2) + '%,0)'; });
      if (mainEl) { var wv = e3(borne((p - .42) / .5, 0, 1)); mainEl.style.clipPath = 'inset(-20% ' + (100 * (1 - wv)).toFixed(2) + '% -20% -4%)'; }
    }
    function revelerAutour() {
      $$('.m > span', h1).forEach(function (x) { x.style.transition = 'none'; }); h1.classList.add('vu');
      if (hMain) { hMain.style.transition = 'none'; hMain.classList.add('vu'); hMain.style.visibility = 'hidden'; }
      if (cible) { [cible, $('.pi', cible), cibleImg].forEach(function (x) { x.style.transition = 'none'; }); cible.classList.add('vu'); cible.style.visibility = 'hidden'; }
      observer($('.pg.active')); observer($('.pied'));
    }
    function mesurerTransition() {
      mots.forEach(function (sp) { sp.style.transform = 'none'; });
      A = boites.map(function (b) { return b.getBoundingClientRect(); });
      B = $$('.m', h1).map(function (b) { return b.getBoundingClientRect(); });
      if (mainEl) { mainEl.style.clipPath = 'none'; mainEl.style.transform = getComputedStyle(hMain).transform; MA = mainEl.getBoundingClientRect(); MB = hMain.getBoundingClientRect(); }
      if (cible) {
        var r = cible.getBoundingClientRect(), ri = cibleImg.getBoundingClientRect(), cs = getComputedStyle(cible);
        C = { x: r.left, y: r.top, w: r.width, h: r.height };
        CI = { x: ri.left - r.left, y: ri.top - r.top, w: ri.width, h: ri.height };
        CR = ['borderTopLeftRadius', 'borderTopRightRadius', 'borderBottomRightRadius', 'borderBottomLeftRadius'].map(function (k) { return Math.min(parseFloat(cs[k]) || 0, r.width / 2, r.height / 2); });
        posee = r.width > 0 && r.top < innerHeight - 90;
      }
      vol.style.clipPath = 'none'; vol.style.transform = 'none';
    }
    function transition(k) {
      boites.forEach(function (b, i) {
        var u = e4(borne((k - .05 - i * .015) / .8, 0, 1));
        b.style.transform = 'translate3d(' + ((B[i].left - A[i].left) * u).toFixed(2) + 'px,' + ((B[i].top - A[i].top) * u).toFixed(2) + 'px,0)';
      });
      if (mainEl) { var um = e4(borne((k - .1) / .8, 0, 1)); mainEl.style.translate = ((MB.left - MA.left) * um).toFixed(2) + 'px ' + ((MB.top - MA.top) * um).toFixed(2) + 'px'; }
      if (cible) {
        var u = e4(borne(k / .9, 0, 1));
        if (posee) {
          boite(vol, { x: D.x + (C.x - D.x) * u, y: D.y + (C.y - D.y) * u, w: D.w + (C.w - D.w) * u, h: D.h + (C.h - D.h) * u });
          var R0 = [D.w / 2, D.w / 2, 3, 3]; rayons(vol, R0.map(function (v, i) { return v + (CR[i] - v) * u; }));
          var s0 = Math.max(D.w / CI.w, D.h / CI.h) * 1.06, I0 = { x: (D.w - CI.w * s0) / 2, y: (D.h - CI.h * s0) / 2, w: CI.w * s0, h: CI.h * s0 };
          volImg.style.transform = 'none';
          boite(volImg, { x: I0.x + (CI.x - I0.x) * u, y: I0.y + (CI.y - I0.y) * u, w: I0.w + (CI.w - I0.w) * u, h: I0.h + (CI.h - I0.h) * u });
        } else vol.style.transform = 'translate3d(0,' + ((innerHeight - D.y + 30) * u).toFixed(1) + 'px,0)';
      }
      fond.style.opacity = (1 - e3(borne((k - .25) / .6, 0, 1))).toFixed(3);
    }
    function finir() {
      if (cible) cible.style.visibility = '';
      if (hMain) hMain.style.visibility = '';
      H.classList.remove('ouverture'); ouv.parentNode.removeChild(ouv);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        $$('.m > span', h1).forEach(function (x) { x.style.transition = ''; });
        if (hMain) hMain.style.transition = '';
        if (cible) [cible, $('.pi', cible), cibleImg].forEach(function (x) { x.style.transition = ''; });
      }); });
      if (lenis) lenis.start();
      remesurer();
    }
    var ELS = [h1, hMain];
    polices(ELS).then(construire);
    setTimeout(construire, 900);
    placer(); charge(0);
    attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { pret = true; });
    if (fige != null) {
      attendre(cibleImg ? [cibleImg, volImg] : [], T_MAX, ELS).then(function () { setTimeout(function () { construire(); placer(); pret = true; charge(fige); }, 150); });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        charge(borne(t / T_MIN, 0, 1));
        if ((pret && t >= T_MIN && construit && aff > .97) || t >= T_MAX) {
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

  var depart = location.hash || '#accueil';
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  aller(depart, false);
  if (H.classList.contains('ouverture') && !calme && pageActive === 'accueil' && depart === '#accueil' && $('#accueil .heros .h-nom')) {
    if (vigie) vigie.disconnect(); // l'accueil attend la fin du chargement pour apparaître
    ouvrir();
  } else H.classList.remove('ouverture');
})();

/* 10/12 (passe qualité) : espaces insécables devant ? ! : ; » et après « (jamais de signe seul en début de ligne),
   et questions (details) qui s'ouvrent et se ferment en glissant au lieu de sauter. */
(function () {
  var re = / ([?!:;»])|« /;
  function insec(racine) {
    var tw = document.createTreeWalker(racine || document.body, NodeFilter.SHOW_TEXT, null), n, l = [];
    while ((n = tw.nextNode())) if (re.test(n.data) && !(n.parentElement && n.parentElement.closest('script,style,textarea'))) l.push(n);
    l.forEach(function (t) { t.data = t.data.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); });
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
