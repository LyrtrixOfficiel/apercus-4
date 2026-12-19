/* 10/12 nuit : au téléphone (moins de 700 px), fondus et animations deux fois plus courts. */
;(function () {
  if (!window.matchMedia || !matchMedia('(max-width: 700px)').matches) return;
  function ms(s) { var n = parseFloat(s); return isNaN(n) ? null : (/ms$/.test(s) ? n : n * 1000); }
  function court(v, duree) { return String(v).split(',').map(function (s) { s = s.trim(); var x = ms(s); if (x === null || x <= 0) return s; if (duree) return x <= 300 ? s : Math.max(300, Math.round(x / 2)) + 'ms'; return Math.round(x / 2) + 'ms'; }).join(', '); }
  function parcourt(rs) { for (var i = 0; i < rs.length; i++) { var r = rs[i]; if (r.cssRules) parcourt(r.cssRules); var st = r.style; if (!st) continue;
    if (st.transitionDuration) st.transitionDuration = court(st.transitionDuration, 1); if (st.transitionDelay) st.transitionDelay = court(st.transitionDelay, 0);
    if (st.animationDuration) st.animationDuration = court(st.animationDuration, 1); if (st.animationDelay) st.animationDelay = court(st.animationDelay, 0); } }
  for (var i = 0; i < document.styleSheets.length; i++) { try { parcourt(document.styleSheets[i].cssRules); } catch (e) {} }
})();
/* Univers « La lumière » (énergéticiens : reiki, magnétisme, soins énergétiques, EFT...), refait le 10/12/2026
   (la version du 09/12 est dans D:\_A_SUPPRIMER\lumiere-avant-refonte-2026-12-10).
   La direction : on comprend le métier en une seconde. De vraies photos de séance (quelqu'un d'allongé, habillé, des mains
   posées ou juste au-dessus), beaucoup d'air, une grande serif. Le seul effet « énergie » : un halo de lumière qui respire
   doucement entre les mains, sur la photo. Les mots s'allument au défilement ; la séance se lit en quatre temps qui
   glissent à l'horizontale ; « ce qu'on ressent » change le visage à côté. Passage de page : une lumière s'ouvre là où
   l'on a cliqué. Rendez-vous : on touche ce qui vous amène, où, quand ; le message s'écrit sur une carte, et part par SMS
   ou mail depuis le téléphone du visiteur.
   Ne lit jamais prefers-reduced-motion : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture.
   Essais : ?palette=creme|miel|aube|tilleul|nuit|braise  ?polices=cormorant|instrument|spectral  ?dispo=a|b|c */
