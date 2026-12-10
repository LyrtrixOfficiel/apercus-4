/* Famille « ongles », DA « Bonbon, fantaisie maximaliste » (Kazura, 09/12/2026).
   Toute la maquette est écrite ici à partir de window.FICHE (voir _outils/generer.py et LISEZ-MOI.md).
   Script classique, sans module : la page s'ouvre aussi depuis le disque (file://).
   Le réglage « réduire les animations » du système n'est jamais lu : seul ?calme=1 calme la page. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var calme = H.classList.contains('calme');
  var Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function chiffres(n) { return String(n || '').replace(/\D/g, '').replace(/^33/, '0'); }
  function telFr(n) { return n.replace(/(\d\d)(?=\d)/g, '$1 '); }
  function telUrl(n) { return '+33' + n.slice(1); }
  function minus(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function graine(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  var rnd = (function (g) { return function () { g = (g + 0x6D2B79F5) | 0; var t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })(graine(F.slug || 'kazura'));
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function eoBack(t) { var c = 1.70158 * 1.25; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  function eoElas(t) { return t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1; }
  function eio(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  /* ================= la fiche ================= */
  var nom = F.nom || 'Votre onglerie';
  var ville = F.ville || '';
  var metier = F.metier || 'Prothésiste ongulaire';
  var domicile = !!F.domicile || /domicile/i.test(metier);
  var metierCourt = metier.replace(/\s*à domicile\s*/i, ' ').replace(/\s+/g, ' ').trim();
  var metierLigne = metierCourt + (domicile ? ' à domicile' : '');
  var ouLigne = domicile ? 'autour de ' + ville : 'à ' + ville;
  var prenom = F.prenom || '';
  var mobile = chiffres(F.mobile), fixe = chiffres(F.fixe);
  var tel = mobile || fixe;
  var mail = F.mail || '';
  var insta = String(F.instagram || '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/[\/?].*$/, '').replace(/^@/, '');
  var instaUrl = insta ? 'https://www.instagram.com/' + encodeURIComponent(insta) + '/' : '';
  var communes = (F.communes || []).filter(Boolean);
  var horaires = (F.horaires || []).filter(Boolean);
  var PH = F.ph || {};
  var VOS = F.vos || [];
  var illu = VOS.length < 13;

  /* Les photos : celles du prospect prennent d'abord ces emplacements. */
  var ORDRE_VOS = ['h1', 'g1', 'h2', 'g2', 'g3', domicile ? 'dom1' : 'sal1', 'g4', 'g5', 'g6', 'g7', 'g8', 'g9', 'g10'];
  var SLOT = {};
  VOS.forEach(function (v, i) { if (i < ORDRE_VOS.length) SLOT[ORDRE_VOS[i]] = { f: v.f, vos: true }; });
  function src(slot, petit) {
    if (SLOT[slot]) return SLOT[slot].f;
    var k = PH[slot] || 'nailart-01';
    return '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp';
  }
  function photo(slot, cls, alt, petit) { return '<img class="ph ' + (cls || '') + '" src="' + src(slot, petit) + '" alt="' + e(alt || '') + '" loading="lazy" decoding="async">'; }
  var galerie = [];
  VOS.forEach(function (v) { galerie.push({ f: v.f, vos: true }); });
  for (var gi = 1; gi <= 10; gi++) if (!SLOT['g' + gi]) galerie.push({ f: src('g' + gi, true) });
  function sticker(slot, cls) { var k = PH[slot] || 'main-02'; return '<img class="stk ' + (cls || '') + '" src="../_commun/stickers/' + k + '-stk-450.webp" alt="" aria-hidden="true" decoding="async">'; }

  /* ================= les prestations ================= */
  var P = {
    gel: { t: 'Pose gel', d: 'Le gel est posé sur l’ongle naturel, ou sur une extension pour gagner en longueur, puis durci sous lampe. La forme est sculptée pour vous : des ongles solides, nets et brillants.', tenue: '3 à 4 semaines', seance: '1 h 30 à 2 h', l: ['Gel sur ongles naturels', 'Gel avec rallongement', 'Couleur ou french en plus'] },
    capsules: { t: 'Capsules', d: 'Une capsule fixée au bout de l’ongle donne tout de suite la longueur, puis le gel la rend solide et invisible. Des ongles longs, même quand les vôtres sont courts.', tenue: '3 à 4 semaines', seance: 'environ 2 h', l: ['Capsules et gel', 'Capsules avec couleur', 'Réparation d’un ongle'] },
    semi: { t: 'Semi-permanent', d: 'Un vernis qui sèche sous lampe : pas d’attente, pas de trace, et un brillant qui ne s’écaille pas. Posé sur vos ongles naturels, sans rallongement.', tenue: '2 à 3 semaines', seance: '45 min à 1 h', l: ['Semi-permanent mains', 'Semi-permanent pieds', 'French ou effet en plus'] },
    remplissage: { t: 'Remplissage', d: 'L’ongle pousse et laisse un espace à la base. On le comble, on reprend la longueur et la forme, on change de couleur si l’envie vous prend, sans tout refaire.', tenue: 'toutes les 3 à 4 semaines', seance: '1 h à 1 h 30', l: ['Remplissage gel', 'Remplissage et nouvelle couleur', 'Remplissage et nail art'] },
    nailart: { t: 'Nail art', d: 'Dessins, french colorée, chrome, baby boomer, paillettes : vos ongles deviennent un petit tableau. Venez avec une photo, elle est adaptée à vos ongles et à votre quotidien.', tenue: 'celle de la pose', seance: 'selon le motif', l: ['Déco sur un ou deux ongles', 'Déco sur tous les ongles', 'Chrome ou baby boomer'] },
    manucure: { t: 'Manucure', d: 'Le soin des mains : limage, cuticules repoussées en douceur, polissage, crème. Avec un vernis classique, ou simplement des ongles nets.', tenue: 'vernis classique : une semaine environ', seance: '30 à 45 min', l: ['Manucure simple', 'Manucure avec vernis', 'Soin des mains complet'] },
    pedicure: { t: 'Beauté des pieds', d: 'Bain, limage, cuticules, pieds adoucis, et la couleur qui va avec les sandales. Un soin esthétique, à ne pas confondre avec les soins d’un pédicure-podologue.', tenue: 'souvent un mois aux pieds', seance: '45 min à 1 h', l: ['Beauté des pieds', 'Pieds et semi-permanent', 'Semi-permanent seul'] },
    depose: { t: 'Dépose', d: 'Le gel ou le semi-permanent se retire en douceur, sans arracher ni abîmer l’ongle. Pour faire une pause, ou repartir sur une nouvelle pose.', tenue: 'vos ongles respirent', seance: '20 à 30 min', l: ['Dépose semi-permanent', 'Dépose gel ou capsules', 'Dépose et soin'] }
  };
  var presta = (F.prestations || []).filter(function (k) { return P[k]; });
  if (!presta.length) presta = domicile ? ['semi', 'gel', 'remplissage', 'manucure', 'depose'] : ['gel', 'semi', 'remplissage', 'nailart', 'manucure', 'depose'];
  if (/nail\s*art/i.test(metier) && presta.indexOf('nailart') < 0) presta.push('nailart');
  var COUL = ['p', 's', 't', 'u'];

  /* ================= les teintes, formes, finitions du studio ================= */
  var TEINTES = [
    { n: 'Rose bonbon', c: '#FF4FA3', s: '#D4237B' }, { n: 'Cerise', c: '#E3163C', s: '#9E0A26' }, { n: 'Fraise écrasée', c: '#FF6F6F', s: '#E0434B' },
    { n: 'Abricot', c: '#FF9C4A', s: '#E2722A' }, { n: 'Citron', c: '#FFDB3A', s: '#E8B714' }, { n: 'Pomme', c: '#79D84E', s: '#4AAE2C' },
    { n: 'Menthe', c: '#45DDB8', s: '#1FAF8D' }, { n: 'Glacier', c: '#7AD3FF', s: '#3EA7E3' }, { n: 'Myrtille', c: '#4E62F0', s: '#2B3BC0' },
    { n: 'Lilas', c: '#B98CFF', s: '#8A5BE0' }, { n: 'Guimauve', c: '#FFC9DE', s: '#F39CBD' }, { n: 'Lait', c: '#F7EEE4', s: '#DDCDBD' }, { n: 'Réglisse', c: '#2A2228', s: '#0D0A0C' }
  ];
  var FORMES = { amande: 'Amande', carree: 'Carrée', ballerine: 'Ballerine', ronde: 'Ronde' };
  var LONGUEURS = { court: ['Courte', 1.08], moyen: ['Moyenne', 1.5], long: ['Longue', 1.95] };
  var FINITIONS = { brillant: 'Brillant', mat: 'Mat', chrome: 'Chrome', paillettes: 'Paillettes' };
  var PAL = H.getAttribute('data-palette') || 'fraise';
  var T0 = { fraise: 0, pomme: 5, lilas: 9, glacier: 7, cerise: 1 }[PAL] || 0;
  var choix = { f: 'amande', l: 'moyen', t: T0, fi: 'brillant', p: '', j: -2, m: -1 };

  function cheminOngle(f, L) {
    var T = -100 * L;
    var base = ' L50,0 C50,15 -50,15 -50,0 Z';
    if (f === 'carree') return 'M-50,0 L-50,' + (T + 14) + ' Q-50,' + T + ' -36,' + T + ' L36,' + T + ' Q50,' + T + ' 50,' + (T + 14) + base;
    if (f === 'ronde') return 'M-50,0 L-50,' + (T + 48) + ' C-50,' + (T + 18) + ' -28,' + T + ' 0,' + T + ' C28,' + T + ' 50,' + (T + 18) + ' 50,' + (T + 48) + base;
    if (f === 'ballerine') return 'M-50,0 L-50,' + (T * .42) + ' L-27,' + (T + 6) + ' Q-26,' + T + ' -20,' + T + ' L20,' + T + ' Q26,' + T + ' 27,' + (T + 6) + ' L50,' + (T * .42) + base;
    return 'M-50,0 C-50,' + (T * .45) + ' -40,' + (T + 34) + ' -9,' + (T + 3) + ' Q0,' + (T - 2) + ' 9,' + (T + 3) + ' C40,' + (T + 34) + ' 50,' + (T * .45) + ' 50,0' + base; /* 10/12 : il manquait le point d'arrivée, l'amande ne se dessinait qu'à moitié */
  }
  /* La main du studio (main-09 détourée avec son liseré, 940 x 788) : cuticule (x, y), pointe (x, y), largeur, mesurées sur la photo. */
  var ONGLES = [[129.7, 622.5, 46, 585.3, 40], [282.2, 224.6, 272.9, 145.5, 55], [470.9, 133.4, 472.8, 52.5, 66], [629, 193.9, 633.7, 114.8, 60], [861.5, 375.2, 875.4, 308.2, 49]];
  function grpOngle(o, i, couche, id) {
    var L = Math.sqrt((o[2] - o[0]) * (o[2] - o[0]) + (o[3] - o[1]) * (o[3] - o[1]));
    var th = Math.atan2(o[2] - o[0], -(o[3] - o[1])) * 180 / Math.PI;
    var tr = 'translate(' + o[0] + ' ' + (o[1] + 4) + ') rotate(' + th.toFixed(1) + ') scale(' + (o[4] * 1.1 / 100).toFixed(3) + ' ' + (L * 1.04 / 100).toFixed(3) + ')';
    if (couche === 'sous') return '<g transform="' + tr + '"><path class="on-sous" d=""/></g>';
    return '<g transform="' + tr + '"><g class="on" style="--i:' + i + '"><path class="on-f" d="" fill="url(#' + id + '-g)"/><path class="on-ch" d="" fill="url(#' + id + '-c)"/><path class="on-pa" d="" fill="url(#' + id + '-p)"/>' +
      '<path class="on-gl" d="M-30,-22 C-36,-50 -32,-80 -22,-96" /><ellipse class="on-pt" cx="16" cy="-70" rx="6" ry="10"/></g></g>';
  }
  var DEFS = '<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
    '<clipPath id="cp-amande" clipPathUnits="objectBoundingBox"><path d="M.5,0 C.84,.07 1,.34 1,.6 L1,.84 C1,.93 .93,1 .84,1 L.16,1 C.07,1 0,.93 0,.84 L0,.6 C0,.34 .16,.07 .5,0Z"/></clipPath>' +
    '<clipPath id="cp-ronde" clipPathUnits="objectBoundingBox"><path d="M0,.5 C0,.18 .22,0 .5,0 C.78,0 1,.18 1,.5 L1,.86 C1,.94 .94,1 .86,1 L.14,1 C.06,1 0,.94 0,.86Z"/></clipPath>' +
    '<clipPath id="cp-ballerine" clipPathUnits="objectBoundingBox"><path d="M.22,0 L.78,0 L1,.5 L1,.86 C1,.94 .94,1 .86,1 L.14,1 C.06,1 0,.94 0,.86 L0,.5Z"/></clipPath>' +
    '</defs></svg>';

  /* ================= petits morceaux ================= */
  function lab(t) { return '<p class="lab">' + t + '</p>'; }
  function bt(t, page, cls) { return '<a class="bt ' + (cls || '') + '" href="#' + page + '" data-page-lien="' + page + '">' + t + '</a>'; }
  function mots(t) { return t.split(' ').map(function (m) { return '<span class="mot">' + m.split('').map(function (c, i) { return '<span class="l" data-l="' + e(c) + '" style="--k:' + i + '">' + e(c) + '</span>'; }).join('') + '</span>'; }).join(' '); }
  function titre(t, cls) { return '<h2 class="dsp rv ' + (cls || '') + '">' + mots(t) + '</h2>'; }
  var appel = tel ? '<a class="bt clair" href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a>' : '';
  var accroche = F.accroche || F.description || (domicile ? 'Gel, semi-permanent et nail art, posés chez vous avec tout le matériel : des ongles qui brillent et qui tiennent, dans la couleur qui vous fait envie.' : 'Gel, semi-permanent, capsules et nail art : des ongles qui brillent, qui tiennent, et des couleurs qui donnent envie de croquer dedans.');

  var PAGES = [['accueil', 'Accueil'], ['carte', 'La carte'], ['studio', 'Le studio'], ['rdv', 'Rendez-vous']];
  var CONTENUS = {};

  /* ---------------- accueil ---------------- */
  var nomH = '<h1 class="nom dsp" id="nom-h">' + mots(nom) + '</h1>';
  var pastille = '<p class="pastille"><b>' + e(metierCourt) + '</b> ' + e(ouLigne) + '</p>';
  var boutons = '<div class="bts">' + bt('Composer ma pose', 'studio', 'plein') + appel + '</div>';
  CONTENUS.accueil =
    '<section class="heros dom">' +
    '<div class="h-fond" aria-hidden="true"><span class="h-am a1"></span><span class="h-am a2"></span></div>' +
    '<figure class="h-cadre" id="h-cadre">' + photo('h1', '', 'Des ongles laqués, en gros plan', window.innerWidth < 760) + '<span class="reflet" aria-hidden="true"></span></figure>' +
    '<div class="h-txt">' + pastille + nomH + '<p class="acc">' + e(accroche) + '</p>' + boutons + '</div>' +
    '<div class="h-stk" aria-hidden="true">' + sticker('st1', 's1') + sticker('st2', 's2') + '<figure class="mini">' + photo('h2', '', '', true) + '</figure></div>' +
    '</section>' +
    '<section class="pdj dom"><div class="pdj-main" id="pdj-main"></div><div class="pdj-t">' + lab('Le studio') + titre('Composez votre pose') +
    '<p class="rv">La forme, la longueur, la couleur, la finition : la main se vernit sous vos yeux, et votre choix part avec la demande de rendez-vous.</p>' +
    '<p class="pdj-n rv" aria-live="polite" id="pdj-n"></p>' + bt('Essayer', 'studio', 'plein rv') + '</div></section>' +
    '<section class="poses dom">' + lab('La carte') + '<ul class="poses-l">' + presta.map(function (k, i) {
      return '<li class="rv"><a href="#carte" data-page-lien="carte" data-ouvre="' + k + '" style="--c:var(--' + COUL[i % 4] + ')"><span class="dsp">' + P[k].t + '</span><small>' + P[k].tenue + '</small><figure>' + photo('p-' + k, '', '', true) + '</figure></a></li>';
    }).join('') + '</ul></section>' +
    '<section class="rem-b dom"><div>' + lab('Le prochain remplissage') + '<p class="rem-q rv">Posée aujourd’hui ? On se revoit le</p><p class="dsp rem-d rv" id="rem-acc"></p>' +
    bt('Calculer le mien', 'rdv', 'plein rv') + '</div></section>' +
    '<section class="vitrine dom">' + lab(VOS.length ? 'Mes réalisations' : 'La vitrine') + titre(insta ? '@' + insta : 'Les poses', 'vt-t') +
    '<div class="planche">' + galerie.slice(0, 9).map(function (g, i) { var fo = ['amande', 'ronde', 'ballerine', ''][i % 4]; return '<figure class="pl rv fo-' + (fo || 'carre') + '" style="--r:' + ((rnd() * 10 - 5).toFixed(1)) + 'deg"><img src="' + g.f + '" alt="Une pose d’ongles" loading="lazy" decoding="async"></figure>'; }).join('') + '</div>' +
    (insta ? '<p class="rv"><a class="bt plein" href="' + instaUrl + '" target="_blank" rel="noopener">Voir Instagram</a></p>' : '') +
    (VOS.length ? '' : '<p class="note">Photos d’illustration, à remplacer par vos réalisations.</p>') + '</section>' +
    '<section class="lieu dom">' + (domicile ?
      '<div>' + lab('À domicile') + titre('Je viens chez vous') + '<p class="rv">Avec la lampe, les limes neuves et toutes les couleurs, ' + e(ouLigne) + '.</p>' +
        '<ul class="communes rv">' + (communes.length ? communes.map(function (c) { return '<li>' + e(c) + '</li>'; }).join('') : '<li>' + e(ville) + '</li><li class="ici">Ici, vos communes</li>') + '</ul></div>' +
        '<figure class="lieu-ph rv">' + photo('dom1', '', 'Flacons de vernis', true) + '</figure>'
      : '<div>' + lab('Le salon') + '<p class="dsp adr rv">' + (F.adresse ? e(F.adresse) : ici('Ici, votre adresse')) + '</p><p class="rv">' + e((F.cp ? F.cp + ' ' : '') + ville) + '</p>' +
        '<ul class="hor rv">' + (horaires.length ? horaires.map(function (h) { return '<li>' + e(h) + '</li>'; }).join('') : '<li class="ici">Ici, vos horaires</li>') + '</ul></div>' +
        '<figure class="lieu-ph rv">' + photo('sal1', '', 'Le poste de pose', true) + '</figure>') + '</section>';

  /* ---------------- la carte : les bonbons ---------------- */
  CONTENUS.carte = '<section class="tete-p dom">' + lab('La carte') + '<h1 class="dsp geant">' + mots('La boîte') + '</h1>' +
    '<p class="intro">Chaque pose est un bonbon : touchez-en un pour le déballer.</p></section>' +
    '<section class="boite dom"><div class="bonbons" role="list">' + presta.map(function (k, i) {
      return '<button type="button" class="bb" role="listitem" data-p="' + k + '" aria-pressed="false" style="--c:var(--' + COUL[i % 4] + ');--r:' + ((i % 2 ? 1 : -1) * (2 + rnd() * 5)).toFixed(1) + 'deg">' +
        '<span class="bb-g" aria-hidden="true"></span><span class="bb-c"><span class="dsp">' + P[k].t + '</span></span><span class="bb-d" aria-hidden="true"></span></button>';
    }).join('') + '</div>' +
    '<article class="ouvert" id="ouvert" aria-live="polite"></article></section>' +
    '<section class="hyg dom">' + lab('Côté hygiène') + titre('Propre, net, sûr') +
    '<ul class="hyg-l">' + ['Des limes et des polissoirs neufs pour chaque cliente.', 'Les outils en métal nettoyés et désinfectés après chaque pose.', 'Des produits de qualité professionnelle, posés dans les règles.', 'Un ongle abîmé ou une peau irritée : on attend, on soigne d’abord.'].map(function (t) { return '<li class="rv">' + t + '</li>'; }).join('') + '</ul></section>';

  function ouvertHTML(k) {
    var i = presta.indexOf(k), p = P[k];
    return '<figure class="ov-ph" style="--c:var(--' + COUL[i % 4] + ')">' + photo('p-' + k, '', p.t, true) + '</figure>' +
      '<div class="ov-t"><h2 class="dsp">' + mots(p.t) + '</h2><p>' + p.d + '</p>' +
      '<dl class="ov-i"><div><dt>Tenue</dt><dd>' + p.tenue + '</dd></div><div><dt>Séance</dt><dd>' + p.seance + '</dd></div></dl>' +
      '<ul class="tarifs">' + p.l.map(function (l) { return '<li><span>' + l + '</span><span class="ici">Ici, votre tarif</span></li>'; }).join('') + '</ul>' +
      '<p class="petit">Les durées sont celles du métier, en général.</p>' +
      '<div class="bts"><a class="bt plein" href="#rdv" data-page-lien="rdv" data-presta="' + k + '">Demander un rendez-vous</a>' + bt('Composer ma pose', 'studio', 'clair') + '</div></div>';
  }

  /* ---------------- le studio ---------------- */
  function mainSVG(id) {
    return '<svg class="main" id="' + id + '" viewBox="0 0 940 788" role="img" aria-label="Une main dont les ongles prennent la pose choisie">' +
      '<defs>' +
    '<linearGradient id="' + id + '-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--oc)"/><stop offset="1" style="stop-color:var(--os)"/></linearGradient>' +
    '<linearGradient id="' + id + '-c" x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".22" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".75"/><stop offset=".55" stop-color="#000" stop-opacity=".12"/><stop offset=".78" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>' +
    '<pattern id="' + id + '-p" width="34" height="34" patternUnits="userSpaceOnUse">' + (function () { var s = '', r = (function (g) { return function () { g = (g * 16807) % 2147483647; return g / 2147483647; }; })(7); for (var k = 0; k < 16; k++) s += '<circle cx="' + (r() * 34).toFixed(1) + '" cy="' + (r() * 34).toFixed(1) + '" r="' + (1.4 + r() * 2.6).toFixed(1) + '" fill="' + (r() > .45 ? '#fff' : 'rgba(255,255,255,.55)') + '"/>'; return s; })() + '</pattern>' +
    '</defs><g class="sous">' + ONGLES.map(function (o, i) { return grpOngle(o, i, 'sous', id); }).join('') + '</g>' +
      '<image href="../_commun/stickers/main-09-stk.webp" x="0" y="0" width="940" height="788"/>' +
      '<g class="dessus">' + ONGLES.map(function (o, i) { return grpOngle(o, i, '', id); }).join('') + '</g></svg>';
  }
  function puces(nomC, obj, cle) { return Object.keys(obj).map(function (k) { return '<button type="button" class="pu" data-' + nomC + '="' + k + '" aria-pressed="' + (choix[cle] === k) + '">' + (Array.isArray(obj[k]) ? obj[k][0] : obj[k]) + '</button>'; }).join(''); }
  CONTENUS.studio = '<section class="tete-p dom">' + lab('Le studio') + '<h1 class="dsp geant">' + mots('Votre pose') + '</h1>' +
    '<p class="intro">Choisissez, la main se vernit. Votre pose part ensuite avec la demande de rendez-vous.</p></section>' +
    '<section class="studio dom"><div class="st-vis"><div class="st-scene">' + mainSVG('main-st') + '</div>' +
    '<p class="st-res" aria-live="polite" id="st-res"></p><p class="note">Photo d’illustration.</p></div>' +
    '<div class="st-ctl">' +
    '<fieldset><legend>La forme</legend><div class="formes">' + Object.keys(FORMES).map(function (k) {
      return '<button type="button" class="fo" data-f="' + k + '" aria-pressed="' + (choix.f === k) + '"><svg viewBox="-60 -205 120 225" aria-hidden="true"><path d="' + cheminOngle(k, 1.7) + '"/></svg><span>' + FORMES[k] + '</span></button>';
    }).join('') + '</div></fieldset>' +
    '<fieldset><legend>La longueur</legend><div class="puces">' + puces('l', LONGUEURS, 'l') + '</div></fieldset>' +
    '<fieldset><legend>La couleur</legend><div class="teintes">' + TEINTES.map(function (t, i) { return '<button type="button" class="te" data-t="' + i + '" aria-pressed="' + (choix.t === i) + '" title="' + t.n + '" style="--tc:' + t.c + ';--ts:' + t.s + '"><span class="sr">' + t.n + '</span></button>'; }).join('') + '</div></fieldset>' +
    '<fieldset><legend>La finition</legend><div class="puces">' + puces('fi', FINITIONS, 'fi') + '</div></fieldset>' +
    '<div class="bts"><a class="bt plein" href="#rdv" data-page-lien="rdv">Demander cette pose</a><button type="button" class="bt clair" id="hasard">Au hasard</button></div>' +
    '</div></section>';

  /* ---------------- rendez-vous ---------------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JC = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var JL = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var auj = new Date(); auj.setHours(12, 0, 0, 0);
  function plus(d, n) { return new Date(d.getTime() + n * 864e5); }
  function dateL(d) { return JL[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()]; }
  var jours = [];
  for (var dj = 1; jours.length < 12 && dj < 20; dj++) { var dd = plus(auj, dj); if (dd.getDay() !== 0) jours.push(dd); }
  var MOMENTS = ['Le matin', 'Le midi', 'L’après-midi', 'En fin de journée'];
  var FAQ = [
    ['Combien de temps dure un rendez-vous ?', 'Une heure environ pour un semi-permanent, une heure et demie à deux heures pour une pose gel ou capsules. Le nail art ajoute un peu de temps selon le motif.'],
    ['Je peux venir avec une photo ?', 'Oui, c’est même le plus simple. Envoyez-la avec votre demande : elle sera adaptée à vos ongles.'],
    ['Mes ongles sont courts ou abîmés : c’est possible ?', 'Souvent, oui. On regarde vos ongles au premier rendez-vous et on choisit la pose qui les respecte, quitte à commencer par un soin.'],
    ['Et si un ongle casse ou se soulève ?', 'Prévenez sans attendre et ne le grattez pas : un ongle se répare vite.']
  ];
  var ILYA = [['Aujourd’hui', 0], ['Il y a 1 semaine', 7], ['Il y a 2 semaines', 14], ['Il y a 3 semaines', 21]];
  CONTENUS.rdv = '<section class="tete-p dom">' + lab('Rendez-vous') + '<h1 class="dsp geant">' + mots('On se voit ?') + '</h1>' +
    '<p class="intro">Calculez votre prochain remplissage, puis envoyez votre demande : ' + (domicile ? 'je vous confirme' : 'on vous confirme') + ' l’heure.</p></section>' +
    '<section class="remp dom"><div class="rp-t">' + lab('Le prochain remplissage') + '<p class="rp-q">Votre dernière pose date de :</p><div class="puces" id="ilya">' +
    ILYA.map(function (x, i) { return '<button type="button" class="pu" data-ilya="' + x[1] + '" aria-pressed="' + (i === 0) + '">' + x[0] + '</button>'; }).join('') + '</div>' +
    '<label class="rp-dt">ou le <input type="date" id="rp-date"></label>' +
    '<p class="rp-r">Votre remplissage, trois semaines après :</p><p class="dsp rp-d" id="rp-d"></p><p class="rp-n" id="rp-n"></p>' +
    '<button type="button" class="bt plein" id="rp-ok">Demander ce jour-là</button></div>' +
    '<div class="rp-vis" aria-hidden="true"><svg viewBox="-70 -230 140 260"><path class="rp-o" d="' + cheminOngle('amande', 2) + '"/><path class="rp-rep" id="rp-rep" d="M-52,2 L-52,-20 C-20,-30 20,-30 52,-20 L52,2 Z"/><path class="rp-gl" d="M-30,-40 C-36,-90 -30,-150 -14,-185"/></svg>' +
    '<ol class="rp-sem"><li>sem. 1</li><li>sem. 2</li><li>sem. 3</li></ol></div></section>' +
    '<section class="dem dom" id="dem">' + lab('Prestation, jour, moment') + titre('Votre demande') +
    '<form class="dem-f" id="dem-f" novalidate>' +
    '<fieldset><legend>La prestation</legend><div class="puces">' + presta.map(function (k) { return '<button type="button" class="pu" data-p="' + k + '" aria-pressed="false">' + P[k].t + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset><legend>Le jour souhaité</legend><div class="jours" id="jours"></div></fieldset>' +
    '<fieldset><legend>Le moment</legend><div class="puces">' + MOMENTS.map(function (m, i) { return '<button type="button" class="pu" data-m="' + i + '" aria-pressed="false">' + m + '</button>'; }).join('') + '</div></fieldset>' +
    '<label class="ch">Votre prénom<input id="d-prenom" type="text" autocomplete="given-name" maxlength="40"></label>' +
    '<label class="ch">Un mot <small>facultatif</small><textarea id="d-mot" rows="2" maxlength="300"></textarea></label>' +
    '<div class="ticket"><p class="lab">Votre message</p><p class="msg" id="msg"></p><div class="bts">' +
    (mobile ? '<a class="bt plein" id="d-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt ' + (mobile ? 'clair' : 'plein') + '" id="d-mail" href="#">Envoyer par e-mail</a>' : '') +
    (!mobile && !mail ? (fixe ? '<a class="bt plein" href="tel:' + telUrl(fixe) + '">Appeler le ' + telFr(fixe) + '</a>' : ici('Ici, votre numéro ou votre e-mail')) : '') +
    '</div><p class="petit">Rien ne part tout seul : le message s’ouvre sur votre téléphone, vous le relisez et vous l’envoyez.</p></div></form></section>' +
    '<section class="faq dom">' + lab('Questions fréquentes') + '<div>' + FAQ.map(function (q) { return '<details class="rv"><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></section>';

  /* ================= la page entière ================= */
  var PLUS = ['La carte cadeau', 'Les ongles de mariée', 'Les collections de saison', 'Vos avis clientes', 'Les formations', 'La boutique de soins'];
  var credits = (F.credits || []).join(', ');
  var ouv = H.classList.contains('ouverture-active') && !calme && (!location.hash || location.hash === '#accueil');
  document.body.insertAdjacentHTML('afterbegin', DEFS +
    '<div class="apercu"><a class="kz-a" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '</a><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p></div>' +
    '<header class="tete" id="tete"><a class="marque" href="#accueil" data-page-lien="accueil"><b class="dsp">' + e(nom) + '</b><small>' + e(metierLigne) + '</small></a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a>'; }).join('') + '</nav>' +
    '<div class="tete-d"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<button class="bt-menu" id="bt-menu" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-label="Menu" hidden><div class="menu-l">' + PAGES.map(function (p, i) { return '<a class="dsp" href="#' + p[0] + '" data-page-lien="' + p[0] + '" style="--i:' + i + ';--c:var(--' + COUL[i % 4] + ')">' + p[1] + '</a>'; }).join('') + '</div>' +
    '<div class="bts">' + appel + '<button class="bt plein" type="button" id="menu-f">Fermer</button></div></nav>' +
    '<main id="contenu" tabindex="-1">' + PAGES.map(function (p) { return '<div class="page" data-page="' + p[0] + '">' + CONTENUS[p[0]] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><div class="pied-n"><p class="dsp">' + e(nom) + '</p><p>' + e(metierLigne) + ' ' + e(ouLigne) + '</p>' +
    (tel ? '<p><a href="tel:' + telUrl(tel) + '">' + telFr(tel) + '</a></p>' : '') + (mail ? '<p><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') +
    (instaUrl ? '<p><a href="' + instaUrl + '" target="_blank" rel="noopener">Instagram @' + e(insta) + '</a></p>' : '') + '</div>' +
    '<div class="pied-p"><p class="lab">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p[0] + '" data-page-lien="' + p[0] + '">' + p[1] + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="pied-p"><p class="lab">Votre site peut avoir autant de pages que vous voulez</p><ul>' + PLUS.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></div>' +
    '<div class="pied-bas"><p class="cred">' + (credits ? 'Photos : ' + e(credits) + ' (Pexels).' : '') + (illu ? ' Photos d’illustration, à remplacer par les vôtres.' : '') + (presta.indexOf('pedicure') >= 0 ? ' La beauté des pieds proposée ici est esthétique.' : '') + '</p>' +
    '<a class="kzp" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Site imaginé par Kazura</span></a>' +
    '<p class="mot-k">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>' +
    '<div class="passe" id="passe" aria-hidden="true"><svg class="ps-am" viewBox="0 0 100 130" preserveAspectRatio="none"><path d="M50,0 C84,9 100,44 100,78 L100,109 C100,121 91,130 80,130 L20,130 C9,130 0,121 0,109 L0,78 C0,44 16,9 50,0Z"/></svg><p class="ps-t dsp"></p></div>' +
    (ouv ? '<div class="ouv" id="ouv" aria-hidden="true"></div>' : ''));

  /* ================= les mouvements ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .95, touchMultiplier: 1.1 });
  function versY(y, vite) { if (lenis) lenis.scrollTo(y, { immediate: !!vite, force: true }); else window.scrollTo(0, y); }
  if (lenis) (function boucle(t) { lenis.raf(t); requestAnimationFrame(boucle); })(performance.now());

  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: .01 }) : null;
  function observer() { $$('.page.active .rv:not(.vu), .page.active .dsp.rv:not(.vu)').forEach(function (el) { if (vigie && !calme) vigie.observe(el); else el.classList.add('vu'); }); }

  /* Le nom en logotype : la taille s'ajuste au mot le plus long, mesuré une fois (et au redimensionnement). */
  function ajuste() {
    $$('.nom, .vt-t, .pied-n .dsp').forEach(function (n) {
      if (!n.offsetParent) return;
      var cs = getComputedStyle(n.parentNode);
      var box = n.parentNode.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      n.style.fontSize = '';
      var fs = parseFloat(getComputedStyle(n).fontSize);
      var max = 0; $$('.mot', n).forEach(function (m) { max = Math.max(max, m.getBoundingClientRect().width); });
      if (max > box * .98) n.style.fontSize = Math.max(26, fs * box * .96 / max) + 'px';
    });
  }

  /* ---------------- pages ---------------- */
  var courante = '';
  function montre(id, sansAnim) {
    if (!CONTENUS[id]) id = 'accueil';
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-page') === id); });
    $$('[data-page-lien]').forEach(function (a) { if (a.closest('.nav, .menu')) a.classList.toggle('ici-p', a.getAttribute('data-page-lien') === id); });
    courante = id; versY(0, true); observer(); ajuste();
    if (id === 'carte' && !$('#ouvert').innerHTML) deballe(presta[0], true);
    pdjActif = id === 'accueil';
  }
  var enPassage = false;
  function va(id) {
    if (id === courante || enPassage) { if (id === courante) versY(0); return; }
    fermeMenu();
    if (calme) { montre(id); history.replaceState(null, '', '#' + id); return; }
    enPassage = true;
    var ps = $('#passe'), i = PAGES.map(function (p) { return p[0]; }).indexOf(id);
    ps.style.setProperty('--c', 'var(--' + COUL[(i + 1) % 4] + ')');
    /* 10/12 : le bonbon qui tombe porte le nom de l'onglerie (plus le mot de l'onglet qu'on vient de cliquer), réduit s'il dépasse */ var pst = $('.ps-t', ps); pst.innerHTML = mots(nom); pst.style.fontSize = ''; for (var k = 0; k < 10 && (pst.scrollWidth > innerWidth * 0.9 || pst.offsetHeight > innerHeight * 0.55); k++) pst.style.fontSize = (parseFloat(getComputedStyle(pst).fontSize) * 0.88) + 'px';
    ps.classList.remove('sort'); ps.classList.add('entre');
    setTimeout(function () { montre(id); history.replaceState(null, '', '#' + id); ps.classList.add('sort'); }, 620);
    setTimeout(function () { ps.classList.remove('entre', 'sort'); enPassage = false; }, 1350);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-page-lien]');
    if (!a) return;
    ev.preventDefault();
    var o = a.getAttribute('data-ouvre'); if (o) setTimeout(function () { deballe(o, true); }, 700);
    var pr = a.getAttribute('data-presta'); if (pr) setTimeout(function () { choisitP(pr); }, 700);
    va(a.getAttribute('data-page-lien'));
  });
  var menu = $('#menu'), btm = $('#bt-menu');
  function fermeMenu() { if (!menu.hidden) { menu.hidden = true; btm.setAttribute('aria-expanded', 'false'); H.classList.remove('menu-ouvert'); if (lenis) lenis.start(); } }
  btm.addEventListener('click', function () { if (menu.hidden) { menu.hidden = false; btm.setAttribute('aria-expanded', 'true'); H.classList.add('menu-ouvert'); if (lenis) lenis.stop(); } else fermeMenu(); });
  $('#menu-f').addEventListener('click', fermeMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermeMenu(); });
  var tete = $('#tete'), basse = false;
  window.addEventListener('scroll', function () { var b = window.scrollY > 40; if (b !== basse) { basse = b; tete.classList.toggle('roule', b); } }, { passive: true });

  /* ---------------- la carte : déballer ---------------- */
  function deballe(k, direct) {
    var b = $('.bb[data-p="' + k + '"]'); if (!b) return;
    $$('.bb').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    b.classList.add('deballe');
    var ov = $('#ouvert');
    ov.classList.remove('pop'); void ov.offsetWidth;
    ov.innerHTML = ouvertHTML(k); ov.classList.add('pop');
    if (!direct && window.innerWidth < 900) versY(window.scrollY + ov.getBoundingClientRect().top - 90);
  }
  $$('.bb').forEach(function (b) { b.addEventListener('click', function () { deballe(b.getAttribute('data-p')); }); });

  /* ---------------- le studio : peindre la main ---------------- */
  function peint(svg, c, anime) {
    if (!svg) return;
    var t = TEINTES[c.t], d = cheminOngle(c.f, LONGUEURS[c.l][1]);
    svg.style.setProperty('--oc', t.c); svg.style.setProperty('--os', t.s);
    svg.setAttribute('data-fi', c.fi);
    $$('path.on-f, path.on-ch, path.on-pa, path.on-sous', svg).forEach(function (p) { p.setAttribute('d', d); });
    $$('.on-gl', svg).forEach(function (p) { var L = LONGUEURS[c.l][1]; p.setAttribute('d', 'M-30,-18 C-37,' + (-40 * L) + ' -33,' + (-70 * L) + ' -20,' + (-92 * L)); });
    $$('.on-pt', svg).forEach(function (p) { p.setAttribute('cy', String(-78 * LONGUEURS[c.l][1])); });
    if (anime && !calme) { svg.classList.remove('vernit'); void svg.getBoundingClientRect(); svg.classList.add('vernit'); }
  }
  function resume(c) { return FORMES[c.f] + ', ' + minus(LONGUEURS[c.l][0]) + ', ' + minus(TEINTES[c.t].n) + ', ' + minus(FINITIONS[c.fi]); }
  function majStudio(anime) {
    peint($('#main-st'), choix, anime);
    $('#st-res').innerHTML = '<b>' + TEINTES[choix.t].n + '</b> ' + e(FORMES[choix.f].toLowerCase() + ', ' + minus(LONGUEURS[choix.l][0]) + ', ' + minus(FINITIONS[choix.fi]));
    $$('.fo').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === choix.f)); b.style.setProperty('--tc', TEINTES[choix.t].c); });
    $$('.te').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-t') === choix.t)); });
    $$('.studio [data-l]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-l') === choix.l)); });
    $$('.studio [data-fi]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-fi') === choix.fi)); });
    message();
  }
  $('.studio').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.id === 'hasard') { choix.f = Object.keys(FORMES)[Math.floor(Math.random() * 4)]; choix.l = Object.keys(LONGUEURS)[Math.floor(Math.random() * 3)]; choix.t = Math.floor(Math.random() * TEINTES.length); choix.fi = Object.keys(FINITIONS)[Math.floor(Math.random() * 4)]; }
    else if (b.hasAttribute('data-f')) choix.f = b.getAttribute('data-f');
    else if (b.hasAttribute('data-l')) choix.l = b.getAttribute('data-l');
    else if (b.hasAttribute('data-t')) choix.t = +b.getAttribute('data-t');
    else if (b.hasAttribute('data-fi')) choix.fi = b.getAttribute('data-fi');
    else return;
    majStudio(true);
  });

  /* La pose du jour, sur l'accueil : la main change de pose toute seule, seulement quand on la voit. */
  $('#pdj-main').innerHTML = mainSVG('main-pdj');
  var PDJ = [{ f: 'amande', l: 'moyen', t: T0, fi: 'brillant' }, { f: 'ballerine', l: 'long', t: 9, fi: 'chrome' }, { f: 'ronde', l: 'court', t: 4, fi: 'paillettes' }, { f: 'carree', l: 'moyen', t: 1, fi: 'mat' }, { f: 'amande', l: 'long', t: 6, fi: 'brillant' }];
  var pdjI = 0, pdjActif = true, pdjVu = false;
  function pdj() { var c = PDJ[pdjI % PDJ.length]; peint($('#main-pdj'), c, true); $('#pdj-n').textContent = resume(c); }
  pdj();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { pdjVu = es[0].isIntersecting; }).observe($('#pdj-main'));
  if (!calme) setInterval(function () { if (pdjVu && pdjActif && !document.hidden) { pdjI++; pdj(); } }, 2600);

  /* ---------------- remplissage ---------------- */
  var derniere = new Date(auj);
  function majRemp() {
    var r = plus(derniere, 21);
    if (r < auj) r = new Date(auj.getTime() + 864e5);
    var jr = Math.round((r - auj) / 864e5);
    if (r.getDay() === 0) r = plus(r, -1);
    $('#rp-d').innerHTML = mots(dateL(r));
    $('#rp-n').textContent = jr <= 1 ? 'C’est le moment : demandez vite un créneau.' : 'Dans ' + jr + ' jours, en général entre 3 et 4 semaines après la pose.';
    var ecoule = cl((auj - derniere) / 864e5 / 21, 0, 1);
    $('#rp-rep').style.transform = 'scaleY(' + (0.15 + ecoule * 1.6).toFixed(2) + ')';
    remDate = r;
  }
  var remDate = plus(auj, 21);
  $('#rem-acc').innerHTML = mots(dateL(plus(auj, 21).getDay() === 0 ? plus(auj, 20) : plus(auj, 21)));
  $('#ilya').addEventListener('click', function (ev) { var b = ev.target.closest('[data-ilya]'); if (!b) return; derniere = plus(auj, -b.getAttribute('data-ilya')); $$('#ilya .pu').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); majRemp(); });
  $('#rp-date').max = auj.toISOString().slice(0, 10);
  $('#rp-date').addEventListener('change', function () { var v = this.value; if (!v) return; var p = v.split('-'); derniere = new Date(+p[0], +p[1] - 1, +p[2], 12); $$('#ilya .pu').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); }); majRemp(); });
  $('#rp-ok').addEventListener('click', function () { if (presta.indexOf('remplissage') >= 0) choix.p = 'remplissage'; choix.j = -3; joursHTML(); majPuces(); message(); versY(window.scrollY + $('#dem').getBoundingClientRect().top - 80); });
  majRemp();

  /* ---------------- la demande ---------------- */
  function joursHTML() {
    var h = jours.map(function (d, i) { return '<button type="button" class="jr" data-j="' + i + '" aria-pressed="' + (choix.j === i) + '"><small>' + JC[d.getDay()] + '</small><b>' + d.getDate() + '</b></button>'; }).join('');
    h += '<button type="button" class="jr rj" data-j="-3" aria-pressed="' + (choix.j === -3) + '"><small>remplissage</small><b>' + remDate.getDate() + ' ' + ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][remDate.getMonth()] + '</b></button>';
    h += '<button type="button" class="jr pi" data-j="-1" aria-pressed="' + (choix.j === -1) + '"><small>jour</small><b>Peu importe</b></button>';
    $('#jours').innerHTML = h;
  }
  function choisitP(k) { choix.p = k; majPuces(); message(); }
  function majPuces() { $$('.dem [data-p]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-p') === choix.p)); }); $$('.dem [data-m]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-m') === choix.m)); }); }
  $('#dem-f').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-p')) choix.p = b.getAttribute('data-p') === choix.p ? '' : b.getAttribute('data-p');
    else if (b.hasAttribute('data-j')) { choix.j = +b.getAttribute('data-j'); joursHTML(); }
    else if (b.hasAttribute('data-m')) choix.m = +b.getAttribute('data-m');
    else return;
    majPuces(); message();
  });
  $('#dem-f').addEventListener('input', message);
  $('#dem-f').addEventListener('submit', function (ev) { ev.preventDefault(); });
  function message() {
    var pr = ($('#d-prenom') || {}).value || '', mot = ($('#d-mot') || {}).value || '';
    var s = 'Bonjour' + (prenom ? ' ' + prenom : '') + ', je voudrais prendre rendez-vous' + (choix.p ? ' pour ' + (choix.p === 'remplissage' || choix.p === 'nailart' ? 'un ' : choix.p === 'depose' || choix.p === 'manucure' || choix.p === 'pedicure' ? 'une ' : choix.p === 'capsules' ? 'des ' : 'un ') + minus(P[choix.p].t) : '') + '. ';
    s += 'Ma pose : ' + minus(resume(choix)) + '. ';
    if (choix.j >= 0) s += 'Je suis disponible le ' + dateL(jours[choix.j]);
    else if (choix.j === -3) s += 'Pour mon remplissage, le ' + dateL(remDate) + ' m’irait bien';
    else s += 'Je suis disponible le jour qui vous arrange';
    s += choix.m >= 0 ? ', plutôt ' + minus(MOMENTS[choix.m]).replace('le ', 'le ').replace('l’', 'l’') + '. ' : '. ';
    if (pr.trim()) s += 'Je m’appelle ' + pr.trim() + '. ';
    if (mot.trim()) s += mot.trim();
    s = s.trim();
    var m = $('#msg'); if (m) m.textContent = s;
    var sms = $('#d-sms'); if (sms) sms.href = 'sms:' + telUrl(mobile) + '?&body=' + encodeURIComponent(s);
    var ml = $('#d-mail'); if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(s);
  }
  joursHTML(); majStudio(false);

  /* ---------------- l'ouverture ---------------- */
  var ouvT = (Q.match(/[?&]ouverture=([\d.]+)/) || [])[1];
  var lent = +((Q.match(/[?&]lent=([\d.]+)/) || [])[1] || 1);
  function finOuverture() { H.classList.remove('ouverture-active', 'ouvre'); var o = $('#ouv'); if (o) o.remove(); var n = $('#nom-h'); n.style.transform = ''; $('#h-cadre').style.opacity = ''; H.classList.add('pose', 'colle'); $$('.l', n).forEach(function (l) { l.style.transform = ''; l.style.opacity = ''; }); if (lenis) lenis.start(); }
  function ouverture() {
    var o = $('#ouv'), n = $('#nom-h'), cadre = $('#h-cadre');
    if (!o) { H.classList.remove('ouverture-active'); return; }
    if (lenis) lenis.stop();
    H.classList.add('ouvre');
    var ls = $$('.l', n), N = ls.length;
    var rn = n.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
    var sc = Math.min(1.25, (vw * .86) / rn.width);
    var dx = vw / 2 - (rn.left + rn.width / 2), dy = vh / 2 - (rn.top + rn.height / 2);
    var rc = cadre.getBoundingClientRect();
    var fin = [rc.top, vw - rc.right, vh - rc.bottom, rc.left];
    function rendu(t) {
      if (t <= 1) {
        ls.forEach(function (l, i) { var a = cl((t - i / N * .78) / .22, 0, 1); l.style.opacity = a > 0 ? 1 : 0; l.style.transform = 'translateY(' + ((1 - eoElas(a)) * -1.1).toFixed(3) + 'em) scale(' + (.6 + .4 * eoElas(a)).toFixed(3) + ')'; });
        n.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sc + ')';
        o.style.clipPath = 'inset(0 round 0)'; o.style.opacity = 1; cadre.style.opacity = 0;
        H.classList.remove('pose');
      } else {
        var u = cl(t - 1, 0, 1), k = eoBack(cl(u / .8, 0, 1)), q = eio(cl(u / .7, 0, 1));
        ls.forEach(function (l) { l.style.opacity = 1; l.style.transform = ''; });
        n.style.transform = 'translate(' + (dx * (1 - k)) + 'px,' + (dy * (1 - k)) + 'px) scale(' + (sc + (1 - sc) * k) + ')';
        o.style.clipPath = 'inset(' + fin.map(function (v) { return (v * q).toFixed(1) + 'px'; }).join(' ') + ' round ' + (q * 40).toFixed(0) + '%)';
        o.style.opacity = String(1 - cl((u - .55) / .35, 0, 1));
        cadre.style.opacity = String(cl((u - .3) / .35, 0, 1));
        H.classList.toggle('pose', u > .38);
        H.classList.toggle('colle', u > .42);
      }
    }
    if (ouvT != null) { rendu(+ouvT); if (+ouvT >= 2) finOuverture(); return; }
    var pret = false, t0 = performance.now(), mini = 850 * lent, maxi = 2500 * lent, tp = 0;
    var attente = [document.fonts ? document.fonts.ready : Promise.resolve()];
    var img = $('img', cadre); if (img && !img.complete) attente.push(new Promise(function (ok) { img.onload = img.onerror = ok; }));
    Promise.all(attente).then(function () { pret = true; });
    (function pas(now) {
      var el = now - t0, t;
      if (!tp) { t = Math.min(el / mini, pret || el > maxi ? 1 : .9); if (t >= 1) tp = now; }
      if (tp) t = 1 + (now - tp) / (1100 * lent);
      rendu(Math.min(t, 2));
      if (t < 2) requestAnimationFrame(pas); else finOuverture();
    })(t0);
  }

  /* ---------------- départ ---------------- */
  var dep = (location.hash || '#accueil').slice(1);
  montre(CONTENUS[dep] ? dep : 'accueil', true);
  if (document.fonts) document.fonts.ready.then(ajuste);
  window.addEventListener('hashchange', function () { var h = location.hash.slice(1); if (CONTENUS[h] && h !== courante) va(h); });
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(ajuste, 150); });
  if (H.classList.contains('ouverture-active') && $('#ouv')) requestAnimationFrame(ouverture); else { H.classList.remove('ouverture-active'); H.classList.add('pose', 'colle'); }
})();

