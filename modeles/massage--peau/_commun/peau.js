/* Univers massage « La peau » (09/12/2026). Écrit toute la maquette à partir de window.FICHE (voir _outils/generer.py),
   au format exact des fiches « donnees » de la production (celui de bien-etre--souffle).
   Minimalisme chaud : fond crème, sable ou argile, une seule couleur franche, une grande serif à fort contraste traitée
   comme un objet (ses lettres arrivent tendues puis se posent et se relâchent), de très grandes photos de peau, de mains,
   d'huile et de draps révélées par des masques pleins (goutte, épaule, hanche, galbe, coussin).
   Ouverture : une goutte d'huile tombe sur la photo de l'accueil et s'étale ; la photo apparaît dedans, le nom se relâche.
   Deux jeux : composer sa séance (où est la tension, sur une vraie photo ; durée ; pression ; huile ; lieu ; moment) et
   le bon cadeau qui s'écrit au nom de quelqu'un. Les deux partent par SMS ou mail depuis le téléphone du visiteur.
   Ne lit jamais prefers-reduced-motion : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture.
   Essais : ?palette=terracotta|olive|cacao|rose|nuit  ?polices=bodoni|gloock|rozha|cormorant  ?dispo=a|b|c
            ?date=2027-05-10  ?ouverture=0.4 (fige l'ouverture : 0 à 1 le chargement, 1 à 2 la transition) */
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
    relaxant: ['Massage', 'relaxant', 'De longs gestes lents et enveloppants, à l’huile tiède. Le plus doux de tous : on vient pour lâcher prise, et on repart les épaules basses.', 'huile-04', 1],
    suedois: ['Massage', 'suédois', 'Plus tonique : des pressions plus fermes et des pétrissages, pour les muscles qui tirent après l’effort ou après la semaine.', 'dos-04', 1],
    californien: ['Massage', 'californien', 'Des mouvements longs qui relient tout le corps, de la nuque jusqu’aux pieds, comme une vague qui revient.', 'dos-01', 1],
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
    massage: 'Des massages de bien-être, lents et enveloppants, pour poser le corps et laisser la tête se taire un peu.',
    reflexologie: 'Une heure les pieds entre des mains attentives : tout le corps finit par lâcher prise.',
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
  // un cadre masqué : la forme (clip-path SVG), le voile qui se lève, la photo
  function masque(k, forme, cls, alt, tailles, charge, pos) {
    if (!k) return '';
    var perso = k.indexOf('/') >= 0;
    return '<div class="mq ' + (forme ? 'f-' + forme : '') + ' ' + (cls || '') + (perso ? ' perso' : '') + '"><div class="rv">' + img(k, alt, tailles, charge, pos) + '</div></div>';
  }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(l, i) { return l[(GRAINE + (i || 0)) % l.length]; }
  var HEROS = {
    massage: ['dos-06', 'huile-04', 'peau-01', 'dos-05', 'dos-10', 'huile-05', 'huile-03', 'peau-05', 'dos-08'],
    reflexologie: ['pieds-01', 'pieds-02', 'pieds-05'],
    shiatsu: ['shiatsu-01', 'shiatsu-03', 'mains-06'],
    headspa: ['tete-01', 'tete-02', 'tete-04'],
    thai: ['shiatsu-02', 'shiatsu-04', 'dos-04'],
    ayurveda: ['huile-03', 'huile-01', 'dos-03'],
    drainage: ['peau-04', 'dos-08', 'huile-04']
  };
  var heroPerso = sienne();
  var LARGES = { massage: ['dos-04', 'dos-07', 'dos-02', 'dos-01', 'huile-01', 'dos-09', 'dos-03', 'peau-04'], reflexologie: ['pieds-04', 'pieds-03'], shiatsu: ['shiatsu-03', 'dos-09'], headspa: ['tete-04', 'tete-02'], thai: ['shiatsu-04', 'dos-02'], ayurveda: ['huile-01', 'dos-03'], drainage: ['dos-09', 'dos-07'] };
  var HERO = heroPerso || tire(DISPO === 'c' ? (LARGES[PRA] || LARGES.massage) : (HEROS[PRA] || HEROS.massage), 0);
  var ALT = 'Photo d’illustration : un massage';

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
  // un texte en mots insécables, chaque lettre dans son span (pour qu'elle se pose puis se relâche)
  var nL = 0;
  function lettres(t, depart, k) {
    var i = depart || 0;
    if (!k) { var nb = Array.from(String(t).replace(/\s+/g, '')).length; k = nb > 24 ? 24 / nb : 1; }
    return String(t).split(/(\s+)/).map(function (m) {
      if (/^\s+$/.test(m)) return ' ';
      if (!m) return '';
      return '<span class="w">' + Array.from(m).map(function (c) { return '<span class="lt" style="--i:' + +((i++) * k).toFixed(2) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join('');
  }
  // un titre « objet » : [droit, italique]
  function titre(a, b, cls, tag) {
    tag = tag || 'h2';
    var n = Array.from(a || '').length + 1;
    return '<' + tag + ' class="tt rx ' + (cls || '') + '">' + (a ? '<span class="d">' + lettres(a) + '</span> ' : '') + (b ? '<span class="it">' + lettres(b, n) + '</span>' : '') + '</' + tag + '>';
  }

  /* ---------------- les formes (clipPath en objectBoundingBox) ---------------- */
  var FORMES = {
    goutte: 'M.5 0C.6 .16 .99 .4 .99 .66C.99 .88 .77 1 .5 1C.23 1 .01 .88 .01 .66C.01 .4 .4 .16 .5 0Z',
    epaule: 'M0 .3C.16 .07 .4 0 .6 .03C.8 .07 .93 .18 1 .34L1 1L0 1Z',
    hanche: 'M0 0L.7 0C.97 .17 .84 .44 .93 .62C1 .79 .92 .93 .82 1L0 1Z',
    galbe: 'M0 1L0 .52C0 .17 .28 0 .54 .01C.84 .03 1 .28 1 .58L1 1Z',
    coussin: 'M.07 .06C.35 -.01 .65 -.01 .93 .06C1.01 .35 1.01 .65 .93 .94C.65 1.01 .35 1.01 .07 .94C-.01 .65 -.01 .35 .07 .06Z',
    paume: 'M.1 0L.9 0C.98 .2 1 .38 1 .5C1 .64 .98 .82 .9 1L.1 1C.02 .82 0 .64 0 .5C0 .36 .02 .18 .1 0Z',
    voile: 'M0 .08C.25 0 .75 0 1 .08L1 1L0 1Z'
  };
  var VIF = { // la forme de l'accueil se déplace lentement, comme une main qui glisse
    a: ['M0 .3C.16 .07 .4 0 .6 .03C.8 .07 .93 .18 1 .34L1 1L0 1Z', 'M0 .22C.2 .04 .42 .02 .62 .06C.82 .1 .94 .26 1 .4L1 1L0 1Z'],
    b: [FORMES.goutte, 'M.52 0C.63 .17 .98 .42 .97 .67C.96 .89 .76 1 .49 1C.22 1 .02 .87 .03 .64C.04 .4 .42 .15 .52 0Z'],
    c: [FORMES.galbe, 'M0 1L0 .56C0 .2 .3 .02 .5 0C.8 .02 1 .25 1 .52L1 1Z']
  };
  function defs() {
    var p = Object.keys(FORMES).map(function (k) { return '<clipPath id="m-' + k + '" clipPathUnits="objectBoundingBox"><path d="' + FORMES[k] + '"/></clipPath>'; }).join('');
    var v = VIF[DISPO];
    var vif = '<clipPath id="m-vif" clipPathUnits="objectBoundingBox"><path d="' + v[0] + '">' + (calme ? '' : '<animate attributeName="d" dur="14s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".45 0 .55 1;.45 0 .55 1" values="' + v[0] + ';' + v[1] + ';' + v[0] + '"/>') + '</path></clipPath>';
    return '<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' + p + '</defs></svg><svg class="defs" id="defsVif" width="0" height="0" aria-hidden="true" focusable="false"><defs>' + vif + '</defs></svg>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';
  function ici(t) { return '<span class="ici">' + t + '</span>'; }

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'soins', nom: cap(TITRE_SOINS[1]) },
    { id: 'seance', nom: 'Votre séance' },
    { id: 'offrir', nom: 'Offrir' },
    { id: 'cabinet', nom: prenom || 'Le cabinet' }
  ];
  var C = {};

  // L'accueil
  var kicker = '<p class="kick">' + e(metier) + (aVille ? ' <i>' + e(aVille) + '</i>' : '') + '</p>';
  var hTxt = '<p class="h-txt">' + fr(e(PHRASE)) + '</p>';
  var hCta = '<div class="h-cta"><a class="bt plein" href="#seance">Composer ma séance</a>' + (tel ? '<a class="bt" href="' + telLien + '">' + e(tel) + '</a>' : '<a class="bt" href="#offrir">Offrir</a>') + '</div>';
  var hPh = '<div class="h-ph">' + '<div class="mq f-vif' + (heroPerso ? ' perso' : '') + '" id="hMq"><div class="rv" id="hRv">' + img(HERO, heroPerso ? 'Photo de ' + nom : ALT, '(max-width: 900px) 100vw, 50vw', 'eager', HERO === 'dos-06' ? '50% 30%' : '') + '</div></div>' +
    (heroPerso ? '' : '<span class="illu">photo d’illustration</span>') + '</div>';
  var hNom = '<h1 class="h-nom" id="hNom" aria-label="' + e(nom) + '"></h1>';
  var hero = '<section class="hero">' +
    (DISPO === 'b' ? hPh + '<div class="h-col">' + kicker + hNom + hTxt + hCta + '</div>'
      : DISPO === 'c' ? '<div class="h-haut">' + kicker + hNom + '</div>' + '<div class="h-bas"><div class="h-g">' + hTxt + '</div>' + hPh + '<div class="h-d">' + hCta + '</div></div>'
        : '<div class="h-col">' + kicker + hNom + hTxt + hCta + '</div>' + hPh) + '</section>';

  var PH_ENONCE = tire(['peau-01', 'peau-04', 'mains-01', 'peau-02'], 1);
  var enonce = '<section class="bloc enonce"><div class="l"><p class="gros rx">' + lettres('Une heure où') + ' <span class="pilule"><span class="mq f-coussin"><span class="rv">' + img(PH_ENONCE, '', '', '30vw') + '</span></span></span> ' + lettres('personne ne vous', 12) + ' <em>' + lettres('demande rien.', 30) + '</em></p>' +
    '<div class="enonce-p ap"><p>' + fr(e(qui + ' vous reçoit ' + (aVille || 'chez vous') + ' pour des ' + MOT + ' de bien-être. On vient pour la détente, pour soi, pour un moment calme ; on repart le corps plus lourd et la tête plus légère.')) + '</p>' +
    '<p class="petit">' + e(F.rdv || 'Sur rendez-vous') + '.</p></div></div></section>';

  var GL = SANS_HUILE ? [['shiatsu-01', 'Les mains,', 'patientes.'], ['draps-04', 'Le corps,', 'habillé.'], ['lumiere-04', 'Le temps,', 'devant soi.']]
    : [['huile-06', 'L’huile,', 'tiède.'], ['mains-05', 'Les mains,', 'lentes.'], ['draps-01', 'Le drap,', 'chaud.']];
  if (PRA === 'reflexologie') GL[0] = ['pieds-05', 'Les pieds,', 'confiés.'];
  if (PRA === 'headspa') GL[0] = ['tete-04', 'La tête,', 'déposée.'];
  var glisse = '<section class="glisse-s" aria-label="Le toucher"><div class="gl-piste" data-gl="1">' + GL.map(function (g, i) {
    return '<figure class="gl g' + i + '">' + masque(g[0], ['galbe', 'goutte', 'coussin'][i], '', '', '(max-width: 900px) 80vw, 34vw') + '<figcaption class="rx"><span>' + lettres(g[1]) + '</span> <em>' + lettres(g[2], 20) + '</em></figcaption></figure>';
  }).join('') + '</div></section>';

  var RAISONS = [['Le dos', 'qui tire après la semaine'], ['Les épaules', 'remontées jusqu’aux oreilles'], ['La tête', 'trop pleine pour dormir'], ['Un moment', 'rien qu’à soi, enfin'],
    PRA === 'headspa' ? ['La nuque', 'raide devant l’écran'] : ['Un ventre', 'qui s’arrondit'], ['Quelqu’un', 'à qui l’offrir']];
  var raisons = '<section class="bloc raisons"><div class="l r-grille"><div class="r-txt"><p class="kick">Ce qui vous amène</p><ul>' + RAISONS.map(function (r, i) {
    return '<li class="rx"><span class="d">' + lettres(r[0]) + '</span> <em>' + lettres(r[1], 14) + '</em></li>';
  }).join('') + '</ul><p class="ap petit-g">' + fr('Quelle que soit la raison, on en parle deux minutes au début : la séance s’accorde à ce que vous ressentez ce jour-là.') + '</p></div>' +
    '<div class="r-ph" data-px=".08">' + masque(tire(['peau-07', 'peau-06', 'dos-10', 'peau-08'], 2), 'hanche', 'grand', '', '(max-width: 900px) 90vw, 36vw') + '<span class="illu">photo d’illustration</span></div></div></section>';

  function ligneSoin(s, i, court) {
    var f = ['goutte', 'epaule', 'coussin', 'galbe', 'hanche', 'goutte'][i % 6];
    return '<article class="soin s' + (i % 3) + (court ? ' court' : '') + '" id="soin-' + s.k + '">' +
      '<div class="s-ph">' + masque(s.ph, f, '', '', '(max-width: 900px) 90vw, 40vw') + '</div>' +
      '<div class="s-txt">' + titre(s.n, s.i, 's-t', 'h3') + '<p>' + fr(e(s.t)) + '</p>' +
      '<p class="s-meta">' + ici('Ici, sa durée et son prix') + '</p>' +
      '<a class="lien" href="#seance" data-soin="' + s.k + '">Choisir ce soin <span aria-hidden="true">→</span></a></div></article>';
  }
  var apercuSoins = '<section class="bloc soins-a"><div class="l"><div class="tete-bloc">' + titre(TITRE_SOINS[0], TITRE_SOINS[1]) + '<a class="lien" href="#soins">Tout voir <span aria-hidden="true">→</span></a></div>' +
    '<ol class="liste-soins">' + SOINS.slice(0, 4).map(function (s, i) {
      return '<li class="ap"><a href="#soins" data-ancre="soin-' + s.k + '"><span class="ls-n"><span class="d">' + e(s.n) + '</span> <em>' + e(s.i) + '</em></span><span class="ls-t">' + fr(e(s.t.split(/\. /)[0].replace(/\.$/, ''))) + '.</span><span class="ls-ph">' + masque(s.ph, 'goutte', '', '', '200px') + '</span></a></li>';
    }).join('') + '</ol></div></section>';

  var tension = '<section class="bloc tension-a"><div class="nappe"><div class="l t-grille"><div class="t-ph">' + masque('dos-06', 'galbe', '', 'Un dos allongé, des mains posées sur le bas du dos', '(max-width: 900px) 70vw, 30vw', null, '50% 30%') +
    '<span class="chaleur c1"></span><span class="chaleur c2"></span></div><div class="t-txt">' + titre('Où sentez-vous', 'la tension ?') +
    '<p>' + fr((PRA === 'reflexologie' ? 'La séance passe par les pieds, mais dites où le corps tire : ' : 'Touchez la photo : ') + 'la nuque, les épaules, le bas du dos. Puis la durée, la pression' + (SANS_HUILE ? '' : ', l’huile ou non') + '. Votre demande s’écrit toute seule, et part de votre téléphone.') + '</p><a class="bt clair" href="#seance">Composer ma séance</a></div></div></div></section>';

  var offrirA = '<section class="bloc offrir-a"><div class="l o-grille"><div class="o-txt">' + titre('Offrir', 'une heure') + '<p>' + fr(e(OCCASION.t)) + '</p><a class="bt plein" href="#offrir">Écrire un bon cadeau</a></div>' +
    '<a class="o-carte ap" href="#offrir" aria-label="Écrire un bon cadeau"><span class="oc-k">Bon cadeau</span><span class="oc-p">Un moment pour</span><span class="oc-n">Camille</span><span class="oc-d">' + e(UN) + ' chez ' + e(nom) + '</span>' + masque('huile-05', 'goutte', 'oc-ph', '', '180px') + '</a></div></section>';

  C.accueil = hero + enonce + glisse + raisons + apercuSoins + tension + offrirA;

  // Les soins
  C.soins = '<section class="tete-page"><div class="l">' + '<p class="kick">' + e(metier) + (aVille ? ' <i>' + e(aVille) + '</i>' : '') + '</p>' + titre(TITRE_SOINS[0], TITRE_SOINS[1], 'geant', 'h1') +
    '<p class="chapo ap">' + fr(e(PHRASE)) + '</p></div></section>' +
    '<section class="bloc soins-l"><div class="l">' + SOINS.map(function (s, i) { return ligneSoin(s, i); }).join('') +
    '<p class="note-soins ap">' + fr('Les soins, leurs durées et leurs prix se règlent selon ce que propose ' + e(qui) + ' : cette liste est un point de départ.') + '</p></div></section>' +
    '<section class="bloc fin-page"><div class="l">' + titre('Pas sûr', 'de votre choix ?') + '<p class="ap">' + fr('Dites simplement où ça tire et combien de temps vous avez : ' + e(qui) + ' vous dira ce qui vous ira le mieux.') + '</p><a class="bt plein" href="#seance">Composer ma séance</a></div></section>';

  // Votre séance (jeu 1)
  var ZONES = [['nuque', 'La nuque', [[50, 7]], 'sur la nuque', 4], ['epaules', 'Les épaules', [[15, 13], [85, 11]], 'sur les épaules', 15.5], ['haut', 'Le haut du dos', [[34, 27], [67, 27]], 'sur le haut du dos', 28.5],
    ['milieu', 'Le milieu du dos', [[50, 44]], 'au milieu du dos', 44], ['bas', 'Le bas du dos', [[50, 66]], 'sur le bas du dos', 63]];
  var ZONES_PLUS = [['tete', 'La tête', 'sur la tête'], ['visage', 'Le visage', 'sur le visage'], ['bras', 'Les bras', 'sur les bras'], ['jambes', 'Les jambes', 'sur les jambes'], ['pieds', 'Les pieds', 'sur les pieds']];
  var PRESSIONS = ['effleurée', 'douce', 'enveloppante', 'appuyée'];
  var DUREES = [['30', '30 min', 'Une demi-heure'], ['45', '45 min', 'Trois quarts d’heure'], ['60', '1 h', 'Une heure'], ['90', '1 h 30', 'Une heure et demie']];
  var HUILES = SANS_HUILE ? (PRA === 'thai' ? [['habille', 'Habillé, sans huile', 'habillé, sans huile'], ['huile', 'À l’huile', 'à l’huile']] : [['habille', 'Habillé, sans huile', 'habillé, sans huile']])
    : [['huile', 'Avec huile', 'avec huile'], ['neutre', 'Huile sans parfum', 'avec une huile sans parfum'], ['sans', 'Sans huile', 'sans huile']];
  var LIEUX = [['cabinet', 'Au cabinet', 'au cabinet'], ['domicile', 'À domicile', 'chez moi'], ['voir', 'À voir ensemble', '']];
  var MOMENTS = [['semaine', 'En semaine', 'plutôt en semaine'], ['soir', 'En fin de journée', 'plutôt en fin de journée'], ['samedi', 'Le samedi', 'plutôt un samedi'], ['souple', 'Je suis souple', '']];
  function puces(id, L, act) { return '<div class="puces" id="' + id + '" role="group">' + L.map(function (x, i) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (i === act) + '">' + e(x[1]) + '</button>'; }).join('') + '</div>'; }
  var envoi = function (id) {
    return '<div class="envoi" id="' + id + '">' + (smsNum ? '<a class="bt plein" data-envoi="sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (smsNum ? '' : ' plein') + '" data-envoi="mail" href="#">Envoyer par mail</a>' : '') +
      (!smsNum && !mail ? '<button type="button" class="bt plein" data-envoi="copie">Copier le message</button>' : '') + (tel ? '<a class="bt" href="' + telLien + '">Appeler, ' + e(tel) + '</a>' : '') + '</div>' +
      '<p class="envoi-n">' + fr('Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous le relisez, vous l’envoyez.') + '</p>';
  };
  C.seance = '<section class="tete-page"><div class="l">' + '<p class="kick">Composer</p>' + titre('Votre', 'séance', 'geant', 'h1') +
    '<p class="chapo ap">' + fr((PRA === 'reflexologie' ? 'Le travail se fait par les pieds ; montrez quand même où ça tire, ' + e(qui) + ' en tiendra compte. Choisissez la durée et la pression. ' : 'Montrez où ça tire, choisissez la durée et la pression. ') + e(qui) + ' reçoit votre demande telle quelle, et vous répond avec ses disponibilités et son tarif.') + '</p></div></section>' +
    '<section class="bloc compo"><div class="l c-grille">' +
    '<div class="c-corps"><p class="c-q">Où sentez-vous la tension ?</p><div class="corps"><div class="mq f-coussin corps-mq"><div class="rv">' + img('dos-06', 'Un dos allongé sur une table de massage, vu de dessus', '(max-width: 900px) 92vw, 40vw', 'lazy', '50% 40%') + '</div>' +
    ZONES.map(function (z) { return z[2].map(function (p, j) { return '<span class="chaleur z-' + z[0] + '" style="left:' + p[0] + '%;top:' + p[1] + '%"></span>'; }).join(''); }).join('') + '</div>' +
    ZONES.map(function (z) { return '<button type="button" class="zone" data-z="' + z[0] + '" aria-pressed="false" style="left:50%;top:' + z[4] + '%">' + e(z[1]) + '</button>'; }).join('') + '</div>' +
    '<div class="puces plus" id="cPlus">' + ZONES_PLUS.map(function (z) { return '<button type="button" data-z="' + z[0] + '" aria-pressed="false">' + e(z[1]) + '</button>'; }).join('') + '<button type="button" data-z="partout" aria-pressed="false">Partout, je veux juste me poser</button></div>' +
    (PRA === 'reflexologie' ? '<p class="petit">' + fr('La séance se fait sur les pieds : dites simplement où ça tire, ' + e(qui) + ' en tiendra compte.') + '</p>' : '') + '</div>' +
    '<div class="c-choix">' +
    '<div class="c-b"><p class="c-q">Le soin</p>' + puces('cSoin', SOINS.map(function (s) { return [s.k, s.n + ' ' + s.i]; }), 0) + '</div>' +
    '<div class="c-b"><p class="c-q">La durée</p>' + puces('cDuree', DUREES, 2) + '</div>' +
    '<div class="c-b"><p class="c-q">La pression</p><div class="pression"><span class="p-mot" id="pMot" aria-live="polite">douce</span><input type="range" id="cPression" min="0" max="3" step="1" value="1" aria-label="La pression, de effleurée à appuyée"><div class="p-bornes"><span>effleurée</span><span>appuyée</span></div></div></div>' +
    '<div class="c-b"><p class="c-q">' + (SANS_HUILE && HUILES.length === 1 ? 'La tenue' : 'L’huile') + '</p>' + puces('cHuile', HUILES, 0) + '</div>' +
    '<div class="c-b"><p class="c-q">Où</p>' + puces('cLieu', LIEUX, 0) + '</div>' +
    '<div class="c-b"><p class="c-q">Quand</p>' + puces('cMoment', MOMENTS, 3) + '</div>' +
    '<div class="c-b c-champs"><label>Votre prénom<input type="text" id="cPrenom" autocomplete="given-name" maxlength="40" placeholder="Votre prénom"></label><label>Un mot, si vous voulez<textarea id="cMot" rows="2" maxlength="300" placeholder="Une première fois, une douleur à signaler, une grossesse..."></textarea></label></div>' +
    '</div></div>' +
    '<div class="l"><div class="recap"><p class="kick">Votre séance</p><p class="phrase" id="cPhrase" aria-live="polite"></p>' + envoi('cEnvoi') + '</div></div></section>';

  // Offrir (jeu 2)
  C.offrir = '<section class="tete-page"><div class="l"><p class="kick">' + (OCCASION.n ? 'Bientôt ' + e(OCCASION.n) : 'Bon cadeau') + '</p>' + titre('Offrir', 'un moment', 'geant', 'h1') +
    '<p class="chapo ap">' + fr(e(OCCASION.t)) + ' ' + fr('Écrivez le prénom : le bon se compose sous vos yeux.') + '</p></div></section>' +
    '<section class="bloc cadeau"><div class="l k-grille"><div class="carte" id="carte"><div class="k-fond"></div>' + masque(tire(['huile-04', 'huile-06', 'draps-05', 'mains-02'], 3), 'goutte', 'k-ph', '', '(max-width: 900px) 40vw, 18vw') +
    '<p class="k-k">Bon cadeau</p><p class="k-p">Un moment pour</p><p class="k-n" id="kNom"></p><p class="k-d" id="kDesc"></p><p class="k-de" id="kDe"></p><p class="k-m" id="kMot"></p><p class="k-sig">' + e(nom) + (ville ? ', ' + e(ville) : '') + '</p></div>' +
    '<div class="k-choix"><label class="k-gros">Pour qui ?<input type="text" id="kPour" maxlength="28" placeholder="Son prénom" autocomplete="off"></label>' +
    '<div class="c-b"><p class="c-q">Le soin</p>' + puces('kSoin', SOINS.map(function (s) { return [s.k, s.n + ' ' + s.i]; }), 0) + '</div>' +
    '<div class="c-b"><p class="c-q">La durée</p>' + puces('kDuree', DUREES, 2) + '</div>' +
    '<label>De la part de<input type="text" id="kDePart" maxlength="40" placeholder="Votre prénom" autocomplete="given-name"></label>' +
    '<label>Un mot sur le bon<input type="text" id="kMotIn" maxlength="80" placeholder="Pour souffler un peu. Joyeux Noël !"></label>' + envoi('kEnvoi') + '</div></div></section>' +
    '<section class="bloc fin-page"><div class="l">' + titre('Comment', 'ça se passe') + '<p class="ap">' + fr('Vous envoyez la demande, ' + e(qui) + ' vous répond avec le prix et la façon de régler. Le bon se remet en main propre ou s’envoie, à imprimer. La date du rendez-vous, c’est la personne qui la choisit.') + '</p></div></section>';

  // Le cabinet
  var portrait = sienne();
  var faits = apropos.length ? apropos.map(function (a) { return '<li class="ap">' + e(a) + '</li>'; }).join('')
    : ['Ici, depuis quand ' + elle + ' masse', 'Ici, ses formations', 'Ici, ce qui ' + (fem ? 'la' : 'le') + ' rend ' + (fem ? 'heureuse' : 'heureux') + ' dans ce métier'].map(function (a) { return '<li class="ap vide">' + e(a) + '</li>'; }).join('');
  var lieuPh = PERSO.slice(persoPris, persoPris + 6);
  var FAQ = [
    [SANS_HUILE ? 'Comment s’habiller ?' : 'Faut-il se déshabiller ?', SANS_HUILE ? 'Venez en vêtements souples et confortables, sans ceinture : la séance se fait habillé.' : 'Pour un massage à l’huile, on garde ses sous-vêtements, et un drap couvre toujours ce qui n’est pas massé. Vous dites ce qui vous va : tout s’adapte.'],
    ['Et si je n’ai jamais fait ça ?', 'Rien à savoir, rien à préparer. On en parle avant ; la pression se règle pendant la séance, il suffit de le dire.'],
    ['Je suis enceinte, c’est possible ?', 'Souvent oui, avec des gestes adaptés et une position sur le côté. Parlez-en d’abord à votre sage-femme ou à votre médecin, et dites-le en prenant rendez-vous.'],
    ['Combien de temps prévoir ?', 'La durée du soin, plus une dizaine de minutes pour arriver, parler et revenir doucement. Pas de rendez-vous juste après, si vous pouvez.'],
    ['Est-ce un soin médical ?', 'Non. C’est un moment de bien-être et de détente : il ne remplace pas un avis ni un traitement médical.'],
    ['Peut-on offrir une séance ?', 'Oui : le bon cadeau s’écrit à son nom, à la page Offrir.']];
  var lieuxTxt = communes.length ? '<ul class="communes">' + communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p>' + ici('Ici, votre adresse et les communes où vous vous déplacez') + '</p>';
  C.cabinet = '<section class="tete-page qui"><div class="l q-grille"><div class="q-txt"><p class="kick">Qui vous accueille</p>' + titre(prenom ? '' : '', prenom || nom, 'geant', 'h1') +
    (mots ? '<blockquote class="mots ap">« ' + fr(e(mots)) + ' »</blockquote>' : '<div class="mots vide ap"><p>' + ici('Ici, vos mots') + '</p><p>' + fr('Votre parcours, ce qui vous a menée à ce métier, ce que vous aimez dans une séance. Quelques lignes suffisent.').replace('menée', fem ? 'menée' : 'mené') + '</p></div>') +
    '<ul class="faits">' + faits + '</ul></div>' +
    '<div class="q-ph">' + (portrait ? masque(portrait, 'galbe', 'grand', 'Photo de ' + nom, '(max-width: 900px) 90vw, 36vw') : masque(tire({ reflexologie: ['pieds-02', 'mains-05'], headspa: ['tete-03', 'mains-05'] }[PRA] || ['mains-05', 'mains-01', 'lumiere-02', 'draps-03'], 3), 'galbe', 'grand', '', '(max-width: 900px) 90vw, 36vw') + '<span class="illu">photo d’illustration : ici, votre portrait</span>') + '</div></div></section>' +
    (lieuPh.length ? '<section class="bloc lieu"><div class="l">' + titre('Le', 'lieu') + '<div class="lieu-ph n' + Math.min(lieuPh.length, 6) + '">' + lieuPh.map(function (p, i) { return masque(p, ['coussin', 'goutte', 'galbe', 'hanche', 'coussin', 'epaule'][i], '', 'Photo de ' + nom, '(max-width: 900px) 50vw, 30vw'); }).join('') + '</div></div></section>' : '') +
    '<section class="bloc tarifs"><div class="l t2-grille">' + titre('Les', 'tarifs') + '<ul class="tarifs-l">' + (tarifs.length ? tarifs.map(function (t) { return '<li class="ap"><span class="t-n">' + e(t.titre || '') + '</span><span class="t-d">' + e(t.duree || '') + '</span><span class="t-p">' + e(t.prix || '') + '</span></li>'; }).join('')
      : SOINS.slice(0, 4).map(function (s) { return '<li class="ap"><span class="t-n">' + e(s.n + ' ' + s.i) + '</span><span class="t-d">' + ici('durée') + '</span><span class="t-p">' + ici('Ici, le prix') + '</span></li>'; }).join('')) + '</ul></div></section>' +
    '<section class="bloc faq"><div class="l f-grille">' + titre('Les questions', 'qu’on se pose') + '<div class="faq-l">' + FAQ.map(function (q, i) { return '<details class="ap"' + (i === 0 ? ' open' : '') + '><summary>' + fr(e(q[0])) + '</summary><p>' + fr(e(q[1])) + '</p></details>'; }).join('') + '</div></div></section>' +
    '<section class="bloc venir"><div class="l"><p class="kick">Venir</p><p class="v-ville rx" style="font-size:min(15vw,' + (150 / Math.max(6, Array.from(ville || 'Votre ville').length)).toFixed(2) + 'vw)">' + lettres(ville || 'Votre ville') + '</p><div class="v-grille"><div><p class="petit-g">' + e(F.rdv || 'Sur rendez-vous') + '.</p>' + lieuxTxt + '</div>' +
    '<div class="v-tel">' + (tel ? '<a class="v-num" href="' + telLien + '">' + e(tel) + '</a>' : ici('Ici, votre numéro')) + (mail ? '<a class="v-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '<a class="bt plein" href="#seance">Composer ma séance</a></div></div></div></section>';

  /* ---------------- la page entière ---------------- */
  var apercu = F.apercu || ('Aperçu préparé pour ' + nom + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.');
  var navHtml = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('');
  var PLUS = { massage: ['Les cartes et forfaits', 'Le massage en duo', 'Les entreprises', 'Les ateliers d’auto-massage', 'Les avis de vos clients', 'Le journal du bien-être'],
    reflexologie: ['Les forfaits de séances', 'La réflexologie pour les ados', 'Les entreprises', 'Les ateliers', 'Les avis de vos clients', 'Le journal'],
    shiatsu: ['Les ateliers de do-in', 'Le shiatsu en entreprise', 'Les forfaits', 'Les avis', 'Les saisons du shiatsu', 'Le journal'],
    headspa: ['Les rituels à deux', 'Les cartes cadeaux', 'Les produits utilisés', 'Les avis', 'Les forfaits', 'Le journal'],
    thai: ['Les forfaits', 'Le massage en duo', 'Les entreprises', 'Les avis', 'L’histoire du massage thaï', 'Le journal'],
    ayurveda: ['Les huiles utilisées', 'Les forfaits', 'Les saisons de l’ayurvéda', 'Les avis', 'Les ateliers', 'Le journal'],
    drainage: ['Les forfaits', 'Les soins du visage', 'Les avis', 'Les conseils entre deux séances', 'Les entreprises', 'Le journal'] }[PRA];
  var credits = function () {
    var par = {}; Object.keys(utilisees).forEach(function (k) { var p = String(CREDIT[k] || '').replace(/[^\p{L}\p{N} .'’&-]/gu, '').replace(/\s+/g, ' ').trim(); if (p) par[p] = 1; });
    return Object.keys(par).sort().join(', ');
  };
  var pied = '<footer class="pied"><div class="l"><div class="p-haut"><p class="p-fin rx"><span class="d">' + lettres('À très') + '</span> <em>' + lettres('bientôt.', 8) + '</em></p>' +
    '<div class="p-contact">' + (tel ? '<a href="' + telLien + '">' + e(tel) + '</a>' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '<span>' + e(nom) + (ville ? ', ' + e(ville) : '') + '</span></div></div>' +
    '<div class="p-cols"><div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h3>Et d’autres, si vous voulez</h3><ul>' + PLUS.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez. Textes, photos, couleurs : tout se modifie.</p></div>' +
    '<div><h3>À savoir</h3><p class="note">' + e(F.avertissement || 'Les soins proposés relèvent du bien-être et de la détente. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.') + '</p><p class="note" id="credits"></p></div></div>' +
    '<div class="p-bas"><p>' + e(apercu) + '</p><p><b>Cette maquette vous plaît ? Répondez simplement au message.</b></p>' + KZ + '</div></div></footer>';

  document.body.innerHTML = defs() +
    '<div class="barre"><p>' + e(apercu) + '</p>' + KZ + '</div>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil"><span>' + e(nom) + '</span><small>' + e(metier) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + navHtml + '</nav><a class="bt plein petit t-cta" href="#seance">Prendre rendez-vous</a>' +
    '<button type="button" class="b-menu" id="bMenu" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><nav>' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (tel ? '<a class="m-tel" href="' + telLien + '">' + e(tel) + '</a>' : '') + '<button type="button" class="m-ferme" id="mFerme">Fermer</button></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" id="p-' + p.id + '">' + C[p.id] + '</div>'; }).join('') + '</main>' + pied +
    '<div class="passe" id="passe" aria-hidden="true"><div class="passe-p"></div><p class="passe-m"></p></div>' +
    '<div class="goutte-ouv" id="gOuv" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 0C60 16 99 40 99 66C99 88 77 100 50 100C23 100 1 88 1 66C1 40 40 16 50 0Z"/></svg></div>';
  $('#credits').textContent = 'Photos d’illustration (Pexels) : ' + credits() + '.';

  /* ---------------- le nom en logotype ---------------- */
  var POL = { bodoni: ['"Bodoni Moda"', 500, '"Bodoni Moda"', 'italic 400'], gloock: ['"Gloock"', 400, '"Cormorant"', 'italic 500'], rozha: ['"Rozha One"', 400, '"Playfair Display"', 'italic 500'], cormorant: ['"Cormorant"', 500, '"Cormorant"', 'italic 500'] }[POLICE] || ['serif', 500, 'serif', 'italic 400'];
  var cv = document.createElement('canvas').getContext('2d');
  function largeur(t, it) { cv.font = (it ? POL[3] : 'normal ' + POL[1]) + ' 100px ' + (it ? POL[2] : POL[0]) + ', serif'; return cv.measureText(t).width / 100; }
  var MOTS = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-&:;,.!?\/|+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);
  function decoupes(m, n) { if (n === 1) return [[m]]; var r = []; for (var i = 1; i <= m.length - n + 1; i++) decoupes(m.slice(i), n - 1).forEach(function (s) { r.push([m.slice(0, i)].concat(s)); }); return r; }
  var nomFait = '';
  function ajusterNom(force) {
    var el = $('#hNom'); if (!el) return;
    var W = el.clientWidth || el.parentNode.clientWidth;
    var vw = window.innerWidth, vh = window.innerHeight, mob = vw < 900;
    var Hm = mob ? vh * .3 : DISPO === 'c' ? vh * .29 : vh * .44;
    var cap = mob ? 0.34 * vw : DISPO === 'c' ? 0.15 * vw : 0.13 * vw;
    var best = null, nMax = Math.min(4, MOTS.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return largeur(m.join(' '), n > 1 && i === n - 1) * 0.99; }));
      var t = Math.min(W / w, Hm / (n * 0.98), cap);
      var sc = t * (n === 2 ? 1.06 : 1);
      if (!best || sc > best.sc) best = { l: l, t: t, sc: sc };
    });
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    var n = best.l.length;
    el.style.fontSize = Math.floor(best.t) + 'px';
    if (k !== nomFait || force || !el.innerHTML) {
      var i0 = 0, nb = Array.from(MOTS.join('')).length, kn = nb > 22 ? 22 / nb : 1;
      el.style.lineHeight = n >= 3 ? '1.02' : '';
      el.innerHTML = best.l.map(function (m, i) { var t = m.join(' '), h = '<span class="ln' + (n > 1 && i === n - 1 ? ' it' : '') + '">' + lettres(t, i0, kn) + '</span>'; i0 += Array.from(t).length; return h; }).join('');
    }
    nomFait = k;
    if (tOuv != null && geo && H.classList.contains('ouverture')) rendre(tOuv);
  }

  /* ---------------- défilement doux ---------------- */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.25, smoothWheel: true, wheelMultiplier: 0.85, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- apparitions ---------------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }) : null;
  function observer(r) { $$('.rx, .ap, .mq', r || document).forEach(function (el) { if (el.classList.contains('vu') || el.id === 'hMq') return; if (io) io.observe(el); else el.classList.add('vu'); }); }

  /* ---------------- glissés et parallaxe (mesures en cache, jamais dans l'écouteur) ---------------- */
  var mobiles = [], vh = window.innerHeight, vw = window.innerWidth;
  function mesurer() {
    vh = window.innerHeight; vw = window.innerWidth;
    var y = window.scrollY;
    mobiles = $$('.page.active [data-gl], .page.active [data-px]').map(function (el) {
      el.style.transform = '';
      var r = el.getBoundingClientRect();
      return { el: el, top: r.top + y, h: r.height, gl: el.hasAttribute('data-gl'), k: +(el.getAttribute('data-px') || 0), w: el.scrollWidth, pw: el.parentNode.clientWidth };
    });
    bouger(y);
  }
  function bouger(y) {
    if (calme) return;
    for (var i = 0; i < mobiles.length; i++) {
      var m = mobiles[i], p = (y + vh - m.top) / (vh + m.h);
      if (p < -0.1 || p > 1.1) continue;
      p = borne(p, 0, 1);
      if (m.gl) m.el.style.transform = 'translate3d(' + (-(m.w - m.pw) * borne((p - .22) / .6, 0, 1)).toFixed(1) + 'px,0,0)';
      else if (vw > 900) m.el.style.transform = 'translate3d(0,' + ((p - 0.5) * m.k * vh).toFixed(1) + 'px,0)';
    }
  }
  var derY = -1;
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = window.scrollY;
    if (y !== derY) { derY = y; bouger(y); tete.classList.toggle('bas', y > 40); }
    requestAnimationFrame(boucle);
  }
  var tete = $('#tete');

  /* ---------------- pages et passage « la main qui glisse » ---------------- */
  var IDS = PAGES.map(function (p) { return p.id; });
  var active = null, enPassage = false;
  function lireHash() { return (location.hash || '#accueil').slice(1); }
  function cible(h) { return IDS.indexOf(h) >= 0 ? [h, null] : (document.getElementById(h) && document.getElementById(h).closest('.page') ? [document.getElementById(h).closest('.page').getAttribute('data-page'), h] : ['accueil', null]); }
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('ici-l', a.getAttribute('data-lien') === id); if (a.getAttribute('data-lien') === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    active = id; H.setAttribute('data-active', id);
    enHaut();
    var pg = $('.page.active');
    $$('.rx, .ap, .mq', pg).forEach(function (el) { if (el.id !== 'hMq') el.classList.remove('vu'); });
    setTimeout(function () { observer(pg); observer($('.pied')); mesurer(); if (lenis) lenis.resize(); }, 30);
  }
  var passe = $('#passe'), passeP = $('.passe-p', passe), passeM = $('.passe-m', passe);
  function aller(id, ancre) {
    var fini = function () { if (ancre) setTimeout(function () { var a = document.getElementById(ancre); if (!a) return; if (lenis) lenis.scrollTo(a, { offset: -100, duration: 1.4 }); else a.scrollIntoView(); }, 120); };
    if (!active || calme || !passe.animate) { montrer(id); fini(); return; }
    if (enPassage) return;
    enPassage = true; if (lenis) lenis.stop();
    var p = PAGES[IDS.indexOf(id)];
    passeM.innerHTML = '<em>' + lettres(p.nom) + '</em>';
    passe.className = 'passe on';
    var dur = 1500, ease = 'cubic-bezier(.55,.06,.3,1)';
    passeP.animate([{ transform: 'translate3d(-135vw,0,0)' }, { transform: 'translate3d(-18vw,0,0)', offset: .44 }, { transform: 'translate3d(-12vw,0,0)', offset: .56 }, { transform: 'translate3d(105vw,0,0)' }], { duration: dur, easing: ease, fill: 'both' });
    passeM.animate([{ transform: 'translate3d(-40vw,0,0)', opacity: 0 }, { transform: 'translate3d(-2vw,0,0)', opacity: 1, offset: .44 }, { transform: 'translate3d(2vw,0,0)', opacity: 1, offset: .56 }, { transform: 'translate3d(40vw,0,0)', opacity: 0 }], { duration: dur, easing: ease, fill: 'both' });
    setTimeout(function () { montrer(id); }, dur * .5);
    setTimeout(function () { passe.className = 'passe'; passeP.getAnimations().forEach(function (a) { a.cancel(); }); passeM.getAnimations().forEach(function (a) { a.cancel(); }); enPassage = false; if (lenis) lenis.start(); fini(); }, dur + 20);
  }
  window.addEventListener('hashchange', function () {
    var c = cible(lireHash()); fermerMenu();
    if (c[0] === active) { if (c[1]) { var a = document.getElementById(c[1]); if (a && lenis) lenis.scrollTo(a, { offset: -100, duration: 1.4 }); else if (a) a.scrollIntoView(); } return; }
    aller(c[0], c[1]);
  });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1);
    if (a.hasAttribute('data-soin')) choisirSoin(a.getAttribute('data-soin'));
    var anc = a.getAttribute('data-ancre');
    if (anc) { ev.preventDefault(); fermerMenu(); if (active === h) { var el = document.getElementById(anc); if (lenis) lenis.scrollTo(el, { offset: -100 }); else el.scrollIntoView(); } else { history.pushState(null, '', '#' + h); aller(h, anc); } return; }
    if (h === active) { ev.preventDefault(); fermerMenu(); if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); }
  });
  var menu = $('#menu'), bMenu = $('#bMenu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false'); if (lenis && !enPassage) lenis.start(); }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#mFerme').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- jeu 1 : composer sa séance ---------------- */
  var ST = { soin: SOINS[0].k, zones: [], duree: '60', pression: 1, huile: HUILES[0][0], lieu: 'cabinet', moment: 'souple', prenom: '', mot: '' };
  function trouver(L, v) { for (var i = 0; i < L.length; i++) if (L[i][0] === v) return L[i]; return L[0]; }
  function lier(id, cle, apres) {
    var g = document.getElementById(id); if (!g) return;
    g.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      ST[cle] = b.getAttribute('data-v'); if (apres) apres(); phrase();
    });
  }
  function choisirSoin(k) {
    ST.soin = k; KS.soin = k;
    ['cSoin', 'kSoin'].forEach(function (id) { $$('#' + id + ' button').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-v') === k)); }); });
    phrase(); carte();
  }
  var soinDe = function (k) { for (var i = 0; i < SOINS.length; i++) if (SOINS[i].k === k) return SOINS[i]; return SOINS[0]; };
  function zonesTxt() {
    var z = ST.zones;
    if (z.indexOf('partout') >= 0 || !z.length) return z.length ? 'partout, sans préférence' : '';
    var all = ZONES.map(function (x) { return [x[0], x[3]]; }).concat(ZONES_PLUS.map(function (x) { return [x[0], x[2]]; }));
    var t = all.filter(function (x) { return z.indexOf(x[0]) >= 0; }).map(function (x, i) { return i ? x[1].replace(/^(sur|au) /, function (m) { return m; }) : x[1]; });
    return t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : t[0];
  }
  var phraseAvant = {};
  function seg(cle, txt) {
    var neuf = phraseAvant[cle] !== txt; phraseAvant[cle] = txt;
    return '<span class="seg' + (neuf ? ' neuf' : '') + '">' + lettres(txt) + '</span>';
  }
  function phrase() {
    var el = $('#cPhrase'); if (!el) return;
    var s = soinDe(ST.soin), d = trouver(DUREES, ST.duree), hu = trouver(HUILES, ST.huile), li = trouver(LIEUX, ST.lieu), mo = trouver(MOMENTS, ST.moment);
    var z = zonesTxt();
    var bouts = [seg('d', d[2]), ' de ', seg('s', min1(s.n) + ' ' + s.i), ', pression ', seg('p', PRESSIONS[ST.pression]), z ? ', ' : '', z ? seg('z', z) : '', ', ', seg('h', hu[2]), li[2] ? ', ' + seg('l', li[2]) : '', mo[2] ? ', ' + seg('m', mo[2]) : '', '.'];
    el.innerHTML = bouts.join('');
    var mot = $('#pMot'); if (mot) { mot.textContent = PRESSIONS[ST.pression]; mot.style.setProperty('--p', ST.pression); }
  }
  function messageSeance() {
    var s = soinDe(ST.soin), d = trouver(DUREES, ST.duree), hu = trouver(HUILES, ST.huile), li = trouver(LIEUX, ST.lieu), mo = trouver(MOMENTS, ST.moment), z = zonesTxt();
    var t = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais prendre rendez-vous pour ' + min1(d[2]) + ' de ' + min1(s.n) + ' ' + s.i + ', pression ' + PRESSIONS[ST.pression] + (z ? ', ' + z : '') + ', ' + hu[2] + (li[2] ? ', ' + li[2] : '') + (mo[2] ? ', ' + mo[2] : '') + '.';
    if (ST.mot) t += ' ' + ST.mot;
    t += ' Pouvez-vous me dire vos disponibilités et votre tarif ? Merci !' + (ST.prenom ? ' ' + ST.prenom : '');
    return t;
  }
  lier('cSoin', 'soin'); lier('cDuree', 'duree'); lier('cHuile', 'huile'); lier('cLieu', 'lieu'); lier('cMoment', 'moment');
  var rng = $('#cPression');
  if (rng) rng.addEventListener('input', function () { ST.pression = +rng.value; phrase(); });
  function basculerZone(z) {
    var i = ST.zones.indexOf(z);
    if (z === 'partout') ST.zones = i >= 0 ? [] : ['partout'];
    else { ST.zones = ST.zones.filter(function (x) { return x !== 'partout'; }); if (i >= 0) ST.zones.splice(ST.zones.indexOf(z), 1); else ST.zones.push(z); }
    $$('.zone, #cPlus button').forEach(function (b) { b.setAttribute('aria-pressed', String(ST.zones.indexOf(b.getAttribute('data-z')) >= 0)); });
    $$('.corps .chaleur').forEach(function (c) { var on = ST.zones.some(function (x) { return c.classList.contains('z-' + x); }) || ST.zones.indexOf('partout') >= 0; c.classList.toggle('on', on); });
    phrase();
  }
  $$('.zone, #cPlus button').forEach(function (b) { b.addEventListener('click', function () { basculerZone(b.getAttribute('data-z')); }); });
  var cPre = $('#cPrenom'), cMot = $('#cMot');
  if (cPre) cPre.addEventListener('input', function () { ST.prenom = cPre.value.trim(); });
  if (cMot) cMot.addEventListener('input', function () { ST.mot = cMot.value.trim(); });

  /* ---------------- jeu 2 : le bon cadeau ---------------- */
  var KS = { pour: '', de: '', soin: SOINS[0].k, duree: '60', mot: '' };
  function lierK(id, cle) {
    var g = document.getElementById(id); if (!g) return;
    g.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); KS[cle] = b.getAttribute('data-v'); carte(); });
  }
  lierK('kSoin', 'soin'); lierK('kDuree', 'duree');
  var kNomAvant = null, tNom = 0;
  function carte() {
    var s = soinDe(KS.soin), d = trouver(DUREES, KS.duree);
    var n = KS.pour || 'Son prénom';
    var kn = $('#kNom');
    if (kn && n !== kNomAvant) {
      kNomAvant = n;
      var L = Array.from(n).length;
      kn.style.fontSize = 'calc(var(--kTaille) * ' + Math.min(1, 7.5 / Math.max(L, 4)).toFixed(3) + ')';
      kn.classList.toggle('vide', !KS.pour);
      kn.classList.remove('vu'); kn.innerHTML = lettres(n);
      void kn.offsetWidth; kn.classList.add('vu');
    }
    $('#kDesc').textContent = d[2] + ' de ' + min1(s.n) + ' ' + s.i;
    $('#kDe').textContent = KS.de ? 'De la part de ' + KS.de : '';
    $('#kMot').textContent = KS.mot ? '« ' + KS.mot + ' »' : '';
  }
  function messageCadeau() {
    var s = soinDe(KS.soin), d = trouver(DUREES, KS.duree);
    return 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais offrir un bon cadeau' + (KS.pour ? ' à ' + KS.pour : '') + ' : ' + min1(d[2]) + ' de ' + min1(s.n) + ' ' + s.i + '.' +
      (KS.mot ? ' Le mot sur le bon : « ' + KS.mot + ' ».' : '') + ' Comment fait-on, et à quel prix ? Merci !' + (KS.de ? ' ' + KS.de : '');
  }
  [['kPour', 'pour'], ['kDePart', 'de'], ['kMotIn', 'mot']].forEach(function (x) {
    var el = document.getElementById(x[0]); if (!el) return;
    el.addEventListener('input', function () { KS[x[1]] = el.value.trim(); if (x[1] === 'pour') { clearTimeout(tNom); tNom = setTimeout(carte, 260); } else carte(); });
  });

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
  brancherEnvoi('cEnvoi', messageSeance, 'Demande de rendez-vous');
  brancherEnvoi('kEnvoi', messageCadeau, 'Un bon cadeau');

  /* ---------------- l'ouverture : une goutte d'huile qui s'étale ---------------- */
  var hRv = $('#hRv'), hMq = $('#hMq'), gOuv = $('#gOuv');
  var hImg = $('#hRv img');
  function eio(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function eo(x) { return 1 - Math.pow(1 - x, 3); }
  function souple(x) { var c1 = 1.25, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  var autour = [];
  var geo = null;
  function geometrie() {
    var r = hMq.getBoundingClientRect();
    geo = { x: r.left + r.width / 2, y: r.top + r.height * (DISPO === 'b' ? .62 : .5), w: r.width, h: r.height };
    gOuv.style.left = (geo.x - 20) + 'px'; gOuv.style.top = (geo.y - 25) + 'px';
  }
  var tOuv = null;
  function rendre(t) {
    tOuv = t;
    var a = borne(t, 0, 1), u = borne(t - 1, 0, 1);
    // la goutte tombe, s'écrase, puis se fond dans la photo
    var f = borne(a / .3, 0, 1), s = borne((a - .3) / .1, 0, 1);
    var y = -Math.max(geo.y - innerHeight * .1, 0) * (1 - f * f);
    gOuv.style.transform = 'translate3d(0,' + y.toFixed(1) + 'px,0) scale(' + (1 + .5 * s).toFixed(3) + ',' + (1 - .4 * s).toFixed(3) + ')';
    gOuv.style.opacity = String(1 - borne((a - .36) / .14, 0, 1));
    // la photo apparaît dans la tache qui s'étale
    var cy = DISPO === 'b' ? 62 : 50;
    var r = eo(borne((a - .3) / .7, 0, 1)) * 40 + eio(u) * 70;
    hRv.style.clipPath = 'circle(' + r.toFixed(2) + '% at 50% ' + cy + '%)';
    if (hImg) hImg.style.transform = 'scale(' + (1.22 - .08 * a - .14 * eio(u)).toFixed(4) + ')';
    // les lettres arrivent tendues, puis se posent et se relâchent
    var L = $$('#hNom .lt'), n = L.length || 1;
    L.forEach(function (l, i) {
      var ai = .12 + .55 * i / n, o = borne((a - ai) / .22, 0, 1);
      var di = .38 * i / n, v = borne((u - di) / .62, 0, 1), sv = souple(v), ev = eo(v);
      var ty = (-.4 * (1 - o) - .06) * (1 - sv);
      var sy = 1.14 + (1 - 1.14) * sv, sx = .88 + (1 - .88) * ev;
      l.style.opacity = o.toFixed(3);
      l.style.transform = 'translate3d(0,' + ty.toFixed(3) + 'em,0) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
    });
    // le reste de l'accueil vient autour
    autour.forEach(function (el, i) {
      var o = eo(borne((u - .3 - i * .05) / .45, 0, 1));
      el.style.opacity = o.toFixed(3);
      el.style.transform = o < 1 ? 'translate3d(0,' + (18 * (1 - o)).toFixed(1) + 'px,0)' : '';
    });
  }
  function nettoyer() {
    H.classList.remove('ouverture'); tOuv = null;
    hRv.style.clipPath = ''; if (hImg) hImg.style.transform = '';
    gOuv.style.cssText = 'display:none';
    $$('#hNom .lt').forEach(function (l) { l.style.opacity = ''; l.style.transform = ''; });
    autour.forEach(function (el) { el.style.opacity = ''; el.style.transform = ''; });
    hMq.classList.add('vu'); H.classList.add('ouvert');
    if (lenis) lenis.start();
    mesurer();
  }
  function ouverture() {
    autour = $$('.barre, .tete, .hero .kick, .hero .h-txt, .hero .h-cta, .hero .illu, .h-g, .h-d');
    geometrie();
    var fixe = /[?&]ouverture=([\d.]+)/.exec(Q);
    if (fixe) { rendre(+fixe[1]); if (+fixe[1] >= 2) nettoyer(); return; }
    if (lenis) lenis.stop();
    var t0 = performance.now(), p = 0, pret = false, u0 = 0;
    var attendre = [document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()];
    if (hImg && !hImg.complete) attendre.push(new Promise(function (ok) { hImg.addEventListener('load', ok); hImg.addEventListener('error', ok); }));
    if (hImg && hImg.decode) attendre.push(hImg.decode().catch(function () {}));
    Promise.all(attendre).then(function () { pret = true; });
    function pas(now) {
      var el = now - t0;
      if (!u0) {
        var c = pret ? 1 : Math.min(.9, el / 1700);
        if (el > 2500) c = 1;
        c = Math.min(c, el / 950);
        p += (c - p) * (pret ? .2 : .1);
        if (c === 1 && p > .985) { p = 1; u0 = now; }
        rendre(p);
        requestAnimationFrame(pas);
      } else {
        var u = (now - u0) / 1250;
        rendre(1 + Math.min(1, u));
        if (u < 1) requestAnimationFrame(pas); else nettoyer();
      }
    }
    requestAnimationFrame(pas);
  }

  /* ---------------- départ ---------------- */
  ajusterNom(true);
  var c0 = cible(lireHash());
  montrer(c0[0]);
  phrase(); carte();
  if (H.classList.contains('ouverture') && c0[0] === 'accueil') ouverture();
  else { H.classList.remove('ouverture'); hMq.classList.add('vu'); }
  if (c0[1]) setTimeout(function () { var a = document.getElementById(c0[1]); if (a) { if (lenis) lenis.scrollTo(a, { offset: -100, immediate: true }); else a.scrollIntoView(); } }, 250);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterNom(); mesurer(); if (lenis) lenis.resize(); });
  var tRes = 0;
  window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajusterNom(); mesurer(); if (lenis) lenis.resize(); }, 160); });
  window.addEventListener('load', function () { mesurer(); });
  // la forme vivante de l'accueil s'arrête hors de l'écran
  var dv = document.getElementById('defsVif');
  if (dv && dv.pauseAnimations && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) dv.unpauseAnimations(); else dv.pauseAnimations(); }); }).observe(hMq);
  requestAnimationFrame(boucle);
  if (/[?&]essai/.test(Q)) window.__peau = { ST: ST, KS: KS, PRA: PRA, DISPO: DISPO, POLICE: POLICE, aller: aller, rendre: rendre, msg: messageSeance, msgK: messageCadeau, zone: basculerZone };
})();