(function () {
  'use strict';
  var F = window.FICHE || {}, H = document.documentElement, Q = location.search, T = window.LUMIERE_TEXTES, CAT = window.LUMIERE_PHOTOS || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/ ([?!:;»])/g, '&nbsp;$1').replace(/« /g, '«&nbsp;'); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function min1(s) { s = String(s || ''); return s.charAt(0).toLowerCase() + s.slice(1); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  var calme = H.classList.contains('calme');

  /* ---------------- forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var POLICE = H.getAttribute('data-polices') || 'instrument';
  var PAL = H.getAttribute('data-palette') || 'creme';
  function fnv(s) { var h = 0x811c9dc5; s = unescape(encodeURIComponent(s)); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var GRAINE = fnv(F.slug || F.dossier || F.nom || 'x') % 997;

  /* ---------------- la fiche ---------------- */
  var nom = String(F.nom || F.personne || 'Votre nom').trim();
  var personne = String(F.personne || '').trim();
  var prenom = String(F.prenom || (personne.split(/\s+/)[0] || '')).trim();
  var metierF = String(F.metier || 'Énergéticien');
  var acc = /^(.{3,60}?) (?:à|au|aux) /.exec(F.accroche || '');
  var metier = acc && acc[1].split(' ')[0].toLowerCase().slice(0, 5) === metierF.split(' ')[0].toLowerCase().slice(0, 5) ? acc[1] : metierF;
  var fem = F.sexe === 'F' || (F.sexe !== 'M' && /(ienne|euse|trice)\b/i.test(metier));
  if (fem) metier = metier.replace(/^Praticien\b(?!ne)/, 'Praticienne').replace(/^Magnétiseur\b/, 'Magnétiseuse').replace(/^Énergéticien\b(?!ne)/, 'Énergéticienne').replace(/^Kinésiologue/, 'Kinésiologue');
  var ville = String(F.ville || '').trim();
  function aV(v) { if (!v) return ''; if (/^Les /.test(v)) return 'aux ' + v.slice(4); if (/^Le /.test(v)) return 'au ' + v.slice(3); return 'à ' + v; }
  var aVille = aV(ville);
  var tel = String(F.mobile || F.tel || '').trim();
  var telNu = tel.replace(/[^\d+]/g, '').replace(/^\+33/, '0');
  var portable = /^0[67]\d{8}$/.test(telNu);
  var telLien = telNu ? 'tel:' + (telNu.charAt(0) === '0' ? '+33' + telNu.slice(1) : telNu) : '';
  var smsNum = portable ? '+33' + telNu.slice(1) : '';
  var mail = String(F.mail || '').trim();
  function quoi1(a) { return typeof a === 'string' ? a : a && (a.texte || a.titre) || ''; }
  var mots = String(F.description || quoi1((F.approche || [])[0]) || (F.accrocheSienne ? F.accroche : '') || '').trim();
  var apropos = (F.apropos || []).map(quoi1).filter(Boolean).slice(0, 4);
  var tarifs = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var communes = (F.communes || []).filter(Boolean);
  var PERSO = (F.photos || []).filter(function (p) { return typeof p === 'string'; });
  var qui = prenom || nom;
  var elle = fem ? 'elle' : 'il';

  /* ---------------- la pratique ---------------- */
  function detecter(t) {
    t = (t || '').toLowerCase();
    var l = [[/reiki/, 'reiki'], [/magn[ée]t/, 'magnetisme'], [/\beft\b|lib[ée]ration [ée]motion/, 'eft'], [/kin[ée]sio/, 'kinesiologie'],
      [/shiatsu|chinois|tuina|acupress|do[ -]?in|m[ée]ridien/, 'mtc'], [/r[ée]flexo/, 'reflexologie'],
      [/[ée]nerg|lithoth|bio[ée]nerg|soins? [àa] distance|chamani|harmoni/, 'energetique']];
    for (var i = 0; i < l.length; i++) if (l[i][0].test(t)) return l[i][1];
    return '';
  }
  var PK = F.pratique && T.pratiques[F.pratique] ? F.pratique : detecter(metierF) || detecter(nom) || detecter(F.accroche) || 'generique';
  var PR = T.pratiques[PK];
  var PAROLE = PR.groupe === 'parole';
  var MODES = (F.modes && F.modes.length ? F.modes : ['cabinet', 'domicile'].concat(PK === 'kinesiologie' || PK === 'mtc' || PK === 'reflexologie' ? [] : ['distance'])).filter(function (m) { return T.modes[m]; });

  /* ---------------- les photos ---------------- */
  var CREDIT = {}; Object.keys(CAT).forEach(function (c) { CAT[c].forEach(function (x) { CREDIT[x[0]] = x[1]; }); });
  var utilisees = {};
  function img(k, alt, tailles, charge, pos) {
    if (!k) return '';
    var perso = k.indexOf('/') >= 0;
    if (!perso) utilisees[k] = 1;
    var s = perso ? k : '../_commun/photos/' + k;
    var ss = perso ? '' : ' srcset="' + e(s) + '-800.webp 800w, ' + e(s) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') + '"';
    return '<img src="' + e(perso ? s : s + '.webp') + '"' + ss + ' alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async"' + (pos ? ' style="object-position:' + pos + '"' : '') + '>';
  }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function tire(l, i) { return l[(GRAINE + (i || 0)) % l.length]; }
  /* où sont les mains sur chaque photo (fractions de l'image) : le halo s'y pose */
  var MAINS = { 'seance-01': [.45, .42], 'seance-02': [.46, .46], 'seance-03': [.33, .6], 'seance-04': [.62, .54], 'seance-05': [.45, .5],
    'seance-09': [.55, .4], 'seance-12': [.62, .38], 'seance-13': [.52, .66], 'seance-14': [.68, .6], 'seance-15': [.52, .42] };
  var POS = { 'seance-01': [.5, .45], 'seance-02': [.5, .45], 'seance-03': [.4, .55], 'seance-04': [.5, .5], 'seance-05': [.5, .5], 'seance-09': [.5, .4], 'seance-12': [.5, .4], 'seance-13': [.5, .6], 'seance-14': [.55, .7], 'seance-15': [.6, .5] };
  function cle(k) { return String(k || '').replace(/^.*\//, '').replace(/\.(webp|jpe?g|png)$/i, ''); }
  function pos(k) { var p = POS[cle(k)] || [.5, .5]; return (p[0] * 100) + '% ' + (p[1] * 100) + '%'; }
  var HEROS = PAROLE ? (DISPO === 'c' ? ['seance-09', 'seance-09'] : ['seance-09', 'seance-09']) : (DISPO === 'c' ? ['seance-14', 'seance-12', 'seance-14', 'seance-12'] : ['seance-15', 'seance-14', 'seance-15', 'seance-14'])   /* 10/12 passe de fond : plus la séance aux guirlandes (seance-01 à 05) */;
  var heroPerso = sienne();
  var HERO = heroPerso || tire(HEROS, 0);
  function halo(k) { var m = MAINS[cle(k)]; return m ? '<span class="halo" data-hx="' + m[0] + '" data-hy="' + m[1] + '" aria-hidden="true"><i></i></span>' : ''; }
  function ph(k, cls, alt, tailles, charge) {
    return '<div class="ph ' + (cls || '') + '" data-px="' + (POS[cle(k)] || [.5, .5])[0] + '" data-py="' + (POS[cle(k)] || [.5, .5])[1] + '">' + img(k, alt, tailles, charge, pos(k)) + halo(k) + '</div>';
  }

  /* ---------------- les pages ---------------- */
  /* 10/12 nuit, passe de fond : au téléphone, l'éclat de changement de page et l'ouverture durent 0,6 fois moins */
  var TK = window.matchMedia && matchMedia('(max-width: 700px)').matches ? 0.6 : 1;
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'seance', nom: 'La séance' },
    { id: 'rendez-vous', nom: 'Rendez-vous' },
    { id: 'qui', nom: prenom || 'Le cabinet' }
  ];
  var C = {};

  /* ---------------- l'accueil ---------------- */
  var phrase = F.accrocheSienne && F.accroche ? F.accroche : PR.phrase;
  var hero = '<section class="hero" id="hero">' +
    '<div class="h-txt"><p class="kick h-kick">' + e(metier) + (aVille ? ' ' + e(aVille) : '') + '</p>' +
    '<h1 class="h-nom" id="hNom" aria-label="' + e(nom) + '"></h1></div>' +
    ph(HERO, 'h-photo', heroPerso ? 'Photo de ' + nom : 'Photo d’illustration : ' + PR.un + ', des mains au-dessus d’une personne allongée', DISPO === 'c' ? '(max-width: 900px) 100vw, 50vw' : '100vw', 'eager') +
    '<div class="h-bas"><p class="h-phrase">' + fr(e(phrase)) + '</p><div class="h-bt"><a class="bt plein" href="#rendez-vous">Prendre rendez-vous</a>' +
    (tel ? '<a class="bt" href="' + telLien + '">' + e(tel) + '</a>' : '') + '</div></div>' +
    (heroPerso ? '' : '<span class="illu h-illu">photo d’illustration</span>') + '</section>';

  function allume(t) { return String(t).split(/\s+/).map(function (m) { return '<span class="mot">' + fr(e(m)) + '</span>'; }).join(' '); }
  var lent = '<section class="bloc lent" id="lent"><div class="l"><p class="kick ap">' + e(PR.court) + ', en vrai</p><p class="lent-t" id="lentT">' + allume(PR.lent) + '</p></div></section>';

  var TEMPS_PH = PAROLE ? ['praticien-06', 'seance-09', 'visage-02', 'chezsoi-01'] : ['seance-11', 'allonge-04', 'seance-14', 'chezsoi-01'];
  if (PK === 'reflexologie') TEMPS_PH[2] = 'seance-13';
  var temps = '<section class="temps" id="temps"><div class="tp-coll"><div class="tp-tete l"><p class="kick">Une séance</p><p class="gros">En quatre <em>temps.</em></p></div>' +
    '<div class="tp-rail" id="rail">' + PR.temps.map(function (t, i) {
      return '<figure class="tp-c">' + ph(TEMPS_PH[i], 'tp-ph', '', '(max-width: 900px) 80vw, 34vw') + '<figcaption><b>' + fr(e(t[0])) + '</b> ' + fr(e(t[1])) + '</figcaption></figure>';
    }).join('') + '<div class="tp-fin"><p class="gros">' + fr('Et c’est <em>tout.</em>') + '</p><a class="lien" href="#seance">La séance en détail</a></div></div></div></section>';

  var VISAGES = ['visage-05', 'visage-02', 'visage-03', 'visage-06', 'allonge-02'];
  var ressent = '<section class="bloc ressent" id="ressent"><div class="l rs-g"><div class="rs-ph" id="rsPh">' + VISAGES.map(function (k, i) { return '<span class="' + (i ? '' : 'on') + '">' + img(k, '', '(max-width: 900px) 60vw, 34vw') + '</span>'; }).join('') + '</div>' +
    '<div class="rs-txt"><p class="kick ap">Pendant</p><p class="gros ap">Ce qu’on <em>ressent&nbsp;?</em></p><ul class="rs-l" id="rsL">' +
    T.sensations.map(function (s, i) { return '<li data-i="' + i + '">' + fr(e(s)) + '</li>'; }).join('') + '</ul><p class="rs-fin ap">' + fr(e(T.sensationsFin)) + '</p></div></div></section>';

  var franc = '<section class="bloc franc"><div class="l"><p class="franc-t ap">' + fr('Ça ne soigne pas. Ça ne remplace pas votre médecin.') + ' <em>' + fr('C’est une heure de calme, et c’est déjà beaucoup.') + '</em></p></div></section>';

  var OU_PH = { cabinet: 'cabinet-03', domicile: 'allonge-07', distance: 'chezsoi-03' };
  if (PAROLE) OU_PH.distance = 'chezsoi-02';
  function ouTexte(m) { return m === 'distance' && PK === 'eft' ? T.modes.distance.xVisio : T.modes[m].x; }
  var ou = '<section class="bloc ou"><div class="l ou-g"><div class="ou-txt"><p class="kick ap">Le lieu</p><p class="gros ap">' + (MODES.length > 1 ? 'Comme vous <em>préférez.</em>' : 'Au <em>calme.</em>') + '</p>' +
    '<div class="ou-l" role="tablist">' + MODES.map(function (m, i) { return '<button type="button" role="tab" data-ou="' + m + '" aria-selected="' + (i ? 'false' : 'true') + '"><span>' + e(m === 'distance' && PK === 'eft' ? 'En visio' : T.modes[m].t) + '</span><small>' + fr(e(ouTexte(m))) + '</small></button>'; }).join('') + '</div></div>' +
    '<div class="ou-ph" id="ouPh">' + MODES.map(function (m, i) { return '<span data-ou="' + m + '" class="' + (i ? '' : 'on') + '">' + img(OU_PH[m], '', '(max-width: 900px) 92vw, 44vw') + '</span>'; }).join('') + '<span class="illu">photo d’illustration</span></div></div></section>';

  var appel = '<section class="bloc appel"><div class="l"><p class="appel-t ap">' + fr('Une question avant de <em>venir&nbsp;?</em>') + '</p><p class="ap">' + fr(e(qui) + ' vous répond, sans engagement.') + '</p>' +
    '<div class="h-bt ap"><a class="bt plein" href="#rendez-vous">Écrire un message</a>' + (tel ? '<a class="bt" href="' + telLien + '">Appeler</a>' : '') + '</div></div></section>';

  C.accueil = hero + lent + temps + ressent + franc + ou + appel;

  /* ---------------- la séance ---------------- */
  function teteP(kick, t, chapo) { return '<header class="tpg"><div class="l"><p class="kick ap">' + kick + '</p><h1 class="tpg-t ap">' + t + '</h1>' + (chapo ? '<p class="chapo ap">' + chapo + '</p>' : '') + '</div></header>'; }
  var trois = [['D’abord', PR.temps[0][1] + ' ' + PR.temps[1][1], TEMPS_PH[0]], ['Pendant', PR.temps[2][1] + (PAROLE ? '' : ' Certains s’endorment, et c’est très bien.'), TEMPS_PH[2]], ['Après', PR.temps[3][1], TEMPS_PH[3]]];
  C.seance = teteP(e(PR.court), e(PR.titre[0]) + ' <em>' + e(PR.titre[1]) + '</em>', fr(e(PR.phrase))) +
    '<section class="bloc trois"><div class="l tr-g">' + trois.map(function (t, i) {
      return '<article class="tr' + i + '">' + ph(t[2], 'tr-ph', '', '(max-width: 900px) 92vw, 30vw') + '<h2 class="tr-t ap">' + e(t[0]) + '</h2><p class="ap">' + fr(e(t[1])) + '</p></article>';
    }).join('') + '</div></section>' +
    '<section class="bloc infos"><div class="l in-g"><div><p class="kick ap">Combien de temps</p><p class="in-v ap">' + (F.dureePremiere ? e(F.dureePremiere) : ici('Ici, la durée')) + '</p></div>' +
    '<div><p class="kick ap">Combien</p><p class="in-v ap">' + (tarifs.length ? e(tarifs[0].prix || '') : ici('Ici, le tarif')) + '</p></div>' +
    '<div><p class="kick ap">Où</p><p class="in-v ap">' + e(cap(MODES.map(function (m) { return m === 'distance' && PK === 'eft' ? 'en visio' : T.modes[m].t.toLowerCase(); }).join(', ').replace(/, ([^,]*)$/, ' ou $1'))) + '</p></div></div></section>' +
    '<section class="bloc faq"><div class="l f-g"><p class="gros ap">Les <em>questions</em></p><div class="fl">' + T.questions.map(function (q) {
      var r = q[1]; if (PAROLE && /habillé/.test(q[0])) r = 'Oui, toujours. On reste assis, face à face.';
      return '<details class="ap"><summary>' + fr(e(q[0])) + '</summary><p>' + fr(e(r)) + '</p></details>';
    }).join('') + '</div></div></section>' +
    '<section class="bloc appel"><div class="l"><p class="appel-t ap">' + fr('On essaie <em>une fois&nbsp;?</em>') + '</p><div class="h-bt ap"><a class="bt plein" href="#rendez-vous">Écrire un message</a>' + (tel ? '<a class="bt" href="' + telLien + '">Appeler</a>' : '') + '</div></div></section>';

  /* ---------------- le rendez-vous ---------------- */
  var bonjour = 'Bonjour' + (prenom ? ' ' + prenom : '') + ',';
  function groupe(id, titre, L, multi) {
    return '<fieldset class="gr" id="' + id + '"><legend class="kick">' + e(titre) + '</legend><div class="gr-l">' + L.map(function (x, i) {
      return '<button type="button" data-v="' + e(x[0]) + '" aria-pressed="' + (!multi && i === 0 && id !== 'gAmene' ? 'true' : 'false') + '">' + e(x[1]) + '</button>';
    }).join('') + '</div></fieldset>';
  }
  var envoi = function (id) {
    return '<div class="envoi" id="' + id + '">' + (smsNum ? '<a class="bt plein" data-envoi="sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (smsNum ? '' : ' plein') + '" data-envoi="mail" href="#">Envoyer par mail</a>' : '') +
      (!smsNum && !mail ? '<button type="button" class="bt plein" data-envoi="copie">Copier le message</button>' : '') + (tel ? '<a class="bt" href="' + telLien + '">Appeler</a>' : '') + '</div>' +
      '<p class="envoi-n">' + fr('Le message s’ouvre sur votre téléphone : vous le relisez, vous l’envoyez.') + '</p>';
  };
  C['rendez-vous'] = teteP('Écrire à ' + e(qui), 'Un premier <em>message.</em>', fr('Touchez ce qui vous correspond, le message se remplit.')) +
    '<section class="bloc rdv"><div class="l r-g"><div class="r-choix">' +
    groupe('gAmene', 'Ce qui vous amène', T.amene.map(function (a) { return [a[0], a[1]]; }), true) +
    groupe('gOu', 'Où', MODES.map(function (m) { return [m, m === 'distance' && PK === 'eft' ? 'En visio' : T.modes[m].t]; })) +
    groupe('gQuand', 'Quand', T.moments) +
    groupe('gFois', 'C’est', [['premiere', 'Une première fois'], ['suite', 'Une suite']]) +
    '<label class="champ"><span class="kick">Votre prénom</span><input id="rPrenom" type="text" maxlength="40" autocomplete="given-name" placeholder="Votre prénom"></label>' +
    '<label class="champ"><span class="kick">Un mot, si vous voulez</span><textarea id="rMot" rows="3" maxlength="300" placeholder="Ce que vous aimeriez dire avant"></textarea></label></div>' +
    '<div class="r-carte"><div class="carte" id="carte"><p class="c-a">À ' + e(qui) + (tel ? ', ' + e(tel) : '') + '</p><p class="c-msg" id="cMsg"></p><span class="c-halo" aria-hidden="true"></span></div>' + envoi('rEnvoi') + '</div></div></section>';

  /* ---------------- qui ---------------- */
  var portrait = sienne();
  var faits = apropos.length ? apropos.map(function (a) { return '<li class="ap">' + e(a) + '</li>'; }).join('')
    : ['Ici, depuis quand ' + elle + ' pratique', 'Ici, ses formations', 'Ici, ce qu’' + elle + ' aime dans ce métier'].map(function (a) { return '<li class="ap">' + ici(e(a)) + '</li>'; }).join('');
  var lieuPh = PERSO.slice(persoPris, persoPris + 6);
  var portraitK = portrait || (fem ? tire(['praticien-06', 'praticien-01', 'praticien-02'], 1) : 'cabinet-03');
  var lieuxTxt = communes.length ? '<ul class="communes">' + communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') + '</ul>' : '<p>' + ici('Ici, votre adresse et les communes où vous vous déplacez') + '</p>';
  C.qui = teteP(e(metier), (personne && personne !== nom ? e(personne.split(/\s+/)[0]) + ' <em>' + e(personne.split(/\s+/).slice(1).join(' ')) + '</em>' : 'Qui vous <em>accueille.</em>'), '') +
    '<section class="bloc qui-b"><div class="l q-g"><div class="q-ph">' + img(portraitK, portrait ? 'Photo de ' + nom : '', '(max-width: 900px) 92vw, 40vw') + (portrait ? '' : '<span class="illu">photo d’illustration : ici, votre portrait</span>') + '</div>' +
    '<div class="q-txt">' + (mots ? '<blockquote class="mots ap">' + fr(e(mots)) + '</blockquote>' : '<div class="mots ap">' + ici('Ici, vos mots : votre parcours, pourquoi vous faites ce métier. Quelques lignes suffisent.') + '</div>') +
    '<ul class="faits">' + faits + '</ul></div></div></section>' +
    (lieuPh.length ? '<section class="bloc lieu"><div class="l"><p class="kick ap">Le lieu</p><div class="lieu-g n' + Math.min(lieuPh.length, 6) + '">' + lieuPh.map(function (p) { return '<div class="ap">' + img(p, 'Photo de ' + nom, '(max-width: 900px) 50vw, 30vw') + '</div>'; }).join('') + '</div></div></section>' : '') +
    '<section class="bloc tarifs"><div class="l t-g"><p class="gros ap">Les <em>tarifs</em></p><ul class="tl">' + (tarifs.length ? tarifs.map(function (t) { return '<li class="ap"><span class="t-n">' + e(t.titre || '') + '</span><span class="t-d">' + e(t.duree || '') + '</span><span class="t-p">' + e(t.prix || '') + '</span></li>'; }).join('')
      : [cap(PR.un.replace(/^(une?|le|la) /, '')), 'Une séance de suivi'].concat(MODES.indexOf('distance') >= 0 ? [PK === 'eft' ? 'En visio' : 'À distance'] : []).map(function (n) { return '<li class="ap"><span class="t-n">' + e(n) + '</span><span class="t-d">' + ici('durée') + '</span><span class="t-p">' + ici('prix') + '</span></li>'; }).join('')) + '</ul></div></section>' +
    '<section class="bloc venir"><div class="l"><p class="kick ap">Venir</p><p class="v-ville ap">' + e(ville || 'Votre ville') + '</p><div class="v-g"><div><p class="ap">' + e(F.rdv || 'Sur rendez-vous') + '.</p>' + lieuxTxt + '</div>' +
    '<div class="v-tel ap">' + (tel ? '<a class="v-num" href="' + telLien + '">' + e(tel) + '</a>' : ici('Ici, votre numéro')) + (mail ? '<a class="v-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</div></div></div></section>';

  /* ---------------- la page entière ---------------- */
  var apercu = F.apercu || ('Aperçu préparé pour ' + nom + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.');
  var credits = function () {
    var par = {}; Object.keys(utilisees).forEach(function (k) { var p = String(CREDIT[k] || '').replace(/[^\p{L}\p{N} .'’&-]/gu, '').replace(/\s+/g, ' ').trim(); if (p) par[p] = 1; });
    return Object.keys(par).sort().join(', ');
  };
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';
  var pied = '<footer class="pied"><div class="l"><p class="p-fin">À <em>bientôt.</em></p>' +
    '<div class="p-cols"><div><h3>Les pages</h3><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><h3>Et d’autres, si vous voulez</h3><ul>' + PR.plus.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul><p class="note">Ce site peut avoir autant de pages que vous le souhaitez.</p></div>' +
    '<div><h3>Contact</h3><p>' + (tel ? '<a href="' + telLien + '">' + e(tel) + '</a><br>' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a><br>' : '') + e(nom) + (ville ? ', ' + e(ville) : '') + '</p>' +
    '<p class="note">' + e(F.avertissement || 'Les accompagnements proposés relèvent du bien-être. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.') + '</p><p class="note" id="credits"></p></div></div>' +
    '<div class="p-bas"><p>' + e(apercu) + '</p><p><b>Cette maquette vous plaît&nbsp;? Répondez simplement au message.</b></p>' + KZ + '</div></div></footer>';

  document.body.innerHTML =
    /* 10/12 : la mention d apercu ne figure plus qu une fois, en bas de page */ '' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil">' + e(nom) + '</a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.slice(1).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (tel ? '<a class="t-tel" href="' + telLien + '">' + e(tel) + '</a>' : '') +
    '<button type="button" class="b-menu" id="bMenu" aria-expanded="false" aria-controls="menu">Menu</button></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><nav>' + PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--i:' + i + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    (tel ? '<a class="m-tel" href="' + telLien + '">' + e(tel) + '</a>' : '') + '<button type="button" class="m-ferme" id="mFerme">Fermer</button></div>' +
    '<main id="contenu">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p.id + '" id="p-' + p.id + '">' + C[p.id] + '</div>'; }).join('') + '</main>' + pied +
    '<div class="eclat" id="eclat" aria-hidden="true"></div><div class="voile" id="voile" aria-hidden="true"><span class="v-point"></span></div>';
  $('#credits').textContent = 'Photos d’illustration (Pexels) : ' + credits() + '.';

  /* ---------------- le nom ---------------- */
  var POL = { cormorant: ['"Cormorant Garamond"', 400, 'italic 400'], instrument: ['"Instrument Serif"', 400, 'italic 400'], spectral: ['"Spectral"', 200, 'italic 300'] }[POLICE] || ['serif', 400, 'italic 400'];
  var cv = document.createElement('canvas').getContext('2d');
  function largeur(t, it) { cv.font = (it ? POL[2] : 'normal ' + POL[1]) + ' 100px ' + POL[0] + ', serif'; return cv.measureText(t).width / 100; }
  var MOTS = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-&:;,.!?\/|+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);
  function decoupes(m, n) { if (n === 1) return [[m]]; var r = []; for (var i = 1; i <= m.length - n + 1; i++) decoupes(m.slice(i), n - 1).forEach(function (s) { r.push([m.slice(0, i)].concat(s)); }); return r; }
  function lettres(t, depart) {
    var i = depart || 0;
    return String(t).split(/(\s+)/).map(function (m) {
      if (/^\s+$/.test(m)) return ' ';
      if (!m) return '';
      return '<span class="w">' + Array.from(m).map(function (c) { return '<span class="lt" style="--i:' + (i++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
    }).join('');
  }
  var nomFait = '';
  function ajusterNom() {
    var el = $('#hNom'); if (!el) return;
    var W = el.clientWidth, vw = innerWidth, vh = innerHeight, mob = vw < 900;
    var Hm = mob ? vh * .22 : vh * (DISPO === 'a' ? .3 : DISPO === 'b' ? .32 : .4);
    var capT = mob ? vw * .2 : vw * (DISPO === 'c' ? .085 : .14);
    var best = null, nMax = Math.min(3, MOTS.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m, i) { return largeur(m.join(' '), n > 1 && i === n - 1); }));
      var t = Math.min(W / w * .97, Hm / (n * .95), capT);
      var sc = t * (n === 2 ? 1.04 : 1);
      if (!best || sc > best.sc) best = { l: l, t: t, sc: sc };
    });
    el.style.fontSize = Math.floor(best.t) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k !== nomFait) {
      var i0 = 0, n2 = best.l.length;
      el.innerHTML = best.l.map(function (m, i) { var t = m.join(' '), h = '<span class="ln' + (n2 > 1 && i === n2 - 1 ? ' it' : '') + '">' + lettres(t, i0) + '</span>'; i0 += Array.from(t).length; return h; }).join('');
      nomFait = k;
    }
    var plus = Math.max.apply(null, $$('.ln', el).map(function (l) { return l.scrollWidth; }));
    if (plus > W) el.style.fontSize = Math.floor(best.t * W / plus * .99) + 'px';
  }

  /* ---------------- le halo : posé entre les mains, sur la vraie photo ---------------- */
  function placerHalos(r) {
    $$('.halo', r || document).forEach(function (h) {
      var boite = h.parentNode, im = $('img', boite); if (!im || !im.naturalWidth) return;
      var W = boite.clientWidth, Hh = boite.clientHeight; if (!W) return;
      var px = +boite.getAttribute('data-px'), py = +boite.getAttribute('data-py');
      var s = Math.max(W / im.naturalWidth, Hh / im.naturalHeight), dw = im.naturalWidth * s, dh = im.naturalHeight * s;
      var x = (W - dw) * px + dw * +h.getAttribute('data-hx'), y = (Hh - dh) * py + dh * +h.getAttribute('data-hy');
      h.style.left = (x / W * 100).toFixed(2) + '%'; h.style.top = (y / Hh * 100).toFixed(2) + '%';
      h.style.setProperty('--d', Math.round(Math.min(W, Hh) * .62) + 'px');
    });
  }
  $$('.ph img').forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { placerHalos(im.parentNode.parentNode); }); });

  /* ---------------- défilement doux ---------------- */
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.35, smoothWheel: true, wheelMultiplier: .85, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ---------------- apparitions : la photo sort de la lumière ---------------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .08 }) : null;
  function observer(r) { $$('.ap, .ph, .rs-ph, .ou-ph, .q-ph, .carte', r || document).forEach(function (el) { if (el.classList.contains('vu')) return; if (io) io.observe(el); else el.classList.add('vu'); }); }

  /* ---------------- mesures en cache : mots qui s'allument, séance à l'horizontale, sensations ---------------- */
  var vh = innerHeight, vw = innerWidth, M = {};
  function haut(el) { var y = 0; while (el) { y += el.offsetTop; el = el.offsetParent; } return y; }
  function mesurer() {
    vh = innerHeight; vw = innerWidth;
    var lt = $('.page.active #lentT');
    M.lent = lt ? { top: haut(lt), h: lt.offsetHeight, mots: $$('.mot', lt) } : null;
    var tp = $('.page.active #temps'), rail = $('#rail');
    if (tp && rail) {
      rail.style.transform = '';
      var long = vw >= 900 && !calme;
      tp.classList.toggle('long', long);
      var dx = Math.max(0, rail.scrollWidth - rail.clientWidth);
      tp.style.height = long ? (vh + dx * 1.05) + 'px' : '';
      M.temps = long ? { top: haut(tp), dx: dx, h: vh + dx * 1.05 } : null;
    } else M.temps = null;
    var rs = $('.page.active #rsL');
    M.rs = rs ? { li: $$('li', rs).map(function (l) { return haut(l) + l.offsetHeight / 2; }) } : null;
    placerHalos($('.page.active'));
    defiler(scrollY, true);
  }
  var rsI = -1;
  function defiler(y, force) {
    if (M.lent) {
      var p = borne((y + vh * .82 - M.lent.top) / (M.lent.h + vh * .35), 0, 1), n = Math.round(p * M.lent.mots.length);
      if (force || n !== M.lent.n) { M.lent.n = n; M.lent.mots.forEach(function (m, i) { m.classList.toggle('on', i < n); }); }
    }
    if (M.temps) {
      var q = borne((y - M.temps.top) / (M.temps.h - vh), 0, 1);
      $('#rail').style.transform = 'translate3d(' + (-q * M.temps.dx).toFixed(1) + 'px,0,0)';
    }
    if (M.rs) {
      var c = y + vh * .55, k = 0;
      for (var i = 0; i < M.rs.li.length; i++) if (M.rs.li[i] < c) k = i;
      if (k !== rsI || force) {
        rsI = k;
        $$('#rsL li').forEach(function (l, i) { l.classList.toggle('on', i === k); });
        $$('#rsPh span').forEach(function (s, i) { s.classList.toggle('on', i === k); });
      }
    }
  }

  var derY = -1, tete = $('#tete');
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = scrollY;
    if (y !== derY) { derY = y; defiler(y); tete.classList.toggle('bas', y > 40); }
    requestAnimationFrame(boucle);
  }

  /* ---------------- où : cabinet, chez vous, à distance ---------------- */
  $$('.ou-l button').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = b.getAttribute('data-ou');
      $$('.ou-l button').forEach(function (x) { x.setAttribute('aria-selected', String(x === b)); });
      $$('#ouPh span[data-ou]').forEach(function (s) { s.classList.toggle('on', s.getAttribute('data-ou') === m); });
      var g = $('#gOu button[data-v="' + m + '"]'); if (g) choisir(g);
    });
  });

  /* ---------------- pages, et la lumière qui s'ouvre pour passer de l'une à l'autre ---------------- */
  var IDS = PAGES.map(function (p) { return p.id; });
  var active = null, enPassage = false, attente = null, clicX = .5, clicY = .5;
  function lireHash() { return (location.hash || '#accueil').slice(1); }
  function cible(h) { if (h === 'rdv' || h === 'contact') h = 'rendez-vous'; if (h === 'cabinet' || h === 'ou' || h === 'questions') h = h === 'cabinet' ? 'qui' : 'seance'; return IDS.indexOf(h) >= 0 ? [h, null] : (document.getElementById(h) && document.getElementById(h).closest('.page') ? [document.getElementById(h).closest('.page').getAttribute('data-page'), h] : ['accueil', null]); }
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { var ok = a.getAttribute('data-lien') === id; a.classList.toggle('ici-l', ok); if (ok) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    active = id; H.setAttribute('data-active', id);
    enHaut();
    var pg = $('.page.active');
    $$('.ap, .ph, .rs-ph, .ou-ph, .q-ph, .carte', pg).forEach(function (el) { el.classList.remove('vu'); });
    setTimeout(function () { observer(pg); observer($('.pied')); mesurer(); if (lenis) lenis.resize(); }, 30);
  }
  var eclat = $('#eclat');
  function tween(d, f, fin) { var t0 = performance.now(); (function pas(n) { var t = Math.min(1, (n - t0) / d); f(t); if (t < 1) requestAnimationFrame(pas); else if (fin) fin(); })(t0); }
  function aller(id) {
    if (!active || calme) { montrer(id); return; }
    if (enPassage) { attente = id; return; }
    enPassage = true; if (lenis) lenis.stop();
    var R = Math.hypot(Math.max(clicX, 1 - clicX) * vw, Math.max(clicY, 1 - clicY) * vh) * 1.15;
    eclat.style.setProperty('--x', (clicX * 100) + '%'); eclat.style.setProperty('--y', (clicY * 100) + '%');
    eclat.style.opacity = 1; eclat.classList.add('on');
    tween(900 * TK, function (t) { var k = t * t * (3 - 2 * t); eclat.style.setProperty('--r', (k * R) + 'px'); }, function () {
      montrer(id);
      setTimeout(function () {
        tween(900 * TK, function (t) { eclat.style.opacity = (1 - t * t * (3 - 2 * t)).toFixed(3); }, function () { eclat.classList.remove('on'); eclat.style.setProperty('--r', '0px'); enPassage = false; if (lenis) lenis.start();
          if (attente && attente !== active) { var a = attente; attente = null; aller(a); } else attente = null; });
      }, 120 * TK);
    });
  }
  document.addEventListener('pointerdown', function (ev) { clicX = ev.clientX / vw; clicY = ev.clientY / vh; }, true);
  window.addEventListener('hashchange', function () {
    var c = cible(lireHash()); fermerMenu();
    if (c[0] === active) { if (c[1]) { var a = document.getElementById(c[1]); if (a && lenis) lenis.scrollTo(a, { offset: -100, duration: 1.4 }); else if (a) a.scrollIntoView(); } return; }
    aller(c[0]);
  });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var h = a.getAttribute('href').slice(1);
    if (h === active) { ev.preventDefault(); fermerMenu(); if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); }
  });
  var menu = $('#menu'), bMenu = $('#bMenu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false'); if (lenis && !enPassage) lenis.start(); }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#mFerme').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- le rendez-vous : le message s'écrit sur la carte ---------------- */
  function choisir(b) {
    var g = b.closest('.gr'), multi = g.id === 'gAmene';
    if (multi) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    else $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    ecrire();
  }
  $$('.gr button').forEach(function (b) { b.addEventListener('click', function () { choisir(b); }); });
  function pris(id) { return $$('#' + id + ' button[aria-pressed="true"]').map(function (b) { return b.getAttribute('data-v'); }); }
  function liste(t) { return t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : (t[0] || ''); }
  function message() {
    var am = pris('gAmene'), ou = pris('gOu')[0], qd = pris('gQuand')[0], fois = pris('gFois')[0];
    var t = bonjour + ' ' + (fois === 'suite' ? 'je voudrais reprendre rendez-vous pour ' : 'je voudrais prendre rendez-vous pour ') + PR.un;
    if (ou) t += ' ' + (ou === 'distance' && PK === 'eft' ? 'en visio' : T.modes[ou].mot);
    t += fois === 'suite' ? '.' : ', ce serait une première fois.';
    var pr = T.amene.filter(function (a) { return am.indexOf(a[0]) >= 0 && a[2]; });
    var etats = pr.filter(function (a) { return a[3]; }).map(function (a) { return a[2]; }), autres = pr.filter(function (a) { return !a[3]; }).map(function (a) { return a[2]; });
    if (etats.length) t += ' ' + cap(liste(etats)) + ' en ce moment.';
    autres.forEach(function (x) { t += ' ' + cap(x) + '.'; });
    if (qd) t += ' ' + cap(T.moments.filter(function (m) { return m[0] === qd; })[0][1].toLowerCase()) + (qd === 'souple' ? ', je m’adapte.' : ', si possible.');
    var m = ($('#rMot').value || '').trim(); if (m) t += ' ' + m.replace(/([^.!?])$/, '$1.');
    t += ' Pouvez-vous me dire vos disponibilités et votre tarif ? Merci !';
    var p = ($('#rPrenom').value || '').trim(); if (p) t += ' ' + p;
    return t;
  }
  var cMsg = $('#cMsg'), avant = '';
  function ecrire() {
    var t = message();
    if (t === avant) return;
    var commun = 0; while (commun < t.length && t[commun] === avant[commun]) commun++;
    avant = t;
    cMsg.innerHTML = e(t.slice(0, commun)) + '<span class="neuf">' + e(t.slice(commun)) + '</span>';
  }
  $('#rPrenom').addEventListener('input', ecrire);
  $('#rMot').addEventListener('input', ecrire);

  /* ---------------- l'envoi : depuis le téléphone du visiteur ---------------- */
  $('#rEnvoi').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-envoi]'); if (!b) return;
    var t = message(), k = b.getAttribute('data-envoi');
    if (k === 'sms') { ev.preventDefault(); location.href = 'sms:' + smsNum + (/iP(hone|ad|od)/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(t); }
    else if (k === 'mail') { ev.preventDefault(); location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(t); }
    else if (k === 'copie') { try { navigator.clipboard.writeText(t); b.textContent = 'Message copié'; } catch (x) { b.textContent = 'Copie impossible'; } }
  });

  /* ---------------- l'ouverture : la lumière s'allume ---------------- */
  var voile = $('#voile');
  function ouvrir() {
    var hImg = $('#hero img');
    var attendre = [document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()];
    if (hImg && !hImg.complete) attendre.push(new Promise(function (ok) { hImg.addEventListener('load', ok); hImg.addEventListener('error', ok); }));
    var parti = false, t0 = performance.now();
    function go() {
      if (parti) return; parti = true;
      ajusterNom(); placerHalos($('#hero'));
      var R = Math.hypot(vw, vh) * .75;
      voile.classList.add('part');
      tween(1700 * TK, function (t) { var k = 1 - Math.pow(1 - t, 3); voile.style.setProperty('--r', (k * R) + 'px'); if (t > .25) H.classList.add('ouvert'); }, function () { voile.classList.add('fini'); H.classList.remove('ouverture'); if (lenis) lenis.start(); });
    }
    if (lenis) lenis.stop();
    Promise.all(attendre).then(function () { setTimeout(go, Math.max(300, 900 * TK - (performance.now() - t0))); });
    setTimeout(go, 2600);
  }

  /* ---------------- départ ---------------- */
  ajusterNom(); ecrire();
  var c0 = cible(lireHash());
  montrer(c0[0]);
  if (H.classList.contains('ouverture') && c0[0] === 'accueil') ouvrir();
  else { H.classList.remove('ouverture'); H.classList.add('ouvert'); voile.classList.add('fini'); }
  if (c0[1]) setTimeout(function () { var a = document.getElementById(c0[1]); if (a) { if (lenis) lenis.scrollTo(a, { offset: -100, immediate: true }); else a.scrollIntoView(); } }, 250);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterNom(); mesurer(); if (lenis) lenis.resize(); });
  var tRes = 0;
  window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { ajusterNom(); mesurer(); if (lenis) lenis.resize(); }, 160); });
  window.addEventListener('load', function () { mesurer(); });
  requestAnimationFrame(boucle);
  if (/[?&]essai/.test(Q)) window.__lumiere = { PK: PK, DISPO: DISPO, MODES: MODES, aller: aller, msg: message, mesurer: mesurer, M: M };
})();

