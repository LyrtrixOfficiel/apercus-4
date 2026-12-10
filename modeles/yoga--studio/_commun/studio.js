/* Famille « yoga, DA Le studio » (09/12/2026). Écrit toute la maquette à partir de window.FICHE (voir _outils/generer.py),
   de window.YOGA_TEXTES (studio-textes.js) et de window.YOGA_PHOTOS (photos/catalogue.js).
   Minimalisme typographique : un fond uni, une seule couleur d'accent, une police display variable (Archivo, axe de
   largeur 62 à 125, ou Bricolage Grotesque) en très grand. Les mots font le yoga : ils s'étirent en largeur à
   l'inspiration (l'effort), se resserrent et se posent à l'expiration (le relâchement). Le nom est un bloc justifié :
   chaque ligne est étirée à la même largeur. Photos de pratique dans des formes pleines (disque, demi-disque, quart,
   colonne). Deux jeux : « Quel cours pour vous ? » (page Les cours) et trois souffles guidés (page Respirer) ; plus le
   planning de la semaine avec le jour réel. La demande part par SMS ou mail depuis le téléphone du visiteur.
   Ne lit jamais le réglage de mouvement réduit du système : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture,
   ?ouverture=0.5 fige l'ouverture (0 à 1 : le chargement, 1 à 2 : la transition), pour les captures.
   Essais : ?palette=safran|corail|outremer|eau|prune  ?polices=archivo|minuscule|bricolage  ?dispo=a|b|c  ?date=2027-05-12 */
