/* Univers massage « La peau », refait le 10/12/2026 (la version du 09/12 est dans D:\_A_SUPPRIMER\peau-avant-refonte-2026-12-10).
   Écrit toute la maquette à partir de window.FICHE (voir _outils/generer.py), au format des fiches « donnees » de la production.
   La direction : une salle de massage à la tombée du jour. Fond sombre et chaud, texte crème, une couleur d'huile.
   Le geste : les photos sont froides et éteintes ; là où passe la main (la souris, le doigt), la peau se réchauffe et
   reprend ses couleurs, puis refroidit doucement. Sans geste, une main invisible fait de longs effleurages.
   Le rendez-vous est une phrase à compléter (« je voudrais un massage relaxant d'une heure, pression douce... ») et
   un dos où l'on montre ce qui tire ; le bon cadeau s'écrit au nom de quelqu'un. Tout part par SMS ou mail depuis le
   téléphone du visiteur. Passage de page : un drap de lin passe devant l'écran.
   Ne lit jamais prefers-reduced-motion : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture.
   Essais : ?palette=terracotta|olive|cacao|rose|nuit  ?polices=bodoni|gloock|rozha|cormorant  ?dispo=a|b|c  ?date=2027-05-10 */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;'); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function min1(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  var calme = H.classList.contains('calme');

  /* ---------------- forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var POLICE = H.getAttribute('data-polices') || 'bodoni';
  function fnv(s) { var h = 0x811c9dc5; s = unescape(encodeURIComponent(s)); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var GRAINE = F.graine != null ? +F.graine : fnv(F.slug || F.dossier || F.nom || 'x') % 997;

  /* ---------------- la fiche ---------------- */
  var nom = String(F.nom || F.personne || 'Votre nom').trim();
  var personne = String(F.personne || '').trim();
  var prenom = String(F.prenom || (personne.split(/\s+/)[0] || '')).trim();
  var accroche = String(F.accroche || '');
  var fem = F.sexe === 'F' || (F.sexe !== 'M' && /^(Praticienne|Masseuse|Réflexologue|[A-ZÉ][a-zéèï]+(?:enne|euse|trice))\b/.test(accroche) && !/^Praticien\b(?!ne)/.test(accroche));
  if (!F.sexe && /^Réflexologue/.test(accroche) && /^(Praticien |Réflexologue)/.test(F.metier || '')) fem = /^(Anne|Marie|[A-Za-zéèï]+[ae])$/.test(prenom);
  function accord(m) {
    m = String(m || '');
    if (!fem) return m;
    return m.replace(/^Praticien\b(?!ne)/, 'Praticienne').replace(/^Masseur\b/, 'Masseuse').replace(/^Énergéticien\b/, 'Énergéticienne').replace(/^Thérapeute\b/, 'Thérapeute');
  }
  var metier = accord(F.metier || (fem ? 'Praticienne en massage bien-être' : 'Praticien en massage bien-être'));
  var ville = String(F.ville || '').trim();
  function aV(v) { if (!v) return ''; if (/^Les /.test(v)) return 'aux ' + v.slice(4); if (/^Le /.test(v)) return 'au ' + v.slice(3); return 'à ' + v; }
  var aVille = aV(ville);
  var tel = String(F.mobile || F.tel || '').trim();
  var telNu = tel.replace(/[^\d+]/g, '').replace(/^\+33/, '0');
  var portable = /^0[67]\d{8}$/.test(telNu);
  var telLien = telNu ? 'tel:' + (telNu.charAt(0) === '0' ? '+33' + telNu.slice(1) : telNu) : '';
  var smsNum = portable ? '+33' + telNu.slice(1) : '';
  var mail = String(F.mail || '').trim();
  var mots = String(F.description || (F.approche && F.approche[0]) || '').trim();
  var apropos = (F.apropos || []).filter(Boolean).slice(0, 4);
  var tarifs = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var communes = (F.communes || []).filter(Boolean);
  var PERSO = (F.photos || []).filter(function (p) { return typeof p === 'string'; });
  var qui = prenom || nom;
  var elle = fem ? 'elle' : 'il';

  /* ---------------- la pratique ---------------- */
  function pratique() {
    if (F.pratique) return F.pratique;
    var t = (metier + ' ' + nom + ' ' + (F.specialites || []).join(' ') + ' ' + accroche).toLowerCase();
    var L = [[/r[ée]flexo/, 'reflexologie'], [/shiatsu|amma\b|do[ -]?in/, 'shiatsu'], [/head ?spa|cuir chevelu/, 'headspa'], [/tha[iï]/, 'thai'], [/ayurv|abhyanga/, 'ayurveda'], [/drainage/, 'drainage']];
    for (var i = 0; i < L.length; i++) if (L[i][0].test(t)) return L[i][1];
    return 'massage';
  }
  var PRA = pratique();
  // les soins : [nom, partie en italique, texte, photo, huile ?]
  var S = {
    relaxant: ['Massage', 'relaxant', 'De longs gestes lents et enveloppants, à l’huile tiède. Le plus doux de tous : idéal pour un dos et des épaules noués.', 'dos-07', 1],
    suedois: ['Massage', 'suédois', 'Plus tonique : des pressions plus fermes et des pétrissages, pour les muscles qui tirent après l’effort ou après la semaine.', 'dos-04', 1],
    californien: ['Massage', 'californien', 'Des mouvements longs qui relient tout le corps, de la nuque jusqu’aux pieds.', 'dos-01', 1],
    pierres: ['Pierres', 'chaudes', 'La chaleur de pierres lisses posées puis glissées le long du dos : idéal pour les corps qui ont froid tout l’hiver.', 'peau-03', 1],
    ayurvedique: ['Massage', 'ayurvédique', 'Inspiré de l’Inde : beaucoup d’huile tiède, des gestes amples et rythmés, du crâne jusqu’aux pieds.', 'huile-03', 1],
    enceinte: ['Femme', 'enceinte', 'Allongée sur le côté, bien calée par des coussins, un moment doux pendant la grossesse. Parlez-en d’abord à votre sage-femme ou à votre médecin.', 'enceinte-02', 1],
    reflexo: ['Réflexologie', 'plantaire', 'Des pressions précises et lentes sur la plante des pieds. On reste habillé, on s’allonge, et tout le corps se pose.', 'pieds-01', 0],
    visage: ['Visage', 'et crâne', 'Le front, les tempes, la mâchoire, le cuir chevelu : là où l’on serre sans s’en rendre compte.', 'tete-02', 1],
    nuque: ['Nuque', 'et épaules', 'Une séance courte, centrée sur le haut du dos, la nuque et les épaules. Parfait à l’heure du déjeuner.', 'dos-08', 1],
    reflexoMains: ['Réflexologie', 'des mains', 'Les mêmes pressions lentes, sur les mains : une séance plus courte, que l’on peut faire assis.', 'mains-01', 0],
    reflexoCourte: ['Pieds', 'fatigués', 'Une séance plus courte pour les jambes lourdes et les pieds qui ont trop marché.', 'pieds-03', 0],
    reflexoEnceinte: ['Future', 'maman', 'Des pressions très douces pendant la grossesse, avec l’accord de votre sage-femme ou de votre médecin.', 'enceinte-03', 0],
    shiatsu: ['Shiatsu', 'sur futon', 'Des pressions des pouces et des paumes le long du corps, habillé, allongé sur un futon. Lent, profond, enveloppant.', 'shiatsu-01', 0],
    amma: ['Shiatsu', 'assis', 'Sur une chaise ergonomique, habillé, une vingtaine de minutes : la nuque, le dos, les bras. Aussi en entreprise.', 'shiatsu-03', 0],
    doin: ['Do-in', 'à refaire chez soi', 'L’auto-massage du shiatsu : quelques gestes simples pour se détendre seul, entre deux séances.', 'mains-06', 0],
    headspa: ['Head', 'spa', 'Le rituel du cuir chevelu : brossage, massage, lavage à l’eau tiède, soin. Une heure où la tête se vide enfin.', 'tete-01', 1],
    crane: ['Massage', 'du crâne', 'Des pressions et des cercles lents sur le cuir chevelu, la nuque et les tempes, sans eau.', 'tete-03', 0],
    thai: ['Massage', 'thaï', 'Au sol, habillé : des étirements doux et des pressions rythmées, pour un corps qui retrouve de la place.', 'shiatsu-02', 0],
    thaiHuile: ['Thaï', 'à l’huile', 'Les gestes du massage thaï, plus enveloppants, à l’huile, sur une table.', 'dos-03', 1],
    piedsThai: ['Pieds', 'à la thaïe', 'Les pieds et le bas des jambes, avec un petit bâton de bois et beaucoup de patience.', 'shiatsu-04', 1],
    abhyanga: ['Abhyanga', 'à l’huile tiède', 'Le massage ayurvédique du corps entier, à l’huile chauffée, aux gestes amples et rythmés.', 'huile-03', 1],
    kansu: ['Pieds', 'au bol kansu', 'Un massage des pieds avec un petit bol de métal et de l’huile tiède, lent et apaisant.', 'pieds-04', 1],
    drainage: ['Massage', 'drainant', 'Des gestes légers, lents et réguliers, du bas vers le haut : une sensation de jambes légères, sans rien de médical.', 'mains-03', 1]
  };
  var CARTES = {
    massage: ['relaxant', 'suedois', 'californien', 'pierres', 'enceinte', 'visage'],
    reflexologie: ['reflexo', 'reflexoCourte', 'reflexoMains', 'reflexoEnceinte'],
    shiatsu: ['shiatsu', 'amma', 'doin', 'enceinte'],
    headspa: ['headspa', 'crane', 'visage', 'nuque'],
    thai: ['thai', 'thaiHuile', 'piedsThai', 'nuque'],
    ayurveda: ['abhyanga', 'kansu', 'visage', 'relaxant'],
    drainage: ['drainage', 'relaxant', 'visage', 'enceinte']
  };
  var CARTE = (CARTES[PRA] || CARTES.massage).slice();
  (F.specialites || []).slice().reverse().forEach(function (k) { if (S[k]) { CARTE = CARTE.filter(function (x) { return x !== k; }); CARTE.unshift(k); } });
  var SOINS = CARTE.slice(0, 6).map(function (k) { return { k: k, n: S[k][0], i: S[k][1], t: S[k][2], ph: S[k][3], huile: S[k][4] }; });
  var SANS_HUILE = PRA === 'shiatsu' || PRA === 'reflexologie' || PRA === 'thai';
  var MOT = { massage: 'massages', reflexologie: 'séances de réflexologie', shiatsu: 'séances de shiatsu', headspa: 'rituels de head spa', thai: 'massages thaïs', ayurveda: 'massages ayurvédiques', drainage: 'massages' }[PRA];
  var UN = { massage: 'un massage', reflexologie: 'une séance de réflexologie', shiatsu: 'une séance de shiatsu', headspa: 'un head spa', thai: 'un massage thaï', ayurveda: 'un massage ayurvédique', drainage: 'un massage' }[PRA];
  var TITRE_SOINS = { massage: ['Les', 'massages'], reflexologie: ['Les', 'séances'], shiatsu: ['Le', 'shiatsu'], headspa: ['Les', 'rituels'], thai: ['Les', 'massages'], ayurveda: ['Les', 'massages'], drainage: ['Les', 'massages'] }[PRA];
  var PHRASE = {
    massage: 'Des massages de bien-être, lents et enveloppants, du dos aux pieds, à l’huile tiède.',
    reflexologie: 'Une heure de pressions sur la plante des pieds, pour détendre tout le corps.',
    shiatsu: 'Des pressions lentes du bout des doigts jusqu’à la paume, habillé sur un futon : le corps qui se dénoue.',
    headspa: 'Le cuir chevelu, la nuque, le visage : une heure où la tête se vide enfin.',
    thai: 'Des étirements doux et des pressions rythmées, au sol et habillé : le corps qui retrouve de la place.',
    ayurveda: 'Beaucoup d’huile tiède, des gestes amples et rythmés, du crâne jusqu’aux pieds.',
    drainage: 'Des gestes légers et réguliers, une sensation de légèreté, le corps qui se dépose.'
  }[PRA];

  /* ---------------- les photos ---------------- */
  var CAT = window.PEAU_PHOTOS || {};
  var CREDIT = {}; Object.keys(CAT).forEach(function (c) { CAT[c].forEach(function (x) { CREDIT[x[0]] = x[1]; }); });
  var utilisees = {};
  function src(k) { return k.indexOf('/') >= 0 ? k : '../_commun/photos/' + k; }
  function img(k, alt, tailles, charge, pos) {
    if (!k) return '';
    var perso = k.indexOf('/') >= 0;
    if (!perso) utilisees[k] = 1;
    var s = src(k);
    var ss = perso ? '' : ' srcset="' + e(s) + '-800.webp 800w, ' + e(s) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') + '"';
    return '<img src="' + e(perso ? s : s + '.webp') + '"' + ss + ' alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async"' + (pos ? ' style="object-position:' + pos + '"' : '') + '>';
  }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(l, i) { return l[(GRAINE + (i || 0)) % l.length]; }
  /* ---------------- dates et saisons ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11) : new Date(); })();
  function dernierDim(a, mo) { var d = new Date(a, mo + 1, 0); while (d.getDay()) d.setDate(d.getDate() - 1); return d; }
  function nDim(a, mo, n) { var d = new Date(a, mo, 1); while (d.getDay()) d.setDate(d.getDate() + 1); d.setDate(d.getDate() + 7 * (n - 1)); return d; }
  var OCCASION = (function () {
    var a = AUJ.getFullYear(), j0 = new Date(a, AUJ.getMonth(), AUJ.getDate());
    var L = [[new Date(a, 1, 14), 'la Saint-Valentin', 'Pour la Saint-Valentin, offrez une heure à deux mains.', 35],
      [dernierDim(a, 4), 'la fête des mères', 'La fête des mères approche : et si elle s’allongeait, pour une fois ?', 40],
      [nDim(a, 5, 3), 'la fête des pères', 'Pour la fête des pères, une heure sans rien à réparer.', 30],
      [new Date(a, 11, 25), 'Noël', 'Noël approche : sous le sapin, une heure rien qu’à soi.', 45],
      [new Date(a + 1, 1, 14), 'la Saint-Valentin', 'Pour la Saint-Valentin, offrez une heure à deux mains.', 35]];
    for (var i = 0; i < L.length; i++) { var n = Math.round((L[i][0] - j0) / 864e5); if (n >= 0 && n <= L[i][3]) return { n: L[i][1], t: L[i][2], j: n }; }
    return { n: '', t: 'Un anniversaire, une naissance, un merci : une heure de calme, ça s’offre très bien.', j: -1 };
  })();

  /* ---------------- les lettres ---------------- */
  function lettres(t, depart) {
    var i = depart || 0;
    return String(t).split(/(\s+)/).map(function (m) {
      if (/^\s+$/.test(m)) return ' ';
      if (!m) return '';
      return '<span class="w">' + Array.from(m).map(function (c) { return '<span class="lt" style="--i:' + (i++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join('');
  }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  var NOMBRES = ['', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'];

  /* ---------------- les phrases des soins ---------------- */
  var UN_SOIN = { relaxant: 'un massage relaxant', suedois: 'un massage suédois', californien: 'un massage californien', pierres: 'un massage aux pierres chaudes',
    ayurvedique: 'un massage ayurvédique', enceinte: 'un massage femme enceinte', reflexo: 'une réflexologie plantaire', visage: 'un massage du visage et du crâne',
    nuque: 'un massage nuque et épaules', reflexoMains: 'une réflexologie des mains', reflexoCourte: 'une séance pour les pieds fatigués',
    reflexoEnceinte: 'une réflexologie future maman', shiatsu: 'un shiatsu sur futon', amma: 'un shiatsu assis', doin: 'une initiation au do-in',
    headspa: 'un head spa', crane: 'un massage du crâne', thai: 'un massage thaï', thaiHuile: 'un massage thaï à l’huile', piedsThai: 'un massage des pieds à la thaïe',
    abhyanga: 'un abhyanga', kansu: 'un massage au bol kansu', drainage: 'un massage drainant' };
  function unSoin(k) { return UN_SOIN[k] || ('un ' + min1(S[k][0]) + ' ' + S[k][1]); }
  function sansArticle(k) { return unSoin(k).replace(/^(un|une) /, ''); }
  function de(t) { return /^[aeiouyéèêàâîôûh]/i.test(t) ? 'd’' : 'de '; }

  /* ---------------- les photos choisies ---------------- */
  var HEROS = {
    massage: ['dos-04', 'dos-01', 'dos-03', 'peau-03', 'dos-02', 'huile-01'],
    reflexologie: ['pieds-03', 'pieds-01', 'pieds-02'],
    shiatsu: ['shiatsu-04', 'shiatsu-02', 'shiatsu-01'],
    headspa: ['tete-04', 'tete-02', 'tete-01'],
    thai: ['shiatsu-02', 'shiatsu-04', 'dos-04'],
    ayurveda: ['huile-03', 'huile-01', 'dos-03'],
    drainage: ['dos-07', 'dos-09', 'peau-03']
  };
  var POS = { 'dos-04': [.5, .62], 'dos-01': [.5, .55], 'dos-03': [.5, .5], 'peau-03': [.5, .5], 'dos-02': [.5, .45], 'huile-01': [.5, .4], 'pieds-03': [.5, .6], 'pieds-01': [.5, .5],
    'shiatsu-04': [.5, .5], 'shiatsu-02': [.5, .45], 'tete-04': [.5, .5], 'tete-02': [.5, .4], 'huile-03': [.5, .5], 'dos-07': [.5, .5], 'dos-06': [.5, .42] };
  function pos(k) { var p = POS[k] || [.5, .5]; return (p[0] * 100) + '% ' + (p[1] * 100) + '%'; }
  var heroPerso = sienne();
  var HERO = heroPerso || tire(HEROS[PRA] || HEROS.massage, 0);
  var ALT = 'Photo d’illustration : un massage';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'soins', nom: cap(TITRE_SOINS[1]) },
    { id: 'rdv', nom: 'Rendez-vous' },
    { id: 'offrir', nom: 'Offrir' },
    { id: 'cabinet', nom: prenom || 'Le cabinet' }
  ];
  var C = {};

  /* L'accueil */
  var hero = '<section class="hero" id="hero">' +
    '<div class="h-photo chaleur" id="hPhoto" data-px="' + (POS[HERO] || [.5, .5])[0] + '" data-py="' + (POS[HERO] || [.5, .5])[1] + '">' +
    img(HERO, heroPerso ? 'Photo de ' + nom : ALT, '100vw', 'eager', pos(HERO)) + '</div>' +
    '<div class="h-voile" aria-hidden="true"></div>' +
    '<div class="h-txt"><p class="kick h-kick">' + e(metier) + (aVille ? ' ' + e(aVille) : '') + '</p>' +
    '<h1 class="h-nom" id="hNom" aria-label="' + e(nom) + '"></h1>' +
    '<div class="h-bas"><p class="h-phrase">' + fr(e(PHRASE)) + '</p><a class="bt plein" href="#rdv">Prendre rendez-vous</a></div></div>' +
    '<p class="h-indice" id="hIndice" aria-hidden="true"><span class="hi-o"></span><span class="hi-ord">Passez la main sur la photo</span><span class="hi-tel">Effleurez la photo</span></p>' +
    (heroPerso ? '' : '<span class="illu h-illu">photo d’illustration</span>') + '</section>';

  var enonce = '<section class="bloc enonce"><div class="l"><p class="gros ap">Une heure où personne ne vous demande <em>rien.</em></p>' +
    '<p class="enonce-p ap">' + fr(e(qui + ' vous reçoit ' + (aVille || '') + ', ' + min1(F.rdv || 'sur rendez-vous') + '.')).replace(/ ,/, ',') + '</p></div></section>';

  var GL = SANS_HUILE ? [['shiatsu-01', 'Les mains,', 'patientes.'], ['draps-04', 'Le corps,', 'habillé.'], ['lumiere-04', 'La pièce,', 'calme.']]
    : [['huile-03', 'L’huile,', 'tiède.'], ['mains-06', 'Les mains,', 'lentes.'], ['draps-04', 'Le drap,', 'chaud.']];
  if (PRA === 'reflexologie') GL[0] = ['pieds-05', 'Les pieds,', 'confiés.'];
  if (PRA === 'headspa') GL[0] = ['tete-04', 'La tête,', 'déposée.'];
  var trio = '<section class="bloc trio" aria-label="Le toucher"><div class="l tr-g">' + GL.map(function (g, i) {
    return '<figure class="tr t' + i + '" data-px="' + [.06, -.04, .09][i] + '"><div class="tr-ph chauffe">' + img(g[0], '', '(max-width: 900px) 80vw, 30vw') + '</div>' +
      '<figcaption class="ap">' + e(g[1]) + ' <em>' + e(g[2]) + '</em></figcaption></figure>';
  }).join('') + '</div></section>';

  var liste = '<section class="bloc liste" id="liste"><div class="l"><p class="kick ap">Au choix</p><ul class="ls">' + SOINS.map(function (s, i) {
    return '<li class="ap"><a href="#soins" data-ancre="soin-' + s.k + '" data-ph="' + s.ph + '"><span class="ls-n">' + e(s.n) + ' <em>' + e(s.i) + '</em></span>' +
      '<span class="ls-t">' + fr(e(s.t.split(/\. |: /)[0].replace(/[\s\u00a0\u202f]+$/, '').replace(/\.$/, ''))) + '.</span><span class="ls-ph">' + img(s.ph, '', '120px') + '</span></a></li>';
  }).join('') + '</ul><a class="lien ap" href="#soins">Tout voir, en détail</a></div>' +
    '<div class="flotte" id="flotte" aria-hidden="true">' + SOINS.map(function (s) { return '<span data-ph="' + s.ph + '">' + img(s.ph, '', '30vw') + '</span>'; }).join('') + '</div></section>';

  var ZONES = [['nuque', 'La nuque', [[50, 8]], 'à la nuque'], ['epaules', 'Les épaules', [[22, 16], [78, 15]], 'aux épaules'], ['haut', 'Le haut du dos', [[38, 31], [63, 31]], 'en haut du dos'],
    ['milieu', 'Le milieu du dos', [[50, 48]], 'au milieu du dos'], ['bas', 'Le bas du dos', [[50, 70]], 'en bas du dos']];
  var ZONES_PLUS = [['tete', 'La tête', 'à la tête'], ['bras', 'Les bras', 'aux bras'], ['jambes', 'Les jambes', 'aux jambes'], ['pieds', 'Les pieds', 'aux pieds']];
  var appel = '<section class="bloc appel"><div class="l ap-g"><div class="ap-ph chaleur" id="appelPh" data-px=".5" data-py=".42" data-taches="1">' + img('dos-06', 'Un dos allongé, des mains posées sur le bas du dos', '(max-width: 900px) 80vw, 34vw', 'lazy', pos('dos-06')) + '</div>' +
    '<div class="ap-txt"><p class="gros ap">La nuque, les épaules, le bas du dos&nbsp;?</p><p class="ap">' + fr('Montrez où ça tire, choisissez la durée et la pression : votre message s’écrit tout seul.') + '</p><a class="bt plein ap" href="#rdv">Écrire ma demande</a></div></div></section>';

  var offrirA = '<section class="bloc clair offrir-a"><div class="l of-g"><div class="of-txt"><p class="kick ap">' + (OCCASION.n ? 'Bientôt ' + e(OCCASION.n) : 'Un cadeau') + '</p><p class="gros ap">' + fr(e(OCCASION.t)) + '</p>' +
    '<a class="bt plein ap" href="#offrir">Écrire un bon cadeau</a></div><a class="of-carte ap" href="#offrir" aria-label="Écrire un bon cadeau"><span class="bon"><span class="bn-k">Bon cadeau</span><span class="bn-p">Pour</span><span class="bn-n">Camille</span><span class="bn-d">' + e('Une heure ' + de(UN.replace(/^(un|une) /, '')) + UN.replace(/^(un|une) /, '')) + '</span><span class="bn-s">' + e(nom) + '</span><span class="goutte" aria-hidden="true"></span></span></a></div></section>';

  C.accueil = hero + enonce + trio + liste + appel + offrirA;

  /* Les soins */
  function teteP(kick, t, chapo) { return '<header class="tp"><div class="l"><p class="kick ap">' + kick + '</p><h1 class="tp-t ap">' + t + '</h1>' + (chapo ? '<p class="chapo ap">' + chapo + '</p>' : '') + '</div></header>'; }
  C.soins = teteP(e(metier) + (aVille ? ' ' + e(aVille) : ''), e(NOMBRES[SOINS.length] || 'Plusieurs') + (PRA === 'reflexologie' ? ' séances <em>au choix.</em>' : ' façons de <em>vous masser.</em>'), fr(e(PHRASE))) +
    '<section class="bloc soins-l"><div class="l">' + SOINS.map(function (s, i) {
      return '<article class="soin s' + (i % 2) + '" id="soin-' + s.k + '"><div class="s-ph chauffe" data-px="' + (i % 2 ? -.05 : .05) + '">' + img(s.ph, '', '(max-width: 900px) 92vw, 44vw') + '</div>' +
        '<div class="s-txt"><h2 class="s-t ap">' + e(s.n) + ' <em>' + e(s.i) + '</em></h2><p class="ap">' + fr(e(s.t)) + '</p><p class="s-meta ap">' + ici('Ici, sa durée et son prix') + '</p>' +
        '<a class="lien ap" href="#rdv" data-soin="' + s.k + '">Choisir celui-ci</a></div></article>';
    }).join('') + '</div></section>' +
    '<section class="bloc fin"><div class="l"><p class="gros ap">Pas sûr de votre <em>choix&nbsp;?</em></p><p class="ap">' + fr('Dites juste où ça tire et combien de temps vous avez : ' + e(qui) + ' vous conseille.') + '</p><a class="bt plein ap" href="#rdv">Écrire ma demande</a></div></section>';

  /* Le rendez-vous : une phrase à compléter */
  var PRESSIONS = [['0', 'effleurée'], ['1', 'douce'], ['2', 'enveloppante'], ['3', 'appuyée']];
  var DUREES = [['30', 'une demi-heure'], ['45', 'trois quarts d’heure'], ['60', 'une heure'], ['90', 'une heure et demie']];
  var HUILES = SANS_HUILE ? (PRA === 'thai' ? [['habille', 'habillé, sans huile'], ['huile', 'à l’huile']] : [['habille', 'habillé, sans huile']])
    : [['huile', 'avec huile'], ['neutre', 'avec une huile sans parfum'], ['sans', 'sans huile']];
  var LIEUX = [['cabinet', 'au cabinet'], ['domicile', 'chez moi'], ['voir', 'où c’est possible']];
  var MOMENTS = [['souple', 'quand vous pouvez'], ['semaine', 'plutôt en semaine'], ['soir', 'plutôt en fin de journée'], ['samedi', 'plutôt un samedi']];
  function choix(id, L, act, lab) { return '<span class="ch"><select id="' + id + '" aria-label="' + e(lab) + '">' + L.map(function (x, i) { return '<option value="' + x[0] + '"' + (i === act ? ' selected' : '') + '>' + e(x[1]) + '</option>'; }).join('') + '</select></span>'; }
  function nw(h) { return '<span class="nw">' + h + '</span>'; }
  function champ(id, ph, lab, max) { return '<input class="in" type="text" id="' + id + '" placeholder="' + e(ph) + '" aria-label="' + e(lab) + '" maxlength="' + (max || 30) + '" autocomplete="off">'; }
  var envoi = function (id) {
    return '<div class="envoi" id="' + id + '">' + (smsNum ? '<a class="bt plein" data-envoi="sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (smsNum ? '' : ' plein') + '" data-envoi="mail" href="#">Envoyer par mail</a>' : '') +
      (!smsNum && !mail ? '<button type="button" class="bt plein" data-envoi="copie">Copier le message</button>' : '') + (tel ? '<a class="bt" href="' + telLien + '">Appeler</a>' : '') + '</div>' +
      '<p class="envoi-n">' + fr('Le message s’ouvre sur votre téléphone : vous le relisez, vous l’envoyez.') + '</p>';
  };
  var soinsL = SOINS.map(function (s) { return [s.k, unSoin(s.k)]; });
  var bonjour = 'Bonjour' + (prenom ? ' ' + prenom : '') + ',';
  C.rdv = teteP('Votre demande', 'Où ça <em>tire&nbsp;?</em>', fr((PRA === 'reflexologie' ? 'La séance passe par les pieds, mais montrez où le corps tire, ' : 'Touchez la photo, ') + 'puis complétez la phrase.')) +
    '<section class="bloc compo"><div class="l c-g">' +
    '<div class="c-corps"><div class="corps chaleur" id="corps" data-px=".5" data-py=".42" data-taches="1">' + img('dos-06', 'Un dos allongé sur une table de massage, vu de dessus', '(max-width: 900px) 92vw, 40vw', 'lazy', pos('dos-06')) +
    ZONES.map(function (z) { return z[2].map(function (p) { return '<button type="button" class="pt" data-z="' + z[0] + '" aria-pressed="false" aria-label="' + e(z[1]) + '" style="left:' + p[0] + '%;top:' + p[1] + '%"><span></span></button>'; }).join(''); }).join('') + '</div>' +
    '<div class="zl" id="zl">' + ZONES.concat(ZONES_PLUS.map(function (z) { return [z[0], z[1]]; })).map(function (z) { return '<button type="button" data-z="' + z[0] + '" aria-pressed="false">' + e(z[1]) + '</button>'; }).join('') + '</div></div>' +
    '<div class="c-phrase"><p class="phr" id="phr">' + e(bonjour) + ' je voudrais ' + nw(choix('rSoin', soinsL, 0, 'Le soin')) + ' ' + nw('<span id="rDe">d’</span>' + choix('rDuree', DUREES, 2, 'La durée') + ',') +
    ' pression ' + nw(choix('rPression', PRESSIONS, 1, 'La pression') + ',') + ' ' + nw(choix('rHuile', HUILES, 0, SANS_HUILE && HUILES.length === 1 ? 'La tenue' : 'L’huile') + ',') + ' ' + nw(choix('rLieu', LIEUX, 0, 'Le lieu') + ',') + ' ' + nw(choix('rMoment', MOMENTS, 0, 'Le moment') + '.') +
    '<span class="zph" id="zph" hidden> Ça tire surtout <b id="zt"></b>.</span>' +
    ' Moi, c’est ' + nw(champ('rPrenom', 'votre prénom', 'Votre prénom', 40) + '.') + '</p>' +
    '<label class="mot">Un mot de plus, si vous voulez<textarea id="rMot" rows="2" maxlength="300" placeholder="Une première fois, une grossesse, une douleur à signaler..."></textarea></label>' + envoi('rEnvoi') + '</div></div></section>';

  /* Offrir */
  C.offrir = teteP(OCCASION.n ? 'Bientôt ' + e(OCCASION.n) : 'Bon cadeau', 'Une heure, à <em>son nom.</em>', fr(e(OCCASION.t))) +
    '<section class="bloc cadeau"><div class="l k-g"><div class="k-carte"><div class="bon grand" id="bon"><span class="bn-k">Bon cadeau</span><span class="bn-p">Pour</span><span class="bn-n" id="kNom"></span>' +
    '<span class="bn-d" id="kDesc"></span><span class="bn-de" id="kDe"></span><span class="bn-m" id="kMot"></span><span class="bn-s">' + e(nom) + (ville ? ', ' + e(ville) : '') + '</span><span class="goutte" aria-hidden="true"></span></div></div>' +
    '<div class="k-phrase"><p class="phr">J’offre ' + nw(choix('kSoin', soinsL, 0, 'Le soin')) + ' ' + nw('<span id="kDeP">d’</span>' + choix('kDuree', DUREES, 2, 'La durée')) + ' à ' + nw(champ('kPour', 'son prénom', 'Pour qui', 24) + ',') +
    ' de la part de ' + nw(champ('kDePart', 'votre prénom', 'De la part de', 30) + '.') + ' Sur le bon&nbsp;: ' + nw(champ('kMotIn', 'un petit mot', 'Un mot sur le bon', 60) + '.') + '</p>' + envoi('kEnvoi') + '</div></div></section>' +
    '<section class="bloc fin"><div class="l"><p class="gros ap">Et <em>ensuite&nbsp;?</em></p><p class="ap">' + fr(e(qui) + ' vous répond avec le prix et la façon de régler. Le bon se remet en main propre ou s’imprime ; la date, c’est la personne qui la choisit.') + '</p></div></section>';

  /* Le cabinet */
  var portrait = sienne();
  var faits = apropos.length ? apropos.map(function (a) { return '<li class="ap">' + e(a) + '</li>'; }).join('')
    : ['Ici, depuis quand ' + elle + ' masse', 'Ici, ses formations', 'Ici, ce qu’' + elle + ' aime dans ce métier'].map(function (a) { return '<li class="ap">' + ici(e(a)) + '</li>'; }).join('');
  var lieuPh = PERSO.slice(persoPris, persoPris + 6);
  var FAQ = [
    [SANS_HUILE ? 'Comment s’habiller ?' : 'Faut-il se déshabiller ?', SANS_HUILE ? 'Des vêtements souples, sans ceinture : la séance se fait habillé.' : 'On garde ses sous-vêtements, et un drap couvre ce qui n’est pas massé. Tout s’adapte à ce qui vous va.'],
    ['C’est ma première fois.', 'Rien à préparer. On en parle avant, et la pression se règle pendant la séance : il suffit de le dire.'],
    ['Et pendant la grossesse ?', 'Souvent possible, sur le côté, avec des gestes adaptés. Demandez d’abord l’accord de votre sage-femme ou de votre médecin.'],
    ['Est-ce un soin médical ?', 'Non. C’est un moment de détente : il ne remplace ni un avis ni un traitement médical.']];
  var lieuxTxt = communes.length ? '<ul class="communes">' + communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p>' + ici('Ici, votre adresse et les communes où vous vous déplacez') + '</p>';
  var portraitK = portrait || tire({ reflexologie: ['pieds-02', 'mains-05'], headspa: ['tete-03', 'mains-05'] }[PRA] || ['mains-06', 'mains-03', 'lumiere-02', 'peau-01'], 3);
  C.cabinet = teteP(e(metier), (fem ? 'Celle' : 'Celui') + ' qui vous <em>reçoit.</em>', '') +
    '<section class="bloc qui"><div class="l q-g"><div class="q-ph chauffe">' + img(portraitK, portrait ? 'Photo de ' + nom : '', '(max-width: 900px) 92vw, 40vw') + (portrait ? '' : '<span class="illu">photo d’illustration : ici, votre portrait</span>') + '</div>' +
    '<div class="q-txt">' + (mots ? '<blockquote class="mots ap">' + fr(e(mots)) + '</blockquote>' : '<div class="mots ap">' + ici('Ici, vos mots : votre parcours, ce que vous aimez dans une séance. Quelques lignes suffisent.') + '</div>') +
    '<ul class="faits">' + faits + '</ul></div></div></section>' +
    (lieuPh.length ? '<section class="bloc lieu"><div class="l"><p class="kick ap">Le lieu</p><div class="lieu-g n' + Math.min(lieuPh.length, 6) + '">' + lieuPh.map(function (p) { return '<div class="chauffe">' + img(p, 'Photo de ' + nom, '(max-width: 900px) 50vw, 30vw') + '</div>'; }).join('') + '</div></div></section>' : '') +
    '<section class="bloc tarifs"><div class="l t-g"><p class="gros ap">Les <em>tarifs</em></p><ul class="tl">' + (tarifs.length ? tarifs.map(function (t) { return '<li class="ap"><span class="t-n">' + e(t.titre || '') + '</span><span class="t-d">' + e(t.duree || '') + '</span><span class="t-p">' + e(t.prix || '') + '</span></li>'; }).join('')
      : SOINS.slice(0, 4).map(function (s) { return '<li class="ap"><span class="t-n">' + e(s.n + ' ' + s.i) + '</span><span class="t-d">' + ici('durée') + '</span><span class="t-p">' + ici('prix') + '</span></li>'; }).join('')) + '</ul></div></section>' +
    '<section class="bloc faq"><div class="l f-g"><p class="gros ap">Bon à <em>savoir</em></p><div class="fl">' + FAQ.map(function (q) { return '<details class="ap"><summary>' + fr(e(q[0])) + '</summary><p>' + fr(e(q[1])) + '</p></details>'; }).join('') + '</div></div></section>' +
    '<section class="bloc venir"><div class="l"><p class="kick ap">Venir</p><p class="v-ville ap">' + e(ville || 'Votre ville') + '</p><div class="v-g"><div><p class="ap">' + e(F.rdv || 'Sur rendez-vous') + '.</p>' + lieuxTxt + '</div>' +
    '<div class="v-tel ap">' + (tel ? '<a class="v-num" href="' + telLien + '">' + e(tel) + '</a>' : ici('Ici, votre numéro')) + (mail ? '<a class="v-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</div></div></div></section>';

  /* ---------------- la page entière ---------------- */
  var apercu = F.apercu || ('Aperçu préparé pour ' + nom + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.');
  var PLUS = { massage: ['Les cartes et forfaits', 'Le massage en duo', 'Les entreprises', 'Les ateliers d’auto-massage', 'Les avis de vos clients', 'Le journal'],
    reflexologie: ['Les forfaits de séances', 'Les ados', 'Les entreprises', 'Les ateliers', 'Les avis de vos clients', 'Le journal'],
    shiatsu: ['Les ateliers de do-in', 'Les entreprises', 'Les forfaits', 'Les avis', 'Les saisons du shiatsu', 'Le journal'],
    headspa: ['Les rituels à deux', 'Les produits utilisés', 'Les avis', 'Les forfaits', 'Le journal'],
    thai: ['Les forfaits', 'Le massage en duo', 'Les entreprises', 'Les avis', 'Le journal'],
    ayurveda: ['Les huiles utilisées', 'Les forfaits', 'Les saisons', 'Les avis', 'Les ateliers', 'Le journal'],
    drainage: ['Les forfaits', 'Les soins du visage', 'Les avis', 'Les conseils', 'Les entreprises', 'Le journal'] }[PRA];
  var credits = function () {
    var par = {}; Object.keys(utilisees).forEach(function (k) { var p = String(CREDIT[k] || '').replace(/[^\p{L}\p{N} .'’&-]/gu, '').replace(/\s+/g, ' ').trim(); if (p) par[p] = 1; });
    return Object.keys(par).sort().join(', ');
  };
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';
  var pied = '<footer class="pied"><div class="l"><p class="p-fin">À très <em>bientôt.</em></p>' +
    '<div class="p-cols"><div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h3>Et d’autres, si vous voulez</h3><ul>' + PLUS.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez.</p></div>' +
    '<div><h3>Contact</h3><p>' + (tel ? '<a href="' + telLien + '">' + e(tel) + '</a><br>' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a><br>' : '') + e(nom) + (ville ? ', ' + e(ville) : '') + '</p>' +
    '<p class="note">' + e(F.avertissement || 'Les soins proposés relèvent du bien-être et de la détente. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.') + '</p><p class="note" id="credits"></p></div></div>' +
    '<div class="p-bas"><p>' + e(apercu) + '</p><p><b>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</b></p>' + KZ + '</div></div></footer>';

  var BORD = 'M60 0C26 70 48 150 30 240C14 320 44 400 24 500C8 590 40 660 22 760C8 840 36 920 60 1000Z';
  document.body.innerHTML =
    '<div class="barre"><p>' + e(apercu) + '</p>' + KZ + '</div>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil">' + e(nom) + '</a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.slice(1).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (tel ? '<a class="t-tel" href="' + telLien + '">' + e(tel) + '</a>' : '') +
    '<button type="button" class="b-menu" id="bMenu" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><nav>' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (tel ? '<a class="m-tel" href="' + telLien + '">' + e(tel) + '</a>' : '') + '<button type="button" class="m-ferme" id="mFerme">Fermer</button></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" id="p-' + p.id + '">' + C[p.id] + '</div>'; }).join('') + '</main>' + pied +
    '<div class="drap" id="drap" aria-hidden="true"><svg class="dr-b" viewBox="0 0 60 1000" preserveAspectRatio="none"><path d="' + BORD + '"/></svg><div class="dr-c"></div>' +
    '<svg class="dr-b dr-d" viewBox="0 0 60 1000" preserveAspectRatio="none"><path d="' + BORD + '"/></svg></div>';
  $('#credits').textContent = 'Photos d’illustration (Pexels) : ' + credits() + '.';

  /* ---------------- le nom ---------------- */
  var POL = { bodoni: ['"Bodoni Moda"', 500, '"Bodoni Moda"', 'italic 400'], gloock: ['"Gloock"', 400, '"Cormorant"', 'italic 500'], rozha: ['"Rozha One"', 400, '"Playfair Display"', 'italic 500'], cormorant: ['"Cormorant"', 500, '"Cormorant"', 'italic 500'] }[POLICE] || ['serif', 500, 'serif', 'italic 400'];
  var cv = document.createElement('canvas').getContext('2d');
  function largeur(t, it) { cv.font = (it ? POL[3] : 'normal ' + POL[1]) + ' 100px ' + (it ? POL[2] : POL[0]) + ', serif'; return cv.measureText(t).width / 100; }
  var MOTS = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-&:;,.!?\/|+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);
  function decoupes(m, n) { if (n === 1) return [[m]]; var r = []; for (var i = 1; i <= m.length - n + 1; i++) decoupes(m.slice(i), n - 1).forEach(function (s) { r.push([m.slice(0, i)].concat(s)); }); return r; }
  var nomFait = '';
  function ajusterNom() {
    var el = $('#hNom'); if (!el) return;
    var W = el.parentNode.clientWidth;
    var vw = innerWidth, vh = innerHeight, mob = vw < 900;
    var Hm = mob ? vh * .25 : vh * (DISPO === 'c' ? .3 : .34);
    var capT = mob ? vw * .2 : vw * .118;
    var best = null, nMax = Math.min(3, MOTS.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return largeur(m.join(' '), n > 1 && i === n - 1); }));
      var t = Math.min(W / w * .98, Hm / (n * .96), capT);
      var sc = t * (n === 2 ? 1.05 : 1);
      if (!best || sc > best.sc) best = { l: l, t: t, sc: sc };
    });
    el.style.fontSize = Math.floor(best.t) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k !== nomFait) {
      var i0 = 0, n2 = best.l.length;
      el.innerHTML = best.l.map(function (m, i) { var t = m.join(' '), h = '<span class="ln' + (n2 > 1 && i === n2 - 1 ? ' it' : '') + '">' + lettres(t, i0) + '</span>'; i0 += Array.from(t).length; return h; }).join('');
      nomFait = k;
    }
  }

  /* ---------------- la chaleur : la peau se réchauffe sous la main ---------------- */
  var acc = getComputedStyle(H).getPropertyValue('--acc').trim() || '#d9825a';
  var chaleurs = [];
  function Chaleur(boite) {
    var im = $('img', boite);
    var cvs = document.createElement('canvas'); cvs.className = 'ch-cv'; cvs.setAttribute('aria-hidden', 'true'); boite.appendChild(cvs);
    var cx = cvs.getContext('2d');
    var hc = document.createElement('canvas'), hx = hc.getContext('2d');
    var px = +(boite.getAttribute('data-px') || .5), py = +(boite.getAttribute('data-py') || .5);
    var W = 0, Hh = 0, R = 1, K = .5, der = null, geste = 0, auto = null, pause = 0, vis = false, cumul = 0, dernierT = 0;
    var taches = [], premier = boite.id === 'hPhoto', toucheDeja = false;
    var me = { boite: boite, taches: taches };
    function taille() {
      var r = boite.getBoundingClientRect(); if (!r.width) return;
      W = r.width; Hh = r.height; R = Math.min(window.devicePixelRatio || 1, 1.5);
      cvs.width = Math.round(W * R); cvs.height = Math.round(Hh * R);
      hc.width = Math.max(1, Math.round(W * K)); hc.height = Math.max(1, Math.round(Hh * K));
    }
    function rayon() { return Math.max(70, Math.min(W, Hh) * (premier ? .2 : .17)); }
    function tampon(x, y, a, r) {
      r = (r || rayon()) * K; var X = x * K, Y = y * K;
      var g = hx.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(.5, 'rgba(0,0,0,' + (a * .6) + ')'); g.addColorStop(1, 'rgba(0,0,0,0)');
      hx.globalCompositeOperation = 'source-over'; hx.fillStyle = g; hx.fillRect(X - r, Y - r, 2 * r, 2 * r);
    }
    function trait(a, b, f) {
      var d = Math.hypot(b.x - a.x, b.y - a.y), pas = Math.max(5, rayon() * .16), n = Math.max(1, Math.ceil(d / pas));
      for (var i = 1; i <= n; i++) tampon(a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, f || .13);
    }
    function point(ev) { var r = boite.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; }
    function main(ev) {
      var p = point(ev);
      if (der) trait(der, p); else tampon(p.x, p.y, .25);
      der = p; geste = performance.now(); auto = null;
      if (!toucheDeja) { toucheDeja = true; boite.classList.add('touche'); var ind = premier && $('#hIndice'); if (ind) ind.classList.add('parti'); }
    }
    boite.addEventListener('pointermove', main);
    boite.addEventListener('pointerdown', function (ev) { der = null; main(ev); tampon(der.x, der.y, .35); });
    boite.addEventListener('pointerleave', function () { der = null; });
    boite.addEventListener('pointercancel', function () { der = null; });
    function bez(a, b, c, d, t) { var u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d; }
    function nouvelAuto(now, lent) {
      var horiz = W > Hh * .9 ? Math.random() < .78 : Math.random() < .3, sens = Math.random() < .5 ? 1 : -1;
      var P;
      if (horiz) { var y0 = .3 + Math.random() * .4, y3 = .3 + Math.random() * .4; P = [[-.1, y0], [.3, y0 + (Math.random() - .5) * .5], [.7, y3 + (Math.random() - .5) * .5], [1.1, y3]]; }
      else { var x0 = .3 + Math.random() * .4, x3 = .3 + Math.random() * .4; P = [[x0, -.1], [x0 + (Math.random() - .5) * .5, .35], [x3 + (Math.random() - .5) * .5, .7], [x3, 1.1]]; }
      if (sens < 0) P.reverse();
      return { t0: now, dur: (lent ? 4200 : 3600) * (horiz ? W / Math.max(W, 900) + .45 : Hh / Math.max(Hh, 700) + .45), P: P, der: null };
    }
    function pas(now) {
      if (!im.complete || !im.naturalWidth) return;
      if (!W) taille(); if (!W) return;
      var dt = dernierT ? Math.min(100, now - dernierT) : 16; dernierT = now;
      // refroidir : par paquets, pour que la chaleur parte vraiment
      cumul += dt;
      if (cumul > 110) { var f = 1 - Math.exp(-cumul / (taches.length ? 1300 : 2300)); hx.globalCompositeOperation = 'destination-out'; hx.fillStyle = 'rgba(0,0,0,' + Math.max(.05, f).toFixed(3) + ')'; hx.fillRect(0, 0, hc.width, hc.height); cumul = 0; }
      // les endroits choisis restent chauds
      for (var i = 0; i < taches.length; i++) tampon(taches[i][0] * W / 100, taches[i][1] * Hh / 100, .045, rayon() * .8);
      // la main invisible, quand personne ne touche
      if (!calme && now - geste > 2600 && !(taches.length && boite.hasAttribute('data-taches') && now - geste < 9000)) {
        if (!auto && now > pause) auto = nouvelAuto(now, premier);
        if (auto) {
          var t = (now - auto.t0) / auto.dur, te = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          var q = { x: bez(auto.P[0][0], auto.P[1][0], auto.P[2][0], auto.P[3][0], Math.min(1, te)) * W, y: bez(auto.P[0][1], auto.P[1][1], auto.P[2][1], auto.P[3][1], Math.min(1, te)) * Hh };
          if (auto.der) trait(auto.der, q, .11); auto.der = q;
          if (t >= 1) { auto = null; pause = now + 900 + Math.random() * 1400; }
        }
      }
      // dessiner : la chaleur, puis la vraie photo dedans, avec un peu de la couleur de l'huile
      cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; cx.clearRect(0, 0, cvs.width, cvs.height);
      cx.drawImage(hc, 0, 0, cvs.width, cvs.height);
      cx.globalCompositeOperation = 'source-in';
      var iw = im.naturalWidth, ih = im.naturalHeight, s = Math.max(cvs.width / iw, cvs.height / ih), dw = iw * s, dh = ih * s;
      cx.drawImage(im, (cvs.width - dw) * px, (cvs.height - dh) * py, dw, dh);
      cx.globalCompositeOperation = 'source-atop'; cx.globalAlpha = .13; cx.fillStyle = acc; cx.fillRect(0, 0, cvs.width, cvs.height); cx.globalAlpha = 1;
    }
    me.pas = pas; me.taille = taille;
    me.vis = function () { return vis; };
    me.ouvrir = function () { geste = 0; pause = 0; auto = nouvelAuto(performance.now(), true); auto.P = [[-.1, .62], [.3, .35], [.62, .7], [1.1, .42]]; };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (x) { vis = x.isIntersecting; if (vis) { taille(); dernierT = 0; } }); }, { rootMargin: '80px' }).observe(boite);
    else vis = true;
    if (!im.complete) im.addEventListener('load', taille);
    chaleurs.push(me);
    return me;
  }
  var CH = {};
  $$('.chaleur').forEach(function (b) { CH[b.id] = Chaleur(b); });

  /* ---------------- défilement doux ---------------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.3, smoothWheel: true, wheelMultiplier: .85, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- apparitions ---------------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .1 }) : null;
  function observer(r) { $$('.ap, .chauffe', r || document).forEach(function (el) { if (el.classList.contains('vu')) return; if (io) io.observe(el); else el.classList.add('vu'); }); }

  /* ---------------- parallaxe légère (mesures en cache) ---------------- */
  var mobiles = [], vh = innerHeight, vw = innerWidth;
  function mesurer() {
    vh = innerHeight; vw = innerWidth;
    var y = scrollY;
    mobiles = $$('.page.active [data-px]').filter(function (el) { return !el.classList.contains('chaleur'); }).map(function (el) {
      el.style.transform = '';
      var r = el.getBoundingClientRect();
      return { el: el, top: r.top + y, h: r.height, k: +el.getAttribute('data-px') };
    });
    chaleurs.forEach(function (c) { if (c.vis()) c.taille(); });
    bouger(y);
  }
  function bouger(y) {
    if (calme || vw < 900) return;
    for (var i = 0; i < mobiles.length; i++) {
      var m = mobiles[i], p = (y + vh - m.top) / (vh + m.h);
      if (p < -.1 || p > 1.1) continue;
      m.el.style.transform = 'translate3d(0,' + ((borne(p, 0, 1) - .5) * m.k * vh).toFixed(1) + 'px,0)';
    }
  }

  /* ---------------- la photo qui suit la liste des soins (ordinateur) ---------------- */
  var flotte = $('#flotte'), liste = $('#liste'), fx = 0, fy = 0, fcx = 0, fcy = 0, fOn = false;
  if (flotte && liste) {
    liste.addEventListener('pointermove', function (ev) {
      if (ev.pointerType !== 'mouse') return;
      var r = liste.getBoundingClientRect(); fcx = ev.clientX - r.left; fcy = ev.clientY - r.top;
      var a = ev.target.closest && ev.target.closest('.ls a');
      var k = a ? a.getAttribute('data-ph') : null;
      if (!fOn && k) { fx = fcx; fy = fcy; }
      fOn = !!k; flotte.classList.toggle('on', fOn);
      $$('span', flotte).forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-ph') === k); });
    });
    liste.addEventListener('pointerleave', function () { fOn = false; flotte.classList.remove('on'); });
  }

  var derY = -1, tete = $('#tete');
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = scrollY;
    if (y !== derY) { derY = y; bouger(y); tete.classList.toggle('bas', y > 40); }
    for (var i = 0; i < chaleurs.length; i++) if (chaleurs[i].vis()) chaleurs[i].pas(t);
    if (fOn) { fx += (fcx - fx) * .12; fy += (fcy - fy) * .12; flotte.style.transform = 'translate3d(' + fx.toFixed(1) + 'px,' + fy.toFixed(1) + 'px,0)'; }
    requestAnimationFrame(boucle);
  }

  /* ---------------- pages et passage « le drap » ---------------- */
  var IDS = PAGES.map(function (p) { return p.id; });
  var active = null, enPassage = false;
  function lireHash() { return (location.hash || '#accueil').slice(1); }
  function cible(h) { if (h === 'seance') h = 'rdv'; return IDS.indexOf(h) >= 0 ? [h, null] : (document.getElementById(h) && document.getElementById(h).closest('.page') ? [document.getElementById(h).closest('.page').getAttribute('data-page'), h] : ['accueil', null]); }
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { var ok = a.getAttribute('data-lien') === id; a.classList.toggle('ici-l', ok); if (ok) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    active = id; H.setAttribute('data-active', id);
    enHaut();
    var pg = $('.page.active');
    $$('.ap, .chauffe', pg).forEach(function (el) { el.classList.remove('vu'); });
    setTimeout(function () { observer(pg); observer($('.pied')); mesurer(); ajusterChoix(); if (lenis) lenis.resize(); }, 30);
  }
  var drap = $('#drap');
  function aller(id, ancre) {
    var fini = function () { if (ancre) setTimeout(function () { var a = document.getElementById(ancre); if (!a) return; if (lenis) lenis.scrollTo(a, { offset: -110, duration: 1.4 }); else a.scrollIntoView(); }, 120); };
    if (!active || calme || !drap.animate) { montrer(id); fini(); return; }
    if (enPassage) return;
    enPassage = true; if (lenis) lenis.stop();
    var b = drap.querySelector('.dr-b').getBoundingClientRect().width || innerWidth * .08;
    var x0 = innerWidth, x1 = -b, x2 = -(innerWidth + 2 * b);
    drap.classList.add('on');
    var KD = innerWidth <= 700 ? 0.55 : 1; /* 10/12 nuit, passe de fond : au téléphone le drap passe en 1,1 s au lieu de 1,9 s */
    var a1 = drap.animate([{ transform: 'translate3d(' + x0 + 'px,0,0)' }, { transform: 'translate3d(' + x1 + 'px,0,0)' }], { duration: 800 * KD, easing: 'cubic-bezier(.62,0,.3,1)', fill: 'forwards' });
    a1.onfinish = function () {
      montrer(id);
      setTimeout(function () {
        var a2 = drap.animate([{ transform: 'translate3d(' + x1 + 'px,0,0)' }, { transform: 'translate3d(' + x2 + 'px,0,0)' }], { duration: 1000 * KD, easing: 'cubic-bezier(.6,0,.35,1)', fill: 'forwards' });
        a2.onfinish = function () { drap.classList.remove('on'); a1.cancel(); a2.cancel(); enPassage = false; if (lenis) lenis.start(); fini(); };
      }, 140 * KD);
    };
  }
  window.addEventListener('hashchange', function () {
    var c = cible(lireHash()); fermerMenu();
    if (c[0] === active) { if (c[1]) { var a = document.getElementById(c[1]); if (a && lenis) lenis.scrollTo(a, { offset: -110, duration: 1.4 }); else if (a) a.scrollIntoView(); } return; }
    aller(c[0], c[1]);
  });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1);
    if (a.hasAttribute('data-soin')) choisirSoin(a.getAttribute('data-soin'));
    var anc = a.getAttribute('data-ancre');
    if (anc) { ev.preventDefault(); fermerMenu(); if (active === h) { var el = document.getElementById(anc); if (lenis) lenis.scrollTo(el, { offset: -110 }); else el.scrollIntoView(); } else { history.pushState(null, '', '#' + h); aller(h, anc); } return; }
    if (h === active) { ev.preventDefault(); fermerMenu(); if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); }
  });
  var menu = $('#menu'), bMenu = $('#bMenu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false'); if (lenis && !enPassage) lenis.start(); }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#mFerme').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- les choix dans la phrase : la largeur suit le mot ---------------- */
  var mesure = document.createElement('canvas').getContext('2d');
  function ajusterUn(el) {
    var cs = getComputedStyle(el); if (!cs.fontSize) return;
    mesure.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
    var t = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : (el.value || el.placeholder);
    var w = mesure.measureText(t).width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 4;
    el.style.width = Math.ceil(Math.min(w, el.parentNode.closest('.phr').clientWidth || 9999)) + 'px';
  }
  function ajusterChoix() { $$('.phr select, .phr .in').forEach(ajusterUn); }

  /* ---------------- le rendez-vous ---------------- */
  var ST = { zones: [] };
  function val(id) { var el = document.getElementById(id); return el ? el.value : ''; }
  function txt(id) { var el = document.getElementById(id); return el && el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : (el ? el.value.trim() : ''); }
  function majDe() { var d = $('#rDe'); if (d) d.textContent = de(txt('rDuree')); var k = $('#kDeP'); if (k) k.textContent = de(txt('kDuree')); }
  function choisirSoin(k) { ['rSoin', 'kSoin'].forEach(function (id) { var s = document.getElementById(id); if (s) s.value = k; }); ajusterChoix(); carte(); }
  var TOUTES = ZONES.map(function (z) { return [z[0], z[3]]; }).concat(ZONES_PLUS.map(function (z) { return [z[0], z[2]]; }));
  function zonesTxt() {
    var t = TOUTES.filter(function (x) { return ST.zones.indexOf(x[0]) >= 0; }).map(function (x) { return x[1]; });
    return t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : (t[0] || '');
  }
  function basculer(z) {
    var i = ST.zones.indexOf(z); if (i >= 0) ST.zones.splice(i, 1); else ST.zones.push(z);
    $$('#corps .pt, #zl button').forEach(function (b) { b.setAttribute('aria-pressed', String(ST.zones.indexOf(b.getAttribute('data-z')) >= 0)); });
    var c = CH.corps; if (c) { c.taches.length = 0; ZONES.forEach(function (zz) { if (ST.zones.indexOf(zz[0]) >= 0) zz[2].forEach(function (p) { c.taches.push(p); }); }); }
    var zt = zonesTxt(); $('#zph').hidden = !zt; $('#zt').textContent = zt;
  }
  $$('#corps .pt, #zl button').forEach(function (b) { b.addEventListener('click', function (ev) { ev.stopPropagation(); basculer(b.getAttribute('data-z')); }); });
  function messageSeance() {
    var t = bonjour + ' je voudrais ' + txt('rSoin') + ' ' + de(txt('rDuree')) + txt('rDuree') + ', pression ' + txt('rPression') + ', ' + txt('rHuile') + ', ' + txt('rLieu') + ', ' + txt('rMoment') + '.';
    var z = zonesTxt(); if (z) t += ' Ça tire surtout ' + z + '.';
    var m = val('rMot').trim(); if (m) t += ' ' + m.replace(/([^.!?])$/, '$1.');
    t += ' Pouvez-vous me dire vos disponibilités et votre tarif ? Merci !';
    var p = val('rPrenom').trim(); if (p) t += ' ' + p;
    return t;
  }

  /* ---------------- le bon cadeau ---------------- */
  var kNomAvant = null, tNom = 0;
  function carte() {
    var n = val('kPour').trim() || 'Camille';
    var kn = $('#kNom');
    if (kn && n !== kNomAvant) {
      kNomAvant = n;
      kn.style.fontSize = 'calc(var(--kT) * ' + Math.min(1, 7 / Math.max(Array.from(n).length, 4)).toFixed(3) + ')';
      kn.classList.toggle('vide', !val('kPour').trim());
      kn.classList.remove('vu'); kn.innerHTML = lettres(n); void kn.offsetWidth; kn.classList.add('vu');
    }
    var kd = $('#kDesc'); if (kd) kd.textContent = cap(txt('kDuree')) + ' ' + de(sansArticle(val('kSoin'))) + sansArticle(val('kSoin'));
    var dp = val('kDePart').trim(), mo = val('kMotIn').trim();
    $('#kDe').textContent = dp ? 'De la part de ' + dp : '';
    $('#kMot').textContent = mo ? '« ' + mo + ' »' : '';
  }
  function messageCadeau() {
    var pour = val('kPour').trim(), dp = val('kDePart').trim(), mo = val('kMotIn').trim();
    return bonjour + ' je voudrais offrir un bon cadeau' + (pour ? ' à ' + pour : '') + ' : ' + txt('kSoin') + ' ' + de(txt('kDuree')) + txt('kDuree') + '.' +
      (mo ? ' Le mot sur le bon : « ' + mo + ' ».' : '') + ' Comment fait-on, et à quel prix ? Merci !' + (dp ? ' ' + dp : '');
  }
  $$('.phr select').forEach(function (s) { s.addEventListener('change', function () { majDe(); ajusterUn(s); carte(); }); });
  $$('.phr .in').forEach(function (s) { s.addEventListener('input', function () { ajusterUn(s); if (s.id === 'kPour') { clearTimeout(tNom); tNom = setTimeout(carte, 240); } else carte(); }); });

  /* ---------------- l'envoi : depuis le téléphone du visiteur ---------------- */
  function brancherEnvoi(id, msg, sujet) {
    var z = document.getElementById(id); if (!z) return;
    z.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-envoi]'); if (!b) return;
      var t = msg(), k = b.getAttribute('data-envoi');
      if (k === 'sms') { ev.preventDefault(); location.href = 'sms:' + smsNum + (/iP(hone|ad|od)/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(t); }
      else if (k === 'mail') { ev.preventDefault(); location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(t); }
      else if (k === 'copie') { try { navigator.clipboard.writeText(t); b.textContent = 'Message copié'; } catch (x) { b.textContent = 'Copie impossible'; } }
    });
  }
  brancherEnvoi('rEnvoi', messageSeance, 'Demande de rendez-vous');
  brancherEnvoi('kEnvoi', messageCadeau, 'Un bon cadeau');

  /* ---------------- l'ouverture : la lumière se lève sur la peau ---------------- */
  function ouvrir() {
    var hImg = $('#hPhoto img');
    var attendre = [document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()];
    if (hImg && !hImg.complete) attendre.push(new Promise(function (ok) { hImg.addEventListener('load', ok); hImg.addEventListener('error', ok); }));
    var parti = false;
    function go() { if (parti) return; parti = true; ajusterNom(); H.classList.add('ouvert'); H.classList.remove('ouverture'); if (CH.hPhoto) CH.hPhoto.ouvrir(); if (lenis) lenis.start(); }
    if (lenis) lenis.stop();
    Promise.all(attendre).then(function () { setTimeout(go, 250); });
    setTimeout(go, 2600);
  }

  /* ---------------- départ ---------------- */
  ajusterNom();
  var c0 = cible(lireHash());
  montrer(c0[0]);
  majDe(); carte();
  if (H.classList.contains('ouverture') && c0[0] === 'accueil') ouvrir();
  else { H.classList.remove('ouverture'); H.classList.add('ouvert'); }
  if (c0[1]) setTimeout(function () { var a = document.getElementById(c0[1]); if (a) { if (lenis) lenis.scrollTo(a, { offset: -110, immediate: true }); else a.scrollIntoView(); } }, 250);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterNom(); ajusterChoix(); mesurer(); if (lenis) lenis.resize(); });
  var tRes = 0;
  window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajusterNom(); ajusterChoix(); mesurer(); if (lenis) lenis.resize(); }, 160); });
  window.addEventListener('load', function () { mesurer(); });
  requestAnimationFrame(boucle);
  if (/[?&]essai/.test(Q)) window.__peau = { ST: ST, PRA: PRA, DISPO: DISPO, POLICE: POLICE, aller: aller, msg: messageSeance, msgK: messageCadeau, zone: basculer, CH: CH };
})();