/* ===== passe 10/12 ===== */
/* 10/12 : les questions s'ouvrent et se ferment en douceur (la hauteur glisse), sauf avec ?calme=1 */
(function () {
  if (/[?&]calme=1/.test(location.search)) return;
  document.addEventListener('click', function (ev) {
    var s = ev.target && ev.target.closest ? ev.target.closest('summary') : null;
    var d = s && s.parentNode;
    if (!d || d.tagName !== 'DETAILS' || !d.animate) return;
    ev.preventDefault();
    if (d.getAttribute('data-glisse')) return;
    d.setAttribute('data-glisse', '1');
    var cs = getComputedStyle(d), ouvrir = !d.open, h0 = d.offsetHeight;
    var bords = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0) + (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    d.style.overflow = 'hidden';
    if (ouvrir) d.open = true;
    var h1 = ouvrir ? d.offsetHeight : s.offsetHeight + bords;
    var a = d.animate({ height: [h0 + 'px', h1 + 'px'] }, { duration: ouvrir ? 560 : 440, easing: 'cubic-bezier(.22,.7,.2,1)' });
    Array.prototype.forEach.call(d.children, function (c) {
      if (c !== s && c.animate) c.animate(ouvrir ? { opacity: [0, 1], transform: ['translateY(-6px)', 'none'] } : { opacity: [1, 0] }, { duration: ouvrir ? 560 : 300, easing: 'ease', fill: 'none' });
    });
    a.onfinish = function () { if (!ouvrir) d.open = false; d.style.overflow = ''; d.removeAttribute('data-glisse'); };
  });
})();

/* 10/12 : pas de « ? » ni de « : » seul en début de ligne (espace insécable, aussi dans les textes écrits à la volée) */
(function () {
  var re = / ([?!:;\u00bb])/g, re2 = /\u00ab /g;
  function fixe(racine) {
    var tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = tw.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
      var v = n.nodeValue;
      if (re.test(v) || re2.test(v)) { re.lastIndex = 0; re2.lastIndex = 0; n.nodeValue = v.replace(re, '\u00a0$1').replace(re2, '\u00ab\u00a0'); }
      re.lastIndex = 0; re2.lastIndex = 0;
    }
  }
  function go() {
    fixe(document.body);
    var t = 0;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { fixe(document.body); }, 60); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
