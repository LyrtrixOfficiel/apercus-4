/* Famille « sophrologues, DA L'affiche » (09/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py), de window.AFFICHE_TEXTES (affiche-textes.js) et de window.AFFICHE_PHOTOS (photos/catalogue.js).
   Graphisme suisse : une grille stricte de 12 colonnes, une grotesque variable énorme, des aplats francs qui découpent
   l'écran, des photos en bichromie. Chaque rubrique est une autre affiche du même festival. Le souffle est porté par la
   typographie : les mots s'élargissent et s'épaississent à l'inspiration (5 s), se resserrent à l'expiration (5 s).
   Moments de jeu : l'exercice de respiration (cohérence cardiaque ou 4-7-8), « Ce qui vous amène » qui recompose
   l'affiche et la demande, le nombre de séances habituel (variable). La demande part par SMS ou mail du visiteur.
   Ne lit jamais le réglage « mouvements réduits » : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture,
   ?ouverture=0.5 fige le chargement (1 à 2 : la transition). Essais : ?palette= ?polices= ?dispo=a|b|c */
(function () {
  'use strict';
  var F = window.FICHE || {}, T = window.AFFICHE_TEXTES || { pratiques: {}, motifs: [] }, CAT = window.AFFICHE_PHOTOS || {};
  var H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  var calme = H.classList.contains('calme');

  /* ---------------- forçages d'essai ---------------- */
  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  var POL = H.getAttribute('data-polices') || 'archivo';
  var SLUG = F.slug || F.dossier || 'exemple';
  function fnv(s) { var h = 0x811c9dc5; s = unescape(encodeURIComponent(s)); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var GRAINE = fnv(SLUG);
  var hasard = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(GRAINE);
  function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* ---------------- les axes des polices variables : repos (vo), inspiration (vi), tout serré (lo) ---------------- */
  var AXES = {
    archivo: { ax: ['wdth', 'wght'], lo: [62, 200], vo: [100, 800], vi: [116, 900], ro: [62, 300], ri: [125, 900], rot: [70, 560], rit: [108, 900] },
    bricolage: { ax: ['wdth', 'wght', 'opsz'], lo: [75, 200, 96], vo: [88, 760, 96], vi: [100, 800, 96], ro: [75, 200, 96], ri: [100, 800, 96], rot: [75, 420, 96], rit: [100, 800, 96] },
    neo: { ax: ['wght'], lo: [100], vo: [760], vi: [900], ro: [100], ri: [900], rot: [300], rit: [900] }
  }[POL] || null;
  function fvs(v) { return AXES ? AXES.ax.map(function (a, i) { return "'" + a + "' " + Math.round(v[i] * 10) / 10; }).join(', ') : 'normal'; }
  function mix(a, b, t) { return a.map(function (x, i) { return x + (b[i] - x) * t; }); }
  (function () {
    var s = document.createElement('style');
    s.textContent = ':root{--vlo:' + fvs(AXES.lo) + ';--vo:' + fvs(AXES.vo) + ';--vi:' + fvs(AXES.vi) + ';--ro:' + fvs(AXES.ro) + ';--ri:' + fvs(AXES.ri) + '}' +
      (AXES.rot ? '@media (max-width:899px){:root{--ro:' + fvs(AXES.rot) + ';--ri:' + fvs(AXES.rit) + '}}' : '');
    document.head.appendChild(s);
  })();

  /* ---------------- qui, quoi, où ---------------- */
  var nom = (F.nom || F.personne || 'Votre cabinet').trim();
  var personne = (F.personne || '').trim();
  var enseigne = !!personne && personne !== nom;
  var prenom = (F.prenom || (personne ? personne.split(/\s+/)[0] : '') || '').trim();
  var ville = F.ville || '';
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var metier = (function () {
    var a = (F.accroche || '').trim(), m = F.metier || 'Praticien bien-être';
    if (a && !F.accrocheSienne) { var i = a.indexOf(' à '); if (i > 2 && i < 60) m = a.slice(0, i); }
    if (F.sexe === 'F') m = m.replace(/^Praticien\b(?!ne)/, 'Praticienne');
    return m;
  })();
  function detecter(t) {
    t = (t || '').toLowerCase();
    var R = [[/sophro/, 'sophrologie'], [/hypno/, 'hypnose'], [/kin[ée]sio/, 'kinesiologie'], [/\bpnl\b|neuro[- ]?linguisti/, 'pnl'],
      [/\beft\b|tapping|lib[ée]ration [ée]motionnelle/, 'eft'], [/relax|m[ée]ditation|pleine conscience|yoga nidra/, 'relaxation']];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(t)) return R[i][1];
    return '';
  }
  var PRAT = F.pratique && T.pratiques[F.pratique] ? F.pratique : (detecter(metier) || detecter(F.metier) || detecter(nom) || 'bienetre');
  var P = T.pratiques[PRAT] || T.pratiques.bienetre;
  var ACCROCHES = {
    sophrologie: 'Respirer, relâcher, reprendre la main : des exercices simples pour mieux vivre ce qui vous pèse.',
    hypnose: 'Le sommeil, le stress, le tabac, la confiance : s’appuyer sur ses propres ressources, en douceur.',
    kinesiologie: 'Repérer ce qui crée du stress et retrouver l’équilibre, en douceur, à votre rythme.',
    pnl: 'Faire bouger ce qui bloque, avec vos mots et des exercices concrets.',
    relaxation: 'Apprendre à relâcher le corps pour apaiser l’esprit, et repartir avec des gestes simples.',
    eft: 'Mettre des mots sur ce qui pèse, du bout des doigts, et apprendre à le refaire seul.',
    bienetre: 'Un temps pour souffler, comprendre ce qui pèse et retrouver des appuis.'
  };
  var accroche = F.accrocheSienne && F.accroche ? F.accroche : ACCROCHES[PRAT];
  var telAff = F.mobile || F.tel || '';
  var telNum = (telAff || '').replace(/[^\d+]/g, '');
  var telLien = F.telLien ? String(F.telLien).replace(/^tel:/, '') : (telNum ? (telNum.charAt(0) === '0' ? '+33' + telNum.slice(1) : telNum) : '');
  var smsOk = /^(\+33|0)[67]/.test(telNum) || /^\+33[67]/.test(telLien);
  var mail = F.mail || F.email || '';
  var mots = (F.approche && F.approche[0]) || F.description || '';
  var apropos = (F.apropos || []).filter(Boolean).slice(0, 3);
  var communes = (F.communes || []).filter(Boolean);
  var rdvTxt = F.rdv || 'Sur rendez-vous';
  var avert = F.avertissement || 'Les accompagnements proposés relèvent du bien-être. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.';
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&+]+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

  /* ---------------- les photos : celles du praticien d'abord, puis les photos d'illustration ---------------- */
  var PERSO = (F.photos || []).slice(), persoPris = 0;
  var credits = {};
  var POOL = {};
  Object.keys(CAT).forEach(function (c) { POOL[c] = melange(CAT[c]); });
  var curseur = {};
  function photo(cat) {
    var l = POOL[cat] || POOL.respire || []; if (!l.length) return null;
    curseur[cat] = (curseur[cat] || 0) + 1;
    var p = l[(curseur[cat] - 1) % l.length]; credits[p[1]] = 1; return p[0];
  }
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  var ALT = { respire: 'Une personne qui respire calmement', sommeil: 'Une personne endormie', stress: 'Une pause au travail', confiance: 'Une personne confiante',
    examens: 'Un élève qui révise', tabac: 'De l’air frais', evenement: 'Avant un grand moment', cabinet: 'Un lieu calme pour une séance', mains: 'Des mains posées', nature: 'Un paysage calme' };
  /* une photo en bichromie : d = 1, 2 ou 3 (le couple de couleurs de la palette) ; k = clé de photo d'illustration ou chemin d'une photo du praticien */
  function duo(k, cls, d, tailles, charge) {
    if (!k) return '';
    var perso = /[\/.]/.test(k);
    var src = perso ? k : '../_commun/photos/' + k;
    var alt = perso ? 'Photo de ' + nom : (ALT[k.replace(/-\d+$/, '')] || '');
    var img = perso ? '<img src="' + e(src) + '" alt="' + e(alt) + '" loading="' + (charge || 'lazy') + '" decoding="async">'
      : '<img src="' + e(src) + '.webp" srcset="' + e(src) + '-800.webp 800w, ' + e(src) + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 40vw') + '" alt="' + e(alt) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    return '<figure class="duo d' + (d || 1) + ' ' + (cls || '') + (perso ? ' perso' : '') + '">' + img + (perso ? '' : '<figcaption>photo d’illustration</figcaption>') + '</figure>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', c: 1 },
    { id: 'motifs', nom: 'Ce qui vous amène', court: 'Ce qui vous amène', c: 2 },
    { id: 'seance', nom: 'La séance', c: 3 },
    { id: 'respirer', nom: 'Respirer', c: 1 },
    { id: 'rdv', nom: 'Rendez-vous', c: 2 }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  var MOTIFS = T.motifs;
  function motifDe(k) { for (var i = 0; i < MOTIFS.length; i++) if (MOTIFS[i].k === k) return MOTIFS[i]; return MOTIFS[0]; }
  function seances(k) { return (P.seances && (P.seances[k] || P.seances.def)) || [3, 8]; }
  function outil(t) { return t.replace('{outil}', P.outil); }

  /* un grand titre dont les mots montent un à un dans leur ligne */
  function gt(txt, tag, cls) { return '<' + (tag || 'h2') + ' class="gt ' + (cls || '') + '">' + txt + '</' + (tag || 'h2') + '>'; }
  function sur(t) { return '<p class="sur">' + t + '</p>'; }
  function cases(n) { var a = seances(n), h = ''; for (var i = 0; i < 12; i++) h += '<i class="' + (i < a[0] ? 'plein' : i < a[1] ? 'peut' : 'vide') + '" style="--i:' + i + '"></i>'; return h; }

  /* ================= l'en-tête, le menu, le voile ================= */
  var liensNav = PAGES.slice(1, 4).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + p.nom + '</a>'; }).join('');
  var metierCourt = metier + (ville ? ', ' + ville : '');
  var html = '';
  html += '<div class="apercu"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' + KZ + '</div>';
  html += '<header class="tete" id="tete"><a class="t-logo" href="#accueil" data-lien="accueil"><b>' + e(nom) + '</b><small>' + e(metierCourt) + '</small></a>' +
    '<nav class="t-nav" aria-label="Pages">' + liensNav + '</nav><a class="t-rdv" href="#rdv" data-lien="rdv">Rendez-vous</a>' +
    '<button class="t-menu" id="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>';
  html += '<div class="menu" id="menu" aria-hidden="true"><div class="m-haut"><b>' + e(nom) + '</b><button type="button" id="fermer">Fermer</button></div><nav aria-label="Pages">' +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--i:' + i + '" data-c="' + p.c + '"><span>' + p.nom + '</span></a>'; }).join('') +
    '</nav>' + (telAff ? '<a class="m-tel" href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '') + '</div>';
  html += '<div class="voile" id="voile" aria-hidden="true"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i><i style="--i:5"></i><b class="v-mot"></b></div>';

  /* ================= ACCUEIL ================= */
  var phHeros = sienne() || photo(DISPO === 'c' ? 'mains' : DISPO === 'b' ? 'nature' : 'cabinet');
  var A = '';
  A += '<section class="affiche" id="heros"><div class="h-g">' +
    '<i class="ap ap1"></i><i class="ap ap2"></i><i class="ap ap3"></i>' +
    duo(phHeros, 'h-ph', DISPO === 'c' ? 2 : 1, '(max-width: 900px) 100vw, 34vw', 'eager') +
    '<div class="h-nomb"><h1 class="nom respire" id="nom" aria-label="' + e(nom) + '">' + e(nom) + '</h1></div>' +
    '<div class="h-txt"><p class="h-met"><b>' + e(metier) + '</b> <span class="nw">' + e(aVille) + '</span></p><p class="h-acc">' + e(accroche) + '</p>' +
    '<div class="h-bts"><a class="bt plein" href="#rdv">Prendre rendez-vous</a>' + (telAff ? '<a class="bt" href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '') + '</div></div>' +
    '<a class="h-souffle' + (DISPO === 'c' ? ' x' : '') + '" href="#respirer" aria-label="Respirer une minute"><i></i><span class="in">Inspirez</span><span class="out">Soufflez</span></a>' +
    '</div></section>';

  // ce qui vous amène, en grands mots
  var COULS = melange([1, 2, 3]);
  A += '<section class="s-amene">' + '<div class="am-tete">' + sur('Ce qui vous amène') + gt('On vient souvent pour', 'h2') + '</div><ol class="am-liste">' +
    MOTIFS.map(function (m, i) { return '<li class="rv" style="--c:' + [0, 3, 1, 4, 2, 5][i] + ';--k:var(--c' + COULS[i % 3] + ');--kt:var(--c' + COULS[i % 3] + 't);--rx:' + (i % 2 ? '18vw' : '-18vw') + '"><a href="#motifs" data-motif="' + m.k + '"><span class="am-mot">' + e(m.le) + '</span><span class="am-dit">' + e(m.dit) + '</span></a></li>'; }).join('') +
    '</ol><p class="am-pied rv">Et pour tout ce qui pèse un peu trop. <a href="#motifs">Voir ce qui vous amène</a></p></section>';

  // respirez : le mot respire
  A += '<section class="s-respirez" data-c="1"><div class="rz-haut">' + sur('Une minute, maintenant') + '</div>' +
    '<p class="rz-mot respire-r" aria-hidden="true">Respirez.</p>' +
    '<div class="rz-bas"><p class="rv">Cinq secondes pour inspirer, cinq pour souffler. C’est le rythme de la cohérence cardiaque : six respirations par minute, à faire partout.</p><a class="bt inv rv" href="#respirer">Essayer une minute</a></div>' +
    '<i class="rz-bloc"></i></section>';

  // la séance, en bref
  var sDef = seances('def');
  A += '<section class="s-bref"><div class="br-g">' +
    '<div class="br-txt">' + sur('La séance') + gt(P.quoi, 'h2') + '<p class="gros rv">' + e(P.def) + '</p><a class="lien rv" href="#seance">Comment se passe ' + e(P.une) + '</a></div>' +
    duo(photo('cabinet'), 'br-ph rv', 2) +
    '<div class="br-n rv"><p class="sur">Combien de séances ?</p><p class="nb"><small>souvent</small><b>' + sDef[0] + '</b><span>à</span><b>' + sDef[1] + '</b></p><div class="cases">' + cases('def') + '</div><p>Chaque personne avance à son rythme : on en parle à la fin du premier rendez-vous.</p></div>' +
    '</div></section>';

  // qui vous reçoit
  var phQui = sienne();
  var quiNom = enseigne ? personne : (personne || nom);
  A += '<section class="s-qui"><div class="qu-g">' +
    '<div class="qu-tete">' + sur('Qui vous reçoit') + gt(e(quiNom), 'h2', 'qu-nom') + '<p class="qu-met">' + e(metier) + (aVille ? ' ' + e(aVille) : '') + '</p></div>' +
    (phQui ? duo(phQui, 'qu-ph rv', 3) : '<div class="qu-ph qu-vide rv"><span>Ici, votre photo</span><small>Un portrait, le cabinet, un détail : ce que vous voulez montrer.</small></div>') +
    '<blockquote class="qu-mots rv">' + (mots ? '<p>« ' + e(mots) + ' »</p>' : '<p>' + ici('Ici, vos mots : pourquoi ce métier, votre façon d’accompagner. Quelques lignes suffisent.') + '</p>') + '</blockquote>' +
    '<ul class="qu-faits">' + (apropos.length ? apropos : ['Ici, depuis quand vous exercez', 'Ici, vos formations', 'Ici, ce qui vous ressemble']).map(function (x, i) {
      return '<li class="rv" style="--d:' + (i * .08) + 's">' + (apropos.length ? e(x) : ici(x)) + '</li>'; }).join('') + '</ul>' +
    '</div>';
  // les photos du praticien, s'il en a d'autres
  var reste = PERSO.slice(persoPris);
  if (reste.length) {
    var n = Math.min(reste.length, 9);
    A += '<div class="qu-lieu" data-n="' + n + '">' + reste.slice(0, n).map(function (k, i) { return duo(k, 'rv', (i % 3) + 1); }).join('') + '</div>' +
      (reste.length > 9 ? '<p class="qu-plus">et ' + (reste.length - 9) + ' autres photos</p>' : '');
  }
  A += '</section>';

  // l'appel
  A += '<section class="s-appel" data-c="2"><div class="ap-g">' + sur('Rendez-vous') +
    (telAff ? '<a class="ap-tel" href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '<p class="ap-tel">' + ici('Ici, votre numéro') + '</p>') +
    '<p class="ap-dit rv">' + e(rdvTxt) + (aVille ? ', ' + e(aVille) : '') + '. Ou composez votre demande en trente secondes : elle part de votre téléphone.</p>' +
    '<a class="bt plein-enc rv" href="#rdv">Écrire ma demande</a></div></section>';

  /* ================= CE QUI VOUS AMÈNE ================= */
  var M = '';
  M += '<section class="tp" data-c="2"><div class="tp-g">' + sur('Ce qui vous amène') + '<p class="tp-mot respire-r">Pourquoi ?</p>' +
    '<p class="tp-dit">Choisissez ce qui vous amène : l’affiche se recompose, et votre demande de rendez-vous aussi.</p></div></section>';
  M += '<section class="mo"><div class="mo-choix" role="group" aria-label="Ce qui vous amène">' +
    MOTIFS.map(function (m, i) { return '<button type="button" data-m="' + m.k + '" aria-pressed="' + (i === 0) + '" style="--k:var(--c' + COULS[i % 3] + ');--kt:var(--c' + COULS[i % 3] + 't)">' + e(m.mot) + '</button>'; }).join('') + '</div>' +
    '<div class="mo-scene" id="scene" data-m="' + MOTIFS[0].k + '">' +
    '<i class="ms ms1"></i><i class="ms ms2"></i><i class="ms ms3"></i>' +
    '<div class="ms-ph"></div>' +
    '<p class="ms-mot" aria-live="polite"></p>' +
    '<div class="ms-txt"><p class="ms-titre"></p><p class="ms-p"></p><a class="bt plein ms-go" href="#rdv">C’est ce qui m’amène</a></div>' +
    '<div class="ms-n"><p class="sur">Combien de séances ?</p><p class="nb"><small>souvent</small><b class="n0"></b><span>à</span><b class="n1"></b></p><div class="cases"></div><p class="ms-rythme"></p></div>' +
    '</div></section>';
  M += '<section class="mo-autre"><div class="ma-g">' + gt('Rien de tout ça ?', 'h2') + '<p class="gros rv">Chaque histoire est différente. Dites-le avec vos mots dans la demande : ' + e(prenom || nom) + ' vous répond et vous dit si un accompagnement peut vous aider.</p><a class="bt plein rv" href="#rdv">Écrire avec mes mots</a></div></section>';

  /* ================= LA SÉANCE ================= */
  var S = '';
  S += '<section class="tp" data-c="3"><div class="tp-g">' + sur(e(P.une.replace(/^une /, 'Une '))) + '<p class="tp-mot respire-r">La séance.</p>' +
    '<p class="tp-dit">Ce qui se passe, dans l’ordre, et ce que vous emportez en repartant.</p></div></section>';
  S += '<section class="se-def"><div class="sd-g">' + gt(e(P.quoi), 'h2') + '<p class="gros rv">' + e(P.def) + '</p><p class="rv">' + e(P.def2) + '</p>' +
    duo(photo(PRAT === 'relaxation' || PRAT === 'sophrologie' ? 'cabinet' : 'mains'), 'sd-ph rv', 1) + '<i class="sd-ap"></i></div></section>';
  S += '<section class="se-der">' + P.deroule.map(function (d, i) {
    return '<div class="band" data-c="' + ['1', '0', '2', '3'][i % 4] + '" data-s="' + (i % 2) + '"><h3 class="b-v rv" style="--rx:' + (i % 2 ? '30vw' : '-30vw') + '">' + e(d[0]) + '</h3><p class="b-t rv">' + e(d[1]) + '</p></div>';
  }).join('') + '</section>';
  S += '<section class="se-n"><div class="sn-g">' + sur('Combien de séances ?') + '<p class="sn-nb respire-r"><b>' + sDef[0] + '</b> à <b>' + sDef[1] + '</b></p>' +
    '<div class="cases grandes">' + cases('def') + '</div>' +
    '<p class="gros rv">Souvent entre ' + sDef[0] + ' et ' + sDef[1] + ' séances, ' + e(P.rythme) + '. C’est une moyenne, pas une règle : certains en font moins, d’autres plus.</p>' +
    '<p class="rv">On fait le point ensemble à la fin du premier rendez-vous, puis régulièrement. Vous restez libre d’arrêter quand vous voulez.</p></div></section>';
  var TAR = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  S += '<section class="se-tarifs"><div class="st-g">' + gt('Les tarifs', 'h2') + '<ul class="st-liste">' +
    (TAR.length ? TAR.map(function (t) { return '<li class="rv"><b>' + e(t.titre || '') + '</b><span>' + e(t.duree || '') + '</span><em>' + e(t.prix || '') + '</em></li>'; }).join('')
      : [['La première séance', 'Ici, sa durée', 'Ici, son prix'], ['Les séances suivantes', 'Ici, leur durée', 'Ici, leur prix'], ['À distance ou en groupe', 'Si vous le proposez', 'Ici, le prix']].map(function (t) {
        return '<li class="rv"><b>' + t[0] + '</b><span>' + ici(t[1]) + '</span><em>' + ici(t[2]) + '</em></li>'; }).join('')) +
    '</ul><p class="st-pied rv">' + (F.paiementListe ? e(F.paiementListe) : ici('Ici, les moyens de paiement, et si votre mutuelle peut participer.')) + '</p></div></section>';
  S += '<section class="se-q"><div class="sq-g">' + gt('Les questions qu’on se pose', 'h2') + '<div class="sq-liste">' +
    P.questions.map(function (q) { return '<details class="rv"><summary><span>' + e(q[0]) + '</span><i aria-hidden="true"></i></summary><p>' + e(q[1]) + '</p></details>'; }).join('') +
    '</div></div></section>';

  /* ================= RESPIRER ================= */
  var R = '';
  R += '<section class="rs" id="rs"><div class="rs-haut">' + sur('Respirer, maintenant') +
    '<div class="rs-modes" role="group" aria-label="L’exercice"><button type="button" data-mode="cc" aria-pressed="true">Cohérence cardiaque</button><button type="button" data-mode="478" aria-pressed="false">4-7-8</button></div>' +
    '<div class="rs-durees" role="group" aria-label="La durée"><button type="button" data-d="1" aria-pressed="true">1 min</button><button type="button" data-d="3" aria-pressed="false">3 min</button></div></div>' +
    '<div class="rs-scene"><i class="rs-niv"></i><div class="rs-mots"><p class="rs-mot">Prêt ?</p></div><div class="rs-mots rs-inv" aria-hidden="true"><p class="rs-mot">Prêt ?</p></div>' +
    '<p class="rs-sec" aria-hidden="true"></p><div class="rs-cycles" aria-hidden="true"></div></div>' +
    '<div class="rs-bas"><button type="button" class="bt plein" id="rsGo">Commencer</button><p class="rs-aide" aria-live="polite">Installez-vous, le dos droit, les épaules relâchées. Suivez le mot : il s’élargit quand vous inspirez, il se resserre quand vous soufflez.</p></div></section>';
  R += '<section class="rs-quoi"><div class="rq-g">' +
    '<div class="rq-b" data-c="2"><h3>La cohérence cardiaque</h3><p>Cinq secondes pour inspirer par le nez, cinq secondes pour souffler. Six respirations par minute. On le fait souvent trois fois par jour, quelques minutes : le matin, avant le repas de midi, en fin d’après-midi.</p></div>' +
    '<div class="rq-b" data-c="3"><h3>Le 4-7-8</h3><p>Inspirer par le nez sur 4 temps, retenir son souffle sur 7, souffler doucement par la bouche sur 8. Quatre fois de suite, pas plus pour commencer. Si la tête tourne, reprenez simplement votre respiration habituelle.</p></div>' +
    '<div class="rq-fin">' + gt('Une minute, c’est déjà ça.', 'h2') + '<p class="gros rv">En séance, ' + e(prenom || nom) + ' vous apprend les exercices qui vous conviennent, pour les refaire seul, partout.</p><a class="bt plein rv" href="#rdv">Prendre rendez-vous</a></div>' +
    '</div></section>';

  /* ================= RENDEZ-VOUS ================= */
  var V = '';
  V += '<section class="tp" data-c="2"><div class="tp-g">' + sur('Prendre rendez-vous') + '<p class="tp-mot respire-r">Rendez-vous.</p>' +
    '<p class="tp-dit">Quelques touches, votre demande s’écrit toute seule. Elle part de votre téléphone, par SMS ou par mail. Rien n’est envoyé sans vous.</p></div></section>';
  function choix(nomC, l, multi) {
    return '<div class="rv-choix" data-q="' + nomC + '"' + (multi ? ' data-multi="1"' : '') + '>' + l.map(function (x) { return '<button type="button" data-v="' + e(x[0]) + '" aria-pressed="' + (x[2] ? 'true' : 'false') + '">' + e(x[1]) + '</button>'; }).join('') + '</div>';
  }
  V += '<section class="rv-comp"><div class="rc-g"><form class="rc-form" id="form" onsubmit="return false">' +
    '<fieldset><legend>Ce qui m’amène</legend>' + choix('motif', MOTIFS.map(function (m) { return [m.k, m.le]; }).concat([['autre', 'Autre chose']]), true) + '</fieldset>' +
    '<fieldset><legend>C’est</legend>' + choix('premier', [['oui', 'Un premier rendez-vous', 1], ['non', 'Une séance de suivi']]) + '</fieldset>' +
    '<fieldset><legend>Pour</legend>' + choix('pour', [['moi', 'Moi', 1], ['enfant', 'Mon enfant'], ['proche', 'Un proche']]) + '</fieldset>' +
    '<fieldset><legend>Plutôt</legend>' + choix('quand', [['semaine', 'En semaine'], ['soir', 'En soirée'], ['samedi', 'Le samedi'], ['egal', 'Peu importe', 1]]) + '</fieldset>' +
    '<label class="rc-champ"><span>Votre prénom</span><input type="text" id="fPrenom" autocomplete="given-name" maxlength="40" placeholder="Votre prénom"></label>' +
    '<label class="rc-champ"><span>Un mot, si vous voulez</span><textarea id="fMot" rows="3" maxlength="400" placeholder="Ce que vous aimeriez dire avant le premier rendez-vous"></textarea></label>' +
    '</form><div class="rc-affiche" data-c="1"><p class="sur">Votre message</p><p class="rc-msg" id="msg"></p><div class="rc-bts">' +
    (smsOk ? '<a class="bt inv" id="bSms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt inv" id="bMail" href="#">Envoyer par mail</a>' : '') +
    (telAff ? '<a class="bt ligne" href="tel:' + e(telLien) + '">Appeler</a>' : '') + (!smsOk && !mail ? '<button type="button" class="bt inv" id="bCopie">Copier le message</button>' : '') +
    '</div><p class="rc-note">Le message s’ouvre dans votre application, prêt à partir : vous le relisez, vous l’envoyez.</p></div></div></section>';
  V += '<section class="rv-lieu"><div class="rl-g">' + sur('Où') + '<p class="rl-ville" style="--n:' + Math.max(6, (ville || 'Ici, votre ville').length) + '">' + e(ville || 'Ici, votre ville') + '</p>' +
    '<p class="rl-adr">' + (F.adresse ? e(F.adresse) : ici('Ici, votre adresse, l’étage, où se garer.')) + '</p>' +
    (communes.length ? '<p class="sur rl-sur">On vient aussi de</p><ul class="rl-com">' + communes.map(function (c, i) { return '<li class="rv" style="--d:' + (i * .05) + 's">' + e(c) + '</li>'; }).join('') + '</ul>'
      : '<p class="rl-adr">' + ici('Ici, les communes d’où l’on vient vous voir.') + '</p>') +
    '<p class="rl-rdv">' + e(rdvTxt) + '</p></div></section>';

  /* ================= PIED ================= */
  var Pd = '<footer class="pied"><div class="pd-g"><p class="pd-nom" aria-hidden="true"><span>' + e(nom) + '</span></p>' +
    '<nav class="pd-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + p.nom + '</a>'; }).join('') + '</nav>' +
    '<div class="pd-plus"><p><b>Votre site peut avoir autant de pages que vous voulez.</b> Par exemple :</p><ul>' + P.pages.map(function (x) { return '<li>' + e(x) + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pd-contact">' + (telAff ? '<a href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '<span>' + e(metier) + ' ' + e(aVille) + '</span></div>' +
    '<p class="pd-avert">' + e(avert) + '</p>' +
    '<p class="pd-credits" id="credits"></p>' +
    '<div class="pd-kz">' + KZ + '<p>Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';

  html += '<main id="main">' +
    '<div class="page" data-page="accueil">' + A + '</div>' +
    '<div class="page" data-page="motifs">' + M + '</div>' +
    '<div class="page" data-page="seance">' + S + '</div>' +
    '<div class="page" data-page="respirer">' + R + '</div>' +
    '<div class="page" data-page="rdv">' + V + '</div>' +
    '</main>' + Pd;
  document.body.insertAdjacentHTML('afterbegin', html);
  $('#credits').textContent = 'Photos d’illustration, à remplacer par les vôtres : ' + Object.keys(credits).sort().join(', ') + ' (Pexels).';

  /* ================= les grands titres : mot à mot ================= */
  $$('.gt').forEach(function (t) {
    var idx = 0;
    (function marcher(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (m) {
            if (!m) return;
            if (/^\s+$/.test(m)) { f.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'mo-m'; s.innerHTML = '<span style="--i:' + (idx++) + '">' + e(m) + '</span>';
            f.appendChild(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1) marcher(c);
      });
    })(t);
  });

  /* ================= le nom : coupé entre les mots, la plus grande taille qui tient ================= */
  var mesureur = document.createElement('span');
  mesureur.className = 'nom mesure';
  mesureur.setAttribute('aria-hidden', 'true');
  document.body.appendChild(mesureur);
  var cacheL = {};
  function largeur(txt, cls) {
    var k = (cls || '') + '|' + txt;
    if (cacheL[k] == null) { mesureur.className = 'mesure ' + (cls || 'nom'); mesureur.textContent = txt; cacheL[k] = mesureur.getBoundingClientRect().width / 100; }
    return cacheL[k];
  }
  function decoupes(mots, n) {
    if (n === 1) return [[mots]];
    var r = [];
    for (var i = 1; i <= mots.length - n + 1; i++) decoupes(mots.slice(i), n - 1).forEach(function (s) { r.push([mots.slice(0, i)].concat(s)); });
    return r;
  }
  var hNom = $('#nom'), nomCle = '';
  function ajusterNom() {
    var box = hNom.parentNode, W = box.clientWidth, Hb = box.clientHeight, large = innerWidth >= 900;
    if (!large) Hb = Math.min(innerHeight * .34, 330);
    var maxPx = large ? 420 : 160, LH = .9;
    var best = null, nMax = Math.min(5, MOTS_NOM.length);
    for (var n = 1; n <= nMax; n++) decoupes(MOTS_NOM, n).forEach(function (l) {
      var w = Math.max.apply(null, l.map(function (m) { return largeur(m.join(' '), 'nom'); }));
      var t = Math.min(W / (w * 1.015), Hb / (n * LH), maxPx);
      var court = n > 1 && l.some(function (m) { return m.join(' ').length <= 2; });
      var score = t * (court ? .88 : 1) * (n === 2 ? 1.04 : 1);
      if (!best || score > best.s) best = { s: score, t: t, l: l };
    });
    if (!best) return;
    hNom.style.fontSize = Math.max(26, Math.floor(best.t)) + 'px';
    var k = best.l.map(function (m) { return m.join(' '); }).join('|');
    if (k === nomCle) return;
    nomCle = k;
    var idx = 0;
    hNom.innerHTML = best.l.map(function (m) {
      return '<span class="ln" aria-hidden="true">' + m.map(function (mot) {
        return '<span class="mt">' + Array.prototype.map.call(mot, function (c) { return '<span class="le" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') + '</span>';
      }).join(' ') + '</span>';
    }).join('');
  }
  /* un mot seul en très grand (page, motif, respiration) : la taille qui tient dans sa boîte à pleine inspiration */
  function ajusterMot(el, maxH, maxPx, cls) {
    if (!el || !el.offsetParent) return;
    var W = el.classList.contains('ms-mot') ? el.clientWidth : el.parentNode.clientWidth;
    var txt = el.getAttribute('data-txt') || el.textContent;
    var w = largeur(txt, cls || 'mot-r');
    var t = Math.min(W / (w * 1.02), maxH / .92, maxPx);
    // un nom trop long pour une ligne (pied de page) : il passe sur plusieurs lignes, coupé entre les mots seulement
    if (cls === 'pd-mes' && t < Math.min(64, W / 9)) {
      var wm = Math.max.apply(null, txt.split(/\s+/).map(function (m) { return largeur(m, cls); }));
      t = Math.min(W / (wm * 1.04), maxPx, W / 5.5);
      el.style.whiteSpace = 'normal'; el.style.textWrap = 'balance';
    } else if (cls === 'pd-mes') { el.style.whiteSpace = ''; el.style.textWrap = ''; }
    el.style.fontSize = Math.max(28, Math.floor(t)) + 'px';
  }
  function ajusterMots() {
    var large = innerWidth >= 900;
    $$('.respire-r').forEach(function (el) {
      if (el.closest('.page') && !el.closest('.page').classList.contains('on')) return;
      var h = el.classList.contains('rz-mot') ? innerHeight * (large ? .42 : .2) : el.classList.contains('sn-nb') ? innerHeight * (large ? .32 : .16) : innerHeight * (large ? .36 : .14);
      ajusterMot(el, h, large ? 520 : 200, 'mot-r');
    });
    ajusterMot($('.pd-nom span'), innerHeight * .3, 360, 'pd-mes');
  }

  /* ================= apparitions au défilement ================= */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .05 }) : null;
  function observer(r) {
    $$('.rv, .gt, .cases, .band, .rz-bloc, .qu-lieu', r).forEach(function (el) {
      if (el.closest('#heros')) return;
      if (calme || !vigie) { el.classList.add('vu'); return; }
      vigie.observe(el);
    });
  }

  /* ================= le souffle partagé : 5 s d'inspiration, 5 s d'expiration, en phase partout ================= */
  var T0 = performance.now();
  var vSouffle = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) {
      var el = x.target;
      if (x.isIntersecting && !calme) { el.style.animationDelay = (-((performance.now() - T0) % 10000) / 1000).toFixed(3) + 's'; el.classList.add('joue'); }
      else el.classList.remove('joue');
    });
  }) : null;
  function brancherSouffle() { $$('.respire, .respire-r, .h-souffle, .rz-bloc').forEach(function (el) { if (vSouffle) vSouffle.observe(el); else if (!calme) el.classList.add('joue'); }); }

  /* ================= défilement doux ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.1 });
  var tete = $('#tete'), ombre = false, dernierY = -1;
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var y = window.scrollY;
    if (y !== dernierY) { dernierY = y; var o = y > 40; if (o !== ombre) { ombre = o; tete.classList.toggle('bas', o); } }
    if (rsEtat.actif) rsImage(t);
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= les pages : des bandes de couleur glissent sur la grille ================= */
  var voile = $('#voile'), courante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { var on = a.getAttribute('data-lien') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id;
    H.setAttribute('data-page', id);
    enHaut();
    var pg = $('.page[data-page="' + id + '"]');
    observer(pg);
    ajusterMots();
    if (id === 'motifs') { poserScene(sceneM, true); }
    if (id !== 'respirer' && rsEtat.actif) rsArret(false);
    if (lenis) lenis.resize();
    setTimeout(function () { $$('.tp-g .gt, .tp', pg).forEach(function (x) { x.classList.add('vu'); }); }, 60);
  }
  function aller(id, avecVoile) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (!avecVoile || calme || enCours) { montrer(id); return; }
    enCours = true;
    var p = PAGES[IDS.indexOf(id)];
    voile.setAttribute('data-c', p.c);
    var vt = p.id === 'accueil' ? nom : p.nom, vm = $('.v-mot', voile);
    vm.textContent = vt; vm.style.fontSize = Math.round(Math.min(210, innerWidth * .92 / (Math.min(vt.length, 22) * .62))) + 'px';
    voile.className = 'voile monte';
    setTimeout(function () {
      montrer(id);
      voile.className = 'voile monte part';
      setTimeout(function () { voile.className = 'voile'; enCours = false; }, 760);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    if (a.hasAttribute('data-motif')) { choisirMotif(a.getAttribute('data-motif'), false); }
    if (a.classList.contains('ms-go')) { cocher('motif', sceneM, true); }
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  /* le menu du téléphone */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('ouvre')) return; menu.classList.remove('ouvre'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); burger.focus(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvre'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 300); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= CE QUI VOUS AMÈNE : l'affiche se recompose ================= */
  var scene = $('#scene'), sceneM = MOTIFS[0].k, PHM = {};
  MOTIFS.forEach(function (m) { PHM[m.k] = photo(m.photo); });
  function lettres(el, txt) {
    el.setAttribute('data-txt', txt);
    el.innerHTML = txt.split(' ').map(function (w, j, l) { return '<span class="mt">' + Array.prototype.map.call(w, function (c, i) { return '<span class="le" style="--i:' + (i + j * 3) + '">' + e(c) + '</span>'; }).join('') + '</span>'; }).join(' ');
  }
  function poserScene(k, immediat) {
    var m = motifDe(k), i = MOTIFS.indexOf(m), a = seances(k);
    var els = $$('.ms, .ms-ph, .ms-txt, .ms-n, .ms-mot', scene);
    var avant = !immediat && !calme && scene.offsetParent ? els.map(function (x) { return x.getBoundingClientRect(); }) : null;
    scene.setAttribute('data-m', k);
    scene.style.setProperty('--k1', 'var(--c' + COULS[i % 3] + ')');
    scene.style.setProperty('--k2', 'var(--c' + COULS[(i + 1) % 3] + ')');
    scene.style.setProperty('--k3', 'var(--c' + COULS[(i + 2) % 3] + ')');
    $('.ms-ph', scene).innerHTML = duo(PHM[k], '', (i % 3) + 1, '(max-width: 900px) 100vw, 34vw');
    var mot = $('.ms-mot', scene);
    lettres(mot, m.mot);
    $('.ms-titre', scene).textContent = m.titre;
    $('.ms-p', scene).textContent = outil(m.txt);
    $('.n0', scene).textContent = a[0]; $('.n1', scene).textContent = a[1];
    $('.ms-n .cases', scene).innerHTML = cases(k);
    $('.ms-rythme', scene).textContent = 'Pour ' + m.le.toLowerCase() + ', souvent entre ' + a[0] + ' et ' + a[1] + ' séances, ' + P.rythme + '. Chaque personne est différente : on fait le point ensemble au premier rendez-vous.';
    $$('.mo-choix button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-m') === k)); });
    var large = innerWidth >= 900;
    ajusterMot(mot, large ? scene.clientHeight * .24 : innerHeight * .12, large ? 400 : 150, 'mot-ms');
    scene.classList.remove('compose'); void scene.offsetWidth; scene.classList.add('compose');
    if (avant) {
      els.forEach(function (x, j) {
        var b = x.getBoundingClientRect(), r = avant[j];
        if (!b.width || !r.width) return;
        var aplat = x.classList.contains('ms') || x.classList.contains('ms-ph');
        var tr = 'translate3d(' + (r.left - b.left) + 'px,' + (r.top - b.top) + 'px,0)' + (aplat ? ' scale(' + (r.width / b.width).toFixed(4) + ',' + (r.height / b.height).toFixed(4) + ')' : '');
        x.style.transition = 'none'; x.style.transformOrigin = '0 0'; x.style.transform = tr;
      });
      void scene.offsetWidth;
      els.forEach(function (x, j) { x.style.transition = 'transform .9s cubic-bezier(.7,0,.2,1) ' + (j * .035).toFixed(3) + 's'; x.style.transform = ''; });
    }
  }
  function choisirMotif(k, anime) { sceneM = k; poserScene(k, !anime); }
  $('.mo-choix').addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (b) choisirMotif(b.getAttribute('data-m'), true); });

  /* ================= RESPIRER : l'exercice guidé ================= */
  var rs = $('#rs'), rsScene = $('.rs-scene', rs), rsNiv = $('.rs-niv', rs), rsMots = $$('.rs-mot', rs), rsInv = $('.rs-inv', rs), rsSec = $('.rs-sec', rs), rsCyc = $('.rs-cycles', rs), rsAide = $('.rs-aide', rs), rsGo = $('#rsGo');
  var rsEtat = { actif: false, mode: 'cc', duree: 1 };
  function rsProg() {
    // une suite de phases : [mot, durée en s, de (0 à 1), à]
    if (rsEtat.mode === '478') { var l = []; for (var i = 0; i < 4; i++) l.push(['Inspirez', 4, 0, 1], ['Retenez', 7, 1, 1], ['Soufflez', 8, 1, 0]); return l; }
    var c = []; for (var j = 0; j < 6 * rsEtat.duree; j++) c.push(['Inspirez', 5, 0, 1], ['Soufflez', 5, 1, 0]); return c;
  }
  function rsCycles() {
    var n = rsEtat.mode === '478' ? 4 : 6 * rsEtat.duree;
    rsCyc.innerHTML = Array.apply(null, Array(n)).map(function (x, i) { return '<i style="--i:' + i + '"></i>'; }).join('');
    rsCyc.setAttribute('data-n', n);
  }
  function rsTaille() {
    var W = rsScene.clientWidth, Hs = rsScene.clientHeight, w = 0;
    ['Inspirez', 'Soufflez', 'Retenez', 'Prêt ?'].forEach(function (m) { w = Math.max(w, largeur(m, 'mot-rs')); });
    var px = Math.max(30, Math.floor(Math.min(W * .94 / w, Hs * .42, 460)));
    rsMots.forEach(function (m) { m.style.fontSize = px + 'px'; });
  }
  function rsMot(t, v) {
    rsMots.forEach(function (m) { if (m.textContent !== t) m.textContent = t; m.style.fontVariationSettings = fvs(mix(AXES.ro, AXES.ri, v)); });
  }
  function rsNiveau(v) {
    rsNiv.style.transform = 'scaleY(' + v.toFixed(4) + ')';
    rsInv.style.clipPath = 'inset(' + ((1 - v) * 100).toFixed(2) + '% 0 0 0)';
  }
  function douxIO(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function rsImage(now) {
    var E = rsEtat, t = (now - E.t0) / 1000, acc = 0;
    for (var i = 0; i < E.prog.length; i++) {
      var ph = E.prog[i];
      if (t < acc + ph[1]) {
        var p = (t - acc) / ph[1], v = ph[2] + (ph[3] - ph[2]) * douxIO(p);
        rsMot(ph[0], v); rsNiveau(v);
        var s = Math.ceil(ph[1] - (t - acc)); if (rsSec.textContent !== String(s)) rsSec.textContent = s;
        var cyc = rsEtat.mode === '478' ? Math.floor(i / 3) : Math.floor(i / 2);
        if (cyc !== E.cyc) { E.cyc = cyc; $$('i', rsCyc).forEach(function (x, j) { x.classList.toggle('fait', j < cyc); x.classList.toggle('en', j === cyc); }); }
        return;
      }
      acc += ph[1];
    }
    rsArret(true);
  }
  function rsDepart() {
    if (calme) { rsAide.textContent = 'Inspirez cinq secondes, soufflez cinq secondes, six fois de suite. (Mode calme : le mot ne bouge pas.)'; return; }
    rsEtat.prog = rsProg(); rsEtat.t0 = performance.now(); rsEtat.cyc = -1; rsEtat.actif = true;
    rs.classList.add('actif'); rs.classList.remove('fini');
    rsGo.textContent = 'Arrêter';
    rsAide.textContent = rsEtat.mode === '478' ? 'Par le nez sur 4, on garde sur 7, on souffle par la bouche sur 8. Si la tête tourne, reprenez votre respiration habituelle.' : 'Par le nez sur 5, par la bouche ou le nez sur 5. Sans forcer : le ventre se gonfle, puis redescend.';
  }
  function rsArret(fini) {
    rsEtat.actif = false; rs.classList.remove('actif');
    rsGo.textContent = fini ? 'Recommencer' : 'Commencer';
    rsMot(fini ? 'Merci.' : 'Prêt ?', fini ? 1 : .35); rsNiveau(fini ? 1 : 0); rsSec.textContent = '';
    if (fini) { rs.classList.add('fini'); $$('i', rsCyc).forEach(function (x) { x.classList.add('fait'); x.classList.remove('en'); }); rsAide.innerHTML = 'Voilà. Une minute, c’est déjà ça. <a href="#rdv">Et si on prenait le temps ensemble ?</a>'; }
  }
  rsGo.addEventListener('click', function () { if (rsEtat.actif) rsArret(false); else rsDepart(); });
  $('.rs-modes', rs).addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    rsEtat.mode = b.getAttribute('data-mode');
    $$('.rs-modes button', rs).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    rs.classList.toggle('m478', rsEtat.mode === '478');
    if (rsEtat.actif) rsArret(false); rsCycles();
  });
  $('.rs-durees', rs).addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    rsEtat.duree = +b.getAttribute('data-d');
    $$('.rs-durees button', rs).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    if (rsEtat.actif) rsArret(false); rsCycles();
  });
  rsCycles(); rsMot('Prêt ?', .35); rsNiveau(0);

  /* ================= RENDEZ-VOUS : la demande s'écrit ================= */
  var form = $('#form'), msgEl = $('#msg');
  function valeurs(q) { return $$('.rv-choix[data-q="' + q + '"] button[aria-pressed="true"]', form).map(function (b) { return b.getAttribute('data-v'); }); }
  function cocher(q, v, seul) {
    $$('.rv-choix[data-q="' + q + '"] button', form).forEach(function (b) { if (b.getAttribute('data-v') === v) b.setAttribute('aria-pressed', 'true'); else if (seul) b.setAttribute('aria-pressed', 'false'); });
    majMessage();
  }
  form.addEventListener('click', function (ev) {
    var b = ev.target.closest('.rv-choix button'); if (!b) return;
    var g = b.parentNode, multi = g.hasAttribute('data-multi'), on = b.getAttribute('aria-pressed') === 'true';
    if (multi) b.setAttribute('aria-pressed', String(!on));
    else $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    majMessage();
  });
  form.addEventListener('input', majMessage);
  function liste(l) { return l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]; }
  function message() {
    var mo = valeurs('motif').map(function (k) { return k === 'autre' ? 'autre chose' : motifDe(k).demande; });
    var premier = valeurs('premier')[0] !== 'non', pour = valeurs('pour')[0] || 'moi', quand = valeurs('quand')[0] || 'egal';
    var pn = ($('#fPrenom').value || '').trim(), mot = ($('#fMot').value || '').trim();
    var s = (prenom ? prenom + ', j' : 'J') + 'e voudrais ' + (premier ? 'prendre un premier rendez-vous' : 'prendre une séance de suivi');
    s += pour === 'enfant' ? ' pour mon enfant' : pour === 'proche' ? ' pour un proche' : '';
    if (mo.length) s += ', pour ' + liste(mo);
    s += '. ';
    s += { semaine: 'Je suis plutôt disponible en semaine.', soir: 'Je suis plutôt disponible en soirée.', samedi: 'Je suis plutôt disponible le samedi.', egal: 'Mes horaires sont assez souples.' }[quand] + ' ';
    if (mot) s += mot + ' ';
    s += 'Merci de me dire quand c’est possible.' + (pn ? ' ' + pn : '');
    return s;
  }
  function majMessage() {
    var m = message();
    msgEl.textContent = m;
    var sms = $('#bSms'), ml = $('#bMail');
    if (sms) sms.href = 'sms:' + telLien + (/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(m);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(m);
  }
  var bc = $('#bCopie');
  if (bc) bc.addEventListener('click', function () { var m = message(); (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(function () { bc.textContent = 'Message copié'; }, function () { bc.textContent = 'Sélectionnez le message pour le copier'; }); });
  majMessage();

  /* ================= le départ ================= */
  var depart = (location.hash || '').slice(1);
  poserScene(sceneM, true);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  observer($('.pied'));
  brancherSouffle();
  function toutAjuster() { cacheL = {}; nomCle = ''; ajusterNom(); ajusterMots(); rsTaille(); var mot = $('.ms-mot', scene); if (scene.offsetParent) ajusterMot(mot, innerWidth >= 900 ? scene.clientHeight * .24 : innerHeight * .12, innerWidth >= 900 ? 400 : 150, 'mot-ms'); }
  toutAjuster();
  var pret = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  pret.then(function () { toutAjuster(); if (lenis) lenis.resize(); });
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(function () { toutAjuster(); if (lenis) lenis.resize(); }, 150); });
  requestAnimationFrame(boucle);
  function entreeHeros() { $('#heros').classList.add('vu'); }

  /* ================= l'ouverture : les aplats de l'affiche se lèvent comme des colonnes, le nom inspire ================= */
  var mFige = /[?&]ouverture=([\d.]+)/.exec(Q), fige = mFige ? parseFloat(mFige[1]) : null;
  if (H.classList.contains('ouverture') && !calme && courante === 'accueil') ouvrir();
  else { H.classList.remove('ouverture'); setTimeout(entreeHeros, 60); }

  function ouvrir() {
    var T_MIN = 1150, T_MAX = 1500, T_TR = 1000; // 2,15 s à 2,5 s en tout, chargement compris
    if (lenis) lenis.stop();
    var heros = $('#heros'), aps = $$('.ap', heros), img = $('.h-ph img', heros);
    var hr, R, S;
    // une colonne de la grille par aplat, sur toute la hauteur de l'écran ; elles montent l'une après l'autre
    function mesurer() {
      hr = heros.getBoundingClientRect();
      var vw = innerWidth, col = innerWidth >= 900 ? 12 : 6, cw = vw / col;
      var places = innerWidth >= 900 ? [1, 5, 9] : [0, 2, 4];
      R = aps.map(function (a) { a.style.transform = 'none'; return a.getBoundingClientRect(); });
      // une colonne qui passerait sous le nom part de sous le nom : le nom reste lisible sur le papier, quelle que soit la couleur
      var nr = hNom.getBoundingClientRect();
      S = aps.map(function (a, i) {
        var s = { x: places[i] * cw, y: 0, w: cw * 2, h: innerHeight };
        if (s.x < nr.right && s.x + s.w > nr.left && nr.bottom < innerHeight * .8) { s.y = Math.round(nr.bottom + 14); s.h = innerHeight - s.y; }
        return s;
      });
    }
    mesurer();
    function ease3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function sortie(t) { return 1 - Math.pow(1 - t, 3); }
    var lettresN = $$('.le', hNom);
    function dessiner(t, k) {
      // t : ms depuis le début du chargement ; k : avancée de la transition (null pendant le chargement)
      aps.forEach(function (a, i) {
        var r = R[i], s = S[i]; if (!r.width) return;
        var u = sortie(borne((t - i * 170) / 860, 0, 1));          // la colonne monte
        var v = k == null ? 0 : ease3(borne((k - i * .06) / .82, 0, 1)); // puis file à sa place
        var x = s.x + (r.left - s.x) * v, y = s.y + (r.top - s.y) * v, w = s.w + (r.width - s.w) * v, h = (s.h * u) + (r.height - s.h * u) * v;
        var oy = i % 2 ? (s.h * (1 - u)) * (1 - v) : 0;               // une colonne sur deux monte du bas
        a.style.transform = 'translate3d(' + (x - r.left).toFixed(1) + 'px,' + (y + oy - r.top).toFixed(1) + 'px,0) scale(' + (w / r.width).toFixed(4) + ',' + Math.max(.0001, h / r.height).toFixed(4) + ')';
      });
      // le nom : les lettres montent pendant le chargement, serrées ; à l'ouverture, le nom inspire jusqu'à sa largeur
      lettresN = $$('.le', hNom); // le nom peut avoir été recomposé quand les polices sont arrivées
      var n = lettresN.length;
      lettresN.forEach(function (l, i) {
        var u = sortie(borne((t - 120 - i * (700 / Math.max(6, n))) / 520, 0, 1));
        l.style.transform = u >= 1 ? '' : 'translate3d(0,' + ((1 - u) * 140).toFixed(1) + '%,0)';
      });
      var vv = k == null ? .0 : ease3(borne(k / .9, 0, 1));
      hNom.style.fontVariationSettings = fvs(mix(AXES.lo, AXES.vo, k == null ? borne(t / (T_MAX * .75), 0, 1) * .45 : .45 + .55 * vv));
      H.classList.toggle('ouv-revele', k != null && k > .6);
    }
    function finir() {
      aps.forEach(function (a) { a.style.transform = ''; });
      $$('.le', hNom).forEach(function (l) { l.style.transform = ''; });
      hNom.style.fontVariationSettings = '';
      H.classList.remove('ouverture', 'ouv-revele');
      T0 = performance.now(); $$('.joue').forEach(function (el) { el.style.animationDelay = '0s'; });
      entreeHeros();
      if (lenis) lenis.start();
    }
    if (fige != null) {
      setTimeout(function () { mesurer(); if (fige <= 1) dessiner(fige * 1300, null); else dessiner(T_MAX, borne(fige - 1, 0, 1)); }, 400);
      return;
    }
    var debut = performance.now(), pretA = false, fin = 0;
    var attente = [pret.catch(function () {})];
    if (img) { try { img.loading = 'eager'; } catch (x) {} attente.push(img.decode ? img.decode().catch(function () {}) : Promise.resolve()); }
    Promise.race([Promise.all(attente), new Promise(function (ok) { setTimeout(ok, T_MAX); })]).then(function () { pretA = true; mesurer(); });
    (function image(now) {
      var t = now - debut;
      if (!fin && pretA && t >= T_MIN) fin = now;
      if (fin) {
        var k = (now - fin) / T_TR;
        if (k >= 1) { finir(); return; }
        dessiner(Math.max(t, 1400), k);
      } else dessiner(t, null);
      requestAnimationFrame(image);
    })(performance.now());
  }
})();