/* 10/12 : la FAQ glisse en douceur à l'ouverture et à la fermeture (avant, elle sautait d'un coup) */
(function () {
  document.addEventListener('click', function (ev) {
    var s = ev.target.closest ? ev.target.closest('details > summary') : null;
    if (!s) return;
    var d = s.parentElement;
    if (!d.animate) return;
    ev.preventDefault();
    if (d.dataset.glisse) return;
    var ouvrir = !d.open, h0 = d.offsetHeight, h1;
    if (ouvrir) { d.open = true; h1 = d.offsetHeight; }
    else { d.open = false; h1 = d.offsetHeight; d.open = true; d.classList.add('ferme'); }
    d.dataset.glisse = '1';
    var p = d.querySelector('summary ~ *');
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.25,.8,.25,1)' });
    var b = p && p.animate ? p.animate({ opacity: ouvrir ? [0, 1] : [1, 0], transform: ouvrir ? ['translateY(-8px)', 'none'] : ['none', 'translateY(-8px)'] }, { duration: ouvrir ? 520 : 320, easing: 'ease', fill: 'forwards' }) : null;
    a.onfinish = function () { if (!ouvrir) d.open = false; d.classList.remove('ferme'); delete d.dataset.glisse; if (b) b.cancel(); };
  });
})();

/* 10/12 : les « ? : ! ; » restants ne partent plus seuls à la ligne (espace insécable posée après le rendu) */
(function () {
  var tw = document.createTreeWalker(document.body, 4), n, l = [];
  while ((n = tw.nextNode())) if (/ [?!:;»]|« /.test(n.nodeValue) && n.parentElement && !/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentElement.tagName)) l.push(n);
  l.forEach(function (t) { t.nodeValue = t.nodeValue.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); });
})();