(function () {
  'use strict';
  var F = window.FICHE || {}, T = window.YOGA_TEXTES, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function doux(t) { t = borne(t, 0, 1); return 1 - Math.pow(1 - t, 3); }
  function dedans(t) { t = borne(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function cap(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function sa(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function fnv(s) { var h = 0x811c9dc5, b = unescape(encodeURIComponent(s)); for (var i = 0; i < b.length; i++) { h ^= b.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  function param(n) { var m = new RegExp('[?&]' + n + '=([^&#]*)').exec(Q); return m ? decodeURIComponent(m[1]) : null; }
  var calme = H.classList.contains('calme');

  /* ---------------- l'empreinte du slug : palette, polices, disposition ---------------- */
  var slug = F.slug || F.dossier || 'exemple';
  var hh = fnv(slug);
  var PALETTES = ['safran', 'corail', 'outremer', 'eau', 'prune'], POLICES = ['archivo', 'minuscule', 'bricolage'], DISPOS = ['a', 'b', 'c'];
  var PAL = param('palette') || F.palette || PALETTES[hh % PALETTES.length];
  var POL = param('polices') || F.polices || POLICES[Math.floor(hh / 7) % POLICES.length];
  var DISPO = param('dispo') || F.disposition || DISPOS[Math.floor(hh / 29) % DISPOS.length];
  H.setAttribute('data-palette', PAL); H.setAttribute('data-polices', POL); H.className = H.className.replace(/\bdisp-\w\b/g, '') + ' disp-' + DISPO;
  var AX = { archivo: { min: 62, max: 108, g: 520, gl: 200 }, minuscule: { min: 62, max: 108, g: 460, gl: 160 }, bricolage: { min: 75, max: 100, g: 540, gl: 220 } }[POL] || { min: 62, max: 108, g: 520, gl: 200 };
  var graine = hh || 1;
  function hasard() { graine ^= graine << 13; graine >>>= 0; graine ^= graine >>> 17; graine ^= graine << 5; graine >>>= 0; return graine / 4294967296; }
  function melange(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(hasard() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  /* ---------------- les mots du professeur ---------------- */
  function jolie(s) { s = String(s || '').replace(/\s+/g, ' ').trim().replace(/'/g, '’'); return s; }
  var nom = jolie(F.nom || F.personne || 'Votre studio de yoga');
  var personne = jolie(F.personne || '');
  var prenom = jolie(F.prenom || (personne && personne !== nom ? personne.split(' ')[0] : (/^[A-ZÉÈ][a-zéèëïîôç]+ [A-ZÉÈ][\wéèëïîôç’-]+$/.test(nom) ? nom.split(' ')[0] : '')));
  var fem = F.sexe === 'F' || (!F.sexe && /professeure|enseignante|praticienne/i.test(F.metier || ''));
  var metier = jolie(F.metier || '');
  if (!metier || /bien-?[êe]tre/i.test(metier)) metier = fem ? 'Professeure de yoga' : 'Professeur de yoga';
  if (fem) metier = metier.replace(/^Professeur\b(?!e)/, 'Professeure').replace(/^Enseignant\b(?!e)/, 'Enseignante');
  var ville = jolie(F.ville || '');
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var telBrut = String(F.mobile || F.tel || F.fixe || '').replace(/[^\d+]/g, '');
  var telIntl = telBrut ? (telBrut.charAt(0) === '+' ? telBrut : '+33' + telBrut.replace(/^0/, '')) : '';
  var telJoli = telBrut ? (telBrut.charAt(0) === '+' ? F.mobile || F.tel : telBrut.replace(/(\d\d)(?=\d)/g, '$1 ')) : '';
  var portable = /^(0|\+33)[67]/.test(telBrut);
  var mail = F.mail || F.email || '';
  var desc = jolie(F.description || (F.approche && F.approche[0]) || '');
  var apropos = (F.apropos || []).filter(Boolean).slice(0, 3);
  var communes = (F.communes || []).filter(Boolean).slice(0, 12);
  var qui = prenom || (nom.length < 22 ? nom : (fem ? 'votre professeure' : 'votre professeur'));
  var quiDe = prenom ? (/^[aeiouyéèâîôhAEIOUYÉÈÂÎÔH]/.test(prenom) ? 'd’' : 'de ') + prenom : (fem ? 'de votre professeure' : 'de votre professeur');

  // styles et lieux : la fiche, sinon ce que disent le métier, le nom, la description et les spécialités
  var tout = sa([F.metier, F.nom, F.description, (F.specialites || []).join(' '), (F.styles || []).join(' ')].join(' '));
  var CLES = { hatha: /hatha/, vinyasa: /vinyasa|flow/, yin: /\byin\b/, kundalini: /kundalini/, ashtanga: /ashtanga/, prenatal: /pre ?natal|prenatal|grossesse|femmes? enceintes?/, enfants: /enfant|kids/, nidra: /nidra/ };
  function cleStyle(s) { s = sa(s); for (var k in CLES) if (CLES[k].test(s) || s === k) return k; return null; }
  var STY = [];
  (F.styles || []).concat(F.specialites || []).forEach(function (s) { var k = cleStyle(s); if (k && STY.indexOf(k) < 0) STY.push(k); });
  Object.keys(CLES).forEach(function (k) { if (STY.indexOf(k) < 0 && CLES[k].test(tout)) STY.push(k); });
  var stylesSiens = STY.length > 0;
  var STYLES = stylesSiens ? STY : ['hatha', 'vinyasa', 'yin', 'nidra'];
  var LCLES = { salle: /salle|studio|collectif/, 'plein-air': /plein[ -]air|dehors|exterieur|plage|parc/, domicile: /domicile|chez vous|particulier/, entreprise: /entreprise|bureau|salaries/, 'en-ligne': /en ligne|visio|zoom|online|distance/ };
  var LIEUX = [];
  (F.lieux || []).forEach(function (s) { s = sa(s).replace(/\s+/g, '-'); for (var k in LCLES) if ((k === s || LCLES[k].test(s.replace(/-/g, ' '))) && LIEUX.indexOf(k) < 0) LIEUX.push(k); });
  if (!F.lieux) Object.keys(LCLES).forEach(function (k) { if (LIEUX.indexOf(k) < 0 && LCLES[k].test(tout)) LIEUX.push(k); });
  var lieuxSiens = LIEUX.length > 0;
  if (!lieuxSiens) LIEUX = ['salle', 'domicile', 'en-ligne'];

  /* ---------------- la date : le jour réel (heure de Paris), ou ?date= ---------------- */
  var JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11, 0) : new Date(); })();
  var JI = (AUJ.getDay() + 6) % 7, HEURE = AUJ.getHours() + AUJ.getMinutes() / 60;
  if (!/[?&]date=/.test(Q)) try {
    var o = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    JI = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(o.weekday); HEURE = (+o.hour) + (+o.minute) / 60;
  } catch (x) {}
  if (JI < 0) JI = 0;

  // le planning de la fiche : [{jour, debut, fin|duree, style, lieu, niveau}] ; sinon des emplacements honnêtes
  function hm(s) { var m = /(\d{1,2})\s*[h:.]\s*(\d{0,2})/.exec(String(s || '')); return m ? +m[1] + (+(m[2] || 0)) / 60 : null; }
  function heureJolie(h) { var m = Math.round((h % 1) * 60); return Math.floor(h) + ' h' + (m ? ' ' + (m < 10 ? '0' : '') + m : ''); }
  var PLAN = [];
  (F.planning || []).forEach(function (c) {
    var j = typeof c.jour === 'number' ? (c.jour + 6) % 7 : JOURS.indexOf(sa(c.jour).replace(/s$/, ''));
    var d = hm(c.debut || c.heure); if (j < 0 || d == null) return;
    var f = hm(c.fin); if (f == null) f = d + (+c.duree || 60) / 60;
    PLAN.push({ j: j, d: d, f: f, style: cleStyle(c.style || '') || '', titre: c.titre || '', lieu: c.lieu || '', niveau: c.niveau || '' });
  });
  PLAN.sort(function (a, b) { return a.j - b.j || a.d - b.d; });
  var planSien = PLAN.length > 0;
  // sans planning : deux à quatre emplacements, toujours les mêmes pour ce professeur
  var VIDES = [];
  if (!planSien) {
    var modeles = [[0, 'soir'], [1, 'midi'], [2, 'soir'], [3, 'matin'], [4, 'soir'], [5, 'matin']];
    modeles = melange(modeles).slice(0, 4).sort(function (a, b) { return a[0] - b[0]; });
    modeles.forEach(function (m) { VIDES.push({ j: m[0], moment: m[1] }); });
  }
  function creneauTexte(c) { return heureJolie(c.d) + ' à ' + heureJolie(c.f); }
  function styleNom(k) { return k && T.styles[k] ? T.styles[k].nom : ''; }

  /* ---------------- les photos : celles du professeur d'abord, puis Pexels (tirage du slug) ---------------- */
  var CAT = window.YOGA_PHOTOS || {};
  var P = {}; Object.keys(CAT).forEach(function (k) { P[k] = melange(CAT[k]); });
  var curseur = {};
  var utilises = {};
  function prend(cat) { var l = P[cat] || []; if (!l.length) return null; curseur[cat] = (curseur[cat] || 0) + 1; var x = l[(curseur[cat] - 1) % l.length]; utilises[x[1]] = 1; return x[0]; }
  var PERSO = (F.photos || []).filter(Boolean).map(function (f) { return { f: f }; });
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? PERSO[persoPris++] : null; }
  function src(k, petit) { return typeof k === 'object' ? k.f : '../_commun/photos/' + k + (petit ? '-800' : '') + '.webp'; }
  function photo(k, forme, cls, alt, tard) {
    if (!k) return '';
    var perso = typeof k === 'object';
    return '<figure class="ph ' + forme + ' ' + (cls || '') + (perso ? ' perso' : '') + '"><img src="' + e(src(k, !perso)) + '"' + (perso ? '' : ' srcset="' + src(k, true) + ' 800w, ' + src(k) + ' 1600w" sizes="(min-width: 900px) 50vw, 100vw"') +
      ' alt="' + e(alt || 'Pratique du yoga') + '"' + (tard === false ? '' : ' loading="lazy"') + ' decoding="async"></figure>';
  }
  var ILLU = '<p class="illu">photos d’illustration, à remplacer par les vôtres</p>';

  /* ---------------- le sceau Kazura ---------------- */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', nom: 'Accueil', titre: 'Accueil' },
    { id: 'cours', nom: 'Les cours', titre: 'Les cours' },
    { id: 'planning', nom: 'Planning', titre: 'La semaine' },
    { id: 'respirer', nom: 'Respirer', titre: 'Respirer' },
    { id: 'premier', nom: 'Premier cours', titre: 'Premier cours' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });

  // un grand titre « plein » : chaque ligne (séparée par |) est étirée à la largeur du bloc
  function plein(txt, cls, tag) {
    tag = tag || 'h2';
    return '<' + tag + ' class="plein ' + (cls || '') + '" data-lignes="' + e(txt) + '" aria-label="' + e(txt.replace(/\|/g, ' ')) + '"></' + tag + '>';
  }
  function tete(id, titre, chapo, extra) {
    // à droite (ordinateur), une forme pleine différente par page, la photo dedans
    var f = { cours: ['disque', 'posture'], planning: ['colonne', 'salle'], premier: ['quart', 'cours'] }[id];
    var ph = f ? '<div class="tp-ph tp-' + f[0] + '" aria-hidden="true"><div class="tp-fond"></div>' + photo(sienne() || prend(f[1]), f[0], 'rv') + '</div>' : '';
    return '<header class="tp' + (ph ? ' avec-ph' : '') + '"><div class="tp-g"><p class="sur">' + e(nom) + (ville ? ' · ' + e(ville) : '') + '</p>' + plein(titre, 'tp-t', 'h1') + (chapo ? '<p class="chapo rv">' + chapo + '</p>' : '') + (extra || '') + '</div>' + ph + '</header>';
  }
  function bouton(href, txt, cls) { return '<a class="bt ' + (cls || '') + '" href="' + href + '">' + txt + '</a>'; }

  /* ===== Accueil ===== */
  var phHeros = sienne() || prend(DISPO === 'b' ? 'posture' : DISPO === 'c' ? 'dehors' : 'posture');
  var formeHeros = DISPO === 'a' ? 'disque' : DISPO === 'b' ? 'colonne' : 'demi';
  var heros = '<section class="heros h-' + DISPO + '" id="heros">' +
    '<div class="h-photo"><div class="h-fond" aria-hidden="true"></div>' + photo(phHeros, formeHeros, 'h-ph', 'Une séance de yoga', false) + '</div>' +
    '<div class="h-nom"><h1 class="nom" id="nom" aria-label="' + e(nom) + '"></h1></div>' +
    '<div class="h-txt">' +
      '<p class="h-metier"><b>' + e(metier) + '</b>' + (aVille ? ' ' + e(aVille) : '') + '</p>' +
      '<p class="h-dit">Des cours de yoga ' + (stylesSiens ? STY.slice(0, 3).map(styleNom).join(', ').replace(/, ([^,]*)$/, ' et $1').toLowerCase().replace(/(\w+)/, function (m) { return m; }) : 'pour tous les niveaux') + (lieuxSiens ? ', ' + LIEUX.slice(0, 3).map(function (l) { return T.lieux[l].nom.toLowerCase(); }).join(', ').replace(/, ([^,]*)$/, ' et $1') : '') + '. <strong>Débutants bienvenus.</strong></p>' +
      '<div class="h-bts">' + bouton('#premier', 'Réserver un premier cours', 'plein-bt') + bouton('#planning', 'Voir la semaine', 'creux') + '</div>' +
    '</div></section>';

  var V = T.verites;
  var debutant = '<section class="sec debutant" id="debutant">' +
    '<div class="db-bloc">' + plein('Jamais|essayé ?', 'db-t') + '</div>' +
    '<div class="db-bas">' + photo(sienne() || prend('cours'), 'quart', 'db-ph rv', 'Un cours collectif de yoga') +
      '<ul class="db-l">' + V.map(function (v) { return '<li class="rv"><b class="mot-l">' + e(v[0]) + '</b><span>' + e(v[1]) + '</span></li>'; }).join('') + '</ul></div></section>';

  var ENV = ['souplesse', 'force', 'detente', 'sommeil'];
  var phEnv = { souplesse: prend('posture'), force: prend('posture'), detente: prend('calme'), sommeil: prend('calme') };
  var etirer = '<section class="etirer" id="etirer"><div class="et-coll">' +
    '<p class="et-sur">Ce que l’on vient chercher</p>' +
    '<div class="et-mots">' + ENV.map(function (k, i) { return '<p class="et-mot" data-i="' + i + '"><span>' + e(T.envies[k].mot) + '</span></p>'; }).join('') + '</div>' +
    '<div class="et-ph" aria-hidden="true">' + ENV.map(function (k, i) { return '<img src="' + src(phEnv[k], true) + '" alt="" data-i="' + i + '" loading="lazy">'; }).join('') + '</div>' +
    '<p class="et-bas">Chacun arrive avec son envie. Le cours s’adapte. ' + '<a href="#cours" data-quiz="1">Quel cours pour vous ?</a></p>' +
    '</div></section>';

  function creneauxDuJour(j) { return PLAN.filter(function (c) { return c.j === j; }); }
  function prochain() {
    for (var k = 0; k < 7; k++) { var j = (JI + k) % 7; var l = creneauxDuJour(j).filter(function (c) { return k > 0 || c.d > HEURE; }); if (l.length) return { j: j, c: l[0], k: k }; }
    return null;
  }
  var auj = (function () {
    var l = creneauxDuJour(JI), html;
    if (planSien) {
      var pr = prochain();
      html = l.length ? '<ul class="aj-l">' + l.map(function (c) { return '<li><b>' + heureJolie(c.d) + '</b><span>' + e(c.titre || styleNom(c.style) || 'Cours') + (c.lieu ? ', ' + e(c.lieu) : '') + '</span></li>'; }).join('') + '</ul>' : '<p class="aj-rien">Pas de cours aujourd’hui.</p>';
      if (pr) html += '<p class="aj-pr">Prochain cours : <b>' + (pr.k === 0 ? 'aujourd’hui' : pr.k === 1 ? 'demain' : JOURS[pr.j]) + ', ' + heureJolie(pr.c.d) + '</b>' + (pr.c.style ? ', ' + e(styleNom(pr.c.style)) : '') + '.</p>';
    } else {
      var v = VIDES.filter(function (x) { return x.j === JI; })[0];
      html = '<ul class="aj-l vide"><li><b>Ici</b><span>vos cours du ' + JOURS[JI] + (v ? ' ' + (v.moment === 'soir' ? 'soir' : v.moment === 'midi' ? 'midi' : 'matin') : '') + ' : l’heure, le style, la salle.</span></li></ul>';
    }
    return '<section class="sec aujourdhui aplat" id="aujourdhui"><div class="aj-g"><p class="sur">Aujourd’hui</p>' + plein(JOURS[JI], 'aj-t') + '</div>' +
      '<div class="aj-d">' + html + bouton('#planning', 'Toute la semaine', 'creux inverse') + '</div></section>';
  })();

  var stylesAccueil = '<section class="sec st-acc" id="st-acc"><p class="sur">' + (stylesSiens ? 'Les cours ' + quiDe : 'Les cours') + '</p>' +
    '<ul class="st-noms">' + STYLES.map(function (k, i) { return '<li class="rv" style="--d:' + i + '"><a href="#cours" data-style="' + k + '"><span class="st-n">' + e(T.styles[k].nom) + '</span><small>' + e(T.styles[k].niveau) + '</small></a></li>'; }).join('') + '</ul>' +
    (stylesSiens ? '' : '<p class="note">Les styles les plus courants, pour l’exemple : on garde ceux que vous enseignez.</p>') + '</section>';

  var phProf = sienne() || prend(LIEUX.indexOf('plein-air') >= 0 ? 'dehors' : 'salle');
  var prof = '<section class="sec prof" id="prof"><div class="pf-ph">' + photo(phProf, 'demi-bas', 'rv') + '</div>' +
    '<div class="pf-t"><p class="sur">Qui vous accueille</p>' +
    plein(prenom ? prenom : (fem ? 'Votre|professeure' : 'Votre|professeur'), 'pf-nom') +
    (desc ? '<blockquote class="pf-q rv">« ' + e(desc) + ' »</blockquote>' : '<p class="pf-q vide rv">Ici, vos mots : votre parcours, ce qui vous a amené' + (fem ? 'e' : '') + ' au yoga, votre façon d’enseigner. Quelques lignes suffisent.</p>') +
    '<ul class="pf-l">' + (apropos.length ? apropos.map(function (a) { return '<li class="rv">' + e(a) + '</li>'; }).join('') : '<li class="rv ici">Ici, depuis quand vous enseignez</li><li class="rv ici">Ici, vos formations</li><li class="rv ici">Ici, où ont lieu vos cours</li>') + '</ul></div></section>';

  var respAcc = '<section class="sec resp-acc aplat-encre" id="resp-acc"><p class="sur">Une minute, maintenant</p>' + plein('Trois|souffles', 'ra-t') +
    '<p class="ra-p rv">Inspirez quand les lettres s’étirent, soufflez quand elles se posent. Trente-six secondes, pour sentir ce que fait un cours.</p>' + bouton('#respirer', 'Respirer avec ' + e(qui), 'plein-bt') + '</section>';

  var appel = '<section class="sec appel" id="appel">' + plein('Le premier|cours', 'ap-t') +
    '<div class="ap-d"><p class="rv">Dites votre niveau et ce que vous cherchez : la demande s’écrit toute seule et part de votre téléphone.</p>' +
    bouton('#premier', 'Composer ma demande', 'plein-bt') + (telJoli ? '<a class="ap-tel" href="tel:' + e(telIntl) + '">' + e(telJoli) + '</a>' : '') + '</div></section>';

  var pAccueil = '<main class="page" data-page="accueil" id="p-accueil">' + heros + debutant + etirer + auj + stylesAccueil + prof + respAcc + appel + '</main>';

  /* ===== Les cours ===== */
  var stPh = ['posture', 'cours', 'posture', 'calme', 'posture', 'dehors', 'posture', 'calme'];
  var stFormes = ['disque', 'colonne', 'quart', 'demi'];
  var lignesStyles = STYLES.map(function (k, i) {
    var s = T.styles[k], ph = k === 'prenatal' ? prend('prenatal') : k === 'nidra' || k === 'yin' ? prend('calme') : prend(stPh[i % stPh.length]);
    return '<article class="st m-' + s.anim + (i % 2 ? ' inv' : '') + '" id="st-' + k + '">' +
      '<h2 class="st-mot" aria-label="' + e(s.nom) + '"><span class="st-l">' + Array.prototype.map.call(s.nom, function (c, n) { return '<span class="le" style="--n:' + n + '">' + e(c) + '</span>'; }).join('') + '</span></h2>' +
      '<div class="st-c"><p class="st-niv">' + e(s.niveau) + '</p><p class="st-tx rv">' + e(s.texte) + '</p><p class="st-pour rv">' + e(s.pour) + '</p></div>' +
      (i < 4 || PERSO.length > persoPris ? photo(sienne() || ph, stFormes[i % stFormes.length], 'st-ph rv') : '') +
      '</article>';
  }).join('');

  var FORMATS = [['salle', 'Collectif'], ['domicile', 'Particulier'], ['entreprise', 'Entreprise'], ['en-ligne', 'En ligne'], ['plein-air', 'Plein air']];
  var lieux = '<section class="sec lieux" id="lieux"><p class="sur">Où, et comment</p>' + plein('Sur le tapis,|où vous voulez', 'li-t') +
    '<ul class="li-l">' + FORMATS.filter(function (f) { return LIEUX.indexOf(f[0]) >= 0; }).map(function (f, i) {
      return '<li class="rv" style="--d:' + i + '"><span class="li-mot">' + e(f[1]) + '</span><span class="li-tx"><b>' + e(T.lieux[f[0]].nom) + '.</b> ' + e(T.lieux[f[0]].texte) + '</span></li>';
    }).join('') + '<li class="rv li-stage"><span class="li-mot">Stages</span><span class="li-tx"><b>Stages et retraites.</b> ' + (F.stages ? e(F.stages) : 'Ici, vos prochains stages : un week-end, une journée, une semaine au vert.') + '</span></li></ul>' +
    (lieuxSiens ? '' : '<p class="note">Pour l’exemple : on garde les façons de pratiquer que vous proposez.</p>') + '</section>';

  var quiz = '<section class="sec quiz aplat" id="quiz"><div class="qz-g"><p class="sur">Le petit jeu</p>' + plein('Quel cours|pour vous ?', 'qz-t') + '</div>' +
    '<div class="qz-d" id="qz">' +
      '<fieldset class="qz-q" data-q="niveau"><legend>Le yoga, pour vous, c’est…</legend><div class="choix">' + Object.keys(T.niveaux).map(function (k) { return '<button type="button" data-v="' + k + '" aria-pressed="false">' + e(T.niveaux[k].nom) + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset class="qz-q" data-q="envie"><legend>Vous avez surtout envie de…</legend><div class="choix">' + Object.keys(T.envies).map(function (k) { return '<button type="button" data-v="' + k + '" aria-pressed="false">' + e(T.envies[k].nom) + '</button>'; }).join('') + '</div></fieldset>' +
      '<fieldset class="qz-q" data-q="pour"><legend>Et c’est pour…</legend><div class="choix"><button type="button" data-v="moi" aria-pressed="true">Moi</button><button type="button" data-v="enceinte" aria-pressed="false">Moi, enceinte</button><button type="button" data-v="enfant" aria-pressed="false">Mon enfant</button></div></fieldset>' +
      '<div class="qz-r" id="qzR" aria-live="polite"><p class="qz-att">Deux réponses, et le cours s’affiche ici.</p></div>' +
    '</div></section>';

  var pCours = '<main class="page" data-page="cours" id="p-cours">' + tete('cours', 'Chaque|style', 'Regardez les mots : ils bougent comme le cours. ' + (stylesSiens ? '' : '<em>Les styles les plus courants, pour l’exemple.</em>')) +
    '<section class="styles">' + lignesStyles + '</section>' + quiz + lieux + '</main>';

  /* ===== Planning ===== */
  var semaine = '<section class="sec semaine" id="semaine"><div class="se-jours" role="tablist" aria-label="Jours de la semaine">' + JOURS.map(function (j, i) {
    return '<button type="button" role="tab" class="se-j' + (i === JI ? ' auj' : '') + '" data-j="' + i + '" aria-selected="' + (i === JI) + '"><span class="se-ab">' + j.slice(0, 3) + '</span><span class="se-nom">' + j + '</span></button>';
  }).join('') + '</div><div class="se-grille">' + JOURS.map(function (j, i) {
    var l = PLAN.filter(function (c) { return c.j === i; }), v = VIDES.filter(function (x) { return x.j === i; });
    var cases = l.map(function (c) {
      return '<button type="button" class="cr" data-j="' + i + '" data-c="' + e(heureJolie(c.d)) + '" data-s="' + e(c.style) + '"><b>' + heureJolie(c.d) + '</b><span class="cr-s">' + e(c.titre || styleNom(c.style) || 'Yoga') + '</span><small>' + e([c.niveau, c.lieu].filter(Boolean).join(', ') || creneauTexte(c)) + '</small></button>';
    }).concat(v.map(function (x) {
      return '<button type="button" class="cr vide" data-j="' + i + '" data-m="' + x.moment + '"><b>' + (x.moment === 'soir' ? 'Le soir' : x.moment === 'midi' ? 'Le midi' : 'Le matin') + '</b><span class="cr-s">Vos horaires ici</span><small>l’heure, le style, la salle</small></button>';
    }));
    return '<div class="se-col' + (i === JI ? ' auj' : '') + '" data-j="' + i + '"><p class="se-t">' + j + (i === JI ? ' <em>aujourd’hui</em>' : '') + '</p>' + (cases.length ? cases.join('') : '<p class="se-rien">' + (planSien ? 'Pas de cours' : 'Libre') + '</p>') + '</div>';
  }).join('') + '</div><p class="se-aide" id="seAide">' + (planSien ? 'Touchez un cours pour le demander.' : 'Les horaires de ' + e(qui) + ' s’afficheront ici, jour par jour. Touchez un jour pour dire quand vous êtes libre.') + '</p></section>';

  var avant = '<section class="sec avant" id="avant"><p class="sur">Avant de venir</p><ul class="av-l">' + T.avant.map(function (a, i) {
    return '<li class="rv"><span class="av-mot">' + e(a[0]) + '</span><span class="av-q">' + e(a[1]) + '</span><span class="av-tx">' + e(a[2]) + '</span></li>';
  }).join('') + '</ul></section>';

  var TAR = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var tarifs = '<section class="sec tarifs aplat-doux" id="tarifs"><div class="ta-g"><p class="sur">Les tarifs</p>' + plein('Combien|ça coûte', 'ta-t') + '</div><ul class="ta-l">' +
    (TAR.length ? TAR.map(function (t) { return '<li class="rv"><span>' + e(t.titre || '') + (t.duree ? ' <small>' + e(t.duree) + '</small>' : '') + '</span><b>' + e(t.prix || '') + '</b></li>'; }).join('')
      : [['Le cours à l’unité', 'Ici, votre tarif'], ['La carte de dix cours', 'Ici, votre tarif'], ['L’abonnement à l’année', 'Ici, votre tarif'], ['Le cours particulier', 'Ici, votre tarif']].map(function (t) { return '<li class="rv vide"><span>' + t[0] + '</span><b>' + t[1] + '</b></li>'; }).join('')) +
    '</ul></section>';

  var faq = '<section class="sec faq" id="faq"><p class="sur">Les questions qu’on se pose</p><div class="fq-l">' + T.questions.map(function (q) {
    return '<details class="rv"><summary>' + e(q[0]) + '</summary><p>' + e(q[1]) + '</p></details>';
  }).join('') + '</div></section>';

  var pPlanning = '<main class="page" data-page="planning" id="p-planning">' + tete('planning', JOURS[JI], 'Aujourd’hui, ' + JOURS[JI] + ' ' + AUJ.getDate() + ' ' + MOIS[AUJ.getMonth()] + '. ' + (planSien ? 'Voici la semaine de cours.' : 'La semaine de cours, telle qu’elle s’affichera.'), '') + semaine + avant + tarifs + faq + '</main>';

  /* ===== Respirer ===== */
  var pRespirer = '<main class="page" data-page="respirer" id="p-respirer">' +
    '<section class="souffle" id="souffle"><div class="so-disque" aria-hidden="true"></div>' +
      '<p class="so-sur" id="soSur">Trois souffles guidés par les lettres</p>' +
      '<p class="so-mot" id="soMot" aria-live="polite"></p>' +
      '<p class="so-aide" id="soAide">Asseyez-vous, les épaules basses. Inspirez par le nez quand le mot s’étire, soufflez longtemps quand il se pose.</p>' +
      '<div class="so-bas"><button type="button" class="bt plein-bt" id="soGo">Commencer</button><ol class="so-cpt" aria-hidden="true"><li></li><li></li><li></li></ol></div>' +
      '<div class="so-fin" id="soFin" hidden><p class="so-f1">Trois souffles.</p><p class="so-f2">Maintenant, imaginez une heure entière.</p>' + bouton('#premier', 'Réserver un premier cours', 'plein-bt') + '<button type="button" class="bt creux" id="soRe">Encore une fois</button></div>' +
    '</section>' +
    '<section class="sec pourquoi" id="pourquoi"><p class="sur">Pourquoi souffler plus long</p>' + plein('Quatre|pour inspirer,|six pour|souffler', 'pq-t') +
      '<p class="pq-p rv">Une expiration plus longue que l’inspiration, c’est la base de beaucoup de respirations du yoga : elle invite le corps à ralentir. En cours, on la pratique assis, debout, et dans les postures.</p></section>' +
    '</main>';

  /* ===== Premier cours ===== */
  var choixStyle = STYLES.map(function (k) { return '<button type="button" data-v="' + k + '" aria-pressed="false">' + e(T.styles[k].nom) + '</button>'; }).join('') + '<button type="button" data-v="" aria-pressed="false">Je ne sais pas</button>';
  var choixFormat = FORMATS.filter(function (f) { return LIEUX.indexOf(f[0]) >= 0; }).map(function (f) { return '<button type="button" data-v="' + f[0] + '" aria-pressed="false">' + e(T.lieux[f[0]].nom) + '</button>'; }).join('');
  var demande = '<section class="sec demande" id="demande"><form class="dm-f" id="dmF" onsubmit="return false">' +
    '<fieldset data-k="style"><legend>Le cours</legend><div class="choix">' + choixStyle + '</div></fieldset>' +
    '<fieldset data-k="niveau"><legend>Votre niveau</legend><div class="choix">' + Object.keys(T.niveaux).map(function (k) { return '<button type="button" data-v="' + k + '" aria-pressed="' + (k === 'debut') + '">' + e(T.niveaux[k].nom) + '</button>'; }).join('') + '</div></fieldset>' +
    '<fieldset data-k="format"><legend>Où</legend><div class="choix">' + choixFormat + '</div></fieldset>' +
    '<fieldset data-k="jour"><legend>Plutôt quel jour</legend><div class="choix jours">' + JOURS.map(function (j, i) { return '<button type="button" data-v="' + i + '" aria-pressed="false">' + j.slice(0, 3) + '</button>'; }).join('') + '</div></fieldset>' +
    '<div class="dm-ch"><label for="dmPre">Votre prénom</label><input id="dmPre" autocomplete="given-name" maxlength="40"></div>' +
    '<div class="dm-ch"><label for="dmMot">Un mot (une douleur, une question…)</label><textarea id="dmMot" rows="2" maxlength="400"></textarea></div>' +
    '</form><div class="dm-m"><p class="sur">Votre demande</p><p class="dm-msg" id="dmMsg"></p><div class="dm-bts">' +
    (portable ? '<a class="bt plein-bt inverse" id="dmSms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt creux inverse" id="dmMail" href="#">Envoyer par mail</a>' : '') +
    (!portable && !mail ? '<button type="button" class="bt plein-bt inverse" id="dmCopie">Copier le message</button>' : '') +
    '</div><p class="dm-note">Le message part de votre téléphone, vers ' + e(qui) + '. Rien n’est envoyé tout seul.</p></div></section>';

  var ou = '<section class="sec ou" id="ou"><p class="sur">Où ça se passe</p>' + plein(ville || 'Près de chez vous', 'ou-t') +
    '<div class="ou-d"><p class="ou-salle ' + (F.salle || F.adresse ? '' : 'ici') + '">' + (F.salle || F.adresse ? e([F.salle, F.adresse].filter(Boolean).join(', ')) : 'Ici, l’adresse de la salle et comment s’y garer.') + '</p>' +
    (communes.length ? '<p class="ou-com">Et aussi : ' + communes.map(e).join(', ') + '.</p>' : '') +
    (telJoli ? '<a class="ou-tel" href="tel:' + e(telIntl) + '">' + e(telJoli) + '</a>' : '') + (mail ? '<a class="ou-mail" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '') + '</div></section>';

  var pPremier = '<main class="page" data-page="premier" id="p-premier">' + tete('premier', 'Venir|essayer', 'Choisissez, la demande s’écrit toute seule. ' + e(cap(qui)) + ' vous répond avec l’horaire et la marche à suivre.') + demande + ou + '</main>';

  /* ===== l'en-tête, le menu, le pied de page, le voile ===== */
  var apercu = '<div class="apercu"><p>Aperçu préparé pour <b>' + e(nom) + '</b>. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</p>' + KZ + '</div>';
  var enTete = '<header class="tete" id="tete"><a class="logo" href="#accueil" aria-label="' + e(nom) + ', accueil"><span class="lg-n" id="lgN">' + e(nom) + '</span><span class="lg-m">' + e(metier) + (ville ? ' · ' + e(ville) : '') + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.slice(0, 4).map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '">' + e(p.nom) + '</a>'; }).join('') + '</nav>' +
    '<a class="bt plein-bt t-cta" href="#premier" data-lien="premier">Premier cours</a>' +
    '<button type="button" class="burger" id="burger" aria-expanded="false" aria-controls="menu">Menu</button></header>';
  var menu = '<div class="menu" id="menu" aria-hidden="true"><button type="button" class="fermer" id="fermer">Fermer</button><nav>' + PAGES.map(function (p, i) {
    return '<a href="#' + p.id + '" data-lien="' + p.id + '" style="--d:' + i + '"><span>' + e(p.nom) + '</span></a>';
  }).join('') + '</nav>' + (telJoli ? '<a class="mn-tel" href="tel:' + e(telIntl) + '">' + e(telJoli) + '</a>' : '') + '</div>';
  var voile = '<div class="voile" id="voile" aria-hidden="true"><span class="vo-lune" id="voMot"></span></div>';
  var photographes = function () { return Object.keys(utilises).sort().join(', '); };
  var pied = '<footer class="pied" id="pied"><div class="pd-nom">' + plein(nom, 'pd-t', 'p') + '</div>' +
    '<div class="pd-g"><div><p class="sur">Les pages</p><ul>' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.nom) + '</a></li>'; }).join('') + '</ul></div>' +
    '<div><p class="sur">Et d’autres, si vous voulez</p><p class="pd-plus">Votre site peut avoir autant de pages que vous le souhaitez : ' + T.plusDePages.slice(0, 6).map(function (x) { return '<span>' + e(x) + '</span>'; }).join(', ') + '…</p></div>' +
    '<div><p class="sur">Contact</p><p>' + e(metier) + (aVille ? ' ' + e(aVille) : '') + '</p>' + (telJoli ? '<p><a href="tel:' + e(telIntl) + '">' + e(telJoli) + '</a></p>' : '') + (mail ? '<p><a href="mailto:' + e(mail) + '">' + e(mail) + '</a></p>' : '') + '</div></div>' +
    '<p class="pd-av">' + e(/yoga/i.test(F.avertissement || '') ? F.avertissement : T.avertissement) + '</p>' +
    '<p class="pd-cr">Photos : <span id="pdCr"></span> (Pexels). ' + (PERSO.length ? '' : 'Photos d’illustration, à remplacer par les vôtres.') + '</p>' +
    '<div class="pd-kz"><p>Cette maquette vous plaît ? Répondez simplement au message.</p>' + KZ + '</div></footer>';

  document.body.insertAdjacentHTML('afterbegin', apercu + enTete + menu + voile + '<div class="pages">' + pAccueil + pCours + pPlanning + pRespirer + pPremier + '</div>' + pied);
  $('#pdCr').textContent = photographes();

  /* ================= la composition des grands mots : chaque ligne étirée à la même largeur ================= */
  var mesureur = document.createElement('span');
  mesureur.setAttribute('aria-hidden', 'true');
  mesureur.style.cssText = 'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-size:100px;line-height:1';
  document.body.appendChild(mesureur);
  var cacheL = {};
  function largeurA(txt, w, g, cls, px) {
    // largeur pour 100 px ; px : mesurer à la vraie taille (Bricolage change de dessin avec la taille, axe opsz)
    var k = txt + '|' + w + '|' + g + '|' + cls + '|' + (px || 100);
    if (cacheL[k] == null) {
      mesureur.className = 'd ' + cls;
      mesureur.style.fontSize = (px || 100) + 'px';
      mesureur.style.fontVariationSettings = '"wdth" ' + w + ', "wght" ' + g;
      mesureur.textContent = txt;
      cacheL[k] = mesureur.getBoundingClientRect().width * 100 / (px || 100);
    }
    return cacheL[k];
  }
  function decoupes(mots, n) {
    if (n === 1) return [[mots]];
    var r = [];
    for (var i = 1; i <= mots.length - n + 1; i++) decoupes(mots.slice(i), n - 1).forEach(function (s) { r.push([mots.slice(0, i)].concat(s)); });
    return r;
  }
  function motsDe(txt) { return txt.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && (/^[-:;,.!?\/|&·+]+$/.test(m) || r[r.length - 1].length <= 1 && /^[a-zàd]’?$/i.test(r[r.length - 1]))) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []); }
  // calcule la meilleure coupe et, pour chaque ligne, la largeur variable (wdth) qui la fait tenir pile dans W
  function composer(el, o) {
    var W = el.clientWidth || el.parentNode.clientWidth;
    if (!W) return;
    var g = o.g || AX.g, cls = o.cls || '', lh = o.lh || .86;
    var lignesFixes = o.lignes, essais = [];
    if (lignesFixes) essais = [lignesFixes.map(function (l) { return [l]; })];
    else { var mots = motsDe(o.txt); for (var n = 1; n <= Math.min(o.max || 4, mots.length); n++) essais = essais.concat(decoupes(mots, n)); }
    var best = null;
    essais.forEach(function (l) {
      var txts = l.map(function (m) { return m.join(' '); });
      var a = txts.map(function (t) { return largeurA(t, AX.min, g, cls); }), b = txts.map(function (t) { return largeurA(t, AX.max, g, cls); });
      var s = Math.min.apply(null, a.map(function (x) { return W * 100 / x; }));
      s = Math.min(s, (o.hmax || 1e9) / (txts.length * lh), o.pxmax || 1e9);
      var rempli = 0;
      var ws = txts.map(function (t, i) {
        var cible = W * 100 / s, w = AX.min + (cible - a[i]) / Math.max(1, b[i] - a[i]) * (AX.max - AX.min);
        var wf = borne(w, AX.min, AX.max);
        var larg = (a[i] + (b[i] - a[i]) * (wf - AX.min) / (AX.max - AX.min)) * s / 100;
        rempli += Math.min(1, larg / W);
        return { t: t, w: wf, larg: larg };
      });
      rempli /= txts.length;
      var court = txts.length > 1 && txts.some(function (t) { return t.length <= 2; });
      var score = s * Math.pow(rempli, 3) * (txts.length === 2 ? 1.05 : 1) * (court ? .85 : 1);
      if (!best || score > best.score) best = { score: score, s: s, ws: ws };
    });
    if (!best) return;
    var s = Math.floor(best.s * 10) / 10;
    el.style.fontSize = s + 'px';
    el.style.setProperty('--g', g);
    var idx = 0;
    el.innerHTML = best.ws.map(function (x) {
      var reste = W - x.larg, ls = 0, n = x.t.length;
      if (reste > 2 && n > 1 && o.espacer !== false) ls = Math.min(reste / (n - 1), s * .07);
      return '<span class="ln" aria-hidden="true" style="--w:' + x.w.toFixed(1) + (ls ? ';letter-spacing:calc(var(--ls) + ' + ls.toFixed(1) + 'px);margin-right:-' + ls.toFixed(1) + 'px' : '') + '">' +
        x.t.split(' ').map(function (mot) { return '<span class="mot">' + Array.prototype.map.call(mot, function (c) { return '<span class="le" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') + '</span>'; }).join(' ') + '</span>';
    }).join('');
    el.setAttribute('data-n', idx);
    // garde-fou : si une ligne dépasse quand même (crénage, capitales), on réduit d'autant
    var plus = 0;
    el.classList.add('mesure');
    Array.prototype.forEach.call(el.querySelectorAll('.ln'), function (l) { plus = Math.max(plus, l.scrollWidth); });
    el.classList.remove('mesure');
    if (plus > W + 1) el.style.fontSize = Math.floor(s * W / plus * .99 * 10) / 10 + 'px';
  }
  var hNom = $('#nom');
  function composerNom() {
    var large = innerWidth >= 900;
    var hm = DISPO === 'a' ? (large ? innerHeight * .5 : innerHeight * .34) : DISPO === 'b' ? (large ? innerHeight * .58 : innerHeight * .3) : (large ? innerHeight * .42 : innerHeight * .3);
    composer(hNom, { txt: nom, hmax: Math.max(hm * .82, 120), pxmax: large ? 230 : 108, max: 4, cls: 'nom-m' });
  }
  function composerTout(racine) {
    if (!racine || racine.contains(hNom)) composerNom();
    $$('.plein', racine).forEach(function (el) {
      if (!el.offsetParent && !el.closest('.pied')) return;
      var t = el.getAttribute('data-lignes') || '';
      var lignes = t.indexOf('|') >= 0 ? t.split('|') : null;
      var hmx = el.classList.contains('tp-t') ? innerHeight * (innerWidth >= 900 ? .4 : .22) : el.classList.contains('pd-t') ? innerHeight * .36 : el.classList.contains('aj-t') ? 1e9 : innerHeight * .3;
      composer(el, { txt: t, lignes: lignes, hmax: hmx, pxmax: innerWidth >= 900 ? 132 : 72, cls: 'plein-m', max: 3 });
    });
    // le logo de l'en-tête : une ligne, resserrée pour tenir
    var lg = $('#lgN'), max = innerWidth >= 900 ? Math.min(innerWidth * .26, 420) : innerWidth - 182;
    var fs = innerWidth >= 900 ? 30 : 24, cible = max * 100 / fs;
    var w0 = largeurA(nom, AX.max, AX.g, 'lg-m2', fs), w1 = largeurA(nom, AX.min, AX.g, 'lg-m2', fs);
    var w = borne(AX.min + (cible - w1) / Math.max(1, w0 - w1) * (AX.max - AX.min), AX.min, AX.max);
    if (w1 * fs / 100 > max) fs = Math.max(13, max * 100 / w1);
    lg.style.fontSize = fs + 'px'; lg.style.setProperty('--w', Math.min(w, 100).toFixed(1));
    for (var k = 0; k < 8 && lg.clientWidth && lg.scrollWidth > lg.clientWidth + .5; k++) { fs *= .96; lg.style.fontSize = fs.toFixed(1) + 'px'; }
  }

  /* ================= apparitions au défilement ================= */
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { (x.target._cibles || [x.target]).forEach(function (c) { c.classList.add('vu'); }); vigie.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: .05 }) : null;
  // les animations sans fin s'arrêtent hors de l'écran
  var veille = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { x.target.classList.toggle('hors', !x.isIntersecting); });
  }, { rootMargin: '10% 0px' }) : null;
  function observer(page) {
    $$('.rv, .plein, .ph, .st, .st-noms li, .li-l li', page).forEach(function (el) {
      if (el.closest('.heros')) return;
      if (calme || !vigie) { el.classList.add('vu'); return; }
      // une photo masquée (clip-path) est observée par son parent
      var c = el.classList.contains('ph') ? el.parentNode : el;
      if (!c._cibles) c._cibles = []; if (c._cibles.indexOf(el) < 0) c._cibles.push(el);
      vigie.observe(c);
    });
    if (veille) $$('.st, .heros, .souffle', page).forEach(function (el) { veille.observe(el); });
  }

  /* ================= défilement doux, le mot qui s'étire ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.1, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.1 });
  var etSec = $('#etirer'), etMots = $$('.et-mot span', etSec), etImgs = $$('.et-ph img', etSec), etHaut = -1, etLong = 1, etDernier = -2, etTailles = [];
  function mesurerEtirer() {
    if (!etSec || !etSec.offsetParent) { etHaut = -1; return; }
    var r = etSec.getBoundingClientRect();
    etHaut = r.top + scrollY; etLong = Math.max(1, etSec.offsetHeight - innerHeight);
    var W = $('.et-mots', etSec).clientWidth;
    etMots.forEach(function (m) {
      var t = m.textContent, b = largeurA(t, AX.max, AX.g, 'et-m2');
      var fs = Math.min(W * .95 * 100 / b, innerHeight * (innerWidth >= 900 ? .155 : .1));
      m.style.fontSize = fs.toFixed(1) + 'px';
    });
    etDernier = -2;
    // au téléphone, rien d'épinglé : la section défile normalement, chaque mot s'étire quand il arrive
    var court = innerWidth < 900;
    etSec.classList.toggle('court', court);
    if (court) {
      etHaut = -1;
      etMots.forEach(function (m) { m.style.fontVariationSettings = ''; });
      if (!etSec._vu && 'IntersectionObserver' in window) {
        etSec._vu = new IntersectionObserver(function (es) {
          es.forEach(function (x) {
            if (!x.isIntersecting || !etSec.classList.contains('court')) return;
            var i = +x.target.getAttribute('data-i');
            $$('.et-mot', etSec).forEach(function (p, j) { p.classList.toggle('on', j === i); p.classList.toggle('vu', j <= i); });
            etImgs.forEach(function (im, j) { im.classList.toggle('on', j === i); });
          });
        }, { rootMargin: '-45% 0px -45% 0px' });
        $$('.et-mot', etSec).forEach(function (p) { etSec._vu.observe(p); });
      }
      if (calme) $$('.et-mot', etSec).forEach(function (p) { p.classList.add('vu'); });
    }
  }
  function etirerA(y) {
    if (etHaut < 0) return;
    var p = calme ? 1 : borne((y - etHaut) / etLong, 0, 1);
    if (Math.abs(p - etDernier) < .001) return;
    etDernier = p;
    var n = etMots.length, f = p * n, act = Math.min(n - 1, Math.floor(f));
    etMots.forEach(function (m, i) {
      var t = i < act ? 1 : i > act ? 0 : doux(borne((f - i) / .55, 0, 1));
      var rel = i < act ? doux(borne((f - i - .7) / .3, 0, 1)) : 0; // le mot d'avant se relâche
      var w = AX.min + (AX.max - AX.min) * (t * (1 - rel * .85));
      var g = AX.gl + (AX.g - AX.gl) * (t * (1 - rel * .5));
      m.style.fontVariationSettings = '"wdth" ' + w.toFixed(1) + ', "wght" ' + g.toFixed(0);
      m.parentNode.classList.toggle('on', i === act);
    });
    etImgs.forEach(function (im, i) { im.classList.toggle('on', i === act); });
  }
  var tete = $('#tete'), ombre = false, dernierY = -1;
  function auDefilement(y) {
    if (y === dernierY) return; dernierY = y;
    var o = y > 40; if (o !== ombre) { ombre = o; tete.classList.toggle('ombre', o); }
    etirerA(y);
  }
  function boucle(t) { if (lenis) lenis.raf(t); auDefilement(window.scrollY); requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= les pages : un aplat monte, le nom de la page s'y étire, l'aplat repart ================= */
  var voileEl = $('#voile'), voMot = $('#voMot'), courante = null, enCours = false;
  function montrer(id, ancre) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('[data-lien]').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    courante = id;
    H.setAttribute('data-page', id);
    var pg = $('.page[data-page="' + id + '"]');
    enHaut();
    composerTout(pg); composerTout($('#pied')); tailleStyles();
    observer(pg);
    $$('.tp .plein, .tp .rv', pg).forEach(function (b) { setTimeout(function () { b.classList.add('vu'); }, 120); });
    setTimeout(function () { mesurerEtirer(); dernierY = -1; if (lenis) lenis.resize(); if (ancre) { var a = $(ancre); if (a) { if (lenis) lenis.scrollTo(a, { offset: -80, duration: 1.2 }); else a.scrollIntoView(); } } }, 80);
    if (id !== 'respirer') arreterSouffle();
    else if (!soSec.classList.contains('joue')) { soMotCour = ''; ecrireMot(soSec.classList.contains('fini') ? 'Soufflez' : 'Respirez'); }
  }
  function aller(id, avecVoile, ancre) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (ancre) { var a = $(ancre); if (a) { if (lenis) lenis.scrollTo(a, { offset: -80, duration: 1.2 }); else a.scrollIntoView(); } } else if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (!avecVoile || calme || enCours) { montrer(id, ancre); return; }
    enCours = true;
    var p = PAGES[IDS.indexOf(id)];
    // plus de mot dans le passage (il répétait le titre de la page) : une lune qui se lève sur l'aplat
    voileEl.className = 'voile monte';
    setTimeout(function () { voileEl.className = 'voile monte etire'; }, 380);
    setTimeout(function () {
      montrer(id, ancre);
      voileEl.className = 'voile monte etire part';
      setTimeout(function () { voileEl.className = 'voile'; enCours = false; }, 700);
    }, 1050);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    var ancre = a.hasAttribute('data-quiz') ? '#quiz' : a.getAttribute('data-style') ? '#st-' + a.getAttribute('data-style') : null;
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true, ancre);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  var menuEl = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menuEl.classList.contains('ouvre')) return; menuEl.classList.remove('ouvre'); menuEl.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () {
    menuEl.classList.add('ouvre'); menuEl.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop();
    var W = innerWidth - 48;
    // une seule taille pour tout le menu : celle du mot le plus long, avec une marge
    var spans = $$('nav a span', menuEl), fs = innerHeight * .075;
    spans.forEach(function (s) { fs = Math.min(fs, W * .94 * 100 / largeurA(s.textContent, AX.max, AX.g, 'mn-m2')); });
    spans.forEach(function (s) { s.style.fontSize = fs.toFixed(1) + 'px'; });
    setTimeout(function () { var a = $('nav a', menuEl); if (a) a.focus(); }, 300);
  });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ================= la demande : composée, puis envoyée depuis le téléphone ================= */
  var S = { style: '', niveau: 'debut', format: '', jour: '', creneau: '', prenom: '', mot: '' };
  function presser(boite, v) { $$('button', boite).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(v))); }); }
  function message() {
    var st = S.style ? ' de ' + T.styles[S.style].nom.toLowerCase() : '';
    var fo = S.format ? ' ' + T.lieux[S.format].nom.toLowerCase().replace(/^en salle$/, 'en cours collectif') : '';
    var l = [(prenom ? prenom + ', je' : 'Je') + ' voudrais faire un premier cours de yoga' + (S.style ? ' ' + T.styles[S.style].nom.toLowerCase() : '') + fo + '.'];
    if (S.niveau) l.push(T.niveaux[S.niveau].phrase);
    if (S.creneau) l.push('Le cours du ' + JOURS[+S.jour] + ' à ' + S.creneau + ' m’irait bien.');
    else if (S.jour !== '') l.push('Je suis plutôt disponible le ' + JOURS[+S.jour] + '.');
    if (S.mot) l.push(S.mot);
    l.push('Pouvez-vous me dire comment ça se passe ?');
    if (S.prenom) l.push(S.prenom);
    return l.join('\n');
  }
  function majMessage() {
    var m = message();
    $('#dmMsg').textContent = m;
    var sms = $('#dmSms'), ml = $('#dmMail');
    if (sms) sms.href = 'sms:' + telIntl + '?&body=' + encodeURIComponent(m);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Premier cours de yoga') + '&body=' + encodeURIComponent(m);
  }
  $$('#dmF fieldset').forEach(function (fs) {
    var k = fs.getAttribute('data-k');
    fs.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var v = b.getAttribute('data-v');
      if (k === 'jour') { S.creneau = ''; }
      S[k] = (S[k] === v && k !== 'niveau') ? '' : v;
      presser(fs, S[k]);
      majMessage();
    });
  });
  $('#dmPre').addEventListener('input', function () { S.prenom = this.value.trim(); majMessage(); });
  $('#dmMot').addEventListener('input', function () { S.mot = this.value.trim(); majMessage(); });
  var cp = $('#dmCopie');
  if (cp) cp.addEventListener('click', function () { try { navigator.clipboard.writeText(message()); cp.textContent = 'Copié'; } catch (x) {} });
  function remplir(o) {
    Object.keys(o).forEach(function (k) { S[k] = o[k]; var fs = $('#dmF fieldset[data-k="' + k + '"]'); if (fs) presser(fs, o[k]); });
    majMessage();
  }
  majMessage();

  /* ================= le planning : le jour réel en avant, un créneau se demande ================= */
  var seJours = $$('.se-j'), seCols = $$('.se-col');
  function jourMobile(j) {
    seJours.forEach(function (b) { var on = +b.getAttribute('data-j') === j; b.classList.toggle('on', on); b.setAttribute('aria-selected', String(on)); });
    seCols.forEach(function (c) { c.classList.toggle('on', +c.getAttribute('data-j') === j); });
  }
  jourMobile(JI);
  seJours.forEach(function (b) { b.addEventListener('click', function () { jourMobile(+b.getAttribute('data-j')); }); });
  $$('.cr').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.cr.choisi').forEach(function (x) { x.classList.remove('choisi'); });
      b.classList.add('choisi');
      var j = b.getAttribute('data-j');
      remplir({ jour: j, creneau: b.getAttribute('data-c') || '', style: b.getAttribute('data-s') || S.style });
      $('#seAide').innerHTML = (b.getAttribute('data-c') ? 'Le ' + JOURS[+j] + ' à ' + e(b.getAttribute('data-c')) : 'Le ' + JOURS[+j]) + ' : c’est noté dans votre demande. <a href="#premier">La voir</a>';
    });
  });

  /* ================= « Quel cours pour vous ? » ================= */
  var QZ = { niveau: '', envie: '', pour: 'moi' };
  function conseil() {
    var pref;
    if (QZ.pour === 'enceinte') pref = ['prenatal', 'hatha', 'yin', 'nidra'];
    else if (QZ.pour === 'enfant') pref = ['enfants', 'hatha'];
    else pref = {
      detente: ['hatha', 'yin', 'nidra', 'kundalini'],
      force: QZ.niveau === 'regulier' ? ['ashtanga', 'vinyasa', 'kundalini', 'hatha'] : QZ.niveau === 'peu' ? ['vinyasa', 'hatha', 'kundalini'] : ['hatha', 'vinyasa', 'kundalini'],
      souplesse: ['yin', 'hatha', 'vinyasa'],
      sommeil: ['nidra', 'yin', 'hatha']
    }[QZ.envie] || ['hatha'];
    var dispo = pref.filter(function (k) { return STYLES.indexOf(k) >= 0; });
    if (dispo.length) return { k: dispo[0], exact: dispo[0] === pref[0] };
    return { k: stylesSiens ? STYLES[0] : pref[0], exact: false };
  }
  function pourquoi(k) {
    var envie = QZ.envie ? T.envies[QZ.envie].mot.toLowerCase() : '';
    var deb = QZ.niveau === 'debut';
    if (QZ.pour === 'enceinte') return k === 'prenatal' ? 'Fait pour la grossesse, quel que soit votre niveau. Prévenez ' + qui + ' de votre terme.' : 'Un cours doux, en prévenant ' + qui + ' de votre grossesse.';
    if (QZ.pour === 'enfant') return k === 'enfants' ? 'Des cours pensés pour eux, avec des jeux et des histoires.' : 'Demandez à ' + qui + ' à partir de quel âge le cours accueille les enfants.';
    var t = { hatha: 'Des postures tenues, expliquées une à une', vinyasa: 'Ça bouge et ça enchaîne', yin: 'Au sol, longtemps, sans forcer', nidra: 'Allongé, guidé, sans rien à réussir', kundalini: 'Du mouvement, du souffle, de l’élan', ashtanga: 'Une série exigeante qui fait progresser', prenatal: 'Doux et adapté', enfants: 'Ludique' }[k] || '';
    return t + (envie ? ' : parfait pour ' + envie : '') + (deb ? ', et l’on peut commencer de zéro.' : '.');
  }
  function majQuiz() {
    var r = $('#qzR');
    if (!QZ.envie && QZ.pour === 'moi') { r.innerHTML = '<p class="qz-att">' + (QZ.niveau ? 'Encore une réponse.' : 'Deux réponses, et le cours s’affiche ici.') + '</p>'; return; }
    var c = conseil(), s = T.styles[c.k];
    r.innerHTML = '<p class="qz-pour">Pour vous :</p><p class="qz-mot"><span>' + e(s.nom) + '</span></p><p class="qz-tx">' + e(pourquoi(c.k)) +
      (c.exact ? '' : stylesSiens ? ' C’est le cours de ' + e(qui) + ' le plus proche de votre envie.' : ' ' + cap(qui) + ' vous dira si ce cours est proposé.') + '</p>' +
      '<a class="bt plein-bt inverse" href="#premier" id="qzGo">Demander ce premier cours</a>';
    var mot = $('.qz-mot span', r), W = r.clientWidth;
    mot.style.fontSize = Math.min(W * 100 / largeurA(s.nom, AX.max, AX.g, 'qz-m2'), innerHeight * .22).toFixed(1) + 'px';
    requestAnimationFrame(function () { requestAnimationFrame(function () { r.classList.add('vu'); mot.parentNode.classList.add('etire'); }); });
    r.classList.remove('vu');
    $('#qzGo').addEventListener('click', function () { remplir({ style: STYLES.indexOf(c.k) >= 0 ? c.k : '', niveau: QZ.niveau || 'debut' }); });
  }
  $$('#qz fieldset').forEach(function (fs) {
    var k = fs.getAttribute('data-q');
    fs.addEventListener('click', function (ev) { var b = ev.target.closest('button'); if (!b) return; QZ[k] = b.getAttribute('data-v'); presser(fs, QZ[k]); majQuiz(); });
  });

  /* ================= trois souffles guidés par les lettres ================= */
  var soMot = $('#soMot'), soSec = $('#souffle'), soDisque = $('.so-disque', soSec), soCpt = $$('.so-cpt li', soSec), soGo = $('#soGo'), soFin = $('#soFin');
  var PHASES = [['Inspirez', 4000, 'in'], ['Gardez', 1200, 'garde'], ['Soufflez', 6000, 'out']];
  var soT0 = 0, soRaf = 0, soMotCour = '', soFs = 100, soLettres = [];
  function ecrireMot(t) {
    if (t === soMotCour) return; soMotCour = t;
    soMot.innerHTML = Array.prototype.map.call(t, function (c, i) { return '<span class="le">' + e(c) + '</span>'; }).join('');
    soLettres = $$('.le', soMot);
    var W = soSec.clientWidth * (innerWidth >= 900 ? .86 : .92);
    soFs = Math.min(W * 100 / largeurA(t, AX.max, AX.g, 'so-m2'), innerHeight * .34);
    soMot.style.fontSize = soFs.toFixed(1) + 'px';
    if (soSec.clientWidth) soDisque.style.top = (soMot.offsetTop + soMot.offsetHeight * .5).toFixed(0) + 'px';
  }
  function poser(w, g, haut, decal, disque) {
    soMot.style.fontVariationSettings = '"wdth" ' + w.toFixed(1) + ', "wght" ' + g.toFixed(0);
    var n = soLettres.length;
    for (var i = 0; i < n; i++) {
      var d = borne(haut - (decal ? i / n * decal : 0), 0, 2);
      soLettres[i].style.transform = 'scaleY(' + d.toFixed(3) + ')';
    }
    soDisque.style.transform = 'translate(-50%,-50%) scale(' + disque.toFixed(3) + ')';
  }
  function souffleA(ms) {
    var cycle = 0, dans = ms, tot = PHASES.reduce(function (s, p) { return s + p[1]; }, 0);
    cycle = Math.floor(ms / tot); dans = ms - cycle * tot;
    if (cycle >= 3) return finSouffle();
    var k = 0; while (dans > PHASES[k][1]) { dans -= PHASES[k][1]; k++; }
    var ph = PHASES[k], t = dans / ph[1];
    ecrireMot(ph[0]);
    soCpt.forEach(function (li, i) { li.className = i < cycle ? 'fait' : i === cycle ? 'en' : ''; li.style.setProperty('--p', i === cycle ? ((ms - cycle * tot) / tot).toFixed(3) : i < cycle ? 1 : 0); });
    $('#soSur').textContent = ['Premier', 'Deuxième', 'Troisième'][cycle] + ' souffle';
    if (ph[2] === 'in') { var u = dedans(t); poser(AX.min + (AX.max - AX.min) * u, AX.gl + (AX.g - AX.gl) * u, .3 + .7 * doux(t * 1.4), .5 * (1 - t), .35 + .65 * u); }
    else if (ph[2] === 'garde') poser(AX.max, AX.g, 1, 0, 1);
    else { var v = dedans(t); poser(AX.max - (AX.max - AX.min) * v, AX.g - (AX.g - AX.gl) * v * .8, 1 + .45 * Math.sin(Math.PI * borne(t * 1.3, 0, 1)), 0, 1 - .65 * v); }
  }
  function tic(now) { souffleA(now - soT0); if (soSec.classList.contains('joue')) soRaf = requestAnimationFrame(tic); }
  function lancer() {
    soFin.hidden = true; soSec.classList.add('joue'); soSec.classList.remove('fini');
    soT0 = performance.now(); cancelAnimationFrame(soRaf);
    if (calme) { ecrireMot('Inspirez'); poser(AX.max, AX.g, 1, 0, 1); $('#soAide').textContent = 'Inspirez quatre secondes, gardez un instant, soufflez six secondes. Trois fois.'; return; }
    soRaf = requestAnimationFrame(tic);
  }
  function finSouffle() {
    soSec.classList.remove('joue'); soSec.classList.add('fini'); cancelAnimationFrame(soRaf);
    ecrireMot('Soufflez'); poser(AX.min, AX.gl, 1, 0, .35);
    soCpt.forEach(function (li) { li.className = 'fait'; });
    soFin.hidden = false;
  }
  function arreterSouffle() { if (!soSec.classList.contains('joue')) return; soSec.classList.remove('joue'); cancelAnimationFrame(soRaf); ecrireMot('Respirez'); poser((AX.min + AX.max) / 2, AX.g, 1, 0, .6); $('#soSur').textContent = 'Trois souffles guidés par les lettres'; }
  ecrireMot('Respirez'); poser((AX.min + AX.max) / 2, AX.g, 1, 0, .6);
  soGo.addEventListener('click', lancer);
  $('#soRe').addEventListener('click', lancer);

  /* ================= les styles : chaque mot bouge comme son cours ================= */
  function tailleStyles() {
    $$('.st').forEach(function (a) {
      if (!a.offsetParent) return;
      var l = $('.st-l', a), W = a.clientWidth * (innerWidth >= 900 ? .98 : .95), t = l.textContent;
      var fs = Math.min(W * 100 / largeurA(t, AX.max, AX.g, 'st-m2'), innerWidth >= 900 ? innerHeight * .3 : innerWidth * .3);
      l.parentNode.style.fontSize = fs.toFixed(1) + 'px';
    });
    // les listes de grands mots : une seule taille par liste, la plus grande qui tient étirée au maximum
    [['.db-l', '.mot-l', 92], ['.li-l', '.li-mot', 130], ['.av-l', '.av-mot', 120]].forEach(function (x) {
      $$(x[0]).forEach(function (l) {
        if (!l.offsetParent) return;
        var mots = $$(x[1], l); if (!mots.length) return;
        var W = mots[0].parentNode.clientWidth * (innerWidth >= 900 ? (x[1] === '.av-mot' ? .36 : x[1] === '.mot-l' ? .46 : .5) : 1);
        var fs = Math.min.apply(null, mots.map(function (m) { return W * 100 / largeurA(m.textContent, AX.max, AX.g, 'l-m2'); }).concat([x[2] * Math.min(1, innerWidth / 1400) + 16]));
        mots.forEach(function (m) { m.style.fontSize = fs.toFixed(1) + 'px'; });
      });
    });
  }

  /* ================= l'ouverture : le nom se compose, inspire, et l'accueil s'ouvre ================= */
  var ouvre = H.classList.contains('ouverture') && (!location.hash || location.hash === '#accueil');
  if (!ouvre) H.classList.remove('ouverture');
  var figeO = (function () { var v = param('ouverture'); return v == null ? null : parseFloat(v); })();
  function etatOuverture(x) {
    // x de 0 à 1 : chargement (les lettres montent, fines et serrées, le disque grandit) ; de 1 à 2 : l'inspiration
    var lns = $$('.ln', hNom), lettres = $$('.le', hNom), n = lettres.length || 1;
    var charge = borne(x, 0, 1), tr = borne(x - 1, 0, 1), u = doux(tr);
    lettres.forEach(function (l, i) {
      var a = i / n * .6, t = doux((charge - a) / .4);
      l.style.transform = t >= 1 ? '' : 'scaleY(' + (0.02 + .98 * t).toFixed(3) + ')';
      l.style.opacity = t > 0 ? 1 : 0;
    });
    lns.forEach(function (ln) {
      var w = parseFloat(ln.style.getPropertyValue('--w')) || AX.max;
      ln.style.fontVariationSettings = tr <= 0 ? '"wdth" ' + AX.min + ', "wght" ' + AX.gl : '"wdth" ' + (AX.min + (w - AX.min) * u).toFixed(1) + ', "wght" ' + (AX.gl + (AX.g - AX.gl) * u).toFixed(0);
    });
    var fond = $('.h-fond'), ph = $('.h-ph');
    fond.style.transform = 'scale(' + (.15 + .55 * doux(charge) + .3 * u).toFixed(3) + ')';
    ph.style.clipPath = tr <= 0 ? 'circle(0% at 50% 50%)' : 'circle(' + (u * 75).toFixed(1) + '% at 50% 50%)';
    H.classList.toggle('ouvert', x >= 1.55);
  }
  function finOuverture() {
    $$('.ln', hNom).forEach(function (ln) { ln.style.fontVariationSettings = ''; });
    $$('.le', hNom).forEach(function (l) { l.style.transform = ''; l.style.opacity = ''; });
    var fond = $('.h-fond'), ph = $('.h-ph'); fond.style.transform = ''; ph.style.clipPath = '';
    H.classList.remove('ouverture'); H.classList.add('ouvert');
    if (lenis) lenis.start();
  }
  function attendre(max) {
    var l = [];
    if (document.fonts && document.fonts.ready) l.push(document.fonts.ready);
    var im = $('.h-ph img');
    if (im) l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { im.onload = im.onerror = ok; }));
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }

  /* ================= départ ================= */
  function demarrer() {
    cacheL = {}; soMotCour = '';
    var dep = location.hash.slice(1);
    montrer(IDS.indexOf(dep) >= 0 ? dep : 'accueil');
    $('#heros').classList.add('vu');
    observer($('#pied'));
    if (!ouvre) { H.classList.add('ouvert'); return; }
    if (lenis) lenis.stop();
    if (figeO != null) { etatOuverture(figeO); return; }
    var t0 = performance.now(), fini = false, tCharge = null;
    attendre(1400).then(function () { fini = true; });
    (function pas(now) {
      var dt = now - t0;
      if (tCharge == null && fini && dt > 800) tCharge = now;
      var x = tCharge == null ? Math.min(.96, dt / 1100) : 1 + (now - tCharge) / 900;
      if (tCharge != null && x < 1) x = 1;
      // pendant le chargement, x avance vers 0.96 ; une fois tout chargé, il file à 1 puis fait la transition
      if (tCharge != null) { var y = Math.min(1, dt / 1100); x = (now - tCharge) < 180 ? y + (1 - y) * ((now - tCharge) / 180) : 1 + (now - tCharge - 180) / 900; }
      etatOuverture(x);
      if (x < 2) requestAnimationFrame(pas); else finOuverture();
    })(t0);
  }
  var pret = document.fonts && document.fonts.load ? Promise.all([document.fonts.load(AX.g + ' 100px ' + (POL === 'bricolage' ? 'Bricolage' : 'Archivo')), document.fonts.load('400 16px ' + (POL === 'archivo' ? 'Newsreader' : POL === 'bricolage' ? 'DM Sans' : 'Hanken'))]).catch(function () {}) : Promise.resolve();
  Promise.race([pret, new Promise(function (ok) { setTimeout(ok, 1200); })]).then(demarrer);
  // si les polices arrivent après le départ, on remesure tout
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
    setTimeout(function () { var pg = $('.page.on'); if (!pg) return; cacheL = {}; composerTout(pg); composerTout($('#pied')); tailleStyles(); if (H.classList.contains('ouverture')) etatOuverture(figeO != null ? figeO : 1); if (!soSec.classList.contains('joue')) { soMotCour = ''; ecrireMot(soSec.classList.contains('fini') ? 'Soufflez' : 'Respirez'); } }, 60);
  });

  var rT = 0, lw = innerWidth, lh2 = innerHeight;
  window.addEventListener('resize', function () {
    clearTimeout(rT);
    rT = setTimeout(function () {
      if (innerWidth === lw && Math.abs(innerHeight - lh2) < 120) return;
      lw = innerWidth; lh2 = innerHeight;
      var pg = $('.page.on'); composerTout(pg); composerTout($('#pied')); tailleStyles(); mesurerEtirer(); dernierY = -1;
      $$('.plein', pg).forEach(function (el) { el.classList.add('vu'); });
    }, 160);
  });
  if (/[?&]essai/.test(Q)) window.__studio = { PAL: PAL, POL: POL, DISPO: DISPO, STYLES: STYLES, LIEUX: LIEUX, PLAN: PLAN, S: S, QZ: QZ };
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