/* ===== Passe qualité du 10/12 : questions qui s'ouvrent en douceur, espaces insécables (pas de « ? » ou « : » seul en début de ligne) ===== */
(function () {
  var calme = document.documentElement.classList.contains('calme');
  function doux(d) {
    if (d.__doux) return; d.__doux = 1;
    var s = d.querySelector('summary'); if (!s) return;
    s.addEventListener('click', function (ev) {
      if (calme || !d.animate) return;
      ev.preventDefault();
      var c = getComputedStyle(d), bord = parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth) + parseFloat(c.paddingTop) + parseFloat(c.paddingBottom);
      var ferme = s.offsetHeight + bord, debut = d.offsetHeight, ouvrir = !d.open || d.__fermeture;
      if (d.__anim) d.__anim.cancel();
      d.style.overflowY = 'clip';
      if (ouvrir) { d.__fermeture = false; d.open = true; }
      else d.__fermeture = true;
      var fin = ouvrir ? d.scrollHeight + parseFloat(c.borderTopWidth) + parseFloat(c.borderBottomWidth) : ferme;
      var a = d.animate({ height: [debut + 'px', fin + 'px'] }, { duration: ouvrir ? 520 : 420, easing: 'cubic-bezier(.25,.8,.25,1)' });
      d.__anim = a;
      a.onfinish = function () { d.__anim = null; if (d.__fermeture) { d.open = false; d.__fermeture = false; } d.style.overflowY = ''; };
      a.oncancel = function () { d.style.overflowY = ''; };
    });
  }
  var NB = ' ', ESP = ' ';
  function insec(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), t, liste = [];
    while ((t = w.nextNode())) { var p = t.parentElement; if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName) || p.isContentEditable) continue; liste.push(t); }
    liste.forEach(function (t) {
      var v = t.data, n = v.replace(/[ \t\n]+([?!:;»])/g, NB + '$1').replace(/«[ \t\n]+/g, '«' + NB).replace(/(\d)[ \t\n]+(h|min|€|%|km|ans?\b)/g, '$1' + ESP + '$2').replace(/(\d)[ \t\n]+(\d{2}\b)/g, '$1' + ESP + '$2');
      if (n !== v) t.data = n;
    });
  }
  function tout() { document.querySelectorAll('details').forEach(doux); insec(document.body); }
  tout();
  var minu, mo = new MutationObserver(function () { clearTimeout(minu); minu = setTimeout(tout, 60); });
  mo.observe(document.body, { childList: true, subtree: true, characterData: true });
})();

/* 10/12 seconde passe : dans une liste ou une grille, les éléments apparaissent l'un après l'autre (cascade douce) */
(function () {
  function cascade() {
    var vus = [];
    document.querySelectorAll('.rv:not([data-cascade])').forEach(function (el) {
      var p = el.parentElement; if (!p || vus.indexOf(p) >= 0) return; vus.push(p);
      var fr = [].filter.call(p.children, function (c) { return c.classList.contains('rv'); });
      fr.forEach(function (c, i) {
        c.setAttribute('data-cascade', '');
        if (fr.length < 3 || c.classList.contains('vu') || getComputedStyle(c).transitionDelay !== '0s') return;
        c.style.transitionDelay = (Math.min(i, 5) * 0.09).toFixed(2) + 's';
        c.addEventListener('transitionend', function f() { c.style.transitionDelay = ''; c.removeEventListener('transitionend', f); });
      });
    });
  }
  cascade();
  var mc, mo = new MutationObserver(function () { clearTimeout(mc); mc = setTimeout(cascade, 30); });
  mo.observe(document.body, { childList: true, subtree: true });
})();
