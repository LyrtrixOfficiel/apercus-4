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
/* Famille « sophrologues, DA Les yeux fermés » (10/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py), de window.YEUX_TEXTES (yeux-textes.js) et de window.YEUX_PHOTOS (photos/catalogue.js).
   L'idée : une séance commence par « fermez les yeux ». À l'accueil, on descend et les paupières se ferment sur la photo
   (un masque en amande qui se resserre), trois consignes passent dans le noir, puis les yeux se rouvrent sur un paysage :
   le lieu ressource, qu'on peut changer. C'est le seul moment de détente du site. Entre deux pages, un clignement.
   Essais : ?calme=1 (aucun mouvement), ?yeux=0..1 fige la scène, ?palette= ?polices= ?sansbonjour ?ouverture=0..1 */
(function () {
  'use strict';
  var F = window.FICHE || {}, T = window.YEUX_TEXTES || { pratiques: {}, motifs: [], lieux: [] }, CAT = window.YEUX_PHOTOS || {};
  var H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/'/g, '’').replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  function ef(t) { return e(fr(t)); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function seg(p, a, b) { return borne((p - a) / (b - a), 0, 1); }
  function doux(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  var calme = H.classList.contains('calme');

  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
  })();
  var SLUG = F.slug || F.dossier || 'exemple';
  function fnv(s) { var h = 0x811c9dc5; s = unescape(encodeURIComponent(s)); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var GRAINE = fnv(SLUG);
  var hasard = (function (a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })(GRAINE);
  function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* ---------------- qui, quoi, où ---------------- */
  var nom = (F.nom || F.personne || 'Votre cabinet').trim();
  var personne = (F.personne || '').trim();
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
    sophrologie: 'Des exercices simples pour mieux vivre ce qui pèse.',
    hypnose: 'Un état de concentration guidé par la voix, les yeux fermés.',
    kinesiologie: 'Repérer ce qui crée du stress, et retrouver l’équilibre.',
    pnl: 'Faire bouger ce qui bloque, avec vos mots.',
    relaxation: 'Relâcher le corps pour apaiser l’esprit.',
    eft: 'Mettre des mots sur ce qui pèse, du bout des doigts.',
    bienetre: 'Un temps pour souffler et retrouver des appuis.'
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
  var MOTIFS = T.motifs, LIEUX = T.lieux;
  function motifDe(k) { for (var i = 0; i < MOTIFS.length; i++) if (MOTIFS[i].k === k) return MOTIFS[i]; return MOTIFS[0]; }
  function seances(k) { return (P.seances && (P.seances[k] || P.seances.def)) || [3, 8]; }
  function outil(t) { return t.replace('{outil}', P.outil); }

  /* ---------------- les photos : celles du praticien d'abord ---------------- */
  var PERSO = (F.photos || []).slice(), persoPris = 0, credits = {};
  // cabinet-01 et cabinet-08 montrent une praticienne en séance : on la prendrait pour la personne du site
  var POOL = {}; Object.keys(CAT).forEach(function (c) { POOL[c] = melange(CAT[c].filter(function (x) { return x[0] !== 'cabinet-01' && x[0] !== 'cabinet-08'; })); });
  var curseur = {};
  function photo(cat) {
    var l = POOL[cat] || POOL.cabinet || []; if (!l.length) return null;
    curseur[cat] = (curseur[cat] || 0) + 1;
    return l[(curseur[cat] - 1) % l.length][0];
  }
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function auteur(k) { var c = k.replace(/-[a-z0-9]+$/, ''); var l = CAT[c] || []; for (var i = 0; i < l.length; i++) if (l[i][0] === k) return l[i][1]; return ''; }
  var ALT = { respire: 'Une personne qui se détend, les yeux fermés', sommeil: 'Une personne endormie', stress: 'Une pause', confiance: 'Une personne confiante',
    examens: 'Un élève qui révise', tabac: 'De l’air frais', evenement: 'Avant un grand moment', cabinet: 'Un lieu calme pour une séance', mains: 'Des mains posées', nature: 'Un paysage calme', lieu: 'Un paysage calme' };
  function img(k, tailles, charge, cls) {
    if (!k) return '';
    var perso = /[\/.]/.test(k), c = cls ? ' class="' + cls + '"' : '';
    if (perso) return '<img' + c + ' src="' + e(k) + '" alt="' + e('Photo de ' + nom) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    var a = auteur(k); if (a) credits[a] = 1;
    var src = '../_commun/photos/' + k;
    return '<img' + c + ' src="' + src + '-800.webp" srcset="' + src + '-800.webp 800w, ' + src + '.webp 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 45vw') +
      '" alt="' + e(ALT[k.replace(/-[a-z0-9]+$/, '')] || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  function fig(k, cls, tailles) {
    if (!k) return '';
    return '<figure class="ph ' + (cls || '') + (/[\/.]/.test(k) ? ' perso' : '') + '">' + img(k, tailles) + (/[\/.]/.test(k) ? '' : '<figcaption>Photo d’illustration</figcaption>') + '</figure>';
  }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil' },
    { id: 'seance', nom: 'La séance' },
    { id: 'motifs', nom: 'Pourquoi venir' },
    { id: 'cabinet', nom: 'Le cabinet' },
    { id: 'rdv', nom: 'Rendez-vous' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function sur(t) { return '<p class="sur">' + t + '</p>'; }
  function titre(t, tag, cls) { return '<' + (tag || 'h2') + ' class="tt ' + (cls || '') + '">' + t + '</' + (tag || 'h2') + '>'; }
  function tetePage(s, t, p, k) {
    return '<header class="tp"><div class="tp-t">' + sur(s) + titre(t, 'h1') + '<p class="tp-p mt">' + p + '</p></div>' + (k ? fig(k, 'tp-ph mt', '(max-width: 900px) 100vw, 42vw') : '') + '</header>';
  }

  var html = '';
  var ap = 'Aperçu préparé pour ' + nom + '.';
  html += '<div class="apercu" id="apercu"><p>' + e(ap) + '<span class="ap-plus"> Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span></p>' + KZ + '</div>';
  html += '<header class="tete" id="tete"><a class="t-nom" href="#accueil" data-lien="accueil">' + e(nom) + '</a>' +
    '<nav class="t-nav" aria-label="Pages">' + PAGES.slice(1, 4).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + p.nom + '</a>'; }).join('') + '</nav>' +
    '<a class="t-rdv" href="#rdv" data-lien="rdv">Rendez-vous</a>' +
    '<button class="t-menu" id="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button></header>';
  html += '<div class="menu" id="menu" aria-hidden="true"><div class="m-haut"><b>' + e(nom) + '</b><button type="button" id="fermer">Fermer</button></div><nav aria-label="Pages">' +
    PAGES.map(function (p, i) { return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--i:' + i + '">' + p.nom + '</a>'; }).join('') + '</nav>' +
    (telAff ? '<a class="m-tel" href="tel:' + e(telLien) + '">Appeler le ' + e(telAff) + '</a>' : '') + '</div>';
  html += '<div class="cligne" id="cligne" aria-hidden="true"></div>';

  /* ================= ACCUEIL ================= */
  // sans visage : un visage serait pris pour celui du praticien
  var phHeros = sienne() || melange(['mains-01', 'mains-04', 'mains-03'])[0];
  var LIEU0 = GRAINE % LIEUX.length;
  var A = '';
  A += '<section class="yx" id="yx"><div class="yx-sc" id="yxSc">' +
    '<div class="yx-ouv" id="yxOuv"><figure class="yx-ph yx-heros">' + img(phHeros, '100vw', 'eager') + '</figure>' +
    '<div class="yx-ph yx-lieux">' + LIEUX.map(function (l, i) { return img(l.ph, '100vw', i === LIEU0 ? 'eager' : 'lazy', i === LIEU0 ? 'on' : ''); }).join('') + '</div></div>' +
    '<div class="yx-lum" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<div class="yx-txt" id="yxTxt"><p class="yx-met">' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + '</p><h1 class="yx-nom" id="yxNom">' + ef(nom) + '</h1>' +
    '<p class="yx-acc">' + ef(accroche) + '</p><div class="yx-bts"><a class="bt" href="#rdv">Prendre rendez-vous</a>' + (telAff ? '<a class="bt ligne" href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '') + '</div>' +
    '<p class="yx-aide"><span>Descendez,</span> <em>fermez les yeux</em></p></div>' +
    '<div class="yx-cons" id="yxCons">' + P.consignes.map(function (c) { return '<p>' + ef(c) + '</p>'; }).join('') + '</div>' +
    '<div class="yx-fin" id="yxFin"><p class="sur">Votre lieu ressource</p><p class="yx-la">Vous y êtes.</p><p class="yx-dit">' + ef(P.lieu) + '</p>' +
    '<div class="yx-lieux-b" role="group" aria-label="Changer de lieu">' + LIEUX.map(function (l, i) { return '<button type="button" data-l="' + i + '" aria-pressed="' + (i === LIEU0) + '">' + ef(l.n) + '</button>'; }).join('') + '</div></div>' +
    '<p class="yx-credit" id="yxCredit">Photo d’illustration</p>' +
    '</div></section>';

  // qui vous reçoit, en bref
  var phQui = sienne() || photo('cabinet');
  var quiNom = personne && personne !== nom ? personne : (personne || nom);
  A += '<section class="qui"><div class="env qui-in">' + fig(phQui, 'qui-ph mt', '(max-width: 900px) 100vw, 40vw') +
    '<div class="qui-t">' + sur('Qui vous reçoit') + '<p class="qui-mots mt">' + (mots ? '« ' + ef(mots) + ' »' : ici('Ici, quelques mots de vous : pourquoi ce métier, comment vous recevez.')) + '</p>' +
    '<p class="qui-nom mt">' + ef(quiNom) + '<small>' + ef(metier) + '</small></p><a class="lien mt" href="#cabinet">Voir le cabinet</a></div></div></section>';

  // ce qui amène
  A += '<section class="amene"><div class="env">' + sur('On vient souvent pour') + '<ul class="am-l">' +
    MOTIFS.map(function (m, i) { return '<li class="mt" style="--d:' + (i * .06) + 's"><a href="#motifs" data-motif="' + m.k + '"><span class="am-le">' + ef(m.le) + '</span><span class="am-ti">' + ef(m.titre) + '</span></a></li>'; }).join('') +
    '</ul></div></section>';

  // la séance, en bref
  A += '<section class="bref"><div class="env bref-in"><div class="bref-t">' + sur(ef(P.une.charAt(0).toUpperCase() + P.une.slice(1))) +
    '<p class="bref-fil mt">' + P.deroule.map(function (d) { return '<span>' + ef(d[0]) + '</span>'; }).join(' ') + '</p>' +
    '<p class="mt">' + ef(P.def) + '</p><a class="lien mt" href="#seance">Comment ça se passe</a></div>' + fig(photo('cabinet'), 'bref-ph mt') + '</div></section>';

  // l'appel
  A += appel();
  function appel() {
    return '<section class="appel"><div class="env appel-in"><p class="sur">' + ef(rdvTxt) + (aVille ? ', ' + ef(aVille) : '') + '</p>' +
      (telAff ? '<a class="ap-tel mt" href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '<p class="ap-tel mt">' + ici('Ici, votre numéro') + '</p>') +
      '<p class="mt">Ou écrivez votre demande : elle part de votre téléphone.</p><a class="bt mt" href="#rdv">Écrire ma demande</a></div></section>';
  }

  /* ================= LA SÉANCE ================= */
  var sDef = seances('def');
  var S = tetePage(ef(P.une.charAt(0).toUpperCase() + P.une.slice(1)), 'Une heure, <em>rien que pour vous</em>', ef(P.def), photo('cabinet'));
  S += '<section class="der"><div class="env"><ol class="der-l">' + P.deroule.map(function (d, i) {
    return '<li class="mt" style="--d:' + (i * .1) + 's"><p class="der-v">' + ef(d[0]) + '</p><p>' + ef(d[1]) + '</p></li>'; }).join('') + '</ol></div></section>';
  S += '<section class="combien"><div class="env cb-in">' + sur('Combien de séances ?') + '<p class="cb-n mt">Souvent <b>' + sDef[0] + ' à ' + sDef[1] + '</b>, ' + ef(P.rythme) + '.</p>' +
    '<p class="mt">' + ef(P.def2) + ' On fait le point ensemble, et vous restez libre d’arrêter.</p></div></section>';
  var TAR = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  S += '<section class="tarifs"><div class="env tar-in"><div>' + sur('Les tarifs') + '<ul class="tar-l">' +
    (TAR.length ? TAR.map(function (t) { return '<li><span>' + ef(t.titre || '') + (t.duree ? ' <small>' + ef(t.duree) + '</small>' : '') + '</span><b>' + ef(t.prix || '') + '</b></li>'; }).join('')
      : [['La première séance', 'Ici, le prix'], ['Les suivantes', 'Ici, le prix'], ['À distance', 'Si vous le proposez']].map(function (t) { return '<li><span>' + t[0] + '</span><b>' + ici(t[1]) + '</b></li>'; }).join('')) +
    '</ul><p class="tar-pied">' + (F.paiementListe ? ef(F.paiementListe) : ici('Ici, les moyens de paiement, et si votre mutuelle participe.')) + '</p></div>' +
    '<div>' + sur('Avant de venir') + '<div class="faq">' + P.questions.map(function (q, i) {
      return '<div class="q"><button type="button" aria-expanded="false" id="q' + i + '"><span>' + ef(q[0]) + '</span><i aria-hidden="true"></i></button><div class="q-r" role="region" aria-labelledby="q' + i + '"><div><p>' + ef(q[1]) + '</p></div></div></div>'; }).join('') +
    '</div></div></div></section>';
  S += appel();

  /* ================= POURQUOI VENIR ================= */
  var M = tetePage('Ce qui amène', 'Ce qui pèse, <em>et ce qu’on y fait</em>', 'Six raisons fréquentes. Il y en a mille autres : dites-le avec vos mots dans la demande.', null);
  M += '<section class="mo"><div class="env">' + MOTIFS.map(function (m, i) {
    var a = seances(m.k);
    return '<article class="mo-r" id="m-' + m.k + '">' + fig(photo(m.photo), 'mo-ph mt', '(max-width: 900px) 100vw, 38vw') +
      '<div class="mo-t">' + sur(ef(m.le)) + '<h2 class="mo-ti mt">' + ef(m.titre) + '</h2><p class="mt">' + ef(outil(m.txt)) + '</p>' +
      '<p class="mo-n mt">Souvent ' + a[0] + ' à ' + a[1] + ' séances.</p><a class="lien mt" href="#rdv" data-pour="' + m.k + '">C’est ce qui m’amène</a></div></article>'; }).join('') +
    '</div></section>';
  M += appel();

  /* ================= LE CABINET ================= */
  var phCab = sienne() || photo('cabinet');
  var C = tetePage('Le cabinet', 'Qui vous reçoit, <em>et où</em>', mots ? '« ' + ef(mots) + ' »' : ici('Ici, quelques mots de vous : votre parcours, votre façon de recevoir.'), phCab);
  C += '<section class="faits"><div class="env"><p class="fa-nom mt">' + ef(quiNom) + '<small>' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + '</small></p><ul class="fa-l">' +
    (apropos.length ? apropos.map(function (x) { return '<li class="mt">' + ef(x) + '</li>'; }).join('') : ['Ici, depuis quand vous exercez', 'Ici, vos formations', 'Ici, ce qui vous ressemble'].map(function (x) { return '<li class="mt">' + ici(x) + '</li>'; }).join('')) +
    '</ul></div></section>';
  var reste = PERSO.slice(persoPris);
  if (reste.length) C += '<section class="galerie"><div class="env">' + sur('En images') + '<div class="gal" data-n="' + Math.min(reste.length, 9) + '">' + reste.slice(0, 9).map(function (k) { return fig(k, 'mt'); }).join('') + '</div></div></section>';
  C += '<section class="ou"><div class="env ou-in"><div>' + sur('Où') + '<p class="ou-ville mt">' + (ville ? ef(ville) : ici('Ici, votre ville')) + '</p>' +
    '<p class="mt">' + (F.adresse ? ef(F.adresse) : ici('Ici, l’adresse, l’étage, où se garer.')) + '</p></div>' +
    '<div>' + (communes.length ? sur('On vient aussi de') + '<ul class="ou-com">' + communes.map(function (c) { return '<li class="mt">' + ef(c) + '</li>'; }).join('') + '</ul>' : sur('On vient aussi de') + '<p class="mt">' + ici('Ici, les communes autour.') + '</p>') +
    '<p class="ou-rdv mt">' + ef(rdvTxt) + (telAff ? ' · <a href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '') + '</p></div></div></section>';

  /* ================= RENDEZ-VOUS ================= */
  function choix(q, l, multi) {
    return '<div class="choix" data-q="' + q + '"' + (multi ? ' data-multi="1"' : '') + '>' + l.map(function (x) { return '<button type="button" data-v="' + e(x[0]) + '" aria-pressed="' + (x[2] ? 'true' : 'false') + '">' + ef(x[1]) + '</button>'; }).join('') + '</div>';
  }
  var V = tetePage('Prendre rendez-vous', 'Quelques touches, <em>et c’est écrit</em>', 'Le message se remplit, puis part de votre téléphone, par SMS ou par mail.', null);
  V += '<section class="rv"><div class="env rv-in"><form class="rv-f" id="form" onsubmit="return false">' +
    '<fieldset><legend>Ce qui m’amène</legend>' + choix('motif', MOTIFS.map(function (m) { return [m.k, m.le]; }).concat([['autre', 'Autre chose']]), true) + '</fieldset>' +
    '<fieldset><legend>C’est</legend>' + choix('premier', [['oui', 'Un premier rendez-vous', 1], ['non', 'Un suivi']]) + '</fieldset>' +
    '<fieldset><legend>Pour</legend>' + choix('pour', [['moi', 'Moi', 1], ['enfant', 'Mon enfant'], ['proche', 'Un proche']]) + '</fieldset>' +
    '<fieldset><legend>Plutôt</legend>' + choix('quand', [['semaine', 'En semaine'], ['soir', 'Le soir'], ['samedi', 'Le samedi'], ['egal', 'Peu importe', 1]]) + '</fieldset>' +
    '<label class="champ"><span>Votre prénom</span><input type="text" id="fPrenom" autocomplete="given-name" maxlength="40"></label>' +
    '<label class="champ"><span>Un mot, si vous voulez</span><textarea id="fMot" rows="3" maxlength="400"></textarea></label>' +
    '</form><aside class="note"><p class="sur">Le message</p><p class="note-m" id="msg"></p><div class="note-b">' +
    (smsOk ? '<a class="bt" id="bSms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (smsOk ? ' ligne' : '') + '" id="bMail" href="#">Envoyer par mail</a>' : '') +
    '<button type="button" class="bt ligne" id="bCopie">Copier le message</button>' +
    '</div>' + (telAff ? '<p class="note-tel">Ou appelez : <a href="tel:' + e(telLien) + '">' + e(telAff) + '</a></p>' : '') + '</aside></div></section>';

  /* ================= PIED ================= */
  var Pd = '<footer class="pied"><div class="env"><div class="pd-h"><p class="pd-nom">' + ef(nom) + '</p>' +
    '<p class="pd-c">' + (telAff ? '<a href="tel:' + e(telLien) + '">' + e(telAff) + '</a>' : '') + (mail ? '<a href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '<span>' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + '</span></p></div>' +
    '<nav class="pd-nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + p.nom + '</a>'; }).join('') + '</nav>' +
    '<div class="pd-plus"><p>Ce site peut aussi avoir</p><ul>' + P.pages.map(function (x) { return '<li>' + ef(x) + '</li>'; }).join('') + '</ul></div>' +
    '<p class="pd-av">' + ef(avert) + '</p><p class="pd-cr" id="credits"></p>' +
    '<div class="pd-kz">' + KZ + '<p>Cette maquette vous plaît ? Répondez simplement au message.</p></div></div></footer>';

  html += '<main id="main">' +
    '<div class="page" data-page="accueil">' + A + '</div>' +
    '<div class="page" data-page="seance">' + S + '</div>' +
    '<div class="page" data-page="motifs">' + M + '</div>' +
    '<div class="page" data-page="cabinet">' + C + '</div>' +
    '<div class="page" data-page="rdv">' + V + '</div>' +
    '</main>' + Pd;
  document.body.insertAdjacentHTML('afterbegin', html);
  var cr = Object.keys(credits).sort();
  $('#credits').textContent = cr.length ? 'Photos d’illustration, à remplacer par les vôtres : ' + cr.join(', ') + ' (Pexels).' : '';

  /* les titres : mot à mot */
  $$('.tt').forEach(function (t) {
    var i = 0;
    (function marcher(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (m) {
            if (!m) return;
            if (/^\s+$/.test(m)) { f.appendChild(document.createTextNode(' ')); return; }
            var s = document.createElement('span'); s.className = 'mo-w'; s.style.setProperty('--i', i++);
            var b = document.createElement('span'); b.textContent = m; s.appendChild(b); f.appendChild(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1) marcher(c);
      });
    })(t);
  });

  /* apparitions au défilement */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .04 }) : null;
  function observer(r) {
    $$('.mt, .tt, .sur', r).forEach(function (el) {
      if (el.closest('#yx')) return;
      if (calme || !vigie) { el.classList.add('vu'); return; }
      vigie.observe(el);
    });
  }

  /* ================= la scène des yeux ================= */
  var yx = $('#yx'), sc = $('#yxSc'), ouv = $('#yxOuv'), yTxt = $('#yxTxt'), yCons = $$('#yxCons p'), yFin = $('#yxFin'), yLum = $('.yx-lum', yx),
    yHeros = $('.yx-heros img', yx), yLieux = $('.yx-lieux', yx), yCredit = $('#yxCredit');
  var mY = /[?&]yeux=([\d.]+)/.exec(Q), yFige = mY ? borne(parseFloat(mY[1]), 0, 1) : null;
  var ouvK = 1; // l'ouverture du chargement (0 : yeux fermés, 1 : ouverts)
  var yHaut = 0, yDebut = 0;
  function yRegle() {
    var h = innerHeight;
    yx.style.height = Math.round(h * (innerWidth >= 900 ? 4.4 : 4.2)) + 'px';
    yDebut = yx.offsetTop; yHaut = yx.offsetHeight - h;
  }
  function paupieres(k, sw, sh) {
    // k : 1 grands ouverts, 0 fermés. L'amande se resserre : la hauteur part la première, la largeur suit un peu.
    if (k >= .999) { ouv.style.webkitMaskImage = ouv.style.maskImage = 'none'; return; }
    var ry = sh * 1.5 * Math.pow(k, 1.35), rx = sw * (.62 + .98 * k);
    var m = k <= .001 ? 'linear-gradient(transparent, transparent)' : 'radial-gradient(' + rx.toFixed(0) + 'px ' + Math.max(1, ry).toFixed(1) + 'px at 50% 52%, #000 62%, transparent 100%)';
    ouv.style.webkitMaskImage = ouv.style.maskImage = m;
  }
  var yDernier = -1;
  function yMaj(force) {
    if (!$('.page[data-page="accueil"]').classList.contains('on')) return;
    var p = yFige != null ? yFige : (yHaut > 0 ? borne((window.scrollY - yDebut) / yHaut, 0, 1) : 0);
    if (!force && Math.abs(p - yDernier) < .0004) return; yDernier = p;
    var sw = sc.clientWidth, sh = sc.clientHeight;
    var ferme = doux(seg(p, .05, .3)), rouvre = doux(seg(p, .68, .88));
    var k = p < .5 ? 1 - ferme : rouvre;
    paupieres(k * ouvK, sw, sh);
    var dedans = p >= .3 && p < .5 ? true : p >= .5;
    sc.classList.toggle('lieu', p >= .3);
    yHeros.style.transform = 'scale(' + (1 + .1 * seg(p, .02, .3)).toFixed(4) + ')';
    var li = $('img.on', yLieux); if (li) li.style.transform = 'scale(' + (1.16 - .16 * doux(seg(p, .66, 1))).toFixed(4) + ')';
    yTxt.style.opacity = (1 - seg(p, .03, .13)).toFixed(3);
    yTxt.style.transform = 'translate3d(0,' + (-40 * seg(p, .03, .13)).toFixed(1) + 'px,0)';
    yTxt.style.visibility = p > .14 ? 'hidden' : '';
    yLum.style.opacity = (seg(p, .24, .33) * (1 - seg(p, .62, .74))).toFixed(3);
    yCons.forEach(function (c, i) {
      var a = .31 + i * .115, o = seg(p, a, a + .04) * (1 - seg(p, a + .085, a + .115));
      c.style.opacity = o.toFixed(3);
      c.style.transform = 'translate3d(0,' + ((1 - seg(p, a, a + .06)) * 22 - seg(p, a + .085, a + .115) * 16).toFixed(1) + 'px,0)';
      c.style.filter = 'blur(' + ((1 - seg(p, a, a + .045)) * 6 + seg(p, a + .085, a + .115) * 6).toFixed(1) + 'px)';
    });
    var f = seg(p, .8, .92);
    yFin.style.opacity = f.toFixed(3); yFin.style.visibility = f < .02 ? 'hidden' : 'visible';
    yFin.style.transform = 'translate3d(0,' + ((1 - f) * 30).toFixed(1) + 'px,0)';
    yCredit.style.opacity = (k * ouvK > .9 ? 1 : 0);
    if (dedans !== sc.classList.contains('dedans')) sc.classList.toggle('dedans', dedans);
  }
  function lieuCredit() { var i = +($('.yx-lieux-b [aria-pressed="true"]', yx) || { getAttribute: function () { return LIEU0; } }).getAttribute('data-l'); var a = auteur(LIEUX[i].ph); yCredit.textContent = 'Photo d’illustration' + (a ? ', ' + a : ''); }
  function herosCredit() { if (/[\/.]/.test(phHeros)) { yCredit.textContent = ''; return; } var a = auteur(phHeros); yCredit.textContent = 'Photo d’illustration' + (a ? ', ' + a : ''); }
  $('.yx-lieux-b', yx).addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    var i = +b.getAttribute('data-l');
    $$('.yx-lieux-b button', yx).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    var ims = $$('img', yLieux);
    ims.forEach(function (im, j) { if (j === i) { im.loading = 'eager'; im.classList.add('on'); } else im.classList.remove('on'); });
    lieuCredit(); yDernier = -1; yMaj(true);
  });
  // le crédit suit ce qu'on voit
  var credLieu = false;
  function credit() { var l = sc.classList.contains('lieu'); if (l !== credLieu) { credLieu = l; if (l) lieuCredit(); else herosCredit(); } }
  herosCredit();

  /* la FAQ : s'ouvre en douceur */
  $$('.faq .q button').forEach(function (b) {
    b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!o)); b.parentNode.classList.toggle('ouvert', !o); });
  });

  /* ================= défilement doux, en-tête ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.1 });
  var tete = $('#tete'), flotte = false;
  function boucle(t) {
    if (lenis) lenis.raf(t);
    var o = window.scrollY > 30; if (o !== flotte) { flotte = o; tete.classList.toggle('flotte', o); }
    yMaj(false); credit();
    var surY = courante === 'accueil' && yHaut > 0 && window.scrollY < yDebut + yHaut + 20;
    if (surY !== H.classList.contains('sur-yeux')) H.classList.toggle('sur-yeux', surY);
    requestAnimationFrame(boucle);
  }
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= les pages : un clignement ================= */
  var cligne = $('#cligne'), courante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { var on = a.getAttribute('data-lien') === id; a.classList.toggle('on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    courante = id; H.setAttribute('data-page', id);
    enHaut();
    if (id === 'accueil') { yRegle(); yDernier = -1; yMaj(true); }
    observer($('.page[data-page="' + id + '"]'));
    if (lenis) lenis.resize();
  }
  function aller(id, anime, puis) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); if (puis) puis(); return; }
    if (!anime || calme || enCours) { montrer(id); if (puis) puis(); return; }
    enCours = true;
    cligne.className = 'cligne on';
    void cligne.offsetWidth;
    cligne.className = 'cligne on ferme';
    var CK = window.matchMedia && matchMedia('(max-width: 700px)').matches ? 0.55 : 1;   /* 10/12 nuit, passe de fond : la CSS est déjà divisée par deux au téléphone (bloc en tête), les minuteries suivent */
    setTimeout(function () {
      montrer(id); if (puis) puis();
      cligne.className = 'cligne on';
      setTimeout(function () { cligne.className = 'cligne'; enCours = false; }, 900 * CK);
    }, 620 * CK);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    var pour = a.getAttribute('data-pour'), motif = a.getAttribute('data-motif');
    if (pour) cocher('motif', pour, true);
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true, motif ? function () {
      var el = $('#m-' + motif); if (!el) return;
      setTimeout(function () { var y = el.getBoundingClientRect().top + window.scrollY - (tete.offsetHeight + 40); if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo(0, y); }, 380);
    } : null);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  /* le menu du téléphone */
  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('ouvre')) return; menu.classList.remove('ouvre'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menu.classList.add('ouvre'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= RENDEZ-VOUS : le message s'écrit ================= */
  var form = $('#form'), msgEl = $('#msg');
  function valeurs(q) { return $$('.choix[data-q="' + q + '"] button[aria-pressed="true"]', form).map(function (b) { return b.getAttribute('data-v'); }); }
  function cocher(q, v, seul) {
    $$('.choix[data-q="' + q + '"] button', form).forEach(function (b) { if (b.getAttribute('data-v') === v) b.setAttribute('aria-pressed', 'true'); else if (seul) b.setAttribute('aria-pressed', 'false'); });
    majMessage();
  }
  form.addEventListener('click', function (ev) {
    var b = ev.target.closest('.choix button'); if (!b) return;
    var g = b.parentNode, on = b.getAttribute('aria-pressed') === 'true';
    if (g.hasAttribute('data-multi')) b.setAttribute('aria-pressed', String(!on));
    else $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    majMessage();
  });
  form.addEventListener('input', majMessage);
  function liste(l) { return l.length <= 1 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1]; }
  function message() {
    var mo = valeurs('motif').map(function (k) { return k === 'autre' ? 'autre chose' : motifDe(k).demande; });
    var premier = valeurs('premier')[0] !== 'non', pour = valeurs('pour')[0] || 'moi', quand = valeurs('quand')[0] || 'egal';
    var pn = ($('#fPrenom').value || '').trim(), mot = ($('#fMot').value || '').trim();
    var s = 'Bonjour' + (prenom ? ' ' + prenom : '') + ',\n';
    s += 'je voudrais ' + (premier ? 'un premier rendez-vous' : 'une séance de suivi');
    s += pour === 'enfant' ? ' pour mon enfant' : pour === 'proche' ? ' pour un proche' : '';
    if (mo.length) s += ', pour ' + liste(mo);
    s += '.\n';
    s += { semaine: 'Je suis plutôt libre en semaine.', soir: 'Je suis plutôt libre le soir.', samedi: 'Je suis plutôt libre le samedi.', egal: 'Mes horaires sont souples.' }[quand] + '\n';
    if (mot) s += mot + '\n';
    s += 'Merci !' + (pn ? '\n' + pn : '');
    return fr(s);
  }
  function majMessage() {
    var m = message();
    msgEl.textContent = m;
    var sms = $('#bSms'), ml = $('#bMail');
    if (sms) sms.href = 'sms:' + telLien + (/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?') + 'body=' + encodeURIComponent(m);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(m);
  }
  var bc = $('#bCopie');
  bc.addEventListener('click', function () { var m = message(); (navigator.clipboard ? navigator.clipboard.writeText(m) : Promise.reject()).then(function () { bc.textContent = 'Message copié'; }, function () { bc.textContent = 'Sélectionnez le message pour le copier'; }); });
  majMessage();

  /* ================= le nom : une ligne si possible, la plus grande taille ================= */
  var yNom = $('#yxNom');
  function ajusterNom() {
    var cs = getComputedStyle(yTxt), W = Math.min(yTxt.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), innerWidth * .9) - 4, maxPx = innerWidth >= 900 ? 132 : 64;
    yNom.style.fontSize = '100px'; yNom.style.whiteSpace = 'nowrap';
    var w = yNom.scrollWidth, fs = W / w * 100;
    if (fs < maxPx * .55) { yNom.style.whiteSpace = ''; fs = Math.min(maxPx * .72, fs * 1.75); }
    yNom.style.fontSize = Math.min(maxPx, fs).toFixed(1) + 'px';
    for (var n = 0; n < 6 && yNom.scrollWidth > W + 1; n++) { fs = parseFloat(yNom.style.fontSize) * W / yNom.scrollWidth * .985; yNom.style.fontSize = fs.toFixed(1) + 'px'; }
  }

  /* ================= le départ ================= */
  var depart = (location.hash || '').slice(1);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  observer($('.pied'));
  function toutAjuster() { H.style.setProperty('--th', tete.offsetHeight + 'px'); ajusterNom(); yRegle(); yDernier = -1; yMaj(true); if (lenis) lenis.resize(); }
  toutAjuster();
  var pret = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  pret.then(toutAjuster);
  window.addEventListener('load', toutAjuster);
  var minuteur;
  window.addEventListener('resize', function () { clearTimeout(minuteur); minuteur = setTimeout(toutAjuster, 150); });
  requestAnimationFrame(boucle);

  /* ================= l'ouverture : on ouvre les yeux ================= */
  var mO = /[?&]ouverture=([\d.]+)/.exec(Q);
  if (H.classList.contains('ouverture') && !calme && courante === 'accueil') {
    if (lenis) lenis.stop();
    ouvK = 0; yMaj(true);
    var fixe = mO ? borne(parseFloat(mO[1]), 0, 1) : null;
    if (fixe != null) { ouvK = fixe; yMaj(true); if (fixe > .7) H.classList.add('ouv-texte'); }
    else {
      var img0 = yHeros, attente = [pret.catch(function () {})];
      if (img0 && img0.decode) attente.push(img0.decode().catch(function () {}));
      var t0 = performance.now();
      Promise.race([Promise.all(attente), new Promise(function (ok) { setTimeout(ok, 1500); })]).then(function () {
        var TEL = window.matchMedia && matchMedia('(max-width: 700px)').matches;   /* 10/12 nuit : ouverture plus courte au téléphone */
        var reste = Math.max(0, (TEL ? 450 : 700) - (performance.now() - t0));
        setTimeout(function () {
          var d0 = performance.now(), D = TEL ? 1400 : 2300;
          H.classList.add('ouv-go');
          (function pas(now) {
            var u = borne((now - d0) / D, 0, 1);
            // deux battements de cils, puis les yeux s'ouvrent
            var k = u < .18 ? .16 * doux(u / .18) : u < .3 ? .16 * (1 - doux((u - .18) / .12)) : doux((u - .3) / .7);
            ouvK = k; yDernier = -1; yMaj(true);
            if (u > .62) H.classList.add('ouv-texte');
            if (u < 1) requestAnimationFrame(pas);
            else { ouvK = 1; yMaj(true); H.classList.remove('ouverture', 'ouv-go', 'ouv-texte'); if (lenis) lenis.start(); }
          })(performance.now());
        }, reste);
      });
    }
  } else H.classList.remove('ouverture');
  H.classList.add('pret');

  if (/[?&]essai/.test(Q)) window.__yeux = { aller: aller, yMaj: yMaj, P: P, PRAT: PRAT };
})();

/* ===== passe 10/12 ===== */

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
