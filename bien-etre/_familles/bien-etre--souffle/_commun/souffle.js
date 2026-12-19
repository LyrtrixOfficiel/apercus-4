/* Univers bien-être « Le souffle » (02/12/2026). Un seul script pour toutes les maquettes : il écrit la page à partir de
   window.FICHE (la fiche « donnees » de la production, telle quelle, écrite dans index.html par _outils/generer.py),
   ou, sans FICHE, de ../donnees/<p>.json quand l'adresse porte ?p=<slug> (comme les univers déjà en ligne).
   Script classique (pas de module) : la page s'ouvre aussi depuis le disque.
   L'idée : tout le site respire. Une grande forme pleine (galet, feuille ou vague) gonfle 4 secondes et se dégonfle
   6 secondes ; couleurs, lumière et passages de page suivent ce souffle. Les quatre pages sont les quatre temps d'une
   séance : Arriver, Se poser, Relâcher, Revenir. Le jeu : une minute de respiration guidée, puis la demande de rendez-vous.
   Le réglage « mouvements réduits » n'est JAMAIS lu : tout bouge toujours. ?calme=1 coupe le mouvement, ?sansbonjour saute
   l'ouverture, ?date=AAAA-MM-JJ essaie une autre saison. Rien n'est inventé sur le praticien : ce qu'on ignore est un
   emplacement « Ici, ... ». */
