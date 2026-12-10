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
