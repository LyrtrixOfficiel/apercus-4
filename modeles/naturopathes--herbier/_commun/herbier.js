/* Famille « naturopathes, DA L'herbier » (09/12/2026). Écrit toute la maquette à partir de window.FICHE (voir
   _outils/generer.py) et des textes de herbier-textes.js. Le beau livre de plantes revu au présent : brins posés dans
   leurs planches, étiquettes d'apothicaire qui s'impriment, pages qui se composent ligne à ligne, feuillet qui tourne.
   Trois moments utiles : la cure de saison (la date réelle choisit la saison), l'herbier à feuilleter, le questionnaire
   de vitalité qui compose la demande (SMS ou mail depuis le téléphone du visiteur). Aucun diagnostic.
   Ne lit jamais la préférence système de mouvement réduit : ?calme=1 coupe le mouvement, ?sansbonjour saute l'ouverture.
   Essais : ?palette=sauge|ocre|bordeaux|encre|bouteille  ?polices=garamond|caslon|fell|journal  ?dispo=a|b|c
            ?date=2027-05-01  ?ouverture=0.5 (fige l'ouverture : 0 à 1 le chargement, 1 à 2 la transition) */
(function () {
  'use strict';
  var F = window.FICHE || {}, TX = window.HERBIER_TEXTES, CAT = window.HERBIER_PHOTOS || {}, H = document.documentElement, Q = location.search;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fr(t) { return String(t).replace(/'/g, '’').replace(/ ([?!:;»])/g, ' $1').replace(/« /g, '« '); }
  function ef(t) { return fr(e(t).replace(/&#39;/g, '’')); }
  function borne(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function ici(t) { return '<span class="ici">' + t + '</span>'; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
  function min1(s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : ''; }
  var calme = H.classList.contains('calme');

  (function () {
    var m = /[?&]palette=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-palette', m[1]);
    m = /[?&]polices=([a-z]+)/.exec(Q); if (m) H.setAttribute('data-polices', m[1]);
    m = /[?&]dispo=([abc])/.exec(Q); if (m) H.className = H.className.replace(/\bdisp-[abc]\b/, '') + ' disp-' + m[1];
  })();
  var DISPO = (/\bdisp-([abc])\b/.exec(H.className) || [0, 'a'])[1];
  function fnv(s) { var h = 0x811c9dc5; s = unescape(encodeURIComponent(s)); for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
  var GRAINE = fnv(F.slug || F.dossier || F.nom || 'x');

  /* ---------------- la fiche ---------------- */
  var nom = (F.nom || F.personne || 'Votre cabinet').trim();
  var personne = (F.personne || '').trim();
  var prenom = (F.prenom || (personne.split(/\s+/)[0]) || '').trim();
  var ville = (F.ville || '').trim();
  var aVille = !ville ? '' : /^Le /.test(ville) ? 'au ' + ville.slice(3) : /^Les /.test(ville) ? 'aux ' + ville.slice(4) : 'à ' + ville;
  var metier = (function () {
    var a = /^(.+?) (?:à|au|aux) /.exec(F.accroche || '');
    var m = a && a[1].length < 60 ? a[1] : (F.metier || 'Naturopathe');
    return cap(m.trim());
  })();
  var PRA = F.pratique && TX.pratiques[F.pratique] ? F.pratique : 'naturo';
  var PR = TX.pratiques[PRA];
  var chiffres = function (s) { return String(s || '').replace(/\D/g, ''); };
  var tel = F.mobile || F.tel || F.fixe || '';
  var telN = chiffres(tel); if (/^33/.test(telN)) telN = '0' + telN.slice(2);
  var telLien = tel ? (F.telLien || ('tel:+33' + telN.slice(1))) : '';
  var portable = /^0[67]\d{8}$/.test(telN);
  var mail = F.mail || '';
  var rdvTxt = F.rdv || 'Sur rendez-vous';
  var lisible = function (x) { return typeof x === 'string' ? x : x && (x.texte || x.titre || '') || ''; };
  var citation = lisible((F.approche || [])[0]) || F.description || F.conviction || '';
  var apropos = (F.apropos || []).map(lisible).filter(Boolean);
  var tarifs = (F.tarifs || []).filter(function (t) { return t && (t.titre || t.prix); });
  var communes = (F.communes || []).filter(Boolean);
  var PERSO = (F.photos || []).slice();
  var SPEC_CLES = (F.specialites || []).filter(function (k) { return TX.specialites[k]; });
  if (!SPEC_CLES.length) SPEC_CLES = PR.defaut.slice();
  var MOTS_NOM = nom.split(/\s+/).filter(Boolean).reduce(function (r, m) { if (r.length && /^[-:;,.!?\/|&’']+$/.test(m)) r[r.length - 1] += ' ' + m; else r.push(m); return r; }, []);

  /* le nom en logotype : le dernier mot en italique, la taille tirée de sa longueur */
  function nomCompose(lettres) {
    var n = MOTS_NOM.length, idx = 0;
    return MOTS_NOM.map(function (m, i) {
      var it = n > 1 && i === n - 1;
      var corps = lettres ? m.split('').map(function (c) { return c === ' ' ? ' ' : '<span class="l" style="--i:' + (idx++) + '">' + e(c) + '</span>'; }).join('') : e(m);
      return '<span class="m">' + (it ? '<em>' + corps + '</em>' : corps) + '</span>';
    }).join(' ');
  }
  function tailleNom(W, lignes, plafond) {
    var L = Math.max.apply(null, MOTS_NOM.map(function (m) { return m.length; }).concat([4]));
    var n = Math.max(nom.length, 6);
    var v = Math.min(W / (0.54 * L), (lignes * W) / (0.56 * n), plafond);
    return v.toFixed(2);
  }

  /* ---------------- la date (réelle, ou ?date=) et les saisons ---------------- */
  var AUJ = (function () { var m = /[?&]date=(\d{4})-(\d\d)-(\d\d)/.exec(Q); return m ? new Date(+m[1], +m[2] - 1, +m[3], 11) : new Date(); })();
  var J0 = new Date(AUJ.getFullYear(), AUJ.getMonth(), AUJ.getDate());
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var dateLongue = J0.getDate() + (J0.getDate() === 1 ? 'er' : '') + ' ' + MOIS[J0.getMonth()] + ' ' + J0.getFullYear();
  var SAISONS = TX.saisons;
  var SN = (function () {
    var y = J0.getFullYear(), l = [];
    [y - 1, y, y + 1].forEach(function (a) { SAISONS.forEach(function (s, i) { l.push({ i: i, d: new Date(a, s.debut[0], s.debut[1]) }); }); });
    var cour = null, proch = null;
    l.forEach(function (x) { if (x.d <= J0) cour = x; else if (!proch) proch = x; });
    var dans = Math.round((proch.d - J0) / 864e5);
    return { cour: cour.i, proch: proch.i, dans: dans, debutProch: proch.d, vedette: dans <= 21 ? proch.i : cour.i };
  })();
  function joursTxt(n) { return n === 0 ? 'aujourd’hui' : n === 1 ? 'demain' : 'dans ' + n + ' jours'; }
  var SV = SAISONS[SN.vedette];
  var saisonDe = { printemps: 'de printemps', ete: 'd’été', automne: 'd’automne', hiver: 'd’hiver' };

  /* ---------------- les photos ---------------- */
  var credits = {};
  var RATIO = {};
  (function () { for (var c in CAT) CAT[c].forEach(function (x) { credits[x[0]] = x[1]; RATIO[x[0]] = x[3] || .75; }); })();
  var vus = {};
  function existe(k) { return !!credits[k]; }
  function prise(k) { for (var j = 0; j < PERSO.length; j++) if (String(PERSO[j]).indexOf('/' + k + '.') >= 0 || String(PERSO[j]).indexOf('/' + k + '-') >= 0) return true; return false; }
  function tire(cat, i) { var l = (CAT[cat] || []).filter(function (x) { return !prise(x[0]); }); return l.length ? l[((i || 0) % l.length + l.length) % l.length][0] : null; }
  function ph(k) { return '../_commun/photos/' + k; }
  function img(k, alt, tailles, charge) {
    if (!k) return '';
    if (typeof k === 'object') return '<img src="' + e(k.f) + '" alt="' + e(alt || 'Une photo de ' + nom) + '" loading="' + (charge || 'lazy') + '" decoding="async">';
    vus[k] = 1;
    return '<img src="' + ph(k) + '-800.webp" srcset="' + ph(k) + '-800.webp 800w, ' + ph(k) + '.webp 1600w" sizes="' + (tailles || '(max-width: 980px) 90vw, 40vw') +
      '" alt="' + e(alt || '') + '" loading="' + (charge || 'lazy') + '" decoding="async">';
  }
  var persoPris = 0;
  function sienne() { return persoPris < PERSO.length ? { f: PERSO[persoPris++] } : null; }
  // les brins qui se posent dans une planche, avec l'endroit où passent les bandes de papier [x %, y %, angle]
  var SPECS = {
    'brin-01': { n: 'Lavande vraie', l: 'Lavandula angustifolia', p: 'Sommités fleuries, juillet', b: [[32, 74, -14]] },
    'brin-02': { n: 'Romarin', l: 'Salvia rosmarinus', p: 'Feuilles, toute l’année', b: [[32, 82, -10]] },
    'brin-04': { n: 'Thym', l: 'Thymus vulgaris', p: 'Sommités, de mai à juillet', b: [] },
    'brin-07': { n: 'Menthe', l: 'Mentha', p: 'Feuilles, l’été', b: [] },
    'brin-08': { n: 'Basilic', l: 'Ocimum basilicum', p: 'Feuilles, l’été', b: [] },
    'brin-15': { n: 'Eucalyptus', l: 'Eucalyptus globulus', p: 'Feuilles, toute l’année', b: [[74, 86, -8]] },
    'brin-16': { n: 'Persil', l: 'Petroselinum crispum', p: 'Feuilles, d’avril à novembre', b: [] },
    'fleur-02': { n: 'Camomille', l: 'Matricaria chamomilla', p: 'Fleurs, juin et juillet', b: [] },
    'fleur-03': { n: 'Souci des jardins', l: 'Calendula officinalis', p: 'Fleurs, de juin aux gelées', b: [[44, 89, -9]] },
    'fleur-14': { n: 'Carotte sauvage', l: 'Daucus carota', p: 'Ombelles, la fin de l’été', b: [[39, 71, 8]] },
    'fleur-15': { n: 'Sureau noir', l: 'Sambucus nigra', p: 'Fleurs, en juin', b: [[34, 96, -10]] },
    'herbier-02': { n: 'Bourse-à-pasteur', l: 'Capsella bursa-pastoris', p: 'Plante entière, au printemps', b: [[54, 96, 7]], u: 'Ses petits fruits en forme de cœur lui ont donné son nom ; elle pousse au bord des chemins.' },
    'herbier-04': { n: 'Fleurs des champs', l: 'Herbier de l’été', p: 'Rameau pressé', b: [[40, 87, 8]], u: 'Un rameau cueilli au bord d’un pré, pressé quelques semaines entre deux buvards.' },
    'feuille-04': { n: 'Fougère', l: 'Dryopteris filix-mas', p: 'Fronde, l’été', b: [[52, 92, -6]], u: 'Elle aime l’ombre fraîche des sous-bois ; on la presse à plat, la fronde bien ouverte.' }
  };
  var HEROS = ['fleur-03', 'brin-15', 'feuille-04', 'fleur-15', 'herbier-02', 'fleur-14', 'herbier-04', 'brin-02'].filter(existe);
  function heros(i) { return HEROS[(GRAINE + i) % HEROS.length]; }
  function spec(k, cls, charge, tailles) {
    if (!k) return '';
    var s = SPECS[k] || { b: [] };
    var COUPE = { 'feuille-04': 1, 'fleur-02': 1, 'brin-16': 1, 'brin-01': 1, 'fleur-03': 1, 'brin-15': 1, 'fleur-14': 1 };
    return '<figure class="spec ' + (COUPE[k] ? 'coupe ' : '') + (cls || '') + '" aria-label="' + e(s.n ? s.n + ', ' + s.l : 'Une plante') + '"><span class="sp" style="--ar:' + (RATIO[k] || .75) + '">' + img(k, '', tailles || '(max-width: 980px) 80vw, 34vw', charge) +
      s.b.map(function (b) { return '<i class="bande" style="left:' + b[0] + '%;top:' + b[1] + '%;--r:' + b[2] + 'deg"></i>'; }).join('') + '</span></figure>';
  }
  function etiq(o, r, d, cls) {
    var corps = '<div><div><div>' + (o.no ? '<span class="e-no pc">N° ' + o.no + '</span>' : '') + '<b class="e-nom">' + ef(o.n) + '</b>' + (o.l ? '<i class="e-lat">' + ef(o.l) + '</i>' : '') +
      (o.p ? '<span class="e-pied pc">' + ef(o.p) + '</span>' : '') + (o.t ? '<span class="e-txt">' + ef(o.t) + '</span>' : '') + '</div></div></div>';
    var ds = d != null ? ' style="--d:' + d + 's"' : '';
    if (!o.dos) return '<div class="etiq-w ' + (cls || '') + '"' + ds + '><div class="etiq" style="--r:' + (r || 0) + 'deg">' + corps + '</div></div>';
    return '<div class="etiq-w decol ' + (cls || '') + '"' + ds + '><div class="pel" style="--pr:' + (r || 0) + 'deg"><i class="pel-colle" aria-hidden="true"></i>' +
      '<div class="pel-f"><div class="etiq" style="--r:0deg">' + corps + '<i class="pli"></i></div></div>' +
      '<div class="pel-d" aria-hidden="true"><div class="etiq dos"><div><div><div><span class="e-no pc">Au dos</span><span class="e-dos">' + ef(o.dos) + '</span></div></div></div><i class="pli"></i></div></div>' +
      '<button type="button" class="pel-b" aria-label="Décoller l’étiquette ' + e(o.n) + ' et lire le dos : ' + e(fr(o.dos)) + '"></button></div></div>';
  }
  function dosDe(k) { for (var i = 0; i < HB.length; i++) if (HB[i].k === k) return HB[i].p.u; return (SPECS[k] || {}).u || ''; }
  // la planche de saison : des spécimens choisis selon la saison en cours
  var SAIS_SPECS = { hiver: ['brin-02', 'brin-15', 'herbier-04', 'feuille-04', 'brin-04'], printemps: ['herbier-02', 'brin-16', 'fleur-02', 'feuille-04', 'brin-02'],
    ete: ['brin-01', 'fleur-14', 'brin-07', 'fleur-03', 'brin-08'], automne: ['fleur-03', 'herbier-04', 'brin-04', 'fleur-14', 'feuille-04'] };
  function planchesSaison() { var l = (SAIS_SPECS[SV.id] || []).filter(existe); HEROS.forEach(function (k) { if (l.indexOf(k) < 0) l.push(k); }); return l.slice(0, 5); }
  function fig(k, cap, cls, tailles, num) {
    if (!k) return '';
    var perso = typeof k === 'object';
    return '<figure class="fig ' + (cls || '') + '"><div class="cad ch">' + img(k, cap, tailles) + '</div><figcaption>' + (num ? '<b>Fig. ' + num + '.</b>' : '') +
      '<span>' + ef(cap || '') + '</span>' + (perso ? '' : '<span class="illu">photo d’illustration</span>') + '</figcaption></figure>';
  }
  function lettres(t, d) {
    var i = 0;
    return t.split(/(<em>.*?<\/em>)/).map(function (part) {
      var it = /^<em>/.test(part); var txt = part.replace(/<\/?em>/g, '');
      var h = txt.split(' ').map(function (m) { return m ? '<span class="m">' + m.split('').map(function (c) { return '<span class="l" style="--i:' + (i++) + '">' + e(c) + '</span>'; }).join('') + '</span>' : ''; }).join(' ');
      return it ? '<em>' + h + '</em>' : h;
    }).join('');
  }
  function titre(t, cls, niveau) { return '<' + (niveau || 'h2') + ' class="' + (cls || 'tt') + ' compose">' + lettres(fr(t)) + '</' + (niveau || 'h2') + '>'; }
  function folio(num, txt) { return '<div class="folio pc"><b>' + num + '</b><span>' + ef(txt) + '</span></div>'; }

  var SCEAU = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor" fill-rule="evenodd"><path d="M50 2a48 48 0 1 0 0 96 48 48 0 1 0 0-96zm0 6a42 42 0 1 1 0 84 42 42 0 1 1 0-84z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(120 50 50)"/>' +
    '<path d="M50 46C39.5 37 34.5 23.5 50 7c15.5 16.5 10.5 30 0 39zm0-7.4c6.2-6 8.6-14.4 0-23.6-8.6 9.2-6.2 17.6 0 23.6z" transform="rotate(240 50 50)"/><circle cx="50" cy="50" r="4.6"/></g></svg>';
  var KZ = '<a class="kz" href="https://kazura.fr" target="_blank" rel="noopener" aria-label="Kazura, créateur de sites">' + SCEAU + '<span>Kazura</span></a>';

  /* ---------------- les pages ---------------- */
  var PAGES = [
    { id: 'accueil', n: 'Accueil', r: 'i', R: 'I', v: nom },
    { id: 'bilan', n: PR.bilan[0], r: 'ii', R: 'II', v: PR.bilan[0] + ' ' + PR.bilan[1] },
    { id: 'herbier', n: 'L’herbier', r: 'iii', R: 'III', v: 'L’herbier' },
    { id: 'saisons', n: 'Les saisons', r: 'iv', R: 'IV', v: 'La cure de saison' },
    { id: 'rendez-vous', n: 'Rendez-vous', r: 'v', R: 'V', v: 'Rendez-vous' }
  ];
  var IDS = PAGES.map(function (p) { return p.id; });
  function pageDe(id) { return PAGES[IDS.indexOf(id)]; }

  var telA = tel ? '<a class="lien" href="' + e(telLien) + '">Appeler, ' + e(tel) + '</a>' : '';

  /* ================= ACCUEIL ================= */
  function accueil() {
    var tnD = DISPO === 'a' ? tailleNom(38, 3, 7.4) : DISPO === 'b' ? tailleNom(50, 3, 8.4) : tailleNom(88, 2, 9.8);
    var tnM = tailleNom(84, 3, 18);
    var longM = nom.length > 24;
    var tete = '<p class="t-met pc"><b>' + ef(metier) + '</b>' + (aVille ? ' ' + ef(aVille) : '') + '</p>';
    var nomH = '<h1 class="t-nom' + (longM ? ' long' : '') + '" style="--tn:min(' + tnD + 'vw, 170px)" data-tnm="' + tnM + '">' + nomCompose(true) + '</h1>';
    var dev = '<p class="t-dev">' + ef(SPEC_CLES.slice(0, 4).map(function (k, i) { var t = TX.specialites[k][0]; return i ? min1(t) : t; }).join(', ')) + '.</p>';
    var act = '<div class="t-act"><a class="btn" href="#rendez-vous">Prendre rendez-vous</a>' + telA + '</div>';
    var h;
    var s0 = heros(0), s1 = heros(1), s2 = heros(2);
    function etiqDe(k, no, d, decol) { var s = SPECS[k] || {}; return etiq({ no: no, n: s.n || 'Plante', l: s.l, p: s.p, dos: decol ? dosDe(k) : '' }, (no % 2 ? -2 : 1.5), d); }
    if (DISPO === 'a') {
      var ps = planchesSaison();
      var tag = function (n) { return '<i class="no-tag" aria-hidden="true">' + n + '</i>'; };
      var grs = function (k, cl, n, t) { return '<div class="gr ' + cl + '">' + spec(k, '', 'eager', t) + (n ? tag(n) : '') + '</div>'; };
      h = '<div class="titre-in enveloppe"><div class="t-spec s1 grappe">' + grs(ps[0], 'gr-a', 1, '(max-width: 980px) 60vw, 22vw') + grs(ps[1], 'gr-b', 2, '(max-width: 980px) 34vw, 12vw') + grs(ps[2], 'gr-c', 3, '(max-width: 980px) 34vw, 12vw') +
        '<div class="cartouche"><span class="pc">Herbier de</span><b>' + ef(nom) + '</b>' + (ville ? '<span><i>Lieu</i>' + ef(ville) + '</span>' : '') + '<span><i>Planche</i>composée en ' + MOIS[AUJ.getMonth()] + ' ' + AUJ.getFullYear() + '</span></div></div>' +
        '<div class="t-txt">' + tete + nomH + '<div class="t-filet"></div><div class="t-autre">' + dev + act + '</div></div>' +
        '<div class="t-spec s2 grappe">' + grs(ps[3], 'gr-d', 0, '(max-width: 980px) 70vw, 24vw') + grs(ps[4], 'gr-e', 5, '(max-width: 980px) 34vw, 12vw') + etiqDe(ps[3], 4, 1.35, true) + '</div></div>';
    } else if (DISPO === 'b') {
      h = '<div class="titre-in enveloppe"><div class="t-txt">' + tete + nomH + '<div class="t-filet"></div><div class="t-autre">' + dev + act + '</div></div>' +
        '<div class="t-spec planche">' + spec(s0, '', 'eager') + etiqDe(s0, 1, 1.2, true) + '</div></div>';
    } else {
      h = '<div class="titre-in enveloppe"><div class="t-txt"><div class="t-tete">' + tete + nomH + '</div>' +
        '<div class="t-bas"><div class="t-filet"></div><div class="t-autre">' + dev + act + '</div></div></div>' +
        '<div class="t-rang">' + [s0, s1, s2].map(function (k, i) { return '<div class="planche">' + spec(k, '', 'eager', '(max-width: 980px) 30vw, 18vw') + etiqDe(k, i + 1, 1.2 + i * .12) + '</div>'; }).join('') + '</div></div>';
    }
    var html = '<section class="titre" aria-label="' + e(nom) + '">' + h + '</section>' + livre();

    // l'index des motifs
    html += '<section class="motifs"><div class="motifs-in enveloppe"><div>' + folio('§', 'Pourquoi l’on vient') +
      titre('Prendre soin de soi, <em>avant</em> que ça n’aille mal') +
      '<p class="chapeau lettrine rv">' + ef(PR.quoi) + '</p></div><div><ol class="index rv" style="--d:.15s">' +
      TX.motifs.map(function (m) { var p = pageDe(m[1]); return '<li><a href="#' + m[1] + '"><i>' + ef(m[0]) + '</i><span>voir p. <b>' + p.r + '</b></span></a></li>'; }).join('') +
      '</ol></div></div></section>';

    // qui vous reçoit
    var cam = sienne();
    var camK = cam || tire('table', 2) || tire('tisane', 2);
    var qui = personne && personne !== nom ? personne : (prenom && nom.indexOf(prenom) === 0 ? nom : personne || '');
    var faits = apropos.length ? apropos.slice(0, 3).map(function (a, i) { return '<div><span class="pc">' + ['Le cabinet', 'L’approche', 'À savoir'][i] + '</span><b>' + ef(a) + '</b></div>'; }).join('') :
      '<div><span class="pc">Le parcours</span><b>' + ici('Ici, vos formations') + '</b></div><div><span class="pc">Depuis</span><b>' + ici('Ici, depuis quand vous recevez') + '</b></div><div><span class="pc">Le cabinet</span><b>' + ici('Ici, le lieu, le cadre') + '</b></div>';
    html += '<section class="qui"><div class="qui-in enveloppe"><figure class="fig camee"><div class="cad">' + img(camK, cam ? 'Une photo de ' + nom : 'Une table, un carnet et une tasse', '(max-width: 980px) 80vw, 34vw') + '</div>' +
      (cam ? '' : '<figcaption><span class="illu">photo d’illustration, à remplacer par la vôtre</span></figcaption>') + '</figure><div>' +
      folio('§', 'Qui vous reçoit') +
      (citation ? '<p class="citation rv">' + ef(citation) + '</p>' : '<p class="citation vide rv">' + ici('Ici, vos mots : votre parcours, ce qui vous a mené' + (F.sexe === 'F' ? 'e' : '') + ' aux plantes, votre façon de recevoir.') + '</p>') +
      (qui ? '<p class="signe rv">' + ef(qui) + ', ' + ef(min1(metier)) + (aVille ? ' ' + ef(aVille) : '') + '</p>' : '') +
      '<div class="faits rv" style="--d:.15s">' + faits + '</div></div></div></section>';

    // l'étagère des spécialités
    html += '<section class="etagere"><div class="enveloppe">' + folio('§', 'Au cabinet') + '<div class="rayon">' +
      SPEC_CLES.slice(0, 4).map(function (k, i) { var s = TX.specialites[k]; return etiq({ no: i + 1, n: s[0], t: s[1] }, [-1.2, 1, -.6, 1.4][i], .1 + i * .12); }).join('') +
      '</div><div class="rayon-bois" aria-hidden="true"></div></div></section>';

    // la saison en cours
    var sph = photoSaison(SV.id);
    html += '<section class="ss"><div class="enveloppe"><div class="profond"><div class="ss-in"><div>' + folio('IV', 'La cure de saison') +
      titre(SV.n + ', <em>' + SV.verbe + '</em>') +
      '<p class="date rv">Nous sommes le ' + dateLongue + '. ' + (SN.vedette === SN.proch ? cap(min1(SAISONS[SN.proch].n)) + ' commence ' + joursTxt(SN.dans) + ' : c’est le moment de la préparer.' : cap(min1(SV.n)) + ' est là, ' + min1(SAISONS[SN.proch].n) + ' arrive ' + joursTxt(SN.dans) + '.') + '</p>' +
      '<ul class="lignes">' + SV.gestes.slice(0, 3).map(function (g, i) { return '<li class="ligne" style="--d:' + (.1 + i * .12) + 's"><b>' + (i + 1) + '</b>' + ef(g) + '</li>'; }).join('') + '</ul>' +
      '<div class="t-act"><a class="btn" href="#saisons">Lire la cure ' + saisonDe[SV.id] + '</a></div></div>' +
      fig(sph, legendeSaison(SV.id), '', '(max-width: 980px) 90vw, 36vw', 1) + '</div></div></div></section>';

    // l'officine
    html += '<section class="officine"><div class="enveloppe off-in"><div class="off-t"><div>' + folio('§', 'L’officine') + titre('Des plantes, des flacons, <em>et du temps</em>') + '</div>' +
      '<p class="chapeau rv">Un rendez-vous ici, c’est d’abord une écoute. Puis des conseils simples, écrits pour vous, que l’on peut tenir dans une vraie vie.</p></div>' +
      fig(tire('flacon', 5), 'Les flacons de l’officine.', '', '(max-width: 980px) 45vw, 30vw', 2) +
      fig(tire('mortier', 0), 'Le mortier et les simples.', '', '(max-width: 980px) 45vw, 24vw', 3) +
      fig(tire('tisane', 2), 'La tisane de l’après-midi.', '', '(max-width: 980px) 90vw, 30vw', 4) + '</div></section>';

    // les photos du praticien
    var reste = PERSO.slice(persoPris);
    if (reste.length) {
      var montrees = reste.slice(0, 15);
      html += '<section class="galerie"><div class="enveloppe">' + folio('§', 'Le cabinet en images') + titre('Chez <em>' + nom + '</em>', 'tt2') +
        '<div class="gal" data-n="' + montrees.length + '">' + montrees.map(function (p, i) { var n = montrees.length, r = n % 3, cl = n === 1 ? 'u' : (r === 2 && i >= n - 2) || (r === 1 && i >= n - 4) ? 'l' : (i % 3 === 1 ? 'dec' : ''); return fig({ f: p }, '', cl, '', i + 5); }).join('') + '</div>' +
        (reste.length > 15 ? '<p class="gal-plus">Et ' + (reste.length - 15) + ' autres photos.</p>' : '') + '</div></section>';
    }

    // l'appel vers le questionnaire
    html += '<section class="appel"><div class="enveloppe">' + folio('V', 'Le premier pas') + titre('Quatre questions, <em>et votre demande est prête</em>') +
      '<p class="mots rv">' + TX.questionnaire.map(function (q) { return '<span>' + ef(q.n.replace(/^(Le |La |L’)/, '')) + '</span>'; }).join('') + '</p>' +
      '<a class="btn rv" href="#rendez-vous">Répondre et composer ma demande</a></div></section>';
    return html;
  }
  var LVL = [];
  function livre() {
    var l = HB.slice(), d0 = GRAINE % Math.max(l.length, 1); l = l.slice(d0).concat(l.slice(0, d0));
    var hors = DISPO === 'a' ? planchesSaison() : [heros(0), heros(1), heros(2)];
    l = l.filter(function (x) { return hors.indexOf(x.k) < 0; }).concat(l.filter(function (x) { return hors.indexOf(x.k) >= 0; }));
    LVL = l.slice(0, 5);
    var N = LVL.length; if (!N) return '';
    var ch = ['', 'Une plante', 'Deux plantes', 'Trois plantes', 'Quatre plantes', 'Cinq plantes'][N];
    return '<section class="livre" id="livre"><div class="lv-scene"><div class="enveloppe lv-in">' +
      '<div class="lv-t">' + folio('§', 'L’herbier relié') + titre(ch + ', <em>à feuilleter</em>', 'tt2') + '</div>' +
      '<div class="lv-b" id="lvB">' +
      '<div class="pg verso lv-g"><div class="pg-in"><span class="pc">Ex herbario</span><p class="g-nom">' + ef(nom) + '</p><p class="g-met">' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + '</p><div class="g-filet"></div>' +
      '<p class="g-txt">' + ef(ch) + ' pressées, une par page. Tirez le coin de la page, ou faites simplement défiler.</p></div></div>' +
      '<div class="pg recto lv-fin"><div class="pg-in"><span class="pc">Fin de l’herbier relié</span><p class="fin-t">Les autres plantes, <em>au cabinet</em></p>' +
      '<a class="btn" href="#rendez-vous">Prendre rendez-vous</a><a class="lien" href="#herbier">Tout l’herbier, p. iii</a></div></div>' +
      '<i class="lv-sol" aria-hidden="true"></i>' +
      LVL.map(function (x, i) {
        var p = x.p;
        return '<div class="ft" data-i="' + i + '"><div class="ft-f pg recto"><span class="pg-no pc">Planche ' + (i + 1) + '</span>' + spec(x.k, 'pg-spec', 'lazy', '(max-width: 980px) 70vw, 26vw') +
          etiq({ no: i + 1, n: p.n, l: p.l, p: p.p + ', ' + min1(p.s), dos: p.u }, i % 2 ? 1.2 : -1.4, .2, 'pg-et') + '<i class="pli"></i></div>' +
          '<div class="ft-d pg verso" aria-hidden="true"><div class="pg-in"><span class="pg-no pc">Planche ' + (i + 1) + ', verso</span><p class="vs-nom">' + ef(p.n) + '</p><p class="vs-lat">' + ef(p.l) + '</p>' +
          '<dl class="vs-l"><div><dt class="pc">On récolte</dt><dd>' + ef(p.p) + '</dd></div><div><dt class="pc">Quand</dt><dd>' + ef(p.s) + '</dd></div></dl>' +
          '<p class="vs-note">' + ici('Ici, vos notes sur cette plante') + '</p><p class="vs-pied">Au dos de l’étiquette, un usage de tradition.</p></div><i class="pli"></i></div></div>';
      }).join('') + '</div>' +
      '<div class="lv-leg"><p><span class="pc" id="lvNum">Planche 1 sur ' + N + '</span><b id="lvNom">' + ef(LVL[0].p.n) + '</b></p>' +
      '<div class="lv-nav"><button type="button" id="lvPrec">Page précédente</button><button type="button" id="lvSuiv">Tourner la page</button></div>' +
      '<p class="lv-aide">Tirez le coin de la page, ou faites défiler. Chaque étiquette se décolle : au dos, un usage de tradition.</p></div>' +
      '</div></div></section>';
  }
  function photoSaison(id) {
    var m = { printemps: [tire('printemps', 0)], ete: [tire('ete', 0), tire('fleur', 6), tire('fleur', 5)], automne: [tire('automne', 0), tire('feuille', 2), tire('herbier', 6)], hiver: [tire('hiver', 0), tire('tisane', 4), tire('tisane', 0)] }[id] || [];
    for (var i = 0; i < m.length; i++) if (m[i]) return m[i];
    return tire('herbier', 0);
  }
  function legendeSaison(id) { var k = photoSaison(id) || ''; if (k.indexOf(id) !== 0) return { printemps: 'Les sous-bois au printemps.', ete: 'Le jardin en plein été.', automne: 'Les couleurs de l’automne.', hiver: 'Une tisane chaude, l’hiver.' }[id]; return { printemps: 'Les sous-bois au printemps.', ete: 'La lavande en plein été.', automne: 'Les cynorrhodons de l’automne.', hiver: 'Agrumes et romarin, l’hiver.' }[id]; }

  /* ================= LE BILAN ================= */
  function bilan() {
    var html = '<section class="tete-page"><div class="enveloppe tete-in2"><div>' + folio('II', 'Planche deuxième') +
      titre(PR.bilan[0] + ' <em>' + PR.bilan[1] + '</em>', 'tt', 'h1') +
      '<p class="chapeau rv">Le premier rendez-vous est le plus long. On y fait le tour de votre quotidien, sans se presser, puis on repart avec quelques conseils écrits, à votre mesure.</p></div>' +
      '<div class="t-spec">' + spec(heros(3), '', 'lazy') + '</div></div></section>';
    var propres = !F.etapesEmplacement && (F.etapes || []).filter(function (x) { return x && x.titre && !/^Ici,/.test(x.texte || ''); });
    var lignes = propres && propres.length >= 2 ? propres.map(function (x) { return [x.titre, x.texte || '', x.duree || '']; }) : TX.feuille;
    var ROM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    var duree = F.dureePremiere ? ef(F.dureePremiere) : ici('Ici, sa durée');
    html += '<section class="feuille-w"><div class="enveloppe feuille-g"><div class="t-spec">' + spec(heros(4)) + '</div>' +
      '<article class="feuille"><div class="f-tete lignes"><span class="f-nom ligne">' + ef(nom) + '</span><span class="pc ligne" style="--d:.1s">' + ef(metier) + (ville ? ' · ' + ef(ville) : '') + '</span>' +
      '<div class="f-double"></div><span class="f-titre ligne" style="--d:.25s">Le déroulé ' + ef(min1(PR.bilanCourt.replace(/^un premier /, 'du premier '))) + '</span></div>' +
      '<p class="f-date rv">' + (ville ? ef(ville) + ', le ' : 'Le ') + dateLongue + '</p>' +
      lignes.map(function (l, i) { return '<div class="f-l lignes"><b class="ligne">' + ROM[i] + '</b><h3 class="ligne" style="--d:.08s">' + ef(l[0]) + '</h3><p class="ligne" style="--d:.16s">' + ef(l[1]) + (l[2] ? ' <i>(' + ef(l[2]) + ')</i>' : '') + '</p></div>'; }).join('') +
      '<div class="f-pied rv"><span class="duree">Durée du premier rendez-vous : ' + duree + '<br>' + ef(rdvTxt) + '</span><span class="sig"><span class="tampon"><span>Hygiène de vie<br>et bien-être</span></span><span class="pc">Pour le cabinet</span><i>' + ef(personne || nom) + '</i></span></div>' +
      '</article>' +
      '<div class="t-spec">' + spec(heros(5)) + '</div></div></section>';
    html += '<section class="nonmed"><div class="enveloppe"><span class="pc">Ce que ce rendez-vous n’est pas</span><p class="rv">Un accompagnement en hygiène de vie <em>ne pose pas de diagnostic</em>, ne promet aucune guérison et ne remplace jamais votre médecin. Il marche à côté, pour vous aider à prendre soin de vous au quotidien.</p></div></section>';
    var lst = tarifs.length ? tarifs.map(function (t) { return '<li><i>' + ef(t.titre || '') + '</i>' + (t.duree ? '<small>' + ef(t.duree) + '</small>' : '') + '<span class="px">' + ef(t.prix || '') + '</span></li>'; }).join('') :
      [cap(PR.bilanCourt.replace(/^un /, '')), 'Le rendez-vous de suivi', 'La cure de saison, accompagnée'].map(function (t) { return '<li><i>' + ef(t) + '</i><span class="px">' + ici('Ici, sa durée et son prix') + '</span></li>'; }).join('');
    html += '<section class="tarif"><div class="enveloppe tarif-in"><div>' + folio('§', 'Le tarif du cabinet') + titre('Les <em>rendez-vous</em>', 'tt2') +
      '<ul class="prix lignes">' + lst + '</ul><p class="prix-note rv">' + (F.paiement ? ef(F.paiement) : 'Les moyens de paiement, ' + ici('ici')) + '. Certaines mutuelles participent : il suffit de leur demander.</p></div>' +
      fig(tire('table', 0), 'Le carnet du rendez-vous.', '', '(max-width: 980px) 90vw, 34vw', 5) + '</div></section>';
    html += '<section class="questions"><div class="enveloppe questions-in"><div>' + folio('§', 'Les questions') + titre('Ce que l’on <em>se demande</em> avant de venir', 'tt2') + '</div><div class="faq rv">' +
      TX.questions.map(function (q) { return '<details><summary>' + ef(q[0]) + '</summary><div class="rep"><p>' + ef(q[1]) + '</p></div></details>'; }).join('') + '</div></div></section>';
    return html;
  }

  /* ================= L'HERBIER ================= */
  var HB = TX.herbier.map(function (p) {
    var k = { lavande: 'brin-01', romarin: 'brin-02', souci: 'fleur-03', menthe: 'brin-07', camomille: 'fleur-02', sauge: 'brin-xx', thym: 'brin-04', sureau: 'fleur-15', eucalyptus: 'brin-15', carotte: 'fleur-14', basilic: 'brin-08', persil: 'brin-16' }[p.ph];
    return existe(k) ? { p: p, k: k } : null;
  }).filter(Boolean);
  function herbier() {
    var levPh = [tire('tisane', 8) || tire('mortier', 8), tire('table', 6), tire('printemps', 0), tire('herbier', 5), tire('mortier', 6)];
    var html = '<section class="tete-page"><div class="enveloppe tete-in2"><div>' + folio('III', 'Planche troisième') + titre('L’herbier <em>et l’hygiène de vie</em>', 'tt', 'h1') +
      '<p class="chapeau rv">On ne change pas tout d’un coup. On choisit ensemble deux ou trois leviers, ceux qui comptent pour vous, et on avance à votre rythme.</p></div>' +
      '<div class="t-spec">' + spec(heros(6)) + '</div></div></section>';
    html += '<section class="leviers"><div class="enveloppe">' + TX.leviers.map(function (l, i) {
      var mots = l[0].split(' '); var t = mots.length > 1 ? mots[0] + ' <em>' + mots.slice(1).join(' ') + '</em>' : '<em>' + l[0] + '</em>';
      return '<div class="lev"><h3 class="compose">' + lettres(fr(t)) + '</h3><p class="rv">' + ef(l[1]) + '</p>' + fig(levPh[i], '', '', '200px') + '</div>';
    }).join('') + '</div></section>';
    html += '<section class="feuilleter" id="feuilleter"><div class="enveloppe">' + folio('§', 'Feuilleter l’herbier') + titre(cap(['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'][HB.length] || String(HB.length)) + ' plantes <em>de chez nous</em>', 'tt2') +
      '<div class="fe-in"><div><ol class="fe-noms" aria-label="Les planches de l’herbier">' +
      HB.map(function (x, i) { return '<li><button type="button" data-i="' + i + '" aria-pressed="' + (i ? 'false' : 'true') + '"><small>' + (i + 1) + '</small>' + ef(x.p.n) + '</button></li>'; }).join('') +
      '</ol><div class="fe-nav"><button type="button" id="fePrec">Planche précédente</button><button type="button" id="feSuiv">Planche suivante</button><span id="feNum"></span></div>' +
      '<p class="prudence">Ce sont des usages de tradition, cités pour le plaisir de connaître les plantes : pas des conseils. Une plante se choisit toujours avec un professionnel, en tenant compte de votre santé et de vos traitements.</p></div>' +
      '<div class="planche fe-sheet" id="feSheet" aria-live="polite"></div></div></div></section>';
    return html;
  }

  /* ================= LES SAISONS ================= */
  function saisons() {
    var html = '<section class="tete-page"><div class="enveloppe">' + folio('IV', 'Planche quatrième') + titre('La cure <em>de saison</em>', 'tt', 'h1') +
      '<p class="chapeau rv">Nous sommes le ' + dateLongue + '. ' + (SN.vedette === SN.proch ? SAISONS[SN.proch].n + ' commence ' + joursTxt(SN.dans) + ' : on prépare sa cure un peu avant, à l’intersaison.' : SV.n + ' est là. ' + SAISONS[SN.proch].n + ' arrive ' + joursTxt(SN.dans) + '.') + '</p></div></section>';
    // l'almanach : douze mois, les quatre saisons à leur vraie place, le jour d'aujourd'hui
    var an = J0.getFullYear(), d0 = new Date(an, 0, 1), dAn = (new Date(an + 1, 0, 1) - d0) / 864e5;
    function pos(m, j) { return ((new Date(an, m, j) - d0) / 864e5) / dAn * 100; }
    var bandes = '', ordre = [3, 0, 1, 2, 3];
    var bornes = [[0, 0, 2, 20], [0, 2, 20, 5, 21], [1, 5, 21, 8, 22], [2, 8, 22, 11, 21], [3, 11, 21, 12, 1]];
    bandes += '<button type="button" data-s="3" style="left:0;width:' + pos(2, 20).toFixed(2) + '%" aria-pressed="false"><span>' + ef(SAISONS[3].n) + '</span></button>';
    [[0, 2, 20, 5, 21], [1, 5, 21, 8, 22], [2, 8, 22, 11, 21]].forEach(function (b) {
      var g = pos(b[1], b[2]), w = pos(b[3], b[4]) - g;
      bandes += '<button type="button" data-s="' + b[0] + '" style="left:calc(' + g.toFixed(2) + '% + 2px);width:calc(' + w.toFixed(2) + '% - 2px)" aria-pressed="false"><span>' + ef(SAISONS[b[0]].n) + '</span></button>';
    });
    bandes += '<button type="button" data-s="3" style="left:calc(' + pos(11, 21).toFixed(2) + '% + 2px);width:calc(' + (100 - pos(11, 21)).toFixed(2) + '% - 2px)" aria-pressed="false" aria-label="L’hiver"><span></span></button>';
    var ajd = pos(J0.getMonth(), J0.getDate());
    html += '<section class="almanach"><div class="enveloppe"><div class="alm rv"><div class="alm-mois pc">' + MOIS_C.map(function (m, i) { return '<span' + (i === J0.getMonth() ? ' class="ce"' : '') + '><i>' + m + '</i><b aria-hidden="true">' + m.charAt(0) + '</b></span>'; }).join('') + '</div>' +
      '<div class="alm-bandes">' + bandes + '<span class="alm-jour" style="left:' + ajd.toFixed(2) + '%"><i>aujourd’hui</i></span></div></div></div></section>';
    html += '<section class="saison"><div class="enveloppe"><div class="s-tabs" role="group" aria-label="Les quatre saisons">' + SAISONS.map(function (s, i) {
      return '<button type="button" data-s="' + i + '" aria-pressed="false"><small>' + (i === SN.cour ? 'en ce moment' : i === SN.proch ? 'bientôt' : '') + '</small>' + ef(s.n) + '</button>';
    }).join('') + '</div><div class="s-corps" id="sCorps"></div></div></section>';
    html += '<section class="cure"><div class="enveloppe"><div class="profond"><div class="cure-in"><div>' + folio('§', 'Une cure, c’est quoi ?') + titre('Quelques semaines <em>pensées pour la saison</em>', 'tt2') + '</div>' +
      '<div><p class="rv">Une cure de saison, ce sont quelques semaines d’hygiène de vie choisies pour le moment de l’année : l’assiette, le sommeil, le mouvement, parfois des plantes. On la prépare ensemble lors d’un rendez-vous, à votre rythme, et on fait le point à la fin.</p>' +
      '<p class="rv" style="--d:.1s">On la commence souvent à l’intersaison, quand le corps sent déjà que tout change.</p><a class="btn rv" href="#rendez-vous" data-motif="cure">Préparer ma cure ' + saisonDe[SV.id] + '</a></div></div></div></div></section>';
    return html;
  }
  function corpsSaison(i) {
    var s = SAISONS[i];
    return fig(photoSaison(s.id), legendeSaison(s.id), '', '(max-width: 980px) 90vw, 38vw', 6) +
      '<div class="s-txt">' + titre(s.n + ', <em>' + s.verbe + '</em>', 'tt2') + '<p class="chapeau rv">' + ef(s.t) + '</p>' +
      '<ol class="s-gestes lignes">' + s.gestes.map(function (g, k) { return '<li class="ligne" style="--d:' + (k * .08) + 's"><b>' + (k + 1) + '</b>' + ef(g) + '</li>'; }).join('') + '</ol>' +
      '<div class="s-plantes">' + s.plantes.map(function (p, k) { return etiq({ n: p[0], l: p[1] }, [-1.5, 1, -.5, 1.8][k], .1 + k * .1); }).join('') + '</div>' +
      '<p class="s-marche rv"><b>Au marché :</b> ' + ef(s.marche) + '</p>' +
      '<a class="btn" href="#rendez-vous" data-motif="cure" data-saison="' + i + '">Préparer ma cure ' + saisonDe[s.id] + '</a></div>';
  }

  /* ================= RENDEZ-VOUS ================= */
  var MOTIFS = [['bilan', cap(PR.bilanCourt)], ['cure', 'Une cure de saison'], ['suivi', 'Un rendez-vous de suivi'], ['question', 'Juste une question']];
  function rendezvous() {
    var qph = { 'q-sommeil': 'fleur-02', 'q-energie': 'brin-02', 'q-digestion': 'brin-07', 'q-stress': 'brin-01' };
    var CADRE = {};
    var html = '<section class="tete-page"><div class="enveloppe">' + folio('V', 'Planche cinquième') + titre('Prendre rendez-vous, <em>en quatre questions</em>', 'tt', 'h1') +
      '<p class="chapeau rv">Répondez si vous le souhaitez : vos réponses composent votre demande, ligne à ligne. Elle part de votre téléphone, par SMS ou par mail. Rien n’est envoyé tout seul.</p></div></section>';
    html += '<section class="rdv"><div class="enveloppe rdv-in"><div class="qs">' + TX.questionnaire.map(function (q) {
      return '<div class="qq"><div><div class="planche">' + (function (k) { return spec(k, '', 'lazy', '120px').replace('<img ', CADRE[k] ? '<img style="object-view-box:inset(' + CADRE[k] + ')" ' : '<img '); })(existe(qph[q.ph]) ? qph[q.ph] : heros(0)) + '</div><span class="lat">' + ef(q.plante[0]) + '</span></div>' +
        '<div><span class="pc">' + ef(q.n) + '</span><h3>' + ef(q.q) + '</h3><div class="choix" data-q="' + q.id + '">' +
        q.r.map(function (r, i) { return '<button type="button" data-v="' + i + '" aria-pressed="false">' + ef(r) + '</button>'; }).join('') + '</div></div></div>';
    }).join('') +
      '<div class="champs"><div><span class="pc" style="color:var(--a)">Votre demande</span><div class="choix" data-q="motif" style="margin-top:10px">' +
      MOTIFS.map(function (m) { return '<button type="button" data-v="' + m[0] + '" aria-pressed="' + (m[0] === 'bilan') + '">' + ef(m[1]) + '</button>'; }).join('') + '</div></div>' +
      '<label><span>Votre prénom</span><input id="rPrenom" autocomplete="given-name" placeholder="Votre prénom"></label>' +
      '<label><span>Un mot, si vous voulez</span><textarea id="rMot" placeholder="Vos disponibilités, ce qui vous amène..."></textarea></label></div></div>' +
      '<aside class="demande" aria-live="polite"><div class="feuille"><div class="f-tete"><span class="pc">Demande de rendez-vous</span><span class="f-nom">' + ef(nom) + '</span><div class="f-double vu"></div></div>' +
      '<div id="dLignes"></div><div class="d-msg" id="dMsg"></div><div class="d-act" id="dAct"></div>' +
      '<p class="d-note">Ces réponses ne sont pas un bilan et ne disent rien de votre santé : elles aident seulement à préparer votre premier rendez-vous.</p></div></aside></div></section>';
    var villeTitre = ville ? ville.split(/\s+/).map(function (m, i, a) { return a.length > 1 && i === a.length - 1 ? '<em>' + e(m) + '</em>' : e(m); }).join(' ') : ici('Votre ville');
    html += '<section class="cabinet"><div class="enveloppe"><div class="profond"><div class="cab-in"><div>' + folio('§', 'Le cabinet') + '<p class="cab-ville">' + villeTitre + '</p>' +
      '<p class="communes">' + (communes.length ? 'Et aussi pour ' + ef(communes.join(', ')) + '.' : ici('Ici, l’adresse du cabinet') + (F.cp ? ' (' + ef(F.cp) + ')' : '') + ', et les communes autour.') + '</p></div>' +
      '<div><span class="pc" style="color:var(--sur-p2)">' + ef(rdvTxt) + '</span>' + (tel ? '<a class="cab-tel" href="' + e(telLien) + '">' + e(tel) + '</a>' : '<p class="cab-tel">' + ici('Ici, votre numéro') + '</p>') +
      (mail ? '<a class="lien" href="mailto:' + e(mail) + '">' + e(mail) + '</a>' : '<p class="communes">' + ici('Ici, vos horaires et votre adresse mail') + '</p>') + '</div></div></div></div></section>';
    return html;
  }

  /* ================= assemblage ================= */
  var nomLong = nom.length > 22;
  var corps = '<div class="apercu"><span>' + ef(F.apercu || ('Aperçu préparé pour ' + nom + '. Textes, photos, couleurs, pages : tout se modifie selon vos goûts.')) + '</span>' + KZ + '</div>' +
    '<header class="tete" id="tete"><div class="tete-in"><a class="logo" href="#accueil" aria-label="' + e(nom) + ', accueil"><b' + (nomLong ? ' class="long"' : '') + '>' + nomCompose(false) + '</b><i>' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + '</i></a>' +
    '<nav class="nav" aria-label="Pages">' + PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '"><sup>' + p.r + '</sup>' + ef(p.n) + '</a>'; }).join('') + '</nav>' +
    '<a class="btn" href="#rendez-vous">Rendez-vous</a><button id="burger" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>' +
    '<div class="menu" id="menu" aria-hidden="true"><div class="menu-h"><span class="pc">Table des matières</span><button id="fermer" type="button" class="btn">Fermer</button></div><nav aria-label="Pages">' +
    PAGES.map(function (p) { return '<a href="#' + p.id + '" data-lien="' + p.id + '"><span>' + p.r + '</span>' + ef(p.n) + '</a>'; }).join('') + '</nav>' +
    '<div class="menu-b">' + (tel ? '<a class="lien" href="' + e(telLien) + '">Appeler, ' + e(tel) + '</a>' : '') + '<a class="btn" href="#rendez-vous">Prendre rendez-vous</a></div></div>' +
    '<main id="contenu">' +
    '<div class="page" data-page="accueil">' + accueil() + '</div>' +
    '<div class="page" data-page="bilan">' + bilan() + '</div>' +
    '<div class="page" data-page="herbier">' + herbier() + '</div>' +
    '<div class="page" data-page="saisons">' + saisons() + '</div>' +
    '<div class="page" data-page="rendez-vous">' + rendezvous() + '</div>' +
    '</main>';
  // les photos du fil de l'herbier et des saisons, pour les crédits
  HB.forEach(function (x) { vus[x.k] = 1; }); SAISONS.forEach(function (s) { var k = photoSaison(s.id); if (k) vus[k] = 1; });
  var photographes = {}; Object.keys(vus).forEach(function (k) { if (credits[k]) photographes[credits[k]] = 1; });
  var noms = Object.keys(photographes).sort();
  var police = { garamond: 'Cormorant Garamond et EB Garamond', caslon: 'Libre Caslon et EB Garamond', fell: 'IM Fell et EB Garamond', journal: 'Newsreader' }[H.getAttribute('data-polices')] || 'EB Garamond';
  corps += '<footer class="pied" id="pied"><div class="colo"><span class="pc">Colophon</span><p class="c-nom">' + nomCompose(false) + '</p><p class="c-met">' + ef(metier) + (aVille ? ' ' + ef(aVille) : '') + ', ' + ef(min1(rdvTxt)) + '</p>' +
    '<div class="c-double"></div><p class="c-txt">Ce site est composé en ' + police + '. Il peut compter autant de pages que vous le souhaitez, par exemple :</p>' +
    '<p class="c-pages">' + TX.autresPages.map(function (p) { return '<span>' + ef(p) + '</span>'; }).join('') + '</p>' +
    '<p class="c-av">' + ef(F.avertissement || 'Les accompagnements proposés relèvent du bien-être. Ils ne remplacent en aucun cas un avis, un diagnostic ou un traitement médical.') + '</p>' +
    '<p class="c-cred">Photographies d’illustration (Pexels), à remplacer par les vôtres : ' + noms.map(function (n) { return e(n.replace(/[☀-➿️]|[\uD83C-\uDBFF][\uDC00-\uDFFF]/g, '').trim()); }).filter(Boolean).join(', ') + '.</p></div>' +
    '<div class="pied-bas">' + KZ + '<span>Cette maquette vous plaît ? Répondez simplement au message.</span></div></footer>' +
    '<div class="feuillet" id="feuillet" aria-hidden="true"><div class="f-in"><small class="pc"></small><b></b><span class="f-f"></span></div></div>';
  document.body.insertAdjacentHTML('beforeend', corps);
  var nomH = $('.t-nom');
  if (nomH && innerWidth <= 980) nomH.style.setProperty('--tn', 'min(' + nomH.getAttribute('data-tnm') + 'vw, 96px)');

  /* ================= apparitions ================= */
  var SEL = '.rv, .compose, .spec, .etiq-w, .fig, .folio, .tampon, .lignes, .f-double';
  var vigie = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (!x.isIntersecting) return; x.target.classList.add('vu'); vigie.unobserve(x.target); });
  }, { rootMargin: '0px 0px -7% 0px', threshold: .06 }) : null;
  function observer(racine) {
    $$(SEL, racine).forEach(function (el) {
      if (el.classList.contains('vu') || el.closest('.titre')) return;
      if (calme || !vigie) { el.classList.add('vu'); return; }
      vigie.observe(el);
    });
  }

  /* ================= défilement doux ================= */
  var lenis = null;
  if (!calme && window.Lenis) lenis = new window.Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.1 });
  var tete = $('#tete'), ombre = false;
  var crochets = [];
  function boucle(t) { if (lenis) lenis.raf(t); for (var ci = 0; ci < crochets.length; ci++) crochets[ci](t); var o = window.scrollY > 30; if (o !== ombre) { ombre = o; tete.classList.toggle('ombre', o); } requestAnimationFrame(boucle); }
  requestAnimationFrame(boucle);
  function enHaut() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }

  /* ================= les pages et le feuillet ================= */
  var feuillet = $('#feuillet'), courante = null, enCours = false;
  function montrer(id) {
    $$('.page').forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-page') === id); });
    $$('.nav a, .menu nav a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-lien') === id); });
    courante = id;
    enHaut();
    var pg = $('.page[data-page="' + id + '"]');
    observer(pg); observer($('#pied'));
    if (id === 'herbier') montrerPlante(feI, true);
    if (lvRegle) lvRegle(true);
    ajusterDos();
    if (lenis) lenis.resize();
  }
  function aller(id, anime) {
    if (IDS.indexOf(id) < 0) id = 'accueil';
    fermerMenu();
    if (id === courante) { if (lenis) lenis.scrollTo(0, { duration: 1.2 }); else window.scrollTo(0, 0); return; }
    if (!anime || calme || enCours) { montrer(id); return; }
    enCours = true;
    var p = pageDe(id);
    $('small', feuillet).textContent = 'Planche ' + p.R;
    $('b', feuillet).innerHTML = lettres(fr(p.v));
    feuillet.className = 'feuillet';
    void feuillet.offsetWidth;
    feuillet.className = 'feuillet entre';
    setTimeout(function () {
      montrer(id);
      setTimeout(function () {
        feuillet.className = 'feuillet sort';
        setTimeout(function () { feuillet.className = 'feuillet'; enCours = false; }, 680);
      }, 260);
    }, 820);
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href').slice(1);
    if (IDS.indexOf(id) < 0) return;
    ev.preventDefault();
    if (a.hasAttribute('data-motif')) { choisir('motif', a.getAttribute('data-motif')); if (a.hasAttribute('data-saison')) S.saison = +a.getAttribute('data-saison'); composer(); }
    if (location.hash !== '#' + id) history.pushState(null, '', location.pathname + location.search + '#' + id);
    aller(id, true);
  });
  window.addEventListener('popstate', function () { aller(location.hash.slice(1) || 'accueil', true); });

  var menu = $('#menu'), burger = $('#burger');
  function fermerMenu() { if (!menu.classList.contains('deroule')) return; menu.classList.remove('deroule'); menu.setAttribute('aria-hidden', 'true'); burger.setAttribute('aria-expanded', 'false'); if (lenis) lenis.start(); }
  burger.addEventListener('click', function () { menu.classList.add('deroule'); menu.setAttribute('aria-hidden', 'false'); burger.setAttribute('aria-expanded', 'true'); if (lenis) lenis.stop(); setTimeout(function () { var a = $('nav a', menu); if (a) a.focus(); }, 400); });
  $('#fermer').addEventListener('click', fermerMenu);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fermerMenu(); });

  /* les questions : elles s'ouvrent doucement */
  $$('.faq details').forEach(function (d) {
    var s = $('summary', d), r = $('.rep', d);
    s.addEventListener('click', function (ev) {
      if (calme) return;
      ev.preventDefault();
      if (d.open) { var h = r.scrollHeight; r.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 380, easing: 'ease' }).onfinish = function () { d.open = false; }; }
      else { d.open = true; var h2 = r.scrollHeight; r.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2,.7,.1,1)' }); }
    });
  });

  /* ================= l'herbier à feuilleter ================= */
  var feI = 0, feSheet = $('#feSheet');
  function montrerPlante(i, direct) {
    if (!feSheet || !HB.length) return;
    feI = (i + HB.length) % HB.length;
    var x = HB[feI], p = x.p;
    $$('.fe-noms button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-i') === feI)); });
    $('#feNum').textContent = 'Planche ' + (feI + 1) + ' sur ' + HB.length;
    var neuf = '<div class="fe-x">' + spec(x.k, '', 'eager', '(max-width: 980px) 80vw, 40vw') + etiq({ no: feI + 1, n: p.n, l: p.l, p: p.p + ', ' + p.s }, -1.2, .55) +
      '<p class="fe-note">' + ef(p.u) + '</p></div>';
    var ancien = $('.fe-x', feSheet);
    var poser = function () {
      if (ancien && ancien.parentNode) ancien.parentNode.removeChild(ancien);
      feSheet.insertAdjacentHTML('beforeend', neuf);
      var n = $('.fe-x', feSheet);
      var im = $('.spec img', n);
      var go = function () { requestAnimationFrame(function () { $$('.spec, .etiq-w', n).forEach(function (el) { el.classList.add('vu'); }); }); };
      if (calme) { $$('.spec, .etiq-w', n).forEach(function (el) { el.classList.add('vu'); }); return; }
      if (im.complete) go(); else { im.addEventListener('load', go); im.addEventListener('error', go); }
    };
    if (ancien && !direct && !calme) { $('.spec', ancien).classList.add('part'); var et = $('.etiq-w', ancien); if (et) et.style.opacity = '0'; setTimeout(poser, 420); }
    else poser();
  }
  if (feSheet) {
    $$('.fe-noms button').forEach(function (b) { b.addEventListener('click', function () { montrerPlante(+b.getAttribute('data-i')); }); });
    $('#fePrec').addEventListener('click', function () { montrerPlante(feI - 1); });
    $('#feSuiv').addEventListener('click', function () { montrerPlante(feI + 1); });
    var x0 = null;
    feSheet.addEventListener('touchstart', function (ev) { x0 = ev.touches[0].clientX; }, { passive: true });
    feSheet.addEventListener('touchend', function (ev) { if (x0 == null) return; var dx = ev.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) montrerPlante(feI + (dx < 0 ? 1 : -1)); x0 = null; });
    feSheet.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowRight') montrerPlante(feI + 1); if (ev.key === 'ArrowLeft') montrerPlante(feI - 1); });
    feSheet.tabIndex = 0;
  }

  /* ================= le papier qui se plie : les pages de l'herbier relié et les étiquettes ================= */
  // une feuille W x H, sa charnière à gauche (page) ou en haut (étiquette), son coin bas droit tiré jusqu'en C.
  // Le pli est la médiatrice entre le coin et C ; le dos est placé par deux symétries, donc jamais en miroir.
  function decoupe(pl, M, n, sg) {
    var o = [];
    for (var i = 0; i < pl.length; i++) {
      var A = pl[i], B = pl[(i + 1) % pl.length];
      var da = ((A[0] - M[0]) * n[0] + (A[1] - M[1]) * n[1]) * sg, db = ((B[0] - M[0]) * n[0] + (B[1] - M[1]) * n[1]) * sg;
      if (da >= 0) o.push(A);
      if ((da >= 0) !== (db >= 0)) { var k = da / (da - db); o.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k]); }
    }
    return o;
  }
  function plier(W, H, hg, C) {
    var dx = W - C[0], dy = H - C[1], L = Math.sqrt(dx * dx + dy * dy);
    if (L < .6) return null;
    var n = [dx / L, dy / L], M = [(W + C[0]) / 2, (H + C[1]) / 2], R = [[0, 0], [W, 0], [W, H], [0, H]];
    function G(q) { return hg ? [W - q[0], q[1]] : [q[0], H - q[1]]; }
    function S(q) { var k = 2 * ((q[0] - M[0]) * n[0] + (q[1] - M[1]) * n[1]); return [q[0] - k * n[0], q[1] - k * n[1]]; }
    var m0 = S(G([0, 0])), m1 = S(G([1, 0])), m2 = S(G([0, 1]));
    return { fr: decoupe(R, M, n, -1), fl: decoupe(R, M, n, 1).map(G), mat: [m1[0] - m0[0], m1[1] - m0[1], m2[0] - m0[0], m2[1] - m0[1], m0[0], m0[1]],
      M: M, n: n, Mb: G(M), nb: hg ? [-n[0], n[1]] : [n[0], -n[1]], L: L };
  }
  function degrade(W, H, q, dir, arrets) {
    var ang = Math.atan2(dir[0], -dir[1]) * 180 / Math.PI, lg = Math.abs(W * dir[0]) + Math.abs(H * dir[1]);
    var pos = (q[0] - W / 2) * dir[0] + (q[1] - H / 2) * dir[1] + lg / 2;
    return 'linear-gradient(' + ang.toFixed(2) + 'deg,' + arrets.map(function (a) { return a[1] + ' ' + (pos + a[0]).toFixed(1) + 'px'; }).join(',') + ')';
  }
  function poly(pts) { return pts.length > 2 ? 'polygon(' + pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join(',') + ')' : 'polygon(0 0,0 0,0 0)'; }
  function poser(o, W, H, hg, C, sol, fondSol) {
    var g = plier(W, H, hg, C);
    if (!g) { o.f.style.clipPath = ''; o.d.style.visibility = 'hidden'; o.pf.style.background = ''; o.pd.style.background = ''; if (sol) sol.style.background = ''; return 0; }
    var ec = hg ? W : H, s = Math.sin(Math.PI * Math.min(1, g.L / (2 * ec)));
    o.f.style.clipPath = poly(g.fr);
    o.d.style.visibility = 'visible';
    o.d.style.transform = 'matrix(' + g.mat.map(function (v) { return v.toFixed(5); }).join(',') + ')';
    o.d.style.clipPath = poly(g.fl);
    o.pf.style.background = degrade(W, H, g.M, g.n, [[-.25 * ec * s - 6, 'rgba(40,25,10,0)'], [0, 'rgba(40,25,10,' + (.2 * s).toFixed(3) + ')']]);
    o.pd.style.background = degrade(W, H, g.Mb, g.nb, [[0, 'rgba(40,25,10,' + (.28 * s).toFixed(3) + ')'], [.025 * ec + 2, 'rgba(255,252,244,' + (.55 * s).toFixed(3) + ')'],
      [.14 * ec + 6, 'rgba(255,252,244,0)'], [.55 * ec + 8, 'rgba(40,25,10,' + (.1 * s).toFixed(3) + ')']]);
    if (sol) sol.style.background = degrade(W, H, g.M, g.n, [[-1, 'rgba(30,20,10,0)'], [0, 'rgba(30,20,10,' + (.32 * s).toFixed(3) + ')'], [.12 * ec + 8, 'rgba(30,20,10,0)']]) + (fondSol ? ', ' + fondSol : '');
    return s || .001;
  }

  // les étiquettes : on les décolle d'un geste (ou d'un clic), le dos se lit au-dessus, la trace de colle reste
  function pelRefs(p) {
    if (!p._o) { var f = $('.pel-f', p), d = $('.pel-d', p); p._o = { f: f, d: d, pf: $('.etiq > .pli', f), pd: $('.etiq > .pli', d) }; p._c = $('.pel-colle', p); p._t = p._t || 0; }
    return p._o;
  }
  function pelChemin(W, H, t) { return [W - .28 * W * Math.sin(Math.PI * t), H * Math.cos(Math.PI * t)]; }
  function pelBorne(W, H, C) {
    var dx = C[0] - W, dy = C[1], L = Math.sqrt(dx * dx + dy * dy); if (L > H) C = [W + dx * H / L, dy * H / L];
    var D = Math.sqrt(W * W + H * H), L2 = Math.sqrt(C[0] * C[0] + C[1] * C[1]); if (L2 > D) C = [C[0] * D / L2, C[1] * D / L2];
    return C;
  }
  function pelPose(p, C) { var o = pelRefs(p); p._C = C; p.classList.toggle('leve', !!poser(o, p.offsetWidth, p.offsetHeight, false, C, p._c, 'rgba(120,95,60,.13)')); }
  function pelVers(p, cible, depuis) {
    var W = p.offsetWidth, H = p.offsetHeight; if (!W) return;
    pelRefs(p);
    var t0 = p._t || 0, base = pelChemin(W, H, t0), C0 = depuis || base, off = [C0[0] - base[0], C0[1] - base[1]];
    var dur = calme ? 0 : 560 + 380 * Math.abs(cible - t0), d0 = performance.now();
    cancelAnimationFrame(p._raf);
    p.classList.toggle('decolle', cible > .5);
    (function pas(now) {
      var k = dur ? Math.min(1, (now - d0) / dur) : 1, e2 = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var t = t0 + (cible - t0) * e2, q = pelChemin(W, H, t);
      pelPose(p, [q[0] + off[0] * (1 - e2), q[1] + off[1] * (1 - e2)]);
      if (k < 1) p._raf = requestAnimationFrame(pas); else { p._t = cible; if (!cible) pelPose(p, [W, H]); }
    })(d0);
  }
  var pelG = null;
  document.addEventListener('pointerdown', function (ev) {
    var p = ev.target.closest && ev.target.closest('.pel'); if (!p || ev.button > 0) return;
    var W = p.offsetWidth, H = p.offsetHeight, r = p.getBoundingClientRect(), ang = (parseFloat(p.style.getPropertyValue('--pr')) || 0) * Math.PI / 180;
    pelRefs(p);
    var loc = function (x, y) { var dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2); return [dx * Math.cos(-ang) - dy * Math.sin(-ang) + W / 2, dx * Math.sin(-ang) + dy * Math.cos(-ang) + H / 2]; };
    var C = p._C || pelChemin(W, H, p._t || 0), q = loc(ev.clientX, ev.clientY);
    pelG = { p: p, W: W, H: H, loc: loc, off: [C[0] - q[0], C[1] - q[1]], x0: ev.clientX, y0: ev.clientY, bouge: false };
    cancelAnimationFrame(p._raf);
    try { p.setPointerCapture(ev.pointerId); } catch (x) {}
  });
  document.addEventListener('pointermove', function (ev) {
    if (!pelG) return;
    if (!pelG.bouge && Math.abs(ev.clientX - pelG.x0) + Math.abs(ev.clientY - pelG.y0) < 6) return;
    pelG.bouge = true; pelG.p.classList.add('tire');
    var q = pelG.loc(ev.clientX, ev.clientY);
    pelPose(pelG.p, pelBorne(pelG.W, pelG.H, [q[0] + pelG.off[0], q[1] + pelG.off[1]]));
  });
  function pelFin(ev) {
    if (!pelG) return; var g = pelG, p = g.p; pelG = null; p.classList.remove('tire');
    if (!g.bouge) { if (ev.type === 'pointerup') pelVers(p, (p._t || 0) > .5 ? 0 : 1); return; }
    var C = p._C || [g.W, g.H], te = Math.acos(borne(C[1] / g.H, -1, 1)) / Math.PI;
    p._t = te; pelVers(p, te > .36 ? 1 : 0, C);
  }
  document.addEventListener('pointerup', pelFin); document.addEventListener('pointercancel', pelFin);
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('.pel-b'); if (b && ev.detail === 0) { var p = b.parentNode; pelVers(p, (p._t || 0) > .5 ? 0 : 1); } });
  document.addEventListener('dragstart', function (ev) { if (ev.target.closest && ev.target.closest('.pel, .lv-b')) ev.preventDefault(); });
  // le dos tient dans l'étiquette : on resserre la lettre si besoin
  function ajusterDos() {
    $$('.page.on .pel-d .etiq > div > div > div').forEach(function (bo) {
      if (!bo.clientHeight) return;
      var t = $('.e-dos', bo), f = 13.5; t.style.fontSize = '';
      while (bo.scrollHeight > bo.clientHeight + 1 && f > 10) { f -= .5; t.style.fontSize = f + 'px'; }
    });
  }

  // l'herbier relié : la page se tourne en suivant le défilement, le doigt ou la souris
  var lvB = $('#lvB'), lvRegle = null;
  if (lvB) (function () {
    var sec = $('#livre'), sol = $('.lv-sol', lvB), num = $('#lvNum'), nomP = $('#lvNom');
    var O = $$('.ft', lvB).map(function (ft) { var f = $('.ft-f', ft), d = $('.ft-d', ft); return { el: ft, f: f, d: d, pf: f.lastElementChild, pd: d.lastElementChild, etat: '' }; });
    var NL = O.length, LW = 0, LH = 0, dbl = true, pre = 0, tour = 0, p = 0, drag = null, relache = null, survol = false, wPrec = 0, hPrec = 0, legP = -1;
    var yPrec = -1, tCalme = 0, aimante = false, lvFige = /[?&]livre=([\d.]+)/.exec(Q);
    function regle(force) {
      var w = innerWidth, h = innerHeight;
      if (!force && w === wPrec && Math.abs(h - hPrec) < 120) return;
      wPrec = w; hPrec = h;
      dbl = w >= 700;
      if (dbl) { LH = Math.min(h - 290, 640); LW = Math.min(LH / 1.34, (Math.min(w, 1500) - 140) / 2); LH = LW * 1.34; }
      else { LW = w - 64; LH = LW * 1.3; if (LH > h - 330) { LH = h - 330; LW = LH / 1.3; } }
      lvB.style.setProperty('--lw', LW.toFixed(1) + 'px'); lvB.style.setProperty('--lh', LH.toFixed(1) + 'px');
      lvB.classList.toggle('simple', !dbl);
      pre = h * .16; tour = h * .62;
      sec.style.height = Math.round(h + pre + NL * tour + h * .3) + 'px';
      O.forEach(function (o) { o.etat = ''; });
      if (lenis) lenis.resize();
    }
    lvRegle = regle;
    window.addEventListener('resize', function () { regle(false); });
    function chemin(t) { return [LW * Math.cos(Math.PI * t), LH - .14 * LH * Math.sin(Math.PI * t)]; }
    function allerP(pv, direct) {
      var y = window.scrollY + sec.getBoundingClientRect().top + pre + pv * tour + 1;
      if (lenis) lenis.scrollTo(y, direct ? { immediate: true, force: true } : { duration: 1.1, force: true }); else window.scrollTo(0, y);
    }
    function maj(now) {
      if (courante !== 'accueil' || !LW) return;
      var r = sec.getBoundingClientRect(); if (r.bottom < -60 || r.top > innerHeight + 60) return;
      p = borne((-r.top - pre) / tour, 0, NL); if (Math.abs(p - Math.round(p)) < .004) p = Math.round(p);
      if (lvFige) { p = borne(parseFloat(lvFige[1]), 0, NL); aimante = true; }
      var y = window.scrollY;
      if (y !== yPrec) { yPrec = y; tCalme = now; aimante = false; }
      else if (!drag && !aimante && now - tCalme > 260 && p > 0 && p < NL) { var fp = p - Math.floor(p); if (fp > .01 && fp < .99) { aimante = true; allerP(Math.round(p), false); } }
      var tourne = false;
      for (var i = 0; i < NL; i++) {
        var o = O[i], t = borne(p - i, 0, 1), C = null;
        if (drag && drag.i === i && drag.bouge) C = drag.C;
        else if (relache && relache.i === i) {
          var k = Math.min(1, (now - relache.t0) / 420), q = chemin(t), a = (1 - k) * (1 - k);
          C = [q[0] + relache.off[0] * a, q[1] + relache.off[1] * a];
          if (k >= 1) relache = null;
          if (k >= 1 && (t === 0 || t === 1)) C = null;
        }
        else if (t > 0 && t < 1) C = chemin(t);
        else if (t === 0 && i === p && !calme && !drag) { var w2 = Math.sin(now / 650); C = [LW - 20 - 6 * w2 - (survol ? 34 : 0), LH - 14 - 4 * w2 - (survol ? 26 : 0)]; }
        if (C) {
          o.el.style.zIndex = 200; o.etat = 'x'; tourne = true;
          poser(o, LW, LH, true, C, sol);
        } else if (t === 0 && o.etat !== '0') {
          o.etat = '0'; o.el.style.zIndex = 100 - i; o.f.style.clipPath = ''; o.d.style.visibility = 'hidden'; o.pf.style.background = ''; o.pd.style.background = '';
        } else if (t === 1 && o.etat !== '1') {
          o.etat = '1'; o.el.style.zIndex = 10 + i; o.f.style.clipPath = 'polygon(0 0,0 0,0 0)'; o.d.style.visibility = 'visible'; o.d.style.clipPath = '';
          o.d.style.transform = 'translate(' + (-LW).toFixed(1) + 'px,0)'; o.pd.style.background = ''; o.pf.style.background = '';
        }
      }
      if (!tourne) sol.style.background = '';
      var ip = Math.min(NL - 1, Math.round(p));
      if (ip !== legP) {
        legP = ip;
        num.textContent = p >= NL - .5 && NL > 1 ? 'Fin de l’herbier relié' : 'Planche ' + (ip + 1) + ' sur ' + NL;
        nomP.textContent = p >= NL - .5 ? 'Au cabinet' : LVL[ip].p.n.replace(/'/g, '’');
      }
    }
    crochets.push(maj);
    lvB.addEventListener('pointerenter', function () { survol = true; });
    lvB.addEventListener('pointerleave', function () { survol = false; });
    lvB.addEventListener('pointerdown', function (ev) {
      if (ev.button > 0 || ev.target.closest('.pel, a, button')) return;
      var r = lvB.getBoundingClientRect(), sx = dbl ? r.left + LW : r.left, x = ev.clientX - sx;
      var i = x >= 0 ? Math.floor(p + .001) : Math.ceil(p - .001) - 1;
      if (i < 0 || i >= NL) return;
      drag = { i: i, sx: sx, top: r.top, x0: ev.clientX, bouge: false, C: chemin(borne(p - i, 0, 1)), t: borne(p - i, 0, 1), avant: x >= 0 };
      try { lvB.setPointerCapture(ev.pointerId); } catch (x2) {}
    });
    lvB.addEventListener('pointermove', function (ev) {
      if (!drag) return;
      if (!drag.bouge && Math.abs(ev.clientX - drag.x0) < 6) return;
      drag.bouge = true; lvB.classList.add('tire');
      var x = ev.clientX - drag.sx, yy = borne(ev.clientY - drag.top, LH * .5, LH * 1.03);
      var C = [borne(x, -LW, LW), yy], dx = C[0], dy = C[1] - LH, L = Math.sqrt(dx * dx + dy * dy);
      if (L > LW) C = [dx * LW / L, LH + dy * LW / L];
      var D = Math.sqrt(LW * LW + LH * LH), L2 = Math.sqrt(C[0] * C[0] + C[1] * C[1]); if (L2 > D) C = [C[0] * D / L2, C[1] * D / L2];
      drag.C = C; drag.t = Math.acos(borne(C[0] / LW, -1, 1)) / Math.PI;
      allerP(drag.i + drag.t, true);
    });
    function fin(ev) {
      if (!drag) return; var d = drag; drag = null; lvB.classList.remove('tire');
      if (!d.bouge) { if (ev.type === 'pointerup') allerP(d.avant ? d.i + 1 : d.i, false); return; }
      var t = d.t, cible = d.avant ? (t > .22 ? 1 : 0) : (t < .78 ? 0 : 1), q = chemin(t);
      relache = { i: d.i, off: [d.C[0] - q[0], d.C[1] - q[1]], t0: performance.now() };
      allerP(d.i + cible, false);
    }
    lvB.addEventListener('pointerup', fin); lvB.addEventListener('pointercancel', fin);
    $('#lvPrec').addEventListener('click', function () { allerP(Math.max(0, Math.ceil(p - .01) - 1), false); });
    $('#lvSuiv').addEventListener('click', function () { allerP(Math.min(NL, Math.floor(p + .01) + 1), false); });
    regle(true);
  })();

  /* ================= les saisons ================= */
  var sCorps = $('#sCorps'), sI = -1;
  function montrerSaison(i, direct) {
    if (i === sI) return;
    sI = i;
    $$('.s-tabs button, .alm-bandes button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-s') === i)); });
    var poser = function () {
      sCorps.innerHTML = corpsSaison(i);
      sCorps.classList.remove('change');
      if (calme) { $$(SEL, sCorps).forEach(function (el) { el.classList.add('vu'); }); return; }
      requestAnimationFrame(function () { $$(SEL, sCorps).forEach(function (el) { var r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add('vu'); else if (vigie) vigie.observe(el); else el.classList.add('vu'); }); });
    };
    if (direct || calme) poser(); else { sCorps.classList.add('change'); setTimeout(poser, 420); }
  }
  $$('.s-tabs button, .alm-bandes button').forEach(function (b) { b.addEventListener('click', function () { montrerSaison(+b.getAttribute('data-s')); }); });
  montrerSaison(SN.vedette, true);

  /* ================= le questionnaire et la demande ================= */
  var S = { sommeil: null, energie: null, digestion: null, stress: null, motif: 'bilan', saison: SN.vedette };
  function choisir(q, v) {
    S[q] = (S[q] === v && q !== 'motif') ? null : v;
    $$('.choix[data-q="' + q + '"] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-v') === String(S[q]))); });
  }
  $$('.choix').forEach(function (c) {
    c.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      var q = c.getAttribute('data-q'), v = b.getAttribute('data-v');
      choisir(q, q === 'motif' ? v : +v);
      composer(q);
    });
  });
  function message() {
    var l = [];
    var m = S.motif;
    l.push(m === 'bilan' ? 'Je souhaiterais ' + PR.bilanCourt + '.' : m === 'cure' ? 'Je souhaiterais préparer une cure ' + saisonDe[SAISONS[S.saison].id] + ' avec vous.' : m === 'suivi' ? 'Je souhaiterais un rendez-vous de suivi.' : 'J’aurais une question avant de prendre rendez-vous.');
    var rep = TX.questionnaire.filter(function (q) { return S[q.id] != null; }).map(function (q) { return q.n.replace(/^(Le |La |L’)/, '').replace(/^./, function (c) { return c.toUpperCase(); }) + ' : ' + min1(q.r[S[q.id]]) + '.'; });
    if (rep.length) { l.push(''); l.push('En ce moment :'); l = l.concat(rep); }
    var mot = ($('#rMot') || {}).value; mot = mot ? mot.trim() : '';
    if (mot) { l.push(''); l.push(mot); }
    l.push('');
    l.push(m === 'question' ? 'Merci d’avance pour votre réponse.' : 'Pouvez-vous me proposer un rendez-vous ? Merci beaucoup.');
    var pn = ($('#rPrenom') || {}).value; pn = pn ? pn.trim() : '';
    if (pn) l.push(pn);
    return l.join('\n').replace(/ ([?!:;])/g, ' $1');
  }
  var dejaLignes = {};
  function composer(q) {
    var dl = $('#dLignes'); if (!dl) return;
    var motif = MOTIFS.filter(function (x) { return x[0] === S.motif; })[0][1] + (S.motif === 'cure' ? ' (' + min1(SAISONS[S.saison].n) + ')' : '');
    var lignes = [['Pour', motif]].concat(TX.questionnaire.map(function (x) { return [x.n.replace(/^(Le |La |L’)/, ''), S[x.id] != null ? x.r[S[x.id]] : '']; }));
    var pn = ($('#rPrenom') || {}).value;
    lignes.push(['De la part de', pn ? pn.trim() : '']);
    dl.innerHTML = lignes.map(function (x) { var neuf = q && x[1] && dejaLignes[x[0]] !== x[1]; dejaLignes[x[0]] = x[1]; return '<div class="d-l' + (x[1] ? '' : ' vide') + (neuf ? ' neuf' : '') + '"><span>' + ef(x[0]) + '</span><i>' + (x[1] ? ef(x[1]) : '. . .') + '</i></div>'; }).join('');
    var msg = message();
    $('#dMsg').textContent = msg;
    var act = '';
    if (portable) act += '<a class="btn" href="sms:' + telN + '?&body=' + encodeURIComponent(msg) + '">Envoyer par SMS</a>';
    if (mail) act += '<a class="btn' + (portable ? ' sec' : '') + '" href="mailto:' + e(mail) + '?subject=' + encodeURIComponent('Demande de rendez-vous') + '&body=' + encodeURIComponent(msg) + '">Envoyer par mail</a>';
    if (!portable && !mail && tel) act += '<a class="btn" href="' + e(telLien) + '">Appeler, ' + e(tel) + '</a>';
    act += '<button type="button" class="btn sec" id="dCopie">Copier le message</button>';
    $('#dAct').innerHTML = act;
    $('#dCopie').addEventListener('click', function () {
      var b = this;
      var fini = function () { b.textContent = 'Message copié'; setTimeout(function () { b.textContent = 'Copier le message'; }, 2000); };
      if (navigator.clipboard) navigator.clipboard.writeText(msg).then(fini, fini); else fini();
    });
  }
  ['#rPrenom', '#rMot'].forEach(function (s) { var el = $(s); if (el) el.addEventListener('input', function () { composer(); }); });
  composer();

  /* ================= l'ouverture : la page de titre se compose ================= */
  var depart = location.hash.slice(1);
  montrer(IDS.indexOf(depart) >= 0 ? depart : 'accueil');
  var titreEl = $('.page.on .titre');
  function finirTitre() {
    if (!titreEl) return;
    $$('.spec, .etiq-w, .compose', titreEl).forEach(function (el) { el.classList.add('vu'); });
  }
  var ouvre = H.classList.contains('ouverture') && !calme && titreEl && courante === 'accueil';
  if (!ouvre) {
    H.classList.remove('ouverture');
    if (titreEl) { if (nomH) nomH.classList.add('compose'); setTimeout(finirTitre, 80); }
  } else ouverture();
  setTimeout(function () { $$('.page.on .titre .pel').forEach(function (p) { if (!(p._t > 0)) pelVers(p, .07); }); }, ouvre ? 3400 : 1900);

  function ouverture() {
    var ls = $$('.l', nomH), n = ls.length;
    var filet = $('.t-filet', titreEl);
    var specs = $$('.spec', titreEl), ets = $$('.etiq-w', titreEl);
    var autres = $$('.t-met, .t-autre', titreEl);
    var apercu = $('.apercu');
    function ease(x) { return 1 - Math.pow(1 - x, 3); }
    function seg(t, a, b) { return borne((t - a) / (b - a), 0, 1); }
    function rendu(t) {
      ls.forEach(function (l, i) { var a = .12 + .5 * i / Math.max(n, 1), k = ease(seg(t, a, a + .32)); l.style.opacity = k.toFixed(3); l.style.transform = 'translateY(' + ((1 - k) * .3).toFixed(3) + 'em)'; });
      if (filet) filet.style.transform = 'scaleX(' + ease(seg(t, 0, 1)).toFixed(4) + ')';
      specs.forEach(function (s, j) {
        var k = ease(seg(t, .28 + j * .12, 1.05 + j * .12)), im = $('img', s);
        im.style.transition = 'none'; im.style.opacity = k.toFixed(3);
        im.style.transform = 'translateY(' + (-26 * (1 - k)).toFixed(1) + 'px) rotate(' + (-4 * (1 - k)).toFixed(2) + 'deg) scale(' + (1 + .06 * (1 - k)).toFixed(4) + ')';
        im.style.filter = 'blur(' + (7 * (1 - k)).toFixed(2) + 'px) saturate(.95)';
        $$('.bande', s).forEach(function (b, q) { var kb = ease(seg(t, 1.02 + j * .1 + q * .12, 1.3 + j * .1 + q * .12)); b.style.transition = 'none'; b.style.transform = 'translate(-50%,-50%) rotate(' + b.style.getPropertyValue('--r') + ') scaleX(' + kb.toFixed(3) + ')'; });
      });
      ets.forEach(function (w, j) {
        var et = $('.etiq', w), a = 1.12 + j * .1, k = seg(t, a, a + .32), kk = k < .55 ? k / .55 : 1;
        var y = k < .55 ? -12 + 13.5 * (k / .55) : 1.5 * (1 - (k - .55) / .45), sc = k < .55 ? 1.05 - .065 * (k / .55) : .985 + .015 * ((k - .55) / .45);
        et.style.animation = 'none'; et.style.opacity = kk.toFixed(3);
        et.style.transform = 'translateY(' + y.toFixed(2) + 'px) scale(' + sc.toFixed(4) + ') rotate(' + (et.style.getPropertyValue('--r') || '0deg') + ')';
        $$('.etiq > div > div > div > *', w).forEach(function (c, q) { var kc = seg(t, a + .25 + q * .06, a + .5 + q * .06); c.style.animation = 'none'; c.style.opacity = kc.toFixed(3); c.style.filter = 'blur(' + (3 * (1 - kc)).toFixed(2) + 'px)'; c.style.transform = 'none'; });
      });
      autres.forEach(function (a, j) { var k = ease(seg(t, 1.2 + j * .1, 1.75 + j * .1)); a.style.opacity = k.toFixed(3); a.style.transform = 'translateY(' + (14 * (1 - k)).toFixed(1) + 'px)'; });
      var kt = ease(seg(t, 1.35, 1.95));
      tete.style.transition = 'none'; tete.style.opacity = kt.toFixed(3); tete.style.transform = 'translateY(' + (-100 * (1 - kt)).toFixed(1) + '%)';
      apercu.style.opacity = seg(t, 1.5, 2).toFixed(3);
    }
    function nettoyer() {
      finirTitre();
      $$('.etiq-w', titreEl).forEach(function (w) { w.classList.add('fait'); });
      H.classList.remove('ouverture');
      observer($('.page.on')); observer($('#pied'));
      requestAnimationFrame(function () {
        ls.concat(filet ? [filet] : [], autres, [tete, apercu]).forEach(function (el) { el.removeAttribute('style'); });
        specs.forEach(function (s) { $('img', s).removeAttribute('style'); $$('.bande', s).forEach(function (b) { b.style.transform = ''; b.style.transition = ''; }); });
        ets.forEach(function (w) { var et = $('.etiq', w); et.style.animation = ''; et.style.opacity = ''; et.style.transform = ''; $$('.etiq > div > div > div > *', w).forEach(function (c) { c.removeAttribute('style'); }); });
        if (lenis) lenis.resize();
      });
    }
    var fige = /[?&]ouverture=([\d.]+)/.exec(Q);
    rendu(0);
    if (fige) { rendu(borne(parseFloat(fige[1]), 0, 2)); return; }
    var pret = false, t0 = performance.now();
    var attentes = [document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()];
    specs.slice(0, 2).forEach(function (s) { var im = $('img', s); attentes.push(im.decode ? im.decode().catch(function () {}) : Promise.resolve()); });
    Promise.all(attentes).then(function () { pret = true; }, function () { pret = true; });
    var tFin = null;
    (function pas(now) {
      var dt = now - t0, t;
      if (tFin == null) {
        t = dt / 1050;
        if ((!pret && dt < 2500) && t > .92) t = .92;
        if (t >= 1 && (pret || dt >= 2500)) { tFin = now; t = 1; }
        t = Math.min(t, 1);
      } else t = 1 + (now - tFin) / 950;
      if (t >= 2) { rendu(2); nettoyer(); return; }
      rendu(t);
      requestAnimationFrame(pas);
    })(t0);
  }

  if (/[?&]essai/.test(Q)) window.__herbier = { S: S, SN: SN, aller: aller, montrerPlante: montrerPlante, montrerSaison: montrerSaison, pelVers: pelVers };
})();