(function () {
  'use strict';
  var H = document.documentElement, Q = location.search;
  var moi = document.currentScript && document.currentScript.src || '';
  var BASE = moi ? moi.replace(/[^\/]*$/, '') : '../_commun/';

  function lancer(F) { try { construire(F || {}); } catch (x) { if (window.console) console.error(x); } }
  if (window.FICHE) lancer(window.FICHE);
  else {
    var p = /[?&]p=([a-z0-9-]{2,120})/.exec(Q);
    if (p && window.fetch) fetch('../donnees/' + p[1] + '.json').then(function (r) { return r.ok ? r.json() : {}; }).then(lancer, function () { lancer({}); });
    else lancer({});
  }

  function construire(F) {
  var calme = H.classList.contains('calme');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/&#39;/g, '’').replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  function propre(s) { return typeof s === 'string' ? s.replace(/\s*[\u2013\u2014]\s*/g, ', ') : s; }
  function maj(s) { s = String(s || ''); return s.charAt(0).toUpperCase() + s.slice(1); }
  function borne(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* ================= la fiche : format « donnees » de la production, et quelques champs en plus ================= */
  var TX = window.SOUFFLE_TEXTES || {}, CAT = window.SOUFFLE_PHOTOS || {};
  var slug = F.slug || F.dossier || 'apercu';
  var nom = propre(F.nom || F.personne || 'Votre cabinet');
  var personne = propre(F.personne || '');
  var prenom = propre(F.prenom != null ? F.prenom : (personne ? personne.trim().split(/\s+/)[0] : ''));
  var ville = propre(F.ville || '');
  var aVille = !ville ? '' : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : /^Le /.test(ville) ? 'au ' + ville.slice(3) : 'à ' + ville;
  var metierBrut = propre(F.metier || 'Praticien bien-être');
  /* le métier accordé : celui de l'accroche (« Praticienne en massage bien-être à Roquefort, sur rendez-vous. ») */
  var acc = propre(F.accroche || ''), ia = aVille ? acc.indexOf(' ' + aVille) : -1;
  var metier = F.metierAffiche || (ia > 0 ? acc.slice(0, ia) : metierBrut);
  var fem = F.sexe ? F.sexe === 'F' : (metier !== metierBrut && /e$/.test(metier.split(' ')[0]));
  var tel = String(F.mobile || F.tel || F.fixe || '');
  var chif = tel.replace(/\D/g, '');
  if (chif.indexOf('33') === 0 && chif.length === 11) chif = '0' + chif.slice(2);
  var telTxt = chif.length === 10 ? chif.replace(/(\d\d)(?=\d)/g, '$1 ') : tel;
  var intl = chif.charAt(0) === '0' ? '+33' + chif.slice(1) : '+' + chif;
  var portable = /^0[67]/.test(chif);
  var mail = F.mail || '';
  var description = propre(F.description || (F.accrocheSienne ? acc : '') || '');
  var approche = (F.approche || []).map(propre).filter(Boolean), apropos = (F.apropos || []).map(propre).filter(Boolean);
  var communes = (F.communes || []).map(propre).filter(Boolean);
  var tarifs = (F.tarifs || []).filter(function (t) { return t && (t.prix || t.titre || t.nom); });
  var photosPro = (F.photos || []).filter(Boolean);
  var avert = propre(F.avertissement || 'Les accompagnements proposés relèvent du bien-être. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.');

  /* l'empreinte du slug : toujours la même palette, les mêmes polices, la même disposition pour un praticien */
  function fnv(s) { s = unescape(encodeURIComponent(s)); var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var HS = fnv(slug);
  var PALETTES = ['lagon', 'argile', 'sauge', 'iris', 'miel', 'corail', 'nuit'], POLICES = ['doux', 'rond', 'ample'], DISPOS = ['a', 'b', 'c'];
  function detecter(t) {
    t = String(t || '').toLowerCase();
    if (/r[ée]flexo/.test(t)) return 'reflexologie';
    if (/sophro/.test(t)) return 'sophrologie';
    if (/chinois|shiatsu|acupression|tuina|do[ -]?in/.test(t)) return 'mtc';
    if (/naturo|plantes|phyto|ayurv/.test(t)) return 'naturopathie';
    if (/reiki|magn[ée]t|[ée]nerg[ée]ti|lithoth|soins? [ée]nerg/.test(t)) return 'energie';
    if (/hypno/.test(t)) return 'hypnose';
    if (/kin[ée]sio/.test(t)) return 'kinesiologie';
    if (/drainage/.test(t)) return 'drainage';
    if (/sonore|\bbols?\b/.test(t)) return 'sonore';
    if (/massag|head ?spa/.test(t)) return 'massage';
    return '';
  }
  var pratique = F.pratique || detecter(metierBrut) || detecter(nom) || 'bienetre';
  if (!TX[pratique]) pratique = 'bienetre';
  var T = TX[pratique];
  /* reiki et magnétisme : le même univers que les soins énergétiques, avec leur nom */
  if (pratique === 'energie') {
    if (/reiki/i.test(metierBrut + nom)) T = Object.assign({}, T, { nom: 'Le reiki', le: 'le reiki', un: 'une séance de reiki' });
    else if (/magn[ée]t/i.test(metierBrut)) T = Object.assign({}, T, { nom: 'Le magnétisme', le: 'le magnétisme', un: 'une séance de magnétisme' });
  }
  if (pratique === 'mtc' && /shiatsu/i.test(metierBrut + nom)) T = Object.assign({}, T, { nom: 'Le shiatsu', le: 'le shiatsu', un: 'une séance de shiatsu' });
  var palette = F.palette || H.getAttribute('data-palette') || PALETTES[HS % PALETTES.length];
  var polices = F.polices || H.getAttribute('data-polices') || POLICES[Math.floor(HS / 7) % POLICES.length];
  var dispo = F.disposition || (/disp-([abc])/.exec(H.className) || [])[1] || DISPOS[Math.floor(HS / 29) % DISPOS.length];
  var forme = F.forme || (T.forme.length > 2 ? T.forme[Math.floor(HS / 113) % 3] : T.forme[Math.floor(HS / 113) % 4 === 0 ? 1 : 0]);
  H.setAttribute('data-palette', palette); H.setAttribute('data-polices', polices); H.setAttribute('data-forme', forme);
  H.setAttribute('data-peau', F.peau || String(1 + Math.floor(HS / 331) % 3));
  H.classList.add('disp-' + dispo, 'p-' + pratique);

  /* ================= les photos : celles du praticien d'abord, puis Pexels ================= */
  var pris = {}, ordre = {}, credits = {};
  (function () {
    var r = HS || 1;
    function alea() { r = (Math.imul(r, 1103515245) + 12345) >>> 0; return r / 4294967296; }
    Object.keys(CAT).forEach(function (k) { var c = CAT[k].slice(); for (var i = c.length - 1; i > 0; i--) { var j = Math.floor(alea() * (i + 1)); var t = c[i]; c[i] = c[j]; c[j] = t; } ordre[k] = c; });
  })();
  function pexels(cat, portrait) {
    var liste = ordre[cat] || ordre.galets || [];
    var libres = liste.filter(function (k) { return !pris[k[0]]; });
    if (portrait != null) libres = libres.filter(function (k) { return k[2] === portrait; }).concat(libres.filter(function (k) { return k[2] !== portrait; }));
    var k = (libres[0] || liste[0]);
    if (!k) return null;
    pris[k[0]] = 1; credits[k[1]] = 1;
    return { src: BASE + 'photos/' + k[0] + '.webp', petit: BASE + 'photos/' + k[0] + '-800.webp', pexels: true };
  }
  photosPro.forEach(function (s) { var m = /photos\/([a-z]+-\d\d)\.webp$/.exec(s); if (m) pris[m[1]] = 1; });
  var iPro = 0;
  function photo(cat, portrait) {
    if (iPro < photosPro.length) { var s = photosPro[iPro++]; return { src: s, petit: s, pro: true }; }
    return pexels(cat, portrait);
  }
  function img(ph, alt, tailles, charge) {
    if (!ph) return '';
    return '<img src="' + e(ph.src) + '"' + (ph.pexels ? ' srcset="' + e(ph.petit) + ' 800w, ' + e(ph.src) + ' 1600w" sizes="' + (tailles || '(max-width: 900px) 100vw, 50vw') + '"' : '') +
      ' alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  var CATS = T.photos;
  var PH = {};
  PH.heros = photo(CATS[0], dispo === 'c' ? false : true);
  PH.heros2 = pexels(CATS[1], false);
  PH.accueil = photo(CATS[0], true);
  PH.lieu = photosPro.slice(iPro);
  iPro = photosPro.length;
  PH.gue = [pexels(CATS[2], null), pexels(CATS[4], null), pexels(CATS[0], null), pexels(CATS[3], null)];
  PH.cairn = pexels('galets', true);
  PH.minute = pexels('eau', false);
  PH.saison = pexels(CATS[3], null);
  PH.revenir = pexels(CATS[1], null);
  PH.fin = pexels('nature', false);
  PH.pratique = pexels(CATS[1], true);
  // 10/12 : pas de mains sur un dos nu pour une pratique sans toucher, pas de tasse pour finir (hors sujet)
  PH.moments = [pexels(CATS[2], false), pexels(T.mains === 'aucune' ? CATS[0] : 'mains', false), pexels(CATS[1], false), pexels('eau', false)];
  PH.ou = pexels(CATS[3], true);

  /* ================= les formes ================= */
  var FORMES = {
    galet: 'M55 12C80 12 97 27 96 49C95 70 79 86 50 87C24 88 4 76 4 55C4 31 28 12 55 12Z',
    feuille: 'M88 8C92 40 82 70 58 84C42 93 26 92 16 86L9 95L4 90L12 82C6 70 6 52 18 36C34 16 60 8 88 8Z',
    vague: 'M8 70C4 50 14 30 34 22C54 14 74 18 86 30C94 38 92 50 82 52C74 54 70 46 74 40C64 40 58 50 62 62C66 74 80 80 94 76C88 88 70 96 50 96C28 96 12 88 8 70Z'
  };
  /* ce qui se dessine dans la forme : la nervure de la feuille, la houle de la vague, le reflet du galet (toujours plein) */
  var DEDANS = {
    galet: '<path d="M22 40C28 27 42 20 57 20C46 24 36 31 30 42C28 46 20 45 22 40Z"/>',
    feuille: '<path d="M13 85C30 62 52 38 86 10C58 42 37 66 19 90Z"/><path d="M38 62C46 61 56 63 66 68C56 68 46 68 39 66Z"/><path d="M52 46C50 38 51 30 54 22C56 30 57 38 56 47Z"/>',
    vague: '<path d="M40 34C50 28 62 28 70 32C60 34 50 38 44 44C40 46 36 38 40 34Z"/>'
  };
  function svgForme(cls, avecDedans) {
    return '<svg class="' + cls + '" viewBox="0 0 100 100" aria-hidden="true"><path class="f-corps" d="' + FORMES[forme] + '"/>' +
      (avecDedans ? '<g class="f-dedans">' + DEDANS[forme] + '</g>' : '') + '</svg>';
  }
  var CLIPS = '<svg class="clips" aria-hidden="true" width="0" height="0"><defs>' + Object.keys(FORMES).map(function (k) {
    return '<clipPath id="cp-' + k + '" clipPathUnits="objectBoundingBox"><path transform="scale(.01)" d="' + FORMES[k] + '"/></clipPath>';
  }).join('') + '</defs></svg>';
  /* une photo dans la forme, avec sa forme de couleur derrière, qui respire */
  function photoForme(ph, cls, alt, tailles, charge) {
    return '<figure class="pf ' + (cls || '') + '"><div class="pf-souffle respire" data-amp="1"><span class="pf-fond">' + svgForme('pf-f1') + svgForme('pf-f2 respire-clair') + '</span>' +
      '<span class="pf-photo">' + img(ph, alt, tailles, charge) + '</span></div>' +
      (ph && ph.pexels ? '' : '') + '</figure>';
  }

  /* ================= les petits mots ================= */
  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  function KZ(cls) { return '<a class="' + cls + '" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>'; }
  function ici(t, cls) { return '<span class="ici ' + (cls || '') + '">' + t + '</span>'; }
  var telLien = chif ? 'href="tel:' + intl + '"' : 'href="#revenir"';
  var quoiSeance = maj(T.le);
  var metierVille = metier + (aVille ? ' ' + aVille : '');
  var qui = prenom || '';

  /* ================= le souffle : une seule horloge pour tout le site ================= */
  var INS = 4000, EXP = 6000, CYC = INS + EXP, T0 = 0;
  var SIN = 'cubic-bezier(.37,0,.63,1)';
  function maintenant() { return document.timeline ? document.timeline.currentTime : performance.now(); }
  function phase() { var t = ((maintenant() - T0) % CYC + CYC) % CYC; return t < INS ? ['in', t / INS] : ['out', (t - INS) / EXP]; }

  /* ================= les pages ================= */
  var PAGES = [
    { id: 'arriver', mot: 'Accueil', t: 'clair' },
    { id: 'se-poser', mot: T.nom, t: 'doux', titre: 'Comprendre, puis essayer.' },
    { id: 'relacher', mot: 'Les séances', t: 'profond', titre: 'Comment se passe une séance.' },
    { id: 'revenir', mot: 'Rendez-vous', t: 'mer', titre: 'Demander une séance.' }
  ];
  /* le haut de page : une phrase à elle, jamais le mot de l'onglet qu'on vient de toucher (10/12) */
  function titrePage(i) {
    var p = PAGES[i];
    return '<header class="tp"><span class="tp-forme respire" data-amp="1.3">' + svgForme('tp-f', true) + '</span><h2 class="tp-titre mots">' + e(p.titre) + '</h2></header>';
  }
  function lettres(m) {
    var n = 0;
    return m.split(' ').map(function (w) { return '<span class="mot-l">' + w.split('').map(function (c) { return '<span class="l" style="--i:' + (n++) + '">' + e(c) + '</span>'; }).join('') + '</span>'; }).join(' ');
  }
  function suite(i) {
    var p = PAGES[i];
    return '<a class="suite" href="#' + p.id + '"><span class="su-forme respire" data-amp="1.4">' + svgForme('su-f', true) + '</span>' +
      '<span class="su-txt"><small class="monte">Page suivante</small><b class="mots">' + e(p.mot) + '</b></span>' +
      '<span class="su-fleche" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M8 17h17l-6-6 3-3 11 12-11 12-3-3 6-6H8z"/></svg></span></a>';
  }
  /* le galet de respiration : « inspirez » puis « soufflez », synchronisé sur l'horloge */
  function indice(cls, avecPrenom) {
    return '<p class="indice ' + (cls || '') + '" aria-live="off"><span class="in-forme respire" data-amp="2.2">' + svgForme('in-f') + '</span>' +
      '<span class="in-mots">' +
      '<span class="in-mot" data-cue>inspirez…</span></span><span class="in-barre"><i></i></span></p>';
  }

  /* ---------------- ARRIVER ---------------- */
  var mois = new Date().getMonth();
  var forcee = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q);
  if (forcee) mois = +forcee[2] - 1;
  var SA = (window.SOUFFLE_SAISONS || {})[mois] || ['', ''];
  var heroTxt = '<div class="h-txt">' +
    '<p class="h-metier monte"><span>' + e(metier) + '</span>' + (aVille ? ' <span class="h-ville">' + e(aVille) + '</span>' : '') + '</p>' +
    '<h1 class="h-nom" id="h-nom">' + nom.split(/\s+/).map(function (w) { return '<span class="hw"><span>' + e(w) + '</span></span>'; }).join(' ') + '</h1>' +
    '<p class="h-promesse monte">' + e(T.promesse) + '</p>' +
    '<p class="h-actions monte"><a class="bt plein" href="#revenir">Prendre rendez-vous</a>' + (chif ? '<a class="bt" ' + telLien + '>' + e(telTxt) + '</a>' : '') + '</p></div>';
  var heroForme = '<div class="h-forme" id="h-forme">' + photoForme(PH.heros, 'h-pf', '', '(max-width: 900px) 90vw, 46vw', 'eager') +
    (dispo === 'c' ? photoForme(PH.heros2, 'h-pf2', '', '30vw') : '') +
    (PH.heros && PH.heros.pexels ? '<span class="pastille-ill">Photo d’illustration</span>' : '') + '</div>';
  /* la houle : trois vagues qui montent à l'inspiration (4 s) et redescendent à l'expiration (6 s), les mots écrits sur la crête */
  var VAGUE = 'M0 100C200 40 400 40 600 100S1000 160 1200 100S1600 40 1800 100S2200 160 2400 100V320H0Z';
  var HOULE = '<div class="h-houle" aria-hidden="true"><div class="hh-anim respire-houle"><p class="hh-mot"><span class="hh-in">inspirez…</span><span class="hh-out">soufflez…</span></p>' +
    ['hh-v3', 'hh-v2', 'hh-v1'].map(function (c) { return '<svg class="hh-v ' + c + '" viewBox="0 0 2400 320" preserveAspectRatio="none"><path d="' + VAGUE + '"/></svg>'; }).join('') + '</div></div>';
  /* le cairn : de vrais galets (dessinés en SVG, grain de pierre, ombre), le plus gros en bas, le plus petit en haut */
  var PIERRES = [['#9b968d', '#6f6a62', '#4a4640', 1], ['#c9bba5', '#a8977e', '#7b6c58', 0], ['#6b6f72', '#4c5053', '#2f3335', 1], ['#d6d0c4', '#b4ad9f', '#8a8478', 0], ['#a9927a', '#866f58', '#5c4a39', 1]];
  function bord(k) {
    /* un contour de galet plat, un peu irrégulier, différent pour chaque pierre (toujours le même pour un praticien) */
    var n = 28, pts = [], ph = (HS % 97) / 97 * 6.28 + k * 1.7;
    for (var i = 0; i < n; i++) {
      var t = i / n * Math.PI * 2;
      var r = 1 + .045 * Math.cos(2 * t + ph) + .03 * Math.cos(3 * t + ph * 1.3) + .02 * Math.sin(5 * t + k);
      var y = Math.sin(t) * r * (Math.sin(t) > 0 ? 1 : .92);
      pts.push([100 + Math.cos(t) * r * 96, 50 + y * 34]);
    }
    var d = 'M' + pts[0][0].toFixed(1) + ' ' + pts[0][1].toFixed(1);
    for (var j = 0; j < n; j++) {
      var p0 = pts[(j - 1 + n) % n], p1 = pts[j], p2 = pts[(j + 1) % n], p3 = pts[(j + 2) % n];
      d += 'C' + (p1[0] + (p2[0] - p0[0]) / 6).toFixed(1) + ' ' + (p1[1] + (p2[1] - p0[1]) / 6).toFixed(1) + ' ' + (p2[0] - (p3[0] - p1[0]) / 6).toFixed(1) + ' ' + (p2[1] - (p3[1] - p1[1]) / 6).toFixed(1) + ' ' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }
  function galet(k, txt) {
    var c = PIERRES[k % PIERRES.length], d = bord(k);
    return '<svg class="gl-svg" viewBox="-6 8 212 88" aria-hidden="true"><defs><radialGradient id="gl-g' + k + '" cx="36%" cy="22%" r="85%"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient></defs>' +
      '<ellipse class="gl-ombre" cx="100" cy="86" rx="88" ry="6"/>' +
      '<path d="' + d + '" fill="url(#gl-g' + k + ')"/><path class="gl-grain" d="' + d + '"/>' +
      '<path class="gl-lustre" d="M42 30C64 20 112 17 148 25C116 24 76 27 48 38C42 40 37 33 42 30Z"/></svg>' +
      '<span class="gl-txt' + (c[3] ? ' clair' : '') + '">' + e(txt) + '</span>';
  }
  var cairn = T.raisons.slice(0, 5).map(function (r, i) {
    return '<li class="cg cg' + i + '" style="--k:' + i + ';--d:' + (i * .42).toFixed(2) + 's;--r:' + ((i % 2 ? 1 : -1) * (1 + i * .5)).toFixed(1) + 'deg;--x:' + ((i % 2 ? 1 : -1) * (i ? 2.5 : 0)) + '%">' + galet(i, r) + '</li>';
  }).reverse().join('');
  var gue = PAGES.slice(1).map(function (p, j) {
    var i = j + 1;
    var dit = ['', 'Ce que c’est, et une minute pour respirer.', 'Une séance, du début à la fin.', 'Choisir un moment, en deux minutes.'][i];
    return '<a class="gu gu' + i + '" href="#' + p.id + '"><span class="gu-pierre respire" data-amp="1" data-decal="' + (i * 0.1) + '">' + svgForme('gu-f') +
      '<span class="gu-photo">' + img(PH.gue[i], '', '(max-width: 900px) 46vw, 22vw') + '</span></span><span class="gu-mot">' + e(p.mot) + '</span><span class="gu-dit">' + e(dit) + '</span></a>';
  }).join('');
  var pArriver = '<section class="hero" id="hero"><div class="large h-grille">' + heroTxt + heroForme + '</div>' +
    HOULE + '</section>' +
    '<section class="cairn" id="cairn"><div class="large cairn-g"><div class="cairn-txt"><p class="sur monte">Ce qui vous amène</p>' +
    '<h2 class="grand mots">On arrive souvent avec un poids.</h2><p class="monte">Voici ce qui revient le plus souvent.</p>' +
    '<p class="cairn-fin monte">Le reste, on en parle en séance.</p></div>' +
    '<div class="cairn-tas" id="cairn-tas"><svg class="gl-defs" width="0" height="0" aria-hidden="true"><filter id="gl-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="' + (HS % 50) + '"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.3 1.05"/><feComposite in2="SourceGraphic" operator="in"/></filter><filter id="gl-flou" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="4"/></filter></svg><span class="cairn-fond" id="cairn-fond"></span><ol class="cairn-pile" aria-label="Ce qui amène souvent les gens">' + cairn + '</ol></div></div></section>' +
    '<section class="gue" id="gue"><div class="large"><p class="sur monte">Pour continuer</p><h2 class="grand mots">Par où commencer ?</h2></div>' +
    '<div class="gue-riviere"><svg class="gue-eau" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 120C200 70 380 70 560 110C760 155 960 160 1160 112C1330 72 1470 70 1600 92V230C1450 250 1300 262 1120 236C920 206 760 214 560 244C380 270 190 262 0 230Z"/></svg>' +
    '<nav class="gue-pierres large" aria-label="Les autres pages">' + gue + '</nav></div></section>' +
    '<section class="saison"><div class="large saison-g"><div class="saison-photo">' + photoForme(PH.saison, 'sa-pf', '', '(max-width: 900px) 80vw, 34vw') + '</div>' +
    '<div class="saison-txt"><p class="sur monte">' + e(new Date(2026, mois, 1).toLocaleDateString('fr-FR', { month: 'long' })) + ', en ce moment</p><h2 class="grand mots">' + e(SA[0]) + '</h2><p class="monte">' + e(SA[1]) + '</p>' +
    '<p class="monte">' + ici(mois >= 10 ? 'Ici, vos bons cadeaux pour les fêtes' : 'Ici, ce que vous proposez ce mois-ci') + '</p></div></div></section>' +
    suite(1);

  /* ---------------- SE POSER ---------------- */
  var defTxt = T.def.map(function (d) { return d ? '<p class="monte">' + e(d) + '</p>' : '<p class="monte">' + ici('Ici, vos mots pour présenter votre pratique : ce que vous faites, pour qui, comment.') + '</p>'; }).join('');
  var motsPro = description ? '<blockquote class="cite"><p class="mots">« ' + e(description) + ' »</p><footer>' + e(personne || nom) + '</footer></blockquote>' :
    approche.length ? '<blockquote class="cite"><p class="mots">« ' + e(approche[0]) + ' »</p><footer>' + e(personne || nom) + '</footer></blockquote>' :
    '<div class="carnet"><p class="ca-t">Vos mots, ici</p><p class="ca-l"><span>D’où vous venez</span><i>ici, votre parcours en une phrase</i></p>' +
    '<p class="ca-l"><span>Pourquoi ce métier</span><i>ici, ce qui vous a mené là</i></p><p class="ca-l"><span>Votre façon de faire</span><i>ici, ce qui vous ressemble</i></p></div>';
  var galetsInfos = '<ul class="infos-galets">' + [apropos[0] || 'Ici, depuis quand', apropos[1] || 'Ici, vos formations', apropos[2] || 'Ici, ce qui vous distingue'].map(function (t, i) {
    return '<li class="ig ig' + i + '"><span class="respire" data-amp=".8" data-decal="' + (i * 0.12) + '">' + e(t) + '</span></li>'; }).join('') + '</ul>';
  var lieu = '';
  if (PH.lieu.length) {
    var max = 9, montrees = PH.lieu.slice(0, max);
    lieu = '<section class="lieu"><div class="large"><p class="sur monte">Le lieu</p><h2 class="grand mots">Le cabinet.</h2></div>' +
      '<div class="lieu-galets large n' + Math.min(montrees.length, 6) + '">' + montrees.map(function (s, i) {
        return '<figure class="lg lg' + (i % 6) + '"><span class="lg-in">' + img({ src: s }, 'Le lieu, photo ' + (i + 1), '33vw') + '</span></figure>'; }).join('') +
      (PH.lieu.length > max ? '<p class="lieu-plus">et ' + (PH.lieu.length - max) + ' autres photos</p>' : '') + '</div></section>';
  }
  var MINUTE_MOTS = [['Par le nez, doucement', 'Par la bouche, lentement'], ['Le ventre se gonfle', 'Les épaules descendent'], ['Encore, doucement', 'La mâchoire se desserre'],
    ['Plein d’air', 'Le front se détend'], ['Tout s’ouvre', 'Tout se pose'], ['Une dernière fois', 'Et voilà.']];
  var pSePoser = titrePage(1, quoiSeance + ', en quelques mots.') +
    '<section class="pratique"><div class="large pr-g"><div class="pr-txt"><p class="sur monte">En deux mots</p><h2 class="grand mots">C’est quoi, ' + e(T.le) + ' ?</h2>' + defTxt + '</div>' +
    '<div class="pr-ill">' + photoForme(PH.pratique, 'pr-pf', '', '(max-width: 900px) 80vw, 38vw') + '</div></div></section>' +
    '<section class="minute" id="minute" aria-labelledby="mn-titre"><div class="mn-fond">' + img(PH.minute, '', '100vw') + '</div><div class="mn-voile"></div>' +
    '<div class="large mn-g"><div class="mn-txt"><p class="sur">Une minute, maintenant</p><h2 class="grand" id="mn-titre">Respirons ensemble.</h2>' +
    '<p>Six souffles : quatre secondes pour inspirer, six pour souffler. Suivez la forme, rien d’autre.</p>' +
    '<p class="mn-actions"><button class="bt plein" id="mn-go" type="button">Commencer la minute</button><button class="bt" id="mn-stop" type="button" hidden>Arrêter</button></p>' +
    '<p class="mn-fin" id="mn-fin" hidden><b>C’est fini.</b> Une séance, c’est une heure d’exercices comme celui-ci. <a class="bt plein" href="#revenir" data-premier="1">Demander un rendez-vous</a></p></div>' +
    '<div class="mn-scene" id="mn-scene"><svg class="mn-anneau" viewBox="0 0 200 200" aria-hidden="true"><circle class="mn-a0" cx="100" cy="100" r="88"/><circle class="mn-a1" id="mn-a1" cx="100" cy="100" r="88"/></svg>' +
    '<div class="mn-cercle" id="mn-cercle">' + svgForme('mn-f') + '<span class="mn-photo">' + img(PH.minute, '', '(max-width: 900px) 80vw, 40vw') + '</span></div>' +
    '<p class="mn-dit" id="mn-dit" aria-live="polite"><b>Prêt ?</b><span>Appuyez sur « Commencer »</span></p><p class="mn-compte" id="mn-compte"><b>0</b> / 6</p></div></div></section>' +
    '<section class="accueil"><div class="large ac-g"><div class="ac-photo">' + photoForme(PH.accueil, 'ac-pf', qui ? 'Portrait de ' + qui : '', '(max-width: 900px) 80vw, 36vw') +
    (PH.accueil && PH.accueil.pexels ? '<span class="pastille">Ici, votre photo</span>' : '') + '</div>' +
    '<div class="ac-txt"><p class="sur monte">Qui vous accueille</p><h2 class="grand mots">' + (qui ? e(qui) + ', ' + e(metier.charAt(0).toLowerCase() + metier.slice(1)) + '.' : e(nom) + '.') + '</h2>' +
    motsPro + galetsInfos + '</div></div></section>' + lieu + suite(2);

  /* ---------------- RELÂCHER ---------------- */
  var MOMENTS = [
    ['Au début', 'On parle.', 'On fait le point : comment vous allez, ce que vous attendez, ce qu’il vaut mieux éviter.'],
    ['Ensuite', 'On s’installe.', T.installer],
    ['Le cœur de la séance', 'On relâche.', T.coeur],
    ['À la fin', 'On termine.', 'On s’étire, on boit un verre d’eau et on fait le point sur la séance.']
  ];
  var ZONES = [['tete', 'La tête', 1], ['nuque', 'La nuque', 0], ['epaules', 'Les épaules', 1], ['dos', 'Le dos', 0], ['ventre', 'Le ventre', 1], ['jambes', 'Les jambes', 0], ['pieds', 'Les pieds', 1]];
  var questions = T.q.concat((window.SOUFFLE_QUESTIONS || []).map(function (q) { return q[1] ? q : [q[0], null]; }));
  var pRelacher = titrePage(2, 'Une séance, du début à la fin, sans se presser.') +
    '<section class="scene" id="scene"><div class="large sc-g"><div class="sc-coll"><div class="sc-cadre" id="sc-cadre" data-m="0">' + PH.moments.map(function (ph, i) { return '<span class="sc-ph sc-ph' + i + '">' + img(ph, '', '(max-width: 900px) 90vw, 46vw') + '</span>'; }).join('') + '<span class="sc-n" aria-hidden="true"><b>1</b> / 4</span></div></div>' +
    '<ol class="sc-moments">' + MOMENTS.map(function (m, i) {
      return '<li class="mo" data-m="' + i + '"><p class="mo-quand">' + e(m[0]) + '</p><h3 class="mo-t">' + e(m[1]) + '</h3><p class="mo-x">' + (m[2] ? e(m[2]) : ici('Ici, le cœur de votre séance, avec vos mots : ce que vous faites, comment, à quel rythme.')) + '</p></li>';
    }).join('') + '</ol></div></section>' +
    '<section class="zones" id="zones"><div class="large zo-g"><div class="zo-txt"><p class="sur monte">Avant de venir</p><h2 class="grand mots">Où ça tire, en ce moment ?</h2>' +
    '<p class="monte">Touchez ce qui se crispe. Ce que vous choisissez part avec votre demande de rendez-vous.</p>' +
    '<p class="zo-liste" id="zo-liste" aria-live="polite">Rien de posé pour l’instant.</p></div>' +
    '<div class="zo-corps"><div class="zo-boutons">' + ZONES.map(function (z) {
      return '<button type="button" class="zb zb-' + z[0] + (z[2] ? ' haut' : '') + '" data-zone="' + z[0] + '" aria-pressed="false"><span class="zb-galet respire" data-amp="1.6">' + svgForme('zb-f') + '</span><span class="zb-mot">' + e(z[1]) + '</span></button>';
    }).join('') + '</div></div></div></section>' +
    '<section class="tarifs"><div class="large ta-g"><div class="ta-txt"><p class="sur monte">En pratique</p><h2 class="grand mots">Durée et tarifs.</h2>' +
    '<p class="monte">' + e(F.rdv || 'Sur rendez-vous') + (aVille ? ', ' + e(aVille) : '') + '.</p></div><ul class="ta-galets">' +
    (tarifs.length ? tarifs.slice(0, 4).map(function (t, i) { return '<li class="tg tg' + i + '"><b>' + e(t.titre || t.nom || '') + '</b><span>' + e([t.duree, t.prix].filter(Boolean).join(', ')) + '</span></li>'; }).join('') :
      ['<b>' + e(maj(T.un)) + '</b><span>' + ici('Ici, sa durée et son prix') + '</span>', '<b>Premier rendez-vous</b><span>' + ici('Ici, comment il se passe') + '</span>',
        '<b>Bons cadeaux</b><span>' + ici('Ici, si vous en proposez') + '</span>', '<b>Règlement</b><span>' + ici('Ici, les moyens de paiement') + '</span>'].map(function (t, i) { return '<li class="tg tg' + i + '">' + t + '</li>'; }).join('')) +
    '</ul></div></section>' +
    '<section class="questions"><div class="large qu-g"><div class="qu-txt"><p class="sur monte">Les questions qu’on se pose</p><h2 class="grand mots">Avant la première fois.</h2></div><div class="qu-liste">' +
    questions.map(function (q, i) {
      return '<div class="qq"><button type="button" class="qq-b" aria-expanded="false" aria-controls="qq' + i + '"><span>' + e(q[0]) + '</span><span class="qq-g respire" data-amp="1.4">' + svgForme('qq-f') + '</span></button>' +
        '<div class="qq-r" id="qq' + i + '"><p>' + (q[1] ? e(q[1]) : ici('Ici, la durée de vos séances.') + ' En général, on compte autour d’une heure, avec le temps d’échange.') + '</p></div></div>';
    }).join('') + '</div></div></section>' + suite(3);

  /* ---------------- REVENIR ---------------- */
  var QUAND = ['En semaine, le matin', 'En semaine, l’après-midi', 'En fin de journée', 'Le samedi', 'Peu importe'];
  function choix(nomC, liste, multi) {
    return '<div class="cx" role="group" data-c="' + nomC + '">' + liste.map(function (t, i) {
      return '<button type="button" class="cx-b" data-v="' + e(t) + '" aria-pressed="' + (i === 0 && !multi ? 'true' : 'false') + '">' + e(t) + '</button>'; }).join('') + '</div>';
  }
  var pRevenir = titrePage(3, 'Et si on prenait le temps ensemble ?') +
    '<section class="demande" id="demande"><div class="large de-g"><form class="de-form" id="de-form" onsubmit="return false">' +
    '<fieldset><legend>Pour quoi ?</legend>' + choix('quoi', T.demande) + '</fieldset>' +
    '<fieldset><legend>Quel moment vous irait ?</legend>' + choix('quand', QUAND) + '</fieldset>' +
    '<fieldset><legend>C’est…</legend>' + choix('premier', ['Mon premier rendez-vous', 'Ce n’est pas la première fois']) + '</fieldset>' +
    '<div class="de-champs"><label><span>Votre prénom</span><input id="de-prenom" type="text" autocomplete="given-name" maxlength="40" placeholder="Votre prénom"></label>' +
    '<label><span>Un mot, si vous voulez</span><input id="de-mot" type="text" maxlength="160" placeholder="Une précision, une question…"></label></div></form>' +
    '<div class="de-message"><div class="de-bulle respire" data-amp=".7" id="de-bulle"><div class="de-dans" id="de-dans"><p class="de-pour">' + (portable ? 'SMS pour le ' + e(telTxt) : mail ? 'Mail pour ' + e(mail) : 'Votre message') + '</p>' +
    '<p class="de-texte" id="de-texte" aria-live="polite"></p></div></div>' +
    '<p class="de-boutons">' + (portable ? '<a class="bt plein" id="de-sms" href="#">Envoyer par SMS</a>' : '') + (mail ? '<a class="bt' + (portable ? '' : ' plein') + '" id="de-mail" href="#">Par mail</a>' : '') +
    (chif ? '<a class="bt" ' + telLien + '>Appeler</a>' : '') + (!portable && !mail ? '<button class="bt plein" type="button" id="de-copier">Copier le message</button>' : '') + '</p>' +
    '<p class="de-note">' + (portable || mail ? 'Le bouton ouvre votre messagerie avec le message prêt : il ne reste qu’à l’envoyer.' : 'Copiez le message, puis appelez.') + '</p></div></div></section>' +
    '<section class="ou"><div class="large ou-g"><div class="ou-txt"><p class="sur monte">Où</p><h2 class="grand mots">' + e(ville || 'Ici, votre ville') + '.</h2>' +
    '<p class="monte">' + e(F.rdv || 'Sur rendez-vous') + '.' + (F.cp ? ' ' + e(F.cp) + ' ' + e(ville) + '.' : '') + '</p>' +
    (communes.length ? '<ul class="ou-communes">' + communes.map(function (c, i) { return '<li style="--k:' + i + '">' + e(c) + '</li>'; }).join('') + '</ul>' : '<p class="monte">' + ici('Ici, votre adresse, l’accès, le stationnement') + '</p>') +
    '</div><div class="ou-ill">' + photoForme(PH.ou, 'ou-pf', '', '(max-width: 900px) 80vw, 34vw') + '<p class="ou-dit">À bientôt' + (qui ? ', de la part ' + (/^[aeiouyhâàéèêîïôœ]/i.test(qui) ? 'd’' : 'de ') + e(qui) : '') + '.</p></div></div></section>';

  /* ================= les illustrations (formes pleines, très stylisées) ================= */
  function main(x, y, r, s, cls) {
    /* une main vue du dessus, doigts vers le bas : manche, paume, quatre doigts et le pouce, tout en formes pleines */
    return '<g class="main ' + (cls || '') + '" transform="translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + (s || 1) + ')">' +
      '<rect class="manche" x="-23" y="-150" width="46" height="112" rx="21"/>' +
      '<rect class="peau-m" x="-12" y="7" width="11" height="36" rx="5.5"/><rect class="peau-m" x="1" y="7" width="11" height="38" rx="5.5"/>' +
      '<rect class="peau-m" x="14" y="5" width="11" height="33" rx="5.5"/><rect class="peau-m" x="-25" y="3" width="11" height="31" rx="5.5"/>' +
      '<rect class="peau-m" x="-27" y="-50" width="54" height="62" rx="22"/>' +
      '<rect class="peau-m" x="22" y="-44" width="13" height="38" rx="6.5" transform="rotate(-28 28 -44)"/></g>';
  }
  function mainOuverte(x, y, r, miroir) {
    /* une main ouverte, paume vers nous, doigts vers le haut, le pouce vers le milieu */
    return '<g class="main-o" transform="translate(' + x + ' ' + y + ')' + (miroir ? ' scale(-1 1)' : '') + ' rotate(' + r + ')">' +
      '<rect class="manche" x="-36" y="44" width="72" height="170" rx="32"/>' +
      '<rect class="peau-m" x="-44" y="-92" width="22" height="70" rx="11"/><rect class="peau-m" x="-20" y="-116" width="22" height="94" rx="11"/>' +
      '<rect class="peau-m" x="4" y="-124" width="22" height="102" rx="11"/><rect class="peau-m" x="28" y="-110" width="22" height="88" rx="11"/>' +
      '<rect class="peau-m" x="-44" y="-44" width="94" height="102" rx="40"/>' +
      '<rect class="peau-m" x="44" y="-38" width="26" height="78" rx="13" transform="rotate(38 52 30)"/></g>';
  }
  function illMains(fin) {
    /* deux mains ouvertes tiennent la forme du praticien, qui respire */
    var f = fin ? 'galet' : forme;
    return '<svg class="ill ill-mains' + (fin ? ' ill-fin' : '') + '" viewBox="0 0 440 420" aria-hidden="true">' +
      '<ellipse class="ill-sol" cx="220" cy="300" rx="200" ry="100"/>' +
      mainOuverte(132, 250, -16) + mainOuverte(308, 250, -16, true) +
      '<g class="respire" data-amp="1.4"><g transform="translate(130 120) scale(1.8)"><path class="f-corps" d="' + FORMES[f] + '"/><g class="f-dedans">' + DEDANS[f] + '</g></g></g></svg>';
  }
  function illMainsGalet() { return illMains(true); }
  function corps(sans) {
    /* une silhouette allongée sur le dos, sous une couverture : tête, oreiller, couverture qui respire, pieds qui dépassent */
    return '<g class="table"><rect class="bois" x="70" y="236" width="660" height="30" rx="15"/><rect class="bois" x="130" y="258" width="26" height="90" rx="13"/><rect class="bois" x="644" y="258" width="26" height="90" rx="13"/></g>' +
      '<rect class="oreiller" x="88" y="196" width="130" height="46" rx="23"/>' +
      '<circle class="peau" cx="160" cy="186" r="40"/><path class="oeil" d="M168 190C174 196 184 196 190 190"/><path class="cheveux" d="M122 196C114 160 136 140 162 140C186 140 204 154 206 174C192 160 172 158 156 166C142 172 132 184 122 196Z"/>' +
      '<rect class="peau" x="190" y="196" width="40" height="40" rx="14"/>' +
      '<g class="couv-pose"><g class="couv-g"><path class="couv" d="M206 240C204 190 236 168 286 166L566 172C618 174 650 196 652 240Z"/><path class="couv-pli" d="M300 168L330 168L322 240L292 240Z"/></g></g>' +
      '<ellipse class="peau" cx="668" cy="204" rx="17" ry="30" transform="rotate(-14 668 204)"/><ellipse class="peau" cx="686" cy="216" rx="16" ry="28" transform="rotate(-10 686 216)"/>' +
      (sans ? '' : '');
  }
  function illScene() {
    var m = T.mains, mains = '';
    if (m === 'tasse') return illBilan();
    if (m === 'epaules') mains = main(330, 130, 10, 1, 'mn1') + main(404, 132, -8, 1, 'mn2');
    else if (m === 'pieds') mains = main(724, 168, 72, 0.95, 'mn1') + main(730, 236, 108, 0.95, 'mn2');
    else if (m === 'dessus') mains = '<g class="chaleur"><path d="M372 150C392 136 418 136 438 150"/><path d="M452 150C472 136 498 136 518 150"/></g>' + main(404, 88, 0, 0.95, 'mn1 flotte') + main(486, 88, 0, 0.95, 'mn2 flotte');
    else mains = '<g class="bulle-souffle respire" data-amp="2.4"><g transform="translate(300 18) scale(1.25)"><path class="f-corps" d="' + FORMES[forme] + '"/><g class="f-dedans">' + DEDANS[forme] + '</g></g></g>';
    return '<svg class="ill ill-scene" viewBox="0 0 800 380" aria-hidden="true"><ellipse class="sc-lampe respire-lum" cx="420" cy="190" rx="390" ry="175"/><ellipse class="sc-tapis" cx="400" cy="356" rx="370" ry="20"/>' +
      '<g class="sc-corps">' + corps() + '</g><g class="sc-mains">' + mains + '</g>' +
      '<g class="sc-eau"><rect class="verre" x="740" y="306" width="34" height="46" rx="9"/><rect class="eau" x="744" y="322" width="26" height="26" rx="6"/></g></svg>';
  }
  function illBilan() {
    /* la naturopathie : une table ronde, deux tasses, le carnet, une plante qui pousse */
    return '<svg class="ill ill-scene ill-bilan" viewBox="0 0 800 380" aria-hidden="true"><ellipse class="sc-lampe respire-lum" cx="400" cy="190" rx="390" ry="175"/><ellipse class="sc-tapis" cx="400" cy="356" rx="370" ry="20"/>' +
      '<g class="couv-pose"><rect class="bois" x="380" y="250" width="40" height="100" rx="16"/><rect class="bois" x="320" y="334" width="160" height="20" rx="10"/><ellipse class="bois" cx="400" cy="246" rx="250" ry="34"/></g>' +
      '<g class="sc-mains"><rect class="carnet-ill" x="330" y="196" width="140" height="44" rx="10" transform="rotate(-4 400 218)"/><rect class="carnet-l" x="350" y="208" width="96" height="7" rx="3.5" transform="rotate(-4 400 218)"/><rect class="carnet-l" x="350" y="222" width="70" height="7" rx="3.5" transform="rotate(-4 400 218)"/></g>' +
      '<g class="tasse"><rect x="218" y="180" width="70" height="58" rx="20"/><path class="anse" d="M286 194C310 194 312 226 286 226"/><path class="vapeur" d="M240 166C230 150 250 142 240 126M268 166C258 150 278 142 268 126"/></g>' +
      '<g class="tasse"><rect x="520" y="180" width="70" height="58" rx="20"/><path class="anse" d="M522 194C498 194 496 226 522 226"/></g>' +
      '<g class="couv-g"><path class="pot" d="M640 270L700 270L692 340C690 348 650 348 648 340Z"/>' +
      '<g transform="translate(600 120) scale(.9)"><path class="feuille-ill" d="' + FORMES.feuille + '"/></g><g transform="translate(668 90) scale(.75) rotate(18 50 50)"><path class="feuille-ill f2" d="' + FORMES.feuille + '"/></g><rect class="tige" x="664" y="190" width="10" height="84" rx="5"/></g>' +
      '<g class="sc-eau"><rect class="verre" x="150" y="196" width="34" height="46" rx="9"/><rect class="eau" x="154" y="212" width="26" height="26" rx="6"/></g></svg>';
  }
  function illCorps() {
    return '<svg class="ill ill-corps" viewBox="0 0 800 360" aria-hidden="true">' + corps() + '</svg>';
  }

  /* ================= la page entière ================= */
  var NAV = PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '"><b>' + e(p.mot) + '</b></a>'; }).join('');
  var plus = T.pages;
  var pages = [['arriver', pArriver], ['se-poser', pSePoser], ['relacher', pRelacher], ['revenir', pRevenir]];
  var listeCredits = Object.keys(credits).sort();
  document.body.innerHTML = fr(CLIPS + '<a class="evitement" href="#contenu">Aller au contenu</a>' +
    '<p class="apercu haut"><span>Aperçu préparé pour ' + e(nom) + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.</span>' + KZ('kz') + '</p>' +
    '<header class="tete" id="tete"><a class="t-nom" href="#arriver"><span class="t-forme respire" data-amp="2">' + svgForme('t-f') + '</span><span>' + e(nom) + '</span></a>' +
    '<nav class="nav" aria-label="Pages">' + NAV + '</nav>' +
    '<div class="t-d"><a class="t-souffle" href="#minute" title="Respirer une minute">' + '<span class="ts-mot" data-cue>inspirez…</span></a>' + (chif ? '<a class="t-tel" ' + telLien + '>' + e(telTxt) + '</a>' : '') +
    '<a class="bt plein petit t-rdv" href="#revenir">Rendez-vous</a><button class="bt-menu" id="bt-menu" type="button" aria-controls="menu" aria-expanded="false">Menu</button></div></header>' +
    '<nav class="menu" id="menu" aria-hidden="true" aria-label="Menu"><span class="menu-forme">' + svgForme('menu-f') + '</span><button class="fermer" id="fermer-menu" type="button">Fermer</button><div class="menu-l">' + NAV + '</div>' +
    '<div class="menu-bas">' + (chif ? '<a class="bt plein" ' + telLien + '>' + e(telTxt) + '</a>' : '') + '</div></nav>' +
    '<div class="passage" id="passage" aria-hidden="true"><div class="pa-vague" id="pa-vague"><svg class="pa-crete" viewBox="0 0 2400 320" preserveAspectRatio="none"><path d="' + VAGUE + '"/></svg><div class="pa-plein"></div><svg class="pa-creux" viewBox="0 0 2400 320" preserveAspectRatio="none"><path d="' + VAGUE + '"/></svg></div></div>' +
    '<main id="contenu">' + pages.map(function (p) { return '<div class="page" data-page="' + p[0] + '">' + p[1] + '</div>'; }).join('') + '</main>' +
    '<footer class="pied"><svg class="pied-vague" viewBox="0 0 1600 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60C260 10 520 10 800 50C1080 90 1340 92 1600 44V120H0Z"/></svg>' +
    '<div class="large pied-g"><div class="pied-a"><p class="sur">' + e(metier) + '</p><p class="pied-grand">Votre site peut avoir <em>autant de pages</em> que vous voulez.</p>' + indice('pied-indice') + '</div>' +
    '<div class="pied-b"><ul class="pages-liste">' + PAGES.map(function (p) { return '<li><a href="#' + p.id + '">' + e(p.mot) + '</a></li>'; }).join('') +
    plus.map(function (t) { return '<li class="plus">+ ' + e(t) + '</li>'; }).join('') + '</ul>' +
    '<p class="pied-nom"><b>' + e(nom) + '</b> ' + e(metierVille) + (F.cp ? ' (' + e(F.cp) + ')' : '') + (telTxt ? ', ' + e(telTxt) : '') + (F.siret ? ', SIRET ' + e(F.siret) : '') + '</p>' +
    '<p class="pied-avert">' + e(avert) + '</p>' +
    (listeCredits.length ? '<p class="credits">Photos d’illustration' + (photosPro.length ? ' (sauf celles du lieu)' : '') + ', à remplacer par les vôtres : Pexels (' + e(listeCredits.join(', ')) + ').</p>' : '') + '</div></div>' +
    '<div class="pied-bas large">' + KZ('kzp') + '<span>Site imaginé par Kazura, créateur de sites pour les indépendants</span></div></footer>' +
    '<p class="apercu bas"><span>Cette maquette vous plaît ? Répondez simplement au message.</span>' + KZ('kz') + '</p>');
  document.title = nom + ', ' + metier.charAt(0).toLowerCase() + metier.slice(1) + (aVille ? ' ' + aVille : '');

  /* ================= le mouvement ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
  var vw = window.innerWidth, vh = window.innerHeight;

  /* les respirations : une animation par élément, toutes calées sur la même horloge (startTime = T0) */
  var souffles = [];
  function kf(amp, el) {
    var cls = el.classList;
    if (cls.contains('respire-lum')) return [{ opacity: 0.05, easing: SIN }, { opacity: 0.16, offset: 0.4, easing: SIN }, { opacity: 0.05 }];
    if (cls.contains('respire-clair')) return [{ opacity: 0.5, easing: SIN }, { opacity: 1, offset: 0.4, easing: SIN }, { opacity: 0.5 }];
    if (cls.contains('respire-houle')) return [{ transform: 'translate3d(0,0,0)', easing: SIN }, { transform: 'translate3d(0,-4.5vh,0)', offset: 0.4, easing: SIN }, { transform: 'translate3d(0,0,0)' }];
    if (cls.contains('respire-sol')) return [{ transform: 'translateY(0) scaleY(1)', easing: SIN }, { transform: 'translateY(-10px) scaleY(1.12)', offset: 0.4, easing: SIN }, { transform: 'translateY(0) scaleY(1)' }];
    var a = 0.045 * amp;
    return [{ transform: 'scale(' + (1 - a) + ')', easing: SIN }, { transform: 'scale(' + (1 + a * 0.6) + ')', offset: 0.4, easing: SIN }, { transform: 'scale(' + (1 - a) + ')' }];
  }
  function brancher(el) {
    if (calme || !el.animate || el.__souffle) return;
    var amp = +el.getAttribute('data-amp') || 1, dec = +el.getAttribute('data-decal') || 0;
    var a = el.animate(kf(amp, el), { duration: CYC, iterations: Infinity });
    a.__dec = dec * CYC; a.startTime = T0 + a.__dec; el.__souffle = a; souffles.push(a);
    a.pause();
  }
  function caler() { souffles.forEach(function (a) { if (a.playState !== 'paused') a.startTime = T0 + a.__dec; }); }
  $$('.respire, .respire-lum, .respire-sol, .respire-clair, .respire-houle, .couv-g').forEach(function (el) { if (el.classList.contains('couv-g')) el.setAttribute('data-amp', '1.3'); brancher(el); });
  /* hors de l'écran : en pause ; de retour : recalée sur l'horloge */
  var vigieSouffle = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { var a = x.target.__souffle; if (!a) return; if (x.isIntersecting) { a.play(); a.startTime = T0 + a.__dec; } else a.pause(); });
  }, { rootMargin: '80px' }) : null;
  souffles.length && $$('.respire, .respire-lum, .respire-sol, .respire-clair, .respire-houle, .couv-g').forEach(function (el) { if (el.__souffle) { if (vigieSouffle) vigieSouffle.observe(el); else el.__souffle.play(); } });

  /* les mots du souffle (« inspirez… », « soufflez… ») : changés deux fois par cycle, jamais à chaque image */
  var cues = $$('[data-cue]'), cueEtat = '';
  function cue() {
    var ph = phase()[0];
    if (ph === cueEtat) return;
    cueEtat = ph;
    cues.forEach(function (c) { c.textContent = ph === 'in' ? 'inspirez…' : 'soufflez…'; });
    $$('.indice, .t-souffle, .h-houle').forEach(function (i) { i.classList.toggle('ph-in', ph === 'in'); i.classList.toggle('ph-out', ph !== 'in'); });
  }

  /* les titres montent mot par mot */
  function motSpan(n) { var m = document.createElement('span'); m.className = 'm'; var s = document.createElement('span'); s.appendChild(n); m.appendChild(s); return m; }
  $$('.mots').forEach(function (el) {
    var parts = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (n) {
      if (n.nodeType === 3) n.textContent.split(/([ \n\t]+)/).forEach(function (w) { parts.push(/^[ \n\t]+$/.test(w) || !w ? document.createTextNode(w) : motSpan(document.createTextNode(w))); });
      else parts.push(n);
    });
    el.textContent = '';
    parts.forEach(function (p) { el.appendChild(p); });
    $$('.m > span', el).forEach(function (s, i) { s.style.transitionDelay = (i * 0.06) + 's'; });
  });

  /* ce qui arrive avec le défilement : une seule vigie */
  var vigie = null;
  function observer() {
    var els = $$('.page.active .monte, .page.active .mots, .page.active .pf, .page.active .tp, .page.active .suite, .page.active .gu, .page.active .lg, .page.active .tg, .page.active .ig, .page.active .qq, .page.active .ou-communes li, .page.active .mo, .pied .pied-grand');
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('vu'); }); return; }
    if (!vigie) vigie = new IntersectionObserver(function (es) {
      es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('vu'); vigie.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { if (!el.classList.contains('vu')) vigie.observe(el); });
  }

  /* le cairn : quand il arrive à l'écran, les galets se posent un à un, du plus gros au plus petit ;
     quand on remonte au-dessus, ils se retirent sans bruit, pour se reposer la fois d'après (plus de défilement dans le vide) */
  (function () {
    var tas = $('#cairn-tas'); if (!tas) return;
    var cgs = $$('.cg', tas), fond = $('#cairn-fond');
    if (calme || !('IntersectionObserver' in window)) { cgs.forEach(function (c) { c.classList.add('pose'); }); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (x) {
        if (x.isIntersecting) cgs.forEach(function (c) { c.classList.add('pose'); });
        else if (x.boundingClientRect.top > innerHeight * .5) cgs.forEach(function (c) { c.classList.remove('pose'); });
      });
    }, { rootMargin: '0px 0px -12% 0px' }).observe(fond);
  })();

  /* la scène de la séance : le moment au milieu de l'écran règle la scène (mains, couverture, lumière) */
  var cadre = $('#sc-cadre');
  var vigieMoments = ('IntersectionObserver' in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { var m = x.target.getAttribute('data-m'); cadre.setAttribute('data-m', m); $$('.mo').forEach(function (o) { o.classList.toggle('ici-m', o === x.target); }); var nb = $('.sc-n b', cadre); if (nb) nb.textContent = +m + 1; } });
  }, { rootMargin: '-45% 0px -45% 0px' }) : null;
  $$('.mo').forEach(function (o) { if (vigieMoments) vigieMoments.observe(o); else o.classList.add('ici-m'); });

  /* le titre : la plus grande taille qui laisse chaque mot entier sur sa ligne */
  function ajuster() {
    var h1 = $('#h-nom'); if (!h1 || !h1.offsetParent) return;
    var box = h1.parentNode.clientWidth;
    h1.style.fontSize = '100px';
    var large = 0; $$('.hw', h1).forEach(function (w) { large = Math.max(large, w.offsetWidth); });
    var lignes = 1;
    var cap = Math.min(vh * (vw > 900 ? (dispo === 'c' ? 0.135 : 0.15) : 0.11), vw > 900 ? 150 : 84);
    var taille = Math.max(34, Math.min(cap, Math.floor(100 * box / (large || 1) * 0.98)));
    h1.style.fontSize = taille + 'px';
    if (h1.offsetHeight > taille * 2.6 && taille > 40) h1.style.fontSize = Math.floor(taille * 0.8) + 'px';
    void lignes;
  }

  var active = 'arriver';
  function montrerPage(id) {
    active = id;
    $$('.page').forEach(function (p) { p.classList.toggle('active', p.dataset.page === id); });
    $$('a[data-lien]').forEach(function (l) { if (l.dataset.lien === id) l.setAttribute('aria-current', 'page'); else l.removeAttribute('aria-current'); });
    var P = PAGES[ids.indexOf(id)];
    document.body.className = 'sur-' + id + ' fond-' + P.t;
    document.title = (id === 'arriver' ? '' : P.mot + ' : ') + nom + ', ' + metier.charAt(0).toLowerCase() + metier.slice(1) + (aVille ? ' ' + aVille : '');
    enHaut(); ajuster(); if (lenis) lenis.resize(); observer();
    if (id === 'revenir') ecrire();
  }
  var ids = PAGES.map(function (p) { return p.id; });

  /* ---------------- le passage de page : un souffle (inspirer 0,8 s, souffler 1,2 s : le rapport 4 / 6) ---------------- */
  var passage = $('#passage'), paV = $('#pa-vague'), enPassage = false, dernierClic = null;
  /* 10/12 : au téléphone, la vague du changement de page passe en 1,1 s au lieu de 1,9 s */
  function kTel() { return window.matchMedia && window.matchMedia('(max-width: 700px)').matches ? 0.6 : 1; }
  function aller(id, ancre) {
    if (ids.indexOf(id) < 0) id = 'arriver';
    var P = PAGES[ids.indexOf(id)];
    var fini = function () { if (ancre) { var a = document.getElementById(ancre); if (a) setTimeout(function () { if (lenis) lenis.scrollTo(a, { offset: -90, duration: 1.4 }); else a.scrollIntoView(); }, 60); } };
    if (calme || enPassage || !paV.animate) { montrerPage(id); fini(); return; }
    enPassage = true; if (lenis) lenis.stop();
    passage.className = 'passage actif t-' + P.t;
    paV.style.setProperty('--vh', innerHeight + 'px');
    var h = paV.offsetHeight, W = (h - innerHeight) / 2;
    /* elle monte du bas (0,8 s, l'inspiration), couvre tout, la page change dessous, puis elle sort par le haut (1,1 s, l'expiration) */
    var a1 = paV.animate([{ transform: 'translate3d(0,' + innerHeight + 'px,0)' }, { transform: 'translate3d(0,' + (-W) + 'px,0)' }], { duration: 800 * kTel(), easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
    a1.onfinish = function () {
      montrerPage(id);
      setTimeout(function () {
        var a2 = paV.animate([{ transform: 'translate3d(0,' + (-W) + 'px,0)' }, { transform: 'translate3d(0,' + (-h) + 'px,0)' }], { duration: 1100 * kTel(), easing: 'cubic-bezier(.55,0,.35,1)', fill: 'forwards' });
        a2.onfinish = function () { passage.className = 'passage'; paV.getAnimations().forEach(function (a) { a.cancel(); }); enPassage = false; if (lenis) lenis.start(); fini(); };
      }, 90);
    };
  }
  function lireHash() { var h = decodeURIComponent((location.hash || '#arriver').slice(1)).split('?')[0]; return h; }
  function cible(h) { if (ids.indexOf(h) >= 0) return [h, null]; if (h === 'minute') return ['se-poser', 'minute']; if (h === 'cairn' || h === 'gue') return ['arriver', h]; if (h === 'zones') return ['relacher', 'zones']; if (h === 'demande') return ['revenir', 'demande']; return ['arriver', null]; }
  window.addEventListener('hashchange', function () { var c = cible(lireHash()); fermerMenu(); if (c[0] === active && c[1]) { var a = document.getElementById(c[1]); if (a && lenis) lenis.scrollTo(a, { offset: -90, duration: 1.4 }); else if (a) a.scrollIntoView(); return; } aller(c[0], c[1]); });
  document.addEventListener('pointerdown', function (ev) { dernierClic = [ev.clientX, ev.clientY]; }, true);
  document.addEventListener('keydown', function () { dernierClic = null; }, true);
  document.addEventListener('click', function (ev) {
    var l = ev.target.closest ? ev.target.closest('a[href^="#"]') : null;
    if (!l) return;
    if (l.getAttribute('data-premier')) { choisir('premier', 'Mon premier rendez-vous'); }
    var h = l.getAttribute('href').slice(1);
    if (h === active || (h === lireHash() && cible(h)[0] === active)) { ev.preventDefault(); fermerMenu(); var c = cible(h); if (c[1]) { var a = document.getElementById(c[1]); if (lenis) lenis.scrollTo(a, { offset: -90, duration: 1.4 }); else a.scrollIntoView(); } else if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); }
  });
  var menu = $('#menu'), bMenu = $('#bt-menu');
  function fermerMenu() { if (!menu.classList.contains('ouvert')) return; menu.classList.remove('ouvert'); menu.setAttribute('aria-hidden', 'true'); bMenu.setAttribute('aria-expanded', 'false'); if (lenis && !enPassage) lenis.start(); }
  bMenu.addEventListener('click', function () { menu.classList.add('ouvert'); menu.setAttribute('aria-hidden', 'false'); bMenu.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); });
  $('#fermer-menu').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* ---------------- la minute de respiration ---------------- */
  var mn = { go: $('#mn-go'), stop: $('#mn-stop'), cercle: $('#mn-cercle'), dit: $('#mn-dit'), compte: $('#mn-compte b'), a1: $('#mn-a1'), fin: $('#mn-fin'), scene: $('#mn-scene'), t: 0, on: false, anim: null, ring: null, n: -1, ph: '' };
  function minuteTic() {
    if (!mn.on) return;
    var t = maintenant() - mn.t;
    if (t >= CYC * 6) { minuteFin(true); return; }
    var n = Math.floor(t / CYC), r = t % CYC, ph = r < INS ? 'in' : 'out';
    if (n !== mn.n || ph !== mn.ph) {
      mn.n = n; mn.ph = ph;
      var mots = MINUTE_MOTS[n];
      mn.dit.innerHTML = fr('<b>' + (ph === 'in' ? 'Inspirez' : 'Soufflez') + '</b><span>' + e(mots[ph === 'in' ? 0 : 1]) + '</span>');
      mn.compte.textContent = n + 1;
      mn.scene.className = 'mn-scene on ph-' + ph;
    }
  }
  function minuteGo() {
    if (mn.on) return;
    mn.on = true; mn.n = -1; mn.ph = '';
    mn.t = maintenant(); T0 = mn.t; caler(); cueEtat = ''; /* tout le site se cale sur votre premier souffle */
    mn.go.hidden = true; mn.stop.hidden = false; mn.fin.hidden = true;
    if (mn.anim) mn.anim.cancel(); if (mn.ring) mn.ring.cancel();
    if (mn.cercle.animate) {
      mn.anim = mn.cercle.animate([{ transform: 'scale(.5)', easing: SIN }, { transform: 'scale(1)', offset: 0.4, easing: SIN }, { transform: 'scale(.5)' }], { duration: CYC, iterations: 6, fill: 'forwards' });
      mn.ring = mn.a1.animate([{ strokeDashoffset: 553 }, { strokeDashoffset: 0 }], { duration: CYC * 6, fill: 'forwards' });
    }
    minuteTic();
  }
  function minuteFin(complet) {
    mn.on = false; mn.go.hidden = false; mn.stop.hidden = true;
    mn.go.textContent = complet ? 'Encore une minute' : 'Reprendre la minute';
    mn.scene.className = 'mn-scene' + (complet ? ' fini' : '');
    if (!complet) { if (mn.anim) mn.anim.cancel(); if (mn.ring) mn.ring.cancel(); }
    mn.dit.innerHTML = fr(complet ? '<b>Bravo.</b><span>Six souffles, une minute.</span>' : '<b>Pause.</b><span>Reprenez quand vous voulez.</span>');
    if (complet) { mn.fin.hidden = false; mn.compte.textContent = '6'; }
  }
  mn.go.addEventListener('click', minuteGo);
  mn.stop.addEventListener('click', function () { minuteFin(false); });

  /* ---------------- « Où ça tire ? » ---------------- */
  var zones = [];
  $$('.zb').forEach(function (b) {
    b.addEventListener('click', function () {
      var z = b.getAttribute('data-zone'), on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      var lib = $('.zb-mot', b).textContent.toLowerCase();
      if (on) zones.push(lib); else zones = zones.filter(function (x) { return x !== lib; });
      $('#zo-liste').textContent = zones.length ? fr('Noté : ' + zones.join(', ') + '. Ça part avec votre demande.') : fr('Rien de posé pour l’instant.');
      ecrire();
    });
  });

  /* ---------------- la question qui s'ouvre comme on souffle ---------------- */
  $$('.qq-b').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', o ? 'true' : 'false'); b.parentNode.classList.toggle('ouvert', o);
      if (lenis) setTimeout(function () { lenis.resize(); }, 650);
    });
  });

  /* ---------------- la demande : le message s'écrit à mesure ---------------- */
  var etat = { quoi: T.demande[0], quand: QUAND[0], premier: 'Mon premier rendez-vous' };
  function choisir(c, v) {
    etat[c] = v;
    $$('.cx[data-c="' + c + '"] .cx-b').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); });
    ecrire();
  }
  $$('.cx-b').forEach(function (b) { b.addEventListener('click', function () { choisir(b.parentNode.getAttribute('data-c'), b.getAttribute('data-v')); }); });
  ['#de-prenom', '#de-mot'].forEach(function (s) { var i = $(s); if (i) i.addEventListener('input', ecrire); });
  var bulle = $('#de-bulle');
  function message() {
    var p = ($('#de-prenom') || {}).value || '', m = ($('#de-mot') || {}).value || '';
    var q = etat.quoi, quoi;
    if (/question/i.test(q)) quoi = 'j’aurais une question avant de prendre rendez-vous';
    else if (/bon cadeau/i.test(q)) quoi = 'je souhaiterais offrir un bon cadeau';
    else if (/échange/i.test(q)) quoi = 'je souhaiterais un premier échange';
    else quoi = 'je souhaiterais prendre rendez-vous pour ' + q.charAt(0).toLowerCase() + q.slice(1);
    var t = 'Bonjour' + (qui ? ' ' + qui : '') + ', ' + quoi + ', ' + (etat.quand === 'Peu importe' ? 'le moment vous convenant le mieux' : 'plutôt ' + etat.quand.charAt(0).toLowerCase() + etat.quand.slice(1)) + '. ';
    t += /premier/i.test(etat.premier) ? 'Ce serait mon premier rendez-vous. ' : 'Ce ne serait pas mon premier rendez-vous. ';
    if (zones.length) t += 'En ce moment, ça tire surtout : ' + zones.join(', ') + '. ';
    if (m.trim()) t += m.trim() + (/[.!?]$/.test(m.trim()) ? ' ' : '. ');
    t += 'Merci' + (p.trim() ? ', ' + p.trim() : '') + '.';
    return fr(t);
  }
  function ecrire() {
    var t = message(), el = $('#de-texte'); if (!el) return;
    el.textContent = t;
    var s = $('#de-sms'), ml = $('#de-mail');
    if (s) s.href = 'sms:' + intl + '?&body=' + encodeURIComponent(t);
    if (ml) ml.href = 'mailto:' + mail + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(t);
    var dd = $('#de-dans'); if (dd && dd.animate && !calme) dd.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: 0.4 }, { transform: 'scale(1)' }], { duration: 900, easing: SIN });
  }
  var cp = $('#de-copier');
  if (cp) cp.addEventListener('click', function () { try { navigator.clipboard.writeText(message()); cp.textContent = 'Copié !'; } catch (x) { cp.textContent = 'Sélectionnez le texte'; } });

  /* ---------------- l'ouverture (07/12, remplace le volet Bonjour) : une inspiration ----------------
     Le chargement est une inspiration : au milieu de la page, la forme de l'accueil (la photo dans son galet, sa feuille ou
     sa vague) se gonfle lentement, le nom monte mot à mot et le petit galet « inspirez… » se remplit au rythme du
     chargement (sa barre est la barre de progression). Quand les polices et la photo sont prêtes (1,4 s au moins, 2,5 s
     au plus), on souffle : la forme se pose à sa place exacte dans l'accueil, le nom et le galet glissent à la leur, la
     page apparaît autour, et l'horloge du site repart sur ce souffle (« soufflez… »). Rien ne saute.
     ?ouverture=x fige le chargement (0 à 1, pour les captures) ; window.OUVERTURE.debut marque le départ de la transition. */
  function e3(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function e4(t) { return t < .5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2; }
  function sortie(t) { return 1 - Math.pow(1 - t, 3); }
  function sinus(t) { return .5 - .5 * Math.cos(Math.PI * t); }
  function chargerPolices(els) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all(els.filter(Boolean).map(function (el) {
      var c = getComputedStyle(el);
      return document.fonts.load(c.fontStyle + ' ' + c.fontWeight + ' 40px ' + c.fontFamily, el.textContent || 'a').catch(function () {});
    })).then(function () { return document.fonts.ready; });
  }
  function attendre(imgs, max, els) {
    var l = [chargerPolices(els || [])];
    imgs.forEach(function (im) {
      try { im.loading = 'eager'; } catch (x) {}
      l.push(im.decode ? im.decode().catch(function () {}) : new Promise(function (ok) { if (im.complete) ok(); else { im.onload = im.onerror = ok; } }));
    });
    return Promise.race([Promise.all(l), new Promise(function (ok) { setTimeout(ok, max); })]);
  }
  function echelle(el) { var m = /matrix\(([^,]+),/.exec(getComputedStyle(el).transform || ''); return m ? parseFloat(m[1]) || 1 : 1; }
  /* la page ouverte : les mots du titre montent, ce qui est à l'écran apparaît */
  function ouvert() {
    if (H.classList.contains('ouvert')) return;
    H.classList.add('ouvert');
    observer();
  }
  function inspiration() {
    var TEL_O = window.matchMedia && window.matchMedia('(max-width: 700px)').matches;
    var T_MIN = TEL_O ? 900 : 1400, T_MAX = TEL_O ? 1800 : 2500, T_TR = TEL_O ? 800 : 1250;
    var m = /[?&]ouverture=([\d.]+)/.exec(Q), fige = m ? Math.min(1, parseFloat(m[1])) : null;
    if (lenis) lenis.stop();
    var h1 = $('#h-nom'), fig = $('.h-pf'), pfS = fig && $('.pf-souffle', fig), pfF2 = pfS && $('.pf-f2', pfS), ind = $('.page.active .h-indice');
    var ouv = document.createElement('div');
    ouv.className = 'ouv'; ouv.id = 'ouv'; ouv.setAttribute('aria-hidden', 'true');
    ouv.innerHTML = '<div class="ouv-fond"></div><div class="ouv-forme">' + (pfS ? pfS.innerHTML : '') + '</div><div class="ouv-txt"><p class="ouv-nom"></p></div>';
    document.body.appendChild(ouv);
    var fond = $('.ouv-fond', ouv), txt = $('.ouv-txt', ouv), nomEl = $('.ouv-nom', ouv), vol = $('.ouv-forme', ouv), volF2 = $('.pf-f2', vol);
    if (!pfS) vol.style.display = 'none';
    var indV = null, indMot = null, indBarre = null, indForme = null;
    if (ind) {
      indV = ind.cloneNode(true); indV.classList.remove('monte', 'vu', 'ph-in', 'ph-out'); indV.classList.add('ouv-ind'); indV.removeAttribute('aria-live');
      indMot = $('.in-mot', indV); if (indMot) { indMot.removeAttribute('data-cue'); indMot.textContent = 'inspirez…'; }
      indBarre = $('.in-barre i', indV); indForme = $('.in-forme', indV);
      txt.appendChild(indV);
    }
    var imgs = $$('img', fig || document.createElement('i')).concat($$('img', vol));
    var mots = [], boites = [], A = [], B = [], IA = null, IB = null, D = null, C = null, posee = true;
    var pretes = false, aff = 0, construit = false, dessus = false, cote = '';
    function construire() {
      if (construit) return; construit = true;
      try { ajuster(); } catch (x) {}
      var cs = getComputedStyle(h1);
      ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'fontVariationSettings'].forEach(function (k) { nomEl.style[k] = cs[k]; });
      var lignes = [], haut = null;
      $$('.hw', h1).forEach(function (c) { var r = c.getBoundingClientRect(); if (haut === null || Math.abs(r.top - haut) > 4) { lignes.push([]); haut = r.top; } lignes[lignes.length - 1].push(c); });
      nomEl.innerHTML = lignes.map(function (l) { return '<span class="ln">' + l.map(function (c) { return '<span class="hw"><span>' + c.firstElementChild.innerHTML + '</span></span>'; }).join(' ') + '</span>'; }).join('');
      boites = $$('.hw', nomEl); mots = $$('.hw > span', nomEl);
      var rb = h1.getBoundingClientRect(), rc = fig ? fig.getBoundingClientRect() : rb;
      dessus = rb.top + rb.height / 2 < rc.top + rc.height / 2;
      cote = !!fig && innerWidth > 900 && (rb.right <= rc.left + 30 || rb.left >= rc.right - 30) ? (rb.left < rc.left ? 'g' : 'd') : '';
      txt.classList.toggle('centre', !cote);
      placer();
    }
    // la composition : la forme et le nom côte à côte (ordinateur) ou l'un sur l'autre (téléphone), comme dans l'accueil
    function placer() {
      var vw = innerWidth, vh = innerHeight;
      var tw = construit ? txt.offsetWidth : 0, th = construit ? txt.offsetHeight : 140;
      var w = cote ? Math.min(vh * .56, vw * .32, 540) : Math.min(vw * .66, vh - th - 110, 360);
      w = Math.max(140, Math.round(w));
      if (cote) {
        var gx = Math.round(Math.max(40, vw * .045)), x0 = Math.round((vw - (tw + gx + w)) / 2);
        D = { x: cote === 'g' ? x0 + tw + gx : x0, y: Math.round((vh - w) / 2), w: w };
        txt.style.left = (cote === 'g' ? x0 : x0 + w + gx) + 'px'; txt.style.top = Math.round((vh - th) / 2) + 'px';
      } else {
        var g = Math.round(Math.max(18, vh * .03)), y0 = Math.round((vh - (w + g + th)) / 2);
        D = { x: Math.round((vw - w) / 2), y: dessus ? y0 + th + g : y0, w: w };
        txt.style.left = Math.round(Math.max(12, (vw - tw) / 2)) + 'px'; txt.style.top = (dessus ? y0 : y0 + w + g) + 'px';
      }
    }
    function poser(x, y, w, s) { vol.style.left = x.toFixed(1) + 'px'; vol.style.top = y.toFixed(1) + 'px'; vol.style.width = vol.style.height = w.toFixed(1) + 'px'; vol.style.transform = 'scale(' + s.toFixed(4) + ')'; }
    // une image du chargement (p de 0 à 1) : une seule inspiration
    function charge(p) {
      var c = pretes ? p : Math.min(p, .86);
      aff = fige != null ? c : aff + (c - aff) * .12;
      var insp = sinus(borne(aff, 0, 1));
      poser(D.x, D.y, D.w, .58 + .42 * insp);
      vol.style.opacity = sortie(borne(p / .3, 0, 1)).toFixed(3);
      if (volF2) volF2.style.opacity = (.5 + .5 * insp).toFixed(3);
      if (!construit) return;
      txt.style.opacity = 1;
      var n = mots.length;
      mots.forEach(function (sp, i) { var u = sortie(borne((p - .18 - i / Math.max(1, n) * .3) / .5, 0, 1)); sp.style.transform = 'translate3d(0,' + (130 * (1 - u)).toFixed(2) + '%,0)'; });
      if (indV) {
        var ui = sortie(borne((p - .1) / .4, 0, 1));
        indV.style.opacity = ui.toFixed(3); indV.style.transform = 'translate3d(0,' + (16 * (1 - ui)).toFixed(1) + 'px,0)';
        if (indBarre) indBarre.style.transform = 'scaleX(' + insp.toFixed(4) + ')';
        if (indForme) indForme.style.transform = 'scale(' + (.86 + .18 * insp).toFixed(4) + ')';
      }
    }
    var anciens = [];
    function sans(el) { if (el) { anciens.push([el, el.style.transition]); el.style.transition = 'none'; } }
    function cibleVivante() { // le cadre de la forme de l'accueil, avec son souffle du moment
      var r = fig.getBoundingClientRect(), s = echelle(pfS), w = r.width * s;
      return { x: r.left + r.width / 2 - w / 2, y: r.top + r.height / 2 - w / 2, w: w };
    }
    function revelerAutour() {
      $$('.hw > span', h1).forEach(sans);
      if (fig) { sans(fig); fig.classList.add('vu'); fig.style.visibility = 'hidden'; }
      if (ind) { sans(ind); ind.classList.add('vu'); ind.style.visibility = 'hidden'; }
      // l'horloge du site : on souffle maintenant
      T0 = maintenant() - INS; caler(); cue();
      ouvert();
    }
    function mesurerTransition() {
      mots.forEach(function (sp) { sp.style.transform = 'none'; });
      A = boites.map(function (b) { return b.getBoundingClientRect(); });
      B = $$('.hw', h1).map(function (b) { return b.getBoundingClientRect(); });
      if (indV) {
        indV.style.opacity = 1; indV.style.transform = 'none';
        if (indMot) indMot.textContent = 'soufflez…';
        if (indBarre) indBarre.style.transform = 'scaleX(1)';
        IA = indV.getBoundingClientRect(); IB = ind.getBoundingClientRect();
      }
      vol.style.opacity = 1;
      if (fig) { var r = fig.getBoundingClientRect(); posee = r.width > 0 && r.top < innerHeight - 90; }
    }
    function transition(k) {
      boites.forEach(function (b, i) {
        var u = e4(borne((k - .04 - i * .03) / .8, 0, 1));
        b.style.transform = 'translate3d(' + ((B[i].left - A[i].left) * u).toFixed(2) + 'px,' + ((B[i].top - A[i].top) * u).toFixed(2) + 'px,0)';
      });
      if (indV) {
        var ui = e4(borne((k - .1) / .8, 0, 1));
        indV.style.transform = 'translate3d(' + ((IB.left - IA.left) * ui).toFixed(2) + 'px,' + ((IB.top - IA.top) * ui).toFixed(2) + 'px,0)';
        if (indForme) indForme.style.transform = 'scale(' + (1.04 - .04 * ui).toFixed(4) + ')';
      }
      if (fig) {
        var u = e4(borne(k / .92, 0, 1));
        if (posee) {
          C = cibleVivante();
          poser(D.x + (C.x - D.x) * u, D.y + (C.y - D.y) * u, D.w + (C.w - D.w) * u, 1);
          if (volF2 && pfF2) volF2.style.opacity = getComputedStyle(pfF2).opacity;
        } else { vol.style.transform = 'translate3d(0,' + ((innerHeight - D.y + 30) * u).toFixed(1) + 'px,0)'; }
      }
      fond.style.opacity = (1 - e3(borne((k - .22) / .6, 0, 1))).toFixed(3);
    }
    function finir() {
      if (fig) fig.style.visibility = '';
      if (ind) ind.style.visibility = '';
      H.classList.remove('ouverture'); ouv.parentNode.removeChild(ouv);
      requestAnimationFrame(function () { requestAnimationFrame(function () { anciens.forEach(function (x) { x[0].style.transition = x[1]; }); }); });
      if (lenis) { lenis.start(); lenis.resize(); }
    }
    var ELS = [h1, indMot];
    chargerPolices(ELS).then(construire);
    setTimeout(construire, 900);
    placer(); charge(0);
    attendre(imgs, T_MAX, ELS).then(function () { pretes = true; });
    if (fige != null) {
      attendre(imgs, T_MAX, ELS).then(function () { setTimeout(function () { construire(); placer(); pretes = true; charge(fige); }, 150); });
      return;
    }
    var t0 = performance.now(), tOuv = null;
    (function image(now) {
      var t = now - t0;
      if (tOuv == null) {
        charge(borne(t / T_MIN, 0, 1));
        if ((pretes && t >= T_MIN && construit && aff > .97) || t >= T_MAX) {
          construire(); revelerAutour(); mesurerTransition(); tOuv = now; window.OUVERTURE = { debut: tOuv };
        }
        requestAnimationFrame(image); return;
      }
      var k = borne((now - tOuv) / T_TR, 0, 1);
      transition(k);
      if (k < 1) requestAnimationFrame(image); else finir();
    })(t0);
    window.addEventListener('resize', function () { if (H.classList.contains('ouverture') && tOuv == null) placer(); });
  }
  var c0 = cible(lireHash());
  montrerPage(c0[0]);
  if (c0[1]) setTimeout(function () { var a = document.getElementById(c0[1]); if (a) { if (lenis) lenis.scrollTo(a, { offset: -90, immediate: true }); else a.scrollIntoView(); } }, 200);
  if (H.classList.contains('bonjour-actif')) { H.classList.remove('bonjour-actif'); H.classList.add('ouverture'); } // pages générées avant le 07/12
  if (H.classList.contains('ouverture') && !calme && active === 'arriver' && !c0[1] && $('#h-nom')) inspiration();
  else { H.classList.remove('ouverture'); requestAnimationFrame(function () { requestAnimationFrame(ouvert); }); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ajuster(); if (lenis) lenis.resize(); });

  /* ---------------- une seule boucle : Lenis, les mots du souffle, la minute ---------------- */
  function boucle(t) {
    if (lenis) lenis.raf(t);
    cue(); minuteTic();
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);
  var tRes = 0;
  window.addEventListener('resize', function () { clearTimeout(tRes); tRes = setTimeout(function () { vw = window.innerWidth; vh = window.innerHeight; ajuster(); if (lenis) lenis.resize(); }, 150); });
  /* l'en-tête se resserre quand on descend (classe posée au changement, rien n'est écrit à chaque image) */
  var serre = false;
  function surDefil() { var s = window.scrollY > 40; if (s !== serre) { serre = s; H.classList.toggle('defile', s); } }
  if (lenis) lenis.on('scroll', surDefil); else window.addEventListener('scroll', surDefil, { passive: true });
  if (/[?&]essai/.test(Q)) window.__souffle = { phase: phase, souffles: souffles, pratique: pratique, palette: palette, polices: polices, dispo: dispo, forme: forme };
  }
})();
