/* Famille poterie--monochrome (05/12/2026) : « La pièce ». Le site comme le catalogue d'une exposition consacrée à l'atelier.
   La page est écrite ici à partir de window.FICHE (voir _outils/generer.py). Script classique : s'ouvre aussi en file://.
   Le réglage « mouvements réduits » n'est jamais lu : ?calme=1 coupe le mouvement. */
(function () {
  'use strict';
  var F = window.FICHE || {};
  var H = document.documentElement;
  var CALME = H.classList.contains('calme');
  var Q = location.search;
  var CLE = 'mono-' + (F.slug || 'demo');

  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function deux(n) { return (n < 10 ? '0' : '') + n; }
  function min1(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  function maj1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function telFr(t) { var d = String(t || '').replace(/\D/g, ''); if (d.indexOf('33') === 0 && d.length === 11) d = '0' + d.slice(2); return d.length === 10 ? d.replace(/(\d\d)(?=\d)/g, '$1 ').trim() : t; }
  function telUrl(t) { var d = String(t || '').replace(/[^\d+]/g, ''); return d; }
  function memo(k, v) { try { if (v === undefined) return localStorage.getItem(CLE + '-' + k); localStorage.setItem(CLE + '-' + k, v); } catch (x) { return null; } }

  var NOM = F.nom || 'Atelier';
  var METIER = F.metier || 'Atelier de poterie';
  var VILLE = F.ville || '';
  var SPE = F.specialites || [];
  var a = function (k) { return SPE.indexOf(k) >= 0; };
  var CERAMISTE = /c[ée]ramiste/i.test(METIER);
  var POLICES = H.getAttribute('data-polices') || 'grotesque';
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';

  var PAGES = [
    { id: 'exposition', r: 'I', t: 'L’exposition' },
    { id: 'pieces', r: 'II', t: 'Les pièces', h: 'Catalogue' },
    { id: 'apprendre', r: 'III', t: 'Apprendre', h: 'Les cours' },
    { id: 'atelier', r: 'IV', t: 'L’atelier', h: 'Sur place' },
    { id: 'offrir', r: 'V', t: 'Offrir', h: 'En cadeau' },
    { id: 'venir', r: 'VI', t: 'Venir', h: 'Réserver' }
  ];
  var PAGE_DE = {}; PAGES.forEach(function (p) { PAGE_DE[p.id] = p; });

  /* ---------- Photos ---------- */
  var DIMS = F.dims || {};
  var PRO = (F.photos || []).slice();
  var proPris = 0;
  function illu(k) { var d = DIMS[k] || [1600, 1067]; return { src: '../_commun/photos/' + k + '-800.webp', grand: '../_commun/photos/' + k + '.webp', l: d[0], h: d[1], illu: true }; }
  function pro(i) { var p = PRO[i]; return { src: p.f, grand: p.f, l: p.l, h: p.h, illu: false }; }
  function photoSlot(slot) { if (proPris < PRO.length) return pro(proPris++); return illu((F.ph || {})[slot] || 'pieces-01'); }
  function img(p, alt, opts) {
    opts = opts || {};
    var src = opts.grand ? p.grand : p.src;
    var srcset = p.illu ? ' srcset="' + p.src + ' 800w, ' + p.grand + ' 1600w" sizes="' + (opts.sizes || '(max-width: 820px) 100vw, 50vw') + '"' : '';
    return '<figure class="cadre' + (opts.cls ? ' ' + opts.cls : '') + '" data-r' + (opts.style ? ' style="' + opts.style + '"' : '') + '><img src="' + e(src) + '"' + srcset + ' alt="' + e(alt || '') + '" loading="' + (opts.tot ? 'eager' : 'lazy') + '" decoding="async" width="' + p.l + '" height="' + p.h + '">' +
      (p.illu && opts.mention ? '<span class="illu">Photo d’illustration</span>' : '') + (opts.indice ? '<span class="indice">En couleur</span>' : '') + '</figure>';
  }

  /* ---------- Les pièces (vraies d'abord, puis illustrations) ---------- */
  var FORMES_NOMS = { bol: ['Bols', 'un bol'], tasse: ['Tasses', 'une tasse'], vase: ['Vases', 'un vase'], pichet: ['Pichets', 'un pichet'], assiette: ['Assiettes', 'une assiette'], jarre: ['Jarres', 'une jarre'], autre: ['Autres', 'une pièce'] };
  var PIECES = [];
  (F.pieces || []).forEach(function (p) { PIECES.push({ titre: p.titre, forme: p.forme || 'autre', photo: { src: p.f, grand: p.f, l: p.l, h: p.h, illu: false }, vraie: true, technique: p.technique, terre: p.terre, email: p.email, cuisson: p.cuisson, dimensions: p.dimensions, prix: p.prix }); });
  (F.cat || []).forEach(function (c) { PIECES.push({ titre: c[1], forme: c[2], photo: illu(c[0]), vraie: false }); });
  PIECES.forEach(function (p, i) { p.n = i + 1; });
  function cartel(p, court) {
    var h = '<div class="cartel"><span class="no">N° ' + deux(p.n) + '</span><span class="ti">' + e(p.titre) + '</span>';
    if (p.vraie) {
      var lignes = [['Technique', p.technique], ['Terre', p.terre], ['Émail', p.email], ['Cuisson', p.cuisson], ['Dimensions', p.dimensions], ['Prix', p.prix]].filter(function (l) { return l[1]; });
      if (lignes.length) h += '<dl>' + lignes.map(function (l) { return '<dt>' + l[0] + '</dt><dd>' + e(l[1]) + '</dd>'; }).join('') + '</dl>';
    } else if (!court) {
      h += '<span class="note">Photo d’illustration. Ici, sa terre, son émail, sa cuisson.</span>';
    } else {
      h += '<span class="note">Photo d’illustration.</span>';
    }
    h += '<a class="lien demander" href="#venir" data-piece="' + p.n + '">Demander cette pièce</a></div>';
    return h;
  }
  function oeuvre(p, court, cls) {
    return '<article class="oeuvre' + (cls ? ' ' + cls : '') + '" data-forme="' + p.forme + '">' + img(p.photo, p.titre, { indice: true, sizes: '(max-width: 820px) 100vw, 45vw' }) + cartel(p, court) + '</article>';
  }

  /* ---------- Les formes : dessin de céramique (coupe à gauche, vue extérieure à droite) ---------- */
  var FORMES = {
    bol: { nom: 'Bol', art: 'un bol', pied: [3.2, .9], corps: [[3.4, 1.05], [5, 2.4], [6.4, 4.3], [7.3, 6.3], [7.7, 8]], t: .55, H: 8, D: 15 },
    tasse: { nom: 'Tasse', art: 'une tasse', pied: [3.3, .6], corps: [[3.6, .8], [3.9, 2.6], [4, 5], [3.95, 7.4], [4.05, 9]], t: .45, anse: [7.3, 2.6, 2.7], H: 9, D: 8 },
    vase: { nom: 'Vase', art: 'un vase', pied: [3.6, .8], corps: [[4.3, 1.4], [6.5, 4.8], [7.2, 8.4], [5.8, 12.6], [3.4, 16.6], [2.7, 19.6], [3.7, 22.5]], t: .6, H: 22, D: 14 },
    pichet: { nom: 'Pichet', art: 'un pichet', pied: [4, .7], corps: [[4.5, 1.2], [5.7, 4.4], [6, 8], [5.3, 12.4], [4.7, 15.3], [5.2, 18]], t: .55, anse: [15.6, 6.2, 3.4], H: 18, D: 12 },
    assiette: { nom: 'Assiette', art: 'une assiette', pied: [6.5, .6], corps: [[7.4, .85], [9.8, 1.25], [11.8, 1.9], [13, 2.9]], t: .5, H: 3, D: 26 },
    jarre: { nom: 'Jarre', art: 'une jarre', pied: [5.6, 1], corps: [[6.6, 2], [10.6, 7.6], [12.6, 14.4], [12, 20.6], [8.8, 25.6], [7, 27.3], [7.6, 29]], t: .8, H: 29, D: 25 }
  };
  var ORDRE_FORMES = ['bol', 'tasse', 'vase', 'pichet', 'assiette', 'jarre'];
  var NB = 26;
  function catmull(pts, n) {
    var out = [], m = pts.length - 1;
    for (var k = 0; k < n; k++) {
      var u = k / (n - 1) * m, i = Math.min(Math.floor(u), m - 1), t = u - i;
      var p0 = pts[Math.max(i - 1, 0)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(i + 2, m)];
      var t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(function (j) { return .5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3); }));
    }
    return out;
  }
  /* Géométrie en pixels pour une boîte : x0 l'axe, base le bas, s l'échelle (px par cm). */
  function geometrie(nom, boite) {
    var f = FORMES[nom], rp = f.pied[0], hp = f.pied[1], t = f.t;
    var corps = catmull([[rp + .08, hp]].concat(f.corps), NB);
    var Rmax = 0; corps.forEach(function (p) { Rmax = Math.max(Rmax, p[0]); });
    var droite = Rmax + (f.anse ? f.anse[2] + .6 : 0);
    var s = Math.min(boite.hMax / f.H, boite.gMax / Rmax, boite.dMax / droite);
    var x0 = boite.x0, b = boite.base;
    var X = function (r, sens) { return x0 + sens * r * s; }, Y = function (y) { return b - y * s; };
    var yFond = hp + t * 1.1, creux = hp * .5;
    // la coupe : un polygone de taille fixe (pour pouvoir passer d'une forme à l'autre)
    var coupe = [[X(0, -1), Y(creux)], [X(rp - .75, -1), Y(creux)], [X(rp - .75, -1), Y(0)], [X(rp, -1), Y(0)]];
    corps.forEach(function (p) { coupe.push([X(p[0], -1), Y(p[1])]); });
    for (var i = corps.length - 1; i >= 0; i--) { var p = corps[i]; coupe.push([X(Math.max(p[0] - t, .2), -1), Y(Math.max(p[1], yFond))]); }
    coupe.push([X(0, -1), Y(yFond)]);
    // la vue extérieure, à droite
    var vue = [[X(0, 1), Y(0)], [X(rp, 1), Y(0)]];
    corps.forEach(function (p) { vue.push([X(p[0], 1), Y(p[1])]); });
    var levre = corps[corps.length - 1];
    vue.push([X(0, 1), Y(levre[1])]);
    var trait = [[X(rp + .08, 1), Y(hp)], [X(0, 1), Y(hp)]];
    // l'anse (une courbe épaisse), repliée sur la paroi quand la forme n'en a pas
    function rA(y) { var best = corps[0]; corps.forEach(function (p) { if (Math.abs(p[1] - y) < Math.abs(best[1] - y)) best = p; }); return best[0]; }
    var an = f.anse || [f.H * .7, f.H * .4, 0];
    var A1 = [X(rA(an[0]) - .15, 1), Y(an[0])], A2 = [X(rA(an[1]) - .15, 1), Y(an[1])];
    var anse = [A1, [A1[0] + an[2] * s * 1.25, A1[1] - .4 * s], [A2[0] + an[2] * s * 1.05, A2[1] + .6 * s], A2];
    return { coupe: coupe, vue: vue, trait: trait, anse: anse, ep: (f.anse ? .85 : .1) * s, op: f.anse ? 1 : 0, s: s, x0: x0, base: b, haut: Y(levre[1]), droite: X(Rmax, 1), f: f };
  }
  function chemin(pts, ferme) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + (ferme ? 'Z' : ''); }
  function cheminAnse(A) { return 'M' + A[0].join(' ') + 'C' + A[1].join(' ') + ' ' + A[2].join(' ') + ' ' + A[3].join(' '); }
  function melange(a1, a2, t) { return a1.map(function (p, i) { return [p[0] + (a2[i][0] - p[0]) * t, p[1] + (a2[i][1] - p[1]) * t]; }); }
  var BOITE = { x0: 290, base: 410, hMax: 330, gMax: 250, dMax: 250 };
  function svgForme(nom) {
    var g = geometrie(nom, BOITE);
    return '<svg class="dessin" viewBox="0 0 620 470" role="img" aria-label="Dessin d’' + e(g.f.art.replace(/^une? /, '')) + ' : la coupe à gauche, la vue à droite">' +
      '<line class="axe" x1="290" y1="44" x2="290" y2="430"/>' +
      '<path class="anse-f" d="' + cheminAnse(g.anse) + '" stroke-width="' + g.ep.toFixed(1) + '" style="opacity:' + g.op + '"/>' +
      '<path class="anse-i" d="' + cheminAnse(g.anse) + '" stroke-width="' + Math.max(g.ep - 3.2, 0).toFixed(1) + '" style="opacity:' + g.op + '"/>' +
      '<path class="coupe" d="' + chemin(g.coupe, true) + '"/>' +
      '<path class="vue" pathLength="1" d="' + chemin(g.vue, true) + '"/>' +
      '<path class="vue trait" pathLength="1" d="' + chemin(g.trait) + '"/>' +
      '<g class="cotes"><path class="cote c-h" d=""/><text class="t-h"></text><path class="cote c-d" d=""/><text class="t-d" text-anchor="middle"></text></g>' +
      '<g class="echelle"><rect class="a" x="30" y="446" width="10" height="6"/><rect class="b" x="40" y="446" width="10" height="6"/><text class="t-e" x="30" y="440">0</text><text class="t-e2" x="50" y="440">5 cm</text></g>' +
      '</svg>';
  }
  function petiteForme(nom) {
    var g = geometrie(nom, { x0: 35, base: 66, hMax: 60, gMax: 30, dMax: 30 });
    return '<svg class="b-forme" viewBox="0 0 70 70" aria-hidden="true"><path d="' + chemin(g.coupe, true) + '"/><path class="vu2" d="' + chemin(g.vue, true) + '"/></svg>';
  }

  /* ---------- Les émaux : la seule couleur du site ---------- */
  var EMAUX = [
    { id: 'celadon', nom: 'Céladon', sous: 'vert d’eau', dit: 'Un vert pâle et profond, né d’un peu de fer cuit sans oxygène. Il s’assombrit dans les creux et les gravures.' },
    { id: 'cobalt', nom: 'Bleu de cobalt', sous: 'bleu profond', dit: 'Quelques grammes d’oxyde de cobalt suffisent à un bleu intense : le bleu des faïences et des vieux pichets.' },
    { id: 'tenmoku', nom: 'Tenmoku', sous: 'brun noir', dit: 'Un émail chargé de fer, noir et brillant, qui vire au roux là où il s’amincit : sur les arêtes et les lèvres.' },
    { id: 'shino', nom: 'Shino', sous: 'orangé laiteux', dit: 'Un émail épais, blanc crème, que le feu rougit par endroits. Il garde de petits trous et une peau très douce.' },
    { id: 'etain', nom: 'Blanc d’étain', sous: 'sans couleur', dit: 'Le blanc franc et opaque des faïences. Avec lui, le site redevient entièrement noir et blanc.' }
  ];
  var EMAIL_DE = {}; EMAUX.forEach(function (x) { EMAIL_DE[x.id] = x; });

  /* ---------- La saison ---------- */
  var auj = new Date();
  var mQ = /[?&]mois=(\d{1,2})/.exec(Q);
  var MOIS = mQ ? Math.min(12, Math.max(1, +mQ[1])) : auj.getMonth() + 1;
  var NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var noel = (function () {
    if (mQ) return MOIS === 12 ? 20 : (MOIS === 11 ? 40 : 0);
    var n = new Date(auj.getFullYear(), 11, 25), j = Math.ceil((n - new Date(auj.getFullYear(), auj.getMonth(), auj.getDate())) / 864e5);
    return (auj.getMonth() >= 10 && j > 0) ? j : 0;
  })();
  var SAISONS = {
    1: ['Une bonne résolution qui tient.', 'Janvier est le bon moment pour commencer les cours à l’année : un rendez-vous par semaine, les mains dans la terre et loin des écrans.', 'Demander une place', 'cours'],
    2: ['À deux, autour du tour.', 'Une séance à deux pour la Saint-Valentin, ou simplement pour faire quelque chose ensemble, de ses dix doigts.', 'Demander une séance à deux', 'initiation'],
    3: ['Le printemps sort la terre.', 'Les stages de printemps : un week-end pour tourner, émailler, et repartir avec une petite série de bols.', 'Demander un stage', 'stage'],
    4: ['Les vacances de printemps.', 'Des ateliers pour les enfants pendant les vacances : modeler un animal, un pot, une tasse, et revenir la chercher cuite.', 'Demander un atelier enfant', 'enfant'],
    5: ['Pour la fête des mères.', 'Un bon pour une séance, ou une pièce choisie à l’atelier : un cadeau qui se garde longtemps.', 'Écrire un carton', 'offrir'],
    6: ['L’été se prépare maintenant.', 'Juin est le moment de réserver les stages de l’été, au calme, avec le temps de bien faire.', 'Demander un stage', 'stage'],
    7: ['L’été, à l’atelier.', 'Stages d’été et ateliers pour les enfants pendant les vacances : de la terre, de l’eau, et des pièces à rapporter.', 'Demander un stage', 'stage'],
    8: ['L’été, à l’atelier.', 'Stages d’été et ateliers pour les enfants pendant les vacances : de la terre, de l’eau, et des pièces à rapporter.', 'Demander un stage', 'stage'],
    9: ['La rentrée de la terre.', 'Septembre ouvre les cours de l’année. Les places partent souvent dans les premières semaines.', 'Demander une place', 'cours'],
    10: ['Les vacances de la Toussaint.', 'Des ateliers pour les enfants pendant les vacances, et les premiers bons cadeaux de fin d’année.', 'Demander un atelier enfant', 'enfant'],
    11: ['Bientôt les fêtes.', 'Un carton pour une séance, un stage ou des cours : il s’écrit au prénom de la personne, et c’est elle qui choisit sa date.', 'Écrire un carton', 'offrir'],
    12: ['Un cadeau qui se tourne.', 'Décembre est le mois des cartons cadeaux. Une initiation, un stage, une séance à deux : le carton s’écrit au prénom de la personne, elle choisit sa date.', 'Écrire un carton', 'offrir']
  };

  /* ---------- Les propositions ---------- */
  var PROPS = {
    decouverte: { t: 'La première fois', d: 'Une séance pour essayer le tour ou le modelage, sans rien savoir.', p: 'apprendre', q: 'initiation' },
    cours: { t: 'Les cours', d: 'À l’année ou au trimestre, la même place chaque semaine, pour progresser.', p: 'apprendre', q: 'cours' },
    stages: { t: 'Les stages', d: 'Une journée ou un week-end pour aller plus loin, du tournage à l’émail.', p: 'apprendre', q: 'stage' },
    enfants: { t: 'Les enfants', d: 'Modeler, tourner, peindre, à leur hauteur et à leur rythme.', p: 'apprendre', q: 'enfant' },
    evenements: { t: 'Les groupes', d: 'Anniversaires, équipes, amis : l’atelier pour vous seuls le temps d’une séance.', p: 'offrir', q: 'groupe' },
    boutique: { t: 'Les pièces', d: 'Bols, tasses, vases : à voir à l’atelier, à réserver par message.', p: 'pieces', q: 'piece' },
    'bons-cadeaux': { t: 'Offrir', d: 'Un carton pour une séance, un stage ou des cours, au prénom de la personne.', p: 'offrir', q: 'bon' }
  };
  var PROG = ['decouverte'].concat(SPE.length ? SPE : ['cours', 'bons-cadeaux']);
  var FORMULES = {
    decouverte: { t: 'Une initiation', quoi: 'On touche la terre, on centre, on monte un premier bol. La pièce est ensuite cuite, puis émaillée si on le souhaite.', qui: 'Débutants complets', q: 'initiation' },
    cours: { t: 'Les cours réguliers', quoi: 'Chaque semaine en petit groupe : tournage, modelage, tournassage, émaillage. On avance à son rythme, de pièce en pièce.', qui: 'Celles et ceux qui veulent progresser', q: 'cours' },
    stages: { t: 'Les stages', quoi: 'Une journée ou un week-end autour d’un thème : une série de bols, les grandes pièces, l’émail.', qui: 'Débutants ou déjà initiés', q: 'stage' },
    enfants: { t: 'Les ateliers enfants', quoi: 'Modelage, petites pièces au tour, couleurs : des pièces à eux, qu’ils viennent chercher une fois cuites.', qui: 'Les enfants, selon l’âge fixé par l’atelier', q: 'enfant' },
    evenements: { t: 'Les groupes', quoi: 'Un anniversaire, une équipe, une bande d’amis : une séance rien que pour vous, chacun repart avec sa pièce.', qui: 'Groupes, sur demande', q: 'groupe' }
  };
  var LISTE_FORMULES = ['decouverte'].concat((SPE.length ? SPE : ['cours', 'stages']).filter(function (k) { return FORMULES[k]; }));
  LISTE_FORMULES = LISTE_FORMULES.filter(function (k, i) { return LISTE_FORMULES.indexOf(k) === i; });
  var TARIFS = F.tarifs || {};
  function tarif(k) { return TARIFS[k] ? e(TARIFS[k]) : '<span class="attente">Ici, vos tarifs</span>'; }

  /* ---------- Composition des grands titres : la taille qui remplit la largeur ---------- */
  var mesureur = null;
  function largeur(el, texte) {
    if (!mesureur) { mesureur = document.createElement('span'); mesureur.setAttribute('aria-hidden', 'true'); mesureur.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-size:100px;padding:0;margin:0'; document.body.appendChild(mesureur); }
    var cs = getComputedStyle(el);
    mesureur.style.fontFamily = cs.fontFamily; mesureur.style.fontWeight = cs.fontWeight; mesureur.style.fontStyle = cs.fontStyle;
    mesureur.style.letterSpacing = (parseFloat(cs.letterSpacing) / parseFloat(cs.fontSize) * 100 || 0) + 'px';
    mesureur.textContent = texte;
    return mesureur.getBoundingClientRect().width;
  }
  function coupes(mots, k) {
    if (k === 1) return [[mots.join(' ')]];
    var res = [];
    for (var i = 1; i <= mots.length - k + 1; i++) coupes(mots.slice(i), k - 1).forEach(function (r) { res.push([mots.slice(0, i).join(' ')].concat(r)); });
    return res;
  }
  function composer(el) {
    var texte = el.getAttribute('data-texte'); if (!texte) return;
    var reg = (el.getAttribute('data-fit') || '1,.3').split(',');
    var maxL = +reg[0] || 1, hFrac = +reg[1] || .3, pMax = +(reg[2] || 0);
    var w = el.clientWidth; if (!w) return;
    var vh = window.innerHeight, mobile = window.innerWidth <= 820;
    if (mobile && el.hasAttribute('data-fit-mobile')) { var rm = el.getAttribute('data-fit-mobile').split(','); maxL = +rm[0]; hFrac = +rm[1]; }
    var hMax = vh * hFrac, hl = POLICES === 'grotesque' ? 1.06 : 1.16;
    var mots = texte.split(' '), meilleur = null;
    for (var k = 1; k <= Math.min(maxL, mots.length); k++) {
      coupes(mots, k).forEach(function (lignes) {
        var lmax = 0; lignes.forEach(function (l) { lmax = Math.max(lmax, largeur(el, l)); });
        var fs = Math.min(w * 97 / lmax, hMax / (k * hl));
        if (pMax) fs = Math.min(fs, pMax);
        var note = fs * (1 - .05 * (k - 1));
        if (!meilleur || note > meilleur.note) meilleur = { note: note, fs: fs, lignes: lignes };
      });
    }
    if (!meilleur) return;
    var vu = el.classList.contains('vu');
    el.innerHTML = meilleur.lignes.map(function (l) { return '<span class="ligne"><span>' + l.split(' ').map(function (m) { return '<span class="mot">' + e(m) + '</span>'; }).join(' ') + '</span></span>'; }).join('');
    el.style.fontSize = Math.floor(meilleur.fs) + 'px';
    el.setAttribute('aria-label', texte);
    if (vu) el.classList.add('vu');
  }
  function geant(tag, texte, fit, cls, mobile) {
    return '<' + tag + ' class="geant' + (cls ? ' ' + cls : '') + '" data-r data-texte="' + e(texte) + '" data-fit="' + fit + '"' + (mobile ? ' data-fit-mobile="' + mobile + '"' : '') + '><span class="ligne"><span>' + e(texte) + '</span></span></' + tag + '>';
  }
  function titreSalle(p, droite) {
    return '<header class="titre-salle"><div class="haut"><p class="etiq"><span class="n">Salle ' + p.r + '</span>' + e(NOM) + '</p><p class="etiq gris">' + (droite || e(VILLE)) + '</p></div>' + geant('h1', p.h || p.t, '1,.27', '', '1,.2') + '</header>';
  }

  /* ---------- Coordonnées ---------- */
  var MOB = F.mobile ? telFr(F.mobile) : '', FIXE = F.fixe ? telFr(F.fixe) : '', MAIL = F.mail || '';
  var TEL = MOB || FIXE;
  var PRENOM = F.prenom || '';
  var QUI = PRENOM ? (PRENOM + ', ' + (CERAMISTE ? 'céramiste' : (F.sexe === 'F' ? 'potière' : (F.sexe === 'M' ? 'potier' : 'à l’atelier')))) : '';

  /* =================================================================== */
  /*  ÉCRITURE DE LA PAGE                                                */
  /* =================================================================== */
  var html = '';
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture')) { H.classList.add('ouv-tient'); html += '<div class="ouv" id="ouv" aria-hidden="true"><div class="ouv-noir"><span class="ouv-lum"></span></div></div>'; }
  html += '<div class="apercu">Aperçu préparé pour <b>' + e(NOM) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</div>';
  var nav = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-page="' + p.id + '"><span class="r">' + p.r + '</span>' + p.t + '</a>'; }).join('');
  html += '<header class="tete"><a class="nom" href="#exposition">' + e(NOM) + '</a><nav aria-label="Les salles">' + nav + '</nav>' +
    '<div class="droite"><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>' +
    '<a class="bt bt-demande sans" href="#venir">Faire une demande</a><button class="bt bt-menu sans" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>';
  html += '<nav class="menu" id="menu" aria-label="Menu" aria-hidden="true"><div class="menu-haut"><span class="etiq">' + e(NOM) + '</span><button class="fermer" id="fermer-menu" type="button">Fermer</button></div><ol>' +
    PAGES.map(function (p) { return '<li><a href="#' + p.id + '"><span class="r">' + p.r + '</span><span class="t">' + p.t + '</span></a></li>'; }).join('') +
    '</ol><div class="menu-bas">' + (TEL ? '<a class="bt sans" href="tel:' + telUrl(TEL) + '">' + e(TEL) + '</a>' : '<a class="bt sans" href="#venir">Faire une demande</a>') +
    '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener">' + SCEAU + '<span>Kazura</span></a></div></nav>';
  html += '<main id="contenu">';

  /* ----- I. L'exposition ----- */
  var couvP = photoSlot('couv');
  var phrase;
  (function () {
    var l = [];
    if (a('boutique')) l.push('des pièces à vendre');
    if (a('cours') || !SPE.length) l.push('des cours de tournage et de modelage');
    if (a('stages')) l.push('des stages');
    if (a('enfants')) l.push('des ateliers pour les enfants');
    if (a('evenements')) l.push('des ateliers en groupe');
    if (a('bons-cadeaux')) l.push('des cartons cadeaux');
    if (!SPE.length) l.push('des pièces de terre à choisir');
    phrase = l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0];
  })();
  var couvTxt = '<div class="couv-txt" data-r><p class="chapeau"><b>' + e(METIER) + ' à ' + e(VILLE) + '</b> : ' + e(phrase) + '.</p>' +
    '<div class="boutons"><a class="bt" href="#venir" data-quoi="' + (a('boutique') && !a('cours') ? 'piece' : 'initiation') + '">' + (a('boutique') && !a('cours') && !a('stages') ? 'Demander une pièce' : 'Demander une séance') + '</a><a class="bt creux" href="#pieces">Voir les pièces</a></div></div>';
  var couvPhoto = '<div class="couv-photo">' + img(couvP, 'Des mains dans la terre, sur le tour', { tot: true, grand: true, sizes: '(max-width: 820px) 100vw, 60vw' }) +
    '<div class="cartel"><span class="no">Fig. 1</span><span class="ti">' + (couvP.illu ? 'Les mains dans la terre' : e(NOM) + ', à l’atelier') + '</span>' + (couvP.illu ? '<span class="note">Photo d’illustration, à remplacer par les vôtres.</span>' : '') + '</div></div>';
  var meta = '<div class="couv-meta"><p class="etiq"><span class="n">Salle I</span>' + e(METIER) + ', ' + e(VILLE) + '</p><p class="etiq gris">Tournage, modelage, émail</p></div>';
  var disp = /disp-(\w)/.exec(H.className); disp = disp ? disp[1] : 'a';
  var couvNom = geant('h1', NOM, disp === 'b' ? '3,.46' : (disp === 'c' ? '2,.36' : '2,.34'), 'couv-nom', '3,.36');
  html += '<section class="salle" id="p-exposition" data-page="exposition"><div class="couv">';
  if (disp === 'b') html += couvPhoto + meta + '<div class="couv-droite">' + couvNom + couvTxt + '</div>';
  else if (disp === 'c') html += meta + couvTxt + couvPhoto + couvNom;
  else html += meta + couvNom + couvTxt + couvPhoto;
  html += '</div>';
  // avant-propos
  html += '<div class="bloc"><div class="avant"><p class="etiq"><span class="n">A</span>Avant-propos</p><div class="mots" data-r>';
  if (F.description) html += '<blockquote>' + e(F.description) + '</blockquote><p class="signe">' + (PRENOM ? e(PRENOM) + ', ' : '') + e(NOM) + (F.creation ? ', depuis ' + e(F.creation) : '') + '</p>';
  else html += '<blockquote class="sans">Ici, on apprend à tourner un bol, à modeler une tasse, à poser un émail. On vient pour une séance, pour un stage, pour des cours à l’année, et on repart avec une pièce à soi.</blockquote><p class="attente">Ici, vos mots : votre façon de travailler, votre terre, votre atelier.</p>';
  html += '</div><div class="portrait" data-r><div class="vide"><span class="attente">Ici, votre portrait<br>ou celui de l’atelier</span></div></div></div></div>';
  // sélection
  html += '<div class="bloc"><div class="entete-bloc"><p class="etiq"><span class="n">B</span>Sélection</p><h2 class="sous" data-r>Trois pièces, pour commencer.</h2><a class="lien a-droite" href="#pieces">Tout le catalogue (' + PIECES.length + ' pièces)</a></div>' +
    '<div class="selection">' + PIECES.slice(0, 3).map(function (p) { return oeuvre(p, true); }).join('') + '</div></div>';
  // programme
  html += '<div class="bloc"><div class="entete-bloc"><p class="etiq"><span class="n">C</span>Au programme</p><h2 class="sous" data-r>Ce qui se passe à l’atelier.</h2></div><ol class="prog">' +
    PROG.map(function (k, i) {
      var p = PROPS[k]; if (!p) return '';
      return '<li data-r><a href="#' + p.p + '" data-quoi="' + p.q + '"><span class="r">' + deux(i + 1) + '</span><span class="t">' + p.t + '</span><span class="d">' + p.d + '</span><span class="vign"><img src="../_commun/photos/' + ((F.ph || {})['p_' + k] || 'pieces-01') + '-800.webp" alt="" loading="lazy"></span></a></li>';
    }).join('') + (SPE.length ? '' : '<li data-r><a href="#venir"><span class="r">' + deux(PROG.length + 1) + '</span><span class="t">Et plus</span><span class="d"><span class="attente">Ici, vos autres propositions</span></span><span class="vign"><img src="../_commun/photos/' + (F.images || ['atelier-04'])[0] + '-800.webp" alt="" loading="lazy"></span></a></li>') + '</ol></div>';
  // saison
  var S = SAISONS[MOIS];
  var sAller = S[3] === 'offrir' ? 'offrir' : 'venir';
  html += '<div class="bloc inverse"><div class="saison"><div class="gauche" data-r><p class="etiq"><span class="n">D</span>En ce moment : ' + NOMS_MOIS[MOIS - 1] + '</p><h2 class="sous">' + S[0] + '</h2><p class="chapeau">' + S[1] + '</p><div class="boutons" style="margin-top:26px"><a class="bt" href="#' + sAller + '"' + (sAller === 'venir' ? ' data-quoi="' + S[3] + '"' : '') + '>' + S[2] + '</a></div></div>' +
    (noel ? '<div class="compte" data-r><span class="chiffre">' + noel + '</span><p class="etiq">jours avant Noël</p></div>' : img(illu((F.ph || {}).saison || 'cours-07'), 'Une séance à l’atelier')) + '</div></div>';
  html += '</section>';

  /* ----- II. Les pièces ----- */
  var compte = {}; PIECES.forEach(function (p) { compte[p.forme] = (compte[p.forme] || 0) + 1; });
  var puces = '<button class="puce" type="button" data-filtre="" aria-pressed="true">Tout <span class="c">' + PIECES.length + '</span></button>' +
    Object.keys(FORMES_NOMS).filter(function (k) { return compte[k]; }).map(function (k) { return '<button class="puce" type="button" data-filtre="' + k + '" aria-pressed="false">' + FORMES_NOMS[k][0] + ' <span class="c">' + compte[k] + '</span></button>'; }).join('');
  html += '<section class="salle" id="p-pieces" data-page="pieces">' + titreSalle(PAGE_DE.pieces, PIECES.length + ' pièces uniques') +
    '<div class="bloc serre"><div class="entete-bloc"><p class="chapeau" data-r>Chaque pièce a son numéro et son cartel : la forme, la terre, l’émail, la cuisson. Ici tout est en noir et blanc ; touchez une pièce pour la voir en couleur.</p></div>' +
    '<div class="filtres" role="group" aria-label="Trier par forme">' + puces + '</div>' +
    '<div class="catalogue" id="catalogue">' + PIECES.map(function (p) { return oeuvre(p, false); }).join('') + '</div></div>';
  html += '<div class="bloc"><div class="achat"><h2 class="sous" data-r>Une pièce vous plaît ?</h2><div class="texte" data-r><p class="chapeau">Notez son numéro et demandez-la : le message part de votre téléphone, avec le numéro de la pièce. On vous dit si elle est encore là, et quand passer la voir.</p>' +
    '<p><span class="attente">Ici, vos prix, ou la mention « sur demande »</span></p></div>' +
    '<div class="colonnes" data-r><div><h4>À l’atelier</h4><p>Les pièces se regardent, se prennent en main, se retournent pour voir le pied. Rien ne remplace le poids d’un bol dans la paume.</p></div>' +
    '<div><h4>Sur commande</h4><p>Un service de table, des tasses assorties, une pièce à un prénom : ' + (a('boutique') ? 'les commandes se discutent à l’atelier.' : 'demandez si l’atelier en prend.') + '</p></div>' +
    '<div><h4>Chaque pièce est unique</h4><p>Le feu décide d’une partie du résultat : deux bols du même émail ne sont jamais tout à fait pareils.</p></div></div></div></div>';
  html += '</section>';

  /* ----- III. Apprendre ----- */
  html += '<section class="salle" id="p-apprendre" data-page="apprendre">' + titreSalle(PAGE_DE.apprendre, 'Initiation, cours, stages') +
    '<div class="bloc serre"><div class="entete-bloc"><p class="chapeau" data-r>Une première séance pour essayer, des cours pour progresser, des stages pour aller plus loin.</p></div>' +
    '<div class="formules" role="table" aria-label="Les formules"><div class="entetes" role="row"><span>Formule</span><span>Ce qu’on y fait</span><span>Pour qui</span><span>Tarif</span><span></span></div>' +
    LISTE_FORMULES.map(function (k) {
      var f = FORMULES[k];
      return '<div class="formule" role="row" data-r><h3>' + f.t + '</h3><p class="quoi"><span class="lbl">Ce qu’on y fait</span>' + f.quoi + '</p><p><span class="lbl">Pour qui</span>' + f.qui + '</p><p><span class="lbl">Tarif</span>' + tarif(k) + '</p><a class="lien" href="#venir" data-quoi="' + f.q + '">Demander</a></div>';
    }).join('') + '</div></div>';
  var MOMENTS = [
    ['En arrivant', 'Le tablier, la terre, le tour.', 'On enfile un tablier, on coupe un morceau de terre et on le pétrit pour en chasser l’air. Personne n’attend de vous que vous sachiez déjà faire.', 's0', 'Les outils du tourneur'],
    ['La première demi-heure', 'Centrer, le geste qui résiste.', 'La terre tourne, les mains restent immobiles, les coudes calés contre les genoux. C’est là que l’on comprend que la terre a son mot à dire.', 's1', 'Centrer la terre'],
    ['Ensuite', 'Ouvrir, monter, recommencer.', 'On creuse, on tire la paroi vers le haut. On rate, on recommence : c’est comme ça qu’on apprend, et c’est souvent très drôle.', 's2', 'Les pièces qui sèchent'],
    ['Quelques semaines plus tard', 'Sécher, cuire, émailler.', 'La pièce sèche, part au four une première fois, reçoit son émail, puis recuit. Elle est enfin prête : l’atelier vous dit quand venir la chercher.', 's3', 'Les pièces cuites une première fois']
  ];
  var momP = MOMENTS.map(function (m) { return illu((F.ph || {})[m[3]] || 'mains-01'); });
  html += '<div class="bloc"><div class="entete-bloc"><p class="etiq"><span class="n">A</span>Une séance</p><h2 class="sous" data-r>Comment ça se passe, concrètement.</h2></div><div class="seance">' +
    '<div class="colle"><div class="pile">' + momP.map(function (p, i) { return img(p, MOMENTS[i][4], { cls: i ? '' : 'ici', sizes: '50vw' }).replace(' data-r', ''); }).join('') + '<p class="leg">Photos d’illustration</p></div></div>' +
    '<div class="temps">' + MOMENTS.map(function (m, i) { return '<div class="moment' + (i ? '' : ' ici') + '" data-i="' + i + '">' + img(momP[i], m[4]) + '<p class="quand">' + m[0] + '</p><h3 class="sous-petit">' + m[1] + '</h3><p>' + m[2] + '</p></div>'; }).join('') + '</div></div></div>';
  html += '<div class="bloc"><div class="entete-bloc"><p class="etiq"><span class="n">B</span>Deux façons de faire</p></div><div class="deux">' +
    '<div>' + geant('h3', 'Tourner', '1,.24', 'g-deux') + img(illu((F.ph || {}).tourner || 'cours-10'), 'Tourner une pièce') + '<p><b>Le tour.</b> La terre tourne, les mains la guident. Bols, tasses, vases : des formes rondes, et un geste qui s’apprend avec un peu de patience.</p></div>' +
    '<div>' + geant('h3', 'Modeler', '1,.24', 'g-deux') + img(illu((F.ph || {}).modeler || 'cours-05'), 'Modeler une pièce') + '<p><b>Le modelage.</b> Pincer, monter aux colombins, assembler des plaques. Sans machine, des formes libres, des plats, des sculptures. Idéal pour commencer, et pour les enfants.</p></div></div></div>';
  html += '<div class="bloc"><div class="planche"><div class="gauche"><p class="etiq"><span class="n">C</span>La planche des formes</p><h2 class="sous-petit" data-r>Qu’aimeriez-vous apprendre à faire ?</h2>' +
    '<p>Choisissez une forme : elle se dessine comme dans un catalogue de céramique, la coupe à gauche (l’épaisseur de la terre, le pied), la vue à droite. Elle vous suivra jusqu’à votre demande.</p>' +
    '<div class="formes" role="group" aria-label="Les formes">' + ORDRE_FORMES.map(function (k, i) { return '<button class="puce" type="button" data-forme="' + k + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + FORMES[k].nom + '</button>'; }).join('') + '</div>' +
    '<a class="bt" id="forme-demande" href="#venir">Apprendre à faire un bol</a></div>' +
    '<div class="feuille" data-r>' + svgForme('bol') + '<div class="fig"><span><span class="it" id="fig-nom">Pl. 1. Bol</span></span><span>Mesures d’une pièce courante</span></div></div></div></div>';
  var QUESTIONS = [
    ['Faut-il savoir dessiner, ou être doué de ses mains ?', 'Non. La terre s’apprend en la touchant. Les premières pièces sont rarement parfaites, et c’est très bien ainsi.'],
    ['Que faut-il apporter ?', 'Des vêtements qui ne craignent rien et des ongles courts. Le tablier, la terre et les outils sont en général fournis : l’atelier vous le confirme.'],
    ['Quand récupère-t-on sa pièce ?', 'Après le séchage et les cuissons, souvent quelques semaines plus tard. Une pièce de terre ne se presse pas.'],
    ['Peut-on venir seul, à deux, en famille ?', 'Oui. Une séance à deux ou un atelier en famille se demande comme le reste, en indiquant le nombre de personnes.'],
    ['À partir de quel âge ?', 'Cela dépend de l’atelier et de la formule. Posez la question dans votre demande : la réponse vient vite.'],
    ['Mes pièces iront-elles au lave-vaisselle ?', 'Une pièce bien cuite, avec un émail alimentaire, sert tous les jours. Demandez à l’atelier ce qu’il en est pour la vôtre.']
  ];
  html += '<div class="bloc"><div class="entete-bloc"><p class="etiq"><span class="n">D</span>Les questions</p><h2 class="sous" data-r>Ce qu’on demande souvent.</h2></div><div class="questions">' +
    QUESTIONS.map(function (q) { return '<details data-r><summary>' + q[0] + '</summary><p>' + q[1] + '</p></details>'; }).join('') + '</div></div>';
  html += '</section>';

  /* ----- IV. L'atelier ----- */
  var pleineP = photoSlot('atelier');
  var tempsEmail = EMAIL_DE[H.getAttribute('data-email')] || EMAUX[0];
  html += '<section class="salle" id="p-atelier" data-page="atelier">' + titreSalle(PAGE_DE.atelier, e(VILLE)) +
    '<div class="pleine">' + img(pleineP, 'L’atelier', { grand: true, sizes: '100vw', cls: 'lent' }) + '<p class="leg"><span>Fig. 2. ' + (pleineP.illu ? 'Un atelier de poterie' : 'L’atelier ' + e(NOM)) + '</span><span>' + (pleineP.illu ? 'Photo d’illustration, à remplacer par les vôtres' : e(VILLE)) + '</span></p></div>';
  html += '<div class="bloc"><div class="lui"><div class="vide" data-r><span class="attente">Ici, votre portrait</span></div><div class="texte" data-r><p class="etiq"><span class="n">A</span>Qui tourne ici</p><h2 class="sous">' + (QUI ? e(QUI) + '.' : 'Une personne, un geste.') + '</h2>' +
    (F.description ? '<p class="chapeau">' + e(F.description) + '</p>' : '<p class="chapeau">Un atelier de poterie, c’est un tour, une grande table, des étagères de pièces qui sèchent et un four. C’est surtout quelqu’un qui transmet un geste.</p><p style="margin-top:18px"><span class="attente">Ici, quelques lignes sur vous : comment vous êtes venu à la terre, ce que vous aimez tourner.</span></p>') +
    (F.creation ? '<p class="gris" style="margin-top:14px">L’atelier depuis ' + e(F.creation) + '.</p>' : '') + '</div></div></div>';
  html += '<div class="bloc bloc-nuancier"><div class="entete-bloc"><p class="etiq"><span class="n">B</span>La seule couleur</p><h2 class="sous" data-r>L’émail est la seule couleur de ce site.</h2><p class="chapeau" data-r>Ici tout est noir et blanc, comme la terre crue. La couleur arrive avec l’émail, ce verre en poudre qui fond au four. Choisissez-en un : le site entier le prend.</p></div>' +
    '<div class="nuancier"><div class="essais" role="group" aria-label="Les émaux">' + EMAUX.map(function (x, i) { return '<button class="essai" type="button" data-e="' + x.id + '" aria-pressed="false"><span class="tuile">' + potEssai(x.id, i) + '</span><span class="t-nom">' + x.nom + '</span><span class="t-sous">' + x.sous + '</span></button>'; }).join('') + '</div>' +
    '<div class="temoin" data-r><div class="cadre" style="position:relative">' + img(illu((F.ph || {}).email || 'matiere-04'), 'Des bols émaillés').replace('<figure class="cadre" data-r>', '').replace('</figure>', '') + '<span class="teinte"></span></div><p>Ces bols, en <span class="it" id="email-nom">' + tempsEmail.nom + '</span>.</p></div>' +
    '<p class="dit" id="email-dit">' + tempsEmail.dit + '</p></div></div>';

  /* Un pot d'essai : biscuit de grès trempé dans l'émail, dessiné à plat (galbe, ombre de cylindre, reflet doux, coulures) */
  function potEssai(id, i) {
    var k = 'pe-' + id, dx = [-4, 3, -1, 5, -6][i % 5], dy = [0, 3, -2, 2, 1][i % 5];
    var S = 'M44 18C44 26 40 30 33 36C20 47 15 64 16 84C17 108 25 128 37 140C41 144 46 146 52 146L68 146C74 146 79 144 83 140C95 128 103 108 104 84C105 64 100 47 87 36C80 30 76 26 76 18Z';
    var G = 'M-10 -10H130V100C110 103 100 99 92 102C88 103.5 87 108 86.8 116C86.6 124.5 82.4 124.5 82.3 116C82.2 109 79 105 70 105.5C58 106 48 101.5 40 104C35 105.5 33.5 109 33.3 112C33.1 116 30.6 116 30.5 112C30.3 106.5 22 104 -10 104Z';
    return '<svg viewBox="0 0 120 160" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs>' +
      '<clipPath id="' + k + '-c"><path d="' + S + '"/></clipPath>' +
      '<linearGradient id="' + k + '-t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cbbba6"/><stop offset="1" stop-color="#ad9880"/></linearGradient>' +
      '<linearGradient id="' + k + '-e" x1="0" y1="0" x2="0" y2="1"><stop offset=".08" style="stop-color:var(--t1)"/><stop offset=".3" style="stop-color:var(--t2)"/><stop offset=".86" style="stop-color:var(--t3)"/></linearGradient>' +
      '<linearGradient id="' + k + '-o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".46"/><stop offset=".2" stop-color="#000" stop-opacity=".1"/><stop offset=".36" stop-color="#fff" stop-opacity=".12"/><stop offset=".52" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></linearGradient>' +
      '<filter id="' + k + '-f" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.6"/></filter>' +
      '<filter id="' + k + '-g"><feTurbulence type="fractalNoise" baseFrequency="1.15" numOctaves="2" seed="' + (i + 3) + '"/><feColorMatrix values="0 0 0 0 .22 0 0 0 0 .16 0 0 0 0 .1 9 0 0 0 -6.1"/></filter>' +
      '</defs>' +
      '<ellipse cx="60" cy="151" rx="31" ry="3.6" fill="#000" opacity=".28" filter="url(#' + k + '-f)"/>' +
      '<path d="M50.5 145L69.5 145L68.5 151L51.5 151Z" fill="#9c876f"/>' +
      '<g clip-path="url(#' + k + '-c)">' +
        '<rect width="120" height="160" fill="url(#' + k + '-t)"/>' +
        '<rect width="120" height="160" filter="url(#' + k + '-g)" opacity=".55"/>' +
        '<path d="' + G + '" transform="translate(' + dx + ' ' + dy + ')" fill="url(#' + k + '-e)" stroke="var(--t3)" stroke-width="1.1" stroke-opacity=".55"/>' +
        '<rect width="120" height="160" fill="url(#' + k + '-o)"/>' +
        '<ellipse cx="37" cy="64" rx="5.5" ry="19" fill="#fff" opacity=".5" transform="rotate(-7 37 64)" filter="url(#' + k + '-f)"/>' +
        '<ellipse cx="35.5" cy="54" rx="1.5" ry="5.5" fill="#fff" opacity=".75" transform="rotate(-9 35.5 54)"/>' +
      '</g>' +
      '<ellipse cx="60" cy="18" rx="16" ry="4.1" style="fill:var(--t1)"/>' +
      '<ellipse cx="60" cy="18.3" rx="12.6" ry="2.9" fill="#1a1611" opacity=".88"/>' +
      '</svg>';
  }
  var ETAPES = [
    [0, 'La terre crue', 'Sèche, elle est encore fragile : un peu d’eau et elle redevient de la terre.'],
    [350, 'L’eau s’en va', 'Vers 600 °C, l’eau prise dans l’argile s’échappe. La terre ne pourra plus jamais redevenir boue.'],
    [900, 'Le biscuit', 'Première cuisson, vers 980 °C. La pièce est dure et poreuse, prête à boire l’émail.'],
    [1120, 'L’émail fond', 'Seconde cuisson. Vers 1 250 °C pour le grès, l’émail fond et devient du verre.'],
    [1279, 'On attend', 'Le four refroidit pendant des heures. On l’ouvre le lendemain : le moment le plus attendu de l’atelier.']
  ];
  html += '<div class="four" id="four"><div class="colle"><div class="haut"><p class="etiq"><span class="n">C</span>Le feu</p><p class="etiq gris">Défilez : le four monte</p></div>' +
    '<div class="chiffre" aria-live="off"><span id="four-t">20</span><small>°C</small></div>' +
    '<div class="bas"><div class="etape" id="four-etape"><h3 class="sous-petit">' + ETAPES[0][1] + '</h3><p>' + ETAPES[0][2] + '</p></div>' +
    '<div class="jauge"><div class="barre"></div><div class="plein" id="four-j"></div>' + [[20, '20 °C'], [600, '600'], [980, '980'], [1280, '1 280 °C']].map(function (j) { return '<span style="left:' + ((j[0] - 20) / 1260 * 100).toFixed(1) + '%">' + j[1] + '</span>'; }).join('') + '</div></div>' +
    '<div class="feu-photo">' + img(illu((F.ph || {}).feu || 'matiere-08'), 'Des pièces sorties du four').replace(' data-r', '') + '</div></div></div>';
  var IMGS = [];
  while (proPris < PRO.length && IMGS.length < 8) IMGS.push(pro(proPris++));
  (F.images || []).forEach(function (k) { if (IMGS.length < 5) IMGS.push(illu(k)); });
  html += '<div class="bloc"><div class="entete-bloc"><p class="etiq"><span class="n">D</span>L’atelier en images</p><h2 class="sous" data-r>Les étagères, les outils, la terre.</h2>' + (IMGS.some(function (p) { return p.illu; }) ? '<p class="etiq gris a-droite">Photos d’illustration, à remplacer par les vôtres</p>' : '') + '</div>' +
    '<div class="images">' + IMGS.map(function (p) { return img(p, 'L’atelier'); }).join('') + '</div></div>';
  var communes = (F.communes || []);
  html += '<div class="bloc"><div class="lieu"><p class="etiq" style="grid-column:1/-1"><span class="n">E</span>Où</p>' + geant('h2', VILLE, '2,.3', 'g-ville', '2,.2') +
    '<div class="texte" data-r><p class="chapeau">' + e(NOM) + ' vous accueille à ' + e(VILLE) + (F.dans ? ', ' + e(F.dans) : '') + '.</p><p style="margin-top:14px"><span class="attente">Ici, votre adresse et vos horaires d’ouverture</span></p></div>' +
    '<p class="communes" data-r>' + (communes.length ? 'On y vient aussi de ' + communes.map(e).join(', ') + '.' : 'On y vient de ' + e(VILLE) + ' et des communes autour.') + '</p></div></div>';
  html += '</section>';

  /* ----- V. Offrir ----- */
  var offrirP = illu((F.ph || {}).offrir || 'pieces-17');
  html += '<section class="salle" id="p-offrir" data-page="offrir">' + titreSalle(PAGE_DE.offrir, noel ? 'Noël dans ' + noel + ' jours' : 'Cartons cadeaux') +
    '<div class="bloc serre"><div class="entete-bloc"><p class="chapeau" data-r>Un carton d’invitation, comme pour un vernissage : une séance, un stage ou des cours, au prénom de la personne. Elle choisit sa date avec l’atelier.</p></div>' +
    '<div class="carton"><div class="reglages"><div class="champ"><label for="c-pour">Pour</label><input id="c-pour" type="text" maxlength="24" autocomplete="off" placeholder="Son prénom"></div>' +
    '<div class="champ"><label for="c-de">De la part de</label><input id="c-de" type="text" maxlength="30" autocomplete="off" placeholder="Votre prénom"></div>' +
    '<div class="champ"><span class="lbl">Pour</span><div class="puces" id="c-quoi">' + [['une initiation au tour', 'initiation'], ['une séance à deux', 'deux'], ['un stage', 'stage'], ['des cours', 'cours']].concat(a('enfants') ? [['un atelier enfant', 'enfant']] : []).map(function (x, i) { return '<button class="puce" type="button" data-v="' + x[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + maj1(x[0]) + '</button>'; }).join('') + '</div></div>' +
    '<div class="envois" id="c-envois"></div></div>' +
    '<div class="carte" id="carte" data-r><div class="c-haut"><p class="etiq">Carton d’invitation</p><p class="etiq gris">' + (noel ? 'Noël dans ' + noel + ' jours' : e(VILLE)) + '</p></div>' +
    '<div class="c-milieu"><p class="etiq gris">Une place à l’atelier pour</p><p class="c-pour"><span class="c-trait" id="c-pour-v">Lucie</span></p><p class="c-quoi">pour <span id="c-quoi-v">une initiation au tour</span></p></div>' +
    '<div class="c-bas"><span><b>' + e(NOM) + '</b><br>' + e(VILLE) + '</span><span style="text-align:right">de la part de <b><span class="c-trait" id="c-de-v">Paul</span></b><br>La date se choisit avec l’atelier.</span></div></div></div></div>';
  html += '<div class="bloc"><div class="groupes">' + img(offrirP, 'Une pièce de céramique') + '<div class="texte" data-r><p class="etiq"><span class="n">A</span>À plusieurs</p><h2 class="sous">Anniversaires, équipes, amis.</h2>' +
    '<p class="chapeau">L’atelier peut accueillir un groupe le temps d’une séance : chacun repart avec sa pièce, une fois cuite. Dites combien vous serez, et quand.</p><div class="boutons" style="margin-top:24px"><a class="bt" href="#venir" data-quoi="groupe">Demander pour un groupe</a></div></div></div></div>';
  html += '</section>';

  /* ----- VI. Venir ----- */
  var QUOI = [['initiation', 'Une première séance'], ['cours', 'Des cours réguliers'], ['stage', 'Un stage'], ['enfant', 'Un atelier enfant'], ['groupe', 'Un atelier en groupe'], ['piece', 'Une pièce'], ['bon', 'Un carton cadeau']];
  html += '<section class="salle" id="p-venir" data-page="venir">' + titreSalle(PAGE_DE.venir, 'Faire une demande') +
    '<div class="bloc serre"><div class="entete-bloc"><p class="chapeau" data-r>Dites ce qui vous tente et quand : l’atelier vous répond pour fixer la séance.</p></div>' +
    '<div class="billet-zone"><div class="reglages">' +
    '<div class="champ"><span class="lbl">Je voudrais</span><div class="puces" id="d-quoi">' + QUOI.map(function (x, i) { return '<button class="puce" type="button" data-v="' + x[0] + '" aria-pressed="' + (i ? 'false' : 'true') + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ" id="d-combien-z"><span class="lbl">Combien de personnes</span><div class="compteur"><button type="button" id="d-moins" aria-label="Une personne de moins">−</button><output id="d-n">1</output><button type="button" id="d-plus" aria-label="Une personne de plus">+</button></div></div>' +
    '<div class="champ" id="d-qui-z"><span class="lbl">Pour</span><div class="puces" id="d-qui"><button class="puce" type="button" data-v="adulte" aria-pressed="true">Adultes</button><button class="puce" type="button" data-v="enfant" aria-pressed="false">Enfants</button><button class="puce" type="button" data-v="deux" aria-pressed="false">Adultes et enfants</button></div></div>' +
    '<div class="champ" id="d-quand-z"><span class="lbl">Plutôt</span><div class="puces" id="d-quand">' + ['en semaine', 'le week-end', 'pendant les vacances', 'dès que possible'].map(function (x, i) { return '<button class="puce" type="button" data-v="' + x + '" aria-pressed="' + (i === 3 ? 'true' : 'false') + '">' + maj1(x) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ" id="d-forme-z"><span class="lbl">J’aimerais apprendre à faire</span><div class="puces" id="d-forme"><button class="puce" type="button" data-v="" aria-pressed="true">Je ne sais pas encore</button>' + ORDRE_FORMES.map(function (k) { return '<button class="puce" type="button" data-v="' + k + '" aria-pressed="false">' + maj1(FORMES[k].art) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ" id="d-piece-z" hidden><span class="lbl">La pièce</span><div class="puces" id="d-piece">' + PIECES.map(function (p) { return '<button class="puce" type="button" data-v="' + p.n + '" aria-pressed="false">N° ' + deux(p.n) + '</button>'; }).join('') + '</div></div>' +
    '<div class="champ"><label for="d-prenom">Votre prénom</label><input id="d-prenom" type="text" maxlength="30" autocomplete="given-name" placeholder="Votre prénom"></div>' +
    '</div><div class="droite"><div class="billet" id="billet"><div class="corps"><p class="etiq" style="opacity:.7">Billet de demande</p><p class="b-titre" id="b-titre">Une première séance</p><dl class="b-lignes" id="b-lignes"></dl><p class="b-msg" id="b-msg"></p></div><div class="souche"><span>' + e(NOM) + '</span></div><span id="b-forme"></span></div>' +
    '<div class="envois" id="d-envois"></div></div></div></div>';
  html += '<div class="bloc"><div class="coord">' +
    (TEL ? '<div data-r><p class="etiq gris">Téléphone</p><p class="v"><a href="tel:' + telUrl(TEL) + '">' + e(TEL) + '</a></p></div>' : '') +
    (MAIL ? '<div data-r><p class="etiq gris">Mail</p><p class="v"><a href="mailto:' + e(MAIL) + '">' + e(MAIL) + '</a></p></div>' : '<div data-r><p class="etiq gris">Mail</p><p class="v"><span class="attente">Ici, votre adresse mail</span></p></div>') +
    '<div data-r><p class="etiq gris">L’atelier</p><p class="v">' + e(VILLE) + (F.cp ? ' <span class="gris">(' + e(F.cp) + ')</span>' : '') + '</p>' + (F.instagram || F.facebook ? '<p style="margin-top:8px">' + (F.instagram ? '<a class="lien" href="' + e(F.instagram) + '" target="_blank" rel="noopener">Instagram</a> ' : '') + (F.facebook ? '<a class="lien" href="' + e(F.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') + '</p>' : '') + '</div>' +
    '</div></div>';
  html += '</section></main>';

  /* ----- Le colophon ----- */
  var FONTES = { grotesque: 'Inter et Newsreader', caslon: 'Libre Caslon et Inter', cormorant: 'Cormorant Garamond et Inter' };
  html += '<footer class="colophon">' + geant('p', NOM, '2,.3', 'grand', '3,.22') +
    '<div class="cols"><div><p class="etiq">Les salles</p><ul class="salles">' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + p.r + '. ' + p.t + '</a></li>'; }).join('') + '</ul></div>' +
    '<div class="large"><p class="etiq">Et autant de salles qu’on veut</p><p>Ce site peut compter autant de pages que vous le souhaitez. Par exemple :</p><ul class="autres"><li>Les expositions et les marchés</li><li>Le journal de l’atelier</li><li>Les stages de l’été</li><li>Les commandes sur mesure</li><li>La vaisselle pour les restaurants</li><li>Les émaux de l’atelier</li></ul></div>' +
    '<div><p class="etiq">Colophon</p><p>' + e(NOM) + ', ' + e(min1(METIER)) + ' à ' + e(VILLE) + '. Composé en ' + FONTES[POLICES] + '.</p><p class="gris">Photographies : ' + (F.credits || []).map(e).join(', ') + ' (Pexels). Photos d’illustration, à remplacer par les vôtres.</p></div></div>' +
    '<div class="fin"><span>Aperçu préparé pour ' + e(NOM) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span><a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a><p class="rep">Cette maquette vous plaît ? Répondez simplement au message.</p></div></footer>';
  html += '<div class="rideau" id="rideau" aria-hidden="true"><p class="etiq r-salle"><span class="n" id="r-n">Salle I</span><span id="r-nom">' + e(NOM) + '</span></p>' + geant('p', 'L’exposition', '1,.3', 'r-titre', '2,.24').replace(' data-r', '') + '</div>';

  var racine = document.createElement('div');
  racine.innerHTML = html;
  while (racine.firstChild) document.body.appendChild(racine.firstChild);
  /* Typographie française : espaces insécables avant ? ! : ; » et après « */
  (function () {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue;
      var t = n.nodeValue, u = t.replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« ');
      if (u !== t) n.nodeValue = u;
    }
  })();

  /* =================================================================== */
  /*  COMPORTEMENTS                                                      */
  /* =================================================================== */
  var lenis = null;
  if (!CALME && window.Lenis) {
    try {
      lenis = new window.Lenis({ lerp: .1, smoothWheel: true });
      var boucle = function (t) { lenis.raf(t); requestAnimationFrame(boucle); };
      requestAnimationFrame(boucle);
    } catch (x) { lenis = null; }
  }
  function haut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* Apparitions */
  var io = ('IntersectionObserver' in window && !CALME) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); io.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -7% 0px', threshold: .08 }) : null;
  function observer(scope) { $$('[data-r]:not(.vu)', scope).concat($$('.dessin', scope)).forEach(function (el) { if (io) io.observe(el); else el.classList.add('vu'); }); }

  /* Composition des titres */
  function ajuster(scope) { $$('[data-fit]', scope).forEach(composer); }
  function ajusterTout() {
    var p = $('.salle.active'); if (p) ajuster(p);
    ajuster($('.colophon'));
    // Tourner et Modeler : la même taille, celle du plus long
    var g = $$('.salle.active .g-deux'); if (g.length === 2) { var m = Math.min(parseFloat(g[0].style.fontSize) || 0, parseFloat(g[1].style.fontSize) || 0); if (m) g.forEach(function (x) { x.style.fontSize = m + 'px'; }); }
    mesurerFour();
  }

  /* Les salles et le texte de salle */
  var courante = null, enCours = false;
  var rideau = $('#rideau');
  function afficher(id) {
    $$('.salle').forEach(function (s) { s.classList.toggle('active', s.getAttribute('data-page') === id); });
    $$('.tete nav a').forEach(function (x) { x.classList.toggle('ici', x.getAttribute('data-page') === id); });
    courante = id;
    document.title = (id === 'exposition' ? '' : PAGE_DE[id].t + ', ') + (F.titre || NOM);
    haut();
    ajusterTout();
    observer($('#p-' + id));
    if (lenis) lenis.resize();
    tic();
  }
  function montrer(id, apres) {
    if (!PAGE_DE[id]) id = 'exposition';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); if (apres) apres(); return; }
    if (CALME || !courante || enCours) { afficher(id); if (apres) apres(); return; }
    enCours = true;
    var p = PAGE_DE[id];
    $('#r-n').textContent = 'Salle ' + p.r;
    var t = $('.r-titre', rideau); t.setAttribute('data-texte', p.t); composer(t);
    rideau.classList.remove('part');
    void rideau.offsetWidth;
    rideau.classList.add('monte');
    setTimeout(function () {
      afficher(id);
      if (apres) apres();
      setTimeout(function () {
        rideau.classList.remove('monte'); rideau.classList.add('part');
        setTimeout(function () { rideau.classList.remove('part'); enCours = false; }, 680);
      }, 260);
    }, 820);
  }
  function routeDuHash() { var h = (location.hash || '').replace('#', ''); return PAGE_DE[h] ? h : 'exposition'; }

  /* Le menu */
  var menu = $('#menu'), btMenu = $('#bt-menu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); btMenu.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  btMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); btMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); var l = $('a', menu); if (l) l.focus({ preventScroll: true }); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  window.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* Les liens internes, avec leurs préréglages (quoi, forme, pièce) */
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
    if (!l) return;
    var id = l.getAttribute('href').slice(1);
    if (!PAGE_DE[id]) return;
    ev.preventDefault();
    if (l.hasAttribute('data-quoi')) demande.quoi = l.getAttribute('data-quoi') === 'offrir' ? 'bon' : l.getAttribute('data-quoi');
    if (l.hasAttribute('data-piece')) { demande.quoi = 'piece'; demande.piece = +l.getAttribute('data-piece'); }
    if (l.id === 'forme-demande') { demande.forme = formeIci; if (['piece', 'bon', 'groupe'].indexOf(demande.quoi) >= 0) demande.quoi = 'initiation'; }
    if (id === 'venir') majDemande();
    if (location.hash !== '#' + id) history.pushState(null, '', '#' + id);
    montrer(id);
  });
  window.addEventListener('popstate', function () { montrer(routeDuHash()); });

  /* Le catalogue : filtres et couleur au toucher */
  var cat = $('#catalogue');
  function motif() { var i = 0; $$('.oeuvre', cat).forEach(function (o) { o.classList.remove('k0', 'k1', 'k2', 'k3', 'k4', 'k5'); if (!o.classList.contains('cache')) o.classList.add('k' + (i++ % 6)); }); }
  motif();
  $$('.filtres .puce').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-filtre');
      $$('.filtres .puce').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $$('.oeuvre', cat).forEach(function (o) { o.classList.toggle('cache', !!f && o.getAttribute('data-forme') !== f); });
      motif(); observer(cat); if (lenis) lenis.resize();
    });
  });
  document.addEventListener('click', function (ev) { var c = ev.target.closest ? ev.target.closest('.oeuvre .cadre') : null; if (c) c.parentNode.classList.toggle('couleur'); });

  /* La planche des formes */
  var formeIci = 'bol', anim = null;
  var svg = $('.planche .dessin');
  var geoIci = geometrie('bol', BOITE);
  function dessiner(g, t2) {
    var c = $$('path', svg);
    c[0].setAttribute('d', cheminAnse(g.anse)); c[0].setAttribute('stroke-width', g.ep.toFixed(1)); c[0].style.opacity = g.op;
    c[1].setAttribute('d', cheminAnse(g.anse)); c[1].setAttribute('stroke-width', Math.max(g.ep - 3.2, 0).toFixed(1)); c[1].style.opacity = g.op;
    c[2].setAttribute('d', chemin(g.coupe, true));
    c[3].setAttribute('d', chemin(g.vue, true));
    c[4].setAttribute('d', chemin(g.trait));
    var xd = g.droite + 26 + (g.op ? g.ep * 2.4 : 0);
    $('.c-h', svg).setAttribute('d', 'M' + (xd - 6) + ' ' + g.base + 'H' + (xd + 6) + 'M' + xd + ' ' + g.base + 'V' + g.haut + 'M' + (xd - 6) + ' ' + g.haut + 'H' + (xd + 6));
    var th = $('.t-h', svg); th.setAttribute('x', xd + 12); th.setAttribute('y', (g.base + g.haut) / 2 + 4);
    var yd = g.haut - 22, xa = g.x0 - (g.droite - g.x0);
    $('.c-d', svg).setAttribute('d', 'M' + xa + ' ' + (yd - 6) + 'V' + (yd + 6) + 'M' + xa + ' ' + yd + 'H' + g.droite + 'M' + g.droite + ' ' + (yd - 6) + 'V' + (yd + 6));
    var td = $('.t-d', svg); td.setAttribute('x', g.x0); td.setAttribute('y', yd - 9);
    var l5 = 5 * g.s;
    var r = $$('.echelle rect', svg); r[0].setAttribute('width', l5 / 2); r[1].setAttribute('x', 30 + l5 / 2); r[1].setAttribute('width', l5 / 2);
    $('.t-e2', svg).setAttribute('x', 30 + l5 - 8);
    if (t2) { th.textContent = 'H ' + t2.H + ' cm'; td.textContent = 'Ø ' + t2.D + ' cm'; }
  }
  dessiner(geoIci, FORMES.bol);
  function changerForme(nom) {
    if (nom === formeIci) return;
    var de = geoIci, vers = geometrie(nom, BOITE), f = FORMES[nom], t0 = performance.now(), duree = CALME ? 0 : 750;
    formeIci = nom;
    $$('.planche .formes .puce').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-forme') === nom ? 'true' : 'false'); });
    $('#fig-nom').textContent = 'Pl. ' + (ORDRE_FORMES.indexOf(nom) + 1) + '. ' + f.nom;
    $('#forme-demande').textContent = 'Apprendre à faire ' + f.art;
    if (anim) cancelAnimationFrame(anim);
    var pas = function (now) {
      var t = duree ? Math.min(1, (now - t0) / duree) : 1, k = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      var g = { coupe: melange(de.coupe, vers.coupe, k), vue: melange(de.vue, vers.vue, k), trait: melange(de.trait, vers.trait, k), anse: melange(de.anse, vers.anse, k), ep: de.ep + (vers.ep - de.ep) * k, op: de.op + (vers.op - de.op) * k, s: de.s + (vers.s - de.s) * k, x0: vers.x0, base: vers.base, haut: de.haut + (vers.haut - de.haut) * k, droite: de.droite + (vers.droite - de.droite) * k };
      dessiner(g, t > .5 ? f : null);
      if (t < 1) anim = requestAnimationFrame(pas); else { geoIci = vers; anim = null; }
    };
    anim = requestAnimationFrame(pas);
  }
  $$('.planche .formes .puce').forEach(function (b) { b.addEventListener('click', function () { changerForme(b.getAttribute('data-forme')); }); });

  /* Le nuancier : la couleur du site */
  function choisirEmail(id, garder) {
    var x = EMAIL_DE[id] || EMAUX[0];
    H.setAttribute('data-email', x.id);
    $$('.essai').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-e') === x.id ? 'true' : 'false'); });
    $('#email-nom').textContent = x.nom; $('#email-dit').textContent = x.dit;
    if (garder) { try { localStorage.setItem('mono-email-' + F.slug, x.id); } catch (z) {} }
  }
  choisirEmail(H.getAttribute('data-email'));
  $$('.essai').forEach(function (b) { b.addEventListener('click', function () { choisirEmail(b.getAttribute('data-e'), true); }); });

  /* Le feu : la température suit le défilement */
  var four = $('#four'), fourHaut = 0, fourH = 1, tPrec = -1, etPrec = -1;
  function mesurerFour() { if (!four || courante !== 'atelier') return; var r = four.getBoundingClientRect(); fourHaut = r.top + window.pageYOffset; fourH = Math.max(1, four.offsetHeight - window.innerHeight); }
  function fmt(n) { return n >= 1000 ? Math.floor(n / 1000) + ' ' + String(n % 1000).padStart(3, '0') : String(n); }
  var ticPrevu = false;
  function tic() { if (ticPrevu) return; ticPrevu = true; requestAnimationFrame(function () { ticPrevu = false; majFour(); }); }
  function majFour() {
    if (!four || courante !== 'atelier') return;
    var y = lenis ? lenis.scroll : window.pageYOffset;
    var p = Math.min(1, Math.max(0, (y - fourHaut) / fourH));
    var q = Math.min(1, Math.max(0, (p - .08) / .8));
    var temp = Math.round(20 + 1260 * (q * q * (3 - 2 * q)));
    if (temp !== tPrec) {
      tPrec = temp;
      $('#four-t').textContent = fmt(temp);
      $('#four-j').style.transform = 'scaleX(' + ((temp - 20) / 1260).toFixed(4) + ')';
      four.classList.toggle('chaud', temp > 900);
    }
    var et = 0; ETAPES.forEach(function (x, i) { if (temp >= x[0]) et = i; });
    if (p > .93) et = 4; else if (et === 4) et = 3;
    if (et !== etPrec) { etPrec = et; $('#four-etape').innerHTML = '<h3 class="sous-petit">' + ETAPES[et][1] + '</h3><p>' + ETAPES[et][2] + '</p>'; }
  }
  if (lenis) lenis.on('scroll', tic);
  window.addEventListener('scroll', tic, { passive: true });

  /* Une séance : la photo suit le moment lu */
  if ('IntersectionObserver' in window) {
    var ioS = new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (!x.isIntersecting) return;
        var i = +x.target.getAttribute('data-i');
        $$('.seance .moment').forEach(function (m, j) { m.classList.toggle('ici', j === i); });
        $$('.seance .pile .cadre').forEach(function (c, j) { c.classList.toggle('ici', j === i); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    $$('.seance .moment').forEach(function (m) { ioS.observe(m); });
  }

  /* Le carton d'invitation */
  var cPour = $('#c-pour'), cDe = $('#c-de'), carte = $('#carte'), cQuoi = 'une initiation au tour', touche = false;
  var DEMO = [['Lucie', 'Paul'], ['Inès', 'Marc'], ['Jeanne', 'Sami'], ['Hugo', 'Claire']], di = 0;
  function majCarton() {
    var p = cPour.value.trim(), d = cDe.value.trim();
    if (touche) { $('#c-pour-v').textContent = p || 'Son prénom'; $('#c-de-v').textContent = d || '…'; }
    $('#c-quoi-v').textContent = cQuoi;
    var msg = 'Bonjour, je voudrais offrir ' + cQuoi + (p ? ' à ' + p : '') + ' : pouvez-vous me préparer un carton cadeau ? Merci !' + (d ? ' ' + d : '');
    $('#c-envois').innerHTML = envois(msg, 'Un carton cadeau', 'Demander ce carton');
  }
  [cPour, cDe].forEach(function (i) { i.addEventListener('input', function () { touche = true; majCarton(); }); });
  $$('#c-quoi .puce').forEach(function (b) { b.addEventListener('click', function () { $$('#c-quoi .puce').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); cQuoi = b.getAttribute('data-v'); majCarton(); }); });
  if (!CALME) setInterval(function () {
    if (touche || courante !== 'offrir' || document.hidden) return;
    carte.classList.add('tape');
    setTimeout(function () { di = (di + 1) % DEMO.length; $('#c-pour-v').textContent = DEMO[di][0]; $('#c-de-v').textContent = DEMO[di][1]; carte.classList.remove('tape'); }, 320);
  }, 2600);

  /* Le billet de demande */
  var demande = { quoi: 'initiation', n: 1, qui: 'adulte', quand: 'dès que possible', forme: '', piece: 0, prenom: '' };
  var LIB = { initiation: 'Une première séance', cours: 'Des cours réguliers', stage: 'Un stage', enfant: 'Un atelier enfant', groupe: 'Un atelier en groupe', piece: 'Une pièce', bon: 'Un carton cadeau' };
  var PHR = { initiation: 'une première séance de poterie', cours: 'des cours réguliers', stage: 'un stage', enfant: 'un atelier pour enfant', groupe: 'un atelier en groupe', bon: 'un carton cadeau' };
  function envois(msg, sujet, libSms) {
    var h = '';
    if (MOB) h += '<a class="bt" href="sms:' + telUrl(F.mobile) + '?&body=' + encodeURIComponent(msg) + '">' + (libSms || 'Envoyer par SMS') + '</a>';
    if (MAIL) h += '<a class="bt' + (MOB ? ' creux' : '') + '" href="mailto:' + e(MAIL) + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(msg) + '">Par mail</a>';
    if (!MOB && TEL) h += '<a class="bt sans" href="tel:' + telUrl(TEL) + '">Appeler</a>';
    h += '<button class="bt creux sans copier" type="button" data-msg="' + e(msg) + '">Copier le message</button>';
    h += '<p class="note">Le message s’ouvre sur votre téléphone, prêt à partir.</p>';
    return h;
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('.copier') : null; if (!b) return;
    var m = b.getAttribute('data-msg'), ok = function () { b.textContent = 'Copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(m).then(ok, ok); else ok();
  });
  function brancher(id, cle, conv) {
    $$('#' + id + ' .puce').forEach(function (b) {
      b.addEventListener('click', function () { demande[cle] = conv ? conv(b.getAttribute('data-v')) : b.getAttribute('data-v'); if (cle === 'piece' && demande.piece) demande.quoi = 'piece'; majDemande(); });
    });
  }
  brancher('d-quoi', 'quoi'); brancher('d-qui', 'qui'); brancher('d-quand', 'quand'); brancher('d-forme', 'forme'); brancher('d-piece', 'piece', function (v) { return +v; });
  $('#d-moins').addEventListener('click', function () { demande.n = Math.max(1, demande.n - 1); majDemande(); });
  $('#d-plus').addEventListener('click', function () { demande.n = Math.min(30, demande.n + 1); majDemande(); });
  $('#d-prenom').addEventListener('input', function () { demande.prenom = this.value.trim(); majDemande(); });
  function majDemande() {
    var d = demande, piece = d.quoi === 'piece';
    if (piece && !d.piece && PIECES.length) d.piece = 0;
    var sel = function (id, v) { $$('#' + id + ' .puce').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v')) === String(v) ? 'true' : 'false'); }); };
    sel('d-quoi', d.quoi); sel('d-qui', d.qui); sel('d-quand', d.quand); sel('d-forme', d.forme); sel('d-piece', d.piece);
    $('#d-n').textContent = d.n;
    $('#d-piece-z').hidden = !piece;
    ['d-combien-z', 'd-qui-z', 'd-forme-z'].forEach(function (z) { $('#' + z).hidden = piece || (d.quoi === 'bon' && z !== 'd-combien-z'); });
    $('#d-quand-z').hidden = piece;
    var P = PIECES[d.piece - 1];
    $('#b-titre').textContent = piece && P ? 'Pièce n° ' + deux(P.n) : LIB[d.quoi];
    var personnes = d.n + ' ' + (d.qui === 'enfant' ? (d.n > 1 ? 'enfants' : 'enfant') : d.qui === 'deux' ? (d.n > 1 ? 'personnes, adultes et enfants' : 'personne') : (d.n > 1 ? 'adultes' : 'adulte'));
    var lignes = piece ? [['Pièce', P ? P.titre : 'Choisissez son numéro'], ['Atelier', NOM]] : [['Pour', personnes], ['Quand', maj1(d.quand)]].concat(d.forme ? [['Forme', maj1(FORMES[d.forme].art)]] : []).concat([['Atelier', NOM + ', ' + VILLE]]);
    $('#b-lignes').innerHTML = lignes.map(function (l) { return '<dt>' + l[0] + '</dt><dd>' + e(l[1]) + '</dd>'; }).join('');
    var msg;
    if (piece) msg = 'Bonjour, je m’intéresse à ' + (P ? 'la pièce n° ' + deux(P.n) + ' (' + P.titre + ')' : 'une de vos pièces') + ' vue sur votre site : est-elle encore disponible ? Merci !';
    else {
      msg = 'Bonjour, je voudrais ' + (d.quoi === 'bon' ? 'offrir ' : 'réserver ') + PHR[d.quoi] + ' pour ' + personnes + ', ' + d.quand + '.';
      if (d.forme) msg += ' J’aimerais apprendre à faire ' + FORMES[d.forme].art + '.';
      msg += ' Merci !';
    }
    if (d.prenom) msg += ' ' + d.prenom;
    $('#b-msg').textContent = '« ' + msg + ' »';
    $('#b-forme').innerHTML = d.forme ? petiteForme(d.forme) : '';
    $('#d-envois').innerHTML = envois(msg, piece ? 'Une pièce vue sur votre site' : 'Demande depuis votre site');
  }
  majDemande(); majCarton();

  /* Redimensionnement */
  var tR = null, lw = window.innerWidth;
  window.addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(function () { if (window.innerWidth === lw && 'ontouchstart' in window) return; lw = window.innerWidth; ajusterTout(); if (lenis) lenis.resize(); tic(); }, 160); });

  /* Départ */
  afficher(routeDuHash());
  observer(document);
  /* L'ouverture (07/12/2026 : remplace le volet Bonjour)
     Le chargement : la galerie est dans le noir ; au milieu, la photo de couverture, avec son cartel, s'allume comme une
     pièce qu'on éclaire : elle se dévoile de bas en haut (le geste des cadres du site) au rythme du chargement (polices et
     photo ; 1 s au moins, 2,5 s au plus). Quand tout est prêt, le noir monte comme le texte de salle (son bord est un
     filet de lumière, lisible aussi en palette nuit), la photo glisse à sa place dans la couverture, et seulement une
     fois posée le grand nom se lève au-dessus d'elle : la dernière image de l'ouverture est l'accueil.
     ?ouverture=0.4 fige le chargement à 40 %, ?ouverture=1.5 la transition à moitié (captures). */
  (function () {
    var el = $('#ouv'), cp = $('.couv-photo'), cadre = cp && $('.cadre', cp), im = cadre && $('img', cadre);
    if (!el) return;
    if (CALME || courante !== 'exposition' || !im) { el.parentNode.removeChild(el); H.classList.remove('ouverture', 'ouv-tient'); return; }
    // LACHE : le nom et le texte de l'accueil ne se lèvent qu'une fois la photo presque posée (jamais sous elle)
    var T_MIN = 1000, T_MAX = 2500, T_TR = 1200, LACHE = 0.8;
    var m = /[?&]ouverture=([\d.]+)/.exec(location.search), fige = m ? parseFloat(m[1]) : null;
    if (lenis) lenis.stop();
    // pas de overflow:hidden (la barre de défilement ferait sauter la page à la fin) : on retient seulement la molette
    function bloque(ev) { ev.preventDefault(); }
    function touche(ev) { if ([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'].indexOf(ev.key) >= 0) ev.preventDefault(); }
    window.addEventListener('wheel', bloque, { passive: false });
    window.addEventListener('touchmove', bloque, { passive: false });
    window.addEventListener('keydown', touche);
    var noir = $('.ouv-noir', el), lum = $('.ouv-lum', el);
    // la copie de la photo et de son cartel, posée exactement sur l'originale, puis déplacée au centre par une transformation
    var cl = cp.cloneNode(true);
    cl.className = 'couv-photo ouv-photo';
    $$('[data-r]', cl).forEach(function (x) { x.removeAttribute('data-r'); x.classList.remove('vu'); });
    var ci = $('img', cl), ca = $('.cartel', cl) || document.createElement('i');
    ci.removeAttribute('loading'); ci.removeAttribute('srcset'); ci.src = im.currentSrc || im.src;
    el.appendChild(cl);
    var G = {};
    function mesurer() {
      var r = cp.getBoundingClientRect(), rc = cadre.getBoundingClientRect();
      cl.style.left = r.left + 'px'; cl.style.top = r.top + 'px'; cl.style.width = r.width + 'px'; cl.style.height = r.height + 'px';
      var vw = innerWidth, vh = innerHeight, tel = vw < 821;
      var k = Math.min(1, vw * (tel ? 0.84 : 0.46) / rc.width, vh * (tel ? 0.46 : 0.5) / rc.height);
      G.k = k;
      // le centre du cadre (pas du bloc) au centre de l'écran, un peu au-dessus pour laisser la place au cartel
      G.dx = vw / 2 - (rc.left + rc.width / 2);
      G.dy = vh * 0.47 - (rc.top + rc.height / 2);
      G.ox = rc.left - r.left + rc.width / 2; G.oy = rc.top - r.top + rc.height / 2;
      cl.style.transformOrigin = G.ox + 'px ' + G.oy + 'px';
    }
    function bor(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
    function lisse(x) { x = bor(x); return x * x * (3 - 2 * x); }
    function sortie(x) { x = bor(x); return 1 - Math.pow(1 - x, 3); }
    function eio(x) { x = bor(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    // p : avancée du chargement (0 à 1) ; k : la transition (null pendant le chargement)
    function dessiner(p, k) {
      var a = sortie(p / 0.9);
      ci.style.clipPath = 'inset(' + ((1 - a) * 100).toFixed(2) + '% 0 0 0)';
      ci.style.transform = 'scale(' + (1.14 - 0.14 * sortie(p)).toFixed(4) + ')';
      ci.style.filter = 'grayscale(1) contrast(1.07) brightness(' + (0.35 + 0.67 * lisse(p)).toFixed(3) + ')';
      lum.style.opacity = (lisse(p / 0.7) * (k == null ? 1 : 1 - lisse(k / 0.4))).toFixed(3);
      var v = k == null ? 0 : eio(k / 0.9), s = G.k + (1 - G.k) * v;
      cl.style.transform = 'translate3d(' + (G.dx * (1 - v)).toFixed(1) + 'px,' + (G.dy * (1 - v)).toFixed(1) + 'px,0) scale(' + s.toFixed(4) + ')';
      // le cartel : clair sur le noir, puis à l'encre une fois sur la page
      cl.classList.toggle('sur-page', k != null && k > 0.42);
      ca.style.opacity = lisse((p - 0.08) / 0.34).toFixed(3);
      noir.style.transform = 'translate3d(0,' + (k == null ? 0 : -100 * eio(k / 0.78)).toFixed(3) + '%,0)';
      noir.classList.toggle('monte', k != null && k > 0);
    }
    var lache = false;
    function lacher() { if (lache) return; lache = true; H.classList.remove('ouv-tient'); }
    function finir() {
      lacher();
      H.classList.remove('ouverture');
      if (el.parentNode) el.parentNode.removeChild(el);
      window.removeEventListener('wheel', bloque); window.removeEventListener('touchmove', bloque); window.removeEventListener('keydown', touche);
      if (lenis) lenis.start();
    }
    mesurer(); dessiner(0, null);
    var att = [document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve()];
    att.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve());
    var pret = false, tout = Promise.race([Promise.all(att), new Promise(function (ok) { setTimeout(ok, T_MAX); })]);
    tout.then(function () { pret = true; ajusterTout(); mesurer(); });
    if (fige != null) {
      tout.then(function () { setTimeout(function () { mesurer(); if (fige <= 1) dessiner(fige, null); else { var k = Math.min(1, fige - 1); if (k > LACHE) lacher(); dessiner(1, k); } }, 60); });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    requestAnimationFrame(function image(now) {
      var t = now - t0;
      if (tOuv == null && ((pret && t >= T_MIN) || t >= T_MAX)) { tOuv = t; mesurer(); window.OUVERTURE = { debut: now }; }
      var k = tOuv == null ? null : bor((t - tOuv) / T_TR);
      mesurer();
      if (k != null && k > LACHE) lacher();
      dessiner(Math.min(1, t / T_MIN), k);
      if (k === 1) finir(); else requestAnimationFrame(image);
    });
  })();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajusterTout(); tic(); });
  window.addEventListener('load', function () { ajusterTout(); if (lenis) lenis.resize(); });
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
