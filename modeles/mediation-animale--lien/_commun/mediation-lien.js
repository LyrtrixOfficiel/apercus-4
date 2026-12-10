/* Médiation animale et équithérapie, DA « Le lien » (02/12/2026). Toute la maquette est écrite ici à partir de window.FICHE.
   L'idée : un fil fin et continu relie, au défilement, le point où une main touche un animal, d'une photo à la suivante.
   Le réglage « mouvements réduits » du système n'est jamais lu : seul ?calme=1 calme la page. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var e = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  /* titre : *mots* en italique d'accent ; chaque mot insécable (jamais coupé au milieu) */
  function mots(t) {
    return e(t).split('*').map(function (seg, i) {
      var w = seg.split(' ').map(function (m) { return m ? '<span class="m">' + m + '</span>' : ''; }).join(' ');
      return i % 2 ? '<em>' + w + '</em>' : w;
    }).join('');
  }

  /* ---------------- la fiche ---------------- */
  var AN = F.animal || 'chien';
  var P = F.ph || {};
  var PRO = F.photos || [];
  var pubs = F.publics && F.publics.length ? F.publics : ['enfants', 'aines', 'etablissements', 'adultes'];
  var prenom = F.prenom || '';
  var nom = F.nom || '';
  var ville = F.ville || '';
  var elle = F.sexe === 'F';
  var metier = F.metier || (AN === 'cheval' ? 'Équithérapie' : 'Médiation animale');
  var mSa = metier.toLowerCase();
  var titreMetier = /ferme/.test(mSa) ? 'Médiation animale' : (metier.length > 22 ? (AN === 'cheval' ? 'Équithérapie' : 'Médiation animale') : metier);
  var sousMetier = /ferme/.test(mSa) ? 'à la ferme, ' : '';
  var aVille = /^le /i.test(ville) ? 'au ' + ville.slice(3) : /^les /i.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var COMM = (F.communes || []).filter(function (c) { return c && c.toLowerCase() !== ville.toLowerCase(); });
  var tel = (F.mobile || F.fixe || '').replace(/[^\d+]/g, '');
  var telTxt = F.mobile || F.fixe || '';
  var mail = F.mail || '';
  var qui = prenom || nom;
  var EX = function (t) { return '<span class="ex">' + e(t) + '</span>'; };

  var A = {
    cheval: { un: 'un cheval', le: 'le cheval', les: 'les chevaux', du: 'du cheval', au: 'au cheval', lieu: 'au pré', poil: 'le poil chaud d’un cheval',
      geste: 'brosser, curer un pied, démêler une crinière', faire: 'marcher à côté de lui, le mener en longe, s’arrêter, repartir. Monter, parfois, si c’est le bon jour',
      vient: 'Au contact des chevaux, dehors le plus souvent, au rythme du pas.' },
    chien: { un: 'un chien', le: 'le chien', les: 'les chiens', du: 'du chien', au: 'au chien', lieu: 'chez vous ou en salle', poil: 'le poil chaud d’un chien',
      geste: 'brosser, donner une friandise, caresser une tête posée sur les genoux', faire: 'un petit parcours, une balle à lancer, une promenade côte à côte',
      vient: 'Le chien vient à vous : à domicile, en établissement, à l’école.' },
    ferme: { un: 'un animal de la ferme', le: 'l’animal', les: 'les animaux', du: 'des animaux', au: 'aux animaux', lieu: 'à la ferme', poil: 'un lapin tiède dans les bras',
      geste: 'nourrir les poules, brosser l’âne, tenir un lapin contre soi', faire: 'remplir les gamelles, mener l’âne, ramasser les œufs, s’occuper des petits',
      vient: 'Les rencontres se font à la ferme, et parfois les petits animaux viennent jusqu’à vous.' }
  }[AN] || {};

  /* ---------------- les photos ---------------- */
  var ALT = { cheval: 'Une main posée sur un cheval', chien: 'Une main qui caresse un chien', petits: 'Un petit animal tenu dans les mains', ane: 'Un âne qui s’approche',
    etab: 'Une rencontre avec un animal', lumiere: 'Un animal au pré, dans la lumière' };
  var usages = {};
  function src(k) {
    if (k && k.indexOf('pro:') === 0) { var p = PRO[+k.slice(4)]; return p ? { s: p.f, s8: p.f, l: p.l, h: p.h, a: [0.5, 0.5], pro: 1 } : null; }
    if (!k) return null;
    var f = (F.formats || {})[k] || [1600, 1067];
    return { s: '../_commun/photos/' + k + '.webp', s8: '../_commun/photos/' + k + '-800.webp', l: f[0], h: f[1], a: (F.ancres || {})[k] || [0.5, 0.5] };
  }
  /* cls : forme et taille ; ancre : le fil passe par le point de contact */
  function photo(k, cls, ancre, taille) {
    var s = src(k);
    if (!s) return '<figure class="ph vide ' + (cls || '') + '"><figcaption>Ici, une de vos photos</figcaption></figure>';
    usages[k] = 1;
    var ax = Math.min(0.85, Math.max(0.15, s.a[0])), ay = Math.min(0.85, Math.max(0.15, s.a[1]));
    var alt = s.pro ? 'Photo de ' + nom : (ALT[k.split('-')[0]] || 'Photo d’illustration') + ' (photo d’illustration)';
    return '<figure class="ph ' + (cls || '') + (ancre ? ' ancre' : '') + (s.pro ? ' pro' : '') + '" data-ax="' + s.a[0] + '" data-ay="' + s.a[1] + '" data-px="' + ax + '" data-py="' + ay + '" data-iw="' + s.l + '" data-ih="' + s.h + '">' +
      '<img src="' + s.s8 + '" srcset="' + s.s8 + ' 800w, ' + s.s + ' 1600w" sizes="' + (taille || '(max-width: 760px) 100vw, 50vw') + '" alt="' + e(alt) + '" decoding="async" loading="' + (cls && cls.indexOf('heros') >= 0 ? 'eager' : 'lazy') + '" style="object-position:' + (ax * 100).toFixed(0) + '% ' + (ay * 100).toFixed(0) + '%"></figure>';
  }
  /* les photos du prospect passent devant */
  var proPris = {};
  function pro(i, sinon) { if (PRO.length > i) { proPris[i] = 1; return 'pro:' + i; } return sinon; }
  var heros = pro(0, P.heros);
  var animalPh = (H.className.indexOf('disp-b') >= 0 && PRO.length > 1) ? pro(1) : P.animal;
  var motsPh = PRO.length > 7 ? pro(2) : P.mots;
  var pratiquePh = PRO.length > 7 ? pro(3) : P.pratique;
  var PRO_MUR = PRO.map(function (p, i) { return i; }).filter(function (i) { return !proPris[i]; });

  /* ---------------- les pages ---------------- */
  var PAGES = [{ id: 'accueil', t: 'Accueil' }, { id: 'seance', t: 'La séance' }];
  if (pubs.indexOf('enfants') >= 0) PAGES.push({ id: 'enfants', t: 'Les enfants' });
  if (pubs.indexOf('aines') >= 0) PAGES.push({ id: 'aines', t: 'Les aînés' });
  if (pubs.indexOf('etablissements') >= 0) PAGES.push({ id: 'etablissements', t: 'Les établissements' });
  PAGES.push({ id: 'pourqui', t: 'Pour qui ?' });
  function suivante(id) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i].id === id) return PAGES[(i + 1) % PAGES.length]; return PAGES[0]; }
  function suite(id, phrase) {
    var s = suivante(id);
    return '<section class="suite"><p class="monte">' + e(phrase) + '</p><a class="bt fil-fin" href="#' + s.id + '"><span>' + e(s.t) + '</span><i aria-hidden="true">→</i></a></section>';
  }
  function entete(t, chapo, ph, v) {
    return '<header class="entete ' + (v || 'ent-a') + '"><div class="entete-txt"><h1 class="ajuste">' + mots(t) + '</h1><p class="chapo monte">' + chapo + '</p></div>' + (ph ? photo(ph, 'entete-ph ombre o3', true, '(max-width: 760px) 100vw, 40vw') : '') + '</header>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= ACCUEIL ================= */
  var PUB = {
    enfants: { t: 'Pour un enfant', d: 'Timide, agité, fâché avec les mots, ou en situation de handicap.', page: 'enfants' },
    aines: { t: 'Pour un parent âgé', d: 'À domicile, en résidence, en EHPAD : un moment attendu dans la semaine.', page: 'aines' },
    etablissements: { t: 'Pour un établissement', d: 'EHPAD, IME, écoles, foyers : un projet construit avec vos équipes.', page: 'etablissements' },
    adultes: { t: 'Pour moi-même', d: 'Une période difficile, une envie de ralentir, de se retrouver.', page: 'pourqui' }
  };
  var dispo = (H.className.match(/disp-(\w)/) || [])[1] || 'a';
  var heroTxt = '<div class="heros-txt">' +
    '<p class="sur monte"><span class="pastille">' + e(nom) + '</span></p>' +
    '<h1 class="heros-titre ajuste"><span class="l1">' + mots(titreMetier) + '</span><span class="l2">' + mots(sousMetier + aVille) + '</span></h1>' +
    '<p class="chapo monte">' + (AN === 'cheval' ? 'Une main, un cheval, et le temps qu’il faut. ' : AN === 'ferme' ? 'Une main, un animal de la ferme, et le temps qu’il faut. ' : 'Une main, un chien, et le temps qu’il faut. ') +
    'Des séances pour les enfants, les aînés et les établissements, <b>en complément des soins.</b></p>' +
    '<div class="actions monte"><a class="bt plein" href="#pourqui">Composer ma demande</a>' + (tel ? '<a class="bt" href="tel:' + tel + '">' + e(telTxt) + '</a>' : '') + '</div></div>';
  var heroPh = dispo === 'b' ? '<div class="heros-duo">' + photo(heros, 'heros h1p ombre', true, '(max-width: 760px) 100vw, 34vw') + photo(animalPh, 'heros h2p', true, '(max-width: 760px) 60vw, 26vw') + '<p class="duo-mot" aria-hidden="true">le lien</p></div>' :
    photo(heros, 'heros h1p ombre', true, dispo === 'c' ? '100vw' : '(max-width: 760px) 100vw, 55vw');
  var accueil = '<section class="heros-zone">' + (dispo === 'c' ? heroTxt + heroPh : heroPh + heroTxt) + '</section>' +
    /* ce qui se passe, en bref */
    '<section class="bref pan">' + '<div class="bref-ph">' + photo(P.bref && P.bref[0], 'b1', true, '(max-width: 760px) 70vw, 28vw') + photo(P.bref && P.bref[1], 'b2', false, '(max-width: 760px) 50vw, 18vw') + '</div>' +
    '<div class="bref-txt"><p class="kicker monte">Pendant une séance</p><h2 class="ajuste">' + mots('On ne demande *rien à personne.*') + '</h2>' +
    '<p class="grand-p monte">On arrive, on regarde, on s’approche. On touche quand on est prêt. On prend soin : ' + e(A.geste) + '. ' + (AN === 'cheval' ? 'Et ' + 'le cheval, lui, répond à sa façon.' : 'Et l’animal, lui, répond à sa façon.') + '</p>' +
    '<p class="monte">' + (prenom ? e(prenom) + ' guide' : 'Le praticien guide') + ', observe, met des mots sur ce qui se passe. L’animal fait le lien.</p>' +
    '<a class="lien-fleche monte" href="#seance">Ce qui se passe, moment par moment</a></div></section>' +
    /* les publics, en lignes */
    '<section class="publics"><p class="kicker monte">Pour qui ?</p><h2 class="ajuste">' + mots('Chacun *son chemin* vers l’animal.') + '</h2><ul class="lignes">' +
    pubs.map(function (k, i) {
      var p = PUB[k]; return '<li class="monte" style="--d:' + (i * 0.08).toFixed(2) + 's"><a href="#' + p.page + '"' + (k === 'adultes' ? ' data-choix="adultes"' : '') + '>' + photo(P.pourqui && P.pourqui[k], 'rond', false, '160px') +
        '<span class="l-t">' + e(p.t) + '</span><span class="l-d">' + e(p.d) + '</span><i aria-hidden="true">→</i></a></li>';
    }).join('') + '</ul></section>' +
    /* ses mots */
    '<section class="sesmots">' + photo(motsPh, 'mots-ph ombre o3', true, '(max-width: 760px) 100vw, 40vw') + '<div class="mots-txt">' +
    (F.description ? '<p class="kicker monte">' + (prenom ? 'Les mots de ' + e(prenom) : 'En quelques mots') + '</p><blockquote class="monte">« ' + e(F.description) + ' »</blockquote>' +
      (F.creation ? '<p class="monte petit">En activité depuis ' + e(F.creation) + '.</p>' : '') :
      '<p class="kicker monte">' + (prenom ? 'Les mots de ' + e(prenom) : 'Vos mots') + '</p><h2 class="ajuste">' + mots('Ici, *votre histoire.*') + '</h2>' +
      '<p class="grand-p monte">Pourquoi les animaux, d’où vous venez, ce qui vous tient à cœur : ' + EX('à écrire avec vos mots') + '</p>' +
      '<p class="monte petit">Les passages surlignés sont à remplir ensemble. Rien n’est inventé à votre place.</p>') +
    '</div></section>' +
    (PRO_MUR.length ? '<section class="chez"><p class="kicker monte">Chez ' + e(nom) + '</p><h2 class="ajuste">' + mots('Les animaux, *pour de vrai.*') + '</h2><div class="mur n' + Math.min(PRO_MUR.length, 6) + '">' +
      PRO_MUR.map(function (i, k) { var p = PRO[i]; return photo('pro:' + i, 'mur-ph ' + (p.h > p.l ? 'haut' : 'large'), k === 0, '(max-width: 760px) 50vw, 30vw'); }).join('') + '</div></section>' : '') +
    /* où */
    '<section class="ou"><div class="ou-txt"><p class="kicker monte">Où</p><h2 class="ajuste">' + mots(sousMetier ? 'À la ferme, *' + aVille + '.*' : 'Tout près, *' + aVille + '.*') + '</h2>' +
    '<p class="grand-p monte">' + (F.dans ? 'Les séances ont lieu ' + e(F.dans) + '. ' : '') + e(A.vient) + '</p>' +
    (COMM.length ? '<ul class="communes monte">' + COMM.slice(0, 8).map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '<li>et alentours</li></ul>' : '<p class="monte">Les communes où vous intervenez : ' + EX('à compléter') + '</p>') +
    '</div>' + photo(pratiquePh, 'ou-ph ombre o2', true, '(max-width: 760px) 100vw, 45vw') + '</section>' +
    suite('accueil', 'Et maintenant, une séance, pas à pas.');

  /* ================= LA SÉANCE ================= */
  var MOM = [
    ['En arrivant', 'On prend le temps d’arriver.', 'On pose ses affaires, on regarde ' + (AN === 'chien' ? 'le chien de loin' : 'les animaux de loin') + '. On se dit bonjour, on parle de la semaine. Rien à réussir, rien à prouver.'],
    ['Pour faire connaissance', 'On s’approche, doucement.', (AN === 'chien' ? 'Le chien' : 'L’animal') + ' reste libre de venir ou non. On apprend à lire ses oreilles, son regard, sa façon de se tenir. Et à demander, plutôt qu’à prendre.'],
    ['Au contact', 'On prend soin.', 'Des gestes simples : ' + A.geste + '. Des gestes qui demandent d’être là, vraiment, et qui rendent fier.'],
    ['Ensemble', 'On fait ensemble.', A.faire.charAt(0).toUpperCase() + A.faire.slice(1) + '. Chacun trouve son rôle, à sa mesure.'],
    ['Avant de partir', 'On se dit au revoir.', 'On remercie l’animal, on raconte ce qu’on a vécu. ' + (prenom ? e(prenom) : 'Le praticien') + ' note ce qui s’est passé, pour la fois suivante, et en parle avec la famille ou l’équipe.']
  ];
  var seance = entete('Comment ça *se passe.*', 'Du premier bonjour à l’au revoir' + (prenom ? ', expliqué par ' + e(prenom) : '') + '. Chaque séance est différente, mais elle suit souvent ce chemin.', P.bref && P.bref[2]) +
    '<section class="moments">' +
    MOM.map(function (m, i) {
      return '<article class="moment m' + i + '">' + photo(P.seance && P.seance[i], 'mom-ph ombre o' + (i % 3 + 1), true, '(max-width: 760px) 100vw, 46vw') +
        '<div class="mom-txt"><p class="quand monte">' + e(m[0]) + '</p><h2 class="ajuste">' + mots(m[1]) + '</h2><p class="grand-p monte">' + e(m[2]) + '</p></div></article>';
    }).join('') + '</section>' +
    '<section class="quatre"><p class="kicker monte">Ce qu’on vient chercher</p><ul>' +
    [['Le lien', 'Être choisi par un animal, ça compte.'], ['La confiance', AN === 'cheval' ? 'Se faire suivre par cinq cents kilos de douceur.' : 'Être accueilli tel qu’on est, sans jugement.'],
     ['L’apaisement', 'Son rythme ralentit le nôtre.'], ['L’élan', 'S’occuper d’un autre, et repartir un peu plus grand.']].map(function (q, i) {
      return '<li class="monte" style="--d:' + (i * 0.1).toFixed(1) + 's"><b>' + mots(q[0]) + '</b><span>' + e(q[1]) + '</span></li>';
    }).join('') + '</ul></section>' +
    '<section class="cadre"><div><p class="kicker monte">Pour être clair</p><h2 class="ajuste">' + mots('Un accompagnement, *en plus des soins.*') + '</h2>' +
    '<p class="grand-p monte">' + (AN === 'cheval' ? 'Ce n’est ni une leçon d’équitation, ni un traitement.' : 'Ce n’est ni un spectacle d’animaux, ni un traitement.') + ' La médiation animale vient en complément du suivi de chacun, jamais à la place. Aucune promesse de résultat : chacun avance à son rythme.</p></div>' +
    '<div class="votre"><p class="kicker monte">Votre façon de faire</p><dl class="monte"><dt>Durée d’une séance</dt><dd>' + EX('à préciser') + '</dd><dt>Seul ou en petit groupe</dt><dd>' + EX('à préciser') + '</dd>' +
    '<dt>Le rythme conseillé</dt><dd>' + EX('à préciser') + '</dd><dt>Vos animaux, leurs noms</dt><dd>' + EX('à présenter') + '</dd><dt>Votre parcours, vos formations</dt><dd>' + EX('à raconter') + '</dd></dl></div></section>' +
    suite('seance', pubs.indexOf('enfants') >= 0 ? 'Vous venez pour un enfant ?' : 'Chacun son chemin.');

  /* ================= LES ENFANTS ================= */
  var enfants = entete('À hauteur *d’enfant.*', 'Pour les familles d’abord : ce que votre enfant vit pendant une séance. Puis quelques mots à lire avec lui.', P.enfants && P.enfants[0], 'ent-b') +
    '<section class="duo-txt"><div class="dt-ph">' + photo(P.enfants && P.enfants[1], 'grand-ph ombre o3', true, '(max-width: 760px) 100vw, 45vw') + '</div><div class="dt-txt"><p class="kicker monte">Ce qu’il vit</p><h2 class="ajuste">' + mots('Pas besoin de mots *pour être compris.*') + '</h2>' +
    '<p class="grand-p monte">Avec ' + e(A.un) + ', un enfant découvre qu’il peut rassurer plus grand ou plus petit que lui. Il apprend la douceur des gestes, la patience, et la fierté d’avoir réussi quelque chose de vrai.</p>' +
    '<p class="monte">Timide, agité, fâché avec l’école, en situation de handicap, avec des troubles du spectre de l’autisme : la séance s’adapte à l’enfant, jamais l’inverse.</p></div></section>' +
    '<section class="nuage"><p class="kicker monte">On vient souvent pour</p><ul>' + ['Oser', 'Se poser', 'Se concentrer', 'Canaliser son énergie', 'Communiquer autrement', 'Être fier de soi', 'Souffler'].map(function (t, i) {
      return '<li class="monte" style="--d:' + (i * 0.06).toFixed(2) + 's">' + e(t) + '</li>';
    }).join('') + '</ul><p class="petit monte">Ce sont des pistes, pas des promesses : chaque enfant avance à sa façon.</p></section>' +
    '<section class="pour-toi"><div class="pt-txt"><p class="kicker monte">À lire avec votre enfant</p><p class="toi monte">' +
    (AN === 'cheval' ? 'Tu vas rencontrer un cheval. Il est grand, mais il est doux. Tu n’es pas obligé de le toucher tout de suite. Tu peux le regarder, lui parler, le brosser. Il te dira à sa façon s’il est content.' :
     AN === 'ferme' ? 'Tu vas rencontrer des animaux de la ferme : un âne, des lapins, des poules. Tu peux les regarder, leur donner à manger, en tenir un contre toi. Ils te diront à leur façon s’ils sont contents.' :
     'Tu vas rencontrer un chien. Il est gentil et il aime les caresses. Tu n’es pas obligé de le toucher tout de suite. Tu peux le regarder, lui lancer la balle, le brosser. Il te dira à sa façon s’il est content.') +
    '</p></div>' + photo(P.enfants && P.enfants[2], 'blob', true, '(max-width: 760px) 100vw, 40vw') + '</section>' +
    '<section class="questions court"><p class="kicker monte">Les parents demandent</p>' + qr([
      ['À partir de quel âge ?', 'Dès que l’enfant marche, souvent, et jusqu’à l’adolescence. On en parle ensemble : chaque enfant est différent.'],
      ['Puis-je rester pendant la séance ?', 'Ça se décide ensemble, selon l’enfant. Parfois le parent aide, parfois il vaut mieux qu’il regarde un peu plus loin.'],
      ['Et s’il a peur ?', 'On commence de loin. La peur fait partie du chemin, et c’est parfois pour elle qu’on vient. Rien n’est jamais imposé.']
    ]) + '</section>' + suite('enfants', 'Et pour les plus âgés ?');

  /* ================= LES AÎNÉS ================= */
  var aines = entete('Un moment *bien à eux.*', 'À domicile, en résidence, en EHPAD, ou ' + e(A.lieu) + '. Un moment doux, attendu dans la semaine.', null, 'ent-c') +
    '<section class="bande">' + photo(P.aines && P.aines[0], 'bande-ph', true, '100vw') + '<p class="bande-mot ajuste">' + mots('Une main qui se pose *sur ' + A.poil + '.*') + '</p></section>' +
    '<section class="lent"><div><p class="kicker monte">Ce qui se passe</p><p class="tres-grand monte">' +
    (AN === 'cheval' ? 'On approche le poney ou le cheval, on le caresse, on le brosse, assis si besoin. ' : AN === 'ferme' ? 'Un lapin sur les genoux, une poule à nourrir, l’âne qui pose la tête. ' : 'Le chien vient s’asseoir contre la jambe, pose la tête sur les genoux. ') +
    'Les gestes reviennent, les souvenirs aussi, et souvent les mots.</p>' + photo(P.aines && P.aines[1], 'lent-ph ombre', true, '(max-width: 760px) 100vw, 40vw') + '</div>' +
    '<ul class="apports">' + [['Des gestes', 'Caresser, brosser, nourrir : des gestes connus, faits à son rythme.'], ['Des souvenirs', 'Le chien de l’enfance, la ferme des grands-parents : ça se raconte.'],
      ['Des mots', 'On parle à l’animal, puis aux autres. La conversation démarre toute seule.'], ['Un rendez-vous', 'Un moment qu’on attend, qui rythme la semaine.']].map(function (a, i) {
      return '<li class="monte" style="--d:' + (i * 0.08).toFixed(2) + 's"><b>' + e(a[0]) + '</b><span>' + e(a[1]) + '</span></li>';
    }).join('') + '</ul><p class="petit monte">Rien n’est attendu, tout est accueilli. La médiation accompagne, en complément des soins.</p></section>' +
    '<section class="proches pan">' + photo(P.aines && P.aines[2], 'pr-ph', true, '(max-width: 760px) 70vw, 24vw') + '<div><p class="kicker monte">Pour les proches</p><h2 class="ajuste">' + mots('Vous pensez à *votre père, votre mère ?*') + '</h2>' +
    '<p class="grand-p monte">On en parle d’abord avec vous : ses goûts, ses habitudes, ce qui le fatigue, ce qui l’égaie. Puis on organise la rencontre, chez lui ou dans sa résidence, avec l’accord de l’équipe.</p>' +
    '<a class="bt plein monte" href="#pourqui" data-choix="aines">Demander pour un parent âgé</a></div></section>' + suite('aines', pubs.indexOf('etablissements') >= 0 ? 'Vous travaillez dans un établissement ?' : 'Pour qui cherchez-vous ?');

  /* ================= LES ÉTABLISSEMENTS ================= */
  var etab = entete(AN === 'cheval' ? 'Votre groupe *au pré.*' : 'Les animaux *viennent à vous.*', 'EHPAD, IME, MAS, FAM, écoles, crèches, foyers, hôpitaux de jour : le projet se construit avec vos équipes.', P.etab && P.etab[0], 'ent-d') +
    '<section class="types"><ul>' + ['EHPAD', 'IME', 'MAS', 'FAM', 'Écoles', 'Crèches', 'Foyers', 'Hôpitaux de jour', 'Centres sociaux'].map(function (t, i) {
      return '<li class="monte" style="--d:' + (i * 0.05).toFixed(2) + 's">' + e(t) + '</li>'; }).join('') + '</ul></section>' +
    '<section class="projet"><div class="pj-titre"><p class="kicker monte">Comment ça se construit</p><h2 class="ajuste">' + mots('Un projet, *avec votre équipe.*') + '</h2>' + photo(P.etab && P.etab[1], 'pj-ph ombre', true, '(max-width: 760px) 100vw, 36vw') + '</div><div class="pj-liste">' +
    [['On se rencontre', 'Une visite, ou un appel : vos résidents ou vos jeunes, vos contraintes, vos envies. On regarde ensemble ce qui a du sens.'],
     ['On écrit les objectifs', 'Des objectifs simples, choisis avec l’équipe : communication, motricité, apaisement, plaisir partagé. Sans promesse, mais avec un cap.'],
     ['On se retrouve régulièrement', 'Des séances en petits groupes ou en individuel, à un rythme qui vous convient, avec un membre de l’équipe présent.'],
     ['On fait le point', 'Après chaque séance, quelques mots pour l’équipe. En fin de cycle, un bilan partagé, et la suite si vous le souhaitez.']].map(function (x) {
      return '<div class="pj"><h3 class="monte">' + e(x[0]) + '</h3><p class="grand-p monte">' + e(x[1]) + '</p></div>';
    }).join('') + '</div></section>' +
    '<section class="dossier"><div><p class="kicker monte">Ce que vous pouvez demander</p><h2 class="ajuste">' + mots('Tout ce qu’il faut *pour décider.*') + '</h2>' +
    '<p class="grand-p monte">Une présentation du projet, à montrer en réunion d’équipe ou au conseil de la vie sociale.</p></div><dl class="monte">' +
    '<dt>Les animaux et leur suivi</dt><dd>' + EX('à présenter') + '</dd><dt>Assurance professionnelle</dt><dd>' + EX('à joindre') + '</dd><dt>Formation, parcours</dt><dd>' + EX('à raconter') + '</dd>' +
    '<dt>Tarifs pour les établissements</dt><dd>' + EX('ici, vos tarifs') + '</dd><dt>Déplacements</dt><dd>' + (COMM.length ? e(COMM.slice(0, 4).join(', ')) + ' et alentours' : EX('vos communes')) + '</dd></dl>' +
    '<a class="bt plein monte" href="#pourqui" data-choix="etablissements">Demander une présentation</a></section>' +
    suite('etablissements', 'À votre tour : pour qui cherchez-vous ?');

  /* ================= POUR QUI ? ================= */
  var CAS = {
    enfants: { t: 'Un enfant', titre: 'Pour un enfant', duree: 'Souvent 45 minutes à 1 heure', cadre: AN === 'cheval' ? 'Au pré, seul ou à deux, au sol le plus souvent. Un parent peut rester.' : AN === 'ferme' ? 'À la ferme, seul ou en petit groupe. Un parent peut rester.' : 'À la maison ou en salle, seul ou à deux. Un parent peut rester.',
      obj: ['Prendre confiance', 'Se poser', 'Se concentrer', 'Communiquer autrement'], q: { t: 'Son âge', o: ['Moins de 6 ans', '6 à 11 ans', '12 à 17 ans'] } },
    aines: { t: 'Un parent âgé', titre: 'Pour un parent âgé', duree: 'Souvent 30 à 45 minutes', cadre: 'Chez lui, dans sa résidence ou en EHPAD, assis si besoin, toujours à son rythme.',
      obj: ['Retrouver des gestes', 'Parler, se souvenir', 'Un moment de plaisir', 'Rompre l’isolement'], q: { t: 'Où vit-il ?', o: ['À domicile', 'En résidence', 'En EHPAD'] } },
    etablissements: { t: 'Un établissement', titre: 'Pour un établissement', duree: 'Souvent 45 minutes à 1 heure par groupe', cadre: AN === 'cheval' ? 'Votre groupe vient au pré, avec un membre de l’équipe. Un cycle de plusieurs séances.' : 'Les animaux viennent chez vous, en petit groupe, avec un membre de l’équipe. Un cycle de plusieurs séances.',
      obj: ['Communication', 'Motricité', 'Apaisement', 'Plaisir partagé'], q: { t: 'Votre établissement', o: ['EHPAD', 'IME, MAS, FAM', 'École, crèche', 'Autre'] } },
    adultes: { t: 'Moi-même', titre: 'Pour vous', duree: 'Souvent 1 heure', cadre: AN === 'cheval' ? 'Au pré, en individuel, au calme.' : AN === 'ferme' ? 'À la ferme, en individuel, au calme.' : 'En individuel, au calme, à la maison ou dehors.',
      obj: ['Ralentir', 'Se recentrer', 'Traverser une période difficile', 'Reprendre de l’élan'], q: { t: 'Plutôt', o: ['Une séance pour découvrir', 'Plusieurs séances'] } }
  };
  var QR = [
    [AN === 'cheval' ? 'Faut-il savoir monter à cheval ?' : 'Faut-il avoir l’habitude des animaux ?', AN === 'cheval' ? 'Non. La plupart des séances se passent à pied, à côté du cheval. Monter n’est jamais une obligation.' : 'Non. On commence toujours par observer, de loin, et l’animal comme la personne restent libres de s’approcher.'],
    ['Comment s’habiller ?', 'Des chaussures fermées, des vêtements qui ne craignent rien, et de quoi se couvrir : on est souvent dehors, ou tout près des animaux.'],
    ['Est-ce remboursé ?', 'Ce n’est pas un acte médical : l’Assurance maladie ne le prend pas en charge. Certaines mutuelles ou certaines aides peuvent participer : renseignez-vous auprès des vôtres.'],
    ['Et en cas d’allergie ?', 'Dites-le dès le premier échange : on en parle avant, et on voit ensemble ce qui est possible.'],
    ['Combien ça coûte ?', 'Ici, vos tarifs : la séance individuelle, le cycle, les tarifs pour les établissements.']
  ];
  function qr(l) {
    return '<div class="qr">' + l.map(function (q) { return '<details class="monte"><summary>' + e(q[0]) + '</summary><p>' + (q[0] === 'Combien ça coûte ?' ? EX(q[1]) : e(q[1])) + '</p></details>'; }).join('') + '</div>';
  }
  var cas0 = pubs[0];
  var pourqui = '<header class="entete pq-entete"><div class="entete-txt"><h1 class="ajuste">' + mots('À chacun *sa séance.*') + '</h1><p class="chapo monte">Choisissez pour qui, voyez comment se passerait la séance, puis envoyez votre demande.</p></div></header>' +
    '<section class="choix-zone"><div class="choix"><p class="phrase">Je cherche une séance pour</p><div class="cas" role="radiogroup" aria-label="Pour qui ?">' +
    pubs.map(function (k) { return '<button type="button" role="radio" aria-checked="' + (k === cas0) + '" data-cas="' + k + '">' + photo(P.pourqui && P.pourqui[k], 'rond', false, '120px') + '<span>' + e(CAS[k].t) + '</span></button>'; }).join('') + '</div></div>' +
    '<div class="vue" aria-live="polite">' + pubs.map(function (k) {
      var c = CAS[k];
      return '<article class="vue-cas' + (k === cas0 ? ' la' : '') + '" data-vue="' + k + '">' + photo(P.pourqui && P.pourqui[k], 'vue-ph ancre-pq', false, '(max-width: 760px) 100vw, 40vw') +
        '<div class="vue-txt"><h2>' + mots(c.titre) + '</h2><dl><dt>Durée habituelle</dt><dd>' + e(c.duree) + ', à ajuster ensemble.</dd><dt>Le cadre</dt><dd>' + e(c.cadre) + '</dd>' +
        '<dt>Ce qu’on peut viser</dt><dd>' + e(c.obj.map(function (o, i) { return i ? o.charAt(0).toLowerCase() + o.slice(1) : o; }).join(', ')) + '. Sans promesse : chacun avance à son rythme.</dd></dl></div></article>';
    }).join('') + '</div></section>' +
    '<section class="demande" id="demande"><div class="dem-form"><p class="kicker">Votre demande</p><h2 class="ajuste">' + mots('On la compose *ensemble.*') + '</h2>' +
    '<fieldset class="q1"><legend></legend><div class="puces"></div></fieldset>' +
    '<fieldset class="q2"><legend>Ce qui compte pour vous</legend><div class="puces multi"></div></fieldset>' +
    '<fieldset class="q3"><legend>Plutôt</legend><div class="puces">' + ['en semaine', 'le mercredi', 'le week-end', 'pendant les vacances'].map(function (t, i) { return '<button type="button" aria-pressed="' + (i === 0) + '" data-v="' + t + '">' + e(t.charAt(0).toUpperCase() + t.slice(1)) + '</button>'; }).join('') + '</div></fieldset>' +
    '<label class="champ"><span>Un mot de plus (facultatif)</span><textarea id="d-mot" rows="2" placeholder="Une précision, une question"></textarea></label>' +
    '<label class="champ"><span>Votre prénom</span><input id="d-prenom" type="text" autocomplete="given-name" placeholder="Votre prénom"></label></div>' +
    '<div class="lettre"><p class="lettre-a">Pour ' + e(prenom || nom) + '</p><p class="lettre-txt" id="lettre" aria-live="polite"></p>' +
    '<div class="envois">' + (F.mobile ? '<a class="bt plein" id="env-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (F.mobile ? '' : ' plein') + '" id="env-mail" href="#">Envoyer par mail</a>' : '') +
    (tel ? '<a class="bt" href="tel:' + tel + '">Appeler ' + e(telTxt) + '</a>' : '') + '</div></div></section>' +
    '<section class="pratique"><div class="pr-g"><p class="kicker monte">En pratique</p><h2 class="ajuste">' + mots('Les questions *qu’on se pose.*') + '</h2>' + qr(QR) + '</div>' +
    '<div class="pr-d">' + photo(pratiquePh, 'pr-ph2 ombre o3', true, '(max-width: 760px) 100vw, 36vw') + '<dl class="monte"><dt>Où</dt><dd>' + e(ville) + (COMM.length ? ', ' + e(COMM.slice(0, 4).join(', ')) : '') + '</dd>' +
    (F.creation ? '<dt>Depuis</dt><dd>' + e(F.creation) + '</dd>' : '') + '<dt>Téléphone</dt><dd>' + (tel ? '<a href="tel:' + tel + '">' + e(telTxt) + '</a>' : EX('à compléter')) + '</dd>' + (mail ? '<dt>Mail</dt><dd><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></dd>' : '') +
    (F.facebook || F.instagram ? '<dt>Ailleurs</dt><dd>' + (F.instagram ? 'Instagram : ' + e(F.instagram) + ' ' : '') + (F.facebook ? 'Facebook : ' + e(F.facebook) : '') + '</dd>' : '') + '</dl></div></section>' +
    suite('pourqui', 'Revenir au début du fil.');

  var CONTENU = { accueil: accueil, seance: seance, enfants: enfants, aines: aines, etablissements: etab, pourqui: pourqui };

  /* ================= LA PAGE ================= */
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-p="' + p.id + '">' + e(p.t) + '</a>'; }).join('');
  var idees = ['Les animaux, un par un', 'Les ateliers des vacances', 'Les projets avec les écoles', 'Le parcours et les formations', 'Les partenaires', 'Le bilan type pour les établissements', 'Les nouvelles du pré'];
  var html =
    '<div class="apercu"><p>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a></div>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil"><b>' + e(nom) + '</b><small>' + e(metier) + ' ' + e(aVille) + '</small></a><nav class="nav" aria-label="Pages">' + nav + '</nav>' +
    '<div class="tete-d"><button type="button" class="bt-grand" id="bt-grand" aria-pressed="false" title="Agrandir le texte"><span aria-hidden="true">A<b>A</b></span><span class="vh">Texte plus grand</span></button>' +
    '<a class="bt plein bt-dem" href="#pourqui">Demander</a><button type="button" class="bt-menu" id="bt-menu" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-in">' + nav + (tel ? '<a class="menu-tel" href="tel:' + tel + '">' + e(telTxt) + '</a>' : '') + '</div></nav>' +
    '<main id="contenu">' + PAGES.map(function (p) {
      return '<div class="page' + (p.id === 'accueil' ? ' active' : '') + '" data-page="' + p.id + '" id="page-' + p.id + '"><svg class="fil" aria-hidden="true"><path class="fil-l"/><g class="nds"></g><circle class="pointe" r="6"/></svg>' + CONTENU[p.id] + '</div>';
    }).join('') + '</main>' +
    '<div class="ruban" aria-hidden="true"><svg><path class="rb-large" pathLength="1"/><path class="rb-fil" pathLength="1"/></svg><p class="rb-t"></p></div>' +
    '<footer class="pied"><div class="pied-haut"><p class="pied-grand">' + mots('Ce site peut avoir *autant de pages* que vous voulez.') + '</p><ul class="idees">' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.t) + '</a></li>'; }).join('') +
    idees.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pied-mil"><div><b class="pied-nom">' + e(nom) + '</b><p>' + e(metier) + ' ' + e(aVille) + (F.cp ? ' (' + e(F.cp) + ')' : '') + '</p>' + (tel ? '<p><a href="tel:' + tel + '">' + e(telTxt) + '</a></p>' : '') + (mail ? '<p><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') + (F.siret ? '<p>Siret ' + e(F.siret) + '</p>' : '') + '</div>' +
    '<p class="note">La médiation animale accompagne, en complément des soins : elle ne remplace ni un traitement ni un suivi médical.</p></div>' +
    '<div class="pied-bas"><p class="credits">' + (PRO.length ? 'Photos du prospect en tête, ' : '') + 'photos d’illustration, à remplacer par les vôtres : ' + e((F.credits || []).join(', ')) + ' (Pexels).</p>' +
    '<p class="apercu-bas">Cette maquette vous plaît ? Répondez simplement au message.</p><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a></div></footer>';
  document.body.insertAdjacentHTML('beforeend', html);
  // typographie : jamais de « ? » ou de « : » seul en début de ligne (espace insécable)
  (function insecables(racine) {
    var tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) { var t = n.nodeValue; if (/ [?!:;»]|« /.test(t) && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) n.nodeValue = t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  })(document.body);
  // questions : ouverture et fermeture qui glissent (hauteur animée), jamais brutales
  Array.prototype.forEach.call(document.querySelectorAll('.qr details'), function (d) {
    var s = d.querySelector('summary');
    s.addEventListener('click', function (ev) {
      ev.preventDefault(); if (d.__anim) return;
      var debut = d.offsetHeight, fin;
      if (d.open) { d.classList.add('ferme'); fin = s.offsetHeight + 8; } else { d.open = true; fin = d.offsetHeight; }
      d.__anim = 1; d.style.overflow = 'hidden'; d.style.height = debut + 'px'; d.offsetHeight;
      d.style.transition = 'height .65s cubic-bezier(.4, 0, .2, 1)'; d.style.height = fin + 'px';
      setTimeout(function () { if (d.classList.contains('ferme')) { d.open = false; d.classList.remove('ferme'); } d.style.height = d.style.overflow = d.style.transition = ''; d.__anim = 0; if (lenis) lenis.resize(); }, 680);
    });
  });

  /* ================= LE MOUVEMENT ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); else window.scrollTo(0, 0); }
  if (lenis) { var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }

  /* titres trop larges : on réduit la police (mesuré au chargement et au redimensionnement, jamais au défilement) */
  function ajuster(root) {
    $$('.ajuste', root).forEach(function (el) {
      el.style.fontSize = '';
      var t = 0;
      while (el.scrollWidth > el.clientWidth + 2 && t++ < 14) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * 0.93) + 'px';
    });
  }

  /* arrivées au défilement */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px' }) : null;
  function observer(root) { $$('.monte, .ph', root).forEach(function (el) { if (H.classList.contains('chargement') && el.closest('.heros-zone')) return; if (vigie && !calme) vigie.observe(el); else el.classList.add('vu'); }); }

  /* ---------------- le fil ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  var fil = null; /* { page, path, pointe, total, xs, ys, ymax, nds:[{y, el}], haut } */
  var vh = innerHeight;
  function centre(ph, pr) {
    var r = ph.getBoundingClientRect();
    var iw = +ph.dataset.iw, ih = +ph.dataset.ih, w = r.width, h = r.height;
    var s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s;
    var x = (w - dw) * (+ph.dataset.px) + (+ph.dataset.ax) * dw, y = (h - dh) * (+ph.dataset.py) + (+ph.dataset.ay) * dh;
    x = Math.min(w * 0.94, Math.max(w * 0.06, x)); y = Math.min(h * 0.94, Math.max(h * 0.06, y));
    return { x: r.left - pr.left + x, y: r.top - pr.top + y, bas: r.bottom - pr.top, haut: r.top - pr.top };
  }
  function construire() {
    var page = $('.page.active');
    if (!page) return;
    var svg = $('.fil', page), path = $('.fil-l', svg), g = $('.nds', svg), pointe = $('.pointe', svg);
    var pr = page.getBoundingClientRect();
    svg.setAttribute('width', pr.width); svg.setAttribute('height', page.scrollHeight);
    svg.setAttribute('viewBox', '0 0 ' + pr.width + ' ' + page.scrollHeight);
    var pts = $$('.ph.ancre', page).filter(function (ph) { return ph.offsetParent && !ph.closest('.vue-cas:not(.la)'); }).map(function (ph) { return centre(ph, pr); });
    var fin = $('.fil-fin', page);
    if (fin) {
      var rf = fin.getBoundingClientRect();
      /* au téléphone, le fil n'entre pas dans le bouton (il traversait son texte) : il vient de la marge et s'arrête sur son bord droit */
      if (pr.width < 760) pts.push({ x: Math.min(rf.right - pr.left + 3, pr.width - 7), y: rf.top - pr.top + rf.height / 2, fin: 1, bord: 1 });
      else pts.push({ x: rf.left - pr.left + rf.width / 2, y: rf.top - pr.top + rf.height / 2, fin: 1 });
    }
    pts.sort(function (a, b) { return a.y - b.y; });
    /* le fil part du titre (la fin du dernier mot) et va jusqu'à la main de la première photo */
    var dep = null, t1 = $('.heros-titre .l2 .m:last-child, .entete h1 .m:last-child', page);
    if (H.classList.contains('disp-c') && page.dataset.page === 'accueil') { var ac = $('.heros-zone .actions', page); if (ac) { var ra = ac.getBoundingClientRect(); dep = { x: ra.left - pr.left + ra.width / 2, y: ra.bottom - pr.top + 14 }; } }
    else if (t1) { var rt = t1.getBoundingClientRect(); dep = { x: rt.right - pr.left + 18, y: rt.top - pr.top + rt.height * 0.62 }; }
    if (pts.length < 1 || (!dep && pts.length < 2)) { path.setAttribute('d', ''); fil = null; return; }
    var d, etroit = pr.width < 760, gx = pr.width - 7;
    function f(v) { return v.toFixed(1); }
    function versMarge(a, b) {
      var y1 = a.bas != null ? Math.min(a.bas - 20, a.y + 150) : a.y + 60, y2 = b.haut != null ? Math.max(b.haut + 20, b.y - 150) : b.y - 60;
      if (b.bord) {
        /* arrivée de côté, à l'horizontale, sur le bord du bouton */
        y2 = Math.max(y1, b.y - 70);
        return ' C' + f(a.x) + ' ' + f(a.y + 50) + ' ' + f(gx) + ' ' + f(y1 - 50) + ' ' + f(gx) + ' ' + f(y1) + ' L' + f(gx) + ' ' + f(y2) +
          ' C' + f(gx) + ' ' + f(b.y - 10) + ' ' + f(Math.min(gx, b.x + 40)) + ' ' + f(b.y) + ' ' + f(b.x) + ' ' + f(b.y);
      }
      if (y2 - y1 < 80) return ' C' + f(a.x) + ' ' + f(a.y + 60) + ' ' + f(b.x) + ' ' + f(b.y - 60) + ' ' + f(b.x) + ' ' + f(b.y);
      return ' C' + f(a.x) + ' ' + f(a.y + 50) + ' ' + f(gx) + ' ' + f(y1 - 50) + ' ' + f(gx) + ' ' + f(y1) + ' L' + f(gx) + ' ' + f(y2) +
        ' C' + f(gx) + ' ' + f(y2 + 50) + ' ' + f(b.x) + ' ' + f(b.y - 50) + ' ' + f(b.x) + ' ' + f(b.y);
    }
    if (dep && etroit) {
      d = 'M' + f(dep.x) + ' ' + f(dep.y) + versMarge({ x: dep.x, y: dep.y, bas: dep.y + 40 }, pts[0]);
    } else if (dep) {
      var a0 = pts[0], dx = a0.x - dep.x;
      d = 'M' + dep.x.toFixed(1) + ' ' + dep.y.toFixed(1) + ' C' + (dep.x + dx * 0.55).toFixed(1) + ' ' + (dep.y + (Math.abs(dx) < 120 ? 120 : 0)).toFixed(1) + ' ' + (a0.x - dx * 0.25).toFixed(1) + ' ' + (a0.y + (a0.y < dep.y ? 90 : -40)).toFixed(1) + ' ' + a0.x.toFixed(1) + ' ' + a0.y.toFixed(1);
    } else { d = 'M' + pts[0].x.toFixed(1) + ' ' + pts[0].y.toFixed(1); }
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], dy = b.y - a.y, k = Math.max(dy * 0.55, 90);
      if (etroit) { d += versMarge(a, b); continue; }
      d += ' C' + a.x.toFixed(1) + ' ' + (a.y + k).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + (b.y - k).toFixed(1) + ' ' + b.x.toFixed(1) + ' ' + b.y.toFixed(1);
    }
    /* jusqu'où le fil se trace tout seul à l'arrivée : la dernière photo du premier écran */
    var auto = pts[0].y;
    $$('.heros.ancre', page).forEach(function (ph) { var c = centre(ph, pr); auto = Math.max(auto, c.y); });
    path.setAttribute('d', d);
    var total = path.getTotalLength(), n = Math.max(2, Math.ceil(total / 18)), xs = [], ys = [], ym = [], m = -1e9;
    for (var j = 0; j <= n; j++) { var p = path.getPointAtLength(total * j / n); xs.push(p.x); ys.push(p.y); m = Math.max(m, p.y); ym.push(m); }
    path.style.strokeDasharray = total + ' ' + total;
    g.innerHTML = '';
    var nds = pts.map(function (p, i) {
      if (p.fin) return null;
      var c = document.createElementNS(NS, 'g'); c.setAttribute('class', 'nd'); c.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
      c.innerHTML = '<circle class="nd-h" r="22"/><circle class="nd-c" r="7"/>'; g.appendChild(c);
      return { y: p.y, el: c, on: false };
    }).filter(Boolean);
    var deja = fil && fil.page === page ? fil.autoCur : null;
    fil = { page: page, path: path, pointe: pointe, total: total, n: n, xs: xs, ys: ys, ym: ym, nds: nds, haut: pr.top + scrollY, L: -1, auto: auto + 2, autoCur: deja != null && deja >= auto ? auto + 2 : -1e9 };
    if (dep) { var dc = document.createElementNS(NS, 'g'); dc.setAttribute('class', 'nd on dep'); dc.setAttribute('transform', 'translate(' + dep.x.toFixed(1) + ' ' + dep.y.toFixed(1) + ')'); dc.innerHTML = '<circle class="nd-c" r="5"/>'; g.appendChild(dc); }
    dessiner(true);
    if (fil.autoCur < fil.auto) lancerAuto();
  }
  function dessiner(force) {
    if (!fil) return;
    var cible = Math.max(scrollY - fil.haut + vh * 0.64, fil.autoCur);
    var ym = fil.ym, lo = 0, hi = fil.n;
    if (ym[0] > cible) hi = 0;
    else { while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (ym[mid] <= cible) lo = mid; else hi = mid - 1; } }
    var L = calme ? fil.n : lo;
    if (L === fil.L && !force) return;
    fil.L = L;
    fil.path.style.strokeDashoffset = (fil.total - fil.total * L / fil.n).toFixed(1);
    fil.pointe.setAttribute('transform', 'translate(' + fil.xs[L].toFixed(1) + ' ' + fil.ys[L].toFixed(1) + ')');
    fil.pointe.style.opacity = L > 0 && L < fil.n ? 1 : 0;
    for (var i = 0; i < fil.nds.length; i++) {
      var on = fil.nds[i].y <= fil.ym[L] + 2 && L > 0;
      if (on !== fil.nds[i].on) { fil.nds[i].on = on; fil.nds[i].el.classList.toggle('on', on); }
    }
  }
  /* le premier bout du fil se trace seul, du titre jusqu'à la main (pendant l'arrivée du texte, après le chargement) */
  var autoT = null;
  function lancerAuto() {
    if (calme) { fil.autoCur = fil.auto; dessiner(true); return; }
    var f = fil, t0 = null, retard = H.classList.contains('chargement') ? 1900 : 350, de = f.ym[0];
    clearTimeout(autoT);
    autoT = setTimeout(function () {
      function pas(t) {
        if (fil !== f) return;
        if (t0 == null) t0 = t;
        var k = Math.min(1, (t - t0) / 1700); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        f.autoCur = de + (f.auto - de) * k; dessiner();
        if (k < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    }, retard);
  }
  var attente = false;
  function auDefilement() { if (attente) return; attente = true; requestAnimationFrame(function () { attente = false; dessiner(); }); }
  if (lenis) lenis.on('scroll', auDefilement); else addEventListener('scroll', auDefilement, { passive: true });

  var reconstruire = (function () { var t; return function () { clearTimeout(t); t = setTimeout(function () { vh = innerHeight; ajuster($('.page.active')); construire(); }, 140); }; })();
  addEventListener('resize', reconstruire);
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(reconstruire); $$('.page').forEach(function (p) { ro.observe(p); }); }
  $$('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', reconstruire, { once: true }); });

  /* ---------------- les pages et le ruban ---------------- */
  var ruban = $('.ruban'), rbT = $('.rb-t', ruban);
  var enCours = false, premier = true;
  function montrer(id, sansRuban) {
    var cible = $('.page[data-page="' + id + '"]') || $('.page[data-page="accueil"]');
    var act = $('.page.active');
    $$('.nav a, .menu a').forEach(function (a) { a.classList.toggle('ici', a.dataset.p === cible.dataset.page); if (a.dataset.p === cible.dataset.page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (act === cible && !premier) { enHaut(); return; }
    premier = false;
    var bascule = function () {
      if (act && act !== cible) act.classList.remove('active');
      cible.classList.add('active');
      enHaut();
      ajuster(cible); observer(cible); construire();
      var h1 = $('h1', cible); if (h1) { h1.setAttribute('tabindex', '-1'); try { h1.focus({ preventScroll: true }); } catch (x) {} }
    };
    if (sansRuban || calme || enCours || act === cible) { bascule(); return; }
    enCours = true;
    var t = PAGES.filter(function (p) { return p.id === cible.dataset.page; })[0];
    rbT.textContent = nom;
    var W = innerWidth, Hh = innerHeight, X = function (v) { return (v * W / 100).toFixed(1); }, Y = function (v) { return (v * Hh / 100).toFixed(1); };
    var dR = 'M' + X(-30) + ' ' + Y(18) + ' C' + X(30) + ' ' + Y(-20) + ' ' + X(70) + ' ' + Y(40) + ' ' + X(40) + ' ' + Y(52) + ' C' + X(10) + ' ' + Y(64) + ' ' + X(40) + ' ' + Y(112) + ' ' + X(130) + ' ' + Y(78);
    var svR = $('svg', ruban); svR.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh);
    $$('path', svR).forEach(function (pa) { pa.setAttribute('d', dR); });
    $('.rb-large', svR).style.strokeWidth = Math.round(Math.max(W, Hh) * 1.15) + 'px';
    ruban.classList.remove('sort'); ruban.classList.add('entre');
    setTimeout(function () { bascule(); ruban.classList.add('sort'); }, 760);
    setTimeout(function () { ruban.classList.remove('entre', 'sort'); enCours = false; }, 1640);
  }
  function route() {
    var id = (location.hash || '#accueil').slice(1);
    if (id === 'demande') { montrer('pourqui', true); return; }
    if (!$('.page[data-page="' + id + '"]')) id = 'accueil';
    montrer(id);
  }
  addEventListener('hashchange', route);
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[data-choix]');
    if (a) choisir(a.dataset.choix);
    var m = ev.target.closest('.menu a');
    if (m) fermerMenu();
  });

  /* ---------------- menu du téléphone ---------------- */
  var btMenu = $('#bt-menu'), menu = $('#menu');
  function fermerMenu() { menu.hidden = true; btMenu.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); }
  btMenu.addEventListener('click', function () {
    var o = menu.hidden; menu.hidden = !o; btMenu.setAttribute('aria-expanded', String(o)); H.classList.toggle('menu-ouvert', o);
    if (o) { var a = $('a', menu); if (a) a.focus(); }
  });
  addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && !menu.hidden) { fermerMenu(); btMenu.focus(); } });

  /* ---------------- texte plus grand ---------------- */
  var btG = $('#bt-grand');
  function majGrand() { btG.setAttribute('aria-pressed', String(H.classList.contains('grand'))); }
  btG.addEventListener('click', function () {
    H.classList.toggle('grand'); majGrand();
    try { localStorage.setItem('lien-grand', H.classList.contains('grand') ? '1' : '0'); } catch (x) {}
    reconstruire();
  });
  majGrand();

  /* ---------------- pour qui ? et la demande ---------------- */
  var etat = { cas: cas0, q1: '', obj: [], quand: 'en semaine' };
  function puces(box, liste, multi, choisis) {
    box.innerHTML = liste.map(function (t) { return '<button type="button" aria-pressed="' + (choisis.indexOf(t) >= 0) + '" data-v="' + e(t) + '">' + e(t) + '</button>'; }).join('');
  }
  function choisir(k) {
    if (!CAS[k]) return;
    etat.cas = k;
    var c = CAS[k];
    $$('.cas button').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.cas === k)); });
    $$('.vue-cas').forEach(function (v) { v.classList.toggle('la', v.dataset.vue === k); });
    $('.q1 legend').textContent = c.q.t;
    etat.q1 = c.q.o[0]; puces($('.q1 .puces'), c.q.o, false, [etat.q1]);
    etat.obj = c.obj.slice(0, 2); puces($('.q2 .puces'), c.obj, true, etat.obj);
    lettre();
    if ($('.page.active') && $('.page.active').dataset.page === 'pourqui') setTimeout(construire, 60);
  }
  $$('.cas button').forEach(function (b) {
    b.addEventListener('click', function () { choisir(b.dataset.cas); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft' && ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      ev.preventDefault();
      var bs = $$('.cas button'), i = bs.indexOf(b) + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1);
      var n = bs[(i + bs.length) % bs.length]; n.focus(); choisir(n.dataset.cas);
    });
  });
  $('.demande').addEventListener('click', function (ev) {
    var b = ev.target.closest('.puces button'); if (!b) return;
    var fs = b.closest('fieldset');
    if (fs.classList.contains('q2')) {
      var v = b.dataset.v, i = etat.obj.indexOf(v);
      if (i >= 0) etat.obj.splice(i, 1); else etat.obj.push(v);
      b.setAttribute('aria-pressed', String(i < 0));
    } else {
      $$('button', fs).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      if (fs.classList.contains('q1')) etat.q1 = b.dataset.v; else etat.quand = b.dataset.v;
    }
    lettre();
  });
  $('#d-mot').addEventListener('input', lettre);
  $('#d-prenom').addEventListener('input', lettre);
  function minus(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
  function texteDemande() {
    var k = etat.cas, q = etat.q1, o = etat.obj.map(minus);
    var s = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je vous écris depuis votre site. ';
    if (k === 'enfants') s += 'Je cherche une séance pour mon enfant (' + minus(q) + '). ';
    else if (k === 'aines') s += 'Je cherche une séance pour un parent âgé, qui vit ' + (q === 'À domicile' ? 'chez lui' : q === 'En résidence' ? 'en résidence' : 'en EHPAD') + '. ';
    else if (k === 'etablissements') s += 'Je vous écris pour notre établissement (' + q + ') : pourriez-vous nous présenter une intervention ? ';
    else s += 'Je cherche une séance pour moi (' + minus(q) + '). ';
    if (o.length) s += (k === 'etablissements' ? 'Nous pensons à : ' : 'Ce qui compte pour nous : ') + o.join(', ') + '. ';
    s += 'Plutôt ' + etat.quand + '. ';
    var mot = ($('#d-mot').value || '').trim(); if (mot) s += mot + (/[.!?]$/.test(mot) ? ' ' : '. ');
    var pn = ($('#d-prenom').value || '').trim();
    s += 'Merci,' + (pn ? ' ' + pn : '');
    return s;
  }
  function lettre() {
    var t = texteDemande();
    $('#lettre').textContent = t;
    var sms = $('#env-sms'), ml = $('#env-mail');
    if (sms) sms.href = 'sms:' + (F.mobile || '').replace(/[^\d+]/g, '') + '?&body=' + encodeURIComponent(t);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de séance, ' + CAS[etat.cas].titre.toLowerCase()) + '&body=' + encodeURIComponent(t);
  }
  choisir(cas0);

  /* ---------------- l'ouverture : le fil dessine le cadre de la photo d'accueil ----------------
     Sur le fond clair, à la place exacte de la grande photo de l'accueil, le fil part du bas et remonte des deux côtés
     en suivant sa forme (l'arche, l'arrondi), une perle à chaque bout ; les deux brins se rejoignent en haut quand
     tout est prêt (polices et photo). Alors la photo se pose dans le cadre, l'ombre pastel glisse dessous, le fil du
     cadre s'efface et le titre arrive ; le fil du site part du titre vers la main. p : chargement, q : transition.
     ?gel=0.4 fige une image (1.5 : la transition à moitié), pour les captures. */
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
  /* le contour d'une boîte aux coins arrondis (rayons elliptiques de la feuille de style), en partant du milieu du bas */
  function contour(el, rr) {
    var r = rr || el.getBoundingClientRect(), cs = getComputedStyle(el), w = r.width, h = r.height;
    function rayon(v) {
      var t = String(v).split(' '), a = t[0], b = t[1] || t[0];
      function px(s, ref) { return /%$/.test(s) ? parseFloat(s) / 100 * ref : parseFloat(s) || 0; }
      return [px(a, w), px(b, h)];
    }
    var tl = rayon(cs.borderTopLeftRadius), tr = rayon(cs.borderTopRightRadius), br = rayon(cs.borderBottomRightRadius), bl = rayon(cs.borderBottomLeftRadius);
    var f = Math.min(1, w / (tl[0] + tr[0] || 1), w / (bl[0] + br[0] || 1), h / (tl[1] + bl[1] || 1), h / (tr[1] + br[1] || 1));
    [tl, tr, br, bl].forEach(function (c) { c[0] *= f; c[1] *= f; });
    var x = r.left, y = r.top, n = function (v) { return v.toFixed(1); };
    return 'M' + n(x + w / 2) + ' ' + n(y + h) +
      ' L' + n(x + bl[0]) + ' ' + n(y + h) + ' A' + n(bl[0]) + ' ' + n(bl[1]) + ' 0 0 1 ' + n(x) + ' ' + n(y + h - bl[1]) +
      ' L' + n(x) + ' ' + n(y + tl[1]) + ' A' + n(tl[0]) + ' ' + n(tl[1]) + ' 0 0 1 ' + n(x + tl[0]) + ' ' + n(y) +
      ' L' + n(x + w - tr[0]) + ' ' + n(y) + ' A' + n(tr[0]) + ' ' + n(tr[1]) + ' 0 0 1 ' + n(x + w) + ' ' + n(y + tr[1]) +
      ' L' + n(x + w) + ' ' + n(y + h - br[1]) + ' A' + n(br[0]) + ' ' + n(br[1]) + ' 0 0 1 ' + n(x + w - br[0]) + ' ' + n(y + h) + ' Z';
  }
  function ouverture() {
    var zone = $('.page[data-page="accueil"].active .heros-zone');
    if (!H.classList.contains('chargement') || !zone) { H.classList.remove('chargement'); return; }
    if (lenis) lenis.stop();
    var phs = $$('.ph.heros', zone).filter(function (x) { return !x.classList.contains('vide'); }), imgs = phs.map(function (x) { return $('img', x); });
    var mots = $$('.heros-titre .m', zone), montes = $$('.monte', zone), haut = $$('.apercu, .tete').concat($$('.page.active > .fil'));
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'ouv-fil'); svg.setAttribute('aria-hidden', 'true');
    document.body.appendChild(svg);
    var brins = phs.map(function () {
      var g = document.createElementNS(NS, 'g'), a = document.createElementNS(NS, 'path'), b = document.createElementNS(NS, 'path'), pa = document.createElementNS(NS, 'circle'), pb = document.createElementNS(NS, 'circle');
      a.setAttribute('class', 'of-l'); b.setAttribute('class', 'of-l'); pa.setAttribute('class', 'of-p'); pb.setAttribute('class', 'of-p'); pa.setAttribute('r', 6); pb.setAttribute('r', 6);
      [a, b, pa, pb].forEach(function (x) { g.appendChild(x); }); svg.appendChild(g);
      return { a: a, b: b, pa: pa, pb: pb, d: '' };
    });
    imgs.concat(mots, montes).forEach(function (x) { if (x) x.style.transition = 'none'; });
    phs.forEach(function (x) { x.classList.add('ouv-tient'); });
    var hTitre = $('.heros-titre', zone);
    /* au téléphone : la photo posée d'abord en grand dans le cadre du fil, avant de rejoindre sa place */
    var pose = document.createElement('div'), poseImg = document.createElement('img'), poseDe = -1;
    pose.className = 'ouv-pose'; pose.setAttribute('aria-hidden', 'true'); poseImg.alt = ''; pose.appendChild(poseImg);
    document.body.appendChild(pose);
    ouvrir({
      duree: 1100, tr: 1150,
      attendre: [document.fonts ? document.fonts.ready : 0].concat(imgs.map(function (i) { return i && i.decode ? i.decode() : 0; })),
      rendu: function (p, q) {
        svg.setAttribute('viewBox', '0 0 ' + innerWidth + ' ' + innerHeight); svg.setAttribute('width', innerWidth); svg.setAttribute('height', innerHeight);
        var grandFait = false;
        phs.forEach(function (ph, i) {
          /* au téléphone, la photo est coupée par le bas : le fil dessine sa forme à la taille de l'écran, puis le cadre
             se resserre sur la vraie photo, qui s'y pose. Une seule photo prend l'écran, les autres attendent. */
          var o = brins[i], r1 = ph.getBoundingClientRect(), grand = r1.bottom > innerHeight + 4, rr = null, cache = false;
          if (grand && !grandFait) {
            grandFait = true;
            var mm = doux(seg(q, .22, .66)), m0 = 14, t0 = hTitre ? Math.max(m0, hTitre.getBoundingClientRect().bottom + 22) : m0, h0 = innerHeight - m0 - t0;
            rr = { left: m0 + (r1.left - m0) * mm, top: t0 + (r1.top - t0) * mm, width: (innerWidth - 2 * m0) + (r1.width - innerWidth + 2 * m0) * mm, height: h0 + (r1.height - h0) * mm };
            if (poseDe !== i) { poseDe = i; poseImg.src = imgs[i] ? (imgs[i].currentSrc || imgs[i].src) : ''; var ci = imgs[i] && getComputedStyle(imgs[i]); if (ci) poseImg.style.objectPosition = ci.objectPosition; pose.style.borderRadius = getComputedStyle(ph).borderRadius; }
            var kp = sortie(seg(q, 0, .2));
            pose.style.left = rr.left + 'px'; pose.style.top = rr.top + 'px'; pose.style.width = rr.width + 'px'; pose.style.height = rr.height + 'px';
            pose.style.opacity = (kp * (1 - seg(q, .66, .74))).toFixed(3);
            poseImg.style.transform = 'scale(' + (1.06 - .06 * kp).toFixed(4) + ')';
          } else if (grand) cache = true;
          var d = contour(ph, rr);
          if (d !== o.d) { o.d = d; o.a.setAttribute('d', d); o.b.setAttribute('d', d); o.L = o.a.getTotalLength(); }
          var L = o.L, s = cache ? 0 : L / 2 * doux(seg(p, i * .12, 1)), A, B;
          o.a.style.strokeDasharray = s.toFixed(1) + ' ' + L.toFixed(1);
          o.b.style.strokeDasharray = '0 ' + (L - s).toFixed(1) + ' ' + s.toFixed(1) + ' ' + L.toFixed(1);
          A = o.a.getPointAtLength(s); B = o.a.getPointAtLength(Math.max(0, L - s));
          o.pa.setAttribute('cx', A.x.toFixed(1)); o.pa.setAttribute('cy', A.y.toFixed(1));
          o.pb.setAttribute('cx', B.x.toFixed(1)); o.pb.setAttribute('cy', B.y.toFixed(1));
          var vis = s > 1 ? 1 : 0, fond = rr ? 1 - seg(q, .55, .9) : 1 - seg(q, .25, .7);
          o.a.style.opacity = o.b.style.opacity = fond; o.pa.style.opacity = o.pb.style.opacity = vis * (1 - seg(q, 0, .3)) * (s < L / 2 - 2 ? 1 : 1 - seg(q, 0, .15));
          /* la photo se pose dans le cadre, l'ombre glisse dessous */
          var k = rr ? (q >= .66 ? 1 : 0) : sortie(seg(q, .02 + i * .08, .62 + i * .08));
          if (imgs[i]) { imgs[i].style.opacity = k; imgs[i].style.clipPath = rr ? '' : 'inset(' + (6 * (1 - k)).toFixed(2) + '% round ' + (40 * (1 - k)).toFixed(1) + 'px)'; }
          ph.style.setProperty('--og', sortie(seg(q, .25 + i * .08, .9)).toFixed(3));
        });
        if (!grandFait) pose.style.opacity = 0;
        /* le titre et le reste de l'accueil arrivent */
        /* le titre est là dès le chargement, mot après mot, pendant que le fil dessine les photos */
        mots.forEach(function (m, i) { var k = sortie(seg(p, .04 + i * .07, .42 + i * .07)); m.style.opacity = k; m.style.transform = 'translateY(' + (0.35 * (1 - k)).toFixed(3) + 'em)'; });
        montes.forEach(function (m, i) { var k = sortie(seg(q, .3 + i * .09, .85 + i * .05)); m.style.opacity = k; m.style.transform = 'translateY(' + (26 * (1 - k)).toFixed(1) + 'px)'; });
        haut.forEach(function (x) { x.style.opacity = q > 0 ? sortie(seg(q, .45, 1)) : 0; });
      },
      fin: function () {
        svg.remove(); pose.remove();
        phs.forEach(function (x) { x.classList.add('vu', 'deja'); x.classList.remove('ouv-tient'); x.style.removeProperty('--og'); });
        montes.forEach(function (x) { x.classList.add('vu'); });
        imgs.concat(mots, montes, haut).forEach(function (x) { if (x) { x.style.opacity = ''; x.style.transform = ''; x.style.clipPath = ''; } });
        requestAnimationFrame(function () { imgs.concat(mots, montes).forEach(function (x) { if (x) x.style.transition = ''; }); });
        H.classList.remove('chargement');
        observer(zone);
        if (lenis) lenis.start();
      }
    });
  }

  /* ---------------- départ ---------------- */
  var dep = (location.hash || '#accueil').slice(1);
  if (dep === 'demande') dep = 'pourqui';
  if (!$('.page[data-page="' + dep + '"]')) dep = 'accueil';
  montrer(dep, true);
  ouverture();
  if (location.hash === '#demande') setTimeout(function () { var d = $('#demande'); if (d) { if (lenis) lenis.scrollTo(d, { immediate: true }); else d.scrollIntoView(); } }, 80);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reconstruire);
  if (/[?&]essai/.test(location.search)) window.__lien = { fil: function () { return fil; }, construire: construire, choisir: choisir, montrer: montrer, lenis: lenis };
})();
